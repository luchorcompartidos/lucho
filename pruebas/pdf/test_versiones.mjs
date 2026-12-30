// «Mis versiones» (v0.24.4): el PDF sale igual después de guardar, recargar, abrir la versión y cargar los datos personales,
// y en la memoria del navegador no queda ningún dato personal. En los 3 diseños, con y sin acceso a archivos del navegador.
import { open, opts } from './harness.mjs';
import { execSync } from 'child_process';
import fs from 'fs';
import crypto from 'crypto';
const solo = process.argv[2] || '';
// Datos personales inventados: ninguno de estos textos puede aparecer en el almacenamiento
const YO = {
  fullName: 'Ing. Ana Clara Ejemplo Prueba',
  contactItems: [['phone', '+54 9 11 4321-8765'], ['email', 'ana.ejemplo@correo.test'], ['email', 'ana.laboral@correo.test'], ['location', 'Villa Inventada, Buenos Aires\nDisponible para viajar'], ['linkedin', 'linkedin.com/in/ana-clara-ejemplo'], ['cuil', 'CUIL: 27-31234567-9'], ['birth', '03/09/1985'], ['other', 'Matrícula 99817-X']],
  references: [['Lic. Bruno Referente', 'Gerente en Empresa Uno', 'bruno.ref@empresa.test'], ['Carla Testigo', 'Jefa en Empresa Dos', '+54 11 5555-7788']],
};
const AGUJAS = ['ana clara', 'ejemplo prueba', '4321-8765', '43218765', 'ana.ejemplo', 'ana.laboral', 'villa inventada', 'ana-clara', '31234567', '03/09/1985', '99817', 'bruno', 'referente', 'gerente en empresa', 'carla', 'testigo', '5555-7788'];
let mal = 0;
const ok = (c, t, extra) => { if (!c) mal++; console.log(`${c ? 'ok ' : 'MAL'} ${t}${!c && extra ? ': ' + extra : ''}`); };
const sh = c => execSync(c, { encoding: 'utf8', maxBuffer: 1e8 });
const huella = f => {
  sh(`rm -f ${f}-p*.png; pdftoppm -r 110 -png ${f}.pdf ${f}-p`);
  const im = fs.readdirSync('out').filter(x => ('out/' + x).startsWith(f + '-p') && x.endsWith('.png')).sort().map(x => crypto.createHash('md5').update(fs.readFileSync('out/' + x)).digest('hex'));
  return { img: im.join(), n: im.length, txt: sh(`pdftotext -raw ${f}.pdf -`) };
};
async function pdfs(page, tag) {
  await page.waitForTimeout(700);
  const dl = page.waitForEvent('download', { timeout: 120000 });
  await page.evaluate(() => saveCVAs('pdf'));
  await (await dl).saveAs(`out/${tag}-direct.pdf`); await page.waitForTimeout(700);
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint'))); await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: `out/${tag}-native.pdf`, printBackground: true, preferCSSPageSize: true });
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint'))); await page.emulateMedia({ media: null });
  return { d: huella(`out/${tag}-direct`), n: huella(`out/${tag}-native`) };
}
// Todo lo que guarda el navegador para el sitio: localStorage, sessionStorage, IndexedDB, caché, cookies, historial y nombre de la ventana
const volcado = page => page.evaluate(async () => {
  const o = [JSON.stringify(localStorage), JSON.stringify(sessionStorage), document.cookie, JSON.stringify(history.state), location.href, window.name];
  for (const d of (await indexedDB.databases())) await new Promise(r => {
    const q = indexedDB.open(d.name); q.onsuccess = () => {
      const db = q.result, st = [...db.objectStoreNames]; if (!st.length) { db.close(); return r(); } const t = db.transaction(st); st.forEach(s => {
        const c = t.objectStore(s).openCursor(); c.onsuccess = () => { const x = c.result; if (x) { o.push('idb ' + s + ' ' + x.key + ' ' + Object.prototype.toString.call(x.value) + ' ' + (x.value && x.value.name) + ' ' + JSON.stringify(x.value)); x.continue(); } };
      }); t.oncomplete = () => { db.close(); r(); };
    };
  });
  if (window.caches) for (const k of await caches.keys()) o.push('cache ' + k + (await (await caches.open(k)).keys()).map(r => r.url).join());
  return o.join('\n');
});
const limpio = async (page, t) => { const v = (await volcado(page)).toLowerCase(), h = AGUJAS.filter(a => v.includes(a)); if (v.includes('data:image/jpeg')) h.push('foto'); ok(!h.length, `${t}: sin datos personales guardados`, h.join(', ')); return v; };
const foto = 'data:image/jpeg;base64,' + fs.readFileSync('photo.jpg').toString('base64');

