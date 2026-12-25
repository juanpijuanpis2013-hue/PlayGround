import { createServer } from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { resolve, extname, join } from 'node:path'

const root = resolve(process.env.PROJECT_DIR || process.cwd(), 'dist')
const port = Number(process.env.PORT || 3000)
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
}

const server = createServer((req, res) => {
  let pathname
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  } catch {
    res.writeHead(400).end('Bad request')
    return
  }
  let file = resolve(root, `.${pathname}`)
  if (file !== root && !file.startsWith(`${root}/`)) {
    res.writeHead(403).end('Forbidden')
    return
  }
  try {
    if (statSync(file).isDirectory()) file = join(file, 'index.html')
    res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' })
    if (req.method === 'HEAD') res.end()
    else createReadStream(file).on('error', () => { if (!res.headersSent) res.writeHead(404); res.end('Not found') }).pipe(res)
  } catch {
    res.writeHead(404).end('Not found')
  }
})

server.listen(port, '0.0.0.0', () => console.log(`Vice Horizon serving ${root} on port ${port}`))
