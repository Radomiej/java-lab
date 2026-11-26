// @vitest-environment node
import {it,expect} from 'vitest';
import config from './config.js';
import chat from './chat.js';
function response() { return { statusCode: 0, body: null, setHeader() {}, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } }; }
it('Vercel config reads the backend environment and never returns its key', async () => {
  const previousKey = process.env.OPENAI_API_KEY;
  const previousEnabled = process.env.TUTOR_ENABLED;
  delete process.env.OPENAI_API_KEY;
  delete process.env.TUTOR_ENABLED;
  try {
    const res = response();
    await config({ method: 'GET' }, res);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ enabled: true, configured: false, provider: 'openai', model: 'gpt-6-luna', modelLabel: 'GPT-6 Luna' });
  } finally {
    if (previousKey !== undefined) process.env.OPENAI_API_KEY = previousKey;
    if (previousEnabled !== undefined) process.env.TUTOR_ENABLED = previousEnabled;
  }
});
it('Vercel endpoints reject wrong methods and cross-origin chat', async () => {
  const res = response(); await chat({ method: 'GET' }, res); expect(res.statusCode).toBe(405);
  const other = response(); await chat({ method: 'POST', headers: { origin: 'https://other.example', host: 'lab.example' } }, other); expect(other.statusCode).toBe(403);
});
