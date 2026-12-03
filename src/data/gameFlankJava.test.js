// @vitest-environment node
import { it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { gameEngineRuntimeFiles } from './gameEngineRuntime.js';
it('executes FlankTarget2D in both directions and safely stops for a removed or null target', () => {
 const root = mkdtempSync(join(tmpdir(), 'lab-path-sequence-'));
 const jdk = readdirSync(join(homedir(), '.jdks')).map(name => join(homedir(), '.jdks', name, 'bin')).find(dir => existsSync(join(dir, 'javac.exe')));
 try {
 const source = `import engine.*;
public class PathChecks {
 static void yes(boolean v,String s){if(!v)throw new AssertionError(s);}
 public static void main(String[] args){GameCanvas.setSize(640,480);Game g=new Game();GameObject target=g.createObject("Target").setPosition(320,240);GameObject enemy=g.createObject("Enemy").setPosition(120,240);enemy.addComponent(new CircleCollider2D(10));enemy.addComponent(new TopDownCharacterController2D());FlankTarget2D flank=enemy.addComponent(new FlankTarget2D(target));flank.speed=80;g.start();for(int i=0;i<120;i++)g.step(1.0/60);yes(Double.isFinite(enemy.transform.x)&&Double.isFinite(enemy.transform.y),"finite clockwise");yes(Math.abs(enemy.transform.x-120)>1,"moves");flank.clockwise=false;for(int i=0;i<120;i++)g.step(1.0/60);yes(Double.isFinite(enemy.transform.x),"counter clockwise");target.destroy();g.step(.1);CharacterController2D c=enemy.requireComponent(CharacterController2D.class);yes(c.velocity.x==0&&c.velocity.y==0,"removed target stops");flank.target=null;g.step(.1);g.dispose();System.out.println("PATH SEQUENCE PASS");}
}`;
 const paths = [];
 for (const [name, code] of Object.entries({ ...gameEngineRuntimeFiles, 'PathChecks.java': source })) { const pkg = code.match(/package\s+([\w.]+);/)?.[1]; const dir = pkg ? join(root, ...pkg.split('.')) : root; mkdirSync(dir, { recursive: true }); const path = join(dir, name); writeFileSync(path, code); paths.push(path); }
 execFileSync(join(jdk, 'javac.exe'), ['--release', '21', '-encoding', 'UTF-8', '-d', root, ...paths], { timeout: 60000 });
 expect(execFileSync(join(jdk, 'java.exe'), ['-cp', root, 'PathChecks'], { encoding: 'utf8', timeout: 15000 })).toContain('PATH SEQUENCE PASS');
 } finally { rmSync(root, { recursive: true, force: true }); }
}, 75000);
