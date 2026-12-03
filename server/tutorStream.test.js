// @vitest-environment node
import {it,expect} from 'vitest';
import {readOpenAIResponse,readProviderCompletion,readTutorStream} from '../shared/lab-game-v2/tutorStream.js';
const response=text=>new Response(new ReadableStream({start(controller){const bytes=new TextEncoder().encode(text);for(let i=0;i<bytes.length;i+=3)controller.enqueue(bytes.slice(i,i+3));controller.close();}}),{headers:{'Content-Type':'text/event-stream'}});
it('streams Unicode deltas, skips heartbeats and assembles tool calls only at completion',async()=>{
 const events=[];
 const frames=[{choices:[{delta:{content:'Zażółć'}}]},{choices:[{delta:{tool_calls:[{index:0,id:'call',function:{name:'propose_project_',arguments:'{"message":"ok",'}}]}}]},{choices:[{delta:{tool_calls:[{index:0,function:{name:'files',arguments:'"proposals":[]}'}}]}}]}];
 const result=await readProviderCompletion(response(': waiting\r\n\r\n'+frames.map(frame=>'data: '+JSON.stringify(frame)+'\r\n\r\n').join('')+'data: [DONE]\r\n\r\n'),event=>events.push(event));
 expect(events[0]).toEqual({type:'delta',text:'Zażółć'});
 expect(result.choices[0].message.tool_calls[0].function).toEqual({name:'propose_project_files',arguments:'{"message":"ok","proposals":[]}'});
});
it('rejects truncated streams and errors after partial text',async()=>{
 await expect(readProviderCompletion(response('data: {"choices":[{"delta":{"content":"partial"}}]}\n\n'))).rejects.toThrow('przed ukończeniem');
 await expect(readProviderCompletion(response('data: {"error":{"message":"secret provider details"}}\n\n'))).rejects.toThrow('Dostawca przerwał');
});
it('reads OpenAI Responses API streaming output and usage for context/cache reporting',async()=>{
 const events=[];
 const completed={status:'completed',output:[{type:'message',content:[{type:'output_text',text:'Odpowiedź'}]}],output_text:'Odpowiedź',usage:{input_tokens:1200,output_tokens:24,total_tokens:1224,input_tokens_details:{cached_tokens:1024,cache_write_tokens:0}}};
 const frames=[{type:'response.output_text.delta',delta:'Odpowiedź'},{type:'response.completed',response:completed}];
 const result=await readOpenAIResponse(response(frames.map(frame=>'event: '+frame.type+'\ndata: '+JSON.stringify(frame)+'\n\n').join('')),event=>events.push(event));
 expect(events).toContainEqual({type:'delta',text:'Odpowiedź'});
 expect(result.usage.input_tokens_details.cached_tokens).toBe(1024);
});
it('delivers live events before the final answer and rejects missing completion',async()=>{
 const events=[];
 const result=await readTutorStream(response('data: {"type":"delta","text":"Kamera"}\n\ndata: {"type":"done","message":"Kamera","proposals":[]}\n\n'),event=>events.push(event));
 expect(events).toEqual([{type:'delta',text:'Kamera'}]);expect(result.message).toBe('Kamera');
 await expect(readTutorStream(response('data: {"type":"delta","text":"partial"}\n\n'))).rejects.toThrow('nie została ukończona');
});

it('identifies an output limit instead of advising an identical retry', async () => {
 const event={type:'response.incomplete',response:{status:'incomplete',incomplete_details:{reason:'max_output_tokens'}}};
 await expect(readOpenAIResponse(response('data: '+JSON.stringify(event)+'\n\n'))).rejects.toThrow(/krótszy|jednym pliku/);
 await expect(readOpenAIResponse(new Response(JSON.stringify(event.response),{headers:{'Content-Type':'application/json'}}))).rejects.toThrow(/krótszy|jednym pliku/);
});

it('streams tool start with its stable call id before the final response',async()=>{
 const events=[];
 const item={type:'function_call',call_id:'call-1',name:'search_java_docs',arguments:'{"query":"Camera2D"}'};
 const frames=[{type:'response.output_item.added',item:{...item,arguments:''}},{type:'response.output_item.done',item},{type:'response.completed',response:{status:'completed',output:[item]}}];
 await readOpenAIResponse(response(frames.map(frame=>'data: '+JSON.stringify(frame)+'\n\n').join('')),event=>events.push(event));
 expect(events.filter(event=>event.type==='tool_call')).toEqual([
  {type:'tool_call',id:'call-1',name:'search_java_docs',status:'running'},
  {type:'tool_call',id:'call-1',name:'search_java_docs',status:'running',input:{query:'Camera2D'}},
 ]);
});

it('does not crash the stream while projecting malformed proposal arguments',async()=>{
 for(const proposals of [{},[null,3,{path:'Example.java',operation:'write'}]]){
  const events=[];
  const item={type:'function_call',call_id:'invalid',name:'propose_project_files',arguments:JSON.stringify({proposals})};
  const frames=[{type:'response.output_item.done',item},{type:'response.completed',response:{status:'completed',output:[item]}}];
  await expect(readOpenAIResponse(response(frames.map(frame=>'data: '+JSON.stringify(frame)+'\n\n').join('')),event=>events.push(event))).resolves.toBeTruthy();
  expect(Array.isArray(events[0].input.files)).toBe(true);
 }
});
