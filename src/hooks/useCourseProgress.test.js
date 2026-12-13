import { act, renderHook } from "@testing-library/react";
import { vi, beforeEach, describe, expect, it } from "vitest";
import { allLessons } from "../data/curriculum.js";
import { useCourseProgress } from "./useCourseProgress.js";

describe("useCourseProgress", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("restores the selected lesson and stores edited files", () => {
    const { result } = renderHook(() => useCourseProgress(allLessons));
    const firstTask = allLessons[0].tasks[0];

    act(() => {
      result.current.selectLesson("fundamentals-03");
      result.current.updateFiles(firstTask.id, { "Main.java": "class Main {}" });
    });

    expect(result.current.selectedLessonId).toBe("fundamentals-03");
    expect(result.current.filesByTask[firstTask.id]["Main.java"]).toBe("class Main {}");

    const second = renderHook(() => useCourseProgress(allLessons));
    expect(second.result.current.selectedLessonId).toBe("fundamentals-03");
    expect(second.result.current.filesByTask[firstTask.id]["Main.java"]).toBe("class Main {}");
  });

  it("marks and resets a task without losing other lessons", () => {
    const { result } = renderHook(() => useCourseProgress(allLessons));
    const taskId = allLessons[0].tasks[0].id;

    act(() => result.current.markTaskComplete(taskId));
    expect(result.current.completedTasks).toContain(taskId);

    act(() => result.current.resetTask(taskId));
    expect(result.current.completedTasks).not.toContain(taskId);
    expect(result.current.filesByTask[taskId]).toBeUndefined();
  });

  it('deletes a student file persistently without losing other files',()=>{
    const {result}=renderHook(()=>useCourseProgress(allLessons));
    const id=allLessons[12].tasks[0].id;
    act(()=>result.current.updateFiles(id,{'Enemy.java':'class Enemy {}','Other.java':'class Other {}'}));
    act(()=>result.current.deleteFile(id,'Enemy.java'));
    expect(result.current.filesByTask[id]['Enemy.java']).toBeUndefined();
    expect(result.current.filesByTask[id]['Other.java']).toBe('class Other {}');
    const again=renderHook(()=>useCourseProgress(allLessons));
    expect(again.result.current.filesByTask[id]['Enemy.java']).toBeUndefined();
  });

  it('drops a removed game selection and completion while preserving saved source files',()=>{
    localStorage.setItem('java-lab-progress-v1',JSON.stringify({selectedTrack:'game-dev',selectedLessonId:'game-dev-14',filesByTask:{old:{'Main.java':'saved'}},completedTasks:['game-dev-14-task']}));
    const {result}=renderHook(()=>useCourseProgress(allLessons));
    expect(result.current.selectedLessonId).toBe(allLessons[0].id);
    expect(result.current.completedTasks).toEqual([]);
    expect(result.current.filesByTask.old['Main.java']).toBe('saved');
  });

  it("migrates a saved selection from a removed track", () => {
    window.localStorage.setItem("java-lab-progress-v1", JSON.stringify({
      selectedTrack: "swing",
      selectedLessonId: "swing-13",
      filesByTask: {},
      completedTasks: ["swing-13-independent-1"],
    }));

    const { result } = renderHook(() => useCourseProgress(allLessons));

    expect(result.current.selectedTrack).toBe("fundamentals");
    expect(result.current.selectedLessonId).toBe(allLessons[0].id);
    expect(result.current.completedTasks).toEqual([]);
  });
});

it('serializes overlapping tab edits, keeps independent routes and respects reset', async () => {
  localStorage.clear();
  const writes = [];
  Object.defineProperty(navigator, 'locks', {configurable:true, value:{
    request: (_key, write) => { writes.push(write); return Promise.resolve(); },
  }});
  try {
    const left=renderHook(()=>useCourseProgress(allLessons));
    const right=renderHook(()=>useCourseProgress(allLessons));
    const first = allLessons[0].tasks[0].id, second = allLessons[1].tasks[0].id;
    act(()=>{
      left.result.current.selectLesson(allLessons[1].id);
      left.result.current.updateFiles(second, {'Main.java':'left'});
      right.result.current.updateFiles(first, {'Main.java':'right'});
      left.result.current.markTaskComplete(second);
    });
    act(()=>writes.splice(0).forEach(write=>write()));
    expect(left.result.current.selectedLessonId).toBe(allLessons[1].id);
    expect(right.result.current.selectedLessonId).toBe(allLessons[0].id);
    expect(left.result.current.filesByTask).toMatchObject({[first]:{'Main.java':'right'},[second]:{'Main.java':'left'}});
    act(()=>{
      left.result.current.resetTask(first);
      right.result.current.updateFiles(first, {'Main.java':'stale'});
    });
    act(()=>writes.splice(0).forEach(write=>write()));
    const persisted=JSON.parse(localStorage.getItem('java-lab-progress-v1'));
    expect(persisted.filesByTask[first]).toBeUndefined();
    expect(persisted.completedTasks).toContain(second);
  } finally { delete navigator.locks; localStorage.clear(); }
});

it('resets daily completions at local midnight without deleting work', () => {
  vi.useFakeTimers();
  try {
    localStorage.clear();
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 59));
    const { result, unmount } = renderHook(() => useCourseProgress(allLessons));
    const task = allLessons[0].tasks[0].id;
    const file = 'Main.java';
    act(() => result.current.updateFiles(task, { [file]: 'draft' }));
    act(() => result.current.markTaskComplete(task));
    expect(result.current.completedTasks).toContain(task);
    act(() => vi.advanceTimersByTime(1100));
    expect(result.current.completedTasks).toEqual([]);
    expect(result.current.filesByTask[task][file]).toBe('draft');
    unmount();
    const next = renderHook(() => useCourseProgress(allLessons));
    expect(next.result.current.completedTasks).toEqual([]);
    next.unmount();
  } finally { vi.useRealTimers(); }
});

it('retains earned ELO after edits, then resets it without clearing code', () => {
  localStorage.clear();
  const view = renderHook(() => useCourseProgress(allLessons));
  const task = allLessons[0].tasks[0].id;
  act(() => {
    view.result.current.markTaskComplete(task);
    view.result.current.markTaskComplete(task);
    view.result.current.updateFiles(task, { 'Main.java': 'draft' });
    view.result.current.markTaskComplete(task, false);
  });
  expect(view.result.current.earnedTasks).toEqual([task]);
  act(() => view.result.current.resetScore());
  expect(view.result.current.earnedTasks).toEqual([]);
  expect(view.result.current.filesByTask[task]['Main.java']).toBe('draft');
  view.unmount();
});
