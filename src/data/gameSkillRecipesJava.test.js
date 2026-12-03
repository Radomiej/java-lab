// @vitest-environment node
import { it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { gameEngineRuntimeFiles } from './gameEngineRuntime.js';
import {skillRecipes} from '../../shared/lab-game-v2/skillRecipes.js';
it('executes cookbook dash, chain lightning and campfire against Java SDK', () => {
 const root = mkdtempSync(join(tmpdir(), 'lab-skill-recipes-'));
 const jdk = readdirSync(join(homedir(), '.jdks')).map(name => join(homedir(), '.jdks', name, 'bin')).find(dir => existsSync(join(dir, 'javac.exe')));
 try {
 const recipes=Object.fromEntries(skillRecipes.map(recipe=>[recipe.id,recipe.java]));
 const source=`import engine.*;
 public class RecipeChecks {
 static void yes(boolean v,String m){if(!v)throw new AssertionError(m);}
 public static void main(String[] args){
 Game g=new Game();GameCanvas.setSize(640,480);
 GameObject player=g.createObject("Player").setPosition(20,30);
 player.addComponent(new Collider2D(10,10));player.addComponent(new CharacterController2D());
 Dash dash=player.addComponent(new Dash());player.addComponent(new ChainLightning());
 Health[] hp=new Health[4];for(int i=0;i<4;i++){GameObject e=g.createObject("Target").setPosition(120+i*150,30);e.addTag("enemy");hp[i]=e.addComponent(new Health());}
 g.start();g.input.setKey("q",true);g.input.setKey(Keys.SPACE,true);g.step(.01);
 yes(hp[0].hp==8&&hp[1].hp==8&&hp[2].hp==8&&hp[3].hp==10,"unique sequential targets");
 yes(dash.cooldown==2,"dash cooldown");g.input.setKey("q",false);g.input.setKey(Keys.SPACE,false);
 for(int i=0;i<20;i++)g.step(.1);yes(g.find("Lightning")==null,"effect cleaned up");
 CampfireGame fire=new CampfireGame();fire.start();for(int i=0;i<120;i++)fire.step(1.0/60);
 for(Component c:fire.find("Campfire").getComponents())if(c instanceof ParticleEmitter2D e)yes(e.getParticleCount()<=e.maxParticles,"bounded flame");
 g.dispose();fire.dispose();System.out.print("RECIPES PASS");}
 }`;
 const sources={...gameEngineRuntimeFiles,'RecipeChecks.java':source,
 'Dash.java':'import engine.*;\n'+recipes.dash,'ChainLightning.java':'import engine.*;\n'+recipes.chain,
 'Health.java':'import engine.*; public class Health extends Component {public double hp=10; public void damage(double n){hp-=n;}}',
 'CampfireGame.java':'import engine.*; public class CampfireGame extends Game { public void onCreate(){'+recipes.campfire+'}}'};
 const paths=[];
 for(const [name,code] of Object.entries(sources)){const pkg=code.match(/package\s+([\w.]+);/)?.[1];const folder=pkg?join(root,...pkg.split('.')):root;mkdirSync(folder,{recursive:true});const path=join(folder,name);writeFileSync(path,code);paths.push(path);}
 execFileSync(join(jdk,'javac.exe'),['--release','21','-encoding','UTF-8','-d',root,...paths],{timeout:60000});
 expect(execFileSync(join(jdk,'java.exe'),['-cp',root,'RecipeChecks'],{encoding:'utf8',timeout:15000})).toContain('RECIPES PASS');
 }finally{rmSync(root,{recursive:true,force:true});}
},75000);
