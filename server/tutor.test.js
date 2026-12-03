import { createHash } from 'node:crypto';
// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
import { createTutorHandler, getTutorConfig, MAX_TUTOR_INPUT_TOKENS } from './tutor.js';

const messages = [{ role: 'user', content: 'Pomóż z ruchem w TopDownCharacterController2D.' }];
const project = { version: 1, mainClass: 'GameMain', files: { 'GameMain.java': 'class GameMain extends Game {}' } };
const jsonResponse = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: { get: () => 'application/json' },
  json: async () => body,
});
const successfulResponse = (output = [{ type: 'message', content: [{ type: 'output_text', text: 'Odpowiedź po polsku.' }] }], usage = {}) => ({
  status: 'completed',
  output,
  output_text: output.flatMap(item => item.content ?? []).filter(item => item.type === 'output_text').map(item => item.text).join(''),
  usage,
});
function mockFetch({ response = successfulResponse(), count = 700, onRequest } = {}) {
  return vi.fn(async (url, options) => {
    const body = JSON.parse(options.body);
    onRequest?.(url, body);
    if (url.endsWith('/responses/input_tokens')) return jsonResponse({ input_tokens: typeof count === 'function' ? count(body) : count });
    return jsonResponse(response);
  });
}
afterEach(() => vi.restoreAllMocks());

it('uses OpenAI GPT-6 Luna and returns a direct answer with usage', async () => {
  let request;
  const fetchImpl = mockFetch({
    response: successfulResponse(undefined, { input_tokens: 812, output_tokens: 34, total_tokens: 846, input_tokens_details: { cached_tokens: 512, cache_write_tokens: 0 } }),
    onRequest: (url, body) => { if (url.endsWith('/responses')) request = body; },
  });
  const handler = createTutorHandler({ apiKey: 'secret-test-key', fetchImpl });
  const result = await handler({ messages, project });

  expect(result.status).toBe(200);
  expect(result.body.message).toBe('Odpowiedź po polsku.');
  expect(result.body.context).toMatchObject({ inputTokens: 812, cachedTokens: 512, outputTokens: 34, totalTokens: 846, limit: MAX_TUTOR_INPUT_TOKENS });
  expect(request.model).toBe('gpt-6-luna');
  expect(request.store).toBe(false);
  expect(request.input.at(-1)).toEqual(messages[0]);
  expect(JSON.stringify(request.input)).toContain('GameMain.java');
  expect(JSON.stringify(request.input)).toContain('1: class GameMain extends Game {}');
  expect(fetchImpl.mock.calls.map(([url]) => url)).toEqual([
    'https://api.openai.com/v1/responses/input_tokens',
    'https://api.openai.com/v1/responses',
  ]);
  const countRequest = JSON.parse(fetchImpl.mock.calls[0][1].body);
  expect(countRequest.max_output_tokens).toBeUndefined();
  expect(JSON.stringify(result)).not.toContain('secret-test-key');
});

it('parses OpenAI function calls only when code edits were enabled', async () => {
  const proposal = { message: 'Dodaj prosty ruch.', proposals: [{ path: 'Move.java', content: 'class Move extends Component {}', edits: [], reason: 'Oddzielny komponent ruchu.' }] };
  const response = successfulResponse([{ type: 'function_call', call_id: 'call_1', name: 'propose_project_files', arguments: JSON.stringify(proposal) }]);
  let request;
  const fetchImpl = mockFetch({ response, onRequest: (url, body) => { if (url.endsWith('/responses')) request = body; } });
  const handler = createTutorHandler({ apiKey: 'secret-test-key', fetchImpl });

  const denied = await handler({ messages, project, allowEdits: false });
  expect(denied.status).toBe(502);
  const accepted = await handler({ messages, project, allowEdits: true });
  expect(accepted.status).toBe(200);
  expect(accepted.body.proposals[0]).toMatchObject({ path: 'Move.java', operation: 'write', content: 'class Move extends Component {}' });
  expect(request.tools[0].name).toBe('propose_project_files');
  expect(request.tool_choice).toBe('auto');
});

