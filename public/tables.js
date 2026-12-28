// Draws the turn-based games as buttons. A button's data-act is "move-" plus the move it makes.
import { legal } from './duels.js'
import icons from './icons.js'

const range = (n) => [...Array(n).keys()]
const looks = [
  ['plane', '#8cc3ff'],
  ['cake', '#f9b0df'],
  ['house', '#ffd670'],
  ['trophy', '#8fdcb0'],
  ['heart', '#ff8398'],
  ['rocket', '#cdb2ff'],
  ['paw-print', '#dfb48c'],
  ['compass', '#74dccb'],
  ['star', '#ffc02e'],
]
const icon = (n) =>
  '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">' +
  icons[n] +
  '</svg>'
// d      the game                       play   whether the person looking can move right now
// me     whose device it is             names  both players' names, ready for HTML
// face   draws a player's face
export function table(d, { play, me, names, face }) {
  const open = play ? legal(d) : []
  const cell = (n, inside, cl = '', label = '', style = '') =>
    '<button type="button" data-act="move-' +
    n +
    '" class="' +
    cl +
    (d.last === n && d.kind !== 'mancala' ? ' last' : '') +
    '" aria-label="' +
    label +
    '" ' +
    (style ? 'style="' + style + '" ' : '') +
    (open.includes(n) ? '' : 'disabled') +
    '>' +
    inside +
    '</button>'
  const at = (i, w) => 'Row ' + (Math.floor(i / w) + 1) + ', column ' + ((i % w) + 1)
  const owner = (who) => (who === null ? 'empty' : names[who])
  const grid = (cl, inside) => '<div class="board ' + cl + '">' + inside + '</div>'
  switch (d.kind) {
    case 'four':
      return grid(
        'four',
        range(7)
          .map((x) =>
            cell(
              x,
              range(6)
                .map((y) => {
                  const i = y * 7 + x,
                    who = d.cells[i]
                  return (
                    '<i class="' +
                    (who === null ? '' : 'p' + who) +
                    (d.line.includes(i) ? ' line' : '') +
                    (d.last === i ? ' fell' : '') +
                    '">' +
                    (who === null ? '' : face(who)) +
                    '</i>'
                  )
                })
                .join(''),
              'column',
              'Column ' + (x + 1),
            ),
          )
          .join(''),
      )
    case 'boxes': {
      const line = (i, flat) =>
        cell(
          i,
          '',
          (flat ? 'flat' : 'tall') + (d.lines[i] === null ? '' : ' drawn p' + d.lines[i]),
          'Line ' + (i + 1),
        )
      let out = ''
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) out += '<i class="dot"></i>' + (x < 3 ? line(y * 3 + x, true) : '')
        if (y < 3)
          for (let x = 0; x < 4; x++) {
            const who = d.boxes[y * 3 + x]
            out +=
              line(12 + y * 4 + x, false) +
              (x < 3 ? '<i class="room ' + (who === null ? '">' : 'p' + who + '">' + face(who)) + '</i>' : '')
          }
      }
      return grid('boxes', out)
    }
    case 'chomp':
      return grid(
        'chomp',
        range(24)
          .map((i) =>
            cell(
              i,
              i ? '' : icon('flame'),
              d.cells[i] ? 'square' : 'square gone',
              i ? at(i, 6) : 'The chilli',
            ),
          )
          .join(''),
      )
    case 'ice':
      return grid(
        'ice ' + d.step,
        range(25)
          .map((i) => {
            const who = d.at.indexOf(i)
            return cell(
              i,
              who < 0 ? '' : face(who),
              'floe' + (d.cells[i] ? '' : ' gone') + (who < 0 ? '' : ' p' + who),
              at(i, 5) + (who < 0 ? '' : ', ' + names[who]),
            )
          })
          .join(''),
      )
    case 'pairs':
      return grid(
        'pairs',
        range(18)
          .map((i) => {
            const up = d.over || d.found[i] !== null || d.open.includes(i),
              look = up && looks[d.deck[i]]
            return cell(
              i,
              look ? icon(look[0]) : '',
              'cardlet' + (up ? ' up' : '') + (d.found[i] === null ? '' : ' p' + d.found[i]),
              look ? look[0] : 'Card ' + (i + 1),
              look ? 'background:' + look[1] : '',
            )
          })
          .join(''),
      )
    case 'gems':
      return grid(
        'gems',
        range(36)
          .map((i) => {
            const v = d.seen[i],
              who = { a: 0, b: 1 }[v]
            return cell(
              i,
              who !== undefined || (d.over && v === null && d.map?.[i]) ? icon('gem') : v ? v : '',
              'soil' + (v === null ? '' : ' dug') + (who === undefined ? '' : ' p' + who) + ' n' + v,
              at(i, 6),
            )
          })
          .join(''),
      )
    case 'mancala': {
      const cup = (i) =>
        cell(
          i,
          '<span>' +
            range(Math.min(d.pits[i], 9))
              .map(() => '<i></i>')
              .join('') +
            '</span><b>' +
            d.pits[i] +
            '</b>',
          'cup p' + Math.floor(i / 6) + (d.last === i ? ' last' : ''),
          names[Math.floor(i / 6)] + ', cup ' + ((i % 6) + 1) + ', ' + d.pits[i] + ' seeds',
        )
      const store = (who) =>
        '<div class="store p' + who + '">' + face(who) + '<b>' + d.pits[5 + 6 * who] + '</b></div>'
      // Your own cups are always the bottom row.
      const near = me ? [6, 7, 8, 9, 10] : [0, 1, 2, 3, 4],
        far = me ? [4, 3, 2, 1, 0] : [10, 9, 8, 7, 6]
      return grid(
        'mancala',
        store(1 - me) +
          '<div class="cups">' +
          far.map(cup).join('') +
          near.map(cup).join('') +
          '</div>' +
          store(me),
      )
    }
    case 'ships': {
      const sea = (who, small) => {
        // who is firing. The boats belong to the other player.
        const boats = d.fleets[1 - who].flat()
        return (
          '<div class="sea' +
          (small ? ' small' : '') +
          '">' +
          range(36)
            .map((i) => {
              const shot = d.shots[who][i],
                boat = boats.includes(i),
                cl = 'wave' + (boat ? ' boat' : '') + (shot === null ? '' : shot ? ' hit' : ' miss')
              return small ? '<i class="' + cl + '"></i>' : cell(i, '', cl, at(i, 6))
            })
            .join('') +
          '</div>'
        )
      }
      return grid(
        'ships',
        '<div><small>' +
          names[1 - me] +
          '’s fleet' +
          (d.over ? '' : '. Fire!') +
          '</small>' +
          sea(me, false) +
          '</div><div><small>Your fleet</small>' +
          sea(1 - me, true) +
          '</div>',
      )
    }
  }
}
// The line above the board that says what to do
export function prompt(d) {
  return {
    four: 'pick a column',
    boxes: 'draw a line',
    chomp: 'take a bite',
    ice: d.step === 'break' ? 'now break a piece' : 'take a step',
    pairs: d.open?.length === 1 ? 'turn over one more' : 'turn over a card',
    gems: 'dig somewhere',
    mancala: 'pick a cup',
    ships: 'take a shot',
  }[d.kind]
}
