import {afterEach,beforeEach,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import EngineGuide from './EngineGuide.jsx';
import GameDevTerms from './GameDevTerms.jsx';
import {engineGuide} from '../data/engineGuide.js';
import {gameEngineRuntimeFiles} from '../data/gameEngineRuntime.js';
import {arenaGuide} from '../data/gameGenreGuides.js';
import shooter from '../data/playground-games/shooter.json';
import PlaygroundTools from './PlaygroundTools.jsx';

it('shows UI examples, screenshots and Java snippets',()=>{
 render(<EngineGuide/>);fireEvent.click(screen.getByRole('button',{name:'Dokumentacja silnika'}));fireEvent.click(screen.getByRole('button',{name:'Cookbooki'}));fireEvent.click(screen.getByRole('button',{name:'UI i przykłady'}));
 expect(screen.getByRole('heading',{name:'UI: panele, przyciski i napisy'})).toBeTruthy();expect(screen.getAllByRole('img').length).toBe(4);expect(screen.getAllByText(/GameMain.onCreate/).length).toBeGreaterThan(0);
});

beforeEach(()=>{
  HTMLDialogElement.prototype.showModal=function(){this.open=true;};
  HTMLDialogElement.prototype.close=function(){this.open=false;};
});
afterEach(()=>{cleanup();delete HTMLDialogElement.prototype.showModal;delete HTMLDialogElement.prototype.close;});

it('opens the arena from Playground, tracks rules and keeps the selected step',()=>{
  render(<><EngineGuide/><PlaygroundTools project={shooter}/></>);
  const open=()=>fireEvent.click(screen.getByRole('button',{name:'Jak zrobić strzelankę?'}));
  open();
  for (const [i, step] of arenaGuide.steps.entries()) {
    fireEvent.click(screen.getByRole('button',{name:(i+1)+'. '+step.title}));
    const normalize=s=>s.split('\n').map(line=>line.trim()).join('\n');
    expect(normalize(shooter.files[step.file])).toContain(normalize(document.querySelector('.arena-guide pre').textContent));
  }
  fireEvent.click(screen.getByRole('button',{name:'5. Decyzja AI'}));
  const slider=screen.getByRole('slider');
  for (const [value,result] of [[0,'ESCAPE'],[90,'ESCAPE'],[91,'STOP'],[150,'STOP'],[151,'CHASE']]) {
    fireEvent.change(slider,{target:{value}});
    expect(document.querySelector('.arena-demo output')).toHaveTextContent(result);
  }
  fireEvent.click(screen.getByRole('button',{name:'Zamknij dokumentację'}));
  open();
  expect(screen.getByRole('button',{name:'5. Decyzja AI'})).toHaveAttribute('aria-current','step');
});

it('covers every built-in class with an explanation and example',()=>{
  expect(engineGuide.filter(item=>item.group!=='Playground').map(item=>`${item.name}.java`).sort()).toEqual(Object.keys(gameEngineRuntimeFiles).sort());
  for(const item of engineGuide){expect(item.description.length).toBeGreaterThan(30);expect(item.example).toBeTruthy();}
});
it('opens from the book, searches the API and restores focus on close',()=>{
  render(<EngineGuide/>);
  const button=screen.getByRole('button',{name:'Dokumentacja silnika'});
  fireEvent.click(button);
  expect(screen.getByRole('dialog',{name:'Dokumentacja silnika'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Komponenty i API'}));
  fireEvent.change(screen.getByRole('searchbox'),{target:{value:'KeyDoublePressed'}});
  expect(screen.getByText('KeyDoublePressed',{selector:'strong'})).toBeInTheDocument();
  expect(screen.queryByText('TileMap',{selector:'strong'})).not.toBeInTheDocument();
  expect(screen.getByText(/maxDelaySeconds = 0.3/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Zamknij dokumentację'}));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(button).toHaveFocus();
  expect(document.body.style.overflow).not.toBe('hidden');
});
it('closes through native Escape/cancel without losing the current exercise',()=>{
  render(<EngineGuide/>);
  fireEvent.click(screen.getByRole('button',{name:'Dokumentacja silnika'}));
  fireEvent(screen.getByRole('dialog'),new Event('cancel',{bubbles:true,cancelable:true}));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('previews an inline term and opens the corresponding documentation', () => {
  render(<><EngineGuide /><GameDevTerms text="GameObject i EnemyAI" /></>);
  const term = screen.getByRole('button', {name: 'Dokumentacja: GameObject'});
  expect(term).toHaveAttribute('title', 'Pojemnik na obiekt gry, któremu nadajesz rolę przez dodanie komponentów.');
  expect(term).toHaveAccessibleDescription(term.title);
  expect(screen.getByText('EnemyAI').tagName).toBe('SPAN');
  fireEvent.click(term);
  expect(screen.getByRole('searchbox')).toHaveValue('GameObject');
  expect(screen.getByText(/Transform określa pozycję X i Y w świecie gry/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', {name: 'Zamknij dokumentację'}));
  expect(term).toHaveFocus();
});
it('highlights identifiers without splitting Polish words', () => {
  const { container } = render(<GameDevTerms text="Każdy obiekt ma dx i dy. Pozycja Slime’a." />);
  expect(container).toHaveTextContent('Każdy obiekt ma dx i dy. Pozycja Slime’a.');
  expect(Array.from(container.querySelectorAll('.pilot-term'), term => term.textContent))
    .toEqual(['dx', 'dy', 'Slime']);
});


it('opens game genre guides from documentation and returns to API', () => {
  render(<EngineGuide />);
  fireEvent.click(screen.getByRole('button', { name: 'Dokumentacja silnika' }));
  fireEvent.click(screen.getByRole('button',{name:'Cookbooki'}));fireEvent.click(screen.getByRole('button', { name: 'Jak tworzyć gry' }));
  for (const title of ['Platformówka', 'Action RPG', 'Survival arena', 'Point and click']) {
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
  }
  expect(document.querySelector('pre').textContent).toContain('Collider2D');
  fireEvent.click(screen.getByRole('button',{name:'API',exact:true}));fireEvent.click(screen.getByRole('button', { name: 'Komponenty i API' }));
  expect(screen.queryByRole('heading', { name: 'Point and click' })).not.toBeInTheDocument();
});

it('groups documentation into API, assets and cookbooks with working recipes',()=>{
 render(<EngineGuide/>);fireEvent.click(screen.getByRole('button',{name:'Dokumentacja silnika'}));
 const groups=screen.getByRole('navigation',{name:'Kategorie dokumentacji'});expect(groups.querySelectorAll('button')).toHaveLength(3);
 fireEvent.click(screen.getByRole('button',{name:'Cookbooki',exact:true}));expect(screen.queryByRole('button',{name:'Animacje'})).not.toBeInTheDocument();
 expect(screen.getByRole('heading',{name:'Skille i efekty krok po kroku'})).toBeInTheDocument();fireEvent.click(screen.getByText('Chain lightning — błyskawica między celami',{exact:true}));
 expect(document.querySelector('details[open] pre').textContent).toContain('Lightning2D');
 fireEvent.click(screen.getByRole('button',{name:'Assety',exact:true}));expect(screen.getByRole('button',{name:'Animacje'})).toBeInTheDocument();expect(screen.queryByRole('button',{name:'Skille i efekty'})).not.toBeInTheDocument();
});
