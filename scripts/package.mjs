// Keep PSB's checked-in pages and classic scripts intact. Test an isolated copy
// so installed dependencies and previous dist pages never enter the HTML audit.
import { cpSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url));
const temp=mkdtempSync(join(tmpdir(),'psb-'));
const entries=['index.html','404.html','access.js','arcade.js','loading.js','pages.js','shop.js',
  'arcade.css','pages.css','style.css','robots.txt','sitemap.xml'];
const checkOnly=process.argv.includes('--check');
if(!checkOnly) process.env.PSB_SITE_URL ||= 'https://pizzasupremebeing.com/';
entries.push('assets','accessibility','careers','cart','catering','home','menu','merch','order','privacy','terms','visit');
try {
  for(const entry of [...entries,'scripts']) cpSync(join(root,entry),join(temp,entry),{recursive:true});
  const run=name=>execFileSync(process.execPath,[join(temp,'scripts',name)],{stdio:'inherit',cwd:temp});
  if(process.env.PSB_SITE_URL) run('build.mjs');
  run('check.mjs');
  if(!checkOnly){
    const dist=join(root,'dist');
    rmSync(dist,{recursive:true,force:true});
    mkdirSync(dist,{recursive:true});
    for(const entry of entries) cpSync(join(temp,entry),join(dist,entry),{recursive:true});
  }
} finally {rmSync(temp,{recursive:true,force:true})}
