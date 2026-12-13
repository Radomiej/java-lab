import { useExamScore, resetExamScore } from './hooks/useExamScore.js';
import {diagnosticsText} from './services/javaDiagnostics.js';
import {createCourseRoutes} from './services/courseRoutes.js';
import {useCourseRoute} from './hooks/useCourseRoute.js';
import { trackLabEvent, setLabContext } from './services/labAnalytics.js';
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { allLessons, getLessonById, getLessonsForTrack, trackOrder, tracks } from "./data/curriculum.js";
import { useCourseProgress } from "./hooks/useCourseProgress.js";
import { buildTaskCheckRequest, evaluateTaskCheck } from "./services/taskExecution.js";
import { createTeaVMRunner } from "./services/teavmRunner.js";
import AppShell from "./components/AppShell.jsx";
import Sidebar from "./components/Sidebar.jsx";
import LessonWorkspace from "./components/LessonWorkspace.jsx";
import GamePreview from "./components/GamePreview.jsx";
import SwingPreview from "./components/SwingPreview.jsx";
import { getFeatureFlags, isFeatureEnabled } from "./config/featureFlags.js";
import { useGamePlayground } from './hooks/useGamePlayground.js';
import PlaygroundWorkspace from './components/PlaygroundWorkspace.jsx';
import GameTutor from './components/GameTutor.jsx';
import { inspectTutorProject, captureTutorCanvas, projectSourceKey } from './services/tutorInspection.js';
import { applyTutorProposal } from './services/tutorProposals.js';
import { gameEngineRuntimeFiles } from "./data/gameEngineRuntime.js";
import {gameEditorFiles} from './services/gameWorkspace.js';
import { formatJavaSource } from './components/javaEditorCommands.js';
import { createTaskFocusTracker, setUmamiAnalyticsEnabled, trackUmamiEvent, trackUmamiPageview } from "./services/umamiAnalytics.js";
import {useSessionTelemetry} from './hooks/useSessionTelemetry.js';
import { taskLearningFor } from './data/taskLearning.js';

const emptyReport = { passed: false, score: 0, total: 0, results: [], summary: "Uruchom sprawdzanie, aby zobaczyć wyniki." };
const emptyRunner = { status: "idle", output: "", error: null, stage: "", diagnostics: [], classVersions: [] };

function taskEntryFile(task) {
  if (task && taskLearningFor(task.id)) {
    return Object.keys(task.starterFiles).find(name => task.starterFiles[name].includes('TODO:')) ?? (task.engine ? 'GameMain.java' : 'Main.java');
  }
  return task?.engine ? 'GameMain.java' : 'Main.java';
}


