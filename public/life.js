// The small movements every city shares: people strolling, clouds drifting, fish jumping.
const pi = Math.PI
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

export function populate(k, w, { spec, land, height, river, sea, road, night }) {
  const { rnd, pick, range } = k
  // --- people walking along the pavement ---
  const walks = []
  const side = road.width / 2 + 0.36
  for (let tries = 0; tries < 160 && walks.length < 16; tries++) {
    const from = 2 + Math.floor(rnd() * (w.trail.length - 24)),
      length = 8 + Math.floor(rnd() * 13),
      s = rnd() < 0.5 ? 1 : -1,
      line = []
    for (let i = from; i <= from + length; i++) {
      const [ax, , az] = w.trail[Math.max(0, i - 1)],
        [bx, , bz] = w.trail[Math.min(w.trail.length - 1, i + 1)],
        n = Math.hypot(bx - ax, bz - az) || 1,
        x = w.trail[i][0] + ((bz - az) / n) * side * s,
        z = w.trail[i][2] - ((bx - ax) / n) * side * s
      if (land(x, z) < 0.3 || !w.open(x, z, 0.14)) break
      line.push([x, height(x, z), z])
    }
    if (line.length > 7 && line.every((p) => p[1] === line[0][1]))
      walks.push({ line, speed: range(0.5, 0.95), start: rnd() * 50, tone: pick(shirts), skin: pick(skins) })
  }
  const step = (i, t) => {
    const { line, speed, start } = walks[i],
      span = line.length - 1
    let d = ((t * speed) / 0.3 + start) % (span * 2)
    const back = d > span
    if (back) d = span * 2 - d
    const n = Math.min(span - 1, Math.floor(d)),
      [a, b] = [line[n], line[n + 1]],
      f = d - n
    return [
      a[0] + (b[0] - a[0]) * f,
      a[1] + Math.abs(Math.sin(t * speed * 9 + start)) * 0.05,
      a[2] + (b[2] - a[2]) * f,
      Math.atan2(b[0] - a[0], b[2] - a[2]) + (back ? pi : 0),
    ]
  }
  if (walks.length) {
    const part = (kind, tones, y, size) =>
      k.herd(kind, tones, (i, t) => {
        const [x, up, z, yaw] = step(i, t)
        return [x, up + y, z, ...size, yaw]
      })
    part(
      'disc',
      walks.map((p) => p.tone),
      0.2,
      [0.19, 0.38, 0.17],
    )
    part(
      'ball',
      walks.map((p) => p.skin),
      0.48,
      [0.22, 0.22, 0.22],
    )
    part(
      'ball',
      walks.map(() => '#2b2031'),
      0.545,
      [0.23, 0.16, 0.22],
    )
  }
  // --- clouds, kept behind the board so they never cover a stop ---
  if (!night && spec.base.kind !== 'mist') {
    const puffs = [0, 1, 2].flatMap((n) => [0, 1, 2, 3].map((j) => [n, j, 1.5 + rnd(), 0.8 + rnd() * 0.5]))
    k.herd(
      'ball',
      puffs.map(() => '#ffffff'),
      (i, t) => {
        const [n, j, a, b] = puffs[i],
          x = ((((t * (0.32 + n * 0.09) + n * 17 + 4) % 52) + 52) % 52) - 26
        return [x + (j - 1.5) * 1.15, 3.4 + n * 0.5 + (j % 2) * 0.35, -17.5 - n * 1.6, a * 1.25, b, a * 0.9]
      },
    )
  }
  // --- something in the water ---
  if (sea) {
    const spots = []
    for (let i = 0; i < 200 && spots.length < 4; i++) {
      const x = rnd() * 38 - 19,
        z = rnd() * 26 - 14
      if (land(x, z) < -2.2 && land(x, z) > -6) spots.push([x, z, rnd() < 0.5 ? 1 : -1])
    }
    k.leap(spots, spec.fish || '#5d86a3', spec.whale ? 0.95 : 0.5)
  } else if (river) {
    const spots = []
    for (let i = 0; i < 300 && spots.length < 3; i++) {
      const x = rnd() * 28 - 14,
        z = rnd() * 22 - 12
      if (river.f(x, z) > 0.8 && w.open(x, z, 0.4)) spots.push([x, z, rnd() < 0.5 ? 1 : -1])
    }
    k.leap(spots, '#c9d8d6', 0.26)
  }
}
