import { cast, events, chapters, routes, goals, localStories } from './deck.js'
const check = (cond, msg = 'That action is no longer available.') => {
  if (!cond) throw new Error(msg)
}
const pick = (n) => Math.floor(Math.random() * n)
function player({ name, avatar }) {
  check(cast[avatar] && Number.isInteger(avatar), 'Pick a character.')
  const list = goals.map((_, i) => i)
  return {
    avatar,
    name:
      String(name || '')
        .trim()
        .slice(0, 15) || cast[avatar][0],
    goals: Array.from({ length: 3 }, () => list.splice(pick(list.length), 1)[0]),
    wallet: 10,
    extend: true,
    favour: true,
  }
}
export function create(profile) {
  return {
    players: [player(profile)],
    phase: 'lobby',
    turn: 0,
    chapter: 0,
    pos: 0,
    age: 21,
    active: 0,
    bank: 50,
    bond: 72,
    income: 0,
    counts: { fun: 0, trip: 0, sync: 0, build: 0, votes: 0 },
    history: [],
    hidden: [],
    seen: {},
    chat: [],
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
export const percent = (s) => (s.counts.votes ? Math.round((100 * s.counts.sync) / s.counts.votes) : null)
export function progress(s, p, i) {
  let [, , key, count] = goals[i]
  return [key === 'wallet' ? p.wallet : key in s.counts ? s.counts[key] : s[key], count]
}
function draw(s) {
  const t = (s.type = routes[s.chapter][s.pos])
  if (t === 'choice' && !s.seen['local' + s.chapter]) {
    s.seen['local' + s.chapter] = true
    s.event = structuredClone(localStories[s.chapter])
    return
  }
  const arr = events[t]
  const seen = (s.seen[t] ??= [])
  if (seen.length === arr.length) seen.length = 0
  const pool = arr.map((_, i) => i).filter((i) => !seen.includes(i))
  let k = t === 'end' ? s.chapter : pool[pick(pool.length)]
  seen.push(k)
  s.event = structuredClone(arr[k])
  if (t === 'secret' && s.players[s.active].avatar === 3)
    for (const o of s.event.options) o.cash = Math.ceil(o.cash / 2)
}
function applyBond(s, n) {
  if (n < 0 && has(s, 5)) n = Math.min(0, n + 3)
  s.bond = Math.max(0, Math.min(100, s.bond + n))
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
    note = '',
    title = e.title,
    text = o.text
  const matched = reason === 'Agreed' || reason === 'In sync'
  if (matched) {
    s.counts.sync++
    bond += 3
    if (has(s, 7)) cash += 8
  }
  if (reason === 'Time up' || reason === 'No consensus') bond -= 9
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
  const payday = s.income
  s.bank += cash + payday
  s.income += inc
  for (const player of s.players) player.wallet += 3
  const before = s.bond
  applyBond(s, bond)
  const last = s.chapter === 4 && s.pos === 12
  let expired = s.hidden.filter((h) => last || s.turn - h.turn >= 2)
  s.hidden = s.hidden.filter((h) => !expired.includes(h))
  if (expired.length) {
    note =
      'Bank alert! ' +
      expired.map((h) => h.who + ' spent ₹' + h.cost + 'k on ' + h.buy.toLowerCase() + '.').join(' ')
    applyBond(s, -6 * expired.length)
  }
  if (s.bank < 0) {
    const total = s.players.reduce((v, p) => v + p.wallet, 0)
    if (total + s.bank >= 0) {
      let n = -s.bank
      note += ' Emergency transfer of ₹' + n + 'k from personal savings.'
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
  s.history.push({
    chapter: s.chapter,
    age: s.age,
    title,
    text,
    reason,
    cash,
    payday,
    inc,
    bond: s.bond - before,
    note,
    tag: o.tag,
  })
  s.phase = 'result'
  s.ready = [false, false]
  s.deadline = null
}
export function expire(s, now = Date.now()) {
  if (s.phase !== 'talk' || now < s.deadline) return false
  const mutual = s.type === 'end'
  settle(s, mutual ? 2 : s.votes[s.active], mutual ? 'No consensus' : 'Time up')
  return true
}
export function act(s, id, b, now = Date.now()) {
  const a = s.active,
    me = s.players[id],
    other = 1 - id
  check(me && s.turn === b.turn && s.phase === b.phase, 'The game moved on. Try again.')
  if (expire(s, now)) return
  switch (b.action) {
    case 'spin': {
      check(id === a && s.phase === 'spin')
      s.roll = 1 + pick(4)
      s.from = s.pos
      s.pos = Math.min(12, s.pos + s.roll)
      const [, , min, max] = chapters[s.chapter]
      s.age = min + Math.floor(((max - min) * s.pos) / 12)
      s.votes = [null, null]
      s.initial = null
      s.chat = []
      s.offer = null
      draw(s)
      if (s.type === 'chance') settle(s, 0, 'Life happens')
      else s.phase = s.type === 'secret' ? 'personal' : 'vote'
      break
    }
    case 'choose': {
      let i = b.choice
      check(['vote', 'personal', 'talk'].includes(s.phase) && Number.isInteger(i) && s.event.options[i])
      if (s.phase === 'personal') {
        check(id === a)
        check(i !== 0 || me.wallet + s.event.options[0].cash >= 0, 'Not enough in your wallet.')
        settle(s, i, 'Private choice')
      } else if (s.phase === 'vote') {
        check(s.votes[id] === null)
        s.votes[id] = i
        if (s.votes[other] === null) break
        s.counts.votes++
        s.initial = [...s.votes]
        const same = s.votes[other] === i
        if (s.type === 'match') settle(s, i, same ? 'In sync' : 'Out of sync')
        else if (same) settle(s, i, 'Agreed')
        else {
          s.phase = 'talk'
          s.deadline = now + 60000
        }
      } else {
        s.votes[id] = i
        if (s.offer?.id === id) s.offer = null
        if (s.votes[other] === i) {
          if (s.offer?.id === other) {
            me.wallet += 10
            s.players[other].wallet -= 10
          }
          settle(s, i, s.offer?.id === other ? 'Favour accepted' : 'Compromise')
        }
      }
      break
    }
    case 'extend':
      check(s.phase === 'talk' && me.extend)
      me.extend = false
      s.deadline += 30000
      break
    case 'favour':
      check(s.phase === 'talk' && me.favour && me.wallet >= 10 && !s.offer)
      me.favour = false
      s.offer = { id }
      break
    case 'chat': {
      check(s.phase === 'talk')
      const text = String(b.text || '')
        .trim()
        .slice(0, 120)
      check(text)
      s.chat.push({ id, text })
      s.chat = s.chat.slice(-12)
      break
    }
    case 'next':
      check(s.phase === 'result')
      s.ready[id] = true
      if (s.ready[other]) {
        if (s.finished) {
          s.phase = 'finish'
          break
        }
        if (s.pos === 12) {
          s.chapter++
          s.pos = 0
          s.age = chapters[s.chapter][2]
        }
        s.turn++
        s.active = 1 - a
        s.phase = 'spin'
        s.event = null
        s.type = null
        s.votes = [null, null]
        s.chat = []
        s.initial = null
      }
      break
    default:
      throw new Error('Unknown action.')
  }
}
// Authoritative rooms never send the other player's wallet, uncommitted
// ballot, future deck order, private purchases or goals to the browser.
export function view(s, id) {
  const { hidden, seen, ...visible } = s
  let out = structuredClone(visible)
  if (s.phase !== 'finish') {
    const p = out.players[1 - id]
    if (p) {
      delete p.wallet
      delete p.goals
    }
  }
  if (s.phase === 'vote') out.votes[1 - id] = s.votes[1 - id] === null ? null : -1
  if (s.type === 'secret' && s.active !== id) out.event = null
  return out
}
