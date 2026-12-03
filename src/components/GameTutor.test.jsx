import {afterEach,it,expect,vi} from 'vitest';
import {act,cleanup,render,fireEvent,screen,waitFor} from '@testing-library/react';
import GameTutor from './GameTutor.jsx';
afterEach(cleanup);
it('cancels an in-flight answer on closing without applying or displaying it later',async()=>{
 let finish;let signal;
 const onApply=vi.fn();const sendMessage=vi.fn((payload,options)=>{signal=options.signal;return new Promise(resolve=>{finish=resolve;});});
 render(<GameTutor project={project} projectRevision={0} onApply={onApply} loadConfig={loadConfig} sendMessage={sendMessage}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'pomoc'}});fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));
 fireEvent.click(screen.getByRole('button',{name:'Zamknij panel korepetytora'}));expect(signal.aborted).toBe(true);
 finish({message:'obsolete',proposals:[]});
 fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');
 expect(screen.queryByText('obsolete')).not.toBeInTheDocument();expect(onApply).not.toHaveBeenCalled();
});
const project={version:1,mainClass:'GameMain',files:{'GameMain.java':'class GameMain extends Game {}'}};
const loadConfig=async()=>({enabled:true,configured:true,provider:'openai',model:'gpt-6-luna',modelLabel:'GPT-6 Luna'});
it('does not share source by default, renders inert text and closes with Escape',async()=>{
  const sendMessage=vi.fn(async()=>({message:'<script>bad()</script>',proposals:[]}));
  render(<GameTutor project={project} projectRevision={0} onApply={()=>{}} loadConfig={loadConfig} sendMessage={sendMessage}/>);
  fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');
  expect(screen.getAllByRole('checkbox')).toHaveLength(2);expect(screen.getAllByRole('checkbox')[0].checked).toBe(false);expect(screen.getAllByRole('checkbox')[1].checked).toBe(true);
  fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'pomoc'}});fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));
  await screen.findByText('<script>bad()</script>');expect(sendMessage.mock.calls[0][0].project).toEqual(project);expect(sendMessage.mock.calls[0][0].allowEdits).toBe(false);expect(sendMessage.mock.calls[0][0].includeDocs).toBe(true);expect(document.querySelector('script')).toBeNull();
  fireEvent.keyDown(screen.getByLabelText('Twoje pytanie'),{key:'Escape'});expect(screen.queryByLabelText('Twoje pytanie')).not.toBeInTheDocument();await waitFor(()=>expect(screen.getByRole('button',{name:'Pomoc AI'})).toHaveFocus());
});
it('shows readable context usage, cached token meter, sources, and tool-search activity',async()=>{
  let notify,finish;
  const sendMessage=vi.fn((_payload,options)=>{notify=options.onEvent;return new Promise(resolve=>{finish=resolve;});});
  render(<GameTutor project={project} projectRevision={0} onApply={()=>{}} loadConfig={loadConfig} sendMessage={sendMessage}/>);
  fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');
  fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'Jak skoczyć?'}});fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));
  notify({type:'status',phase:'searching'});
  await waitFor(()=>expect(screen.getByText('Tutor przeszukuje dokumentację silnika…')).toBeInTheDocument());
  finish({message:'Skok wykonuje `jump()`.',proposals:[],context:{inputTokens:500,cachedTokens:125,cacheWriteTokens:20,outputTokens:30,totalTokens:530,limit:1000,historyMessages:1,docsEnabled:true,docs:[{source:'shared/lab-game-v2/API.md',title:'PlatformerCharacterController2D',excerpt:'jump() skacze z podłoża.'}],projectFiles:[]}});
  await screen.findByText(/Skok wykonuje/);
  await waitFor(()=>expect(screen.getByText(/Kontekst:/)).toBeInTheDocument());
  fireEvent.click(screen.getByText(/Kontekst:/));
  expect(screen.getByRole('progressbar',{name:'Zużycie kontekstu 50%'})).toBeInTheDocument();
  fireEvent.click(screen.getByText('Źródła dokumentacji (1)'));
  expect(screen.getAllByText('shared/lab-game-v2/API.md')).toHaveLength(2);
});
it('only applies opted-in Java proposals after explicit approval',async()=>{
  const onApply=vi.fn();const sendMessage=vi.fn(async()=>({message:'Dodaj ruch',proposals:[{path:'Move.java',content:'class Move extends Component {}',reason:'ruch'}]}));
  render(<GameTutor project={project} projectRevision={0} onApply={onApply} loadConfig={loadConfig} sendMessage={sendMessage}/>);
  fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');fireEvent.click(screen.getAllByRole('checkbox')[0]);
  fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'dodaj'}});fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));await screen.findByRole('heading',{name:'Dodaj: Move.java'});
  expect(sendMessage.mock.calls[0][0].project).toEqual(project);expect(onApply).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('button',{name:'Zastosuj Move.java'}));await waitFor(()=>expect(onApply).toHaveBeenCalledOnce());
});

