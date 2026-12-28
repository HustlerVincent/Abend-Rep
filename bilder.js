/* Eigene, allgemeine Lernskizzen. Karten verweisen nur per Name darauf.
   Farben kommen aus dem Stylesheet: k Linie, m Hilfslinie, a Fachfarbe, r rot, g grün. */
const Bilder = (() => {
  const n = v => Math.round(v * 10) / 10;
  const svg = (w, h, alt, ...b) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}">${b.flat(9).join("")}</svg>`;
  const L = (x1, y1, x2, y2, c = "k") => `<path class="${c}" d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}"/>`;
  const P = (d, c = "k") => `<path class="${c}" d="${d}"/>`;
  const R = (x, y, w, h, c = "k", r = 0) => `<rect class="${c}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}"/>`;
  const C = (x, y, r, c = "k") => `<circle class="${c}" cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`;
  const T = (x, y, t, c = "", a = "middle") => `<text class="t ${c}" x="${n(x)}" y="${n(y)}" text-anchor="${a}">${t}</text>`;
  const A = (x1, y1, x2, y2, c = "k") => {
    const w = Math.atan2(y2 - y1, x2 - x1), s = 9, p = d => `${n(x2 - s * Math.cos(w + d))} ${n(y2 - s * Math.sin(w + d))}`;
    return L(x1, y1, x2 - 5 * Math.cos(w), y2 - 5 * Math.sin(w), c + " d") + `<path class="f${c}" d="M${n(x2)} ${n(y2)}L${p(.42)}L${p(-.42)}Z"/>`;
  };
  const kurve = (f, x0, x1, c = "a d", s = 60) => P("M" + Array.from({length: s + 1}, (_, i) => { const x = x0 + (x1 - x0) * i / s; return n(x) + " " + n(f(x)); }).join("L"), c);
  const achsen = (x, y, w, h, tx, ty) => [A(x, y, x + w, y), A(x, y, x, y - h), T(x + w, y + 18, tx, "", "end"), T(x + 8, y - h + 8, ty, "", "start")];
  const B = {};

  /* ---------- Welle mit fliegendem Kegelritzel ---------- */
  const welle = (...extra) => [
    L(20, 100, 345, 100, "m s"), R(80, 91, 245, 18, "k h"), P("M40 84L80 62V138L40 116Z", "k h"),
    [140, 290].map(x => [R(x - 13, 70, 26, 21), R(x - 13, 109, 26, 21), L(x - 13, 70, x + 13, 91, "m"), L(x + 13, 70, x - 13, 91, "m"), L(x - 13, 109, x + 13, 130, "m"), L(x + 13, 109, x - 13, 130, "m")]),
    T(140, 150, "B"), T(290, 150, "A"), extra];
  B["welle"] = svg(360, 170, "Welle mit fliegendem Ritzel links, Lager B daneben, Lager A rechts", welle(A(60, 18, 60, 68, "r"), T(48, 30, "Fr", "tr", "end")));
  B["welle-fa"] = svg(360, 170, "Welle mit Radialkraft und außermittiger Axialkraft am Ritzel", welle(A(60, 18, 60, 68, "r"), T(48, 30, "Fr", "tr", "end"), A(64, 68, 122, 68, "a"), T(118, 58, "Fa", "ta"), L(32, 72, 32, 100, "m"), T(2, 66, "dm/2", "k1", "start"), L(60, 162, 140, 162, "m"), T(100, 158, "l1", "k1")));
  B["welle-moment"] = svg(360, 220, "Biegemoment steigt vom Ritzel bis Lager B und fällt bis Lager A", welle(A(60, 18, 60, 68, "r")), P("M60 205L140 165L290 205Z", "a h2"), L(140, 155, 140, 205, "r"), T(152, 172, "max. Mb", "tr", "start"));
  B["welle-reaktion"] = svg(360, 200, "Fr nach unten, Lager B hält nach oben, Lager A nach unten", welle(A(60, 18, 60, 68, "r"), T(48, 30, "Fr", "tr", "end"), A(140, 194, 140, 158, "g"), T(152, 188, "FB groß", "tg", "start"), A(290, 24, 290, 66, "g"), T(300, 36, "FA", "tg", "start")));
  B["kraefte"] = svg(360, 200, "Teilkegel mit Winkel Delta und Kraftanteil senkrecht zur Mantellinie", kegel(false));
  B["kraefte-zerlegt"] = svg(360, 200, "Kraftanteil zerlegt in Fr radial und Fa axial", kegel(true));
  function kegel(z) {
    return [L(30, 170, 330, 170, "m s"), P("M150 114L250 67V170H150Z", "h0"), L(40, 170, 270, 58), L(150, 114, 150, 170), L(250, 67, 250, 170),
      P("M95 170A55 55 0 0 0 89 145", "a"), T(112, 163, "δ", "ta"),
      z ? [A(200, 92, 200, 158, "r"), T(192, 146, "Fr", "tr", "end"), A(200, 92, 231, 92, "a"), T(238, 97, "Fa", "ta", "start")] : "",
      A(200, 92, 231, 158, "k"), T(262, 140, "Fu·tan α", "", "start"), T(330, 188, "Achse", "k1", "end")];
  }
  B["vektor"] = svg(300, 170, "Rechtwinkliges Dreieck aus zwei Momenten", A(50, 140, 210, 140, "a"), A(210, 140, 210, 20, "a"), A(50, 140, 208, 22, "r"), P("M196 140V126H210", "m"), T(130, 160, "40", "ta"), T(222, 86, "30", "ta", "start"), T(116, 72, "50", "tr", "end"));

  /* ---------- Schwingspiele ---------- */
  const schwing = (alt, mitte, amp) => svg(220, 130, alt, A(20, 65, 210, 65), A(20, 122, 20, 10), T(30, 18, "σ", "", "start"), kurve(x => 65 - mitte - amp * Math.sin((x - 20) / 13), 20, 200));
  B["sp-wechselnd"] = schwing("Schwingung um die Nulllinie", 0, 36);
  B["sp-schwellend"] = schwing("Schwingung zwischen null und Maximum", 22, 22);
  B["sp-ruhend"] = schwing("Konstanter Wert", 34, 0);
  B["sp-ueberlagert"] = schwing("Schwingung um einen positiven Mittelwert, nie null", 32, 12);
  B["bieg-tors"] = svg(360, 140, "Biegung schwingt um null, Torsion ist konstant", [[10, "Biegung", x => 70 - 32 * Math.sin((x - 20) / 11)], [185, "Torsion", () => 44]].map(([o, t, f]) => [A(o + 10, 70, o + 160, 70), L(o + 10, 20, o + 10, 118), kurve(x => f(x - o), o + 10, o + 150), T(o + 85, 135, t)]));

  /* ---------- Wälzlager ---------- */
  B["lebensdauer"] = svg(340, 180, "Lebensdauer fällt steil mit der Belastung", achsen(40, 150, 280, 130, "Belastung P", "L10"), kurve(x => 150 - 110 * Math.pow(100 / x, 10 / 3), 100, 310), C(100, 40, 4, "fr"), T(110, 44, "P → 100 %", "", "start"), C(200, 139, 4, "fr"), T(206, 130, "2P → ≈ 10 %", "", "start"));
  B["ziffern"] = svg(340, 130, "Aufschlüsselung der Bezeichnung 32207 A", [["3", 50, "Kegel-", "rollen"], ["22", 120, "Maß-", "reihe"], ["07", 200, "Bohrung", "7·5 = 35 mm"], ["A", 285, "Aus-", "führung"]].map(([z, x, a, b], i) => [`<text class="t gross ${i === 2 ? "tr" : ""}" x="${x}" y="52" text-anchor="middle">${z}</text>`, L(x, 62, x, 78, i === 2 ? "r" : "m"), T(x, 96, a, "k1"), T(x, 114, b, "k1")]));
  const rolle = (x, y, w, gr) => `<g transform="translate(${x} ${y}) rotate(${w})"><path class="k h" d="M-17 ${gr < 0 ? -10 : -7}L17 ${gr < 0 ? -7 : -10}V${gr < 0 ? 7 : 10}L-17 ${gr < 0 ? 10 : 7}Z"/></g>`;
  // o = +1: Drucklinien laufen nach außen (O), −1: nach innen (X)
  const anordnung = (o, ...extra) => {
    const ax = 100, dx = 26 * o;
    return [L(10, ax, 350, ax, "m s"), R(60, 78, 240, 44, "k"),
      [[130, -1], [230, 1]].map(([x, s]) => [[-1, 1].map(v => [rolle(x, ax + v * 45, -v * s * o * 30, s * o), L(x - s * dx * .7, ax + v * 77, x + s * dx, ax, "a s2")]), C(x + s * dx, ax, 4, "fa")]),
      L(130 - dx, 178, 230 + dx, 178, "r d"), L(130 - dx, 172, 130 - dx, 184, "r"), L(230 + dx, 172, 230 + dx, 184, "r"), extra];
  };
  B["an-o"] = svg(360, 200, "Zwei Kegelrollenlager, Drucklinien laufen nach außen", anordnung(1, T(180, 196, "Stützbasis", "k1")));
  B["an-x"] = svg(360, 200, "Zwei Kegelrollenlager, Drucklinien laufen nach innen", anordnung(-1, T(180, 196, "Stützbasis", "k1")));
  B["lager1"] = svg(360, 200, "O-Anordnung, äußere Axialkraft schiebt die Welle von B nach A", anordnung(1, A(12, 100, 58, 100, "r"), T(30, 88, "Fa", "tr"), T(130, 24, "B"), T(230, 24, "A")));
  B["lager1-weg"] = svg(360, 200, "Lager B hält die Welle gegen die Axialkraft", anordnung(1, A(12, 100, 58, 100, "r"), T(30, 88, "Fa", "tr"), T(130, 24, "B = Lager I", "tg"), T(230, 24, "A"), A(172, 66, 136, 66, "g")));
  B["innere-kraft"] = svg(300, 190, "Schräge Laufbahn zerlegt die Lagerkraft in radial und axial", L(20, 165, 280, 165, "m s"), P("M80 28L210 52V22H80Z", "k h"), rolle(145, 66, 11, -1), A(150, 78, 122, 150, "a"), T(108, 138, "F", "ta", "end"), A(150, 78, 150, 150, "r"), T(160, 130, "radial", "tr", "start"), A(150, 150, 124, 150, "g"), T(112, 182, "axial", "tg", "end"));
  B["axial-bilanz"] = svg(360, 150, "Kräfte an der Welle: innere Kraft nach links, Fa nach rechts, Rest über Lager A", R(130, 50, 100, 44, "k h", 4), T(180, 77, "Welle"), A(126, 72, 24, 72, "a"), T(72, 60, "innere Kraft B", "ta"), A(234, 60, 270, 60, "r"), T(278, 58, "Fa", "tr", "start"), A(234, 86, 304, 86, "g"), T(278, 110, "von A: ?", "tg"));
  B["axial-bilanz-l"] = B["axial-bilanz"].replace("von A: ?", "A trägt den Rest");
  B["e-grenze"] = svg(360, 120, "Unterhalb von e zählt nur Fr, darüber auch Fa", R(30, 40, 150, 36, "g h2"), R(180, 40, 150, 36, "a h2"), T(105, 63, "P = Fr"), T(255, 63, "0,4·Fr + Y·Fa"), L(180, 28, 180, 88, "r d"), T(180, 22, "e", "tr"), T(105, 100, "Fa/Fr klein", "k1"), T(255, 100, "Fa/Fr groß", "k1"));
  const ringe = (...x) => [C(110, 100, 82, "k h"), C(110, 100, 64, "k w"), [0, 1, 2, 3, 4, 5, 6, 7].map(i => C(110 + 54 * Math.cos(i * .785 + 1.57), 100 + 54 * Math.sin(i * .785 + 1.57), 9)), C(110, 100, 44, "k h"), C(110, 100, 28, "k w"), A(110, 72, 110, 122, "r"), T(120, 104, "F", "tr", "start"), P("M96 84A22 22 0 0 0 92 114", "k"), x];
  B["ringlast"] = svg(330, 195, "Welle dreht, Kraft F bleibt nach unten gerichtet", ringe(T(215, 70, "Welle dreht", "", "start"), T(215, 92, "F steht still", "tr", "start")));
  B["ringlast-l"] = svg(330, 195, "Innenring überall belastet, Außenring an einer Stelle", ringe(C(110, 100, 44, "a d"), P("M84 162A67 67 0 0 0 136 162", "r d"), T(212, 60, "Innenring:", "ta", "start"), T(212, 80, "ganzer Umfang", "ta", "start"), T(212, 118, "Außenring:", "tr", "start"), T(212, 138, "ein Punkt", "tr", "start")));
  B["hertz"] = svg(340, 212, "Schubspannung hat ihr Maximum unter der Oberfläche", `<g transform="translate(0 34)">`, P("M20 40H320V46H20Z", "h0"), L(20, 40, 320, 40), C(110, 4, 36, "k h"), A(230, 40, 230, 170), T(238, 168, "Tiefe", "k1", "start"), P("M230 40C250 50 300 62 300 78C300 100 240 120 234 165", "a d"), C(300, 78, 4, "fr"), T(300, 102, "τ max", "tr"), L(110, 78, 296, 78, "m s"), P("M96 78l8 -5l8 6l10 -5", "r d"), "</g>");
  B["nu"] = svg(280, 170, "Zylinderrollenlager NU: Innenring ohne Borde", P("M80 30H200V70H188V52H92V70H80Z", "k h"), R(94, 54, 92, 46, "k h2", 3), R(66, 102, 148, 26, "k h"), A(140, 146, 60, 146, "g"), A(140, 146, 220, 146, "g"), T(140, 165, "Innenring wandert frei", "tg"));
  B["eingriff"] = svg(364, 150, "Eingriff der Zahnpaare überlappt sich zeitweise", [0, 1, 2].map(i => [R(30 + i * 90, 24 + i * 30, 144, 20, i % 2 ? "k h" : "a h2", 3), T(40 + i * 90, 39 + i * 30, "Paar " + (i + 1), "", "start")]), [120, 210].map(x => R(x, 14, 54, 96, "r h0", 0)), T(147, 134, "2 Paare", "tr"), T(192, 134, "1", ""), T(237, 134, "2 Paare", "tr"));
  B["schraeg"] = svg(320, 170, "Schrägverzahntes Rad mit Axialkraft", L(20, 90, 300, 90, "m s"), R(110, 30, 90, 120, "k h"), [0, 1, 2, 3, 4, 5].map(i => L(110, 52 + i * 20 - 8, 200, 40 + i * 20 - 8, "m d")), A(155, 90, 250, 90, "r"), T(258, 82, "Fa", "tr", "start"));
  B["dehnung"] = svg(340, 140, "Warme Welle zwischen zwei festen Lagern", R(50, 60, 240, 20, "k h"), [70, 270].map(x => [R(x - 16, 34, 32, 26), R(x - 16, 80, 32, 26), L(x - 24, 34, x + 24, 34, "k d"), L(x - 24, 106, x + 24, 106, "k d")]), A(150, 70, 100, 70, "r"), A(190, 70, 240, 70, "r"), T(170, 50, "+40 K", "tr"), T(170, 128, "300 mm", "k1"));

  /* ---------- Fertigung ---------- */
  B["vt"] = svg(340, 190, "Volumen über Temperatur mit Sprung bei der Erstarrung", achsen(40, 160, 285, 140, "Temperatur", "Volumen"), P("M50 140L160 118", "a d"), P("M160 118V74", "r d3"), P("M160 74L300 40", "a d"), T(172, 102, "?", "tr gross", "start"), T(100, 150, "fest", "k1"), T(250, 72, "flüssig", "k1"));
  B["vt-l"] = B["vt"].replace('>?<', '>Lunker<').replace("tr gross", "tr");
  B["warmkammer"] = svg(360, 200, "Druckgießmaschine, Gießkammer taucht in die Schmelze ein", P("M30 70V180H200V70", "k d"), P("M34 96H196V176H34Z", "h2 a"), R(90, 50, 40, 96, "k w"), R(95, 80, 30, 18, "k h"), L(110, 24, 110, 80, "k d3"), A(150, 30, 150, 62, "r"), P("M130 130H166V60H232", "k d3"), R(232, 24, 40, 86, "k h"), R(274, 24, 40, 86, "k h"), R(262, 50, 22, 34, "a h2"), T(273, 130, "Form", "k1"), T(115, 168, "Schmelze", "k1"));
  B["pm"] = svg(360, 80, "Prozesskette Pulvermetallurgie mit Lücke an dritter Stelle", ["Pulver", "Mischen", "?", "Sintern", "Nacharb."].map((t, i) => [R(4 + i * 72, 22, 62, 36, t === "?" ? "r h2" : "k h", 6), T(35 + i * 72, 45, t, t === "?" ? "tr" : "k1"), i < 4 ? A(66 + i * 72, 40, 76 + i * 72, 40) : ""]));
  B["pm-l"] = B["pm"].replace(">?<", ">Pressen<");
  B["partikel-rund"] = svg(200, 110, "Kugelige Partikel", [[50, 40, 20], [100, 66, 26], [150, 36, 18], [48, 84, 15], [154, 80, 20]].map(([x, y, r]) => C(x, y, r, "k h")));
  B["partikel-spratz"] = svg(200, 110, "Zackige Partikel", [[52, 42, 24, 1], [106, 64, 30, 2], [158, 44, 24, 3]].map(([x, y, r, s]) => P("M" + Array.from({length: 14}, (_, i) => { const q = r * (i % 2 ? .5 + .12 * ((i * s) % 3) : 1 - .1 * ((i * s) % 4)); return n(x + q * Math.cos(i * .449)) + " " + n(y + q * Math.sin(i * .449)); }).join("L") + "Z", "k h")));
  const zahnrad = (x, y, r) => P("M" + Array.from({length: 16}, (_, i) => { const q = i % 2 ? r * .74 : r, w = i * .3927 + (i % 2 ? .3 : 0); return n(x + q * Math.cos(w)) + " " + n(y + q * Math.sin(w)); }).join("L") + "Z", "k h");
  B["gleichlauf"] = svg(340, 200, "Fräser dreht im Uhrzeigersinn, Schneide unten läuft nach links, Werkstück fährt nach links", zahnrad(170, 80, 52), P("M150 40A48 48 0 0 1 200 50", "r"), A(192, 44, 204, 56, "r"), T(170, 85, "Fräser", "k1"), P("M20 130H150Q172 130 182 110H320V160H20Z", "k h2"), A(90, 180, 30, 180, "a"), T(100, 185, "Werkstückvorschub", "ta", "start"), A(176, 142, 146, 142, "r"));
  B["rautiefe"] = svg(340, 150, "Großer und halber Vorschub mit gleicher Schneidenecke", [[20, 50, 3, 17.4], [185, 25, 6, 4]].map(([o, f, z, t]) => [P(`M${o} 80` + Array.from({length: z}, () => `q${f / 2} ${t * 2} ${f} 0`).join("") + `V120H${o}Z`, "k h"), L(o, 80, o + f, 80, "r"), T(o + f / 2, 70, f === 50 ? "f" : "f/2", "tr"), T(o + 75, 140, f === 50 ? "Rt" : "Rt/4", "ta")]));
  B["verschleiss"] = svg(340, 190, "Verschleißursachen über der Schnitttemperatur", achsen(40, 160, 285, 140, "Schnitttemperatur", "Verschleiß"), P("M46 146L310 120", "m d"), P("M46 156C110 150 120 70 150 70C182 70 190 148 230 154", "r d3"), P("M190 158C250 150 280 120 300 40", "a d"), T(150, 58, "?", "tr gross"), T(256, 116, "Abrieb", "k1", "end"), T(290, 36, "Diffusion", "ta", "end"));
  B["verschleiss-l"] = B["verschleiss"].replace(">?<", ">Adhäsion<").replace("tr gross", "tr");
  B["keil"] = svg(320, 200, "Schneidkeil mit markiertem Winkel zwischen Senkrechter und Spanfläche", P("M20 150H150V110H20Z", "h0"), L(20, 150, 300, 150), P("M150 150L182 30H290V128Z", "k h"), L(150, 150, 150, 24, "m s"), P("M150 62A88 88 0 0 1 173 65", "r d3"), T(158, 52, "?", "tr gross", "start").replace('x="158"', 'x="152"').replace('y="52"', 'y="48"'), P("M230 150A80 80 0 0 0 229 137", "a d"), T(244, 146, "α", "ta", "start"), T(196, 108, "β"));
  B["keil-l"] = B["keil"].replace(">?<", ">γ<");
  const flaeche = (alt, ...b) => svg(160, 110, alt, R(10, 8, 140, 94, "k h", 4), b);
  B["fl-parallel"] = flaeche("Parallele Riefen", [0, 1, 2, 3, 4, 5, 6].map(i => L(14, 20 + i * 12, 146, 20 + i * 12)));
  B["fl-kreuz"] = flaeche("Gekreuzte Riefen", [0, 1, 2, 3, 4, 5].map(i => [L(14 + i * 16, 98, 64 + i * 16, 12), L(14 + i * 16, 12, 64 + i * 16, 98)]));
  B["fl-wirr"] = flaeche("Ungerichtete Spuren", Array.from({length: 26}, (_, i) => { const x = 24 + (i % 7) * 18 + (i * 5) % 7, y = 22 + Math.floor(i / 7) * 21 + (i * 11) % 9, w = i * 2.4; return L(x, y, x + 11 * Math.cos(w), y + 9 * Math.sin(w)); }));
  B["phi"] = svg(340, 120, "Stab wird von 10 auf 20 Millimeter gestreckt", R(20, 34, 100, 34, "k h"), T(70, 88, "10 mm"), A(132, 51, 162, 51, "r"), R(174, 41, 140, 20, "k h").replace('width="140"', 'width="150"'), T(246, 88, "20 mm"));
  B["napf"] = svg(320, 180, "Tiefgezogener Napf mit gewelltem Flansch", P("M30 60q10 -16 20 0t20 0t20 0H110V150H210V60q10 -16 20 0t20 0t20 0", "k d3"), T(60, 34, "Falten", "tr"), T(250, 34, "Falten", "tr"), T(160, 110, "Napf"));
  B["quellfluss"] = svg(340, 170, "Zwei Füllbilder: geschlossene Front und einzelner Strahl", [[20, "A"], [180, "B"]].map(([x, t]) => [R(x, 30, 140, 90, "k d"), T(x + 70, 148, t)]), P("M22 32H90Q124 75 90 118H22Z", "a h2"), P("M182 68H240Q262 60 252 48T282 44T276 74T302 86T270 96", "a d3"));
  const tropfen = (alt, r, h) => svg(180, 90, alt, L(10, 70, 170, 70, "k d3"), h);
  B["tr-flach"] = tropfen("Flacher Tropfen", 0, P("M30 69Q90 38 150 69Z", "a h2"));
  B["tr-kugel"] = tropfen("Kugeliger Tropfen", 0, P("M72 69A32 32 0 1 1 108 69Z", "a h2"));
  B["ecm"] = svg(340, 190, "Werkzeug als Kathode über dem Werkstück als Anode, Elektrolyt im Spalt", P("M120 16H220V84Q170 100 120 84Z", "k h"), P("M40 90H112V100Q170 118 228 100V90H300V170H40Z", "k h"), T(170, 56, "Werkzeug −"), T(170, 146, "Werkstück +"), [70, 262].map((x, i) => A(i ? 262 : 40, 78, i ? 300 : 78, 78, "a")), T(300, 66, "Elektrolyt", "ta", "end"));
  B["punkt"] = svg(320, 190, "Zwei Bleche zwischen Kupferelektroden, vier mögliche Stellen", P("M130 8H190V50L176 66H144L130 50Z", "k h"), P("M130 182H190V140L176 124H144L130 140Z", "k h"), R(40, 66, 240, 29), R(40, 95, 240, 29), ["1", "2", "3"].map((t, i) => [C(216 + i * 24 - 0, [66, 80, 95][i], 0, "m")]), [[66, 1], [80, 2], [95, 3]].map(([y, z]) => [L(160, y, 296, y, "a s2"), C(160, y, 4, "fa"), T(304, y + 5, z, "ta", "start")]), T(100, 36, "Cu", "k1"));
  B["punkt-l"] = svg(320, 190, "Schweißlinse zwischen den Blechen", P("M130 8H190V50L176 66H144L130 50Z", "k h"), P("M130 182H190V140L176 124H144L130 140Z", "k h"), R(40, 66, 240, 29), R(40, 95, 240, 29), `<ellipse class="r h2" cx="160" cy="95" rx="28" ry="15"/>`, T(204, 90, "Linse: größter R", "tr", "start").replace('x="204"', 'x="194"'));
  B["hohlprofil"] = svg(320, 160, "Blech auf geschlossenem Hohlprofil, nur von oben zugänglich", P("M70 60H250V140H70Z", "k d3"), R(50, 44, 220, 14, "a h2"), A(160, 8, 160, 40, "r"), T(170, 24, "nur von oben", "tr", "start"), T(160, 106, "innen zu", "k1"));
  B["klebbruch"] = svg(320, 150, "Nach dem Bruch haftet der ganze Klebstoff auf einem Blech", R(40, 24, 240, 20, "k h"), T(160, 18, "Blech 1: blank", "k1"), P("M40 100H280V94q-10 -10 -20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0H40Z", "a h2"), R(40, 100, 240, 20, "k h"), T(160, 142, "Blech 2: Klebstoff", "k1"));
  const kleb = (alt, ...b) => svg(190, 110, alt, b);
  B["kl-schub"] = kleb("Zugscherung", R(20, 40, 100, 14, "k h"), R(70, 60, 100, 14, "k h"), R(70, 54, 50, 6, "a h2"), A(20, 47, 2, 47, "r"), A(170, 67, 188, 67, "r"));
  B["kl-druck"] = kleb("Druck", R(40, 34, 110, 16, "k h"), R(40, 56, 110, 16, "k h"), R(40, 50, 110, 6, "a h2"), A(95, 6, 95, 32, "r"), A(95, 102, 95, 74, "r"));
  B["kl-schael"] = kleb("Schälen", R(20, 66, 150, 14, "k h"), P("M170 58H90Q66 58 58 14", "k d3"), R(92, 60, 78, 6, "a h2"), A(58, 26, 50, 2, "r"));
  B["kl-zug"] = kleb("Zug auf die ganze Fläche", R(40, 34, 110, 16, "k h"), R(40, 56, 110, 16, "k h"), R(40, 50, 110, 6, "a h2"), A(95, 34, 95, 6, "r"), A(95, 72, 95, 102, "r"));

  /* ---------- Prozesse ---------- */
  const sechseck = (x, y, t, c = "k h") => [P(`M${x - 62} ${y}l14 -18h96l14 18l-14 18h-96Z`, c), T(x, y + 5, t, "k1")];
  const fkt = (x, y, t) => [R(x - 60, y - 18, 120, 36, "k h", 10), T(x, y + 5, t, "k1")];
  const op = (x, y, t, c = "k w") => [C(x, y, 15, c), T(x, y + 5, t, "k1")];
  B["epk-xor"] = svg(340, 190, "Funktion, dann XOR, dann zwei Ereignisse", fkt(170, 28, "Ware prüfen"), L(170, 46, 170, 72), op(170, 87, "XOR", "r w"), A(158, 96, 90, 140), A(182, 96, 250, 140), sechseck(84, 160, "Ware i. O."), sechseck(256, 160, "Ware n. i. O."));
  B["epk-falsch"] = svg(340, 190, "Ereignis, dann ein Operator mit Fragezeichen, dann zwei Funktionen", sechseck(170, 28, "Auftrag da"), L(170, 46, 170, 72), op(170, 87, "?", "r w"), A(158, 96, 90, 140), A(182, 96, 250, 140), fkt(84, 160, "Teile holen"), fkt(256, 160, "Papiere drucken"));
  B["epk-falsch-l"] = B["epk-falsch"].replace(">?<", ">∧<");
  const kl = (alt, ...b) => svg(110, 100, alt, b);
  B["ev-start"] = kl("Dünner einfacher Kreis", C(55, 50, 32));
  B["ev-zwischen"] = kl("Doppelter dünner Kreis", C(55, 50, 32), C(55, 50, 25));
  B["ev-ende"] = kl("Dicker Kreis", C(55, 50, 30, "k d5"));
  B["ev-strich"] = kl("Gestrichelter Kreis", C(55, 50, 32, "k s2"));
  const raute = (alt, ...b) => kl(alt, P("M55 10L95 50L55 90L15 50Z"), b);
  B["gw-x"] = raute("Raute mit X", L(42, 37, 68, 63, "k d5"), L(68, 37, 42, 63, "k d5"));
  B["gw-plus"] = raute("Raute mit Plus", L(55, 31, 55, 69, "k d5"), L(36, 50, 74, 50, "k d5"));
  B["gw-kreis"] = raute("Raute mit Kreis", C(55, 50, 17, "k d5"));
  B["gw-stern"] = raute("Raute mit Fünfeck im Kreis", C(55, 50, 21), P("M55 36L68 46L63 62H47L42 46Z"));
  B["pools"] = svg(350, 200, "Zwei Pools mit Aufgaben und drei gestrichelten oder durchgezogenen Pfeilen", [[10, "Kunde"], [110, "Firma"]].map(([y, t]) => [R(10, y, 330, 80), L(36, y, 36, y + 80), `<text class="t k1" transform="translate(28 ${y + 40}) rotate(-90)" text-anchor="middle">${t}</text>`]), [[90, 50], [240, 50], [90, 150], [240, 150]].map(([x, y]) => R(x - 34, y - 18, 68, 36, "k h", 7)), A(124, 50, 204, 50, "a"), T(164, 42, "1", "ta"), A(90, 68, 90, 130, "a s2"), T(102, 104, "2", "ta", "start"), A(124, 150, 204, 150, "r s2"), T(164, 142, "3", "tr"));
  B["ycim"] = svg(340, 210, "Y-Modell mit linkem und rechtem Ast", P("M30 20H110L170 100L230 20H310L205 150V196H135V150Z", "k h"), L(170, 100, 170, 196, "m s"), T(72, 14, "?", "tr gross").replace('y="14"', 'y="46"').replace('x="72"', 'x="88"'), T(252, 46, "CAx"), T(24, 120, "oben: Planung", "k1", "start").replace('x="24"', 'x="8"'), T(8, 186, "unten: Realisierung", "k1", "start").replace("Realisierung", "Umsetzung"));
  B["ycim-l"] = B["ycim"].replace(">?<", ">PPS<").replace("tr gross", "tr");
  B["pyramide"] = svg(320, 190, "Pyramide mit drei Ebenen, mittlere fehlt", P("M160 10L198 64H122Z", "k h"), P("M118 70H202L240 124H80Z", "r h2"), P("M76 130H244L282 184H38Z", "k h"), T(160, 54, "ERP"), T(160, 104, "?", "tr gross"), T(160, 163, "Maschinen, Anlagen"));
  B["pyramide-l"] = B["pyramide"].replace(">?<", ">MES<").replace("tr gross", "tr");
  B["regelkreis"] = svg(350, 180, "Regelkreis der Fertigung mit unbekanntem Rückführglied", [[60, 40, "ERP Soll"], [175, 40, "Regler"], [290, 40, "Produktion"]].map(([x, y, t]) => [R(x - 46, y - 18, 92, 36, "k h", 5), T(x, y + 5, t, "k1")]), A(106, 40, 128, 40), A(221, 40, 243, 40), R(129, 112, 92, 36, "r h2", 5), T(175, 136, "?", "tr gross"), P("M290 58V130H232", "k d"), A(250, 130, 223, 130), A(175, 112, 175, 60), T(266, 124, "Ist", "k1"), A(290, 4, 290, 21, "r"));
  B["regelkreis-l"] = B["regelkreis"].replace(">?<", ">MES misst<").replace("tr gross", "tr k1");

  /* ---------- Mathematik ---------- */
  B["wege"] = svg(300, 170, "Zwei verschiedene Wege von P1 nach P2", P("M40 140C60 20 180 10 260 40", "a d3"), P("M40 140C140 160 240 130 260 40", "r d3"), C(40, 140, 5, "fk"), C(260, 40, 5, "fk"), T(40, 162, "P1"), T(272, 34, "P2"));
  B["gauss"] = svg(280, 190, "Quelle im Inneren einer geschlossenen Hülle, Pfeile nach außen", C(140, 95, 56, "k h"), C(140, 95, 5, "fr"), [0, 1, 2, 3, 4, 5, 6, 7].map(i => A(140 + 30 * Math.cos(i * .785), 95 + 30 * Math.sin(i * .785), 140 + 84 * Math.cos(i * .785), 95 + 84 * Math.sin(i * .785), "a")));
  B["stokes"] = svg(300, 170, "Fläche mit Randkurve, innen kleine Wirbel", `<ellipse class="a h2 d3" cx="150" cy="85" rx="120" ry="62"/>`, [[100, 70], [150, 105], [200, 70], [150, 55], [90, 105], [210, 105]].map(([x, y]) => [P(`M${x + 11} ${y}A11 11 0 1 0 ${x} ${y + 11}`, "k"), A(x - 3, y + 11, x + 6, y + 11)]), A(140, 147, 168, 146, "a"));
  B["hoehen"] = svg(320, 200, "Höhenlinien mit drei Pfeilen am Punkt P", [30, 58, 88].map(r => `<ellipse class="m d" cx="110" cy="100" rx="${r * 1.15}" ry="${r}"/>`), T(110, 105, "Gipfel", "k1"), C(177, 100, 4, "fk"), T(188, 122, "P", "", "start"), A(177, 100, 148, 100, "a"), T(152, 90, "A", "ta"), A(177, 100, 177, 48, "a"), T(188, 58, "B", "ta", "start"), A(177, 100, 236, 100, "a"), T(246, 105, "C", "ta", "start"));
  const feld = (alt, f) => svg(160, 130, alt, [-2, -1, 0, 1, 2].flatMap(i => [-2, -1, 0, 1, 2].map(j => { const [u, v] = f(i, j), x = 80 + i * 29, y = 65 - j * 24, q = Math.hypot(u, v); if (!q) return C(x, y, 2, "fk"); const s = 5 + 2.6 * q; return A(x - u / q * s, y + v / q * s, x + u / q * s, y - v / q * s, "a"); })));
  B["f-wirbel"] = feld("Pfeile laufen im Kreis", (x, y) => [-y, x]);
  B["f-quelle"] = feld("Pfeile laufen vom Mittelpunkt weg", (x, y) => [x, y]);
  B["f-konst"] = feld("Alle Pfeile gleich", () => [1.6, 0]);
  const g = x => 150 - .0016 * Math.pow(x - 40, 2);
  B["newton"] = svg(320, 190, "Tangente an die Kurve schneidet die Achse näher an der Nullstelle", A(20, 130, 305, 130), kurve(x => g(x), 60, 300, "a d3"), L(270, 130, 270, g(270), "m s"), L(270, g(270), 185.6, 130, "r d"), C(270, g(270), 4, "fr"), T(270, 150, "x₀"), T(190, 150, "x₁", "tr"), C(151.8, 130, 4, "fg"), T(146, 120, "Nullstelle", "tg", "end"));
  B["simpson"] = svg(320, 190, "Fünf Stützstellen y0 bis y4 mit Gewichten", A(20, 150, 308, 150), kurve(x => 80 - 34 * Math.sin((x - 40) / 42), 50, 290, "a d3"), [0, 1, 2, 3, 4].map(i => { const x = 50 + i * 60; return [L(x, 150, x, 80 - 34 * Math.sin((x - 40) / 42), "m d"), T(x, 168, "y" + "₀₁₂₃₄"[i], "k1"), T(x, 186, i % 4 === 0 ? "1" : "?", i % 4 === 0 ? "" : "tr")]; }));
  { let i = 0; B["simpson-l"] = B["simpson"].replace(/>\?</g, () => ">" + ["4", "2", "4"][i++] + "<"); }
  B["euler"] = svg(320, 180, "Euler folgt der Tangente und liegt unter der Kurve", achsen(40, 155, 265, 135, "x", "y"), kurve(x => 155 - 40 * Math.exp((x - 60) / 190), 60, 280, "a d3"), P(`M60 115L170 ${n(115 - 110 * 40 / 190)}L280 ${n(115 - 110 * 40 / 190 - 110 * (40 + 110 * 40 / 190) / 190)}`, "r d"), T(284, 46, "exakt", "ta", "end").replace('x="284"', 'x="236"'), T(284, 84, "Euler", "tr", "start").replace('x="284"', 'x="250"').replace('y="84"', 'y="96"'));
  B["differenz"] = svg(320, 190, "Zentrale Sekante ist fast parallel zur Tangente", A(20, 165, 305, 165), kurve(x => 160 - Math.pow(x / 62, 3) * 1.25, 60, 292, "a d3"), [["r d", 110, 270]].map(([c, a, b]) => L(a, 160 - Math.pow(a / 62, 3) * 1.25, b, 160 - Math.pow(b / 62, 3) * 1.25, c)), [[110, "x₀−h"], [190, "x₀"], [270, "x₀+h"]].map(([x, t]) => [C(x, 160 - Math.pow(x / 62, 3) * 1.25, 4, "fk"), T(x, 184, t, "k1")]));

  /* ---------- Thermodynamik ---------- */
  B["druck"] = svg(300, 190, "Absolutdruck ist Umgebungsdruck plus Überdruck", L(30, 170, 280, 170), T(284, 186, "Vakuum", "k1", "end"), R(110, 130, 60, 40, "k h"), R(110, 30, 60, 100, "a h2"), T(140, 155, "p_umg", "k1"), T(140, 84, "p_ü", "ta"), L(190, 30, 190, 170, "r d"), L(184, 30, 196, 30, "r"), L(184, 170, 196, 170, "r"), T(204, 104, "p_abs", "tr", "start"));
  B["kolben"] = svg(340, 150, "Gas schiebt Kolben gegen Umgebungsdruck und Kolbenstange", P("M240 30H30V120H240", "k d3"), R(140, 32, 20, 86, "k h"), L(160, 75, 310, 75, "k d5"), T(84, 80, "Gas"), A(108, 52, 136, 52, "a"), A(206, 52, 164, 52, "r"), T(212, 50, "p_umg", "tr", "start"), T(306, 100, "Nutzarbeit", "tg", "end"));
  B["starr"] = svg(280, 170, "Starrer geschlossener Behälter wird von unten beheizt", R(70, 20, 140, 90, "k d5", 6), T(140, 70, "V = konst"), [100, 140, 180].map(x => A(x, 158, x, 118, "r")), T(224, 145, "Q", "tr"));
  B["drossel"] = svg(340, 130, "Rohr mit Engstelle, Druck davor hoch, danach niedrig", P("M20 30H150V56M150 84V110H20M150 30H320M150 110H320", "k d3"), A(40, 70, 130, 70, "a"), A(180, 70, 290, 70, "a"), T(80, 56, "p₁ hoch"), T(236, 56, "p₂ niedrig"));
  B["ts"] = svg(320, 200, "T-s-Diagramm mit drei Linien durch einen Punkt", achsen(40, 175, 265, 160, "s", "T"), L(150, 40, 150, 165, "r d3"), T(158, 44, "1", "tr", "start"), L(60, 110, 280, 110, "g d3"), T(284, 106, "2", "tg", "start"), kurve(x => 175 - 65 * Math.exp((x - 150) / 105), 60, 236, "a d3"), T(214, 44, "3", "ta", "end"), C(150, 110, 4, "fk"));
  B["nassdampf"] = svg(340, 150, "Zustand liegt bei einem Viertel zwischen Siedelinie und Taulinie", L(40, 80, 300, 80, "k d"), L(40, 66, 40, 94, "a d3"), L(300, 66, 300, 94, "a d3"), T(40, 56, "v′"), T(300, 56, "v″"), T(40, 116, "x = 0", "k1"), T(300, 116, "x = 1", "k1"), C(105, 80, 6, "fr"), T(105, 56, "v", "tr"), L(44, 134, 101, 134, "r d"), T(110, 139, "¼ der Strecke", "tr", "start"));
  return B;
})();
if (typeof module !== "undefined") module.exports = Bilder;
