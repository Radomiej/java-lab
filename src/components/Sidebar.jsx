import LabNavigation, {LabIcon} from './LabNavigation.jsx';
import DailyProgress from './DailyProgress.jsx';
import StudentIdentity from './StudentIdentity.jsx';
const clientVersion=typeof __LAB_CLIENT_VERSION__==='string'?__LAB_CLIENT_VERSION__:'dev';

export default function Sidebar({ tracks, trackOrder, lessons, selectedTrack, selectedLessonId, completedTasks, score, onResetScore, onTrackChange, onLessonChange, onOpenSettings, telemetry, generatorLevel = 'standard' }) {
  return (
    <nav className="sidebar" aria-label="Nawigacja kursu">
      <div className="sidebar-brand">
        <img className="brand-mark" aria-hidden="true" alt="" src="/favicon.svg" />
        <div className="sidebar-brand-copy"><strong>Java Lab</strong></div>
        <button className="sidebar-settings-button" type="button" onClick={() => {
          if (window.confirm('Usunąć zaliczenia i zapisane pliki zadań? Codzienny reset zachowuje pliki.')) onOpenSettings();
        }} aria-label="Usuń także pliki zadań" title="Usuń także pliki zadań"><LabIcon name="delete"/></button>
      </div>

      <StudentIdentity telemetry={telemetry}/>

      <DailyProgress completed={score} onReset={onResetScore} />

      <div className="sidebar-navigation-scroll">
      <LabNavigation groups={trackOrder.map(id=>({...tracks[id],id}))} groupId={selectedTrack}
        onGroupChange={onTrackChange} lessons={lessons} lessonId={selectedLessonId}
        onLessonChange={onLessonChange} completed={lesson=>lesson.tasks.length>0 && lesson.tasks.every(t=>completedTasks.includes(t.id))}/>
      {trackOrder.includes('playground') && selectedTrack !== 'playground' && <button className="lab-exam-link" type="button" onClick={()=>onTrackChange('playground')} title="Otwórz własny projekt gry"><LabIcon name="playground"/><span>Playground · Własna gra</span></button>}
      <a className="lab-exam-link" href="#egzamin"><LabIcon name="exam"/>Egzamin próbny
      </a>
      <a className="sidebar-generator" href={`#zadania?poziom=${generatorLevel}`}><LabIcon name="generator"/>Generator zadań</a>

      </div>
      <div className="sidebar-footer"><span>{lessons.length} lekcji</span><span className="offline-badge"><span className="status-dot" /> lokalnie</span><small className="sidebar-version" title={`Wersja laba: ${clientVersion}`}>v{clientVersion}</small></div>
    </nav>
  );
}
