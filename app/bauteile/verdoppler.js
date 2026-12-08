/* Schaltung: Spannungsverdoppler (Villard, Delon, Greinacher-Kaskade) */
(() => {
  const UEFF = 12, UHAT = UEFF * Math.SQRT2, F = 50;     // Trafo 12 V~ / 50 Hz
  const RS = 2, UF = 0.7, RON = 0.05, GOFF = 1e-9;       // Innenwiderstand der Quelle, Dioden (stückweise linear)
  const ZEITLUPE = 30;                                    // eine Netzperiode dauert hier 0,6 s
  const zahl = (v, st = 1) => { const s = v.toFixed(st); return (BT.sprache === 'en' ? s : s.replace('.', ',')).replace(/^-/, '−'); };
  const rlWert = (p) => Number((10 ** p.RL).toPrecision(2));

  /** Lineares Gleichungssystem lösen (Gauß mit Pivotsuche); A wird verändert. */
  function loese(A, b) {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let m = i;
      for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k;
      [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
      const p = A[i][i] || 1e-15;
      for (let k = i + 1; k < n; k++) {
        const f = A[k][i] / p;
        if (!f) continue;
        for (let j = i; j < n; j++) A[k][j] -= f * A[i][j];
        b[k] -= f * b[i];
      }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let s = b[i];
      for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j];
      x[i] = s / (A[i][i] || 1e-15);
    }
    return x;
  }

  /** Ein Zeitschritt (Rückwärts-Euler) der Schaltung mit Knotenpotenzialverfahren. Knoten 0 = Bezug. */
  function schritt(sch, us, h) {
    const n = sch.knoten;
    let v = null;
    for (let iter = 0; iter < 25; iter++) {
      const A = Array.from({ length: n }, () => new Array(n).fill(0)), J = new Array(n).fill(0);
      const G = (a, b, g) => {
        if (a) A[a - 1][a - 1] += g;
        if (b) A[b - 1][b - 1] += g;
        if (a && b) { A[a - 1][b - 1] -= g; A[b - 1][a - 1] -= g; }
      };
      const Q = (a, b, i) => { if (a) J[a - 1] += i; if (b) J[b - 1] -= i; };   // Strom i fließt in a hinein
      G(sch.quelle, 0, 1 / RS); Q(sch.quelle, 0, us / RS);
      for (const k of sch.kond) { G(k.a, k.b, k.C / h); Q(k.a, k.b, k.C / h * k.u); }
      for (const d of sch.dioden) { const g = d.an ? 1 / RON : GOFF; G(d.a, d.k, g); if (d.an) Q(d.a, d.k, UF / RON); }
      G(sch.last[0], sch.last[1], 1 / sch.RL);
      v = loese(A, J);
      const V = (i) => (i ? v[i - 1] : 0);
      let wechsel = false;
      for (const d of sch.dioden) {
        const ud = V(d.a) - V(d.k);
        d.i = d.an ? (ud - UF) / RON : ud * GOFF;
        if (d.an && d.i < 0) { d.an = false; wechsel = true; }
        else if (!d.an && ud > UF) { d.an = true; wechsel = true; }
      }
      if (!wechsel) break;
    }
    const V = (i) => (i ? v[i - 1] : 0);
    for (const k of sch.kond) { const neu = V(k.a) - V(k.b); k.i = k.C * (neu - k.u) / h; k.u = neu; }
    sch.V = V;
  }

  BT.register({
    id: 'verdoppler', name: 'Spannungsverdoppler',
    kurz: 'Dioden und Kondensatoren „stapeln“ die Halbwellen: doppelter Scheitelwert als Gleichspannung – als Kaskade ein Vielfaches.',
    suchwoerter: ['spannungsverdoppler', 'verdoppler', 'villard', 'delon', 'greinacher', 'kaskade', 'hochspannungskaskade', 'cockcroft-walton', 'cockcroft walton', 'vervielfacher', 'spannungsvervielfacher', 'klemmschaltung', 'ladungspumpe', 'hochspannung', 'mikrowelle', 'röntgen', 'bildröhre', 'photomultiplier'],
    symbol(svg) {
      BT.zweipol(svg, 'quelle', 18, 80, 18, 30, { halb: 13, wechsel: true });
      BT.draht(svg, [[18, 30], [36, 30]]);
      BT.zweipol(svg, 'C', 36, 30, 76, 30, { halb: 12 });
      BT.zweipol(svg, 'D', 76, 80, 76, 30, { halb: 13 });
      BT.zweipol(svg, 'D', 76, 30, 124, 30, { halb: 13 });
      BT.zweipol(svg, 'C', 124, 30, 124, 80, { halb: 12 });
      BT.draht(svg, [[124, 30], [144, 30]]);
      BT.draht(svg, [[18, 80], [76, 80], [124, 80], [144, 80]]);
      BT.knoten(svg, 76, 30); BT.knoten(svg, 76, 80); BT.knoten(svg, 124, 30); BT.knoten(svg, 124, 80);
      for (const py of [30, 80]) BT.anschluss(BT.el(svg, 'circle', { cx: 148, cy: py, r: 4, class: 'symbol' }), 148, py);
    },
    abschnitte: {
      aufbau: `
        <p>Ein <b>Spannungsverdoppler</b> braucht keinen Transformator mit höherer Spannung, sondern nur <a href="#diode">Dioden</a> und <a href="#kondensator">Kondensatoren</a>. Er erzeugt aus einer Wechselspannung mit dem Scheitelwert Û eine Gleichspannung von etwa 2 · Û. Es gibt drei Grundformen:</p>
        <table>
          <tr><th>Schaltung</th><th>Bauteile</th><th>Ausgang</th></tr>
          <tr><td><b>Villard-Schaltung</b> (Paul Villard, 1901), auch Klemmschaltung</td><td>1 Kondensator in Reihe, 1 Diode quer</td><td>pulsierend zwischen ≈ 0 und 2 · Û – keine glatte Gleichspannung</td></tr>
          <tr><td><b>Greinacher-Verdoppler</b> (Heinrich Greinacher, 1913/1914), auch Einweg-Verdoppler</td><td>Villard-Stufe + Spitzenwertgleichrichter: 2 Dioden, 2 Kondensatoren</td><td>Gleichspannung ≈ 2 · Û, Brumm mit 50 Hz</td></tr>
          <tr><td><b>Delon-Schaltung</b> (Jules Delon, um 1908), auch Brücken- oder Zweiweg-Verdoppler</td><td>2 Dioden, 2 Kondensatoren in Reihe, Quelle an deren Mittelpunkt</td><td>Gleichspannung ≈ 2 · Û, Brumm mit 100 Hz</td></tr>
        </table>
        <p>Schaltet man Greinacher-Stufen hintereinander, entsteht die <b>Greinacher-Kaskade</b> (Greinacher 1920; 1932 von John Cockcroft und Ernest Walton für ihren Teilchenbeschleuniger wiederentdeckt, daher auch <b>Cockcroft-Walton-Generator</b> oder Hochspannungskaskade). Jede Stufe besteht aus zwei Dioden und zwei Kondensatoren; die Kondensatoren bilden zwei „Säulen“: Die obere (Schubsäule) schwingt mit der Eingangsspannung mit, die untere (Glättungssäule) trägt die wachsende Gleichspannung. Mit n Stufen erreicht man im Leerlauf etwa 2 · n · Û.</p>
        <p>Für Hochspannung nimmt man Folien- oder Keramikkondensatoren und Hochspannungsdioden; jedes Bauteil muss nur etwa 2 · Û aushalten, auch wenn am Ende viele Kilovolt herauskommen. Bei kleinen Spannungen tun es <a href="#elko">Elkos</a> und <a href="#schottky">Schottky-Dioden</a>.</p>`,
      funktion: `
        <p><b>Villard:</b> In der negativen Halbwelle leitet die Diode und lädt den Kondensator auf Û (minus Diodenspannung) auf – mit dem Pluspol auf der Ausgangsseite. In der positiven Halbwelle sperrt die Diode; jetzt liegen Quelle und geladener Kondensator <b>in Reihe</b>, ihre Spannungen addieren sich. Der Ausgang schwingt dadurch zwischen etwa 0 V und 2 · Û: Die Wechselspannung ist nur um Û nach oben „geklemmt“ (verschoben), ihr Mittelwert ist Û.</p>
        <p><b>Greinacher:</b> Hinter die Villard-Stufe kommt ein Spitzenwertgleichrichter: Eine zweite Diode lädt einen zweiten Kondensator jeweils in der Spitze der verschobenen Spannung auf 2 · Û. Er hält die Spannung, während die erste Stufe wieder nachgeladen wird. In einer Kaskade schiebt jede Stufe die Ladung eine Etage höher: Die Kondensatoren laden sich <b>Halbwelle für Halbwelle nacheinander</b> – erst C1, dann C2, dann C3 … –, und es dauert einige Perioden, bis die oberste Stufe ihre volle Spannung hat.</p>
        <p><b>Delon:</b> Jeder der beiden Kondensatoren wird wie in einem Einweggleichrichter auf Û geladen – der obere in der positiven, der untere in der negativen Halbwelle. Weil sie in Reihe liegen, addieren sich ihre Spannungen am Ausgang zu 2 · Û. Beide Halbwellen werden genutzt, die Brummspannung hat 100 Hz.</p>
        <p><b>Unter Last</b> sinkt die Ausgangsspannung, weil die Kondensatoren zwischen den Nachladungen Ladung abgeben. Von der Leerlaufspannung gehen außerdem die Diodenspannungen ab (je leitender Diode etwa 0,7 V). Bei einer Kaskade wächst der Lastabfall mit der dritten Potenz der Stufenzahl – mehr als fünf bis zehn Stufen lohnen nur bei winzigen Strömen.</p>
        <p class="merke">Ein Spannungsvervielfacher liefert hohe Spannung, aber nur <b>kleinen Strom</b>. Die Energie kommt trotzdem aus der Quelle: Doppelte Spannung bedeutet mindestens doppelten Eingangsstrom. Ideal: U<sub>aus</sub> = 2 · n · Û; real abzüglich Diodenspannungen und Lastabfall.</p>`,
      formeln: `
        <span class="formel">Villard: &nbsp; u<sub>aus</sub>(t) ≈ u<sub>ein</sub>(t) + Û − U<sub>F</sub> &nbsp;&nbsp; (Spitze ≈ 2 · Û − U<sub>F</sub>, Mittelwert ≈ Û)</span>
        <span class="formel">Greinacher, Delon (Leerlauf): &nbsp; U<sub>aus</sub> ≈ 2 · Û − 2 · U<sub>F</sub></span>
        <span class="formel">Kaskade mit n Stufen (Leerlauf): &nbsp; U<sub>aus</sub> ≈ 2 · n · (Û − U<sub>F</sub>)</span>
        <span class="formel">Lastabfall (Kaskade, gleiche C): &nbsp; ΔU ≈ I / (f · C) · (2n³/3 + n²/2 − n/6)</span>
        <span class="formel">Brummspannung (Kaskade): &nbsp; δU ≈ I / (f · C) · n · (n + 1) / 2</span>
        <p>Für n = 1 (Greinacher-Verdoppler) ergeben beide Formeln I / (f · C) – wie beim Einweggleichrichter. Beispiel: 1 mA, 50 Hz, 100 nF → ΔU ≈ 200 V je Stufe; bei vier Stufen schon (2 · 64/3 + 8 − 2/3) · 200 V ≈ 10 kV. Deshalb arbeiten Hochspannungskaskaden mit Frequenzen von 10 bis 100 kHz.</p>
        <table>
          <tr><th>Beispiel</th><th>Schaltung</th><th>typische Werte</th></tr>
          <tr><td>Mikrowellenherd</td><td>Villard (Diode umgedreht: negative Hochspannung)</td><td>Trafo ≈ 2 kV~, C ≈ 1 µF / 2,1 kV, HV-Diode; Magnetron an ≈ −4 kV pulsierend</td></tr>
          <tr><td>Röhrenfernseher (Bildröhre)</td><td>Kaskade (Tripler) am Zeilentrafo</td><td>≈ 25 … 27 kV bei ≈ 1 mA, f ≈ 15,6 kHz</td></tr>
          <tr><td>Röntgengerät, Prüfanlagen</td><td>mehrstufige Kaskade</td><td>50 … 150 kV (Medizin), bis in den MV-Bereich (Labor)</td></tr>
          <tr><td>Photomultiplier, Geigerzähler</td><td>Kaskade, Abgriffe an jeder Stufe</td><td>500 V … 2 kV, µA-Ströme</td></tr>
          <tr><td>Elektronikschaltung (Ladungspumpe)</td><td>Greinacher mit Rechteck aus einem <a href="#ne555">NE555</a></td><td>2 × 1N4148 / Schottky, 2 × 10 µF; aus 9 V ≈ 16 V bei wenigen mA</td></tr>
        </table>
        <p class="klein">In der Animation: Trafo 12 V~ (Û = 17,0 V), 50 Hz, Innenwiderstand 2 Ω; Dioden mit 0,7 V Schwellspannung; alle Kondensatoren gleich groß. Gerechnet wird Zeitschritt für Zeitschritt mit dem Knotenpotenzialverfahren. Zeitlupe 30×.</p>`,
      anwendungen: `
        <ul>
          <li><b>Mikrowellenherd</b>: Hochspannungstrafo, Kondensator und Diode bilden eine Villard-Schaltung, die das Magnetron mit pulsierender Hochspannung versorgt.</li>
          <li><b>Röntgenröhren</b> und Hochspannungsprüfanlagen: mehrstufige Greinacher-Kaskaden liefern 50 kV bis über 1 MV.</li>
          <li><b>Bildröhren</b> von Fernsehern und Monitoren: Die Anodenspannung von ≈ 25 kV kam aus einer Kaskade am Zeilentrafo (später Dioden-Split-Trafo).</li>
          <li><b>Photomultiplier</b> (Sekundärelektronenvervielfacher), Geigerzähler, Bildverstärker: Eine Kaskade liefert die gestaffelten Dynodenspannungen gleich mit.</li>
          <li><b>Laserdrucker, Kopierer, Ionisatoren, Luftfilter</b>: Koronaspannung von einigen kV.</li>
          <li><b>Teilchenbeschleuniger</b>: Der Cockcroft-Walton-Beschleuniger löste 1932 die erste künstliche Kernumwandlung aus.</li>
          <li><b>Ladungspumpen</b> in integrierten Schaltungen (z.&nbsp;B. RS‑232-Treiber, Gate-Treiber für <a href="#mosfet">MOSFETs</a>): dieselbe Idee mit Schaltern statt Dioden.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#diode">Dioden</a>:</b> Jede leitende Diode kostet ihre Flussspannung; Sperrspannung je Diode ≈ 2 · Û. Für hohe Frequenzen schnelle Dioden, für kleine Spannungen <a href="#schottky">Schottky-Dioden</a>.</li>
          <li><b>Mit <a href="#kondensator">Kondensatoren</a>:</b> Ihre Größe bestimmt Lastabfall und Brumm. Die Spannungsfestigkeit muss nur ≈ 2 · Û betragen (die erste Stufe sogar nur Û).</li>
          <li><b>Mit dem <a href="#transformator">Transformator</a>:</b> Er liefert die Wechselspannung und muss in beiden Halbwellen Strom abgeben können; sein Innenwiderstand begrenzt die Ladestromspitzen.</li>
          <li><b>Mit dem <a href="#brueckengleichrichter">Brückengleichrichter</a> und der <a href="#glaettung">Glättung</a>:</b> Die Delon-Schaltung ist eine halbe Brücke, bei der zwei Dioden durch Kondensatoren ersetzt sind – dieselbe Glättungsphysik, nur mit doppelter Spannung.</li>
          <li><b>Mit Oszillatoren:</b> Ein <a href="#ne555">NE555</a>, eine <a href="#kippstufe">Kippstufe</a> oder ein <a href="#mikrocontroller">Mikrocontroller</a> liefern das Rechtecksignal für kleine Verdoppler ohne Trafo; höhere Frequenz erlaubt kleinere Kondensatoren.</li>
          <li><b>Mit dem <a href="#widerstand">Widerstand</a>:</b> Ein Entladewiderstand parallel zum Ausgang ist bei Hochspannung Pflicht – geladene Kaskaden bleiben sonst lange gefährlich.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Halbwelle für Halbwelle zur doppelten Spannung',
      beschreibung: 'Wähle die Schaltung (bei der Greinacher-Kaskade auch die Zahl der Stufen) und beobachte, wie sich die Kondensatoren nach dem Einschalten Halbwelle für Halbwelle nacheinander aufladen. Leitende Dioden leuchten grün. Mit dem Lastwiderstand siehst du, wie die Ausgangsspannung unter Last sinkt. <i>Zeitlupe 30×: eine Netzperiode dauert 0,6 s.</i>',
      viewBox: '0 0 800 520',
      regler: [
        { id: 'art', label: 'Schaltung', typ: 'auswahl', wert: 'kaskade', optionen: [['villard', 'Villard'], ['delon', 'Delon'], ['kaskade', 'Greinacher-Kaskade']] },
        { id: 'n', label: 'Stufen', min: 1, max: 4, schritt: 1, wert: 2, format: v => String(Math.round(v)), aktivWenn: (p) => p.art === 'kaskade' },
        { id: 'C', label: 'Kondensatoren (je)', min: 10, max: 1000, schritt: 10, wert: 100, format: v => Math.round(v) + ' µF' },
        { id: 'RL', label: 'Lastwiderstand', min: 2, max: 6, schritt: 0.05, wert: 4, format: v => BT.fmt(rlWert({ RL: v }), 'Ω', 2) },
        { id: 'neu', label: 'Neustart', typ: 'knopf', text: 'alle C entladen' },
      ],
      setup(c) {
        c.g = BT.el(c.svg, 'g');
        c.zeichne = () => {
          c.g.remove(); c.g = BT.el(c.svg, 'g');
          if (c.graph) c.graph.g.remove();
          const s = c.g, art = c.p.art, n = Math.round(c.p.n);
          c.dSym = []; c.cText = []; c.cPre = art === 'kaskade' ? [] : ['C1 = ', 'C2 = '];
          const kondHilfe = (i, rolle) => () => BT.T(`C${i + 1} = ${Math.round(c.p.C)} µF${rolle}. Gerade geladen auf ${BT.fmt(Math.abs(c.sch.kond[i].u), 'V')}.`,
            `C${i + 1} = ${Math.round(c.p.C)} µF${rolle}. Currently charged to ${BT.fmt(Math.abs(c.sch.kond[i].u), 'V')}.`);
          const diodHilfe = (i) => () => BT.T(`Leitet nur in Pfeilrichtung (Anode → Kathode) und lädt dabei einen Kondensator nach. Gerade ${c.sch.dioden[i].an ? `leitend, ${BT.fmt(c.sch.dioden[i].i, 'A')}` : 'sperrend'}.`,
            `Conducts only in the direction of the arrow (anode → cathode), topping up a capacitor as it does. Currently ${c.sch.dioden[i].an ? `conducting, ${BT.fmt(c.sch.dioden[i].i, 'A')}` : 'blocking'}.`);
          const quelle = (x1, y1, x2, y2) => BT.zweipol(s, 'quelle', x1, y1, x2, y2, { halb: 22, wechsel: true, hilfe: [BT.T('Trafo 12 V~', 'Transformer 12 V AC'), ''],
            hilfeText: () => BT.T(`Wechselspannung 12 V effektiv, Scheitelwert Û = ${BT.fmt(UHAT, 'V')}, 50 Hz, Innenwiderstand 2 Ω. Gerade ${BT.fmt(c.us, 'V')}.`,
              `Alternating voltage, 12 V RMS, peak Û = ${BT.fmt(UHAT, 'V')}, 50 Hz, internal resistance 2 Ω. Currently ${BT.fmt(c.us, 'V')}.`) });
          const last = (x1, y1, x2, y2, halb) => BT.zweipol(s, 'R', x1, y1, x2, y2, { halb, hilfe: [BT.T('Lastwiderstand R_L', 'Load resistor R_L'), ''],
            hilfeText: () => BT.T(`R_L = ${BT.fmt(rlWert(c.p), 'Ω')}: Er entnimmt ${BT.fmt(Math.abs(c.ua) / rlWert(c.p), 'A')} und entlädt die Kondensatoren zwischen den Nachladungen.`,
              `R_L = ${BT.fmt(rlWert(c.p), 'Ω')}: it draws ${BT.fmt(Math.abs(c.ua) / rlWert(c.p), 'A')} and discharges the capacitors between top-ups.`) });
          const ausgang = (x, y1, y2) => {
            BT.el(s, 'line', { x1: x, y1: y1 + 10, x2: x, y2: y2 - 12, class: 'draht duenn' });
            BT.pfeil(s, x, y2 - 10, 0, 1, 10, 4);
            BT.text(s, x + 8, (y1 + y2) / 2 + 5, 'U_aus', 'beschr', 'start');
          };
          const C = c.p.C * 1e-6, RL = rlWert(c.p);
          let sch;
          if (art === 'villard') {
            // Knoten: 1 = Quelle, 2 = Ausgang
            sch = { knoten: 2, quelle: 1, aus: [2, 0], kond: [{ a: 1, b: 2 }], dioden: [{ a: 0, k: 2 }], last: [2, 0] };
            quelle(110, 300, 110, 110);
            BT.text(s, 84, 200, '12 V~', 'beschr', 'end'); BT.text(s, 84, 218, 'Û = 17 V', 'klein-beschr', 'end');
            BT.draht(s, [[110, 110], [180, 110]]);
            BT.zweipol(s, 'C', 180, 110, 300, 110, { halb: 30, hilfe: [BT.T('Kondensator C1', 'Capacitor C1'), ''], hilfeText: kondHilfe(0, BT.T(' (in Reihe zur Quelle)', ' (in series with the source)')) });
            c.cText.push(BT.text(s, 240, 80, '', 'klein-beschr'));
            BT.draht(s, [[300, 110], [400, 110], [560, 110]]);
            c.dSym.push(BT.zweipol(s, 'D', 400, 300, 400, 110, { halb: 24, hilfe: [BT.T('Diode D1', 'Diode D1'), ''], hilfeText: diodHilfe(0) }));
            BT.text(s, 420, 210, 'D1', 'klein-beschr', 'start');
            last(560, 110, 560, 300, 36);
            BT.draht(s, [[110, 300], [400, 300], [480, 300], [560, 300]]);
            BT.knoten(s, 400, 110); BT.knoten(s, 400, 300); BT.knoten(s, 480, 300);
            BT.masseSym(s, 480, 300);
            ausgang(610, 110, 300);
          } else if (art === 'delon') {
            // Knoten: 0 = Mitte der Kondensatoren, 1 = Quelle, 2 = Plus, 3 = Minus
            sch = { knoten: 3, quelle: 1, aus: [2, 3], kond: [{ a: 2, b: 0 }, { a: 0, b: 3 }], dioden: [{ a: 1, k: 2 }, { a: 3, k: 1 }], last: [2, 3] };
            quelle(300, 205, 380, 205);
            BT.text(s, 340, 176, '12 V~', 'beschr');
            BT.draht(s, [[260, 205], [300, 205]]); BT.draht(s, [[380, 205], [420, 205]]);
            c.dSym.push(BT.zweipol(s, 'D', 260, 205, 260, 110, { halb: 24, hilfe: [BT.T('Diode D1', 'Diode D1'), ''], hilfeText: diodHilfe(0) }));
            c.dSym.push(BT.zweipol(s, 'D', 260, 300, 260, 205, { halb: 24, hilfe: [BT.T('Diode D2', 'Diode D2'), ''], hilfeText: diodHilfe(1) }));
            BT.text(s, 240, 162, 'D1', 'klein-beschr', 'end'); BT.text(s, 240, 258, 'D2', 'klein-beschr', 'end');
            BT.zweipol(s, 'C', 420, 110, 420, 205, { halb: 24, hilfe: [BT.T('Kondensator C1', 'Capacitor C1'), ''], hilfeText: kondHilfe(0, BT.T(' (lädt in der positiven Halbwelle)', ' (charges in the positive half-wave)')) });
            BT.zweipol(s, 'C', 420, 205, 420, 300, { halb: 24, hilfe: [BT.T('Kondensator C2', 'Capacitor C2'), ''], hilfeText: kondHilfe(1, BT.T(' (lädt in der negativen Halbwelle)', ' (charges in the negative half-wave)')) });
            c.cText.push(BT.text(s, 444, 162, '', 'klein-beschr', 'start'), BT.text(s, 444, 258, '', 'klein-beschr', 'start'));
            BT.draht(s, [[260, 110], [420, 110], [560, 110]]);
            BT.draht(s, [[260, 300], [420, 300], [560, 300]]);
            last(560, 110, 560, 300, 36);
            for (const [x, y] of [[260, 205], [420, 205], [420, 110], [420, 300]]) BT.knoten(s, x, y);
            BT.text(s, 340, 100, '+', 'beschr'); BT.text(s, 340, 322, '−', 'beschr');
            ausgang(610, 110, 300);
          } else {
            // Knoten: 1 = Quelle (= A0), 1+k = A_k (Schubsäule), 1+n+k = B_k (Glättungssäule), B0 = Bezug
            const A = (k) => (k ? 1 + k : 1), B = (k) => (k ? 1 + n + k : 0);
            sch = { knoten: 1 + 2 * n, quelle: 1, aus: [B(n), 0], kond: [], dioden: [], last: [B(n), 0] };
            const x0 = 140, sp = 125, yt = 110, yb = 250, yg = 330, X = (k) => x0 + k * sp, xL = X(n) + 60;
            quelle(70, yb, 70, yt);
            BT.text(s, 70, 82, '12 V~', 'beschr'); BT.text(s, 70, 98, 'Û = 17 V', 'klein-beschr');
            BT.draht(s, [[70, yt], [x0, yt]]); BT.draht(s, [[70, yb], [x0, yb]]);
            for (let k = 1; k <= n; k++) {
              const io = 2 * k - 2, iu = 2 * k - 1;
              sch.kond.push({ a: A(k), b: A(k - 1) }, { a: B(k), b: B(k - 1) });
              BT.zweipol(s, 'C', X(k - 1), yt, X(k), yt, { halb: 22, hilfe: [BT.T(`Kondensator C${io + 1}`, `Capacitor C${io + 1}`), ''], hilfeText: kondHilfe(io, BT.T(' (Schubsäule: schwingt mit der Eingangsspannung)', ' (pump column: swings with the input voltage)')) });
              BT.zweipol(s, 'C', X(k - 1), yb, X(k), yb, { halb: 22, hilfe: [BT.T(`Kondensator C${iu + 1}`, `Capacitor C${iu + 1}`), ''], hilfeText: kondHilfe(iu, BT.T(' (Glättungssäule: trägt die Gleichspannung)', ' (smoothing column: holds the DC voltage)')) });
              c.cText[io] = BT.text(s, (X(k - 1) + X(k)) / 2, yt - 24, '', 'klein-beschr');
              c.cText[iu] = BT.text(s, (X(k - 1) + X(k)) / 2, yb + 36, '', 'klein-beschr');
              BT.text(s, (X(k - 1) + X(k)) / 2, yt - 40, 'C' + (io + 1), 'klein-beschr');
              BT.text(s, (X(k - 1) + X(k)) / 2, yb + 52, 'C' + (iu + 1), 'klein-beschr');
              sch.dioden.push({ a: B(k - 1), k: A(k) }, { a: A(k), k: B(k) });
              c.dSym.push(BT.zweipol(s, 'D', X(k - 1), yb, X(k), yt, { halb: 20, hilfe: [BT.T(`Diode D${io + 1}`, `Diode D${io + 1}`), ''], hilfeText: diodHilfe(io) }));
              c.dSym.push(BT.zweipol(s, 'D', X(k), yt, X(k), yb, { halb: 20, hilfe: [BT.T(`Diode D${iu + 1}`, `Diode D${iu + 1}`), ''], hilfeText: diodHilfe(iu) }));
              BT.text(s, (X(k - 1) + X(k)) / 2 + 14, (yt + yb) / 2 + 22, 'D' + (io + 1), 'klein-beschr', 'start');
              BT.text(s, X(k) + 16, (yt + yb) / 2 + 5, 'D' + (iu + 1), 'klein-beschr', 'start');
              BT.knoten(s, X(k), yt); BT.knoten(s, X(k), yb);
            }
            BT.knoten(s, x0, yb);
            BT.draht(s, [[x0, yb], [x0, yg]]);
            BT.draht(s, [[X(n), yb], [xL, yb]]);
            last(xL, yb, xL, yg, 24);
            BT.draht(s, [[x0, yg], [xL, yg]]);
            BT.masseSym(s, x0, yg); BT.knoten(s, x0, yg);
            ausgang(xL + 32, yb, yg);
          }
          sch.kond.forEach(k => { k.C = C; k.u = 0; k.i = 0; });
          sch.dioden.forEach(d => { d.an = false; d.i = 0; });
          sch.RL = RL;
          c.sch = sch; c.t0 = c.t; c.verlauf = []; c.ua = 0; c.us = 0;
          c.ziel = art === 'villard' ? 2 * UHAT - UF : art === 'delon' ? 2 * (UHAT - UF) : 2 * n * (UHAT - UF);
          const ymax = Math.ceil(c.ziel * 1.1 / 10) * 10, ymin = art === 'villard' ? -20 : -20;
          c.graph = new BT.Zeitgraph(c.svg, { x: 70, y: 410, b: 700, h: 80, spanne: 4 * ZEITLUPE / F, ymin, ymax,
            ymaxText: '+' + ymax + ' V', yminText: '−20 V',
            kurven: [{ klasse: 'kurve2', name: BT.T('Eingang', 'input') }, { klasse: 'kurve1', name: BT.T('Ausgang', 'output') }],
            hilfeTitel: BT.T('Zeitverlauf', 'Time plot'),
            hilfe: BT.T('Wie ein Oszilloskop: Eingangsspannung (Sinus, Scheitelwert 17 V) und Ausgangsspannung. Nach dem Einschalten wächst der Ausgang Halbwelle für Halbwelle, bis die Kondensatoren voll sind. Gestrichelt: der Leerlauf-Endwert.',
              'Like an oscilloscope: input voltage (sine, peak 17 V) and output voltage. After switching on, the output grows half-wave by half-wave until the capacitors are full. Dashed: the no-load final value.') });
          const yz = c.graph.yp(c.ziel);
          BT.el(c.graph.g, 'line', { x1: 70, x2: 770, y1: yz, y2: yz, class: 'kurve kurve3', style: 'stroke-width:1.4;stroke-dasharray:5 4' });
        };
      },
      aenderung(c, id) {
        if (!id || id === 'art' || id === 'n' || id === 'neu') { c.zeichne(); return; }
        if (id === 'C') c.sch.kond.forEach(k => { k.C = c.p.C * 1e-6; });
        if (id === 'RL') c.sch.RL = rlWert(c.p);
      },
      update(c, dt) {
        const sch = c.sch, schritte = 24, h = dt / ZEITLUPE / schritte;
        for (let i = 0; i < schritte; i++) {
          const t = (c.t - c.t0 - dt + (i + 1) * dt / schritte) / ZEITLUPE;
          c.us = UHAT * Math.sin(2 * Math.PI * F * t);
          if (h > 0) schritt(sch, c.us, h);
        }
        if (!sch.V) return;
        c.ua = sch.V(sch.aus[0]) - sch.V(sch.aus[1]);
        c.graph.add(c.t, [c.us, c.ua]);
        c.verlauf.push([c.t, c.ua]);
        while (c.verlauf.length && c.verlauf[0][0] < c.t - ZEITLUPE / F) c.verlauf.shift();
        const w = c.verlauf.map(v => v[1]), uMax = Math.max(...w), uMin = Math.min(...w);
        const uMit = w.reduce((a, b) => a + b, 0) / w.length;
        sch.dioden.forEach((d, i) => {
          const s = c.dSym[i]; if (!s) return;
          const an = d.an && d.i > 1e-4;
          s.sym.querySelector('path').style.fill = an ? '#22c55e' : '';
          s.g.style.filter = an ? 'drop-shadow(0 0 6px #22c55e)' : 'none';
        });
        sch.kond.forEach((k, i) => { if (c.cText[i]) BT.setText(c.cText[i], (c.cPre[i] || '') + zahl(Math.abs(k.u)) + ' V'); });
        const n = Math.round(c.p.n), I = Math.abs(uMit) / sch.RL, fc = F * c.p.C * 1e-6;
        const laden = sch.dioden.map((d, i) => (d.an && d.i > 1e-4 ? 'D' + (i + 1) : null)).filter(Boolean);
        c.anzeige(BT.T('Eingang (Momentanwert)', 'Input (instantaneous)'), BT.fmt(c.us, 'V'));
        c.anzeige(BT.T('Halbwelle', 'Half-wave'), c.us >= 0 ? BT.T('positiv', 'positive') : BT.T('negativ', 'negative'));
        c.anzeige(BT.T('Leitende Dioden', 'Conducting diodes'), laden.length ? laden.join(', ') : BT.T('keine', 'none'));
        c.anzeige(BT.T('Ausgang U_aus', 'Output U_out'), BT.fmt(c.ua, 'V'));
        c.anzeige(BT.T('Ausgang: Spitze / Tal (letzte Periode)', 'Output: peak / trough (last period)'), zahl(uMax) + ' / ' + zahl(uMin) + ' V');
        c.anzeige(BT.T('Ausgang: Mittelwert', 'Output: mean value'), BT.fmt(uMit, 'V'));
        c.anzeige(BT.T('Ideal ohne Verluste', 'Ideal, without losses'), BT.fmt(c.p.art === 'kaskade' ? 2 * n * UHAT : 2 * UHAT, 'V'));
        c.anzeige(BT.T('Leerlauf mit Diodenspannungen', 'No load, with diode drops'), BT.fmt(c.ziel, 'V'));
        c.anzeige(BT.T('Laststrom', 'Load current'), BT.fmt(I, 'A'));
        if (c.p.art === 'kaskade')
          c.anzeige(BT.T('Lastabfall nach Faustformel', 'Load drop from the rule of thumb'), BT.fmt(I / fc * (2 * n ** 3 / 3 + n * n / 2 - n / 6), 'V'));
        else c.anzeige(BT.T('Lastabfall nach Faustformel', 'Load drop from the rule of thumb'), c.p.art === 'villard' ? BT.T('– (Ausgang pulsiert)', '– (output pulsates)') : BT.T('– (nur für die Kaskade)', '– (cascade only)'));
        c.anzeige(BT.T('Brummspannung (Spitze–Spitze)', 'Ripple (peak to peak)'), BT.fmt(uMax - uMin, 'V'));
      },
    }],
  });
})();
