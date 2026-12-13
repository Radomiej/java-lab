import { createTeaVMRunner } from './teavmRunner.js';
export { editorDiagnostic } from './gameWorkspace.js';

export const projectSourceKey = files => JSON.stringify(Object.entries(files).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));

export async function fingerprintProject(files) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(projectSourceKey(files)));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

// Compile in a separate worker: inspecting must never stop or execute the student's game.
export async function inspectTutorProject(project, { signal, onStage, createRunner = createTeaVMRunner } = {}) {
  if (signal?.aborted) throw signal.reason ?? new DOMException('Anulowano.', 'AbortError');
  const sourceKey = await fingerprintProject(project.files);
  const runner = createRunner({ publishWorker: false });
  const abort = () => runner.dispose();
  signal?.addEventListener('abort', abort, { once: true });
  try {
    const result = await runner.run({ files: project.files, mainClass: 'GameMain', mode: 'game', compileOnly: true }, { signal, onStage });
    return { sourceKey, compilation: {
      ok: result.ok === true, executed: false, phase: result.phase ?? '',
      diagnostics: (result.diagnostics ?? []).slice(0, 20).map(d => ({ ...d, fileName: String(d.fileName ?? '').replace(/^.*[\\/]/, ''), message: String(d.message ?? '').slice(0, 600) })),
      error: String(result.error ?? '').slice(0, 4000),
    } };
  } catch (error) {
    if (signal?.aborted) throw error;
    return { sourceKey, compilation: { ok: null, executed: false, diagnostics: [], error: String(error.message).slice(0, 8000) } };
  } finally {
    signal?.removeEventListener('abort', abort);
    runner.dispose();
  }
}

export function captureTutorCanvas(canvas) {
  if (!canvas?.width || !canvas?.height) return null;
  try {
    const copy = document.createElement('canvas');
    const scale = Math.min(1, 640 / canvas.width, 480 / canvas.height);
    copy.width = Math.max(1, Math.round(canvas.width * scale));
    copy.height = Math.max(1, Math.round(canvas.height * scale));
    copy.getContext('2d').drawImage(canvas, 0, 0, copy.width, copy.height);
    const image = copy.toDataURL('image/jpeg', 0.75);
    return image.length <= 200000 ? image : null;
  } catch { return null; }
}
