import test from 'node:test'
import assert from 'node:assert/strict'
import {
  create,
  join,
  act,
  expire,
  view,
  stops,
  chapters,
  fallout,
  target,
  progress,
  wear,
} from '../public/game.js'
import { cast, cities, events, goals, local, modes, regions, types } from '../public/deck.js'
import { boards } from '../public/places.js'
import { room } from '../api/room.js'

const one = { avatar: 0, name: 'A' },
  two = { avatar: 1, name: 'B' }
const pair = (mode, a = one, b = two) => {
  const s = create(a, mode)
  join(s, b)
  return s
}
const send = (s, id, action, choice, now = 1000) =>
  act(s, id, { action, choice, turn: s.turn, phase: s.phase }, now)
const vote = (s, id, c, now) => send(s, id, 'choose', c, now)
// Put a particular card in front of both players.
function prompt(s, type, card) {
  s.type = type
  s.event = structuredClone(card)
  s.phase = 'vote'
  return s
}
function agree(s, i) {
  vote(s, 0, i)
  vote(s, 1, i)
}
function next(s) {
  send(s, 0, 'next')
  send(s, 1, 'next')
}
function disagree(tile = 'choice', s = pair(), card = events[tile][1]) {
  prompt(s, tile, card)
  vote(s, 0, 0)
  vote(s, 1, 1)
  return s
}
const find = (type, title) => events[type].find((e) => e.title === title)

