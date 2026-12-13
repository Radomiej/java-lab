// Podzbiór javax.swing dla emulacji Swinga w TeaVM (INF.04 playground).
import {swingAwtRuntimeFiles} from './swingAwtRuntime.js';

const swingJavaxRuntimeFiles = {
  "SwingConstants.java": `package swingx;
public interface SwingConstants {
    int CENTER=0, TOP=1, LEFT=2, BOTTOM=3, RIGHT=4;
    int NORTH=1, NORTH_EAST=2, EAST=4, SOUTH_EAST=8, SOUTH=3, SOUTH_WEST=16, WEST=8, NORTH_WEST=9;
    int HORIZONTAL=0, VERTICAL=1, LEADING=10, TRAILING=11, NEXT=12, PREVIOUS=13;
}
`,
  "WindowConstants.java": `package swingx;
public interface WindowConstants {
    int DO_NOTHING_ON_CLOSE=0, HIDE_ON_CLOSE=1, DISPOSE_ON_CLOSE=2, EXIT_ON_CLOSE=3;
}
`,
  "SwingUtilities.java": `package swingx;
public class SwingUtilities {
    public static void invokeLater(Runnable r) { UiBridge.invokeLater(r); }
    public static void invokeAndWait(Runnable r) { r.run(); }
    public static boolean isEventDispatchThread() { return UiBridge.isEventDispatchThread(); }
    public static Window getWindowAncestor(Component c) {
        for (Container p = c == null ? null : (c instanceof Window ? null : c.getParent()); p != null; p = p.getParent())
            if (p instanceof Window) return (Window) p;
        return c instanceof Window ? (Window) c : null;
    }
    public static Component getRoot(Component c) {
        for (Component p = c; p != null; p = p.getParent()) if (p.getParent() == null) return p;
        return null;
    }
    public static void updateComponentTreeUI(Component c) {}
}
`,
  "ChangeEvent.java": `package swingx;
public class ChangeEvent extends java.util.EventObject {
    public ChangeEvent(Object source) { super(source); }
}
`,
  "ChangeListener.java": `package swingx;
public interface ChangeListener extends java.util.EventListener {
    void stateChanged(ChangeEvent e);
}
`,
  "ListSelectionEvent.java": `package swingx;
public class ListSelectionEvent extends java.util.EventObject {
    private final int firstIndex, lastIndex; private final boolean adjusting;
    public ListSelectionEvent(Object source, int firstIndex, int lastIndex, boolean adjusting) { super(source); this.firstIndex=firstIndex; this.lastIndex=lastIndex; this.adjusting=adjusting; }
    public int getFirstIndex() { return firstIndex; }
    public int getLastIndex() { return lastIndex; }
    public boolean getValueIsAdjusting() { return adjusting; }
    public String toString() { return "ListSelectionEvent[source="+getSource()+" firstIndex="+firstIndex+" lastIndex="+lastIndex+" isAdjusting="+adjusting+"]"; }
}
`,
  "ListSelectionListener.java": `package swingx;
public interface ListSelectionListener extends java.util.EventListener {
    void valueChanged(ListSelectionEvent e);
}
`,
  "ListSelectionModel.java": `package swingx;
public interface ListSelectionModel {
    int SINGLE_SELECTION=0, SINGLE_INTERVAL_SELECTION=1, MULTIPLE_INTERVAL_SELECTION=2;
    void setSelectionInterval(int a, int b);
    int getMinSelectionIndex();
    int getMaxSelectionIndex();
    boolean isSelectedIndex(int i);
    void clearSelection();
    void addListSelectionListener(ListSelectionListener l);
}
`,
  "DocumentListener.java": `package swingx;
public interface DocumentListener extends java.util.EventListener {
    void insertUpdate(DocumentEvent e);
    void removeUpdate(DocumentEvent e);
    void changedUpdate(DocumentEvent e);
}
`,
  "DocumentEvent.java": `package swingx;
public interface DocumentEvent {
    enum EventType { INSERT, REMOVE, CHANGE }
    EventType getType();
    Document getDocument();
    int getOffset();
    int getLength();
}
`,
  "Document.java": `package swingx;
public interface Document {
    int getLength();
    String getText(int offset, int length);
    void addDocumentListener(DocumentListener l);
    void removeDocumentListener(DocumentListener l);
}
`,
  "Icon.java": `package swingx;
public interface Icon {
    void paintIcon(Component c, Graphics g, int x, int y);
    int getIconWidth();
    int getIconHeight();
}
`,
  "ImageIcon.java": `package swingx;
public class ImageIcon implements Icon {
    private final String path;
    private int width, height;
    private String description = "";
    public ImageIcon(String path) { this.path = path; }
    public ImageIcon(String path, String description) { this.path = path; this.description = description; }
    public ImageIcon(String path, int width, int height) { this.path = path; this.width = width; this.height = height; }
    public String getPath() { return path; }
    public void setImageSize(int w, int h) { width = w; height = h; }
    public String getDescription() { return description; }
    public void setDescription(String d) { description = d; }
    public void paintIcon(Component c, Graphics g, int x, int y) {}
    public int getIconWidth() { return width; }
    public int getIconHeight() { return height; }
    public String toString() { return path; }
}
`,
  "JComponent.java": `package swingx;
public abstract class JComponent extends Container {
    private Border border;
    private String toolTipText;
    private boolean opaque = true;
    private boolean autoscrolls;
    private int condition;
    protected String uiKind() { return "component"; }
    public void setBorder(Border b) {
        border = b;
        UiBridge.prop(getUiId(), "border", BorderFactory.describe(b));
        invalidate();
    }
    public Border getBorder() { return border; }
    public Insets getInsets() {
        if (border != null) return border.getBorderInsets(this);
        return super.getInsets();
    }
    public Insets getInsets(Insets in) {
        Insets i = getInsets();
        if (in != null) { in.top = i.top; in.left = i.left; in.bottom = i.bottom; in.right = i.right; return in; }
        return i;
    }
    public void setToolTipText(String s) { toolTipText = s; UiBridge.prop(getUiId(), "tooltip", s == null ? "" : s); }
    public String getToolTipText() { return toolTipText; }
    public void setOpaque(boolean o) { opaque = o; UiBridge.prop(getUiId(), "opaque", o ? "1" : "0"); }
    public boolean isOpaque() { return opaque; }
    public void setAutoscrolls(boolean a) { autoscrolls = a; }
    public boolean getAutoscrolls() { return autoscrolls; }
    public void updateUI() {}
    public void setUI(Object ui) {}
    public void paintComponent(Graphics g) {}
    public void paintBorder(Graphics g) {}
    public void paintChildren(Graphics g) {}
    public void paint(Graphics g) {}
    public void repaint(Rectangle r) {}
    public void revalidate() { super.revalidate(); }
    public void setNextFocusableComponent(Component c) {}
    public boolean requestFocusInWindow() { requestFocus(); return hasFocus(); }
    public void grabFocus() { requestFocus(); }
    public void registerKeyboardAction(ActionListener a, KeyStroke k, int cond) {}
    public void registerKeyboardAction(ActionListener a, String cmd, KeyStroke k, int cond) {}
    public void unregisterKeyboardAction(KeyStroke k) {}
    public Component getNextFocusableComponent() { return null; }
    public int getConditionForKeyStroke(KeyStroke k) { return 0; }
    public void setVerifyInputWhenFocusTarget(boolean v) {}
    public boolean getVerifyInputWhenFocusTarget() { return false; }
    public void setRequestFocusEnabled(boolean enabled) { setFocusable(enabled); }
    public boolean isRequestFocusEnabled() { return isFocusable(); }
    public void setDebugGraphicsOptions(int o) {}
    public void resetKeyboardActions() {}
    public ActionListener getActionForKeyStroke(KeyStroke k) { return null; }
    public void setEnabled(boolean e) { super.setEnabled(e); }
    public Dimension getPreferredSize() { return super.getPreferredSize(); }
    public String getUIClassID() { return "ComponentUI"; }
    static String alignName(int a) {
        if (a == SwingConstants.CENTER) return "center";
        if (a == SwingConstants.RIGHT || a == SwingConstants.TRAILING || a == SwingConstants.EAST) return "right";
        if (a == SwingConstants.TOP || a == SwingConstants.NORTH) return "top";
        if (a == SwingConstants.BOTTOM || a == SwingConstants.SOUTH) return "bottom";
        return "left";
    }
}
`,
  "JPanel.java": `package swingx;
public class JPanel extends JComponent {
    public JPanel() { setLayout(new FlowLayout()); }
    public JPanel(boolean isDoubleBuffered) { this(); }
    public JPanel(LayoutManager layout) { setLayout(layout); }
    public JPanel(LayoutManager layout, boolean isDoubleBuffered) { this(layout); }
    protected String uiKind() { return "panel"; }
}
`,
  "JLabel.java": `package swingx;
public class JLabel extends JComponent implements SwingConstants {
    private String text = "";
    private Icon icon, disabledIcon;
    private int horizontalAlignment = LEADING, verticalAlignment = CENTER, iconTextGap = 4;
    private int horizontalTextPosition = RIGHT, verticalTextPosition = CENTER;
    public JLabel() {}
    public JLabel(String text) { setText(text); }
    public JLabel(String text, int horizontalAlignment) { setText(text); setHorizontalAlignment(horizontalAlignment); }
    public JLabel(String text, Icon icon, int horizontalAlignment) { setIcon(icon); setText(text); setHorizontalAlignment(horizontalAlignment); }
    public JLabel(Icon icon) { setIcon(icon); }
    public JLabel(Icon icon, int horizontalAlignment) { setIcon(icon); setHorizontalAlignment(horizontalAlignment); }
    protected String uiKind() { return "label"; }
    public String getText() { return text; }
    public void setText(String t) { text = t == null ? "" : t; UiBridge.prop(getUiId(), "text", text); invalidate(); }
    public Icon getIcon() { return icon; }
    public void setIcon(Icon i) { icon = i; UiBridge.prop(getUiId(), "icon", i instanceof ImageIcon ? ((ImageIcon) i).getPath() : ""); invalidate(); }
    public Icon getDisabledIcon() { return disabledIcon; }
    public void setDisabledIcon(Icon i) { disabledIcon = i; }
    public int getHorizontalAlignment() { return horizontalAlignment; }
    public void setHorizontalAlignment(int a) { horizontalAlignment = a; UiBridge.prop(getUiId(), "halign", alignName(a)); invalidate(); }
    public int getVerticalAlignment() { return verticalAlignment; }
    public void setVerticalAlignment(int a) { verticalAlignment = a; UiBridge.prop(getUiId(), "valign", alignName(a)); invalidate(); }
    public int getIconTextGap() { return iconTextGap; }
    public void setIconTextGap(int g) { iconTextGap = g; invalidate(); }
    public int getHorizontalTextPosition() { return horizontalTextPosition; }
    public void setHorizontalTextPosition(int p) { horizontalTextPosition = p; }
    public int getVerticalTextPosition() { return verticalTextPosition; }
    public void setVerticalTextPosition(int p) { verticalTextPosition = p; }
    public void setDisplayedMnemonic(int m) {}
    public void setDisplayedMnemonic(char c) {}
    public void setLabelFor(Component c) {}
    protected Dimension preferredSizeImpl() {
        Font f = getFont();
        int w = UiBridge.textWidth(f, text);
        int h = f.getSize() + 4;
        if (icon != null) { w += icon.getIconWidth() + (text.isEmpty() ? 0 : iconTextGap); h = Math.max(h, icon.getIconHeight()); }
        Insets in = getInsets();
        return new Dimension(w + in.left + in.right, h + in.top + in.bottom);
    }
    protected Dimension maximumSizeImpl() { return preferredSizeImpl(); }
}
`,
  // alignName() żyje jako package-private static w JComponent — osobna klasa nie może
  // być package-private, bo wildcard expansion importowałby ją do kodu ucznia.

  "AbstractButton.java": `package swingx;
public abstract class AbstractButton extends JComponent implements ItemSelectable, SwingConstants {
    private String text = "";
    private String actionCommand;
    private java.util.ArrayList<ActionListener> actionListeners;
    private java.util.ArrayList<ChangeListener> changeListeners;
    private boolean selected;
    private int mnemonic;
    private boolean rolloverEnabled;
    private int horizontalAlignment = CENTER, verticalAlignment = CENTER;
    private ButtonGroup group;
    private Icon icon;
    public AbstractButton() {}
    public String getText() { return text; }
    public void setText(String t) { text = t == null ? "" : t; UiBridge.prop(getUiId(), "text", text); invalidate(); }
    public void setActionCommand(String c) { actionCommand = c; }
    public String getActionCommand() { return actionCommand != null ? actionCommand : getText(); }
    public void addActionListener(ActionListener l) { if (l != null) { if (actionListeners == null) actionListeners = new java.util.ArrayList<>(); actionListeners.add(l); } }
    public void removeActionListener(ActionListener l) { if (actionListeners != null) actionListeners.remove(l); }
    public ActionListener[] getActionListeners() { return actionListeners == null ? new ActionListener[0] : actionListeners.toArray(new ActionListener[0]); }
    public void addChangeListener(ChangeListener l) { if (l != null) { if (changeListeners == null) changeListeners = new java.util.ArrayList<>(); changeListeners.add(l); } }
    public void removeChangeListener(ChangeListener l) { if (changeListeners != null) changeListeners.remove(l); }
    public boolean isSelected() { return selected; }
    public void setSelected(boolean s) {
        if (selected == s) return;
        if (s && group != null) group.unselectOthers(this);
        selected = s;
        UiBridge.prop(getUiId(), "selected", s ? "1" : "0");
        fireItemStateChanged(s ? ItemEvent.SELECTED : ItemEvent.DESELECTED);
        fireStateChanged();
    }
    public void doClick() { doClick(0); }
    public void doClick(int pressTime) {
        if (!isEnabled() || !isVisible()) return;
        if (isToggleable()) setSelected(!isSelected());
        fireActionPerformed();
    }
    boolean isToggleable() { return this instanceof JToggleButton; }
    public int getMnemonic() { return mnemonic; }
    public void setMnemonic(int m) { mnemonic = m; }
    public void setMnemonic(char c) { mnemonic = c; }
    public void setDisplayedMnemonicIndex(int i) {}
    public void setRolloverEnabled(boolean r) { rolloverEnabled = r; }
    public boolean isRolloverEnabled() { return rolloverEnabled; }
    public int getHorizontalAlignment() { return horizontalAlignment; }
    public void setHorizontalAlignment(int a) { horizontalAlignment = a; UiBridge.prop(getUiId(), "halign", alignName(a)); }
    public int getVerticalAlignment() { return verticalAlignment; }
    public void setVerticalAlignment(int a) { verticalAlignment = a; UiBridge.prop(getUiId(), "valign", alignName(a)); }
    public Icon getIcon() { return icon; }
    public void setIcon(Icon i) { icon = i; UiBridge.prop(getUiId(), "icon", i instanceof ImageIcon ? ((ImageIcon) i).getPath() : ""); invalidate(); }
    void setGroup(ButtonGroup g) { group = g; }
    ButtonGroup getGroup() { return group; }
    void fireActionPerformed() {
        if (actionListeners == null) return;
        ActionEvent e = new ActionEvent(this, ActionEvent.ACTION_PERFORMED, getActionCommand());
        for (ActionListener l : new java.util.ArrayList<>(actionListeners)) l.actionPerformed(e);
    }
    void fireItemStateChanged(int state) { fireItem(new ItemEvent(this, this, state)); }
    void fireStateChanged() {
        if (changeListeners == null) return;
        ChangeEvent e = new ChangeEvent(this);
        for (ChangeListener l : new java.util.ArrayList<>(changeListeners)) l.stateChanged(e);
    }
    public Object[] getSelectedObjects() { return selected ? new Object[]{text} : null; }
    protected Dimension preferredSizeImpl() {
        Font f = getFont();
        int w = UiBridge.textWidth(f, text) + 34;
        int h = Math.max(26, f.getSize() + 14);
        Insets in = getInsets();
        return new Dimension(w + in.left + in.right, h + in.top + in.bottom);
    }
    protected Dimension maximumSizeImpl() { return preferredSizeImpl(); }
    public void uiEvent(String type, String data) {
        if ("action".equals(type)) fireActionPerformed();
        else if ("item".equals(type)) { setSelected("1".equals(data)); fireActionPerformed(); }
        else super.uiEvent(type, data);
    }
}
`,
  "JButton.java": `package swingx;
public class JButton extends AbstractButton {
    private boolean defaultCapable = true;
    public JButton() {}
    public JButton(String text) { setText(text); }
    public JButton(String text, Icon icon) { setText(text); setIcon(icon); }
    public JButton(Icon icon) { setIcon(icon); }
    public JButton(Action a) { if (a != null) setText(String.valueOf(a.getValue(Action.NAME))); }
    protected String uiKind() { return "button"; }
    public boolean isDefaultButton() { JRootPane r = rootPane(); return r != null && r.getDefaultButton() == this; }
    public boolean isDefaultCapable() { return defaultCapable; }
    public void setDefaultCapable(boolean d) { defaultCapable = d; }
    JRootPane rootPane() {
        Component c = this;
        while (c.getParent() != null) c = c.getParent();
        return c instanceof JFrame ? ((JFrame) c).getRootPane() : null;
    }
}
`,
  "Action.java": `package swingx;
public interface Action extends ActionListener {
    String NAME="Name", SMALL_ICON="SmallIcon", SHORT_DESCRIPTION="ShortDescription",
        LONG_DESCRIPTION="LongDescription", MNEMONIC_KEY="MnemonicKey", ACCELERATOR_KEY="AcceleratorKey",
        ACTION_COMMAND_KEY="ActionCommandKey", DEFAULT="Default";
    Object getValue(String key);
    void putValue(String key, Object value);
    boolean isEnabled();
    void setEnabled(boolean b);
    void addPropertyChangeListener(PropertyChangeListener l);
    void removePropertyChangeListener(PropertyChangeListener l);
}
`,
  "AbstractAction.java": `package swingx;
public abstract class AbstractAction implements Action {
    private final java.util.HashMap<String, Object> values = new java.util.HashMap<>();
    private boolean enabled = true;
    public AbstractAction() {}
    public AbstractAction(String name) { putValue(Action.NAME, name); }
    public AbstractAction(String name, Icon icon) { putValue(Action.NAME, name); putValue(Action.SMALL_ICON, icon); }
    public Object getValue(String key) { return values.get(key); }
    public void putValue(String key, Object value) { if (value == null) values.remove(key); else values.put(key, value); }
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean b) { enabled = b; }
    public void addPropertyChangeListener(PropertyChangeListener l) {}
    public void removePropertyChangeListener(PropertyChangeListener l) {}
}
`,
  "KeyStroke.java": `package swingx;
public class KeyStroke {
    private final int keyCode, modifiers;
    private final char keyChar;
    private KeyStroke(int code, int mods, char ch) { keyCode = code; modifiers = mods; keyChar = ch; }
    public static KeyStroke getKeyStroke(int code, int mods) { return new KeyStroke(code, mods, (char) 0xffff); }
    public static KeyStroke getKeyStroke(int code, int mods, boolean onRelease) { return new KeyStroke(code, mods, (char) 0xffff); }
    public static KeyStroke getKeyStroke(char ch) { return new KeyStroke(0, 0, ch); }
    public static KeyStroke getKeyStroke(Character ch, int mods) { return new KeyStroke(0, mods, ch.charValue()); }
    public static KeyStroke getKeyStroke(String s) {
        if (s == null) return null;
        int mods = 0;
        String[] parts = s.trim().split(" ");
        String key = parts.length > 0 ? parts[parts.length - 1] : "";
        for (int i = 0; i < parts.length - 1; i++) {
            String m = parts[i].toLowerCase();
            if (m.equals("ctrl") || m.equals("control")) mods |= 2;
            else if (m.equals("shift")) mods |= 1;
            else if (m.equals("alt")) mods |= 8;
            else if (m.equals("meta")) mods |= 4;
        }
        int code = key.length() == 1 ? Character.toUpperCase(key.charAt(0)) : vkCode(key);
        return new KeyStroke(code, mods, (char) 0xffff);
    }
    private static int vkCode(String k) {
        if ("ENTER".equalsIgnoreCase(k)) return KeyEvent.VK_ENTER;
        if ("ESCAPE".equalsIgnoreCase(k)) return KeyEvent.VK_ESCAPE;
        if ("TAB".equalsIgnoreCase(k)) return KeyEvent.VK_TAB;
        if ("SPACE".equalsIgnoreCase(k)) return KeyEvent.VK_SPACE;
        if ("DELETE".equalsIgnoreCase(k)) return KeyEvent.VK_DELETE;
        if ("BACK_SPACE".equalsIgnoreCase(k)) return KeyEvent.VK_BACK_SPACE;
        if ("UP".equalsIgnoreCase(k)) return KeyEvent.VK_UP;
        if ("DOWN".equalsIgnoreCase(k)) return KeyEvent.VK_DOWN;
        if ("LEFT".equalsIgnoreCase(k)) return KeyEvent.VK_LEFT;
        if ("RIGHT".equalsIgnoreCase(k)) return KeyEvent.VK_RIGHT;
        if (k.length() == 1) return Character.toUpperCase(k.charAt(0));
        return 0;
    }
    public int getKeyCode() { return keyCode; }
    public int getModifiers() { return modifiers; }
    public char getKeyChar() { return keyChar; }
}
`,
  "JToggleButton.java": `package swingx;
public class JToggleButton extends AbstractButton {
    public JToggleButton() {}
    public JToggleButton(String text) { setText(text); }
    public JToggleButton(String text, boolean selected) { setText(text); setSelected(selected); }
    public JToggleButton(String text, Icon icon) { setText(text); setIcon(icon); }
    public JToggleButton(String text, Icon icon, boolean selected) { setText(text); setIcon(icon); setSelected(selected); }
    protected String uiKind() { return "toggle"; }
}
`,
  "JCheckBox.java": `package swingx;
public class JCheckBox extends JToggleButton {
    private boolean borderPainted;
    public JCheckBox() {}
    public JCheckBox(String text) { setText(text); }
    public JCheckBox(String text, boolean selected) { setText(text); setSelected(selected); }
    public JCheckBox(String text, Icon icon) { setText(text); setIcon(icon); }
    public JCheckBox(String text, Icon icon, boolean selected) { setText(text); setIcon(icon); setSelected(selected); }
    protected String uiKind() { return "checkbox"; }
    public void setBorderPainted(boolean b) { borderPainted = b; }
    public boolean isBorderPainted() { return borderPainted; }
    protected Dimension preferredSizeImpl() {
        Font f = getFont();
        int w = UiBridge.textWidth(f, getText()) + 27;
        int h = Math.max(24, f.getSize() + 12);
        Insets in = getInsets();
        return new Dimension(w + in.left + in.right, h + in.top + in.bottom);
    }
}
`,
  "JRadioButton.java": `package swingx;
public class JRadioButton extends JToggleButton {
    private boolean borderPainted;
    public JRadioButton() {}
    public JRadioButton(String text) { setText(text); }
    public JRadioButton(String text, boolean selected) { setText(text); setSelected(selected); }
    public JRadioButton(String text, Icon icon) { setText(text); setIcon(icon); }
    public JRadioButton(String text, Icon icon, boolean selected) { setText(text); setIcon(icon); setSelected(selected); }
    protected String uiKind() { return "radio"; }
    public void setBorderPainted(boolean b) { borderPainted = b; }
    public boolean isBorderPainted() { return borderPainted; }
    protected Dimension preferredSizeImpl() {
        Font f = getFont();
        int w = UiBridge.textWidth(f, getText()) + 27;
        int h = Math.max(24, f.getSize() + 12);
        Insets in = getInsets();
        return new Dimension(w + in.left + in.right, h + in.top + in.bottom);
    }
}
`,
  "ButtonGroup.java": `package swingx;
public class ButtonGroup {
    private final java.util.ArrayList<AbstractButton> buttons = new java.util.ArrayList<>();
    public void add(AbstractButton b) { if (b != null && !buttons.contains(b)) { buttons.add(b); b.setGroup(this); } }
    public void remove(AbstractButton b) { if (b != null) { buttons.remove(b); b.setGroup(null); } }
    public java.util.ArrayList<AbstractButton> getElements() { return new java.util.ArrayList<>(buttons); }
    public int getButtonCount() { return buttons.size(); }
    public boolean isSelected(Object model) { return false; }
    public void clearSelection() { for (AbstractButton b : buttons) if (b.isSelected()) b.setSelected(false); }
    void unselectOthers(AbstractButton keep) {
        for (AbstractButton b : buttons) if (b != keep && b.isSelected()) b.setSelected(false);
    }
}
`,
  "JTextComponent.java": `package swingx;
public abstract class JTextComponent extends JComponent {
    private String text = "";
    private boolean editable = true;
    private int caretPosition, selectionStart, selectionEnd;
    private Document document;
    private java.util.ArrayList<DocumentListener> docListeners;
    public String getText() { return text; }
    public void setText(String t) { setTextInternal(t == null ? "" : t, true); }
    void setTextInternal(String t, boolean emit) {
        if (text.equals(t)) return;
        int oldLen = text.length();
        text = t;
        caretPosition = Math.min(caretPosition, t.length());
        if (emit) UiBridge.prop(getUiId(), "text", text);
        fireDocumentEvent(t.length() > oldLen ? "INSERT" : t.length() < oldLen ? "REMOVE" : "CHANGE", 0, t.length());
        invalidate();
    }
    void setTextFromUi(String t) { setTextInternal(t, false); }
    public boolean isEditable() { return editable; }
    public void setEditable(boolean e) { editable = e; UiBridge.prop(getUiId(), "editable", e ? "1" : "0"); }
    public int getCaretPosition() { return caretPosition; }
    public void setCaretPosition(int p) { caretPosition = Math.max(0, Math.min(p, text.length())); UiBridge.prop(getUiId(), "caret", String.valueOf(caretPosition)); }
    public int getSelectionStart() { return selectionStart; }
    public void setSelectionStart(int s) { selectionStart = Math.max(0, Math.min(s, text.length())); }
    public int getSelectionEnd() { return selectionEnd; }
    public void setSelectionEnd(int s) { selectionEnd = Math.max(0, Math.min(s, text.length())); }
    public void select(int start, int end) { setSelectionStart(start); setSelectionEnd(end); caretPosition = selectionEnd; UiBridge.prop(getUiId(), "sel", selectionStart + "|" + selectionEnd); }
    public void selectAll() { select(0, text.length()); }
    public String getSelectedText() { return selectionEnd > selectionStart ? text.substring(selectionStart, selectionEnd) : null; }
    public void replaceSelection(String content) {
        int s = Math.min(selectionStart, selectionEnd), e = Math.max(selectionStart, selectionEnd);
        setText(text.substring(0, s) + (content == null ? "" : content) + text.substring(e));
        setCaretPosition(s + (content == null ? 0 : content.length()));
    }
    public Document getDocument() {
        if (document == null) document = new PlainDocument(this);
        return document;
    }
    public void addDocumentListener(DocumentListener l) { if (l != null) { if (docListeners == null) docListeners = new java.util.ArrayList<>(); docListeners.add(l); } }
    public void removeDocumentListener(DocumentListener l) { if (docListeners != null) docListeners.remove(l); }
    void fireDocumentEvent(String type, int off, int len) {
        if (docListeners == null || docListeners.isEmpty()) return;
        final DocumentEvent e = new DocEvent(type, off, len);
        for (DocumentListener l : new java.util.ArrayList<>(docListeners)) {
            if ("INSERT".equals(type)) l.insertUpdate(e);
            else if ("REMOVE".equals(type)) l.removeUpdate(e);
            else l.changedUpdate(e);
        }
    }
    private class DocEvent implements DocumentEvent {
        private final String type; private final int offset, length;
        DocEvent(String type, int offset, int length) { this.type = type; this.offset = offset; this.length = length; }
        public EventType getType() { return "INSERT".equals(type) ? EventType.INSERT : "REMOVE".equals(type) ? EventType.REMOVE : EventType.CHANGE; }
        public Document getDocument() { return getDocument(); }
        public int getOffset() { return offset; }
        public int getLength() { return length; }
    }
    public void cut() {}
    public void copy() {}
    public void paste() {}
    public void uiEvent(String type, String data) {
        if ("text".equals(type)) { setTextFromUi(UiBridge.unesc(data)); setCaretPosition(getText().length()); }
        else super.uiEvent(type, data);
    }
    protected Dimension preferredSizeImpl() {
        Font f = getFont();
        return new Dimension(Math.max(64, UiBridge.textWidth(f, text) + 10), f.getSize() + 10);
    }
}
class PlainDocument implements Document {
    private final JTextComponent owner;
    PlainDocument(JTextComponent owner) { this.owner = owner; }
    public int getLength() { return owner.getText().length(); }
    public String getText(int offset, int length) { return owner.getText().substring(offset, Math.min(offset + length, owner.getText().length())); }
    public void addDocumentListener(DocumentListener l) { owner.addDocumentListener(l); }
    public void removeDocumentListener(DocumentListener l) { owner.removeDocumentListener(l); }
}
`,

  "JTextField.java": `package swingx;
public class JTextField extends JTextComponent implements SwingConstants {
    private int columns;
    private int horizontalAlignment = LEFT;
    private java.util.ArrayList<ActionListener> actionListeners;
    public JTextField() {}
    public JTextField(String text) { setText(text); }
    public JTextField(int columns) { setColumns(columns); }
    public JTextField(String text, int columns) { setText(text); setColumns(columns); }
    protected String uiKind() { return "textfield"; }
    public int getColumns() { return columns; }
    public void setColumns(int c) { if (c < 0) throw new IllegalArgumentException("columns less than zero."); columns = c; invalidate(); }
    public void setHorizontalAlignment(int a) { horizontalAlignment = a; UiBridge.prop(getUiId(), "halign", alignName(a)); }
    public int getHorizontalAlignment() { return horizontalAlignment; }
    public void addActionListener(ActionListener l) { if (l != null) { if (actionListeners == null) actionListeners = new java.util.ArrayList<>(); actionListeners.add(l); } }
    public void removeActionListener(ActionListener l) { if (actionListeners != null) actionListeners.remove(l); }
    public void postActionEvent() { fireActionPerformed(); }
    protected void fireActionPerformed() {
        if (actionListeners == null) return;
        ActionEvent e = new ActionEvent(this, ActionEvent.ACTION_PERFORMED, getText());
        for (ActionListener l : new java.util.ArrayList<>(actionListeners)) l.actionPerformed(e);
    }
    public void uiEvent(String type, String data) {
        if ("action".equals(type)) fireActionPerformed();
        else super.uiEvent(type, data);
    }
    protected Dimension preferredSizeImpl() {
        Font f = getFont();
        int w = columns > 0 ? columns * UiBridge.charWidth(f, 'm') + 4 : Math.max(5, UiBridge.textWidth(f, getText()) + 4);
        int h = Math.max(20, f.getSize() + 8);
        Insets in = getInsets();
        return new Dimension(w + in.left + in.right, h + in.top + in.bottom);
    }
    protected Dimension maximumSizeImpl() {
        Dimension p = preferredSizeImpl();
        return new Dimension(Short.MAX_VALUE, p.height);
    }
}
`,
  "JPasswordField.java": `package swingx;
public class JPasswordField extends JTextField {
    private char echoChar = '*';
    public JPasswordField() {}
    public JPasswordField(String text) { setText(text); }
    public JPasswordField(int columns) { setColumns(columns); }
    public JPasswordField(String text, int columns) { setText(text); setColumns(columns); }
    protected String uiKind() { return "password"; }
    public void setEchoChar(char c) { echoChar = c; }
    public char getEchoChar() { return echoChar; }
    public boolean echoCharIsSet() { return true; }
    public char[] getPassword() { return getText().toCharArray(); }
}
`,
  "JTextArea.java": `package swingx;
public class JTextArea extends JTextComponent {
    private int rows, columns;
    private boolean lineWrap, wrapStyleWord;
    private int tabSize = 8;
    public JTextArea() {}
    public JTextArea(String text) { setText(text); }
    public JTextArea(int rows, int columns) { setRows(rows); setColumns(columns); }
    public JTextArea(String text, int rows, int columns) { setText(text); setRows(rows); setColumns(columns); }
    protected String uiKind() { return "textarea"; }
    public int getRows() { return rows; }
    public void setRows(int r) { if (r < 0) throw new IllegalArgumentException("rows less than zero."); rows = r; invalidate(); }
    public int getColumns() { return columns; }
    public void setColumns(int c) { if (c < 0) throw new IllegalArgumentException("columns less than zero."); columns = c; invalidate(); }
    public void append(String s) { setText(getText() + (s == null ? "" : s)); }
    public void insert(String s, int pos) { String t = getText(); pos = Math.max(0, Math.min(pos, t.length())); setText(t.substring(0, pos) + s + t.substring(pos)); }
    public void replaceRange(String s, int start, int end) { String t = getText(); setText(t.substring(0, start) + s + t.substring(Math.min(end, t.length()))); }
    public boolean getLineWrap() { return lineWrap; }
    public void setLineWrap(boolean b) { lineWrap = b; UiBridge.prop(getUiId(), "wrap", b ? "1" : "0"); }
    public boolean getWrapStyleWord() { return wrapStyleWord; }
    public void setWrapStyleWord(boolean b) { wrapStyleWord = b; UiBridge.prop(getUiId(), "wrapword", b ? "1" : "0"); }
    public int getTabSize() { return tabSize; }
    public void setTabSize(int s) { tabSize = s; }
    public int getLineCount() {
        String t = getText();
        int n = 1;
        for (int i = 0; i < t.length(); i++) if (t.charAt(i) == (char) 10) n++;
        return n;
    }
    protected Dimension preferredSizeImpl() {
        Font f = getFont();
        int w = columns > 0 ? columns * UiBridge.charWidth(f, 'm') : UiBridge.textWidth(f, getText());
        int h = rows > 0 ? rows * (f.getSize() + 4) : getLineCount() * (f.getSize() + 4);
        Insets in = getInsets();
        return new Dimension(w + in.left + in.right, h + in.top + in.bottom);
    }
}
`,
  "ComboBoxModel.java": `package swingx;
public interface ComboBoxModel<E> extends ListModel<E> {
    void setSelectedItem(Object item);
    Object getSelectedItem();
}
`,
  "ListModel.java": `package swingx;
public interface ListModel<E> {
    int getSize();
    E getElementAt(int index);
    void addListDataListener(ListDataListener l);
    void removeListDataListener(ListDataListener l);
}
`,
  "AbstractListModel.java": `package swingx;
public abstract class AbstractListModel<E> implements ListModel<E> {
    private final java.util.ArrayList<ListDataListener> listeners = new java.util.ArrayList<>();
    public void addListDataListener(ListDataListener l) { if (l != null) listeners.add(l); }
    public void removeListDataListener(ListDataListener l) { listeners.remove(l); }
    protected void fireContentsChanged(Object source, int i0, int i1) {
        ListDataEvent e = new ListDataEvent(source, ListDataEvent.CONTENTS_CHANGED, i0, i1);
        for (ListDataListener l : new java.util.ArrayList<>(listeners)) l.contentsChanged(e);
    }
    protected void fireIntervalAdded(Object source, int i0, int i1) {
        ListDataEvent e = new ListDataEvent(source, ListDataEvent.INTERVAL_ADDED, i0, i1);
        for (ListDataListener l : new java.util.ArrayList<>(listeners)) l.intervalAdded(e);
    }
    protected void fireIntervalRemoved(Object source, int i0, int i1) {
        ListDataEvent e = new ListDataEvent(source, ListDataEvent.INTERVAL_REMOVED, i0, i1);
        for (ListDataListener l : new java.util.ArrayList<>(listeners)) l.intervalRemoved(e);
    }
}
`,
  "ListDataEvent.java": `package swingx;
public class ListDataEvent extends java.util.EventObject {
    public static final int CONTENTS_CHANGED=0, INTERVAL_ADDED=1, INTERVAL_REMOVED=2;
    private final int type, index0, index1;
    public ListDataEvent(Object source, int type, int index0, int index1) { super(source); this.type=type; this.index0=index0; this.index1=index1; }
    public int getType() { return type; }
    public int getIndex0() { return index0; }
    public int getIndex1() { return index1; }
}
`,
  "ListDataListener.java": `package swingx;
public interface ListDataListener extends java.util.EventListener {
    void intervalAdded(ListDataEvent e);
    void intervalRemoved(ListDataEvent e);
    void contentsChanged(ListDataEvent e);
}
`,
  "DefaultComboBoxModel.java": `package swingx;
public class DefaultComboBoxModel<E> extends AbstractListModel<E> implements MutableComboBoxModel<E> {
    private final java.util.ArrayList<E> items = new java.util.ArrayList<>();
    private Object selected;
    public DefaultComboBoxModel() {}
    public DefaultComboBoxModel(E[] items) { if (items != null) for (E e : items) this.items.add(e); if (!this.items.isEmpty()) selected = this.items.get(0); }
    public void setSelectedItem(Object item) { if ((selected == null || !selected.equals(item)) && (item == null || items.contains(item) || items.isEmpty())) { selected = item; fireContentsChanged(this, -1, -1); } }
    public Object getSelectedItem() { return selected; }
    public int getSize() { return items.size(); }
    public E getElementAt(int i) { return items.get(i); }
    public int getIndexOf(Object o) { return items.indexOf(o); }
    public void addElement(E e) { items.add(e); if (items.size() == 1 && selected == null) selected = e; fireIntervalAdded(this, items.size() - 1, items.size() - 1); }
    public void insertElementAt(E e, int i) { items.add(i, e); if (items.size() == 1 && selected == null) selected = e; fireIntervalAdded(this, i, i); }
    public void removeElementAt(int i) { if (i >= 0 && i < items.size()) { items.remove(i); fireIntervalRemoved(this, i, i); } }
    public void removeElement(Object o) { int i = items.indexOf(o); if (i >= 0) removeElementAt(i); }
    public void removeAllElements() { int n = items.size(); items.clear(); selected = null; if (n > 0) fireIntervalRemoved(this, 0, n - 1); }
}
`,
  "DefaultListModel.java": `package swingx;
public class DefaultListModel<E> extends AbstractListModel<E> {
    private final java.util.ArrayList<E> items = new java.util.ArrayList<>();
    public int getSize() { return items.size(); }
    public int size() { return items.size(); }
    public E getElementAt(int i) { return items.get(i); }
    public E get(int i) { return items.get(i); }
    public E elementAt(int i) { return items.get(i); }
    public void addElement(E e) { items.add(e); fireIntervalAdded(this, items.size() - 1, items.size() - 1); }
    public void add(int i, E e) { items.add(i, e); fireIntervalAdded(this, i, i); }
    public void insertElementAt(E e, int i) { add(i, e); }
    public void setElementAt(E e, int i) { items.set(i, e); fireContentsChanged(this, i, i); }
    public E set(int i, E e) { E old = items.set(i, e); fireContentsChanged(this, i, i); return old; }
    public boolean removeElement(Object o) { int i = items.indexOf(o); if (i >= 0) { removeElementAt(i); return true; } return false; }
    public E remove(int i) { E old = items.remove(i); fireIntervalRemoved(this, i, i); return old; }
    public void removeElementAt(int i) { remove(i); }
    public void removeAllElements() { int n = items.size(); items.clear(); if (n > 0) fireIntervalRemoved(this, 0, n - 1); }
    public void clear() { removeAllElements(); }
    public void removeRange(int from, int to) { for (int i = to; i >= from; i--) items.remove(i); fireIntervalRemoved(this, from, to); }
    public boolean contains(Object o) { return items.contains(o); }
    public int indexOf(Object o) { return items.indexOf(o); }
    public int indexOf(Object o, int index) { for (int i = index; i < items.size(); i++) if (items.get(i).equals(o)) return i; return -1; }
    public boolean isEmpty() { return items.isEmpty(); }
    public E firstElement() { return items.get(0); }
    public E lastElement() { return items.get(items.size() - 1); }
    public E[] toArray(E[] a) { return items.toArray(a); }
    public Object[] toArray() { return items.toArray(); }
    public void copyInto(Object[] a) { for (int i = 0; i < items.size() && i < a.length; i++) a[i] = items.get(i); }
    public void trimToSize() {}
    public void ensureCapacity(int c) {}
    public void setSize(int s) { while (items.size() > s) items.remove(items.size() - 1); while (items.size() < s) items.add(null); }
    public int capacity() { return items.size(); }
    public String toString() { return items.toString(); }
}
`,
  "JComboBox.java": `package swingx;
public class JComboBox<E> extends JComponent implements ItemSelectable {
    private ComboBoxModel<E> model;
    private java.util.ArrayList<ActionListener> actionListeners;
    private int maximumRowCount = 8;
    private boolean editable;
    private Object editor;
    public JComboBox() { setModel(new DefaultComboBoxModel<E>()); }
    public JComboBox(E[] items) { setModel(new DefaultComboBoxModel<E>(items)); }
    public JComboBox(ComboBoxModel<E> model) { setModel(model); }
    protected String uiKind() { return "combobox"; }
    public void setModel(ComboBoxModel<E> m) {
        model = m;
        m.addListDataListener(new ListDataListener() {
            public void intervalAdded(ListDataEvent e) { syncItems(); }
            public void intervalRemoved(ListDataEvent e) { syncItems(); }
            public void contentsChanged(ListDataEvent e) { syncItems(); syncSel(); }
        });
        syncItems();
        syncSel();
        invalidate();
    }
    public ComboBoxModel<E> getModel() { return model; }
    private void syncItems() { UiBridge.prop(getUiId(), "items", itemsDesc()); }
    private void syncSel() { UiBridge.prop(getUiId(), "selIndex", String.valueOf(getSelectedIndex())); }
    private String itemsDesc() {
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < model.getSize(); i++) { if (i > 0) b.append((char) 10); b.append(String.valueOf(model.getElementAt(i))); }
        return b.toString();
    }
    public void addItem(E item) { ((MutableComboBoxModel<E>) model).addElement(item); }
    public void insertItemAt(E item, int index) { ((MutableComboBoxModel<E>) model).insertElementAt(item, index); }
    public void removeItem(Object item) { ((MutableComboBoxModel<E>) model).removeElement(item); }
    public void removeItemAt(int index) { ((MutableComboBoxModel<E>) model).removeElementAt(index); }
    public void removeAllItems() { ((DefaultComboBoxModel<E>) model).removeAllElements(); }
    public E getItemAt(int i) { return model.getElementAt(i); }
    public int getItemCount() { return model.getSize(); }
    public void setSelectedIndex(int i) {
        E item = i >= 0 && i < model.getSize() ? model.getElementAt(i) : null;
        Object old = model.getSelectedItem();
        if (old == item || (old != null && old.equals(item))) return;
        if (old != null) fireItemStateChanged(old, ItemEvent.DESELECTED);
        model.setSelectedItem(item);
        if (item != null) fireItemStateChanged(item, ItemEvent.SELECTED);
        fireActionPerformed();
        syncSel();
    }
    public int getSelectedIndex() {
        Object sel = model.getSelectedItem();
        for (int i = 0; i < model.getSize(); i++) if (model.getElementAt(i) == sel || (sel != null && sel.equals(model.getElementAt(i)))) return i;
        return -1;
    }
    public void setSelectedItem(Object item) {
        int idx = model instanceof DefaultComboBoxModel ? ((DefaultComboBoxModel<E>) model).getIndexOf(item) : -1;
        if (idx >= 0) setSelectedIndex(idx); else if (item == null) setSelectedIndex(-1);
    }
    public Object getSelectedItem() { return model.getSelectedItem(); }
    public Object[] getSelectedObjects() { Object s = getSelectedItem(); return s == null ? null : new Object[]{s}; }
    public void setMaximumRowCount(int n) { maximumRowCount = n; UiBridge.prop(getUiId(), "maxrows", String.valueOf(n)); }
    public int getMaximumRowCount() { return maximumRowCount; }
    public void setEditable(boolean e) { editable = e; UiBridge.prop(getUiId(), "editable", e ? "1" : "0"); }
    public boolean isEditable() { return editable; }
    public void setEditor(ComboBoxEditor e) { editor = e; }
    public ComboBoxEditor getEditor() { return editor instanceof ComboBoxEditor ? (ComboBoxEditor) editor : null; }
    public void showPopup() {}
    public void hidePopup() {}
    public void addActionListener(ActionListener l) { if (l != null) { if (actionListeners == null) actionListeners = new java.util.ArrayList<>(); actionListeners.add(l); } }
    public void removeActionListener(ActionListener l) { if (actionListeners != null) actionListeners.remove(l); }
    void fireActionPerformed() {
        if (actionListeners == null) return;
        ActionEvent e = new ActionEvent(this, ActionEvent.ACTION_PERFORMED, "comboBoxChanged");
        for (ActionListener l : new java.util.ArrayList<>(actionListeners)) l.actionPerformed(e);
    }
    void fireItemStateChanged(Object item, int state) { fireItem(new ItemEvent(this, item, state)); }
    void setSelectedIndexFromUi(int i) { setSelectedIndex(i); }
    public void uiEvent(String type, String data) {
        if ("select".equals(type)) setSelectedIndexFromUi(Integer.parseInt(data));
        else super.uiEvent(type, data);
    }
    protected Dimension preferredSizeImpl() {
        Font f = getFont();
        int w = 60;
        for (int i = 0; model != null && i < model.getSize(); i++) w = Math.max(w, UiBridge.textWidth(f, String.valueOf(model.getElementAt(i))));
        Insets in = getInsets();
        return new Dimension(w + 33 + in.left + in.right, Math.max(25, f.getSize() + 13) + in.top + in.bottom);
    }
    protected Dimension maximumSizeImpl() { return preferredSizeImpl(); }
}
`,
  "ComboBoxEditor.java": `package swingx;
public interface ComboBoxEditor {
    Component getEditorComponent();
    void setItem(Object item);
    Object getItem();
    void selectAll();
    void addActionListener(ActionListener l);
    void removeActionListener(ActionListener l);
}
`,
  "JList.java": `package swingx;
public class JList<E> extends JComponent {
    public static final int VERTICAL=0, VERTICAL_WRAP=1, HORIZONTAL_WRAP=2;
    private ListModel<E> model;
    private final java.util.LinkedHashSet<Integer> selection = new java.util.LinkedHashSet<>();
    private int selectionMode = ListSelectionModel.SINGLE_INTERVAL_SELECTION;
    private int visibleRowCount = 8;
    private int fixedCellWidth = -1, fixedCellHeight = -1, layoutOrientation = VERTICAL;
    private java.util.ArrayList<ListSelectionListener> selListeners;
    private ListDataListener modelListener;
    public JList() { setModel(new DefaultListModel<E>()); }
    public JList(E[] items) { DefaultListModel<E> m = new DefaultListModel<>(); if (items != null) for (E e : items) m.addElement(e); setModel(m); }
    public JList(ListModel<E> model) { setModel(model); }
    protected String uiKind() { return "list"; }
    public void setModel(ListModel<E> m) {
        model = m;
        modelListener = new ListDataListener() {
            public void intervalAdded(ListDataEvent e) { syncItems(); }
            public void intervalRemoved(ListDataEvent e) { syncItems(); selection.clear(); syncSel(); }
            public void contentsChanged(ListDataEvent e) { syncItems(); }
        };
        model.addListDataListener(modelListener);
        syncItems();
        invalidate();
    }
    public ListModel<E> getModel() { return model; }
    public void setListData(E[] items) { DefaultListModel<E> m = new DefaultListModel<>(); if (items != null) for (E e : items) m.addElement(e); setModel(m); }
    private void syncItems() {
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < model.getSize(); i++) { if (i > 0) b.append((char) 10); b.append(String.valueOf(model.getElementAt(i))); }
        UiBridge.prop(getUiId(), "items", b.toString());
    }
    private void syncSel() {
        StringBuilder b = new StringBuilder();
        for (Integer i : selection) { if (b.length() > 0) b.append(','); b.append((int) i); }
        UiBridge.prop(getUiId(), "selIndices", b.toString());
    }
    public void setSelectionMode(int mode) { selectionMode = mode; UiBridge.prop(getUiId(), "selMode", String.valueOf(mode)); }
    public int getSelectionMode() { return selectionMode; }
    public void setSelectedIndex(int i) { setSelectedIndices(i < 0 ? new int[0] : new int[]{i}); }
    public void setSelectedIndices(int[] indices) {
        java.util.LinkedHashSet<Integer> next = new java.util.LinkedHashSet<>();
        if (indices != null) {
            if (selectionMode == ListSelectionModel.SINGLE_SELECTION && indices.length > 0) next.add(indices[indices.length - 1]);
            else for (int i : indices) if (i >= 0 && i < model.getSize()) next.add(i);
        }
        if (!next.equals(selection)) {
            int oldFirst = firstSel(), oldLast = lastSel();
            selection.clear();
            selection.addAll(next);
            syncSel();
            fireValueChanged(Math.min(oldFirst, firstSel()), Math.max(oldLast, lastSel()), false);
        }
    }
    public void setSelectionInterval(int a, int b) {
        int[] idx = new int[Math.abs(b - a) + 1];
        for (int i = 0; i < idx.length; i++) idx[i] = Math.min(a, b) + i;
        setSelectedIndices(idx);
    }
    public void addSelectionInterval(int a, int b) {
        java.util.ArrayList<Integer> idx = new java.util.ArrayList<>(selection);
        for (int i = Math.min(a, b); i <= Math.max(a, b); i++) if (!idx.contains(i)) idx.add(i);
        int[] arr = new int[idx.size()];
        for (int i = 0; i < arr.length; i++) arr[i] = idx.get(i);
        setSelectedIndices(arr);
    }
    public void removeSelectionInterval(int a, int b) {
        java.util.ArrayList<Integer> idx = new java.util.ArrayList<>();
        for (Integer i : selection) if (i < Math.min(a, b) || i > Math.max(a, b)) idx.add(i);
        int[] arr = new int[idx.size()];
        for (int i = 0; i < arr.length; i++) arr[i] = idx.get(i);
        setSelectedIndices(arr);
    }
    public void setSelectedValue(Object value, boolean shouldScroll) {
        for (int i = 0; i < model.getSize(); i++) if (model.getElementAt(i) == value || (value != null && value.equals(model.getElementAt(i)))) { setSelectedIndex(i); if (shouldScroll) ensureIndexIsVisible(i); return; }
        clearSelection();
    }
    public int getSelectedIndex() { int min = -1; for (Integer i : selection) min = min < 0 ? i : Math.min(min, i); return min; }
    public int[] getSelectedIndices() { int[] r = new int[selection.size()]; int i = 0; for (Integer v : selection) r[i++] = v; return r; }
    public E getSelectedValue() { int i = getSelectedIndex(); return i >= 0 && i < model.getSize() ? model.getElementAt(i) : null; }
    public java.util.List<E> getSelectedValuesList() { java.util.ArrayList<E> r = new java.util.ArrayList<>(); for (Integer i : selection) if (i < model.getSize()) r.add(model.getElementAt(i)); return r; }
    public void clearSelection() { setSelectedIndices(new int[0]); }
    public boolean isSelectedIndex(int i) { return selection.contains(i); }
    public boolean isSelectionEmpty() { return selection.isEmpty(); }
    public int getMinSelectionIndex() { return getSelectedIndex(); }
    public int getMaxSelectionIndex() { int max = -1; for (Integer i : selection) max = Math.max(max, i); return max; }
    private int firstSel() { int m = -1; for (Integer i : selection) m = m < 0 ? i : Math.min(m, i); return m < 0 ? 0 : m; }
    private int lastSel() { int m = 0; for (Integer i : selection) m = Math.max(m, i); return m; }
    public void setVisibleRowCount(int n) { visibleRowCount = n; invalidate(); }
    public int getVisibleRowCount() { return visibleRowCount; }
    public void setFixedCellWidth(int w) { fixedCellWidth = w; }
    public void setFixedCellHeight(int h) { fixedCellHeight = h; }
    public void setLayoutOrientation(int o) { layoutOrientation = o; }
    public int getLayoutOrientation() { return layoutOrientation; }
    public void ensureIndexIsVisible(int i) { UiBridge.prop(getUiId(), "scrollTo", String.valueOf(i)); }
    public int getLastVisibleIndex() { return Math.min(model.getSize() - 1, (int) Math.ceil(getHeight() / 18)); }
    public void addListSelectionListener(ListSelectionListener l) { if (l != null) { if (selListeners == null) selListeners = new java.util.ArrayList<>(); selListeners.add(l); } }
    public void removeListSelectionListener(ListSelectionListener l) { if (selListeners != null) selListeners.remove(l); }
    private void fireValueChanged(int first, int last, boolean adjusting) {
        if (selListeners == null) return;
        ListSelectionEvent e = new ListSelectionEvent(this, first, last, adjusting);
        for (ListSelectionListener l : new java.util.ArrayList<>(selListeners)) l.valueChanged(e);
    }
    void setSelectedIndicesFromUi(int[] idx) { setSelectedIndices(idx); }
    public void uiEvent(String type, String data) {
        if ("select".equals(type)) {
            if (data.isEmpty()) setSelectedIndices(new int[0]);
            else {
                String[] parts = data.split(",");
                int[] idx = new int[parts.length];
                for (int i = 0; i < parts.length; i++) idx[i] = Integer.parseInt(parts[i]);
                setSelectedIndicesFromUi(idx);
            }
        } else super.uiEvent(type, data);
    }
    protected Dimension preferredSizeImpl() {
        Font f = getFont();
        int w = fixedCellWidth > 0 ? fixedCellWidth : 4;
        if (fixedCellWidth <= 0) for (int i = 0; model != null && i < model.getSize(); i++) w = Math.max(w, UiBridge.textWidth(f, String.valueOf(model.getElementAt(i))) + 4);
        int rows = Math.min(visibleRowCount, Math.max(1, model == null ? 1 : model.getSize()));
        int h = fixedCellHeight > 0 ? fixedCellHeight * rows : rows * (f.getSize() + 6) + 4;
        Insets in = getInsets();
        return new Dimension(w + in.left + in.right, h + in.top + in.bottom);
    }
}
`,
  "JViewport.java": `package swingx;
public class JViewport extends JComponent {
    protected String uiKind() { return "viewport"; }
    public void setView(Component view) {
        removeAll();
        if (view != null) super.addImpl(view, null, -1);
    }
    public Component getView() { return getComponentCount() > 0 ? getComponent(0) : null; }
    public void doLayout() {
        Component v = getView();
        if (v != null) {
            Dimension p = v.getPreferredSize();
            v.setBounds(0, 0, Math.max(p.width, getWidth()), Math.max(p.height, getHeight()));
        }
    }
    public Insets getInsets() { return new Insets(0, 0, 0, 0); }
}
`,
  "JScrollPane.java": `package swingx;
public class JScrollPane extends JComponent {
    public static final int VERTICAL_SCROLLBAR_AS_NEEDED=20, VERTICAL_SCROLLBAR_NEVER=21, VERTICAL_SCROLLBAR_ALWAYS=22;
    public static final int HORIZONTAL_SCROLLBAR_AS_NEEDED=30, HORIZONTAL_SCROLLBAR_NEVER=31, HORIZONTAL_SCROLLBAR_ALWAYS=32;
    private final JViewport viewport;
    private int vsbPolicy = VERTICAL_SCROLLBAR_AS_NEEDED, hsbPolicy = HORIZONTAL_SCROLLBAR_AS_NEEDED;
    public JScrollPane() { this(null); }
    public JScrollPane(Component view) { viewport = new JViewport(); super.addImpl(viewport, null, -1); setViewportView(view); }
    public JScrollPane(Component view, int vsbPolicy, int hsbPolicy) { this(view); setVerticalScrollBarPolicy(vsbPolicy); setHorizontalScrollBarPolicy(hsbPolicy); }
    public JScrollPane(int vsbPolicy, int hsbPolicy) { this(null, vsbPolicy, hsbPolicy); }
    protected String uiKind() { return "scrollpane"; }
    public void setViewportView(Component view) { viewport.setView(view); invalidate(); }
    public Component getViewportView() { return viewport.getView(); }
    public JViewport getViewport() { return viewport; }
    public void setViewport(JViewport v) {}
    public void setVerticalScrollBarPolicy(int p) { vsbPolicy = p; UiBridge.prop(getUiId(), "vscroll", scrollName(p)); }
    public int getVerticalScrollBarPolicy() { return vsbPolicy; }
    public void setHorizontalScrollBarPolicy(int p) { hsbPolicy = p; UiBridge.prop(getUiId(), "hscroll", scrollName(p)); }
    public int getHorizontalScrollBarPolicy() { return hsbPolicy; }
    private static String scrollName(int p) { return p == 22 || p == 32 ? "always" : p == 21 || p == 31 ? "never" : "auto"; }
    public void setColumnHeaderView(Component view) {}
    public void setRowHeaderView(Component view) {}
    public void setCorner(String key, Component corner) {}
    public void doLayout() { viewport.setBounds(0, 0, getWidth(), getHeight()); }
    protected Dimension preferredSizeImpl() {
        Dimension d = viewport.getView() != null ? viewport.getView().getPreferredSize() : new Dimension(64, 48);
        Insets in = getInsets();
        return new Dimension(d.width + in.left + in.right, d.height + in.top + in.bottom);
    }
}
`,
  "JSlider.java": `package swingx;
public class JSlider extends JComponent implements SwingConstants {
    private int minimum, maximum = 100, value = 50, orientation = HORIZONTAL, extent;
    private int majorTickSpacing, minorTickSpacing;
    private boolean paintTicks, paintLabels, paintTrack = true, snapToTicks, inverted;
    private java.util.ArrayList<ChangeListener> changeListeners;
    public JSlider() {}
    public JSlider(int orientation) { setOrientation(orientation); }
    public JSlider(int min, int max) { setMinimum(min); setMaximum(max); }
    public JSlider(int min, int max, int value) { setMinimum(min); setMaximum(max); setValue(value); }
    public JSlider(int orientation, int min, int max, int value) { this(min, max, value); setOrientation(orientation); }
    protected String uiKind() { return "slider"; }
    public int getMinimum() { return minimum; }
    public void setMinimum(int m) { minimum = m; if (value < m) value = m; UiBridge.prop(getUiId(), "min", String.valueOf(m)); }
    public int getMaximum() { return maximum; }
    public void setMaximum(int m) { maximum = m; if (value > m) value = m; UiBridge.prop(getUiId(), "max", String.valueOf(m)); }
    public int getValue() { return value; }
    public void setValue(int v) {
        int nv = Math.max(minimum, Math.min(maximum, v));
        if (nv == value) return;
        value = nv;
        UiBridge.prop(getUiId(), "value", String.valueOf(nv));
        fireStateChanged();
    }
    void setValueFromUi(int v) { setValue(v); }
    public int getOrientation() { return orientation; }
    public void setOrientation(int o) { orientation = o; UiBridge.prop(getUiId(), "orientation", o == VERTICAL ? "v" : "h"); invalidate(); }
    public int getExtent() { return extent; }
    public void setExtent(int e) { extent = e; }
    public boolean getValueIsAdjusting() { return false; }
    public void setMajorTickSpacing(int s) { majorTickSpacing = s; UiBridge.prop(getUiId(), "major", String.valueOf(s)); }
    public int getMajorTickSpacing() { return majorTickSpacing; }
    public void setMinorTickSpacing(int s) { minorTickSpacing = s; UiBridge.prop(getUiId(), "minor", String.valueOf(s)); }
    public int getMinorTickSpacing() { return minorTickSpacing; }
    public void setPaintTicks(boolean b) { paintTicks = b; UiBridge.prop(getUiId(), "paintTicks", b ? "1" : "0"); }
    public boolean getPaintTicks() { return paintTicks; }
    public void setPaintLabels(boolean b) { paintLabels = b; UiBridge.prop(getUiId(), "paintLabels", b ? "1" : "0"); }
    public boolean getPaintLabels() { return paintLabels; }
    public void setPaintTrack(boolean b) { paintTrack = b; }
    public boolean getPaintTrack() { return paintTrack; }
    public void setSnapToTicks(boolean b) { snapToTicks = b; }
    public boolean getSnapToTicks() { return snapToTicks; }
    public void setInverted(boolean b) { inverted = b; }
    public boolean getInverted() { return inverted; }
    public void addChangeListener(ChangeListener l) { if (l != null) { if (changeListeners == null) changeListeners = new java.util.ArrayList<>(); changeListeners.add(l); } }
    public void removeChangeListener(ChangeListener l) { if (changeListeners != null) changeListeners.remove(l); }
    void fireStateChanged() {
        if (changeListeners == null) return;
        ChangeEvent e = new ChangeEvent(this);
        for (ChangeListener l : new java.util.ArrayList<>(changeListeners)) l.stateChanged(e);
    }
    public void uiEvent(String type, String data) {
        if ("value".equals(type)) setValueFromUi(Integer.parseInt(data));
        else super.uiEvent(type, data);
    }
    protected Dimension preferredSizeImpl() {
        int ticks = (paintLabels || paintTicks) && majorTickSpacing > 0 ? 16 : 0;
        return orientation == VERTICAL ? new Dimension(16 + ticks, 200) : new Dimension(200, 16 + ticks);
    }
}
`,
  "JProgressBar.java": `package swingx;
public class JProgressBar extends JComponent implements SwingConstants {
    private int minimum, maximum = 100, value, orientation = HORIZONTAL;
    private boolean indeterminate, stringPainted, borderPainted = true;
    private String string;
    private java.util.ArrayList<ChangeListener> changeListeners;
    public JProgressBar() {}
    public JProgressBar(int orientation) { setOrientation(orientation); }
    public JProgressBar(int min, int max) { setMinimum(min); setMaximum(max); }
    public JProgressBar(int orientation, int min, int max) { this(min, max); setOrientation(orientation); }
    protected String uiKind() { return "progressbar"; }
    public int getMinimum() { return minimum; }
    public void setMinimum(int m) { minimum = m; UiBridge.prop(getUiId(), "min", String.valueOf(m)); }
    public int getMaximum() { return maximum; }
    public void setMaximum(int m) { maximum = m; UiBridge.prop(getUiId(), "max", String.valueOf(m)); }
    public int getValue() { return value; }
    public void setValue(int v) { value = Math.max(minimum, Math.min(maximum, v)); UiBridge.prop(getUiId(), "value", String.valueOf(value)); fireStateChanged(); }
    public int getOrientation() { return orientation; }
    public void setOrientation(int o) { orientation = o; UiBridge.prop(getUiId(), "orientation", o == VERTICAL ? "v" : "h"); invalidate(); }
    public void setIndeterminate(boolean b) { indeterminate = b; UiBridge.prop(getUiId(), "indeterminate", b ? "1" : "0"); }
    public boolean isIndeterminate() { return indeterminate; }
    public void setStringPainted(boolean b) { stringPainted = b; UiBridge.prop(getUiId(), "stringPainted", b ? "1" : "0"); }
    public boolean isStringPainted() { return stringPainted; }
    public void setString(String s) { string = s; UiBridge.prop(getUiId(), "string", s == null ? "" : s); }
    public String getString() {
        if (string != null) return string;
        int range = maximum - minimum;
        return range > 0 ? (int) ((value - minimum) * 100L / range) + "%" : "0%";
    }
    public void setBorderPainted(boolean b) { borderPainted = b; }
    public boolean isBorderPainted() { return borderPainted; }
    public void addChangeListener(ChangeListener l) { if (l != null) { if (changeListeners == null) changeListeners = new java.util.ArrayList<>(); changeListeners.add(l); } }
    public void removeChangeListener(ChangeListener l) { if (changeListeners != null) changeListeners.remove(l); }
    void fireStateChanged() {
        if (changeListeners == null) return;
        ChangeEvent e = new ChangeEvent(this);
        for (ChangeListener l : new java.util.ArrayList<>(changeListeners)) l.stateChanged(e);
    }
    public double getPercentComplete() { int range = maximum - minimum; return range > 0 ? (value - minimum) / (double) range : 0; }
    protected Dimension preferredSizeImpl() {
        return orientation == VERTICAL ? new Dimension(14, 148) : new Dimension(148, 14);
    }
}
`,
  "JSeparator.java": `package swingx;
public class JSeparator extends JComponent implements SwingConstants {
    private int orientation = HORIZONTAL;
    public JSeparator() {}
    public JSeparator(int orientation) { setOrientation(orientation); }
    protected String uiKind() { return "separator"; }
    public int getOrientation() { return orientation; }
    public void setOrientation(int o) { orientation = o; UiBridge.prop(getUiId(), "orientation", o == VERTICAL ? "v" : "h"); invalidate(); }
    protected Dimension preferredSizeImpl() {
        return orientation == VERTICAL ? new Dimension(2, 0) : new Dimension(0, 2);
    }
    protected Dimension maximumSizeImpl() {
        return orientation == VERTICAL ? new Dimension(2, Short.MAX_VALUE) : new Dimension(Short.MAX_VALUE, 2);
    }
}
`,
  "JFrame.java": `package swingx;
public class JFrame extends Frame implements WindowConstants {
    private int defaultCloseOperation = HIDE_ON_CLOSE;
    private Container contentPane;
    private final JRootPane rootPane;
    private boolean locationCentered;
    public JFrame() { this(""); }
    public JFrame(String title) {
        super(title);
        contentPane = new JPanel();
        contentPane.setLayout(new BorderLayout());
        super.addImpl(contentPane, null, -1);
        rootPane = new JRootPane();
    }
    public Container getContentPane() { return contentPane; }
    public void setContentPane(Container pane) {
        if (pane == null) throw new IllegalArgumentException("contentPane cannot be null");
        super.remove(contentPane);
        contentPane = pane;
        super.addImpl(pane, null, -1);
        invalidate();
    }
    protected void addImpl(Component comp, Object constraints, int index) {
        Container cp = getContentPane();
        if (cp == null) return;
        if (index >= 0) cp.add(comp, index);
        else if (constraints != null) cp.add(comp, constraints);
        else cp.add(comp);
    }
    public void remove(Component comp) { getContentPane().remove(comp); }
    public void setLayout(LayoutManager l) { getContentPane().setLayout(l); }
    public LayoutManager getLayout() { return getContentPane().getLayout(); }
    public void setDefaultCloseOperation(int op) {
        if (op < DO_NOTHING_ON_CLOSE || op > EXIT_ON_CLOSE) throw new IllegalArgumentException("defaultCloseOperation must be one of: DO_NOTHING_ON_CLOSE, HIDE_ON_CLOSE, DISPOSE_ON_CLOSE, or EXIT_ON_CLOSE");
        defaultCloseOperation = op;
    }
    public int getDefaultCloseOperation() { return defaultCloseOperation; }
    public Insets getInsets() { return new Insets(30, 7, 7, 7); }
    public void pack() {
        Dimension d = getContentPane().getPreferredSize();
        Insets in = getInsets();
        setSize(Math.max(1, d.width + in.left + in.right), Math.max(1, d.height + in.top + in.bottom));
        validate();
    }
    public void setLocationRelativeTo(Component c) {
        locationCentered = c == null;
        UiBridge.prop(getUiId(), "centered", c == null ? "1" : "0");
    }
    public JRootPane getRootPane() { return rootPane; }
    public JLayeredPane getLayeredPane() { return rootPane.getLayeredPaneImpl(); }
    protected void onClosing() {
        if (defaultCloseOperation == DO_NOTHING_ON_CLOSE) return;
        if (defaultCloseOperation == HIDE_ON_CLOSE) setVisible(false);
        else if (defaultCloseOperation == DISPOSE_ON_CLOSE) dispose();
        else if (defaultCloseOperation == EXIT_ON_CLOSE) { dispose(); UiBridge.exit(); }
    }
    protected String uiKind() { return "frame"; }
    public void doLayout() { Insets in = getInsets(); contentPane.setBounds(0, 0, getWidth() - in.left - in.right, getHeight() - in.top - in.bottom); }
}
`,
  "JRootPane.java": `package swingx;
public class JRootPane extends JComponent {
    private JButton defaultButton;
    private final JLayeredPane layeredPane = new JLayeredPane();
    protected String uiKind() { return "rootpane"; }
    public void setDefaultButton(JButton b) { defaultButton = b; UiBridge.prop(getUiId(), "defaultButton", b == null ? "" : String.valueOf(b.getUiId())); }
    public JButton getDefaultButton() { return defaultButton; }
    JLayeredPane getLayeredPaneImpl() { return layeredPane; }
    public Container getContentPane() { return null; }
}
`,
  "JLayeredPane.java": `package swingx;
public class JLayeredPane extends JComponent {
    public static final Integer DEFAULT_LAYER = 0, PALETTE_LAYER = 100, MODAL_LAYER = 200,
        POPUP_LAYER = 300, DRAG_LAYER = 400;
    protected String uiKind() { return "panel"; }
    public void setLayer(Component c, int layer) {}
    public int getLayer(Component c) { return 0; }
}
`,
  "JDialog.java": `package swingx;
public class JDialog extends Window implements WindowConstants {
    private int defaultCloseOperation = HIDE_ON_CLOSE;
    private Container contentPane;
    private boolean modal;
    private String title = "";
    public JDialog() { init(); }
    public JDialog(Frame owner) { init(); }
    public JDialog(Frame owner, String title) { this.title = title; UiBridge.prop(getUiId(), "title", title); init(); }
    public JDialog(Frame owner, boolean modal) { this.modal = modal; init(); }
    public JDialog(Frame owner, String title, boolean modal) { this.modal = modal; this.title = title; UiBridge.prop(getUiId(), "title", title); init(); }
    private void init() {
        contentPane = new JPanel();
        contentPane.setLayout(new BorderLayout());
        super.addImpl(contentPane, null, -1);
    }
    protected String uiKind() { return "frame"; }
    public Container getContentPane() { return contentPane; }
    protected void addImpl(Component comp, Object constraints, int index) {
        if (index >= 0) contentPane.add(comp, index);
        else if (constraints != null) contentPane.add(comp, constraints);
        else contentPane.add(comp);
    }
    public void remove(Component comp) { contentPane.remove(comp); }
    public void setLayout(LayoutManager l) { contentPane.setLayout(l); }
    public void setTitle(String t) { title = t; UiBridge.prop(getUiId(), "title", t); }
    public String getTitle() { return title; }
    public void setModal(boolean m) { modal = m; }
    public Insets getInsets() { return new Insets(25, 1, 1, 1); }
    public boolean isModal() { return modal; }
    public void setDefaultCloseOperation(int op) { defaultCloseOperation = op; }
    public int getDefaultCloseOperation() { return defaultCloseOperation; }
    protected void onClosing() {
        if (defaultCloseOperation == DISPOSE_ON_CLOSE) dispose();
        else if (defaultCloseOperation != DO_NOTHING_ON_CLOSE) setVisible(false);
    }
    public void doLayout() { Insets in = getInsets(); contentPane.setBounds(0, 0, getWidth() - in.left - in.right, getHeight() - in.top - in.bottom); }
}
`,
  "JOptionPane.java": `package swingx;
public class JOptionPane extends JComponent {
    public static final int DEFAULT_OPTION=-1, YES_NO_OPTION=0, YES_NO_CANCEL_OPTION=1, OK_CANCEL_OPTION=2;
    public static final int YES_OPTION=0, OK_OPTION=0, NO_OPTION=1, CANCEL_OPTION=2, CLOSED_OPTION=-1;
    public static final int ERROR_MESSAGE=0, INFORMATION_MESSAGE=1, WARNING_MESSAGE=2, QUESTION_MESSAGE=3, PLAIN_MESSAGE=-1;
    public static final Object OK_OPTION_OBJ = 0;
    private Object message;
    public JOptionPane() {}
    public JOptionPane(Object message) { this.message = message; }
    public static void showMessageDialog(Component parent, Object message) {
        UiBridge.dialog(parent, "message", message == null ? "" : String.valueOf(message), "", -1, INFORMATION_MESSAGE);
    }
    public static void showMessageDialog(Component parent, Object message, String title, int messageType) {
        UiBridge.dialog(parent, "message", message == null ? "" : String.valueOf(message), title, -1, messageType);
    }
    public static int showConfirmDialog(Component parent, Object message) {
        return UiBridge.dialog(parent, "confirm", message == null ? "" : String.valueOf(message), "", YES_NO_CANCEL_OPTION, QUESTION_MESSAGE);
    }
    public static int showConfirmDialog(Component parent, Object message, String title, int optionType) {
        return UiBridge.dialog(parent, "confirm", message == null ? "" : String.valueOf(message), title, optionType, QUESTION_MESSAGE);
    }
    public static int showConfirmDialog(Component parent, Object message, String title, int optionType, int messageType) {
        return UiBridge.dialog(parent, "confirm", message == null ? "" : String.valueOf(message), title, optionType, messageType);
    }
    public static String showInputDialog(Component parent, Object message) {
        return UiBridge.inputDialog(parent, "input", message == null ? "" : String.valueOf(message), "", QUESTION_MESSAGE, null, null);
    }
    public static String showInputDialog(Component parent, Object message, Object initialSelectionValue) {
        return UiBridge.inputDialog(parent, "input", message == null ? "" : String.valueOf(message), "", QUESTION_MESSAGE, null, initialSelectionValue == null ? null : String.valueOf(initialSelectionValue));
    }
    public static String showInputDialog(Component parent, Object message, String title, int messageType) {
        return UiBridge.inputDialog(parent, "input", message == null ? "" : String.valueOf(message), title, messageType, null, null);
    }
    public static Object showInputDialog(Component parent, Object message, String title, int messageType, Icon icon, Object[] selectionValues, Object initialSelectionValue) {
        String[] opts = null;
        if (selectionValues != null) { opts = new String[selectionValues.length]; for (int i = 0; i < opts.length; i++) opts[i] = String.valueOf(selectionValues[i]); }
        return UiBridge.inputDialog(parent, "input", message == null ? "" : String.valueOf(message), title, messageType, opts, initialSelectionValue == null ? null : String.valueOf(initialSelectionValue));
    }
    public static int showOptionDialog(Component parent, Object message, String title, int optionType, int messageType, Icon icon, Object[] options, Object initialValue) {
        String[] opts = null;
        if (options != null) { opts = new String[options.length]; for (int i = 0; i < opts.length; i++) opts[i] = String.valueOf(options[i]); }
        return UiBridge.optionDialog(parent, message == null ? "" : String.valueOf(message), title, optionType, messageType, opts, initialValue == null ? null : String.valueOf(initialValue));
    }
    public void setMessage(Object m) { message = m; }
    public Object getMessage() { return message; }
}
`,
  "Box.java": `package swingx;
public class Box extends JComponent {
    public Box(int axis) {
        super();
        setLayout(new BoxLayout(this, axis));
    }
    public static Box createHorizontalBox() { return new Box(BoxLayout.X_AXIS); }
    public static Box createVerticalBox() { return new Box(BoxLayout.Y_AXIS); }
    public static Component createHorizontalGlue() { return new Filler(new Dimension(0, 0), new Dimension(0, 0), new Dimension(Short.MAX_VALUE, 0)); }
    public static Component createVerticalGlue() { return new Filler(new Dimension(0, 0), new Dimension(0, 0), new Dimension(0, Short.MAX_VALUE)); }
    public static Component createGlue() { return new Filler(new Dimension(0, 0), new Dimension(0, 0), new Dimension(Short.MAX_VALUE, Short.MAX_VALUE)); }
    public static Component createRigidArea(Dimension d) { return new Filler(d, d, d); }
    public static Component createHorizontalStrut(int w) { Dimension d = new Dimension(w, 0); return new Filler(d, d, new Dimension(w, Short.MAX_VALUE)); }
    public static Component createVerticalStrut(int h) { Dimension d = new Dimension(0, h); return new Filler(d, d, new Dimension(Short.MAX_VALUE, h)); }
    public static class Filler extends Component {
        private final Dimension min, pref, max;
        public Filler(Dimension min, Dimension pref, Dimension max) { this.min = min; this.pref = pref; this.max = max; }
        protected String uiKind() { return "filler"; }
        protected Dimension minimumSizeImpl() { return new Dimension(min); }
        protected Dimension preferredSizeImpl() { return new Dimension(pref); }
        protected Dimension maximumSizeImpl() { return new Dimension(max); }
        public void changeShape(Dimension min, Dimension pref, Dimension max) {}
    }
    protected String uiKind() { return "box"; }
}
`,
  "SizeRequirements.java": `package swingx;
public class SizeRequirements {
    public int minimum, preferred, maximum;
    public float alignment;
    public SizeRequirements() { alignment = 0.5f; }
    public SizeRequirements(int min, int pref, int max, float a) {
        minimum = min; preferred = pref; maximum = max;
        alignment = a > 1.0f ? 1.0f : a < 0.0f ? 0.0f : a;
    }
    public String toString() { return "[" + minimum + "," + preferred + "," + maximum + "]@" + alignment; }
    public static SizeRequirements getTiledSizeRequirements(SizeRequirements[] children) {
        SizeRequirements total = new SizeRequirements();
        for (SizeRequirements req : children) {
            total.minimum = (int) Math.min((long) total.minimum + req.minimum, Integer.MAX_VALUE);
            total.preferred = (int) Math.min((long) total.preferred + req.preferred, Integer.MAX_VALUE);
            total.maximum = (int) Math.min((long) total.maximum + req.maximum, Integer.MAX_VALUE);
        }
        return total;
    }
    public static SizeRequirements getAlignedSizeRequirements(SizeRequirements[] children) {
        SizeRequirements totalAscent = new SizeRequirements();
        SizeRequirements totalDescent = new SizeRequirements();
        for (SizeRequirements req : children) {
            int ascent = (int) (req.alignment * req.minimum);
            int descent = req.minimum - ascent;
            totalAscent.minimum = Math.max(ascent, totalAscent.minimum);
            totalDescent.minimum = Math.max(descent, totalDescent.minimum);
            ascent = (int) (req.alignment * req.preferred);
            descent = req.preferred - ascent;
            totalAscent.preferred = Math.max(ascent, totalAscent.preferred);
            totalDescent.preferred = Math.max(descent, totalDescent.preferred);
            ascent = (int) (req.alignment * req.maximum);
            descent = req.maximum - ascent;
            totalAscent.maximum = Math.max(ascent, totalAscent.maximum);
            totalDescent.maximum = Math.max(descent, totalDescent.maximum);
        }
        int min = (int) Math.min((long) totalAscent.minimum + (long) totalDescent.minimum, Integer.MAX_VALUE);
        int pref = (int) Math.min((long) totalAscent.preferred + (long) totalDescent.preferred, Integer.MAX_VALUE);
        int max = (int) Math.min((long) totalAscent.maximum + (long) totalDescent.maximum, Integer.MAX_VALUE);
        float alignment = 0.0f;
        if (min > 0) {
            alignment = (float) totalAscent.minimum / min;
            alignment = alignment > 1.0f ? 1.0f : alignment < 0.0f ? 0.0f : alignment;
        }
        return new SizeRequirements(min, pref, max, alignment);
    }
    public static void calculateTiledPositions(int allocated, SizeRequirements total, SizeRequirements[] children, int[] offsets, int[] spans) {
        calculateTiledPositions(allocated, total, children, offsets, spans, true);
    }
    public static void calculateTiledPositions(int allocated, SizeRequirements total, SizeRequirements[] children, int[] offsets, int[] spans, boolean forward) {
        long min = 0, pref = 0, max = 0;
        for (SizeRequirements c : children) { min += c.minimum; pref += c.preferred; max += c.maximum; }
        if (allocated >= pref) expandedTile(allocated, min, pref, max, children, offsets, spans, forward);
        else compressedTile(allocated, min, pref, max, children, offsets, spans, forward);
    }
    private static void compressedTile(int allocated, long min, long pref, long max, SizeRequirements[] request, int[] offsets, int[] spans, boolean forward) {
        float totalPlay = Math.min(pref - allocated, pref - min);
        float factor = (pref - min == 0) ? 0.0f : totalPlay / (pref - min);
        int totalOffset;
        if (forward) {
            totalOffset = 0;
            for (int i = 0; i < spans.length; i++) {
                offsets[i] = totalOffset;
                SizeRequirements req = request[i];
                float play = factor * (req.preferred - req.minimum);
                spans[i] = (int) (req.preferred - play);
                totalOffset = (int) Math.min((long) totalOffset + spans[i], Integer.MAX_VALUE);
            }
        } else {
            totalOffset = allocated;
            for (int i = 0; i < spans.length; i++) {
                SizeRequirements req = request[i];
                float play = factor * (req.preferred - req.minimum);
                spans[i] = (int) (req.preferred - play);
                offsets[i] = totalOffset - spans[i];
                totalOffset = (int) Math.max((long) totalOffset - spans[i], 0);
            }
        }
    }
    private static void expandedTile(int allocated, long min, long pref, long max, SizeRequirements[] request, int[] offsets, int[] spans, boolean forward) {
        float totalPlay = Math.min(allocated - pref, max - pref);
        float factor = (max - pref == 0) ? 0.0f : totalPlay / (max - pref);
        int totalOffset;
        if (forward) {
            totalOffset = 0;
            for (int i = 0; i < spans.length; i++) {
                offsets[i] = totalOffset;
                SizeRequirements req = request[i];
                int play = (int) (factor * (req.maximum - req.preferred));
                spans[i] = (int) Math.min((long) req.preferred + play, Integer.MAX_VALUE);
                totalOffset = (int) Math.min((long) totalOffset + spans[i], Integer.MAX_VALUE);
            }
        } else {
            totalOffset = allocated;
            for (int i = 0; i < spans.length; i++) {
                SizeRequirements req = request[i];
                int play = (int) (factor * (req.maximum - req.preferred));
                spans[i] = (int) Math.min((long) req.preferred + play, Integer.MAX_VALUE);
                offsets[i] = totalOffset - spans[i];
                totalOffset = (int) Math.max((long) totalOffset - spans[i], 0);
            }
        }
    }
    public static void calculateAlignedPositions(int allocated, SizeRequirements total, SizeRequirements[] children, int[] offsets, int[] spans) {
        calculateAlignedPositions(allocated, total, children, offsets, spans, true);
    }
    public static void calculateAlignedPositions(int allocated, SizeRequirements total, SizeRequirements[] children, int[] offsets, int[] spans, boolean normal) {
        float totalAlignment = normal ? total.alignment : 1.0f - total.alignment;
        int totalAscent = (int) (allocated * totalAlignment);
        int totalDescent = allocated - totalAscent;
        for (int i = 0; i < children.length; i++) {
            SizeRequirements req = children[i];
            float alignment = normal ? req.alignment : 1.0f - req.alignment;
            int maxAscent = (int) (req.maximum * alignment);
            int maxDescent = req.maximum - maxAscent;
            int ascent = Math.min(totalAscent, maxAscent);
            int descent = Math.min(totalDescent, maxDescent);
            offsets[i] = totalAscent - ascent;
            spans[i] = (int) Math.min((long) ascent + descent, Integer.MAX_VALUE);
        }
    }
    public static int[] adjustSizes(int delta, SizeRequirements[] children) { return new int[0]; }
}
`,
  "BoxLayout.java": `package swingx;
public class BoxLayout implements LayoutManager2 {
    public static final int X_AXIS=0, Y_AXIS=1, LINE_AXIS=2, PAGE_AXIS=3;
    private int axis;
    private Container target;
    private transient SizeRequirements[] xChildren, yChildren;
    private transient SizeRequirements xTotal, yTotal;
    public BoxLayout(Container target, int axis) {
        if (axis != X_AXIS && axis != Y_AXIS && axis != LINE_AXIS && axis != PAGE_AXIS) throw new AWTError("Invalid axis");
        this.axis = axis;
        this.target = target;
    }
    public final Container getTarget() { return target; }
    public final int getAxis() { return axis; }
    public synchronized void invalidateLayout(Container target) {
        checkContainer(target);
        xChildren = null; yChildren = null;
    }
    public void addLayoutComponent(String name, Component comp) { invalidateLayout(target); }
    public void removeLayoutComponent(Component comp) { invalidateLayout(target); }
    public void addLayoutComponent(Component comp, Object constraints) { invalidateLayout(target); }
    public Dimension preferredLayoutSize(Container target) {
        Dimension size;
        synchronized (this) { checkContainer(target); checkRequests(); size = new Dimension(xTotal.preferred, yTotal.preferred); }
        Insets insets = target.getInsets();
        size.width = (int) Math.min((long) size.width + insets.left + insets.right, Integer.MAX_VALUE);
        size.height = (int) Math.min((long) size.height + insets.top + insets.bottom, Integer.MAX_VALUE);
        return size;
    }
    public Dimension minimumLayoutSize(Container target) {
        Dimension size;
        synchronized (this) { checkContainer(target); checkRequests(); size = new Dimension(xTotal.minimum, yTotal.minimum); }
        Insets insets = target.getInsets();
        size.width = (int) Math.min((long) size.width + insets.left + insets.right, Integer.MAX_VALUE);
        size.height = (int) Math.min((long) size.height + insets.top + insets.bottom, Integer.MAX_VALUE);
        return size;
    }
    public Dimension maximumLayoutSize(Container target) {
        Dimension size;
        synchronized (this) { checkContainer(target); checkRequests(); size = new Dimension(xTotal.maximum, yTotal.maximum); }
        Insets insets = target.getInsets();
        size.width = (int) Math.min((long) size.width + insets.left + insets.right, Integer.MAX_VALUE);
        size.height = (int) Math.min((long) size.height + insets.top + insets.bottom, Integer.MAX_VALUE);
        return size;
    }
    public synchronized float getLayoutAlignmentX(Container target) { checkContainer(target); checkRequests(); return xTotal.alignment; }
    public synchronized float getLayoutAlignmentY(Container target) { checkContainer(target); checkRequests(); return yTotal.alignment; }
    public void layoutContainer(Container target) {
        checkContainer(target);
        int nChildren = target.getComponentCount();
        int[] xOffsets = new int[nChildren], xSpans = new int[nChildren], yOffsets = new int[nChildren], ySpans = new int[nChildren];
        Dimension alloc = target.getSize();
        Insets in = target.getInsets();
        alloc.width -= in.left + in.right;
        alloc.height -= in.top + in.bottom;
        int absoluteAxis = resolveAxis();
        synchronized (this) {
            checkRequests();
            if (absoluteAxis == X_AXIS) {
                SizeRequirements.calculateTiledPositions(alloc.width, xTotal, xChildren, xOffsets, xSpans, true);
                SizeRequirements.calculateAlignedPositions(alloc.height, yTotal, yChildren, yOffsets, ySpans);
            } else {
                SizeRequirements.calculateAlignedPositions(alloc.width, xTotal, xChildren, xOffsets, xSpans, true);
                SizeRequirements.calculateTiledPositions(alloc.height, yTotal, yChildren, yOffsets, ySpans);
            }
        }
        for (int i = 0; i < nChildren; i++) {
            Component c = target.getComponent(i);
            c.setBounds((int) Math.min((long) in.left + xOffsets[i], Integer.MAX_VALUE),
                        (int) Math.min((long) in.top + yOffsets[i], Integer.MAX_VALUE),
                        xSpans[i], ySpans[i]);
        }
    }
    void checkContainer(Container target) {
        if (this.target != target) throw new AWTError("BoxLayout can't be shared");
    }
    void checkRequests() {
        if (xChildren == null || yChildren == null) {
            int n = target.getComponentCount();
            xChildren = new SizeRequirements[n];
            yChildren = new SizeRequirements[n];
            for (int i = 0; i < n; i++) {
                Component c = target.getComponent(i);
                if (!c.isVisible()) {
                    xChildren[i] = new SizeRequirements(0, 0, 0, c.getAlignmentX());
                    yChildren[i] = new SizeRequirements(0, 0, 0, c.getAlignmentY());
                    continue;
                }
                Dimension min = c.getMinimumSize(), typ = c.getPreferredSize(), max = c.getMaximumSize();
                xChildren[i] = new SizeRequirements(min.width, typ.width, max.width, c.getAlignmentX());
                yChildren[i] = new SizeRequirements(min.height, typ.height, max.height, c.getAlignmentY());
            }
            int absoluteAxis = resolveAxis();
            if (absoluteAxis == X_AXIS) {
                xTotal = SizeRequirements.getTiledSizeRequirements(xChildren);
                yTotal = SizeRequirements.getAlignedSizeRequirements(yChildren);
            } else {
                xTotal = SizeRequirements.getAlignedSizeRequirements(xChildren);
                yTotal = SizeRequirements.getTiledSizeRequirements(yChildren);
            }
        }
    }
    private int resolveAxis() {
        if (axis == LINE_AXIS) return X_AXIS;
        if (axis == PAGE_AXIS) return Y_AXIS;
        return axis;
    }
}
`,
  "BorderFactory.java": `package swingx;
public class BorderFactory {
    public static Border createLineBorder(Color color) { return new LineBorder(color); }
    public static Border createLineBorder(Color color, int thickness) { return new LineBorder(color, thickness); }
    public static Border createLineBorder(Color color, int thickness, boolean rounded) { return new LineBorder(color, thickness, rounded); }
    public static Border createRaisedBevelBorder() { return new BevelBorder(BevelBorder.RAISED); }
    public static Border createLoweredBevelBorder() { return new BevelBorder(BevelBorder.LOWERED); }
    public static Border createBevelBorder(int type) { return new BevelBorder(type); }
    public static Border createEtchedBorder() { return new EtchedBorder(); }
    public static Border createEtchedBorder(int type) { return new EtchedBorder(type); }
    public static Border createRaisedSoftBevelBorder() { return new BevelBorder(BevelBorder.RAISED); }
    public static Border createLoweredSoftBevelBorder() { return new BevelBorder(BevelBorder.LOWERED); }
    public static Border createEmptyBorder() { return new EmptyBorder(0, 0, 0, 0); }
    public static Border createEmptyBorder(int top, int left, int bottom, int right) { return new EmptyBorder(top, left, bottom, right); }
    public static Border createMatteBorder(int top, int left, int bottom, int right, Color color) { return new MatteBorder(top, left, bottom, right, color); }
    public static Border createMatteBorder(int top, int left, int bottom, int right, Icon icon) { return new MatteBorder(top, left, bottom, right, null); }
    public static Border createTitledBorder(String title) { return new TitledBorder(title); }
    public static Border createTitledBorder(Border border) { return new TitledBorder(border); }
    public static Border createTitledBorder(Border border, String title) { return new TitledBorder(border, title); }
    public static Border createTitledBorder(Border border, String title, int justification, int position) { return new TitledBorder(border, title, justification, position, null, null); }
    public static Border createTitledBorder(Border border, String title, int justification, int position, Font font) { return new TitledBorder(border, title, justification, position, font, null); }
    public static Border createTitledBorder(Border border, String title, int justification, int position, Font font, Color color) { return new TitledBorder(border, title, justification, position, font, color); }
    public static Border createCompoundBorder() { return new CompoundBorder(); }
    public static Border createCompoundBorder(Border outside, Border inside) { return new CompoundBorder(outside, inside); }
    public static CompoundBorder createCompoundBorder(Border o, Border i, boolean b) { return new CompoundBorder(o, i); }
    public static Border createDashedBorder(Color color) { return new LineBorder(color); }
    public static Border createStrokeBorder(BasicStroke stroke) { return new LineBorder(Color.GRAY); }
    static String describe(Border b) { return b == null ? "" : b.describe(); }
}
`,
  "BasicStroke.java": `package swingx;
public class BasicStroke {
    public static final int CAP_BUTT=0, CAP_ROUND=1, CAP_SQUARE=2, JOIN_MITER=0, JOIN_ROUND=1, JOIN_BEVEL=2;
    private final float width;
    public BasicStroke(float width) { this.width = width; }
    public float getLineWidth() { return width; }
}
`,
  "Border.java": `package swingx;
public interface Border {
    void paintBorder(Component c, Graphics g, int x, int y, int width, int height);
    Insets getBorderInsets(Component c);
    boolean isBorderOpaque();
    String describe();
}
`,
  "AbstractBorder.java": `package swingx;
public abstract class AbstractBorder implements Border {
    public void paintBorder(Component c, Graphics g, int x, int y, int width, int height) {}
    public Insets getBorderInsets(Component c) { return new Insets(0, 0, 0, 0); }
    public Insets getBorderInsets(Component c, Insets insets) {
        Insets i = getBorderInsets(c);
        insets.top = i.top; insets.left = i.left; insets.bottom = i.bottom; insets.right = i.right;
        return insets;
    }
    public boolean isBorderOpaque() { return false; }
    public Rectangle getInteriorRectangle(Component c, int x, int y, int width, int height) {
        Insets i = getBorderInsets(c);
        return new Rectangle(x + i.left, y + i.top, width - i.left - i.right, height - i.top - i.bottom);
    }
    public String describe() { return "empty|0|0|0|0"; }
}
`,
  "EmptyBorder.java": `package swingx;
public class EmptyBorder extends AbstractBorder {
    protected int top, left, bottom, right;
    public EmptyBorder(int top, int left, int bottom, int right) { this.top=top; this.left=left; this.bottom=bottom; this.right=right; }
    public EmptyBorder(Insets insets) { this(insets.top, insets.left, insets.bottom, insets.right); }
    public Insets getBorderInsets(Component c) { return new Insets(top, left, bottom, right); }
    public Insets getBorderInsets() { return new Insets(top, left, bottom, right); }
    public String describe() { return "empty|" + top + "|" + left + "|" + bottom + "|" + right; }
}
`,
  "LineBorder.java": `package swingx;
public class LineBorder extends AbstractBorder {
    protected int thickness;
    protected Color lineColor;
    protected boolean roundedCorners;
    public LineBorder(Color color) { this(color, 1, false); }
    public LineBorder(Color color, int thickness) { this(color, thickness, false); }
    public LineBorder(Color color, int thickness, boolean rounded) { lineColor = color == null ? Color.BLACK : color; this.thickness = thickness; roundedCorners = rounded; }
    public Insets getBorderInsets(Component c) { return new Insets(thickness + 1, thickness + 1, thickness + 1, thickness + 1); }
    public Color getLineColor() { return lineColor; }
    public int getThickness() { return thickness; }
    public boolean getRoundedCorners() { return roundedCorners; }
    public boolean isBorderOpaque() { return !roundedCorners; }
    public String describe() { return "line|" + lineColor.toCss() + "|" + thickness + "|" + (roundedCorners ? "1" : "0"); }
}
`,
  "MatteBorder.java": `package swingx;
public class MatteBorder extends EmptyBorder {
    protected Color color;
    public MatteBorder(int top, int left, int bottom, int right, Color color) { super(top, left, bottom, right); this.color = color == null ? Color.GRAY : color; }
    public MatteBorder(Insets insets, Color color) { super(insets); this.color = color; }
    public Color getMatteColor() { return color; }
    public String describe() { return "matte|" + top + "|" + left + "|" + bottom + "|" + right + "|" + color.toCss(); }
}
`,
  "EtchedBorder.java": `package swingx;
public class EtchedBorder extends AbstractBorder {
    public static final int RAISED=0, LOWERED=1;
    protected int etchType = EtchedBorder.LOWERED;
    public EtchedBorder() {}
    public EtchedBorder(int etchType) { this.etchType = etchType; }
    public int getEtchType() { return etchType; }
    public Insets getBorderInsets(Component c) { return new Insets(2, 2, 2, 2); }
    public boolean isBorderOpaque() { return true; }
    public String describe() { return "etched|" + etchType; }
}
`,
  "BevelBorder.java": `package swingx;
public class BevelBorder extends AbstractBorder {
    public static final int RAISED=0, LOWERED=1;
    protected int bevelType;
    public BevelBorder(int bevelType) { this.bevelType = bevelType; }
    public int getBevelType() { return bevelType; }
    public Insets getBorderInsets(Component c) { return new Insets(2, 2, 2, 2); }
    public String describe() { return "bevel|" + bevelType; }
}
`,
  "SoftBevelBorder.java": `package swingx;
public class SoftBevelBorder extends BevelBorder {
    public SoftBevelBorder(int bevelType) { super(bevelType); }
    public Insets getBorderInsets(Component c) { return new Insets(3, 3, 3, 3); }
}
`,
  "TitledBorder.java": `package swingx;
public class TitledBorder extends AbstractBorder {
    public static final int DEFAULT_POSITION=0, ABOVE_TOP=1, TOP=2, BELOW_TOP=3, BOTTOM=4, BELOW_BOTTOM=5,
        ABOVE_BOTTOM=6, BELOW_TOP_2=3;
    public static final int DEFAULT_JUSTIFICATION=0, LEFT_JUSTIFICATION=1, CENTER_JUSTIFICATION=2,
        RIGHT_JUSTIFICATION=3, LEADING_JUSTIFICATION=4, TRAILING_JUSTIFICATION=5;
    protected String title = "";
    protected Border border;
    protected int titlePosition = TOP, titleJustification = LEADING_JUSTIFICATION;
    protected Font titleFont;
    protected Color titleColor;
    public TitledBorder(String title) { this.title = title == null ? "" : title; border = new EtchedBorder(); }
    public TitledBorder(Border border) { this.border = border; }
    public TitledBorder(Border border, String title) { this.border = border; this.title = title == null ? "" : title; }
    public TitledBorder(Border border, String title, int justification, int position) { this(border, title); titleJustification = justification; titlePosition = position; }
    public TitledBorder(Border border, String title, int justification, int position, Font font) { this(border, title, justification, position); titleFont = font; }
    public TitledBorder(Border border, String title, int justification, int position, Font font, Color color) { this(border, title, justification, position); titleFont = font; titleColor = color; }
    public Insets getBorderInsets(Component c) {
        Insets inner = border != null ? border.getBorderInsets(c) : new Insets(0, 0, 0, 0);
        int titleSpace = title.isEmpty() ? 0 : 16;
        return new Insets(inner.top + titleSpace, inner.left + 3, inner.bottom + 3, inner.right + 3);
    }
    public String getTitle() { return title; }
    public void setTitle(String t) { title = t == null ? "" : t; }
    public Border getBorder() { return border; }
    public void setBorder(Border b) { border = b; }
    public int getTitlePosition() { return titlePosition; }
    public void setTitlePosition(int p) { titlePosition = p; }
    public int getTitleJustification() { return titleJustification; }
    public void setTitleJustification(int j) { titleJustification = j; }
    public Font getTitleFont() { return titleFont; }
    public void setTitleFont(Font f) { titleFont = f; }
    public Color getTitleColor() { return titleColor; }
    public void setTitleColor(Color c) { titleColor = c; }
    public String describe() { return "titled|" + UiBridge.esc(title) + (titleColor != null ? "|" + titleColor.toCss() : ""); }
}
`,
  "CompoundBorder.java": `package swingx;
public class CompoundBorder extends AbstractBorder {
    protected Border outsideBorder, insideBorder;
    public CompoundBorder() {}
    public CompoundBorder(Border outside, Border inside) { outsideBorder = outside; insideBorder = inside; }
    public Insets getBorderInsets(Component c) {
        Insets a = outsideBorder != null ? outsideBorder.getBorderInsets(c) : new Insets(0, 0, 0, 0);
        Insets b = insideBorder != null ? insideBorder.getBorderInsets(c) : new Insets(0, 0, 0, 0);
        return new Insets(a.top + b.top, a.left + b.left, a.bottom + b.bottom, a.right + b.right);
    }
    public boolean isBorderOpaque() { return (outsideBorder == null || outsideBorder.isBorderOpaque()) && (insideBorder == null || insideBorder.isBorderOpaque()); }
    public Border getOutsideBorder() { return outsideBorder; }
    public Border getInsideBorder() { return insideBorder; }
    public String describe() {
        String o = outsideBorder != null ? outsideBorder.describe() : "empty|0|0|0|0";
        String i = insideBorder != null ? insideBorder.describe() : "empty|0|0|0|0";
        return "compound|" + o + "|" + i;
    }
}
`,
  "MutableComboBoxModel.java": `package swingx;
public interface MutableComboBoxModel<E> extends ComboBoxModel<E> {
    void addElement(E item);
    void removeElement(Object obj);
    void insertElementAt(E item, int index);
    void removeElementAt(int index);
}
`,
  // SwingFormat/SwingPrint — własna implementacja String.format/printf
  // (TeaVM classlib nie ma java.util.Formatter). Kod ucznia jest przepisywany
  // w rewriteSwingSource: String.format( → SwingFormat.format(, printf → SwingPrint.
  "SwingFormat.java": `package swingx;
public final class SwingFormat {
    private SwingFormat() {}
    public static String format(String fmt, Object... args) {
        StringBuilder out = new StringBuilder();
        int ai = 0, n = fmt.length();
        for (int i = 0; i < n; i++) {
            char c = fmt.charAt(i);
            if (c != '%') { out.append(c); continue; }
            if (i + 1 >= n) { out.append('%'); break; }
            int j = i + 1;
            int arg = -1, k = j;
            while (k < n && Character.isDigit(fmt.charAt(k))) k++;
            if (k < n && k > j && fmt.charAt(k) == '$') { arg = Integer.parseInt(fmt.substring(j, k)) - 1; j = k + 1; }
            StringBuilder fl = new StringBuilder();
            while (j < n && "-+ 0(#,".indexOf(fmt.charAt(j)) >= 0) fl.append(fmt.charAt(j++));
            int ws = j;
            while (j < n && Character.isDigit(fmt.charAt(j))) j++;
            int width = j > ws ? Integer.parseInt(fmt.substring(ws, j)) : -1;
            int prec = -1;
            if (j < n && fmt.charAt(j) == '.') { int ps = ++j; while (j < n && Character.isDigit(fmt.charAt(j))) j++; prec = Integer.parseInt(fmt.substring(ps, j)); }
            if (j >= n) { out.append(fmt.substring(i)); break; }
            char conv = fmt.charAt(j);
            i = j;
            if (conv == '%') { out.append('%'); continue; }
            if (conv == 'n') { out.append('\\n'); continue; }
            Object a = arg >= 0 ? (arg < args.length ? args[arg] : null) : (ai < args.length ? args[ai] : null);
            if (arg < 0) ai++;
            String s = convert(conv, a, prec);
            if (conv == 'S' || conv == 'B' || conv == 'X' || conv == 'C' || conv == 'E' || conv == 'G') s = s.toUpperCase();
            out.append(pad(s, width, fl.toString(), isNumericConv(conv)));
        }
        return out.toString();
    }
    private static boolean isNumericConv(char c) { return "doxXfFeEgGaA".indexOf(c) >= 0; }
    private static String convert(char conv, Object a, int prec) {
        switch (Character.toLowerCase(conv)) {
            case 'd': return a == null ? "null" : Long.toString(((Number) a).longValue());
            case 'x': return a == null ? "null" : Long.toHexString(((Number) a).longValue());
            case 'o': return a == null ? "null" : Long.toOctalString(((Number) a).longValue());
            case 'f': return fixed(a == null ? 0.0 : ((Number) a).doubleValue(), prec < 0 ? 6 : prec);
            case 'e': return sci(a == null ? 0.0 : ((Number) a).doubleValue(), prec < 0 ? 6 : prec);
            case 'g': return general(a == null ? 0.0 : ((Number) a).doubleValue(), prec < 0 ? 6 : prec);
            case 'a': return a == null ? "null" : Double.toHexString(((Number) a).doubleValue());
            case 'c': return a instanceof Character ? a.toString() : a == null ? "null" : String.valueOf((char) ((Number) a).intValue());
            case 'b': return String.valueOf(a != null && (!(a instanceof Boolean) || ((Boolean) a).booleanValue()));
            case 'h': return a == null ? "null" : Integer.toHexString(a.hashCode());
            default: {
                String s = String.valueOf(a);
                if (prec >= 0 && s.length() > prec) s = s.substring(0, prec);
                return s;
            }
        }
    }
    private static String pad(String s, int width, String flags, boolean numeric) {
        if (width < 0 || s.length() >= width) return s;
        boolean left = flags.indexOf('-') >= 0;
        char pc = !left && numeric && flags.indexOf('0') >= 0 ? '0' : ' ';
        StringBuilder f = new StringBuilder();
        for (int i = s.length(); i < width; i++) f.append(pc);
        if (left) return s + f;
        if (pc == '0' && s.startsWith("-")) return "-" + f + s.substring(1);
        return f + s;
    }
    private static String fixed(double v, int prec) {
        if (v != v) return "NaN";
        if (v == Double.POSITIVE_INFINITY) return "Infinity";
        if (v == Double.NEGATIVE_INFINITY) return "-Infinity";
        boolean neg = v < 0;
        double a = neg ? -v : v;
        long scaled = (long) Math.round(a * Math.pow(10, prec));
        String digits = Long.toString(scaled);
        while (digits.length() <= prec) digits = "0" + digits;
        String s = (neg ? "-" : "") + (prec > 0 ? digits.substring(0, digits.length() - prec) + "." + digits.substring(digits.length() - prec) : digits);
        return s;
    }
    private static String sci(double v, int prec) {
        if (v != v) return "NaN";
        if (v == 0.0) return "0." + zeros(prec) + "e+00";
        int exp = (int) Math.floor(Math.log(Math.abs(v)) / Math.log(10));
        String m = fixed(Math.abs(v) / Math.pow(10, exp), prec);
        if (m.startsWith("10")) { exp++; m = fixed(Math.abs(v) / Math.pow(10, exp), prec); }
        return (v < 0 ? "-" : "") + m + (exp < 0 ? "e-" : "e+") + (Math.abs(exp) < 10 ? "0" : "") + Math.abs(exp);
    }
    private static String general(double v, int prec) {
        int exp = v == 0 ? 0 : (int) Math.floor(Math.log(Math.abs(v)) / Math.log(10));
        String s = (exp < -4 || exp >= prec) ? sci(v, prec - 1) : fixed(v, Math.max(0, prec - 1 - exp));
        while (s.indexOf('.') >= 0 && s.endsWith("0")) s = s.substring(0, s.length() - 1);
        if (s.endsWith(".")) s = s.substring(0, s.length() - 1);
        return s;
    }
    private static String zeros(int n) { StringBuilder s = new StringBuilder(); for (int i = 0; i < n; i++) s.append('0'); return s.toString(); }
    // Ręczny parseDouble/parseFloat — TeaVM classlib ma wadliwy
    // Double.parseDouble na liczbach z kropką (NPE), więc kod ucznia jest
    // przepisywany na te metody przez rewriteSwingSource.
    public static double parseDouble(String s) {
        if (s == null) throw new NumberFormatException("null");
        s = s.trim();
        if ("NaN".equals(s)) return Double.NaN;
        if ("Infinity".equals(s) || "+Infinity".equals(s)) return Double.POSITIVE_INFINITY;
        if ("-Infinity".equals(s)) return Double.NEGATIVE_INFINITY;
        int i = 0;
        boolean neg = false;
        if (i < s.length() && (s.charAt(i) == '-' || s.charAt(i) == '+')) { neg = s.charAt(i) == '-'; i++; }
        double v = 0;
        int frac = 0;
        int dot = -1;
        int exp = 0;
        int expSign = 1;
        boolean digits = false;
        for (; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= '0' && c <= '9') { digits = true; v = v * 10 + (c - '0'); if (dot >= 0) frac++; }
            else if (c == '.' && dot < 0) dot = i;
            else if (c == 'e' || c == 'E') {
                i++;
                if (i < s.length() && (s.charAt(i) == '-' || s.charAt(i) == '+')) { if (s.charAt(i) == '-') expSign = -1; i++; }
                int start = i;
                while (i < s.length() && Character.isDigit(s.charAt(i))) { exp = exp * 10 + (s.charAt(i) - '0'); i++; }
                if (start == i) throw new NumberFormatException(s);
                break;
            }
            else if (c == 'd' || c == 'D' || c == 'f' || c == 'F') { i++; break; }
            else throw new NumberFormatException(s);
        }
        if (!digits) throw new NumberFormatException(s);
        if (frac > 0) v /= Math.pow(10, frac);
        if (exp != 0) v *= Math.pow(10, expSign * exp);
        return neg ? -v : v;
    }
    public static float parseFloat(String s) { return (float) parseDouble(s); }
}
`,
  "SwingPrint.java": `package swingx;
public final class SwingPrint {
    private SwingPrint() {}
    public static void printf(String fmt, Object... args) { System.out.print(SwingFormat.format(fmt, args)); }
    public static void format(String fmt, Object... args) { System.out.print(SwingFormat.format(fmt, args)); }
    public static void errf(String fmt, Object... args) { System.err.print(SwingFormat.format(fmt, args)); }
}
`,
  "LookAndFeel.java": `package swingx;
public abstract class LookAndFeel {
    public String getName() { return "LookAndFeel"; }
}
`,
  "UIManager.java": `package swingx;
public final class UIManager {
    private static String lafName = "swingx DOM";
    private static LookAndFeel laf;
    private UIManager() {}
    public static void setLookAndFeel(String name) { lafName = name == null ? "" : name; }
    public static void setLookAndFeel(LookAndFeel l) { laf = l; if (l != null) lafName = l.getName(); }
    public static LookAndFeel getLookAndFeel() { return laf; }
    public static String getSystemLookAndFeelClassName() { return "swingx.DomLookAndFeel"; }
    public static String getCrossPlatformLookAndFeelClassName() { return "swingx.DomLookAndFeel"; }
    public static Object get(Object key) { return null; }
    public static Object put(Object key, Object value) { return null; }
}
`,
};

export const swingRuntimeFiles = { ...swingAwtRuntimeFiles, ...swingJavaxRuntimeFiles };
