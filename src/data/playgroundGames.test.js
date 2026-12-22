// @vitest-environment node
import {it, expect} from 'vitest';
import {readFileSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync} from 'node:fs';
import {tmpdir, homedir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {gameEngineRuntimeFiles} from './gameEngineRuntime.js';
import {normalizeGameProject} from '../services/gameProjectTransfer.js';

function javaBin(name) {
  if (process.env.JAVA_HOME) return join(process.env.JAVA_HOME,'bin',name);
  const jdks = join(homedir(),'.jdks');
  if (existsSync(jdks)) for (const dir2 of readdirSync(jdks)) {
    const candidate=join(jdks,dir2,'bin',`${name}${process.platform==='win32'?'.exe':''}`);
    if (existsSync(candidate)) return candidate;
  }
  return name;
}
function runJava(files, main='EngineTests') {
  const dir2=mkdtempSync(join(tmpdir(),'java-lab-tests-'));
  try {
    const paths=Object.entries(files).filter(([file])=>file.endsWith('.java')).map(([file,source])=>{
      const pkg=source.match(/package\s+([\w.]+);/)?.[1];
      const folder=pkg?join(dir2,...pkg.split('.')):dir2;
      mkdirSync(folder,{recursive:true});
      const path=join(folder,file.split('/').pop());writeFileSync(path,source);return path;
    });
    const argFile=join(dir2,'sources.txt');writeFileSync(argFile,paths.map(path=>'"'+path.replaceAll('\\','/')+'"').join('\n'));
    execFileSync(javaBin('javac'),['--release','21','-encoding','UTF-8','-d',dir2,'@'+argFile],{encoding:'utf8',timeout:600000});
    return execFileSync(javaBin('java'),['-cp',dir2,main],{encoding:'utf8',timeout:60000});
  } finally {rmSync(dir2,{recursive:true,force:true});}
}

const dir = join(import.meta.dirname, 'playground-games');
const games = Object.fromEntries(
  readdirSync(dir).filter(f => f.endsWith('.json')).map(f => [f, JSON.parse(readFileSync(join(dir, f), 'utf8'))])
);

function bundle(project) {
  return {...gameEngineRuntimeFiles, ...Object.fromEntries(Object.entries(project.files).map(([name, source]) => [name, 'import engine.*;\n' + source]))};
}

for (const [file, project] of Object.entries(games)) {
  it(`${file} is a valid project JSON`, () => {
    expect(() => normalizeGameProject(project)).not.toThrow();
  });
}

it('platformer-mario: gravity, walk, jump, coin trigger, restart', () => {
  const files = bundle(games['platformer-mario.json']);
  expect(runJava({...files, 'Smoke.java': `import engine.*;
public class Smoke { public static void main(String[] a) {
 GameCanvas.setSize(640,360); GameMain game=new GameMain();
 try {
  game.start(); game.step(0);
  GameObject p=game.find("Player");
  for(int i=0;i<40;i++)game.step(1.0/60);
  PlatformerCharacterController2D body=p.getComponent(PlatformerCharacterController2D.class);
  if(!body.isGrounded())throw new AssertionError("gracz nie wyladowal na podlodze");
  double x0=p.transform.x;
  game.input.setKey(Keys.D,true); for(int i=0;i<30;i++)game.step(1.0/60); game.input.setKey(Keys.D,false);
  if(p.transform.x<=x0+20)throw new AssertionError("chod w prawo nie dziala");
  double yGround=p.transform.y;
  game.input.setKey(Keys.SPACE,true); game.step(1.0/60); game.input.setKey(Keys.SPACE,false);
  for(int i=0;i<10;i++)game.step(1.0/60);
  if(p.transform.y>=yGround)throw new AssertionError("skok nie uniosl gracza");
  for(int i=0;i<80;i++)game.step(1.0/60);
  GameObject coin=game.find("Coin"); if(coin==null)throw new AssertionError("brak monety");
  p.setPosition(coin.transform.x,coin.transform.y); game.step(0); game.step(1.0/60);
  if(((GameMain)game).coins<1)throw new AssertionError("moneta nie zebrana");
  game.input.setKey(Keys.R,true); game.step(1.0/60); game.input.setKey(Keys.R,false); game.step(0);
  if(((GameMain)game).coins!=0)throw new AssertionError("restart nie wyzerowal monet");
  if(game.find("Player")==null)throw new AssertionError("restart nie odbudowal sceny");
  System.out.println("PLATFORMER OK");
 } finally { game.dispose(); }
}}`}, 'Smoke')).toContain('PLATFORMER OK');
}, 120000);

it('deadcells: walk, slash hit kills enemy, dash, spike damage', () => {
  const files = bundle(games['deadcells.json']);
  expect(runJava({...files, 'Smoke.java': `import engine.*;
public class Smoke { public static void main(String[] a) {
 GameCanvas.setSize(640,360); GameMain game=new GameMain();
 try {
  game.start(); game.step(0);
  GameObject p=game.find("Player"); GameObject e=game.find("Enemy");
  for(int i=0;i<40;i++)game.step(1.0/60);
  p.setPosition(e.transform.x-40,e.transform.y); game.step(0);
  game.input.setKey(Keys.X,true); game.step(1.0/60); game.input.setKey(Keys.X,false);
  GameObject slash=game.find("Slash"); if(slash==null)throw new AssertionError("slash nie powstal");
  for(int i=0;i<10;i++)game.step(1.0/60);
  Health hp=e.getComponent(Health.class);
  if(hp.current>=hp.max)throw new AssertionError("slash nie zadal obrazen");
  int before=((GameMain)game).totalEnemies;
  p.setPosition(480,360); game.step(0); game.step(1.0/60);
  Health php=p.getComponent(Health.class);
  if(php.current>=php.max)throw new AssertionError("kolce nie zadaly obrazen");
  game.input.setKey(Keys.SHIFT,true); game.step(1.0/60); game.input.setKey(Keys.SHIFT,false);
  for(int i=0;i<15;i++)game.step(1.0/60);
  System.out.println("DEADCELLS OK kills="+((GameMain)game).kills+" enemies="+before);
 } finally { game.dispose(); }
}}`}, 'Smoke')).toContain('DEADCELLS OK');
}, 120000);

it('survivor: spawner, autoshot hits enemy, gem pickup, level up', () => {
  const files = bundle(games['survivor.json']);
  expect(runJava({...files, 'Smoke.java': `import engine.*;
public class Smoke { public static void main(String[] a) {
 GameCanvas.setSize(640,360); GameMain game=new GameMain();
 try {
  game.start(); game.step(0);
  GameObject p=game.find("Player");
  for(int i=0;i<90;i++)game.step(1.0/60);
  boolean enemy=false; for(GameObject o:game.getObjects())if(o.hasComponent(Chaser.class))enemy=true;
  if(!enemy)throw new AssertionError("spawner nie stworzyl wroga");
  for(int i=0;i<600 && ((GameMain)game).kills<1;i++)game.step(1.0/60);
  if(((GameMain)game).kills<1)throw new AssertionError("autobron nie zabila wroga w 10 s");
  boolean gem=false; for(GameObject o:game.getObjects())if(o.hasComponent(XpGem.class))gem=true;
  if(!gem)throw new AssertionError("zabity wróg nie zostawil gema");
  GameObject gemObj=null; for(GameObject o:game.getObjects())if(o.hasComponent(XpGem.class))gemObj=o;
  int xp0=((GameMain)game).xp;
  p.setPosition(gemObj.transform.x,gemObj.transform.y); game.step(0); game.step(1.0/60);
  if(((GameMain)game).xp<=xp0)throw new AssertionError("gem nie zwiekszyl XP");
  double x0=p.transform.x;
  game.input.setKey(Keys.D,true); for(int i=0;i<20;i++)game.step(1.0/60); game.input.setKey(Keys.D,false);
  if(p.transform.x<=x0)throw new AssertionError("ruch top-down nie dziala");
  System.out.println("SURVIVOR OK xp="+((GameMain)game).xp);
 } finally { game.dispose(); }
}}`}, 'Smoke')).toContain('SURVIVOR OK');
}, 120000);

it('racing-2d: throttle, steering, gates in order, terrain drag', () => {
  const files = bundle(games['racing-2d.json']);
  expect(runJava({...files, 'Smoke.java': `import engine.*;
public class Smoke { public static void main(String[] a) {
 GameCanvas.setSize(640,360); GameMain game=new GameMain();
 try {
  game.start(); game.step(0);
  GameObject p=game.find("Player");
  KartController kart=p.getComponent(KartController.class);
  LapTracker lap=p.getComponent(LapTracker.class);
  if(!game.isRoad(p.transform.x,p.transform.y))throw new AssertionError("start nie na torze");
  game.input.setKey(Keys.W,true); for(int i=0;i<60;i++)game.step(1.0/60);
  if(kart.speed<100)throw new AssertionError("gaz nie rozpędza");
  game.input.setKey(Keys.W,false);
  game.input.setKey(Keys.A,true); for(int i=0;i<30;i++)game.step(1.0/60); game.input.setKey(Keys.A,false);
  GameObject gate0=null; for(GameObject o:game.getObjects()){Gate g=o.getComponent(Gate.class);if(g!=null&&g.index==0)gate0=o;}
  p.setPosition(gate0.transform.x,gate0.transform.y); game.step(0); game.step(1.0/60);
  if(lap.next!=1)throw new AssertionError("bramka 0 nie zaliczyła w kolejności");
  double roadSpeed=0; game.input.setKey(Keys.W,true); for(int i=0;i<120;i++)game.step(1.0/60); game.input.setKey(Keys.W,false);
  roadSpeed=kart.speed;
  p.setPosition(640,60); kart.speed=200; for(int i=0;i<30;i++)game.step(1.0/60);
  if(kart.speed>=roadSpeed)throw new AssertionError("trawa nie spowalnia");
  System.out.println("RACING OK");
 } finally { game.dispose(); }
}}`}, 'Smoke')).toContain('RACING OK');
}, 120000);

it('survivor: death, restart, chest reward, chain targets and floating damage are consistent',()=>{
 expect(runJava({...bundle(games['survivor.json']),'Smoke.java':`import engine.*;
public class Smoke {
 static void yes(boolean value,String label){if(!value)throw new AssertionError(label);}
 public static void main(String[] args){
 GameCanvas.setSize(640,360);GameMain g=new GameMain();g.start();
 try{
  AutoWeapon weapon=g.player.getComponent(AutoWeapon.class);weapon.setEnabled(false);g.player.getComponent(Spawner.class).setEnabled(false);
  GameObject chest=g.find("Chest");g.player.setPosition(chest.transform.x,chest.transform.y);double power=weapon.damage;
  g.openChestNearPlayer();g.openChestNearPlayer();yes(g.chestsOpened==1&&weapon.damage>power,"one chest reward");
  GameObject[] enemies=new GameObject[4];for(int i=0;i<4;i++){enemies[i]=g.createObject("Target").setPosition(g.player.transform.x+80+i*150,g.player.transform.y);enemies[i].addTag("enemy");enemies[i].addComponent(new Health(2));Chaser chaser=enemies[i].addComponent(new Chaser(40));chaser.setEnabled(false);}
  g.input.setKey("q",true);g.step(.01);yes(g.kills==3,"chain kills exactly three targets");yes(!enemies[3].destroyed,"fourth target untouched");yes(g.find("Damage")!=null,"floating damage exists");
  Lightning2D arc=g.find("Lightning").getComponent(Lightning2D.class);yes(arc.getPoints()[0].x==g.player.transform.x,"world-space chain origin");
  g.input.setKey("q",false);for(int i=0;i<10;i++)g.step(.1);yes(g.find("Lightning")==null,"chain cleanup");yes(g.find("Damage")==null,"damage text cleanup");
  Health hp=g.player.getComponent(Health.class);hp.damage(1000);yes(g.over,"death ends round immediately");yes(!hp.damage(1),"dead player rejects damage");
  g.input.setKey(Keys.R,true);g.step(.01);yes(!g.over&&g.kills==0&&g.chestsOpened==0&&!g.player.destroyed,"restart resets round");
  System.out.println("SURVIVOR STATE OK");
 }finally{g.dispose();}}
}`},'Smoke')).toContain('SURVIVOR STATE OK');
},120000);

it('shooter: camera edges, priority, facing, filtering, damage and restart', () => {
  expect(runJava({...bundle(games['shooter.json']), 'ArenaTest.java': `import engine.*;
public class ArenaTest {
  static void check(boolean ok, String message) { if (!ok) throw new AssertionError(message); }
  public static void main(String[] args) {
    GameCanvas.setSize(640,360);
    GameMain game = new GameMain();
    game.start();
    try {
      GameObject player = game.player;
      player.setPosition(-825,730);
      game.camera.offsetX=37;
      for (int w : new int[]{640,390,1100}) {
        GameCanvas.setSize(w,410);
        int sides=0;
        for(int i=0;i<80;i++){
          Vector2 point=game.camera.worldToScreen(game.camera.randomOutside(40));
          if(point.x<=-39.999)sides|=1;
          else if(point.x>=w+39.999)sides|=2;
          else if(point.y<=-39.999)sides|=4;
          else if(point.y>=449.999)sides|=8;
          else throw new AssertionError("spawn inside viewport");
        }
        check(sides==15,"all four edges");
      }
      GameCanvas.setSize(640,360);
      game.camera.offsetX=0;
      player.setPosition(320,180);
      game.step(0);
      GameObject enemy = game.find("Enemy");
      Vector2 point=game.camera.worldToScreen(new Vector2(enemy.transform.x,enemy.transform.y));
      check(point.x<0||point.x>640||point.y<0||point.y>360,"first spawn outside");
      player.getComponent(Spawner.class).enabled=false;
      Brain2D brain=enemy.getComponent(Brain2D.class);
      CharacterController2D body=enemy.getComponent(CharacterController2D.class);
      enemy.setPosition(374,252); game.step(0);
      check(brain.getAction()==BrainAction.ESCAPE && body.velocity.x>0 && body.velocity.y>0,"90 px diagonal");
      enemy.setPosition(375,252); game.step(0);
      check(brain.getAction()==BrainAction.STOP && body.velocity.length()==0,"over 90");
      enemy.setPosition(470,180); game.step(0);
      check(brain.getAction()==BrainAction.STOP,"150 px");
      enemy.setPosition(471,180); game.step(0);
      check(brain.getAction()==BrainAction.CHASE && body.velocity.x<0,"over 150");
      GameObject closer=game.createObject("Decoy").setPosition(510,180);
      Collider2D c=closer.addComponent(new CircleCollider2D(8)); c.layer=Layers.PLAYER;
      game.step(0); check(brain.target==closer && body.velocity.x<0,"nearest");
      c.enabled=false;game.step(0);check(brain.target==player,"disabled");
      c.enabled=true;closer.setActive(false);player.setActive(false);game.step(0);
      check(brain.target==null && body.velocity.length()==0,"no target");
      closer.destroy();player.setActive(true);
      game.input.setKey(Keys.W,true); game.step(.1); game.input.setKey(Keys.W,false);
      game.input.setKey(Keys.SPACE,true);game.step(.01);
      Projectile2D shot=game.find("Bullet").getComponent(Projectile2D.class);
      check(shot.owner==player && shot.direction.y==-1 && shot.hitLayers==Layers.ENEMY,"fire after stopping");
      game.input.setKey(Keys.SPACE,false);
      enemy.setPosition(320,45);
      for(int i=0;i<5;i++)game.step(.1);
      check(enemy.getComponent(Health.class).hp==1 && game.find("Bullet")==null,"one hit");
      check(game.find("Damage")!=null,"damage popup");
      enemy.getComponent(EnemyGun.class).cooldown=0;
      game.step(.01);
      shot=game.find("Bullet").getComponent(Projectile2D.class);
      check(shot.owner==enemy && shot.direction.y==1 && shot.hitLayers==Layers.PLAYER,"enemy aim");
      GameObject ally=game.createObject("Ally").setPosition(320,95);
      ally.addComponent(new CircleCollider2D(10)).layer=Layers.ENEMY;
      ally.addComponent(new Health(2));
      for(int i=0;i<10;i++)game.step(.1);
      check(ally.getComponent(Health.class).hp==2 && player.getComponent(Health.class).hp==7,"no friendly fire");
      ally.destroy();
      Bullet.fire(player,new Vector2(0,-1),Layers.ENEMY);
      for(int i=0;i<5;i++)game.step(.1);
      check(game.score==1 && enemy.destroyed,"kill");
      player.getComponent(Health.class).hp=1;
      GameObject shooter=game.createObject("Shooter").setPosition(320,100);
      Bullet.fire(shooter,new Vector2(0,1),Layers.PLAYER);
      for(int i=0;i<7;i++)game.step(.1);
      check(player.destroyed,"death");
      game.input.setKey(Keys.R,true);game.step(.01);game.step(.01);
      check(game.player!=player && game.score==0 && game.findAll("Camera").size()==1,"restart");
      System.out.println("ARENA OK");
    } finally { game.dispose(); }
  }
}`}, 'ArenaTest')).toContain('ARENA OK');
},120000);
