export function formatJavaRuntimeError(error, javaMessage='') {
  const raw = typeof error === 'string' ? error : `${error?.message || error}\n${error?.stack || ''}`;
  const content=javaMessage||(typeof error==='string'?error:error?.message||String(error));
  const explanations=[
    [/dereferencing a null pointer|NullPointerException/i,'NullPointerException: użyto wartości null. Sprawdź wynik find() lub getComponent(); obiekt mógł nie istnieć albo zostać usunięty.'],
    [/ArrayIndexOutOfBoundsException|IndexOutOfBoundsException/i,'Indeks poza zakresem: sprawdź indeks oraz długość tablicy lub listy. Pierwszy element ma indeks 0.'],
    [/ArithmeticException|integer divide by zero/i,'Błąd działania arytmetycznego: sprawdź, czy nie dzielisz liczby całkowitej przez zero.'],
    [/NumberFormatException/i,'Nie można odczytać liczby z tekstu. Sprawdź dane przekazane do parseInt lub parseDouble.'],
    [/ClassCastException/i,'Rzutowanie na niezgodny typ. Sprawdź rzeczywisty typ obiektu przed rzutowaniem.'],
    [/StackOverflowError|maximum call stack/i,'Przepełniony stos: sprawdź rekurencję i warunek jej zakończenia.'],
    [/UnsupportedOperationException/i,'Ta operacja nie jest obsługiwana. Sprawdź dokumentację wywołanej metody.'],
  ];
  const hint=explanations.find(([pattern])=>pattern.test(content))?.[1];
  const message=content.split('\n').filter(line=>!/^\s*at\s/.test(line)&&!line.includes('wasm://')&&!line.includes('http://')&&!line.includes('https://')).join('\n').replace(/^RuntimeError:\s*/,'').replace(/\bjava\.lang\./g,'').replace(/^IllegalStateException:\s*(?=Obiekt )/,'').trim();
  const wasm=[...raw.matchAll(/\bat\s+lab\.([\w$]+)::([\w$]+)/g)].find(match=>!match[2].includes('_$caller')&&match[1]!=='GameLauncher');
  const java=[...raw.matchAll(/\bat\s+(?:lab\.)?([\w$]+)\.([\w$]+)\(([^():]+\.java):(\d+)\)/g)].find(match=>match[1]!=='GameLauncher');
  const context=content.match(/→\s*([\w$]+)\.(\w+)\(\)/);
  const location=java?`Miejsce w kodzie Java: ${java[3]}, linia ${java[4]} — ${java[2]}().`:wasm?`Miejsce w kodzie Java: ${wasm[1]}.java — ${wasm[2]}().`:context?`Miejsce w kodzie Java: ${context[1].split('$')[0]}.java — ${context[2]}().`:'';
  return [message||'Program przerwał wykonanie bez opisu błędu.',hint,!message.includes('Miejsce w kodzie Java:')&&location].filter(Boolean).join('\n');
}

export function readJavaError(app) {
  try { return String(app?.exports?.errorText?.()||''); } catch { return ''; }
}
