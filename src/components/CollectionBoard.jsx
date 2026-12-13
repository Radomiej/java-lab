import {useState} from 'react';
import './CollectionBoard.css';

const items = {
  klucz: <path fill="#fbc55a" d="M17 3a7 7 0 0 0-6 10L2 22v6h6v-4h4v-4l3-3A7 7 0 1 0 17 3Zm3 4a2 2 0 1 1 0 4 2 2 0 1 1 0-4Z" fillRule="evenodd"/>,
  rubin: <g stroke="#a51f55" strokeWidth="1.2"><path fill="#ff668b" d="M2 12 9 4h14l7 8-14 16Z"/><path fill="#ffafc4" d="m2 12 28 0M10 12l6-8 6 8-6 16Z"/></g>,
  mapa: <g stroke="#16776b" strokeLinejoin="round"><path fill="#7ae5ce" d="m2 7 9-4 10 4 9-4v22l-9 4-10-4-9 4Z"/><path fill="#d0fff2" d="M11 3v22l10 4V7Z"/><path fill="none" strokeWidth="2" strokeDasharray="3 2" d="M5 19Q9 8 15 16T27 11"/></g>,
};
function Item({name}) {
  return <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">{items[name]}</svg>;
}

export default function CollectionBoard({step}) {
  const [bag,setBag]=useState(['klucz','rubin','klucz']);
  const unique=[...new Set(bag)];
  const counts=new Map();
  for(const name of bag) counts.set(name,(counts.get(name) || 0)+1);
  const rows=[
    ['List','W jakiej kolejności?',bag.map((name,i)=>[name,i])],
    ['Set','Jakie rodzaje?',unique.map(name=>[name])],
    ['Map','Ile sztuk każdego?',Array.from(counts)],
  ];
  return <section className="bag-demo" aria-label="Porównanie kolekcji">
    <h2>Co trafiło do plecaka?</h2>
    <p>Dodaj przedmiot, który już masz. Gdzie pojawi się nowa pozycja, a gdzie zmieni się liczba?</p>
    <div className="bag-controls">
      {Object.keys(items).map(name=><button type="button" key={name} disabled={bag.length>=8} onClick={()=>setBag([...bag,name])}><Item name={name}/>Dodaj {name==='mapa'?'mapę':name}</button>)}
      <button type="button" disabled={!bag.length} onClick={()=>setBag(bag.slice(0,-1))}>Cofnij</button>
      <button type="button" onClick={()=>setBag([])}>Opróżnij</button>
    </div>
    {rows.map(([type,question,cells],i)=><div className="bag-row" key={type} data-active={step===i}>
      <div><strong>{type}</strong><small>{question}</small></div>
      <div className="bag-values">
        {cells.map(([name,value],j)=><span key={j}>{i===0&&<b>{value}</b>}<Item name={name}/>{name}{i===2&&<b>× {value}</b>}</span>)}
        {!cells.length && <span>Brak elementów</span>}
      </div>
    </div>)}
    <p role="status">{bag.length===8?'Plecak pełny. Cofnij ostatni ruch lub opróżnij plecak. ':''}Przedmioty · {bag.length}/8　 Rodzaje · {unique.length}</p>
  </section>;
}
