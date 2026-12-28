// The action games. Each one is a small world with tick, draw and input handlers.
//   race   both players run their own copy at the same time: side by side on one screen, or one per device
//   arena  both players in one world on one screen
// run() puts a game on the screen and reports the scores.
const ink = '#123944',
  tau = Math.PI * 2
export const colours = ['#ff9d5c', '#4fc4b8']
// The same seed gives both players the same course.
const seeded = (n) => () => {
  n = (n + 0x6d2b79f5) | 0
  let t = Math.imul(n ^ (n >>> 15), 1 | n)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const ways = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }

/* ---------- Drawing ---------- */
const fill = (c, colour, line = 2.5) => {
  c.fillStyle = colour
  c.fill()
  if (line) {
    c.lineWidth = line
    c.strokeStyle = ink
    c.stroke()
  }
}
const box = (c, x, y, w, h, r, colour, line) => {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  fill(c, colour, line)
}
const ball = (c, x, y, r, colour, line) => {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  fill(c, colour, line)
}
const text = (c, words, x, y, size, colour = ink) => {
  c.font = size + 'px Game'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = colour
  c.fillText(words, x, y)
}
const sky = (c, a, b, h = 320) => {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, a)
  g.addColorStop(1, b)
  c.fillStyle = g
  c.fillRect(-10, -10, 460, h + 20)
}
const mango = (c, x, y, r, colour = '#ffb02e') => {
  c.save()
  c.translate(x, y)
  c.rotate(-0.5)
  c.beginPath()
  c.ellipse(0, 0, r, r * 0.78, 0, 0, tau)
  fill(c, colour)
  c.beginPath()
  c.ellipse(r * 0.95, -r * 0.45, r * 0.5, r * 0.2, -0.5, 0, tau)
  fill(c, '#4fae5c', 1.5)
  c.restore()
}
const chilli = (c, x, y, r) => {
  c.beginPath()
  c.moveTo(x - r * 0.5, y - r)
  c.quadraticCurveTo(x + r * 1.3, y - r * 0.6, x + r * 0.2, y + r * 1.1)
  c.quadraticCurveTo(x + r * 0.3, y, x - r * 0.5, y - r)
  fill(c, '#e2412e')
  c.beginPath()
  c.moveTo(x - r * 0.4, y - r)
  c.lineTo(x - r * 0.7, y - r * 1.5)
  c.lineWidth = 4
  c.strokeStyle = '#3f9a4d'
  c.stroke()
}

