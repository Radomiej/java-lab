import { useEffect, useRef } from "react";
import { createSwingDom } from "./swingDom.js";

// Podgląd okienek Swing (tryb 'swing'): stage DOM renderujący komponenty
// z komend UiBridge. Eventy DOM wracają do Javy przez onUiEvent, a wydruki
// System.out lądują w runner.output przez zdarzenie java-lab-swing-output.
export default function SwingPreview({ runner, onUiEvent }) {
  const isReady = runner.status === "ready";
  const stageRef = useRef(null);
  const domRef = useRef(null);
  const onUiEventRef = useRef(onUiEvent);
  onUiEventRef.current = onUiEvent;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const makeDom = () => {
      stage.querySelectorAll(".swing-dialog-overlay").forEach((el) => el.remove());
      return createSwingDom(stage, {
        sendEvent: (id, type, data) => onUiEventRef.current?.(id, type, data),
      });
    };
    domRef.current = makeDom();
    const onFrame = (event) => domRef.current?.applyFrame(event.detail?.text);
    window.addEventListener("java-lab-swing-frame", onFrame);
    return () => {
      window.removeEventListener("java-lab-swing-frame", onFrame);
      domRef.current?.dispose();
      domRef.current = null;
    };
  }, []);

  // Nowe uruchomienie kompilacji (albo reset/stop) buduje runtime od zera —
  // identyfikatory komponentów zaczynają się od nowa, więc stage czyścimy.
  useEffect(() => {
    if (runner.status === "ready" || !stageRef.current) return;
    const previous = domRef.current;
    previous?.dispose();
    domRef.current = createSwingDom(stageRef.current, {
      sendEvent: (id, type, data) => onUiEventRef.current?.(id, type, data),
    });
  }, [runner.status]);

  return (
    <section className="preview-card game-preview swing-preview" aria-labelledby="swing-preview-title">
      <div className="preview-heading">
        <div><h2 id="swing-preview-title" className="preview-title--game">Podgląd okienka</h2></div>
        <div className="game-preview-actions">
          <span className={`runtime-pill runtime-pill--${runner.status}`}>{runner.status === "compiling" ? "Budowanie" : isReady ? "UI gotowe" : "Czeka"}</span>
        </div>
      </div>
      <p className="game-control-hint">Okno Swinga to prawdziwe kontrolki DOM — klikaj, wpisuj tekst, wybieraj z list. Wydruki System.out trafiają do konsoli pod edytorem.</p>
      <div className="swing-stage-host" ref={stageRef} role="application" aria-label="Obszar okien Swing" />
    </section>
  );
}
