/* Bauteil: Piezo-Summer (Piezoschallgeber) */
(() => {
  const F0 = 4000;          // Resonanzfrequenz der Scheibe
  const Q = 10;             // Güte der mechanischen Resonanz
  const L_REF = 85;         // Schalldruckpegel in 10 cm bei Resonanz und 5 V Rechteck (Richtwert)
  const CP = 20e-9;         // Kapazität der Piezoscheibe
  const RV = 100;           // Vorwiderstand im Summerbetrieb
  const RM = 1e6;           // Messwiderstand im Sensorbetrieb
  const U_JE_N = 2;         // Sensor: Spitzenspannung je Newton Klopfkraft (Richtwert)

  const H = (f) => { const x = f / F0; return 1 / Math.sqrt((1 - x * x) ** 2 + (x / Q) ** 2); };
  // Ein Rechteck enthält die ungeraden Oberwellen 1, 3, 5 … mit den Anteilen 1, 1/3, 1/5 …
  const OBER = [1, 3, 5];
  const phi = (f) => { const x = f / F0; return Math.atan2(x / Q, 1 - x * x); };   // Nacheilen der Bewegung
  const hSumme = (f) => Math.sqrt(OBER.reduce((a, n) => a + (H(n * f) / n) ** 2, 0));
  const H_RES = hSumme(F0);
  const pegel = (f, U) => L_REF + 20 * Math.log10(U / 5) + 20 * Math.log10(hSumme(f) / H_RES);
  const fd = (f) => 0.5 * Math.sqrt(f / 500);     // Zeitlupe: aus kHz werden etwa 1 … 2 Hz

  const zahl = (v, n = 1) => { const s = Math.abs(v).toFixed(n); return BT.sprache === 'en' ? s : s.replace('.', ','); };
  const db = (v) => (Math.abs(v) < 0.05 ? '±' : v > 0 ? '+' : '−') + zahl(v) + ' dB';

  /** Piezoelektrischer Kristall mit zwei Elektroden (DIN EN 60617), senkrecht zwischen (x, y1) und (x, y2). */
  function piezoSym(s, x, y1, y2, opt = {}) {
    const g = BT.el(s, 'g', { class: 'sym-piezo' });
    const ym = (y1 + y2) / 2;
    BT.el(g, 'line', { x1: x, y1, x2: x, y2: ym - 22, class: 'draht' });
    BT.el(g, 'line', { x1: x, y1: ym + 22, x2: x, y2, class: 'draht' });
    BT.el(g, 'line', { x1: x - 26, y1: ym - 22, x2: x + 26, y2: ym - 22, class: 'draht dick' });
    BT.el(g, 'line', { x1: x - 26, y1: ym + 22, x2: x + 26, y2: ym + 22, class: 'draht dick' });
    const koerper = BT.el(g, 'rect', { x: x - 28, y: ym - 12, width: 56, height: 24, class: 'symbol' });
    BT.anschluss(g, x, y1); BT.anschluss(g, x, y2);
    BT.hilfe(BT.treffer(g, x - 32, ym - 28, 64, 56), opt.titel, opt.hilfeText);
    return { g, koerper, a: [x, y1], b: [x, y2] };
  }

  /** Rechteckgenerator: Kreis mit Rechteck-Kurvenform; Anschlüsse oben und unten. */
  function rechteckSym(s, x, y, r = 24, opt = {}) {
    const g = BT.el(s, 'g', { class: 'sym-generator' });
    BT.el(g, 'circle', { cx: x, cy: y, r, class: 'symbol' });
    BT.el(g, 'path', { d: `M ${x - 15} ${y + 7} L ${x - 15} ${y - 7} L ${x - 5} ${y - 7} L ${x - 5} ${y + 7} L ${x + 5} ${y + 7} L ${x + 5} ${y - 7} L ${x + 15} ${y - 7}`,
      fill: 'none', style: 'stroke:var(--draht);stroke-width:2' });
    const oben = [x, y - r], unten = [x, y + r];
    BT.anschluss(g, ...oben); BT.anschluss(g, ...unten);
    BT.hilfe(BT.treffer(g, x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8), opt.titel, opt.hilfeText);
    return { g, oben, unten };
  }

  BT.register({
    id: 'piezo', name: 'Piezo-Summer',
    kurz: 'Eine Keramikscheibe, die sich unter Spannung verbiegt und piept – und die umgekehrt Spannung erzeugt, wenn man auf sie klopft.',
    suchwoerter: ['piezo', 'summer', 'buzzer', 'piepser', 'piezoelektrisch', 'piezoeffekt', 'schallgeber', 'klopfsensor', 'pzt', 'resonanz', 'feuerzeug'],
    symbol(svg) {
      BT.draht(svg, [[15, 50], [58, 50]]); BT.draht(svg, [[102, 50], [145, 50]]);
      BT.el(svg, 'line', { x1: 58, y1: 24, x2: 58, y2: 76, class: 'draht dick' });
      BT.el(svg, 'line', { x1: 102, y1: 24, x2: 102, y2: 76, class: 'draht dick' });
      BT.el(svg, 'rect', { x: 68, y: 22, width: 24, height: 56, class: 'symbol' });
    },
    abschnitte: {
      aufbau: `
        <p>Das Herz eines Piezo-Summers ist eine <b>Biegescheibe</b>: eine dünne <b>Messingscheibe</b> (Ø 12 … 35 mm, etwa 0,2 mm dick), auf die eine kleinere Scheibe aus <b>Piezokeramik</b> geklebt ist. Die Keramik ist meist Blei-Zirkonat-Titanat, kurz <b>PZT</b>, und trägt oben eine aufgedampfte <b>Silberelektrode</b>. Die Messingscheibe ist die zweite Elektrode. Zwei Drähte genügen – rot an die Keramik, schwarz ans Messing.</p>
        <p>Damit der Ton laut wird, sitzt die Scheibe in einem kleinen Kunststoffgehäuse mit Schallöffnung. Gehäuse und Luftvolumen sind so bemessen, dass sie zusammen mit der Scheibe eine kräftige <b>Resonanz</b> haben, meist zwischen 2 und 5 kHz – genau dort, wo das Ohr am empfindlichsten ist.</p>
        <ul>
          <li><b>Passiver Piezo (Schallgeber, „Transducer“):</b> nur Scheibe und Gehäuse. Er macht nur dann einen Ton, wenn man ihm eine Wechsel- oder Rechteckspannung der gewünschten Frequenz liefert – zum Beispiel von einem <a href="#mikrocontroller">Mikrocontroller</a> oder einem <a href="#ne555">NE555</a>. Dafür kann er Melodien spielen.</li>
          <li><b>Aktiver Summer (Buzzer):</b> enthält zusätzlich einen kleinen <b>Oszillator</b> mit <a href="#transistor">Transistor</a>. Er piept, sobald Gleichspannung anliegt – ein Ton, fest eingestellt, Polung beachten (Pluspol meist am längeren Bein oder mit „+“ markiert).</li>
        </ul>
        <p>Für Dreipol-Summer hat die Keramik eine kleine zusätzliche <b>Rückkopplungselektrode</b>: Über sie regelt der eingebaute Oszillator die Frequenz selbst genau auf die Resonanz der Scheibe.</p>`,
      funktion: `
        <p>Piezokeramik ist <b>piezoelektrisch</b> („piezein“, griechisch: drücken). In ihren Kristallen sind positive und negative Ladungen leicht gegeneinander verschoben; bei der Herstellung wurden diese winzigen Dipole durch ein starkes Feld alle gleich ausgerichtet (<b>Polarisation</b>).</p>
        <ol>
          <li><b>Inverser Piezoeffekt – Spannung macht Bewegung:</b> Legt man eine Spannung an, zieht sich die Keramik in der Fläche zusammen oder dehnt sich aus. Weil sie fest auf dem Messing klebt, das seine Größe behält, biegt sich die ganze Scheibe – wie ein Bimetall. Eine Rechteckspannung lässt sie im Takt hin- und herschnappen, die Scheibe drückt auf die Luft: ein Ton.</li>
          <li><b>Direkter Piezoeffekt – Bewegung macht Spannung:</b> Verbiegt man die Scheibe, verschieben sich die Ladungen, und an den Elektroden entsteht eine Spannung. Ein kräftiger Schlag liefert einige Volt bis über zehn Volt. So arbeiten Klopfsensoren, elektronische Trommeln und der Funke im Gasfeuerzeug (dort mit Tausenden Volt aus einem harten Schlag auf einen kleinen Kristall).</li>
        </ol>
        <p><b>Resonanz:</b> Die Scheibe ist ein mechanischer Schwinger mit einer Eigenfrequenz. Wird sie genau mit dieser Frequenz angetrieben, schaukelt sich die Bewegung auf, und der Ton wird viel lauter – typisch 20 … 30 dB mehr als weit daneben. Ein passiver Piezo klingt deshalb bei 4 kHz kräftig, bei 500 Hz nur dünn. Bei einem Rechteck gibt es eine Besonderheit: Es enthält auch die dreifache und fünffache Frequenz. Bei einem Drittel der Resonanzfrequenz (etwa 1,3 kHz) regt die dritte Oberwelle die Resonanz an – dort gibt es einen kleinen Nebengipfel, bei einem Fünftel einen noch kleineren.</p>
        <p>Auch der Takt der Bewegung verrät die Resonanz: Weit unterhalb folgt die Scheibe der Spannung sofort, genau in der Resonanz eilt sie um eine Viertelperiode (90°) nach, weit oberhalb schwingt sie gegenphasig.</p>
        <p class="merke">Elektrisch ist ein Piezo kein Widerstand, sondern ein <a href="#kondensator">Kondensator</a> von etwa 10 … 30 nF. Gleichspannung verbiegt ihn nur einmal – Ton entsteht erst durch Wechselspannung. Und weil er als Sensor viele Volt erzeugen kann, braucht ein Mikrocontroller-Eingang Schutz.</p>`,
      formeln: `
        <span class="formel">f<sub>0</sub> = Resonanzfrequenz, für passive Summer meist 2 … 5 kHz (hier 4 kHz)</span>
        <span class="formel">H(f) = 1 / √((1 − (f/f<sub>0</sub>)²)² + (f/(f<sub>0</sub>·Q))²) &nbsp;&nbsp; (Resonanzkurve, Güte Q ≈ 10)</span>
        <span class="formel">Rechteck = Grundwelle + ⅓ · 3. Oberwelle + ⅕ · 5. Oberwelle + … &nbsp;&nbsp; (Grundwelle: 2U/π Scheitelwert)</span>
        <span class="formel">L ≈ L<sub>ref</sub> + 20 · lg(U / U<sub>ref</sub>) &nbsp;&nbsp; (doppelte Spannung = +6 dB)</span>
        <span class="formel">I<sub>mittel</sub> ≈ C · U · f &nbsp;&nbsp; (Umladestrom des Kondensators)</span>
        <span class="formel">Sensor: U = Q / C &nbsp;&nbsp; (erzeugte Ladung geteilt durch Kapazität)</span>
        <table>
          <tr><th>Kennwert</th><th>passiver Piezo (z. B. Murata PKM17EPP-4001)</th><th>aktiver Summer (typisch, 5 V)</th><th>Piezo-Biegescheibe Ø 27 mm</th></tr>
          <tr><td>Resonanzfrequenz</td><td>4,0 kHz</td><td>2,3 … 4 kHz (fest)</td><td>4,6 kHz ± 0,5 kHz</td></tr>
          <tr><td>Ansteuerung</td><td>Rechteck 3 … 25 V<sub>ss</sub></td><td>Gleichspannung 3 … 24 V</td><td>Wechselspannung bis 30 V<sub>ss</sub></td></tr>
          <tr><td>Schalldruck</td><td>≥ 72 dB in 10 cm (3 V<sub>ss</sub> Rechteck)</td><td>85 … 95 dB in 10 cm</td><td>– (ohne Gehäuse leise)</td></tr>
          <tr><td>Kapazität</td><td>≈ 7 nF</td><td>–</td><td>≈ 20 nF</td></tr>
          <tr><td>Strom</td><td>&lt; 1 mA</td><td>10 … 30 mA</td><td>&lt; 1 mA</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: f<sub>0</sub> = 4 kHz, Q = 10, 85 dB in 10 cm bei 5 V Rechteck, C = 20 nF, Vorwiderstand 100 Ω; Sensor an 1 MΩ mit etwa 2 V je Newton Klopfkraft.</p>`,
      anwendungen: `
        <ul>
          <li><b>Signaltöne</b> in Haushaltsgeräten, Weckern, Rauchmeldern, Kassen und Rechnern</li>
          <li><b>Melodien und Töne</b> mit dem Mikrocontroller (z. B. <code>tone()</code> beim Arduino) über einen passiven Piezo</li>
          <li><b>Alarmgeber</b> und Rückfahrwarner – aktive Summer mit Gleichspannung</li>
          <li><b>Klopf- und Erschütterungssensoren:</b> Türklopfer, elektronische Schlagzeug-Pads, Klopfsensor im Automotor</li>
          <li><b>Zündung:</b> Piezofeuerzeug und Gasanzünder erzeugen den Funken mit einem Schlag auf einen Kristall</li>
          <li><b>Ultraschall:</b> Abstandssensoren und Ultraschallreiniger arbeiten mit Piezoschwingern bei 40 kHz und mehr</li>
          <li><b>Tonabnehmer</b> für Akustikgitarren unter dem Steg</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> Ein Pin liefert die Rechteckspannung direkt; ein Vorwiderstand von 100 … 1000 Ω begrenzt die Stromspitzen beim Umladen der Kapazität.</li>
          <li><b>Mit <a href="#ne555">NE555</a>:</b> als einfacher Tongenerator für einen passiven Piezo; mit R und C wird die Frequenz auf die Resonanz gelegt.</li>
          <li><b>Mit <a href="#transistor">Transistor</a> oder <a href="#hbruecke">H-Brücke</a>:</b> für mehr Lautstärke; die H-Brücke legt die Spannung abwechselnd in beiden Richtungen an und verdoppelt so den Spannungshub (+6 dB).</li>
          <li><b>Mit <a href="#spule">Spule</a>:</b> Eine Spule parallel zum Piezo bildet mit dessen Kapazität einen Schwingkreis und erzeugt beim Abschalten hohe Spannungsspitzen – das macht ihn deutlich lauter.</li>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> Als Sensor braucht der Piezo einen Widerstand von etwa 1 MΩ parallel, damit die Ladung abfließen kann und der Eingang nicht „schwebt“.</li>
          <li><b>Mit <a href="#zdiode">Z-Diode</a> oder Schutzdioden:</b> begrenzen die Spannung eines Klopfsensors, bevor sie den <a href="#adwandler">A/D-Wandler</a> erreicht.</li>
          <li><b>Mit <a href="#quarz">Schwingquarz</a>:</b> derselbe Effekt, aber als extrem genauer Frequenzgeber statt als Schallquelle.</li>
          <li><b>Im Vergleich zum <a href="#lautsprecher">Lautsprecher</a>:</b> Piezos sind flach, sparsam und laut bei ihrer Resonanz, geben aber tiefe Töne und Musik nur schlecht wieder.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Piezo-Scheibe: Summer und Sensor',
      beschreibung: 'Im Betrieb als Summer treibt eine Rechteckspannung die Scheibe an, und sie biegt sich im Takt (stark übertrieben und in Zeitlupe). Verändere die Frequenz und beobachte in der Resonanzkurve, wie laut es wird – bei 4 kHz ist der Ausschlag am größten. Als Sensor kehrt sich alles um: Ein Klopfen verbiegt die Scheibe, sie klingt bei ihrer Resonanz nach und erzeugt dabei eine Spannung.',
      viewBox: '0 0 800 560',
      regler: [
        { id: 'modus', label: 'Betriebsart', typ: 'auswahl', wert: 'summer',
          optionen: [['summer', 'Summer'], ['sensor', 'Sensor (Klopfen)']] },
        { id: 'f', label: 'Frequenz der Rechteckspannung', min: 500, max: 8000, schritt: 50, wert: 4000, einheit: 'Hz', aktivWenn: (p) => p.modus === 'summer' },
        { id: 'U', label: 'Spannung (Rechteck 0 … U)', min: 1, max: 12, schritt: 0.5, wert: 5, einheit: 'V', aktivWenn: (p) => p.modus === 'summer' },
        { id: 'F', label: 'Klopfkraft', min: 0.5, max: 10, schritt: 0.5, wert: 3, einheit: 'N', aktivWenn: (p) => p.modus === 'sensor' },
        { id: 'klopf', label: 'Auf die Scheibe klopfen', typ: 'knopf', text: 'Klopfen', aktivWenn: (p) => p.modus === 'sensor' },
      ],
      setup(c) {
        const s = c.svg; c.phase = 0; c.klopfT = -10; c.w = 0; c.u = 0; c.modusGezeichnet = null;
        // ---- Schallwellen über der Scheibe ----
        c.boegen = [];
        for (let i = 0; i < 5; i++) c.boegen.push(BT.el(s, 'path', { fill: 'none', style: 'stroke:var(--kurve1);stroke-width:3;stroke-linecap:round' }));
        // ---- Halterung ----
        BT.el(s, 'rect', { x: 70, y: 232, width: 340, height: 12, rx: 3, class: 'metall' });
        BT.el(s, 'rect', { x: 84, y: 202, width: 12, height: 30, class: 'metall' });
        BT.el(s, 'rect', { x: 384, y: 202, width: 12, height: 30, class: 'metall' });
        // ---- Biegescheibe (wird in jedem Bild neu geformt) ----
        c.messing = BT.el(s, 'path', { style: 'fill:#d4a72c;stroke:var(--draht);stroke-width:1.2' });
        c.keramik = BT.el(s, 'path', { style: 'stroke:var(--draht);stroke-width:1.2' });
        c.silber = BT.el(s, 'path', { fill: 'none', style: 'stroke:#cbd5e1;stroke-width:2.5' });
        BT.hilfe(BT.treffer(s, 140, 170, 200, 36), BT.T('Piezokeramik (PZT)', 'Piezo ceramic (PZT)'),
          () => (c.p.modus === 'summer'
            ? BT.T(`Liegt gerade ${c.u > 0 ? BT.fmt(c.u, 'V') : '0 V'} an. Mit Spannung zieht sich die Keramik in der Fläche zusammen – weil sie auf dem Messing klebt, biegt sich die Scheibe.`,
              `Currently ${c.u > 0 ? BT.fmt(c.u, 'V') : '0 V'} applied. With voltage the ceramic contracts across its surface – because it is glued to the brass, the disc bends.`)
            : BT.T(`Wird die Scheibe verbogen, verschieben sich die Ladungen im Kristall: Gerade entstehen ${BT.fmt(c.u, 'V')}.`,
              `When the disc is bent, the charges in the crystal shift: right now it produces ${BT.fmt(c.u, 'V')}.`)));
        BT.hilfe(BT.treffer(s, 84, 206, 312, 26), BT.T('Messingscheibe', 'Brass disc'),
          BT.T('Trägt die Keramik und ist zugleich die zweite Elektrode. Sie ist am Rand gehalten; in der Mitte ist der Ausschlag am größten.',
            'Carries the ceramic and is also the second electrode. It is held at the rim; the deflection is largest in the centre.'));
        BT.text(s, 140, 268, BT.T('Messingscheibe', 'brass disc'), 'klein-beschr');
        BT.text(s, 330, 268, BT.T('Piezokeramik (PZT)', 'piezo ceramic (PZT)'), 'klein-beschr');
        BT.text(s, 240, 290, BT.T('Biegung stark übertrieben', 'bending greatly exaggerated'), 'klein-beschr');
        // ---- Klopfen ----
        c.klopfer = BT.el(s, 'g');
        BT.el(c.klopfer, 'path', { d: 'M 240 70 L 240 132', style: 'stroke:var(--akzent2);stroke-width:5;stroke-linecap:round' });
        BT.el(c.klopfer, 'path', { d: 'M 240 152 L 228 128 L 252 128 Z', style: 'fill:var(--akzent2)' });
        c.klopfText = BT.text(c.klopfer, 262, 104, BT.T('Klopfen!', 'Knock!'), 'beschr', 'start');
        // ---- Schaltung (wechselt mit der Betriebsart) ----
        c.schaltung = BT.el(s, 'g');
        c.status = BT.text(s, 400, 318, '', 'beschr');
        c.graphen = BT.el(s, 'g');
        // ---- Resonanzkurve ----
        c.kl = new BT.Kennlinie(s, { x: 590, y: 372, b: 180, h: 148, xmin: 0.5, xmax: 8, ymin: 30, ymax: 100,
          titel: BT.T('Resonanzkurve', 'Resonance curve'), xname: BT.T('f in kHz', 'f in kHz'), yname: BT.T('L in dB (10 cm)', 'L in dB (10 cm)'), fn: () => 0,
          hilfe: BT.T('Schalldruckpegel in 10 cm Abstand über der Frequenz der Rechteckspannung. Der Gipfel liegt bei der Resonanzfrequenz 4 kHz, ein kleiner Nebengipfel bei einem Drittel davon (3. Oberwelle des Rechtecks).',
            'Sound pressure level at 10 cm versus the frequency of the square wave. The peak is at the resonant frequency of 4 kHz, a small side peak at one third of it (3rd harmonic of the square wave).') });
        for (const k of [2, 4, 6]) {
          BT.el(c.kl.g, 'line', { x1: c.kl.xp(k), x2: c.kl.xp(k), y1: 372, y2: 520, class: 'gitter' });
          BT.text(c.kl.g, c.kl.xp(k), 516, String(k), 'achse');
        }
        for (const v of [40, 60, 80]) BT.text(c.kl.g, 586, c.kl.yp(v) + 4, String(v), 'achse', 'end');
      },
      aenderung(c, id) {
        if (id === 'klopf') c.klopfT = c.t;
        if (c.modusGezeichnet !== c.p.modus) zeichne(c);
        const sensor = c.p.modus === 'sensor';
        const f = sensor ? F0 : c.p.f;
        c.fd = fd(f);
        c.L = pegel(f, c.p.U);
        c.rel = 20 * Math.log10(hSumme(f) / H_RES);
        c.gewicht = OBER.map(n => H(n * f) / n);
        c.phasen = OBER.map(n => phi(n * f));
        c.gSumme = c.gewicht.reduce((a, b) => a + b, 0);
        c.hub = 3 + 23 * BT.clamp((c.L - 40) / 55, 0, 1);
        c.upk = U_JE_N * c.p.F;
        c.kl.setFn((x) => pegel(x * 1000, c.p.U));
        c.kl.setPunkt(f / 1000, c.L);
        if (!sensor) BT.setText(c.genText, BT.T(`0/${zahl(c.p.U, c.p.U % 1 ? 1 : 0)} V · ${BT.fmt(c.p.f, 'Hz')}`, `0/${zahl(c.p.U, c.p.U % 1 ? 1 : 0)} V · ${BT.fmt(c.p.f, 'Hz')}`));
      },
      update(c, dt) {
        const sensor = c.p.modus === 'sensor';
        c.phase = (c.phase + c.fd * dt) % 1;
        let w, u;
        if (!sensor) {
          // Antwort der Scheibe auf das Rechteck: Grundwelle und Oberwellen, jede mit ihrer Resonanzverstärkung
          let sum = 0;
          OBER.forEach((n, i) => { sum += c.gewicht[i] * Math.sin(2 * Math.PI * n * c.phase - c.phasen[i]); });
          w = c.hub * sum / c.gSumme;
          u = c.phase < 0.5 ? c.p.U : 0;
        } else {
          if (c.t - c.klopfT > 5) c.klopfT = c.t;          // regelmäßig von selbst klopfen
          const tau = c.t - c.klopfT;
          const ab = Math.exp(-tau / 1.4) * Math.sin(2 * Math.PI * fd(F0) * tau);
          w = -(4 + 22 * c.p.F / 10) * ab;
          u = -c.upk * ab;
          c.klopfer.style.opacity = tau < 0.35 ? '1' : '0';
          c.klopfer.setAttribute('transform', `translate(0,${(tau < 0.35 ? -20 + 20 * Math.min(1, tau / 0.12) : 0).toFixed(1)})`);
        }
        if (!sensor) c.klopfer.style.opacity = '0';
        c.w = w; c.u = u;
        formeScheibe(c, w, sensor ? Math.abs(u) / 20 : u / 12);
        // Schallwellen nur im Summerbetrieb
        const st = sensor ? 0 : 0.15 + 0.85 * BT.clamp((c.L - 40) / 55, 0, 1);
        const lam = 30 + 70 * (8000 - BT.clamp(c.p.f, 500, 8000)) / 7500;
        c.boegen.forEach((b, i) => {
          const r = 34 + lam * ((c.phase % 1) + i);
          if (r > 150 || st === 0) { b.setAttribute('d', ''); return; }
          const a1 = -Math.PI * 0.75, a2 = -Math.PI * 0.25;
          b.setAttribute('d', `M ${(240 + r * Math.cos(a1)).toFixed(1)} ${(176 + r * Math.sin(a1)).toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(240 + r * Math.cos(a2)).toFixed(1)} ${(176 + r * Math.sin(a2)).toFixed(1)}`);
          b.style.opacity = (st * (1 - r / 170)).toFixed(2);
        });
        c.g1.add(c.t, [u]);
        c.g2.add(c.t, [w / 26]);
        if (!sensor) {
          const nah = Math.abs(c.p.f - F0) <= 250;
          BT.setText(c.status, nah ? BT.T('In Resonanz: Die Scheibe schwingt am stärksten – laut', 'At resonance: the disc vibrates most strongly – loud')
            : Math.abs(c.p.f - F0 / 3) <= 150 ? BT.T('Nebengipfel: Die 3. Oberwelle des Rechtecks trifft die Resonanz', 'Side peak: the 3rd harmonic of the square wave hits the resonance')
              : BT.T('Neben der Resonanz: kleiner Ausschlag – leiser', 'Away from resonance: small deflection – quieter'));
          c.anzeige(BT.T('Frequenz', 'Frequency'), BT.fmt(c.p.f, 'Hz'));
          c.anzeige(BT.T('Resonanzfrequenz', 'Resonant frequency'), BT.fmt(F0, 'Hz'));
          c.anzeige(BT.T('Schalldruckpegel in 10 cm', 'Sound pressure level at 10 cm'), zahl(c.L) + ' dB');
          c.anzeige(BT.T('gegenüber der Resonanz', 'relative to resonance'), db(c.rel), c.rel < -15);
          c.anzeige(BT.T('Ladestromspitze (100 Ω)', 'Peak charging current (100 Ω)'), BT.fmt(c.p.U / RV, 'A'));
          c.anzeige(BT.T('mittlerer Strom ≈ C · U · f', 'average current ≈ C · U · f'), BT.fmt(CP * c.p.U * c.p.f, 'A'));
          c.anzeige(BT.T('Zustand', 'State'), nah ? BT.T('Resonanz', 'resonance') : BT.T('außerhalb der Resonanz', 'off resonance'), nah);
        } else {
          BT.setText(c.status, BT.T('Klopfen verbiegt die Scheibe → sie klingt bei 4 kHz nach → Spannung', 'Knocking bends the disc → it rings at 4 kHz → voltage'));
          c.anzeige(BT.T('Klopfkraft', 'Knocking force'), BT.fmt(c.p.F, 'N'));
          c.anzeige(BT.T('Spitzenspannung', 'Peak voltage'), BT.fmt(c.upk, 'V'), c.upk > 5);
          c.anzeige(BT.T('Spannung gerade', 'Voltage now'), BT.fmt(u, 'V'));
          c.anzeige(BT.T('Klingelfrequenz', 'Ringing frequency'), BT.fmt(F0, 'Hz'));
          c.anzeige(BT.T('erzeugte Ladung Q = C · U', 'generated charge Q = C · U'), BT.fmt(CP * c.upk, 'C'));
          c.anzeige(BT.T('Zeitkonstante R · C', 'Time constant R · C'), BT.fmt(RM * CP, 's'));
          c.anzeige(BT.T('Zustand', 'State'), c.upk > 5 ? BT.T('über 5 V – Eingang schützen!', 'above 5 V – protect the input!') : BT.T('ungefährlich für 5-V-Eingang', 'safe for a 5 V input'), c.upk > 5);
        }
      },
    }],
  });

  /** Scheibe nach der Biegung w (Pixel, + = Mitte nach oben) formen; feld 0…1 färbt die Keramik. */
  function formeScheibe(c, w, feld) {
    const xc = 240, y0 = 202, R = 150, Rk = 95;
    const y = (x) => y0 - w * (1 - ((x - xc) / R) ** 2);
    const linie = (x1, x2, dy) => {
      const p = [];
      for (let i = 0; i <= 24; i++) { const x = x1 + (x2 - x1) * i / 24; p.push(x.toFixed(1) + ' ' + (y(x) + dy).toFixed(1)); }
      return p;
    };
    const oben = linie(xc - R, xc + R, 0), unten = linie(xc + R, xc - R, 6);
    c.messing.setAttribute('d', 'M ' + oben.join(' L ') + ' L ' + unten.join(' L ') + ' Z');
    const ko = linie(xc - Rk, xc + Rk, -10), ku = linie(xc + Rk, xc - Rk, 0);
    c.keramik.setAttribute('d', 'M ' + ko.join(' L ') + ' L ' + ku.join(' L ') + ' Z');
    c.keramik.style.fill = `rgba(250,204,21,${(0.35 + 0.65 * BT.clamp(feld, 0, 1)).toFixed(2)})`;
    c.silber.setAttribute('d', 'M ' + linie(xc - Rk + 4, xc + Rk - 4, -10).join(' L '));
  }

  /** Schaltung und Zeitdiagramme für die gewählte Betriebsart neu zeichnen. */
  function zeichne(c) {
    const s = c.schaltung;
    while (s.firstChild) s.firstChild.remove();
    while (c.graphen.firstChild) c.graphen.firstChild.remove();
    c.modusGezeichnet = c.p.modus;
    const piezoHilfe = () => (c.p.modus === 'summer'
      ? BT.T(`Elektrisch ein Kondensator von ${BT.fmt(CP, 'F')}. Bei jeder Flanke des Rechtecks wird er umgeladen, und die Scheibe schnappt in die andere Richtung.`,
        `Electrically a capacitor of ${BT.fmt(CP, 'F')}. At every edge of the square wave it is recharged, and the disc snaps the other way.`)
      : BT.T(`Arbeitet jetzt als Quelle: Die Verbiegung erzeugt eine Ladung, die an ${BT.fmt(CP, 'F')} als Spannung erscheint – gerade ${BT.fmt(c.u, 'V')}.`,
        `Now works as a source: the bending produces a charge which appears as a voltage across ${BT.fmt(CP, 'F')} – currently ${BT.fmt(c.u, 'V')}.`));
    const pz = piezoSym(s, 760, 120, 220, { titel: BT.T('Piezo (Schaltzeichen)', 'Piezo (circuit symbol)'), hilfeText: piezoHilfe });
    BT.text(s, 724, 166, 'Piezo', 'beschr', 'end');
    BT.text(s, 724, 184, '≈ 20 nF', 'klein-beschr', 'end');
    if (c.p.modus === 'summer') {
      const gen = rechteckSym(s, 540, 170, 24, { titel: BT.T('Rechteckgenerator', 'Square-wave generator'),
        hilfeText: () => BT.T(`Schaltet ${BT.fmt(c.p.f, 'Hz')} lang zwischen 0 V und ${BT.fmt(c.p.U, 'V')} hin und her – wie ein Mikrocontroller-Pin mit tone().`,
          `Switches between 0 V and ${BT.fmt(c.p.U, 'V')} at ${BT.fmt(c.p.f, 'Hz')} – like a microcontroller pin using tone().`) });
      BT.text(s, 574, 160, BT.T('Rechteck-', 'square-wave'), 'klein-beschr', 'start');
      BT.text(s, 574, 176, BT.T('generator', 'generator'), 'klein-beschr', 'start');
      c.genText = BT.text(s, 574, 196, '', 'klein-beschr', 'start');
      BT.draht(s, [gen.oben, [540, 70], [610, 70]]);
      BT.zweipol(s, 'R', 610, 70, 690, 70, { halb: 20, hilfe: [BT.T('Vorwiderstand 100 Ω', 'Series resistor 100 Ω'), ''],
        hilfeText: () => BT.T(`Begrenzt den Stromstoß beim Umladen der Piezo-Kapazität auf ${BT.fmt(c.p.U / RV, 'A')}. Zeitkonstante R · C = ${BT.fmt(RV * CP, 's')} – viel kürzer als eine Periode.`,
          `Limits the current surge when the piezo capacitance is recharged to ${BT.fmt(c.p.U / RV, 'A')}. Time constant R · C = ${BT.fmt(RV * CP, 's')} – much shorter than one period.`) });
      BT.text(s, 650, 52, '100 Ω', 'klein-beschr');
      BT.draht(s, [[690, 70], [760, 70], pz.a]);
      BT.draht(s, [pz.b, [760, 270], [540, 270], gen.unten]);
      c.g1 = new BT.Zeitgraph(c.graphen, { x: 70, y: 352, b: 420, h: 62, spanne: 4, ymin: 0, ymax: 12, ymaxText: '12 V', yminText: '0 V',
        titel: BT.T('Ansteuerung: Rechteckspannung u', 'Drive: square-wave voltage u'), kurven: [{ klasse: 'kurve2', name: BT.T('Spannung', 'voltage') }] });
      c.g2 = new BT.Zeitgraph(c.graphen, { x: 70, y: 456, b: 420, h: 62, spanne: 4, ymin: -1, ymax: 1, ymaxText: BT.T('oben', 'up'), yminText: BT.T('unten', 'down'),
        titel: BT.T('Biegung der Scheibenmitte (Zeitlupe)', 'Bending of the disc centre (slow motion)'), kurven: [{ klasse: 'kurve1', name: BT.T('Biegung', 'bending') }] });
    } else {
      BT.draht(s, [pz.a, [760, 70], [620, 70], [620, 120]]);
      BT.zweipol(s, 'R', 620, 120, 620, 220, { halb: 24, hilfe: [BT.T('Ableitwiderstand 1 MΩ', 'Bleeder resistor 1 MΩ'), ''],
        hilfeText: BT.T(`Lässt die Ladung langsam abfließen (R · C = ${BT.fmt(RM * CP, 's')}) und hält den Eingang ohne Klopfen auf 0 V.`,
          `Lets the charge drain away slowly (R · C = ${BT.fmt(RM * CP, 's')}) and keeps the input at 0 V when there is no knock.`) });
      BT.text(s, 604, 166, '1 MΩ', 'klein-beschr', 'end');
      BT.draht(s, [[620, 220], [620, 270], [760, 270], pz.b]);
      BT.knoten(s, 620, 70); BT.knoten(s, 690, 270);
      BT.draht(s, [[620, 70], [560, 70]]);
      BT.text(s, 556, 62, BT.T('zum', 'to the'), 'klein-beschr', 'end');
      BT.text(s, 556, 78, BT.T('A/D-Wandler', 'A/D converter'), 'klein-beschr', 'end');
      BT.masseSym(s, 690, 270);
      c.g1 = new BT.Zeitgraph(c.graphen, { x: 70, y: 352, b: 420, h: 62, spanne: 4, ymin: -20, ymax: 20, ymaxText: '+20 V', yminText: '−20 V',
        titel: BT.T('erzeugte Spannung u', 'generated voltage u'), kurven: [{ klasse: 'kurve2', name: BT.T('Spannung', 'voltage') }] });
      c.g2 = new BT.Zeitgraph(c.graphen, { x: 70, y: 456, b: 420, h: 62, spanne: 4, ymin: -1, ymax: 1, ymaxText: BT.T('oben', 'up'), yminText: BT.T('unten', 'down'),
        titel: BT.T('Biegung der Scheibenmitte (Zeitlupe)', 'Bending of the disc centre (slow motion)'), kurven: [{ klasse: 'kurve1', name: BT.T('Biegung', 'bending') }] });
    }
  }
})();
