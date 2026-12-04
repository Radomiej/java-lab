import {expect,test} from 'vitest';
import {createJavaCompletionProvider} from './javaIntellisense.js';
const monaco={languages:{CompletionItemKind:{Method:1,Field:2,Class:3},CompletionItemInsertTextRule:{InsertAsSnippet:4}}};
function model(source,word='') {return {getValue:()=>source,getOffsetAt:()=>source.length,getLineContent:()=>source.split('\n').at(-1),getWordUntilPosition:()=>({word,startColumn:Math.max(1,source.length-word.length+1),endColumn:source.length+1})};}

test('suggests new instance methods, inherited members and fields from current unsaved files',()=>{
  let files={'Hero.java':'class Base { int hp; void heal(int amount) {} } class Hero extends Base { void run() {} }'};
  const provider=createJavaCompletionProvider(monaco,()=>files);
  const current=model('class Main { void play() { Hero hero = new Hero();\nhero.');
  const labels=()=>provider.provideCompletionItems(current,{lineNumber:2,column:6}).suggestions.map(s=>s.label);
  expect(labels()).toEqual(expect.arrayContaining(['heal','hp','run']));
  files={'Hero.java':'class Base { int hp; void heal(int amount) {} } class Hero extends Base { void jump() {} }'};
  expect(labels()).toContain('jump');
  expect(labels()).not.toContain('run');
});

test('ignores class and method lookalikes inside strings and comments',()=>{
  const files={'Hero.java':'class Hero { // void fake() {}\nString text = "void lie() {}"; void real() {} }'};
  const provider=createJavaCompletionProvider(monaco,()=>files);
  const items=provider.provideCompletionItems(model('Hero hero; hero.'),{lineNumber:1,column:17}).suggestions.map(s=>s.label);
  expect(items).toContain('real');expect(items).not.toContain('fake');expect(items).not.toContain('lie');
});

test('suggests student component methods after requireComponent and methods on this',()=>{
  const files={'Move.java':'class Move extends Component { public void dash() {} }'};
  const provider=createJavaCompletionProvider(monaco,()=>files);
  expect(provider.provideCompletionItems(model('requireComponent(Move.class).'),{lineNumber:1,column:29}).suggestions.map(s=>s.label)).toContain('dash');
  expect(provider.provideCompletionItems(model('class Player { void jump() {} void update() { this.'),{lineNumber:1,column:51}).suggestions.map(s=>s.label)).toContain('jump');
});

test('suggests newly written helper methods without requiring this dot',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const current=model('class Hero { private void heal() {} void update() {\n');
  expect(provider.provideCompletionItems(current,{lineNumber:2,column:1}).suggestions.map(s=>s.label)).toContain('heal');
});
test('return expressions do not override the declared receiver type',()=>{
  const provider=createJavaCompletionProvider(monaco,()=>({'Hero.java':'class Hero { void dash() {} }'}));
  expect(provider.provideCompletionItems(model('class Main { Hero hero; Hero get(){ return hero.'),{lineNumber:1,column:48}).suggestions.map(s=>s.label)).toContain('dash');
});

