import {afterEach, expect, it} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {AlgorithmBoard,EventBoard} from './PracticeBoard.jsx';
import {swingBasics} from '../data/swingBasics.js';
import {taskLearningFor} from '../data/taskLearning.js';
import LessonPilot from './LessonPilot.jsx';

afterEach(cleanup);

it('shows which events a listener receives',()=>{
  render(<EventBoard gui/>);
  const click=name=>fireEvent.click(screen.getByText(name));
  click('+1');
  expect(screen.getByRole('status')).toHaveTextContent('brak listenera');
  click('Podłącz listener');
  click('+1');
  expect(screen.getByText('Punkty · 1')).toBeInTheDocument();
  click('Od nowa');
  expect(screen.getByText('Punkty · 0')).toBeInTheDocument();
});
it('rejects unsorted input and resets the search on data change',()=>{
  render(<AlgorithmBoard id="algorithms-09-task"/>);
  fireEvent.click(screen.getByText(/Następny krok/));
  fireEvent.change(screen.getByLabelText('Tablica'),{target:{value:'4 1'}});
  expect(screen.getByRole('alert')).toHaveTextContent('rosnąco');
  fireEvent.click(screen.getByText('Brak celu'));
  expect(screen.getByText(/Krok 1 \//)).toBeInTheDocument();
});
it.each(swingBasics)('renders each Swing exercise and its quiz in $id',lesson=>{
  for(const task of lesson.tasks){
    const learning=taskLearningFor(task.id);
    const view=render(<LessonPilot lesson={lesson} activeTask={task} learning={learning} completedTasks={[]}/>);
    expect(view.container.textContent).toContain(learning.prediction.quizQuestion);
    expect(view.container.textContent).toContain(task.title);
    view.unmount();
  }
});

it('changes the region assignment in the form model',()=>{
  const lesson=swingBasics[2];
  render(<LessonPilot lesson={lesson} learning={taskLearningFor(lesson.tasks[2].id)} activeTask={lesson.tasks[2]} completedTasks={[]}/>);
  expect(screen.getByText(/NORTH → akcje/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Tytuł u góry'}));
  expect(screen.getByText(/NORTH → tytul/)).toBeInTheDocument();
});
