// De-minify + split the Vite bundle into Next.js / TypeScript modules.
import fs from 'fs';
import path from 'path';
import { parse } from '@babel/parser';
import _traverse from '@babel/traverse';
import _generate from '@babel/generator';
import * as t from '@babel/types';
import names1 from './names1.mjs';
import names2 from './names2.mjs';
import names3 from './names3.mjs';
import FILES from './files.mjs';

const traverse = _traverse.default;
const generate = _generate.default;
const OUT = process.argv[2] || 'out/src';
const src = fs.readFileSync('bundle.pretty.js', 'utf8');
const ast = parse(src, { sourceType: 'module' });
const program = ast.program;

// ---------- external import tables ----------
const CHUNK = {
  t: ['create', 'zustand'],
  n: ['useFrame', '@react-three/fiber'],
  a: ['useThree', '@react-three/fiber'],
  l: ['Canvas', '@react-three/fiber'],
  o: ['CameraControls', '@react-three/drei'],
  s: ['Html', '@react-three/drei'],
  u: ['PerformanceMonitor', '@react-three/drei'],
  c: ['CameraControlsImpl', 'camera-controls', 'default'],
};
const THREE = {
  f: 'MeshBasicMaterial', p: 'MathUtils', m: 'SRGBColorSpace', h: 'PlaneGeometry', ee: 'Shape', g: 'Points',
  _: 'Object3D', te: 'Matrix4', ne: 'PointsMaterial', re: 'LatheGeometry', ie: 'RepeatWrapping', ae: 'RingGeometry',
  oe: 'ShapeGeometry', se: 'SphereGeometry', ce: 'DynamicDrawUsage', le: 'IcosahedronGeometry', ue: 'BufferGeometry',
  de: 'CircleGeometry', fe: 'TorusGeometry', pe: 'CylinderGeometry', me: 'ConeGeometry', v: 'MeshStandardMaterial',
  he: 'Mesh', ge: 'CanvasTexture', ve: 'Vector2', ye: 'BoxGeometry', be: 'Color', xe: 'ShaderMaterial', Se: 'Vector3',
  Ce: 'BufferAttribute', Te: 'CatmullRomCurve3', Ee: 'ExtrudeGeometry', De: 'LineSegments', Oe: 'InstancedMesh',
  ke: 'Float32BufferAttribute', Ae: 'Quaternion',
};
const THREE_EXTRA = {
  _e: ['RoundedBoxGeometry', 'three/examples/jsm/geometries/RoundedBoxGeometry.js'],
  we: ['mergeGeometries', 'three/examples/jsm/utils/BufferGeometryUtils.js'],
};
const EXTERNAL = {}; // finalName -> {source, kind:'named'|'default'|'ns'}
for (const [k, [nm, srcMod, kind]] of Object.entries(CHUNK)) EXTERNAL[nm] = { source: srcMod, kind: kind || 'named' };
for (const nm of Object.values(THREE)) EXTERNAL[nm] = { source: 'three', kind: 'named' };
for (const [nm, srcMod] of Object.values(THREE_EXTRA)) EXTERNAL[nm] = { source: srcMod, kind: 'named' };
EXTERNAL.THREE = { source: 'three', kind: 'ns' };

// ---------- 1. split multi-declarator var statements ----------
program.body = program.body.flatMap((st) => {
  if (st.type === 'VariableDeclaration' && st.declarations.length > 1) {
    return st.declarations.map((d) => {
      const n = t.variableDeclaration(st.kind, [d]);
      n.loc = { start: d.loc.start, end: d.loc.end };
      return n;
    });
  }
  return [st];
});
const lineOf = (st) => st.loc.start.line;
const fileOf = (line) => {
  for (const [a, b, p] of FILES) if (line >= a && line <= b) return p;
  return null;
};

