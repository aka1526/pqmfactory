import fs from 'fs'; import {walk,root,rel,parseFile,keyOf,traverse} from './lib.mjs';
const keys=[]; const seen=new Map(); const other=[];
for(const f of walk(root)){
  const src=fs.readFileSync(f,'utf8'); const ast=parseFile(src);
  traverse(ast,{CallExpression(p){
    const c=p.node.callee; if(c.type!=='Identifier'||c.name!=='tr'||p.node.arguments.length!==2) return;
    const en=p.node.arguments[1]; const k=keyOf(en,src);
    if(!k){ other.push(`${rel(f)}:${p.node.loc.start.line} ${src.slice(p.node.start,p.node.end).replace(/\s+/g,' ').slice(0,200)}`); return; }
    if(!seen.has(k.key)){ seen.set(k.key,keys.length); keys.push({id:keys.length,file:rel(f),key:k.key,exprs:k.exprs}); }
  }});
}
fs.writeFileSync('th/keys.json',JSON.stringify(keys));
let out=[],file=null;
for(const k of keys){
  if(k.file!==file){ file=k.file; out.push(`## ${file}`); }
  let t=k.key.replace(/\n/g,'\n');
  k.exprs.forEach((e,i)=>{ const s=e.replace(/\s+/g,' '); t=t.replace(`{${i}}`,`{${i}:${s.length>38?s.slice(0,38)+'…':s}}`); });
  out.push(`${k.id}\t${t}`);
}
const per=330; let n=0;
for(let i=0;i<out.length;i+=per) fs.writeFileSync(`th/list${String(n++).padStart(2,'0')}.txt`,out.slice(i,i+per).join('\n'));
fs.writeFileSync('th/other.txt',other.join('\n'));
console.log('keys',keys.length,'lists',n,'other',other.length);
