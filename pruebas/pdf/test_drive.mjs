// Sincronización con Google Drive (v0.24.5) entre una PC y un celular, con Google simulado (drive_simulado.mjs):
// ida y vuelta, choques, borrados, sin internet, permiso vencido, otra cuenta, tope de 10, y que en el navegador no quede ningún dato personal.
import { equipo, G, archivos, fin, SCOPE } from './drive_simulado.mjs';
import fs from 'fs';
let mal = 0; const solo = process.argv[2] || '';
const ok = (c, t, extra) => { if (!c) mal++; console.log(`${c ? 'ok ' : 'MAL'} ${t}${!c && extra !== undefined ? ': ' + JSON.stringify(extra) : ''}`); };
// Datos personales inventados: ninguno de estos textos puede aparecer en el almacenamiento del navegador
const YO = {
  fullName: 'Ing. Ana Clara Ejemplo Prueba',
  contactItems: [['phone', '+54 9 11 4321-8765'], ['email', 'ana.ejemplo@correo.test'], ['email', 'ana.laboral@correo.test'], ['location', 'Villa Inventada, Buenos Aires'], ['cuil', 'CUIL: 27-31234567-9']],
  references: [['Lic. Bruno Referente', 'Gerente en Empresa Uno', 'bruno.ref@empresa.test']],
};
const AGUJAS = ['ana clara', 'ejemplo prueba', '4321-8765', '43218765', 'ana.ejemplo', 'ana.laboral', 'villa inventada', '31234567', 'bruno', 'referente', 'gerente en empresa', 'ana@correo', 'otra@correo', 'secreto-', '7777-1234', '77771234', '6666-0000'];
const volcado = e => e.E(async () => {
  const o = [JSON.stringify(localStorage), JSON.stringify(sessionStorage), document.cookie, JSON.stringify(history.state), location.href, window.name];
  for (const d of (await indexedDB.databases())) await new Promise(r => { const q = indexedDB.open(d.name); q.onsuccess = () => { const db = q.result, st = [...db.objectStoreNames]; if (!st.length) { db.close(); return r(); } const t = db.transaction(st); st.forEach(s => { const c = t.objectStore(s).openCursor(); c.onsuccess = () => { const x = c.result; if (x) { o.push('idb ' + JSON.stringify(x.key) + JSON.stringify(x.value)); x.continue(); } }; }); t.oncomplete = () => { db.close(); r(); }; }; });
  if (window.caches) for (const k of await caches.keys()) o.push('cache ' + k + (await (await caches.open(k)).keys()).map(r => r.url).join());
  return o.join('\n');
});
const limpio = async (e, t) => { const v = (await volcado(e)).toLowerCase(), h = AGUJAS.filter(a => v.includes(a)); if (v.includes('data:image/jpeg')) h.push('foto'); ok(!h.length, `${t}: en el navegador no queda ningún dato personal`, h); };
const foto = 'data:image/jpeg;base64,' + fs.readFileSync('photo.jpg').toString('base64');
const poner = (e, f = foto) => e.E(([YO, foto]) => { cvState.fullName = YO.fullName; cvState.photoUrl = foto; cvState.contactItems = YO.contactItems.map(([type, value], i) => ({ id: 'c' + i, type, value, icon: [true, 'bullet', 'none'][i % 3] })); cvState.references = YO.references.map(([name, title, contact], i) => ({ id: 'r' + i, name, title, contact })); cvState.jobTitle = 'Analista Funcional | Product Owner'; cvState.sectionTitles = { skillsHard: 'Herramientas' }; renderCV(); }, [YO, f]);
const conectar = async e => { const b = (await e.vis('#ver-modal')) ? '#ver-drv-btn' : '#btn-drv'; if (e.que === 'cel') await e.page.tap(b); else await e.page.click(b); await e.T(250); await e.quieto(); };
const guardar = async e => { await e.page.click('#btn-ver-save'); await e.T(250); await e.quieto(); };
const vivas = m => archivos(m).filter(f => /^cvapp-v~/.test(f.name) && !/~x\.json$/.test(f.name));
const datos = m => archivos(m).filter(f => /^cvapp-d~/.test(f.name));
const ultima = () => G.ventanas[G.ventanas.length - 1];
const limpiar = () => { G.drive = {}; G.cuenta = { pc: 'ana@correo.test', cel: 'ana@correo.test' }; G.permiso = { pc: 'si', cel: 'si' }; G.falla = null; G.esconder.clear(); G.pedidos.length = 0; G.ventanas.length = 0; G.lento = 0; };
// lo guardado en los dos equipos y en Drive es lo mismo
const iguales = async t => {
  await cel.volver(); await pc.volver(); await cel.volver();
  const f = e => e.E(() => JSON.stringify([verRead().items.map(v => ordKeys({ id: v.id, n: v.name, c: v.content, f: v.config })).sort((a, b) => (a.id < b.id ? -1 : 1)), persCore()]));
  const [a, b] = [await f(pc), await f(cel)], d = vivas().map(x => x.json.id + x.json.name).sort().join();
  ok(a === b && d === await pc.E(() => verRead().items.map(v => v.id + v.name).sort().join()), `PC, celular y Drive quedan iguales ${t}`, a === b ? d : 'distintos');
};
const casos = [];
const caso = (id, f) => casos.push([id, f]);
let pc, cel;

