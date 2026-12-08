/* Bauteil: Batterie und Akku */
(() => {
  // Zellchemien (je eine Zelle). Leerlaufspannung über der entnommenen Ladung q (0 = voll, 1 = leer):
  // U0(q) = u0 − s·q + b·e^(−q/0,05) − d·e^(−(1−q)/0,06)  – steiler Abfall am Anfang und am Ende, dazwischen ein Plateau.
  const ZELLEN = {
    alk: { u0: 1.55, s: 0.5, b: 0.05, d: 0.15, ri: 0.15, m: 2, cap: 2500, nenn: 1.5, ende: 0.9, ymin: 0.6, ymax: 1.8,
      name: 'Alkaline AA', mat: ['Zink', 'KOH', 'MnO₂'], ion: 'OH⁻', anion: true, farbe: ['#a1a1aa', '#3f3f46'] },
    nimh: { u0: 1.30, s: 0.10, b: 0.08, d: 0.25, ri: 0.03, m: 1, cap: 2000, nenn: 1.2, ende: 1.0, ymin: 0.8, ymax: 1.5,
      name: 'NiMH AA', mat: ['Metallhydrid', 'KOH', 'NiOOH'], ion: 'OH⁻', anion: true, farbe: ['#78716c', '#4d7c0f'] },
    li: { u0: 4.0, s: 0.5, b: 0.15, d: 0.45, ri: 0.05, m: 1, cap: 2600, nenn: 3.7, ende: 3.0, ymin: 2.6, ymax: 4.4,
      name: 'Li-Ion 18650', mat: ['Graphit', 'LiPF₆', 'LiCoO₂'], ion: 'Li⁺', anion: false, farbe: ['#52525b', '#1e3a8a'] },
    pb: { u0: 2.12, s: 0.17, b: 0.03, d: 0.10, ri: 0.01, m: 1, cap: 7000, nenn: 2.0, ende: 1.75, ymin: 1.6, ymax: 2.3,
      name: 'Blei (1 Zelle)', mat: ['Blei', 'H₂SO₄', 'PbO₂'], ion: 'H⁺', anion: false, farbe: ['#71717a', '#7c2d12'] },
  };
  const ocv = (z, q) => z.u0 - z.s * q + z.b * Math.exp(-q / 0.05) - z.d * Math.exp(-(1 - q) / 0.06);
  const riVon = (z, q) => z.ri * (1 + z.m * q * q * q);
  const zahl = (v, st = 2) => BT.T(v.toFixed(st).replace('.', ','), v.toFixed(st));
  const dauer = (h) => (h >= 100 ? Math.round(h) + ' h' : h >= 1 ? zahl(h, 1) + ' h' : Math.max(1, Math.round(h * 60)) + ' min');

  /** Diagramm mit festen Achsen, Skalenwerten und frei setzbaren Kurven. */
  function diagramm(s, o) {
    const g = BT.el(s, 'g', { class: 'graph' });
    const { x, y, b, h } = o;
    BT.el(g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    const d = { g, o };
    d.xp = (v) => x + (BT.clamp(v, o.xmin, o.xmax) - o.xmin) / (o.xmax - o.xmin) * b;
    d.yp = (v) => y + h - (BT.clamp(v, o.ymin, o.ymax) - o.ymin) / (o.ymax - o.ymin) * h;
    d.skala = BT.el(g, 'g');
    d.achsen = (xt, yt) => {
      d.skala.remove(); d.skala = BT.el(g, 'g'); g.insertBefore(d.skala, g.children[1]);
      for (const [v, t] of xt) {
        if (v > o.xmin && v < o.xmax) BT.el(d.skala, 'line', { x1: d.xp(v), x2: d.xp(v), y1: y, y2: y + h, class: 'gitter' });
        BT.text(d.skala, d.xp(v), y + h + 13, t, 'achse');
      }
      for (const [v, t] of yt) {
        if (v > o.ymin && v < o.ymax) BT.el(d.skala, 'line', { x1: x, x2: x + b, y1: d.yp(v), y2: d.yp(v), class: 'gitter' });
        BT.text(d.skala, x - 4, d.yp(v) + 4, t, 'achse', 'end');
      }
    };
    if (o.titel) BT.text(g, x, y - 6, o.titel, 'graph-titel', 'start');
    BT.text(g, x + b, y + h + 28, o.xname, 'achse', 'end');
    BT.text(g, x, y - 22, o.yname, 'achse', 'start');
    d.linie = (klasse, stil) => BT.el(g, 'polyline', { class: 'kurve ' + klasse, fill: 'none', style: stil || '' });
    d.setze = (l, pkt) => l.setAttribute('points', pkt.map(([a, c]) => d.xp(a).toFixed(1) + ',' + d.yp(c).toFixed(1)).join(' '));
    d.punkt = () => BT.el(g, 'circle', { r: 6, class: 'arbeitspunkt' });
    d.setzePunkt = (p, a, c) => { p.setAttribute('cx', BT.clamp(d.xp(a), x + 6, x + b - 6).toFixed(1)); p.setAttribute('cy', BT.clamp(d.yp(c), y + 6, y + h - 6).toFixed(1)); };
    BT.hilfe(g, o.hilfeTitel, o.hilfe);
    return d;
  }

  BT.register({
    id: 'batterie', name: 'Batterie und Akku',
    kurz: 'Wandelt chemische Energie in elektrische um – mit Spannung, Kapazität und einem Innenwiderstand, der unter Last Spannung kostet.',
    suchwoerter: ['batterie', 'akku', 'akkumulator', 'zelle', 'alkaline', 'nimh', 'lithium', 'bleiakku', 'innenwiderstand', 'kapazität', 'mah', 'klemmenspannung', 'primärzelle', 'sekundärzelle'],
    symbol(svg) {
      BT.zweipol(svg, 'bat', 20, 52, 140, 52, { halb: 26, hilfe: false });
      BT.text(svg, 70, 30, '+', 'beschr');
      BT.text(svg, 92, 30, '−', 'beschr');
      BT.text(svg, 80, 90, '1,5 V', 'klein-beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Die kleinste Einheit ist die <b>galvanische Zelle</b>. Eine „Batterie“ ist streng genommen mehrere zusammengeschaltete Zellen – im Alltag nennt man aber auch eine einzelne Zelle so. Jede Zelle besteht aus denselben vier Teilen:</p>
        <ul>
          <li><b>Anode</b> – beim Entladen der <b>Minuspol</b>. Hier wird ein Stoff <i>oxidiert</i>, er gibt also Elektronen ab (Zink, Metallhydrid, Lithium im Graphit, Blei).</li>
          <li><b>Kathode</b> – beim Entladen der <b>Pluspol</b>. Hier wird ein Stoff <i>reduziert</i>, er nimmt Elektronen auf (Mangandioxid, Nickeloxidhydroxid, Lithium-Metalloxid, Bleidioxid).</li>
          <li><b>Elektrolyt</b> – eine leitfähige Flüssigkeit, ein Gel oder eine Paste, in der sich <b>Ionen</b> bewegen können, Elektronen aber nicht.</li>
          <li><b>Separator</b> – eine poröse Trennschicht (Papier, Kunststoffvlies). Sie lässt Ionen hindurch, verhindert aber, dass sich Anode und Kathode berühren und die Zelle innen kurzschließen.</li>
        </ul>
        <p>Dazu kommen das <b>Gehäuse</b>, die <b>Stromableiter</b> (Metallfolien oder -stifte, die die Elektroden mit den Polen verbinden) und bei Akkus oft ein <b>Sicherheitsventil</b>. In der Rundzelle (Mignon, 18650) sind die Schichten aufgewickelt oder ineinandergesteckt, in der Pouch-Zelle gestapelt.</p>
        <p><b>Primärzellen</b> (Batterien im engeren Sinn, z.&nbsp;B. Alkaline, Lithium-Knopfzelle) sind nur einmal entladbar – ihre Reaktion lässt sich nicht sauber umkehren. <b>Sekundärzellen</b> (Akkumulatoren, kurz Akkus: NiMH, Li-Ion, Blei) kann man wieder laden: Ein äußerer Strom treibt die Reaktion rückwärts.</p>
        <table>
          <tr><th>Zellchemie</th><th>Nennspannung</th><th>Art</th><th>Merkmal</th></tr>
          <tr><td>Alkaline (Zn/MnO₂)</td><td>1,5 V</td><td>primär</td><td>billig, lange lagerfähig, Spannung sinkt stetig</td></tr>
          <tr><td>Lithium (Li/MnO₂, CR2032)</td><td>3 V</td><td>primär</td><td>Knopfzelle, sehr geringe Selbstentladung</td></tr>
          <tr><td>NiMH</td><td>1,2 V</td><td>sekundär</td><td>Ersatz für AA/AAA, sehr flache Entladekurve</td></tr>
          <tr><td>Li-Ion (z.&nbsp;B. NMC, LiCoO₂)</td><td>3,6 … 3,7 V</td><td>sekundär</td><td>hohe Energiedichte, braucht Schutzschaltung</td></tr>
          <tr><td>LiFePO₄</td><td>3,2 V</td><td>sekundär</td><td>sicherer, sehr zyklenfest</td></tr>
          <tr><td>Blei (Pb/PbO₂)</td><td>2 V je Zelle</td><td>sekundär</td><td>schwer, billig, hohe Ströme (Autobatterie: 6 Zellen = 12 V)</td></tr>
        </table>`,
      funktion: `
        <p>Jedes Elektrodenmaterial hat ein eigenes Bestreben, Elektronen abzugeben. Die <b>Differenz</b> dieser Bestrebungen zwischen Anode und Kathode ist die Zellspannung – sie hängt also nur von der <b>Chemie</b> ab, nicht von der Größe der Zelle. Eine Mignon- und eine Monozelle aus Alkaline liefern beide 1,5 V; die große speichert nur mehr Ladung.</p>
        <p>Beim Entladen laufen zwei Ströme gleichzeitig, die einen geschlossenen Kreis bilden:</p>
        <ul>
          <li><b>Außen</b> fließen <b>Elektronen</b> von der Anode (−) durch den Verbraucher zur Kathode (+). Die technische Stromrichtung ist umgekehrt: von Plus nach Minus.</li>
          <li><b>Innen</b> wandern <b>Ionen</b> durch den Elektrolyten und den Separator und gleichen die Ladung aus – positive Ionen (Li⁺, H⁺) zur Kathode, negative (OH⁻) zur Anode. Ohne diesen inneren Ionenstrom käme der äußere Elektronenstrom sofort zum Stillstand.</li>
        </ul>
        <p>Wird der äußere Kreis geöffnet, stoppt die Reaktion; die Zelle zeigt dann ihre <b>Leerlaufspannung U₀</b>. Beim Laden eines Akkus drückt ein Ladegerät mit höherer Spannung den Strom in umgekehrter Richtung hindurch und kehrt die Reaktion um.</p>
        <p><b>Innenwiderstand.</b> Ionen bewegen sich im Elektrolyten nicht reibungslos, dazu kommen Übergangswiderstände an den Elektroden und Ableitern. Das fasst man im <b>Ersatzschaltbild</b> als ideale Spannungsquelle U₀ mit einem Widerstand R<sub>i</sub> in Reihe zusammen. Fließt Strom, fällt an R<sub>i</sub> die Spannung I·R<sub>i</sub> ab, und an den Polen bleibt nur die <b>Klemmenspannung</b> U<sub>Kl</sub> = U₀ − I·R<sub>i</sub>. Die verlorene Leistung I²·R<sub>i</sub> erwärmt die Zelle. Gegen Ende der Entladung und bei Kälte steigt R<sub>i</sub> deutlich an.</p>
        <p class="merke">Die Spannung einer Zelle hängt von ihrer Chemie ab, ihre Kapazität von der Menge des aktiven Materials. Unter Last sinkt die Klemmenspannung um I·R<sub>i</sub> – deshalb bricht eine schwache Batterie genau dann ein, wenn viel Strom gebraucht wird.</p>
        <p><b>Kapazität</b> ist die Ladung, die eine Zelle bis zur <b>Entladeschlussspannung</b> abgeben kann, angegeben in Amperestunden (Ah) oder Milliamperestunden (mAh). 2000 mAh heißt: 2000 mA für eine Stunde oder 200 mA für zehn Stunden. Bei hohem Strom ist die nutzbare Kapazität kleiner, weil die Klemmenspannung früher die Schlussspannung erreicht. Die gespeicherte <b>Energie</b> in Wattstunden ist Kapazität mal Nennspannung.</p>
        <p><b>Reihen- und Parallelschaltung.</b> In <b>Reihe</b> addieren sich die Spannungen (vier Mignonzellen ergeben 6 V), die Kapazität in mAh bleibt gleich, die Innenwiderstände addieren sich ebenfalls. <b>Parallel</b> addieren sich die Kapazitäten und die möglichen Ströme, die Spannung bleibt gleich, der Innenwiderstand sinkt. Akkupacks werden so beschrieben: „3S2P“ heißt drei Zellen in Reihe, davon zwei Stränge parallel – bei Li-Ion also 11,1 V und die doppelte Kapazität. Parallel dürfen nur gleiche Zellen im gleichen Ladezustand geschaltet werden, sonst fließen Ausgleichsströme.</p>`,
      formeln: `
        <span class="formel">U<sub>Kl</sub> = U₀ − I · R<sub>i</sub> &nbsp;&nbsp; (Klemmenspannung unter Last)</span>
        <span class="formel">I = U₀ / (R<sub>i</sub> + R<sub>L</sub>) &nbsp;&nbsp; (Strom mit Lastwiderstand R<sub>L</sub>)</span>
        <span class="formel">I<sub>K</sub> = U₀ / R<sub>i</sub> &nbsp;&nbsp; (Kurzschlussstrom)</span>
        <span class="formel">R<sub>i</sub> = (U₀ − U<sub>Kl</sub>) / I &nbsp;&nbsp; (Innenwiderstand messen: Spannung ohne und mit Last)</span>
        <span class="formel">t ≈ Q / I &nbsp;&nbsp; (Laufzeit; 2500 mAh / 250 mA ≈ 10 h)</span>
        <span class="formel">W = Q · U<sub>Nenn</sub> &nbsp;&nbsp; (Energie; 2600 mAh · 3,7 V ≈ 9,6 Wh)</span>
        <span class="formel">C-Rate = I / Q &nbsp;&nbsp; (1 C entlädt in einer Stunde, 0,5 C in zwei)</span>
        <span class="formel">Reihe: U = n · U<sub>Zelle</sub>, &nbsp; Parallel: Q = m · Q<sub>Zelle</sub></span>
        <table>
          <tr><th>Typ</th><th>U<sub>Nenn</sub></th><th>Ladeschluss / Entladeschluss</th><th>Kapazität</th><th>R<sub>i</sub> (neu)</th><th>Energiedichte</th></tr>
          <tr><td>Alkaline AA (LR6)</td><td>1,5 V</td><td>– / 0,9 V</td><td>2500 … 2900 mAh</td><td>0,15 … 0,3 Ω</td><td>≈ 140 Wh/kg</td></tr>
          <tr><td>NiMH AA (HR6)</td><td>1,2 V</td><td>≈ 1,45 V / 1,0 V</td><td>1900 … 2500 mAh</td><td>20 … 40 mΩ</td><td>≈ 80 Wh/kg</td></tr>
          <tr><td>Li-Ion 18650</td><td>3,6 … 3,7 V</td><td>4,2 V / 2,5 … 3,0 V</td><td>2500 … 3500 mAh</td><td>15 … 60 mΩ</td><td>≈ 250 Wh/kg</td></tr>
          <tr><td>CR2032 (Knopfzelle)</td><td>3 V</td><td>– / 2,0 V</td><td>≈ 225 mAh</td><td>10 … 30 Ω</td><td>≈ 200 Wh/kg</td></tr>
          <tr><td>Bleiakku 12 V / 7 Ah</td><td>2 V je Zelle</td><td>2,4 V / 1,75 V je Zelle</td><td>7 Ah</td><td>≈ 20 mΩ (Block)</td><td>≈ 35 Wh/kg</td></tr>
        </table>
        <p class="klein">Richtwerte; Kapazität und Innenwiderstand hängen stark von Hersteller, Strom, Temperatur und Alter ab.</p>`,
      anwendungen: `
        <ul>
          <li><b>Alkaline-Zellen</b> in Fernbedienungen, Uhren, Rauchmeldern und Spielzeug – überall, wo wenig Strom über lange Zeit gebraucht wird.</li>
          <li><b>NiMH-Akkus</b> als wiederaufladbarer Ersatz für AA- und AAA-Batterien, etwa in Kameras, Funkgeräten und Spielkonsolen-Controllern.</li>
          <li><b>Lithium-Ionen-Zellen</b> in Smartphones, Laptops, Akkuwerkzeugen, E-Bikes und Elektroautos (dort Tausende Zellen in Reihe und parallel).</li>
          <li><b>Lithium-Knopfzellen</b> (CR2032) als Pufferbatterie für Uhren-ICs und in Sensoren, Autoschlüsseln und Waagen.</li>
          <li><b>Bleiakkus</b> als Starterbatterie im Auto, in unterbrechungsfreien Stromversorgungen (USV), Notbeleuchtung und Alarmanlagen.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> Der Lastwiderstand bildet mit dem Innenwiderstand einen Spannungsteiler. Am meisten Leistung gibt eine Quelle ab, wenn R<sub>L</sub> = R<sub>i</sub> ist (Leistungsanpassung) – dann wird aber die Hälfte in der Zelle verheizt. Batterien betreibt man deshalb immer mit R<sub>L</sub> ≫ R<sub>i</sub>.</li>
          <li><b>Mit <a href="#sicherung">Sicherung</a>:</b> Ein Kurzschluss treibt bei kleinem R<sub>i</sub> enorme Ströme – bei einer Autobatterie Hunderte Ampere. Eine Sicherung direkt am Pol schützt Leitungen vor dem Durchbrennen.</li>
          <li><b>Mit <a href="#diode">Diode</a> bzw. <a href="#schottky">Schottky-Diode</a>:</b> Verpolschutz, oder die Entkopplung zweier Quellen (Netzteil und Pufferbatterie), damit keine die andere lädt.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a> oder <a href="#schaltregler">Schaltregler</a>:</b> machen aus der sinkenden Batteriespannung eine feste Betriebsspannung. Ein Aufwärtswandler holt aus einer fast leeren Zelle noch die letzten Reserven.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a> und <a href="#superkondensator">Superkondensator</a>:</b> Sie liefern kurze Stromspitzen, damit die Klemmenspannung durch R<sub>i</sub> nicht einbricht – wichtig bei Funkmodulen an Knopfzellen.</li>
          <li><b>Mit <a href="#liakku">Lithium-Akku-Ladeschaltung</a>:</b> Lithium-Zellen dürfen nur mit geregeltem Ladeverfahren und Schutzschaltung betrieben werden.</li>
          <li><b>Verwandte:</b> <a href="#brennstoffzelle">Brennstoffzelle</a> (gleiches Prinzip, aber der „Brennstoff“ wird ständig zugeführt) und <a href="#solarzelle">Solarzelle</a> (liefert Strom aus Licht statt aus Chemie).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Innenwiderstand, Klemmenspannung und Entladekurve',
      beschreibung: 'Wähle die Zellchemie, den Lastwiderstand und den Ladezustand. Links siehst du die Zelle im Schnitt: Elektronen verlassen die Anode über den Minuspol, Ionen wandern innen durch den Separator. Rechts das Ersatzschaltbild: Je größer der Strom, desto mehr Spannung bleibt am Innenwiderstand R_i hängen. Unten die Entladekurve – ohne Last (gestrichelt) und mit Last.',
      viewBox: '0 0 800 520',
      regler: [
        { id: 'typ', label: 'Zellchemie', typ: 'auswahl', wert: 'alk',
          optionen: [['alk', 'Alkaline AA (1,5 V)'], ['nimh', 'NiMH AA (1,2 V)'], ['li', 'Li-Ion 18650 (3,7 V)'], ['pb', 'Blei, 1 Zelle (2 V)']] },
        { id: 'lr', label: 'Lastwiderstand R_L', min: -0.3, max: 1.7, schritt: 0.01, wert: 1, format: v => BT.fmt(Math.pow(10, v), 'Ω') },
        { id: 'soc', label: 'Ladezustand', min: 0, max: 100, schritt: 1, wert: 70, format: v => Math.round(v) + ' %' },
        { id: 'last', label: 'Verbraucher', typ: 'schalter', wert: true, an: 'eingeschaltet', aus: 'ausgeschaltet' },
      ],
      setup(c) {
        const s = c.svg;
        // ---- Zelle im Schnitt (schematisch) ----
        BT.text(s, 185, 22, BT.T('Zelle im Schnitt (schematisch)', 'Cell in cross-section (schematic)'), 'klein-beschr');
        BT.el(s, 'rect', { x: 40, y: 70, width: 290, height: 170, rx: 10, class: 'glas' });
        BT.el(s, 'rect', { x: 125, y: 82, width: 120, height: 146, style: 'fill:rgba(56,189,248,.2)' });
        c.anode = BT.el(s, 'rect', { x: 55, y: 82, width: 70, height: 146, rx: 3 });
        c.kathode = BT.el(s, 'rect', { x: 245, y: 82, width: 70, height: 146, rx: 3 });
        BT.el(s, 'line', { x1: 185, y1: 82, x2: 185, y2: 228, class: 'deko', style: 'stroke:var(--gedimmt);stroke-width:3;stroke-dasharray:5 4' });
        BT.el(s, 'rect', { x: 80, y: 46, width: 20, height: 36, class: 'metall' });
        BT.el(s, 'rect', { x: 270, y: 46, width: 20, height: 36, class: 'metall' });
        BT.text(s, 90, 40, '−', 'gross-beschr');
        BT.text(s, 280, 40, '+', 'gross-beschr');
        c.ionG = BT.el(s, 'g', { class: 'deko' });
        c.ionen = [];
        for (let i = 0; i < 12; i++) {
          const el = BT.el(c.ionG, 'circle', { r: 5 });
          c.ionen.push({ x: 132 + Math.random() * 106, y: 92 + (i % 6) * 24 + Math.random() * 8, el });
        }
        c.eAnode = new BT.Fluss(s, 'M 90 222 L 90 50', 6);
        c.eKathode = new BT.Fluss(s, 'M 280 50 L 280 222', 6);
        BT.text(s, 90, 258, BT.T('Anode (−)', 'Anode (−)'), 'klein-beschr');
        BT.text(s, 185, 258, BT.T('Separator', 'Separator'), 'klein-beschr');
        BT.text(s, 280, 258, BT.T('Kathode (+)', 'Cathode (+)'), 'klein-beschr');
        c.matA = BT.text(s, 90, 276, '', 'beschr');
        c.matE = BT.text(s, 185, 276, '', 'beschr');
        c.matK = BT.text(s, 280, 276, '', 'beschr');
        c.ionText = BT.text(s, 185, 298, '', 'klein-beschr');
        BT.hilfe(BT.treffer(s, 50, 78, 78, 154), BT.T('Anode (Minuspol)', 'Anode (negative terminal)'),
          () => BT.T(`Aus ${c.z.mat[0]}. Beim Entladen wird sie oxidiert und gibt Elektronen ab (blaue Punkte), die über den Minuspol zum Verbraucher fließen.`,
            `Made of ${BT.tr(c.z.mat[0])}. During discharge it is oxidised and releases electrons (blue dots), which flow via the negative terminal to the load.`));
        BT.hilfe(BT.treffer(s, 242, 78, 78, 154), BT.T('Kathode (Pluspol)', 'Cathode (positive terminal)'),
          () => BT.T(`Aus ${c.z.mat[2]}. Beim Entladen wird sie reduziert: Sie nimmt die Elektronen auf, die durch den äußeren Stromkreis zurückkommen.`,
            `Made of ${c.z.mat[2]}. During discharge it is reduced: it takes up the electrons returning through the external circuit.`));
        BT.hilfe(BT.treffer(s, 128, 78, 50, 154), BT.T('Elektrolyt', 'Electrolyte'),
          () => BT.T(`Hier ${c.z.mat[1]}. Leitet Ionen, aber keine Elektronen. Gerade wandern ${c.z.ion}-Ionen zur ${c.z.anion ? 'Anode' : 'Kathode'} und gleichen die Ladung aus – so schließt sich der Stromkreis im Inneren.`,
            `Here ${c.z.mat[1]}. Conducts ions but not electrons. ${c.z.ion} ions are moving to the ${c.z.anion ? 'anode' : 'cathode'} and balance the charge – this closes the circuit inside the cell.`));
        BT.hilfe(BT.treffer(s, 178, 78, 14, 154), BT.T('Separator', 'Separator'),
          BT.T('Poröse Trennschicht: lässt Ionen hindurch, verhindert aber, dass sich Anode und Kathode berühren. Ein beschädigter Separator bedeutet einen inneren Kurzschluss.',
            'Porous separating layer: lets ions through but stops anode and cathode from touching. A damaged separator means an internal short circuit.'));

        // ---- Ersatzschaltbild ----
        BT.el(s, 'rect', { x: 395, y: 40, width: 170, height: 250, rx: 8, class: 'deko', style: 'fill:none;stroke:var(--gedimmt);stroke-width:1.5;stroke-dasharray:6 4' });
        BT.text(s, 480, 308, BT.T('Ersatzschaltbild der Zelle', 'Equivalent circuit of the cell'), 'klein-beschr');
        BT.zweipol(s, 'quelle', 440, 240, 440, 130, { halb: 22, hilfe: [BT.T('Ideale Spannungsquelle U₀', 'Ideal voltage source U₀'), ''],
          hilfeText: () => BT.T(`Leerlaufspannung U₀ = ${BT.fmt(c.u0, 'V')} – sie hängt von der Chemie und vom Ladezustand ab, nicht vom Strom.`,
            `Open-circuit voltage U₀ = ${BT.fmt(c.u0, 'V')} – it depends on the chemistry and the state of charge, not on the current.`) });
        BT.text(s, 420, 191, 'U_0', 'beschr', 'end');
        BT.text(s, 456, 146, '+', 'beschr', 'start');
        BT.draht(s, [[440, 130], [440, 80], [470, 80]]);
        BT.zweipol(s, 'R', 470, 80, 530, 80, { halb: 18, hilfe: [BT.T('Innenwiderstand R_i', 'Internal resistance R_i'), ''],
          hilfeText: () => BT.T(`R_i = ${BT.fmt(c.ri, 'Ω')}. An ihm fallen gerade ${BT.fmt(c.I * c.ri, 'V')} ab, das sind ${BT.fmt(c.I * c.I * c.ri, 'W')} Wärme in der Zelle. Gegen Ende der Entladung steigt er an.`,
            `R_i = ${BT.fmt(c.ri, 'Ω')}. Currently ${BT.fmt(c.I * c.ri, 'V')} drops across it, which is ${BT.fmt(c.I * c.I * c.ri, 'W')} of heat in the cell. It rises towards the end of the discharge.`) });
        BT.text(s, 500, 62, 'R_i', 'beschr');
        BT.draht(s, [[530, 80], [565, 80]]);
        BT.draht(s, [[440, 240], [440, 270], [565, 270]]);
        // Lastkreis
        BT.draht(s, [[565, 80], [620, 80]]);
        BT.draht(s, [[620, 80], [650, 80]]);
        c.schalter = BT.zweipol(s, 'schalter', 650, 80, 700, 80, { halb: 20, hilfe: [BT.T('Schalter', 'Switch'), ''],
          hilfeText: () => (c.p.last ? BT.T('Geschlossen: Der Verbraucher zieht Strom.', 'Closed: the load draws current.') : BT.T('Offen: Es fließt kein Strom, das Voltmeter zeigt die Leerlaufspannung.', 'Open: no current flows, the voltmeter shows the open-circuit voltage.')) });
        BT.text(s, 675, 52, BT.T('Verbraucher', 'Load'), 'klein-beschr');
        BT.draht(s, [[700, 80], [720, 80], [720, 120]]);
        BT.zweipol(s, 'R', 720, 120, 720, 230, { halb: 28, hilfe: [BT.T('Lastwiderstand R_L', 'Load resistor R_L'), ''],
          hilfeText: () => BT.T(`R_L = ${BT.fmt(c.RL, 'Ω')}. Er bekommt ${BT.fmt(c.I * c.uk, 'W')}. Je kleiner R_L, desto größer der Strom und der Spannungsverlust am Innenwiderstand.`,
            `R_L = ${BT.fmt(c.RL, 'Ω')}. It receives ${BT.fmt(c.I * c.uk, 'W')}. The smaller R_L, the larger the current and the voltage lost across the internal resistance.`) });
        BT.text(s, 740, 170, 'R_L', 'beschr', 'start');
        c.rlText = BT.text(s, 740, 190, '', 'klein-beschr', 'start');
        BT.draht(s, [[720, 230], [720, 270], [620, 270]]);
        BT.draht(s, [[620, 270], [565, 270]]);
        const vm = BT.messgeraetSym(s, 620, 175, 20, 'V', { titel: BT.T('Voltmeter', 'Voltmeter'),
          hilfeText: () => BT.T(`Misst die Klemmenspannung U_Kl = ${BT.fmt(c.uk, 'V')} an den Polen. Ohne Last ist sie gleich U₀, unter Last um I·R_i kleiner.`,
            `Measures the terminal voltage U_T = ${BT.fmt(c.uk, 'V')} at the terminals. Without load it equals U₀; under load it is lower by I·R_i.`) });
        BT.draht(s, [[620, 80], vm.oben]);
        BT.draht(s, [vm.unten, [620, 270]]);
        BT.text(s, 648, 170, 'U_Kl', 'beschr', 'start');
        c.ukText = BT.text(s, 648, 190, '', 'klein-beschr', 'start');
        BT.knoten(s, 620, 80); BT.knoten(s, 620, 270);
        for (const [y, t] of [[80, '+'], [270, '−']]) {
          const k = BT.el(s, 'circle', { cx: 565, cy: y, r: 5, class: 'symbol' });
          BT.anschluss(k, 565, y);
          BT.hilfe(k, t === '+' ? BT.T('Pluspol (Klemme)', 'Positive terminal') : BT.T('Minuspol (Klemme)', 'Negative terminal'),
            BT.T('Nur hier kommt man von außen an die Zelle heran – U₀ und R_i selbst sind nicht einzeln messbar.', 'This is the only place where the cell can be reached from outside – U₀ and R_i themselves cannot be measured separately.'));
        }
        BT.text(s, 578, 66, '+', 'beschr', 'start');
        BT.text(s, 578, 292, '−', 'beschr', 'start');
        c.fluss = new BT.Fluss(s, 'M 565 270 L 720 270 L 720 80 L 440 80 L 440 270 Z', 18);

        // ---- Diagramme ----
        c.dE = diagramm(s, { x: 80, y: 350, b: 330, h: 120, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
          titel: BT.T('Entladekurve', 'Discharge curve'), xname: BT.T('entnommene Ladung in mAh', 'charge drawn in mAh'), yname: 'U in V',
          hilfeTitel: BT.T('Entladekurve', 'Discharge curve'),
          hilfe: () => BT.T(`Spannung über der entnommenen Ladung. Gestrichelt: Leerlaufspannung U₀, durchgezogen: Klemmenspannung mit R_L = ${BT.fmt(c.RL, 'Ω')}. Die waagerechte Linie ist die Entladeschlussspannung ${BT.fmt(c.z.ende, 'V')} – mit Last wird sie früher erreicht, die nutzbare Kapazität sinkt.`,
            `Voltage versus charge drawn. Dashed: open-circuit voltage U₀; solid: terminal voltage with R_L = ${BT.fmt(c.RL, 'Ω')}. The horizontal line is the end-of-discharge voltage ${BT.fmt(c.z.ende, 'V')} – under load it is reached earlier, so the usable capacity shrinks.`) });
        c.lOcv = c.dE.linie('kurve3', 'stroke-dasharray:6 4;stroke-width:2');
        c.lLast = c.dE.linie('kurve1');
        c.lEnde = BT.el(c.dE.g, 'line', { style: 'stroke:var(--akzent2);stroke-width:1.5;stroke-dasharray:3 3' });
        c.pE = c.dE.punkt();
        c.dU = diagramm(s, { x: 500, y: 350, b: 270, h: 120, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
          titel: BT.T('Klemmenspannung über dem Strom', 'Terminal voltage versus current'), xname: 'I in A', yname: 'U in V',
          hilfeTitel: BT.T('Kennlinie der Quelle', 'Source characteristic'),
          hilfe: () => BT.T(`Eine Gerade: U_Kl = U₀ − I·R_i. Die Steigung ist der Innenwiderstand ${BT.fmt(c.ri, 'Ω')}. Bei U_Kl = 0 läge der Kurzschlussstrom U₀/R_i = ${BT.fmt(c.u0 / c.ri, 'A')}.`,
            `A straight line: U_T = U₀ − I·R_i. The slope is the internal resistance ${BT.fmt(c.ri, 'Ω')}. At U_T = 0 the short-circuit current would be U₀/R_i = ${BT.fmt(c.u0 / c.ri, 'A')}.`) });
        c.lKl = c.dU.linie('kurve2');
        c.pU = c.dU.punkt();
        c.typAlt = '';
      },
      aenderung(c) {
        const z = c.z = ZELLEN[c.p.typ];
        c.q = 1 - c.p.soc / 100;
        c.RL = Math.pow(10, c.p.lr);
        c.u0 = ocv(z, c.q);
        c.ri = riVon(z, c.q);
        c.I = c.p.last ? c.u0 / (c.ri + c.RL) : 0;
        c.uk = c.u0 - c.I * c.ri;
        c.schalter.g.setzen(c.p.last);
        c.anode.style.fill = z.farbe[0]; c.kathode.style.fill = z.farbe[1];
        BT.setText(c.matA, z.mat[0]); BT.setText(c.matE, z.mat[1]); BT.setText(c.matK, z.mat[2]);
        BT.setText(c.ionText, z.anion ? BT.T(`${z.ion}-Ionen wandern zur Anode`, `${z.ion} ions move to the anode`)
          : BT.T(`${z.ion}-Ionen wandern zur Kathode`, `${z.ion} ions move to the cathode`));
        c.ionen.forEach(io => io.el.style.fill = z.anion ? '#16a34a' : 'var(--loch)');
        BT.setText(c.rlText, BT.fmt(c.RL, 'Ω'));
        BT.setText(c.ukText, BT.fmt(c.uk, 'V'));
        // Achsen je Zellchemie
        if (c.typAlt !== c.p.typ) {
          c.typAlt = c.p.typ;
          Object.assign(c.dE.o, { xmax: z.cap, ymin: z.ymin, ymax: z.ymax });
          const ys = [z.ymin, (z.ymin + z.ymax) / 2, z.ymax].map(v => [v, zahl(v, z.ymax < 3 ? 2 : 1)]);
          c.dE.achsen([0, 0.25, 0.5, 0.75, 1].map(f => [f * z.cap, String(Math.round(f * z.cap))]), ys);
          c.dE.g.appendChild(c.lOcv); c.dE.g.appendChild(c.lLast); c.dE.g.appendChild(c.lEnde); c.dE.g.appendChild(c.pE);
        }
        // Entladekurven: ohne Last und mit dem eingestellten Lastwiderstand
        const pOcv = [], pLast = [];
        let nutzbar = z.cap;
        for (let i = 0; i <= 100; i++) {
          const q = i / 100, u = ocv(z, q), ul = u * c.RL / (c.RL + riVon(z, q));
          pOcv.push([q * z.cap, u]);
          if (ul >= z.ymin) pLast.push([q * z.cap, ul]);
          if (ul < z.ende && nutzbar === z.cap) nutzbar = q * z.cap;
        }
        c.nutzbar = nutzbar;
        c.dE.setze(c.lOcv, pOcv);
        c.dE.setze(c.lLast, c.p.last ? pLast : []);
        const ye = c.dE.yp(z.ende).toFixed(1);
        Object.entries({ x1: c.dE.xp(0), x2: c.dE.xp(z.cap), y1: ye, y2: ye }).forEach(([k, v]) => c.lEnde.setAttribute(k, v));
        c.dE.setzePunkt(c.pE, c.q * z.cap, c.uk);
        // Kennlinie U_Kl(I)
        const imax = z.u0 / (c.ri + 0.5) * 1.15;
        Object.assign(c.dU.o, { xmax: imax, ymin: 0, ymax: z.ymax });
        c.dU.achsen([0, 0.5, 1].map(f => [f * imax, zahl(f * imax, imax < 10 ? 1 : 0)]),
          [[0, '0'], [z.ymax / 2, zahl(z.ymax / 2, 1)], [z.ymax, zahl(z.ymax, 1)]]);
        c.dU.g.appendChild(c.lKl); c.dU.g.appendChild(c.pU);
        c.dU.setze(c.lKl, [[0, c.u0], [imax, Math.max(0, c.u0 - imax * c.ri)]]);
        c.dU.setzePunkt(c.pU, c.I, c.uk);
      },
      update(c, dt) {
        const v = c.p.last ? BT.vAusStrom(c.I, 0.05) : 0;
        for (const f of [c.fluss, c.eAnode, c.eKathode]) f.g.style.display = c.p.last ? '' : 'none';
        c.fluss.setV(v); c.fluss.step(dt);
        c.eAnode.setV(v * 0.5); c.eAnode.step(dt);
        c.eKathode.setV(v * 0.5); c.eKathode.step(dt);
        const vi = (c.z.anion ? -1 : 1) * v * 0.3;
        for (const io of c.ionen) {
          io.x += vi * dt;
          if (io.x > 240) io.x -= 110; if (io.x < 130) io.x += 110;
          io.el.setAttribute('cx', io.x.toFixed(1)); io.el.setAttribute('cy', io.y.toFixed(1));
        }
        const z = c.z, restQ = Math.max(0, c.nutzbar - c.q * z.cap);
        c.anzeige(BT.T('Leerlaufspannung U₀', 'Open-circuit voltage U₀'), BT.fmt(c.u0, 'V'));
        c.anzeige(BT.T('Klemmenspannung U_Kl', 'Terminal voltage U_T'), BT.fmt(c.uk, 'V'), c.uk < z.ende);
        c.anzeige(BT.T('Strom I', 'Current I'), BT.fmt(c.I, 'A'));
        c.anzeige(BT.T('Verlust am Innenwiderstand', 'Loss across internal resistance'), BT.fmt(c.I * c.ri, 'V') + ' / ' + BT.fmt(c.I * c.I * c.ri, 'W'));
        c.anzeige(BT.T('Leistung am Verbraucher', 'Power at the load'), BT.fmt(c.I * c.uk, 'W'));
        c.anzeige(BT.T('C-Rate I/Q', 'C-rate I/Q'), c.I > 0 ? zahl(c.I / (z.cap / 1000), 2) + ' C' : '–', c.I / (z.cap / 1000) > 2);
        c.anzeige(BT.T('Restladung bis Entladeschluss', 'Charge left until cut-off'), Math.round(restQ) + ' mAh, ' + BT.fmt(restQ / 1000 * z.nenn, 'Wh'));
        c.anzeige(BT.T('Restlaufzeit', 'Remaining run time'), c.I > 0 ? (c.uk < z.ende ? BT.T('leer', 'empty') : dauer(restQ / 1000 / c.I)) : '–', c.I > 0 && c.uk < z.ende);
      },
    }],
  });
})();
