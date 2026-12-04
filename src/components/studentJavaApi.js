import {parseJavaApi,apiMembers} from '../../shared/lab-game-v2/editor/apiSyntax.js';
import {swingRuntimeFiles} from '../data/swingRuntime.js';
import {jdkBaseApiFiles} from '../data/jdkBaseApi.js';

// Katalog API dla podpowiedzi: bazowe typy JDK (String/Math/Double/...)
// + cała przestrzeń swingx (JFrame, JButton, layouty) parsowana z runtime.
const baseApi = (() => {
  const catalog = parseJavaApi({ ...jdkBaseApiFiles, ...swingRuntimeFiles });
  for (const [file, source] of Object.entries({ ...jdkBaseApiFiles, ...swingRuntimeFiles })) {
    const owner = file.replace('.java', '');
    const entry = catalog[owner];
    if (!entry) continue;
    const isIface = /\binterface\s/.test(source);
    const seen = new Set(entry.members.map(m => m.name));
    const add = (name, type) => {
      if (!/^[A-Z][A-Z\d_]*$/.test(name) || seen.has(name)) return;
      seen.add(name);
      entry.members.push({ name, signature: `static final ${type} ${name}`, kind: 'field', static: true });
    };
    // Stałe w deklaracjach zbiorczych `int A=0, B=1, C=2` — parseJavaApi łapie
    // tylko pierwszą nazwę; doklejamy resztę wg konwencji CAPS_CASE.
    if (isIface) {
      for (const d of source.matchAll(/\b(?:int|String|long|double|boolean|float)\s+([^;{}()]+);/g))
        for (const n of d[1].matchAll(/(\w+)\s*=/g)) add(n[1], 'int');
      for (const m of entry.members) if (m.kind === 'field') m.static = true;
    } else {
      for (const d of source.matchAll(/\bfinal\s+([\w<>\[\].]+)\s+([^;{}()]+);/g))
        for (const n of d[2].matchAll(/([A-Z][A-Z\d_]*)\s*=/g)) add(n[1], d[1]);
      // Stałe (CAPS) i wszystkie pola stubów JDK to static final.
      for (const m of entry.members)
        if (m.kind === 'field' && (/^[A-Z][A-Z\d_]*$/.test(m.name) || jdkBaseApiFiles[file])) m.static = true;
    }
  }
  // `implements WindowConstants` itd. — stałe interfejsu doklejamy do klasy,
  // żeby podpowiedzi typu `JFrame.EXIT_ON_CLOSE` działały.
  for (const [file, source] of Object.entries(swingRuntimeFiles)) {
    const owner = file.replace('.java', '');
    if (!catalog[owner]) continue;
    for (const im of source.matchAll(/implements\s+([\w$.,\s]+?)[\s{]/g))
      for (const iface of im[1].split(',').map(s => s.trim()))
        if (catalog[iface]) catalog[owner].members.push(...catalog[iface].members.filter(mm => mm.kind === 'field'));
  }
  return catalog;
})();
// parseJavaApi nie oznacza static — post-process wyżej nadaje m.static;
// resztę rozpoznajemy po słowie `static` w tekście sygnatury.
const baseMembers = (owner) => apiMembers(baseApi, owner)
  .filter(m => m.kind !== 'constructor')
  .map(m => ({ name: m.name, type: '', parameters: m.parameters ?? [], kind: m.kind, signature: m.signature ?? m.name, static: m.static ?? /\bstatic\b/.test(m.signature ?? '') }));

export function maskJava(source) {
  return source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,text=>text.replace(/[^\n]/g,' '));
}
function closeBrace(source,start) {
  let depth=1;
  for(let i=start+1;i<source.length;i++){if(source[i]==='{')depth++;if(source[i]==='}'&&!--depth)return i;}
  return source.length;
}
export function studentJavaApi(files) {
  const catalog={};
  for(const [file,source] of Object.entries(files)) {
    const masked=maskJava(source);
    for(const cls of masked.matchAll(/\b(class|interface)\s+(\w+)(?:\s+extends\s+(\w+))?[^{}]*\{/g)) {
      const start=cls.index+cls[0].length,end=closeBrace(masked,start-1),members=[];
      let headerStart=start;
      for(let i=start;i<end;i++) {
        if(masked[i]!=='{'&&masked[i]!==';')continue;
        const header=masked.slice(headerStart,i).replace(/@\w+(?:\([^)]*\))?/g,'').trim();
        const method=header.match(/^(?:(?:public|private|protected|static|final|abstract|synchronized|default)\s+)*(?:([\w<>?,.\[\]]+)\s+)?(\w+)\s*\(([^()]*)\)(?:\s+throws\s+[\w., ]+)?$/);
        if(method)members.push({name:method[2],type:method[1]||cls[2],parameters:method[3].split(',').map(p=>p.trim()).filter(Boolean),kind:method[2]===cls[2]?'constructor':'method',signature:header,private:/\bprivate\b/.test(header),static:/\bstatic\b/.test(header),default:/\bdefault\b/.test(header),offset:headerStart});
        else {
          const field=header.match(/^(?:(?:public|private|protected|static|final|volatile|transient)\s+)*([\w<>?,.\[\]]+)\s+(\w+)\s*(?:=[\s\S]*)?$/);
          if(field)members.push({name:field[2],type:field[1],kind:'field',signature:header.split('=')[0].trim(),private:/\bprivate\b/.test(header),static:/\bstatic\b/.test(header),offset:headerStart});
        }
        if(masked[i]==='{')i=closeBrace(masked,i);
        headerStart=i+1;
      }
      const declaration=cls[0];
      const inherited=(text)=>text?.split(',').map(s=>s.trim().match(/^[A-Za-z_$][\w$.]*/)?.[0]?.split('.').at(-1)).filter(Boolean)??[];
      const interfaces=cls[1]==='interface'
        ? inherited(declaration.match(/\bextends\s+([\w$.,\s]+?)(?=\s*\{)/)?.[1])
        : inherited(declaration.match(/\bimplements\s+([\w$.,\s]+?)(?=\s*\{)/)?.[1]);
      catalog[cls[2]]={name:cls[2],kind:cls[1],parent:cls[3],interfaces,file,start:cls.index,bodyStart:start,end,members};
    }
  }
  return catalog;
}
const baseInterfaceApi=studentJavaApi(Object.fromEntries(
  Object.entries({...jdkBaseApiFiles,...swingRuntimeFiles}).filter(([,source])=>/\binterface\s+\w+/.test(source))
));
export function studentMembers(catalog,owner,includePrivate=false) {
  const members=[],visited=new Set();
  while(catalog[owner]&&!visited.has(owner)) {
    visited.add(owner);members.push(...catalog[owner].members.filter(m=>m.kind!=='constructor'&&(!m.private||includePrivate)));
    owner=catalog[owner].parent;includePrivate=false;
  }
  return members;
}

function methodKey(method) {
  const types=(method.parameters??[]).map(parameter=>parameter
    .replace(/@[\w$.]+(?:\([^)]*\))?\s*/g,'')
    .replace(/\bfinal\s+/g,'').trim().replace(/\s+[A-Za-z_$][\w$]*$/,'').replace(/\.\.\./g,'[]')
    .replace(/<[^<>]*>/g,'').replace(/\s+/g,''));
  return `${method.name}(${types.join(',')})`;
}

function requiredInterfaceMethods(catalog,owner) {
  const available={...baseInterfaceApi,...catalog};
  const required=new Map(),seenInterfaces=new Set();
  const visit=iface=>{
    if(seenInterfaces.has(iface)||!available[iface])return;
    seenInterfaces.add(iface);
    for(const parent of available[iface].interfaces??[])visit(parent);
    for(const method of available[iface].members) {
      if(method.kind==='method'&&!method.private&&!method.static)required.set(methodKey(method),method.default?null:method);
    }
  };
  const seenClasses=new Set();
  while(catalog[owner]&&!seenClasses.has(owner)) {
    seenClasses.add(owner);
    for(const iface of catalog[owner].interfaces??[])visit(iface);
    owner=catalog[owner].parent;
  }
  const implemented=new Set();
  for(const method of studentMembers(catalog,[...seenClasses][0],true))
    if(method.kind==='method')implemented.add(methodKey(method));
  const emitted=new Set();
  return [...required.values()].filter(Boolean).filter(method=>{
    const key=methodKey(method);
    if(implemented.has(key)||emitted.has(key))return false;
    emitted.add(key);return true;
  });
}

function implementationCompletion(method,hasPublicModifier=false,hasReturnType=false,hasOverride=false) {
  const parameters=(method.parameters??[]).map((parameter,index)=>{
    const cleaned=parameter.replace(/@[\w$.]+(?:\([^)]*\))?\s*/g,'').replace(/\bfinal\s+/g,'').trim();
    const match=cleaned.match(/^(.+?)\s+([A-Za-z_$][\w$]*)$/);
    return match?`${match[1]} \${${index+1}:${match[2]}}`:`${cleaned} \${${index+1}:arg${index+1}}`;
  });
  const returnType=method.type??'void';
  const stub=returnType==='void'?'':`\n\t\treturn ${/^(?:boolean)$/.test(returnType)?'false':/^(?:byte|short|int|long|float|double|char)$/.test(returnType)?'0':'null'};`;
  const body=`{\n\t$0${stub}\n\t}`;
  const prefix=hasReturnType?'':hasPublicModifier?returnType+' ':(hasOverride?'':'@Override\n')+'public '+returnType+' ';
  return {label:method.name,type:'method',detail:`Implementuj: ${method.signature}`,insertText:`${prefix}${method.name}(${parameters.join(', ')}) ${body}`,snippet:true};
}
const LOCAL_TYPE = /\b(?:final\s+)?((?:int|long|double|float|boolean|char|byte|short|String|var|[A-Z][\w$]*)(?:<[\w$?, <>]*>)?(?:\[\])*)\s+([a-zA-Z_$][\w$]*)\s*(?=[=;,):\[])/g;
const NOT_PARAM_OWNER = new Set(['if','for','while','catch','switch','synchronized','try','new','return','throw','assert','case','do','else']);

