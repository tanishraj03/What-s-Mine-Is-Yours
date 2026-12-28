// Builds one city board: terrain, a road with its stops, and whatever the city adds on top.
import { maker, sheet, clock, T } from './kit.js'
import { toolkit, c } from './build.js'
import { plateau, trace, noise } from './terrain.js'
import { water } from './water.js'
import { populate } from './life.js'
import { paydays, types } from './deck.js'
import icons from './icons.js'
import india from './boards-india.js'
import abroad from './boards-world.js'

export const boards = [...india, ...abroad]
const pi = Math.PI
export const lights = {
  day: { color: '#ffefd5', power: 2.35, from: [-17, 32, 15], high: '#fffaff', low: '#c5c9ef', fill: 1.72 },
  bright: { color: '#fff8e6', power: 2.6, from: [-12, 34, 14], high: '#ffffff', low: '#cfe6f2', fill: 1.75 },
  gold: { color: '#ffd3a3', power: 2.55, from: [-24, 24, 14], high: '#fff3e6', low: '#c9b0cf', fill: 1.62 },
  dawn: { color: '#ffc9b0', power: 2.3, from: [24, 21, 14], high: '#fff0f2', low: '#b7aede', fill: 1.68 },
  haze: { color: '#ffe7bd', power: 2.05, from: [-14, 30, 18], high: '#fff4df', low: '#d9c7b4', fill: 1.8 },
  grey: { color: '#eef3ff', power: 1.55, from: [-12, 34, 16], high: '#f4f8ff', low: '#aeb8c9', fill: 1.95 },
  dusk: { color: '#ffb49a', power: 2.1, from: [-25, 19, 12], high: '#e0d2ff', low: '#8983c4', fill: 1.75 },
  night: { color: '#cdd6ff', power: 1.55, from: [-14, 30, 14], high: '#c3c9ff', low: '#7f78bb', fill: 1.75 },
}
const wrap = (n) => ((n % 1) + 1) % 1
function badge(icon) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const p = canvas.getContext('2d')
  p.scale(5.333, 5.333)
  p.lineCap = p.lineJoin = 'round'
  p.strokeStyle = '#253953'
  p.lineWidth = 2.75
  const svg = new DOMParser().parseFromString('<svg>' + icons[icon] + '</svg>', 'image/svg+xml')
  for (const node of svg.documentElement.children) {
    const n = (k) => +node.getAttribute(k)
    if (node.tagName === 'path') p.stroke(new Path2D(node.getAttribute('d')))
    else if (node.tagName === 'circle') {
      p.beginPath()
      p.arc(n('cx'), n('cy'), n('r'), 0, 2 * pi)
      p.stroke()
    } else if (node.tagName === 'rect') p.strokeRect(n('x'), n('y'), n('width'), n('height'))
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

// The seed decides which way round the board is, which end is Start and how the streets fill in.
export function world(city, route, seed = 0) {
  const spec = boards[city],
    flip = seed & 1 ? -1 : 1,
    group = new T.Group(),
    scenery = new T.Group(),
    moving = []
  scenery.scale.x = flip
  group.add(scenery)
  let state = 99 + city * 131 + (seed >> 2) * 7919
  const rnd = () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
  for (let i = 0; i < 5; i++) rnd()
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)]
  const m = maker(),
    out = sheet(),
    night = spec.light === 'night' || spec.light === 'dusk'
  const { box, disc } = m
  const river = spec.river
  const land = river ? (x, z) => Math.min(spec.land(x, z), -river.f(x, z)) : spec.land,
    layers = spec.layers || []
  const height = (x, z) => {
    if (land(x, z) <= 0) return null
    let y = 0
    for (const l of layers) if (l.f(x, z) > 0) y = Math.max(y, l.y)
    return y
  }

  // --- ground ---
  const base = spec.base
  moving.push((t) => (clock.value = t))
  const sea = base.kind === 'sea'
  const plane = new T.Mesh(
    new T.PlaneGeometry(400, 400).rotateX(-pi / 2),
    sea
      ? water((x, z) => -land(x, z), {
          color: base.color,
          shallow: base.shallow,
          light: base.marks[0],
          dark: base.marks[1],
          foam: night ? '#dfe6ff' : '#ffffff',
        })
      : new T.MeshLambertMaterial({ color: base.color }),
  )
  plane.position.y = -0.62
  plane.receiveShadow = true
  scenery.add(plane)
  if (river) {
    const wet = sheet()
    plateau(wet, (x, z) => river.f(x, z) + 0.5, -0.57, 0, river.color, river.color, [-44, 44, -36, 28], 0.8)
    scenery.add(
      wet.assemble(
        water((x, z) => river.f(x, z) + (spec.land(x, z) > 0 ? 0 : 0.5), {
          color: river.color,
          light: river.marks[0],
          dark: river.marks[1],
          flow: river.flow || [0.05, 0.3],
          edge: 0.1,
        }),
      ),
    )
  }
  if (spec.beach)
    plateau(out, (x, z) => land(x, z) + 0.42 + noise(x, z) * 0.25, -0.3, 0.4, spec.beach, spec.beach)
  plateau(out, land, 0, base.kind === 'mist' ? 2.4 : 0.7, spec.ground, spec.earth)
  if (spec.patch)
    plateau(
      out,
      (x, z) => Math.min(land(x, z) - 0.5, (noise(x * 0.42 + seed, z * 0.42) - 0.56) * 4),
      0.012,
      0,
      spec.patch,
      spec.patch,
    )
  for (const l of layers)
    plateau(out, (x, z) => Math.min(l.f(x, z), land(x, z)), l.y, l.deep ?? l.y + 0.05, l.top, l.side)
  for (let i = 0; i < 620 && !sea; i++) {
    const x = rnd() * 84 - 42,
      z = rnd() * 60 - 32
    if (land(x, z) > -1 || river?.f(x, z) > -1) continue
    if (base.kind === 'sand' && i % 3 === 0)
      m.soft(
        x,
        -0.63,
        z,
        1.4 + rnd() * 3.4,
        0.09 + rnd() * 0.12,
        0.35 + rnd() * 0.5,
        pick(base.marks),
        0,
        0.3,
      )
    else if (base.kind === 'plain') {
      if (i % 2) m.leaf(x, -0.52, z, 0.5, 0.3, 0.4, pick(base.marks))
      else disc(x, -0.612, z, 1 + rnd() * 3, 0.02, 0.8 + rnd() * 2, pick(base.marks))
    }
  }
  if (base.kind === 'mist')
    for (let i = 0; i < 26; i++) {
      const puff = maker(),
        a = (i / 26) * pi * 2,
        x = Math.cos(a) * (17.5 + rnd() * 7),
        z = Math.sin(a) * (12 + rnd() * 6) - 0.5
      for (let j = 0; j < 5; j++)
        puff.ball(
          (j - 2) * 0.85,
          rnd() * 0.3,
          rnd() - 0.5,
          1.7 + rnd(),
          0.9 + rnd() * 0.5,
          1.4,
          pick(base.marks),
        )
      const g = puff.assemble()
      g.traverse((o) => (o.castShadow = false))
      scenery.add(g)
      g.position.set(x, -0.9, z)
      moving.push((t) => (g.position.x = x + Math.sin(t * 0.12 + i) * 0.9))
    }

  // --- the road ---
  const road = { color: '#68737b', kerb: '#d8d2bd', dash: '#ffffff', width: 1.9, ...spec.road }
  let flat = trace(spec.path, spec.straight)
  if (seed & 2) flat = flat.reverse()
  const ground = flat.map(([x, z]) => height(x, z))
  const spread = (arr, n, fn) => arr.map((_, i) => fn(arr.slice(Math.max(0, i - n), i + n + 1)))
  let ys = ground.map((y) => y ?? 0.12)
  if (layers.length || ground.includes(null)) {
    ys = spread(ys, 5, (a) => Math.max(...a))
    for (let i = 0; i < 2; i++) ys = spread(ys, 3, (a) => a.reduce((p, q) => p + q) / a.length)
  }
  const trail = flat.map(([x, z], i) => [x, ys[i], z])
  const count = route.length - 1,
    index = route.map((_, i) => Math.round((i / count) * (trail.length - 1)))
  const stops = index.map((i) => trail[i])
  const normals = trail.map((_, i) => {
    const a = trail[Math.max(0, i - 1)],
      b = trail[Math.min(trail.length - 1, i + 1)],
      n = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1
    return [(b[2] - a[2]) / n, (a[0] - b[0]) / n]
  })
  function ribbon(line, w, lift, color, shift = 0) {
    const edge = (i, k) => [
      line[i][0] + normals[i][0] * (shift + k * w * 0.5),
      line[i][1] + lift,
      line[i][2] + normals[i][1] * (shift + k * w * 0.5),
    ]
    for (let i = 1; i < line.length; i++)
      out.poly([edge(i - 1, 1), edge(i - 1, -1), edge(i, -1), edge(i, 1)], color)
  }
  ribbon(trail, road.width + 0.34, 0.03, road.kerb)
  ribbon(trail, road.width, 0.05, road.color)
  if (road.edge) for (const k of [-1, 1]) ribbon(trail, 0.07, 0.062, road.edge, k * (road.width / 2 - 0.16))
  trail.forEach(([x, y, z], i) => {
    const yaw = Math.atan2(normals[i][0], normals[i][1]),
      g = ground[i]
    if (g === null) {
      box(x, y - 0.1, z, 0.36, 0.22, road.width + 0.42, road.deck || '#c9b99b', 0, yaw)
      if (i % 2 === 0)
        for (const k of [-1, 1])
          box(
            x + normals[i][0] * k * (road.width / 2 + 0.14),
            y + 0.16,
            z + normals[i][1] * k * (road.width / 2 + 0.14),
            0.1,
            0.34,
            0.1,
            road.rail || c.chalk,
          )
      for (const k of [-1, 1])
        box(
          x + normals[i][0] * k * (road.width / 2 + 0.14),
          y + 0.32,
          z + normals[i][1] * k * (road.width / 2 + 0.14),
          0.34,
          0.06,
          0.07,
          road.rail || c.chalk,
          0,
          yaw,
        )
      if (i % 5 === 0) box(x, y / 2 - 0.45, z, 0.3, y + 0.7, road.width * 0.8, road.pier || '#a08c74', 0, yaw)
    } else if (y - g > 0.03)
      box(x, (y + g) / 2, z, 0.34, y - g + 0.02, road.width + 0.3, road.bank || spec.earth, 0, yaw)
    if (road.sleepers && i % 2) box(x, y + 0.055, z, 0.14, 0.03, road.width, road.sleepers, 0, yaw)
  })
  const taken = []
  const farStop = (x, z) => Math.min(...stops.map((s) => Math.hypot(s[0] - x, s[2] - z)))
  for (let i = 3; i < trail.length; i += 2) {
    const [x, y, z] = trail[i]
    if (farStop(x, z) > 1.45) disc(x, y + 0.075, z, 0.2, 0.03, 0.2, road.dash)
  }
  // Payday marks: a gold and white line across the road, with a coin on a post at each end
  const pays = paydays(count).map((stop) => {
    const i = Math.round((index[stop - 1] + index[stop]) / 2),
      [x, y, z] = trail[i],
      [nx, nz] = normals[i],
      yaw = Math.atan2(nx, nz)
    for (let a = 0; a < 2; a++)
      for (let b = 0; b < 6; b++) {
        const across = ((b - 2.5) / 6) * road.width,
          along = (a - 0.5) * 0.26
        box(
          x + nx * across - nz * along,
          y + 0.085,
          z + nz * across + nx * along,
          0.26,
          0.05,
          road.width / 6,
          (a + b) % 2 ? '#ffffff' : '#ffc02e',
          0,
          yaw,
        )
      }
    for (const k of [-1, 1]) {
      const px = x + nx * k * (road.width / 2 + 0.2),
        pz = z + nz * k * (road.width / 2 + 0.2)
      disc(px, y + 0.45, pz, 0.1, 0.9, 0.1, c.deep)
      disc(px, y + 1.02, pz, 0.46, 0.1, 0.46, '#ffc02e', Math.PI / 2)
      disc(px, y + 1.02, pz, 0.3, 0.13, 0.3, '#ffe28a', Math.PI / 2)
    }
    return [x, y, z]
  })
  route.forEach((type, i) => {
    const [x, y, z] = stops[i],
      [, icon, color] = types[type],
      size = i === 0 || i === count ? 2.6 : 2.3
    if (ground[index[i]] === null) {
      disc(x, y - 0.08, z, size + 0.6, 0.26, size + 0.6, road.deck || '#c9b99b')
      disc(x, y / 2 - 0.4, z, size * 0.7, y + 0.8, size * 0.7, road.pier || '#a08c74')
    }
    disc(x, y + 0.125, z, size, 0.2, size, c.deep)
    disc(x, y + 0.255, z, size - 0.05, 0.16, size - 0.05, '#fffdf4')
    ;(night ? disc : disc)(x, y + 0.34, z, size - 0.32, 0.1, size - 0.32, color)
    const top = new T.Mesh(new T.CircleGeometry((size - 0.36) / 2, 28), new T.MeshBasicMaterial({ color }))
    const mark = new T.Mesh(
      new T.PlaneGeometry(1.42, 1.42),
      new T.MeshBasicMaterial({ map: badge(icon), transparent: true, depthWrite: false }),
    )
    top.position.set(x * flip, y + 0.395, z)
    mark.position.set(x * flip, y + 0.41, z)
    for (const o of [top, mark]) {
      o.rotation.x = -pi / 2
      group.add(o)
    }
  })

  // --- city planning: keep buildings off the road and never let one hide a stop ---
  const view = [0.333 * flip, 0.943]
  function clear(x, z, r, level = true) {
    if (land(x, z) < r * 0.75) return false
    for (const [a, b, s] of taken) if (Math.hypot(a - x, b - z) < s + r) return false
    if (farStop(x, z) < r + 1.25) return false
    const need = r + road.width / 2 + 0.22
    for (let i = 0; i < trail.length; i += 2)
      if (Math.hypot(trail[i][0] - x, trail[i][2] - z) < need) return false
    if (level && layers.length) {
      const y = height(x, z)
      for (const [a, b] of [
        [r, 0],
        [-r, 0],
        [0, r],
        [0, -r],
      ])
        if (height(x + a, z + b) !== y) return false
    }
    return true
  }
  function headroom(x, z) {
    let max = 20
    const y = height(x, z) ?? 0
    for (const [sx, sy, sz] of stops) {
      const dx = x - sx,
        dz = z - sz,
        along = dx * view[0] + dz * view[1],
        across = Math.abs(dx * view[1] - dz * view[0])
      if (along > 0 && across < 2) max = Math.min(max, (along - 1.2) * 1.22 + sy - y)
    }
    for (const [hx, hz, r] of heroes) {
      const dx = x - hx,
        dz = z - hz,
        along = dx * view[0] + dz * view[1]
      if (along > 0 && Math.abs(dx * view[1] - dz * view[0]) < r + 0.5)
        max = Math.min(max, Math.max(0, along - r * 0.8) * 1.1)
    }
    return Math.max(0, max)
  }
  const heroes = []
  const gap = (i) => farStop(trail[i][0], trail[i][2])
  const reserve = (x, z, r) => taken.push([x, z, r])
  const plan = {
    height: (x, z) => height(x, z) ?? 0,
    land,
    // Landmarks claim their plot and keep the view towards them open.
    reserve(x, z, r) {
      reserve(x, z, r)
      if (r >= 1.2) heroes.push([x, z, r])
    },
    clear,
    // Nothing is standing within r of this point
    open: (x, z, r) =>
      taken.every(([a, b, s]) => Math.hypot(a - x, b - z) > s + r) && farStop(x, z) > 1.35 + r,
    trail,
    stops,
    // Regular blocks. fn receives x, y, z and the tallest height that keeps stops visible.
    rows({ gap = 2.2, deep = gap, r = 0.9, loose = 0.15, within = () => true, min = 0.7 }, fn) {
      for (let z = 9.6; z > -12.6; z -= deep)
        for (let x = -15.6; x < 15.8; x += gap) {
          const a = x + (rnd() - 0.5) * loose * 2,
            b = z + (rnd() - 0.5) * loose * 2
          if (!within(a, b) || !clear(a, b, r)) continue
          const max = headroom(a, b)
          if (max < min) continue
          reserve(a, b, r)
          fn(a, height(a, b), b, max)
        }
    },
    // Random planting, spread out so nothing overlaps.
    scatter(n, r, fn, { within = () => true, min = r >= 0.4 ? 1.9 : 0, tries = 14 } = {}) {
      for (let i = 0; i < n; i++)
        for (let j = 0; j < tries; j++) {
          const x = rnd() * 32 - 16,
            z = rnd() * 23 - 12.6
          if (!within(x, z) || !clear(x, z, r)) continue
          const max = headroom(x, z)
          if (max < min) continue
          reserve(x, z, r)
          fn(x, height(x, z), z, max)
          break
        }
    },
    // Park vehicles in the gaps between stops, facing along the road.
    traffic(...fleet) {
      const gaps = stops.slice(1).map((_, i) => Math.round((index[i] + index[i + 1]) / 2))
      fleet.forEach(([kind, ...style], n) => {
        const i = gaps[Math.floor(((n + 0.5) / fleet.length) * gaps.length)],
          side = n % 2 ? 1 : -1,
          [x, y, z] = trail[i],
          [a, b] = normals[i]
        if (gap(i) < 1.6) return
        const lean = Math.atan2(trail[i + 1][1] - trail[i - 1][1], 0.6)
        if (Math.abs(lean) < 0.12)
          kit.park(
            kind,
            x + a * 0.5 * side,
            y + 0.05,
            z + b * 0.5 * side,
            Math.atan2(a, b) + (side > 0 ? pi : 0),
            ...style,
          )
      })
    },
    // Repeat something beside the road, on both sides.
    kerbside(every, offset, fn) {
      for (let i = 4; i < trail.length - 3; i += every)
        for (const k of [-1, 1]) {
          const x = trail[i][0] + normals[i][0] * offset * k,
            z = trail[i][2] + normals[i][1] * offset * k
          if (land(x, z) > 0.25 && farStop(x, z) > 1.45 && clear(x, z, offset - road.width / 2 - 0.3, false))
            fn(x, height(x, z), z, k, i)
        }
    },
  }
  const kit = toolkit(m, { rnd, pick, night, group: scenery, moving })
  spec.build({ ...kit, rnd, pick }, plan)
  populate({ ...kit, rnd, pick }, plan, { spec, land, height, river, sea, road, night })
  if (spec.weather) weather(spec.weather, scenery, moving, rnd)
  scenery.add(out.assemble(), m.assemble())
  const turn = ([x, y, z]) => [x * flip, y, z]
  return {
    group,
    moving,
    light: lights[spec.light],
    stops: stops.map(turn),
    trail: trail.map(turn),
    index,
    pays: pays.map(turn),
    marks: spec.marks.map(([name, x, y, z]) => [name, x * flip, y, z]),
  }
}
const falling = {
  snow: [130, 0.07, ['#ffffff'], 0.5],
  petals: [70, 0.13, ['#ffb3cd', '#ffd7e4', '#ff8fb4'], 0.42],
  leaves: [36, 0.16, ['#e27c32', '#f3b13f', '#c4532f'], 0.45],
  embers: [60, 0.09, ['#ffd97a', '#ffb65c'], -0.22],
}
function weather(kind, scenery, moving, rnd) {
  const [n, size, tones, speed] = falling[kind],
    tall = 11
  const m = maker()
  for (let i = 0; i < n; i++) {
    const x = rnd() * 34 - 17,
      y = rnd() * tall,
      z = rnd() * 25 - 14
    for (const lift of [0, tall])
      m[kind === 'embers' ? 'bulb' : 'box'](
        x,
        y + lift - tall,
        z,
        size,
        kind === 'snow' ? size : size * 0.3,
        size,
        tones[i % tones.length],
        i,
        i,
      )
  }
  const g = m.assemble()
  g.traverse((o) => (o.castShadow = o.receiveShadow = false))
  scenery.add(g)
  moving.push((t) => {
    g.position.y = wrap((-t * speed) / tall) * tall
    g.position.x = Math.sin(t * 0.5) * 0.4
  })
}
