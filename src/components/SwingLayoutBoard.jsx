import {useState} from 'react';
import './PracticeBoard.css';

const variants = [
  ['Z lewej','Na środku','Z prawej'],
  ['1 × 4','2 × 2','4 × 1'],
  ['Zamień górę z dołem','Tytuł u góry'],
];

export default function SwingLayoutBoard({step}) {
  const [choice,setChoice] = useState(0);
  const alignment = step===0 ? ['flex-start','center','flex-end'][choice] : 'flex-end';
  const columns = step===1 ? [4,2,1][choice] : 2;
  const swapped = step===2 && choice===0;
  return <section className="practice-board swing-demo" aria-label="Model formularza">
    <strong>{['Jak przesunąć całą grupę?','Ile wierszy i kolumn potrzeba?','Który panel ma rosnąć?'][step]}</strong>
    <div className="practice-actions">
      {variants[step].map((label,i)=><button type="button" key={label} aria-pressed={choice===i} onClick={()=>setChoice(i)}>{label}</button>)}
    </div>
    <div className="swing-window">
      {step===2 && <b style={{order:swapped?2:0}}>Zgłoszenie</b>}
      {step>0 && <div className="swing-fields" style={{gridTemplateColumns:'repeat('+columns+',minmax(0,1fr))'}}>
        <span>Imię</span><i/><span>Klasa</span><i/>
      </div>}
      <div className="swing-footer" style={{justifyContent:alignment,order:swapped?0:2,gap:step===0 && choice!==2?4:8}}>
        <span>Anuluj</span><span>Zapisz</span>
      </div>
    </div>
    <p role="status">{[
      'FlowLayout · '+['LEFT','CENTER','RIGHT'][choice]+' · odstęp '+(choice===2?8:4)+' px',
      'GridLayout · '+(4/columns)+' × '+columns+' · trzecia komórka to Klasa',
      'BorderLayout · NORTH → '+(swapped?'akcje':'tytul')+' · CENTER → pola · SOUTH → '+(swapped?'tytul':'akcje'),
    ][step]}</p>
    <small>To model. Odtwórz układ w Main.java i uruchom program.</small>
  </section>;
}
