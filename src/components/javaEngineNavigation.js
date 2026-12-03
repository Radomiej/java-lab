const docs = {
  'TopDownCharacterController2D.setRunning': 'Wybiera tryb chodzenia/biegu i przelicza aktualną prędkość. Następne move(x,y) używa walkSpeed albo runSpeed. Jawne move(x,y,speed), walk i run wybierają prędkość niezależnie. isRunning() jest false bez kierunku ruchu.',
  'TopDownCharacterController2D.isWalk': 'Zwraca true dla aktywnego, zadanego ruchu z prędkością chodzenia. Przy biegu zwraca false; sprawdź wtedy isRunning(). Blokująca ściana nie zeruje zadanej prędkości.',
  'TopDownCharacterController2D.isRunning': 'Zwraca true dla aktywnego, zadanego ruchu w trybie biegu; bez ruchu false. Prędkość określa runSpeed, domyślnie 240 px/s.',
  'PlatformerCharacterController2D.jump': 'Skok jest dozwolony tylko przy isGrounded() i aktywnym kontrolerze. Zwraca true, gdy rozpoczął skok, false w powietrzu. jumpSpeed określa początkową szybkość w górę w px/s.',
  'PlatformerCharacterController2D.isGrounded': 'Zwraca true po wykryciu podłoża pod postacią lub dolnej granicy świata. Stan jest aktualizowany po fizyce. Nie ma podwójnego skoku.',
  'PlatformerCharacterController2D.isWalk': 'Zwraca true dla aktywnego, zadanego ruchu poziomego w trybie chodzenia. Samo spadanie/skok nie jest chodzeniem.',
  'PlatformerCharacterController2D.isRunning': 'Zwraca true dla aktywnego, zadanego ruchu poziomego w trybie biegu. Samo spadanie/skok nie jest biegiem.',
  'Sprite.flipX': 'Odbija obraz lewo/prawo względem osi Y. true włącza odbicie. Nie zmienia pozycji, kierunku strzału ani collidera; mnoży renderowaną scale.x przez -1.',
  'Sprite.flipY': 'Odbija obraz góra/dół względem osi X. true włącza odbicie. Nie zmienia pozycji ani collidera; mnoży renderowaną scale.y przez -1. Oba flipy można łączyć.',
  'CharacterController2D.move': 'Ustawia kierunek ruchu (`x`, `y`), nie pozycję. Silnik normalizuje kierunek, więc przekątna nie przyspiesza ruchu. `double speed` określa prędkość w pikselach na sekundę. Wariant bez speed używa 120 px/s. Kierunek (0, 0) zatrzymuje ruch. Silnik uwzględnia delta — nie mnoż kierunku przez czas. Zwraca void.\n\n```java\nrequireComponent(CharacterController2D.class).move(x, y, 120);\n```',
  'Component.requireComponent': 'Pobiera wymagany komponent z tego samego GameObject; nie tworzy nowego. `Class<T> type` określa typ: `CharacterController2D.class` oznacza klasę komponentu, a wynik T jest typu CharacterController2D. Brak komponentu powoduje `IllegalArgumentException`.\n\n```java\nCharacterController2D controller = requireComponent(CharacterController2D.class);\ncontroller.move(x, y, 120);\n```\nWywołanie łańcuchowe najpierw pobiera komponent, następnie uruchamia jego metodę move.',
  getComponent: 'Pobiera komponent podanego typu z obiektu. Zwraca null, jeśli go nie ma. Argument .class określa szukany typ.',
  addComponent: 'Dodaje komponent do obiektu i zwraca dodaną instancję.',
  hasComponent: 'Sprawdza, czy obiekt ma komponent podanego typu. Zwraca boolean.',
  isKeyDown: 'Sprawdza, czy klawisz jest obecnie wciśnięty.',
  createObject: 'Tworzy obiekt gry i dodaje go do sceny.',
  getObjectsWith:'Kopia obiektów posiadających wszystkie wskazane typy komponentów, uporządkowana według ID. Np. getGame().getObjectsWith(Player.class, Collider2D.class). Dodanie i usunięcie komponentu aktualizuje indeks.',
  getObjectsWithTag:'Kopia żywych obiektów z tagiem, uporządkowana według ID. Np. getGame().getObjectsWithTag("enemy").',
  addTag:'addTag(String) dodaje niepusty tag i zwraca GameObject. Tag nie zmienia reguł kontaktu.',
  removeTag:'removeTag(String) usuwa tag; zwraca boolean.',
  hasTag:'hasTag(String) sprawdza tag obiektu; zwraca boolean.',
  getTags:'getTags() zwraca kopię tagów obiektu.',
  setActive:'setActive(boolean) zmienia aktywność, unieważnia cache przestrzenny i po wyłączeniu zwalnia fokus przycisków.',
  setEnabled:'setEnabled(boolean) zmienia aktywność komponentu i po wyłączeniu przycisku zwalnia jego fokus oraz uzbrojenie.',
  onContactEnter:'onContactEnter(ComponentType.class, callback) wywołuje callback raz przy wejściu pary w kontakt. Zwraca Runnable do wypisania nasłuchu; uruchom unsubscribe.run(). Podstawowe onCollision/onTrigger działają w każdej klatce kontaktu.',
  consumeKey:'consumeKey(String) ukrywa klawisz przed pozostałymi odczytami do końca klatki. Button przechwytuje Enter/Space przed aktywacją.',
  consumeMouse:'consumeMouse(button) ukrywa przycisk myszy do końca klatki. Button wywołuje to przed onClick, aby WORLD nie powtórzył akcji UI.',
  remainingLifetime:'Pozostały czas lotu w sekundach. Sweep ostatniej klatki podróżuje tylko przez ten czas; po jego wyczerpaniu pocisk znika.',
  'Physics2D.queryRadius':'queryRadius(x,y,radius,layer) wybiera aktywne zainicjalizowane collidery przecinające koło. Wynik jest uporządkowany według ID.',
  'Physics2D.findNearest':'findNearest(x,y,radius,layer) wybiera po odległości środka spośród kandydatów queryRadius; remis rozstrzyga ID.',
  'Physics2D.refresh':'Odświeża indeks po bezpośrednich zmianach pól Java wewnątrz WORLD. setPosition/setActive/setEnabled unieważniają go automatycznie.',
  'Tweens.position': 'Animuje pozycję środka do x/y. seconds to czas w sekundach. Zwraca Tween z easing (linear/smooth) i cancel(). Nowa animacja zastępuje poprzednią tej właściwości.',
  'Tweens.scale': 'Animuje scale.x/y do podanych wartości. seconds to czas w sekundach; 0 ustawia wynik od razu. Zwraca Tween z easing i cancel(). Skala obrazu nie zmienia collidera.',
  'Tweens.rotation': 'Animuje rotation do kąta radians w radianach. seconds to czas w sekundach. Zwraca Tween z easing i cancel().',
  'Tweens.shake': 'Wstrząsa obrazem: strength w pikselach, seconds w sekundach. Nie zmienia pozycji fizycznej. Zwraca Tween; cancel() usuwa offset bez dryfu.',
  'Tween.cancel': 'Zatrzymuje tween i usuwa jego komponent. Pozycja/skala/obrót pozostają aktualne; shake usuwa tylko własny wkład do visualOffset.',
  'Camera2D.shake': 'Wstrząsa renderowanymi sprite’ami: strength w pikselach, seconds w sekundach. Nie zmienia colliderów, pozycji ani HUD.',
  'Camera2D.stopShake': 'Kończy shake kamery; zachowuje offsetX/offsetY i śledzony cel.',
  'ObstacleAvoidance2D.steer': 'Zwraca skorygowany kierunek x/y przy pobliskich colliderach. lookAhead podaj w pikselach, weight to waga korekty. Nie wyszukuje drogi w labiryncie.',
  'Physics2D.overlaps': 'Test geometrii koło–koło, koło–prostokąt lub AABB–AABB, bez emisji kontaktów. Obrót i skala sprite’a nie zmieniają kształtu collidera.',
  onDrawBackground: 'Rysowanie komponentu przed grafiką świata. Dobry hook do tła i ścieżek.',
  onDrawUI: 'Rysowanie po fizyce i sprite’ach. Odczytaj aktualne punkty/zdrowie i narysuj HUD.',
};

