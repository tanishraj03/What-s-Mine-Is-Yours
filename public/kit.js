// One instance buffer per primitive keeps the small architectural details affordable.
import * as T from './three.js'
export { T }
// Small geometry helpers for shapes that Three.js does not ship: domes, gables, arches and sails.
function mesh(positions, index) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  if (index) g.setIndex(index)
  g.computeVertexNormals()
  return g
}
function lathe(points, n = 18) {
  const v = [],
    index = []
  points.forEach(([r, y], i) => {
    for (let j = 0; j <= n; j++) {
      const a = (j / n) * Math.PI * 2
      v.push(r * Math.sin(a), y, r * Math.cos(a))
      if (i && j) {
        const k = i * (n + 1) + j,
          low = k - n - 1
        index.push(low - 1, low, k, low - 1, k, k - 1)
      }
    }
  })
  return mesh(v, index)
}
const fan = (points) => points.slice(2).flatMap((p, i) => [...points[0], ...points[i + 1], ...p])
// Extrude an outline in x/y through one unit of depth. Points run anticlockwise.
function extrude(outline) {
  const front = outline.map(([x, y]) => [x, y, 0.5]),
    back = outline.map(([x, y]) => [x, y, -0.5])
  const v = [...fan(front), ...fan([...back].reverse())]
  front.forEach((p, i) => {
    const j = (i + 1) % front.length
    v.push(...fan([p, back[i], back[j], front[j]]))
  })
  return mesh(v)
}
// A block whose top is narrower than its base.
function frustum(t) {
  const c = [
    [-0.5, 0.5],
    [0.5, 0.5],
    [0.5, -0.5],
    [-0.5, -0.5],
  ]
  const v = [...fan(c.map(([x, z]) => [x * t, 1, z * t]))]
  c.forEach(([x, z], i) => {
    const [a, b] = c[(i + 1) % 4]
    v.push(
      ...fan([
        [x, 0, z],
        [a, 0, b],
        [a * t, 1, b * t],
        [x * t, 1, z * t],
      ]),
    )
  })
  return mesh(v)
}
function shell() {
  const v = [],
    index = [],
    n = 9,
    m = 12,
    back = (n + 1) * (m + 1)
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      const u = i / n,
        s = (j / m) * 2 - 1,
        y = u ** 0.72 * (1 - Math.abs(s) ** 1.7)
      v.push(0.5 * s * Math.sqrt(u), y, u - 0.5 + 0.34 * y)
      if (i && j) {
        const k = i * (m + 1) + j,
          low = k - m - 1
        index.push(low - 1, k - 1, k, low - 1, k, low)
      }
    }
  // A second copy with its own normals lights the inside of the sail.
  for (let i = 0, count = index.length; i < count; i += 3)
    index.push(index[i] + back, index[i + 2] + back, index[i + 1] + back)
  return mesh([...v, ...v], index)
}
const arc = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n))
const shapes = {
  box: new T.BoxGeometry(),
  soft: new T.RoundedBoxGeometry(1, 1, 1, 2, 0.15),
  smooth: new T.RoundedBoxGeometry(1, 1, 1, 3, 0.32),
  ball: new T.SphereGeometry(0.5, 14, 10),
  rock: new T.IcosahedronGeometry(0.55, 0),
  leaf: new T.IcosahedronGeometry(0.52, 1),
  disc: new T.CylinderGeometry(0.5, 0.5, 1, 24),
  cone: new T.CylinderGeometry(0.01, 0.5, 1, 12),
  ring: new T.TorusGeometry(0.43, 0.07, 8, 24),
  hoop: new T.TorusGeometry(0.49, 0.012, 6, 40),
  // The shapes below stand on their base (y = 0) rather than their centre.
  half: lathe(arc(8, (t) => [0.5 * Math.cos((t * Math.PI) / 2), Math.sin((t * Math.PI) / 2)])),
  onion: lathe([
    [0.36, 0],
    [0.46, 0.1],
    [0.5, 0.24],
    [0.46, 0.4],
    [0.33, 0.56],
    [0.17, 0.7],
    [0.07, 0.84],
    [0.01, 1],
  ]),
  shikhara: lathe(
    [
      [0.5, 0],
      [0.5, 0.18],
      [0.46, 0.42],
      [0.36, 0.66],
      [0.22, 0.84],
      [0.26, 0.87],
      [0.24, 0.92],
      [0.06, 0.94],
      [0.01, 1],
    ],
    12,
  ),
  taper: frustum(0.62),
  slope: frustum(0.8),
  pyr: frustum(0.002),
  gab: extrude([
    [-0.5, 0],
    [0.5, 0],
    [0, 1],
  ]),
  arch: extrude([
    [-0.5, 0],
    [0.5, 0],
    ...arc(10, (t) => [0.5 * Math.cos(t * Math.PI), 0.55 + 0.45 * Math.sin(t * Math.PI)]),
  ]),
  ogive: extrude([
    [-0.5, 0],
    [0.5, 0],
    [0.5, 0.5],
    [0.42, 0.68],
    [0.24, 0.84],
    [0, 1],
    [-0.24, 0.84],
    [-0.42, 0.68],
    [-0.5, 0.5],
  ]),
  shell: shell(),
}
// Unlit copies for lamps, neon and lit windows
shapes.lit = shapes.box
shapes.bulb = shapes.ball
// Seconds of animation, shared by every shader and moving part
export const clock = { value: 0 }
const surface = new T.MeshLambertMaterial(),
  glow = new T.MeshBasicMaterial(),
  foliage = new T.MeshLambertMaterial()
