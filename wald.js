window.waldOrte = function(sterne) {
  return [
    {
      name: "Blumenwiese",
      aktiv: sterne[0] > 0,
      belohnung: "Die Blumen blühen auf."
    },
    {
      name: "Pilzhain",
      aktiv: sterne[1] > 0,
      belohnung: "Die Pilze wachsen."
    },
    {
      name: "Sternensee",
      aktiv: sterne[2] > 0,
      belohnung: "Die Sterne leuchten."
    }
  ];
};
