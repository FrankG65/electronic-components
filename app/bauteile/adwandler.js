/* Bauteil: AD-/DA-Wandler */
(() => {
  const UREF = 3.3;        // Referenz des AD-Wandlers
  const UDA = 5;           // Referenz des R-2R-Netzwerks und HIGH-Pegel der PWM
  const F_SIG = 1000;      // Frequenz des Sinus im AD-Beispiel (1 kHz)
  const T_ANZ = 2e-3;      // dargestellte Zeit: 2 ms

  /** Masse-Symbol (DIN EN 60617-2) – lokal, die Bibliothek hat keins. Anschluss oben bei (x, y). */
  const masse = (s, x, y) => {
    const g = BT.el(s, 'g', { class: 'sym-masse' });
    BT.el(g, 'line', { x1: x - 14, y1: y, x2: x + 14, y2: y, class: 'draht dick' });
    for (let i = 0; i < 4; i++) BT.el(g, 'line', { x1: x - 9 + i * 7, y1: y + 2, x2: x - 15 + i * 7, y2: y + 10, class: 'draht duenn' });
    BT.anschluss(g, x, y);
    BT.hilfe(BT.treffer(g, x - 16, y - 4, 32, 18), BT.T('Masse (0 V)', 'Ground (0 V)'),
      BT.T('Bezugspunkt aller Spannungen in dieser Schaltung.', 'Reference point for all voltages in this circuit.'));
    return g;
  };

  BT.register({
    id: 'adwandler', name: 'AD-/DA-Wandler',
    kurz: 'Die Brücke zwischen analoger und digitaler Welt: Der AD-Wandler macht aus einer Spannung eine Zahl, der DA-Wandler aus einer Zahl eine Spannung.',
    suchwoerter: ['adc', 'dac', 'ad-wandler', 'da-wandler', 'analog-digital', 'digital-analog', 'ads1115', 'mcp4725', 'auflösung', 'abtastrate', 'quantisierung', 'r-2r', 'pwm', 'tastverhältnis', 'tiefpass'],
    symbol(svg) {
      BT.el(svg, 'rect', { x: 34, y: 18, width: 72, height: 64, rx: 4, class: 'symbol' });
      BT.el(svg, 'line', { x1: 34, y1: 82, x2: 106, y2: 18, class: 'draht duenn' });
      BT.el(svg, 'path', { d: 'M 40 40 q 6 -12 12 0 t 12 0', class: 'draht duenn', fill: 'none' });
      BT.text(svg, 88, 72, '#', 'beschr');
      BT.draht(svg, [[14, 50], [34, 50]]); BT.draht(svg, [[106, 50], [126, 50]]);
    },
    abschnitte: {
      aufbau: `
        <p>Sensoren, Mikrofone und Potentiometer liefern <b>analoge</b> Spannungen, die jeden beliebigen Wert annehmen können. Ein <a href="#mikrocontroller">Mikrocontroller</a> rechnet aber nur mit <b>Zahlen</b>. Dazwischen vermitteln zwei Bausteine:</p>
        <ul>
          <li>Der <b>AD-Wandler</b> (ADC, <i>analog-to-digital converter</i>) misst eine Spannung und gibt eine Zahl aus.</li>
          <li>Der <b>DA-Wandler</b> (DAC, <i>digital-to-analog converter</i>) macht aus einer Zahl wieder eine Spannung.</li>
        </ul>
        <p>Jeder Wandler braucht eine <b>Referenzspannung</b> U<sub>ref</sub> – den Maßstab, mit dem er vergleicht. Ein ADC mit 10 Bit und U<sub>ref</sub> = 5 V teilt den Bereich 0 … 5 V in 1024 Stufen; der Wert 512 bedeutet dann 2,5 V.</p>
        <p>Die wichtigsten Bauarten des ADC:</p>
        <ul>
          <li><b>Sukzessive Approximation</b> (SAR): Ein interner DAC und ein <a href="#opv">Komparator</a> probieren Bit für Bit vom höchsten zum niedrigsten aus – wie beim Zahlenraten mit „größer/kleiner“. Schnell und genau; so arbeiten die eingebauten ADCs der Mikrocontroller.</li>
          <li><b>Delta-Sigma</b>: tastet sehr oft mit nur einem Bit ab und mittelt digital. Langsam, aber sehr genau (16 bis 24 Bit) – etwa der <b>ADS1115</b>.</li>
          <li><b>Flash-Wandler</b>: ein Komparator für jede Stufe, alle gleichzeitig. Extrem schnell, aber aufwendig – für Oszilloskope und Funktechnik.</li>
        </ul>
        <p>Beim DAC sind das <b>R-2R-Netzwerk</b> aus nur zwei Widerstandswerten und die <b>Pulsweitenmodulation</b> (PWM) mit Tiefpass am verbreitetsten. Fertige DAC-Chips wie der <b>MCP4725</b> (12 Bit, I²C) erledigen alles in einem winzigen Gehäuse.</p>`,
      funktion: `
        <p><b>Abtasten:</b> Der ADC misst nicht dauernd, sondern in festen Abständen – mit der <b>Abtastrate</b> f<sub>A</sub>. Zwischen zwei Messungen hält eine Halteschaltung (<i>sample and hold</i>) den Wert fest. Damit ein Signal wieder herstellbar bleibt, muss nach dem <b>Abtasttheorem</b> (Nyquist-Shannon) mindestens doppelt so oft abgetastet werden, wie die höchste Frequenz im Signal beträgt. Eine CD tastet deshalb für Töne bis 20 kHz mit 44,1 kHz ab. Wird zu selten abgetastet, entstehen Scheinfrequenzen (<i>Aliasing</i>), die im Original nicht vorkommen.</p>
        <p><b>Quantisieren:</b> Jeder Messwert wird auf die nächstgelegene Stufe gerundet. Die Stufenhöhe heißt <b>LSB</b> (<i>least significant bit</i>, niederwertigstes Bit): U<sub>ref</sub> / 2<sup>n</sup>. Der Unterschied zwischen echtem und gerundetem Wert ist der <b>Quantisierungsfehler</b>; er liegt immer zwischen −½ und +½ LSB. Jedes zusätzliche Bit halbiert ihn.</p>
        <p class="merke">Ein AD-Wandler zerlegt das Signal zweimal: in der <b>Zeit</b> (Abtastrate) und in der <b>Höhe</b> (Auflösung in Bit). Beides zusammen entscheidet, wie genau das digitale Abbild ist.</p>
        <p><b>R-2R-Netzwerk:</b> Jedes Bit schaltet einen Widerstand 2R entweder an U<sub>ref</sub> (Bit = 1) oder an Masse (Bit = 0). Die Kette aus R und 2R teilt so geschickt, dass jedes Bit genau halb so viel zur Ausgangsspannung beiträgt wie das nächsthöhere. Ergebnis: U<sub>aus</sub> = Zahl · U<sub>ref</sub> / 2<sup>n</sup>. Man braucht nur zwei Widerstandswerte, die aber sehr genau zueinander passen müssen. Hinter dem Netzwerk sitzt meist ein <a href="#opv">Operationsverstärker</a> als Puffer, damit eine Last die Teilung nicht verfälscht.</p>
        <p><b>PWM:</b> Ein Mikrocontroller-Pin kann nur 0 V oder 5 V. Schaltet er aber schnell hin und her, kommt es auf den <b>Mittelwert</b> an. Das <b>Tastverhältnis</b> D (<i>duty cycle</i>) ist der Anteil der Periode, in dem der Ausgang HIGH ist: Bei D = 25 % beträgt der Mittelwert 25 % von 5 V = 1,25 V. Eine <a href="#led">LED</a> oder ein Motor mittelt von selbst; für eine echte Gleichspannung glättet ein <b>RC-Tiefpass</b> aus <a href="#widerstand">Widerstand</a> und <a href="#kondensator">Kondensator</a>. Je größer die Zeitkonstante τ = R · C gegenüber der PWM-Periode, desto kleiner die Restwelligkeit – desto langsamer folgt der Ausgang aber auch einer Änderung.</p>`,
      formeln: `
        <span class="formel">Stufenhöhe: &nbsp; 1 LSB = U<sub>ref</sub> / 2<sup>n</sup> &nbsp;&nbsp; (10 Bit, 5 V → 4,88 mV)</span>
        <span class="formel">ADC: &nbsp; Zahl = runden(U<sub>ein</sub> / U<sub>ref</sub> · 2<sup>n</sup>) &nbsp;&nbsp; DAC: &nbsp; U<sub>aus</sub> = Zahl · U<sub>ref</sub> / 2<sup>n</sup></span>
        <span class="formel">Quantisierungsfehler: &nbsp; |e| ≤ ½ LSB; &nbsp; Signal-Rausch-Abstand ≈ 6,02 dB · n + 1,76 dB</span>
        <span class="formel">Abtasttheorem: &nbsp; f<sub>A</sub> &gt; 2 · f<sub>max</sub></span>
        <span class="formel">PWM: &nbsp; D = t<sub>ein</sub> / T, &nbsp; U<sub>Mittel</sub> = D · U<sub>H</sub>; &nbsp; Welligkeit nach RC ≈ U<sub>H</sub> · D · (1 − D) · T / τ &nbsp; (für τ ≫ T)</span>
        <span class="formel">Grenzfrequenz des RC-Tiefpasses: &nbsp; f<sub>g</sub> = 1 / (2π · R · C)</span>
        <table>
          <tr><th>Baustein</th><th>Art</th><th>Auflösung</th><th>Geschwindigkeit</th><th>Besonderes</th></tr>
          <tr><td>ADS1115</td><td>ADC, Delta-Sigma</td><td>16 Bit</td><td>8 … 860 Messungen/s</td><td>I²C, 4 Eingänge, Verstärker ±0,256 … ±6,144 V</td></tr>
          <tr><td>MCP4725</td><td>DAC</td><td>12 Bit</td><td>≈ 6 µs Einschwingzeit</td><td>I²C, 2,7 … 5,5 V, Ausgang mit Puffer</td></tr>
          <tr><td>ATmega328P (eingebaut)</td><td>ADC, SAR</td><td>10 Bit</td><td>≈ 10 000 Messungen/s</td><td>6 Kanäle, U<sub>ref</sub> 5 V oder 1,1 V</td></tr>
          <tr><td>RP2040 (eingebaut)</td><td>ADC, SAR</td><td>12 Bit</td><td>500 000 Messungen/s</td><td>4 Kanäle, 3,3 V</td></tr>
          <tr><td>ESP32 (eingebaut)</td><td>ADC + 2 DAC</td><td>12 Bit / 8 Bit</td><td>bis 2 Mio. Messungen/s (DMA)</td><td>ADC merklich ungenau an den Rändern</td></tr>
          <tr><td>Arduino analogWrite</td><td>PWM</td><td>8 Bit (0 … 255)</td><td>490 Hz bzw. 980 Hz</td><td>braucht RC-Tiefpass für echte Gleichspannung</td></tr>
        </table>
        <p class="klein">Richtwerte. In den Animationen: ADC mit U<sub>ref</sub> = 3,3 V und einem 1-kHz-Sinus; DAC mit 4 Bit und U<sub>ref</sub> = 5 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Messen:</b> Temperatur mit <a href="#ntc">NTC</a>, Licht mit <a href="#ldr">LDR</a>, Drehwinkel mit <a href="#potentiometer">Potentiometer</a> – alles über einen ADC-Eingang</li>
          <li><b>Akku- und Netzteilüberwachung:</b> Spannung über einen Spannungsteiler messen</li>
          <li><b>Audio:</b> Mikrofon → ADC, Musikdatei → DAC → <a href="#audioverstaerker">Verstärker</a> → Lautsprecher (Smartphone, Soundkarte, CD-Spieler)</li>
          <li><b>Steuern:</b> DAC als einstellbare Spannung für Netzteile, Laborgeräte und Motorregler</li>
          <li><b>PWM:</b> LEDs dimmen, Motordrehzahl einstellen, Servos stellen – ganz ohne echten DAC</li>
          <li><b>Funk und Video:</b> sehr schnelle Wandler in Oszilloskopen, Software-Radios und Kameras</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> Fast jeder hat einen ADC eingebaut, viele auch PWM-Ausgänge; externe Wandler hängen per I²C oder SPI daran.</li>
          <li><b>Mit <a href="#opv">Operationsverstärker</a>:</b> passt das Sensorsignal vorher an den Eingangsbereich an und puffert den Ausgang eines R-2R-Netzwerks.</li>
          <li><b>Mit <a href="#widerstand">Widerstand</a> und <a href="#kondensator">Kondensator</a>:</b> als Tiefpass vor dem ADC gegen Aliasing und hinter der PWM zum Glätten.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a> oder <a href="#tl431">TL431</a>:</b> eine saubere, stabile Referenzspannung – jeder Fehler der Referenz steckt in jedem Messwert.</li>
          <li><b>Mit <a href="#potentiometer">Potentiometer</a>:</b> der einfachste Sensor überhaupt – Drehung wird zur Zahl.</li>
          <li><b>Mit <a href="#mosfet">MOSFET</a>:</b> verstärkt ein PWM-Signal für Motoren und LED-Streifen.</li>
        </ul>`,
    },
    sims: [{
      titel: 'AD-Wandler: aus Spannung werden Stufen',
      beschreibung: 'Ein Sinus mit 1 kHz (oder eine einstellbare Gleichspannung) wird abgetastet und auf die nächste Stufe gerundet. Wenige Bits ergeben grobe Treppen, mehr Bits feine. Senkst du die Abtastrate unter 2 kHz, geht die Form des Signals verloren. Unten siehst du den Quantisierungsfehler jeder Messung. In Zeitlupe: 2 ms dauern hier 4 s.',
      viewBox: '0 0 800 480',
      regler: [
        { id: 'bits', label: 'Auflösung', min: 2, max: 12, schritt: 1, wert: 3, format: v => BT.T(v + ' Bit', v + ' bits') },
        { id: 'fs', label: 'Abtastrate f_A', min: 2, max: 50, schritt: 1, wert: 12, format: v => BT.fmt(v * 1000, 'Hz') },
        { id: 'signal', label: 'Eingangssignal', typ: 'auswahl', wert: 'sinus', optionen: [['sinus', 'Sinus 1 kHz'], ['regler', 'Reglerspannung']] },
        { id: 'uein', label: 'Reglerspannung', min: 0, max: 3.3, schritt: 0.01, wert: 1.2, einheit: 'V' },
      ],
      setup(c) {
        const s = c.svg;
        // ---- Schaltung oben ----
        c.quelleG = BT.el(s, 'g');
        BT.draht(s, [[70, 60], [200, 60]]);
        BT.draht(s, [[70, 132], [200, 132]]);
        const b = BT.block(s, 200, 30, 140, 120, 'ADC', { ein: ['links', 0.25], gnd: ['links', 0.85], ref: ['oben', 0.5], aus: ['rechts', 0.5] },
          { titel: BT.T('AD-Wandler', 'A/D converter'),
            hilfeText: () => BT.T(`Tastet ${BT.fmt(c.p.fs * 1000, 'Hz')} oft ab und rundet auf eine von ${2 ** c.p.bits} Stufen zu je ${BT.fmt(c.lsb, 'V')}.`,
              `Samples ${BT.fmt(c.p.fs * 1000, 'Hz')} times per second and rounds to one of ${2 ** c.p.bits} steps of ${BT.fmt(c.lsb, 'V')} each.`) });
        BT.text(s, 270, 88, BT.T('Abtasten', 'sample'), 'klein-beschr');
        BT.text(s, 270, 106, BT.T('+ Runden', '+ round'), 'klein-beschr');
        BT.text(s, 212, 64, 'IN', 'klein-beschr', 'start');
        BT.text(s, 212, 136, 'GND', 'klein-beschr', 'start');
        BT.draht(s, [b.ref, [270, 18]]);
        BT.text(s, 276, 22, BT.T('U_ref = 3,3 V', 'U_ref = 3.3 V'), 'klein-beschr', 'start');
        BT.hilfe(BT.treffer(s, 262, 8, 110, 20), BT.T('Referenzspannung', 'Reference voltage'),
          BT.T('Der Maßstab des Wandlers: Die größte Zahl entspricht (fast) 3,3 V. Schwankt die Referenz, schwanken alle Messwerte mit.',
            'The yardstick of the converter: the largest number corresponds to (almost) 3.3 V. If the reference drifts, all readings drift with it.'));
        // Datenbus zu den Bits
        BT.draht(s, [b.aus, [392, 90]], 'draht dick');
        BT.el(s, 'line', { x1: 360, y1: 98, x2: 372, y2: 82, class: 'draht duenn' });
        c.busText = BT.text(s, 366, 76, '', 'klein-beschr');
        BT.el(s, 'rect', { x: 392, y: 58, width: 330, height: 64, rx: 8, class: 'graph-flaeche' });
        c.bitRect = []; c.bitText = [];
        for (let i = 0; i < 12; i++) {
          const x = 400 + i * 26.5;
          c.bitRect.push(BT.el(s, 'rect', { x, y: 66, width: 22, height: 26, rx: 3, class: 'flaeche' }));
          c.bitText.push(BT.text(s, x + 11, 85, '', 'beschr'));
        }
        c.zahlText = BT.text(s, 557, 112, '', 'klein-beschr');
        BT.text(s, 557, 48, BT.T('Ausgabe als Binärzahl (höchstes Bit links)', 'Output as binary number (most significant bit on the left)'), 'klein-beschr');
        BT.hilfe(BT.treffer(s, 392, 58, 330, 64), BT.T('Digitaler Ausgang', 'Digital output'),
          () => BT.T(`Die Zahl der markierten Messung: ${c.code} = ${c.code.toString(2).padStart(c.p.bits, '0')} (binär). Mit ${c.p.bits} Bit sind 0 … ${2 ** c.p.bits - 1} möglich.`,
            `The number of the marked sample: ${c.code} = ${c.code.toString(2).padStart(c.p.bits, '0')} (binary). With ${c.p.bits} bits, 0 … ${2 ** c.p.bits - 1} are possible.`));
        // ---- Diagramm: Signal und Treppe ----
        const g = BT.el(s, 'g', { class: 'graph' });
        c.P = { x: 80, y: 196, b: 680, h: 170 };
        const P = c.P;
        BT.el(g, 'rect', { x: P.x, y: P.y, width: P.b, height: P.h, class: 'graph-flaeche' });
        c.stufenG = BT.el(g, 'g');
        BT.text(g, P.x, P.y - 22, 'U in V', 'achse', 'start');
        BT.text(g, P.x, P.y - 6, BT.T('Eingangsspannung und gewandelter Wert', 'Input voltage and converted value'), 'graph-titel', 'start');
        BT.text(g, P.x + P.b - 6, P.y - 6, BT.T('gewandelt', 'converted'), 'legende kurve2', 'end');
        BT.text(g, P.x + P.b - 90, P.y - 6, BT.T('analog', 'analogue'), 'legende kurve1', 'end');
        BT.text(g, P.x - 4, P.y + 10, BT.T('3,3', '3.3'), 'achse', 'end');
        BT.text(g, P.x - 4, P.y + P.h, '0', 'achse', 'end');
        BT.text(g, P.x, P.y + P.h + 14, '0', 'achse', 'start');
        BT.text(g, P.x + P.b / 2, P.y + P.h + 14, '1', 'achse');
        BT.text(g, P.x + P.b, P.y + P.h + 14, '2', 'achse', 'end');
        BT.text(g, P.x + P.b, P.y + P.h + 28, 't in ms', 'achse', 'end');
        c.analog = BT.el(g, 'polyline', { class: 'kurve kurve1', fill: 'none' });
        c.treppe = BT.el(g, 'polyline', { class: 'kurve kurve2', fill: 'none' });
        c.punkteG = BT.el(g, 'g');
        c.cursor = BT.el(g, 'line', { y1: P.y, y2: P.y + P.h, class: 'nulllinie' });
        BT.hilfe(g, BT.T('Signal und Treppe', 'Signal and staircase'),
          () => BT.T(`Grün: die echte Spannung. Orange: was der Wandler daraus macht – ${c.n} Messungen in 2 ms, jede auf ${BT.fmt(c.lsb, 'V')} genau gerundet.`,
            `Green: the real voltage. Orange: what the converter makes of it – ${c.n} samples in 2 ms, each rounded to steps of ${BT.fmt(c.lsb, 'V')}.`));
        // ---- Diagramm: Quantisierungsfehler ----
        const g2 = BT.el(s, 'g', { class: 'graph' });
        c.E = { x: 80, y: 414, b: 680, h: 50 };
        const E = c.E;
        BT.el(g2, 'rect', { x: E.x, y: E.y, width: E.b, height: E.h, class: 'graph-flaeche' });
        BT.el(g2, 'line', { x1: E.x, x2: E.x + E.b, y1: E.y + E.h / 2, y2: E.y + E.h / 2, class: 'nulllinie' });
        BT.text(g2, E.x, E.y - 6, BT.T('Quantisierungsfehler je Messung (Rahmen = ±½ LSB)', 'Quantisation error per sample (frame = ±½ LSB)'), 'graph-titel', 'start');
        c.eMax = BT.text(g2, E.x - 4, E.y + 10, '', 'achse', 'end');
        c.eMin = BT.text(g2, E.x - 4, E.y + E.h, '', 'achse', 'end');
        c.fehlerG = BT.el(g2, 'g');
        BT.hilfe(g2, BT.T('Quantisierungsfehler', 'Quantisation error'),
          () => BT.T(`Abstand zwischen gerundetem und echtem Wert. Er bleibt innerhalb ±½ LSB = ±${BT.fmt(c.lsb / 2, 'V')} – mit jedem Bit mehr halbiert er sich.`,
            `Difference between rounded and real value. It stays within ±½ LSB = ±${BT.fmt(c.lsb / 2, 'V')} – every extra bit halves it.`));
        c.hinweis = BT.text(s, 557, 150, '', 'klein-beschr');
        c.modus = null; c.code = 0;
      },
      aenderung(c) {
        const s = c.svg, P = c.P, E = c.E;
        const n = c.p.bits, stufen = 2 ** n;
        c.lsb = UREF / stufen;
        const sinus = c.p.signal === 'sinus';
        const u = (t) => (sinus ? 1.65 + 1.2 * Math.sin(2 * Math.PI * F_SIG * t) : c.p.uein);
        c.u = u;
        c.quant = (v) => BT.clamp(Math.round(v / c.lsb), 0, stufen - 1);
        // Quelle neu zeichnen (Wechsel- oder Gleichspannung)
        if (c.modus !== c.p.signal) {
          c.modus = c.p.signal;
          c.quelleG.remove(); c.quelleG = BT.el(s, 'g');
          s.insertBefore(c.quelleG, s.firstChild);
          BT.zweipol(c.quelleG, 'quelle', 70, 60, 70, 132, { halb: 22, wechsel: sinus, hilfe: [BT.T('Signalquelle', 'Signal source'), ''],
            hilfeText: () => (c.p.signal === 'sinus' ? BT.T('Sinus mit 1 kHz zwischen 0,45 V und 2,85 V.', 'Sine wave at 1 kHz between 0.45 V and 2.85 V.')
              : BT.T(`Gleichspannung, eingestellt auf ${BT.fmt(c.p.uein, 'V')}.`, `DC voltage, set to ${BT.fmt(c.p.uein, 'V')}.`)) });
        }
        const xp = (t) => P.x + t / T_ANZ * P.b;
        const yp = (v) => P.y + P.h - BT.clamp(v / UREF, 0, 1) * P.h;
        // Analogkurve
        const pts = [];
        for (let i = 0; i <= 200; i++) { const t = T_ANZ * i / 200; pts.push(xp(t).toFixed(1) + ',' + yp(u(t)).toFixed(1)); }
        c.analog.setAttribute('points', pts.join(' '));
        // Stufenraster (nur bei wenigen Bits sichtbar)
        c.stufenG.innerHTML = '';
        if (n <= 5) for (let k = 1; k < stufen; k++) BT.el(c.stufenG, 'line', { x1: P.x, x2: P.x + P.b, y1: yp(k * c.lsb), y2: yp(k * c.lsb), class: 'gitter' });
        // Abtastwerte
        const fs = c.p.fs * 1000;
        c.n = Math.floor(T_ANZ * fs + 1e-9);
        c.proben = [];
        for (let k = 0; k < c.n; k++) {
          const t = (k + 0.25) / fs;
          const code = c.quant(u(t));
          c.proben.push({ t, code, v: u(t), e: code * c.lsb - u(t) });
        }
        c.punkteG.innerHTML = ''; c.fehlerG.innerHTML = '';
        const ye = (e) => E.y + E.h / 2 - BT.clamp(e / (c.lsb / 2), -1, 1) * (E.h / 2 - 2);
        c.punkte = c.proben.map(p => BT.el(c.punkteG, 'circle', { cx: xp(p.t).toFixed(1), cy: yp(p.code * c.lsb).toFixed(1), r: c.n > 60 ? 2 : 3.2, class: 'kurve2' }));
        for (const p of c.proben) {
          const x = xp(p.t).toFixed(1);
          BT.el(c.fehlerG, 'line', { x1: x, x2: x, y1: E.y + E.h / 2, y2: ye(p.e).toFixed(1), class: 'kurve kurve3' });
          BT.el(c.fehlerG, 'circle', { cx: x, cy: ye(p.e).toFixed(1), r: 2.2, class: 'kurve3' });
        }
        BT.setText(c.eMax, '+' + BT.fmt(c.lsb / 2, 'V', 2));
        BT.setText(c.eMin, '−' + BT.fmt(c.lsb / 2, 'V', 2));
        BT.setText(c.busText, String(n));
        for (let i = 0; i < 12; i++) c.bitRect[i].style.opacity = i < n ? '1' : '0.25';
        const nyq = fs <= 2 * F_SIG && sinus;
        BT.setText(c.hinweis, nyq ? BT.T('Abtasttheorem verletzt: f_A muss über 2 kHz liegen', 'Sampling theorem violated: f_A must be above 2 kHz')
          : BT.T('Jede Messung wird bis zur nächsten festgehalten', 'Each sample is held until the next one'));
        c.nyq = nyq;
      },
      update(c) {
        const P = c.P;
        // Zeitlupe: 2 ms Signal in 4 s
        const tau = (c.t / 2000) % T_ANZ;
        const xp = (t) => P.x + t / T_ANZ * P.b;
        const yp = (v) => P.y + P.h - BT.clamp(v / UREF, 0, 1) * P.h;
        c.cursor.setAttribute('x1', xp(tau).toFixed(1)); c.cursor.setAttribute('x2', xp(tau).toFixed(1));
        // Treppe bis zum Zeitpunkt tau aufbauen
        const pts = [];
        let akt = -1;
        c.proben.forEach((p, k) => {
          if (p.t > tau) return;
          akt = k;
          const ende = Math.min(k + 1 < c.proben.length ? c.proben[k + 1].t : T_ANZ, tau);
          const y = yp(p.code * c.lsb).toFixed(1);
          pts.push(xp(p.t).toFixed(1) + ',' + y, xp(ende).toFixed(1) + ',' + y);
        });
        c.treppe.setAttribute('points', pts.join(' '));
        c.punkte.forEach((pt, k) => { pt.style.opacity = k <= akt ? '1' : '0.15'; });
        const p = akt >= 0 ? c.proben[akt] : { code: 0, v: c.u(0), e: 0 };
        c.code = p.code;
        const bin = p.code.toString(2).padStart(c.p.bits, '0');
        for (let i = 0; i < 12; i++) {
          BT.setText(c.bitText[i], i < c.p.bits ? bin[i] : '');
          c.bitRect[i].style.fill = i < c.p.bits && bin[i] === '1' ? 'rgba(250,204,21,.6)' : '';
        }
        BT.setText(c.zahlText, BT.T(`Zahl ${p.code} von ${2 ** c.p.bits - 1}`, `Number ${p.code} of ${2 ** c.p.bits - 1}`));
        c.anzeige(BT.T('Auflösung', 'Resolution'), BT.T(`${c.p.bits} Bit = ${2 ** c.p.bits} Stufen`, `${c.p.bits} bits = ${2 ** c.p.bits} steps`));
        c.anzeige(BT.T('Stufenhöhe (1 LSB)', 'Step size (1 LSB)'), BT.fmt(c.lsb, 'V'));
        c.anzeige(BT.T('Messwert analog', 'Sample, analogue'), BT.fmt(p.v, 'V'));
        c.anzeige(BT.T('Ausgegebene Zahl', 'Output number'), p.code + ' = ' + bin);
        c.anzeige(BT.T('Zahl als Spannung', 'Number as voltage'), BT.fmt(p.code * c.lsb, 'V'));
        c.anzeige(BT.T('Quantisierungsfehler', 'Quantisation error'), BT.fmt(p.e, 'V'), Math.abs(p.e) > c.lsb / 2 + 1e-9);
        c.anzeige(BT.T('Messungen pro Periode', 'Samples per period'), c.p.signal === 'sinus' ? String(c.p.fs) : BT.T('– (Gleichspannung)', '– (DC voltage)'), c.nyq);
        c.anzeige(BT.T('Signal-Rausch-Abstand (Theorie)', 'Signal-to-noise ratio (theory)'), BT.fmt(6.02 * c.p.bits + 1.76, 'dB'));
      },
    }, {
      titel: 'DA-Wandler: R-2R-Netzwerk oder PWM',
      beschreibung: 'Aus einer Zahl von 0 bis 15 wird eine Spannung. Im R-2R-Netzwerk legt jedes Bit seinen Widerstand an 5 V oder an Masse – die Ausgangsspannung steigt in 16 gleichen Stufen. Bei der PWM schaltet ein Pin schnell zwischen 0 V und 5 V; das Tastverhältnis bestimmt den Mittelwert, und ein RC-Tiefpass glättet ihn. Vergrößere die Zeitkonstante und sieh, wie die Welligkeit schrumpft, der Ausgang aber träger wird. Die PWM läuft in Zeitlupe (eine Periode pro Sekunde).',
      viewBox: '0 0 800 480',
      regler: [
        { id: 'art', label: 'Verfahren', typ: 'auswahl', wert: 'r2r', optionen: [['r2r', 'R-2R-Netzwerk'], ['pwm', 'PWM mit RC-Tiefpass']] },
        { id: 'zahl', label: 'Zahl (4 Bit)', min: 0, max: 15, schritt: 1, wert: 10, format: v => v + ' = ' + v.toString(2).padStart(4, '0') },
        { id: 'tau', label: 'Zeitkonstante τ = R·C (nur PWM)', min: 0.1, max: 5, schritt: 0.1, wert: 1, format: v => BT.T(v.toFixed(1).replace('.', ','), v.toFixed(1)) + ' · T' },
      ],
      setup(c) {
        c.g = BT.el(c.svg, 'g'); c.modus = null; c.uc = 0; c.ph = 0;
        c.text = BT.text(c.svg, 20, 462, '', 'beschr', 'start');
      },
      aenderung(c) {
        c.D = c.p.zahl / 15;
        c.uR2R = c.p.zahl * UDA / 16;
        if (c.modus !== c.p.art) {
          c.modus = c.p.art;
          for (const f of Object.values(c.felder)) f.remove();
          c.felder = {};
          c.g.remove(); c.g = BT.el(c.svg, 'g');
          c.svg.insertBefore(c.g, c.svg.firstChild);
          if (c.p.art === 'r2r') zeichneR2R(c); else zeichnePWM(c);
        }
        if (c.p.art === 'r2r') {
          for (let i = 0; i < 4; i++) {
            const an = (c.p.zahl >> i) & 1;
            const x = 230 + 120 * i;
            c.hebel[i].setAttribute('x2', an ? x - 22 : x + 22);
            c.hebel[i].setAttribute('y2', 336);
            c.hebel[i].style.stroke = an ? 'var(--akzent2)' : '';
          }
          c.kl.setPunkt(c.p.zahl, c.uR2R);
        }
      },
      update(c, dt) {
        if (c.p.art === 'r2r') {
          BT.setText(c.uText, BT.fmt(c.uR2R, 'V'));
          BT.setText(c.text, BT.T(`U_aus = ${c.p.zahl} · 5 V / 16 = ${BT.fmt(c.uR2R, 'V')}`, `U_out = ${c.p.zahl} · 5 V / 16 = ${BT.fmt(c.uR2R, 'V')}`));
          c.anzeige(BT.T('Zahl', 'Number'), c.p.zahl + ' = ' + c.p.zahl.toString(2).padStart(4, '0'));
          c.anzeige(BT.T('Stufenhöhe (1 LSB)', 'Step size (1 LSB)'), BT.fmt(UDA / 16, 'V'));
          c.anzeige(BT.T('Ausgangsspannung', 'Output voltage'), BT.fmt(c.uR2R, 'V'));
          c.anzeige(BT.T('Größter Wert (15)', 'Largest value (15)'), BT.fmt(15 * UDA / 16, 'V'));
          c.anzeige(BT.T('Innenwiderstand am Ausgang', 'Output resistance'), 'R');
          return;
        }
        // PWM: Periode T = 1 s (Zeitlupe), RC-Glied numerisch
        const n = 20, h = dt / n;
        for (let k = 0; k < n; k++) {
          c.ph = (c.ph + h) % 1;
          c.pwm = c.ph < c.D ? UDA : 0;
          c.uc += (c.pwm - c.uc) * h / c.p.tau;
        }
        // Welligkeit im eingeschwungenen Zustand (exakt für ein RC-Glied erster Ordnung)
        const a = Math.exp(-c.D / c.p.tau), b = Math.exp(-(1 - c.D) / c.p.tau);
        const welle = UDA * (1 - a) * (1 - b) / (1 - a * b);
        c.graph.add(c.t, [c.pwm, c.uc, c.D * UDA]);
        BT.setText(c.uText, BT.fmt(c.uc, 'V'));
        BT.setText(c.text, BT.T(`D = ${c.p.zahl}/15 = ${Math.round(c.D * 100)} % → Mittelwert ${BT.fmt(c.D * UDA, 'V')}`, `D = ${c.p.zahl}/15 = ${Math.round(c.D * 100)} % → mean value ${BT.fmt(c.D * UDA, 'V')}`));
        c.anzeige(BT.T('Tastverhältnis D', 'Duty cycle D'), Math.round(c.D * 100) + ' %');
        c.anzeige(BT.T('Pin gerade', 'Pin right now'), BT.fmt(c.pwm, 'V'));
        c.anzeige(BT.T('Mittelwert D · 5 V', 'Mean value D · 5 V'), BT.fmt(c.D * UDA, 'V'));
        c.anzeige(BT.T('Spannung am Kondensator', 'Voltage across the capacitor'), BT.fmt(c.uc, 'V'));
        c.anzeige(BT.T('Welligkeit (eingeschwungen)', 'Ripple (steady state)'), BT.fmt(welle, 'V'), welle > 0.5);
        c.anzeige(BT.T('Zeitkonstante τ', 'Time constant τ'), BT.T(c.p.tau.toFixed(1).replace('.', ','), c.p.tau.toFixed(1)) + ' · T');
      },
    }],
  });

  /** R-2R-Netzwerk mit vier Umschaltern zeichnen. */
  function zeichneR2R(c) {
    const s = c.g;
    BT.text(s, 20, 40, BT.T('4-Bit-R-2R-Netzwerk', '4-bit R-2R ladder'), 'beschr', 'start');
    BT.text(s, 20, 62, BT.T('U_aus = Zahl · U_ref / 16', 'U_out = number · U_ref / 16'), 'klein-beschr', 'start');
    const xs = [230, 350, 470, 590];
    // Abschluss 2R
    BT.draht(s, [[230, 170], [130, 170], [130, 200]]);
    BT.zweipol(s, 'R', 130, 200, 130, 280, { halb: 22, hilfe: [BT.T('Abschlusswiderstand 2R', 'Terminating resistor 2R'), ''],
      hilfeText: BT.T('Schließt die Kette nach unten ab. Dadurch sieht jeder Knoten nach links genau 2R – die Voraussetzung für die saubere Halbierung.',
        'Terminates the ladder at the low end. Every node then sees exactly 2R to the left – the condition for clean halving.') });
    BT.text(s, 144, 244, '2R', 'klein-beschr', 'start');
    BT.draht(s, [[130, 280], [130, 410]]);
    c.hebel = [];
    xs.forEach((x, i) => {
      BT.knoten(s, x, 170);
      if (i < 3) {
        BT.zweipol(s, 'R', x, 170, xs[i + 1], 170, { halb: 22, hilfe: [BT.T('Längswiderstand R', 'Series resistor R'), ''],
          hilfeText: BT.T('Verbindet zwei Knoten der Kette. Zusammen mit den 2R-Zweigen halbiert er den Beitrag jedes Bits von Knoten zu Knoten.',
            'Connects two nodes of the ladder. Together with the 2R branches it halves the contribution of each bit from node to node.') });
        BT.text(s, x + 60, 156, 'R', 'klein-beschr');
      }
      BT.draht(s, [[x, 170], [x, 200]]);
      BT.zweipol(s, 'R', x, 200, x, 270, { halb: 22, hilfe: [BT.T(`Zweig 2R von Bit ${i}`, `2R branch of bit ${i}`), ''],
        hilfeText: () => BT.T(`Bit ${i} hat das Gewicht ${2 ** i}. Steht es auf 1, liefert es ${BT.fmt(2 ** i * UDA / 16, 'V')} zur Ausgangsspannung.`,
          `Bit ${i} has the weight ${2 ** i}. When it is 1, it contributes ${BT.fmt(2 ** i * UDA / 16, 'V')} to the output voltage.`) });
      BT.text(s, x + 14, 240, '2R', 'klein-beschr', 'start');
      BT.draht(s, [[x, 270], [x, 300]]);
      // Umschalter: Mitte bei (x, 300), Kontakt „1“ links an U_ref, Kontakt „0“ rechts an Masse
      const sg = BT.el(s, 'g');
      for (const p of [[x, 300], [x - 22, 336], [x + 22, 336]]) {
        BT.el(sg, 'circle', { cx: p[0], cy: p[1], r: 3, class: 'knoten' });
        BT.anschluss(sg, p[0], p[1]);
      }
      c.hebel.push(BT.el(sg, 'line', { x1: x, y1: 300, x2: x + 22, y2: 336, class: 'draht dick' }));
      BT.hilfe(BT.treffer(sg, x - 30, 296, 60, 46), BT.T(`Umschalter Bit ${i}`, `Changeover switch bit ${i}`),
        () => BT.T(`Bit ${i} = ${(c.p.zahl >> i) & 1}: Der 2R-Zweig liegt an ${(c.p.zahl >> i) & 1 ? 'U_ref = 5 V' : 'Masse'}. Im Chip ist das ein Transistorschalter.`,
          `Bit ${i} = ${(c.p.zahl >> i) & 1}: the 2R branch is connected to ${(c.p.zahl >> i) & 1 ? 'U_ref = 5 V' : 'ground'}. In the chip this is a transistor switch.`));
      BT.text(s, x - 32, 342, '1', 'klein-beschr', 'end');
      BT.text(s, x + 32, 342, '0', 'klein-beschr', 'start');
      BT.draht(s, [[x - 22, 336], [x - 22, 360]]);
      if (i > 0) BT.knoten(s, x - 22, 360);
      BT.draht(s, [[x + 22, 336], [x + 22, 410]]);
      BT.knoten(s, x + 22, 410);
      BT.text(s, x, 434, BT.T(`Bit ${i} (×${2 ** i})`, `bit ${i} (×${2 ** i})`), 'klein-beschr');
    });
    // U_ref-Schiene springt über die Masseleitungen der „0“-Kontakte
    BT.leitungsbruecke(s, [208, 360], [660, 360], xs.map(x => x + 22));
    BT.draht(s, [[130, 410], [660, 410]]);
    BT.zweipol(s, 'bat', 660, 360, 660, 410, { halb: 16, hilfeText: BT.T('Referenzspannung U_ref = 5 V. Alle Stufen sind Bruchteile davon.', 'Reference voltage U_ref = 5 V. All steps are fractions of it.') });
    BT.text(s, 684, 390, 'U_ref = 5 V', 'klein-beschr', 'start');
    BT.knoten(s, 180, 410);
    BT.draht(s, [[180, 410], [180, 428]]);
    masse(s, 180, 428);
    // Ausgang
    BT.draht(s, [[590, 170], [700, 170]]);
    const kl = BT.el(s, 'circle', { cx: 705, cy: 170, r: 5, class: 'symbol' });
    BT.anschluss(kl, 700, 170);
    BT.text(s, 705, 154, BT.T('U_aus', 'U_out'), 'beschr');
    c.uText = BT.text(s, 705, 200, '', 'gross-beschr');
    BT.hilfe(BT.treffer(s, 680, 140, 60, 70), BT.T('Ausgang', 'Output'),
      () => BT.T(`U_aus = ${c.p.zahl} · 5 V / 16 = ${BT.fmt(c.uR2R, 'V')} (ohne Last gemessen).`, `U_out = ${c.p.zahl} · 5 V / 16 = ${BT.fmt(c.uR2R, 'V')} (measured without load).`));
    c.kl = new BT.Kennlinie(s, { x: 440, y: 52, b: 220, h: 70, xmin: 0, xmax: 15, ymin: 0, ymax: 5, n: 300,
      xname: BT.T('Zahl', 'number'), yname: 'U in V', titel: BT.T('Zahl → Spannung', 'Number → voltage'),
      fn: x => Math.floor(x + 1e-9) * UDA / 16 });
  }

  /** PWM-Ausgang mit RC-Tiefpass zeichnen. */
  function zeichnePWM(c) {
    const s = c.g;
    BT.text(s, 20, 40, BT.T('PWM mit RC-Tiefpass', 'PWM with RC low-pass'), 'beschr', 'start');
    const b = BT.block(s, 60, 70, 140, 100, 'µC', { pwm: ['rechts', 0.4], gnd: ['unten', 0.5] },
      { titel: BT.T('Mikrocontroller', 'Microcontroller'),
        hilfeText: () => BT.T(`Sein Pin kann nur 0 V oder 5 V. Er ist ${Math.round(c.D * 100)} % der Zeit HIGH – das Tastverhältnis.`,
          `Its pin can only do 0 V or 5 V. It is HIGH ${Math.round(c.D * 100)} % of the time – the duty cycle.`) });
    BT.text(s, 130, 136, BT.T('PWM-Pin', 'PWM pin'), 'klein-beschr');
    BT.zweipol(s, 'R', b.pwm[0], b.pwm[1], 400, 110, { halb: 24, hilfe: [BT.T('Widerstand R des Tiefpasses', 'Resistor R of the low-pass'), ''],
      hilfeText: () => BT.T(`Zusammen mit C bildet er die Zeitkonstante τ = R · C = ${c.p.tau.toFixed(1).replace('.', ',')} · T.`, `Together with C it forms the time constant τ = R · C = ${c.p.tau.toFixed(1)} · T.`) });
    BT.text(s, 300, 92, 'R', 'beschr');
    BT.knoten(s, 400, 110);
    BT.zweipol(s, 'C', 400, 110, 400, 200, { halb: 14, hilfe: [BT.T('Kondensator C des Tiefpasses', 'Capacitor C of the low-pass'), ''],
      hilfeText: () => BT.T(`Lädt sich in den HIGH-Phasen auf und entlädt sich in den LOW-Phasen. Gerade ${BT.fmt(c.uc, 'V')}.`,
        `Charges during the HIGH phases and discharges during the LOW phases. Currently ${BT.fmt(c.uc, 'V')}.`) });
    BT.text(s, 420, 160, 'C', 'beschr', 'start');
    BT.draht(s, [[400, 200], [400, 220]]);
    BT.draht(s, [b.gnd, [130, 220], [400, 220]]);
    BT.knoten(s, 260, 220);
    BT.draht(s, [[260, 220], [260, 236]]);
    masse(s, 260, 236);
    BT.draht(s, [[400, 110], [540, 110]]);
    const kl = BT.el(s, 'circle', { cx: 545, cy: 110, r: 5, class: 'symbol' });
    BT.anschluss(kl, 540, 110);
    BT.text(s, 545, 94, BT.T('U_aus', 'U_out'), 'beschr');
    c.uText = BT.text(s, 562, 117, '', 'gross-beschr', 'start');
    BT.hilfe(BT.treffer(s, 530, 80, 130, 50), BT.T('Ausgang', 'Output'),
      () => BT.T(`Geglättete Spannung: ${BT.fmt(c.uc, 'V')}, der Mittelwert ist ${BT.fmt(c.D * UDA, 'V')}.`, `Smoothed voltage: ${BT.fmt(c.uc, 'V')}, the mean value is ${BT.fmt(c.D * UDA, 'V')}.`));
    c.graph = new BT.Zeitgraph(s, { x: 80, y: 300, b: 680, h: 130, spanne: 4, ymin: 0, ymax: 5.5, ymaxText: BT.T('5,5 V', '5.5 V'), yminText: '0 V',
      titel: BT.T('Pin und Ausgang', 'Pin and output'),
      kurven: [{ klasse: 'kurve2', name: BT.T('PWM-Pin', 'PWM pin') }, { klasse: 'kurve1', name: BT.T('nach RC', 'after RC') }, { klasse: 'kurve3', name: BT.T('Mittelwert', 'mean') }] });
  }
})();
