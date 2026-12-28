import { oval, slab, band, rough } from './terrain.js'
import { c } from './build.js'
const pi = Math.PI
const water = (color, shallow, marks) => ({ kind: 'sea', color, shallow, marks })
const mix = (rnd, ...options) => {
  let n = rnd() * options.reduce((a, [w]) => a + w, 0)
  for (const [w, fn] of options) if ((n -= w) <= 0) return fn()
}

const bengaluru = {
  light: 'day',
  base: { kind: 'plain', color: '#a7d38a', marks: ['#98c97a', '#b8dc97', '#7dbb63', '#8cc470'] },
  land: (x, z) => slab(x, z, 0, -1, 31, 20.4, 3),
  ground: '#8ecb6b',
  earth: '#c59a6d',
  patch: '#7dbf5c',
  straight: true,
  path: [
    [-13, 5.8],
    [-7, 5.8],
    [-7, -1.8],
    [0, -1.8],
    [0, 5.8],
    [7, 5.8],
    [7, -1.8],
    [13, -1.8],
  ],
  marks: [
    ['Vidhana Soudha', -1, 3.8, -8],
    ['Namma Metro', -9.5, 2.9, -4.9],
    ['UB City', 9.6, 8.6, -8.4],
    ['Lalbagh', 3.5, 2.3, 1.9],
  ],
  build(k, w) {
    const { box, soft, disc, half, rnd, pick } = k
    // Vidhana Soudha: granite, a long colonnade and one great dome.
    w.reserve(-1, -8, 4.6)
    box(-1, 0.18, -8, 9, 0.36, 2.9, '#e9dcc4')
    box(-1, 1.25, -8.2, 8.4, 1.9, 1.9, '#eee3cf')
    for (let i = 0; i < 15; i++) disc(-4.9 + i * 0.557, 1.15, -7.08, 0.2, 1.7, 0.2, c.chalk)
    box(-1, 2.1, -7.6, 8.8, 0.24, 1.4, c.white)
    box(-1, 2.5, -8.2, 3.2, 0.8, 2, '#eee3cf')
    k.windows(-1, 0.3, -8.2, 8.4, 1.7, 1.9, 2, 14)
    k.dome(-1, 2.85, -8.2, 2.1, '#e4d4b6')
    for (const a of [-4.7, 2.7]) k.dome(a, 2.2, -8.2, 1.1, '#e4d4b6')
    for (let i = 0; i < 5; i++) box(-1, 0.3 - i * 0.07, -6.5 + i * 0.17, 3.4, 0.09, 0.2, c.chalk)
    // UB City and the tech parks
    w.reserve(9.6, -8.4, 2)
    k.glassTower(9.6, 0, -8.4, 2.2, 6.3, 2.1, c.glass, c.chalk, false)
    box(9.6, 6.7, -8.4, 1.6, 0.8, 1.5, c.white)
    k.pyr(9.6, 7.1, -8.4, 1.8, 1.4, 1.7, '#78aea8')
    k.cone(9.6, 8.7, -8.4, 0.12, 0.9, 0.12, c.gold)
    k.railway(-15, 15, -4.9, 1.75)
    for (let x = -14; x < 15; x += 3) w.reserve(x, -4.9, 0.9)
    // Lalbagh's glasshouse
    w.reserve(3.5, 1.9, 2.1)
    disc(3.5, 0.03, 1.9, 4.4, 0.05, 3.9, '#b5dd90')
    box(3.5, 0.5, 1.7, 2.9, 0.9, 1.3, '#bfe9ee')
    box(3.5, 0.5, 1.7, 1.2, 0.9, 2.3, '#bfe9ee')
    for (let i = 0; i <= 8; i++) box(2.05 + i * 0.3625, 0.5, 1.7, 0.05, 0.94, 1.34, c.chalk)
    k.at(3.5, 0.95, 1.7, pi / 2, 1, () => k.arch(0, 0, 0, 1.4, 0.7, 2.95, '#d9f6f7'))
    k.arch(3.5, 0.95, 1.7, 1.25, 0.9, 2.35, '#d9f6f7')
    k.dome(3.5, 1.65, 1.7, 0.7, '#bfe9ee', c.chalk)
    for (let i = 0; i < 6; i++) k.flowers(2.1 + i * 0.55, 0, 3.4)
    // Cubbon Park: the red library, a bandstand, lawns
    disc(-3.5, 0.03, 2.4, 4.8, 0.05, 6.2, '#a5d97f')
    w.reserve(-3.5, 1, 1.5)
    box(-3.5, 0.7, 0.9, 2.9, 1.3, 1.1, '#d5482c')
    k.windows(-3.5, 0, 0.9, 2.9, 1.3, 1.1, 2, 6)
    for (const a of [-1.45, 0, 1.45]) soft(-3.5 + a, 0.85, 0.95, 0.5, 1.7, 1.25, '#e2593a')
    box(-3.5, 1.42, 0.9, 3.1, 0.13, 1.25, c.white)
    w.reserve(-3.5, 4.2, 0.9)
    for (let i = 0; i < 8; i++)
      disc(-3.5 + Math.sin(i * 0.785) * 0.6, 0.45, 4.2 + Math.cos(i * 0.785) * 0.6, 0.08, 0.8, 0.08, c.chalk)
    disc(-3.5, 0.08, 4.2, 1.6, 0.16, 1.6, c.white)
    k.cone(-3.5, 1.1, 4.2, 1.8, 0.6, 1.8, '#3b8f78')
    w.kerbside(9, 1.75, (x, y, z) => k.lamp(x, y, z))
    w.rows(
      {
        gap: 2.15,
        deep: 2.1,
        r: 0.95,
        within: (x, z) => z < -5.6 || x > 9.4 || x < -9.5 || (z > 7.4 && Math.abs(x) > 9),
      },
      (x, y, z, max) => {
        const h = Math.min(max, 1.6 + rnd() * (z < -6 ? 3.2 : 1.6))
        if (h > 2.6 && rnd() < 0.45)
          k.glassTower(x, y, z, 1.6, h, 1.5, pick(['#33748c', '#3f8f9b', '#4a6fa5']))
        else
          k.flats(
            x,
            y,
            z,
            1.6,
            Math.max(1.2, h),
            1.4,
            pick(['#ffa596', '#98ced6', '#f7cb94', '#fae8c8', '#c7e0b0', '#e7b7cf']),
          )
      },
    )
    w.traffic(['auto'], ['bus', '#3f7fc4'], ['auto'], ['car', c.white], ['auto'], ['auto'])
    w.scatter(46, 0.55, (x, y, z, max) =>
      mix(
        rnd,
        [6, () => k.tree(x, y, z, 0.7 + rnd() * 0.55)],
        [2, () => k.tree(x, y, z, 0.95, 'pink')],
        [1, () => k.tree(x, y, z, 1, 'flame')],
      ),
    )
    w.scatter(26, 0.4, (x, y, z) =>
      mix(
        rnd,
        [3, () => k.crowd(x, y, z, 2, 0.3)],
        [2, () => k.bush(x, y, z)],
        [2, () => k.flowers(x, y, z)],
        [1, () => k.bench(x, y, z)],
      ),
    )
    w.scatter(5, 0.7, (x, y, z) => k.stall(x, y, z))
    k.birds(0, 6, -3, 5)
  },
}

