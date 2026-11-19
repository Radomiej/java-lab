import javax.swing.*;
import java.awt.*;

// Pomiary referencyjne JDK (JBR): insets okna, preferred sizes kontrolek,
// metryki fontow — do strojenia implementacji swingx.* w java-lab.
public class SwingMetrics {
    public static void main(String[] args) throws Exception {
        JFrame frame = new JFrame("M");
        frame.setSize(500, 320);
        frame.setVisible(true);
        Insets in = frame.getInsets();
        System.out.println("frame.insets top=" + in.top + " left=" + in.left + " bottom=" + in.bottom + " right=" + in.right
            + " content=" + frame.getContentPane().getWidth() + "x" + frame.getContentPane().getHeight());
        frame.dispose();

        Font defaultFont = new JLabel("x").getFont();
        FontMetrics fm = new JLabel("x").getFontMetrics(defaultFont);
        System.out.println("default font name=" + defaultFont.getName() + " family=" + defaultFont.getFamily()
            + " size=" + defaultFont.getSize() + " height=" + fm.getHeight() + " ascent=" + fm.getAscent());
        for (String s : new String[]{"x", "Oblicz", "Waga (kg):", "Wzrost (cm):", "BMI: -", "Imię:", "M1", "Rezerwuj zaznaczone", "Formularz zgłoszenia"})
            System.out.println("textWidth '" + s + "' = " + fm.stringWidth(s));
        System.out.println("charWidth 'm' = " + fm.charWidth('m') + " 'x' = " + fm.charWidth('x') + " avg(abc..z) = " + fm.stringWidth("abcdefghijklmnopqrstuvwxyz") / 26.0);

        Object[][] comps = {
            {"JButton", new JButton("Oblicz")}, {"JButton.long", new JButton("Rezerwuj zaznaczone")},
            {"JToggleButton", new JToggleButton("M1")}, {"JLabel", new JLabel("Waga (kg):")},
            {"JTextField.8", new JTextField(8)}, {"JTextField.0", new JTextField()},
            {"JTextArea", new JTextArea(4, 16)}, {"JCheckBox", new JCheckBox("Rabat 10%")},
            {"JRadioButton", new JRadioButton("°C → °F")}, {"JComboBox", new JComboBox<>(new String[]{"Mleko", "Chleb", "Masło"})},
            {"JSlider", new JSlider()}, {"JProgressBar", new JProgressBar()}, {"JSeparator", new JSeparator()},
            {"JList", new JList<>(new String[]{"a", "b", "c"})}, {"JPanel", new JPanel()},
        };
        for (Object[] row : comps) {
            Component c = (Component) row[1];
            Dimension p = c.getPreferredSize(), m = c.getMinimumSize(), x = c.getMaximumSize();
            System.out.println(String.format("%-14s pref=%dx%d min=%dx%d max=%sx%s", row[0],
                p.width, p.height, m.width, m.height, x.width > 30000 ? "MAX" : String.valueOf(x.width), x.height > 30000 ? "MAX" : String.valueOf(x.height)));
        }
        Insets bm = new JButton("x").getMargin(), ti = new JTextField().getMargin();
        System.out.println("JButton.margin=" + bm + " JTextField.margin=" + ti + " JButton.insets=" + new JButton("x").getInsets() + " JTextField.insets=" + new JTextField().getInsets());
        System.out.println("TitledBorder.insets=" + BorderFactory.createTitledBorder("Opcje").getBorderInsets(new JPanel())
            + " LineBorder.insets=" + BorderFactory.createLineBorder(Color.BLACK).getBorderInsets(new JPanel())
            + " BevelLOWERED.insets=" + BorderFactory.createLoweredBevelBorder().getBorderInsets(new JPanel()));
        System.exit(0);
    }
}
