// Prueba de «Guardar CV» (v0.23.2): baja el PDF o .docx y además un .zip con ese archivo + _DatosCV.json + _ConfiguracionCV.json
// Uso: node test_zip.mjs pdf   (o docx)  → deja las descargas en out/
import { open } from './harness.mjs';
const fmt = process.argv[2] || 'pdf';
const { browser, page } = await open();
const names = [];
page.on('download', async d => { const n = d.suggestedFilename(); names.push(n); await d.saveAs('out/' + n); });
await page.evaluate(f => saveCVAs(f), fmt);
await page.waitForTimeout(3000);
console.log('descargas:', names.join(' | '));
console.log('panel:', await page.evaluate(() => (document.querySelector('div.no-print[style*="bottom:64px"]') || {}).innerText || '(sin panel)'));
await browser.close();