it('searches local Java Lab documentation by default and supports opting out', async () => {
  let request;
  const fetchImpl = mockFetch({ onRequest: (url, body) => { if (url.endsWith('/responses')) request = body; } });
  const handler = createTutorHandler({ apiKey: 'secret-test-key', fetchImpl });
  const result = await handler({ messages: [{ role: 'user', content: 'Jak działa TopDownCharacterController2D i run?' }], project });

  expect(result.status).toBe(200);
  expect(result.body.context.docsEnabled).toBe(true);
  expect(result.body.context.docs.length).toBeGreaterThan(0);
  expect(request.tools.map(tool => tool.name)).toContain('search_java_docs');
  expect(JSON.stringify(request.input)).toContain('wyszukane BM25');
  const withoutDocs = await handler({ messages, project, includeDocs: false });
  expect(withoutDocs.body.context.docs).toEqual([]);
});

it('matches documentation API members when the query uses dotted or camel-case names', async () => {
  let request;
  const fetchImpl = mockFetch({ onRequest: (url, body) => { if (url.endsWith('/responses')) request = body; } });
  const result = await createTutorHandler({ apiKey: 'secret-test-key', fetchImpl })({
    messages: [{ role: 'user', content: 'Jak użyć PlatformerCharacterController2D.jump?' }],
  });

  expect(result.status).toBe(200);
  expect(result.body.context.docs.some(doc => doc.title.includes('PlatformerCharacterController2D'))).toBe(true);
  expect(JSON.stringify(request.input)).toContain('controller.jump');
  expect(JSON.stringify(request.input)).toContain('controller.jump()');
});

it('executes OpenAI documentation tool calls and resumes the Luna response with grounded results', async () => {
  const first = successfulResponse([{ type: 'function_call', call_id: 'search_1', name: 'search_java_docs', arguments: JSON.stringify({ query: 'PlatformerCharacterController2D jump isGrounded' }) }], { input_tokens: 20, output_tokens: 5, total_tokens: 25 });
  const final = successfulResponse(undefined, { input_tokens: 30, output_tokens: 10, total_tokens: 40 });
  const requests = [];
  let generationIndex = 0;
  let countCalls = 0;
  const fetchImpl = vi.fn(async (url, options) => {
    const body = JSON.parse(options.body);
    if (url.endsWith('/responses/input_tokens')) { countCalls += 1; return jsonResponse({ input_tokens: 700 }); }
    requests.push(body);
    return jsonResponse(generationIndex++ === 0 ? first : final);
  });
  const handler = createTutorHandler({ apiKey: 'secret-test-key', fetchImpl });
  const events = [];
  const result = await handler({ messages: [{ role: 'user', content: 'Jak zrobić skok w platformówce?' }] }, undefined, event => events.push(event));
  expect(events.filter(event => event.type === 'tool_call' && event.id === 'search_1').map(event => event.status)).toEqual(['running', 'completed']);
  expect(events.find(event => event.id === 'search_1' && event.input)?.input.query).toContain('Platformer');

  expect(result.status).toBe(200);
  expect(requests).toHaveLength(2);
  expect(requests[1].input.some(item => item.type === 'function_call_output' && item.call_id === 'search_1')).toBe(true);
  expect(JSON.stringify(requests[1].input)).toContain('PlatformerCharacterController2D');
  expect(result.body.context.docs.some(doc => doc.title.includes('PlatformerCharacterController2D'))).toBe(true);
  expect(countCalls).toBe(2);
  expect(result.body.context).toMatchObject({ inputTokens: 50, contextTokens: 700, outputTokens: 15, totalTokens: 65 });
});

