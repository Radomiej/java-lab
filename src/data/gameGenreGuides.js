export const gameGenreGuides = [
  {
    id: 'shooter', title: 'Arena strzelców',
    description: 'Steruj graczem, strzelaj w kierunku ruchu i unikaj pocisków wrogów.',
    steps: [
      {
        chapters: ['g2d.input','g2d.scene'], title: 'Gracz', file: 'GameMain.java', method: 'startRound', lesson: 503, api: 'Camera2D',
        text: 'GameObject to obiekt sceny. Sprite nadaje mu wygląd, CircleCollider2D wyznacza obszar kontaktu, a TopDownCharacterController2D wykonuje ruch. Własny PlayerController czyta klawisze. Kamera Camera2D śledzi gracza.',
        code: `player = createObject("Player").setPosition(320, 180);
player.addComponent(new Sprite(Assets.PLAYER01, 36, 36));
player.addComponent(new CircleCollider2D(12)).layer = Layers.PLAYER;
player.addComponent(new TopDownCharacterController2D());
player.addComponent(new Health(8));
player.addComponent(new PlayerController());

camera = createObject("Camera").addComponent(new Camera2D());
camera.follow(player);`,
        effect: 'Przytrzymaj D. Bohater zostaje na środku, a trawa przesuwa się w lewo.',
      },
      {
        chapters: ['g2d.projectiles'], title: 'Strzał', file: 'PlayerController.java', method: 'onUpdate', lesson: 507, api: 'CharacterController2D',
        text: 'Najpierw move ustawia kierunek z WASD. getDirection() pamięta ostatni niezerowy kierunek, na starcie w prawo. Spacja powtarza strzał po upływie 0,22 s. Pole cooldown odmierza ten czas.',
        code: `body.move(x, y, 150);

cooldown -= delta;
if (keys.isKeyDown(Keys.SPACE) && cooldown <= 0) {
    Vector2 dir = body.getDirection();
    Bullet.fire(gameObject, dir, Layers.ENEMY);
    cooldown = 0.22;
}`,
        effect: 'Naciśnij W i D, puść oba klawisze, potem spację. Biała kreska i pociski wskazują prawy górny róg.',
      },
      {
        chapters: ['g2d.projectile-types'], title: 'Pocisk', file: 'Bullet.java', method: 'fire', lesson: 520, api: 'Projectile2D',
        text: 'Twoja klasa Bullet tworzy pocisk w pozycji strzelca. Wbudowany Projectile2D normalizuje kierunek, pomija właściciela i usuwa pocisk po trafieniu lub po 2 s. targets to warstwa celu. Dla gracza wybierz Layers.ENEMY, dla wroga Layers.PLAYER.',
        code: `Collider2D hitbox = shot.addComponent(new CircleCollider2D(5).asTrigger());
hitbox.layer = Layers.PROJECTILE;
hitbox.mask = targets;

double speed = friendly ? 360 : 135;
Projectile2D flight = shot.addComponent(new Projectile2D(dir.x, dir.y, speed, 2, owner));
flight.hitLayers = targets;`,
        effect: 'Turkusowa kula leci z prędkością 360 px/s. Czerwona leci 135 px/s i przelatuje przez innych wrogów.',
      },
      {
        chapters: ['g2d.waves','g2d.camera'], demo: 'camera', title: 'Spawn', file: 'Spawner.java', method: 'onUpdate', lesson: 509, api: 'Camera2D',
        text: 'Spawner to Twój komponent tworzący wrogów. Dostaje kamerę w konstruktorze. randomOutside(40) losuje punkt świata 40 px za krawędzią widoku. Połowa grafiki ma 16 px, więc cała postać zaczyna poza kadrem.',
        code: `timer -= delta;
if (timer > 0) return;
timer = 2;
if (getGame().findAll("Enemy").size() >= 7) return;

Vector2 point = camera.randomOutside(40);
GameObject enemy = getGame().createObject("Enemy");
enemy.setPosition(point.x, point.y);
enemy.addComponent(new Sprite("slime-red", 32, 32));
enemy.addComponent(new CircleCollider2D(11)).layer = Layers.ENEMY;
enemy.addComponent(new CharacterController2D());
enemy.addComponent(new Health(2));`,
        effect: 'Pierwszy wróg powstaje przy starcie, kolejni co 2 s. Na planszy jest najwyżej siedmiu. Ruszaj się i obserwuj krawędzie.',
      },
      {
        chapters: ['g2d.enemy-tactics','g2d.enemy-ai'], demo: 'distance', title: 'Decyzja AI', file: 'Spawner.java', method: 'onUpdate', lesson: 514, api: 'Brain2D',
        text: 'Brain2D sprawdza reguły od góry. Pierwsze dopasowanie wybiera ruch względem najbliższego gracza. Odległość licz między pozycjami obu obiektów. Na tym samym wrogu zostaw jeden komponent wybierający ruch.',
        code: `Brain2D brain = enemy.addComponent(new Brain2D());
brain.speed = 85;
brain.ifNear(Layers.PLAYER, 90).then(BrainAction.ESCAPE);
brain.ifNear(Layers.PLAYER, 150).then(BrainAction.STOP);
brain.otherwise(Layers.PLAYER, BrainAction.CHASE);`,
        effect: 'Podejdź do wroga, potem się oddal. Do 90 px ucieka, powyżej 90 do 150 px stoi, dalej goni. Bez celu stoi.',
      },
      {
        chapters: ['g2d.weapons'], title: 'Ostrzał', file: 'EnemyGun.java', method: 'onUpdate', lesson: 511, api: 'Vector2',
        text: 'Dodaj własny EnemyGun po Brain2D, żeby odczytać bieżący cel. Odejmij pozycję wroga od pozycji gracza. Wektor aim zawsze wskazuje gracza, nawet gdy wróg ucieka. Bardzo dalekich wrogów usuń, żeby zwolnić miejsce.',
        code: `GameObject target = requireComponent(Brain2D.class).target;
if (target == null) return;
Vector2 aim = new Vector2(target.transform.x - transform.x, target.transform.y - transform.y);
if (aim.length() > 2 * Math.max(Screen.width, Screen.height)) {
    gameObject.destroy();
    return;
}

cooldown -= delta;
if (aim.length() <= 160 && cooldown <= 0) {
    Bullet.fire(gameObject, aim, Layers.PLAYER);
    cooldown = 1.8;
}`,
        effect: 'Zbliż się na 160 px. Wróg strzela najwyżej raz na 1,8 s. Zmień kierunek po strzale, aby uniknąć kuli.',
      },
      {
        chapters: ['g2d.health'], title: 'Trafienie', file: 'Health.java', method: 'onTrigger', lesson: 510, api: 'FloatingText',
        text: 'Własny komponent Health ma osobne HP dla każdej postaci. Trigger wykrywa kontakt bez blokowania ruchu. Po trafieniu odejmij 1 HP i pokaż liczbę nad celem. Przy zerze usuń postać.',
        code: `if (!other.hasComponent(Projectile2D.class) || hp <= 0) return;
hp--;
GameObject popup = getGame().createObject("Damage");
popup.setPosition(transform.x, transform.y - 20);
popup.addComponent(new FloatingText("-1", 0.55, 24));

if (hp == 0) {
    GameMain arena = (GameMain) getGame();
    if (gameObject != arena.player && !arena.player.destroyed) arena.score++;
    gameObject.destroy();
}`,
        effect: 'Traf wroga dwa razy. Znika, a wynik rośnie o 1. Gracz ma 8 HP. Po przegranej naciśnij R.',
      },
    ],
  },
  { id: 'platformer', title: 'Platformówka', description: 'Skacz po platformach, omijaj zagrożenia i doprowadź gracza do mety.', steps: [
    { title: '1. Zbuduj scenę i podłoże', text: 'W GameMain.onCreate utwórz gracza, widoczny prostokąt i collider. Game, GameObject, ShapeRenderer i Collider2D są wbudowane; GameMain jest Twoją klasą.', code: 'GameObject floor = createObject("Floor");\nfloor.setPosition(320, 430);\nfloor.addComponent(new ShapeRenderer(640, 40, "#47715e"));\nfloor.addComponent(new Collider2D(640, 40));', effect: 'Widać i czuć szeroką, nieruchomą platformę na dole sceny.' },
    { title: '2. Dodaj skok i sterowanie', text: 'Wklej pierwszą część do GameMain.onCreate po Floor. PlayerInput jest Twoją klasą; jego pole move dostaje referencję zwróconą przez addComponent. Poniższy onUpdate to kompletna metoda tej klasy: klawisze odczytuje z getGame().input.', code: 'GameObject player = createObject("Player");\nplayer.setPosition(90, 380);\nplayer.addComponent(new ShapeRenderer(28, 36, "#55b8a5"));\nplayer.addComponent(new Collider2D(24, 34));\nPlatformerCharacterController2D move =\n    player.addComponent(new PlatformerCharacterController2D());\nplayer.addComponent(new PlayerInput(move));\n\n// Własna klasa PlayerInput extends Component:\nprivate final PlatformerCharacterController2D move;\npublic PlayerInput(PlatformerCharacterController2D move) { this.move = move; }\n@Override public void onUpdate(double delta) {\n    double x = (getGame().input.isKeyDown(Keys.D) ? 1 : 0)\n             - (getGame().input.isKeyDown(Keys.A) ? 1 : 0);\n    move.walk(x);\n    if (getGame().input.isKeyPressed(Keys.SPACE)) move.jump();\n}', effect: 'A/D ustawia ruch poziomy. Nowe naciśnięcie Spacji wywołuje jump(); kontroler sprawdza możliwość skoku.' },
    { title: '3. Dodaj przeszkodę i cel', text: 'Dodaj platformę boczną oraz obiekt celu z triggerem. Własny komponent Goal reaguje na onTrigger i kończy poziom raz.', code: 'GameObject goal = createObject("Goal");\ngoal.setPosition(570, 370);\ngoal.addComponent(new ShapeRenderer(24, 48, "#ffd166"));\ngoal.addComponent(new Collider2D(24, 48).asTrigger());\ngoal.addComponent(new Goal());', effect: 'Po dotknięciu żółtego celu komponent Goal może wyświetlić ekran zwycięstwa.' },
  ] },
  { id: 'action-rpg', title: 'Action RPG', description: 'Walka w czasie rzeczywistym, przeciwnicy, łupy i rozwój postaci.', steps: [
    { title: '1. Przygotuj arenę i bohatera', text: 'Utwórz mapę z TileMap albo ściany z colliderami. TopDownCharacterController2D porusza bohatera w dwóch osiach; własny PlayerInput wybiera kierunek.', code: 'GameObject hero = createObject("Hero");\nhero.setPosition(320, 240);\nhero.addComponent(new Sprite(Assets.PLAYER01));\nhero.addComponent(new CircleCollider2D(12));\nhero.addComponent(new TopDownCharacterController2D());\nhero.addComponent(new PlayerInput());', effect: 'Bohater porusza się po arenie; grafika i ruch są wbudowane komponenty, PlayerInput jest Twoją klasą.' },
    { title: '2. Dodaj wrogów i zdrowie', text: 'Health i EnemyAI napisz jako własne komponenty. Przeciwnik wybiera cel w EnemyAI, a CharacterController2D wykonuje pościg. onTrigger zadaje obrażenia tylko raz na kontakt.', code: 'GameObject enemy = createObject("Enemy");\nenemy.setPosition(420, 240);\nenemy.addComponent(new Sprite("slime-red"));\nenemy.addComponent(new CircleCollider2D(12));\nenemy.addComponent(new CharacterController2D());\nenemy.addComponent(new Health(3));\nenemy.addComponent(new EnemyAI(hero));', effect: 'Wróg podąża za bohaterem; jego HP i reguły trafienia należą do własnych klas.' },
    { title: '3. Zlicz doświadczenie i łup', text: 'W komponencie Loot ustaw collider jako trigger. Po kontakcie z bohaterem dodaj XP i usuń łup, aby nagroda nie naliczała się ponownie.', code: 'public void onTrigger(GameObject other) {\n    if (!other.hasTag("player")) return;\n    other.requireComponent(PlayerStats.class).addXp(10);\n    gameObject.destroy();\n}', effect: 'Podniesienie klejnotu dodaje 10 XP i usuwa obiekt z mapy.' },
    { title: 'Efekt trafienia: krótka animacja sprite’ów', text: 'SpriteAnimator animuje istniejący Sprite na tym samym obiekcie. Wstaw do GameMain.onCreate po utworzeniu wroga; loop=false zatrzymuje sekwencję. To dwie grafiki efektu, nie pełna animacja postaci; katalog nie zawiera klatek idle/walk.', code: 'GameObject hit = createObject("HitEffect");\nhit.setPosition(420, 240);\nhit.addComponent(new Sprite(Assets.FIREBALL));\nSpriteAnimator animation = hit.addComponent(\n    new SpriteAnimator(new Assets[]{Assets.FIREBALL, Assets.EXPLOSION}, 8));\nanimation.loop = false;', effect: 'Istniejący Sprite zmienia się z FIREBALL na EXPLOSION; sekwencja nie zapętla się.' },
  ] },
  { id: 'survival', title: 'Survival arena', description: 'Przetrwaj fale przeciwników, zbieraj doświadczenie i wybieraj ulepszenia.', steps: [
    { title: '1. Utwórz gracza i zegar rundy', text: 'W GameMain.onCreate utwórz gracza. Game nie jest GameObject i nie ma addComponent, dlatego komponent RoundManager podłącz do osobnego obiektu Round.', code: 'GameObject player = createObject("Player");\nplayer.setPosition(320, 240);\nplayer.addComponent(new Sprite(Assets.PLAYER01));\nplayer.addComponent(new CircleCollider2D(12));\nplayer.addComponent(new TopDownCharacterController2D());\nplayer.addComponent(new PlayerInput());\nGameObject round = createObject("Round");\nround.addComponent(new RoundManager(player));', effect: 'RoundManager działa jako własny komponent obiektu Round, a referencję do Player dostaje w konstruktorze.' },
    { title: '2. Twórz fale wrogów', text: 'Schemat do własnej klasy RoundManager: spawnTimer ustaw na 0 w konstruktorze, player pochodzi z konstruktora, a delta jest parametrem onUpdate. Wroga tworzysz z widocznym Sprite, colliderem i wbudowanym FollowTarget2D.', code: 'private double spawnTimer = 0;\nprivate final GameObject player;\npublic RoundManager(GameObject player) { this.player = player; }\n@Override public void onUpdate(double delta) {\n    spawnTimer -= delta;\n    if (spawnTimer <= 0) {\n        GameObject enemy = getGame().createObject("Enemy");\n        enemy.setPosition(20, 240);\n        enemy.addComponent(new Sprite("slime-red"));\n        enemy.addComponent(new CircleCollider2D(10));\n        enemy.addComponent(new CharacterController2D());\n        enemy.addComponent(new FollowTarget2D(player));\n        spawnTimer = 1.5;\n    }\n}', effect: 'Po pierwszej aktualizacji i następnie co 1,5 s pojawia się widoczny przeciwnik śledzący gracza. Schemat wymaga pól i konstruktora pokazanych wyżej.' },
    { title: '3. Nagroda i wybór ulepszenia', text: 'Schemat do własnego komponentu PlayerStats: stats to this.requireComponent(PlayerStats.class), game to getGame(), a XP i próg są polami własnej klasy. Obiekt UpgradeMenu utwórz wcześniej; setActive(boolean) jest metodą GameObject.', code: 'if (stats.xp >= stats.nextLevelXp) {\n    stats.level++;\n    stats.xp -= stats.nextLevelXp;\n    getGame().pause();\n    getGame().find("UpgradeMenu").setActive(true);\n}', effect: 'Awans wstrzymuje świat i włącza wcześniej utworzony UpgradeMenu.' },
    { title: 'Animuj pocisk lub wybuch', text: 'Do obiektu Effect najpierw dodaj wbudowany Sprite, potem SpriteAnimator. loop=false ustawia jednorazowy efekt; dwie grafiki nie tworzą klatek animacji postaci.', code: 'GameObject effect = createObject("Effect");\neffect.setPosition(320, 220);\neffect.addComponent(new Sprite(Assets.FIREBALL));\nSpriteAnimator animation = effect.addComponent(\n    new SpriteAnimator(new Assets[]{Assets.FIREBALL, Assets.EXPLOSION}, 8));\nanimation.loop = false;', effect: 'Sprite przechodzi z FIREBALL w EXPLOSION; brak klatek idle/walk w katalogu.' },
  ] },
  { id: 'point-and-click', title: 'Point and click', description: 'Wskaż obiekty kursorem, zbieraj przedmioty i rozwiązuj zagadki.', steps: [
    { title: '1. Zbuduj ekran lokacji', text: 'Użyj TileMap jako tła lub dużego Sprite. UI i obiekty świata mają osobne role; lokację oraz Inventory napiszesz samodzielnie.', code: 'GameObject room = createObject("Room");\nroom.addComponent(new Sprite("wood"));\nGameObject clue = createObject("Clue");\nclue.setPosition(250, 210);\nclue.addComponent(new Sprite("chest"));\nclue.addComponent(new Collider2D(36, 30));', effect: 'Na ekranie widać lokację i wskazówkę z obszarem klikalnym.' },
    { title: '2. Odczytaj kliknięcie', text: 'Schemat do własnego komponentu ClickClue. clueCollider jest pobranym wcześniej komponentem clue; kamera to komponent Camera2D na obiekcie Camera utworzonym w onCreate. Bounds opisuje prostokąt collidera.', code: 'if (getGame().input.isMousePressed(InputManager.MOUSE_LEFT)) {\n    Vector2 screen = getGame().input.getPointerPosition();\n    if (screen != null) {\n        GameObject cameraObject = getGame().find("Camera");\n        Camera2D camera = cameraObject.getComponent(Camera2D.class);\n        Vector2 world = camera.screenToWorld(screen);\n        Bounds bounds = clueCollider.getBounds();\n        if (world.x >= bounds.left && world.x <= bounds.right\n                && world.y >= bounds.top && world.y <= bounds.bottom) {\n            inspectClue();\n        }\n    }\n}', effect: 'Kliknięcie wewnątrz obszaru collidera wywołuje własną metodę inspectClue.' },
    { title: '3. Zbieraj przedmioty i zmieniaj lokację', text: 'Własne Inventory przechowuje nazwane przedmioty. onTrigger reaguje na kontakt, a Twoja metoda sprawdza kombinację klucza z drzwiami.', code: 'if (inventory.contains("key") && clicked("Door")) {\n    game.find("Door").destroy();\n    game.find("NextRoom").setActive(true);\n}', effect: 'Kliknięcie drzwi z kluczem odblokowuje przejście do następnej lokacji.' },
  ] },
];

export const arenaGuide = gameGenreGuides.find(guide=>guide.id==='shooter');
