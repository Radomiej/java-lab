export const gameExtrasRuntimeFiles = {
  'CircleCollider2D.java': `package engine;
/** Koło o promieniu w pikselach świata, niezależnym od skali sprite'a. radius jest miarodajny; width i height to jego średnica. */
public class CircleCollider2D extends Collider2D {
    public double radius;
    public CircleCollider2D(double radius) {
        if (!Double.isFinite(radius) || radius <= 0) throw new IllegalArgumentException("Promien musi byc dodatni i skonczony");
        this.radius = radius;
        this.width = this.height = 2 * radius;
    }
    @Override public CircleCollider2D asTrigger(){isTrigger=true;return this;}
}
`,
  'TileMap.java': `package engine;
/** Kafelki tła. Nie tworzy colliderów; przeszkody dodajesz osobno. */
public class TileMap extends Component {
    public TileMap(Assets asset,double tileSize){this(asset.key(),tileSize);}
    public String texture;
    public double tileSize;
    public int layer=-100,order=0;
    private final java.util.HashMap<Long,String> cells=new java.util.HashMap<>();
    private static long key(int column,int row){return (((long)column)<<32)^(row&0xffffffffL);}
    public TileMap(String texture, double tileSize) { this.texture = texture; this.tileSize = tileSize; }
    /** Maluje pojedynczy kafelek inną teksturą. */
    public TileMap setTile(int column,int row,String texture){cells.put(key(column,row),texture);return this;}
    public TileMap setTile(int column,int row,Assets texture){return setTile(column,row,texture.key());}
    /** Tekstura kafelka albo null, gdy komórka jest domyślna. */
    public String getTile(int column,int row){return cells.get(key(column,row));}
    /** Tekstura kafelka pod pozycją świata — np. do zmiany prędkości na terenie. */
    public String tileAt(double x,double y){return getTile((int)Math.floor(x/tileSize),(int)Math.floor(y/tileSize));}
    /** Wypełnia prostokąt kafelków warstwami z deterministycznego szumu; ten sam seed = ta sama mapa. */
    public TileMap generate(int width,int height,long seed,String... layers){
        if(layers==null||layers.length==0)throw new IllegalArgumentException("generate potrzebuje warstw");
        for(int row=0;row<height;row++)for(int column=0;column<width;column++){
            double n=noise(column/4.0,row/4.0,seed);
            cells.put(key(column,row),layers[Math.min(layers.length-1,(int)(n*layers.length))]);
        }
        return this;
    }
    public TileMap generate(int width,int height,long seed,Assets... layers){
        String[] keys=new String[layers.length];for(int i=0;i<layers.length;i++)keys[i]=layers[i].key();
        return generate(width,height,seed,keys);
    }
    private static double lattice(int x,int y,long seed){
        int h=(int)seed ^ x*374761393 ^ y*668265263;
        h*=1274126177; h^=h>>>16;
        return (h&0xffffffffL)/4294967296.0;
    }
    private static double smooth(double t){return t*t*(3-2*t);}
    private static double noise(double x,double y,long seed){
        int xi=(int)Math.floor(x),yi=(int)Math.floor(y);
        double fx=smooth(x-xi),fy=smooth(y-yi);
        double ab=lattice(xi,yi,seed)+(lattice(xi+1,yi,seed)-lattice(xi,yi,seed))*fx;
        double cd=lattice(xi,yi+1,seed)+(lattice(xi+1,yi+1,seed)-lattice(xi,yi+1,seed))*fx;
        return ab+(cd-ab)*fy;
    }
    @Override public void onDrawBackground() {
        if (!Double.isFinite(tileSize) || tileSize < 8) throw new IllegalArgumentException("Rozmiar kafelka musi wynosic co najmniej 8");
        Vector2 view=getGame().getCameraView();int firstRow=(int)Math.floor(view.y/tileSize),firstColumn=(int)Math.floor(view.x/tileSize);
        int rows=(int)Math.ceil(GameCanvas.getHeight()/tileSize)+1,columns=(int)Math.ceil(GameCanvas.getWidth()/tileSize)+1;
        for (int row=firstRow; row<=firstRow+rows; row++)
            for (int column=firstColumn; column<=firstColumn+columns; column++) {
                int variant=(column*31+row*17+column*row*7)&3;
                String cell=getTile(column,row);
                String tex=cell!=null?cell:texture;
                boolean grass="grass".equals(tex);
                GameCanvas.drawSprite(tex,(column+0.5)*tileSize-view.x,(row+0.5)*tileSize-view.y,tileSize+1,tileSize+1,
                    0,grass&&(variant&1)!=0?-1:1,grass&&(variant&2)!=0?-1:1);
            }
    }
}
`,
  'SpriteAnimator.java': `package engine;
/** Cykluje sprite.texture po klatkach z podanym tempem. loop=false odtwarza raz i zatrzymuje na ostatniej klatce. */
public class SpriteAnimator extends Component {
    public String[] frames;
    public double fps;
    public boolean loop=true, playing;
    public double elapsed;
    public int frame;
    public SpriteAnimator(String[] frames,double fps){this.frames=frames;this.fps=fps;this.playing=frames!=null&&frames.length>0;}
    public SpriteAnimator(Assets[] assets,double fps){this(toKeys(assets),fps);}
    private static String[] toKeys(Assets[] assets){String[] keys=new String[assets.length];for(int i=0;i<assets.length;i++)keys[i]=assets[i].key();return keys;}
    public SpriteAnimator play(String[] frames,double fps){this.frames=frames;this.fps=fps;this.elapsed=0;this.frame=0;this.playing=true;return this;}
    public SpriteAnimator play(){this.playing=true;return this;}
    public SpriteAnimator stop(){this.playing=false;return this;}
    @Override public void onUpdate(double delta){
        if(!playing||frames==null||frames.length==0)return;
        elapsed+=delta;
        int total=frames.length,index=(int)(elapsed*fps);
        frame=loop?index%total:Math.min(total-1,index);
        if(!loop&&index>=total)playing=false;
        Sprite sprite=getComponent(Sprite.class);if(sprite!=null)sprite.texture=frames[frame];
    }
}
`,
  'Steering2D.java': `package engine;
/** Bazowy generator kierunku AI. Jeden aktywny na obiekt. */
public abstract class Steering2D extends Component {
    public GameObject target;
    public double speed = 100;
    protected Steering2D(GameObject target) { this.target = target; }
    protected abstract Vector2 direction(double x, double y, double distance);
    @Override public void onUpdate(double delta) {
        int generators=0;
        for (Steering2D steering : getComponents(Steering2D.class)) if (steering.enabled) generators++;
        if (generators>1) throw new IllegalArgumentException("Obiekt ma kilka aktywnych zachowan AI");
        CharacterController2D controller=requireComponent(CharacterController2D.class);
        if (target==null || target.destroyed || !target.active || target.game!=getGame()) { controller.move(0,0); return; }
        if (!Double.isFinite(speed) || speed<0) throw new IllegalArgumentException("Niepoprawna predkosc AI");
        double x=target.transform.x-gameObject.transform.x,y=target.transform.y-gameObject.transform.y;
        Vector2 d=direction(x,y,Math.sqrt(x*x+y*y));
        ObstacleAvoidance2D avoidance=getComponent(ObstacleAvoidance2D.class);
        if (avoidance!=null && avoidance.enabled) d=avoidance.steer(d.x,d.y);
        controller.move(d.x,d.y,speed);
        Sprite sprite=getComponent(Sprite.class);
        if (sprite!=null && d.x!=0) sprite.flipX=d.x<0;
    }
}
`,
  'BrainAction.java': `package engine;
public enum BrainAction { ESCAPE, STOP, CHASE }
`,
  'Brain2D.java': `package engine;
/** Jedno sterowanie. Pierwsza pasująca reguła wybiera cel i ruch. */
public class Brain2D extends Steering2D {
    private static class Rule {
        int layers;
        double radius;
        BrainAction action;
        Rule(int layers, double radius) {
            if (layers <= 0) throw new IllegalArgumentException("Brain2D wymaga warstwy celu, np. Layers.PLAYER.");
            this.layers = layers;
            this.radius = radius;
        }
    }
    private final java.util.ArrayList<Rule> rules = new java.util.ArrayList<>();
    private Rule pending;
    private Rule fallback;
    private BrainAction action = BrainAction.STOP;

    public Brain2D() { super(null); }
    public BrainAction getAction() { return action; }
    private void checkComplete() {
        if (pending != null) throw new IllegalStateException("Po ifNear dodaj .then(BrainAction.ESCAPE), STOP lub CHASE.");
    }
    public Brain2D ifNear(int layers, double radius) {
        checkComplete();
        if (fallback != null) throw new IllegalStateException("Umieść otherwise na końcu reguł Brain2D.");
        if (!Double.isFinite(radius) || radius < 0) throw new IllegalArgumentException("Podaj odległość w pikselach od 0 wzwyż.");
        pending = new Rule(layers, radius);
        return this;
    }
    public Brain2D then(BrainAction next) {
        if (pending == null) throw new IllegalStateException("Przed then dodaj ifNear(warstwa, odległość).");
        if (next == null) throw new IllegalArgumentException("Wybierz akcję BrainAction.");
        pending.action = next;
        rules.add(pending);
        pending = null;
        return this;
    }
    public Brain2D otherwise(int layers, BrainAction next) {
        checkComplete();
        if (fallback != null) throw new IllegalStateException("Brain2D ma już regułę otherwise.");
        if (next == null) throw new IllegalArgumentException("Wybierz akcję BrainAction.");
        fallback = new Rule(layers, Double.POSITIVE_INFINITY);
        fallback.action = next;
        return this;
    }
    private GameObject nearest(int layers) {
        GameObject best = null;
        double distance = Double.POSITIVE_INFINITY;
        for (GameObject other : getGame().getObjectsInLayer(layers)) {
            if (other == gameObject || !other.active || !other.getComponent(Collider2D.class).enabled) continue;
            double dx = other.transform.x - transform.x, dy = other.transform.y - transform.y;
            double squared = dx * dx + dy * dy;
            if (squared < distance) { best = other; distance = squared; }
        }
        return best;
    }
    @Override public void onUpdate(double delta) {
        checkComplete();
        action = BrainAction.STOP;
        target = null;
        int lastLayers = 0;
        GameObject candidate = null;
        for (int i = 0; i < rules.size() + (fallback == null ? 0 : 1); i++) {
            Rule rule = i < rules.size() ? rules.get(i) : fallback;
            if (rule.layers != lastLayers) {
                lastLayers = rule.layers;
                candidate = nearest(lastLayers);
            }
            if (candidate == null) continue;
            double dx = candidate.transform.x - transform.x, dy = candidate.transform.y - transform.y;
            if (dx * dx + dy * dy <= rule.radius * rule.radius) {
                target = candidate;
                action = rule.action;
                break;
            }
        }
        super.onUpdate(delta);
    }
    @Override protected Vector2 direction(double x, double y, double distance) {
        if (action == BrainAction.CHASE) return new Vector2(x, y);
        if (action == BrainAction.ESCAPE) return distance == 0 ? new Vector2(1, 0) : new Vector2(-x, -y);
        return new Vector2();
    }
}
`,
  'FollowTarget2D.java': `package engine;
public class FollowTarget2D extends Steering2D {
    public double stopDistance = 32;
    public FollowTarget2D(GameObject target) { super(target); }
    @Override protected Vector2 direction(double x,double y,double distance) {
        if(!Double.isFinite(stopDistance)||stopDistance<0)throw new IllegalArgumentException("Niepoprawny dystans");
        return distance<=stopDistance ? new Vector2() : new Vector2(x,y);
    }
}
`,
  'FleeTarget2D.java': `package engine;
public class FleeTarget2D extends Steering2D {
    public double safeDistance = 200;
    public FleeTarget2D(GameObject target) { super(target); }
    @Override protected Vector2 direction(double x,double y,double distance) {
        if(!Double.isFinite(safeDistance)||safeDistance<0)throw new IllegalArgumentException("Niepoprawny dystans");
        return distance>=safeDistance ? new Vector2() : distance==0 ? new Vector2(1,0) : new Vector2(-x,-y);
    }
}
`,
  'FlankTarget2D.java': `package engine;
public class FlankTarget2D extends Steering2D {
    public double radius = 100;
    public boolean clockwise = true;
    public FlankTarget2D(GameObject target) { super(target); }
    @Override protected Vector2 direction(double x,double y,double distance) {
        if(!Double.isFinite(radius)||radius<0)throw new IllegalArgumentException("Niepoprawny dystans");
        if (distance==0) return new Vector2(1,0);
        double radial=(distance-radius)/Math.max(1,radius),side=clockwise?1:-1;
        return new Vector2(x/distance*radial-y/distance*side,y/distance*radial+x/distance*side);
    }
}
`,
  'ObstacleAvoidance2D.java': `package engine;
/** Lokalne omijanie colliderów. Nie wyszukuje drogi w labiryncie. */
public class ObstacleAvoidance2D extends Component {
    public double lookAhead = 80;
    public double weight = 2;
    public Vector2 steer(double x,double y) {
        if(!Double.isFinite(x)||!Double.isFinite(y))throw new IllegalArgumentException("Niepoprawny kierunek");
        if (!Double.isFinite(lookAhead) || lookAhead<=0 || !Double.isFinite(weight) || weight<0)
            throw new IllegalArgumentException("Niepoprawne parametry omijania");
        double length=Math.sqrt(x*x+y*y); if(length==0) return new Vector2();
        double dx=x/length,dy=y/length;
        double radius=lookAhead+Math.max(Physics2D.extent(gameObject,true),Physics2D.extent(gameObject,false))+8;
        for(GameObject other:getGame().physics.queryRadius(gameObject.transform.x,gameObject.transform.y,radius,0x7fffffff)) {
            Collider2D collider=other.getComponent(Collider2D.class);
            if(other==gameObject || !other.active || other.destroyed || collider==null || !collider.enabled || collider.isTrigger) continue;
            double ox=other.transform.x-gameObject.transform.x,oy=other.transform.y-gameObject.transform.y;
            double ahead=ox*dx+oy*dy,side=ox*(-dy)+oy*dx;
            double clearance=Math.abs(dy)*(Physics2D.extent(other,true)+Physics2D.extent(gameObject,true))
                +Math.abs(dx)*(Physics2D.extent(other,false)+Physics2D.extent(gameObject,false))+8;
            double forward=Math.abs(dx)*Physics2D.extent(other,true)+Math.abs(dy)*Physics2D.extent(other,false);
            if(ahead>=0 && ahead<lookAhead+forward && Math.abs(side)<clearance) {
                double sign=side>=0?-1:1;
                return new Vector2(dx-dy*sign*weight,dy+dx*sign*weight);
            }
        }
        return new Vector2(dx,dy);
    }
}
`,
  'Projectile2D.java': `package engine;
/** Lot i czas życia; skutki trafienia piszesz w onTrigger swojej klasy. */
public class Projectile2D extends Component {
    public int maxHits=1,hits,hitLayers=Layers.ALL;
    final java.util.HashSet<Integer> hitObjects=new java.util.HashSet<>();
    public final Vector2 direction;
    public double speed, remainingLifetime;
    public final GameObject owner;
    public Projectile2D(double x,double y,double speed,double lifetime,GameObject owner) {
        if(!Double.isFinite(x)||!Double.isFinite(y)||!Double.isFinite(speed)||speed<0||!Double.isFinite(lifetime)||lifetime<0)
            throw new IllegalArgumentException("Niepoprawne parametry pocisku");
        direction=new Vector2(x,y).normalized();this.speed=speed;this.remainingLifetime=lifetime;this.owner=owner;
    }
    @Override public void onCreate() {
        if(!hasComponent(CharacterController2D.class)) gameObject.addComponent(new CharacterController2D());
        requireComponent(CharacterController2D.class).constrainToBounds=false;
        if(!hasComponent(Collider2D.class)) gameObject.addComponent(new CircleCollider2D(4).asTrigger());
    }
    @Override public void onUpdate(double delta) {
        if(!Double.isFinite(speed)||speed<0||!Double.isFinite(remainingLifetime)||remainingLifetime<0) throw new IllegalArgumentException("Niepoprawny pocisk");
        if(remainingLifetime==0) {gameObject.destroy();return;}
        // A final fractional frame travels only for the remaining lifetime.
        requireComponent(CharacterController2D.class).move(direction.x,direction.y,delta==0?speed:speed*Math.min(delta,remainingLifetime)/delta);
    }
    void finishFrame(double delta) { remainingLifetime=Math.max(0,remainingLifetime-delta);if(remainingLifetime==0)gameObject.destroy(); }
}
`,
  'Tween.java': `package engine;
/** Animacja kontrolowana przez Game.step; cancel zatrzymuje ją w aktualnej pozycji. */
public class Tween extends Component {
    public final String property;
    public String easing = "linear";
    public boolean completed;
    public boolean cancelled;
    private final java.util.ArrayList<Runnable> callbacks=new java.util.ArrayList<>();
    public Tween onComplete(Runnable callback){if(callback==null)throw new IllegalArgumentException("Brak callback");if(completed)callback.run();else if(!cancelled)callbacks.add(callback);return this;}
    private double elapsed, duration, fromX, fromY, toX, toY, offsetX, offsetY;
    Tween(GameObject object,String property,double x,double y,double duration) {
        if(!Double.isFinite(duration)||duration<0||!Double.isFinite(x)||!Double.isFinite(y))throw new IllegalArgumentException("Niepoprawny tween");
        this.property=property;this.duration=duration;toX=x;toY=y;
        if(property.equals("scale")){fromX=object.transform.scale.x;fromY=object.transform.scale.y;}
        else if(property.equals("rotation")){fromX=object.transform.rotation;}
        else {fromX=object.transform.x;fromY=object.transform.y;}
    }
    private void clearOffset() {gameObject.transform.visualOffset.x-=offsetX;gameObject.transform.visualOffset.y-=offsetY;offsetX=offsetY=0;}
    @Override public void onUpdate(double delta) {
        if(completed||cancelled)return;
        elapsed=Math.min(duration,elapsed+delta);
        double t=duration==0?1:elapsed/duration;
        if(!easing.equals("linear")&&!easing.equals("smooth"))throw new IllegalArgumentException("Easing: linear lub smooth");
        double p=easing.equals("smooth")?t*t*(3-2*t):t;
        if(property.equals("shake")) {
            clearOffset();offsetX=t==1?0:Math.sin(elapsed*47)*toX*(1-t);offsetY=t==1?0:Math.cos(elapsed*39)*toX*(1-t);
            gameObject.transform.visualOffset.x+=offsetX;gameObject.transform.visualOffset.y+=offsetY;
        } else if(property.equals("position")){gameObject.transform.x=fromX+(toX-fromX)*p;gameObject.transform.y=fromY+(toY-fromY)*p;}
        else if(property.equals("scale")){gameObject.transform.scale.x=fromX+(toX-fromX)*p;gameObject.transform.scale.y=fromY+(toY-fromY)*p;}
        else gameObject.transform.rotation=fromX+(toX-fromX)*p;
        if(t==1){completed=true;java.util.ArrayList<Runnable> ready=new java.util.ArrayList<>(callbacks);callbacks.clear();gameObject.removeComponent(this);for(Runnable callback:ready)callback.run();}
    }
    public void cancel() {if(completed||cancelled)return;cancelled=true;callbacks.clear();clearOffset();gameObject.removeComponent(this);}
    @Override public void onDestroy() {clearOffset();if(!completed){cancelled=true;callbacks.clear();}}
}
`,
  'Tweens.java': `package engine;
public final class Tweens {
    private Tweens() {}
    private static Tween add(GameObject object,String property,double x,double y,double seconds) {
        if(object==null||object.destroyed)throw new IllegalArgumentException("Brak aktywnego obiektu tweena");
        Tween next=new Tween(object,property,x,y,seconds);
        for(Tween old:object.getComponents(Tween.class))if(old.property.equals(property))old.cancel();
        object.addComponent(next);if(seconds==0)next.onUpdate(0);return next;
    }
    public static Tween position(GameObject object,double x,double y,double seconds){return add(object,"position",x,y,seconds);}
    public static Tween scale(GameObject object,double x,double y,double seconds){return add(object,"scale",x,y,seconds);}
    public static Tween rotation(GameObject object,double radians,double seconds){return add(object,"rotation",radians,0,seconds);}
    public static Tween shake(GameObject object,double strength,double seconds){return add(object,"shake",strength,0,seconds);}
}
`,
  'Camera2D.java': `package engine;
/** Kamera jest obiektem: pozycja jej GameObjectu to środek widoku. HUD pozostaje nieruchomy. */
public class Camera2D extends Component {
    public double offsetX, offsetY;
    public boolean followX = true, followY = true;
    private double remaining,strength,time;
    private GameObject target;
    public void follow(GameObject target){if(target==null||target.destroyed||target.game!=getGame())throw new IllegalArgumentException("Cel kamery z innej sceny");this.target=target;}
    public void stopFollowing(){target=null;}
    private GameObject liveTarget(){return target!=null&&target.active&&!target.destroyed?target:null;}
    @Override public void onLateUpdate(double delta) {
        GameObject live=liveTarget();
        if(live==null)return;
        if(followX)transform.x=live.transform.x;
        if(followY)transform.y=live.transform.y;
    }
    public Vector2 getView(){
        GameObject live=liveTarget();
        double cx=(followX&&live!=null?live.transform.x:transform.x)-Screen.width/2+offsetX;
        double cy=(followY&&live!=null?live.transform.y:transform.y)-Screen.height/2+offsetY;
        if(remaining>0){cx+=Math.sin(time*47)*strength;cy+=Math.cos(time*39)*strength;}
        return new Vector2(cx,cy);
    }
    public Vector2 worldToScreen(Vector2 p){Vector2 v=getView();return new Vector2(p.x-v.x,p.y-v.y);}
    public Vector2 screenToWorld(Vector2 p){Vector2 v=getView();return new Vector2(p.x+v.x,p.y+v.y);}
    /** Punkt świata za losowym bokiem ekranu. Zostaw zapas na połowę rozmiaru grafiki. */
    public Vector2 randomOutside(double margin) {
        if (!Double.isFinite(margin) || margin <= 0)
            throw new IllegalArgumentException("Camera2D.randomOutside wymaga dodatniego marginesu w pikselach.");
        Random random = getGame().random;
        int side = random.nextInt(0, 4);
        if (side < 2) return screenToWorld(new Vector2(side == 0 ? -margin : Screen.width + margin, random.range(0, Screen.height)));
        return screenToWorld(new Vector2(random.range(0, Screen.width), side == 2 ? -margin : Screen.height + margin));
    }
    public void shake(double strength,double seconds) {
        if(!Double.isFinite(strength)||strength<0||!Double.isFinite(seconds)||seconds<0)throw new IllegalArgumentException("Niepoprawny shake kamery");
        this.strength=strength;remaining=seconds;time=0;
    }
    @Override public void onUpdate(double delta) {
        remaining=Math.max(0,remaining-delta);time+=delta;
    }
    public void stopShake(){remaining=0;}
}
`,
};
