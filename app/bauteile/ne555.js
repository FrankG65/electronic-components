/* Bauteil: Timer NE555 */
(() => {
  const UB = 9;                      // Betriebsspannung in der Animation
  BT.register({
    id: 'ne555', name: 'Timer NE555',
    kurz: 'Der meistgebaute Chip der Welt: Aus zwei Widerständen und einem Kondensator macht er Takt, Blinken und Zeitverzögerung.',
    suchwoerter: ['555', 'ne555', 'timer', 'blinker', 'multivibrator', 'takt', 'astabil', 'monoflop', 'zeitgeber', 'pwm'],
    symbol(svg) {
      BT.el(svg, 'rect', { x: 36, y: 16, width: 68, height: 68, rx: 6, class: 'symbol' });
      BT.text(svg, 70, 46, '555', 'beschr');
      BT.text(svg, 70, 66, 'IC', 'klein-beschr');
      BT.draht(svg, [[36, 32], [16, 32]]); BT.draht(svg, [[36, 50], [16, 50]]); BT.draht(svg, [[36, 68], [16, 68]]);
      BT.draht(svg, [[104, 50], [124, 50]]);
    },
    abschnitte: {
      aufbau: `
        <p>Der NE555 ist eine <b>integrierte Schaltung</b> mit acht Anschlüssen, 1971 von Hans Camenzind entworfen. In ihm stecken rund 25 Transistoren, zwei Dioden und fünfzehn Widerstände – zusammengesetzt zu fünf Baugruppen:</p>
        <ul>
          <li>eine <b>Widerstandskette</b> aus drei gleichen Widerständen (daher der Name „555“), die die Betriebsspannung in Drittel teilt,</li>
          <li>zwei <b>Komparatoren</b>, die eine Spannung mit ⅓ U<sub>B</sub> und ⅔ U<sub>B</sub> vergleichen,</li>
          <li>ein <b>Flipflop</b>, das sich merkt, in welchem Zustand der Timer ist,</li>
          <li>eine <b>Gegentakt-Endstufe</b>, die am Ausgang bis zu 200 mA liefern oder aufnehmen kann,</li>
          <li>ein <b>Entladetransistor</b>, der den Kondensator wieder leert.</li>
        </ul>
        <p>Die acht Anschlüsse heißen: 1 Masse, 2 Trigger, 3 Ausgang, 4 Reset, 5 Steuerspannung, 6 Schwellwert, 7 Entladung, 8 Betriebsspannung. Die moderne CMOS-Fassung (<b>TLC555</b>, <b>ICM7555</b>) braucht statt einigen Milliampere nur Mikroampere und arbeitet schon ab 2 V.</p>`,
      funktion: `
        <p>Am häufigsten läuft der 555 als <b>astabile Kippstufe</b>, also als Rechteckgenerator. Der Ablauf ist ein ewiges Hin und Her:</p>
        <ol>
          <li>Der Kondensator lädt sich über R<sub>1</sub> <i>und</i> R<sub>2</sub> auf. Der Ausgang ist <b>high</b>.</li>
          <li>Erreicht er <b>⅔ U<sub>B</sub></b>, kippt der obere Komparator das Flipflop: Ausgang <b>low</b>, der Entladetransistor schaltet durch.</li>
          <li>Der Kondensator entlädt sich über R<sub>2</sub> in den Entladeanschluss.</li>
          <li>Bei <b>⅓ U<sub>B</sub></b> kippt der untere Komparator zurück – und alles beginnt von vorn.</li>
        </ol>
        <p class="merke">Weil beide Schwellen aus derselben Spannungsteilerkette stammen, ist die Frequenz <b>unabhängig von der Betriebsspannung</b>. Ob 5 V oder 15 V: Der Blinker blinkt gleich schnell. Nur R<sub>1</sub>, R<sub>2</sub> und C bestimmen die Zeit.</p>
        <p>Beim Laden wirken R<sub>1</sub>+R<sub>2</sub>, beim Entladen nur R<sub>2</sub>. Deshalb ist die High-Zeit immer länger als die Low-Zeit – das Tastverhältnis kommt nie unter 50 %. Wer genau 50 % braucht, legt eine Diode parallel zu R<sub>2</sub> oder teilt die Frequenz durch zwei.</p>
        <p>In der zweiten Grundschaltung, dem <b>Monoflop</b>, gibt ein kurzer Impuls am Trigger genau einen Ausgangsimpuls der Länge t = 1,1 · R · C – das ist die klassische Zeitverzögerung, etwa für ein Treppenhauslicht.</p>`,
      formeln: `
        <span class="formel">t<sub>high</sub> = 0,693 · (R<sub>1</sub> + R<sub>2</sub>) · C &nbsp;&nbsp; (Laden über beide Widerstände)</span>
        <span class="formel">t<sub>low</sub> = 0,693 · R<sub>2</sub> · C &nbsp;&nbsp; (Entladen über R<sub>2</sub>)</span>
        <span class="formel">f = 1,44 / ((R<sub>1</sub> + 2·R<sub>2</sub>) · C)</span>
        <span class="formel">Tastverhältnis = (R<sub>1</sub> + R<sub>2</sub>) / (R<sub>1</sub> + 2·R<sub>2</sub>) &nbsp;&nbsp; (immer &gt; 50 %)</span>
        <span class="formel">Monoflop: t = 1,1 · R · C</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>NE555 (bipolar)</th><th>TLC555 (CMOS)</th></tr>
          <tr><td>U<sub>B</sub></td><td>Betriebsspannung</td><td>4,5 … 16 V</td><td>2 … 15 V</td></tr>
          <tr><td>I<sub>Ruhe</sub></td><td>Eigenverbrauch</td><td>3 … 10 mA</td><td>180 µA</td></tr>
          <tr><td>I<sub>aus</sub></td><td>Ausgangsstrom</td><td>±200 mA</td><td>±10 mA (100 mA sinken)</td></tr>
          <tr><td>f<sub>max</sub></td><td>obere Frequenz</td><td>≈ 100 kHz</td><td>≈ 2 MHz</td></tr>
          <tr><td>Genauigkeit</td><td>Abweichung der Zeit</td><td colspan="2">1 … 3 % (vom Kondensator bestimmt)</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: 9 V Betriebsspannung.</p>`,
      anwendungen: `
        <ul>
          <li><b>Blinklicht</b> und Lauflicht, oft das erste selbstgebaute Elektronikprojekt</li>
          <li><b>Takterzeugung</b> für Zähler, Schieberegister und einfache Digitalschaltungen</li>
          <li><b>Zeitverzögerung</b> als Monoflop: Treppenhauslicht, Nachlauf eines Lüfters</li>
          <li><b>Tongeber</b> und einfache Sirenen (zwei 555 hintereinander)</li>
          <li><b>Pulsweitenmodulation</b> zum Dimmen einer LED oder Steuern eines Motors</li>
          <li><b>Entprellen</b> von Tastern und Erzeugen sauberer Impulse</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#widerstand">Widerstand</a> und <a href="#kondensator">Kondensator</a>:</b> Sie allein legen die Zeit fest – der 555 ist nur der Umschalter dazu.</li>
          <li><b>Mit <a href="#elko">Elektrolytkondensator</a>:</b> für lange Zeiten; seine Toleranz von ±20 % bestimmt dann die Genauigkeit.</li>
          <li><b>Mit <a href="#led">LED</a> und Vorwiderstand:</b> direkt am Ausgang, der bis 200 mA liefert.</li>
          <li><b>Mit <a href="#transistor">Transistor</a> oder <a href="#mosfet">MOSFET</a>:</b> wenn mehr Strom gebraucht wird als der Ausgang hergibt.</li>
          <li><b>Mit Stützkondensator (100 nF):</b> direkt an den Versorgungsanschlüssen Pflicht – die Endstufe zieht beim Umschalten kräftige Stromspitzen.</li>
          <li><b>Mit <a href="#relais">Relais</a>:</b> als Zeitschalter; dann gehört eine Freilaufdiode dazu.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Astabile Kippstufe: der Blinker',
      beschreibung: 'Der Kondensator pendelt zwischen ⅓ und ⅔ der Betriebsspannung. Ändere R₁, R₂ und C und sieh, wie Frequenz und Tastverhältnis folgen – die Betriebsspannung spielt dabei keine Rolle.',
      viewBox: '0 0 800 500',
      regler: [
        { id: 'R1', label: 'R_1 (nur Laden)', min: 1000, max: 100000, schritt: 1000, wert: 10000, einheit: 'Ω' },
        { id: 'R2', label: 'R_2 (Laden und Entladen)', min: 1000, max: 220000, schritt: 1000, wert: 47000, einheit: 'Ω' },
        { id: 'C', label: 'Kondensator', typ: 'auswahl', wert: '1e-6',
          optionen: [['1e-7', '100 nF'], ['1e-6', '1 µF'], ['1e-5', '10 µF'], ['4.7e-5', '47 µF']] },
      ],
      setup(c) {
        const s = c.svg; c.uc = 0; c.hoch = true;
        // Versorgung
        BT.zweipol(s, 'bat', 60, 150, 60, 300, { hilfeText: BT.T('Betriebsspannung 9 V. Die Frequenz hängt nicht von ihr ab.', 'Supply voltage 9 V. The frequency does not depend on it.') });
        BT.text(s, 26, 230, '9 V', 'beschr');
        BT.draht(s, [[60, 150], [60, 70], [390, 70], [390, 110]]);   // Versorgung an den oberen Rand des ICs
        BT.draht(s, [[60, 300], [60, 380], [300, 380]]);
        // IC
        BT.el(s, 'rect', { x: 300, y: 110, width: 180, height: 230, rx: 10, class: 'symbol' });
        BT.text(s, 390, 150, 'NE555', 'gross-beschr');
        BT.hilfe(BT.treffer(s, 300, 110, 180, 230), BT.T('NE555 innen', 'Inside the NE555'),
          () => BT.T(`Drei gleiche Widerstände teilen die 9 V in Drittel: ${BT.fmt(UB / 3, 'V')} und ${BT.fmt(2 * UB / 3, 'V')}. Zwei Komparatoren vergleichen die Kondensatorspannung damit und kippen ein Flipflop.`,
            `Three equal resistors divide the 9 V into thirds: ${BT.fmt(UB / 3, 'V')} and ${BT.fmt(2 * UB / 3, 'V')}. Two comparators compare the capacitor voltage with them and flip a flip-flop.`));
        // Innenleben andeuten: Teilerkette
        for (let i = 0; i < 3; i++) BT.el(s, 'rect', { x: 318, y: 175 + i * 44, width: 16, height: 34, rx: 3, class: 'symbol' });
        BT.text(s, 326, 170, '⅓', 'klein-beschr');
        BT.hilfe(BT.treffer(s, 310, 168, 34, 140), BT.T('Widerstandskette', 'Resistor chain'),
          BT.T('Drei gleiche Widerstände – daher der Name 555. Sie erzeugen die Schwellen bei ⅓ und ⅔ der Betriebsspannung.',
            'Three equal resistors – hence the name 555. They create the thresholds at ⅓ and ⅔ of the supply voltage.'));
        c.komp1 = BT.el(s, 'path', { d: 'M 356 180 L 356 220 L 396 200 Z', class: 'symbol' });
        c.komp2 = BT.el(s, 'path', { d: 'M 356 248 L 356 288 L 396 268 Z', class: 'symbol' });
        BT.text(s, 420, 204, '⅔', 'klein-beschr'); BT.text(s, 420, 272, '⅓', 'klein-beschr');
        BT.hilfe(BT.treffer(s, 350, 174, 60, 52), BT.T('Oberer Komparator', 'Upper comparator'),
          () => BT.T(`Vergleicht mit ${BT.fmt(2 * UB / 3, 'V')}. Darüber schaltet der Ausgang ab und der Kondensator wird entladen.`,
            `Compares with ${BT.fmt(2 * UB / 3, 'V')}. Above that the output turns off and the capacitor is discharged.`));
        BT.hilfe(BT.treffer(s, 350, 242, 60, 52), BT.T('Unterer Komparator', 'Lower comparator'),
          () => BT.T(`Vergleicht mit ${BT.fmt(UB / 3, 'V')}. Darunter schaltet der Ausgang wieder ein.`,
            `Compares with ${BT.fmt(UB / 3, 'V')}. Below that the output turns on again.`));
        // Zeitglied links
        BT.draht(s, [[150, 70], [150, 110]]);
        BT.knoten(s, 150, 70);
        BT.zweipol(s, 'R', 150, 110, 150, 160, { halb: 18, hilfe: [BT.T('R_1', 'R_1'), ''],
          hilfeText: () => BT.T(`R_1 = ${BT.fmt(c.p.R1, 'Ω')} – wirkt nur beim Laden.`, `R_1 = ${BT.fmt(c.p.R1, 'Ω')} – acts only while charging.`) });
        BT.draht(s, [[150, 160], [150, 190]]);
        BT.knoten(s, 150, 190);
        BT.draht(s, [[150, 190], [300, 190]]);              // zum Entladeanschluss
        BT.text(s, 228, 184, BT.T('Entladung', 'discharge'), 'klein-beschr');
        BT.zweipol(s, 'R', 150, 190, 150, 250, { halb: 18, hilfe: [BT.T('R_2', 'R_2'), ''],
          hilfeText: () => BT.T(`R_2 = ${BT.fmt(c.p.R2, 'Ω')} – wirkt beim Laden und beim Entladen.`, `R_2 = ${BT.fmt(c.p.R2, 'Ω')} – acts while charging and while discharging.`) });
        BT.draht(s, [[150, 250], [150, 280]]);
        BT.knoten(s, 150, 280);
        BT.draht(s, [[150, 280], [300, 280]]);              // zu Trigger und Schwellwert
        BT.text(s, 232, 274, BT.T('Schwelle', 'threshold'), 'klein-beschr');
        BT.zweipol(s, 'C', 150, 280, 150, 380, { halb: 24, hilfe: [BT.T('Zeitkondensator', 'Timing capacitor'), ''],
          hilfeText: () => BT.T(`C = ${BT.fmt(parseFloat(c.p.C), 'F')}. Gerade geladen auf ${BT.fmt(c.uc, 'V')}.`,
            `C = ${BT.fmt(parseFloat(c.p.C), 'F')}. Currently charged to ${BT.fmt(c.uc, 'V')}.`) });
        BT.knoten(s, 150, 380);
        // Ausgang mit LED
        BT.draht(s, [[480, 200], [560, 200]]);
        BT.text(s, 520, 192, BT.T('Ausgang', 'output'), 'klein-beschr');
        BT.zweipol(s, 'R', 560, 200, 620, 200, { halb: 16, hilfe: [BT.T('Vorwiderstand 470 Ω', 'Series resistor, 470 Ω'), ''],
          hilfeText: BT.T('Begrenzt den LED-Strom auf etwa 15 mA.', 'Limits the LED current to about 15 mA.') });
        const led = BT.zweipol(s, 'LED', 620, 200, 620, 300, { halb: 22, hilfe: [BT.T('LED am Ausgang', 'LED at the output'), ''],
          hilfeText: () => BT.T(`Leuchtet, solange der Ausgang high ist – gerade ${c.hoch ? 'an' : 'aus'}.`, `Lights while the output is high – currently ${c.hoch ? 'on' : 'off'}.`) });
        c.ledSym = led.sym.querySelector('path');
        BT.draht(s, [[620, 300], [620, 380], [300, 380]]);
        BT.knoten(s, 300, 380);
        c.ausText = BT.text(s, 400, 372, '', 'beschr');
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 414, b: 680, h: 64, spanne: 0.5, ymin: 0, ymax: 10, ymaxText: '9 V', yminText: '0',
          titel: BT.T('Kondensator und Ausgang', 'Capacitor and output'),
          kurven: [{ klasse: 'kurve1', name: BT.T('Kondensator', 'capacitor') }, { klasse: 'kurve2', name: BT.T('Ausgang', 'output') }] });
      },
      aenderung(c) {
        const C = parseFloat(c.p.C);
        c.tHigh = 0.693 * (c.p.R1 + c.p.R2) * C;
        c.tLow = 0.693 * c.p.R2 * C;
        c.f = 1 / (c.tHigh + c.tLow);
        c.tast = c.tHigh / (c.tHigh + c.tLow);
      },
      update(c, dt) {
        const C = parseFloat(c.p.C);
        const n = 12, h = dt / n;
        for (let k = 0; k < n; k++) {
          if (c.hoch) {
            const ziel = UB;
            c.uc += (ziel - c.uc) * h / ((c.p.R1 + c.p.R2) * C);
            if (c.uc >= 2 * UB / 3) c.hoch = false;
          } else {
            c.uc += (0 - c.uc) * h / (c.p.R2 * C);
            if (c.uc <= UB / 3) c.hoch = true;
          }
        }
        c.graph.add(c.t, [c.uc, c.hoch ? UB : 0]);
        BT.leuchte(c.ledSym, [239, 68, 68], c.hoch ? 1 : 0.05);
        c.komp1.style.fill = !c.hoch ? '#22c55e' : '';
        c.komp2.style.fill = c.hoch ? '#22c55e' : '';
        BT.setText(c.ausText, c.hoch ? BT.T('Ausgang high – LED leuchtet', 'output high – LED on')
          : BT.T('Ausgang low – Kondensator entlädt', 'output low – capacitor discharging'));
        c.anzeige(BT.T('Spannung am Kondensator', 'Voltage at the capacitor'), BT.fmt(c.uc, 'V'));
        c.anzeige(BT.T('Schwellen', 'Thresholds'), BT.fmt(UB / 3, 'V') + ' / ' + BT.fmt(2 * UB / 3, 'V'));
        c.anzeige(BT.T('Zustand', 'State'), c.hoch ? BT.T('lädt (high)', 'charging (high)') : BT.T('entlädt (low)', 'discharging (low)'), c.hoch);
        c.anzeige(BT.T('Frequenz', 'Frequency'), BT.fmt(c.f, 'Hz'));
        c.anzeige(BT.T('Periodendauer', 'Period'), BT.fmt(1 / c.f, 's'));
        c.anzeige(BT.T('High-Zeit', 'High time'), BT.fmt(c.tHigh, 's'));
        c.anzeige(BT.T('Low-Zeit', 'Low time'), BT.fmt(c.tLow, 's'));
        c.anzeige(BT.T('Tastverhältnis', 'Duty cycle'), Math.round(c.tast * 100) + ' %', c.tast > 0.9);
      },
    }],
  });
})();
