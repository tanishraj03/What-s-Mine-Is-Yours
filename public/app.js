import { display, focus, showPerson, walk, viewControl } from './view.js'
import icons from './icons.js'
import qr from './qr.js'
import {
  cast,
  cities,
  crosses,
  dreams,
  household,
  modes,
  paydays,
  placeName,
  powers,
  shared,
  types,
} from './deck.js'
import {
  create,
  join,
  act,
  expire,
  percent,
  chapters,
  stops,
  lastChapter,
  fallout,
  wear,
  goals,
  canUse,
  canSay,
} from './game.js'
import { games, gameName } from './games.js'
import { run as playLive } from './arcade.js'
import { prompt, table } from './tables.js'
import { ending } from './ending.js'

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
  // The dream being picked, and the one the other player already has
  dream = null,
  taken = null,
  draft = null,
  // Mini games: the turn whose rules have been read, and whether one is being played right now
  briefed = -1,
  playing = false,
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
const demo = 'start career family love money ticket friends game choice health secret chance end'.split(' ')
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
  ticket: 'A trip lasts two stops, then you go home. Taking a job somewhere means moving there for good.',
  chance: 'It might cost you, pay you or put you on a plane.',
  secret: 'Keep it to yourself, come clean or walk away. About two in three secrets come out later.',
  game: 'There are more than twenty. Win one and you can overrule your partner, once, when you disagree.',
  end: 'Take a job in a new city, go on a trip or stay. In the last chapter, there’s one final question.',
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
  playing = false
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
    '</h1><h3>You promised each other everything. Now try to agree on it.</h3>' +
    '<p>Two people, two dreams, one life. Fall in love, fight about money, keep a secret, have a baby or don’t. Can you both get what you want by 65?</p>' +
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
      '</span><div><b>Payday mark</b><p>The gold line across the road. Cross it and your pay comes in. There are two in every chapter.</p></div></div><h4>You decide together</h4>' +
      shared.map(item).join('') +
      '<h4>Something different</h4>' +
      ['game', 'secret', 'chance', 'end'].map(item).join('') +
      '<h4>These can turn up anywhere</h4>' +
      ['sequel', 'truth', 'crisis'].map(item).join('') +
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
    'Keep your promise',
    'You’re 21, in love, and you each have a dream. You promised they’d both come true.',
    fact(
      'target',
      'Three dreams',
      'One each, and one you share. They’re always at the top of the screen.',
      '#8edfff',
    ) +
      fact(
        'signpost',
        'Every big choice counts',
        'Choices move dreams forwards or backwards. Often what helps yours hurts theirs.',
        '#ffab75',
      ) +
      fact(
        'heart',
        'Stay together',
        'You both lose if the money runs out or your bond does. Bond drops by ' + wear + ' at every stop.',
        '#ff9dac',
      ),
  ],
  [
    'How a turn works',
    'It takes about a minute.',
    fact('dice-5', '1. Spin', 'You both move 1 to 4 stops. Cross a payday mark and your pay comes in.') +
      fact(
        'map-pin',
        '2. Land',
        'Something happens: a crossroads, a mini game, a temptation, a fight.',
        '#ffb9a3',
      ) +
      fact('lock', '3. Choose in secret', 'You each pick an option without telling the other.', '#c8a7ff') +
      fact(
        'sparkles',
        '4. Live with it',
        'Some choices come back years later. Not always kindly.',
        '#88dfb2',
      ),
  ],
  [
    'When you disagree',
    'You get one more try, still in secret. Stick with your answer, or give in to theirs?',
    '<div class="table">' +
      row('You pick the same thing', '<span class="up">It’s a deal</span>') +
      row('You both stick', bond(fallout.held.bond)) +
      row('You both switch', money(fallout.crossed.cash)) +
      row('One of you picks something new', bond(fallout.missed.bond) + ' ' + money(fallout.missed.cash)) +
      '</div><p>Got the last word from a mini game? Use it here, and your answer simply wins. It costs 8 bond.</p>',
  ],
  [
    'Your tricks',
    'Three things that can turn a game around.',
    fact(
      'zap',
      'Your power',
      'Each character has one, and it works once per chapter. The button lights up when you can use it.',
      '#ffda7b',
    ) +
      fact(
        'gamepad-2',
        'Mini games',
        'Race, block or knock each other out. Win to earn the last word in a future argument.',
        '#8edfff',
      ) +
      fact('eye-off', 'Secrets', 'They help your own dream. Until they come out.', '#c8a7ff'),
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
  dream = null
  modal = 'cast'
  showCast()
}

