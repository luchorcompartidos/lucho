// «Mis versiones» (v0.24.4), el resto del uso: cambiar de versión con los datos cargados, tope de 10, nombres, pin, borrar, respaldo,
// comparar y copiar una parte (también a la versión abierta con cambios sin guardar), deshacer, avisos y archivos dañados.
import { open, opts } from './harness.mjs';
import fs from 'fs';
let mal = 0;
const ok = (c, t, extra) => { if (!c) mal++; console.log(`${c ? 'ok ' : 'MAL'} ${t}${!c && extra !== undefined ? ': ' + JSON.stringify(extra) : ''}`); };
opts.base = 'https://cvapp.test/';
opts.init = () => { delete window.showSaveFilePicker; delete window.showOpenFilePicker; };
const { browser, ctx, page } = await open(); page.on('dialog', d => d.accept());
const E = (f, a) => page.evaluate(f, a), T = ms => page.waitForTimeout(ms);
const conf = async si => { await page.waitForSelector('#reset-modal:not(.hidden)', { timeout: 3000 }); const t = await page.textContent('#confirm-text'); await page.click(`#reset-modal button:has-text("${si ? 'Sí' : 'No'}")`); await T(80); return t; };
const nueva = async n => { await page.click('#btn-ver-new'); await page.fill('#name-input', n); await page.keyboard.press('Enter'); await T(150); };
const abrir = async n => { await E(() => verOpenList()); await page.click(`#ver-list > div:has-text("${n}") button:has-text("Abrir")`); await T(200); };
const st = () => E(() => ({ act: verActive && verActive.name, dirty: verActive && verDirty(), n: cvState.fullName, c: cvState.contactItems.map(c => c.type + '=' + c.value), rol: cvState.experience.map(e => e.role), perfil: cvState.profileSummary, lay: cvState.layout, fs: cvState.fontSize, hard: cvState.skillsHard, refs: cvState.references.map(r => r.name), foto: cvState.photoUrl.slice(0, 30), hid: cvState.hiddenSections }));

// 0. CV de ejemplo: no avisa nada y no pregunta nada
ok(await E(() => !persMissing().any && document.getElementById('ver-modal').classList.contains('hidden') && document.getElementById('pers-bar').classList.contains('hidden')), 'CV de ejemplo sin versiones: ni aviso ni pregunta');
// la versión del CV de ejemplo vuelve igual, sin pedir datos
await nueva('Ejemplo'); await E(() => { cvState.jobTitle = 'Otro'; renderCV(); }); await T(100); ok((await st()).dirty, 'un cambio marca «cambios sin guardar»');
await E(() => verOpenList()); await page.click('#ver-list button:has-text("Abrir")'); ok(/sin guardar/.test(await conf(true)), 'avisa antes de perder cambios'); await T(150);
let s = await st(); ok(s.n.includes('Gonzalo') && !s.dirty && s.c[1] === 'phone=+54 9 11 5849-2019', 'la versión del ejemplo se abre igual', s);

