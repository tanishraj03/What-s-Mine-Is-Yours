import {
  bills,
  cast,
  cities,
  crosses,
  departure,
  events,
  goals,
  kids,
  local,
  modes,
  opportunity,
  pets,
  placeName,
  priced,
  regions,
  shared,
  solo,
} from './deck.js'

const check = (cond, msg = 'That action is no longer available.') => {
  if (!cond) throw new Error(msg)
}
const pick = (n) => Math.floor(Math.random() * n)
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
// Every stop in a chapter is a different kind, so each number you can spin leads to something new.
// Kinds the pair has landed on least are the most likely to be included.
export function newRoute(mode, landed = {}, first = false) {
  const chosen = [...shared, ...solo]
    .map((type) => [type, (landed[type] || 0) + Math.random() * 1.3])
    .sort((a, b) => a[1] - b[1])
    .slice(0, modes[mode].stops - 1)
    .map(([type]) => type)
  let order = shuffle(chosen)
  if (first) {
    const opening = order.filter((t) => shared.includes(t)).slice(0, 4)
    order = [...opening, ...order.filter((t) => !opening.includes(t))]
  }
  return ['start', ...order, 'end']
}
function player({ name, avatar }) {
  check(cast[avatar] && Number.isInteger(avatar), 'Pick a character.')
  return {
    avatar,
    name:
      String(name || '')
        .trim()
        .slice(0, 15) || cast[avatar][0],
    goals: shuffle(goals.map((_, i) => i)).slice(0, 3),
    wallet: 10,
  }
}
const counters = { fun: 0, trip: 0, sync: 0, build: 0, deal: 0, votes: 0, family: 0, jobs: 0, risk: 0 }
// Stories this browser has seen in earlier games. It comes from outside, so keep only what looks right.
const recent = (profile) =>
  (Array.isArray(profile.recent) ? profile.recent : [])
    .filter((id) => typeof id === 'string' && /^[a-z]{3,8}[0-9]{1,3}(@[0-9]{1,2})?$/.test(id))
    .slice(-140)
export function create(profile, mode = 'full') {
  check(Object.hasOwn(modes, mode), 'Pick a game length.')
  const start = regions.india[pick(regions.india.length)]
  return {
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
    income: 0,
    counts: { ...counters },
    // Who and what shares your life, how often you've landed on each kind of stop, and stories told so far
    life: {},
    landed: {},
    told: [],
    avoid: recent(profile),
    paydays: true,
    history: [],
    hidden: [],
    votes: [null, null],
  }
}
export function join(s, profile) {
  check(s.phase === 'lobby', 'This room already has two players.')
  check(s.players[0].avatar !== profile.avatar, 'That character is taken. Pick another.')
  const p = player(profile)
  check(s.players[0].name.toLowerCase() !== p.name.toLowerCase(), 'Pick a different player name.')
  s.players.push(p)
  s.avoid = [...new Set([...s.avoid, ...recent(profile)])]
  s.income = s.players.reduce((v, p) => v + cast[p.avatar][3], -bills)
  if (has(s, 4)) s.bank += 30
  s.phase = 'spin'
}
const has = (s, i) => s.players.some((p) => p.avatar === i)
export const chapters = (s) => modes[s.mode].chapters
export const stops = (s) => modes[s.mode].stops
export const lastChapter = (s) => s.chapter === chapters(s).length - 1
export const percent = (s) => (s.counts.votes ? Math.round((100 * s.counts.sync) / s.counts.votes) : null)
export function target(s, i) {
  const [, text, key, full, quick] = goals[i]
  const n = s.mode === 'quick' ? quick : full
  // "project(s)" reads as "project" or "projects" depending on the number
  const words = text.replace(/\((e?s)\)/g, n === 1 ? '' : '$1')
  return { n, text: words.replace('#', key === 'bank' ? n / 100 : n) }
}
export function progress(s, p, i) {
  const key = goals[i][2]
  const now =
    key === 'wallet'
      ? p.wallet
      : key === 'places'
        ? new Set(s.places).size
        : key in s.counts
          ? s.counts[key]
          : s[key]
  return [now, target(s, i).n]
}
// Rooms saved by earlier versions keep working: they become full games with their original stops.
const oldRoutes = ['cblhcpsclbm', 'blhcspmcbhl', 'clbhpmblcsh', 'lchbsmcplbh', 'bhclpmschbl']
const oldStops = { c: 'choice', b: 'build', l: 'love', h: 'choice', p: 'chance', s: 'secret', m: 'match' }
function upgrade(s) {
  s.counts = { ...counters, ...s.counts }
  s.life ??= {}
  s.landed ??= {}
  s.told ??= []
  s.avoid ??= []
  // Earlier versions paid half as much at every stop. Now it all arrives at paydays.
  if (!s.paydays && s.phase !== 'lobby') {
    s.income *= 2
    s.raise = (s.raise || 0) * 2
    for (const o of s.event?.options || []) {
      if (o.income) o.income *= 2
      if (o.raise) o.raise *= 2
    }
    if (s.travel?.raise) s.travel.raise *= 2
    for (const side of (s.event?.options || []).flatMap((o) => (o.risk ? [o.risk.win, o.risk.lose] : [])))
      side.income *= 2
  }
  s.paydays = true
  if (s.mode) return
  s.mode = 'full'
  s.seed = 0
  s.route = ['start', ...[...oldRoutes[s.chapter]].map((k) => oldStops[k]), 'end']
  s.base ??= s.chapter
  s.city ??= s.base
  s.places ??= [s.base]
  s.raise ??= 0
  s.visitLeft ??= 0
  s.counts.deal = s.history.filter((h) => /^(Compromise|Favour)/.test(h.reason)).length
  if (s.phase === 'talk') s.votes = [null, null]
}
// Returns a function that picks somewhere new, preferring places the pair has not seen.
// 'job' keeps to moves the joint account can cover.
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
    const chosen = pool[pick(pool.length)]
    used.push(chosen)
    return chosen
  }
}
const within = (n, range) => !range || (n >= range[0] && n <= range[1])
// Is this story possible in the life the two of them have right now?
export const fits = (s, e) =>
  within(s.age, e.age) &&
  (!e.needs || s.life[e.needs]) &&
  !(e.not && s.life[e.not]) &&
  (!e.kid || within(s.age - s.life.kidAge, e.kid)) &&
  e.options.every((o) => o.to !== s.city)
