import { afterEach,it,expect } from 'vitest';
import { renderHook,act,cleanup } from '@testing-library/react';
import { useGamePlayground } from './useGamePlayground.js';
afterEach(()=>{cleanup();localStorage.clear();});
it('persists game files independently and rejects invalid imports without modifying them',()=>{
  const first=renderHook(()=>useGamePlayground());
  act(()=>first.result.current.setFiles({'Extra.java':'class Extra {}'}));
  expect(()=>act(()=>first.result.current.replaceProject({version:2}))).toThrow();
  expect(first.result.current.project.files['Extra.java']).toBe('class Extra {}');first.unmount();
  const next=renderHook(()=>useGamePlayground());expect(next.result.current.project.files['Extra.java']).toBe('class Extra {}');
  expect(localStorage.getItem('java-lab-progress-v1')).toBeNull();
  act(()=>next.result.current.deleteFile('Extra.java'));expect(next.result.current.project.files['Extra.java']).toBeUndefined();
});

it('rebases edits in two tabs and does not resurrect a removed file in the fallback',()=>{
  const left=renderHook(()=>useGamePlayground()),right=renderHook(()=>useGamePlayground());
  act(()=>left.result.current.setFiles({'GameMain.java':'first'}));
  act(()=>right.result.current.setFiles({'PlayerController.java':'second'}));
  expect(right.result.current.project.files).toMatchObject({'GameMain.java':'first','PlayerController.java':'second'});
  act(()=>left.result.current.deleteFile('PlayerController.java'));
  act(()=>right.result.current.setFiles({'PlayerController.java':'stale'}));
  expect(right.result.current.project.files).not.toHaveProperty(['PlayerController.java']);
});

it('retains failed changes in memory and reapplies them on the next save', async()=>{
  const {vi}=await import('vitest');
  const first=renderHook(()=>useGamePlayground());
  const write=vi.spyOn(Storage.prototype,'setItem').mockImplementationOnce(()=>{throw Error('quota');});
  try {
    act(()=>first.result.current.setFiles({'GameMain.java':'in memory'}));
    expect(first.result.current.storageWarning).toBeTruthy();
    expect(first.result.current.project.files['GameMain.java']).toBe('in memory');
    act(()=>first.result.current.setFiles({'PlayerController.java':'retry'}));
    expect(first.result.current.storageWarning).toBeNull();
    expect(JSON.parse(localStorage.getItem('java-lab-game-playground-v1')).files).toMatchObject({'GameMain.java':'in memory','PlayerController.java':'retry'});
  } finally { write.mockRestore(); }
});