const shambhavi = [
  [-18, -3.6],
  [-10, -2.2],
  [-4.4, -1.2],
  [1, -2.6],
  [6, -1.4],
  [11, -2.8],
  [18, -1.6],
]
const mulki = {
  light: 'bright',
  base: water('#4fd0d8', '#8ce9dd', ['#b5f7ea', '#3dbfcd', '#e2ffe8']),
  land: (x, z) =>
    Math.min(
      slab(x, z, 0.5, -1.2, 30, 19.6, 5) + rough(x, z, 3.6) * 0.9,
      -band(x, z, 1.15, shambhavi),
      6.6 - z + Math.sin(x * 0.5) * 0.9 + 1.4,
    ),
  ground: '#ffe2a4',
  earth: '#e3b679',
  beach: '#fff1cb',
  layers: [
    { f: (x, z) => -z - 4.3 + rough(x, z, 3) * 0.9, y: 0.02, top: '#9fd06b', side: '#c9a467', deep: 0.05 },
  ],
  road: {
    color: '#d9a566',
    kerb: '#f6dfb0',
    dash: '#fff8e2',
    deck: '#b57a48',
    rail: '#8d5a35',
    pier: '#7a4f30',
  },
  path: [
    [-13, 4.2],
    [-9.4, 5.9],
    [-4.6, 5],
    [-2.4, 1.2],
    [-5, -3.6],
    [-1, -7.2],
    [4.4, -6.4],
    [5.6, -1.6],
    [2.6, 3],
    [6.8, 5.8],
    [11, 3.8],
    [12.6, -0.2],
  ],
  marks: [
    ['Surf school', -7.6, 2.4, 1.8],
    ['Lighthouse', -12.2, 5.6, -6.6],
    ['Shambhavi River', 9, 0.4, -2.3],
    ['Coconut grove', 10.4, 3.2, -7],
  ],
  build(k, w) {
    const { box, ball, disc, rnd, pick } = k
    w.reserve(-12.2, -6.6, 1.3)
    k.lighthouse(-12.2, 0, -6.6, 4)
    // Mantra-style surf school: a thatched verandah with a rack of boards
    w.reserve(-7.6, 1.7, 1.9)
    k.house(-7.9, 0, 1.3, 2.6, 1.15, { walls: '#ffc671', roof: '#b98548', cafe: true })
    for (let i = 0; i < 6; i++)
      ball(
        -6.2 + i * 0.27,
        0.72,
        2.3,
        0.22,
        1.5,
        0.1,
        pick([c.red, c.white, '#34b4ab', c.gold, '#e58bb0']),
        0,
        0.1,
        -0.12,
      )
    box(-5.5, 0.5, 2.2, 1.8, 0.06, 0.06, c.wood)
    w.reserve(1.2, -4.6, 1.2)
    k.house(1.2, 0, -4.8, 1.9, 1.05, { walls: '#a2dedc', roof: c.tile })
    w.rows(
      { gap: 2.6, deep: 2.3, r: 1, within: (x, z) => z < -5 && x > -9 },
      (x, y, z) =>
        rnd() < 0.5 &&
        k.house(x, y, z, 1.6, 0.95, {
          walls: pick([c.white, '#ffc269', '#a2dedc', '#ffb199']),
          roof: pick([c.tile, '#c4552f']),
        }),
    )
    w.scatter(62, 0.42, (x, y, z) => k.palm(x, y, z, 1.5 + rnd() * 1.1), {
      within: (x, z) => z < 1 || rnd() < 0.4,
    })
    w.scatter(
      14,
      0.6,
      (x, y, z) => {
        k.parasol(x, y, z, pick([c.red, '#34b4ab', c.gold]))
        box(x + 0.35, y + 0.08, z + 0.2, 0.34, 0.08, 0.8, c.chalk)
        k.folk(x - 0.3, y, z + 0.3)
      },
      { within: (x, z) => z > 2.4 },
    )
    w.scatter(24, 0.35, (x, y, z) =>
      mix(
        rnd,
        [3, () => k.crowd(x, y, z, 2, 0.25)],
        [2, () => k.boulder(x, y, z, 0.4, '#a9a08c')],
        [2, () => k.bush(x, y, z, 0.55, '#7dbb4b')],
      ),
    )
    // Surf: rolling white lines and riders
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 15; j++)
        if (rnd() < 0.75)
          k.ball(
            -14 + j * 2 + rnd(),
            -0.58,
            9.4 + i * 1.15 + Math.sin(j * 0.8 + i) * 0.35,
            2.5,
            0.16,
            0.22,
            '#e8fff8',
            0,
            Math.cos(j * 0.8 + i) * -0.14,
          )
    }
    for (const [x, z, t] of [
      [-8, 9.9, c.gold],
      [-1, 10.8, c.red],
      [6, 10.2, '#e58bb0'],
    ]) {
      k.ball(x, -0.44, z, 1.1, 0.1, 0.3, t, 0, 0.4)
      k.folk(x, -0.42, z)
    }
    k.boat('row', -8, -2, c.red, 0.1)
    k.boat('row', 8.6, -2.2, c.gold, 0.1)
    k.boat('sail', 11, 10.6, '#ea5442')
    w.traffic(['jeep', '#e2a13c'], ['auto'])
    k.birds(0, 5, 2, 5)
  },
}

const mumbai = {
  light: 'gold',
  base: water('#5fc4d6', '#98e2de', ['#b3f0ea', '#45abc2', '#ffe9cb']),
  land: (x, z) =>
    Math.min(
      slab(x, z, 0, -0.6, 30.6, 18.6, 3.4),
      -Math.max(oval(x, z, -4, -1.6, 6, 4.7), slab(x, z, -4.6, -8, 9.4, 8, 1.5)),
    ),
  ground: '#a9c98a',
  earth: '#b98f68',
  beach: '#f2cf98',
  patch: '#99bd7b',
  road: { kerb: '#efe3c4', edge: '#ffe0a0' },
  path: [
    [-13, -6.5],
    [-12.4, -1],
    [-10, 3.8],
    [-5, 6],
    [0.8, 5.6],
    [4.4, 2.2],
    [4.4, -3],
    [8, -6],
    [12, -3.2],
    [12.6, 2.2],
  ],
  marks: [
    ['Marine Drive', -5.4, 0.8, 4.2],
    ['Gateway of India', 8.6, 3.6, -0.6],
    ['Sea Link', -4.6, 5.2, -8.8],
    ['The Taj', 8.2, 3.4, 5.6],
  ],
  build(k, w) {
    const { box, disc, rnd, pick } = k
    // Sea Link
    for (const [a, b] of [[-10, 0.9]]) {
      box((a + b) / 2, 0.75, -8.8, b - a + 2.6, 0.18, 1, '#7c8791')
      for (let x = a; x <= b; x += 1.8) box(x, 0.1, -8.8, 0.24, 1.3, 0.8, c.chalk)
      for (const x of [-7, -2.2]) {
        for (const s of [-1, 1]) k.box(x, 2.7, -8.8 + 0.42 * s, 0.24, 4.6, 0.2, c.white, -0.09 * s)
        for (let j = -5; j <= 5; j++)
          if (j)
            box(
              x + j * 0.21,
              0.85 + 1.85,
              -8.35,
              0.035,
              Math.hypot(3.7, j * 0.42),
              0.035,
              c.white,
              0,
              0,
              Math.atan((j * 0.42) / 3.7),
            )
      }
    }
    k.drive(
      'car',
      [
        [-10.6, 0.84, -8.8],
        [1.6, 0.84, -8.8],
      ],
      1.6,
      0.2,
      c.red,
    )
    k.drive(
      'car',
      [
        [-10.6, 0.84, -8.8],
        [1.6, 0.84, -8.8],
      ],
      1.3,
      0.7,
      c.white,
    )
    // Gateway of India
    w.reserve(8.6, -0.8, 2)
    disc(8.6, 0.03, -0.6, 4.6, 0.06, 4.2, '#e6d3aa')
    box(8.6, 1.15, -0.8, 3.1, 2.3, 1.2, '#dda55f')
    k.ogive(8.6, 0, -0.8, 1.2, 1.95, 1.26, '#7a4b35')
    for (const a of [-1.12, 1.12]) k.ogive(8.6 + a, 0, -0.8, 0.5, 1.2, 1.26, '#7a4b35')
    box(8.6, 2.05, -0.8, 3.3, 0.14, 1.4, c.white)
    box(8.6, 2.5, -0.8, 1.9, 0.5, 1.2, '#e9b673')
    for (const a of [-1.3, -0.62, 0.62, 1.3]) {
      disc(8.6 + a, 1.4, -0.12, 0.26, 2.8, 0.26, '#e9b673')
      k.onion(8.6 + a, 2.75, -0.12, 0.38, 0.5, 0.38, '#c98a4a')
    }
    k.crowd(8.4, 0.06, 0.9, 6, 0.9)
    // The Taj Mahal Palace
    w.reserve(8.2, 5.8, 2.2)
    box(8.2, 0.85, 5.9, 4, 1.7, 1.3, '#e8d5bd')
    k.windows(8.2, 0, 5.9, 4, 1.7, 1.3, 3, 9)
    for (const a of [-1.95, 1.95]) {
      disc(8.2 + a, 1, 6.2, 0.8, 2, 0.8, '#e8d5bd')
      k.onion(8.2 + a, 2, 6.2, 0.86, 0.8, 0.86, '#c8553d')
    }
    k.dome(8.2, 1.7, 5.9, 1.2, '#c8553d')
    // Chowpatty and the promenade
    for (let i = 0; i < 13; i++) {
      const a = 0.55 + i * 0.17
      disc(-4 + Math.cos(a) * 6.15 * -1, 0.1, -1.6 + Math.sin(a) * 4.85, 0.36, 0.3, 0.36, '#d9cbb1')
    }
    w.kerbside(5, 1.55, (x, y, z) => k.lamp(x, y, z, '#4b5563'))
    w.rows({ gap: 1.9, deep: 1.95, r: 0.88 }, (x, y, z, max) => {
      const h = Math.min(max, 1.4 + rnd() * (z < -5 ? 4.4 : 1.9))
      mix(
        rnd,
        [
          3,
          () =>
            k.flats(x, y, z, 1.45, h, 1.35, pick(['#ffa987', '#ffd19a', '#f7c586', '#e8c9b0', '#c9d7d0'])),
        ],
        [h > 2.2 ? 2 : 0, () => k.deco(x, y, z, 1.5, h, 1.4, pick(['#ffe3b8', '#f5b88f', '#f3d5c0']))],
        [h > 3 ? 2 : 0, () => k.glassTower(x, y, z, 1.4, h, 1.35, '#4c7f95')],
      )
    })
    k.railway(3, 15, -9.4, 0.32, { tone: '#7b3fa0', body: '#efe6d8', beam: '#8d8577', cars: 3 })
    w.traffic(
      ['taxi', '#283842', '#ffc324'],
      ['bus', c.red, true],
      ['taxi', '#283842', '#ffc324'],
      ['taxi', '#283842', '#ffc324'],
      ['car', c.chalk],
    )
    w.scatter(30, 0.4, (x, y, z) =>
      mix(rnd, [3, () => k.palm(x, y, z, 1.7 + rnd() * 0.7)], [2, () => k.tree(x, y, z, 0.8)]),
    )
    w.scatter(24, 0.32, (x, y, z) =>
      mix(rnd, [3, () => k.crowd(x, y, z, 3, 0.3)], [1, () => k.bush(x, y, z)]),
    )
    k.boat('ferry', -5, -1, '#e2703a', 0.2)
    k.boat('sail', -2, -3.8, c.gold)
    k.boat('row', -8, -3, '#3f7fc4', 0.5)
    k.boat('ferry', 2, 11.4, c.red, 0, [[14, 11.4]])
    k.birds(-4, 5, -2, 6)
  },
}