it('sends with Enter and leaves Shift+Enter and composition for text entry', async () => {
 const sendMessage=vi.fn(async()=>({message:'Odpowiedź',proposals:[]}));
 render(<GameTutor project={project} projectRevision={0} onApply={()=>{}} loadConfig={loadConfig} sendMessage={sendMessage}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'})); await screen.findByText('GPT-6 Luna');
 const input=screen.getByLabelText('Twoje pytanie');
 fireEvent.change(input,{target:{value:'Kamera'}});
 fireEvent.keyDown(input,{key:'Enter',shiftKey:true}); expect(sendMessage).not.toHaveBeenCalled();
 fireEvent.keyDown(input,{key:'Enter',isComposing:true}); expect(sendMessage).not.toHaveBeenCalled();
 fireEvent.keyDown(input,{key:'Enter'}); await waitFor(()=>expect(sendMessage).toHaveBeenCalledOnce());
 expect(sendMessage.mock.calls[0][0].messages.at(-1).content).toBe('Kamera');
 await waitFor(()=>expect(input).toHaveFocus());
});

it('retries the same request without duplicate messages and shows live text before completion',async()=>{
 let finish;let streamed;
 const sendMessage=vi.fn().mockRejectedValueOnce(new Error('Provider failed')).mockImplementationOnce((payload,options)=>{streamed=options.onEvent;return new Promise(resolve=>{finish=resolve;});});
 render(<GameTutor project={project} projectRevision={0} onApply={()=>{}} loadConfig={loadConfig} sendMessage={sendMessage}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'Jak dodać kamerę?'}});fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));await screen.findByText('Provider failed');
 fireEvent.click(screen.getByRole('button',{name:'Spróbuj ponownie'}));await waitFor(()=>expect(sendMessage).toHaveBeenCalledTimes(2));
 expect(sendMessage.mock.calls[1][0].messages).toEqual(sendMessage.mock.calls[0][0].messages);
 expect(screen.getAllByText('Jak dodać kamerę?')).toHaveLength(1);
 streamed({type:'delta',text:'Dodaj Camera2D.'});await screen.findByText('Dodaj Camera2D.');
 finish({message:'Dodaj Camera2D.',proposals:[]});await waitFor(()=>expect(screen.queryByRole('button',{name:'Anuluj'})).not.toBeInTheDocument());
 expect(screen.getAllByText('Dodaj Camera2D.')).toHaveLength(1);
});



