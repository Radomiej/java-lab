// @vitest-environment node
import {it, expect} from 'vitest';
import {mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync, existsSync, readFileSync} from 'node:fs';
import {tmpdir, homedir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {gameEngineRuntimeFiles} from './gameEngineRuntime.js';
import {prepareGameRequest} from '../services/gameWorkspace.js';
import {prepareJavaSources} from '../../public/vendor/teavm/source-path.js';
import {allLessons} from './curriculum.js';
import {playgroundProject} from './playground.js';
import {buildGameCourseContract} from '../../tools/course-contract.js';

function javaBin(name) {
  if (process.env.JAVA_HOME) return join(process.env.JAVA_HOME,'bin',name);
  const jdks = join(homedir(),'.jdks');
  if (existsSync(jdks)) for (const dir of readdirSync(jdks)) {
    const candidate=join(jdks,dir,'bin',`${name}${process.platform==='win32'?'.exe':''}`);
    if (existsSync(candidate)) return candidate;
  }
  return name;
}
export function runJava(files, main='EngineTests') {
  const dir=mkdtempSync(join(tmpdir(),'java-lab-tests-'));
  try {
    const paths=Object.entries(files).filter(([file])=>file.endsWith('.java')).map(([file,source])=>{
      const pkg=source.match(/package\s+([\w.]+);/)?.[1];
      const folder=pkg?join(dir,...pkg.split('.')):dir;
      mkdirSync(folder,{recursive:true});
      const path=join(folder,file.split('/').pop());writeFileSync(path,source);return path;
    });
    const argFile=join(dir,'sources.txt');writeFileSync(argFile,paths.map(path=>'"'+path.replaceAll('\\','/')+'"').join('\n'));
    execFileSync(javaBin('javac'),['--release','21','-encoding','UTF-8','-d',dir,'@'+argFile],{encoding:'utf8',timeout:120000});
    return execFileSync(javaBin('java'),['-cp',dir,main],{encoding:'utf8',timeout:30000});
  } finally {rmSync(dir,{recursive:true,force:true});}
}

it('shows the player inside the initial camera viewport in exercise 408.3',()=>{
  const task=allLessons.find(lesson=>lesson.id === 'g2d.camera').tasks[2];
  const files={...gameEngineRuntimeFiles,...Object.fromEntries(Object.entries(task.starterFiles).map(([name,source])=>[name,'import engine.*;\n'+source]))};
  expect(runJava({...files,'CameraStarterTest.java':`import engine.*;
public class CameraStarterTest { public static void main(String[] args) {
 GameCanvas.setSize(640,360);GameMain game=new GameMain();try {game.start();game.step(0);
 GameObject player=game.find("Player");double x=player.transform.x-game.getCameraView().x;double y=player.transform.y-game.getCameraView().y;
 if(x<16 || x>624 || y<16 || y>344)throw new AssertionError("Player outside viewport: "+x+","+y);
 System.out.println("VISIBLE");}finally{game.dispose();}
}}`},'CameraStarterTest')).toContain('VISIBLE');
});
it('explains the unfinished 424 start and spawns enemies in its solution',()=>{
 const task=allLessons.find(lesson=>lesson.id === 'g2d.survivor').tasks[0];
 const bundle=source=>({...gameEngineRuntimeFiles,...Object.fromEntries(Object.entries(source).map(([name,text])=>[name,'import engine.*;\n'+text]))});
 expect(runJava({...bundle(task.starterFiles),...task.javaTestFiles,'StarterError.java':`public class StarterError {public static void main(String[] args){try{JavaTest.main(args);throw new RuntimeException("Starter unexpectedly passed");}catch(AssertionError error){if(!error.getMessage().contains("Player"))throw error;System.out.println("FRIENDLY MISSING PLAYER");}}}`},'StarterError')).toContain('FRIENDLY MISSING PLAYER');
 expect(runJava({...bundle(task.solutionFiles),'SurvivorTest.java':`import engine.*;public class SurvivorTest {public static void main(String[] args){GameMain game=new GameMain();try{game.start();game.step(0);game.find("Run").getComponent(RunController.class).start();game.step(0);GameObject player=game.find("Player");double x=player.transform.x;game.input.setKey("d",true);game.step(.1);game.input.setKey("d",false);if(player.transform.x<=x)throw new AssertionError("Movement");for(int i=0;i<16;i++)game.step(.1);if(game.getObjects().stream().noneMatch(o->o.name.equals("Slime")))throw new AssertionError("No Slime");System.out.println("SURVIVOR ENEMIES PASS");}finally{game.dispose();}}}`},'SurvivorTest')).toContain('SURVIVOR ENEMIES PASS');
});

it('keeps a controllable scene in every camera starter while leaving camera work unfinished',()=>{
 for(const task of allLessons.find(lesson=>lesson.id === 'g2d.camera').tasks){
  expect(task.starterFiles['GameMain.java']).toContain('new PlayerController()');
  expect(task.starterFiles['GameMain.java']).toContain('new TileMap');
 }
});

it('rejects a hard-coded marker that passes only the first pointer position in 408.3',()=>{
  const task=allLessons.find(lesson=>lesson.id === 'g2d.camera').tasks[2];
  const files={...gameEngineRuntimeFiles,...Object.fromEntries(Object.entries(task.solutionFiles).map(([name,source])=>[name,'import engine.*;\n'+source])),...task.javaTestFiles};
  files['CursorMarker.java']='import engine.*; public class CursorMarker extends Component { @Override public void onUpdate(double delta) {gameObject.setPosition(80,180);} }';
  expect(()=>runJava(files,'JavaTest')).toThrow();
});

it('compiles the playground starter and moves the hero with real Java components',()=>{
  const files={...gameEngineRuntimeFiles,...Object.fromEntries(Object.entries(playgroundProject.files).map(([name,source])=>[name,'import engine.*;\n'+source]))};
  const output=runJava({...files,'PlaygroundTest.java':`import engine.*;
public class PlaygroundTest {
 public static void main(String[] args) {
  GameMain game=new GameMain();game.start();game.step(0);
  Input.setKey("D",true);game.step(0.1);Input.setKey("D",false);
  String frame=GameCanvas.frame();if(!frame.contains("sprite|player|192.0|120.0"))throw new AssertionError(frame);
  System.out.println("PLAYGROUND PASS");game.dispose();
 }
}`},'PlaygroundTest');
  expect(output).toContain('PLAYGROUND PASS');
});

it('runs circle geometry, swept bullets, AI, tween and render layering in real Java',()=>{
  const tests=`import engine.*;
public class EngineTests {
  static void check(boolean ok,String label) { if(!ok) throw new AssertionError(label); }
  static void near(double a,double b,String label) { check(Math.abs(a-b)<0.001,label+": "+a); }
  static GameObject circle(Game g,String name,double x,double y,double r) {
    GameObject o=g.createObject(name).setPosition(x,y);o.addComponent(new CircleCollider2D(r));return o;
  }
  public static void main(String[] args) {
    Game g=new Game();
    GameObject a=circle(g,"a",100,100,10),b=circle(g,"b",120,100,10);
    check(g.physics.overlaps(a,b),"circle tangent");b.transform.x=121;check(!g.physics.overlaps(a,b),"circle gap");
    GameObject box=g.createObject("box").setPosition(150,150);box.addComponent(new Sprite("stone",20,20));box.addComponent(new Collider2D(20,20));
    a.setPosition(132,132);check(!g.physics.overlaps(a,box),"rounded corner rejects AABB false positive");
    a.setPosition(135,145);check(g.physics.overlaps(a,box),"circle box edge");
    boolean rejected=false;try { new CircleCollider2D(0); } catch(IllegalArgumentException e){rejected=true;}check(rejected,"invalid radius");
    g.dispose();
    Game ai=new Game();GameObject target=ai.createObject("target").setPosition(200,100);
    GameObject mob=circle(ai,"mob",100,100,10);mob.addComponent(new CharacterController2D());
    FollowTarget2D follow=mob.addComponent(new FollowTarget2D(target));follow.speed=100;follow.stopDistance=0;
    ai.start();ai.step(0.1);near(mob.transform.x,110,"follow");
    follow.enabled=false;FleeTarget2D flee=mob.addComponent(new FleeTarget2D(target));flee.speed=100;ai.step(0.1);near(mob.transform.x,100,"flee");
    flee.enabled=false;FlankTarget2D flank=mob.addComponent(new FlankTarget2D(target));flank.radius=100;ai.step(0.1);check(mob.transform.y!=100,"flank");
    target.destroy();double x=mob.transform.x,y=mob.transform.y;ai.step(0.1);near(mob.transform.x,x,"missing target x");near(mob.transform.y,y,"missing target y");ai.dispose();
    Game bullets=new Game();GameObject owner=circle(bullets,"owner",50,100,10);GameObject victim=circle(bullets,"victim",200,100,10);
    final int[] hits={0};victim.addComponent(new Component(){public void onTrigger(GameObject other){hits[0]++;}});
    GameObject shot=bullets.createObject("shot").setPosition(50,100);shot.addComponent(new Projectile2D(1,0,3000,2,owner));
    bullets.start();bullets.step(0.1);check(shot.destroyed,"swept bullet destroyed");check(hits[0]==1,"single hit ignoring owner");bullets.dispose();
    Game anim=new Game();GameObject o=anim.createObject("o").setPosition(100,100);o.addComponent(new Sprite());anim.start();
    Tweens.position(o,200,100,1);anim.step(0.1);near(o.transform.x,110,"tween time");
    Tween shake=Tweens.shake(o,5,0.2);anim.step(0.1);shake.cancel();near(o.transform.x,120,"cancel restores shake base");
    for(int i=0;i<10;i++)anim.step(0.1);near(o.transform.x,200,"tween ends");
    Tweens.scale(o,2,2,0);near(o.transform.scale.x,2,"instant tween");
    Camera2D camera=anim.createObject("camera").addComponent(new Camera2D());camera.shake(8,0.2);anim.step(0.1);
    near(o.transform.x,200,"camera does not move simulation");anim.dispose();
    Game layers=new Game();layers.createObject("ground").addComponent(new TileMap("grass",32));
    layers.createObject("player").addComponent(new Sprite());
    layers.createObject("hud").addComponent(new Component(){public void onDrawUI(){GameCanvas.drawText("HUD",10,20,"white");}});
    layers.start();layers.step(0.1);String frame=GameCanvas.frame();
    check(frame.indexOf("sprite|grass")<frame.indexOf("sprite|player"),"background first");
    check(frame.indexOf("sprite|player")<frame.indexOf("text|HUD"),"HUD last");layers.dispose();
    System.out.println("PASS engine");
  }
}`;
  expect(runJava({...gameEngineRuntimeFiles,'EngineTests.java':tests})).toContain('PASS engine');
},45000);

it('supports top-down running, platformer grounding and input bindings added during play',()=>{
  const source=`import engine.*;
public class ControllerTests {
 static void check(boolean ok,String label){if(!ok)throw new AssertionError(label);}
 public static void main(String[] args){
  Game g=new Game();GameObject p=g.createObject("player").setPosition(100,100);Sprite sprite=p.addComponent(new Sprite());p.addComponent(new Collider2D(24,24));
  TopDownCharacterController2D c=p.addComponent(new TopDownCharacterController2D());
  Component movement=p.addComponent(new Component(){public void onUpdate(double dt){c.move(1,1);}});
  g.start();g.step(0.1);check(c.isWalk()&&!c.isRunning(),"walking state");
  check(Math.abs(Math.hypot(c.velocity.x,c.velocity.y)-120)<0.001,"diagonal normalized");
  c.setRunning(true);g.step(0.1);check(c.isRunning()&&!c.isWalk(),"running persists in move(x,y)");
  check(Math.abs(Math.hypot(c.velocity.x,c.velocity.y)-240)<0.001,"running speed");
  movement.enabled=false;g.step(0.1);check(!c.isRunning()&&!c.isWalk(),"idle state after reset");
  c.walk(-1,0);check(sprite.flipX,"automatic flip");
  int[] single={0},doubleTap={0},idle={0},late={0};
  p.addComponent(new KeyPressed("W",()->{single[0]++;g.debug=true;}));
  p.addComponent(new KeyDoublePressed("D",()->{doubleTap[0]++;c.setRunning(true);}));
  p.addComponent(new NoneOfKeysPressed(new String[]{"W","A","S","D"},()->idle[0]++));
  Input.setKey("w",true);g.step(0.05);g.debug=false;g.step(0.05);check(single[0]==1&&!g.debug,"pressed once, uppercase key");
  Input.setKey("w",false);Input.setKey("d",true);g.step(0.05);g.step(0.05);check(doubleTap[0]==0,"holding not double press");
  Input.setKey("d",false);g.step(0.05);Input.setKey("D",true);g.step(0.05);check(doubleTap[0]==1,"double press");
  Input.setKey("d",false);g.step(0.05);Input.setKey("d",true);g.step(0.05);Input.setKey("d",false);
  for(int i=0;i<4;i++)g.step(0.1);Input.setKey("d",true);g.step(0.01);check(doubleTap[0]==1,"expired double press window");
  Input.setKey("d",false);int before=idle[0];Input.setKey("a",true);g.step(0.05);check(idle[0]==before,"idle callback blocked while key held");
  Input.setKey("a",false);g.step(0.05);check(idle[0]==before+1,"none of keys callback");
  KeyPressed binding=g.createObject("controls").addComponent(new KeyPressed("2",()->late[0]++));Input.setKey("2",true);g.step(0.05);check(late[0]==1,"late component initialized");
  Input.setKey("2",false);g.step(0.05);binding.enabled=false;Input.setKey("2",true);g.step(0.05);check(late[0]==1,"disabled binding");Input.setKey("2",false);g.dispose();
  Game platform=new Game();GameObject hero=platform.createObject("hero").setPosition(200,174);hero.addComponent(new Sprite());hero.addComponent(new Collider2D(32,32));
  PlatformerCharacterController2D pc=hero.addComponent(new PlatformerCharacterController2D());
  GameObject floor=platform.createObject("floor").setPosition(200,200);floor.addComponent(new Sprite("stone",200,20));floor.addComponent(new Collider2D(200,20));
  GameObject ceiling=platform.createObject("ceiling").setPosition(200,130);ceiling.addComponent(new Sprite("stone",100,20));ceiling.addComponent(new Collider2D(100,20));
  platform.start();check(pc.isGrounded(),"initial ground");check(pc.jump(),"jump from floor");check(!pc.jump(),"no double jump");
  platform.step(0.1);check(Math.abs(hero.transform.y-156)<0.01 && pc.velocity.y==0,"ceiling stops upward velocity");
  for(int i=0;i<10;i++)platform.step(0.1);check(pc.isGrounded()&&Math.abs(hero.transform.y-174)<0.01,"land on platform");
  floor.destroy();ceiling.destroy();platform.step(0.1);check(!pc.isGrounded()&&hero.transform.y>174,"gravity after floor removed");platform.dispose();
  Game debug=new Game();GameObject sensor=debug.createObject("sensor").setPosition(50,60);sensor.addComponent(new CircleCollider2D(10)).isTrigger=true;
  sensor.addComponent(new Sprite("coin"));sensor.transform.scale.x=3;debug.debug=true;debug.start();debug.step(0);
  check(GameCanvas.frame().contains("debug|true"),"Java debug flag");check(GameCanvas.frame().contains("collider|circle|50.0|60.0|20.0|20.0|true"),"physics geometry unaffected by scale");debug.dispose();
  System.out.println("PASS controllers, bindings and debug");
 }
}`;
  expect(runJava({...gameEngineRuntimeFiles,'ControllerTests.java':source},'ControllerTests')).toContain('PASS controllers, bindings and debug');
},45000);

it('compiles and runs every game solution and its Java behavior assertions',()=>{
  const files={...gameEngineRuntimeFiles};const calls=[];
  const tasks=allLessons.filter(lesson=>lesson.track==='game-dev').flatMap(lesson=>lesson.tasks);
  for(const [index,task] of tasks.entries()) {
    const pkg=`testcase${index}`;
    for(const [name,source] of Object.entries({...task.solutionFiles,...task.javaTestFiles}))
      files[`${pkg}/${name}`]=`package ${pkg};\nimport engine.*;\n${source}`;
    calls.push(`${pkg}.JavaTest.main(args);`);
  }
  files['AllSolutions.java']=`public class AllSolutions { public static void main(String[] args) { ${calls.join('\n')} System.out.println("PASS ${tasks.length} solutions"); } }`;
  expect(runJava(files,'AllSolutions')).toContain(`PASS ${tasks.length} solutions`);
},45000);

it('combines both sprite flips with scale and preserves shooting direction after stopping',()=>{
  const task=allLessons.find(l=>l.id==='g2d.weapons').tasks[0];
  const files={...gameEngineRuntimeFiles};
  for(const [name,source] of Object.entries(task.solutionFiles)) files[name]=`import engine.*;\n${source}`;
  files['FlipTests.java']=`import engine.*;
public class FlipTests {
    static void check(boolean ok,String message){if(!ok)throw new AssertionError(message);}
    public static void main(String[] args){
        Game visual=new Game();
        GameObject object=visual.createObject("sprite").setPosition(100,100);
        Sprite sprite=object.addComponent(new Sprite());
        sprite.flipX=true; sprite.flipY=true;
        object.transform.scale.x=2; object.transform.scale.y=3;
        visual.start(); visual.step(0);
        check(GameCanvas.frame().contains("sprite|player|100.0|100.0|32.0|32.0|0.0|-2.0|-3.0"),"both flips reach renderer");
        check(object.transform.scale.x==2 && object.transform.scale.y==3,"flips leave scale unchanged");
        sprite.flipX=false; visual.step(0);
        check(GameCanvas.frame().contains("|0.0|2.0|-3.0"),"independent vertical flip"); visual.dispose();
        GameMain game=new GameMain(); game.start();
        Input.setKey("w",true); game.step(0.1); Input.setKey("w",false); game.step(0.1);
        game.find("Player").getComponent(Sprite.class).flipY=true;
        Input.setKey("Space",true); game.step(0.1);
        Projectile2D shot=null;
        for(GameObject candidate:game.getObjects())if(candidate.hasComponent(Projectile2D.class))shot=candidate.getComponent(Projectile2D.class);
        check(shot!=null && shot.direction.x==0 && shot.direction.y==-1,"last aim survives stopping and flipY");
        check(game.find("Player").transform.rotation==0,"upright player");
        Input.setKey("Space",false); game.dispose(); System.out.println("PASS flips and aim");
    }
}`;
  expect(runJava(files,'FlipTests')).toContain('PASS flips and aim');
},45000);

it('requires work in the first guided v2 starter',()=>{
  const task=allLessons.find(l=>l.id === 'g2d.scene').tasks[0];
  const files={...gameEngineRuntimeFiles};
  for(const [file,source] of Object.entries({...task.starterFiles,...task.javaTestFiles}))files[file]=`import engine.*;\n${source}`;
  expect(()=>runJava(files,'JavaTest')).toThrow();
},45000);

it('runs the same flat-file course bundle that the TeaVM browser diagnostic consumes',()=>{
  const request=buildGameCourseContract(allLessons.filter(l=>l.track==='game-dev').flatMap(l=>l.tasks),gameEngineRuntimeFiles);
  const output=runJava(request.files,request.mainClass);
  expect(output.match(/^PASS g2d\./gm)).toHaveLength(allLessons.filter(l => l.track === 'game-dev').flatMap(l => l.tasks).length);
},45000);

it('preserves the existing physics contract including thin walls and paired callbacks',()=>{
  const html=readFileSync(new URL('../../tools/components-2d-check.html',import.meta.url),'utf8');
  const source=html.match(/const source = `([\s\S]*?)`;/)[1];
  expect(runJava({...gameEngineRuntimeFiles,'Main.java':source},'Main')).toContain('PASS');
},45000);

it('reports one projectile hit for both creation orders, respects rectangular sweeps and tall obstacles',()=>{
  const source=`import engine.*;
public class ReviewTests {
 static void check(boolean ok,String label){if(!ok)throw new IllegalArgumentException(label);}
 static GameObject target(Game g){GameObject o=g.createObject("target").setPosition(100,100);o.addComponent(new CircleCollider2D(10));o.addComponent(new CharacterController2D());return o;}
 static GameObject shot(Game g){GameObject o=g.createObject("shot").setPosition(100,100);o.addComponent(new Projectile2D(1,0,100,1,null));return o;}
 public static void main(String[] args){
  for(int order=0;order<2;order++){
   Game g=new Game();GameObject t,s;if(order==0){t=target(g);s=shot(g);}else{s=shot(g);t=target(g);}
   final int[] hits={0};t.addComponent(new Component(){public void onTrigger(GameObject other){hits[0]++;}});
   g.start();g.step(0.1);check(hits[0]==1,"one hit order "+order);g.dispose();
  }
  Game g=new Game();GameObject t=g.createObject("target").setPosition(200,115);t.addComponent(new CircleCollider2D(5));
  GameObject s=g.createObject("rectshot").setPosition(50,100);s.addComponent(new Sprite("projectile",4,40));s.addComponent(new Collider2D(4,40));s.addComponent(new Projectile2D(1,0,3000,1,null));
  final int[] hits={0};t.addComponent(new Component(){public void onTrigger(GameObject other){hits[0]++;}});g.start();g.step(0.1);check(hits[0]==1,"tall projectile hit");g.dispose();
  Game wide=new Game();GameObject away=wide.createObject("target").setPosition(200,115);away.addComponent(new CircleCollider2D(5));
  GameObject flat=wide.createObject("shot").setPosition(50,100);flat.addComponent(new Sprite("projectile",40,4));flat.addComponent(new Collider2D(40,4));flat.addComponent(new Projectile2D(1,0,3000,1,null));
  wide.start();wide.step(0.1);check(!flat.destroyed,"flat projectile must miss");wide.dispose();
  Game ai=new Game();GameObject goal=ai.createObject("goal").setPosition(200,100);GameObject mob=ai.createObject("mob").setPosition(100,100);
  mob.addComponent(new CircleCollider2D(10));mob.addComponent(new CharacterController2D());mob.addComponent(new FollowTarget2D(goal));mob.addComponent(new ObstacleAvoidance2D());
  GameObject wall=ai.createObject("wall").setPosition(130,150);wall.addComponent(new Sprite("stone",4,200));wall.addComponent(new Collider2D(4,200));
  ai.start();ai.step(0.1);check(mob.transform.y!=100,"avoid tall obstacle");ai.dispose();System.out.println("PASS review");
 }
}`;
  expect(runJava({...gameEngineRuntimeFiles,'ReviewTests.java':source},'ReviewTests')).toContain('PASS review');
},45000);

it('rejects missing weapon cooldown and target selection',()=>{
  const tasks=allLessons.find(l=>l.id==='g2d.weapons').tasks;
  for(const [task,mutate] of [[tasks[1],source=>source.replace(/if\s*\(\s*timer\s*>\s*(?:1e-9|tolerance)\s*\)\s*(?:\{[^}]*\}|return;)/,'')],[tasks[2],source=>source.replace(/range\s*=\s*200/,'range = 0')]]){
    const files={...gameEngineRuntimeFiles};
    for(const [name,source] of Object.entries({...task.solutionFiles,...task.javaTestFiles}))files[name]=`import engine.*;\n${name==='Weapon.java'?mutate(source):source}`;
    expect(()=>runJava(files,'JavaTest')).toThrow();
  }
},45000);

