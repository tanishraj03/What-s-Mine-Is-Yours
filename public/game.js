import {
  cast,
  cities,
  departure,
  events,
  goals,
  local,
  modes,
  opportunity,
  placeName,
  regions,
  stopMix,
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
function newRoute(mode) {
  const { opening, rest, extra } = stopMix[mode]
  const size = modes[mode].stops - 1 - opening.length - rest.length
  const start = shuffle(opening)
  return ['start', ...start, ...spread([...rest, ...shuffle(extra).slice(0, size)], start.at(-1)), 'end']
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
export function create(profile, mode = 'full') {
  check(Object.hasOwn(modes, mode), 'Pick a game length.')
  return {
    mode,
    players: [player(profile)],
    phase: 'lobby',
    turn: 0,
    chapter: 0,
    city: 0,
    base: 0,
    raise: 0,
    visitLeft: 0,
    places: [0],
    pos: 0,
    route: newRoute(mode),
    seed: newSeed(),
    age: 21,
    active: 0,
    bank: 50,
    bond: 72,
    income: 0,
    counts: { fun: 0, trip: 0, sync: 0, build: 0, deal: 0, votes: 0 },
    history: [],
    hidden: [],
    seen: {},
    votes: [null, null],
  }
}
export function join(s, profile) {
  check(s.phase === 'lobby', 'This room already has two players.')
  check(s.players[0].avatar !== profile.avatar, 'That character is taken. Pick another.')
  const p = player(profile)
  check(s.players[0].name.toLowerCase() !== p.name.toLowerCase(), 'Pick a different player name.')
  s.players.push(p)
  s.income = s.players.reduce((v, p) => v + cast[p.avatar][3], -36)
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
  return { n, text: text.replace('#', key === 'bank' ? n / 100 : n) }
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
    let pool = regions[region === 'job' ? 'any' : region].filter((i) => !used.includes(i))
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
function draw(s) {
  const t = (s.type = s.route[s.pos])
  if (t === 'end' && !lastChapter(s)) {
    s.event = opportunity(s.base, s.raise, atlas(s), Math.random())
    return
  }
  if (t === 'ticket') {
    s.event = departure(s.base, s.raise, s.city !== s.base, atlas(s), Math.random())
    return
  }
  // The first stop of each kind in a new city tells a story from that city.
  const stories = local(s.city, t),
    key = t + '@' + s.city,
    told = Number(s.seen[key] || 0)
  if (told < stories.length) {
    s.seen[key] = told + 1
    s.event = structuredClone(stories[told])
    return
  }
  const deck = events[t].map((_, i) => i).filter((i) => !events[t][i].options.some((o) => o.to === s.city))
  let seen = (s.seen[t] ??= []),
    pool = deck.filter((i) => !seen.includes(i))
  if (!pool.length) {
    seen = s.seen[t] = []
    pool = deck
  }
  const k = pool[pick(pool.length)]
  seen.push(k)
  s.event = structuredClone(events[t][k])
  if (t === 'secret' && s.players[s.active].avatar === 3)
    for (const o of s.event.options) o.cash = Math.ceil(o.cash / 2)
}
function applyBond(s, n) {
  if (n < 0 && has(s, 5)) n = Math.min(0, n + 3)
  s.bond = Math.max(0, Math.min(100, s.bond + n))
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
function settle(s, index, reason) {
  const a = s.active,
    t = s.type,
    e = s.event,
    o = e.options[index],
    p = s.players[a]
  let cash = o.cash,
    bond = o.bond,
    inc = o.income,
    title = e.title,
    text = o.text
  const matched = reason === 'Agreed' || reason === 'In sync'
  depart(s, o)
  if (s.travel?.surprise) {
    const name = placeName(s.travel.city)
    if (s.travel.mode === 'move') inc += s.travel.raise - s.raise
    if (t === 'chance') {
      e.story = e.story.replaceAll('{city}', name)
      text = o.text = text.replaceAll('{city}', name)
    } else text += ' → ' + name
  }
  if (matched) {
    s.counts.sync++
    bond += 3
    if (has(s, 7)) cash += 8
  }
  if (t === 'match') {
    text = matched ? o.text : 'Different guesses'
    if (matched) {
      cash += 20
      bond += 7
    }
  }
  if (t === 'secret') {
    title = 'Personal stop'
    text = 'A little window shopping'
    if (index === 0) {
      p.wallet += cash
      cash = 0
    }
    if (index !== 2 && p.avatar === 3) bond += 4
    if (index === 1) s.hidden.push({ turn: s.turn, who: p.name, buy: e.title, cost: -cash })
  }
  if (o.tag in s.counts) s.counts[o.tag]++
  if (o.tag === 'trip') {
    if (has(s, 1)) cash += 16
    if (has(s, 6)) bond += 5
  }
  if (['fun', 'trip'].includes(o.tag) && has(s, 0)) cash += 15
  if (o.tag === 'build' && has(s, 2)) inc += 5
  if (t === 'chance' && has(s, 8)) cash += 18
  if (o.tag === 'fun' && has(s, 9)) bond += 5
  if (o.tag === 'home' && has(s, 10)) cash += 25
  if (t === 'match' && matched && has(s, 11)) cash += 24
  if (s.travel && s.travel.mode !== 'stay' && has(s, 12)) cash += Math.min(18, Math.max(0, -o.cash))
  if (reason === 'Deal') {
    s.counts.deal++
    if (has(s, 13)) bond += 5
  }
  if (t === 'secret' && index === 2 && has(s, 15)) cash += 15
  record(s, { title, text, reason, cash, bond, inc, tag: o.tag })
}
// The second vote failed. Nobody gets what they wanted, and how you failed decides what it costs.
export const fallout = {
  held: { text: 'You both dug in', cash: 0, bond: -12 },
  crossed: { text: 'You both switched, but not to the same answer', cash: -25, bond: 0 },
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
  record(s, { title: s.event.title, text, reason: 'No deal', cash, bond, inc: 0, tag: '', note })
}
export const wear = 5
// Everything that happens at the end of every stop, whatever the outcome was.
function record(s, { title, text, reason, cash, bond, inc, tag, note = '' }) {
  const payday = s.income
  s.bank += cash + payday
  s.income += inc
  for (const player of s.players) player.wallet += player.avatar === 14 ? 6 : 3
  // Like rent, everyday life takes its share of the bond at every stop.
  const before = s.bond
  applyBond(s, bond)
  s.bond = Math.max(0, s.bond - wear)
  const last = lastChapter(s) && s.pos === stops(s)
  const expired = s.hidden.filter((h) => last || s.turn - h.turn >= 2)
  s.hidden = s.hidden.filter((h) => !expired.includes(h))
  if (expired.length) {
    note +=
      (note && ' ') +
      'Bank alert! ' +
      expired.map((h) => h.who + ' spent ₹' + h.cost + 'k on ' + h.buy.toLowerCase() + '.').join(' ')
    applyBond(s, -6 * expired.length)
  }
  if (s.bank < 0) {
    const total = s.players.reduce((v, p) => v + p.wallet, 0)
    if (total + s.bank >= 0) {
      let n = -s.bank
      note += (note && ' ') + 'Emergency transfer of ₹' + n + 'k from personal savings.'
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
    bond: s.bond - before,
    note,
    tag,
  })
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
      draw(s)
      if (s.type === 'chance') settle(s, 0, 'Life happens')
      else s.phase = s.type === 'secret' ? 'personal' : 'vote'
      break
    }
    case 'choose': {
      const i = b.choice
      check(['vote', 'personal', 'talk'].includes(s.phase) && Number.isInteger(i) && s.event.options[i])
      if (s.phase === 'personal') {
        check(id === a)
        check(i !== 0 || me.wallet + s.event.options[0].cash >= 0, 'Not enough in your wallet.')
        settle(s, i, 'Private choice')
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
        s.route = newRoute(s.mode)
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
  const { hidden, seen, ...visible } = s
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
