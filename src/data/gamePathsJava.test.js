// @vitest-environment node
import { it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { gameEngineRuntimeFiles } from './gameEngineRuntime.js';
it('executes paths and multi-object sequences in the actual Java runtime', () => {
 const root = mkdtempSync(join(tmpdir(), 'lab-path-sequence-'));
 const jdk = readdirSync(join(homedir(), '.jdks')).map(name => join(homedir(), '.jdks', name, 'bin')).find(dir => existsSync(join(dir, 'javac.exe')));
 try {
 const source = `import engine.*;
public class PathChecks {
 static void yes(boolean value,String label){if(!value)throw new AssertionError(label);}
 static void near(double a,double b){yes(Math.abs(a-b)<.001,a+" != "+b);}
 public static void main(String[] args){
 Vector2[] points={new Vector2(0,0),new Vector2(20,0),new Vector2(20,80)};SplinePath path=SplinePath.polyline(points);points[1].x=500;near(path.getLength(),100);near(path.getPoint(.5).y,30);near(path.getPointAtDistance(50).x,20);near(path.getPointAtDistance(50).y,30);near(path.getPoint(-1).x,0);near(path.getPoint(2).y,80);
 SplinePath curve=SplinePath.quadratic(new Vector2(),new Vector2(50,100),new Vector2(100,0));near(curve.getPoint(.5).x,50);near(curve.getPoint(.5).y,50);near(curve.getTangent(.5).x,1);yes(SplinePath.circle(0,0,10).getLength()>62,"circle");
 Game g=new Game();GameObject a=g.createObject("A"),b=g.createObject("B");PathFollower follower=a.addComponent(new PathFollower(path,60));g.start();for(int i=0;i<30;i++)g.step(1.0/30);near(a.transform.x,20);near(a.transform.y,40);follower.stop();g.step(.1);near(a.transform.y,40);follower.restart();near(a.transform.x,0);follower.mode="ping-pong";follower.speed=1;follower.onUpdate(125);near(follower.distance,75);follower.onUpdate(50);near(follower.distance,25);follower.mode="once";follower.restart();follower.onUpdate(200);near(follower.distance,100);yes(!follower.playing,"once stop");
 PathFollower zero=b.addComponent(new PathFollower(SplinePath.polyline(new Vector2[]{new Vector2(3,4),new Vector2(3,4)})));g.step(.1);near(b.transform.x,3);yes(!zero.playing,"degenerate");
 int[] counts={0,0};ActionSequence seq=g.createObject("Sequence").addComponent(new ActionSequence());seq.call(()->{a.transform.x=11;counts[0]++;}).delay(.15).call(()->{b.transform.x=22;counts[0]++;}).onComplete(()->counts[1]++).play();g.step(.1);near(a.transform.x,11);near(b.transform.x,3);g.step(.1);near(b.transform.x,22);yes(counts[0]==2&&counts[1]==1&&!seq.isRunning(),"two objects ordered");g.step(.1);yes(counts[1]==1,"complete once");
 int[] cancelled={0};seq.play();seq.onCancel(()->cancelled[0]++);seq.cancel();seq.cancel();yes(cancelled[0]==1,"cancel once");g.step(.1);yes(counts[0]==2,"no late action");
 boolean bad=false;try{SplinePath.circle(0,0,0);}catch(IllegalArgumentException ex){bad=true;}yes(bad,"validate circle");bad=false;try{new PathFollower(path,-1);}catch(IllegalArgumentException ex){bad=true;}yes(bad,"validate speed");g.dispose();System.out.println("PATH SEQUENCE PASS");}
}`;
 const paths = [];
 for (const [name, code] of Object.entries({ ...gameEngineRuntimeFiles, 'PathChecks.java': source })) { const pkg = code.match(/package\s+([\w.]+);/)?.[1]; const dir = pkg ? join(root, ...pkg.split('.')) : root; mkdirSync(dir, { recursive: true }); const path = join(dir, name); writeFileSync(path, code); paths.push(path); }
 execFileSync(join(jdk, 'javac.exe'), ['--release', '21', '-encoding', 'UTF-8', '-d', root, ...paths], { timeout: 60000 });
 expect(execFileSync(join(jdk, 'java.exe'), ['-cp', root, 'PathChecks'], { encoding: 'utf8', timeout: 15000 })).toContain('PATH SEQUENCE PASS');
 } finally { rmSync(root, { recursive: true, force: true }); }
}, 75000);