function showCast() {
  const [n, job, power] = cast[avatar],
    [title2, sign, does] = powers[power]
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
      '</b><p><b>' +
      I(sign) +
      title2 +
      '</b>' +
      does +
      ' <i>Once per chapter.</i></p></div></div>' +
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
      'Next: your dream' +
      I('arrow-right') +
      '</button></form></div>',
    true,
  )
  showPerson(avatar)
}
// Everyone picks what they want most from life. Out loud, so the other one knows exactly what's at stake.
function showDream() {
  modal = 'dream'
  const who = draft.name.trim() || cast[draft.avatar][0]
  pane(
    heading(esc(who) + ' · ' + modes[length].name, 'What do you want most?') +
      '<p>This is your dream. Your partner will know it, and promise to help. You’ll share a third one, too.</p>' +
      '<div class="wishes">' +
      Object.entries(dreams)
        .map(([key, [title, sign, color, what]]) =>
          B(
            'wish-' + key,
            '<span class="badge" style="background:' +
              color +
              '">' +
              I(sign) +
              '</span><span><b>' +
              title +
              '</b><small>' +
              (taken === key ? 'Your partner’s dream' : what) +
              '</small></span>',
            'wish ' + (dream === key ? 'selected' : ''),
            'aria-pressed="' + (dream === key) + '" ' + (taken === key ? 'disabled' : ''),
          ),
        )
        .join('') +
      '</div>' +
      B(
        'dreamt',
        dream
          ? { create: 'Get my code', join: 'Join game', local: 'Next: player 2', second: 'Start your life' }[
              mode
            ] + I('arrow-right')
          : 'Pick one',
        'pixel primary',
        dream ? '' : 'disabled',
      ),
    true,
  )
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
    '<div>' +
    name(me) +
    '<small>' +
    dreams[mine().dream][0] +
    '</small></div>' +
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
      '</strong><span>Your pay is in</span></div>',
  )
}
function startTurn(before) {
  screen = 'board'
  const spun = before?.phase === 'spin' && s.phase !== 'spin' && s.turn === before.turn
  if (!before || before.phase !== s.phase || before.turn !== s.turn) {
    choice = null
    playing = false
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
    local.near = touch()
    // Time does not run while a shared-device game is closed.
    if (local.phase === 'talk') local.deadline = Math.max(local.deadline || 0, Date.now() + 20000)
    expire(local)
    me = local.phase === 'personal' ? (local.decider ?? local.active) : local.active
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
  taken = res.dream ?? null
  setup('join', res.host)
}
// Character first, then dream
function profile() {
  draft = { avatar, name: $('nickname').value, recent: get('told') || [] }
  if (mode === 'local' || mode === 'create') taken = null
  if (dream === taken) dream = null
  showDream()
}
async function dreamt() {
  const profile = { ...draft, dream }
  if (mode === 'local') {
    first = profile
    taken = dream
    setup('second', first.avatar)
    return
  }
  if (mode === 'second') {
    const l = create(first, length, touch())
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
    const held = me
    me =
      s.phase === 'personal'
        ? s.decider
        : ['vote', 'talk'].includes(s.phase) && s.votes[s.active] !== null
          ? 1 - s.active
          : s.active
    put('local', local)
    startTurn(before)
    if (action !== 'next' && ['vote', 'personal', 'talk'].includes(s.phase)) {
      choice = null
      // Whoever spun is already holding the device, so they go straight in. The landing card handles the rest.
      gate = action === 'choose' || (before.phase !== 'spin' && held !== me)
      if (!anim) render()
    }
  } else accept(await api({ ...session, ...data }))
}
let failures = 0
async function poll() {
  if (!session || waiting || busy || anim || playing || document.hidden) return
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
// While you wait for the other player's move in a mini game, look twice as often.
setInterval(() => {
  if (s?.phase === 'play' && !(s.play.duel && s.play.duel.turn === me)) poll()
}, 750)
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
// Whose dream is it? "Maya’s dream", or "Your shared dream"
const whose = (i) => (i === 2 ? 'Your shared dream' : name(i) + '’s dream')
const dreamFace = (g) => (g.who === 2 ? heart : face(g.who))
const bar = (g) =>
  '<span class="bar"><u style="width:' +
  Math.round((100 * g.now) / g.need) +
  '%;background:' +
  (g.done ? '#e8a512' : '#2f9e8f') +
  '"></u></span>'
const dreamPill = (g) =>
  B(
    'dreams',
    dreamFace(g) +
      '<span><small>' +
      (g.who === 2 ? 'Shared' : name(g.who)) +
      '</small><b>' +
      dreams[g.key][0] +
      '</b>' +
      bar(g) +
      '</span><strong>' +
      (g.done ? I('check') : g.now + '<sup>/' + g.need + '</sup>') +
      '</strong>',
    'dream' + (g.done ? ' done' : ''),
    'aria-label="' +
      whose(g.who) +
      ': ' +
      dreams[g.key][0] +
      ', ' +
      (g.done ? 'came true' : g.now + ' of ' + g.need) +
      '"',
  )
function hud() {
  // Don't give a surprise away before the card that explains it
  const before = (anim || landed) && s.phase === 'result' && s.receipt,
    now = before ? { ...s.receipt.from, bank: s.receipt.from.bank + (s.paid || 0) } : { ...s },
    list = goals(before ? { ...s, points: now.points, done: s.done.filter((k) => !s.fresh.includes(k)) } : s)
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
    '<div class="dreams">' +
    list.map(dreamPill).join('') +
    '</div></header>'
  )
}
const untilPay = () => {
  const n = paydays(stops(s)).find((stop) => stop > s.pos) - s.pos
  if (!n) return ''
  return (
    '<span>' +
    I('banknote') +
    (n === 1 ? 'Payday is next: ' : 'Payday in ' + n + ' stops: ') +
    amt(s.income) +
    '</span>'
  )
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
// Whose power the button at the bottom belongs to: yours, or on a shared device, whoever's turn it is
const holder = () => (local && s.phase === 'spin' ? s.active : me)
const powerOf = (i) => powers[cast[s.players[i].avatar][2]]
function powerButton() {
  const i = holder(),
    [title, sign] = powerOf(i),
    ready = !anim && canUse(s, i)
  return B(
    'power',
    I(sign) +
      '<span>' +
      title +
      '<small>' +
      (ready ? 'Use your power' : s.players[i].power ? 'Your power' : 'Used this chapter') +
      '</small></span>',
    'powerBtn' + (ready ? ' ready' : s.players[i].power ? '' : ' spent'),
  )
}
function powerPane() {
  modal = 'power'
  const i = holder(),
    key = cast[s.players[i].avatar][2],
    [title, sign, does, when] = powers[key],
    ready = canUse(s, i),
    end = stops(s)
  const how = {
    spin: 'You can use it when it’s your turn to spin.',
    vote: 'You can use it when you’re both deciding something. Look for its button next to “Lock in”.',
    talk: 'You can use it when you’ve disagreed and get a second try.',
  }[when]
  pane(
    '<div class="center"><span class="badge big power">' +
      I(sign) +
      '</span>' +
      heading(name(i) + '’s power', title) +
      '<p class="lead">' +
      does +
      '</p></div>' +
      (ready && key === 'step'
        ? '<div class="ahead">' +
          [1, 2, 3, 4]
            .filter((n) => s.pos + n <= end)
            .map((n) =>
              B(
                'use-' + n,
                badge(s.route[s.pos + n]) + '<b>' + types[s.route[s.pos + n]][0] + '</b>',
                'next',
              ),
            )
            .join('') +
          '</div>'
        : '<p class="center">' +
          (s.players[i].power ? how : 'You’ve used it. It comes back in the next chapter.') +
          '</p>' +
          (ready ? B('use', I(sign) + 'Use it now', 'pixel primary') : '')) +
      (s.players[i].say
        ? '<p class="note">' +
          I('megaphone') +
          '<span>You also have the last word ' +
          (s.players[i].say === 1 ? 'once' : s.players[i].say + ' times') +
          '. Use it when you disagree.</span></p>'
        : '') +
      (ready ? B('close', 'Not now', 'pixel secondary') : B('close', 'Okay', 'pixel primary')),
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
    powerButton() +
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
    solo = s.phase === 'personal',
    // Who gets to look first, or on their own
    whom = solo ? s.decider : s.active,
    watching = solo && !local && whom !== me,
    surprise = ['sequel', 'truth', 'crisis'].includes(s.type),
    last = s.type === 'end' && lastChapter(s)
  return (
    '<section class="landing" role="dialog" aria-label="Where you landed"><div class="landTop" style="background:' +
    types[s.type][2] +
    '">' +
    badge(s.type, 'big') +
    '<div><small>' +
    spinner +
    ' spun a ' +
    s.roll +
    (surprise ? '. But hold on…' : '. You landed on') +
    '</small><h2>' +
    (last ? 'One last question' : title) +
    '</h2></div></div><div class="landBody"><p>' +
    (s.because
      ? 'At ' + s.because.age + ', you chose “' + esc(s.because.text) + '”. It isn’t finished with you.'
      : last
        ? 'You’re 65. There’s only one thing left to ask.'
        : s.type === 'game'
          ? 'Next up: <b>' + gameName(s.event.game).toLowerCase() + '</b>. ' + what
          : what) +
    '</p>' +
    (s.paid == null
      ? ''
      : '<p class="paidLine">' +
        I('banknote') +
        '<span>' +
        (s.paid < 0
          ? 'You passed payday, but you spend more than you earn: '
          : 'You passed payday! Your pay is in: ') +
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
    (local && s.type !== 'chance' && s.phase !== 'play'
      ? '<p class="hush">' +
        I('eye-off') +
        name(1 - whom) +
        ', look away. ' +
        name(whom) +
        (s.type === 'secret'
          ? ' has something private to look at.'
          : solo
            ? ' decides this one.'
            : ' goes first.') +
        '</p>'
      : '') +
    B(
      'landed',
      watching
        ? 'Okay'
        : s.type === 'chance'
          ? 'See what happened'
          : s.phase === 'play'
            ? 'Let’s go'
            : local
              ? 'I’m ' + name(whom) + ', show me'
              : 'See what’s up',
      'pixel primary go',
    ) +
    '</div></section>'
  )
}
// Shown before a spin when something big changed: a new game, a new chapter or a new city.
const dreamCard = (g) =>
  '<div class="goal' +
  (g.done ? ' done' : '') +
  '"><span class="badge" style="background:' +
  dreams[g.key][2] +
  '">' +
  I(dreams[g.key][1]) +
  '</span><div><small>' +
  whose(g.who) +
  '</small><b>' +
  dreams[g.key][0] +
  '</b>' +
  bar(g) +
  '</div><strong>' +
  (g.done ? 'Came true!' : g.now + '/' + g.need) +
  '</strong></div>'
function news() {
  const [title, from, to, line] = chapters(s)[s.chapter]
  if (notice.start) {
    const fresh = !get('played')
    return (
      '<div class="couple">' +
      face(0) +
      heart +
      face(1) +
      '</div><div class="center">' +
      heading(placeName(s.city) + ' · You’re both 21', 'The promise') +
      '<p class="story">One night, on a rooftop, you each said out loud what you wanted most. Then you promised: <b>before we’re 65, all of it.</b></p></div>' +
      goals(s).map(dreamCard).join('') +
      '<p>Your choices move these forwards, or backwards. You start with ' +
      cash(s.bank) +
      ' and a lot of confidence.</p>' +
      (fresh ? B('help', 'Show me how to play', 'pixel primary go') : '') +
      B(
        'begin',
        fresh ? 'Skip and start' : 'Start your life',
        'pixel ' + (fresh ? 'secondary' : 'primary go'),
      )
    )
  }
  const home = s.city === s.base
  return (
    (notice.chapter
      ? heading(
          'Chapter ' + (s.chapter + 1) + ' of ' + chapters(s).length + ' · Ages ' + from + ' to ' + to,
          title,
        ) +
        timeline() +
        '<p class="story">' +
        line +
        '</p>'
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
        : 'Same city, new road. Your powers are ready again.') +
    '</p>' +
    (notice.chapter ? '<h4>How the promise is going</h4>' + goals(s).map(dreamCard).join('') : '') +
    B('begin', 'Next spin: ' + (local || s.active !== me ? name(s.active) : 'you'), 'pixel primary go')
  )
}
// While you're choosing, the money, bond and dreams stay in view above the card.
function makeRoom() {
  const bar = app.querySelector('.hud')
  if (bar) app.style.setProperty('--top', Math.ceil(bar.getBoundingClientRect().bottom) + 9 + 'px')
}
addEventListener('resize', makeRoom)
function render() {
  // A mini game draws itself. Leave it alone until it's over.
  if (!s || screen !== 'board' || playing) return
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
  const deciding = !!panel && ['vote', 'talk', 'personal'].includes(s.phase)
  app.classList.toggle('deciding', deciding)
  makeRoom()
  $('diorama').inert = !!$('event') || !!overlay.firstElementChild
  if ($('event')) {
    for (const el of app.querySelectorAll('.hud,.dock,.cameras')) el.inert = !(deciding && el.matches('.hud'))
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
const optionText = (v) => s.event.options[v]?.text ?? ''
// What a set of points does to the three dreams on screen. Anything else isn't worth mentioning.
const wishes = (points = {}, k = 1) =>
  goals(s)
    .filter((g) => points[g.key] && (!g.done || s.fresh?.includes(g.key)))
    .map((g) => ({ ...g, n: points[g.key] * k }))
const owner = (g) => (g.who === 2 ? 'Your shared dream' : name(g.who) + '’s dream')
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
    '<div>' + icon + '<small>' + label + '</small><strong>' + now + '</strong>' + (change || '') + '</div>'
  return (
    '<div class="totals">' +
    total(I('coins'), 'Shared money', cash(s.bank), s.bank === from.bank ? '' : money(s.bank - from.bank)) +
    total(heart, 'Bond · ' + feeling(s.bond), s.bond, s.bond === from.bond ? '' : bond(s.bond - from.bond)) +
    '</div><div class="receipt">' +
    wishes(s.receipt.goals)
      .map(
        (g) =>
          '<div class="line wishLine"><span>' +
          I(dreams[g.key][1]) +
          owner(g) +
          '</span><b><span class="' +
          (g.n < 0 ? 'down' : 'up') +
          '">' +
          signed(g.n) +
          '</span>' +
          (g.done ? 'Came true!' : g.now + '/' + g.need) +
          '</b></div>',
      )
      .join('') +
    lines.map(line).join('') +
    line(['Payday', payday, 0, 0]) +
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
function effects(o) {
  const to = destination(o),
    k = s.doubled ? 2 : 1,
    chip = (text, kind = '') => '<em class="' + kind + '">' + text + '</em>',
    pay = (n) => (n > 0 ? 'Pay rise ' : 'Pay cut ') + '₹' + Math.abs(n) + 'k',
    side = ({ cash, bond: b, income, goals: points }) =>
      [
        cash ? money(cash * k) : '',
        b ? bond(b * k) : '',
        income ? '<span class="' + (income < 0 ? 'down' : 'up') + '">' + pay(income * k) + '</span>' : '',
        ...wishes(points, k).map(
          (g) =>
            '<span class="' + (g.n < 0 ? 'down' : 'up') + '">' + owner(g) + ' ' + signed(g.n) + '</span>',
        ),
      ]
        .filter(Boolean)
        .join(', ') || 'nothing happens'
  const worst = (o.cash + (o.risk ? Math.min(0, o.risk.lose.cash) : 0)) * k
  return [
    ...wishes(o.goals, k).map((g) =>
      chip(I(dreams[g.key][1]) + owner(g) + ' ' + signed(g.n), g.n < 0 ? 'bad wishful' : 'wishful'),
    ),
    o.cash ? chip(amt(o.cash * k), o.cash < 0 ? 'bad' : 'good') : '',
    o.bond ? chip(heart + signed(o.bond * k), o.bond < 0 ? 'bad' : 'good') : '',
    o.income ? chip(pay(o.income * k), o.income < 0 ? 'bad' : 'good') : '',
    o.mode === 'move'
      ? chip(I('house') + 'You move there', 'go')
      : to === '?'
        ? chip(I('plane') + 'Surprise trip', 'go')
        : to !== null
          ? chip(I('plane') + 'Trip', 'go')
          : '',
    o.job ? chip(I('briefcase-business') + 'New job', 'go') : '',
    household[o.gives] ? chip(I(household[o.gives][1]) + household[o.gives][0], 'go') : '',
    worst < 0 && s.bank + worst < 0 ? chip('More than you have', 'warn') : '',
    o.risk
      ? '<span class="odds">' +
        I('dices') +
        '<span><b>' +
        Math.round(o.risk.chance * 100) +
        '% chance</b> ' +
        side(o.risk.win) +
        '</span><span><b>If not</b> ' +
        side(o.risk.lose) +
        '</span></span>'
      : '',
  ].join('')
}
const verdict = {
  Agreed: 'You agreed!',
  Deal: 'It’s a deal',
  'No deal': 'No deal',
  Truce: 'You called a truce',
}
// How the pair did in a mini game, player by player
function gameResult(e) {
  const units = e.birth
    ? ' taps'
    : e.game === 'cricket'
      ? ' runs'
      : games[e.game]?.[1] === 'race'
        ? ' points'
        : ''
  const d = s.play.duel
  return (
    '<div class="votes">' +
    [0, 1]
      .map(
        (i) =>
          '<div class="vote' +
          (s.victor === i ? ' won' : '') +
          '">' +
          face(i) +
          '<b>' +
          name(i) +
          '</b><span>' +
          (s.victor === i ? I('trophy') : '') +
          (s.scores ? s.scores[i] + units : s.victor === i ? 'Won' : s.victor === null ? 'Draw' : 'Lost') +
          '</span></div>',
      )
      .join('') +
    '</div>' +
    (d && d.kind !== 'chomp'
      ? '<div class="replay">' +
        table(d, { play: false, me: local ? 0 : me, names: names(), face }) +
        '</div>'
      : '')
  )
}
// Big moments can turn up at any stop, so name them after what they're about.
const about = () => {
  const deck = s.event?.id?.replace(/\d.*/, '')
  return shared.includes(s.type) && types[deck] ? deck : s.type
}
const stopName = (text) =>
  '<div class="stopName">' +
  badge(about()) +
  '<span>' +
  (s.type === 'end' && lastChapter(s) ? 'One last question' : types[about()][0]) +
  '<small>' +
  text +
  '</small></span></div>'
const names = () => [name(0), name(1)]
// One device: do two people share a touchscreen, or a keyboard?
const touch = () => (matchMedia('(any-pointer: coarse)').matches ? 'touch' : 'keys')
const cap = (key) => '<kbd>' + key + '</kbd>'
// Who presses what
function controls(e) {
  const [, how, , , , control, finger] = games[e.game] || [, 'race', , , , 'tap', 'Tap']
  const pads = {
    tap: [cap('Space'), cap('Enter')],
    steer: [cap('A') + cap('D'), cap('←') + cap('→')],
    turn: [cap('W') + cap('A') + cap('S') + cap('D'), cap('←') + cap('↑') + cap('↓') + cap('→')],
  }
  pads.move = pads.turn
  const screen = touch() === 'touch'
  if (!local)
    return (
      '<p class="hint">' +
      finger +
      (screen || control === 'touch'
        ? ''
        : ', or use ' + (control === 'tap' ? cap('Space') : pads[control][1])) +
      '. You’ll see ' +
      name(1 - me) +
      '’s score as you play.</p>'
    )
  const wide = innerWidth > innerHeight
  return (
    '<div class="pads">' +
    [0, 1]
      .map(
        (i) =>
          '<div class="p' +
          i +
          '">' +
          face(i) +
          '<b>' +
          name(i) +
          '</b><span>' +
          (screen
            ? (wide ? ['Left half', 'Right half'] : ['Bottom half', 'Top half'])[i]
            : pads[control][i]) +
          '</span></div>',
      )
      .join('') +
    '</div>' +
    (screen
      ? '<p class="hint">' +
        finger +
        '. ' +
        (wide ? 'Sit side by side.' : 'Lay the phone flat between you and sit at opposite ends.') +
        '</p>'
      : '')
  )
}
const brief = (e) =>
  stopName(e.birth ? placeName(s.city) : gameName(e.game) + ' · ' + placeName(s.city)) +
  '<h2>' +
  esc(e.title) +
  '</h2><p class="story">' +
  esc(e.story) +
  '</p><p class="ask">' +
  I('gamepad-2') +
  '<span>' +
  (e.birth ? 'Six seconds. Tap as fast as you can. Your taps are added together.' : games[e.game][4]) +
  '</span></p>'
// Both of you play at the same time.
function racePanel(e, other) {
  const { ready, start, scores } = s.play
  if (local) return brief(e) + controls(e) + B('play', 'Start', 'pixel primary go')
  if (scores[me] !== null)
    return (
      '<div class="center">' +
      face(1 - me) +
      heading('You got ' + scores[me], 'Waiting for ' + other) +
      '<p>' +
      other +
      ' is finishing.</p></div>'
    )
  if (start) {
    // Everything's set, so go straight in.
    setTimeout(() => s?.phase === 'play' && s.play.start && !playing && run(startPlay))
    return '<div class="center">' + heading('Here we go', 'Get ready!') + '</div>'
  }
  return (
    brief(e) +
    controls(e) +
    '<div class="readies">' +
    [me, 1 - me]
      .map(
        (i) =>
          '<span class="' +
          (ready[i] ? 'yes' : '') +
          '">' +
          face(i) +
          (i === me ? 'You' : name(i)) +
          (ready[i] ? I('check') + 'Ready' : ': not ready yet') +
          '</span>',
      )
      .join('') +
    '</div>' +
    (ready[me]
      ? '<p class="hint">It starts as soon as ' + other + ' is ready.</p>'
      : B('ready', 'I’m ready', 'pixel primary go'))
  )
}
// You share a board and take turns.
function duelPanel(e, other) {
  const d = s.play.duel
  if (briefed !== s.turn)
    return (
      brief(e) +
      '<p class="hint">' +
      (local ? 'Take turns on this screen. ' : 'Take turns, each on your own screen. ') +
      name(d.turn) +
      ' goes first.</p>' +
      B('brief', 'Let’s play', 'pixel primary go')
    )
  const yours = local || d.turn === me,
    seat = (i) =>
      '<div class="seat p' +
      i +
      (d.turn === i ? ' on' : '') +
      '">' +
      face(i) +
      '<b>' +
      name(i) +
      '</b>' +
      (d.points ? '<strong>' + d.points[i] + '</strong>' : '') +
      '</div>'
  return (
    '<div class="duel"><div class="seats">' +
    seat(0) +
    seat(1) +
    '</div><p class="whose p' +
    d.turn +
    '" aria-live="polite">' +
    (local || d.turn !== me
      ? '<b>' + name(d.turn) + '</b>' + (yours ? ', ' + prompt(d) : ' is thinking…')
      : '<b>Your turn</b>, ' + prompt(d)) +
    '</p>' +
    table(d, { play: yours, me: local ? 0 : me, names: names(), face }) +
    '<details><summary>How this works</summary><p>' +
    games[e.game][4] +
    '</p>' +
    (yours
      ? B('giveup', (local ? name(d.turn) + ' gives' : 'I') + (local ? '' : ' give') + ' up', 'quiet')
      : '') +
    '</details></div>'
  )
}
const choices = (e, detail, extra = () => '') =>
  '<div class="options">' +
  e.options
    .map((o, i) => {
      const active = choice === i,
        tags = detail(o, i)
      return (
        '<button type="button" class="opt ' +
        (active ? 'selected' : '') +
        '" aria-pressed="' +
        active +
        '" data-act="opt-' +
        i +
        '">' +
        thumb(destination(o)) +
        '<div>' +
        esc(o.text) +
        extra(i) +
        (tags ? '<small>' + tags + '</small>' : '') +
        '</div>' +
        '<span class="tick">' +
        (active ? I('check') : '') +
        '</span></button>'
      )
    })
    .join('') +
  '</div>'
// The bottom of a decision: confirm, plus anything else you're able to do right now
function decideBar(label, ready) {
  const [title, sign] = powerOf(me),
    extra =
      (canSay(s, me) ? B('lastword', I('megaphone') + 'Last word', 'pixel trick') : '') +
      (canUse(s, me) ? B('power', I(sign) + title, 'pixel trick') : '')
  return (
    '<div class="decide">' + extra + B('lock', label, 'pixel primary', ready ? '' : 'disabled') + '</div>'
  )
}
function wordPane() {
  modal = 'lastword'
  pane(
    '<div class="center"><span class="badge big power">' +
      I('megaphone') +
      '</span>' +
      heading('You won this in a mini game', 'Have the last word') +
      '<p class="lead">Your first answer, “' +
      esc(optionText(s.initial[me])) +
      '”, simply happens. ' +
      name(1 - me) +
      ' won’t like it: you lose 8 bond.</p></div>' +
      B('say', 'My answer wins', 'pixel primary') +
      B('close', 'Never mind', 'pixel secondary'),
  )
}
const used = () =>
  [
    s.doubled ? [s.doubled - 1, 'went all in. Everything below counts double.'] : null,
    s.haggled ? [s.haggled - 1, 'haggled. Everything below costs half.'] : null,
    s.peeked === me && s.votes[1 - me] > -1 && s.votes[1 - me] !== null
      ? [me, 'sneaked a look: ' + name(1 - me) + ' picked “' + esc(optionText(s.votes[1 - me])) + '”.']
      : null,
  ]
    .filter(Boolean)
    .map(([who, text]) => '<p class="note">' + face(who) + '<span>' + name(who) + ' ' + text + '</span></p>')
    .join('')
function result() {
  const e = s.event,
    h = s.history.at(-1),
    going = s.travel && s.travel.mode !== 'stay',
    game = e?.game && s.play,
    bad = ['No deal', 'Lost'].includes(h.reason) || s.luck === false
  const title =
    h.reason === 'Last word'
      ? name(s.boss) + ' had the last word'
      : h.reason === 'Deal' && s.boss != null
        ? 'It’s a deal'
        : verdict[h.reason] || esc(h.title)
  const notes = [
    h.note,
    s.peeked != null ? s.players[s.peeked].name + ' sneaked a look before answering.' : '',
  ]
    .filter(Boolean)
    .map((text) => '<p class="note">' + I('sparkles') + '<span>' + esc(text) + '</span></p>')
    .join('')
  return (
    stopName(placeName(s.city) + ' · Age ' + s.age) +
    '<h2>' +
    title +
    '</h2>' +
    (s.type === 'chance' ? '<p class="story">' + esc(e.story) + '</p>' : '') +
    (game ? gameResult(e) : s.second ? bothVotes() : s.initial && h.reason !== 'Agreed' ? firstVotes() : '') +
    '<div class="outcome ' +
    (bad ? 'sad' : '') +
    '">' +
    esc(h.text) +
    '</div>' +
    goals(s)
      .filter((g) => s.fresh?.includes(g.key))
      .map(
        (g) =>
          '<div class="cameTrue"><span class="badge big" style="background:' +
          dreams[g.key][2] +
          '!important">' +
          I(dreams[g.key][1]) +
          '</span><div><small>' +
          owner(g) +
          ' came true</small><strong>' +
          dreams[g.key][0] +
          '</strong></div></div>',
      )
      .join('') +
    (going
      ? placeCard(
          s.travel.city,
          s.travel.mode === 'move' ? 'Your new home' : 'A trip for two stops',
          cities[s.travel.city].country + ' · ' + cities[s.travel.city].tag,
        )
      : '') +
    notes +
    receipt(h) +
    B('next', nextLabel(), 'pixel primary go', s.ready[me] ? 'disabled' : '')
  )
}
function eventPanel() {
  if (s.phase === 'finish') return finish()
  const e = s.event,
    personal = s.phase === 'personal',
    talk = s.phase === 'talk',
    other = name(1 - me)
  if (gate)
    return (
      (talk ? countdown() : '') +
      '<div class="center">' +
      face(me) +
      heading('Pass the device to', name(me)) +
      '<p>' +
      (talk
        ? 'You picked different things, so you each get one more try.'
        : personal
          ? 'This one is only for ' + name(me) + '.'
          : s.votes[1 - me] !== null
            ? name(1 - me) + ' has chosen. Don’t say what!'
            : 'It’s your turn to answer.') +
      '</p></div>' +
      (talk ? firstVotes() : '') +
      B('reveal', 'I’m ' + name(me), 'pixel primary go')
    )
  if (s.phase === 'result') return result()
  if (s.phase === 'play') return s.play.duel ? duelPanel(e, other) : racePanel(e, other)
  if (personal && me !== s.decider)
    return (
      (s.type === 'truth' ? stopName(placeName(s.city)) : '') +
      '<div class="center">' +
      face(s.decider) +
      (s.type === 'truth'
        ? heading(name(s.decider) + ' is deciding what happens now', esc(e.title)) +
          '<p class="story">' +
          esc(e.story) +
          '</p>'
        : heading('Temptation', name(s.decider) + ' is thinking about something') +
          '<p>It’s private. ' +
          name(s.decider) +
          ' might tell you. Or not.</p>') +
      '</div>'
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
        : 'You’ll both see what happened at the same time.') +
      '</p></div>'
    )
  const alone = s.type === 'crisis' || (s.type === 'end' && lastChapter(s))
  return (
    (talk ? countdown() : '') +
    (talk ? '' : stopName(placeName(s.city) + ' · Age ' + s.age)) +
    '<h2>' +
    (talk ? 'Stick or switch?' : esc(e.title)) +
    '</h2>' +
    (talk
      ? '<p>You picked different things. Choose once more, in secret.</p>' + stakes()
      : (s.because
          ? '<p class="because">' +
            I('clock-3') +
            'Because at ' +
            s.because.age +
            ', you chose “' +
            esc(s.because.text) +
            '”</p>'
          : '') +
        '<p class="story">' +
        esc(e.story) +
        '</p><p class="ask">' +
        I(personal ? 'eye-off' : 'lock') +
        '<span>' +
        (s.type === 'truth'
          ? 'Only you decide this one.'
          : personal
            ? 'Only you can see this. ' + other + ' may find out one day.'
            : alone
              ? 'Answer honestly. There’s no second try.'
              : 'Pick one in secret. ' +
                (local && s.votes[1 - me] !== null
                  ? other + ' has already chosen.'
                  : other + ' picks too.')) +
        '</span></p>') +
    used() +
    choices(
      e,
      (o) => (alone ? '' : effects(o) || '<em class="plain">Nothing changes</em>'),
      (i) =>
        talk && s.initial.includes(i)
          ? '<span class="backer">' +
            face(s.initial.indexOf(i)) +
            (s.initial[me] === i ? 'Your pick' : other + '’s pick') +
            '</span>'
          : '',
    ) +
    decideBar(
      choice === null
        ? 'Pick one'
        : personal
          ? 'Confirm'
          : talk
            ? 'Lock in final answer'
            : 'Lock in my answer',
      choice !== null,
    )
  )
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
  const { title, story, moments, truths, list } = ending(s),
    came = list.filter((g) => g.done).length
  return (
    '<div class="couple">' +
    face(0) +
    heart +
    face(1) +
    '</div><div class="center">' +
    heading(name(0) + ' &amp; ' + name(1) + ' · ' + (s.age - 21) + ' years together', esc(title)) +
    '<p class="story">' +
    esc(story) +
    '</p></div><h4>The promise: ' +
    came +
    ' of 3 came true</h4>' +
    list.map(dreamCard).join('') +
    (moments.length
      ? '<h4>The moments that made it</h4><ol class="moments">' +
        moments
          .map(
            (h) =>
              '<li><b>' +
              h.age +
              '</b><div><strong>' +
              esc(h.title) +
              '</strong><span>' +
              esc(h.text) +
              '</span></div></li>',
          )
          .join('') +
        '</ol>'
      : '') +
    (truths.length
      ? '<h4>Some truths</h4><ul class="truths">' +
        truths.map((t) => '<li>' + esc(t) + '</li>').join('') +
        '</ul>'
      : '') +
    balances() +
    '<div class="table">' +
    row('Agreed first time', percent(s) === null ? '—' : percent(s) + '%') +
    row('Deals made on the second try', s.counts.deal) +
    row('Places you saw', new Set(s.places).size + ' of ' + cities.length) +
    familyRow() +
    '</div><p class="route">' +
    journey() +
    '</p><div class="pair">' +
    B('journal', I('book-open') + 'Our story', 'pixel secondary') +
    B('recap', I('copy') + 'Copy summary', 'pixel secondary') +
    '</div>' +
    B('finish', 'Main menu', 'pixel primary')
  )
}
function info(a) {
  modal = a
  if (a === 'dreams')
    pane(
      heading('What you’re doing all this for', 'The promise') +
        '<p>Make all three come true before you’re 65. Every option shows which dreams it helps or hurts.</p>' +
        goals(s)
          .map(
            (g) =>
              dreamCard(g) +
              '<p class="hint">' +
              (g.done
                ? 'It happened. Nobody can take it away.'
                : dreams[g.key][3] + ' ' + plural(g.need - g.now, 'point') + ' to go.') +
              '</p>',
          )
          .join('') +
        B('close', 'Back to our life', 'pixel primary'),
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
                  [
                    h.cash + h.payday ? money(h.cash + h.payday) : '',
                    h.bond ? bond(h.bond) : '',
                    ...wishes(h.goals).map(
                      (g) =>
                        '<span class="' +
                        (g.n < 0 ? 'down' : 'up') +
                        '">' +
                        owner(g) +
                        ' ' +
                        signed(g.n) +
                        '</span>',
                    ),
                  ].join(' ') +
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
        (lastChapter(s) ? 'you’re 65.' : 'the next chapter.') +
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
        '</span></div></div><div class="table">' +
        row('Your pay, after everyday costs', money(s.income)) +
        s.players.map((p, i) => row(name(i), job(p))).join('') +
        '</div><p>You get this every time you cross a payday mark, twice a chapter. New jobs, moves and children change it.</p>' +
        (familyRow() ? '<h4>Your household</h4><div class="table">' + familyRow() + '</div>' : '') +
        '<h4>How to look after your bond</h4><p>It drops by ' +
        wear +
        ' at every stop. Agreeing, being kind and winning mini games bring it back up. If it hits zero, one of you packs a suitcase.</p>' +
        '<h4>Your powers</h4>' +
        s.players
          .map((p, i) =>
            fact(
              powerOf(i)[1],
              name(i) + ' · ' + powerOf(i)[0],
              powerOf(i)[2] + (p.power ? '' : ' <b>Used this chapter.</b>'),
              '#ffda7b',
            ),
          )
          .join('') +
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
// Opens the live game over the whole screen until there's a score
async function startPlay() {
  if (playing) return
  const e = epoch,
    { turn } = s,
    { seed, start } = s.play,
    mine = session,
    seat = (i) => ({ name: s.players[i].name, src: asset('face' + s.players[i].avatar + '.webp') }),
    live = () => playing && epoch === e && s?.turn === turn && s.phase === 'play'
  playing = true
  // The click that got us here is finished with. Nothing else should wait for the game.
  playLive({
    kind: s.event.game,
    seed,
    seats: local ? [seat(0), seat(1)] : [seat(me)],
    rival: local ? null : seat(1 - me),
    startAt: local ? undefined : performance.now() + start - clock - Date.now(),
    touch: !!local && touch() === 'touch',
    quit: !!local,
    beep: sound,
    live,
    report: local
      ? undefined
      : async (n, at, over) => (await api({ ...mine, action: 'live', n, at, over })).rival,
  })
    .catch((err) => (toast(err.message), null))
    .then(async (scores) => {
      const here = live()
      playing = false
      if (!here) return poll()
      if (!scores) return render()
      if (local) return run(() => action('scores', { choice: scores }))
      // The score has to arrive, so keep trying for a bit.
      for (let tries = 0; tries < 5 && epoch === e; tries++) {
        try {
          return await action('score', { choice: scores[0] })
        } catch (err) {
          if (/moved on|no longer/.test(err.message)) return poll()
          await new Promise((r) => setTimeout(r, 1200))
        }
      }
      render()
    })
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
  if (k === 'wish') {
    dream = v
    const y = overlay.querySelector('.dialog').scrollTop
    showDream()
    overlay.querySelector('.dialog').scrollTop = y
    return
  }
  if (k === 'dreamt' && dream) return dreamt()
  if (k === 'recap') {
    const end = ending(s)
    const lines = [
      'Jodi · ' + modes[s.mode].name,
      s.players.map((p) => p.name).join(' & ') + ' · ' + (s.age - 21) + ' years together',
      end.title + '. ' + end.story,
      ...end.list.map(
        (g) =>
          (g.done ? '✓ ' : '✗ ') +
          dreams[g.key][0] +
          ' (' +
          (g.who === 2 ? 'both of us' : s.players[g.who].name) +
          ')',
      ),
      ...end.truths,
      journey(),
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
  if (k === 'play') return startPlay()
  if (k === 'ready') return action('ready')
  if (k === 'brief') {
    briefed = s.turn
    return render()
  }
  if (k === 'move') return action('move', { choice: +v })
  if (k === 'giveup') return action('quit')
  if (k === 'power') return powerPane()
  if (k === 'lastword') return wordPane()
  if (k === 'say') {
    close()
    return action('say')
  }
  if (k === 'use') {
    const id = holder()
    close()
    return action('power', v ? { choice: +v } : {}, id)
  }
  if (k === 'tile') return legend((s?.route || demo)[+v])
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
    if (e.target.id === 'profile') profile()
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
