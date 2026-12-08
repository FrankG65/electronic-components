/* Bauteil: Brennstoffzelle (PEM) */
(() => {
  // Kennlinie einer PEM-Zelle (Fläche 50 cm²): Aktivierungs-, ohmsche und Konzentrationsverluste
  const FL = 50;                        // aktive Fläche in cm²
  const E0 = 1.12, A = 0.05, J0 = 3e-4, JN = 0.002, R = 0.12, B = 0.08, JMAX_HW = 1.25;
  const I_JE_NL = 143.5;                // 1 Normliter H₂ pro Minute reicht für 143,5 A
  const jLimit = (gas) => Math.min(JMAX_HW, gas * I_JE_NL / FL);
  const spannung = (j, jL) => {
    const x = 1 - (j + JN) / jL;
    if (x <= 1e-6) return 0;
    return Math.max(0, E0 - A * Math.log((j + JN) / J0) - R * j + B * Math.log(x));
  };
  const zahl = (v, st = 2) => BT.T(v.toFixed(st).replace('.', ','), v.toFixed(st));

  /** Diagramm mit festen Achsen, Skalenwerten und frei setzbaren Kurven. */
  function diagramm(s, o) {
    const g = BT.el(s, 'g', { class: 'graph' });
    const { x, y, b, h } = o;
    BT.el(g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    const d = { g, o };
    d.xp = (v) => x + (BT.clamp(v, o.xmin, o.xmax) - o.xmin) / (o.xmax - o.xmin) * b;
    d.yp = (v) => y + h - (BT.clamp(v, o.ymin, o.ymax) - o.ymin) / (o.ymax - o.ymin) * h;
    for (const [v, t] of o.xt) {
      if (v > o.xmin && v < o.xmax) BT.el(g, 'line', { x1: d.xp(v), x2: d.xp(v), y1: y, y2: y + h, class: 'gitter' });
      BT.text(g, d.xp(v), y + h + 13, t, 'achse');
    }
    for (const [v, t] of o.yt) {
      if (v > o.ymin && v < o.ymax) BT.el(g, 'line', { x1: x, x2: x + b, y1: d.yp(v), y2: d.yp(v), class: 'gitter' });
      BT.text(g, x - 4, d.yp(v) + 4, t, 'achse', 'end');
    }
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

  const FARBE = { h2: '#22c55e', o2: '#ef4444', hp: '#f59e0b', h2o: '#06b6d4' };

  BT.register({
    id: 'brennstoffzelle', name: 'Brennstoffzelle',
    kurz: 'Erzeugt aus Wasserstoff und Sauerstoff direkt elektrischen Strom – ohne Verbrennung, nur Wasser und Wärme bleiben übrig.',
    suchwoerter: ['brennstoffzelle', 'wasserstoff', 'pem', 'pemfc', 'fuel cell', 'membran', 'stack', 'h2', 'sauerstoff', 'elektrolyse', 'sofc'],
    symbol(svg) {
      BT.draht(svg, [[12, 50], [44, 50]]); BT.draht(svg, [[116, 50], [148, 50]]);
      BT.el(svg, 'rect', { x: 44, y: 22, width: 72, height: 56, rx: 4, class: 'symbol' });
      BT.el(svg, 'line', { x1: 80, y1: 22, x2: 80, y2: 78, class: 'draht duenn' });
      BT.text(svg, 62, 56, 'H₂', 'klein-beschr');
      BT.text(svg, 98, 56, 'O₂', 'klein-beschr');
      BT.text(svg, 30, 38, '−', 'beschr');
      BT.text(svg, 130, 38, '+', 'beschr');
      BT.text(svg, 80, 94, 'PEM', 'klein-beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Eine Brennstoffzelle ist eine galvanische Zelle, deren „Brennstoff“ nicht eingebaut ist, sondern <b>ständig zugeführt</b> wird. Die verbreitetste Bauart für Fahrzeuge und Kleingeräte ist die <b>PEM-Brennstoffzelle</b> (<i>proton exchange membrane</i>, Polymerelektrolytmembran). Ihr Herz ist die <b>Membran-Elektroden-Einheit</b> (MEA), nur etwa einen halben Millimeter dick:</p>
        <ul>
          <li><b>Membran</b> – eine Kunststofffolie (z.&nbsp;B. Nafion), 10 bis 50 µm dick. Sie leitet <b>nur Protonen</b> (H⁺), keine Elektronen, und hält die beiden Gase voneinander getrennt. Damit sie leitet, muss sie feucht sein.</li>
          <li><b>Anode und Kathode</b> – dünne Katalysatorschichten aus Kohlenstoff mit feinst verteiltem <b>Platin</b> beidseits der Membran. Hier laufen die Reaktionen ab.</li>
          <li><b>Gasdiffusionslagen</b> – poröses Kohlefaserpapier, das die Gase gleichmäßig an den Katalysator bringt, Elektronen leitet und Wasser abführt.</li>
          <li><b>Bipolarplatten</b> – Graphit- oder Edelstahlplatten mit eingefrästen <b>Gaskanälen</b> (<i>flow field</i>). Sie verteilen Wasserstoff und Luft, leiten den Strom zur Nachbarzelle und führen Wärme ab.</li>
        </ul>
        <p>Eine einzelne Zelle liefert unter Last nur etwa <b>0,6 bis 0,8 V</b>. Für brauchbare Spannungen stapelt man deshalb viele Zellen zu einem <b>Stack</b>: Jede Bipolarplatte ist zugleich Kathode der einen und Anode der nächsten Zelle, die Zellen liegen also elektrisch in Reihe. Ein Fahrzeug-Stack hat 300 bis 400 Zellen und liefert 100 kW und mehr.</p>
        <table>
          <tr><th>Typ</th><th>Elektrolyt</th><th>Temperatur</th><th>Einsatz</th></tr>
          <tr><td>PEMFC</td><td>Polymermembran (leitet H⁺)</td><td>60 … 90 °C</td><td>Auto, Bus, Notstrom, Gabelstapler</td></tr>
          <tr><td>DMFC</td><td>Polymermembran, Brennstoff Methanol</td><td>60 … 120 °C</td><td>Camping, Messstationen</td></tr>
          <tr><td>AFC</td><td>Kalilauge (leitet OH⁻)</td><td>60 … 120 °C</td><td>Raumfahrt (Apollo)</td></tr>
          <tr><td>SOFC</td><td>Keramik (leitet O²⁻)</td><td>650 … 1000 °C</td><td>Kraftwerke, Heizgeräte mit Erdgas</td></tr>
        </table>`,
      funktion: `
        <p>Die Zelle führt die Knallgasreaktion 2 H₂ + O₂ → 2 H₂O aus – aber <b>getrennt in zwei Hälften</b>, sodass die Elektronen den Umweg über den äußeren Stromkreis nehmen müssen:</p>
        <ul>
          <li><b>Anode (−):</b> Wasserstoff strömt durch die Kanäle heran. Am Platin zerfällt jedes H₂-Molekül in zwei Protonen und zwei Elektronen: H₂ → 2 H⁺ + 2 e⁻.</li>
          <li><b>Membran:</b> Die <b>Protonen</b> wandern durch die feuchte Membran zur Kathode. Die <b>Elektronen</b> können das nicht – sie fließen über die Bipolarplatte durch den Verbraucher und leisten dort Arbeit.</li>
          <li><b>Kathode (+):</b> Sauerstoff aus der Luft nimmt die Elektronen auf und verbindet sich mit den Protonen zu Wasser: ½ O₂ + 2 H⁺ + 2 e⁻ → H₂O. Das Wasser wird mit der Abluft hinausgeblasen.</li>
        </ul>
        <p>Theoretisch liefert die Reaktion 1,23 V. Schon ohne Last misst man aber nur etwa 1,0 V, und unter Last sinkt die Spannung weiter. Die <b>Kennlinie U(I)</b> hat drei typische Bereiche:</p>
        <ul>
          <li><b>Aktivierungsverluste</b> bei kleinen Strömen: Die Reaktion an der Kathode braucht einen „Anschub“ – die Spannung fällt zunächst steil (logarithmisch) ab.</li>
          <li><b>Ohmsche Verluste</b> im mittleren Bereich: Widerstand der Membran und der Kontakte, die Kennlinie verläuft fast gerade.</li>
          <li><b>Konzentrationsverluste</b> bei großen Strömen: Die Gase kommen nicht schnell genug an den Katalysator, die Spannung bricht ein. Wird zu wenig Wasserstoff nachgeliefert, passiert das schon viel früher.</li>
        </ul>
        <p class="merke">Eine Brennstoffzelle ist kein Speicher, sondern ein Wandler: Sie liefert so lange Strom, wie Wasserstoff und Sauerstoff zugeführt werden. Unter Last sinkt ihre Spannung deutlich – deshalb arbeitet sie fast immer mit einem Spannungswandler und einem Puffer-Akku zusammen.</p>
        <p><b>Wirkungsgrad.</b> Der Heizwert von Wasserstoff entspricht einer Zellspannung von 1,48 V (oberer Heizwert) bzw. 1,25 V (unterer Heizwert). Bei 0,7 V wandelt die Zelle also knapp die Hälfte der chemischen Energie in Strom um, der Rest wird <b>Wärme</b>, die ein Kühlkreislauf abführt. Mit Hilfsaggregaten (Luftverdichter, Pumpen, Befeuchtung) erreichen Fahrzeugsysteme 40 bis 60 %. Nutzt man auch die Wärme, etwa in einer Brennstoffzellenheizung, sind insgesamt über 85 % möglich. Bei kleiner Last ist der Wirkungsgrad am höchsten – anders als beim Verbrennungsmotor.</p>`,
      formeln: `
        <span class="formel">Anode: H₂ → 2 H⁺ + 2 e⁻ &nbsp;&nbsp; Kathode: ½ O₂ + 2 H⁺ + 2 e⁻ → H₂O</span>
        <span class="formel">U ≈ E₀ − A · ln(j / j₀) − R · j − Konzentrationsverlust &nbsp;&nbsp; (j = I / Fläche)</span>
        <span class="formel">n<sub>H₂</sub> = I / (2 · F) &nbsp;&nbsp; (F = 96 485 C/mol; 1 A braucht 0,42 l H₂ pro Stunde)</span>
        <span class="formel">η<sub>Zelle</sub> ≈ U / 1,48 V · Brennstoffnutzung</span>
        <span class="formel">Stack: U<sub>Stack</sub> = n · U<sub>Zelle</sub>, &nbsp; P = U<sub>Stack</sub> · I</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typischer Wert (PEM)</th></tr>
          <tr><td>Theoretische Spannung</td><td>aus der Reaktionsenergie</td><td>1,23 V</td></tr>
          <tr><td>Leerlaufspannung</td><td>ohne Last</td><td>0,95 … 1,0 V</td></tr>
          <tr><td>Betriebsspannung</td><td>unter Nennlast</td><td>0,6 … 0,8 V je Zelle</td></tr>
          <tr><td>Stromdichte</td><td>Strom je Fläche</td><td>0,5 … 1,5 A/cm²</td></tr>
          <tr><td>Leistungsdichte Stack</td><td>Fahrzeug</td><td>3 … 5 kW/l</td></tr>
          <tr><td>Betriebstemperatur</td><td>Membran muss feucht bleiben</td><td>60 … 90 °C</td></tr>
          <tr><td>Wasserstoffverbrauch</td><td>Pkw auf 100 km</td><td>≈ 1 kg</td></tr>
          <tr><td>Lebensdauer</td><td>Pkw / Bus</td><td>5000 h / 25 000 h</td></tr>
        </table>
        <p class="klein">Richtwerte. Die Animation rechnet mit einer Zelle von 50 cm² aktiver Fläche.</p>`,
      anwendungen: `
        <ul>
          <li><b>Brennstoffzellenfahrzeuge</b>: Pkw, Busse, Lkw und Züge (z.&nbsp;B. Wasserstoffzüge im Regionalverkehr) – Tanken in Minuten, Reichweiten von 500 km und mehr.</li>
          <li><b>Notstromversorgung</b> für Mobilfunkmasten, Rechenzentren und Behörden: langlebig, leise, ohne Abgase.</li>
          <li><b>Hausenergie</b>: Brennstoffzellenheizungen erzeugen aus Erdgas oder Wasserstoff Strom und Wärme zugleich.</li>
          <li><b>Raumfahrt</b>: Apollo und das Space Shuttle bezogen Strom und Trinkwasser aus Brennstoffzellen.</li>
          <li><b>Netzunabhängige Geräte</b>: Methanol-Brennstoffzellen für Wohnmobile, Messstationen und Verkehrsschilder.</li>
          <li><b>Energiespeicher</b>: Überschüssiger Ökostrom erzeugt per Elektrolyse Wasserstoff, die Brennstoffzelle macht später wieder Strom daraus.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#schaltregler">Schaltregler</a> (DC/DC-Wandler):</b> Die Stackspannung schwankt stark mit der Last. Ein Wandler macht daraus eine feste Spannung für das Bordnetz oder den Motorumrichter.</li>
          <li><b>Mit <a href="#batterie">Akku</a> oder <a href="#superkondensator">Superkondensator</a>:</b> Die Brennstoffzelle reagiert träge auf Lastsprünge (Gaszufuhr). Ein Puffer liefert die Spitzen beim Beschleunigen und nimmt Bremsenergie auf; die Zelle läuft gleichmäßig im günstigen Bereich.</li>
          <li><b>Mit <a href="#diode">Diode</a>:</b> verhindert, dass bei abgeschalteter Gaszufuhr Strom rückwärts in den Stack fließt.</li>
          <li><b>Mit <a href="#mosfet">MOSFET</a>:</b> trennt den Stack beim Start und Abschalten von der Last und bildet die Schalter des Wandlers.</li>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> Die Steuerung überwacht jede einzelne Zellspannung. Fällt eine Zelle ab (Gasmangel, zu trockene Membran), wird die Last gesenkt, bevor sie umgepolt und beschädigt wird.</li>
          <li><b>Mit <a href="#ntc">NTC</a> bzw. Temperatursensoren:</b> regeln den Kühlkreislauf, damit die Membran weder austrocknet noch zu kalt bleibt.</li>
          <li><b>Verwandte:</b> <a href="#batterie">Batterie</a> (gleiches Prinzip, Reaktionsstoffe aber eingebaut), <a href="#solarzelle">Solarzelle</a> (ebenfalls eine Gleichstromquelle mit stark lastabhängiger Spannung).</li>
        </ul>`,
    },
    sims: [{
      titel: 'PEM-Brennstoffzelle: Protonen durch die Membran, Elektronen durch den Verbraucher',
      beschreibung: 'Wasserstoff (grün) strömt an der Anode entlang und zerfällt am Platin in Protonen (orange) und Elektronen (blau). Die Protonen wandern durch die Membran, die Elektronen fließen durch den Verbraucher. An der Kathode entsteht mit dem Sauerstoff (rot) Wasser (türkis). Erhöhe den Laststrom und beobachte, wie die Spannung entlang der Kennlinie sinkt – und wie sie bei zu wenig Wasserstoff zusammenbricht.',
      viewBox: '0 0 800 500',
      regler: [
        { id: 'gas', label: 'Wasserstoff-Zufuhr', min: 0.05, max: 0.6, schritt: 0.01, wert: 0.4, format: v => BT.T(v.toFixed(2).replace('.', ',') + ' l/min', v.toFixed(2) + ' l/min') },
        { id: 'I', label: 'Laststrom', min: 0, max: 60, schritt: 0.5, wert: 15, einheit: 'A' },
        { id: 'n', label: 'Zellen im Stack', min: 1, max: 100, schritt: 1, wert: 1, format: v => String(Math.round(v)) },
      ],
      setup(c) {
        const s = c.svg;
        // ---- Zelle im Schnitt ----
        BT.el(s, 'rect', { x: 60, y: 120, width: 25, height: 210, class: 'metall' });
        BT.el(s, 'rect', { x: 85, y: 120, width: 55, height: 210, style: 'fill:rgba(34,197,94,.12);stroke:var(--rand)' });
        BT.el(s, 'rect', { x: 140, y: 120, width: 45, height: 210, style: 'fill:#57534e' });
        BT.el(s, 'rect', { x: 185, y: 120, width: 50, height: 210, class: 'oxid' });
        BT.el(s, 'rect', { x: 235, y: 120, width: 45, height: 210, style: 'fill:#57534e' });
        BT.el(s, 'rect', { x: 280, y: 120, width: 55, height: 210, style: 'fill:rgba(59,130,246,.12);stroke:var(--rand)' });
        BT.el(s, 'rect', { x: 335, y: 120, width: 25, height: 210, class: 'metall' });
        for (let y = 126; y < 330; y += 9) {      // Platinkörner im Katalysator
          BT.el(s, 'circle', { cx: 181, cy: y, r: 1.8, class: 'deko', style: 'fill:#e5e7eb' });
          BT.el(s, 'circle', { cx: 239, cy: y + 4, r: 1.8, class: 'deko', style: 'fill:#e5e7eb' });
        }
        // Gasströme
        const pfeilLinie = (x, y1, y2) => {
          BT.el(s, 'line', { x1: x, y1, x2: x, y2: y2 - 4, class: 'deko', style: 'stroke:var(--gedimmt);stroke-width:2' });
          BT.pfeil(s, x, y2, 0, 1, 9, 4).style.fill = 'var(--gedimmt)';
        };
        pfeilLinie(112, 94, 118); pfeilLinie(308, 94, 118);
        pfeilLinie(112, 334, 362); pfeilLinie(308, 334, 362);
        BT.text(s, 122, 112, 'H₂', 'beschr', 'start');
        BT.text(s, 300, 112, BT.T('Luft (O₂)', 'air (O₂)'), 'beschr', 'end');
        BT.text(s, 122, 356, BT.T('Rest-H₂', 'excess H₂'), 'klein-beschr', 'start');
        BT.text(s, 318, 356, BT.T('H₂O, Luft', 'H₂O, air'), 'klein-beschr', 'start');
        BT.text(s, 162, 384, BT.T('Anode (−)', 'Anode (−)'), 'klein-beschr');
        BT.text(s, 258, 384, BT.T('Kathode (+)', 'Cathode (+)'), 'klein-beschr');
        BT.text(s, 210, 402, BT.T('Membran (PEM)', 'Membrane (PEM)'), 'klein-beschr');
        // Teilchen
        c.tg = BT.el(s, 'g', { class: 'deko' });
        const molekuel = (farbe, zwei) => {
          const g = BT.el(c.tg, 'g');
          BT.el(g, 'circle', { cx: zwei ? -3.5 : 0, cy: 0, r: 4.5, style: `fill:${farbe};stroke:var(--karte);stroke-width:1` });
          if (zwei) BT.el(g, 'circle', { cx: 3.5, cy: 0, r: 4.5, style: `fill:${farbe};stroke:var(--karte);stroke-width:1` });
          return g;
        };
        c.h2 = []; c.o2 = []; c.hp = []; c.w = [];
        for (let i = 0; i < 12; i++) c.h2.push({ x: 95 + Math.random() * 36, y: 122 + i * 17, z: 0, el: molekuel(FARBE.h2, true) });
        for (let i = 0; i < 9; i++) c.o2.push({ x: 290 + Math.random() * 36, y: 126 + i * 23, z: 0, el: molekuel(FARBE.o2, true) });
        for (let i = 0; i < 10; i++) c.hp.push({ x: 188 + Math.random() * 44, y: 130 + i * 19, el: molekuel(FARBE.hp, false) });
        for (let i = 0; i < 8; i++) c.w.push({ x: 284 + Math.random() * 30, y: 130 + i * 25, el: molekuel(FARBE.h2o, false) });
        BT.hilfe(BT.treffer(s, 85, 120, 55, 210), BT.T('Wasserstoffkanal', 'Hydrogen channel'),
          () => BT.T(`In der Bipolarplatte eingefräster Kanal. Zufuhr ${zahl(c.p.gas)} l/min Wasserstoff, davon werden gerade ${Math.round(c.nutzung * 100)} % umgesetzt; der Rest strömt hinaus oder wird im Kreis zurückgeführt.`,
            `Channel milled into the bipolar plate. Supply ${c.p.gas.toFixed(2)} l/min hydrogen, of which ${Math.round(c.nutzung * 100)} % is currently converted; the rest flows out or is recirculated.`));
        BT.hilfe(BT.treffer(s, 140, 120, 45, 210), BT.T('Anode mit Platinkatalysator', 'Anode with platinum catalyst'),
          BT.T('Hier zerfällt jedes H₂-Molekül in zwei Protonen und zwei Elektronen: H₂ → 2 H⁺ + 2 e⁻. Die hellen Punkte stehen für fein verteiltes Platin.',
            'Here each H₂ molecule splits into two protons and two electrons: H₂ → 2 H⁺ + 2 e⁻. The light dots stand for finely dispersed platinum.'));
        BT.hilfe(BT.treffer(s, 185, 120, 50, 210), BT.T('Protonenleitende Membran', 'Proton-conducting membrane'),
          () => BT.T(`Leitet nur Protonen (orange), keine Elektronen und kein Gas. Gerade wandern ${zahl(c.I * 6.242, 1)}·10¹⁸ Protonen pro Sekunde hindurch.`,
            `Conducts only protons (orange) – no electrons and no gas. Currently ${(c.I * 6.242).toFixed(1)}·10¹⁸ protons per second pass through.`));
        BT.hilfe(BT.treffer(s, 235, 120, 45, 210), BT.T('Kathode mit Platinkatalysator', 'Cathode with platinum catalyst'),
          BT.T('Sauerstoff nimmt die Elektronen aus dem Stromkreis auf und verbindet sich mit den Protonen zu Wasser: ½ O₂ + 2 H⁺ + 2 e⁻ → H₂O.',
            'Oxygen takes up the electrons from the circuit and combines with the protons to form water: ½ O₂ + 2 H⁺ + 2 e⁻ → H₂O.'));
        BT.hilfe(BT.treffer(s, 280, 120, 55, 210), BT.T('Luftkanal', 'Air channel'),
          () => BT.T(`Ein Gebläse drückt Luft hindurch. Sie bringt den Sauerstoff und bläst das entstehende Wasser hinaus – gerade ${zahl(c.I * 0.336, 1)} g pro Stunde.`,
            `A blower pushes air through it. It brings the oxygen and blows out the water produced – currently ${(c.I * 0.336).toFixed(1)} g per hour.`));
        BT.hilfe(BT.treffer(s, 56, 120, 29, 210), BT.T('Bipolarplatte (Minuspol)', 'Bipolar plate (negative terminal)'),
          BT.T('Graphit- oder Edelstahlplatte: verteilt das Gas, sammelt die Elektronen und leitet sie zum Verbraucher. Im Stack ist sie zugleich Pluspol der Nachbarzelle.',
            'Graphite or stainless-steel plate: distributes the gas, collects the electrons and conducts them to the load. In a stack it is also the positive terminal of the neighbouring cell.'));
        BT.hilfe(BT.treffer(s, 335, 120, 29, 210), BT.T('Bipolarplatte (Pluspol)', 'Bipolar plate (positive terminal)'),
          BT.T('Führt die Elektronen aus dem äußeren Stromkreis an die Kathode zurück.', 'Brings the electrons from the external circuit back to the cathode.'));
        // ---- äußerer Stromkreis ----
        BT.draht(s, [[72, 120], [72, 60], [170, 60]]);
        BT.zweipol(s, 'R', 170, 60, 250, 60, { halb: 26, hilfe: [BT.T('Verbraucher', 'Load'), ''],
          hilfeText: () => BT.T(`Elektronische Last mit ${BT.fmt(c.I, 'A')}. Sie bekommt ${BT.fmt(c.U * c.I, 'W')} je Zelle, im Stack mit ${c.n} ${c.n === 1 ? 'Zelle' : 'Zellen'} ${BT.fmt(c.U * c.I * c.n, 'W')}.`,
            `Electronic load drawing ${BT.fmt(c.I, 'A')}. It receives ${BT.fmt(c.U * c.I, 'W')} per cell, in the stack of ${c.n} ${c.n === 1 ? 'cell' : 'cells'} ${BT.fmt(c.U * c.I * c.n, 'W')}.`) });
        BT.draht(s, [[250, 60], [348, 60], [348, 120]]);
        BT.text(s, 210, 36, BT.T('Verbraucher', 'Load'), 'klein-beschr');
        c.uText = BT.text(s, 210, 84, '', 'beschr');
        BT.text(s, 56, 108, '−', 'gross-beschr', 'end');
        BT.text(s, 364, 108, '+', 'gross-beschr', 'start');
        c.fluss = new BT.Fluss(s, 'M 72 320 L 72 60 L 348 60 L 348 320', 18);
        // Legende
        const leg = [[FARBE.h2, true, 'H₂'], [FARBE.o2, true, 'O₂'], [FARBE.hp, false, 'H⁺'], [FARBE.h2o, false, 'H₂O']];
        leg.forEach(([f, zwei, t], i) => {
          const x = 70 + i * 72;
          const g = BT.el(s, 'g', { class: 'deko', transform: `translate(${x},440)` });
          BT.el(g, 'circle', { cx: zwei ? -3.5 : 0, cy: 0, r: 4.5, style: `fill:${f}` });
          if (zwei) BT.el(g, 'circle', { cx: 3.5, cy: 0, r: 4.5, style: `fill:${f}` });
          BT.text(s, x + 12, 445, t, 'klein-beschr', 'start');
        });
        BT.el(s, 'circle', { cx: 358, cy: 440, r: 3.6, class: 'e' });
        BT.text(s, 368, 445, BT.T('e⁻ (Elektron)', 'e⁻ (electron)'), 'klein-beschr', 'start');
        c.warnText = BT.text(s, 210, 478, '', 'beschr');
        // ---- Diagramme ----
        c.dU = diagramm(s, { x: 490, y: 70, b: 280, h: 170, xmin: 0, xmax: 65, ymin: 0, ymax: 1.3,
          xt: [[0, '0'], [20, '20'], [40, '40'], [60, '60']], yt: [[0, '0'], [0.4, BT.T('0,4', '0.4')], [0.8, BT.T('0,8', '0.8')], [1.2, BT.T('1,2', '1.2')]],
          titel: BT.T('Kennlinie einer Zelle', 'Characteristic of one cell'), xname: 'I in A', yname: 'U in V', hilfeTitel: BT.T('Kennlinie U(I)', 'Characteristic U(I)'),
          hilfe: () => BT.T(`Erst steiler Abfall (Aktivierung), dann fast gerade (ohmsche Verluste), am Ende Einbruch (Gasmangel). Die gestrichelte Linie ist die Grenze durch die Wasserstoff-Zufuhr: ${BT.fmt(c.iGrenz, 'A')}. Oben gestrichelt: 1,23 V theoretisch.`,
            `First a steep drop (activation), then almost straight (ohmic losses), finally a collapse (gas starvation). The dashed line is the limit set by the hydrogen supply: ${BT.fmt(c.iGrenz, 'A')}. Dashed at the top: 1.23 V in theory.`) });
        const y123 = c.dU.yp(1.23);
        BT.text(c.dU.g, 494, y123 + 14, BT.T('1,23 V (theoretisch)', '1.23 V (theoretical)'), 'achse', 'start');
        BT.el(c.dU.g, 'line', { x1: 490, x2: 770, y1: y123, y2: y123, style: 'stroke:var(--gedimmt);stroke-width:1.2;stroke-dasharray:3 3' });
        c.grenz = BT.el(c.dU.g, 'line', { y1: 70, y2: 240, style: 'stroke:var(--loch);stroke-width:1.5;stroke-dasharray:6 4' });
        c.lU = c.dU.linie('kurve1');
        c.pU = c.dU.punkt();
        c.dP = diagramm(s, { x: 490, y: 320, b: 280, h: 120, xmin: 0, xmax: 65, ymin: 0, ymax: 30,
          xt: [[0, '0'], [20, '20'], [40, '40'], [60, '60']], yt: [[0, '0'], [10, '10'], [20, '20'], [30, '30']],
          titel: BT.T('Leistung einer Zelle', 'Power of one cell'), xname: 'I in A', yname: 'P in W', hilfeTitel: BT.T('Leistung über dem Strom', 'Power versus current'),
          hilfe: BT.T('P = U · I. Die Leistung hat ein Maximum – darüber hinaus sinkt die Spannung schneller, als der Strom steigt. Praktisch fährt man unterhalb des Maximums, weil dort der Wirkungsgrad besser ist.',
            'P = U · I. The power has a maximum – beyond it the voltage falls faster than the current rises. In practice the cell runs below the maximum because the efficiency is better there.') });
        c.lP = c.dP.linie('kurve2');
        c.pP = c.dP.punkt();
      },
      aenderung(c) {
        const jL = jLimit(c.p.gas);
        c.iGrenz = (jL - JN) * FL;
        c.mangel = c.p.I >= 0.98 * c.iGrenz;
        c.I = Math.min(c.p.I, 0.98 * c.iGrenz);
        c.U = spannung(c.I / FL, jL);
        c.n = Math.round(c.p.n);
        c.igas = c.p.gas * I_JE_NL;
        c.nutzung = c.I / c.igas;
        const pu = [], pp = [];
        for (let k = 0; k <= 160; k++) {
          const i = Math.min(65, c.iGrenz * 0.995) * k / 160, u = spannung(i / FL, jL);
          pu.push([i, u]); pp.push([i, u * i]);
        }
        c.dU.setze(c.lU, pu); c.dP.setze(c.lP, pp);
        c.dU.setzePunkt(c.pU, c.I, c.U); c.dP.setzePunkt(c.pP, c.I, c.U * c.I);
        const xg = c.dU.xp(Math.min(c.iGrenz, 65)).toFixed(1);
        c.grenz.setAttribute('x1', xg); c.grenz.setAttribute('x2', xg);
        c.grenz.style.display = c.iGrenz < 64 ? '' : 'none';
        BT.setText(c.uText, 'U = ' + BT.fmt(c.U, 'V'));
        BT.setText(c.warnText, c.mangel ? BT.T('Zu wenig Wasserstoff – die Spannung bricht ein!', 'Not enough hydrogen – the voltage collapses!') : '');
      },
      update(c, dt) {
        const vStrom = c.I > 0.01 ? BT.vAusStrom(c.I, 0.5) : 0;
        c.fluss.setV(vStrom); c.fluss.step(dt);
        c.fluss.g.style.display = c.I > 0.01 ? '' : 'none';
        const vGas = 25 + 70 * c.p.gas;                       // Strömung im Kanal (px/s)
        const rate = c.nutzung * vGas / 210 * 1.5;            // Anteil, der unterwegs zur Anode abbiegt
        const setz = (t) => t.el.setAttribute('transform', `translate(${t.x.toFixed(1)},${t.y.toFixed(1)})`);
        for (const t of c.h2) {
          if (t.z === 0) { t.y += vGas * dt; if (Math.random() < rate * dt) t.z = 1; }
          else { t.x += 45 * dt; t.y += vGas * 0.3 * dt; }
          if (t.y > 326 || t.x > 136) { t.x = 92 + Math.random() * 36; t.y = 124; t.z = 0; }
          setz(t);
        }
        const rateO = c.nutzung * 0.5 * vGas / 210 * 1.5;
        for (const t of c.o2) {
          if (t.z === 0) { t.y += vGas * dt; if (Math.random() < rateO * dt) t.z = 1; }
          else { t.x -= 45 * dt; t.y += vGas * 0.3 * dt; }
          if (t.y > 326 || t.x < 284) { t.x = 292 + Math.random() * 36; t.y = 124; t.z = 0; }
          setz(t);
        }
        const vp = vStrom * 0.4;
        for (const t of c.hp) {
          t.x += vp * dt; if (t.x > 232) { t.x -= 44; t.y = 128 + Math.random() * 196; }
          t.el.style.display = c.I > 0.01 ? '' : 'none';
          setz(t);
        }
        for (const t of c.w) {
          if (t.x < 300) t.x += vp * dt; else t.y += (vp + vGas) * 0.6 * dt;
          if (t.y > 326) { t.x = 284; t.y = 130 + Math.random() * 180; }
          t.el.style.display = c.I > 0.01 ? '' : 'none';
          setz(t);
        }
        const nlMin = c.I * 0.006969;
        c.anzeige(BT.T('Zellspannung', 'Cell voltage'), BT.fmt(c.U, 'V'), c.mangel);
        c.anzeige(BT.T('Strom', 'Current'), (c.mangel ? BT.T(BT.fmt(c.I, 'A') + ' (begrenzt)', BT.fmt(c.I, 'A') + ' (limited)') : BT.fmt(c.I, 'A')), c.mangel);
        c.anzeige(BT.T('Stromdichte', 'Current density'), zahl(c.I / FL, 2) + ' A/cm²');
        c.anzeige(BT.T('Leistung je Zelle', 'Power per cell'), BT.fmt(c.U * c.I, 'W'));
        c.anzeige(BT.T('Stack (Zellen in Reihe)', 'Stack (cells in series)'), BT.T(`${c.n} × ${BT.fmt(c.U, 'V')} = ${BT.fmt(c.U * c.n, 'V')}, ${BT.fmt(c.U * c.I * c.n, 'W')}`, `${c.n} × ${BT.fmt(c.U, 'V')} = ${BT.fmt(c.U * c.n, 'V')}, ${BT.fmt(c.U * c.I * c.n, 'W')}`));
        c.anzeige(BT.T('Wasserstoffverbrauch je Zelle', 'Hydrogen use per cell'), BT.T(zahl(nlMin, 3) + ' l/min', nlMin.toFixed(3) + ' l/min') + ' (' + Math.round(c.nutzung * 100) + ' %)', c.nutzung > 0.95);
        c.anzeige(BT.T('Wirkungsgrad η (U/1,48 V)', 'Efficiency η (U/1.48 V)'), Math.round(c.U / 1.48 * 100) + ' %');
        c.anzeige(BT.T('Wärme je Zelle', 'Heat per cell'), BT.fmt((1.48 - c.U) * c.I, 'W'));
        c.anzeige(BT.T('Wasser je Zelle', 'Water per cell'), BT.T(zahl(c.I * 0.336, 1) + ' g/h', (c.I * 0.336).toFixed(1) + ' g/h'));
      },
    }],
  });
})();
