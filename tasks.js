// Aufgaben für Wortwichtel.
// level: Bereich (1 Silben, 2 Wörter, 3 Sätze). stufe: Lesestufe im Bereich.
// type: anfang, bildsilbe, silben, wortbild, bildwort, satzbild, janein, luecke, text.
// Ohne type gilt: Stufe 1 anfang, Stufe 2 wortbild, Stufe 3 satzbild.
// correct ist ein nullbasierter Index in choices. Jede Kombination aus level und prompt nur einmal verwenden.

window.lesestufen = {
  1: ["Erste Silben", "Neue Buchstaben", "Silbe zum Bild", "Silben genau lesen", "Silbe zum Bild",
      "Zwei Silben", "Drei Silben", "Au, Ei, Eu und Sch"],
  2: ["Einfache Wörter", "Kurze Wörter", "Genau lesen", "Au, Ei und Eu", "Sch und Ch", "Genau lesen",
      "Ie, Ä, Ö und Ü", "Bl, St, Sp und Fr", "Genau lesen", "Lange Wörter", "Lange Wörter genau lesen", "Pf, ck, ß und x"],
  3: ["Kurze Sätze", "Zählen", "Stimmt das?", "Wer macht was?", "Welches Wort fehlt?", "Stimmt das?",
      "Zwei Sätze", "Welches Wort fehlt?", "Stimmt das?", "Wer bin ich?", "Welches Wort fehlt?",
      "Kleine Texte", "Kleine Texte", "Stimmt das?", "Geschichten aus dem Wald"]
};

