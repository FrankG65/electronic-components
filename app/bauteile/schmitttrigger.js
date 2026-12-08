/* Schaltung: Schmitt-Trigger (Komparator mit Mitkopplung) */
(() => {
  const USAT = 11;                 // Ausgangsspannung am Anschlag bei ±12 V Versorgung
  const AMP = 5, TS = 6;           // Eingangssignal: Scheitelwert 5 V, Periode 6 s
  const FENSTER = 6;               // Umschaltungen in den letzten 6 s zählen

  /** Schwellen aus den Widerständen. */
  function schwellen(p) {
    const k = p.art === 'inv' ? p.R1 / (p.R1 + p.R2) : p.R1 / p.R2;
    return { oben: USAT * k, unten: -USAT * k };
  }

  /** Eingangssignal ohne Rauschen zur Zeit t. */
  function signal(art, t) {
    const ph = (t / TS) % 1;
    return art === 'dreieck' ? AMP * (ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph) : AMP * Math.sin(2 * Math.PI * ph);
  }

  /** Lokale Hilfe: Hysterese-Kennlinie U_a(U_e) mit beiden Schwellen, Umlaufpfeilen und wanderndem Punkt.
   *  BT.Kennlinie kann nur eine eindeutige Funktion zeichnen – eine Hystereseschleife ist keine. */
  function hystereseKurve(s, o) {
    const g = BT.el(s, 'g', { class: 'graph' });
    const { x, y, b, h, xmin, xmax, ymin, ymax } = o;
    BT.el(g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    const xp = (v) => x + (BT.clamp(v, xmin, xmax) - xmin) / (xmax - xmin) * b;
    const yp = (v) => y + h - (BT.clamp(v, ymin, ymax) - ymin) / (ymax - ymin) * h;
    BT.el(g, 'line', { x1: xp(0), x2: xp(0), y1: y, y2: y + h, class: 'nulllinie' });
    BT.el(g, 'line', { x1: x, x2: x + b, y1: yp(0), y2: yp(0), class: 'nulllinie' });
    BT.text(g, x, y - 6, o.titel, 'graph-titel', 'start');
    BT.text(g, x, y - 24, o.yname, 'achse', 'start');
    BT.text(g, x + b, y + h + 15, o.xname, 'achse', 'end');
    BT.text(g, x, y + h + 15, String(xmin).replace('-', '−'), 'achse', 'start');
    BT.text(g, x - 4, y + 10, '+' + USAT + ' V', 'achse', 'end');
    BT.text(g, x - 4, y + h, '−' + USAT + ' V', 'achse', 'end');
    const ohne = BT.el(g, 'polyline', { class: 'kurve kurve3', fill: 'none', style: 'stroke-width:1.5;stroke-dasharray:4 3' });
    const schleife = BT.el(g, 'polyline', { class: 'kurve kurve2', fill: 'none' });
    const pfeile = BT.el(g, 'g', { style: 'fill:var(--kurve2)' });
    const marken = BT.el(g, 'g');
    const punkt = BT.el(g, 'circle', { r: 6, class: 'arbeitspunkt' });
    BT.hilfe(g, o.hilfeTitel, o.hilfe);
    const P = (u, v) => xp(u).toFixed(1) + ',' + yp(v).toFixed(1);
    return {
      setze(sw, inv) {
        const hi = inv ? -USAT : USAT;                    // Ausgang nach Überschreiten der oberen Schwelle
        const innen = (v) => v > xmin && v < xmax;
        // Schleife: Ast 1 bis zur oberen Schwelle und hinüber, Ast 2 zurück bis zur unteren Schwelle und hinüber
        while (pfeile.firstChild) pfeile.firstChild.remove();
        while (marken.firstChild) marken.firstChild.remove();
        const drin = innen(sw.oben) && innen(sw.unten);
        schleife.setAttribute('points', (drin
          ? [P(xmin, -hi), P(sw.oben, -hi), P(sw.oben, hi), P(xmax, hi)]
          : [P(xmin, -hi), P(xmax, -hi)]).join(' '));
        BT.el(marken, 'polyline', { class: 'kurve kurve2', fill: 'none', points: (drin
          ? [P(sw.oben, hi), P(sw.unten, hi), P(sw.unten, -hi)]
          : [P(xmin, hi), P(xmax, hi)]).join(' ') });
        for (const [u, rauf] of [[sw.oben, !inv], [sw.unten, inv]]) {
          if (!innen(u)) continue;
          const px = xp(u), ym = yp(0);
          BT.pfeil(pfeile, px, ym + (rauf ? -10 : 10), 0, rauf ? -1 : 1, 10, 5);
          BT.el(marken, 'line', { x1: px, x2: px, y1: y + h - 4, y2: y + h, class: 'gitter' });
        }
        // Beschriftung der Schwellen (innerhalb des Rahmens)
        // Beschriftung neben der Linie, aber immer im Rahmen
        if (innen(sw.oben)) {
          const rechts = x + b - xp(sw.oben) > 40;
          BT.text(marken, xp(sw.oben) + (rechts ? 4 : -4), y + h - 8, 'U_T+', 'achse', rechts ? 'start' : 'end');
        }
        if (innen(sw.unten)) {
          const links = xp(sw.unten) - x > 40;
          BT.text(marken, xp(sw.unten) + (links ? -4 : 4), y + 14, 'U_T−', 'achse', links ? 'end' : 'start');
        }
        if (!innen(sw.oben)) BT.text(marken, x + b / 2, y + h / 2 - 8, BT.T('Schwellen außerhalb ±6 V', 'thresholds beyond ±6 V'), 'achse', 'middle');
        // Vergleich: Komparator ohne Hysterese springt bei 0 V
        ohne.setAttribute('points', [P(xmin, -hi), P(0, -hi), P(0, hi), P(xmax, hi)].join(' '));
      },
      punkt(u, v) {
        punkt.setAttribute('cx', BT.clamp(xp(u), x + 6, x + b - 6).toFixed(1));
        punkt.setAttribute('cy', BT.clamp(yp(v), y + 6, y + h - 6).toFixed(1));
      },
    };
  }

  BT.register({
    id: 'schmitttrigger', name: 'Schmitt-Trigger',
    kurz: 'Ein Komparator mit zwei Schaltschwellen: Er macht aus verrauschten oder langsamen Signalen saubere Rechtecke.',
    suchwoerter: ['schmitt-trigger', 'schmitttrigger', 'schmitt', 'hysterese', 'komparator', 'mitkopplung', 'schaltschwelle', 'entprellen', 'rauschen', '74hc14', 'cd40106', '40106', 'lm393', 'schwellwertschalter'],
    symbol(svg) {
      // Mini-Schaltung: nicht invertierender Schmitt-Trigger mit Mitkopplung über R_2
      const o = BT.opvSym(svg, 126, 42, 64, 40);
      BT.draht(svg, [o.minus, [40, o.minus[1]]]);
      BT.masseSym(svg, 40, o.minus[1]);
      BT.el(svg, 'circle', { cx: 8, cy: 62, r: 4, class: 'symbol' });
      BT.zweipol(svg, 'R', 12, 62, 42, 62, { halb: 9, hilfe: false });
      BT.draht(svg, [[42, 62], o.plus]);
      BT.draht(svg, [o.aus, [154, 42]]);
      BT.draht(svg, [[50, 62], [50, 90], [70, 90]]);
      BT.zweipol(svg, 'R', 70, 90, 110, 90, { halb: 11, hilfe: false });
      BT.draht(svg, [[110, 90], [140, 90], [140, 42]]);
      BT.knoten(svg, 50, 62); BT.knoten(svg, 140, 42);
    },
    abschnitte: {
      aufbau: `
        <p>Ein Schmitt-Trigger ist ein <b>Komparator mit Mitkopplung</b>. Der Komparator – hier ein <a href="#opv">Operationsverstärker</a> ohne Gegenkopplung – vergleicht zwei Spannungen und springt mit seinem Ausgang an den oberen oder unteren Anschlag. Neu ist ein Spannungsteiler aus zwei <a href="#widerstand">Widerständen</a> R<sub>1</sub> und R<sub>2</sub>, der einen Teil der Ausgangsspannung auf den <b>nichtinvertierenden Eingang (+)</b> zurückführt. Weil das Signal damit gleichsinnig verstärkt wird, heißt das Mitkopplung – das Gegenteil der Gegenkopplung eines Verstärkers.</p>
        <p>Zwei Grundformen sind üblich:</p>
        <ul>
          <li><b>Nicht invertierend:</b> Das Eingangssignal kommt über R<sub>1</sub> an den +-Eingang, R<sub>2</sub> führt vom Ausgang zurück, der −-Eingang liegt an Masse (oder an einer Referenzspannung). Steigt der Eingang über die obere Schwelle, springt der Ausgang nach oben.</li>
          <li><b>Invertierend:</b> Das Signal kommt direkt an den −-Eingang; der +-Eingang hängt am Teiler R<sub>2</sub> (zum Ausgang) / R<sub>1</sub> (nach Masse). Steigt der Eingang über die obere Schwelle, springt der Ausgang nach unten.</li>
        </ul>
        <p>Benannt ist die Schaltung nach Otto H. Schmitt, der sie 1934 – noch mit Elektronenröhren – als „thermionic trigger“ beschrieb. Es gibt sie auch fertig als Logikbaustein: Der <b>74HC14</b> enthält sechs invertierende Schmitt-Trigger, der <b>CD40106</b> ebenso in CMOS-4000-Technik. Im Schaltzeichen nach DIN EN 60617-12 erkennt man sie am <b>Hysterese-Zeichen</b> im Kästchen – einer kleinen Schleife, die genau die Kennlinie aus der Animation nachbildet.</p>`,
      funktion: `
        <p>Ein einfacher Komparator schaltet bei genau einer Spannung um. Kriecht das Eingangssignal langsam an dieser Schwelle vorbei, und liegt ein wenig Rauschen darauf, kreuzt es die Schwelle in kurzer Folge mehrmals hin und her: Der Ausgang <b>flattert</b> oder „prellt“. Eine nachfolgende Zählschaltung würde jede dieser Flanken zählen.</p>
        <p>Die Mitkopplung verschiebt die Schwelle je nach Zustand des Ausgangs. Beim nicht invertierenden Schmitt-Trigger gilt: Ist der Ausgang unten (−U<sub>sat</sub>), zieht er den +-Eingang mit nach unten – der Eingang muss erst über die <b>obere Schwelle U<sub>T+</sub></b> steigen, bevor der Ausgang kippt. Ist der Ausgang oben, muss der Eingang unter die <b>untere Schwelle U<sub>T−</sub></b> fallen. Im Moment des Kippens verstärkt die Mitkopplung die Bewegung selbst: Der Ausgang springt schlagartig um, auch wenn sich der Eingang nur langsam ändert.</p>
        <p>Der Abstand zwischen den beiden Schwellen heißt <b>Hysterese</b> U<sub>H</sub>. Solange das Rauschen kleiner ist als die Hysterese, kann es den Ausgang nicht mehr zurückkippen – jede Flanke entsteht genau einmal. In der Kennlinie U<sub>a</sub>(U<sub>e</sub>) sieht man das als Rechteckschleife, die je nach Richtung auf dem oberen oder unteren Ast durchlaufen wird.</p>
        <p class="merke">Schmitt-Trigger haben zwei Schaltschwellen statt einer. Welche gerade gilt, hängt vom Ausgang ab – die Schaltung hat ein Gedächtnis. Die Hysterese muss größer sein als das Rauschen, aber kleiner als der Signalhub, sonst schaltet sie nie.</p>
        <p>Ist die Hysterese zu groß – also liegen die Schwellen außerhalb des Bereichs, den das Eingangssignal erreicht –, bleibt der Ausgang stehen. In der Animation passiert das, wenn R<sub>1</sub> zu groß gegenüber R<sub>2</sub> wird.</p>`,
      formeln: `
        <p><b>Nicht invertierend</b> (Eingang über R<sub>1</sub> an +, Rückführung R<sub>2</sub>, − an Masse):</p>
        <span class="formel">U<sub>T±</sub> = ± U<sub>sat</sub> · R<sub>1</sub> / R<sub>2</sub></span>
        <span class="formel">U<sub>H</sub> = U<sub>T+</sub> − U<sub>T−</sub> = 2 · U<sub>sat</sub> · R<sub>1</sub> / R<sub>2</sub></span>
        <p><b>Invertierend</b> (Eingang an −, Teiler R<sub>2</sub> vom Ausgang und R<sub>1</sub> nach Masse an +):</p>
        <span class="formel">U<sub>T±</sub> = ± U<sub>sat</sub> · R<sub>1</sub> / (R<sub>1</sub> + R<sub>2</sub>)</span>
        <span class="formel">U<sub>H</sub> = 2 · U<sub>sat</sub> · R<sub>1</sub> / (R<sub>1</sub> + R<sub>2</sub>)</span>
        <p>Mit einer Referenzspannung U<sub>ref</sub> statt Masse verschiebt sich die Mitte der beiden Schwellen; die Hysterese bleibt gleich.</p>
        <table>
          <tr><th>Baustein</th><th>Art</th><th>Versorgung</th><th>Schwellen (typisch)</th><th>Hysterese</th></tr>
          <tr><td>74HC14</td><td>6 invertierende Schmitt-Trigger, CMOS</td><td>2 … 6 V</td><td>bei 4,5 V: U<sub>T+</sub> ≈ 2,5 V, U<sub>T−</sub> ≈ 1,6 V</td><td>≈ 0,9 V</td></tr>
          <tr><td>CD40106</td><td>6 invertierende Schmitt-Trigger, CMOS 4000</td><td>3 … 18 V</td><td>bei 10 V: U<sub>T+</sub> ≈ 5,9 V, U<sub>T−</sub> ≈ 3,9 V</td><td>≈ 2 V</td></tr>
          <tr><td>LM393 + 2 Widerstände</td><td>Komparator, offener Kollektor</td><td>2 … 30 V (LM393B: 2 … 36 V)</td><td colspan="2">frei wählbar über R<sub>1</sub>, R<sub>2</sub> (Pull-up-Widerstand am Ausgang nötig)</td></tr>
          <tr><td>TL071 + 2 Widerstände</td><td>Operationsverstärker als Komparator</td><td>±5 … ±18 V</td><td colspan="2">frei wählbar; langsamer als ein echter Komparator</td></tr>
        </table>
        <p class="klein">Richtwerte. Die Animation rechnet mit ±12 V Versorgung und U<sub>sat</sub> = ±11 V; Eingang ±5 V, eine Periode dauert 6 s. In der Kennlinie ist gestrichelt der Komparator ohne Hysterese eingezeichnet.</p>`,
      anwendungen: `
        <ul>
          <li><b>Entprellen</b> von <a href="#taster">Tastern</a> und Schaltern zusammen mit einem RC-Glied</li>
          <li><b>Signalaufbereitung</b>: verrauschte, verschliffene oder lange übertragene Digitalsignale wieder in saubere Flanken verwandeln</li>
          <li><b>Schwellwertschalter</b> für Sensoren: Dämmerungsschalter mit <a href="#ldr">LDR</a>, Thermostat mit <a href="#ntc">NTC</a> – die Hysterese verhindert Flackern am Schaltpunkt</li>
          <li><b>Rechteckgenerator</b>: Ein invertierender Schmitt-Trigger mit Widerstand und <a href="#kondensator">Kondensator</a> vom Ausgang zurück zum Eingang schwingt von selbst</li>
          <li><b>Sinus-Rechteck-Wandler</b> in Frequenzzählern und Drehzahlmessern (<a href="#hall">Hall-Sensor</a>, <a href="#drehgeber">Drehgeber</a>)</li>
          <li><b>Eingänge von Mikrocontrollern</b>: Viele Pins haben eingebaute Schmitt-Trigger</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit dem <a href="#opv">Operationsverstärker</a>:</b> Gegenkopplung macht ihn zum Verstärker, Mitkopplung zum Schmitt-Trigger – dieselben zwei Widerstände, nur an den anderen Eingang.</li>
          <li><b>Mit <a href="#widerstand">Widerständen</a>:</b> Ihr Verhältnis bestimmt die Hysterese. Große Werte (10 kΩ … 1 MΩ) belasten Quelle und Ausgang wenig.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a> und Widerstand:</b> Am Eingang als Tiefpass gegen Prellen; vom Ausgang zurück auf den invertierenden Eingang entsteht ein Oszillator.</li>
          <li><b>Mit dem <a href="#ne555">NE555</a>:</b> Er ist innen ein Schmitt-Trigger mit festen Schwellen bei ⅓ und ⅔ U<sub>B</sub>.</li>
          <li><b>Mit <a href="#logikgatter">Logikgattern</a>:</b> Normale Gatter haben nur eine Schwelle; vor langsam ansteigenden Signalen gehört ein 74HC14.</li>
          <li><b>Mit dem <a href="#taster">Taster</a>:</b> Dessen prellende Kontakte erzeugen ohne Schmitt-Trigger viele Impulse statt einem.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Zwei Schwellen statt einer: Hysterese gegen Flattern',
      beschreibung: 'Ein langsames, verrauschtes Signal läuft in den Schmitt-Trigger. Oben rechts die Hysterese-Kennlinie, unten der Zeitverlauf mit beiden Schwellen. Ganz unten zum Vergleich ein einfacher Komparator ohne Hysterese: Er flattert bei jedem Nulldurchgang. Erhöhe das Rauschen oder verkleinere R_1, bis auch der Schmitt-Trigger flattert.',
      viewBox: '0 0 800 545',
      regler: [
        { id: 'art', label: 'Schaltung', typ: 'auswahl', wert: 'nicht', optionen: [['nicht', 'nicht invertierend'], ['inv', 'invertierend']] },
        { id: 'signal', label: 'Eingangssignal', typ: 'auswahl', wert: 'sinus', optionen: [['sinus', 'langsamer Sinus'], ['dreieck', 'langsames Dreieck']] },
        { id: 'rausch', label: 'Rauschen (Spitzenwert)', min: 0, max: 2, schritt: 0.05, wert: 0.8, einheit: 'V' },
        { id: 'R1', label: 'R_1', min: 1000, max: 47000, schritt: 500, wert: 10000, einheit: 'Ω' },
        { id: 'R2', label: 'R_2 (Mitkopplung)', min: 10000, max: 220000, schritt: 1000, wert: 100000, einheit: 'Ω' },
      ],
      setup(c) {
        const s = c.svg;
        c.ue = 0; c.n = 0; c.ua = -USAT; c.uk = -USAT; c.kantenS = []; c.kantenK = [];
        c.opv = BT.opvSym(s, 330, 160, 120, 70, { titel: BT.T('Operationsverstärker als Komparator', 'Op-amp as comparator'),
          hilfeText: () => BT.T(`Ohne Gegenkopplung kennt er nur zwei Zustände: Ist + größer als −, geht der Ausgang auf +${USAT} V, sonst auf −${USAT} V. Gerade: U_a = ${BT.fmt(c.ua, 'V')}.`,
            `Without negative feedback it knows only two states: if + is greater than −, the output goes to +${USAT} V, otherwise to −${USAT} V. Right now: U_a = ${BT.fmt(c.ua, 'V')}.`) });
        BT.draht(s, [c.opv.vplus, [270, 100]]);
        BT.text(s, 270, 93, '+12 V', 'klein-beschr');
        BT.draht(s, [c.opv.vminus, [270, 222]]);
        BT.text(s, 280, 230, '−12 V', 'klein-beschr', 'start');
        BT.hilfe(BT.treffer(s, 244, 78, 52, 26), BT.T('Versorgung', 'Supply'),
          BT.T('Symmetrische Versorgung ±12 V. Der Ausgang erreicht etwa ±11 V.', 'Symmetrical supply of ±12 V. The output reaches about ±11 V.'));
        // Ausgang
        BT.draht(s, [c.opv.aus, [436, 160]]);
        const kl = BT.el(s, 'circle', { cx: 440, cy: 160, r: 4, class: 'symbol' });
        BT.anschluss(kl, 436, 160);
        BT.text(s, 452, 165, 'U_a', 'beschr', 'start');
        c.uaText = BT.text(s, 452, 185, '', 'klein-beschr', 'start');
        BT.hilfe(BT.treffer(s, 430, 146, 60, 46), BT.T('Ausgang U_a', 'Output U_a'),
          () => BT.T(`Springt nur zwischen +${USAT} V und −${USAT} V. Gerade ${BT.fmt(c.ua, 'V')}.`, `Only jumps between +${USAT} V and −${USAT} V. Right now ${BT.fmt(c.ua, 'V')}.`));
        BT.knoten(s, 390, 160);
        // Mitkopplung: R_2 vom Ausgang zurück zum +-Eingang
        BT.draht(s, [[390, 160], [390, 270], [324, 270]]);
        BT.zweipol(s, 'R', 324, 270, 276, 270, { halb: 24, hilfe: [BT.T('R_2 (Mitkopplung)', 'R_2 (positive feedback)'), ''],
          hilfeText: () => BT.T(`R_2 = ${BT.fmt(c.p.R2, 'Ω')}. Führt einen Teil der Ausgangsspannung auf den +-Eingang zurück – das verschiebt die Schaltschwelle je nach Ausgangszustand.`,
            `R_2 = ${BT.fmt(c.p.R2, 'Ω')}. Feeds part of the output voltage back to the + input – this shifts the switching threshold depending on the output state.`) });
        BT.text(s, 300, 258, 'R_2', 'beschr');
        c.r2Text = BT.text(s, 300, 296, '', 'klein-beschr');
        BT.draht(s, [[276, 270], [190, 270], [190, 195]]);
        BT.draht(s, [[190, 195], c.opv.plus]);
        BT.knoten(s, 190, 195);
        BT.zweipol(s, 'R', 90, 195, 190, 195, { halb: 22, hilfe: ['R_1', ''],
          hilfeText: () => (c.p.art === 'inv'
            ? BT.T(`R_1 = ${BT.fmt(c.p.R1, 'Ω')} nach Masse. Mit R_2 bildet er den Teiler, der ±${BT.fmt(c.sw.oben, 'V')} an den +-Eingang legt.`,
              `R_1 = ${BT.fmt(c.p.R1, 'Ω')} to ground. Together with R_2 it forms the divider that puts ±${BT.fmt(c.sw.oben, 'V')} on the + input.`)
            : BT.T(`R_1 = ${BT.fmt(c.p.R1, 'Ω')} vom Eingang zum +-Eingang. Je größer R_1 gegenüber R_2, desto weiter liegen die Schwellen auseinander: ±${BT.fmt(c.sw.oben, 'V')}.`,
              `R_1 = ${BT.fmt(c.p.R1, 'Ω')} from the input to the + input. The larger R_1 compared with R_2, the further apart the thresholds: ±${BT.fmt(c.sw.oben, 'V')}.`)) });
        BT.text(s, 140, 180, 'R_1', 'beschr');
        c.r1Text = BT.text(s, 140, 222, '', 'klein-beschr');
        // Signalquelle (Anschluss je nach Schaltungsart)
        BT.zweipol(s, 'quelle', 40, 215, 40, 295, { wechsel: true, hilfe: [BT.T('Eingangssignal U_e', 'Input signal U_e'), ''],
          hilfeText: () => BT.T(`Langsames Signal mit ±5 V und Rauschen bis ±${BT.fmt(c.p.rausch, 'V')}. Gerade U_e = ${BT.fmt(c.ue, 'V')}.`,
            `Slow signal of ±5 V with noise up to ±${BT.fmt(c.p.rausch, 'V')}. Right now U_e = ${BT.fmt(c.ue, 'V')}.`) });
        BT.text(s, 16, 259, 'U_e', 'beschr');
        BT.masseSym(s, 40, 295);
        c.wechselTeil = BT.el(s, 'g');
        c.status = BT.text(s, 40, 46, '', 'beschr', 'start');
        // Schaltzeichen eines fertigen Schmitt-Trigger-Inverters (74HC14) zur Erinnerung
        const z = BT.el(s, 'g');
        BT.el(z, 'line', { x1: 660, y1: 280, x2: 680, y2: 280, class: 'draht' });
        BT.el(z, 'rect', { x: 680, y: 260, width: 40, height: 40, class: 'symbol' });
        BT.el(z, 'circle', { cx: 724, cy: 280, r: 4, class: 'symbol' });
        BT.el(z, 'line', { x1: 728, y1: 280, x2: 748, y2: 280, class: 'draht' });
        BT.el(z, 'path', { d: 'M 690 287 H 703 V 273 H 712 M 690 273 H 697 V 287', class: 'draht duenn', fill: 'none' });
        BT.text(z, 652, 276, '74HC14', 'klein-beschr', 'end');
        BT.text(z, 652, 291, BT.T('(Schaltzeichen)', '(symbol)'), 'klein-beschr', 'end');
        BT.hilfe(BT.treffer(z, 600, 256, 152, 48), BT.T('Schaltzeichen Schmitt-Trigger', 'Schmitt trigger symbol'),
          BT.T('So sieht ein fertiger Schmitt-Trigger-Inverter (74HC14, CD40106) im Schaltplan aus: Kästchen mit dem Hysterese-Zeichen, der Kreis am Ausgang bedeutet „invertiert“.',
            'This is how a ready-made Schmitt trigger inverter (74HC14, CD40106) appears in a schematic: a box with the hysteresis sign, the circle at the output means “inverted”.'));
        // Diagramme
        c.hk = hystereseKurve(s, { x: 560, y: 60, b: 220, h: 170, xmin: -6, xmax: 6, ymin: -12.5, ymax: 12.5,
          titel: BT.T('Hysterese-Kennlinie', 'Hysteresis curve'), yname: BT.T('U_a in V', 'U_a in V'), xname: BT.T('U_e in V (bis +6)', 'U_e in V (to +6)'),
          hilfeTitel: BT.T('Hysterese-Kennlinie U_a(U_e)', 'Hysteresis curve U_a(U_e)'),
          hilfe: () => BT.T(`Die Schleife wird im Uhrzeigersinn oder gegen ihn durchlaufen – je nach Richtung gilt die obere Schwelle U_T+ = ${BT.fmt(c.sw.oben, 'V')} oder die untere U_T− = ${BT.fmt(c.sw.unten, 'V')}. Gestrichelt: Komparator ohne Hysterese, der bei 0 V springt.`,
            `The loop is traversed in one direction or the other – depending on the direction, the upper threshold U_T+ = ${BT.fmt(c.sw.oben, 'V')} or the lower one U_T− = ${BT.fmt(c.sw.unten, 'V')} applies. Dashed: comparator without hysteresis, which switches at 0 V.`) });
        c.gE = new BT.Zeitgraph(s, { x: 70, y: 345, b: 710, h: 75, spanne: 12, ymin: -7, ymax: 7, ymaxText: '+7 V', yminText: '−7 V',
          titel: BT.T('Eingang und Schwellen', 'Input and thresholds'),
          kurven: [{ klasse: 'kurve1', name: 'U_e' }, { klasse: 'kurve3', name: 'U_T+' }, { klasse: 'kurve3', name: 'U_T−' }],
          hilfeTitel: BT.T('Eingang mit Schwellen', 'Input with thresholds'),
          hilfe: () => BT.T(`Das verrauschte Eingangssignal und die beiden Schwellen ±${BT.fmt(c.sw.oben, 'V')}. Der Schmitt-Trigger kippt erst, wenn das Signal die jeweils andere Schwelle erreicht.`,
            `The noisy input signal and the two thresholds ±${BT.fmt(c.sw.oben, 'V')}. The Schmitt trigger only flips when the signal reaches the other threshold.`) });
        c.gA = new BT.Zeitgraph(s, { x: 70, y: 455, b: 710, h: 70, spanne: 12, ymin: -13, ymax: 13, ymaxText: ' ', yminText: ' ',
          titel: BT.T('Ausgang: mit und ohne Hysterese', 'Output: with and without hysteresis'),
          kurven: [{ klasse: 'kurve2', name: BT.T('Schmitt-Trigger', 'Schmitt trigger') }, { klasse: 'kurve3', name: BT.T('Komparator ohne Hysterese', 'comparator without hysteresis') }],
          hilfeTitel: BT.T('Ausgänge im Vergleich', 'Outputs compared'),
          hilfe: () => BT.T(`Oben der Schmitt-Trigger (${c.zaehlS} Umschaltungen in 6 s), unten ein Komparator mit nur einer Schwelle bei 0 V (${c.zaehlK} Umschaltungen) – jeder Rauschzacken am Nulldurchgang wird zur Flanke.`,
            `Top: the Schmitt trigger (${c.zaehlS} transitions in 6 s), bottom: a comparator with a single threshold at 0 V (${c.zaehlK} transitions) – every noise spike at the zero crossing becomes an edge.`) });
        BT.text(s, 64, 474, BT.T('mit', 'with'), 'achse', 'end');
        BT.text(s, 64, 518, BT.T('ohne', 'without'), 'achse', 'end');
        c.zaehlS = 0; c.zaehlK = 0;
      },
      aenderung(c, id) {
        const p = c.p;
        c.sw = schwellen(p);
        c.inv = p.art === 'inv';
        BT.setText(c.r1Text, BT.fmt(p.R1, 'Ω'));
        BT.setText(c.r2Text, BT.fmt(p.R2, 'Ω'));
        c.hk.setze(c.sw, c.inv);
        // Eingangsbeschaltung je nach Art neu zeichnen
        c.wechselTeil.remove(); c.wechselTeil = BT.el(c.svg, 'g');
        const g = c.wechselTeil;
        if (c.inv) {
          BT.draht(g, [[40, 215], [40, 125], c.opv.minus]);
          BT.masseSym(g, 90, 195);
        } else {
          BT.draht(g, [[40, 215], [40, 195], [90, 195]]);
          BT.draht(g, [c.opv.minus, [170, 125]]);
          BT.masseSym(g, 170, 125);
        }
        const aus = (v) => v > 7 || v < -7;
        c.gE.linien[1].style.display = aus(c.sw.oben) ? 'none' : '';
        c.gE.linien[2].style.display = aus(c.sw.unten) ? 'none' : '';
        if (id === 'art') { c.ua = -c.ua; c.uk = -c.uk; }
      },
      update(c, dt) {
        const p = c.p;
        // gefiltertes Rauschen (kein reines Weißrauschen, damit es wie ein echtes Störsignal aussieht)
        const zufall = (Math.random() + Math.random() + Math.random() - 1.5) * 2;
        c.n = 0.3 * c.n + 0.7 * zufall * p.rausch;
        c.ue = signal(p.signal, c.t) + BT.clamp(c.n, -p.rausch, p.rausch);
        const hoch = c.inv ? -USAT : USAT;            // Ausgang nach Überschreiten der oberen Schwelle
        const altS = c.ua, altK = c.uk;
        if (c.ue > c.sw.oben) c.ua = hoch;
        else if (c.ue < c.sw.unten) c.ua = -hoch;
        c.uk = c.ue > 0 ? hoch : -hoch;
        if (c.ua !== altS) c.kantenS.push(c.t);
        if (c.uk !== altK) c.kantenK.push(c.t);
        while (c.kantenS.length && c.kantenS[0] < c.t - FENSTER) c.kantenS.shift();
        while (c.kantenK.length && c.kantenK[0] < c.t - FENSTER) c.kantenK.shift();
        c.zaehlS = c.kantenS.length; c.zaehlK = c.kantenK.length;
        c.gE.add(c.t, [c.ue, c.sw.oben, c.sw.unten]);
        c.gA.add(c.t, [6.5 + c.ua / USAT * 4.5, -6.5 + c.uk / USAT * 4.5]);
        c.hk.punkt(c.ue, c.ua);
        c.opv.dreieck.style.fill = c.ua > 0 ? 'rgba(34,197,94,.22)' : 'rgba(59,130,246,.18)';
        BT.setText(c.uaText, BT.fmt(c.ua, 'V'));
        const flattert = c.zaehlS > 3;
        BT.setText(c.status, c.sw.oben > AMP + p.rausch ? BT.T('Hysterese zu groß: Schwellen werden nie erreicht', 'Hysteresis too large: thresholds are never reached')
          : flattert ? BT.T('Rauschen > Hysterese: auch der Schmitt-Trigger flattert', 'Noise > hysteresis: even the Schmitt trigger chatters')
            : BT.T('Saubere Flanken: je Halbwelle genau ein Umschalten', 'Clean edges: exactly one transition per half-wave'));
        c.anzeige(BT.T('Eingang U_e', 'Input U_e'), BT.fmt(c.ue, 'V'));
        c.anzeige(BT.T('Ausgang U_a', 'Output U_a'), BT.fmt(c.ua, 'V'));
        c.anzeige(BT.T('Obere Schwelle U_T+', 'Upper threshold U_T+'), BT.fmt(c.sw.oben, 'V'));
        c.anzeige(BT.T('Untere Schwelle U_T−', 'Lower threshold U_T−'), BT.fmt(c.sw.unten, 'V'));
        c.anzeige(BT.T('Hysterese U_H', 'Hysteresis U_H'), BT.fmt(c.sw.oben - c.sw.unten, 'V'), c.sw.oben - c.sw.unten < 2 * p.rausch);
        c.anzeige(BT.T('Rauschen (Spitze–Spitze)', 'Noise (peak to peak)'), BT.fmt(2 * p.rausch, 'V'));
        c.anzeige(BT.T('Umschaltungen in 6 s: Schmitt', 'Transitions in 6 s: Schmitt'), String(c.zaehlS), flattert);
        c.anzeige(BT.T('Umschaltungen in 6 s: ohne Hysterese', 'Transitions in 6 s: no hysteresis'), String(c.zaehlK), c.zaehlK > 3);
      },
    }],
  });
})();
