import test from 'node:test'
import assert from 'node:assert/strict'
import { create, join, act, expire, view } from '../public/game.js'
import { events, cast } from '../public/deck.js'
import { room } from '../api/room.js'

const one = { avatar: 0, name: 'A' },
  two = { avatar: 1, name: 'B' }
const pair = () => {
  let s = create(one)
  join(s, two)
  return s
}
const send = (s, id, action, choice) => act(s, id, { action, choice, turn: s.turn, phase: s.phase }, 1000)
const vote = (s, id, c) => send(s, id, 'choose', c)
function disagree(tile = 'choice') {
  const s = pair()
  s.phase = 'vote'
  s.type = tile
  s.event = events[tile][0]
  vote(s, 0, 0)
  vote(s, 1, 1)
  return s
}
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
  let s = pair()
  assert.throws(() => send(s, 1, 'spin'))
  send(s, 0, 'spin')
  vote(s, 0, 1)
  vote(s, 1, 1)
  send(s, 0, 'next')
  assert.equal(s.phase, 'result')
  send(s, 1, 'next')
  assert.equal(s.active, 1)
  assert.throws(() => act(s, 1, { action: 'spin', turn: 0, phase: 'spin' }))
})
test('Disagreement allows a compromise, one extension per person and a wallet transfer', () => {
  let s = disagree()
  assert.equal(s.phase, 'talk')
  assert.equal(s.deadline, 61000)
  send(s, 1, 'extend')
  assert.throws(() => send(s, 1, 'extend'))
  assert(!expire(s, 90000))
  send(s, 1, 'favour')
  vote(s, 0, 1)
  assert.equal(s.history[0].reason, 'Favour accepted')
  assert.equal(s.players[0].wallet, 23)
  assert.equal(s.players[1].wallet, 3)
})
test('Timeout respects the latest spinner choice except for mutual consent stops', () => {
  const s = disagree()
  vote(s, 0, 2)
  assert(expire(s, 61000))
  assert.equal(s.history[0].text, s.event.options[2].text)
  assert.equal(s.history[0].bond, -12)
  const e = disagree('end')
  assert(expire(e, 61000))
  assert.equal(e.history[0].text, e.event.options[2].text)
  assert.equal(e.history[0].reason, 'No consensus')
  assert(!expire(e, 62000))
})
test('Personal shopping stays unnamed for two turns', () => {
  const s = pair()
  s.type = 'secret'
  s.event = events.secret[0]
  s.phase = 'personal'
  assert.equal(view(s, 1).event, null)
  vote(s, 0, 1)
  assert(!JSON.stringify(view(s, 1)).includes('signed vinyl'))
  for (let i = 0; i < 2; i++) {
    send(s, 0, 'next')
    send(s, 1, 'next')
    s.phase = 'vote'
    s.event = events.love[0]
    s.type = 'love'
    vote(s, 0, 1)
    vote(s, 1, 1)
  }
  assert(s.history[2].note.includes('signed vinyl'))
})
test('Every character pairing can reach retirement with a full journal', () => {
  for (let i = 0; i < cast.length; i++)
    for (let j = i + 1; j < cast.length; j++) {
      const s = create({ avatar: i })
      join(s, { avatar: j })
      s.bank = 2000
      while (s.phase !== 'finish') {
        assert(s.turn < 60)
        send(s, s.active, 'spin')
        if (s.phase === 'vote') {
          vote(s, 0, 0)
          vote(s, 1, 0)
        } else if (s.phase === 'personal') vote(s, s.active, 2)
        assert.equal(s.phase, 'result')
        send(s, 1, 'next')
        send(s, 0, 'next')
      }
      assert.equal(s.age, 65)
      assert.equal(s.loss, null)
      assert.equal(s.history.length, s.turn + 1)
      assert.equal(s.history.filter((h) => h.travel?.mode === 'move').length, 4)
      assert.equal(s.history.at(-1).title, events.end[4].title)
      assert.equal(new Set(s.places).size, 5)
    }
})
test('Bankruptcy and zero bond end both runs', () => {
  for (const poor of [false, true]) {
    const s = disagree()
    if (poor) s.bank = 0
    else s.bond = 1
    if (poor) {
      s.event = events.end[4]
      vote(s, 1, 0)
    } else {
      vote(s, 0, 2)
      expire(s, 70000)
    }
    assert(s.loss)
  }
})
test(
  'Room API restricts seats, masks votes and processes simultaneous requests',
  {
    skip: !!(
      process.env.UPSTASH_REDIS_REST_URL ||
      process.env.KV_REST_API_URL ||
      process.env.VERCEL ||
      process.env.NODE_ENV === 'production'
    ),
  },
  async () => {
    const a = await room({ action: 'create', profile: one }),
      code = a.code
    const b = await room({ action: 'join', code, profile: two })
    await assert.rejects(() => room({ action: 'poll', code, token: 'x' }))
    await assert.rejects(() => room({ action: 'join', code, profile: two }))
    await room({ code, token: a.token, action: 'spin', phase: 'spin', turn: 0 })
    await Promise.all(
      [a, b].map((p, i) =>
        room({ code, token: p.token, action: 'choose', phase: 'vote', turn: 0, choice: i }),
      ),
    )
    let res = await room({ code, token: b.token, action: 'poll' })
    assert.equal(res.game.phase, 'talk')
    assert.deepEqual(res.game.votes, [0, 1])
    assert(!res.game.players[0].goals)
    assert(!JSON.stringify(res).includes(a.token))
  },
)
function advance(s, i = 2) {
  vote(s, 0, i)
  vote(s, 1, i)
  send(s, 0, 'next')
  send(s, 1, 'next')
}
function milestone(s) {
  s.pos = 11
  send(s, s.active, 'spin')
  const [job, visit, stay] = s.event.options
  assert.equal(job.mode, 'move')
  assert.equal(visit.mode, 'visit')
  assert.equal(stay.city, s.base)
  assert.equal(new Set([job.city, visit.city, stay.city]).size, 3)
  return s.event.options
}
test('Bengaluru start, permanent jobs replace the previous bonus, staying preserves it', () => {
  const s = pair()
  assert.deepEqual([s.city, s.base, s.raise], [0, 0, 0])
  s.bank = 2000
  const pay = s.income
  for (let i = 0; i < 2; i++) {
    const [job] = milestone(s)
    advance(s, 0)
    assert.deepEqual([s.base, s.city, s.raise, s.income], [job.city, job.city, job.raise, pay + job.raise])
  }
  const home = s.base,
    salary = s.income
  milestone(s)
  advance(s)
  assert.deepEqual([s.base, s.city, s.income], [home, home, salary])
})
test('Visits last two resolved stops, then return to the current home and keep the job', () => {
  const s = pair()
  s.bank = 2000
  const [job] = milestone(s)
  advance(s, 0)
  const [, trip] = milestone(s)
  advance(s, 1)
  assert.deepEqual([s.city, s.base, s.visitLeft], [trip.city, job.city, 2])
  for (let i = 2; i > 0; i--) {
    send(s, s.active, 'spin')
    assert.equal(s.city, trip.city)
    assert.equal(s.visitLeft, i)
    if (s.phase === 'vote') {
      vote(s, 0, 2)
      vote(s, 1, 2)
    } else if (s.phase === 'personal') vote(s, s.active, 2)
    send(s, 1, 'next')
    assert.equal(s.city, trip.city)
    send(s, 0, 'next')
  }
  assert.equal(s.visitLeft, 0)
  assert.equal(s.city, job.city)
  assert.equal(s.raise, job.raise)
  assert.deepEqual(s.places, [0, job.city, trip.city, job.city])
})
test('An unresolved move keeps both players home', () => {
  const s = pair()
  milestone(s)
  vote(s, 0, 0)
  vote(s, 1, 1)
  expire(s, 61000)
  assert.equal(s.travel.mode, 'stay')
  send(s, 0, 'next')
  send(s, 1, 'next')
  assert.deepEqual(s.places, [0])
})
test('Every opening roll in every chapter gives a local shared vote', async (t) => {
  const { localStories, arrival } = await import('../public/deck.js')
  for (let i = 0; i < 5; i++)
    for (let ch = 0; ch < 5; ch++)
      for (let roll = 1; roll <= 4; roll++) {
        const s = pair()
        s.chapter = ch
        s.city = i
        const mock = t.mock.method(Math, 'random', () => (roll - 0.5) / 4)
        send(s, 0, 'spin')
        mock.mock.restore()
        assert.equal(s.phase, 'vote')
        assert.equal(s.pos, roll)
        assert.equal(s.event.title, (s.type === 'choice' ? localStories : arrival[s.type])[i].title)
      }
})
test('New characters apply their advertised bonuses at the correct stop', (t) => {
  function team(avatar, partner = 4) {
    const s = create({ avatar })
    join(s, { avatar: partner })
    s.bank = 500
    return s
  }
  function prompt(s, type, card, pick = 0) {
    s.type = type
    s.event = card
    s.phase = 'vote'
    vote(s, 0, pick)
    vote(s, 1, pick)
    return s.history.at(-1)
  }
  const s = team(8)
  s.pos = 5
  const mock = t.mock.method(Math, 'random', () => 0)
  send(s, 0, 'spin')
  mock.mock.restore()
  assert.equal(s.type, 'chance')
  assert.equal(s.history[0].cash, s.event.options[0].cash + 18)
  const date = events.choice[3]
  assert.equal(prompt(team(9), 'choice', date).bond, date.options[0].bond + 3 + 5)
  const home = events.choice[1]
  assert.equal(prompt(team(10), 'choice', home).cash, home.options[0].cash + 25)
  assert.equal(prompt(team(11), 'match', events.match[0]).cash, 44)
  const movers = team(12)
  const [job] = milestone(movers)
  advance(movers, 0)
  assert.equal(movers.history[0].cash, job.cash + 18)
  const mediator = team(13)
  mediator.type = 'choice'
  mediator.event = home
  mediator.phase = 'vote'
  vote(mediator, 0, 0)
  vote(mediator, 1, 1)
  vote(mediator, 0, 1)
  assert.equal(mediator.history[0].bond, home.options[1].bond + 5)
  const style = team(14, 15)
  style.type = 'secret'
  style.event = events.secret[0]
  style.phase = 'personal'
  vote(style, 0, 2)
  assert.equal(style.history[0].cash, 15)
  assert.deepEqual(
    style.players.map((p) => p.wallet),
    [16, 13],
  )
})
