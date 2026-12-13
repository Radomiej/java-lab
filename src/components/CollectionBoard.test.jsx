import {it,expect} from 'vitest';
import {render,screen,fireEvent,within} from '@testing-library/react';
import CollectionBoard from './CollectionBoard.jsx';
import {collections,collectionLearning} from '../data/collections.js';
import {evaluateTaskCheck} from '../services/taskExecution.js';

it('compares repetitions and handles undo, capacity and empty state',()=>{
  const {container}=render(<CollectionBoard step={0}/>);
  const click=name=>fireEvent.click(screen.getByRole('button',{name}));
  const [list,set,map]=Array.from(container.querySelectorAll('.bag-row'),row=>within(row));
  click('Dodaj rubin');
  expect(list.getAllByText('rubin')).toHaveLength(2);
  expect(set.getAllByText('rubin')).toHaveLength(1);
  expect(map.getAllByText('× 2')).toHaveLength(2);
  click('Cofnij');
  expect(map.getAllByText('× 2')).toHaveLength(1);
  for(let i=0;i<5;i++) click('Dodaj klucz');
  expect(screen.getByRole('button',{name:'Dodaj klucz'})).toBeDisabled();
  click('Opróżnij');
  expect(screen.getAllByText('Brak elementów')).toHaveLength(3);
  expect(screen.getByRole('button',{name:'Cofnij'})).toBeDisabled();
});
it.each(collections.tasks)('checks $id and its prediction',task=>{
  const result={ok:true,output:task.outputChecks[0].values.join('\n')};
  expect(evaluateTaskCheck(task,task.starterFiles,result).passed).toBe(false);
  expect(evaluateTaskCheck(task,task.solutionFiles,result).passed).toBe(true);
  expect(evaluateTaskCheck(task,task.solutionFiles,{...result,output:'0'}).passed).toBe(false);
  expect(collectionLearning[task.id].prediction.options.filter(x=>x.correct)).toHaveLength(1);
});
