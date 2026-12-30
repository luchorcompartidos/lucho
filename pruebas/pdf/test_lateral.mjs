// Barra lateral larga en 2 columnas (v0.24.3): ningún texto de la barra se pierde, se corta ni se encima, con la columna derecha en 1, 2 y 3 hojas,
// en «Imprimir / PDF» (native) y en «Guardar CV → PDF» (direct). Uso: node test_lateral.mjs [filtro] [native|direct]
import { open } from './harness.mjs';
import { execSync } from 'child_process';
import fs from 'fs';
const filtro = process.argv[2] && process.argv[2] !== '-' ? new RegExp(process.argv[2]) : null, modo = process.argv[3] || '';
const { browser, page } = await open();
const SK = ['JavaScript / TypeScript', 'React.js / Next.js', 'Node.js / Express', 'PostgreSQL / MongoDB', 'Docker / AWS', 'Git / CI-CD Pipelines', 'REST APIs & GraphQL', 'BPMN 2.0', 'UML', 'Casos de uso', 'Historias de usuario', 'Jira', 'Confluence', 'Power BI', 'SQL Server', 'Oracle PL/SQL', 'SAP (usuario)', 'Salesforce', 'Scrum', 'Kanban', 'Gestión de la demanda', 'Relevamiento funcional', 'Testing funcional', 'Postman', 'Figma', 'Visio', 'Azure DevOps', 'ServiceNow', 'Python'];
const mas = (b, n, p) => Array.from({ length: n }, (_, i) => i < b.length ? b[i] : `${p} ${i + 1}`);
// barra: cuánto contenido lleva la barra lateral · puestos: cuántos puestos lleva la columna derecha (3 → 1 hoja, 9 → 2, 16 → 3)
const BARRAS = {
  corta: {},
  poco: { hard: 29, fs: 10.5 },
  media: { hard: 29, soft: 14, lang: 5 },
  larga: { hard: 60, soft: 40, lang: 12 },
  sinfoto: { hard: 60, soft: 30, lang: 6, foto: false },
  orden: { hard: 45, soft: 20, lang: 6, orden: ['languages', 'skillsSoft', 'contact', 'skillsHard'] },
  notas: { hard: 29, soft: 14, lang: 5, otros: 6 },
  grande: { hard: 29, soft: 10, lang: 4, fs: 14, lh: 1.6, gap: 24, font: "'Roboto', sans-serif" },
};
const PUESTOS = { h1: 2, h2: 8, h3: 15 };
const base = await page.evaluate(() => JSON.stringify(cvState));
const norm = s => s.replace(/\s+/g, '').toLowerCase();
function leer(f) {
  const x = execSync(`pdftotext -bbox ${f} -`, { maxBuffer: 1e8 }).toString(), dec = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
  return x.split('<page ').slice(1).map(t => ({ w: +t.match(/width="([\d.]+)"/)[1], h: +t.match(/height="([\d.]+)"/)[1],
    words: [...t.matchAll(/<word xMin="([-\d.]+)" yMin="([-\d.]+)" xMax="([-\d.]+)" yMax="([-\d.]+)">([\s\S]*?)<\/word>/g)].map(m => ({ x0: +m[1], y0: +m[2], x1: +m[3], y1: +m[4], t: dec(m[5]) })) }));
}
const MM = 72 / 25.4;
function revisar(f, items, corte) {
  const pg = leer(f), e = [];
  const izq = pg.map(p => p.words.filter(w => w.x1 < corte * MM));
  // 1) nada fuera de la hoja ni pegado al borde de abajo (margen de 12 mm; si todo lo que queda entra, se admite hasta 5 mm del borde)
  pg.forEach((p, i) => { const m = izq[i].filter(w => w.y1 > p.h - 5 * MM || w.y0 < 11 * MM); if (m.length) e.push(`hoja ${i + 1}: ${m.length} palabras fuera del margen (${m.slice(0, 3).map(w => w.t).join(' ')}…)`); });
  // 2) nada encimado
  pg.forEach((p, i) => { let n = 0, ej = ''; const W = p.words; for (let a = 0; a < W.length; a++) for (let b = a + 1; b < W.length; b++) { const ix = Math.min(W[a].x1, W[b].x1) - Math.max(W[a].x0, W[b].x0), iy = Math.min(W[a].y1, W[b].y1) - Math.max(W[a].y0, W[b].y0); if (ix > 1 && iy > 0.45 * Math.min(W[a].y1 - W[a].y0, W[b].y1 - W[b].y0)) { n++; if (!ej) ej = W[a].t + ' / ' + W[b].t; } } if (n) e.push(`hoja ${i + 1}: ${n} palabras encimadas (${ej})`); });
  // 3) todo el texto de la barra está, dentro del margen
  const dentro = izq.map((l, i) => l.filter(w => w.y1 <= pg[i].h - 5 * MM && w.y0 >= 11 * MM && !/^[\uE000-\uF8FF]+$/.test(w.t)));
  const txt = dentro.map(l => { const r = []; l.slice().sort((a, b) => a.y0 + a.y1 - b.y0 - b.y1).forEach(w => { const c = (w.y0 + w.y1) / 2, u = r[r.length - 1]; if (u && Math.abs(u.c - c) < 0.4 * (w.y1 - w.y0)) u.w.push(w); else r.push({ c, w: [w] }); }); return norm(r.map(x => x.w.sort((a, b) => a.x0 - b.x0).map(w => w.t).join('')).join('')); });
  const falta = items.filter(t => !txt.some(x => x.includes(norm(t))));
  if (falta.length) e.push(`faltan ${falta.length} de ${items.length}: ${falta.slice(0, 4).join(', ')}…`);
  return { n: pg.length, e };
}
let mal = 0;
for (const [b, B] of Object.entries(BARRAS)) for (const [h, np] of Object.entries(PUESTOS)) {
  const id = `${b}-${h}`; if (filtro && !filtro.test(id)) continue;
  const items = await page.evaluate(([base, B, np, hard, soft, lang]) => {
    Object.assign(cvState, JSON.parse(base));
    const ex = cvState.experience; cvState.experience = Array.from({ length: np }, (_, i) => ({ ...ex[i % 3], id: 'x' + i, role: ex[i % 3].role + ' ' + (i + 1) }));
    if (hard) cvState.skillsHard = hard; if (soft) cvState.skillsSoft = soft; if (lang) cvState.languages = lang;
    if (B.foto === false) cvState.showPhoto = false; if (B.fs) cvState.fontSize = B.fs; if (B.lh) cvState.lineHeight = B.lh; if (B.gap) cvState.sectionGap = B.gap; if (B.font) cvState.fontFamily = B.font;
    if (B.otros) for (let i = 0; i < B.otros; i++) cvState.contactItems.push({ id: 'o' + i, type: 'other', value: 'Dato adicional número ' + (i + 1) + ' con un texto largo que ocupa varios renglones de la barra', icon: true });
    if (B.orden) cvState.sectionOrder = cvState.sectionOrder.filter(k => !B.orden.includes(k)).concat(B.orden);
    setLayout('2-col'); renderCV();
    return [...cvState.contactItems.map(c => c.value), ...cvState.skillsHard, ...cvState.skillsSoft, ...cvState.languages.map(l => l.name + ': ' + l.level), 'Contacto', 'Habilidades Técnicas', 'Competencias', 'Idiomas'];
  }, [base, B, np, B.hard && mas(SK, B.hard, 'Herramienta'), B.soft && mas(['Liderazgo de Equipos', 'Comunicación Asertiva', 'Resolución de Problemas', 'Pensamiento Analítico', 'Adaptabilidad al Cambio'], B.soft, 'Competencia número'), B.lang && mas([], B.lang, 'Idioma').map(n => ({ name: n, level: 'Avanzado (C1) - Fluidez Profesional' }))]);
  await page.waitForTimeout(500);
  const corte = await page.evaluate(() => { const p = document.getElementById('cv-paper'), z = p.getBoundingClientRect(), l = document.querySelector('#cv-root .col-span-4:not(.pg-clone)').getBoundingClientRect(), r = document.querySelector('#cv-root .col-span-8').getBoundingClientRect(); return ((l.right + r.left) / 2 - z.left) / z.width * 210; });
  const res = [];
  if (modo !== 'direct') {
    const f = `out/lat-${id}-native.pdf`;
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint'))); await page.emulateMedia({ media: 'print' });
    await page.pdf({ path: f, printBackground: true, preferCSSPageSize: true });
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint'))); await page.emulateMedia({ media: null });
    res.push(['Imprimir', revisar(f, items, corte)]);
  }
  if (modo !== 'native') {
    const f = `out/lat-${id}-direct.pdf`;
    const blob = await page.evaluate(async () => { const r = await exportPDF(), a = new Uint8Array(await r.blob.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); });
    fs.writeFileSync(f, Buffer.from(blob, 'base64'));
    res.push(['Guardar', revisar(f, items, corte)]);
  }
  const ok = res.every(([, r]) => !r.e.length) && new Set(res.map(([, r]) => r.n)).size === 1; if (!ok) mal++;
  console.log(`${ok ? 'ok ' : 'MAL'} ${id}: ` + res.map(([k, r]) => `${k} ${r.n} hojas${r.e.length ? ' · ' + r.e.join(' · ') : ''}`).join(' | '));
}
console.log(mal ? `REVISAR: ${mal} casos` : 'OK');
await browser.close();
