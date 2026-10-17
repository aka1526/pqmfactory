import fs from 'fs'; import path from 'path';
import { parse } from '@babel/parser'; import _traverse from '@babel/traverse'; import _generate from '@babel/generator'; import * as t from '@babel/types';
const traverse=_traverse.default, generate=_generate.default;
const root='D:/TrainningApp/cnc-track.vercel.app/src';
function walk(d){ return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.name.endsWith('.tsx')?[path.join(d,e.name)]:[]); }
let changed=0;
for(const f of walk(root)){
  const src=fs.readFileSync(f,'utf8');
  const ast=parse(src,{sourceType:'module',plugins:['jsx','typescript']});
  let n=0;
  traverse(ast,{JSXOpeningElement(p){
    const a=p.node.attributes; const ki=a.findIndex(x=>t.isJSXAttribute(x)&&x.name.name==='key'); const si=a.findIndex(x=>t.isJSXSpreadAttribute(x));
    if(ki>0&&si>=0&&si<ki){ const [k]=a.splice(ki,1); a.unshift(k); n++; }
  }});
  if(n){ fs.writeFileSync(f, generate(ast,{jsescOption:{minimal:true},retainLines:true}).code); changed++; console.log(f.replace(root,''),n); }
}
console.log('files changed',changed);
