import { maker, T, place } from './kit.js'
import { routes, types } from './deck.js'
import icons from './icons.js'

export const path = [
  [-12, 5],
  [-8, 5],
  [-8, 1],
  [-8, -3],
  [-4, -3],
  [0, -3],
  [0, 1],
  [0, 5],
  [4, 5],
  [8, 5],
  [8, 1],
  [8, -3],
  [12, -3],
]
export const landmarks = [
  [
    ['Cubbon Park', -4, 2.9, 1],
    ['Namma Metro', -8, 3.2, -6],
    ['UB City', 5, 8.9, -8],
  ],
  [
    ['Surf school', 4, 3.6, 1],
    ['Lighthouse', -12, 6.6, -6],
    ['Shambhavi River', 4, 0.4, -8],
  ],
  [
    ['Marine Drive', -6, 1.3, 8],
    ['Gateway of India', 4, 4.6, 1],
    ['Sea Link', -6, 6.6, -8],
  ],
  [
    ['Tea estate', -5, 3.4, -7],
    ['Tea factory', 4, 4.6, 1],
    ['Hill station', 11, 4.8, -6],
  ],
  [
    ['Lake Pichola', -3, 1, -8],
    ['City Palace', 6, 7.4, -8],
    ['Ghat', -4, 1.2, 7],
  ],
]
const white = '#fff5d7',
  chalk = '#fffffa',
  glass = '#33748c',
  deep = '#29485f',
  red = '#ea5442',
  gold = '#ffb324',
  road = '#68737b',
  sand = '#ffd391',
  stone = '#c68e6d',
  sea = '#65d3dc'
