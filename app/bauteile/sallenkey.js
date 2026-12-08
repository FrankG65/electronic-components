/* Schaltung: Aktives Filter 2. Ordnung nach Sallen und Key (Einheitsverstärker-Variante) */
(() => {
  // Güte Q der Filtertypen 2. Ordnung (Tabellenwerte, z. B. Tietze/Schenk)
  const TYPEN = { bessel: 0.5773, butter: 0.7071, tsch1: 0.9565, tsch3: 1.3046 };
  const TYPNAME = {
    bessel: ['Bessel', 'Bessel'], butter: ['Butterworth', 'Butterworth'], tsch1: ['Tschebyscheff 1 dB', 'Chebyshev 1 dB'],
    tsch3: ['Tschebyscheff 3 dB', 'Chebyshev 3 dB'], frei: ['frei gewählt', 'freely chosen'],
  };
  const SWEEP = 2.5;                 // Sekunden Bildschirmzeit für einen Durchlauf der Sprungantwort

  /** Verhältnis f_g / f_0 (Tiefpass) bei gegebener Güte: dort ist der Betrag auf 1/√2 (−3 dB) gefallen. */
  const fgZuF0 = (Q) => { const a = 2 - 1 / (Q * Q); return Math.sqrt((a + Math.sqrt(a * a + 4)) / 2); };
  /** Betrag in dB eines Tiefpasses 2. Ordnung bei u = f/f_0. */
  const lp2dB = (u, Q) => -10 * Math.log10(Math.pow(1 - u * u, 2) + Math.pow(u / Q, 2));

  /** Diagramm mit mehreren Kurven und wahlweise logarithmischer x-Achse (lokal: BT.Kennlinie zeichnet nur
   *  eine Kurve auf linearen Achsen). Kurven werden am Rahmen abgeschnitten (clipPath). */
  const diagramm = (s, o) => {
    const d = Object.assign({ kurven: [], xlog: false, xticks: [], yticks: [] }, o);
    const { x, y, b, h } = d;
    d.g = BT.el(s, 'g', { class: 'graph' });
    BT.el(d.g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    const id = 'clip-' + Math.random().toString(36).slice(2, 9);
    BT.el(BT.el(BT.el(d.g, 'defs'), 'clipPath', { id }), 'rect', { x, y, width: b, height: h });
    d.xp = (v) => x + (d.xlog ? (Math.log10(v) - Math.log10(d.xmin)) / (Math.log10(d.xmax) - Math.log10(d.xmin))
      : (v - d.xmin) / (d.xmax - d.xmin)) * b;
    d.yp = (v) => y + h - (v - d.ymin) / (d.ymax - d.ymin) * h;
    d.raster = BT.el(d.g, 'g');
    d.achsen = () => {
      while (d.raster.firstChild) d.raster.firstChild.remove();
      for (const [v, t] of d.xticks) {
        const px = d.xp(v);
        if (px < x - 0.5 || px > x + b + 0.5) continue;
        if (px > x + 0.5 && px < x + b - 0.5) BT.el(d.raster, 'line', { x1: px, x2: px, y1: y, y2: y + h, class: 'gitter' });
        if (t) BT.text(d.raster, px, y + h + 14, t, 'achse');
      }
      for (const [v, t, null0] of d.yticks) {
        const py = d.yp(v);
        if (py > y + 0.5 && py < y + h - 0.5) BT.el(d.raster, 'line', { x1: x, x2: x + b, y1: py, y2: py, class: null0 ? 'nulllinie' : 'gitter' });
        if (t) BT.text(d.raster, x - 4, py + 4, t, 'achse', 'end');
      }
    };
    d.achsen();
    if (d.titel) BT.text(d.g, x, y - 8, d.titel, 'graph-titel', 'start');
    if (d.yname) BT.text(d.g, x + b, y - 8, d.yname, 'achse', 'end');
    if (d.xname) BT.text(d.g, x + b, y + h + 30, d.xname, 'achse', 'end');
    const kg = BT.el(d.g, 'g', { 'clip-path': `url(#${id})` });
    d.extra = BT.el(kg, 'g');
    d.linien = d.kurven.map(k => BT.el(kg, 'polyline', Object.assign({ class: 'kurve ' + k.klasse, fill: 'none' }, k.strich ? { 'stroke-dasharray': k.strich } : {})));
    d.oben = BT.el(kg, 'g');       // Markierungen über den Kurven
    let lx = x;
    const ly = y + h + (d.xname ? 48 : 30);
    for (const k of d.kurven) {
      if (!k.name) continue;
      BT.el(d.g, 'line', Object.assign({ x1: lx, x2: lx + 16, y1: ly - 4, y2: ly - 4, class: 'kurve ' + k.klasse }, k.strich ? { 'stroke-dasharray': k.strich } : {}));
      const t = BT.text(d.g, lx + 20, ly, k.name, 'legende ' + k.klasse, 'start');
      lx += 32 + t.getComputedTextLength();
    }
    const grenze = (v) => BT.clamp(isFinite(v) ? v : d.ymin, d.ymin - (d.ymax - d.ymin), d.ymax + (d.ymax - d.ymin));
    /** Kurve i aus einer Funktion fn(x) neu zeichnen. */
    d.setze = (i, fn, n = 200) => {
      const p = [];
      for (let j = 0; j <= n; j++) {
        const xv = d.xlog ? d.xmin * Math.pow(d.xmax / d.xmin, j / n) : d.xmin + (d.xmax - d.xmin) * j / n;
        p.push(d.xp(xv).toFixed(1) + ',' + d.yp(grenze(fn(xv))).toFixed(1));
      }
      d.linien[i].setAttribute('points', p.join(' '));
    };
    /** Kurve i aus einer Punktliste [[x, y], …] zeichnen. */
    d.punkte = (i, liste) => d.linien[i].setAttribute('points',
      liste.map(([xv, yv]) => d.xp(xv).toFixed(1) + ',' + d.yp(grenze(yv)).toFixed(1)).join(' '));
    if (d.hilfe) BT.hilfe(d.g, d.hilfeTitel || d.titel, d.hilfe);
    return d;
  };

  /** Zahl mit Dezimalkomma (deutsch) bzw. -punkt (englisch). */
  const zahl = (v, st = 2) => BT.T(v.toFixed(st).replace('.', ','), v.toFixed(st));

  BT.register({
    id: 'sallenkey', name: 'Aktives Filter (Sallen-Key)',
    kurz: 'Zwei Widerstände, zwei Kondensatoren und ein OPV als Spannungsfolger: ein Filter 2. Ordnung, das doppelt so steil trennt wie ein RC-Glied – und dessen Güte man wählen kann.',
    suchwoerter: ['sallen-key', 'sallen key', 'aktives filter', 'aktiver filter', 'tiefpass', 'hochpass', 'butterworth', 'bessel', 'tschebyscheff', 'chebyshev', 'güte', 'bode', 'filter 2. ordnung', 'anti-aliasing', 'opv'],
    symbol(svg) {
      // Mini-Schaltung (verkleinert, Schaltzeichen in Normgröße): Tiefpass mit Einheitsverstärker
      const g = BT.el(svg, 'g', { transform: 'translate(8,0) scale(0.6)' });
      BT.el(g, 'circle', { cx: 8, cy: 100, r: 4, class: 'symbol' });
      BT.zweipol(g, 'R', 12, 100, 70, 100, { halb: 12, hilfe: false });
      BT.zweipol(g, 'R', 70, 100, 130, 100, { halb: 12, hilfe: false });
      BT.knoten(g, 70, 100); BT.knoten(g, 130, 100);
      BT.draht(g, [[130, 100], [160, 100]]);
      BT.zweipol(g, 'C', 130, 100, 130, 140, { halb: 10, hilfe: false });
      BT.masseSym(g, 130, 140);
      BT.zweipol(g, 'C', 70, 100, 70, 30, { halb: 10, hilfe: false });
      BT.draht(g, [[70, 30], [230, 30], [230, 84]]);
      BT.el(g, 'path', { d: 'M 160 52 L 160 116 L 208 84 Z', class: 'symbol' });
      BT.text(g, 165, 73, '−', 'klein-beschr', 'start');
      BT.text(g, 165, 106, '+', 'klein-beschr', 'start');
      BT.draht(g, [[208, 84], [246, 84]]);
      BT.knoten(g, 230, 84); BT.knoten(g, 230, 50);
      BT.draht(g, [[230, 50], [148, 50], [148, 68], [160, 68]]);
    },
    abschnitte: {
      aufbau: `
        <p>Das Sallen-Key-Filter (nach R. P. Sallen und E. L. Key, die es 1955 am MIT Lincoln Laboratory beschrieben) ist die beliebteste Schaltung für <b>aktive Filter 2. Ordnung</b>. In der hier gezeigten <b>Einheitsverstärker-Variante</b> besteht ein Tiefpass aus nur fünf Bauteilen:</p>
        <ul>
          <li>Zwei <a href="#widerstand">Widerstände</a> R<sub>1</sub> und R<sub>2</sub> in Reihe im Signalweg.</li>
          <li>Ein <a href="#kondensator">Kondensator</a> C<sub>2</sub> vom zweiten Knoten nach Masse – wie bei einem einfachen RC-Tiefpass.</li>
          <li>Ein Kondensator C<sub>1</sub> vom Knoten zwischen den Widerständen <b>zurück zum Ausgang</b>. Diese Mitkopplung macht den Unterschied: Sie hebt die Spannung in der Nähe der Grenzfrequenz an und erlaubt so eine steile, aber trotzdem flache Kurve.</li>
          <li>Ein <a href="#opv">Operationsverstärker</a> als <b>Spannungsfolger</b> (Ausgang direkt mit dem − Eingang verbunden, Verstärkung 1). Er belastet das RC-Netz praktisch nicht und liefert einen niederohmigen Ausgang.</li>
        </ul>
        <p>Für den <b>Hochpass</b> tauscht man einfach Widerstände und Kondensatoren: C<sub>1</sub> und C<sub>2</sub> in Reihe im Signalweg, R<sub>1</sub> zum Ausgang, R<sub>2</sub> nach Masse. Auch Bandpässe lassen sich so aufbauen. Filter höherer Ordnung entstehen, indem man mehrere Stufen 2. Ordnung (und ggf. ein RC-Glied 1. Ordnung) hintereinanderschaltet.</p>`,
      funktion: `
        <p>Ein einfaches <b>RC-Glied</b> (1. Ordnung) dämpft oberhalb seiner Grenzfrequenz mit <b>20 dB je Dekade</b>: Bei zehnfacher Frequenz kommt nur noch ein Zehntel der Spannung durch. Das ist oft zu wenig – eine Störung bei der doppelten Frequenz wird kaum geschwächt.</p>
        <p>Zwei Kondensatoren bedeuten <b>zwei Energiespeicher</b> – das Filter ist 2. Ordnung und fällt mit <b>40 dB je Dekade</b> ab: Bei zehnfacher Frequenz bleibt nur ein Hundertstel. Hängte man einfach zwei RC-Glieder hintereinander, würden sie sich gegenseitig belasten, und der Übergang um die Grenzfrequenz wäre weich und schon früh abgesenkt.</p>
        <p>Hier hilft der zum Ausgang geführte Kondensator C<sub>1</sub>: Unterhalb der Grenzfrequenz folgt der Ausgang dem Eingang, an C<sub>1</sub> liegt kaum Spannung – er stört nicht. In der Nähe der Grenzfrequenz schiebt der Ausgang über C<sub>1</sub> Strom in den mittleren Knoten und <b>hebt die Kurve an</b>. Wie stark, bestimmt die <b>Güte Q</b>; beim Einheitsverstärker legt sie allein das Verhältnis der Kondensatoren fest.</p>
        <p>Je nach Q unterscheidet man die klassischen Filtertypen:</p>
        <ul>
          <li><b>Bessel</b> (Q = 0,58): kaum Überschwingen, alle Frequenzen werden gleich lang verzögert – die Kurvenform bleibt erhalten. Ideal für Rechtecksignale und Impulse; dafür der weichste Übergang.</li>
          <li><b>Butterworth</b> (Q = 0,71): der Durchlassbereich ist <b>maximal flach</b>, keine Überhöhung. Der gute Kompromiss, deshalb der häufigste Typ.</li>
          <li><b>Tschebyscheff</b> (Q = 0,96 bei 1 dB, 1,30 bei 3 dB Welligkeit): steilerer Übergang, erkauft mit einer <b>Überhöhung</b> im Durchlassbereich und deutlichem Überschwingen.</li>
        </ul>
        <p class="merke">Hohe Güte heißt: schärfere Kante, aber <b>Resonanzüberhöhung</b> im Frequenzgang und <b>Überschwingen</b> mit Nachschwingen in der Sprungantwort. Ab etwa Q = 5 klingelt das Filter wie eine angeschlagene Glocke – und reagiert empfindlich auf Bauteiltoleranzen.</p>`,
      formeln: `
        <span class="formel">Tiefpass, Einheitsverstärker: &nbsp; H(s) = 1 / (1 + s · C<sub>2</sub>(R<sub>1</sub> + R<sub>2</sub>) + s² · R<sub>1</sub>R<sub>2</sub>C<sub>1</sub>C<sub>2</sub>)</span>
        <span class="formel">Polfrequenz: &nbsp; f<sub>0</sub> = 1 / (2π · √(R<sub>1</sub>R<sub>2</sub>C<sub>1</sub>C<sub>2</sub>))</span>
        <span class="formel">Güte (Tiefpass): &nbsp; Q = √(R<sub>1</sub>R<sub>2</sub>C<sub>1</sub>C<sub>2</sub>) / (C<sub>2</sub>(R<sub>1</sub> + R<sub>2</sub>)) &nbsp; ⇒ &nbsp; bei R<sub>1</sub> = R<sub>2</sub>: &nbsp; Q = ½ · √(C<sub>1</sub>/C<sub>2</sub>)</span>
        <span class="formel">Hochpass mit C<sub>1</sub> = C<sub>2</sub>: &nbsp; Q = ½ · √(R<sub>2</sub>/R<sub>1</sub>) &nbsp; (R<sub>2</sub> nach Masse, R<sub>1</sub> zum Ausgang)</span>
        <span class="formel">Abfall weit hinter der Grenzfrequenz: &nbsp; 40 dB/Dekade (12 dB/Oktave), RC-Glied: 20 dB/Dekade</span>
        <span class="formel">Resonanzüberhöhung (Q &gt; 0,707): &nbsp; |H|<sub>max</sub> = Q / √(1 − 1/(4Q²))</span>
        <span class="formel">Überschwingen der Sprungantwort: &nbsp; ü = e<sup>−π / √(4Q² − 1)</sup></span>
        <table>
          <tr><th>Typ</th><th>Q</th><th>f<sub>g</sub> / f<sub>0</sub> (Tiefpass)</th><th>Überhöhung</th><th>Überschwingen</th><th>C<sub>1</sub> / C<sub>2</sub></th></tr>
          <tr><td>kritisch gedämpft</td><td>0,50</td><td>0,64</td><td>–</td><td>0 %</td><td>1</td></tr>
          <tr><td>Bessel</td><td>0,58</td><td>0,79</td><td>–</td><td>0,4 %</td><td>1,33</td></tr>
          <tr><td>Butterworth</td><td>0,71</td><td>1,00</td><td>–</td><td>4,3 %</td><td>2</td></tr>
          <tr><td>Tschebyscheff 1 dB</td><td>0,96</td><td>1,25</td><td>1,0 dB</td><td>15 %</td><td>3,66</td></tr>
          <tr><td>Tschebyscheff 3 dB</td><td>1,30</td><td>1,39</td><td>3,0 dB</td><td>27 %</td><td>6,81</td></tr>
        </table>
        <p><b>Beispiel Butterworth-Tiefpass 1 kHz:</b> C<sub>2</sub> = 10 nF, C<sub>1</sub> = 22 nF (nächster Normwert zu 20 nF), R<sub>1</sub> = R<sub>2</sub> = 11 kΩ. Als OPV eignen sich TL071, NE5532 oder für Einfachversorgung MCP6001; das Verstärkungs-Bandbreite-Produkt sollte mindestens 100 · Q · f<sub>0</sub> betragen.</p>
        <p class="klein">Richtwerte. In der Animation: R<sub>1</sub> = R<sub>2</sub> beim Tiefpass, C<sub>1</sub> = C<sub>2</sub> beim Hochpass; der Regler stellt die −3-dB-Grenzfrequenz f<sub>g</sub> ein, f<sub>0</sub> wird daraus berechnet. Idealer OPV.</p>`,
      anwendungen: `
        <ul>
          <li><b>Anti-Aliasing-Filter</b> vor einem <a href="#adwandler">A/D-Wandler</a>: Frequenzen über der halben Abtastrate müssen vorher weg</li>
          <li><b>Rekonstruktionsfilter</b> hinter D/A-Wandlern und PWM-Ausgängen von <a href="#mikrocontroller">Mikrocontrollern</a> – aus Treppen oder Pulsen wird eine glatte Spannung</li>
          <li><b>Frequenzweichen</b> in aktiven Lautsprechern (z.&nbsp;B. Linkwitz-Riley-Weichen aus zwei Butterworth-Stufen)</li>
          <li><b>Rumpel- und Rauschfilter</b> in Audiogeräten, Subwoofer-Tiefpässe</li>
          <li><b>Messtechnik:</b> Sensorsignale von Netzbrummen und Störungen befreien</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit dem <a href="#opv">Operationsverstärker</a>:</b> Als Spannungsfolger braucht er Verstärkung 1, aber genug Bandbreite. Ist er zu langsam, gelangen hohe Frequenzen über C<sub>1</sub> direkt zum Ausgang – der Tiefpass sperrt weit oben nicht mehr richtig.</li>
          <li><b>Mit <a href="#kondensator">Kondensatoren</a>:</b> Ihr Verhältnis bestimmt die Güte. Folien- oder C0G-Typen mit 1–5 % Toleranz verwenden; X7R-Keramik ändert ihren Wert mit der Spannung und verzerrt.</li>
          <li><b>Mit <a href="#widerstand">Widerständen</a>:</b> Zu kleine Werte belasten die Quelle und den OPV, zu große rauschen und reagieren auf Eingangsströme. Üblich sind 1 kΩ bis 100 kΩ.</li>
          <li><b>Mit der Signalquelle:</b> Ihr Innenwiderstand addiert sich zu R<sub>1</sub> und verstimmt das Filter. Eine niederohmige Quelle oder ein Puffer davor hilft.</li>
          <li><b>Mit dem einfachen <a href="#kondensator">RC-Glied</a>:</b> Ein zusätzliches RC-Glied hinter dem Sallen-Key ergibt ein Filter 3. Ordnung (60 dB/Dekade).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Sallen-Key-Filter: Bode-Diagramm und Sprungantwort',
      beschreibung: 'Wähle Tiefpass oder Hochpass, die Grenzfrequenz f_g und den Filtertyp (oder eine freie Güte Q). Links der Frequenzgang im Vergleich zum einfachen RC-Glied mit gleicher Grenzfrequenz: −40 statt −20 dB je Dekade, bei hoher Güte mit Resonanzüberhöhung. Rechts die Antwort auf einen Spannungssprung von 1 V: Je höher Q, desto stärker schwingt der Ausgang über.',
      viewBox: '0 0 800 600',
      regler: [
        { id: 'art', label: 'Filterart', typ: 'auswahl', wert: 'tp', optionen: [['tp', 'Tiefpass'], ['hp', 'Hochpass']] },
        { id: 'typ', label: 'Filtertyp', typ: 'auswahl', wert: 'butter', optionen: [['bessel', 'Bessel'], ['butter', 'Butterworth'], ['tsch1', 'Tschebyscheff 1 dB'], ['tsch3', 'Tschebyscheff 3 dB'], ['frei', 'frei (Güte-Regler)']] },
        { id: 'Q', label: 'Güte Q', min: 0.5, max: 5, schritt: 0.01, wert: 2, aktivWenn: (p) => p.typ === 'frei', format: (v) => zahl(v) },
        { id: 'lf', label: 'Grenzfrequenz f_g', min: 2, max: 4, schritt: 0.01, wert: 3, format: (v) => BT.fmt(Math.pow(10, v), 'Hz') },
      ],
      setup(c) {
        const s = c.svg;
        c.tl = 0; c.netzArt = null;
        // ---- Quelle ----
        BT.zweipol(s, 'quelle', 60, 190, 60, 280, { halb: 22, wechsel: true, hilfe: [BT.T('Signalquelle U_ein', 'Signal source U_in'), ''],
          hilfeText: BT.T('Liefert das Eingangssignal: im Bode-Diagramm einen Sinus mit veränderlicher Frequenz, in der Sprungantwort einen Sprung von 0 auf 1 V.',
            'Supplies the input signal: for the Bode plot a sine wave of varying frequency, for the step response a step from 0 to 1 V.') });
        BT.masseSym(s, 60, 280);
        BT.text(s, 34, 240, BT.T('U_ein', 'U_in'), 'beschr', 'end');
        // ---- Knoten und OPV ----
        BT.knoten(s, 190, 190); BT.knoten(s, 330, 190);
        c.opv = BT.opvSym(s, 520, 155, 120, 70, { titel: BT.T('OPV als Spannungsfolger', 'Op-amp as voltage follower'),
          hilfeText: BT.T('Ausgang direkt am − Eingang: Verstärkung genau 1. Der OPV belastet das RC-Netz nicht und treibt über C_1 bzw. R_1 die Mitkopplung.',
            'Output tied directly to the − input: gain exactly 1. The op-amp does not load the RC network and drives the positive feedback via C_1 or R_1.') });
        BT.draht(s, [[330, 190], c.opv.plus]);
        BT.draht(s, [c.opv.vplus, [460, 100]]);
        BT.text(s, 460, 94, '+12 V', 'klein-beschr');
        BT.draht(s, [c.opv.vminus, [460, 212]]);
        BT.text(s, 460, 228, '−12 V', 'klein-beschr');
        BT.hilfe(BT.treffer(s, 436, 80, 48, 20), BT.T('Versorgung', 'Supply'),
          BT.T('±12 V für den OPV. Das Filter selbst arbeitet linear, solange das Signal deutlich darunter bleibt.', '±12 V for the op-amp. The filter itself works linearly as long as the signal stays well below that.'));
        // Ausgang mit Klemme
        BT.draht(s, [c.opv.aus, [640, 155]]);
        BT.anschluss(BT.el(s, 'circle', { cx: 644, cy: 155, r: 4, class: 'symbol' }), 640, 155);
        BT.text(s, 644, 138, BT.T('U_aus', 'U_out'), 'beschr');
        BT.hilfe(BT.treffer(s, 624, 126, 40, 36), BT.T('Ausgang', 'Output'),
          () => BT.T(`Gefiltertes Signal. Bei f_g = ${BT.fmt(c.fg, 'Hz')} ist es auf 71 % (−3 dB) gesunken.`, `Filtered signal. At f_g = ${BT.fmt(c.fg, 'Hz')} it has dropped to 71 % (−3 dB).`));
        BT.knoten(s, 560, 155); BT.knoten(s, 560, 74);
        BT.draht(s, [[560, 155], [560, 36], [190, 36]]);
        // Spannungsfolger: Ausgang → − Eingang
        BT.draht(s, [[560, 74], [370, 74], [370, 120], c.opv.minus]);
        BT.text(s, 465, 66, BT.T('Spannungsfolger (v = 1)', 'voltage follower (v = 1)'), 'klein-beschr');
        c.netz = BT.el(s, 'g');
        c.typText = BT.text(s, 560, 282, '', 'beschr');
        // ---- Bode-Diagramm ----
        c.bode = diagramm(s, { x: 70, y: 350, b: 310, h: 170, xlog: true, xmin: 10, xmax: 1e5, ymin: -80, ymax: 20,
          yticks: [[20, '+20 dB'], [0, '0 dB', true], [-20, '−20 dB'], [-40, '−40 dB'], [-60, '−60 dB'], [-80, '−80 dB']],
          titel: BT.T('Bode-Diagramm (Betrag)', 'Bode plot (magnitude)'), yname: BT.T('Verstärkung in dB', 'gain in dB'), xname: BT.T('f in Hz', 'f in Hz'),
          kurven: [{ klasse: 'kurve1', name: BT.T('Sallen-Key, 2. Ordnung', 'Sallen-Key, 2nd order') }, { klasse: 'kurve2', name: BT.T('RC-Glied, 1. Ordnung', 'RC network, 1st order'), strich: '6 4' }],
          hilfeTitel: BT.T('Bode-Diagramm', 'Bode plot'),
          hilfe: () => BT.T(`Verstärkung über der Frequenz (beide Achsen logarithmisch). Das Sallen-Key-Filter fällt mit 40 dB je Dekade, das einfache RC-Glied nur mit 20 dB. ${c.art === 'hp' ? 'Bei f_g / 10' : 'Bei 10 · f_g'} dämpft es ${BT.fmt(-c.d10, 'dB')} statt ${BT.fmt(-c.d10rc, 'dB')}.`,
            `Gain versus frequency (both axes logarithmic). The Sallen-Key filter falls at 40 dB per decade, the simple RC network only at 20 dB. ${c.art === 'hp' ? 'At f_g / 10' : 'At 10 · f_g'} it attenuates by ${BT.fmt(-c.d10, 'dB')} instead of ${BT.fmt(-c.d10rc, 'dB')}.`) });
        c.bodeMarke = BT.el(c.bode.oben, 'g');
        // ---- Sprungantwort ----
        c.sprung = diagramm(s, { x: 470, y: 350, b: 300, h: 170, xmin: 0, xmax: 1, ymin: -1, ymax: 2,
          yticks: [[2, '2 V'], [1, '1 V'], [0, '0 V', true], [-1, '−1 V']],
          titel: BT.T('Sprungantwort', 'Step response'), yname: BT.T('U in V', 'U in V'), xname: BT.T('t in s', 't in s'),
          kurven: [{ klasse: 'kurve3', name: BT.T('Eingang', 'input'), strich: '2 3' }, { klasse: 'kurve1', name: 'Sallen-Key' }, { klasse: 'kurve2', name: BT.T('RC-Glied', 'RC network'), strich: '6 4' }],
          hilfeTitel: BT.T('Sprungantwort', 'Step response'),
          hilfe: () => BT.T(`So reagiert der Ausgang, wenn der Eingang bei t = 0 von 0 auf 1 V springt. Überschwingen gerade: ${BT.fmt(c.ueber * 100, '%')}. Der Punkt fährt die Kurve in Zeitlupe ab.`,
            `This is how the output reacts when the input jumps from 0 to 1 V at t = 0. Overshoot at the moment: ${BT.fmt(c.ueber * 100, '%')}. The dot traces the curve in slow motion.`) });
        c.cursor = BT.el(c.sprung.oben, 'line', { class: 'nulllinie', style: 'stroke-width:1.5' });
        c.punkt = BT.el(c.sprung.oben, 'circle', { r: 5, class: 'arbeitspunkt' });
      },
      aenderung(c, id) {
        const tp = c.p.art === 'tp';
        c.art = c.p.art;
        c.Q = c.p.typ === 'frei' ? c.p.Q : TYPEN[c.p.typ];
        c.fg = Math.pow(10, c.p.lf);
        const x = fgZuF0(c.Q);
        c.f0 = tp ? c.fg / x : c.fg * x;
        const w0 = 2 * Math.PI * c.f0, Q = c.Q;
        // Bauteilwerte: Kondensator-Dekade nach Frequenz, damit die Widerstände im üblichen Bereich bleiben
        const Cb = c.fg < 300 ? 100e-9 : c.fg < 3000 ? 10e-9 : 1e-9;
        if (tp) { c.C2 = Cb; c.C1 = 4 * Q * Q * Cb; c.R1 = c.R2 = 1 / (w0 * 2 * Q * Cb); }
        else { c.C1 = c.C2 = Cb; c.R1 = 1 / (2 * Q * w0 * Cb); c.R2 = 4 * Q * Q * c.R1; }
        if (id === 'art' || !c.netzArt || c.netzArt !== c.art) zeichneNetz(c);
        BT.setText(c.wert1, (tp ? 'R_1 = ' + BT.fmt(c.R1, 'Ω') : 'C_1 = ' + BT.fmt(c.C1, 'F')));
        BT.setText(c.wert2, (tp ? 'R_2 = ' + BT.fmt(c.R2, 'Ω') : 'C_2 = ' + BT.fmt(c.C2, 'F')));
        BT.setText(c.wertR, (tp ? 'C_1 = ' + BT.fmt(c.C1, 'F') : 'R_1 = ' + BT.fmt(c.R1, 'Ω')));
        BT.setText(c.wertM, (tp ? 'C_2 = ' + BT.fmt(c.C2, 'F') : 'R_2 = ' + BT.fmt(c.R2, 'Ω')));
        const name = TYPNAME[c.p.typ];
        BT.setText(c.typText, BT.T(`${tp ? 'Tiefpass' : 'Hochpass'} ${name[0]}, Q = ${zahl(Q)}`, `${tp ? 'Low-pass' : 'High-pass'} ${name[1]}, Q = ${zahl(Q)}`));
        // ---- Bode ----
        const b = c.bode;
        b.xmin = c.fg / 100; b.xmax = c.fg * 100;
        const xt = [];
        for (let e = Math.floor(Math.log10(b.xmin)); e <= Math.ceil(Math.log10(b.xmax)); e++)
          for (const m of [1, 2, 5]) { const v = m * Math.pow(10, e); if (v >= b.xmin * 0.999 && v <= b.xmax * 1.001) xt.push([v, m === 1 ? BT.fmt(v, 'Hz') : '']); }
        b.xticks = xt; b.achsen();
        const aktiv = (f) => lp2dB(tp ? f / c.f0 : c.f0 / f, Q);
        const rc = (f) => -10 * Math.log10(1 + Math.pow(tp ? f / c.fg : c.fg / f, 2));
        b.setze(0, aktiv); b.setze(1, rc);
        const f10 = tp ? c.fg * 10 : c.fg / 10;
        c.d10 = aktiv(f10); c.d10rc = rc(f10);
        c.spitze = Q > Math.SQRT1_2 + 1e-4 ? 20 * Math.log10(Q / Math.sqrt(1 - 1 / (4 * Q * Q))) : 0;
        // Markierungen: −3-dB-Linie, f_g, Steigungen
        const m = c.bodeMarke;
        while (m.firstChild) m.firstChild.remove();
        BT.el(m, 'line', { x1: b.x, x2: b.x + b.b, y1: b.yp(-3), y2: b.yp(-3), class: 'nulllinie' });
        BT.el(m, 'line', { x1: b.xp(c.fg), x2: b.xp(c.fg), y1: b.y, y2: b.y + b.h, class: 'nulllinie' });
        BT.el(m, 'circle', { cx: b.xp(c.fg), cy: b.yp(-3), r: 4.5, class: 'arbeitspunkt' });
        BT.text(m, b.xp(c.fg) + (tp ? -6 : 6), b.y + b.h - 11, 'f_g', 'achse', tp ? 'end' : 'start');
        // Steigungen beschriften: −40 dB/Dekade unterhalb der steilen Kurve, −20 dB/Dekade oberhalb der flachen
        const fa = tp ? c.fg * 4 : c.fg / 4, fr = tp ? c.fg * 20 : c.fg / 20;
        BT.text(m, b.xp(fa), b.yp(-66), BT.T(`${tp ? '−' : '+'}40 dB/Dekade`, `${tp ? '−' : '+'}40 dB/decade`), 'legende kurve1', 'middle');
        BT.text(m, b.xp(fr), b.yp(-9), BT.T(`${tp ? '−' : '+'}20 dB/Dekade`, `${tp ? '−' : '+'}20 dB/decade`), 'legende kurve2', 'middle');
        if (c.spitze > 0.05) {
          const fp = tp ? c.f0 * Math.sqrt(1 - 1 / (2 * Q * Q)) : c.f0 / Math.sqrt(1 - 1 / (2 * Q * Q));
          BT.text(m, b.xp(fp), b.yp(c.spitze) - 8, '+' + BT.fmt(c.spitze, 'dB'), 'legende kurve1', 'middle');
        }
        // ---- Sprungantwort (Runge-Kutta, Zustände: Tiefpass-Ausgang x und dessen Ableitung) ----
        const T = 6 / c.fg, n = 600, h = T / n;
        const sp = c.sprung;
        sp.xmax = T;
        const tt = [];
        for (let k = 0; k <= 6; k++) tt.push([k / c.fg, k === 0 ? '0' : BT.fmt(k / c.fg, 's')]);
        sp.xticks = tt; sp.achsen();
        const f = ([xx, v]) => [v, w0 * w0 * (1 - xx) - w0 / Q * v];
        let z = [0, 0];
        const akt = [[0, tp ? 0 : 1]], pas = [], ein = [[0, 0], [0, 1], [T, 1]];
        const tau = 1 / (2 * Math.PI * c.fg);
        let max = tp ? 0 : 1, min = tp ? 0 : 1;
        for (let k = 1; k <= n; k++) {
          const k1 = f(z), k2 = f(z.map((q, j) => q + h / 2 * k1[j])), k3 = f(z.map((q, j) => q + h / 2 * k2[j])), k4 = f(z.map((q, j) => q + h * k3[j]));
          z = z.map((q, j) => q + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
          const y = tp ? z[0] : 1 - z[0] - z[1] / (Q * w0);
          akt.push([k * h, y]); max = Math.max(max, y); min = Math.min(min, y);
        }
        for (let k = 0; k <= 120; k++) { const t = T * k / 120; pas.push([t, tp ? 1 - Math.exp(-t / tau) : Math.exp(-t / tau)]); }
        sp.punkte(0, ein); sp.punkte(1, akt); sp.punkte(2, pas);
        c.akt = akt; c.T = T;
        c.ueber = tp ? Math.max(0, max - 1) : Math.max(0, -min);
      },
      update(c, dt) {
        c.tl = (c.tl + dt / SWEEP) % 1.15;               // kurze Pause am Ende jedes Durchlaufs
        const i = Math.min(c.akt.length - 1, Math.round(Math.min(1, c.tl) * (c.akt.length - 1)));
        const [t, y] = c.akt[i], sp = c.sprung;
        c.cursor.setAttribute('x1', sp.xp(t).toFixed(1)); c.cursor.setAttribute('x2', sp.xp(t).toFixed(1));
        c.cursor.setAttribute('y1', sp.y); c.cursor.setAttribute('y2', sp.y + sp.h);
        c.punkt.setAttribute('cx', BT.clamp(sp.xp(t), sp.x + 5, sp.x + sp.b - 5).toFixed(1));
        c.punkt.setAttribute('cy', sp.yp(BT.clamp(y, sp.ymin, sp.ymax)).toFixed(1));
        const tp = c.art === 'tp';
        c.anzeige(BT.T('Grenzfrequenz f_g (−3 dB)', 'Cut-off frequency f_g (−3 dB)'), BT.fmt(c.fg, 'Hz'));
        c.anzeige(BT.T('Polfrequenz f_0', 'Pole frequency f_0'), BT.fmt(c.f0, 'Hz'));
        c.anzeige(BT.T('Güte Q', 'Quality factor Q'), zahl(c.Q), c.Q > 2);
        c.anzeige(BT.T('Bauteile', 'Components'), tp
          ? `R_1 = R_2 = ${BT.fmt(c.R1, 'Ω')}, C_1 = ${BT.fmt(c.C1, 'F')}, C_2 = ${BT.fmt(c.C2, 'F')}`
          : `C_1 = C_2 = ${BT.fmt(c.C1, 'F')}, R_1 = ${BT.fmt(c.R1, 'Ω')}, R_2 = ${BT.fmt(c.R2, 'Ω')}`);
        c.anzeige(BT.T('Resonanzüberhöhung', 'Peaking'), c.spitze > 0.05 ? '+' + BT.fmt(c.spitze, 'dB') : BT.T('keine', 'none'), c.spitze > 3.01);
        c.anzeige(BT.T('Überschwingen', 'Overshoot'), BT.fmt(c.ueber * 100, '%'), c.ueber > 0.3);
        c.anzeige(tp ? BT.T('Dämpfung bei 10 · f_g', 'Attenuation at 10 · f_g') : BT.T('Dämpfung bei f_g / 10', 'Attenuation at f_g / 10'),
          BT.T(`${BT.fmt(-c.d10, 'dB')} (RC-Glied: ${BT.fmt(-c.d10rc, 'dB')})`, `${BT.fmt(-c.d10, 'dB')} (RC network: ${BT.fmt(-c.d10rc, 'dB')})`));
      },
    }],
  });

  /** Die vier frequenzbestimmenden Bauteile zeichnen: Tiefpass R-R/C-C, Hochpass C-C/R-R. */
  function zeichneNetz(c) {
    c.netzArt = c.art;
    c.netz.remove();
    c.netz = BT.el(c.svg, 'g');
    const g = c.netz, tp = c.art === 'tp';
    const reihe = tp ? 'R' : 'C', quer = tp ? 'C' : 'R';
    const name = (typ, i) => (typ === 'R' ? BT.T(`Widerstand ${typ}_${i}`, `Resistor ${typ}_${i}`) : BT.T(`Kondensator ${typ}_${i}`, `Capacitor ${typ}_${i}`));
    BT.zweipol(g, reihe, 60, 190, 190, 190, { halb: 22, hilfe: [name(reihe, 1), ''],
      hilfeText: () => (tp ? BT.T(`R_1 = ${BT.fmt(c.R1, 'Ω')}. Erster Widerstand im Signalweg – wie beim RC-Tiefpass.`, `R_1 = ${BT.fmt(c.R1, 'Ω')}. First resistor in the signal path – as in an RC low-pass.`)
        : BT.T(`C_1 = ${BT.fmt(c.C1, 'F')}. Sperrt Gleichspannung und tiefe Frequenzen.`, `C_1 = ${BT.fmt(c.C1, 'F')}. Blocks DC and low frequencies.`)) });
    BT.zweipol(g, reihe, 190, 190, 330, 190, { halb: 22, hilfe: [name(reihe, 2), ''],
      hilfeText: () => (tp ? BT.T(`R_2 = ${BT.fmt(c.R2, 'Ω')}. Bildet mit C_2 das zweite Tiefpassglied.`, `R_2 = ${BT.fmt(c.R2, 'Ω')}. Forms the second low-pass stage with C_2.`)
        : BT.T(`C_2 = ${BT.fmt(c.C2, 'F')}. Bildet mit R_2 das zweite Hochpassglied.`, `C_2 = ${BT.fmt(c.C2, 'F')}. Forms the second high-pass stage with R_2.`)) });
    BT.zweipol(g, quer, 190, 36, 190, 190, { halb: 22, hilfe: [tp ? BT.T('Kondensator C_1 (Mitkopplung)', 'Capacitor C_1 (positive feedback)') : BT.T('Widerstand R_1 (Mitkopplung)', 'Resistor R_1 (positive feedback)'), ''],
      hilfeText: () => (tp ? BT.T(`C_1 = ${BT.fmt(c.C1, 'F')} = 4Q² · C_2. Führt vom Ausgang zurück und hebt die Kurve nahe f_0 an – das Verhältnis C_1/C_2 = ${zahl(c.C1 / c.C2)} legt die Güte fest.`,
        `C_1 = ${BT.fmt(c.C1, 'F')} = 4Q² · C_2. Feeds back from the output and lifts the curve near f_0 – the ratio C_1/C_2 = ${zahl(c.C1 / c.C2)} sets the quality factor.`)
        : BT.T(`R_1 = ${BT.fmt(c.R1, 'Ω')}. Führt vom Ausgang zurück; das Verhältnis R_2/R_1 = ${zahl(c.R2 / c.R1)} legt die Güte fest.`,
          `R_1 = ${BT.fmt(c.R1, 'Ω')}. Feeds back from the output; the ratio R_2/R_1 = ${zahl(c.R2 / c.R1)} sets the quality factor.`)) });
    BT.zweipol(g, quer, 330, 190, 330, 280, { halb: 22, hilfe: [tp ? BT.T('Kondensator C_2 (nach Masse)', 'Capacitor C_2 (to ground)') : BT.T('Widerstand R_2 (nach Masse)', 'Resistor R_2 (to ground)'), ''],
      hilfeText: () => (tp ? BT.T(`C_2 = ${BT.fmt(c.C2, 'F')}. Leitet hohe Frequenzen nach Masse ab.`, `C_2 = ${BT.fmt(c.C2, 'F')}. Diverts high frequencies to ground.`)
        : BT.T(`R_2 = ${BT.fmt(c.R2, 'Ω')} nach Masse. Über ihn fließen tiefe Frequenzen ab.`, `R_2 = ${BT.fmt(c.R2, 'Ω')} to ground. Low frequencies drain away through it.`)) });
    BT.masseSym(g, 330, 280);
    c.wert1 = BT.text(g, 125, 168, '', 'klein-beschr');
    c.wert2 = BT.text(g, 260, 168, '', 'klein-beschr');
    c.wertR = BT.text(g, 214, 118, '', 'klein-beschr', 'start');
    c.wertM = BT.text(g, 352, 250, '', 'klein-beschr', 'start');
  }
})();
