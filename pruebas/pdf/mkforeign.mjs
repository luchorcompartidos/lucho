import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage(); await p.goto(new URL('./foreign.html', import.meta.url).href); await p.pdf({ path: 'out/foreign.pdf', format: 'A4' }); await b.close();
