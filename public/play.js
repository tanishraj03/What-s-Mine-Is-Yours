// The quick skill games. play(kind, el, done) draws one inside el and calls done(score) at the end.
// Timing runs in the player's own browser, so slow connections don't matter.
import icons from './icons.js'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const things = [
  ['plane', '#8cc3ff'],
  ['cake', '#f9b0df'],
  ['house', '#ffd670'],
  ['trophy', '#8fdcb0'],
  ['heart', '#ff8398'],
  ['rocket', '#cdb2ff'],
  ['paw-print', '#dfb48c'],
  ['gift', '#ff9f7a'],
  ['compass', '#74dccb'],
  ['lightbulb', '#ffe28a'],
  ['shopping-bag', '#b7d3f5'],
  ['star', '#ffc02e'],
]
const icon = (n) =>
  '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">' +
  icons[n] +
  '</svg>'
const mix = (list) => {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
// What a score means, in words
export const score = (kind, n) =>
  kind === 'react' ? (n / 1000).toFixed(2) + ' seconds' : kind === 'mash' ? n + ' taps' : n + ' out of 100'
export const rules = {
  react: 'Three goes. Wait for green, then tap. Too early costs you a full second.',
  timing: 'Three goes. Tap when the marker is in the green. It gets faster.',
  memory: 'Three goes. Look carefully, then spot what’s missing. Speed counts too.',
  mash: 'Six seconds. Tap as fast as you can.',
}
const rounds = (n, of) => '<div class="round">' + 'Go ' + n + ' of ' + of + '</div>'
// Resolves on the next press, however it's made
const press = (el) =>
  new Promise((resolve) => {
    const hit = (e) => {
      if (e.type === 'keydown' && ![' ', 'Enter'].includes(e.key)) return
      if (e.repeat) return
      e.preventDefault()
      e.stopPropagation()
      el.removeEventListener('pointerdown', hit)
      document.removeEventListener('keydown', hit, true)
      resolve(e)
    }
    el.addEventListener('pointerdown', hit)
    document.addEventListener('keydown', hit, true)
  })

async function react(el, go, live) {
  let total = 0
  for (let n = 1; n <= 3; n++) {
    el.innerHTML = rounds(n, 3) + '<button type="button" class="pad wait">Wait for it…</button>'
    const pad = el.querySelector('.pad')
    let start = 0
    const tapped = press(pad),
      delay = 1200 + Math.random() * 2300
    const early = await Promise.race([wait(delay).then(() => false), tapped.then(() => true)])
    if (!live()) return
    if (early) {
      total += 1000
      pad.className = 'pad miss'
      pad.textContent = 'Too early!'
    } else {
      pad.className = 'pad now'
      pad.textContent = go
      start = performance.now()
      await tapped
      if (!live()) return
      const ms = Math.min(1500, Math.round(performance.now() - start))
      total += ms
      pad.className = 'pad done'
      pad.textContent = (ms / 1000).toFixed(2) + ' s'
    }
    await wait(850)
    if (!live()) return
  }
  return Math.round(total / 3)
}
async function timing(el, go, live) {
  let total = 0
  for (let n = 1; n <= 3; n++) {
    const size = [22, 17, 13][n - 1],
      at = 12 + Math.random() * (76 - size)
    el.innerHTML =
      rounds(n, 3) +
      '<div class="track"><i style="left:' +
      at +
      '%;width:' +
      size +
      '%"></i><b></b></div><button type="button" class="pad now">' +
      go +
      '</button>'
    const mark = el.querySelector('.track b'),
      pad = el.querySelector('.pad'),
      began = performance.now(),
      speed = [1500, 1150, 880][n - 1]
    let x = 0,
      moving = true
    const step = () => {
      if (!moving || !live()) return
      const t = ((performance.now() - began) / speed) % 2
      x = 100 * (t < 1 ? t : 2 - t)
      mark.style.left = x + '%'
      requestAnimationFrame(step)
    }
    step()
    await press(pad)
    moving = false
    if (!live()) return
    const off = Math.abs(x - (at + size / 2)),
      points = Math.max(0, Math.round(33 * (1 - Math.max(0, off - 1.5) / (size * 1.3))))
    total += points
    pad.className = 'pad ' + (off <= size / 2 ? 'done' : 'miss')
    pad.textContent = off <= 1.5 ? 'Perfect!' : off <= size / 2 ? 'Nice!' : points ? 'So close' : 'Missed it'
    await wait(900)
    if (!live()) return
  }
  return total >= 99 ? 100 : total
}
async function memory(el, go, live) {
  let total = 0
  for (let n = 1; n <= 3; n++) {
    const all = mix(things),
      shown = all.slice(0, 3 + n * 2),
      gone = shown[Math.floor(Math.random() * shown.length)]
    const tiles = (list) =>
      '<div class="plates">' +
      list
        .map(([name, color]) => '<span style="background:' + color + '">' + icon(name) + '</span>')
        .join('') +
      '</div>'
    el.innerHTML =
      rounds(n, 3) + '<p class="cue">Remember these</p>' + tiles(shown) + '<div class="fuse"></div>'
    await wait(3200)
    if (!live()) return
    el.innerHTML = rounds(n, 3) + '<p class="cue">One’s gone…</p><div class="plates hid"></div>'
    await wait(600)
    if (!live()) return
    const choices = mix([gone, ...all.slice(shown.length, shown.length + 2)])
    el.innerHTML =
      rounds(n, 3) +
      '<p class="cue">Which one is missing?</p>' +
      tiles(mix(shown.filter((t) => t !== gone))) +
      '<div class="picks">' +
      choices
        .map(
          ([name, color], i) =>
            '<button type="button" data-pick="' +
            i +
            '" style="background:' +
            color +
            '">' +
            icon(name) +
            '</button>',
        )
        .join('') +
      '</div>'
    const began = performance.now()
    const pick = await new Promise((resolve) =>
      el.querySelectorAll('[data-pick]').forEach((b) => (b.onclick = () => resolve(b))),
    )
    if (!live()) return
    const right = choices[+pick.dataset.pick] === gone
    if (right) total += 22 + Math.max(0, Math.round(11 - (performance.now() - began) / 450))
    pick.classList.add(right ? 'right' : 'wrong')
    el.querySelector('.cue').textContent = right ? 'Yes!' : 'No, it was still there'
    await wait(900)
    if (!live()) return
  }
  return total >= 98 ? 100 : total
}
async function mash(el, go, live) {
  for (const n of [3, 2, 1]) {
    el.innerHTML = '<button type="button" class="pad wait">' + n + '</button>'
    await wait(600)
    if (!live()) return
  }
  el.innerHTML =
    '<div class="fill"><u></u></div><button type="button" class="pad now">' +
    go +
    '<strong>0</strong></button>'
  const pad = el.querySelector('.pad'),
    count = pad.querySelector('strong'),
    bar = el.querySelector('.fill u')
  let taps = 0
  const hit = (e) => {
    if (e.type === 'keydown' && (![' ', 'Enter'].includes(e.key) || e.repeat)) return
    e.preventDefault()
    count.textContent = ++taps
    bar.style.width = Math.min(100, taps * 1.7) + '%'
    pad.style.rotate = (taps % 2 ? 1.2 : -1.2) + 'deg'
  }
  pad.addEventListener('pointerdown', hit)
  document.addEventListener('keydown', hit, true)
  await wait(6000)
  document.removeEventListener('keydown', hit, true)
  pad.removeEventListener('pointerdown', hit)
  if (!live()) return
  pad.className = 'pad done'
  pad.innerHTML = 'Time!<strong>' + taps + '</strong>'
  await wait(900)
  return Math.min(400, taps)
}
export async function play(kind, el, go, live, done) {
  const n = await { react, timing, memory, mash }[kind](el, go, live)
  if (live() && n !== undefined) done(n)
}
