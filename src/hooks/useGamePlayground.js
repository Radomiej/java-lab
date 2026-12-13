import { useState } from 'react';
import { useLocalStorage } from './useLocalStorage.js';
import { playgroundProject } from '../data/playground.js';
import { normalizeGameProject } from '../services/gameProjectTransfer.js';
function readProject(value) {
  try { return normalizeGameProject(value); } catch { return normalizeGameProject(playgroundProject); }
}

export function useGamePlayground(){
  const [saved,setSaved,storageWarning]=useLocalStorage('java-lab-game-playground-v1',playgroundProject);
  const [revision,setRevision]=useState(0);
  const project = readProject(saved);
  const replaceProject=value=>{const next=normalizeGameProject(value);setSaved(next);setRevision(r=>r+1);};
  const setFiles = patch => setSaved((stored, local) => {
    const latest = readProject(stored);
    const before = readProject(local);
    for (const [file, code] of Object.entries(patch)) {
      if (Object.hasOwn(before.files, file) && !Object.hasOwn(latest.files, file)) continue;
      latest.files[file] = code;
    }
    return normalizeGameProject(latest);
  });
  const deleteFile = name => {
    if (name === 'GameMain.java') return;
    setSaved(stored => {
      const latest = readProject(stored);
      delete latest.files[name];
      return latest;
    });
  };
  return {project,storageWarning,revision,setFiles,deleteFile,replaceProject,resetProject:()=>replaceProject(playgroundProject)};
}
