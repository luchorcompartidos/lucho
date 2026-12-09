import { open } from './harness.mjs';
import fs from 'fs';
const file = process.argv[2], mode = process.argv[3] || 'full';
const { browser, page } = await open();
const before = await page.evaluate(() => JSON.parse(JSON.stringify(cvState)));
await page.evaluate(() => { setLayout('1-col'); setPalette('emerald'); cvState.fullName = 'X'; cvState.experience = []; renderCV(); });
await page.evaluate(m => { _pdfImpMode = m; }, mode);
await page.setInputFiles('#import-pdf-file', file);
await page.waitForFunction(() => !document.getElementById('reset-modal').classList.contains('hidden') || !_importing, null, { timeout: 60000 });
await page.waitForTimeout(500);
const msg = await page.evaluate(() => document.getElementById('confirm-text').textContent);
console.log('CONFIRM:', msg);
await page.evaluate(() => runConfirm());
await page.waitForTimeout(800);
const after = await page.evaluate(() => JSON.parse(JSON.stringify(cvState)));
const pick = o => ({ layout: o.layout, fontFamily: o.fontFamily, fontSize: o.fontSize, palette: o.palette, showPhoto: o.showPhoto, showCuil: o.showCuil, sectionOrder: o.sectionOrder.join(','), photo: String(o.photoUrl).slice(0, 40) });
console.log('CFG before', JSON.stringify(pick(before)));
console.log('CFG after ', JSON.stringify(pick(after)));
const keys = ['fullName', 'jobTitle', 'contactItems', 'profileSummary', 'experience', 'education', 'courses', 'skillsHard', 'skillsSoft', 'languages', 'references', 'sectionTitles', 'hiddenSections'];
const strip = v => JSON.parse(JSON.stringify(v, (k, x) => k === 'id' ? undefined : x));
for (const k of keys) {
  const a = JSON.stringify(strip(before[k])), b = JSON.stringify(strip(after[k]));
  if (a === b) console.log('  =', k); else console.log('  ≠', k, '\n     orig:', a.slice(0, 700), '\n     got :', b.slice(0, 700));
}
await page.screenshot({ path: 'out/imp-' + file.split('/').pop() + '-' + mode + '.png', fullPage: false });
await browser.close();
