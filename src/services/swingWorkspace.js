import {swingRuntimeFiles} from '../data/swingRuntime.js';

const MAIN_PATTERN = /public\s+static\s+void\s+main\s*\(\s*(?:String\s*\.\.\.|String\s*\[\]|\w+\s*\[\])/;

function detectEntry(files) {
  for (const [name, source] of Object.entries(files)) {
    if (!name.endsWith('.java') || !MAIN_PATTERN.test(source)) continue;
    const pkg = /^\s*package\s+([\w.]+)\s*;/m.exec(source)?.[1] || '';
    const cls = name.replace(/\\/g, '/').split('/').at(-1).replace(/\.java$/, '');
    return { pkg, cls };
  }
  return null;
}

function buildLauncher(entry) {
  const pkgLine = entry.pkg ? `package ${entry.pkg};\n` : '';
  return `${pkgLine}import org.teavm.jso.JSExport;
import swingx.UiBridge;
public class SwingLauncher {
    public static void main(String[] args) {
        try { ${entry.cls}.main(args); }
        catch (Throwable t) { t.printStackTrace(); }
    }
    @JSExport public static String frame() { return UiBridge.drainFrame(); }
    @JSExport public static void uiEvent(int id, String type, String data) { UiBridge.dispatch(id, type, data); }
    @JSExport public static void dispose() { UiBridge.disposeAll(); }
}
`;
}

// Classlib TeaVM zajmuje pakiety java.awt/javax.swing — runtime emulacji leży
// w przestrzeni swingx.*, więc kod ucznia jest przepisywany na te nazwy.
function rewriteSwingSource(source) {
  return source
    .replace(/\bjavax\.swing(?:\.[\w$]+)*\./g, 'swingx.')
    .replace(/\bjava\.awt(?:\.[\w$]+)*\./g, 'swingx.')
    .replace(/\bjava\.beans(?:\.[\w$]+)*\./g, 'swingx.')
    // TeaVM classlib nie ma java.util.Formatter — printf/format lecą przez
    // nasz SwingFormat/SwingPrint (obsługuje %d %s %f %x %e %g %c %b %n %%).
    .replace(/\bString\.format\s*\(/g, 'SwingFormat.format(')
    .replace(/\bSystem\.out\.printf\s*\(/g, 'SwingPrint.printf(')
    .replace(/\bSystem\.out\.format\s*\(/g, 'SwingPrint.format(')
    .replace(/\bSystem\.err\.printf\s*\(/g, 'SwingPrint.errf(')
    .replace(/\bSystem\.err\.format\s*\(/g, 'SwingPrint.errf(')
    // Double.parseDouble w TeaVM classlib wywala NPE na liczbach z kropką —
    // kod ucznia leci przez ręczny parser w SwingFormat.
    .replace(/\bDouble\.parseDouble\s*\(/g, 'SwingFormat.parseDouble(')
    .replace(/\bFloat\.parseFloat\s*\(/g, 'SwingFormat.parseFloat(');
}

// Przygotowuje request kompilacji dla trybu Swing: wstrzykuje runtime
// java.awt/javax.swing oraz wygenerowany launcher z eksportami UI.
// request.files — pliki ucznia; entry wykrywany po metodzie main.
export function prepareSwingRequest(request) {
  if (request.mode === 'events') {
    const files = Object.fromEntries(Object.entries(request.files).map(([name, src]) =>
      [name, name.endsWith('.java') ? src.replace(/\bjava\.awt\.event\./g, 'swingx.') : src]));
    for (const name of ['ActionListener.java', 'ActionEvent.java', 'AWTEvent.java']) files[name] = swingRuntimeFiles[name];
    return { ...request, mode: 'console', files };
  }
  if (request.mode !== 'swing') return request;
  const files = { ...swingRuntimeFiles };
  const runtimeBases = new Set(Object.keys(swingRuntimeFiles).map((n) => n.replace(/\\/g, '/').split('/').at(-1)));
  for (const [name, source] of Object.entries(request.files || {})) {
    if (!name.endsWith('.java')) continue;
    const base = name.replace(/\\/g, '/').split('/').at(-1);
    if (runtimeBases.has(base)) continue; // uczni nie może nadpisać klas runtime
    files[name] = rewriteSwingSource(source);
  }
  const entry = detectEntry(request.files || {});
  if (entry && !Object.hasOwn(request.files, 'SwingLauncher.java')) {
    const launcherName = entry.pkg ? `${entry.pkg.replace(/\./g, '/')}/SwingLauncher.java` : 'SwingLauncher.java';
    files[launcherName] = buildLauncher(entry);
    return { ...request, files, mainClass: entry.pkg ? `${entry.pkg}.SwingLauncher` : 'SwingLauncher' };
  }
  return { ...request, files };
}

// Przykładowe źródła ucznia dla spike'a playground.
export const swingSampleFiles = {
  'Kalkulator BMI (BoxLayout+Border)': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Kalkulator BMI");
        frame.setSize(360, 240);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        JPanel form = new JPanel();
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));
        form.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        JPanel waga = new JPanel(new FlowLayout(FlowLayout.LEFT));
        waga.add(new JLabel("Waga (kg):"));
        JTextField wagaField = new JTextField(8);
        waga.add(wagaField);

        JPanel wzrost = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wzrost.add(new JLabel("Wzrost (cm):"));
        JTextField wzrostField = new JTextField(8);
        wzrost.add(wzrostField);

        JLabel wynik = new JLabel("BMI: -");
        JButton oblicz = new JButton("Oblicz");
        oblicz.addActionListener(e -> {
            double w = Double.parseDouble(wagaField.getText());
            double h = Double.parseDouble(wzrostField.getText()) / 100.0;
            wynik.setText(String.format("BMI: %.1f", w / (h * h)));
        });

        JPanel przycisk = new JPanel(new FlowLayout(FlowLayout.LEFT));
        przycisk.add(oblicz);

        form.add(waga);
        form.add(wzrost);
        form.add(przycisk);
        form.add(wynik);
        frame.add(form, BorderLayout.CENTER);
        frame.setVisible(true);
    }
}
`,
  'BorderLayout 5 regionów': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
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
        frame.setVisible(true);
    }
}
`,
  'VBox + zagnieżdżenie': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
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
        frame.setVisible(true);
    }
}
`,
  'setLayout(null) — jak na INF.04': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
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

        wylij.addActionListener(e -> tytul.setText("Wysłano: " + pole.getText()));

        frame.setVisible(true);
    }
}
`,
  'Lista + pole + zdarzenia': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Lista zakupów");
        frame.setSize(420, 280);

        DefaultListModel<String> model = new DefaultListModel<>();
        model.addElement("Chleb");
        model.addElement("Mleko");
        JList<String> lista = new JList<>(model);
        JScrollPane scroll = new JScrollPane(lista);

        JTextField nowy = new JTextField(12);
        JButton dodaj = new JButton("Dodaj");
        dodaj.addActionListener(e -> {
            if (!nowy.getText().isEmpty()) { model.addElement(nowy.getText()); nowy.setText(""); }
        });
        JCheckBox pasek = new JCheckBox("Pokaż pasek postępu");
        JProgressBar postep = new JProgressBar(0, 100);
        postep.setValue(35);
        postep.setStringPainted(true);

        JPanel gora = new JPanel(new FlowLayout(FlowLayout.LEFT));
        gora.add(nowy); gora.add(dodaj); gora.add(pasek);

        frame.add(gora, BorderLayout.NORTH);
        frame.add(scroll, BorderLayout.CENTER);
        frame.add(postep, BorderLayout.SOUTH);
        frame.setVisible(true);
    }
}
`,
};