caso('ida-y-vuelta', async () => {
  pc = await equipo('pc'); await poner(pc);
  await pc.nueva('Analista'); ok(/Google Drive/.test(await pc.aviso()), 'sin Drive, al guardar ofrece el archivo o Drive');
  await pc.E(() => { cvState.profileSummary = 'Perfil de líder.'; setLayout('ats'); renderCV(); }); await pc.nueva('Líder');
  ok(!G.pedidos.length && await pc.E(() => localStorage.getItem('cvDrive') === null), 'hasta que se toca Conectar no se manda nada a Google');
  await conectar(pc);
  const p = await pc.E(() => window._gis[0]);
  ok(p.scope === SCOPE && p.igs === false && p.prompt === '' && !p.hint, 'pide solo la carpeta oculta, sin sumar otros permisos', p);
  ok(vivas().length === 2 && datos().length === 1 && /2 versiones y tus datos personales/.test(await pc.toast()), 'PC: un toque sube 2 versiones y los datos', [archivos().map(f => f.name), await pc.toast()]);
  ok(vivas().every(f => !AGUJAS.some(a => f.body.toLowerCase().includes(a))) && datos()[0].json.fullName === YO.fullName, 'en Drive, los datos personales van en su propio archivo y no en las versiones');
  ok(!G.pedidos.some(x => AGUJAS.some(a => decodeURIComponent(x.u).toLowerCase().includes(a))), 'ninguna dirección pedida a Google lleva datos personales');
  await limpio(pc, 'PC conectada');
  await pc.abrir('Analista'); const a = await pc.st();

  cel = await equipo('cel');
  await conectar(cel); ok(await cel.vis('#ver-modal') && (await cel.st()).vers.join() === 'Analista,Líder', 'celular: con un toque aparecen las versiones', await cel.st());
  await cel.page.tap('#ver-list > div:has-text("Analista") button:has-text("Abrir")'); await cel.T(300);
  ok(!(await cel.vis('#reset-modal')), 'abrir no pregunta nada de más');
  let s = await cel.st(); ok(s.n === a.n && s.c.join() === a.c.join() && s.perfil === a.perfil && s.tit === a.tit && s.foto === a.foto && !s.dirty && !s.bar && !s.pers, 'la versión se ve igual que en la PC, con los datos personales', s);
  ok(await cel.E(() => cvState.contactItems.map(c => normIcon(c.icon)).join()) === await pc.E(() => cvState.contactItems.map(c => normIcon(c.icon)).join()) && await cel.E(() => cvState.sectionTitles.skillsHard) === 'Herramientas', 'también íconos y títulos');
  ok(await cel.E(() => Math.abs(document.getElementById('preview-container').getBoundingClientRect().top) < 5) && !(await cel.vis('#ver-bar')), 'en el celular, al abrir se va directo al CV');
  await limpio(cel, 'celular conectado');
  // se edita en el celular: un texto de la versión y un dato personal
  await cel.escribir('[onblur*="profileSummary"]', ' Editado en el celular.'); await cel.escribir('[data-ct="phone"]', '11 7777-1234', true);
  s = await cel.st(); ok(s.dirty && s.pers && !(await cel.E(() => document.getElementById('btn-ver-save').disabled)), 'marca los cambios sin guardar', s);
  const antes = G.pedidos.length; await guardar(cel);
  ok(/«Analista» guardada y subida a tu Drive/.test(await cel.toast()) && !(await cel.st()).pend && !(await cel.st()).pers, 'Guardar en el celular lo sube', await cel.toast());
  ok(G.pedidos.slice(antes).filter(x => x.m === 'PATCH').length === 2 && vivas().length === 2 && G.ventanas.filter(v => v.dev === 'cel').length === 1, 'sube solo lo que cambió, sin volver a pedir permiso', G.pedidos.slice(antes).map(x => x.m + x.u));
  await limpio(cel, 'celular después de editar');
  // vuelve a la PC, que tenía la misma versión abierta
  await pc.volver(); s = await pc.st();
  ok(/Editado en el celular\.$/.test(s.perfil) && s.c[0] === 'phone=11 7777-1234' && !s.dirty && !s.pers && s.act === 'Analista', 'PC: al volver a la pestaña se actualiza sola', s);
  ok(/Llegó lo que guardaste en otro equipo: 1 versión y tus datos personales/.test(await pc.toast()), 'y lo avisa', await pc.toast());
  await pc.abrir('Líder'); ok((await pc.st()).c[0] === 'phone=11 7777-1234', 'el dato corregido vale para la otra versión');
  await limpio(pc, 'PC después de recibir');
  // solo un dato personal, sin tocar la versión
  await pc.escribir('.ats-line, [data-ct="phone"]', '11 6666-0000', true).catch(() => {}); s = await pc.st();
  if (!/6666/.test(s.c[0])) { await pc.E(() => { cvState.contactItems[0].value = '11 6666-0000'; renderCV(); }); await pc.T(200); s = await pc.st(); }
  ok(!s.dirty && s.pers && /datos personales sin guardar/.test(await pc.page.textContent('#ver-current')), 'cambiar solo un dato personal habilita Guardar', [s, await pc.page.textContent('#ver-current')]);
  const v0 = vivas().map(f => f.cambios).join(); await guardar(pc);
  ok(/datos personales quedaron guardados en tu Drive/.test(await pc.toast()) && vivas().map(f => f.cambios).join() === v0 && datos()[0].json.contacts.some(c => c.value === '11 6666-0000'), 'sube los datos y no toca las versiones', await pc.toast());
  await cel.volver(); ok((await cel.st()).c[0] === 'phone=11 6666-0000', 'y llega al celular');
  const q = G.pedidos.length; await cel.volver(); ok(G.pedidos.length - q === 1 && !(await cel.st()).pend, 'sin novedades, volver a la pestaña hace un solo pedido', G.pedidos.slice(q));
});

caso('guardar-sin-salir', async () => {
  // escribir y tocar «Guardar» sin salir antes del campo: alcanza con un toque, en el panel y en la barra del celular
  for (const [e, b] of [[cel, '#ver-bar button'], [cel, '#btn-ver-save'], [pc, '#btn-ver-save']]) {
    await e.volver(); await e.abrir('Analista'); await e.quieto(); const t = ' Directo' + Date.now().toString(36);
    const l = e.page.locator('#cv-root [onblur*="profileSummary"]').first(); await l.scrollIntoViewIfNeeded(); await l.click(); await e.page.keyboard.press('Control+End'); await e.page.keyboard.type(t);
    const bar = await e.vis('#ver-bar'); if (b === '#ver-bar button') await e.page.screenshot({ path: 'out/drv-cel-barra.png' });
    if (e.que === 'cel') await e.page.tap(b); else await e.page.click(b); await e.T(300); await e.quieto(); const s = await e.st();
    ok(s.perfil.endsWith(t) && !s.dirty && !s.pend && vivas().some(f => f.body.includes(t)) && bar === (e.que === 'cel') && !(await e.vis('#ver-bar')), `${e.que} ${b}: un solo toque guarda lo que se estaba escribiendo`, [s, bar]);
  }
  await cel.volver(); await pc.volver();
});

