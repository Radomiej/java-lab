import {it,expect} from 'vitest';
import {render,screen,fireEvent} from '@testing-library/react';
import RuntimeConsole from './RuntimeConsole.jsx';
it('shows actionable error first and keeps its technical trace collapsed',()=>{
 render(<RuntimeConsole runner={{status:'error',error:'Obiekt Enemy: brakuje Collider2D',technicalDetails:'wasm stack trace',output:'old output'}}/>);
 expect(screen.getByLabelText('Wynik programu i komunikaty kompilatora')).toHaveTextContent('brakuje Collider2D');
 const details=screen.getByText('Szczegóły techniczne błędu').closest('details');expect(details).not.toHaveAttribute('open');
 fireEvent.click(screen.getByText('Szczegóły techniczne błędu'));expect(details).toHaveAttribute('open');
});
