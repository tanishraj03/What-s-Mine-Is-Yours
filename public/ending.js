// The story of the whole game, told at the end: a title, what became of each dream,
// the moments that mattered and a few truths neither of you may enjoy.
import { dreams } from './deck.js'
import { goals } from './game.js'

export function ending(s) {
  const names = s.players.map((p) => p.name),
    list = goals(s),
    [a, b, both] = list,
    years = s.age - 21
  let title, story
  if (s.loss === 'Bankrupt')
    [title, story] = [
      'You lost everything but the furniture',
      'The money ran out at ' + s.age + '. You still talk about it, usually at dinner, usually laughing.',
    ]
  else if (s.loss === 'Walked away')
    [title, story] = [
      'You let each other go',
      'After ' +
        years +
        ' years you both chose the door. It was kind, in the end. You still know each other’s phone number by heart.',
    ]
  else if (s.loss)
    [title, story] = [
      'You drifted apart',
      'Nobody slammed a door. After ' + years + ' years, it just got quiet.',
    ]
  else if (a.done && b.done && both.done)
    [title, story] = [
      'You got everything you promised',
      'Every dream on the list came true. Almost nobody manages it. You did it together.',
    ]
  else if (a.done && b.done)
    [title, story] = [
      'You kept the promise',
      names[0] + ' and ' + names[1] + ' both got the life they wanted, without leaving the other behind.',
    ]
  else if (a.done !== b.done) {
    const got = a.done ? 0 : 1
    ;[title, story] = [
      names[got] + ' got the dream',
      names[1 - got] +
        '’s dream, “' +
        dreams[list[1 - got].key][0] +
        '”, never quite happened. Whether that was love or a mistake is something only you two can settle.',
    ]
  } else if (both.done)
    [title, story] = [
      'You chose “us”',
      'You both let your own dreams go, and made the one you share come true instead.',
    ]
  else
    [title, story] = [
      'Life had other plans',
      'None of the dreams came true. You did have ' +
        years +
        ' years together, though. That was never on the list.',
    ]
  // The moments with the biggest effect, back in the order they happened
  const weight = (h) =>
    Math.abs(h.bond) +
    Math.abs(h.cash) / 12 +
    3 * Object.values(h.goals || {}).reduce((n, v) => n + Math.abs(v), 0) +
    (h.fresh?.length ? 25 : 0) +
    ({ sequel: 6, truth: 14, crisis: 20 }[h.type] || 0) +
    (/Say hello|married/.test(h.note) ? 30 : 0)
  const moments = s.history
    .map((h, i) => [h, i])
    .filter(([h]) => h.reason !== 'The end')
    .sort((x, y) => weight(y[0]) - weight(x[0]))
    .slice(0, 5)
    .sort((x, y) => x[1] - y[1])
    .map(([h]) => h)
  const [p, q] = s.players,
    truths = []
  const more = (key, line, none) => {
    if (p[key] !== q[key]) {
      const top = p[key] > q[key] ? p : q,
        low = top === p ? q : p
      truths.push(line(top.name, top[key], low.name, low[key]))
    } else if (none && p[key]) truths.push(none(p[key]))
  }
  const times = (n) => (n === 0 ? 'never' : n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times')
  more(
    'gave',
    (top, n, low, m) => top + ' gave in ' + times(n) + ' in an argument. ' + low + ', ' + times(m) + '.',
    (n) => 'You each gave in ' + times(n) + '. Annoyingly fair.',
  )
  more(
    'wins',
    (top, n, low, m) =>
      top + ' won ' + n + ' mini game' + (n === 1 ? '' : 's') + '. ' + low + ' won ' + (m || 'none') + '.',
    (n) => 'You won ' + n + ' mini game' + (n === 1 ? '' : 's') + ' each.',
  )
  // Secrets that never came out during the game come out now.
  for (const h of s.hidden || [])
    truths.push('One last secret, from age ' + h.age + ': ' + names[h.who] + ' ' + h.what + '.')
  return { title, story, moments, truths, list }
}
