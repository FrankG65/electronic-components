/* Bauteil: Beschleunigungssensor (MEMS) */
(() => {
  const G = 9.81, F0 = 5000, W0 = 2 * Math.PI * F0;      // Eigenfrequenz der echten Struktur ≈ 5 kHz
  const XG = G / (W0 * W0);                               // Auslenkung je g: ≈ 9,9 nm
  const C0 = 100e-15, D0 = 1.3e-6;                        // Kapazität je Seite in Ruhe, Spaltbreite
  const WV = 2 * Math.PI * 4, ZETA = 0.4;                 // Einschwingen in der Animation (verlangsamt)
  const SCHWELLE = 6;                                     // Crash-Erkennung in der Animation (g)
  const ff = (C) => BT.T((C * 1e15).toFixed(2).replace('.', ','), (C * 1e15).toFixed(2)) + ' fF';
  const F = (t) => BT.T(t, t);                            // zusammengesetzter Text, schon in der richtigen Sprache
  const gTxt = (a, d = 2) => BT.T(a.toFixed(d).replace('.', ',').replace('-', '−'), a.toFixed(d).replace('-', '−')) + ' g';

  // Feder als Zickzack zwischen x1 und x2 auf Höhe y
  const feder = (x1, x2, y, n = 7, a = 9) => {
    let d = `M ${x1.toFixed(1)} ${y}`;
    const l = (x2 - x1) / (n + 1);
    for (let i = 0; i < n; i++) d += ` L ${(x1 + l * (i + 0.5) + l / 2).toFixed(1)} ${i % 2 ? y + a : y - a}`;
    return d + ` L ${x2.toFixed(1)} ${y}`;
  };

  BT.register({
    id: 'beschleunigung', name: 'Beschleunigungssensor (MEMS)',
    kurz: 'Eine winzige Masse an Federn auf dem Chip: Ihre Verschiebung verändert zwei Kondensatoren gegenläufig – so spürt das Handy Neigung, Schritte und Stöße.',
    suchwoerter: ['accelerometer', 'beschleunigung', 'mems', 'mpu-6050', 'mpu6050', 'adxl345', 'lis3dh', 'neigung', 'lagesensor', 'gyroskop', 'imu', 'schrittzähler', 'airbag'],
    symbol(svg) {
      BT.el(svg, 'rect', { x: 36, y: 16, width: 72, height: 68, rx: 6, class: 'symbol' });
      BT.el(svg, 'rect', { x: 60, y: 40, width: 24, height: 20, rx: 2, class: 'metall' });
      BT.el(svg, 'path', { d: 'M 44 50 l 4 -5 l 4 10 l 4 -10 l 4 5', class: 'draht duenn', fill: 'none' });
      BT.el(svg, 'path', { d: 'M 84 50 l 4 -5 l 4 10 l 4 -10 l 4 5', class: 'draht duenn', fill: 'none' });
      BT.text(svg, 72, 32, 'a', 'beschr');
      BT.text(svg, 72, 78, 'MEMS', 'klein-beschr');
      BT.draht(svg, [[108, 50], [134, 50]]);
    },
    abschnitte: {
      aufbau: `
        <p>Ein MEMS-Beschleunigungssensor (<b>MEMS</b> = mikro-elektro-mechanisches System) ist eine bewegliche Mechanik, die direkt aus dem Silizium eines Chips geätzt ist. Kernstück ist eine <b>seismische Masse</b> – eine Siliziumplatte von einigen Zehntel Millimetern –, die an dünnen, gefalteten <b>Federn</b> hängt. Die Federn sind an <b>Ankern</b> mit dem Substrat verbunden; die Masse selbst schwebt wenige Mikrometer über dem Boden.</p>
        <p>An der Masse sitzen viele feine Finger, die wie ein <b>Kamm</b> zwischen feststehende Finger greifen. Die festen Finger gehören zu zwei getrennten Elektroden E<sub>1</sub> und E<sub>2</sub>. Zwischen den Fingern liegen Spalte von nur 1 bis 2 µm. So entstehen zwei Kondensatoren C<sub>1</sub> (Masse – E<sub>1</sub>) und C<sub>2</sub> (Masse – E<sub>2</sub>) von je etwa 100 fF (0,1 pF).</p>
        <p>Neben der Mechanik sitzt im selben Gehäuse ein <b>ASIC</b> (anwendungsspezifischer Schaltkreis) mit Messverstärker, A/D-Wandler, Filter und digitaler Schnittstelle. Für drei Raumachsen gibt es drei solche Strukturen; ein <b>IMU</b>-Baustein wie der MPU-6050 enthält zusätzlich ein dreiachsiges Gyroskop (Drehratensensor).</p>`,
      funktion: `
        <p>Wird der Chip beschleunigt, „bleibt die Masse zurück“: Ihre Trägheit verschiebt sie gegenüber dem Rahmen, bis die Federkraft die Trägheitskraft ausgleicht. Die Auslenkung ist proportional zur Beschleunigung – nach dem Federgesetz x = m · a / k. Bei einer Eigenfrequenz von etwa 5 kHz sind das nur rund <b>10 nm je g</b>, etwa ein Hundertstel des Spalts.</p>
        <p>Weil die Masse zwischen zwei Elektroden sitzt, wird ein Spalt kleiner und der andere größer: C<sub>1</sub> steigt, C<sub>2</sub> sinkt. Diese Anordnung heißt <b>Differentialkondensator</b>. Die Elektronik legt an E<sub>1</sub> und E<sub>2</sub> gegenphasige Rechteckspannungen und misst, wie viel Ladung auf der Masse übrig bleibt. Sind beide Kondensatoren gleich, heben sich die Ladungen auf; jede Verschiebung erzeugt ein Signal mit Vorzeichen. Störungen wie Temperatur oder Alterung wirken auf beide Kondensatoren gleich und fallen heraus.</p>
        <p>Auch die <b>Erdanziehung</b> wirkt auf die Masse: Ein ruhender Sensor misst 1 g in Richtung „nach oben“ (die Gegenkraft der Unterlage). Liegt das Handy flach, zeigt die z-Achse +1 g und x und y zeigen 0; kippt man es, verteilt sich das 1 g auf die Achsen. Aus diesen Anteilen berechnet das Telefon den <b>Neigungswinkel</b>: a<sub>x</sub> = 1 g · sin(Neigung).</p>
        <p class="merke">Ein Beschleunigungssensor kann Erdanziehung und echte Beschleunigung nicht unterscheiden – er misst immer die Summe. Im freien Fall zeigen alle Achsen 0 g. Das nutzen Festplatten und Notebooks, um vor dem Aufprall die Schreibköpfe zu parken.</p>
        <p>Der <b>Messbereich</b> lässt sich bei digitalen Sensoren umschalten. Ein kleiner Bereich (±2 g) löst fein auf und eignet sich für Neigung und Schritte; bei Stößen ist er schnell übersteuert. Für Aufpralle braucht man ±16 g oder mehr – Crash-Sensoren im Airbag-Steuergerät messen bis ±100 g und mehr.</p>`,
      formeln: `
        <span class="formel">Federgesetz: x = m · a / k = a / ω₀² &nbsp;&nbsp; (ω₀ = 2π · f₀ = √(k/m))</span>
        <span class="formel">Plattenkondensator: C = ε₀ · A / d</span>
        <span class="formel">Differentialkondensator: C<sub>1</sub> = ε₀ · A / (d₀ − x) &nbsp;·&nbsp; C<sub>2</sub> = ε₀ · A / (d₀ + x)</span>
        <span class="formel">für kleine x: (C<sub>1</sub> − C<sub>2</sub>) / (C<sub>1</sub> + C<sub>2</sub>) ≈ x / d₀ &nbsp;&nbsp; (linear in a)</span>
        <span class="formel">Neigung: a<sub>x</sub> = g · sin(α) &nbsp;→&nbsp; α = arcsin(a<sub>x</sub> / g) &nbsp;&nbsp; (g ≈ 9,81 m/s²)</span>
        <span class="formel">Rohwert (16 Bit): Wert = a · 32768 / Messbereich &nbsp;&nbsp; (±2 g → 16384 LSB/g)</span>
        <table>
          <tr><th>Typ</th><th>Achsen</th><th>Messbereich</th><th>Auflösung / Schnittstelle</th><th>Besonderheit</th></tr>
          <tr><td>MPU-6050</td><td>3 + 3 Gyro</td><td>±2 / 4 / 8 / 16 g</td><td>16 Bit, I²C</td><td>Bastlerklassiker (GY-521), mit Gyroskop</td></tr>
          <tr><td>ADXL345</td><td>3</td><td>±2 / 4 / 8 / 16 g</td><td>bis 13 Bit (≈ 4 mg/LSB), I²C oder SPI</td><td>Tipp- und Freifallerkennung eingebaut</td></tr>
          <tr><td>LIS3DH</td><td>3</td><td>±2 / 4 / 8 / 16 g</td><td>bis 12 Bit, I²C oder SPI</td><td>sehr sparsam (ab 2 µA)</td></tr>
          <tr><td>ADXL335</td><td>3</td><td>±3 g</td><td>analog, 300 mV/g</td><td>Ausgangsspannung direkt an den A/D-Wandler</td></tr>
          <tr><td>Crash-Sensor (Airbag)</td><td>1 … 2</td><td>±50 … ±480 g</td><td>digital, Fahrzeugbus</td><td>sicherheitszertifiziert</td></tr>
        </table>
        <p class="klein">In der Animation: f₀ = 5 kHz (≈ 9,9 nm/g), d₀ = 1,3 µm, C₀ = 100 fF je Seite, Rohwerte wie beim MPU-6050. Bewegung der Masse stark vergrößert, das Einschwingen stark verlangsamt dargestellt.</p>`,
      anwendungen: `
        <ul>
          <li><b>Smartphone und Tablet:</b> Display dreht sich mit (Hoch-/Querformat), Spiele mit Neigungssteuerung, Wasserwaage</li>
          <li><b>Schrittzähler und Fitnessarmband:</b> Jeder Schritt erzeugt einen kurzen Beschleunigungsstoß, der gezählt wird</li>
          <li><b>Airbag und Gurtstraffer:</b> Crash-Sensoren erkennen den Aufprall in wenigen Millisekunden</li>
          <li><b>Fahrdynamik:</b> ESP, Überschlagerkennung, Neigungssensor der Alarmanlage</li>
          <li><b>Drohnen und Roboter:</b> zusammen mit dem Gyroskop zur Lageregelung (IMU)</li>
          <li><b>Schutz und Überwachung:</b> Freifallerkennung in Notebooks, Schwingungsmessung an Maschinen, Erdbebenmelder</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> Die Messung beruht auf zwei winzigen Plattenkondensatoren, deren Plattenabstand sich ändert.</li>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> liest die Rohwerte über I²C oder SPI, rechnet sie in g um und wertet sie aus (Neigungswinkel, Schritte, Stoß). Ein Interrupt-Ausgang meldet Ereignisse wie Tippen oder freien Fall.</li>
          <li><b>Mit <a href="#adwandler">A/D-Wandler</a>:</b> Analoge Typen wie der ADXL335 liefern eine Spannung, die ein A/D-Wandler digitalisiert.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a>:</b> Die meisten Module arbeiten mit 3,3 V; Breakout-Platinen bringen dafür einen kleinen Regler und Pegelwandler mit.</li>
          <li><b>Mit <a href="#piezo">Piezo</a>:</b> Piezoelektrische Beschleunigungsaufnehmer messen hohe Frequenzen (Schwingungen, Körperschall), aber keine statische Beschleunigung – also auch keine Neigung.</li>
          <li><b>Mit <a href="#servomotor">Servomotor</a>:</b> Neigung messen und mit dem Servo ausgleichen ergibt eine einfache Stabilisierung (Kamera-Gimbal).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Seismische Masse und Differentialkondensator',
      beschreibung: 'Kippe das Gerät oder beschleunige es. Die Masse auf dem Chip verschiebt sich gegen die Federn, ein Spalt wird enger, der andere weiter: C₁ und C₂ ändern sich gegenläufig. Probiere auch Gehen (Schrittzähler) und einen Aufprall mit verschiedenen Messbereichen.',
      viewBox: '0 0 800 520',
      regler: [
        { id: 'w', label: 'Neigung des Geräts', min: -90, max: 90, schritt: 1, wert: 30, einheit: '°' },
        { id: 'az', label: 'Zusätzliche Beschleunigung in x', min: -4, max: 4, schritt: 0.1, wert: 0,
          format: (v) => gTxt(v, 1) },
        { id: 'bew', label: 'Bewegung', typ: 'auswahl', wert: 'ruhe', optionen: [['ruhe', 'Gerät ruht'], ['gehen', 'Gehen (Schrittzähler)']] },
        { id: 'stoss', label: 'Aufprall', typ: 'knopf', text: 'Stoß auslösen' },
        { id: 'bereich', label: 'Messbereich', typ: 'auswahl', wert: '2', optionen: [['2', '±2 g'], ['4', '±4 g'], ['8', '±8 g'], ['16', '±16 g']] },
      ],
      setup(c) {
        const s = c.svg;
        c.am = Math.sin(c.p.w * Math.PI / 180) + c.p.az; c.vm = 0;
        c.stossT = -9; c.schritte = 0; c.scharf = true; c.crashBis = -9;
        // ---- Gerät mit Messachse ----
        const PX = 150, PY = 170;
        BT.text(s, PX, 30, BT.T('Gerät mit Sensor', 'Device with sensor'), 'beschr');
        c.handy = BT.el(s, 'g');
        BT.el(c.handy, 'rect', { x: PX - 32, y: PY - 60, width: 64, height: 120, rx: 10, class: 'symbol' });
        BT.el(c.handy, 'rect', { x: PX - 26, y: PY - 48, width: 52, height: 92, rx: 3, class: 'flaeche' });
        c.inhalt = BT.el(c.handy, 'g');
        BT.el(c.inhalt, 'rect', { x: PX - 16, y: PY - 26, width: 32, height: 6, rx: 2, style: 'fill:var(--akzent)' });
        BT.el(c.inhalt, 'rect', { x: PX - 16, y: PY - 14, width: 24, height: 4, rx: 2, style: 'fill:var(--gedimmt)' });
        BT.el(c.inhalt, 'rect', { x: PX - 16, y: PY - 6, width: 28, height: 4, rx: 2, style: 'fill:var(--gedimmt)' });
        BT.el(c.inhalt, 'path', { d: `M ${PX - 8} ${PY + 22} L ${PX} ${PY + 8} L ${PX + 8} ${PY + 22} Z`, style: 'fill:var(--akzent)' });
        BT.el(c.handy, 'rect', { x: PX - 5, y: PY - 3, width: 10, height: 6, rx: 1, style: 'fill:var(--akzent2)' });
        BT.el(c.handy, 'line', { x1: PX + 5, y1: PY, x2: PX + 56, y2: PY, style: 'stroke:var(--akzent2);stroke-width:2.5' });
        BT.pfeil(c.handy, PX + 60, PY, 1, 0, 10, 5).style.fill = 'var(--akzent2)';
        c.xText = BT.text(s, 0, 0, 'x', 'beschr');
        c.xText.style.fill = 'var(--akzent2)';
        BT.hilfe(BT.treffer(s, PX - 70, PY - 70, 140, 140), BT.T('Gerät (Handy)', 'Device (phone)'),
          () => BT.T(`Um ${BT.fmt(c.p.w, '°')} gekippt. Der Sensor (orange) misst entlang der kurzen Seite (Achse x). Von der Erdanziehung kommt dort 1 g · sin(${BT.fmt(c.p.w, '°')}) = ${gTxt(Math.sin(c.p.w * Math.PI / 180))} an. Das Display steht gerade im ${c.quer ? 'Querformat' : 'Hochformat'}.`,
            `Tilted by ${BT.fmt(c.p.w, '°')}. The sensor (orange) measures along the short side (axis x). Gravity contributes 1 g · sin(${BT.fmt(c.p.w, '°')}) = ${gTxt(Math.sin(c.p.w * Math.PI / 180))} there. The display is currently in ${c.quer ? 'landscape' : 'portrait'} mode.`));
        BT.el(s, 'line', { x1: 272, y1: 120, x2: 272, y2: 196, class: 'draht' });
        BT.pfeil(s, 272, 208, 0, 1, 12, 6);
        BT.text(s, 284, 170, 'g', 'beschr', 'start');
        BT.hilfe(BT.treffer(s, 258, 114, 40, 100), BT.T('Erdanziehung', 'Gravity'),
          BT.T('Zieht senkrecht nach unten. Ein ruhender Sensor misst sie als 1 g „nach oben“ (die Gegenkraft der Unterlage) – verteilt auf seine Achsen, je nach Neigung.',
            'Pulls straight down. A sensor at rest measures it as 1 g “upwards” (the reaction force of the support) – shared between its axes according to the tilt.'));
        c.lageText = BT.text(s, PX, 270, '', 'klein-beschr');
        // ---- MEMS-Struktur von oben ----
        BT.text(s, 555, 20, BT.T('MEMS-Struktur von oben (Bewegung stark vergrößert)', 'MEMS structure from above (motion greatly magnified)'), 'beschr');
        const M = [480, 530, 580, 630], MY = 165;
        const e1 = BT.el(s, 'g'), e2 = BT.el(s, 'g');
        BT.el(e1, 'rect', { x: 455, y: 40, width: 200, height: 10, rx: 2, style: 'fill:var(--kurve1)' });
        BT.el(e2, 'rect', { x: 455, y: 280, width: 200, height: 10, rx: 2, style: 'fill:var(--kurve2)' });
        for (const m of M) {
          BT.el(e1, 'rect', { x: m - 21, y: 50, width: 6, height: 75, style: 'fill:var(--kurve1)' });
          BT.el(e2, 'rect', { x: m + 15, y: 205, width: 6, height: 75, style: 'fill:var(--kurve2)' });
        }
        BT.text(s, 447, 49, 'E_1', 'beschr', 'end');
        BT.text(s, 447, 289, 'E_2', 'beschr', 'end');
        BT.hilfe(BT.treffer(s, 426, 36, 232, 92), BT.T('Feste Elektrode E_1', 'Fixed electrode E_1'),
          () => BT.T(`Ihre Finger stehen jeweils links neben einem Finger der Masse. Spalt gerade ${BT.fmt(c.spalt1, 'm')} – je enger, desto größer C_1 = ${ff(c.C1)}.`,
            `Each of its fingers sits to the left of a finger of the mass. Gap currently ${BT.fmt(c.spalt1, 'm')} – the narrower, the larger C_1 = ${ff(c.C1)}.`));
        BT.hilfe(BT.treffer(s, 426, 202, 232, 92), BT.T('Feste Elektrode E_2', 'Fixed electrode E_2'),
          () => BT.T(`Ihre Finger stehen jeweils rechts neben einem Finger der Masse. Spalt gerade ${BT.fmt(c.spalt2, 'm')} – C_2 = ${ff(c.C2)}. C_1 und C_2 ändern sich immer gegenläufig.`,
            `Each of its fingers sits to the right of a finger of the mass. Gap currently ${BT.fmt(c.spalt2, 'm')} – C_2 = ${ff(c.C2)}. C_1 and C_2 always change in opposite directions.`));
        // Anker und Federn
        BT.el(s, 'rect', { x: 360, y: 145, width: 20, height: 40, rx: 3, style: 'fill:var(--gedimmt)' });
        BT.el(s, 'rect', { x: 730, y: 145, width: 20, height: 40, rx: 3, style: 'fill:var(--gedimmt)' });
        c.federL = BT.el(s, 'path', { style: 'stroke:var(--metall);stroke-width:2.5;fill:none;stroke-linejoin:round' });
        c.federR = BT.el(s, 'path', { style: 'stroke:var(--metall);stroke-width:2.5;fill:none;stroke-linejoin:round' });
        BT.text(s, 420, 202, BT.T('Feder', 'Spring'), 'klein-beschr');
        BT.text(s, 690, 202, BT.T('Feder', 'Spring'), 'klein-beschr');
        BT.text(s, 370, 136, BT.T('Anker', 'Anchor'), 'klein-beschr');
        BT.hilfe(BT.treffer(s, 356, 128, 104, 80), BT.T('Anker und Feder', 'Anchor and spring'),
          () => BT.T(`Der Anker ist fest mit dem Substrat verbunden, die gefaltete Siliziumfeder hält die Masse. Sie wird gerade um ${BT.fmt(Math.abs(c.xPhys), 'm')} verformt – rund ${Math.round(Math.abs(c.xPhys) / D0 * 100)} % des Spalts.`,
            `The anchor is firmly attached to the substrate; the folded silicon spring holds the mass. It is currently deformed by ${BT.fmt(Math.abs(c.xPhys), 'm')} – about ${Math.round(Math.abs(c.xPhys) / D0 * 100)} % of the gap.`));
        BT.hilfe(BT.treffer(s, 650, 128, 104, 80), BT.T('Feder und Anker', 'Spring and anchor'),
          BT.T('Zwei Federn halten die Masse beidseitig. Ihre Steifigkeit k und die Masse m bestimmen die Eigenfrequenz f₀ = √(k/m)/(2π) – beim echten Sensor einige Kilohertz.',
            'Two springs hold the mass on both sides. Their stiffness k and the mass m set the natural frequency f₀ = √(k/m)/(2π) – a few kilohertz in a real sensor.'));
        // bewegliche Masse mit Kammfingern
        c.masse = BT.el(s, 'g');
        BT.el(c.masse, 'rect', { x: 460, y: 135, width: 190, height: 60, rx: 4, class: 'metall' });
        for (const m of M) {
          BT.el(c.masse, 'rect', { x: m - 3, y: 60, width: 6, height: 75, class: 'metall' });
          BT.el(c.masse, 'rect', { x: m - 3, y: 195, width: 6, height: 75, class: 'metall' });
        }
        BT.text(c.masse, 555, MY + 5, BT.T('seismische Masse', 'proof mass'), 'beschr');
        BT.hilfe(BT.treffer(s, 460, 135, 190, 60), BT.T('Seismische Masse', 'Proof mass'),
          () => BT.T(`Hängt frei an den Federn und bleibt wegen ihrer Trägheit zurück. Bei ${gTxt(c.am)} verschiebt sie sich um ${BT.fmt(Math.abs(c.xPhys), 'm')} nach ${c.xPhys < 0 ? 'links' : 'rechts'} (≈ 9,9 nm je g).`,
            `Hangs freely on the springs and lags behind because of its inertia. At ${gTxt(c.am)} it shifts by ${BT.fmt(Math.abs(c.xPhys), 'm')} to the ${c.xPhys < 0 ? 'left' : 'right'} (≈ 9.9 nm per g).`));
        c.c1Text = BT.text(s, 664, 49, '', 'klein-beschr', 'start');
        c.c2Text = BT.text(s, 664, 289, '', 'klein-beschr', 'start');
        c.dirText = BT.text(s, 555, 316, '', 'klein-beschr');
        // ---- Ersatzschaltbild: Differentialkondensator ----
        BT.text(s, 150, 316, BT.T('Ersatzschaltbild', 'Equivalent circuit'), 'klein-beschr');
        BT.zweipol(s, 'C', 100, 336, 100, 400, { halb: 18, hilfe: [BT.T('Kondensator C_1', 'Capacitor C_1'), ''],
          hilfeText: () => BT.T(`Zwischen Elektrode E_1 und der Masse: ${ff(c.C1)}.`, `Between electrode E_1 and the mass: ${ff(c.C1)}.`) });
        BT.zweipol(s, 'C', 100, 400, 100, 464, { halb: 18, hilfe: [BT.T('Kondensator C_2', 'Capacitor C_2'), ''],
          hilfeText: () => BT.T(`Zwischen der Masse und Elektrode E_2: ${ff(c.C2)}.`, `Between the mass and electrode E_2: ${ff(c.C2)}.`) });
        for (const y of [336, 464]) BT.el(s, 'circle', { cx: 100, cy: y, r: 4, class: 'knoten', style: 'fill:var(--karte);stroke:var(--draht);stroke-width:2' });
        BT.text(s, 112, 340, 'E_1', 'klein-beschr', 'start');
        BT.text(s, 112, 468, 'E_2', 'klein-beschr', 'start');
        BT.text(s, 82, 373, 'C_1', 'beschr', 'end');
        BT.text(s, 82, 437, 'C_2', 'beschr', 'end');
        BT.knoten(s, 100, 400);
        const asic = BT.block(s, 170, 372, 120, 56, 'ASIC', { ein: ['links', 0.5] },
          { titel: BT.T('Auswerte-ASIC', 'Readout ASIC'),
            hilfeText: () => BT.T(`Legt an E_1 und E_2 gegenphasige Rechteckspannungen und misst die Ladung, die auf der Masse übrig bleibt. Sie ist proportional zu C_1 − C_2 = ${Math.round((c.C1 - c.C2) * 1e18)} aF. Daraus werden über A/D-Wandler und Filter ${gTxt(c.aus)} (Rohwert ${c.roh}).`,
              `Applies antiphase square waves to E_1 and E_2 and measures the charge left on the mass. It is proportional to C_1 − C_2 = ${Math.round((c.C1 - c.C2) * 1e18)} aF. A/D converter and filter turn this into ${gTxt(c.aus)} (raw value ${c.roh}).`) });
        BT.draht(s, [[100, 400], asic.ein]);
        BT.text(s, 135, 416, BT.T('Masse', 'mass'), 'klein-beschr');
        BT.text(s, 230, 446, BT.T('→ I²C: a in g', '→ I²C: a in g'), 'klein-beschr');
        // ---- Zeitverlauf ----
        c.graph = new BT.Zeitgraph(s, { x: 360, y: 356, b: 410, h: 120, spanne: 6, ymin: -10, ymax: 10, ymaxText: '+10 g', yminText: '−10 g',
          kurven: [{ klasse: 'kurve1', name: BT.T('Ausgabe a_x', 'Output a_x') }],
          hilfe: BT.T('Ausgabewert des Sensors über der Zeit. Die gestrichelten Linien sind die Grenzen des Messbereichs: Darüber bleibt die Ausgabe am Anschlag stehen (übersteuert).',
            'Sensor output over time. The dashed lines are the limits of the measuring range: beyond them the output sticks at the limit (overloaded).') });
        c.grenzO = BT.el(c.graph.g, 'line', { x1: 360, x2: 770, class: 'nulllinie', style: 'stroke:var(--kurve2)' });
        c.grenzU = BT.el(c.graph.g, 'line', { x1: 360, x2: 770, class: 'nulllinie', style: 'stroke:var(--kurve2)' });
      },
      aenderung(c, was) {
        if (was === 'stoss') c.stossT = c.t + 0.05;
        const r = parseFloat(c.p.bereich), sichtbar = r < 10;
        for (const [l, v] of [[c.grenzO, r], [c.grenzU, -r]]) {
          const y = c.graph.yp(v).toFixed(1);
          l.setAttribute('y1', y); l.setAttribute('y2', y); l.style.display = sichtbar ? '' : 'none';
        }
        c.handy.setAttribute('transform', `rotate(${-c.p.w} 150 170)`);
        const a = -c.p.w * Math.PI / 180;
        c.xText.setAttribute('x', (150 + 76 * Math.cos(a)).toFixed(1));
        c.xText.setAttribute('y', (170 + 76 * Math.sin(a) + 5).toFixed(1));
        c.statisch = Math.sin(c.p.w * Math.PI / 180) + c.p.az;
        if (c.xPhys === undefined) this.rechne(c);
      },
      rechne(c) {
        const r = parseFloat(c.p.bereich);
        c.xPhys = -c.am * XG;                                       // Masse bleibt zurück: Auslenkung gegen a
        c.C1 = C0 * D0 / (D0 + c.xPhys); c.C2 = C0 * D0 / (D0 - c.xPhys);
        c.spalt1 = D0 + c.xPhys; c.spalt2 = D0 - c.xPhys;
        c.aus = BT.clamp(c.am, -r, r);
        c.roh = BT.clamp(Math.round(c.aus * 32768 / r), -32768, 32767);
      },
      update(c, dt) {
        const n = 8, h = dt / n, r = parseFloat(c.p.bereich);
        for (let i = 0; i < n; i++) {
          const t = c.t - dt + (i + 1) * h;
          let a = c.statisch;
          if (c.p.bew === 'gehen') a += 0.55 * Math.pow(Math.max(0, Math.sin(2 * Math.PI * 1.8 * t)), 2) - 0.14;
          a += -12 * Math.exp(-Math.pow((t - c.stossT) / 0.06, 2));
          const acc = WV * WV * (a - c.am) - 2 * ZETA * WV * c.vm;   // Masse-Feder-Dämpfer (verlangsamt)
          c.vm += acc * h; c.am += c.vm * h;
        }
        this.rechne(c);
        // Schrittzähler: Spitze über dem Ruhewert
        const d = c.am - c.statisch;
        if (c.p.bew === 'gehen') {
          if (c.scharf && d > 0.25) { c.schritte++; c.scharf = false; }
          if (d < 0.05) c.scharf = true;
        }
        if (c.aus <= -SCHWELLE || c.aus >= SCHWELLE) c.crashBis = c.t + 2;
        // Bild: Masse verschieben (vergrößert, am Anschlag begrenzt), Federn nachziehen
        const xb = -10 * Math.tanh(c.am / 2.5);
        c.masse.setAttribute('transform', `translate(${xb.toFixed(2)} 0)`);
        c.federL.setAttribute('d', feder(380, 460 + xb, 165));
        c.federR.setAttribute('d', feder(650 + xb, 730, 165));
        BT.setText(c.c1Text, 'C_1 = ' + ff(c.C1));
        BT.setText(c.c2Text, 'C_2 = ' + ff(c.C2));
        BT.setText(c.dirText, Math.abs(c.am) < 0.02 ? BT.T('Masse in Mittellage: C_1 = C_2', 'Mass centred: C_1 = C_2')
          : c.am > 0 ? BT.T('Masse nach links: Spalt zu E_1 enger → C_1 > C_2', 'Mass to the left: gap to E_1 narrower → C_1 > C_2')
            : BT.T('Masse nach rechts: Spalt zu E_2 enger → C_2 > C_1', 'Mass to the right: gap to E_2 narrower → C_2 > C_1'));
        c.graph.add(c.t, [c.aus]);
        // Display drehen: ab 0,7 g in x auf Querformat
        c.quer = Math.abs(c.aus) > 0.7;
        const dreh = c.quer ? (c.aus > 0 ? 90 : -90) : 0;
        c.inhalt.setAttribute('transform', `rotate(${dreh} 150 170)`);
        BT.setText(c.lageText, c.quer ? BT.T('Display: Querformat', 'Display: landscape') : BT.T('Display: Hochformat', 'Display: portrait'));
        const neig = Math.asin(BT.clamp(c.aus, -1, 1)) * 180 / Math.PI;
        const voll = Math.abs(c.am) > r;
        c.anzeige(BT.T('Beschleunigung a_x (Ausgabe)', 'Acceleration a_x (output)'), F(gTxt(c.aus) + (voll ? BT.T(' – übersteuert!', ' – overloaded!') : '')), voll);
        c.anzeige(BT.T('Rohwert (16 Bit)', 'Raw value (16 bit)'), String(c.roh).replace('-', '−') + ' LSB');
        c.anzeige(BT.T('Auslenkung der Masse', 'Displacement of the mass'), BT.fmt(c.xPhys, 'm'));
        c.anzeige(BT.T('Kapazität C_1', 'Capacitance C_1'), ff(c.C1));
        c.anzeige(BT.T('Kapazität C_2', 'Capacitance C_2'), ff(c.C2));
        c.anzeige('C_1 − C_2', BT.T(`${Math.round((c.C1 - c.C2) * 1e18)} aF`, `${Math.round((c.C1 - c.C2) * 1e18)} aF`).replace('-', '−'));
        c.anzeige(BT.T('Berechnete Neigung', 'Calculated tilt'), Math.abs(c.aus) <= 1.0001 ? BT.fmt(neig, '°') : '–');
        c.anzeige(BT.T('Schritte', 'Steps'), String(c.schritte));
        c.anzeige(BT.T('Crash-Erkennung (ab 6 g)', 'Crash detection (from 6 g)'), c.t < c.crashBis ? BT.T('Aufprall erkannt!', 'impact detected!') : BT.T('kein Aufprall', 'no impact'), c.t < c.crashBis);
      },
    }],
  });
})();
