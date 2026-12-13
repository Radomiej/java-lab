const examples = [
  {
    title:'List · Kolejność', concept:'Lista pamięta każde znalezisko',
    text:'List<String> to lista napisów. ArrayList jest jedną z jej implementacji. Metoda add dopisuje element na końcu. Indeksy zaczynają się od zera, więc get(1) odczytuje drugi element.',
    code:'List<String> trasa = new ArrayList<>();\ntrasa.add("Las");\ntrasa.add("Port");\ntrasa.add("Las");\nSystem.out.println(trasa.get(1));',
    question:'Co wypisze get(1) po trzech odwiedzinach?', answers:['Las','Port','3'], correct:1,
    why:'Las zajmuje pozycje 0 i 2. Pod indeksem 1 jest Port.',
    prompt:'Dopisz do plecaka ponownie klucz. Następnie wypisz drugi przedmiot, a w nowym wierszu liczbę wszystkich znalezisk. Użyj get i size.',
    setup:'List<String> plecak = new ArrayList<>();\n        plecak.add("klucz");\n        plecak.add("rubin");',
    solution:'plecak.add("klucz");\n        System.out.println(plecak.get(1));\n        System.out.println(plecak.size());',
    output:['rubin','3'], pattern:'plecak\\s*\\.\\s*get\\s*\\(',
  },
  {
    title:'Set · Unikalność', concept:'Zbiór przechowuje różne wartości',
    text:'Set<String> przechowuje każdą wartość tylko raz. Przy próbie dodania duplikatu add zwraca false. HashSet nie gwarantuje kolejności. Użyj contains, aby sprawdzić, czy wartość jest w zbiorze.',
    code:'Set<String> miejsca = new HashSet<>();\nmiejsca.add("Las");\nmiejsca.add("Port");\nSystem.out.println(miejsca.add("Las"));',
    question:'Co zwróci druga próba dodania Lasu?', answers:['false','true','2'], correct:0,
    why:'Las już jest w zbiorze. Zawartość się nie zmieniła, więc add zwraca false.',
    prompt:'Dziennik ma liczyć rodzaje przedmiotów. Zamień listę rodzajów na zbiór. Zachowaj gotową pętlę i sprawdzenie obecności rubinu.',
    setup:'String[] plecak = {"klucz", "rubin", "klucz"};',
    start:'List<String> rodzaje = new ArrayList<>();',
    solution:'Set<String> rodzaje = new HashSet<>();',
    end:'for (String rzecz : plecak) {\n            rodzaje.add(rzecz);\n        }\n        System.out.println(rodzaje.size());\n        System.out.println(rodzaje.contains("rubin"));',
    output:['2','true'],pattern:'(?:Hash)?Set\\s*<',
  },
  {
    title:'Map · Licznik', concept:'Mapa łączy nazwę z liczbą sztuk',
    text:'W Map<String, Integer> kluczem jest napis, a wartością liczba całkowita. getOrDefault odczytuje wartość lub zwraca podaną liczbę, gdy klucza brakuje. put zapisuje nową wartość pod kluczem. Samo put nie dodaje liczb.',
    code:'Map<String, Integer> wizyty = new HashMap<>();\nwizyty.put("Las", 2);\nwizyty.put("Las", 5);\nSystem.out.println(wizyty.get("Las"));',
    question:'Ile wizyt zapisano pod kluczem Las?', answers:['7','2','5'], correct:2,
    why:'Drugie put zastępuje 2 liczbą 5. Aby zliczać, odczytaj poprzednią wartość i zwiększ ją o jeden.',
    prompt:'W pętli policz sztuki każdego przedmiotu. Gdy nazwa pojawia się po raz pierwszy, zacznij od zera. Zapisz zwiększony licznik w mapie. Przewidź, który wiersz wyniku zmieni się po dodaniu kolejnego rubinu.',
    setup:'String[] plecak = {"klucz", "rubin", "klucz", "mapa", "klucz"};\n        Map<String, Integer> sztuki = new HashMap<>();\n        for (String rzecz : plecak) {',
    solution:'    int ile = sztuki.getOrDefault(rzecz, 0);\n            sztuki.put(rzecz, ile + 1);',
    end:'}\n        System.out.println(sztuki.get("klucz"));\n        System.out.println(sztuki.get("rubin"));\n        System.out.println(sztuki.get("mapa"));',
    output:['3','1','1'],pattern:'sztuki\\s*\\.\\s*(?:put|merge|compute)\\s*\\(',
  },
];

function files(ex, edit) {
  return {'Main.java':`import java.util.*;

public class Main {
    public static void main(String[] args) {
        ${[ex.setup,edit,ex.end].filter(Boolean).join('\n        ')}
    }
}
`};
}

export const collectionLearning = {};
export const collections = {
  id:'fundamentals-05', track:'fundamentals', title:'Kolekcje w Javie',
  summary:'Lista, zbiór i mapa na przykładzie plecaka.',
  objective:'Dobierz strukturę do pytania o kolejność, unikalność lub liczbę sztuk.',
  tips:['Przed wyborem struktury zdecyduj, co ma się stać z duplikatem.'],
  theory:examples.map(e=>({title:e.concept,text:e.text,code:e.code,result:e.answers[e.correct]})),
  tasks:examples.map((e,i)=>{
    const id='collections-'+['list','set','map'][i];
    collectionLearning[id]={
      title:e.concept,text:e.text,code:e.code,question:e.question,trial:e.prompt,answer:e.why,
      visual:{kind:'flow',nodes:[['0 · Las','1 · Port','2 · Las'],['Las','Port','Las już jest'],['Las → 2','Las → 5']][i]},
      prediction:{context:'Prześledź trasę gracza i przewidź wynik przed uruchomieniem programu.',code:e.code,quizQuestion:e.question,
        options:e.answers.map((label,j)=>({label,correct:j===e.correct,why:e.why}))},
    };
    return {id,title:e.title,mode:['guided','modified','independent'][i],prompt:e.prompt,mainClass:'Main',
      starterFiles:files(e,e.start || (i===2?'    // TODO Zaktualizuj licznik bieżącego przedmiotu.':'// TODO Dodaj przedmiot i wypisz wyniki.')),
      solutionFiles:files(e,e.solution),criteria:[e.prompt,'Oczekiwane wiersze wyniku — '+e.output.join(', ')],
      checks:[{kind:'regex',value:e.pattern,label:e.concept}],
      outputChecks:[{kind:'outputLines',values:e.output,label:'Wyniki dla podanego plecaka'}]};
  }),
};