test('suggests local variables and parameters visible at the cursor',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const src='class Main { void play(int speed, String title) { int score = 4; double ratio = 0.5; sc';
  const labels=provider.provideCompletionItems(model(src),{lineNumber:1,column:src.length+1}).suggestions.map(s=>s.label);
  expect(labels).toContain('score');expect(labels).toContain('speed');
});
test('does not suggest locals declared later or inside a closed block',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const src='class Main { void play() { { int hidden = 1; } hidd';
  const labels=provider.provideCompletionItems(model(src),{lineNumber:1,column:src.length+1}).suggestions.map(s=>s.label);
  expect(labels).not.toContain('hidden');
});
test('suggests for-loop variable inside its body but not after it closes',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const inside='class Main { void play() { for (int i = 0; i < 9; i++) { i';
  expect(provider.provideCompletionItems(model(inside),{lineNumber:1,column:inside.length+1}).suggestions.map(s=>s.label)).toContain('i');
  const after='class Main { void play() { for (int i = 0; i < 9; i++) { x(); } i';
  expect(provider.provideCompletionItems(model(after),{lineNumber:1,column:after.length+1}).suggestions.map(s=>s.label)).not.toContain('i');
});
test('resolves member access on locals and offers length on arrays',()=>{
  const files={'Hero.java':'class Hero { void dash() {} }'};
  const provider=createJavaCompletionProvider(monaco,()=>files);
  expect(provider.provideCompletionItems(model('class Main { void play() { Hero h = new Hero(); h.'),{lineNumber:1,column:52}).suggestions.map(s=>s.label)).toContain('dash');
  expect(provider.provideCompletionItems(model('class Main { void play() { int[] scores = {}; scores.'),{lineNumber:1,column:62}).suggestions.map(s=>s.label)).toContain('length');
});

test('offers correctly typed missing methods inherited from interfaces',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const src='interface Parent { boolean ready(int attempts); } interface Child extends Parent { String name(String firstName); java.util.List<String> values(); } class Main implements Child { ';
  const items=provider.provideCompletionItems(model(src),{lineNumber:1,column:src.length+1}).suggestions;
  const ready=items.find(s=>s.label==='ready'&&s.detail?.startsWith('Implementuj:'));
  const name=items.find(s=>s.label==='name'&&s.detail?.startsWith('Implementuj:'));
  const values=items.find(s=>s.label==='values'&&s.detail?.startsWith('Implementuj:'));
  expect(ready.insertText).toContain('public boolean ready(int ${1:attempts})');
  expect(ready.insertText).toContain('return false;');
  expect(name.insertText).toContain('public String name(String ${1:firstName})');
  expect(name.insertText).toContain('return null;');
  expect(values.insertText).toContain('public java.util.List<String> values()');
  expect(values.insertText).toContain('return null;');
});

test('does not reoffer implemented signatures or interface default, static, and private methods',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const src='interface Ops { void run(String value); default void ready() {} static void helper() {} private void hidden() {} } class Main implements Ops { public void run(String otherName) {} ';
  const items=provider.provideCompletionItems(model(src),{lineNumber:1,column:src.length+1}).suggestions;
  const implementations=items.filter(s=>s.detail?.startsWith('Implementuj:'));
  expect(items.map(s=>s.label)).toContain('run');
  expect(implementations.map(s=>s.label)).not.toContain('run');
  expect(implementations.map(s=>s.label)).not.toContain('ready');
  expect(implementations.map(s=>s.label)).not.toContain('helper');
  expect(implementations.map(s=>s.label)).not.toContain('hidden');
});

test('uses the class under the cursor when an interface precedes it in the file',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const src='interface Renderable { void render(); } class Main implements Renderable { ';
  const items=provider.provideCompletionItems(model(src),{lineNumber:1,column:src.length+1}).suggestions;
  expect(items.find(s=>s.label==='render'&&s.detail?.startsWith('Implementuj:'))?.insertText).toContain('public void render()');
});

test('filters implementation snippets while typing a method prefix',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const src='interface Renderable { void render(); } class Main implements Renderable { public re';
  const items=provider.provideCompletionItems(model(src,'re'),{lineNumber:1,column:src.length+1}).suggestions;
  expect(items.map(s=>s.label)).toContain('render');
  const snippet=items.find(s=>s.label==='render'&&s.detail?.startsWith('Implementuj:'))?.insertText;
  expect(snippet).toContain('void render()');
  expect(snippet).not.toContain('@Override');
  expect(snippet).not.toContain('public');
});

test('offers implementations from supported Swing interface sources',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const src='class Main implements DocumentListener { ';
  const items=provider.provideCompletionItems(model(src),{lineNumber:1,column:src.length+1}).suggestions;
  expect(items.find(s=>s.label==='insertUpdate'&&s.detail?.startsWith('Implementuj:'))?.insertText).toContain('public void insertUpdate(DocumentEvent ${1:e})');
});

