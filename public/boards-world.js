import { oval, slab, band, rough } from './terrain.js'
import { c } from './build.js'
const pi = Math.PI
const water = (color, shallow, marks) => ({ kind: 'sea', color, shallow, marks })
const mix = (rnd, ...options) => {
  let n = rnd() * options.reduce((a, [w]) => a + w, 0)
  for (const [w, fn] of options) if ((n -= w) <= 0) return fn()
}

const tokyo = {
  light: 'night',
  base: water('#46549e', '#5a6cb8', ['#7f92dc', '#3b4789', '#ff9fd0']),
  land: (x, z) => slab(x, z, 0, -1, 31, 20.6, 1.6),
  ground: '#7a80b4',
  earth: '#4b4f86',
  patch: '#6b8f9b',
  straight: true,
  road: { color: '#474b72', kerb: '#b7b4dc', dash: '#ffe27a', edge: '#e8e6ff', width: 2 },
  path: [
    [-12.8, 6],
    [-12.8, -1.2],
    [-5.8, -1.2],
    [-5.8, 5.8],
    [2, 5.8],
    [2, -4.6],
    [7.6, -4.6],
    [7.6, 1],
    [12.8, 1],
    [12.8, 6.2],
  ],
  marks: [
    ['Tokyo Tower', -1.8, 7.4, 0.4],
    ['Shibuya', 10.2, 5.8, -4.2],
    ['Mount Fuji', -9.6, 5, -10.4],
    ['Meiji Shrine', 5, 2.5, 3.4],
  ],
  build(k, w) {
    const { box, disc, lit, bulb, rnd, pick } = k
    // Tokyo Tower
    w.reserve(-1.8, 0.4, 1.9)
    const o = '#ff6b4a'
    const leg = (y, h, a, b) => {
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          const lean = Math.atan2(a - b, h)
          box(
            -1.8 + (sx * (a + b)) / 2,
            y + h / 2,
            0.4 + (sz * (a + b)) / 2,
            0.2,
            Math.hypot(h, a - b),
            0.2,
            o,
            -sz * lean,
            0,
            sx * lean,
          )
        }
      for (const s of [-1, 1]) {
        box(-1.8, y + h, 0.4 + s * b, b * 2, 0.1, 0.1, c.chalk)
        box(-1.8 + s * b, y + h, 0.4, 0.1, 0.1, b * 2, c.chalk)
      }
    }
    leg(0, 1.5, 1.35, 0.85)
    leg(1.5, 1.4, 0.85, 0.55)
    leg(3.1, 1.5, 0.45, 0.26)
    leg(4.6, 1, 0.26, 0.14)
    box(-1.8, 3.02, 0.4, 1.5, 0.36, 1.5, c.chalk)
    lit(-1.8, 3.02, 0.4, 1.54, 0.16, 1.54, '#ffe9ae')
    disc(-1.8, 4.7, 0.4, 0.8, 0.2, 0.8, c.chalk)
    disc(-1.8, 6.2, 0.4, 0.09, 1.4, 0.09, c.chalk)
    bulb(-1.8, 6.95, 0.4, 0.2, 0.2, 0.2, '#ff5a4a')
    for (let i = 0; i < 9; i++)
      bulb(-1.8 + Math.sin(i * 0.7) * 1.7, 0.12, 0.4 + Math.cos(i * 0.7) * 1.7, 0.14, 0.14, 0.14, '#ffc06a')
    // Fuji on the horizon
    w.reserve(-9.6, -10, 3.4)
    k.pyr(-9.6, 0, -10.2, 9, 4.4, 5, '#5c6aa6')
    k.pyr(-9.6, 2.5, -10.2, 4, 1.95, 2.24, '#e9edff')
    // Shrine garden
    w.reserve(5, 3.2, 1.7)
    disc(5, 0.03, 3.4, 3.8, 0.05, 3.6, '#5f8f78')
    for (const a of [-0.75, 0.75]) disc(5 + a, 0.8, 4.3, 0.17, 1.6, 0.17, '#ea4f3a')
    box(5, 1.66, 4.3, 2.3, 0.18, 0.24, '#ea4f3a')
    box(5, 1.8, 4.3, 2.5, 0.1, 0.28, '#2f2b46')
    box(5, 1.3, 4.3, 1.8, 0.12, 0.16, '#ea4f3a')
    box(5, 0.5, 2.7, 1.7, 0.8, 1, '#f1e4d2')
    k.pyr(5, 0.9, 2.7, 2.5, 0.8, 1.8, '#3f5b6b')
    for (const a of [-0.6, 0.6]) bulb(5 + a, 0.8, 3.35, 0.18, 0.26, 0.18, '#ff8a5c')
    // Neon towers: vertical signs, screens and rooftop lights
    const neon = ['#ff4fa3', '#39e6e0', '#ffe04a', '#a46bff', '#ff7a3c', '#5af08c']
    w.rows({ gap: 1.9, deep: 1.85, r: 0.86 }, (x, y, z, max) => {
      const h = Math.min(max, 1.3 + rnd() * (z < -5 ? 4 : x > 9 && z < 0 ? 4.4 : 2))
      mix(
        rnd,
        [3, () => k.glassTower(x, y, z, 1.45, h, 1.4, c.glass, '#8f95c9', false)],
        [
          3,
          () => {
            box(x, y + h / 2, z, 1.4, h, 1.35, pick(['#6d74ad', '#8a86bd', '#7c8fb8', '#a18fb8']))
            k.windows(x, y, z, 1.4, h, 1.35, Math.max(2, Math.round(h / 0.5)), 3, 0.5)
          },
        ],
      )
      const t = pick(neon)
      if (h > 1.4) {
        lit(x + 0.78, y + h * 0.52, z + 0.55, 0.12, h * 0.7, 0.34, t)
        for (let i = 0; i < 4; i++)
          lit(x + 0.85, y + h * (0.3 + i * 0.15), z + 0.55, 0.02, 0.12, 0.2, '#ffffff')
      }
      if (rnd() < 0.55) lit(x, y + h * 0.78, z + 0.72, 1.05, Math.min(0.9, h * 0.32), 0.05, pick(neon))
      box(x, y + h + 0.08, z, 1.5, 0.14, 1.45, '#9da2d2')
      if (rnd() < 0.5) lit(x, y + h + 0.36, z, 1, 0.36, 0.1, pick(neon))
      if (rnd() < 0.5) bulb(x + 0.5, y + h + 0.24, z - 0.4, 0.13, 0.13, 0.13, '#ff5a4a')
    })
    // Scramble crossing
    for (const a of [-0.7, 0.7])
      for (let i = 0; i < 6; i++) box(2 + (i - 2.5) * 0.3, 0.075, 5.8 + a * 2.1, 0.16, 0.02, 0.6, '#f2f1ff')
    k.railway(-3, 15, -7.4, 1.5, { tone: '#4fb8ff', body: '#f4f6ff', beam: '#7d82b5', cars: 4, speed: 2.4 })
    w.traffic(
      ['taxi', '#39c08a'],
      ['car', '#f4f6ff'],
      ['taxi', '#ffc324'],
      ['bus', '#ff7a5c'],
      ['car', '#a46bff'],
    )
    w.kerbside(8, 1.7, (x, y, z) => k.lamp(x, y, z, '#33375e'))
    w.scatter(36, 0.42, (x, y, z) => k.tree(x, y, z, 0.75 + rnd() * 0.3, 'sakura'), { min: 1.4 })
    w.scatter(40, 0.3, (x, y, z) => k.crowd(x, y, z, 3, 0.3))
    k.boat('ferry', -8, 11.2, '#ff7a5c', 0, [[10, 11.4]])
  },
  weather: 'petals',
}