const munnar = {
  light: 'day',
  base: { kind: 'mist', color: '#cfe9ec', marks: ['#ffffff', '#f1fbff', '#e2f3f6'] },
  land: (x, z) => slab(x, z, 0, -1.8, 30, 21, 6) + rough(x, z, 4) * 1.1,
  ground: '#93c955',
  earth: '#9a7048',
  layers: [
    [4.2, 0.55, '#86c04c'],
    [2.1, 1.1, '#7ab743'],
    [0.2, 1.65, '#8cc653'],
    [-1.4, 2.2, '#6fae3e'],
    [-4.6, 2.8, '#83bf4b'],
    [-6.1, 3.4, '#74b341'],
    [-9.2, 4.1, '#67a83a'],
  ].map(([edge, y, top]) => ({
    f: (x, z) => edge - z + Math.sin(x * 0.42 + edge) * 0.55 + x * 0.05,
    y,
    top,
    side: '#8f6a42',
    deep: 0.62,
  })),
  road: { color: '#7d6b58', kerb: '#cdb78e', dash: '#fff3cf' },
  path: [
    [-12.6, 6],
    [-6, 7],
    [1, 6.4],
    [8, 6.6],
    [12.4, 3.2],
    [10.6, -1],
    [5, -2.4],
    [-1, -1.6],
    [-7, -2],
    [-11, -3.8],
    [-9, -7.2],
    [-3, -7.8],
    [3.4, -7.6],
  ],
  marks: [
    ['Tea estate', -3, 2.4, 2.4],
    ['Tea factory', 5.6, 3.4, 1.9],
    ['Top Station', 9.6, 6.2, -9.4],
    ['Attukal Falls', -14, 3.6, -2],
  ],
  build(k, w) {
    const { box, leaf, disc, soft, rnd, pick } = k
    // Factory on the middle terrace
    w.reserve(5.6, 1.7, 2.1)
    const y = w.height(5.6, 1.7)
    k.house(5.4, y - 0.3, 1.7, 3.4, 1.6, { walls: '#fff0cf', roof: '#3f8b74', floors: 2 })
    disc(7.4, y + 1, 1.4, 0.42, 2.5, 0.42, '#ba683a')
    disc(7.4, y + 2.3, 1.4, 0.54, 0.14, 0.54, c.white)
    // Rows of clipped tea bushes that follow each contour
    for (let z = 5; z > -11.5; z -= 0.54)
      for (let x = -14.6; x < 14.8; x += 0.58) {
        const b = z + Math.sin(x * 0.42 + 2) * 0.4
        if (rnd() < 0.1 || !w.clear(x, b, 0.27)) continue
        leaf(
          x,
          w.height(x, b) + 0.1,
          b,
          0.6,
          0.42,
          0.46,
          pick(['#4f9d35', '#66b13b', '#7cc244', '#5aa637']),
          0,
          rnd() * 3,
        )
        if (rnd() < 0.012) {
          k.folk(x, w.height(x, b) + 0.05, b + 0.3, pick([c.red, '#e58bb0', c.gold]))
          disc(x, w.height(x, b) + 0.5, b + 0.12, 0.3, 0.3, 0.3, '#b78b4c')
        }
      }
    // Waterfall
    for (let i = 0; i < 6; i++)
      box(-14, 0.4 + i * 0.52, -0.4 - i * 0.62, 0.9, 0.62, 0.75, i % 2 ? '#c8f3f7' : '#8fdfe8')
    // Hill station cottages
    w.reserve(9.6, -9.6, 1.5)
    const top = w.height(9.6, -9.6)
    k.house(9.6, top, -9.6, 2.4, 1.3, { walls: c.white, roof: c.red, chimney: true })
    k.pine(11.6, top, -9.4, 1.5)
    k.pine(7.8, top, -10, 1.7)
    for (const [x, z] of [
      [-4, -10],
      [-10.5, 1],
      [12.6, -4.6],
      [0.6, -4.8],
    ])
      if (w.clear(x, z, 0.8, false)) {
        w.reserve(x, z, 1)
        k.house(x, w.height(x, z), z, 1.5, 0.95, {
          walls: pick([c.white, '#ffd9a3']),
          roof: pick([c.red, '#3f8b74']),
          chimney: true,
        })
      }
    w.scatter(20, 0.3, (x, y, z) => k.pine(x, y, z, 0.9 + rnd() * 0.7), {
      within: (x, z) => z < -8 || Math.abs(x) > 11,
    })
    for (const [x, z] of [
      [-9, 9],
      [-2, 8.8],
      [4.6, 8.9],
      [11, 8.4],
    ])
      k.tree(x, w.height(x, z), z, 1, 'flame')
    w.traffic(['jeep'], ['jeep', '#3f7fc4'], ['jeep', c.red])
    k.birds(2, 6, 0, 5)
  },
}

const udaipur = {
  light: 'gold',
  base: water('#78c6e2', '#aee6ec', ['#d3f6f5', '#5cb0d2', '#ffeed6']),
  land: (x, z) =>
    Math.max(
      Math.min(
        slab(x, z, 0, -0.8, 30.4, 19.4, 4) + rough(x, z, 3) * 0.6,
        -oval(x, z, -0.2, 0.9, 9.2, 3.9),
        -oval(x, z, -15, -1, 4, 2.4),
      ),
      oval(x, z, 0.2, 1, 3.5, 1.5),
    ),
  ground: '#f1d3a0',
  earth: '#c98d5e',
  beach: '#ffe8c0',
  patch: '#dcc98a',
  layers: [{ f: (x, z) => Math.min(-6 - z, x + 1.4), y: 0.7, top: '#ecc890', side: '#d9a66c' }],
  road: { color: '#c98e6a', kerb: '#fff0d3', dash: '#fff8e6', deck: '#f3dfc0', pier: '#d5b68c' },
  path: [
    [-13, 4],
    [-8.8, 6.6],
    [-3, 6.9],
    [3, 6.4],
    [8.6, 6.4],
    [12.6, 3],
    [11.4, -1.8],
    [6.4, -4.6],
    [0.6, -4.8],
    [-5, -5],
    [-9.6, -3.6],
    [-12.4, -7],
  ],
  marks: [
    ['City Palace', 6.4, 5.6, -8.6],
    ['Lake Palace', 0.2, 2.6, 0.9],
    ['Gangaur Ghat', -5.6, 0.9, 4.8],
    ['Lake Pichola', -5, 0.2, 0.4],
  ],
  build(k, w) {
    const { box, rnd, pick } = k
    w.reserve(0.2, 1, 3)
    k.palace(0.2, 0, 0.9, 4.4, 1, 1.2, c.white, { kiosks: 3, trim: c.chalk, niche: '#5f93a8' })
    for (const a of [-2.4, 2.4]) k.tree(0.2 + a, 0, 1.2, 0.6)
    // City Palace, stacked up the rise
    w.reserve(6.4, -8.4, 5)
    w.reserve(2.8, -8.6, 2.4)
    w.reserve(10.8, -8.6, 2.6)
    k.palace(6.6, 0.7, -7.6, 9.6, 1.5, 1.2, '#ffd08a', { kiosks: 5, rows: 1 })
    k.palace(6.2, 0.7, -9, 7.6, 3, 1.3, '#ffe3b1', { kiosks: 3, rows: 2 })
    k.palace(8.6, 0.7, -10.2, 3.4, 4.2, 1.2, '#ffc578', { kiosks: 3, rows: 3, roof: '#f5b04d' })
    for (const x of [1.8, 11.4]) {
      k.disc(x, 1.9, -7.6, 1.2, 2.5, 1.2, '#ffc578')
      k.chhatri(x, 3.1, -7.6, 1.1, c.white, '#f5b04d')
    }
    // Ghats stepping into the lake
    for (let i = 0; i < 5; i++)
      box(-5.6, -0.04 - i * 0.12, 4.75 - i * 0.26, 4.4, 0.14, 0.32, i % 2 ? '#ffe9c8' : '#f3d3a4')
    k.chhatri(-7.6, 0, 4.9, 0.9)
    k.chhatri(-3.6, 0, 4.9, 0.9)
    k.boat('shikara', -4.6, 2.4, c.red, 0.2)
    k.boat('shikara', 5, 0.4, c.gold, -0.4)
    k.boat('shikara', -5.8, -0.6, '#36a781', 0, [
      [-3.8, -1.9],
      [3.6, -1.7],
    ])
    w.kerbside(11, 1.6, (x, y, z) => k.lamp(x, y, z, '#6b4b3b'))
    w.rows({ gap: 2.1, deep: 2, r: 0.9 }, (x, y, z, max) =>
      mix(
        rnd,
        [
          4,
          () =>
            k.cube(
              x,
              y,
              z,
              1.5,
              Math.min(max, 1 + rnd() * 1.5),
              1.35,
              pick(['#fff0dc', '#ffdca8', '#f9c9a0', '#ffe9c6']),
              { wood: c.white, domed: rnd() < 0.25 && c.white },
            ),
        ],
        [1, () => k.chhatri(x, y, z, 1)],
      ),
    )
    w.scatter(24, 0.5, (x, y, z) =>
      mix(
        rnd,
        [3, () => k.tree(x, y, z, 0.75 + rnd() * 0.3)],
        [2, () => k.tree(x, y, z, 0.8, 'pink')],
        [1, () => k.palm(x, y, z, 1.6)],
      ),
    )
    w.scatter(24, 0.32, (x, y, z) =>
      mix(
        rnd,
        [3, () => k.crowd(x, y, z, 2, 0.28)],
        [2, () => k.flowers(x, y, z)],
        [1, () => k.park('cow', x, y, z, rnd() * 6)],
      ),
    )
    w.traffic(['auto'], ['camel'], ['cow'], ['auto', '#e2703a'])
    k.birds(0, 5, 2, 6)
  },
}