// 1. Dos versiones con distinto contacto; cada una muestra lo suyo
await E(() => { verDetach(); cvState.fullName = 'Ana Ejemplo Prueba'; cvState.contactItems = [{ id: 'a', type: 'phone', value: '11 4321-8765', icon: true }, { id: 'b', type: 'email', value: 'uno@correo.test', icon: true }, { id: 'c', type: 'location', value: 'Rosario', icon: true }]; cvState.references = [{ id: 'r', name: 'Bruno Referente', title: 'Jefe', contact: 'x@y.test' }]; cvState.photoUrl = PH_PHOTO.replace('PHN2Zy', 'PHN2Zy'); renderCV(); });
await nueva('Bancos');
await E(() => { cvState.contactItems[1].value = 'dos@correo.test'; delete cvState.contactItems[1].k; cvState.contactItems.push({ id: 'd', type: 'linkedin', value: 'linkedin.com/in/ana', icon: true }); cvState.profileSummary = 'Perfil para retail con otras palabras.'; setLayout('ats'); updateFontSize(12); cvState.skillsHard = ['SQL', 'React.js / Next.js', 'Jira']; renderCV(); }); await T(500);
await nueva('Retail');
await abrir('Bancos'); s = await st(); ok(s.n === 'Ana Ejemplo Prueba' && s.c.join() === 'phone=11 4321-8765,email=uno@correo.test,location=Rosario' && s.lay === '2-col', 'Bancos: sus datos de contacto', s);
await abrir('Retail'); s = await st(); ok(s.c.join() === 'phone=11 4321-8765,email=dos@correo.test,location=Rosario,linkedin=linkedin.com/in/ana' && s.lay === 'ats' && s.fs === 12, 'Retail: los suyos', s);
// corregir el teléfono en una versión lo corrige en las otras y no marca cambios en la versión
await E(() => { cvState.contactItems[0].value = '11 9999-0000'; renderCV(); }); await T(200); ok(!(await st()).dirty && await E(() => persDirty()), 'corregir un dato personal no ensucia la versión: pide guardarlo en el archivo');
await abrir('Bancos'); ok((await st()).c[0] === 'phone=11 9999-0000', 'el dato corregido se ve en la otra versión');
// una edición escrita en pantalla
await page.locator('#cv-root [data-ct="email"]').first().click(); await page.keyboard.press('End'); await page.keyboard.type('.ar'); await E(() => document.activeElement.blur()); await T(200);
ok(await E(() => cvPers.contacts.some(c => c.value === 'uno@correo.test.ar') && cvPers.contacts.filter(c => c.type === 'email').length === 2), 'lo escrito en pantalla pasa a los datos, sin duplicarse');

// 2. Aviso si un texto repite un dato personal
await E(() => { cvState.profileSummary = 'Soy Ana Prueba, escribime a UNO@correo.test.ar o al 11-9999-0000.'; renderCV(); }); await T(200); await page.click('#btn-ver-save');
const av = await conf(false); ok(/tu nombre/.test(av) && /tu email/.test(av) && /tu teléfono/.test(av) && (await st()).dirty, 'avisa si el Perfil trae nombre, email o teléfono, y con No no guarda', av);
await E(() => { ssDel(RECOV_KEY); saveRecoveryBackup('x'); }); ok(await E(() => ssGet(RECOV_KEY) === null), 'en ese caso tampoco deja copia temporal');
await E(() => undoCV()); await T(200); ok(!(await st()).dirty, 'Deshacer vuelve a lo guardado');

