// Sparkle Subtitle Studio - zero-dependency local server.
// Serves static files and relays live events (settings + captions) from the
// dashboard to any overlay via Server-Sent Events. This is what makes
// OBS browser sources work (they run in a separate process, so
// BroadcastChannel/localStorage cannot reach them).
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const ROOT = __dirname;
const PUBLIC = new Set(['index.html', 'styles.css', 'app.js', 'icon.svg']);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const clients = new Set();
const last = { settings: null, caption: null };

function broadcast(msg) {
  const line = `data: ${JSON.stringify(msg)}\n\n`;
  for (const res of clients) res.write(line);
}

const handler = (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/api/stream') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive',
    });
    res.write('retry: 1000\n\n');
    if (last.settings) res.write(`data: ${JSON.stringify(last.settings)}\n\n`);
    if (last.caption) res.write(`data: ${JSON.stringify(last.caption)}\n\n`);
    clients.add(res);
    const hb = setInterval(() => res.write(': hb\n\n'), 15000);
    req.on('close', () => { clearInterval(hb); clients.delete(res); });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/event') {
    let body = '';
    req.on('data', (c) => {
      body += c;
      if (body.length > 100_000) req.destroy();
    });
    req.on('end', () => {
      try {
        const msg = JSON.parse(body);
        if (msg && (msg.type === 'settings' || msg.type === 'caption')) {
          last[msg.type] = msg;
          broadcast(msg);
        }
        res.writeHead(204).end();
      } catch {
        res.writeHead(400).end();
      }
    });
    return;
  }

  if (req.method === 'GET') {
    // clean URLs for browser sources that reject query strings
    if (url.pathname === '/overlay/') { res.writeHead(301, { Location: url.pathname.slice(0, -1) }).end(); return; }
    const name = (url.pathname === '/' || url.pathname === '/overlay') ? 'index.html' : url.pathname.slice(1);
    if (!PUBLIC.has(name)) { res.writeHead(404).end('Not found'); return; }
    fs.readFile(path.join(ROOT, name), (err, data) => {
      if (err) { res.writeHead(404).end('Not found'); return; }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(name)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      res.end(data);
    });
    return;
  }

  res.writeHead(405).end();
};

const server = http.createServer(handler);
server.listen(PORT, HOST, () => {
  console.log(`Sparkle Subtitle Studio v1.3.0`);
  console.log(`  Dashboard      : http://localhost:${PORT}/`);
  console.log(`  OBS overlay    : http://localhost:${PORT}/overlay`);
});

