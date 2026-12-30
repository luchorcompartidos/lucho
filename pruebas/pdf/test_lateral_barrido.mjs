// Barra lateral larga, barrido en pantalla (v0.24.3): 544 combinaciones de contenido, letra, orden y secciones ocultas, sin generar PDF.
// Revisa que ningún texto de la barra se corte entre hojas, se encime, quede en el margen o fuera de su recuadro, y que ningún título quede solo.
import { open } from './harness.mjs';
const { browser, page } = await open();
const r = await page.evaluate(async () => {
  const base = JSON.stringify(cvState), MMx = 96 / 25.4, P = 297 * MMx, out = [], cuenta = { total: 0, partidas: 0, hojas: {} };
  const paper = document.getElementById('cv-paper'), root = document.getElementById('cv-root');
  const LG = ['Español', 'Inglés', 'Portugués', 'Francés', 'Italiano', 'Alemán', 'Chino', 'Japonés'];
  const chk = id => {
    cuenta.total++;
    const z = paper.style.zoom; paper.style.zoom = 1;
    const T = paper.getBoundingClientRect().top, left = root.querySelector('.col-span-4:not(.pg-clone)'), n = pageCount(), e = [];
    cuenta.hojas[n] = (cuenta.hojas[n] || 0) + 1;
    const rect = x => { const r = x.getBoundingClientRect(); return { t: r.top - T, b: r.bottom - T, l: r.left, r: r.right }; };
    // textos (uno por ítem) de la barra real, las copias y la columna derecha
    const items = [];
    left.querySelectorAll('h3,.row-item').forEach(x => { if (!x.parentElement.closest('h3')) items.push({ k: x.closest('.pg-clone') ? 'cont' : 'real', x: x.textContent.trim().slice(0, 30), ...rect(x) }); });
    root.querySelectorAll(':scope>.pg-clone.col-span-4').forEach(c => { items.push({ k: 'nombre', x: 'nombre', ...rect(c.firstElementChild) }); c.querySelectorAll('h3,.row-item').forEach(x => items.push({ k: 'copia', x: x.textContent.trim().slice(0, 30), ...rect(x) })); });
    items.forEach(i => { const p = Math.floor(i.t / P); if (Math.floor((i.b - .5) / P) !== p) e.push(`${i.k} «${i.x}» cruza de hoja`); if (i.t - p * P < 12 * MMx - 1) e.push(`${i.k} «${i.x}» en el margen de arriba (${((i.t - p * P) / MMx).toFixed(1)} mm)`); if ((p + 1) * P - i.b < 5 * MMx) e.push(`${i.k} «${i.x}» a ${(((p + 1) * P - i.b) / MMx).toFixed(1)} mm del borde`); if (p >= n) e.push(`${i.k} «${i.x}» fuera de las ${n} hojas`); });
    for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) { const A = items[a], B = items[b]; if (Math.min(A.b, B.b) - Math.max(A.t, B.t) > 1.5 && Math.min(A.r, B.r) - Math.max(A.l, B.l) > 1.5) e.push(`encimados ${A.k} «${A.x}» y ${B.k} «${B.x}»`); }
    // cada texto dentro de un recuadro visible
    const cajas = [...root.querySelectorAll('.cv-sidebar-bg-custom')].filter(c => !c.classList.contains('side-flow')).map(rect);
    items.forEach(i => { if (!cajas.some(c => i.t >= c.t - .5 && i.b <= c.b + .5)) e.push(`${i.k} «${i.x}» fuera del recuadro`); });
    for (let a = 0; a < cajas.length; a++) { const c = cajas[a], p = Math.floor(c.t / P); if (c.b > (p + 1) * P - .5 * MMx) e.push(`recuadro ${a + 1} llega a ${((c.b - p * P) / MMx).toFixed(1)} mm`); for (let b = a + 1; b < cajas.length; b++) if (Math.min(c.b, cajas[b].b) - Math.max(c.t, cajas[b].t) > 1) e.push(`recuadros ${a + 1} y ${b + 1} encimados`); }
    if (cajas.length !== n) e.push(`${cajas.length} recuadros en ${n} hojas`);
    // título nunca solo ni con un solo renglón si hay más de 3
    left.querySelectorAll(':scope>div:not(.pg-clone)').forEach(s => { const h = s.querySelector('h3'); if (!h || !h.nextElementSibling) return; const p = Math.floor(rect(h).t / P), rs = sideRows(s); if (rs.length && Math.floor((rs[0].t - T) / P) !== p) e.push('título solo: ' + h.textContent.trim()); });
    if (left.classList.contains('side-flow')) cuenta.partidas++;
    // estable: volver a paginar no mueve nada
    const foto = () => [...left.querySelectorAll('h3,.row-item')].map(x => Math.round(rect(x).t)).join() + '|' + pageCount(); const f1 = foto(); paginate(); paper.style.zoom = 1; if (foto() !== f1) e.push('cambia al volver a paginar');
    paper.style.zoom = z;
    if (e.length) out.push(id + ': ' + [...new Set(e)].slice(0, 4).join(' · '));
  };
  const arma = (o) => {
    Object.assign(cvState, JSON.parse(base)); const ex = cvState.experience;
    cvState.experience = Array.from({ length: o.np }, (_, i) => ({ ...ex[i % 3], id: 'x' + i }));
    cvState.skillsHard = Array.from({ length: o.h }, (_, i) => ['UML', 'Relevamiento funcional', 'SQL', 'Gestión de la demanda de tecnología', 'Jira'][i % 5] + ' ' + i);
    cvState.skillsSoft = Array.from({ length: o.s }, (_, i) => 'Competencia ' + i); cvState.languages = LG.slice(0, o.l).map(n => ({ name: n, level: 'Avanzado (C1)' }));
    Object.assign(cvState, o.cfg || {}); cvState.layout = '2-col'; renderCV(); paginate();
  };
  for (const np of [2, 8, 15]) for (let h = 8; h <= 75; h++) { arma({ np, h, s: 6, l: 3 }); chk(`np${np} h${h}`); }
  for (const np of [2, 8]) for (let s = 0; s <= 60; s += 1) { arma({ np, h: 18, s, l: 4, cfg: { showPhoto: s % 2 === 0 } }); chk(`np${np} s${s}`); }
  for (const fs of [9, 10, 11.5, 12.5, 14, 15]) for (const lh of [1.1, 1.35, 1.8]) for (const g of [6, 14, 26]) for (const h of [20, 33, 47]) { arma({ np: 8, h, s: 9, l: 5, cfg: { fontSize: fs, lineHeight: lh, sectionGap: g } }); chk(`fs${fs} lh${lh} g${g} h${h}`); }
  const L = ['contact', 'skillsHard', 'skillsSoft', 'languages'], perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  for (const o of perm(L)) for (const h of [25, 44]) { arma({ np: 8, h, s: 16, l: 6, cfg: { sectionOrder: ['experience', 'education', 'courses', 'references', ...o] } }); chk(`orden ${o.map(x => x[0] + x[6]).join('')} h${h}`); }
  for (const hid of [['contact'], ['skillsHard'], ['skillsSoft', 'languages'], ['contact', 'skillsHard', 'skillsSoft', 'languages']]) for (const s of [5, 70]) { arma({ np: 8, h: 45, s, l: 8, cfg: { hiddenSections: hid } }); chk(`sin ${hid} s${s}`); }
  return { cuenta, n: out.length, out: out.slice(0, 40) };
});
r.out.forEach(x => console.log('MAL ' + x.slice(0, 420)));
console.log(`${r.cuenta.total} combinaciones, ${r.cuenta.partidas} con la barra repartida en varias hojas`);
console.log(r.n ? `REVISAR: ${r.n} combinaciones` : 'OK');
await browser.close();
