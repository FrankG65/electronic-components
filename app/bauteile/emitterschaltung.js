/* Schaltung: Transistor-Verstärker in Emitterschaltung */
(() => {
  // Werte der Animation: BC547B an 12 V, klassische Dimensionierung aus dem Lehrbuch
  const UB = 12, B = 250, VT = 0.02585, UCESAT = 0.2;
  const IS = 1e-3 / Math.exp(0.65 / VT);    // Sperrstrom so gewählt, dass U_BE bei 1 mA genau 0,65 V beträgt
  const R1 = 47e3, RE = 1e3;                // oberer Teilerwiderstand und Emitterwiderstand fest
  const N = 200;                            // Stützstellen je Signalperiode
  const TP = 2;                             // eine Periode des 1-kHz-Signals dauert in der Zeitlupe 2 s
  const IB_KURVEN = [5e-6, 10e-6, 15e-6, 20e-6, 25e-6];
  const UA_EARLY = 100;                     // Early-Spannung: leichte Steigung der Ausgangskennlinien

  /** Amplitude aus der Reglerstellung (dB über 1 mV): 0 … 60 → 1 mV … 1 V. */
  const amplitude = (k) => 1e-3 * Math.pow(10, k / 20);

  /** Gleichstrom-Arbeitspunkt aus dem Basisspannungsteiler (mit Belastung durch den Basisstrom). */
  function arbeitspunkt(p) {
    const R2 = p.R2, RC = p.RC;
    const uth = UB * R2 / (R1 + R2), rth = R1 * R2 / (R1 + R2);
    let a = 1e-15, b = UB / RE;
    for (let i = 0; i < 80; i++) {          // Bisektion: U_th = I_B·R_th + U_BE(I_C) + I_E·R_E
      const m = Math.sqrt(a * b);
      const f = uth - m / B * rth - VT * Math.log(m / IS) - m * (B + 1) / B * RE;
      if (f > 0) a = m; else b = m;
    }
    let ic = Math.sqrt(a * b);
    const icSat = (UB - UCESAT) / (RC + RE * (B + 1) / B);
    const satt = ic > icSat;
    if (satt) ic = icSat;
    const ie = ic * (B + 1) / B;
    const uE = ie * RE, uC = UB - ic * RC;
    const uBasis = satt ? uE + 0.7 : uth - ic / B * rth;
    return { uth, rth, ic, ie, uE, uC, uce: uC - uE, uBasis, satt, re: VT / Math.max(ic, 1e-9) };
  }

  /** Augenblickswert: Kollektorstrom und Spannungen bei der Eingangsspannung u (Wechselanteil an der Basis). */
  function augenblick(p, ap, u) {
    const RC = p.RC;
    let ic, uE;
    if (p.CE) {
      // C_E hält die Emitterspannung fest: U_BE ändert sich um die volle Eingangsspannung
      uE = ap.uE;
      const ube = Math.min(1.0, (ap.uBasis - uE) + u);
      ic = ap.satt ? ap.ic : ap.ic * Math.exp((ube - (ap.uBasis - uE)) / VT);
      const icMax = Math.max(0, (UB - UCESAT - uE) / RC);
      ic = Math.min(ic, icMax);
    } else {
      // ohne C_E: U_Basis = U_BE(I_C) + I_E·R_E – starke Gegenkopplung
      const ub = ap.uBasis + u;
      let a = 1e-18, b = UB / RE;
      for (let i = 0; i < 70; i++) {
        const m = Math.sqrt(a * b);
        if (ub - VT * Math.log(m / IS) - m * (B + 1) / B * RE > 0) a = m; else b = m;
      }
      ic = Math.min(Math.sqrt(a * b), (UB - UCESAT) / (RC + RE * (B + 1) / B));
      uE = ic * (B + 1) / B * RE;
    }
    const uC = UB - ic * RC;
    return { ic, uE, uC, uce: uC - uE };
  }

  /** Lokale Hilfe: Ausgangskennlinienfeld mit mehreren Kurven, Arbeitsgerade, Aussteuerspur und Arbeitspunkt.
   *  BT.Kennlinie kann nur eine Kurve zeigen – das Kennlinienfeld braucht eine Kurvenschar. */
  function kennfeld(s, o) {
    const g = BT.el(s, 'g', { class: 'graph' });
    const { x, y, b, h } = o;
    BT.el(g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    for (let i = 1; i < 4; i++) BT.el(g, 'line', { x1: x, x2: x + b, y1: y + h * i / 4, y2: y + h * i / 4, class: 'gitter' });
    for (let i = 1; i < 4; i++) BT.el(g, 'line', { x1: x + b * i / 4, x2: x + b * i / 4, y1: y, y2: y + h, class: 'gitter' });
    BT.text(g, x, y - 6, o.titel, 'graph-titel', 'start');
    BT.text(g, x, y - 24, o.yname, 'achse', 'start');
    BT.text(g, x + b, y + h + 15, o.xname, 'achse', 'end');
    BT.text(g, x - 4, y + 10, o.ymaxText, 'achse', 'end');
    BT.text(g, x - 4, y + h, '0', 'achse', 'end');
    BT.text(g, x + b / 2, y + h + 15, o.xmitteText, 'achse', 'middle');
    const xp = (v) => x + (v - o.xmin) / (o.xmax - o.xmin) * b;
    const yp = (v) => y + h - (v - o.ymin) / (o.ymax - o.ymin) * h;
    const drin = (px, py) => px >= x - 0.01 && px <= x + b + 0.01 && py >= y - 0.01 && py <= y + h + 0.01;
    const schar = BT.el(g, 'g');
    const gerade = BT.el(g, 'polyline', { class: 'kurve kurve2', fill: 'none' });
    const spur = BT.el(g, 'polyline', { class: 'kurve kurve3', fill: 'none', style: 'stroke-width:5;opacity:.55' });
    const punkt = BT.el(g, 'circle', { r: 6, class: 'arbeitspunkt' });
    BT.hilfe(g, o.hilfeTitel, o.hilfe);
    const pts = (liste) => liste.map(([u, i]) => [xp(u), yp(i)]).filter(([px, py]) => drin(px, py))
      .map(([px, py]) => px.toFixed(1) + ',' + py.toFixed(1)).join(' ');
    return {
      schar(kurven) {
        while (schar.firstChild) schar.firstChild.remove();
        for (const k of kurven) {
          BT.el(schar, 'polyline', { class: 'kurve kurve1', fill: 'none', style: 'stroke-width:1.6;opacity:.8', points: pts(k.punkte) });
          const [u, i] = k.punkte[k.punkte.length - 1];
          if (yp(i) > y + 12) BT.text(schar, x + b - 3, yp(i) - 4, k.name, 'achse', 'end');
        }
      },
      gerade(a, e) {
        // Strecke an den Rahmen beschneiden (die Gerade kann oben hinausragen)
        const n = 60, liste = [];
        for (let k = 0; k <= n; k++) liste.push([BT.lerp(a[0], e[0], k / n), BT.lerp(a[1], e[1], k / n)]);
        gerade.setAttribute('points', pts(liste));
      },
      spur(liste) { spur.setAttribute('points', pts(liste)); },
      punkt(u, i) {
        punkt.setAttribute('cx', BT.clamp(xp(u), x + 6, x + b - 6).toFixed(1));
        punkt.setAttribute('cy', BT.clamp(yp(i), y + 6, y + h - 6).toFixed(1));
      },
    };
  }

  /** Lokale Hilfe: stehendes Oszillogramm über zwei Signalperioden mit wanderndem Zeitpunkt „jetzt“.
   *  Anders als BT.Zeitgraph skaliert es seine y-Achse passend zur Amplitude (Millivolt bis Volt). */
  function oszi(s, o) {
    const g = BT.el(s, 'g', { class: 'graph' });
    const { x, y, b, h } = o;
    BT.el(g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    BT.el(g, 'line', { x1: x, x2: x + b, y1: y + h / 2, y2: y + h / 2, class: 'nulllinie' });
    for (const f of [0.25, 0.75]) BT.el(g, 'line', { x1: x, x2: x + b, y1: y + h * f, y2: y + h * f, class: 'gitter' });
    BT.text(g, x, y - 6, o.titel, 'graph-titel', 'start');
    const oben = BT.text(g, x - 4, y + 10, '', 'achse', 'end');
    const unten = BT.text(g, x - 4, y + h, '', 'achse', 'end');
    if (o.tText) BT.text(g, x + b, y + h + 15, o.tText, 'achse', 'end');
    const kurve = BT.el(g, 'polyline', { class: 'kurve ' + o.klasse, fill: 'none' });
    const jetzt = BT.el(g, 'line', { y1: y, y2: y + h, style: 'stroke:var(--akzent2);stroke-width:1.5' });
    const marke = BT.el(g, 'circle', { r: 4.5, class: 'arbeitspunkt' });
    BT.hilfe(g, o.hilfeTitel, o.hilfe);
    let skala = 1, werte = [];
    return {
      setze(w, sk) {
        werte = w; skala = sk;
        BT.setText(oben, '+' + BT.fmt(sk, 'V', 2));
        BT.setText(unten, '−' + BT.fmt(sk, 'V', 2));
        const p = [];
        for (let k = 0; k <= 2 * N; k++) {
          const v = BT.clamp(w[k % N] / sk, -1, 1);
          p.push((x + b * k / (2 * N)).toFixed(1) + ',' + (y + h / 2 - v * h / 2 * 0.96).toFixed(1));
        }
        kurve.setAttribute('points', p.join(' '));
      },
      jetzt(phase2) {                         // phase2: 0 … 2 über beide Perioden
        const px = x + b * phase2 / 2;
        jetzt.setAttribute('x1', px.toFixed(1)); jetzt.setAttribute('x2', px.toFixed(1));
        const k = Math.floor((phase2 % 1) * N) % N;
        const v = BT.clamp((werte[k] || 0) / skala, -1, 1);
        marke.setAttribute('cx', px.toFixed(1)); marke.setAttribute('cy', (y + h / 2 - v * h / 2 * 0.96).toFixed(1));
      },
    };
  }

  /** Passende Skala (1-2-5-Reihe) für eine Amplitude. */
  function skalaFuer(a) {
    const reihe = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];
    return reihe.find(r => r >= a * 1.05) || 10;
  }

  /** Vernetzte Mini-Schaltung in verkleinerter Gruppe (für das Kachelsymbol). */
  function mini(svg, transform, zeichne) {
    const g = BT.el(svg, 'g', { transform });
    zeichne(g);
    // Linienstärke wie bei den anderen Kachelsymbolen; dicke Teile (Platten, Basisbalken) etwas schmaler als im großen Bild
    g.querySelectorAll('line, polyline, path, rect, circle').forEach(e => {
      e.style.vectorEffect = 'non-scaling-stroke';
      if (e.classList.contains('dicker')) e.style.strokeWidth = '4.5'; else if (e.classList.contains('dick')) e.style.strokeWidth = '3';
    });
    return g;
  }

  BT.register({
    id: 'emitterschaltung', name: 'Transistor-Verstärker (Emitterschaltung)',
    kurz: 'Die Grundschaltung des Verstärkers: Ein Transistor macht aus einem kleinen Wechselsignal ein großes – umgekehrt gepolt.',
    suchwoerter: ['emitterschaltung', 'verstärker', 'transistorverstärker', 'arbeitspunkt', 'arbeitsgerade', 'kennlinienfeld', 'spannungsteiler', 'basisspannungsteiler', 'emitterwiderstand', 'koppelkondensator', 'gegenkopplung', 'übersteuerung', 'clipping', 'phasendrehung', 'bc547', 'kleinsignal'],
    symbol(svg) {
      mini(svg, 'translate(-6,0) scale(0.45)', (g) => {
        // Mini-Schaltung: Basisteiler, NPN, R_C, R_E, Ein- und Ausgangskondensator
        BT.npn(g, 200, 110, 30);
        BT.draht(g, [[150, 30], [234, 30]]);
        BT.zweipol(g, 'R', 150, 30, 150, 110, { halb: 18, hilfe: false });
        BT.zweipol(g, 'R', 150, 110, 150, 190, { halb: 18, hilfe: false });
        BT.zweipol(g, 'C', 80, 110, 150, 110, { halb: 10, hilfe: false });
        BT.draht(g, [[150, 110], [200, 110]]);
        BT.zweipol(g, 'R', 234, 30, 234, 80, { halb: 15, hilfe: false });
        BT.zweipol(g, 'R', 234, 140, 234, 190, { halb: 15, hilfe: false });
        BT.zweipol(g, 'C', 234, 80, 300, 80, { halb: 10, hilfe: false });
        BT.draht(g, [[150, 190], [234, 190]]);
        BT.masseSym(g, 192, 190);
        BT.el(g, 'circle', { cx: 76, cy: 110, r: 4, class: 'symbol' });
        BT.el(g, 'circle', { cx: 304, cy: 80, r: 4, class: 'symbol' });
        BT.knoten(g, 150, 110); BT.knoten(g, 234, 80); BT.knoten(g, 192, 190);
      });
    },
    abschnitte: {
      aufbau: `
        <p>Die Emitterschaltung ist die wichtigste Grundschaltung des <a href="#transistor">Bipolartransistors</a>. Ihren Namen hat sie, weil der <b>Emitter</b> für das Wechselsignal der gemeinsame Bezugspunkt von Eingang und Ausgang ist: Das Signal kommt an die Basis, verstärkt wird es am Kollektor abgenommen. Die beiden anderen Grundschaltungen sind die Kollektorschaltung (Emitterfolger) und die Basisschaltung.</p>
        <p>Zu einer vollständigen Verstärkerstufe gehören neben dem NPN-Transistor (in der Animation ein BC547B) sechs Bauteile:</p>
        <ul>
          <li><b>Basisspannungsteiler R<sub>1</sub>/R<sub>2</sub></b> – zwei <a href="#widerstand">Widerstände</a> zwischen Betriebsspannung und Masse. Sie legen die Gleichspannung an der Basis fest und damit den <b>Arbeitspunkt</b>, also den Ruhezustand ohne Signal.</li>
          <li><b>Kollektorwiderstand R<sub>C</sub></b> – wandelt die Änderung des Kollektorstroms in eine Spannungsänderung um. An ihm entsteht das verstärkte Signal.</li>
          <li><b>Emitterwiderstand R<sub>E</sub></b> – sorgt für <b>Gegenkopplung</b>: Steigt der Strom, steigt die Emitterspannung und bremst den Transistor. Das stabilisiert den Arbeitspunkt gegen Temperatur und Exemplarstreuung.</li>
          <li><b>Emitterkondensator C<sub>E</sub></b> (wahlweise) – ein <a href="#elko">Elko</a> parallel zu R<sub>E</sub>. Er schließt R<sub>E</sub> für das Wechselsignal kurz und hebt die Gegenkopplung für das Signal auf: Die Verstärkung steigt stark.</li>
          <li><b>Koppelkondensatoren C<sub>K1</sub> und C<sub>K2</sub></b> – <a href="#kondensator">Kondensatoren</a> am Ein- und Ausgang. Sie lassen das Wechselsignal durch, sperren aber die Gleichspannung. So verschiebt weder die Signalquelle den Arbeitspunkt noch gelangt die Gleichspannung des Kollektors zur nächsten Stufe.</li>
        </ul>
        <p>Als Quelle dient in der Animation ein Sinusgenerator mit 1 kHz, die Versorgung liefert 12 V.</p>`,
      funktion: `
        <p><b>Ohne Signal</b> fließt ein Ruhestrom: Der Spannungsteiler hebt die Basis auf rund 2 V, am Emitter liegen davon etwa 0,65 V weniger, also rund 1,4 V. Über R<sub>E</sub> = 1 kΩ fließen damit etwa 1,4 mA – und fast derselbe Strom fließt durch R<sub>C</sub>. Am Kollektor stellt sich so eine Ruhespannung ein, um die das Signal später pendelt. Dieser Punkt liegt im <b>Ausgangskennlinienfeld</b> auf der <b>Arbeitsgeraden</b>: Sie verbindet den Leerlauf (I<sub>C</sub> = 0, U<sub>CE</sub> = U<sub>B</sub>) mit dem Kurzschlussstrom U<sub>B</sub>/(R<sub>C</sub> + R<sub>E</sub>).</p>
        <p><b>Mit Signal</b> schwankt die Basisspannung um den Ruhewert. Schon kleine Änderungen von U<sub>BE</sub> ändern den Kollektorstrom deutlich. Mehr Strom bedeutet mehr Spannungsabfall an R<sub>C</sub> – die Kollektorspannung <b>sinkt</b>. Steigt die Eingangsspannung, fällt also die Ausgangsspannung: Ausgang und Eingang sind um <b>180° phasenverschoben</b>. Das Minuszeichen in der Verstärkungsformel steht genau dafür.</p>
        <p>Wie stark verstärkt wird, entscheidet der Emitterzweig. <b>Ohne C<sub>E</sub></b> folgt die Emitterspannung der Basis fast eins zu eins, der Strom ändert sich um u<sub>e</sub>/R<sub>E</sub>. Die Verstärkung ist dann einfach v ≈ −R<sub>C</sub>/R<sub>E</sub>, hier etwa −4,7 – klein, aber sehr linear und unabhängig vom Transistorexemplar. <b>Mit C<sub>E</sub></b> bleibt der Emitter für das Signal fest; nur noch der kleine <b>differenzielle Emitterwiderstand</b> r<sub>e</sub> = U<sub>T</sub>/I<sub>C</sub> (rund 18 Ω bei 1,4 mA) bremst. Die Verstärkung springt auf rund −250, hängt aber vom Ruhestrom und der Temperatur ab, und weil die Diodenkennlinie gekrümmt ist, verzerrt die Stufe schon bei wenigen Millivolt Eingangsspannung sichtbar.</p>
        <p><b>Übersteuerung:</b> Der Kollektor kann nicht über die Betriebsspannung steigen (dann sperrt der Transistor, I<sub>C</sub> = 0) und nicht unter etwa 0,2 V über den Emitter sinken (Sättigung). Wird das Signal zu groß, schneidet die Stufe die Spitzen ab – das <b>Clipping</b>. Liegt der Arbeitspunkt nicht in der Mitte, stößt eine Halbwelle viel früher an als die andere.</p>
        <p class="merke">Der Arbeitspunkt gehört in die Mitte der Arbeitsgeraden, damit das Signal nach oben und unten gleich viel Platz hat. R<sub>E</sub> stabilisiert ihn, C<sub>E</sub> holt für das Signal die Verstärkung zurück – erkauft mit Verzerrung und Streuung. Gute Verstärker lassen deshalb einen Teil von R<sub>E</sub> unüberbrückt.</p>`,
      formeln: `
        <span class="formel">U<sub>Basis</sub> ≈ U<sub>B</sub> · R<sub>2</sub> / (R<sub>1</sub> + R<sub>2</sub>) &nbsp;&nbsp; (Querstrom ≥ 10 · I<sub>B</sub>)</span>
        <span class="formel">U<sub>E</sub> = U<sub>Basis</sub> − 0,65 V, &nbsp; I<sub>C</sub> ≈ I<sub>E</sub> = U<sub>E</sub> / R<sub>E</sub></span>
        <span class="formel">U<sub>CE</sub> = U<sub>B</sub> − I<sub>C</sub> · (R<sub>C</sub> + R<sub>E</sub>) &nbsp;&nbsp; (Arbeitsgerade)</span>
        <span class="formel">r<sub>e</sub> = U<sub>T</sub> / I<sub>C</sub> ≈ 26 mV / I<sub>C</sub></span>
        <span class="formel">ohne C<sub>E</sub>: &nbsp; v = −R<sub>C</sub> / (R<sub>E</sub> + r<sub>e</sub>) ≈ −R<sub>C</sub> / R<sub>E</sub></span>
        <span class="formel">mit C<sub>E</sub>: &nbsp; v ≈ −R<sub>C</sub> / r<sub>e</sub> = −R<sub>C</sub> · I<sub>C</sub> / U<sub>T</sub></span>
        <span class="formel">r<sub>ein</sub> ≈ R<sub>1</sub> ∥ R<sub>2</sub> ∥ β · (R<sub>E</sub> + r<sub>e</sub>), &nbsp; r<sub>aus</sub> ≈ R<sub>C</sub></span>
        <span class="formel">untere Grenzfrequenz je Koppelkondensator: &nbsp; f<sub>u</sub> = 1 / (2π · r · C<sub>K</sub>)</span>
        <table>
          <tr><th>Größe</th><th>Bedeutung</th><th>Dimensionierung der Animation</th></tr>
          <tr><td>U<sub>B</sub></td><td>Betriebsspannung</td><td>12 V</td></tr>
          <tr><td>R<sub>1</sub> / R<sub>2</sub></td><td>Basisspannungsteiler</td><td>47 kΩ / 10 kΩ → U<sub>Basis</sub> ≈ 2,05 V</td></tr>
          <tr><td>R<sub>C</sub></td><td>Kollektorwiderstand</td><td>4,7 kΩ</td></tr>
          <tr><td>R<sub>E</sub></td><td>Emitterwiderstand</td><td>1 kΩ</td></tr>
          <tr><td>I<sub>C</sub>, U<sub>CE</sub></td><td>Arbeitspunkt</td><td>≈ 1,4 mA, ≈ 4,0 V</td></tr>
          <tr><td>v</td><td>Spannungsverstärkung</td><td>≈ −4,6 ohne C<sub>E</sub>, ≈ −250 mit C<sub>E</sub></td></tr>
          <tr><td>C<sub>K1</sub>, C<sub>K2</sub>, C<sub>E</sub></td><td>Koppel- und Emitterkondensator</td><td>10 µF, 10 µF, 100 µF</td></tr>
        </table>
        <table>
          <tr><th>Transistor</th><th>Stromverstärkung h<sub>FE</sub></th><th>U<sub>CEO</sub></th><th>I<sub>C,max</sub></th><th>Besonderheit</th></tr>
          <tr><td>BC547B</td><td>200 … 450</td><td>45 V</td><td>100 mA</td><td>Standard-Kleinsignaltyp</td></tr>
          <tr><td>BC550C</td><td>420 … 800</td><td>45 V</td><td>100 mA</td><td>rauscharm, für Vorverstärker</td></tr>
          <tr><td>2N3904</td><td>100 … 300</td><td>40 V</td><td>200 mA</td><td>amerikanischer Standardtyp</td></tr>
        </table>
        <p class="klein">Richtwerte. Die Animation rechnet mit B = 250, U<sub>T</sub> = 25,85 mV, einer exponentiellen Basis-Emitter-Kennlinie und idealen Kondensatoren (bei 1 kHz wirken sie wie Kurzschlüsse). Der Ausgang ist unbelastet; eine Last R<sub>L</sub> läge parallel zu R<sub>C</sub> und senkte die Verstärkung.</p>`,
      anwendungen: `
        <ul>
          <li><b>Mikrofon- und Tonabnehmer-Vorverstärker</b>: hebt Millivolt-Signale auf Leitungspegel</li>
          <li><b>Sensorverstärker</b> für kleine Wechselsignale, etwa hinter einem <a href="#piezo">Piezo</a> oder einer <a href="#fotodiode">Fotodiode</a></li>
          <li><b>Zwischenstufen</b> in Radios, Funkgeräten und Oszillatoren</li>
          <li><b>Treiberstufe</b> vor einer Endstufe mit höherem Strom</li>
          <li><b>Lehrbeispiel</b> schlechthin: Arbeitspunkt, Kennlinienfeld und Kleinsignalrechnung lernt man an dieser Stufe</li>
          <li>Heute oft durch einen <a href="#opv">Operationsverstärker</a> ersetzt – der Transistorverstärker steckt dann in dessen Innerem</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit dem <a href="#transistor">Transistor</a>:</b> Seine Stromverstärkung streut stark; der Emitterwiderstand macht die Stufe davon nahezu unabhängig. Beim <a href="#pnp">PNP-Transistor</a> ist alles gespiegelt: Versorgung negativ oder Transistor „hängend“ an Plus.</li>
          <li><b>Mit <a href="#kondensator">Koppelkondensatoren</a>:</b> Zusammen mit den Ein- und Ausgangswiderständen bilden sie Hochpässe. Zu kleine Werte schneiden die tiefen Töne ab.</li>
          <li><b>Mit <a href="#elko">Elko</a> als C<sub>E</sub>:</b> polungsrichtig einbauen – Plus an den Emitter, Minus an Masse. Er muss für die tiefste Frequenz noch klein gegen r<sub>e</sub> sein, daher 100 µF und mehr.</li>
          <li><b>Mit der nächsten Stufe:</b> Deren Eingangswiderstand liegt parallel zu R<sub>C</sub> und senkt die Verstärkung. Ein Emitterfolger dazwischen entkoppelt.</li>
          <li><b>Mit dem <a href="#potentiometer">Potentiometer</a>:</b> statt R<sub>2</sub> eingesetzt, lässt sich der Arbeitspunkt einstellen – genau das macht der Regler in der Animation.</li>
          <li><b>Mit dem <a href="#ntc">NTC</a>:</b> Früher als Temperaturausgleich im Basisteiler, heute erledigt das der Emitterwiderstand.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Arbeitspunkt, Verstärkung und Übersteuerung',
      beschreibung: 'Ein 1-kHz-Sinus (in Zeitlupe) steuert die Basis. Im Kennlinienfeld wandert der Arbeitspunkt auf seiner Spur hin und her, unten siehst du Ein- und Ausgang: umgekehrt gepolt und verstärkt. Schalte C_E zu, dreh die Amplitude hoch oder schiebe den Arbeitspunkt mit R_2 aus der Mitte – dann werden die Spitzen abgeschnitten.',
      viewBox: '0 0 800 520',
      regler: [
        { id: 'amp', label: 'Eingangsamplitude û_e', min: 0, max: 60, schritt: 1, wert: 54, format: (k) => BT.fmt(amplitude(k), 'V') },
        { id: 'R2', label: 'R_2 (Arbeitspunkt)', min: 2200, max: 22000, schritt: 100, wert: 10000, einheit: 'Ω' },
        { id: 'RC', label: 'Kollektorwiderstand R_C', min: 1000, max: 10000, schritt: 100, wert: 4700, einheit: 'Ω' },
        { id: 'CE', label: 'Emitterkondensator C_E', typ: 'schalter', wert: false, an: 'eingebaut', aus: 'weggelassen' },
      ],
      setup(c) {
        const s = c.svg;
        // Versorgung: Batterie rechts, Plusschiene oben, Masseschiene unten
        BT.zweipol(s, 'bat', 450, 190, 450, 290, { hilfe: [BT.T('Betriebsspannung 12 V', 'Supply voltage 12 V'), ''],
          hilfeText: BT.T('Versorgt die Stufe mit 12 V. Langer Strich = Pluspol. Für das Wechselsignal wirkt sie wie ein Kurzschluss nach Masse.',
            'Supplies the stage with 12 V. Long bar = positive terminal. For the AC signal it acts like a short circuit to ground.') });
        BT.text(s, 474, 245, '12 V', 'beschr', 'start');
        BT.draht(s, [[450, 190], [450, 50], [170, 50]]);
        BT.knoten(s, 284, 50);
        // Basisspannungsteiler
        BT.zweipol(s, 'R', 170, 50, 170, 230, { halb: 24, hilfe: ['R_1', ''],
          hilfeText: () => BT.T(`Oberer Widerstand des Basisspannungsteilers, 47 kΩ. Zusammen mit R_2 = ${BT.fmt(c.p.R2, 'Ω')} legt er die Basis auf ${BT.fmt(c.ap.uBasis, 'V')}.`,
            `Upper resistor of the base voltage divider, 47 kΩ. Together with R_2 = ${BT.fmt(c.p.R2, 'Ω')} it sets the base to ${BT.fmt(c.ap.uBasis, 'V')}.`) });
        BT.text(s, 188, 136, 'R_1', 'beschr', 'start');
        BT.text(s, 188, 158, '47 kΩ', 'klein-beschr', 'start');
        BT.zweipol(s, 'R', 170, 230, 170, 430, { halb: 24, hilfe: [BT.T('R_2 (Arbeitspunkt)', 'R_2 (operating point)'), ''],
          hilfeText: () => BT.T(`R_2 = ${BT.fmt(c.p.R2, 'Ω')}. Größer → höhere Basisspannung → mehr Ruhestrom. Gerade I_C = ${BT.fmt(c.ap.ic, 'A')}.`,
            `R_2 = ${BT.fmt(c.p.R2, 'Ω')}. Larger → higher base voltage → more quiescent current. Currently I_C = ${BT.fmt(c.ap.ic, 'A')}.`) });
        BT.text(s, 188, 326, 'R_2', 'beschr', 'start');
        c.r2Text = BT.text(s, 188, 348, '', 'klein-beschr', 'start');
        BT.knoten(s, 170, 230);
        // Eingang: Sinusgenerator über C_K1
        BT.zweipol(s, 'C', 60, 230, 170, 230, { halb: 14, hilfe: ['C_K1', ''],
          hilfeText: BT.T('Eingangs-Koppelkondensator, 10 µF. Lässt das Wechselsignal durch, trennt aber die Gleichspannung der Basis von der Quelle.',
            'Input coupling capacitor, 10 µF. Passes the AC signal but separates the DC voltage of the base from the source.') });
        BT.text(s, 115, 206, 'C_K1', 'beschr');
        BT.zweipol(s, 'quelle', 60, 290, 60, 390, { wechsel: true, hilfe: [BT.T('Signalquelle u_e', 'Signal source u_e'), ''],
          hilfeText: () => BT.T(`Sinus 1 kHz mit û_e = ${BT.fmt(c.u, 'V')} Scheitelwert – in der Animation 2000-fach verlangsamt.`,
            `Sine 1 kHz with a peak of û_e = ${BT.fmt(c.u, 'V')} – slowed down 2000 times in the animation.`) });
        BT.text(s, 30, 345, 'u_e', 'beschr');
        BT.draht(s, [[60, 230], [60, 290]]);
        BT.draht(s, [[60, 390], [60, 430], [450, 430], [450, 290]]);
        BT.knoten(s, 170, 430); BT.knoten(s, 284, 430);
        BT.knoten(s, 400, 430); BT.masseSym(s, 400, 430);
        // Transistor
        const t = BT.npn(s, 250, 230, 30, { titel: BT.T('NPN-Transistor BC547B', 'NPN transistor BC547B'),
          hilfeText: () => BT.T(`Basis links, Kollektor oben, Emitter unten. Ruhestrom I_C = ${BT.fmt(c.ap.ic, 'A')}, U_CE = ${BT.fmt(c.ap.uce, 'V')}. Gerade: I_C = ${BT.fmt(c.jetzt.ic, 'A')}.`,
            `Base on the left, collector at the top, emitter at the bottom. Quiescent current I_C = ${BT.fmt(c.ap.ic, 'A')}, U_CE = ${BT.fmt(c.ap.uce, 'V')}. Right now: I_C = ${BT.fmt(c.jetzt.ic, 'A')}.`) });
        c.tKreis = t.g.querySelector('circle');
        BT.draht(s, [[170, 230], [250, 230]]);
        BT.text(s, 224, 186, 'T', 'beschr');
        // Kollektorzweig
        BT.zweipol(s, 'R', 284, 50, 284, 150, { halb: 22, hilfe: ['R_C', ''],
          hilfeText: () => BT.T(`Kollektorwiderstand R_C = ${BT.fmt(c.p.RC, 'Ω')}. Der Signalstrom erzeugt an ihm die Ausgangsspannung – je größer R_C, desto größer die Verstärkung.`,
            `Collector resistor R_C = ${BT.fmt(c.p.RC, 'Ω')}. The signal current produces the output voltage across it – the larger R_C, the larger the gain.`) });
        BT.text(s, 302, 96, 'R_C', 'beschr', 'start');
        c.rcText = BT.text(s, 302, 118, '', 'klein-beschr', 'start');
        BT.draht(s, [[284, 150], [284, 200]]);
        BT.knoten(s, 284, 175);
        BT.zweipol(s, 'C', 284, 175, 390, 175, { halb: 14, hilfe: ['C_K2', ''],
          hilfeText: BT.T('Ausgangs-Koppelkondensator, 10 µF. Gibt nur den Wechselanteil der Kollektorspannung weiter – der Ausgang pendelt um 0 V.',
            'Output coupling capacitor, 10 µF. Passes on only the AC part of the collector voltage – the output swings around 0 V.') });
        BT.text(s, 337, 146, 'C_K2', 'beschr');
        const klemme = BT.el(s, 'circle', { cx: 394, cy: 175, r: 4, class: 'symbol' });
        BT.anschluss(klemme, 390, 175);
        BT.hilfe(BT.treffer(s, 386, 160, 40, 30), BT.T('Ausgang u_a', 'Output u_a'),
          () => BT.T(`Hier wird die verstärkte Wechselspannung abgenommen (gegen Masse). Gerade u_a = ${BT.fmt(c.jetzt.ua, 'V')}.`,
            `The amplified AC voltage is taken off here (against ground). Right now u_a = ${BT.fmt(c.jetzt.ua, 'V')}.`));
        BT.text(s, 404, 196, 'u_a', 'beschr', 'start');
        // Emitterzweig (C_E wird je nach Schalter gezeichnet)
        BT.draht(s, [[284, 260], [284, 300]]);
        BT.zweipol(s, 'R', 284, 300, 284, 430, { halb: 22, hilfe: ['R_E', ''],
          hilfeText: () => BT.T(`Emitterwiderstand 1 kΩ. Ruhespannung am Emitter ${BT.fmt(c.ap.uE, 'V')}. ${c.p.CE ? 'Für das Signal überbrückt C_E ihn – kaum noch Gegenkopplung.' : 'Ohne C_E wirkt er auch für das Signal: Verstärkung ≈ −R_C/R_E.'}`,
            `Emitter resistor 1 kΩ. Quiescent emitter voltage ${BT.fmt(c.ap.uE, 'V')}. ${c.p.CE ? 'For the signal, C_E bypasses it – hardly any negative feedback left.' : 'Without C_E it also acts on the signal: gain ≈ −R_C/R_E.'}`) });
        BT.text(s, 270, 362, 'R_E', 'beschr', 'end');
        BT.text(s, 270, 384, '1 kΩ', 'klein-beschr', 'end');
        c.ceGruppe = BT.el(s, 'g');
        c.status = BT.text(s, 250, 492, '', 'beschr');
        // Diagramme
        c.kf = kennfeld(s, { x: 540, y: 50, b: 240, h: 180, xmin: 0, xmax: UB, ymin: 0, ymax: 7e-3,
          titel: BT.T('Ausgangskennlinienfeld', 'Output characteristics'), yname: BT.T('I_C (bis 7 mA)', 'I_C (up to 7 mA)'),
          xname: BT.T('U_CE in V', 'U_CE in V'), ymaxText: '7 mA', xmitteText: '6',
          hilfeTitel: BT.T('Kennlinienfeld mit Arbeitsgerade', 'Characteristics with load line'),
          hilfe: () => BT.T(`Grün: I_C(U_CE) für feste Basisströme. Orange: die Arbeitsgerade von ${BT.fmt(UB, 'V')} bis ${BT.fmt(UB / (c.p.RC + RE), 'A')}. Violett: die Spur, die das Signal überstreicht. Ruhepunkt: U_CE = ${BT.fmt(c.ap.uce, 'V')}, I_C = ${BT.fmt(c.ap.ic, 'A')}.`,
            `Green: I_C(U_CE) for fixed base currents. Orange: the load line from ${BT.fmt(UB, 'V')} to ${BT.fmt(UB / (c.p.RC + RE), 'A')}. Purple: the track swept by the signal. Quiescent point: U_CE = ${BT.fmt(c.ap.uce, 'V')}, I_C = ${BT.fmt(c.ap.ic, 'A')}.`) });
        c.kf.schar(IB_KURVEN.map(ib => {
          const pts = [];
          for (let k = 0; k <= 60; k++) {
            const u = UB * k / 60;
            pts.push([u, B * ib * (1 + u / UA_EARLY) * (1 - Math.exp(-u / 0.12))]);
          }
          return { punkte: pts, name: 'I_B = ' + Math.round(ib * 1e6) + ' µA' };
        }));
        c.oEin = oszi(s, { x: 540, y: 290, b: 240, h: 70, klasse: 'kurve1', titel: BT.T('Eingang u_e', 'Input u_e'),
          hilfeTitel: BT.T('Eingangssignal', 'Input signal'),
          hilfe: () => BT.T(`Zwei Perioden des Eingangssinus, Scheitelwert ${BT.fmt(c.u, 'V')}. Die y-Achse passt sich der Amplitude an.`,
            `Two periods of the input sine, peak ${BT.fmt(c.u, 'V')}. The y axis adapts to the amplitude.`) });
        c.oAus = oszi(s, { x: 540, y: 400, b: 240, h: 80, klasse: 'kurve2', titel: BT.T('Ausgang u_a', 'Output u_a'), tText: BT.T('t (2 Perioden) →', 't (2 periods) →'),
          hilfeTitel: BT.T('Ausgangssignal', 'Output signal'),
          hilfe: () => BT.T(`Dieselben zwei Perioden am Ausgang: Wenn der Eingang steigt, fällt der Ausgang (180° Phasendrehung). Spitze-Spitze ${BT.fmt(c.uaSS, 'V')}${c.begrenzt ? ' – die Spitzen sind abgeschnitten.' : '.'}`,
            `The same two periods at the output: when the input rises, the output falls (180° phase shift). Peak to peak ${BT.fmt(c.uaSS, 'V')}${c.begrenzt ? ' – the peaks are clipped.' : '.'}`) });
        c.jetzt = { ic: 0, ua: 0 };
      },
      aenderung(c) {
        const p = c.p;
        c.u = amplitude(p.amp);
        c.ap = arbeitspunkt(p);
        BT.setText(c.r2Text, BT.fmt(p.R2, 'Ω'));
        BT.setText(c.rcText, BT.fmt(p.RC, 'Ω'));
        // C_E zeichnen oder weglassen (ohne C_E ist der Punkt über R_E keine Verzweigung)
        c.ceGruppe.remove(); c.ceGruppe = BT.el(c.svg, 'g');
        if (p.CE) {
          const g = c.ceGruppe;
          BT.knoten(g, 284, 300);
          BT.draht(g, [[284, 300], [350, 300]]);
          BT.zweipol(g, 'Cel', 350, 300, 350, 430, { halb: 22, hilfe: ['C_E', ''],
            hilfeText: () => BT.T(`Emitterkondensator 100 µF (Elko, Plus am Emitter). Hält die Emitterspannung für das Signal fest auf ${BT.fmt(c.ap.uE, 'V')} – die Verstärkung steigt auf ≈ −R_C/r_e.`,
              `Emitter capacitor 100 µF (electrolytic, plus at the emitter). Holds the emitter voltage steady at ${BT.fmt(c.ap.uE, 'V')} for the signal – the gain rises to ≈ −R_C/r_e.`) });
          BT.knoten(g, 350, 430);
          BT.text(g, 372, 362, 'C_E', 'beschr', 'start');
          BT.text(g, 372, 384, '100 µF', 'klein-beschr', 'start');
        }
        // eine Signalperiode durchrechnen
        const ein = [], ic = [], uce = [], uc = [];
        for (let k = 0; k < N; k++) {
          const u = c.u * Math.sin(2 * Math.PI * k / N);
          const a = augenblick(p, c.ap, u);
          ein.push(u); ic.push(a.ic); uce.push(a.uce); uc.push(a.uC);
        }
        const mittel = uc.reduce((a, b) => a + b, 0) / N;      // C_K2 lässt nur den Wechselanteil durch
        c.ein = ein; c.ic = ic; c.uce = uce;
        c.aus = uc.map(v => v - mittel);
        const max = Math.max(...c.aus), min = Math.min(...c.aus);
        c.uaSS = max - min;
        c.vTheo = p.CE ? -p.RC / c.ap.re : -p.RC / (RE + c.ap.re);
        c.vMess = -c.uaSS / (2 * c.u);
        // Begrenzung: Sättigung (U_CE am Minimum) oder Sperren (I_C ≈ 0)
        const uceMin = Math.min(...uce), icMin = Math.min(...ic);
        c.saettigung = c.ap.satt || uceMin <= UCESAT + 0.02;
        c.sperren = icMin < 0.02 * Math.max(c.ap.ic, 1e-6) || c.ap.ic < 2e-6;
        c.begrenzt = c.saettigung || c.sperren;
        c.unsymm = c.uaSS > 1e-9 ? Math.abs(max + min) / c.uaSS : 0;
        c.verzerrt = !c.begrenzt && c.unsymm > 0.08;
        // Diagramme
        const icK = UB / (p.RC + RE * (B + 1) / B);
        c.kf.gerade([UB, 0], [0, icK]);
        c.kf.spur(uce.map((u, k) => [u, ic[k]]).concat([[uce[0], ic[0]]]));
        c.oEin.setze(ein, skalaFuer(c.u));
        c.oAus.setze(c.aus, skalaFuer(Math.max(Math.abs(max), Math.abs(min), 1e-4)));
      },
      update(c) {
        const phase2 = (c.t / TP) % 2;
        const k = Math.floor((phase2 % 1) * N) % N;
        c.jetzt = { ic: c.ic[k], ua: c.aus[k], uce: c.uce[k], ue: c.ein[k] };
        c.kf.punkt(c.uce[k], c.ic[k]);
        c.oEin.jetzt(phase2); c.oAus.jetzt(phase2);
        c.tKreis.style.fill = c.begrenzt ? 'rgba(239,68,68,.25)' : '';
        BT.setText(c.status, c.ap.ic < 2e-6 ? BT.T('Transistor sperrt schon in Ruhe – Arbeitspunkt zu tief', 'Transistor is off even at rest – operating point too low')
          : c.ap.satt ? BT.T('Transistor gesättigt schon in Ruhe – Arbeitspunkt zu hoch', 'Transistor saturated even at rest – operating point too high')
            : c.begrenzt ? (c.saettigung && c.sperren ? BT.T('Übersteuert: beide Spitzen abgeschnitten', 'Overdriven: both peaks clipped')
              : c.saettigung ? BT.T('Übersteuert: Sättigung schneidet die untere Spitze ab', 'Overdriven: saturation clips the lower peak')
                : BT.T('Übersteuert: Sperren schneidet die obere Spitze ab', 'Overdriven: cut-off clips the upper peak'))
              : c.verzerrt ? BT.T('Verzerrt: gekrümmte Kennlinie, Halbwellen ungleich', 'Distorted: curved characteristic, unequal half-waves')
                : BT.T('Sauber verstärkt und um 180° gedreht', 'Cleanly amplified and inverted by 180°'));
        c.anzeige(BT.T('Ruhestrom I_C', 'Quiescent current I_C'), BT.fmt(c.ap.ic, 'A'));
        c.anzeige(BT.T('Ruhespannung U_CE', 'Quiescent voltage U_CE'), BT.fmt(c.ap.uce, 'V'), c.ap.satt || c.ap.ic < 2e-6);
        c.anzeige(BT.T('Basis / Emitter (Ruhe)', 'Base / emitter (rest)'), BT.fmt(c.ap.uBasis, 'V') + ' / ' + BT.fmt(c.ap.uE, 'V'));
        c.anzeige('r_e = U_T/I_C', BT.fmt(c.ap.re, 'Ω'));
        c.anzeige(BT.T('Verstärkung (Formel)', 'Gain (formula)'), (c.p.CE ? '−R_C/r_e ≈ ' : '−R_C/(R_E+r_e) ≈ ') + BT.fmt(c.vTheo, '', 3));
        c.anzeige(BT.T('Verstärkung (gemessen)', 'Gain (measured)'), BT.fmt(c.vMess, '', 3), c.begrenzt);
        c.anzeige(BT.T('Ausgang Spitze–Spitze', 'Output peak to peak'), BT.fmt(c.uaSS, 'V'));
        c.anzeige(BT.T('Zustand', 'State'), c.begrenzt ? BT.T('übersteuert', 'overdriven') : c.verzerrt ? BT.T('verzerrt', 'distorted') : BT.T('linear', 'linear'), c.begrenzt || c.verzerrt);
      },
    }],
  });
})();