const seine = [
  [-6, -40],
  [1, -16],
  [1.6, -9],
  [3.6, -4],
  [2.6, 1.6],
  [0.6, 5],
  [2.6, 10],
  [8, 30],
]
const paris = {
  light: 'day',
  base: { kind: 'plain', color: '#cfdc9d', marks: ['#c0d08a', '#dde8b2', '#c9b3dd', '#b3c77c'] },
  land: (x, z) => oval(x, z, 0, -1, 16.4, 11) * 1.4,
  river: { f: (x, z) => band(x, z, 1.05, seine), color: '#7ec4cf', marks: ['#b4e4e6', '#67b0be'] },
  ground: '#b9d684',
  earth: '#c9ab7f',
  patch: '#a9ca72',
  road: {
    color: '#a39c98',
    kerb: '#f2e7cf',
    dash: '#ffffff',
    deck: '#e4d2ae',
    pier: '#cdb68c',
    rail: '#f3e6c8',
  },
  path: [
    [-1.6, 6.8],
    [-7, 6.4],
    [-11.6, 3.4],
    [-12.2, -2],
    [-8, -5.4],
    [-2.4, -4.8],
    [-0.8, -0.8],
    [5.4, 0.8],
    [8, 5.2],
    [11.8, 2.8],
    [11.4, -2],
    [7.4, -4.6],
  ],
  marks: [
    ['Eiffel Tower', -6.2, 7.2, 0.4],
    ['Sacré-Cœur', 7, 5.2, -9],
    ['Arc de Triomphe', 8.6, 2.6, 0.4],
    ['The Seine', 1.6, 0.3, 6.6],
  ],
  build(k, w) {
    const { box, disc, rnd, pick } = k
    const iron = '#9b7250',
      X = -6.2,
      Z = 0.4
    w.reserve(X, Z, 2.1)
    w.reserve(X, 3.4, 1.1)
    box(X, 0.03, 3, 1.9, 0.05, 3.2, '#cfe79f')
    const leg = (y, h, a, b, t) => {
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          const lean = Math.atan2(a - b, h)
          box(
            X + (sx * (a + b)) / 2,
            y + h / 2,
            Z + (sz * (a + b)) / 2,
            t,
            Math.hypot(h, a - b),
            t,
            iron,
            -sz * lean,
            0,
            sx * lean,
          )
        }
      for (let i = 1; i < 4; i++) {
        const r = a + ((b - a) * i) / 4
        for (const s of [-1, 1]) {
          box(X, y + (h * i) / 4, Z + s * r, r * 2, 0.05, 0.05, '#b58a63')
          box(X + s * r, y + (h * i) / 4, Z, 0.05, 0.05, r * 2, '#b58a63')
        }
      }
    }
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) box(X + sx * 1.4, 0.12, Z + sz * 1.4, 0.7, 0.24, 0.7, '#e7d3ad')
    leg(0.1, 1.4, 1.4, 0.92, 0.34)
    for (const s of [-1, 1]) {
      k.at(X, 0.55, Z + s * 1.15, 0, 1, () => {
        for (let i = 0; i <= 10; i++)
          box(
            Math.cos((i * pi) / 10) * 0.95,
            Math.sin((i * pi) / 10) * 0.75,
            0,
            0.3,
            0.09,
            0.09,
            '#b58a63',
            0,
            0,
            (i * pi) / 10 + pi / 2,
          )
      })
      k.at(X + s * 1.15, 0.55, Z, pi / 2, 1, () => {
        for (let i = 0; i <= 10; i++)
          box(
            Math.cos((i * pi) / 10) * 0.95,
            Math.sin((i * pi) / 10) * 0.75,
            0,
            0.3,
            0.09,
            0.09,
            '#b58a63',
            0,
            0,
            (i * pi) / 10 + pi / 2,
          )
      })
    }
    box(X, 1.56, Z, 2.2, 0.16, 2.2, '#8a6344')
    leg(1.6, 1.2, 0.8, 0.5, 0.24)
    box(X, 2.86, Z, 1.3, 0.14, 1.3, '#8a6344')
    leg(2.9, 1.8, 0.42, 0.16, 0.16)
    k.taper(X, 4.6, Z, 0.36, 1.5, 0.36, iron)
    box(X, 6.05, Z, 0.5, 0.18, 0.5, '#8a6344')
    disc(X, 6.6, Z, 0.07, 1, 0.07, iron)
    // Sacré-Cœur on Montmartre
    w.reserve(7, -8.8, 2.8)
    disc(7, 0.35, -8.6, 5.6, 0.7, 3.8, '#9cc46c')
    disc(7, 0.8, -8.8, 4.2, 0.4, 2.7, '#abd07a')
    for (let i = 0; i < 6; i++) box(7, 0.12 + i * 0.16, -6.7 - i * 0.18, 1.5, 0.16, 0.24, c.white)
    box(7, 1.7, -9, 2.4, 1.6, 1.4, c.chalk)
    for (const a of [-0.6, 0, 0.6]) k.arch(7 + a, 1, -8.3, 0.4, 0.8, 0.12, '#8d9aa6')
    disc(7, 2.7, -9, 0.95, 0.8, 0.95, c.chalk)
    k.onion(7, 3, -9, 1.1, 1.7, 1.1, c.chalk)
    for (const a of [-0.9, 0.9]) {
      disc(7 + a, 2.6, -8.7, 0.46, 0.5, 0.46, c.chalk)
      k.onion(7 + a, 2.75, -8.7, 0.54, 0.95, 0.54, c.chalk)
    }
    // Arc de Triomphe
    w.reserve(8.6, 0.6, 1.5)
    disc(8.6, 0.04, 0.6, 3.1, 0.06, 2.9, '#e9dcc0')
    box(8.6, 0.95, 0.4, 1.7, 1.9, 0.9, '#efe1c4')
    k.arch(8.6, 0.02, 0.4, 0.66, 1.35, 0.96, '#8f7d68')
    box(8.6, 1.95, 0.4, 1.86, 0.14, 1.04, c.white)
    box(8.6, 1.5, 0.4, 1.78, 0.1, 0.98, c.white)
    // Louvre pyramid
    if (w.clear(-1, -7.8, 1, false)) {
      w.reserve(-1.4, -8, 1.8)
      box(-1.4, 0.6, -9, 3.4, 1.2, 0.8, '#ead9b8')
      k.windows(-1.4, 0, -9, 3.4, 1.2, 0.8, 2, 8)
      k.pyr(-1.4, 0, -7.6, 1.3, 0.95, 1.3, '#a9e0ea')
      k.pyr(-0.4, 0, -7.4, 0.4, 0.3, 0.4, '#a9e0ea')
    }
    // Haussmann blocks with zinc mansards
    w.rows({ gap: 1.95, deep: 1.9, r: 0.9 }, (x, y, z, max) => {
      const h = Math.min(max - 0.3, 1.3 + rnd() * 0.8)
      if (h < 0.7) return k.tree(x, y, z, 0.7)
      const tone = pick(['#f3e6c9', '#ecdcba', '#f7ecd6', '#e9d3b4'])
      box(x, y + h / 2, z, 1.6, h, 1.45, tone)
      k.windows(x, y + 0.1, z, 1.6, h - 0.1, 1.45, Math.max(2, Math.round(h / 0.45)), 4, 0.6)
      for (const j of [0.38, 0.72]) box(x, y + h * j, z, 1.72, 0.05, 1.57, c.deep)
      box(x, y + h, z, 1.72, 0.08, 1.57, c.white)
      k.slope(x, y + h + 0.03, z, 1.62, 0.5, 1.47, '#73849a')
      for (const a of [-0.42, 0, 0.42]) box(x + a, y + h + 0.24, z + 0.68, 0.22, 0.26, 0.12, c.white)
      for (const a of [-0.45, 0.45]) box(x + a, y + h + 0.62, z, 0.16, 0.34, 0.4, '#c9774f')
    })
    w.traffic(['car', '#447cbd'], ['bus', '#4f9b7e'], ['car', c.chalk], ['taxi', '#34405a'], ['car', c.red])
    w.kerbside(8, 1.65, (x, y, z) => k.lamp(x, y, z, '#3b4a44'))
    w.scatter(52, 0.45, (x, y, z) =>
      mix(
        rnd,
        [4, () => k.tree(x, y, z, 0.7 + rnd() * 0.3)],
        [2, () => k.tree(x, y, z, 0.75, 'sakura')],
        [2, () => k.cypress(x, y, z, 1.3)],
      ),
    )
    w.scatter(
      12,
      0.6,
      (x, y, z) => {
        k.parasol(x, y, z, pick([c.red, '#3f7f63', '#447cbd']), 0.8)
        for (const a of [-0.35, 0.35]) k.folk(x + a, y, z + 0.25)
      },
      { min: 1 },
    )
    w.scatter(30, 0.32, (x, y, z) =>
      mix(
        rnd,
        [2, () => k.crowd(x, y, z, 2, 0.26)],
        [2, () => k.flowers(x, y, z, ['#b98be0', '#d9b8f0', c.chalk, '#ff9fc0'])],
        [1, () => k.bench(x, y, z)],
      ),
    )
    k.boat('ferry', 1.4, 3.8, '#3f7fc4', 1.2)
    k.boat('row', 2.6, -6.4, c.wood, 1.2)
    k.boat('ferry', 2.2, 9.4, c.red, -1.2)
    k.balloon(-13, 4.4, -8, '#b98be0', 0.7)
    k.birds(-4, 6, 2, 5)
  },
}

const newYork = {
  light: 'dusk',
  base: water('#7f86c4', '#969dd4', ['#b9b7e6', '#6c73b4', '#ffc3a6']),
  land: (x, z) =>
    Math.max(
      Math.min(
        slab(x, z, 0, -2.4, 30.6, 18.4, 2.4),
        -band(x, z, 0.95, [
          [9.2, -14],
          [10.1, -6],
          [10.2, 0],
          [9.4, 12],
        ]),
      ),
      oval(x, z, 0.8, 10.1, 2, 1.45),
    ),
  ground: '#9ea3b8',
  earth: '#7b6f86',
  patch: '#8fae8a',
  straight: true,
  road: {
    color: '#565b78',
    kerb: '#c9c5da',
    dash: '#ffe27a',
    width: 2,
    deck: '#a9765c',
    rail: '#d9b29b',
    pier: '#a9765c',
  },
  path: [
    [-13, -5.4],
    [-6.8, -5.4],
    [-6.8, 0],
    [-13, 0],
    [-13, 5.4],
    [-1.6, 5.4],
    [-1.6, -2],
    [4.6, -2],
    [4.6, 4.6],
    [13, 4.6],
    [13, -4.4],
  ],
  marks: [
    ['Empire State', -2, 8.6, -8.6],
    ['Central Park', 1.5, 1.6, 2.4],
    ['Liberty Island', 0.8, 4, 10.1],
    ['Brooklyn Bridge', 9.8, 4, -7.8],
  ],
  build(k, w) {
    const { box, disc, lit, bulb, half, rnd, pick } = k
    // Empire State
    w.reserve(-2, -8.6, 1.6)
    let y = k.deco(-2, 0, -8.6, 2.5, 6, 2.2, '#cdbfc4')
    k.taper(-2, y, -8.6, 0.7, 0.8, 0.7, '#e5d9dc')
    lit(-2, y - 0.3, -8.6, 1.32, 0.16, 1.18, '#ff9d6b')
    disc(-2, y + 1.3, -8.6, 0.09, 1.3, 0.09, c.steel)
    // Chrysler: stacked crescents and a needle
    w.reserve(4.6, -8.4, 1.4)
    k.deco(4.6, 0, -8.4, 1.8, 4.4, 1.7, '#b9b9cc', 2)
    for (let i = 0; i < 4; i++)
      k.arch(4.6, 3.6 + i * 0.36, -8.4, 1.2 - i * 0.26, 0.9, 1.2 - i * 0.26, i % 2 ? '#f3f0ff' : '#cfcde4')
    k.cone(4.6, 6, -8.4, 0.24, 1.7, 0.24, '#f3f0ff')
    // One World Trade
    w.reserve(-9.8, -8.6, 1.4)
    k.slope(-9.8, 0, -8.6, 1.9, 6.4, 1.9, '#7f9fd0')
    for (let i = 1; i < 12; i++)
      lit(-9.8, i * 0.53, -8.6, (1.9 - i * 0.034) * 0.98, 0.07, 1.92 - i * 0.034, '#ffd9a0')
    disc(-9.8, 7.1, -8.6, 0.07, 1.5, 0.07, c.chalk)
    // Central Park
    w.reserve(1.5, 1.8, 2.4)
    box(1.5, 0.04, 2, 3.9, 0.07, 5.6, '#7fb27a')
    disc(1.4, 0.09, 2.9, 2, 0.04, 1.4, '#8fc6e8')
    for (let i = 0; i < 15; i++) {
      const x = 0 + rnd() * 3.2,
        z = -0.2 + rnd() * 4.6
      if (Math.hypot(x - 1.4, z - 2.9) > 1.1) k.tree(x, 0.05, z, 0.5 + rnd() * 0.2, 'autumn')
    }
    k.crowd(1.4, 0.08, 1.4, 4, 0.8)
    // Statue of Liberty
    const g = '#7cc7ae'
    w.reserve(0.8, 10.1, 1.1)
    box(0.8, 0.2, 10.1, 1.8, 0.4, 1.6, '#cbb8a8')
    k.taper(0.8, 0.4, 10.1, 1.1, 1, 1.1, '#dccbb8')
    k.taper(0.8, 1.4, 10.1, 0.62, 1.35, 0.5, g)
    k.ball(0.8, 2.86, 10.1, 0.32, 0.38, 0.32, g)
    for (let i = 0; i < 7; i++)
      box(
        0.8 + Math.sin((i - 3) * 0.42) * 0.24,
        3.05 + Math.cos((i - 3) * 0.42) * 0.14,
        10.1,
        0.05,
        0.28,
        0.05,
        g,
        0,
        0,
        -(i - 3) * 0.42,
      )
    box(1.1, 2.95, 10.1, 0.13, 0.95, 0.13, g, 0, 0, -0.2)
    bulb(1.22, 3.52, 10.1, 0.24, 0.3, 0.24, '#ffd257')
    box(0.52, 2.2, 10.34, 0.26, 0.4, 0.1, g, 0.2)
    // Brooklyn Bridge has its own crossing behind the road
    const Z = -7.8
    for (const x of [8, 9.8, 11.6]) w.reserve(x, Z, 1.1)
    box(9.8, 1, Z, 6, 0.18, 1.5, '#8d7a86')
    for (const x of [8.8, 10.8]) {
      for (const b of [-0.72, 0, 0.72]) box(x, 1.7, Z + b, 0.36, 3.9, 0.3, '#c58f74')
      box(x, 3.5, Z, 0.46, 0.34, 1.9, '#d6a48a')
      box(x, 2.9, Z, 0.36, 0.3, 1.74, '#c58f74')
    }
    const wire = (x) =>
      x < 8.8 ? 3.5 - (8.8 - x) * 1.15 : x > 10.8 ? 3.5 - (x - 10.8) * 1.15 : 1.9 + 1.6 * (x - 9.8) ** 2
    for (const b of [-0.72, 0.72])
      for (let i = 0; i < 20; i++) {
        const x = 6.8 + i * 0.3,
          h = wire(x),
          n = wire(x + 0.3)
        box(
          x + 0.15,
          (h + n) / 2,
          Z + b,
          Math.hypot(0.3, n - h) + 0.03,
          0.06,
          0.06,
          c.chalk,
          0,
          0,
          Math.atan2(n - h, 0.3),
        )
        if (h > 1.2) box(x, (h + 1) / 2, Z + b, 0.025, h - 1, 0.025, c.chalk)
      }
    k.drive(
      'taxi',
      [
        [7, 1.09, Z],
        [12.6, 1.09, Z],
      ],
      0.9,
      0.2,
    )
    w.rows({ gap: 1.85, deep: 1.8, r: 0.86 }, (x, yy, z, max) => {
      const h = Math.min(max, 1.4 + rnd() * (z < -6 ? 3.6 : 2.4))
      mix(
        rnd,
        [
          3,
          () => {
            k.deco(
              x,
              yy,
              z,
              1.45,
              h,
              1.4,
              pick(['#c98a72', '#b87465', '#d9b59a', '#a98a98', '#cbb7b7']),
              h > 2.4 ? 3 : 1,
            )
            if (h < 2.4) k.waterTower(x + 0.3, yy + h * (h > 2.4 ? 1 : 0.55), z - 0.2)
          },
        ],
        [2, () => k.glassTower(x, yy, z, 1.4, h, 1.35, c.glass, '#aeb4dc')],
      )
      if (rnd() < 0.2)
        lit(x, yy + Math.min(h, 1.6) * 0.4, z + 0.76, 0.9, 0.5, 0.05, pick(['#ff5fa8', '#ffe04a', '#4fd8ff']))
    })
    w.traffic(['taxi'], ['taxi'], ['car', '#3b4163'], ['taxi'], ['bus', '#e9ecff'], ['taxi'])
    w.kerbside(9, 1.65, (x, yy, z) => k.lamp(x, yy, z, '#3b3f5c'))
    w.scatter(26, 0.4, (x, yy, z) => k.tree(x, yy, z, 0.7, 'autumn'), { min: 1.3 })
    w.scatter(40, 0.3, (x, yy, z) =>
      mix(rnd, [5, () => k.crowd(x, yy, z, 3, 0.3)], [1, () => half(x, yy, z, 0.3, 0.3, 0.3, c.red)]),
    )
    k.boat('ferry', -11, 9.8, '#ff9a3c', 0, [[-3, 10.4]])
    k.boat('sail', 6, 10.6, c.chalk)
    k.birds(2, 6, 2, 4)
  },
}

