// Podzbiór java.awt dla emulacji Swinga w TeaVM. Źródła Java są wstrzykiwane
// do kompilacji ucznia tak samo jak pliki engine.* w trybie gry.
export const swingAwtRuntimeFiles = {
  "Dimension.java": `package swingx;
public class Dimension {
    public int width, height;
    public Dimension() { this(0,0); }
    public Dimension(int width, int height) { this.width=width; this.height=height; }
    public Dimension(Dimension d) { this(d.width,d.height); }
    public double getWidth() { return width; }
    public double getHeight() { return height; }
    public Dimension getSize() { return new Dimension(this); }
    public void setSize(int w, int h) { width=w; height=h; }
    public void setSize(double w, double h) { width=(int)Math.ceil(w); height=(int)Math.ceil(h); }
    public void setSize(Dimension d) { setSize(d.width,d.height); }
    public boolean equals(Object o) { return o instanceof Dimension && ((Dimension)o).width==width && ((Dimension)o).height==height; }
    public int hashCode() { return width*31+height; }
    public String toString() { return "Dimension[width="+width+",height="+height+"]"; }
}
`,
  "Point.java": `package swingx;
public class Point {
    public int x, y;
    public Point() { this(0,0); }
    public Point(int x, int y) { this.x=x; this.y=y; }
    public Point(Point p) { this(p.x,p.y); }
    public double getX() { return x; }
    public double getY() { return y; }
    public Point getLocation() { return new Point(this); }
    public void setLocation(int x, int y) { this.x=x; this.y=y; }
    public void setLocation(double x, double y) { this.x=(int)Math.ceil(x); this.y=(int)Math.ceil(y); }
    public void setLocation(Point p) { setLocation(p.x,p.y); }
    public void move(int x, int y) { this.x=x; this.y=y; }
    public void translate(int dx, int dy) { x+=dx; y+=dy; }
    public boolean equals(Object o) { return o instanceof Point && ((Point)o).x==x && ((Point)o).y==y; }
    public int hashCode() { return x*31+y; }
    public String toString() { return "Point[x="+x+",y="+y+"]"; }
}
`,
  "Rectangle.java": `package swingx;
public class Rectangle {
    public int x, y, width, height;
    public Rectangle() {}
    public Rectangle(int x, int y, int w, int h) { this.x=x; this.y=y; this.width=w; this.height=h; }
    public Rectangle(int w, int h) { this(0,0,w,h); }
    public Rectangle(Point p, Dimension d) { this(p.x,p.y,d.width,d.height); }
    public Rectangle(Rectangle r) { this(r.x,r.y,r.width,r.height); }
    public Rectangle(Dimension d) { this(0,0,d.width,d.height); }
    public double getX() { return x; } public double getY() { return y; }
    public double getWidth() { return width; } public double getHeight() { return height; }
    public Point getLocation() { return new Point(x,y); }
    public Dimension getSize() { return new Dimension(width,height); }
    public Rectangle getBounds() { return new Rectangle(this); }
    public void setLocation(int x, int y) { this.x=x; this.y=y; }
    public void setSize(int w, int h) { width=w; height=h; }
    public void setBounds(int x, int y, int w, int h) { this.x=x; this.y=y; this.width=w; this.height=h; }
    public void setBounds(Rectangle r) { setBounds(r.x,r.y,r.width,r.height); }
    public boolean contains(int px, int py) { return px>=x && py>=y && px<x+width && py<y+height; }
    public boolean contains(Point p) { return contains(p.x,p.y); }
    public boolean contains(Rectangle r) { return r.x>=x && r.y>=y && r.x+r.width<=x+width && r.y+r.height<=y+height; }
    public void add(int nx, int ny) { if(nx<x){width+=x-nx;x=nx;} if(ny<y){height+=y-ny;y=ny;} if(nx>x+width)width=nx-x; if(ny>y+height)height=ny-y; }
    public void translate(int dx, int dy) { x+=dx; y+=dy; }
    public void grow(int h, int v) { x-=h; y-=v; width+=2*h; height+=2*v; }
    public boolean isEmpty() { return width<=0 || height<=0; }
    public boolean equals(Object o) { return o instanceof Rectangle && ((Rectangle)o).x==x && ((Rectangle)o).y==y && ((Rectangle)o).width==width && ((Rectangle)o).height==height; }
    public String toString() { return "Rectangle[x="+x+",y="+y+",width="+width+",height="+height+"]"; }
}
`,
  "Insets.java": `package swingx;
public class Insets implements Cloneable {
    public int top, left, bottom, right;
    public Insets(int top, int left, int bottom, int right) { this.top=top; this.left=left; this.bottom=bottom; this.right=right; }
    public void set(int t, int l, int b, int r) { top=t; left=l; bottom=b; right=r; }
    public boolean equals(Object o) { return o instanceof Insets && ((Insets)o).top==top && ((Insets)o).left==left && ((Insets)o).bottom==bottom && ((Insets)o).right==right; }
    public int hashCode() { return top+left+bottom+right; }
    public Object clone() { return new Insets(top, left, bottom, right); }
    public String toString() { return "Insets[top="+top+",left="+left+",bottom="+bottom+",right="+right+"]"; }
}
`,
  "Color.java": `package swingx;
public class Color {
    public static final Color WHITE=new Color(255,255,255), LIGHT_GRAY=new Color(192,192,192), GRAY=new Color(128,128,128),
        DARK_GRAY=new Color(64,64,64), BLACK=new Color(0,0,0), RED=new Color(255,0,0), PINK=new Color(255,175,175),
        ORANGE=new Color(255,200,0), YELLOW=new Color(255,255,0), GREEN=new Color(0,255,0), MAGENTA=new Color(255,0,255),
        CYAN=new Color(0,255,255), BLUE=new Color(0,0,255);
    private final int value;
    public Color(int r, int g, int b) { value = (255<<24)|((r&0xff)<<16)|((g&0xff)<<8)|(b&0xff); }
    public Color(int r, int g, int b, int a) { value = ((a&0xff)<<24)|((r&0xff)<<16)|((g&0xff)<<8)|(b&0xff); }
    public Color(int rgb) { value = 0xff000000 | rgb; }
    public Color(int rgb, boolean hasAlpha) { value = hasAlpha ? rgb : (0xff000000|rgb); }
    public Color(float r, float g, float b) { this((int)(r*255+0.5f),(int)(g*255+0.5f),(int)(b*255+0.5f)); }
    public Color(float r, float g, float b, float a) { this((int)(r*255+0.5f),(int)(g*255+0.5f),(int)(b*255+0.5f),(int)(a*255+0.5f)); }
    public int getRed() { return (value>>16)&0xff; }
    public int getGreen() { return (value>>8)&0xff; }
    public int getBlue() { return value&0xff; }
    public int getAlpha() { return (value>>24)&0xff; }
    public int getRGB() { return value; }
    private static int scale(int c, float f) { return Math.min(255, Math.max(0, (int)(c*f))); }
    public Color brighter() { float f=1/0.7f; int r=getRed(),g=getGreen(),b=getBlue(); return new Color(r==0&&g==0&&b==0?3:scale(r,f),r==0&&g==0&&b==0?3:scale(g,f),r==0&&g==0&&b==0?3:scale(b,f),getAlpha()); }
    public Color darker() { return new Color(scale(getRed(),0.7f),scale(getGreen(),0.7f),scale(getBlue(),0.7f),getAlpha()); }
    public String toCss() { String h=Integer.toHexString(value&0xffffff); while(h.length()<6)h="0"+h; return "#"+h; }
    public boolean equals(Object o) { return o instanceof Color && ((Color)o).value==value; }
    public int hashCode() { return value; }
    public String toString() { return "Color[r="+getRed()+",g="+getGreen()+",b="+getBlue()+"]"; }
    public static Color decode(String s) { return new Color(Integer.parseInt(s.startsWith("#")?s.substring(1):s, s.startsWith("#")||s.startsWith("0x")?16:10)); }
}
`,
  "Font.java": `package swingx;
public class Font {
    public static final int PLAIN=0, BOLD=1, ITALIC=2, ROMAN_BASELINE=0, CENTER_BASELINE=1;
    public static final String DIALOG="Dialog", DIALOG_INPUT="DialogInput", SANS_SERIF="SansSerif", SERIF="Serif", MONOSPACED="Monospaced";
    private final String name; private final int style; private final int size;
    public Font(String name, int style, int size) { this.name=name==null?"Dialog":name; this.style=(style&~3)==0?style:Font.PLAIN; this.size=size; }
    public String getName() { return name; }
    public String getFontName() { return name; }
    public String getFamily() { return name; }
    public int getStyle() { return style; }
    public int getSize() { return size; }
    public float getSize2D() { return size; }
    public boolean isPlain() { return style==0; }
    public boolean isBold() { return (style&BOLD)!=0; }
    public boolean isItalic() { return (style&ITALIC)!=0; }
    public Font deriveFont(int s) { return new Font(name,s,size); }
    public Font deriveFont(float sz) { return new Font(name,style,Math.round(sz)); }
    public Font deriveFont(int s, float sz) { return new Font(name,s,Math.round(sz)); }
    public String toString() { return "Font[family="+name+",name="+name+",style="+(style==0?"plain":style==BOLD?"bold":style==ITALIC?"italic":"bolditalic")+",size="+size+"]"; }
    public static Font decode(String s) { String n="Dialog"; int st=PLAIN,sz=12; String[] p=s.split("-"); if(p.length>0&&p[0].length()>0)n=p[0]; if(p.length>1)st="BOLD".equalsIgnoreCase(p[1])?BOLD:"ITALIC".equalsIgnoreCase(p[1])?ITALIC:"BOLDITALIC".equalsIgnoreCase(p[1])?BOLD|ITALIC:PLAIN; if(p.length>2)try{sz=Integer.parseInt(p[2]);}catch(Exception e){} return new Font(n,st,sz); }
}
`,
  "AWTEvent.java": `package swingx;
public abstract class AWTEvent extends java.util.EventObject {
    public static final long COMPONENT_EVENT_MASK=1, CONTAINER_EVENT_MASK=2, FOCUS_EVENT_MASK=4,
        KEY_EVENT_MASK=8, MOUSE_EVENT_MASK=16, MOUSE_MOTION_EVENT_MASK=32, WINDOW_EVENT_MASK=64,
        ACTION_EVENT_MASK=128, ADJUSTMENT_EVENT_MASK=256, ITEM_EVENT_MASK=512, TEXT_EVENT_MASK=1024;
    public static final int RESERVED_ID_MAX=1999;
    protected int id;
    protected boolean consumed;
    public AWTEvent(Object source, int id) { super(source); this.id=id; }
    public int getID() { return id; }
    public void consume() { consumed=true; }
    public boolean isConsumed() { return consumed; }
    public String paramString() { return ""; }
    public String toString() { return "AWTEvent["+paramString()+"] on "+getSource(); }
}
`,
  "ComponentEvent.java": `package swingx;
public class ComponentEvent extends AWTEvent {
    public static final int COMPONENT_FIRST=100, COMPONENT_LAST=103, COMPONENT_MOVED=100,
        COMPONENT_RESIZED=101, COMPONENT_SHOWN=102, COMPONENT_HIDDEN=103;
    public ComponentEvent(Component source, int id) { super(source,id); }
    public Component getComponent() { return getSource() instanceof Component ? (Component) getSource() : null; }
}
`,
  "ActionEvent.java": `package swingx;
public class ActionEvent extends AWTEvent {
    public static final int ACTION_FIRST=1001, ACTION_LAST=1001, ACTION_PERFORMED=1001;
    public static final int SHIFT_MASK=1, CTRL_MASK=2, META_MASK=4, ALT_MASK=8;
    private final String actionCommand; private final int modifiers;
    public ActionEvent(Object source, int id, String command) { this(source,id,command,0); }
    public ActionEvent(Object source, int id, String command, int modifiers) { super(source,id); actionCommand=command; this.modifiers=modifiers; }
    public String getActionCommand() { return actionCommand; }
    public int getModifiers() { return modifiers; }
    public String paramString() { return "ACTION_PERFORMED,cmd="+actionCommand; }
}
`,
  "ActionListener.java": `package swingx;
public interface ActionListener extends java.util.EventListener {
    void actionPerformed(ActionEvent e);
}
`,
  "ItemEvent.java": `package swingx;
public class ItemEvent extends AWTEvent {
    public static final int ITEM_FIRST=701, ITEM_LAST=701, ITEM_STATE_CHANGED=701, SELECTED=1, DESELECTED=2;
    private final Object item; private final int stateChange;
    public ItemEvent(ItemSelectable source, Object item, int stateChange) { super(source,ITEM_STATE_CHANGED); this.item=item; this.stateChange=stateChange; }
    public ItemSelectable getItemSelectable() { return (ItemSelectable)getSource(); }
    public Object getItem() { return item; }
    public int getStateChange() { return stateChange; }
}
`,
  "ItemSelectable.java": `package swingx;
public interface ItemSelectable {
    Object[] getSelectedObjects();
    void addItemListener(ItemListener l);
    void removeItemListener(ItemListener l);
}
`,
  "ItemListener.java": `package swingx;
public interface ItemListener extends java.util.EventListener {
    void itemStateChanged(ItemEvent e);
}
`,
  "MouseEvent.java": `package swingx;
public class MouseEvent extends InputEvent {
    public static final int MOUSE_FIRST=500, MOUSE_LAST=507, MOUSE_CLICKED=500, MOUSE_PRESSED=501,
        MOUSE_RELEASED=502, MOUSE_MOVED=503, MOUSE_ENTERED=504, MOUSE_EXITED=505, MOUSE_DRAGGED=506, MOUSE_WHEEL=507;
    public static final int NOBUTTON=0, BUTTON1=1, BUTTON2=2, BUTTON3=3;
    private final int x,y,clickCount,button; private final boolean popupTrigger;
    public MouseEvent(Component source, int id, long when, int modifiers, int x, int y, int clickCount, boolean popupTrigger, int button) {
        super(source,id); this.x=x; this.y=y; this.clickCount=clickCount; this.popupTrigger=popupTrigger; this.button=button;
    }
    public MouseEvent(Component source, int id, long when, int modifiers, int x, int y, int clickCount, boolean popupTrigger) {
        this(source,id,when,modifiers,x,y,clickCount,popupTrigger,NOBUTTON);
    }
    public int getX() { return x; } public int getY() { return y; }
    public Point getPoint() { return new Point(x,y); }
    public int getClickCount() { return clickCount; }
    public int getButton() { return button; }
    public boolean isPopupTrigger() { return popupTrigger; }
    public Component getComponent() { return getSource() instanceof Component ? (Component) getSource() : null; }
    public String paramString() { return "MOUSE_"+getID()+",("+x+","+y+"),button="+button+",clickCount="+clickCount; }
}
`,
  "InputEvent.java": `package swingx;
public class InputEvent extends AWTEvent {
    public static final int SHIFT_MASK=1, CTRL_MASK=2, META_MASK=4, ALT_MASK=8, BUTTON1_MASK=16, BUTTON2_MASK=8, BUTTON3_MASK=4;
    private int modifiers;
    InputEvent(Component source, int id) { super(source,id); }
    public int getModifiers() { return modifiers; }
    void setModifiers(int m) { modifiers=m; }
    public boolean isShiftDown() { return (modifiers&SHIFT_MASK)!=0; }
    public boolean isControlDown() { return (modifiers&CTRL_MASK)!=0; }
    public boolean isAltDown() { return (modifiers&ALT_MASK)!=0; }
    public boolean isMetaDown() { return (modifiers&META_MASK)!=0; }
    public void consume() { consumed=true; }
}
`,
  "MouseListener.java": `package swingx;
public interface MouseListener extends java.util.EventListener {
    void mouseClicked(MouseEvent e);
    void mousePressed(MouseEvent e);
    void mouseReleased(MouseEvent e);
    void mouseEntered(MouseEvent e);
    void mouseExited(MouseEvent e);
}
`,
  "MouseMotionListener.java": `package swingx;
public interface MouseMotionListener extends java.util.EventListener {
    void mouseDragged(MouseEvent e);
    void mouseMoved(MouseEvent e);
}
`,
  "MouseAdapter.java": `package swingx;
public abstract class MouseAdapter implements MouseListener, MouseMotionListener, MouseWheelListener {
    public void mouseClicked(MouseEvent e) {}
    public void mousePressed(MouseEvent e) {}
    public void mouseReleased(MouseEvent e) {}
    public void mouseEntered(MouseEvent e) {}
    public void mouseExited(MouseEvent e) {}
    public void mouseWheelMoved(MouseWheelEvent e) {}
    public void mouseDragged(MouseEvent e) {}
    public void mouseMoved(MouseEvent e) {}
}
`,
  "MouseWheelListener.java": `package swingx;
public interface MouseWheelListener extends java.util.EventListener {
    void mouseWheelMoved(MouseWheelEvent e);
}
`,
  "MouseWheelEvent.java": `package swingx;
public class MouseWheelEvent extends MouseEvent {
    public static final int WHEEL_UNIT_SCROLL=0, WHEEL_BLOCK_SCROLL=1;
    private final int wheelRotation;
    public MouseWheelEvent(Component source, int id, long when, int modifiers, int x, int y, int clickCount, boolean popupTrigger, int scrollType, int scrollAmount, int wheelRotation) {
        super(source,id,when,modifiers,x,y,clickCount,popupTrigger,NOBUTTON);
        this.wheelRotation=wheelRotation;
    }
    public int getWheelRotation() { return wheelRotation; }
    public int getUnitsToScroll() { return wheelRotation*3; }
}
`,
  "FocusEvent.java": `package swingx;
public class FocusEvent extends AWTEvent {
    public static final int FOCUS_FIRST=1004, FOCUS_LAST=1005, FOCUS_GAINED=1004, FOCUS_LOST=1005;
    private final boolean temporary; private final Component opposite;
    public FocusEvent(Component source, int id) { this(source,id,false,null); }
    public FocusEvent(Component source, int id, boolean temporary) { this(source,id,temporary,null); }
    public FocusEvent(Component source, int id, boolean temporary, Component opposite) { super(source,id); this.temporary=temporary; this.opposite=opposite; }
    public boolean isTemporary() { return temporary; }
    public Component getOppositeComponent() { return opposite; }
}
`,
  "FocusListener.java": `package swingx;
public interface FocusListener extends java.util.EventListener {
    void focusGained(FocusEvent e);
    void focusLost(FocusEvent e);
}
`,
  "FocusAdapter.java": `package swingx;
public abstract class FocusAdapter implements FocusListener {
    public void focusGained(FocusEvent e) {}
    public void focusLost(FocusEvent e) {}
}
`,
  "KeyEvent.java": `package swingx;
public class KeyEvent extends InputEvent {
    public static final int KEY_FIRST=400, KEY_LAST=402, KEY_TYPED=400, KEY_PRESSED=401, KEY_RELEASED=402;
    public static final int VK_ENTER=10, VK_BACK_SPACE=8, VK_TAB=9, VK_CANCEL=3, VK_CLEAR=12, VK_SHIFT=16,
        VK_CONTROL=17, VK_ALT=18, VK_PAUSE=19, VK_CAPS_LOCK=20, VK_ESCAPE=27, VK_SPACE=32, VK_PAGE_UP=33,
        VK_PAGE_DOWN=34, VK_END=35, VK_HOME=36, VK_LEFT=37, VK_UP=38, VK_RIGHT=39, VK_DOWN=40, VK_COMMA=44,
        VK_MINUS=45, VK_PERIOD=46, VK_SLASH=47, VK_0=48, VK_1=49, VK_2=50, VK_3=51, VK_4=52, VK_5=53, VK_6=54,
        VK_7=55, VK_8=56, VK_9=57, VK_SEMICOLON=59, VK_EQUALS=61, VK_A=65, VK_B=66, VK_C=67, VK_D=68, VK_E=69,
        VK_F=70, VK_G=71, VK_H=72, VK_I=73, VK_J=74, VK_K=75, VK_L=76, VK_M=77, VK_N=78, VK_O=79, VK_P=80,
        VK_Q=81, VK_R=82, VK_S=83, VK_T=84, VK_U=85, VK_V=86, VK_W=87, VK_X=88, VK_Y=89, VK_Z=90,
        VK_DELETE=127, VK_INSERT=155, VK_F1=112, VK_F2=113, VK_F3=114, VK_F4=115, VK_F5=116, VK_F6=117,
        VK_F7=118, VK_F8=119, VK_F9=120, VK_F10=121, VK_F11=122, VK_F12=123;
    public static final char CHAR_UNDEFINED=(char)0xffff;
    private final int keyCode; private final char keyChar;
    public KeyEvent(Component source, int id, long when, int modifiers, int keyCode, char keyChar) { super(source,id); this.keyCode=keyCode; this.keyChar=keyChar; }
    public int getKeyCode() { return keyCode; }
    public char getKeyChar() { return keyChar; }
}
`,
  "KeyListener.java": `package swingx;
public interface KeyListener extends java.util.EventListener {
    void keyTyped(KeyEvent e);
    void keyPressed(KeyEvent e);
    void keyReleased(KeyEvent e);
}
`,
  "KeyAdapter.java": `package swingx;
public abstract class KeyAdapter implements KeyListener {
    public void keyTyped(KeyEvent e) {}
    public void keyPressed(KeyEvent e) {}
    public void keyReleased(KeyEvent e) {}
}
`,
  "WindowEvent.java": `package swingx;
public class WindowEvent extends AWTEvent {
    public static final int WINDOW_FIRST=200, WINDOW_LAST=206, WINDOW_OPENED=200, WINDOW_CLOSING=201,
        WINDOW_CLOSED=202, WINDOW_ICONIFIED=203, WINDOW_DEICONIFIED=204, WINDOW_ACTIVATED=205, WINDOW_DEACTIVATED=206;
    private final Window window;
    public WindowEvent(Window source, int id) { super(source,id); this.window=source; }
    public Window getWindow() { return window; }
}
`,
  "WindowListener.java": `package swingx;
public interface WindowListener extends java.util.EventListener {
    void windowOpened(WindowEvent e);
    void windowClosing(WindowEvent e);
    void windowClosed(WindowEvent e);
    void windowIconified(WindowEvent e);
    void windowDeiconified(WindowEvent e);
    void windowActivated(WindowEvent e);
    void windowDeactivated(WindowEvent e);
}
`,
  "WindowAdapter.java": `package swingx;
public abstract class WindowAdapter implements WindowListener {
    public void windowOpened(WindowEvent e) {}
    public void windowClosing(WindowEvent e) {}
    public void windowClosed(WindowEvent e) {}
    public void windowIconified(WindowEvent e) {}
    public void windowDeiconified(WindowEvent e) {}
    public void windowActivated(WindowEvent e) {}
    public void windowDeactivated(WindowEvent e) {}
}
`,
  "AWTError.java": `package swingx;
public class AWTError extends Error {
    public AWTError(String msg) { super(msg); }
}
`,
  "AWTException.java": `package swingx;
public class AWTException extends Exception {
    public AWTException(String msg) { super(msg); }
}
`,
  "HeadlessException.java": `package swingx;
public class HeadlessException extends UnsupportedOperationException {
    public HeadlessException() {}
    public HeadlessException(String msg) { super(msg); }
}
`,
  "LayoutManager.java": `package swingx;
public interface LayoutManager {
    void addLayoutComponent(String name, Component comp);
    void removeLayoutComponent(Component comp);
    Dimension preferredLayoutSize(Container parent);
    Dimension minimumLayoutSize(Container parent);
    void layoutContainer(Container parent);
}
`,
  "LayoutManager2.java": `package swingx;
public interface LayoutManager2 extends LayoutManager {
    void addLayoutComponent(Component comp, Object constraints);
    Dimension maximumLayoutSize(Container target);
    float getLayoutAlignmentX(Container target);
    float getLayoutAlignmentY(Container target);
    void invalidateLayout(Container target);
}
`,
  "Graphics.java": `package swingx;
public abstract class Graphics {
    protected Graphics() {}
    public abstract void setColor(Color c);
    public abstract void setFont(Font f);
    public abstract void drawString(String s, int x, int y);
    public abstract void drawRect(int x, int y, int w, int h);
    public abstract void fillRect(int x, int y, int w, int h);
    public abstract void drawLine(int x1, int y1, int x2, int y2);
    public abstract void dispose();
}
`,
  "EventQueue.java": `package swingx;
public class EventQueue {
    public static void invokeLater(Runnable runnable) { UiBridge.invokeLater(runnable); }
    public static void invokeAndWait(Runnable runnable) { runnable.run(); }
    public static boolean isDispatchThread() { return UiBridge.isEventDispatchThread(); }
}
`,
  "Component.java": `package swingx;
public class Component implements ItemSelectable {
    public static final float TOP_ALIGNMENT=0.0f, CENTER_ALIGNMENT=0.5f, BOTTOM_ALIGNMENT=1.0f,
        LEFT_ALIGNMENT=0.0f, RIGHT_ALIGNMENT=1.0f;
    int uiId = -1;
    String name;
    int x, y, width, height;
    boolean visible = true, enabled = true, valid, focusable = true;
    Dimension prefSize, minSize, maxSize;
    Font font;
    Color foreground, background;
    float alignmentX = CENTER_ALIGNMENT, alignmentY = CENTER_ALIGNMENT;
    Container parent;
    java.util.ArrayList<MouseListener> mouseListeners;
    java.util.ArrayList<MouseMotionListener> mouseMotionListeners;
    java.util.ArrayList<MouseWheelListener> mouseWheelListeners;
    java.util.ArrayList<FocusListener> focusListeners;
    java.util.ArrayList<KeyListener> keyListeners;
    java.util.ArrayList<ItemListener> itemListeners;
    java.util.ArrayList<ComponentListener> componentListeners;

    protected Component() { uiId = UiBridge.register(this, uiKind()); }
    protected String uiKind() { return "component"; }
    public int getUiId() { return uiId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public int getX() { return x; }
    public int getY() { return y; }
    public int getWidth() { return width; }
    public int getHeight() { return height; }
    public Point getLocation() { return new Point(x, y); }
    public Point getLocation(Point p) { if (p != null) { p.x=x; p.y=y; } return p; }
    public Point getLocationOnScreen() { Point p = getLocation(); for (Container c = parent; c != null; c = c.getParent()) { p.translate(c.getX(), c.getY()); } return p; }
    public Dimension getSize() { return new Dimension(width, height); }
    public Dimension getSize(Dimension d) { if (d != null) { d.width=width; d.height=height; } return d; }
    public Rectangle getBounds() { return new Rectangle(x, y, width, height); }
    public Rectangle getBounds(Rectangle r) { if (r != null) { r.x=x; r.y=y; r.width=width; r.height=height; } return r; }

    public void setLocation(int x, int y) { setBounds(x, y, width, height); }
    public void setLocation(Point p) { setLocation(p.x, p.y); }
    public void setSize(int w, int h) { setBounds(x, y, w, h); }
    public void setSize(Dimension d) { setSize(d.width, d.height); }
    public void setBounds(int nx, int ny, int w, int h) {
        if (w != width || h != height) invalidate();
        boolean resized = w != width || h != height, moved = nx != x || ny != y;
        if (!resized && !moved) return;
        x = nx; y = ny; width = w; height = h;
        UiBridge.bounds(uiId, nx, ny, w, h);
        if (resized) fireComponentEvent(ComponentEvent.COMPONENT_RESIZED);
        if (moved) fireComponentEvent(ComponentEvent.COMPONENT_MOVED);
    }
    public void setBounds(Rectangle r) { setBounds(r.x, r.y, r.width, r.height); }

    public boolean isVisible() { return visible; }
    public void setVisible(boolean v) {
        if (visible == v) return;
        visible = v;
        UiBridge.prop(uiId, "visible", v ? "1" : "0");
        invalidate();
        if (parent != null) parent.invalidate();
        fireComponentEvent(v ? ComponentEvent.COMPONENT_SHOWN : ComponentEvent.COMPONENT_HIDDEN);
    }
    public boolean isShowing() { return visible; }
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean e) { enabled = e; UiBridge.prop(uiId, "enabled", e ? "1" : "0"); }
    public void enable() { setEnabled(true); }
    public void disable() { setEnabled(false); }
    public void show() { setVisible(true); }
    public void show(boolean b) { setVisible(b); }
    public void hide() { setVisible(false); }

    public Font getFont() { return font != null ? font : (parent != null ? parent.getFont() : UiBridge.defaultFont()); }
    public void setFont(Font f) { font = f; UiBridge.prop(uiId, "font", UiBridge.fontCss(getFont())); invalidate(); }
    public Color getForeground() { return foreground != null ? foreground : (parent != null ? parent.getForeground() : Color.BLACK); }
    public void setForeground(Color c) { foreground = c; UiBridge.prop(uiId, "fg", c != null ? c.toCss() : ""); }
    public Color getBackground() { return background != null ? background : (parent != null ? parent.getBackground() : null); }
    public void setBackground(Color c) { background = c; UiBridge.prop(uiId, "bg", c != null ? c.toCss() : ""); }

    public void setPreferredSize(Dimension d) { prefSize = d; invalidate(); }
    public Dimension getPreferredSize() { return prefSize != null ? new Dimension(prefSize) : preferredSizeImpl(); }
    public boolean isPreferredSizeSet() { return prefSize != null; }
    protected Dimension preferredSizeImpl() { return getSize(); }
    public Dimension preferredSize() { return getPreferredSize(); }
    public void setMinimumSize(Dimension d) { minSize = d; invalidate(); }
    public Dimension getMinimumSize() { return minSize != null ? new Dimension(minSize) : minimumSizeImpl(); }
    public boolean isMinimumSizeSet() { return minSize != null; }
    protected Dimension minimumSizeImpl() { return getPreferredSize(); }
    public Dimension minimumSize() { return getMinimumSize(); }
    public void setMaximumSize(Dimension d) { maxSize = d; invalidate(); }
    public Dimension getMaximumSize() { return maxSize != null ? new Dimension(maxSize) : maximumSizeImpl(); }
    public boolean isMaximumSizeSet() { return maxSize != null; }
    protected Dimension maximumSizeImpl() { return new Dimension(Short.MAX_VALUE, Short.MAX_VALUE); }

    public float getAlignmentX() { return alignmentX; }
    public void setAlignmentX(float a) { alignmentX = a; }
    public float getAlignmentY() { return alignmentY; }
    public void setAlignmentY(float a) { alignmentY = a; }
    public int getBaseline(int w, int h) { return -1; }

    public Container getParent() { return parent; }
    public void setFocusable(boolean f) { focusable = f; }
    public boolean isFocusable() { return focusable && enabled && visible; }
    public void requestFocus() { if (isFocusable()) UiBridge.requestFocus(uiId); }
    public boolean hasFocus() { return UiBridge.focusComponent() == this; }
    public void transferFocus() { requestFocus(); }
    public boolean contains(int px, int py) { return px >= 0 && py >= 0 && px < width && py < height; }
    public boolean contains(Point p) { return contains(p.x, p.y); }
    public boolean inside(int px, int py) { return contains(px, py); }

    public void doLayout() {}
    public void layout() { doLayout(); }
    public boolean isValid() { return valid; }
    public void validate() { valid = true; }
    public void invalidate() {
        valid = false;
        if (parent != null && parent.getLayout() instanceof LayoutManager2) ((LayoutManager2) parent.getLayout()).invalidateLayout(parent);
    }
    public void revalidate() {
        invalidate();
        if (parent != null) parent.revalidate();
        else UiBridge.queueValidate(this);
    }
    public void repaint() {}
    public void repaint(int x, int y, int w, int h) {}
    public void repaint(long tm) {}
    public void paint(Graphics g) {}
    public void update(Graphics g) {}
    public void paintAll(Graphics g) {}
    public void addNotify() {}
    public void removeNotify() {}
    public Toolkit getToolkit() { return Toolkit.getDefaultToolkit(); }
    public Graphics getGraphics() { return null; }
    public ImageObserver getImageObserver() { return null; }
    public void setCursor(Cursor c) {}
    public Cursor getCursor() { return null; }
    public boolean isDoubleBuffered() { return true; }
    public boolean isOpaque() { return true; }
    public ComponentOrientation getComponentOrientation() { return ComponentOrientation.LEFT_TO_RIGHT; }
    public void setComponentOrientation(ComponentOrientation o) {}
    public void applyComponentOrientation(ComponentOrientation o) {}
    public void setDropTarget(DropTarget dt) {}
    public DropTarget getDropTarget() { return null; }
    public FontMetrics getFontMetrics(Font f) { return FontMetrics.forFont(f != null ? f : getFont()); }
    public void setIgnoreRepaint(boolean v) {}
    public boolean getIgnoreRepaint() { return false; }
    public void addPropertyChangeListener(PropertyChangeListener l) {}
    public void removePropertyChangeListener(PropertyChangeListener l) {}
    public void addPropertyChangeListener(String name, PropertyChangeListener l) {}

    public void addMouseListener(MouseListener l) { if (l != null) { if (mouseListeners == null) mouseListeners = new java.util.ArrayList<>(); mouseListeners.add(l); } }
    public void removeMouseListener(MouseListener l) { if (mouseListeners != null) mouseListeners.remove(l); }
    public MouseListener[] getMouseListeners() { return mouseListeners == null ? new MouseListener[0] : mouseListeners.toArray(new MouseListener[0]); }
    public void addMouseMotionListener(MouseMotionListener l) { if (l != null) { if (mouseMotionListeners == null) mouseMotionListeners = new java.util.ArrayList<>(); mouseMotionListeners.add(l); } }
    public void removeMouseMotionListener(MouseMotionListener l) { if (mouseMotionListeners != null) mouseMotionListeners.remove(l); }
    public void addMouseWheelListener(MouseWheelListener l) { if (l != null) { if (mouseWheelListeners == null) mouseWheelListeners = new java.util.ArrayList<>(); mouseWheelListeners.add(l); } }
    public void removeMouseWheelListener(MouseWheelListener l) { if (mouseWheelListeners != null) mouseWheelListeners.remove(l); }
    public void addFocusListener(FocusListener l) { if (l != null) { if (focusListeners == null) focusListeners = new java.util.ArrayList<>(); focusListeners.add(l); } }
    public void removeFocusListener(FocusListener l) { if (focusListeners != null) focusListeners.remove(l); }
    public void addKeyListener(KeyListener l) { if (l != null) { if (keyListeners == null) keyListeners = new java.util.ArrayList<>(); keyListeners.add(l); } }
    public void removeKeyListener(KeyListener l) { if (keyListeners != null) keyListeners.remove(l); }
    public void addItemListener(ItemListener l) { if (l != null) { if (itemListeners == null) itemListeners = new java.util.ArrayList<>(); itemListeners.add(l); } }
    public void removeItemListener(ItemListener l) { if (itemListeners != null) itemListeners.remove(l); }
    public Object[] getSelectedObjects() { return null; }
    public void addComponentListener(ComponentListener l) { if (l != null) { if (componentListeners == null) componentListeners = new java.util.ArrayList<>(); componentListeners.add(l); } }
    public void removeComponentListener(ComponentListener l) { if (componentListeners != null) componentListeners.remove(l); }

    void fireMouse(int id, int button, int mx, int my, int clicks, int wheel) {
        MouseEvent e = wheel != 0
            ? new MouseWheelEvent(this, id, 0, 0, mx, my, clicks, false, 0, 3, wheel)
            : new MouseEvent(this, id, 0, 0, mx, my, clicks, false, button);
        if (mouseListeners != null) for (MouseListener l : new java.util.ArrayList<>(mouseListeners)) {
            if (id == MouseEvent.MOUSE_CLICKED) l.mouseClicked(e);
            else if (id == MouseEvent.MOUSE_PRESSED) l.mousePressed(e);
            else if (id == MouseEvent.MOUSE_RELEASED) l.mouseReleased(e);
            else if (id == MouseEvent.MOUSE_ENTERED) l.mouseEntered(e);
            else if (id == MouseEvent.MOUSE_EXITED) l.mouseExited(e);
        }
        if (wheel != 0 && mouseWheelListeners != null) for (MouseWheelListener l : new java.util.ArrayList<>(mouseWheelListeners)) l.mouseWheelMoved((MouseWheelEvent) e);
        if (mouseMotionListeners != null) for (MouseMotionListener l : new java.util.ArrayList<>(mouseMotionListeners)) {
            if (id == MouseEvent.MOUSE_MOVED) l.mouseMoved(e);
            else if (id == MouseEvent.MOUSE_DRAGGED) l.mouseDragged(e);
        }
    }
    void fireFocus(boolean gained) {
        FocusEvent e = new FocusEvent(this, gained ? FocusEvent.FOCUS_GAINED : FocusEvent.FOCUS_LOST);
        if (focusListeners != null) for (FocusListener l : new java.util.ArrayList<>(focusListeners)) { if (gained) l.focusGained(e); else l.focusLost(e); }
    }
    void fireKey(int id, int keyCode, char keyChar) {
        KeyEvent e = new KeyEvent(this, id, 0, 0, keyCode, keyChar);
        if (keyListeners != null) for (KeyListener l : new java.util.ArrayList<>(keyListeners)) {
            if (id == KeyEvent.KEY_TYPED) l.keyTyped(e);
            else if (id == KeyEvent.KEY_PRESSED) l.keyPressed(e);
            else if (id == KeyEvent.KEY_RELEASED) l.keyReleased(e);
        }
    }
    protected void fireItem(ItemEvent e) {
        if (itemListeners != null) for (ItemListener l : new java.util.ArrayList<>(itemListeners)) l.itemStateChanged(e);
    }
    void fireComponentEvent(int id) {
        if (componentListeners != null && !componentListeners.isEmpty()) {
            ComponentEvent e = new ComponentEvent(this, id);
            for (ComponentListener l : new java.util.ArrayList<>(componentListeners)) {
                if (id == ComponentEvent.COMPONENT_RESIZED) l.componentResized(e);
                else if (id == ComponentEvent.COMPONENT_MOVED) l.componentMoved(e);
                else if (id == ComponentEvent.COMPONENT_SHOWN) l.componentShown(e);
                else if (id == ComponentEvent.COMPONENT_HIDDEN) l.componentHidden(e);
            }
        }
    }

    public void uiEvent(String type, String data) {
        if ("mouse".equals(type)) {
            String[] p = data.split("\\\\|");
            fireMouse(Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2]), Integer.parseInt(p[3]), Integer.parseInt(p[4]), p.length > 5 ? Integer.parseInt(p[5]) : 0);
        } else if ("focus".equals(type)) fireFocus(true);
        else if ("blur".equals(type)) fireFocus(false);
        else if ("key".equals(type)) {
            String[] p = data.split("\\\\|");
            fireKey(Integer.parseInt(p[0]), Integer.parseInt(p[1]), p.length > 2 && p[2].length() > 0 ? p[2].charAt(0) : KeyEvent.CHAR_UNDEFINED);
        }
    }

    public String toString() {
        return "Component[" + (name != null ? name : "component") + "," + x + "," + y + "," + width + "x" + height + (valid ? "" : ",invalid") + (visible ? "" : ",hidden") + "]";
    }
}
`,
  "ComponentListener.java": `package swingx;
public interface ComponentListener extends java.util.EventListener {
    void componentResized(ComponentEvent e);
    void componentMoved(ComponentEvent e);
    void componentShown(ComponentEvent e);
    void componentHidden(ComponentEvent e);
}
`,
  "ComponentAdapter.java": `package swingx;
public abstract class ComponentAdapter implements ComponentListener {
    public void componentResized(ComponentEvent e) {}
    public void componentMoved(ComponentEvent e) {}
    public void componentShown(ComponentEvent e) {}
    public void componentHidden(ComponentEvent e) {}
}
`,
  "Container.java": `package swingx;
public class Container extends Component {
    private final java.util.ArrayList<Component> children = new java.util.ArrayList<>();
    LayoutManager layout;
    Insets insets;

    protected String uiKind() { return "panel"; }
    public LayoutManager getLayout() { return layout; }
    public void setLayout(LayoutManager l) { layout = l; invalidate(); }
    public Component add(Component comp) { addImpl(comp, null, -1); return comp; }
    public Component add(Component comp, int index) { addImpl(comp, null, index); return comp; }
    public void add(Component comp, Object constraints) { addImpl(comp, constraints, -1); }
    public void add(Component comp, Object constraints, int index) { addImpl(comp, constraints, index); }
    public Component add(String name, Component comp) { addImpl(comp, name, -1); return comp; }
    protected void addImpl(Component comp, Object constraints, int index) {
        if (comp == null) throw new NullPointerException("component");
        if (comp == this) throw new IllegalArgumentException("adding container to itself");
        for (Container p = this; p != null; p = p.parent) if (p == comp) throw new IllegalArgumentException("adding container's parent to itself");
        if (comp.parent != null) comp.parent.remove(comp);
        if (index < 0 || index >= children.size()) children.add(comp); else children.add(index, comp);
        comp.parent = this;
        if (layout != null) {
            if (layout instanceof LayoutManager2) ((LayoutManager2) layout).addLayoutComponent(comp, constraints);
            else if (constraints instanceof String) layout.addLayoutComponent((String) constraints, comp);
        }
        UiBridge.addChild(getUiId(), comp.getUiId());
        invalidate();
    }
    public void remove(Component comp) {
        int i = children.indexOf(comp);
        if (i >= 0) remove(i);
    }
    public void remove(int index) {
        Component comp = children.remove(index);
        if (layout != null) layout.removeLayoutComponent(comp);
        comp.parent = null;
        UiBridge.removeChild(getUiId(), comp.getUiId());
        invalidate();
    }
    public void removeAll() { while (!children.isEmpty()) remove(children.size() - 1); }
    public int getComponentCount() { return children.size(); }
    public int countComponents() { return children.size(); }
    public Component getComponent(int n) { return children.get(n); }
    public Component[] getComponents() { return children.toArray(new Component[0]); }
    public int getComponentZOrder(Component comp) { return children.indexOf(comp); }
    public void setComponentZOrder(Component comp, int index) {
        int i = children.indexOf(comp);
        if (i < 0) return;
        children.remove(i);
        if (index < 0 || index > children.size()) children.add(comp); else children.add(index, comp);
        UiBridge.addChild(getUiId(), comp.getUiId());
        invalidate();
    }
    public Component getComponentAt(int x, int y) {
        for (int i = children.size() - 1; i >= 0; i--) {
            Component c = children.get(i);
            if (c.visible && c.contains(x - c.getX(), y - c.getY())) return c;
        }
        return contains(x, y) ? this : null;
    }
    public Component findComponentAt(int x, int y) {
        if (!contains(x, y)) return null;
        for (int i = children.size() - 1; i >= 0; i--) {
            Component c = children.get(i);
            if (c.visible && c.contains(x - c.getX(), y - c.getY())) {
                return c instanceof Container ? ((Container) c).findComponentAt(x - c.getX(), y - c.getY()) : c;
            }
        }
        return this;
    }
    public boolean isAncestorOf(Component c) { for (Container p = c == null ? null : c.parent; p != null; p = p.parent) if (p == this) return true; return false; }
    public Insets getInsets() { return insets != null ? new Insets(insets.top, insets.left, insets.bottom, insets.right) : new Insets(0, 0, 0, 0); }
    public Insets insets() { return getInsets(); }
    public void doLayout() { if (layout != null) layout.layoutContainer(this); }
    protected Dimension preferredSizeImpl() { return layout != null ? layout.preferredLayoutSize(this) : super.preferredSizeImpl(); }
    protected Dimension minimumSizeImpl() { return layout != null ? layout.minimumLayoutSize(this) : super.minimumSizeImpl(); }
    protected Dimension maximumSizeImpl() {
        return layout instanceof LayoutManager2 ? ((LayoutManager2) layout).maximumLayoutSize(this) : super.maximumSizeImpl();
    }
    public void validate() {
        if (!valid) { valid = true; doLayout(); }
        for (Component c : new java.util.ArrayList<>(children)) c.validate();
    }
    public void validateTree() { validate(); }
    public void invalidate() {
        super.invalidate();
        if (layout instanceof LayoutManager2) ((LayoutManager2) layout).invalidateLayout(this);
    }
    public Component locate(int x, int y) { return getComponentAt(x, y); }
    public void deliverEvent(java.util.EventObject e) {}
    String uiChildOrder() { StringBuilder b = new StringBuilder(); for (Component c : children) { if (b.length() > 0) b.append(','); b.append(c.getUiId()); } return b.toString(); }
}
`,
  "Window.java": `package swingx;
public class Window extends Container {
    private java.util.ArrayList<WindowListener> windowListeners;
    private boolean locationByPlatform;
    protected String uiKind() { return "window"; }
    public Window() { UiBridge.addRoot(this); }
    public Window getOwner() { return null; }
    public void pack() {
        Dimension d = getPreferredSize();
        setSize(Math.max(1, d.width), Math.max(1, d.height));
        validate();
    }
    public void setLocationByPlatform(boolean b) { locationByPlatform = b; }
    public boolean isLocationByPlatform() { return locationByPlatform; }
    public void toFront() { UiBridge.prop(getUiId(), "front", "1"); }
    public void toBack() {}
    public void setVisible(boolean v) {
        boolean was = visible;
        visible = v;
        UiBridge.prop(getUiId(), "visible", v ? "1" : "0");
        if (v && !was) fireWindow(WindowEvent.WINDOW_OPENED);
    }
    public void show() { setVisible(true); }
    public void dispose() {
        UiBridge.prop(getUiId(), "dispose", "1");
        UiBridge.removeRoot(this);
        fireWindow(WindowEvent.WINDOW_CLOSED);
    }
    public boolean isActive() { return isVisible(); }
    public void addWindowListener(WindowListener l) { if (l != null) { if (windowListeners == null) windowListeners = new java.util.ArrayList<>(); windowListeners.add(l); } }
    public void removeWindowListener(WindowListener l) { if (windowListeners != null) windowListeners.remove(l); }
    public WindowListener[] getWindowListeners() { return windowListeners == null ? new WindowListener[0] : windowListeners.toArray(new WindowListener[0]); }
    void fireWindow(int id) {
        if (windowListeners == null || windowListeners.isEmpty()) return;
        WindowEvent e = new WindowEvent(this, id);
        for (WindowListener l : new java.util.ArrayList<>(windowListeners)) {
            if (id == WindowEvent.WINDOW_OPENED) l.windowOpened(e);
            else if (id == WindowEvent.WINDOW_CLOSING) l.windowClosing(e);
            else if (id == WindowEvent.WINDOW_CLOSED) l.windowClosed(e);
            else if (id == WindowEvent.WINDOW_ICONIFIED) l.windowIconified(e);
            else if (id == WindowEvent.WINDOW_DEICONIFIED) l.windowDeiconified(e);
            else if (id == WindowEvent.WINDOW_ACTIVATED) l.windowActivated(e);
            else if (id == WindowEvent.WINDOW_DEACTIVATED) l.windowDeactivated(e);
        }
    }
    public void uiEvent(String type, String data) {
        if ("closing".equals(type)) { fireWindow(WindowEvent.WINDOW_CLOSING); onClosing(); return; }
        super.uiEvent(type, data);
    }
    protected void onClosing() { setVisible(false); }
}
`,
  "Frame.java": `package swingx;
public class Frame extends Window {
    public static final int NORMAL=0, ICONIFIED=1, MAXIMIZED_HORIZ=2, MAXIMIZED_VERT=4, MAXIMIZED_BOTH=6;
    private String title = "";
    private boolean resizable = true;
    private int state = NORMAL;
    protected String uiKind() { return "frame"; }
    public Frame() {}
    public Frame(String title) { setTitle(title); }
    public String getTitle() { return title; }
    public void setTitle(String t) { title = t == null ? "" : t; UiBridge.prop(getUiId(), "title", title); }
    public boolean isResizable() { return resizable; }
    public void setResizable(boolean r) { resizable = r; UiBridge.prop(getUiId(), "resizable", r ? "1" : "0"); }
    public int getState() { return state; }
    public void setState(int s) { state = s; }
    public int getExtendedState() { return state; }
    public void setExtendedState(int s) { state = s; }
}
`,
  "ComponentOrientation.java": `package swingx;
public class ComponentOrientation {
    public static final ComponentOrientation LEFT_TO_RIGHT = new ComponentOrientation(true, true);
    public static final ComponentOrientation RIGHT_TO_LEFT = new ComponentOrientation(true, false);
    public static final ComponentOrientation UNKNOWN = LEFT_TO_RIGHT;
    private final boolean horizontal, leftToRight;
    private ComponentOrientation(boolean h, boolean ltr) { horizontal = h; leftToRight = ltr; }
    public boolean isHorizontal() { return horizontal; }
    public boolean isLeftToRight() { return leftToRight; }
}
`,
  "Cursor.java": `package swingx;
public class Cursor {
    public static final int DEFAULT_CURSOR=0, CROSSHAIR_CURSOR=1, TEXT_CURSOR=2, WAIT_CURSOR=3,
        HAND_CURSOR=12, MOVE_CURSOR=13, N_RESIZE_CURSOR=8, E_RESIZE_CURSOR=11, S_RESIZE_CURSOR=9, W_RESIZE_CURSOR=10;
    private final int type;
    public Cursor(int type) { this.type = type; }
    public int getType() { return type; }
    public static Cursor getPredefinedCursor(int type) { return new Cursor(type); }
}
`,
  "FontMetrics.java": `package swingx;
public class FontMetrics {
    private final Font font;
    protected FontMetrics(Font font) { this.font = font; }
    static FontMetrics forFont(Font f) { return new FontMetrics(f); }
    public Font getFont() { return font; }
    public int getHeight() { return font.getSize() + 4; }
    public int getAscent() { return font.getSize() + 1; }
    public int getDescent() { return 3; }
    public int getLeading() { return 1; }
    public int stringWidth(String s) { return UiBridge.textWidth(font, s); }
    public int charWidth(char c) { return UiBridge.charWidth(font, c); }
    public int charsWidth(char[] data, int off, int len) { int w = 0; for (int i = off; i < off + len; i++) w += charWidth(data[i]); return w; }
    public int getMaxAdvance() { return font.getSize(); }
}
`,
  "Toolkit.java": `package swingx;
public class Toolkit {
    private static final Toolkit INSTANCE = new Toolkit();
    public static Toolkit getDefaultToolkit() { return INSTANCE; }
    public Dimension getScreenSize() { return new Dimension(1280, 800); }
    public FontMetrics getFontMetrics(Font f) { return FontMetrics.forFont(f); }
    public void beep() {}
    public void sync() {}
}
`,
  "ImageObserver.java": `package swingx;
public interface ImageObserver {
    int WIDTH=1, HEIGHT=2, PROPERTIES=4, SOMEBITS=8, FRAMEBITS=16, ALLBITS=32, ERROR=64, ABORT=128;
    boolean imageUpdate(Image img, int flags, int x, int y, int w, int h);
}
`,
  "Image.java": `package swingx;
public abstract class Image {
    public static final int SCALE_DEFAULT=1, SCALE_FAST=2, SCALE_SMOOTH=4, SCALE_AREA_AVERAGING=16;
    public abstract int getWidth(ImageObserver o);
    public abstract int getHeight(ImageObserver o);
    public void flush() {}
}
`,
  "DropTarget.java": `package swingx;
public class DropTarget {
}
`,
  "PropertyChangeListener.java": `package swingx;
public interface PropertyChangeListener extends java.util.EventListener {
    void propertyChange(PropertyChangeEvent e);
}
`,
  "PropertyChangeEvent.java": `package swingx;
public class PropertyChangeEvent extends java.util.EventObject {
    private final String propertyName; private final Object oldValue, newValue;
    public PropertyChangeEvent(Object source, String name, Object oldV, Object newV) { super(source); propertyName = name; oldValue = oldV; newValue = newV; }
    public String getPropertyName() { return propertyName; }
    public Object getOldValue() { return oldValue; }
    public Object getNewValue() { return newValue; }
}
`,
  // java.util.EventObject / java.util.EventListener dostarcza classlib TeaVM (sondowane — istnieją).

  "UiBridge.java": `package swingx;
import java.util.ArrayList;
import java.util.HashMap;
public final class UiBridge {
    private UiBridge() {}
    private static int nextId = 1;
    private static final HashMap<Integer, Component> registry = new HashMap<>();
    private static final ArrayList<Component> roots = new ArrayList<>();
    private static final ArrayList<Component> validateRoots = new ArrayList<>();
    private static final ArrayList<Runnable> queue = new ArrayList<>();
    private static final StringBuilder buf = new StringBuilder();
    private static boolean dispatching;
    private static Component focused;
    private static boolean exitRequested;
    private static Font defaultFont = new Font("Dialog", Font.PLAIN, 12);

    public static int register(Component c, String kind) {
        int id = nextId++;
        registry.put(id, c);
        buf.append("create|").append(id).append('|').append(kind).append((char) 10);
        return id;
    }
    public static void addRoot(Component w) { if (!roots.contains(w)) roots.add(w); }
    public static void removeRoot(Component w) { roots.remove(w); validateRoots.remove(w); }
    public static Component component(int id) { return registry.get(id); }
    public static void prop(int id, String name, String value) { buf.append("prop|").append(id).append('|').append(name).append('|').append(esc(value)).append((char) 10); }
    public static void bounds(int id, int x, int y, int w, int h) { buf.append("bounds|").append(id).append('|').append(x).append('|').append(y).append('|').append(w).append('|').append(h).append((char) 10); }
    public static void addChild(int parent, int child) { buf.append("add|").append(parent).append('|').append(child).append((char) 10); }
    public static void removeChild(int parent, int child) { buf.append("remove|").append(parent).append('|').append(child).append((char) 10); }
    public static void requestFocus(int id) { focused = registry.get(id); buf.append("focus|").append(id).append((char) 10); }
    public static Component focusComponent() { return focused; }
    public static void noteFocus(int id) { focused = registry.get(id); }
    public static void exit() { exitRequested = true; buf.append("exit|0").append((char) 10); }
    public static boolean exitRequested() { return exitRequested; }
    public static void disposeComponent(Component c) { if (c != null) { registry.remove(c.uiId); buf.append("dispose|").append(c.uiId).append((char) 10); } }

    public static void invokeLater(Runnable r) { if (r != null) queue.add(r); }
    public static boolean isEventDispatchThread() { return true; }
    public static void queueValidate(Component c) { if (c != null && !validateRoots.contains(c)) validateRoots.add(c); }

    public static void dispatch(int id, String type, String data) {
        // Stringi przekazane z JS przez eksport TeaVM potrafią mieć pustą
        // wewnętrzną tablicę znaków — charAt/split/parse* wywalają NPE.
        // Konkatenacja z "" materializuje je jako prawdziwy java.lang.String.
        if (data != null) data = "" + data;
        if (id < 0 && "metrics".equals(type)) { applyMetrics(data); return; }
        Component c = registry.get(id);
        if (c == null) return;
        dispatching = true;
        try { c.uiEvent(type, data == null ? "" : data); }
        catch (Throwable t) { reportEdtError(t); }
        finally { dispatching = false; }
    }

    private static void reportEdtError(Throwable t) {
        System.err.println("Wyjątek w obsłudze zdarzenia (EDT): " + String.valueOf(t));
    }

    public static String drainFrame() {
        for (int guard = 0; guard < 100 && !queue.isEmpty(); guard++) {
            ArrayList<Runnable> batch = new ArrayList<>(queue);
            queue.clear();
            dispatching = true;
            try { for (Runnable r : batch) { try { r.run(); } catch (Throwable t) { reportEdtError(t); } } }
            finally { dispatching = false; }
        }
        for (Component c : new ArrayList<>(roots)) c.validate();
        for (Component c : new ArrayList<>(validateRoots)) c.validate();
        validateRoots.clear();
        String s = buf.toString();
        buf.setLength(0);
        return s;
    }
    public static void disposeAll() {
        for (Component c : new ArrayList<>(roots)) if (c instanceof Window) ((Window) c).dispose();
        roots.clear();
        validateRoots.clear();
        registry.clear();
        queue.clear();
        buf.setLength(0);
    }

    public static int dialog(Component parent, String kind, String message, String title, int optionType, int messageType) {
        buf.append("dialog|").append(kind).append('|').append(esc(message)).append('|').append(esc(title))
            .append('|').append(optionType).append('|').append(messageType).append((char) 10);
        return -1;
    }
    public static String inputDialog(Component parent, String kind, String message, String title, int messageType, String[] options, String initial) {
        buf.append("dialog|").append(kind).append('|').append(esc(message)).append('|').append(esc(title))
            .append('|').append(messageType).append('|').append(options == null ? "" : esc(String.join("\\n", options)))
            .append('|').append(esc(initial)).append((char) 10);
        return null;
    }
    public static int optionDialog(Component parent, String message, String title, int optionType, int messageType, String[] options, String initial) {
        buf.append("dialog|option|").append(esc(message)).append('|').append(esc(title))
            .append('|').append(optionType).append('|').append(messageType)
            .append('|').append(options == null ? "" : esc(String.join("\\n", options)))
            .append('|').append(esc(initial)).append((char) 10);
        return -1;
    }

    public static String esc(String s) {
        if (s == null) return "";
        StringBuilder b = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '%') b.append("%25");
            else if (c == '|') b.append("%7C");
            else if (c == '\\n') b.append("%0A");
            else if (c == '\\r') b.append("%0D");
            else b.append(c);
        }
        return b.toString();
    }
    public static String unesc(String s) {
        if (s == null || s.indexOf('%') < 0) return s == null ? "" : s;
        StringBuilder b = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '%' && i + 2 < s.length()) {
                String h = s.substring(i + 1, i + 3);
                if ("25".equals(h)) { b.append('%'); i += 2; }
                else if ("7C".equals(h)) { b.append('|'); i += 2; }
                else if ("0A".equals(h)) { b.append('\\n'); i += 2; }
                else if ("0D".equals(h)) { b.append('\\r'); i += 2; }
                else b.append(c);
            } else b.append(c);
        }
        return b.toString();
    }

    public static Font defaultFont() { return defaultFont; }
    public static String fontCss(Font f) {
        StringBuilder b = new StringBuilder();
        if (f.isItalic()) b.append("italic ");
        if (f.isBold()) b.append("bold ");
        b.append(f.getSize()).append("px ").append(f.getName());
        return b.toString();
    }
    private static double metricScale = 1.0;
    public static int charWidth(Font f, char c) {
        float em = f.getSize();
        double w;
        if ("iljtf.,;:'|!()[]{} ".indexOf(c) >= 0) w = em * 0.33;
        else if ("I".indexOf(c) >= 0) w = em * 0.32;
        else if ("mwMW@#%&".indexOf(c) >= 0) w = em * 0.88;
        else if (Character.isDigit(c) || (c >= 'A' && c <= 'Z')) w = em * 0.62;
        else w = em * 0.54;
        return (int) Math.round(w * metricScale);
    }
    // Sonda DOM: przeglądarka mierzy realne metryki fontu i odsyła szerokość
    // tekstu wzorcowego — skalujemy tabelę charWidth, żeby preferred sizes
    // pasowały do tego, co DOM faktycznie narysuje.
    // Ręczny parser: TeaVM classlib ma wadliwy Double.parseDouble na
    // liczbach z kropką dziesiętną (NPE), więc metrykę czytamy własnym kodem.
    private static double parseMetric(String s) {
        if (s == null) return -1;
        double v = 0;
        int dot = -1;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '.') { if (dot >= 0) return -1; dot = i; continue; }
            if (c < '0' || c > '9') return -1;
            v = v * 10 + (c - '0');
        }
        if (dot >= 0) v /= Math.pow(10, s.length() - 1 - dot);
        return v;
    }
    private static void applyMetrics(String data) {
        try {
            double measured = parseMetric(data);
            if (!(measured > 20 && measured < 2000)) return;
            double ours = 0;
            for (int i = 0; i < 26; i++) ours += ("iljtf.,;:'|!()[]{} ".indexOf("abcdefghijklmnopqrstuvwxyz".charAt(i)) >= 0 ? 3.96 : ("mwMW@#%&".indexOf("abcdefghijklmnopqrstuvwxyz".charAt(i)) >= 0 ? 10.56 : 6.48));
            double saved = metricScale;
            metricScale = 1.0;
            metricScale = measured / ours;
            if (!(metricScale > 0.5 && metricScale < 2.0)) metricScale = saved;
            for (Component c : new ArrayList<>(roots)) c.invalidate();
        } catch (Throwable ignore) {}
    }
    public static int textWidth(Font f, String s) {
        if (s == null || s.isEmpty()) return 0;
        int w = 0;
        for (int i = 0; i < s.length(); i++) w += charWidth(f, s.charAt(i));
        return w;
    }
}
`,
  "FlowLayout.java": `package swingx;
public class FlowLayout implements LayoutManager {
    public static final int LEFT=0, CENTER=1, RIGHT=2, LEADING=3, TRAILING=4;
    int align, newAlign, hgap, vgap;
    private boolean alignOnBaseline;
    public FlowLayout() { this(CENTER, 5, 5); }
    public FlowLayout(int align) { this(align, 5, 5); }
    public FlowLayout(int align, int hgap, int vgap) { this.hgap = hgap; this.vgap = vgap; setAlignment(align); }
    public int getAlignment() { return newAlign; }
    public void setAlignment(int align) {
        newAlign = align;
        this.align = align == LEADING ? LEFT : align == TRAILING ? RIGHT : align;
    }
    public int getHgap() { return hgap; }
    public void setHgap(int hgap) { this.hgap = hgap; }
    public int getVgap() { return vgap; }
    public void setVgap(int vgap) { this.vgap = vgap; }
    public void setAlignOnBaseline(boolean b) { alignOnBaseline = b; }
    public boolean getAlignOnBaseline() { return alignOnBaseline; }
    public void addLayoutComponent(String name, Component comp) {}
    public void removeLayoutComponent(Component comp) {}

    public Dimension preferredLayoutSize(Container target) {
        Dimension dim = new Dimension(0, 0);
        int nmembers = target.getComponentCount();
        boolean firstVisibleComponent = true;
        for (int i = 0; i < nmembers; i++) {
            Component m = target.getComponent(i);
            if (m.isVisible()) {
                Dimension d = m.getPreferredSize();
                dim.height = Math.max(dim.height, d.height);
                if (firstVisibleComponent) firstVisibleComponent = false;
                else dim.width += hgap;
                dim.width += d.width;
            }
        }
        Insets insets = target.getInsets();
        dim.width += insets.left + insets.right + hgap * 2;
        dim.height += insets.top + insets.bottom + vgap * 2;
        return dim;
    }
    public Dimension minimumLayoutSize(Container target) {
        Dimension dim = new Dimension(0, 0);
        int nmembers = target.getComponentCount();
        boolean firstVisibleComponent = true;
        for (int i = 0; i < nmembers; i++) {
            Component m = target.getComponent(i);
            if (m.isVisible()) {
                Dimension d = m.getMinimumSize();
                dim.height = Math.max(dim.height, d.height);
                if (firstVisibleComponent) firstVisibleComponent = false;
                else dim.width += hgap;
                dim.width += d.width;
            }
        }
        Insets insets = target.getInsets();
        dim.width += insets.left + insets.right + hgap * 2;
        dim.height += insets.top + insets.bottom + vgap * 2;
        return dim;
    }
    private int moveComponents(Container target, int x, int y, int width, int height, int rowStart, int rowEnd, boolean ltr) {
        switch (newAlign) {
            case LEFT: x += ltr ? 0 : width; break;
            case CENTER: x += width / 2; break;
            case RIGHT: x += ltr ? width : 0; break;
            case LEADING: break;
            case TRAILING: x += width; break;
        }
        for (int i = rowStart; i < rowEnd; i++) {
            Component m = target.getComponent(i);
            if (m.isVisible()) {
                int cy = y + (height - m.height) / 2;
                if (ltr) m.setLocation(x, cy);
                else m.setLocation(target.width - x - m.width, cy);
                x += m.width + hgap;
            }
        }
        return height;
    }
    public void layoutContainer(Container target) {
        Insets insets = target.getInsets();
        int maxwidth = target.width - (insets.left + insets.right + hgap * 2);
        int nmembers = target.getComponentCount();
        int x = 0, y = insets.top + vgap, rowh = 0, start = 0;
        boolean ltr = true;
        for (int i = 0; i < nmembers; i++) {
            Component m = target.getComponent(i);
            if (m.isVisible()) {
                Dimension d = m.getPreferredSize();
                m.setSize(d.width, d.height);
                if ((x == 0) || ((x + d.width) <= maxwidth)) {
                    if (x > 0) x += hgap;
                    x += d.width;
                    rowh = Math.max(rowh, d.height);
                } else {
                    rowh = moveComponents(target, insets.left + hgap, y, maxwidth - x, rowh, start, i, ltr);
                    x = d.width;
                    y += vgap + rowh;
                    rowh = d.height;
                    start = i;
                }
            }
        }
        moveComponents(target, insets.left + hgap, y, maxwidth - x, rowh, start, nmembers, ltr);
    }
    public String toString() { return "java.awt.FlowLayout[hgap=" + hgap + ",vgap=" + vgap + ",align=" + newAlign + "]"; }
}
`,
  "BorderLayout.java": `package swingx;
public class BorderLayout implements LayoutManager2 {
    int hgap, vgap;
    Component north, west, east, south, center;
    public static final String NORTH="North", SOUTH="South", EAST="East", WEST="West", CENTER="Center",
        BEFORE_FIRST_LINE="First", AFTER_LAST_LINE="Last", BEFORE_LINE_BEGINS="Before", AFTER_LINE_ENDS="After",
        PAGE_START="First", PAGE_END="Last", LINE_START="Before", LINE_END="After";
    Component firstLine, lastLine, firstItem, lastItem;
    public BorderLayout() { this(0, 0); }
    public BorderLayout(int hgap, int vgap) { this.hgap = hgap; this.vgap = vgap; }
    public int getHgap() { return hgap; }
    public void setHgap(int hgap) { this.hgap = hgap; }
    public int getVgap() { return vgap; }
    public void setVgap(int vgap) { this.vgap = vgap; }

    public void addLayoutComponent(Component comp, Object constraints) {
        if (constraints == null || constraints instanceof String) addLayoutComponent((String) constraints, comp);
        else throw new IllegalArgumentException("cannot add to layout: constraint must be a string (or null)");
    }
    public void addLayoutComponent(String name, Component comp) {
        if (name == null) name = "Center";
        if ("Center".equals(name)) center = comp;
        else if ("North".equals(name)) north = comp;
        else if ("South".equals(name)) south = comp;
        else if ("East".equals(name)) east = comp;
        else if ("West".equals(name)) west = comp;
        else if (BEFORE_FIRST_LINE.equals(name)) firstLine = comp;
        else if (AFTER_LAST_LINE.equals(name)) lastLine = comp;
        else if (BEFORE_LINE_BEGINS.equals(name)) firstItem = comp;
        else if (AFTER_LINE_ENDS.equals(name)) lastItem = comp;
        else throw new IllegalArgumentException("cannot add to layout: unknown constraint: " + name);
    }
    public void removeLayoutComponent(Component comp) {
        if (comp == center) center = null;
        else if (comp == north) north = null;
        else if (comp == south) south = null;
        else if (comp == east) east = null;
        else if (comp == west) west = null;
        if (comp == firstLine) firstLine = null;
        else if (comp == lastLine) lastLine = null;
        else if (comp == firstItem) firstItem = null;
        else if (comp == lastItem) lastItem = null;
    }
    public Component getLayoutComponent(Object constraints) {
        if (CENTER.equals(constraints)) return center;
        if (NORTH.equals(constraints)) return north;
        if (SOUTH.equals(constraints)) return south;
        if (WEST.equals(constraints)) return west;
        if (EAST.equals(constraints)) return east;
        if (PAGE_START.equals(constraints)) return firstLine;
        if (PAGE_END.equals(constraints)) return lastLine;
        if (LINE_START.equals(constraints)) return firstItem;
        if (LINE_END.equals(constraints)) return lastItem;
        throw new IllegalArgumentException("cannot get component: unknown constraint: " + constraints);
    }
    public Object getConstraints(Component comp) {
        if (comp == null) return null;
        if (comp == center) return CENTER;
        if (comp == north) return NORTH;
        if (comp == south) return SOUTH;
        if (comp == west) return WEST;
        if (comp == east) return EAST;
        if (comp == firstLine) return PAGE_START;
        if (comp == lastLine) return PAGE_END;
        if (comp == firstItem) return LINE_START;
        if (comp == lastItem) return LINE_END;
        return null;
    }
    private Component getChild(String key, boolean ltr) {
        if (NORTH.equals(key)) return firstLine != null ? firstLine : north;
        if (SOUTH.equals(key)) return lastLine != null ? lastLine : south;
        if (WEST.equals(key)) { Component c = ltr ? firstItem : lastItem; return c != null ? c : west; }
        if (EAST.equals(key)) { Component c = ltr ? lastItem : firstItem; return c != null ? c : east; }
        if (CENTER.equals(key)) return center;
        throw new IllegalArgumentException("cannot get component: invalid constraint: " + key);
    }
    public Dimension minimumLayoutSize(Container target) { return layoutSize(target, false); }
    public Dimension preferredLayoutSize(Container target) { return layoutSize(target, true); }
    private Dimension layoutSize(Container target, boolean pref) {
        Dimension dim = new Dimension(0, 0);
        boolean ltr = true;
        Component c;
        if ((c = getChild(EAST, ltr)) != null && c.isVisible()) {
            Dimension d = pref ? c.getPreferredSize() : c.getMinimumSize();
            dim.width += d.width + hgap;
            dim.height = Math.max(d.height, dim.height);
        }
        if ((c = getChild(WEST, ltr)) != null && c.isVisible()) {
            Dimension d = pref ? c.getPreferredSize() : c.getMinimumSize();
            dim.width += d.width + hgap;
            dim.height = Math.max(d.height, dim.height);
        }
        if ((c = getChild(CENTER, ltr)) != null && c.isVisible()) {
            Dimension d = pref ? c.getPreferredSize() : c.getMinimumSize();
            dim.width += d.width;
            dim.height = Math.max(d.height, dim.height);
        }
        if ((c = getChild(NORTH, ltr)) != null && c.isVisible()) {
            Dimension d = pref ? c.getPreferredSize() : c.getMinimumSize();
            dim.width = Math.max(d.width, dim.width);
            dim.height += d.height + vgap;
        }
        if ((c = getChild(SOUTH, ltr)) != null && c.isVisible()) {
            Dimension d = pref ? c.getPreferredSize() : c.getMinimumSize();
            dim.width = Math.max(d.width, dim.width);
            dim.height += d.height + vgap;
        }
        Insets insets = target.getInsets();
        dim.width += insets.left + insets.right;
        dim.height += insets.top + insets.bottom;
        return dim;
    }
    public Dimension maximumLayoutSize(Container target) { return new Dimension(Integer.MAX_VALUE, Integer.MAX_VALUE); }
    public float getLayoutAlignmentX(Container parent) { return 0.5f; }
    public float getLayoutAlignmentY(Container parent) { return 0.5f; }
    public void invalidateLayout(Container target) {}

    public void layoutContainer(Container target) {
        Insets insets = target.getInsets();
        int top = insets.top, bottom = target.height - insets.bottom;
        int left = insets.left, right = target.width - insets.right;
        boolean ltr = true;
        Component c;
        if ((c = getChild(NORTH, ltr)) != null && c.isVisible()) {
            Dimension d = c.getPreferredSize();
            c.setBounds(left, top, right - left, d.height);
            top += d.height + vgap;
        }
        if ((c = getChild(SOUTH, ltr)) != null && c.isVisible()) {
            Dimension d = c.getPreferredSize();
            c.setBounds(left, bottom - d.height, right - left, d.height);
            bottom -= d.height + vgap;
        }
        if ((c = getChild(EAST, ltr)) != null && c.isVisible()) {
            Dimension d = c.getPreferredSize();
            c.setBounds(right - d.width, top, d.width, bottom - top);
            right -= d.width + hgap;
        }
        if ((c = getChild(WEST, ltr)) != null && c.isVisible()) {
            Dimension d = c.getPreferredSize();
            c.setBounds(left, top, d.width, bottom - top);
            left += d.width + hgap;
        }
        if ((c = getChild(CENTER, ltr)) != null && c.isVisible()) {
            c.setBounds(left, top, right - left, bottom - top);
        }
    }
    public String toString() { return "java.awt.BorderLayout[hgap=" + hgap + ",vgap=" + vgap + "]"; }
}
`,
  "GridLayout.java": `package swingx;
public class GridLayout implements LayoutManager {
    int hgap, vgap, rows, cols;
    public GridLayout() { this(1, 0, 0, 0); }
    public GridLayout(int rows, int cols) { this(rows, cols, 0, 0); }
    public GridLayout(int rows, int cols, int hgap, int vgap) {
        if (rows == 0 && cols == 0) throw new IllegalArgumentException("rows and cols cannot both be zero");
        this.rows = rows; this.cols = cols; this.hgap = hgap; this.vgap = vgap;
    }
    public int getRows() { return rows; }
    public void setRows(int rows) {
        if (rows == 0 && cols == 0) throw new IllegalArgumentException("rows and cols cannot both be zero");
        this.rows = rows;
    }
    public int getColumns() { return cols; }
    public void setColumns(int cols) {
        if (cols == 0 && rows == 0) throw new IllegalArgumentException("rows and cols cannot both be zero");
        this.cols = cols;
    }
    public int getHgap() { return hgap; }
    public void setHgap(int hgap) { this.hgap = hgap; }
    public int getVgap() { return vgap; }
    public void setVgap(int vgap) { this.vgap = vgap; }
    public void addLayoutComponent(String name, Component comp) {}
    public void removeLayoutComponent(Component comp) {}
    public Dimension preferredLayoutSize(Container parent) { return layoutSize(parent, false); }
    public Dimension minimumLayoutSize(Container parent) { return layoutSize(parent, true); }
    private Dimension layoutSize(Container parent, boolean min) {
        Insets insets = parent.getInsets();
        int ncomponents = parent.getComponentCount();
        int nrows = rows, ncols = cols;
        if (nrows > 0) ncols = (ncomponents + nrows - 1) / nrows;
        else nrows = (ncomponents + ncols - 1) / ncols;
        int w = 0, h = 0;
        for (int i = 0; i < ncomponents; i++) {
            Component comp = parent.getComponent(i);
            Dimension d = min ? comp.getMinimumSize() : comp.getPreferredSize();
            if (w < d.width) w = d.width;
            if (h < d.height) h = d.height;
        }
        return new Dimension(insets.left + insets.right + ncols * w + (ncols - 1) * hgap,
                             insets.top + insets.bottom + nrows * h + (nrows - 1) * vgap);
    }
    public void layoutContainer(Container parent) {
        Insets insets = parent.getInsets();
        int ncomponents = parent.getComponentCount();
        int nrows = rows, ncols = cols;
        if (ncomponents == 0) return;
        if (nrows > 0) ncols = (ncomponents + nrows - 1) / nrows;
        else nrows = (ncomponents + ncols - 1) / ncols;
        int w = parent.width - (insets.left + insets.right);
        int h = parent.height - (insets.top + insets.bottom);
        w = (w - (ncols - 1) * hgap) / ncols;
        h = (h - (nrows - 1) * vgap) / nrows;
        for (int c = 0, x = insets.left; c < ncols; c++, x += w + hgap) {
            for (int r = 0, y = insets.top; r < nrows; r++, y += h + vgap) {
                int i = r * ncols + c;
                if (i < ncomponents) parent.getComponent(i).setBounds(x, y, w, h);
            }
        }
    }
    public String toString() { return "java.awt.GridLayout[hgap=" + hgap + ",vgap=" + vgap + ",rows=" + rows + ",cols=" + cols + "]"; }
}
`,
  "CardLayout.java": `package swingx;
public class CardLayout implements LayoutManager2 {
    private final java.util.LinkedHashMap<String, Component> cards = new java.util.LinkedHashMap<>();
    private final java.util.ArrayList<Component> order = new java.util.ArrayList<>();
    private Component current;
    int hgap, vgap;
    public CardLayout() { this(0, 0); }
    public CardLayout(int hgap, int vgap) { this.hgap = hgap; this.vgap = vgap; }
    public int getHgap() { return hgap; } public void setHgap(int h) { hgap = h; }
    public int getVgap() { return vgap; } public void setVgap(int v) { vgap = v; }
    public void addLayoutComponent(Component comp, Object constraints) {
        String name = constraints instanceof String ? (String) constraints : null;
        addLayoutComponent(name, comp);
    }
    public void addLayoutComponent(String name, Component comp) {
        if (name == null) name = "";
        cards.put(name, comp);
        if (!order.contains(comp)) order.add(comp);
        if (current == null) current = comp;
        comp.setVisible(comp == current);
    }
    public void removeLayoutComponent(Component comp) {
        order.remove(comp);
        java.util.ArrayList<String> keys = new java.util.ArrayList<>(cards.keySet());
        for (String k : keys) if (cards.get(k) == comp) cards.remove(k);
        if (current == comp) { current = null; comp.setVisible(true); }
    }
    private void show(Component target, Container parent) {
        if (target == null) return;
        if (current != null) current.setVisible(false);
        current = target;
        current.setVisible(true);
        parent.invalidate();
    }
    public void first(Container parent) { if (!order.isEmpty()) show(order.get(0), parent); }
    public void last(Container parent) { if (!order.isEmpty()) show(order.get(order.size() - 1), parent); }
    public void next(Container parent) { int i = order.indexOf(current); if (i >= 0) show(order.get((i + 1) % order.size()), parent); }
    public void previous(Container parent) { int i = order.indexOf(current); if (i >= 0) show(order.get((i - 1 + order.size()) % order.size()), parent); }
    public void show(Container parent, String name) { show(cards.get(name), parent); }
    public Dimension preferredLayoutSize(Container parent) { return layoutSize(parent, true); }
    public Dimension minimumLayoutSize(Container parent) { return layoutSize(parent, false); }
    private Dimension layoutSize(Container parent, boolean pref) {
        Dimension d = new Dimension(0, 0);
        for (Component c : order) {
            Dimension s = pref ? c.getPreferredSize() : c.getMinimumSize();
            d.width = Math.max(d.width, s.width);
            d.height = Math.max(d.height, s.height);
        }
        Insets in = parent.getInsets();
        return new Dimension(d.width + in.left + in.right + hgap * 2, d.height + in.top + in.bottom + vgap * 2);
    }
    public Dimension maximumLayoutSize(Container target) { return new Dimension(Integer.MAX_VALUE, Integer.MAX_VALUE); }
    public float getLayoutAlignmentX(Container parent) { return 0.5f; }
    public float getLayoutAlignmentY(Container parent) { return 0.5f; }
    public void invalidateLayout(Container target) {}
    public void layoutContainer(Container parent) {
        Insets in = parent.getInsets();
        for (Component c : order) c.setBounds(in.left + hgap, in.top + vgap, parent.width - in.left - in.right - hgap * 2, parent.height - in.top - in.bottom - vgap * 2);
    }
}
`,
};
