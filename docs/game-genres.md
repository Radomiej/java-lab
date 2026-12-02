# Poradniki: cztery gatunki gier

Wszystkie przykłady korzystają z lokalnego `shared/lab-game-v2`. Wbudowane `Game`, `GameObject`, renderery, collidery, kontrolery i `SpriteAnimator` dostarczają mechanikę podstawową. `GameMain` jest klasą sceny ucznia; `PlayerInput`, `Health`, `EnemyAI`, `Loot`, `Goal`, `RoundManager`, `PlayerStats` i `Inventory` to przykładowe klasy własne, które należy utworzyć w projekcie. Fragmenty oznaczone „schemat” wymagają wymienionych pól, konstruktora i obiektów wcześniej utworzonych w scenie. Obiekt `Round` jest osobnym `GameObject`; to Game, a nie obiekt, nie ma `addComponent`. Pełne krótkie sekwencje kodu i ich widoczne skutki są w Dokumentacja → Jak tworzyć gry.

## Platformówka

1. W `GameMain.onCreate` utwórz `Floor`, dodaj `ShapeRenderer` i `Collider2D`; utwórz `Player` z colliderem i rendererem.
2. Do gracza dodaj `PlatformerCharacterController2D`. Własny `PlayerInput` zachowuje referencję kontrolera i odczytuje A/D przez `getGame().input.isKeyDown(...)`; różnica wartości daje kierunek `x` dla `walk(x)`. Nowe naciśnięcie `Keys.SPACE` wywołuje `jump()`.
3. Dodaj boczne platformy i `Goal` z colliderem trigger. Własny `Goal` obsłuży `onTrigger` i zakończy poziom.

Efekt: postać ląduje na platformach, skacze po pojedynczym wciśnięciu i kończy poziom po dotknięciu celu. `delta` jest w sekundach; kontroler wykonuje ruch i grawitację.

## Action RPG w stylu Diablo II

1. Utwórz arenę, bohatera ze `Sprite`, `CircleCollider2D` i `TopDownCharacterController2D`; własny `PlayerInput` mapuje klawisze na kierunek.
2. Dodaj przeciwnika z `CharacterController2D`; własny `EnemyAI` wybiera bohatera jako cel, a `Health` przechowuje HP. Atak i kontakt z colliderem zmniejszają HP.
3. Łup z colliderem trigger obsługuje własny `Loot`: przy kontakcie zwiększa XP w `PlayerStats` i usuwa siebie przez `destroy()`. Po awansie własny system pokazuje ulepszenia.

## Survival arena / Vampire Survivors

1. Zacznij od sterowanego bohatera, areny i własnego `RoundManager` z czasem rundy. Dołącz go do `createObject("Round")`, nie do Game.
2. Własny `RoundManager` odejmuje `delta` od `spawnTimer`; przy wartości ≤0 tworzy widocznego przeciwnika (`Sprite`, collider), `FollowTarget2D(player)` i resetuje timer.
3. Pokonani przeciwnicy tworzą kryształy XP. Własny `PlayerStats` nalicza poziomy; `getGame().pause()` zatrzymuje świat podczas wyboru ulepszenia, a wcześniej utworzone menu włącza przez `setActive(true)`.

Efekt: rosnąca liczba przeciwników wymusza ruch i zarządzanie ulepszeniami. Użyj `delta` do timerów, by częstotliwość nie zależała od liczby klatek.

## Point and click

1. Zbuduj lokację z `TileMap` albo `Sprite`, a obiektom interaktywnym dodaj collidery.
2. Utwórz `Camera` GameObject z komponentem `Camera2D`. Własny komponent sprawdza `getGame().input.isMousePressed(InputManager.MOUSE_LEFT)`, pobiera `getPointerPosition()` i przelicza ekran na świat przez kamerę pobraną z `getGame().find("Camera").getComponent(Camera2D.class)`.
3. Porównaj punkt z granicami `collider.getBounds()`. Własny `Inventory` przechowuje przedmioty; połączenie klucza z drzwiami odblokowuje kolejną lokację.

Efekt: kliknięcie obiektu uruchamia dialog, zbieranie przedmiotu lub sprawdzenie zagadki. Pozycja myszy może być `null`, zanim wskaźnik poruszy się nad canvasem.

## Efekty graficzne

Wbudowany `SpriteAnimator` przyjmuje klatki i FPS oraz animuje `Sprite` na tym samym GameObject; pole `loop` ustaw na `false` dla jednorazowego efektu. Dostępne grafiki `Assets.FIREBALL` i `Assets.EXPLOSION` mogą stworzyć prostą sekwencję dwóch obrazów. To efekt pocisku/wybuchu, a nie pełna animacja postaci. Katalog nie zawiera zestawu klatek idle/walk, więc nie należy udawać animacji chodzenia bohatera.