const thames = [
  [-44, 6],
  [-17, -0.6],
  [-9, -1.6],
  [-4, -1.6],
  [0.4, 0.4],
  [3.6, 0.6],
  [8, -1.2],
  [17, 0.6],
  [44, -8],
]
const london = {
  light: 'grey',
  base: { kind: 'plain', color: '#9fc08d', marks: ['#8fb27d', '#aecb9b', '#86a874', '#b9d0a4'] },
  land: (x, z) => slab(x, z, 0, -1, 31, 20.8, 4) + rough(x, z, 4) * 0.7,
  river: { f: (x, z) => band(x, z, 1.35, thames), color: '#8fa9b3', marks: ['#b5c8cf', '#7b96a1'] },
  ground: '#8fbd78',
  earth: '#93796a',
  patch: '#7fae69',
  road: {
    color: '#5e646b',
    kerb: '#d6d6d0',
    dash: '#ffffff',
    deck: '#9fb8c4',
    rail: '#5f93b5',
    pier: '#c9bfa8',
    width: 2,
  },
  path: [
    [-13, -5],
    [-8.4, -6.4],
    [-3.6, -5],
    [-2.6, 0],
    [-6.4, 3.2],
    [-11.8, 3.4],
    [-10, 7.2],
    [-3, 7],
    [3.6, 5.6],
    [5.4, 0.6],
    [7, -4.4],
    [12, -4.8],
    [12.6, 1.4],
    [10, 5.6],
  ],
  marks: [
    ['Big Ben', -8.8, 5.6, 0.7],
    ['London Eye', 2, 5.2, 3],
    ['Tower Bridge', 9, 4.1, -1],
    ['St Paul’s', 1.6, 4.6, -8.4],
  ],
  build(k, w) {
    const { box, disc, rnd, pick } = k
    // Palace of Westminster and the clock tower
    const gold = '#d9b070'
    w.reserve(-7.6, 0.9, 1.7)
    w.reserve(-10, 0.8, 1.2)
    box(-8.2, 0.7, 0.9, 4.4, 1.4, 0.9, gold)
    for (let i = 0; i < 12; i++) {
      const x = -10.2 + i * 0.365
      k.ogive(x, 0.15, 1.36, 0.2, 0.85, 0.08, c.deep)
      k.cone(x + 0.18, 1.62, 1.32, 0.1, 0.5, 0.1, '#e9c88c')
    }
    box(-6.2, 1.3, 0.9, 0.9, 2.6, 0.9, gold)
    for (const a of [-0.38, 0.38])
      for (const b of [-0.38, 0.38]) k.cone(-6.2 + a, 2.85, 0.9 + b, 0.16, 0.6, 0.16, '#e9c88c')
    box(-10.4, 1.7, 1, 0.8, 3.4, 0.8, gold)
    box(-10.4, 3.5, 1, 0.96, 0.9, 0.96, '#f3dcae')
    for (const [a, b, r] of [
      [0, 0.5, pi / 2],
      [0.5, 0, 0],
    ])
      disc(-10.4 + a, 3.5, 1 + b, 0.68, 0.05, 0.68, c.chalk, r, 0, r ? 0 : pi / 2)
    box(-10.4, 3.6, 1.54, 0.05, 0.26, 0.02, c.deep)
    box(-10.32, 3.5, 1.54, 0.2, 0.05, 0.02, c.deep)
    k.pyr(-10.4, 3.95, 1, 1, 1.3, 1, '#5d7b6d')
    k.cone(-10.4, 5.3, 1, 0.1, 0.5, 0.1, c.gold)
    // The Eye
    w.reserve(2, 3, 1.5)
    k.at(2, 0, 3, 0.25, 1, () => {
      k.hoop(0, 2.5, 0, 4.3, 4.3, 4.3, c.chalk)
      k.hoop(0, 2.5, 0.12, 4.1, 4.1, 4.1, c.chalk)
      for (let i = 0; i < 16; i++) {
        const a = (i * pi) / 8
        k.ball(Math.sin(a) * 2.2, 2.5 + Math.cos(a) * 2.2, 0.1, 0.3, 0.3, 0.36, '#9ddcf0')
        if (i < 8) box(0, 2.5, 0, 0.025, 4.2, 0.025, '#dfe8ee', 0, 0, a)
      }
      disc(0, 2.5, 0, 0.36, 0.4, 0.36, c.chalk, pi / 2)
      for (const a of [-0.32, 0.32]) box(a * 2.2, 1.2, -0.4, 0.14, 2.8, 0.14, c.chalk, 0.12, 0, a * 0.95)
    })
    // Tower Bridge
    w.reserve(9, -3, 1)
    w.reserve(9, 1.2, 1)
    box(9, 0.5, -1, 1.1, 0.16, 4.6, '#7fa9c4')
    for (const z of [-2, 0.1]) {
      for (const b of [-0.4, 0.4]) box(9 + b, 1.4, z, 0.3, 3.4, 0.6, '#dccba6')
      box(9, 2.2, z, 0.9, 1.7, 0.56, '#dccba6')
      k.ogive(9, 2, z, 0.3, 0.7, 0.62, c.deep)
      k.pyr(9, 3.05, z, 1.15, 0.95, 0.75, '#5f7f95')
      for (const a of [-0.45, 0.45])
        for (const b of [-0.26, 0.26]) k.cone(9 + a, 3.3, z + b, 0.16, 0.6, 0.16, '#5f7f95')
      disc(9, -0.2, z, 1.5, 0.9, 1.1, '#c9bfa8')
    }
    for (const b of [-0.4, 0.4]) {
      box(9 + b, 2.5, -0.95, 0.14, 0.2, 1.7, '#5fa3cf')
      for (const s of [-1, 1]) box(9 + b, 1.3, -0.95 + s * 1.9, 0.08, 0.12, 1.5, '#5fa3cf', s * 0.75)
    }
    // St Paul's
    w.reserve(1.6, -8.4, 2.4)
    box(1.6, 0.8, -8.6, 3.8, 1.6, 1.7, '#ebe4d3')
    k.windows(1.6, 0, -8.6, 3.8, 1.6, 1.7, 2, 8)
    for (let i = 0; i < 6; i++) disc(0.85 + i * 0.3, 0.75, -7.6, 0.14, 1.5, 0.14, c.chalk)
    k.gab(1.6, 1.5, -7.65, 2, 0.5, 0.4, '#f3eddf')
    for (const a of [-1.5, 1.5]) {
      box(1.6 + a, 1.5, -7.9, 0.6, 2.4, 0.6, '#ebe4d3')
      k.onion(1.6 + a, 2.7, -7.9, 0.5, 0.7, 0.5, '#8aa3a8')
    }
    disc(1.6, 2, -8.8, 1.5, 0.9, 1.5, '#ebe4d3')
    k.dome(1.6, 2.3, -8.8, 1.7, '#8aa3a8')
    // Brick terraces and glass offices
    w.rows({ gap: 1.75, deep: 1.9, r: 0.84 }, (x, y, z, max) => {
      const h = Math.min(max - 0.3, 1.1 + rnd() * 0.7)
      if (h < 0.6) return k.bush(x, y, z, 0.8)
      if (z < -7 && x > 4 && rnd() < 0.6)
        return k.glassTower(x, y, z, 1.4, Math.min(max, 2.4 + rnd() * 3), 1.3, '#6b93a6')
      k.house(x, y, z, 1.6, h, {
        walls: pick(['#b8604c', '#a9543f', '#efe6d6', '#c97a5e', '#e2d6c4']),
        roof: '#59626e',
        chimney: true,
        floors: 2,
        trim: c.chalk,
      })
    })
    w.traffic(
      ['bus', c.red, true],
      ['taxi', '#23272e'],
      ['car', '#3f7f63'],
      ['bus', c.red, true],
      ['taxi', '#23272e'],
    )
    w.scatter(12, 0.35, (x, y, z) => {
      box(x, y + 0.45, z, 0.34, 0.9, 0.34, '#d8332e')
      box(x, y + 0.52, z, 0.26, 0.6, 0.36, '#cfe5ea')
      box(x, y + 0.93, z, 0.38, 0.08, 0.38, '#d8332e')
    })
    w.kerbside(9, 1.7, (x, y, z) => k.lamp(x, y, z, '#23272e'))
    w.scatter(44, 0.46, (x, y, z) =>
      mix(rnd, [4, () => k.tree(x, y, z, 0.8 + rnd() * 0.3, 'dark')], [2, () => k.tree(x, y, z, 0.8)]),
    )
    w.scatter(26, 0.32, (x, y, z) =>
      mix(
        rnd,
        [3, () => k.crowd(x, y, z, 2, 0.26)],
        [1, () => k.bench(x, y, z)],
        [1, () => k.flowers(x, y, z)],
      ),
    )
    k.boat('ferry', -6, -1.9, c.red, 0.05)
    k.boat('row', 8.4, -1.2, '#3f7f63', 0.1)
    k.birds(-2, 5, 1, 5, '#59626e')
  },
}

