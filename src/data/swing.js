// Lekcja „swing" — aplikacje okienkowe w stylu egzaminu INF.04.
// Kod ucznia używa zwyczajnych importów javax.swing/java.awt — przed
// kompilacją są przepisywane na wewnętrzną emulację (pakiet swingx),
// a komponenty renderują się jako prawdziwe kontrolki DOM.

export const swingLesson = {
  id: 'swing-inf04',
  track: 'swing',
  order: 701,
  title: 'Okienka Swing — wzorce INF.04',
  summary: 'Aplikacje desktopowe jak na egzaminie: JFrame, layouty, formularze i zdarzenia.',
  objective: 'Przećwiczysz budowę GUI w Swingu na przykładach w stylu zadań z egzaminu INF.04.',
  theory: [
    {
      title: 'Prawdziwy kod Swing w przeglądarce',
      text: 'Piszesz zwyczajny kod z importów javax.swing.* i java.awt.* — dokładnie tak jak w pliku rozwiązania egzaminu. Silnik uruchamia go w przeglądarce i renderuje okna jako prawdziwe kontrolki HTML: pola tekstowe można pisać, przyciski klikać, listy rozwijać.',
      code: 'import javax.swing.*;\nimport java.awt.*;\n\nJFrame frame = new JFrame("Tytuł");\nframe.setSize(400, 300);\nframe.setVisible(true);',
    },
    {
      title: 'Layouty i pozycjonowanie',
      text: 'Do dyspozycji są znane z egzaminu menedżery rozkładu: BorderLayout (NORTH/SOUTH/WEST/EAST/CENTER), FlowLayout, BoxLayout (kolumna Y_AXIS, wiersz X_AXIS) oraz GridLayout do siatek. Możesz też użyć setLayout(null) i setBounds(x, y, w, h) — pozycjonowania absolutnego, które pojawia się w rozwiązaniach arkuszy.',
      code: 'panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));\npanel.add(new JLabel("Nad"));\npanel.add(new JButton("Pod"));\n\n// albo absolutnie:\nframe.setLayout(null);\nlabel.setBounds(20, 15, 200, 20);',
    },
    {
      title: 'Zdarzenia jak w Javie',
      text: 'addActionListener reaguje na kliknięcie przycisku lub Enter w polu tekstowym, addItemListener na checkboxy i radio. W środku czytasz stan kontrolek (getText, isSelected, getSelectedItem) i aktualizujesz interfejs (setText).',
      code: 'button.addActionListener(e -> {\n    String tekst = pole.getText();\n    wynik.setText("Wpisałeś: " + tekst);\n});',
    },
  ],
  tips: [
    'Po zmianie kodu uruchom go ponownie przyciskiem Sprawdź — okno w podglądzie odświeży się.',
    'System.out.println nadal działa — wydruki trafiają do konsoli pod edytorem.',
    'JOptionPane działa w wariancie nieblokującym: dialog się pokazuje, ale kod nie czeka na odpowiedź.',
  ],
  tasks: [
    {
      id: 'swing-inf04-bmi',
      title: 'Kalkulator BMI',
      mode: 'guided',
      prompt: 'Klasyczne zadanie egzaminacyjne: formularz z dwiema wartościami i przycisk liczący. Układ kolumnowy (BoxLayout.Y_AXIS) z wierszami FlowLayout jest już zbudowany — Twoim zadaniem jest dopięcie akcji do przycisku.',
      criteria: [
        'Przycisk „Oblicz" ma przypięty ActionListener przez addActionListener.',
        'Listener odczytuje oba pola przez getText() i parsuje je (Double.parseDouble).',
        'Wynik BMI = waga / wzrost² ląduje w etykiecie przez setText().',
      ],
      steps: [
        'Znajdź przycisk „Oblicz" w kodzie i dopisz mu addActionListener.',
        'W listenerze odczytaj wagaField i wzrostField (wzrost podziel przez 100).',
        'Policz BMI i wypisz go do etykiety wynik przez setText().',
        'Uruchom, wpisz np. 70 i 175, sprawdź czy wychodzi ~22.9.',
      ],
      hints: [
        'Double.parseDouble(pole.getText()) zamienia tekst na liczbę.',
        'Zaokrąglenie do 1 miejsca: Math.round(x * 10) / 10.0 — albo String.format("%.1f", x).',
        'Listener ma dostęp do zmiennych zadeklarowanych wcześniej w main().',
      ],
      starterFiles: {
        'Main.java': `import javax.swing.*;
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
        // TODO: dodaj do przycisku addActionListener, który:
        //  1. odczyta wagaField i wzrostField przez getText() + Double.parseDouble,
        //  2. policzy BMI = waga / (wzrost w metrach)² (wzrost podajemy w cm),
        //  3. wypisze wynik do etykiety wynik przez setText().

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
      },
      solutionFiles: {
        'Main.java': `import javax.swing.*;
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
            double bmi = w / (h * h);
            wynik.setText("BMI: " + Math.round(bmi * 10) / 10.0);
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
      },
      checks: [
        { kind: 'regex', value: 'addActionListener\\s*\\(', label: 'Przycisk ma ActionListener' },
        { kind: 'containsAll', values: ['getText()', 'Double.parseDouble'], label: 'Odczyt pól tekstowych' },
        { kind: 'regex', value: 'wynik\\.setText\\s*\\(', label: 'Wynik trafia do etykiety' },
        { kind: 'regex', value: '/\\s*100|/\\s*100\\.0', label: 'Wzrost przeliczony z cm na m' },
      ],
      outputChecks: [], mainClass: 'Main', runMode: 'swing',
    },
    {
      id: 'swing-inf04-hurtownia',
      title: 'Hurtownia — cena z rabatem',
      mode: 'independent',
      prompt: 'Wzorzec „hurtownia" z arkuszy INF.04: wybór towaru z listy rozwijanej, ilość w polu tekstowym, checkbox rabatu i przycisk przeliczający wartość. Interfejs jest gotowy — dopisz logikę przycisku.',
      criteria: [
        'Listener odczytuje ilość przez Integer.parseInt(ilosc.getText()).',
        'Cena brana jest z tablicy ceny przez towar.getSelectedIndex() (lub getSelectedItem).',
        'Checkbox rabat.isSelected() decyduje o mnożeniu przez 0.9.',
        'Wynik trafia do etykiety wynik przez setText().',
      ],
      steps: [
        'Dopnij addActionListener do przycisku „Oblicz wartość".',
        'Odczytaj liczbę sztuk z pola ilosc.',
        'Weź cenę wybranego towaru: ceny[towar.getSelectedIndex()].',
        'Jeśli rabat.isSelected() — pomnóż wartość przez 0.9 i wypisz wynik.',
      ],
      starterFiles: {
        'Main.java': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Hurtownia");
        frame.setSize(420, 300);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        JPanel form = new JPanel();
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));
        form.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        String[] produkty = {"Papier A4 - 12,00 zł", "Długopis - 3,50 zł", "Teczka - 8,90 zł"};
        double[] ceny = {12.00, 3.50, 8.90};
        JComboBox<String> towar = new JComboBox<>(produkty);

        JTextField ilosc = new JTextField(6);
        JCheckBox rabat = new JCheckBox("Rabat 10% dla stałych klientów");
        JLabel wynik = new JLabel("Wartość: -");

        JPanel wiersz1 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz1.add(new JLabel("Towar:"));
        wiersz1.add(towar);

        JPanel wiersz2 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz2.add(new JLabel("Ilość:"));
        wiersz2.add(ilosc);

        JPanel wiersz3 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        JButton oblicz = new JButton("Oblicz wartość");
        // TODO: dodaj addActionListener, który:
        //  1. odczyta liczbę sztuk z pola ilosc (Integer.parseInt),
        //  2. policzy wartość = ceny[towar.getSelectedIndex()] * sztuk,
        //  3. przy zaznaczonym checkboxie rabat doliczy 10% rabatu (× 0.9),
        //  4. wypisze wynik do etykiety wynik.
        wiersz3.add(oblicz);
        wiersz3.add(wynik);

        form.add(wiersz1);
        form.add(wiersz2);
        form.add(rabat);
        form.add(wiersz3);
        frame.add(form, BorderLayout.CENTER);
        frame.setVisible(true);
    }
}
`,
      },
      solutionFiles: {
        'Main.java': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Hurtownia");
        frame.setSize(420, 300);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        JPanel form = new JPanel();
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));
        form.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        String[] produkty = {"Papier A4 - 12,00 zł", "Długopis - 3,50 zł", "Teczka - 8,90 zł"};
        double[] ceny = {12.00, 3.50, 8.90};
        JComboBox<String> towar = new JComboBox<>(produkty);

        JTextField ilosc = new JTextField(6);
        JCheckBox rabat = new JCheckBox("Rabat 10% dla stałych klientów");
        JLabel wynik = new JLabel("Wartość: -");

        JPanel wiersz1 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz1.add(new JLabel("Towar:"));
        wiersz1.add(towar);

        JPanel wiersz2 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz2.add(new JLabel("Ilość:"));
        wiersz2.add(ilosc);

        JPanel wiersz3 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        JButton oblicz = new JButton("Oblicz wartość");
        oblicz.addActionListener(e -> {
            int sztuk = Integer.parseInt(ilosc.getText());
            double wartosc = ceny[towar.getSelectedIndex()] * sztuk;
            if (rabat.isSelected()) wartosc *= 0.9;
            wynik.setText("Wartość: " + Math.round(wartosc * 100) / 100.0 + " zł");
        });
        wiersz3.add(oblicz);
        wiersz3.add(wynik);

        form.add(wiersz1);
        form.add(wiersz2);
        form.add(rabat);
        form.add(wiersz3);
        frame.add(form, BorderLayout.CENTER);
        frame.setVisible(true);
    }
}
`,
      },
      checks: [
        { kind: 'regex', value: 'addActionListener\\s*\\(', label: 'Przycisk ma ActionListener' },
        { kind: 'regex', value: 'getSelectedIndex\\s*\\(\\s*\\)|getSelectedItem\\s*\\(\\s*\\)', label: 'Odczyt wyboru z listy' },
        { kind: 'regex', value: 'rabat\\.isSelected\\s*\\(\\s*\\)', label: 'Sprawdzenie checkboxa' },
        { kind: 'regex', value: '0\\.9|\\*\\s*0,9', label: 'Rabat 10% jako × 0.9' },
      ],
      outputChecks: [], mainClass: 'Main', runMode: 'swing',
    },
    {
      id: 'swing-inf04-hotel',
      title: 'Rezerwacja hotelu',
      mode: 'independent',
      prompt: 'Typowy formularz egzaminacyjny: pola tekstowe, lista rozwijana, grupa przycisków radio (ButtonGroup wymusza jeden wybór) i checkbox. Twoim zadaniem jest złożenie podsumowania rezerwacji do JTextArea.',
      criteria: [
        'Listener odczytuje wszystkie pola: getText(), getSelectedItem()/getSelectedIndex(), isSelected().',
        'Cena = 150 zł × liczba osób + 25 zł przy zaznaczonym śniadaniu.',
        'Podsumowanie trafia do JTextArea przez setText() i zawiera wszystkie dane formularza.',
      ],
      steps: [
        'Dopnij addActionListener do przycisku „Podsumuj rezerwację".',
        'Policz cenę: 150 × (osoby.getSelectedIndex() + 1) + ewentualne 25 za śniadanie.',
        'Złóż tekst z \\n między wierszami (gość, przyjazd, osoby, łóżka, cena).',
        'Wypisz go przez podsumowanie.setText(…).',
      ],
      starterFiles: {
        'Main.java': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Rezerwacja hotelu");
        frame.setSize(430, 380);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        JPanel form = new JPanel();
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));
        form.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        JPanel wiersz1 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz1.add(new JLabel("Imię i nazwisko:"));
        JTextField gosc = new JTextField(16);
        wiersz1.add(gosc);

        JPanel wiersz2 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz2.add(new JLabel("Liczba osób:"));
        JComboBox<String> osoby = new JComboBox<>(new String[]{"1", "2", "3", "4"});
        wiersz2.add(osoby);
        wiersz2.add(new JLabel("Data przyjazdu:"));
        JTextField data = new JTextField("01.07.2025", 10);
        wiersz2.add(data);

        JPanel wiersz3 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz3.add(new JLabel("Łóżka:"));
        JRadioButton malzenskie = new JRadioButton("małżeńskie", true);
        JRadioButton pojedyncze = new JRadioButton("dwa pojedyncze");
        ButtonGroup grupa = new ButtonGroup();
        grupa.add(malzenskie);
        grupa.add(pojedyncze);
        wiersz3.add(malzenskie);
        wiersz3.add(pojedyncze);

        JCheckBox sniadanie = new JCheckBox("Ze śniadaniem (+25 zł/doba)");
        JTextArea podsumowanie = new JTextArea(5, 30);
        podsumowanie.setEditable(false);
        JScrollPane scroll = new JScrollPane(podsumowanie);

        JButton rezerwuj = new JButton("Podsumuj rezerwację");
        // TODO: dodaj addActionListener, który:
        //  1. policzy cenę = 150 * (osoby.getSelectedIndex() + 1) + 25 przy śniadaniu,
        //  2. złoży podsumowanie: gość, przyjazd, osoby, łóżka, cena (wiersze \\n),
        //  3. wypisze je do obszaru podsumowanie przez setText().

        JPanel wiersz4 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz4.add(rezerwuj);

        form.add(wiersz1);
        form.add(wiersz2);
        form.add(wiersz3);
        form.add(sniadanie);
        form.add(wiersz4);
        form.add(scroll);
        frame.add(form, BorderLayout.CENTER);
        frame.setVisible(true);
    }
}
`,
      },
      solutionFiles: {
        'Main.java': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Rezerwacja hotelu");
        frame.setSize(430, 380);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        JPanel form = new JPanel();
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));
        form.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        JPanel wiersz1 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz1.add(new JLabel("Imię i nazwisko:"));
        JTextField gosc = new JTextField(16);
        wiersz1.add(gosc);

        JPanel wiersz2 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz2.add(new JLabel("Liczba osób:"));
        JComboBox<String> osoby = new JComboBox<>(new String[]{"1", "2", "3", "4"});
        wiersz2.add(osoby);
        wiersz2.add(new JLabel("Data przyjazdu:"));
        JTextField data = new JTextField("01.07.2025", 10);
        wiersz2.add(data);

        JPanel wiersz3 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz3.add(new JLabel("Łóżka:"));
        JRadioButton malzenskie = new JRadioButton("małżeńskie", true);
        JRadioButton pojedyncze = new JRadioButton("dwa pojedyncze");
        ButtonGroup grupa = new ButtonGroup();
        grupa.add(malzenskie);
        grupa.add(pojedyncze);
        wiersz3.add(malzenskie);
        wiersz3.add(pojedyncze);

        JCheckBox sniadanie = new JCheckBox("Ze śniadaniem (+25 zł/doba)");
        JTextArea podsumowanie = new JTextArea(5, 30);
        podsumowanie.setEditable(false);
        JScrollPane scroll = new JScrollPane(podsumowanie);

        JButton rezerwuj = new JButton("Podsumuj rezerwację");
        rezerwuj.addActionListener(e -> {
            int cena = 150 * (osoby.getSelectedIndex() + 1);
            if (sniadanie.isSelected()) cena += 25;
            podsumowanie.setText(
                "Gość: " + gosc.getText() + "\\n" +
                "Przyjazd: " + data.getText() + "\\n" +
                "Osoby: " + osoby.getSelectedItem() + "\\n" +
                "Łóżka: " + (malzenskie.isSelected() ? "małżeńskie" : "dwa pojedyncze") + "\\n" +
                "Cena za dobę: " + cena + " zł");
        });

        JPanel wiersz4 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz4.add(rezerwuj);

        form.add(wiersz1);
        form.add(wiersz2);
        form.add(wiersz3);
        form.add(sniadanie);
        form.add(wiersz4);
        form.add(scroll);
        frame.add(form, BorderLayout.CENTER);
        frame.setVisible(true);
    }
}
`,
      },
      checks: [
        { kind: 'regex', value: 'addActionListener\\s*\\(', label: 'Przycisk ma ActionListener' },
        { kind: 'regex', value: '150\\s*\\*', label: 'Cena bazowa 150 zł × osoby' },
        { kind: 'regex', value: 'sniadanie\\.isSelected\\s*\\(\\s*\\)', label: 'Śniadanie z checkboxa' },
        { kind: 'regex', value: 'podsumowanie\\.setText\\s*\\(', label: 'Wynik trafia do JTextArea' },
      ],
      outputChecks: [], mainClass: 'Main', runMode: 'swing',
    },
    {
      id: 'swing-inf04-kino',
      title: 'Miejsca w kinie',
      mode: 'independent',
      prompt: 'Siatka miejsc jak w zadaniu z kinem: GridLayout rozmieszcza przyciski, JToggleButton pamięta zaznaczenie. Twoim zadaniem jest zebranie zaznaczonych miejsc w podsumowanie z ceną.',
      criteria: [
        'Pętla przechodzi po tablicy miejsca i sprawdza isSelected() każdego przycisku.',
        'Numery zaznaczonych miejsc lądują w tekście (StringBuilder lub konkatenacja).',
        'Cena = liczba zaznaczonych × 24.5 i trafia do etykiety wynik.',
      ],
      steps: [
        'Dopnij addActionListener do „Rezerwuj zaznaczone".',
        'W pętli po miejsca[] sprawdzaj isSelected() i doklejaj „M" + (i+1).',
        'Policz cenę i wypisz wynik — dla pustego wyboru „Brak rezerwacji".',
      ],
      starterFiles: {
        'Main.java': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Rezerwacja miejsc w kinie");
        frame.setSize(420, 300);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        JPanel sala = new JPanel(new GridLayout(3, 4, 6, 6));
        sala.setBorder(BorderFactory.createTitledBorder("Sala 1"));

        JToggleButton[] miejsca = new JToggleButton[12];
        for (int i = 0; i < 12; i++) {
            miejsca[i] = new JToggleButton("M" + (i + 1));
            sala.add(miejsca[i]);
        }

        JLabel wynik = new JLabel("Brak rezerwacji");
        JButton rezerwuj = new JButton("Rezerwuj zaznaczone");
        // TODO: dodaj addActionListener, który:
        //  1. przejdzie pętlą po tablicy miejsca i zbierze zaznaczone (isSelected),
        //  2. wypisze numery „M1, M2, …" i cenę = liczba miejsc * 24.5 zł,
        //  3. gdy nic nie zaznaczono — „Brak rezerwacji".

        JPanel dol = new JPanel(new FlowLayout(FlowLayout.LEFT));
        dol.add(rezerwuj);
        dol.add(wynik);

        frame.add(sala, BorderLayout.CENTER);
        frame.add(dol, BorderLayout.SOUTH);
        frame.setVisible(true);
    }
}
`,
      },
      solutionFiles: {
        'Main.java': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Rezerwacja miejsc w kinie");
        frame.setSize(420, 300);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        JPanel sala = new JPanel(new GridLayout(3, 4, 6, 6));
        sala.setBorder(BorderFactory.createTitledBorder("Sala 1"));

        JToggleButton[] miejsca = new JToggleButton[12];
        for (int i = 0; i < 12; i++) {
            miejsca[i] = new JToggleButton("M" + (i + 1));
            sala.add(miejsca[i]);
        }

        JLabel wynik = new JLabel("Brak rezerwacji");
        JButton rezerwuj = new JButton("Rezerwuj zaznaczone");
        rezerwuj.addActionListener(e -> {
            StringBuilder wybrane = new StringBuilder();
            int liczba = 0;
            for (int i = 0; i < miejsca.length; i++) {
                if (miejsca[i].isSelected()) {
                    if (liczba > 0) wybrane.append(", ");
                    wybrane.append("M").append(i + 1);
                    liczba++;
                }
            }
            double cena = liczba * 24.5;
            wynik.setText(liczba == 0 ? "Brak rezerwacji"
                : "Miejsca: " + wybrane + "  (" + Math.round(cena * 100) / 100.0 + " zł)");
        });

        JPanel dol = new JPanel(new FlowLayout(FlowLayout.LEFT));
        dol.add(rezerwuj);
        dol.add(wynik);

        frame.add(sala, BorderLayout.CENTER);
        frame.add(dol, BorderLayout.SOUTH);
        frame.setVisible(true);
    }
}
`,
      },
      checks: [
        { kind: 'regex', value: 'addActionListener\\s*\\(', label: 'Przycisk ma ActionListener' },
        { kind: 'regex', value: 'for\\s*\\([^)]*miejsca|miejsca\\s*\\[\\s*i\\s*\\]', label: 'Pętla po tablicy miejsc' },
        { kind: 'regex', value: 'isSelected\\s*\\(\\s*\\)', label: 'Sprawdzanie zaznaczenia' },
        { kind: 'regex', value: '24\\.5|24,5', label: 'Cena 24.5 zł za miejsce' },
      ],
      outputChecks: [], mainClass: 'Main', runMode: 'swing',
    },
    {
      id: 'swing-inf04-konwerter',
      title: 'Konwerter temperatury',
      mode: 'independent',
      prompt: 'Proste przeliczanie w obie strony: pole wejściowe, dwie opcje radio wybierające kierunek i Enter w polu jako skrót (actionPerformed na JTextField). Dopisz ciało listenera — jeden obiekt przelicz obsługuje już przycisk i Enter.',
      criteria: [
        'Listener czyta pole przez Double.parseDouble(pole.getText()).',
        'Kierunek wybrany przez naF.isSelected() rozdziela oba wzory.',
        'Wynik z jednostką (°F lub °C) trafia do etykiety wynik.',
      ],
      steps: [
        'W ciele listenera przelicz odczytaj temperaturę z pola.',
        'Jeśli naF.isSelected() — policz °F = t × 9/5 + 32, inaczej °C = (t−32) × 5/9.',
        'Wypisz wynik z jednostką do etykiety wynik.',
      ],
      starterFiles: {
        'Main.java': `import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionListener;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Konwerter temperatury");
        frame.setSize(360, 220);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        JPanel form = new JPanel();
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));
        form.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        JPanel wiersz1 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz1.add(new JLabel("Temperatura:"));
        JTextField pole = new JTextField(8);
        wiersz1.add(pole);

        JPanel wiersz2 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        JRadioButton naF = new JRadioButton("°C → °F", true);
        JRadioButton naC = new JRadioButton("°F → °C");
        ButtonGroup grupa = new ButtonGroup();
        grupa.add(naF);
        grupa.add(naC);
        wiersz2.add(naF);
        wiersz2.add(naC);

        JLabel wynik = new JLabel("Wynik: -");
        ActionListener przelicz = e -> {
            // TODO: odczytaj temperaturę z pola (Double.parseDouble),
            //  wybierz wzór przez naF.isSelected() i wypisz wynik z jednostką.
        };

        JButton przeliczBtn = new JButton("Przelicz");
        przeliczBtn.addActionListener(przelicz);
        pole.addActionListener(przelicz);

        JPanel wiersz3 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz3.add(przeliczBtn);
        wiersz3.add(wynik);

        form.add(wiersz1);
        form.add(wiersz2);
        form.add(wiersz3);
        frame.add(form, BorderLayout.CENTER);
        frame.setVisible(true);
    }
}
`,
      },
      solutionFiles: {
        'Main.java': `import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionListener;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Konwerter temperatury");
        frame.setSize(360, 220);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        JPanel form = new JPanel();
        form.setLayout(new BoxLayout(form, BoxLayout.Y_AXIS));
        form.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        JPanel wiersz1 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz1.add(new JLabel("Temperatura:"));
        JTextField pole = new JTextField(8);
        wiersz1.add(pole);

        JPanel wiersz2 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        JRadioButton naF = new JRadioButton("°C → °F", true);
        JRadioButton naC = new JRadioButton("°F → °C");
        ButtonGroup grupa = new ButtonGroup();
        grupa.add(naF);
        grupa.add(naC);
        wiersz2.add(naF);
        wiersz2.add(naC);

        JLabel wynik = new JLabel("Wynik: -");
        ActionListener przelicz = e -> {
            double t = Double.parseDouble(pole.getText());
            if (naF.isSelected()) {
                double f = t * 9 / 5 + 32;
                wynik.setText("Wynik: " + Math.round(f * 10) / 10.0 + " °F");
            } else {
                double c = (t - 32) * 5 / 9;
                wynik.setText("Wynik: " + Math.round(c * 10) / 10.0 + " °C");
            }
        };

        JButton przeliczBtn = new JButton("Przelicz");
        przeliczBtn.addActionListener(przelicz);
        pole.addActionListener(przelicz);

        JPanel wiersz3 = new JPanel(new FlowLayout(FlowLayout.LEFT));
        wiersz3.add(przeliczBtn);
        wiersz3.add(wynik);

        form.add(wiersz1);
        form.add(wiersz2);
        form.add(wiersz3);
        frame.add(form, BorderLayout.CENTER);
        frame.setVisible(true);
    }
}
`,
      },
      checks: [
        { kind: 'regex', value: 'Double\\.parseDouble', label: 'Odczyt temperatury z pola' },
        { kind: 'regex', value: 'naF\\.isSelected\\s*\\(\\s*\\)', label: 'Kierunek z radio' },
        { kind: 'regex', value: '9\\s*/\\s*5|5\\s*/\\s*9', label: 'Współczynnik 9/5 lub 5/9' },
        { kind: 'regex', value: 'wynik\\.setText\\s*\\(', label: 'Wynik trafia do etykiety' },
      ],
      outputChecks: [], mainClass: 'Main', runMode: 'swing',
    },
    {
      id: 'swing-inf04-absolute',
      title: 'Pozycjonowanie absolutne',
      mode: 'independent',
      prompt: 'Układ spotykany w rozwiązaniach arkuszy: setLayout(null) i ręczne setBounds(x, y, szerokość, wysokość) dla każdej kontrolki. Zbuduj formularz na sztywnych współrzędnych — bez menedżera layoutu nic nie przelicza się samo.',
      criteria: [
        'Kontener ma setLayout(null).',
        'Każdy komponent ma ustawione setBounds(x, y, w, h) — etykiety, pole i przycisk.',
        'Przycisk „Wyślij" ma ActionListener wypisujący treść pola.',
      ],
      steps: [
        'Ustaw bounds tytułowi formularza (np. 20, 15, 200, 20).',
        'Ustaw bounds etykiecie „Imię:", polu tekstowemu i przyciskowi — w tym samym wierszu.',
        'Dopnij listener: tytul.setText("Wysłano: " + pole.getText()).',
        'Uruchom i przeciągnij okno za rog — obserwuj brak przeliczania.',
      ],
      starterFiles: {
        'Main.java': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Formularz zgłoszenia");
        frame.setSize(400, 260);
        frame.setLayout(null);

        JLabel tytul = new JLabel("Formularz zgłoszenia");
        // TODO: ustaw bounds tytułowi, np. setBounds(20, 15, 200, 20)
        frame.add(tytul);

        JLabel imie = new JLabel("Imię:");
        // TODO: ustaw bounds etykiecie (x=20, y=50)
        frame.add(imie);

        JTextField pole = new JTextField();
        // TODO: ustaw bounds polu obok etykiety (x=90, y=50, szerokość ~160)
        frame.add(pole);

        JButton wyslij = new JButton("Wyślij");
        // TODO: ustaw bounds przyciskowi pod polem (x=90, y=90)
        frame.add(wyslij);

        // TODO: dodaj do wyslij ActionListener wypisujący do tytul: "Wysłano: " + pole.getText()

        frame.setVisible(true);
    }
}
`,
      },
      solutionFiles: {
        'Main.java': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Formularz zgłoszenia");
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

        JButton wyslij = new JButton("Wyślij");
        wyslij.setBounds(90, 90, 100, 26);
        frame.add(wyslij);

        wyslij.addActionListener(e -> tytul.setText("Wysłano: " + pole.getText()));

        frame.setVisible(true);
    }
}
`,
      },
      checks: [
        { kind: 'regex', value: 'setLayout\\s*\\(\\s*null\\s*\\)', label: 'Wyłączony layout' },
        { kind: 'regex', value: 'tytul\\.setBounds|imie\\.setBounds', label: 'Bounds etykiet' },
        { kind: 'regex', value: 'pole\\.setBounds', label: 'Bounds pola tekstowego' },
        { kind: 'regex', value: 'wyslij\\.setBounds', label: 'Bounds przycisku' },
        { kind: 'regex', value: 'addActionListener\\s*\\(', label: 'Przycisk ma ActionListener' },
      ],
      outputChecks: [], mainClass: 'Main', runMode: 'swing',
    },
    {
      id: 'swing-inf04-layout',
      title: 'Odtwórz układ — formularz zgłoszeniowy',
      mode: 'independent',
      prompt: 'Zadanie stricte layoutowe: odtwórz okno wg specyfikacji. JFrame „Zgłoszenie do konkursu" 420×260 — na górze wyśrodkowany pogrubiony tytuł, w środku równa siatka 3×2 (Imię/pole, Nazwisko/pole, Klasa/lista) z marginesem 12 px, na dole dwa przyciski dosunięte do prawej. Żaden jeden layout tego nie złoży — potrzebujesz kompozycji: BorderLayout jako szkielet + zagnieżdżone panele z własnymi layoutami.',
      criteria: [
        'Tytuł jest w regionie BorderLayout.NORTH, wyśrodkowany (SwingConstants.CENTER) i pogrubiony (Font.BOLD).',
        'Panel w CENTER ma new GridLayout(3, 2, 8, 8) i zawiera na przemian etykiety i kontrolki.',
        'Panel w SOUTH ma new FlowLayout(FlowLayout.RIGHT) i przyciski w kolejności Wyczyść, Wyślij.',
      ],
      steps: [
        'Tytuł: new JLabel("Zgłoszenie do konkursu", SwingConstants.CENTER) + setFont(new Font("Dialog", Font.BOLD, 14)) → frame.add(tytul, BorderLayout.NORTH).',
        'Siatka: JPanel z new GridLayout(3, 2, 8, 8) + createEmptyBorder(12, 12, 12, 12); dodawaj na zmianę etykietę i kontrolkę → BorderLayout.CENTER.',
        'Przyciski: JPanel z new FlowLayout(FlowLayout.RIGHT); dodaj Wyczyść, potem Wyślij → BorderLayout.SOUTH.',
        'Uruchom i porównaj: kolumny siatki równe, tytuł wyśrodkowany, przyciski przy prawej krawędzi.',
      ],
      starterFiles: {
        'Main.java': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Zgłoszenie do konkursu");
        frame.setSize(420, 260);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLayout(new BorderLayout());

        // Komponenty gotowe — Twoim zadaniem jest ich ROZMIESZCZENIE:
        JLabel tytul = new JLabel("Zgłoszenie do konkursu");
        JLabel imie = new JLabel("Imię:");
        JTextField imieField = new JTextField(10);
        JLabel nazwisko = new JLabel("Nazwisko:");
        JTextField nazwiskoField = new JTextField(10);
        JLabel klasa = new JLabel("Klasa:");
        JComboBox<String> klasaBox = new JComboBox<>(new String[]{"1A", "1B", "2A", "2B"});
        JButton wyczysc = new JButton("Wyczyść");
        JButton wyslij = new JButton("Wyślij");

        // TODO 1 (NORTH): wyśrodkuj tytuł — SwingConstants.CENTER w konstruktorze
        //  JLabel lub tytul.setHorizontalAlignment(...) — i pogrub:
        //  tytul.setFont(new Font("Dialog", Font.BOLD, 14)).
        //  Dodaj go do regionu BorderLayout.NORTH.

        // TODO 2 (CENTER): zbuduj JPanel z new GridLayout(3, 2, 8, 8) i borderem
        //  BorderFactory.createEmptyBorder(12, 12, 12, 12). Dodawaj na zmianę:
        //  imie, imieField, nazwisko, nazwiskoField, klasa, klasaBox.
        //  Cały panel dodaj do BorderLayout.CENTER.

        // TODO 3 (SOUTH): JPanel z new FlowLayout(FlowLayout.RIGHT), dodaj
        //  najpierw wyczysc, potem wyslij — i panel do BorderLayout.SOUTH.

        frame.setVisible(true);
    }
}
`,
      },
      solutionFiles: {
        'Main.java': `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Zgłoszenie do konkursu");
        frame.setSize(420, 260);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLayout(new BorderLayout());

        JLabel tytul = new JLabel("Zgłoszenie do konkursu", SwingConstants.CENTER);
        tytul.setFont(new Font("Dialog", Font.BOLD, 14));
        tytul.setBorder(BorderFactory.createEmptyBorder(8, 0, 8, 0));
        frame.add(tytul, BorderLayout.NORTH);

        JPanel siatka = new JPanel(new GridLayout(3, 2, 8, 8));
        siatka.setBorder(BorderFactory.createEmptyBorder(12, 12, 12, 12));
        siatka.add(new JLabel("Imię:"));
        JTextField imieField = new JTextField(10);
        siatka.add(imieField);
        siatka.add(new JLabel("Nazwisko:"));
        JTextField nazwiskoField = new JTextField(10);
        siatka.add(nazwiskoField);
        siatka.add(new JLabel("Klasa:"));
        JComboBox<String> klasaBox = new JComboBox<>(new String[]{"1A", "1B", "2A", "2B"});
        siatka.add(klasaBox);
        frame.add(siatka, BorderLayout.CENTER);

        JPanel przyciski = new JPanel(new FlowLayout(FlowLayout.RIGHT));
        przyciski.setBorder(BorderFactory.createEmptyBorder(0, 8, 8, 8));
        przyciski.add(new JButton("Wyczyść"));
        przyciski.add(new JButton("Wyślij"));
        frame.add(przyciski, BorderLayout.SOUTH);

        frame.setVisible(true);
    }
}
`,
      },
      checks: [
        { kind: 'regex', value: 'BorderLayout\\.NORTH', label: 'Tytuł w regionie NORTH' },
        { kind: 'regex', value: 'SwingConstants\\.CENTER|setHorizontalAlignment', label: 'Tytuł wyśrodkowany' },
        { kind: 'regex', value: 'Font\\.BOLD', label: 'Tytuł pogrubiony' },
        { kind: 'regex', value: 'new\\s+GridLayout\\s*\\(\\s*3\\s*,\\s*2', label: 'Siatka 3×2 w środku' },
        { kind: 'regex', value: 'new\\s+FlowLayout\\s*\\(\\s*FlowLayout\\.RIGHT', label: 'Przyciski dosunięte w prawo' },
        { kind: 'regex', value: 'BorderLayout\\.SOUTH', label: 'Panel przycisków w SOUTH' },
      ],
      outputChecks: [], mainClass: 'Main', runMode: 'swing',
    },
  ],
};
