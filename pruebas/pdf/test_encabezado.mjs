// Encabezado ATS e importación (v0.24.2): el titular nunca lleva «|», un dato de contacto por renglón, y al importar un «Imprimir / PDF»
// vuelven el titular, los 4 datos de contacto y todos los puestos, sin repetir la barra lateral de las hojas 2 en adelante
import { open } from './harness.mjs';
import { execSync } from 'child_process';
const { browser, page } = await open();
const T = {
  cuatro: 'Analista de Negocio (Business Analyst) | Analista Funcional Senior | Gestión de la Demanda IT | IT Business Partner',
  tramposo: 'Analista, +10 años de experiencia | GitHub | CABA, Argentina | Líder @ Edenor | 11 2222 3333 44',
  enter: 'Analista de Negocio | Analista Funcional Senior\nIT Business Partner | Gestión de la Demanda IT', uno: 'Analista Funcional Senior', vacio: '' };
const enAts = t => t.split('\n').map(l => l.split('|').map(x => x.trim()).filter(Boolean).join(' / ')).join('\n');
const CT = [['location', 'CABA, Buenos Aires, Argentina'], ['phone', '+54 9 11 2222-3333'], ['email', 'nombre@gmail.com'], ['linkedin', 'linkedin.com/in/nombre-apellido']];
const base = await page.evaluate(ct => {
  const ex = cvState.experience, mas = [];
  for (let i = 0; i < 10; i++) mas.push({ ...ex[i % 3], id: 'x' + i, role: ex[i % 3].role + ' ' + (i + 1), period: '0' + (i % 9 + 1) + '/2012 - 05/2016' });
  cvState.experience = mas; cvState.contactItems = ct.map(([type, value], i) => ({ id: 'c' + i, type, value, icon: true })); return JSON.stringify(cvState);
}, CT);
let mal = 0;
for (const lay of ['ats', '1-col', '2-col']) for (const [k, t] of Object.entries(T)) {
  await page.evaluate(([b, t, l]) => { Object.assign(cvState, JSON.parse(b)); cvState.jobTitle = t; cvState.fontFamily = "'Inter', sans-serif"; setLayout(l); renderCV(); }, [base, t, lay]);
  await page.waitForTimeout(400);
  const f = `out/enc-${lay}-${k}.pdf`;
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint'))); await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: f, printBackground: true, preferCSSPageSize: true, tagged: true });
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint'))); await page.emulateMedia({ media: null });
  const lin = execSync(`pdftotext -raw ${f} -`).toString().split('\n'), cab = lin.slice(0, lin.findIndex(l => /^PERFIL/.test(l)));
  await page.evaluate(() => { _pdfImpMode = 'text'; cvState.jobTitle = ''; cvState.contactItems = []; cvState.experience = []; renderCV(); });
  await page.setInputFiles('#import-pdf-file', f);
  await page.waitForFunction(() => !document.getElementById('reset-modal').classList.contains('hidden') || !_importing, null, { timeout: 60000 });
  await page.waitForTimeout(200); await page.evaluate(() => runConfirm()); await page.waitForTimeout(250);
  const r = await page.evaluate(() => ({ t: cvState.jobTitle, c: cvState.contactItems.map(c => [c.type, c.value]), n: cvState.experience.length }));
  const e = [];
  if (r.t !== (lay === 'ats' ? enAts(t) : t)) e.push('titular leído: ' + JSON.stringify(r.t));
  if (JSON.stringify([...r.c].sort()) !== JSON.stringify([...CT].sort())) e.push('contacto leído: ' + JSON.stringify(r.c));
  if (r.n !== 10) e.push('puestos leídos: ' + r.n + ' de 10');
  if (lay === 'ats' && (cab.some(l => l.includes('|')) || !CT.every(([, v]) => cab.includes(v)))) e.push('encabezado del PDF: ' + JSON.stringify(cab));
  if (e.length) mal++;
  console.log(`${lay} · ${k}: ${execSync(`pdfinfo ${f}`).toString().match(/Pages:\s+(\d+)/)[1]} hojas · ${e.length ? e.join(' · ') : 'ok'}`);
}
console.log(mal ? `REVISAR: ${mal} casos` : 'OK');
await browser.close();
