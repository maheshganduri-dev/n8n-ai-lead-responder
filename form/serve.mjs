// Serves the enquiry form and forwards ONLY the lead webhook to n8n.
// Point a public tunnel at this port, not at n8n, so the n8n editor stays private.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const PORT = process.env.FORM_PORT || 8080;
const N8N = process.env.N8N_URL || 'http://localhost:5678';
const MAX_BODY = 10_000;

createServer(async (req, res) => {
  const send = (code, text, type = 'text/plain') =>
    res.writeHead(code, { 'Content-Type': `${type}; charset=utf-8` }).end(text);
  try {
    if (req.method === 'GET' && req.url.split('?')[0] === '/')
      return send(200, await readFile(new URL('./index.html', import.meta.url)), 'text/html');
    if (req.method === 'POST' && req.url === '/webhook/new-lead') {
      const chunks = [];
      let size = 0;
      for await (const c of req) {
        if ((size += c.length) > MAX_BODY) return send(413, 'Too large');
        chunks.push(c);
      }
      const r = await fetch(`${N8N}/webhook/new-lead`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: Buffer.concat(chunks) });
      return send(r.ok ? 200 : 502, r.ok ? 'ok' : 'n8n did not accept the lead');
    }
    send(404, 'Not found');
  } catch (err) {
    console.error(err);
    if (!res.headersSent) send(502, 'Could not reach n8n');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Form: http://localhost:${PORT}`));
