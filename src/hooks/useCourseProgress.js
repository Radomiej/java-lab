import { useEffect } from 'react';
import { studyDay, useStudyDay } from './useStudyDay.js';
import { useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage.js";

const STORAGE_KEY = "java-lab-progress-v1";

function initialState(lessons) {
  const firstLesson = lessons[0];
  return {
    selectedTrack: firstLesson?.track || "fundamentals",
    selectedLessonId: firstLesson?.id || "",
    day: studyDay(),
    filesByTask: {},
    earnedTasks: [],
    completedTasks: [],
  };
}

function sanitizeState(value, lessons) {
  const fallback = initialState(lessons);
  if (!value || typeof value !== "object") return fallback;
  const migratedId = value.selectedLessonId;
  const lesson = lessons.find((candidate) => candidate.id === migratedId)
    || lessons.find((candidate) => candidate.id === fallback.selectedLessonId)
    || lessons[0];
  const validTrack = lesson.id === migratedId && lessons.some((candidate) => candidate.track === value.selectedTrack);
  const earned = value.earnedTasks ?? value.completedTasks;
  const availableTaskIds = new Set(lessons.flatMap((candidate) => candidate.tasks.map((task) => task.id)));
  return {
    selectedTrack: validTrack ? value.selectedTrack : lesson.track || fallback.selectedTrack,
    selectedLessonId: lesson.id,
    filesByTask: value.filesByTask && typeof value.filesByTask === "object" ? value.filesByTask : {},
    day: fallback.day,
    earnedTasks: (!value.day || value.day === fallback.day) && Array.isArray(earned)
      ? [...new Set(earned.filter(id => availableTaskIds.has(id)))] : [],
    completedTasks: (!value.day || value.day === fallback.day) && Array.isArray(value.completedTasks)
      ? value.completedTasks.filter((taskId) => availableTaskIds.has(taskId))
      : [],
  };
}

export function useCourseProgress(lessons) {
  const [savedState, setSavedState, storageWarning] = useLocalStorage(STORAGE_KEY, initialState(lessons));
  const day = useStudyDay();
  useEffect(() => {
    if (savedState?.day !== day && (savedState?.completedTasks?.length || savedState?.earnedTasks?.length)) {
      setSavedState(current => sanitizeState(current, lessons));
    }
  }, [day, lessons, savedState, setSavedState]);
  const state = useMemo(() => sanitizeState(savedState, lessons), [lessons, savedState, day]);

  const updateState = useCallback((updater) => {
    setSavedState((stored, local) => {
      const current = sanitizeState(local, lessons);
      return updater({
        ...sanitizeState(stored, lessons),
        selectedTrack: current.selectedTrack,
        selectedLessonId: current.selectedLessonId,
      }, current);
    });
  }, [lessons, setSavedState]);

  const selectTrack = useCallback((trackId) => {
    updateState((current) => ({ ...current, selectedTrack: trackId }));
  }, [updateState]);

  const selectLesson = useCallback((lessonId) => {
    const lesson = lessons.find((candidate) => candidate.id === lessonId) || lessons[0];
    updateState((current) => ({
      ...current,
      selectedTrack: lesson.track,
      selectedLessonId: lesson.id,
    }));
  }, [updateState]);

  const updateFiles = useCallback((taskId, patch) => {
    updateState((current, local) => {
      const files = current.filesByTask[taskId] ?? {};
      const before = local.filesByTask[taskId] ?? {};
      const edits = Object.entries(patch).filter(([name]) => !Object.hasOwn(before, name) || Object.hasOwn(files, name));
      if (!edits.length) return current;
      return {
        ...current,
        filesByTask: { ...current.filesByTask, [taskId]: { ...files, ...Object.fromEntries(edits) } },
      };
    });
  }, [updateState]);

  const resetTask = useCallback((taskId) => {
    updateState((current) => {
      const filesByTask = { ...current.filesByTask };
      delete filesByTask[taskId];
      return {
        ...current,
        filesByTask,
        completedTasks: current.completedTasks.filter((id) => id !== taskId),
      };
    });
  }, [updateState]);

  const deleteFile = useCallback((taskId,fileName) => {
    const task=lessons.flatMap(lesson=>lesson.tasks).find(candidate=>candidate.id===taskId);
    if(!task || Object.hasOwn(task.starterFiles,fileName))return;
    updateState(current=>{
      const files={...(current.filesByTask[taskId] || {})};delete files[fileName];
      return {...current,filesByTask:{...current.filesByTask,[taskId]:files},completedTasks:current.completedTasks.filter(id=>id!==taskId)};
    });
  },[lessons,updateState]);

  const markTaskComplete = useCallback((taskId, passed = true) => {
    updateState((current) => ({
      ...current,
      earnedTasks: passed ? [...new Set([...current.earnedTasks, taskId])] : current.earnedTasks,
      completedTasks: passed
        ? Array.from(new Set([...current.completedTasks, taskId]))
        : current.completedTasks.filter((id) => id !== taskId),
    }));
  }, [updateState]);

  const hardReset = useCallback(() => {
    setSavedState(initialState(lessons));
  }, [lessons, setSavedState]);

  return {
    ...state,
    selectTrack,
    selectLesson,
    updateFiles,
    resetTask,
    deleteFile,
    markTaskComplete,
    resetScore: () => updateState(current => ({ ...current, completedTasks: [], earnedTasks: [] })),
    hardReset,
    storageWarning,
  };
}