const goa = {
  light: 'bright',
  base: water('#3cc3dd', '#7fe6e4', ['#b8f7ef', '#2cb0cf', '#eafff6']),
  land: (x, z) =>
    Math.min(
      slab(x, z, -1, -1.4, 29, 19.4, 5) + rough(x, z, 3.4) * 1.1,
      -oval(x, z, 5.2, 0.4, 4.6, 2.5),
      8.6 - z + Math.sin(x * 0.45) * 0.8,
    ),
  ground: '#ffe5ae',
  earth: '#cf8f5a',
  beach: '#fff3d3',
  layers: [
    {
      f: (x, z) => -1.8 - z + rough(x, z, 3) * 0.7 - Math.max(0, x - 9) * 0.4,
      y: 0.03,
      top: '#8fcf62',
      side: '#cf8f5a',
      deep: 0.06,
    },
    { f: (x, z) => oval(x, z, 7.4, -8.6, 4.6, 2.7), y: 0.9, top: '#7fc257', side: '#c56f45' },
  ],
  road: {
    color: '#e0a86c',
    kerb: '#fff0cc',
    dash: '#fffaf0',
    deck: '#b57a48',
    rail: '#8d5a35',
    pier: '#7a4f30',
  },
  path: [
    [-13, -5.4],
    [-7.4, -7],
    [-1.4, -5.8],
    [0.4, -2],
    [-3.6, 0.6],
    [-9, 0.6],
    [-12.2, 3.6],
    [-7.4, 6.4],
    [-1.4, 5.2],
    [4, 4.6],
    [9.4, 5],
    [12, 1.2],
    [10.4, -4],
  ],
  marks: [
    ['Our Lady Church', 7.4, 5.6, -8.8],
    ['Fontainhas', -5, 2.6, -3.2],
    ['Beach shacks', -4.6, 1.9, 3],
    ['Fort Aguada', -13, 2.6, -9],
  ],
  build(k, w) {
    const { box, disc, rnd, pick } = k
    // Our Lady of the Immaculate Conception and its zigzag stairs
    w.reserve(7.4, -8.4, 3.2)
    box(7.4, 1.9, -9.2, 2.3, 2, 1.7, c.chalk)
    for (const a of [-1.05, 1.05]) {
      box(7.4 + a, 2.4, -8.6, 0.62, 3, 0.7, c.chalk)
      k.pyr(7.4 + a, 3.9, -8.6, 0.72, 0.7, 0.8, '#7fb7d3')
      k.arch(7.4 + a, 2.6, -8.6, 0.26, 0.5, 0.76, c.glass)
    }
    box(7.4, 3.3, -8.6, 1.5, 1, 0.6, c.chalk)
    k.gab(7.4, 3.8, -8.6, 1.5, 0.8, 0.6, c.chalk)
    box(7.4, 4.95, -8.6, 0.08, 0.7, 0.08, '#7fb7d3')
    box(7.4, 5.05, -8.6, 0.36, 0.08, 0.08, '#7fb7d3')
    k.arch(7.4, 0.9, -8.6, 0.6, 1.1, 0.8, '#5b88a5')
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? 1 : -1
      box(7.4 + s * 0.55, 0.85 - i * 0.14, -7.3 + i * 0.3, 1.9, 0.1, 0.34, c.chalk, 0, s * 0.2)
      box(7.4 + s * 0.55, 0.95 - i * 0.14, -7.16 + i * 0.3, 1.9, 0.16, 0.05, '#bfe0ee', 0, s * 0.2)
    }
    // Fort Aguada bastion
    w.reserve(-13, -9, 1.8)
    disc(-12.8, 0.5, -9, 3.2, 1, 2.6, '#b5633f')
    disc(-12.8, 1.05, -9, 3.4, 0.14, 2.8, '#d9845a')
    disc(-12.8, 1.6, -9, 1, 1.2, 1, c.chalk)
    disc(-12.8, 2.25, -9, 1.15, 0.14, 1.15, c.red)
    // Fontainhas: Portuguese villas in bright washes
    w.rows({ gap: 2.15, deep: 2.2, r: 0.95, within: (x, z) => z < -1.4 }, (x, y, z, max) =>
      k.house(x, y, z, 1.6, Math.min(max, pick([0.95, 1.5])), {
        walls: pick(['#ffd23f', '#3f8fd2', '#ff7b5c', '#f6f1e2', '#6fc3a8', '#e7679a']),
        roof: c.tile,
        trim: c.chalk,
        cafe: rnd() < 0.3,
        floors: 1,
      }),
    )
    // Shacks with thatch and fairy lights
    for (const [x, z] of [
      [-4.6, 3],
      [-8.4, 3.2],
      [1, 2.2],
    ])
      if (w.clear(x, z, 0.9)) {
        w.reserve(x, z, 1.2)
        for (const a of [-1, 1])
          for (const b of [-1, 1]) box(x + a * 0.75, 0.5, z + b * 0.45, 0.07, 1, 0.07, c.wood)
        k.pyr(x, 0.95, z, 2.2, 0.85, 1.6, '#c99a56')
        k.pyr(x, 1.15, z, 1.7, 0.75, 1.2, '#dab06a')
        box(x, 0.3, z - 0.2, 1.2, 0.5, 0.3, '#34b4ab')
        k.crowd(x, 0, z + 0.3, 3, 0.5)
      }
    w.scatter(50, 0.42, (x, y, z) => k.palm(x, y, z, 1.6 + rnd()), {
      within: (x, z) => z < 2 || rnd() < 0.45,
    })
    w.scatter(
      20,
      0.6,
      (x, y, z) => {
        k.parasol(x, y, z, pick([c.red, '#34b4ab', c.gold, '#e58bb0', '#447cbd']))
        for (const a of [-0.3, 0.3])
          box(x + a, y + 0.08, z + 0.35, 0.26, 0.07, 0.66, pick([c.chalk, '#ffdf8a']), 0.12)
      },
      { within: (x, z) => z > 1.5 },
    )
    w.scatter(22, 0.32, (x, y, z) => k.crowd(x, y, z, 2, 0.26))
    for (let j = 0; j < 16; j++)
      k.ball(
        -14 + j * 1.9,
        -0.58,
        10.2 + Math.sin(j * 0.7) * 0.4,
        2.3,
        0.14,
        0.2,
        '#e8fff8',
        0,
        Math.cos(j * 0.7) * -0.14,
      )
    k.boat('row', 5.4, 0.2, '#447cbd', 0.2)
    k.boat('row', 3.4, 1.2, c.red, -0.3)
    k.boat('sail', 14.4, 9.4, c.red)
    k.boat('ferry', -9, 11.4, c.gold, 0, [[6, 11.8]])
    w.traffic(['jeep', '#e2703a'], ['car', '#ffd23f'], ['jeep', '#34b4ab'])
    k.birds(2, 5, 2, 5)
  },
}

