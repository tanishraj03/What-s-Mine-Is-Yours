import { display, focus, showPerson, walk, viewControl } from './view.js'
import icons from './icons.js'
import qr from './qr.js'
import {
  bills,
  cast,
  cities,
  crosses,
  goals,
  household,
  modes,
  paydays,
  placeName,
  shared,
  types,
} from './deck.js'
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
  // Popups that sit between turns: where you just landed, and what changed before the next spin
  landed = false,
  notice = null,
  // The walk hasn't reached this spin's payday mark yet
  unpaid = false,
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
const demo = 'start career family love money ticket friends match build health secret chance end'.split(' ')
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
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's')
const badge = (type, cl = '') =>
  '<span class="badge ' + cl + '" style="background:' + types[type][2] + '">' + I(types[type][1]) + '</span>'
// Numbers people can read at a glance: green for good, red for bad.
const money = (n) => '<span class="' + (n < 0 ? 'down' : 'up') + '">' + amt(n) + '</span>'
const bond = (n) => '<span class="' + (n < 0 ? 'down' : 'up') + '">' + heart + signed(n) + '</span>'
const feeling = (n) =>
  n >= 85 ? 'Inseparable' : n >= 65 ? 'Strong' : n >= 45 ? 'Doing okay' : n >= 25 ? 'Shaky' : 'In trouble'
