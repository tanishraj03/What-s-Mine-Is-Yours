import { display, showPerson, walk, viewControl } from './view.js'
import icons from './icons.js'
import qr from './qr.js'
import { cast, cities, goals, modes, placeName, types } from './deck.js'
import {
  create,
  join,
  act,
  expire,
  progress,
  percent,
  target,
  chapters,
  stops,
  lastChapter,
  fallout,
  wear,
} from './game.js'

const $ = (id) => document.getElementById(id),
  app = $('app'),
  overlay = $('overlay')
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt() + ';')
const I = (n) =>
  '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">' +
  icons[n] +
  '</svg>'
const asset = (k) => window.offlineAssets?.[k] || 'assets/' + k
const img = (i) => '<img class="face" alt="' + cast[i][0] + '" src="' + asset('face' + i + '.webp') + '">'
const heart = '<img class="heart" alt="" src="' + asset('heart.svg') + '">'
const cash = (n) => '₹' + (n * 1000).toLocaleString('en-IN')
const amt = (n) => (n < 0 ? '−' : n > 0 ? '+' : '') + '₹' + Math.abs(n) + 'k'
const signed = (n) => (n < 0 ? '−' : n > 0 ? '+' : '') + Math.abs(n)
const B = (a, str, cl = '', attrs = '') =>
  '<button type="button" class="' + cl + '" data-act="' + a + '" ' + attrs + '>' + str + '</button>'
const icon = (a, n, label) => B(a, I(n), 'tool', 'aria-label="' + label + '" title="' + label + '"')
const row = (label, v) => '<div class="row"><span>' + label + '</span><b>' + v + '</b></div>'
const put = (k, v) => {
  try {
    localStorage.setItem('wmiy-' + k, JSON.stringify(v))
  } catch {}
}
const get = (k) => {
  try {
    return JSON.parse(localStorage.getItem('wmiy-' + k))
  } catch {
    return null
  }
}
const file = location.protocol === 'file:' || window.offlineEdition
let screen = 'home',
  s,
  local = null,
  session = null,
  me = 0,
  rev = 0,
  clock = 0,
  modal = '',
  busy = false,
  waiting = false,
  choice = null,
  gate = false,
  mode = '',
  length = 'quick',
  arrival = '',
  arrivalTimer,
  avatar = 0,
  host = null,
  username = '',
  first,
  code = '',
  anim = false,
  epoch = 0,
  fx = get('sound') !== false,
  ctx,
  timer
const name = (i) => esc(s.players[i].name)
const mine = () => s.players[me]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function toast(text) {
  $('toast').textContent = text
  clearTimeout(timer)
  timer = setTimeout(() => ($('toast').textContent = ''), 4000)
}
function sound(freq = 490) {
  if (!fx || !window.AudioContext) return
  try {
    ctx ??= new AudioContext()
    const o = ctx.createOscillator(),
      g = ctx.createGain()
    o.type = 'triangle'
    o.frequency.value = freq
    g.gain.value = 0.085
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.13)
    o.connect(g).connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + 0.14)
  } catch {}
}
function tools() {
  return (
    '<div class="tools">' +
    icon('sound', fx ? 'volume-2' : 'volume-x', fx ? 'Mute sound effects' : 'Enable sound effects') +
    (document.fullscreenEnabled
      ? icon('full', document.fullscreenElement ? 'minimize' : 'maximize', 'Toggle fullscreen')
      : '') +
    icon('help', 'circle-help', 'How to play') +
    '</div>'
  )
}

let preview = Math.floor(Math.random() * cities.length)
// The board shown outside a game
const demo = [
  'start',
  'choice',
  'love',
  'ticket',
  'build',
  'secret',
  'match',
  'chance',
  'choice',
  'ticket',
  'love',
  'build',
  'end',
]
const show = (mode) =>
  display({ mode, city: preview, route: demo, seed: 0, pos: mode === 'home' ? 6 : 0, cast: [0, 1] })
const landscape = () => '<div class="wash"></div>'
const cameraControls = () =>
  '<div class="cameras">' +
  icon('cam-plus', 'plus', 'Zoom in') +
  B('cam-minus', '−', 'tool', 'title="Zoom out" aria-label="Zoom out"') +
  icon('cam-turn', 'rotate-cw', 'Rotate city') +
  icon('cam-all', 'maximize', 'Fit whole city') +
  (screen === 'board' ? icon('cam-follow', 'target', 'Find your players') : '') +
  icon('cam-reset', 'refresh-cw', 'Reset camera') +
  '</div>'
const current = () => s?.city ?? preview
const journey = () => s.places.map(placeName).join(' → ')
const lastStop = () => s.pos === stops(s)
const tips = {
  start:
    'Both characters start here. Spin to move one to four stops together. The two of you take turns spinning.',
  choice:
    'Make a joint decision. Lock in your own vote first. If your choices differ, you both vote once more in secret. Miss again and it costs you.',
  love: 'Make time for each other or save the money. Choices marked Date count towards your personal goals.',
  build:
    'Back a project, take a job or invest in a home. Income changes apply to the next payday and every one after it.',
  chance: 'A surprise happens to both of you. Some surprises come with a plane ticket. Nobody votes.',
  secret:
    'Only the spinner chooses. Spend from your own wallet, skip the purchase or use joint funds secretly. A hidden purchase costs 6 bond two turns later or at retirement.',
  match:
    'Choose what you think your partner will pick. Matching answers earn ₹20,000 and 10 bond. There is no negotiation on this stop.',
  ticket:
    'Decide whether to leave town, and how. You might know the destination or you might be holding a mystery ticket. A visit lasts two stops, then you go home. A new job moves you for good.',
  end: 'Choose where life goes next: relocate for work, take a trip or stay. If you can’t agree after two votes, fate picks a city for you. In the final chapter this is your retirement decision.',
}
const navCity = () =>
  '<div class="travelbar">' +
  icon('city-back', 'chevron-left', 'Previous city') +
  B(
    'cities',
    '<small>' +
      cities[preview].country +
      '</small><strong>' +
      placeName(preview) +
      '</strong><span>All ' +
      cities.length +
      ' places</span>',
  ) +
  icon('city-next', 'chevron-right', 'Next city') +
  '</div>'
