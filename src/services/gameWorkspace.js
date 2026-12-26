import orbitSource from '../data/Orbit.java?raw';
import { prepareJavaSources } from '../../public/vendor/teavm/source-path.js';
import {gameEngineRuntimeFiles} from '../data/gameEngineRuntime.js';

export function gameEditorFiles(files) {
  return Object.fromEntries(Object.entries(files).filter(([name]) =>
    name !== 'Main.java' && name !== 'GameLauncher.java' && !Object.hasOwn(gameEngineRuntimeFiles,name)
      && !(name === 'StudentGame.java' && Object.hasOwn(files,'GameMain.java'))
  ).map(([name,source]) => [name === 'StudentGame.java' ? 'GameMain.java' : name,
    source.replace(/\bStudentGame\b/g,'GameMain').replace(/^\s*import engine\.[\w*]+;\s*$/gm,'').trimStart()]));
}

const launcher = `package lab;
import engine.*;
import org.teavm.jso.JSExport;
public class GameLauncher {
    private static GameMain game;
    private static String lastError="";
    private static RuntimeException record(Throwable error) {
        lastError=String.valueOf(error);
        return new RuntimeException(lastError,error);
    }
    public static void main(String[] args) { try { game = new GameMain(); game.start(); } catch(Throwable error){throw record(error);} }
    @JSExport public static String errorText() { return lastError; }
    @JSExport public static void tick(double delta) { try { game.step(delta); } catch(Throwable error){throw record(error);} }
    @JSExport public static String frame() { return GameCanvas.frame(); }
    @JSExport public static void setKey(String key, boolean pressed) { game.input.setKey(key, pressed); }
    @JSExport public static void setPointer(double x,double y) { game.input.setPointer(x,y); }
    @JSExport public static void setMouseButton(int button,boolean pressed) { game.input.setMouseButton(button,pressed); }
    @JSExport public static void clearInput() { game.input.clear(); }
    @JSExport public static void resize(double width, double height) { GameCanvas.setSize(width, height); }
    @JSExport public static void dispose() { try { game.dispose(); } catch(Throwable error){throw record(error);} }
    @JSExport public static void setDebug(boolean enabled) { game.debug = enabled; }
}
`;

export function prepareGameRequest(request) {
  if (!request.files?.['GameMain.java']) return request;
  const files = {...gameEngineRuntimeFiles};
  for (const [name, source] of Object.entries(gameEditorFiles(request.files))) {
    if(!name.endsWith('.java'))continue;
    // All student files share a namespace; engine remains a separate library.
    const declaration = /^\s*package\s+([\w.]+)\s*;/m.exec(source);
    if (declaration && declaration[1] !== 'lab') throw new Error('Pliki gry używają wspólnego pakietu lab. Usuń własną deklarację package.');
    files[name] = `package lab;\nimport engine.*;\n${source.replace(/^\s*package\s+lab\s*;/m,'')}`;
  }
  const orbitPreview = import.meta.env.DEV && import.meta.env.VITE_ORBIT_PREVIEW === '1'
    && request.mode === 'game' && Object.values(files).some(source => /\bOrbit\s*\./.test(source));
  if (orbitPreview && !files['Orbit.java']) files['Orbit.java'] = 'package lab;\n' + orbitSource;
  files['GameLauncher.java'] = orbitPreview && !request.files['Orbit.java'] ? launcher.trimEnd().slice(0,-1) + `
    @JSExport public static String orbitRead(int i) { return Orbit.read(i); }
    @JSExport public static void orbitCount(int n) { Orbit.resizeRoster(n); }
    @JSExport public static void orbitPlayer(int i,String id) { Orbit.player(i,id); }
    private static String orbitA,orbitB,orbitC;
    @JSExport public static void orbitField(String text) {
        orbitA=orbitB; orbitB=orbitC; orbitC=text;
    }
    @JSExport public static void orbitEvent(int n) { Orbit.event(n,orbitA,orbitB,orbitC); }
}` : launcher;
  const entry = request.mainClass === 'Main' || request.mainClass === 'GameMain' || request.mainClass === 'lab.GameLauncher'
    ? 'GameLauncher' : request.mainClass.replace(/^lab\./,'');
  return {...request,orbitPreview,files,mainClass:`lab.${entry}`};
}

// Everything above the unchanged suffix may contain generated imports, a package,
// or removed lines. Never guess a location by searching for repeated source text.
export function editorDiagnostic(diagnostic, project, compiledFiles) {
  const name = String(diagnostic.fileName ?? '').replace(/^.*[\\/]/, '');
  const source = project.files[name];
  const compiled = compiledFiles[name];
  const line = Number(diagnostic.lineNumber);
  const unknown = { ...diagnostic, fileName: name, lineNumber: null, columnNumber: null };
  if (typeof source !== 'string' || typeof compiled !== 'string' || !Number.isInteger(line) || line < 1) return unknown;
  const original = source.replace(/\bStudentGame\b/g, 'GameMain').split(/\r\n?|\n/);
  const generated = compiled.split(/\r\n?|\n/);
  const offset = generated.length - original.length;
  if (line > generated.length || line <= offset) return unknown;
  for (let i = generated.length - 1; i >= line - 1; i--) {
    if (generated[i].trim() !== original[i - offset].trim()) return unknown;
  }
  const editorLine = original[line - offset - 1];
  if (/^\s*(?:import\s+engine\.|package\s+lab\s*;)/.test(editorLine)) return unknown;
  return { ...diagnostic, fileName: name, lineNumber: line - offset };
}

export function gameDiagnostics(result, files, editorFiles) {
  if (!editorFiles || !result.diagnostics?.length) return result;
  const compiled = Object.fromEntries(prepareJavaSources(files));
  return { ...result, diagnostics: result.diagnostics.map(d => editorDiagnostic(d, { files: editorFiles }, compiled)) };
}
