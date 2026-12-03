// @vitest-environment node
import {it,expect} from 'vitest';
import {mkdtempSync,mkdirSync,writeFileSync,readdirSync,existsSync,rmSync} from 'node:fs';
import {tmpdir,homedir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {gameEngineRuntimeFiles} from './gameEngineRuntime.js';
function binary(name){for(const dir of readdirSync(join(homedir(),'.jdks'))){const p=join(homedir(),'.jdks',dir,'bin',name+'.exe');if(existsSync(p))return p;}return name;}
it('executes queries, pointer conversion, masks, platformer reset and layered UI in Java',()=>{
 const dir=mkdtempSync(join(tmpdir(),'lab-extensions-'));
 try{
 const source=`import engine.*;
public class ExtensionsCheck {
 static class Marker extends Component{}static class Child extends Marker{}
 static void yes(boolean v,String m){if(!v)throw new AssertionError(m);}
 public static void main(String[] args){
  yes(Layers.bit(30)==1073741824&&Layers.combine()==0&&Layers.combine(Layers.PLAYER,Layers.WALL)==36,"layers");
  for(int bad:new int[]{-1,31}){boolean caught=false;try{Layers.bit(bad);}catch(IllegalArgumentException ex){caught=true;}yes(caught,"invalid bit");}
  boolean caught=false;try{Layers.combine(-1);}catch(IllegalArgumentException ex){caught=true;}yes(caught,"invalid mask");
  GameCanvas.setSize(640,480);Game g=new Game();
  GameObject a=g.createObject("Unit").addTag("unit").addTag("blue");a.addComponent(new Child());a.addComponent(new Collider2D()).layer=Layers.bit(7);GameObject b=g.createObject("Unit").addTag("unit");b.addComponent(new Marker());b.setActive(false);
  b.addTag("red");yes(g.query().anyTag("blue","red").all().size()==2,"OR tags");yes(g.query().anyTag("blue","red").withoutTag("blue").first()==b,"NOT tags");ObjectQuery q=g.query().named("Unit").tagged("unit","blue").with(Marker.class).onLayers(Layers.bit(7)).activeOnly();yes(q.first()==a,"query");yes(g.findAll("Unit").size()==2&&g.getObjectsInLayer(Layers.bit(7)).size()==1,"convenience");q.all().clear();yes(q.first()==a,"snapshot");a.removeTag("blue");yes(q.first()==null,"tag removed");a.addTag("blue");a.name="Other";yes(q.first()==null,"rename");a.name="Unit";a.setActive(false);yes(q.first()==null,"inactive");a.setActive(true);a.destroy();yes(q.first()==null,"destroy");
  GameObject camera=g.createObject("Camera").setPosition(820,540);camera.addComponent(new Camera2D());yes(g.getPointerWorldPosition()==null,"unknown pointer");g.input.setPointer(20,30);yes(g.getPointerWorldPosition().x==520&&g.getPointerWorldPosition().y==330,"world pointer");camera.setPosition(920,640);yes(g.getPointerWorldPosition().x==620,"live camera");g.dispose();
  g=new Game();GameObject p=g.createObject("P").setPosition(200,200);Collider2D pc=p.addComponent(new Collider2D(22,28));PlatformerCharacterController2D m=p.addComponent(new PlatformerCharacterController2D());Collider2D floor=g.createObject("F").setPosition(200,224).addComponent(new Collider2D(100,20));floor.mask=0;g.start();g.step(.001);yes(!m.isGrounded(),"excluded floor");floor.mask=Layers.ALL;yes(m.isGrounded(),"floor");pc.mask=0;yes(!m.isGrounded(),"own mask");m.velocity.y=500;m.resetVerticalMotion();yes(m.velocity.y==0,"reset");g.dispose();
  g=new Game();g.createObject("Panel").setPosition(320,200).addComponent(new NinePatch(300,120));TextRenderer label=g.createObject("Label").setPosition(320,200).addComponent(new TextRenderer("Title"));label.space="screen";GameObject popup=g.createObject("Popup").setPosition(100,100);popup.addComponent(new FloatingText("+25 XP",.5,40));g.start();g.step(0);String frame=GameCanvas.frame();yes(frame.indexOf("ninepatch|")<frame.indexOf("Title"),"UI draw order");g.pause();g.step(.1);yes(Math.abs(popup.transform.y-92)<.001,"floating motion");for(int n=0;n<6;n++)g.step(.1);yes(popup.destroyed,"floating cleanup");g.dispose();
  System.out.println("EXTENSIONS PASS");
 }
}`;
 const paths=[];for(const [name,code] of Object.entries({...gameEngineRuntimeFiles,'ExtensionsCheck.java':source})){const pkg=code.match(/package\s+([\w.]+);/)?.[1];const folder=pkg?join(dir,...pkg.split('.')):dir;mkdirSync(folder,{recursive:true});const path=join(folder,name);writeFileSync(path,code);paths.push(path);}
 execFileSync(binary('javac'),['--release','21','-encoding','UTF-8','-d',dir,...paths],{timeout:60000});expect(execFileSync(binary('java'),['-cp',dir,'ExtensionsCheck'],{encoding:'utf8',timeout:15000})).toContain('EXTENSIONS PASS');
 }finally{rmSync(dir,{recursive:true,force:true});}
},90000);