it('serializes Song and Audio commands into the frame protocol',()=>{
  const source=`import engine.*;
public class AudioTests {
 static void check(boolean ok,String label){if(!ok)throw new AssertionError(label);}
 public static void main(String[] args){
  Game g=new Game();g.start();g.step(0);
  Song song=new Song(140);song.sequencer("square").notes("C4:1 E4:1 -:2 G4:0.5");song.sequencer("triangle").note("C3",2).rest(1);
  check(song.trackCount()==2,"track count");check(Math.abs(song.sequencer("square").duration()-0)<1,"fresh seq empty");
  g.audio.play(song,true);
  g.audio.playNote("A4",0.5,"triangle");
  g.step(0.1);
  String frame=GameCanvas.frame();
  check(frame.contains("audio|{\\"cmd\\":\\"song\\",\\"loop\\":true"),"song command: "+frame);
  check(frame.contains("\\"wave\\":\\"square\\"")&&frame.contains("\\"note\\":\\"C4\\",\\"beats\\":1.0"),"lead track");
  check(frame.contains("\\"note\\":null")&&frame.contains("\\"wave\\":\\"triangle\\""),"rest and bass");
  check(frame.contains("audio|{\\"cmd\\":\\"note\\",\\"note\\":\\"A4\\",\\"beats\\":0.5,\\"wave\\":\\"triangle\\"}"),"playNote");
  g.audio.stop();g.step(0);
  check(GameCanvas.frame().contains("audio|{\\"cmd\\":\\"stop\\"}"),"stop command");
  boolean bad=false;try{new Song(0);}catch(IllegalArgumentException e){bad=true;}check(bad,"tempo validation");
  bad=false;try{song.sequencer().note("H4");}catch(IllegalArgumentException e){bad=true;}check(bad,"note validation");
  bad=false;try{song.sequencer("organ");}catch(IllegalArgumentException e){bad=true;}check(bad,"wave validation");
  Game early=new Game();early.audio.playNote("C4");early.start();
  check(GameCanvas.frame().contains("audio|{\\"cmd\\":\\"note\\""),"audio survives clear buffer");
  early.dispose();g.dispose();System.out.println("AUDIO PASS");
 }
}`;
  expect(runJava({...gameEngineRuntimeFiles,'AudioTests.java':source},'AudioTests')).toContain('AUDIO PASS');
},45000);

