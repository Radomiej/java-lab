export const trackOrder = ["fundamentals", "objects", "inheritance", "algorithms", "game-dev", "playground", "swing"];

export const tracks = {
  playground: {id:'playground',label:'Playground',shortLabel:'Własna gra',description:'Własna gra w Javie.',accent:'#e58a69',icon:'06'},
  swing: {id:'swing',label:'Swing GUI',shortLabel:'Swing',description:'Od ActionListener bez okna do formularzy INF.04.',accent:'#6b9fd8',icon:'07'},
  fundamentals: {
    id: "fundamentals",
    label: "Fundamenty",
    shortLabel: "Podstawy",
    description: "Od pierwszego maina do metod i pętli.",
    accent: "#25b8a7",
    icon: "01",
  },
  objects: {
    id: "objects",
    label: "Obiekty",
    shortLabel: "OOP I",
    description: "Klasy, konstruktory, pola i kompozycja.",
    accent: "#7ab8ff",
    icon: "02",
  },
  inheritance: {
    id: "inheritance",
    label: "Dziedziczenie",
    shortLabel: "OOP II",
    description: "Polimorfizm, overriding i bezpieczne wyjątki.",
    accent: "#dcb86b",
    icon: "03",
  },
  algorithms: {
    id: "algorithms",
    label: "Algorytmy",
    shortLabel: "Algo",
    description: "Sortowanie, wyszukiwanie i rekurencja — klasyczne algorytmy.",
    accent: "#9d7bd8",
    icon: "04",
  },
  "game-dev": {
    id: "game-dev",
    label: "Game Dev w Javie",
    shortLabel: "GAME",
    description: "GameObjecty, komponenty i pierwsza gra w przeglądarce.",
    accent: "#e58a69",
    icon: "05",
  },
};