// ---------- 2. lucide icons ----------
const pascal = (s) => s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const iconDefs = {}; // dataVar -> icon name
const ICONS = {}; // binding -> lucide import name
for (const st of program.body) {
  if (st.type !== 'VariableDeclaration') continue;
  const d = st.declarations[0];
  if (!fileOf(lineOf(st))?.startsWith('__drop_lucide__')) continue;
  if (d.init?.type === 'ObjectExpression') {
    const nameProp = d.init.properties.find((p) => p.key?.name === 'name');
    if (nameProp && nameProp.value.type === 'TemplateLiteral') iconDefs[d.id.name] = nameProp.value.quasis[0].value.cooked;
  } else if (d.init?.type === 'CallExpression' && d.init.callee.name === 'Z' && d.init.arguments[0]?.type === 'Identifier') {
    const nm = iconDefs[d.init.arguments[0].name];
    if (nm) ICONS[d.id.name] = pascal(nm) + 'Icon';
  }
}
console.log('icons:', Object.keys(ICONS).length);
for (const nm of Object.values(ICONS)) EXTERNAL[nm] = { source: 'lucide-react', kind: 'named' };

// ---------- 3. renames (two-phase to avoid collisions) ----------
const RENAME = { ...names1, ...names2, ...names3 };
for (const [k, [nm]] of Object.entries(CHUNK)) RENAME[k] = nm;
for (const [k, nm] of Object.entries(THREE)) RENAME[k] = nm;
for (const [k, [nm]] of Object.entries(THREE_EXTRA)) RENAME[k] = nm;
RENAME.i = 'THREE';
RENAME.y = '__React__';
RENAME.b = '__JSXR__';
for (const [k, nm] of Object.entries(ICONS)) RENAME[k] = nm;
{
  const seen = new Map();
  for (const [k, v] of Object.entries(RENAME)) {
    if (seen.has(v)) throw new Error(`duplicate target name ${v} for ${k} and ${seen.get(v)}`);
    seen.set(v, k);
  }
}
let programPath;
traverse(ast, {
  Program(p) {
    programPath = p;
    p.stop();
  },
});
const scope = programPath.scope;
const missingName = [];
for (const name of Object.keys(scope.bindings)) {
  if (!(name in RENAME)) {
    const b = scope.bindings[name];
    const line = b.path.node.loc?.start.line ?? b.path.parentPath?.node.loc?.start.line;
    const f = fileOf(line || 0);
    if (f && !f.startsWith('__drop')) missingName.push(`${name}@${line}`);
  }
}
if (missingName.length) console.log('UNNAMED top-level bindings:', missingName.join(' '));
// single-pass rename of program-scope bindings (scope.rename is far too slow for ~1500 names)
{
  const topBindings = new Set(Object.keys(scope.bindings).filter((n) => n in RENAME));
  const isTop = (p, name) => {
    const b = p.scope.getBinding(name);
    return b && b.scope === scope && topBindings.has(name);
  };
  traverse(ast, {
    Identifier(p) {
      const name = p.node.name;
      if (!topBindings.has(name)) return;
      if ((p.parentPath.isMemberExpression({ property: p.node }) || p.parentPath.isOptionalMemberExpression({ property: p.node })) && !p.parent.computed) return;
      if (p.parentPath.isObjectProperty({ key: p.node }) && !p.parent.computed && p.parent.value !== p.node) return;
      if (p.parentPath.isClassMethod({ key: p.node }) || p.parentPath.isClassProperty({ key: p.node }) || p.parentPath.isObjectMethod({ key: p.node })) return;
      if (!isTop(p, name)) return;
      if (p.parentPath.isObjectProperty({ value: p.node }) && p.parent.shorthand) {
        p.parent.shorthand = false;
        p.parent.key = t.identifier(name);
      }
      p.node.name = RENAME[name];
    },
  });
  scope.crawl();
}

