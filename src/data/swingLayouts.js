const buttons = `JPanel akcje = new JPanel();
        akcje.add(new JButton("Anuluj"));
        akcje.add(new JButton("Zapisz"));`;
const fields = `JPanel pola = new JPanel();
        pola.add(new JLabel("Imię"));
        pola.add(new JTextField(10));
        pola.add(new JLabel("Klasa"));
        pola.add(new JTextField(10));`;

const exercises = [
  {
    title:'Pasek przycisków', concept:'FlowLayout — wyrównanie grupy',
    text:'Panel układa przyciski w kolejności dodawania. Wolne miejsce może zostawić po lewej, po prawej lub po obu stronach. Po wyrównaniu podajesz dwa odstępy. Pierwszy jest poziomy, drugi pionowy.',
    code:'panel.setLayout(new FlowLayout(FlowLayout.CENTER, 12, 4));',
    question:'Czy po przesunięciu grupy w prawo Zapisz będzie pierwszym przyciskiem?',
    choices:['Tak, kolejność się odwróci','Nie, pierwszy pozostanie Anuluj'], correct:1,
    why:'Wyrównanie przesuwa grupę. Kolejność nadal wynika z wywołań add.',
    prompt:'W panelu akcje przesuń oba przyciski do prawej krawędzi. Ustaw odstęp poziomy na 8 px, pionowy zostaw bez zmian.',
    body:buttons+'\n        // TODO\n        frame.add(akcje, BorderLayout.SOUTH);',
    start:'akcje.setLayout(new FlowLayout(FlowLayout.LEFT, 4, 4));',
    solution:'akcje.setLayout(new FlowLayout(FlowLayout.RIGHT, 8, 4));',
    test:`FlowLayout f = (FlowLayout) akcje.getLayout();
        System.out.println(f.getAlignment() == FlowLayout.RIGHT && f.getHgap() == 8 && f.getVgap() == 4);`,
    pattern:'(?:new\\s+FlowLayout|setAlignment)\\s*\\(\\s*FlowLayout\\s*\\.\\s*RIGHT',
  },
  {
    title:'Dwie pary pól', concept:'GridLayout — równe komórki',
    text:'Pierwszy argument podaje liczbę wierszy, drugi liczbę kolumn. Przy ustalonej liczbie wierszy Java oblicza potrzebną liczbę kolumn z liczby elementów. Wypełnia wiersze od lewej.',
    code:'panel.setLayout(new GridLayout(1, 4, 8, 8));',
    question:'Dokąd trafi trzeci element po rozłożeniu czterech elementów w dwóch wierszach?',
    choices:['Na początek drugiego wiersza','Na koniec pierwszego wiersza'],correct:0,
    why:'Pierwsza para zajmuje cały pierwszy wiersz. Trzeci element rozpoczyna drugą parę.',
    prompt:'Zostaw gotowy pasek przycisków. W panelu pola ustaw dwa wiersze po dwie komórki. Każda etykieta ma być po lewej stronie swojego pola. Zachowaj odstępy 8 px.',
    body:buttons+'\n        akcje.setLayout(new FlowLayout(FlowLayout.RIGHT, 8, 4));\n        frame.add(akcje, BorderLayout.SOUTH);\n        '+fields+'\n        // TODO\n        frame.add(pola, BorderLayout.CENTER);',
    start:'pola.setLayout(new GridLayout(1, 4, 8, 8));',
    solution:'pola.setLayout(new GridLayout(2, 2, 8, 8));',
    test:`GridLayout g = (GridLayout) pola.getLayout();
        System.out.println(g.getRows() == 2 && g.getColumns() == 2 && g.getHgap() == 8 && g.getVgap() == 8);`,
    pattern:'GridLayout\\s*\\(\\s*2\\s*,\\s*2',
  },
  {
    title:'Złóż formularz', concept:'BorderLayout — panel w regionie',
    text:'Okno dzieli przestrzeń na górę, dół, boki i środek. Każdy region mieści jeden komponent. Cały panel z przyciskami jest dla okna jednym komponentem.',
    code:'okno.add(menu, BorderLayout.WEST);',
    question:'Która część formularza powinna przejąć wolne miejsce po powiększeniu okna?',
    choices:['Pasek przycisków na dole','Panel z polami w środku'],correct:1,
    why:'CENTER dostaje pozostałe miejsce. NORTH i SOUTH zachowują preferowaną wysokość.',
    prompt:'Dodaj do okna trzy gotowe komponenty. Umieść tytul na górze, pola w środku i akcje na dole. Każdemu wskaż region w wywołaniu frame.add.',
    body:'JLabel tytul = new JLabel("Zgłoszenie", SwingConstants.CENTER);\n        '+fields+'\n        pola.setLayout(new GridLayout(2, 2, 8, 8));\n        '+buttons+'\n        akcje.setLayout(new FlowLayout(FlowLayout.RIGHT, 8, 4));\n        // TODO',
    start:'',solution:'frame.add(tytul, BorderLayout.NORTH);\n        frame.add(pola, BorderLayout.CENTER);\n        frame.add(akcje, BorderLayout.SOUTH);',
    test:`BorderLayout b = (BorderLayout) frame.getContentPane().getLayout();
        System.out.println(b.getLayoutComponent(BorderLayout.NORTH) == tytul
            && b.getLayoutComponent(BorderLayout.CENTER) == pola
            && b.getLayoutComponent(BorderLayout.SOUTH) == akcje);`,
    pattern:'frame\\s*\\.\\s*add\\s*\\(',
  },
];

function source(ex, edit) {
  return `import javax.swing.*;
import java.awt.*;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Formularz");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setSize(340, 220);
        frame.setLayout(new BorderLayout());
        ${ex.body.replace('// TODO',edit)}
        frame.setVisible(true);

        // Kontrola układu
        ${ex.test}
    }
}
`;
}

export const swingLayoutLearning = {};
export const swingLayouts = {
  id:'swing-layouts', title:'Układy okna Swing', track:'swing',
  objective:'Połącz przyciski, pola i nagłówek w jeden formularz.',
  summary:'Od paska przycisków do formularza z zagnieżdżonymi panelami.',
  tips:['Najpierw rozrysuj regiony okna. Potem dobierz układ dla każdego panelu.'],
  theory:exercises.map(({concept:title,text,code})=>({title,text,code})),
  tasks:exercises.map((ex,i)=>{
    const id = 'swing-layouts-'+(i+1);
    swingLayoutLearning[id] = {
      title:ex.concept,text:ex.text,code:ex.code,question:ex.question,trial:ex.prompt,answer:ex.why,
      visual:{kind:'flow',nodes:['Okno','Panel',ex.concept.split(' ')[0],'Komponenty']},
      prediction:{context:ex.text,code:ex.code,quizQuestion:ex.question,
        options:ex.choices.map((label,j)=>({label,correct:j===ex.correct,why:ex.why}))},
    };
    return {id,title:ex.title,mode:['guided','modified','independent'][i],prompt:ex.prompt,
      mainClass:'Main',runMode:'swing',criteria:[ex.prompt,'Po uruchomieniu kontrola układu wypisuje true.'],
      starterFiles:{'Main.java':source(ex,'// TODO '+ex.prompt+'\n        '+ex.start).replace(/ +\n/g,'\n')},
      solutionFiles:{'Main.java':source(ex,ex.solution)},
      checks:[{kind:'regex',value:ex.pattern,label:ex.concept}],
      outputChecks:[{kind:'outputLines',values:['true'],label:'Sprawdź rozmieszczenie i odstępy.'}],
    };
  }),
};
