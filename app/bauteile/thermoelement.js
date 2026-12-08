/* Bauteil: Thermoelement */
(() => {
  // Grundwerttabellen (IEC 60584 / NIST ITS-90): Thermospannung in mV gegen eine Vergleichsstelle bei 0 °C
  const TYPEN = {
    K: { name: 'Typ K', plus: 'NiCr', minus: 'Ni', min: -200, max: 1370, farbeP: '#16a34a', farbeM: '#94a3b8',
      tab: [[-200, -5.891], [-100, -3.554], [0, 0], [25, 1.000], [50, 2.023], [100, 4.096], [200, 8.138], [300, 12.209], [400, 16.397], [500, 20.644],
        [600, 24.905], [700, 29.129], [800, 33.275], [900, 37.326], [1000, 41.276], [1100, 45.119], [1200, 48.838], [1300, 52.410], [1370, 54.886]] },
    J: { name: 'Typ J', plus: 'Fe', minus: 'CuNi', min: -200, max: 1200, farbeP: '#111827', farbeM: '#e5e7eb',
      tab: [[-200, -7.890], [-100, -4.633], [0, 0], [25, 1.277], [50, 2.585], [100, 5.269], [200, 10.779], [300, 16.327], [400, 21.848], [500, 27.393],
        [600, 33.102], [700, 39.132], [800, 45.494], [900, 51.877], [1000, 57.953], [1100, 63.792], [1200, 69.553]] },
    T: { name: 'Typ T', plus: 'Cu', minus: 'CuNi', min: -200, max: 400, farbeP: '#92400e', farbeM: '#e5e7eb',
      tab: [[-200, -5.603], [-100, -3.379], [0, 0], [25, 0.992], [50, 2.036], [100, 4.279], [200, 9.288], [300, 14.862], [400, 20.872]] },
    S: { name: 'Typ S', plus: 'PtRh10', minus: 'Pt', min: -50, max: 1600, farbeP: '#ea580c', farbeM: '#e5e7eb',
      tab: [[-50, -0.236], [0, 0], [25, 0.143], [50, 0.299], [100, 0.646], [200, 1.441], [300, 2.323], [400, 3.259], [500, 4.233], [600, 5.239],
        [700, 6.275], [800, 7.345], [900, 8.449], [1000, 9.587], [1100, 10.757], [1200, 11.951], [1300, 13.159], [1400, 14.373], [1500, 15.582], [1600, 16.777]] },
  };
  /** Thermospannung (mV, Vergleichsstelle 0 °C) – lineare Interpolation der Tabelle, an den Enden begrenzt. */
  const E = (typ, T) => {
    const t = TYPEN[typ].tab;
    if (T <= t[0][0]) return t[0][1];
    for (let i = 1; i < t.length; i++) if (T <= t[i][0]) { const u = t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (T - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return Math.abs(u) < 1e-9 ? 0 : u; }
    return t[t.length - 1][1];
  };
  /** Umkehrung: Temperatur aus Thermospannung (mV). */
  const Tvon = (typ, U) => {
    const t = TYPEN[typ].tab;
    if (U <= t[0][1]) return t[0][0];
    for (let i = 1; i < t.length; i++) if (U <= t[i][1]) return t[i - 1][0] + (t[i][0] - t[i - 1][0]) * (U - t[i - 1][1]) / (t[i][1] - t[i - 1][1]);
    return t[t.length - 1][0];
  };
  const grad = (v) => BT.fmt(v, '°C');

  /** Messgerät nach DIN EN 60617: Kreis mit Kennbuchstabe; Zuleitungen bis zu den Anschlüssen. */
  function messgeraet(s, x1, y1, x2, y2, buchstabe, opt = {}) {
    const g = BT.el(s, 'g', { class: 'zweipol' });
    const r = opt.r || 22, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l;
    BT.el(g, 'line', { x1, y1, x2: mx - ux * r, y2: my - uy * r, class: 'draht' });
    BT.el(g, 'line', { x1: mx + ux * r, y1: my + uy * r, x2, y2, class: 'draht' });
    BT.el(g, 'circle', { cx: mx, cy: my, r, class: 'symbol' });
    BT.text(g, mx, my + 6, buchstabe, 'beschr');
    BT.treffer(g, mx - r - 4, my - r - 4, 2 * r + 8, 2 * r + 8);
    BT.hilfe(g, opt.titel, opt.hilfeText);
    BT.anschluss(g, x1, y1); BT.anschluss(g, x2, y2);
    return { g };
  }

  /** Glühfarbe zur Temperatur (für Ofen und Temperaturgefälle). */
  const gluehen = (T) => {
    const a = BT.clamp((T - 20) / 1200, 0, 1);
    if (T < 0) return `rgba(96,165,250,${BT.clamp(-T / 200, 0, 1) * 0.7 + 0.1})`;
    return `rgba(${Math.round(230 + 25 * a)},${Math.round(120 + 100 * a * a)},${Math.round(40 + 60 * a * a * a)},${(0.12 + 0.8 * a).toFixed(2)})`;
  };

  BT.register({
    id: 'thermoelement', name: 'Thermoelement',
    kurz: 'Zwei verschiedene Metalle, an einem Ende verbunden: Ein Temperaturunterschied erzeugt eine kleine Spannung – Temperaturmessung bis weit über 1000 °C.',
    suchwoerter: ['thermocouple', 'seebeck', 'typ k', 'nicr', 'thermospannung', 'vergleichsstelle', 'max31855', 'max6675', 'temperatur', 'ofen'],
    symbol(svg) {
      // Thermoelement nach DIN EN 60617: zwei Schenkel, die sich an der Messstelle treffen; der Minus-Schenkel dick
      BT.draht(svg, [[15, 30], [62, 30], [80, 78]]);
      BT.el(svg, 'line', { x1: 80, y1: 78, x2: 98, y2: 30, class: 'draht dicker' });
      BT.draht(svg, [[98, 30], [145, 30]]);
      BT.text(svg, 44, 22, '+', 'beschr');
      BT.text(svg, 118, 22, '−', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Thermoelement besteht aus <b>zwei Drähten aus verschiedenen Metallen oder Legierungen</b>, die an einem Ende miteinander verschweißt sind. Diese Verbindungsstelle ist die <b>Messstelle</b> (auch „heiße Lötstelle“). Die beiden anderen Enden führen zur <b>Vergleichsstelle</b>, an der sie auf Kupferleitungen zum Messgerät übergehen.</p>
        <p>Die Paarungen sind genormt (IEC 60584) und mit Kennbuchstaben bezeichnet. Am verbreitetsten ist <b>Typ K</b>: ein Schenkel aus Nickel-Chrom (NiCr, Plus), der andere aus Nickel (Ni, genauer Nickel-Aluminium, Minus). Daneben gibt es Typ J (Eisen/Kupfer-Nickel), Typ T (Kupfer/Kupfer-Nickel) und die teuren Platin-Typen R, S und B für sehr hohe Temperaturen.</p>
        <p>Für die Praxis steckt das Drahtpaar meist in einem <b>Mantelthermoelement</b>: einem dünnen Edelstahlrohr, gefüllt mit Magnesiumoxid-Pulver als Isolation – biegsam, robust und dicht. Zum Messgerät führt man mit <b>Ausgleichsleitung</b> aus denselben (oder thermoelektrisch gleichwertigen) Materialien, denn jeder Übergang auf ein anderes Metall wäre eine neue, ungewollte Vergleichsstelle. Typ-K-Leitungen sind nach IEC grün ummantelt, der Steckverbinder ebenfalls.</p>`,
      funktion: `
        <p>In einem Metall, das an einem Ende heiß und am anderen kalt ist, haben die Elektronen am heißen Ende mehr Bewegungsenergie. Sie wandern bevorzugt zum kalten Ende, bis die entstehende Ladungsverschiebung den weiteren Zustrom bremst. Zwischen den Enden liegt dann eine kleine Spannung. Dieser <b>Seebeck-Effekt</b> (Thomas Seebeck, 1821) ist für jedes Material verschieden stark – ausgedrückt durch den <b>Seebeck-Koeffizienten</b>.</p>
        <p>Misst man an einem einzigen Draht, sieht man davon nichts: Die Messleitungen erfahren dasselbe Temperaturgefälle und heben den Effekt auf. Erst mit <b>zwei verschiedenen Metallen</b> bleibt eine Differenz übrig. Diese <b>Thermospannung</b> hängt nur von den beiden Temperaturen an Messstelle und Vergleichsstelle ab – nicht davon, wie warm die Drähte dazwischen sind. Bei Typ K sind es etwa <b>41 µV je Kelvin</b> Temperaturunterschied, bei 1000 °C also rund 41 mV.</p>
        <p class="merke">Ein Thermoelement misst immer nur den <b>Unterschied</b> zwischen Messstelle und Vergleichsstelle. Um die absolute Temperatur zu erhalten, muss man die Temperatur der Vergleichsstelle kennen und ihre Thermospannung dazurechnen – die <b>Vergleichsstellenkompensation</b>.</p>
        <p>Früher steckte die Vergleichsstelle dafür in Eiswasser (0 °C). Heute misst ein Temperaturfühler an den Anschlussklemmen deren Temperatur T<sub>V</sub>, und die Elektronik addiert die Spannung E(T<sub>V</sub>), die das Thermoelement bei dieser Temperatur gegen 0 °C liefern würde. Bausteine wie der <b>MAX31855</b> (Typ K, 14 Bit, 0,25 °C Auflösung, SPI-Schnittstelle) oder sein Vorgänger MAX6675 erledigen Verstärkung, Kompensation und Digitalisierung in einem Chip. Der MAX31855 erkennt außerdem einen Fühlerbruch und Kurzschlüsse nach Masse oder Versorgung.</p>
        <p>Die Kennlinie ist nicht ganz gerade. Für genaue Messungen rechnet man mit den <b>Grundwerttabellen</b> der Norm oder mit Polynomen statt mit einem festen Faktor.</p>`,
      formeln: `
        <span class="formel">U<sub>th</sub> ≈ S · (T<sub>M</sub> − T<sub>V</sub>) &nbsp;&nbsp; (S Seebeck-Koeffizient der Paarung, Typ K ≈ 41 µV/K)</span>
        <span class="formel">genau: &nbsp; U<sub>th</sub> = E(T<sub>M</sub>) − E(T<sub>V</sub>) &nbsp;&nbsp; (E aus der Grundwerttabelle, bezogen auf 0 °C)</span>
        <span class="formel">Kompensation: &nbsp; E(T<sub>M</sub>) = U<sub>th</sub> + E(T<sub>V</sub>) &nbsp; → &nbsp; T<sub>M</sub> aus der Tabelle</span>
        <span class="formel">ohne Kompensation: Fehler ≈ −(T<sub>V</sub> − 0 °C) &nbsp;&nbsp; (Anzeige zu niedrig um die Klemmentemperatur)</span>
        <table>
          <tr><th>Typ</th><th>Plus / Minus</th><th>Bereich</th><th>Empfindlichkeit</th><th>Eigenschaften</th></tr>
          <tr><td>K</td><td>NiCr / Ni</td><td>−200 … +1370 °C (dauernd bis ≈ 1100 °C)</td><td>≈ 41 µV/K</td><td>Standardtyp, preiswert, oxidationsbeständig</td></tr>
          <tr><td>J</td><td>Fe / CuNi</td><td>−210 … +1200 °C (üblich bis 750 °C)</td><td>≈ 52 µV/K</td><td>empfindlich, Eisen rostet an Luft</td></tr>
          <tr><td>T</td><td>Cu / CuNi</td><td>−270 … +400 °C</td><td>≈ 42 µV/K</td><td>genau bei tiefen Temperaturen, Lebensmittel, Kältetechnik</td></tr>
          <tr><td>S</td><td>PtRh10 / Pt</td><td>−50 … +1768 °C</td><td>≈ 10 µV/K</td><td>sehr stabil und genau, teuer (Platin), Glas- und Stahlindustrie</td></tr>
        </table>
        <p class="klein">Richtwerte nach IEC 60584; die Empfindlichkeit gilt um 0 … 100 °C. Die Animation rechnet mit den Grundwerttabellen (zwischen den Stützpunkten linear).</p>`,
      anwendungen: `
        <ul>
          <li><b>Öfen und Brennöfen</b>: Keramik, Härterei, Pizzaofen, Räucherofen</li>
          <li><b>Abgastemperatur</b> im Auto (vor dem Katalysator) und in Gasturbinen</li>
          <li><b>Flammenüberwachung</b> in Gasherden und Gasthermen: Erlischt die Flamme, fällt die Thermospannung, und das Ventil schließt (Zündsicherung)</li>
          <li><b>3D-Drucker, Lötstationen, Heißluftgebläse</b> – überall, wo es für einen <a href="#ntc">NTC</a> zu heiß wird</li>
          <li><b>Multimeter</b> mit Temperaturfunktion (Typ-K-Fühler im Lieferumfang)</li>
          <li><b>Thermogenerator</b>: viele Thermoelemente in Reihe (Thermosäule) erzeugen Strom, z.&nbsp;B. in Raumsonden mit Radionuklidbatterie</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#opv">Operationsverstärker</a>:</b> Millivolt müssen verstärkt werden, etwa 100-fach. Gebraucht werden rauscharme Typen mit kleiner Offsetspannung – 1 mV Offset wären schon 25 K Fehler.</li>
          <li><b>Mit Temperatursensor an der Vergleichsstelle:</b> <a href="#ntc">NTC</a>, Pt100 oder eine Silizium-Diode messen die Klemmentemperatur für die Kompensation.</li>
          <li><b>Mit <a href="#adwandler">A/D-Wandler</a> und <a href="#mikrocontroller">Mikrocontroller</a>:</b> Der MAX31855 liefert die fertige Temperatur über SPI; der Mikrocontroller liest nur noch 32 Bit.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> Ein kleiner Kondensator (z.&nbsp;B. 10 nF) zwischen den Thermoelement-Eingängen filtert Störungen auf langen Leitungen.</li>
          <li><b>Mit Relais oder <a href="#triac">Triac</a>:</b> im Temperaturregler eines Ofens, der die Heizung nach der gemessenen Temperatur schaltet.</li>
          <li><b>Verwandte:</b> <a href="#ntc">NTC</a> und <a href="#ptc">PTC</a> (Widerstand ändert sich, nur bis etwa 150 °C), Pt100 (genau bis 600 °C), Peltier-Element (die Umkehrung: Strom erzeugt einen Temperaturunterschied).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Thermospannung und Vergleichsstellenkompensation',
      beschreibung: 'Die Messstelle steckt im Ofen, die Drahtenden sind an der Klemmleiste (Vergleichsstelle) mit Kupferleitungen zum Messgerät verbunden. Die Thermospannung entsteht entlang des Temperaturgefälles in beiden Drähten und hängt nur vom Unterschied T_M − T_V ab. Erwärme die Klemmen: Ohne Kompensation zeigt das Gerät dann zu wenig an. Mit Kompensation misst ein Fühler T_V und rechnet die fehlende Spannung hinzu.',
      viewBox: '0 0 800 440',
      regler: [
        { id: 'tm', label: 'Messtemperatur T_M', min: -200, max: 1600, schritt: 5, wert: 400, format: grad },
        { id: 'tv', label: 'Vergleichstemperatur T_V (Klemmen)', min: 0, max: 60, schritt: 1, wert: 25, format: grad },
        { id: 'typ', label: 'Thermoelement', typ: 'auswahl', wert: 'K', optionen: [['K', 'Typ K (NiCr/Ni)'], ['J', 'Typ J (Fe/CuNi)'], ['T', 'Typ T (Cu/CuNi)'], ['S', 'Typ S (PtRh/Pt)']] },
        { id: 'komp', label: 'Kompensation der Vergleichsstelle', typ: 'schalter', wert: true, an: 'ein', aus: 'aus' },
      ],
      setup(c) {
        const s = c.svg;
        const gid = 'tg-' + Math.random().toString(36).slice(2, 8);
        // ---- Ofen mit Messstelle ----
        c.ofen = BT.el(s, 'rect', { x: 30, y: 110, width: 160, height: 200, rx: 12, style: 'stroke:var(--draht);stroke-width:2' });
        BT.text(s, 110, 98, BT.T('Messort mit Messstelle', 'measuring point with junction'), 'klein-beschr');
        c.tmText = BT.text(s, 100, 290, '', 'beschr');
        BT.hilfe(BT.treffer(s, 30, 110, 160, 200), BT.T('Messort (Ofen, Kältebad …)', 'Measuring point (furnace, cold bath …)'), () => BT.T(
          `Hier herrscht die Messtemperatur T_M = ${grad(c.p.tm)}. Die verschweißte Spitze des Thermoelements nimmt sie an.`,
          `This is where the measuring temperature T_M = ${grad(c.p.tm)} is. The welded tip of the thermocouple takes it on.`));
        // ---- Die beiden Thermodrähte ----
        c.drahtP = BT.draht(s, [[150, 210], [190, 180], [334, 180]]);
        c.drahtM = BT.draht(s, [[150, 210], [190, 240], [334, 240]]);
        BT.hilfe(c.drahtP, BT.T('Plus-Schenkel', 'Positive leg'), () => BT.T(
          `${TYPEN[c.p.typ].plus}: Längs des Temperaturgefälles von ${grad(c.p.tm)} auf ${grad(c.p.tv)} entsteht in ihm eine Seebeck-Spannung.`,
          `${TYPEN[c.p.typ].plus}: along the temperature gradient from ${grad(c.p.tm)} to ${grad(c.p.tv)} a Seebeck voltage builds up in it.`));
        BT.hilfe(c.drahtM, BT.T('Minus-Schenkel', 'Negative leg'), () => BT.T(
          `${TYPEN[c.p.typ].minus}: Er erfährt dasselbe Gefälle, hat aber einen anderen Seebeck-Koeffizienten. Nur die Differenz der beiden Spannungen ist messbar.`,
          `${TYPEN[c.p.typ].minus}: it sees the same gradient but has a different Seebeck coefficient. Only the difference of the two voltages can be measured.`));
        c.perle = BT.el(s, 'circle', { cx: 150, cy: 210, r: 6, class: 'metall', style: 'stroke:var(--draht);stroke-width:1.5' });
        BT.anschluss(BT.el(s, 'g'), 150, 210);
        BT.hilfe(BT.treffer(s, 138, 198, 24, 24), BT.T('Messstelle', 'Measuring junction'), () => BT.T(
          `Hier sind die beiden Drähte verschweißt. Temperatur ${grad(c.p.tm)}.`, `The two wires are welded together here. Temperature ${grad(c.p.tm)}.`));
        c.labP = BT.text(s, 262, 170, '', 'klein-beschr');
        c.labM = BT.text(s, 262, 260, '', 'klein-beschr');
        // Temperaturgefälle als Farbband
        const defs = BT.el(s, 'defs');
        const lg = BT.el(defs, 'linearGradient', { id: gid, x1: 0, y1: 0, x2: 1, y2: 0 });
        c.stopA = BT.el(lg, 'stop', { offset: '0' }); c.stopB = BT.el(lg, 'stop', { offset: '1' });
        BT.el(s, 'rect', { x: 196, y: 300, width: 132, height: 12, rx: 4, fill: `url(#${gid})`, style: 'stroke:var(--rand)' });
        BT.text(s, 262, 330, BT.T('Temperaturgefälle', 'temperature gradient'), 'klein-beschr');
        // ---- Vergleichsstelle (Klemmleiste) ----
        BT.el(s, 'rect', { x: 330, y: 150, width: 70, height: 120, rx: 6, class: 'flaeche', style: 'stroke:var(--draht);stroke-width:1.5' });
        for (const y of [172, 232]) BT.el(s, 'rect', { x: 334, y, width: 62, height: 16, rx: 3, class: 'metall' });
        BT.hilfe(BT.treffer(s, 330, 150, 70, 120), BT.T('Vergleichsstelle', 'Reference junction'), () => BT.T(
          `Klemmleiste: Hier gehen die Thermodrähte auf Kupfer über. Temperatur T_V = ${grad(c.p.tv)}. Beide Klemmen haben dieselbe Temperatur – das ist wichtig.`,
          `Terminal block: here the thermocouple wires change over to copper. Temperature T_V = ${grad(c.p.tv)}. Both terminals have the same temperature – that matters.`));
        BT.text(s, 365, 290, BT.T('Vergleichsstelle', 'reference junction'), 'klein-beschr');
        c.tvText = BT.text(s, 365, 307, '', 'klein-beschr');
        c.therm = BT.thermometer(s, 365, 54, 62);
        c.thermHilfe = BT.hilfe(BT.treffer(s, 348, 50, 34, 96), BT.T('Fühler an der Vergleichsstelle', 'Sensor at the reference junction'), () => BT.T(
          `Misst die Klemmentemperatur ${grad(c.p.tv)}. ${c.p.komp ? `Die Kompensation addiert E(T_V) = ${BT.fmt(c.eTV / 1000, 'V')}.` : 'Die Kompensation ist aus – der Wert wird nicht genutzt.'}`,
          `Measures the terminal temperature ${grad(c.p.tv)}. ${c.p.komp ? `The compensation adds E(T_V) = ${BT.fmt(c.eTV / 1000, 'V')}.` : 'Compensation is off – the value is not used.'}`));
        c.fuehlerText = BT.text(s, 395, 82, '', 'klein-beschr', 'start');
        // ---- Kupferleitungen und Millivoltmeter ----
        BT.draht(s, [[396, 180], [500, 180]]);
        BT.draht(s, [[396, 240], [500, 240]]);
        BT.text(s, 450, 172, 'Cu', 'klein-beschr');
        BT.text(s, 450, 258, 'Cu', 'klein-beschr');
        messgeraet(s, 500, 180, 500, 240, 'mV', { r: 24, titel: BT.T('Millivoltmeter', 'Millivoltmeter'),
          hilfeText: () => BT.T(`Misst die Thermospannung U_th = ${BT.fmt(c.uth / 1000, 'V')}. Sie entspricht E(T_M) − E(T_V).`,
            `Measures the thermoelectric voltage U_th = ${BT.fmt(c.uth / 1000, 'V')}. It equals E(T_M) − E(T_V).`) });
        BT.text(s, 534, 204, 'U_th', 'beschr', 'start');
        c.uText = BT.text(s, 534, 226, '', 'beschr', 'start');
        // ---- Anzeige des Messgeräts ----
        BT.el(s, 'rect', { x: 430, y: 300, width: 350, height: 110, rx: 10, class: 'graph-flaeche' });
        BT.hilfe(BT.treffer(s, 430, 300, 350, 110), BT.T('Anzeige des Messgeräts', 'Display of the instrument'), () => BT.T(
          `Rechnet die Spannung mit der Tabelle von ${TYPEN[c.p.typ].name} in eine Temperatur um: ${grad(c.tAnz)}. Fehler: ${BT.fmt(c.tAnz - c.p.tm, 'K')}.`,
          `Converts the voltage into a temperature using the table for type ${c.p.typ}: ${grad(c.tAnz)}. Error: ${BT.fmt(c.tAnz - c.p.tm, 'K')}.`));
        BT.text(s, 446, 324, BT.T('Messgerät zeigt', 'instrument shows'), 'klein-beschr', 'start');
        c.anzText = BT.text(s, 446, 356, '', 'gross-beschr', 'start');
        c.zeile1 = BT.text(s, 446, 378, '', 'klein-beschr', 'start');
        c.zeile2 = BT.text(s, 446, 400, '', 'klein-beschr', 'start');
        // ---- Kennlinien aller vier Typen ----
        c.kl = new BT.Kennlinie(s, { x: 615, y: 66, b: 160, h: 170, xmin: -200, xmax: 1600, ymin: -10, ymax: 70,
          xname: BT.T('T in °C', 'T in °C'), yname: BT.T('E in mV (gegen 0 °C)', 'E in mV (vs. 0 °C)'), fn: () => 1e9,
          hilfeTitel: BT.T('Grundwertkurven', 'Reference curves'),
          hilfe: BT.T('Thermospannung der Typen J, K, T und S gegen eine Vergleichsstelle bei 0 °C, jeweils in ihrem Einsatzbereich. Der gewählte Typ ist hervorgehoben, der Punkt markiert die Messtemperatur.',
            'Thermoelectric voltage of types J, K, T and S against a reference junction at 0 °C, each within its range. The selected type is highlighted; the dot marks the measuring temperature.') });
        c.kurven = {};
        const kg = BT.el(c.kl.g, 'g');
        for (const k of ['J', 'K', 'T', 'S']) {
          const t = TYPEN[k], pkt = [];
          for (let T = t.min; T <= t.max; T += 10) pkt.push(c.kl.xp(T).toFixed(1) + ',' + c.kl.yp(E(k, T)).toFixed(1));
          c.kurven[k] = BT.el(kg, 'polyline', { points: pkt.join(' '), class: 'kurve kurve1', fill: 'none' });
          const [xe, ye] = [t.max, E(k, t.max)];
          c.kurven[k].lab = BT.text(kg, Math.min(c.kl.xp(xe) + 3, 768), c.kl.yp(ye) + (k === 'S' ? -5 : 4), k, 'achse', 'start');
        }
        c.kl.g.appendChild(c.kl.punkt);
      },
      aenderung(c) {
        const t = TYPEN[c.p.typ];
        c.ausserhalb = c.p.tm < t.min || c.p.tm > t.max;
        c.eTM = E(c.p.typ, c.p.tm); c.eTV = E(c.p.typ, c.p.tv);
        c.uth = c.eTM - c.eTV;                                  // mV
        c.tAnz = Tvon(c.p.typ, c.p.komp ? c.uth + c.eTV : c.uth);
        for (const k in c.kurven) {
          const an = k === c.p.typ;
          c.kurven[k].setAttribute('class', 'kurve ' + (an ? 'kurve2' : 'kurve1'));
          c.kurven[k].style.opacity = an ? 1 : 0.35;
          c.kurven[k].style.strokeWidth = an ? 3 : 1.5;
          c.kurven[k].lab.style.opacity = an ? 1 : 0.5;
        }
        c.kl.setPunkt(BT.clamp(c.p.tm, t.min, t.max), c.eTM);
        // Bild
        c.ofen.style.fill = gluehen(c.p.tm);
        c.stopA.setAttribute('stop-color', gluehen(c.p.tm)); c.stopB.setAttribute('stop-color', gluehen(c.p.tv));
        c.therm.setz(c.p.tv / 60);
        c.drahtP.firstChild.style.stroke = t.farbeP; c.drahtM.firstChild.style.stroke = t.farbeM;
        c.drahtP.firstChild.style.strokeWidth = c.drahtM.firstChild.style.strokeWidth = 4;
        BT.setText(c.labP, BT.T(`${t.plus} (+)`, `${t.plus} (+)`));
        BT.setText(c.labM, BT.T(`${t.minus} (−)`, `${t.minus} (−)`));
        BT.setText(c.tmText, 'T_M = ' + grad(c.p.tm));
        BT.setText(c.tvText, 'T_V = ' + grad(c.p.tv));
        BT.setText(c.uText, BT.fmt(c.uth / 1000, 'V'));
        BT.setText(c.fuehlerText, c.p.komp ? BT.T('Fühler → Kompensation', 'sensor → compensation') : BT.T('Fühler ungenutzt', 'sensor not used'));
        c.fuehlerText.style.fill = c.p.komp ? 'var(--akzent)' : '';
        BT.setText(c.anzText, c.ausserhalb ? BT.T('außerhalb', 'out of range') : grad(c.tAnz));
        const f = (v) => BT.fmt(v / 1000, 'V');
        if (c.p.komp) {
          BT.setText(c.zeile1, BT.T(`U_th + E(T_V) = ${f(c.uth)} + ${f(c.eTV)} = ${f(c.uth + c.eTV)}`, `U_th + E(T_V) = ${f(c.uth)} + ${f(c.eTV)} = ${f(c.uth + c.eTV)}`));
          BT.setText(c.zeile2, BT.T('Kompensiert: zeigt die wahre Temperatur', 'Compensated: shows the true temperature'));
        } else {
          BT.setText(c.zeile1, BT.T(`nur U_th = ${f(c.uth)} – nimmt T_V = 0 °C an`, `only U_th = ${f(c.uth)} – assumes T_V = 0 °C`));
          BT.setText(c.zeile2, BT.T(`Fehler: ${BT.fmt(c.tAnz - c.p.tm, 'K')}`, `Error: ${BT.fmt(c.tAnz - c.p.tm, 'K')}`));
        }
        const fehler = c.tAnz - c.p.tm;
        c.anzeige(BT.T('Thermospannung U_th', 'Thermoelectric voltage U_th'), BT.fmt(c.uth / 1000, 'V'));
        c.anzeige(BT.T('Temperaturdifferenz T_M − T_V', 'Temperature difference T_M − T_V'), BT.fmt(c.p.tm - c.p.tv, 'K'));
        c.anzeige(BT.T('Mittlere Empfindlichkeit', 'Mean sensitivity'), Math.abs(c.p.tm - c.p.tv) < 1 ? '–' : BT.fmt(c.uth / 1000 / (c.p.tm - c.p.tv), 'V/K'));
        c.anzeige(BT.T('E(T_V) der Vergleichsstelle', 'E(T_V) of the reference junction'), BT.fmt(c.eTV / 1000, 'V'));
        c.anzeige(BT.T('Angezeigte Temperatur', 'Displayed temperature'), grad(c.tAnz), Math.abs(fehler) > 0.5);
        c.anzeige(BT.T('Messfehler', 'Measuring error'), BT.fmt(fehler, 'K'), Math.abs(fehler) > 0.5);
        c.anzeige(BT.T('Einsatzbereich', 'Range'), c.ausserhalb ? BT.T(`außerhalb (${grad(t.min)} … ${grad(t.max)})`, `outside (${grad(t.min)} … ${grad(t.max)})`) : `${grad(t.min)} … ${grad(t.max)}`, c.ausserhalb);
      },
      update() {},
    }],
  });
})();