/* ---------- Races: 320 by 320 ---------- */
// g has: rand, add(points), hurt() (one of three lives), end(), beep(pitch), pop(words, x, y), face(c, x, y, r),
// colour, steer (−1, 0 or 1 while a key is held) and t (seconds since the start)
const race = {
  tower: {
    time: 40,
    make(g) {
      const floors = [{ x: 95, w: 130 }]
      let x = 0,
        way = 1,
        cam = 0,
        falling = []
      const top = () => floors.at(-1)
      return {
        tick(dt) {
          x += way * dt * (135 + floors.length * 9)
          if (x > 320 - top().w || x < 0) {
            way *= -1
            x = clamp(x, 0, 320 - top().w)
          }
          cam += (Math.max(0, floors.length * 24 - 150) - cam) * dt * 6
          falling.forEach((f) => ((f.v += 900 * dt), (f.y += f.v * dt)))
          falling = falling.filter((f) => f.y < 400)
        },
        tap() {
          const t = top(),
            y = 286 - floors.length * 24 + cam,
            from = Math.max(x, t.x),
            to = Math.min(x + t.w, t.x + t.w)
          if (to - from < 4) {
            falling.push({ x, w: t.w, y, v: 0 })
            g.hurt()
          } else if (Math.abs(x - t.x) < 5) {
            floors.push({ x: t.x, w: Math.min(140, t.w + 6) })
            g.add(15)
            g.pop('Perfect!', 160, y - 14)
            g.beep(620 + floors.length * 18)
          } else {
            falling.push({ x: x < t.x ? x : to, w: Math.abs(x - t.x), y, v: 0 })
            floors.push({ x: from, w: to - from })
            g.add(10)
            g.beep(420 + floors.length * 12)
          }
          way = floors.length % 2 ? 1 : -1
          x = way > 0 ? 0 : 320 - top().w
        },
        draw(c) {
          sky(c, '#9adcf0', '#fdf1cf')
          for (let i = 0; i < 6; i++)
            ball(c, (i * 71 + 30) % 330, (60 + i * 47 + cam * 0.4) % 340, 20, '#ffffff90', 0)
          c.fillStyle = '#8cc979'
          c.fillRect(0, 310 + cam, 320, 60)
          const block = (b, y, i) => {
            box(c, b.x, y, b.w, 24, 4, i % 2 ? '#fff4dc' : g.colour)
            c.fillStyle = '#12394455'
            for (let k = b.x + 8; k < b.x + b.w - 11; k += 18) c.fillRect(k, y + 8, 8, 9)
          }
          floors.forEach((f, i) => block(f, 286 - i * 24 + cam, i))
          falling.forEach((f) => block(f, f.y, 1))
          block({ x, w: top().w }, 286 - floors.length * 24 + cam, floors.length)
        },
        at: () => [300, clamp(286 - floors.length * 24 + cam, 20, 300)],
      }
    },
  },
  kite: {
    time: 40,
    make(g) {
      let y = 150,
        v = 0,
        safe = 0,
        next = 330
      let gates = []
      return {
        tick(dt) {
          const speed = 125 + g.t * 2.2
          v += 640 * dt
          y += v * dt
          if (y > 306 || y < 8) {
            y = clamp(y, 8, 306)
            v = y > 100 ? -230 : 0
          }
          safe -= dt
          next -= speed * dt
          if (next < 0) {
            next += 165
            gates.push({ x: 350, gap: Math.max(92, 122 - g.t), y: 85 + g.rand() * 150, done: false })
          }
          for (const p of gates) {
            p.x -= speed * dt
            if (safe < 0 && Math.abs(p.x - 80) < 32 && Math.abs(y - p.y) > p.gap / 2 - 11) {
              safe = 1.3
              g.hurt()
            }
            if (!p.done && p.x < 50) {
              p.done = true
              g.add(10)
              g.beep(600)
            }
          }
          gates = gates.filter((p) => p.x > -40)
        },
        tap() {
          v = -222
        },
        draw(c) {
          sky(c, '#7fd0ee', '#ffe9bd')
          c.fillStyle = '#f6c98a'
          for (let i = 0; i < 9; i++) {
            const h = 30 + ((i * 53) % 40)
            c.fillRect(((((i * 48 - g.t * 22) % 400) + 440) % 432) - 50, 320 - h, 42, h)
          }
          for (const p of gates)
            for (const [top, h] of [
              [-8, p.y - p.gap / 2 + 8],
              [p.y + p.gap / 2, 340],
            ]) {
              box(c, p.x - 21, top, 42, h, 5, '#f08a5d')
              c.fillStyle = '#fff2cc'
              for (let k = top + (top < 0 ? h - 24 : 12); k > -20 && k < 316; k += top < 0 ? -26 : 26) {
                c.fillRect(p.x - 12, k, 8, 11)
                c.fillRect(p.x + 4, k, 8, 11)
              }
            }
          if (safe > 0 && Math.floor(safe * 9) % 2) return
          c.beginPath()
          c.moveTo(66, y + 16)
          for (let i = 1; i < 7; i++) c.lineTo(66 - i * 11, y + 20 + Math.sin(g.t * 9 + i) * 7)
          c.lineWidth = 3
          c.strokeStyle = ink
          c.stroke()
          c.save()
          c.translate(80, y)
          c.rotate(clamp(v / 900, -0.4, 0.5))
          c.beginPath()
          c.moveTo(0, -27)
          c.lineTo(23, 0)
          c.lineTo(0, 27)
          c.lineTo(-23, 0)
          c.closePath()
          fill(c, g.colour)
          c.restore()
          g.face(c, 80, y, 12)
        },
        at: () => [80, y],
      }
    },
  },
  traffic: {
    time: 40,
    make(g) {
      let lane = 1,
        x = 160,
        safe = 0,
        gap = 0,
        free = 1,
        road = 0,
        far = 0
      let cars = []
      const lanes = [70, 160, 250],
        go = (n) => (lane = clamp(lane + n, 0, 2))
      return {
        tick(dt) {
          const speed = 165 + g.t * 4.5
          x += (lanes[lane] - x) * Math.min(1, dt * 16)
          road = (road + speed * dt) % 60
          safe -= dt
          far += dt
          if (far > 1) {
            far -= 1
            g.add(1)
          }
          gap -= speed * dt
          if (gap < 0) {
            // Rows spread out as you speed up, and the gap is never more than one lane away.
            gap += 135 + g.t * 2.4
            free = clamp(free + Math.floor(g.rand() * 3) - 1, 0, 2)
            const both = g.rand() < 0.55,
              other = (free + 1 + Math.floor(g.rand() * 2)) % 3
            lanes.forEach((_, i) => {
              const type = Math.floor(g.rand() * 4)
              if (i !== free && (both || i === other)) cars.push({ i, y: -40, type })
              else if (i === free && g.rand() < 0.7) cars.push({ i, y: -40, coin: true })
            })
          }
          for (const k of cars) {
            k.y += speed * dt
            if (k.gone || Math.abs(k.y - 262) > (k.coin ? 26 : 42) || Math.abs(lanes[k.i] - x) > 38) continue
            if (k.coin) {
              k.gone = true
              g.add(10)
              g.beep(820)
            } else if (safe < 0) {
              safe = 1.4
              g.hurt()
            }
          }
          cars = cars.filter((k) => k.y < 370 && !k.gone)
        },
        dir: (d) => (d === 'left' ? go(-1) : d === 'right' ? go(1) : 0),
        tap: (px) => px !== undefined && go(px < 160 ? -1 : 1),
        draw(c) {
          c.fillStyle = '#8cc979'
          c.fillRect(0, 0, 320, 320)
          c.fillStyle = '#5b6872'
          c.fillRect(22, 0, 276, 320)
          c.fillStyle = '#fff'
          for (const px of [115, 205]) for (let k = -60; k < 330; k += 60) c.fillRect(px - 2, k + road, 4, 30)
          for (const k of cars) {
            const cx = lanes[k.i]
            if (k.coin) {
              ball(c, cx, k.y, 13, '#ffc02e')
              text(c, '₹', cx, k.y + 1, 18)
              continue
            }
            const [w, h, colour] = [
              [44, 70, '#e2574c'],
              [44, 56, '#ffcf3f'],
              [48, 78, '#4a8fd1'],
              [40, 58, '#f3f0e4'],
            ][k.type]
            box(c, cx - w / 2, k.y - h / 2, w, h, 9, colour)
            box(c, cx - w / 2 + 6, k.y + h / 2 - 22, w - 12, 11, 3, '#bfe6ef', 1.5)
          }
          if (safe > 0 && Math.floor(safe * 9) % 2) return
          box(c, x - 20, 234, 40, 54, 14, g.colour)
          box(c, x - 14, 241, 28, 9, 4, '#bfe6ef', 1.5)
          g.face(c, x, 266, 14)
        },
        at: () => [x, 266],
      }
    },
  },
  cricket: {
    time: 45,
    make(g) {
      let n = 0,
        now = -1,
        long = 1,
        bend = 0,
        swung = 0,
        hit = null
      const bowl = () => {
        now = -0.7
        long = 0.62 + g.rand() * 0.75
        bend = (g.rand() - 0.5) * 120
        hit = null
        swung = 0
        n++
      }
      bowl()
      const wide = (f) => 160 + Math.sin(f * Math.PI) * bend
      return {
        tick(dt) {
          now += dt
          if (swung) swung += dt
          if (hit) {
            hit.t += dt
            if (hit.t > 0.9) next()
          } else if (now > long + 0.24) {
            g.hurt()
            g.pop('Bowled!', 160, 150)
            next()
          }
          function next() {
            if (n >= 10) g.end()
            else bowl()
          }
        },
        tap() {
          if (hit || swung || now < 0) return
          swung = 0.01
          const off = Math.abs(now - long)
          const runs = off < 0.05 ? 6 : off < 0.1 ? 4 : off < 0.15 ? 2 : off < 0.21 ? 1 : 0
          if (!runs) return
          hit = { t: 0, runs, a: -Math.PI / 2 + clamp((now - long) * 8, -1.1, 1.1) }
          g.add(runs)
          g.pop(runs > 3 ? runs + '!' : '+' + runs, 160, 130)
          g.beep(380 + runs * 80)
        },
        draw(c) {
          c.fillStyle = '#7cc26c'
          c.fillRect(0, 0, 320, 320)
          ball(c, 160, 170, 150, '#8fd07c', 0)
          c.beginPath()
          c.moveTo(130, 30)
          c.lineTo(190, 30)
          c.lineTo(215, 320)
          c.lineTo(105, 320)
          fill(c, '#e9cf97', 0)
          for (const k of [-9, 0, 9]) box(c, 158 + k, 278, 4, 30, 1, '#fff7e0', 1.5)
          c.fillStyle = '#ffffff90'
          c.fillRect(112, 255, 96, 3)
          const f = clamp(now / long, 0, 1.25)
          if (hit) {
            const r = hit.t * (hit.runs > 3 ? 330 : 190)
            ball(
              c,
              160 + Math.cos(hit.a) * r,
              256 + Math.sin(hit.a) * r,
              7 + Math.sin(hit.t * 3.4) * 7,
              '#d8432b',
            )
          } else if (now > 0) ball(c, wide(f), 40 + f * 216, 5 + f * 4, '#d8432b')
          // The bat
          c.save()
          c.translate(196, 252)
          c.rotate(swung ? -Math.min(2.1, swung * 16) : 0.5)
          box(c, -5, -2, 10, 20, 3, '#6b4b2e')
          box(c, -9, 16, 18, 42, 6, '#f5dca4')
          c.restore()
          g.face(c, 212, 246, 21)
          text(c, 'Ball ' + n + ' of 10', 56, 303, 21)
        },
      }
    },
  },
  catch: {
    time: 30,
    make(g) {
      let x = 160,
        next = 0,
        aim = null
      let drops = []
      return {
        tick(dt) {
          if (g.steer) {
            x += g.steer * 330 * dt
            aim = null
          } else if (aim !== null) x += clamp(aim - x, -620 * dt, 620 * dt)
          x = clamp(x, 30, 290)
          next -= dt
          if (next < 0) {
            next = 0.62 - g.t * 0.009
            const r = g.rand()
            drops.push({
              x: 24 + g.rand() * 272,
              y: -20,
              v: 125 + g.rand() * 70 + g.t * 3,
              type: r < 0.27 ? 'hot' : r < 0.36 ? 'gold' : 'mango',
            })
          }
          for (const d of drops) {
            d.y += d.v * dt
            if (d.y < 262 || d.y > 292 || Math.abs(d.x - x) > 38) continue
            d.gone = true
            if (d.type === 'hot') {
              g.add(-20)
              g.pop('−20', d.x, 235)
              g.beep(150)
            } else {
              g.add(d.type === 'gold' ? 30 : 10)
              g.beep(d.type === 'gold' ? 990 : 640)
              if (d.type === 'gold') g.pop('+30', d.x, 235)
            }
          }
          drops = drops.filter((d) => !d.gone && d.y < 350)
        },
        tap: (px) => px !== undefined && (aim = px),
        drag: (px) => (aim = px),
        draw(c) {
          sky(c, '#bfeaf2', '#fbf3d3')
          for (const [bx, r] of [
            [20, 62],
            [110, 48],
            [205, 56],
            [300, 64],
          ])
            ball(c, bx, -12, r, '#63b36a', 0)
          c.fillStyle = '#d7b26d'
          c.fillRect(0, 304, 320, 20)
          for (const d of drops)
            if (d.type === 'hot') chilli(c, d.x, d.y, 13)
            else mango(c, d.x, d.y, 14, d.type === 'gold' ? '#fff06a' : '#ffa52e')
          c.beginPath()
          c.moveTo(x - 36, 272)
          c.lineTo(x + 36, 272)
          c.lineTo(x + 26, 306)
          c.lineTo(x - 26, 306)
          c.closePath()
          fill(c, g.colour)
          g.face(c, x, 288, 13)
        },
        at: () => [x, 288],
      }
    },
  },
  swat: {
    time: 30,
    make(g) {
      let next = 0.3
      const spots = Array.from({ length: 9 }, () => null)
      const mid = (i) => [58 + (i % 3) * 102, 72 + Math.floor(i / 3) * 98]
      return {
        tick(dt) {
          next -= dt
          if (next < 0) {
            next = 0.62 - g.t * 0.012
            const i = Math.floor(g.rand() * 9),
              bee = g.rand() < 0.22,
              long = 1.15 - g.t * 0.014
            if (!spots[i]) spots[i] = { t: 0, bee, long }
          }
          spots.forEach((m, i) => {
            if (m && (m.t += dt) > (m.hit ? m.hit + 0.25 : m.long)) spots[i] = null
          })
        },
        tap(x, y) {
          if (x === undefined) return
          const i = spots.findIndex((_, i) => Math.hypot(x - mid(i)[0], y - mid(i)[1]) < 48),
            m = spots[i]
          if (!m || m.hit) return
          m.hit = m.t
          g.add(m.bee ? -20 : 10)
          g.beep(m.bee ? 130 : 680)
          g.pop(m.bee ? 'Ouch!' : '+10', ...mid(i))
        },
        draw(c) {
          sky(c, '#51618f', '#8b7fb0')
          for (let i = 0; i < 9; i++) {
            const [x, y] = mid(i),
              m = spots[i]
            ball(c, x, y, 40, '#3b4772', 2)
            if (!m) continue
            const grow = Math.min(1, m.t * 9, (m.long - m.t) * 9 + 0.2)
            c.save()
            c.translate(x + Math.sin(m.t * 30) * 2, y)
            c.scale(grow, m.hit ? 0.3 : grow)
            for (const s of [-1, 1]) {
              c.beginPath()
              c.ellipse(s * 17, -12, 17, 9, s * -0.5 + Math.sin(m.t * 60) * 0.3, 0, tau)
              fill(c, '#e4f3fadd', 2)
            }
            ball(c, 0, 0, m.bee ? 19 : 14, m.bee ? '#ffc02e' : '#d9dde6')
            if (m.bee)
              for (const k of [-6, 4]) {
                c.fillStyle = ink
                c.fillRect(-17, k, 34, 5)
              }
            else {
              c.beginPath()
              c.moveTo(0, 13)
              c.lineTo(0, 29)
              for (const s of [-1, 1]) {
                c.moveTo(s * 9, 9)
                c.lineTo(s * 19, 25)
              }
              c.lineWidth = 2.5
              c.strokeStyle = ink
              c.stroke()
            }
            for (const s of [-6, 6]) ball(c, s, -5, 4.5, '#fff', 1.5)
            c.restore()
          }
        },
      }
    },
  },
  bricks: {
    time: 45,
    make(g) {
      const looks = ['#f0705d', '#ffb545', '#69bf79', '#6fa8ea']
      let x = 160,
        aim = null,
        bricks = [],
        wall = 0
      const b = {}
      const serve = () => Object.assign(b, { x, y: 240, vx: (g.rand() - 0.5) * 150, vy: -230, wait: 0.5 })
      const build = () => {
        wall++
        for (let i = 0; i < 28; i++)
          bricks.push({
            x: 13 + (i % 7) * 42,
            y: 34 + Math.floor(i / 7) * 21,
            look: looks[Math.floor(i / 7)],
          })
      }
      build()
      serve()
      return {
        tick(dt) {
          if (g.steer) {
            x += g.steer * 360 * dt
            aim = null
          } else if (aim !== null) x += clamp(aim - x, -700 * dt, 700 * dt)
          x = clamp(x, 36, 284)
          if ((b.wait -= dt) > 0) {
            b.x = x
            return
          }
          const speed = 250 + g.t * 2 + wall * 15,
            now = Math.hypot(b.vx, b.vy)
          for (let i = 0; i < 3; i++) {
            const k = ((speed / now) * dt) / 3
            b.x += b.vx * k
            const side = bricks.find((r) => Math.abs(b.x - r.x - 21) < 28 && Math.abs(b.y - r.y - 10) < 17)
            if (side) b.vx = -b.vx
            b.y += b.vy * k
            const flat =
              !side && bricks.find((r) => Math.abs(b.x - r.x - 21) < 28 && Math.abs(b.y - r.y - 10) < 17)
            if (flat) b.vy = -b.vy
            const hit = side || flat
            if (hit) {
              bricks = bricks.filter((r) => r !== hit)
              g.add(10)
              g.beep(500 + (180 - hit.y) * 2)
            }
            if (b.x < 8 || b.x > 312) {
              b.x = clamp(b.x, 8, 312)
              b.vx = -b.vx
            }
            if (b.y < 8) b.vy = Math.abs(b.vy)
            if (b.vy > 0 && b.y > 272 && b.y < 290 && Math.abs(b.x - x) < 42) {
              const a = ((b.x - x) / 42) * 1.05
              b.vx = Math.sin(a) * 240
              b.vy = -Math.cos(a) * 240
              g.beep(330)
            }
          }
          if (b.y > 330) {
            g.hurt()
            serve()
          }
          if (!bricks.length) {
            g.add(50)
            g.pop('Cleared! +50', 160, 150)
            build()
            serve()
          }
        },
        tap: (px) => px !== undefined && (aim = px),
        drag: (px) => (aim = px),
        draw(c) {
          sky(c, '#233a63', '#43649b')
          for (const r of bricks) box(c, r.x + 1, r.y + 1, 40, 19, 4, r.look, 2)
          box(c, x - 36, 280, 72, 14, 7, g.colour)
          g.face(c, x, 300, 12)
          ball(c, b.x, b.y, 8, '#fff8dd')
        },
        at: () => [x, 300],
      }
    },
  },
  hop: {
    time: 45,
    make(g) {
      // Heights grow upwards. The first step is under your feet.
      let x = 160,
        y = 0,
        v = 420,
        cam = 0,
        best = 0,
        paid = 0,
        aim = null
      const steps = [{ x: 160, y: 0, w: 320 }]
      const more = () => {
        while (steps.at(-1).y < cam + 420) {
          const last = steps.at(-1),
            n = steps.length
          steps.push({
            x: 40 + g.rand() * 240,
            // A jump reaches 105, so every step is within reach.
            y: last.y + 50 + 22 * g.rand() + Math.min(16, n * 0.3),
            w: Math.max(46, 78 - n * 0.6),
            slide: n > 8 && g.rand() < 0.3 ? 45 + g.rand() * 40 : 0,
            spring: g.rand() < 0.1,
          })
        }
      }
      more()
      return {
        tick(dt) {
          if (g.steer) {
            x += g.steer * 250 * dt
            aim = null
          } else if (aim !== null) x += clamp(aim - x, -420 * dt, 420 * dt)
          x = clamp(x, 14, 306)
          for (const p of steps)
            if (p.slide) {
              p.x += p.slide * dt
              if (p.x < 40 || p.x > 280) {
                p.x = clamp(p.x, 40, 280)
                p.slide = -p.slide
              }
            }
          const old = y
          v -= 860 * dt
          y += v * dt
          if (v < 0)
            for (const p of steps)
              if (old >= p.y && y <= p.y && Math.abs(x - p.x) < p.w / 2 + 9) {
                y = p.y
                v = p.spring ? 660 : 425
                g.beep(p.spring ? 820 : 400)
                best = Math.max(best, y)
                break
              }
          const n = Math.floor(best / 10)
          if (n > paid) {
            g.add(n - paid)
            paid = n
          }
          cam = Math.max(cam, y - 170)
          more()
          while (steps.length > 12 && steps[1].y < cam - 60) steps.shift()
          if (y < cam - 50) {
            g.hurt()
            const p = steps.find((q) => q.y > cam + 20)
            x = p.x
            y = p.y + 4
            v = 425
            aim = null
          }
        },
        tap: (px) => px !== undefined && (aim = px),
        drag: (px) => (aim = px),
        draw(c) {
          sky(c, '#a8def2', '#fff0cc')
          for (let i = 0; i < 6; i++)
            ball(c, (i * 83 + 40) % 330, ((i * 71 + cam * 0.3) % 380) - 20, 18, '#ffffffa0', 0)
          for (const p of steps) {
            const py = 290 - (p.y - cam)
            box(c, p.x - p.w / 2, py, p.w, 12, 6, p.slide ? '#8fc7f2' : '#69bf79')
            if (p.spring) box(c, p.x - 9, py - 7, 18, 8, 3, '#f0705d', 2)
          }
          const py = 290 - (y - cam)
          box(c, x - 11, py - 16, 22, 15, 6, g.colour)
          g.face(c, x, py - 25, 15)
        },
        at: () => [x, clamp(265 - (y - cam), 10, 310)],
      }
    },
  },
  // Only used on the way to the hospital
  mash: {
    time: 6,
    make(g) {
      let taps = 0,
        x = 30,
        jump = 0
      return {
        tick(dt) {
          x += (30 + Math.min(1, taps / 45) * 235 - x) * dt * 8
          jump = Math.max(0, jump - dt * 6)
        },
        tap() {
          taps++
          jump = 1
          g.add(1)
          g.beep(300 + (taps % 8) * 40)
        },
        draw(c) {
          sky(c, '#31406f', '#f2a97a')
          c.fillStyle = '#5b6872'
          c.fillRect(0, 220, 320, 100)
          c.fillStyle = '#fff'
          for (let k = 0; k < 6; k++) c.fillRect(((((k * 64 - x * 3) % 384) + 384) % 384) - 40, 266, 34, 5)
          box(c, 262, 130, 70, 92, 5, '#fffaf0')
          text(c, '+', 292, 165, 56, '#e2412e')
          const y = 232 - jump * 9
          box(c, x - 26, y - 26, 58, 30, 9, '#ffcf3f')
          box(c, x - 14, y - 44, 34, 22, 8, '#fff4c9')
          g.face(c, x + 3, y - 30, 12)
          ball(c, x - 12, y + 6, 8, ink, 0)
          ball(c, x + 20, y + 6, 8, ink, 0)
          text(c, 'TAP! TAP! TAP!', 160, 70, 46 + jump * 6, '#fff3c4')
        },
      }
    },
  },
  snake: {
    time: 45,
    make(g) {
      const size = 14
      let body, way, turns, clock, pause, food
      const reset = () => {
        body = [
          [4, 7],
          [3, 7],
          [2, 7],
        ]
        way = [1, 0]
        turns = []
        clock = 0
        pause = 0.6
      }
      const feed = () => {
        do food = [Math.floor(g.rand() * size), Math.floor(g.rand() * size)]
        while (body.some((b) => b[0] === food[0] && b[1] === food[1]))
      }
      reset()
      feed()
      const dir = (d) => {
        const [x, y] = ways[d],
          [lx, ly] = turns.at(-1) || way
        if (turns.length < 3 && (x ? !lx : !ly)) turns.push([x, y])
      }
      let from = null
      return {
        tick(dt) {
          if ((pause -= dt) > 0) return
          clock += dt
          const beat = Math.max(0.085, 0.15 - body.length * 0.003)
          if (clock < beat) return
          clock -= beat
          way = turns.shift() || way
          const head = [body[0][0] + way[0], body[0][1] + way[1]]
          if (
            Math.min(...head) < 0 ||
            Math.max(...head) >= size ||
            body.slice(0, -1).some((b) => b[0] === head[0] && b[1] === head[1])
          ) {
            g.hurt()
            return reset()
          }
          body.unshift(head)
          if (head[0] === food[0] && head[1] === food[1]) {
            g.add(10)
            g.beep(500 + body.length * 20)
            feed()
          } else body.pop()
        },
        dir,
        tap: (x, y) => (from = x === undefined ? null : [x, y]),
        drag(x, y) {
          if (!from) return
          const dx = x - from[0],
            dy = y - from[1]
          if (Math.hypot(dx, dy) < 20) return
          dir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
          from = [x, y]
        },
        draw(c) {
          c.fillStyle = '#cfe8a4'
          c.fillRect(0, 0, 320, 320)
          c.fillStyle = '#c3df94'
          for (let i = 0; i < size * size; i++)
            if ((i + Math.floor(i / size)) % 2)
              c.fillRect(6 + (i % size) * 22, 6 + Math.floor(i / size) * 22, 22, 22)
          mango(c, 17 + food[0] * 22, 17 + food[1] * 22, 10)
          ;[...body].reverse().forEach(([x, y]) => box(c, 7 + x * 22, 7 + y * 22, 20, 20, 7, g.colour))
          g.face(c, 17 + body[0][0] * 22, 17 + body[0][1] * 22, 14)
        },
      }
    },
  },
  maze: {
    time: 45,
    make(g) {
      let n, open, at, held, steps, wait
      const build = (size) => {
        n = size
        // Each cell keeps the neighbours it's joined to.
        open = Array.from({ length: n * n }, () => new Set())
        const seen = new Set([0]),
          stack = [0]
        while (stack.length) {
          const c = stack.at(-1),
            free = Object.values(ways)
              .filter(([dx, dy]) => {
                const x = (c % n) + dx,
                  y = Math.floor(c / n) + dy
                return x >= 0 && y >= 0 && x < n && y < n && !seen.has(y * n + x)
              })
              .map(([dx, dy]) => c + dx + dy * n)
          if (!free.length) {
            stack.pop()
            continue
          }
          const to = free[Math.floor(g.rand() * free.length)]
          open[c].add(to)
          open[to].add(c)
          seen.add(to)
          stack.push(to)
        }
        at = 0
        steps = [0]
        held = null
        wait = 0
      }
      build(6)
      const go = (to) => {
        if (!open[at].has(to)) return false
        at = to
        steps.push(at)
        if (at === n * n - 1) {
          g.add(10 * n)
          g.pop('Out!', 160, 150)
          g.beep(880)
          build(Math.min(11, n + 1))
          return false
        }
        return true
      }
      return {
        tick(dt) {
          if (!held || (wait -= dt) > 0) return
          wait = 0.045
          const [tx, ty] = held,
            x = at % n,
            y = Math.floor(at / n),
            dx = tx - x,
            dy = ty - y,
            sideways = dx && at + Math.sign(dx),
            along = dy && at + Math.sign(dy) * n
          if (Math.abs(dx) >= Math.abs(dy)) dx && (go(sideways) || (dy && go(along)))
          else go(along) || (dx && go(sideways))
        },
        dir: (d) => go(at + ways[d][0] + ways[d][1] * n),
        tap(x, y) {
          if (x !== undefined) this.drag(x, y)
        },
        drag(x, y) {
          const k = 304 / n
          held = [clamp(Math.floor((x - 8) / k), 0, n - 1), clamp(Math.floor((y - 8) / k), 0, n - 1)]
        },
        lift: () => (held = null),
        draw(c) {
          c.fillStyle = '#fff3cf'
          c.fillRect(0, 0, 320, 320)
          const k = 304 / n,
            mid = (i) => [8 + ((i % n) + 0.5) * k, 8 + (Math.floor(i / n) + 0.5) * k]
          c.beginPath()
          steps.forEach((i) => c.lineTo(...mid(i)))
          c.lineWidth = k * 0.34
          c.lineCap = c.lineJoin = 'round'
          c.strokeStyle = g.colour + '70'
          c.stroke()
          ball(c, ...mid(n * n - 1), k * 0.32, '#ffc02e')
          c.beginPath()
          for (let i = 0; i < n * n; i++) {
            const x = 8 + (i % n) * k,
              y = 8 + Math.floor(i / n) * k
            if (i % n < n - 1 && !open[i].has(i + 1)) {
              c.moveTo(x + k, y)
              c.lineTo(x + k, y + k)
            }
            if (i < n * (n - 1) && !open[i].has(i + n)) {
              c.moveTo(x, y + k)
              c.lineTo(x + k, y + k)
            }
          }
          c.rect(8, 8, 304, 304)
          c.lineWidth = 4
          c.strokeStyle = ink
          c.stroke()
          g.face(c, ...mid(at), k * 0.36)
        },
      }
    },
  },
  slice: {
    time: 30,
    make(g) {
      let next = 0.2,
        trail = [],
        fruit = [],
        bits = [],
        last = null
      const looks = ['#ffa52e', '#6fc36a', '#e85f7d', '#b48cf0']
      return {
        tick(dt) {
          next -= dt
          if (next < 0) {
            next = 0.95 - g.t * 0.013
            const many = 1 + Math.floor(g.rand() * (g.t > 12 ? 3 : 2))
            for (let i = 0; i < many; i++) {
              const x = 50 + g.rand() * 220
              fruit.push({
                x,
                y: 340,
                vx: (160 - x) * (0.2 + g.rand() * 0.5),
                vy: -(395 + g.rand() * 90),
                hot: g.rand() < 0.2,
                look: looks[Math.floor(g.rand() * 4)],
              })
            }
          }
          for (const f of [...fruit, ...bits]) {
            f.vy += 420 * dt
            f.x += f.vx * dt
            f.y += f.vy * dt
          }
          fruit = fruit.filter((f) => !f.cut && f.y < 370)
          bits = bits.filter((f) => f.y < 370)
          trail = trail.filter((p) => g.t - p[2] < 0.13)
        },
        tap: (x, y) => (last = x === undefined ? null : [x, y]),
        drag(x, y) {
          if (last) {
            const [ax, ay] = last,
              dx = x - ax,
              dy = y - ay,
              long = dx * dx + dy * dy || 1
            for (const f of fruit) {
              const k = clamp(((f.x - ax) * dx + (f.y - ay) * dy) / long, 0, 1)
              if (f.cut || Math.hypot(f.x - ax - dx * k, f.y - ay - dy * k) > 25) continue
              f.cut = true
              g.add(f.hot ? -30 : 10)
              g.beep(f.hot ? 130 : 700)
              if (f.hot) g.pop('−30', f.x, f.y)
              else for (const s of [-1, 1]) bits.push({ ...f, vx: f.vx + s * 70, vy: -60, s })
            }
          }
          last = [x, y]
          trail.push([x, y, g.t])
        },
        lift: () => (last = null),
        draw(c) {
          sky(c, '#8a5a3c', '#6c432b')
          c.strokeStyle = '#5a3823'
          c.lineWidth = 3
          for (let k = 40; k < 320; k += 56) {
            c.beginPath()
            c.moveTo(0, k)
            c.lineTo(320, k)
            c.stroke()
          }
          for (const f of fruit) {
            if (f.hot) {
              ball(c, f.x, f.y, 17, '#39424e')
              text(c, '!', f.x, f.y + 1, 30, '#ff6b4a')
            } else {
              ball(c, f.x, f.y, 19, f.look)
              ball(c, f.x - 6, f.y - 7, 4, '#ffffffa0', 0)
            }
          }
          for (const b of bits) {
            c.beginPath()
            c.arc(b.x, b.y, 18, b.s > 0 ? -1.4 : 1.7, b.s > 0 ? 1.7 : 4.9)
            c.closePath()
            fill(c, b.look)
          }
          if (trail.length < 2) return
          c.beginPath()
          trail.forEach(([x, y]) => c.lineTo(x, y))
          c.lineWidth = 6
          c.lineCap = 'round'
          c.strokeStyle = '#fff'
          c.stroke()
        },
      }
    },
  },
  carrom: {
    time: 60,
    make(g) {
      const holes = [
        [24, 24],
        [296, 24],
        [24, 296],
        [296, 296],
      ]
      const coins = [{ x: 160, y: 140, r: 10, look: '#e2412e', worth: 30 }]
      for (let i = 0; i < 8; i++)
        coins.push({
          x: 160 + Math.cos((i * tau) / 8) * 28,
          y: 140 + Math.sin((i * tau) / 8) * 28,
          r: 10,
          look: i % 2 ? '#fff4dc' : '#3b3f46',
          worth: 10,
        })
      const me = { r: 13, look: g.colour, striker: true }
      let shots = 6,
        moving = false,
        pull = null
      const place = (x) => Object.assign(me, { x: clamp(x, 70, 250), y: 254, vx: 0, vy: 0, gone: false })
      for (const k of coins) k.vx = k.vy = 0
      place(160)
      const step = (dt) => {
        const live = [me, ...coins].filter((k) => !k.gone)
        for (const k of live) {
          k.x += k.vx * dt
          k.y += k.vy * dt
          for (const [p, v] of [
            ['x', 'vx'],
            ['y', 'vy'],
          ])
            if (k[p] < 14 + k.r || k[p] > 306 - k.r) {
              k[p] = clamp(k[p], 14 + k.r, 306 - k.r)
              k[v] *= -0.82
            }
          const speed = Math.hypot(k.vx, k.vy),
            slow = speed ? Math.max(0, speed - 235 * dt) / speed : 0
          k.vx *= slow
          k.vy *= slow
          if (holes.some(([x, y]) => Math.hypot(k.x - x, k.y - y) < 17)) {
            k.gone = true
            k.vx = k.vy = 0
            g.add(k.striker ? -10 : k.worth)
            g.pop(k.striker ? '−10' : '+' + k.worth, clamp(k.x, 40, 280), clamp(k.y, 40, 280))
            g.beep(k.striker ? 150 : 760)
          }
        }
        live.forEach((a, i) =>
          live.slice(i + 1).forEach((b) => {
            const dx = b.x - a.x,
              dy = b.y - a.y,
              d = Math.hypot(dx, dy) || 1
            if (d >= a.r + b.r || a.gone || b.gone) return
            const nx = dx / d,
              ny = dy / d,
              over = (a.r + b.r - d) / 2,
              hit = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
            a.x -= nx * over
            a.y -= ny * over
            b.x += nx * over
            b.y += ny * over
            if (hit <= 0) return
            const push = hit * 0.95
            a.vx -= push * nx
            a.vy -= push * ny
            b.vx += push * nx
            b.vy += push * ny
          }),
        )
      }
      return {
        tick(dt) {
          if (!moving) {
            if (g.steer) place(me.x + g.steer * 150 * dt)
            return
          }
          for (let i = 0; i < 4; i++) step(dt / 4)
          if ([me, ...coins].some((k) => !k.gone && Math.hypot(k.vx, k.vy) > 3)) return
          moving = false
          if (!shots || coins.every((k) => k.gone)) return g.end()
          place(160)
        },
        tap(x, y) {
          if (moving || x === undefined) return
          if (Math.hypot(x - me.x, y - me.y) < 32) pull = [x, y]
          else if (y > 220) place(x)
        },
        drag(x, y) {
          if (pull) pull = [x, y]
        },
        lift() {
          if (!pull) return
          const dx = me.x - pull[0],
            dy = me.y - pull[1],
            d = Math.hypot(dx, dy)
          pull = null
          if (d < 12) return
          const power = Math.min(d, 85) * 9.5
          me.vx = (dx / d) * power
          me.vy = (dy / d) * power
          shots--
          moving = true
          g.beep(260)
        },
        draw(c) {
          c.fillStyle = '#7a4a2b'
          c.fillRect(0, 0, 320, 320)
          box(c, 13, 13, 294, 294, 6, '#f1cf92')
          for (const y of [66, 254]) {
            c.beginPath()
            c.roundRect(62, y - 9, 196, 18, 9)
            c.lineWidth = 1.5
            c.strokeStyle = '#a5532c'
            c.stroke()
          }
          c.beginPath()
          c.arc(160, 140, 44, 0, tau)
          c.stroke()
          for (const [x, y] of holes) ball(c, x, y, 17, '#2b2f36')
          for (const k of coins) if (!k.gone) ball(c, k.x, k.y, k.r, k.look, 2)
          if (pull) {
            const dx = me.x - pull[0],
              dy = me.y - pull[1],
              d = Math.hypot(dx, dy) || 1,
              far = Math.min(d, 85) * 2
            c.beginPath()
            c.moveTo(me.x, me.y)
            c.lineTo(me.x + (dx / d) * far, me.y + (dy / d) * far)
            c.setLineDash([7, 6])
            c.lineWidth = 4
            c.strokeStyle = '#d8432b'
            c.stroke()
            c.setLineDash([])
          }
          if (!me.gone) {
            ball(c, me.x, me.y, me.r, me.look)
            g.face(c, me.x, me.y, 10)
          }
          text(c, 'Shots: ' + shots, 160, 288, 20)
        },
      }
    },
  },
}

