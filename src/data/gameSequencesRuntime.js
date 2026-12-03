export const gameSequencesRuntimeFiles = {
 'ActionSequence.java': `package engine;
/** Small WORLD-time sequencer. Actions may operate on any number of objects. */
public class ActionSequence extends Component {
 private static final class Step {Runnable action;double seconds;Step(Runnable a,double s){action=a;seconds=s;}}
 private final java.util.ArrayList<Step> steps=new java.util.ArrayList<>();private boolean running;private int index,generation;private double remaining=-1;private Runnable complete,cancelled;
 private ActionSequence append(Step step){if(running)throw new IllegalStateException("Zatrzymaj sekwencje przed dodaniem krokow");if(steps.size()>=64)throw new IllegalArgumentException("Sekwencja: maksymalnie 64 kroki");steps.add(step);return this;}
 public ActionSequence call(Runnable action){if(action==null)throw new IllegalArgumentException("Brak akcji");return append(new Step(action,0));}
 public ActionSequence delay(double seconds){if(!Double.isFinite(seconds)||seconds<0)throw new IllegalArgumentException("Niepoprawny czas");return append(new Step(null,seconds));}
 public ActionSequence onComplete(Runnable action){if(action==null)throw new IllegalArgumentException("Brak callbacku");complete=action;return this;}
 public ActionSequence onCancel(Runnable action){if(action==null)throw new IllegalArgumentException("Brak callbacku");cancelled=action;return this;}
 public boolean isRunning(){return running;}
 public ActionSequence play(){if(running)return this;index=0;remaining=-1;running=true;generation++;return this;}
 public ActionSequence cancel(){if(!running)return this;running=false;generation++;if(cancelled!=null)cancelled.run();return this;}
 @Override public void onDisable(){cancel();}@Override public void onDestroy(){cancel();}
 @Override public void onUpdate(double dt){if(!Double.isFinite(dt)||dt<0)throw new IllegalArgumentException("Niepoprawna delta");if(!running)return;int version=generation;double budget=dt;try{for(int count=0;count<=64&&running&&generation==version;count++){if(index>=steps.size()){running=false;if(complete!=null)complete.run();return;}Step step=steps.get(index);if(step.action!=null){index++;step.action.run();continue;}if(remaining<0)remaining=step.seconds;if(budget+1e-10<remaining){remaining-=budget;return;}budget=Math.max(0,budget-remaining);remaining=-1;index++;}}catch(RuntimeException error){cancel();throw error;}}
}
`,
};
