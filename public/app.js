import { display, showPerson, walk, viewControl } from './view.js'
import { placeName, jobs } from './deck.js'
import icons from './icons.js'
import qr from './qr.js'
import { cast, chapters, goals, routes, types } from './deck.js'
import { create, join, act, expire, view, progress, percent } from './game.js'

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
const signed = (n) => (n > 0 ? '+' : '') + n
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

let preview = 0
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
const current = () => s?.city ?? s?.chapter ?? preview
const journey = () =>
  (s.places || chapters.slice(0, s.chapter + 1).map((_, i) => i)).map(placeName).join(' → ')
const tips = {
  start:
    'Both characters start here. Spin to move one to four stops together. The two of you take turns spinning.',
  choice:
    'Make a joint decision. Lock in your own vote first. If your choices differ, you have 60 seconds to agree.',
  love: 'Make time for each other or save the money. Choices marked Date count towards your personal goals.',
  build:
    'Back a project, take a job or invest in a home. Income changes apply to the next payday and every one after it.',
  chance:
    'A surprise happens to both of you. Its effects apply automatically and neither player has to vote.',
  secret:
    'Only the spinner chooses. Spend from your own wallet, skip the purchase or use joint funds secretly. A hidden purchase costs 6 bond two turns later or at retirement.',
  match:
    'Choose what you think your partner will pick. Matching answers earn ₹20,000 and 10 bond. There is no negotiation on this stop.',
  end: 'Choose your next home together. You can relocate for work, return after a short visit, or stay. A split vote at timeout keeps you home. In the final chapter this is your retirement decision.',
}
const navCity = () =>
  '<div class="travelbar">' +
  icon('city-back', 'chevron-left', 'Previous city') +
  '<div><small>' +
  (preview ? 'Explore India' : 'Starting city') +
  '</small><strong>' +
  placeName(preview) +
  '</strong></div>' +
  icon('city-next', 'chevron-right', 'Next city') +
  '</div>'