// 3. Comparar y copiar
await E(() => { verOpenList(); cmpOpen(); }); await T(100);
const cmp = () => E(() => [...document.querySelectorAll('#cmp-body details')].filter(d => d.textContent.includes('Distinto')).map(d => d.dataset.secCmp));
await page.selectOption('#cmp-a', { label: 'Bancos' }); await page.selectOption('#cmp-b', { label: 'Retail' });
ok((await cmp()).join() === 'contact,profile,skillsHard,formato', 'marca solo las partes distintas', await cmp());
ok(await E(() => { const m = [...document.querySelectorAll('[data-sec-cmp=skillsHard] mark')].map(x => x.textContent.trim()); return m.includes('SQL') && !m.some(x => x.includes('React')); }), 'habilidades: resalta los ítems propios de cada una');
await page.screenshot({ path: 'out/ver-comparar.png' });
const copiar = async (sec, lado, marcar) => { await page.click(`[data-sec-cmp=${sec}] button >> nth=${lado}`); if (marcar) for (const m of marcar) await page.check(`#copy-list label:has-text("${m}") input`); await page.click('#copy-ok'); await T(250); };
// la abierta (Bancos) con un cambio sin guardar en otra parte: recibe la copia y conserva ese cambio
await E(() => { cvState.jobTitle = 'Titular sin guardar'; renderCV(); }); await T(150);
await copiar('skillsHard', 1, ['Ejemplo']); s = await st();
ok(s.hard.join() === 'SQL,React.js / Next.js,Jira' && s.dirty && await E(() => cvState.jobTitle === 'Titular sin guardar'), 'copia a la versión abierta y conserva lo no guardado', s);
ok(await E(() => verRead().items.every(v => v.content.skillsHard.join() === 'SQL,React.js / Next.js,Jira') && verRead().items.every(v => v.content.jobTitle !== 'Titular sin guardar')), 'quedó en las 3 versiones guardadas, sin el cambio pendiente');
await page.click('#cmp-undo'); await T(200); s = await st(); ok(s.hard.length === 7 && await E(() => cvState.jobTitle === 'Titular sin guardar' && verGet(verActive.id).content.skillsHard.length === 7), 'deshacer la copia la quita de todas', s);
await copiar('formato', 1); s = await st(); ok(s.lay === 'ats' && s.fs === 12 && !(await cmp()).includes('formato'), 'copia el diseño', s);
await copiar('contact', 1); s = await st(); ok(s.c.length === 4 && s.c[1] === 'email=dos@correo.test', 'copia el contacto con sus valores', s);
await E(() => { undoCV(); undoCV(); }); await E(() => { uiClose('cmp-modal'); uiClose('ver-modal'); });
await page.reload(); await T(1200); ok(await page.isVisible('#ver-modal') && await E(() => !cvPers.fullName), 'recarga: pregunta y no hay datos en memoria');

// 4. Respaldo, borrar, nombre, pin, tope
let dl = page.waitForEvent('download'); await page.click('#btn-ver-bak'); await (await dl).saveAs('out/ver-respaldo.json');
const bak = fs.readFileSync('out/ver-respaldo.json', 'utf8'); ok(!/ana ejemplo|correo\.test|9999|rosario|bruno/i.test(bak) && JSON.parse(bak).items.length === 3, 'el respaldo tiene las 3 versiones y ningún dato personal');
await page.click('#ver-list > div:has-text("Bancos") button[aria-label="Borrar"]'); await conf(true); ok(await E(() => verRead().items.length === 2), 'borrar');
await page.click('#ver-list > div:has-text("Retail") button[aria-label="Cambiar el nombre"]'); await page.fill('#name-input', 'ejemplo'); await page.keyboard.press('Enter'); await T(150);
ok(await E(() => verRead().items.some(v => v.name === 'ejemplo (2)')), 'dos nombres iguales no se confunden');
await page.setInputFiles('#import-ver-file', 'out/ver-respaldo.json'); const tr = await conf(true); await T(200); ok(/1 versión nueva/.test(tr) && await E(() => verRead().items.length === 3), 'traer el respaldo agrega solo lo que falta', tr);
await page.click('#ver-list > div:has-text("Bancos") button[aria-label="Abrir sola al entrar"]'); await page.reload(); await T(1200);
s = await st(); ok(s.act === 'Bancos' && s.n === '[Nombre y apellido]' && !(await page.isVisible('#ver-modal')), 'la del pin se abre sola', s);
for (let i = 1; i <= 7; i++) await nueva('Copia ' + i);
ok(await E(() => verRead().items.length === 10 && document.getElementById('btn-ver-new').disabled), 'tope de 10');
await page.screenshot({ path: 'out/ver-panel.png' }); await E(() => verOpenList()); await page.screenshot({ path: 'out/ver-lista.png' }); await E(() => uiClose('ver-modal'));

