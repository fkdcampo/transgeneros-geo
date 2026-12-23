// Linkinator nos links internos, sobre o astro preview (T21). Externos ficam fora.
// Uso: node tests/links.mjs   (depois do build)
import { spawn } from 'node:child_process';
import { LinkChecker } from 'linkinator';

const ROOT = new URL('..', import.meta.url).pathname;
const PORT = Number(process.env.LINKS_PORT) || 4933;
const BASE = `http://127.0.0.1:${PORT}`;
const server = spawn('npx', ['astro', 'preview', '--port', String(PORT), '--host', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let quebrados = [];
try {
  let ok = false;
  for (let i = 0; i < 150 && !ok; i++) { try { ok = (await fetch(BASE)).ok; } catch { await sleep(200); } }
  if (!ok) throw new Error('astro preview não subiu');
  const r = await new LinkChecker().check({
    path: BASE + '/',
    recurse: true,
    concurrency: 20,
    linksToSkip: [`^(?!${BASE.replace(/\./g, '\\.')})`],
  });
  const internos = r.links.filter((l) => l.url.startsWith(BASE));
  quebrados = internos.filter((l) => l.state === 'BROKEN');
  for (const l of quebrados) console.log(`QUEBRADO ${l.status} ${l.url.replace(BASE, '')} (em ${l.parent?.replace(BASE, '')})`);
  console.log(`${internos.length} links internos, ${quebrados.length} quebrados`);
} finally { server.kill(); }
process.exit(quebrados.length ? 1 : 0);
