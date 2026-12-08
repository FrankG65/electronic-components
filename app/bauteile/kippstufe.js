/* Schaltung: Astabile Kippstufe (Multivibrator, Wechselblinker) */
(() => {
  const UCESAT = 0.1, UBEON = 0.7;          // gesättigter Transistor: Kollektor- und Basisspannung
  const RV = 470;                           // Vorwiderstand der LEDs
  const ULED = 1.7, RLED = 15;              // rote LED: Schwellspannung und Bahnwiderstand (vereinfacht)
  const UEBO = 6;                           // BC547: höchste zulässige Emitter-Basis-Sperrspannung laut Datenblatt
  const ROT = [239, 68, 68];

  /** LED-Strom bei Kollektorspannung uc. */
  const ledStrom = (ub, uc) => Math.max(0, ub - uc - ULED) / (RV + RLED);

  /** Die Schaltung zeichnen – für die Animation (mit Beschriftung und Maus-Hilfe) und verkleinert für das Kachelsymbol.
   *  Die Koppelzweige kreuzen die Basisleitungen; dort springen sie mit einer Leitungsbrücke darüber. */
  function zeichne(s, c) {
    const h = (titel, text) => ({ hilfe: [titel, ''], hilfeText: text });
    const aus = {};
    // Versorgung
    BT.zweipol(s, 'bat', 70, 140, 70, 240, h(BT.T('Batterie', 'Battery'),
      () => BT.T(`Betriebsspannung U_B = ${BT.fmt(c.p.UB, 'V')}. Langer Strich = Pluspol.`, `Supply voltage U_B = ${BT.fmt(c.p.UB, 'V')}. Long bar = positive terminal.`)));
    BT.draht(s, [[70, 140], [70, 50], [620, 50]]);
    BT.draht(s, [[70, 240], [70, 320], [620, 320], [620, 280]]);
    for (const x of [180, 300, 500]) BT.knoten(s, x, 50);
    BT.knoten(s, 180, 320); BT.knoten(s, 400, 320);
    BT.masseSym(s, 400, 320);
    // Kollektorlasten: Vorwiderstand und LED
    for (const [x, n] of [[180, 1], [620, 2]]) {
      BT.zweipol(s, 'R', x, 50, x, 100, Object.assign({ halb: 16 }, h(BT.T(`Vorwiderstand R_V${n}`, `Series resistor R_V${n}`),
        BT.T(`470 Ω. Begrenzt den LED-Strom, wenn T${n} durchschaltet.`, `470 Ω. Limits the LED current when T${n} turns on.`))));
      aus['led' + n] = BT.zweipol(s, 'LED', x, 100, x, 150, Object.assign({ halb: 18 }, h(`LED${n}`,
        () => BT.T(`Rote LED als Kollektorlast von T${n}. Strom gerade ${BT.fmt(c['iLed' + n], 'A')} – sie leuchtet, solange T${n} leitet.`,
          `Red LED as the collector load of T${n}. Current right now ${BT.fmt(c['iLed' + n], 'A')} – it lights while T${n} conducts.`))));
      aus['led' + n].sym.querySelector('path').style.fill = '#ef4444';
      BT.draht(s, [[x, 150], [x, 220]]);
    }
    BT.knoten(s, 180, 160); BT.knoten(s, 620, 200);
    BT.draht(s, [[180, 280], [180, 320]]);
    // Transistoren: T1 gespiegelt, damit beide Basen zur Mitte zeigen
    const g1 = BT.el(s, 'g', { transform: 'matrix(-1,0,0,1,428,0)' });
    const t1 = BT.npn(g1, 214, 250, 30, { titel: 'T_1 (BC547)', hilfeText: () => c.hilfeT(1) });
    const t2 = BT.npn(s, 586, 250, 30, { titel: 'T_2 (BC547)', hilfeText: () => c.hilfeT(2) });
    aus.k1 = t1.g.querySelector('circle'); aus.k2 = t2.g.querySelector('circle');
    // Basiswiderstände
    BT.zweipol(s, 'R', 300, 50, 300, 130, Object.assign({ halb: 22 }, h('R_B1',
      () => BT.T(`R_B1 = ${BT.fmt(c.p.RB1, 'Ω')}. Lädt C_2 um und bestimmt damit, wie lange T_1 gesperrt bleibt – also die Leuchtdauer von LED2.`,
        `R_B1 = ${BT.fmt(c.p.RB1, 'Ω')}. Recharges C_2 and so sets how long T_1 stays off – that is, how long LED2 is lit.`))));
    BT.draht(s, [[300, 130], [300, 250], [214, 250]]);
    BT.zweipol(s, 'R', 500, 50, 500, 130, Object.assign({ halb: 22 }, h('R_B2',
      () => BT.T(`R_B2 = ${BT.fmt(c.p.RB2, 'Ω')}. Lädt C_1 um und bestimmt damit, wie lange T_2 gesperrt bleibt – also die Leuchtdauer von LED1.`,
        `R_B2 = ${BT.fmt(c.p.RB2, 'Ω')}. Recharges C_1 and so sets how long T_2 stays off – that is, how long LED1 is lit.`))));
    BT.draht(s, [[500, 130], [500, 250], [586, 250]]);
    BT.knoten(s, 300, 200); BT.knoten(s, 500, 160);
    // Kreuzkopplung: C_1 vom Kollektor T_1 zur Basis T_2, C_2 vom Kollektor T_2 zur Basis T_1
    BT.leitungsbruecke(s, [180, 160], [330, 160], [300]);
    BT.zweipol(s, 'Cel', 330, 160, 410, 160, Object.assign({ halb: 12 }, h('C_1',
      () => BT.T(`Koppelkondensator C_1 = ${BT.fmt(c.C, 'F')} vom Kollektor T_1 zur Basis T_2. Gerade geladen auf ${BT.fmt(c.uc1 - c.ub2, 'V')}. Schaltet T_1 durch, reißt er die Basis von T_2 ins Negative.`,
        `Coupling capacitor C_1 = ${BT.fmt(c.C, 'F')} from the collector of T_1 to the base of T_2. Currently charged to ${BT.fmt(c.uc1 - c.ub2, 'V')}. When T_1 turns on, it pulls the base of T_2 negative.`))));
    BT.draht(s, [[410, 160], [500, 160]]);
    BT.leitungsbruecke(s, [620, 200], [470, 200], [500]);
    BT.zweipol(s, 'Cel', 470, 200, 390, 200, Object.assign({ halb: 12 }, h('C_2',
      () => BT.T(`Koppelkondensator C_2 = ${BT.fmt(c.C, 'F')} vom Kollektor T_2 zur Basis T_1. Gerade geladen auf ${BT.fmt(c.uc2 - c.ub1, 'V')}.`,
        `Coupling capacitor C_2 = ${BT.fmt(c.C, 'F')} from the collector of T_2 to the base of T_1. Currently charged to ${BT.fmt(c.uc2 - c.ub1, 'V')}.`))));
    BT.draht(s, [[390, 200], [300, 200]]);
    return aus;
  }

  BT.register({
    id: 'kippstufe', name: 'Astabile Kippstufe (Multivibrator)',
    kurz: 'Zwei Transistoren schalten sich über zwei Kondensatoren gegenseitig ab – ein Wechselblinker ohne IC.',
    suchwoerter: ['kippstufe', 'astabil', 'multivibrator', 'wechselblinker', 'blinker', 'flipflop', 'oszillator', 'rechteckgenerator', 'kreuzkopplung', 'taktgeber', 'bc547', 'blinkschaltung'],
    symbol(svg) {
      // Mini-Schaltung: LEDs als Kollektorlast, Basiswiderstände, kreuzgekoppelte Kondensatoren mit Leitungsbrücken
      const g = BT.el(svg, 'g', { transform: 'translate(0,1) scale(0.4)' });
      BT.draht(g, [[60, 20], [340, 20]]);
      BT.draht(g, [[60, 210], [60, 235], [340, 235], [340, 210]]);
      for (const x of [60, 340]) {
        BT.zweipol(g, 'LED', x, 20, x, 80, { halb: 16, hilfe: false });
        BT.draht(g, [[x, 80], [x, 150]]);
      }
      const g1 = BT.el(g, 'g', { transform: 'matrix(-1,0,0,1,188,0)' });
      BT.npn(g1, 94, 180, 30); BT.npn(g, 306, 180, 30);
      BT.zweipol(g, 'R', 150, 20, 150, 70, { halb: 14, hilfe: false });
      BT.draht(g, [[150, 70], [150, 180], [94, 180]]);
      BT.zweipol(g, 'R', 250, 20, 250, 70, { halb: 14, hilfe: false });
      BT.draht(g, [[250, 70], [250, 180], [306, 180]]);
      BT.leitungsbruecke(g, [60, 95], [165, 95], [150]);
      BT.zweipol(g, 'C', 165, 95, 195, 95, { halb: 8, hilfe: false });
      BT.draht(g, [[195, 95], [250, 95]]);
      BT.leitungsbruecke(g, [340, 125], [235, 125], [250]);
      BT.zweipol(g, 'C', 235, 125, 205, 125, { halb: 8, hilfe: false });
      BT.draht(g, [[205, 125], [150, 125]]);
      for (const [x, y] of [[60, 95], [340, 125], [150, 125], [250, 95], [150, 20], [250, 20]]) BT.knoten(g, x, y);
      // Linienstärke wie bei den anderen Kachelsymbolen; dicke Teile (Platten, Basisbalken) etwas schmaler als im großen Bild
      g.querySelectorAll('line, polyline, path, rect, circle').forEach(e => {
        e.style.vectorEffect = 'non-scaling-stroke';
        if (e.classList.contains('dicker')) e.style.strokeWidth = '4.5'; else if (e.classList.contains('dick')) e.style.strokeWidth = '3';
      });
    },
    abschnitte: {
      aufbau: `
        <p>Die astabile Kippstufe, auch <b>astabiler Multivibrator</b> genannt, ist der klassische Rechteckgenerator aus Einzelteilen. Sie besteht aus zwei gleichen Hälften, die über Kreuz verbunden sind:</p>
        <ul>
          <li>zwei NPN-<a href="#transistor">Transistoren</a> T<sub>1</sub> und T<sub>2</sub> (etwa BC547), die als Schalter arbeiten,</li>
          <li>je eine <b>Kollektorlast</b> – hier eine <a href="#led">LED</a> mit 470-Ω-Vorwiderstand, sonst einfach ein <a href="#widerstand">Widerstand</a>,</li>
          <li>je einen <b>Basiswiderstand</b> R<sub>B1</sub>, R<sub>B2</sub> von der Betriebsspannung zur Basis,</li>
          <li>zwei <b>Koppelkondensatoren</b> C<sub>1</sub> und C<sub>2</sub> (<a href="#elko">Elkos</a>), jeweils vom Kollektor des einen zur Basis des anderen Transistors – die namensgebende <b>Kreuzkopplung</b>.</li>
        </ul>
        <p>Im Schaltplan kreuzen sich die beiden Koppelzweige mit den Basisleitungen. Dort sind sie <i>nicht</i> verbunden; die kleinen Bögen (Leitungsbrücken) zeigen das. „Astabil“ heißt: Die Schaltung hat keinen stabilen Zustand, sie kippt von selbst endlos hin und her. Ihre Verwandten sind die <b>monostabile</b> Kippstufe (ein stabiler Zustand, ein Impuls je Auslösung) und die <b>bistabile</b> Kippstufe, das <a href="#flipflop">Flipflop</a>.</p>`,
      funktion: `
        <p>Angenommen, <b>T<sub>1</sub> leitet</b> gerade. Sein Kollektor liegt fast auf Masse, LED1 leuchtet. Der Kondensator C<sub>1</sub> hängt mit seiner linken Seite an diesem Kollektor, mit der rechten an der Basis von T<sub>2</sub>. Kurz zuvor lag der Kollektor von T<sub>1</sub> noch nahe der Betriebsspannung – C<sub>1</sub> war auf diese Spannung geladen. Weil sich die Spannung an einem <a href="#kondensator">Kondensator</a> nicht sprunghaft ändern kann, springt die Basis von T<sub>2</sub> beim Durchschalten von T<sub>1</sub> um denselben Betrag nach unten: auf eine <b>negative Spannung</b>, ungefähr −U<sub>B</sub>. T<sub>2</sub> sperrt sicher.</p>
        <p>Nun lädt R<sub>B2</sub> den Kondensator um: Die Basisspannung von T<sub>2</sub> kriecht als e-Funktion von etwa −U<sub>B</sub> in Richtung +U<sub>B</sub>. Bei rund +0,7 V wird T<sub>2</sub> leitend. Sein Kollektor fällt auf Masse, LED2 geht an – und über C<sub>2</sub> wird jetzt die Basis von T<sub>1</sub> ins Negative gerissen. T<sub>1</sub> sperrt, das Spiel beginnt spiegelbildlich von vorn.</p>
        <p>Der sperrende Transistor lässt seinen Kollektor über LED und Vorwiderstand wieder ansteigen und lädt dabei seinen Koppelkondensator für den nächsten Umschaltvorgang nach. Das geht schnell (470 Ω · C), deshalb sind die Flanken an den Kollektoren fast senkrecht – nur die ansteigende Flanke ist etwas abgerundet, und die gerade erlöschende LED glimmt beim Nachladen kurz nach.</p>
        <p class="merke">Jede Hälfte bestimmt die Dauer der <i>anderen</i>: R<sub>B2</sub>·C<sub>1</sub> legt fest, wie lange T<sub>2</sub> sperrt (LED1 leuchtet), R<sub>B1</sub>·C<sub>2</sub>, wie lange T<sub>1</sub> sperrt. Die Basisspannung zeigt dabei die typische negative Spitze von fast −U<sub>B</sub> – mehr, als die Basis-Emitter-Strecke eines Transistors in Sperrrichtung aushalten muss.</p>
        <p>Mit LEDs als Last erreicht der Kollektor nicht die volle Betriebsspannung, sondern nur U<sub>B</sub> minus LED-Spannung. Die negative Spitze fällt entsprechend kleiner aus, und die Zeiten werden etwas kürzer als nach der Faustformel – besonders bei kleiner Betriebsspannung. Die Animation zeigt beide Werte.</p>`,
      formeln: `
        <span class="formel">t<sub>1</sub> ≈ 0,69 · R<sub>B2</sub> · C<sub>1</sub> &nbsp;&nbsp; (T<sub>2</sub> sperrt, LED1 leuchtet)</span>
        <span class="formel">t<sub>2</sub> ≈ 0,69 · R<sub>B1</sub> · C<sub>2</sub> &nbsp;&nbsp; (T<sub>1</sub> sperrt, LED2 leuchtet)</span>
        <span class="formel">T = t<sub>1</sub> + t<sub>2</sub> ≈ 0,69 · (R<sub>B1</sub> · C<sub>1</sub> + R<sub>B2</sub> · C<sub>2</sub>), &nbsp; f = 1 / T</span>
        <span class="formel">genauer: t = R<sub>B</sub> · C · ln((U<sub>B</sub> − U<sub>min</sub>) / (U<sub>B</sub> − 0,7 V)) &nbsp;&nbsp; (U<sub>min</sub>: negative Spitze der Basisspannung)</span>
        <span class="formel">sichere Sättigung: &nbsp; R<sub>B</sub> &lt; B · R<sub>C</sub> &nbsp;&nbsp; (B: Stromverstärkung, R<sub>C</sub>: Kollektorlast)</span>
        <p>Die 0,69 ist ln 2: Ohne LED springt die Basis auf etwa −U<sub>B</sub> und lädt in Richtung +U<sub>B</sub>; bis 0 V ist genau die Hälfte des Weges geschafft. Weil die Betriebsspannung im Zähler und Nenner steht, hängt die Frequenz kaum von ihr ab.</p>
        <table>
          <tr><th>Anwendung</th><th>R<sub>B</sub></th><th>C</th><th>Kollektorlast</th><th>Periode T</th></tr>
          <tr><td>Wechselblinker</td><td>47 kΩ</td><td>22 µF</td><td>LED + 470 Ω</td><td>≈ 1,4 s</td></tr>
          <tr><td>schneller Blinker</td><td>22 kΩ</td><td>10 µF</td><td>LED + 470 Ω</td><td>≈ 0,3 s</td></tr>
          <tr><td>Tongenerator (1 kHz)</td><td>33 kΩ</td><td>22 nF</td><td>1 kΩ</td><td>≈ 1 ms</td></tr>
          <tr><td>Taktgeber für Zähler</td><td>100 kΩ</td><td>1 µF</td><td>4,7 kΩ</td><td>≈ 0,14 s</td></tr>
        </table>
        <table>
          <tr><th>Kennwert BC547B</th><th>Wert</th><th>Bedeutung hier</th></tr>
          <tr><td>U<sub>EBO</sub></td><td>6 V</td><td>höchste Sperrspannung der Basis – die negative Spitze darf sie nicht übersteigen</td></tr>
          <tr><td>h<sub>FE</sub></td><td>200 … 450</td><td>Basisstrom von wenigen 10 µA reicht für 15 mA LED-Strom</td></tr>
          <tr><td>U<sub>CE,sat</sub></td><td>≈ 0,1 … 0,2 V</td><td>Kollektor des leitenden Transistors</td></tr>
        </table>
        <p class="klein">Richtwerte. Die Animation rechnet mit gesättigten Transistoren (U<sub>CE</sub> = 0,1 V, U<sub>BE</sub> = 0,7 V), einer roten LED mit 1,7 V Schwellspannung und C<sub>1</sub> = C<sub>2</sub> = C. Kurze Perioden laufen in Zeitlupe.</p>`,
      anwendungen: `
        <ul>
          <li><b>Wechselblinker</b> – das klassische Bastelprojekt, etwa für Modellbahn-Bahnübergänge</li>
          <li><b>Tongenerator</b> und Summer mit kleinem Kondensator (Kilohertz-Bereich)</li>
          <li><b>Taktgeber</b> für einfache Zähler und Lauflichter</li>
          <li><b>Rechteckquelle</b> für Spannungswandler und Ladungspumpen</li>
          <li><b>Lehrschaltung</b> für Kondensator-Umladung und Transistor als Schalter</li>
          <li>In Geräten heute meist durch den <a href="#ne555">NE555</a>, ein Logikgatter oder einen <a href="#mikrocontroller">Mikrocontroller</a> ersetzt</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#elko">Elkos</a>:</b> Plus an den Kollektor, Minus an die Basis – die Basisseite wird ja negativ. Ihre Toleranz von ±20 % macht die beiden Hälften selten genau gleich lang.</li>
          <li><b>Mit <a href="#led">LEDs</a>:</b> Sie verringern den Spannungshub am Kollektor um ihre Flussspannung; blaue und weiße LEDs brauchen deshalb mindestens 6 V Betriebsspannung.</li>
          <li><b>Mit dem <a href="#transistor">Transistor</a>:</b> Über 6 V Betriebsspannung kann die negative Spitze die zulässige Basis-Emitter-Sperrspannung U<sub>EBO</sub> überschreiten. Abhilfe: eine <a href="#diode">Diode</a> in Reihe zur Basis oder eine kleinere Spannung.</li>
          <li><b>Mit dem <a href="#ne555">NE555</a>:</b> Er erledigt dieselbe Aufgabe mit genauerer Frequenz und einstellbarem Tastverhältnis.</li>
          <li><b>Mit dem <a href="#flipflop">Flipflop</a>:</b> Ersetzt man die Koppelkondensatoren durch Widerstände, wird aus der astabilen eine bistabile Kippstufe – sie bleibt in jedem Zustand stehen.</li>
          <li><b>Mit dem <a href="#potentiometer">Potentiometer</a>:</b> in Reihe zu einem Basiswiderstand macht es die Blinkfrequenz einstellbar.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Wechselblinker: zwei Transistoren schalten sich gegenseitig',
      beschreibung: 'Die LEDs blinken im Wechsel. Unten die Spannungen an den Kollektoren und an den Basen: Beim Umschalten springt die Basis des gerade gesperrten Transistors weit ins Negative und lädt sich dann über R_B wieder auf. Kurze Perioden laufen in Zeitlupe.',
      viewBox: '0 0 800 510',
      regler: [
        { id: 'RB1', label: 'Basiswiderstand R_B1', min: 4700, max: 100000, schritt: 100, wert: 47000, einheit: 'Ω' },
        { id: 'RB2', label: 'Basiswiderstand R_B2', min: 4700, max: 100000, schritt: 100, wert: 47000, einheit: 'Ω' },
        { id: 'C', label: 'Koppelkondensatoren C_1 = C_2', typ: 'auswahl', wert: '22e-6',
          optionen: [['4.7e-6', '4,7 µF'], ['10e-6', '10 µF'], ['22e-6', '22 µF'], ['47e-6', '47 µF'], ['100e-6', '100 µF']] },
        { id: 'UB', label: 'Betriebsspannung U_B', min: 3, max: 9, schritt: 0.1, wert: 6, einheit: 'V' },
      ],
      setup(c) {
        const s = c.svg;
        c.C = parseFloat(c.p.C);
        c.ub1 = UBEON; c.uc1 = UCESAT; c.ub2 = 0; c.uc2 = UCESAT; c.iLed1 = 0; c.iLed2 = 0;
        c.hilfeT = (n) => {
          const an = n === 1 ? c.an1 : !c.an1, ub = n === 1 ? c.ub1 : c.ub2;
          return an ? BT.T(`T${n} leitet (gesättigt): U_CE ≈ 0,1 V, LED${n} leuchtet. U_BE = ${BT.fmt(ub, 'V')}.`,
            `T${n} conducts (saturated): U_CE ≈ 0.1 V, LED${n} is lit. U_BE = ${BT.fmt(ub, 'V')}.`)
            : BT.T(`T${n} sperrt: Seine Basis liegt bei ${BT.fmt(ub, 'V')} und steigt über R_B${n} auf +0,7 V – dann schaltet er durch.`,
              `T${n} is off: its base is at ${BT.fmt(ub, 'V')} and rises through R_B${n} towards +0.7 V – then it turns on.`);
        };
        c.teile = zeichne(s, c);
        BT.text(s, 96, 195, 'U_B', 'beschr', 'start');
        c.ubText = BT.text(s, 96, 217, '', 'klein-beschr', 'start');
        BT.text(s, 196, 80, 'R_V1', 'beschr', 'start'); BT.text(s, 196, 102, '470 Ω', 'klein-beschr', 'start');
        BT.text(s, 604, 80, 'R_V2', 'beschr', 'end'); BT.text(s, 604, 102, '470 Ω', 'klein-beschr', 'end');
        BT.text(s, 156, 131, 'LED1', 'beschr', 'end'); BT.text(s, 604, 131, 'LED2', 'beschr', 'end');
        BT.text(s, 284, 86, 'R_B1', 'beschr', 'end'); c.rb1Text = BT.text(s, 284, 108, '', 'klein-beschr', 'end');
        BT.text(s, 516, 86, 'R_B2', 'beschr', 'start'); c.rb2Text = BT.text(s, 516, 108, '', 'klein-beschr', 'start');
        BT.text(s, 370, 132, 'C_1', 'beschr'); BT.text(s, 430, 240, 'C_2', 'beschr');
        c.cText = BT.text(s, 400, 290, '', 'klein-beschr');
        BT.text(s, 150, 256, 'T_1', 'beschr', 'end'); BT.text(s, 650, 256, 'T_2', 'beschr', 'start');
        c.zustand = BT.text(s, 720, 140, '', 'beschr');
        c.zustand2 = BT.text(s, 720, 160, '', 'klein-beschr');
        c.lupeText = BT.text(s, 720, 230, '', 'klein-beschr');
        c.gCE = new BT.Zeitgraph(s, { x: 70, y: 380, b: 310, h: 100, spanne: 4, ymin: 0, ymax: 9.5, ymaxText: '9 V', yminText: '0',
          titel: BT.T('Kollektoren', 'Collectors'),
          kurven: [{ klasse: 'kurve1', name: 'U_CE1' }, { klasse: 'kurve2', name: 'U_CE2' }],
          hilfeTitel: BT.T('Kollektorspannungen', 'Collector voltages'),
          hilfe: () => BT.T(`Rechteck im Gegentakt: Leitet ein Transistor, liegt sein Kollektor bei 0,1 V, sperrt er, steigt er auf etwa U_B − U_LED = ${BT.fmt(c.p.UB - ULED, 'V')}. Die ansteigende Flanke ist leicht gerundet – dort wird der Koppelkondensator nachgeladen.`,
            `Square waves in antiphase: when a transistor conducts its collector sits at 0.1 V, when it is off it rises to about U_B − U_LED = ${BT.fmt(c.p.UB - ULED, 'V')}. The rising edge is slightly rounded – that is where the coupling capacitor is recharged.`) });
        c.gBE = new BT.Zeitgraph(s, { x: 460, y: 380, b: 310, h: 100, spanne: 4, ymin: -9.5, ymax: 1.5, ymaxText: '+1 V', yminText: '−9 V',
          titel: BT.T('Basen', 'Bases'),
          kurven: [{ klasse: 'kurve1', name: 'U_BE1' }, { klasse: 'kurve2', name: 'U_BE2' }],
          hilfeTitel: BT.T('Basisspannungen', 'Base voltages'),
          hilfe: () => BT.T(`Leitet der Transistor, hält seine Basis 0,7 V. Beim Umschalten springt sie auf ${BT.fmt(c.spitze, 'V')} und lädt sich dann als e-Funktion über R_B wieder auf. Bei +0,7 V kippt die Schaltung.`,
            `While the transistor conducts its base holds 0.7 V. At switch-over it jumps to ${BT.fmt(c.spitze, 'V')} and then charges back up exponentially through R_B. At +0.7 V the circuit flips.`) });
        // Startzustand: T1 hat gerade durchgeschaltet
        c.an1 = true; c.ub2 = UBEON - (c.p.UB - ULED - UCESAT); c.uc2 = UCESAT; c.spitze = c.ub2;
        c.tSim = 0; c.letzterStart = null; c.tGemessen = 0; c.tWechsel = 0; c.dauer = [0, 0];
      },
      aenderung(c, id) {
        const p = c.p;
        c.C = parseFloat(p.C);
        c.t1 = 0.69 * p.RB2 * c.C; c.t2 = 0.69 * p.RB1 * c.C;
        c.T = c.t1 + c.t2;
        c.lupe = c.T >= 1 ? 1 : 1.6 / c.T;        // Zeitlupe: kurze Perioden auf 1,6 s strecken
        const spanne = 2.6 * c.T * c.lupe;
        if (id) { c.gCE.leeren(); c.gBE.leeren(); c.letzterStart = null; c.tGemessen = 0; }
        c.gCE.spanne = spanne; c.gBE.spanne = spanne;
        // Ober- und Untergrenze der Diagramme folgen der Betriebsspannung
        BT.setText(c.ubText, BT.fmt(p.UB, 'V'));
        BT.setText(c.rb1Text, BT.fmt(p.RB1, 'Ω')); BT.setText(c.rb2Text, BT.fmt(p.RB2, 'Ω'));
        BT.setText(c.cText, BT.T(`C_1 = C_2 = ${BT.fmt(c.C, 'F')}`, `C_1 = C_2 = ${BT.fmt(c.C, 'F')}`));
        BT.setText(c.lupeText, c.lupe > 1.05 ? BT.T(`Zeitlupe 1 : ${Math.round(c.lupe)}`, `slow motion 1 : ${Math.round(c.lupe)}`) : BT.T('Echtzeit', 'real time'));
      },
      update(c, dt) {
        const p = c.p, UB = p.UB, C = c.C;
        const dts = dt / c.lupe, n = 40, h = dts / n;
        const ziel = UB - ULED;                  // so hoch steigt ein gesperrter Kollektor (LED-Schwelle)
        for (let k = 0; k < n; k++) {
          c.tSim += h;
          if (c.an1) {
            // T1 leitet: Basis T2 lädt über R_B2, Kollektor T2 lädt C_2 über LED2 nach
            c.ub1 = UBEON; c.uc1 = UCESAT;
            c.ub2 = UB - (UB - c.ub2) * Math.exp(-h / (p.RB2 * C));
            if (c.uc2 < ziel) c.uc2 = ziel - (ziel - c.uc2) * Math.exp(-h / ((RV + RLED) * C));
            if (c.ub2 >= UBEON) {                // T2 schaltet durch, C_2 reißt die Basis von T1 nach unten
              c.ub1 = UBEON + (UCESAT - c.uc2);
              c.uc2 = UCESAT; c.ub2 = UBEON; c.an1 = false; c.spitze = c.ub1;
              c.dauer[0] = c.tSim - c.tWechsel; c.tWechsel = c.tSim;
            }
          } else {
            c.ub2 = UBEON; c.uc2 = UCESAT;
            c.ub1 = UB - (UB - c.ub1) * Math.exp(-h / (p.RB1 * C));
            if (c.uc1 < ziel) c.uc1 = ziel - (ziel - c.uc1) * Math.exp(-h / ((RV + RLED) * C));
            if (c.ub1 >= UBEON) {
              c.ub2 = UBEON + (UCESAT - c.uc1);
              c.uc1 = UCESAT; c.ub1 = UBEON; c.an1 = true; c.spitze = c.ub2;
              c.dauer[1] = c.tSim - c.tWechsel; c.tWechsel = c.tSim;
              if (c.letzterStart !== null) c.tGemessen = c.tSim - c.letzterStart;
              c.letzterStart = c.tSim;
            }
          }
        }
        c.iLed1 = ledStrom(UB, c.uc1); c.iLed2 = ledStrom(UB, c.uc2);
        const iNenn = Math.max(1e-6, ledStrom(9, UCESAT));
        BT.leuchte(c.teile.led1.sym.querySelector('path'), ROT, c.iLed1 / iNenn);
        BT.leuchte(c.teile.led2.sym.querySelector('path'), ROT, c.iLed2 / iNenn);
        c.teile.k1.style.fill = c.an1 ? 'rgba(34,197,94,.25)' : '';
        c.teile.k2.style.fill = !c.an1 ? 'rgba(34,197,94,.25)' : '';
        c.gCE.add(c.t, [c.uc1, c.uc2]);
        c.gBE.add(c.t, [c.ub1, c.ub2]);
        BT.setText(c.zustand, c.an1 ? BT.T('T_1 leitet', 'T_1 conducts') : BT.T('T_2 leitet', 'T_2 conducts'));
        BT.setText(c.zustand2, c.an1 ? BT.T('LED1 an, LED2 aus', 'LED1 on, LED2 off') : BT.T('LED2 an, LED1 aus', 'LED2 on, LED1 off'));
        const iC = ledStrom(UB, UCESAT);
        c.anzeige(BT.T('Periode (Faustformel)', 'Period (rule of thumb)'), BT.fmt(c.T, 's'));
        c.anzeige(BT.T('Periode (simuliert)', 'Period (simulated)'), c.tGemessen > 0 ? BT.fmt(c.tGemessen, 's') : '…');
        c.anzeige(BT.T('Frequenz', 'Frequency'), c.tGemessen > 0 ? BT.fmt(1 / c.tGemessen, 'Hz') : BT.fmt(1 / c.T, 'Hz'));
        c.anzeige(BT.T('LED1 an / LED2 an', 'LED1 on / LED2 on'), c.dauer[0] > 0 && c.dauer[1] > 0 ? BT.fmt(c.dauer[0], 's') + ' / ' + BT.fmt(c.dauer[1], 's') : BT.fmt(c.t1, 's') + ' / ' + BT.fmt(c.t2, 's'));
        c.anzeige(BT.T('Negative Spitze U_BE', 'Negative peak U_BE'), BT.fmt(c.spitze, 'V'), c.spitze < -UEBO);
        c.anzeige(BT.T('Grenze U_EBO (BC547)', 'Limit U_EBO (BC547)'), c.spitze < -UEBO ? BT.T('überschritten!', 'exceeded!') : BT.T('eingehalten', 'respected'), c.spitze < -UEBO);
        c.anzeige(BT.T('LED-Strom (an)', 'LED current (on)'), BT.fmt(iC, 'A'));
        c.anzeige(BT.T('Basisstrom (an)', 'Base current (on)'), BT.fmt((UB - UBEON) / (c.an1 ? p.RB1 : p.RB2), 'A'));
      },
    }],
  });
})();
