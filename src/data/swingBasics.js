import {swingLayouts,swingLayoutLearning} from './swingLayouts.js';
// The same Main.java runs on desktop Java. Only the browser compiler maps AWT imports.
const eventMain = (body, fields = '') => `import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

public class Main {
${fields}    public static void main(String[] args) {
${body}
    }
}
`;
const windowMain = (body, fields = '') => `import java.awt.event.*;
import javax.swing.*;
import java.awt.FlowLayout;

public class Main {
${fields}    public static void main(String[] args) throws Exception {
        SwingUtilities.invokeAndWait(() -> {
            JFrame frame = new JFrame("Punkty");
            frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            frame.setLayout(new FlowLayout());
            JLabel wynik = new JLabel("0");
${body}
            frame.add(wynik);
            frame.setSize(320, 140);
            frame.setVisible(true);
        });
    }
}
`;
const counter = '    static int punkty = 0;\n\n';
const send = cmd => `        akcja.actionPerformed(new ActionEvent("test", ActionEvent.ACTION_PERFORMED, "${cmd}"));`;
const examples = [
  {
    title: 'Pierwsze zdarzenie', concept: 'Kto wywołuje metodę?',
    text: 'ActionListener to interfejs z jedną metodą. Tworząc obiekt, opisujesz reakcję. Dopiero wywołanie actionPerformed przekazuje zdarzenie do metody. Bez okna możesz sam wysłać próbne zdarzenie.',
    code: 'ActionListener log = new ActionListener() {\n    public void actionPerformed(ActionEvent e) {\n        System.out.println("Start");\n    }\n};',
    question: 'Ile razy wypisze się Start po samym utworzeniu log?', answers: ['Ani razu', 'Raz'], why: 'Definicja metody nie uruchamia jej ciała.',
    prompt: 'W metodzie actionPerformed wypisz słowo Odebrano. W main są dwa wywołania. Sprawdź, co się stanie po usunięciu jednego, a następnie je przywróć.',
    body: `        ActionListener akcja = new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                // TODO
            }
        };
${send('start')}
${send('koniec')}`,
    solution: 'System.out.println("Odebrano");', pattern: 'actionPerformed\\s*\\(ActionEvent\\s+\\w+\\)\\s*\\{[^}]*println',
    output: ['Odebrano', 'Odebrano'],
  },
  {
    title: 'Komenda w lambdzie', concept: 'Co oznacza e przed strzałką?',
    text: 'Lambda zastępuje obiekt z jedną metodą. Parametr e to ActionEvent. Pierwszy argument konstruktora oznacza źródło, drugi rodzaj zdarzenia, trzeci to komenda. getActionCommand() odczytuje tę komendę.',
    code: 'ActionListener log = e -> System.out.println(e.getActionCommand());\nlog.actionPerformed(new ActionEvent("gra", ActionEvent.ACTION_PERFORMED, "pauza"));',
    question: 'Co wypisze log?', answers: ['gra', 'pauza'], why: 'Źródło to gra. Komenda to pauza.',
    prompt: 'Zastąp pustą reakcję lambdą, która wypisze komendę z każdego zdarzenia. Zmień na próbę drugą komendę. Wynik powinien zmienić się bez edycji lambdy.',
    body: `        ActionListener akcja = e -> {
            // TODO
        };
${send('dodaj')}
${send('reset')}`,
    solution: 'System.out.println(e.getActionCommand());', pattern: '->[^}]*getActionCommand\\s*\\(',
    output: ['dodaj','reset'],
  },
  {
    title: 'Licznik bez okna', concept: 'Co pamiętamy między zdarzeniami?',
    text: 'Pole punkty istnieje między wywołaniami. Zmienna lokalna utworzona w środku lambdy zaczynałaby od początku przy każdym zdarzeniu. Komendy tekstowe porównuj przez equals.',
    code: 'static int suma = 0;\nstatic ActionListener log = e -> {\n    suma += 2;\n    System.out.println(suma);\n};',
    question: 'Co wypisze drugie wywołanie log?', answers: ['4', '2'], why: 'Po pierwszym wywołaniu suma nadal wynosi 2.',
    prompt: 'Napisz reakcję na dodaj i reset. Pierwsza komenda zwiększa punkty o jeden, druga je zeruje. Po każdej akcji wypisz stan. Nie zmieniaj kolejności zdarzeń w main.',
    fields: counter, body: `        ActionListener akcja = e -> {
            // TODO
        };
${['dodaj','dodaj','reset','dodaj'].map(send).join('\n')}`,
    solution: 'if ("dodaj".equals(e.getActionCommand())) punkty++;\n            if ("reset".equals(e.getActionCommand())) punkty = 0;\n            System.out.println(punkty);',
    pattern: 'getActionCommand\\s*\\(', output: ['1','2','0','1'],
  },
  {
    title: 'Podłącz przycisk', concept: 'Kto teraz wysyła zdarzenie?',
    text: 'JButton wywołuje actionPerformed za ciebie. Metoda addActionListener zapisuje reakcję, a doClick symuluje kliknięcie. W przykładach invokeAndWait uruchamia budowę okna na wątku obsługi zdarzeń Swing.',
    code: 'JButton start = new JButton("Start");\nstart.addActionListener(e -> System.out.println("Gra"));\nstart.doClick();',
    question: 'Co zostanie w konsoli po usunięciu doClick, zanim ktokolwiek kliknie?', answers: ['Gra', 'Nic'], why: 'Rejestracja i wywołanie to dwa różne kroki.',
    prompt: 'Podłącz gotową akcję do przycisku plus przed doClick. Po uruchomieniu etykieta powinna pokazać 1. Kliknij ręcznie i sprawdź, czy pojawi się 2.',
    body: `            JButton plus = new JButton("+1");
            frame.add(plus);
            ActionListener akcja = e -> wynik.setText(String.valueOf(++punkty));
            // TODO
            plus.doClick();
            System.out.println(wynik.getText());`,
    fields: counter, solution: 'plus.addActionListener(akcja);', pattern: 'plus\\.addActionListener\\s*\\(\\s*akcja\\s*\\)', output: ['1'],
  },
  {
    title: 'Aktualizuj wynik', concept: 'Stan programu i tekst etykiety',
    text: 'Zmieniaj liczbę w polu, a potem pokaż jej wartość przez setText. JLabel potrzebuje tekstu, więc użyj String.valueOf. Jeżeli aktualizujesz etykietę poza lambdą, kolejne kliknięcia nie odświeżą widoku.',
    code: 'punkty += 3;\nwynik.setText(String.valueOf(punkty));',
    question: 'Jaki tekst zobaczysz po dwóch takich akcjach od zera?', answers: ['6', '3'], why: 'Drugie dodawanie zaczyna się od 3.',
    prompt: 'Dodaj dwa punkty przy każdym kliknięciu i odśwież wynik wewnątrz lambdy. Program sprawdza dwa kliknięcia. Co pokaże trzecie?',
    fields: counter, body: `            JButton plus = new JButton("+2");
            frame.add(plus);
            plus.addActionListener(e -> {
                // TODO
            });
            plus.doClick();
            System.out.println(wynik.getText());
            plus.doClick();
            System.out.println(wynik.getText());`,
    solution: 'punkty += 2;\n                wynik.setText(String.valueOf(punkty));', pattern: '->[^}]*wynik\\.setText', output: ['2','4'],
  },
  {
    title: 'Dwa przyciski, jedna akcja', concept: 'Oddziel napis od komendy',
    text: 'Dwa przyciski mogą mieć ten sam listener. Przez setActionCommand nadaj każdemu stałą komendę. Napis na przycisku możesz potem zmienić bez zmiany logiki.',
    code: 'JButton start = new JButton("Graj");\nstart.setActionCommand("start");\nstart.addActionListener(e -> System.out.println(e.getActionCommand()));',
    question: 'Co wypisze kliknięcie po zmianie napisu na Zagraj?', answers: ['Zagraj', 'start'], why: 'Jawnie przypisana komenda pozostaje taka sama.',
    prompt: 'Napisz jeden ActionListener dla obu przycisków. Komenda dodaj zwiększa wynik o 1, reset zeruje go. Aktualizuj etykietę po obu akcjach. Podłącz listener do obu przycisków przed testem.',
    fields: counter, body: `            JButton plus = new JButton("+1");
            JButton reset = new JButton("Od nowa");
            plus.setActionCommand("dodaj");
            reset.setActionCommand("reset");
            frame.add(plus);
            frame.add(reset);
            // TODO
            plus.doClick();
            plus.doClick();
            System.out.println(wynik.getText());
            reset.doClick();
            System.out.println(wynik.getText());
            plus.doClick();
            System.out.println(wynik.getText());`,
    solution: `ActionListener akcja = e -> {
                if ("dodaj".equals(e.getActionCommand())) punkty++;
                if ("reset".equals(e.getActionCommand())) punkty = 0;
                wynik.setText(String.valueOf(punkty));
            };
            plus.addActionListener(akcja);
            reset.addActionListener(akcja);`,
    pattern: '(?:plus|reset)\\.addActionListener\\s*\\(\\s*(\\w+)\\s*\\)[\\s\\S]*(?:plus|reset)\\.addActionListener\\s*\\(\\s*\\1\\s*\\)', output: ['2','0','1'],
  },
];

