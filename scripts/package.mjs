// Keep PSB's checked-in pages and classic scripts intact. Test an isolated copy
// so installed dependencies and previous dist pages never enter the HTML audit.
import { cpSync, mkdtempSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url));
const temp=mkdtempSync(join(tmpdir(),'psb-'));
const entries=readdirSync(root).filter(name=>/\.(html|css|js|txt|xml)$/.test(name));
entries.push('assets','accessibility','careers','cart','catering','home','menu','merch','order','privacy','terms','visit');
try {
  for(const entry of [...entries,'scripts']) cpSync(join(root,entry),join(temp,entry),{recursive:true});
  const run=name=>execFileSync(process.execPath,[join(temp,'scripts',name)],{stdio:'inherit',cwd:temp});
  if(process.env.PSB_SITE_URL) run('build.mjs');
  run('check.mjs');
  if(!process.argv.includes('--check')){
    const dist=join(root,'dist');
    mkdirSync(dist,{recursive:true});
    for(const entry of entries) cpSync(join(temp,entry),join(dist,entry),{recursive:true});
  }
} finally {rmSync(temp,{recursive:true,force:true})}
