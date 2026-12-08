/* Bauteil: Hall-Sensor */
(() => {
  // Lehrmittel-Hallplättchen aus n- bzw. p-Germanium (wie im Physikpraktikum)
  const RH = 4.4e-3;            // Betrag der Hall-Konstante in m³/C
  const DICKE = 1e-3;           // Dicke d = 1 mm
  const BREITE = 10e-3;         // Breite b = 10 mm
  const QE = 1.602e-19;
  const NTR = 1 / (RH * QE);    // Ladungsträgerdichte ≈ 1,4·10²¹ m⁻³
  const BMAX = 300, IMAX = 30;  // Reglerbereich: ±300 mT, 0 … 30 mA
  const UHMAX = RH * IMAX * 1e-3 * BMAX * 1e-3 / DICKE;   // ≈ 39,6 mV

  // A3144 (unipolarer Hall-Schalter): typische Schaltpunkte eines Exemplars
  const B_OP = 0.022, B_RP = 0.0165;   // T (Südpol positiv)
  const BS = 0.25, D0 = 3;             // kleiner Neodym-Magnet: 250 mT an der Oberfläche, Abfall über ≈ 3 mm
  const R_MAG = 40;                    // Radius, auf dem der Magnet sitzt (mm)
  const ZL = 50;                       // Zeitlupe
  const upm = (v) => BT.fmt(v, 'U/min').replace('U/min', BT.T('U/min', 'rpm'));
  const bMagnet = (dmm) => BS / Math.pow(1 + (dmm / D0) * (dmm / D0), 1.5);

  /** Messgerät nach DIN EN 60617: Kreis mit Kennbuchstabe; Zuleitungen bis zu den Anschlüssen. */
  function messgeraet(s, x1, y1, x2, y2, buchstabe, opt = {}) {
    const g = BT.el(s, 'g', { class: 'zweipol' });
    const r = opt.r || 22, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l;
    BT.el(g, 'line', { x1, y1, x2: mx - ux * r, y2: my - uy * r, class: 'draht' });
    BT.el(g, 'line', { x1: mx + ux * r, y1: my + uy * r, x2, y2, class: 'draht' });
    BT.el(g, 'circle', { cx: mx, cy: my, r, class: 'symbol' });
    BT.text(g, mx, my + 6, buchstabe, 'beschr');
    BT.treffer(g, mx - r - 4, my - r - 4, 2 * r + 8, 2 * r + 8);
    BT.hilfe(g, opt.titel, opt.hilfeText);
    BT.anschluss(g, x1, y1); BT.anschluss(g, x2, y2);
    return { g, a: [x1, y1], b: [x2, y2] };
  }

  /** Ideale Stromquelle nach DIN EN 60617: Kreis mit Strich quer zur Leitung. */
  function stromquelle(s, x1, y1, x2, y2, opt = {}) {
    const g = BT.el(s, 'g', { class: 'zweipol' });
    const h = opt.halb || 20, r = h * 0.7, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l;
    BT.el(g, 'line', { x1, y1, x2: mx - ux * r, y2: my - uy * r, class: 'draht' });
    BT.el(g, 'line', { x1: mx + ux * r, y1: my + uy * r, x2, y2, class: 'draht' });
    BT.el(g, 'circle', { cx: mx, cy: my, r, class: 'symbol' });
    BT.el(g, 'line', { x1: mx - uy * r, y1: my + ux * r, x2: mx + uy * r, y2: my - ux * r, class: 'draht' });
    BT.treffer(g, mx - r - 6, my - r - 6, 2 * r + 12, 2 * r + 12);
    BT.hilfe(g, opt.titel, opt.hilfeText);
    BT.anschluss(g, x1, y1); BT.anschluss(g, x2, y2);
    return { g };
  }

  /** Pfeil (Kraft, Strom) als farbige Linie mit Spitze – keine Leitung. */
  function kraftpfeil(g, farbe) {
    const linie = BT.el(g, 'line', { style: `stroke:${farbe};stroke-width:3.5;stroke-linecap:round` });
    const spitze = BT.el(g, 'path', { class: 'pfeilspitze', style: `fill:${farbe}` });
    return (x1, y1, x2, y2) => {
      const l = Math.hypot(x2 - x1, y2 - y1);
      const an = l > 4;
      linie.style.display = spitze.style.display = an ? '' : 'none';
      if (!an) return;
      const ux = (x2 - x1) / l, uy = (y2 - y1) / l;
      linie.setAttribute('x1', x1); linie.setAttribute('y1', y1);
      linie.setAttribute('x2', (x2 - ux * 8).toFixed(1)); linie.setAttribute('y2', (y2 - uy * 8).toFixed(1));
      const bx = x2 - ux * 12, by = y2 - uy * 12;
      spitze.setAttribute('d', `M ${x2.toFixed(1)} ${y2.toFixed(1)} L ${(bx - uy * 6).toFixed(1)} ${(by + ux * 6).toFixed(1)} L ${(bx + uy * 6).toFixed(1)} ${(by - ux * 6).toFixed(1)} Z`);
    };
  }

  BT.register({
    id: 'hall', name: 'Hall-Sensor',
    kurz: 'Misst Magnetfelder: Im Feld werden die Ladungsträger eines stromdurchflossenen Plättchens zur Seite gedrückt – quer entsteht eine Spannung.',
    suchwoerter: ['hallsensor', 'hall-effekt', 'hallgenerator', 'magnetfeld', 'a3144', 'ss49e', 'us1881', 'drehzahl', 'lorentzkraft', 'acs712'],
    symbol(svg) {
      // Hallgenerator nach IEC 60617, Symbol S00688: Widerstandsrechteck (S00555) mit dem Kreuz für
      // magnetische Abhängigkeit (S00123) und zwei zusätzlichen Anschlüssen – Steuerstrom längs, Hallspannung quer
      BT.el(svg, 'rect', { x: 50, y: 32, width: 60, height: 36, class: 'symbol' });
      BT.draht(svg, [[18, 50], [50, 50]]); BT.draht(svg, [[110, 50], [142, 50]]);
      BT.draht(svg, [[80, 8], [80, 32]]); BT.draht(svg, [[80, 68], [80, 92]]);
      BT.el(svg, 'line', { x1: 62, y1: 32, x2: 98, y2: 68, class: 'draht' });
      BT.el(svg, 'line', { x1: 62, y1: 68, x2: 98, y2: 32, class: 'draht' });
    },
    abschnitte: {
      aufbau: `
        <p>Das Herz jedes Hall-Sensors ist ein dünnes <b>Hallplättchen</b> aus einem Halbleiter – im Lehrmittel ein Germanium-Plättchen von einigen Millimetern Kantenlänge, in modernen Sensoren eine winzige, nur Mikrometer dicke Schicht auf einem Silizium-Chip. Es hat <b>vier Anschlüsse</b>: Über zwei gegenüberliegende fließt der <b>Steuerstrom</b> I längs durch das Plättchen, an den beiden anderen, quer dazu, wird die <b>Hall-Spannung</b> U<sub>H</sub> abgegriffen. Im Schaltplan steht dafür ein Widerstandsrechteck mit einem Kreuz – dem Zeichen für magnetische Abhängigkeit – und zwei zusätzlichen Anschlüssen an den Längsseiten (IEC 60617, Symbol S00688).</p>
        <p>Benannt ist der Effekt nach Edwin Hall, der ihn 1879 an einer Goldfolie entdeckte. In Metallen ist er winzig; brauchbar wird er erst in Halbleitern mit wenigen, aber schnellen Ladungsträgern: <b>Indiumantimonid</b> (InSb) und <b>Indiumarsenid</b> (InAs) für reine Hallelemente, <b>Galliumarsenid</b> und <b>Silizium</b> für integrierte Sensoren.</p>
        <p>Ein reines Hallelement liefert nur Millivolt. Fast alle käuflichen Hall-Sensoren sind deshalb <b>Hall-ICs</b>: Im Gehäuse (meist TO-92 mit drei Beinen oder SOT-23) sitzen neben dem Plättchen eine Konstantstromquelle, ein Verstärker, eine Temperaturkompensation und – je nach Typ – ein Schmitt-Trigger mit Ausgangstransistor (<b>Hall-Schalter</b>) oder eine lineare Ausgangsstufe (<b>linearer Hall-Sensor</b>). Die empfindliche Fläche liegt hinter der beschrifteten Vorderseite.</p>`,
      funktion: `
        <p>Bewegte Ladungsträger in einem Magnetfeld erfahren die <b>Lorentzkraft</b>: Sie wirkt senkrecht zur Bewegungsrichtung und senkrecht zum Feld. Im Hallplättchen drückt sie die Ladungsträger an eine Längskante. Dort sammelt sich Ladung, an der gegenüberliegenden Kante fehlt sie – zwischen den Kanten entsteht ein elektrisches Feld, das <b>Hall-Feld</b>.</p>
        <p>Dieses Feld zieht die Ladungsträger zurück. Es wächst so lange, bis seine Kraft die Lorentzkraft genau aufhebt; danach laufen alle Ladungsträger wieder geradeaus. Das geht in Wirklichkeit in Billionstelsekunden. Die Spannung zwischen den Kanten ist dann die Hall-Spannung: <b>proportional zum Strom und zur magnetischen Flussdichte</b> und umso größer, je dünner das Plättchen und je weniger Ladungsträger es enthält.</p>
        <p>Dreht man das Magnetfeld um (Nord- statt Südpol), kehrt sich auch die Hall-Spannung um. Und: Elektronen (n-Leiter) und Löcher (p-Leiter) werden <b>zur selben Seite</b> abgelenkt, weil sie sich entgegengesetzt bewegen und entgegengesetzt geladen sind. Die Spannung hat aber umgekehrtes Vorzeichen. So verrät der Hall-Effekt, welche Ladungsträger in einem Halbleiter den Strom tragen – ein wichtiges Messverfahren der Halbleitertechnik.</p>
        <p><b>Hall-Schalter</b> wie der <b>A3144</b> vergleichen die verstärkte Hall-Spannung mit zwei Schwellen. Überschreitet die Flussdichte den <b>Einschaltpunkt B<sub>OP</sub></b> (Südpol vor der Vorderseite), schaltet der Ausgangstransistor durch und zieht den Ausgang auf Masse. Erst wenn sie unter den <b>Ausschaltpunkt B<sub>RP</sub></b> fällt, sperrt er wieder. Die Differenz ist die <b>Hysterese</b>: Sie verhindert Flattern, wenn der Magnet genau an der Schwelle steht. Der Ausgang ist ein <b>offener Kollektor</b> – er kann nur nach Masse ziehen, die High-Spannung liefert ein <b>Pull-up-Widerstand</b>.</p>
        <p><b>Lineare Hall-Sensoren</b> wie der <b>SS49E</b> geben dagegen eine Spannung aus, die der Flussdichte folgt: ohne Feld die halbe Versorgungsspannung (2,5 V bei 5 V), mit Südpol mehr, mit Nordpol weniger – etwa 1,4 mV je Gauß, also 14 mV/mT.</p>
        <p class="merke">Ein Hall-Sensor misst das Magnetfeld <b>ohne Berührung und ohne Verschleiß</b> – auch bei Stillstand. Das unterscheidet ihn vom <a href="#reedkontakt">Reedkontakt</a> (mechanisch, prellt) und von einer Induktionsspule (liefert nur bei Bewegung ein Signal).</p>`,
      formeln: `
        <span class="formel">U<sub>H</sub> = R<sub>H</sub> · I · B / d &nbsp;&nbsp; (R<sub>H</sub> Hall-Konstante, I Steuerstrom, B Flussdichte, d Dicke des Plättchens)</span>
        <span class="formel">R<sub>H</sub> = 1 / (n · e) &nbsp;&nbsp; (n Ladungsträgerdichte, e = 1,602·10⁻¹⁹ C; für Elektronen negativ)</span>
        <span class="formel">F<sub>L</sub> = q · v · B &nbsp;&nbsp; = &nbsp;&nbsp; F<sub>E</sub> = q · U<sub>H</sub> / b &nbsp;&nbsp; (Gleichgewicht; v Driftgeschwindigkeit, b Breite)</span>
        <span class="formel">linearer Sensor: &nbsp; U<sub>aus</sub> = U<sub>B</sub>/2 + S · B &nbsp;&nbsp; (SS49E: S ≈ 14 mV/mT)</span>
        <span class="formel">Drehzahl: &nbsp; n = 60 / (T · z) &nbsp;&nbsp; (T Zeit zwischen zwei Impulsen in s, z Magnete am Rad, n in U/min)</span>
        <table>
          <tr><th>Typ</th><th>Art</th><th>typische Kennwerte</th></tr>
          <tr><td>Hallplättchen n-Ge (Lehrmittel)</td><td>reines Hallelement</td><td>R<sub>H</sub> ≈ 4·10⁻³ m³/C, d = 1 mm, U<sub>H</sub> ≈ 40 mV bei 30 mA und 0,3 T</td></tr>
          <tr><td>A3144</td><td>unipolarer Hall-Schalter, offener Kollektor</td><td>4,5 … 24 V; B<sub>OP</sub> 7 … 35 mT, Hysterese ≈ 2 … 5,5 mT; bis 25 mA</td></tr>
          <tr><td>US1881</td><td>Latch (bipolar)</td><td>schaltet bei Süd ≈ +10 mT ein und erst bei Nord ≈ −10 mT wieder aus</td></tr>
          <tr><td>SS49E</td><td>linear, analoger Ausgang</td><td>2,7 … 6,5 V; 2,5 V bei 0 mT; ≈ 14 mV/mT; Bereich ≈ ±100 mT</td></tr>
          <tr><td>ACS712-05B</td><td>Strommessung über das Feld eines Leiters</td><td>±5 A, 185 mV/A, galvanisch getrennt</td></tr>
        </table>
        <p class="klein">Richtwerte; die Schaltpunkte von Hall-Schaltern streuen von Exemplar zu Exemplar stark. In der zweiten Animation: B<sub>OP</sub> = 22 mT, B<sub>RP</sub> = 16,5 mT.</p>`,
      anwendungen: `
        <ul>
          <li><b>Drehzahl- und Positionsmessung</b>: Kurbel- und Nockenwellensensor im Auto, Raddrehzahl für das ABS, Lüfter mit Tachosignal</li>
          <li><b>Kommutierung</b> bürstenloser Motoren: drei Hall-Sensoren melden die Lage des Rotors (<a href="#bldc">BLDC-Motor</a>)</li>
          <li><b>Endlagen und Klappen</b>: Deckelschalter im Notebook und Handy, Türkontakte, Füllstandsschwimmer</li>
          <li><b>Strommessung ohne Eingriff</b> in den Stromkreis (ACS712, Stromzangen für Gleichstrom)</li>
          <li><b>Joysticks, Gaspedale und Drehgeber</b> mit linearem oder Winkel-Hall-Sensor – verschleißfrei</li>
          <li><b>Magnetfeldmessung</b> mit dem Teslameter im Labor, Kompass im Smartphone</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Pull-up-<a href="#widerstand">Widerstand</a>:</b> Der offene Kollektor eines Hall-Schalters braucht ihn (typisch 10 kΩ nach 5 V oder 3,3 V). Viele <a href="#mikrocontroller">Mikrocontroller</a> haben ihn eingebaut.</li>
          <li><b>Mit Mikrocontroller:</b> Der Schalterausgang geht an einen Interrupt- oder Zählereingang; aus dem Abstand der Impulse wird die Drehzahl berechnet. Ein linearer Sensor geht an den <a href="#adwandler">A/D-Wandler</a>.</li>
          <li><b>Mit Dauermagnet:</b> Die Flussdichte fällt mit dem Abstand sehr schnell ab – schon wenige Millimeter mehr Luftspalt entscheiden, ob der Schalter überhaupt noch auslöst. Beim A3144 muss der <b>Südpol</b> zur Vorderseite zeigen.</li>
          <li><b>Mit <a href="#opv">Operationsverstärker</a>:</b> Reine Hallelemente liefern nur Millivolt; ein Differenzverstärker hebt das Signal an.</li>
          <li><b>Mit <a href="#elektromagnet">Elektromagnet</a> oder Stromleiter:</b> Das Feld ist proportional zum Strom – so misst ein Hall-Sensor Ströme berührungslos.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> 100 nF direkt an den Versorgungsanschlüssen halten Störungen fern; ein kleiner RC-Tiefpass am Ausgang beruhigt das Signal auf langen Leitungen.</li>
          <li><b>Verwandte:</b> <a href="#reedkontakt">Reedkontakt</a> (mechanischer Magnetschalter), magnetoresistive Sensoren (AMR, GMR) mit noch höherer Empfindlichkeit, induktive Näherungsschalter.</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Hall-Effekt: Die Lorentzkraft drückt die Ladungsträger zur Seite',
        beschreibung: 'Durch das Halbleiterplättchen fließt der Steuerstrom I. Das Magnetfeld B steht senkrecht auf dem Plättchen (⊙ zeigt aus der Bildebene heraus, ⊗ hinein). Stell B ein und sieh zu, wie die Ladungsträger zur Kante abgelenkt werden, bis sich genug Ladung gesammelt hat: Dann hält das Hall-Feld der Lorentzkraft die Waage, und das Voltmeter zeigt die Hall-Spannung. Polwechsel kehrt sie um, ebenso ein p-Leiter statt eines n-Leiters. <i>Das Aufladen der Kanten dauert in Wirklichkeit nur Pikosekunden.</i>',
        viewBox: '0 0 800 460',
        regler: [
          { id: 'B', label: 'Magnetfeld B (Vorzeichen = Pol)', min: -BMAX, max: BMAX, schritt: 5, wert: 200, format: (v) => BT.fmt(v / 1000, 'T') },
          { id: 'I', label: 'Steuerstrom I', min: 0, max: IMAX, schritt: 0.5, wert: 20, format: (v) => BT.fmt(v / 1000, 'A') },
          { id: 'traeger', label: 'Halbleiter', typ: 'auswahl', wert: 'n', optionen: [['n', 'n-Ge (Elektronen)'], ['p', 'p-Ge (Löcher)']] },
        ],
        setup(c) {
          const s = c.svg;
          c.Q = 0; c.uh = 0; c.ziel = 0;
          // ---- Stromkreis des Steuerstroms ----
          BT.draht(s, [[442, 210], [470, 210]]);
          BT.leitungsbruecke(s, [470, 210], [470, 400], [330]);
          BT.draht(s, [[470, 400], [330, 400]]);
          stromquelle(s, 330, 400, 230, 400, { titel: BT.T('Konstantstromquelle', 'Constant current source'),
            hilfeText: () => BT.T(`Treibt den Steuerstrom I = ${BT.fmt(c.p.I / 1000, 'A')} durch das Plättchen, egal wie groß sein Widerstand ist (Schaltzeichen: Kreis mit Strich quer zur Leitung).`,
              `Drives the control current I = ${BT.fmt(c.p.I / 1000, 'A')} through the plate, whatever its resistance (symbol: circle with a bar across the wire).`) });
          BT.draht(s, [[230, 400], [70, 400], [70, 210], [118, 210]]);
          const pf = kraftpfeil(BT.el(s, 'g', { class: 'deko' }), 'var(--draht)');
          pf(300, 380, 260, 380);
          c.iText = BT.text(s, 280, 436, '', 'beschr');
          c.flussR = new BT.Fluss(s, 'M330,400 L470,400 L470,210 L442,210', 9);
          c.flussL = new BT.Fluss(s, 'M118,210 L70,210 L70,400 L230,400', 12);
          // ---- Hallplättchen ----
          c.platte = BT.el(s, 'rect', { x: 130, y: 150, width: 300, height: 120, class: 'n-zone', style: 'stroke:var(--draht);stroke-width:2' });
          for (const x of [118, 430]) BT.el(s, 'rect', { x, y: 150, width: 12, height: 120, class: 'metall' });
          for (const y of [140, 270]) BT.el(s, 'rect', { x: 272, y, width: 16, height: 10, class: 'metall' });
          const kontakte = BT.el(s, 'g');
          BT.anschluss(kontakte, 118, 210); BT.anschluss(kontakte, 442, 210); BT.anschluss(kontakte, 280, 140); BT.anschluss(kontakte, 280, 280);
          // Magnetfeld-Symbole ⊙ / ⊗
          c.feld = BT.el(s, 'g', { class: 'deko' });
          c.feldPunkte = BT.el(c.feld, 'g'); c.feldKreuze = BT.el(c.feld, 'g');
          for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
            const x = 155 + i * 50, y = 175 + j * 35;
            for (const grp of [c.feldPunkte, c.feldKreuze]) BT.el(grp, 'circle', { cx: x, cy: y, r: 8, class: 'magnetlinie', style: 'fill:none' });
            BT.el(c.feldPunkte, 'circle', { cx: x, cy: y, r: 2.2, style: 'fill:var(--magnet)' });
            BT.el(c.feldKreuze, 'path', { d: `M ${x - 5} ${y - 5} L ${x + 5} ${y + 5} M ${x - 5} ${y + 5} L ${x + 5} ${y - 5}`, class: 'magnetlinie' });
          }
          // Randladungen
          c.oben = []; c.unten = [];
          const rand = BT.el(s, 'g', { class: 'deko' });
          for (let i = 0; i < 14; i++) {
            c.oben.push(BT.text(rand, 150 + i * 20, 167, '', 'beschr'));
            c.unten.push(BT.text(rand, 150 + i * 20, 267, '', 'beschr'));
          }
          // Ladungsträger
          c.teilchen = [];
          const tg = BT.el(s, 'g', { class: 'fluss' });
          for (let i = 0; i < 34; i++) {
            const t = { x: 136 + Math.random() * 288, y: 158 + Math.random() * 104, el: BT.el(tg, 'circle', { r: 4.2, class: 'e' }) };
            c.teilchen.push(t);
          }
          BT.hilfe(BT.treffer(s, 130, 150, 300, 120), BT.T('Hallplättchen', 'Hall plate'), () => BT.T(
            `${c.p.traeger === 'n' ? 'n-Germanium: Elektronen' : 'p-Germanium: Löcher'} tragen den Strom, Driftgeschwindigkeit ${BT.fmt(c.vDrift, 'm/s')}. Die Lorentzkraft drückt sie ${c.p.B === 0 ? 'gerade nirgendwohin (kein Feld)' : c.p.B > 0 ? 'zur unteren Kante' : 'zur oberen Kante'}. Dicke 1 mm, Breite 10 mm.`,
            `${c.p.traeger === 'n' ? 'n-type germanium: electrons' : 'p-type germanium: holes'} carry the current, drift velocity ${BT.fmt(c.vDrift, 'm/s')}. The Lorentz force pushes them ${c.p.B === 0 ? 'nowhere at the moment (no field)' : c.p.B > 0 ? 'towards the lower edge' : 'towards the upper edge'}. Thickness 1 mm, width 10 mm.`));
          c.bText = BT.text(s, 200, 132, '', 'klein-beschr');
          c.matText = BT.text(s, 190, 298, '', 'klein-beschr');
          BT.text(s, 190, 314, 'd = 1 mm, b = 10 mm', 'klein-beschr');
          // ---- Voltmeter für die Hall-Spannung ----
          BT.draht(s, [[280, 140], [280, 100], [510, 100], [510, 178]]);
          messgeraet(s, 510, 178, 510, 242, 'V', { titel: BT.T('Voltmeter (Hall-Spannung)', 'Voltmeter (Hall voltage)'),
            hilfeText: () => BT.T(`Misst zwischen oberer und unterer Kante U_H = ${BT.fmt(c.uh, 'V')}. Es zieht praktisch keinen Strom.`,
              `Measures between the upper and lower edge U_H = ${BT.fmt(c.uh, 'V')}. It draws practically no current.`) });
          BT.draht(s, [[510, 242], [510, 330], [280, 330], [280, 280]]);
          BT.text(s, 540, 206, 'U_H', 'beschr', 'start');
          c.uhText = BT.text(s, 540, 228, '', 'beschr', 'start');
          // ---- Kräfte auf einen Ladungsträger ----
          BT.text(s, 600, 28, BT.T('Kräfte auf einen Ladungsträger', 'Forces on one charge carrier'), 'klein-beschr');
          c.probe = BT.el(s, 'circle', { cx: 600, cy: 120, r: 9, class: 'e' });
          const kg = BT.el(s, 'g', { class: 'deko' });
          c.pfeilL = kraftpfeil(kg, 'var(--kurve2)');
          c.pfeilE = kraftpfeil(kg, 'var(--kurve3)');
          c.labL = BT.text(s, 584, 125, 'F_L', 'beschr', 'end'); c.labL.style.fill = 'var(--kurve2)';
          c.labE = BT.text(s, 616, 125, 'F_E', 'beschr', 'start'); c.labE.style.fill = 'var(--kurve3)';
          BT.hilfe(BT.treffer(s, 545, 40, 110, 160), BT.T('Kräftegleichgewicht', 'Balance of forces'), () => BT.T(
            `Orange: Lorentzkraft F_L (Magnetfeld). Violett: Kraft F_E des Hall-Felds der Randladungen. Sie wächst, bis beide gleich groß sind – gerade ${c.Q === 0 && c.ziel === 0 ? 'beide null' : Math.abs(c.ziel - c.Q) < 0.02 ? 'im Gleichgewicht' : 'noch nicht im Gleichgewicht'}.`,
            `Orange: Lorentz force F_L (magnetic field). Violet: force F_E of the Hall field of the edge charges. It grows until both are equal – currently ${c.Q === 0 && c.ziel === 0 ? 'both zero' : Math.abs(c.ziel - c.Q) < 0.02 ? 'in balance' : 'not yet in balance'}.`));
          // ---- Kennlinie U_H(B) ----
          c.kl = new BT.Kennlinie(s, { x: 600, y: 300, b: 175, h: 110, xmin: -BMAX, xmax: BMAX, ymin: -45, ymax: 45,
            xname: BT.T('B in mT', 'B in mT'), yname: BT.T('U_H in mV', 'U_H in mV'), hilfeTitel: BT.T('Kennlinie U_H(B)', 'Characteristic U_H(B)'), fn: () => 0,
            hilfe: BT.T('Die Hall-Spannung ist proportional zur Flussdichte – eine Gerade durch den Nullpunkt. Mehr Steuerstrom macht sie steiler, der p-Leiter kehrt ihr Vorzeichen um.',
              'The Hall voltage is proportional to the flux density – a straight line through the origin. More control current makes it steeper; the p-type material reverses its sign.') });
        },
        aenderung(c) {
          c.vz = c.p.traeger === 'n' ? 1 : -1;
          c.ziel = (c.p.B / BMAX) * (c.p.I / IMAX);
          c.uhEnd = c.vz * RH * (c.p.I / 1000) * (c.p.B / 1000) / DICKE;
          c.vDrift = (c.p.I / 1000) / (NTR * QE * BREITE * DICKE);
          const k = c.vz * RH * (c.p.I / 1000) / DICKE;    // V/T
          c.kl.setFn((b) => k * b);                         // mT -> mV: Faktoren 1e-3 und 1e3 heben sich auf
          c.kl.setPunkt(c.p.B, c.uhEnd * 1000);
          const kl = c.p.traeger === 'n' ? 'e' : 'h';
          c.platte.setAttribute('class', c.p.traeger === 'n' ? 'n-zone' : 'p-zone');
          for (const t of c.teilchen) t.el.setAttribute('class', kl);
          c.probe.setAttribute('class', kl);
          c.feldPunkte.style.display = c.p.B > 0 ? '' : 'none';
          c.feldKreuze.style.display = c.p.B < 0 ? '' : 'none';
          c.feld.style.opacity = (0.25 + 0.75 * Math.abs(c.p.B) / BMAX).toFixed(2);
          BT.setText(c.bText, c.p.B > 0 ? BT.T('B ⊙ aus der Bildebene', 'B ⊙ out of the page') : c.p.B < 0 ? BT.T('B ⊗ in die Bildebene', 'B ⊗ into the page') : BT.T('kein Magnetfeld', 'no magnetic field'));
          BT.setText(c.matText, c.p.traeger === 'n' ? BT.T('n-Germanium', 'n-type germanium') : BT.T('p-Germanium', 'p-type germanium'));
          BT.setText(c.iText, 'I = ' + BT.fmt(c.p.I / 1000, 'A'));
          const vf = BT.vAusStrom(c.p.I / 1000, 1e-3);
          c.flussR.setV(vf); c.flussL.setV(vf);
        },
        update(c, dt) {
          c.Q += (c.ziel - c.Q) * (1 - Math.exp(-dt / 0.8));
          if (Math.abs(c.Q) < 1e-6 && c.ziel === 0) c.Q = 0;
          const schub = c.ziel - c.Q;                    // Lorentzkraft minus Kraft des Hall-Felds
          const vx = c.p.I > 0 ? c.vz * -(25 + 120 * c.p.I / IMAX) : 0;   // Elektronen nach links, Löcher nach rechts
          for (const t of c.teilchen) {
            t.x += vx * dt;
            t.y = BT.clamp(t.y + 320 * schub * dt + (Math.random() - 0.5) * 30 * dt, 157, 263);
            // An der Kante angekommen: Der Ladungsträger bleibt dort (Randladung, als ± gezeichnet);
            // ein neuer tritt am Eingangskontakt ein.
            if ((t.y >= 263 || t.y <= 157) && Math.abs(schub) > 0.02) { t.x = vx < 0 ? 424 : 136; t.y = 158 + Math.random() * 104; }
            if (t.x < 135) { t.x += 290; t.y = 158 + Math.random() * 104; }
            if (t.x > 425) { t.x -= 290; t.y = 158 + Math.random() * 104; }
            t.el.setAttribute('cx', t.x.toFixed(1)); t.el.setAttribute('cy', t.y.toFixed(1));
          }
          // Randladungen: Die Ablenkkante (unten bei Q > 0) bekommt die Ladung der Träger
          const n = Math.round(Math.abs(c.Q) * 14), start = Math.floor((14 - n) / 2);
          const traegerZeichen = c.vz > 0 ? '−' : '+', gegen = c.vz > 0 ? '+' : '−';
          const ablenk = c.Q > 0 ? c.unten : c.oben, andere = c.Q > 0 ? c.oben : c.unten;
          for (let i = 0; i < 14; i++) {
            const an = i >= start && i < start + n;
            BT.setText(ablenk[i], an ? traegerZeichen : '');
            BT.setText(andere[i], an ? gegen : '');
            for (const e of [ablenk[i], andere[i]]) e.style.fill = e._t === '−' ? 'var(--elektron)' : 'var(--loch)';
          }
          c.uh = c.vz * c.Q * UHMAX;
          BT.setText(c.uhText, BT.fmt(c.uh, 'V'));
          // Kräfte: positive Werte zeigen nach unten (Bildschirm)
          const yL = 120 + Math.sign(c.ziel) * 9, yE = 120 - Math.sign(c.Q) * 9;
          c.pfeilL(594, yL, 594, yL + 62 * c.ziel);
          c.pfeilE(606, yE, 606, yE - 62 * c.Q);
          c.labL.setAttribute('y', (Math.abs(c.ziel) > 0.15 ? yL + 31 * c.ziel + 5 : 125).toFixed(1));
          c.labE.setAttribute('y', (Math.abs(c.Q) > 0.15 ? yE - 31 * c.Q + 5 : 125).toFixed(1));
          c.flussR.step(dt); c.flussL.step(dt);
          c.anzeige(BT.T('Hall-Spannung U_H', 'Hall voltage U_H'), BT.fmt(c.uh, 'V'));
          c.anzeige(BT.T('Endwert R_H · I · B / d', 'Final value R_H · I · B / d'), BT.fmt(c.uhEnd, 'V'));
          c.anzeige(BT.T('Flussdichte B', 'Flux density B'), BT.fmt(c.p.B / 1000, 'T'));
          c.anzeige(BT.T('Steuerstrom I', 'Control current I'), BT.fmt(c.p.I / 1000, 'A'));
          c.anzeige(BT.T('Driftgeschwindigkeit v', 'Drift velocity v'), BT.fmt(c.vDrift, 'm/s'));
          c.anzeige(BT.T('Ladungsträgerdichte n', 'Carrier density n'), BT.T('1,4·10²¹ pro m³', '1.4·10²¹ per m³'));
          c.anzeige(BT.T('Hall-Konstante R_H', 'Hall coefficient R_H'), (c.vz > 0 ? '−' : '+') + BT.T('4,4·10⁻³ m³/C', '4.4·10⁻³ m³/C'));
          c.anzeige(BT.T('Ladungsträger laufen', 'Carriers move'), Math.abs(c.ziel - c.Q) < 0.02 ? BT.T('geradeaus', 'straight on') : BT.T('zur Kante', 'to the edge'), Math.abs(c.ziel - c.Q) >= 0.02);
        },
      },
      {
        titel: 'Hall-Schalter A3144 als Drehzahlsensor',
        beschreibung: 'Am Rad sitzt ein kleiner Magnet. Jedes Mal, wenn er am Sensor vorbeikommt, steigt die Flussdichte über den Einschaltpunkt B_OP: Der Ausgangstransistor schaltet durch und zieht OUT auf 0 V. Fällt B unter B_RP, sperrt er wieder, und der Pull-up-Widerstand hebt OUT auf 5 V. Der Mikrocontroller misst die Zeit zwischen den Impulsen und berechnet die Drehzahl. Vergrößere den Luftspalt oder dreh den Magneten um – der A3144 reagiert nur auf einen Südpol, der nah genug ist. <i>Zeitlupe 50×.</i>',
        viewBox: '0 0 800 560',
        regler: [
          { id: 'n', label: 'Drehzahl', min: 300, max: 6000, schritt: 100, wert: 1500, format: upm },
          { id: 'spalt', label: 'Luftspalt Magnet – Sensor', min: 2, max: 10, schritt: 0.5, wert: 4, format: (v) => BT.fmt(v / 1000, 'm') },
          { id: 'pol', label: 'Pol zum Sensor', typ: 'auswahl', wert: 'S', optionen: [['S', 'Südpol'], ['N', 'Nordpol']] },
        ],
        setup(c) {
          const s = c.svg;
          const MX = 170, MY = 210;
          c.M = [MX, MY];
          c.winkel = Math.PI; c.B = 0; c.T = null; c.ts = 0; c.zaehl = 0; c.zu = false; c.letzt = null; c.nMess = null; c.impulse = 0;
          // ---- Rad mit Magnet ----
          c.rad = BT.el(s, 'g');
          BT.el(c.rad, 'circle', { cx: MX, cy: MY, r: 124, style: 'fill:var(--flaeche);stroke:var(--gedimmt);stroke-width:5' });
          for (let k = 0; k < 6; k++) {
            const w = k * Math.PI / 3 + Math.PI / 6;
            BT.el(c.rad, 'line', { x1: MX + 16 * Math.cos(w), y1: MY + 16 * Math.sin(w), x2: MX + 118 * Math.cos(w), y2: MY + 118 * Math.sin(w), style: 'stroke:var(--metall);stroke-width:5' });
          }
          BT.el(c.rad, 'circle', { cx: MX, cy: MY, r: 16, class: 'metall' });
          // Magnet am Rand, radial: Außenseite = Pol zum Sensor
          c.magAussen = BT.el(c.rad, 'rect', { x: MX + 106, y: MY - 9, width: 18, height: 18 });
          c.magInnen = BT.el(c.rad, 'rect', { x: MX + 88, y: MY - 9, width: 18, height: 18 });
          c.magTextA = BT.text(c.rad, MX + 115, MY + 4.5, '', 'klein-beschr');
          c.magTextI = BT.text(c.rad, MX + 97, MY + 4.5, '', 'klein-beschr');
          c.magTextA.style.fill = c.magTextI.style.fill = '#fff';
          BT.hilfe(BT.treffer(c.rad, MX - 126, MY - 126, 252, 252), BT.T('Rad mit Magnet', 'Wheel with magnet'), () => BT.T(
            `Dreht mit ${BT.fmt(c.p.n, 'U/min')}. Der Neodym-Magnet zeigt mit dem ${c.p.pol === 'S' ? 'Südpol' : 'Nordpol'} nach außen und kommt einmal je Umdrehung am Sensor vorbei.`,
            `Turns at ${upm(c.p.n)}. The neodymium magnet points its ${c.p.pol === 'S' ? 'south' : 'north'} pole outwards and passes the sensor once per turn.`));
          c.sensorG = BT.el(s, 'g');
          // ---- Schaltung ----
          BT.draht(s, [[380, 186], [440, 186], [440, 60], [636, 60], [636, 170]]);
          BT.knoten(s, 520, 60);
          BT.text(s, 580, 50, '+5 V', 'klein-beschr');
          BT.zweipol(s, 'R', 520, 60, 520, 160, { halb: 26, hilfe: [BT.T('Pull-up-Widerstand', 'Pull-up resistor'), ''],
            hilfeText: () => BT.T(`10 kΩ nach +5 V. Sperrt der Ausgangstransistor, zieht er OUT auf 5 V (High). Leitet er, fließen ${BT.fmt(c.zu ? 4.9 / 10000 : 0, 'A')} über ihn nach Masse.`,
              `10 kΩ to +5 V. When the output transistor is off, it pulls OUT up to 5 V (high). When it conducts, ${BT.fmt(c.zu ? 4.9 / 10000 : 0, 'A')} flows through it to ground.`) });
          BT.text(s, 536, 108, '10 kΩ', 'klein-beschr', 'start');
          BT.text(s, 536, 124, 'Pull-up', 'klein-beschr', 'start');
          BT.draht(s, [[520, 160], [520, 242]]);
          BT.draht(s, [[380, 214], [410, 214], [410, 300]]);
          BT.masseSym(s, 410, 300);
          BT.leitungsbruecke(s, [380, 242], [520, 242], [410]);
          BT.draht(s, [[520, 242], [580, 242]]);
          BT.knoten(s, 520, 242);
          c.outText = BT.text(s, 470, 274, '', 'klein-beschr');
          const uc = BT.block(s, 580, 170, 140, 120, 'µC', { vcc: ['oben', 0.4], ein: ['links', 0.6], gnd: ['unten', 0.4] }, {
            titel: BT.T('Mikrocontroller', 'Microcontroller'),
            hilfeText: () => BT.T(`Misst die Zeit zwischen zwei fallenden Flanken an OUT (zuletzt ${c.T == null ? '–' : BT.fmt(c.T, 's')}) und rechnet n = 60 / T.`,
              `Measures the time between two falling edges at OUT (last ${c.T == null ? '–' : BT.fmt(c.T, 's')}) and computes n = 60 / T.`) });
          BT.masseSym(s, uc.gnd[0], uc.gnd[1]);
          BT.text(s, 590, 246, 'IN', 'klein-beschr', 'start');
          c.ucText = BT.text(s, 662, 242, '', 'gross-beschr');
          BT.text(s, 662, 266, BT.T('U/min', 'rpm'), 'klein-beschr');
          // ---- Zeitdiagramme ----
          c.gB = null;
          c.gU = new BT.Zeitgraph(s, { x: 450, y: 400, b: 310, h: 120, spanne: 0.12, ymin: -0.3, ymax: 5.5, ymaxText: '5 V', yminText: '0 V',
            titel: BT.T('Ausgang OUT', 'Output OUT'), kurven: [{ klasse: 'kurve2' }],
            hilfe: BT.T('Spannung am Ausgang OUT: Im Ruhezustand 5 V über den Pull-up, bei jedem Vorbeiflug des Magneten kurz 0 V (aktiv low).',
              'Voltage at the output OUT: 5 V at rest via the pull-up, briefly 0 V each time the magnet passes (active low).') });
          c.spanText = BT.text(s, 605, 552, '', 'achse');
        },
        aenderung(c, id) {
          // Sensor folgt dem Luftspalt: Vorderseite 3,1 px je mm vor dem Magneten
          const fx = c.M[0] + 124 + c.p.spalt * 3.1;
          c.sensorG.remove(); c.sensorG = BT.el(c.svg, 'g');
          const g = c.sensorG;
          BT.el(g, 'rect', { x: fx, y: 172, width: 16, height: 84, rx: 4, class: 'symbol' });
          for (const y of [186, 214, 242]) BT.draht(g, [[fx + 16, y], [380, y]]);
          BT.text(g, fx + 8, 164, 'A3144', 'klein-beschr');
          for (const [y, t] of [[180, 'VCC'], [208, 'GND'], [236, 'OUT']]) BT.text(g, 360, y, t, 'achse');
          BT.hilfe(BT.treffer(g, fx - 4, 168, 24, 92), BT.T('Hall-Schalter A3144', 'Hall switch A3144'), () => BT.T(
            `Luftspalt ${BT.fmt(c.p.spalt / 1000, 'm')}, gerade ${BT.fmt(c.B, 'T')}. Schaltet bei B ≥ ${BT.fmt(B_OP, 'T')} ein (OUT low) und bei B < ${BT.fmt(B_RP, 'T')} wieder aus. Beine: VCC, GND, OUT (offener Kollektor).`,
            `Air gap ${BT.fmt(c.p.spalt / 1000, 'm')}, currently ${BT.fmt(c.B, 'T')}. Switches on at B ≥ ${BT.fmt(B_OP, 'T')} (OUT low) and off again at B < ${BT.fmt(B_RP, 'T')}. Legs: VCC, GND, OUT (open collector).`));
          // Magnet einfärben: Nordpol rot, Südpol grün
          const aussenS = c.p.pol === 'S';
          c.magAussen.setAttribute('style', `fill:${aussenS ? '#16a34a' : '#dc2626'}`);
          c.magInnen.setAttribute('style', `fill:${aussenS ? '#dc2626' : '#16a34a'}`);
          BT.setText(c.magTextA, aussenS ? 'S' : 'N'); BT.setText(c.magTextI, aussenS ? 'N' : 'S');
          c.bSpitze = (aussenS ? 1 : -1) * bMagnet(c.p.spalt + 1);
          if (id === undefined || id === 'spalt' || id === 'pol') {
            // Diagramm B(t) passend zum Höchstwert skalieren (mindestens ±40 mT, damit die Schwellen sichtbar bleiben)
            const ym = Math.max(0.04, Math.ceil(Math.abs(c.bSpitze) * 1.2 / 0.01) * 0.01);
            const sp = c.gB ? c.gB.spanne : 0.12;
            if (c.gB) c.gB.g.remove();
            c.gB = new BT.Zeitgraph(c.svg, { x: 70, y: 400, b: 310, h: 120, spanne: sp, ymin: -ym, ymax: ym,
              ymaxText: '+' + BT.fmt(ym, 'T'), yminText: '−' + BT.fmt(ym, 'T'),
              titel: BT.T('Flussdichte B am Sensor', 'Flux density B at the sensor'), kurven: [{ klasse: 'kurve1' }],
              hilfe: BT.T('Die Flussdichte am Sensor über der Zeit. Gestrichelt: Einschaltpunkt B_OP = 22 mT (oben) und Ausschaltpunkt B_RP = 16,5 mT. Südpol zählt positiv.',
                'The flux density at the sensor over time. Dashed: operate point B_OP = 22 mT (upper) and release point B_RP = 16.5 mT. A south pole counts as positive.') });
            for (const [b, t, dy] of [[B_OP, 'B_OP', -7], [B_RP, 'B_RP', 15]]) {
              BT.el(c.gB.g, 'line', { x1: 70, x2: 380, y1: c.gB.yp(b), y2: c.gB.yp(b), class: 'kurve kurve2', 'stroke-dasharray': '6 5', 'stroke-width': 1.3 });
              BT.text(c.gB.g, 76, c.gB.yp(b) + dy, t, 'achse', 'start');
            }
          }
          if (id === 'n' || id === undefined) {
            const sp = 3 * 60 / c.p.n;
            c.gB.spanne = c.gU.spanne = sp; c.gB.leeren(); c.gU.leeren();
            c.letzt = null; c.nMess = null; c.T = null;
            BT.setText(c.spanText, BT.T(`Zeitachse: ${BT.fmt(sp, 's')} (3 Umdrehungen)`, `time axis: ${BT.fmt(sp, 's')} (3 turns)`));
          }
        },
        update(c, dt) {
          const f = c.p.n / 60;
          const ziel = c.ts + dt / ZL, h = 1 / (f * 3000);
          const vz = c.p.pol === 'S' ? 1 : -1, abstandSensor = R_MAG + c.p.spalt + 1;   // empfindliche Fläche 1 mm hinter der Vorderseite
          while (c.ts < ziel) {
            c.ts += h;
            c.winkel = (c.winkel + 2 * Math.PI * f * h) % (2 * Math.PI);
            const dx = abstandSensor - R_MAG * Math.cos(c.winkel), dy = R_MAG * Math.sin(c.winkel);
            c.B = vz * bMagnet(Math.hypot(dx, dy)) * Math.max(0, Math.cos(c.winkel));
            const vorher = c.zu;
            if (c.B >= B_OP) c.zu = true;
            if (c.B < B_RP) c.zu = false;
            const u = (z) => (z ? 0.1 : 5);
            if (c.zu !== vorher) {
              c.gU.add(c.ts, [u(vorher)]); c.gU.add(c.ts, [u(c.zu)]);
              if (c.zu) {
                c.impulse++;
                if (c.letzt != null) { c.T = c.ts - c.letzt; c.nMess = 60 / c.T; }
                c.letzt = c.ts;
              }
            }
            if (++c.zaehl % 12 === 0) { c.gB.add(c.ts, [c.B]); c.gU.add(c.ts, [u(c.zu)]); }
          }
          c.rad.setAttribute('transform', `rotate(${(c.winkel * 180 / Math.PI).toFixed(2)} ${c.M[0]} ${c.M[1]})`);
          const uOut = c.zu ? 0.1 : 5;
          BT.setText(c.outText, BT.T(`OUT = ${c.zu ? 'Low' : 'High'} (${BT.fmt(uOut, 'V')})`, `OUT = ${c.zu ? 'low' : 'high'} (${BT.fmt(uOut, 'V')})`));
          BT.setText(c.ucText, c.nMess == null ? '--' : String(Math.round(c.nMess)));
          c.anzeige(BT.T('Drehzahl (eingestellt)', 'Speed (set)'), upm(c.p.n));
          c.anzeige(BT.T('Impulsfrequenz', 'Pulse frequency'), BT.fmt(f, 'Hz'));
          c.anzeige(BT.T('Flussdichte am Sensor', 'Flux density at the sensor'), BT.fmt(c.B, 'T'));
          c.anzeige(BT.T('Höchstwert je Umdrehung', 'Peak per turn'), BT.fmt(c.bSpitze, 'T'), c.bSpitze < B_OP);
          c.anzeige(BT.T('Ausgang OUT', 'Output OUT'), c.zu ? BT.T('Low – Transistor leitet', 'low – transistor on') : BT.T('High – über Pull-up', 'high – via pull-up'), c.zu);
          c.anzeige(BT.T('µC misst', 'µC measures'), c.nMess == null ? (c.bSpitze < B_OP ? BT.T('keine Impulse', 'no pulses') : '–') : upm(c.nMess));
          c.anzeige(BT.T('Hinweis', 'Note'), c.p.pol === 'N' ? BT.T('Nordpol: Der A3144 reagiert nur auf den Südpol', 'North pole: the A3144 only reacts to a south pole')
            : c.bSpitze < B_OP ? BT.T('Luftspalt zu groß: B erreicht B_OP nicht', 'Air gap too large: B does not reach B_OP') : BT.T('schaltet einmal je Umdrehung', 'switches once per turn'), c.bSpitze < B_OP);
        },
      },
    ],
  });
})();