const bosphorus = [
  [3.4, -16],
  [1.6, -8],
  [0.4, -2],
  [1, 3],
  [-0.6, 8],
  [-2, 16],
]
const istanbul = {
  light: 'gold',
  base: water('#5aa6d6', '#8acbe6', ['#b9e3f3', '#4391c4', '#ffe6cc']),
  land: (x, z) => Math.min(slab(x, z, 0, -1.2, 31, 20, 5) + rough(x, z, 3) * 1.1, -band(x, z, 2, bosphorus)),
  ground: '#b3cc87',
  earth: '#b5845f',
  beach: '#eed3a4',
  patch: '#a2be75',
  layers: [
    { f: (x, z) => oval(x, z, -9.6, -9, 6.2, 3.2), y: 0.6, top: '#a9c67d', side: '#b5845f' },
    { f: (x, z) => oval(x, z, 10, -8.8, 6, 3), y: 0.6, top: '#a9c67d', side: '#b5845f' },
  ],
  road: {
    color: '#8a7f7a',
    kerb: '#f0dfc2',
    dash: '#fff',
    deck: '#c9c4bb',
    rail: '#e9e4da',
    pier: '#a9a196',
  },
  path: [
    [-13, 5.8],
    [-8.6, 3.2],
    [-12.4, -1],
    [-10.2, -5],
    [-5, -4.6],
    [-3.8, 0.4],
    [-5, 5.6],
    [0, 6.8],
    [5.6, 6],
    [11, 6.6],
    [12.8, 2.6],
    [8, 0.8],
    [6, -3.4],
    [11, -4.8],
  ],
  marks: [
    ['Hagia Sophia', -8.6, 5.6, -8.6],
    ['Galata Tower', 8.8, 5, 3.4],
    ['Bosphorus Bridge', 1.6, 4.6, -7.6],
    ['Grand Bazaar', -8, 1.8, 0.6],
  ],
  build(k, w) {
    const { box, disc, half, rnd, pick } = k
    // Hagia Sophia
    w.reserve(-8.8, -8.4, 3.2)
    const y = 0.6
    box(-8.8, y + 0.7, -8.6, 4, 1.4, 2.6, '#e59a7c')
    box(-8.8, y + 1.7, -8.6, 2.6, 0.9, 2.2, '#eeb094')
    for (const s of [-1, 1]) half(-8.8 + s * 1.3, y + 1.3, -8.6, 1.7, 0.85, 2, '#8c9fae')
    half(-8.8, y + 1.2, -7.4, 1.8, 0.8, 1.1, '#8c9fae')
    disc(-8.8, y + 2.25, -8.6, 2.1, 0.36, 2.1, '#eeb094')
    for (let i = 0; i < 14; i++)
      box(
        -8.8 + Math.sin(i * 0.449) * 1.03,
        y + 2.25,
        -8.6 + Math.cos(i * 0.449) * 1.03,
        0.14,
        0.24,
        0.14,
        c.deep,
        0,
        i * 0.449,
      )
    half(-8.8, y + 2.4, -8.6, 2.05, 1.05, 2.05, '#8c9fae')
    k.cone(-8.8, y + 3.6, -8.6, 0.1, 0.5, 0.1, c.gold)
    for (let i = 0; i < 6; i++) k.arch(-10.4 + i * 0.64, y + 0.1, -7.28, 0.34, 0.8, 0.08, c.deep)
    for (const [a, b] of [
      [-2.3, -7.2],
      [2.3, -7.2],
      [-2.3, -10],
      [2.3, -10],
    ])
      k.minaret(-8.8 + a, y, b, 3.7, c.white, '#7d90a0', 0.32)
    // A mosque for the Asian side
    w.reserve(10, -8.6, 2.4)
    box(10, y + 0.6, -8.8, 2.8, 1.2, 1.9, c.white)
    for (const s of [-0.95, 0.95]) half(10 + s, y + 1.1, -8.8, 1, 0.5, 1.2, '#6f9bb5')
    k.dome(10, y + 1.2, -8.8, 1.6, '#6f9bb5')
    for (const s of [-1.8, 1.8]) k.minaret(10 + s, y, -8.4, 3.1, c.white, '#6f9bb5', 0.28)
    // Galata Tower
    w.reserve(8.8, 3.6, 1.2)
    disc(8.8, 1.4, 3.6, 1.35, 2.8, 1.35, '#d9bf9c')
    for (let i = 0; i < 8; i++)
      for (const h of [0.9, 1.9])
        k.arch(8.8 + Math.sin(i * 0.785) * 0.62, h, 3.6 + Math.cos(i * 0.785) * 0.62, 0.17, 0.4, 0.17, c.deep)
    disc(8.8, 2.75, 3.6, 1.62, 0.14, 1.62, c.white)
    disc(8.8, 3.1, 3.6, 1.2, 0.6, 1.2, '#e6cfae')
    k.cone(8.8, 4.1, 3.6, 1.5, 1.5, 1.5, '#5f7f95')
    // Suspension bridge
    box(1.6, 1.15, -7.6, 9.4, 0.16, 1, '#8d969e')
    for (const x of [-0.8, 4]) {
      for (const s of [-1, 1]) box(x, 1.7, -7.6 + s * 0.5, 0.22, 4.4, 0.2, '#d9dee2')
      for (const h of [2.4, 3.8]) box(x, h, -7.6, 0.2, 0.16, 1, '#d9dee2')
      disc(x, -0.2, -7.6, 1.2, 0.8, 1.4, '#a9a196')
    }
    const cable = (x) =>
      x < -0.8 ? 3.9 - (-0.8 - x) * 1.18 : x > 4 ? 3.9 - (x - 4) * 1.18 : 1.5 + 2.4 * ((x - 1.6) / 2.4) ** 2
    for (const s of [-0.5, 0.5])
      for (let i = 0; i < 23; i++) {
        const x = -3 + i * 0.4,
          h = cable(x),
          n = cable(x + 0.4)
        box(
          x + 0.2,
          (h + n) / 2,
          -7.6 + s,
          Math.hypot(0.4, n - h) + 0.03,
          0.08,
          0.07,
          c.red,
          0,
          0,
          Math.atan2(n - h, 0.4),
        )
        if (h > 1.3) box(x, (h + 1.15) / 2, -7.6 + s, 0.03, h - 1.15, 0.03, c.chalk)
      }
    k.drive(
      'car',
      [
        [-2.8, 1.23, -7.6],
        [6, 1.23, -7.6],
      ],
      1.4,
      0.3,
      c.chalk,
    )
    // Bazaar domes
    w.reserve(-8, 0.4, 1.9)
    box(-8, 0.45, 0.4, 3, 0.9, 2, '#e9c79c')
    for (let i = 0; i < 4; i++)
      for (const b of [-0.45, 0.45]) half(-9.1 + i * 0.73, 0.88, 0.4 + b, 0.7, 0.36, 0.7, '#c9684a')
    for (let i = 0; i < 4; i++) k.arch(-9.1 + i * 0.73, 0, 1.4, 0.42, 0.68, 0.08, '#7c4b36')
    for (let i = 0; i < 4; i++)
      k.ball(-9.1 + i * 0.73, 0.14, 1.7, 0.36, 0.26, 0.3, pick([c.gold, c.red, '#8a5a3a', '#b8a03c']))
    w.rows({ gap: 1.8, deep: 1.8, r: 0.84 }, (x, yy, z, max) => {
      const h = Math.min(max - 0.3, 1 + rnd() * 0.9)
      if (h < 0.6) return k.bush(x, yy, z, 0.8)
      k.house(x, yy, z, 1.45, h, {
        walls: pick(['#f4c9a0', '#f0a58a', '#f8e2b8', '#a8c6c9', '#e8b0ac', c.white]),
        roof: '#c4583a',
        floors: h > 1.4 ? 2 : 1,
      })
    })
    w.traffic(['tram', c.red], ['taxi'], ['car', '#6f9bb5'], ['taxi'], ['bus', '#ffd23f'])
    w.scatter(36, 0.42, (x, yy, z) =>
      mix(
        rnd,
        [3, () => k.cypress(x, yy, z, 1.5 + rnd() * 0.5)],
        [2, () => k.tree(x, yy, z, 0.8, 'pink')],
        [2, () => k.tree(x, yy, z, 0.8)],
      ),
    )
    w.scatter(30, 0.32, (x, yy, z) =>
      mix(
        rnd,
        [3, () => k.crowd(x, yy, z, 3, 0.28)],
        [2, () => k.flowers(x, yy, z, ['#ff5c6c', '#ffb324', '#b16cce'])],
      ),
    )
    k.boat('ferry', 0.6, -4.6, c.gold, 1.4)
    k.boat('ferry', 0.9, 2.4, '#ea5442', 1.3)
    k.boat('row', -0.8, 9.8, '#3f7fc4', 1)
    k.boat('sail', -10, 11, c.red)
    k.birds(1, 5, 0, 7)
  },
}

const nile = [
  [8, -40],
  [2.6, -16],
  [1.4, -7],
  [2.4, -1],
  [1, 4],
  [2, 9],
  [-2, 30],
]
const cairo = {
  light: 'bright',
  base: { kind: 'sand', color: '#f7dd9a', marks: ['#ffe8b3', '#edcd83', '#fbe3a5', '#e5c178'] },
  land: (x, z) => slab(x, z, 0, -1, 31.4, 21, 6) + rough(x, z, 4) * 1.4,
  river: { f: (x, z) => band(x, z, 1.35, nile), color: '#59bcc9', marks: ['#9be0e2', '#45a9b8'] },
  ground: '#f0cd86',
  earth: '#c9945a',
  layers: [
    {
      f: (x, z) => 2.7 - Math.abs(-band(x, z, 0, nile)),
      y: 0.02,
      top: '#a9c95f',
      side: '#c9945a',
      deep: 0.04,
    },
  ],
  road: { color: '#c9a06a', kerb: '#fff0c9', dash: '#fffbe9', deck: '#e8d3a6', pier: '#c9ac77' },
  path: [
    [-13, -2],
    [-8.4, 0.8],
    [-12.2, 4.6],
    [-7.2, 7],
    [-2.4, 4.8],
    [-2.2, -0.4],
    [2, -4.2],
    [6.8, -6.2],
    [11.8, -4.6],
    [12.4, 0.2],
    [7, 1.8],
    [6.4, 6.4],
    [12.4, 6.6],
  ],
  marks: [
    ['Pyramids of Giza', -8.4, 4.8, -7.8],
    ['The Sphinx', -5.6, 1.9, 2.4],
    ['Khan el-Khalili', 9.6, 2.8, -1.8],
    ['The Nile', 1.8, 0.3, 1],
  ],
  build(k, w) {
    const { box, rnd, pick } = k
    for (const [x, z, s] of [
      [-10.8, -8, 5.2],
      [-5, -8.6, 4.4],
      [-2, -6.2, 1.7],
      [-13.6, -4.6, 1.5],
    ]) {
      w.reserve(x, z, s * 0.6)
      const n = Math.round(s * 2.6)
      for (let i = 0; i < n; i++) {
        const q = 1 - i / n
        box(x, ((i + 0.5) * s * 0.72) / n, z, s * q, (s * 0.72) / n, s * q, i % 2 ? '#f2cd84' : '#e6bb6c')
      }
      if (s > 4.5) k.pyr(x, s * 0.56, z, s * 0.24, s * 0.18, s * 0.24, '#fff0cc')
      k.at(x, 0, z + s / 2, 0, 1, () => box(0, 0.24, 0, 0.36, 0.48, 0.08, '#8a5f35'))
    }
    // Sphinx
    w.reserve(-5.6, 2.2, 1.5)
    const t = '#e2b566'
    k.soft(-5.9, 0.42, 2.2, 1.9, 0.66, 0.86, t)
    for (const a of [-0.28, 0.28]) k.soft(-4.8, 0.17, 2.2 + a, 1.1, 0.28, 0.26, t)
    k.soft(-5.1, 0.95, 2.2, 0.5, 0.9, 0.56, t)
    k.soft(-5.05, 1.36, 2.2, 0.52, 0.56, 0.5, '#ecc67c')
    k.soft(-5.2, 1.3, 2.2, 0.36, 0.74, 0.86, '#d3a04f')
    for (const a of [-0.12, 0.12]) box(-4.79, 1.42, 2.2 + a, 0.03, 0.07, 0.09, '#5e3d22')
    // Mosque and minarets of the old city
    w.reserve(9.6, -1.9, 2)
    k.palace(9.6, 0, -2, 3, 1.3, 1.7, '#efd3a0', { kiosks: 0, trim: c.white, niche: '#7c5a3a' })
    k.dome(9.6, 1.3, -2, 1.5, '#e8c88f')
    for (const a of [-1.3, 1.3]) k.minaret(9.6 + a, 0, -1.6, 3, '#f3dcb0', '#e0b873', 0.32)
    w.rows(
      { gap: 1.8, deep: 1.75, r: 0.84, within: (x, z) => x > 3.6 || (x < -3 && z > 4) },
      (x, y, z, max) => {
        k.cube(
          x,
          y,
          z,
          1.5,
          Math.min(max, 0.9 + rnd() * 1.4),
          1.35,
          pick(['#edc98f', '#e2b277', '#f5dcae', '#d9a869']),
          { wood: rnd() < 0.5 && '#7c4b36', domed: rnd() < 0.14 && '#f5dcae' },
        )
        if (rnd() < 0.3)
          for (let i = 0; i < 5; i++)
            box(
              x + (i - 2) * 0.2,
              y + 0.75,
              z + 0.95,
              0.2,
              0.05,
              0.6,
              i % 2 ? c.chalk : pick([c.red, '#3f7fc4']),
              0.3,
            )
      },
    )
    w.traffic(['camel'], ['camel'], ['taxi', c.chalk, c.deep], ['camel'], ['car', '#e2703a'])
    w.scatter(40, 0.42, (x, y, z) => k.palm(x, y, z, 1.6 + rnd() * 0.7, true), {
      within: (x, z) => band(x, z, 3.2, nile) > 0,
    })
    w.scatter(14, 0.6, (x, y, z) => k.park('camel', x, y, z, rnd() * 6), { within: (x) => x < 0, min: 1.1 })
    w.scatter(10, 0.65, (x, y, z) => k.stall(x, y, z), { within: (x) => x > 3, min: 1.2 })
    w.scatter(26, 0.34, (x, y, z) =>
      mix(rnd, [3, () => k.crowd(x, y, z, 3, 0.28)], [1, () => k.boulder(x, y, z, 0.35, '#d9ab62')]),
    )
    k.boat('dhow', 2.2, -1.4, c.wood, 1.4)
    k.boat('dhow', 1.2, 3.8, '#8a4b38', 1.3)
    k.boat('dhow', 1.8, 9.6, c.wood, -1.3)
    k.balloon(-1, 5.4, -10, '#e2703a', 0.8)
    k.balloon(-14, 6, -6, '#3f8b9b', 0.7)
  },
}

