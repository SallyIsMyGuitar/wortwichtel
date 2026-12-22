window.dorf = [
  {
    name: "Wido",
    geschichte: "Wido zieht mit vielen Büchern in sein neues Haus. Draußen wird es schon dunkel.",
    moebel: [
      {
        name: "Lesesessel",
        text: "Ich stelle meinen Lesesessel ans Fenster. Doch meine Bücher sind noch in der Kiste."
      },
      {
        name: "Bücherregal",
        text: "Ich räume alle Bücher ins Regal. Dann lese ich im Sessel eine schöne Geschichte."
      }
    ]
  },
  {
    name: "Mina",
    geschichte: "Mina zieht in ihr neues Haus. Sie möchte dort ein Holzpferd bauen.",
    moebel: [
      {
        name: "Werktisch",
        text: "Ich stelle meinen Werktisch ans Fenster. Dann lege ich mein Werkzeug darauf."
      },
      {
        name: "Hocker",
        text: "Ich setze mich auf den Hocker. Ich baue ein kleines Holzpferd und lächle."
      }
    ]
  },
  {
    name: "Fino",
    geschichte: "Fino zieht in sein neues Haus. Die Reise war lang. Er ist müde, aber glücklich.",
    moebel: [
      {
        name: "Bett",
        text: "Ich stelle mein Bett an die Wand. Doch zum Schlafen fehlt mir noch ein Licht."
      },
      {
        name: "Nachttisch",
        text: "Ich stelle eine Lampe auf den Nachttisch. Dann lege ich mich ins Bett. Gute Nacht!"
      }
    ]
  }
];
// Schmuck für das Dorf: Nach Widos Haus und den Möbeln bringt jede neue Stufe ein Stück.
// x, y (Unterkante) und g (Größe) gelten im Bild von Widos Zuhause (360 × 120).
window.dorfSchmuck = [
  { bild: "🌻", name: "eine Sonnenblume", text: "Sie dreht sich zur Sonne.", x: 70, y: 99, g: 13 },
  { bild: "🍄", name: "ein großer Pilz", text: "Er ist rot mit weißen Punkten.", x: 90, y: 99, g: 13 },
  { bild: "🐌", name: "eine Schnecke", text: "Sie hat ihr Haus dabei.", x: 30, y: 99, g: 13 },
  { bild: "🌷", name: "eine Tulpe", text: "Sie riecht gut.", x: 310, y: 99, g: 13 },
  { bild: "🦔", name: "ein Igel", text: "Er schläft gern im Laub.", x: 138, y: 114, g: 13 },
  { bild: "🐞", name: "ein Marienkäfer", text: "Er bringt uns Glück.", x: 234, y: 99, g: 13 },
  { bild: "🌈", name: "ein Regenbogen", text: "Er leuchtet bunt am Himmel.", x: 108, y: 30, g: 20 },
  { bild: "🐸", name: "ein Frosch", text: "Er quakt am Abend.", x: 58, y: 114, g: 13 },
  { bild: "🍎", name: "ein Apfel", text: "Den teilen wir uns.", x: 38, y: 114, g: 13 },
  { bild: "🐿️", name: "ein Eichhörnchen", text: "Es sucht Nüsse.", x: 302, y: 114, g: 13 },
  { bild: "⛺", name: "ein Zelt", text: "Darin schlafen unsere Gäste.", x: 18, y: 114, g: 13 },
  { bild: "🎈", name: "ein Luftballon", text: "Er tanzt im Wind.", x: 236, y: 44, g: 14 },
  { bild: "🐥", name: "ein Küken", text: "Es piepst den ganzen Tag.", x: 329, y: 99, g: 13 },
  { bild: "🌹", name: "eine Rose", text: "Vorsicht, sie hat Dornen!", x: 253, y: 99, g: 13 },
  { bild: "⚽", name: "ein Ball", text: "Wer spielt mit?", x: 158, y: 115, g: 13 },
  { bild: "🦆", name: "eine Ente", text: "Sie watschelt durch das Dorf.", x: 10, y: 99, g: 13 },
  { bild: "🎃", name: "ein Kürbis", text: "Daraus kochen wir Suppe.", x: 204, y: 115, g: 13 },
  { bild: "🐦", name: "ein Vogel", text: "Er singt am Morgen.", x: 150, y: 22, g: 10 },
  { bild: "🚲", name: "ein Fahrrad", text: "Mina fährt damit zum See.", x: 98, y: 114, g: 13 },
  { bild: "🌵", name: "ein Kaktus", text: "Bitte nicht anfassen!", x: 226, y: 114, g: 13 },
  { bild: "🐱", name: "eine Katze", text: "Sie schnurrt leise.", x: 50, y: 99, g: 13 },
  { bild: "🎁", name: "ein Geschenk", text: "Was ist wohl darin?", x: 340, y: 114, g: 13 },
  { bild: "🐢", name: "eine Schildkröte", text: "Sie hat viel Zeit.", x: 291, y: 99, g: 13 },
  { bild: "🦋", name: "ein Schmetterling", text: "Er fliegt von Blume zu Blume.", x: 222, y: 58, g: 10 },
  { bild: "🍉", name: "eine Melone", text: "Sie ist süß und saftig.", x: 245, y: 114, g: 13 },
  { bild: "🐑", name: "ein Schaf", text: "Es hat warme Wolle.", x: 108, y: 99, g: 13 },
  { bild: "🎸", name: "eine Gitarre", text: "Fino spielt uns ein Lied.", x: 348, y: 99, g: 13 },
  { bild: "🔔", name: "eine Glocke", text: "Sie ruft alle zum Essen.", x: 132, y: 52, g: 11 },
  { bild: "🐰", name: "ein Hase", text: "Er hat lange Ohren.", x: 283, y: 114, g: 13 },
  { bild: "🚀", name: "eine Rakete", text: "Fino will zum Mond.", x: 318, y: 26, g: 14 },
  { bild: "🌳", name: "ein Baum", text: "Er gibt uns Schatten.", x: 272, y: 99, g: 13 },
  { bild: "🐐", name: "eine Ziege", text: "Sie frisst das Gras.", x: 118, y: 114, g: 13 },
  { bild: "🎺", name: "eine Trompete", text: "Mina spielt laut.", x: 126, y: 99, g: 13 },
  { bild: "🦊", name: "ein Fuchs", text: "Er ist sehr schlau.", x: 78, y: 114, g: 13 },
  { bild: "🎂", name: "ein Kuchen", text: "Heute feiern wir!", x: 321, y: 114, g: 13 },
  { bild: "👑", name: "eine Krone", text: "Sie ist für dich. Du liest toll!", x: 264, y: 114, g: 13 },
  { bild: "🦉", name: "eine Eule", text: "Sie passt in der Nacht auf uns auf.", x: 54, y: 54, g: 12 },
  { bild: "🐝", name: "eine Biene", text: "Sie bringt uns süßen Honig.", x: 272, y: 72, g: 10 }
];
