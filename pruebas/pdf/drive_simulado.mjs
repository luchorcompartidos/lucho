// Google simulado para probar la sincronización sin internet ni cuentas: un servidor HTTPS local contesta por todas las direcciones
// (CVAPP y sus librerías con serve() de harness.mjs, la ventana de permiso de Google y la API de Drive, con sus reglas de CORS).
import { chromium, devices } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import https from 'https';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execSync } from 'child_process';
import { serve } from './harness.mjs';
export const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
// Estado que manejan las pruebas. cuenta[equipo] = con qué cuenta se entra; permiso[equipo] = 'si', 'cierra' (cierra la ventana), 'no' o 'espera'
export const G = { cuenta: { pc: 'ana@correo.test', cel: 'ana@correo.test' }, permiso: { pc: 'si', cel: 'si' }, drive: {}, tokens: {}, pedidos: [], ventanas: [], falla: null, esconder: new Set(), lento: 0, gis: '' };
let n = 0, reloj = Date.parse('2026-12-30T12:00:00Z');
const caja = mail => (G.drive[mail] = G.drive[mail] || new Map());
export const archivos = (mail = 'ana@correo.test') => [...caja(mail).values()].map(f => ({ ...f, json: (() => { try { return JSON.parse(f.body); } catch (e) { return null; } })() }));
const ahora = () => new Date(reloj += 1000).toISOString();
const quien = req => (/iPhone|Android/.test(req.headers['user-agent'] || '') ? 'cel' : 'pc');

const GIS = `window._gis=[];window._revoco=0;window.google={accounts:{oauth2:{
revoke:()=>{window._revoco++;},
hasGrantedAllScopes:(r,...s)=>s.every(x=>String(r.scope||'').split(' ').includes(x)),
initTokenClient:c=>({requestAccessToken:()=>{
window._gis.push({id:c.client_id,scope:c.scope,prompt:c.prompt,hint:c.login_hint,igs:c.include_granted_scopes});
if(!navigator.userActivation.isActive){setTimeout(()=>c.error_callback({type:'popup_failed_to_open',message:'sin toque'}),0);return;}
const w=window.open('https://accounts.google.com/ventana?scope='+encodeURIComponent(c.scope)+'&hint='+encodeURIComponent(c.login_hint||'')+'&prompt='+(c.prompt||''),'gis','width=500,height=600');
if(!w){c.error_callback({type:'popup_failed_to_open'});return;}
let listo=false;const oye=e=>{if(e.source!==w)return;listo=true;removeEventListener('message',oye);clearInterval(t);c.callback(e.data);};addEventListener('message',oye);
const t=setInterval(()=>{if(w.closed){clearInterval(t);setTimeout(()=>{if(!listo)c.error_callback({type:'popup_closed'});},80);}},60);
}})}}};`;