const bali = {
  light: 'day',
  base: water('#35bfc0', '#86e6d3', ['#b9f5e6', '#23a9ad', '#eafff4']),
  land: (x, z) => oval(x, z, 0, -1.4, 16.6, 11.4) * 1.3 + rough(x, z, 3.4) * 1.1,
  ground: '#f5e2ac',
  earth: '#a8794f',
  beach: '#fff3cf',
  layers: [
    [13.2, 8.3, 0.4, '#8fcf5b'],
    [10.9, 6.3, 0.8, '#79c04a'],
    [9.4, 5.2, 1.2, '#9bd964'],
    [6.9, 3.4, 1.6, '#74bb46'],
    [5.6, 2.5, 1.95, '#92d35c'],
  ].map(([rx, rz, y, top], i) => ({
    f: (x, z) => oval(x, z, 0.6, -1.7 - i * 0.12, rx, rz) + rough(x + i * 7, z, 2.6) * 0.45,
    y,
    top,
    side: '#8a6a3f',
    deep: 0.45,
  })),
  road: { color: '#b99a72', kerb: '#efe0b8', dash: '#fffbe6', bank: '#8a6a3f' },
  path: [
    [12.8, 5],
    [7, 7.2],
    [0, 7.6],
    [-7.4, 6.8],
    [-12.8, 3],
    [-13, -2.6],
    [-8.8, -7],
    [-1.6, -8.4],
    [5.8, -7.6],
    [10.4, -3.4],
    [8.2, 1.2],
    [2.6, 2.6],
    [-3.6, 2],
    [-6.4, -1.8],
  ],
  marks: [
    ['Water temple', 0.8, 6, -2],
    ['Rice terraces', -9.4, 1.8, 0],
    ['Split gate', 2.6, 3, 5.1],
    ['Warungs', 12.4, 1.4, 1.6],
  ],
  build(k, w) {
    const { box, rnd, pick } = k
    const thatch = '#5b4a42'
    const meru = (x, y, z, tiers, s) => {
      box(x, y + 0.2 * s, z, 1.7 * s, 0.4 * s, 1.7 * s, '#c96f4a')
      box(x, y + 0.7 * s, z, 0.9 * s, 0.7 * s, 0.9 * s, '#e0a04f')
      for (let i = 0; i < tiers; i++) {
        const q = 1 - i / (tiers + 2)
        k.pyr(x, y + (1 + i * 0.44) * s, z, 1.8 * q * s, 0.62 * s, 1.8 * q * s, thatch)
        box(x, y + (1 + i * 0.44) * s, z, 1.82 * q * s, 0.05 * s, 1.82 * q * s, c.gold)
      }
      k.cone(x, y + (1.25 + tiers * 0.44) * s, z, 0.1 * s, 0.4 * s, 0.1 * s, c.gold)
    }
    // Temple on a pond, at the heart of the terraces
    const top = w.height(0.8, -2)
    w.reserve(0.8, -2.2, 2.8)
    box(0.8, top + 0.03, -2.2, 4.6, 0.06, 2.8, '#7fd8df')
    for (let i = 0; i < 9; i++)
      k.disc(
        -1.2 + rnd() * 4,
        top + 0.08,
        -3.3 + rnd() * 2.2,
        0.26,
        0.03,
        0.26,
        pick(['#4f9d45', '#66b13b', '#ff9fc0']),
      )
    meru(0.8, top, -2.5, 6, 0.95)
    meru(-0.9, top, -2.2, 3, 0.62)
    meru(2.5, top, -2.2, 3, 0.62)
    // Candi bentar, the split gate
    const gy = w.height(2.6, 5.1)
    w.reserve(2.6, 5.1, 1)
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++)
        box(
          2.6 + s * (0.42 + (0.8 - i * 0.12) / 2),
          gy + 0.2 + i * 0.36,
          5.1,
          0.8 - i * 0.12,
          0.38,
          0.6 - i * 0.05,
          i % 2 ? '#d9825a' : '#b9603e',
        )
    // Rows of rice
    for (let z = 6; z > -10; z -= 0.42)
      for (let x = -14; x < 14; x += 0.62) {
        const q = w.height(x, z)
        if (q < 0.3 || rnd() < 0.22 || !w.clear(x, z, 0.26)) continue
        box(x, q + 0.08, z, 0.5, 0.17 + rnd() * 0.1, 0.12, pick(['#5fae3b', '#7cc748', '#a5dd5c', '#c9e87a']))
      }
    w.scatter(
      9,
      0.75,
      (x, y, z) => {
        k.house(x, y, z, 1.3, 0.75, { walls: '#e6c08a', roof: '#8a6a45' })
      },
      { min: 1.2 },
    )
    w.scatter(
      34,
      0.42,
      (x, y, z) =>
        mix(rnd, [4, () => k.palm(x, y, z, 1.6 + rnd() * 0.8)], [1, () => k.tree(x, y, z, 0.8, 'flame')]),
      { min: 2 },
    )
    w.scatter(
      16,
      0.5,
      (x, y, z) => {
        k.parasol(x, y, z, pick([c.gold, c.chalk, c.red]), 1.1)
        k.folk(x + 0.3, y, z + 0.2)
      },
      { within: (x, z) => w.height(x, z) < 0.3, min: 1 },
    )
    w.scatter(26, 0.32, (x, y, z) =>
      mix(
        rnd,
        [2, () => k.crowd(x, y, z, 2, 0.24)],
        [2, () => k.flowers(x, y, z, ['#ff9fc0', c.chalk, c.gold])],
        [
          1,
          () => {
            k.disc(x, y + 0.5, z, 0.06, 1, 0.06, c.wood)
            k.box(x + 0.16, y + 0.9, z, 0.3, 0.7, 0.02, pick([c.gold, c.chalk, c.red]))
          },
        ],
      ),
    )
    for (let j = 0; j < 14; j++)
      k.ball(
        -13 + j * 2,
        -0.58,
        10.6 - ((j - 6.5) / 6.5) ** 2 * 3 + 0.8,
        2.2,
        0.16,
        0.22,
        '#eafff8',
        0,
        (j - 6.5) * -0.05,
      )
    for (const [x, z] of [
      [-6, 11],
      [2, 11.6],
      [8, 10.4],
    ]) {
      k.ball(x, -0.44, z, 1.1, 0.1, 0.3, pick([c.gold, c.red, c.chalk]), 0, 0.4)
      k.folk(x, -0.42, z)
    }
    w.traffic(['jeep', '#36a781'], ['rickshaw', c.gold], ['car', c.chalk], ['jeep', '#e2703a'])
    k.boat('sail', 14.6, 8.4, c.gold)
    k.birds(0, 6, 0, 5)
  },
}