window.tasks = [
  // ---------- Silben ----------
  // 1: M, L, N, R, S
  { level: 1, stufe: 1, prompt: "Ma", choices: ["Lampe", "Mama", "Oma"], correct: 1 },
  { level: 1, stufe: 1, prompt: "So", choices: ["Apfel", "Sofa", "Kiste"], correct: 1 },
  { level: 1, stufe: 1, prompt: "Ro", choices: ["Nase", "Rose", "Lupe"], correct: 1 },
  { level: 1, stufe: 1, prompt: "Lu", choices: ["Dose", "Kino", "Lupe"], correct: 2 },
  { level: 1, stufe: 1, prompt: "Na", choices: ["Nase", "Rabe", "Hose"], correct: 0 },
  { level: 1, stufe: 1, prompt: "Ra", choices: ["Lupe", "Hose", "Rabe"], correct: 2 },
  // 2: B, D, T, K, F
  { level: 1, stufe: 2, prompt: "Ba", choices: ["Banane", "Sonne", "Tasse"], correct: 0 },
  { level: 1, stufe: 2, prompt: "Ti", choices: ["Tasse", "Maus", "Tiger"], correct: 2 },
  { level: 1, stufe: 2, prompt: "Ka", choices: ["Kanu", "Kiste", "Lampe"], correct: 0 },
  { level: 1, stufe: 2, prompt: "Fe", choices: ["Fisch", "Feder", "Oma"], correct: 1 },
  { level: 1, stufe: 2, prompt: "Ki", choices: ["Rose", "Kino", "Dose"], correct: 1 },
  { level: 1, stufe: 2, prompt: "Do", choices: ["Dose", "Nase", "Kino"], correct: 0 },
  // 3: Silbe zum Bild
  { level: 1, stufe: 3, type: "bildsilbe", prompt: "🌹", choices: ["Ra", "Ro", "Ru"], correct: 1, hint: "Das ist eine Rose. Sprich langsam: Ro-se." },
  { level: 1, stufe: 3, type: "bildsilbe", prompt: "🍌", choices: ["Ba", "Bo", "Bi"], correct: 0, hint: "Das ist eine Banane. Sprich langsam: Ba-na-ne." },
  { level: 1, stufe: 3, type: "bildsilbe", prompt: "🍉", choices: ["Mo", "Mi", "Me"], correct: 2, hint: "Das ist eine Melone. Sprich langsam: Me-lo-ne." },
  { level: 1, stufe: 3, type: "bildsilbe", prompt: "🍅", choices: ["Ta", "To", "Tu"], correct: 1, hint: "Das ist eine Tomate. Sprich langsam: To-ma-te." },
  { level: 1, stufe: 3, type: "bildsilbe", prompt: "🐯", choices: ["Ti", "Ta", "To"], correct: 0, hint: "Das ist ein Tiger. Sprich langsam: Ti-ger." },
  { level: 1, stufe: 3, type: "bildsilbe", prompt: "🦙", choices: ["Li", "Lo", "La"], correct: 2, hint: "Das ist ein Lama. Sprich langsam: La-ma." },
  // 4: H, W, P, G, Z, Mu
  { level: 1, stufe: 4, prompt: "Ho", choices: ["Hase", "Hose", "Rose"], correct: 1 },
  { level: 1, stufe: 4, prompt: "Wa", choices: ["Wagen", "Wolke", "Nase"], correct: 0 },
  { level: 1, stufe: 4, prompt: "Pi", choices: ["Pirat", "Pudel", "Kino"], correct: 0 },
  { level: 1, stufe: 4, prompt: "Ga", choices: ["Igel", "Gurke", "Gabel"], correct: 2 },
  { level: 1, stufe: 4, prompt: "Ze", choices: ["Zahn", "Zebra", "Hefe"], correct: 1 },
  { level: 1, stufe: 4, prompt: "Mu", choices: ["Mama", "Musik", "Nudel"], correct: 1 },
  // 5: Silbe zum Bild
  { level: 1, stufe: 5, type: "bildsilbe", prompt: "🐰", choices: ["Ho", "Ha", "Hu"], correct: 1, hint: "Das ist ein Hase. Sprich langsam: Ha-se." },
  { level: 1, stufe: 5, type: "bildsilbe", prompt: "☁️", choices: ["Wo", "Wa", "We"], correct: 0, hint: "Das ist eine Wolke. Sprich langsam: Wol-ke." },
  { level: 1, stufe: 5, type: "bildsilbe", prompt: "🦓", choices: ["Za", "Zo", "Ze"], correct: 2, hint: "Das ist ein Zebra. Sprich langsam: Ze-bra." },
  { level: 1, stufe: 5, type: "bildsilbe", prompt: "🍝", choices: ["Na", "Nu", "No"], correct: 1, hint: "Das sind Nudeln. Sprich langsam: Nu-deln." },
  { level: 1, stufe: 5, type: "bildsilbe", prompt: "🧀", choices: ["Kä", "Ka", "Ke"], correct: 0, hint: "Das ist Käse. Sprich langsam: Kä-se." },
  { level: 1, stufe: 5, type: "bildsilbe", prompt: "🎸", choices: ["Ga", "Gu", "Gi"], correct: 2, hint: "Das ist eine Gitarre. Sprich langsam: Gi-tar-re." },
  // 6: Zwei Silben zu einem Wort
  { level: 1, stufe: 6, type: "silben", prompt: "Sofa", choices: ["🛏️", "🛋️", "🪑"], correct: 1 },
  { level: 1, stufe: 6, type: "silben", prompt: "Hose", choices: ["👖", "👕", "🧦"], correct: 0 },
  { level: 1, stufe: 6, type: "silben", prompt: "Lupe", choices: ["🔑", "✂️", "🔍"], correct: 2 },
  { level: 1, stufe: 6, type: "silben", prompt: "Kamel", choices: ["🐘", "🐫", "🦒"], correct: 1 },
  { level: 1, stufe: 6, type: "silben", prompt: "Tiger", choices: ["🐯", "🦁", "🐱"], correct: 0 },
  { level: 1, stufe: 6, type: "silben", prompt: "Rose", choices: ["🌻", "🌳", "🌹"], correct: 2 },
  // 7: Drei Silben zu einem Wort
  { level: 1, stufe: 7, type: "silben", prompt: "Tomate", choices: ["🍎", "🍅", "🥕"], correct: 1 },
  { level: 1, stufe: 7, type: "silben", prompt: "Melone", choices: ["🍉", "🍋", "🍇"], correct: 0 },
  { level: 1, stufe: 7, type: "silben", prompt: "Papagei", choices: ["🐦", "🐧", "🦜"], correct: 2 },
  { level: 1, stufe: 7, type: "silben", prompt: "Rakete", choices: ["✈️", "🚀", "🚁"], correct: 1 },
  { level: 1, stufe: 7, type: "silben", prompt: "Telefon", choices: ["☎️", "📺", "📷"], correct: 0 },
  { level: 1, stufe: 7, type: "silben", prompt: "Karotte", choices: ["🍆", "🌽", "🥕"], correct: 2 },
  // 8: Au, Ei, Eu, Sch, Ä, Ö
  { level: 1, stufe: 8, prompt: "Au", choices: ["Oma", "Auto", "Esel"], correct: 1 },
  { level: 1, stufe: 8, prompt: "Ei", choices: ["Eimer", "Esel", "Igel"], correct: 0 },
  { level: 1, stufe: 8, prompt: "Eu", choices: ["Ente", "Uhu", "Eule"], correct: 2 },
  { level: 1, stufe: 8, prompt: "Schu", choices: ["Schule", "Schaf", "Sofa"], correct: 0 },
  { level: 1, stufe: 8, prompt: "Kä", choices: ["Kanu", "Käfer", "Kino"], correct: 1 },
  { level: 1, stufe: 8, prompt: "Mö", choices: ["Mofa", "Mama", "Möwe"], correct: 2 },

  // ---------- Wörter ----------
  // 1: Einfache Wörter
  { level: 2, stufe: 1, prompt: "Lama", choices: ["🐄", "🐷", "🦙"], correct: 2, focus: "La", hint: "Wer hat einen langen Hals?" },
  { level: 2, stufe: 1, prompt: "Nase", choices: ["👂", "👃", "👁️"], correct: 1, focus: "Na", hint: "Womit riechst du?" },
  { level: 2, stufe: 1, prompt: "Igel", choices: ["🦔", "🐰", "🐢"], correct: 0, focus: "I", hint: "Wer hat Stacheln?" },
  { level: 2, stufe: 1, prompt: "Banane", choices: ["🍌", "🍎", "🍇"], correct: 0, focus: "Ba", hint: "Was ist gelb und krumm?" },
  { level: 2, stufe: 1, prompt: "Oma", choices: ["👶", "👵", "👦"], correct: 1, focus: "O", hint: "Wer hat graue Haare?" },
  { level: 2, stufe: 1, prompt: "Sofa", choices: ["🛏️", "🚪", "🛋️"], correct: 2, focus: "So", hint: "Worauf sitzt du gemütlich?" },
  // 2: Kurze Wörter
  { level: 2, stufe: 2, prompt: "Hund", choices: ["🐱", "🐭", "🐶"], correct: 2, focus: "H", hint: "Wer bellt?" },
  { level: 2, stufe: 2, prompt: "Mond", choices: ["☀️", "🌳", "🌙"], correct: 2, focus: "Mo", hint: "Was ist nachts am Himmel?" },
  { level: 2, stufe: 2, prompt: "Sonne", choices: ["🌙", "☀️", "☁️"], correct: 1, focus: "Son", hint: "Was scheint am Tag?" },
  { level: 2, stufe: 2, prompt: "Ente", choices: ["🦆", "🐱", "🐶"], correct: 0, focus: "E", hint: "Wer sagt quak?" },
  { level: 2, stufe: 2, prompt: "Ball", choices: ["🎈", "⚽", "🎁"], correct: 1, focus: "B", hint: "Womit spielst du Fußball?" },
  { level: 2, stufe: 2, prompt: "Zelt", choices: ["🏠", "🏰", "⛺"], correct: 2, focus: "Z", hint: "Worin schläfst du beim Zelten?" },
  // 3: Genau lesen
  { level: 2, stufe: 3, type: "bildwort", prompt: "🐶", choices: ["Hand", "Hund", "Mund"], correct: 1, hint: "Lies den zweiten Buchstaben genau." },
  { level: 2, stufe: 3, type: "bildwort", prompt: "✋", choices: ["Hund", "Wand", "Hand"], correct: 2, hint: "Lies den ersten und den zweiten Buchstaben genau." },
  { level: 2, stufe: 3, type: "bildwort", prompt: "🐭", choices: ["Maus", "Haus", "Mais"], correct: 0, hint: "Lies den Anfang und die Mitte genau." },
  { level: 2, stufe: 3, type: "bildwort", prompt: "🏠", choices: ["Hose", "Haus", "Maus"], correct: 1, hint: "Lies den ersten Buchstaben genau." },
  { level: 2, stufe: 3, type: "bildwort", prompt: "👄", choices: ["Mond", "Hund", "Mund"], correct: 2, hint: "Lies den zweiten Buchstaben genau." },
  { level: 2, stufe: 3, type: "bildwort", prompt: "🌙", choices: ["Mond", "Mund", "Mohn"], correct: 0, hint: "Lies das ganze Wort bis zum Ende." },
  // 4: Au, Ei, Eu
  { level: 2, stufe: 4, prompt: "Maus", choices: ["🐘", "🐭", "🐻"], correct: 1, focus: "au", hint: "Wer piepst?" },
  { level: 2, stufe: 4, prompt: "Auto", choices: ["🚲", "🚗", "🚌"], correct: 1, focus: "Au", hint: "Was hat vier Räder?" },
  { level: 2, stufe: 4, prompt: "Baum", choices: ["🌳", "🌸", "🌵"], correct: 0, focus: "au", hint: "Was hat einen Stamm und viele Blätter?" },
  { level: 2, stufe: 4, prompt: "Eis", choices: ["🍰", "🍪", "🍦"], correct: 2, focus: "Ei", hint: "Was ist kalt und süß?" },
  { level: 2, stufe: 4, prompt: "Eule", choices: ["🦅", "🦉", "🐧"], correct: 1, focus: "Eu", hint: "Wer ruft nachts uhu?" },
  { level: 2, stufe: 4, prompt: "Feuer", choices: ["💧", "❄️", "🔥"], correct: 2, focus: "eu", hint: "Was ist heiß und brennt?" },
  // 5: Sch und Ch
  { level: 2, stufe: 5, prompt: "Fisch", choices: ["🐟", "🐦", "🐸"], correct: 0, focus: "sch", hint: "Wer hat Flossen?" },
  { level: 2, stufe: 5, prompt: "Schaf", choices: ["🐄", "🐑", "🐷"], correct: 1, focus: "Sch", hint: "Wer hat weiche Wolle?" },
  { level: 2, stufe: 5, prompt: "Schuh", choices: ["🧦", "🧤", "👟"], correct: 2, focus: "Sch", hint: "Was ziehst du an die Füße?" },
  { level: 2, stufe: 5, prompt: "Buch", choices: ["📖", "✏️", "🎒"], correct: 0, focus: "ch", hint: "Was kannst du lesen?" },
  { level: 2, stufe: 5, prompt: "Kuchen", choices: ["🍞", "🍰", "🧀"], correct: 1, focus: "ch", hint: "Was gibt es am Geburtstag?" },
  { level: 2, stufe: 5, prompt: "Schnecke", choices: ["🐛", "🐞", "🐌"], correct: 2, focus: "Sch", hint: "Wer trägt ein Haus auf dem Rücken?" },
  // 6: Genau lesen
  { level: 2, stufe: 6, type: "bildwort", prompt: "🐑", choices: ["Schal", "Schaf", "Schiff"], correct: 1, hint: "Lies das Ende vom Wort genau." },
  { level: 2, stufe: 6, type: "bildwort", prompt: "🚢", choices: ["Schiff", "Schaf", "Schuh"], correct: 0, hint: "Lies den Buchstaben nach Sch genau." },
  { level: 2, stufe: 6, type: "bildwort", prompt: "🍦", choices: ["Ei", "Eins", "Eis"], correct: 2, hint: "Lies das ganze Wort bis zum Ende." },
  { level: 2, stufe: 6, type: "bildwort", prompt: "🌳", choices: ["Bauch", "Baum", "Bein"], correct: 1, hint: "Lies das Ende vom Wort genau." },
  { level: 2, stufe: 6, type: "bildwort", prompt: "📖", choices: ["Buch", "Bach", "Bauch"], correct: 0, hint: "Lies die Mitte vom Wort genau." },
  { level: 2, stufe: 6, type: "bildwort", prompt: "🦉", choices: ["Beule", "Keule", "Eule"], correct: 2, hint: "Lies den Anfang vom Wort genau." },
  // 7: Ie, Ä, Ö, Ü
  { level: 2, stufe: 7, prompt: "Biene", choices: ["🦋", "🐝", "🐞"], correct: 1, focus: "ie", hint: "Wer summt und macht Honig?" },
  { level: 2, stufe: 7, prompt: "Löwe", choices: ["🦁", "🐯", "🐻"], correct: 0, focus: "ö", hint: "Wer hat eine Mähne?" },
  { level: 2, stufe: 7, prompt: "Käse", choices: ["🥚", "🍞", "🧀"], correct: 2, focus: "ä", hint: "Was hat oft Löcher?" },
  { level: 2, stufe: 7, prompt: "Brief", choices: ["📦", "✉️", "📱"], correct: 1, focus: "ie", hint: "Was kommt mit der Post?" },
  { level: 2, stufe: 7, prompt: "Schlüssel", choices: ["🔑", "🔒", "✂️"], correct: 0, focus: "ü", hint: "Womit schließt du die Tür auf?" },
  { level: 2, stufe: 7, prompt: "Tür", choices: ["🛏️", "🪑", "🚪"], correct: 2, focus: "ü", hint: "Wodurch gehst du ins Haus?" },
  // 8: Bl, St, Sp, Br, Fr, Kr
  { level: 2, stufe: 8, prompt: "Blume", choices: ["🌳", "⭐", "🌸"], correct: 2, focus: "Bl", hint: "Was hat bunte Blütenblätter?" },
  { level: 2, stufe: 8, prompt: "Stern", choices: ["⭐", "🌙", "☀️"], correct: 0, focus: "St", hint: "Was funkelt nachts am Himmel?" },
  { level: 2, stufe: 8, prompt: "Spinne", choices: ["🐜", "🕷️", "🐝"], correct: 1, focus: "Sp", hint: "Wer hat acht Beine?" },
  { level: 2, stufe: 8, prompt: "Brot", choices: ["🧀", "🥨", "🍞"], correct: 2, focus: "Br", hint: "Was isst du mit Butter?" },
  { level: 2, stufe: 8, prompt: "Frosch", choices: ["🐸", "🐢", "🐊"], correct: 0, focus: "Fr", hint: "Wer ist grün und hüpft?" },
  { level: 2, stufe: 8, prompt: "Krone", choices: ["🎩", "👑", "💍"], correct: 1, focus: "Kr", hint: "Was trägt ein König?" },
  // 9: Genau lesen
  { level: 2, stufe: 9, type: "bildwort", prompt: "⭐", choices: ["Stein", "Stern", "Stier"], correct: 1, hint: "Lies den Buchstaben nach St genau." },
  { level: 2, stufe: 9, type: "bildwort", prompt: "🐸", choices: ["Frosch", "Fisch", "Frost"], correct: 0, hint: "Lies das Ende vom Wort genau." },
  { level: 2, stufe: 9, type: "bildwort", prompt: "👑", choices: ["Kröte", "Kanne", "Krone"], correct: 2, hint: "Lies die Mitte vom Wort genau." },
  { level: 2, stufe: 9, type: "bildwort", prompt: "🍞", choices: ["Boot", "Brot", "Brett"], correct: 1, hint: "Lies den zweiten Buchstaben genau." },
  { level: 2, stufe: 9, type: "bildwort", prompt: "🕷️", choices: ["Spinne", "Spitze", "Sonne"], correct: 0, hint: "Lies die Mitte vom Wort genau." },
  { level: 2, stufe: 9, type: "bildwort", prompt: "🌸", choices: ["Blase", "Bluse", "Blume"], correct: 2, hint: "Lies das Ende vom Wort genau." },
  // 10: Lange Wörter
  { level: 2, stufe: 10, prompt: "Schneemann", choices: ["⛄", "🎄", "🧤"], correct: 0, focus: "Schnee", hint: "Wen baust du im Winter?" },
  { level: 2, stufe: 10, prompt: "Regenschirm", choices: ["👓", "☂️", "🧤"], correct: 1, focus: "Regen", hint: "Was hält den Regen ab?" },
  { level: 2, stufe: 10, prompt: "Marienkäfer", choices: ["🐝", "🦋", "🐞"], correct: 2, focus: "käfer", hint: "Wer ist rot mit schwarzen Punkten?" },
  { level: 2, stufe: 10, prompt: "Sonnenblume", choices: ["🌻", "🌹", "🌷"], correct: 0, focus: "Sonnen", hint: "Welche Blume ist groß und gelb?" },
  { level: 2, stufe: 10, prompt: "Feuerwehr", choices: ["🚑", "🚒", "🚓"], correct: 1, focus: "Feuer", hint: "Wer löscht das Feuer?" },
  { level: 2, stufe: 10, prompt: "Schmetterling", choices: ["🐛", "🐦", "🦋"], correct: 2, focus: "Schmetter", hint: "Wer hat bunte Flügel?" },
  // 11: Lange Wörter genau lesen
  { level: 2, stufe: 11, type: "bildwort", prompt: "🚑", choices: ["Kinderwagen", "Krankenwagen", "Lastwagen"], correct: 1, hint: "Lies den ersten Teil vom Wort genau." },
  { level: 2, stufe: 11, type: "bildwort", prompt: "🌻", choices: ["Sonnenblume", "Sonnenbrille", "Sonnenschein"], correct: 0, hint: "Lies den zweiten Teil vom Wort genau." },
  { level: 2, stufe: 11, type: "bildwort", prompt: "🐞", choices: ["Mistkäfer", "Maikäfer", "Marienkäfer"], correct: 2, hint: "Lies den ersten Teil vom Wort genau." },
  { level: 2, stufe: 11, type: "bildwort", prompt: "⛄", choices: ["Schneeball", "Schneemann", "Schneeflocke"], correct: 1, hint: "Lies den zweiten Teil vom Wort genau." },
  { level: 2, stufe: 11, type: "bildwort", prompt: "🚒", choices: ["Feuerwehr", "Feuerwerk", "Feuerstein"], correct: 0, hint: "Lies das Ende vom Wort genau." },
  { level: 2, stufe: 11, type: "bildwort", prompt: "🧸", choices: ["Eisbär", "Braunbär", "Teddybär"], correct: 2, hint: "Lies den ersten Teil vom Wort genau." },
  // 12: Pf, ck, ß, x, V
  { level: 2, stufe: 12, prompt: "Apfel", choices: ["🍐", "🍎", "🍒"], correct: 1, focus: "pf", hint: "Was ist rund, rot und wächst am Baum?" },
  { level: 2, stufe: 12, prompt: "Glocke", choices: ["🔔", "🎺", "🥁"], correct: 0, focus: "ck", hint: "Was läutet ding dong?" },
  { level: 2, stufe: 12, prompt: "Pferd", choices: ["🐄", "🐑", "🐴"], correct: 2, focus: "Pf", hint: "Auf wem kannst du reiten?" },
  { level: 2, stufe: 12, prompt: "Fuß", choices: ["✋", "🦶", "👂"], correct: 1, focus: "ß", hint: "Worauf stehst du?" },
  { level: 2, stufe: 12, prompt: "Vogel", choices: ["🐦", "🐟", "🐛"], correct: 0, focus: "V", hint: "Wer hat Federn und fliegt?" },
  { level: 2, stufe: 12, prompt: "Taxi", choices: ["🚌", "🚂", "🚕"], correct: 2, focus: "x", hint: "Welches Auto ist gelb und fährt dich gegen Geld?" },

  // ---------- Sätze ----------
  // 1: Kurze Sätze
  { level: 3, stufe: 1, prompt: "Der Ball ist rot.", choices: ["🔴", "🟡", "🔵"], correct: 0, focus: "rot", hint: "Welche Farbe hat der Ball?" },
  { level: 3, stufe: 1, prompt: "Der Ball ist blau.", choices: ["🟡", "🔵", "🔴"], correct: 1, focus: "blau", hint: "Welche Farbe hat der Ball?" },
  { level: 3, stufe: 1, prompt: "Der Ball ist grün.", choices: ["🔴", "🟡", "🟢"], correct: 2, focus: "grün", hint: "Welche Farbe hat der Ball?" },
  { level: 3, stufe: 1, prompt: "Die Sonne scheint.", choices: ["☀️", "🌧️", "❄️"], correct: 0, focus: "Sonne", hint: "Was scheint?" },
  { level: 3, stufe: 1, prompt: "Es regnet.", choices: ["☀️", "🌧️", "🌈"], correct: 1, focus: "regnet", hint: "Was fällt vom Himmel?" },
  { level: 3, stufe: 1, prompt: "Es schneit.", choices: ["🌧️", "☀️", "❄️"], correct: 2, focus: "schneit", hint: "Was fällt im Winter vom Himmel?" },
  // 2: Zählen
  { level: 3, stufe: 2, prompt: "Ich sehe einen Stern.", choices: ["⭐", "⭐⭐", "⭐⭐⭐"], correct: 0, focus: "einen", hint: "Wie viele Sterne siehst du?" },
  { level: 3, stufe: 2, prompt: "Ich sehe zwei Sterne.", choices: ["⭐⭐⭐", "⭐", "⭐⭐"], correct: 2, focus: "zwei", hint: "Wie viele Sterne siehst du?" },
  { level: 3, stufe: 2, prompt: "Ich sehe drei Sterne.", choices: ["⭐⭐", "⭐⭐⭐", "⭐"], correct: 1, focus: "drei", hint: "Wie viele Sterne siehst du?" },
  { level: 3, stufe: 2, prompt: "Da sind zwei Hunde.", choices: ["🐶🐶", "🐶", "🐶🐶🐶"], correct: 0, focus: "zwei", hint: "Wie viele Hunde sind da?" },
  { level: 3, stufe: 2, prompt: "Hier ist eine Katze.", choices: ["🐱🐱", "🐱", "🐱🐱🐱"], correct: 1, focus: "eine", hint: "Wie viele Katzen sind da?" },
  { level: 3, stufe: 2, prompt: "Ich habe vier Äpfel.", choices: ["🍎🍎", "🍎🍎🍎", "🍎🍎🍎🍎"], correct: 2, focus: "vier", hint: "Wie viele Äpfel hast du?" },
  // 3: Stimmt das?
  { level: 3, stufe: 3, type: "janein", prompt: "Ein Fisch kann schwimmen.", choices: ["Ja", "Nein"], correct: 0 },
  { level: 3, stufe: 3, type: "janein", prompt: "Ein Hund kann fliegen.", choices: ["Ja", "Nein"], correct: 1 },
  { level: 3, stufe: 3, type: "janein", prompt: "Die Sonne ist gelb.", choices: ["Ja", "Nein"], correct: 0 },
  { level: 3, stufe: 3, type: "janein", prompt: "Eis ist heiß.", choices: ["Ja", "Nein"], correct: 1 },
  { level: 3, stufe: 3, type: "janein", prompt: "Ein Auto hat vier Räder.", choices: ["Ja", "Nein"], correct: 0 },
  { level: 3, stufe: 3, type: "janein", prompt: "Eine Kuh kann bellen.", choices: ["Ja", "Nein"], correct: 1 },
  // 4: Wer macht was?
  { level: 3, stufe: 4, prompt: "Ich trinke Milch.", choices: ["🍞", "🥛", "🍌"], correct: 1, focus: "Milch", hint: "Was trinkst du?" },
  { level: 3, stufe: 4, prompt: "Mama liest ein Buch.", choices: ["📖", "⚽", "🎸"], correct: 0, focus: "Buch", hint: "Was liest Mama?" },
  { level: 3, stufe: 4, prompt: "Der Hund hat Hunger.", choices: ["🦴", "🎈", "📚"], correct: 0, focus: "Hunger", hint: "Was frisst der Hund gern?" },
  { level: 3, stufe: 4, prompt: "Ich esse eine Banane.", choices: ["🍎", "🍐", "🍌"], correct: 2, focus: "Banane", hint: "Was isst du?" },
  { level: 3, stufe: 4, prompt: "Papa fährt Fahrrad.", choices: ["🚗", "🚲", "🛴"], correct: 1, focus: "Fahrrad", hint: "Womit fährt Papa?" },
  { level: 3, stufe: 4, prompt: "Tom ist traurig.", choices: ["😢", "😄", "😡"], correct: 0, focus: "traurig", hint: "Wie geht es Tom?" },
  // 5: Welches Wort fehlt?
  { level: 3, stufe: 5, type: "luecke", prompt: "Der Hund ___.", choices: ["bellt", "miaut", "quakt"], correct: 0, hint: "Was macht ein Hund?" },
  { level: 3, stufe: 5, type: "luecke", prompt: "Die Ente ___.", choices: ["bellt", "quakt", "muht"], correct: 1, hint: "Was macht eine Ente?" },
  { level: 3, stufe: 5, type: "luecke", prompt: "Die Kuh ___.", choices: ["quakt", "bellt", "muht"], correct: 2, hint: "Was macht eine Kuh?" },
  { level: 3, stufe: 5, type: "luecke", prompt: "Ich ___ Milch.", choices: ["trinke", "lese", "male"], correct: 0, hint: "Was machst du mit Milch?" },
  { level: 3, stufe: 5, type: "luecke", prompt: "Im Winter ist es ___.", choices: ["heiß", "kalt", "trocken"], correct: 1, hint: "Wie ist es im Winter?" },
  { level: 3, stufe: 5, type: "luecke", prompt: "Die Banane ist ___.", choices: ["blau", "rot", "gelb"], correct: 2, hint: "Welche Farbe hat eine Banane?" },
  // 6: Stimmt das?
  { level: 3, stufe: 6, type: "janein", prompt: "Im Winter kann es schneien.", choices: ["Ja", "Nein"], correct: 0 },
  { level: 3, stufe: 6, type: "janein", prompt: "Ein Elefant ist klein.", choices: ["Ja", "Nein"], correct: 1 },
  { level: 3, stufe: 6, type: "janein", prompt: "Mit der Nase kann man riechen.", choices: ["Ja", "Nein"], correct: 0 },
  { level: 3, stufe: 6, type: "janein", prompt: "Ein Stuhl kann laufen.", choices: ["Ja", "Nein"], correct: 1 },
  { level: 3, stufe: 6, type: "janein", prompt: "In der Nacht scheint der Mond.", choices: ["Ja", "Nein"], correct: 0 },
  { level: 3, stufe: 6, type: "janein", prompt: "Fische wohnen auf Bäumen.", choices: ["Ja", "Nein"], correct: 1 },
  // 7: Zwei Sätze
  { level: 3, stufe: 7, prompt: "Wir fahren mit dem Bus.", choices: ["🚲", "✈️", "🚌"], correct: 2, focus: "Bus", hint: "Womit fahrt ihr?" },
  { level: 3, stufe: 7, prompt: "Es regnet. Ich nehme den Schirm.", choices: ["🕶️", "☂️", "🧤"], correct: 1, focus: "Schirm", hint: "Was nimmst du mit?" },
  { level: 3, stufe: 7, prompt: "Ich bin müde. Ich gehe ins Bett.", choices: ["⚽", "🏊", "🛏️"], correct: 2, focus: "Bett", hint: "Wohin gehst du?" },
  { level: 3, stufe: 7, prompt: "Es ist heiß. Ich esse ein Eis.", choices: ["🍦", "🧣", "☕"], correct: 0, focus: "Eis", hint: "Was isst du?" },
  { level: 3, stufe: 7, prompt: "Es ist kalt. Ich ziehe den Schal an.", choices: ["🩳", "🧣", "👙"], correct: 1, focus: "Schal", hint: "Was ziehst du an?" },
  { level: 3, stufe: 7, prompt: "Ich habe Hunger. Ich esse eine Pizza.", choices: ["🥛", "🧃", "🍕"], correct: 2, focus: "Pizza", hint: "Was isst du?" },
  // 8: Welches Wort fehlt?
  { level: 3, stufe: 8, type: "luecke", prompt: "Ich ___ in die Schule.", choices: ["gehe", "gehst", "geht"], correct: 0, hint: "Ich gehe, du gehst, er geht." },
  { level: 3, stufe: 8, type: "luecke", prompt: "Wir ___ Fußball.", choices: ["spielt", "spielen", "spiele"], correct: 1, hint: "Ich spiele, wir spielen." },
  { level: 3, stufe: 8, type: "luecke", prompt: "___ Katze schläft.", choices: ["Der", "Das", "Die"], correct: 2, hint: "Sag laut: die Katze." },
  { level: 3, stufe: 8, type: "luecke", prompt: "___ Hund bellt.", choices: ["Der", "Die", "Das"], correct: 0, hint: "Sag laut: der Hund." },
  { level: 3, stufe: 8, type: "luecke", prompt: "Das Kind ___ ein Bild.", choices: ["malen", "malt", "male"], correct: 1, hint: "Ich male, das Kind malt." },
  { level: 3, stufe: 8, type: "luecke", prompt: "Du ___ ein Lied.", choices: ["singe", "singen", "singst"], correct: 2, hint: "Ich singe, du singst." },
  // 9: Stimmt das?
  { level: 3, stufe: 9, type: "janein", prompt: "Ein Huhn legt Eier.", choices: ["Ja", "Nein"], correct: 0 },
  { level: 3, stufe: 9, type: "janein", prompt: "Ein Hase hat kurze Ohren.", choices: ["Ja", "Nein"], correct: 1 },
  { level: 3, stufe: 9, type: "janein", prompt: "Eine Woche hat sieben Tage.", choices: ["Ja", "Nein"], correct: 0 },
  { level: 3, stufe: 9, type: "janein", prompt: "Schnee ist schwarz.", choices: ["Ja", "Nein"], correct: 1 },
  { level: 3, stufe: 9, type: "janein", prompt: "Im Sommer ist es meistens warm.", choices: ["Ja", "Nein"], correct: 0 },
  { level: 3, stufe: 9, type: "janein", prompt: "Ein Pferd hat drei Beine.", choices: ["Ja", "Nein"], correct: 1 },
  // 10: Wer bin ich?
  { level: 3, stufe: 10, frage: "Wer bin ich?", prompt: "Ich habe lange Ohren. Ich hoppele über die Wiese.", choices: ["🐻", "🐰", "🐢"], correct: 1, focus: "lange Ohren", hint: "Wer hat lange Ohren?" },
  { level: 3, stufe: 10, frage: "Wer bin ich?", prompt: "Ich bin grau und habe einen Rüssel.", choices: ["🐘", "🐭", "🦏"], correct: 0, focus: "Rüssel", hint: "Wer hat einen Rüssel?" },
  { level: 3, stufe: 10, frage: "Wer bin ich?", prompt: "Ich gebe Milch und mache muh.", choices: ["🐷", "🐑", "🐄"], correct: 2, focus: "muh", hint: "Wer macht muh?" },
  { level: 3, stufe: 10, frage: "Was bin ich?", prompt: "Ich bin gelb und sauer.", choices: ["🍌", "🍋", "🍊"], correct: 1, focus: "sauer", hint: "Was schmeckt sauer?" },
  { level: 3, stufe: 10, frage: "Wer bin ich?", prompt: "Ich habe acht Beine. Ich baue ein Netz.", choices: ["🕷️", "🐜", "🐝"], correct: 0, focus: "Netz", hint: "Wer baut ein Netz?" },
  { level: 3, stufe: 10, frage: "Wer bin ich?", prompt: "Ich bin schlau und rot. Ich habe einen buschigen Schwanz.", choices: ["🐶", "🐿️", "🦊"], correct: 2, focus: "rot", hint: "Wer ist rot und schlau?" },
  // 11: Welches Wort fehlt?
  { level: 3, stufe: 11, type: "luecke", prompt: "Am Morgen geht die Sonne ___.", choices: ["auf", "unter", "weg"], correct: 0, hint: "Was macht die Sonne am Morgen?" },
  { level: 3, stufe: 11, type: "luecke", prompt: "Der Fisch schwimmt im ___.", choices: ["Baum", "Wasser", "Bett"], correct: 1, hint: "Wo lebt ein Fisch?" },
  { level: 3, stufe: 11, type: "luecke", prompt: "Ich putze mir die ___.", choices: ["Bücher", "Wolken", "Zähne"], correct: 2, hint: "Was putzt du mit der Zahnbürste?" },
  { level: 3, stufe: 11, type: "luecke", prompt: "Der Vogel sitzt auf dem ___.", choices: ["Ast", "Topf", "Brief"], correct: 0, hint: "Wo sitzt ein Vogel im Baum?" },
  { level: 3, stufe: 11, type: "luecke", prompt: "Mit dem Schlüssel öffne ich die ___.", choices: ["Katze", "Tür", "Suppe"], correct: 1, hint: "Was öffnest du mit einem Schlüssel?" },
  { level: 3, stufe: 11, type: "luecke", prompt: "Im Herbst fallen die ___ vom Baum.", choices: ["Schuhe", "Häuser", "Blätter"], correct: 2, hint: "Was fällt im Herbst vom Baum?" },
  // 12: Kleine Texte
  { level: 3, stufe: 12, type: "text", prompt: "Lena geht in den Garten. Sie gießt die Blumen.", frage: "Was gießt Lena?", choices: ["🌸", "🐶", "🚗"], correct: 0, focus: "Blumen" },
  { level: 3, stufe: 12, type: "text", prompt: "Ben hat Geburtstag. Er bekommt einen Kuchen mit Kerzen.", frage: "Was bekommt Ben?", choices: ["🍕", "🎂", "🍦"], correct: 1, focus: "Kuchen" },
  { level: 3, stufe: 12, type: "text", prompt: "Opa sitzt am See. Er fängt einen Fisch.", frage: "Was fängt Opa?", choices: ["🐸", "🦆", "🐟"], correct: 2, focus: "Fisch" },
  { level: 3, stufe: 12, type: "text", prompt: "Mia packt ihren Ranzen. Dann geht sie zur Schule.", frage: "Wohin geht Mia?", choices: ["🏫", "🏥", "🏰"], correct: 0, focus: "Schule" },
  { level: 3, stufe: 12, type: "text", prompt: "Es ist Nacht. Am Himmel leuchten viele Sterne.", frage: "Was leuchtet am Himmel?", choices: ["☀️", "⭐", "🌈"], correct: 1, focus: "Sterne" },
  { level: 3, stufe: 12, type: "text", prompt: "Tim spielt im Schnee. Er baut einen Schneemann.", frage: "Was baut Tim?", choices: ["🏠", "🏰", "⛄"], correct: 2, focus: "Schneemann" },
  // 13: Kleine Texte
  { level: 3, stufe: 13, type: "text", prompt: "Anna hat eine Katze. Die Katze heißt Mimi.", frage: "Wie heißt die Katze?", choices: ["Mimi", "Anna", "Lena"], correct: 0, focus: "heißt Mimi" },
  { level: 3, stufe: 13, type: "text", prompt: "Paul isst gern Äpfel. Bananen mag er nicht.", frage: "Was mag Paul nicht?", choices: ["Äpfel", "Bananen", "Kuchen"], correct: 1, focus: "mag er nicht" },
  { level: 3, stufe: 13, type: "text", prompt: "Heute ist Montag. Morgen ist Dienstag.", frage: "Welcher Tag ist heute?", choices: ["Dienstag", "Sonntag", "Montag"], correct: 2, focus: "Heute ist Montag" },
  { level: 3, stufe: 13, type: "text", prompt: "Der Hund ist braun. Die Katze ist schwarz.", frage: "Welche Farbe hat die Katze?", choices: ["schwarz", "braun", "weiß"], correct: 0, focus: "Katze ist schwarz" },
  { level: 3, stufe: 13, type: "text", prompt: "Lisa hat zwei Brüder und eine Schwester.", frage: "Wie viele Brüder hat Lisa?", choices: ["eins", "zwei", "drei"], correct: 1, focus: "zwei Brüder" },
  { level: 3, stufe: 13, type: "text", prompt: "Am Samstag fährt Familie Klein ans Meer. Dort baut Ole eine Sandburg.", frage: "Wer baut eine Sandburg?", choices: ["Papa", "Lisa", "Ole"], correct: 2, focus: "Ole" },
  // 14: Stimmt das? Zu einem Text
  { level: 3, stufe: 14, type: "janein", prompt: "Lukas hat einen Hund. Er heißt Bello. Bello ist klein.", frage: "Ist Bello groß?", choices: ["Ja", "Nein"], correct: 1, focus: "Bello ist klein" },
  { level: 3, stufe: 14, type: "janein", prompt: "Emma trinkt am Morgen Kakao. Danach putzt sie die Zähne.", frage: "Trinkt Emma Kakao?", choices: ["Ja", "Nein"], correct: 0, focus: "trinkt am Morgen Kakao" },
  { level: 3, stufe: 14, type: "janein", prompt: "Im Zoo sieht Jonas einen Elefanten. Der Elefant spritzt mit Wasser.", frage: "Spritzt der Elefant mit Sand?", choices: ["Ja", "Nein"], correct: 1, focus: "spritzt mit Wasser" },
  { level: 3, stufe: 14, type: "janein", prompt: "Es regnet. Mia zieht Gummistiefel an. Sie springt in jede Pfütze.", frage: "Springt Mia in Pfützen?", choices: ["Ja", "Nein"], correct: 0, focus: "springt in jede Pfütze" },
  { level: 3, stufe: 14, type: "janein", prompt: "Oma backt einen Kuchen. Der Kuchen ist mit Erdbeeren.", frage: "Ist der Kuchen mit Äpfeln?", choices: ["Ja", "Nein"], correct: 1, focus: "mit Erdbeeren" },
  { level: 3, stufe: 14, type: "janein", prompt: "Finn und Ali spielen Fußball. Finn schießt ein Tor.", frage: "Schießt Finn ein Tor?", choices: ["Ja", "Nein"], correct: 0, focus: "Finn schießt ein Tor" },
  // 15: Geschichten aus dem Wald
  { level: 3, stufe: 15, type: "text", prompt: "Wido wohnt im Zauberwald. Jeden Morgen gießt er seine Pilze. Dann liest er ein Buch.", frage: "Was gießt Wido?", choices: ["seine Pilze", "seine Bücher", "die Bäume"], correct: 0, focus: "gießt er seine Pilze" },
  { level: 3, stufe: 15, type: "text", prompt: "Mina baut ein kleines Boot aus Holz. Am Nachmittag schwimmt das Boot auf dem Sternensee.", frage: "Wo schwimmt das Boot?", choices: ["im Pilzhain", "auf dem Sternensee", "auf der Wiese"], correct: 1, focus: "auf dem Sternensee" },
  { level: 3, stufe: 15, type: "text", prompt: "Fino hat Angst im Dunkeln. Darum steht eine Kerze auf seinem Nachttisch.", frage: "Wovor hat Fino Angst?", choices: ["vor Hunden", "vor Wasser", "vor dem Dunkeln"], correct: 2, focus: "Angst im Dunkeln" },
  { level: 3, stufe: 15, type: "text", prompt: "Im Herbst sammelt Wido Nüsse. Er legt sie in einen Korb. So hat er im Winter genug zu essen.", frage: "Wann sammelt Wido Nüsse?", choices: ["im Herbst", "im Winter", "im Sommer"], correct: 0, focus: "Im Herbst" },
  { level: 3, stufe: 15, type: "text", prompt: "Ein Igel kommt zu Besuch. Er ist nass vom Regen. Mina gibt ihm ein warmes Tuch.", frage: "Was gibt Mina dem Igel?", choices: ["einen Apfel", "ein warmes Tuch", "eine Mütze"], correct: 1, focus: "ein warmes Tuch" },
  { level: 3, stufe: 15, type: "text", prompt: "Wido, Mina und Fino feiern ein Fest. Sie essen Pilzsuppe und singen Lieder.", frage: "Was essen die drei?", choices: ["Pizza", "Kuchen", "Pilzsuppe"], correct: 2, focus: "Pilzsuppe" }
];