caso('otra-sesion', async () => {
  // cerrar y volver a entrar: Google no queda recordado; «Abrir» conecta con el mismo toque
  await pc.recargar(); ok(await pc.vis('#ver-modal') && /Falta conectar en esta sesión/.test(await pc.page.textContent('#ver-drv-txt')) && !(await pc.E(() => cvPers.fullName)), 'PC al volver a entrar: pide conectar y no hay datos en memoria');
  await cel.escribir('[onblur*="profileSummary"]', ' Otra vez.'); await guardar(cel);
  const v = G.ventanas.length; await pc.abrir('Analista'); await pc.T(300); await pc.quieto(); let s = await pc.st();
  ok(G.ventanas.length === v + 1 && !ultima().hint && /Otra vez\.$/.test(s.perfil) && s.n === YO.fullName && !s.dirty, '«Abrir» conecta, trae lo último y completa los datos', s);
  // la del pin se abre sola, sin ventana de Google; el aviso amarillo trae los datos
  await pc.E(id => verPin(verActive.id)); await pc.recargar(); s = await pc.st();
  ok(s.act === 'Analista' && s.n === '[Nombre y apellido]' && G.ventanas.length === v + 1 && !s.txt.includes('bloqueó'), 'la versión del pin se abre sola y no intenta abrir ventanas', s);
  ok((await pc.page.textContent('#pers-bar-btn')) === 'Traer de mi Drive', 'el aviso ofrece traer los datos de Drive');
  await pc.page.click('#pers-bar-btn'); await pc.T(300); await pc.quieto(); s = await pc.st(); ok(s.n === YO.fullName && !s.bar && !s.dirty, 'con un toque quedan completos', s);
  // exportar sin los datos: la pregunta también los trae de Drive
  await pc.recargar(); const dl = pc.page.waitForEvent('download', { timeout: 60000 }); await pc.E(() => { saveCVAs('pdf'); }); await pc.T(200);
  await pc.page.click('#gate-load'); await (await dl).saveAs('out/drv-pc.pdf'); ok((await pc.st()).n === YO.fullName, 'al exportar sin los datos, los trae y sigue');
  await pc.E(() => verPin(verActive.id)); await limpio(pc, 'PC después de exportar');
  const d2 = cel.page.waitForEvent('download', { timeout: 60000 }); await cel.E(() => { saveCVAs('pdf'); }); await (await d2).saveAs('out/drv-cel.pdf');
  const { execSync } = await import('child_process'); const tx = f => execSync(`pdftotext -raw out/${f}.pdf -`, { encoding: 'utf8' });
  ok(tx('drv-pc') === tx('drv-cel') && tx('drv-pc').includes('Ana Clara'), 'el PDF del celular tiene el mismo texto que el de la PC');
});

caso('choque', async () => {
  // la misma versión cambiada en los dos equipos
  await cel.volver(); await pc.volver(); await pc.abrir('Analista'); await cel.abrir('Analista'); await pc.quieto(); await cel.quieto();
  await cel.escribir('[onblur*="jobTitle"]', 'Titular del celular', true); await guardar(cel);
  await pc.escribir('[onblur*="jobTitle"]', 'Titular de la PC', true); await guardar(pc);
  let s = await pc.st(); ok(s.vers.join() === 'Analista,Analista (PC),Líder' && s.act === 'Analista (PC)' && s.tit === 'Titular de la PC' && !s.dirty && !s.pend, 'PC: quedan las dos y se sigue en la propia', s);
  ok(/quedaron las dos/.test(await pc.aviso()), 'lo explica', await pc.aviso());
  await pc.page.screenshot({ path: 'out/drv-choque.png' });
  await pc.page.click('text=Comparar >> nth=-1'); await pc.T(200);
  ok(await pc.vis('#cmp-modal') && /Titular del celular/.test((await pc.page.textContent('[data-sec-cmp=jobTitle]')).replace(/\s+/g, ' ')) && /Titular de la PC/.test((await pc.page.textContent('[data-sec-cmp=jobTitle]')).replace(/\s+/g, ' ')), 'Comparar abre esas dos');
  await pc.E(() => { uiClose('cmp-modal'); uiClose('ver-modal'); });
  await cel.volver(); s = await cel.st(); ok(s.vers.join() === 'Analista,Analista (PC),Líder' && s.tit === 'Titular del celular' && !s.dirty, 'el celular recibe la otra y no pierde la suya', s);
  // llega un cambio mientras se edita acá, sin guardar
  await cel.escribir('[onblur*="jobTitle"]', 'Celular 2', true); await guardar(cel); await pc.abrir('Analista'); await pc.quieto();
  await pc.E(() => { drvLast = Date.now(); }); await cel.escribir('[onblur*="jobTitle"]', 'Celular 3', true); await guardar(cel);
  await pc.escribir('[onblur*="profileSummary"]', ' Sin guardar en la PC.'); await pc.volver(); s = await pc.st();
  ok(s.dirty && /Sin guardar en la PC/.test(s.perfil) && /mientras la editabas/.test(await pc.aviso()), 'con cambios sin guardar no se pisa la pantalla: avisa', [s, await pc.aviso()]);
  await pc.E(() => hideDlPanel()); await pc.volver(); ok(!(await pc.aviso()), 'el aviso no se repite');
  await guardar(pc); s = await pc.st(); ok(s.vers.length === 4 && s.act === 'Analista (PC) (2)' && !s.dirty && await pc.E(() => verRead().items.find(v => v.name === 'Analista').content.jobTitle === 'Celular 3'), 'al guardar quedan las dos', s);
  // el mismo cambio en los dos lados no es un choque
  await cel.volver(); await pc.abrir('Líder'); await cel.abrir('Líder'); await pc.quieto(); await cel.quieto();
  for (const e of [cel, pc]) { await e.E(() => { cvState.jobTitle = 'Igual'; renderCV(); }); await e.T(150); await guardar(e); }
  s = await pc.st(); ok(s.vers.length === 4 && s.act === 'Líder' && !s.pend, 'el mismo cambio en los dos equipos no duplica', s);
  // el mismo dato personal corregido distinto en cada uno
  await cel.volver(); await pc.volver();
  const tel = (e, v) => e.E(v => { cvState.contactItems[0].value = v; renderCV(); }, v);
  await tel(cel, '11 1111-1111'); await cel.T(150); await guardar(cel); await tel(pc, '11 2222-2222'); await pc.T(150);
  await pc.volver(); ok(!(await pc.vis('#reset-modal')) && (await pc.st()).c[0] === 'phone=11 2222-2222', 'en segundo plano no pregunta ni pisa el dato');
  await pc.page.click('#btn-ver-save'); const t = await pc.conf(false); await pc.quieto();
  ok(/Teléfono.*acá «11 2222-2222», en tu Drive «11 1111-1111»/.test(t) && (await pc.st()).c[0] === 'phone=11 1111-1111' && !(await pc.st()).pers, 'al guardar pregunta cuál vale; No = el de Drive', t);
  await tel(cel, '11 3333-3333'); await cel.T(150); await guardar(cel); await tel(pc, '11 4444-4444'); await pc.T(150); await pc.page.click('#btn-ver-save'); await pc.conf(true); await pc.quieto();
  ok(datos()[0].json.contacts.some(c => c.value === '11 4444-4444') && !datos()[0].body.includes('3333-3333'), 'Sí = el de acá'); await iguales('después de los choques');
});

