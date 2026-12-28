// One instance buffer per primitive keeps the small architectural details affordable.
import * as T from './three.js'
export { T }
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
}
const surface = new T.MeshLambertMaterial()
export function maker() {
  const buckets = {},
    position = new T.Vector3(),
    scale = new T.Vector3(),
    angles = new T.Euler(),
    rotation = new T.Quaternion()
  function part(kind, x, y, z, w, h, d, color, ax = 0, ay = 0, az = 0) {
    if (!buckets[kind]) buckets[kind] = []
    const matrix = new T.Matrix4().compose(
      position.set(x, y, z),
      rotation.setFromEuler(angles.set(ax, ay, az, 'YXZ')),
      scale.set(w, h, d),
    )
    buckets[kind].push([matrix, new T.Color(color)])
  }
  function assemble() {
    const group = new T.Group()
    for (const [type, parts] of Object.entries(buckets)) {
      const mesh = new T.InstancedMesh(shapes[type], surface, parts.length)
      parts.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, c)
      })
      mesh.castShadow = mesh.receiveShadow = true
      group.add(mesh)
    }
    return group
  }
  const api = { part, assemble }
  for (const k of Object.keys(shapes)) api[k] = part.bind(null, k)
  return api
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
  scene.add(new T.HemisphereLight(0xfffaff, 0xc5c9ef, 1.72), sun)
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
  return { renderer, scene, camera, setup, draw: () => renderer.render(scene, camera) }
}
