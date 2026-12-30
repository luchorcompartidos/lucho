// Entorno de prueba: sirve CVAPP.html y todas las librerías/fuentes desde archivos locales (sin internet)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const NM = '/opt/npm-tools/node_modules/';
import path from 'path';
import { fileURLToPath } from 'url';
const T = path.dirname(fileURLToPath(import.meta.url)) + '/';
// CVAPP_DIR=carpeta: prueba el CVAPP.html de otra carpeta (ej. la versión anterior, para comparar)
const LUCHO = path.resolve(process.env.CVAPP_DIR || path.resolve(T, '../..')) + '/';
// base: 'https://cvapp.test/' da un contexto seguro (acceso a archivos del navegador, IndexedDB); init: función que corre antes que la página
export const opts = { noTtf: false, noFonts: false, base: 'http://cvapp.test/', init: null };
function ctype(p) {
  if (p.endsWith('.js') || p.endsWith('.mjs')) return 'text/javascript';
  if (p.endsWith('.css')) return 'text/css';
  if (p.endsWith('.html')) return 'text/html';
  if (p.endsWith('.json')) return 'application/json';
  if (p.endsWith('.woff2')) return 'font/woff2';
  if (p.endsWith('.woff')) return 'font/woff';
  if (p.endsWith('.ttf')) return 'font/ttf';
  if (p.endsWith('.jpg')) return 'image/jpeg';
  return 'application/octet-stream';
}
const ff = (fam, id, ws) => ws.map(w => `@font-face{font-family:'${fam}';font-weight:${w};font-style:normal;src:url(https://fonts.gstatic.com/${id}-latin-${w}-normal.woff) format('woff')}`).join('\n');
let tw = null;
// Qué se responde a cada dirección (null = no se conoce): lo usan open() y el servidor de test_drive.mjs
export function serve(u) {
  tw = tw || fs.readFileSync(T + 'tw.css', 'utf8');
  const send = p => ({ status: 200, body: fs.readFileSync(p), headers: { 'content-type': ctype(p), 'access-control-allow-origin': '*' } });
  const text = (type, body) => ({ status: 200, body, headers: { 'content-type': type } });
  const nf = () => ({ status: 404, body: 'nf', headers: { 'access-control-allow-origin': '*' } });
  let m;
  if ((m = u.match(/^https?:\/\/cvapp\.test\/([^?]*)/))) return fs.existsSync(LUCHO + m[1]) ? send(LUCHO + m[1]) : nf();
  if (u.startsWith('https://cdn.tailwindcss.com')) return text('text/javascript', `window.tailwind={config:{}};(function(){var s=document.createElement('style');s.textContent=${JSON.stringify(tw)};document.head.appendChild(s);})();`);
  if (u.startsWith('https://fonts.googleapis.com/css2')) return text('text/css', ff('Inter', 'inter', [300, 400, 500, 600, 700]) + ff('Roboto', 'roboto', [300, 400, 500, 700]));
  if ((m = u.match(/fonts\.gstatic\.com\/(.+)$/))) return send(T + 'fonts/' + m[1]);
  if (u.includes('font-awesome') && u.endsWith('all.min.css')) return send(NM + '@fortawesome/fontawesome-free/css/all.min.css');
  if ((m = u.match(/font-awesome\/[\d.]+\/webfonts\/(.+)$/))) return send(NM + '@fortawesome/fontawesome-free/webfonts/' + m[1]);
  if (u.includes('pdf-lib') && u.endsWith('pdf-lib.min.js')) return send(NM + 'pdf-lib/dist/pdf-lib.min.js');
  if (u.includes('/docx@') && u.endsWith('index.iife.js')) return send(NM + 'docx/dist/index.iife.js');
  if (u.includes('html-to-image') && u.endsWith('.js')) return send(NM + 'html-to-image/dist/html-to-image.js');
  if ((m = u.match(/pdfjs-dist@[\d.]+\/(?:legacy\/)?build\/(.+)$/))) return send(NM + 'pdfjs-dist/build/' + m[1]);
  if ((m = u.match(/fontsource\/fonts\/([a-z-]+)@latest\/latin-(\d+)-normal\.ttf$/))) { if (opts.noTtf || opts.noFonts) return nf(); const p = T + `fonts/${m[1]}-latin-${m[2]}-normal.ttf`; return fs.existsSync(p) ? send(p) : nf(); }
  if ((m = u.match(/@fontsource\/([a-z-]+)@5\/files\/[a-z-]+-latin-(\d+)-normal\.woff$/))) { if (opts.noFonts) return nf(); const p = T + `fonts/${m[1]}-latin-${m[2]}-normal.woff`; return fs.existsSync(p) ? send(p) : nf(); }
  if (u.includes('images.unsplash.com')) return send(T + 'photo.jpg');
  return null;
}
export async function open(file = 'CVAPP.html', viewport = { width: 1400, height: 1000 }) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ acceptDownloads: true, viewport });
  await ctx.route('**/*', route => { const r = serve(route.request().url()); return r ? route.fulfill(r) : route.abort(); });
  if (opts.init) await ctx.addInitScript(opts.init);
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('PAGEERR', e.message));
  page.on('console', msg => { if (['error', 'warning'].includes(msg.type())) console.log('CONSOLE', msg.type(), msg.text().slice(0, 300)); });
  await page.goto(opts.base + file);
  await page.waitForTimeout(1500);
  return { browser, ctx, page };
}