// What the board guide adds to each stop's one-line description
const tips = {
  start: 'You move together and take turns spinning.',
  build: 'The extra money comes with your next payday and every payday after it.',
  ticket: 'A trip lasts two stops, then you go home. Taking a job somewhere means moving there for good.',
  chance: 'It might cost you, pay you or put you on a plane.',
  secret:
    'Pay with your own pocket money and nobody minds. Use shared money in secret and your partner finds out two turns later, which costs you 6 bond.',
  match: 'The same answer wins ₹20,000 and 10 bond. You only get one try.',
  end: 'Take a job in a new city, go on a trip or stay. In the last chapter, this is where you retire.',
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
    '<div class="dragHelp">Drag to look around. Tap a stop to see what it does.</div>'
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
  pane(
    heading('All places', 'Where you could end up') + group('India', true) + group('The world', false),
    true,
  )
}
function chooseLength(next) {
  modal = 'length'
  pane(
    heading(next === 'local' ? 'Playing on one device' : 'Playing on two devices', 'How long have you got?') +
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
              '</strong><span>' +
              m.chapters.length +
              ' chapters, ' +
              m.spins +
              '</span>',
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
    '</h1><h3>Build a life together. Try to agree on it.</h3>' +
    '<p>A board game for two. Spin, see where life takes you, then each choose in secret. Pick the same thing and you both win.</p>' +
    '<div class="actions">' +
    (resumable ? B('resume', I('rotate-cw') + 'Continue your game' + I('chevron-right'), 'pixel mint') : '') +
    (file
      ? ''
      : B(
          'create',
          I('tablet-smartphone') + '<span>Play on two devices<small>You get a code to share</small></span>',
          'pixel primary',
        )) +
    B(
      'local',
      I('smartphone') + '<span>Play on this device<small>Pass it back and forth</small></span>',
      'pixel ' + (file ? 'primary' : 'secondary'),
    ) +
    (file ? '' : B('join', I('log-in') + 'I have a code', 'link')) +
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
  const item = (key) =>
    '<div class="legend">' +
    badge(key) +
    '<div>' +
    (t ? '' : '<b>' + types[key][0] + '</b>') +
    '<p>' +
    types[key][3] +
    (tips[key] ? ' ' + tips[key] : '') +
    '</p></div></div>'
  if (t)
    return pane(heading('Stop', types[t][0]) + item(t) + B('legend', 'See every stop', 'pixel secondary'))
  pane(
    heading('Board guide', 'What each stop does') +
      '<div class="legend"><span class="badge" style="background:#ffc02e">' +
      I('banknote') +
      '</span><div><b>Payday mark</b><p>The gold line across the road. Cross it to collect both salaries, minus ₹' +
      bills +
      'k of bills. There are two in every chapter.</p></div></div><h4>You decide together</h4>' +
      shared.map(item).join('') +
      '<h4>Something different</h4>' +
      ['match', 'secret', 'chance', 'end'].map(item).join('') +
      B('close', 'Got it', 'pixel primary'),
  )
}
const fact = (icon, title, text, color = '#ffe3a3') =>
  '<div class="fact"><span class="badge" style="background:' +
  color +
  '">' +
  I(icon) +
  '</span><div><b>' +
  title +
  '</b><p>' +
  text +
  '</p></div></div>'
const guide = [
  [
    'Grow old together',
    'You’re both 21. Get to 65 as a team.',
    fact(
      'coins',
      'Don’t run out of shared money',
      'You only get paid when you cross a payday mark, so make it last.',
      '#c4dc72',
    ) +
      fact(
        'heart',
        'Don’t drift apart',
        'Your bond drops by ' + wear + ' at every stop, so keep building it up.',
        '#ff9dac',
      ) +
      fact(
        'target',
        'Finish your secret goals',
        'You each get three. Whoever completes more wins the game.',
        '#8edfff',
      ),
  ],
  [
    'How a turn works',
    'It takes about a minute.',
    fact('dice-5', '1. Spin', 'You both move 1 to 4 stops. Cross a payday mark and your salaries come in.') +
      fact('map-pin', '2. Land', 'A card tells you where you are and what’s going on.', '#ffb9a3') +
      fact(
        'lock',
        '3. Choose in secret',
        'You each pick one of three options without telling the other.',
        '#c8a7ff',
      ) +
      fact(
        'sparkles',
        '4. See what happens',
        'Money, bond, jobs, kids and cities can all change.',
        '#88dfb2',
      ),
  ],
  [
    'What if you disagree?',
    'You get one more try, still in secret. Stick with your answer, or switch to theirs?',
    '<div class="table">' +
      row('You pick the same thing', '<span class="up">It’s a deal</span>') +
      row('You both stick', bond(fallout.held.bond)) +
      row('You both switch', money(fallout.crossed.cash)) +
      row('One of you picks something new', bond(fallout.missed.bond) + ' ' + money(fallout.missed.cash)) +
      '</div><p>If you still don’t match, neither of you gets what you wanted.</p>',
  ],
  [
    'Life moves you around',
    'There are ' + cities.length + ' places you can end up in.',
    fact('plane', 'Trips last two stops', 'Then you go back home.', '#7fb8ff') +
      fact('house', 'A new job can move you for good', 'New home, new pay.', '#88dfb2') +
      fact(
        'shuffle',
        'The board changes when you move',
        'New city, new road, new order of stops.',
        '#ffda7b',
      ),
  ],
]
function help(page = 0) {
  modal = 'help'
  const [title, lead, body] = guide[page],
    last = page === guide.length - 1
  pane(
    '<div class="dots">' +
      guide.map((_, i) => '<i class="' + (i === page ? 'on' : '') + '"></i>').join('') +
      '</div>' +
      heading('How to play', title) +
      '<p class="lead">' +
      lead +
      '</p>' +
      body +
      '<div class="steps">' +
      (page ? B('help-' + (page - 1), 'Back', 'pixel secondary') : '') +
      B(last ? 'close' : 'help-' + (page + 1), last ? 'Got it' : 'Next', 'pixel primary') +
      '</div>' +
      B('legend', 'What each stop does', 'readGuide'),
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
      ? 'Player 1'
      : mode === 'second'
        ? 'Player 2, your turn'
        : mode === 'join'
          ? 'Joining game ' + esc(code)
          : 'You'
  const plan = modes[length]
  pane(
    '<div class="casting">' +
      heading(title + ' · ' + plan.name + ', ' + plan.time.toLowerCase(), 'Who do you want to be?') +
      '<div class="selection"><div class="sheet"><div id="figure"></div><div class="who"><h3>' +
      n +
      '</h3><b>' +
      job +
      '</b><em>' +
      'Earns ' +
      cash(salary) +
      ' every payday</em><p><b>Special skill</b>' +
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
      '<form id="profile"><label>Your name<input id="nickname" placeholder="' +
      n +
      '" maxlength="15" autocomplete="off" value="' +
      esc(username) +
      '"></label><button class="pixel primary">' +
      { create: 'Get my code', join: 'Join game', local: 'Next: player 2', second: 'Start game' }[mode] +
      I('arrow-right') +
      '</button></form></div>',
    true,
  )
  showPerson(avatar)
}
function askCode() {
  modal = 'join'
  pane(
    heading('Play on two devices', 'Enter your code') +
      '<form id="join"><label>The six-character code your partner sees<input id="code" placeholder="ABC123" maxlength="6" required pattern="[a-zA-Z2-9]{6}" autocomplete="off" autocapitalize="characters" value="' +
      esc(code) +
      '"></label><button class="pixel primary">Continue' +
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
    heading(modes[s.mode].name + ' · ' + modes[s.mode].time, 'Now get your partner in') +
    '<p>Scan this with the second device, or open the game there and type in the code.</p><div class="qr">' +
    q.createSvgTag({ cellSize: 4, margin: 12, scalable: true }) +
    '</div>' +
    B('copy', session.code + I('copy'), 'roomcode') +
    B('invite', I('link') + 'Copy a link to send', 'pixel primary') +
    '<div class="lobbyfoot">' +
    img(mine().avatar) +
    name(me) +
    ' <span>Waiting for your partner<span class="blink">...</span></span></div></section></div>'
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
// Remember which stories this browser has seen, so the next game tells different ones.
function remember() {
  if (!s.event?.id) return
  const told = (get('told') || []).filter((id) => id !== s.event.id)
  put('told', [...told, s.event.id].slice(-130))
}
// Crossing the mark: coins, a flash of the amount and the balance ticking up
function cashIn() {
  unpaid = false
  sound(880)
  setTimeout(() => sound(1175), 110)
  const old = app.querySelector('.hud')
  if (old) old.outerHTML = hud()
  app.querySelector('.card.cash')?.classList.add('paid')
  app.insertAdjacentHTML(
    'beforeend',
    '<div class="payPop"><small>Payday!</small><strong>' +
      amt(s.paid) +
      '</strong><span>after bills</span></div>',
  )
}
function startTurn(before) {
  screen = 'board'
  const spun = before?.phase === 'spin' && s.phase !== 'spin' && s.turn === before.turn
  if (!before || before.phase !== s.phase || before.turn !== s.turn) {
    choice = null
    gate = false
    landed = spun
    // Anything that changed between turns gets its own popup before the next spin.
    notice =
      s.phase !== 'spin'
        ? null
        : !before || before.phase === 'lobby'
          ? s.turn === 0
            ? { start: true }
            : null
          : before.chapter !== s.chapter || before.city !== s.city
            ? { chapter: before.chapter !== s.chapter, city: before.city !== s.city }
            : null
    modal = ''
    overlay.innerHTML = ''
    remember()
  }
  if (spun && !reduced.matches) {
    anim = true
    unpaid = s.paid != null
    render()
    focus(true)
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
    if (unpaid) {
      const at = paydays(stops(s)).find((stop) => stop > s.from && stop <= s.pos) - s.from
      setTimeout(() => e === epoch && cashIn(), 750 + at * 420 - 60)
    }
    setTimeout(
      () => {
        if (epoch === e) {
          anim = false
          unpaid = false
          render()
        }
      },
      1360 + hops * 420 + (unpaid ? 500 : 0),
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
    landed = false
    notice = null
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
  const profile = { avatar, name: $('nickname').value, recent: get('told') || [] }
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
    put('local', local)
    put('recent', 'local')
    startTurn()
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
      // Whoever spun is already holding the device, so they go straight in.
      gate = action !== 'spin'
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
const face = (i) => img(s.players[i].avatar)
// The road from 21 to 65, with a segment for each chapter.
function timeline() {
  return (
    '<div class="life" role="img" aria-label="Age ' +
    s.age +
    ', chapter ' +
    (s.chapter + 1) +
    ' of ' +
    chapters(s).length +
    '">' +
    chapters(s)
      .map(
        (_, i) =>
          '<i><u style="width:' +
          (i < s.chapter ? 100 : i > s.chapter ? 0 : (100 * (anim ? s.from : s.pos)) / stops(s)) +
          '%"></u></i>',
      )
      .join('') +
    '</div>'
  )
}
const whereabouts = () =>
  s.visitLeft > 0 ? 'Trip · ' + plural(s.visitLeft, 'stop') + ' left' : s.city === s.base ? 'Home' : 'Away'
function hud() {
  // Don't give a surprise away before the card that explains it
  const before = (anim || landed) && s.phase === 'result' && s.receipt,
    now = before ? { ...s.receipt.from, bank: s.receipt.from.bank + (s.paid || 0) } : { ...s }
  if (unpaid) now.bank -= s.paid
  return (
    '<header class="hud">' +
    B(
      'map',
      I(s.visitLeft ? 'plane' : 'house') +
        '<span><small>' +
        whereabouts() +
        '</small><strong>' +
        placeName(s.city) +
        '</strong></span>',
      'card where',
    ) +
    B(
      'map',
      '<span><small>Chapter ' +
        (s.chapter + 1) +
        ' of ' +
        chapters(s).length +
        ' · ' +
        chapters(s)[s.chapter][0] +
        '</small>' +
        timeline() +
        '</span><strong>Age ' +
        s.age +
        '</strong>',
      'card when',
    ) +
    B(
      'stats',
      I('coins') +
        '<span><small>Shared money</small><strong>' +
        cash(now.bank) +
        '</strong></span><em class="' +
        (now.income < 0 ? 'bad' : '') +
        '">' +
        amt(now.income) +
        ' each payday</em>',
      'card cash',
    ) +
    B(
      'stats',
      heart +
        '<span><small>Bond · ' +
        feeling(now.bond) +
        '</small><strong>' +
        now.bond +
        '<sup>/100</sup></strong><span class="bar"><u class="' +
        (now.bond < 25 ? 'low' : now.bond < 45 ? 'mid' : '') +
        '" style="width:' +
        now.bond +
        '%"></u></span></span>',
      'card bond',
    ) +
    B('pause', I('menu'), 'card more', 'aria-label="Menu" title="Menu"') +
    '</header>'
  )
}
const untilPay = () => {
  const n = paydays(stops(s)).find((stop) => stop > s.pos) - s.pos
  return '<span>' + I('banknote') + (n === 1 ? 'Payday is next' : 'Payday in ' + n + ' stops') + '</span>'
}
// The stops each number on the spinner leads to
function ahead() {
  const end = stops(s),
    list = []
  for (let n = 1; n <= 4; n++) {
    const at = Math.min(end, s.pos + n),
      last = list.at(-1)
    if (last?.at === at) last.to = n
    else list.push({ at, n, to: n })
  }
  return (
    '<div class="ahead">' +
    list
      .map(({ at, n, to }) =>
        B(
          'tile-' + at,
          '<i class="n' +
            n +
            '">' +
            (to > n ? n + '–' + to : n) +
            '</i>' +
            badge(s.route[at]) +
            '<b>' +
            types[s.route[at]][0] +
            '</b>' +
            (crosses(end, s.pos, at) ? '<u title="You get paid on the way">' + I('banknote') + '</u>' : ''),
          'next',
        ),
      )
      .join('') +
    '</div>'
  )
}
function dock() {
  const can = local || s.active === me
  return (
    '<footer class="dock"><div class="turn">' +
    face(s.active) +
    '<div><strong>' +
    (can && !local ? 'Your turn' : name(s.active) + '’s turn') +
    '</strong><small>' +
    (anim
      ? 'You both move ' + plural(s.roll, 'stop')
      : s.pos
        ? 'Stop ' + s.pos + ' of ' + stops(s)
        : 'At the start') +
    '</small></div></div>' +
    '<div class="coming"><small>' +
    (anim ? 'Here you go…' : 'Where you could land' + untilPay()) +
    '</small>' +
    (anim ? '<div class="ahead"><div class="rolled">' + s.roll + '</div></div>' : ahead()) +
    '</div>' +
    B(
      'spin',
      wheel() + '<span>' + (anim ? 'Moving' : can ? 'Spin' : 'Waiting for ' + name(s.active)) + '</span>',
      'pixel primary go',
      !can || anim || s.phase !== 'spin' ? 'disabled' : '',
    ) +
    '<nav>' +
    B('goals', I('target') + 'My goals') +
    B('journal', I('book-open') + 'Our story') +
    B('help', I('circle-help') + 'How to play') +
    '</nav></footer>'
  )
}
const boardControls = () =>
  '<div class="cameras">' +
  icon('cam-plus', 'plus', 'Zoom in') +
  B('cam-minus', '−', 'tool', 'title="Zoom out" aria-label="Zoom out"') +
  icon('cam-follow', 'target', 'Find us on the board') +
  icon('cam-all', 'maximize', 'See the whole board') +
  icon('cam-labels', 'map-pin', 'Show all names') +
  '</div>'
function wheel() {
  return (
    '<span class="wheel"><span class="disc" style="--angle:' +
    (anim ? 1080 - 90 * (s.roll - 1) : 0) +
    'deg"><b>1</b><b>2</b><b>3</b><b>4</b></span></span>'
  )
}
const placeCard = (i, label, text) =>
  '<div class="ticket"><img src="' +
  asset(i + '.webp') +
  '" alt=""><div><small>' +
  label +
  '</small><strong>' +
  placeName(i) +
  '</strong><span>' +
  text +
  '</span></div></div>'
// Shown after every move: where you are, what this stop is and what to do next.
function landing() {
  const [title, , , what] = types[s.type],
    left = stops(s) - s.pos,
    spinner = local || s.active !== me ? name(s.active) : 'You',
    solo = s.type === 'secret',
    watching = solo && !local && s.active !== me
  return (
    '<section class="landing" role="dialog" aria-label="Where you landed"><div class="landTop" style="background:' +
    types[s.type][2] +
    '">' +
    badge(s.type, 'big') +
    '<div><small>' +
    spinner +
    ' spun a ' +
    s.roll +
    '. You landed on</small><h2>' +
    title +
    '</h2></div></div><div class="landBody"><p>' +
    what +
    '</p>' +
    (s.paid == null
      ? ''
      : '<p class="paidLine">' +
        I('banknote') +
        '<span>' +
        (s.paid < 0
          ? 'You passed payday, but bills came to more than your pay: '
          : 'You passed payday! Salaries minus bills: ') +
        '</span>' +
        money(s.paid) +
        '</p>') +
    '<ul class="facts"><li>' +
    I('map-pin') +
    placeName(s.city) +
    (s.visitLeft ? ', on a trip' : '') +
    '</li><li>' +
    I('cake') +
    'You’re both ' +
    s.age +
    '</li><li>' +
    I('flag') +
    (left
      ? plural(left, 'stop') + ' to the chapter end'
      : lastChapter(s)
        ? 'Retirement!'
        : 'End of chapter ' + (s.chapter + 1)) +
    '</li></ul>' +
    (local && s.type !== 'chance'
      ? '<p class="hush">' +
        I('eye-off') +
        name(1 - s.active) +
        ', look away. ' +
        name(s.active) +
        (solo ? ' has something private to look at.' : ' goes first.') +
        '</p>'
      : '') +
    B(
      'landed',
      watching
        ? 'Okay'
        : s.type === 'chance'
          ? 'See what happened'
          : local
            ? 'I’m ' + name(s.active) + ', show me'
            : 'See what’s up',
      'pixel primary go',
    ) +
    '</div></section>'
  )
}
// Shown before a spin when something big changed: a new game, a new chapter or a new city.
function news() {
  const [title, from, to] = chapters(s)[s.chapter]
  if (notice.start) {
    const fresh = !get('played')
    return (
      '<div class="couple">' +
      face(0) +
      heart +
      face(1) +
      '</div><div class="center">' +
      heading('Your story starts here', name(0) + ' &amp; ' + name(1)) +
      '</div>' +
      placeCard(s.city, 'Your first home', 'You’re both 21, with ' + cash(s.bank) + ' between you.') +
      '<p>Get to 65 together without going broke or drifting apart.</p>' +
      (local
        ? '<h4>Each of you has 3 secret goals</h4><div class="pair">' +
          s.players
            .map((p, i) => B('private-' + i, face(i) + name(i) + '’s goals', 'pixel secondary'))
            .join('') +
          '</div>'
        : '<h4>Your secret goals</h4>' + goalsList(mine())) +
      (fresh ? B('help', 'Show me how to play', 'pixel primary go') : '') +
      B('begin', fresh ? 'Skip and start' : 'Start playing', 'pixel ' + (fresh ? 'secondary' : 'primary go'))
    )
  }
  const home = s.city === s.base
  return (
    (notice.chapter
      ? heading(
          'Chapter ' + (s.chapter + 1) + ' of ' + chapters(s).length + ' · Ages ' + from + ' to ' + to,
          title,
        ) + timeline()
      : heading(
          home ? 'You’re home' : 'You’ve arrived',
          (home && s.places.indexOf(s.city) < s.places.length - 1 ? 'Back in ' : 'Welcome to ') +
            placeName(s.city),
        )) +
    placeCard(
      s.city,
      s.visitLeft ? 'On a trip · ' + plural(s.visitLeft, 'stop') : 'Home',
      cities[s.city].country + ' · ' + cities[s.city].tag,
    ) +
    '<p>' +
    (s.visitLeft
      ? 'You’re here for ' + plural(s.visitLeft, 'stop') + ', then you go back to ' + placeName(s.base) + '.'
      : notice.city
        ? 'This is home for now. The road ahead has changed too.'
        : 'Same city, new road. The stops have been shuffled.') +
    '</p><div class="table">' +
    row('Shared money', cash(s.bank) + ' <small>' + amt(s.income) + ' each payday</small>') +
    row('Bond', s.bond + ' <small>' + feeling(s.bond) + '</small>') +
    '</div>' +
    B('begin', 'Next spin: ' + (local || s.active !== me ? name(s.active) : 'you'), 'pixel primary go')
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
  const arriving = !anim && landed && s.phase !== 'spin',
    panel = anim || arriving ? '' : s.phase !== 'spin' ? eventPanel() : notice ? news() : ''
  focus(anim || (s.phase !== 'spin' && s.phase !== 'finish'))
  app.innerHTML =
    hud() +
    boardControls() +
    (arriving ? landing() : dock()) +
    (panel
      ? '<div class="shade eventShade"><section id="event" class="dialog" role="dialog" aria-modal="true">' +
        panel +
        '</section></div>'
      : '')
  $('diorama').inert = !!$('event') || !!overlay.firstElementChild
  if ($('event')) {
    for (const el of app.querySelectorAll('.hud,.dock,.cameras')) el.inert = true
    $('event').scrollTop = scroll
  }
  // Enter or space always continues.
  if (!overlay.firstElementChild) app.querySelector('.go:enabled')?.focus({ preventScroll: true })
}

const balances = () =>
  '<div class="strip"><span>' +
  I('coins') +
  cash(s.bank) +
  '</span><span>' +
  heart +
  'Bond ' +
  s.bond +
  '</span><span>' +
  I('cake') +
  'Age ' +
  s.age +
  '</span></div>'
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
        (s.second[i] === s.initial[i] ? ' stuck with' : ' switched') +
        '</b><span>' +
        (s.second[i] === s.initial[i] ? '' : '<s>' + esc(optionText(s.initial[i])) + '</s> → ') +
        esc(optionText(s.second[i])) +
        '</span></div></div>',
    )
    .join('') +
  '</div>'
const stakes = () =>
  '<div class="stakes"><div class="good"><b>You match</b><span>Deal!</span></div><div><b>You both stick</b>' +
  bond(fallout.held.bond) +
  '</div><div><b>You both switch</b>' +
  money(fallout.crossed.cash) +
  '</div><div><b>Someone picks new</b>' +
  bond(fallout.missed.bond) +
  money(fallout.missed.cash) +
  '</div></div>'
const countdown = () =>
  '<div class="clock">' + I('timer') + '<span id="remaining">' + remaining() + '</span>s</div>'
function nextLabel() {
  if (s.ready[me]) return 'Waiting for ' + name(1 - me)
  if (s.finished) return 'See how it all went'
  const t = s.travel
  if (t?.mode === 'move') return I('plane') + 'Move to ' + placeName(t.city)
  if (t?.mode === 'visit') return I('plane') + 'Fly to ' + placeName(t.city)
  if (s.city !== s.base && (t || s.visitLeft === 1)) return 'Head home to ' + placeName(s.base)
  return lastStop()
    ? 'Start the next chapter'
    : 'Next spin: ' + (local || s.active === me ? name(1 - s.active) : 'you')
}
// Everything that changed, line by line, then where that leaves you.
function receipt(h) {
  if (!s.receipt) return row('Shared money', money(h.cash + h.payday)) + row('Bond', bond(h.bond))
  const { from, lines, payday } = s.receipt
  const line = ([label, a, b, inc]) =>
    a || b || inc
      ? '<div class="line"><span>' +
        esc(label) +
        '</span><b>' +
        (a ? money(a) : '') +
        (b ? bond(b) : '') +
        (inc ? '<span class="' + (inc < 0 ? 'down' : 'up') + '">' + amt(inc) + ' each payday</span>' : '') +
        '</b></div>'
      : ''
  const total = (icon, label, now, change) =>
    '<div>' + icon + '<small>' + label + '</small><strong>' + now + '</strong>' + change + '</div>'
  return (
    '<div class="totals">' +
    total(I('coins'), 'Shared money', cash(s.bank), money(s.bank - from.bank)) +
    total(heart, 'Bond · ' + feeling(s.bond), s.bond, bond(s.bond - from.bond)) +
    '</div><div class="receipt">' +
    lines.map(line).join('') +
    line(['Payday, after bills', payday, 0, 0]) +
    line(['Everyday life', 0, -s.receipt.wear, 0]) +
    '</div>'
  )
}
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
// What an option costs and gives, in the order people look for it
function effects(o, wallet) {
  const to = destination(o),
    chip = (text, kind = '') => '<em class="' + kind + '">' + text + '</em>',
    side = ({ cash, bond: b, income }) =>
      [cash ? money(cash) : '', b ? bond(b) : '', income ? money(income) + ' each payday' : '']
        .filter(Boolean)
        .join(' ') || 'nothing'
  if (o.risk)
    return (
      '<span class="odds">' +
      I('dices') +
      '<span><b>' +
      Math.round(o.risk.chance * 100) +
      '% chance</b> ' +
      side(o.risk.win) +
      '</span><span><b>If not</b> ' +
      side(o.risk.lose) +
      '</span></span>'
    )
  return [
    o.cash
      ? chip(amt(o.cash) + (wallet ? ' pocket money' : ''), o.cash < 0 ? 'bad' : 'good')
      : chip('Free', 'plain'),
    o.bond ? chip(heart + signed(o.bond), o.bond < 0 ? 'bad' : 'good') : '',
    o.income ? chip(amt(o.income) + ' each payday', o.income < 0 ? 'bad' : 'good') : '',
    o.mode === 'move'
      ? chip(I('house') + 'You move there', 'go')
      : to === '?'
        ? chip(I('plane') + 'Surprise trip', 'go')
        : to !== null
          ? chip(I('plane') + 'Trip', 'go')
          : '',
    o.job ? chip(I('briefcase-business') + 'New job', 'go') : '',
    o.gives ? chip(I(household[o.gives][1]) + household[o.gives][0], 'go') : '',
    !wallet && o.cash < 0 && s.bank + o.cash < 0 ? chip('More than you have', 'warn') : '',
    { fun: chip('Fun', 'plain'), build: chip('Project', 'plain'), family: chip('Family', 'plain') }[o.tag] ||
      '',
  ].join('')
}
const verdict = {
  Agreed: 'You agreed!',
  'In sync': 'Same answer!',
  'Out of sync': 'Not this time',
  Deal: 'It’s a deal',
  'No deal': 'No deal',
  Surprise: 'Surprise',
  Secret: 'Secret treat',
}
function eventPanel() {
  if (s.phase === 'finish') return finish()
  const e = s.event,
    personal = s.phase === 'personal',
    talk = s.phase === 'talk',
    match = s.type === 'match',
    other = name(1 - me)
  const stopName = (text) =>
    '<div class="stopName">' +
    badge(s.type) +
    '<span>' +
    types[s.type][0] +
    '<small>' +
    text +
    '</small></span></div>'
  if (gate)
    return (
      (talk ? countdown() : '') +
      '<div class="center">' +
      face(me) +
      heading('Pass the device to', name(me)) +
      '<p>' +
      (talk
        ? 'You picked different things, so you each get one more try.'
        : name(1 - me) + ' has chosen. Don’t say what!') +
      '</p></div>' +
      (talk ? firstVotes() : '') +
      B('reveal', 'I’m ' + name(me), 'pixel primary go')
    )
  if (s.phase === 'result') {
    const h = s.history.at(-1),
      going = s.travel && s.travel.mode !== 'stay',
      bad = h.reason === 'No deal' || h.reason === 'Out of sync' || s.luck === false
    return (
      stopName(placeName(s.city)) +
      '<h2>' +
      (h.reason === 'Surprise' ? esc(h.title) : verdict[h.reason] || esc(h.title)) +
      '</h2>' +
      (s.type === 'chance' ? '<p>' + esc(e.story) + '</p>' : '') +
      (s.second ? bothVotes() : s.initial && h.reason !== 'Agreed' ? firstVotes() : '') +
      '<div class="outcome ' +
      (bad ? 'sad' : '') +
      '">' +
      esc(h.text) +
      '</div>' +
      (going
        ? placeCard(
            s.travel.city,
            s.travel.mode === 'move' ? 'Your new home' : 'A trip for two stops',
            cities[s.travel.city].country + ' · ' + cities[s.travel.city].tag,
          )
        : '') +
      (h.note ? '<p class="note">' + I('sparkles') + '<span>' + esc(h.note) + '</span></p>' : '') +
      receipt(h) +
      B('next', nextLabel(), 'pixel primary go', s.ready[me] ? 'disabled' : '')
    )
  }
  if (personal && me !== s.active)
    return (
      '<div class="center">' +
      face(s.active) +
      heading('Secret treat', name(s.active) + ' is choosing') +
      '<p>You can’t see what it is. If ' +
      name(s.active) +
      ' uses your shared money, you’ll find out in two turns.</p></div>'
    )
  if (s.votes[me] != null)
    return (
      (talk ? countdown() : '') +
      '<div class="center">' +
      face(1 - me) +
      heading('Your answer is locked in', 'Waiting for ' + other) +
      '<p>' +
      (talk
        ? 'Did you both switch? Did either of you? You’ll see in a moment.'
        : 'You’ll both see the answers at the same time.') +
      '</p></div>'
    )
  return (
    (talk ? countdown() : '') +
    (talk ? '' : stopName(placeName(s.city) + ' · Age ' + s.age)) +
    '<h2>' +
    (talk ? 'Stick or switch?' : esc(e.title)) +
    '</h2>' +
    (talk
      ? '<p>You picked different things. Choose once more, in secret.</p>' + stakes()
      : '<p class="story">' +
        esc(e.story) +
        '</p><p class="ask">' +
        I(personal ? 'eye-off' : match ? 'brain' : 'lock') +
        '<span>' +
        (personal
          ? 'Only you can see this. You have ' + cash(mine().wallet) + ' pocket money.'
          : match
            ? 'Pick what you think ' + other + ' will pick. Match to win ₹20k and 10 bond.'
            : 'Pick one in secret. ' +
              (local && s.votes[1 - me] !== null ? other + ' has already chosen.' : other + ' picks too.')) +
        '</span></p>') +
    '<div class="options">' +
    e.options
      .map((o, i) => {
        const active = choice === i,
          tags = match ? '' : effects(o, personal && i === 0)
        return (
          '<button type="button" class="opt ' +
          (active ? 'selected' : '') +
          '" aria-pressed="' +
          active +
          '" data-act="opt-' +
          i +
          '"' +
          (personal && i === 0 && mine().wallet + o.cash < 0 ? ' disabled' : '') +
          '>' +
          thumb(destination(o)) +
          '<div>' +
          esc(o.text) +
          (talk && s.initial.includes(i)
            ? '<span class="backer">' +
              face(s.initial.indexOf(i)) +
              (s.initial[me] === i ? 'Your pick' : other + '’s pick') +
              '</span>'
            : '') +
          (tags ? '<small>' + tags + '</small>' : '') +
          '</div>' +
          '<span class="tick">' +
          (active ? I('check') : '') +
          '</span></button>'
        )
      })
      .join('') +
    '</div>' +
    B(
      'lock',
      choice === null
        ? 'Pick one'
        : personal
          ? 'Confirm'
          : talk
            ? 'Lock in my final answer'
            : 'Lock in my answer',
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
const job = (p) => p.job || cast[p.avatar][1]
// Everyone and everything you've picked up along the way
const familyRow = () => {
  const life = s.life || {},
    list = Object.keys(household).filter((key) => life[key])
  return list
    .map((key) =>
      row(I(household[key][1]) + household[key][0], typeof life[key] === 'string' ? life[key] : 'Yes'),
    )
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
      s.loss ? 'The end, at ' + s.age : 'You made it to 65',
      { Bankrupt: 'You ran out of money', 'Drifted apart': 'You drifted apart' }[s.loss] ||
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
    '<div class="winner">' +
    (s.loss
      ? ''
      : total[0] === total[1]
        ? face(0) + face(1) + '<strong>It’s a tie</strong>'
        : face(total[0] > total[1] ? 0 : 1) +
          '<strong>' +
          name(total[0] > total[1] ? 0 : 1) +
          ' wins</strong>') +
    '<span>' +
    name(0) +
    ' finished ' +
    plural(total[0], 'goal') +
    ', ' +
    name(1) +
    ' ' +
    total[1] +
    '.</span></div>' +
    balances() +
    '<div class="table">' +
    row('Picked the same thing first time', percent(s) === null ? '—' : percent(s) + '%') +
    row('Deals made on the second try', s.counts.deal) +
    row('Places you saw', new Set(s.places).size + ' of ' + cities.length) +
    row('Trips', s.counts.trip) +
    row('Projects started', s.counts.build) +
    familyRow() +
    '</div><p class="route">' +
    journey() +
    '</p>' +
    s.players
      .map(
        (p, i) =>
          '<details><summary>' +
          name(i) +
          ' · ' +
          total[i] +
          ' of 3 goals</summary>' +
          goalsList(p) +
          '</details>',
      )
      .join('') +
    '<div class="pair">' +
    B('journal', I('book-open') + 'Our story', 'pixel secondary') +
    B('recap', I('copy') + 'Copy summary', 'pixel secondary') +
    '</div>' +
    B('finish', 'Main menu', 'pixel primary')
  )
}
function info(a) {
  modal = a
  if (a === 'goals')
    pane(
      heading('Only for ' + name(me), 'Your secret goals') +
        '<p>Finish more of these than ' +
        name(1 - me) +
        ' and you win.</p>' +
        goalsList(mine()) +
        '<div class="table">' +
        row(
          'Your pocket money',
          cash(mine().wallet) + ' <small>+₹' + (mine().avatar === 14 ? 12 : 6) + 'k each payday</small>',
        ) +
        '</div>' +
        fact('sparkles', 'Your skill', cast[mine().avatar][2]) +
        B('close', 'Done', 'pixel primary'),
    )
  if (a === 'journal')
    pane(
      heading('Everything so far', 'Our story') +
        (s.history.length
          ? [...s.history]
              .reverse()
              .map(
                (h) =>
                  '<article><small>' +
                  placeName(h.city) +
                  ' · Age ' +
                  h.age +
                  '</small><b>' +
                  esc(h.title) +
                  '</b>' +
                  esc(h.text) +
                  '<p>' +
                  money(h.cash + h.payday) +
                  ' ' +
                  bond(h.bond) +
                  '</p>' +
                  (h.note ? esc(h.note) : '') +
                  '</article>',
              )
              .join('')
          : '<p>Nothing yet. Take your first spin!</p>'),
    )

  if (a === 'map') {
    const been = [...new Set(s.places)]
    pane(
      heading(
        'Chapter ' + (s.chapter + 1) + ' of ' + chapters(s).length + ' · Age ' + s.age,
        chapters(s)[s.chapter][0],
      ) +
        timeline() +
        '<div class="chapters">' +
        chapters(s)
          .map(
            ([title, from, to], i) =>
              '<div class="' +
              (i === s.chapter ? 'on' : i < s.chapter ? 'past' : '') +
              '"><b>' +
              title +
              '</b><small>' +
              from +
              ' to ' +
              to +
              '</small></div>',
          )
          .join('') +
        '</div><p>' +
        (s.visitLeft
          ? 'You’re on a trip to ' +
            placeName(s.city) +
            ' for ' +
            plural(s.visitLeft, 'more stop') +
            '. Home is ' +
            placeName(s.base) +
            '.'
          : 'You live in ' + placeName(s.base) + '.') +
        ' ' +
        plural(stops(s) - s.pos, 'stop') +
        ' until ' +
        (lastChapter(s) ? 'you retire.' : 'the next chapter.') +
        '</p><h4>Places you’ve been: ' +
        been.length +
        ' of ' +
        cities.length +
        '</h4><div class="cityGrid still">' +
        been
          .map((i) => tile(i, i === s.base ? 'Home' : i === s.city ? 'You’re here' : 'Visited', 'disabled'))
          .join('') +
        '</div>',
    )
  }
  if (a === 'stats') {
    const extra = s.income + bills - (s.raise || 0) - s.players.reduce((n, p) => n + cast[p.avatar][3], 0)
    pane(
      heading('Our life', 'Money and bond') +
        '<div class="totals"><div>' +
        I('coins') +
        '<small>Shared money</small><strong>' +
        cash(s.bank) +
        '</strong></div><div>' +
        heart +
        '<small>Bond</small><strong>' +
        s.bond +
        '</strong><span>' +
        feeling(s.bond) +
        '</span></div></div><h4>What you get every payday</h4><div class="table">' +
        s.players.map((p, i) => row(name(i) + ' · ' + job(p), money(cast[p.avatar][3]))).join('') +
        (s.raise ? row('Working in ' + placeName(s.base), money(s.raise)) : '') +
        (extra ? row('Raises, projects and other changes', money(extra)) : '') +
        row('Bills', money(-bills)) +
        row('Total', money(s.income)) +
        '</div>' +
        (familyRow() ? '<h4>Your household</h4><div class="table">' + familyRow() + '</div>' : '') +
        '<h4>How to look after your bond</h4><p>It drops by ' +
        wear +
        ' at every stop. Agreeing, having fun and making time for each other bring it back up. At zero, the game ends.</p>' +
        '<h4>Skills</h4>' +
        s.players.map((p, i) => '<p><b>' + name(i) + '.</b> ' + cast[p.avatar][2] + '</p>').join('') +
        B('close', 'Done', 'pixel primary'),
    )
  }
  if (a === 'pause')
    pane(
      heading(local ? 'Playing on one device' : 'Game code ' + session.code, 'Paused') +
        B('close', 'Keep playing', 'pixel primary') +
        B('help', I('circle-help') + 'How to play', 'pixel secondary') +
        B('legend', I('map') + 'What each stop does', 'pixel secondary') +
        B(
          'sound',
          I(fx ? 'volume-2' : 'volume-x') + (fx ? 'Sound is on' : 'Sound is off'),
          'pixel secondary',
        ) +
        (document.fullscreenEnabled ? B('full', I('maximize') + 'Full screen', 'pixel secondary') : '') +
        B('exit', I('save') + 'Save and leave', 'pixel secondary') +
        '<p class="hint">' +
        (local
          ? 'Your game is saved on this device.'
          : 'Your game is saved for 7 days. Come back in this same browser.') +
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
    if (modal === 'pause') return info('pause')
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
  if (k === 'close') {
    // The first-time guide leads straight into the game.
    if (modal === 'help' && notice?.start && !get('played')) {
      put('played', true)
      close()
      return render()
    }
    return close()
  }
  if (k === 'landed') {
    landed = false
    return render()
  }
  if (k === 'begin') {
    put('played', true)
    notice = null
    return render()
  }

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
      s.players.map((p) => p.name).join(' & ') + ' · ' + (s.loss || 'Made it to 65 together'),
      s.age - 21 + ' years together · ' + s.history.length + ' stops',
      journey(),
      'Shared money ' + cash(s.bank) + ' · Bond ' + s.bond + '/100',
      'Picked the same thing first time: ' + (percent(s) === null ? '—' : percent(s) + '%'),
      new Set(s.places).size + ' cities · ' + s.counts.trip + ' trips · ' + s.counts.build + ' projects',
      ...s.players.map(
        (p) =>
          p.name +
          ' completed ' +
          p.goals.filter((i) => {
            const [v, max] = progress(s, p, i)
            return v >= max
          }).length +
          ' of 3 goals',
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
      heading('Secret goals', 'Who’s looking?') +
        '<p>Make sure the other person can’t see the screen.</p>' +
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
