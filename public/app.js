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
const img = (i) => '<img class="face" alt="' + cast[i][0] + '" src="' + asset('cast' + i + '.webp') + '">'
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
const stars = '<span class="spark"></span>'
const landscape = () =>
  '<div class="cover"></div><div class="fireflies">' +
  Array.from(
    { length: 24 },
    (_, i) =>
      '<i style="left:' +
      ((i * 43 + 27) % 100) +
      '%;top:' +
      ((i * 71 + 42) % 95) +
      '%;animation-delay:-' +
      i * 0.44 +
      's"></i>',
  ).join('') +
  '</div>'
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
  app.innerHTML =
    landscape() +
    tools() +
    '<section class="start"><div class="titleScreen">' +
    '<div class="kicker"><i></i> A two-player board game <i></i></div>' +
    '<h1 aria-label="What’s Mine Is Yours"><span>WHAT\'S MINE</span><span>IS YOURS' +
    heart +
    '</span>' +
    stars +
    stars +
    '</h1>' +
    '<div class="menuButtons">' +
    (resumable ? B('resume', I('rotate-cw') + 'Resume game' + I('chevron-right'), 'pixel mint') : '') +
    (file
      ? B('local', I('gamepad-2') + 'Play together' + I('chevron-right'), 'pixel primary') +
        smallLink('help', 'book-open', 'How to play')
      : B('create', I('plus') + 'Create room' + I('chevron-right'), 'pixel primary') +
        B('join', I('log-in') + 'Join room' + I('chevron-right'), 'pixel secondary') +
        smallLink('local', 'gamepad-2', 'Play on one device')) +
    '</div></div></section>' +
    '<div class="place">' +
    I('map-pin') +
    'Bengaluru, India</div>'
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
function help() {
  modal = 'help'
  pane(
    heading('How to play', 'One life, two players') +
      '<div class="instructions"><p><b>01 &nbsp; Pair up.</b> ' +
      (file
        ? 'Take turns on this device.'
        : 'Create a room, choose your character and send the invite. Your partner can join from their own phone or computer.') +
      ' You share a bank account and a bond meter. Each player has three private goals.</p>' +
      '<p><b>02 &nbsp; Take turns spinning.</b> Move together from 21 to 65 across five locations. Each stop deposits both salaries minus ₹36k in bills, plus income from projects. You each get ₹3k in your personal wallet.</p>' +
      '<p><b>03 &nbsp; Vote privately.</b> Matching choices earn +3 bond. Disagree and you have 60 seconds to switch votes, chat or offer ₹10k. At timeout the spinner’s latest vote wins and costs 9 bond. Milestones need both votes or default to the last option.</p>' +
      '<p><b>04 &nbsp; Watch the special stops.</b> Lightning events resolve automatically. Match answers on a brain tile for ₹20k and +10 bond. Bag tiles are private. A secret joint purchase shows on your statement two turns later and costs 6 bond.</p>' +
      '<p><b>05 &nbsp; Retire together.</b> If your bond hits zero or your savings can’t cover a negative balance, you both lose. Otherwise, compare completed goals at retirement. First-vote matches determine compatibility.</p></div>' +
      B('close', 'Got it', 'pixel primary'),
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
  pane(
    heading(
      mode === 'local'
        ? 'Player one'
        : mode === 'second'
          ? 'Player two'
          : mode === 'join'
            ? 'Join room · ' + esc(code)
            : 'Create room',
      'Choose your character',
    ) +
      '<div class="roster">' +
      cast
        .map(([n], i) =>
          B(
            'pick-' + i,
            img(i) + '<span>' + n + '</span>',
            'portrait ' + (avatar === i ? 'selected' : ''),
            'aria-pressed="' + (avatar === i) + '" ' + (host === i ? 'disabled title="Taken"' : ''),
          ),
        )
        .join('') +
      '</div>' +
      '<div class="bio"><b>' +
      n +
      ' · ' +
      job +
      '</b><small>₹' +
      salary +
      'k / turn</small><p>' +
      skill +
      '</p></div>' +
      '<form id="profile"><label>Player name<input id="nickname" placeholder="' +
      n +
      '" maxlength="15" autocomplete="off" value="' +
      esc(username) +
      '"></label><button class="pixel primary">' +
      { create: 'Create room', join: 'Join room', local: 'Choose player two', second: 'Start game' }[mode] +
      I('arrow-right') +
      '</button></form>',
    true,
  )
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
        920 + i * 235,
      )
    setTimeout(
      () => {
        if (epoch === e) {
          anim = false
          render()
        }
      },
      1450 + hops * 235,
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
const coords = () =>
  innerWidth < innerHeight * 0.98 || (innerWidth < 640 && innerHeight > 520)
    ? [
        [14, 20],
        [38, 12],
        [62, 19],
        [86, 10],
        [86, 41],
        [62, 49],
        [38, 40],
        [14, 51],
        [11, 84],
        [30, 76],
        [50, 87],
        [70, 78],
        [89, 88],
      ]
    : [73, 56, 32, 25, 44, 72, 79, 60, 36, 22, 28, 52, 74].map((y, i) => [6 + (i * 88) / 12, y])
const at = ([x, y]) => 'left:' + x + '%;top:' + y + '%'
function position(i) {
  const token = $('token')
  if (token) token.style.cssText = at(coords()[i])
}
function route() {
  const xy = coords(),
    pos = anim ? s.from : s.pos
  const p = xy.map((v) => v.join(',')).join(' ')
  const trail =
    '<svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="' +
    p +
    '" stroke="#321f38" stroke-width="9"/><polyline points="' +
    p +
    '" stroke="#fff1d2" stroke-width="5"/><polyline points="' +
    xy
      .slice(0, pos + 1)
      .map((v) => v.join(','))
      .join(' ') +
    '" stroke="#ffaa4a" stroke-width="5"/></svg>'
  return (
    trail +
    routes[s.chapter]
      .map((t, i) => {
        const [label, n, c] = types[t]
        return B(
          'tile-' + i,
          I(pos > i ? 'check' : n),
          'tile ' + (i === pos ? 'here' : i < pos ? 'past' : ''),
          'style="' +
            at(xy[i]) +
            ';--tile:' +
            c +
            '" title="' +
            label +
            '" aria-label="Stop ' +
            i +
            ' · ' +
            label +
            '"',
        )
      })
      .join('') +
    '<div id="token" style="' +
    at(xy[pos]) +
    '">' +
    s.players.map((p) => img(p.avatar)).join('') +
    '</div>'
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
  const ch = chapters[s.chapter],
    can = local || s.active === me
  const old = $('message'),
    draft = old?.value || '',
    focus = old && document.activeElement === old,
    scroll = $('event')?.scrollTop || 0
  const pos = anim ? s.from : s.pos
  app.innerHTML =
    '<div class="world" style="background-image:url(' +
    asset(s.chapter + '.webp') +
    ')"></div><div class="hud">' +
    B(
      'stats',
      '<span class="pair">' +
        s.players.map((p) => img(p.avatar)).join('') +
        '</span><div><b>' +
        cash(s.bank) +
        '</b><div class="meter">' +
        heart +
        '<i><i style="width:' +
        s.bond +
        '%"></i></i>' +
        s.bond +
        '</div></div>',
      'balance',
      'aria-label="Household stats"',
    ) +
    B(
      'map',
      '<span class="eyebrow">Chapter 0' +
        (s.chapter + 1) +
        ' · Age ' +
        s.age +
        '</span><strong>' +
        ch[0] +
        '</strong><div class="segments">' +
        Array.from({ length: 12 }, (_, i) => '<i class="' + (i < pos ? 'on' : '') + '"></i>').join('') +
        '</div>',
      'chapter',
    ) +
    '<div class="tools">' +
    icon('sound', fx ? 'volume-2' : 'volume-x', fx ? 'Mute sound effects' : 'Enable sound effects') +
    icon('pause', 'menu', 'Game menu') +
    '</div></div>' +
    '<div id="route">' +
    route() +
    '</div>' +
    '<div class="bottom"><div>' +
    B('journal', I('book-open') + '<span>Journal</span>', 'tool', 'aria-label="Journal"') +
    B('goals', I('target') + '<span>Goals</span>', 'tool', 'aria-label="Goals"') +
    '</div>' +
    '<div class="turn"><div class="turnname">' +
    img(s.players[s.active].avatar) +
    (can && !local ? 'Your turn' : name(s.active) + '’s turn') +
    '</div>' +
    B(
      'spin',
      wheel() + (anim ? 'Spinning' : can ? 'Spin' : 'Waiting…'),
      'pixel primary',
      !can || anim || s.phase !== 'spin' ? 'disabled' : '',
    ) +
    '</div>' +
    '<div class="online"><span>' +
    (local ? 'Pass & play' : 'Playing as ' + name(me)) +
    '</span><small>' +
    (local ? 'Two players' : 'Room ' + session.code) +
    '</small></div></div>' +
    (!anim && s.phase !== 'spin'
      ? '<div class="shade eventShade"><section id="event" class="dialog" role="dialog">' +
        eventPanel() +
        '</section></div>'
      : '')
  if ($('event')) {
    for (const el of app.querySelectorAll('.hud,#route,.bottom')) el.inert = true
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
    '<div class="strip">' +
    I('wallet') +
    cash(s.bank) +
    heart +
    s.bond +
    ' / 100 <span>Age ' +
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
      row('Decision', amt(h.cash)) +
      row('Net payday', amt(h.payday)) +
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
              ? 'Travel to ' + chapters[s.chapter + 1][0]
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
  let label = talk ? 'Negotiation' : types[s.type][0] + ' · ' + chapters[s.chapter][0]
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
            ? 'Both must agree. Otherwise the last option applies.'
            : 'Vote privately. Matching picks earn +3 bond.') +
      '</p>'
  }
  body +=
    '<div class="options">' +
    e.options
      .map((o, i) => {
        const active = talk ? s.votes.includes(i) : choice === i
        const effects = [
          o.cash ? amt(o.cash) : '',
          o.bond ? signed(o.bond) + ' bond' : '',
          o.income ? amt(o.income) + '/turn' : '',
          o.tag && ['fun', 'build', 'trip'].includes(o.tag)
            ? { trip: 'Travel', fun: 'Date', build: 'Project' }[o.tag]
            : '',
        ]
          .filter(Boolean)
          .join(' · ')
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
                  chapters[h.chapter][0] +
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
      heading('Ages 21 to 65', 'Your journey') +
        chapters
          .map(
            ([city, title, min, max], i) =>
              '<div class="maprow ' +
              (i === s.chapter ? 'current' : '') +
              '"><img src="' +
              asset(i + '.webp') +
              '" alt=""><span>' +
              city +
              '<small>' +
              title +
              '</small></span>' +
              min +
              '–' +
              max +
              '</div>',
          )
          .join(''),
    )
  if (a === 'stats')
    pane(
      heading('Household', 'Shared account') +
        balances() +
        s.players.map((p, i) => row(name(i) + ' · ' + cast[p.avatar][1], amt(cast[p.avatar][3]))).join('') +
        row('Living expenses', '−₹36k') +
        row(
          'Other income / costs',
          amt(s.income + 36 - s.players.reduce((n, p) => n + cast[p.avatar][3], 0)),
        ) +
        row('Net per stop', amt(s.income)) +
        row('Compatibility', percent(s) === null ? '—' : percent(s) + '%') +
        '<p>You each save another ₹3,000 privately per stop.</p>',
    )
  if (a === 'pause')
    pane(
      heading(local ? 'Pass & play' : 'Room ' + session.code, 'Game menu') +
        B('close', 'Resume', 'pixel primary') +
        B('help', 'How to play', 'pixel secondary') +
        B('map', 'View chapters', 'pixel secondary') +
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
  if (k === 'help') return help()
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
      'What’s Mine Is Yours',
      s.players.map((p) => p.name).join(' & ') + ' · ' + (s.loss || 'Retired together at 65'),
      s.age - 21 + ' years together · ' + s.history.length + ' stops',
      chapters
        .slice(0, s.chapter + 1)
        .map((c) => c[0])
        .join(' → '),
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
  if (k === 'tile') {
    const t = routes[s.chapter][+v]
    return toast(
      types[t][0] +
        ' · ' +
        {
          start: 'The beginning of this chapter',
          choice: 'Vote on a life decision',
          build: 'Shape your future finances',
          secret: 'Make a private purchase',
          chance: 'A surprise for both players',
          match: 'Guess the same answer for a bonus',
          love: 'Spend time together',
          end: 'A decision that needs both votes',
        }[t],
    )
  }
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
window.addEventListener('resize', () => {
  if ($('route')) $('route').innerHTML = route()
})
document.addEventListener('fullscreenchange', () => {
  for (const b of document.querySelectorAll('.tools [data-act=full]'))
    b.innerHTML = I(document.fullscreenElement ? 'minimize' : 'maximize')
})
home()
new MutationObserver(() => {
  app.inert = !!overlay.firstElementChild
}).observe(overlay, { childList: true })
const invite = new URLSearchParams(location.search).get('room')
if (invite && !file) {
  code = invite.slice(0, 6).toUpperCase()
  history.replaceState({}, '', location.pathname)
  run(peek)
}
