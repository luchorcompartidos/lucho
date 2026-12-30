// Importar un «Imprimir / PDF» con la barra lateral repartida en varias hojas (v0.24.3): vuelve todo, una sola vez y en su sección
import { open } from './harness.mjs';
import fs from 'fs';
const { browser, page } = await open();
const base = await page.evaluate(() => JSON.stringify(cvState));
const LG = ['Español', 'Inglés', 'Portugués', 'Francés', 'Italiano', 'Alemán', 'Chino', 'Japonés', 'Ruso', 'Árabe', 'Coreano', 'Hebreo'];
const mas = (n, p) => Array.from({ length: n }, (_, i) => `${p} ${i + 1}`);
const CASOS = [
  ['poco', { hard: 26, soft: 5, lang: 3, puestos: 8, fs: 11 }], ['media', { hard: 29, soft: 14, lang: 5, puestos: 8 }], ['media-1hoja', { hard: 29, soft: 14, lang: 5, puestos: 2 }],
  ['larga', { hard: 60, soft: 40, lang: 12, puestos: 15 }], ['titulos', { hard: 60, soft: 40, lang: 12, puestos: 8, tit: { skillsHard: 'Conocimientos', skillsSoft: 'Aptitudes personales' } }],
];
let mal = 0;
for (const [id, B] of CASOS) {
  const antes = await page.evaluate(([base, B, hard, soft, lang]) => {
    Object.assign(cvState, JSON.parse(base)); const ex = cvState.experience;
    cvState.experience = Array.from({ length: B.puestos }, (_, i) => ({ ...ex[i % 3], id: 'x' + i, role: ex[i % 3].role + ' ' + (i + 1) }));
    cvState.skillsHard = hard; cvState.skillsSoft = soft; cvState.languages = lang; if (B.fs) cvState.fontSize = B.fs; if (B.tit) cvState.sectionTitles = B.tit; setLayout('2-col'); renderCV();
    return JSON.parse(JSON.stringify({ hard, soft, lang, c: cvState.contactItems.map(c => c.value), n: B.puestos, tit: cvState.sectionTitles }));
  }, [base, B, mas(B.hard, 'Herramienta'), mas(B.soft, 'Aptitud'), LG.slice(0, B.lang).map(n => ({ name: n, level: 'Avanzado' }))]);
  await page.waitForTimeout(500);
  const f = `out/lim-${id}.pdf`;
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint'))); await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: f, printBackground: true, preferCSSPageSize: true, tagged: true });
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint'))); await page.emulateMedia({ media: null });
  await page.evaluate(() => { _pdfImpMode = 'text'; cvState.skillsHard = []; cvState.skillsSoft = []; cvState.languages = []; cvState.contactItems = []; cvState.experience = []; cvState.sectionTitles = {}; renderCV(); });
  await page.setInputFiles('#import-pdf-file', f);
  await page.waitForFunction(() => !document.getElementById('reset-modal').classList.contains('hidden') || !_importing, null, { timeout: 60000 });
  await page.waitForTimeout(200); await page.evaluate(() => runConfirm()); await page.waitForTimeout(300);
  const d = await page.evaluate(() => JSON.parse(JSON.stringify({ hard: cvState.skillsHard, soft: cvState.skillsSoft, lang: cvState.languages, c: cvState.contactItems.map(c => c.value), n: cvState.experience.length, tit: cvState.sectionTitles, perfil: cvState.profileSummary.length })));
  const e = []; const j = JSON.stringify;
  if (j(d.hard) !== j(antes.hard)) e.push(`habilidades ${d.hard.length} de ${antes.hard.length}: ${j(d.hard.filter(x => !antes.hard.includes(x))).slice(0, 200)}`);
  if (j(d.soft) !== j(antes.soft)) e.push(`competencias ${d.soft.length} de ${antes.soft.length}: ${j(d.soft.filter(x => !antes.soft.includes(x))).slice(0, 200)}`);
  if (j(d.lang) !== j(antes.lang)) e.push(`idiomas ${d.lang.length} de ${antes.lang.length}: ${j(d.lang).slice(0, 200)}`);
  if (j([...d.c].sort()) !== j([...antes.c].sort())) e.push(`contacto: ${j(d.c)}`);
  if (d.n !== antes.n) e.push(`puestos ${d.n} de ${antes.n}`);
  if (j(d.tit).toLowerCase() !== j(antes.tit).toLowerCase()) e.push(`títulos: ${j(d.tit)}`);
  if (e.length) mal++;
  console.log(`${e.length ? 'MAL' : 'ok '} ${id}: ${e.join(' · ')}`);
}
console.log(mal ? `REVISAR: ${mal} casos` : 'OK');
await browser.close();
