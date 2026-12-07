// Bekende evenementenlocaties in Nederland: zalen, stadions en festivalterreinen.
// "plaats" moet precies zo geschreven zijn als in woonplaatsen.json (Den Haag = "Den Haag").
// Zelf aanvullen? Voeg gewoon een regel toe: { naam: '...', plaats: '...' },

export const bekendeLocaties = [
  // Amsterdam
  { naam: 'Johan Cruijff ArenA', plaats: 'Amsterdam' },
  { naam: 'Ziggo Dome', plaats: 'Amsterdam' },
  { naam: 'AFAS Live', plaats: 'Amsterdam' },
  { naam: 'Paradiso', plaats: 'Amsterdam' },
  { naam: 'Melkweg', plaats: 'Amsterdam' },
  { naam: 'Koninklijk Theater Carré', plaats: 'Amsterdam' },
  { naam: 'Het Concertgebouw', plaats: 'Amsterdam' },
  { naam: "Muziekgebouw aan 't IJ", plaats: 'Amsterdam' },
  { naam: 'RAI Amsterdam', plaats: 'Amsterdam' },
  { naam: 'Olympisch Stadion', plaats: 'Amsterdam' },
  { naam: 'Westergas', plaats: 'Amsterdam' },
  { naam: 'Gashouder', plaats: 'Amsterdam' },
  { naam: 'NDSM-werf', plaats: 'Amsterdam' },
  { naam: 'Q-Factory', plaats: 'Amsterdam' },
  { naam: 'Shelter', plaats: 'Amsterdam' },
  { naam: 'Gaasperpark', plaats: 'Amsterdam' },
  { naam: 'Amsterdamse Bos', plaats: 'Amstelveen' },

  // Rotterdam
  { naam: 'Rotterdam Ahoy', plaats: 'Rotterdam' },
  { naam: 'De Kuip (Stadion Feijenoord)', plaats: 'Rotterdam' },
  { naam: 'De Doelen', plaats: 'Rotterdam' },
  { naam: 'Maassilo', plaats: 'Rotterdam' },
  { naam: 'Annabel', plaats: 'Rotterdam' },
  { naam: 'Rotown', plaats: 'Rotterdam' },
  { naam: 'Het Park', plaats: 'Rotterdam' },

  // Den Haag
  { naam: 'Malieveld', plaats: 'Den Haag' },
  { naam: 'Zuiderpark', plaats: 'Den Haag' },
  { naam: 'Paard', plaats: 'Den Haag' },
  { naam: 'World Forum', plaats: 'Den Haag' },
  { naam: 'Zuiderstrandtheater', plaats: 'Den Haag' },

  // Utrecht
  { naam: 'TivoliVredenburg', plaats: 'Utrecht' },
  { naam: 'Jaarbeurs', plaats: 'Utrecht' },
  { naam: 'Stadion Galgenwaard', plaats: 'Utrecht' },
  { naam: 'EKKO', plaats: 'Utrecht' },
  { naam: 'Maarsseveense Plassen', plaats: 'Maarssen' },
  { naam: 'Landgoed Pijnenburg', plaats: 'Lage Vuursche' },

  // Noord-Brabant
  { naam: 'Philips Stadion', plaats: 'Eindhoven' },
  { naam: 'Klokgebouw', plaats: 'Eindhoven' },
  { naam: 'Effenaar', plaats: 'Eindhoven' },
  { naam: 'Muziekgebouw Eindhoven', plaats: 'Eindhoven' },
  { naam: '013 Poppodium', plaats: 'Tilburg' },
  { naam: 'Mezz', plaats: 'Breda' },
  { naam: 'Chassé Theater', plaats: 'Breda' },
  { naam: 'Brabanthallen', plaats: "'s-Hertogenbosch" },
  { naam: 'Mainstage Den Bosch', plaats: "'s-Hertogenbosch" },
  { naam: 'W2 Poppodium', plaats: "'s-Hertogenbosch" },
  { naam: 'Paaspop-terrein', plaats: 'Schijndel' },
  { naam: 'Beekse Bergen', plaats: 'Hilvarenbeek' },
  { naam: 'Rebirth-terrein', plaats: 'Haaren' },
  { naam: 'E3 Strand (Dominator)', plaats: 'Eersel' },
  { naam: 'Efteling', plaats: 'Kaatsheuvel' },

  // Gelderland
  { naam: 'GelreDome', plaats: 'Arnhem' },
  { naam: 'Luxor Live', plaats: 'Arnhem' },
  { naam: 'Musis & Stadstheater', plaats: 'Arnhem' },
  { naam: 'Doornroosje', plaats: 'Nijmegen' },
  { naam: 'De Vereeniging', plaats: 'Nijmegen' },
  { naam: 'Goffertpark', plaats: 'Nijmegen' },
  { naam: 'De Groene Heuvels (Down The Rabbit Hole)', plaats: 'Ewijk' },
  { naam: 'De Berendonck', plaats: 'Wijchen' },
  { naam: 'Zwarte Cross-terrein', plaats: 'Lichtenvoorde' },
  { naam: 'Appelpop (Waalkade)', plaats: 'Tiel' },
  { naam: 'Gigant', plaats: 'Apeldoorn' },

  // Flevoland
  { naam: 'Evenemententerrein Walibi Holland (Defqon.1, Lowlands)', plaats: 'Biddinghuizen' },
  { naam: 'Walibi Holland', plaats: 'Biddinghuizen' },

  // Noord-Holland (buiten Amsterdam)
  { naam: 'Floriadeterrein Haarlemmermeer (Mysteryland)', plaats: 'Hoofddorp' },
  { naam: 'Recreatiegebied Spaarnwoude', plaats: 'Velsen-Zuid' },
  { naam: 'Patronaat', plaats: 'Haarlem' },
  { naam: 'Philharmonie Haarlem', plaats: 'Haarlem' },
  { naam: 'Circuit Zandvoort', plaats: 'Zandvoort' },

  // Zuid-Holland (overig)
  { naam: 'Gebr. De Nobel', plaats: 'Leiden' },

  // Noord en oost
  { naam: 'De Oosterpoort', plaats: 'Groningen' },
  { naam: 'Vera', plaats: 'Groningen' },
  { naam: 'Martiniplaza', plaats: 'Groningen' },
  { naam: 'Euroborg', plaats: 'Groningen' },
  { naam: 'WTC Expo', plaats: 'Leeuwarden' },
  { naam: 'Hedon', plaats: 'Zwolle' },
  { naam: 'Metropool', plaats: 'Enschede' },
  { naam: 'Atak', plaats: 'Enschede' },
  { naam: 'De Grolsch Veste', plaats: 'Enschede' },

  // Limburg
  { naam: 'Megaland (Pinkpop)', plaats: 'Landgraaf' },
  { naam: 'MECC Maastricht', plaats: 'Maastricht' },
  { naam: 'Vrijthof', plaats: 'Maastricht' },
  { naam: 'Bospop-terrein', plaats: 'Weert' },
];