it('compiles the browser pipeline: package lab wrap + wildcard expansion (import engine.Notes stays legal)',()=>{
  const task=allLessons.find(lesson=>lesson.id==='g2d.scene').tasks[0];
  const request=prepareGameRequest({files:{...task.solutionFiles,...task.javaTestFiles},mainClass:'JavaTest'});
  const files=Object.fromEntries(prepareJavaSources(request.files));
  expect(files['GameLauncher.java']).toContain('import engine.Notes;');
  delete files['GameLauncher.java']; // org.teavm.jso is only available inside the TeaVM SDK
  expect(runJava(files,'lab.JavaTest')).toMatch(/PASS|LAB_CHECK_FAILED/);
},45000);

it('lets a body embedded in a collider move back out instead of locking at corners',()=>{
  const source=`import engine.*;
public class StuckTests {
 static void check(boolean ok,String label){if(!ok)throw new IllegalArgumentException(label);}
 public static void main(String[] args){
  Game g=new Game();GameObject wall=g.createObject("wall").setPosition(140,100);wall.addComponent(new Collider2D(20,100));
  GameObject p=g.createObject("p").setPosition(141,100);p.addComponent(new CircleCollider2D(12));
  final CharacterController2D v=p.addComponent(new CharacterController2D());
  final int[] dir={-1};p.addComponent(new Component(){public void onUpdate(double delta){v.move(dir[0],0,60);}});
  g.start();g.step(0.1);check(p.transform.x<=118.001,"embedded circle ejected to face");
  double escaped=p.transform.x;g.step(0.1);check(p.transform.x<escaped,"moves away freely");
  g.dispose();
  Game g2=new Game();GameObject w2=g2.createObject("w").setPosition(140,100);w2.addComponent(new Collider2D(20,40));
  GameObject q=g2.createObject("q").setPosition(147,100);q.addComponent(new Collider2D(10,10));
  final CharacterController2D vq=q.addComponent(new CharacterController2D());
  q.addComponent(new Component(){public void onUpdate(double delta){vq.move(0,1,60);}});
  g2.start();g2.step(0.1);check(q.transform.y>100,"embedded box slides along wall");g2.dispose();
  Game g3=new Game();GameObject e1=g3.createObject("e1").setPosition(0,0);e1.addComponent(new CircleCollider2D(12));
  final CharacterController2D v1=e1.addComponent(new CharacterController2D());
  GameObject e2=g3.createObject("e2").setPosition(18,0);e2.addComponent(new CircleCollider2D(12));
  final CharacterController2D v2=e2.addComponent(new CharacterController2D());
  e1.addComponent(new Component(){public void onUpdate(double d){v1.move(1,0,60);}});
  e2.addComponent(new Component(){public void onUpdate(double d){v2.move(-1,0,60);}});
  g3.start();for(int i=0;i<10;i++)g3.step(0.1);
  double d=Math.hypot(e1.transform.x-e2.transform.x,e1.transform.y-e2.transform.y);
  check(d>=23.99,"glued controllers separate, dist="+d);check(e2.transform.x>e1.transform.x,"split order");
  g3.dispose();
  System.out.println("PASS stuck");
 }
}`;
  expect(runJava({...gameEngineRuntimeFiles,'StuckTests.java':source},'StuckTests')).toContain('PASS stuck');
},45000);

