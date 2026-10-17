import fs from 'fs'; import path from 'path';
import { parse } from '@babel/parser'; import _traverse from '@babel/traverse';
export const traverse=_traverse.default;
export const root='D:/TrainningApp/cnc-track.vercel.app/src';
export const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):/\.tsx?$/.test(e.name)&&!e.name.endsWith('.d.ts')?[path.join(d,e.name)]:[]).sort();
export const rel=f=>f.split(path.sep).join('/').replace(root+'/','');
export const parseFile=src=>parse(src,{sourceType:'module',plugins:['jsx','typescript']});
// key of an English argument: string value, or template with {i} placeholders
export function keyOf(en, src){
  if(en.type==='StringLiteral') return {key:en.value, exprs:[]};
  if(en.type==='TemplateLiteral'){
    let key=''; en.quasis.forEach((q,i)=>{ key+=q.value.cooked; if(i<en.expressions.length) key+=`{${i}}`; });
    return {key, exprs:en.expressions.map(e=>src.slice(e.start,e.end))};
  }
  return null;
}
