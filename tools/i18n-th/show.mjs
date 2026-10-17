import fs from 'fs';
const keys=JSON.parse(fs.readFileSync('th/keys.json','utf8'));
for(const id of process.argv.slice(2).map(Number)){ const k=keys[id]; console.log(`#${id} [${k.file}]\n  ${k.key}`); k.exprs.forEach((e,i)=>console.log(`   {${i}} = ${e.replace(/\s+/g,' ')}`)); }
