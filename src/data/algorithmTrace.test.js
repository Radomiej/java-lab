import {it,expect} from 'vitest';
import {algorithmTrace} from './algorithmTrace.js';

it.each(['02','03','04'])('sorts duplicates and negatives without modifying input (%s)',number=>{
  for(const values of [[-1],[4,-3,4,0],[1,2,3],[3,2,1],[9,9,9],[8,6,7,5,3,0,9,-2]]) {
    const original=[...values];
    const {steps}=algorithmTrace('algorithms-'+number+'-task',values);
    expect(steps.at(-1).values).toEqual([...values].sort((a,b)=>a-b));
    expect(steps[0].values).toEqual(original);
    expect(values).toEqual(original);
  }
});
it('searches both ends, rejects a missing target and keeps a valid index for duplicates',()=>{
  const values=[-7,-3,0,2,2,9];
  for(const goal of [-7,-3,0,1,2,9,10,-8]){
    const {steps}=algorithmTrace('algorithms-09-task',values,goal);
    const index=steps.at(-1).vars.wynik;
    expect(index<0?null:values[index]).toBe(values.includes(goal)?goal:null);
    expect(steps.every(step=>!step.highlight||step.highlight.every(i=>i>=step.range[0]&&i<=step.range[1]))).toBe(true);
  }
});
it('finds the largest negative number',()=>{
  expect(algorithmTrace('algorithms-01-task',[-8,-4,-1]).steps.at(-1).vars.wynik).toBe(-1);
});
