import {expect, it} from 'vitest';
import {prepareGameRequest} from './gameWorkspace.js';
import {gameDevLessons} from '../data/lessons/gameDev.js';
import {gameEngineRuntimeFiles} from '../data/gameEngineRuntime.js';

it('exposes only student files and starts each game with GameMain', () => {
  for (const task of gameDevLessons.flatMap(lesson => lesson.tasks)) {
    expect(task.starterFiles['GameMain.java']).toContain('class GameMain extends Game');
    expect(task.starterFiles['Main.java']).toBeUndefined();
    expect(Object.keys(task.starterFiles).some(file=>Object.hasOwn(gameEngineRuntimeFiles,file))).toBe(false);
  }
});

it('injects the package, API and launcher without changing editor sources', () => {
  const files={'GameMain.java':'public class GameMain extends Game {}','Enemy.java':'public class Enemy extends Component {}'};
  const request=prepareGameRequest({files,mainClass:'Main',mode:'game'});
  expect(request.mainClass).toBe('lab.GameLauncher');
  expect(request.files['GameMain.java']).toContain('package lab;');
  expect(request.files['Enemy.java']).toContain('import engine.*;');
  expect(request.files['GameLauncher.java']).toContain('new GameMain()');
  expect(request.files['Sprite.java']).toContain('package engine;');
  expect(files['GameMain.java']).toBe('public class GameMain extends Game {}');
});

it('packages Java object tests and leaves ordinary Java requests unchanged', () => {
  const request=prepareGameRequest({files:{'GameMain.java':'class GameMain extends Game {}','Checks.java':'class Checks {}'},mainClass:'Checks',mode:'console'});
  expect(request.mainClass).toBe('lab.Checks');
  const ordinary={files:{'Main.java':'class Main {}'},mainClass:'Main',mode:'console'};
  expect(prepareGameRequest(ordinary)).toBe(ordinary);
});

it('adds the classroom adapter only for games that use Orbit in opt-in previews', async () => {
  const {vi} = await import('vitest');
  vi.stubEnv('VITE_ORBIT_PREVIEW','1');
  try {
    const game = source => prepareGameRequest({mainClass:'GameMain',mode:'game',files:{'GameMain.java':source}});
    expect(game('class GameMain extends Game {}').files['Orbit.java']).toBeUndefined();
    const online = game('class GameMain extends Game { public void onCreate() { Orbit.start(); } }');
    expect(online.files['Orbit.java']).toContain('package lab;');
    expect(online.files['GameLauncher.java']).toContain('orbitEvent');
    expect(online.orbitPreview).toBe(true);
  } finally { vi.unstubAllEnvs(); }
});
