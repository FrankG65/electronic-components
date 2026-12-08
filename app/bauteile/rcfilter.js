/* Schaltung: RC-Tiefpass und RC-Hochpass */
(() => {
  /* Lokale Diagrammhilfe: Rahmen mit frei wählbaren Teilstrichen, mehreren Kurven und
   * logarithmischer Achse (dann werden x-Werte als Zehnerexponent übergeben).
   * BT.Kennlinie und BT.Zeitgraph können weder Skalenbeschriftung noch mehrere feste Kurven. */
  function diagramm(s, o) {
    const d = Object.assign({}, o);
    d.g = BT.el(s, 'g', { class: 'graph' });
    const { x, y, b, h } = d;
    BT.el(d.g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    const achsG = BT.el(d.g, 'g');
    if (d.titel) BT.text(d.g, x, y - 6, d.titel, 'graph-titel', 'start');
    if (d.yname) BT.text(d.g, x, y - 24, d.yname, 'achse', 'start');
    d.xnameEl = BT.text(d.g, x + b, y + h + 30, d.xname || '', 'achse', 'end');
    d.xp = (v) => x + (v - d.xmin) / (d.xmax - d.xmin) * b;
    d.yp = (v) => y + h - (BT.clamp(v, d.ymin, d.ymax) - d.ymin) / (d.ymax - d.ymin) * h;
    d.achsen = (xt, yt, xname) => {
      while (achsG.firstChild) achsG.firstChild.remove();
      for (const [v, t] of xt) {
        const px = d.xp(v);
        if (px > x + 1 && px < x + b - 1) BT.el(achsG, 'line', { x1: px, x2: px, y1: y, y2: y + h, class: 'gitter' });
        BT.text(achsG, px, y + h + 14, t, 'achse', 'middle');
      }
      for (const [v, t] of yt) {
        const py = d.yp(v);
        if (py > y + 1 && py < y + h - 1) BT.el(achsG, 'line', { x1: x, x2: x + b, y1: py, y2: py, class: 'gitter' });
        BT.text(achsG, x - 5, py + 4, t, 'achse', 'end');
      }
      if (xname !== undefined) BT.setText(d.xnameEl, xname);
    };
    d.legende = (eintraege) => {
      let lx = x + b;
      for (let i = eintraege.length - 1; i >= 0; i--) {
        const [name, klasse] = eintraege[i];
        const t = BT.text(d.g, lx, y - 6, name, 'legende ' + klasse, 'end');
        lx -= t.getComputedTextLength ? Math.max(30, t.getComputedTextLength() + 14) : 60;
      }
    };
    d.kurve = (klasse, stil = '') => BT.el(d.g, 'path', { class: 'kurve ' + klasse, style: 'fill:none;' + stil });
    /** Kurve setzen; Abschnitte außerhalb des y-Bereichs werden am Rahmen abgeschnitten. */
    d.setze = (el, pts) => {
      let s2 = '', offen = false;
      const P = (q) => d.xp(q[0]).toFixed(1) + ',' + d.yp(q[1]).toFixed(1);
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        if (![x0, y0, x1, y1].every(isFinite)) { offen = false; continue; }
        // Abschneiden an allen vier Rändern (Liang-Barsky)
        let t0 = 0, t1 = 1, weg = false;
        const dx = x1 - x0, dy = y1 - y0;
        for (const [p0, dp, lo, hi] of [[x0, dx, d.xmin, d.xmax], [y0, dy, d.ymin, d.ymax]]) {
          if (Math.abs(dp) < 1e-12) { if (p0 < lo || p0 > hi) weg = true; continue; }
          const ta = (lo - p0) / dp, tb = (hi - p0) / dp;
          t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
        }
        if (weg || t0 > t1) { offen = false; continue; }
        const a = [x0 + dx * t0, y0 + dy * t0], e = [x0 + dx * t1, y0 + dy * t1];
        if (!offen || t0 > 0) s2 += 'M' + P(a) + ' ';
        s2 += 'L' + P(e) + ' ';
        offen = t1 >= 1;
      }
      el.setAttribute('d', s2.trim());
    };
    d.punkt = (klasse = 'arbeitspunkt', r = 5) => {
      const p = BT.el(d.g, 'circle', { r, class: klasse, cx: x, cy: y });
      p.setze = (xv, yv) => {
        p.setAttribute('cx', BT.clamp(d.xp(xv), x + r, x + b - r).toFixed(1));
        p.setAttribute('cy', BT.clamp(d.yp(yv), y + r, y + h - r).toFixed(1));
      };
      return p;
    };
    d.senkrecht = (stil) => {
      const l = BT.el(d.g, 'line', { y1: y, y2: y + h, x1: x, x2: x, class: 'kurve kurve3', style: stil });
      l.setze = (xv) => { const px = BT.clamp(d.xp(xv), x, x + b); l.setAttribute('x1', px.toFixed(1)); l.setAttribute('x2', px.toFixed(1)); };
      return l;
    };
    d.waagerecht = (stil, klasse = 'kurve3') => {
      const l = BT.el(d.g, 'line', { x1: x, x2: x + b, y1: y, y2: y, class: 'kurve ' + klasse, style: stil });
      l.setze = (yv) => { const py = d.yp(yv); l.setAttribute('y1', py.toFixed(1)); l.setAttribute('y2', py.toFixed(1)); };
      return l;
    };
    if (d.hilfe) BT.hilfe(d.g, d.hilfe[0], d.hilfe[1]);
    return d;
  }

  const rund = (v) => Number(v.toPrecision(2));
  const R_ = (p) => rund(10 ** p.R), C_ = (p) => rund(10 ** p.C), F_ = (p) => rund(10 ** p.f);
  const dekade = (e) => ['1', '10', '100', '1k', '10k', '100k', '1M'][e];
  const dB = (v) => 20 * Math.log10(v);
  /** Zahl ohne Einheit mit drei gültigen Stellen (kein SI-Vorsatz wie „847 m“). */
  const zahl3 = (v) => {
    const a = Math.abs(v);
    const s = a >= 100 ? String(Math.round(v)) : a >= 0.001 ? String(Number(v.toPrecision(3))) : v.toExponential(1);
    return (BT.sprache === 'en' ? s : s.replace('.', ',')).replace(/^-/, '−');
  };

  BT.register({
    id: 'rcfilter', name: 'RC-Tiefpass und Hochpass',
    kurz: 'Ein Widerstand und ein Kondensator trennen hohe von tiefen Frequenzen – die einfachste Filterschaltung der Elektronik.',
    suchwoerter: ['rc-glied', 'rc glied', 'tiefpass', 'hochpass', 'filter', 'grenzfrequenz', 'eckfrequenz', 'bode', 'bode-diagramm', 'frequenzgang', 'amplitudengang', 'phasengang', 'phasenverschiebung', 'zeitkonstante', 'integrierglied', 'differenzierglied', 'koppelkondensator', 'entstörung', 'dezibel', 'db', '-3 db', 'dekade'],
    symbol(svg) {
      BT.draht(svg, [[18, 30], [40, 30]]);
      BT.zweipol(svg, 'R', 40, 30, 96, 30, { halb: 18 });
      BT.draht(svg, [[96, 30], [116, 30], [142, 30]]);
      BT.zweipol(svg, 'C', 116, 30, 116, 80, { halb: 14 });
      BT.draht(svg, [[18, 80], [116, 80], [142, 80]]);
      BT.knoten(svg, 116, 30); BT.knoten(svg, 116, 80);
      for (const [px, py] of [[14, 30], [14, 80], [146, 30], [146, 80]])
        BT.anschluss(BT.el(svg, 'circle', { cx: px, cy: py, r: 4, class: 'symbol' }), px, py);
    },
    abschnitte: {
      aufbau: `
        <p>Ein <b>RC-Glied</b> besteht aus nur zwei Bauteilen: einem <a href="#widerstand">Widerstand</a> R und einem <a href="#kondensator">Kondensator</a> C. Sie bilden einen <b>Spannungsteiler</b>, dessen einer Teil – der Kondensator – frequenzabhängig ist. Die Eingangsspannung U<sub>ein</sub> liegt an der Reihenschaltung, die Ausgangsspannung U<sub>aus</sub> wird an einem der beiden Bauteile abgegriffen. Welches es ist, entscheidet über die Wirkung:</p>
        <table>
          <tr><th>Schaltung</th><th>Längsglied (in der Leitung)</th><th>Querglied (Ausgang)</th><th>lässt durch</th></tr>
          <tr><td><b>Tiefpass</b></td><td>Widerstand R</td><td>Kondensator C</td><td>tiefe Frequenzen und Gleichspannung</td></tr>
          <tr><td><b>Hochpass</b></td><td>Kondensator C</td><td>Widerstand R</td><td>hohe Frequenzen, sperrt Gleichspannung</td></tr>
        </table>
        <p>Beide Schaltungen sind <b>passive Filter erster Ordnung</b>: passiv, weil sie ohne Stromversorgung und Verstärker auskommen; erster Ordnung, weil nur ein einziger Energiespeicher (der Kondensator) darin steckt. In der Praxis sind R und C einfache Standardbauteile – Metallschichtwiderstände und Keramik- oder Folienkondensatoren. Elkos taugen wegen ihrer großen Toleranz (meist ±20 %) und ihrer Polung kaum für Filter, außer als Koppelkondensator.</p>
        <p>Wichtig für das Verständnis: Die Schaltung arbeitet nur so wie berechnet, wenn die <b>Quelle niederohmig</b> und die <b>Last hochohmig</b> ist. Ein Verbraucher am Ausgang liegt parallel zum Querglied und verschiebt die Grenzfrequenz. Deshalb folgt einem RC-Filter oft ein <a href="#opv">Operationsverstärker</a> als Puffer.</p>`,
      funktion: `
        <p>Der Kondensator hat für Wechselspannung einen <b>Blindwiderstand</b> X<sub>C</sub> = 1 / (2π · f · C): Bei tiefen Frequenzen ist er sehr groß (für Gleichspannung unendlich), bei hohen Frequenzen sehr klein. Der Widerstand R bleibt dagegen immer gleich. Der Spannungsteiler aus R und X<sub>C</sub> ändert also mit der Frequenz sein Teilungsverhältnis.</p>
        <p><b>Tiefpass:</b> Bei tiefen Frequenzen ist X<sub>C</sub> ≫ R – fast die ganze Spannung liegt am Kondensator, also am Ausgang. Bei hohen Frequenzen schließt der Kondensator den Ausgang praktisch kurz, die Spannung fällt an R ab. <b>Hochpass:</b> genau umgekehrt – der Kondensator in der Leitung sperrt tiefe Frequenzen und lässt hohe durch.</p>
        <p>Die Grenze zwischen „durchlassen“ und „sperren“ ist die <b>Grenzfrequenz f<sub>g</sub></b> (auch Eck- oder −3-dB-Frequenz). Dort ist X<sub>C</sub> genau so groß wie R. Weil sich die Spannungen an R und C nicht einfach addieren, sondern um 90° gegeneinander verschoben sind, liegt am Ausgang dort nicht die Hälfte, sondern 1/√2 ≈ 70,7 % der Eingangsspannung an – das sind −3 dB. Gleichzeitig ist der Ausgang um genau <b>45°</b> verschoben: beim Tiefpass nacheilend (−45°), beim Hochpass voreilend (+45°).</p>
        <p>Weit hinter der Grenzfrequenz (im Sperrbereich) halbiert sich die Ausgangsspannung bei jeder Frequenzverdopplung. Im <b>Bode-Diagramm</b> – Pegel in Dezibel über einer logarithmischen Frequenzachse – wird daraus eine Gerade mit der Steigung <b>−20 dB pro Dekade</b> (= −6 dB pro Oktave): zehnfache Frequenz, ein Zehntel der Spannung. Die Phase nähert sich dort −90° (Tiefpass) bzw. geht im Durchlassbereich gegen 0°.</p>
        <p><b>Im Zeitbereich</b> sieht man dasselbe anders: Bei einem Rechtecksignal lädt sich der Kondensator über R mit der <b>Zeitkonstante τ = R · C</b> auf. Der Tiefpass rundet die Flanken ab (bei sehr hoher Frequenz bleibt nur ein kleines Dreieck übrig – er wirkt als <b>Integrierglied</b>), der Hochpass lässt nur die Sprünge durch, die danach exponentiell abklingen (bei tiefer Frequenz bleiben nur Nadeln – <b>Differenzierglied</b>). Nach 1 τ sind 63 % erreicht, nach 5 τ gilt der Ladevorgang als abgeschlossen.</p>
        <p class="merke">Grenzfrequenz f<sub>g</sub> = 1 / (2π · R · C). Dort: Ausgang = 70,7 % (−3 dB), Phasenverschiebung 45°. Dahinter fällt der Pegel mit 20 dB pro Dekade. Zeitkonstante und Grenzfrequenz sind zwei Seiten derselben Medaille: τ = 1 / (2π · f<sub>g</sub>).</p>`,
      formeln: `
        <span class="formel">X<sub>C</sub> = 1 / (2π · f · C) &nbsp;&nbsp; τ = R · C</span>
        <span class="formel">f<sub>g</sub> = 1 / (2π · R · C) = 1 / (2π · τ)</span>
        <span class="formel">Tiefpass: &nbsp; U<sub>aus</sub>/U<sub>ein</sub> = 1 / √(1 + (f/f<sub>g</sub>)²) &nbsp;&nbsp; φ = −arctan(f/f<sub>g</sub>)</span>
        <span class="formel">Hochpass: &nbsp; U<sub>aus</sub>/U<sub>ein</sub> = (f/f<sub>g</sub>) / √(1 + (f/f<sub>g</sub>)²) &nbsp;&nbsp; φ = 90° − arctan(f/f<sub>g</sub>)</span>
        <span class="formel">Pegel in dB: &nbsp; A = 20 · lg(U<sub>aus</sub>/U<sub>ein</sub>) &nbsp;&nbsp; (0,707 → −3 dB, 0,1 → −20 dB, 0,01 → −40 dB)</span>
        <span class="formel">Rechteck, Tiefpass: &nbsp; u<sub>C</sub>(t) = U<sub>end</sub> + (U<sub>start</sub> − U<sub>end</sub>) · e<sup>−t/τ</sup></span>
        <p>Beispiel: R = 1 kΩ, C = 100 nF → τ = 100 µs, f<sub>g</sub> = 1 / (2π · 100 µs) ≈ 1,59 kHz. Bei 15,9 kHz (eine Dekade darüber) lässt der Tiefpass noch rund 10 % durch (−20 dB), bei 159 kHz rund 1 % (−40 dB).</p>
        <table>
          <tr><th>Anwendung</th><th>typische Dimensionierung</th><th>f<sub>g</sub></th></tr>
          <tr><td>Koppelkondensator vor Audioverstärker (Hochpass)</td><td>C = 1 µF Folie, R = 47 kΩ Eingangswiderstand</td><td>≈ 3,4 Hz</td></tr>
          <tr><td>Anti-Aliasing vor dem ADC eines Mikrocontrollers (Tiefpass)</td><td>R = 1 kΩ, C = 100 nF (X7R)</td><td>≈ 1,6 kHz</td></tr>
          <tr><td>PWM-Signal zu Gleichspannung glätten (Tiefpass)</td><td>R = 10 kΩ, C = 1 µF bei 1 kHz PWM</td><td>≈ 16 Hz</td></tr>
          <tr><td>Tastenentprellung (Tiefpass)</td><td>R = 10 kΩ, C = 100 nF, τ = 1 ms</td><td>≈ 160 Hz</td></tr>
          <tr><td>Höhen- und Bassregler, Lautsprecherweichen 1. Ordnung</td><td>R einige kΩ, C 10 nF … 1 µF</td><td>100 Hz … 10 kHz</td></tr>
          <tr><td>HF-Entkopplung an Versorgungsanschlüssen</td><td>R = 10 … 100 Ω, C = 100 nF</td><td>16 … 160 kHz</td></tr>
        </table>
        <p class="klein">In der Animation: ideale Quelle mit 1 V Scheitelwert, unbelasteter Ausgang. Beim Rechteck beziehen sich Pegel und Phase auf die Grundschwingung.</p>`,
      anwendungen: `
        <ul>
          <li><b>Koppelkondensatoren</b> (Hochpass) zwischen Verstärkerstufen: Sie lassen das Tonsignal durch und halten die Gleichspannung des Arbeitspunkts fern – siehe <a href="#audioverstaerker">Audioverstärker</a> und <a href="#transistor">Transistor</a>.</li>
          <li><b>Anti-Aliasing-Filter</b> vor einem <a href="#adwandler">A/D-Wandler</a>: Frequenzen über der halben Abtastrate müssen vorher weg, sonst erscheinen sie als falsche Töne.</li>
          <li><b>PWM-Glättung</b>: Ein <a href="#mikrocontroller">Mikrocontroller</a> erzeugt mit Pulsweitenmodulation und einem RC-Tiefpass eine einstellbare Gleichspannung (einfacher D/A-Wandler).</li>
          <li><b>Tastenentprellung</b> und Störunterdrückung an Eingängen, oft zusammen mit einem Schmitt-Trigger.</li>
          <li><b>Klangregelung</b>: Bass- und Höhenregler in Verstärkern und Mischpulten, einfache Frequenzweichen für Hochtöner.</li>
          <li><b>Zeitglieder</b>: Die Zeitkonstante τ = R · C bestimmt Verzögerungen, etwa beim Reset von Mikrocontrollern oder im <a href="#ne555">NE555</a>.</li>
          <li><b>Entstörung</b>: RC-Glieder an Versorgungs- und Signalleitungen halten hochfrequente Störungen fern, RC-Snubber dämpfen Schaltspitzen an <a href="#relais">Relais</a>, <a href="#triac">Triacs</a> und <a href="#thyristor">Thyristoren</a>.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#widerstand">Widerstand</a> und <a href="#kondensator">Kondensator</a>:</b> Das Produkt R · C allein bestimmt die Grenzfrequenz. Doppeltes R oder doppeltes C halbieren f<sub>g</sub> – welches man ändert, hängt davon ab, wie stark Quelle und Last belasten.</li>
          <li><b>Mit der Last:</b> Ein Lastwiderstand R<sub>L</sub> am Ausgang liegt parallel zum Querglied. Beim Tiefpass sinkt dadurch die Ausgangsspannung schon im Durchlassbereich und f<sub>g</sub> steigt. Faustregel: R<sub>L</sub> ≥ 10 · R.</li>
          <li><b>Mit der Quelle:</b> Ihr Innenwiderstand addiert sich zu R. Ein Funktionsgenerator mit 50 Ω verschiebt ein Filter mit R = 100 Ω deutlich.</li>
          <li><b>Mit dem <a href="#opv">Operationsverstärker</a>:</b> Als Spannungsfolger entkoppelt er Filter und Last; mit zwei RC-Gliedern im Rückkopplungszweig entsteht ein <b>aktives Filter zweiter Ordnung</b> (−40 dB/Dekade), etwa die <a href="#sallenkey">Sallen-Key-Schaltung</a>.</li>
          <li><b>Hintereinander geschaltet:</b> Zwei RC-Glieder in Reihe ergeben zwar −40 dB/Dekade, belasten sich aber gegenseitig. Drei Hochpässe hintereinander drehen die Phase um 180° – das nutzt der <a href="#phasenschieber">Phasenschieber-Oszillator</a>. Tief- und Hochpass zusammen bilden in der <a href="#wienbruecke">Wien-Brücke</a> einen Bandpass.</li>
          <li><b>Mit der <a href="#spule">Spule</a>:</b> Ein RL-Glied wirkt spiegelbildlich (Spule in der Leitung = Tiefpass) mit f<sub>g</sub> = R / (2π · L); L und C zusammen ergeben ein Filter zweiter Ordnung mit Resonanz.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Tief- und Hochpass im Zeit- und Frequenzbereich',
      beschreibung: 'Wähle Tief- oder Hochpass, stelle R, C und die Eingangsfrequenz ein. Oben rechts zeigt ein Oszilloskop Ein- und Ausgang (zwei Perioden, die Messmarke läuft in Zeitlupe), unten das Bode-Diagramm mit Grenzfrequenz, −3-dB-Linie und der Asymptote mit −20 dB/Dekade sowie die Phasenverschiebung. Der orange Punkt ist die gerade eingestellte Frequenz. Probiere ein Rechteck weit unter und weit über f_g.',
      viewBox: '0 0 800 510',
      regler: [
        { id: 'art', label: 'Schaltung', typ: 'auswahl', wert: 'tp', optionen: [['tp', 'Tiefpass'], ['hp', 'Hochpass']] },
        { id: 'form', label: 'Eingangssignal', typ: 'auswahl', wert: 'sinus', optionen: [['sinus', 'Sinus'], ['rechteck', 'Rechteck']] },
        { id: 'f', label: 'Frequenz', min: 1, max: 5, schritt: 0.05, wert: 3, format: v => BT.fmt(rund(10 ** v), 'Hz', 2) },
        { id: 'R', label: 'Widerstand R', min: 2, max: 5, schritt: 0.05, wert: 3, format: v => BT.fmt(rund(10 ** v), 'Ω', 2) },
        { id: 'C', label: 'Kondensator C', min: -9, max: -5, schritt: 0.05, wert: -7, format: v => BT.fmt(rund(10 ** v), 'F', 2) },
      ],
      setup(c) {
        const s = c.svg;
        c.phase = 0;
        c.titel = BT.text(s, 220, 30, '', 'beschr');
        BT.zweipol(s, 'quelle', 70, 200, 70, 80, { halb: 22, wechsel: true, hilfe: [BT.T('Funktionsgenerator', 'Function generator'), ''],
          hilfeText: () => BT.T(`Liefert ein ${c.p.form === 'sinus' ? 'Sinus' : 'Rechteck'}signal mit 1 V Scheitelwert und ${BT.fmt(F_(c.p), 'Hz')}. Sein Innenwiderstand ist hier vernachlässigt.`,
            `Supplies a ${c.p.form === 'sinus' ? 'sine' : 'square'} wave with a peak of 1 V at ${BT.fmt(F_(c.p), 'Hz')}. Its internal resistance is neglected here.`) });
        BT.text(s, 46, 146, 'U_ein', 'beschr', 'end');
        BT.text(s, 46, 164, 'Û = 1 V', 'klein-beschr', 'end');
        BT.draht(s, [[70, 80], [110, 80]]);
        BT.draht(s, [[230, 80], [300, 80], [370, 80]]);
        BT.draht(s, [[70, 200], [300, 200], [370, 200]]);
        BT.knoten(s, 300, 80); BT.knoten(s, 300, 200);
        c.teile = BT.el(s, 'g');
        // Ausgangsklemmen (offene Kreise) mit Spannungspfeil
        const kl = BT.el(s, 'g');
        for (const py of [80, 200]) BT.anschluss(BT.el(kl, 'circle', { cx: 370, cy: py, r: 4.5, class: 'symbol' }), 370, py);
        BT.treffer(kl, 360, 70, 80, 140);
        BT.hilfe(kl, BT.T('Ausgang U_aus', 'Output U_out'), () => BT.T(`Hier wird die Ausgangsspannung abgegriffen – ${c.p.art === 'tp' ? 'am Kondensator' : 'am Widerstand'}. Gerade: ${zahl3(c.Hb)} der Eingangsamplitude (${BT.fmt(dB(c.Hb), 'dB')}). Der Ausgang ist unbelastet.`,
          `This is where the output voltage is taken off – ${c.p.art === 'tp' ? 'across the capacitor' : 'across the resistor'}. Currently ${zahl3(c.Hb)} of the input amplitude (${BT.fmt(dB(c.Hb), 'dB')}). The output is unloaded.`));
        BT.el(s, 'line', { x1: 392, y1: 94, x2: 392, y2: 186, class: 'draht duenn' });
        BT.pfeil(s, 392, 188, 0, 1, 10, 4);
        BT.text(s, 400, 146, 'U_aus', 'beschr', 'start');
        c.fluss = new BT.Fluss(s, 'M70,200 L70,80 L300,80 L300,200 L70,200', 18);

        c.zeit = diagramm(s, { x: 480, y: 60, b: 290, h: 150, xmin: 0, xmax: 2, ymin: -2.2, ymax: 2.2,
          titel: BT.T('Oszilloskop', 'Oscilloscope'), yname: BT.T('U in V', 'U in V'),
          hilfe: [BT.T('Oszilloskop: Ein- und Ausgang', 'Oscilloscope: input and output'), () => BT.T(`Zwei Perioden des Eingangssignals (${BT.fmt(F_(c.p), 'Hz')}). Die Ausgangsspannung ist hier ${zahl3(c.Hb)}-mal so groß und um ${BT.fmt(c.phi, '°')} verschoben. Die senkrechte Linie ist die Messmarke; sie läuft in Zeitlupe.`,
            `Two periods of the input signal (${BT.fmt(F_(c.p), 'Hz')}). The output is ${zahl3(c.Hb)} times the input here and shifted by ${BT.fmt(c.phi, '°')}. The vertical line is the cursor; it moves in slow motion.`)] });
        c.zeit.achsen([], [[2, '2'], [1, '1'], [0, '0'], [-1, '−1'], [-2, '−2']]);
        c.zeit.legende([['U_ein', 'kurve2'], ['U_aus', 'kurve1']]);
        c.kEin = c.zeit.kurve('kurve2'); c.kAus = c.zeit.kurve('kurve1');
        c.marke = c.zeit.senkrecht('stroke-width:1.2;stroke-dasharray:4 3');
        c.pEin = c.zeit.punkt('kurve2', 4); c.pAus = c.zeit.punkt('kurve1', 4);

        c.bode = diagramm(s, { x: 70, y: 320, b: 310, h: 150, xmin: 0, xmax: 6, ymin: -60, ymax: 5,
          titel: BT.T('Amplitudengang', 'Magnitude'), yname: BT.T('U_aus/U_ein in dB', 'U_out/U_in in dB'), xname: BT.T('f in Hz', 'f in Hz'),
          hilfe: [BT.T('Bode-Diagramm: Amplitudengang', 'Bode plot: magnitude'), () => BT.T(`Pegel des Ausgangs in Dezibel über der Frequenz (logarithmisch, jede Teilung eine Dekade). Gestrichelt: die −3-dB-Linie, die Grenzfrequenz f_g = ${BT.fmt(c.fg, 'Hz')} und die Asymptote mit −20 dB pro Dekade. Der orange Punkt ist die eingestellte Frequenz.`,
            `Output level in decibels versus frequency (logarithmic, one division per decade). Dashed: the −3 dB line, the cut-off frequency f_g = ${BT.fmt(c.fg, 'Hz')} and the asymptote of −20 dB per decade. The orange dot is the frequency you have set.`)] });
        c.bode.achsen([0, 1, 2, 3, 4, 5, 6].map(e => [e, dekade(e)]), [[0, '0'], [-20, '−20'], [-40, '−40'], [-60, '−60']]);
        c.bode.legende([[BT.T('Asymptote 20 dB/Dekade', 'asymptote 20 dB/decade'), 'kurve3']]);
        c.l3 = c.bode.waagerecht('stroke-width:1.2;stroke-dasharray:5 4', 'kurve2'); c.l3.setze(-3);
        c.lfg1 = c.bode.senkrecht('stroke-width:1.2;stroke-dasharray:5 4');
        c.asym = c.bode.kurve('kurve3', 'stroke-width:1.6;stroke-dasharray:6 4');
        c.kBode = c.bode.kurve('kurve1');
        c.t3 = BT.text(c.bode.g, 76, 0, '−3 dB', 'achse', 'start');
        c.tfg1 = BT.text(c.bode.g, 0, 464, 'f_g', 'achse', 'start');
        c.pBode = c.bode.punkt();

        c.phas = diagramm(s, { x: 480, y: 320, b: 290, h: 150, xmin: 0, xmax: 6, ymin: -90, ymax: 90,
          titel: BT.T('Phasenverschiebung', 'Phase shift'), yname: BT.T('φ in °', 'φ in °'), xname: BT.T('f in Hz', 'f in Hz'),
          hilfe: [BT.T('Phasengang', 'Phase response'), () => BT.T(`Um wie viel Grad der Ausgang gegenüber dem Eingang verschoben ist. Bei der Grenzfrequenz sind es genau ${c.p.art === 'tp' ? '−45° (nacheilend)' : '+45° (voreilend)'}; gerade ${BT.fmt(c.phi, '°')}.`,
            `By how many degrees the output is shifted relative to the input. At the cut-off frequency it is exactly ${c.p.art === 'tp' ? '−45° (lagging)' : '+45° (leading)'}; currently ${BT.fmt(c.phi, '°')}.`)] });
        c.phas.achsen([0, 1, 2, 3, 4, 5, 6].map(e => [e, dekade(e)]), [[90, '90'], [45, '45'], [0, '0'], [-45, '−45'], [-90, '−90']]);
        c.lfg2 = c.phas.senkrecht('stroke-width:1.2;stroke-dasharray:5 4');
        c.kPhase = c.phas.kurve('kurve1');
        c.tfg2 = BT.text(c.phas.g, 0, 464, 'f_g', 'achse', 'start');
        c.pPhase = c.phas.punkt();
      },
      aenderung(c) {
        const tp = c.p.art === 'tp', R = R_(c.p), C = C_(c.p), f = F_(c.p);
        const tau = R * C, fg = 1 / (2 * Math.PI * tau), q = f / fg;
        Object.assign(c, { tau, fg, R, C, f });
        c.Hb = tp ? 1 / Math.hypot(1, q) : q / Math.hypot(1, q);
        c.phi = (tp ? -Math.atan(q) : Math.PI / 2 - Math.atan(q)) * 180 / Math.PI;
        BT.setText(c.titel, tp ? BT.T('RC-Tiefpass', 'RC low-pass') : BT.T('RC-Hochpass', 'RC high-pass'));
        // Längs- und Querglied je nach Schaltung tauschen
        c.teile.remove(); c.teile = BT.el(c.svg, 'g');
        c.svg.insertBefore(c.teile, c.fluss.g);
        const hR = [BT.T('Widerstand R', 'Resistor R'), ''], hC = [BT.T('Kondensator C', 'Capacitor C'), ''];
        const txtR = () => BT.T(`R = ${BT.fmt(c.R, 'Ω')}. ${tp ? 'In der Leitung: Durch ihn wird der Kondensator geladen.' : 'Am Ausgang: Die Spannung an ihm ist das Ausgangssignal.'}`,
          `R = ${BT.fmt(c.R, 'Ω')}. ${tp ? 'In the line: the capacitor is charged through it.' : 'At the output: the voltage across it is the output signal.'}`);
        const txtC = () => BT.T(`C = ${BT.fmt(c.C, 'F')}, Blindwiderstand bei ${BT.fmt(c.f, 'Hz')}: X_C = ${BT.fmt(1 / (2 * Math.PI * c.f * c.C), 'Ω')} (R = ${BT.fmt(c.R, 'Ω')}).`,
          `C = ${BT.fmt(c.C, 'F')}, reactance at ${BT.fmt(c.f, 'Hz')}: X_C = ${BT.fmt(1 / (2 * Math.PI * c.f * c.C), 'Ω')} (R = ${BT.fmt(c.R, 'Ω')}).`);
        if (tp) {
          BT.zweipol(c.teile, 'R', 110, 80, 230, 80, { halb: 30, hilfe: hR, hilfeText: txtR });
          BT.zweipol(c.teile, 'C', 300, 80, 300, 200, { halb: 26, hilfe: hC, hilfeText: txtC });
        } else {
          BT.zweipol(c.teile, 'C', 110, 80, 230, 80, { halb: 30, hilfe: hC, hilfeText: txtC });
          BT.zweipol(c.teile, 'R', 300, 80, 300, 200, { halb: 26, hilfe: hR, hilfeText: txtR });
        }
        BT.text(c.teile, 170, 52, (tp ? 'R = ' + BT.fmt(R, 'Ω', 2) : 'C = ' + BT.fmt(C, 'F', 2)), 'beschr');
        BT.text(c.teile, 278, 146, (tp ? 'C = ' + BT.fmt(C, 'F', 2) : 'R = ' + BT.fmt(R, 'Ω', 2)), 'beschr', 'end');

        // Zeitbereich: stationärer Verlauf über zwei Perioden (Rechteck: exakte e-Funktion)
        const T = 1 / f, rechteck = c.p.form === 'rechteck';
        const V = Math.tanh(T / (4 * tau));
        c.uEin = (ph) => (rechteck ? (ph % 1 < 0.5 ? 1 : -1) : Math.sin(2 * Math.PI * ph));
        c.uAus = (ph) => {
          let tpw;
          if (rechteck) {
            const r = ph % 1, ein = c.uEin(ph);
            const t = (r < 0.5 ? r : r - 0.5) * T;
            tpw = ein + (-ein * V - ein) * Math.exp(-t / tau);
          } else tpw = Math.sin(2 * Math.PI * ph - Math.atan(q)) / Math.hypot(1, q);
          return tp ? tpw : c.uEin(ph) - tpw;
        };
        const n = 400, pe = [], pa = [];
        for (let i = 0; i <= n; i++) {
          const ph = 2 * i / n;
          if (rechteck && i > 0 && i < n && (i % (n / 4)) === 0) {   // senkrechte Flanken exakt zeichnen
            pe.push([ph, c.uEin(ph - 1e-9)]); pa.push([ph, c.uAus(ph - 1e-9)]);
          }
          pe.push([ph, c.uEin(ph)]); pa.push([ph, c.uAus(ph)]);
        }
        c.zeit.setze(c.kEin, pe); c.zeit.setze(c.kAus, pa);
        const tEinheit = T * 2 >= 1 ? ['s', 1] : T * 2 >= 1e-3 ? ['ms', 1e3] : ['µs', 1e6];
        const zahl = (v) => { const s = String(Number((v * tEinheit[1]).toPrecision(3))); return BT.sprache === 'en' ? s : s.replace('.', ','); };
        c.zeit.achsen([[0, '0'], [0.5, zahl(T / 2)], [1, zahl(T)], [1.5, zahl(1.5 * T)], [2, zahl(2 * T)]],
          [[2, '2'], [1, '1'], [0, '0'], [-1, '−1'], [-2, '−2']], 't in ' + tEinheit[0]);

        // Frequenzbereich
        const lfg = Math.log10(fg), pb = [], pp = [], pasym = [];
        for (let i = 0; i <= 240; i++) {
          const e = 6 * i / 240, qq = 10 ** e / fg;
          const H = tp ? 1 / Math.hypot(1, qq) : qq / Math.hypot(1, qq);
          pb.push([e, dB(H)]);
          pp.push([e, (tp ? -Math.atan(qq) : Math.PI / 2 - Math.atan(qq)) * 180 / Math.PI]);
        }
        c.bode.setze(c.kBode, pb); c.phas.setze(c.kPhase, pp);
        // Asymptote: ab f_g mit −20 dB/Dekade (Tiefpass) bzw. bis f_g mit +20 dB/Dekade (Hochpass)
        if (tp) pasym.push([-1, 0], [lfg, 0], [lfg + 4, -80]);
        else pasym.push([lfg - 4, -80], [lfg, 0], [7, 0]);
        c.bode.setze(c.asym, pasym);
        c.lfg1.setze(lfg); c.lfg2.setze(lfg);
        const innen = lfg >= 0 && lfg <= 6;
        c.lfg1.style.display = c.lfg2.style.display = innen ? '' : 'none';
        // Beschriftung f_g: neben die gestrichelte Linie, oben oder unten – dort, wo die Kurve weiter weg ist
        const fgText = innen ? 'f_g' : (lfg < 0 ? 'f_g < 1 Hz' : 'f_g > 1 MHz');
        const setzeFg = (el, d, fn) => {
          const e = BT.clamp(lfg, 0, 6), px = innen ? d.xp(lfg) + 4 : (lfg < 0 ? d.x + 6 : d.x + d.b - 74);
          const eProbe = innen ? e + 0.3 : (lfg < 0 ? 0.6 : 5.4);
          const yk = d.yp(fn(10 ** eProbe / fg)), oben = d.y + 16, unten = d.y + d.h - 8;
          el.setAttribute('x', Math.min(px, d.x + d.b - 74).toFixed(1));
          el.setAttribute('y', Math.abs(yk - oben) > Math.abs(yk - unten) ? oben : unten);
          BT.setText(el, fgText);
        };
        setzeFg(c.tfg1, c.bode, (qq) => dB(tp ? 1 / Math.hypot(1, qq) : qq / Math.hypot(1, qq)));
        setzeFg(c.tfg2, c.phas, (qq) => (tp ? -Math.atan(qq) : Math.PI / 2 - Math.atan(qq)) * 180 / Math.PI);
        c.t3.setAttribute('x', 76); c.t3.setAttribute('y', c.bode.yp(-3) + 13);
        c.pBode.setze(Math.log10(f), dB(c.Hb)); c.pPhase.setze(Math.log10(f), c.phi);

        c.anzeige(BT.T('Grenzfrequenz f_g = 1/(2πRC)', 'Cut-off frequency f_g = 1/(2πRC)'), BT.fmt(fg, 'Hz'));
        c.anzeige(BT.T('Zeitkonstante τ = R·C', 'Time constant τ = R·C'), BT.fmt(tau, 's'));
        c.anzeige(BT.T('Frequenz / Grenzfrequenz', 'Frequency / cut-off frequency'), zahl3(q));
        c.anzeige(BT.T('Verstärkung U_aus/U_ein', 'Gain U_out/U_in'), zahl3(c.Hb) + ' = ' + BT.fmt(dB(c.Hb), 'dB'), Math.abs(q - 1) < 0.06);
        c.anzeige(BT.T('Phasenverschiebung φ', 'Phase shift φ'), BT.fmt(c.phi, '°'));
        c.anzeige(BT.T('Durchlass oder Sperrbereich?', 'Pass band or stop band?'),
          Math.abs(Math.log10(q)) < 0.3 ? BT.T('Übergang (nahe f_g)', 'transition (near f_g)')
            : ((q < 1) === tp ? BT.T('Durchlassbereich', 'pass band') : BT.T('Sperrbereich', 'stop band')));
        c.anzeige(BT.T('Periodendauer / τ', 'Period / τ'), zahl3(T / tau));
      },
      update(c, dt) {
        c.phase = (c.phase + dt / 3) % 2;                 // Messmarke: zwei Perioden in drei Sekunden
        const ue = c.uEin(c.phase), ua = c.uAus(c.phase);
        c.marke.setze(c.phase);
        c.pEin.setze(c.phase, ue); c.pAus.setze(c.phase, ua);
        // Strom in der Masche (Spannung 1 V Scheitelwert): Tiefpass i = (u_ein − u_aus)/R, Hochpass i = u_aus/R
        const i = (c.p.art === 'tp' ? ue - ua : ua) / c.R;
        c.fluss.setV(-BT.vAusStrom(i, 1e-3));
        c.anzeige(BT.T('Momentanwert U_ein', 'Instantaneous U_in'), BT.fmt(ue, 'V'));
        c.anzeige(BT.T('Momentanwert U_aus', 'Instantaneous U_out'), BT.fmt(ua, 'V'));
        c.anzeige(BT.T('Strom durch R', 'Current through R'), BT.fmt(i, 'A'));
        c.fluss.step(dt);
      },
    }],
  });
})();