const delhi = {
  light: 'haze',
  base: { kind: 'plain', color: '#d3cb95', marks: ['#c5c083', '#ddd6a5', '#a9b873', '#b8bf7c'] },
  land: (x, z) => slab(x, z, 0, -1.4, 31, 21, 7),
  ground: '#a7cc74',
  earth: '#c98a5c',
  patch: '#9ac268',
  road: { color: '#77787c', kerb: '#e9c9a4', width: 2.1, edge: '#fff3cf' },
  path: [
    [-4.4, 6.8],
    [-9.6, 5.8],
    [-12.8, 1.8],
    [-11.6, -3],
    [-6.4, -5.4],
    [0, -5.9],
    [6.4, -5.4],
    [11.6, -3],
    [12.8, 1.8],
    [9.6, 5.8],
    [4.4, 6.8],
  ],
  marks: [
    ['India Gate', 0, 4.6, 0.6],
    ['Red Fort', 0, 3.1, -9.3],
    ['Lotus Temple', -7.4, 2.4, 0.4],
    ['Qutub Minar', 7.6, 5, -0.6],
  ],
  build(k, w) {
    const { box, disc, ball, rnd, pick } = k
    // Kartavya Path running through the middle
    box(0, 0.03, 2, 2.1, 0.05, 9.4, '#d79b6d')
    for (const a of [-1.75, 1.75]) {
      box(a, 0.03, 3.6, 0.7, 0.05, 6.4, '#7fd3df')
      box(a, 0.02, 3.6, 0.9, 0.05, 6.6, c.white)
    }
    w.reserve(0, 0.6, 2.4)
    w.reserve(0, 4.2, 2.3)
    w.reserve(0, 7.9, 1.6)
    w.reserve(0, -2.6, 1.6)
    disc(0, 0.06, 0.4, 5, 0.08, 4.2, '#e9c59b')
    box(0, 1.9, 0.4, 2.6, 3.8, 1, '#eec48d')
    k.arch(0, 0.02, 0.4, 1.16, 3, 1.06, '#8a5a3f')
    for (const a of [-0.98, 0.98]) k.arch(a, 0.02, 0.4, 0.36, 1.2, 1.08, '#b07a52')
    for (const y of [2.95, 3.5, 3.86]) box(0, y, 0.4, 2.9 - (y - 2.95) * 0.3, 0.13, 1.25, '#f8dcb0')
    box(0, 4.05, 0.4, 1.5, 0.26, 0.7, '#eec48d')
    k.ball(0, 0.35, 1.2, 0.22, 0.3, 0.22, c.gold)
    // Red Fort
    for (const a of [-6, -3, 3, 6]) w.reserve(a, -9.4, 1.7)
    w.reserve(0, -9.2, 2)
    box(0, 0.85, -9.6, 15, 1.7, 1, '#c4523a')
    for (let i = 0; i <= 34; i++) box(-7.4 + i * 0.435, 1.82, -9.14, 0.24, 0.28, 0.12, '#d86a4c')
    for (const a of [-7.5, -4.4, 4.4, 7.5]) {
      disc(a, 1.05, -9.4, 1.1, 2.1, 1.1, '#b84a35')
      k.chhatri(a, 2.1, -9.4, 0.8, c.white, c.chalk)
    }
    box(0, 1.3, -9.2, 3, 2.6, 1.3, '#cc593f')
    k.ogive(0, 0, -9.2, 0.9, 1.7, 1.36, '#6b2c26')
    for (const a of [-1.4, 1.4]) {
      disc(a, 1.5, -8.7, 0.6, 3, 0.6, '#b84a35')
      k.chhatri(a, 3, -8.7, 0.62, c.white)
    }
    for (let i = 0; i < 6; i++) k.onion(-0.75 + i * 0.3, 2.6, -8.8, 0.26, 0.34, 0.26, c.chalk)
    k.flag(0, 2.9, -9.2, 1.5, ['#ff9a3c', c.chalk, '#3a9a56'])
    // Lotus Temple
    w.reserve(-7.4, 0.6, 2.2)
    disc(-7.4, 0.05, 0.6, 4, 0.08, 3.6, '#7fd3df')
    disc(-7.4, 0.1, 0.6, 3, 0.1, 2.7, c.white)
    for (const [n, r, h, t] of [
      [9, 1.05, 0.95, 0.62],
      [9, 0.68, 1.4, 0.36],
      [6, 0.32, 1.7, 0.14],
    ])
      for (let i = 0; i < n; i++) {
        const a = (i / n) * pi * 2 + r
        k.leaf(
          -7.4 + Math.sin(a) * r,
          0.2 + h * 0.42,
          0.6 + Math.cos(a) * r,
          0.7,
          h * 1.15,
          0.24,
          i % 2 ? '#fffdf6' : '#f3efe6',
          t,
          a,
        )
      }
    // Qutub Minar
    w.reserve(7.6, -0.8, 1.5)
    disc(7.6, 0.06, -0.8, 2.8, 0.1, 2.6, '#d9ab82')
    let y = 0
    for (const [h, r, t] of [
      [1.7, 0.95, '#c4633f'],
      [1.05, 0.78, '#d17a50'],
      [0.8, 0.62, '#c4633f'],
      [0.6, 0.48, '#f0d3b3'],
      [0.5, 0.36, '#d17a50'],
    ]) {
      disc(7.6, y + h / 2, -0.8, r, h, r, t)
      for (let i = 0; i < 8; i++)
        disc(
          7.6 + Math.sin(i * 0.785) * r * 0.5,
          y + h / 2,
          -0.8 + Math.cos(i * 0.785) * r * 0.5,
          0.13,
          h,
          0.13,
          k.shade(t, 1.1),
        )
      y += h
      disc(7.6, y, -0.8, r + 0.3, 0.1, r + 0.3, '#f0d3b3')
    }
    // Chandni Chowk's tight blocks around the outer edge
    w.kerbside(8, 1.85, (x, y, z) => k.lamp(x, y, z))
    w.rows(
      { gap: 1.95, deep: 1.9, r: 0.88, within: (x, z) => Math.hypot(x / 13, (z + 0.4) / 6.6) > 1.02 },
      (x, y, z, max) => {
        const h = Math.min(max, 1 + rnd() * 1.8)
        mix(
          rnd,
          [
            4,
            () =>
              k.flats(x, y, z, 1.45, h, 1.35, pick(['#f2c49b', '#e9a07c', '#f7dcb4', '#d8c3a5', '#b9cfae'])),
          ],
          [2, () => k.cube(x, y, z, 1.5, h, 1.4, pick(['#e8b58a', '#f3d2a2']), { wood: '#3f8b74' })],
        )
      },
    )
    w.traffic(['auto'], ['bus', '#36a781'], ['auto'], ['rickshaw'], ['car', c.white], ['auto'])
    w.scatter(46, 0.5, (x, y, z) =>
      k.tree(x, y, z, 0.7 + rnd() * 0.4, pick(['green', 'green', 'dark', 'flame'])),
    )
    w.scatter(36, 0.32, (x, y, z) =>
      mix(
        rnd,
        [4, () => k.crowd(x, y, z, 3, 0.3)],
        [1, () => k.flowers(x, y, z)],
        [1, () => k.bush(x, y, z)],
      ),
    )
    w.scatter(7, 0.65, (x, y, z) => k.stall(x, y, z))
    k.kite(-3, 5, -6, c.red)
    k.kite(4, 6, -7, '#447cbd')
  },
}

const hooghly = [
  [-9, -40],
  [-1.5, -16],
  [-0.6, -8],
  [0.8, -2],
  [-0.8, 4],
  [0.6, 14],
  [-4, 30],
]
const kolkata = {
  light: 'gold',
  base: { kind: 'plain', color: '#b4cc83', marks: ['#a3bf72', '#c3d793', '#8db467', '#cfd890'] },
  land: (x, z) => slab(x, z, 0, -1, 31.4, 20.6, 3),
  river: { f: (x, z) => band(x, z, 1.75, hooghly), color: '#7fb9b0', marks: ['#a5d6c9', '#6aa79f'] },
  ground: '#a5cf72',
  earth: '#a9825a',
  patch: '#95c263',
  layers: [],
  road: {
    color: '#74706c',
    kerb: '#e5d5b2',
    dash: '#ffe7a3',
    deck: '#8f979c',
    rail: '#6d7a82',
    pier: '#6d7a82',
  },
  path: [
    [-13, -4.6],
    [-9.4, 0.6],
    [-12.4, 5],
    [-7, 6.8],
    [-1.4, 4.4],
    [4.4, 3.4],
    [8.4, 6.6],
    [12.8, 4],
    [10.4, -0.4],
    [12.4, -4.6],
    [6.8, -5.4],
    [0, -4.6],
    [-5.4, -5.2],
  ],
  marks: [
    ['Howrah Bridge', 0, 4.6, -8.8],
    ['Victoria Memorial', 6.6, 3.4, 0.3],
    ['College Street', -5.6, 2.2, 1.4],
    ['Hooghly', 0, 0.3, 0.6],
  ],
  build(k, w) {
    const { box, disc, rnd, pick } = k
    // Howrah Bridge: a cantilevered steel truss
    const steel = '#8b9aa3',
      z0 = -8.9
    w.reserve(-5, z0, 1.6)
    w.reserve(5, z0, 1.6)
    box(0, 1, z0, 13, 0.2, 1.5, '#6a7680')
    const tall = (x) =>
      1.1 + 2.9 * Math.exp(-(((Math.abs(x) - 3.4) / 1.5) ** 2)) + (Math.abs(x) < 3.4 ? 0.9 : 0)
    for (const side of [-0.75, 0.75])
      for (let i = -13; i < 13; i++) {
        const a = i / 2,
          b = a + 0.5,
          p = tall(a),
          q = tall(b)
        box(
          (a + b) / 2,
          (p + q) / 2 + 0.2,
          z0 + side,
          Math.hypot(0.5, q - p) + 0.05,
          0.13,
          0.11,
          steel,
          0,
          0,
          Math.atan2(q - p, 0.5),
        )
        box(a, p / 2 + 0.6, z0 + side, 0.07, p - 0.8, 0.08, steel)
        box(
          (a + b) / 2,
          p / 2 + 0.6,
          z0 + side,
          0.05,
          Math.hypot(p - 0.8, 0.5),
          0.05,
          steel,
          0,
          0,
          i % 2 ? 0.35 : -0.35,
        )
      }
    for (const a of [-3.4, 3.4]) box(a, 0.2, z0, 0.9, 1.6, 2, '#c7b79c')
    k.drive(
      'taxi',
      [
        [-6, 1.1, z0],
        [6, 1.1, z0],
      ],
      1.1,
      0.1,
    )
    k.drive(
      'bus',
      [
        [-6, 1.1, z0],
        [6, 1.1, z0],
      ],
      0.8,
      0.6,
      c.red,
    )
    // Victoria Memorial
    w.reserve(6.6, 0.2, 2.3)
    disc(6.6, 0.03, 0.4, 4.6, 0.05, 4, '#c4e39c')
    box(6.6, 0.12, 0.2, 3.6, 0.22, 2, c.white)
    box(6.6, 0.75, 0.1, 3, 1.1, 1.3, c.chalk)
    for (const a of [-1.4, 1.4]) {
      box(6.6 + a, 0.85, 0.1, 0.7, 1.3, 1.5, c.chalk)
      k.chhatri(6.6 + a, 1.5, 0.1, 0.6)
    }
    k.arch(6.6, 0.2, 0.1, 0.7, 1.1, 1.5, '#8fa7b3')
    for (let i = 0; i < 4; i++)
      for (const a of [-1, 1]) k.arch(6.6 + a * (0.5 + i * 0.16), 0.25, 0.1, 0.12, 0.6, 1.36, '#8fa7b3')
    disc(6.6, 1.5, 0.1, 1.2, 0.5, 1.2, c.chalk)
    k.dome(6.6, 1.65, 0.1, 1.3, c.chalk)
    box(6.6, 0.04, 2, 2.4, 0.05, 0.9, '#7fd3df')
    // North Kolkata's shuttered mansions
    w.rows({ gap: 2, deep: 1.95, r: 0.9, within: (x, z) => Math.abs(x) > 2.4 }, (x, y, z, max) => {
      const h = Math.min(max, 1.1 + rnd() * 2)
      mix(
        rnd,
        [
          3,
          () => {
            const tone = pick(['#e9785c', '#f2b85c', '#d9d0a8', '#c96a5b', '#8fb7a0', '#f3d9b8'])
            k.cube(x, y, z, 1.55, h, 1.4, tone, { wood: '#2f7d5f', trim: c.white })
            for (let i = 0; i < 4; i++) disc(x - 0.6 + i * 0.4, y + 0.35, z + 0.85, 0.09, 0.7, 0.09, c.white)
            box(x, y + 0.75, z + 0.82, 1.5, 0.08, 0.3, c.white)
          },
        ],
        [2, () => k.flats(x, y, z, 1.5, h, 1.35, pick(['#f3cf9e', '#d7b7a0', '#e8dcbf']))],
      )
    })
    w.traffic(['taxi'], ['tram', '#d9cf62'], ['taxi'], ['rickshaw'], ['tram', '#7fb3c9'], ['taxi'])
    w.scatter(40, 0.48, (x, y, z) =>
      mix(
        rnd,
        [4, () => k.tree(x, y, z, 0.75 + rnd() * 0.4)],
        [2, () => k.palm(x, y, z, 1.6)],
        [1, () => k.tree(x, y, z, 0.8, 'flame')],
      ),
    )
    w.scatter(36, 0.32, (x, y, z) =>
      mix(rnd, [4, () => k.crowd(x, y, z, 3, 0.3)], [1, () => k.flowers(x, y, z)]),
    )
    w.scatter(6, 0.65, (x, y, z) => k.stall(x, y, z))
    k.boat('row', 0.3, -1.6, c.bark, 1.4)
    k.boat('ferry', 0, 1.6, '#447cbd', 1.5)
    k.boat('row', -0.4, 7.6, c.red, 1.5)
    k.birds(0, 6, -4, 5)
  },
}

