/* Bauteil: Funktionsgenerator (Sinus, Rechteck, Dreieck, Sägezahn) mit Oszilloskop-Anzeige */
(() => {
  const RI = 50, UMAX = 10;                       // Ausgangswiderstand, größte Leerlaufspannung
  const DIV = 42, NX = 10, NY = 8;                // Rastergröße des Schirms
  const SX = 360, SY = 30;                        // linke obere Ecke des Schirms

  /** Normierte Kurvenform (−1 … +1) bei der Phase ph (0 … 1); alle steigen bei ph = 0 durch die Mitte. */
  function form(art, ph, d) {
    ph -= Math.floor(ph);
    switch (art) {
      case 'rechteck': return ph < d ? 1 : -1;
      case 'dreieck': return ph < 0.25 ? 4 * ph : ph < 0.75 ? 2 - 4 * ph : 4 * ph - 4;
      case 'saegezahn': return 2 * ((ph + 0.5) % 1) - 1;
      default: return Math.sin(2 * Math.PI * ph);
    }
  }
  const NAMEN = { sinus: ['Sinus', 'sine'], rechteck: ['Rechteck', 'square'], dreieck: ['Dreieck', 'triangle'], saegezahn: ['Sägezahn', 'sawtooth'] };

  BT.register({
    id: 'funktionsgenerator', name: 'Funktionsgenerator',
    kurz: 'Erzeugt auf Knopfdruck Sinus, Rechteck, Dreieck oder Sägezahn – mit einstellbarer Frequenz, Amplitude und Gleichanteil.',
    suchwoerter: ['funktionsgenerator', 'signalgenerator', 'frequenzgenerator', 'sinusgenerator', 'arbiträrgenerator', 'awg', 'dds', 'oszilloskop', 'sinus', 'rechteck', 'dreieck', 'sägezahn', 'tastverhältnis', 'duty cycle', 'offset', '50 ohm'],
    symbol(svg) {
      // Signalgenerator nach DIN EN 60617: Kreis mit Kurvenzeichen, hier mit Sinus und Rechteck
      BT.el(svg, 'circle', { cx: 80, cy: 50, r: 34, class: 'symbol' });
      BT.el(svg, 'path', { d: 'M 58 42 C 63 30, 68 30, 72 42 S 81 54, 86 42', class: 'draht', fill: 'none' });
      BT.el(svg, 'path', { d: 'M 64 66 L 72 66 L 72 56 L 82 56 L 82 66 L 92 66 L 92 56 L 98 56', class: 'draht duenn', fill: 'none' });
      BT.draht(svg, [[10, 50], [46, 50]]);
      BT.draht(svg, [[114, 50], [150, 50]]);
    },
    abschnitte: {
      aufbau: `
        <p>Ein <b>Funktionsgenerator</b> ist ein Messgerät, das <b>Prüfsignale</b> liefert: periodische Spannungen mit genau einstellbarer Kurvenform, Frequenz, Amplitude und Gleichanteil. Er ist das Gegenstück zum Oszilloskop – der eine erzeugt Signale, das andere zeigt sie an. Typische Bedienelemente:</p>
        <ul>
          <li><b>Kurvenform</b>: Sinus, Rechteck, Dreieck, Sägezahn (Rampe), dazu bei modernen Geräten Puls, Rauschen und frei gezeichnete Kurven (<i>arbitrary</i>)</li>
          <li><b>Frequenz</b>: von Bruchteilen eines Hertz bis zu einigen zehn Megahertz</li>
          <li><b>Amplitude</b>: meist als Spitze-Spitze-Wert (V<sub>SS</sub>, englisch V<sub>pp</sub>) angegeben</li>
          <li><b>Offset</b>: ein Gleichanteil, der die ganze Kurve nach oben oder unten verschiebt</li>
          <li><b>Tastverhältnis</b> (<i>duty cycle</i>) beim Rechteck: der Anteil der Periode, in dem das Signal „oben“ ist</li>
          <li><b>Ausgang</b>: eine BNC-Buchse mit einem Innenwiderstand von <b>50 Ω</b>, dazu oft ein Synchron- oder Triggerausgang</li>
        </ul>
        <p>Ältere Geräte bauten das Signal analog: Ein Kondensator wird mit einer <a href="#konstantstrom">Konstantstromquelle</a> geladen und entladen (Dreieck), ein <a href="#opv">Komparator</a> formt daraus das Rechteck, ein Diodennetzwerk rundet das Dreieck zum Sinus (Baustein XR2206 oder ICL8038). Heutige Geräte arbeiten fast alle digital nach dem <b>DDS-Prinzip</b>.</p>`,
      funktion: `
        <p><b>DDS – direkte digitale Synthese:</b> Ein Quarztakt (z.&nbsp;B. 125 MHz) treibt einen <b>Phasenakkumulator</b> an, ein Register, zu dem bei jedem Takt eine Zahl M (das Frequenzwort) addiert wird. Läuft es über, beginnt eine neue Periode. Der obere Teil des Registers zeigt in eine <b>Tabelle</b>, in der eine Periode der Kurvenform gespeichert ist; der gelesene Wert geht an einen schnellen <b>D/A-Wandler</b>, ein Tiefpassfilter glättet die Treppenstufen. Weil nur die Zahl M bestimmt, wie schnell die Phase umläuft, lässt sich die Frequenz in winzigen Schritten und ohne Sprünge verstellen – mit der Genauigkeit des <a href="#quarz">Quarzes</a>.</p>
        <p><b>Ausgangsstufe:</b> Ein Verstärker stellt die Amplitude ein, ein addierter Gleichanteil den Offset. Dahinter sitzt ein Widerstand von <b>50 Ω</b>. Er passt den Generator an 50-Ω-Koaxialkabel an, sodass am Kabelende keine Reflexionen entstehen, und schützt den Ausgang bei Kurzschluss.</p>
        <p class="merke">Ein Generator mit 50 Ω Innenwiderstand bildet mit der Last einen <b>Spannungsteiler</b>. An einem hochohmigen Eingang (Oszilloskop: 1 MΩ) liegt die volle Leerlaufspannung, an einem 50-Ω-Abschluss nur die <b>Hälfte</b>. Viele Geräte lassen sich deshalb auf „High Z“ oder „50 Ω Last“ einstellen und rechnen die Anzeige entsprechend um – passt die Einstellung nicht zur Schaltung, misst man das Doppelte oder die Hälfte.</p>
        <p><b>Die Kurvenformen</b> haben jeweils ihren Zweck: Der <b>Sinus</b> enthält nur eine einzige Frequenz und eignet sich für Frequenzgänge von Filtern und Verstärkern. Das <b>Rechteck</b> enthält viele Oberschwingungen; an seinen Flanken sieht man, wie schnell eine Schaltung reagiert und ob sie überschwingt. <b>Dreieck</b> und <b>Sägezahn</b> steigen gleichmäßig an – ideal, um Kennlinien durchzufahren oder Verzerrungen sichtbar zu machen.</p>`,
      formeln: `
        <span class="formel">T = 1 / f &nbsp;&nbsp;&nbsp; U<sub>SS</sub> = 2 · Û</span>
        <span class="formel">U<sub>eff</sub>: &nbsp; Sinus Û / √2 &nbsp;·&nbsp; Rechteck (50 %) Û &nbsp;·&nbsp; Dreieck und Sägezahn Û / √3 &nbsp; (ohne Offset)</span>
        <span class="formel">Rechteck mit Tastverhältnis D: &nbsp; Mittelwert = U<sub>Offset</sub> + Û · (2D − 1)</span>
        <span class="formel">U<sub>Last</sub> = U<sub>0</sub> · R<sub>L</sub> / (R<sub>L</sub> + 50 Ω) &nbsp;&nbsp; (an 50 Ω: die Hälfte)</span>
        <span class="formel">DDS: &nbsp; f<sub>aus</sub> = M · f<sub>Takt</sub> / 2<sup>N</sup> &nbsp;&nbsp; Auflösung Δf = f<sub>Takt</sub> / 2<sup>N</sup></span>
        <span class="formel">Oszilloskop: &nbsp; U = Kästchen senkrecht · V/Div &nbsp;&nbsp; t = Kästchen waagerecht · s/Div</span>
        <p>Beispiel DDS: 125 MHz Takt, 32-Bit-Akkumulator → Δf = 125 MHz / 2<sup>32</sup> ≈ 0,03 Hz. Für 1 kHz braucht man M = 1000 Hz · 2<sup>32</sup> / 125 MHz ≈ 34 360.</p>
        <table>
          <tr><th>Kennwert</th><th>XR2206 (analog)</th><th>AD9833 (DDS-Baustein)</th><th>Labor-DDS-Generator</th></tr>
          <tr><td>Frequenzbereich</td><td>0,01 Hz … 1 MHz</td><td>0 … 12,5 MHz</td><td>1 µHz … 30 MHz (Sinus)</td></tr>
          <tr><td>Kurvenformen</td><td>Sinus, Dreieck, Rechteck</td><td>Sinus, Dreieck, Rechteck</td><td>dazu Sägezahn, Puls, Rauschen, Arbiträr</td></tr>
          <tr><td>Frequenzauflösung</td><td>stufenlos (Poti)</td><td>0,1 Hz bei 25 MHz Takt</td><td>1 µHz</td></tr>
          <tr><td>Ausgangsspannung</td><td>≈ 3 V<sub>SS</sub></td><td>0,6 V<sub>SS</sub></td><td>1 mV … 10 V<sub>SS</sub> an 50 Ω (20 V<sub>SS</sub> im Leerlauf)</td></tr>
          <tr><td>Klirrfaktor Sinus</td><td>≈ 0,5 %</td><td>≈ 0,1 % nach Filter</td><td>&lt; 0,1 %</td></tr>
          <tr><td>Ausgangswiderstand</td><td>≈ 600 Ω</td><td>200 Ω (intern)</td><td>50 Ω</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: ideale Quelle mit 50 Ω Innenwiderstand, höchstens ±10 V Leerlaufspannung (darüber wird begrenzt), Oszilloskop-Eingang 1 MΩ.</p>`,
      anwendungen: `
        <ul>
          <li><b>Frequenzgang messen</b>: Sinus auf ein Filter oder einen Verstärker geben und am Oszilloskop ablesen, wie viel bei jeder Frequenz durchkommt</li>
          <li><b>Sprungantwort prüfen</b>: Ein Rechteck zeigt Anstiegszeit, Überschwingen und Klingeln einer Schaltung</li>
          <li><b>Taktsignale simulieren</b>: Rechteck mit passendem Tastverhältnis als Ersatz für einen <a href="#mikrocontroller">Mikrocontroller</a>- oder <a href="#ne555">NE555</a>-Takt, etwa für <a href="#zaehler">Zähler</a> und <a href="#flipflop">Flipflops</a></li>
          <li><b>Sensoren nachbilden</b>: Mit Offset und Dreieck lässt sich ein langsam veränderlicher Messwert vortäuschen, z.&nbsp;B. für einen <a href="#adwandler">A/D-Wandler</a></li>
          <li><b>Audiotechnik</b>: Lautsprecher, Mikrofone und <a href="#audioverstaerker">Verstärker</a> mit Sinustönen prüfen</li>
          <li><b>Ausbildung</b>: Zusammen mit dem Oszilloskop das wichtigste Gerät am Laborplatz</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit dem Oszilloskop:</b> Der Generator liefert, das Oszilloskop zeigt. V/Div und s/Div müssen zum Signal passen; der Trigger sorgt dafür, dass jede Periode an derselben Stelle beginnt und das Bild stillsteht.</li>
          <li><b>Mit <a href="#widerstand">Widerstand</a> (Abschluss):</b> Ein 50-Ω-Abschluss halbiert die Spannung, verhindert aber Reflexionen auf langen Kabeln – bei hohen Frequenzen und steilen Flanken unverzichtbar.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> Ein Koppelkondensator entfernt den Offset; zusammen mit einem Widerstand bildet er einen Hochpass, der ein Rechteck zu Nadeln „differenziert“.</li>
          <li><b>Mit <a href="#opv">OPV</a>:</b> Integrierer, Komparator und Schmitt-Trigger aus Operationsverstärkern sind die Bausteine des analogen Funktionsgenerators.</li>
          <li><b>Mit <a href="#quarz">Quarz</a>:</b> Der Quarzoszillator bestimmt beim DDS-Generator die Genauigkeit der Frequenz.</li>
          <li><b>Mit <a href="#led">LED</a> und <a href="#lautsprecher">Lautsprecher</a>:</b> Ein langsames Rechteck lässt eine LED blinken, ein Sinus im Hörbereich macht den Ton – beide brauchen wegen der 50 Ω und der kleinen Leistung meist einen Verstärker.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Signale erzeugen und am Oszilloskop ablesen',
      beschreibung: 'Wähle Kurvenform, Frequenz, Amplitude und Offset; beim Rechteck zusätzlich das Tastverhältnis. Der Schirm zeigt das Signal wie ein Oszilloskop: Zähle die Kästchen und multipliziere mit V/Div bzw. ms/Div. Mit dem 50-Ω-Abschluss halbiert sich die Spannung.',
      viewBox: '0 0 800 440',
      regler: [
        { id: 'form', label: 'Kurvenform', typ: 'auswahl', wert: 'sinus', optionen: [['sinus', 'Sinus'], ['rechteck', 'Rechteck'], ['dreieck', 'Dreieck'], ['saegezahn', 'Sägezahn']] },
        { id: 'lf', label: 'Frequenz', min: 1, max: 4, schritt: 0.01, wert: 3, format: v => BT.fmt(Math.pow(10, v), 'Hz') },
        { id: 'A', label: 'Amplitude Û', min: 0.1, max: 10, schritt: 0.1, wert: 4, einheit: 'V' },
        { id: 'off', label: 'Offset', min: -5, max: 5, schritt: 0.1, wert: 0, einheit: 'V' },
        { id: 'D', label: 'Tastverhältnis', min: 10, max: 90, schritt: 1, wert: 50, format: v => Math.round(v) + ' %', aktivWenn: (p) => p.form === 'rechteck' },
        { id: 'vdiv', label: 'Ablenkfaktor Y', typ: 'auswahl', wert: '2', optionen: [['0.5', '0,5 V/Div'], ['1', '1 V/Div'], ['2', '2 V/Div'], ['5', '5 V/Div']] },
        { id: 'tdiv', label: 'Zeitbasis', typ: 'auswahl', wert: '0.2', optionen: [['0.01', '0,01 ms/Div'], ['0.02', '0,02 ms/Div'], ['0.05', '0,05 ms/Div'], ['0.1', '0,1 ms/Div'], ['0.2', '0,2 ms/Div'], ['0.5', '0,5 ms/Div'], ['1', '1 ms/Div'], ['2', '2 ms/Div'], ['5', '5 ms/Div'], ['10', '10 ms/Div'], ['20', '20 ms/Div'], ['50', '50 ms/Div']] },
        { id: 'abschluss', label: 'Abschluss 50 Ω', typ: 'schalter', wert: false, an: 'angeschlossen', aus: 'ohne (1 MΩ)' },
      ],
      setup(c) {
        const s = c.svg;
        // Generator als Ersatzschaltbild: ideale Quelle mit 50 Ω Innenwiderstand im gestrichelten Gehäuse
        BT.el(s, 'rect', { x: 10, y: 60, width: 190, height: 240, rx: 12, class: 'symbol', style: 'fill:none;stroke-dasharray:6 5;opacity:.6' });
        BT.text(s, 105, 50, BT.T('Funktionsgenerator', 'Function generator'), 'beschr');
        c.quelle = BT.zweipol(s, 'quelle', 55, 140, 55, 240, { halb: 24, wechsel: true, hilfe: [BT.T('Signalquelle (DDS)', 'Signal source (DDS)'), ''],
          hilfeText: () => BT.T(`Erzeugt die Kurvenform ${NAMEN[c.p.form][0]} mit ${BT.fmt(c.f, 'Hz')}, Û = ${BT.fmt(c.p.A, 'V')}, Offset ${BT.fmt(c.p.off, 'V')} – im Gerät per Phasenakkumulator, Tabelle und D/A-Wandler.`,
            `Generates a ${NAMEN[c.p.form][1]} wave at ${BT.fmt(c.f, 'Hz')}, peak ${BT.fmt(c.p.A, 'V')}, offset ${BT.fmt(c.p.off, 'V')} – inside the instrument by a phase accumulator, a table and a D/A converter.`) });
        BT.text(s, 86, 196, 'U_0', 'klein-beschr', 'start');
        BT.draht(s, [[55, 140], [55, 100], [85, 100]]);
        BT.zweipol(s, 'R', 85, 100, 165, 100, { halb: 22, hilfe: [BT.T('Innenwiderstand 50 Ω', 'Internal resistance 50 Ω'), ''],
          hilfeText: () => BT.T(`Fest eingebaut. Er passt den Ausgang an 50-Ω-Kabel an und bildet mit der Last einen Spannungsteiler: Gerade fallen an ihm ${BT.fmt(c.uRi, 'V')} (Spitze) ab.`,
            `Built in. It matches the output to 50 Ω cable and forms a voltage divider with the load: right now ${BT.fmt(c.uRi, 'V')} (peak) drops across it.`) });
        BT.text(s, 125, 84, '50 Ω', 'klein-beschr');
        BT.draht(s, [[165, 100], [200, 100], [240, 100]]);
        BT.draht(s, [[55, 240], [55, 270], [200, 270], [240, 270]]);
        // Ausgangsbuchse (Signal und Masse)
        for (const y of [100, 270]) {
          const b = BT.el(s, 'circle', { cx: 200, cy: y, r: 5, class: 'symbol' });
          BT.anschluss(b, 200, y);
        }
        BT.hilfe(BT.treffer(s, 188, 88, 24, 194), BT.T('Ausgangsbuchse (BNC)', 'Output socket (BNC)'),
          BT.T('Innenleiter führt das Signal, der Außenmantel liegt an Masse. Von hier geht ein Koaxialkabel zum Oszilloskop.', 'The centre conductor carries the signal, the outer shield is at ground. A coaxial cable runs from here to the oscilloscope.'));
        c.abschlussG = BT.el(s, 'g');
        // Oszilloskop-Eingang
        BT.draht(s, [[240, 100], [300, 100], [300, 165]]);
        BT.draht(s, [[240, 270], [300, 270], [300, 205]]);
        BT.messgeraetSym(s, 300, 185, 20, 'V', { titel: BT.T('Oszilloskop, Kanal 1', 'Oscilloscope, channel 1'),
          hilfeText: BT.T('Eingangswiderstand 1 MΩ – so hochohmig, dass er die Spannung praktisch nicht belastet. Das Bild rechts zeigt, was er misst.', 'Input resistance 1 MΩ – so high that it hardly loads the voltage at all. The screen on the right shows what it measures.') });
        BT.text(s, 300, 320, BT.T('Oszilloskop', 'Oscilloscope'), 'klein-beschr');
        BT.text(s, 300, 336, 'CH1 · 1 MΩ', 'klein-beschr');
        // Schirm mit Raster
        const g = BT.el(s, 'g', { class: 'graph' });
        BT.el(g, 'rect', { x: SX, y: SY, width: NX * DIV, height: NY * DIV, class: 'graph-flaeche' });
        for (let i = 1; i < NX; i++) BT.el(g, 'line', { x1: SX + i * DIV, x2: SX + i * DIV, y1: SY, y2: SY + NY * DIV, class: 'gitter', style: i === NX / 2 ? 'stroke-width:1.8' : '' });
        for (let i = 1; i < NY; i++) BT.el(g, 'line', { x1: SX, x2: SX + NX * DIV, y1: SY + i * DIV, y2: SY + i * DIV, class: 'gitter', style: i === NY / 2 ? 'stroke-width:1.8' : '' });
        for (let i = 1; i < NX * 5; i++) BT.el(g, 'line', { x1: SX + i * DIV / 5, x2: SX + i * DIV / 5, y1: SY + NY * DIV / 2 - 3, y2: SY + NY * DIV / 2 + 3, class: 'gitter' });
        for (let i = 1; i < NY * 5; i++) BT.el(g, 'line', { x1: SX + NX * DIV / 2 - 3, x2: SX + NX * DIV / 2 + 3, y1: SY + i * DIV / 5, y2: SY + i * DIV / 5, class: 'gitter' });
        c.nullMarke = BT.text(g, SX - 4, 0, '0 V ▸', 'achse', 'end');
        // Was über den Schirmrand hinausgeht, wird wie beim echten Oszilloskop abgeschnitten
        const clipId = 'fg-schirm-' + Math.random().toString(36).slice(2, 8);
        const clip = BT.el(BT.el(g, 'defs'), 'clipPath', { id: clipId });
        BT.el(clip, 'rect', { x: SX, y: SY, width: NX * DIV, height: NY * DIV });
        c.spur = BT.el(g, 'polyline', { class: 'kurve kurve1', fill: 'none', 'clip-path': `url(#${clipId})` });
        c.strahl = BT.el(g, 'circle', { r: 5, class: 'arbeitspunkt' });
        BT.hilfe(g, BT.T('Oszilloskop-Schirm', 'Oscilloscope screen'),
          () => BT.T(`10 × 8 Kästchen (Div). Senkrecht ${BT.fmt(+c.p.vdiv, 'V')} je Kästchen, waagerecht ${BT.fmt(c.p.tdiv * 1e-3, 's')} je Kästchen. Eine Periode ist ${(c.T / (c.p.tdiv * 1e-3)).toFixed(1).replace('.', ',')} Kästchen breit: T = ${BT.fmt(c.T, 's')}.`,
            `10 × 8 divisions. Vertically ${BT.fmt(+c.p.vdiv, 'V')} per division, horizontally ${BT.fmt(c.p.tdiv * 1e-3, 's')} per division. One period is ${(c.T / (c.p.tdiv * 1e-3)).toFixed(1)} divisions wide: T = ${BT.fmt(c.T, 's')}.`));
        BT.text(s, SX + NX * DIV, SY + NY * DIV + 16, 't →', 'achse', 'end');
        BT.text(s, SX - 4, SY + 10, 'U ↑', 'achse', 'end');
        c.ablenkung = BT.text(s, SX, SY + NY * DIV + 32, '', 'klein-beschr', 'start');
        c.hinweis = BT.text(s, SX, SY + NY * DIV + 52, '', 'klein-beschr', 'start');
      },
      aenderung(c) {
        const p = c.p;
        c.f = Math.pow(10, p.lf); c.T = 1 / c.f;
        c.teiler = p.abschluss ? 50 / (50 + RI) : 1e6 / (1e6 + RI);
        c.abschlussG.remove(); c.abschlussG = BT.el(c.svg, 'g');
        if (p.abschluss) {
          BT.zweipol(c.abschlussG, 'R', 240, 100, 240, 270, { halb: 24, hilfe: [BT.T('Abschlusswiderstand 50 Ω', 'Termination resistor 50 Ω'), ''],
            hilfeText: BT.T('Schließt das Kabel mit seinem Wellenwiderstand ab. Zusammen mit den 50 Ω im Generator entsteht ein Spannungsteiler 1 : 2 – am Oszilloskop erscheint nur die halbe Spannung.',
              'Terminates the cable with its characteristic impedance. Together with the 50 Ω inside the generator it forms a 1 : 2 voltage divider – the oscilloscope shows only half the voltage.') });
          BT.knoten(c.abschlussG, 240, 100); BT.knoten(c.abschlussG, 240, 270);
          BT.text(c.abschlussG, 256, 150, '50 Ω', 'klein-beschr', 'start');
        }
        // Spur berechnen: Trigger auf die steigende Flanke durch den Mittelwert, Start am linken Rand
        const vdiv = +p.vdiv, tdiv = p.tdiv * 1e-3, d = p.D / 100;
        const n = 1200, pts = [];
        const yMitte = SY + NY * DIV / 2;
        c.begrenzt = Math.abs(p.off) + p.A > UMAX;
        let summe = 0, summe2 = 0;
        const wert = (t) => BT.clamp(p.off + p.A * form(p.form, t / c.T, d), -UMAX, UMAX) * c.teiler;
        for (let i = 0; i <= n; i++) {
          const t = i / n * NX * tdiv;
          const v = wert(t);
          const y = BT.clamp(yMitte - v / vdiv * DIV, SY - 40, SY + NY * DIV + 40);
          pts.push((SX + i / n * NX * DIV).toFixed(1) + ',' + y.toFixed(1));
        }
        for (let i = 0; i < 1000; i++) { const v = wert(i / 1000 * c.T); summe += v; summe2 += v * v; }
        c.mittel = summe / 1000; c.eff = Math.sqrt(summe2 / 1000);
        c.effAC = Math.sqrt(Math.max(0, c.eff * c.eff - c.mittel * c.mittel));
        c.spitze = (Math.min(UMAX, p.off + p.A) - Math.max(-UMAX, p.off - p.A)) * c.teiler;
        c.uRi = p.A * (1 - c.teiler);
        c.pts = pts;
        c.spur.setAttribute('points', pts.join(' '));
        c.perioden = NX * tdiv / c.T;
        c.ausserhalb = Math.abs(p.off * c.teiler) + p.A * c.teiler > NY / 2 * vdiv;
        const y0 = BT.clamp(yMitte, SY + 6, SY + NY * DIV - 2);
        c.nullMarke.setAttribute('y', (y0 + 4).toFixed(1));
        BT.setText(c.ablenkung, BT.T(`CH1: ${String(p.vdiv).replace('.', ',')} V/Div · Zeit: ${String(p.tdiv).replace('.', ',')} ms/Div · Trigger: steigende Flanke`,
          `CH1: ${p.vdiv} V/div · time: ${p.tdiv} ms/div · trigger: rising edge`));
        BT.setText(c.hinweis, c.perioden > 60 ? BT.T('Zu viele Perioden auf dem Schirm – Zeitbasis verkleinern (weniger ms/Div)', 'Too many periods on screen – reduce the time base (fewer ms/div)')
          : c.perioden < 0.5 ? BT.T('Weniger als eine halbe Periode sichtbar – Zeitbasis vergrößern', 'Less than half a period visible – increase the time base')
            : c.ausserhalb ? BT.T('Signal ragt über den Schirm – größeren Ablenkfaktor (mehr V/Div) wählen', 'Signal goes off the screen – choose a larger deflection factor (more V/div)')
              : c.begrenzt ? BT.T('Offset plus Amplitude über 10 V: Der Generator begrenzt', 'Offset plus amplitude above 10 V: the generator clips')
                : BT.T(`Eine Periode = ${(1 / c.perioden * NX).toFixed(1).replace('.', ',')} Kästchen`, `One period = ${(1 / c.perioden * NX).toFixed(1)} divisions`));
      },
      update(c, dt) {
        // Der Strahl läuft in 2 s einmal über den Schirm (Zeitlupe), die Spur bleibt stehen.
        const anteil = (c.t / 2) % 1;
        const i = Math.min(c.pts.length - 1, Math.round(anteil * (c.pts.length - 1)));
        const [x, y] = c.pts[i].split(',');
        c.strahl.setAttribute('cx', x); c.strahl.setAttribute('cy', y);
        c.strahl.style.display = +y < SY || +y > SY + NY * DIV ? 'none' : '';
        c.quelle.sym.querySelector('circle').style.filter = `drop-shadow(0 0 ${(3 + 3 * Math.sin(c.t * 6)).toFixed(1)}px var(--kurve1))`;
        const p = c.p;
        c.anzeige(BT.T('Kurvenform', 'Waveform'), BT.T(NAMEN[p.form][0], NAMEN[p.form][1]));
        c.anzeige(BT.T('Frequenz f', 'Frequency f'), BT.fmt(c.f, 'Hz'));
        c.anzeige(BT.T('Periodendauer T', 'Period T'), BT.fmt(c.T, 's'));
        c.anzeige(BT.T('Spitze-Spitze am Oszilloskop', 'Peak-to-peak at the scope'), BT.fmt(c.spitze, 'V'), c.ausserhalb);
        c.anzeige(BT.T('Mittelwert (Gleichanteil)', 'Mean value (DC part)'), BT.fmt(c.mittel, 'V'));
        c.anzeige(BT.T('Effektivwert ohne Gleichanteil', 'RMS without DC part'), BT.fmt(c.effAC, 'V'));
        c.anzeige(BT.T('Effektivwert gesamt', 'Total RMS'), BT.fmt(c.eff, 'V'));
        c.anzeige(BT.T('Impulsdauer (nur Rechteck)', 'Pulse width (square only)'), p.form === 'rechteck' ? BT.fmt(c.T * p.D / 100, 's') : '–');
        c.anzeige(BT.T('Spannung am Ausgang', 'Voltage at the output'), p.abschluss ? BT.T('halbiert (50 Ω)', 'halved (50 Ω)') : BT.T('voll (1 MΩ)', 'full (1 MΩ)'), p.abschluss);
        c.anzeige(BT.T('Perioden auf dem Schirm', 'Periods on screen'), c.perioden < 100 ? c.perioden.toFixed(1).replace('.', BT.sprache === 'en' ? '.' : ',') : '> 100', c.perioden > 60 || c.perioden < 0.5);
      },
    }],
  });
})();