const classDocs={
  KeyPressed:'Callback Runnable raz na początek naciśnięcia. new KeyPressed(Keys.W, () -> getGame().debug = true). W/w są równoważne. enabled=false wyłącza binding.',
  KeyDoublePressed:'Callback Runnable po dwóch naciśnięciach z puszczeniem klawisza pomiędzy. maxDelaySeconds=0.3 s czasu gry. Udana para resetuje licznik.',
  NoneOfKeysPressed:'Callback w każdej klatce, gdy żaden z klawiszy String[] nie jest trzymany. Użyj do setRunning(false) po puszczeniu WASD.',
  TopDownCharacterController2D:'Ruch X/Y bez grawitacji, automatyczny flipX. walk(x,y), run(x,y), stop(). walkSpeed=120, runSpeed=240 px/s. isWalk()/isRunning() sprawdzają aktualny ruch; klawisze obsługuje komponent ucznia.',
  PlatformerCharacterController2D:'Ruch poziomy, grawitacja i skok. walk(x), run(x), jump() zwraca false bez podłoża. isGrounded(), isWalk(), isRunning(). Najlepiej używać prostokątnych colliderów; move ignoruje Y.',
  Sprite:'Grafika obiektu: texture to nazwa tekstury, width/height to rozmiar w pikselach. flipX odbija lewo/prawo, flipY góra/dół. Obrót i skala należą do Transform; collider pozostaje niezależny.',
  CircleCollider2D:'Kołowy collider. radius: dodatni, skończony promień w pikselach świata. Środek to transform.x/y. isTrigger=true daje kontakt bez blokowania. Skala sprite’a nie zmienia promienia.',
  TileMap:'Komponent tła: texture to klucz atlasu (np. grass); tileSize to rozmiar kafelka w pikselach, minimum 8. Nie tworzy colliderów.',
  FollowTarget2D:'AI podążania: target z tej samej gry, speed w px/s, stopDistance w px. Wymaga CharacterController2D. Brak aktywnego celu zatrzymuje ruch.',
  FleeTarget2D:'AI ucieczki: target to zagrożenie, speed w px/s, safeDistance w px. Wymaga CharacterController2D.',
  FlankTarget2D:'AI flankowania: target, speed w px/s, radius w px i clockwise. Zbliża się do promienia i obiega cel.',
  Steering2D:'Baza AI. Jeden aktywny generator kierunku na obiekt; ObstacleAvoidance2D może korygować ruch.',
  ObstacleAvoidance2D:'Lokalne omijanie colliderów: lookAhead w px, weight to siła korekty. Nie gwarantuje przejścia labiryntu.',
  Projectile2D:'Pocisk: direction, speed w px/s, remainingLifetime w sekundach, owner, hitLayers, maxHits i hits. Dodaje kontroler i kołowy trigger; pomija owner i znika po maxHits lub upływie życia. Własne obrażenia piszesz w onTrigger.',
  Tween:'Animacja: property, easing (linear/smooth), completed. cancel() zatrzymuje animację, a shake usuwa offset.',
  Tweens:'Fabryka position, scale, rotation i shake. Czasy w sekundach. Nowy tween tej samej właściwości zastępuje poprzedni.',
  Camera2D:'offsetX/offsetY przesuwają renderowane sprite’y. shake(strength,seconds), stopShake(). Tło ekranowe i HUD pozostają nieruchome.',
};

