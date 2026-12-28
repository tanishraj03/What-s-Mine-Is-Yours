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
  goals,
  canUse,
  fits,
  newRoute,
  wear,
  raceTime,
} from '../public/game.js'
import {
  cast,
  cities,
  crosses,
  events,
  dreams,
  household,
  modes,
  paydays,
  powers,
  places,
  priced,
  regions,
  sequels,
  shared,
  startPay,
  types,
} from '../public/deck.js'
import { boards } from '../public/places.js'
import { games, playable } from '../public/games.js'
import { duels, legal, startDuel, move } from '../public/duels.js'
import { races, arenas, lasts, world } from '../public/arcade.js'
import { table } from '../public/tables.js'
import { ending } from '../public/ending.js'
import { room } from '../api/room.js'

const one = { avatar: 0, name: 'A', dream: 'world' },
  two = { avatar: 1, name: 'B', dream: 'family' }
// Games start in a random Indian city. Most tests are easier to read from Bengaluru.
const pair = (mode, a = one, b = two, near = '') => {
  const s = create(a, mode, near)
  join(s, b)
  s.city = s.base = 0
  s.places = [0]
  s.ours = 'good'
  return s
}
const send = (s, id, action, choice, now = 1000) =>
  act(s, id, { action, choice, turn: s.turn, phase: s.phase }, now)
