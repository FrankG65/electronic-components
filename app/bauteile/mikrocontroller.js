/* Bauteil: Mikrocontroller */
(() => {
  const RV = 220;          // Vorwiderstand der LED
  const UF = 2.0;          // Durchlassspannung der roten LED
  const RPU = 10000;       // Pull-up-Widerstand
  // Drei verbreitete Chips mit ihren Kennwerten für die Animation
  const CHIPS = {
    uno: { name: 'ATmega328P', brett: 'Arduino Uno', U: 5, takt: 16e6, ein: 2, aus: 13, pinE: 'D2', pinA: 'D13', iEmpf: 0.02, iMax: 0.04 },
    pico: { name: 'RP2040', brett: 'Raspberry Pi Pico', U: 3.3, takt: 133e6, ein: 14, aus: 15, pinE: 'GP14', pinA: 'GP15', iEmpf: 0.004, iMax: 0.012 },
    esp: { name: 'ESP32', brett: 'ESP32-DevKit', U: 3.3, takt: 240e6, ein: 4, aus: 2, pinE: 'GPIO4', pinA: 'GPIO2', iEmpf: 0.02, iMax: 0.04 },
  };
  // Programmzeilen: Code und Kommentar; Laufzeit in der Animation (Zeitlupe)
  const zeilen = (k) => [
    ['void setup() {', '', 0.3],
    [`  pinMode(${k.ein}, INPUT);`, BT.T('// Taster', '// button'), 0.7],
    [`  pinMode(${k.aus}, OUTPUT);`, BT.T('// LED', '// LED'), 0.7],
    ['}', '', 0.3],
    ['void loop() {', '', 0.3],
    [`  if (digitalRead(${k.ein}) == LOW) {`, BT.T('// gedrückt?', '// pressed?'), 0.8],
    [`    digitalWrite(${k.aus}, HIGH);`, BT.T('// LED an', '// LED on'), 0.7],
    ['    delay(500);', BT.T('// warten', '// wait'), 1.4],
    [`    digitalWrite(${k.aus}, LOW);`, BT.T('// LED aus', '// LED off'), 0.7],
    ['    delay(500);', BT.T('// warten', '// wait'), 1.4],
    ['  }', '', 0.3],
    ['}', BT.T('// von vorn', '// repeat'), 0.3],
  ];
  const ZY = 72, ZD = 23;   // erste Codezeile und Zeilenabstand

  /** Masse-Symbol (DIN EN 60617-2) – lokal, die Bibliothek hat keins. Anschluss oben bei (x, y). */
  const masse = (s, x, y, titel, text) => {
    const g = BT.el(s, 'g', { class: 'sym-masse' });
    BT.el(g, 'line', { x1: x - 14, y1: y, x2: x + 14, y2: y, class: 'draht dick' });
    for (let i = 0; i < 4; i++) BT.el(g, 'line', { x1: x - 9 + i * 7, y1: y + 2, x2: x - 15 + i * 7, y2: y + 10, class: 'draht duenn' });
    BT.anschluss(g, x, y);
    BT.hilfe(BT.treffer(g, x - 16, y - 4, 32, 18), titel, text);
    return g;
  };

  BT.register({
    id: 'mikrocontroller', name: 'Mikrocontroller',
    kurz: 'Ein ganzer kleiner Computer auf einem Chip: Er liest Taster und Sensoren ein und schaltet nach seinem Programm LEDs, Motoren und Relais.',
    suchwoerter: ['mikrocontroller', 'microcontroller', 'µc', 'mcu', 'arduino', 'atmega328p', 'rp2040', 'raspberry pi pico', 'esp32', 'gpio', 'pull-up', 'programm', 'firmware'],
    symbol(svg) {
      BT.el(svg, 'rect', { x: 38, y: 14, width: 64, height: 72, rx: 6, class: 'symbol' });
      BT.text(svg, 70, 46, 'µC', 'beschr');
      BT.text(svg, 70, 66, 'CPU', 'klein-beschr');
      for (const y of [26, 42, 58, 74]) { BT.draht(svg, [[38, y], [20, y]]); BT.draht(svg, [[102, y], [120, y]]); }
    },
    abschnitte: {
      aufbau: `
        <p>Ein Mikrocontroller (kurz <b>µC</b> oder <b>MCU</b>, <i>microcontroller unit</i>) enthält auf einem einzigen Chip alles, was ein kleiner Computer braucht:</p>
        <ul>
          <li>einen <b>Prozessorkern</b> (CPU), der Befehl für Befehl abarbeitet – getaktet mit 16 MHz bis 240 MHz,</li>
          <li><b>Flash-Speicher</b> für das Programm; er behält seinen Inhalt auch ohne Strom,</li>
          <li><b>Arbeitsspeicher</b> (RAM) für Variablen – nur wenige Kilobyte, verliert seinen Inhalt beim Abschalten,</li>
          <li><b>Ein-/Ausgänge</b> (GPIO, <i>general purpose input/output</i>): Anschlüsse, die das Programm als Eingang oder Ausgang benutzt,</li>
          <li><b>Timer</b> für genaue Zeiten und <a href="#adwandler">PWM</a>-Signale,</li>
          <li>einen <a href="#adwandler">AD-Wandler</a> (ADC), der Spannungen in Zahlen verwandelt,</li>
          <li>Schnittstellen wie UART, I²C und SPI, um mit Sensoren und anderen Chips zu sprechen.</li>
        </ul>
        <p>Im Gegensatz zum Prozessor eines PCs braucht ein Mikrocontroller kaum Bauteile drumherum: Versorgung, ein Stützkondensator, oft ein <a href="#quarz">Quarz</a> für den Takt – fertig. Er kostet je nach Typ zwischen 50 Cent und wenigen Euro und steckt in Waschmaschinen, Fernbedienungen, Autos und Spielzeug, meist zu Dutzenden.</p>
        <p>Bekannte Vertreter: der <b>ATmega328P</b> im Arduino Uno (8 Bit, 16 MHz, 5 V), der <b>RP2040</b> im Raspberry Pi Pico (zwei 32-Bit-Kerne, 133 MHz, 3,3 V) und der <b>ESP32</b> (zwei Kerne, 240 MHz, mit WLAN und Bluetooth).</p>`,
      funktion: `
        <p>Nach dem Einschalten holt sich die CPU den ersten Befehl aus dem Flash, führt ihn aus, holt den nächsten – immer weiter, millionenfach pro Sekunde. Ein Arduino-Programm besteht aus zwei Teilen: <code>setup()</code> läuft einmal beim Start und stellt die Anschlüsse ein, <code>loop()</code> läuft danach endlos immer wieder.</p>
        <p>Jeder Anschluss kann <b>Eingang</b> oder <b>Ausgang</b> sein – das legt das Programm mit <code>pinMode()</code> fest:</p>
        <ul>
          <li>Als <b>Ausgang</b> verbindet der Chip den Pin innen entweder mit der Versorgung (HIGH, z. B. 5 V) oder mit Masse (LOW, 0 V). Er wirkt dann wie ein kleiner Umschalter, der Strom liefern oder aufnehmen kann.</li>
          <li>Als <b>Eingang</b> ist der Pin sehr hochohmig und misst nur, ob die Spannung über oder unter einer Schwelle liegt (beim ATmega328P etwa 0,6 · U<sub>B</sub> bzw. 0,3 · U<sub>B</sub>).</li>
        </ul>
        <p class="merke">Ein offener Eingang „schwebt“: Er fängt Störungen auf und liefert zufällig HIGH oder LOW. Deshalb braucht jeder Taster einen <b>Pull-up-Widerstand</b> (z. B. 10 kΩ nach Plus). Er hält den Eingang auf HIGH, solange der Taster offen ist; drückt man, zieht der Taster den Pin nach Masse auf LOW. Viele Chips haben einen solchen Widerstand eingebaut, der sich mit <code>INPUT_PULLUP</code> zuschalten lässt.</p>
        <p>Jeder Ausgang verträgt nur wenig Strom: beim ATmega328P 20 mA empfohlen und 40 mA als absolute Grenze, beim RP2040 je nach Einstellung 2 bis 12 mA. Eine <a href="#led">LED</a> braucht deshalb immer einen <b>Vorwiderstand</b>, und Motoren oder <a href="#relais">Relais</a> schaltet man über einen <a href="#transistor">Transistor</a> oder <a href="#mosfet">MOSFET</a>.</p>
        <p>Das Programm fragt den Taster nur ab, wenn es an der Zeile mit <code>digitalRead()</code> vorbeikommt („Polling“). Während <code>delay()</code> wartet die CPU nur und bemerkt nichts. Für schnelle Reaktionen gibt es <b>Interrupts</b>: Ein Ereignis am Pin unterbricht das Programm sofort.</p>`,
      formeln: `
        <span class="formel">Vorwiderstand der LED: &nbsp; R<sub>V</sub> = (U<sub>B</sub> − U<sub>F</sub>) / I<sub>LED</sub> &nbsp;&nbsp; (5 V, rote LED, 15 mA → 200 Ω)</span>
        <span class="formel">Strom durch den Pull-up bei gedrücktem Taster: &nbsp; I = U<sub>B</sub> / R<sub>pu</sub> &nbsp;&nbsp; (5 V / 10 kΩ = 0,5 mA)</span>
        <span class="formel">Dauer eines Befehls: &nbsp; t = 1 / f<sub>Takt</sub> &nbsp;&nbsp; (16 MHz → 62,5 ns)</span>
        <table>
          <tr><th>Kennwert</th><th>ATmega328P</th><th>RP2040</th><th>ESP32</th></tr>
          <tr><td>Kern</td><td>8 Bit AVR</td><td>2 × 32 Bit Cortex-M0+</td><td>2 × 32 Bit Xtensa LX6</td></tr>
          <tr><td>Takt</td><td>16 MHz (max. 20)</td><td>133 MHz</td><td>240 MHz</td></tr>
          <tr><td>Flash / RAM</td><td>32 KB / 2 KB</td><td>extern (2 MB) / 264 KB</td><td>extern (4 MB) / 520 KB</td></tr>
          <tr><td>Versorgung, Pegel</td><td>1,8 … 5,5 V</td><td>3,3 V (nicht 5-V-fest)</td><td>3,3 V (nicht 5-V-fest)</td></tr>
          <tr><td>Strom je Pin</td><td>20 mA empf., 40 mA max.</td><td>2 … 12 mA einstellbar</td><td>20 mA empf., 40 mA max.</td></tr>
          <tr><td>ADC</td><td>10 Bit, 6 Kanäle</td><td>12 Bit, 4 Kanäle</td><td>12 Bit, 18 Kanäle</td></tr>
          <tr><td>Besonderes</td><td>sehr robust, Einstieg</td><td>programmierbare I/O (PIO)</td><td>WLAN und Bluetooth</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: Pull-up 10 kΩ, Vorwiderstand 220 Ω, rote LED mit 2 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Haushaltsgeräte:</b> Waschmaschine, Kaffeemaschine, Mikrowelle – Tasten abfragen, Anzeige und Heizung steuern</li>
          <li><b>Auto:</b> Dutzende Steuergeräte von Fensterheber bis Motorsteuerung</li>
          <li><b>Basteln und Lernen:</b> Arduino, Raspberry Pi Pico, Calliope</li>
          <li><b>Internet der Dinge:</b> mit dem ESP32 Sensorwerte per WLAN verschicken, Steckdosen schalten</li>
          <li><b>Regeln und Messen:</b> Temperaturregler, Akkuladegeräte, Netzteile mit Anzeige</li>
          <li><b>Motorsteuerung:</b> Drohnen, 3D-Drucker, Akkuschrauber (über eine <a href="#hbruecke">H-Brücke</a>)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> als Pull-up oder Pull-down am Eingang, als Vorwiderstand am Ausgang.</li>
          <li><b>Mit <a href="#led">LED</a>:</b> direkt am Pin, aber nur mit Vorwiderstand – sonst übersteigt der Strom die Grenze des Ausgangs.</li>
          <li><b>Mit <a href="#transistor">Transistor</a> oder <a href="#mosfet">MOSFET</a>:</b> als Verstärker für alles, was mehr als einige Milliampere braucht.</li>
          <li><b>Mit <a href="#relais">Relais</a>:</b> über einen Transistor und mit Freilaufdiode, sonst zerstört die Abschaltspitze der Spule den Pin.</li>
          <li><b>Mit <a href="#optokoppler">Optokoppler</a>:</b> schützt die Eingänge vor fremden Spannungen und hält Netzspannung fern.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a>:</b> liefert die saubere 5 V oder 3,3 V, die der Chip braucht.</li>
          <li><b>Mit <a href="#quarz">Quarz</a>:</b> für einen genauen Takt, etwa für Uhren und serielle Schnittstellen.</li>
          <li><b>Mit <a href="#potentiometer">Potentiometer</a>:</b> am ADC-Eingang wird aus einer Drehung eine Zahl.</li>
          <li><b>Mit Stützkondensator (100 nF):</b> direkt an jedem Versorgungspin – die CPU zieht bei jedem Takt kurze Stromspitzen.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Ein Programm läuft Zeile für Zeile',
      beschreibung: 'Links das Programm im Flash-Speicher, die markierte Zeile wird gerade ausgeführt. Drücke den Taster: Das Programm bemerkt es erst, wenn es wieder an der Zeile mit digitalRead() vorbeikommt. Solange der Taster gedrückt ist, blinkt die LED. Alles läuft in starker Zeitlupe – der echte Chip schafft Millionen Befehle pro Sekunde.',
      viewBox: '0 0 800 466',
      regler: [
        { id: 'taster', label: 'Taster', typ: 'schalter', wert: false, an: 'gedrückt', aus: 'losgelassen' },
        { id: 'tempo', label: 'Geschwindigkeit (Zeitlupe)', min: 0.25, max: 4, schritt: 0.25, wert: 1, format: v => BT.T(String(v).replace('.', ','), String(v)) + '×' },
        { id: 'chip', label: 'Chip', typ: 'auswahl', wert: 'uno',
          optionen: [['uno', 'ATmega328P (Uno, 5 V)'], ['pico', 'RP2040 (Pico, 3,3 V)'], ['esp', 'ESP32 (3,3 V)']] },
      ],
      setup(c) {
        const s = c.svg;
        c.pc = 0; c.rest = 0.3; c.led = false; c.ausgang = false; c.eingang = false; c.gelesen = false;
        // ---- Programm ----
        BT.text(s, 16, 34, BT.T('Programm im Flash-Speicher', 'Program in flash memory'), 'graph-titel', 'start');
        BT.el(s, 'rect', { x: 16, y: 44, width: 372, height: 296, rx: 8, class: 'graph-flaeche' });
        c.marke = BT.el(s, 'rect', { x: 20, y: ZY - 15, width: 364, height: 20, rx: 4, style: 'fill:rgba(250,204,21,.38)' });
        c.zeiger = BT.text(s, 24, ZY, '▶', 'klein-beschr', 'start');
        c.code = []; c.komm = [];
        for (let i = 0; i < 12; i++) {
          BT.text(s, 382, ZY + i * ZD, String(i + 1), 'achse', 'end');
          c.code.push(BT.el(s, 'text', { x: 38, y: ZY + i * ZD, 'text-anchor': 'start', style: 'font-family:monospace;font-size:12px;fill:var(--text);white-space:pre' }));
          c.komm.push(BT.el(s, 'text', { x: 276, y: ZY + i * ZD, 'text-anchor': 'start', style: 'font-family:monospace;font-size:12px;fill:var(--gedimmt);white-space:pre' }));
        }
        BT.hilfe(BT.treffer(s, 16, 44, 372, 296), BT.T('Programm', 'Program'),
          () => BT.T(`Arduino-C. setup() läuft einmal, loop() danach endlos. Gerade wird Zeile ${c.pc + 1} ausgeführt: ${c.pc === 7 || c.pc === 9 ? 'Warten mit dem Timer.' : 'ein Befehl für die CPU.'}`,
            `Arduino C. setup() runs once, then loop() runs forever. Line ${c.pc + 1} is being executed right now: ${c.pc === 7 || c.pc === 9 ? 'waiting with the timer.' : 'an instruction for the CPU.'}`));
        // ---- Chip ----
        const b = BT.block(s, 420, 100, 180, 240, '', { vcc: ['oben', 0.5], gnd: ['unten', 0.5], ein: ['rechts', 0.25], aus: ['rechts', 0.75] },
          { titel: BT.T('Mikrocontroller', 'Microcontroller'),
            hilfeText: () => BT.T(`${c.k.name} (${c.k.brett}): CPU, Speicher und Ein-/Ausgänge auf einem Chip, getaktet mit ${BT.fmt(c.k.takt, 'Hz')}.`,
              `${c.k.name} (${c.k.brett}): CPU, memory and inputs/outputs on one chip, clocked at ${BT.fmt(c.k.takt, 'Hz')}.`) });
        c.chipName = BT.text(s, 510, 130, '', 'beschr');
        const teile = [
          ['CPU', BT.T('Rechenkern: holt Befehl für Befehl aus dem Flash und führt ihn aus.', 'Processor core: fetches instruction after instruction from flash and executes it.')],
          ['Flash', BT.T('Programmspeicher. Behält das Programm auch ohne Strom.', 'Program memory. Keeps the program even without power.')],
          ['RAM', BT.T('Arbeitsspeicher für Variablen. Wird beim Abschalten gelöscht.', 'Working memory for variables. Cleared when the power is switched off.')],
          ['Timer', BT.T('Zählt Takte – für delay(), genaue Zeiten und PWM-Signale.', 'Counts clock cycles – for delay(), precise timing and PWM signals.')],
          ['ADC', BT.T('Analog-Digital-Wandler: macht aus einer Spannung eine Zahl.', 'Analogue-to-digital converter: turns a voltage into a number.')],
          ['I/O', BT.T('Ein-/Ausgänge (GPIO): die Pins, mit denen der Chip die Außenwelt liest und schaltet.', 'Inputs/outputs (GPIO): the pins the chip uses to read and switch the outside world.')],
        ];
        c.teilRect = {};
        teile.forEach(([name, text], i) => {
          const x = 430 + (i % 2) * 62, y = 150 + Math.floor(i / 2) * 40;
          const r = BT.el(s, 'rect', { x, y, width: 56, height: 32, rx: 4, class: 'flaeche' });
          c.teilRect[name] = r;
          BT.text(s, x + 28, y + 21, BT.T(name, name), 'klein-beschr');
          BT.hilfe(BT.treffer(s, x, y, 56, 32), BT.T(name, name), text);
        });
        c.pinEText = BT.text(s, 592, 164, '', 'klein-beschr', 'end');
        c.pinAText = BT.text(s, 592, 284, '', 'klein-beschr', 'end');
        c.taktText = BT.text(s, 470, 322, '', 'klein-beschr');
        // ---- Versorgung ----
        BT.draht(s, [b.vcc, [510, 50], [640, 50], [640, 70]]);
        BT.knoten(s, 510, 50);
        BT.draht(s, [[510, 50], [462, 50]]);
        c.ubText = BT.text(s, 456, 55, '', 'beschr', 'end');
        BT.hilfe(BT.treffer(s, 400, 36, 60, 26), BT.T('Versorgungsspannung', 'Supply voltage'),
          () => BT.T(`${BT.fmt(c.k.U, 'V')} für Chip und Pull-up. Ein HIGH-Ausgang liefert genau diese Spannung.`,
            `${BT.fmt(c.k.U, 'V')} for chip and pull-up. A HIGH output delivers exactly this voltage.`));
        // ---- Eingang mit Pull-up und Taster ----
        BT.zweipol(s, 'R', 640, 70, 640, 130, { halb: 18, hilfe: [BT.T('Pull-up-Widerstand 10 kΩ', 'Pull-up resistor 10 kΩ'), ''],
          hilfeText: () => BT.T(`Hält den Eingang auf HIGH, solange der Taster offen ist. Gedrückt fließen durch ihn ${BT.fmt(c.k.U / RPU, 'A')} – gerade ${BT.fmt(c.iPu, 'A')}.`,
            `Keeps the input HIGH while the button is open. When pressed, ${BT.fmt(c.k.U / RPU, 'A')} flows through it – right now ${BT.fmt(c.iPu, 'A')}.`) });
        BT.text(s, 656, 104, '10 kΩ', 'klein-beschr', 'start');
        BT.draht(s, [[640, 130], [640, 160]]);
        BT.knoten(s, 640, 160);
        BT.draht(s, [b.ein, [640, 160]]);
        c.taster = BT.zweipol(s, 'schalter', 640, 160, 740, 160, { halb: 20, hilfe: [BT.T('Taster', 'Push button'), ''],
          hilfeText: () => BT.T(`Gerade ${c.p.taster ? 'gedrückt: Er verbindet den Eingang mit Masse (LOW).' : 'offen: Der Pull-up hält den Eingang auf HIGH.'}`,
            `Currently ${c.p.taster ? 'pressed: it connects the input to ground (LOW).' : 'open: the pull-up keeps the input HIGH.'}`) });
        BT.text(s, 690, 134, BT.T('Taster', 'button'), 'klein-beschr');
        BT.draht(s, [[740, 160], [770, 160], [770, 400]]);
        c.pegelE = BT.text(s, 606, 182, '', 'klein-beschr', 'start');
        // ---- Ausgang mit LED ----
        BT.zweipol(s, 'R', b.aus[0], b.aus[1], 690, 280, { halb: 18, hilfe: [BT.T('Vorwiderstand 220 Ω', 'Series resistor 220 Ω'), ''],
          hilfeText: () => BT.T(`Begrenzt den LED-Strom auf ${BT.fmt((c.k.U - UF) / RV, 'A')}. Ohne ihn würde der Pin überlastet.`,
            `Limits the LED current to ${BT.fmt((c.k.U - UF) / RV, 'A')}. Without it the pin would be overloaded.`) });
        BT.text(s, 645, 264, '220 Ω', 'klein-beschr');
        BT.draht(s, [[690, 280], [720, 280], [720, 300]]);
        const led = BT.zweipol(s, 'LED', 720, 300, 720, 370, { halb: 20, hilfe: [BT.T('LED am Ausgang', 'LED at the output'), ''],
          hilfeText: () => BT.T(`Leuchtet, wenn das Programm den Ausgang auf HIGH schaltet – gerade ${c.led ? 'an' : 'aus'}.`,
            `Lights when the program switches the output HIGH – currently ${c.led ? 'on' : 'off'}.`) });
        c.ledSym = led.sym.querySelector('path');
        BT.draht(s, [[720, 370], [720, 400]]);
        c.pegelA = BT.text(s, 606, 302, '', 'klein-beschr', 'start');
        // ---- Masse ----
        BT.draht(s, [b.gnd, [510, 400], [770, 400]]);
        BT.knoten(s, 720, 400);
        BT.knoten(s, 600, 400);
        BT.draht(s, [[600, 400], [600, 418]]);
        masse(s, 600, 418, BT.T('Masse (GND)', 'Ground (GND)'), BT.T('Gemeinsamer Bezugspunkt: 0 V für Chip, Taster und LED.', 'Common reference point: 0 V for chip, button and LED.'));
        c.fLed = new BT.Fluss(s, 'M510,340 L510,400 L720,400 L720,370 L720,300 L720,280 L690,280 L600,280', 12);
        c.fPu = new BT.Fluss(s, 'M510,340 L510,400 L770,400 L770,160 L740,160 L640,160 L640,130 L640,70 L640,50 L510,50 L510,100', 18);
        c.hinweis = BT.text(s, 400, 452, '', 'beschr');
      },
      aenderung(c) {
        c.k = CHIPS[c.p.chip] || CHIPS.uno;
        const z = zeilen(c.k);
        z.forEach(([code, komm], i) => { BT.setText(c.code[i], BT.T(code, code)); BT.setText(c.komm[i], komm); });
        BT.setText(c.chipName, BT.T(c.k.name, c.k.name));
        BT.setText(c.pinEText, BT.T(c.k.pinE, c.k.pinE));
        BT.setText(c.pinAText, BT.T(c.k.pinA, c.k.pinA));
        BT.setText(c.taktText, BT.fmt(c.k.takt, 'Hz'));
        BT.setText(c.ubText, '+' + BT.fmt(c.k.U, 'V'));
        c.taster.g.setzen(c.p.taster);
      },
      update(c, dt) {
        const z = zeilen(c.k);
        // Programm abarbeiten (in Zeitlupe)
        c.rest -= dt * c.p.tempo;
        let schritte = 0;
        while (c.rest <= 0 && schritte++ < 20) {
          const pc = c.pc;
          let neu = pc + 1;
          if (pc === 5) neu = c.gelesen ? 6 : 11;
          else if (pc === 11) neu = 5;
          c.pc = neu;
          // Wirkung der Zeile, sobald sie an der Reihe ist
          if (neu === 1) c.eingang = true;
          if (neu === 2) { c.ausgang = true; c.led = false; }
          if (neu === 5) c.gelesen = c.p.taster;
          if (neu === 6) c.led = true;
          if (neu === 8) c.led = false;
          c.rest += z[neu][2];
        }
        const y = ZY + c.pc * ZD;
        c.marke.setAttribute('y', y - 15);
        c.zeiger.setAttribute('y', y);
        // Elektrische Werte
        const U = c.k.U;
        c.uEin = c.p.taster ? 0 : U;
        c.iPu = c.p.taster ? U / RPU : 0;
        c.iLed = c.led ? (U - UF) / RV : 0;
        c.taster.g.setzen(c.p.taster);
        BT.leuchte(c.ledSym, [239, 68, 68], c.led ? 1 : 0.04);
        c.fLed.setV(c.iLed > 0 ? BT.vAusStrom(c.iLed, 1e-3) : 0); c.fLed.sichtbar(c.iLed > 0); c.fLed.step(dt);
        c.fPu.setV(c.iPu > 0 ? BT.vAusStrom(c.iPu, 1e-3) : 0); c.fPu.sichtbar(c.iPu > 0); c.fPu.step(dt);
        const hl = (v) => BT.T(v ? 'HIGH' : 'LOW', v ? 'HIGH' : 'LOW');
        const pe = hl(!c.p.taster) + ' · ' + BT.fmt(c.uEin, 'V');
        const pa = c.ausgang ? hl(c.led) + ' · ' + BT.fmt(c.led ? U : 0, 'V') : BT.T('Eingang (offen)', 'input (floating)');
        BT.setText(c.pegelE, BT.T(pe, pe));
        BT.setText(c.pegelA, BT.T(pa, pa));
        c.teilRect.CPU.style.fill = 'rgba(250,204,21,.45)';
        c.teilRect.Timer.style.fill = (c.pc === 7 || c.pc === 9) ? 'rgba(250,204,21,.45)' : '';
        c.teilRect['I/O'].style.fill = [1, 2, 5, 6, 8].includes(c.pc) ? 'rgba(250,204,21,.45)' : '';
        const warten = c.pc === 7 || c.pc === 9;
        BT.setText(c.hinweis, c.pc < 4 ? BT.T('setup(): die Pins werden eingestellt', 'setup(): the pins are being configured')
          : warten ? BT.T('delay(): die CPU wartet und bemerkt den Taster nicht', 'delay(): the CPU waits and does not notice the button')
            : c.pc === 5 ? BT.T(`Der Eingang wird gelesen: ${c.gelesen ? 'LOW – gedrückt' : 'HIGH – nicht gedrückt'}`, `The input is read: ${c.gelesen ? 'LOW – pressed' : 'HIGH – not pressed'}`)
              : BT.T('loop() läuft endlos immer wieder', 'loop() runs again and again forever'));
        const zeile = String(c.pc + 1) + ': ' + z[c.pc][0].trim();
        c.anzeige(BT.T('Aktuelle Zeile', 'Current line'), BT.T(zeile, zeile));
        const ein = hl(!c.p.taster) + ' (' + BT.fmt(c.uEin, 'V') + ')';
        c.anzeige(BT.T('Eingang (Taster)', 'Input (button)'), BT.T(ein, ein));
        c.anzeige(BT.T('Ausgang (LED)', 'Output (LED)'), c.ausgang ? hl(c.led) : BT.T('noch Eingang', 'still input'), c.led);
        c.anzeige(BT.T('LED-Strom', 'LED current'), BT.fmt(c.iLed, 'A'), c.iLed > c.k.iEmpf);
        c.anzeige(BT.T('Grenze je Pin', 'Limit per pin'), BT.fmt(c.k.iEmpf, 'A') + ' / ' + BT.T('max. ', 'max. ') + BT.fmt(c.k.iMax, 'A'));
        c.anzeige(BT.T('Strom durch Pull-up', 'Current through pull-up'), BT.fmt(c.iPu, 'A'));
        c.anzeige(BT.T('Echte Dauer eines Takts', 'Real duration of one clock cycle'), BT.fmt(1 / c.k.takt, 's'));
      },
    }],
  });
})();