function explore() {
  screen = 'explore'
  show('explore')
  app.innerHTML =
    '<div class="exploreNav">' +
    B('exit', I('arrow-left') + ' Main menu', 'paper') +
    B('legend', I('map') + ' Board guide', 'paper') +
    '</div>' +
    navCity() +
    cameraControls() +
    '<div class="dragHelp">Drag to rotate · Select a stop to learn its rules</div>'
}
const tile = (i, note, attrs = '') =>
  B(
    'visit-' + i,
    '<img loading="lazy" src="' +
      asset(i + '.webp') +
      '" alt=""><b>' +
      placeName(i) +
      '</b><small>' +
      note +
      '</small>',
    'cityTile',
    attrs,
  )
function atlas() {
  modal = 'cities'
  const group = (title, india) =>
    '<h3>' +
    title +
    '</h3><div class="cityGrid">' +
    cities
      .map((c, i) => ((c.country === 'India') === india ? tile(i, india ? c.tag : c.country) : ''))
      .join('') +
    '</div>'
  pane(heading('Explore', 'Where you could end up') + group('India', true) + group('The world', false), true)
}
function chooseLength(next) {
  modal = 'length'
  pane(
    heading(next === 'local' ? 'One device' : 'New room', 'How long have you got?') +
      '<div class="lengths">' +
      Object.entries(modes)
        .map(([key, m]) =>
          B(
            'length-' + key + '-' + next,
            '<em>' +
              I('timer') +
              m.time +
              '</em><strong>' +
              m.name +
              '</strong><span>Age 21 to 65 in ' +
              m.chapters.length +
              ' chapters, ' +
              m.spins +
              '.</span><small>' +
              m.chapters.map((c) => c[0]).join(' · ') +
              '</small>',
            'length ' + key,
          ),
        )
        .join('') +
      '</div>',
  )
}
function home() {
  screen = 'home'
  s = local = session = null
  rev = 0
  epoch++
  modal = ''
  anim = false
  choice = null
  gate = false
  busy = false
  overlay.innerHTML = ''
  const resumable = (!file && get('session')) || get('local')
  show('home')
  app.innerHTML =
    landscape() +
    tools() +
    '<section class="menu"><div class="mInner"><div class="intro">' +
    I('users-round') +
    ' Two-player board game</div>' +
    '<h1>Jodi' +
    heart +
    '</h1><h3>Two lives. One bank account.</h3>' +
    '<p>Start at 21 in Bengaluru. Every choice, and every bit of luck, can land you in a different city.</p>' +
    '<div class="actions">' +
    (resumable ? B('resume', I('rotate-cw') + 'Resume game' + I('chevron-right'), 'pixel mint') : '') +
    (file
      ? ''
      : B('create', I('plus') + 'Create room' + I('chevron-right'), 'pixel primary') +
        B('join', I('log-in') + 'Join room' + I('chevron-right'), 'pixel secondary')) +
    B('local', I('gamepad-2') + 'Play on one device', file ? 'pixel primary' : 'link') +
    '</div>' +
    B('help', I('book-open') + 'How to play', 'readGuide') +
    '</div></section>' +
    B(
      'explore',
      I('map-pin') +
        '<span><small>' +
        placeName(preview) +
        ', ' +
        cities[preview].country +
        '</small>Explore ' +
        cities.length +
        ' places</span>' +
        I('arrow-right'),
      'explore',
    )
}
function pane(content, wide = false) {
  overlay.innerHTML =
    '<div class="shade"><section class="dialog ' +
    (wide ? 'wide' : '') +
    '" role="dialog" aria-modal="true">' +
    (modal === 'pass' ? '' : icon('close', 'x', 'Close')) +
    content +
    '</section></div>'
}
const heading = (k, t) => '<div class="eyebrow">' + k + '</div><h2>' + t + '</h2>'