export default function App() {
  const [featureFlags, setFeatureFlags] = useState(() => getFeatureFlags());
  useEffect(() => {
    const refreshFlags = () => setFeatureFlags(getFeatureFlags());
    window.addEventListener("java-lab-feature-flags-changed", refreshFlags);
    return () => window.removeEventListener("java-lab-feature-flags-changed", refreshFlags);
  }, []);

  const gameDevEnabled = isFeatureEnabled("game-dev.enabled", { __JAVA_LAB_FEATURE_FLAGS__: featureFlags });
  const analyticsEnabled = isFeatureEnabled("analytics.enabled", { __JAVA_LAB_FEATURE_FLAGS__: featureFlags });
  const visibleTrackOrder = useMemo(() => trackOrder.filter((trackId) => !['game-dev','playground'].includes(trackId) || gameDevEnabled), [gameDevEnabled]);
  const visibleLessons = useMemo(() => allLessons.filter((lesson) => !['game-dev','playground'].includes(lesson.track) || gameDevEnabled), [gameDevEnabled]);
  const visibleTracks = useMemo(() => Object.fromEntries(visibleTrackOrder.map((trackId) => [trackId, tracks[trackId]])), [visibleTrackOrder]);
  const progress = useCourseProgress(visibleLessons);
  const selectedLesson = getLessonById(progress.selectedLessonId);
  const playground=useGamePlayground();
  const isPlayground=selectedLesson.track==='playground';
  const [activeTaskId, setActiveTaskId] = useState(selectedLesson.tasks[0]?.id);
  const [previewOpen,setPreviewOpen]=useState(false);
  useEffect(()=>setPreviewOpen(false),[selectedLesson.id]);
  const [learningStage,setLearningStage]=useState('learn');
  const [activeFile, setActiveFile] = useState(() => taskEntryFile(selectedLesson.tasks[0]));
  const [checkReport, setCheckReport] = useState(emptyReport);
  useEffect(() => { setCheckReport(emptyReport); }, [progress.day]);
  const [runner, setRunner] = useState(emptyRunner);
  const teavmRunner = useMemo(() => createTeaVMRunner(), []);
  const taskFocusTracker = useMemo(() => createTaskFocusTracker({ track: trackUmamiEvent }), []);
  const executionVersion = useRef(0);
  const tutorRunSource = useRef(null);
  const handleStageChange=useCallback(next=>{
    setLearningStage(next);
    if(next!=='task'){executionVersion.current++;teavmRunner.stopGame();setPreviewOpen(false);setRunner(emptyRunner);}
  },[teavmRunner]);
  const previousGameDev = useRef({ enabled: gameDevEnabled, track: selectedLesson.track });

  useEffect(() => {
    if (previousGameDev.current.enabled && !gameDevEnabled && ['game-dev','playground'].includes(previousGameDev.current.track)) {
      executionVersion.current++;
      teavmRunner.stopGame();
      setRunner(emptyRunner);
      setCheckReport(emptyReport);
    }
    previousGameDev.current = { enabled: gameDevEnabled, track: selectedLesson.track };
  }, [gameDevEnabled, selectedLesson.track, teavmRunner]);

  useEffect(() => () => teavmRunner.dispose(), [teavmRunner]);
  useEffect(() => {
    const onGameError = (event) => setRunner((current) => ({
      ...current, status: "error", error: event.detail.error, technicalDetails:event.detail.technicalDetails||"", stage: "Błąd pętli gry",
    }));
    window.addEventListener("java-lab-game-error", onGameError);
    const onRenderError = (event) => {
      executionVersion.current++;
      teavmRunner.stopGame();
      setRunner((current) => ({ ...current, status: "error", error: event.detail, stage: "Błąd renderowania gry" }));
    };
    window.addEventListener("java-lab-game-render-error", onRenderError);
    const onGameOutput = (event) => setRunner((current) => ({
      ...current,
      output: [current.output, event.detail.output].filter(Boolean).join("\n").slice(-20000),
    }));
    window.addEventListener("java-lab-game-output", onGameOutput);
    const onSwingOutput = (event) => setRunner((current) => ({
      ...current,
      output: [current.output, event.detail.output].filter(Boolean).join("\n").slice(-20000),
    }));
    window.addEventListener("java-lab-swing-output", onSwingOutput);
    const onSwingError = (event) => setRunner((current) => ({
      ...current, status: "error", error: event.detail.error, stage: "Błąd okienka Swing",
    }));
    window.addEventListener("java-lab-swing-error", onSwingError);
    return () => {
      window.removeEventListener("java-lab-game-error", onGameError);
      window.removeEventListener("java-lab-game-render-error", onRenderError);
      window.removeEventListener("java-lab-game-output", onGameOutput);
      window.removeEventListener("java-lab-swing-output", onSwingOutput);
      window.removeEventListener("java-lab-swing-error", onSwingError);
    };
  }, [teavmRunner]);

  useEffect(() => {
    if (!selectedLesson.tasks.some((task) => task.id === activeTaskId)) {
      setActiveTaskId(selectedLesson.tasks[0]?.id);
      setActiveFile(taskEntryFile(selectedLesson.tasks[0]));
      setCheckReport(emptyReport);
      setRunner(emptyRunner);
    }
  }, [activeTaskId, selectedLesson]);

  const activeTask = selectedLesson.tasks.find((task) => task.id === activeTaskId) || selectedLesson.tasks[0];
  const taskLearning = taskLearningFor(activeTask.id);
  useEffect(() => {
    setLabContext({track_id:selectedLesson.track, lesson_id:selectedLesson.id, lesson_number:selectedLesson.order, task_id:activeTask.id});
    trackLabEvent('task_open');
  }, [selectedLesson.track, selectedLesson.id, activeTask.id]);
  useEffect(() => { trackLabEvent('lesson_open', {lesson_id:selectedLesson.id,track_id:selectedLesson.track}); }, [selectedLesson.id,selectedLesson.track]);
  const files = useMemo(
    () => isPlayground ? playground.project.files : activeTask.engine
      ? {...activeTask.starterFiles, ...gameEditorFiles(progress.filesByTask[activeTask.id] || {})}
      : ({ ...activeTask.starterFiles, ...(progress.filesByTask[activeTask.id] || {}) }),
    [activeTask, progress.filesByTask,isPlayground,playground.project.files],
  );
  const completedCount = progress.completedTasks.length;
  const telemetrySnapshot={lessonNumber:selectedLesson.order,taskTitle:activeTask.title||'',progress:{completed:completedCount,total:visibleLessons.reduce((n,lesson)=>n+lesson.tasks.filter(task=>task.mode!=='playground').length,0)},lessonId:selectedLesson.id,lessonTitle:selectedLesson.title,taskId:activeTask.id,activeFile,files,runnerStatus:runner.status,output:runner.output.slice(-20000),passed:checkReport.total>0?checkReport.passed:null,visibility:'visible'};
  const telemetry=useSessionTelemetry(telemetrySnapshot);

  useEffect(() => {
    setUmamiAnalyticsEnabled(analyticsEnabled);
    if (analyticsEnabled) trackUmamiPageview();
  }, [analyticsEnabled]);

  useEffect(() => {
    taskFocusTracker.attach();
    return () => {
      taskFocusTracker.detach();
      setUmamiAnalyticsEnabled(false);
    };
  }, [taskFocusTracker]);

  useEffect(() => {
    taskFocusTracker.setTask(analyticsEnabled ? {
      trackId: selectedLesson.track,
      lessonNumber: selectedLesson.order,
      taskId: activeTask.id,
    } : null);
  }, [analyticsEnabled, taskFocusTracker, selectedLesson.track, selectedLesson.order, activeTask.id]);

  const changeTrack = (trackId) => {
    trackLabEvent('topic_change',{track_id:trackId});
    executionVersion.current++;
    teavmRunner.stopGame();
    const firstLesson = getLessonsForTrack(trackId).find((lesson) => visibleLessons.includes(lesson));
    progress.selectTrack(trackId);
    if (firstLesson) progress.selectLesson(firstLesson.id);
  };

  const changeLesson = (lessonId) => {
    executionVersion.current++;
    teavmRunner.stopGame();
    progress.selectLesson(lessonId);
    setCheckReport(emptyReport);
    setRunner(emptyRunner);
  };

  const changeTask = (taskId) => {
    executionVersion.current++;
    teavmRunner.stopGame();
    setActiveTaskId(taskId);
    setActiveFile(taskEntryFile(selectedLesson.tasks.find(task => task.id === taskId)));
    setCheckReport(emptyReport);
    setRunner(emptyRunner);
  };

  const courseRoutes=useMemo(()=>createCourseRoutes(visibleLessons),[visibleLessons]);
  useCourseRoute(courseRoutes,JSON.stringify([selectedLesson.track,selectedLesson.id,activeTask.id]),target=>{
    executionVersion.current++;
    teavmRunner.stopGame();
    progress.selectLesson(target.lesson.id);
    setActiveTaskId(target.task.id);
    setActiveFile(taskEntryFile(target.task));
    setCheckReport(emptyReport);setRunner(emptyRunner);
  });

  const handleCheck = async () => {
    tutorRunSource.current = null;
    setPreviewOpen(true);
    const version = ++executionVersion.current;
    const analyticsTask = {
      track_id: selectedLesson.track,
      lesson_number: selectedLesson.order,
      lesson_id: selectedLesson.id,
      task_id: activeTask.id,
      task_mode: activeTask.mode,
    };
    trackUmamiEvent("task_run_started", analyticsTask);
    telemetry.capture('run_started',{...telemetrySnapshot,runnerStatus:'compiling',passed:null,output:''});
    setRunner({ ...emptyRunner, status: "compiling", stage: "Uruchamiam kod, aby sprawdzić wynik…" });
    try {
      const request = isPlayground ? {files,mainClass:'GameMain',mode:'game'} : buildTaskCheckRequest(activeTask, files);
      let result = await teavmRunner.run(request, {
        onStage: (stage) => { if (version === executionVersion.current) setRunner((current) => ({ ...current, stage })); },
        // Środowisko swing kompiluje ~120 plików runtime — na wolniejszych
        // maszynach (szkolne laptopy) sam boot workera potrafi zjeść ~20 s.
        timeout: request.mode === 'swing' ? 150_000 : undefined,
      });
      if (version !== executionVersion.current) return;
      if (isPlayground && result.ok) tutorRunSource.current = projectSourceKey(files);
      let report = evaluateTaskCheck(activeTask, files, {
        ...result,
        error: result.error || diagnosticsText(result.diagnostics),
      });
      if (activeTask.engine && (report.passed || result.validationFailure) && !isPlayground) {
        const checkOutput = result.validationFailure
          ? [result.output, `Testy zadania: ${result.error || 'Nie wszystkie kryteria są spełnione.'}`].filter(Boolean).join('\n')
          : result.output;
        result = await teavmRunner.run({files,mainClass:activeTask.mainClass,mode:'game'}, {
          onStage:stage => {if (version === executionVersion.current) setRunner(current => ({...current,stage}));},
        });
        if (version !== executionVersion.current) return;
        result.output = [checkOutput,result.output].filter(Boolean).join('\n');
        if (!result.ok) report = evaluateTaskCheck(activeTask,files,{...result,error:result.error || diagnosticsText(result.diagnostics)});
      }
      trackUmamiEvent("task_run_result", { ...analyticsTask, passed: report.passed });
      telemetry.capture('run_result',{...telemetrySnapshot,runnerStatus:result.ok===false?'error':'ready',passed:report.passed,output:(result.output||'').slice(-20000)});
      setCheckReport(report);
      if(!isPlayground)progress.markTaskComplete(activeTask.id, report.passed);
      setRunner({
        status: result.ok === false ? "error" : "ready",
        output: result.output || "",
        error: result.ok === false ? result.error || diagnosticsText(result.diagnostics) : result.error || null,
        technicalDetails:result.stack||"",
        stage: result.phase || "",
        diagnostics: result.diagnostics || [],
        classVersions: result.classVersions || [],
      });
    } catch (error) {
      if (version !== executionVersion.current) return;
      trackUmamiEvent("task_run_result", { ...analyticsTask, passed: false, failure_stage: "runner" });
      telemetry.capture('run_result',{...telemetrySnapshot,runnerStatus:'error',passed:false,output:String(error.message||'').slice(-20000)});
      setRunner({ ...emptyRunner, status: "error", error: error.message });
      setCheckReport({ ...emptyReport, summary: `Nie udało się uruchomić programu: ${error.message}` });
    }
  };

  const handleSolution = () => {
    if (activeTask.id !== selectedLesson.tasks[0]?.id || activeTask.mode !== 'guided') return;
    executionVersion.current++;
    teavmRunner.stopGame();
    const formattedFiles = Object.fromEntries(Object.entries(activeTask.solutionFiles).map(([name, code]) =>
      [name, name.endsWith('.java') ? formatJavaSource(code) : code]));
    progress.updateFiles(activeTask.id, formattedFiles);
    setActiveFile(Object.entries(activeTask.starterFiles).find(([,source])=>source.includes("TODO"))?.[0] || Object.keys(activeTask.solutionFiles)[0] || "Main.java");
    setCheckReport(emptyReport);
    setRunner(emptyRunner);
  };

  const handleReset = () => {
    executionVersion.current++;
    teavmRunner.stopGame();
    progress.resetTask(activeTask.id);
    setActiveFile(taskEntryFile(activeTask));
    setCheckReport(emptyReport);
    setRunner(emptyRunner);
  };

  const examScore = useExamScore();
  const sidebar = (
    <Sidebar
      telemetry={telemetry}
      tracks={visibleTracks}
      trackOrder={visibleTrackOrder}
      lessons={visibleLessons}
      selectedTrack={progress.selectedTrack}
      selectedLessonId={selectedLesson.id}
      completedTasks={progress.completedTasks}
      score={progress.earnedTasks.length + examScore}
      onResetScore={() => {
        executionVersion.current++;
        setCheckReport(emptyReport);
        progress.resetScore();
        resetExamScore();
      }}
      onTrackChange={changeTrack}
      onLessonChange={changeLesson}
      onOpenSettings={() => { executionVersion.current++; teavmRunner.stopGame(); progress.hardReset(); resetExamScore(); }}
      generatorLevel={activeTask.mode==='guided'?'easy':activeTask.mode==='challenge'?'challenge':'standard'}
    />
  );

  const stopForEdit=()=>{executionVersion.current++;teavmRunner.stopGame();setRunner(emptyRunner);setCheckReport(emptyReport);};
  const main = isPlayground ? <PlaygroundWorkspace project={playground.project} activeFile={Object.hasOwn(files,activeFile)||Object.hasOwn(gameEngineRuntimeFiles,activeFile)?activeFile:'GameMain.java'} onFileChange={setActiveFile} runner={runner} onRun={handleCheck} onCodeChange={(name,value)=>{if(Object.hasOwn(gameEngineRuntimeFiles,name))return;stopForEdit();playground.setFiles({[name]:value});}} onDeleteFile={name=>{stopForEdit();playground.deleteFile(name);setActiveFile('GameMain.java');}} onImport={project=>{stopForEdit();playground.replaceProject(project);setActiveFile('GameMain.java');}} onReset={()=>{if(window.confirm('Przywrócić początkowy projekt gry?')){stopForEdit();playground.resetProject();setActiveFile('GameMain.java');}}}/> : (
    <LessonWorkspace
      lesson={selectedLesson}
      onNextLesson={visibleLessons[visibleLessons.indexOf(selectedLesson)+1] ? ()=>changeLesson(visibleLessons[visibleLessons.indexOf(selectedLesson)+1].id) : undefined}
      onStageChange={handleStageChange}
      taskLearning={taskLearning}
      inlinePreview={taskLearning ? (activeTask.engine ? <GamePreview runner={runner} /> : activeTask.runMode === 'swing' ? <SwingPreview runner={runner} onUiEvent={teavmRunner.sendSwingUiEvent} /> : undefined) : undefined}
      previewOpen={previewOpen}
      onPreviewToggle={()=>setPreviewOpen(open=>!open)}
      activeTask={activeTask}
      activeFile={Object.hasOwn(files, activeFile) || (activeTask.engine && Object.hasOwn(gameEngineRuntimeFiles, activeFile)) ? activeFile : Object.keys(files)[0]}
      files={files}
      completedTasks={progress.completedTasks}
      checkReport={checkReport}
      runner={runner}
      onTaskChange={changeTask}
      onFileChange={setActiveFile}
      onCodeChange={(fileName, value) => {
        if (activeTask.engine && Object.hasOwn(gameEngineRuntimeFiles, fileName)) return;
        executionVersion.current++;
        teavmRunner.stopGame();
        progress.updateFiles(activeTask.id, { [fileName]: value });
        progress.markTaskComplete(activeTask.id, false);
        setCheckReport(emptyReport);
        setRunner((current) => current.status === "compiling" ? emptyRunner : current);
      }}
      onDeleteFile={fileName=>{
        if(Object.hasOwn(activeTask.starterFiles,fileName)||Object.hasOwn(gameEngineRuntimeFiles,fileName))return;
        executionVersion.current++;teavmRunner.stopGame();
        progress.deleteFile(activeTask.id,fileName);
        setActiveFile(Object.keys(activeTask.starterFiles)[0]);setCheckReport(emptyReport);setRunner(emptyRunner);
      }}
      onCheck={handleCheck}
      onReset={handleReset}
      onSolution={activeTask.id === selectedLesson.tasks[0]?.id && activeTask.mode === 'guided' && activeTask.solutionReady !== false && Object.keys(activeTask.solutionFiles || {}).length > 0 ? handleSolution : undefined}
    />
  );

  const inspector = !taskLearning && previewOpen
    ? activeTask.engine && (isPlayground || learningStage==='task')
      ? <GamePreview runner={runner} />
      : activeTask.runMode === 'swing'
        ? <SwingPreview runner={runner} onUiEvent={teavmRunner.sendSwingUiEvent} />
        : null
    : null;

  const warning = isPlayground ? playground.storageWarning : progress.storageWarning;
  return <><AppShell sidebar={sidebar} main={<>{warning && <p role="alert">{warning}</p>}{main}</>} inspector={inspector} />{isPlayground&&gameDevEnabled&&<GameTutor key={playground.revision} project={playground.project} projectRevision={playground.revision} onInspect={async (snapshot, options) => {
      const inspection = await inspectTutorProject(snapshot, options);
      if (options.includeScreenshot) {
        const current = tutorRunSource.current === projectSourceKey(snapshot.files) && runner.status === 'ready';
        inspection.screenshot = current ? captureTutorCanvas(document.querySelector('.game-canvas')) : null;
        inspection.screenshotNote = inspection.screenshot ? 'W tym żądaniu pobrano aktualny obraz canvasu gry uruchomionej z tego samego kodu. Kompilacja nie uruchamia gry ponownie.' : 'Brak obrazu zgodnego z aktualnym kodem. Uruchom grę przyciskiem RUN.';
      }
      return inspection;
    }} onApply={(proposal,snapshot)=>{if(snapshot.revision!==playground.revision)throw new Error('Projekt został zastąpiony. Poproś o nową propozycję.');const next=applyTutorProposal(playground.project,snapshot.project,proposal);stopForEdit();if(proposal.operation==='delete')playground.deleteFile(proposal.path);else playground.setFiles(next.files);setActiveFile(proposal.operation==='delete'?'GameMain.java':proposal.path);}}/>}</>;
}