const vote = (s, id, c, now) => send(s, id, 'choose', c, now)
// Put a particular card in front of both players.
function prompt(s, type, card) {
  s.type = type
  s.event = structuredClone(card)
  s.votes = [null, null]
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
function disagree(tile = 'choice', s = pair(), card = calm) {
  prompt(s, tile, card)
  vote(s, 0, 0)
  vote(s, 1, 1)
  return s
}
// Costs nothing and goes nowhere
const calm = {
  id: 'calm',
  title: 'Calm',
  story: 'Nothing much',
  options: ['A', 'B', 'C'].map((text) => ({ text, cash: 0, bond: 0, income: 0, goals: {} })),
}
const find = (type, title) => events[type].find((e) => e.title === title)
// Everything random goes one way while fn runs
const roll = (value, fn) => {
  const mock = test.mock.method(Math, 'random', () => value)
  try {
    return fn()
  } finally {
    mock.mock.restore()
  }
}
// Lands on a particular mini game
function start(kind, near = '') {
  const s = pair('quick', one, two, near)
  s.route = s.route.map((t, i) => (i > 0 && i < 8 ? 'game' : t))
  s.played = Object.fromEntries(Object.keys(games).map((k) => [k, k === kind ? 0 : 9]))
  send(s, 0, 'spin')
  assert.equal(s.event.game, kind)
  assert.equal(s.phase, 'play')
  s.bond = 50
  return s
}
// Plays whatever game is open to the end
function playOut(s, scores = [40, 41]) {
  const d = s.play.duel
  if (d)
    while (!d.over) {
      const can = legal(d)
      send(s, d.turn, 'move', can[Math.floor(Math.random() * can.length)])
    }
  else if (s.near) send(s, 0, 'scores', scores)
  else {
    for (const id of [0, 1]) send(s, id, 'ready')
    for (const id of [0, 1]) send(s, id, 'score', scores[id], 7000)
  }
  assert.equal(s.phase, 'result')
}

test('Open answers, secrets and what comes next are private', () => {
  const s = prompt(pair(), 'choice', calm)
  s.hidden = [{ who: 1, what: 'read {other}’s diary', age: 21, due: 9, caught: true }]
  s.queue = [{ key: 'lines', due: 3, who: 0, age: 21, text: 'x' }]
  vote(s, 1, 2)
  const a = view(s, 0)
  assert.equal(a.votes[1], -1)
  for (const k of ['hidden', 'queue', 'told', 'avoid']) assert.equal(a[k], undefined, k)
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
  agree(prompt(s, 'love', calm), 1)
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
    for (const g of goals(s)) assert(g.need > 2 && dreams[g.key])
  }
  assert(goals(pair('quick'))[0].need < goals(pair('full'))[0].need)
})
test('Every chapter has a crossroads and mini games, and nothing private comes first', () => {
  for (const mode of ['quick', 'full']) {
    const all = new Set()
    for (let n = 0; n < 200; n++) {
      const { route } = pair(mode)
      all.add(route.join())
      assert.equal(route[0], 'start')
      assert.equal(route.at(-1), 'end')
      assert(route.every((t) => types[t]))
      assert.equal(route.filter((t) => t === 'game').length, 3)
      assert(route.includes('choice'))
      const others = route.filter((t) => t !== 'game')
      assert.equal(new Set(others).size, others.length)
      assert(route.slice(1, 5).every((t) => t === 'game' || shared.includes(t)))
      assert(route.every((t, i) => !i || t !== route[i - 1]))
    }
    assert(all.size > 60, mode)
  }
})
test('Kinds of stop you have barely landed on come first', () => {
  const landed = Object.fromEntries(shared.map((t) => [t, 6]))
  for (let n = 0; n < 50; n++) {
    const route = newRoute('quick', landed)
    for (const t of ['secret', 'chance']) assert(route.includes(t), t)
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
test('There are at least twenty mini games however you play', () => {
  for (const near of ['', 'touch', 'keys']) assert(playable(near).length >= 20, near)
  assert(!playable('').some((kind) => arenas.includes(kind)), 'two devices never share one picture')
  assert(!playable('touch').includes('ships'), 'no secret fleets on a shared screen')
  for (const [kind, [name, how, , story, rule]] of Object.entries(games)) {
    assert(name && story && rule, kind)
    assert({ race: races, arena: arenas, duel: Object.keys(duels) }[how].includes(kind), kind)
  }
  for (const kind of races) assert.equal(raceTime[kind], lasts(kind), kind)
  // A pair doesn't see the same game twice until they've been through all of them.
  const s = pair('full'),
    seen = []
  for (let n = 0; n < 20; n++) {
    s.route = s.route.map((t, i) => (i > 0 && i < 12 ? 'game' : t))
    s.pos = 0
    send(s, s.active, 'spin')
    seen.push(s.event.game)
    playOut(s)
    s.queue = []
    s.bond = 80
    next(s)
  }
  assert.equal(new Set(seen).size, 20)
})
test('A race on one device settles once, and the winner earns the last word', () => {
  const s = start('kite', 'keys')
  for (const bad of [[1], [1, -1], [1, 1e6], [1, '2'], 5]) assert.throws(() => send(s, 0, 'scores', bad))
  assert.throws(() => send(s, 0, 'ready'))
  send(s, 0, 'scores', [30, 50])
  assert.deepEqual([s.victor, s.players[1].say, s.players[1].wins, s.players[0].say], [1, 1, 1, 0])
  assert.equal(s.history[0].cash, 10)
  const tie = start('tower', 'touch')
  send(tie, 0, 'scores', [20, 20])
  assert.equal(tie.victor, null)
  assert.equal(tie.history[0].bond, 7 - wear)
})
test('A race on two devices starts together and ends even if a score never arrives', () => {
  const s = start('snake')
  assert.throws(() => send(s, 0, 'scores', [9, 1]))
  assert.throws(() => send(s, 0, 'score', 5))
  send(s, 0, 'ready')
  assert.equal(s.play.start, null)
  send(s, 1, 'ready', undefined, 2000)
  assert.equal(s.play.start, 7000)
  assert.throws(() => send(s, 0, 'score', 5, 3000), 'nobody finishes before the start')
  send(s, 0, 'score', 30, 40000)
  assert.throws(() => send(s, 0, 'score', 90, 41000))
  assert.equal(s.phase, 'play')
  assert(!expire(s, 60000))
  assert(expire(s, 65000))
  assert.equal(s.phase, 'result')
  assert.deepEqual([s.scores, s.victor], [[30, 0], 0])
})
test('Turn-based games check every move and always finish', () => {
  const play = (kind, first, ...moves) => {
    const d = startDuel(kind, first)
    for (const n of moves) move(d, d.turn, n)
    return d
  }
  const four = play('four', 0, 0, 1, 0, 1, 0, 1, 0)
  assert.deepEqual([four.over, four.win, four.line.length], [true, 0, 4])
  assert.throws(() => move(startDuel('four', 0), 1, 3), 'not your turn')
  assert.throws(() => move(startDuel('four', 0), 0, 7))
  // Lines 0, 3, 12 and 13 close the first box, and closing it earns another go.
  const boxes = play('boxes', 0, 0, 3, 12, 13)
  assert.deepEqual([boxes.points, boxes.turn], [[0, 1], 1])
  assert.equal(play('chomp', 0, 1, 6, 0).win, 1)
  // Three seeds from the third cup end in the store.
  const seeds = play('mancala', 0, 2)
  assert.deepEqual([seeds.turn, seeds.points], [0, [1, 0]])
  const names = ['A', 'B'],
    face = () => ''
  for (const kind of Object.keys(duels))
    for (let n = 0; n < 60; n++) {
      const d = startDuel(kind, n % 2)
      for (let moves = 0; !d.over; moves++) {
        const can = legal(d)
        assert(can.length && moves < 600, kind)
        if (n < 3)
          assert(
            !/undefined|NaN/.test(table(structuredClone(d), { play: true, me: n % 2, names, face })),
            kind,
          )
        move(d, d.turn, can[Math.floor(Math.random() * can.length)])
      }
      if (kind === 'mancala') assert.equal(d.points[0] + d.points[1], 30)
      if (kind === 'boxes') assert.equal(d.points[0] + d.points[1], 9)
      assert.deepEqual(legal(d), [])
    }
})
test('Face-down cards, buried gems and enemy fleets never leave the server', () => {
  assert(view(start('pairs'), 0).play.duel.deck.every((c) => c === null))
  assert.equal(view(start('gems'), 1).play.duel.map, undefined)
  const s = start('ships')
  for (const id of [0, 1]) {
    const { fleets } = view(s, id).play.duel
    assert.equal(fleets[id].flat().length, 7)
    assert.equal(fleets[1 - id].length, 0)
  }
  // Giving up hands over the win.
  send(s, 1, 'quit')
  assert.deepEqual([s.victor, s.scores, view(s, 0).play.duel.fleets[1].length], [0, null, 3])
})
test('The action games survive random play', () => {
  const R = (n) => Math.floor(Math.random() * n),
    ways = ['left', 'right', 'up', 'down']
  for (const kind of [...races, ...arenas])
    for (let n = 0; n < 4; n++) {
      const shared = arenas.includes(kind)
      let over = false,
        lives = 3
      const g = {
        rand: Math.random,
        t: 0,
        steer: R(3) - 1,
        hold: [
          [R(3) - 1, 0],
          [0, R(3) - 1],
        ],
        add: (v) => assert(Number.isFinite(v)),
        hurt: () => (over = !--lives),
        end: () => (over = true),
        win: (who) => assert([0, 1].includes(who)),
        beep() {},
        pop() {},
      }
      const w = world(kind, g)
      for (; !over && g.t < lasts(kind); g.t += 1 / 30) {
        w.tick(1 / 30)
        const at = [R(320), R(shared ? 440 : 320)]
        if (shared) {
          if (!R(12)) w.tap?.(R(2), ...at)
          if (!R(12))
            w.dir?.(
              R(2),
              [
                [0, 1],
                [1, 0],
                [0, -1],
                [-1, 0],
              ][R(4)],
            )
          if (!R(4)) w.drag?.(R(2), ...at)
        } else {
          if (!R(12)) w.tap?.(...at)
          if (!R(12)) w.dir?.(ways[R(4)])
          if (!R(4)) w.drag?.(...at)
          if (!R(20)) w.lift?.()
          assert(!w.at || w.at().every(Number.isFinite), kind)
        }
      }
    }
})
test('The last word overrules a disagreement, once', () => {
  const s = disagree()
  assert.throws(() => send(s, 1, 'say'))
  s.players[1].say = 1
  send(s, 1, 'say')
  assert.equal(s.history[0].reason, 'Last word')
  assert.equal(s.history[0].text, 'B')
  assert.equal(s.history[0].bond, -8 - wear)
  assert.equal(s.players[1].say, 0)
})
test('Every power works once a chapter, and only at the right moment', () => {
  const holder = (key) => cast.findIndex((c) => c[2] === key)
  const team = (key) =>
    pair('full', { avatar: holder(key), name: 'P', dream: 'world' }, { ...two, avatar: holder(key) ? 0 : 1 })
  assert.equal(new Set(cast.map((c) => c[2])).size, Object.keys(powers).length)
  let s = team('step')
  assert.throws(() => send(s, 0, 'power', 9))
  assert(s.players[0].power)
  send(s, 0, 'power', 3)
  assert.equal(s.pos, 3)
  s = team('spark')
  s.bond = 40
  assert(!canUse(s, 1))
  send(s, 0, 'power')
  assert.equal(s.bond, 55)
  assert.throws(() => send(s, 0, 'power'))
  s = team('bonus')
  send(s, 0, 'power')
  assert.equal(s.bank, 50 + startPay)
  s = prompt(team('swap'), 'love', calm)
  vote(s, 1, 0)
  send(s, 0, 'power')
  assert.notEqual(s.event.id, 'calm')
  assert.deepEqual(s.votes, [null, null])
  const dear = structuredClone(calm)
  Object.assign(dear.options[0], { cash: -20, bond: 4, goals: { world: 2 } })
  s = prompt(team('double'), 'love', dear)
  send(s, 0, 'power')
  agree(s, 0)
  assert.deepEqual([s.history[0].cash, s.history[0].bond, s.points.world], [-40, 8 + 3 - wear, 4])
  s = prompt(team('haggle'), 'love', dear)
  send(s, 0, 'power')
  agree(s, 0)
  assert.equal(s.history[0].cash, -10)
  s = prompt(team('peek'), 'love', dear)
  assert(!canUse(s, 0))
  vote(s, 1, 2)
  send(s, 0, 'power')
  assert.equal(view(s, 0).votes[1], 2)
  assert.equal(view(s, 1).peeked, null)
  s = disagree('love', team('truce'))
  send(s, 0, 'power')
  assert.equal(s.history[0].reason, 'Truce')
  assert.equal(s.history[0].bond, -wear)
  // It's back in the next chapter
  s.pos = stops(s)
  next(s)
  assert(s.players[0].power)
})
test('Choices move dreams, and a dream comes true once', () => {
  const s = pair('quick'),
    e = structuredClone(find('choice', 'Only one of you')),
    [world] = goals(s)
  assert.equal(new Set(goals(s).map((g) => g.key)).size, 3)
  s.points.world = world.need - 1
  const big = structuredClone(calm)
  big.options[0].goals = { world: 3, family: -2 }
  agree(prompt(s, 'choice', big), 0)
  assert.deepEqual(s.done, ['world'])
  assert.deepEqual(s.history[0].fresh, ['world'])
  assert.equal(s.points.family, 0)
  assert.equal(s.history[0].bond, 3 + 8 - wear)
  next(s)
  agree(prompt(s, 'choice', big), 0)
  assert.equal(s.done.length, 1)
  assert.equal(goals(s)[0].now, world.need)
  // Whatever you're asked at a crossroads, something is at stake for a dream.
  assert(e.options.some((o) => Object.keys(o.goals).length))
  for (const c of events.choice)
    assert(
      c.options.some((o) => Object.keys(o.goals).length),
      c.title,
    )
  // Two players can never want the same thing.
  const t = create({ ...one, dream: 'joy' })
  join(t, { ...two, dream: 'joy' })
  assert.equal(new Set([t.players[0].dream, t.players[1].dream, t.ours]).size, 3)
})
test('A secret stays vague, and can come out later for the other player to judge', () => {
  const s = pair()
  Object.assign(prompt(s, 'secret', events.secret[0]), { phase: 'personal', decider: 0 })
  assert.equal(view(s, 1).event, null)
  assert.throws(() => vote(s, 1, 0))
  roll(0.1, () => vote(s, 0, 0))
  assert(s.history[0].text.includes('Nothing happened'))
  assert(!JSON.stringify(view(s, 1).history).includes(events.secret[0].options[0].text))
  assert.equal(s.hidden.length, 1)
  assert(s.hidden[0].caught)
  next(s)
  s.turn = s.hidden[0].due
  s.route = s.route.map((t, i) => (i > 0 && i < 12 ? 'love' : t))
  send(s, s.active, 'spin')
  assert.deepEqual([s.type, s.phase, s.decider], ['truth', 'personal', 1])
  assert(s.event.story.includes(s.players[0].name))
  assert(!/\{\w+\}/.test(JSON.stringify(s.event)))
  assert.throws(() => vote(s, 0, 0))
  vote(s, 1, 2)
  assert.equal(s.points.family, 4)
  assert.equal(s.hidden.length, 0)
})
test('Some choices come back, with the reason why', () => {
  const s = pair('quick')
  s.age = 25
  agree(prompt(s, 'family', find('family', 'So… any news?')), 0)
  assert.equal(s.life.trying, true)
  assert.equal(s.queue.length, 1)
  s.queue[0].key = 'birth'
  next(s)
  s.route = s.route.map((t, i) => (i > 0 && i < 8 ? 'game' : t))
  send(s, 1, 'spin')
  assert.equal(s.type, 'sequel')
  assert.deepEqual(s.because, { age: 25, text: 'Let’s try for a baby' })
  assert.equal(s.event.game, 'mash')
  playOut(s)
  assert.equal(s.victor, null)
  next(s)
  s.pos = 1
  send(s, 0, 'spin')
  assert.equal(s.event.id, 'name')
  // Nobody agrees on a name, so somebody else picks one.
  vote(s, 0, 0)
  vote(s, 1, 1)
  expire(s, 90000)
  assert.equal(s.life.kid, 'Gajendra')
  assert(s.history.at(-1).note.includes('Grandma'))
})
test('Every character pairing can reach 65 in both modes', () => {
  // Turns count from zero: all fours at one end, all ones at the other.
  const range = { quick: [5, 24], full: [14, 60] },
    seen = new Set(),
    kinds = new Set()
  for (const mode of ['quick', 'full'])
    for (let i = 0; i < cast.length; i++)
      for (let j = i + 1; j < cast.length; j++) {
        const s = pair(mode, { avatar: i }, { avatar: j }, ['', 'touch', 'keys'][(i + j) % 3])
        s.bank = 5000
        while (s.phase !== 'finish') {
          assert(s.turn < range[mode][1])
          send(s, s.active, 'spin')
          s.bond = 80
          assert(!JSON.stringify([s.event, s.because]).match(/\{\w+\}|undefined/))
          if (s.event.game) kinds.add(s.event.game)
          if (s.phase === 'personal') vote(s, s.decider, s.turn % 3)
          else if (s.phase === 'play') playOut(s)
          else if (s.phase === 'vote') for (const id of [0, 1]) vote(s, id, s.turn % 3)
          assert.equal(s.phase, 'result')
          assert(!JSON.stringify(s.history.at(-1)).match(/\{\w+\}|undefined/))
          next(s)
          assert.equal(s.route.length, stops(s) + 1)
          seen.add(s.city)
        }
        assert.equal(s.age, 65)
        assert.equal(s.loss, null)
        assert(s.turn >= range[mode][0])
        assert.equal(s.history.length, s.turn + 1)
        const end = ending(s)
        assert(end.title && end.story)
        assert(!JSON.stringify(end).match(/\{\w+\}|undefined/))
      }
  assert.equal(seen.size, cities.length, 'every city turns up sooner or later')
  kinds.delete('mash')
  assert.deepEqual([...kinds].sort(), Object.keys(games).sort(), 'and so does every mini game')
})
test('Families bail you out once, and an empty bond gets one last chance', () => {
  const spend = (s) => {
    const card = structuredClone(calm)
    card.options[0].cash = -9999
    agree(prompt(s, 'money', card), 0)
  }
  const poor = pair()
  spend(poor)
  assert.equal(poor.loss, null)
  assert.equal(poor.bank, 15)
  next(poor)
  spend(poor)
  assert.equal(poor.loss, 'Bankrupt')
  next(poor)
  assert.equal(poor.phase, 'finish')
  const cold = () => {
    const s = disagree()
    s.bond = 5
    expire(s, 70000)
    assert.equal(s.loss, null)
    next(s)
    s.route = s.route.map((t, i) => (i > 0 && i < 12 ? 'love' : t))
    send(s, 1, 'spin')
    assert.equal(s.type, 'crisis')
    return s
  }
  const stay = cold()
  agree(stay, 0)
  assert(stay.bond > 40)
  assert.equal(stay.loss, null)
  next(stay)
  stay.bond = 1
  agree(prompt(stay, 'love', { ...calm, options: calm.options.map((o) => ({ ...o, bond: -20 })) }), 0)
  assert.equal(stay.loss, 'Drifted apart')
  const go = cold()
  agree(go, 2)
  assert.equal(go.loss, 'Walked away')
})
test('Every place has a board, a full set of stories and a spot in a region', () => {
  assert.equal(boards.length, cities.length)
  assert(cities.length >= 24)
  assert.equal(new Set(cities.map((c) => c.name)).size, cities.length)
  cities.forEach((c, i) => {
    assert.equal(boards[i].name ?? c.name, c.name)
    for (const k of ['country', 'tag', 'job', 'work', 'visit']) assert(c[k], c.name + ' ' + k)
    for (const k of ['cost', 'raise', 'fare']) assert(c[k] > 0, c.name + ' ' + k)
    const { cards, game } = places[i]
    assert.equal(cards.length, 2)
    cards.forEach((card, n) => {
      assert.equal(card.id, 'local' + n + '@' + i)
      assert.equal(card.options.length, 3, c.name)
    })
    assert(
      ['', 'touch', 'keys'].every((near) => playable(near).includes(game.game)),
      c.name,
    )
    assert(game.title && game.story, c.name)
    assert(regions.any.includes(i))
    assert.notEqual(regions.india.includes(i), regions.world.includes(i))
  })
})
test('A new city usually has a story of its own to tell', () => {
  let told = 0
  for (let n = 0; n < 300; n++) {
    const s = pair()
    s.city = 13
    s.route = s.route.map((t, i) => (i > 0 && i < 12 ? 'love' : t))
    send(s, 0, 'spin')
    if (s.event.id.endsWith('@13')) told++
  }
  assert(told > 100 && told < 200, String(told))
})
test('Every story is complete, unique and only appears when it makes sense', () => {
  const all = [...Object.values(events).flat(), ...places.flatMap((p) => p.cards)],
    titles = all.map((e) => e.title)
  assert(titles.length > 190)
  assert.equal(new Set(titles).size, titles.length)
  const follow = new Set()
  for (const e of [...all, ...Object.values(sequels)]) {
    const text = JSON.stringify(e)
    for (const thing of ['kid', 'pet'])
      if (text.includes('{' + thing + '}')) assert.equal(e.needs, thing, e.title)
    for (const o of e.options) {
      assert(!o.risk || (o.risk.chance > 0 && o.risk.chance < 1), e.title)
      for (const part of o.risk ? [o, o.risk.win, o.risk.lose] : [o])
        for (const key in part.goals)
          assert(dreams[key] || ['me', 'you', 'us'].includes(key), e.title + ': ' + key)
      for (const key of [o.then, o.winThen].filter(Boolean).flatMap((k) => k.split('|'))) follow.add(key)
      assert(!o.gives || household[o.gives] || o.gives === 'trying', e.title + ': ' + o.gives)
    }
  }
  for (const key of follow) assert(sequels[key], key)
  for (const key in sequels) assert(follow.has(key) || key === 'name', key + ' can never happen')
  for (const [type, list] of Object.entries(events))
    list.forEach((e, i) => {
      assert.equal(e.id, type + i)
      assert.equal(e.options.length, type === 'chance' ? 1 : 3, e.title)
      assert(type !== 'secret' || e.what, e.title)
    })
  const s = pair(),
    school = events.family.find((e) => e.kid?.[0] === 3 && e.kid[1] === 8)
  s.age = 30
  assert(!fits(s, school))
  Object.assign(s.life, { kid: 'Ruhi', kidAge: 26 })
  assert(fits(s, school))
  s.age = 45
  assert(!fits(s, school))
  // Whatever the pair's life looks like, there is always something to draw.
  for (const life of [{}, { kid: 'A', kidAge: 21, pet: 'B', parents: true, home: true, business: true }])
    for (let age = life.kid ? 27 : 21; age <= 65; age++)
      for (const type of Object.keys(events).filter((t) => t !== 'end' && t !== 'secret'))
        assert(events[type].filter((e) => fits({ ...s, age, life }, e)).length > 4, type + ' at ' + age)
})
test('Stories from earlier games are held back, and junk from the browser is ignored', () => {
  const recent = events.career.slice(0, 12).map((e) => e.id)
  const s = create({ ...one, recent: [...recent, '<b>', 4, null, 'x'.repeat(99)] }, 'full')
  assert.deepEqual(s.avoid, recent)
  join(s, two)
  for (let n = 0; n < 60; n++) {
    s.route = s.route.map((t, i) => (i > 0 && i < 12 ? 'career' : t))
    Object.assign(s, { pos: 0, phase: 'spin', told: [], age: 21 })
    send(s, s.active, 'spin')
    assert(!recent.includes(s.event.id))
  }
  assert.equal(view(s, 0).avoid, undefined)
  assert.equal(view(s, 0).told, undefined)
  assert.deepEqual(create({ ...one, recent: 'no' }).avoid, [])
})
test('Pay only arrives when the pair crosses a payday mark', () => {
  assert.deepEqual(
    [paydays(12), paydays(8)],
    [
      [6, 12],
      [4, 8],
    ],
  )
  assert(crosses(12, 5, 6) && crosses(12, 3, 7) && crosses(12, 11, 12))
  assert(!crosses(12, 0, 4) && !crosses(12, 6, 10))
  for (const [from, paid] of [
    [0, false],
    [5, true],
    [6, false],
    [11, true],
  ]) {
    const s = pair()
    s.pos = from
    const { bank, income } = s
    assert.equal(income, startPay)
    send(s, 0, 'spin')
    if (s.type === 'chance' || s.event.game) continue
    assert.equal(s.paid, paid ? income : null)
    assert.equal(s.bank, bank + (paid ? income : 0))
    // The decision itself pays nothing extra.
    const before = s.bank
    if (s.phase === 'personal') vote(s, 0, 2)
    else agree(s, 0)
    const { from: start, lines, payday } = s.receipt
    assert.equal(payday, paid ? income : 0)
    assert.equal(start.bank, bank)
    assert.equal(s.bank, before + lines.reduce((n, l) => n + l[1], 0))
  }
})
test('Prices rise with age', () => {
  assert(priced(-100, 21) > priced(-100, 40) && priced(-100, 40) > priced(-100, 65))
  assert.equal(priced(0, 50), 0)
})
test('Gambles, new jobs and new arrivals change your life', () => {
  const tip = events.money.find((e) => e.options.some((o) => o.risk)),
    pick = tip.options.findIndex((o) => o.risk)
  for (const [value, side] of [
    [0.01, 'win'],
    [0.99, 'lose'],
  ]) {
    const s = pair()
    s.bank = 5000
    const { cash, risk } = tip.options[pick]
    prompt(s, 'money', tip)
    roll(value, () => agree(s, pick))
    assert.equal(s.history[0].cash, cash + risk[side].cash)
    assert(s.history[0].text.includes(risk[side].text))
    assert.equal(s.luck, side === 'win')
  }
  const s = pair()
  s.bank = 500
  agree(prompt(s, 'career', find('career', 'Room 12B needs a teacher')), 0)
  assert.equal(s.players[0].job, 'Teacher')
  assert.equal(s.counts.jobs, 1)
  next(s)
  agree(prompt(s, 'family', { ...sequels.name, id: 'name' }), 1)
  assert.equal(s.life.kid, sequels.name.options[1].text)
  assert(s.history[1].note.includes(s.life.kid))
  assert.equal(s.life.kidAge, s.age)
})
test('A choice in the middle of a chapter changes the board and reshuffles what is ahead', () => {
  const s = pair()
  s.pos = 4
  const seed = s.seed,
    before = [...s.route]
  const goa = structuredClone(calm)
  Object.assign(goa.options[0], { to: 5, mode: 'visit' })
  agree(prompt(s, 'choice', goa), 0)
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
    const card = structuredClone(calm)
    card.options[0].to = 'hills'
    prompt(s, 'love', card)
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
    s.told = events.chance.filter((e) => e !== cards[title]).map((e) => e.id)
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
function milestone(s, value) {
  const mock = value === undefined ? null : test.mock.method(Math, 'random', () => value)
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
    agree(prompt(s, 'love', calm), 1)
    send(s, 1, 'next')
    assert.equal(s.city, trip.city)
    send(s, 0, 'next')
  }
  assert.deepEqual([s.visitLeft, s.city], [0, 0])
  assert.deepEqual(s.places, [0, trip.city, 0])
  assert.equal(s.counts.trip, 1)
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
test('Rooms saved by earlier versions keep working', () => {
  // The first version: fixed routes, no game lengths
  const s = pair()
  for (const k of [
    'mode',
    'route',
    'seed',
    'version',
    'points',
    'done',
    'ours',
    'queue',
    'hidden',
    'paydays',
  ])
    delete s[k]
  s.players = s.players.map(({ avatar, name }) => ({ avatar, name, goals: [0, 1, 2], wallet: 10 }))
  s.counts = { sync: 1, votes: 2 }
  s.income = 14
  s.chapter = 2
  s.city = 3
  Object.assign(prompt(s, 'choice', calm), { phase: 'talk', votes: [0, 1], initial: [0, 1], deadline: 5e4 })
  const v = view(structuredClone(s), 0)
  assert.equal(v.mode, 'full')
  assert.equal(v.route.length, 13)
  // The last version: other kinds of stop, and secret goals instead of dreams
  const t = pair('quick')
  Object.assign(t, {
    version: 3,
    route: ['start', 'build', 'match', 'love', 'career', 'secret', 'money', 'chance', 'end'],
  })
  for (const k of ['points', 'done', 'ours', 'queue', 'hidden']) delete t[k]
  t.players = t.players.map(({ avatar, name }) => ({ avatar, name, goals: [0, 1, 2], wallet: 10 }))
  for (const game of [s, t]) {
    view(game, 0)
    assert.equal(game.phase, 'spin')
    assert(game.route.every((k) => types[k]))
    assert.equal(new Set(goals(game).map((g) => g.key)).size, 3)
    for (let n = 0; n < 60 && game.phase !== 'finish'; n++) {
      send(game, game.active, 'spin')
      if (game.phase === 'personal') vote(game, game.decider, 2)
      else if (game.phase === 'play') playOut(game)
      else if (game.phase === 'vote') for (const id of [0, 1]) vote(game, id, 0)
      next(game)
    }
    assert.equal(game.phase, 'finish')
  }
  // Version 4: the same rules with other mini games
  const old = { ...calm, id: 'mind1', game: 'mind' }
  const open = Object.assign(prompt(pair(), 'game', old), { version: 4 })
  view(open, 0)
  assert.equal(open.phase, 'spin')
  const over = Object.assign(pair(), { version: 4, event: old, type: 'game', phase: 'result' })
  over.scores = [1, 1]
  over.ready = [false, false]
  assert.equal(view(over, 0).event.game, null)
  next(over)
  assert.equal(over.phase, 'spin')
})
// Both players ready up, swap live scores and hand in their results.
async function race(code, a, b) {
  const send = (p, action, extra) => room({ code, token: p.token, action, phase: 'play', turn: 0, ...extra })
  await Promise.all([send(a, 'ready'), send(b, 'ready')])
  await send(a, 'live', { n: 10, at: [5.4, 9], over: false })
  const { rival } = await send(b, 'live', { n: 20, at: 'junk', over: true })
  assert.deepEqual(rival, { n: 10, at: [5, 9], over: false })
  assert.deepEqual((await send(a, 'live', { n: 10 })).rival, { n: 20, at: null, over: true })
  assert.equal((await send(a, 'live', { n: -5 })).rival, null)
  await assert.rejects(() => room({ code, token: 'x', action: 'live', n: 1 }))
  const real = Date.now
  const mock = test.mock.method(Date, 'now', () => real() + 6000)
  await Promise.all([send(a, 'score', { choice: 10 }), send(b, 'score', { choice: 20 })])
  mock.mock.restore()
}
test(
  'Two devices can race live',
  { skip: !!(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || process.env.VERCEL) },
  async () => {
    for (let n = 0; n < 200; n++) {
      const a = await room({ action: 'create', profile: one, mode: 'quick' }),
        { code } = a,
        b = await room({ action: 'join', code, profile: two }),
        { game } = await room({ code, token: a.token, action: 'spin', phase: 'spin', turn: 0 })
      if (games[game.event.game]?.[1] !== 'race') continue
      await race(code, a, b)
      const res = await room({ code, token: a.token, action: 'poll' })
      assert.deepEqual([res.game.phase, res.game.scores, res.game.victor], ['result', [10, 20], 1])
      return
    }
    assert.fail('no race in 200 rooms')
  },
)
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
    assert.deepEqual(await room({ action: 'peek', code }), { host: 0, dream: 'world', mode: 'quick' })
    await assert.rejects(() => room({ action: 'create', profile: one, mode: 'nope' }))
    const b = await room({ action: 'join', code, profile: two })
    await assert.rejects(() => room({ action: 'poll', code, token: 'x' }))
    await assert.rejects(() => room({ action: 'join', code, profile: two }))
    await room({ code, token: a.token, action: 'spin', phase: 'spin', turn: 0 })
    let res = await room({ code, token: b.token, action: 'poll' })
    const g = res.game.event.game,
      send = (p, phase, choice, action = 'choose') =>
        room({ code, token: p.token, action, phase, turn: 0, choice })
    if (g) {
      if (res.game.play.duel) await send(a, 'play', 0, 'quit')
      else await race(code, a, b)
    } else {
      await Promise.all([send(a, 'vote', 0), send(b, 'vote', 1)])
      res = await room({ code, token: b.token, action: 'poll' })
      assert.equal(res.game.phase, 'talk')
      assert.deepEqual(res.game.initial, [0, 1])
      await send(a, 'talk', 2)
      res = await room({ code, token: b.token, action: 'poll' })
      assert.deepEqual(res.game.votes, [-1, null])
      await send(b, 'talk', 2)
    }
    res = await room({ code, token: b.token, action: 'poll' })
    assert.equal(res.game.phase, 'result')
    assert.equal(res.game.hidden, undefined)
    assert(!JSON.stringify(res).includes(a.token))
  },
)
