// @vitest-environment node
import { expect, it } from 'vitest';
import { requiresDocumentationSearch, tutorRequestGuidance } from '../shared/lab-game-v2/tutorGuidance.js';
it('recognizes explicit Polish documentation requests and qualified API names', () => {
 for (const content of ['przeszukaj bazę', 'Sprawdź InputManager.getPointerPosition w dokumentacji', 'Znajdź w API SpriteAnimator']) {
  expect(requiresDocumentationSearch([{role:'user',content}]),content).toBe(true);
 }
 for (const content of ['cześć', 'Nie szukaj w dokumentacji, wyjaśnij ten kod', 'Nie przeszukuj API, tylko wyjaśnij', 'Najpierw tylko plan, bez wyszukiwania']) {
  expect(requiresDocumentationSearch([{role:'user',content}]),content).toBe(false);
 }
 expect(requiresDocumentationSearch([{role:'user',content:'przeszukaj bazę'},{role:'assistant',content:'OK'},{role:'user',content:'dalej'}])).toBe(false);
});
it('only claims capabilities that exist in the current request', () => {
 const missing=tutorRequestGuidance({hasProject:false,allowEdits:false,includeDocs:false,docsToolName:'search_java_docs'});
 expect(missing).toContain('Nie dołączono snapshotu');
 expect(missing).toContain('Wyszukiwanie dokumentacji jest wyłączone');
 expect(missing).not.toContain('Tryb Edytuj kod jest WŁĄCZONY');
 const active=tutorRequestGuidance({hasProject:true,allowEdits:true,includeDocs:true,docsToolName:'search_java_docs'});
 expect(active).toContain('search_java_docs');
 expect(active).toContain('propose_project_files');
 expect(active).toContain('wyłącznie planu');
});