// Podpowiedzi bazowych typów JDK i przestrzeni swingx — statyczny dostęp
// po nazwie klasy oraz instancyjne metody na zmiennych lokalnych.
test('suggests static JDK members on wrapper classes and Math',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const at=(src)=>provider.provideCompletionItems(model(src),{lineNumber:1,column:src.length+1}).suggestions.map(s=>s.label);
  expect(at('class Main { void m() { Double.')).toEqual(expect.arrayContaining(['parseDouble','valueOf','MAX_VALUE']));
  expect(at('class Main { void m() { Float.')).toContain('parseFloat');
  expect(at('class Main { void m() { Integer.')).toEqual(expect.arrayContaining(['parseInt','compare','MAX_VALUE']));
  expect(at('class Main { void m() { Math.')).toEqual(expect.arrayContaining(['round','pow','sqrt','PI']));
  // bez instancyjnych na dostępie statycznym
  expect(at('class Main { void m() { Double.')).not.toContain('doubleValue');
});
test('suggests instance String methods on a local variable',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const src='class Main { void m() { String s = "x"; s.';
  const labels=provider.provideCompletionItems(model(src),{lineNumber:1,column:src.length+1}).suggestions.map(s=>s.label);
  expect(labels).toEqual(expect.arrayContaining(['length','charAt','substring','equals','trim','split']));
});
test('suggests Swing component API on locals incl. inherited members',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const src='class Main { void m() { JTextField wagaField; wagaField.';
  const labels=provider.provideCompletionItems(model(src),{lineNumber:1,column:src.length+1}).suggestions.map(s=>s.label);
  expect(labels).toEqual(expect.arrayContaining(['getText','setText','setBounds','addActionListener']));
});
test('suggests frame constants and layout constants via interface members',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const at=(src)=>provider.provideCompletionItems(model(src),{lineNumber:1,column:src.length+1}).suggestions.map(s=>s.label);
  expect(at('class Main { void m() { JFrame.')).toContain('EXIT_ON_CLOSE');
  expect(at('class Main { void m() { SwingConstants.')).toEqual(expect.arrayContaining(['CENTER','LEFT','RIGHT']));
  expect(at('class Main { void m() { KeyEvent.')).toContain('VK_ENTER');
});
test('offers JDK and Swing class names at top level',()=>{
  const provider=createJavaCompletionProvider(monaco);
  const src='class Main { void m() { JButton';
  const labels=provider.provideCompletionItems(model(src),{lineNumber:1,column:src.length+1}).suggestions.map(s=>s.label);
  expect(labels).toContain('JButton');
});

test('does not duplicate an existing return type or Override annotation',()=>{
 const provider=createJavaCompletionProvider(monaco);
 for(const prefix of ['public String ','@Override\npublic String ']){
  const src='interface Label { String read(); } class Main implements Label { '+prefix+'re';
  const items=provider.provideCompletionItems(model(src,'re'),{lineNumber:1,column:src.length+1}).suggestions;
  const method=items.find(item=>item.detail?.startsWith('Implementuj:'));
  expect(method.insertText).toMatch(/^read\(/);expect(method.insertText).not.toContain('@Override');expect(method.insertText).not.toContain('public');expect(method.insertText).toContain('$0');
 }
});

test('does not reimplement a parent abstract method supplied by a child default method',()=>{
 const provider=createJavaCompletionProvider(monaco);
 const source='interface Parent { void ready(); } interface Child extends Parent { default void ready() {} } class Main implements Child { ';
 const items=provider.provideCompletionItems(model(source),{lineNumber:1,column:source.length+1}).suggestions;
 expect(items.filter(item=>item.detail?.startsWith('Implementuj:')).map(item=>item.label)).not.toContain('ready');
});