it('exposes the unified collider API: asTrigger, bounds, Layers and guarded overlaps',()=>{
  const source=`import engine.*;
public class ColliderApiTests {
 static void check(boolean ok,String label){if(!ok)throw new AssertionError(label);}
 public static void main(String[] args){
  Game g=new Game();
  GameObject wall=g.createObject("wall").setPosition(100,100);Collider2D box=wall.addComponent(new Collider2D(40,20));
  GameObject coin=g.createObject("coin").setPosition(200,100);CircleCollider2D circle=coin.addComponent(new CircleCollider2D(10).asTrigger());
  GameObject ghost=g.createObject("ghost").setPosition(130,300);// collider-less objects are not physical bodies.

  GameObject mover=g.createObject("mover").setPosition(100,300);mover.addComponent(new Collider2D(20,20));
  final CharacterController2D v=mover.addComponent(new CharacterController2D());
  mover.addComponent(new Component(){public void onUpdate(double d){v.move(1,0,400);}});
  g.start();
  check(Layers.DEFAULT==1&&Layers.ENEMY==2&&Layers.PLAYER==4&&Layers.PROJECTILE==8&&Layers.PICKUP==16&&Layers.WALL==32&&Layers.ALL==0x7fffffff,"layers");
  check(box.layer==Layers.DEFAULT&&box.mask==Layers.ALL,"layer defaults");
  check(!box.isTrigger&&box.asTrigger()==box&&box.isTrigger,"asTrigger fluent");box.isTrigger=false;
  check(circle.isTrigger,"covariant asTrigger");
  check(circle.width==20&&circle.height==20,"circle size from radius");
  Bounds wb=box.getBounds();check(wb.left==80&&wb.top==90&&wb.right==120&&wb.bottom==110,"rect bounds");
  Bounds cb=circle.getBounds();check(cb.left==190&&cb.top==90&&cb.right==210&&cb.bottom==110,"circle bounds");
  check(new Projectile2D(1,0,100,1,null).hitLayers==Layers.ALL,"hitLayers default");
  check(!g.physics.overlaps(wall,coin),"apart");
  coin.setPosition(100,100);check(g.physics.overlaps(wall,coin),"touching");
  check(!g.physics.overlaps(wall,ghost),"controller-only never collides");
  box.enabled=false;check(!g.physics.overlaps(wall,coin),"disabled collider never collides");box.enabled=true;
  coin.setPosition(200,100);
  g.step(0.1);check(mover.transform.x==140,"ghost does not block");
  g.dispose();System.out.println("PASS collider api");
 }
}`;
  expect(runJava({...gameEngineRuntimeFiles,'ColliderApiTests.java':source},'ColliderApiTests')).toContain('PASS collider api');
},45000);