for (const acceso of ['selector', 'archivo']) for (const lay of ['2-col', '1-col', 'ats']) {
  const id = `${lay}-${acceso}`; if (solo && !id.includes(solo)) continue;
  opts.base = 'https://cvapp.test/';
  // «archivo»: el selector del navegador se reemplaza por un archivo del disco privado del sitio (Chrome sin ventana no muestra selectores)
  opts.init = acceso === 'archivo'
    ? () => { const h = async c => (await navigator.storage.getDirectory()).getFileHandle('CVAPP-mis-datos.json', { create: c }); window.showSaveFilePicker = () => h(true); window.showOpenFilePicker = async () => [await h(false)]; const P = FileSystemFileHandle.prototype; P.requestPermission = async () => { window._pidio = 1; return 'granted'; }; P.queryPermission = async () => 'prompt'; }
    : () => { delete window.showSaveFilePicker; delete window.showOpenFilePicker; };
  const { browser, page } = await open(); page.on('dialog', d => d.accept());
  await page.evaluate(([YO, foto, lay]) => {
    cvState.fullName = YO.fullName; cvState.photoUrl = foto;
    cvState.contactItems = YO.contactItems.map(([type, value], i) => ({ id: 'c' + i, type, value, icon: [true, 'bullet', 'none'][i % 3] }));
    cvState.references = YO.references.map(([name, title, contact], i) => ({ id: 'r' + i, name, title, contact }));
    cvState.sectionTitles = { skillsHard: 'Herramientas', experience: 'Trayectoria' }; cvState.sectionIcons = { languages: 'bullet' };
    cvState.expSpacing = { exp2: 26 }; cvState.sectionSpacing = { education: 30 }; cvState.jobTitle = 'Analista Funcional | Product Owner';
    cvState.languages.push({ name: 'Italiano', level: 'Básico' }); cvState.experience[0].description += '<br><b>Logro</b>: 5 &lt; 7 &amp; más';
    setLayout(lay); setFontFamily("'Roboto', sans-serif"); setPalette('emerald'); updateFontSize(11); updateSectionGap(15); moveSection('courses', -1); syncEditorUI(); renderCV();
  }, [YO, foto, lay]);
  // renglones escritos a mano en el Perfil y en una experiencia, con uno en blanco
  for (const sel of ['[onblur*="profileSummary"]', '[onblur*="description"]']) {
    await page.locator('#cv-root ' + sel).first().click(); await page.keyboard.press('Control+End');
    for (const t of ['', 'Segundo párrafo.', 'Tercero.']) { await page.keyboard.press('Enter'); await page.waitForTimeout(80); if (t) await page.keyboard.type(t); }
    await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(60);
  }
  const antes = await pdfs(page, `ver-${id}-antes`);
  await limpio(page, `${id} · al exportar`);
  // guardar la versión y el archivo de datos, con los botones
  await page.click('#btn-ver-new'); await page.fill('#name-input', 'Analista, bancos'); await page.click('#name-modal button:not([type=button])');
  await page.waitForFunction(() => verActive); const dl = acceso === 'selector' ? page.waitForEvent('download') : null;
  await page.click('#btn-pers-save'); if (dl) await (await dl).saveAs('out/ver-datos.json');
  await page.waitForFunction(() => !persDirty());
  const mismo = await pdfs(page, `ver-${id}-guardada`);
  ok(mismo.d.img === antes.d.img && mismo.n.img === antes.n.img, `${id} · guardar la versión no cambia el PDF`);
  const v = await limpio(page, `${id} · versión guardada`); ok(v.includes('analista, bancos') && v.includes('segundo párrafo'), `${id} · la versión quedó guardada`);
  // cerrar y volver a entrar
  await page.evaluate(() => sessionStorage.clear()); await page.reload(); await page.waitForTimeout(1200);
  ok(await page.isVisible('#ver-modal'), `${id} · al entrar pregunta cuál abrir`);
  await page.click('#ver-list button:has-text("Abrir")'); await page.waitForTimeout(500);
  const s1 = await page.evaluate(() => ({ n: cvState.fullName, c: cvState.contactItems.map(c => c.value), bar: !document.getElementById('pers-bar').classList.contains('hidden'), dirty: verDirty(), t: document.getElementById('pers-bar-txt').textContent }));
  ok(s1.n === '[Nombre y apellido]' && s1.c.every(x => /^\[.+\]$/.test(x)) && s1.bar && !s1.dirty, `${id} · sin los datos, van entre corchetes y avisa`, JSON.stringify(s1));
  await page.evaluate(() => { window._r = null; saveCVAs('pdf').then(() => { window._r = 1; }); }); await page.waitForTimeout(200);
  ok(await page.isVisible('#gate-modal'), `${id} · avisa antes de exportar`); await page.click('#gate-modal button:has-text("Cancelar")'); await page.waitForTimeout(200);
  ok(await page.evaluate(() => window._r === 1 && !_saving), `${id} · cancelar no exporta`);
  // cargar los datos con el botón del aviso
  if (acceso === 'selector') { const fc = page.waitForEvent('filechooser'); await page.click('#pers-bar button'); await (await fc).setFiles('out/ver-datos.json'); } else await page.click('#pers-bar button');
  await page.waitForFunction(() => persFromFile); await page.waitForTimeout(400);
  if (acceso === 'archivo') ok(await page.evaluate(() => window._pidio === 1), `${id} · releyó el mismo archivo con un toque`);
  const s2 = await page.evaluate(() => ({ bar: document.getElementById('pers-bar').classList.contains('hidden'), dirty: verDirty(), pd: persDirty(), undo: hist.cv.past.length }));
  ok(s2.bar && !s2.dirty && !s2.pd && !s2.undo, `${id} · datos cargados, sin cambios pendientes`, JSON.stringify(s2));
  const desp = await pdfs(page, `ver-${id}-despues`);
  ok(desp.d.img === antes.d.img && desp.d.txt === antes.d.txt, `${id} · Guardar CV → PDF idéntico (${antes.d.n} hojas)`);
  ok(desp.n.img === antes.n.img && desp.n.txt === antes.n.txt, `${id} · Imprimir / PDF idéntico (${antes.n.n} hojas)`);
  await limpio(page, `${id} · al final`);
  await browser.close();
}
console.log(mal ? `REVISAR: ${mal}` : 'OK');
