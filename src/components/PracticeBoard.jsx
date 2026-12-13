import {useState} from 'react';
import {algorithmTrace,algorithmInputs} from '../data/algorithmTrace.js';
import StepTrial from './StepTrial.jsx';
import './PracticeBoard.css';

export function AlgorithmBoard({id}) {
  const initial=algorithmInputs[id];
  const binary=id==='algorithms-09-task';
  const [input,edit]=useState(initial.join(' '));
  const [goal,choose]=useState('8');
  const tokens=input.trim().split(/[ ,]+/);
  const values=tokens.map(Number);
  const valid=token=>/^-?\d{1,2}$/.test(token);
  const error=tokens.length>8||!tokens.every(valid)?'Wpisz od 1 do 8 liczb całkowitych od −99 do 99, rozdzielonych spacjami.'
    :binary&&values.some((v,i)=>i>0&&v<values[i-1])?'Najpierw uporządkuj liczby rosnąco. Inaczej odrzucenie połowy może usunąć szukaną wartość.'
    :binary&&!valid(goal)?'Podaj cel od −99 do 99.':'';
  return <section className="practice-board" aria-label="Algorytm na własnych danych">
    <strong>Prześledź algorytm na swoich danych</strong>
    <div className="practice-actions">
      <label>Tablica <input value={input} maxLength={40} onChange={e=>edit(e.target.value)}/></label>
      {binary&&<label>Cel <input size={3} value={goal} onChange={e=>choose(e.target.value)}/></label>}
      <button type="button" onClick={()=>{edit('-8 -4 -4 -1');choose('-3')}}>{binary?'Brak celu':'Liczby ujemne'}</button>
      <button type="button" onClick={()=>{edit(initial.join(' '));choose('8')}}>Dane z lekcji</button>
    </div>
    {error?<p role="alert">{error}</p>:<StepTrial key={input+'|'+goal} trace={algorithmTrace(id,values,Number(goal))}/>}
  </section>;
}

export function EventBoard({gui}) {
  const [attached,attach]=useState(!gui);
  const [log,setLog]=useState([]);
  const points=log.at(-1)?.points??0;
  function send(command) {
    const next=attached?(command==='reset'?0:points+1):points;
    setLog([...log.slice(-3),{command,points:next,attached}]);
  }
  return <section className="practice-board" aria-label="Próba obsługi zdarzeń">
    <strong>{gui?'Sprawdź, co zmienia rejestracja listenera':'Próba bez okna · wywołaj metodę z main'}</strong>
    <p>{gui?'Najpierw kliknij +1. Następnie podłącz listener i ponów próbę.':'Wyślij dwie komendy dodaj, potem reset. Przewidź wynik przed każdym wywołaniem.'}</p>
    <div className="practice-actions">
      {gui&&<button type="button" aria-pressed={attached} onClick={()=>attach(!attached)}>{attached?'Odłącz listener':'Podłącz listener'}</button>}
      <button type="button" onClick={()=>send('dodaj')}>{gui?'+1':'Wyślij dodaj'}</button>
      <button type="button" onClick={()=>send('reset')}>{gui?'Od nowa':'Wyślij reset'}</button>
      <strong>Punkty · {points}</strong>
    </div>
    <div className="event-log" role="status">{!log.length?'Czekam na pierwsze zdarzenie.':log.map(({attached,command,points},i)=>
      <code key={i}>{gui?'JButton':'main'} → "{command}" → {attached?'actionPerformed(e) → '+points:'brak listenera · wynik bez zmian'}</code>)}</div>
  </section>;
}
