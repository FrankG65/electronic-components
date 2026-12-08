/* Bauteil: Motortreiber (H-Brücke) */
(() => {
  const UB = 12;                                // Versorgung
  const RA = 2, KM = 0.019, J = 9e-5, B = 1.6e-5; // Motor: Ankerwiderstand, Motorkonstante, Trägheit, Reibung
  const RDS = 0.02, RQ = 0.05;                  // MOSFET-Einschaltwiderstand, Innenwiderstand von Quelle und Leitungen
  const UF = 0.7;                               // Flussspannung der Freilaufdioden
  const TPWM = 0.5;                             // eine PWM-Periode (50 µs bei 20 kHz) dauert in der Animation 0,5 s
  const ROT = '#ef4444', GRUEN = '#16a34a';

  // Strompfade in technischer Stromrichtung (für positiven Strom von A nach B durch den Motor)
  const MOTOR = [[230, 215], [364, 215], [436, 215], [570, 215]];
  const Q1 = [[230, 30], [230, 50], [200, 50], [200, 118], [230, 118]];
  const Q2 = [[230, 312], [200, 312], [200, 380], [230, 380], [230, 400]];
  const Q3 = [[570, 30], [570, 50], [540, 50], [540, 118], [570, 118]];
  const Q4 = [[570, 312], [540, 312], [540, 380], [570, 380], [570, 400]];
  const rueck = (p) => [...p].reverse();
  const PFADE = {
    vorEin: [[70, 160], [70, 30], ...Q1, ...MOTOR, ...Q4, [70, 400], [70, 300]],
    vorFrei: [...MOTOR, ...Q4, [280, 400], [280, 312], [230, 312], [230, 215]],
    rueckEin: [[70, 160], [70, 30], ...Q3, ...rueck(MOTOR), ...Q2, [70, 400], [70, 300]],
    rueckFrei: [...rueck(MOTOR), ...Q2, [620, 400], [620, 312], [570, 312], [570, 215]],
    bremseUnten: [...MOTOR, ...Q4, ...rueck(Q2), [230, 215]],
    bremseOben: [...MOTOR, [570, 118], [540, 118], [540, 50], [570, 50], [570, 30], ...Q1, [230, 215]],
    querLinks: [[70, 160], [70, 30], ...Q1, ...Q2, [70, 400], [70, 300]],
    querRechts: [[70, 160], [70, 30], ...Q3, ...Q4, [70, 400], [70, 300]],
  };
  const pfad = (pts) => 'M' + pts.map(p => p.join(',')).join(' L');

  /** Schalterstellungen zum Zeitpunkt der Animation. */
  function schalter(c) {
    const ein = ((c.t / TPWM) % 1) < c.p.D / 100;
    switch (c.p.modus) {
      case 'vor': return [ein, false, false, true];
      case 'rueck': return [false, true, ein, false];
      case 'bremse': return [false, true, false, true];
      case 'quer': return [true, true, false, false];
      case 'hand': return [c.p.q1, c.p.q2, c.p.q3, c.p.q4];
      default: return [false, false, false, false];
    }
  }

  /** Pegel einer Brückenseite: Versorgung, Masse, Kurzschluss oder offen. */
  const pegel = (oben, unten) => (oben && unten ? 'kurz' : oben ? UB : unten ? 0 : null);

  BT.register({
    id: 'hbruecke', name: 'Motortreiber (H-Brücke)',
    kurz: 'Vier Schalter um einen Motor: Damit dreht er vorwärts, rückwärts, bremst – und mit PWM so schnell, wie man will.',
    suchwoerter: ['h-brücke', 'hbrücke', 'h-bridge', 'motortreiber', 'motorsteuerung', 'gleichstrommotor', 'l298n', 'drv8833', 'tb6612', 'pwm', 'drehrichtung', 'querstrom', 'shoot-through', 'totzeit', 'freilaufdiode', 'bremsen', 'vollbrücke'],
    symbol(svg) {
      BT.draht(svg, [[40, 14], [120, 14]]);
      BT.draht(svg, [[40, 86], [120, 86]]);
      for (const x of [40, 120]) {
        BT.draht(svg, [[x, 14], [x, 26]]); BT.el(svg, 'line', { x1: x, y1: 26, x2: x - 9, y2: 40, class: 'draht' });
        BT.draht(svg, [[x, 40], [x, 60]]); BT.el(svg, 'line', { x1: x, y1: 60, x2: x - 9, y2: 74, class: 'draht' });
        BT.draht(svg, [[x, 74], [x, 86]]);
      }
      BT.draht(svg, [[40, 50], [66, 50]]); BT.draht(svg, [[94, 50], [120, 50]]);
      BT.el(svg, 'circle', { cx: 80, cy: 50, r: 14, class: 'symbol' });
      BT.text(svg, 80, 55, 'M', 'klein-beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Eine <b>H-Brücke</b> (auch <i>Vollbrücke</i>) besteht aus vier elektronischen Schaltern, die so um einen Gleichstrommotor angeordnet sind, dass die Zeichnung wie der Buchstabe H aussieht: zwei senkrechte <b>Halbbrücken</b> mit je einem Schalter nach Plus (<i>High-Side</i>) und einem nach Masse (<i>Low-Side</i>), dazwischen als Querbalken der Motor.</p>
        <p>Als Schalter dienen heute fast immer <a href="#mosfet">MOSFETs</a>, in älteren Chips wie dem L298N noch <a href="#transistor">Bipolartransistoren</a>. Jeder Schalter hat eine <b>Freilaufdiode</b> parallel – bei MOSFETs ist das die ohnehin vorhandene Bodydiode, oft unterstützt durch schnelle <a href="#schottky">Schottky-Dioden</a>. Sie fangen den Strom der Motorwicklung auf, wenn ein Schalter öffnet.</p>
        <p>Ein <b>Motortreiber-IC</b> enthält eine oder zwei solche Brücken, dazu Gate-Treiber, eine Logik mit zwei Eingängen pro Motor (IN1/IN2 oder PWM/DIR), Schutz gegen Übertemperatur, Überstrom und Unterspannung – und vor allem eine eingebaute <b>Totzeit</b>, die verhindert, dass beide Schalter einer Halbbrücke gleichzeitig leiten.</p>`,
      funktion: `
        <p>Je nachdem, welche zwei Schalter geschlossen sind, ergeben sich vier sinnvolle Zustände:</p>
        <table>
          <tr><th>Zustand</th><th>leitende Schalter</th><th>Wirkung</th></tr>
          <tr><td>Vorwärts</td><td>Q1 oben links + Q4 unten rechts</td><td>Strom von A nach B, Motor dreht rechts herum</td></tr>
          <tr><td>Rückwärts</td><td>Q3 oben rechts + Q2 unten links</td><td>Strom von B nach A, Motor dreht links herum</td></tr>
          <tr><td>Bremsen</td><td>Q2 + Q4 (beide unten)</td><td>Motor kurzgeschlossen, er bremst als Generator sich selbst</td></tr>
          <tr><td>Leerlauf</td><td>keiner</td><td>Motor abgetrennt, er läuft langsam aus</td></tr>
        </table>
        <p>Die <b>Drehzahl</b> stellt man über <b>Pulsweitenmodulation</b> (PWM) ein: Einer der beiden Schalter wird mit 20 kHz oder mehr ein- und ausgeschaltet. Der Motor sieht wegen seiner Trägheit und der Induktivität seiner Wicklung nur den Mittelwert, also D · U<sub>B</sub>. In den Aus-Pausen treibt die Wicklung ihren Strom weiter – über die <b>Freilaufdiode</b> des gegenüberliegenden Schalters. Ohne diesen Weg entstünde beim Öffnen eine Spannungsspitze von hunderten Volt, die die Transistoren zerstört.</p>
        <p class="merke"><b>Niemals</b> dürfen beide Schalter einer Seite gleichzeitig leiten. Dann liegt die Versorgung direkt über zwei MOSFETs an Masse – ein Kurzschluss, der <b>Querstrom</b> (englisch <i>shoot-through</i>). Bei 12 V und je 20 mΩ fließen weit über 100 A; die Transistoren brennen in Mikrosekunden durch. Deshalb schaltet ein Treiber beim Umschalten erst den einen Transistor aus, wartet eine <b>Totzeit</b> von einigen hundert Nanosekunden und schaltet dann erst den anderen ein.</p>
        <p>Ein drehender Motor ist zugleich ein <b>Generator</b>: Er erzeugt eine Gegenspannung E, die mit der Drehzahl wächst. Beim Anlaufen ist E null und der Strom nur durch den kleinen Wicklungswiderstand begrenzt – der Anlaufstrom ist deshalb ein Vielfaches des Betriebsstroms. Beim Bremsen treibt E selbst einen Strom durch die kurzgeschlossene Wicklung, der den Motor abbremst.</p>`,
      formeln: `
        <span class="formel">U<sub>Motor</sub> = D · U<sub>B</sub> &nbsp;&nbsp; (Mittelwert bei PWM)</span>
        <span class="formel">I = (U<sub>Motor</sub> − E) / R<sub>A</sub> &nbsp;&nbsp; E = k · ω &nbsp;&nbsp; (E Gegenspannung, R<sub>A</sub> Wicklungswiderstand)</span>
        <span class="formel">I<sub>Anlauf</sub> = U<sub>B</sub> / R<sub>A</sub> &nbsp;&nbsp; (E = 0 beim Stillstand)</span>
        <span class="formel">I<sub>Quer</sub> = U<sub>B</sub> / (2 · R<sub>DS,on</sub> + R<sub>Quelle</sub>)</span>
        <span class="formel">P<sub>Verlust</sub> ≈ I² · 2 · R<sub>DS,on</sub> &nbsp;&nbsp; bzw. ≈ I · 2 · U<sub>CE,sat</sub> bei bipolaren Brücken</span>
        <table>
          <tr><th>Kennwert</th><th>L298N</th><th>DRV8833</th><th>TB6612FNG</th></tr>
          <tr><td>Brücken</td><td>2</td><td>2</td><td>2</td></tr>
          <tr><td>Motorspannung</td><td>bis 46 V</td><td>2,7 … 10,8 V</td><td>bis 15 V</td></tr>
          <tr><td>Strom je Brücke</td><td>2 A (3 A Spitze)</td><td>1,5 A eff. (2 A Spitze)</td><td>1,2 A (3,2 A Spitze)</td></tr>
          <tr><td>Schalter</td><td>Bipolar, zusammen ≈ 2 … 4 V Verlust</td><td>MOSFET, ≈ 360 mΩ oben + unten</td><td>MOSFET, ≈ 0,5 Ω oben + unten</td></tr>
          <tr><td>PWM bis</td><td>≈ 25 … 40 kHz</td><td>50 kHz</td><td>100 kHz</td></tr>
          <tr><td>Freilaufdioden</td><td>extern nötig</td><td colspan="2">eingebaut (Bodydioden)</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: 12 V, MOSFETs mit 20 mΩ, Motor mit 2 Ω Wicklungswiderstand und etwa 5500 U/min Leerlaufdrehzahl. Die PWM-Periode (50 µs bei 20 kHz) läuft in Zeitlupe; der Motor reagiert in Echtzeit auf den Mittelwert.</p>`,
      anwendungen: `
        <ul>
          <li><b>Roboter und Modellfahrzeuge</b>: zwei Motoren, Lenkung über unterschiedliche Drehzahlen – das Standardprojekt mit L298N oder TB6612</li>
          <li><b>Elektrische Fensterheber, Spiegel und Sitze</b> im Auto, die in beide Richtungen fahren müssen</li>
          <li><b>Schrittmotoren</b>: Eine bipolare Wicklung braucht je eine H-Brücke; Drucker und 3D-Drucker steuern so ihre Achsen</li>
          <li><b>Stellantriebe</b> für Ventile, Klappen und Rollläden</li>
          <li><b>Wechselrichter</b>: Mit schneller PWM erzeugt eine H-Brücke aus Gleichspannung eine sinusförmige Wechselspannung</li>
          <li><b>Peltier-Elemente</b>, die je nach Stromrichtung kühlen oder heizen</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#mosfet">MOSFET</a>:</b> Je kleiner R<sub>DS,on</sub>, desto kühler die Brücke. Die oberen N-Kanal-MOSFETs brauchen eine Gate-Spannung über U<sub>B</sub> (Ladungspumpe oder Bootstrap); einfacher, aber verlustreicher sind <a href="#pmosfet">P-Kanal-MOSFETs</a> oben.</li>
          <li><b>Mit <a href="#diode">Diode</a> bzw. <a href="#schottky">Schottky-Diode</a>:</b> Die Freilaufdioden müssen schnell sein und den vollen Motorstrom vertragen – beim L298N gehören vier externe Dioden zur Pflichtbeschaltung.</li>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> Er liefert PWM und Richtung. Die Logik des Treibers muss so gewählt sein, dass beim Start (Ausgänge noch offen) nichts Gefährliches passiert – Pull-down-Widerstände an den Eingängen.</li>
          <li><b>Mit <a href="#elko">Elko</a>:</b> Ein großer Kondensator direkt an der Brücke fängt die Stromspitzen ab und nimmt die Energie auf, die der bremsende Motor zurückspeist.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a> am Motor:</b> 100 nF direkt an den Motorklemmen dämpfen die Funkstörungen der Bürsten.</li>
          <li><b>Mit <a href="#sicherung">Sicherung</a>:</b> schützt die Versorgung, falls trotz allem ein Querstrom oder ein blockierter Motor auftritt.</li>
          <li><b>Mit <a href="#relais">Relais</a>:</b> Zwei Wechsler-Relais bilden eine mechanische H-Brücke – ohne PWM, aber ohne Querstromgefahr, wenn richtig verdrahtet.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Vier Schalter, zwei Richtungen – und eine Gefahr',
      beschreibung: 'Wähle die Betriebsart und stelle mit PWM die Drehzahl ein. Orange zeigt den Strompfad in der Einschaltphase, violett den Freilauf über die Dioden, blau den Bremsstrom und rot den Kurzschluss. Die PWM läuft in Zeitlupe (eine Periode von 50 µs dauert 0,5 s), der Motor reagiert in Echtzeit auf den Mittelwert. Unter „von Hand“ schaltest du mit Q1 bis Q4 jeden MOSFET einzeln – und sehen, was passiert, wenn beide einer Seite leiten.',
      viewBox: '0 0 800 540',
      regler: [
        { id: 'modus', label: 'Betriebsart', typ: 'auswahl', wert: 'vor',
          optionen: [['vor', 'vorwärts (Q1 + Q4)'], ['rueck', 'rückwärts (Q3 + Q2)'], ['bremse', 'bremsen (Q2 + Q4)'], ['leer', 'Leerlauf (alle aus)'],
            ['quer', 'Fehler: Q1 + Q2'], ['hand', 'von Hand']] },
        { id: 'D', label: 'PWM-Tastverhältnis', min: 0, max: 100, schritt: 1, wert: 70, format: (v) => Math.round(v) + ' %' },
        { id: 'q1', label: 'Q1 (oben links)', typ: 'schalter', wert: true, an: 'leitet', aus: 'sperrt', aktivWenn: (p) => p.modus === 'hand' },
        { id: 'q2', label: 'Q2 (unten links)', typ: 'schalter', wert: false, an: 'leitet', aus: 'sperrt', aktivWenn: (p) => p.modus === 'hand' },
        { id: 'q3', label: 'Q3 (oben rechts)', typ: 'schalter', wert: false, an: 'leitet', aus: 'sperrt', aktivWenn: (p) => p.modus === 'hand' },
        { id: 'q4', label: 'Q4 (unten rechts)', typ: 'schalter', wert: true, an: 'leitet', aus: 'sperrt', aktivWenn: (p) => p.modus === 'hand' },
      ],
      setup(c) {
        const s = c.svg;
        c.w = 0; c.winkel = 0; c.I = 0; c.uMittel = 0; c.flussCache = {};
        // Hervorhebung der Strompfade (unter den Leitungen)
        c.pfadG = BT.el(s, 'g', { class: 'deko' });
        c.overlay = [0, 1].map(() => BT.el(c.pfadG, 'polyline', { fill: 'none', style: 'stroke-width:11;stroke-linejoin:round;stroke-linecap:round;opacity:0' }));
        // Versorgung
        BT.zweipol(s, 'bat', 70, 160, 70, 300, { halb: 22, hilfeText: BT.T('Versorgung 12 V, oben der Pluspol. Sie muss den Motorstrom liefern – und im Fehlerfall den Querstrom.', 'Supply 12 V, positive terminal on top. It has to deliver the motor current – and, in a fault, the shoot-through current.') });
        BT.text(s, 48, 235, '12 V', 'beschr', 'end');
        BT.draht(s, [[70, 160], [70, 30], [620, 30]]);
        BT.draht(s, [[70, 300], [70, 400], [620, 400]]);
        for (const x of [230, 280, 570]) { BT.knoten(s, x, 30); BT.knoten(s, x, 400); }
        // Vier MOSFETs mit Freilaufdioden
        const fetHilfe = (n, seite) => () => {
          const an = c.q ? c.q[n - 1] : false;
          return BT.T(`Gerade ${an ? 'leitend' : 'gesperrt'}. Q${n} verbindet Punkt ${seite} mit ${n % 2 ? 'Plus' : 'Masse'}. Die Diode daneben ist seine Freilaufdiode. Leitet er zugleich mit Q${n % 2 ? n + 1 : n - 1}, ist die Versorgung kurzgeschlossen.`,
            `Currently ${an ? 'conducting' : 'off'}. Q${n} connects point ${seite} to ${n % 2 ? 'plus' : 'ground'}. The diode next to it is its freewheeling diode. If it conducts together with Q${n % 2 ? n + 1 : n - 1}, the supply is short-circuited.`);
        };
        c.fets = [
          BT.fet(s, 200, 84, 'mosfet-n', { titel: BT.T('MOSFET Q1 (oben links)', 'MOSFET Q1 (top left)'), hilfeText: fetHilfe(1, 'A') }),
          BT.fet(s, 200, 346, 'mosfet-n', { titel: BT.T('MOSFET Q2 (unten links)', 'MOSFET Q2 (bottom left)'), hilfeText: fetHilfe(2, 'A') }),
          BT.fet(s, 540, 84, 'mosfet-n', { titel: BT.T('MOSFET Q3 (oben rechts)', 'MOSFET Q3 (top right)'), hilfeText: fetHilfe(3, 'B') }),
          BT.fet(s, 540, 346, 'mosfet-n', { titel: BT.T('MOSFET Q4 (unten rechts)', 'MOSFET Q4 (bottom right)'), hilfeText: fetHilfe(4, 'B') }),
        ];
        const dHilfe = (n) => () => BT.T(`Freilaufdiode zu Q${n}: Sperrt im Normalbetrieb. Öffnet ein Schalter, während Strom durch die Motorwicklung fließt, übernimmt sie diesen Strom – ${c.diode === n ? 'genau das passiert gerade' : 'gerade leitet sie nicht'}.`,
          `Freewheeling diode of Q${n}: blocks in normal operation. When a switch opens while current flows through the motor winding, it takes over this current – ${c.diode === n ? 'which is exactly what is happening now' : 'right now it is not conducting'}.`);
        for (const [x, n] of [[230, 1], [570, 3]]) {
          BT.draht(s, [[x, 30], [x, 50]]);
          BT.draht(s, [[x, 118], [x + 50, 118]]);
          BT.zweipol(s, 'D', x + 50, 118, x + 50, 30, { halb: 18, hilfe: [BT.T(`Freilaufdiode D${n}`, `Freewheeling diode D${n}`), ''], hilfeText: dHilfe(n) });
          BT.draht(s, [[x, 118], [x, 312]]);
          BT.knoten(s, x, 118);
          BT.draht(s, [[x, 312], [x + 50, 312]]);
          BT.knoten(s, x, 312);
          BT.zweipol(s, 'D', x + 50, 400, x + 50, 312, { halb: 18, hilfe: [BT.T(`Freilaufdiode D${n + 1}`, `Freewheeling diode D${n + 1}`), ''], hilfeText: dHilfe(n + 1) });
          BT.draht(s, [[x, 380], [x, 400]]);
          BT.knoten(s, x, 215);
        }
        BT.text(s, 242, 207, 'A', 'beschr', 'start');
        BT.text(s, 558, 207, 'B', 'beschr', 'end');
        // Gate-Zustände
        c.gateTexte = [[146, 84], [146, 346], [486, 84], [486, 346]].map(([x, y], i) => {
          BT.text(s, x, y + 5, 'Q' + (i + 1), 'beschr', 'end');
          return BT.text(s, x, y + 22, '', 'klein-beschr', 'end');
        });
        // Motor
        BT.draht(s, [[230, 215], [364, 215]]);
        BT.draht(s, [[436, 215], [570, 215]]);
        c.motor = BT.el(s, 'circle', { cx: 400, cy: 215, r: 36, class: 'symbol' });
        BT.text(s, 400, 223, 'M', 'gross-beschr');
        c.rotor = BT.el(s, 'circle', { cx: 400, cy: 191, r: 5, class: 'deko', style: 'fill:var(--akzent2)' });
        BT.hilfe(BT.treffer(s, 360, 175, 80, 80), BT.T('Gleichstrommotor', 'DC motor'),
          () => BT.T(`Dreht mit ${Math.round(Math.abs(c.drehzahl || 0))} U/min ${c.w > 1 ? 'vorwärts' : c.w < -1 ? 'rückwärts' : ''}. Als Generator erzeugt er die Gegenspannung E = ${BT.fmt(KM * c.w, 'V')}; der Strom ist (U_Motor − E) / 2 Ω = ${BT.fmt(c.I, 'A')}.`,
            `Turns at ${Math.round(Math.abs(c.drehzahl || 0))} rpm ${c.w > 1 ? 'forwards' : c.w < -1 ? 'backwards' : ''}. As a generator it produces the back-EMF E = ${BT.fmt(KM * c.w, 'V')}; the current is (U_motor − E) / 2 Ω = ${BT.fmt(c.I, 'A')}.`));
        c.drehText = BT.text(s, 400, 282, '', 'beschr');
        c.gefahr = BT.text(s, 400, 150, '', 'gross-beschr');
        c.gefahr.style.fill = ROT;
        c.gefahr2 = BT.text(s, 400, 168, '', 'klein-beschr');
        c.zustandText = BT.text(s, 400, 430, '', 'beschr');
        // Elektronenfluss
        c.flussG = BT.el(s, 'g');
        // Zeitdiagramm
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 462, b: 680, h: 56, spanne: 2, ymin: -15, ymax: 15, ymaxText: '+15 V', yminText: '−15 V',
          titel: BT.T('Spannung am Motor (U_AB)', 'Voltage at the motor (U_AB)'),
          kurven: [{ klasse: 'kurve1', name: BT.T('Augenblickswert', 'instantaneous') }, { klasse: 'kurve2', name: BT.T('Mittelwert', 'average') }],
          hilfe: BT.T('Spannung zwischen A und B. Bei PWM springt sie zwischen 12 V und fast 0 V; der Motor reagiert nur auf den Mittelwert. Im Leerlauf zeigt sie die Gegenspannung des drehenden Motors.',
            'Voltage between A and B. With PWM it jumps between 12 V and almost 0 V; the motor only responds to the average. When coasting it shows the back-EMF of the spinning motor.') });
      },
      update(c, dt) {
        const q = c.q = schalter(c);
        const links = pegel(q[0], q[1]), rechts = pegel(q[2], q[3]);
        const quer = links === 'kurz' || rechts === 'kurz';
        const E = KM * c.w, D = c.p.D / 100, m = c.p.modus;
        // Mittlerer Motorstrom (die echte PWM ist viel schneller als der Motor)
        let I;
        if (m === 'vor') I = Math.max(0, (D * UB - E) / RA);
        else if (m === 'rueck') I = Math.min(0, (-D * UB - E) / RA);
        else if (m === 'bremse') I = -E / (RA + 2 * RDS);
        else if (m === 'hand' && typeof links === 'number' && typeof rechts === 'number') I = (links - rechts - E) / (RA + 2 * RDS);
        else I = 0;
        c.I = I;
        // Motor: Drehmoment aus dem Strom, Reibung bremst
        const n = 6, h = dt / n;
        for (let k = 0; k < n; k++) c.w += (KM * I - B * c.w) / J * h;
        if (Math.abs(c.w) < 1e-3) c.w = 0;
        c.drehzahl = c.w * 60 / (2 * Math.PI);
        // Augenblicklicher Strompfad und Spannung am Motor
        let wege = [], u = E, iPfad = I;
        c.diode = 0;
        if (quer) {
          if (links === 'kurz') wege.push('querLinks');
          if (rechts === 'kurz') wege.push('querRechts');
          iPfad = UB / (2 * RDS + RQ);
        } else if (m === 'vor') {
          if (q[0]) { wege = ['vorEin']; u = UB; } else if (I > 1e-3) { wege = ['vorFrei']; u = -UF; c.diode = 2; }
        } else if (m === 'rueck') {
          iPfad = -I;                                   // Pfade der Rückwärtsrichtung laufen von B nach A
          if (q[2]) { wege = ['rueckEin']; u = -UB; } else if (I < -1e-3) { wege = ['rueckFrei']; u = UF; c.diode = 4; }
        } else if (m === 'bremse' || (m === 'hand' && links === 0 && rechts === 0)) {
          wege = ['bremseUnten']; u = I * 2 * RDS;
        } else if (m === 'hand' && links === UB && rechts === UB) {
          wege = ['bremseOben']; u = I * 2 * RDS;
        } else if (m === 'hand' && typeof links === 'number' && typeof rechts === 'number') {
          u = links - rechts;
          if (links > rechts) wege = ['vorEin']; else { wege = ['rueckEin']; iPfad = -I; }
        }
        c.u = u;
        c.uMittel += (u - c.uMittel) * Math.min(1, dt / 0.8);
        c.graph.add(c.t, [u, c.uMittel]);
        // Hervorhebung und Elektronen
        const farbe = (w) => (w.startsWith('quer') ? ROT : w.endsWith('Frei') ? '#8b5cf6' : w.startsWith('bremse') ? '#0ea5e9' : '#f59e0b');
        c.overlay.forEach((o, i) => {
          const w = wege[i];
          if (!w) { o.style.opacity = 0; return; }
          if (o._w !== w) { o.setAttribute('points', PFADE[w].map(p => p.join(',')).join(' ')); o._w = w; }
          o.style.stroke = farbe(w);
          o.style.opacity = w.startsWith('quer') ? (0.45 + 0.35 * Math.sin(c.t * 12)).toFixed(2) : 0.42;
        });
        for (const [name, f] of Object.entries(c.flussCache)) f.g.style.display = wege.includes(name) ? '' : 'none';
        for (const w of wege) {
          if (!c.flussCache[w]) c.flussCache[w] = new BT.Fluss(c.flussG, pfad(rueck(PFADE[w])), w.startsWith('quer') ? 30 : 34);
          const f = c.flussCache[w];
          f.setV(Math.abs(iPfad) < 1e-3 ? 0 : Math.sign(iPfad) * Math.abs(BT.vAusStrom(iPfad, 0.05)));
          f.step(dt);
        }
        // Motor dreht sich (Anzeige stark verlangsamt)
        c.winkel += c.drehzahl / 6000 * 1.5 * 2 * Math.PI * dt;
        c.rotor.setAttribute('cx', (400 + 24 * Math.sin(c.winkel)).toFixed(1));
        c.rotor.setAttribute('cy', (215 - 24 * Math.cos(c.winkel)).toFixed(1));
        // Schalter und Warnung
        q.forEach((an, i) => {
          BT.setText(c.gateTexte[i], an ? BT.T('leitet', 'on') : BT.T('sperrt', 'off'));
          c.gateTexte[i].style.fill = an ? GRUEN : '';
          const kurz = (i < 2 && links === 'kurz') || (i >= 2 && rechts === 'kurz');
          c.fets[i].g.style.filter = kurz ? `drop-shadow(0 0 6px ${ROT})` : '';
        });
        const iQuer = UB / (2 * RDS + RQ);
        BT.setText(c.gefahr, quer ? BT.T('⚠ KURZSCHLUSS: Querstrom!', '⚠ SHORT CIRCUIT: shoot-through!') : '');
        BT.setText(c.gefahr2, quer ? BT.T(`${BT.fmt(iQuer, 'A')} fließen – die MOSFETs brennen durch`, `${BT.fmt(iQuer, 'A')} flow – the MOSFETs burn out`) : '');
        c.motor.style.fill = quer ? 'rgba(239,68,68,.15)' : '';
        BT.setText(c.drehText, Math.abs(c.drehzahl) < 5 ? BT.T('Motor steht', 'motor stopped')
          : BT.T(`${c.w > 0 ? 'vorwärts' : 'rückwärts'} · ${Math.round(Math.abs(c.drehzahl))} U/min`, `${c.w > 0 ? 'forwards' : 'backwards'} · ${Math.round(Math.abs(c.drehzahl))} rpm`));
        const zustand = quer ? BT.T('Querstrom – Versorgung kurzgeschlossen', 'Shoot-through – supply short-circuited')
          : wege[0] === 'vorEin' ? BT.T('Einschaltphase: Strom von Plus über Q1, Motor und Q4 nach Masse', 'On-phase: current from plus through Q1, motor and Q4 to ground')
            : wege[0] === 'rueckEin' ? BT.T('Einschaltphase: Strom von Plus über Q3, Motor und Q2 nach Masse', 'On-phase: current from plus through Q3, motor and Q2 to ground')
              : wege[0] === 'vorFrei' ? BT.T('PWM-Pause: Die Wicklung treibt den Strom über Q4 und die Diode D2 weiter', 'PWM pause: the winding keeps the current flowing through Q4 and diode D2')
                : wege[0] === 'rueckFrei' ? BT.T('PWM-Pause: Die Wicklung treibt den Strom über Q2 und die Diode D4 weiter', 'PWM pause: the winding keeps the current flowing through Q2 and diode D4')
                  : wege[0] && wege[0].startsWith('bremse') ? BT.T('Bremsen: Der Motor ist kurzgeschlossen und bremst sich als Generator selbst', 'Braking: the motor is short-circuited and brakes itself as a generator')
                    : BT.T('Kein Strompfad: Der Motor läuft frei aus', 'No current path: the motor coasts freely');
        BT.setText(c.zustandText, zustand);
        c.zustandText.style.fill = quer ? ROT : '';
        const pVerlust = quer ? iQuer * iQuer * 2 * RDS : I * I * 2 * RDS;
        c.anzeige(BT.T('Zustand', 'State'), quer ? BT.T('Kurzschluss!', 'short circuit!') : m === 'hand' ? BT.T('von Hand', 'manual')
          : { vor: BT.T('vorwärts', 'forwards'), rueck: BT.T('rückwärts', 'backwards'), bremse: BT.T('bremsen', 'braking'), leer: BT.T('Leerlauf', 'coasting') }[m] || '–', quer);
        c.anzeige(BT.T('Mittlere Spannung am Motor', 'Average voltage at the motor'), BT.fmt(m === 'vor' ? D * UB : m === 'rueck' ? -D * UB : c.uMittel, 'V'));
        c.anzeige(BT.T('Motorstrom', 'Motor current'), BT.fmt(I, 'A'), Math.abs(I) > 3);
        c.anzeige(BT.T('Gegenspannung E', 'Back-EMF E'), BT.fmt(E, 'V'));
        c.anzeige(BT.T('Drehzahl', 'Speed'), BT.T(Math.round(c.drehzahl) + ' U/min', Math.round(c.drehzahl) + ' rpm'));
        c.anzeige(BT.T('Querstrom', 'Shoot-through current'), quer ? BT.fmt(iQuer, 'A') : '0 A', quer);
        c.anzeige(BT.T('Verluste in den MOSFETs', 'Losses in the MOSFETs'), BT.fmt(pVerlust, 'W'), quer);
      },
    }],
  });
})();
