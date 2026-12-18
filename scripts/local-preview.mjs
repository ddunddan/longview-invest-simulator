// Loopback-only preview for privately held snapshots. Never deploy this server.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseMarket } from '../src/market.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = resolve(root, 'dist')
const file = process.argv[2]
if (!file || resolve(file).startsWith(root))
  throw Error('Provide a private JSON file outside the project.')
const payload = await readFile(file)
parseMarket(JSON.parse(payload))
const origin = 'http://127.0.0.1:4181'
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.txt': 'text/plain',
}
const csp = (await readFile(resolve(dist, '_headers'), 'utf8')).match(
  /Content-Security-Policy: (.+)/,
)[1]
createServer(async (req, res) => {
  const reject = () => {
    res.writeHead(404)
    res.end()
  }
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
  res.setHeader('Content-Security-Policy', csp)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (
    req.headers.host !== '127.0.0.1:4181' ||
    req.method !== 'GET' ||
    (req.headers.origin && req.headers.origin !== origin)
  )
    return reject()
  if (req.url === '/private-market') {
    if (
      req.headers['x-longviewbird-local'] !== '1' ||
      req.headers['sec-fetch-site'] !== 'same-origin'
    )
      return reject()
    res.setHeader('Content-Type', 'application/json')
    return res.end(payload)
  }
  try {
    const path = new URL(req.url, origin).pathname
    const asset = resolve(dist, path === '/' ? 'index.html' : '.' + path)
    const type = types[extname(asset)]
    if (!asset.startsWith(dist + sep) || !type) return reject()
    const content = await readFile(asset)
    res.setHeader('Content-Type', type)
    res.end(content)
  } catch {
    reject()
  }
}).listen(4181, '127.0.0.1', () =>
  console.log('Private preview ' + origin + '/#daily'),
)