it('matches Unity lifecycle: destroy fires onDisable+onDestroy once, setActive/setEnabled toggle callbacks and gate onUpdate',()=>{
 const source=`import engine.*;
public class UnityLifecycleTest {
 static StringBuilder calls=new StringBuilder();
 public static class Probe extends Component {
  public void onCreate(){calls.append("create|");}
  public void onUpdate(double d){calls.append("update|");}
  public void onEnable(){calls.append("enable|");}
  public void onDisable(){calls.append("disable|");}
  public void onDestroy(){calls.append("destroy|");}
 }
 public static class Scene extends Game { public void onCreate(){createObject("Probe").addComponent(new Probe());} }
 static long count(String n){return calls.toString().split(java.util.regex.Pattern.quote(n),-1).length-1;}
 public static void main(String[] a){
  GameCanvas.setSize(640,360);
  Scene game=new Scene();game.start();game.step(0);
  if(count("create|")!=1)throw new AssertionError("onCreate!=1: "+calls);
  calls.setLength(0);game.step(0.1);
  if(count("update|")!=1)throw new AssertionError("onUpdate!=1");
  GameObject obj=game.find("Probe");Probe p=obj.getComponent(Probe.class);
  obj.setActive(false);
  if(count("disable|")!=1)throw new AssertionError("setActive(false) bez onDisable: "+calls);
  calls.setLength(0);game.step(0.1);
  if(count("update|")!=0)throw new AssertionError("onUpdate leci gdy inactive");
  obj.setActive(true);
  if(count("enable|")!=1)throw new AssertionError("setActive(true) bez onEnable: "+calls);
  calls.setLength(0);game.step(0.1);
  if(count("update|")!=1)throw new AssertionError("brak wznowienia onUpdate");
  calls.setLength(0);p.setEnabled(false);
  if(count("disable|")!=1)throw new AssertionError("setEnabled(false) bez onDisable: "+calls);
  game.step(0.1);if(count("update|")!=0)throw new AssertionError("onUpdate leci gdy disabled");
  p.setEnabled(true);
  if(count("enable|")!=1)throw new AssertionError("setEnabled(true) bez onEnable: "+calls);
  calls.setLength(0);obj.destroy();game.step(0);
  if(count("disable|")!=1||count("destroy|")!=1)throw new AssertionError("destroy: "+calls);
  game.step(0.1);
  if(count("destroy|")!=1)throw new AssertionError("onDestroy powtorzyl sie");
  System.out.println("UNITY LIFECYCLE PASS");game.dispose();
 }
}`;
 expect(runJava({...gameEngineRuntimeFiles,'UnityLifecycleTest.java':source},'UnityLifecycleTest')).toContain('UNITY LIFECYCLE PASS');
},45000);

