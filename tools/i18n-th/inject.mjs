import fs from 'fs'; import {walk,root,rel,parseFile,keyOf,traverse} from './lib.mjs';
const keys=JSON.parse(fs.readFileSync('th/keys.json','utf8'));
const idOf=new Map(keys.map(k=>[k.key,k.id]));
const T={};
for(const f of ['t00','t01','t02','t03','t04','t05','t06','traw']) Object.assign(T,(await import(`./${f}.mjs`)).default);
const BS=String.fromCharCode(92); const esc=s=>s.split(BS).join(BS+BS).split('`').join(BS+'`').split('${').join(BS+'${');
let done=0, missing=new Set(), rawSkip=[], badPh=[];
for(const f of walk(root)){
  const src=fs.readFileSync(f,'utf8'); const ast=parseFile(src); const ins=[];
  traverse(ast,{CallExpression(p){
    const c=p.node.callee; if(c.type!=='Identifier'||c.name!=='tr'||p.node.arguments.length!==2) return;
    const en=p.node.arguments[1]; const k=keyOf(en,src); if(!k) return;
    const id=idOf.get(k.key); if(id===undefined) return;
    const t=T[id]; if(t===undefined){ missing.add(id); return; }
    let code;
    if(typeof t==='object'){
      if(JSON.stringify(k.exprs)!==JSON.stringify(keys[id].exprs)){ rawSkip.push(`${rel(f)}:${p.node.loc.start.line} #${id}`); return; }
      code=t.raw;
    } else if(k.exprs.length===0) code=JSON.stringify(t);
    else {
      let out='', last=0; const re=/\{(\d+)\}/g; let m;
      while((m=re.exec(t))){ const i=+m[1]; if(i>=k.exprs.length){ badPh.push(`#${id}`); return; } out+=esc(t.slice(last,m.index))+'${'+k.exprs[i]+'}'; last=re.lastIndex; }
      out+=esc(t.slice(last)); code='`'+out+'`';
    }
    ins.push([en.end,', '+code]); done++;
  }});
  if(ins.length){ let s=src; for(const [pos,code] of ins.sort((a,b)=>b[0]-a[0])) s=s.slice(0,pos)+code+s.slice(pos); fs.writeFileSync(f,s); }
}
console.log('injected',done,'missing ids',[...missing].sort((a,b)=>a-b).join(','),'\nrawSkip',rawSkip,'\nbadPlaceholders',badPh);