function choose(s, type) {
  // Being somewhere new is a good moment for a story that can only happen there.
  const id = (i) => type + i + '@' + s.city
  const here = local(s.city, type).filter((_, i) => !s.told.includes(id(i)))
  if (here.length && Math.random() < (s.city === s.base ? 0.3 : 0.65)) {
    const e = here[pick(here.length)]
    return { ...e, id: id(local(s.city, type).indexOf(e)) }
  }
  const deck = events[type].filter((e) => fits(s, e)),
    untold = deck.filter((e) => !s.told.includes(e.id)),
    fresh = untold.filter((e) => !s.avoid.includes(e.id))
  // Stories about your own household come up more often than general ones.
  const pool = (fresh.length ? fresh : untold.length ? untold : deck).flatMap((e) =>
    e.needs ? [e, e, e] : [e],
  )
  return pool[pick(pool.length)]
}
const fill = (s, text) =>
  text
    .replaceAll('{who}', s.players[s.active].name)
    .replaceAll('{other}', s.players[1 - s.active].name)
    .replaceAll('{kid}', s.life.kid)
    .replaceAll('{pet}', s.life.pet)
    .replaceAll('{home}', placeName(s.base))
// Prices follow the pair's age. Nothing that has already been shown changes.
function reprice(s) {
  for (const o of s.event.options) {
    o.cash = priced(o.cash, s.age)
    if (o.risk) for (const side of [o.risk.win, o.risk.lose]) side.cash = priced(side.cash, s.age)
  }
}
function draw(s) {
  pickEvent(s)
  if (s.type !== 'secret') reprice(s)
}
function pickEvent(s) {
  const t = (s.type = s.route[s.pos])
  s.landed[t] = (s.landed[t] || 0) + 1
  if (t === 'end' && !lastChapter(s)) {
    s.event = opportunity(s.base, s.raise, atlas(s), Math.random())
    return
  }
  if (t === 'ticket') {
    s.event = departure(s.base, s.raise, s.city !== s.base, atlas(s), Math.random())
    return
  }
  const { id, title, story, options } = structuredClone(choose(s, t))
  s.told.push(id)
  s.event = { id, title: fill(s, title), story: fill(s, story), options }
  for (const o of options)
    for (const part of o.risk ? [o, o.risk.win, o.risk.lose] : [o]) part.text = fill(s, part.text)
  if (t !== 'secret') s.event.options = shuffle(options)
  else if (s.players[s.active].avatar === 3) for (const o of options) o.cash = Math.ceil(o.cash / 2)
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
// Things you gain or lose for good: a child, a pet, a home, a business or a new job.
function household(s, o) {
  if (o.gives === 'kid') Object.assign(s.life, { kid: kids[pick(kids.length)], kidAge: s.age })
  else if (o.gives === 'pet') s.life.pet = pets[pick(pets.length)]
  else if (o.gives) s.life[o.gives] = true
  if (o.loses) delete s.life[o.loses]
}
function settle(s, index, reason) {
  const a = s.active,
    t = s.type,
    e = s.event,
    o = e.options[index],
    p = s.players[a],
    names = (i) => s.players.find((q) => q.avatar === i)?.name
  let title = e.title,
    text = o.text,
    note = ''
  // Each line of the receipt is [label, cash, bond, income per payday].
  const choice = ['Your choice', o.cash, o.bond, o.income],
    lines = [choice]
  const skill = (i, cash, bond = 0, inc = 0) =>
    has(s, i) && lines.push([names(i) + '’s skill', cash, bond, inc])
  const matched = reason === 'Agreed' || reason === 'In sync'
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
    text += ' → ' + side.text
    s.luck = won
  }
  if (o.gives || o.loses) {
    household(s, o)
    if (o.gives === 'kid') note = 'Say hello to ' + s.life.kid + '!'
    if (o.gives === 'pet') note = 'You named your new pet ' + s.life.pet + '.'
  }
  if (s.travel?.mode === 'move') s.counts.jobs++
  if (o.job && won) {
    p.job = o.job
    s.counts.jobs++
    note = p.name + ' has a new job: ' + o.job.toLowerCase() + '.'
  }
  if (matched && t !== 'match') lines.push(['You agreed first time', 0, 3, 0])
  if (matched) {
    s.counts.sync++
    skill(7, 8)
  }
  if (t === 'match') {
    text = matched ? 'You both said “' + o.text + '”' : 'You gave different answers'
    choice[0] = matched ? 'You read each other’s minds' : 'No match'
    if (matched) {
      choice[1] += 20
      choice[2] += 10
    }
  }
  if (t === 'chance') choice[0] = 'The surprise'
  if (t === 'secret') {
    title = 'Secret treat'
    text = 'A little window shopping'
    choice[0] = 'Whatever happened in there'
    if (index === 0) {
      p.wallet += choice[1]
      choice[1] = 0
    }
    if (index !== 2 && p.avatar === 3) choice[2] += 4
    if (index === 2 && has(s, 15)) choice[1] += 15
    if (index === 1) s.hidden.push({ turn: s.turn, who: p.name, buy: e.title, cost: -o.cash })
  }
  if (o.tag in s.counts) s.counts[o.tag]++
  if (o.tag === 'trip') {
    skill(1, 16)
    skill(6, 0, 5)
  }
  if (['fun', 'trip'].includes(o.tag)) skill(0, 15)
  if (o.tag === 'build') skill(2, 0, 0, 10)
  if (t === 'chance') skill(8, 18)
  if (o.tag === 'fun') skill(9, 0, 5)
  if (o.tag === 'home') skill(10, 25)
  if (t === 'match' && matched) skill(11, 24)
  if (s.travel && s.travel.mode !== 'stay' && o.cash < 0) skill(12, Math.min(18, -o.cash))
  if (reason === 'Deal') {
    s.counts.deal++
    skill(13, 0, 5)
  }
  record(s, { title, text, reason, lines, tag: o.tag, note })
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
  if (s.type === 'end' && !lastChapter(s)) {
    const city = atlas(s)('any')
    s.travel = { mode: 'visit', city, surprise: true }
    note = 'You couldn’t decide, so fate booked a trip for you.'
  }
  record(s, {
    title: s.event.title,
    text,
    reason: 'No deal',
    lines: [['No deal', cash, bond, 0]],
    tag: '',
    note,
  })
}
export const wear = 5
// Everything that happens at the end of every stop, whatever the outcome was.
function record(s, { title, text, reason, lines, tag, note = '' }) {
  const payday = s.paid || 0,
    from = { bank: s.bank - payday, bond: s.bond, income: s.income },
    sum = (i) => lines.reduce((v, line) => v + (line[i] || 0), 0)
  const cash = sum(1),
    inc = sum(3)
  if (sum(2) < 0 && has(s, 5)) {
    const eased = Math.min(3, -sum(2))
    lines.push([s.players.find((p) => p.avatar === 5).name + '’s skill', 0, eased, 0])
  }
  s.bank += cash
  s.income += inc
  // Like rent, everyday life takes its share of the bond at every stop.
  s.bond = Math.max(0, Math.min(100, s.bond + sum(2)) - wear)
  const last = lastChapter(s) && s.pos === stops(s)
  const expired = s.hidden.filter((h) => last || s.turn - h.turn >= 2)
  s.hidden = s.hidden.filter((h) => !expired.includes(h))
  if (expired.length) {
    note +=
      (note && ' ') +
      'The bank called. ' +
      expired
        .map(
          (h) =>
            h.who + ' secretly spent ₹' + h.cost + 'k of your shared money: ' + h.buy.toLowerCase() + '.',
        )
        .join(' ')
    const cost = has(s, 5) ? 6 * expired.length - 3 : 6 * expired.length
    lines.push(['A secret came out', 0, -cost, 0])
    s.bond = Math.max(0, s.bond - cost)
  }
  if (s.bank < 0) {
    const total = s.players.reduce((v, p) => v + p.wallet, 0)
    if (total + s.bank >= 0) {
      let n = -s.bank
      note += (note && ' ') + 'You ran out of shared money, so ₹' + n + 'k came from your pocket money.'
      for (const p of s.players) {
        const used = Math.min(p.wallet, n)
        p.wallet -= used
        n -= used
      }
      s.bank = 0
    }
  }
  s.loss = s.bank < 0 ? 'Bankrupt' : !s.bond ? 'Drifted apart' : null
  s.finished = !!s.loss || last
  if (s.finished) s.travel = null
  s.history.push({
    chapter: s.chapter,
    city: s.city,
    travel: s.travel,
    age: s.age,
    title,
    text,
    reason,
    cash,
    payday,
    inc,
    bond: s.bond - from.bond,
    note,
    tag,
  })
  // What the result screen adds up, line by line
  s.receipt = { from, lines, payday, wear }
  s.phase = 'result'
  s.ready = [false, false]
  s.deadline = null
}
function decide(s) {
  // Anyone who ran out of time sticks with their first answer.
  s.votes = s.votes.map((v, i) => v ?? s.initial[i])
  s.second = [...s.votes]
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
export function act(s, id, b, now = Date.now()) {
  const a = s.active,
    me = s.players[id],
    other = 1 - id
  check(me && s.turn === b.turn && s.phase === b.phase, 'The game moved on. Try again.')
  if (expire(s, now)) return
  const end = stops(s)
  switch (b.action) {
    case 'spin': {
      check(id === a && s.phase === 'spin')
      s.roll = 1 + pick(4)
      s.from = s.pos
      s.pos = Math.min(end, s.pos + s.roll)
      const [, min, max] = chapters(s)[s.chapter]
      s.age = min + Math.floor(((max - min) * s.pos) / end)
      s.votes = [null, null]
      s.initial = s.second = null
      s.travel = null
      s.luck = null
      s.paid = null
      if (crosses(end, s.from, s.pos)) {
        s.paid = s.income
        s.bank += s.income
        for (const player of s.players) player.wallet += player.avatar === 14 ? 12 : 6
      }
      draw(s)
      if (s.type === 'chance') settle(s, 0, 'Surprise')
      else s.phase = s.type === 'secret' ? 'personal' : 'vote'
      break
    }
    case 'choose': {
      const i = b.choice
      check(['vote', 'personal', 'talk'].includes(s.phase) && Number.isInteger(i) && s.event.options[i])
      if (s.phase === 'personal') {
        check(id === a)
        check(
          i !== 0 || me.wallet + s.event.options[0].cash >= 0,
          'You don’t have enough pocket money for that.',
        )
        settle(s, i, 'Secret')
        break
      }
      check(s.votes[id] === null, 'Your vote is already locked.')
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
      s.counts.votes++
      s.initial = [...s.votes]
      const same = s.votes[other] === i
      if (s.type === 'match') settle(s, i, same ? 'In sync' : 'Out of sync')
      else if (same) settle(s, i, 'Agreed')
      else {
        s.phase = 'talk'
        s.votes = [null, null]
        s.deadline = now + modes[s.mode].talk * 1000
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
      const moved = travel(s)
      if (s.pos === end) {
        s.chapter++
        s.pos = 0
        s.age = chapters(s)[s.chapter][1]
        s.route = newRoute(s.mode, s.landed)
        s.seed = newSeed()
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
      s.event = null
      s.type = null
      s.votes = [null, null]
      s.initial = s.second = null
      break
    }
    default:
      throw new Error('Unknown action.')
  }
}
// Authoritative rooms never send the other player's wallet, uncommitted
// ballot, future deck order, private purchases or goals to the browser.
export function view(s, id) {
  upgrade(s)
  const { hidden, seen, told, avoid, ...visible } = s
  const out = structuredClone(visible)
  if (s.phase !== 'finish') {
    const p = out.players[1 - id]
    if (p) {
      delete p.wallet
      delete p.goals
    }
  }
  if (s.phase === 'vote' || s.phase === 'talk') out.votes[1 - id] = s.votes[1 - id] === null ? null : -1
  if (s.type === 'secret' && s.active !== id) out.event = null
  return out
}
