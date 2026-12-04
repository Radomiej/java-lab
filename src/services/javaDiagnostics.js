export function diagnosticsText(diagnostics=[]) {
 return diagnostics.map(diagnostic=>{
  const message=String(diagnostic.message||'Nieznany błąd kompilatora.');
  const hints=[
   [/cannot find symbol/i,'Nie znaleziono nazwy. Sprawdź pisownię klasy, metody lub zmiennej oraz importy.'],
   [/does not override abstract method|is not abstract and does not override/i,'Brakuje wymaganej metody interfejsu lub klasy bazowej. Wygeneruj jej implementację i zachowaj typ wyniku oraz parametry.'],
   [/does not override or implement/i,'Ta metoda nie pasuje do deklaracji w interfejsie lub klasie bazowej. Sprawdź nazwę i typy parametrów przy @Override.'],
   [/incompatible types/i,'Niezgodne typy: wynik lub argument ma inny typ, niż wymaga to miejsce w kodzie.'],
   [/cannot be applied to given types|no suitable (?:method|constructor)/i,'Nie pasują argumenty wywołania. Sprawdź ich liczbę, kolejność i typy.'],
   [/might not have been initialized/i,'Zmienna nie ma jeszcze wartości. Przypisz ją przed użyciem.'],
   [/non-static .*static context/i,'Ta metoda lub zmienna należy do obiektu. Najpierw utwórz albo pobierz instancję.'],
   [/missing return statement/i,'Brakuje return. Metoda musi zwrócić wartość zgodną z typem wyniku.'],
   [/should be declared in a file named/i,'Nazwa publicznej klasy musi pasować do nazwy pliku Java.'],
   [/(?:';'|'}'|'\)'|'\(') expected|reached end of file while parsing/i,'Błąd składni: sprawdź średnik i domknięcie nawiasów przy wskazanej linii oraz tuż przed nią.'],
  ];
  const hint=hints.find(([pattern])=>pattern.test(message))?.[1];
  const location=diagnostic.fileName?`${diagnostic.fileName}${diagnostic.lineNumber?`, linia ${diagnostic.lineNumber}`:''}: `:'';
  return `${location}${hint?hint+'\nKompilator: ':''}${message}`;
 }).join('\n\n');
}
