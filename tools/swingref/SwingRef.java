import javax.swing.*;
import java.awt.*;

// Referencyjny dump bounds dla prawdziwego Swinga (JBR), do porownania
// z boundsDump() renderera DOM swingx.* w java-lab.
public class SwingRef {

    static void dump(Container c, String prefix) {
        for (Component k : c.getComponents()) {
            Rectangle r = k.getBounds();
            System.out.println(prefix + k.getClass().getSimpleName() + " " + r.x + " " + r.y + " " + r.width + " " + r.height);
            if (k instanceof Container) dump((Container) k, prefix + "  ");
        }
    }

    static JFrame borderLayout5() {
        JFrame frame = new JFrame("BorderLayout");
        frame.setSize(500, 320);
        frame.getContentPane().add(new JButton("NORTH"), BorderLayout.NORTH);
        frame.getContentPane().add(new JButton("SOUTH"), BorderLayout.SOUTH);
        frame.getContentPane().add(new JButton("WEST"), BorderLayout.WEST);
        frame.getContentPane().add(new JButton("EAST"), BorderLayout.EAST);
        JPanel center = new JPanel();
        center.setBackground(new Color(230, 235, 250));
        center.add(new JLabel("CENTER"));
        frame.getContentPane().add(center, BorderLayout.CENTER);
        return frame;
    }

    static JFrame vboxNested() {
        JFrame frame = new JFrame("VBox nesting");
        frame.setSize(420, 300);
        JPanel kolumna = new JPanel();
        kolumna.setLayout(new BoxLayout(kolumna, BoxLayout.Y_AXIS));
        kolumna.setBorder(BorderFactory.createEmptyBorder(12, 12, 12, 12));
        kolumna.add(new JLabel("Sekcja 1"));
        kolumna.add(Box.createVerticalStrut(8));
        kolumna.add(new JButton("Przycisk A"));
        kolumna.add(Box.createVerticalStrut(8));
        kolumna.add(new JButton("Przycisk B"));
        kolumna.add(Box.createVerticalGlue());
        JPanel wiersz = new JPanel();
        wiersz.setLayout(new BoxLayout(wiersz, BoxLayout.X_AXIS));
        wiersz.setBorder(BorderFactory.createTitledBorder("Opcje"));
        wiersz.add(new JCheckBox("Tak"));
        wiersz.add(new JCheckBox("Nie"));
        wiersz.add(Box.createHorizontalGlue());
        wiersz.add(new JButton("OK"));
        kolumna.add(wiersz);
        frame.add(kolumna, BorderLayout.CENTER);
        return frame;
    }

    static JFrame nullLayout() {
        JFrame frame = new JFrame("Pozycjonowanie absolutne");
        frame.setSize(400, 260);
        frame.setLayout(null);
        JLabel tytul = new JLabel("Formularz zgłoszenia");
        tytul.setBounds(20, 15, 200, 20);
        frame.add(tytul);
        JLabel imie = new JLabel("Imię:");
        imie.setBounds(20, 50, 60, 20);
        frame.add(imie);
        JTextField pole = new JTextField();
        pole.setBounds(90, 50, 160, 22);
        frame.add(pole);
        JButton wylij = new JButton("Wyślij");
        wylij.setBounds(90, 90, 100, 26);
        frame.add(wylij);
        return frame;
    }

    static JFrame bmi() {
        JFrame frame = new JFrame("Kalkulator BMI");
        frame.setSize(360, 240);
        JPanel form = new JPanel();
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));
        form.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        JPanel waga = new JPanel(new FlowLayout(FlowLayout.LEFT));
        waga.add(new JLabel("Waga (kg):"));
        waga.add(new JTextField(8));
        JPanel wzrost = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wzrost.add(new JLabel("Wzrost (cm):"));
        wzrost.add(new JTextField(8));
        JLabel wynik = new JLabel("BMI: -");
        JButton oblicz = new JButton("Oblicz");
        JPanel przycisk = new JPanel(new FlowLayout(FlowLayout.LEFT));
        przycisk.add(oblicz);
        form.add(waga);
        form.add(wzrost);
        form.add(przycisk);
        form.add(wynik);
        frame.add(form, BorderLayout.CENTER);
        return frame;
    }

    public static void main(String[] args) throws Exception {
        JFrame[] frames = { borderLayout5(), vboxNested(), nullLayout(), bmi() };
        String[] names = { "borderLayout5", "vboxNested", "nullLayout", "bmi" };
        for (int i = 0; i < frames.length; i++) {
            JFrame f = frames[i];
            f.setVisible(true); // layout dopiero po validate na widocznym oknie
            System.out.println("=== " + names[i] + " contentPane " + f.getContentPane().getWidth() + "x" + f.getContentPane().getHeight());
            dump(f.getContentPane(), "");
            f.dispose();
        }
        System.exit(0);
    }
}
