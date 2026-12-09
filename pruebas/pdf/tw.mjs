import {compile} from '/opt/npm-tools/node_modules/tailwindcss/dist/lib.mjs';
import fs from 'fs';import path from 'path';
const html=fs.readFileSync(process.argv[2],'utf8');
const cands=new Set(html.split(/[\s"'`<>=;{}\\]+/).filter(Boolean));
const base='/opt/npm-tools/node_modules/tailwindcss/';
const c=await compile('@import "tailwindcss";',{base,loadStylesheet:async(id,b)=>{const p=id==='tailwindcss'?base+'index.css':path.resolve(b,id);return {content:fs.readFileSync(p.endsWith('.css')?p:p+'.css','utf8'),base:path.dirname(p),path:p};}});
fs.writeFileSync(process.argv[3],c.build([...cands]));