const rio = {
  light: 'bright',
  base: water('#2fa3cc', '#6fd3dc', ['#a9ecee', '#238fba', '#e4fff8']),
  land: (x, z) =>
    Math.max(
      Math.min(
        slab(x, z, -1.4, -1.8, 28.6, 19, 4) + rough(x, z, 3.2) * 1.1,
        -oval(x, z, 11.6, -4.4, 4.6, 5.2),
      ),
      oval(x, z, 11.8, -5.4, 2.6, 2.3),
    ),
  ground: '#86c667',
  earth: '#9a7350',
  beach: '#fff0c4',
  layers: [
    { f: (x, z) => z - 4.1 + Math.sin(x * 0.3) * 0.5, y: 0.02, top: '#ffe7ab', side: '#e0bd7c', deep: 0.05 },
    {
      f: (x, z) => oval(x, z, -2.6, -10.6, 9.4, 4) + rough(x, z, 2.4) * 0.6,
      y: 1.1,
      top: '#5fae57',
      side: '#6f7c5b',
      deep: 1.2,
    },
    {
      f: (x, z) => oval(x, z, -2.2, -11.2, 5.6, 2.9) + rough(x, z, 2) * 0.5,
      y: 2.5,
      top: '#4d9d4e',
      side: '#66755a',
      deep: 1.5,
    },
    { f: (x, z) => oval(x, z, -1.6, -11.2, 2.4, 1.9), y: 3.9, top: '#5aa957', side: '#6f7c66', deep: 1.5 },
  ],
  road: { color: '#8b8f96', kerb: '#ffffff', dash: '#ffe27a' },
  path: [
    [-13.4, 6.4],
    [-8, 5],
    [-2.4, 6.4],
    [3.2, 5.4],
    [8.4, 6],
    [10.6, 2.4],
    [6, 0.8],
    [0.8, 1.8],
    [-4.6, 1],
    [-9.8, 1.4],
    [-12.8, -2.4],
    [-9, -5],
    [-3.6, -4.2],
    [2, -4.6],
  ],
  marks: [
    ['Christ the Redeemer', -1.6, 7.6, -11],
    ['Sugarloaf', 11.8, 4.4, -5.4],
    ['Copacabana', -2, 0.8, 8.6],
    ['Favela', 6, 3.4, -7.6],
  ],
  build(k, w) {
    const { box, disc, rnd, pick } = k
    // Christ the Redeemer
    w.reserve(-1.6, -11, 1.6)
    const y = 3.9,
      st = '#fdf8ea'
    box(-1.6, y + 0.3, -11, 0.9, 0.6, 0.8, '#d6cdb8')
    k.taper(-1.6, y + 0.6, -11, 0.75, 1.7, 0.55, st)
    box(-1.6, y + 1.95, -11, 3, 0.3, 0.32, st)
    for (const s of [-1, 1]) {
      box(-1.6 + s * 1.1, y + 1.78, -11, 0.8, 0.3, 0.26, st)
      k.ball(-1.6 + s * 1.56, y + 1.96, -11, 0.24, 0.2, 0.2, st)
    }
    k.ball(-1.6, y + 2.46, -11, 0.4, 0.5, 0.4, st)
    // Sugarloaf and its cable car
    w.reserve(11.8, -5.4, 2)
    k.ball(11.9, 1.1, -5.6, 3.2, 5.6, 2.9, '#8f8271')
    k.ball(11.9, 2.6, -5.7, 2.4, 2.8, 2.3, '#a3947f')
    k.leaf(11.9, 3.7, -5.7, 1.6, 0.7, 1.5, '#5fae57')
    k.leaf(10.8, 0.2, -4.3, 1.9, 1.1, 1.4, '#5fae57')
    const cab = [
      [4.4, 2.5, -8.2],
      [11.6, 4.3, -5.6],
    ]
    for (let i = 0; i < 20; i++) {
      const t = (i + 0.5) / 20
      box(
        cab[0][0] + 7.2 * t,
        cab[0][1] + 1.8 * t - Math.sin(t * pi) * 0.5 + 0.26,
        cab[0][2] + 2.6 * t,
        0.42,
        0.03,
        0.03,
        c.deep,
        0,
        -0.346,
        0.24,
      )
    }
    const g = k.drive(
      'car',
      [
        [4.6, 2.3, -8.1],
        [11.2, 3.9, -5.7],
      ],
      0.7,
      0.2,
      c.red,
      c.chalk,
    )
    g.lane = 0
    // Favela: stacked, bright boxes
    w.reserve(6, -8, 2.6)
    for (let l = 0; l < 4; l++)
      for (let i = 0; i < 6 - l; i++) {
        const x = 6 + (i - (5 - l) / 2) * 0.84,
          z = -6.6 - l * 0.8,
          h = 0.8 + rnd() * 0.3
        box(x, (l * 0.7) / 2, z, 0.86, l * 0.7, 0.9, '#8a7a5b')
        box(
          x,
          l * 0.7 + h / 2,
          z,
          0.76,
          h,
          0.76,
          pick(['#ff7b5c', '#ffd23f', '#3fb0d2', '#7fd18a', '#ff9fc0', '#f5efe0', '#b98be0']),
        )
        box(x - 0.1, l * 0.7 + h * 0.5, z + 0.39, 0.2, 0.28, 0.03, c.deep)
        box(x, l * 0.7 + h + 0.03, z, 0.84, 0.07, 0.84, pick(['#c9c2b2', '#d2674a']))
      }
    // Copacabana's black and white wave promenade
    for (let i = 0; i < 74; i++) {
      const x = -13.6 + i * 0.35
      for (let j = 0; j < 2; j++)
        if (w.land(x, 8.2) > 0.4)
          box(
            x,
            0.05,
            8.05 + j * 0.42 + Math.sin(x * 2.2) * 0.13,
            0.37,
            0.03,
            0.2,
            j ? '#2f3440' : c.chalk,
            0,
            Math.cos(x * 2.2) * -0.35,
          )
    }
    w.rows(
      { gap: 1.8, deep: 1.8, r: 0.84, within: (x, z) => z < 4 && z > -8 },
      (x, yy, z, max) =>
        yy < 0.5 &&
        k.flats(
          x,
          yy,
          z,
          1.4,
          Math.min(max, 1.2 + rnd() * 2.2),
          1.3,
          pick(['#fff0d6', '#ffd9b0', '#bfe3df', '#ffc6b0', '#f7f3ea']),
        ),
    )
    w.scatter(
      20,
      0.55,
      (x, yy, z) => {
        k.parasol(x, yy, z, pick([c.red, c.gold, '#36a781', '#3fb0d2', '#e58bb0']))
        box(x + 0.32, yy + 0.05, z + 0.2, 0.3, 0.04, 0.7, pick(['#3fb0d2', '#ff9fc0', c.gold]))
        k.folk(x - 0.25, yy, z + 0.25)
      },
      { within: (x, z) => z > 4.4, min: 1 },
    )
    w.scatter(48, 0.44, (x, yy, z) =>
      yy > 0.5 ? k.tree(x, yy, z, 0.9 + rnd() * 0.4, 'dark') : k.palm(x, yy, z, 1.7 + rnd() * 0.6),
    )
    w.scatter(28, 0.32, (x, yy, z) => k.crowd(x, yy, z, 2, 0.26))
    w.traffic(['taxi'], ['car', '#3fb0d2'], ['tram', '#ffd23f'], ['taxi'], ['bus', '#36a781'])
    k.boat('sail', 13.4, 3, c.gold)
    k.boat('sail', 12, 9.4, c.red)
    k.boat('ferry', -8, 11, '#3f7fc4', 0, [[8, 11.4]])
    k.birds(4, 5, 0, 5)
  },
}

const reykjavik = {
  light: 'night',
  base: water('#34507f', '#4c6d9e', ['#7fa6cf', '#2b4470', '#c5e6f2']),
  land: (x, z) =>
    Math.min(
      slab(x, z, 0, -1.4, 30, 20, 5) + rough(x, z, 2.6) * 1.7,
      -oval(x, z, -1.6, 9.2, 2.6, 3),
      -oval(x, z, 14.6, 1.6, 3.4, 1.8),
    ),
  ground: '#dfe9f8',
  earth: '#55607f',
  beach: '#7d8aa8',
  patch: '#f7fbff',
  layers: [
    { f: (x, z) => -8 - z + rough(x, z, 2.4) * 1.1, y: 0.9, top: '#f4f8ff', side: '#7f8db0' },
    { f: (x, z) => oval(x, z, -12, -6.6, 2.6, 2.4), y: 0.5, top: '#f4f8ff', side: '#7f8db0' },
  ],
  road: {
    color: '#65708f',
    kerb: '#f4f8ff',
    dash: '#ffe27a',
    deck: '#9a7a66',
    rail: '#c9a78d',
    pier: '#6d5a58',
  },
  path: [
    [-12.6, 4.4],
    [-8.4, 7],
    [-4.4, 4.6],
    [-6.2, 0.4],
    [-11.2, -1.6],
    [-8.4, -5.6],
    [-2.4, -5.8],
    [-0.6, -1.4],
    [2, 3],
    [6.8, 5.8],
    [11.6, 5.4],
    [10.2, 1],
    [6, -1.6],
    [8.6, -5.6],
    [13, -4],
  ],
  marks: [
    ['Hallgrímskirkja', 3, 6.6, -8.8],
    ['Blue Lagoon', 3.6, 0.8, -2],
    ['Strokkur geyser', -8.8, 2.6, 2.6],
    ['Old harbour', -1.6, 0.6, 8.6],
  ],
  build(k, w) {
    const { box, disc, lit, bulb, rnd, pick } = k
    // Hallgrímskirkja: basalt columns stepping up to a spire
    w.reserve(3, -8.8, 2.4)
    const b = 0.9
    for (let i = -7; i <= 7; i++) {
      const h = 0.9 + 3.6 * Math.exp(-(i * i) / 9)
      box(3 + i * 0.27, b + h / 2, -8.6 - Math.abs(i) * 0.03, 0.24, h, 0.5, i % 2 ? '#e8e4ee' : '#d5d2e2')
    }
    box(3, b + 2.4, -8.8, 0.86, 4.8, 0.86, '#ece8f2')
    k.pyr(3, b + 4.8, -8.8, 0.9, 0.9, 0.9, '#d5d2e2')
    box(3, b + 0.9, -10, 1.8, 1.8, 2, '#d5d2e2')
    lit(3, b + 2.8, -8.35, 0.2, 1.3, 0.06, '#ffd97a')
    lit(3, b + 0.45, -8.32, 0.4, 0.8, 0.06, '#ffb65c')
    // Steaming blue pool
    w.reserve(3.6, -1.6, 1.9)
    disc(3.4, 0.02, -1.7, 3.6, 0.05, 2.8, '#8f9bbd')
    k.disc(3.4, 0.05, -1.7, 3.2, 0.05, 2.4, '#7fe3ee')
    for (let i = 0; i < 5; i++)
      k.ball(
        2.4 + i * 0.5,
        0.16,
        -1.7 + Math.sin(i * 2) * 0.6,
        0.2,
        0.2,
        0.2,
        pick(['#cf7f51', '#e6a97c', '#99502f']),
      )
    for (let i = 0; i < 12; i++)
      k.boulder(3.4 + Math.sin(i * 0.52) * 1.85, 0, -1.7 + Math.cos(i * 0.52) * 1.45, 0.3, '#4b5474')
    // Geyser
    w.reserve(-8.8, 2.8, 1.2)
    disc(-8.8, 0.03, 2.8, 1.9, 0.06, 1.7, '#a9b9d6')
    disc(-8.8, 0.07, 2.8, 1, 0.06, 0.9, '#7fd8ee')
    for (let i = 0; i < 9; i++)
      k.leaf(
        -8.8 + Math.sin(i * 2) * 0.05 * i,
        0.3 + i * 0.24,
        2.8,
        0.22 + i * 0.07,
        0.36,
        0.22 + i * 0.07,
        i > 5 ? '#ffffff' : '#c9f3ff',
      )
    w.rows({ gap: 1.8, deep: 1.85, r: 0.84 }, (x, y, z, max) => {
      const h = Math.min(max - 0.3, 0.9 + rnd() * 0.6)
      if (h < 0.6) return
      k.house(x, y, z, 1.4, h, {
        walls: pick(['#e2574c', '#f2b33d', '#4a90c2', '#5aa77f', '#f2efe6', '#e08ab0', '#7d6bb5']),
        roof: pick(['#f4f8ff', '#f4f8ff', '#5b6687']),
        chimney: true,
      })
    })
    // Aurora over the bay
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 110; i++) {
        const x = -17 + i * 0.31,
          a = i * 0.09 + r * 1.7
        lit(
          x,
          5.2 + r * 0.8 + Math.sin(a) * 0.5,
          -13.6 - r * 1.4 + Math.sin(a * 1.4) * 1.1,
          0.36,
          0.9 + 0.5 * Math.sin(a * 2.3),
          0.05,
          ['#6ff2b4', '#54d6c0', '#a78bf2'][r],
        )
      }
    w.traffic(['jeep', '#e2574c'], ['car', '#f2b33d'], ['jeep', '#4a90c2'], ['bus', '#f4f8ff'])
    w.kerbside(8, 1.65, (x, y, z) => k.lamp(x, y, z, '#39415f'))
    w.scatter(40, 0.45, (x, y, z) => k.pine(x, y, z, 0.75 + rnd() * 0.5, true))
    w.scatter(20, 0.45, (x, y, z) => k.boulder(x, y, z, 0.3 + rnd() * 0.5, '#5c6788'), { min: 0.4 })
    w.scatter(20, 0.32, (x, y, z) =>
      mix(
        rnd,
        [3, () => k.crowd(x, y, z, 2, 0.24)],
        [
          1,
          () => {
            k.ball(x, y + 0.2, z, 0.44, 0.42, 0.44, '#ffffff')
            k.ball(x, y + 0.52, z, 0.3, 0.3, 0.3, '#ffffff')
            k.cone(x, y + 0.52, z + 0.18, 0.06, 0.2, 0.06, '#ff8a3c', pi / 2)
          },
        ],
      ),
    )
    k.boat('row', -1.8, 8.6, c.red, 1.2)
    k.boat('ferry', -9, 11.2, '#f2b33d', 0.1)
    k.boat('sail', 6, 10.8, '#4a90c2')
    for (const [x, z] of [
      [10, 10.6],
      [14.6, 9],
      [-15.6, 9.4],
    ])
      k.rock(x, -0.4, z, 1.6, 1.2, 1.3, '#dff3ff')
  },
  weather: 'snow',
}