// Zmienne i parametry widoczne w miejscu kursora.
// masked = maskJava tekstu PRZED kursorem (bez dopisywanego słowa).
export function localVariables(masked) {
  const n = masked.length;
  const brace = new Int32Array(n + 1), paren = new Int32Array(n + 1);
  for (let i = 0, b = 0, p = 0; i < n; i++) {
    const c = masked[i];
    if (c === '{') b++; else if (c === '}') b--;
    if (c === '(') p++; else if (c === ')') p--;
    brace[i + 1] = b; paren[i + 1] = p;
  }
  const parenEnd = (from, level) => {
    for (let d = paren[from], i = from; i < n; i++) {
      if (masked[i] === '(') d++;
      else if (masked[i] === ')' && --d < level) return i;
    }
    return n;
  };
  const locals = new Map();
  for (const m of masked.matchAll(LOCAL_TYPE)) {
    const d = m.index;
    let scopeEnd = n, param = false;
    if (paren[d] > 0) {
      // Deklaracja w nagłówku (parametr metody, zmienna pętli/catch):
      // zasięg = blok {} albo pojedyncza instrukcja po zamykającym ')'.
      const close = parenEnd(d, paren[d]);
      let j = close + 1; while (masked[j] === ' ') j++;
      const stmtEnd = masked.indexOf(';', j);
      scopeEnd = masked[j] === '{' ? closeBrace(masked, j) : (stmtEnd === -1 ? n : stmtEnd + 1);
      let o = d; while (o > 0 && !(masked[o] === '(' && paren[o] === paren[d] - 1)) o--;
      const owner = masked.slice(0, o).match(/([\w$]+)\s*$/)?.[1];
      param = !!owner && !NOT_PARAM_OWNER.has(owner);
    } else {
      // Zwykła deklaracja — zasięg kończy się z zamknięciem jej bloku {}.
      for (let j = d + 1; j <= n; j++) if (brace[j] < brace[d]) { scopeEnd = j; break; }
    }
    if (scopeEnd >= n) locals.set(m[2], { name: m[2], type: m[1], param });
  }
  return [...locals.values()];
}