// 5. Archivo de datos: exportación vieja, archivos ajenos o dañados, y contenido peligroso
const carga = async (o, si) => { fs.writeFileSync('out/x.json', typeof o === 'string' ? o : JSON.stringify(o)); const fc = page.waitForEvent('filechooser'); await page.click('#btn-pers-load'); if (si) await conf(true); await (await fc).setFiles('out/x.json'); await T(300); return page.textContent('#cfg-toast'); };
ok(/No se pudo cargar/.test(await carga('no es json')) && /respaldo de tus versiones/.test(await carga(JSON.parse(bak))) && !(await E(() => persHas())), 'archivos que no son de datos: explica y no cambia nada');
await carga({ app: 'editor-cv-argentina', version: 2, content: { fullName: 'Ana <img src=x onerror="window.MALO=1">', contactItems: [{ type: 'phone', value: '1' }, { type: 'email', value: '<img src=x onerror="window.MALO=1">' }], references: [] } }); s = await st();
ok(s.c[0] === 'phone=1' && s.c[2] === 'location=[Ubicación]' && await E(() => !window.MALO && !document.querySelector('#cv-root img[src=x]')), 'acepta la exportación vieja, sin ejecutar nada', s);
await E(b => { const d = JSON.parse(b); d.items[0].content.experience[0].id = "x');window.MALO=1;('"; d.items[0].content.experience[0].description = '<img src=x onerror="window.MALO=1">hola'; d.items[0].content.contactItems.push({ k: "'><b>", type: 'nada', icon: 'icon' }); d.items[0].name = '<img src=x onerror="window.MALO=1">'; d.items[0].id = 'zz'; localStorage.setItem(VER_KEY, JSON.stringify(d)); verOpenList(); }, bak);
await page.click('#ver-list > div:has-text("onerror") button:has-text("Abrir")'); await T(100); if (await page.isVisible('#reset-modal')) await conf(true); await T(200); await page.locator('#cv-root [data-id] button[title="Bajar experiencia"]').first().click({ force: true }); await T(200);
ok(await E(() => !window.MALO && cvState.experience.some(e => e.description === 'hola')), 'una versión alterada se limpia al abrirla');
await E(() => { localStorage.setItem(VER_KEY, '{roto'); verUI(); }); ok(await E(() => verRead().items.length === 0), 'almacenamiento dañado: no rompe la app');

// 6. Copia temporal: la de una versión anterior de la app se borra al entrar; la nueva vuelve sin datos personales
await E(() => { localStorage.removeItem(VER_KEY); verDetach(); sessionStorage.setItem(RECOV_KEY, JSON.stringify({ savedAt: Date.now(), data: { app: 'editor-cv-argentina', content: { fullName: 'Ana Vieja' } }, photo: null })); });
await page.reload(); await T(1500); ok(await E(() => ssGet(RECOV_KEY) === null), 'la copia vieja sale del navegador apenas se abre'); await conf(true); ok((await st()).n === 'Ana Vieja', 'y se puede restaurar');
await E(() => { cvState.profileSummary = 'Texto nuevo'; renderCV(); saveRecoveryBackup('x'); }); ok(await E(() => !ssGet(RECOV_KEY).includes('Vieja')), 'la copia nueva no tiene el nombre');
await page.reload(); await T(1500); const rc = await conf(true); s = await st(); ok(/No incluye tus datos personales/.test(rc) && s.perfil === 'Texto nuevo' && s.n === '[Nombre y apellido]' && await E(() => ssGet(RECOV_KEY) === null), 'la copia nueva se restaura y se borra', s);

// 7. Importar un JSON suelta la versión abierta (para no pisarla con Guardar)
await E(() => { ssDel(RECOV_KEY); }); await nueva('Base'); fs.writeFileSync('out/x.json', JSON.stringify({ app: 'editor-cv-argentina', content: { fullName: 'Otra Persona' } }));
await page.setInputFiles('#import-file', 'out/x.json'); await conf(true); await T(200); s = await st(); ok(s.act === null && s.n === 'Otra Persona', 'importar datos suelta la versión abierta', s);
await browser.close();
console.log(mal ? `REVISAR: ${mal}` : 'OK');