const varanasi = {
  light: 'dawn',
  base: water('#e9b6b4', '#f5d3c1', ['#ffe6d2', '#dba2a8', '#fff3de']),
  land: (x, z) => slab(x, z, 0, -2.5, 31, 22, 4) + Math.sin(x * 0.28) * 0.7,
  ground: '#e9b27c',
  earth: '#b9744f',
  layers: [
    [5.9, 0.2, '#f1c28c'],
    [5.45, 0.4, '#e6ad76'],
    [5, 0.6, '#f1c28c'],
    [2.9, 0.85, '#e6ad76'],
    [2.5, 1.1, '#f1c28c'],
    [2.1, 1.35, '#eab983'],
    [-2.8, 1.7, '#e6ad76'],
    [-3.2, 2.05, '#efc08b'],
  ].map(([edge, y, top]) => ({
    f: (x, z) => edge - z + Math.sin(x * 0.28) * 0.7,
    y,
    top,
    side: '#c98357',
    deep: 0.4,
  })),
  road: { color: '#b98563', kerb: '#ffe0b4', dash: '#fff2d4', bank: '#c98357' },
  path: [
    [-13, 6.4],
    [-8, 7],
    [-2.4, 6.6],
    [3.4, 6.2],
    [9, 6.6],
    [12.8, 3.4],
    [9.6, 0],
    [4, -0.2],
    [-1.6, 0.2],
    [-7.4, -0.4],
    [-12, -2.2],
    [-9.4, -6],
    [-3.6, -6.2],
    [2.4, -6],
    [8.4, -6.4],
  ],
  marks: [
    ['Dashashwamedh Ghat', -2, 1.4, 4],
    ['Kashi Vishwanath', -0.4, 7, -9],
    ['Ganga Aarti', 6.4, 2, 3.9],
    ['The lanes', 11, 4.4, -4],
  ],
  build(k, w) {
    const { box, disc, bulb, rnd, pick } = k
    const y = (x, z) => w.height(x, z)
    // Temples above the ghats
    w.reserve(-0.4, -9.2, 1.9)
    k.temple(-0.4, y(-0.4, -9.2), -9.2, 1.45, '#ffc64d', c.gold)
    for (const [x, z, s, t] of [
      [-6, -9.4, 1.1, '#f0855e'],
      [5, -9.3, 1.15, '#f7a56b'],
      [-12.6, -9.2, 1, '#ec6f58'],
      [12, -9.4, 1, '#ffc58a'],
      [-4.6, 3.2, 0.62, '#f0855e'],
      [2.4, 3.1, 0.66, '#ffd08a'],
      [-10.4, 3.2, 0.6, '#f7a56b'],
    ]) {
      w.reserve(x, z, 1.15 * s)
      k.temple(x, y(x, z), z, s, t)
    }
    // Aarti platforms with lamps
    for (const x of [5.4, 6.4, 7.4]) {
      w.reserve(x, 3.8, 0.4)
      const h = y(x, 3.8)
      disc(x, h + 0.12, 3.8, 0.8, 0.22, 0.8, c.red)
      k.folk(x, h + 0.22, 3.8, '#ff9a3c')
      bulb(x + 0.2, h + 0.85, 3.9, 0.22, 0.34, 0.22, '#ffd257')
      disc(x, h + 1.5, 3.4, 0.05, 1.1, 0.05, c.gold)
      k.pyr(x, h + 1.4, 3.6, 0.9, 0.5, 0.9, c.gold)
    }
    // Big palm-leaf umbrellas on the steps
    w.scatter(
      26,
      0.5,
      (x, yy, z) => {
        k.parasol(x, yy, z, pick(['#e9a45b', c.red, '#d98a3c', '#ffd27a']), 0.8)
        k.crowd(x, yy, z, 2, 0.35)
      },
      { within: (x, z) => z > 2.8 },
    )
    w.scatter(30, 0.3, (x, yy, z) => k.crowd(x, yy, z, 3, 0.28), { within: (x, z) => z > 1 })
    w.rows({ gap: 1.75, deep: 1.7, r: 0.8, within: (x, z) => z < 2 }, (x, yy, z, max) => {
      const h = Math.min(max, 1 + rnd() * 1.9)
      k.cube(
        x,
        yy,
        z,
        1.45,
        h,
        1.3,
        pick(['#f3a87c', '#ffd9a0', '#e98f79', '#f7c6b0', '#cfd3b8', '#ffc37e']),
        { wood: rnd() < 0.5 && pick(['#447cbd', '#3f8b74', c.wood]), domed: rnd() < 0.08 && '#ec6f58' },
      )
      if (rnd() < 0.25)
        k.bunting(x - 0.7, yy + h + 0.4, z, x + 0.7, yy + h + 0.4, z, [c.gold, c.red, '#ff9a3c'], 5)
    })
    for (let i = 0; i < 5; i++)
      k.boat(
        'row',
        -11 + i * 5.4 + rnd(),
        9.4 + rnd() * 1.3,
        pick(['#447cbd', '#e2703a', '#3f8b74', c.gold]),
        rnd() * 0.5 - 0.2,
      )
    k.boat('row', -12, 11.6, c.red, 0, [[12, 11.8]])
    for (let i = 0; i < 44; i++) {
      const x = rnd() * 30 - 15,
        z = 8.9 + rnd() * 3.4
      disc(x, -0.55, z, 0.2, 0.05, 0.2, '#ff8a4c')
      bulb(x, -0.45, z, 0.09, 0.14, 0.09, '#fff0a0')
    }
    w.scatter(10, 0.4, (x, yy, z) =>
      mix(rnd, [1, () => k.tree(x, yy, z, 0.8)], [1, () => k.park('cow', x, yy, z, rnd() * 6)]),
    )
    for (const x of [-6, 7]) k.kite(x, 6, -5, pick([c.red, '#447cbd', c.gold]))
    k.birds(0, 4, 6, 7, '#6b4f63')
  },
}

