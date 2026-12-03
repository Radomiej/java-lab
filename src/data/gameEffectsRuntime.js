export const gameEffectsRuntimeFiles={
'EffectRenderer2D.java':`package engine;
/** Geometry effects participate in the ordinary world/screen layer sorting. */
public abstract class EffectRenderer2D extends ShapeRenderer {
 public EffectRenderer2D(){super(0,0,"#ffb347");order=10;}
 public abstract void drawEffect(double x,double y);
 protected static double positive(double n,String label){if(!Double.isFinite(n)||n<=0)throw new IllegalArgumentException(label);return n;}
 protected static String alpha(String color,double a){if(color==null||color.length()!=7||color.charAt(0)!='#')throw new IllegalArgumentException("Kolor efektu: #RRGGBB");for(int i=1;i<7;i++)if(Character.digit(color.charAt(i),16)<0)throw new IllegalArgumentException("Kolor efektu: #RRGGBB");int value=(int)Math.round(Math.max(0,Math.min(1,a))*255);return color+(value<16?"0":"")+Integer.toHexString(value);}
 protected static void line(double x1,double y1,double x2,double y2,double width,String color){double dx=x2-x1,dy=y2-y1,length=Math.hypot(dx,dy);if(length>1e-9)GameCanvas.drawShape((x1+x2)/2,(y1+y2)/2,length,width,color,Math.atan2(dy,dx),1,1);}
}
`,
'DestroyAfter.java':`package engine;
/** Explicitly destroys its owner after WORLD seconds. Use a dedicated effect object. */
public class DestroyAfter extends Component {
 public double remaining;
 public DestroyAfter(double seconds){if(!Double.isFinite(seconds)||seconds<=0)throw new IllegalArgumentException("Niepoprawny czas zycia");remaining=seconds;}
 @Override public void onUpdate(double dt){remaining=Math.max(0,remaining-dt);if(remaining==0)gameObject.destroy();}
}
`,
'ParticleEmitter2D.java':`package engine;
public class ParticleEmitter2D extends EffectRenderer2D {
 private static final class Particle{double life,max=1,x,y,vx,vy,size=1;}
 private final Particle[] particles=new Particle[256];private int state=1;private double accumulator;
 public double rate=30,lifetime=.8,speed=45,direction=-Math.PI/2,spread=.9,gravity=-10,size=4;
 public int maxParticles=128;public boolean emitting=true;
 public ParticleEmitter2D(){for(int i=0;i<particles.length;i++)particles[i]=new Particle();}
 public static ParticleEmitter2D embers(){ParticleEmitter2D e=new ParticleEmitter2D();e.rate=22;e.lifetime=1.2;e.speed=48;e.spread=1.1;e.gravity=-12;e.size=3;e.color="#ffad42";return e;}
 public static ParticleEmitter2D flame(){ParticleEmitter2D e=new ParticleEmitter2D();e.rate=85;e.lifetime=.6;e.speed=65;e.spread=.55;e.gravity=-25;e.size=8;e.color="#ff6828";return e;}
 public ParticleEmitter2D setSeed(int seed){state=seed==0?1:seed;return this;}
 private double random(){int x=state;x^=x<<13;x^=x>>>17;x^=x<<5;state=x;return ((long)x & 0xffffffffL)/4294967296.0;}
 private void validate(){if(maxParticles<1||maxParticles>256||!Double.isFinite(rate)||rate<0||rate>4096||!Double.isFinite(direction)||!Double.isFinite(spread)||spread<0||!Double.isFinite(gravity)||!Double.isFinite(speed)||speed<0)throw new IllegalArgumentException("Niepoprawny emiter lub limit");positive(lifetime,"Czas czastki");positive(size,"Rozmiar");}
 public void stop(){emitting=false;accumulator=0;}
 public int getParticleCount(){int n=0;for(Particle p:particles)if(p.life>0)n++;return n;}
 private void advance(Particle p,double dt){p.x+=p.vx*dt;p.y+=p.vy*dt+.5*gravity*dt*dt;p.vy+=gravity*dt;p.life=Math.max(0,p.life-dt);}
 private void spawn(double age){if(gameObject==null)throw new IllegalStateException("Najpierw dodaj emiter");if(getParticleCount()>=maxParticles)return;Particle p=null;for(Particle candidate:particles)if(candidate.life<=0){p=candidate;break;}if(p==null)return;double a=direction+(random()-.5)*spread,v=speed*(.6+.8*random());p.x=transform.x;p.y=transform.y;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;p.max=lifetime*(.8+.4*random());p.life=p.max;p.size=size*(.6+.8*random());if(age>0)advance(p,age);}
 public void burst(int count){validate();if(count<0)throw new IllegalArgumentException("Niepoprawna liczba czastek");for(int i=0,n=Math.min(count,256);i<n;i++)spawn(0);}
 @Override public void onUpdate(double dt){validate();for(Particle p:particles)if(p.life>0)advance(p,dt);if(!emitting||rate==0)return;double total=accumulator+rate*dt;int count=(int)Math.floor(total+1e-9);accumulator=Math.max(0,total-count);for(int n=0;n<Math.min(count,256);n++)spawn(Math.max(0,(total-n-1)/rate));}
 @Override public void drawEffect(double x,double y){double ox=x-transform.x,oy=y-transform.y;for(Particle p:particles)if(p.life>0){double t=p.life/p.max;GameCanvas.drawCircle(p.x+ox,p.y+oy,p.size*(.25+.75*t),alpha(color,.75*t),0,1,1);GameCanvas.drawCircle(p.x+ox,p.y+oy,p.size*.35*t,alpha("#fff4c4",t),0,1,1);}}
}
`,
'Lightning2D.java':`package engine;
public class Lightning2D extends EffectRenderer2D {
 private Vector2[] points;private final java.util.ArrayList<double[]> segments=new java.util.ArrayList<>();
 public final double duration;public double remaining,jitter=12,thickness=3;public int seed=1;
 public Lightning2D(Vector2[] points){this(points,.25);}public Lightning2D(Vector2[] points,double seconds){duration=positive(seconds,"Czas blyskawicy");remaining=duration;color="#69cfff";setPoints(points);}
 public Lightning2D setPoints(Vector2[] values){if(values==null||values.length<2||values.length>16)throw new IllegalArgumentException("Wymagane 2-16 punktow");Vector2[] copy=new Vector2[values.length];for(int i=0;i<values.length;i++){Vector2 p=values[i];if(p==null||!Double.isFinite(p.x)||!Double.isFinite(p.y)||Math.abs(p.x)>1e7||Math.abs(p.y)>1e7)throw new IllegalArgumentException("Niepoprawny punkt");copy[i]=p.copy();}points=copy;if(created)build();return this;}
 public Vector2[] getPoints(){Vector2[] copy=new Vector2[points.length];for(int i=0;i<points.length;i++)copy[i]=points[i].copy();return copy;}
 @Override public void onCreate(){build();}
 private void build(){if(!Double.isFinite(jitter)||jitter<0)throw new IllegalArgumentException("Niepoprawny jitter");int state=seed==0?1:seed;segments.clear();for(int i=1;i<points.length;i++){Vector2 a=points[i-1],b=points[i];double dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<=1e-9)continue;int steps=Math.min(24,Math.max(1,(int)Math.ceil(d/18)));double px=a.x,py=a.y;for(int n=1;n<=steps;n++){double t=(double)n/steps,j=0;if(n!=steps){state^=state<<13;state^=state>>>17;state^=state<<5;j=(((long)state & 0xffffffffL)/4294967296.0*2-1)*jitter*Math.sin(Math.PI*t);}double nx=n==steps?b.x:a.x+dx*t-dy/d*j,ny=n==steps?b.y:a.y+dy*t+dx/d*j;segments.add(new double[]{px,py,nx,ny});px=nx;py=ny;}}}
 @Override public void onUpdate(double dt){remaining=Math.max(0,remaining-dt);if(remaining==0)gameObject.removeComponent(this);}
 @Override public void drawEffect(double x,double y){positive(thickness,"Grubosc");double ox=x-transform.x,oy=y-transform.y,t=remaining/duration;for(double[] s:segments)line(s[0]+ox,s[1]+oy,s[2]+ox,s[3]+oy,thickness*3,alpha(color,.22*t));for(double[] s:segments)line(s[0]+ox,s[1]+oy,s[2]+ox,s[3]+oy,thickness,alpha("#edfbff",t));}
}
`,
'HitSlash2D.java':`package engine;
public class HitSlash2D extends EffectRenderer2D {
 public final double duration,angle;public double radius,remaining,arc=2.2,thickness=7;
 public HitSlash2D(double dx,double dy){this(dx,dy,45,.22);}
 public HitSlash2D(double dx,double dy,double radius,double seconds){if(!Double.isFinite(dx)||!Double.isFinite(dy))throw new IllegalArgumentException("Niepoprawny kierunek");angle=dx==0&&dy==0?0:Math.atan2(dy,dx);this.radius=positive(radius,"Promien");duration=positive(seconds,"Czas ciecia");remaining=duration;color="#ffe2a0";}
 @Override public void onUpdate(double dt){remaining=Math.max(0,remaining-dt);if(remaining==0)gameObject.removeComponent(this);}
 @Override public void drawEffect(double x,double y){positive(radius,"Promien");positive(thickness,"Grubosc");if(!Double.isFinite(arc)||arc<=0||arc>Math.PI*2)throw new IllegalArgumentException("Niepoprawny luk");double t=1-remaining/duration,r=radius*(.8+.2*t),start=angle-arc/2,end=start+arc*Math.min(1,t*4);for(int i=0;i<18;i++){double a=start+(end-start)*i/18,b=start+(end-start)*(i+1)/18,w=thickness*(.15+.85*Math.sin(Math.PI*(i+.5)/18));line(x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(b)*r,y+Math.sin(b)*r,w,alpha(color,1-t));}}
}
`,
};
