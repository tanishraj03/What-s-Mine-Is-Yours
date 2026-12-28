import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import handler from '../api/room.js'
const mime = {
  js: 'text/javascript',
  css: 'text/css',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  html: 'text/html',
}
createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname
  if (path === '/api/room') {
    let body = ''
    for await (const chunk of req) {
      body += chunk
      if (body.length > 4096) {
        res.writeHead(413)
        res.end()
        return
      }
    }
    req.body = body
    return handler(req, res)
  }
  try {
    const file = path === '/' ? 'index.html' : path.slice(1)
    if (!/^[\w./-]+$/.test(file) || file.includes('..')) throw Error()
    const data = await readFile(new URL('../public/' + file, import.meta.url))
    res.setHeader('Content-Type', mime[file.split('.').pop()] || 'text/plain')
    res.end(data)
  } catch {
    res.writeHead(404)
    res.end('Not found')
  }
}).listen(process.env.PORT || 3000, '0.0.0.0', () =>
  console.log('Game ready at http://localhost:' + (process.env.PORT || 3000)),
)
