// Coastlines and hills are fields: positive inside, negative outside, roughly in board units.
export const oval = (x, z, cx, cz, rx, rz) =>
  (1 - Math.hypot((x - cx) / rx, (z - cz) / rz)) * Math.min(rx, rz)
export function slab(x, z, cx, cz, w, d, r = 2) {
  const a = Math.abs(x - cx) - w / 2 + r,
    b = Math.abs(z - cz) - d / 2 + r
  return r - Math.hypot(Math.max(a, 0), Math.max(b, 0)) - Math.min(Math.max(a, b), 0)
}
export function nearest(points, x, z) {
  let best = 1e9
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1],
      [bx, bz] = points[i],
      dx = bx - ax,
      dz = bz - az
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz))
  }
  return best
}
// A river, spit or avenue of a given half-width.
export const band = (x, z, half, points) => half - nearest(points, x, z)
const hash = (x, z) => {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453
  return n - Math.floor(n)
}
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    u = x - i,
    v = z - j,
    a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v)
  return (
    (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) +
    (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b
  )
}
export const rough = (x, z, size = 3) => noise(x / size + 40, z / size + 40) * 2 - 1

// Marching squares: draws the area where field > 0 as a flat top with walls beneath it.
export function plateau(out, field, y, depth, top, side, box = [-18, 18, -13.6, 12.4], step = 0.4) {
  const [x0, x1, z0, z1] = box,
    nx = Math.round((x1 - x0) / step),
    nz = Math.round((z1 - z0) / step)
  const v = []
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) v.push(field(x0 + i * step, z0 + j * step))
  const at = (i, j) => v[j * (nx + 1) + i]
  for (let j = 0; j < nz; j++) {
    let run = null
    for (let i = 0; i <= nx; i++) {
      const corners = i < nx && [
        [i, j],
        [i, j + 1],
        [i + 1, j + 1],
        [i + 1, j],
      ]
      const inside = corners ? corners.filter(([a, b]) => at(a, b) > 0).length : 0
      if (inside === 4) {
        run ??= i
        continue
      }
      if (run !== null) {
        const a = x0 + run * step,
          b = x0 + i * step,
          c = z0 + j * step
        out.poly(
          [
            [a, y, c],
            [a, y, c + step],
            [b, y, c + step],
            [b, y, c],
          ],
          top,
        )
        run = null
      }
      if (!inside) continue
      const shape = [],
        cut = []
      corners.forEach(([a, b], k) => {
        const [p, q] = corners[(k + 1) % 4],
          f = at(a, b),
          g = at(p, q)
        if (f > 0) shape.push([x0 + a * step, y, z0 + b * step])
        if (f > 0 !== g > 0) {
          const t = f / (f - g)
          const point = [x0 + (a + (p - a) * t) * step, y, z0 + (b + (q - b) * t) * step]
          shape.push(point)
          cut.push([point, f > 0])
        }
      })
      if (shape.length > 2) out.poly(shape, top)
      if (depth && cut.length === 2) {
        const [a, b] = cut[0][1] ? [cut[0][0], cut[1][0]] : [cut[1][0], cut[0][0]]
        out.poly([a, [a[0], y - depth, a[2]], [b[0], y - depth, b[2]], b], side)
      }
    }
  }
}

// Turn a handful of control points into an evenly sampled road.
export function trace(points, straight, step = 0.3) {
  const raw = []
  if (straight) {
    raw.push(points[0])
    for (let i = 1; i < points.length - 1; i++) {
      const [a, b, d] = [points[i - 1], points[i], points[i + 1]]
      const toward = (p) => {
        const n = Math.hypot(p[0] - b[0], p[1] - b[1]),
          k = Math.min(1.1, n / 2) / n
        return [b[0] + (p[0] - b[0]) * k, b[1] + (p[1] - b[1]) * k]
      }
      const s = toward(a),
        e = toward(d)
      for (let t = 0; t <= 1; t += 0.2)
        raw.push([0, 1].map((k) => (1 - t) ** 2 * s[k] + 2 * t * (1 - t) * b[k] + t * t * e[k]))
    }
    raw.push(points.at(-1))
  } else
    for (let i = 0; i < points.length - 1; i++) {
      const p = [points[i - 1] || points[i], points[i], points[i + 1], points[i + 2] || points[i + 1]]
      for (let t = 0; t < 1; t += 0.05)
        raw.push(
          [0, 1].map(
            (k) =>
              0.5 *
              (2 * p[1][k] +
                (p[2][k] - p[0][k]) * t +
                (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t +
                (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t ** 3),
          ),
        )
      if (i === points.length - 2) raw.push(points.at(-1))
    }
  const lengths = [0]
  for (let i = 1; i < raw.length; i++)
    lengths.push(lengths[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]))
  const total = lengths.at(-1),
    n = Math.round(total / step),
    out = []
  for (let i = 0, k = 1; i <= n; i++) {
    const d = (i / n) * total
    while (k < raw.length - 1 && lengths[k] < d) k++
    const t = (d - lengths[k - 1]) / (lengths[k] - lengths[k - 1] || 1)
    out.push([0, 1].map((a) => raw[k - 1][a] + (raw[k][a] - raw[k - 1][a]) * t))
  }
  return out
}