const jaipur = {
  light: 'gold',
  base: { kind: 'sand', color: '#f5d59b', marks: ['#ffe2b0', '#ecc688', '#f9dca4', '#e6bd80'] },
  land: (x, z) => slab(x, z, 0, -1.2, 31, 20.6, 2),
  ground: '#f7cfa0',
  earth: '#cf7f5e',
  patch: '#f0bf8d',
  straight: true,
  layers: [
    { f: (x, z) => oval(x, z, -9, -10, 6.4, 3), y: 0.9, top: '#dcb277', side: '#c08953' },
    { f: (x, z) => oval(x, z, -9.4, -10.6, 4.6, 2.2), y: 1.9, top: '#d3a76b', side: '#b67d49', deep: 1.1 },
  ],
  road: { color: '#b9715c', kerb: '#ffe3c2', dash: '#fff1dc', width: 2 },
  path: [
    [-13, 6.2],
    [-5.4, 6.2],
    [-5.4, 1],
    [-12.8, 1],
    [-12.8, -4.6],
    [-1, -4.6],
    [-1, -0.6],
  ].concat([
    [5.6, -0.6],
    [5.6, 5.8],
    [12.8, 5.8],
    [12.8, -4.6],
    [6, -4.6],
  ]),
  marks: [
    ['Hawa Mahal', 0.1, 4.4, 2.9],
    ['Amber Fort', -9.4, 5, -10.6],
    ['Jantar Mantar', 9.3, 2, 1.6],
    ['City gate', 6, 3, -8.4],
  ],
  build(k, w) {
    const { box, disc, rnd, pick } = k
    // Hawa Mahal: five tapering storeys of little windows
    w.reserve(0.1, 2.9, 2.8)
    const pink = '#f0806a'
    box(0.1, 0.3, 2.7, 5, 0.6, 1.1, pink)
    let y = 0.5
    for (const [n, h] of [
      [9, 0.75],
      [9, 0.72],
      [7, 0.66],
      [5, 0.6],
      [3, 0.55],
    ]) {
      const span = n * 0.52
      box(0.1, y + h / 2, 2.6, span, h, 0.7, '#e9745f')
      for (let i = 0; i < n; i++) {
        const x = 0.1 + (i - (n - 1) / 2) * 0.52
        disc(x, y + h * 0.4, 2.98, 0.4, h * 0.8, 0.34, pink)
        k.ogive(x, y + h * 0.18, 3.1, 0.2, h * 0.5, 0.12, '#7d3340')
        for (const a of [-0.13, 0.13]) box(x + a, y + h * 0.42, 3.12, 0.03, h * 0.66, 0.06, c.white)
        k.half(x, y + h * 0.76, 2.98, 0.42, 0.22, 0.36, c.white)
      }
      box(0.1, y + h, 2.7, span + 0.12, 0.06, 0.86, c.white)
      y += h
    }
    for (const a of [-0.52, 0, 0.52]) k.onion(0.1 + a, y, 2.7, 0.34, 0.5, 0.34, c.gold)
    // Amber Fort on its hill
    w.reserve(-9.2, -10.2, 5)
    k.palace(-9.4, 1.9, -10.6, 6, 1.2, 1.4, '#f2c67c', { kiosks: 3, trim: '#fff0cd' })
    k.palace(-9.8, 3.1, -10.9, 3, 1, 1, '#f7d596', { kiosks: 3, trim: '#fff0cd' })
    for (let i = 0; i < 12; i++) {
      const a = 0.35 + i * 0.22
      box(-9 - Math.cos(a) * 6, 1, -10 + Math.sin(a) * 2.75, 0.9, 0.5, 0.2, '#e2ab66', 0, 0.2)
    }
    // City gate
    w.reserve(6, -8.6, 2.6)
    k.palace(6, 0, -8.6, 4.8, 1.9, 1.3, pink, { kiosks: 3, niche: '#8d3b45' })
    k.ogive(6, 0, -8.6, 1.3, 1.75, 1.6, '#5e2a35')
    // Jantar Mantar
    w.reserve(9.3, 1.4, 1.9)
    disc(9.3, 0.04, 1.4, 3.8, 0.06, 4, '#ffe6c4')
    box(9.3, 0.8, 0.9, 0.36, 2.3, 0.3, '#f5b04d', 0.72)
    box(9.3, 0.5, 1.5, 0.4, 0.8, 0.9, '#f5b04d')
    k.ring(9.3, 0.5, 1.2, 2.4, 1.6, 0.8, '#ffdf9e')
    for (const a of [-1.1, 1.1]) disc(9.3 + a, 0.25, 2.5, 0.8, 0.42, 0.8, '#f0a04a')
    w.rows({ gap: 2, deep: 1.95, r: 0.9 }, (x, yy, z, max) => {
      const h = Math.min(max, 1 + rnd() * 1.4)
      mix(
        rnd,
        [
          5,
          () => {
            k.cube(x, yy, z, 1.6, h, 1.4, pick(['#f08f76', '#f5a58c', '#ee7f69', '#fab79a']), {
              trim: c.white,
              wood: pick([c.white, '#ffd9b8']),
            })
            if (rnd() < 0.45) k.chhatri(x - 0.4, yy + h + 0.05, z - 0.2, 0.55)
          },
        ],
        [1, () => k.tree(x, yy, z, 0.9, 'olive')],
      )
    })
    for (let i = 0; i < 5; i++)
      k.kite(
        -11 + i * 5.4,
        4.6 + rnd() * 2,
        -6 + rnd() * 4,
        pick([c.red, '#447cbd', c.gold, '#36a781', '#b16cce']),
      )
    k.bunting(-7, 2.6, 7.6, -3.6, 2.6, 7.6, [c.red, c.gold, '#36a781', '#e58bb0'], 14)
    for (const a of [-7, -3.6]) disc(a, 1.3, 7.6, 0.08, 2.6, 0.08, c.wood)
    w.scatter(26, 0.45, (x, yy, z) =>
      mix(
        rnd,
        [3, () => k.crowd(x, yy, z, 3, 0.32)],
        [2, () => k.palm(x, yy, z, 1.6, true)],
        [2, () => k.tree(x, yy, z, 0.7, 'olive')],
        [1, () => k.park('camel', x, yy, z, rnd() * 6)],
      ),
    )
    w.scatter(12, 0.65, (x, yy, z) => k.stall(x, yy, z, pick([c.red, '#b16cce', c.gold, '#36a781'])))
    w.traffic(['camel'], ['auto', '#e58bb0'], ['cow'], ['camel'], ['auto'])
    k.balloon(3, 6.4, -9.6, c.red, 0.8)
    k.balloon(12, 5.4, -9, '#447cbd', 0.7)
  },
}

const leh = {
  light: 'bright',
  base: { kind: 'mist', color: '#c4dcee', marks: ['#ffffff', '#f3f9ff', '#e4effa'] },
  land: (x, z) => Math.min(slab(x, z, 0, -2, 30.6, 21.6, 5) + rough(x, z, 3.2) * 1.2, 40),
  ground: '#cdb79a',
  earth: '#94755d',
  patch: '#a9b877',
  layers: [
    [4.2, 0.8, '#d6c1a3'],
    [-0.4, 1.6, '#c9b192'],
    [-1.2, 1.9, '#d6c1a3'],
    [-5.6, 2.8, '#c2a888'],
    [-7, 3.7, '#cfb898'],
    [-9.2, 4.6, '#e9eef4'],
  ].map(([edge, y, top]) => ({
    f: (x, z) => edge - z + rough(x + y * 9, z, 2.6) * 0.7,
    y,
    top,
    side: '#a5866b',
    deep: 0.95,
  })),
  road: { color: '#5f6670', kerb: '#e5dccb', dash: '#ffe48f', bank: '#a5866b' },
  path: [
    [-12.8, 6.2],
    [-5, 6.9],
    [3, 6.4],
    [10.4, 6.6],
    [12.8, 3.6],
    [8, 1.8],
    [0.4, 2],
    [-7, 2.2],
    [-12, 0.2],
    [-9.4, -3],
    [-3, -3.4],
    [4, -3.2],
    [10.6, -3.6],
  ],
  marks: [
    ['Thiksey Monastery', 1.6, 7.4, -8.6],
    ['Shanti Stupa', 9.6, 5.6, -7],
    ['Prayer flags', -5, 2.8, 4.4],
    ['Khardung La', -11, 8.4, -11],
  ],
  build(k, w) {
    const { box, disc, half, cone, rnd, pick } = k
    const flags = ['#3f7fc4', c.chalk, c.red, '#36a781', c.gold]
    // Snow peaks
    for (const [x, z, s, h] of [
      [-11, -11.6, 6.4, 4.4],
      [-5.6, -12.4, 5.4, 3.4],
      [6.6, -12.4, 6, 4],
      [12.8, -11.4, 5.6, 3.6],
    ]) {
      const b = 3.6
      k.pyr(x, b, z, s, h, s * 0.7, '#9b8a86', 0, 0.5)
      k.pyr(x, b + h * 0.46, z, s * 0.555, h * 0.56, s * 0.39, '#ffffff', 0, 0.5)
      k.pyr(x + s * 0.28, b, z + 0.4, s * 0.6, h * 0.55, s * 0.5, '#b0a09a', 0, 0.2)
    }
    // Monastery climbing its rock
    w.reserve(1.6, -8.2, 3.6)
    const b = w.height(1.6, -8.2)
    for (const [n, y, z, h] of [
      [5, -0.8, -6.9, 1.1],
      [4, 0.1, -7.6, 1.15],
      [3, 1, -8.4, 1.1],
      [2, 1.8, -9, 1.3],
    ])
      for (let i = 0; i < n; i++) {
        const x = 1.6 + (i - (n - 1) / 2) * 1.25,
          t = y > 1.5 ? '#a63d34' : i % 3 === 1 ? '#c8503f' : c.chalk
        k.cube(x, b + y, z, 1.15, h, 1, t, { trim: '#7d2f2c', floors: 1 })
      }
    k.pyr(1.6, b + 3.1, -9, 1.2, 0.5, 1, c.gold)
    const stupa = (x, y, z, s) => {
      box(x, y + 0.15 * s, z, 1.5 * s, 0.3 * s, 1.5 * s, c.chalk)
      box(x, y + 0.4 * s, z, 1.1 * s, 0.24 * s, 1.1 * s, c.chalk)
      half(x, y + 0.5 * s, z, 1.05 * s, 0.75 * s, 1.05 * s, c.chalk)
      box(x, y + 1.3 * s, z, 0.34 * s, 0.24 * s, 0.34 * s, c.gold)
      cone(x, y + 1.75 * s, z, 0.32 * s, 0.75 * s, 0.32 * s, c.gold)
    }
    w.reserve(9.6, -7, 1.5)
    stupa(9.6, w.height(9.6, -7), -7, 1.35)
    // A mani wall and strings of prayer flags
    for (const [x, z] of [
      [-9.6, 4.4],
      [6.4, 4.3],
      [-6, -0.4],
    ])
      if (w.clear(x, z, 0.6, false)) {
        w.reserve(x, z, 0.7)
        stupa(x, w.height(x, z), z, 0.6)
      }
    const pole = (x, z, h = 2) => {
      disc(x, w.height(x, z) + h / 2, z, 0.07, h, 0.07, c.wood)
      return [x, w.height(x, z) + h, z]
    }
    for (const [a, bb] of [
      [
        [-7.6, 4.5],
        [-1.6, 4.4],
      ],
      [
        [2.6, 4.5],
        [7.8, 4.2],
      ],
      [
        [-6.4, -0.6],
        [0.4, -0.7],
      ],
      [
        [2, -0.6],
        [8.6, -0.8],
      ],
      [
        [-13.6, 3.4],
        [-13.4, -4],
      ],
    ])
      k.bunting(...pole(...a), ...pole(...bb), flags, 20)
    w.rows(
      { gap: 1.8, deep: 1.1, r: 0.8, within: (x, z) => z > -6 },
      (x, y, z, max) =>
        rnd() < 0.8 &&
        k.cube(x, y, z, 1.5, Math.min(max, 0.85 + rnd() * 1.1), 1.3, pick([c.chalk, '#f3e6d2', '#e0c7a6']), {
          trim: '#8a4b38',
          wood: c.bark,
        }),
    )
    w.scatter(30, 0.35, (x, y, z) => k.cypress(x, y, z, 1.2 + rnd() * 0.7), { within: (x, z) => z > -5 })
    w.scatter(40, 0.35, (x, y, z) =>
      mix(
        rnd,
        [3, () => k.boulder(x, y, z, 0.3 + rnd() * 0.5, '#a48f80')],
        [2, () => k.crowd(x, y, z, 2, 0.25)],
        [1, () => k.bush(x, y, z, 0.5, '#9aa75f')],
      ),
    )
    w.traffic(['jeep', '#d2553f'], ['jeep', '#e8e2d2'], ['car', '#447cbd'], ['jeep'])
    k.birds(0, 8, -2, 3, '#5a5563')
  },
  weather: 'snow',
}