const santorini = {
  light: 'bright',
  base: water('#2475c4', '#54a9e0', ['#7fc4ee', '#1b64ad', '#cdeaff']),
  land: (x, z) =>
    Math.max(
      Math.min(
        slab(x, z, -0.6, -0.6, 29.4, 19.2, 7) + rough(x, z, 2.8) * 0.8,
        -oval(x, z, 4.6, 0.3, 14.4, 4.2),
      ),
      oval(x, z, -0.6, 0.4, 3.4, 2),
    ),
  ground: '#d9b48a',
  earth: '#8e4f3f',
  beach: '#6d5450',
  layers: [
    {
      f: (x, z) => Math.max(-5.9 - z, -10.4 - x, z - 8.8) + rough(x, z, 2.4) * 0.35,
      y: 0.55,
      top: '#e4c49b',
      side: '#a9654c',
      deep: 0.75,
    },
    {
      f: (x, z) => Math.max(-8.4 - z, -13.2 - x) + rough(x, z, 2.4) * 0.3,
      y: 1.25,
      top: '#ecd0a8',
      side: '#a9654c',
      deep: 0.85,
    },
  ],
  road: {
    color: '#efe5d4',
    kerb: '#ffffff',
    dash: '#4a90d2',
    deck: '#c79a6a',
    rail: '#ffffff',
    pier: '#8a5f45',
    bank: '#e9dcc6',
  },
  path: [
    [12.6, -6.8],
    [6.8, -7.2],
    [0.8, -6.6],
    [-5.4, -6.8],
    [-10.8, -4.2],
    [-12, 1],
    [-9.6, 5.6],
    [-4, 7.2],
    [2.4, 6.6],
    [8.4, 7],
    [12.2, 5.2],
    [7.4, 2.8],
    [2.8, 1.6],
    [-0.6, 0.4],
  ],
  marks: [
    ['Oia', -4, 4.4, -9.2],
    ['The Caldera', 7, 0.3, -1.6],
    ['Windmills', 9.6, 3.6, -9.2],
    ['Nea Kameni', -0.6, 1.2, 0.4],
  ],
  build(k, w) {
    const { box, half, disc, rnd, pick } = k
    const blue = '#2f7fd6'
    const cell = (x, y, z, s = 1, domed) => {
      const h = (0.8 + rnd() * 0.5) * s
      k.soft(x, y + h / 2, z, 1.25 * s, h, 1.15 * s, '#fffdf8')
      box(
        x - 0.2 * s,
        y + h * 0.4,
        z + 0.58 * s,
        0.26 * s,
        h * 0.62,
        0.05,
        pick([blue, '#5fa8e6', '#e07a5f']),
      )
      box(x + 0.28 * s, y + h * 0.56, z + 0.58 * s, 0.2 * s, 0.22 * s, 0.05, blue)
      if (domed) {
        disc(x, y + h + 0.06 * s, z, 0.98 * s, 0.14 * s, 0.98 * s, '#fffdf8')
        half(x, y + h + 0.1 * s, z, 0.94 * s, 0.52 * s, 0.94 * s, blue)
        box(x, y + h + 0.76 * s, z, 0.04, 0.3 * s, 0.04, '#fffdf8')
        box(x, y + h + 0.8 * s, z, 0.17 * s, 0.04, 0.04, '#fffdf8')
      } else if (rnd() < 0.5)
        k.at(x, y + h - 0.02, z, 0, 1, () => k.arch(0, 0, 0, 1.1 * s, 0.4 * s, 1.1 * s, '#fffdf8'))
      if (rnd() < 0.4) k.bush(x + 0.55 * s, y, z + 0.66 * s, 0.4, '#d6459a')
    }
    // Oia tumbling down the rim
    w.reserve(-4, -9.4, 3)
    for (let l = 0; l < 3; l++)
      for (let i = 0; i < 6 - l; i++)
        cell(-4 + (i - (5 - l) / 2) * 1.12, 1.25 + l * 0.72 - 0.35, -8.7 - l * 0.72, 0.95, (i + l) % 3 === 1)
    box(-4, 4, -10.6, 1, 1.2, 0.3, '#fffdf8')
    k.arch(-4, 3.7, -10.6, 0.5, 0.8, 0.36, '#6db4ea')
    // Windmills
    for (const [x, z] of [
      [8.6, -9.2],
      [11.2, -9],
    ]) {
      w.reserve(x, z, 0.9)
      const y = w.height(x, z)
      disc(x, y + 0.75, z, 1.1, 1.5, 1.1, '#fffdf8')
      k.cone(x, y + 1.85, z, 1.25, 0.75, 1.25, '#b98a5b')
      for (let i = 0; i < 8; i++) box(x, y + 1.6, z + 0.68, 0.06, 2.1, 0.04, c.wood, 0, 0, (i * pi) / 8)
      for (let i = 0; i < 8; i++)
        box(
          x + Math.sin((i * pi) / 4) * 0.72,
          y + 1.6 + Math.cos((i * pi) / 4) * 0.72,
          z + 0.7,
          0.26,
          0.5,
          0.02,
          '#fffdf8',
          0,
          0,
          (-i * pi) / 4,
        )
    }
    for (let i = 0; i < 12; i++)
      k.boulder(-0.6 + (rnd() - 0.5) * 5.4, 0, 0.4 + (rnd() - 0.5) * 2.6, 0.3 + rnd() * 0.3, '#4e4148')
    w.rows(
      { gap: 1.5, deep: 1.45, r: 0.74, within: (x, z) => Math.hypot(x + 0.6, z - 0.4) > 4 },
      (x, y, z) => rnd() < 0.86 && cell(x, y, z, 1, rnd() < 0.3),
    )
    w.scatter(
      20,
      0.42,
      (x, y, z) =>
        mix(
          rnd,
          [2, () => k.cypress(x, y, z, 1.3)],
          [2, () => k.tree(x, y, z, 0.7, 'olive')],
          [2, () => k.bush(x, y, z, 0.8, '#d6459a')],
        ),
      { min: 1.2 },
    )
    w.scatter(26, 0.32, (x, y, z) =>
      mix(
        rnd,
        [3, () => k.crowd(x, y, z, 2, 0.24)],
        [1, () => k.parasol(x, y, z, blue, 0.8)],
        [1, () => k.flowers(x, y, z, ['#d6459a', '#ff8fc4', c.chalk])],
      ),
    )
    w.traffic(['cow'], ['car', c.chalk], ['cow'])
    k.boat('ferry', 6.6, -2, '#fffdf8', 0.2)
    k.boat('sail', 11.4, 0.2, c.chalk)
    k.boat('sail', -5.2, -2.4, blue)
    k.boat('row', 3.6, 3.6, c.red, 0.5)
    k.boat('sail', 9, 10.8, c.chalk)
    k.boat('ferry', -9, 10.8, '#fffdf8', 0, [[4, 11]])
    k.birds(2, 5, 0, 6)
  },
}

const dubai = {
  light: 'gold',
  base: water('#3fbecb', '#8fe5de', ['#bff5ec', '#2dadbb', '#fff0cd']),
  land(x, z) {
    let palm = Math.max(
      band(x, z, 0.75, [
        [-1.6, 1],
        [-1.6, 10.4],
      ]),
      oval(x, z, -1.6, 10.6, 1.3, 1),
    )
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1])
        palm = Math.max(
          palm,
          band(x, z, 0.38, [
            [-1.6, 5 + i * 1.5],
            [-1.6 + s * (4.4 - i * 0.45), 3.9 + i * 1.7],
          ]),
        )
    const main = Math.min(slab(x, z, 0, -2, 31, 19.6, 3), -slab(x, z, -1.6, 8.4, 12.6, 11.6, 2.4))
    return Math.max(main, palm)
  },
  ground: '#f6dba2',
  earth: '#cf9f68',
  beach: '#fff2cc',
  patch: '#efcf8f',
  straight: true,
  road: { color: '#7b7e88', kerb: '#fff4d8', dash: '#ffffff', edge: '#ffe08a', width: 2.1 },
  path: [
    [-12.8, 6.6],
    [-12.8, 1],
    [-9.4, 1],
    [-9.4, -5.6],
    [-4.4, -5.6],
    [-4.4, -0.4],
    [1, -0.4],
    [1, -5.6],
    [6.4, -5.6],
    [6.4, 0.6],
    [12.6, 0.6],
    [12.6, 6],
  ],
  marks: [
    ['Burj Khalifa', 3.7, 10.4, -8.8],
    ['Palm Jumeirah', -1.6, 0.8, 8.4],
    ['Burj Al Arab', 8.6, 5.6, 4.4],
    ['Museum of the Future', -1.7, 3, -3.4],
  ],
  build(k, w) {
    const { box, disc, rnd, pick } = k
    // Burj Khalifa: three wings that step back as they climb
    w.reserve(3.7, -8.8, 1.9)
    const skin = '#c9dbe6'
    for (let i = 0; i < 9; i++) {
      const h = 1.0,
        y = i * 0.95,
        r = 1.15 * (1 - i / 10.5)
      disc(3.7, y + h / 2, -8.8, r * 1.1, h, r * 1.1, skin)
      for (let j = 0; j < 3; j++)
        if (i < 7 - j) {
          const a = j * 2.094 + 0.4
          k.box(
            3.7 + Math.sin(a) * r * 0.6,
            y + h / 2,
            -8.8 + Math.cos(a) * r * 0.6,
            r * 0.62,
            h,
            r * 1.1,
            j % 2 ? '#b4cbd9' : '#dbe9f0',
            0,
            a,
          )
          k.box(
            3.7 + Math.sin(a) * r * 0.6,
            y + h,
            -8.8 + Math.cos(a) * r * 0.6,
            r * 0.7,
            0.06,
            r * 1.2,
            c.chalk,
            0,
            a,
          )
        }
    }
    k.cone(3.7, 9.4, -8.8, 0.26, 1.9, 0.26, '#eef6fa')
    disc(3.7, 0.04, -6.9, 2.6, 0.05, 1, '#7fe0ea')
    // Burj Al Arab, the sail
    w.reserve(8.6, 4.2, 1.6)
    for (let i = 0; i < 12; i++) {
      const t = i / 11,
        r = Math.cos(t * 1.3) * 1.5
      box(8.6 - 0.75 + r / 2, 0.2 + i * 0.36, 4, r, 0.34, 0.9 * (1 - t * 0.5), i % 2 ? '#f7fbff' : '#8fcfe6')
    }
    box(7.8, 2.6, 4, 0.12, 5.2, 0.12, c.chalk)
    disc(8.7, 3.7, 4.2, 0.8, 0.08, 0.8, '#36a781')
    // Museum of the Future: a silver ring
    w.reserve(-1.7, -3.2, 1.6)
    k.soft(-1.7, 0.2, -3.2, 2.6, 0.5, 1.6, '#7fbf6a')
    k.ring(-1.7, 1.45, -3.2, 2.3, 2.2, 5, '#d9e2ea')
    for (let i = 0; i < 11; i++)
      box(
        -1.7 + Math.sin(i * 0.57) * 1,
        1.45 + Math.cos(i * 0.57) * 0.95,
        -2.82,
        0.3,
        0.06,
        0.04,
        '#6b7f92',
        0,
        0,
        i,
      )
    // Villas on every frond
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1])
        for (let j = 1; j < 6; j++) {
          const t = j / 5.6,
            x = -1.6 + s * (4.4 - i * 0.45) * t,
            z = 5 + i * 1.5 + (-1.1 + i * 0.2) * t
          if (w.land(x, z) > 0.12) {
            box(x, 0.17, z, 0.36, 0.32, 0.34, pick([c.chalk, '#ffe3b8', '#ffd0a6']))
            k.pyr(x, 0.32, z, 0.44, 0.2, 0.42, c.tile)
          }
        }
    k.palace(-1.6, 0, 10.6, 1.7, 0.7, 0.6, '#ffc9a0', { kiosks: 1 })
    w.reserve(-1.6, 7, 4.4)
    w.rows({ gap: 1.95, deep: 1.95, r: 0.88, within: (x, z) => z < 2 || Math.abs(x) > 8 }, (x, y, z, max) => {
      const h = Math.min(max, 1.5 + rnd() * (z < -6 ? 4.4 : 2.6))
      mix(
        rnd,
        [
          5,
          () => {
            k.glassTower(
              x,
              y,
              z,
              1.4,
              h,
              1.35,
              pick(['#4f9fb5', '#5f87b0', '#6fb3b8', '#c29a5a']),
              c.chalk,
              false,
            )
            if (rnd() < 0.5) k.pyr(x, y + h, z, 1.4, 0.9, 1.35, pick([c.chalk, '#8fcfe6']))
            else disc(x, y + h + 0.5, z, 0.08, 1.1, 0.08, c.chalk)
          },
        ],
        [1, () => k.cube(x, y, z, 1.5, Math.min(1.1, max), 1.4, '#f5dcae', { domed: '#ffe9c4' })],
      )
    })
    w.traffic(
      ['car', c.gold],
      ['car', c.chalk],
      ['taxi', '#f2e6c8', c.red],
      ['car', '#2b3244'],
      ['car', c.red],
    )
    w.scatter(46, 0.4, (x, y, z) => k.palm(x, y, z, 1.4 + rnd() * 0.6, true), {
      min: 1.6,
      within: (x, z) => z < 3.4 || Math.abs(x) > 8,
    })
    w.scatter(20, 0.32, (x, y, z) => k.crowd(x, y, z, 2, 0.26))
    w.scatter(5, 0.6, (x, y, z) => k.park('camel', x, y, z, rnd() * 6), { min: 1.1 })
    k.boat('dhow', -7.4, 9.6, c.wood, 0.3)
    k.boat('dhow', 4.8, 9.8, '#8a4b38', -0.3)
    k.boat('sail', 6, 11.8, c.chalk)
    k.boat('ferry', -14, 10.6, c.chalk, 0, [[-7, 11.8]])
    k.balloon(-13, 5, -9, c.gold, 0.7)
  },
}

