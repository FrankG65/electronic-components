/* Schaltung: Wheatstone-Brücke */
(() => {
  const R_VERGL = 1000;              // Vergleichswiderstände R_2 und R_4 im Abgleich-Versuch
  const R25 = 10000, B_NTC = 3950;   // NTC 10 kΩ bei 25 °C, B-Wert 3950 K
  const R_DMS = 350, K_DMS = 2.0;    // DMS 350 Ω, k-Faktor 2

  // Ecken der Brücke (Raute): links und rechts die Speisung, oben und unten die Brückendiagonale
  const PL = [190, 250], PT = [320, 120], PR = [450, 250], PU = [320, 380];
  // Arme: R_1 links oben, R_2 rechts oben, R_3 links unten, R_4 rechts unten
  const ARME = {
    R1: { a: PL, b: PT, tx: 226, ty: 150, anker: 'end' },
    R2: { a: PT, b: PR, tx: 414, ty: 150, anker: 'start' },
    R3: { a: PL, b: PU, tx: 226, ty: 348, anker: 'end' },
    R4: { a: PU, b: PR, tx: 414, ty: 348, anker: 'start' },
  };

  const ntcR = (T) => R25 * Math.exp(B_NTC * (1 / (T + 273.15) - 1 / 298.15));
  const vz = (v) => (v > 0 ? '+' : '') + BT.fmt(v, 'V');
  /** Zahl ohne Einheit mit n Nachkommastellen, deutsches Komma, echtes Minus. */
  const skala = (v) => (v > 0 ? '+' : '') + BT.fmt(v, '').trim();
  const zahl = (v, n) => { const t = v.toFixed(n).replace(/^-/, '−'); return BT.sprache === 'en' ? t : t.replace('.', ','); };

  /** Brückenspannung: U_d = U_B · (R_2 / (R_1 + R_2) − R_4 / (R_3 + R_4)), oben minus unten. */
  const brueckeUd = (ub, r) => ub * (r.R2 / (r.R1 + r.R2) - r.R4 / (r.R3 + r.R4));

  /** Widerstände der vier Arme für einen Zustand (x: Poti-Wert, Temperatur oder Dehnung). */
  function arme(p, x) {
    if (p.sensor === 'poti') return { R1: p.rx, R2: R_VERGL, R3: x, R4: R_VERGL };
    if (p.sensor === 'ntc') return { R1: R25, R2: R25, R3: R25, R4: ntcR(x) };
    return dmsArme(p.bruecke, x);
  }
  function dmsArme(art, eps) {
    const d = K_DMS * eps * 1e-6;          // ΔR/R = k · ε
    return {
      R1: R_DMS * (art === 'viertel' ? 1 : 1 - d),
      R2: R_DMS * (1 + d),
      R3: R_DMS * (art === 'voll' ? 1 + d : 1),
      R4: R_DMS * (art === 'voll' ? 1 - d : 1),
    };
  }
  /** Welche Arme sind Sensoren (bzw. das Poti)? */
  function rolle(p, name) {
    if (p.sensor === 'poti') return { R1: 'rx', R2: 'fest', R3: 'poti', R4: 'fest' }[name];
    if (p.sensor === 'ntc') return name === 'R4' ? 'ntc' : 'fest';
    const aktiv = { viertel: ['R2'], halb: ['R1', 'R2'], voll: ['R1', 'R2', 'R3', 'R4'] }[p.bruecke];
    return aktiv.includes(name) ? 'dms' : 'fest';
  }

  /* ---------- Zusätze zum Widerstandssymbol (im Koordinatensystem des Symbols, verrutschen nicht) ---------- */
  const winkelVon = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  /** Einstellbarer Widerstand nach DIN EN 60617-4: schräger Pfeil durch das Rechteck. */
  function zusatzEinstellbar(z, h) {
    const x0 = -h * 0.8, y0 = 15, x1 = h * 0.8 + 2, y1 = -16;
    const l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l;
    BT.el(z.sym, 'line', { x1: x0, y1: y0, x2: x1 - ux * 8, y2: y1 - uy * 8, class: 'draht duenn' });
    BT.pfeil(z.sym, x1, y1, ux, uy, 9, 4);
  }
  /** Heißleiter (NTC): schräger Strich mit waagerechtem Ansatz (nichtlinear) und Kennzeichen „−ϑ“. */
  function zusatzNtc(z, h, w, seite) {
    BT.el(z.sym, 'line', { x1: -h - 8, y1: 14, x2: -h + 4, y2: 14, class: 'draht duenn' });
    BT.el(z.sym, 'line', { x1: -h + 4, y1: 14, x2: h - 4, y2: -14, class: 'draht duenn' });
    const tx = h + 6, ty = seite * 18;
    BT.el(z.sym, 'text', { x: tx, y: ty, class: 'klein-beschr', 'text-anchor': 'middle', transform: `rotate(${-w} ${tx} ${ty})` }, '−ϑ');
  }
  /** Dehnungsmessstreifen: Widerstand mit schrägem Strich (veränderlich durch Dehnung). */
  function zusatzDms(z, h) {
    BT.el(z.sym, 'line', { x1: -h + 4, y1: 13, x2: h - 4, y2: -13, class: 'draht duenn' });
  }

  /* ---------- Lokales Diagramm mit Skalenwerten und mehreren Kurven ----------
   * BT.Kennlinie zeichnet nur eine Kurve und keine Zahlen an den Achsen. Für den Vergleich von
   * Viertel-, Halb- und Vollbrücke braucht es drei Kurven in einem Rahmen und ablesbare Werte. */
  function diagramm(s, o) {
    const d = Object.assign({ kurven: [{ klasse: 'kurve1' }], xticks: [], yticks: [] }, o);
    const { x, y, b, h } = d;
    d.g = BT.el(s, 'g', { class: 'graph' });
    BT.el(d.g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    d.xp = (v) => x + (BT.clamp(v, d.xmin, d.xmax) - d.xmin) / (d.xmax - d.xmin) * b;
    d.yp = (v) => y + h - (BT.clamp(v, d.ymin, d.ymax) - d.ymin) / (d.ymax - d.ymin) * h;
    for (const [v, t] of d.yticks) {
      BT.el(d.g, 'line', { x1: x, x2: x + b, y1: d.yp(v), y2: d.yp(v), class: v === 0 ? 'nulllinie' : 'gitter' });
      BT.text(d.g, x - 4, d.yp(v) + 4, t, 'achse', 'end');
    }
    for (const [v, t] of d.xticks) {
      BT.el(d.g, 'line', { x1: d.xp(v), x2: d.xp(v), y1: y, y2: y + h, class: v === 0 ? 'nulllinie' : 'gitter' });
      BT.text(d.g, d.xp(v), y + h + 14, t, 'achse');
    }
    if (d.titel) BT.text(d.g, x - 40, y - 26, d.titel, 'graph-titel', 'start');
    if (d.yname) BT.text(d.g, x - 40, y - 9, d.yname, 'achse', 'start');
    if (d.xname) BT.text(d.g, x + b, y + h + 30, d.xname, 'achse', 'end');
    d.linien = d.kurven.map(k => BT.el(d.g, 'polyline', { class: 'kurve ' + k.klasse, fill: 'none' }));
    let lx = x - 40;
    for (const k of d.kurven) {
      if (!k.name) continue;
      BT.text(d.g, lx, y + h + 48, k.name, 'legende ' + k.klasse, 'start');
      lx += String(BT.tr(k.name)).length * 8 + 16;
    }
    d.punkt = BT.el(d.g, 'circle', { r: 5.5, class: 'arbeitspunkt' });
    d.kurve = (i, fn, n = 160) => {
      const p = [];
      for (let k = 0; k <= n; k++) {
        const xv = d.xmin + (d.xmax - d.xmin) * k / n;
        p.push(d.xp(xv).toFixed(1) + ',' + d.yp(fn(xv)).toFixed(1));
      }
      d.linien[i].setAttribute('points', p.join(' '));
    };
    d.setPunkt = (xv, yv) => {   // ganz im Rahmen, auch am Anschlag eines Reglers
      d.punkt.setAttribute('cx', BT.clamp(d.xp(xv), x + 6, x + b - 6).toFixed(1));
      d.punkt.setAttribute('cy', BT.clamp(d.yp(yv), y + 6, y + h - 6).toFixed(1));
    };
    BT.hilfe(BT.treffer(d.g, x, y, b, h), d.hilfeTitel, d.hilfe);
    return d;
  }

  BT.register({
    id: 'wheatstone', name: 'Wheatstone-Brücke',
    kurz: 'Zwei Spannungsteiler nebeneinander, dazwischen ein Messgerät: So misst man Widerstände sehr genau und macht winzige Änderungen von Sensoren sichtbar.',
    suchwoerter: ['wheatstone', 'brücke', 'messbrücke', 'brückenschaltung', 'abgleich', 'nullabgleich', 'brückenspannung', 'viertelbrücke', 'halbbrücke', 'vollbrücke', 'dms', 'ntc', 'wägezelle', 'bridge', 'hx711', 'instrumentenverstärker'],
    symbol(svg) {
      const L = [34, 50], T = [80, 14], R = [126, 50], U = [80, 86];
      for (const [a, b] of [[L, T], [T, R], [L, U], [U, R]]) BT.zweipol(svg, 'R', a[0], a[1], b[0], b[1], { halb: 11, hilfe: false });
      const m = BT.messgeraetSym(svg, 80, 50, 11, 'V');
      BT.draht(svg, [T, m.oben]); BT.draht(svg, [m.unten, U]);
      BT.draht(svg, [[12, 50], L]); BT.draht(svg, [R, [148, 50]]);
      for (const p of [L, T, R, U]) BT.knoten(svg, p[0], p[1]);
      BT.el(svg, 'circle', { cx: 9, cy: 50, r: 3, class: 'symbol' });
      BT.el(svg, 'circle', { cx: 151, cy: 50, r: 3, class: 'symbol' });
    },
    abschnitte: {
      aufbau: `
        <p>Die Wheatstone-Brücke besteht aus <b>vier Widerständen</b>, die zu zwei <b>Spannungsteilern</b> zusammengeschaltet sind. Beide Teiler hängen parallel an derselben <b>Speisespannung</b> U<sub>B</sub>. Zwischen ihren beiden Mittelpunkten – der <b>Brückendiagonale</b> – liegt ein Messgerät. Gezeichnet wird sie meist als Raute: links und rechts die Speisung, oben und unten die Messpunkte. Die Bauteile im Einzelnen:</p>
        <ul>
          <li><b>R<sub>1</sub> und R<sub>2</sub></b> bilden den oberen, <b>R<sub>3</sub> und R<sub>4</sub></b> den unteren Spannungsteiler. Für Messbrücken nimmt man eng tolerierte <a href="#widerstand">Metallfilmwiderstände</a> (0,1 %, kleiner Temperaturkoeffizient).</li>
          <li>Einer der Widerstände ist <b>einstellbar</b> – ein <a href="#potentiometer">Potentiometer</a> oder <a href="#trimmer">Trimmer</a> zum Abgleichen – oder ein <b>Sensor</b>, dessen Widerstand sich mit einer Messgröße ändert: ein <a href="#dms">Dehnungsmessstreifen</a> (Kraft, Gewicht, Druck), ein <a href="#ntc">NTC</a> (Temperatur), ein <a href="#ldr">Fotowiderstand</a> (Licht).</li>
          <li>Das <b>Messgerät</b> in der Diagonale war früher ein empfindliches Galvanometer mit Nullpunkt in der Mitte. Heute misst ein <b>Instrumentenverstärker</b> (ein spezieller <a href="#opv">Operationsverstärker</a> mit drei OPVs) oder ein Brücken-<a href="#adwandler">A/D-Wandler</a> wie der HX711 die Differenzspannung.</li>
          <li>Die <b>Speisung</b> liefert eine <a href="#batterie">Batterie</a> oder besser ein <a href="#spannungsregler">Spannungsregler</a> – die Brückenspannung ist ihr proportional.</li>
        </ul>
        <p>Der Name geht auf Charles Wheatstone zurück, der die Schaltung 1843 bekannt machte; erdacht hatte sie Samuel Hunter Christie schon 1833.</p>`,
      funktion: `
        <p>Jeder der beiden Spannungsteiler teilt U<sub>B</sub> im Verhältnis seiner Widerstände. Das Messgerät sieht nur die <b>Differenz</b> der beiden Mittelpunktspannungen. Sind beide Teiler gleich geteilt, liegen die Mittelpunkte auf demselben Potenzial: Die Brückenspannung U<sub>d</sub> ist null, durch das Messgerät fließt kein Strom. Die Brücke ist <b>abgeglichen</b>.</p>
        <p class="merke">Abgleichbedingung: <b>R<sub>1</sub> / R<sub>2</sub> = R<sub>3</sub> / R<sub>4</sub></b>. Sie enthält weder die Speisespannung noch das Messgerät. Ein Nullabgleich ist deshalb genauer als jede Direktmessung – das Messgerät muss nur „null“ erkennen, nicht einen Wert genau anzeigen.</p>
        <p>Daraus ergeben sich zwei Betriebsarten:</p>
        <ul>
          <li><b>Abgleichverfahren</b> (Nullabgleich): Ein unbekannter Widerstand R<sub>x</sub> sitzt in einem Arm, ein geeichtes Poti in einem anderen. Man dreht, bis U<sub>d</sub> = 0 ist, und berechnet R<sub>x</sub> aus den drei bekannten Widerständen. So arbeiteten früher Messbrücken im Labor; im Versuch oben ist R<sub>2</sub> = R<sub>4</sub>, dann gilt beim Abgleich einfach R<sub>x</sub> = R<sub>P</sub>.</li>
          <li><b>Ausschlagverfahren</b>: Die Brücke wird im Ruhezustand abgeglichen (alle Arme gleich), dann ändert der Sensor seinen Widerstand um ΔR. U<sub>d</sub> ist ein Maß für die Messgröße. Der große Vorteil: Der Ruhewert ist schon abgezogen, der Verstärker sieht nur die Änderung – bei einem DMS oft nur wenige Millivolt auf 5 V.</li>
        </ul>
        <p>Beim <b>DMS</b> unterscheidet man nach der Zahl der aktiven Arme. In der <b>Viertelbrücke</b> ist nur ein DMS aktiv; sie ist am einfachsten, aber leicht nichtlinear und reagiert auf jede Temperaturänderung des DMS. In der <b>Halbbrücke</b> sitzen zwei DMS mit entgegengesetzter Dehnung (einer gedehnt, einer gestaucht) im selben Teiler: doppeltes Signal, und eine gleichmäßige Erwärmung beider hebt sich auf. Die <b>Vollbrücke</b> mit vier aktiven DMS liefert das vierfache Signal, ist linear und temperaturkompensiert – so sind alle Wägezellen gebaut.</p>
        <p>Beim <b>NTC</b> ist die Brücke bei 25 °C abgeglichen; darüber wird U<sub>d</sub> positiv, darunter negativ. Weil der NTC-Widerstand exponentiell von der Temperatur abhängt, ist die Kennlinie gekrümmt und muss im Mikrocontroller umgerechnet werden.</p>`,
      formeln: `
        <span class="formel">U<sub>d</sub> = U<sub>B</sub> · ( R<sub>2</sub> / (R<sub>1</sub> + R<sub>2</sub>) − R<sub>4</sub> / (R<sub>3</sub> + R<sub>4</sub>) )</span>
        <span class="formel">Abgleich (U<sub>d</sub> = 0): R<sub>1</sub> / R<sub>2</sub> = R<sub>3</sub> / R<sub>4</sub> &nbsp;⇒&nbsp; R<sub>x</sub> = R<sub>1</sub> = R<sub>2</sub> · R<sub>3</sub> / R<sub>4</sub></span>
        <span class="formel">Viertelbrücke: U<sub>d</sub> ≈ U<sub>B</sub> · ¼ · ΔR/R &nbsp;&nbsp; Halbbrücke: U<sub>d</sub> ≈ U<sub>B</sub> · ½ · ΔR/R &nbsp;&nbsp; Vollbrücke: U<sub>d</sub> = U<sub>B</sub> · ΔR/R</span>
        <span class="formel">DMS: ΔR/R = k · ε &nbsp;&nbsp; (k ≈ 2, ε Dehnung) &nbsp;&nbsp; NTC: R(T) = R<sub>25</sub> · e<sup>B·(1/T − 1/298 K)</sup></span>
        <span class="formel">Empfindlichkeit in mV/V: U<sub>d</sub> / U<sub>B</sub> bei Nennlast</span>
        <table>
          <tr><th>Anwendung</th><th>Brückenwiderstände</th><th>Speisung</th><th>Signal</th><th>typische Bauteile</th></tr>
          <tr><td>Messbrücke im Labor</td><td>R<sub>x</sub> 1 Ω … 1 MΩ, Dekaden- oder Präzisionspoti</td><td>1 … 10 V</td><td>Nullabgleich</td><td>Metallfilm 0,1 %, 10-Gang-Wendelpoti</td></tr>
          <tr><td>Wägezelle (Vollbrücke)</td><td>4 × 350 Ω oder 4 × 1 kΩ</td><td>5 V</td><td>1 … 3 mV/V, also 5 … 15 mV</td><td>HX711 (24 Bit, Verstärkung 128)</td></tr>
          <tr><td>DMS-Viertelbrücke</td><td>120 Ω oder 350 Ω, k ≈ 2,0</td><td>2,5 … 5 V</td><td>0,5 mV/V bei 1000 µm/m</td><td>INA125, AD620, INA333</td></tr>
          <tr><td>Temperatur mit NTC</td><td>3 × 10 kΩ + NTC 10 kΩ (B 3950 K)</td><td>3,3 … 5 V</td><td>einige 100 mV je 10 K</td><td>NTCLE100E3103, B57861S0103</td></tr>
          <tr><td>Drucksensor (piezoresistiv)</td><td>4 diffundierte Widerstände ≈ 5 kΩ auf Silizium</td><td>5 V</td><td>≈ 10 … 20 mV/V</td><td>MPX2010, MPX5010 (mit Verstärker)</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: Vergleichswiderstände 1 kΩ, NTC mit R<sub>25</sub> = 10 kΩ und B = 3950 K, DMS mit 350 Ω und k = 2,0. Das Messgerät gilt als ideal (unendlich hochohmig).</p>`,
      anwendungen: `
        <ul>
          <li><b>Waagen</b>: Küchen-, Paket- und Kranwaagen messen mit einer DMS-Vollbrücke in der Wägezelle.</li>
          <li><b>Druck- und Kraftsensoren</b>: Reifendruck, Blutdruckmessgeräte und Industriesensoren enthalten eine Brücke aus vier Widerständen auf einer Siliziummembran.</li>
          <li><b>Temperaturmessung</b> mit NTC oder Platin-Messwiderstand (Pt100), etwa in Heizungsreglern und Laborgeräten.</li>
          <li><b>Präzise Widerstandsmessung</b>: Labormessbrücken und Fehlerortung in Kabeln (Murray-Schleife: aus dem Verhältnis der Leiterwiderstände ergibt sich der Ort eines Isolationsfehlers).</li>
          <li><b>Luftmassenmesser</b> im Auto und Hitzdraht-Anemometer: Ein beheizter Draht in einem Brückenarm wird umso stärker gekühlt, je mehr Luft vorbeiströmt.</li>
          <li><b>Gaswarner</b> mit Wärmetönungssensor (Pellistor): Ein aktiver und ein passiver Sensor liegen in derselben Brücke, brennbare Gase erwärmen nur den aktiven.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#dms">DMS</a> und <a href="#ntc">NTC</a>:</b> Die Brücke wandelt ihre kleine Widerstandsänderung in eine Spannung um, die beim Ruhewert null ist – die Physik der Sensoren steht dort.</li>
          <li><b>Mit <a href="#potentiometer">Potentiometer</a> bzw. <a href="#trimmer">Trimmer</a>:</b> zum Nullabgleich. Bei Wägezellen gleicht man den Nullpunkt (Tara) heute meist rechnerisch im Mikrocontroller ab.</li>
          <li><b>Mit <a href="#opv">Operationsverstärker</a>:</b> Ein einfacher Spannungsfolger reicht nicht, denn beide Messpunkte liegen bei etwa U<sub>B</sub>/2. Gebraucht wird ein <b>Differenzverstärker</b> mit hoher Gleichtaktunterdrückung, am besten ein Instrumentenverstärker.</li>
          <li><b>Mit <a href="#adwandler">A/D-Wandler</a>:</b> Speist man die Brücke aus derselben Spannung, die der Wandler als Referenz nutzt (<i>ratiometrische</i> Messung), kürzen sich Schwankungen der Speisung heraus.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a>:</b> Ohne ratiometrische Messung muss die Speisung stabil sein, denn U<sub>d</sub> ist ihr direkt proportional.</li>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> Die Ergänzungswiderstände müssen denselben Temperaturkoeffizienten haben, sonst verstimmt sich die Brücke beim Erwärmen. Der Messstrom erwärmt außerdem jeden Arm (P = I² · R) – deshalb nicht zu hoch speisen.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Brücke abgleichen und Sensoren messen',
      beschreibung: 'Wähle, was in der Brücke steckt. Beim Abgleich drehst du das Poti R_P so weit, dass das Messgerät 0 zeigt. Dann ist R_P = R_x – ganz gleich, wie groß die Speisespannung ist. Mit NTC oder DMS ist die Brücke im Ruhezustand abgeglichen, und U_d zeigt nur die Änderung. Beim DMS vergleicht das Diagramm Viertel-, Halb- und Vollbrücke. Die Punkte zeigen die Elektronen in beiden Zweigen; durch das Messgerät fließt nichts.',
      viewBox: '0 0 800 500',
      regler: [
        { id: 'sensor', label: 'In der Brücke', typ: 'auswahl', wert: 'poti',
          optionen: [['poti', 'Abgleich mit Poti'], ['ntc', 'Sensor: NTC (Temperatur)'], ['dms', 'Sensor: DMS (Dehnung)']] },
        { id: 'ub', label: 'Speisespannung U_B', min: 1, max: 10, schritt: 0.5, wert: 5, einheit: 'V' },
        { id: 'rx', label: 'Unbekannter Widerstand R_x', min: 100, max: 2200, schritt: 10, wert: 1500, einheit: 'Ω', aktivWenn: (p) => p.sensor === 'poti' },
        { id: 'rp', label: 'Poti R_P (Abgleich)', min: 0, max: 2500, schritt: 10, wert: 800, einheit: 'Ω', aktivWenn: (p) => p.sensor === 'poti' },
        { id: 'temp', label: 'Temperatur am NTC', min: 0, max: 60, schritt: 1, wert: 40, einheit: '°C', aktivWenn: (p) => p.sensor === 'ntc' },
        { id: 'bruecke', label: 'DMS-Schaltung', typ: 'auswahl', wert: 'viertel', aktivWenn: (p) => p.sensor === 'dms',
          optionen: [['viertel', 'Viertelbrücke (1 DMS)'], ['halb', 'Halbbrücke (2 DMS)'], ['voll', 'Vollbrücke (4 DMS)']] },
        { id: 'eps', label: 'Dehnung ε', min: -1000, max: 1000, schritt: 10, wert: 500, aktivWenn: (p) => p.sensor === 'dms',
          format: (v) => (v < 0 ? '−' : '') + Math.abs(Math.round(v)) + ' µm/m' },
      ],
      setup(c) {
        const s = c.svg;
        // Speisung: Pluspol an der linken Ecke, Minuspol an der rechten
        BT.zweipol(s, 'bat', 270, 455, 370, 455, { halb: 22, hilfeText: () => BT.T(
          `Speisespannung U_B = ${BT.fmt(c.p.ub, 'V')}, Pluspol links. Sie liegt an beiden Spannungsteilern zugleich. Die Brückenspannung ist ihr proportional – der Abgleichpunkt aber nicht.`,
          `Supply voltage U_B = ${BT.fmt(c.p.ub, 'V')}, positive terminal on the left. It feeds both voltage dividers at once. The bridge voltage is proportional to it – the balance point is not.`) });
        c.ubText = BT.text(s, 320, 428, '', 'beschr');
        BT.draht(s, [PL, [120, 250], [120, 455], [270, 455]]);
        BT.draht(s, [[370, 455], [520, 455], [520, 250], PR]);
        BT.text(s, 112, 300, '+', 'gross-beschr', 'end');
        BT.text(s, 530, 300, '−', 'gross-beschr', 'start');
        // Brückendiagonale mit Messgerät
        c.messG = BT.el(s, 'g');
        BT.draht(s, [PT, [320, 226]]);
        BT.draht(s, [[320, 274], PU]);
        for (const p of [PL, PT, PR, PU]) BT.knoten(s, p[0], p[1]);
        BT.text(s, 310, 200, 'U_d', 'beschr', 'end');
        c.udText = BT.text(s, 330, 222, '', 'beschr', 'start');
        BT.text(s, 334, 112, BT.T('Messpunkt oben', 'upper tap'), 'klein-beschr', 'start');
        BT.text(s, 334, 400, BT.T('Messpunkt unten', 'lower tap'), 'klein-beschr', 'start');
        // Elektronenfluss: vom Minuspol über die rechte Ecke durch beide Zweige zur linken Ecke
        c.flussAussenR = new BT.Fluss(s, `M370,455 L520,455 L520,250 L${PR}`, 8);
        c.flussOben = new BT.Fluss(s, `M${PR} L${PT} L${PL}`, 9);
        c.flussUnten = new BT.Fluss(s, `M${PR} L${PU} L${PL}`, 9);
        c.flussAussenL = new BT.Fluss(s, `M${PL} L120,250 L120,455 L270,455`, 8);
        c.arme = BT.el(s, 'g');
        c.diag = null;
        c.infoG = BT.el(s, 'g');
        c.info = [0, 1, 2, 3].map(i => BT.text(c.infoG, 600, 380 + i * 22, '', i === 3 ? 'beschr' : 'klein-beschr', 'start'));
      },
      aenderung(c) {
        const p = c.p, s = c.svg;
        const xWert = p.sensor === 'poti' ? p.rp : p.sensor === 'ntc' ? p.temp : p.eps;
        c.R = arme(p, xWert);
        c.ud = brueckeUd(p.ub, c.R);
        c.iOben = p.ub / (c.R.R1 + c.R.R2);
        c.iUnten = p.ub / (c.R.R3 + c.R.R4);
        const mv = p.sensor === 'dms';
        // Toleranz für „abgeglichen“: 0,2 % der Speisespannung (DMS: 1 µV/V)
        c.null = Math.abs(c.ud) < p.ub * (mv ? 1e-6 : 2e-3);
        BT.setText(c.ubText, 'U_B = ' + BT.fmt(p.ub, 'V'));
        // ---- Arme neu zeichnen ----
        c.arme.remove(); c.arme = BT.el(s, 'g');
        s.insertBefore(c.arme, c.infoG);
        for (const name of ['R1', 'R2', 'R3', 'R4']) {
          const a = ARME[name], r = rolle(p, name), h = 24;
          const titel = {
            rx: BT.T('Unbekannter Widerstand R_x', 'Unknown resistor R_x'), poti: BT.T('Poti R_P (Abgleich)', 'Potentiometer R_P (balancing)'),
            ntc: BT.T('NTC (Heißleiter)', 'NTC thermistor'), dms: BT.T('Dehnungsmessstreifen', 'Strain gauge'),
            fest: BT.T(`Festwiderstand ${name.replace('R', 'R_')}`, `Fixed resistor ${name.replace('R', 'R_')}`),
          }[r];
          const text = () => {
            const R = c.R[name], U = name === 'R1' || name === 'R2' ? c.iOben * R : c.iUnten * R;
            const mit = (de, en) => BT.T(de + ` Spannung daran: ${BT.fmt(U, 'V')}.`, en + ` Voltage across it: ${BT.fmt(U, 'V')}.`);
            if (r === 'rx') return mit(`Der Widerstand, den wir messen wollen: ${BT.fmt(R, 'Ω')}. Beim Abgleich gilt R_x = R_2 · R_P / R_4 = R_P.`, `The resistor we want to measure: ${BT.fmt(R, 'Ω')}. At balance R_x = R_2 · R_P / R_4 = R_P.`);
            if (r === 'poti') return mit(`Einstellbarer Widerstand, gerade ${BT.fmt(R, 'Ω')}. Drehe ihn, bis U_d = 0 ist – dann zeigt seine Skala den Wert von R_x.`, `Adjustable resistor, currently ${BT.fmt(R, 'Ω')}. Turn it until U_d = 0 – then its scale shows the value of R_x.`);
            if (r === 'ntc') return mit(`Heißleiter 10 kΩ bei 25 °C, jetzt bei ${BT.fmt(p.temp, '°C')}: ${BT.fmt(R, 'Ω')}. Wärmer → kleiner → U_d steigt.`, `Thermistor 10 kΩ at 25 °C, now at ${BT.fmt(p.temp, '°C')}: ${BT.fmt(R, 'Ω')}. Warmer → smaller → U_d rises.`);
            if (r === 'dms') {
              const dR = R - R_DMS;
              return mit(`DMS 350 Ω, ${dR > 0 ? 'gedehnt' : dR < 0 ? 'gestaucht' : 'unbelastet'}: ${BT.fmt(R, 'Ω', 6)} (ΔR = ${dR < 0 ? '−' : '+'}${BT.fmt(Math.abs(dR), 'Ω')}).`, `Strain gauge 350 Ω, ${dR > 0 ? 'stretched' : dR < 0 ? 'compressed' : 'unloaded'}: ${BT.fmt(R, 'Ω', 6)} (ΔR = ${dR < 0 ? '−' : '+'}${BT.fmt(Math.abs(dR), 'Ω')}).`);
            }
            return mit(`Fester Widerstand ${BT.fmt(R, 'Ω')} (Metallfilm, 0,1 %). Er bildet zusammen mit seinem Nachbarn einen Spannungsteiler.`, `Fixed resistor ${BT.fmt(R, 'Ω')} (metal film, 0.1 %). Together with its neighbour it forms a voltage divider.`);
          };
          const z = BT.zweipol(c.arme, 'R', a.a[0], a.a[1], a.b[0], a.b[1], { halb: h, hilfe: [titel, ''], hilfeText: text });
          const w = winkelVon(a.a, a.b);
          if (r === 'poti') zusatzEinstellbar(z, h);
          if (r === 'ntc') zusatzNtc(z, h, w, -1);
          if (r === 'dms') {
            zusatzDms(z, h);
            const dR = c.R[name] - R_DMS;
            z.sym.querySelector('rect').style.fill = dR > 1e-9 ? 'rgba(234,88,12,.35)' : dR < -1e-9 ? 'rgba(37,99,235,.3)' : '';
          }
          if (r === 'rx') z.sym.querySelector('rect').style.fill = 'rgba(124,58,237,.22)';
          const zusatzName = { rx: ' = R_x', poti: ' = R_P', ntc: ': NTC', dms: ': DMS' }[r] || '';
          BT.text(c.arme, a.tx, a.ty, name.replace('R', 'R_') + zusatzName, 'klein-beschr', a.anker);
          BT.text(c.arme, a.tx, a.ty + 16, BT.fmt(c.R[name], 'Ω', r === 'dms' ? 6 : 3), 'achse', a.anker);
        }
        // ---- Messgerät ----
        c.messG.remove(); c.messG = BT.el(s, 'g');
        s.insertBefore(c.messG, c.arme);
        const m = BT.messgeraetSym(c.messG, 320, 250, 24, mv ? 'mV' : 'V', { titel: BT.T('Messgerät in der Brückendiagonale', 'Meter in the bridge diagonal'),
          hilfeText: () => BT.T(`Misst U_d = ${mv ? BT.fmt(c.ud, 'V', 4) : BT.fmt(c.ud, 'V')} zwischen oberem und unterem Messpunkt. ${c.null ? 'Die Brücke ist abgeglichen: Beide Messpunkte liegen auf gleichem Potenzial.' : 'Die Brücke ist verstimmt.'} Es ist sehr hochohmig, deshalb fließt durch die Diagonale praktisch kein Strom.`,
            `Measures U_d = ${mv ? BT.fmt(c.ud, 'V', 4) : BT.fmt(c.ud, 'V')} between the upper and the lower tap. ${c.null ? 'The bridge is balanced: both taps are at the same potential.' : 'The bridge is unbalanced.'} It has a very high resistance, so practically no current flows through the diagonal.`) });
        m.kreis.style.fill = c.null ? 'rgba(22,163,74,.3)' : '';
        BT.setText(c.udText, mv ? (c.ud > 0 ? '+' : '') + BT.fmt(c.ud, 'V', 3) : vz(c.ud));
        // ---- Diagramm ----
        if (c.diag) c.diag.g.remove();
        const ub = p.ub;
        let o;
        if (p.sensor === 'poti') {
          const y = ub / 2;
          o = { xmin: 0, xmax: 2500, ymin: -ub * 0.75, ymax: ub * 0.75,
            xticks: [[0, '0'], [1000, '1000'], [2000, '2000']], yticks: [[y, skala(y)], [0, '0'], [-y, skala(-y)]],
            titel: BT.T('U_d beim Drehen am Poti', 'U_d while turning the pot'), yname: BT.T('U_d in V', 'U_d in V'), xname: BT.T('R_P in Ω', 'R_P in Ω'),
            kurven: [{ klasse: 'kurve1' }],
            hilfeTitel: BT.T('Abgleichkurve', 'Balancing curve'),
            hilfe: () => BT.T(`Brückenspannung über dem Poti-Wert für R_x = ${BT.fmt(p.rx, 'Ω')}. Sie kreuzt die Nulllinie genau bei R_P = R_x – dort ist die Brücke abgeglichen. Die Speisespannung streckt die Kurve nur in der Höhe, der Nulldurchgang bleibt.`,
              `Bridge voltage versus the pot setting for R_x = ${BT.fmt(p.rx, 'Ω')}. It crosses the zero line exactly at R_P = R_x – that is where the bridge is balanced. The supply voltage only stretches the curve vertically; the zero crossing stays.`) };
        } else if (p.sensor === 'ntc') {
          const y = ub * 0.35;
          o = { xmin: 0, xmax: 60, ymin: -y, ymax: y,
            xticks: [[0, '0'], [25, '25'], [50, '50']], yticks: [[ub * 0.3, skala(ub * 0.3)], [0, '0'], [-ub * 0.3, skala(-ub * 0.3)]],
            titel: BT.T('U_d über der Temperatur', 'U_d versus temperature'), yname: BT.T('U_d in V', 'U_d in V'), xname: BT.T('ϑ in °C', 'ϑ in °C'),
            kurven: [{ klasse: 'kurve1' }],
            hilfeTitel: BT.T('Kennlinie der NTC-Brücke', 'Characteristic of the NTC bridge'),
            hilfe: () => BT.T('Bei 25 °C hat der NTC 10 kΩ wie die anderen drei Arme: U_d = 0. Darüber wird U_d positiv, darunter negativ. Die Kurve ist gekrümmt, weil der NTC-Widerstand exponentiell von der Temperatur abhängt.',
              'At 25 °C the NTC has 10 kΩ like the other three arms: U_d = 0. Above that U_d becomes positive, below it negative. The curve is bent because the NTC resistance depends exponentially on temperature.') };
        } else {
          const y = ub * 2e-3;                   // Vollbrücke bei 1000 µm/m: U_B · 2 · 10⁻³
          o = { xmin: -1000, xmax: 1000, ymin: -y * 1.1, ymax: y * 1.1,
            xticks: [[-1000, '−1000'], [0, '0'], [1000, '1000']], yticks: [[y, skala(y * 1000)], [0, '0'], [-y, skala(-y * 1000)]],
            titel: BT.T('U_d über der Dehnung', 'U_d versus strain'), yname: BT.T('U_d in mV', 'U_d in mV'), xname: BT.T('ε in µm/m', 'ε in µm/m'),
            kurven: [{ klasse: 'kurve3', name: BT.T('Viertel', 'quarter') }, { klasse: 'kurve2', name: BT.T('Halb', 'half') }, { klasse: 'kurve1', name: BT.T('Voll', 'full') }],
            hilfeTitel: BT.T('Viertel-, Halb- und Vollbrücke', 'Quarter, half and full bridge'),
            hilfe: () => BT.T(`Gleiche Dehnung, verschiedene Schaltungen: Die Halbbrücke liefert das Doppelte, die Vollbrücke das Vierfache der Viertelbrücke. Bei ${BT.fmt(ub, 'V')} und 1000 µm/m sind das ${BT.fmt(ub * 5e-4, 'V')}, ${BT.fmt(ub * 1e-3, 'V')} und ${BT.fmt(ub * 2e-3, 'V')}.`,
              `Same strain, different circuits: the half bridge gives twice, the full bridge four times the signal of the quarter bridge. At ${BT.fmt(ub, 'V')} and 1000 µm/m that is ${BT.fmt(ub * 5e-4, 'V')}, ${BT.fmt(ub * 1e-3, 'V')} and ${BT.fmt(ub * 2e-3, 'V')}.`) };
        }
        c.diag = diagramm(s, Object.assign({ x: 640, y: 90, b: 140, h: 200 }, o));
        s.insertBefore(c.diag.g, c.infoG);
        if (p.sensor === 'dms') {
          ['viertel', 'halb', 'voll'].forEach((art, i) => {
            c.diag.kurve(i, (e) => brueckeUd(ub, dmsArme(art, e)));
            const an = art === p.bruecke;
            c.diag.linien[i].style.opacity = an ? 1 : 0.45;
            c.diag.linien[i].style.strokeWidth = an ? 3.5 : 1.8;
          });
        } else c.diag.kurve(0, (xv) => brueckeUd(ub, arme(p, xv)));
        c.diag.setPunkt(xWert, c.ud);
        // ---- Abgleichbedingung im Klartext ----
        const v12 = c.R.R1 / c.R.R2, v34 = c.R.R3 / c.R.R4;
        BT.setText(c.info[0], BT.T('Abgleichbedingung:', 'Balance condition:'));
        BT.setText(c.info[1], 'R_1 / R_2 = ' + zahl(v12, mv ? 5 : 3));
        BT.setText(c.info[2], 'R_3 / R_4 = ' + zahl(v34, mv ? 5 : 3));
        BT.setText(c.info[3], c.null ? BT.T('gleich → abgeglichen', 'equal → balanced') : BT.T('ungleich → U_d ≠ 0', 'unequal → U_d ≠ 0'));
        c.info[3].style.fill = c.null ? '#16a34a' : '';
        // ---- Elektronen ----
        c.flussOben.setV(BT.vAusStrom(c.iOben, 1e-3));
        c.flussUnten.setV(BT.vAusStrom(c.iUnten, 1e-3));
        c.flussAussenR.setV(BT.vAusStrom(c.iOben + c.iUnten, 1e-3));
        c.flussAussenL.setV(BT.vAusStrom(c.iOben + c.iUnten, 1e-3));
      },
      update(c, dt) {
        for (const f of [c.flussAussenR, c.flussOben, c.flussUnten, c.flussAussenL]) f.step(dt);
        const p = c.p, mv = p.sensor === 'dms';
        const art = { poti: BT.T('Abgleich mit Poti', 'balancing with pot'), ntc: BT.T('NTC-Temperaturbrücke', 'NTC temperature bridge'),
          dms: { viertel: BT.T('DMS-Viertelbrücke', 'strain-gauge quarter bridge'), halb: BT.T('DMS-Halbbrücke', 'strain-gauge half bridge'), voll: BT.T('DMS-Vollbrücke', 'strain-gauge full bridge') }[p.bruecke] }[p.sensor];
        c.anzeige(BT.T('Schaltung', 'Circuit'), art);
        c.anzeige(BT.T('Brückenspannung U_d', 'Bridge voltage U_d'), mv ? BT.fmt(c.ud, 'V', 4) : BT.fmt(c.ud, 'V'), c.null);
        c.anzeige(BT.T('Zustand', 'State'), c.null ? BT.T('abgeglichen', 'balanced') : BT.T('verstimmt', 'unbalanced'), c.null);
        c.anzeige(BT.T('U_d / U_B', 'U_d / U_B'), zahl(c.ud / p.ub * 1000, mv ? 3 : 1) + ' mV/V');
        if (p.sensor === 'poti') c.anzeige(BT.T('Abgleich bei', 'Balance at'), 'R_P = R_2 · R_x / R_4 = ' + BT.fmt(p.rx, 'Ω'));
        else if (p.sensor === 'ntc') c.anzeige(BT.T('Abgleich bei', 'Balance at'), BT.T('25 °C (R_NTC = 10 kΩ)', '25 °C (R_NTC = 10 kΩ)'));
        else c.anzeige(BT.T('Abgleich bei', 'Balance at'), BT.T('ε = 0 (alle Arme 350 Ω)', 'ε = 0 (all arms 350 Ω)'));
        c.anzeige(BT.T('Strom oberer Zweig', 'Current, upper branch'), BT.fmt(c.iOben, 'A'));
        c.anzeige(BT.T('Strom unterer Zweig', 'Current, lower branch'), BT.fmt(c.iUnten, 'A'));
        c.anzeige(BT.T('Strom durch das Messgerät', 'Current through the meter'), '0 A');
      },
    }],
  });
})();