function legend(t) {
  modal = 'legend'
  let keys = t ? [t] : Object.keys(tips)
  pane(
    heading(t ? 'Board stop' : 'Board guide', t ? types[t][0] : 'Know your stops') +
      keys
        .map(
          (key) =>
            '<div class="legend"><span style="background:' +
            types[key][2] +
            '">' +
            I(types[key][1]) +
            '</span><div>' +
            (t ? '' : '<b>' + types[key][0] + '</b>') +
            '<p>' +
            tips[key] +
            '</p></div></div>',
        )
        .join('') +
      (t ? B('legend', 'All stop types', 'pixel secondary') : '') +
      B('close', 'Back to board', 'pixel primary'),
  )
}
function help(page = 0) {
  modal = 'help'
  const guide = [
    [
      'Reach 65 together',
      'Choose two characters and take turns spinning. Both move one to four stops together. Keep your bond above zero and avoid bankruptcy until retirement. Whoever completes more of their three secret goals wins. Equal scores tie.',
      'A quick life takes about 15 minutes and a full life about 40. Create a room and share its code, or take turns on one device.',
      'users-round',
    ],
    [
      'Go where life sends you',
      'There are ' +
        cities.length +
        ' places to end up in. Departures stops, wedding invites, wrong trains and job offers can all move you to a new board, even halfway through a chapter. The stops are shuffled every time.',
      'A visit lasts two stops before you head home. A new job moves you for good and replaces your last city bonus. Tap a stop for its rules and drag to look around.',
      'plane',
    ],
    [
      'Agree, or pay for it',
      'Vote in private. A first-try match adds 3 bond. If you disagree, you see each other’s answers and both vote once more, in secret, on the same three options. Hold your ground or switch?',
      'Match and you have a deal. If you both hold, you lose 12 bond. If you both switch and still miss, you lose ₹25,000. If one of you wanders off to a new answer, you lose 6 bond and ₹12,000. Either way nobody gets their pick.',
      'handshake',
    ],
    [
      'Read your money',
      'The joint balance belongs to both of you. Every stop pays both salaries minus ₹36,000 in expenses. Your wallet gets ₹3,000 separately, or ₹6,000 if you play as Adi. Income changes start next stop.',
      'The heart measures your bond out of 100. Everyday life wears it down by ' +
        wear +
        ' at every stop, so keep topping it up. Zero bond ends the run. Personal savings cover a shortfall if you can afford it.',
      'wallet',
    ],
  ]
  const [title, body, note, symbol] = guide[page]
  pane(
    '<div class="guideArt">' +
      I(symbol) +
      '</div>' +
      heading('How to play · ' + (page + 1) + ' / 4', title) +
      '<p>' +
      body +
      '</p><p class="aside">' +
      note +
      '</p><div class="steps">' +
      (page ? B('help-' + (page - 1), 'Back', 'pixel secondary') : '') +
      B(
        page === 3 ? 'close' : 'help-' + (page + 1),
        page === 3 ? 'Got it' : 'Next ' + I('arrow-right'),
        'pixel primary',
      ) +
      '</div>' +
      B('legend', 'See all stop types', 'readGuide'),
  )
}
function setup(m, blocked = null) {
  mode = m
  host = blocked
  avatar = blocked === 0 ? 1 : 0
  username = ''
  modal = 'cast'
  showCast()
}