caso('borrar', async () => {
  await cel.volver(); await pc.volver();
  const borrar = async (e, n) => { await e.E(() => verOpenList()); await e.page.click(`#ver-list > div:has(div:text-is("${n}")) button[aria-label="Borrar"]`); const t = await e.conf(true); await e.T(1500); await e.quieto(); await e.E(() => uiClose('ver-modal')); return t; };
  const t = await borrar(cel, 'Analista (PC) (2)'); ok(/También se borra de tu Drive y de tus otros equipos/.test(t) && archivos().filter(f => /~x\.json$/.test(f.name)).length === 1, 'borrar avisa y deja la marca en Drive', t);
  await pc.volver(); let s = await pc.st(); ok(!s.vers.includes('Analista (PC) (2)') && s.vers.length === 3, 'se borra en la PC', s); ok(/se borró porque la borraste en otro equipo/.test(await pc.toast()), 'y lo avisa', await pc.toast());
  // borrar la que está abierta en el otro
  await pc.abrir('Analista (PC)'); await pc.quieto(); await borrar(cel, 'Analista (PC)'); await pc.volver(); s = await pc.st();
  ok(!s.act && s.tit === 'Titular de la PC' && s.vers.join() === 'Analista,Líder' && /era la que tenías abierta/.test(await pc.toast()), 'si estaba abierta, queda en pantalla sin guardar', [s, await pc.toast()]);
  // borrada en un lado y cambiada en el otro: se conserva
  await pc.E(() => { cvState.jobTitle = INITIAL.jobTitle; hist.cv.past = []; hist.ed.past = []; }); await pc.abrir('Analista'); await pc.quieto(); await cel.volver();
  await pc.escribir('[onblur*="jobTitle"]', 'Cambio posterior', true); await guardar(pc);
  await cel.E(() => { drvTok.exp = 0; }); await borrar(cel, 'Analista'); ok(/Falta subir 1 cambio/.test((await cel.st()).txt), 'sin conexión con Google, el borrado queda pendiente', await cel.st());
  await conectar(cel); s = await cel.st(); ok(s.vers.join() === 'Analista,Líder' && /se había cambiado en otro equipo después de borrarla acá/.test(await cel.toast()), 'borrada acá y cambiada allá: se conserva', [s, await cel.toast()]);
  // traer un respaldo de una versión borrada la vuelve a subir
  const bak = await cel.E(() => JSON.stringify({ app: 'editor-cv-argentina', type: 'cv-versiones', version: 1, items: verRead().items })); await borrar(cel, 'Líder'); await pc.volver(); ok((await pc.st()).vers.join() === 'Analista', 'Líder borrada en los dos');
  fs.writeFileSync('out/drv-respaldo.json', bak); await cel.page.setInputFiles('#import-ver-file', 'out/drv-respaldo.json'); await cel.conf(true); await cel.T(1500); await cel.quieto(); await pc.volver();
  ok((await pc.st()).vers.join() === 'Analista,Líder', 'y vuelve en los dos al traer el respaldo', await pc.st());
  // cambiar el nombre y copiar una parte también viajan
  await cel.E(() => verOpenList()); await cel.page.click('#ver-list > div:has-text("Líder") button[aria-label="Cambiar el nombre"]'); await cel.page.fill('#name-input', 'Jefatura'); await cel.page.keyboard.press('Enter'); await cel.T(1500); await cel.quieto();
  await cel.E(() => { const v = verRead().items, a = v.find(x => x.name === 'Analista').id, b = v.find(x => x.name === 'Jefatura').id; cmpOpen(a, b); }); await cel.page.click('[data-sec-cmp=profile] button >> nth=0'); await cel.page.click('#copy-ok'); await cel.T(1600); await cel.quieto(); await cel.E(() => { uiClose('cmp-modal'); uiClose('ver-modal'); });
  await pc.volver(); s = await pc.E(() => verRead().items.map(v => [v.name, v.content.profileSummary])); ok(s.some(x => x[0] === 'Jefatura') && s[0][1] === s[1][1], 'renombrar y copiar una parte llegan a la PC', s);
  await iguales('después de borrar y copiar'); await limpio(pc, 'PC después de borrar y copiar'); await limpio(cel, 'celular después de borrar y copiar');
});

