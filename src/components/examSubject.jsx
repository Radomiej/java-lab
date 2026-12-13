import { createTeaVMRunner } from '../services/teavmRunner.js';

export const title = 'JavaLab · Wyniki turnieju';
export const tasks = [
  {
    id:'tournament-points', lessonTitle:'Punkty za rundę',
    prompt:'Metoda punkty przyjmuje liczbę wygranych i remisów. Zwróć 3 punkty za każdą wygraną i 1 za każdy remis.',
    method:'punkty(int wygrane, int remisy)', sample:'punkty(2, 1)',
    cases:[['0, 0',0],['1, 2',5],['4, 0',12],['0, 3',3]],
    hint:'Pomnóż liczbę wygranych przez wartość zwycięstwa, a potem dolicz remisy.',
  },
  {
    id:'tournament-cut', lessonTitle:'Próg awansu',
    prompt:'Do finału wchodzi zawodnik z co najmniej 10 punktami. Zwróć 1, gdy awansuje, lub 0 w przeciwnym razie.',
    method:'awans(int wynik)', sample:'awans(10)',
    cases:[['9',0],['10',1],['17',1],['0',0]],
    hint:'Porównaj przypadki 9, 10 i 11. Sprawdź, do której grupy należy sam próg.',
  },
  {
    id:'tournament-total', lessonTitle:'Suma punktów',
    prompt:'Zwróć łączną liczbę punktów ze wszystkich rund w tablicy. Dla pustej tablicy wynikiem jest 0.',
    method:'suma(int[] rundy)', sample:'suma(new int[]{3, 1, 0})',
    cases:[['new int[]{}',0],['new int[]{2,3,7}',12],['new int[]{8}',8],['new int[]{1,0,1,2}',4]],
    hint:'Utwórz licznik przed pętlą. Wynik zwróć dopiero po przejściu całej tablicy.',
  },
  {
    id:'tournament-count', lessonTitle:'Liczba finalistów',
    prompt:'Zwróć liczbę zawodników z wynikiem co najmniej 10. Każdy element tablicy jest wynikiem innego zawodnika.',
    method:'finalisci(int[] wyniki)', sample:'finalisci(new int[]{8, 10, 14})',
    cases:[['new int[]{}',0],['new int[]{9,10,11,0}',2],['new int[]{10,10,19}',3],['new int[]{1,9}',0]],
    hint:'Zwiększaj licznik tylko dla wyników spełniających warunek awansu.',
  },
].map(task => ({ ...task, file:'Main.java',
  starter:`public class Main {
    public static int ${task.method} {
        // Uzupełnij obliczenia
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(${task.sample});
    }
}` }));

export async function evaluate(task, code, submit, signal) {
  const runner = createTeaVMRunner({ publishWorker:false });
  try {
    const files = { 'Main.java':code };
    if (submit) {
      const name = task.method.split('(')[0];
      const calls = task.cases.map(([args]) => `System.out.println(Main.${name}(${args}));`);
      files['JavaTest.java'] = `public class JavaTest { public static void main(String[] args) {
        ${calls.join('\n')}
      }}`;
    }
    const result = await runner.run({ files, mode:'console', mainClass:submit ? 'JavaTest' : 'Main' }, { signal });
    const failure = result.error || result.diagnostics?.map(d => d.message).join(' ') || 'Sprawdź składnię kodu.';
    if (!submit) return { output: result.ok ? result.output || 'Brak tekstu w konsoli.' : failure };
    if (!result.ok) return { passed:false, message:failure };
    const expected = task.cases.map(([,value]) => value).join('\n');
    return { passed:result.output?.trim().replaceAll('\r','') === expected, message:'Metoda zwróciła błędny wynik dla danych testowych.' };
  } finally { runner.dispose(); }
}

export function Preview({ output }) { return <pre aria-label="Konsola">{output}</pre>; }