function explore() {
  screen = 'explore'
  display({ mode: 'explore', city: preview, chapter: 0, pos: 0, cast: [0, 1] })
  app.innerHTML =
    '<div class="exploreNav">' +
    B('exit', I('arrow-left') + ' Main menu', 'paper') +
    B('legend', I('map') + ' Board guide', 'paper') +
    '</div>' +
    navCity() +
    cameraControls() +
    '<div class="dragHelp">Drag to rotate · Select a stop to learn its rules</div>'
}
const smallLink = (a, n, t) => B(a, I(n) + t, 'link')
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

  preview = 0
  display({ mode: 'home', city: 0, chapter: 0, pos: 0, cast: [0, 1] })
  app.innerHTML =
    landscape() +
    tools() +
    '<section class="menu"><div class="mInner"><div class="intro">' +
    I('users-round') +
    ' Two-player board game</div>' +
    '<h1>Jodi' +
    heart +
    '</h1><h3>Two lives. One bank account.</h3>' +
    '<p>Start at 21 in Bengaluru. Choose where to work, what to spend and where to call home.</p>' +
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
      I('map-pin') + '<span><small>Bengaluru, India</small>Explore the board</span>' + I('arrow-right'),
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
      'Create a room and share its six-character code. Or take turns on one device.',
      'users-round',
    ],
    [
      'Follow the path',
      'The numbers on the ground show your route. Tap any stop for its rules. Drag to rotate, or Shift-drag to pan. On a phone, zoom in to pan. The target finds your pair and the square fits the whole board.',
      'The first four stars let you choose where to live. Start in Bengaluru, then follow a job, take a two-stop trip or stay home. The last star is retirement.',
      'map',
    ],
    [
      'Vote in private',
      'Choose an answer and lock it in. Your partner cannot see it until both votes are in. A first-try match adds 3 bond. If you disagree, you have 60 seconds to switch to the same answer.',
      'At zero the spinner’s latest pick wins and you lose 9 bond. A milestone uses its last option instead. Each player can add 30 seconds once or offer ₹10,000 from their wallet once.',
      'timer',
    ],
    [
      'Read your money',
      'The joint balance belongs to both of you. Every stop pays both salaries minus ₹36,000 in expenses. Your wallet gets ₹3,000 separately, or ₹6,000 if you play as Adi. Income changes start next stop.',
      'Cost tags show one-time spending. The heart measures your bond out of 100. Zero bond ends the run. Personal savings automatically cover a shortfall if you can afford it.',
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
  pane(
    '<div class="casting">' +
      heading(title, 'Choose your character') +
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
    heading('Online multiplayer', 'Invite your partner') +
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
function startTurn(before) {
  screen = 'board'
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
    expire(local)
    me = local.active
    if (local.phase === 'vote' && local.votes[me] !== null) me = 1 - me
    s = local
    gate = s.phase === 'vote' || s.phase === 'personal'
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
    const l = create(first)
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
  const data = await api({ action: mode, code, profile })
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
    if (s.phase === 'vote' && action === 'choose') {
      me = 1 - id
      choice = null
      gate = true
    } else me = s.active
    put('local', local)
    startTurn(before)
    if (before.phase === 'spin' && ['vote', 'personal'].includes(s.phase)) {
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
    (anim ? 'Moving…' : 'Stop ' + s.pos + ' / 12') +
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
              ' of 5 · ' +
              chapters[s.chapter][1] +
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
  const old = $('message'),
    draft = old?.value || '',
    focus = old && document.activeElement === old,
    scroll = $('event')?.scrollTop || 0

  display({
    mode: 'board',
    city: current(),
    chapter: s.chapter,
    pos: anim ? s.from : s.pos,
    cast: s.players.map((p) => p.avatar),
  })
  app.innerHTML =
    controls() +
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
  if ($('message')) {
    $('message').value = draft
    if (focus) $('message').focus({ preventScroll: true })
    $('chats').scrollTop = $('chats').scrollHeight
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
const voteRow = (i, v) =>
  '<div class="vote">' +
  img(s.players[i].avatar) +
  '<b>' +
  name(i) +
  '</b><span>' +
  esc(s.event.options[v].text) +
  '</span></div>'
function eventPanel() {
  if (s.phase === 'finish') return finish()
  if (gate)
    return (
      '<div class="center">' +
      img(mine().avatar) +
      heading('Pass the device', name(me) + '’s choice') +
      '<p>Keep your answer private until both players have voted.</p>' +
      B('reveal', 'I’m ready', 'pixel primary') +
      '</div>'
    )
  const e = s.event,
    personal = s.phase === 'personal',
    talk = s.phase === 'talk'
  if (s.phase === 'result') {
    const h = s.history.at(-1)
    return (
      heading(h.reason, h.title) +
      (s.type === 'chance' ? '<p>' + s.event.story + '</p>' : '') +
      (s.initial ? '<div class="votes">' + s.initial.map((v, i) => voteRow(i, v)).join('') + '</div>' : '') +
      '<div class="outcome">' +
      h.text +
      '</div>' +
      row('Choice & character bonuses', amt(h.cash)) +
      row('Pay after living costs', amt(h.payday)) +
      row('Bond', signed(h.bond)) +
      (h.inc ? row('Future income per stop', amt(h.inc)) : '') +
      (h.note ? '<p class="alert">' + esc(h.note) + '</p>' : '') +
      balances() +
      B(
        'next',
        s.ready[me]
          ? 'Waiting for ' + name(1 - me)
          : s.finished
            ? 'Your life recap'
            : s.pos === 12
              ? s.travel?.mode === 'move'
                ? 'Move to ' + placeName(s.travel.city)
                : s.travel?.mode === 'visit'
                  ? 'Visit ' + placeName(s.travel.city)
                  : 'Next chapter'
              : 'Continue' + I('arrow-right'),
        'pixel primary',
        s.ready[me] ? 'disabled' : '',
      )
    )
  }
  if (personal && me !== s.active)
    return (
      '<div class="center">' +
      img(s.players[s.active].avatar) +
      heading('Personal stop', name(s.active) + ' is shopping') +
      '<p>You’ll find out soon enough.</p></div>'
    )
  if (!talk && s.votes[me] != null)
    return (
      '<div class="center">' +
      I('lock') +
      heading('Vote locked', 'Waiting for ' + name(1 - me)) +
      '<p>Both choices will be revealed together.</p></div>'
    )
  let label = talk ? 'Negotiation' : types[s.type][0] + ' · ' + placeName(current())
  let body =
    (talk
      ? '<div class="clock">' + I('timer') + '<span id="remaining">' + remaining() + '</span>s</div>'
      : '') +
    heading(label, e.title) +
    '<p>' +
    e.story +
    '</p>'
  if (talk) {
    body +=
      '<div class="votes">' +
      s.votes.map((v, i) => voteRow(i, v)).join('') +
      '</div><p class="hint">Agree by switching to the same answer. At zero, ' +
      (s.type === 'end' ? 'the last option applies' : name(s.active) + '’s choice wins') +
      ' (−9 bond).</p>'
    if (s.offer)
      body +=
        '<div class="alert">' +
        name(s.offer.id) +
        ' offers ₹10k from their wallet if you both go with their pick.</div>'
  } else {
    body +=
      balances() +
      '<p class="hint">' +
      (personal
        ? 'Your wallet holds ' + cash(mine().wallet) + '. A hidden purchase costs 6 bond when it surfaces.'
        : s.type === 'match'
          ? 'Match to earn ₹20k and 10 bond. No negotiation.'
          : s.type === 'end'
            ? s.chapter === 4
              ? 'Choose your retirement together. If time runs out, you pick the last option.'
              : 'Vote together. If you still disagree after 60 seconds, you stay home.'
            : 'Vote privately. Matching picks earn +3 bond. Disagree and you have 60 seconds to negotiate.') +
      '</p>'
  }
  body +=
    '<div class="options">' +
    e.options
      .map((o, i) => {
        const active = talk ? s.votes.includes(i) : choice === i
        const effects = [
          o.cash
            ? (personal && i === 0 ? 'Wallet cost ' : o.cash < 0 ? 'Cost ' : 'Earn ') + cash(Math.abs(o.cash))
            : '',
          o.bond ? signed(o.bond) + ' bond' : '',
          o.income ? amt(o.income) + ' per stop' : '',
          o.mode ? { stay: 'Stay home', move: 'New home', visit: 'Visit · 2 stops' }[o.mode] : '',
          o.tag === 'home' ? 'Home upgrade' : o.tag === 'work' ? 'Work' : o.tag === 'pet' ? 'Pet' : '',
          o.tag && ['fun', 'build', 'trip'].includes(o.tag)
            ? { trip: 'Travel', fun: 'Date', build: 'Project' }[o.tag]
            : '',
        ]
          .filter(Boolean)
          .map(
            (v) => '<em' + (/^(Wallet cost|Cost |Earn )/.test(v) ? ' class="money"' : '') + '>' + v + '</em>',
          )
          .join('')
        const btn = local && talk ? 'div' : 'button'
        return (
          '<' +
          btn +
          ' class="opt ' +
          (active ? 'selected' : '') +
          '" ' +
          (btn === 'button' ? 'data-act="opt-' + i + '"' : '') +
          (personal && i === 0 && mine().wallet + o.cash < 0 ? ' disabled' : '') +
          '><span class="letter">' +
          String.fromCharCode(65 + i) +
          '</span><div>' +
          (o.mode ? '<img class="sceneThumb" alt="" src="' + asset(o.city + '.webp') + '">' : '') +
          o.text +
          (effects ? '<small>' + effects + '</small>' : '') +
          '</div>' +
          (talk && local
            ? '<div class="localVotes">' +
              s.players
                .map((p, j) =>
                  B(
                    'agree-' + j + '-' + i,
                    img(p.avatar),
                    s.votes[j] === i ? 'yes' : '',
                    'aria-label="' + name(j) + ' picks ' + i + '"',
                  ),
                )
                .join('') +
              '</div>'
            : active
              ? I('check')
              : '') +
          '</' +
          btn +
          '>'
        )
      })
      .join('') +
    '</div>'
  if (talk) {
    const powers = (i) =>
      '<div class="powers">' +
      (local ? name(i) : '') +
      (s.players[i].extend ? smallLink('extend-' + i, 'timer', '+30s') : '') +
      (s.players[i].favour && !s.offer && s.players[i].wallet >= 10
        ? smallLink('favour-' + i, 'gift', 'Offer ₹10k')
        : '') +
      '</div>'
    body += local
      ? '<p class="hint">Tap a portrait beside an option to change that player’s vote.</p>' +
        powers(0) +
        powers(1)
      : powers(me) +
        '<div id="chats">' +
        s.chat.map((m) => '<p><b>' + name(m.id) + '</b> ' + esc(m.text) + '</p>').join('') +
        '</div><form id="chat"><input id="message" placeholder="Make your case…" aria-label="Chat message" maxlength="120" autocomplete="off"><button aria-label="Send">' +
        I('send') +
        '</button></form>'
  } else
    body += B(
      'lock',
      I(personal ? 'shopping-bag' : 'lock') + (personal ? 'Confirm choice' : 'Lock in vote'),
      'pixel primary',
      choice === null ? 'disabled' : '',
    )
  return body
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
        goals[i][1] +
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
        (s.counts.trip >= 4
          ? 'The backpackers'
          : s.bank >= 400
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
    row('Places lived in or visited', journey()) +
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
                  placeName(h.city ?? h.chapter) +
                  ' · Age ' +
                  h.age +
                  ' · ' +
                  h.reason +
                  '</small><b>' +
                  h.title +
                  '</b>' +
                  h.text +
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

  if (a === 'map')
    pane(
      heading('Chapter ' + (s.chapter + 1) + ' · ' + chapters[s.chapter][1], 'Your journey') +
        '<p>' +
        journey() +
        '</p>' +
        (s.raise ? row(jobs[s.base] + ' · ' + placeName(s.base), amt(s.raise) + ' per stop') : '') +
        '<p>' +
        (s.chapter < 4
          ? 'At the next star, move for work, visit for two stops or stay home. A new job replaces your previous city bonus.'
          : 'The next star is retirement. Complete as many private goals as you can.') +
        '</p>' +
        chapters
          .map(
            ([city], i) =>
              '<div class="maprow"><img src="' +
              asset(i + '.webp') +
              '" alt=""><span>' +
              city +
              '<small>' +
              ((s.base ?? s.chapter) === i
                ? 'Home base'
                : current() === i
                  ? 'Visiting'
                  : s.places?.includes(i)
                    ? 'Visited'
                    : 'Possible destination') +
              '</small></span></div>',
          )
          .join(''),
    )
  if (a === 'stats')
    pane(
      heading('Household', 'Shared account') +
        balances() +
        s.players.map((p, i) => row(name(i) + ' · ' + cast[p.avatar][1], amt(cast[p.avatar][3]))).join('') +
        row('Living expenses', '−₹36k') +
        (s.raise ? row(jobs[s.base] + ' · ' + placeName(s.base), amt(s.raise)) : '') +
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
    preview = (preview + (v === 'next' ? 1 : 4)) % 5
    return explore()
  }
  if (k === 'resume') return resume()
  if (k === 'exit' || k === 'finish') {
    if (k === 'finish') {
      if (local) put('local', null)
      else put('session', null)
    }
    return home()
  }
  if (k === 'create' || k === 'local') return setup(k)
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
      'Jodi',
      s.players.map((p) => p.name).join(' & ') + ' · ' + (s.loss || 'Retired together at 65'),
      s.age - 21 + ' years together · ' + s.history.length + ' stops',
      journey(),
      'Joint account ' + cash(s.bank) + ' · Bond ' + s.bond + '/100',
      'First-vote compatibility ' + (percent(s) === null ? '—' : percent(s) + '%'),
      s.counts.trip + ' travel memories · ' + s.counts.fun + ' dates · ' + s.counts.build + ' projects',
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
    if (s.phase === 'talk') return action('choose', { choice: +v })
    choice = +v
    render()
    return
  }
  if (k === 'lock' && choice !== null) return action('choose', { choice })
  if (k === 'agree') return action('choose', { choice: +w }, +v)
  if (k === 'extend' || k === 'favour') return action(k, {}, +v)
  if (k === 'tile') return legend(routes[s?.chapter ?? 0][+v])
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
    if (e.target.id === 'chat') {
      const text = $('message').value.trim()
      if (text) {
        $('message').value = ''
        await action('chat', { text })
      }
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