caso('sin-internet', async () => {
  await pc.volver(); await cel.volver(); await cel.abrir('Analista'); await cel.quieto(); await cel.ctx.setOffline(true); await cel.T(100);
  ok(/Sin internet/.test((await cel.st()).txt), 'avisa que no hay internet');
  await cel.escribir('[onblur*="profileSummary"]', ' En el subte.'); await cel.E(() => { cvState.contactItems[1].value = 'subte@correo.test'; renderCV(); }); await cel.T(150); await guardar(cel); let s = await cel.st();
  ok(!s.dirty && s.pend === 1 && s.pers && /quedó guardada en este equipo\. Sin internet: se sube a tu Drive cuando vuelva la conexión\. No cierres esta pestaña/.test(await cel.toast()), 'guarda acá, y avisa que los datos personales esperan en la pestaña', [s, await cel.toast()]);
  await cel.E(() => verOpenList()); ok(/falta subirla a tu Drive/.test(await cel.page.textContent('#ver-list > div:has-text("Analista")')), 'la lista marca la que falta subir'); await cel.E(() => uiClose('ver-modal'));
  await limpio(cel, 'celular sin internet'); ok(!(await volcado(cel)).includes('subte@'), 'el dato cambiado sin internet tampoco queda en el navegador');
  await cel.ctx.setOffline(false); await cel.T(500); await cel.quieto(); s = await cel.st(); ok(!s.pend && !s.pers && datos()[0].body.includes('subte@correo.test'), 'al volver internet sube solo', s);
  await pc.volver(); s = await pc.st(); ok(/En el subte\.$/.test(s.perfil) && s.c[1] === 'email=subte@correo.test', 'y llega a la PC', s);
  // Drive falla a mitad de camino: no se pierde nada y se reintenta
  let k = 0; G.falla = r => (r.method === 'PATCH' && k++ < 1 ? [503, 'backendError', 'x'] : null); await pc.escribir('[onblur*="profileSummary"]', ' Reintento.'); await guardar(pc); ok(!(await pc.st()).pend && k === 2, 'un error pasajero de Google se reintenta solo', k);
  G.falla = r => (r.method === 'PATCH' ? [403, 'storageQuotaExceeded', 'lleno'] : null); await pc.escribir('[onblur*="profileSummary"]', ' Lleno.'); await guardar(pc); s = await pc.st(); ok(s.pend === 1 && !s.dirty && /no tiene espacio libre/.test(await pc.toast()) && /no tiene espacio/.test(s.txt), 'Drive lleno: queda guardada acá y lo explica', [s, await pc.toast()]);
  G.falla = null; await conectar(pc); ok(!(await pc.st()).pend && !/espacio/.test((await pc.st()).txt), 'después se sube', await pc.st()); await iguales('después de quedarse sin internet');
});

caso('permiso', async () => {
  // el permiso dura una hora: vencido, «Guardar» lo renueva con la misma cuenta
  await cel.volver(); await pc.E(() => { drvTok.exp = Date.now(); }); await pc.volver(); ok(/venció/.test((await pc.st()).txt), 'permiso vencido: lo dice', await pc.st());
  let v = G.ventanas.length; await pc.escribir('[onblur*="profileSummary"]', ' Renovado.'); await guardar(pc);
  ok(G.ventanas.length === v + 1 && ultima().hint === 'ana@correo.test' && !(await pc.st()).pend, '«Guardar» lo renueva con la misma cuenta, sin elegir de nuevo', ultima());
  // Google lo corta antes de tiempo
  Object.values(G.tokens).forEach(t => { t.vencido = true; }); await pc.volver(); ok(/^La conexión con Google venció \(dura 1 hora\)\.$/.test((await pc.st()).txt), 'permiso cortado por Google: lo dice', await pc.st()); await conectar(pc); ok(/Conectado/.test((await pc.st()).txt), 'y se vuelve a conectar');
  await pc.volver(); await conectar(cel); ok(/venció: hay que volver a conectar/.test(await cel.toast()), 'si lo cortó Google, el botón lo explica', await cel.toast()); await conectar(cel); await cel.E(() => { drvTok.exp = 0; });
  // cerrar la ventana de Google
  G.permiso.cel = 'cierra'; await cel.escribir('[onblur*="profileSummary"]', ' Cerrada.'); await guardar(cel); let s = await cel.st();
  ok(s.pend === 1 && !s.dirty && /quedó guardada en este equipo.*Se cerró la ventana de Google/.test(await cel.toast()), 'si se cierra la ventana, queda guardada acá', [s, await cel.toast()]);
  v = G.ventanas.length; await cel.escribir('[onblur*="profileSummary"]', ' Otra.'); await guardar(cel); ok(G.ventanas.length === v && /Falta subir/.test(await cel.toast()), 'y no insiste con la ventana en cada Guardar', await cel.toast());
  v = G.ventanas.length; await cel.E(() => { cvState.contactItems[0].value = '11 9090-9090'; renderCV(); }); await cel.T(150); await cel.page.tap('#ver-bar button'); await cel.T(300); await cel.quieto(); ok(G.ventanas.length === v + 1, 'si solo faltan los datos personales, «Guardar» sí la vuelve a abrir', G.ventanas.length - v);
  G.permiso.cel = 'no'; await conectar(cel); ok(/No se dio el permiso/.test(await cel.toast()), 'permiso negado: lo dice', await cel.toast());
  G.permiso.cel = 'si'; await conectar(cel); ok(!(await cel.st()).pend && /Conectado/.test((await cel.st()).txt), 'con el botón se conecta y sube lo pendiente', await cel.st());
  // la ventana queda abierta atrás: la app sigue y se puede volver a tocar
  await pc.E(() => { drvTok.exp = 0; }); G.permiso.pc = 'espera'; await pc.page.click('#btn-drv'); await pc.T(300); ok(/Esperando la ventana/.test((await pc.st()).txt) && await pc.E(() => !document.getElementById('btn-drv').disabled), 'ventana sin contestar: se puede reabrir'); G.permiso.pc = 'si'; await conectar(pc); ok(/Conectado/.test((await pc.st()).txt), 'y conecta', await pc.st());
  await iguales('después de los permisos');
  ok(await pc.E(() => window._revoco) === 0 && await cel.E(() => window._revoco) === 0, 'nunca se revoca el permiso, que es común a las otras apps');
});