export function studentCompletionItems(files,source,prefix) {
  const catalog=studentJavaApi({...files,'__active.java':source}),masked=maskJava(prefix);
  const receiver=masked.match(/(\w+)\s*\.\s*$/)?.[1];
  let owner=masked.match(/(?:requireComponent|getComponent)\(\s*(\w+)\.class\s*\)\.\s*$/)?.[1];
  const items=members=>members.map(m=>({label:m.name,type:m.kind==='field'?'variable':'method',detail:m.signature,
    insertText:m.kind==='method'?`${m.name}(${m.parameters.map((p,i)=>'${'+(i+1)+':'+p.split(/\s+/).at(-1)+'}').join(', ')})`:m.name,snippet:m.kind==='method'}));
  const activeClasses=Object.values(catalog).filter(c=>c.file==='__active.java'&&c.kind==='class'&&c.start<=prefix.length&&c.end>=prefix.length);
  const currentEntry=activeClasses.sort((a,b)=>b.start-a.start)[0];
  const currentClass=currentEntry?.name;
  const inClassBody=currentEntry&&(()=>{let depth=0;for(const c of maskJava(prefix.slice(currentEntry.bodyStart))){if(c==='{')depth++;else if(c==='}')depth--;}return depth===0;})();
  const declaration=currentEntry?masked.slice(currentEntry.bodyStart).split(/[;{}]/).at(-1).trim():'';
  const header=declaration.replace(/@Override\b/g,'').trim();
  const hasPublicModifier=/^public(?:\s|$)/.test(header);
  const typedReturnType=header.match(/^public\s+([\w$<>.,\[\]?\s]+)$/)?.[1].replace(/\s/g,'');
  const hasOverride=/@Override\b/.test(declaration);
  const locals=localVariables(masked);
  if(!receiver&&!owner){
    const localNames=new Set(locals.map(v=>v.name));
    return [
      ...locals.map(v=>({label:v.name,type:'variable',detail:v.param?`Parametr · ${v.type}`:`Zmienna · ${v.type}`,insertText:v.name})),
      ...Object.keys(catalog).map(label=>({label,type:'class',detail:`Klasa projektu · ${catalog[label].file}`,insertText:label})),
      ...Object.keys(baseApi).map(label=>({label,type:'class',detail:'API · JDK/Swing',insertText:label})),
      ...(/\bnew\s+$/.test(masked)?[]:items(studentMembers(catalog,currentClass,true)).filter(it=>!localNames.has(it.label))),
      ...(inClassBody?requiredInterfaceMethods(catalog,currentClass).filter(method=>!typedReturnType||method.type.replace(/\s/g,'')===typedReturnType).map(method=>implementationCompletion(method,hasPublicModifier,Boolean(typedReturnType),hasOverride)):[]),
    ];
  }
  if(receiver==='this')owner=currentClass;
  else if(receiver){
    const local=[...locals].reverse().find(v=>v.name===receiver);
    if(local){
      if(/\[\]/.test(local.type))return [{label:'length',type:'variable',detail:'Długość tablicy',insertText:'length'}];
      owner=local.type.replace(/<[\s\S]*?>/,'').replace(/\[\]*/g,'');
    }
    else if(catalog[receiver])owner=receiver;
    // Statyczny dostęp do klasy JDK/Swing: Double.parseDouble, Math.round,
    // JFrame.EXIT_ON_CLOSE — receiver nie jest zmienną ani klasą projektu.
    else if(baseApi[receiver])owner=receiver;
    else owner=[...masked.matchAll(new RegExp(`\\b([\\w$]+)(?:<[^;{}]+>)?\\s+${receiver}\\s*(?=[=;,):\\[])`,'g'))].filter(m=>!new Set(['return','throw','new','case','yield','instanceof','extends','implements','class','interface']).has(m[1])).at(-1)?.[1];
  }
  // Klasa jako receiver (projekt, JDK lub swingx) → tylko składowe static.
  const receiverIsClass=!!(catalog[receiver]||baseApi[receiver]&&!locals.some(v=>v.name===receiver));
  const ownMembers=studentMembers(catalog,owner,receiver==='this');
  const members=ownMembers.length?ownMembers:(owner&&baseApi[owner]?baseMembers(owner):[]);
  return items(members.filter(m=>!receiverIsClass||m.static));
}