export function resolveEngineSymbol(sources, model, position) {
  sources = typeof sources === 'function' ? sources() : sources;
  const token = model?.getWordAtPosition(position);
  if (!token) return null;
  const word = token.word;
  const file = `${word}.java`;
  if (Object.hasOwn(sources, file)) {
    const line = sources[file].split('\n').findIndex(text => new RegExp(`\\b(class|interface)\\s+${word}\\b`).test(text)) + 1;
    return {file, word, line:line || 1, column:1, signatures:[]};
  }
  const content = model.getValue?.() ?? '';
  const text = model.getLineContent?.(position.lineNumber) ?? '';
  const prefix = text.slice(0, (token.startColumn ?? text.indexOf(word) + 1) - 1);
  let owner = prefix.match(/(?:requireComponent|getComponent)\s*\(\s*(\w+)\.class\s*\)\s*\.\s*$/)?.[1];
  if (!owner) {
    const receiver = prefix.match(/(\w+)\s*\.\s*$/)?.[1];
    if (receiver) {
      if (Object.hasOwn(sources, `${receiver}.java`)) owner = receiver;
      else if (receiver === 'gameObject' && /extends\s+Component\b/.test(content)) owner = 'GameObject';
      else owner = content.match(new RegExp(`\\b(\\w+)\\s+${receiver}\\b`))?.[1];
    } else {
      const currentClass=content.match(/\bclass\s+(\w+)/)?.[1];
      owner=Object.hasOwn(sources,`${currentClass}.java`)?currentClass:content.match(/\bclass\s+\w+\s+extends\s+(\w+)/)?.[1]??currentClass;
    }
  }
  const visited = new Set();
  while (owner && Object.hasOwn(sources, `${owner}.java`) && !visited.has(owner)) {
    visited.add(owner);
    const targetFile = `${owner}.java`;
    const matches = sources[targetFile].split('\n').flatMap((text, index) => {
      const declaration=text.trim().replace(/^(?:@\w+(?:\([^)]*\))?\s*)+/,'');
      const method=!/^(?:return|throw|if|for|while|switch|new)\b/.test(declaration)
        && declaration.match(/^(?:(?:public|protected|private|static|final|abstract|synchronized|native|default)\s+)*(?:[\w$<>?,.\[\]]+\s+)?[\w$]+\s*\([^)]*\)/)?.[0];
      const signature = (method
        || declaration.match(/^(?:public|protected)\s+.*?\([^)]*\)/)?.[0])
        ?? text.trim().match(/^(?:public|protected)\s+[^{}()]+;/)?.[0];
      return signature && new RegExp(`\\b${word}\\b`).test(signature)
        ? [{line:index + 1,column:text.indexOf(word) + 1,signature}] : [];
    });
    if (matches.length) return {file:targetFile,owner,word,line:matches[0].line,column:matches[0].column,signatures:matches.map(item => item.signature)};
    owner = sources[targetFile].match(/\bextends\s+(\w+)/)?.[1];
  }
  return null;
}

