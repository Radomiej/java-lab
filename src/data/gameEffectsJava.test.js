// @vitest-environment node
import {it,expect} from 'vitest';
import {mkdtempSync,mkdirSync,writeFileSync,readdirSync,existsSync,rmSync} from 'node:fs';
import {tmpdir,homedir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {gameEngineRuntimeFiles} from './gameEngineRuntime.js';
function binary(name){for(const dir of readdirSync(join(homedir(),'.jdks'))){const p=join(homedir(),'.jdks',dir,'bin',name+'.exe');if(existsSync(p))return p;}return name;}
it('executes particles, lightning, slash and explicit lifetime in actual Java',()=>{
 const dir=mkdtempSync(join(tmpdir(),'lab-fx-'));
 try{
 const source=`import engine.*;
public class FXCheck {
 static void yes(boolean v,String s){if(!v)throw new AssertionError(s);}
 public static void main(String[] args){GameCanvas.setSize(640,480);Game g=new Game();GameObject o=g.createObject("Torch").setPosition(100,150);ParticleEmitter2D e=o.addComponent(ParticleEmitter2D.embers());g.start();e.rate=0;e.speed=0;e.gravity=0;e.burst(3);yes(e.getParticleCount()==3,"burst");o.setPosition(300,250);g.step(.01);yes(GameCanvas.frame().contains("circle|100.0|150.0|"),"world position");GameObject camera=g.createObject("Camera").setPosition(820,540);camera.addComponent(new Camera2D());g.step(.01);yes(GameCanvas.frame().contains("circle|-400.0|-150.0|"),"camera once");camera.destroy();g.step(0);g.canvas.drawLine(100,150,160,230,"#ffffff",3);yes(GameCanvas.frame().contains("rect|130.0|190.0|100.0|3.0|"),"line bridge");e.burst(9999);yes(e.getParticleCount()<=256,"cap");e.stop();for(int n=0;n<30;n++)g.step(.1);yes(e.getParticleCount()==0&&!o.destroyed,"drain and owner");
 Vector2[] points={new Vector2(100,150),new Vector2(260,90),new Vector2(420,230)};GameObject bolt=g.createObject("Lightning");Lightning2D l=bolt.addComponent(new Lightning2D(points,.25));points[0].x=999;g.step(.01);yes(l.getPoints()[0].x==100&&GameCanvas.frame().contains("rect|"),"lightning snapshot");for(int n=0;n<4;n++)g.step(.1);yes(bolt.getComponent(Lightning2D.class)==null&&!bolt.destroyed,"lightning cleanup");
 GameObject slash=g.createObject("Slash").setPosition(100,150);slash.addComponent(new HitSlash2D(0,0,45,.3));g.step(.05);yes(GameCanvas.frame().contains("rect|"),"slash geometry");g.pause();for(int n=0;n<10;n++)g.step(.1);yes(slash.getComponent(HitSlash2D.class)!=null,"pause");g.resume();for(int n=0;n<4;n++)g.step(.1);yes(slash.getComponent(HitSlash2D.class)==null&&!slash.destroyed,"slash cleanup");GameObject cleanup=g.createObject("Dedicated");cleanup.addComponent(new DestroyAfter(.1));g.step(.1);yes(cleanup.destroyed,"explicit lifetime");g.dispose();System.out.println("FX PASS");}
}`;
 const paths=[];for(const [name,code] of Object.entries({...gameEngineRuntimeFiles,'FXCheck.java':source})){const pkg=code.match(/package\s+([\w.]+);/)?.[1];const folder=pkg?join(dir,...pkg.split('.')):dir;mkdirSync(folder,{recursive:true});const path=join(folder,name);writeFileSync(path,code);paths.push(path);}
 execFileSync(binary('javac'),['--release','21','-encoding','UTF-8','-d',dir,...paths],{timeout:60000});expect(execFileSync(binary('java'),['-cp',dir,'FXCheck'],{encoding:'utf8',timeout:15000})).toContain('FX PASS');
 }finally{rmSync(dir,{recursive:true,force:true});}
},90000);
