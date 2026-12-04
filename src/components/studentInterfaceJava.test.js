// @vitest-environment node
import {it,expect} from 'vitest';
import {mkdtempSync,writeFileSync,readdirSync,existsSync,rmSync} from 'node:fs';
import {tmpdir,homedir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createJavaCompletionProvider} from './javaIntellisense.js';

it('generates compilable interface implementations, including a partially typed header',()=>{
 const monaco={languages:{CompletionItemKind:{Method:1,Field:2,Class:3},CompletionItemInsertTextRule:{InsertAsSnippet:4}}};
 const provider=createJavaCompletionProvider(monaco);
 const complete=(source,word='')=>provider.provideCompletionItems({getValue:()=>source,getOffsetAt:()=>source.length,getLineContent:()=>source.split('\n').at(-1),getWordUntilPosition:()=>({word,startColumn:1,endColumn:1})},{lineNumber:1,column:source.length+1}).suggestions.filter(item=>item.detail?.startsWith('Implementuj:'));
 const expand=text=>text.replace(/\$\{\d+:([^}]+)\}/g,'$1').replace(/\$\d+/g,'');
 const contract='interface Contract { boolean ready(int attempts); String name(String firstName); void run(); int score(); } ';
 const methods=complete(contract+'public class Main implements Contract { ');
 expect(methods).toHaveLength(4);
 const partial='interface Readable { String read(); } public class Prefixed implements Readable { @Override\npublic String ';
 const read=complete(partial+'re','re');expect(read).toHaveLength(1);
 const dir=mkdtempSync(join(tmpdir(),'java-interface-snippets-'));
 try{
  writeFileSync(join(dir,'Main.java'),contract+'public class Main implements Contract {\n'+methods.map(method=>expand(method.insertText)).join('\n')+'\n}');
  writeFileSync(join(dir,'Prefixed.java'),partial+expand(read[0].insertText)+'\n}');
  const jdk=readdirSync(join(homedir(),'.jdks')).map(name=>join(homedir(),'.jdks',name,'bin')).find(path=>existsSync(join(path,'javac.exe')));
  expect(()=>execFileSync(join(jdk,'javac.exe'),['--release','21','-encoding','UTF-8','-d',dir,join(dir,'Main.java'),join(dir,'Prefixed.java')],{timeout:30000})).not.toThrow();
 }finally{if(resolve(dir).startsWith(resolve(tmpdir())+sep))rmSync(dir,{recursive:true,force:true});}
},40000);