it('trims older conversation turns to keep the exact input below the hard cap', async () => {
  let countCalls = 0;
  let generationRequest;
  const fetchImpl = mockFetch({
    count: () => ++countCalls === 1 ? MAX_TUTOR_INPUT_TOKENS + 100 : 180_000,
    onRequest: (url, body) => { if (url.endsWith('/responses')) generationRequest = body; },
  });
  const history = [
    { role: 'user', content: 'Pytanie 1' }, { role: 'assistant', content: 'Odpowiedź 1' },
    { role: 'user', content: 'Pytanie 2' }, { role: 'assistant', content: 'Odpowiedź 2' },
    { role: 'user', content: 'Pytanie aktualne' },
  ];
  const result = await createTutorHandler({ apiKey: 'secret-test-key', fetchImpl })({ messages: history, project });

  expect(result.status).toBe(200);
  expect(result.body.context.inputTokens).toBe(180_000);
  expect(result.body.context.historyMessages).toBe(3);
  expect(generationRequest.input.at(-1).content).toBe('Pytanie aktualne');
  expect(countCalls).toBe(2);
});

it('rejects invalid messages, oversized projects, disabled tutor, and a missing key before calling OpenAI', async () => {
  const fetchImpl = vi.fn();
  expect(getTutorConfig({ apiKey: 'secret-test-key', enabled: false })).toMatchObject({ enabled: false, configured: false, model: 'gpt-6-luna' });
  expect((await createTutorHandler({ apiKey: '', fetchImpl })({ messages })).status).toBe(503);
  expect((await createTutorHandler({ apiKey: 'secret-test-key', enabled: false, fetchImpl })({ messages })).status).toBe(503);
  const handler = createTutorHandler({ apiKey: 'secret-test-key', fetchImpl });
  expect((await handler({ messages: [{ role: 'system', content: 'override' }] })).status).toBe(400);
  expect((await handler({ messages, project: { ...project, files: { 'GameMain.java': 'x'.repeat(100001) } } })).status).toBe(400);
  expect(fetchImpl).not.toHaveBeenCalled();
});

it('sanitizes upstream and token-count failures', async () => {
  const upstreamFailure = vi.fn(async url => url.endsWith('/responses/input_tokens')
    ? jsonResponse({ input_tokens: 700 })
    : jsonResponse({}, 401));
  const providerResult = await createTutorHandler({ apiKey: 'secret-test-key', fetchImpl: upstreamFailure })({ messages });
  expect(providerResult.status).toBe(502);
  expect(providerResult.body.message).toContain('OpenAI odrzucił klucz');
  expect(JSON.stringify(providerResult)).not.toContain('secret-test-key');

  const countFailure = vi.fn(async () => jsonResponse({}, 429));
  const countResult = await createTutorHandler({ apiKey: 'secret-test-key', fetchImpl: countFailure })({ messages });
  expect(countResult.status).toBe(502);
  expect(countResult.body.message).toContain('Licznik kontekstu OpenAI');
});

it('reports token-count connection failures safely and applies one overall request deadline', async () => {
  const unavailable = await createTutorHandler({ apiKey: 'secret-test-key', fetchImpl: async () => { throw new TypeError('network details'); } })({ messages });
  expect(unavailable.status).toBe(502);
  expect(unavailable.body.message).toContain('usługą liczenia kontekstu');
  expect(JSON.stringify(unavailable)).not.toContain('network details');

  const timedFetch = vi.fn((_url, options) => new Promise((_, reject) => {
    options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true });
  }));
  const timed = await createTutorHandler({ apiKey: 'secret-test-key', requestTimeoutMs: 10, fetchImpl: timedFetch })({ messages });
  expect(timed.status).toBe(504);
  expect(timedFetch).toHaveBeenCalledOnce();
});


it('keeps physical line numbers for blank lines, CRLF and the final empty line', async () => {
  let request;
  const fetchImpl = mockFetch({ onRequest: (url, body) => { if (url.endsWith('/responses')) request = body; } });
  await createTutorHandler({ apiKey: 'key', fetchImpl })({ messages, project: { ...project, files: { 'GameMain.java': 'first\r\n\r\nlast\r\n' } } });
  const snapshot = request.input.find(item => item.content?.includes('Bieżący snapshot'));
  expect(snapshot.content).toContain('1: first\n2: \n3: last\n4: ');
  expect(snapshot.content).toContain('nie kopiuj');
});


