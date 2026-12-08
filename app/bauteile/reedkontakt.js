/* Bauteil: Reedkontakt */
(() => {
  // Feld eines Stabmagneten am Ort des Reedkontakts (vereinfachtes Dipolgesetz): B = B0 · (r0 / (d + r0))³
  const R0 = 8;                                  // mm, Maßstab des Magneten
  const B_AN = 3.8e-3, B_AB = 2.0e-3;            // Anzug- und Abfall-Flussdichte des Reedkontakts in T
  const MAGNET = { schwach: 0.03, mittel: 0.06, stark: 0.15 };   // B0 in T
  const bFeld = (d, b0) => b0 * Math.pow(R0 / (Math.max(0, d) + R0), 3);
  const dFuer = (b, b0) => R0 * Math.cbrt(b0 / b) - R0;          // Abstand, bei dem das Feld b erreicht

  /** Reedkontakt als Bild (Glasröhrchen mit zwei Zungen), waagerecht, Mitte (x, y).
   *  Liefert { g, links, rechts, setz(biegung 0…1) } – Anschlüsse sind die Drahtenden. */
  function reedBild(s, x, y, opt = {}) {
    const g = BT.el(s, 'g');
    const lang = opt.lang || 140;                 // halbe Länge des Glasröhrchens
    const glas = BT.el(g, 'rect', { x: x - lang, y: y - 24, width: 2 * lang, height: 48, rx: 24, class: 'glas', style: 'fill-opacity:.55' });
    const links = [x - lang - 60, y - 6], rechts = [x + lang + 60, y + 6];
    // Anschlussdrähte bis in die Glasdurchführung
    BT.el(g, 'rect', { x: links[0], y: y - 8, width: 70, height: 4, class: 'metall' });
    BT.el(g, 'rect', { x: x + lang - 10, y: y + 4, width: 70, height: 4, class: 'metall' });
    const zl = BT.el(g, 'path', { class: 'metall' }), zr = BT.el(g, 'path', { class: 'metall' });
    const wurzelL = x - lang + 10, spitzeL = x + 25, wurzelR = x + lang - 10, spitzeR = x - 25;
    const setz = (b) => {
      const dl = 5 * b;                            // Spitzen bewegen sich aufeinander zu
      zl.setAttribute('d', `M ${wurzelL} ${y - 9} L ${spitzeL} ${(y - 9 + dl).toFixed(1)} L ${spitzeL} ${(y - 4 + dl).toFixed(1)} L ${wurzelL} ${y - 3} Z`);
      zr.setAttribute('d', `M ${wurzelR} ${y + 3} L ${spitzeR} ${(y + 4 - dl).toFixed(1)} L ${spitzeR} ${(y + 9 - dl).toFixed(1)} L ${wurzelR} ${y + 9} Z`);
    };
    setz(0);
    BT.anschluss(g, ...links); BT.anschluss(g, ...rechts);
    if (opt.titel) BT.hilfe(g, opt.titel, opt.hilfeText || '');
    BT.treffer(g, x - lang - 60, y - 26, 2 * lang + 120, 52);
    return { g, links, rechts, setz, glas };
  }

  /** Stabmagnet (N rot, S grün), waagerecht; liefert die Gruppe, verschiebbar per transform. */
  function stabmagnet(s, x, y, b, h, nLinks = true) {
    const g = BT.el(s, 'g');
    const n = nLinks ? x : x + b / 2, sx = nLinks ? x + b / 2 : x;
    BT.el(g, 'rect', { x: n, y, width: b / 2, height: h, style: 'fill:#dc2626;stroke:var(--draht);stroke-width:1.5' });
    BT.el(g, 'rect', { x: sx, y, width: b / 2, height: h, style: 'fill:#16a34a;stroke:var(--draht);stroke-width:1.5' });
    BT.el(g, 'text', { x: n + b / 4, y: y + h / 2 + 6, 'text-anchor': 'middle', style: 'fill:#fff;font-weight:700;font-size:17px' }, 'N');
    BT.el(g, 'text', { x: sx + b / 4, y: y + h / 2 + 6, 'text-anchor': 'middle', style: 'fill:#fff;font-weight:700;font-size:17px' }, 'S');
    return g;
  }

  BT.register({
    id: 'reedkontakt',
    name: 'Reedkontakt',
    kurz: 'Zwei Eisenzungen in einem Glasröhrchen, die sich unter einem Magnetfeld berühren – ein Schalter, den ein Magnet betätigt.',
    suchwoerter: ['reed', 'reedkontakt', 'reedschalter', 'reed-relais', 'schutzgaskontakt', 'magnetschalter', 'türkontakt', 'fensterkontakt', 'fahrradtacho', 'magnet'],
    symbol(svg) {
      // Schließer, umgeben von der Glashülle (Schutzgaskontakt)
      BT.el(svg, 'ellipse', { cx: 80, cy: 50, rx: 44, ry: 26, class: 'symbol', style: 'fill:none' });
      BT.draht(svg, [[8, 50], [58, 50]]);
      BT.el(svg, 'line', { x1: 58, y1: 50, x2: 100, y2: 36, class: 'draht' });
      BT.draht(svg, [[102, 50], [152, 50]]);
    },
    abschnitte: {
      aufbau: `
        <p>Ein Reedkontakt (englisch <i>reed</i> = Schilfrohr, Zunge) besteht aus nur drei Teilen:</p>
        <ul>
          <li><b>Zwei Kontaktzungen</b> aus einer weichmagnetischen Eisen-Nickel-Legierung (etwa 52 % Nickel). Sie sind gleichzeitig Kontaktfeder, Leiter und Teil des magnetischen Kreises.</li>
          <li>Die Zungenenden überlappen sich mit einem winzigen <b>Spalt</b> von einigen Hundertstel bis Zehntel Millimetern. Die Kontaktflächen sind mit Rhodium, Ruthenium oder Gold beschichtet.</li>
          <li>Ein dicht verschmolzenes <b>Glasröhrchen</b>, gefüllt mit Schutzgas (Stickstoff) oder evakuiert. Die Kontakte sind so vor Staub, Feuchtigkeit und Oxidation geschützt.</li>
        </ul>
        <p>Typische Glaslängen liegen zwischen 5 und 50 mm. Es gibt Reedkontakte als <b>Schließer</b> (die häufigste Form), als <b>Wechsler</b> (mit einer zusätzlichen nichtmagnetischen Gegenzunge) und als bistabile Ausführung mit kleinem Haltemagneten.</p>
        <p>Baut man eine Spule um den Reedkontakt, entsteht ein <b>Reed-Relais</b>: sehr schnell, mit winziger Steuerleistung und galvanisch getrennt – beliebt in Messtechnik und Prüfautomaten.</p>
        <p>Im Schaltplan zeichnet man ihn meist als Schließer mit einem Kreis oder Oval darum, das die Glashülle andeutet.</p>`,
      funktion: `
        <p>Ein äußeres Magnetfeld, ob von einem Dauermagneten oder einer Spule, durchsetzt die Zungen. Weil sie aus weichmagnetischem Material bestehen, werden sie selbst zu Magneten: An den überlappenden Enden entstehen <b>entgegengesetzte Pole</b> (N gegenüber S). Diese ziehen sich an. Sobald die Anziehung größer ist als die Federkraft der Zungen, <b>springen</b> sie zusammen, und der Kontakt schließt.</p>
        <p>Der Zusammenschluss ist ein schneller, sauberer Sprung: Je kleiner der Spalt wird, desto stärker wird die Anziehung – die Bewegung verstärkt sich selbst. Entfernt man den Magneten, federn die Zungen zurück, und der Kontakt öffnet.</p>
        <p><b>Hysterese:</b> Sind die Zungen geschlossen, ist der magnetische Kreis fast ohne Luftspalt und das Feld in den Zungen viel stärker. Zum Halten genügt daher ein schwächeres äußeres Feld als zum Anziehen. Der Kontakt <b>öffnet erst bei einem größeren Abstand</b> des Magneten, als er geschlossen hat. Dieser Unterschied verhindert Flattern, wenn der Magnet gerade an der Schaltschwelle steht.</p>
        <p><b>Richtung des Magneten:</b> Am stärksten wirkt ein Magnet, dessen Achse parallel zum Reedkontakt liegt. Steht der Magnet quer oder genau mittig mit einem Pol, können die Zungen gleichnamig magnetisiert werden – dann schließt der Kontakt nicht oder nur an bestimmten Stellen. Bewegt man einen Magneten an einem Reedkontakt entlang, kann er deshalb auch zwei- oder dreimal schließen.</p>
        <p class="merke">Ein Reedkontakt ist ein Schalter ohne Berührung von außen: Ein Magnet in der Nähe schließt ihn, und weil er erst bei größerem Abstand wieder öffnet, schaltet er sauber und ohne Flattern.</p>`,
      formeln: `
        <span class="formel">B(d) ≈ B<sub>0</sub> · (r<sub>0</sub> / (d + r<sub>0</sub>))³ &nbsp;&nbsp; (Feld eines kleinen Magneten fällt mit der dritten Potenz des Abstands)</span>
        <span class="formel">Anzug: B ≥ B<sub>an</sub> &nbsp;&nbsp;&nbsp; Abfall: B &lt; B<sub>ab</sub> &nbsp;&nbsp;&nbsp; B<sub>ab</sub> &lt; B<sub>an</sub></span>
        <span class="formel">Θ = N · I &nbsp;&nbsp; (Erregung durch eine Spule, Einheit Amperewindungen AW bzw. AT)</span>
        <p>Die Empfindlichkeit eines Reedkontakts wird in <b>Amperewindungen</b> angegeben: Das ist die Durchflutung Θ einer genormten Prüfspule, bei der er anzieht. Ein empfindlicher Kontakt zieht schon bei 10 AW an, ein unempfindlicher erst bei 50 AW. In der Animation: Anzug bei 3,8 mT, Abfall bei 2,0 mT am Ort des Kontakts.</p>
        <table>
          <tr><th>Kennwert</th><th>Kleiner Reedkontakt (Glas 14 mm)</th><th>Leistungs-Reedkontakt (Glas 50 mm)</th></tr>
          <tr><td>Schaltspannung</td><td>max. 100 … 200 V DC</td><td>max. 400 V DC</td></tr>
          <tr><td>Schaltstrom</td><td>0,5 A</td><td>bis 3 A</td></tr>
          <tr><td>Schaltleistung</td><td>10 W</td><td>50 … 100 W</td></tr>
          <tr><td>Kontaktwiderstand</td><td>≤ 100 mΩ</td><td>≤ 100 mΩ</td></tr>
          <tr><td>Isolationswiderstand</td><td>≥ 10<sup>12</sup> Ω</td><td>≥ 10<sup>10</sup> Ω</td></tr>
          <tr><td>Anzugserregung</td><td>10 … 30 AW</td><td>40 … 100 AW</td></tr>
          <tr><td>Abfall / Anzug</td><td>etwa 40 … 80 %</td><td>etwa 40 … 80 %</td></tr>
          <tr><td>Schaltzeit (mit Prellen)</td><td>≈ 0,5 ms</td><td>≈ 2 ms</td></tr>
          <tr><td>Lebensdauer</td><td>10<sup>8</sup> … 10<sup>9</sup> Schaltspiele (kleine Last)</td><td>10<sup>6</sup> … 10<sup>7</sup></td></tr>
        </table>
        <p class="klein">Richtwerte typischer Reedkontakte. Bei Last mit Einschaltstromspitzen (Lampen, Kondensatoren) sinkt die Lebensdauer stark.</p>`,
      anwendungen: `
        <ul>
          <li><b>Tür- und Fensterkontakte</b> in Alarmanlagen: Der Magnet sitzt im Flügel, der Reedkontakt im Rahmen. Geschlossenes Fenster = Kontakt zu; wird es geöffnet, öffnet der Kontakt und die Anlage meldet es.</li>
          <li><b>Fahrradtacho:</b> Ein Magnet an der Speiche schließt bei jeder Umdrehung kurz den Reedkontakt an der Gabel. Der Tachocomputer misst die Zeit zwischen zwei Impulsen und berechnet aus dem Radumfang die Geschwindigkeit.</li>
          <li><b>Füllstandsmesser:</b> Ein Schwimmer mit Ringmagnet gleitet an einem Rohr mit Reedkontakten entlang.</li>
          <li><b>Zähler</b> für Wasser- und Gasuhren (Impulsausgang), Windmesser, Regenmesser mit Kippwaage</li>
          <li><b>Reed-Relais</b> in Messgeräten und Prüfautomaten: schnell, kleine Steuerleistung, sehr hoher Isolationswiderstand</li>
          <li><b>Endlagenschalter</b> an Pneumatikzylindern (Magnetring am Kolben) und Deckelschalter an Laptops und Klapphandys</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Dauermagnet:</b> Stärke, Abstand und Ausrichtung bestimmen, wann er schaltet – siehe Animation.</li>
          <li><b>Mit <a href="#spule">Spule</a>:</b> ergibt ein Reed-Relais. Beim Abschalten der Spule braucht der Treiber eine Freilaufdiode.</li>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> wie ein Taster an einem Eingang mit Pull-up-Widerstand; auch ein Reedkontakt prellt kurz und wird deshalb entprellt (siehe <a href="#taster">Schalter und Taster</a>).</li>
          <li><b>Mit <a href="#led">LED</a> oder <a href="#widerstand">Widerstand</a>:</b> Ein Vorwiderstand begrenzt den Strom – die zarten Kontakte vertragen nur wenige hundert Milliampere.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a> und Glühlampen:</b> Einschaltstromspitzen können die Kontakte verschweißen. Ein Widerstand in Reihe schützt sie.</li>
          <li><b>Mit <a href="#relais">Relais</a>:</b> Soll ein Reedkontakt große Lasten schalten, steuert er ein Relais oder einen Transistor an.</li>
          <li><b>Im Vergleich zum Hallsensor:</b> Ein Hallsensor misst Magnetfelder elektronisch und verschleißfrei, braucht aber eine Versorgungsspannung. Der Reedkontakt braucht keinen Strom und ist ein echter, potentialfreier Schalter.</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Ein Magnet nähert sich: Anzug, Abfall und Hysterese',
        beschreibung: 'Schiebe den Magneten mit dem Regler näher heran, bis die Zungen zusammenspringen und die LED leuchtet. Entferne ihn dann wieder: Der Kontakt öffnet erst bei einem deutlich größeren Abstand. Im Diagramm siehst du, wie das Feld mit dem Abstand abnimmt, und die beiden Schaltschwellen. <i>Zungen und Spalt nicht maßstäblich.</i>',
        viewBox: '0 0 800 560',
        regler: [
          { id: 'd', label: 'Abstand des Magneten', min: 2, max: 40, schritt: 0.5, wert: 30, format: (v) => BT.fmt(v / 1000, 'm') },
          { id: 'mag', label: 'Magnet', typ: 'auswahl', wert: 'mittel', optionen: [['schwach', 'schwach'], ['mittel', 'mittel (Ferrit)'], ['stark', 'stark (Neodym)']] },
        ],
        setup(c) {
          const s = c.svg; c.d = c.p.d; c.zu = false; c.biegung = 0;
          const Y = 220, X = 310;
          c.Y = Y;
          // Feldlinien (unter allem anderen)
          c.feld = BT.el(s, 'g', { class: 'deko' });
          c.linien = [];
          for (let k = 0; k < 5; k++) c.linien.push(BT.el(c.feld, 'path', { class: 'magnetlinie', 'stroke-dasharray': '8 7', fill: 'none' }));
          // Reedkontakt
          c.reed = reedBild(s, X, Y, { titel: BT.T('Reedkontakt', 'Reed switch'), hilfeText: () => BT.T(
            `Zwei Eisen-Nickel-Zungen im Glasröhrchen. Am Kontakt herrschen gerade ${BT.fmt(c.B, 'T')}. Sie ziehen bei ${BT.fmt(B_AN, 'T')} an und fallen erst unter ${BT.fmt(B_AB, 'T')} ab. Gerade ${c.zu ? 'geschlossen' : 'offen'}.`,
            `Two iron-nickel reeds in a glass tube. The field at the contact is ${BT.fmt(c.B, 'T')} right now. They pull in at ${BT.fmt(B_AN, 'T')} and release only below ${BT.fmt(B_AB, 'T')}. Currently ${c.zu ? 'closed' : 'open'}.`) });
          BT.text(s, X, Y + 50, BT.T('Glasröhrchen mit Schutzgas', 'glass tube with inert gas'), 'klein-beschr');
          BT.text(s, X, Y + 68, BT.T('zwei Eisen-Nickel-Zungen', 'two iron-nickel reeds'), 'klein-beschr');
          // Pole an den Zungenspitzen (Magnetisierung)
          c.pole = BT.el(s, 'g', { class: 'deko' });
          BT.text(c.pole, X + 32, Y - 12, 'N', 'klein-beschr');   // Fluss läuft von links nach rechts: linke Spitze N, rechte Spitze S
          BT.text(c.pole, X - 32, Y + 19, 'S', 'klein-beschr');
          // Magnet
          c.magnet = stabmagnet(s, X - 100, 0, 200, 30);
          c.magnetTreffer = BT.hilfe(BT.treffer(c.magnet, X - 100, 0, 200, 30), BT.T('Dauermagnet', 'Permanent magnet'), () => BT.T(
            `Abstand zum Reedkontakt: ${BT.fmt(c.d / 1000, 'm')}. Sein Feld magnetisiert die Zungen so, dass sich an den Spitzen ein Nord- und ein Südpol gegenüberstehen.`,
            `Distance to the reed switch: ${BT.fmt(c.d / 1000, 'm')}. Its field magnetises the reeds so that a north and a south pole face each other at the tips.`));
          // Stromkreis mit LED
          BT.draht(s, [c.reed.links, [60, Y - 6], [60, 270]]);
          BT.zweipol(s, 'bat', 60, 270, 60, 370, { hilfeText: BT.T('Batterie 5 V für die Anzeige-LED.', 'Battery 5 V for the indicator LED.') });
          BT.text(s, 38, 326, '5 V', 'beschr', 'end');
          BT.draht(s, [[60, 370], [60, 400], [560, 400], [560, 370]]);
          BT.draht(s, [c.reed.rechts, [560, Y + 6], [560, 240]]);
          const led = BT.zweipol(s, 'LED', 560, 240, 560, 300, { halb: 18, hilfe: [BT.T('Anzeige-LED', 'Indicator LED'), ''],
            hilfeText: () => BT.T(`Leuchtet, wenn der Reedkontakt geschlossen ist – gerade ${c.zu ? 'an' : 'aus'}.`, `Lights when the reed switch is closed – currently ${c.zu ? 'on' : 'off'}.`) });
          c.ledSym = led.sym.querySelector('path');
          BT.zweipol(s, 'R', 560, 300, 560, 370, { halb: 18, hilfe: [BT.T('Vorwiderstand', 'Series resistor'), ''],
            hilfeText: BT.T('330 Ω begrenzen den Strom auf etwa 9 mA – das schont die zarten Kontakte und die LED.', '330 Ω limits the current to about 9 mA – this protects the delicate contacts and the LED.') });
          BT.text(s, 598, 275, 'LED', 'klein-beschr', 'start');
          BT.text(s, 580, 340, 'R_V = 330 Ω', 'klein-beschr', 'start');
          c.fluss = new BT.Fluss(s, `M60,370 L60,400 L560,400 L560,370 L560,300 L560,240 L560,${Y + 6} L${c.reed.rechts[0]},${Y + 6} L${c.reed.links[0]},${Y - 6} L60,${Y - 6} L60,270`, 30);
          c.zustand = BT.text(s, 690, 200, '', 'beschr');
          c.zustand2 = BT.text(s, 690, 224, '', 'klein-beschr');
          // Diagramm B(d)
          c.kl = new BT.Kennlinie(s, { x: 90, y: 450, b: 670, h: 80, xmin: 0, xmax: 40, ymin: 0, ymax: 0.01,
            xname: BT.T('Abstand d in mm', 'distance d in mm'), yname: BT.T('B in mT (0 … 10)', 'B in mT (0 … 10)'),
            fn: (x) => bFeld(x, MAGNET[c.p.mag]),
            hilfe: BT.T('Flussdichte am Reedkontakt über dem Abstand des Magneten. Die gestrichelten Linien sind die Schwellen: oben Anzug (3,8 mT), unten Abfall (2,0 mT). Zwischen den beiden Abständen liegt die Hysterese.',
              'Flux density at the reed switch versus the distance of the magnet. The dashed lines are the thresholds: top pull-in (3.8 mT), bottom release (2.0 mT). The hysteresis lies between the two distances.') });
          c.kl.xmin = 0; c.kl.xmax = 40;
          c.kl.setFn(c.kl.fn);
          const kg = c.kl.g, ky = (b) => c.kl.yp(b);
          // Beschriftung der Schwellen: Anzug rechts über seiner Linie, Abfall links unter seiner Linie (dort verläuft die Kurve oben)
          for (const [b, t, x, dy, anker] of [[B_AN, BT.T('Anzug 3,8 mT', 'pull-in 3.8 mT'), 754, -4, 'end'], [B_AB, BT.T('Abfall 2,0 mT', 'release 2.0 mT'), 96, 12, 'start']]) {
            BT.el(kg, 'line', { x1: 90, x2: 760, y1: ky(b), y2: ky(b), class: 'kurve kurve2', 'stroke-dasharray': '6 5', 'stroke-width': 1.5 });
            BT.text(kg, x, ky(b) + dy, t, 'achse', anker);
          }
          c.hystG = BT.el(kg, 'g');
          for (let x = 0; x <= 30; x += 10) BT.text(kg, c.kl.xp(x), 544, String(x), 'achse');
        },
        aenderung(c) {
          const b0 = MAGNET[c.p.mag];
          c.kl.setFn((x) => bFeld(x, b0));
          // Kurve selbst zeichnen: Sie beginnt genau dort, wo sie von oben in den Rahmen eintritt
          const pkt = [], x0 = Math.max(0, dFuer(c.kl.ymax, b0));
          for (let i = 0; i <= 160; i++) { const x = x0 + (40 - x0) * i / 160; pkt.push(c.kl.xp(x).toFixed(1) + ',' + c.kl.yp(bFeld(x, b0)).toFixed(1)); }
          c.kl.kurve.setAttribute('points', pkt.join(' '));
          c.dAn = dFuer(B_AN, b0); c.dAb = dFuer(B_AB, b0);
          c.hystG.innerHTML = '';
          const y1 = c.kl.y, y2 = c.kl.y + c.kl.h;
          BT.el(c.hystG, 'rect', { x: c.kl.xp(c.dAn), y: y1, width: c.kl.xp(c.dAb) - c.kl.xp(c.dAn), height: y2 - y1, style: 'fill:var(--akzent2);opacity:.12' });
          for (const d of [c.dAn, c.dAb]) BT.el(c.hystG, 'line', { x1: c.kl.xp(d), x2: c.kl.xp(d), y1, y2, class: 'kurve kurve3', 'stroke-dasharray': '4 4', 'stroke-width': 1.3 });
        },
        update(c, dt) {
          const b0 = MAGNET[c.p.mag];
          c.d += BT.clamp(c.p.d - c.d, -25 * dt, 25 * dt);           // Magnet gleitet mit 25 mm/s
          c.B = bFeld(c.d, b0);
          if (c.B >= B_AN) c.zu = true;
          if (c.B < B_AB) c.zu = false;
          const vor = BT.clamp(c.B / B_AN, 0, 1) * 0.3;               // leichte Vorbiegung, dann Sprung
          c.biegung += BT.clamp((c.zu ? 1 : vor) - c.biegung, -10 * dt, 10 * dt);
          c.reed.setz(c.biegung);
          // Magnet zeichnen: Unterkante 3 px je mm über der Glasoberkante
          const unten = c.Y - 26 - c.d * 3.4, oben = unten - 30;
          c.magnet.setAttribute('transform', `translate(0,${oben.toFixed(1)})`);
          // Feldlinien: vom Nordpol (links) zum Südpol (rechts)
                    // Unten: Die Zungen sammeln den Fluss – er läuft vom Nordpol in die linke Zunge, über den Spalt
          // in die rechte Zunge und zurück zum Südpol. Oben: freie Feldlinien über dem Magneten.
          const u = unten.toFixed(1), Y = c.Y;
          c.linien.forEach((l, k) => {
            let d;
            if (k < 3) {
              const yk = Y - 3 + 3 * k, a = 8 * k;
              d = `M ${216 + a} ${u} C ${150 - a} ${(unten + 30).toFixed(1)}, ${120 - a} ${yk}, 180 ${yk} L 440 ${yk} C ${500 + a} ${yk}, ${470 + a} ${(unten + 30).toFixed(1)}, ${404 - a} ${u}`;
            } else {
              const ry = 26 + (k - 3) * 24, e = 10 + (k - 3) * 6;
              d = `M ${210 + e} ${oben.toFixed(1)} A ${100 - e} ${ry} 0 0 1 ${410 - e} ${oben.toFixed(1)}`;
            }
            l.setAttribute('d', d);
            l.setAttribute('stroke-dashoffset', (-c.t * 30 - k * 4).toFixed(1));
          });
          c.feld.style.opacity = (0.35 + 0.65 * BT.clamp(c.B / B_AN, 0, 1)).toFixed(2);
          c.pole.style.opacity = BT.clamp(c.B / B_AB - 0.3, 0, 1).toFixed(2);
          BT.leuchte(c.ledSym, [239, 68, 68], c.zu ? 1 : 0);
          c.fluss.setV(c.zu ? BT.vAusStrom(0.009, 0.001) : 0); c.fluss.sichtbar(c.zu); c.fluss.step(dt);
          c.kl.setPunkt(c.d, c.B);
          BT.setText(c.zustand, c.zu ? BT.T('Kontakt geschlossen', 'contact closed') : BT.T('Kontakt offen', 'contact open'));
          const hyst = c.d > c.dAn && c.d <= c.dAb;
          BT.setText(c.zustand2, hyst ? BT.T('Hysteresebereich: Zustand bleibt', 'hysteresis band: state is kept') : c.zu ? BT.T('LED leuchtet', 'LED on') : BT.T('LED aus', 'LED off'));
          c.anzeige(BT.T('Abstand d', 'Distance d'), BT.fmt(c.d / 1000, 'm'));
          c.anzeige(BT.T('Flussdichte am Kontakt', 'Flux density at the contact'), BT.fmt(c.B, 'T'));
          c.anzeige(BT.T('Kontakt', 'Contact'), c.zu ? BT.T('geschlossen', 'closed') : BT.T('offen', 'open'), c.zu);
          c.anzeige(BT.T('Schließt bei d ≤', 'Closes at d ≤'), BT.fmt(c.dAn / 1000, 'm'));
          c.anzeige(BT.T('Öffnet bei d >', 'Opens at d >'), BT.fmt(c.dAb / 1000, 'm'));
          c.anzeige(BT.T('LED-Strom', 'LED current'), c.zu ? BT.fmt(0.0091, 'A') : '0 A');
        },
      },
      {
        titel: 'Anwendung: Fahrradtacho',
        beschreibung: 'Ein Magnet an der Speiche fährt bei jeder Radumdrehung am Reedkontakt an der Gabel vorbei und schließt ihn kurz. Der Tachocomputer misst die Zeit zwischen zwei Impulsen und rechnet mit dem Radumfang die Geschwindigkeit aus: v = U / T. <i>Zeitlupe 4×.</i>',
        viewBox: '0 0 800 500',
        regler: [
          { id: 'v', label: 'Geschwindigkeit', min: 5, max: 60, schritt: 1, wert: 25, format: (v) => BT.T(`${v} km/h`, `${v} km/h`) },
          { id: 'rad', label: 'Radgröße', typ: 'auswahl', wert: '2.20', optionen: [['1.52', '20 Zoll (U = 1,52 m)'], ['2.07', '26 Zoll (U = 2,07 m)'], ['2.20', '28 Zoll (U = 2,20 m)']] },
        ],
        setup(c) {
          const s = c.svg;
          const MX = 210, MY = 270, RR = 170;                  // Radmitte und Reifenradius (Bild)
          c.M = [MX, MY];
          c.winkel = 0; c.ts = 0; c.zaehl = 0; c.zu = false; c.letzt = null; c.anzeigeV = null; c.impulse = 0; c.strecke = 0; c.pulsStart = 0; c.pulsDauer = null;
          // Rad
          c.rad = BT.el(s, 'g');
          BT.el(c.rad, 'circle', { cx: MX, cy: MY, r: RR, style: 'fill:none;stroke:var(--gedimmt);stroke-width:14' });
          BT.el(c.rad, 'circle', { cx: MX, cy: MY, r: RR - 14, style: 'fill:none;stroke:var(--metall);stroke-width:4' });
          for (let k = 0; k < 16; k++) {
            const w = k * Math.PI / 8;
            BT.el(c.rad, 'line', { x1: MX + 12 * Math.cos(w), y1: MY + 12 * Math.sin(w), x2: MX + (RR - 16) * Math.cos(w), y2: MY + (RR - 16) * Math.sin(w), style: 'stroke:var(--metall);stroke-width:1.5' });
          }
          BT.el(c.rad, 'circle', { cx: MX, cy: MY, r: 12, class: 'metall' });
          BT.hilfe(BT.treffer(c.rad, MX - RR, MY - RR, 2 * RR, 2 * RR), BT.T('Laufrad', 'Wheel'), () => BT.T(
            `Umfang ${String(c.p.rad).replace('.', ',')} m. Bei ${c.p.v} km/h macht es ${BT.fmt(c.n * 60, '')}Umdrehungen pro Minute.`,
            `Circumference ${c.p.rad} m. At ${c.p.v} km/h it makes ${BT.fmt(c.n * 60, '')}turns per minute.`));
          // Magnet an einer Speiche (dreht mit)
          c.magR = 112;
          const mg = BT.el(c.rad, 'g', { transform: `rotate(90 ${MX + c.magR} ${MY})` });
          BT.el(mg, 'rect', { x: MX + c.magR - 12, y: MY - 6, width: 12, height: 12, style: 'fill:#dc2626;stroke:var(--draht);stroke-width:1' });
          BT.el(mg, 'rect', { x: MX + c.magR, y: MY - 6, width: 12, height: 12, style: 'fill:#16a34a;stroke:var(--draht);stroke-width:1' });
          // Gabel (vor dem Rad) mit Reedsensor
          const gw = -70 * Math.PI / 180;                       // Richtung der Gabel
          const gx = MX + 230 * Math.cos(gw), gy = MY + 230 * Math.sin(gw);
          BT.el(s, 'line', { x1: MX, y1: MY, x2: gx, y2: gy, style: 'stroke:#64748b;stroke-width:9;stroke-linecap:round' });
          c.sensorR = 134;
          const sx = MX + c.sensorR * Math.cos(gw), sy = MY + c.sensorR * Math.sin(gw);
          c.sensorW = gw;
          c.sensor = BT.el(s, 'rect', { x: sx - 8, y: sy - 15, width: 26, height: 30, rx: 4, style: 'fill:#f8fafc;stroke:var(--draht);stroke-width:2' });
          c.sensorLed = BT.el(s, 'circle', { cx: sx + 5, cy: sy, r: 4, class: 'deko' });
          const p1 = [sx - 6, sy - 15], p2 = [sx + 2, sy - 15];   // Kabel links der Gabel nach oben
          const sg = BT.el(s, 'g'); BT.anschluss(sg, ...p1); BT.anschluss(sg, ...p2);
          BT.hilfe(BT.treffer(s, sx - 12, sy - 18, 34, 36), BT.T('Reedkontakt an der Gabel', 'Reed switch on the fork'), () => BT.T(
            `Schließt, wenn der Speichenmagnet näher als ${BT.fmt(c.dAn / 1000, 'm')} herankommt, und öffnet erst ab ${BT.fmt(c.dAb / 1000, 'm')}. Gerade ${c.zu ? 'geschlossen' : 'offen'}.`,
            `Closes when the spoke magnet comes closer than ${BT.fmt(c.dAn / 1000, 'm')} and opens again only beyond ${BT.fmt(c.dAb / 1000, 'm')}. Currently ${c.zu ? 'closed' : 'open'}.`));
          BT.text(s, sx + 24, sy + 5, BT.T('Reedkontakt', 'reed switch'), 'klein-beschr', 'start').setAttribute('style', 'paint-order:stroke;stroke:var(--flaeche);stroke-width:5px;stroke-linejoin:round');
          // Tachocomputer
          const tc = BT.block(s, 560, 70, 200, 120, '', { a: ['links', 0.35], b: ['links', 0.65] }, { titel: BT.T('Tachocomputer', 'Cycle computer'),
            hilfeText: () => BT.T(`Misst die Zeit zwischen zwei Impulsen (zuletzt ${c.T == null ? '–' : BT.fmt(c.T, 's')}) und rechnet v = U / T.`,
              `Measures the time between two pulses (last ${c.T == null ? '–' : BT.fmt(c.T, 's')}) and computes v = U / T.`) });
          c.tachoText = BT.text(s, 660, 130, '', 'gross-beschr');
          BT.text(s, 660, 160, 'km/h', 'klein-beschr');
          BT.text(s, 660, 212, BT.T('Tachocomputer', 'cycle computer'), 'klein-beschr');
          BT.draht(s, [p1, [p1[0], 24], [540, 24], [540, tc.a[1]], tc.a]);
          BT.draht(s, [p2, [p2[0], 36], [528, 36], [528, tc.b[1]], tc.b]);
          c.dAn = dFuer(B_AN, MAGNET.mittel); c.dAb = dFuer(B_AB, MAGNET.mittel);
          c.graph = new BT.Zeitgraph(s, { x: 470, y: 330, b: 300, h: 90, spanne: 2, ymin: -0.15, ymax: 1.15, ymaxText: BT.T('zu', 'closed'), yminText: BT.T('offen', 'open'),
            titel: BT.T('Reedkontakt (2 s)', 'Reed switch (2 s)'), kurven: [{ klasse: 'kurve2' }] });
          BT.text(s, 620, 455, BT.T('Jeder Impuls = eine Radumdrehung', 'each pulse = one wheel turn'), 'klein-beschr');
        },
        update(c, dt) {
          const U = parseFloat(c.p.rad), v = c.p.v / 3.6;
          c.n = v / U;
          const ziel = c.ts + dt / 4, h = 2e-4;
          const [MX, MY] = c.M;
          while (c.ts < ziel) {
            c.ts += h;
            c.winkel = (c.winkel + 2 * Math.PI * c.n * h) % (2 * Math.PI);
            const mx = MX + c.magR * Math.cos(c.winkel), my = MY + c.magR * Math.sin(c.winkel);
            const sx = MX + c.sensorR * Math.cos(c.sensorW), sy = MY + c.sensorR * Math.sin(c.sensorW);
            const dmm = Math.hypot(mx - sx, my - sy) * 0.5;          // 1 Bildpunkt = 0,5 mm
            const B = bFeld(dmm, MAGNET.mittel);
            const vorher = c.zu;
            if (B >= B_AN) c.zu = true;
            if (B < B_AB) c.zu = false;
            if (c.zu !== vorher) {
              c.graph.add(c.ts, [vorher ? 1 : 0]); c.graph.add(c.ts, [c.zu ? 1 : 0]);
              if (c.zu) {
                c.impulse++; c.strecke += U; c.pulsStart = c.ts;
                if (c.letzt != null) { c.T = c.ts - c.letzt; c.anzeigeV = U / c.T * 3.6; }
                c.letzt = c.ts;
              } else c.pulsDauer = c.ts - c.pulsStart;
            }
            if (++c.zaehl % 10 === 0) c.graph.add(c.ts, [c.zu ? 1 : 0]);   // alle 2 ms ein Punkt, dazu jede Flanke
          }
          c.rad.setAttribute('transform', `rotate(${(c.winkel * 180 / Math.PI).toFixed(2)} ${MX} ${MY})`);
          BT.leuchte(c.sensorLed, [250, 204, 21], c.zu ? 1 : 0);
          BT.setText(c.tachoText, c.anzeigeV == null ? '--' : (BT.sprache === 'en' ? c.anzeigeV.toFixed(1) : c.anzeigeV.toFixed(1).replace('.', ',')));
          c.anzeige(BT.T('Raddrehzahl', 'Wheel speed'), BT.fmt(c.n * 60, '') + BT.T('U/min', 'rpm'));
          c.anzeige(BT.T('Zeit pro Umdrehung T', 'Time per turn T'), BT.fmt(1 / c.n, 's'));
          c.anzeige(BT.T('Impulsdauer (Kontakt zu)', 'Pulse length (contact closed)'), c.pulsDauer == null ? '–' : BT.fmt(c.pulsDauer, 's'));
          c.anzeige(BT.T('Tacho zeigt', 'Computer shows'), c.anzeigeV == null ? '–' : BT.fmt(c.anzeigeV, '') + 'km/h');
          c.anzeige(BT.T('Gezählte Umdrehungen', 'Counted turns'), String(c.impulse));
          c.anzeige(BT.T('Strecke', 'Distance'), BT.fmt(c.strecke, 'm'));
        },
      },
    ],
  });
})();
