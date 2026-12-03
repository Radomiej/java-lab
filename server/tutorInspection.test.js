import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { validateInspection, inspectionInput } from './tutorInspection.js';
const files = { 'GameMain.java': 'class GameMain extends Game {}' };
const value = { sourceKey: createHash('sha256').update(JSON.stringify(Object.entries(files))).digest('hex'), compilation: { ok: false, executed: false, diagnostics: [{ lineNumber: 3, message: 'missing ;' }] } };
it('binds evidence to the exact editor snapshot', () => {
  expect(validateInspection(value, files).compilation.ok).toBe(false);
  expect(() => validateInspection(value, { ...files, 'X.java': 'class X {}' })).toThrow();
});
it('passes the screenshot as a vision input and rejects arbitrary URLs', () => {
  const inspection = validateInspection({ ...value, screenshot: 'data:image/jpeg;base64,/9j/AA==' }, files);
  expect(inspectionInput(inspection)[0].content[1]).toMatchObject({ type: 'input_image', image_url: inspection.screenshot });
  expect(() => validateInspection({ ...value, screenshot: 'https://example.com/image.jpg' }, files)).toThrow();
});