function showCast() {
  const [n, job, skill, salary] = cast[avatar]
  const title =
    mode === 'local'
      ? 'Player one'
      : mode === 'second'
        ? 'Player two'
        : mode === 'join'
          ? 'Join room · ' + esc(code)
          : 'Create room'
  const plan = modes[length]
  pane(
    '<div class="casting">' +
      heading(title + ' · ' + plan.name + ', ' + plan.time.toLowerCase(), 'Choose your character') +
      '<div class="selection"><div class="sheet"><div id="figure"></div><div class="who"><h3>' +
      n +
      '</h3><b>' +
      job +
      '</b><em>' +
      cash(salary) +
      ' / stop</em><p>' +
      skill +
      '</p></div></div>' +
      '<div class="roster">' +
      cast
        .map(([name, role], i) =>
          B(
            'pick-' + i,
            img(i) + '<span>' + (host === i ? 'Taken' : name) + '</span>',
            'portrait ' + (avatar === i ? 'selected' : ''),
            'aria-pressed="' +
              (avatar === i) +
              '" aria-label="' +
              name +
              ', ' +
              role +
              '" ' +
              (host === i ? 'disabled' : ''),
          ),
        )
        .join('') +
      '</div></div>' +
      '<form id="profile"><label>Player name<input id="nickname" placeholder="' +
      n +
      '" maxlength="15" autocomplete="off" value="' +
      esc(username) +
      '"></label><button class="pixel primary">' +
      { create: 'Create room', join: 'Join room', local: 'Player two', second: 'Start game' }[mode] +
      I('arrow-right') +
      '</button></form></div>',
    true,
  )
  showPerson(avatar)
}
function askCode() {
  modal = 'join'
  pane(
    heading('Online multiplayer', 'Join a room') +
      '<form id="join"><label>Room code<input id="code" placeholder="ABC123" maxlength="6" required pattern="[a-zA-Z2-9]{6}" autocomplete="off" autocapitalize="characters" value="' +
      esc(code) +
      '"></label><button class="pixel primary">Join room' +
      I('arrow-right') +
      '</button></form>',
  )
  $('code').focus()
}
function lobby() {
  screen = 'lobby'
  const link = location.origin + location.pathname + '?room=' + session.code
  const q = qr(0, 'M')
  q.addData(link)
  q.make()
  app.innerHTML =
    landscape() +
    tools() +
    '<div class="shade"><section class="dialog center">' +
    icon('exit', 'x', 'Leave lobby') +
    heading(modes[s.mode].name + ' · ' + modes[s.mode].time, 'Invite your partner') +
    '<p>Scan to join on a second device, or enter this code in Join room.</p><div class="qr">' +
    q.createSvgTag({ cellSize: 4, margin: 12, scalable: true }) +
    '</div>' +
    B('copy', session.code + I('copy'), 'roomcode') +
    B('invite', I('link') + 'Copy invite link', 'pixel primary') +
    '<div class="lobbyfoot">' +
    img(mine().avatar) +
    name(me) +
    ' <span>Waiting for player two<span class="blink">...</span></span></div></section></div>'
}
async function api(data) {
  const r = await fetch('/api/room', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(10000),
  })
  if (!r.headers.get('content-type')?.includes('json'))
    throw Error('Room server unavailable. Use npm run dev or deploy the full project.')
  const res = await r.json()
  if (res.error) throw Error(res.error)
  return res
}
function accept(data) {
  clock = data.now - Date.now()
  if (!data.game || data.rev <= rev) return
  const before = s
  rev = data.rev
  me = data.id
  s = data.game
  session = { code: data.code, token: data.token }
  put('session', session)
  put('room-' + session.code, session)
  put('recent', 'online')
  if (s.phase === 'lobby') {
    lobby()
    return
  }
  startTurn(before)
}
function announce() {
  const c = cities[s.city]
  arrival =
    '<div class="arrival"><small>' +
    (s.visitLeft ? 'Visiting for ' + s.visitLeft + ' stops' : s.city === s.base ? 'Home' : c.country) +
    '</small><strong>' +
    c.name +
    '</strong><span>' +
    c.country +
    ' · ' +
    c.tag +
    '</span></div>'
  clearTimeout(arrivalTimer)
  arrivalTimer = setTimeout(() => {
    arrival = ''
    document.querySelector('.arrival')?.remove()
  }, 3800)
}
function startTurn(before) {
  screen = 'board'
  if (before && before.city !== s.city) announce()
  if (!before || before.phase !== s.phase) {
    choice = null
    gate = false
    modal = ''
    overlay.innerHTML = ''
  }
  if (before?.phase === 'spin' && s.phase !== 'spin' && s.turn === before.turn && !reduced.matches) {
    anim = true
    render()
    const e = epoch
    const hops = s.pos - s.from
    for (let i = 1; i <= hops; i++)
      setTimeout(
        () => {
          if (e !== epoch) return
          position(s.from + i)
          sound(305 + i * 83)
        },
        750 + i * 420,
      )
    setTimeout(
      () => {
        if (epoch === e) {
          anim = false
          render()
        }
      },
      1540 + hops * 420,
    )
  } else if (!anim) render()
}
async function resume(target) {
  const saved = target || get('session')
  if (!target && (file || get('recent') === 'local' || !saved) && get('local')) {
    local = get('local')
    // Time does not run while a shared-device game is closed.
    if (local.phase === 'talk') local.deadline = Math.max(local.deadline || 0, Date.now() + 20000)
    expire(local)
    me = local.active
    if (['vote', 'talk'].includes(local.phase) && local.votes[me] !== null) me = 1 - me
    s = local
    gate = ['vote', 'talk', 'personal'].includes(s.phase)
    screen = 'board'
    render()
    return
  }
  if (!saved) throw Error('No saved room in this browser.')
  try {
    accept(await api({ ...saved, action: 'poll' }))
  } catch (err) {
    if (/expired|different browser/.test(err.message)) {
      put('room-' + saved.code, null)
      put('session', null)
      home()
    }
    throw err
  }
}
async function peek() {
  if (get('room-' + code)) {
    modal = ''
    overlay.innerHTML = ''
    return resume(get('room-' + code))
  }
  const res = await api({ action: 'peek', code })
  length = res.mode
  setup('join', res.host)
}
async function profile() {
  const profile = { avatar, name: $('nickname').value }
  if (mode === 'local') {
    first = profile
    setup('second', avatar)
    return
  }
  if (mode === 'second') {
    const l = create(first, length)
    join(l, profile)
    local = s = l
    me = 0
    screen = 'board'
    put('local', local)
    put('recent', 'local')
    modal = ''
    overlay.innerHTML = ''
    render()
    return
  }
  const data = await api({ action: mode, code, profile, mode: length })
  modal = ''
  overlay.innerHTML = ''
  accept(data)
}
async function action(action, params = {}, id = me) {
  const data = { phase: s.phase, turn: s.turn, action, ...params }
  if (local) {
    const before = structuredClone(s)
    act(local, id, data)
    if (action === 'next' && local.phase === 'result' && !local.ready[1 - id]) act(local, 1 - id, data)
    s = local
    // The second vote starts with the spinner again, then the device goes back across.
    me = ['vote', 'talk'].includes(s.phase) && s.votes[s.active] !== null ? 1 - s.active : s.active
    put('local', local)
    startTurn(before)
    if (action !== 'next' && ['vote', 'personal', 'talk'].includes(s.phase)) {
      choice = null
      gate = true
      if (!anim) render()
    }
  } else accept(await api({ ...session, ...data }))
}
let failures = 0
async function poll() {
  if (!session || waiting || busy || anim || document.hidden) return
  const e = epoch
  waiting = true
  try {
    const d = await api({ ...session, action: 'poll', rev })
    if (e === epoch) {
      failures = 0
      accept(d)
    }
  } catch (err) {
    if (e === epoch && ++failures % 4 === 1) toast('Reconnecting… ' + err.message)
  } finally {
    waiting = false
  }
}
setInterval(poll, 1500)
document.addEventListener('visibilitychange', poll)

