// The model railway catalogue: buildings, trees, vehicles and people shared by every city.
import { maker, place, swarm } from './kit.js'

const pi = Math.PI
export const c = {
  white: '#fff5df',
  chalk: '#fffffa',
  glass: '#33748c',
  deep: '#29485f',
  red: '#ea5442',
  gold: '#ffb324',
  wood: '#a56b43',
  bark: '#7f5138',
  tile: '#d8623c',
  steel: '#b8c0c6',
}
const greens = {
  green: [
    ['#277653', '#44a552', '#7bc743'],
    ['#337b56', '#7ab934', '#b3d639'],
    ['#146d65', '#229779', '#61c370'],
  ],
  dark: [['#1b5b4a', '#2b7a52', '#4b9a56']],
  pink: [['#da5384', '#f78098', '#ffadba']],
  sakura: [['#ee8fb4', '#ffb3cd', '#ffd7e4']],
  autumn: [
    ['#b84d2d', '#e27c32', '#f3b13f'],
    ['#a93f38', '#d95f3b', '#f09a45'],
  ],
  flame: [['#a52f2a', '#e2482f', '#ff7a3c']],
  olive: [['#5f7a4c', '#85995c', '#a9b878']],
}
const shirts = [
  '#ea5442',
  '#ffb324',
  '#36a781',
  '#447cbd',
  '#b16cce',
  '#fff4dd',
  '#e58bb0',
  '#34b4ab',
  '#f99356',
]
const skins = ['#783821', '#99502f', '#b56840', '#cf7f51', '#e6a97c']

