// The rules of the turn-based games. Both players share one board and the server checks every move.
// A duel is { kind, turn, over, win, last, ... }. win is 0, 1 or null for a draw.
const pick = (n) => Math.floor(Math.random() * n)
const mix = (list) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = pick(i + 1)
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}
const range = (n) => [...Array(n).keys()]
const lead = (d) => {
  const [a, b] = d.points
  d.over = true
  d.win = a === b ? null : a > b ? 0 : 1
}
const near = (i, w, h) => {
  const x = i % w,
    y = Math.floor(i / w),
    out = []
  for (let dy = -1; dy < 2; dy++)
    for (let dx = -1; dx < 2; dx++)
      if ((dx || dy) && x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < h) out.push(i + dy * w + dx)
  return out
}
// The four edges around each square of the 3 by 3 dots grid: 0–11 run across, 12–23 run down
export const edges = (box) => {
  const x = box % 3,
    y = Math.floor(box / 3)
  return [y * 3 + x, y * 3 + 3 + x, 12 + y * 4 + x, 13 + y * 4 + x]
}

export const duels = {
  // Seven columns, six rows. A move is a column.
  four: {
    start: () => ({ cells: Array(42).fill(null), line: [] }),
    legal: (d) => range(7).filter((x) => d.cells[x] === null),
    move(d, id, x) {
      let y = 5
      while (d.cells[y * 7 + x] !== null) y--
      const at = y * 7 + x
      d.cells[at] = id
      d.last = at
      for (const [dx, dy] of [
        [1, 0],
        [0, 1],
        [1, 1],
        [1, -1],
      ]) {
        const line = [at]
        for (const way of [1, -1])
          for (let k = 1; k < 4; k++) {
            const cx = x + dx * k * way,
              cy = y + dy * k * way
            if (cx < 0 || cx > 6 || cy < 0 || cy > 5 || d.cells[cy * 7 + cx] !== id) break
            line.push(cy * 7 + cx)
          }
        if (line.length > 3) {
          d.line = line
          d.over = true
          d.win = id
          return
        }
      }
      if (!d.cells.includes(null)) d.over = true
      d.turn = 1 - id
    },
  },
  // A move is an edge. Closing a square earns another go.
  boxes: {
    start: () => ({ lines: Array(24).fill(null), boxes: Array(9).fill(null), points: [0, 0] }),
    legal: (d) => range(24).filter((i) => d.lines[i] === null),
    move(d, id, i) {
      d.lines[i] = id
      d.last = i
      let closed = 0
      range(9).forEach((b) => {
        if (d.boxes[b] === null && edges(b).every((e) => d.lines[e] !== null)) {
          d.boxes[b] = id
          closed++
        }
      })
      d.points[id] += closed
      if (!d.boxes.includes(null)) return lead(d)
      if (!closed) d.turn = 1 - id
    },
  },
  // Six by four squares. Taking one takes everything below it and to its right. Square 0 is the chilli.
  chomp: {
    start: () => ({ cells: Array(24).fill(true) }),
    legal: (d) => range(24).filter((i) => d.cells[i]),
    move(d, id, i) {
      range(24).forEach((c) => {
        if (c % 6 >= i % 6 && Math.floor(c / 6) >= Math.floor(i / 6)) d.cells[c] = false
      })
      d.last = i
      if (i === 0) {
        d.over = true
        d.win = 1 - id
      } else d.turn = 1 - id
    },
  },
  // Five by five floes. Step to a neighbour, then break one floe. Nowhere to step means you lose.
  ice: {
    start: () => ({ cells: Array(25).fill(true), at: [22, 2], step: 'move' }),
    legal(d) {
      const free = (i) => d.cells[i] && !d.at.includes(i)
      return d.step === 'move' ? near(d.at[d.turn], 5, 5).filter(free) : range(25).filter(free)
    },
    move(d, id, i) {
      if (d.step === 'move') {
        d.at[id] = i
        d.step = 'break'
        return
      }
      d.cells[i] = false
      d.last = i
      d.step = 'move'
      d.turn = 1 - id
      if (!duels.ice.legal(d).length) {
        d.over = true
        d.win = id
      }
    },
  },
  // Nine pairs, face down. The deck is hidden from both players.
  pairs: {
    start: () => ({
      deck: mix([...range(9), ...range(9)]),
      found: Array(18).fill(null),
      open: [],
      points: [0, 0],
    }),
    legal: (d) =>
      range(18).filter((i) => d.found[i] === null && !(d.open.length === 1 && d.open.includes(i))),
    move(d, id, i) {
      // The last wrong pair stays visible until the next card is turned.
      if (d.open.length === 2) d.open = []
      d.open.push(i)
      if (d.open.length < 2) return
      const [a, b] = d.open
      if (d.deck[a] !== d.deck[b]) {
        d.turn = 1 - id
        return
      }
      d.found[a] = d.found[b] = id
      d.open = []
      d.points[id]++
      if (!d.found.includes(null)) lead(d)
    },
    mask(d) {
      d.deck = d.deck.map((c, i) => (d.over || d.found[i] !== null || d.open.includes(i) ? c : null))
    },
  },
  // Eleven gems under six by six squares. An empty square tells you how many gems touch it.
  gems: {
    start() {
      const spots = mix(range(36)).slice(0, 11)
      return { map: range(36).map((i) => spots.includes(i)), seen: Array(36).fill(null), points: [0, 0] }
    },
    legal: (d) => range(36).filter((i) => d.seen[i] === null),
    move(d, id, i) {
      d.last = i
      if (d.map[i]) {
        d.seen[i] = id ? 'b' : 'a'
        if (++d.points[id] > 5) lead(d)
        return
      }
      // An empty area opens up in one go.
      const open = [i]
      while (open.length) {
        const c = open.pop()
        if (d.seen[c] !== null) continue
        const around = near(c, 6, 6)
        d.seen[c] = around.filter((n) => d.map[n]).length
        if (!d.seen[c]) open.push(...around)
      }
      d.turn = 1 - id
    },
    mask(d) {
      if (!d.over) delete d.map
    },
  },
  // Five pits each and a store. Pits 0–4 and store 5 are the first player's, 6–10 and 11 the second's.
  mancala: {
    start: () => ({ pits: [3, 3, 3, 3, 3, 0, 3, 3, 3, 3, 3, 0], points: [0, 0] }),
    legal: (d) =>
      range(5)
        .map((i) => i + 6 * d.turn)
        .filter((i) => d.pits[i]),
    move(d, id, i) {
      const p = d.pits,
        store = 5 + 6 * id,
        skip = 11 - 6 * id
      let n = p[i],
        at = i
      p[i] = 0
      d.last = i
      while (n) {
        at = (at + 1) % 12
        if (at === skip) continue
        p[at]++
        n--
      }
      // Finishing in your own empty pit captures the seeds opposite.
      if (at !== store && Math.floor(at / 6) === id && p[at] === 1 && p[10 - at]) {
        p[store] += p[10 - at] + 1
        p[at] = p[10 - at] = 0
      }
      const sum = (from) => p.slice(from, from + 5).reduce((a, b) => a + b, 0)
      if (!sum(0) || !sum(6)) {
        p[5] += sum(0)
        p[11] += sum(6)
        for (const c of [0, 1, 2, 3, 4, 6, 7, 8, 9, 10]) p[c] = 0
        d.points = [p[5], p[11]]
        return lead(d)
      }
      d.points = [p[5], p[11]]
      if (at !== store) d.turn = 1 - id
    },
  },
  // Two devices only: six by six sea, one boat of three and two of two. A hit earns another shot.
  ships: {
    start() {
      const fleet = () => {
        for (;;) {
          const boats = [3, 2, 2].map((long) => {
            const flat = pick(2),
              x = pick(flat ? 7 - long : 6),
              y = pick(flat ? 6 : 7 - long)
            return range(long).map((k) => (flat ? y * 6 + x + k : (y + k) * 6 + x))
          })
          // Boats never touch each other.
          if (
            boats.every((a, i) =>
              boats.every(
                (b, j) =>
                  i === j || !a.some((c) => b.includes(c) || near(c, 6, 6).some((n) => b.includes(n))),
              ),
            )
          )
            return boats
        }
      }
      // shots[id] is where that player has fired: 1 for a hit, 0 for a miss
      return {
        fleets: [fleet(), fleet()],
        shots: [Array(36).fill(null), Array(36).fill(null)],
        points: [0, 0],
      }
    },
    legal: (d) => range(36).filter((i) => d.shots[d.turn][i] === null),
    move(d, id, i) {
      const hit = d.fleets[1 - id].flat().includes(i)
      d.shots[id][i] = +hit
      d.last = i
      if (!hit) {
        d.turn = 1 - id
        return
      }
      if (++d.points[id] === 7) lead(d)
    },
    // You only see the other fleet once a whole boat has gone down.
    mask(d, id) {
      if (!d.over)
        d.fleets[1 - id] = d.fleets[1 - id].filter((boat) => boat.every((c) => d.shots[id][c] !== null))
    },
  },
}
export const startDuel = (kind, first) => ({
  kind,
  turn: first,
  over: false,
  win: null,
  last: null,
  ...duels[kind].start(),
})
export const legal = (d) => (d.over ? [] : duels[d.kind].legal(d))
export function move(d, id, n) {
  if (d.turn !== id || !legal(d).includes(n)) throw new Error('You can’t do that right now.')
  duels[d.kind].move(d, id, n)
}
// What the players are allowed to see
export function mask(d, id) {
  duels[d.kind].mask?.(d, id)
  return d
}
