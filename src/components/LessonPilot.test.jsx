import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import LessonPilot from './LessonPilot.jsx';
import { gameDevTaskLearning } from '../data/gameDevTaskLearning.js';

beforeEach(()=>{ vi.spyOn(window,'scrollTo').mockImplementation(()=>{}); });
afterEach(()=>{cleanup();vi.restoreAllMocks();});

it('distinguishes the inclusive detection range from the strict escape range', () => {
  const task = {id:'g2d.enemy-tactics.guided', title:'Zasięg', prompt:'Sprawdź odległość'};
  const lesson = {id:'g2d.enemy-tactics', tasks:[task]};
  const show = id=><LessonPilot lesson={lesson} activeTask={task} completedTasks={[]}
    learning={gameDevTaskLearning[id]} />;
  const {rerender}=render(show(task.id));
  const table=()=>within(screen.getByRole('table',{name:'Zmienne pościgu'}));
  for(const [name,action] of [['100 px','Goni'],['150 px','Goni'],['200 px','Stoi'],['Po skosie','Stoi']]) {
    fireEvent.click(screen.getByRole('button',{name}));
    expect(table().getByText(action)).toBeInTheDocument();
  }
  rerender(show('g2d.enemy-tactics.independent'));
  fireEvent.click(screen.getByRole('button',{name:'120 px'}));
  expect(table().getByText('Stoi')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'60 px'}));
  expect(table().getByText('Ucieka')).toBeInTheDocument();
});

it('renders the coordinate board for g2d.scene.modified', () => {
  const lesson = {
    id: 'g2d.scene', track: 'game-dev',
    tasks: [{ id: 'g2d.scene.modified', title: 'Przesunięcie', prompt: 'Przesuń PlatformB' }],
  };
  render(
    <LessonPilot lesson={lesson} activeTask={lesson.tasks[0]} completedTasks={[]}
      learning={gameDevTaskLearning['g2d.scene.modified']}
      onTaskChange={() => {}} onNextLesson={() => {}}
      editor={<div>e</div>} preview={<div>p</div>} feedback={<div>f</div>} submission={<div>s</div>} />,
  );
  expect(screen.getByRole('group', { name: 'Plansza układu współrzędnych' })).toBeInTheDocument();
});