caso('otra-cuenta', async () => {
  const antes = JSON.stringify(archivos());
  G.cuenta.pc = 'otra@correo.test'; await pc.page.click('#drv-links button >> nth=0'); const t = await pc.conf(false); await pc.quieto();
  ok(ultima().prompt === 'select_account' && /otra@correo\.test no está lo que venías guardando/.test(t) && !archivos('otra@correo.test').length, 'otra cuenta: pregunta, y con No no sube nada', t);
  ok(/No se subió nada/.test((await pc.st()).txt), 'lo explica', await pc.st());
  await pc.page.click('#drv-links button >> nth=0'); await pc.conf(true); await pc.quieto(); ok(vivas('otra@correo.test').length === 2 && datos('otra@correo.test').length === 1 && JSON.stringify(archivos()) === antes && /otra@correo\.test/.test((await pc.st()).txt), 'con Sí, sube todo ahí y no toca la primera', await pc.st());
  await limpio(pc, 'PC con otra cuenta');
  // borrar de Drive
  await pc.page.click('#drv-links button >> nth=2'); const w = await pc.conf(true); await pc.quieto(); await pc.T(300);
  ok(/No se puede deshacer/.test(w) && !archivos('otra@correo.test').length && archivos().length > 0 && (await pc.st()).vers.length === 2 && await pc.E(() => localStorage.getItem('cvDrive') === null), 'borrar lo guardado en Drive: solo lo de esa cuenta; las versiones siguen acá', [w, await pc.st()]);
  // el equipo vuelve a la primera cuenta: une sin duplicar
  G.cuenta.pc = 'ana@correo.test'; await conectar(pc); let s = await pc.st(); ok(s.vers.length === 2 && !s.pend && vivas().length === 2, 'al volver a la primera cuenta no duplica', s);
  // dejar de usarlo
  await pc.page.click('#drv-links button >> nth=1'); await pc.conf(true); const n = G.pedidos.length; await pc.escribir('[onblur*="profileSummary"]', ' Solo acá.'); await pc.page.click('#btn-ver-save'); await pc.T(300);
  ok(G.pedidos.length === n && await pc.E(() => localStorage.getItem('cvDrive') === null) && (await pc.page.textContent('#btn-drv')).trim() === 'Conectar con Google Drive', 'dejar de usarlo: no manda nada más');
  // en el celular se nota si alguien borró todo desde otro equipo
  await conectar(cel);   G.drive = {}; await cel.volver(); s = await cel.st(); ok(/no está lo que venías guardando/.test(s.txt) && s.vers.length === 2 && !archivos().length, 'si se borró todo desde otro equipo, no borra lo de acá ni vuelve a subir solo', s);
  const m = G.pedidos.length; await cel.volver(); ok(G.pedidos.length === m, 'y no insiste en segundo plano'); await cel.page.tap('#btn-drv'); ok(/está lo que venías guardando/.test(await cel.conf(true)), 'al tocar el botón pregunta'); await cel.quieto(); ok(vivas().length === 2 && datos().length === 1 && !(await cel.st()).pend, 'con Sí, lo vuelve a subir', await cel.st());
});

caso('primera-vez', async () => {
  limpiar();
  // el acceso de Google tarda en cargar o no carga
  G.gis = 'lento'; let z = await equipo('cel'); await z.page.tap('#btn-drv'); await z.T(2600); await z.quieto(); ok(/Conectado/.test((await z.st()).txt), 'tocar antes de que cargue el acceso de Google: conecta igual, con ese toque', await z.st()); await z.browser.close();
  G.gis = 'roto'; z = await equipo('pc'); await conectar(z); ok(/No se pudo cargar el acceso de Google/.test(await z.toast()), 'si no carga (bloqueador de anuncios), lo dice', await z.toast()); G.gis = ''; await conectar(z); ok(/Conectado/.test((await z.st()).txt), 'y al volver a tocar conecta', await z.st()); await z.browser.close();
  const e = await equipo('cel'); await conectar(e); ok(/todavía no hay nada guardado: si guardaste desde otro equipo, fijate que sea la misma cuenta/.test(await e.toast()) && !archivos().length, 'cuenta sin nada: lo dice con el email', await e.toast()); await limpio(e, 'celular con Drive vacío');
  await e.browser.close();
  // una sola versión se abre sola
  const a = await equipo('pc'); await poner(a); await a.nueva('Única'); await conectar(a); const b = await equipo('cel'); await conectar(b); const s = await b.st(); ok(s.act === 'Única' && s.n === YO.fullName && !s.dirty, 'si hay una sola versión, un toque la deja abierta y completa', s);
  // solo datos, sin versiones: se ponen sobre el CV de ejemplo
  limpiar(); const c = await equipo('pc'); await poner(c); await conectar(c); ok(!vivas().length && datos().length === 1, 'sin versiones, sube solo los datos'); const d = await equipo('cel'); await conectar(d); const t = await d.st(); ok(t.n === YO.fullName && t.c.length === 5 && !t.act, 'y en el otro equipo quedan puestos para empezar', t);
  // versión con el dato repetido en el texto, aceptada al guardar con Drive: viaja sin volver a preguntar; aceptada antes de tener Drive: pregunta
  await c.E(() => { cvState.profileSummary = 'Escribime a ana.ejemplo@correo.test'; renderCV(); }); await c.page.click('#btn-ver-new'); await c.page.fill('#name-input', 'Con email'); await c.page.click('#name-modal button:not([type=button])'); const q = await c.conf(true); await c.quieto();
  ok(/de este equipo y de los otros que conectes/.test(q), 'el aviso al guardar incluye a los otros equipos', q); await d.volver(); ok((await d.st()).vers.join() === 'Con email', 'aceptada una vez, llega sin preguntar', await d.st());
  const f = vivas()[0]; const box = G.drive['ana@correo.test'].get(f.id); box.body = box.body.replace('"lk":1', '"lk":0'); box.name = box.name.replace(/~\w+\.json$/, '~otra1.json'); const g = await equipo('cel'); await g.page.tap('#btn-drv'); const h = await g.conf(false); await g.quieto();
  ok(/«Con email» \(Perfil: tu email\)/.test(h) && !(await g.st()).vers.length && !(await volcado(g)).includes('ana.ejemplo'), 'si no se había aceptado para otros equipos, pregunta antes de guardarla en el navegador', [h, await g.st()]);
  await conectar(g); ok(!(await g.vis('#reset-modal')), 'y no vuelve a preguntar en esa sesión');
  for (const x of [a, b, c, d, g]) await x.browser.close();
});