const tungabhadra = [
  [-44, 6],
  [-18, 1],
  [-13.6, -1.4],
  [-8.6, -2.8],
  [-3, -2.2],
  [0, 1.4],
  [3.4, 1.6],
  [6, -2.4],
  [10, -8],
  [12, -16],
  [20, -38],
]
const hampi = {
  light: 'gold',
  base: { kind: 'plain', color: '#b3c266', marks: ['#a2b456', '#c6d17c', '#8fa94a', '#d2bd74'] },
  land: (x, z) => slab(x, z, 0, -1, 31, 20.8, 5) + rough(x, z, 3.4) * 0.8,
  river: { f: (x, z) => band(x, z, 1.1, tungabhadra), color: '#6fc3c4', marks: ['#a4e2dc', '#57b0b3'] },
  ground: '#e3b673',
  earth: '#a9673f',
  patch: '#a6bf5b',
  layers: [
    { f: (x, z) => Math.min(oval(x, z, 1.6, -9.6, 5.6, 3), 9), y: 0.8, top: '#d9a765', side: '#b97a49' },
    { f: (x, z) => oval(x, z, 13, 0.4, 2, 4.4), y: 0.7, top: '#d9a765', side: '#b97a49' },
  ],
  road: { color: '#c78753', kerb: '#f4d7a3', dash: '#fff0cf', deck: '#a88a68', pier: '#8c7054' },
  path: [
    [-12, -6.6],
    [-6.4, -5.8],
    [-5.4, -0.6],
    [-10.6, 2],
    [-11.4, 6.2],
    [-5.4, 7],
    [-0.6, 4.6],
    [0.6, -1],
    [2.4, -5.4],
    [7.6, -4.6],
    [8.6, 0.2],
    [5.4, 4.2],
    [9, 7.2],
    [13, 5.8],
  ],
  marks: [
    ['Virupaksha Temple', -2.6, 5.2, -9.2],
    ['Stone Chariot', -3, 2.3, 1.7],
    ['Tungabhadra', -9.4, 0.3, -2.7],
    ['Lotus Mahal', 4.6, 2.4, 0.4],
  ],
  build(k, w) {
    const { box, disc, rnd, pick } = k
    w.reserve(-2.6, -9.2, 2)
    k.gopuram(-2.6, w.height(-2.6, -9.2), -9.2, 3.1, 4.6, '#f0d29a', ['#e8b04e', '#d98a4c', '#fff0cd'])
    // Stone chariot
    w.reserve(-3, 1.9, 1.5)
    const st = '#c89367'
    box(-3, 0.14, 1.9, 2.4, 0.26, 1.5, '#b67f55')
    box(-3, 0.42, 1.9, 1.7, 0.3, 1, st)
    for (const a of [-0.5, 0.5])
      for (const b of [-0.6, 0.6]) {
        disc(-3 + a, 0.52, 1.9 + b, 0.74, 0.14, 0.74, '#d9a87a', pi / 2)
        disc(-3 + a, 0.52, 1.9 + b * 1.1, 0.26, 0.16, 0.26, '#a56f48', pi / 2)
      }
    for (const a of [-0.55, -0.18, 0.18, 0.55]) disc(-3 + a, 0.95, 1.9, 0.12, 0.8, 0.9, st)
    box(-3, 1.38, 1.9, 1.8, 0.12, 1.1, st)
    k.taper(-3, 1.44, 1.9, 1.4, 0.36, 0.8, '#d9a87a')
    k.taper(-3, 1.8, 1.9, 0.8, 0.3, 0.5, st)
    for (const b of [-0.3, 0.3]) k.soft(-1.6, 0.34, 1.9 + b, 0.5, 0.44, 0.26, '#b67f55')
    // Lotus Mahal
    w.reserve(4.6, 0.6, 1.3)
    box(4.6, 0.55, 0.6, 1.8, 1.1, 1.2, '#f3cfa6')
    for (const a of [-0.55, 0, 0.55]) k.ogive(4.6 + a, 0, 0.6, 0.4, 0.8, 1.26, '#9c6644')
    for (const a of [-0.6, 0, 0.6]) k.pyr(4.6 + a, 1.1, 0.6, 0.62, a ? 0.7 : 1, 0.8, '#e9b887')
    // Pillared bazaar ruins
    for (const [x, z, n] of [
      [-8.8, -9.4, 6],
      [6.6, -8.8, 5],
      [-8.4, 4.6, 4],
      [10.4, 3.4, 3],
    ]) {
      const y = w.height(x, z)
      for (let i = 0; i < n; i++) {
        const xx = x + (i - (n - 1) / 2) * 0.8
        if (!w.clear(xx, z, 0.3, false)) continue
        w.reserve(xx, z, 0.5)
        const h = rnd() < 0.2 ? 0.5 : 1.1
        for (const b of [-0.35, 0.35]) box(xx, y + h / 2, z + b, 0.18, h, 0.18, '#cf9f73')
        if (h > 1) box(xx, y + 1.16, z, 0.86, 0.14, 1.1, '#b98559')
      }
    }
    // Boulder piles
    const heap = (x, y, z, s) => {
      const tone = pick(['#d58f5d', '#c97f50', '#e0a16d'])
      k.boulder(x, y, z, s, tone)
      k.rock(x + 0.5 * s, y + 0.34 * s, z - 0.35 * s, 0.95 * s, 0.8 * s, 0.9 * s, k.shade(tone, 1.07), 1, 2)
      k.rock(
        x + 0.1 * s,
        y + 0.92 * s,
        z - 0.1 * s,
        0.85 * s,
        0.7 * s,
        0.8 * s,
        k.shade(tone, 1.12),
        2,
        rnd() * 6,
      )
      if (s > 1) k.rock(x + 0.05 * s, y + 1.45 * s, z - 0.1 * s, 0.5 * s, 0.45 * s, 0.5 * s, tone, 1, 3)
    }
    w.scatter(12, 1.25, (x, y, z, max) => heap(x, y, z, Math.min(1.7, 0.7 + max * 0.3)), {
      min: 0.7,
      tries: 30,
    })
    w.scatter(22, 0.7, (x, y, z, max) => heap(x, y, z, Math.min(0.9, 0.4 + max * 0.3)))
    w.scatter(14, 0.8, (x, y, z) => {
      // Paddy beside the river
      box(x, y + 0.03, z, 1.5, 0.05, 1.3, '#7fc04c')
      for (let i = 0; i < 5; i++) box(x, y + 0.1, z - 0.5 + i * 0.25, 1.4, 0.12, 0.08, '#a5d85a')
    })
    w.scatter(26, 0.42, (x, y, z) =>
      mix(rnd, [3, () => k.palm(x, y, z, 1.5 + rnd() * 0.7)], [1, () => k.tree(x, y, z, 0.8, 'olive')]),
    )
    w.scatter(22, 0.34, (x, y, z) =>
      mix(
        rnd,
        [3, () => k.crowd(x, y, z, 2, 0.26)],
        [1, () => k.park('cow', x, y, z, rnd() * 6)],
        [1, () => k.bush(x, y, z, 0.6, '#8fab4a')],
      ),
    )
    const coracle = (x, z) => {
      disc(x, -0.5, z, 0.9, 0.2, 0.9, '#5b4638')
      disc(x, -0.4, z, 0.78, 0.06, 0.78, '#c89058')
      k.folk(x, -0.42, z)
    }
    coracle(-8.6, -2.8)
    coracle(3, 1.6)
    coracle(-12.4, -1.8)
    w.traffic(['jeep', '#d2553f'], ['cow'], ['auto'], ['rickshaw'])
    k.balloon(9, 5.6, -9, '#f0a04a', 0.8)
  },
}
export default [bengaluru, mulki, mumbai, munnar, udaipur, goa, delhi, kolkata, varanasi, jaipur, leh, hampi]
