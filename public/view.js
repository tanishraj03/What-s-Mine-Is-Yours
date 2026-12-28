import { T, stage, release, place } from './kit.js'
import { world } from './places.js'
import { character } from './people.js'
import { types } from './deck.js'

const el = (id) => document.getElementById(id)
let env,
  layout,
  modelStage,
  model,
  actors = [],
  data = {},
  level = '',
  last = 0,
  dirty = true
let yaw = 0.4,
  pitch = 0.89,
  panX = 0,
  panZ = 0,
  zoom = 1,
  span = 38,
  travel = null,
  stop = 0
let mode = 'home',
  pointer,
  drag = false,
  still = false,
  angle = 0.36,
  turning = false,
  baseAngle = 0
const can = el('scene'),
  pins = el('pins')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const pos = new T.Vector3()
const viewPoint = (x, y, z) => {
  const p = pos.set(x, y, z).project(env.camera)
  return [(1 + p.x) * 0.5 * innerWidth, (1 - p.y) * 0.5 * innerHeight]
}
function pinLabels() {
  if (!layout) return
  const size = (innerHeight / span) * 2.28
  ;[...pins.children].forEach((node, i) => {
    let point
    if (i < layout.stops.length) {
      const [x, y, z] = layout.stops[i]
      point = viewPoint(x, y + 0.42, z)
      node.style.width = Math.max(32, size) + 'px'
      node.style.height = Math.max(32, size * Math.sin(pitch)) + 'px'
      node.classList.toggle('current', i === stop)
      node.classList.toggle('done', i < stop)
    } else {
      const [, x, y, z] = layout.marks[i - layout.stops.length]
      point = viewPoint(x, y + 0.41, z)
    }
    node.style.left = point[0] + 'px'
    node.style.top = point[1] + 'px'
  })
}
function tags() {
  pins.innerHTML =
    data.route
      .map((type, i) => {
        const [name, , color] = types[type]
        return (
          '<button class="stop" data-act="tile-' +
          i +
          '" style="--stop:' +
          color +
          '" aria-label="Stop ' +
          i +
          ', ' +
          name +
          '"><span>' +
          (i === 0 ? 'Start' : i === data.route.length - 1 ? 'Finish' : i) +
          '</span><b>' +
          name +
          '</b></button>'
        )
      })
      .join('') + layout.marks.map(([name]) => '<div class="landmark">' + name + '</div>').join('')
}
function bounds() {
  const box = [1e9, -1e9, 1e9, -1e9]
  const add = ([x, y, z], pad) => {
    const u = x * Math.cos(yaw) - z * Math.sin(yaw),
      v = y * Math.cos(pitch) - (x * Math.sin(yaw) + z * Math.cos(yaw)) * Math.sin(pitch)
    box[0] = Math.min(box[0], u - pad)
    box[1] = Math.max(box[1], u + pad)
    box[2] = Math.min(box[2], v - pad)
    box[3] = Math.max(box[3], v + pad)
  }
  layout.stops.forEach((p) => add(p, 2.1))
  layout.marks.forEach(([, ...p]) => add(p, 0.9))
  const [a, b, d, e] = box
  return { x: (a + b) / 2, y: (d + e) / 2, w: b - a, h: e - d }
}
function camera() {
  const w = innerWidth,
    h = innerHeight,
    portrait = w / h < 0.92
  const home = mode === 'home'
  const menuMobile = w / h < 1.04
  const ratio = Math.min(window.devicePixelRatio || 1, 1.8, 2350 / w, 1560 / h)
  const height = home ? (menuMobile ? Math.max((35 * h) / w, 46) : Math.max(21, (44 * h) / w)) : 0
  const offset = home ? (menuMobile ? 0 : -0.204) : 0
  const top = home ? (menuMobile ? -0.252 : -0.005) : -0.012
  // Outside the menu, frame the stops and landmarks of this particular board.
  let low = 0,
    side = offset
  if (home) span = height / zoom
  else {
    const f = bounds()
    span = Math.max(f.h / (mode === 'board' ? 0.69 : h < 620 ? 0.7 : 0.765), (f.w / 0.93) * (h / w)) / zoom
    low = f.y / span / zoom ** 2 - (mode === 'board' ? 0.02 / zoom : 0)
    side = f.x / ((span * w) / h) / zoom ** 2
  }
  env.setup(
    Math.floor(w * ratio),
    Math.floor(h * ratio),
    span,
    yaw,
    pitch,
    panX,
    home ? 1.39 : 0,
    panZ,
    side,
    home ? top : low,
  )
  pinLabels()
}
function placePawns(t) {
  const { trail, index } = layout
  const f = travel ? clamp((t - travel.when) / 330, 0, 1) : 1
  const from = travel ? index[travel.start] : index[stop],
    along = from + f * f * (3 - 2 * f) * (index[stop] - from),
    p = trail[Math.floor(along)],
    q = trail[Math.min(trail.length - 1, Math.floor(along) + 1)],
    k = along % 1
  const [x, y, z] = p.map((v, i) => v + k * (q[i] - v))
  const facing = f === 1 ? yaw : Math.atan2(q[0] - p[0], q[2] - p[2]) + (index[stop] < from ? Math.PI : 0)
  const size = mode === 'home' ? 1.15 : 0.835
  actors.forEach((actor, i) => {
    const side = (i - 0.5) * 1.55 * size
    const a = facing + (i === 0 ? 0.17 : -0.17)
    place(
      actor,
      x + side * Math.cos(yaw),
      y + 0.4 + Math.sin(Math.PI * f) * 0.26,
      z - side * Math.sin(yaw),
      a,
      size,
    )
    actor.pose(t / 1000 + i * 0.48, travel ? 1 : 0)
  })
  if (f === 1) travel = null
}
function frame(t) {
  requestAnimationFrame(frame)
  if (document.hidden) return
  if (model && el('figure')) {
    if (!dirty && (reduce.matches || t - last < 42)) return
    last = t
    model.rotation.y = angle + (reduce.matches || turning ? 0 : Math.sin(t * 0.0012) * 0.12)
    model.pose(t / 1000, 0)
    modelStage.draw()
    dirty = false
    return
  }
  if (
    !env ||
    !layout ||
    (!dirty && (reduce.matches || document.querySelector('.shade') || t - last < (travel ? 18 : 48)))
  )
    return
  last = t
  if (dirty) camera()
  placePawns(t)
  if (!reduce.matches) layout.moving.forEach((fn) => fn(t * 0.001))
  env.draw()
  dirty = false
}
function framePlayer() {
  const [x, , z] = layout.stops[stop]
  const factor = zoom < 2.5 ? 0.69 : 1
  panX = x * factor
  panZ = z * factor
}
function reset() {
  const home = mode === 'home'
  yaw = home ? 0.48 : 0.34
  pitch = home ? 0.61 : 0.9
  zoom = 1
  panX = panZ = 0
  if (!home && innerWidth / innerHeight < 0.92) {
    zoom = Math.max(1, Math.min(2.25, (0.89 * innerHeight) / innerWidth))
    if (zoom > 1) framePlayer()
  }
  dirty = true
}
function moveToCurrent() {
  ;[panX, , panZ] = layout.stops[stop]
  zoom = clamp((span * zoom) / 13.4, 1, 6)
  pitch = 0.74
  dirty = true
}
export function viewControl(action) {
  if (!env) return
  if (action === 'reset') reset()
  if (action === 'follow') moveToCurrent()
  if (action === 'plus' || action === 'minus')
    zoom = clamp(zoom * (action === 'plus' ? 1.32 : 1 / 1.32), 0.79, 6)
  if (action === 'turn') yaw += Math.PI / 4
  if (action === 'all') {
    reset()
    zoom = 1
    panX = panZ = 0
    pitch = 0.78
  }
  if (action === 'labels') pins.classList.toggle('show')
  dirty = true
}
export function walk(i) {
  if (!env) {
    stop = i
    fallback()
    return
  }
  travel = { start: stop, when: performance.now() }
  stop = i
  if (zoom > 1.1) framePlayer()
  dirty = true
}
function fallback() {
  document.body.classList.add('flat')
  el('fallback').style.backgroundImage = 'url(assets/' + data.city + '.webp)'
  pins.innerHTML = data.route
    .map((type, i) => {
      const [name, , color] = types[type]
      const row = Math.floor(i / 4),
        n = i % 4
      return (
        '<button style="top:' +
        (29 + row * 14) +
        '%;left:' +
        (14 + (row % 2 ? 3 - n : n) * 24) +
        '%;background:' +
        color +
        '" class="flatStop" data-act="tile-' +
        i +
        '">' +
        (i === stop ? 'You' : i) +
        '<small>' +
        name +
        '</small></button>'
      )
    })
    .join('')
}
export function display(next) {
  const first = !data.route
  const changed =
    first ||
    next.mode !== mode ||
    next.city !== data.city ||
    next.seed !== data.seed ||
    next.route.join() !== data.route.join()
  const swap = next.cast.join() != data.cast?.join()
  mode = next.mode
  data = next
  document.body.dataset.mode = mode
  const moved = next.pos !== stop
  if (moved) {
    travel = null
    stop = next.pos
  }
  if (!env && !still) {
    try {
      env = stage(can)
      requestAnimationFrame(frame)
    } catch (e) {
      still = true
      console.warn('Using the simplified board', e)
    }
  }
  if (!env) {
    fallback()
    return
  }
  if (changed || !layout) {
    if (layout) release(layout.group)
    layout = world(next.city, next.route, next.seed)
    env.scene.add(layout.group)
    env.light(layout.light)
    pins.className = ''
    tags()
    reset()
  } else if (moved && zoom > 1.1) framePlayer()
  if (swap) {
    actors.forEach(release)
    actors = next.cast.map((i) => character(i))
    actors.forEach((a) => env.scene.add(a))
  }
  if (changed || swap || moved) dirty = true
}
export function showPerson(i) {
  const container = el('figure')
  if (!container) return
  if (!env) {
    container.innerHTML = '<img src="assets/body' + i + '.webp" alt="">'
    return
  }
  if (!modelStage) {
    const canvas = document.createElement('canvas')
    try {
      modelStage = stage(canvas, false)
    } catch {
      container.innerHTML = '<img src="assets/body' + i + '.webp" alt="">'
      return
    }
    modelStage.setup(480, 530, 3.87, 0, 0.13, 0, 1.604, 0)
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId)
      turning = true
      baseAngle = angle - e.clientX * 0.021
    })
    canvas.addEventListener('pointermove', (e) => {
      if (turning) {
        angle = baseAngle + e.clientX * 0.021
        dirty = true
      }
    })
    canvas.addEventListener('lostpointercapture', () => (turning = false))
  }
  container.append(modelStage.renderer.domElement)
  if (model) release(model)
  model = character(i)
  modelStage.scene.add(model)
  angle = 0.34
  dirty = true
}
const wrap = el('diorama')
wrap.addEventListener('pointerdown', (e) => {
  if (mode === 'home' || !env) return
  pointer = {
    x: e.clientX,
    y: e.clientY,
    id: e.pointerId,
    yaw,
    pitch,
    panX,
    panZ,
    pan: e.shiftKey || e.button === 2,
  }
  drag = false
})
wrap.addEventListener('pointermove', (e) => {
  if (!pointer || pointer.id !== e.pointerId) return
  const dx = e.clientX - pointer.x,
    dy = e.clientY - pointer.y
  if (!drag && Math.hypot(dx, dy) < 5) return
  if (!drag) wrap.setPointerCapture(pointer.id)
  drag = true
  if (pointer.pan || (e.pointerType === 'touch' && zoom > 1.15)) {
    const s = span / innerHeight
    panX = clamp(pointer.panX - s * (dx * Math.cos(yaw) + (dy * Math.sin(yaw)) / Math.sin(pitch)), -15, 15)
    panZ = clamp(pointer.panZ - s * (-dx * Math.sin(yaw) + (dy * Math.cos(yaw)) / Math.sin(pitch)), -10, 10)
  } else {
    yaw = pointer.yaw - dx * 0.007
    pitch = clamp(pointer.pitch + dy * 0.005, 0.37, 1.39)
  }
  dirty = true
})
window.addEventListener('pointerup', () => (pointer = null))
wrap.addEventListener('pointercancel', () => (pointer = null))
wrap.addEventListener('contextmenu', (e) => e.preventDefault())
wrap.addEventListener(
  'wheel',
  (e) => {
    if (mode === 'home') return
    e.preventDefault()
    zoom = clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.79, 6)
    dirty = true
  },
  { passive: false },
)
window.addEventListener('resize', reset)