const pi = Math.PI
export function world(city, chapter) {
  const group = new T.Group(),
    moving = []
  let rng = 99 + city
  const random = () => {
    rng = (rng * 16807) % 2147483647
    return rng / 2147483647
  }
  const pick = (arr) => arr[Math.floor(random() * arr.length)]
  const { box, soft, ball, disc, leaf, rock, cone, ring, assemble } = maker()
  const cityPark = city === 0,
    coast = city === 1,
    port = city === 2,
    hills = city === 3,
    palace = city === 4
  const grass = ['#94cb6e', '#d7d77d', '#88c59e', '#82bf59', '#d8c786'][city],
    trim = coast ? sand : palace ? '#e6ad79' : '#669962'
  const ground = coast ? '#ffe2a4' : palace ? '#f4d5a7' : grass
  function tree(x, z, h = 1, y = 0, pink = false) {
    const bark = '#875039'
    box(x, y + h * 0.51, z, 0.183 * h, 1.05 * h, 0.183 * h, bark)
    if (hills && !pink) {
      for (let j = 0; j < 3; j++)
        cone(
          x,
          y + h * (0.88 + 0.43 * j),
          z,
          h * (1.16 - j * 0.23),
          1.33 * h,
          h * (1.16 - j * 0.23),
          ['#207860', '#329051', '#64b73a'][j],
        )
      return
    }
    const colors = pink
      ? ['#da5384', '#f78098', '#ffadba']
      : pick([
          ['#277653', '#44a552', '#7bc743'],
          ['#337b56', '#7ab934', '#b3d639'],
          ['#146d65', '#229779', '#61c370'],
        ])
    leaf(x, y + h * 0.99, z, 1.35 * h, 1.2 * h, 1.22 * h, colors[0])
    leaf(x + 0.21 * h, y + 1.35 * h * h ** 0.015, z + 0.1 * h, 1.25 * h, 1.13 * h, 1.28 * h, colors[1])
    leaf(x - 0.21 * h, y + h * 1.575, z, 1.15 * h, h, 1.15 * h, colors[2])
  }
  function palm(x, z, h = 2, y = 0) {
    for (let i = 0; i < 7; i++)
      disc(
        x + 0.25 * (i / 7) ** 2,
        y + (h * (i + 0.5)) / 7,
        z,
        0.18 - i * 0.009,
        h / 7 + 0.02,
        0.18 - i * 0.009,
        i % 2 ? '#b67a4c' : '#9d6444',
      )
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        f = i % 2
      leaf(
        x + 0.25 + Math.sin(a) * 0.54,
        y + h + 0.18 * f,
        z + Math.cos(a) * 0.54,
        0.46,
        0.18,
        1.62,
        f ? '#71bf33' : '#168452',
        f ? -0.37 : 0.29,
        a,
      )
    }
    for (let i = 0; i < 3; i++)
      ball(x + 0.13 + i * 0.105, y + h - 0.17, z + 0.09, 0.18, 0.23, 0.18, '#be7435')
  }
  function greenery(x, z, h, y = 0) {
    if (coast || (port && random() > 0.36)) palm(x, z, h * 1.94, y)
    else tree(x, z, h, y, random() < 0.24)
  }
  function tower(x, z, w, h, d, tone = white, modern = false, base = 0) {
    const n = Math.max(2, Math.floor(h / 0.72))
    box(x, base + h / 2, z, w, h, d, modern ? glass : tone)
    for (let j = 0; j < n; j++) {
      let y = base + ((j + 0.53) * h) / n
      if (modern) {
        box(x, y, z, w + 0.055, 0.073, d + 0.055, white)
      } else {
        for (let k = 0; k < 3; k++)
          box(x + w * (k - 1) * 0.301, y, z + d / 2, 0.192 * w, 0.36, 0.04, pick([deep, glass, '#6393ab']))
        for (let k = 0; k < 3; k++) box(x + w / 2, y, z + d * (k - 1) * 0.31, 0.04, 0.37, 0.172 * d, glass)
        if (j % 2 === 0) box(x, y - 0.234, z + d / 2, w + 0.15, 0.081, 0.4, chalk)
      }
    }
    for (const k of [-1, 1]) {
      box(x + k * (w / 2 - 0.062), base + h / 2, z, 0.123, h, d + 0.102, white)
      if (modern)
        for (let j = 0; j < 4; j++)
          box(x + w * (j / 4 - 0.37), base + h / 2, z + (k * d) / 2, 0.05, h, 0.055, '#91ccd2')
    }
    box(x, base + h, z, w + 0.25, 0.169, d + 0.25, chalk)
    box(x, base + h + 0.14, z, w * 0.65, 0.26, d * 0.7, tone)
    disc(x + 0.18 * w, base + h + 0.436, z, 0.46, 0.42, 0.46, deep)
  }
  function house(x, z, w = 2.5, h = 1.66, walls = white, roof = red, y = 0, cafe = false) {
    const d = w * 0.72
    box(x, y + h * 0.5, z, w, h, d, walls)
    box(x, y + 0.062, z, w + 0.18, 0.16, d + 0.23, white)
    box(x, y + 0.548, z + d / 2, 0.45, 1.1, 0.071, '#875440')
    for (let k of [-1, 1]) {
      box(x + k * w * 0.302, y + h * 0.5, z + d / 2, 0.46, 0.66, 0.11, white)
      box(x + k * w * 0.302, y + h * 0.5, z + d / 2 + 0.05, 0.357, 0.533, 0.085, glass)
      box(x + w * 0.5, y + h * 0.53, z + d * 0.25 * k, 0.08, 0.57, 0.43, glass)
      box(x, y + h + 0.212, z + k * d * 0.25, w + 0.36, 0.165, d * 0.64, roof, k * 0.43)
      for (let j = 0; j < 12; j++)
        box(
          x + (w * (j - 5.5)) / 11,
          y + h + 0.294,
          z + k * d * 0.25,
          0.045,
          0.041,
          d * 0.63,
          k === 1 ? '#ff974f' : '#c84925',
          k * 0.43,
        )
    }
    box(x, y + h + 0.49, z, w + 0.394, 0.116, 0.144, '#db542a')
    if (cafe)
      for (let j = 0; j < 9; j++) {
        const f = j % 2 ? white : roof
        box(x + (w * (j - 4)) / 9, y + 1.23, z + d / 2 + 0.283, w / 9, 0.065, 0.74, f, 0.34)
        soft(x + (w * (j - 4)) / 9, y + 1.014, z + d / 2 + 0.626, w / 9, 0.221, 0.09, f)
      }
  }
  function dome(x, y, z, r) {
    disc(x, y + 0.22 * r, z, r * 1.85, 0.56 * r, r * 1.85, white)
    ball(x, y + 0.41 * r, z, r * 1.87, 1.69 * r, r * 1.87, '#ffc259')
    cone(x, y + 1.46 * r, z, r * 0.31, 0.84 * r, r * 0.31, gold)
  }
  function heritage(x, z, w, h, tone, royal = false) {
    box(x, h * 0.5, z, w, h, 2, tone)
    for (let j = 0; j < 7; j++) {
      const xx = x + (w * (j - 3)) / 7
      box(xx, h * 0.49, z + 1, 0.41, h * 0.74, 0.05, deep)
      box(xx - 0.24, h * 0.51, z + 1.064, 0.1, h, 0.192, white)
      box(xx + 0.24, h * 0.51, z + 1.064, 0.1, h, 0.192, white)
      box(xx, h * 0.51, z + 1.09, 0.56, 0.12, 0.2, white)
    }
    box(x, h, z, w + 0.35, 0.225, 2.29, white)
    for (const k of [-1, 1]) {
      const xx = x + k * (w * 0.5 - 0.35)
      box(xx, h * 0.563, z, 1.02, h * 1.126, 2.32, tone)
      for (let j = 0; j < 3; j++) box(xx + 0.516, h * 0.551, z + (j - 1) * 0.69, 0.06, h * 0.64, 0.34, glass)
      box(xx, h * 0.912, z + 1.17, 0.49, 0.42, 0.04, deep)
      box(xx, h * 1.125, z, 1.19, 0.14, 2.47, white)
      if (royal) dome(xx, h * 1.13, z, 0.549)
    }
    if (royal) dome(x, h + 0.08, z, 0.889)
    else {
      box(x, h + 0.249, z + 0.831, 1.96, 0.5, 0.56, red)
      box(x, h + 0.49, z + 0.831, 2.1, 0.099, 0.69, white)
    }
  }
  function auto(x, z, yaw, taxi = false) {
    const k = maker()
    k.soft(0, 0.339, 0, 1.297, 0.438, 0.671, taxi ? '#283842' : '#11914e')
    k.soft(-0.09, 0.683, 0, 1.034, 0.409, 0.628, deep)
    k.soft(-0.076, 0.886, 0, 1.105, 0.169, 0.696, gold)
    k.box(0.02, 0.643, 0, 0.06, 0.43, 0.655, gold)
    k.box(0.548, 0.446, 0, 0.25, 0.14, 0.68, gold)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        k.disc(0.396 * sx, 0.186, sz * 0.346, 0.316, 0.121, 0.316, '#233649', pi / 2)
        k.disc(0.396 * sx, 0.186, sz * 0.416, 0.128, 0.031, 0.128, white, pi / 2)
        k.box(0.651, 0.36, sz * 0.203, 0.036, 0.103, 0.158, white)
      }
    group.add(place(k.assemble(), x, 0.035, z, yaw, 1))
  }
  function rail(x, z, w) {
    for (let j = 0; j < w; j += 3) box(x + j, 0.948, z, 0.51, 2, 0.639, '#b8b3a6')
    box(x + w / 2, 1.96, z, w + 0.85, 0.319, 1.189, '#b7b4b4')
    for (let k of [-1, 1]) box(x + w / 2, 2.125, z + k * 0.525, w + 0.85, 0.16, 0.135, white)
    const train = maker()
    for (let j = -1; j <= 1; j++) {
      const a = j * 3.121
      train.soft(a, 0.51, 0, 3.063, 0.866, 0.91, '#e7eceb')
      train.box(a, 0.345, 0, 3.04, 0.133, 0.93, '#953fa0')
      for (let i = -2; i <= 2; i++) train.box(a + 0.537 * i, 0.623, 0, 0.42, 0.314, 0.929, deep)
      train.box(a, 0.936, 0, 2.121, 0.118, 0.69, '#bdc4c8')
      if (j) train.box(a + j * 1.51, 0.617, 0, 0.053, 0.392, 0.766, deep)
    }
    const m = place(train.assemble(), x + w / 2, 2.16, z)
    group.add(m)
    moving.push((t) => {
      m.position.x = x + w / 2 + (w / 2 - 4.7) * Math.sin(t * 0.19 - 0.5)
    })
  }
  function boat(x, z, n) {
    const k = maker()
    k.soft(0, 0.21, 0, 2.07, 0.427, 0.815, n)
    k.soft(0, 0.435, 0, 1.81, 0.08, 0.776, white)
    k.box(-0.149, 1.06, 0, 0.05, 1.506, 0.051, '#846041')
    for (let j = 0; j < 7; j++)
      k.box(-0.196 + 0.066 * j, 1.621 - 0.139 * j, 0, 0.108 + 0.125 * j, 0.16, 0.034, chalk)
    const g = place(k.assemble(), x, -0.613, z, -0.384)
    group.add(g)
    moving.push((t) => {
      g.position.y = -0.603 + 0.045 * Math.sin(t * 1.692 + z)
      g.rotation.z = 0.055 * Math.cos(t * 1.67 + x)
    })
  }
  // Terraced banks, quay and tree-lined central blocks
  const back = coast || port || palace ? -5.15 : -10.9
  function land(x, z, w, d, t = ground, h = 0) {
    soft(x, h - 0.73, z, w, 1.08, d, trim)
    soft(x, h - 0.32, z, w + 0.14, 0.42, d + 0.14, '#ebc596')
    soft(x, h - 0.115, z, w + 0.22, 0.243, d + 0.22, t)
  }
  land(0, (back + 9.8) / 2, 31.4, 9.8 - back)
  if (coast || port || palace) {
    land(10.29, -7.49, 10.81, 5.26)
    land(-12.46, -6.76, 6.5, 4.55)
  }
  box(0, -0.62, 0, 360, 0.052, 360, sea)
  for (let i = 0; i < 910; i++) {
    const x = random() * 80 - 40,
      z = random() * 55 - 27
    if (Math.abs(x) < 16 && Math.abs(z) < 10) continue
    box(
      x,
      -0.586,
      z,
      0.181 + random() * 1.13,
      0.018,
      0.026 + random() * 0.062,
      pick(['#acf0e5', '#4ac6d3', '#e2ffe8']),
    )
  }
  for (let i = 0; i < 60; i++) {
    const x = (i % 2 ? 1 : -1) * (15.62 + random() * 0.64)
    rock(x, -0.37, random() * 14 - 5, 0.863, 0.7, 0.934, pick(['#7d9386', '#839991', '#b3b494']))
  }
  for (const z of [-3, 1, 5]) {
    box(0, 0.019, z, 31.22, 0.052, 2.194, road)
    for (let j = -15; j <= 15; j++) box(j, 0.057, z, 0.54, 0.023, 0.079, white)
    for (let k of [-1, 1]) box(0, 0.056, z + k * 1.116, 31.194, 0.097, 0.125, '#d8d2bd')
  }
  for (const x of [-12, -8, 0, 8, 12]) {
    box(x, 0.047, 1, 2.153, 0.043, 12, road)
    for (let j = -5; j <= 6; j++) box(x, 0.077, j, 0.079, 0.02, 0.49, white)
    for (let k of [-1, 1])
      for (let j = 0; j < 2; j++) box(x + 1.119 * k, 0.062, -1 + 4 * j, 0.098, 0.097, 1.99, '#d8d2bd')
  }
  for (let x = -14; x <= 14; x += 4)
    for (let j = 0; j < 6; j++) box(x + j * 0.282, 0.081, 1, 0.119, 0.045, 1.32, '#fdf6da')
  if (cityPark || port) {
    const start = port ? 6 : -14,
      n = port ? 4 : 12
    for (let j = 0; j < n; j++) {
      const x = start + j * 2.513
      tower(
        x,
        -8.86,
        1.821 + random() * 0.53,
        2.2 + random() * 4.57,
        1.87,
        pick(['#ffa596', '#98ced6', '#f7cb94', '#fae8c8']),
        j % 3 !== 0,
      )
    }
    if (cityPark) {
      tower(5.1, -8.35, 2.35, 6.4, 2.25, white, true)
      box(5.1, 6.896, -8.35, 1.736, 0.926, 1.78, white)
      cone(5.1, 7.88, -8.35, 1.618, 1.34, 1.59, '#78aea8')
      disc(5.1, 8.517, -8.35, 0.058, 1.46, 0.058, gold)
      for (let i = -14; i < 16; i++) tree(i, -5.07, 0.6 + random() * 0.465)
      rail(-14, -6.39, 28)
    } else {
      box(-2, 1.02, -7.5, 18, 0.22, 1.33, road)
      for (let x of [-6, 1]) {
        for (let k of [-1, 1]) box(x, 2.45, -7.5 + 0.628 * k, 0.25, 6.2, 0.25, white)
        box(x, 5.347, -7.5, 0.313, 0.259, 1.6, white)
        for (let j = -4; j <= 4; j++)
          if (j)
            box(
              x + j * 0.451,
              3.19,
              -6.83,
              0.047,
              Math.hypot(4.1, j * 0.902),
              0.044,
              white,
              0,
              0,
              Math.atan((j * 0.902) / 4.1),
            )
      }
      for (let j = 0; j < 5; j++)
        tower(
          -14.88 + j * 1.15,
          -6.343,
          1.047,
          2 + random() * 4.72,
          1.47,
          pick([white, '#ffa873', '#f7c586']),
        )
    }
  } else if (hills) {
    for (let j = 0; j < 8; j++) {
      const x = -14 + j * 4
      for (let l = 0; l < 4; l++) {
        const y = (l + 1) * (0.47 + 0.19 * Math.sin(j))
        soft(x, y / 2, -7.6 - l * 0.55, 4.36, y, 5 - l * 0.93, l % 2 ? '#478f34' : '#71ab35')
        for (let k = 0; k < 8; k++)
          leaf(x - 1.66 + k * 0.481, y + 0.107, -5.446 - l * 1.027, 0.633, 0.48, 0.618, '#92c838')
      }
      if (j % 2) tree(x, -9.5, 1.83, 1)
    }
    house(10, -7.61, 3.21, 1.77, white, red, 1.66)
  } else if (palace) {
    heritage(10, -7.143, 9.8, 3.4, '#ffbf77', true)
    heritage(8, -8.835, 5.94, 5.054, white, true)
    heritage(-12.49, -6.467, 4.93, 2.463, '#ffc468', true)
    boat(-2, -7.35, red)
    boat(2, -11, gold)
  } else {
    disc(-12, 2.087, -6.897, 1.574, 4.167, 1.574, white)
    for (let j of [1.516, 3.183]) disc(-12, j, -6.897, 1.604, 0.791, 1.604, red)
    disc(-12, 4.237, -6.897, 2.147, 0.261, 2.147, deep)
    disc(-12, 4.795, -6.897, 1.19, 1.01, 1.19, '#ffc751')
    cone(-12, 5.685, -6.897, 1.836, 0.872, 1.836, red)
    for (let i = 0; i < 3; i++) house(7.26 + 3 * i, -7.82, 2.51, 1.539, pick([white, '#ffc269', '#a2dedc']))
    for (let j = 0; j < 9; j++) palm(5.82 + j, -5.682, 1.6 + random() * 0.95)
    boat(-1, -9.1, red)
    boat(-6, -7.29, gold)
  }
  // Location-specific architecture around the four central plazas
  if (cityPark) heritage(-3.91, -0.514, 4.13, 1.39, '#d5482c')
  else if (port) {
    for (const x of [2.96, 5.4]) {
      box(x, 1.575, -0.761, 0.982, 3.15, 1.291, '#cd8c53')
      box(x, 2.321, -0.761, 1.182, 0.095, 1.451, sand)
      dome(x, 3.1, -0.761, 0.59)
    }
    box(4, 2.71, -0.761, 2.48, 0.811, 1.282, '#e8b26c')
    box(4, 3.09, -0.761, 2.694, 0.184, 1.532, white)
    house(-4, -0.867, 3.62, 2.21, '#ffa987', red, 0, true)
  } else {
    house(-4, -0.857, 3.31, 1.822, white, '#24927f', 0, true)
  }
  if (!port) {
    if (palace) heritage(4, -0.52, 4.12, 1.925, '#fcae8b', true)
    else house(4, -0.67, 3.197, 1.71, coast ? '#ffc671' : '#ffe7ae', red, 0, true)
  }
  if (coast)
    for (let j = 0; j < 5; j++)
      ball(
        3.44 + j * 0.29,
        0.799,
        0.546,
        0.256,
        1.646,
        0.183,
        pick([red, white, glass, gold]),
        0,
        0.12,
        -0.171,
      )
  if (hills) {
    disc(5.13, 1.705, -1.03, 0.571, 3.411, 0.571, '#ba683a')
    disc(5.13, 3.46, -1.03, 0.71, 0.194, 0.71, white)
  }
  if (cityPark || palace || port) {
    for (let j = 0; j < 3; j++)
      disc(-4, 0.179 + j * 0.239, 3, 2.456 - j * 0.898, 0.299, 2.456 - j * 0.898, j === 1 ? sea : white)
    for (let i = 0; i < 7; i++) ball(-4, 0.862 + 0.094 * i, 3, 0.112, 0.151, 0.119, '#90f6fc')
  }
  for (let i = 0; i < 11; i++)
    greenery(pick([-6.18, -5.695, -2.146]), 2.373 + random() * 1.199, 0.753 + random() * 0.402)
  for (let i of [-1, 1])
    for (let z of [-1, 3]) {
      greenery(10 * i, z, 0.885)
      for (let j = 0; j < 4; j++)
        leaf(10 * i + j * 0.313 - 0.5, 0.252, z + 0.517, 0.547, 0.662, 0.604, j % 2 ? '#72b734' : '#31775d')
    }
  for (let z = -4; z < 9; z += 2.1) for (let k of [-1, 1]) greenery(k * 14.47, z, 1.043 + random() * 0.63)
  for (let j = 0; j < 3; j++)
    house(2.38 + j * 1.675, 3.063, 1.507, 1.146, [white, '#fea292', '#8fdaca'][j], j === 1 ? '#4689b3' : red)
  for (let x = -14; x <= 14; x += 1.301) {
    if (x > 8 || x < -6 || (x > -1 && x < 5)) greenery(x, 8.461, random() * 0.42 + 0.499)
    else if (!palace) leaf(x, 0.308, 8.51, 1.355, 0.672, 0.803, '#5caa41')
  }
  for (let i = 0; i < 70; i++)
    leaf(
      random() * 27 - 13.5,
      0.104,
      7.512 + random() * 1.746,
      0.149,
      0.24,
      0.164,
      pick([gold, red, chalk, '#fe72ad']),
    )
  for (let j = 0; j < 4; j++) box(-4, 0.029 - j * 0.128, 9.133 + j * 0.414, 3.54, 0.279, 0.53, white)
  for (let j = 0; j < 10; j++) box(6, 0.027, 9.213 + j * 0.352, 1.771, 0.18, 0.298, '#af683f')
  for (let j = 0; j < 4; j++)
    for (let k of [-1, 1]) disc(6 + k * 0.833, -0.07, 9.293 + j, 0.174, 0.852, 0.174, '#845435')
  boat(8.24, 11.11, red)
  boat(-10.4, 12.751, gold)
  for (let j = 0; j < 7; j++) {
    const x = -14 + j * 4.59
    disc(x, 0.704, 6.246, 0.066, 1.391, 0.066, deep)
    ball(x, 1.411, 6.246, 0.26, 0.31, 0.26, '#fff0a4')
  }
  auto(-12, 1.498, 0, port)
  auto(4, -3.489, pi, port)
  auto(11.79, 4.635, pi / 2, port)
  // Inlaid travel lanes and raised enamel stops
  const tokens = []
  path.forEach(([x, z], i) => {
    if (i) {
      const [px, pz] = path[i - 1]
      const vx = (x - px) / 4,
        vz = (z - pz) / 4
      for (let j = -1; j <= 1; j++)
        disc(x - vx * (2 + j * 0.48), 0.091, z - vz * (2 + j * 0.48), 0.272, 0.046, 0.272, white)
    }
    const [label, icon, color] = types[routes[chapter][i]]
    const diameter = i === 0 ? 2.648 : 2.342
    disc(x, 0.125, z, diameter, 0.219, diameter, deep)
    disc(x, 0.264, z, diameter - 0.052, 0.179, diameter - 0.052, white)
    disc(x, 0.359, z, diameter - 0.303, 0.105, diameter - 0.303, color)
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const p = c.getContext('2d')
    p.scale(5.333, 5.333)
    p.lineCap = 'round'
    p.lineJoin = 'round'
    p.strokeStyle = '#253953'
    p.lineWidth = 2.75
    const svg = new DOMParser().parseFromString('<svg>' + icons[icon] + '</svg>', 'image/svg+xml')
    for (const node of svg.documentElement.children) {
      if (node.tagName === 'path') p.stroke(new Path2D(node.getAttribute('d')))
      else if (node.tagName === 'circle') {
        p.beginPath()
        p.arc(+node.getAttribute('cx'), +node.getAttribute('cy'), +node.getAttribute('r'), 0, 2 * pi)
        p.stroke()
      } else if (node.tagName === 'rect')
        p.strokeRect(...['x', 'y', 'width', 'height'].map((k) => +node.getAttribute(k)))
    }
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    const m = new T.Mesh(
      new T.PlaneGeometry(1.43, 1.43),
      new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
    )
    m.rotation.x = -pi / 2
    m.position.set(x, 0.426, z)
    group.add(m)
    tokens.push(m)
  })
  group.add(assemble())
  return { group, moving, tokens }
}
