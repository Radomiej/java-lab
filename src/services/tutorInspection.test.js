import { webcrypto } from 'node:crypto';
import { beforeAll, afterAll } from 'vitest';
beforeAll(() => vi.stubGlobal('crypto', webcrypto));
afterAll(() => vi.unstubAllGlobals());
import { expect, it, vi } from 'vitest';
import { inspectTutorProject, editorDiagnostic } from './tutorInspection.js';

it('compiles the exact snapshot without executing it and disposes its isolated runner', async () => {
  const project = { files: { 'GameMain.java': 'class GameMain extends Game {}' } };
  const runner = { run: vi.fn(async () => ({ ok: false, diagnostics: [{ fileName: 'lab/GameMain.java', lineNumber: 5, message: 'missing ;' }] })), dispose: vi.fn() };
  const result = await inspectTutorProject(project, { createRunner: () => runner });
  expect(runner.run.mock.calls[0][0]).toMatchObject({ files: project.files, compileOnly: true });
  expect(result.compilation.ok).toBe(false);
  expect(result.sourceKey).toMatch(/^[a-f0-9]{64}$/);
  expect(result.compilation.diagnostics[0].fileName).toBe('GameMain.java');
  expect(result.compilation.executed).toBe(false);
  expect(runner.dispose).toHaveBeenCalledOnce();
});

it('maps compiler lines past injected wildcard imports and preserves leading empty editor lines', () => {
  const project = { files: { 'GameMain.java': '\n\nclass GameMain extends Game {\n  nope\n}' } };
  const compiled = { 'GameMain.java': 'package lab;\nimport engine.Game;\nimport engine.Component;\nclass GameMain extends Game {\n  nope\n}' };
  expect(editorDiagnostic({ fileName: 'GameMain.java', lineNumber: 5 }, project, compiled).lineNumber).toBe(4);
});

it('does not turn a compiler outage into a source error', async () => {
  const runner = { run: vi.fn(async () => { throw new Error('compiler unavailable'); }), dispose: vi.fn() };
  const result = await inspectTutorProject({ files: {} }, { createRunner: () => runner });
  expect(result.compilation.ok).toBe(null);
  expect(result.compilation.error).toContain('compiler unavailable');
  expect(runner.dispose).toHaveBeenCalledOnce();
});