/* ---------- Arenas: 320 by 440. The first player has the bottom half, the second the top ---------- */
// g also has: hold[who] (the direction keys held), win(who) and face(c, x, y, r, who)
const arena = {
  hockey: {
    time: 75,
    to: 5,
    make(g) {
      const mallets = [
          { x: 160, y: 370 },
          { x: 160, y: 70 },
        ],
        puck = { r: 14 }
      let pause = 0.5
      const serve = (who) => {
        Object.assign(puck, { x: 160, y: who ? 170 : 270, vx: 0, vy: 0 })
        pause = 0.4
      }
      serve(g.rand() < 0.5 ? 0 : 1)
      return {
        tick(dt) {
          mallets.forEach((m, who) => {
            const [kx, ky] = g.hold[who]
            if (kx || ky) m.aim = [m.x + kx * 60, m.y + ky * 60]
            const ox = m.x,
              oy = m.y
            if (m.aim) {
              const dx = m.aim[0] - m.x,
                dy = m.aim[1] - m.y,
                d = Math.hypot(dx, dy),
                k = d ? Math.min(1, ((kx || ky ? 340 : 1100) * dt) / d) : 0
              m.x += dx * k
              m.y += dy * k
              if (kx || ky) m.aim = null
            }
            m.x = clamp(m.x, 24, 296)
            m.y = who ? clamp(m.y, 24, 196) : clamp(m.y, 244, 416)
            m.vx = (m.x - ox) / dt
            m.vy = (m.y - oy) / dt
          })
          if ((pause -= dt) > 0) return
          for (let i = 0; i < 4; i++) {
            puck.x += (puck.vx * dt) / 4
            puck.y += (puck.vy * dt) / 4
            for (const m of mallets) {
              const dx = puck.x - m.x,
                dy = puck.y - m.y,
                d = Math.hypot(dx, dy) || 1
              if (d > puck.r + 23) continue
              const nx = dx / d,
                ny = dy / d,
                hit = (puck.vx - m.vx) * nx + (puck.vy - m.vy) * ny
              puck.x = m.x + nx * (puck.r + 23)
              puck.y = m.y + ny * (puck.r + 23)
              if (hit < 0) {
                puck.vx -= 1.75 * hit * nx
                puck.vy -= 1.75 * hit * ny
                g.beep(330)
              }
            }
            if (puck.x < puck.r || puck.x > 320 - puck.r) {
              puck.x = clamp(puck.x, puck.r, 320 - puck.r)
              puck.vx *= -0.92
            }
            const goal = Math.abs(puck.x - 160) < 58
            if (goal && (puck.y < -8 || puck.y > 448)) {
              const who = puck.y < 0 ? 0 : 1
              g.win(who)
              return serve(1 - who)
            }
            if (!goal && (puck.y < puck.r || puck.y > 440 - puck.r)) {
              puck.y = clamp(puck.y, puck.r, 440 - puck.r)
              puck.vy *= -0.92
            }
          }
          const speed = Math.hypot(puck.vx, puck.vy),
            k = Math.min(1, 640 / (speed || 1)) * (1 - 0.22 * dt)
          puck.vx *= k
          puck.vy *= k
        },
        drag: (who, x, y) => (mallets[who].aim = [x, y]),
        tap: (who, x, y) => x !== undefined && (mallets[who].aim = [x, y]),
        draw(c) {
          c.fillStyle = '#e8f6fb'
          c.fillRect(0, 0, 320, 440)
          c.strokeStyle = '#e2574c'
          c.lineWidth = 4
          c.beginPath()
          c.moveTo(0, 220)
          c.lineTo(320, 220)
          c.moveTo(210, 220)
          c.arc(160, 220, 50, 0, tau)
          c.stroke()
          c.fillStyle = colours[1]
          c.fillRect(102, 0, 116, 9)
          c.fillStyle = colours[0]
          c.fillRect(102, 431, 116, 9)
          ball(c, puck.x, puck.y, puck.r, '#2b3a48')
          mallets.forEach((m, who) => {
            ball(c, m.x, m.y, 24, colours[who], 3)
            g.face(c, m.x, m.y, 16, who)
          })
        },
      }
    },
  },
  sumo: {
    time: 75,
    to: 3,
    make(g) {
      let men, ring, pause
      const reset = () => {
        men = [
          { x: 160, y: 285, vx: 0, vy: 0, a: -Math.PI / 2, spin: 1, wait: 0 },
          { x: 160, y: 155, vx: 0, vy: 0, a: Math.PI / 2, spin: 1, wait: 0 },
        ]
        ring = 142
        pause = 0.6
      }
      reset()
      return {
        tick(dt) {
          if ((pause -= dt) > 0) return
          ring = Math.max(62, ring - dt * 5)
          for (const m of men) {
            m.wait -= dt
            m.a += m.spin * 3.1 * dt
            m.x += m.vx * dt
            m.y += m.vy * dt
            const k = Math.max(0, 1 - 2.1 * dt)
            m.vx *= k
            m.vy *= k
          }
          const [a, b] = men,
            dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy) || 1
          if (d < 50) {
            const nx = dx / d,
              ny = dy / d,
              hit = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny,
              over = (50 - d) / 2
            a.x -= nx * over
            a.y -= ny * over
            b.x += nx * over
            b.y += ny * over
            if (hit > 0) {
              a.vx -= hit * 1.12 * nx
              a.vy -= hit * 1.12 * ny
              b.vx += hit * 1.12 * nx
              b.vy += hit * 1.12 * ny
              g.beep(200)
            }
          }
          const out = men.map((m) => Math.hypot(m.x - 160, m.y - 220) > ring + 8)
          if (!out[0] && !out[1]) return
          if (out[0] !== out[1]) g.win(out[0] ? 1 : 0)
          reset()
        },
        tap(who) {
          const m = men[who]
          if (pause > 0 || m.wait > 0) return
          m.vx += Math.cos(m.a) * 270
          m.vy += Math.sin(m.a) * 270
          m.wait = 0.35
          m.spin *= -1
          g.beep(420)
        },
        draw(c) {
          c.fillStyle = '#74c7dd'
          c.fillRect(0, 0, 320, 440)
          ball(c, 160, 220, ring + 8, '#c9954f', 3)
          ball(c, 160, 220, ring, '#f5dca4', 0)
          men.forEach((m, who) => {
            c.save()
            c.translate(m.x, m.y)
            c.rotate(m.a)
            c.beginPath()
            c.moveTo(50, 0)
            c.lineTo(32, -11)
            c.lineTo(32, 11)
            c.closePath()
            fill(c, m.wait > 0 ? '#ffffff80' : '#d8432b', 2)
            c.restore()
            ball(c, m.x, m.y, 25, colours[who], 3)
            g.face(c, m.x, m.y, 18, who)
          })
        },
      }
    },
  },
  trails: {
    time: 90,
    to: 3,
    make(g) {
      const W = 32,
        H = 44
      let used, men, clock, pause
      const reset = () => {
        men = [
          { x: 16, y: 38, d: [0, -1], turns: [], trail: [] },
          { x: 15, y: 5, d: [0, 1], turns: [], trail: [] },
        ]
        used = new Map()
        men.forEach((m, who) => {
          used.set(m.y * W + m.x, who)
          m.trail.push([m.x, m.y])
        })
        clock = 0
        pause = 0.7
      }
      reset()
      const turn = (who, next) => {
        const m = men[who],
          d = m.turns.at(-1) || m.d
        // Going straight back into your own trail doesn't count as a turn.
        if (m.turns.length < 3 && next[0] * d[0] + next[1] * d[1] === 0) m.turns.push(next)
      }
      return {
        tick(dt) {
          if ((pause -= dt) > 0) return
          clock += dt
          if (clock < 0.075) return
          clock -= 0.075
          for (const m of men) {
            m.d = m.turns.shift() || m.d
            m.x += m.d[0]
            m.y += m.d[1]
          }
          const same = men[0].x === men[1].x && men[0].y === men[1].y
          const out = men.map(
            (m) => same || m.x < 0 || m.y < 0 || m.x >= W || m.y >= H || used.has(m.y * W + m.x),
          )
          if (out[0] || out[1]) {
            if (out[0] !== out[1]) g.win(out[0] ? 1 : 0)
            return reset()
          }
          men.forEach((m, who) => {
            used.set(m.y * W + m.x, who)
            m.trail.push([m.x, m.y])
          })
        },
        dir: (who, v) => turn(who, v),
        // Touch: the left or right side of your half turns you left or right.
        side(who, right) {
          const [x, y] = men[who].turns.at(-1) || men[who].d
          turn(who, right ? [-y, x] : [y, -x])
        },
        draw(c) {
          c.fillStyle = '#1c2b52'
          c.fillRect(0, 0, 320, 440)
          c.strokeStyle = '#2b3d6b'
          c.lineWidth = 1
          c.beginPath()
          for (let k = 0; k <= 320; k += 40) {
            c.moveTo(k, 0)
            c.lineTo(k, 440)
          }
          for (let k = 0; k <= 440; k += 40) {
            c.moveTo(0, k)
            c.lineTo(320, k)
          }
          c.stroke()
          men.forEach((m, who) => {
            c.beginPath()
            m.trail.forEach(([x, y]) => c.lineTo(x * 10 + 5, y * 10 + 5))
            c.lineWidth = 8
            c.lineCap = c.lineJoin = 'round'
            c.strokeStyle = colours[who]
            c.stroke()
          })
          men.forEach((m, who) =>
            g.face(c, clamp(m.x, 0, W - 1) * 10 + 5, clamp(m.y, 0, H - 1) * 10 + 5, 14, who),
          )
        },
      }
    },
  },
  draw: {
    time: 90,
    to: 4,
    make(g) {
      let state = 'wait',
        clock = 0,
        look = null,
        until = 0,
        note = '',
        side = null
      const rest = () => {
        state = 'wait'
        look = null
        clock = 0
        until = 0.9 + g.rand() * 2
      }
      rest()
      const award = (who, words) => {
        side = who
        note = words
        state = 'show'
        clock = 0
        g.win(who)
      }
      return {
        tick(dt) {
          clock += dt
          if (state === 'show') {
            if (clock > 1.3) rest()
          } else if (state === 'wait' && clock > until) {
            state = g.rand() < 0.55 ? 'go' : 'fake'
            look = state === 'go' ? null : g.rand() < 0.5 ? 'hot' : 'ball'
            clock = 0
            g.beep(state === 'go' ? 900 : 500)
          } else if (state === 'fake' && clock > 0.8) rest()
        },
        tap(who) {
          if (state === 'show') return
          if (state === 'go') award(who, 'Got it!')
          else award(1 - who, 'Too soon!')
        },
        draw(c) {
          c.fillStyle = state === 'go' ? '#ffe28a' : '#d7efe9'
          c.fillRect(0, 0, 320, 440)
          for (const who of [0, 1]) {
            const y = who ? 60 : 380
            ball(c, 160, y, 42, colours[who], 3)
            g.face(c, 160, y, 32, who)
          }
          ball(c, 160, 220, 88, '#fffaf0', 3)
          ball(c, 160, 220, 70, '#f1efdf', 0)
          if (state === 'go') mango(c, 160, 220, 46)
          else if (look === 'hot') chilli(c, 160, 218, 40)
          else if (look) ball(c, 160, 220, 36, '#f3f0e4')
          if (state === 'show') g.say(c, note, 160, 220, 38, side)
          else if (!look && state === 'wait') g.say(c, 'Wait…', 160, 220, 38, null)
        },
      }
    },
  },
}
// You get three lives in these.
const living = ['tower', 'kite', 'traffic', 'cricket', 'snake', 'bricks', 'hop']
export const races = Object.keys(race)
export const arenas = Object.keys(arena)
// For the tests: builds a world without a screen
export const world = (kind, g) => (race[kind] || arena[kind]).make(g)
export const lasts = (kind) => (race[kind] || arena[kind]).time

