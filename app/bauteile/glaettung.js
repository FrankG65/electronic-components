/* Schaltung: Gleichrichter mit Glättung (Ladekondensator) */
(() => {
  /* Lokale Diagrammhilfe: Rahmen mit frei wählbaren Teilstrichen und mehreren festen Kurven
   * (stehendes Bild wie beim getriggerten Oszilloskop). BT.Zeitgraph rollt und kennt keine Zeitskala. */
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

  const UEFF = 12, UHAT = UEFF * Math.SQRT2, UF = 0.7, RI = 0.8, FNETZ = 50;   // Trafo 12 V~, Siliziumdioden, Innenwiderstand Trafo + Dioden
  const ZEITLUPE = 50;                                                          // zwei Netzperioden (40 ms) dauern hier 2 s
  const kurzZahl = (v) => { const s = String(Number(v.toPrecision(3))); return BT.sprache === 'en' ? s : s.replace('.', ','); };
  const zahl = (v, st = 1) => { const s = v.toFixed(st); return BT.sprache === 'en' ? s : s.replace('.', ','); };

  /** Eingeschwungenen Verlauf über zwei Netzperioden berechnen. */
  function rechne(bruecke, C, I) {
    const T = 1 / FNETZ, h = 1e-5, nT = Math.round(T / h), nUF = bruecke ? 2 * UF : UF;
    const fBr = bruecke ? 2 * FNETZ : FNETZ;
    let uc = Math.max(0, UHAT - nUF - I / (fBr * C) / 2);
    const tau = RI * C, ex = Math.exp(-h / tau);
    const daten = [];
    for (let k = 0; k < 8 * nT; k++) {
      const t = k * h, u2 = UHAT * Math.sin(2 * Math.PI * FNETZ * t);
      const us = bruecke ? Math.abs(u2) - nUF : u2 - nUF;
      let iD = 0;
      if (us > uc) {
        const ziel = us - I * RI;
        uc = Math.max(0, ziel + (uc - ziel) * ex);   // ein Verbraucher kann den Kondensator nicht unter 0 V ziehen
        iD = Math.max(0, (us - uc) / RI);
      } else uc = Math.max(0, uc - I * h / C);
      if (k >= 6 * nT) daten.push([u2, Math.max(0, us), uc, iD]);
    }
    return { daten, nT, h, fBr, nUF };
  }

  BT.register({
    id: 'glaettung', name: 'Gleichrichter mit Glättung',
    kurz: 'Trafo, Gleichrichter und Ladekondensator: Aus Wechselspannung wird eine Gleichspannung mit kleiner Brummspannung – bezahlt mit kurzen, hohen Stromspitzen in den Dioden.',
    suchwoerter: ['glättung', 'siebung', 'ladekondensator', 'siebelko', 'brummspannung', 'brumm', 'restwelligkeit', 'ripple', 'einweggleichrichter', 'einweg', 'zweiweg', 'brückengleichrichter', 'graetz', 'stromflusswinkel', 'ladestrom', 'spitzenstrom', 'diodenstrom', 'gleichrichtung', 'netzteil', 'mittelwert'],
    symbol(svg) {
      BT.zweipol(svg, 'quelle', 20, 30, 20, 80, { halb: 14, wechsel: true });
      BT.draht(svg, [[20, 30], [34, 30]]);
      BT.zweipol(svg, 'D', 34, 30, 84, 30, { halb: 14 });
      BT.draht(svg, [[84, 30], [100, 30], [138, 30]]);
      BT.zweipol(svg, 'Cel', 100, 30, 100, 80, { halb: 14 });
      BT.zweipol(svg, 'R', 138, 30, 138, 80, { halb: 15 });
      BT.draht(svg, [[20, 80], [100, 80], [138, 80]]);
      BT.knoten(svg, 100, 30); BT.knoten(svg, 100, 80);
    },
    abschnitte: {
      aufbau: `
        <p>Diese Schaltung ist das Herz jedes klassischen Netzteils. Sie besteht aus drei Stufen, deren Bauteile eigene Seiten haben:</p>
        <ol>
          <li><b><a href="#transformator">Transformator</a></b>: setzt die Netzspannung herab (hier 230 V~ → 12 V~, Scheitelwert Û ≈ 17 V) und trennt galvanisch vom Netz.</li>
          <li><b>Gleichrichter</b>: entweder eine einzelne <a href="#diode">Diode</a> (<b>Einweggleichrichter</b>, nutzt nur die positive Halbwelle) oder ein <a href="#brueckengleichrichter">Brückengleichrichter</a> aus vier Dioden (<b>Zweiweg- oder Graetz-Gleichrichter</b>, nutzt beide Halbwellen).</li>
          <li><b>Ladekondensator</b> (auch Sieb- oder Glättungskondensator): ein großer <a href="#elko">Elektrolytkondensator</a> parallel zum Ausgang. Er speichert an jeder Spannungsspitze Ladung und gibt sie in den Pausen an den Verbraucher ab.</li>
        </ol>
        <p>Am Ausgang hängt der <b>Verbraucher</b>. In der Animation zieht er einen festen Strom – so verhält sich zum Beispiel ein nachgeschalteter <a href="#spannungsregler">Spannungsregler</a>, der aus der geglätteten Spannung eine stabile macht. Das komplette Netzteil mit Regler zeigt die Seite <a href="#netzteil">Netzteil</a>; hier geht es nur um die Glättung selbst: Brummspannung, Mittelwert und die Stromspitzen in den Dioden.</p>
        <p>Der Gleichrichter und der Elko liegen in einer Masche mit dem Trafo, dessen Wicklungswiderstand den Ladestrom begrenzt. Dieser kleine Widerstand (bei einem 20-VA-Trafo etwa 0,5 bis 1 Ω auf der Sekundärseite, dazu der Bahnwiderstand der Dioden) bestimmt, wie hoch die Stromspitzen werden.</p>`,
      funktion: `
        <p><b>Ohne Kondensator</b> liefert der Gleichrichter nur „Buckel“: Die Spannung steigt bis zum Scheitelwert minus der Diodenspannung und fällt dann wieder auf null. Beim Einweggleichrichter fehlt sogar jede zweite Halbwelle. Der arithmetische Mittelwert dieser pulsierenden Gleichspannung beträgt nur 0,318 · Û (Einweg) bzw. 0,637 · Û (Brücke).</p>
        <p><b>Mit Ladekondensator</b> ändert sich alles: Der Elko lädt sich in der ersten Spitze auf fast den Scheitelwert auf. Sobald die Trafospannung danach wieder sinkt, liegt die Kathode der Diode höher als ihre Anode – die Diode sperrt. Jetzt liefert der Kondensator allein den Laststrom und entlädt sich dabei fast linear. Erst kurz vor der nächsten Spitze übersteigt die Trafospannung wieder die Kondensatorspannung, die Diode leitet erneut und füllt nach. So entsteht ein <b>Sägezahn</b>, die <b>Brummspannung</b> (Restwelligkeit), die einer Gleichspannung überlagert ist.</p>
        <p><b>Ladestromspitzen:</b> Die gesamte Ladung, die der Verbraucher während einer ganzen Periode entnimmt, muss in der kurzen Zeit nachfließen, in der die Diode leitet. Dieser Zeitabschnitt heißt <b>Stromflusswinkel</b> (in Grad der Netzperiode) und beträgt meist nur etwa 20° bis 70°. Ist er ein Sechstel der Zeit, muss der Strom im Mittel sechsmal so groß sein wie der Laststrom – und weil der Puls spitz ist, wird die Spitze noch höher. Je größer der Kondensator, desto kleiner die Brummspannung, desto kürzer aber auch der Stromflusswinkel und desto höher die Spitzen. Sie belasten Dioden, Trafo (der deshalb größer gewählt wird) und den Elko, der sich durch den <b>Rippelstrom</b> erwärmt.</p>
        <p><b>Einweg gegen Brücke:</b> Beim Einweggleichrichter kommt nur alle 20 ms eine Spitze (50 Hz Brumm), bei der Brücke alle 10 ms (100 Hz). Für dieselbe Brummspannung braucht die Brücke deshalb nur den halben Kondensator. Dafür liegen im Ladeweg zwei Dioden in Reihe, die zusammen etwa 1,4 V kosten, statt nur 0,7 V. Außerdem belastet der Einweggleichrichter den Trafo nur in einer Richtung, was den Kern vormagnetisiert – ein Grund, warum man ihn nur für kleine Ströme nimmt.</p>
        <p class="merke">Faustformel: Brummspannung U<sub>Br,ss</sub> ≈ I / (f · C) mit f = 50 Hz (Einweg) bzw. 100 Hz (Brücke). Ein großer Ladekondensator glättet gut, verursacht aber kurze, hohe Stromspitzen in den Dioden – oft das Mehrfache des Laststroms.</p>`,
      formeln: `
        <span class="formel">Û = U<sub>eff</sub> · √2 &nbsp;&nbsp; (12 V~ → 17,0 V)</span>
        <span class="formel">U<sub>max</sub> ≈ Û − n · U<sub>F</sub> &nbsp;&nbsp; (n = 1 Einweg, n = 2 Brücke; U<sub>F</sub> ≈ 0,7 V)</span>
        <span class="formel">U<sub>Br,ss</sub> ≈ I<sub>Last</sub> / (f<sub>Br</sub> · C) &nbsp;&nbsp; f<sub>Br</sub> = 50 Hz (Einweg) bzw. 100 Hz (Brücke)</span>
        <span class="formel">U<sub>mittel</sub> ≈ U<sub>max</sub> − U<sub>Br,ss</sub> / 2</span>
        <span class="formel">I<sub>Diode,mittel</sub> = I<sub>Last</sub> (Einweg) bzw. I<sub>Last</sub> / 2 (Brücke, je Diode)</span>
        <span class="formel">î<sub>D</sub> ≈ I<sub>Last</sub> · 360° / (Stromflusswinkel · Pulse je Periode) · (1,5 … 2)</span>
        <p>Die Faustformel überschätzt die Brummspannung leicht, weil sie annimmt, der Kondensator entlade sich über die ganze Periode; tatsächlich lädt er ja einen Teil der Zeit. Für die Auslegung ist das die sichere Seite. Beispiel Brücke, 1 A, 2200 µF: U<sub>Br,ss</sub> ≈ 1 A / (100 Hz · 2,2 mF) ≈ 4,5 V.</p>
        <table>
          <tr><th>Bauteil</th><th>typische Wahl (12 V~, 1 A)</th><th>worauf es ankommt</th></tr>
          <tr><td>Trafo</td><td>230 V / 12 V, 20 … 25 VA</td><td>Leistung ≈ 1,5 … 1,8 × Gleichstromleistung wegen der Stromspitzen</td></tr>
          <tr><td>Gleichrichter</td><td>Brücke B80C1500 oder 4 × 1N4007 (1 A, 1000 V, I<sub>FSM</sub> = 30 A); für 3 A: 1N5408 bzw. GBU4</td><td>Sperrspannung ≥ 1,5 × Û, Stoßstrom beim Einschalten</td></tr>
          <tr><td>Ladekondensator</td><td>2200 … 4700 µF / 25 V, 105 °C</td><td>Faustregel 1000 … 2000 µF je Ampere (Brücke), Rippelstrom-Belastbarkeit</td></tr>
          <tr><td>Kleinsignalnetzteil</td><td>Einweg mit 1N4148/1N4007, 100 … 470 µF</td><td>nur für wenige mA sinnvoll</td></tr>
        </table>
        <table>
          <tr><th>Vergleich (ohne Kondensator)</th><th>Einweg</th><th>Brücke</th></tr>
          <tr><td>arithmetischer Mittelwert</td><td>0,318 · Û</td><td>0,637 · Û</td></tr>
          <tr><td>Brummfrequenz</td><td>50 Hz</td><td>100 Hz</td></tr>
          <tr><td>Diodenspannung im Ladeweg</td><td>≈ 0,7 V</td><td>≈ 1,4 V</td></tr>
          <tr><td>Sperrspannung je Diode (mit C)</td><td>≈ 2 · Û</td><td>≈ Û</td></tr>
        </table>
        <p class="klein">In der Animation: Trafo 12 V~ / 50 Hz, Innenwiderstand von Trafo und Dioden zusammen 0,8 Ω, Dioden mit 0,7 V Schwellspannung, Verbraucher mit konstantem Strom. Die Werte stammen aus einer Zeitschritt-Rechnung im eingeschwungenen Zustand. Zeitlupe 50×.</p>`,
      anwendungen: `
        <ul>
          <li><b>Trafonetzteile</b> für Verstärker, Labornetzgeräte und Steuerungen – meist mit nachgeschaltetem <a href="#spannungsregler">Spannungsregler</a> (siehe <a href="#netzteil">Netzteil</a>).</li>
          <li><b>Eingangsstufe von Schaltnetzteilen</b>: Brücke plus Elko machen aus 230 V~ rund 325 V Gleichspannung, die der <a href="#schaltregler">Schaltregler</a> dann zerhackt.</li>
          <li><b>Hilfsspannungen</b> aus einer Zusatzwicklung, oft als Einweggleichrichter mit kleinem Elko.</li>
          <li><b>Ladegeräte</b> und einfache Versorgungen für <a href="#relais">Relais</a> und <a href="#gleichstrommotor">Gleichstrommotoren</a>, die etwas Brumm vertragen.</li>
          <li><b>Spitzenwertgleichrichter</b> in der Messtechnik: dieselbe Schaltung mit kleinem Strom misst den Scheitelwert einer Wechselspannung.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit dem <a href="#elko">Elko</a>:</b> Seine Kapazität bestimmt die Brummspannung, sein ESR und seine Temperatur die Lebensdauer – der Rippelstrom heizt ihn auf. Spannungsfestigkeit über der Leerlaufspannung wählen (Trafo im Leerlauf 10 … 20 % höher).</li>
          <li><b>Mit den <a href="#diode">Dioden</a>:</b> Nicht der mittlere Strom, sondern die Stromspitzen und der Einschaltstoß (leerer Elko wirkt wie ein Kurzschluss) sind kritisch. <a href="#schottky">Schottky-Dioden</a> halbieren die Flussspannung.</li>
          <li><b>Mit dem <a href="#transformator">Transformator</a>:</b> Sein Wicklungswiderstand begrenzt die Stromspitzen; die pulsförmige Belastung erwärmt ihn stärker als ein sinusförmiger Strom gleicher Leistung.</li>
          <li><b>Mit dem <a href="#spannungsregler">Spannungsregler</a>:</b> Er braucht im tiefsten Tal der Brummspannung noch seine Mindestdifferenz (Dropout) und unterdrückt den Rest.</li>
          <li><b>Mit <a href="#ntc">NTC</a> und <a href="#sicherung">Sicherung</a>:</b> Ein Heißleiter begrenzt den Einschaltstrom in den leeren Ladekondensator; die Sicherung muss träge sein.</li>
          <li><b>Mit einer <a href="#drossel">Drossel</a> oder einem RC-Glied:</b> Eine zweite Siebstufe (LC- oder RC-<a href="#rcfilter">Tiefpass</a>) senkt den Brumm weiter, ohne den Ladekondensator noch größer zu machen.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Glätten mit dem Ladekondensator',
      beschreibung: 'Wähle Einweg- oder Brückengleichrichter, stelle Ladekondensator und Laststrom ein. Oben siehst du die Spannung am Kondensator (Sägezahn) über den gleichgerichteten Buckeln, unten den Strom durch die Dioden: nur kurze, hohe Spitzen. Die Dioden leuchten nur, solange sie nachladen. Zwei Netzperioden, stehendes Bild; die Messmarke läuft in Zeitlupe 50×.',
      viewBox: '0 0 800 620',
      regler: [
        { id: 'art', label: 'Gleichrichter', typ: 'auswahl', wert: 'bruecke', optionen: [['einweg', 'Einweg (1 Diode)'], ['bruecke', 'Brücke (4 Dioden)']] },
        { id: 'C', label: 'Ladekondensator', min: 100, max: 4700, schritt: 10, wert: 2200, format: v => Math.round(v) + ' µF' },
        { id: 'I', label: 'Laststrom', min: 0.05, max: 1.5, schritt: 0.01, wert: 0.5, einheit: 'A' },
      ],
      setup(c) {
        const s = c.svg;
        c.phase = 0;
        const xl = 70, xr = 290, yp = 60, ym = 300, ya = 220;
        Object.assign(c, { xl, xr, yp, ym, ya });
        // Netz und Trafo (zwischen den Diodenzweigen, wie beim Netzteil – so kreuzt sich nichts)
        BT.zweipol(s, 'quelle', 150, 110, 210, 110, { halb: 20, wechsel: true, hilfe: [BT.T('Netz 230 V~', 'Mains 230 V AC'), ''],
          hilfeText: BT.T('Steckdose: 230 V Effektivwert, 50 Hz. Nur über das Magnetfeld des Trafos mit der übrigen Schaltung verbunden.',
            'Wall socket: 230 V RMS, 50 Hz. Connected to the rest of the circuit only through the transformer’s magnetic field.') });
        BT.text(s, 180, 86, 'Netz 230 V~', 'klein-beschr');
        BT.draht(s, [[130, 190], [130, 110], [150, 110]]);
        BT.draht(s, [[210, 110], [230, 110], [230, 190]]);
        BT.zweipol(s, 'L', 130, 190, 230, 190, { halb: 35, hilfe: [BT.T('Primärwicklung', 'Primary winding'), ''],
          hilfeText: BT.T('Viele Windungen an 230 V~; sie magnetisieren den Eisenkern im Takt des Netzes.', 'Many turns on 230 V AC; they magnetise the iron core in step with the mains.') });
        BT.zweipol(s, 'L', 130, ya, 230, ya, { halb: 35, kern: 2, hilfe: [BT.T('Sekundärwicklung mit Eisenkern', 'Secondary winding with iron core'), ''],
          hilfeText: () => BT.T(`12 V~, Scheitelwert Û = ${BT.fmt(UHAT, 'V')}. Ihr Wicklungswiderstand (hier mit den Dioden zusammen 0,8 Ω) begrenzt die Ladestromspitzen auf ${BT.fmt(c.iMax, 'A')}.`,
            `12 V AC, peak Û = ${BT.fmt(UHAT, 'V')}. Its winding resistance (here 0.8 Ω together with the diodes) limits the charging current peaks to ${BT.fmt(c.iMax, 'A')}.`) });
        BT.text(s, 180, 256, 'Trafo 12 V~', 'klein-beschr');
        BT.draht(s, [[xl, ya], [130, ya]]); BT.draht(s, [[230, ya], [xr, ya]]);
        c.gl = BT.el(s, 'g');           // Gleichrichter: wird je nach Auswahl neu gezeichnet
        // Ladekondensator und Verbraucher
        c.kond = BT.zweipol(s, 'Cel', 420, yp, 420, ym, { halb: 30, hilfe: [BT.T('Ladekondensator (Elko)', 'Smoothing capacitor (electrolytic)'), ''],
          hilfeText: () => BT.T(`C = ${Math.round(c.p.C)} µF. Er wird nur an den Spitzen nachgeladen und liefert dazwischen allein den Laststrom. Seine Spannung schwankt zwischen ${BT.fmt(c.uMin, 'V')} und ${BT.fmt(c.uMax, 'V')}.`,
            `C = ${Math.round(c.p.C)} µF. It is only topped up at the peaks and supplies the load current on its own in between. Its voltage swings between ${BT.fmt(c.uMin, 'V')} and ${BT.fmt(c.uMax, 'V')}.`) });
        BT.knoten(s, 420, yp); BT.knoten(s, 420, ym);
        c.cText = BT.text(s, 448, 196, '', 'beschr', 'start');
        BT.stromquelleSym(s, 560, yp, 560, ym, { r: 20, titel: BT.T('Verbraucher', 'Load'),
          hilfeText: () => BT.T(`Zieht konstant ${BT.fmt(c.p.I, 'A')} – so wie ein nachgeschalteter Spannungsregler. Der Strom fließt gleichmäßig, auch wenn die Dioden gerade sperren: Dann kommt er allein aus dem Kondensator.`,
            `Draws a constant ${BT.fmt(c.p.I, 'A')} – just like a voltage regulator after it. The current flows steadily, even while the diodes are blocking: then it comes from the capacitor alone.`) });
        c.iText = BT.text(s, 592, 190, '', 'beschr', 'start');
        BT.text(s, 592, 168, 'I_Last', 'klein-beschr', 'start');
        BT.text(s, 360, yp - 10, '+', 'beschr'); BT.text(s, 360, ym + 22, '−', 'beschr');
        c.uText = BT.text(s, 640, 70, '', 'klein-beschr', 'start');
        c.brText = BT.text(s, 640, 90, '', 'klein-beschr', 'start');
        c.spText = BT.text(s, 640, 260, '', 'klein-beschr', 'start');
        c.wiText = BT.text(s, 640, 280, '', 'klein-beschr', 'start');
        c.fLast = new BT.Fluss(s, `M420,${ym} L420,${yp} L560,${yp} L560,${ym} L420,${ym}`, 14);
        c.fLaden = BT.el(s, 'g');

        const t = (v) => [v, String(v)];
        c.dU = diagramm(s, { x: 70, y: 360, b: 700, h: 110, xmin: 0, xmax: 40, ymin: 0, ymax: 20,
          titel: BT.T('Spannungen in V', 'Voltages in V'),
          hilfe: [BT.T('Spannungsverlauf', 'Voltage waveform'), () => BT.T(`Gestrichelt: die gleichgerichteten Buckel, die der Gleichrichter ohne Kondensator liefern würde. Durchgezogen: die Kondensatorspannung, ein Sägezahn zwischen ${BT.fmt(c.uMin, 'V')} und ${BT.fmt(c.uMax, 'V')} mit ${c.p.art === 'bruecke' ? 100 : 50} Hz. Waagerecht: der Mittelwert ${BT.fmt(c.uMit, 'V')}.`,
            `Dashed: the rectified humps the rectifier would deliver without a capacitor. Solid: the capacitor voltage, a sawtooth between ${BT.fmt(c.uMin, 'V')} and ${BT.fmt(c.uMax, 'V')} at ${c.p.art === 'bruecke' ? 100 : 50} Hz. Horizontal: the mean value ${BT.fmt(c.uMit, 'V')}.`)] });
        c.dU.achsen([0, 10, 20, 30, 40].map(t), [t(20), t(15), t(10), t(5), t(0)]);
        c.dU.legende([[BT.T('ohne Kondensator', 'without capacitor'), 'kurve2'], ['U_C', 'kurve1'], [BT.T('Mittelwert', 'mean'), 'kurve3']]);
        c.kBuckel = c.dU.kurve('kurve2', 'stroke-width:1.6;stroke-dasharray:5 4');
        c.kUC = c.dU.kurve('kurve1');
        c.lMit = c.dU.waagerecht('stroke-width:1.4;stroke-dasharray:3 3');
        c.mU = c.dU.senkrecht('stroke-width:1.2;stroke-dasharray:4 3'); c.pU = c.dU.punkt('kurve1', 4);

        c.dI = diagramm(s, { x: 70, y: 510, b: 700, h: 70, xmin: 0, xmax: 40, ymin: 0, ymax: 10,
          titel: BT.T('Strom durch die Dioden in A', 'Current through the diodes in A'), xname: BT.T('t in ms', 't in ms'),
          hilfe: [BT.T('Diodenstrom', 'Diode current'), () => BT.T(`Die Dioden leiten nur kurz an jeder Spitze (Stromflusswinkel ${BT.fmt(c.winkel, '°')} je Puls) und liefern dann bis zu ${BT.fmt(c.iMax, 'A')} – das ${zahl(c.iMax / c.p.I)}-Fache des Laststroms (gestrichelt).`,
            `The diodes conduct only briefly at each peak (conduction angle ${BT.fmt(c.winkel, '°')} per pulse) and then deliver up to ${BT.fmt(c.iMax, 'A')} – ${zahl(c.iMax / c.p.I)} times the load current (dashed).`)] });
        c.dI.legende([['i_D', 'kurve3'], ['I_Last', 'kurve2']]);
        c.kID = c.dI.kurve('kurve3');
        c.lLast = c.dI.waagerecht('stroke-width:1.4;stroke-dasharray:5 4', 'kurve2');
        c.mI = c.dI.senkrecht('stroke-width:1.2;stroke-dasharray:4 3'); c.pI = c.dI.punkt('kurve3', 4);
      },
      aenderung(c) {
        const br = c.p.art === 'bruecke', C = c.p.C * 1e-6, I = c.p.I;
        const { xl, xr, yp, ym, ya } = c;
        // --- Gleichrichter neu zeichnen
        c.gl.remove(); c.gl = BT.el(c.svg, 'g'); c.svg.insertBefore(c.gl, c.fLast.g);
        c.dioden = [];
        const hilfeD = (i) => () => BT.T(`Leitet nur in Pfeilrichtung (Anode → Kathode) und nur, solange die Trafospannung die Kondensatorspannung um mehr als ${br ? '2 × 0,7 V' : '0,7 V'} übersteigt. Spitzenstrom ${BT.fmt(c.iMax, 'A')}, Mittelwert ${BT.fmt(br ? I / 2 : I, 'A')}. Gerade ${c.an && c.an.includes(i) ? 'leitend' : 'sperrend'}.`,
          `Conducts only in the direction of the arrow (anode → cathode), and only while the transformer voltage exceeds the capacitor voltage by more than ${br ? '2 × 0.7 V' : '0.7 V'}. Peak current ${BT.fmt(c.iMax, 'A')}, mean ${BT.fmt(br ? I / 2 : I, 'A')}. Currently ${c.an && c.an.includes(i) ? 'conducting' : 'blocking'}.`);
        const lagen = br ? [[xl, ya, xl, yp], [xr, ya, xr, yp], [xl, ym, xl, ya], [xr, ym, xr, ya]] : [[xl, ya, xl, yp]];
        lagen.forEach(([x1, y1, x2, y2], i) => {
          c.dioden.push(BT.zweipol(c.gl, 'D', x1, y1, x2, y2, { halb: 22, hilfe: [BT.T(`Gleichrichterdiode D${i + 1}`, `Rectifier diode D${i + 1}`), ''], hilfeText: hilfeD(i) }));
          const links = x1 === xl;
          BT.text(c.gl, links ? xl - 20 : xr + 20, (y1 + y2) / 2 + 5, 'D' + (i + 1), 'klein-beschr', links ? 'end' : 'start');
        });
        if (br) {
          BT.knoten(c.gl, xl, ya); BT.knoten(c.gl, xr, ya); BT.knoten(c.gl, xr, yp); BT.knoten(c.gl, xr, ym);
          BT.draht(c.gl, [[xl, yp], [xr, yp], [420, yp]]);
          BT.draht(c.gl, [[xl, ym], [xr, ym], [420, ym]]);
        } else {
          BT.draht(c.gl, [[xl, yp], [420, yp]]);
          BT.draht(c.gl, [[xr, ya], [xr, ym], [420, ym]]);
        }
        BT.draht(c.gl, [[420, yp], [560, yp]]); BT.draht(c.gl, [[420, ym], [560, ym]]);
        // Ladeweg je Halbwelle (technische Stromrichtung) für die Elektronenanimation
        c.fLaden.remove(); c.fLaden = BT.el(c.svg, 'g');
        const plus = `M${xl},${ya} L${xl},${yp} L420,${yp} L420,${ym} L${xr},${ym} L${xr},${ya} L130,${ya} L${xl},${ya}`;
        const minus = `M${xr},${ya} L${xr},${yp} L420,${yp} L420,${ym} L${xl},${ym} L${xl},${ya} L230,${ya} L${xr},${ya}`;
        c.flP = new BT.Fluss(c.fLaden, plus, 22); c.flM = br ? new BT.Fluss(c.fLaden, minus, 22) : null;

        // --- eingeschwungenen Verlauf berechnen
        const r = rechne(br, C, I);
        c.r = r;
        const ucs = r.daten.map(d => d[2]), iDs = r.daten.map(d => d[3]);
        c.uMax = Math.max(...ucs); c.uMin = Math.min(...ucs);
        c.uMit = ucs.reduce((a, b) => a + b, 0) / ucs.length;
        c.iMax = Math.max(...iDs);
        const leit = iDs.filter(v => v > 1e-6).length;              // Zeitschritte mit Ladestrom (zwei Perioden)
        const pulse = br ? 4 : 2;
        c.winkel = leit / r.daten.length * 720 / pulse;              // Grad der Netzperiode je Ladepuls
        c.brTheorie = I / (r.fBr * C);
        c.zusammen = c.uMin < 0.05;
        // Kurven zeichnen (jeder 5. Punkt genügt; Spitzen bleiben erhalten, weil der Puls breiter ist)
        const pB = [], pU = [], pI = [];
        r.daten.forEach((d, k) => { if (k % 5 && k !== r.daten.length - 1) return; const tm = k * r.h * 1000; pB.push([tm, d[1]]); pU.push([tm, d[2]]); pI.push([tm, d[3]]); });
        c.dU.setze(c.kBuckel, pB); c.dU.setze(c.kUC, pU); c.lMit.setze(c.uMit);
        const stufen = [0.5, 1, 2, 5, 10, 20, 50, 100];
        const ymax = stufen.find(v => v >= c.iMax * 1.08) || 100;
        c.dI.ymax = ymax;
        c.dI.achsen([0, 10, 20, 30, 40].map(v => [v, String(v)]), [[ymax, kurzZahl(ymax)], [ymax / 2, kurzZahl(ymax / 2)], [0, '0']]);
        c.dI.setze(c.kID, pI); c.lLast.setze(I);

        BT.setText(c.cText, Math.round(c.p.C) + ' µF');
        BT.setText(c.iText, BT.fmt(I, 'A'));
        BT.setText(c.uText, BT.T(`U_C: ${zahl(c.uMin)} … ${zahl(c.uMax)} V`, `U_C: ${zahl(c.uMin)} … ${zahl(c.uMax)} V`));
        BT.setText(c.brText, BT.T(`Brumm: ${zahl(c.uMax - c.uMin, 2)} V_ss`, `Ripple: ${zahl(c.uMax - c.uMin, 2)} V_pp`));
        BT.setText(c.spText, BT.T(`î_D = ${zahl(c.iMax)} A`, `î_D = ${zahl(c.iMax)} A`));
        BT.setText(c.wiText, BT.T(`Flusswinkel ${Math.round(c.winkel)}°`, `conduction ${Math.round(c.winkel)}°`));

        c.anzeige(BT.T('Brummfrequenz', 'Ripple frequency'), r.fBr + ' Hz');
        c.anzeige(BT.T('Spitzenwert U_C,max', 'Peak U_C,max'), BT.fmt(c.uMax, 'V'));
        c.anzeige(BT.T('Mittelwert U_C', 'Mean value U_C'), BT.fmt(c.uMit, 'V'));
        c.anzeige(BT.T('Brummspannung (gerechnet, Spitze–Spitze)', 'Ripple (simulated, peak to peak)'), BT.fmt(c.uMax - c.uMin, 'V'), c.zusammen);
        c.anzeige(BT.T('Faustformel I / (f · C)', 'Rule of thumb I / (f · C)'), BT.fmt(c.brTheorie, 'V'));
        c.anzeige(BT.T('Diodenspitzenstrom î_D', 'Peak diode current î_D'), BT.fmt(c.iMax, 'A'), c.iMax > 10 * I);
        c.anzeige(BT.T('Spitzenstrom / Laststrom', 'Peak current / load current'), zahl(c.iMax / I) + ' ×');
        c.anzeige(BT.T('Stromflusswinkel je Puls', 'Conduction angle per pulse'), BT.fmt(c.winkel, '°'));
        c.anzeige(BT.T('Mittlerer Strom je Diode', 'Mean current per diode'), BT.fmt(br ? I / 2 : I, 'A'));
        c.anzeige(BT.T('Hinweis', 'Note'), c.zusammen ? BT.T('Kondensator zu klein: Die Spannung bricht bis auf 0 V ein', 'Capacitor too small: the voltage collapses to 0 V')
          : BT.T('Spannung bleibt über null – Glättung funktioniert', 'Voltage stays above zero – smoothing works'), c.zusammen);
      },
      update(c, dt) {
        c.phase = (c.phase + dt / (2 / FNETZ * ZEITLUPE)) % 1;     // 0…1 entspricht zwei Netzperioden
        const r = c.r, k = Math.min(r.daten.length - 1, Math.floor(c.phase * r.daten.length));
        const [u2, , uc, iD] = r.daten[k], tm = k * r.h * 1000;
        c.mU.setze(tm); c.pU.setze(tm, uc); c.mI.setze(tm); c.pI.setze(tm, iD);
        const br = c.p.art === 'bruecke';
        c.an = iD > 1e-6 ? (u2 >= 0 ? (br ? [0, 3] : [0]) : [1, 2]) : [];
        c.dioden.forEach((d, i) => {
          const an = c.an.includes(i);
          d.sym.querySelector('path').style.fill = an ? '#22c55e' : '';
          d.g.style.filter = an ? 'drop-shadow(0 0 6px #22c55e)' : 'none';
        });
        // Elektronen fließen entgegen der technischen Stromrichtung
        c.fLast.setV(c.zusammen ? 0 : -BT.vAusStrom(c.p.I, 0.05));
        c.flP.sichtbar(iD > 1e-6 && u2 >= 0); c.flP.setV(iD > 1e-6 && u2 >= 0 ? -BT.vAusStrom(iD, 0.05) : 0);
        if (c.flM) { c.flM.sichtbar(iD > 1e-6 && u2 < 0); c.flM.setV(iD > 1e-6 && u2 < 0 ? -BT.vAusStrom(iD, 0.05) : 0); c.flM.step(dt); }
        c.flP.step(dt); c.fLast.step(dt);
        BT.setText(c.uText, BT.T(`U_C: ${zahl(c.uMin)} … ${zahl(c.uMax)} V`, `U_C: ${zahl(c.uMin)} … ${zahl(c.uMax)} V`));
        c.anzeige(BT.T('Momentan: U_C', 'Instantaneous: U_C'), BT.fmt(uc, 'V'));
        c.anzeige(BT.T('Momentan: Diodenstrom', 'Instantaneous: diode current'), BT.fmt(iD, 'A'));
      },
    }],
  });
})();