test('Opponent votes, goals, saving balances and hidden purchases are private', () => {
  const s = pair()
  send(s, 0, 'spin')
  vote(s, 1, 2)
  const a = view(s, 0)
  assert.equal(a.players[1].wallet, undefined)
  assert.equal(a.players[1].goals, undefined)
  assert.equal(a.votes[1], -1)
  assert.equal(a.hidden, undefined)
  assert.equal(a.seen, undefined)
  assert.throws(() => vote(s, 1, 1))
  assert.equal(view(s, 1).votes[1], 2)
  vote(s, 0, 2)
  assert.equal(s.phase, 'result')
  assert.equal(s.counts.sync, 1)
})
test('Spinner only, locked ballots, both must acknowledge, old commands rejected', () => {
  const s = pair()
  assert.throws(() => send(s, 1, 'spin'))
  send(s, 0, 'spin')
  agree(s, 1)
  send(s, 0, 'next')
  assert.equal(s.phase, 'result')
  send(s, 1, 'next')
  assert.equal(s.active, 1)
  assert.throws(() => act(s, 1, { action: 'spin', turn: 0, phase: 'spin' }))
})
test('The two modes have their own length, and unknown modes are refused', () => {
  assert.throws(() => create(one, 'toString'))
  assert.throws(() => create(one, 'endless'))
  for (const mode of ['quick', 'full']) {
    const s = pair(mode)
    assert.equal(s.route.length, modes[mode].stops + 1)
    assert.equal(chapters(s)[0][1], 21)
    assert.equal(chapters(s).at(-1)[2], 65)
    goals.forEach((_, i) => assert(!target(s, i).text.includes('#')))
  }
  assert(target(pair('quick'), 3).n < target(pair('full'), 3).n)
})
test('Routes are shuffled, never repeat a stop back to back and open with four shared votes', () => {
  for (const mode of ['quick', 'full']) {
    const all = new Set()
    for (let n = 0; n < 200; n++) {
      const { route } = pair(mode)
      all.add(route.join())
      assert.equal(route[0], 'start')
      assert.equal(route.at(-1), 'end')
      assert(route.every((t, i) => types[t] && t !== route[i - 1]))
      assert.deepEqual(route.slice(1, 5).sort(), ['build', 'choice', 'love', 'ticket'])
    }
    assert(all.size > 60, mode)
  }
})
test('A second vote is secret and a match makes a deal', () => {
  const s = disagree()
  assert.equal(s.phase, 'talk')
  assert.deepEqual(s.initial, [0, 1])
  assert.deepEqual(s.votes, [null, null])
  assert.equal(s.deadline, 1000 + modes.full.talk * 1000)
  vote(s, 0, 1)
  assert.equal(view(s, 1).votes[0], -1)
  assert.equal(view(s, 0).votes[0], 1)
  assert.throws(() => vote(s, 0, 0), /locked/)
  vote(s, 1, 1)
  const h = s.history[0]
  assert.equal(h.reason, 'Deal')
  assert.equal(h.text, s.event.options[1].text)
  assert.equal(h.bond, s.event.options[1].bond - wear)
  assert.equal(s.counts.deal, 1)
  assert.equal(s.counts.sync, 0)
})
test('Missing each other twice costs bond, money or both, and nobody gets their pick', () => {
  for (const [a, b, kind] of [
    [0, 1, 'held'],
    [1, 0, 'crossed'],
    [2, 1, 'missed'],
    [0, 2, 'missed'],
  ]) {
    const s = disagree()
    vote(s, 1, b)
    vote(s, 0, a)
    const h = s.history[0]
    assert.equal(h.reason, 'No deal')
    assert.equal(h.text, fallout[kind].text)
    assert.equal(h.cash, fallout[kind].cash)
    assert.equal(h.bond, fallout[kind].bond - wear)
    assert.equal(h.inc, 0)
    assert.equal(s.counts.deal, 0)
  }
})
test('Time running out counts as holding, and the second player always gets time to answer', () => {
  const s = disagree()
  assert(!expire(s, 45999))
  vote(s, 0, 1, 45000)
  assert.equal(s.deadline, 65000)
  assert(!expire(s, 64999))
  assert(expire(s, 65000))
  assert.equal(s.history[0].reason, 'Deal')
  const t = disagree()
  assert(expire(t, 46000))
  assert.equal(t.history[0].text, fallout.held.text)
  assert(!expire(t, 90000))
})
test('Same wavelength never goes to a second vote', () => {
  const s = disagree('match', pair(), events.match[0])
  assert.equal(s.history[0].reason, 'Out of sync')
})
test('Personal shopping stays unnamed for two turns', () => {
  const s = pair()
  s.type = 'secret'
  s.event = structuredClone(events.secret[0])
  s.phase = 'personal'
  assert.equal(view(s, 1).event, null)
  vote(s, 0, 1)
  assert(!JSON.stringify(view(s, 1)).includes('signed vinyl'))
  for (let i = 0; i < 2; i++) {
    next(s)
    agree(prompt(s, 'love', find('love', 'The reunion')), 1)
  }
  assert(s.history[2].note.includes('signed vinyl'))
})
test('Every character pairing can reach retirement in both modes', () => {
  // Turns count from zero: all fours at one end, all ones at the other.
  const range = { quick: [5, 24], full: [14, 60] },
    seen = new Set()
  for (const mode of ['quick', 'full'])
    for (let i = 0; i < cast.length; i++)
      for (let j = i + 1; j < cast.length; j++) {
        const s = pair(mode, { avatar: i }, { avatar: j })
        s.bank = 5000
        while (s.phase !== 'finish') {
          assert(s.turn < range[mode][1])
          send(s, s.active, 'spin')
          s.bond = 80
          if (s.phase === 'vote') agree(s, s.turn % 3)
          else if (s.phase === 'personal') vote(s, s.active, 2)
          assert.equal(s.phase, 'result')
          assert(!JSON.stringify([s.event, s.history]).includes('{city}'))
          next(s)
          assert.equal(s.route.length, stops(s) + 1)
          seen.add(s.city)
        }
        assert.equal(s.age, 65)
        assert.equal(s.loss, null)
        assert(s.turn >= range[mode][0])
        assert.equal(s.history.length, s.turn + 1)
      }
  assert.equal(seen.size, cities.length, 'every city turns up sooner or later')
})
test('Bankruptcy and zero bond end the run', () => {
  const poor = disagree()
  poor.bank = -40
  vote(poor, 0, 1)
  vote(poor, 1, 0)
  assert.equal(poor.loss, 'Bankrupt')
  const cold = disagree()
  cold.bond = 10
  expire(cold, 70000)
  assert.equal(cold.loss, 'Drifted apart')
  next(cold)
  assert.equal(cold.phase, 'finish')
})
test('Every place has a board, a full set of stories and a spot in a region', () => {
  assert.equal(boards.length, cities.length)
  assert(cities.length >= 24)
  assert.equal(new Set(cities.map((c) => c.name)).size, cities.length)
  cities.forEach((c, i) => {
    assert.equal(boards[i].name ?? c.name, c.name)
    for (const k of ['country', 'tag', 'job', 'work', 'visit']) assert(c[k], c.name + ' ' + k)
    for (const k of ['cost', 'raise', 'fare']) assert(c[k] > 0, c.name + ' ' + k)
    for (const t of ['choice', 'love', 'build'])
      for (const card of local(i, t)) assert.equal(card.options.length, 3, c.name)
    assert(regions.any.includes(i))
    assert.notEqual(regions.india.includes(i), regions.world.includes(i))
  })
})
test('The first stop of a kind in a new city tells a local story', () => {
  cities.forEach((c, city) => {
    for (const type of ['choice', 'love', 'build']) {
      const s = pair()
      s.city = city
      s.route = s.route.map((t, i) => (i > 0 && i < 12 ? type : t))
      send(s, 0, 'spin')
      assert.equal(s.event.title, local(city, type)[0].title)
    }
  })
})