const keys = {
  KeyA: [0, 'left'],
  KeyD: [0, 'right'],
  KeyW: [0, 'up'],
  KeyS: [0, 'down'],
  Space: [0, 'tap'],
  ArrowLeft: [1, 'left'],
  ArrowRight: [1, 'right'],
  ArrowUp: [1, 'up'],
  ArrowDown: [1, 'down'],
  Enter: [1, 'tap'],
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
// seats   [{ name, src, colour }], one for a device each, two for a shared screen
// rival   the other player when they're on their own device: { name, src }
// startAt when to begin, as performance.now()
// touch   whether the two players are holding opposite ends of a phone or tablet
// quit    show a close button
// report  called about once a second with (score, at, over). Returns the rival's latest { n, at, over }
// Resolves with the scores, or null if it was closed early.
export async function run({
  kind,
  seed,
  seats,
  rival,
  startAt,
  report,
  touch,
  quit,
  beep = () => {},
  live = () => true,
}) {
  const shared = !!arena[kind],
    def = race[kind] || arena[kind],
    root = document.createElement('div'),
    count = shared ? 1 : seats.length,
    W = 320,
    H = shared ? 440 : 320
  root.id = 'arena'
  root.className = (shared ? 'shared' : count === 2 ? 'split' : 'solo') + (rival ? ' versus' : '')
  const label = (p, who) =>
    '<div class="seatBar s' +
    who +
    '"><img alt="" src="' +
    p.src +
    '"><b></b><span class="lives"></span><strong>0</strong></div>'
  root.innerHTML =
    (rival ? label(rival, 1) : '') +
    (shared ? label(seats[1], 1) : '') +
    '<div class="fields">' +
    Array.from(
      { length: count },
      (_, i) =>
        '<div class="field f' +
        i +
        '">' +
        (shared ? '' : label(seats[i], rival ? 0 : i)) +
        '<div class="glass"><canvas></canvas><p class="big"></p></div></div>',
    ).join('') +
    '</div>' +
    (shared ? label(seats[0], 0) : '') +
    '<div class="time">' +
    def.time +
    '</div>' +
    (quit ? '<button type="button" class="quit" aria-label="Stop this game">×</button>' : '')
  document.body.append(root)
  const bars = [...root.querySelectorAll('.seatBar')],
    barOf = (who) => bars.find((b) => b.classList.contains('s' + who))
  const people = rival ? [seats[0], rival] : seats
  people.forEach((p, who) => barOf(who) && (barOf(who).querySelector('b').textContent = p.name))
  const faces = await Promise.all(
    people.map(async (p) => {
      const im = new Image()
      im.src = p.src
      await im.decode().catch(() => {})
      return im
    }),
  )
  const scores = [0, 0],
    clock = root.querySelector('.time'),
    fields = [...root.querySelectorAll('.field')]
  let tilted = false,
    finished = false,
    began = 0
  const paintFace = (c, x, y, r, im, tilt = 0) => {
    c.save()
    c.translate(x, y)
    c.rotate(tilt)
    c.beginPath()
    c.arc(0, 0, r, 0, tau)
    c.fillStyle = '#fff1cf'
    c.fill()
    c.save()
    c.clip()
    if (im.naturalWidth) c.drawImage(im, -r, -r, r * 2, r * 2 * (im.naturalHeight / im.naturalWidth))
    c.restore()
    c.lineWidth = Math.max(1.5, r / 9)
    c.strokeStyle = ink
    c.stroke()
    c.restore()
  }
  // How far to turn a player's own things so they're the right way up for them
  const tilt = (who) => (!shared ? 0 : tilted ? -Math.PI / 2 : who && touch ? Math.PI : 0)
  const show = (who) => {
    const n = barOf(who)?.querySelector('strong')
    if (n) n.textContent = scores[who]
  }
  const games = fields.map((field, i) => {
    const canvas = field.querySelector('canvas'),
      pops = []
    let lives = 3
    const g = {
      rand: seeded(seed),
      t: 0,
      steer: 0,
      hold: [
        [0, 0],
        [0, 0],
      ],
      colour: colours[i],
      over: false,
      add(n) {
        scores[i] = Math.max(0, scores[i] + n)
        show(i)
      },
      win(who) {
        scores[who]++
        show(who)
        pops.push({ words: '+1', x: 160, y: who ? 130 : 310, t: 0, who })
        beep(760)
        if (scores[who] >= def.to) g.end()
      },
      hurt() {
        lives--
        g.hit = 0.3
        beep(120)
        const el = barOf(i)?.querySelector('.lives')
        if (el) el.textContent = '♥'.repeat(Math.max(0, lives))
        if (!lives) g.end()
      },
      end: () => (g.over = true),
      beep,
      pop: (words, x, y) => pops.push({ words, x, y, t: 0 }),
      face: (c, x, y, r, who = i) => paintFace(c, x, y, r, faces[who], tilt(who)),
      say(c, words, x, y, size, who) {
        c.save()
        c.translate(x, y)
        c.rotate(tilt(who))
        text(c, words, 0, 0, size)
        c.restore()
      },
    }
    const game = def.make(g),
      c = canvas.getContext('2d')
    if (!shared && living.includes(kind)) barOf(i).querySelector('.lives').textContent = '♥♥♥'
    return { field, canvas, c, g, game, pops, ghost: null }
  })
  const layout = () => {
    const wide = innerWidth > innerHeight
    root.classList.toggle('wide', wide)
    root.classList.toggle('flip', !!touch && !wide)
    tilted = shared && wide
    for (const { canvas, field } of games) {
      const glass = field.querySelector('.glass'),
        w = tilted ? H : W,
        h = tilted ? W : H
      glass.style.width = '0'
      const room = root.querySelector('.fields').getBoundingClientRect(),
        split = count === 2,
        maxW = (split && wide ? room.width / 2 - 8 : room.width) - 4,
        maxH = (split && !wide ? room.height / 2 - 4 : room.height) - (shared ? 4 : 42),
        k = Math.max(0.3, Math.min(maxW / w, maxH / h, 2.1)),
        dpr = Math.min(devicePixelRatio || 1, 2)
      glass.style.width = field.style.width = w * k + 'px'
      glass.style.height = h * k + 'px'
      canvas.width = w * k * dpr
      canvas.height = h * k * dpr
      canvas.style.width = canvas.style.height = '100%'
      canvas.scaleBy = k * dpr
    }
  }
  const draw = (one) => {
    const { c, canvas, g, game, pops } = one,
      k = canvas.scaleBy
    if (tilted) c.setTransform(0, k, -k, 0, H * k, 0)
    else c.setTransform(k, 0, 0, k, 0, 0)
    c.save()
    if (g.hit > 0) c.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9)
    game.draw(c)
    if (one.ghost && rival) {
      c.globalAlpha = 0.5
      paintFace(c, ...one.ghost, 14, faces[1])
      c.globalAlpha = 1
    }
    for (const p of pops) {
      c.globalAlpha = clamp(2 - p.t * 2.4, 0, 1)
      c.lineWidth = 5
      c.lineJoin = 'round'
      c.save()
      c.translate(p.x, p.y - p.t * 34)
      c.rotate(tilt(p.who ?? 0))
      c.font = '34px Game'
      c.textAlign = 'center'
      c.strokeStyle = '#fff'
      c.strokeText(p.words, 0, 0)
      c.fillStyle = ink
      c.fillText(p.words, 0, 0)
      c.restore()
      c.globalAlpha = 1
    }
    c.restore()
  }

  /* Input. Every pointer belongs to the field, or the half of the arena, that it started in. */
  const fingers = new Map()
  const where = (one, e) => {
    const r = one.canvas.getBoundingClientRect()
    let x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height
    // The second player's half of a phone is upside down.
    if (!shared && one.field.classList.contains('f1') && root.classList.contains('flip')) {
      x = 1 - x
      y = 1 - y
    }
    return tilted ? [y * W, (1 - x) * H] : [x * W, y * H]
  }
  const playing = (one) => began && !finished && !one.g.over
  let closed = false
  const down = (e) => {
    e.preventDefault()
    // It takes two taps, because fingers land everywhere in a fast game.
    const stop = e.target
    if (stop.classList.contains('quit')) {
      if (stop.classList.contains('sure')) closed = true
      stop.classList.add('sure')
      stop.textContent = 'Stop?'
      setTimeout(() => {
        stop.classList.remove('sure')
        stop.textContent = '×'
      }, 2500)
      return
    }
    // On a shared phone, anywhere in your half will do, not just the picture.
    const one =
      count === 1
        ? games[0]
        : games[
            root.classList.contains('wide') ? +(e.clientX > innerWidth / 2) : +(e.clientY < innerHeight / 2)
          ]
    if (!playing(one)) return
    const [x, y] = where(one, e),
      who = y > H / 2 ? 0 : 1
    fingers.set(e.pointerId, { one, who })
    if (!shared) return one.game.tap?.(x, y)
    if (one.game.side) {
      const right = tilted
        ? e.clientX > (who ? 0.75 : 0.25) * innerWidth
        : who && touch
          ? e.clientX < innerWidth / 2
          : e.clientX > innerWidth / 2
      one.game.side(who, right)
    } else one.game.tap?.(who, x, y)
  }
  const drag = (e) => {
    const f = fingers.get(e.pointerId)
    if (!f || !playing(f.one)) return
    const at = where(f.one, e)
    if (shared) f.one.game.drag?.(f.who, ...at)
    else f.one.game.drag?.(...at)
  }
  const up = (e) => {
    const f = fingers.get(e.pointerId)
    fingers.delete(e.pointerId)
    if (f && !shared && playing(f.one)) f.one.game.lift?.()
  }
  const held = new Set()
  const key = (e) => {
    if (e.key === 'Escape') return
    const k = keys[e.code]
    if (!k) return
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'keyup') held.delete(e.code)
    else held.add(e.code)
    const axis = (who, a, b) => +held.has(b) - +held.has(a)
    const pads = [
      [axis(0, 'KeyA', 'KeyD'), axis(0, 'KeyW', 'KeyS')],
      [axis(1, 'ArrowLeft', 'ArrowRight'), axis(1, 'ArrowUp', 'ArrowDown')],
    ]
    // Screen directions, as the arena sees them
    const turned = ([x, y]) => (tilted ? [y, -x] : [x, y])
    if (shared) games[0].g.hold = pads.map(turned)
    else games.forEach((one, i) => (one.g.steer = count === 2 ? pads[i][0] : pads[0][0] || pads[1][0]))
    if (e.type === 'keyup' || e.repeat) return
    const [who, what] = k,
      one = games[count === 2 ? who : 0]
    if (!playing(one)) return
    if (shared) {
      if (what === 'tap' || (what === 'up' && !one.game.dir)) one.game.tap?.(who)
      else one.game.dir?.(who, turned(ways[what]))
    } else {
      if (what !== 'tap') one.game.dir?.(what)
      if (what === 'tap' || (what === 'up' && !one.game.dir)) one.game.tap?.()
    }
  }
  const stopTouch = (e) => e.preventDefault()
  root.addEventListener('pointerdown', down)
  root.addEventListener('pointermove', drag)
  root.addEventListener('pointerup', up)
  root.addEventListener('pointercancel', up)
  root.addEventListener('touchstart', stopTouch, { passive: false })
  root.addEventListener('contextmenu', stopTouch)
  addEventListener('keydown', key, true)
  addEventListener('keyup', key, true)
  addEventListener('resize', layout)
  const close = () => {
    root.remove()
    removeEventListener('keydown', key, true)
    removeEventListener('keyup', key, true)
    removeEventListener('resize', layout)
  }
  layout()
  // Sharp corners need the font to be ready before anything is drawn.
  await document.fonts?.load('30px Game').catch(() => {})
  games.forEach(draw)
  const big = [...root.querySelectorAll('.big')]
  const shout = (words) => big.forEach((el) => (el.textContent = words))
  startAt ??= performance.now() + 3200
  let said = null
  while (performance.now() < startAt) {
    if (!live() || closed) return (close(), null)
    const n = Math.ceil((startAt - performance.now()) / 1000)
    if (n !== said && n < 4) {
      shout(n)
      beep(440)
      said = n
    }
    await wait(40)
  }
  shout('')
  beep(880)
  // On two devices the clock is shared, so arriving late costs you time.
  began = rival ? startAt : performance.now()
  // Live scores between two devices
  let target = null,
    rivalOut = false,
    talking = true
  const talk = async () => {
    while (talking && live()) {
      const { game, g } = games[0],
        theirs = await report(scores[0], game.at?.() || null, finished || g.over).catch(() => null)
      if (theirs) {
        scores[1] = theirs.n
        show(1)
        target = theirs.at
        rivalOut = !!theirs.over
        root.classList.toggle('rivalDone', rivalOut)
      }
      await wait(600)
    }
  }
  if (rival && report) talk()
  await new Promise((done) => {
    let last = performance.now()
    const frame = () => {
      if (!live() || closed) return done()
      const now = performance.now(),
        dt = Math.min(0.04, (now - last) / 1000),
        left = def.time - (now - began) / 1000
      last = now
      clock.textContent = Math.max(0, Math.ceil(left))
      for (const one of games) {
        const { g, game, pops } = one
        if (!g.over) {
          g.t += dt
          if (dt) game.tick(dt)
        }
        g.hit = Math.max(0, (g.hit || 0) - dt)
        pops.forEach((p) => (p.t += dt))
        while (pops[0]?.t > 1) pops.shift()
        if (target && rival) {
          one.ghost ??= [...target]
          one.ghost.forEach((v, i) => (one.ghost[i] += (target[i] - v) * Math.min(1, dt * 5)))
        }
        draw(one)
        if (g.over) one.field.classList.add('out')
      }
      // Once one player is out and the other is ahead, there's nothing left to play for.
      const out = shared ? [] : rival ? [games[0].g.over, rivalOut] : games.map((one) => one.g.over),
        settled = [0, 1].some((who) => out[who] && !out[1 - who] && scores[1 - who] > scores[who])
      if (left <= 0 || settled || games.every((one) => one.g.over)) return done()
      requestAnimationFrame(frame)
    }
    frame()
  })
  finished = true
  talking = false
  if (!live() || closed) return (close(), null)
  if (rival && report) report(scores[0], null, true).catch(() => {})
  const [a, b] = scores
  if (count === 2)
    big.forEach(
      (el, i) => (el.textContent = a === b ? 'Draw!' : (a > b ? 0 : 1) === i ? 'You win!' : 'So close'),
    )
  else if (shared) shout(a === b ? 'Draw!' : seats[a > b ? 0 : 1].name + ' wins!')
  else shout('Time!')
  beep(990)
  await wait(1700)
  close()
  return shared || count === 2 ? [a, b] : [a]
}
