import {
  cast,
  cities,
  crosses,
  departure,
  dreams,
  events,
  kids,
  modes,
  opportunity,
  pets,
  placeName,
  places,
  powers,
  priced,
  regions,
  sequels,
  shared,
  solo,
  startPay,
  targets,
} from './deck.js'
import { anywhere, know, mind, most, pot, skill, standoff } from './games.js'

const check = (cond, msg = 'That action is no longer available.') => {
  if (!cond) throw new Error(msg)
}
const pick = (n) => Math.floor(Math.random() * n)
const one = (list) => list[pick(list.length)]
const newSeed = () => pick(2 ** 30)
function shuffle(list) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = pick(i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
// Shuffle until no two neighbours match. 'before' is the stop the list follows on from.
function spread(list, before) {
  let out
  for (let tries = 0; tries < 60; tries++) {
    out = shuffle(list)
    if (out.every((t, i) => t !== (i ? out[i - 1] : before))) break
  }
  return out
}
// Every chapter has a crossroads and a few mini games. The rest are different kinds of
// stop, and the ones the pair has landed on least are the most likely to be included.
export function newRoute(mode, landed = {}, first = false) {
  const need = ['choice', ...Array(3).fill('game')]
  const chosen = [...shared, ...solo]
    .filter((type) => !need.includes(type))
    .map((type) => [type, (landed[type] || 0) + Math.random() * 1.3])
    .sort((a, b) => a[1] - b[1])
    .slice(0, modes[mode].stops - 1 - need.length)
    .map(([type]) => type)
  let order = spread([...need, ...chosen])
  // The first spin always lands on something you both take part in.
  for (let tries = 0; first && tries < 60; tries++) {
    if (order.slice(0, 4).every((t) => !['secret', 'chance'].includes(t))) break
    order = spread([...need, ...chosen])
  }
  return ['start', ...order, 'end']
}
function player({ name, avatar, dream }) {
  check(cast[avatar] && Number.isInteger(avatar), 'Pick a character.')
  return {
    avatar,
    name:
      String(name || '')
        .trim()
        .slice(0, 15) || cast[avatar][0],
    dream: Object.hasOwn(dreams, String(dream)) ? dream : cast[avatar][3],
    // The power recharges every chapter. 'say' counts last words won in mini games.
    power: true,
    say: 0,
    wins: 0,
    gave: 0,
  }
}
const counters = { sync: 0, votes: 0, deal: 0, risk: 0, trip: 0, jobs: 0, games: 0, stolen: 0 }
const noPoints = () => Object.fromEntries(Object.keys(dreams).map((key) => [key, 0]))
// Stories this browser has seen in earlier games. It comes from outside, so keep only what looks right.
const recent = (profile) =>
  (Array.isArray(profile.recent) ? profile.recent : [])
    .filter((id) => typeof id === 'string' && /^[a-z]{3,8}[0-9]{1,3}(@[0-9]{1,2})?$/.test(id))
    .slice(-140)
const version = 4
export function create(profile, mode = 'full') {
  check(Object.hasOwn(modes, mode), 'Pick a game length.')
  const start = one(regions.india)
  return {
    version,
    mode,
    players: [player(profile)],
    phase: 'lobby',
    turn: 0,
    chapter: 0,
    city: start,
    base: start,
    raise: 0,
    visitLeft: 0,
    places: [start],
    pos: 0,
    route: newRoute(mode, {}, true),
    seed: newSeed(),
    age: 21,
    active: 0,
    bank: 50,
    bond: 72,
    income: startPay,
    // Points towards each of the six dreams, the one you share, and the ones that came true
    points: noPoints(),
    ours: null,
    done: [],
    counts: { ...counters },
    // Who and what shares your life, how often you've landed on each kind of stop, and stories told so far
    life: {},
    landed: {},
    played: {},
    told: [],
    avoid: recent(profile),
    paydays: true,
    history: [],
    // Choices that will come back later, and secrets nobody knows about yet
    queue: [],
    hidden: [],
    votes: [null, null],
  }
}
export function join(s, profile) {
  check(s.phase === 'lobby', 'This room already has two players.')
  check(s.players[0].avatar !== profile.avatar, 'That character is taken. Pick another.')
  const p = player(profile)
  check(s.players[0].name.toLowerCase() !== p.name.toLowerCase(), 'Pick a different player name.')
  // Two people, two different dreams. That's the point.
  if (p.dream === s.players[0].dream) p.dream = Object.keys(dreams).find((key) => key !== s.players[0].dream)
  s.players.push(p)
  s.ours = one(Object.keys(dreams).filter((key) => s.players.every((q) => q.dream !== key)))
  s.avoid = [...new Set([...s.avoid, ...recent(profile)])]
  s.phase = 'spin'
}
export const chapters = (s) => modes[s.mode].chapters
export const stops = (s) => modes[s.mode].stops
export const lastChapter = (s) => s.chapter === chapters(s).length - 1
export const percent = (s) => (s.counts.votes ? Math.round((100 * s.counts.sync) / s.counts.votes) : null)
// The three dreams on screen: [key, whose (0, 1 or 2 for both), points, points needed, came true]
export const goals = (s) =>
  [s.players[0].dream, s.players[1].dream, s.ours].map((key, i) => {
    const need = targets[key][s.mode === 'quick' ? 0 : 1],
      done = s.done.includes(key)
    return { key, who: i, now: done ? need : Math.min(need, s.points[key]), need, done }
  })
// Rooms saved by earlier versions keep working. The first one had fixed routes and no game lengths.
const oldRoutes = ['cblhcpsclbm', 'blhcspmcbhl', 'clbhpmblcsh', 'lchbsmcplbh', 'bhclpmschbl']
const oldStops = { c: 'choice', b: 'career', l: 'love', h: 'choice', p: 'chance', s: 'secret', m: 'game' }
function upgrade(s) {
  if (s.version === version) return
  s.version = version
  if (!s.paydays && s.phase !== 'lobby') {
    s.income *= 2
    s.raise = (s.raise || 0) * 2
    if (s.travel?.raise) s.travel.raise *= 2
  }
  s.paydays = true
  if (!s.mode) {
    s.mode = 'full'
    s.seed = 0
    s.route = ['start', ...[...oldRoutes[s.chapter]].map((k) => oldStops[k]), 'end']
    s.base ??= s.chapter
    s.city ??= s.base
    s.places ??= [s.base]
    s.raise ??= 0
    s.visitLeft ??= 0
  }
  s.route = s.route.map((t) => ({ build: 'career', match: 'game' })[t] || t)
  const c = { ...counters, ...s.counts }
  s.points = {
    ...noPoints(),
    world: 2 * c.trip,
    joy: c.fun || 0,
    family: 2 * (c.family || 0),
    career: 2 * ((c.build || 0) + c.jobs),
  }
  s.counts = Object.fromEntries(Object.keys(counters).map((key) => [key, c[key]]))
  s.players = s.players.map(({ avatar, name, job }) => ({ ...player({ avatar, name }), job }))
  const [a, b] = s.players
  if (b) {
    if (a.dream === b.dream) b.dream = Object.keys(dreams).find((key) => key !== a.dream)
    s.ours = Object.keys(dreams).find((key) => key !== a.dream && key !== b.dream)
  }
  s.done = []
  s.life ??= {}
  s.landed ??= {}
  s.played ??= {}
  s.told ??= []
  s.avoid ??= []
  s.queue = []
  s.hidden = []
  for (const h of s.history) h.goals ??= {}
  // A decision that was still open belongs to the old rules, so that turn is spun again.
  if (['vote', 'talk', 'personal'].includes(s.phase)) {
    Object.assign(s, {
      phase: 'spin',
      event: null,
      type: null,
      votes: [null, null],
      initial: null,
      second: null,
    })
    s.deadline = null
  }
}
// Returns a function that picks somewhere new, preferring places the pair has not seen.
// 'job' keeps to moves the shared money can cover.
function atlas(s) {
  const used = [s.city, s.base]
  return (region) => {
    const free = (list) => list.filter((i) => !used.includes(i))
    let pool = free(regions[region === 'job' ? 'any' : region])
    if (!pool.length) pool = free(regions.any)
    if (region === 'job') {
      const affordable = pool.filter((i) => cities[i].cost <= Math.max(60, s.bank * 0.8))
      if (affordable.length) pool = affordable
    }
    const fresh = pool.filter((i) => !s.places.includes(i))
    if (fresh.length) pool = fresh
    const chosen = one(pool)
    used.push(chosen)
    return chosen
  }
}
const within = (n, range) => !range || (n >= range[0] && n <= range[1])
// Is this story possible in the life the two of them have right now?
export const fits = (s, e) =>
  within(s.age, e.age) &&
  (!e.needs || s.life[e.needs]) &&
  ![].concat(e.not || []).some((key) => s.life[key]) &&
  (!e.kid || within(s.age - s.life.kidAge, e.kid)) &&
  e.options.every((o) => o.to !== s.city)
// Prefer stories this pair hasn't seen in this game, then ones they haven't seen in earlier games.
function unseen(s, list) {
  const untold = list.filter((e) => !s.told.includes(e.id)),
    fresh = untold.filter((e) => !s.avoid.includes(e.id))
  return fresh.length ? fresh : untold.length ? untold : list
}
function choose(s, type) {
  // Being somewhere new is a good moment for a story that can only happen there.
  if (shared.includes(type)) {
    const here = places[s.city].cards.filter((e) => fits(s, e) && !s.told.includes(e.id))
    if (here.length && Math.random() < (s.city === s.base && s.turn > 0 ? 0.16 : 0.5)) return one(here)
    // The big moments of a life shouldn't depend on landing on exactly the right stop.
    const big = Object.values(events)
      .flat()
      .filter((e) => e.big && fits(s, e) && !s.told.includes(e.id))
    // Some questions come for everyone, once.
    const asked = events.family.some((e) => e.big > 1 && s.told.includes(e.id)),
      sure = asked ? [] : big.filter((e) => e.big > 1)
    if (sure.length && Math.random() < (s.mode === 'quick' ? 0.55 : 0.32)) return one(sure)
    const rest = big.filter((e) => !(e.big > 1))
    if (rest.length && Math.random() < 0.45) return one(rest)
  }
  // Stories about your own household, and ones that come back later, come up more often.
  const pool = unseen(
    s,
    events[type].filter((e) => fits(s, e)),
  )
  return one(pool.flatMap((e) => (e.needs || e.options.some((o) => o.then) ? [e, e, e] : [e])))
}
// Whoever the story is about: usually the spinner, but a story that comes back stays with the same person.
export const lead = (s) => s.lead ?? s.active
const fill = (s, text) => {
  const a = s.players[lead(s)],
    b = s.players[1 - lead(s)]
  return text
    .replaceAll('{who}', a.name)
    .replaceAll('{other}', b.name)
    .replaceAll('{mine}', dreams[a.dream][0])
    .replaceAll('{yours}', dreams[b.dream][0])
    .replaceAll('{ours}', dreams[s.ours][0])
    .replaceAll('{kid}', s.life.kid)
    .replaceAll('{pet}', s.life.pet)
    .replaceAll('{home}', placeName(s.base))
}
// 'me', 'you' and 'us' become the dreams they stand for.
function settlePoints(s, points = {}) {
  const real = { me: s.players[lead(s)].dream, you: s.players[1 - lead(s)].dream, us: s.ours },
    out = {}
  for (const [key, n] of Object.entries(points)) out[real[key] || key] = (out[real[key] || key] || 0) + n
  return out
}
// Fill in the names, resolve the dreams and set prices for the pair's age.
function present(s, e, scale = true) {
  const { options, ...rest } = structuredClone(e)
  s.event = { ...rest, title: fill(s, e.title), story: fill(s, e.story), options }
  if (e.what) s.event.what = fill(s, e.what)
  for (const o of options)
    for (const part of o.risk ? [o, o.risk.win, o.risk.lose] : [o]) {
      part.text = fill(s, part.text)
      part.goals = settlePoints(s, part.goals)
      if (scale) part.cash = priced(part.cash, s.age)
    }
}
const quiet = (text) => ({ text, cash: 0, bond: 0, income: 0, goals: {} })
// Mini games rotate, so you don't get the same kind twice in a row.
function pickGame(s) {
  const kinds = ['mind', 'know', 'most', 'pot', 'standoff', 'quiz', 'skill', 'skill2']
  const city = places[s.city],
    quizId = 'quiz' + s.city
  const open = kinds.filter((k) => k !== 'quiz' || !s.told.includes(quizId))
  const kind = open.map((k) => [k, (s.played[k] || 0) + Math.random()]).sort((a, b) => a[1] - b[1])[0][0]
  s.played[kind] = (s.played[kind] || 0) + 1
  s.counts.games++
  if (kind.startsWith('skill')) {
    const id = 'skill0@' + s.city
    if (!s.told.includes(id)) return { ...city.game, id, options: [] }
    const list = anywhere.map((g, i) => ({ ...g, id: 'skill' + i, options: [] }))
    return one(unseen(s, list))
  }
  if (kind === 'quiz') {
    const [right] = city.quiz.answers,
      answers = shuffle(city.quiz.answers)
    return {
      id: quizId,
      game: 'quiz',
      title: 'How well do you know ' + placeName(s.city) + '?',
      story: city.quiz.question,
      options: answers.map(quiet),
      answer: answers.indexOf(right),
    }
  }
  if (kind === 'most')
    return {
      id: 'most',
      game: 'most',
      title: 'You or me?',
      story: 'Three quick questions. Pick the same person as your partner each time.',
      asks: shuffle(most).slice(0, 3),
      options: [],
    }
  const list = { mind, know, pot, standoff }[kind].map((g, i) => ({ ...g, id: kind + i }))
  const { answers, ...g } = one(unseen(s, list))
  return { ...g, game: kind, options: answers.map(quiet) }
}
const say = (text, cash, bond, goals = {}) => ({ text, cash, bond, income: 0, goals })
function crisis(s) {
  return {
    id: 'crisis',
    title: 'A suitcase by the door',
    story:
      'It’s packed. Neither of you is saying whose it is. ' +
      'After ' +
      (s.age > 22 ? s.age - 21 + ' years' : 'all this') +
      ', you each have to decide, on your own, whether to stay.',
    options: [
      say('Unpack it. I’m staying', 0, 0),
      say('I need some time', 0, 0),
      say('It’s mine. I’m leaving', 0, 0),
    ],
  }
}
function confession(s, h) {
  const own = s.players[1 - h.who].dream
  return h.kind
    ? {
        id: 'truth',
        title: 'What {who} never told you',
        story: 'You found out by accident: {who} ' + h.what + '. And never said a word about it.',
        options: [
          say('Hold on to {who} and don’t let go', 0, 18),
          say('Do something just as big in return', -30, 14, { [s.players[h.who].dream]: 3 }),
          say('“Why didn’t you tell me?”', 0, 6),
        ],
      }
    : {
        id: 'truth',
        title: '{other} found out',
        story:
          'It came out, the way these things do: {who} ' +
          h.what +
          '. {other}, what happens now is up to you.',
        options: [
          say('Forgive {who}. Mean it', 0, -3),
          say('{who} sleeps on the sofa for a month', 0, -10, { [own]: 2 }),
          say('“Fine. My turn to be selfish”', -30, -9, { [own]: 4 }),
        ],
      }
}
function draw(s) {
  const t = (s.type = s.route[s.pos])
  s.landed[t] = (s.landed[t] || 0) + 1
  s.lead = s.because = null
  s.decider = s.active
  // Anything unfinished arrives at the next ordinary stop. If it has waited long enough, a mini game gives way.
  const waiting = s.queue.some((q) => s.turn > q.due + 1 || ['birth', 'name'].includes(q.key))
  if (t !== 'end' && (t !== 'game' || waiting)) {
    if (s.crisis === 'due') {
      s.crisis = 'had'
      s.type = 'crisis'
      return present(s, crisis(s), false)
    }
    const h = s.hidden.find((h) => h.caught && s.turn >= h.due)
    if (h) {
      s.hidden = s.hidden.filter((x) => x !== h)
      s.type = 'truth'
      s.lead = h.who
      s.decider = 1 - h.who
      return present(s, confession(s, h))
    }
    const next = s.queue.find((q) => s.turn >= q.due && fits(s, sequels[q.key]))
    if (next) {
      s.queue = s.queue.filter((q) => q !== next)
      s.type = 'sequel'
      s.lead = next.who
      s.because = { age: next.age, text: next.text }
      return present(s, sequels[next.key])
    }
  }
  if (t === 'end' && !lastChapter(s)) return present(s, opportunity(s.base, s.raise, atlas(s), Math.random()))
  if (t === 'ticket' && Math.random() < 0.75)
    return present(s, departure(s.base, s.raise, s.city !== s.base, atlas(s), Math.random()))
  // Sometimes there's a local story waiting instead of a departure gate.
  const e = t === 'game' ? pickGame(s) : choose(s, t === 'ticket' ? 'choice' : t)
  s.told.push(e.id)
  present(s, e)
  if (['quiz', 'mind', 'know', 'secret', 'pot', 'standoff'].includes(s.event.game || t) || t === 'end') return
  s.event.options = shuffle(s.event.options)
}
// Surprise destinations are decided here, once the choice is final. Until then nobody can peek.
function depart(s, o) {
  const surprise = typeof o.to === 'string'
  const city = surprise ? atlas(s)(o.mode === 'move' ? 'job' : o.to) : (o.to ?? o.city)
  if (city === undefined) return
  s.travel = {
    mode: o.mode || 'visit',
    city,
    raise: o.mode === 'move' ? cities[city].raise : undefined,
    surprise,
  }
}
// Things you gain or lose for good: a child, a pet, a home, a business or a marriage.
function household(s, o) {
  const life = s.life
  if (o.gives === 'kid') {
    // A baby has just been named. A child you adopt already has one.
    Object.assign(life, { kid: s.event.id === 'name' ? o.text : one(kids), kidAge: s.age - (o.old || 0) })
    delete life.trying
  } else if (o.gives === 'pet') life.pet = one(pets)
  else if (o.gives) life[o.gives] = true
  if (o.loses) delete life[o.loses]
  if (o.gives === 'kid') return 'Say hello to ' + life.kid + '!'
  if (o.gives === 'pet') return 'You named your new pet ' + life.pet + '.'
  if (o.gives === 'married') return 'You’re married!'
  return ''
}
// Some choices come back later. 'a|b' picks one of several ways it could go.
function later(s, key, text, soon = false) {
  // A quick life hasn't got time for every step.
  if (s.mode === 'quick') key = key.replaceAll('lines', 'birth')
  const wait = soon || s.mode === 'quick' ? 1 : 1 + pick(3)
  s.queue.push({ key: one(key.split('|')), due: s.turn + wait, who: lead(s), age: s.age, text })
}
const fold = (into, from, times = 1) => {
  for (const [key, n] of Object.entries(from || {})) into[key] = (into[key] || 0) + n * times
}
function settle(s, index, reason) {
  const t = s.type,
    e = s.event,
    o = e.options[index],
    p = s.players[lead(s)],
    goals = {},
    notes = []
  let text = o.text,
    title = e.title
  // Each line of the receipt is [label, money, bond, pay per payday].
  const choice = ['Your choice', o.cash, o.bond, o.income],
    lines = [choice]
  fold(goals, o.goals)
  depart(s, o)
  if (s.travel?.surprise) {
    const name = placeName(s.travel.city)
    if (s.travel.mode === 'move') choice[3] += s.travel.raise - s.raise
    if (t === 'chance') {
      e.story = e.story.replaceAll('{city}', name)
      text = o.text = text.replaceAll('{city}', name)
    } else text += ' → ' + name
  }
  let won = true
  if (o.risk) {
    s.counts.risk++
    won = Math.random() < o.risk.chance
    const side = won ? o.risk.win : o.risk.lose
    choice[1] += side.cash
    choice[2] += side.bond
    choice[3] += side.income
    fold(goals, side.goals)
    text += ' → ' + side.text
    s.luck = won
    if (won && o.winThen) later(s, o.winThen, o.text, true)
  }
  if (o.gives || o.loses) notes.push(household(s, o))
  if (o.then) later(s, o.then, o.text)
  if (s.travel?.mode === 'move') s.counts.jobs++
  if (s.travel?.mode === 'visit') s.counts.trip++
  if (o.job && won) {
    p.job = o.job
    s.counts.jobs++
    notes.push(p.name + ' has a new job: ' + o.job.toLowerCase() + '.')
  }
  if (s.doubled) {
    choice[0] = 'Your choice, doubled'
    for (const i of [1, 2, 3]) choice[i] *= 2
    for (const key in goals) goals[key] *= 2
  }
  if (reason === 'Agreed') {
    lines.push(['You agreed first time', 0, 3, 0])
    s.counts.sync++
  }
  if (t === 'chance') choice[0] = 'The plot twist'
  if (reason === 'Deal' || reason === 'Truce') s.counts.deal++
  if (reason === 'Last word') lines.push([s.players[s.boss].name + ' had the last word', 0, -8, 0])
  if (t === 'secret') {
    title = p.name + '’s temptation'
    // The other player only learns that something happened. The rest comes out later, or never.
    text = [
      '“Nothing happened,” says ' + p.name,
      p.name + ' told you everything',
      p.name + ' walked away from something',
    ][index]
    if (index === 1) notes.push('It was this: “' + e.title + '”.')
    choice[0] = index ? 'Being honest' : 'Unexplained'
    if (index === 2) choice[0] = 'Walking away'
    if (index === 0) {
      const wait = s.mode === 'quick' ? 1 + pick(3) : 2 + pick(4)
      s.hidden.push({
        who: lead(s),
        what: e.what,
        kind: !!e.kind,
        age: s.age,
        due: s.turn + wait,
        caught: Math.random() < 0.65,
      })
    }
  }
  record(s, { title, text, reason, lines, goals, note: notes.filter(Boolean).join(' ') })
}
// Both answers are in. Who won, what did you win and who gets the last word?
function settleGame(s) {
  const e = s.event,
    [a, b] = s.votes,
    names = s.players.map((p) => p.name),
    goals = {}
  let text,
    cash = 0,
    bond = 0,
    winner = null,
    good = true,
    note = ''
  s.scores = [a, b]
  switch (e.game) {
    case 'mind':
    case 'know':
      good = a === b
      text = good ? 'You both said “' + e.options[a].text + '”' : 'You gave different answers'
      cash = good ? 20 : 0
      bond = good ? 9 : -2
      break
    case 'most': {
      const same = [0, 1, 2].filter((i) => ((a >> i) & 1) === ((b >> i) & 1)).length
      good = same > 1
      text = [
        'You didn’t agree on a single one',
        'You agreed once',
        'You agreed twice',
        'Three out of three!',
      ][same]
      bond = [-5, 0, 5, 12][same]
      cash = same === 3 ? 20 : 0
      break
    }
    case 'pot': {
      const thieves = [0, 1].filter((i) => s.votes[i] === 1)
      s.counts.stolen += thieves.length
      good = !thieves.length
      if (good) [text, cash, bond] = ['You both split it', 60, 6]
      else if (thieves.length === 2) [text, bond] = ['You both tried to steal it, so nobody got a thing', -10]
      else {
        const [thief] = thieves
        text = names[thief] + ' stole the lot'
        bond = -12
        goals[s.players[thief].dream] = 3
        winner = 1 - thief
        note = names[winner] + ' gets the last word next time, as payback.'
      }
      break
    }
    case 'standoff': {
      const kind = [0, 1].filter((i) => s.votes[i] === 0)
      good = kind.length > 0
      if (kind.length === 2) [text, bond] = ['You both got up at the same time', 11]
      else if (!good) [text, bond] = ['Neither of you moved. It’s still there', -11]
      else {
        winner = kind[0]
        text = names[winner] + ' gave in first'
        bond = 2
        note = names[winner] + ' is owed one: the last word, next time you disagree.'
      }
      break
    }
    case 'quiz': {
      const right = [0, 1].filter((i) => s.votes[i] === e.answer)
      good = right.length > 0
      text = 'The answer: ' + e.options[e.answer].text
      if (right.length === 2) [cash, bond, goals.world] = [30, 4, 1]
      else if (right.length) [cash, winner] = [15, right[0]]
      break
    }
    default: {
      const lower = e.game === 'react'
      if (e.birth) {
        good = true
        text =
          a + b >= 70
            ? 'You made it with four minutes to spare'
            : 'Born in the back of the taxi. The driver cried more than anyone'
        bond = 8
        goals.family = 1
        // The very next stop is choosing a name.
        later(s, 'name', 'You had a baby', true)
        s.queue.unshift({ ...s.queue.pop(), due: s.turn })
      } else if (a === b) [text, bond] = ['An exact tie. Suspicious', 7]
      else {
        winner = a < b === lower ? 0 : 1
        text = names[winner] + ' wins!'
        bond = 3
        cash = 10
      }
    }
  }
  if (winner !== null) {
    const w = s.players[winner]
    w.say++
    w.wins++
    note ||=
      names[winner] +
      ' wins the last word: next time you disagree, ' +
      names[winner] +
      ' can overrule you, once.'
  }
  s.victor = winner
  record(s, {
    title: e.title,
    text,
    reason: good ? 'Won' : 'Lost',
    lines: [['The mini game', cash, bond, 0]],
    goals,
    note,
  })
}
// Whether to stay. Nobody gets a second try at this one.
function settleCrisis(s) {
  const n = [0, 1, 2].map((i) => s.votes.filter((v) => v === i).length),
    names = s.votes.map((v, i) => [v, s.players[i].name])
  let text, bond
  if (n[2] === 2) {
    s.over = 'Walked away'
    ;[text, bond] = ['You both reached for the suitcase', 0]
  } else if (n[0] === 2) [text, bond] = ['You unpacked it together, without saying a word', 55]
  else if (n[2] && n[0])
    [text, bond] = [
      names.find(([v]) => v === 0)[1] +
        ' stood in the doorway until ' +
        names.find(([v]) => v === 2)[1] +
        ' put it down',
      26,
    ]
  else if (n[2]) [text, bond] = ['One of you left for three weeks, then came back with the same suitcase', 20]
  else [text, bond] = ['You took some time. Then you came back', 34]
  record(s, {
    title: s.event.title,
    text,
    reason: 'Crisis',
    lines: [['You’re still here', 0, bond, 0]],
    goals: {},
    note: '',
  })
}
// The last question of the game
function settleEnd(s) {
  const [a, b] = [...s.votes].sort()
  const [text, bond] =
    b === 0
      ? ['You both said yes. Every single time', 16]
      : b === 1
        ? [
            a === 1
              ? 'You’d both do it again, with a few edits'
              : 'One of you would change nothing. One would change a few things',
            9,
          ]
        : a === 2
          ? ['You both wanted a different life. You laughed until you cried', 4]
          : ['One of you would do it all again. The other needed a long time to answer', -8]
  record(s, {
    title: s.event.title,
    text,
    reason: 'The end',
    lines: [['Your answers', 0, bond, 0]],
    goals: {},
    note: '',
  })
}
// The second vote failed. Nobody gets what they wanted, and how you failed decides what it costs.
export const fallout = {
  held: { text: 'You both stuck to your own answer', cash: 0, bond: -12 },
  crossed: { text: 'You both switched, and missed each other', cash: -25, bond: 0 },
  missed: { text: 'One of you switched, but to something new', cash: -12, bond: -6 },
}
function noDeal(s) {
  const moved = s.votes.filter((v, i) => v !== s.initial[i]).length
  const { text, cash, bond } = fallout[['held', 'missed', 'crossed'][moved]]
  let note = ''
  if (s.event.id === 'name') {
    note =
      household(s, { ...s.event.options[0], text: 'Gajendra' }) + ' You couldn’t agree, so Grandma chose.'
  } else if (s.type === 'end') {
    s.travel = { mode: 'visit', city: atlas(s)('any'), surprise: true }
    note = 'You couldn’t decide, so fate booked a trip for you.'
  }
  record(s, {
    title: s.event.title,
    text,
    reason: 'No deal',
    lines: [['No deal', cash, bond, 0]],
    goals: {},
    note,
  })
}
export const wear = 4
// Everything that happens at the end of every stop, whatever the outcome was.
function record(s, { title, text, reason, lines, goals, note = '' }) {
  const payday = s.paid || 0,
    from = { bank: s.bank - payday, bond: s.bond, income: s.income, points: { ...s.points } },
    sum = (i) => lines.reduce((v, line) => v + (line[i] || 0), 0),
    last = lastChapter(s) && s.pos === stops(s),
    add = (line) => (note += (note && ' ') + line)
  s.bank += sum(1)
  s.income += sum(3)
  for (const [key, n] of Object.entries(goals)) s.points[key] = Math.max(0, s.points[key] + n)
  s.fresh = []
  for (const g of goalsReached(s)) {
    s.done.push(g)
    s.fresh.push(g)
    lines.push(['A dream came true', 0, 8, 0])
  }
  // Everyday life takes its share of the bond at every stop.
  s.bond = Math.max(0, Math.min(100, s.bond + sum(2)) - wear)
  if (s.bank < 0 && !s.bailed) {
    s.bailed = true
    lines.push(['Your families paid the bill', 15 - s.bank, -6, 0])
    s.bank = 15
    s.bond = Math.max(0, s.bond - 6)
    add('You ran out of money, so your families helped. It won’t happen twice.')
  }
  s.loss = s.over || (s.bank < 0 ? 'Bankrupt' : null)
  if (!s.loss && !s.bond && !last) {
    // The first time you get a chance to save it. There isn't a second.
    if (s.crisis === 'had') s.loss = 'Drifted apart'
    else {
      s.crisis = 'due'
      add('Your bond has run out. Something has to change.')
    }
  }
  s.finished = !!s.loss || last
  if (s.finished) s.travel = null
  s.history.push({
    chapter: s.chapter,
    city: s.city,
    travel: s.travel,
    age: s.age,
    type: s.type,
    title,
    text,
    reason,
    cash: s.bank - payday - from.bank,
    payday,
    inc: s.income - from.income,
    bond: s.bond - from.bond,
    goals,
    fresh: s.fresh,
    note,
  })
  // What the result screen adds up, line by line
  s.receipt = { from, lines, payday, wear, goals }
  s.phase = 'result'
  s.ready = [false, false]
  s.deadline = null
}
const goalsReached = (s) =>
  goals(s)
    .filter((g) => !g.done && s.points[g.key] >= g.need)
    .map((g) => g.key)
function decide(s) {
  // Anyone who ran out of time sticks with their first answer.
  s.votes = s.votes.map((v, i) => v ?? s.initial[i])
  s.second = [...s.votes]
  s.votes.forEach((v, i) => {
    if (v !== s.initial[i] && v === s.initial[1 - i]) s.players[i].gave++
  })
  if (s.votes[0] === s.votes[1]) settle(s, s.votes[0], 'Deal')
  else noDeal(s)
}
export function expire(s, now = Date.now()) {
  upgrade(s)
  if (s.phase !== 'talk' || now < s.deadline) return false
  decide(s)
  return true
}
function arrive(s, city) {
  if (s.city === city) return false
  s.city = city
  s.places.push(city)
  return true
}
function travel(s) {
  const plan = s.travel
  s.travel = null
  let moved = false
  if (plan?.mode === 'move') {
    s.base = plan.city
    s.raise = plan.raise
    s.visitLeft = 0
    moved = arrive(s, plan.city)
  } else if (plan?.mode === 'visit') {
    s.visitLeft = 2
    moved = arrive(s, plan.city)
  } else if (plan?.mode === 'stay' || (s.visitLeft > 0 && --s.visitLeft === 0)) {
    s.visitLeft = 0
    moved = arrive(s, s.base)
  }
  return moved
}
const finale = (s) => s.type === 'end' && lastChapter(s)
// Votes that don't lead to a second try
const single = (s) => !!s.event?.game || s.type === 'crisis' || finale(s)
function roll(s, n) {
  const end = stops(s)
  s.roll = n
  s.from = s.pos
  s.pos = Math.min(end, s.pos + n)
  const [, min, max] = chapters(s)[s.chapter]
  s.age = min + Math.floor(((max - min) * s.pos) / end)
  s.votes = [null, null]
  s.initial = s.second = s.travel = s.luck = s.paid = null
  s.scores = s.victor = s.boss = s.peeked = s.doubled = s.haggled = null
  s.fresh = []
  if (crosses(end, s.from, s.pos)) {
    s.paid = s.income
    s.bank += s.income
  }
  draw(s)
  if (s.type === 'chance') settle(s, 0, 'Surprise')
  else s.phase = ['secret', 'truth'].includes(s.type) ? 'personal' : 'vote'
}
// Can this player use their power right now?
export function canUse(s, id) {
  const p = s.players[id]
  if (!p?.power) return false
  const key = cast[p.avatar][2],
    when = powers[key][3],
    open = s.votes[id] === null
  if (when === 'spin') return s.phase === 'spin' && s.active === id && (key !== 'step' || s.pos < stops(s))
  if (key === 'truce') return s.phase === 'talk' && open
  if (key === 'peek')
    return ['vote', 'talk'].includes(s.phase) && open && s.votes[1 - id] !== null && !single(s)
  if (s.phase !== 'vote' || !open || single(s)) return false
  if (key === 'swap') return !!events[s.type]
  if (key === 'haggle') return !s.haggled && s.event.options.some((o) => o.cash < 0 || o.risk?.lose.cash < 0)
  return !s.doubled
}
export const canSay = (s, id) => s.phase === 'talk' && s.votes[id] === null && s.players[id].say > 0
function usePower(s, id, n) {
  const p = s.players[id]
  check(canUse(s, id), 'You can’t use that right now.')
  if (cast[p.avatar][2] === 'step') check(Number.isInteger(n) && n >= 1 && n <= 4)
  p.power = false
  switch (cast[p.avatar][2]) {
    case 'step':
      roll(s, n)
      break
    case 'spark':
      s.bond = Math.min(100, s.bond + 15)
      if (s.crisis === 'due') s.crisis = null
      break
    case 'bonus':
      s.bank += Math.max(20, s.income)
      break
    case 'swap': {
      s.votes = [null, null]
      s.doubled = s.haggled = null
      const e = choose(s, s.type)
      s.told.push(e.id)
      present(s, e)
      s.event.options = shuffle(s.event.options)
      break
    }
    case 'peek':
      s.peeked = id
      break
    case 'double':
      s.doubled = id + 1
      break
    case 'haggle':
      s.haggled = id + 1
      for (const o of s.event.options)
        for (const part of o.risk ? [o, o.risk.win, o.risk.lose] : [o])
          if (part.cash < 0) part.cash = Math.ceil(part.cash / 2)
      break
    case 'truce':
      s.boss = pick(2)
      settle(s, s.initial[s.boss], 'Truce')
  }
}
export function act(s, id, b, now = Date.now()) {
  upgrade(s)
  const a = s.active,
    me = s.players[id],
    other = 1 - id
  check(me && s.turn === b.turn && s.phase === b.phase, 'The game moved on. Try again.')
  if (expire(s, now)) return
  switch (b.action) {
    case 'spin': {
      check(id === a && s.phase === 'spin')
      roll(s, 1 + pick(4))
      break
    }
    case 'power': {
      usePower(s, id, b.choice)
      break
    }
    // Won in a mini game: when you disagree, your first answer simply happens.
    case 'say': {
      check(canSay(s, id), 'You don’t have the last word.')
      me.say--
      s.boss = id
      settle(s, s.initial[id], 'Last word')
      break
    }
    case 'choose': {
      const i = b.choice,
        game = s.event?.game
      check(['vote', 'personal', 'talk'].includes(s.phase) && Number.isInteger(i))
      if (skill.includes(game)) check(i >= 0 && i <= 5000)
      else if (game === 'most') check(i >= 0 && i < 8)
      else check(s.event.options[i])
      if (s.phase === 'personal') {
        check(id === s.decider)
        settle(s, i, s.type === 'truth' ? 'Truth' : 'Secret')
        break
      }
      check(s.votes[id] === null, 'Your answer is already locked in.')
      s.votes[id] = i
      if (s.votes[other] === null) {
        // Whoever goes second always gets a fair amount of time to answer.
        if (s.phase === 'talk') s.deadline = Math.max(s.deadline, now + 20000)
        break
      }
      if (s.phase === 'talk') {
        decide(s)
        break
      }
      s.initial = [...s.votes]
      if (game) settleGame(s)
      else if (s.type === 'crisis') settleCrisis(s)
      else if (finale(s)) settleEnd(s)
      else {
        s.counts.votes++
        if (s.votes[other] === i) settle(s, i, 'Agreed')
        else {
          s.phase = 'talk'
          s.votes = [null, null]
          s.deadline = now + modes[s.mode].talk * 1000
        }
      }
      break
    }
    case 'next': {
      check(s.phase === 'result')
      s.ready[id] = true
      if (!s.ready[other]) break
      if (s.finished) {
        s.phase = 'finish'
        break
      }
      const moved = travel(s),
        end = stops(s)
      if (s.pos === end) {
        s.chapter++
        s.pos = 0
        s.age = chapters(s)[s.chapter][1]
        s.route = newRoute(s.mode, s.landed)
        s.seed = newSeed()
        for (const p of s.players) p.power = true
      } else if (moved) {
        // A new city is a new board: the stops still ahead of you get reshuffled too.
        s.route = [
          ...s.route.slice(0, s.pos + 1),
          ...spread(s.route.slice(s.pos + 1, end), s.route[s.pos]),
          'end',
        ]
        s.seed = newSeed()
      }
      s.turn++
      s.active = 1 - a
      s.phase = 'spin'
      s.event = s.type = s.because = s.lead = null
      s.votes = [null, null]
      s.initial = s.second = null
      break
    }
    default:
      throw new Error('Unknown action.')
  }
}
// Rooms never send the other player's open answer, private temptations, the right quiz answer
// or anything that's still going to happen.
export function view(s, id) {
  upgrade(s)
  const { hidden, queue, told, avoid, ...visible } = s
  const out = structuredClone(visible)
  if (s.phase === 'finish') out.hidden = structuredClone(hidden)
  if (['vote', 'talk'].includes(s.phase)) {
    if (s.peeked !== id) {
      out.votes[1 - id] = s.votes[1 - id] === null ? null : -1
      out.peeked = null
    }
    if (out.event) delete out.event.answer
  }
  if (s.type === 'secret' && s.active !== id) out.event = null
  return out
}
