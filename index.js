/**
 * Host half of 海滨假日 (Seaside Holiday).
 *
 * The page half can style the UI with a style element and draw its pet with
 * DOM APIs, but it cannot read package files. This small Host plugin exposes
 * only the package's stylesheet and artwork on one same-origin prefix. It
 * never touches the profile, user data, credentials, or the network.
 *
 * @module dsh-seaside-holiday
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Cordis plugin name. */
export const name = 'dsh-seaside-holiday'

/** Keep the row pending until the HTTP carrier is available. */
export const inject = ['webServer']

const PACKAGE_DIR = dirname(fileURLToPath(import.meta.url))
const PREFIX = '/.dsh-seaside-holiday'

/** The allowlist is deliberately small: the theme owns no user-writable files. */
const FILES = new Map([
  ['/theme.css', { file: 'lib/theme.css', type: 'text/css; charset=utf-8' }],
  ['/icon.png', { file: 'icon.png', type: 'image/png' }],
  ['/assets/day-bg.webp', { file: 'assets/day-bg.webp', type: 'image/webp' }],
  ['/assets/night-bg.webp', { file: 'assets/night-bg.webp', type: 'image/webp' }],
  ['/assets/pet.webp', { file: 'assets/pet.webp', type: 'image/webp' }],
  ['/assets/bighead.webp', { file: 'assets/bighead.webp', type: 'image/webp' }],
  ['/assets/poster.webp', { file: 'assets/poster.webp', type: 'image/webp' }],
  ['/assets/icon.webp', { file: 'assets/icon.webp', type: 'image/webp' }],
])

/** Read a packaged file. The files are small and read-only; always read the
 * current bytes so an edited or hot-reloaded theme is not served stale. */
function readAsset(file) {
  return readFileSync(join(PACKAGE_DIR, file))
}

/** Complete one response. HEAD gets headers without the body. */
function respond(req, res, status, type, bytes, extra = {}) {
  res.writeHead(status, {
    'content-type': type,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'content-length': String(bytes.length),
    ...extra,
  })
  res.end(req.method === 'HEAD' ? undefined : bytes)
}

/** Serve a 404/405 textual answer without throwing through the web server. */
function fail(req, res, status, text) {
  respond(req, res, status, 'text/plain; charset=utf-8', Buffer.from(`${text}\n`, 'utf8'))
}

/** One prefix handler for CSS, icon and artwork. */
function handle(req, res) {
  const pathname = new URL(req.url ?? '/', 'http://localhost').pathname
  if (pathname !== PREFIX && !pathname.startsWith(`${PREFIX}/`)) {
    fail(req, res, 404, 'not found')
    return
  }
  const method = (req.method ?? 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') {
    fail(req, res, 405, 'method not allowed')
    return
  }
  const entry = FILES.get(pathname.slice(PREFIX.length))
  if (entry === undefined) {
    fail(req, res, 404, 'not found')
    return
  }
  try {
    respond(req, res, 200, entry.type, readAsset(entry.file))
  } catch {
    fail(req, res, 404, 'not found')
  }
}

/**
 * Register the theme's static resources. The disposer returned by the carrier
 * removes the route together with the plugin row.
 */
export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: PREFIX,
    handler: handle,
  }))
}