function position(i) {
  walk(i)
}
function controls() {
  const location = placeName(current()),
    pending = s.visitLeft > 0
  const info = pending ? 'Visiting · ' + s.visitLeft + ' left' : 'Home base'
  const can = local || s.active === me
  return (
    '<div class="hud">' +
    B(
      'map',
      I('map-pin') +
        '<div><small>' +
        info +
        '</small><strong>' +
        location +
        '</strong></div><span>Age ' +
        s.age +
        '</span>',
      'loc paper',
    ) +
    B(
      'stats',
      '<div><small>Joint account</small><strong>' +
        cash(s.bank) +
        '</strong></div><div><small>Bond</small><strong>' +
        heart +
        s.bond +
        '<sup> /100</sup></strong></div>',
      'account paper',
    ) +
    '<div class="navtools">' +
    icon('sound', fx ? 'volume-2' : 'volume-x', 'Sound effects') +
    icon('pause', 'menu', 'Game menu') +
    '</div></div>' +
    cameraControls() +
    '<div class="foot"><div class="shortcuts">' +
    B('journal', I('book-open') + '<span>Journal</span>', 'paper') +
    B('goals', I('target') + '<span>Goals</span>', 'paper') +
    '</div>' +
    '<div class="spinner"><div class="turnwho">' +
    img(s.players[s.active].avatar) +
    '<div><small>' +
    (can && !local ? 'Your turn' : name(s.active) + '’s turn') +
    '</small><b>' +
    (anim ? 'Moving…' : 'Stop ' + s.pos + ' / ' + stops(s)) +
    '</b></div></div>' +
    B(
      'spin',
      wheel() + (anim ? 'Spin ' + s.roll : can ? 'Spin' : 'Waiting'),
      'pixel primary',
      !can || anim || s.phase !== 'spin' ? 'disabled' : '',
    ) +
    '</div>' +
    '<div class="shortcuts">' +
    B('cam-labels', I('landmark') + '<span>Labels</span>', 'paper') +
    B('legend', I('circle-help') + '<span>Guide</span>', 'paper') +
    '</div></div>' +
    (!anim && s.phase === 'spin'
      ? '<div class="instruction">' +
        (s.turn === 0
          ? can
            ? 'Spin to move both players 1–4 stops. Tap any stop for its rules.'
            : 'Waiting for ' + name(s.active) + ' to spin. Tap any stop to learn its rules.'
          : pending
            ? 'Visiting ' +
              location +
              ' · Return to ' +
              placeName(s.base) +
              ' in ' +
              s.visitLeft +
              ' stop' +
              (s.visitLeft === 1 ? '' : 's')
            : 'Chapter ' +
              (s.chapter + 1) +
              ' of ' +
              chapters(s).length +
              ' · ' +
              chapters(s)[s.chapter][0] +
              ' · ' +
              (local ? 'Shared screen' : 'Room ' + session.code)) +
        '</div>'
      : '')
  )
}
function wheel() {
  return (
    '<span class="wheel"><span class="disc" style="--angle:' +
    (anim ? 1080 - 90 * (s.roll - 1) : 0) +
    'deg"><b>1</b><b>2</b><b>3</b><b>4</b></span></span>'
  )
}
function render() {
  if (!s || screen !== 'board') return
  const scroll = $('event')?.scrollTop || 0
  display({
    mode: 'board',
    city: s.city,
    route: s.route,
    seed: s.seed,
    pos: anim ? s.from : s.pos,
    cast: s.players.map((p) => p.avatar),
  })
  app.innerHTML =
    controls() +
    (s.phase === 'spin' ? arrival : '') +
    (!anim && s.phase !== 'spin'
      ? '<div class="shade eventShade"><section id="event" class="dialog" role="dialog">' +
        eventPanel() +
        '</section></div>'
      : '')
  $('diorama').inert = !!$('event') || !!overlay.firstElementChild
  if ($('event')) {
    for (const el of app.querySelectorAll('.hud,.foot,.cameras')) el.inert = true
    $('event').scrollTop = scroll
  }
}

function balances() {
  return (
    '<div class="strip"><span>Joint ' +
    cash(s.bank) +
    '</span><span>' +
    heart +
    ' Bond ' +
    s.bond +
    '/100</span><span>Age ' +
    s.age +
    '</span></div>'
  )
}
const voteRow = (i, v, label = '') =>
  '<div class="vote">' +
  img(s.players[i].avatar) +
  '<b>' +
  name(i) +
  (label ? '<small>' + label + '</small>' : '') +
  '</b><span>' +
  esc(optionText(v)) +
  '</span></div>'
const optionText = (v) => s.event.options[v].text
const firstVotes = () => '<div class="votes">' + s.initial.map((v, i) => voteRow(i, v)).join('') + '</div>'
// After a second vote, show what each player did with their chance to move.
const bothVotes = () =>
  '<div class="votes">' +
  s.players
    .map(
      (_, i) =>
        '<div class="swap">' +
        img(s.players[i].avatar) +
        '<div><b>' +
        name(i) +
        (s.second[i] === s.initial[i] ? ' held' : ' switched') +
        '</b><span>' +
        (s.second[i] === s.initial[i] ? '' : '<s>' + esc(optionText(s.initial[i])) + '</s> → ') +
        esc(optionText(s.second[i])) +
        '</span></div></div>',
    )
    .join('') +
  '</div>'
const stake = (label, { cash, bond }) =>
  '<div><span>' +
  label +
  '</span><b>' +
  [bond ? signed(bond) + ' bond' : '', cash ? amt(cash) : ''].filter(Boolean).join('<br>') +
  '</b></div>'
const stakes = () =>
  '<div class="stakes">' +
  '<div class="good"><span>You match</span><b>Deal!</b></div>' +
  stake('Both hold', fallout.held) +
  stake('Both switch', fallout.crossed) +
  stake('One picks a third', fallout.missed) +
  '</div>'
const countdown = () =>
  '<div class="clock">' + I('timer') + '<span id="remaining">' + remaining() + '</span>s</div>'
const penalty = (h) => {
  const f = h.reason === 'No deal' && Object.values(fallout).find((f) => f.text === h.text)
  return f && [f.bond ? signed(f.bond) + ' bond' : '', f.cash ? amt(f.cash) : ''].filter(Boolean).join(' · ')
}
function nextLabel() {
  if (s.ready[me]) return 'Waiting for ' + name(1 - me)
  if (s.finished) return 'Your life recap'
  const t = s.travel
  if (t?.mode === 'move') return I('plane') + 'Move to ' + placeName(t.city)
  if (t?.mode === 'visit') return I('plane') + 'Go to ' + placeName(t.city)
  if (s.city !== s.base && (t || s.visitLeft === 1)) return 'Head home to ' + placeName(s.base)
  return lastStop() ? 'Next chapter' : 'Continue' + I('arrow-right')
}
const ticket = (city) =>
  '<div class="ticket"><img src="' +
  asset(city + '.webp') +
  '" alt=""><div><small>' +
  (s.travel.mode === 'move' ? 'New home' : 'Two-stop visit') +
  '</small><strong>' +
  placeName(city) +
  '</strong><span>' +
  cities[city].country +
  ' · ' +
  cities[city].tag +
  '</span></div></div>'
