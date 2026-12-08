/* Bauteil: Ultraschallsensor (HC-SR04) */
(() => {
  const K_ZEITLUPE = 100;          // Zeitlupe: 1 ms Wirklichkeit = 0,1 s Animation
  const ZYKLUS = 60;               // Messzyklus in ms (empfohlener Mindestabstand zwischen zwei Messungen)
  const T_BURST0 = 0.25, T_BURST1 = 0.45;   // Sendeimpulse (8 × 40 kHz = 200 µs) in ms nach dem Trigger
  const TIMEOUT = 38;              // Echo-Pin fällt spätestens nach etwa 38 ms, wenn nichts zurückkommt
  const REICHWEITE = 400;          // cm bei einer harten, ebenen Fläche
  const X0 = 142, YT = 100, YR = 160;   // Schallaustritt Sender, Höhe Sender/Empfänger
  const PX_CM = 1.35;              // Maßstab der Szene
  const C_FEST = 343;              // m/s, wie in den meisten Beispielprogrammen fest eingetragen

  const cLuft = (T) => 331.3 + 0.606 * T;            // Schallgeschwindigkeit in Luft
  const zahl = (v, n = 1) => { const s = v.toFixed(n); return BT.sprache === 'en' ? s : s.replace('.', ','); };
  const abstand = (cm) => (cm >= 100 ? zahl(cm / 100, 2) + ' m' : cm + ' cm');
  const ZIELE = {
    wand: { refl: 1, kipp: 0 },
    weich: { refl: 0.3, kipp: 0 },
    schraeg: { refl: 1, kipp: 35 },
  };

  BT.register({
    id: 'ultraschall', name: 'Ultraschallsensor',
    kurz: 'Misst Entfernungen wie eine Fledermaus: Er schickt einen kurzen 40-kHz-Ton los und stoppt die Zeit, bis das Echo zurückkommt.',
    suchwoerter: ['hc-sr04', 'ultraschall', 'abstandssensor', 'entfernung', 'echolot', 'sonar', 'parksensor', 'laufzeit', 'schall', '40 khz', 'jsn-sr04t'],
    symbol(svg) {
      BT.el(svg, 'rect', { x: 18, y: 24, width: 124, height: 56, rx: 5, class: 'symbol' });
      for (const x of [52, 108]) {
        BT.el(svg, 'circle', { cx: x, cy: 52, r: 20, class: 'symbol' });
        BT.el(svg, 'circle', { cx: x, cy: 52, r: 8, class: 'symbol gefuellt' });
      }
      for (const x of [62, 74, 86, 98]) BT.el(svg, 'line', { x1: x, y1: 80, x2: x, y2: 94, class: 'draht' });
      BT.text(svg, 80, 18, ')))', 'klein-beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Ultraschallsensor wie der verbreitete <b>HC-SR04</b> ist ein kleines Modul mit zwei silbernen „Augen“. Das sind zwei <b>Ultraschallwandler</b>: In jedem Becher sitzt eine <a href="#piezo">Piezoscheibe</a> mit einem kleinen Trichter, abgestimmt auf eine Resonanzfrequenz von <b>40 kHz</b> – weit über der Hörgrenze des Menschen (etwa 16 … 20 kHz).</p>
        <ul>
          <li><b>Sender (T, „transmit“):</b> Die Piezoscheibe wird mit 40 kHz angeregt und strahlt einen kurzen Schallimpuls ab.</li>
          <li><b>Empfänger (R, „receive“):</b> Die zweite Scheibe arbeitet umgekehrt wie ein Mikrofon: Das zurückkommende Echo verbiegt sie und erzeugt eine winzige Wechselspannung von wenigen Millivolt.</li>
          <li><b>Elektronik auf der Rückseite:</b> ein kleiner Mikrocontroller oder Logikbaustein, der den Ablauf steuert, ein Treiber (oft ein MAX232-ähnlicher Pegelwandler), der den Sender mit etwa 10 V<sub>ss</sub> ansteuert, und ein mehrstufiger <a href="#opv">Operationsverstärker</a> mit Filter und Komparator für das schwache Echo.</li>
        </ul>
        <p>Nach außen hat das Modul nur vier Anschlüsse: <b>VCC</b> (5 V), <b>Trig</b> (Eingang: Messung starten), <b>Echo</b> (Ausgang: Messergebnis als Impulsdauer) und <b>GND</b>. Wasserdichte Ausführungen wie der JSN-SR04T verwenden nur einen einzigen, gekapselten Wandler, der abwechselnd sendet und hört.</p>`,
      funktion: `
        <p>Das Prinzip ist das <b>Echolot</b> – dasselbe, mit dem sich Fledermäuse orientieren. Eine Messung läuft so ab:</p>
        <ol>
          <li>Der <a href="#mikrocontroller">Mikrocontroller</a> legt den Pin <b>Trig</b> für mindestens <b>10 µs</b> auf high.</li>
          <li>Das Modul sendet daraufhin eine kurze Folge von <b>8 Schwingungen mit 40 kHz</b> (zusammen 200 µs) aus.</li>
          <li>Gleichzeitig schaltet es den Pin <b>Echo</b> auf high und wartet.</li>
          <li>Trifft der Schall auf ein Hindernis, wird ein Teil zurückgeworfen. Sobald der Empfänger das Echo erkennt, fällt Echo wieder auf low.</li>
          <li>Die <b>Dauer des Echo-Impulses</b> ist die Laufzeit des Schalls hin <i>und</i> zurück. Der Mikrocontroller misst sie und rechnet daraus die Entfernung.</li>
        </ol>
        <p>Weil der Schall den Weg zweimal zurücklegt, wird die Laufzeit halbiert: <b>s = c · t / 2</b>. Die <b>Schallgeschwindigkeit c</b> ist dabei keine feste Zahl: In trockener Luft beträgt sie bei 20 °C etwa 343 m/s, bei 0 °C nur 331 m/s, bei 40 °C schon 355 m/s. Wer genau messen will, misst die Lufttemperatur mit (zum Beispiel mit einem <a href="#ntc">NTC</a>) und rechnet c passend aus.</p>
        <p><b>Grenzen</b> – die Animation zeigt sie über die Auswahl „Hindernis“:</p>
        <ul>
          <li><b>Weiche Oberflächen</b> (Vorhänge, Kleidung, Schaumstoff, Pflanzen) schlucken einen Großteil des Schalls. Das Echo ist schwach und wird nur aus der Nähe noch erkannt.</li>
          <li><b>Schräge Flächen</b> wirken wie ein Spiegel: Der Schall wird nach dem Gesetz Einfallswinkel = Ausfallswinkel zur Seite gelenkt und kommt gar nicht zurück. Schon ab etwa 15 … 20° Neigung meldet der HC-SR04 dann „nichts“ oder misst ein anderes, weiter entferntes Ziel über Umwege.</li>
          <li><b>Mindestabstand:</b> Der Sender schwingt nach dem Senden noch kurz nach, und die 200 µs des Pulses entsprechen schon etwa 3,5 cm Weg. Unter etwa 2 cm kommt das Echo zurück, während der Sensor noch „taub“ ist.</li>
          <li><b>Öffnungswinkel:</b> Die Schallkeule ist etwa 15° bis 30° breit. Kleine oder dünne Gegenstände (ein Stuhlbein, ein Draht) werfen zu wenig zurück; zwei Objekte in der Keule lassen sich nicht unterscheiden – gemeldet wird das nächste.</li>
          <li><b>Mehrere Sensoren</b> stören sich gegenseitig, wenn sie gleichzeitig senden; man fragt sie deshalb nacheinander ab.</li>
        </ul>
        <p class="merke">Gemessen wird eine <b>Zeit</b>, nicht direkt eine Länge. Die Genauigkeit hängt deshalb an der Schallgeschwindigkeit – und die hängt vor allem an der Lufttemperatur: etwa 0,17 % Fehler je Kelvin, also rund 1,7 cm auf 1 m bei 10 K Unterschied.</p>`,
      formeln: `
        <span class="formel">s = c · t / 2 &nbsp;&nbsp; (t = Dauer des Echo-Impulses, Weg hin und zurück)</span>
        <span class="formel">c ≈ 331,3 m/s + 0,606 m/(s·K) · ϑ &nbsp;&nbsp; (ϑ = Lufttemperatur in °C)</span>
        <span class="formel">s in cm ≈ t in µs / 58 &nbsp;&nbsp; (Faustformel für 20 °C; 58 µs je Zentimeter Abstand)</span>
        <span class="formel">λ = c / f = 343 m/s / 40 kHz ≈ 8,6 mm &nbsp;&nbsp; (Wellenlänge – kleinere Gegenstände reflektieren schlecht)</span>
        <span class="formel">t<sub>max</sub> = 2 · 4 m / 343 m/s ≈ 23 ms &nbsp;&nbsp; (deshalb höchstens etwa alle 60 ms eine Messung)</span>
        <table>
          <tr><th>Kennwert</th><th>HC-SR04</th><th>US-100</th><th>JSN-SR04T (wasserdicht)</th><th>MaxBotix MB1010</th></tr>
          <tr><td>Versorgung</td><td>5 V, ≈ 15 mA</td><td>2,4 … 5,5 V</td><td>3 … 5,5 V</td><td>2,5 … 5,5 V</td></tr>
          <tr><td>Messbereich</td><td>2 … 400 cm</td><td>2 … 450 cm</td><td>25 … 450 cm</td><td>15 … 645 cm</td></tr>
          <tr><td>Frequenz</td><td>40 kHz</td><td>40 kHz</td><td>40 kHz</td><td>42 kHz</td></tr>
          <tr><td>Öffnungswinkel</td><td>≈ 15° (praktisch bis 30°)</td><td>≈ 15°</td><td>≈ 75°</td><td>breit (≈ 60°)</td></tr>
          <tr><td>Auflösung</td><td>≈ 3 mm</td><td>≈ 1 mm</td><td>≈ 5 mm</td><td>2,5 cm (1 Zoll)</td></tr>
          <tr><td>Ausgang</td><td>Trig/Echo</td><td>Trig/Echo oder UART, Temperaturausgleich</td><td>Trig/Echo</td><td>Analog, PWM, UART</td></tr>
        </table>
        <p class="klein">Richtwerte aus Händler- und Herstellerangaben; sie streuen zwischen Nachbauten. In der Animation: c nach der Formel oben, Reichweite 4 m an einer harten, ebenen Wand, 1,2 m an einer weichen Fläche, Zeitlupe 1 ms ≙ 0,1 s.</p>`,
      anwendungen: `
        <ul>
          <li><b>Einparkhilfe</b> im Auto: mehrere Wandler in der Stoßstange, Piepton schneller, je näher das Hindernis</li>
          <li><b>Roboter und Saugroboter:</b> Hinderniserkennung vor dem Zusammenstoß</li>
          <li><b>Füllstandsmessung</b> in Tanks, Zisternen und Silos – von oben auf die Oberfläche gemessen, berührungslos</li>
          <li><b>Anwesenheit und Zählen:</b> Personen an Türen, Fahrzeuge an Schranken, Pakete auf Förderbändern</li>
          <li><b>Bastelprojekte:</b> elektronisches Maßband, Theremin, berührungsloser Seifenspender, Ampel für den Garagenparkplatz</li>
          <li><b>Verwandte Technik:</b> Echolot und Sonar im Wasser, Ultraschall-Bildgebung in der Medizin (dort mit Megahertz-Frequenzen)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> Er erzeugt den 10-µs-Triggerimpuls und misst die Echo-Dauer mit einem Timer oder mit <code>pulseIn()</code>. Bei 3,3-V-Controllern braucht der 5-V-Echo-Ausgang einen Spannungsteiler aus zwei <a href="#widerstand">Widerständen</a> (z. B. 1 kΩ / 2 kΩ).</li>
          <li><b>Mit <a href="#piezo">Piezo</a>:</b> Sender und Empfänger sind Piezowandler – derselbe Effekt wie im Summer, nur bei 40 kHz und mit Trichter für eine gebündelte Schallkeule.</li>
          <li><b>Mit <a href="#opv">Operationsverstärker</a>:</b> Auf dem Modul verstärken mehrere Stufen das Echo um den Faktor 1000 und mehr; ein Komparator macht daraus die digitale Flanke.</li>
          <li><b>Mit <a href="#ntc">NTC</a> oder einem anderen Temperaturfühler:</b> gleicht die Temperaturabhängigkeit der Schallgeschwindigkeit aus.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> 100 µF direkt an VCC/GND fangen die Stromspitzen beim Senden ab; ohne ihn misst der Sensor an langen Leitungen oft unzuverlässig.</li>
          <li><b>Mit <a href="#servomotor">Servomotor</a>:</b> Auf einem Servo geschwenkt, tastet der Sensor die Umgebung ab wie ein einfaches Radar.</li>
          <li><b>Im Vergleich zu Lichtschranke und <a href="#fototransistor">Fototransistor</a>:</b> Ultraschall misst die Entfernung und sieht auch Glas und durchsichtige Flüssigkeiten, ist aber langsamer und grober.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Echolot: Laufzeit messen, Entfernung berechnen',
      beschreibung: 'Der Mikrocontroller startet mit einem kurzen Trigger-Impuls eine Messung. Der Sender schickt 8 Schwingungen mit 40 kHz los, der Echo-Pin bleibt high, bis das Echo zurück ist. Verschiebe das Hindernis, ändere die Lufttemperatur und probiere eine weiche oder schräge Fläche. Zeitlupe: 1 ms dauert in der Animation 0,1 s.',
      viewBox: '0 0 800 530',
      regler: [
        { id: 'd', label: 'Abstand des Hindernisses', min: 1, max: 450, schritt: 1, wert: 100, format: v => abstand(v) },
        { id: 'T', label: 'Lufttemperatur', min: -20, max: 50, schritt: 1, wert: 20, format: v => BT.fmt(v, '°C') },
        { id: 'ziel', label: 'Hindernis', typ: 'auswahl', wert: 'wand',
          optionen: [['wand', 'harte, ebene Wand'], ['weich', 'weicher Vorhang'], ['schraeg', 'schräge Fläche (35°)']] },
      ],
      setup(c) {
        const s = c.svg;
        c.xt = (t) => 410 + BT.clamp(t, 0, ZYKLUS) / ZYKLUS * 370;   // Zeitachse 0 … 60 ms
        const clipId = 'us-clip-' + Math.random().toString(36).slice(2, 8);
        const defs = BT.el(s, 'defs');
        const cp = BT.el(defs, 'clipPath', { id: clipId });
        BT.el(cp, 'rect', { x: X0, y: 48, width: 800 - X0, height: 174 });
        // ---- Hindernis ----
        c.wand = BT.el(s, 'rect', { y: 45, width: 18, height: 170, rx: 2 });
        BT.hilfe(c.wand, BT.T('Hindernis', 'Obstacle'), () => {
          const z = c.p.ziel;
          return z === 'wand' ? BT.T(`Harte, ebene Fläche in ${BT.fmt(c.p.d / 100, 'm')}: wirft fast den ganzen Schall zurück. Erkannt bis etwa 4 m.`,
            `Hard, flat surface at ${BT.fmt(c.p.d / 100, 'm')}: reflects almost all of the sound. Detected up to about 4 m.`)
            : z === 'weich' ? BT.T(`Weicher Stoff in ${BT.fmt(c.p.d / 100, 'm')}: schluckt etwa 70 % des Schalls. Das schwache Echo reicht nur bis etwa 1,2 m.`,
              `Soft fabric at ${BT.fmt(c.p.d / 100, 'm')}: absorbs about 70 % of the sound. The weak echo only reaches about 1.2 m.`)
              : BT.T('Um 35° geneigte Fläche: Einfallswinkel = Ausfallswinkel – das Echo wird zur Seite gespiegelt und verfehlt den Empfänger.',
                'Surface tilted by 35°: angle of incidence = angle of reflection – the echo is mirrored to the side and misses the receiver.');
        });
        c.wandText = BT.text(s, 0, 40, BT.T('Hindernis', 'Obstacle'), 'klein-beschr', 'end');
        // ---- Schallwellen (Bögen), auf die Szene beschnitten ----
        const wg = BT.el(s, 'g', { 'clip-path': `url(#${clipId})`, class: 'deko' });
        c.boegen = [];
        for (let i = 0; i < 4; i++) c.boegen.push(BT.el(wg, 'path', { fill: 'none', style: 'stroke:var(--kurve1);stroke-width:3;stroke-linecap:round' }));
        // ---- Modul ----
        BT.el(s, 'rect', { x: 40, y: 50, width: 78, height: 160, rx: 4, style: 'fill:#1e4fa8;stroke:var(--draht);stroke-width:1.5' });
        c.sender = BT.el(s, 'rect', { x: 118, y: 78, width: 24, height: 44, rx: 3, class: 'metall', style: 'stroke:var(--draht);stroke-width:1.5' });
        c.empf = BT.el(s, 'rect', { x: 118, y: 138, width: 24, height: 44, rx: 3, class: 'metall', style: 'stroke:var(--draht);stroke-width:1.5' });
        BT.el(s, 'text', { x: 79, y: YT + 5, 'text-anchor': 'middle', style: 'fill:#fff;font-size:15px;font-weight:700' }, 'T');
        BT.el(s, 'text', { x: 79, y: YR + 5, 'text-anchor': 'middle', style: 'fill:#fff;font-size:15px;font-weight:700' }, 'R');
        BT.hilfe(BT.treffer(s, 40, 74, 104, 52), BT.T('Sender (T)', 'Transmitter (T)'),
          () => BT.T(`Piezowandler mit 40 kHz Resonanz. Nach dem Trigger schickt er 8 Schwingungen (200 µs) los. Der Schall läuft bei ${zahl(c.p.T, 0)} °C mit ${zahl(c.c, 1)} m/s.`,
            `Piezo transducer with a 40 kHz resonance. After the trigger it sends out 8 cycles (200 µs). At ${zahl(c.p.T, 0)} °C the sound travels at ${zahl(c.c, 1)} m/s.`));
        BT.hilfe(BT.treffer(s, 40, 134, 104, 52), BT.T('Empfänger (R)', 'Receiver (R)'),
          () => (c.echo ? BT.T(`Hört das Echo nach ${BT.fmt(c.tLauf / 1000, 's')}. Die Spannung der Piezoscheibe beträgt nur Millivolt; ein Verstärker auf dem Modul macht daraus die Flanke am Echo-Pin.`,
            `Hears the echo after ${BT.fmt(c.tLauf / 1000, 's')}. The voltage from the piezo disc is only millivolts; an amplifier on the module turns it into the edge on the echo pin.`)
            : BT.T('Hört gerade kein ausreichend starkes Echo. Nach etwa 38 ms gibt das Modul auf und setzt Echo wieder auf low.',
              'Currently hears no echo that is strong enough. After about 38 ms the module gives up and sets Echo back to low.')));
        BT.text(s, 80, 230, BT.T('T = Sender', 'T = transmitter'), 'klein-beschr');
        BT.text(s, 80, 246, BT.T('R = Empfänger', 'R = receiver'), 'klein-beschr');
        // ---- Maßlinie ----
        c.mass = BT.el(s, 'path', { class: 'deko', style: 'stroke:var(--gedimmt);stroke-width:1.5;fill:none' });
        c.massText = BT.text(s, 300, 258, '', 'beschr');
        c.status = BT.text(s, 470, 280, '', 'beschr');

        // ---- Schaltung: Modul und Mikrocontroller ----
        const pins = { vcc: ['rechts', 0.375], trig: ['rechts', 0.5625], echo: ['rechts', 0.75], gnd: ['rechts', 0.9375] };
        const m = BT.block(s, 30, 300, 130, 160, 'HC-SR04', pins, { titel: BT.T('Ultraschallmodul HC-SR04', 'HC-SR04 ultrasonic module'),
          hilfeText: BT.T('Vier Anschlüsse: VCC (5 V), Trig (Eingang, startet die Messung), Echo (Ausgang, Impulsdauer = Laufzeit) und GND.',
            'Four pins: VCC (5 V), Trig (input, starts the measurement), Echo (output, pulse width = time of flight) and GND.') });
        const pinsU = { vcc: ['links', 0.375], trig: ['links', 0.5625], echo: ['links', 0.75], gnd: ['links', 0.9375] };
        const u = BT.block(s, 250, 300, 100, 160, 'µC', pinsU, { titel: BT.T('Mikrocontroller', 'Microcontroller'),
          hilfeText: () => BT.T(`Gibt den 10-µs-Triggerimpuls aus und misst die Dauer des Echo-Impulses mit einem Timer. Rechnung: s = c · t / 2 = ${c.echo ? BT.fmt(c.sBer / 100, 'm') : '–'}.`,
            `Outputs the 10 µs trigger pulse and measures the width of the echo pulse with a timer. Calculation: s = c · t / 2 = ${c.echo ? BT.fmt(c.sBer / 100, 'm') : '–'}.`) });
        [['vcc', 'VCC', '5V'], ['trig', 'Trig', 'D9'], ['echo', 'Echo', 'D10'], ['gnd', 'GND', 'GND']].forEach(([k, a, b]) => {
          BT.text(s, 154, m[k][1] + 4, BT.T(a, a), 'klein-beschr', 'end');
          BT.text(s, 256, u[k][1] + 4, BT.T(b, b), 'klein-beschr', 'start');
        });
        BT.draht(s, [m.vcc, u.vcc]); BT.draht(s, [m.gnd, u.gnd]);
        c.trigDraht = BT.draht(s, [m.trig, u.trig]);
        c.echoDraht = BT.draht(s, [m.echo, u.echo]);
        BT.hilfe(BT.treffer(s, 175, u.trig[1] - 6, 60, 12), BT.T('Trig-Leitung', 'Trig line'),
          BT.T('Der Mikrocontroller legt sie für mindestens 10 µs auf high – das startet eine Messung. Leuchtet die Leitung, ist sie gerade high.',
            'The microcontroller sets it high for at least 10 µs – this starts a measurement. When the line lights up, it is currently high.'));
        BT.hilfe(BT.treffer(s, 175, u.echo[1] - 6, 60, 12), BT.T('Echo-Leitung', 'Echo line'),
          () => BT.T(`Bleibt so lange high, wie der Schall hin und zurück braucht – gerade ${c.echo ? BT.fmt(c.tLauf / 1000, 's') : BT.T('bis zum Timeout nach 38 ms', 'until the time-out after 38 ms')}.`,
            `Stays high for as long as the sound takes to go there and back – currently ${c.echo ? BT.fmt(c.tLauf / 1000, 's') : 'until the time-out after 38 ms'}.`));

        // ---- Zeitdiagramm eines Messzyklus ----
        const zg = c.zg = BT.el(s, 'g', { class: 'graph' });
        BT.el(zg, 'rect', { x: 410, y: 305, width: 370, height: 180, class: 'graph-flaeche' });
        BT.text(zg, 410, 298, BT.T('Zeitdiagramm eines Messzyklus', 'Time diagram of one measuring cycle'), 'graph-titel', 'start');
        for (let k = 0; k <= 6; k++) {
          const x = c.xt(k * 10);
          if (k > 0 && k < 6) BT.el(zg, 'line', { x1: x, x2: x, y1: 305, y2: 485, class: 'gitter' });
          BT.text(zg, x, 499, String(k * 10), 'achse');
        }
        BT.text(zg, 780, 516, BT.T('t in ms', 't in ms'), 'achse', 'end');
        BT.text(zg, 404, 339, BT.T('Trig', 'Trig'), 'achse', 'end');
        BT.text(zg, 404, 394, BT.T('Schall', 'sound'), 'achse', 'end');
        BT.text(zg, 404, 449, BT.T('Echo', 'Echo'), 'achse', 'end');
        c.kTrig = BT.el(zg, 'polyline', { class: 'kurve kurve2', fill: 'none' });
        c.kBurst = BT.el(zg, 'path', { class: 'kurve kurve1', fill: 'none', style: 'stroke-width:1.5' });
        c.kEcho = BT.el(zg, 'polyline', { class: 'kurve kurve3', fill: 'none' });
        BT.text(zg, 418, 322, BT.T('10 µs', '10 µs'), 'achse', 'start');
        BT.text(zg, 420, 375, BT.T('8 × 40 kHz', '8 × 40 kHz'), 'achse', 'start');
        c.empfText = BT.text(zg, 0, 412, BT.T('Echo empfangen', 'echo received'), 'achse', 'start');
        c.breite = BT.text(zg, 0, 474, '', 'achse');
        c.cursor = BT.el(zg, 'line', { y1: 306, y2: 484, style: 'stroke:var(--akzent2);stroke-width:2;stroke-dasharray:4 3' });
        BT.hilfe(zg, BT.T('Zeitdiagramm', 'Time diagram'),
          () => BT.T(`Oben der Triggerimpuls (10 µs, hier breiter gezeichnet), in der Mitte der gesendete und der empfangene Schall, unten der Echo-Pin. Seine Dauer t = ${c.echo ? BT.fmt(c.tLauf / 1000, 's') : '38 ms (Timeout)'} ist das Messergebnis. Die gestrichelte Linie zeigt, wo die Animation gerade ist.`,
            `Top: the trigger pulse (10 µs, drawn wider here); middle: the transmitted and the received sound; bottom: the echo pin. Its width t = ${c.echo ? BT.fmt(c.tLauf / 1000, 's') : '38 ms (time-out)'} is the measurement result. The dashed line shows where the animation currently is.`));
      },
      aenderung(c) {
        const z = ZIELE[c.p.ziel];
        c.c = cLuft(c.p.T);
        c.D = c.p.d * PX_CM;                                // Abstand in Pixeln
        c.tWeg = 2 * (c.p.d / 100) / c.c * 1000;            // ms hin und zurück
        c.zuNah = c.p.d < 2;
        c.echo = z.kipp === 0 && c.p.d <= REICHWEITE * z.refl && !c.zuNah;
        c.tLauf = c.echo ? c.tWeg : TIMEOUT;                // Dauer des Echo-Impulses in ms
        c.sBer = c.c * c.tLauf / 1000 / 2 * 100;            // cm
        c.sFest = C_FEST * c.tLauf / 1000 / 2 * 100;
        // Hindernis zeichnen (um den Auftreffpunkt gekippt)
        const xw = X0 + c.D;
        c.wand.setAttribute('x', xw.toFixed(1));
        c.wand.setAttribute('transform', `rotate(${z.kipp} ${xw.toFixed(1)} ${YT})`);
        c.wand.style.fill = c.p.ziel === 'weich' ? '#c084fc' : '#64748b';
        c.wandText.setAttribute('x', (xw + 18).toFixed(1));
        // Spiegelquelle für die Reflexion
        const k = z.kipp * Math.PI / 180, n = [-Math.cos(k), -Math.sin(k)];
        const tp = [X0 - xw, 0], dn = tp[0] * n[0] + tp[1] * n[1];
        c.spiegel = [X0 - 2 * dn * n[0], YT - 2 * dn * n[1]];
        const rd = [1 - 2 * n[0] * n[0], -2 * n[0] * n[1]];
        c.winkelRueck = Math.atan2(rd[1], rd[0]);
        c.refl = z.refl;
        // Maßlinie
        c.mass.setAttribute('d', `M ${X0} 236 L ${xw.toFixed(1)} 236 M ${X0} 230 L ${X0} 242 M ${xw.toFixed(1)} 230 L ${xw.toFixed(1)} 242`);
        c.massText.setAttribute('x', BT.clamp(X0 + c.D / 2, 200, 730).toFixed(1));
        BT.setText(c.massText, 'd = ' + abstand(c.p.d));
        BT.setText(c.status, c.zuNah ? BT.T('Unter 2 cm: Das Echo kommt zurück, während der Sender noch nachschwingt', 'Below 2 cm: the echo returns while the transmitter is still ringing')
          : c.echo ? BT.T('Echo erkannt – die Echo-Dauer ist die Laufzeit hin und zurück', 'Echo detected – the echo width is the time there and back')
            : c.p.ziel === 'schraeg' ? BT.T('Schräge Fläche: Das Echo wird weggespiegelt – kein Messwert', 'Tilted surface: the echo is mirrored away – no reading')
              : BT.T('Echo zu schwach – Timeout nach 38 ms, kein Messwert', 'Echo too weak – time-out after 38 ms, no reading'));
        // Zeitdiagramm
        const y = (row, hi) => (row + (hi ? -13 : 10));
        const xT = c.xt(0), xT2 = Math.max(c.xt(0.01), xT + 3);
        c.kTrig.setAttribute('points', [[410, y(335, 0)], [xT + 1, y(335, 0)], [xT + 1, y(335, 1)], [xT2 + 1, y(335, 1)], [xT2 + 1, y(335, 0)], [780, y(335, 0)]].map(p => p.join(',')).join(' '));
        const zack = (t0, t1, a) => {
          const x0 = c.xt(t0), x1 = Math.max(c.xt(t1), x0 + 4);
          let d = `M ${x0.toFixed(1)} 390`;
          for (let i = 0; i < 8; i++) {
            const xa = x0 + (x1 - x0) * (i + 0.5) / 8;
            d += ` L ${xa.toFixed(1)} ${(390 - a).toFixed(1)} L ${xa.toFixed(1)} ${(390 + a).toFixed(1)}`;
          }
          return d + ` L ${x1.toFixed(1)} 390`;
        };
        let d = `M 410 390 ` + zack(T_BURST0, T_BURST1, 12).slice(1);
        const tAn = T_BURST1 + c.tWeg;
        const empfangen = c.echo || (c.zuNah && z.kipp === 0);
        if (empfangen) d += ` L ${c.xt(tAn - 0.2).toFixed(1)} 390 ` + zack(tAn - 0.2, tAn, c.refl < 1 ? 4 : 8).slice(1);
        d += ' L 780 390';
        c.kBurst.setAttribute('d', d);
        c.empfText.style.display = empfangen && !c.zuNah ? '' : 'none';
        c.empfText.setAttribute('x', Math.min(c.xt(tAn) - 2, 690).toFixed(1));
        const xe0 = c.xt(T_BURST1), xe1 = c.xt(T_BURST1 + c.tLauf);
        c.kEcho.setAttribute('points', [[410, y(445, 0)], [xe0, y(445, 0)], [xe0, y(445, 1)], [xe1, y(445, 1)], [xe1, y(445, 0)], [780, y(445, 0)]].map(p => p.map(v => v.toFixed(1)).join(',')).join(' '));
        c.breite.setAttribute('x', BT.clamp((xe0 + xe1) / 2, 450, 740).toFixed(1));
        BT.setText(c.breite, c.echo ? 't = ' + BT.fmt(c.tLauf / 1000, 's') : BT.T('Timeout 38 ms', 'time-out 38 ms'));
        // Anzeigen
        c.anzeige(BT.T('Abstand (eingestellt)', 'Distance (set)'), abstand(c.p.d));
        c.anzeige(BT.T('Schallgeschwindigkeit c', 'Speed of sound c'), zahl(c.c, 1) + ' m/s');
        c.anzeige(BT.T('Echo-Dauer t (hin und zurück)', 'Echo width t (there and back)'), c.echo ? BT.fmt(c.tLauf / 1000, 's') : BT.T('38 ms (Timeout)', '38 ms (time-out)'), !c.echo);
        c.anzeige(BT.T('Entfernung s = c · t / 2', 'Distance s = c · t / 2'), c.echo ? zahl(c.sBer / 100, 3) + ' m' : '–');
        const fehler = c.sFest - c.sBer;
        c.anzeige(BT.T('gerechnet mit festen 343 m/s', 'calculated with a fixed 343 m/s'), c.echo
          ? zahl(c.sFest / 100, 3) + ' m (' + (fehler >= 0 ? '+' : '−') + zahl(Math.abs(fehler), 1) + ' cm)' : '–', c.echo && Math.abs(fehler) >= 1);
        c.anzeige(BT.T('Zustand', 'State'), c.zuNah ? BT.T('zu nah', 'too close') : c.echo ? BT.T('Messung gültig', 'valid reading') : BT.T('kein Echo', 'no echo'), !c.echo);
      },
      update(c) {
        const tz = (c.t * 1000 / K_ZEITLUPE) % ZYKLUS;      // Zeit im Messzyklus in ms
        const pxMs = c.c * PX_CM * 100 / 1000;              // Pixel je Millisekunde Schalllaufzeit
        const breite = 16 * Math.PI / 180;
        c.boegen.forEach((b, i) => {
          const te = T_BURST0 + i * (T_BURST1 - T_BURST0) / 3;
          const r = (tz - te) * pxMs;
          if (r <= 0) { b.setAttribute('d', ''); return; }
          let mx, my, phi, op;
          if (r < c.D) { mx = X0; my = YT; phi = 0; op = 0.9; }
          else {
            if (r > 2 * c.D + 20 && c.p.ziel !== 'schraeg') { b.setAttribute('d', ''); return; }
            if (r > c.D + 900) { b.setAttribute('d', ''); return; }
            [mx, my] = c.spiegel; phi = c.winkelRueck; op = 0.9 * c.refl * (c.echo || c.zuNah || c.p.ziel === 'schraeg' ? 1 : BT.clamp(1 - (r - c.D) / (c.D + 1), 0, 1));
          }
          op *= BT.clamp(1 - r / 1600, 0.25, 1);
          const p1 = [mx + r * Math.cos(phi - breite), my + r * Math.sin(phi - breite)];
          const p2 = [mx + r * Math.cos(phi + breite), my + r * Math.sin(phi + breite)];
          b.setAttribute('d', `M ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`);
          b.style.opacity = op.toFixed(2);
        });
        // Sender leuchtet beim Senden, Empfänger beim Eintreffen des Echos (in Zeitlupe verlängert)
        const tAn = T_BURST1 + c.tWeg;
        c.sender.style.fill = tz < T_BURST1 + 1.5 ? 'var(--kurve1)' : '';
        c.empf.style.fill = c.echo && tz > tAn - 0.2 && tz < tAn + 1.5 ? 'var(--kurve3)' : '';
        const trigHigh = tz < 1, echoHigh = tz > T_BURST1 && tz < T_BURST1 + c.tLauf;
        c.trigDraht.firstChild.style.stroke = trigHigh ? 'var(--kurve2)' : '';
        c.echoDraht.firstChild.style.stroke = echoHigh ? 'var(--kurve3)' : '';
        const xc = c.xt(tz).toFixed(1);
        c.cursor.setAttribute('x1', xc); c.cursor.setAttribute('x2', xc);
        c.anzeige(BT.T('Echo-Pin gerade', 'Echo pin now'), echoHigh ? BT.T('high', 'high') : BT.T('low', 'low'), echoHigh);
      },
    }],
  });

})();