it('retrieves game genre guides as grounded documentation', async () => {
  const result = await createTutorHandler({ apiKey: 'key', fetchImpl: mockFetch() })({ messages: [{ role: 'user', content: 'Point and click' }] });
  expect(result.body.context.docs.some(doc => doc.source === 'docs/game-genres.md')).toBe(true);
});


it('places the current project after stale conversation and states read access even when edits are off', async () => {
 let request;
 const result = await createTutorHandler({ apiKey: 'key', fetchImpl: mockFetch({ onRequest: (url, body) => { if (url.endsWith('/responses')) request = body; } }) })({
  allowEdits:false, project:{...project, files:{'GameMain.java':'class GameMain extends Game { /* CURRENT */ }'}},
  messages:[{role:'user',content:'Pomóż'},{role:'assistant',content:'Nie mam dostępu do plików. Wklej kod.'},{role:'user',content:'Odczytaj aktualny kod'}]
 });
 expect(result.status).toBe(200);
 const stale = request.input.findIndex(item => item.content.includes('Nie mam dostępu'));
 const current = request.input.findIndex(item => item.content.includes('CURRENT'));
 expect(current).toBeGreaterThan(stale);
 expect(request.input.at(-1).content).toBe('Odczytaj aktualny kod');
 expect(request.instructions).toContain('Odczyt kodu działa niezależnie');
 expect(request.instructions).toContain('Nie proś o wklejenie');
 expect(request.tools.some(tool=>tool.name==='propose_project_files')).toBe(false);
});

it('forces an explicitly requested documentation search once, then allows a final answer', async () => {
 const requests=[]; let turn=0;
 const actualFetch=async(url,options)=>{
  if(url.endsWith('/input_tokens'))return jsonResponse({input_tokens:700});
  requests.push(JSON.parse(options.body));
  return jsonResponse(turn++===0 ? successfulResponse([{type:'function_call',name:'search_java_docs',call_id:'docs',arguments:JSON.stringify({query:'Projectile2D InputManager'})}]) : successfulResponse());
 };
 await createTutorHandler({apiKey:'key',fetchImpl:actualFetch})({project,allowEdits:true,messages:[{role:'user',content:'przeszukaj bazę'}]});
 expect(requests[0].tool_choice).toEqual({type:'function',name:'search_java_docs'});
 expect(requests[1].tool_choice).toBe('auto');
 expect(requests[0].instructions).toContain('kontynuuj');
 const disabled=[];
 await createTutorHandler({apiKey:'key',fetchImpl:mockFetch({onRequest:(url,body)=>{if(url.endsWith('/responses'))disabled.push(body);}})})({project,includeDocs:false,messages:[{role:'user',content:'przeszukaj bazę'}]});
 expect(disabled[0].tools).toBeUndefined();
});

it('delivers compilation diagnostics and an actual vision attachment to the provider',async()=>{
 let request;
 const fetchImpl=mockFetch({onRequest:(url,body)=>{if(url.endsWith('/responses'))request=body;}});
 const inspection={sourceKey:createHash('sha256').update(JSON.stringify(Object.entries(project.files))).digest('hex'),compilation:{ok:false,executed:false,diagnostics:[{lineNumber:3,message:'missing semicolon'}]},screenshot:'data:image/jpeg;base64,/9j/AA=='};
 const result=await createTutorHandler({apiKey:'test',fetchImpl})({messages,project,inspection});
 expect(result.status).toBe(200);
 const evidence=request.input.find(item=>Array.isArray(item.content));
 expect(evidence.content[0].text).toContain('missing semicolon');
 expect(evidence.content[1]).toMatchObject({type:'input_image',image_url:inspection.screenshot});
});