const destination = (o) =>
  o.to !== undefined
    ? typeof o.to === 'string'
      ? '?'
      : o.to
    : o.mode === 'move' || o.mode === 'visit'
      ? o.city
      : null
const thumb = (to) =>
  to === null
    ? ''
    : to === '?'
      ? '<span class="sceneThumb mystery">?</span>'
      : '<img class="sceneThumb" alt="" src="' + asset(to + '.webp') + '">'
function effects(o, wallet) {
  const to = destination(o)
  return [
    o.cash
      ? [(wallet ? 'Wallet cost ' : o.cash < 0 ? 'Cost ' : 'Earn ') + cash(Math.abs(o.cash)), 'money']
      : '',
    o.bond ? [signed(o.bond) + ' bond'] : '',
    o.income ? [amt(o.income) + ' per stop'] : '',
    o.mode === 'move'
      ? ['New home', 'go']
      : to === '?'
        ? ['Surprise city · 2 stops', 'go']
        : to !== null
          ? ['Visit · 2 stops', 'go']
          : '',
    {
      home: ['Home upgrade'],
      work: ['Work'],
      pet: ['Pet'],
      fun: ['Date'],
      build: ['Project'],
      trip: ['Travel memory'],
    }[o.tag] || '',
  ]
    .filter(Boolean)
    .map(([text, kind = '']) => '<em class="' + kind + '">' + text + '</em>')
    .join('')
}
function eventPanel() {
  if (s.phase === 'finish') return finish()
  const e = s.event,
    personal = s.phase === 'personal',
    talk = s.phase === 'talk'
  if (gate)
    return (
      (talk ? countdown() : '') +
      '<div class="center">' +
      img(mine().avatar) +
      heading('Pass the device', name(me) + (talk ? '’s final answer' : '’s choice')) +
      (talk ? firstVotes() : '') +
      '<p>' +
      (talk
        ? 'You didn’t agree. You each get one more vote, in secret.'
        : 'Keep your answer private until both players have voted.') +
      '</p>' +
      B('reveal', 'I’m ready', 'pixel primary') +
      '</div>'
    )
  if (s.phase === 'result') {
    const h = s.history.at(-1),
      going = s.travel && s.travel.mode !== 'stay'
    return (
      heading(h.reason, h.title) +
      (s.type === 'chance' ? '<p>' + e.story + '</p>' : '') +
      (s.second ? bothVotes() : s.initial ? firstVotes() : '') +
      '<div class="' +
      (h.reason === 'No deal' ? 'alert' : 'outcome') +
      '">' +
      h.text +
      '</div>' +
      (going ? ticket(s.travel.city) : '') +
      (h.note ? '<p class="alert">' + esc(h.note) + '</p>' : '') +
      row(h.reason === 'No deal' ? 'Penalty' : 'Choice & character bonuses', penalty(h) || amt(h.cash)) +
      row('Pay after living costs', amt(h.payday)) +
      row('Bond, after everyday life (−' + wear + ')', signed(h.bond)) +
      (h.inc ? row('Future income per stop', amt(h.inc)) : '') +
      balances() +
      B('next', nextLabel(), 'pixel primary', s.ready[me] ? 'disabled' : '')
    )
  }
  if (personal && me !== s.active)
    return (
      '<div class="center">' +
      img(s.players[s.active].avatar) +
      heading('Personal stop', name(s.active) + ' is shopping') +
      '<p>You’ll find out soon enough.</p></div>'
    )
  if (s.votes[me] != null)
    return (
      (talk ? countdown() : '') +
      '<div class="center">' +
      I('lock') +
      heading(talk ? 'Final answer locked' : 'Vote locked', 'Waiting for ' + name(1 - me)) +
      '<p>' +
      (talk
        ? 'Did you both move? Did either of you? No take-backs now.'
        : 'Both choices will be revealed together.') +
      '</p></div>'
    )
  return (
    (talk ? countdown() : '') +
    heading(
      talk ? 'You disagreed · Vote again' : types[s.type][0] + ' · ' + placeName(s.city),
      talk ? 'Hold or switch?' : e.title,
    ) +
    (talk
      ? firstVotes() + stakes()
      : '<p>' +
        e.story +
        '</p>' +
        balances() +
        '<p class="hint">' +
        (personal
          ? 'Your wallet holds ' + cash(mine().wallet) + '. A hidden purchase costs 6 bond when it surfaces.'
          : s.type === 'match'
            ? 'Match to earn ₹20k and 10 bond. There’s no second vote here.'
            : 'Vote privately. A first-try match earns +3 bond. If you differ, you get one more secret vote.') +
        '</p>') +
    '<div class="options">' +
    e.options
      .map((o, i) => {
        const active = choice === i,
          tags = effects(o, personal && i === 0)
        return (
          '<button type="button" class="opt ' +
          (active ? 'selected' : '') +
          '" aria-pressed="' +
          active +
          '" data-act="opt-' +
          i +
          '"' +
          (personal && i === 0 && mine().wallet + o.cash < 0 ? ' disabled' : '') +
          '><span class="letter">' +
          String.fromCharCode(65 + i) +
          '</span><div>' +
          thumb(destination(o)) +
          esc(o.text) +
          (tags ? '<small>' + tags + '</small>' : '') +
          '</div>' +
          (talk && s.initial.includes(i)
            ? '<span class="backer">' + img(s.players[s.initial.indexOf(i)].avatar) + '</span>'
            : active
              ? I('check')
              : '') +
          '</button>'
        )
      })
      .join('') +
    '</div>' +
    B(
      'lock',
      I(personal ? 'shopping-bag' : 'lock') +
        (personal ? 'Confirm choice' : talk ? 'Lock in final answer' : 'Lock in vote'),
      'pixel primary',
      choice === null ? 'disabled' : '',
    )
  )
}
function goalsList(p) {
  return p.goals
    .map((i) => {
      const [v, max] = progress(s, p, i)
      return (
        '<div class="goal">' +
        I(v >= max ? 'badge-check' : 'target') +
        '<div><b>' +
        goals[i][0] +
        '</b><p>' +
        target(s, i).text +
        '</p></div><strong>' +
        v +
        '/' +
        max +
        '</strong></div>'
      )
    })
    .join('')
}
function finish() {
  const total = s.players.map(
    (p) =>
      p.goals.filter((i) => {
        const [v, m] = progress(s, p, i)
        return v >= m
      }).length,
  )
  return (
    heading(
      s.loss ? 'Game over' : 'Retired together',
      s.loss ||
        (new Set(s.places).size >= (s.mode === 'quick' ? 5 : 9)
          ? 'The backpackers'
          : s.bank >= (s.mode === 'quick' ? 250 : 600)
            ? 'The power couple'
            : s.bond >= 85
              ? 'Still got it'
              : 'Made it together'),
    ) +
    '<p>' +
    name(0) +
    ' &amp; ' +
    name(1) +
    ' · ' +
    (s.age - 21) +
    ' years together</p>' +
    balances() +
    row('First-vote compatibility', percent(s) === null ? '—' : percent(s) + '%') +
    row('Second votes that ended in a deal', s.counts.deal) +
    row('Cities', new Set(s.places).size + ' of ' + cities.length) +
    '<p class="route">' +
    journey() +
    '</p>' +
    row('Travel memories', s.counts.trip) +
    row('Projects backed', s.counts.build) +
    row('Dates', s.counts.fun) +
    s.players
      .map(
        (p, i) =>
          '<details><summary>' +
          name(i) +
          ' · ' +
          total[i] +
          '/3 goals</summary>' +
          goalsList(p) +
          '</details>',
      )
      .join('') +
    '<p>' +
    (s.loss
      ? 'Try again with a new pair of characters.'
      : total[0] === total[1]
        ? 'You tied on personal goals.'
        : name(total[0] > total[1] ? 0 : 1) + ' wins on personal goals!') +
    '</p>' +
    B('journal', 'Read journal', 'pixel secondary') +
    B('recap', I('copy') + 'Copy recap', 'pixel secondary') +
    B('finish', 'Main menu', 'pixel primary')
  )
}
function info(a) {
  modal = a
  if (a === 'goals')
    pane(
      heading('Private · ' + name(me), 'Your goals') +
        row('Personal wallet', cash(mine().wallet)) +
        goalsList(mine()) +
        '<p>' +
        cast[mine().avatar][2] +
        '</p>',
    )
  if (a === 'journal')
    pane(
      heading('Your journey', 'Journal') +
        (s.history.length
          ? [...s.history]
              .reverse()
              .map(
                (h) =>
                  '<article><small>' +
                  placeName(h.city) +
                  ' · Age ' +
                  h.age +
                  ' · ' +
                  h.reason +
                  '</small><b>' +
                  h.title +
                  '</b>' +
                  esc(h.text) +
                  '<p>' +
                  amt(h.cash + h.payday) +
                  ' · ' +
                  signed(h.bond) +
                  ' bond</p>' +
                  (h.note ? esc(h.note) : '') +
                  '</article>',
              )
              .join('')
          : '<p>Take your first spin to start filling your journal.</p>'),
    )

  if (a === 'map') {
    const been = [...new Set(s.places)],
      work = s.raise ? cities[s.base].job + ' · ' + placeName(s.base) : ''
    pane(
      heading(
        modes[s.mode].name +
          ' · Chapter ' +
          (s.chapter + 1) +
          ' of ' +
          chapters(s).length +
          ' · ' +
          chapters(s)[s.chapter][0],
        'Your journey',
      ) +
        '<p>' +
        journey() +
        '</p>' +
        (work ? row(work, amt(s.raise) + ' per stop') : '') +
        '<p>' +
        (lastChapter(s)
          ? 'The next star is retirement. Finish as many private goals as you can.'
          : 'Departures stops, surprises and the star at the end of the chapter can all move you. Where to? That depends on where you land and what you choose.') +
        '</p><h3>' +
        been.length +
        ' of ' +
        cities.length +
        ' places</h3><div class="cityGrid still">' +
        been
          .map((i) =>
            tile(i, i === s.base ? 'Home base' : i === s.city ? 'Visiting now' : 'Been there', 'disabled'),
          )
          .join('') +
        '</div>',
    )
  }
  if (a === 'stats')
    pane(
      heading('Household', 'Shared account') +
        balances() +
        s.players.map((p, i) => row(name(i) + ' · ' + cast[p.avatar][1], amt(cast[p.avatar][3]))).join('') +
        row('Living expenses', '−₹36k') +
        (s.raise ? row(cities[s.base].job + ' · ' + placeName(s.base), amt(s.raise)) : '') +
        row(
          'Other income / costs',
          amt(s.income + 36 - (s.raise || 0) - s.players.reduce((n, p) => n + cast[p.avatar][3], 0)),
        ) +
        row('Net per stop', amt(s.income)) +
        row('Compatibility', percent(s) === null ? '—' : percent(s) + '%') +
        '<p>Each player saves ₹3,000 per stop in a private wallet. Adi saves ₹6,000.</p><h3>Character perks</h3>' +
        s.players.map((p, i) => '<p><b>' + name(i) + '</b> · ' + cast[p.avatar][2] + '</p>').join(''),
    )
  if (a === 'pause')
    pane(
      heading(local ? 'Pass & play' : 'Room ' + session.code, 'Game menu') +
        B('close', 'Resume', 'pixel primary') +
        B('help', 'How to play', 'pixel secondary') +
        B('map', 'Your journey', 'pixel secondary') +
        (document.fullscreenEnabled ? B('full', 'Toggle fullscreen', 'pixel secondary') : '') +
        B('exit', 'Save & exit', 'pixel secondary') +
        '<p class="hint">' +
        (local ? 'Saved in this browser.' : 'Reopen in the same browser within 7 days of the last move.') +
        '</p>',
    )
}
function remaining() {
  return Math.max(0, Math.ceil((s.deadline - Date.now() - clock) / 1000))
}
setInterval(() => {
  if (s?.phase !== 'talk') return
  if ($('remaining')) $('remaining').textContent = remaining()
  if (local && expire(local)) {
    gate = false
    me = s.active
    put('local', s)
    render()
  } else if (!local && !remaining()) poll()
}, 250)
function close() {
  modal = ''
  overlay.innerHTML = ''
}
async function run(fn) {
  if (busy) return
  busy = true
  document.body.classList.add('busy')
  try {
    await fn()
  } catch (err) {
    toast(err.message || 'Something went wrong. Try again.')
  } finally {
    busy = false
    document.body.classList.remove('busy')
  }
}
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value)
    toast('Copied!')
  } catch {
    window.prompt('Copy this invite', value)
  }
}
async function click(a) {
  const [k, v, w] = a.split('-')
  if (k === 'sound') {
    fx = !fx
    put('sound', fx)
    if (fx) sound()
    for (const b of document.querySelectorAll('[data-act=sound]'))
      b.outerHTML = icon(
        'sound',
        fx ? 'volume-2' : 'volume-x',
        fx ? 'Mute sound effects' : 'Enable sound effects',
      )
    return
  }
  if (k === 'full') {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
    return
  }
  if (k === 'close') return close()

  if (k === 'help') return help(+v || 0)
  if (k === 'legend') return legend()
  if (k === 'cam') return viewControl(v)
  if (k === 'explore') return explore()
  if (k === 'city') {
    preview = (preview + (v === 'next' ? 1 : cities.length - 1)) % cities.length
    return explore()
  }
  if (k === 'cities') return atlas()
  if (k === 'visit') {
    preview = +v
    close()
    return explore()
  }
  if (k === 'length') {
    length = v
    return setup(w)
  }
  if (k === 'resume') return resume()
  if (k === 'exit' || k === 'finish') {
    if (k === 'finish') {
      if (local) put('local', null)
      else put('session', null)
    }
    return home()
  }
  if (k === 'create' || k === 'local') return chooseLength(k)
  if (k === 'join') {
    code = ''
    return askCode()
  }
  if (k === 'pick') {
    username = $('nickname').value
    avatar = +v
    const y = overlay.querySelector('.dialog').scrollTop
    showCast()
    overlay.querySelector('.dialog').scrollTop = y
    return
  }
  if (k === 'recap') {
    const lines = [
      'Jodi · ' + modes[s.mode].name,
      s.players.map((p) => p.name).join(' & ') + ' · ' + (s.loss || 'Retired together at 65'),
      s.age - 21 + ' years together · ' + s.history.length + ' stops',
      journey(),
      'Joint account ' + cash(s.bank) + ' · Bond ' + s.bond + '/100',
      'First-vote compatibility ' + (percent(s) === null ? '—' : percent(s) + '%'),
      new Set(s.places).size +
        ' cities · ' +
        s.counts.trip +
        ' travel memories · ' +
        s.counts.fun +
        ' dates · ' +
        s.counts.build +
        ' projects',
      ...s.players.map(
        (p) =>
          p.name +
          ' completed ' +
          p.goals.filter((i) => {
            const [v, max] = progress(s, p, i)
            return v >= max
          }).length +
          '/3 goals',
      ),
    ]
    return copy(lines.join('\n'))
  }
  if (k === 'copy') return copy(session.code)
  if (k === 'invite') return copy(location.origin + location.pathname + '?room=' + session.code)
  if (k === 'reveal') {
    gate = false
    render()
    return
  }
  if (k === 'spin' || k === 'next') return action(k)
  if (k === 'opt') {
    choice = +v
    render()
    return
  }
  if (k === 'lock' && choice !== null) return action('choose', { choice })
  if (k === 'tile') return legend((s?.route || demo)[+v])
  if (k === 'goals' && local) {
    modal = 'goals'
    return pane(
      heading('Private', 'Whose goals?') +
        '<p>Pass the device before opening.</p>' +
        s.players.map((p, i) => B('private-' + i, img(p.avatar) + name(i), 'pixel secondary')).join(''),
    )
  }
  if (k === 'private') {
    const prev = me
    me = +v
    info('goals')
    me = prev
    return
  }
  info(k)
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]')
  if (e.target === overlay.firstElementChild && !busy) return close()
  if (!b || b.disabled || busy) return
  if (b.dataset.act !== 'sound') sound()
  run(() => click(b.dataset.act))
})
document.addEventListener('submit', (e) => {
  e.preventDefault()
  run(async () => {
    if (e.target.id === 'profile') await profile()
    if (e.target.id === 'join') {
      code = $('code').value.trim().toUpperCase()
      await peek()
    }
  })
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal && !busy) close()
})
document.addEventListener('fullscreenchange', () => {
  for (const b of document.querySelectorAll('.tools [data-act=full]'))
    b.innerHTML = I(document.fullscreenElement ? 'minimize' : 'maximize')
})
home()
new MutationObserver(() => {
  app.inert = !!overlay.firstElementChild
  $('diorama').inert = app.inert || !!$('event') || screen === 'home' || screen === 'lobby'
}).observe(overlay, { childList: true })
const invite = new URLSearchParams(location.search).get('room')
if (invite && !file) {
  code = invite.slice(0, 6).toUpperCase()
  history.replaceState({}, '', location.pathname)
  run(peek)
}