test('A choice in the middle of a chapter changes the board and reshuffles what is ahead', () => {
  const s = pair()
  s.pos = 4
  const seed = s.seed,
    before = [...s.route]
  agree(prompt(s, 'choice', find('choice', 'The Goa invite')), 0)
  assert.deepEqual([s.travel.mode, s.travel.city], ['visit', 5])
  assert.equal(s.city, 0)
  next(s)
  assert.deepEqual([s.city, s.base, s.visitLeft, s.pos], [5, 0, 2, 4])
  assert.notEqual(s.seed, seed)
  assert.deepEqual(s.route.slice(0, 5), before.slice(0, 5))
  assert.deepEqual([...s.route].sort(), before.sort())
})
test('Mystery tickets stay secret until the choice is final', () => {
  const found = new Set()
  for (let i = 0; i < 80; i++) {
    const s = pair()
    prompt(s, 'love', find('love', 'One free Sunday'))
    assert.equal(view(s, 0).event.options[0].to, 'hills')
    assert(!s.travel)
    agree(s, 0)
    assert(regions.hills.includes(s.travel.city))
    found.add(s.travel.city)
  }
  assert.equal(found.size, regions.hills.length)
})
test('Surprises can fly you somewhere or relocate you without a vote', () => {
  const cards = Object.fromEntries(events.chance.map((e) => [e.title, e]))
  const surprise = (title) => {
    const s = pair()
    s.route[1] = s.route[2] = s.route[3] = s.route[4] = 'chance'
    s.seen.chance = events.chance.map((_, i) => i).filter((i) => events.chance[i] !== cards[title])
    send(s, 0, 'spin')
    return s
  }
  const trip = surprise('The office raffle')
  assert(regions.world.includes(trip.travel.city))
  assert(trip.event.story.includes(cities[trip.travel.city].name))
  const pay = pair().income,
    job = surprise('The transfer letter')
  const { city } = job.travel
  next(job)
  assert.deepEqual(
    [job.base, job.city, job.raise, job.income],
    [city, city, cities[city].raise, pay + cities[city].raise],
  )
})
function milestone(s, roll) {
  const mock = roll === undefined ? null : test.mock.method(Math, 'random', () => roll)
  s.pos = stops(s) - 1
  send(s, s.active, 'spin')
  mock?.mock.restore()
  return s.event.options
}
test('Permanent jobs replace the previous bonus, staying preserves it', () => {
  const s = pair()
  s.bank = 5000
  const pay = s.income
  for (let i = 0; i < 2; i++) {
    const [job] = milestone(s)
    assert.equal(job.mode, 'move')
    agree(s, 0)
    next(s)
    assert.deepEqual([s.base, s.city, s.raise, s.income], [job.city, job.city, job.raise, pay + job.raise])
    assert.deepEqual([s.chapter, s.pos], [i + 1, 0])
  }
  const home = s.base,
    salary = s.income
  assert.equal(milestone(s)[2].mode, 'stay')
  agree(s, 2)
  next(s)
  assert.deepEqual([s.base, s.city, s.income], [home, home, salary])
})
test('Visits last two resolved stops, then return to the current home', () => {
  const s = pair()
  s.bank = 5000
  const [job, trip] = milestone(s, 0.1)
  assert.equal(new Set([job.city, trip.city, s.base]).size, 3)
  assert.equal(trip.mode, 'visit')
  agree(s, 1)
  next(s)
  assert.deepEqual([s.city, s.base, s.visitLeft], [trip.city, 0, 2])
  for (let i = 2; i > 0; i--) {
    assert.equal(s.visitLeft, i)
    agree(prompt(s, 'love', find('love', 'The reunion')), 1)
    send(s, 1, 'next')
    assert.equal(s.city, trip.city)
    send(s, 0, 'next')
  }
  assert.deepEqual([s.visitLeft, s.city], [0, 0])
  assert.deepEqual(s.places, [0, trip.city, 0])
  assert.equal(progress(s, s.players[0], 7)[0], 2)
})
test('No deal at a milestone lets fate pick the next city', () => {
  const s = pair()
  milestone(s)
  vote(s, 0, 0)
  vote(s, 1, 1)
  expire(s, 61000)
  assert.equal(s.travel.mode, 'visit')
  const { city } = s.travel
  assert.notEqual(city, 0)
  next(s)
  assert.deepEqual([s.chapter, s.city, s.base], [1, city, 0])
})
test('Rooms saved by the previous version keep working', () => {
  const s = pair()
  for (const k of ['mode', 'route', 'seed']) delete s[k]
  delete s.counts.deal
  s.chapter = 2
  s.city = 3
  Object.assign(prompt(s, 'choice', events.choice[1]), {
    phase: 'talk',
    votes: [0, 1],
    initial: [0, 1],
    deadline: 5e4,
  })
  s.chat = []
  const v = view(structuredClone(s), 0)
  assert.equal(v.mode, 'full')
  assert.equal(v.route.length, 13)
  assert.deepEqual(v.votes, [null, null])
  agree(s, 1)
  assert.equal(s.history[0].reason, 'Deal')
  next(s)
  send(s, 1, 'spin')
})
test('Character bonuses apply at the correct stop', () => {
  const team = (avatar, partner = 4) => {
    const s = pair('full', { avatar }, { avatar: partner })
    s.bank = 500
    return s
  }
  const last = (s, type, card, pick = 0) => {
    agree(prompt(s, type, card), pick)
    return s.history.at(-1)
  }
  const date = find('choice', 'Wedding season')
  assert.equal(last(team(9), 'choice', date, 1).bond, date.options[1].bond + 3 + 5 - wear)
  const home = find('choice', 'One flat, two keys')
  assert.equal(last(team(10), 'choice', home).cash, home.options[0].cash + 25)
  assert.equal(last(team(11), 'match', events.match[0]).cash, 44)
  const goa = find('choice', 'The Goa invite')
  assert.equal(last(team(12), 'choice', goa).cash, goa.options[0].cash + 18)
  assert.equal(last(team(12), 'choice', goa, 1).cash, 0)
  const mediator = disagree('choice', team(13), home)
  agree(mediator, 1)
  assert.equal(mediator.history[0].bond, home.options[1].bond + 5 - wear)
  const style = team(14, 15)
  style.type = 'secret'
  style.event = structuredClone(events.secret[0])
  style.phase = 'personal'
  vote(style, 0, 2)
  assert.equal(style.history[0].cash, 15)
  assert.deepEqual(
    style.players.map((p) => p.wallet),
    [16, 13],
  )
})
test(
  'Room API restricts seats, keeps the mode, masks both votes and processes simultaneous requests',
  {
    skip: !!(
      process.env.UPSTASH_REDIS_REST_URL ||
      process.env.KV_REST_API_URL ||
      process.env.VERCEL ||
      process.env.NODE_ENV === 'production'
    ),
  },
  async () => {
    const a = await room({ action: 'create', profile: one, mode: 'quick' }),
      code = a.code
    assert.deepEqual(await room({ action: 'peek', code }), { host: 0, mode: 'quick' })
    await assert.rejects(() => room({ action: 'create', profile: one, mode: 'nope' }))
    const b = await room({ action: 'join', code, profile: two })
    await assert.rejects(() => room({ action: 'poll', code, token: 'x' }))
    await assert.rejects(() => room({ action: 'join', code, profile: two }))
    await room({ code, token: a.token, action: 'spin', phase: 'spin', turn: 0 })
    const both = (phase, picks) =>
      Promise.all(
        [a, b].map((p, i) =>
          room({ code, token: p.token, action: 'choose', phase, turn: 0, choice: picks[i] }),
        ),
      )
    await both('vote', [0, 1])
    let res = await room({ code, token: b.token, action: 'poll' })
    assert.equal(res.game.phase, 'talk')
    assert.deepEqual(res.game.initial, [0, 1])
    await room({ code, token: a.token, action: 'choose', phase: 'talk', turn: 0, choice: 2 })
    res = await room({ code, token: b.token, action: 'poll' })
    assert.deepEqual(res.game.votes, [-1, null])
    await room({ code, token: b.token, action: 'choose', phase: 'talk', turn: 0, choice: 2 })
    res = await room({ code, token: b.token, action: 'poll' })
    assert.equal(res.game.history[0].reason, 'Deal')
    assert(!res.game.players[0].goals)
    assert(!JSON.stringify(res).includes(a.token))
  },
)
