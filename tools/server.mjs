import { createServer } from 'node:http'
import { buildPage } from './build.mjs'

const port = Number(process.env.PORT ?? 5173)
createServer(async (req, res) => {
  if (req.url.split('?')[0] !== '/') return res.writeHead(404).end()
  try {
    const body = await buildPage()
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(body)
  } catch (error) {
    console.error(error)
    res.writeHead(500).end('Compilation impossible. Consultez le terminal.')
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
