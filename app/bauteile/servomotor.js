/* Bauteil: Servomotor (Modellbau-Servo, z. B. SG90) */
(() => {
  const TS = 0.18;          // Stillstandsmoment am Abtrieb in N·m (SG90 bei 4,8 V ≈ 1,8 kg·cm)
  const W0 = 10.5;          // Leerlaufdrehzahl am Abtrieb in rad/s (≈ 0,1 s je 60°)
  const J = 3e-4;           // wirksames Trägheitsmoment am Abtrieb in kg·m²
  const MR = 0.01;          // Haftreibung des Getriebes in N·m
  const KP = 8;             // Regelabweichung in Grad, bei der der Regler voll aussteuert
  const TOT = 1;            // Totzone des Reglers in Grad
  const IST = 0.65;         // Blockierstrom in A
  const ZEITLUPE = 4;
  const A = [180, 222];     // Mitte der Abtriebswelle
  const RS = 118;           // Radius der Winkelskala
  const rad = (g) => g * Math.PI / 180;
  const grad = (v) => { const t = (Math.abs(v) < 0.05 ? 0 : v).toFixed(1).replace('-', '−'); return (BT.sprache === 'en' ? t : t.replace('.', ',')) + '°'; };
  const pol = (r, g) => [A[0] + r * Math.cos(rad(g)), A[1] - r * Math.sin(rad(g))];
  const winkelAus = (tp) => (tp - 1) * 180;   // 1 ms → 0°, 1,5 ms → 90°, 2 ms → 180°

  /** Pfeilspitze für das Blockschaltbild (Spitze bei x, y, Richtung dx, dy). */
  const spitze = (s, x, y, dx, dy) => BT.el(s, 'path', { class: 'pfeilspitze', d: `M ${x} ${y} L ${x - 9 * dx - 4 * dy} ${y - 9 * dy + 4 * dx} L ${x - 9 * dx + 4 * dy} ${y - 9 * dy - 4 * dx} Z` });

  BT.register({
    id: 'servomotor', name: 'Servomotor',
    kurz: 'Motor, Getriebe, Potentiometer und Regler in einem Gehäuse: Die Länge eines Steuerpulses legt fest, welchen Winkel der Hebel anfährt und hält.',
    suchwoerter: ['servo', 'servomotor', 'sg90', 'mg996r', 'modellbau', 'rc-servo', 'pwm', 'pulsbreite', 'pulsweite', 'regelkreis', 'regler', 'potentiometer', 'stellmotor', 'ruder', 'roboterarm', 'arduino servo'],
    symbol(svg) {
      BT.draht(svg, [[80, 4], [80, 22]]);
      BT.draht(svg, [[80, 78], [80, 96]]);
      BT.maschineSym(svg, 80, 50, 28, 'M');
      // Stellantrieb mit Rückführung: Pfeil durch den Kreis (relativ zur Mitte gezeichnet)
      BT.el(svg, 'line', { x1: 52, y1: 78, x2: 106, y2: 24, class: 'draht duenn' });
      BT.el(svg, 'path', { d: 'M 110 20 L 99 25 L 105 31 Z', class: 'pfeilspitze' });
    },
    abschnitte: {
      aufbau: `
        <p>Ein Modellbau-Servo wie der verbreitete <b>SG90</b> ist ein kleiner <b>Stellantrieb</b>: In einem Kunststoffgehäuse von etwa 23 × 12 × 29 mm stecken</p>
        <ul>
          <li>ein kleiner <a href="#gleichstrommotor">Gleichstrommotor</a>, der sehr schnell dreht,</li>
          <li>ein mehrstufiges <b>Getriebe</b> (beim SG90 aus Kunststoff, Untersetzung rund 1 : 300), das die Drehzahl stark herabsetzt und das Drehmoment entsprechend vervielfacht,</li>
          <li>ein <a href="#potentiometer">Potentiometer</a>, dessen Achse fest mit der Abtriebswelle verbunden ist – es meldet den tatsächlichen Winkel als Spannung zurück,</li>
          <li>eine kleine <b>Regelelektronik</b> mit Pulsauswertung, Vergleicher und einer <a href="#hbruecke">H-Brücke</a> für den Motor.</li>
        </ul>
        <p>Auf die gezahnte Abtriebswelle steckt man einen <b>Hebel</b> (<i>Servohorn</i>). Angeschlossen wird das Servo über drei Adern: <b>braun</b> = Masse, <b>rot</b> = Versorgung (4,8 … 6 V), <b>orange</b> = Steuersignal. Größere Servos wie der MG996R haben Metallgetriebe und deutlich mehr Kraft; „digitale“ Servos verwenden statt der Analogschaltung einen <a href="#mikrocontroller">Mikrocontroller</a> und regeln schneller und härter.</p>`,
      funktion: `
        <p>Das Steuersignal ist eine Folge von Rechteckpulsen, die sich alle <b>20 ms</b> wiederholen (50 Hz). Nicht die Frequenz, sondern die <b>Pulsbreite</b> trägt die Information: Ein Puls von <b>1 ms</b> bedeutet „ganz nach rechts“ (0°), <b>1,5 ms</b> „Mitte“ (90°), <b>2 ms</b> „ganz nach links“ (180°). Viele Servos verstehen auch 0,5 … 2,5 ms und fahren dann einen größeren Bereich – die genaue Zuordnung schwankt von Typ zu Typ.</p>
        <p>Die Elektronik arbeitet als <b>Regelkreis</b>:</p>
        <ol>
          <li>Die <b>Pulsauswertung</b> wandelt die Pulsbreite in einen <b>Sollwert</b> um.</li>
          <li>Das <b>Potentiometer</b> liefert den <b>Istwert</b>, also den Winkel, an dem der Hebel wirklich steht.</li>
          <li>Der <b>Regler</b> bildet die Differenz, die <b>Regelabweichung</b> e = Soll − Ist.</li>
          <li>Ist e groß, bekommt der Motor über die H-Brücke volle Spannung in die passende Richtung; je kleiner e wird, desto weniger. Innerhalb einer kleinen <b>Totzone</b> (rund 1°) bleibt der Motor aus, damit er nicht ständig hin und her zuckt.</li>
        </ol>
        <p>Drückt eine Last den Hebel weg, wächst die Regelabweichung, und der Regler stemmt sich mit mehr Strom dagegen. Deshalb hält ein Servo seine Lage aktiv – solange Signal und Versorgung anliegen. Bei einem reinen Proportionalregler bleibt dabei eine kleine Abweichung übrig, die mit der Last wächst. Wird die Last größer als das Stillstandsmoment, gibt das Servo nach.</p>
        <p class="merke">Ein Servo braucht <b>kein</b> echtes PWM mit veränderlichem Tastverhältnis, sondern Pulse mit einer bestimmten <b>Länge</b>. Fehlt das Signal, hält ein analoges Servo seine Position nicht mehr. Und: Beim Anfahren und unter Last zieht schon ein kleines SG90 mehrere hundert Milliampere – nicht aus dem 5-V-Pin eines Mikrocontrollerboards versorgen, wenn mehrere Servos laufen.</p>`,
      formeln: `
        <span class="formel">φ<sub>soll</sub> = (t<sub>p</sub> − 1 ms) · 180° / 1 ms &nbsp;&nbsp; (1 ms → 0°, 1,5 ms → 90°, 2 ms → 180°)</span>
        <span class="formel">T = 20 ms &nbsp;&nbsp; f = 1 / T = 50 Hz &nbsp;&nbsp; Tastgrad t<sub>p</sub> / T = 5 … 10 %</span>
        <span class="formel">e = φ<sub>soll</sub> − φ<sub>ist</sub> &nbsp;&nbsp; u<sub>Motor</sub> = K<sub>P</sub> · e &nbsp;&nbsp; (begrenzt auf ± U<sub>B</sub>)</span>
        <span class="formel">M<sub>Abtrieb</sub> = i · η · M<sub>Motor</sub> &nbsp;&nbsp; n<sub>Abtrieb</sub> = n<sub>Motor</sub> / i &nbsp;&nbsp; (i Untersetzung, η Getriebewirkungsgrad)</span>
        <span class="formel">bleibende Abweichung ≈ K<sub>P</sub>⁻¹ · M<sub>Last</sub> / M<sub>Stillstand</sub></span>
        <table>
          <tr><th>Kennwert</th><th>SG90 (Mikroservo)</th><th>MG90S</th><th>MG996R (Standardservo)</th></tr>
          <tr><td>Betriebsspannung</td><td>4,8 … 6 V</td><td>4,8 … 6 V</td><td>4,8 … 7,2 V</td></tr>
          <tr><td>Stellmoment</td><td>≈ 1,8 kg·cm (0,18 N·m)</td><td>≈ 2,2 kg·cm</td><td>≈ 9 … 11 kg·cm</td></tr>
          <tr><td>Stellzeit für 60°</td><td>≈ 0,1 s</td><td>≈ 0,1 s</td><td>≈ 0,17 s</td></tr>
          <tr><td>Stellbereich</td><td>≈ 180°</td><td>≈ 180°</td><td>≈ 120 … 180°</td></tr>
          <tr><td>Getriebe</td><td>Kunststoff</td><td>Metall</td><td>Metall</td></tr>
          <tr><td>Strom (Leerlauf / blockiert)</td><td>≈ 10 mA / ≈ 0,5 … 0,7 A</td><td>≈ 10 mA / ≈ 0,7 A</td><td>≈ 10 mA / ≈ 2,5 A</td></tr>
          <tr><td>Masse</td><td>9 g</td><td>13 g</td><td>55 g</td></tr>
        </table>
        <p class="klein">Richtwerte nach Händlerangaben, die bei Billig-Servos stark streuen. In der Animation: Stillstandsmoment 0,18 N·m, 0,1 s je 60°, Regler voll ausgesteuert ab 8° Abweichung, Totzone 1°. Die Bewegung läuft 4-mal langsamer.</p>`,
      anwendungen: `
        <ul>
          <li><b>Modellbau</b>: Ruder von Flugzeugen und Booten, Lenkung von RC-Autos, Gasgestänge</li>
          <li><b>Robotik</b>: Gelenke von Roboterarmen, Laufrobotern und Greifern; Kameraschwenks (Pan-Tilt)</li>
          <li><b>Basteln mit Mikrocontrollern</b>: Zeiger, Schranken, Klappen, Weichen der Modellbahn – mit der Arduino-Bibliothek „Servo“ in wenigen Zeilen</li>
          <li><b>Industrie</b>: „Servomotor“ heißt dort jeder geregelte Antrieb mit Positionsgeber, meist ein <a href="#bldc">bürstenloser Motor</a> mit Drehgeber und eigenem Umrichter – das Prinzip ist dasselbe</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> erzeugt die Steuerpulse per Timer; ein Ausgang reicht für ein Servo. Wichtig ist die gemeinsame Masse von Servo und Controller.</li>
          <li><b>Mit <a href="#ne555">NE555</a>:</b> kann als einfacher Pulsgeber dienen – ein Potentiometer verstellt die Pulsbreite und damit direkt den Winkel.</li>
          <li><b>Mit <a href="#potentiometer">Potentiometer</a>:</b> steckt als Istwertgeber im Servo; seine Abnutzung führt bei alten Servos zum Zittern.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a> und <a href="#elko">Elko</a>:</b> eigene 5-V-Versorgung mit kräftigem Puffer-Elko (z. B. 470 µF), sonst bricht beim Anlaufen die Spannung ein und der Controller startet neu.</li>
          <li><b>Mit <a href="#gleichstrommotor">Gleichstrommotor</a> und <a href="#hbruecke">H-Brücke</a>:</b> sind die Bauteile, aus denen das Servo innen besteht.</li>
          <li><b>Im Vergleich zum <a href="#schrittmotor">Schrittmotor</a>:</b> Das Servo kennt seine Lage (Rückmeldung) und korrigiert sie, kann aber nur einen begrenzten Winkel fahren; der Schrittmotor dreht endlos, weiß aber nicht, ob er Schritte verloren hat.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Pulsbreite rein, Winkel raus – der Regelkreis im Servo',
      beschreibung: 'Stelle die Pulsbreite des Steuersignals ein (oben rechts das Zeitdiagramm: ein Puls alle 20 ms). Der Regler vergleicht den Sollwinkel aus der Pulsbreite mit dem Istwinkel vom Potentiometer und treibt den Motor, bis der Hebel steht. Mit einer Last am Hebel bleibt eine kleine Abweichung; ist die Last größer als das Stellmoment, gibt das Servo nach. Ohne Signal hält es die Lage nicht. Die Bewegung läuft 4-mal langsamer.',
      viewBox: '0 0 800 500',
      regler: [
        { id: 'tp', label: 'Pulsbreite t_p', min: 1, max: 2, schritt: 0.01, wert: 1.5, format: (v) => BT.fmt(v / 1000, 's') },
        { id: 'ML', label: 'Last am Hebel', min: 0, max: 0.25, schritt: 0.01, wert: 0, format: (v) => BT.fmt(v, 'N·m') },
        { id: 'signal', label: 'Steuersignal', typ: 'schalter', wert: true, an: 'liegt an', aus: 'fehlt' },
      ],
      setup(c) {
        const s = c.svg;
        c.phi = 30; c.w = 0; c.u = 0;
        // Winkelskala
        const skala = BT.el(s, 'g');
        BT.el(skala, 'path', { d: `M ${A[0] + RS} ${A[1]} A ${RS} ${RS} 0 0 0 ${A[0] - RS} ${A[1]}`, class: 'deko', style: 'stroke:var(--gedimmt);stroke-width:1.5;fill:none' });
        for (let g = 0; g <= 180; g += 15) {
          const [x1, y1] = pol(RS, g), [x2, y2] = pol(RS - (g % 45 ? 6 : 12), g);
          BT.el(skala, 'path', { d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`, class: 'deko', style: 'stroke:var(--gedimmt);stroke-width:1.5' });
          if (g % 45 === 0) { const [tx, ty] = pol(RS + 26, g); BT.text(skala, tx, ty + 5, g + '°', 'klein-beschr'); }
        }
        BT.hilfe(BT.treffer(s, A[0] - RS - 30, A[1] - RS - 22, 2 * RS + 60, 30), BT.T('Winkelskala', 'Angle scale'),
          () => BT.T(`0° bei 1 ms, 90° bei 1,5 ms, 180° bei 2 ms. Das orange Dreieck markiert den Sollwinkel (${Math.round(winkelAus(c.p.tp))}°), der Hebel zeigt den Istwinkel (${Math.round(c.phi)}°).`,
            `0° at 1 ms, 90° at 1.5 ms, 180° at 2 ms. The orange triangle marks the target angle (${Math.round(winkelAus(c.p.tp))}°), the arm shows the actual angle (${Math.round(c.phi)}°).`));
        c.soll = BT.el(s, 'path', { class: 'deko', style: 'fill:var(--akzent2)' });
        // Gehäuse des Servos
        BT.el(s, 'rect', { x: 70, y: 236, width: 220, height: 14, rx: 3, style: 'fill:#1e40af;opacity:.85' });
        const koerper = BT.el(s, 'rect', { x: 98, y: 204, width: 164, height: 96, rx: 8, style: 'fill:#2563eb;stroke:#1e3a8a;stroke-width:2' });
        for (const x of [80, 280]) BT.el(s, 'circle', { cx: x, cy: 243, r: 4, style: 'fill:var(--karte)' });
        BT.hilfe(koerper, BT.T('Servo SG90', 'Servo SG90'), BT.T('Im Gehäuse: Gleichstrommotor, Kunststoffgetriebe (≈ 1 : 300), Potentiometer an der Abtriebswelle und die Regelelektronik. Anschluss: braun = Masse, rot = 5 V, orange = Signal.',
          'Inside the housing: DC motor, plastic gearbox (≈ 1 : 300), potentiometer on the output shaft and the control electronics. Connection: brown = ground, red = 5 V, orange = signal.'));
        BT.text(s, 214, 284, 'SG90', 'beschr').setAttribute('style', 'fill:#fff');
        // Kabel (braun, rot, orange)
        [['#78350f', 270], ['#dc2626', 277], ['#f97316', 284]].forEach(([f, y]) => BT.el(s, 'path', { d: `M 98 ${y} L 50 ${y} L 40 ${y + 14}`, class: 'deko', style: `stroke:${f};stroke-width:4;fill:none` }));
        BT.text(s, 60, 318, 'Kabel', 'klein-beschr');
        // Hebel
        c.hebel = BT.el(s, 'path', { style: 'fill:var(--karte);stroke:var(--draht);stroke-width:2' });
        BT.hilfe(c.hebel, BT.T('Hebel (Servohorn)', 'Arm (servo horn)'), () => BT.T(`Sitzt auf der Abtriebswelle. Istwinkel ${Math.round(c.phi)}°, Sollwinkel ${Math.round(winkelAus(c.p.tp))}°${c.p.ML > 0 ? `, eine Last von ${BT.fmt(c.p.ML, 'N·m')} drückt ihn in Richtung 0°` : ''}.`,
          `Sits on the output shaft. Actual angle ${Math.round(c.phi)}°, target angle ${Math.round(winkelAus(c.p.tp))}°${c.p.ML > 0 ? `, a load of ${BT.fmt(c.p.ML, 'N·m')} pushes it towards 0°` : ''}.`));
        BT.el(s, 'circle', { cx: A[0], cy: A[1], r: 7, style: 'fill:#e5e7eb;stroke:var(--draht);stroke-width:1.5' });
        c.lastPfeil = BT.el(s, 'path', { class: 'deko', style: 'fill:#dc2626' });
        // Blockschaltbild des Regelkreises
        BT.text(s, 380, 28, 'Im Servo: Regelkreis', 'graph-titel', 'start');
        const blk = (x, y, b, z1, z2, titel, text) => {
          const o = BT.block(s, x, y, b, 46, '', {}, { titel, hilfeText: text });
          BT.text(s, x + b / 2, y + (z2 ? 19 : 28), z1, 'klein-beschr');
          if (z2) BT.text(s, x + b / 2, y + 35, z2, 'klein-beschr');
          return o;
        };
        blk(392, 48, 92, 'Puls-', 'auswertung', BT.T('Pulsauswertung', 'Pulse decoder'),
          () => BT.T(`Misst die Länge jedes Pulses (gerade ${BT.fmt(c.p.tp / 1000, 's')}) und macht daraus den Sollwert ${Math.round(winkelAus(c.p.tp))}°.`, `Measures the length of each pulse (currently ${BT.fmt(c.p.tp / 1000, 's')}) and turns it into the target value ${Math.round(winkelAus(c.p.tp))}°.`));
        blk(524, 48, 122, 'Regler', 'e = Soll − Ist', BT.T('Regler (Vergleicher)', 'Controller (comparator)'),
          () => BT.T(`Bildet die Regelabweichung e = ${Math.round(c.e || 0)}° und gibt dem Motor eine Spannung proportional dazu (begrenzt). In der Totzone unter 1° bleibt der Motor aus.`, `Forms the control error e = ${Math.round(c.e || 0)}° and gives the motor a voltage proportional to it (limited). Within the dead band below 1° the motor stays off.`));
        blk(680, 48, 96, 'H-Brücke', '', BT.T('Motortreiber (H-Brücke)', 'Motor driver (H-bridge)'),
          () => BT.T(`Polt die Motorspannung je nach Vorzeichen von e um. Gerade ${Math.round(100 * Math.abs(c.u || 0))} % ${c.u > 0.01 ? 'vorwärts' : c.u < -0.01 ? 'rückwärts' : '(aus)'}.`, `Reverses the motor voltage according to the sign of e. Currently ${Math.round(100 * Math.abs(c.u || 0))} % ${c.u > 0.01 ? 'forwards' : c.u < -0.01 ? 'backwards' : '(off)'}.`));
        blk(536, 150, 100, 'Getriebe', '1 : 300', BT.T('Getriebe', 'Gearbox'), BT.T('Setzt die hohe Motordrehzahl etwa 300-fach herab und vervielfacht so das Drehmoment. Abtriebswelle, Hebel und Potentiometer drehen sich gemeinsam.', 'Reduces the high motor speed about 300 times and so multiplies the torque. Output shaft, arm and potentiometer turn together.'));
        blk(392, 150, 92, 'Potentio-', 'meter', BT.T('Potentiometer (Istwert)', 'Potentiometer (actual value)'),
          () => BT.T(`Seine Achse ist die Abtriebswelle. Der Schleifer liefert eine Spannung proportional zum Istwinkel – gerade ${Math.round(c.phi)}°. Das ist die Rückmeldung im Regelkreis.`, `Its spindle is the output shaft. The wiper delivers a voltage proportional to the actual angle – right now ${Math.round(c.phi)}°. This is the feedback in the control loop.`));
        const m = BT.maschineSym(s, 728, 173, 24, 'M', { gleich: true, titel: BT.T('Gleichstrommotor', 'DC motor'),
          hilfeText: () => BT.T(`Kleiner, schneller Motor. Strom gerade ${BT.fmt(c.I || 0, 'A')} – beim Stellen und unter Last viel, im Stillstand ohne Last fast nichts.`, `Small, fast motor. Current right now ${BT.fmt(c.I || 0, 'A')} – a lot while moving or under load, almost nothing at rest without load.`) });
        // Signalfluss (Pfeile)
        BT.draht(s, [[344, 71], [392, 71]]); spitze(s, 392, 71, 1, 0);
        BT.text(s, 338, 67, 'Signal', 'klein-beschr', 'end');
        BT.text(s, 338, 81, 'vom µC', 'klein-beschr', 'end');
        BT.draht(s, [[484, 71], [524, 71]]); spitze(s, 524, 71, 1, 0);
        BT.draht(s, [[646, 71], [680, 71]]); spitze(s, 680, 71, 1, 0);
        BT.draht(s, [[728, 94], m.oben]); spitze(s, m.oben[0], m.oben[1], 0, 1);
        BT.el(s, 'path', { d: 'M 704 173 L 645 173', class: 'deko', style: 'stroke:var(--draht);stroke-width:5;fill:none' });
        BT.el(s, 'path', { d: 'M 704 173 L 645 173', class: 'deko', style: 'stroke:var(--karte);stroke-width:2;fill:none' });
        spitze(s, 636, 173, -1, 0);
        BT.text(s, 670, 162, 'Welle', 'klein-beschr');
        BT.el(s, 'path', { d: 'M 536 173 L 493 173', class: 'deko', style: 'stroke:var(--draht);stroke-width:5;fill:none' });
        BT.el(s, 'path', { d: 'M 536 173 L 493 173', class: 'deko', style: 'stroke:var(--karte);stroke-width:2;fill:none' });
        spitze(s, 484, 173, -1, 0);
        BT.draht(s, [[438, 150], [438, 124], [585, 124], [585, 94]]); spitze(s, 585, 94, 0, -1);
        BT.text(s, 512, 118, 'Istwert', 'klein-beschr', 'middle');
        BT.text(s, 504, 64, 'Soll', 'klein-beschr');
        // Steuersignal
        c.kl = new BT.Kennlinie(s, { x: 400, y: 270, b: 372, h: 62, xmin: 0, xmax: 25, ymin: 0, ymax: 6, n: 1000,
          titel: BT.T('Steuersignal (Periode 20 ms)', 'Control signal (period 20 ms)'), xname: BT.T('t in ms', 't in ms'), yname: BT.T('U in V', 'U in V'), fn: () => 0,
          hilfe: BT.T('Alle 20 ms kommt ein Puls mit 5 V. Seine Länge t_p (1 … 2 ms) ist der Befehl für den Winkel; die Pause dazwischen spielt keine Rolle. Der Punkt markiert das Pulsende.',
            'Every 20 ms there is a 5 V pulse. Its length t_p (1 … 2 ms) is the command for the angle; the gap in between does not matter. The dot marks the end of the pulse.') });
        c.tpText = BT.text(s, 0, 304, '', 'klein-beschr', 'start');
        BT.text(s, 394, 285, '5', 'achse', 'end');
        BT.text(s, 394, 333, '0', 'achse', 'end');
        for (const t of [0, 10, 20]) BT.text(s, 400 + 372 * t / 25, 347, String(t), 'achse');
        // Winkel über der Zeit
        c.graph = new BT.Zeitgraph(s, { x: 60, y: 392, b: 712, h: 84, spanne: 6, ymin: 0, ymax: 180, ymaxText: '180°', yminText: '0°',
          titel: BT.T('Winkel über der Zeit (Zeitlupe 4×)', 'Angle over time (slow motion 4×)'),
          kurven: [{ klasse: 'kurve2', name: BT.T('Sollwinkel', 'target angle') }, { klasse: 'kurve1', name: BT.T('Istwinkel', 'actual angle') }] });
      },
      aenderung(c) {
        const tp = c.p.tp, an = c.p.signal;
        c.kl.setFn(t => (an && (((t - 2) % 20) + 20) % 20 < tp ? 5 : 0));
        c.kl.setPunkt(2 + tp, an ? 5 : 0);
        c.tpText.setAttribute('x', (c.kl.xp(2 + tp) + 10).toFixed(1));
        BT.setText(c.tpText, an ? BT.T(`t_p = ${BT.fmt(tp / 1000, 's')} → ${Math.round(winkelAus(tp))}°`, `t_p = ${BT.fmt(tp / 1000, 's')} → ${Math.round(winkelAus(tp))}°`) : BT.T('kein Signal', 'no signal'));
        const [x1, y1] = pol(RS + 2, winkelAus(tp)), ux = Math.cos(rad(winkelAus(tp))), uy = -Math.sin(rad(winkelAus(tp)));
        c.soll.setAttribute('d', `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${(x1 + 12 * ux - 6 * uy).toFixed(1)} ${(y1 + 12 * uy + 6 * ux).toFixed(1)} L ${(x1 + 12 * ux + 6 * uy).toFixed(1)} ${(y1 + 12 * uy - 6 * ux).toFixed(1)} Z`);
        c.soll.style.opacity = an ? 1 : 0.25;
      },
      update(c, dt) {
        const soll = winkelAus(c.p.tp), ML = c.p.ML;
        const tReal = dt / ZEITLUPE, n = 20, h = tReal / n;
        for (let k = 0; k < n; k++) {
          const e = soll - c.phi;
          let u = 0;
          if (c.p.signal && Math.abs(e) > TOT) u = BT.clamp(e / KP, -1, 1);
          c.u = u;
          // Moment des Motors (am Abtrieb), Last zieht Richtung 0°
          let M = TS * (u - c.w / W0) - ML;
          if (Math.abs(c.w) < 1e-3 && Math.abs(M) <= MR) { c.w = 0; continue; }
          M -= MR * Math.sign(c.w || M);
          c.w += M / J * h;
          c.phi += c.w * h * 180 / Math.PI;
          if (c.phi < -3) { c.phi = -3; c.w = Math.max(0, c.w); }        // mechanischer Anschlag
          if (c.phi > 183) { c.phi = 183; c.w = Math.min(0, c.w); }
        }
        c.e = soll - c.phi;
        c.I = 0.008 + IST * Math.abs(c.u - c.w / W0);
        // Hebel zeichnen
        const g = rad(c.phi), ux = Math.cos(g), uy = -Math.sin(g), nx = -uy, ny = ux;
        const L = 96, b0 = 13, b1 = 6;
        const p = (l, q) => `${(A[0] + ux * l + nx * q).toFixed(1)} ${(A[1] + uy * l + ny * q).toFixed(1)}`;
        c.hebel.setAttribute('d', `M ${p(-14, -b0)} L ${p(L, -b1)} A ${b1} ${b1} 0 0 0 ${p(L, b1)} L ${p(-14, b0)} A ${b0} ${b0} 0 0 0 ${p(-14, -b0)} Z`);
        if (ML > 0) {
          // Lastpfeil am Hebelende, quer zum Hebel in Richtung kleinerer Winkel
          const ex = A[0] + ux * (L - 6), ey = A[1] + uy * (L - 6);
          const lg = 14 + 60 * ML;
          const tx = Math.sin(g), ty = Math.cos(g);   // Richtung abnehmender Winkel (im Uhrzeigersinn)
          const sx = ex + tx * lg, sy = ey + ty * lg;
          c.lastPfeil.setAttribute('d', `M ${(ex + tx * 4 - ty * 2.5).toFixed(1)} ${(ey + ty * 4 + tx * 2.5).toFixed(1)} L ${(sx - tx * 9 - ty * 2.5).toFixed(1)} ${(sy - ty * 9 + tx * 2.5).toFixed(1)} L ${(sx - tx * 9 - ty * 7).toFixed(1)} ${(sy - ty * 9 + tx * 7).toFixed(1)} L ${sx.toFixed(1)} ${sy.toFixed(1)} L ${(sx - tx * 9 + ty * 7).toFixed(1)} ${(sy - ty * 9 - tx * 7).toFixed(1)} L ${(sx - tx * 9 + ty * 2.5).toFixed(1)} ${(sy - ty * 9 - tx * 2.5).toFixed(1)} L ${(ex + tx * 4 + ty * 2.5).toFixed(1)} ${(ey + ty * 4 - tx * 2.5).toFixed(1)} Z`);
        } else c.lastPfeil.setAttribute('d', '');
        c.graph.add(c.t, [c.p.signal ? soll : NaN, BT.clamp(c.phi, 0, 180)].map(v => (isFinite(v) ? v : 0)));
        const nachgeben = c.p.signal && ML > TS;
        c.anzeige(BT.T('Pulsbreite t_p', 'Pulse width t_p'), c.p.signal ? BT.fmt(c.p.tp / 1000, 's') : BT.T('kein Signal', 'no signal'), !c.p.signal);
        c.anzeige(BT.T('Tastgrad t_p / 20 ms', 'Duty cycle t_p / 20 ms'), c.p.signal ? BT.T(BT.fmt(c.p.tp / 20 * 100, '%'), BT.fmt(c.p.tp / 20 * 100, '%')) : '0 %');
        c.anzeige(BT.T('Sollwinkel', 'Target angle'), c.p.signal ? Math.round(soll) + '°' : '–');
        c.anzeige(BT.T('Istwinkel (Potentiometer)', 'Actual angle (potentiometer)'), Math.round(c.phi) + '°');
        c.anzeige(BT.T('Regelabweichung e', 'Control error e'), c.p.signal ? grad(c.e) : '–', c.p.signal && Math.abs(c.e) > 3);
        c.anzeige(BT.T('Motorspannung (Anteil)', 'Motor voltage (share)'), Math.round(100 * c.u) + ' %');
        c.anzeige(BT.T('Stromaufnahme', 'Current draw'), BT.fmt(c.I, 'A'), c.I > 0.3);
        c.anzeige(BT.T('Zustand', 'State'), !c.p.signal ? BT.T('ohne Signal – hält nicht', 'no signal – does not hold')
          : nachgeben ? BT.T('Last zu groß – gibt nach', 'load too high – gives way')
            : Math.abs(c.w) > 0.05 ? BT.T('fährt', 'moving') : BT.T('hält die Lage', 'holding position'), !c.p.signal || nachgeben);
      },
    }],
  });
})();
