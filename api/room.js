import { randomBytes, randomInt } from 'node:crypto'
import { create, join, act, expire, view } from '../public/game.js'

const ttl = 7 * 86400
const memory = new Map()
const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const newCode = () => Array.from({ length: 6 }, () => letters[randomInt(letters.length)]).join('')
const token = () => randomBytes(24).toString('hex')
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
const key = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
async function redis(...command) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(6000),
  })
  const data = await r.json()
  if (!r.ok || data.error) throw Error('Room storage unavailable. Check the Redis connection.')
  return data.result
}
// A single compare-and-swap prevents simultaneous submissions from overwriting each other.
const cas =
  "if redis.call('GET',KEYS[1]) == ARGV[1] then redis.call('SET',KEYS[1],ARGV[2],'EX',ARGV[3]); return 1 else return 0 end"
async function store(code, old, next) {
  const name = 'wmiy:1:' + code
  if (url && key) {
    if (!next) return redis('GET', name)
    if (!old) return redis('SET', name, next, 'EX', ttl, 'NX')
    return redis('EVAL', cas, 1, name, old, next, ttl)
  }
  if (process.env.VERCEL || process.env.NODE_ENV === 'production')
    throw Error('Online rooms need Redis. Connect Upstash to this project and redeploy.')
  const prev = memory.get(name)
  if (prev?.expires < Date.now()) memory.delete(name)
  const raw = memory.get(name)?.value
  if (!next) return raw
  if (old !== raw) return false
  memory.set(name, { value: next, expires: Date.now() + ttl * 1000 })
  return true
}
// During a race, each device leaves its own running score here and picks up the other one. It sits next to
// the room so two busy players never fight over the same record.
async function live(code, b) {
  const raw = await store(code)
  if (!raw) throw Error('Room not found or expired.')
  const r = JSON.parse(raw),
    id = r.keys.indexOf(b.token)
  if (id === -1) throw Error('This session belongs to a different browser.')
  const { n, at, over } = b,
    fine = Number.isInteger(n) && n >= 0 && n < 10000,
    spot = Array.isArray(at) && at.length === 2 && at.every((v) => Number.isFinite(v) && Math.abs(v) < 1000)
  if (!fine || r.game.phase !== 'play') return { rival: null }
  const mine = JSON.stringify({ n, at: spot ? at.map(Math.round) : null, over: over === true }),
    name = (who) => 'wmiy:live:' + code + ':' + r.game.turn + ':' + who
  let theirs
  if (url && key)
    theirs = await redis(
      'EVAL',
      "redis.call('SET',KEYS[1],ARGV[1],'EX',120); return redis.call('GET',KEYS[2])",
      2,
      name(id),
      name(1 - id),
      mine,
    )
  else {
    memory.set(name(id), { value: mine, expires: Date.now() + 120000 })
    theirs = memory.get(name(1 - id))?.value
  }
  return { rival: theirs ? JSON.parse(theirs) : null }
}
export async function room(b) {
  let code = String(b.code || '')
    .trim()
    .toUpperCase()
  if (b.action === 'create') code = newCode()
  if (!/^[A-Z2-9]{6}$/.test(code)) throw Error('Enter the six-character room code.')
  if (b.action === 'live') return live(code, b)
  for (let retry = 0; retry < 6; retry++) {
    const old = b.action === 'create' ? undefined : await store(code)
    if (!old && b.action !== 'create') throw Error('Room not found or expired.')
    if (b.action === 'peek') {
      const r = JSON.parse(old)
      if (r.game.phase !== 'lobby') throw Error('This room is full. Use the original browser to resume.')
      const { avatar, dream } = r.game.players[0]
      return { host: avatar, dream, mode: r.game.mode || 'full' }
    }
    const r = old ? JSON.parse(old) : { keys: [token()], game: create(b.profile, b.mode), rev: 0 }
    let id = 0,
      changed = true
    if (b.action === 'join') {
      join(r.game, b.profile)
      r.keys.push(token())
      id = 1
    } else if (b.action !== 'create') {
      id = r.keys.indexOf(b.token)
      if (id === -1) throw Error('This session belongs to a different browser.')
      if (b.action === 'poll') changed = expire(r.game)
      else act(r.game, id, b)
    }
    if (changed) {
      r.rev++
      if (!(await store(code, old, JSON.stringify(r)))) {
        if (b.action === 'create') code = newCode()
        continue
      }
    }
    const now = Date.now()
    if (b.action === 'poll' && b.rev === r.rev) return { now, rev: r.rev }
    return { code, token: r.keys[id], id, now, rev: r.rev, game: view(r.game, id) }
  }
  throw Error('Room busy. Please retry.')
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Content-Type', 'application/json')
  try {
    if (req.method !== 'POST' || !req.headers['content-type']?.includes('application/json'))
      throw Error('Use JSON POST.')
    if (Number(req.headers['content-length']) > 4096) throw Error('Message too large.')
    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    res.end(JSON.stringify(await room(payload)))
  } catch (error) {
    res.statusCode = 400
    res.end(JSON.stringify({ error: error.message }))
  }
}