function api(req, url, body) {
  const J = (status, o, h) => ({ status, body: JSON.stringify(o), headers: Object.assign({ 'content-type': 'application/json; charset=UTF-8' }, h) });
  const err = (status, reason, message) => J(status, { error: { code: status, message, errors: [{ reason, message }] } });
  const p = url.pathname, q = url.searchParams;
  if (q.get('upload_id')) { // segundo paso del envío en dos pasos: sin permiso, solo la dirección
    const s = G.envios[q.get('upload_id')]; if (!s || req.method !== 'PUT') return err(404, 'notFound', 'sesión');
    return guarda(s.mail, s.id, s.meta, body.toString('utf8'));
  }
  const tk = G.tokens[String(req.headers.authorization || '').replace('Bearer ', '')];
  if (!tk || tk.vencido) return err(401, 'authError', 'Invalid Credentials');
  if (G.falla) { const f = G.falla(req, url); if (f) return err(...f); }
  const box = caja(tk.mail); let m;
  function guarda(mail, id, meta, txt) {
    const b = caja(mail); let f = id && b.get(id); if (id && !f) return err(404, 'notFound', 'File not found');
    if (!f) { if (JSON.stringify(meta.parents) !== '["appDataFolder"]') return err(403, 'insufficientPermissions', 'fuera de la carpeta oculta'); f = { id: '1Drive_' + (++n) + 'xZ', name: '' }; b.set(f.id, f); }
    if (id && meta.parents) return err(400, 'fieldNotWritable', 'parents');
    if (meta.name) f.name = meta.name; f.body = txt; f.t = ahora(); f.cambios = (f.cambios || 0) + 1; f.peso = Buffer.byteLength(txt);
    return J(200, { id: f.id });
  }
  if (p === '/drive/v3/about') return q.get('fields') ? J(200, { user: { emailAddress: tk.mail } }) : err(400, 'required', 'fields');
  if (p === '/drive/v3/files' && req.method === 'GET') {
    if (q.get('spaces') !== 'appDataFolder') return err(403, 'insufficientPermissions', 'solo la carpeta oculta');
    const all = [...box.values()].filter(f => !G.esconder.has(f.id)), i = +(q.get('pageToken') || 0), k = G.pagina || 1000;
    return J(200, { files: all.slice(i, i + k).map(f => ({ id: f.id, name: f.name, modifiedTime: f.t })), nextPageToken: i + k < all.length ? String(i + k) : undefined });
  }
  if ((m = p.match(/^\/drive\/v3\/files\/([^/]+)$/))) {
    const f = box.get(decodeURIComponent(m[1])); if (!f) return err(404, 'notFound', 'File not found: ' + m[1]);
    if (req.method === 'DELETE') { box.delete(f.id); return { status: 204, body: '', headers: {} }; }
    if (q.get('alt') === 'media') return { status: 200, body: f.body, headers: { 'content-type': 'application/json' } };
    return J(200, { id: f.id, name: f.name, modifiedTime: f.t });
  }
  if ((m = p.match(/^\/upload\/drive\/v3\/files(?:\/([^/]+))?$/))) {
    const id = m[1] && decodeURIComponent(m[1]); if (req.method !== (id ? 'PATCH' : 'POST')) return err(405, 'x', 'método');
    if (q.get('uploadType') === 'resumable') {
      if (id && !box.get(id)) return err(404, 'notFound', 'File not found');
      const u = 'up' + (++n); G.envios = G.envios || {}; G.envios[u] = { mail: tk.mail, id, meta: JSON.parse(body) };
      return { status: 200, body: '', headers: { location: 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&upload_id=' + u, 'access-control-expose-headers': 'Location' } };
    }
    if (body.length > 5 * 1024 * 1024) return err(413, 'uploadTooLarge', 'más de 5 MB en un solo envío');
    const sep = '--' + /boundary=(.+)$/.exec(req.headers['content-type'])[1], parts = body.toString('utf8').split(sep).slice(1, -1).map(x => x.slice(x.indexOf('\r\n\r\n') + 4, -2));
    return guarda(tk.mail, id, JSON.parse(parts[0]), parts[1]);
  }
  return err(404, 'notFound', p);
}

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cvapp-'));
execSync(`openssl req -x509 -newkey rsa:2048 -nodes -keyout ${dir}/k.pem -out ${dir}/c.pem -days 2 -subj /CN=cvapp.test 2>/dev/null`);
const srv = https.createServer({ key: fs.readFileSync(dir + '/k.pem'), cert: fs.readFileSync(dir + '/c.pem') }, (req, res) => {
  const chunks = []; req.on('data', c => chunks.push(c)); req.on('end', async () => {
    const url = new URL('https://' + req.headers.host + req.url), dev = quien(req), body = Buffer.concat(chunks);
    const out = r => { res.writeHead(r.status, r.headers); res.end(r.body); };
    if (url.host === 'www.googleapis.com') {
      const cors = { 'access-control-allow-origin': req.headers.origin || '*', vary: 'Origin' };
      if (req.method === 'OPTIONS') return out({ status: 200, body: '', headers: { ...cors, 'access-control-allow-methods': 'DELETE,GET,PATCH,POST,PUT', 'access-control-allow-headers': 'authorization,content-type,x-upload-content-type' } });
      G.pedidos.push({ dev, m: req.method, u: url.pathname + url.search, bytes: body.length });
      if (G.lento) await new Promise(r => setTimeout(r, G.lento));
      let r; try { r = api(req, url, body); } catch (e) { console.log('SERVIDOR', e); r = { status: 500, body: '{}', headers: {} }; }
      return out({ ...r, headers: { ...cors, ...r.headers } });
    }
    if (url.host === 'accounts.google.com') {
      if (url.pathname !== '/gsi/client' && url.pathname !== '/ventana') return out({ status: 404, body: '', headers: {} });
      if (url.pathname === '/gsi/client' && G.gis === 'roto') return out({ status: 500, body: '', headers: {} });
      if (url.pathname === '/gsi/client' && G.gis === 'lento') await new Promise(r => setTimeout(r, 2000));
      if (url.pathname === '/gsi/client') return out({ status: 200, body: GIS, headers: { 'content-type': 'text/javascript' } });
      const hint = url.searchParams.get('hint'), mail = hint || G.cuenta[dev], que = G.permiso[dev];
      G.ventanas.push({ dev, hint, prompt: url.searchParams.get('prompt'), que });
      let js = '';
      if (que === 'si') { const t = 'ya29.secreto-' + (++n); G.tokens[t] = { mail }; js = `opener.postMessage(${JSON.stringify({ access_token: t, expires_in: 3599, scope: SCOPE, token_type: 'Bearer' })},'*');setTimeout(()=>close(),30)`; }
      else if (que === 'cierra') js = 'close()';
      else if (que === 'no') js = `opener.postMessage({error:'access_denied'},'*');close()`;
      return out({ status: 200, body: `<!doctype html><title>Google</title><p>Elegí una cuenta</p><script>${js}</script>`, headers: { 'content-type': 'text/html' } });
    }
    const r = serve(url.href.replace(/^https:\/\/cvapp\.test\/\?/, 'https://cvapp.test/CVAPP.html?'));
    out(r || { status: 404, body: '', headers: { 'access-control-allow-origin': '*' } });
  });
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const args = ['--no-sandbox', '--no-proxy-server', `--host-resolver-rules=MAP * 127.0.0.1:${srv.address().port}`];
const browsers = [];
// Un equipo: su propio navegador, con su propia memoria. que: 'pc' o 'cel'
export async function equipo(que = 'pc', extra = {}) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args }); browsers.push(browser);
  const ctx = await browser.newContext({ acceptDownloads: true, ignoreHTTPSErrors: true, ...(que === 'cel' ? devices['Pixel 7'] : { viewport: { width: 1400, height: 1000 } }), ...extra });
  await ctx.addInitScript(() => { delete window.showSaveFilePicker; delete window.showOpenFilePicker; });
  const page = await ctx.newPage(); const errores = [];
  page.on('pageerror', e => { errores.push(e.message); console.log('PAGEERR', que, e.message); });
  page.on('dialog', d => d.accept());
  await page.goto('https://cvapp.test/CVAPP.html'); await page.waitForTimeout(G.gis === 'lento' ? 100 : 1500);
  const E = (f, a) => page.evaluate(f, a), T = ms => page.waitForTimeout(ms);
  const quieto = async () => { await page.waitForFunction(() => !drvBusy && !drvPhase, null, { timeout: 30000 }); await T(120); };
  const vis = s => page.isVisible(s);
  return {
    que, browser, ctx, page, E, T, quieto, vis, errores,
    conf: async si => { await page.waitForSelector('#reset-modal:not(.hidden)', { timeout: 8000 }); const t = await page.textContent('#confirm-text'); await page.click(`#reset-modal button:has-text("${si ? 'Sí' : 'No'}")`); await T(80); return t; },
    toast: () => E(() => { const t = document.getElementById('cfg-toast'); return t && t.style.opacity === '1' ? t.textContent : ''; }),
    aviso: () => E(() => (_dlPanelEl ? _dlPanelEl.textContent : '')),
    nueva: async nom => { await page.click('#btn-ver-new'); await page.fill('#name-input', nom); await page.click('#name-modal button:not([type=button])'); await T(150); },
    abrir: async nom => { await E(() => { if (document.getElementById('ver-modal').classList.contains('hidden')) verOpenList(); }); const it = page.locator('#ver-list > div').filter({ has: page.getByText(nom, { exact: true }) }).first(); await ((await it.count()) ? it : page.locator('#ver-list > div').filter({ hasText: nom }).first()).locator('button:has-text("Abrir")').click(); await T(150); if (await vis('#reset-modal') && /Si abrís/.test(await page.textContent('#confirm-text'))) await page.click('#reset-modal button:has-text("Sí")'); await T(150); },
    // escribe en un campo del CV como lo haría una persona
    escribir: async (sel, txt, todo) => { const l = page.locator('#cv-root ' + sel).first(); await l.scrollIntoViewIfNeeded(); await l.click(); await page.keyboard.press(todo ? 'Control+A' : 'Control+End'); await page.keyboard.type(txt); await E(() => document.activeElement.blur()); await T(120); },
    volver: async () => { await E(() => { drvLast = 1; window.dispatchEvent(new Event('focus')); }); await T(60); await quieto(); }, // volver a la pestaña un rato después
    st: () => E(() => ({ act: verActive && verActive.name, dirty: !!verActive && verDirty(), n: cvState.fullName, c: cvState.contactItems.map(c => c.type + '=' + c.value), perfil: cvState.profileSummary, tit: cvState.jobTitle, foto: cvState.photoUrl.length, vers: verRead().items.map(v => v.name).sort(), pend: drvPend().n, pers: persPend(), txt: document.getElementById('drv-status').textContent, bar: !document.getElementById('pers-bar').classList.contains('hidden') })),
    recargar: async () => { await page.reload(); await T(1500); },
  };
}
export async function fin() { for (const b of browsers) await b.close().catch(() => {}); srv.close(); fs.rmSync(dir, { recursive: true, force: true }); }