it('keeps both consecutive student messages as user bubbles after a failed reply', async () => {
  const sendMessage = vi.fn().mockRejectedValueOnce(new Error('Przerwane połączenie'))
    .mockResolvedValueOnce({ message: 'Odpowiedź tutora', proposals: [] });
  render(<GameTutor project={project} projectRevision={0} onApply={() => {}} loadConfig={loadConfig} sendMessage={sendMessage} />);
  fireEvent.click(screen.getByRole('button', { name: 'Pomoc AI' }));
  await screen.findByText('GPT-6 Luna');
  const input = screen.getByLabelText('Twoje pytanie');
  fireEvent.change(input, { target: { value: 'Pierwsze pytanie ucznia' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  await screen.findByRole('alert');
  fireEvent.change(input, { target: { value: 'Dopowiedzenie ucznia' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  await screen.findByText('Odpowiedź tutora');
  expect([...document.querySelectorAll('.game-tutor-history > article')].map(node => node.dataset.role)).toEqual(['user', 'user', 'assistant']);
  expect(sendMessage.mock.calls[1][0].messages.map(message => message.role)).toEqual(['user', 'user']);
});

it('aborts on closing and ignores a late answer after reopening', async () => {
  let finish;
  let requestSignal;
  const sendMessage = vi.fn((_payload, options) => {
    requestSignal = options.signal;
    return new Promise(resolve => { finish = resolve; });
  });
  render(<GameTutor project={project} projectRevision={0} onApply={() => {}} loadConfig={loadConfig} sendMessage={sendMessage} />);
  fireEvent.click(screen.getByRole('button', { name: 'Pomoc AI' }));
  await screen.findByText('GPT-6 Luna');
  fireEvent.change(screen.getByLabelText('Twoje pytanie'), { target: { value: 'Pierwsze pytanie' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  fireEvent.click(screen.getByRole('button', { name: 'Zamknij panel korepetytora' }));
  expect(requestSignal.aborted).toBe(true);
  finish({ message: 'Spóźniona odpowiedź', proposals: [] });
  fireEvent.click(screen.getByRole('button', { name: 'Pomoc AI' }));
  await waitFor(() => expect(screen.queryByText('Spóźniona odpowiedź')).not.toBeInTheDocument());
});


it('keeps interrupted tutor text in history before the next student message', async () => {
  let notify;
  const sendMessage = vi.fn().mockImplementationOnce((_payload, options) => {
    notify = options.onEvent;
    return new Promise(() => {});
  }).mockResolvedValueOnce({ message: 'Dalsza odpowiedź', proposals: [] });
  render(<GameTutor project={project} projectRevision={0} onApply={() => {}} loadConfig={loadConfig} sendMessage={sendMessage} />);
  fireEvent.click(screen.getByRole('button', { name: 'Pomoc AI' }));
  await screen.findByText('GPT-6 Luna');
  const input = screen.getByLabelText('Twoje pytanie');
  fireEvent.change(input, { target: { value: 'Jak zrobić skok?' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  act(() => notify({ type: 'delta', text: 'Dodaj kontroler platformówki.' }));
  await screen.findByText('Dodaj kontroler platformówki.');
  fireEvent.click(screen.getByRole('button', { name: 'Anuluj' }));
  expect(screen.getByText(/Odpowiedź częściowa/)).toBeInTheDocument();
  fireEvent.change(input, { target: { value: 'Kontynuuj' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  await screen.findByText('Dalsza odpowiedź');
  expect(sendMessage.mock.calls[1][0].messages).toEqual([
    { role: 'user', content: 'Jak zrobić skok?' },
    { role: 'assistant', content: 'Dodaj kontroler platformówki.\n\n[Odpowiedź tutora została przerwana w tym miejscu.]' },
    { role: 'user', content: 'Kontynuuj' },
  ]);
  expect(screen.getAllByText('Dodaj kontroler platformówki.')).toHaveLength(1);
});


it('bounds an interrupted long reply so it cannot poison later request validation', async () => {
  let notify;
  const sendMessage = vi.fn().mockImplementationOnce((_payload, options) => {
    notify = options.onEvent; return new Promise(() => {});
  }).mockResolvedValueOnce({ message: 'Dalsza odpowiedź', proposals: [] });
  render(<GameTutor project={project} projectRevision={0} onApply={() => {}} loadConfig={loadConfig} sendMessage={sendMessage} />);
  fireEvent.click(screen.getByRole('button', { name: 'Pomoc AI' })); await screen.findByText('GPT-6 Luna');
  fireEvent.change(screen.getByLabelText('Twoje pytanie'), { target: { value: 'Dłuższy przykład' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' }));
  act(() => notify({ type: 'delta', text: 'kod '.repeat(2100) }));
  fireEvent.click(screen.getByRole('button', { name: 'Anuluj' }));
  fireEvent.change(screen.getByLabelText('Twoje pytanie'), { target: { value: 'Dalej' } });
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij pytanie' })); await screen.findByText('Dalsza odpowiedź');
  const partial = sendMessage.mock.calls[1][0].messages.find(message => message.role === 'assistant');
  expect(partial.content.length).toBeLessThanOrEqual(8000);
  expect(partial.content).toContain('przerwana');
});


it('sends refreshed editor files on the next question with edits still disabled', async () => {
 const sendMessage=vi.fn(async()=>({message:'Sprawdziłem aktualny kod.',proposals:[]}));
 const {rerender}=render(<GameTutor project={project} projectRevision={0} onApply={()=>{}} loadConfig={loadConfig} sendMessage={sendMessage}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'Sprawdź kod'}});
 fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));await screen.findByText('Sprawdziłem aktualny kod.');
 const path=Object.keys(project.files)[0];
 const refreshed={...project,files:{...project.files,[path]:'// najnowsza treść z edytora'}};
 rerender(<GameTutor project={refreshed} projectRevision={0} onApply={()=>{}} loadConfig={loadConfig} sendMessage={sendMessage}/>);
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'Napraw nowy błąd'}});
 fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));
 await waitFor(()=>expect(sendMessage).toHaveBeenCalledTimes(2));
 expect(sendMessage.mock.calls[1][0].project.files[path]).toBe('// najnowsza treść z edytora');
 expect(sendMessage.mock.calls[1][0].allowEdits).toBe(false);
});

it('inspects the same snapshot before asking the model and requests an image only when asked',async()=>{
 const inspection={sourceKey:'snapshot',compilation:{ok:false,executed:false,diagnostics:[]}};
 const onInspect=vi.fn(async()=>inspection);
 const sendMessage=vi.fn(async()=>({message:'Compiler found an error.',proposals:[]}));
 render(<GameTutor project={project} projectRevision={0} onApply={()=>{}} onInspect={onInspect} loadConfig={loadConfig} sendMessage={sendMessage}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'screenshot'}});
 fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));
 await screen.findByText('Compiler found an error.');
 expect(onInspect.mock.calls[0][0]).toEqual(project);
 expect(onInspect.mock.calls[0][1].includeScreenshot).toBe(true);
 expect(sendMessage.mock.calls[0][0].inspection).toEqual(inspection);
});

it('keeps separate tool bubbles in order after the final answer and out of model history',async()=>{
 const sendMessage=vi.fn(async(payload,{onEvent})=>{
  if(sendMessage.mock.calls.length===1){
   onEvent({type:'tool_call',id:'s1',name:'search_java_docs',status:'running',input:{query:'Camera2D'}});
   onEvent({type:'tool_call',id:'s1',name:'search_java_docs',status:'completed',output:{matches:2}});
   onEvent({type:'tool_call',id:'s2',name:'search_java_docs',status:'completed',input:{query:'Layers'},output:{matches:1}});
  }
  return {message:'Gotowa odpowiedź.',proposals:[]};
 });
 render(<GameTutor project={project} projectRevision={0} onApply={()=>{}} loadConfig={loadConfig} sendMessage={sendMessage}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'szukaj'}});fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));
 await screen.findByText('Gotowa odpowiedź.');
 expect(document.querySelectorAll('[data-role="tool"]')).toHaveLength(2);
 expect(document.querySelectorAll('[data-role="tool"]')[0]).toHaveTextContent('Camera2D');
 expect(document.querySelectorAll('[data-role="tool"]')[1]).toHaveTextContent('Layers');
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'dalej'}});fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));
 await waitFor(()=>expect(sendMessage).toHaveBeenCalledTimes(2));
 expect(sendMessage.mock.calls[1][0].messages.every(m=>!m.toolCalls&&['user','assistant'].includes(m.role))).toBe(true);
 expect(document.querySelectorAll('[data-role="tool"]')).toHaveLength(2);
});