it('supports TileMap grid/generate with deterministic seed and SpriteAnimator frame cycling',()=>{
 const source=`import engine.*;
public class TileAnimatorTest {
 public static void main(String[] a){
  GameCanvas.setSize(640,360);
  Game game=new Game(){public void onCreate(){
   GameObject ground=createObject("Ground");
   TileMap map=ground.addComponent(new TileMap("grass",32));
   map.setTile(2,3,"sand");
   if(!"sand".equals(map.tileAt(80,112)))throw new AssertionError("tileAt");
   if(map.tileAt(0,0)!=null)throw new AssertionError("empty cell");
   map.generate(20,15,42,"grass","sand","stone");
   String first=map.getTile(0,0);
   map.generate(20,15,42,"grass","sand","stone");
   if(!first.equals(map.getTile(0,0)))throw new AssertionError("seed not deterministic");
   GameObject slime=createObject("Slime");
   slime.addComponent(new Sprite("slime"));
   slime.addComponent(new SpriteAnimator(new String[]{"slime","slime-blue","slime-red"},10));
  }};
  game.start();game.step(0);
  game.step(0.11);
  Sprite s=game.find("Slime").getComponent(Sprite.class);
  if(!"slime-blue".equals(s.texture))throw new AssertionError("anim: "+s.texture);
  game.step(0.1);if(!"slime-red".equals(s.texture))throw new AssertionError("anim: "+s.texture);
  game.step(0.1);if(!"slime".equals(s.texture))throw new AssertionError("anim loop: "+s.texture);
  System.out.println("TILEMAP ANIM PASS");game.dispose();
 }
}`;
 expect(runJava({...gameEngineRuntimeFiles,'TileAnimatorTest.java':source},'TileAnimatorTest')).toContain('TILEMAP ANIM PASS');
},45000);