caso('archivo', async () => {
  limpiar();
  // el archivo de datos sigue sirviendo: de ahí pasan a Drive
  const a = await equipo('pc'); await poner(a); await a.nueva('Con archivo'); let dl = a.page.waitForEvent('download'); await a.page.click('#btn-pers-save'); await (await dl).saveAs('out/drv-datos.json');
  await a.recargar(); await conectar(a); ok(vivas().length === 1 && !datos().length && /Faltan tus datos personales/.test(await a.toast()), 'conectar sin haber cargado los datos: sube las versiones y dice qué falta', await a.toast());
  if (await a.vis('#ver-modal')) await a.E(() => uiClose('ver-modal'));
  let s = await a.st(); ok(s.act === 'Con archivo' && s.bar && (await a.page.textContent('#pers-bar-btn')) === 'Cargar mis datos' && /todavía no están/.test(await a.page.textContent('#pers-status')), 'el aviso ofrece el archivo, porque en Drive no están', [s, await a.page.textContent('#pers-status')]);
  let fc = a.page.waitForEvent('filechooser'); await a.page.click('#pers-bar-btn'); await (await fc).setFiles('out/drv-datos.json'); await a.T(900); await a.quieto(); s = await a.st();
  ok(datos().length === 1 && s.n === YO.fullName && !s.pers && !s.dirty && /Guardados en tu Drive/.test(await a.page.textContent('#pers-status')), 'al cargarlos del archivo, suben solos', [s, await a.page.textContent('#pers-status')]);
  // un archivo viejo sobre datos más nuevos: vale el archivo que se eligió, sin perder los datos agregados después
  await a.E(() => { cvState.contactItems[0].value = '11 7777-1234'; cvState.contactItems.push({ id: 'n', type: 'linkedin', value: 'linkedin.com/in/ana-nueva', icon: true }); renderCV(); }); await a.T(150); await guardar(a);
  fc = a.page.waitForEvent('filechooser'); await a.page.click('#btn-pers-load'); await (await fc).setFiles('out/drv-datos.json'); await a.T(900); await a.quieto(); s = await a.st();
  ok(s.c[0] === 'phone=+54 9 11 4321-8765' && s.c.includes('linkedin=linkedin.com/in/ana-nueva') && datos()[0].json.contacts.length === 6 && !s.pers, 'un archivo viejo no borra los datos nuevos', [s, datos()[0].json.contacts]);
  dl = a.page.waitForEvent('download'); await a.page.click('#btn-pers-save'); await (await dl).saveAs('out/drv-datos2.json'); ok(JSON.parse(fs.readFileSync('out/drv-datos2.json', 'utf8')).contacts.length === 6, '«Copia en un archivo» lleva todo');
  // cerrar la pestaña con datos personales sin subir: avisa
  await a.E(() => { cvState.contactItems[0].value = '11 1212-1212'; renderCV(); }); await a.T(150); const sale = () => a.E(() => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
  ok(await sale(), 'cerrar con datos personales sin subir: el navegador pregunta'); await guardar(a); ok(!(await sale()), 'ya subidos: no pregunta'); await a.browser.close();
});

caso('tope', async () => {
  limpiar();
  const a = await equipo('pc'), b = await equipo('cel'); await poner(a); for (let i = 1; i <= 8; i++) await a.nueva('PC ' + i); await conectar(a);
  await b.E(() => { cvState.jobTitle = 'x'; renderCV(); }); for (let i = 1; i <= 4; i++) await b.nueva('Cel ' + i); await conectar(b);
  let s = await b.st(); ok(s.vers.length === 10 && vivas().length === 12 && /2 versiones más quedaron solo en tu Drive/.test(s.txt), 'tope de 10: entran 10 y el resto queda en Drive', s);
  ok(await b.E(() => cvState.fullName) === YO.fullName, 'los datos personales llegan a la versión abierta en el celular');
  await a.volver(); s = await a.st(); ok(s.vers.length === 10 && !s.pend, 'en la PC también', s);
  // choque sin lugar: la de acá queda en Drive y no se pierde
  await a.abrir('PC 8'); await a.quieto(); const tiene = await b.E(() => verRead().items.map(v => v.name)); const comun = tiene.find(n => /^PC/.test(n)); await a.abrir(comun); await a.quieto(); await b.E(() => { hist.cv.past = []; }); await b.abrir(comun); await b.quieto();
  await a.E(() => { cvState.jobTitle = 'choque PC'; renderCV(); }); await a.T(150); await guardar(a); await b.E(() => { cvState.jobTitle = 'choque celular'; renderCV(); }); await b.T(150); await guardar(b); s = await b.st();
  ok(s.vers.length === 10 && !s.act && s.tit === 'choque celular' && vivas().some(f => f.json.content.jobTitle === 'choque celular' && f.json.name === comun + ' (celular)') && /solo en tu Drive/.test(await b.aviso()), 'choque sin lugar: la de acá queda en Drive y en pantalla', [s, await b.aviso(), vivas().map(f => f.json.name)]);
  // al borrar una entra la que esperaba
  await b.E(() => verOpenList()); await b.page.click('#ver-list > div:has-text("Cel 1") button[aria-label="Borrar"]'); await b.conf(true); await b.T(1500); await b.quieto(); s = await b.st(); ok(s.vers.length === 10 && !s.vers.includes('Cel 1'), 'al borrar una, entra otra de Drive', s);
  for (const x of [a, b]) await x.browser.close();
});

caso('raros', async () => {
  limpiar();
  // foto de más de 5 MB: va en dos pasos
  const a = await equipo('pc'); await poner(a, 'data:image/jpeg;base64,' + Buffer.alloc(5.2e6, 7).toString('base64')); await a.nueva('Foto grande'); await conectar(a);
  ok(datos()[0].peso > 5 * 1024 * 1024 && G.pedidos.some(p => p.u.includes('uploadType=resumable')), 'una foto de más de 5 MB también sube', [await a.toast(), datos().map(f => f.peso)]);
  const b = await equipo('cel'); await conectar(b); ok((await b.st()).foto === (await a.st()).foto, 'y llega entera'); await limpio(b, 'celular con foto grande');
  // la lista de Drive viene atrasada: no se sube dos veces ni se borra nada
  archivos().forEach(f => G.esconder.add(f.id)); await a.E(() => { cvState.jobTitle = 'Lista atrasada'; renderCV(); }); await a.T(150); await guardar(a); ok(vivas().length === 1 && datos().length === 1 && !(await a.vis('#reset-modal')), 'lista atrasada: no duplica ni pregunta', archivos().map(f => f.name)); G.esconder.clear();
  await b.volver(); ok((await b.st()).tit === 'Lista atrasada', 'y el otro equipo lo recibe', await b.st());
  // el mismo id subido por los dos a la vez: quedan las dos versiones
  const f = vivas()[0], box = G.drive['ana@correo.test'], copia = (id, t, cambia) => { const j = JSON.parse(f.body); if (cambia) j.content.jobTitle = cambia; box.set(id, { id, name: f.name.replace(/~\w+\.json$/, '~' + id + '.json'), body: JSON.stringify(j), t, cambios: 1 }); };
  copia('dup1', '2026-12-30T01:00:00.000Z'); await a.volver(); ok(vivas().length === 1 && (await a.st()).vers.length === 1, 'archivo repetido igual: se borra el que sobra', vivas().map(x => x.name));
  copia('dup2', '2026-12-30T01:00:00.000Z', 'Versión del otro'); await a.volver(); await b.volver(); let s = await b.st(); ok(vivas().length === 2 && s.vers.join() === 'Foto grande,Foto grande (2)' && (await a.st()).vers.length === 2, 'archivo repetido distinto: pasa a ser otra versión', [s, vivas().map(x => x.name)]);
  // dos archivos de datos a la vez: se juntan
  const d = datos()[0], j = JSON.parse(d.body); j.contacts = [{ k: 'phone-otro', type: 'phone', value: '11 5050-5050' }]; j.photo = ''; box.set('dato2', { id: 'dato2', name: 'cvapp-d~vieja1.json', body: JSON.stringify(j), t: '2026-12-30T01:00:00.000Z', cambios: 1 }); await a.volver();
  ok(datos().length === 1 && datos()[0].json.contacts.length === 6 && datos()[0].json.photo.length > 5e6, 'datos personales repetidos: se juntan en uno', datos().map(x => x.json && x.json.contacts.length));
  // algo dañado en Drive no frena al resto
  box.set('roto', { id: 'roto', name: 'cvapp-v~v-roto~r1.json', body: '{roto', t: '2026-12-30T02:00:00.000Z' }); box.set('ajeno', { id: 'ajeno', name: 'listas.json', body: '{}', t: '2026-12-30T02:00:00.000Z' });
  box.set('malo', { id: 'malo', name: 'cvapp-v~v-malo~r1.json', body: f.body.replace(/"name":"[^"]*"/, '"name":"<img src=x onerror=window.MALO=1>"').replace(/"jobTitle":"[^"]*"/, '"jobTitle":"<img src=x onerror=window.MALO=1>hola"'), t: '2026-12-30T02:00:00.000Z' });
  await b.volver(); s = await b.st(); ok(s.vers.length === 3 && box.has('ajeno') && await b.E(() => !window.MALO), 'un archivo dañado no frena al resto, y lo ajeno no se toca', s); await b.abrir('onerror'); await b.quieto(); ok(await b.E(() => !window.MALO && /hola/.test(cvState.jobTitle)), 'el contenido se limpia al leerlo');
  // Drive entrega la lista en partes
  G.pagina = 2; const c = await equipo('pc'); await conectar(c); ok((await c.st()).vers.length === 3, 'lista en varias partes', await c.st()); G.pagina = 0;
  // guardar dos veces seguidas mientras sube
  G.lento = 250; await c.abrir('Foto grande'); await c.quieto(); await c.E(() => { cvState.jobTitle = 'uno'; renderCV(); }); await c.T(150); await c.page.click('#btn-ver-save'); await c.T(300); await c.E(() => { cvState.jobTitle = 'dos'; renderCV(); }); await c.T(150); await c.page.click('#btn-ver-save'); await c.T(300); await c.quieto(); G.lento = 0;
  s = await c.st(); ok(!s.pend && s.vers.length === 3 && vivas().some(x => x.json && x.json.content.jobTitle === 'dos'), 'guardar de nuevo mientras sube: queda lo último, sin duplicar', s);
  // dos pestañas del mismo navegador
  const p2 = await c.ctx.newPage(); await p2.goto('https://cvapp.test/CVAPP.html'); await p2.waitForTimeout(1500); await p2.click('#ver-drv-btn'); await p2.waitForTimeout(500); await p2.waitForFunction(() => !drvBusy && !drvPhase); ok(await p2.evaluate(() => verRead().items.length === 3 && drvPend().n === 0) && !(await c.st()).pend, 'dos pestañas a la vez no se pisan');
  // escribir mientras llega algo: no se pierde lo que se está escribiendo
  await p2.close(); await a.volver(); await a.abrir('Foto grande (2)'); await a.quieto(); await c.abrir('Foto grande (2)'); await c.quieto(); await a.escribir('[onblur*="jobTitle"]', 'Desde la otra', true); await guardar(a);
  const l = c.page.locator('#cv-root [onblur*="profileSummary"]').first(); await l.click(); await c.page.keyboard.press('Control+End'); await c.page.keyboard.type(' escribiendo'); await c.E(() => { drvLast = 1; window.dispatchEvent(new Event('focus')); }); await c.T(700); await c.page.keyboard.type(' sin cortes'); await c.T(300); ok(await c.E(() => document.activeElement.isContentEditable && /escribiendo sin cortes$/.test(document.activeElement.innerText)), 'mientras se escribe no se toca la pantalla');
  await c.E(() => document.activeElement.blur()); await c.T(300); await c.quieto(); s = await c.st(); ok(/escribiendo sin cortes$/.test(s.perfil) && s.dirty, 'lo escrito sigue ahí', s); await guardar(c); s = await c.st(); ok(s.vers.includes('Foto grande (2) (PC)') && s.vers.includes('Foto grande (2)'), 'y al guardar quedan las dos', s);
  for (const x of [a, b, c]) { ok(!x.errores.length, 'sin errores de la página en ' + x.que, x.errores); await x.browser.close(); }
});

for (const [id, f] of casos) { if (solo && !solo.split(',').includes(id)) continue; console.log('--- ' + id); try { await f(); } catch (e) { mal++; console.log('MAL ' + id + ' se cortó: ' + String(e.stack || e).slice(0, 700)); if (['ida-y-vuelta'].includes(id)) break; } }
for (const x of [pc, cel]) if (x) ok(!x.errores.length, 'sin errores de la página en ' + x.que, x.errores);
await fin();
console.log(mal ? `REVISAR: ${mal}` : 'OK');
process.exit(mal ? 1 : 0);
