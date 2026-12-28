// Serves pages/dist the way GitHub Pages does, to test it on this machine.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('dist', import.meta.url));
const site = '/shopathome/';
const port = Number(process.env.PORT) || 6060;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const send = async (file, status = 200) => {
    const body = await readFile(join(dist, file));
    response.writeHead(status, {
      'content-type': types[extname(file)] || 'application/octet-stream',
    });
    response.end(body);
  };
  const path = pathname.startsWith(site) ? normalize(pathname.slice(site.length)) : '404';
  const tries = pathname.endsWith('/') ? [join(path, 'index.html')] : [path, `${path}.html`];
  for (const file of tries) {
    try {
      return await send(file);
    } catch {
      // Try the next one.
    }
  }
  return send('404.html', 404);
}).listen(port, () => console.log(`http://localhost:${port}${site}`));
