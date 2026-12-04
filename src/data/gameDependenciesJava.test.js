// @vitest-environment node
import { it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { gameEngineRuntimeFiles } from './gameEngineRuntime.js';
it('fails fast with actionable component context and catches runtime collider removal', () => {
 const root = mkdtempSync(join(tmpdir(), 'lab-path-sequence-'));
 const jdk = readdirSync(join(homedir(), '.jdks')).map(name => join(homedir(), '.jdks', name, 'bin')).find(dir => existsSync(join(dir, 'javac.exe')));
 try {
 const source = `import engine.*;
public class DependencyChecks {
 static void yes(boolean value,String label){if(!value)throw new AssertionError(label);}
 static void fails(Runnable action,String...words){try{action.run();throw new AssertionError("Expected failure");}catch(IllegalStateException e){for(String word:words)yes(e.getMessage().contains(word),e.getMessage()+" missing "+word);}}
 public static void main(String[] args){
 Game missing=new Game();missing.createObject("Enemy").addComponent(new CharacterController2D());fails(()->missing.start(),"Enemy","CharacterController2D","Collider2D");
 Game order=new Game();GameObject p=order.createObject("Hero");CharacterController2D move=p.addComponent(new CharacterController2D());Collider2D collider=p.addComponent(new CircleCollider2D(10));order.start();move.move(1,0);order.step(.01);p.removeComponent(collider);fails(()->order.step(.01),"Hero","Collider2D");
 Game disabled=new Game();disabled.createObject("Inactive").addComponent(new CharacterController2D()).setEnabled(false);disabled.start();disabled.step(.01);
 Game overridden=new Game();overridden.createObject("Override").addComponent(new PlatformerCharacterController2D(){public void onCreate(){}});fails(()->overridden.start(),"Override","Collider2D");
 Game broken=new Game();broken.createObject("StudentEnemy").addComponent(new Broken());broken.start();fails(()->broken.step(.01),"StudentEnemy","Broken.onUpdate()","zly kierunek");
 Game require=new Game();require.createObject("Actor").addComponent(new Component(){public void onCreate(){requireComponent(Sprite.class);}});fails(()->require.start(),"Actor","Sprite","onCreate");
 order.dispose();disabled.dispose();broken.dispose();System.out.print("DEPENDENCIES PASS");}
 static class Broken extends Component {public void onUpdate(double dt){throw new IllegalArgumentException("zly kierunek");}}
}`;
 const paths = [];
 for (const [name, code] of Object.entries({ ...gameEngineRuntimeFiles, 'DependencyChecks.java': source })) { const pkg = code.match(/package\s+([\w.]+);/)?.[1]; const dir = pkg ? join(root, ...pkg.split('.')) : root; mkdirSync(dir, { recursive: true }); const path = join(dir, name); writeFileSync(path, code); paths.push(path); }
 execFileSync(join(jdk, 'javac.exe'), ['--release', '21', '-encoding', 'UTF-8', '-d', root, ...paths], { timeout: 60000 });
 expect(execFileSync(join(jdk, 'java.exe'), ['-cp', root, 'DependencyChecks'], { encoding: 'utf8', timeout: 15000 })).toContain('DEPENDENCIES PASS');
 } finally { rmSync(root, { recursive: true, force: true }); }
}, 75000);