export const swingBasicsLearning = {};
export const swingBasics = ['ActionListener bez okna','Od zdarzenia do przycisku'].map((title, index) => {
  const gui = index === 1;
  const group = examples.slice(index * 3, index * 3 + 3);
  const id = gui ? 'swing-buttons' : 'swing-events';
  const objective = gui ? 'Podłącz tę samą logikę do przycisków i odśwież etykietę.' : 'Obsłuż zdarzenie ręcznie, zanim otworzysz okno.';
  return {
    id, title, track:'swing', summary:objective, objective, tips:[objective],
    theory:group.map(ex => ({title:ex.concept,text:ex.text,code:ex.code})),
    tasks:group.map((ex,i) => {
      const key = id + '-' + (i+1);
      const source = (gui ? windowMain : eventMain)(ex.body,ex.fields);
      swingBasicsLearning[key] = {
        title:ex.concept, text:ex.text, code:ex.code, question:ex.question,
        visual:{kind:'flow',nodes:[gui?'JButton':'main','ActionEvent','actionPerformed(e)',gui?'JLabel':'konsola']},
        prediction:{context:ex.text,code:ex.code,quizQuestion:ex.question,options:ex.answers.map((label,j)=>({label,correct:j===(index+i)%2,why:ex.why}))},
        trial:ex.prompt, answer:ex.why,
      };
      return {id:key,title:ex.title,mode:['guided','modified','independent'][i],prompt:ex.prompt,
        mainClass:'Main',runMode:gui?'swing':'events',
        starterFiles:{'Main.java':source},solutionFiles:{'Main.java':source.replace('// TODO',ex.solution)},
        criteria:[ex.prompt,'Konsola po uruchomieniu powinna pokazać kolejno ' + ex.output.join(', ') + '.'],
        checks:[{kind:'regex',value:ex.pattern,label:ex.concept}],
        outputChecks:[{kind:'outputLines',values:ex.output,label:'Wynik po kolejnych zdarzeniach'}],
      };
    }),
  };
});

swingBasics.push(swingLayouts);
Object.assign(swingBasicsLearning,swingLayoutLearning);