it('exposes Screen dimensions that track the logical viewport',()=>{
  const source=`import engine.*;
public class ScreenTests {
 static void check(boolean ok,String label){if(!ok)throw new IllegalArgumentException(label);}
 public static void main(String[] args){
  check(Screen.width==640&&Screen.height==480,"default 640x480");
  Game g=new Game();g.start();
  check(Screen.width==g.getViewportWidth()&&Screen.height==g.getViewportHeight(),"screen matches viewport");
  GameCanvas.setSize(800,450);
  check(Screen.width==800&&Screen.height==450,"setSize updates screen");
  check(Screen.width==g.getViewportWidth()&&Screen.height==g.getViewportHeight(),"screen matches resized viewport");
  GameCanvas.setSize(640,480);g.dispose();
  Game cam=new Game();GameObject hero=cam.createObject("hero").setPosition(400,300);GameObject camObj=cam.createObject("cam").setPosition(400,180);
  Camera2D c=camObj.addComponent(new Camera2D());c.follow(hero);c.followY=false;cam.start();
  hero.transform.x=500;hero.transform.y=350;cam.step(0.1);
  check(camObj.transform.x==500&&camObj.transform.y==180,"followX only");
  c.shake(6,0.2);cam.step(0.05);
  check(camObj.transform.x==500&&camObj.transform.y==180,"shake keeps transform");
  c.stopShake();cam.step(0.05);
  Vector2 w=c.screenToWorld(new Vector2(320,240));check(Math.abs(w.x-500)<1e-6&&Math.abs(w.y-180)<1e-6,"screenToWorld center");
  cam.dispose();
  System.out.println("PASS screen");
 }}`;
  expect(runJava({...gameEngineRuntimeFiles,'ScreenTests.java':source},'ScreenTests')).toContain('PASS screen');
},45000);
