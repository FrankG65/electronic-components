/* Schaltung: RC-Phasenschieber-Oszillator (drei Hochpass-Glieder, invertierender Verstärker mit OPV) */
(() => {
  const USAT = 10.5;              // Aussteuergrenze des OPV bei ±12 V Versorgung, V
  const A0 = 1e5;                 // Leerlaufverstärkung des OPV
  const WURZEL6 = Math.sqrt(6);
  const PERIODEN_PRO_S = 2;       // Zeitlupe: so viele Schwingungen je Sekunde Bildschirmzeit
  // Zeiger an den Knoten bei f_0, bezogen auf U_aus (aus der Kettenrechnung, unabhängig von R und C)
  const ZEIGER = [
    { name: 'U_aus', w: 0, betrag: 1, klasse: 'kurve1' },
    { name: 'U_1', w: 55.77, betrag: 0.3065, klasse: 'kurve2' },
    { name: 'U_2', w: 112.21, betrag: 0.0912, klasse: 'kurve3' },
    { name: 'U_3', w: 180, betrag: 1 / 29, klasse: 'kurve3' },
  ];

  /** Weiche, aber fast harte Begrenzung des OPV-Ausgangs auf ±USAT. */
  const begrenze = (x) => x / Math.pow(1 + Math.pow(Math.abs(x / USAT), 8), 1 / 8);

  /** Ausgangsspannung des OPV aus der Summe S der drei Kondensatorspannungen (normiert: R = 1).
   *  Am − Eingang liegt der Spannungsteiler aus R (vom Knoten U_3) und R_f (vom Ausgang); der OPV
   *  verstärkt die Differenz mit A0 und begrenzt. Die Gleichung ist monoton – Intervallhalbierung. */
  const loeseAusgang = (S, k) => {
    let lo = -USAT - 1, hi = USAT + 1;
    for (let i = 0; i < 48; i++) {
      const v = (lo + hi) / 2;
      const um = (k * (v - S) + v) / (1 + k);
      if (v - begrenze(-A0 * um) > 0) hi = v; else lo = v;
    }
    const v = (lo + hi) / 2;
    return { v, um: (k * (v - S) + v) / (1 + k) };
  };

  /** Ableitungen der Kondensatorspannungen (Zeit in Einheiten von RC). */
  const ableitung = (u, k) => {
    const { v, um } = loeseAusgang(u[0] + u[1] + u[2], k);
    const n1 = v - u[0], n2 = n1 - u[1], n3 = n2 - u[2];
    const i3 = n3 - um;           // durch das letzte R zum − Eingang
    const i2 = n2 + i3;           // durch C_2: R_2 nach Masse plus Weiterfluss
    const i1 = n1 + i2;           // durch C_1
    return { d: [i1, i2, i3], v, n1, n2, n3 };
  };

  BT.register({
    id: 'phasenschieber', name: 'Phasenschieber-Oszillator',
    kurz: 'Drei RC-Glieder drehen die Phase um 180°, ein invertierender Verstärker um weitere 180° – und die Schaltung erzeugt von selbst einen Sinus.',
    suchwoerter: ['phasenschieber', 'phase-shift', 'rc-oszillator', 'oszillator', 'sinusgenerator', 'barkhausen', 'schwingbedingung', 'rc-glied', 'hochpass', 'rückkopplung', 'mitkopplung', 'opv'],
    symbol(svg) {
      // Mini-Schaltung (verkleinert gezeichnet, damit die Schaltzeichen ihre Normgröße behalten):
      // drei C in Reihe, zwei R nach Masse, R zum − Eingang, R_f vom Ausgang zurück, Kette vom Ausgang gespeist
      const g = BT.el(svg, 'g', { transform: 'scale(0.7)' });
      BT.el(g, 'path', { d: 'M 166 44 L 166 106 L 206 75 Z', class: 'symbol' });
      BT.text(g, 171, 65, '−', 'klein-beschr', 'start');
      BT.text(g, 171, 96, '+', 'klein-beschr', 'start');
      BT.draht(g, [[206, 75], [222, 75], [222, 10], [12, 10], [12, 60]]);
      BT.zweipol(g, 'C', 12, 60, 52, 60, { halb: 10, hilfe: false });
      BT.zweipol(g, 'C', 52, 60, 92, 60, { halb: 10, hilfe: false });
      BT.zweipol(g, 'C', 92, 60, 130, 60, { halb: 10, hilfe: false });
      for (const x of [52, 92]) {
        BT.zweipol(g, 'R', x, 60, x, 100, { halb: 10, hilfe: false });
        BT.masseSym(g, x, 100); BT.knoten(g, x, 60);
      }
      BT.zweipol(g, 'R', 130, 60, 160, 60, { halb: 9, hilfe: false });
      BT.draht(g, [[160, 60], [166, 60]]);
      BT.draht(g, [[160, 60], [160, 32]]);
      BT.zweipol(g, 'R', 160, 32, 222, 32, { halb: 14, hilfe: false });
      BT.knoten(g, 160, 60); BT.knoten(g, 222, 32);
      BT.draht(g, [[166, 90], [154, 90], [154, 104]]);
      BT.masseSym(g, 154, 104);
    },
    abschnitte: {
      aufbau: `
        <p>Der Phasenschieber-Oszillator ist einer der einfachsten <b>Sinusgeneratoren</b>. Er besteht aus zwei Teilen: einer <b>Kette aus drei RC-Gliedern</b> und einem <b>invertierenden Verstärker</b>, dessen Ausgang über diese Kette auf seinen eigenen Eingang zurückgeführt wird.</p>
        <p>Die Bauteile der Schaltung in der Animation:</p>
        <ul>
          <li><b>Drei <a href="#kondensator">Kondensatoren</a> C</b> in Reihe und <b>drei <a href="#widerstand">Widerstände</a> R</b> quer dazu nach Masse – zusammen drei <b>Hochpässe</b> (C in Reihe, R nach Masse). Jedes Glied lässt hohe Frequenzen durch und verschiebt die Phase der Spannung nach vorne.</li>
          <li>Ein <a href="#opv">Operationsverstärker</a> als <b>invertierender Verstärker</b>. Das dritte R der Kette ist gleichzeitig sein Eingangswiderstand: Es endet am − Eingang, der als <i>virtuelle Masse</i> praktisch auf 0 V liegt – elektrisch also genau wie ein Widerstand nach Masse.</li>
          <li>Der <b>Rückkopplungswiderstand R<sub>f</sub></b> vom Ausgang zum − Eingang. Er legt die Verstärkung fest: v = −R<sub>f</sub>/R.</li>
          <li>Der + Eingang liegt an Masse; der OPV wird mit ±12 V versorgt.</li>
        </ul>
        <p>Statt eines OPV genügt auch ein einzelner <a href="#transistor">Transistor</a> in Emitterschaltung – sie invertiert ebenfalls. Das war die klassische Bauform mit <a href="#roehre">Röhren</a> und später mit Transistoren. Ebenso gibt es die Kette mit vertauschten Bauteilen (R in Reihe, C nach Masse, also drei Tiefpässe); sie schwingt bei einer anderen Frequenz, braucht aber dieselbe Verstärkung.</p>`,
      funktion: `
        <p>Ein Oszillator ist ein Verstärker, der sein eigenes Ausgangssignal wieder als Eingangssignal bekommt – und zwar <b>gleichphasig</b>. Das kleinste Rauschen wird verstärkt, zurückgeführt, wieder verstärkt … und wächst zu einer Schwingung an. Die Bedingung dafür heißt <b>Barkhausen-Kriterium</b>:</p>
        <ul>
          <li><b>Phasenbedingung:</b> Einmal rund um die Schleife muss die Phasendrehung 360° (oder 0°) betragen.</li>
          <li><b>Betragsbedingung:</b> Die Schleifenverstärkung – Verstärkung mal Abschwächung der Rückführung – muss mindestens 1 sein.</li>
        </ul>
        <p>Der invertierende Verstärker liefert 180°. Die fehlenden 180° bringt die RC-Kette, und zwar nur bei <b>einer einzigen Frequenz f<sub>0</sub></b>. Ein einzelnes RC-Glied kann die Phase höchstens um knapp 90° drehen – dann ist das Signal aber fast verschwunden. Zwei Glieder kämen auf knapp 180°, erst mit drei wird 180° bei noch brauchbarer Amplitude erreicht. Deshalb drei Glieder.</p>
        <p>Man liest oft, jedes Glied drehe um 60°. Das stimmt nur, wenn die Glieder durch Puffer entkoppelt sind. In der einfachen Kette belastet jedes Glied das vorherige; die Drehungen teilen sich ungleich auf: rund <b>56°, 56° und 68°</b>. In Summe sind es bei f<sub>0</sub> aber genau 180°, und die Spannung am Ende der Kette ist auf <b>1/29</b> geschrumpft. Der Verstärker muss das ausgleichen: <b>R<sub>f</sub>/R ≥ 29</b>.</p>
        <p class="merke">Ist die Verstärkung kleiner als 29, klingt jede Schwingung ab. Ist sie genau 29, bleibt sie gleich – ein labiler Zustand, den man nie exakt trifft. Ist sie größer, wächst die Schwingung, bis der Verstärker an seine Grenzen stößt. Diese <b>Begrenzung</b> drückt die wirksame Verstärkung von selbst auf 29 herunter – um den Preis einer verzerrten Kurvenform. Je knapper man über 29 bleibt, desto sauberer wird der Sinus.</p>
        <p>Weil die Begrenzung durch Übersteuern die Kurve verformt, setzt man in besseren Schaltungen eine sanftere Begrenzung ein: zwei antiparallele <a href="#diode">Dioden</a> parallel zu einem Teil von R<sub>f</sub> oder einen <a href="#jfet">JFET</a> als spannungsgesteuerten Widerstand, der die Verstärkung nachregelt.</p>`,
      formeln: `
        <span class="formel">Schwingfrequenz (Hochpass-Kette, drei gleiche Glieder): &nbsp; f<sub>0</sub> = 1 / (2π · √6 · R · C)</span>
        <span class="formel">Tiefpass-Kette (R in Reihe, C nach Masse): &nbsp; f<sub>0</sub> = √6 / (2π · R · C)</span>
        <span class="formel">Abschwächung der Kette bei f<sub>0</sub>: &nbsp; k = U<sub>3</sub> / U<sub>aus</sub> = −1/29 &nbsp; (Phase 180°)</span>
        <span class="formel">Schwingbedingung (Barkhausen): &nbsp; |k · v| ≥ 1 &nbsp; ⇒ &nbsp; R<sub>f</sub> / R ≥ 29</span>
        <span class="formel">Transistor-Variante (Lastwiderstand R<sub>C</sub>, Lehrbuchnäherung): &nbsp; f<sub>0</sub> = 1 / (2π R C √(6 + 4 R<sub>C</sub>/R)), &nbsp; h<sub>FE</sub> ≥ 23 + 29 R/R<sub>C</sub> + 4 R<sub>C</sub>/R &nbsp; (mindestens 44,5)</span>
        <p>Typische Dimensionierungen mit OPV (Hochpass-Kette, R<sub>f</sub> etwas über 29 · R, oft als Festwiderstand plus <a href="#trimmer">Trimmer</a>):</p>
        <table>
          <tr><th>Ziel</th><th>R</th><th>C</th><th>R<sub>f</sub></th><th>f<sub>0</sub> berechnet</th></tr>
          <tr><td>Tieffrequenz-Oszillator (LFO)</td><td>47 kΩ</td><td>100 nF</td><td>1,5 MΩ</td><td>13,8 Hz</td></tr>
          <tr><td>Brummton</td><td>10 kΩ</td><td>68 nF</td><td>330 kΩ</td><td>95,6 Hz</td></tr>
          <tr><td>Startwerte der Animation</td><td>10 kΩ</td><td>10 nF</td><td>350 kΩ</td><td>650 Hz</td></tr>
          <tr><td>Prüfton 1 kHz</td><td>10 kΩ</td><td>6,8 nF</td><td>330 kΩ</td><td>956 Hz</td></tr>
          <tr><td>Oberer Hörbereich</td><td>4,7 kΩ</td><td>1,5 nF</td><td>150 kΩ</td><td>9,2 kHz</td></tr>
        </table>
        <p>Als OPV genügen bis einige Kilohertz Standardtypen wie <b>TL071</b> (3 MHz Verstärkungs-Bandbreite-Produkt) oder <b>LM358</b> (0,7 MHz, als LM358B 1,2 MHz). Faustregel: Das Verstärkungs-Bandbreite-Produkt sollte mindestens 100-mal größer sein als 29 · f<sub>0</sub>, sonst bringt der OPV selbst zusätzliche Phasendrehung und die Frequenz verschiebt sich.</p>
        <p class="klein">In der Animation: OPV mit ±12 V, Aussteuerung bis ±10,5 V. Die Schwingung läuft in starker Zeitlupe – zwei Perioden je Sekunde, egal welche Frequenz R und C ergeben.</p>`,
      anwendungen: `
        <ul>
          <li><b>Festfrequenz-Sinusgeneratoren</b> für Prüftöne und einfache Messaufbauten – wenige, billige Bauteile</li>
          <li><b>Tremolo in Gitarrenverstärkern:</b> In vielen Röhrenverstärkern (etwa den „Vibrato“-Kanälen klassischer Fender-Verstärker) erzeugt ein Phasenschieber-Oszillator mit einer Röhre das langsame Schwanken der Lautstärke.</li>
          <li><b>Niederfrequenz-Oszillatoren (LFO)</b> in Effektgeräten und Synthesizern</li>
          <li><b>Lehrbeispiel</b> für Rückkopplung und das Barkhausen-Kriterium – kaum eine Schaltung zeigt die Schwingbedingung so deutlich</li>
        </ul>
        <p>Für hochwertige, durchstimmbare Sinusgeneratoren nimmt man eher den <a href="#wienbruecke">Wien-Brücken-Oszillator</a>: Bei ihm muss man nur zwei statt drei Bauteile gleichzeitig verstellen, und er braucht nur die Verstärkung 3 statt 29.</p>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit dem <a href="#opv">Operationsverstärker</a>:</b> Er muss die 29-fache Verstärkung bei f<sub>0</sub> noch sicher schaffen. Ein zu langsamer OPV dreht die Phase zusätzlich und senkt die Frequenz.</li>
          <li><b>Mit <a href="#widerstand">Widerständen</a> und <a href="#kondensator">Kondensatoren</a>:</b> Sie bestimmen die Frequenz. Folien- oder C0G-Keramikkondensatoren halten f<sub>0</sub> stabil; billige X7R-Typen ändern ihre Kapazität mit Temperatur und Spannung.</li>
          <li><b>Mit einem <a href="#trimmer">Trimmer</a> in R<sub>f</sub>:</b> Damit stellt man die Verstärkung knapp über 29 ein – gerade so, dass die Schaltung sicher anschwingt und doch wenig verzerrt.</li>
          <li><b>Mit <a href="#diode">Dioden</a> oder <a href="#zdiode">Z-Dioden</a> parallel zu R<sub>f</sub>:</b> Sie begrenzen die Amplitude weich, bevor der OPV an den Anschlag geht.</li>
          <li><b>Mit einem <a href="#transistor">Transistor</a> statt OPV:</b> Seine Stromverstärkung h<sub>FE</sub> muss mindestens etwa 45 betragen; der Lastwiderstand verstimmt die Frequenz etwas.</li>
          <li><b>Mit der Last am Ausgang:</b> Eine niederohmige Last verändert die Kette nicht, solange der OPV-Ausgang sie treiben kann. Bei der Transistor-Variante hängt man besser einen Puffer dahinter.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Drei RC-Glieder und ein Verstärker: Anschwingen oder Abklingen',
      beschreibung: 'Der OPV verstärkt um R_f/R und dreht die Phase um 180°, die RC-Kette dreht bei f_0 um weitere 180° und schwächt auf 1/29 ab. Stell die Verstärkung unter 29: Die Schwingung klingt ab. Über 29 wächst sie, bis der OPV an seine Grenzen stößt – je höher, desto stärker wird der Sinus verformt. R und C bestimmen die Frequenz (Zeitlupe: zwei Perioden je Sekunde).',
      viewBox: '0 0 800 540',
      regler: [
        { id: 'k', label: 'Verstärkung R_f / R', min: 10, max: 60, schritt: 0.5, wert: 35, format: (v) => BT.fmt(v, '').trim() + '×' },
        { id: 'R', label: 'Widerstand R', min: 1000, max: 47000, schritt: 1000, wert: 10000, einheit: 'Ω' },
        { id: 'C', label: 'Kondensator C', min: 1e-9, max: 100e-9, schritt: 1e-9, wert: 10e-9, einheit: 'F' },
        { id: 'stoss', label: 'Schwingung', typ: 'knopf', text: 'Anstoßen' },
      ],
      setup(c) {
        const s = c.svg;
        c.u = [2, 0, 0];               // kleiner Anstoß zu Beginn
        c.v = 0; c.n = [0, 0, 0];
        c.spitzen = [];
        // ---- Operationsverstärker ----
        c.opv = BT.opvSym(s, 640, 250, 120, 70, { titel: BT.T('Operationsverstärker (invertierend)', 'Operational amplifier (inverting)'),
          hilfeText: () => BT.T(`Verstärkt die Spannung am Ende der Kette um R_f/R = ${BT.fmt(c.p.k, '').trim()} und dreht sie um 180°. Ausgang gerade ${BT.fmt(c.v, 'V')}${c.begrenzt ? ' – am Anschlag (±10,5 V)' : ''}.`,
            `Amplifies the voltage at the end of the chain by R_f/R = ${BT.fmt(c.p.k, '').trim()} and inverts it by 180°. Output currently ${BT.fmt(c.v, 'V')}${c.begrenzt ? ' – at the rail (±10.5 V)' : ''}.`) });
        BT.draht(s, [c.opv.vplus, [580, 190]]);
        BT.text(s, 580, 184, '+12 V', 'klein-beschr');
        BT.draht(s, [c.opv.vminus, [580, 310]]);
        BT.text(s, 580, 326, '−12 V', 'klein-beschr');
        BT.hilfe(BT.treffer(s, 556, 170, 48, 20), BT.T('Versorgung', 'Supply'),
          BT.T('Der OPV wird mit ±12 V versorgt. Sein Ausgang kommt bis etwa ±10,5 V – darüber begrenzt er.', 'The op-amp is supplied with ±12 V. Its output reaches about ±10.5 V – beyond that it clips.'));
        // + Eingang an Masse
        BT.draht(s, [c.opv.plus, [500, 285], [500, 320]]);
        BT.masseSym(s, 500, 320);
        // ---- Ausgang und Rückführung über die Kette ----
        BT.draht(s, [c.opv.aus, [720, 250]]);
        BT.text(s, 726, 255, BT.T('U_aus', 'U_out'), 'beschr', 'start');
        BT.knoten(s, 700, 250);
        BT.draht(s, [[700, 250], [700, 60], [60, 60], [60, 215]]);
        BT.text(s, 380, 50, BT.T('Rückführung über die RC-Kette', 'feedback through the RC chain'), 'klein-beschr');
        // R_f zwischen Ausgang und − Eingang
        BT.knoten(s, 700, 130);
        c.rf = BT.zweipol(s, 'R', 700, 130, 490, 130, { halb: 26, hilfe: [BT.T('Rückkopplungswiderstand R_f', 'Feedback resistor R_f'), ''],
          hilfeText: () => BT.T(`R_f = ${BT.fmt(c.p.k * c.p.R, 'Ω')}. Zusammen mit R am − Eingang legt er die Verstärkung fest: R_f/R = ${BT.fmt(c.p.k, '').trim()} (nötig: mindestens 29).`,
            `R_f = ${BT.fmt(c.p.k * c.p.R, 'Ω')}. Together with R at the − input it sets the gain: R_f/R = ${BT.fmt(c.p.k, '').trim()} (needed: at least 29).`) });
        c.rfText = BT.text(s, 595, 112, '', 'klein-beschr');
        BT.draht(s, [[490, 130], [490, 215]]);
        // ---- Die drei RC-Glieder ----
        const kn = [150, 260, 370];
        const cHilfe = (i) => () => BT.T(`C = ${BT.fmt(c.p.C, 'F')}. Glied ${i}: lässt hohe Frequenzen durch und schiebt die Phase nach vorn. Bei f_0 = ${BT.fmt(c.f0, 'Hz')} ist sein Blindwiderstand ${BT.fmt(1 / (2 * Math.PI * c.f0 * c.p.C), 'Ω')} – das √6-fache von R.`,
          `C = ${BT.fmt(c.p.C, 'F')}. Stage ${i}: passes high frequencies and shifts the phase forward. At f_0 = ${BT.fmt(c.f0, 'Hz')} its reactance is ${BT.fmt(1 / (2 * Math.PI * c.f0 * c.p.C), 'Ω')} – √6 times R.`);
        const titelC = (i) => BT.T(`Kondensator C_${i}`, `Capacitor C_${i}`);
        BT.zweipol(s, 'C', 60, 215, kn[0], 215, { hilfe: [titelC(1), ''], hilfeText: cHilfe(1) });
        BT.zweipol(s, 'C', kn[0], 215, kn[1], 215, { hilfe: [titelC(2), ''], hilfeText: cHilfe(2) });
        BT.zweipol(s, 'C', kn[1], 215, kn[2], 215, { hilfe: [titelC(3), ''], hilfeText: cHilfe(3) });
        for (const [i, x] of [[1, kn[0]], [2, kn[1]]]) {
          BT.knoten(s, x, 215);
          BT.zweipol(s, 'R', x, 215, x, 300, { halb: 22, hilfe: [BT.T(`Widerstand R_${i}`, `Resistor R_${i}`), ''],
            hilfeText: () => BT.T(`R = ${BT.fmt(c.p.R, 'Ω')} nach Masse. Bildet mit C_${i} einen Hochpass.`, `R = ${BT.fmt(c.p.R, 'Ω')} to ground. Forms a high-pass filter with C_${i}.`) });
          BT.masseSym(s, x, 300);
          BT.text(s, x + 14, 266, 'R', 'klein-beschr', 'start');
        }
        BT.zweipol(s, 'R', kn[2], 215, 490, 215, { halb: 22, hilfe: [BT.T('Widerstand R_3 (Eingang des Verstärkers)', 'Resistor R_3 (amplifier input)'), ''],
          hilfeText: () => BT.T(`R = ${BT.fmt(c.p.R, 'Ω')}. Er endet am − Eingang, der als virtuelle Masse auf 0 V liegt – für die Kette ist er also der dritte Widerstand nach Masse. Zugleich ist er der Eingangswiderstand des invertierenden Verstärkers.`,
            `R = ${BT.fmt(c.p.R, 'Ω')}. It ends at the − input, which sits at 0 V as a virtual ground – so for the chain it is the third resistor to ground. At the same time it is the input resistor of the inverting amplifier.`) });
        BT.text(s, 430, 200, 'R', 'klein-beschr');
        BT.knoten(s, 490, 215);
        BT.draht(s, [[490, 215], c.opv.minus]);
        for (const x of [105, 205, 315]) BT.text(s, x, 250, 'C', 'klein-beschr');
        // Knotenbeschriftungen mit Hilfe
        c.knotenText = kn.map((x, i) => {
          const t = BT.text(s, x, 196, `U_${i + 1}`, 'beschr');
          BT.hilfe(BT.treffer(s, x - 18, 180, 36, 22), BT.T(`Knoten U_${i + 1}`, `Node U_${i + 1}`),
            () => BT.T(`Spannung nach dem ${i + 1}. RC-Glied: gerade ${BT.fmt(c.n[i], 'V')}. Bei f_0 eilt sie U_aus um ${BT.fmt(ZEIGER[i + 1].w, '°')} voraus und ist ${BT.fmt(ZEIGER[i + 1].betrag * 100, '%')} so groß.`,
              `Voltage after RC stage ${i + 1}: currently ${BT.fmt(c.n[i], 'V')}. At f_0 it leads U_out by ${BT.fmt(ZEIGER[i + 1].w, '°')} and is ${BT.fmt(ZEIGER[i + 1].betrag * 100, '%')} as large.`));
          return t;
        });
        c.hinweis = BT.text(s, 270, 356, '', 'beschr');
        // ---- Oszilloskop ----
        c.graph = new BT.Zeitgraph(s, { x: 60, y: 396, b: 450, h: 124, spanne: 3, ymin: -12, ymax: 12, ymaxText: '+12 V', yminText: '−12 V',
          titel: BT.T('Oszilloskop (Zeitlupe)', 'Oscilloscope (slow motion)'),
          kurven: [{ klasse: 'kurve1', name: BT.T('U_aus', 'U_out') }, { klasse: 'kurve2', name: 'U_1' }] });
        // ---- Zeigerdiagramm ----
        const zg = BT.el(s, 'g', { class: 'graph' });
        const mx = 668, my = 456, r = 52;
        BT.el(zg, 'rect', { x: 572, y: 386, width: 196, height: 140, rx: 8, class: 'graph-flaeche' });
        BT.text(zg, 572, 378, BT.T('Zeiger bei f_0 (Länge normiert)', 'Phasors at f_0 (length normalised)'), 'graph-titel', 'start');
        BT.el(zg, 'line', { x1: mx - r - 8, y1: my, x2: mx + r + 8, y2: my, class: 'nulllinie' });
        for (const z of ZEIGER) {
          const w = z.w * Math.PI / 180, ex = mx + r * Math.cos(w), ey = my - r * Math.sin(w);
          BT.el(zg, 'line', { x1: mx, y1: my, x2: ex, y2: ey, class: 'kurve ' + z.klasse, 'stroke-dasharray': z.name === 'U_3' ? '5 3' : '0' });
          BT.el(zg, 'path', { d: pfeilD(ex, ey, Math.cos(w), -Math.sin(w)), class: 'kurve ' + z.klasse, style: 'stroke-width:1' });
          const lx = mx + (r + 14) * Math.cos(w), ly = my - (r + 14) * Math.sin(w) + 5;
          const anker = Math.cos(w) > 0.3 ? 'start' : Math.cos(w) < -0.3 ? 'end' : 'middle';
          BT.text(zg, lx, ly, z.name === 'U_aus' ? BT.T('U_aus', 'U_out') : z.name, 'legende ' + z.klasse, anker);
        }
        BT.text(zg, 668, 518, '+56° · +112° · 180°', 'achse');
        BT.hilfe(zg, BT.T('Zeigerdiagramm', 'Phasor diagram'),
          BT.T('Zeigt die Phasenlage der Knotenspannungen bei f_0, bezogen auf U_aus (nach rechts). Jedes Hochpass-Glied dreht nach vorn (gegen den Uhrzeigersinn): U_1 um 56°, U_2 um 112°, U_3 genau um 180°. Die Längen sind gleich gezeichnet; in Wirklichkeit ist U_1 nur 31 %, U_2 9 % und U_3 1/29 von U_aus.',
            'Shows the phase of the node voltages at f_0 relative to U_out (pointing right). Each high-pass stage shifts forward (anticlockwise): U_1 by 56°, U_2 by 112°, U_3 by exactly 180°. The lengths are drawn equal; in reality U_1 is only 31 %, U_2 9 % and U_3 1/29 of U_out.'));
      },
      aenderung(c, id) {
        c.f0 = 1 / (2 * Math.PI * WURZEL6 * c.p.R * c.p.C);
        BT.setText(c.rfText, 'R_f = ' + BT.fmt(c.p.k * c.p.R, 'Ω'));
        if (id === 'stoss') { c.u = [2, 0, 0]; c.spitzen = []; }
      },
      update(c, dt) {
        const k = c.p.k;
        const dtau = dt * PERIODEN_PRO_S * 2 * Math.PI * WURZEL6;   // Zeit in Einheiten von RC
        const n = Math.max(1, Math.ceil(dtau / 0.05)), h = dtau / n;
        let u = c.u;
        for (let i = 0; i < n; i++) {
          // Runge-Kutta 4. Ordnung
          const a = ableitung(u, k).d;
          const b = ableitung(u.map((x, j) => x + h / 2 * a[j]), k).d;
          const d3 = ableitung(u.map((x, j) => x + h / 2 * b[j]), k).d;
          const e = ableitung(u.map((x, j) => x + h * d3[j]), k).d;
          u = u.map((x, j) => x + h / 6 * (a[j] + 2 * b[j] + 2 * d3[j] + e[j]));
        }
        u[0] += (Math.random() - 0.5) * 2e-3;      // Rauschen: Startsignal jeder echten Schwingung
        c.u = u;
        const z = ableitung(u, k);
        c.v = z.v; c.n = [z.n1, z.n2, z.n3];
        c.graph.add(c.t, [c.v, c.n[0]]);
        // Spitzenwert der letzten Periode (halbe Sekunde Bildschirmzeit)
        c.spitzen.push([c.t, Math.abs(c.v)]);
        while (c.spitzen.length && c.spitzen[0][0] < c.t - 1 / PERIODEN_PRO_S) c.spitzen.shift();
        c.amp = Math.max(...c.spitzen.map(p => p[1]));
        c.begrenzt = c.amp > USAT * 0.97;
        const schleife = k / 29;
        const zustand = k < 29 ? (c.amp < 0.05 ? 'aus' : 'ab') : c.begrenzt ? 'grenze' : c.amp < 0.05 && k < 29.5 ? 'aus' : 'auf';
        c.opv.dreieck.style.fill = c.begrenzt ? '#fca5a5' : '';
        BT.setText(c.hinweis, {
          aus: BT.T('Verstärkung zu klein: Die Schaltung bleibt still', 'Gain too low: the circuit stays silent'),
          ab: BT.T('k · v < 1: Die Schwingung klingt ab', 'k · v < 1: the oscillation dies away'),
          auf: BT.T('k · v > 1: Die Schwingung wächst an', 'k · v > 1: the oscillation grows'),
          grenze: BT.T('Begrenzt: Der OPV stößt an ±10,5 V – die Spitzen werden flach', 'Clipped: the op-amp hits ±10.5 V – the peaks flatten'),
        }[zustand]);
        c.anzeige(BT.T('Schwingfrequenz f_0', 'Oscillation frequency f_0'), BT.fmt(c.f0, 'Hz'));
        c.anzeige(BT.T('Verstärkung v = R_f/R', 'Gain v = R_f/R'), BT.fmt(k, '').trim() + '×');
        c.anzeige(BT.T('Rückführung k bei f_0', 'Feedback k at f_0'), '1/29 (−180°)');
        c.anzeige(BT.T('Schleifenverstärkung k · v', 'Loop gain k · v'), BT.T(schleife.toFixed(2).replace('.', ','), schleife.toFixed(2)), schleife < 1);
        c.anzeige(BT.T('Amplitude U_aus', 'Amplitude U_out'), BT.fmt(c.amp, 'V'), c.begrenzt);
        c.anzeige(BT.T('Zustand', 'State'), {
          aus: BT.T('schwingt nicht', 'not oscillating'), ab: BT.T('klingt ab', 'dying away'),
          auf: BT.T('wächst an', 'growing'), grenze: BT.T('begrenzt (verzerrt)', 'clipped (distorted)'),
        }[zustand], zustand === 'grenze' || zustand === 'aus');
        c.anzeige(BT.T('Phase U_1 / U_2 / U_3', 'Phase U_1 / U_2 / U_3'), '+56° / +112° / 180°');
      },
    }],
  });

  /** Pfad einer Pfeilspitze (Spitze bei x, y in Richtung dx, dy) – für die Zeiger, die als Diagramm gelten. */
  function pfeilD(x, y, dx, dy, l = 10, b = 4.5) {
    const bx = x - dx * l, by = y - dy * l;
    return `M ${x.toFixed(1)} ${y.toFixed(1)} L ${(bx - dy * b).toFixed(1)} ${(by + dx * b).toFixed(1)} L ${(bx + dy * b).toFixed(1)} ${(by - dx * b).toFixed(1)} Z`;
  }
})();