export function toolkit(m, { rnd, pick, night, group, moving }) {
  const {
    box,
    soft,
    ball,
    disc,
    leaf,
    rock,
    cone,
    ring,
    half,
    onion,
    taper,
    slope,
    pyr,
    gab,
    arch,
    ogive,
    lit,
    bulb,
    at,
  } = m
  const range = (a, b) => a + rnd() * (b - a)
  // A straight bar between two exact points, so struts and cables always meet at their ends.
  function bar([x1, y1, z1], [x2, y2, z2], thick, tone, target = m) {
    const flat = Math.hypot(x2 - x1, z2 - z1)
    target.box(
      (x1 + x2) / 2,
      (y1 + y2) / 2,
      (z1 + z2) / 2,
      Math.hypot(flat, y2 - y1) + thick * 0.4,
      thick,
      thick,
      tone,
      0,
      Math.atan2(z1 - z2, x2 - x1),
      Math.atan2(y2 - y1, flat),
    )
  }
  // A line of bars through a list of points
  const wire = (points, thick, tone, target) =>
    points.slice(1).forEach((p, i) => bar(points[i], p, thick, tone, target))
  // A square lattice tower. levels lists [height, half width, leg thickness] from the ground up.
  function pylon(x, z, levels, tone, braceTone = tone) {
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
    const at = ([y, half], c) => [x + corners[c % 4][0] * half, y, z + corners[c % 4][1] * half]
    levels.forEach((level, i) => {
      const next = levels[i + 1]
      for (let c = 0; c < 4; c++) {
        if (i) bar(at(level, c), at(level, c + 1), 0.06, braceTone)
        if (!next) continue
        bar(at(level, c), at(next, c), level[2], tone)
        // Leave the foot of the tower open so it reads as an arch
        if (!i) continue
        bar(at(level, c), at(next, c + 1), 0.05, braceTone)
        bar(at(level, c + 1), at(next, c), 0.05, braceTone)
      }
    })
  }
  // Something that turns about its own axis, such as a big wheel. fn draws it around the origin.
  function turning(x, y, z, yaw, speed, fn) {
    const k = maker()
    fn(k)
    const g = place(k.assemble(), x, y, z)
    g.rotation.order = 'YXZ'
    g.rotation.y = yaw
    group.add(g)
    moving.push((t) => (g.rotation.z = -t * speed))
  }
  function herd(kind, tones, path, shines) {
    const s = swarm(kind, tones, path, shines)
    group.add(s.mesh)
    moving.push(s.update)
  }
  // Soft puffs that rise, grow and thin out
  function smoke(
    x,
    y,
    z,
    { tone = '#fffaf2', size = 0.34, rise = 1.7, n = 5, speed = 0.22, drift = 0.5 } = {},
  ) {
    const phase = rnd()
    herd('ball', Array(n).fill(tone), (i, t) => {
      const f = (t * speed + i / n + phase) % 1,
        s = size * Math.sin(Math.PI * Math.min(1, f * 0.9 + 0.08))
      return [x + f * drift + Math.sin(f * 6 + i) * 0.06, y + f * rise, z, s * (0.7 + f)]
    })
  }
  // Fish or dolphins that leap out of the water and slip back in
  function leap(spots, tone = '#5f7f95', size = 0.5) {
    herd(
      'soft',
      spots.map(() => tone),
      (i, t) => {
        const [x, z, dir = 1] = spots[i],
          f = (t * 0.23 + i * 0.37) % 1,
          a = f * 5
        if (a > 1) return [x, -3, z, 0.01]
        return [
          x + dir * (a - 0.5) * 1.5 * size * 2,
          -0.85 + Math.sin(a * pi) * 1.5 * size,
          z,
          size * 1.3,
          size * 0.42,
          size * 0.36,
          dir > 0 ? 0 : pi,
          Math.cos(a * pi) * 0.9,
        ]
      },
    )
  }
  // --- plants ---
  function tree(x, y, z, h = 1, kind = 'green') {
    const [a, b, d] = pick(greens[kind] || greens.green),
      s = 1 + (rnd() - 0.5) * 0.25
    disc(x, y + h * 0.5, z, 0.17 * h, 1.05 * h, 0.17 * h, c.bark)
    leaf(x, y + h, z, 1.3 * h * s, 1.15 * h, 1.22 * h, a, 0, rnd() * 6)
    leaf(x + 0.21 * h, y + 1.34 * h, z + 0.1 * h, 1.2 * h, 1.1 * h * s, 1.24 * h, b, 0, rnd() * 6)
    leaf(x - 0.2 * h, y + h * 1.56, z, 1.08 * h, 0.95 * h, 1.1 * h, d, 0, rnd() * 6)
  }
  function pine(x, y, z, h = 1, snow = false) {
    const tones = snow ? ['#2d6a63', '#4e8d83', '#f4fbff'] : ['#207860', '#329051', '#64b73a']
    disc(x, y + 0.3 * h, z, 0.17 * h, 0.7 * h, 0.17 * h, c.bark)
    tones.forEach((t, j) =>
      cone(x, y + h * (0.86 + 0.42 * j), z, h * (1.12 - j * 0.23), 1.2 * h, h * (1.12 - j * 0.23), t),
    )
  }
  function cypress(x, y, z, h = 1.6) {
    disc(x, y + 0.15, z, 0.12, 0.3, 0.12, c.bark)
    leaf(x, y + h * 0.55, z, 0.46, h * 1.1, 0.46, '#2f6b4f')
    leaf(x, y + h * 0.75, z + 0.03, 0.32, h * 0.8, 0.32, '#4b8a57')
  }
  function palm(x, y, z, h = 2, date = false) {
    const bend = range(-0.35, 0.35)
    for (let i = 0; i < 6; i++)
      disc(
        x + bend * (i / 6) ** 2,
        y + (h * (i + 0.5)) / 6,
        z,
        0.18 - i * 0.012,
        h / 6 + 0.02,
        0.18 - i * 0.012,
        i % 2 ? '#b67a4c' : '#9d6444',
      )
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        f = i % 2
      leaf(
        x + bend + Math.sin(a) * 0.52,
        y + h + 0.16 * f,
        z + Math.cos(a) * 0.52,
        0.4,
        0.15,
        1.5,
        date ? (f ? '#8fae4a' : '#5b8a47') : f ? '#71bf33' : '#168452',
        f ? -0.37 : 0.29,
        a,
      )
    }
    for (let i = 0; i < 3; i++)
      ball(x + bend + (i - 1) * 0.12, y + h - 0.15, z + 0.1, 0.17, 0.2, 0.17, date ? '#c98a2b' : '#be7435')
  }
  function bush(x, y, z, s = 0.6, tone = '#5caa41') {
    leaf(x, y + 0.24 * s, z, s, 0.75 * s, s * 0.9, tone, 0, rnd() * 6)
  }
  function flowers(x, y, z, tones = [c.gold, c.red, c.chalk, '#fe72ad']) {
    for (let i = 0; i < 5; i++)
      leaf(x + range(-0.4, 0.4), y + 0.09, z + range(-0.4, 0.4), 0.15, 0.22, 0.15, pick(tones))
  }
  function boulder(x, y, z, s = 1, tone = '#c9875c') {
    rock(x, y + 0.3 * s, z, 1.1 * s, 0.95 * s, s, tone, rnd(), rnd() * 6)
    if (s > 0.6)
      rock(x + 0.45 * s, y + 0.2 * s, z + 0.3 * s, 0.6 * s, 0.55 * s, 0.6 * s, tone, rnd(), rnd() * 6)
  }
  // --- people and street furniture ---
  function folk(x, y, z, shirt = pick(shirts)) {
    disc(x, y + 0.17, z, 0.17, 0.34, 0.15, shirt)
    ball(x, y + 0.43, z, 0.2, 0.2, 0.2, pick(skins))
    ball(x, y + 0.48, z - 0.03, 0.21, 0.16, 0.2, '#2b2031')
  }
  function crowd(x, y, z, n = 4, spread = 0.8) {
    for (let i = 0; i < n; i++) folk(x + range(-spread, spread), y, z + range(-spread, spread))
  }
  function lamp(x, y, z, tone = c.deep) {
    disc(x, y + 0.6, z, 0.06, 1.2, 0.06, tone)
    ;(night ? bulb : ball)(x, y + 1.25, z, 0.24, 0.28, 0.24, '#ffe9a0')
  }
  function bench(x, y, z, yaw = 0) {
    at(x, y, z, yaw, 1, () => {
      box(0, 0.17, 0, 0.7, 0.06, 0.24, c.wood)
      box(0, 0.33, -0.11, 0.7, 0.2, 0.05, c.wood)
      for (const k of [-1, 1]) box(k * 0.27, 0.08, 0, 0.05, 0.16, 0.2, c.deep)
    })
  }
  function parasol(x, y, z, tone = c.red, h = 0.9) {
    disc(x, y + h / 2, z, 0.05, h, 0.05, c.wood)
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4
      leaf(
        x + Math.sin(a) * 0.24,
        y + h,
        z + Math.cos(a) * 0.24,
        0.34,
        0.12,
        0.5,
        i % 2 ? c.chalk : tone,
        0.35,
        a,
      )
    }
  }
  function stall(x, y, z, tone = pick([c.red, '#36a781', '#447cbd', c.gold]), yaw = 0) {
    at(x, y, z, yaw, 1, () => {
      box(0, 0.24, 0, 1, 0.42, 0.5, c.wood)
      for (let i = 0; i < 5; i++)
        ball(-0.36 + i * 0.18, 0.5, 0.06, 0.17, 0.15, 0.17, pick(['#f99356', '#ea5442', '#8fc33c', c.gold]))
      for (const k of [-1, 1]) box(k * 0.48, 0.6, -0.2, 0.05, 1.2, 0.05, c.bark)
      for (let i = 0; i < 6; i++) box(-0.5 + i * 0.2, 1.13, 0.08, 0.2, 0.05, 0.8, i % 2 ? c.chalk : tone, 0.3)
    })
  }
  function flag(x, y, z, h, tones) {
    disc(x, y + h / 2, z, 0.05, h, 0.05, c.chalk)
    tones.forEach((t, i) => box(x + 0.32, y + h - 0.1 - i * 0.14, z, 0.6, 0.14, 0.03, t))
  }
  function bunting(x1, y1, z1, x2, y2, z2, tones, n = 12) {
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        sag = Math.sin(t * pi) * 0.45
      box(
        x1 + (x2 - x1) * t,
        y1 + (y2 - y1) * t - sag,
        z1 + (z2 - z1) * t,
        0.2,
        0.22,
        0.02,
        tones[i % tones.length],
        0,
        Math.atan2(z1 - z2, x2 - x1),
      )
    }
  }
  function fountain(x, y, z, s = 1, stone = c.white) {
    for (let j = 0; j < 3; j++)
      disc(
        x,
        y + 0.1 + j * 0.22 * s,
        z,
        (2.2 - j * 0.8) * s,
        0.26 * s,
        (2.2 - j * 0.8) * s,
        j === 1 ? '#7fe0ea' : stone,
      )
    disc(x, y + 0.2 * s, z, 1.95 * s, 0.1, 1.95 * s, '#7fe0ea')
    for (let i = 0; i < 6; i++) ball(x, y + (0.75 + i * 0.11) * s, z, 0.13 * s, 0.17 * s, 0.13 * s, '#c5fbff')
  }
  // --- buildings ---
  const panes = night ? ['#ffd97a', '#ffe9ae', '#ffb65c', '#8fd8ff'] : ['#33748c', '#29485f', '#6393ab']
  // One pane passes right through the block, so both opposite walls get a window.
  function windows(x, y, z, w, h, d, floors, cols, size = 0.55) {
    const dc = Math.max(1, Math.round((cols * d) / w))
    for (let j = 0; j < floors; j++) {
      const yy = y + ((j + 0.55) * h) / floors,
        hh = (h / floors) * size
      for (let i = 0; i < cols; i++) {
        const on = night && rnd() < 0.68
        ;(on ? lit : box)(
          x + ((i + 0.5) / cols - 0.5) * w * 0.92,
          yy,
          z,
          (w / cols) * 0.5,
          hh,
          d + 0.05,
          on ? pick(panes) : night ? '#27304f' : pick(panes),
        )
      }
      for (let i = 0; i < dc; i++) {
        const on = night && rnd() < 0.68
        ;(on ? lit : box)(
          x,
          yy,
          z + ((i + 0.5) / dc - 0.5) * d * 0.9,
          w + 0.05,
          hh,
          (d / dc) * 0.5,
          on ? pick(panes) : night ? '#27304f' : pick(panes),
        )
      }
    }
  }
  const floorsFor = (h, each = 0.7) => Math.max(1, Math.round(h / each))
  // Concrete flats with balconies and a black water tank.
  function flats(x, y, z, w, h, d, tone, trim = c.chalk) {
    const n = floorsFor(h)
    box(x, y + h / 2, z, w, h, d, tone)
    windows(x, y, z, w, h, d, n, Math.max(2, Math.round(w / 0.6)))
    for (let j = 1; j < n; j++) {
      const yy = y + (j * h) / n
      box(x, yy, z, w + 0.1, 0.05, d + 0.1, trim)
      if (j % 2) {
        box(x - w * 0.22, yy + 0.05, z + d / 2 + 0.13, w * 0.42, 0.06, 0.28, trim)
        box(
          x - w * 0.22,
          yy + 0.18,
          z + d / 2 + 0.26,
          w * 0.42,
          0.2,
          0.04,
          pick([trim, '#9fc3c9', '#e9a07c']),
        )
      }
    }
    box(x, y + h + 0.05, z, w + 0.14, 0.12, d + 0.14, trim)
    box(x - w * 0.18, y + h + 0.24, z - d * 0.1, w * 0.4, 0.34, d * 0.44, tone)
    disc(x + w * 0.26, y + h + 0.3, z, 0.34, 0.36, 0.34, '#22313f')
  }
  // Curtain-wall office tower, with an optional setback crown.
  function glassTower(x, y, z, w, h, d, tone = c.glass, trim = c.chalk, crown = true) {
    const n = floorsFor(h, 0.55)
    box(x, y + h / 2, z, w, h, d, night ? '#2b3c66' : tone)
    for (let j = 1; j <= n; j++) {
      const yy = y + (j * h) / n
      if (night && rnd() < 0.75)
        lit(x + range(-0.1, 0.1) * w, yy - 0.2, z, w * range(0.4, 0.9), 0.14, d + 0.04, pick(panes))
      if (night && rnd() < 0.75)
        lit(x, yy - 0.2, z + range(-0.1, 0.1) * d, w + 0.04, 0.14, d * range(0.4, 0.8), pick(panes))
      box(x, yy, z, w + 0.06, 0.055, d + 0.06, trim)
    }
    for (const a of [-1, 1])
      for (const b of [-1, 1]) box(x + (a * w) / 2, y + h / 2, z + (b * d) / 2, 0.1, h, 0.1, trim)
    for (let i = 1; i < 3; i++) box(x + w * (i / 3 - 0.5), y + h / 2, z, 0.05, h, d + 0.07, '#a9d6da')
    if (crown) {
      box(x, y + h + 0.18, z, w * 0.62, 0.36, d * 0.62, trim)
      disc(x + w * 0.14, y + h + 0.6, z, 0.05, 0.7, 0.05, c.steel)
    }
  }
  // Masonry high-rise with setbacks, used for New York and old Bombay.
  function deco(x, y, z, w, h, d, tone, steps = 3) {
    let base = y,
      s = 1
    for (let i = 0; i < steps; i++) {
      const hh = h * [0.55, 0.28, 0.17][i]
      box(x, base + hh / 2, z, w * s, hh, d * s, tone)
      windows(x, base, z, w * s, hh, d * s, floorsFor(hh, 0.5), Math.max(2, Math.round((w * s) / 0.45)), 0.6)
      box(x, base + hh, z, w * s + 0.1, 0.09, d * s + 0.1, c.white)
      base += hh
      s *= 0.72
    }
    return base
  }
  function waterTower(x, y, z) {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) box(x + a * 0.13, y + 0.2, z + b * 0.13, 0.04, 0.42, 0.04, c.deep)
    disc(x, y + 0.56, z, 0.42, 0.38, 0.42, '#8f5b3d')
    cone(x, y + 0.84, z, 0.48, 0.22, 0.48, '#5e4237')
  }
  // A pitched-roof house. Options cover shop awnings, chimneys and roof colour.
  function house(
    x,
    y,
    z,
    w = 1.7,
    h = 1.1,
    { walls = c.white, roof = c.tile, d = w * 0.75, cafe, chimney, turn, trim = c.chalk, floors = 1 } = {},
  ) {
    at(x, y, z, turn ? pi / 2 : 0, 1, () => {
      box(0, h / 2, 0, w, h, d, walls)
      box(0, 0.05, 0, w + 0.12, 0.12, d + 0.12, trim)
      windows(0, 0, 0, w, h, d, floors, Math.max(2, Math.round(w / 0.62)), 0.42)
      box(0, 0.32, d / 2 + 0.03, 0.32, 0.6, 0.04, '#7c4b36')
      const rise = d * 0.42
      at(0, h, 0, pi / 2, 1, () => gab(0, 0, 0, d + 0.02, rise, w - 0.02, walls))
      const slant = Math.hypot(d / 2 + 0.16, rise),
        lean = Math.atan2(rise, d / 2)
      for (const k of [-1, 1]) {
        box(0, h + rise * 0.47, k * d * 0.26, w + 0.24, 0.09, slant, roof, k * lean)
        for (let i = 0; i < 4; i++)
          box(
            0,
            h + rise * (0.86 - i * 0.24),
            k * d * (0.09 + i * 0.12),
            w + 0.26,
            0.05,
            0.05,
            shade(roof),
            k * lean,
          )
      }
      box(0, h + rise + 0.03, 0, w + 0.26, 0.09, 0.12, shade(roof))
      if (chimney) {
        box(w * 0.3, h + rise * 0.9, -d * 0.1, 0.2, 0.5, 0.2, shade(walls))
        box(w * 0.3, h + rise * 0.9 + 0.27, -d * 0.1, 0.26, 0.06, 0.26, c.deep)
      }
      if (cafe)
        for (let i = 0; i < 7; i++)
          box(((i - 3) * w) / 7, h * 0.72, d / 2 + 0.24, w / 7, 0.05, 0.55, i % 2 ? c.chalk : roof, 0.35)
    })
  }
  const shade = (hex, f = 0.82) =>
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  // Flat-roofed house with parapets: Cairo, Ladakh and old Rajasthan.
  function cube(
    x,
    y,
    z,
    w,
    h,
    d,
    tone,
    { trim = shade(tone, 0.9), wood = false, domed, floors = floorsFor(h, 0.8) } = {},
  ) {
    box(x, y + h / 2, z, w, h, d, tone)
    windows(x, y, z, w, h, d, floors, Math.max(2, Math.round(w / 0.6)), 0.4)
    if (wood)
      for (let i = 0; i < 3; i++)
        box(x + ((i - 1) * w) / 3, y + h * 0.62, z + d / 2 + 0.05, 0.36, 0.5, 0.12, wood)
    for (const k of [-1, 1]) {
      box(x, y + h + 0.07, z + (k * d) / 2, w + 0.06, 0.18, 0.1, trim)
      box(x + (k * w) / 2, y + h + 0.07, z, 0.1, 0.18, d + 0.06, trim)
    }
    box(x + w * 0.18, y + 0.26, z + d / 2 + 0.02, 0.28, 0.52, 0.05, '#7c4b36')
    if (domed) dome(x, y + h, z, w * 0.62, domed)
  }
  function dome(x, y, z, w, tone = c.white, tip = c.gold) {
    disc(x, y + 0.08 * w, z, w * 0.98, 0.2 * w, w * 0.98, c.white)
    half(x, y + 0.14 * w, z, w * 0.94, 0.52 * w, w * 0.94, tone)
    cone(x, y + 0.78 * w, z, 0.09 * w, 0.32 * w, 0.09 * w, tip)
  }
  // A small domed kiosk on four columns.
  function chhatri(x, y, z, s = 0.7, tone = c.white, roof = tone) {
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        disc(x + a * 0.36 * s, y + 0.35 * s, z + b * 0.36 * s, 0.11 * s, 0.7 * s, 0.11 * s, tone)
    box(x, y + 0.72 * s, z, 1.16 * s, 0.09 * s, 1.16 * s, tone)
    onion(x, y + 0.76 * s, z, 0.92 * s, 0.86 * s, 0.92 * s, roof)
  }
  // Mughal or Rajput wall: pointed niches, a cornice and roof kiosks.
  function palace(
    x,
    y,
    z,
    w,
    h,
    d,
    tone,
    { trim = c.white, kiosks = 3, niche = c.deep, roof = trim, rows = 1 } = {},
  ) {
    box(x, y + h / 2, z, w, h, d, tone)
    const n = Math.max(3, Math.round(w / 0.75))
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < n; i++) {
        const xx = x + ((i + 0.5) / n - 0.5) * w * 0.96,
          hh = (h / rows) * 0.72,
          yy = y + (r * h) / rows + 0.06
        ogive(xx, yy, z, (w / n) * 0.76, hh + 0.08, d + 0.08, trim)
        ogive(xx, yy, z, (w / n) * 0.54, hh, d + 0.12, niche)
      }
    const m2 = Math.max(2, Math.round(d / 0.75))
    for (let i = 0; i < m2; i++)
      ogive2(x, y + 0.06, z + ((i + 0.5) / m2 - 0.5) * d * 0.94, w, h * 0.72, (d / m2) * 0.56, trim, niche)
    for (let r = 1; r <= rows; r++) box(x, y + (r * h) / rows, z, w + 0.26, 0.1, d + 0.26, trim)
    const bits = Math.round(w / 0.4)
    for (let i = 0; i <= bits; i++)
      box(x + (i / bits - 0.5) * w, y + h + 0.13, z + d / 2, 0.17, 0.2, 0.1, trim)
    for (let i = 0; i < kiosks; i++) {
      const t = kiosks === 1 ? 0 : i / (kiosks - 1) - 0.5
      chhatri(
        x + t * (w - 0.5),
        y + h + 0.05,
        z,
        i === (kiosks - 1) / 2 && kiosks > 1 ? 1.05 : 0.75,
        trim,
        roof,
      )
    }
  }
  function ogive2(x, y, z, w, h, size, trim, niche) {
    at(x, y, z, pi / 2, 1, () => {
      ogive(0, 0, 0, size * 1.35, h + 0.08, w + 0.08, trim)
      ogive(0, 0, 0, size, h, w + 0.12, niche)
    })
  }
  function minaret(x, y, z, h, tone = c.white, cap = tone, r = 0.34) {
    disc(x, y + h * 0.35, z, r, h * 0.7, r, tone)
    disc(x, y + h * 0.7, z, r * 1.6, 0.1, r * 1.6, shade(tone, 0.9))
    disc(x, y + h * 0.82, z, r * 0.8, h * 0.24, r * 0.8, tone)
    disc(x, y + h * 0.45, z, r * 1.4, 0.08, r * 1.4, shade(tone, 0.9))
    cone(x, y + h + 0.12, z, r * 1.05, h * 0.2 + 0.2, r * 1.05, cap)
  }
  // North Indian temple tower with a porch.
  function temple(x, y, z, s = 1, tone = '#f0925d', trim = c.gold) {
    box(x, y + 0.15 * s, z, 2 * s, 0.3 * s, 1.8 * s, shade(tone, 0.85))
    box(x, y + 0.65 * s, z - 0.2 * s, 1.1 * s, 0.8 * s, 1.1 * s, tone)
    m.shikhara(x, y + 1.0 * s, z - 0.2 * s, 1.1 * s, 2.1 * s, 1.1 * s, tone)
    for (const k of [-1, 1])
      m.shikhara(x + 0.6 * s * k, y + 0.95 * s, z - 0.1 * s, 0.5 * s, 1.0 * s, 0.5 * s, shade(tone, 1.08))
    for (const k of [-1, 1])
      disc(x + 0.36 * s * k, y + 0.62 * s, z + 0.66 * s, 0.12 * s, 0.7 * s, 0.12 * s, trim)
    pyr(x, y + 0.95 * s, z + 0.55 * s, 1.1 * s, 0.6 * s, 0.7 * s, shade(tone, 1.08))
    ogive(x, y + 0.28 * s, z + 0.3 * s, 0.42 * s, 0.6 * s, 0.2 * s, '#5b2c2c')
    cone(x, y + 3.2 * s, z - 0.2 * s, 0.1 * s, 0.35 * s, 0.1 * s, trim)
    flag(x, y + 3.1 * s, z - 0.2 * s, 0.6 * s, ['#ff7a2f'])
  }
  // South Indian stepped gateway.
  function gopuram(x, y, z, w, h, tone, trims = [c.gold, '#5fb7a5', '#e5685a']) {
    box(x, y + h * 0.14, z, w, h * 0.28, w * 0.6, shade(tone, 0.92))
    ogive(x, y, z, w * 0.26, h * 0.24, w * 0.64, c.deep)
    const n = 6
    for (let i = 0; i < n; i++) {
      const s = 1 - i * 0.115,
        yy = y + h * (0.28 + i * 0.105)
      slope(x, yy, z, w * 0.94 * s, h * 0.105, w * 0.54 * s, tone)
      box(x, yy + h * 0.1, z, w * 0.94 * s, h * 0.02, w * 0.56 * s, trims[i % trims.length])
      for (let k = 0; k < 5; k++)
        box(
          x + (k / 4 - 0.5) * w * 0.74 * s,
          yy + h * 0.05,
          z,
          0.1,
          h * 0.055,
          w * 0.53 * s + 0.05,
          trims[(i + k) % trims.length],
        )
    }
    m.disc(x, y + h * 0.95, z, w * 0.2, w * 0.42, w * 0.2, trims[0], 0, 0, pi / 2)
    for (let k = -1; k <= 1; k++) cone(x + k * w * 0.13, y + h * 1.04, z, 0.08, 0.26, 0.08, c.gold)
  }
  function lighthouse(x, y, z, h = 4, stripe = c.red) {
    for (let i = 0; i < 5; i++)
      disc(x, y + ((i + 0.5) * h) / 5, z, 1.3 - i * 0.12, h / 5, 1.3 - i * 0.12, i % 2 ? stripe : c.chalk)
    disc(x, y + h, z, 1.25, 0.14, 1.25, c.deep)
    ;(night ? bulb : ball)(x, y + h + 0.4, z, 0.7, 0.75, 0.7, '#ffd75e')
    cone(x, y + h + 0.95, z, 1, 0.55, 1, stripe)
  }
  // --- vehicles. The nose points along +x. ---
  const wheels = (k, l, w, r = 0.24) => {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) k.disc(a * l, r / 2 + 0.02, b * w, r, 0.1, r, '#233649', pi / 2)
  }
  const cars = {
    auto(k, tone = '#11914e') {
      wheels(k, 0.3, 0.24)
      k.soft(0, 0.28, 0, 0.98, 0.32, 0.5, tone)
      k.soft(-0.06, 0.54, 0, 0.78, 0.28, 0.46, c.deep)
      k.soft(-0.06, 0.72, 0, 0.86, 0.14, 0.54, c.gold)
      k.ball(0.48, 0.3, 0, 0.1, 0.12, 0.12, '#fff2b0')
    },
    car(k, tone = c.red, top = tone) {
      wheels(k, 0.36, 0.27)
      k.soft(0, 0.28, 0, 1.24, 0.3, 0.58, tone)
      k.soft(-0.05, 0.5, 0, 0.7, 0.28, 0.5, c.deep)
      k.box(-0.05, 0.65, 0, 0.56, 0.05, 0.46, top)
      for (const b of [-1, 1]) k[night ? 'lit' : 'box'](0.62, 0.3, b * 0.18, 0.04, 0.1, 0.12, '#fff2b0')
      for (const b of [-1, 1]) k[night ? 'lit' : 'box'](-0.62, 0.3, b * 0.18, 0.04, 0.08, 0.12, '#ff5a4a')
    },
    taxi(k, tone = '#ffc324', top) {
      cars.car(k, tone, top)
      k[night ? 'lit' : 'box'](-0.05, 0.73, 0, 0.18, 0.1, 0.28, '#fff7d0')
    },
    bus(k, tone = c.red, tall = false) {
      const h = tall ? 1.15 : 0.66
      wheels(k, 0.62, 0.3, 0.28)
      k.soft(0, 0.16 + h / 2, 0, 2, h, 0.66, tone)
      for (let j = 0; j < (tall ? 2 : 1); j++)
        for (let i = -2; i <= 2; i++)
          k[night ? 'lit' : 'box'](i * 0.36, 0.5 + j * 0.5, 0, 0.28, 0.24, 0.69, night ? '#ffe1a0' : c.deep)
      k.box(1, 0.5, 0, 0.03, 0.3, 0.5, c.deep)
      k.box(0, 0.17 + h, 0, 1.8, 0.05, 0.5, c.chalk)
    },
    tram(k, tone = '#e9b44c') {
      k.soft(0, 0.5, 0, 2.3, 0.62, 0.64, tone)
      k.box(0, 0.24, 0, 2.2, 0.14, 0.6, c.deep)
      for (let i = -2; i <= 2; i++) k.box(i * 0.42, 0.6, 0, 0.32, 0.26, 0.67, c.deep)
      k.box(0, 0.85, 0, 2.2, 0.08, 0.6, c.chalk)
      k.box(0, 1.05, 0, 0.4, 0.04, 0.04, c.deep, 0, 0, 0.7)
    },
    jeep(k, tone = '#55714c') {
      wheels(k, 0.38, 0.28, 0.32)
      k.soft(0, 0.38, 0, 1.2, 0.32, 0.58, tone)
      k.box(-0.12, 0.66, 0, 0.72, 0.28, 0.5, c.deep)
      k.box(-0.12, 0.82, 0, 0.8, 0.06, 0.56, '#e9dcc0')
      k.soft(-0.12, 0.92, 0, 0.5, 0.16, 0.4, '#b0603c')
    },
    camel(k) {
      for (const a of [-1, 1])
        for (const b of [-1, 1]) k.box(a * 0.24, 0.25, b * 0.1, 0.08, 0.5, 0.08, '#b98147')
      k.soft(0, 0.6, 0, 0.74, 0.32, 0.32, '#cf9a5c')
      k.ball(0, 0.82, 0, 0.3, 0.32, 0.26, '#cf9a5c')
      k.box(0, 0.72, 0, 0.3, 0.2, 0.36, pick([c.red, '#447cbd', '#b16cce']))
      k.box(0.42, 0.82, 0, 0.1, 0.5, 0.1, '#cf9a5c', 0, 0, -0.35)
      k.soft(0.56, 1.05, 0, 0.26, 0.14, 0.14, '#cf9a5c')
    },
    cow(k) {
      for (const a of [-1, 1])
        for (const b of [-1, 1]) k.box(a * 0.22, 0.13, b * 0.1, 0.07, 0.26, 0.07, '#e8dccb')
      k.soft(0, 0.36, 0, 0.66, 0.28, 0.3, '#fff6e6')
      k.ball(-0.1, 0.42, 0.06, 0.24, 0.2, 0.2, '#a2623f')
      k.soft(0.4, 0.46, 0, 0.22, 0.2, 0.2, '#fff6e6')
      for (const b of [-1, 1]) k.cone(0.4, 0.62, b * 0.08, 0.05, 0.16, 0.05, c.bark)
    },
    rickshaw(k, tone = c.red) {
      for (const b of [-1, 1]) k.ring(-0.2, 0.22, b * 0.22, 0.44, 0.44, 0.2, c.deep)
      k.ring(0.45, 0.2, 0, 0.4, 0.4, 0.2, c.deep)
      k.soft(-0.2, 0.42, 0, 0.42, 0.18, 0.4, tone)
      k.half(-0.28, 0.6, 0, 0.55, 0.34, 0.5, tone)
      k.box(0.2, 0.32, 0, 0.6, 0.05, 0.05, c.deep)
      k.disc(0.2, 0.58, 0, 0.15, 0.3, 0.14, '#447cbd')
      k.ball(0.2, 0.82, 0, 0.18, 0.18, 0.18, skins[1])
    },
  }
  function park(kind, x, y, z, yaw = 0, ...style) {
    at(x, y, z, yaw, 1, () => cars[kind](m, ...style))
  }
  function shuttle(object, points, speed, start = 0) {
    // Follow a line, then turn round and come back.
    const legs = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[2] - points[i][2])),
      total = legs.reduce((a, b) => a + b)
    moving.push((t) => {
      let d = (((t * speed + start * total * 2) % (total * 2)) + total * 2) % (total * 2)
      const back = d > total
      if (back) d = total * 2 - d
      let i = 0
      while (i < legs.length - 1 && d > legs[i]) d -= legs[i++]
      const [a, b] = [points[i], points[i + 1]],
        f = d / legs[i],
        yaw = Math.atan2(a[2] - b[2], b[0] - a[0]) + (back ? pi : 0)
      // Keep to one side of the road
      const lane = object.lane ?? 0.3
      object.position.set(
        a[0] + (b[0] - a[0]) * f + Math.sin(yaw) * lane,
        a[1] + (b[1] - a[1]) * f,
        a[2] + (b[2] - a[2]) * f + Math.cos(yaw) * lane,
      )
      object.rotation.y = yaw
    })
  }
  function drive(kind, points, speed = 0.8, start = 0, ...style) {
    const k = maker()
    cars[kind](k, ...style)
    const g = k.assemble()
    group.add(g)
    shuttle(g, points, speed, start)
    return g
  }
  // --- boats ---
  const hulls = {
    sail(k, tone) {
      k.soft(0, 0.1, 0, 1.7, 0.4, 0.66, tone)
      k.soft(0, 0.3, 0, 1.5, 0.08, 0.6, c.chalk)
      k.box(-0.1, 1.0, 0, 0.05, 1.5, 0.05, c.wood)
      for (let j = 0; j < 7; j++)
        k.box(-0.15 + 0.066 * j, 1.55 - 0.139 * j, 0, 0.108 + 0.125 * j, 0.15, 0.03, c.chalk)
    },
    row(k, tone) {
      k.soft(0, 0.08, 0, 1.5, 0.26, 0.5, tone)
      k.box(0, 0.2, 0, 1.2, 0.04, 0.36, '#c89058')
      for (const a of [-1, 1]) k.pyr(a * 0.78, 0.05, 0, 0.3, 0.42, 0.34, tone)
      k.box(0.1, 0.2, 0, 0.06, 0.05, 1.3, c.wood)
      for (const a of [-1, 0, 1]) {
        k.disc(a * 0.36, 0.34, 0, 0.15, 0.28, 0.14, pick(shirts))
        k.ball(a * 0.36, 0.55, 0, 0.17, 0.17, 0.17, pick(skins))
      }
    },
    ferry(k, tone) {
      k.soft(0, 0.12, 0, 2.6, 0.5, 0.96, tone)
      k.soft(0, 0.5, 0, 2.1, 0.4, 0.8, c.chalk)
      for (let i = -3; i <= 3; i++)
        k[night ? 'lit' : 'box'](i * 0.27, 0.53, 0, 0.17, 0.17, 0.83, night ? '#ffe1a0' : c.deep)
      k.soft(0.2, 0.84, 0, 1.1, 0.3, 0.6, c.chalk)
      k.disc(-0.4, 1.05, 0, 0.26, 0.5, 0.26, tone)
    },
    dhow(k, tone) {
      k.soft(0, 0.1, 0, 1.9, 0.36, 0.6, tone)
      k.pyr(0.95, 0.1, 0, 0.4, 0.5, 0.4, tone)
      k.box(0.1, 0.95, 0, 0.05, 1.5, 0.05, c.wood, 0, 0, -0.12)
      for (let j = 0; j < 8; j++)
        k.box(-0.35 + 0.09 * j, 0.55 + 0.17 * j, 0, 0.95 - 0.11 * j, 0.18, 0.03, c.chalk, 0, 0, 0.1)
    },
    shikara(k, tone) {
      k.soft(0, 0.06, 0, 1.8, 0.22, 0.5, c.wood)
      for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(a * 0.4, 0.45, b * 0.2, 0.04, 0.6, 0.04, c.gold)
      k.gab(0, 0.74, 0, 1.1, 0.24, 0.6, tone)
      k.box(0, 0.74, 0, 1.15, 0.06, 0.62, c.gold)
      k.disc(0.7, 0.3, 0, 0.15, 0.3, 0.14, c.white)
      k.ball(0.7, 0.53, 0, 0.17, 0.17, 0.17, skins[2])
    },
  }
  function boat(kind, x, z, tone = c.red, yaw = -0.3, route) {
    const k = maker()
    hulls[kind](k, tone)
    const g = place(k.assemble(), x, -0.56, z, yaw)
    group.add(g)
    if (route) {
      g.lane = 0.2
      shuttle(g, [[x, -0.56, z], ...route.map(([a, b]) => [a, -0.56, b])], 0.35, rnd())
    }
    const phase = rnd() * 6
    moving.push((t) => {
      g.position.y = -0.56 + 0.045 * Math.sin(t * 1.7 + phase)
      if (!route) {
        // Moored boats swing gently on their ropes
        g.position.x = x + Math.sin(t * 0.21 + phase) * 0.35
        g.rotation.y = yaw + Math.sin(t * 0.17 + phase) * 0.12
      }
      g.rotation.z = 0.045 * Math.cos(t * 1.6 + phase)
    })
  }
  // An elevated line with a train that shuttles back and forth.
  function railway(
    x1,
    x2,
    z,
    y = 1.7,
    { tone = '#953fa0', body = '#e7eceb', beam = '#b7b4b4', cars: n = 3, speed = 1.4 } = {},
  ) {
    if (y > 0.5) for (let x = x1; x <= x2; x += 2.9) box(x, y / 2, z, 0.42, y, 0.5, shade(beam, 0.95))
    box((x1 + x2) / 2, y, z, x2 - x1 + 0.6, 0.24, 1, beam)
    for (const k of [-1, 1]) box((x1 + x2) / 2, y + 0.16, z + k * 0.45, x2 - x1 + 0.6, 0.14, 0.1, c.chalk)
    const k = maker()
    for (let j = 0; j < n; j++) {
      const a = (j - (n - 1) / 2) * 2.5
      k.soft(a, 0.42, 0, 2.44, 0.7, 0.7, body)
      k.box(a, 0.28, 0, 2.42, 0.12, 0.72, tone)
      for (let i = -2; i <= 2; i++)
        k[night ? 'lit' : 'box'](a + 0.44 * i, 0.52, 0, 0.34, 0.24, 0.72, night ? '#ffe9ae' : c.deep)
      k.box(a, 0.78, 0, 1.7, 0.08, 0.5, c.steel)
    }
    const g = place(k.assemble(), 0, y + 0.13, z),
      slack = (x2 - x1 - n * 2.5) / 2
    group.add(g)
    moving.push((t) => (g.position.x = (x1 + x2) / 2 + slack * Math.sin((t * speed) / Math.max(3, slack))))
  }
  function balloon(x, y, z, tone, s = 1) {
    const k = maker()
    k.ball(0, 1.4, 0, 1.7, 1.9, 1.7, tone)
    for (let i = 0; i < 4; i++) k.ball(0, 1.4, 0, 1.74, 1.92, 0.3, c.chalk, 0, (i * pi) / 4)
    k.taper(0, 0.72, 0, 0.7, -0.4, 0.7, tone)
    k.soft(0, 0.05, 0, 0.4, 0.32, 0.4, c.wood)
    const g = place(k.assemble(), x, y, z, 0, s)
    group.add(g)
    const phase = rnd() * 6
    moving.push((t) => {
      g.position.y = y + Math.sin(t * 0.5 + phase) * 0.35
      g.position.x = x + Math.sin(t * 0.17 + phase) * 0.8
    })
  }
  function kite(x, y, z, tone) {
    const k = maker()
    k.box(0, 0, 0, 0.5, 0.5, 0.02, tone, 0, 0, pi / 4)
    k.box(0, 0, 0.012, 0.04, 0.66, 0.02, c.chalk)
    for (let i = 1; i < 5; i++)
      k.box(Math.sin(i) * 0.06, -0.36 - i * 0.16, 0, 0.12, 0.06, 0.02, i % 2 ? c.chalk : tone)
    const g = place(k.assemble(), x, y, z)
    group.add(g)
    const phase = rnd() * 6
    moving.push((t) => {
      g.position.set(x + Math.sin(t * 0.7 + phase) * 0.6, y + Math.sin(t * 1.1 + phase) * 0.35, z)
      g.rotation.z = Math.sin(t * 0.9 + phase) * 0.4
    })
  }
  function birds(x, y, z, n = 4, tone = c.chalk) {
    const k = maker()
    for (let i = 0; i < n; i++) {
      const a = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.5
      for (const b of [-1, 1])
        k.leaf(-Math.abs(a) * 0.9, 0, a + b * 0.16, 0.14, 0.05, 0.4, tone, b * -0.5, b * 0.5)
    }
    const g = place(k.assemble(), x, y, z),
      phase = rnd() * 6
    group.add(g)
    moving.push((t) => {
      const a = t * 0.22 + phase
      g.position.set(x + Math.cos(a) * 5, y + Math.sin(t) * 0.2, z + Math.sin(a) * 2.6)
      g.rotation.y = -Math.atan2(Math.cos(a) * 2.6, -Math.sin(a) * 5)
    })
  }
  // Lines of surf that swell, roll in and break on the beach at z0
  function surf(z0, x0, x1, sets = 4) {
    const cols = Math.round((x1 - x0) / 1.15)
    herd('soft', Array(cols * sets).fill('#f4fffb'), (i, t) => {
      const n = i % cols,
        f = (t * 0.075 + Math.floor(i / cols) / sets + Math.sin(n * 0.55) * 0.03) % 1,
        body = Math.sin(f * pi)
      return [
        x0 + n * 1.15 + Math.sin(n * 1.7) * 0.2,
        -0.6 + body * 0.05,
        z0 + 4.4 * (1 - f) + Math.sin(n * 0.8) * 0.3,
        1.35 * Math.min(1, body * 1.6),
        0.16 * body,
        0.06 + 0.2 * f * body,
        Math.cos(n * 0.8) * -0.16,
      ]
    })
  }
  function surfers(...riders) {
    for (const [x, z, tone] of riders) {
      const k = maker()
      k.ball(0, 0.03, 0, 1.1, 0.1, 0.3, tone)
      k.disc(0, 0.27, 0, 0.17, 0.34, 0.15, pick(shirts))
      k.box(0, 0.33, 0, 0.55, 0.06, 0.06, skins[2])
      k.ball(0, 0.53, 0, 0.2, 0.2, 0.2, pick(skins))
      const g = place(k.assemble(), x, -0.5, z),
        phase = rnd() * 6
      group.add(g)
      moving.push((t) => {
        const a = t * 0.35 + phase
        g.position.set(
          x + Math.sin(a) * 1.8,
          -0.5 + Math.sin(t * 2 + phase) * 0.05,
          z + Math.cos(a * 2) * 0.35,
        )
        g.rotation.y = Math.cos(a) > 0 ? 0.25 : pi - 0.25
        g.rotation.z = Math.sin(t * 1.7 + phase) * 0.12
      })
    }
  }
  return {
    ...m,
    surf,
    surfers,
    bar,
    wire,
    pylon,
    turning,
    herd,
    smoke,
    leap,
    range,
    shade,
    tree,
    pine,
    cypress,
    palm,
    bush,
    flowers,
    boulder,
    folk,
    crowd,
    lamp,
    bench,
    parasol,
    stall,
    flag,
    bunting,
    fountain,
    windows,
    flats,
    glassTower,
    deco,
    waterTower,
    house,
    cube,
    dome,
    chhatri,
    palace,
    minaret,
    temple,
    gopuram,
    lighthouse,
    park,
    drive,
    shuttle,
    boat,
    railway,
    balloon,
    kite,
    birds,
  }
}