it('shows the exact screenshot attached to the request inside its tool bubble',async()=>{
 const image='data:image/jpeg;base64,/9j/AA==';
 const sendMessage=vi.fn(async()=>({message:'Widzę grę.',proposals:[]}));
 const onInspect=async()=>({compilation:{ok:true,executed:false,diagnostics:[]},screenshot:image,screenshotNote:'Obraz obecnej gry.'});
 render(<GameTutor project={project} projectRevision={0} onApply={()=>{}} onInspect={onInspect} loadConfig={loadConfig} sendMessage={sendMessage}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'screenshot'}});fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));
 await screen.findByText('Widzę grę.');
 expect(screen.getByRole('img',{name:'Obraz gry dołączony do zapytania do tutora'})).toHaveAttribute('src',sendMessage.mock.calls[0][0].inspection.screenshot);
 expect(document.querySelectorAll('[data-role="tool"]')).toHaveLength(2);
});
it('marks a pending tool interrupted on cancel and ignores late events',async()=>{
 let notify;
 const sendMessage=(_payload,{onEvent})=>{notify=onEvent;onEvent({type:'tool_call',id:'pending',name:'search_java_docs',status:'running',input:{query:'Input'}});return new Promise(()=>{});};
 render(<GameTutor project={project} projectRevision={0} onApply={()=>{}} loadConfig={loadConfig} sendMessage={sendMessage}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pomoc AI'}));await screen.findByText('GPT-6 Luna');
 fireEvent.change(screen.getByLabelText('Twoje pytanie'),{target:{value:'szukaj'}});fireEvent.click(screen.getByRole('button',{name:'Wyślij pytanie'}));
 await screen.findByText('W toku');fireEvent.click(screen.getByRole('button',{name:'Anuluj'}));
 expect(screen.getByText('Przerwano')).toBeInTheDocument();
 act(()=>notify({type:'tool_call',id:'pending',name:'search_java_docs',status:'completed'}));
 expect(screen.getByText('Przerwano')).toBeInTheDocument();
});