export function createEngineDefinitionProvider(sources, getModel, ownsModel = () => true) {
  return {
    provideDefinition(model, position) {
      if (!ownsModel(model)) return null;
      const symbol = resolveEngineSymbol(sources, model, position);
      if (!symbol) return null;
      return {uri:getModel(symbol.file).uri,range:{startLineNumber:symbol.line,startColumn:symbol.column,endLineNumber:symbol.line,endColumn:symbol.column + symbol.word.length}};
    },
  };
}

export function createEngineHoverProvider(sources, ownsModel = () => true) {
  return {provideHover(model, position) {
    if (!ownsModel(model)) return null;
    const symbol = resolveEngineSymbol(sources, model, position);
    if (!symbol) return null;
    const token = model.getWordAtPosition(position);
    return {range:{startLineNumber:position.lineNumber,endLineNumber:position.lineNumber,startColumn:token.startColumn,endColumn:token.endColumn},
      contents:[{value:`\`\`\`java\n${symbol.signatures.join('\n') || symbol.word}\n\`\`\``},
        {value:docs[`${symbol.owner}.${symbol.word}`] ?? docs[symbol.word] ?? classDocs[symbol.word] ?? `Źródło: ${symbol.file}. Ctrl+klik lub F12 otwiera definicję. Pliki projektu można edytować.`}]};
  }};
}