// ---------- 4. transforms: React members, sequence callees, template literals, JSX ----------
const reactUsed = new Set();
let usesFragmentWithKey = false;
function toJsxName(node) {
  if (node.type === 'StringLiteral') return t.jsxIdentifier(node.value);
  if (node.type === 'Identifier') return t.jsxIdentifier(node.name);
  if (node.type === 'MemberExpression' && !node.computed) return t.jsxMemberExpression(toJsxName(node.object), t.jsxIdentifier(node.property.name));
  return null;
}
const safeText = (s) => /^[^{}<>\n\r]*$/.test(s) && s === s.trim() && s.length > 0 && !/^\s|\s$/.test(s);
function toChild(node) {
  if (t.isJSXElement(node) || t.isJSXFragment(node)) return node;
  if (t.isStringLiteral(node)) return safeText(node.value) ? t.jsxText(node.value) : t.jsxExpressionContainer(node);
  if (t.isNullLiteral(node) || (t.isUnaryExpression(node) && node.operator === 'void')) return null;
  if (t.isSpreadElement(node)) return t.jsxExpressionContainer(node.argument);
  return t.jsxExpressionContainer(node);
}
function jsxTransform(path) {
  const { node } = path;
  let callee = node.callee;
  if (t.isSequenceExpression(callee) && callee.expressions.length === 2) callee = callee.expressions[1];
  if (!t.isMemberExpression(callee) || !t.isIdentifier(callee.object, { name: '__JSXR__' })) return;
  const fn = callee.property.name;
  if (fn !== 'jsx' && fn !== 'jsxs') return;
  const [typeArg, propsArg, keyArg] = node.arguments;
  const isFragment = t.isMemberExpression(typeArg) && t.isIdentifier(typeArg.object, { name: '__JSXR__' }) && typeArg.property.name === 'Fragment';
  const attrs = [];
  let children = [];
  if (t.isObjectExpression(propsArg)) {
    for (const prop of propsArg.properties) {
      if (t.isSpreadElement(prop)) {
        attrs.push(t.jsxSpreadAttribute(prop.argument));
        continue;
      }
      if (!t.isObjectProperty(prop) || prop.computed) return; // bail
      const key = t.isIdentifier(prop.key) ? prop.key.name : t.isStringLiteral(prop.key) ? prop.key.value : null;
      if (key === null || !/^[A-Za-z_][\w-]*$/.test(key)) return;
      let val = prop.value;
      if (key === 'children') {
        children = t.isArrayExpression(val) ? val.elements.filter(Boolean) : [val];
        continue;
      }
      let attrVal;
      if (t.isStringLiteral(val) && !/["\n\r]/.test(val.value)) attrVal = t.stringLiteral(val.value);
      else if (t.isBooleanLiteral(val) && val.value === true) attrVal = null;
      else attrVal = t.jsxExpressionContainer(val);
      attrs.push(t.jsxAttribute(t.jsxIdentifier(key), attrVal));
    }
  } else if (propsArg && !t.isNullLiteral(propsArg)) {
    attrs.push(t.jsxSpreadAttribute(propsArg));
  }
  if (keyArg) attrs.push(t.jsxAttribute(t.jsxIdentifier('key'), t.jsxExpressionContainer(keyArg)));
  const kids = children.map(toChild).filter(Boolean);
  if (isFragment) {
    if (attrs.length === 0) {
      path.replaceWith(t.jsxFragment(t.jsxOpeningFragment(), t.jsxClosingFragment(), kids));
      return;
    }
    usesFragmentWithKey = true;
    reactUsed.add('Fragment');
    const nm = t.jsxIdentifier('Fragment');
    path.replaceWith(t.jsxElement(t.jsxOpeningElement(nm, attrs, kids.length === 0), kids.length ? t.jsxClosingElement(nm) : null, kids, kids.length === 0));
    return;
  }
  if (t.isIdentifier(typeArg) && /^[a-z]/.test(typeArg.name)) {
    const b = path.scope.getBinding(typeArg.name);
    if (b && b.scope !== scope) {
      const nu = 'Comp' + typeArg.name.toUpperCase();
      b.scope.rename(typeArg.name, nu);
      lowerTags.add(`${typeArg.name}->${nu}`);
    } else lowerTags.add(typeArg.name);
  }
  const name = toJsxName(typeArg);
  if (!name) return;
  const selfClosing = kids.length === 0;
  path.replaceWith(t.jsxElement(t.jsxOpeningElement(name, attrs, selfClosing), selfClosing ? null : t.jsxClosingElement(t.cloneNode(name)), kids, selfClosing));
}
const lowerTags = new Set();
// readability cleanups (before JSX conversion)
const seqToStmts = (ex) => [...ex.slice(0, -1).map((e) => t.expressionStatement(e)), ex[ex.length - 1]];
traverse(ast, {
  UnaryExpression(p) {
    if (p.node.operator === '!' && t.isNumericLiteral(p.node.argument)) p.replaceWith(t.booleanLiteral(p.node.argument.value === 0));
    else if (p.node.operator === 'void' && t.isNumericLiteral(p.node.argument, { value: 0 })) p.replaceWith(t.identifier('undefined'));
  },
  ExpressionStatement(p) {
    if (!t.isSequenceExpression(p.node.expression)) return;
    const stmts = p.node.expression.expressions.map((e) => t.expressionStatement(e));
    stmts.forEach((n) => (n.loc = p.node.loc));
    if (p.parentPath.isBlockStatement() || p.parentPath.isProgram()) p.replaceWithMultiple(stmts);
    else p.replaceWith(t.blockStatement(stmts));
  },
  ReturnStatement(p) {
    if (!t.isSequenceExpression(p.node.argument)) return;
    const parts = seqToStmts(p.node.argument.expressions);
    const stmts = [...parts.slice(0, -1), t.returnStatement(parts[parts.length - 1])];
    if (p.parentPath.isBlockStatement()) p.replaceWithMultiple(stmts);
    else p.replaceWith(t.blockStatement(stmts));
  },
  ArrowFunctionExpression(p) {
    if (!t.isSequenceExpression(p.node.body)) return;
    const parts = seqToStmts(p.node.body.expressions);
    p.node.body = t.blockStatement([...parts.slice(0, -1), t.returnStatement(parts[parts.length - 1])]);
  },
  VariableDeclaration(p) {
    if (p.node.declarations.length > 1 && (p.parentPath.isBlockStatement() || p.parentPath.isProgram()))
      p.replaceWithMultiple(p.node.declarations.map((d) => Object.assign(t.variableDeclaration(p.node.kind, [d]), { loc: p.node.loc })));
  },
});
traverse(ast, {
  TemplateLiteral(p) {
    if (p.node.expressions.length === 0 && !t.isTaggedTemplateExpression(p.parent)) {
      const v = p.node.quasis[0].value.cooked;
      if (v != null) p.replaceWith(t.stringLiteral(v));
    }
  },
  MemberExpression(p) {
    if (t.isIdentifier(p.node.object, { name: '__React__' }) && !p.node.computed) {
      reactUsed.add(p.node.property.name);
      p.replaceWith(t.identifier(p.node.property.name));
    }
  },
  CallExpression: {
    exit(p) {
      jsxTransform(p);
      const c = p.node.callee;
      if (t.isSequenceExpression(c) && c.expressions.length === 2 && t.isNumericLiteral(c.expressions[0])) p.node.callee = c.expressions[1];
    },
  },
});
if (lowerTags.size) console.log('WARNING lower-case component tags:', [...lowerTags].join(' '));
console.log('react apis:', [...reactUsed].join(' '));
for (const nm of reactUsed) EXTERNAL[nm] = { source: 'react', kind: 'named' };

// ---------- 4b. light TypeScript annotations ----------
const anyT = () => t.tsTypeAnnotation(t.tsAnyKeyword());
const isLoose = (n) => !n || t.isNullLiteral(n) || (t.isObjectExpression(n) && n.properties.length === 0) || (t.isArrayExpression(n) && n.elements.length === 0) || t.isIdentifier(n, { name: 'undefined' });
traverse(ast, {
  Function(p) {
    for (const prm of p.node.params) {
      if (t.isObjectPattern(prm) || t.isArrayPattern(prm)) prm.typeAnnotation = anyT();
      else if (t.isAssignmentPattern(prm)) {
        if (t.isObjectPattern(prm.left) || t.isArrayPattern(prm.left) || isLoose(prm.right)) prm.left.typeAnnotation = anyT();
      } else if (t.isRestElement(prm)) prm.typeAnnotation = t.tsTypeAnnotation(t.tsArrayType(t.tsAnyKeyword()));
    }
  },
  VariableDeclarator(p) {
    if (t.isIdentifier(p.node.id) && isLoose(p.node.init) && !p.parentPath.parentPath.isForXStatement()) p.node.id.typeAnnotation = anyT();
    else if ((t.isObjectPattern(p.node.id) || t.isArrayPattern(p.node.id)) && !p.parentPath.parentPath.isForXStatement()) p.node.id.typeAnnotation = anyT();
  },
  CallExpression(p) {
    if (t.isIdentifier(p.node.callee, { name: 'create' }) && p.scope.getBinding('create')?.scope === scope)
      p.node.typeParameters = t.tsTypeParameterInstantiation([t.tsAnyKeyword()]);
    if (t.isIdentifier(p.node.callee, { name: 'useThree' }) && p.node.arguments.length === 1 && t.isArrowFunctionExpression(p.node.arguments[0]) && !p.parentPath.isTSAsExpression()) {
      const inner = p.node;
      p.replaceWith(t.tsAsExpression(inner, t.tsAnyKeyword()));
      p.skip();
    }
  },
  ClassProperty(p) {
    if (isLoose(p.node.value) && !p.node.typeAnnotation) p.node.typeAnnotation = anyT();
  },
});
// ---------- 5. assign statements to files, compute references ----------
traverse(ast, { Program(p) { programPath = p; p.stop(); } });
programPath.scope.crawl();
const pscope = programPath.scope;
const declFile = {}; // top-level binding -> file
const fileStatements = new Map(); // file -> [statementPath]
for (const stPath of programPath.get('body')) {
  const f = fileOf(lineOf(stPath.node));
  if (!f || f.startsWith('__drop')) continue;
  if (!fileStatements.has(f)) fileStatements.set(f, []);
  fileStatements.get(f).push(stPath);
  for (const name of Object.keys(t.getBindingIdentifiers(stPath.node))) declFile[name] = f;
}
// references per statement: {eager:Set, deferred:Set}
function refsOf(stPath) {
  const eager = new Set(), deferred = new Set();
  stPath.traverse({
    Identifier(p) {
      if (!p.isReferencedIdentifier()) return;
      const name = p.node.name;
      const b = p.scope.getBinding(name);
      const isTop = b ? b.scope === pscope : false;
      if (!isTop && !(name in EXTERNAL)) return;
      if (b && b.scope === pscope && !(name in declFile) && !(name in EXTERNAL)) return; // dropped binding
      const fn = p.findParent((q) => q.isFunction() || q.isClassMethod() || q.isClassProperty() || q.isClassPrivateProperty());
      (fn && stPath.node !== fn.node ? deferred : fn && fn.node === stPath.node ? deferred : eager).add(name);
    },
    JSXIdentifier(p) {
      // component names used as JSX tags
      const name = p.node.name;
      if (!/^[A-Z]/.test(name)) return;
      if (p.parentPath.isJSXAttribute()) return;
      if (p.parentPath.isJSXMemberExpression() && p.parentPath.node.property === p.node) return;
      if (!(name in declFile) && !(name in EXTERNAL)) return;
      const fn = p.findParent((q) => q.isFunction());
      (fn ? deferred : eager).add(name);
    },
  });
  // a FunctionDeclaration statement: everything inside is deferred
  if (stPath.isFunctionDeclaration() || stPath.isClassDeclaration()) {
    for (const n of eager) deferred.add(n);
    eager.clear();
  }
  return { eager, deferred };
}
// ---------- 6. dependency graph + cycle / TDZ check ----------
const fileOrder = [...fileStatements.keys()];
const fileIndex = Object.fromEntries(fileOrder.map((f, i) => [f, i]));
const fileRefs = new Map();
for (const [f, sts] of fileStatements) {
  const eager = new Set(), deferred = new Set();
  for (const st of sts) {
    const r = refsOf(st);
    r.eager.forEach((n) => eager.add(n));
    r.deferred.forEach((n) => deferred.add(n));
  }
  fileRefs.set(f, { eager, deferred });
}
const warnings = [];
for (const [f, { eager, deferred }] of fileRefs) {
  for (const n of [...eager, ...deferred]) {
    const g = declFile[n];
    if (!g || g === f) continue;
    if (fileIndex[g] > fileIndex[f]) {
      // forward reference f -> g (g later). dangerous if g eagerly uses something from f
      const gEager = fileRefs.get(g).eager;
      const back = [...gEager].filter((m) => declFile[m] === f);
      warnings.push(`forward ref ${f} -> ${g} via ${n}${back.length ? ` ; ${g} EAGERLY uses ${back.join(',')} from ${f}  <-- TDZ RISK` : ''}`);
    }
  }
}
if (warnings.length) console.log(warnings.join('\n'));

// ---------- 7. emit files ----------
const exportedNames = new Set();
for (const [f, { eager, deferred }] of fileRefs) for (const n of [...eager, ...deferred]) if (declFile[n] && declFile[n] !== f) exportedNames.add(n);
fs.rmSync(OUT, { recursive: true, force: true });
for (const [f, sts] of fileStatements) {
  const { eager, deferred } = fileRefs.get(f);
  const needed = new Set([...eager, ...deferred]);
  // imports
  const byModule = new Map(); // source -> {named:Set, default:name, ns:name}
  const addImport = (source, kind, name) => {
    if (!byModule.has(source)) byModule.set(source, { named: new Set(), default: null, ns: null });
    const m = byModule.get(source);
    if (kind === 'named') m.named.add(name); else if (kind === 'default') m.default = name; else m.ns = name;
  };
  for (const n of needed) {
    if (n in EXTERNAL && !(n in declFile)) addImport(EXTERNAL[n].source, EXTERNAL[n].kind, n);
    else if (declFile[n] && declFile[n] !== f) addImport('@/' + declFile[n].replace(/\.tsx?$/, ''), 'named', n);
  }
  const body = [];
  const sortedModules = [...byModule.keys()].sort((a, b) => {
    const ea = a.startsWith('@/'), eb = b.startsWith('@/');
    if (ea !== eb) return ea ? 1 : -1;
    return a.localeCompare(b);
  });
  for (const source of sortedModules) {
    const m = byModule.get(source);
    const specs = [];
    if (m.default) specs.push(t.importDefaultSpecifier(t.identifier(m.default)));
    if (m.ns) specs.push(t.importNamespaceSpecifier(t.identifier(m.ns)));
    for (const n of [...m.named].sort()) specs.push(t.importSpecifier(t.identifier(n), t.identifier(n)));
    body.push(t.importDeclaration(specs, t.stringLiteral(source)));
  }
  for (const st of sts) {
    let node = st.node;
    if (t.isVariableDeclaration(node)) {
      const d = node.declarations[0];
      const b = pscope.getBinding(d.id.name);
      node.kind = b && b.constant ? 'const' : 'let';
    }
    const names = Object.keys(t.getBindingIdentifiers(node));
    const shouldExport = (t.isFunctionDeclaration(node) || t.isClassDeclaration(node) || t.isVariableDeclaration(node)) && names.length > 0;
    body.push(shouldExport ? t.exportNamedDeclaration(node, []) : node);
  }
  const fileAst = t.program(body, [], 'module');
  let code = generate(fileAst, { jsescOption: { minimal: true }, retainLines: false }).code;
  if (f === 'nuritrack-app.tsx') code = `'use client';\n` + code;
  const outPath = path.join(OUT, f);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  if (f.endsWith('.ts') && /<[A-Za-z]/.test(code) && /<\/|\/>/.test(code)) console.log('NOTE: JSX in .ts file', f);
  fs.writeFileSync(outPath, code);
}
console.log('files:', fileStatements.size, 'exported names:', exportedNames.size);
