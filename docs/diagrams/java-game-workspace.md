Layer: APIs & backend logic · touched: Frontend, Database & storage, Error tracking · root cause in: generated Java imports and stale tab snapshots

# JavaLab — GameDev, zadania i własny projekt

Model dla ba3bcf6, 2026-12-13. Wspólny przegląd fix-states-review z WebLabem. Runda 1 REVISE — równoległy zapis, usunięcie pliku i późne wyniki. Runda 2 ACCEPT — Web Locks, kontrola usunięć i mapowanie względem konkretnej kompilacji.

Uczeń otwiera zadanie przez hash i wybiera plik w Monaco. Własny projekt i kurs mają osobne klucze v1. Asystent sprawdza kopię projektu, bez uruchamiania sceny. Backend nie kompiluje kodu. Każda karta ma osobny worker. Wspólny kod w gameWorkspace.js i teavmRunner.js obsługuje sprawdzanie, grę i asystenta. useLocalStorage.js odpowiada za oba rodzaje zapisów. useCourseProgress zachowuje lokalną trasę, useGamePlayground pilnuje poprawności projektu.

```mermaid
stateDiagram-v2
  [*] --> Kurs
  Kurs --> Projekt: wybór ścieżki
  Projekt --> Kurs: powrót
  Kurs --> Edycja
  Projekt --> Edycja
  Edycja --> Kompilacja: RUN
  Kompilacja --> Edycja: błąd lub zmiana zadania
  Kompilacja --> Gra: poprawny kod
  Gra --> Edycja: zmiana kodu
  Edycja --> TylkoWKarcie: pamięć zablokowana
  TylkoWKarcie --> Edycja: kolejny zapis
```

```mermaid
sequenceDiagram
  actor U as Uczeń
  participant E as Edytor
  participant R as Runner
  participant W as TeaVM
  participant S as localStorage
  U->>E: Zmiana
  E->>S: Odczyt i zapis w blokadzie
  U->>R: RUN z kopią plików
  R->>W: Pakiet i importy
  W-->>R: Wynik dla id
  alt błąd
    R-->>E: Numer w pliku ucznia albo sam komunikat
  else sukces
    R-->>E: Wynik lub gra
  end
```

```mermaid
classDiagram
  App --> TeaVMRunner
  TutorInspection --> TeaVMRunner
  TeaVMRunner --> GameWorkspace
  GameWorkspace : editorDiagnostic()
  CourseProgress --> LocalStorage
  GamePlayground --> LocalStorage
```

```mermaid
erDiagram
  COURSE ||--o{ TASK : contains
  TASK ||--o{ FILE : saves
  PLAYGROUND ||--|{ FILE : contains
  SNAPSHOT ||--o{ DIAGNOSTIC : matches
```

```mermaid
journey
  title Kontrola kodu
  section Uczeń
    Otwiera dwie karty: 5: Uczeń
    Edytuje dwa pliki: 4: Uczeń
    Odczytuje numer linii: 5: Uczeń
    Poprawia kod i uruchamia: 5: Uczeń
```

```mermaid
flowchart LR
  TabA --> Lock
  TabB --> Lock
  Lock --> Record
  TabA --> WorkerA
  TabB --> WorkerB
```

Dwie karty w Chromium o szerokości 760 px. Przed poprawką zmiana PlayerController.java wymazywała edycję GameMain.java. Po poprawce oba komentarze pozostały w zapisie, a po przeładowaniu widoczny był także komentarz z pierwszej karty.

```mermaid
flowchart LR
  Source --> Package
  Package --> Wildcard
  Wildcard --> Compiler
  Compiler --> Match
  Match --> Editor
  Match --> NoLine
```

gameWorkspace.js dodaje pakiet i import, source-path.js rozwija import na klasy. W prawdziwym TeaVM missingSymbol() w linii 10 dawało 73. Po zmianie dwie równoległe kompilacje wskazały 10 i 11 zgodnie z treścią plików.

| Warstwa | Wpływ i sprawdzenie |
|---|---|
| Frontend | Monaco nie odsyła aktualizacji zewnętrznej jako własnej edycji. Dwie karty Chromium. |
| API | Sprawdzenie, gra i inspekcja. teavmRunner.test.js, tutorInspection.test.js. |
| Storage | Karty zachowują trasy. Testy useCourseProgress i useGamePlayground sprawdzają blokadę, usunięcie, reset i awarię zapisu. |
| Auth | Lokalna karta ucznia, bez zmiany uprawnień. |
| Hosting | Bez zmian. |
| Compute | Workery działają osobno. |
| CI | Testy uruchamiane sekwencyjnie. |
| Security | Brak nowego transportu danych. |
| Rate limiting | Bez zmian. |
| Cache | Surowe wyniki workera przypisane do kopii plików danego uruchomienia. |
| Scaling | Web Locks w tym samym originie. |
| Error tracking | Wygenerowane linie i nieznane pliki nie dostają numeru z edytora. teavmRunner.test.js. |
| Recovery | Odczyt po odświeżeniu i ponowienie zapisu po błędzie. |

Testy lokalne nie korzystają z serwera zapisu, więc 404 i 409 nie mają zastosowania. Jednoczesna edycja tego samego pliku zachowuje ostatni zapis. Bez Web Locks dostępny jest odczyt przed zapisem, bez gwarancji atomowości. Brak synchronizacji tekstu w czasie rzeczywistym. Zamknięcie karty przed wykonaniem oczekującego zapisu może utracić ostatnią zmianę.
