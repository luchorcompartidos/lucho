// Formato ATS (v0.24.1): ninguna fecha partida en el PDF y Word con las mismas hojas que el PDF (usa LibreOffice, pdfinfo y pdftotext)
import { open } from './harness.mjs';
import { execSync } from 'child_process';
const { browser, page } = await open();
await page.evaluate(() => {
  const ex = cvState.experience, mas = [];
  for (let i = 0; i < 9; i++) mas.push({ ...ex[i % 3], id: 'x' + i, role: ex[i % 3].role + ' (puesto con nombre largo ' + (i + 1) + ')', location: 'Buenos Aires, Argentina (modalidad Híbrida)', period: '0' + (i + 1) + '/2012 - 05/2016' });
  cvState.experience = mas; cvState.education[0].period = '2000 - 2009'; setLayout('ats');
});
let mal = 0;
for (const fam of ['Inter', 'Roboto']) for (const z of [11.5, 13, 13.5, 14.5]) {
  await page.evaluate(([f, z]) => { cvState.fontFamily = `'${f}', sans-serif`; cvState.fontSize = z; renderCV(); }, [fam, z]);
  await page.waitForTimeout(500);
  const t = `out/ats-${fam}-${z}`, dl = page.waitForEvent('download', { timeout: 120000 });
  await page.evaluate(() => saveCVAs('docx')); await (await dl).saveAs(t + '.docx'); await page.waitForTimeout(1200);
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint'))); await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: t + '-native.pdf', printBackground: true, preferCSSPageSize: true });
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint'))); await page.emulateMedia({ media: null });
  execSync(`soffice --headless --convert-to pdf --outdir out ${t}.docx`, { stdio: 'ignore' });
  const hojas = f => +execSync(`pdfinfo ${f}`).toString().match(/Pages:\s+(\d+)/)[1], a = hojas(t + '-native.pdf'), b = hojas(t + '.pdf');
  const lin = execSync(`pdftotext -raw ${t}-native.pdf -`).toString().split('\n');
  const partidas = (await page.evaluate(() => cvState.experience.concat(cvState.education).map(e => e.period))).filter(p => !lin.some(l => l.includes(p)));
  if (b > a || partidas.length) mal++;
  console.log(`${fam} ${z}px: PDF ${a} hojas, Word ${b} | fechas partidas: ${partidas.length ? partidas.join(', ') : 'ninguna'}`);
}
console.log(mal ? `REVISAR: ${mal} combinaciones` : 'OK');
await browser.close();