const sydney = {
  light: 'day',
  base: water('#3a86cf', '#6fb8e6', ['#a5d8f4', '#2d74ba', '#dcf4ff']),
  land: (x, z) =>
    Math.max(
      Math.min(
        slab(x, z, 0, -1.6, 30.8, 19.8, 4) + rough(x, z, 3) * 0.9,
        -oval(x, z, -0.6, -1.4, 4.4, 5.4),
        -band(x, z, 1.6, [
          [-0.6, -14],
          [-0.6, -4],
        ]),
        -oval(x, z, 9.6, 1.4, 1.9, 2.5),
      ),
      oval(x, z, -0.8, 2, 2.3, 2.9),
    ),
  ground: '#93cc74',
  earth: '#c08e63',
  beach: '#ffe9b8',
  patch: '#83bf64',
  road: { color: '#6f7780', kerb: '#e9e2cf', deck: '#c9c0ae', pier: '#a89c86' },
  path: [
    [-13, -6.6],
    [-8.6, -7.4],
    [-5.8, -3.6],
    [-9.2, -0.4],
    [-13, 2.4],
    [-10.6, 6.4],
    [-5, 5.8],
    [0, 7],
    [5, 5.4],
    [5.8, 0.6],
    [5, -4.4],
    [8.4, -7.4],
    [12.6, -5.2],
    [12.8, 1.2],
    [10.6, 6],
  ],
  marks: [
    ['Opera House', -0.8, 3.7, 2],
    ['Harbour Bridge', -0.6, 5.2, -9.2],
    ['Bondi Beach', 11.6, 1, 7.8],
    ['Luna Park', -9.4, 3.8, -3.8],
  ],
  build(k, w) {
    const { box, disc, rnd, pick } = k
    // Opera House
    w.reserve(-0.8, 2, 2.4)
    box(-0.8, 0.2, 2, 3.5, 0.4, 4.2, '#dcae8c')
    for (let i = 0; i < 4; i++) box(-0.8, 0.36 - i * 0.09, 4.2 + i * 0.14, 3.1, 0.08, 0.16, '#e9c3a3')
    for (const [x, s] of [
      [-1.6, 1],
      [0.2, 0.84],
    ]) {
      for (const [z, q, yaw] of [
        [1.3, 1.25, pi],
        [0.2, 1, pi],
        [2.9, 0.85, 0],
      ])
        k.at(x, 0.4, z, yaw, 1, () => {
          k.shell(0, 0, 0, 1.6 * q * s, 2.1 * q * s, 1.7 * q * s, '#fffefa')
          k.shell(0, 0, 0.06, 1.42 * q * s, 1.85 * q * s, 1.62 * q * s, '#5d86a0')
        })
    }
    // Harbour Bridge
    const st = '#7f8c98',
      Z = -9.2
    w.reserve(-4.8, Z, 1.3)
    w.reserve(3.6, Z, 1.3)
    box(-0.6, 1.1, Z, 13, 0.2, 1.7, '#636e79')
    for (const s of [-0.85, 0.85])
      for (let i = 0; i < 26; i++) {
        const at = (t) => [-4.6 + 8 * t, 0.7 + Math.sin(t * pi) * 3.3, 1 + Math.sin(t * pi) * 3.6 + 0.4]
        const [x, a, b] = at(i / 26),
          [x2, a2, b2] = at((i + 1) / 26)
        box(
          (x + x2) / 2,
          (a + a2) / 2,
          Z + s,
          Math.hypot(x2 - x, a2 - a) + 0.04,
          0.14,
          0.13,
          st,
          0,
          0,
          Math.atan2(a2 - a, x2 - x),
        )
        box(
          (x + x2) / 2,
          (b + b2) / 2,
          Z + s,
          Math.hypot(x2 - x, b2 - b) + 0.04,
          0.12,
          0.12,
          st,
          0,
          0,
          Math.atan2(b2 - b, x2 - x),
        )
        box(x, (a + b) / 2, Z + s, 0.05, b - a, 0.06, st)
        if (a > 1.2) box(x, (a + 1.1) / 2, Z + s, 0.04, a - 1.1, 0.04, st)
      }
    for (const x of [-4.8, 3.6])
      for (const s of [-1.15, 1.15]) {
        k.taper(x, -0.3, Z + s, 0.9, 3, 0.7, '#e3d2b3')
        box(x, 2.7, Z + s, 0.66, 0.14, 0.54, c.white)
      }
    k.drive(
      'bus',
      [
        [-6, 1.2, Z],
        [5, 1.2, Z],
      ],
      1.2,
      0.1,
      '#ffd23f',
    )
    k.drive(
      'car',
      [
        [-6, 1.2, Z],
        [5, 1.2, Z],
      ],
      1.7,
      0.6,
      c.red,
    )
    // Luna Park wheel
    w.reserve(-9.4, -3.9, 1.3)
    k.at(-9.4, 0, -3.9, 0.3, 1, () => {
      k.hoop(0, 1.8, 0, 2.9, 2.9, 2.9, c.red)
      for (let i = 0; i < 10; i++) {
        const a = (i * pi) / 5
        k.ball(
          Math.sin(a) * 1.42,
          1.8 + Math.cos(a) * 1.42,
          0,
          0.3,
          0.3,
          0.3,
          [c.gold, '#3fb0d2', c.red, '#b98be0', '#36a781'][i % 5],
        )
        if (i < 5) box(0, 1.8, 0, 0.03, 2.8, 0.03, c.chalk, 0, 0, a)
      }
      for (const a of [-0.35, 0.35]) box(a * 1.5, 0.9, -0.14, 0.1, 1.9, 0.1, c.chalk, 0, 0, a * 0.8)
    })
    w.rows({ gap: 1.85, deep: 1.85, r: 0.86 }, (x, y, z, max) => {
      const city = x > 2.6 && z < 0
      const h = Math.min(max - (city ? 0 : 0.3), city ? 1.8 + rnd() * 3.4 : 0.9 + rnd() * 0.5)
      if (h < 0.6) return k.bush(x, y, z, 0.8)
      if (city)
        return h > 2
          ? k.glassTower(x, y, z, 1.4, h, 1.35, pick(['#4d84a8', '#5f9fb0', '#8296b8']))
          : k.flats(x, y, z, 1.45, h, 1.35, pick(['#f3e3c4', '#e8c4a0']))
      k.house(x, y, z, 1.5, h, {
        walls: pick([c.chalk, '#ffe3b8', '#bfe0e6', '#f3b79a']),
        roof: pick([c.tile, '#7d8893', '#c4583a']),
        cafe: rnd() < 0.3,
      })
    })
    w.traffic(
      ['car', '#3fb0d2'],
      ['bus', '#3f7fc4'],
      ['taxi', c.chalk, c.gold],
      ['jeep', '#e2a13c'],
      ['car', c.red],
    )
    w.scatter(50, 0.45, (x, y, z) =>
      mix(
        rnd,
        [4, () => k.tree(x, y, z, 0.8 + rnd() * 0.3)],
        [2, () => k.tree(x, y, z, 0.8, 'olive')],
        [
          2,
          () => {
            // Jacaranda
            k.disc(x, y + 0.4, z, 0.14, 0.9, 0.14, c.bark)
            for (const [a, b, q] of [
              [0, 1.1, 1.1],
              [0.25, 1.4, 0.9],
              [-0.25, 1.45, 0.85],
            ])
              k.leaf(x + a, y + b, z, q, q * 0.85, q, pick(['#9a7be0', '#b59af0', '#8465cf']))
          },
        ],
      ),
    )
    w.scatter(
      9,
      0.5,
      (x, y, z) => {
        k.parasol(x, y, z, pick([c.gold, c.red, '#3fb0d2']))
        k.folk(x + 0.3, y, z + 0.2)
      },
      { within: (x, z) => z > 6.6 || x > 13, min: 1 },
    )
    w.scatter(26, 0.32, (x, y, z) =>
      mix(
        rnd,
        [3, () => k.crowd(x, y, z, 2, 0.26)],
        [
          1,
          () => {
            // A kangaroo, naturally
            k.ball(x, y + 0.28, z, 0.24, 0.44, 0.26, '#b98556')
            k.ball(x + 0.1, y + 0.58, z, 0.16, 0.18, 0.14, '#c9966a')
            for (const s of [-0.04, 0.04]) k.box(x + 0.08, y + 0.72, z + s, 0.03, 0.14, 0.03, '#b98556')
            k.box(x - 0.2, y + 0.1, z, 0.34, 0.07, 0.07, '#b98556', 0, 0, -0.4)
          },
        ],
      ),
    )
    k.boat('ferry', -2.6, -4.4, '#36a781', 0.4)
    k.boat('sail', 1.6, -3, c.chalk)
    k.boat('sail', -3.4, -1, c.red)
    k.boat('sail', 9.7, 1.4, c.gold)
    k.boat('sail', -6, 11, c.chalk)
    k.boat('ferry', 2, 11.2, '#ffd23f', 0, [[13, 11]])
    k.birds(-1, 5, 0, 6)
  },
}
export default [
  tokyo,
  paris,
  newYork,
  london,
  istanbul,
  cairo,
  bali,
  rio,
  reykjavik,
  santorini,
  dubai,
  sydney,
]