// Leaves lean with the breeze, the higher the further.
foliage.onBeforeCompile = (shader) => {
  shader.uniforms.uT = clock
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float uT;')
    .replace(
      '#include <project_vertex>',
      `vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
      vec2 root = instanceMatrix[3].xz;
      float gust = sin(uT * 1.5 + root.x * 0.55 + root.y * 0.35) + 0.4 * sin(uT * 3.7 + root.x * 2.0);
      mvPosition.x += gust * 0.034 * clamp(mvPosition.y, 0.0, 2.6);
      mvPosition = modelViewMatrix * mvPosition;
      gl_Position = projectionMatrix * mvPosition;`,
    )
}
export function maker() {
  const buckets = {},
    position = new T.Vector3(),
    scale = new T.Vector3(),
    angles = new T.Euler(),
    rotation = new T.Quaternion()
  let parent = null
  const compose = (x, y, z, w, h, d, ax, ay, az) =>
    new T.Matrix4().compose(
      position.set(x, y, z),
      rotation.setFromEuler(angles.set(ax, ay, az, 'YXZ')),
      scale.set(w, h, d),
    )
  function part(kind, x, y, z, w, h, d, color, ax = 0, ay = 0, az = 0) {
    const matrix = compose(x, y, z, w, h, d, ax, ay, az)
    if (parent) matrix.premultiply(parent)
    ;(buckets[kind] ??= []).push([matrix, new T.Color(color)])
  }
  // Draw everything inside fn relative to a moved, turned and scaled origin.
  function at(x, y, z, yaw, size, fn) {
    const before = parent
    parent = compose(x, y, z, size, size, size, 0, yaw, 0)
    if (before) parent.premultiply(before)
    fn()
    parent = before
  }
  function assemble() {
    const group = new T.Group()
    for (const [type, parts] of Object.entries(buckets)) {
      const shines = type === 'lit' || type === 'bulb'
      const mesh = new T.InstancedMesh(
        shapes[type],
        shines ? glow : type === 'leaf' ? foliage : surface,
        parts.length,
      )
      parts.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, c)
      })
      mesh.castShadow = mesh.receiveShadow = !shines
      group.add(mesh)
    }
    return group
  }
  const api = { part, at, assemble }
  for (const k of Object.keys(shapes)) api[k] = part.bind(null, k)
  return api
}
// Many small copies of one shape that each follow their own path. All of them share a single draw call.
// path(i, t) returns x, y, z, then optionally width, height, depth and yaw.
export function swarm(kind, tones, path, shines = false) {
  const mesh = new T.InstancedMesh(shapes[kind], shines ? glow : surface, tones.length),
    matrix = new T.Matrix4(),
    position = new T.Vector3(),
    scale = new T.Vector3(),
    angles = new T.Euler(),
    rotation = new T.Quaternion()
  tones.forEach((tone, i) => mesh.setColorAt(i, new T.Color(tone)))
  mesh.castShadow = !shines
  mesh.frustumCulled = false
  const update = (t) => {
    for (let i = 0; i < tones.length; i++) {
      const [x, y, z, w = 1, h = w, d = w, yaw = 0, roll = 0] = path(i, t)
      rotation.setFromEuler(angles.set(0, yaw, roll, 'YXZ'))
      mesh.setMatrixAt(i, matrix.compose(position.set(x, y, z), rotation, scale.set(w, h, d)))
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  update(0)
  return { mesh, update }
}
// Collects flat-shaded triangles for terrain and roads into one mesh.
export function sheet() {
  const positions = [],
    colors = [],
    tint = new T.Color()
  return {
    poly(points, color) {
      tint.set(color)
      const v = fan(points)
      for (let i = 0; i < v.length; i += 3) colors.push(tint.r, tint.g, tint.b)
      for (const n of v) positions.push(n)
    },
    assemble(material) {
      const g = mesh(positions)
      if (!material) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      const m = new T.Mesh(g, material || new T.MeshLambertMaterial({ vertexColors: true }))
      if (material) {
        // Texture coordinates have to exist for the material's map to compile in
        g.setAttribute('uv', new T.Float32BufferAttribute(new Array((positions.length / 3) * 2).fill(0), 2))
        m.receiveShadow = true
        return m
      }
      m.castShadow = m.receiveShadow = true
      return m
    },
  }
}
export function place(g, x = 0, y = 0, z = 0, yaw = 0, scale = 1) {
  g.position.set(x, y, z)
  g.rotation.y = yaw
  g.scale.setScalar(scale)
  return g
}
export function release(g) {
  g.traverse((m) => {
    if (m.isInstancedMesh) m.dispose()
    else if (m.isMesh) {
      m.geometry.dispose()
      m.material.map?.dispose()
      m.material.dispose()
    }
  })
  g.removeFromParent()
}
export function stage(canvas, shadows = true) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
    preserveDrawingBuffer: true,
  })
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 250),
    scene = new T.Scene()
  const sun = new T.DirectionalLight(0xffefd5, 2.35)
  sun.position.set(-17, 32, 15)
  const sky = new T.HemisphereLight(0xfffaff, 0xc5c9ef, 1.72)
  scene.add(sky, sun)
  if (shadows) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
    sun.castShadow = true
    Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 21, bottom: -21, near: 2, far: 85 })
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.bias = -0.00025
    sun.shadow.normalBias = 0.032
  }
  function setup(w, h, vertical, yaw, pitch, tx, ty, tz, offX = 0, offY = 0) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false)
    const u = (vertical * w) / h
    Object.assign(camera, {
      left: u * (-0.5 + offX),
      right: u * (0.5 + offX),
      top: vertical * (0.5 + offY),
      bottom: vertical * (-0.5 + offY),
    })
    camera.position.set(
      tx + 70 * Math.sin(yaw) * Math.cos(pitch),
      ty + 70 * Math.sin(pitch),
      tz + 70 * Math.cos(yaw) * Math.cos(pitch),
    )
    camera.lookAt(tx, ty, tz)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function light({ color, power, from, high, low, fill }) {
    sun.color.set(color)
    sun.intensity = power
    sun.position.set(...from)
    sky.color.set(high)
    sky.groundColor.set(low)
    sky.intensity = fill
  }
  return { renderer, scene, camera, setup, light, draw: () => renderer.render(scene, camera) }
}
