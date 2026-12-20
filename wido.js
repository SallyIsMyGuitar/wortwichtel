window.widoText = function(n) {
  if (n === 0) {
    return {
      start: "Ich bin Wido. Hilfst du mir, mein Haus zu bauen?",
      ende: "Lies mit mir!"
    };
  }

  if (n === 1) {
    return {
      start: "Die Wände stehen. Jetzt fehlt mir ein Dach!",
      ende: "Schau mal, meine Tür! Klopf, klopf!"
    };
  }

  if (n === 2) {
    return {
      start: "Mein Dach ist fertig. Drinnen ist es noch dunkel.",
      ende: "Hurra! Mein rotes Dach hält den Regen ab."
    };
  }

  return {
    start: "Komm rein! Bei mir ist es warm und hell.",
    ende: "Das Licht ist an! Ich ziehe ein. Danke dir!"
  };
};
