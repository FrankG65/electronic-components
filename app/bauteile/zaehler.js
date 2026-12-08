/* Bauteil: Zähler und Schieberegister */
(() => {
  const ORANGE = 'var(--kurve2)';
  const pegel = (gruppen, an) => gruppen.forEach(g => g && g.querySelectorAll('.draht').forEach(e => { e.style.stroke = an ? ORANGE : ''; }));
  /** Digitale Spuren im Zeitgraphen: Spur k (von unten) liegt bei k·2,5 … k·2,5 + 1,2. */
  const spur = (k, an) => k * 2.5 + (an ? 1.2 : 0);
  const spurText = (s, gr, k, text) => BT.text(s, gr.x - 8, gr.yp(k * 2.5 + 0.6) + 4, text, 'klein-beschr', 'end');

  // Lauflicht mit CD4017
  const ULED = 2.0, RGEM = 1000, UOH1 = 7.5;       // an 9 V sinkt der Ausgang des CD4017 unter Last auf etwa 7,5 V
  // Schieberegister 74HC595
  const RV2 = 470, UOH2 = 4.7;                     // an 5 V
  const QNAMEN = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  /** Kleine Frequenzen als „0,5 Hz“ statt „500 mHz“ – leichter lesbar. */
  const hz = (v) => { const z = String(Number(v.toFixed(3))); return BT.T(z.replace('.', ',') + ' Hz', z + ' Hz'); };

  BT.register({
    id: 'zaehler', name: 'Zähler und Schieberegister',
    kurz: 'Flipflops in Kette: Sie zählen Taktimpulse, lassen Lauflichter wandern und machen aus drei Mikrocontroller-Pins acht Ausgänge.',
    suchwoerter: ['zähler', 'zaehler', 'counter', 'schieberegister', 'shift register', 'cd4017', '4017', '74hc595', '595', 'lauflicht', 'dekadenzähler', 'johnson', 'binärzähler', 'frequenzteiler', 'spi', 'portexpander', '74hc165', 'cd4040'],
    symbol(svg) {
      BT.el(svg, 'rect', { x: 46, y: 12, width: 68, height: 76, class: 'symbol' });
      BT.text(svg, 80, 34, 'CTR', 'beschr');
      BT.el(svg, 'path', { d: 'M 46 52 L 56 60 L 46 68 Z', class: 'symbol' });
      BT.draht(svg, [[20, 60], [46, 60]]);
      for (const y of [36, 52, 68, 84]) BT.draht(svg, [[114, y], [138, y]]);
    },
    abschnitte: {
      aufbau: `
        <p>Zähler und Schieberegister sind Ketten aus <a href="#flipflop">Flipflops</a>. Jedes Flipflop speichert ein Bit; wie die Flipflops miteinander verbunden sind, entscheidet, was die Kette tut.</p>
        <ul>
          <li><b>Asynchroner Binärzähler</b> (Ripple Counter): Jedes Flipflop ist als T-Flipflop geschaltet und halbiert die Frequenz. Der Ausgang des ersten taktet das zweite, dessen Ausgang das dritte und so weiter. n Flipflops zählen von 0 bis 2<sup>n</sup> − 1. Beispiele: <b>74HC393</b> (zweimal 4 Bit), <b>CD4040</b> (12 Bit).</li>
          <li><b>Synchroner Zähler</b>: Alle Flipflops hängen am selben Takt; Gatter entscheiden, welches Flipflop beim nächsten Takt kippt. Alle Ausgänge wechseln gleichzeitig – wichtig bei hohen Frequenzen (<b>74HC161</b>, <b>74HC590</b>).</li>
          <li><b>Johnson-Zähler</b>: Fünf D-Flipflops im Ring, der letzte Ausgang wird umgekehrt auf den Anfang zurückgeführt. Er durchläuft zehn Zustände. Der <b>CD4017</b> ist so ein Zähler mit eingebauter Dekodierlogik: Er hat zehn Ausgänge Q0 … Q9, von denen immer genau einer high ist.</li>
          <li><b>Schieberegister</b>: D-Flipflops in Reihe, jeder Ausgang führt auf den D-Eingang des nächsten, alle am selben Takt. Mit jedem Takt rückt jedes Bit um eine Stelle weiter.</li>
        </ul>
        <p>Der <b>74HC595</b> ist ein 8-Bit-Schieberegister mit einem zweiten, parallelen <b>Speicherregister</b> (Latch) dahinter. Seine wichtigsten Anschlüsse: <b>SER</b> (serieller Dateneingang, auch DS), <b>SRCLK</b> (Schiebetakt, auch SHCP), <b>RCLK</b> (Speichertakt, auch STCP oder Latch), die Ausgänge <b>Q<sub>A</sub> … Q<sub>H</sub></b>, <b>Q<sub>H</sub>′</b> (serieller Ausgang zum Weiterreichen), <b>OE̅</b> (Ausgänge freigeben, low-aktiv) und <b>SRCLR̅</b> (Schieberegister löschen). Das Gegenstück zum Einlesen ist der <b>74HC165</b> (parallel rein, seriell raus), aus der CMOS-4000-Reihe gibt es den <b>CD4094</b>.</p>`,
      funktion: `
        <p><b>Dezimalzähler CD4017:</b> Nach dem Einschalten oder einem Impuls am Reset-Eingang <b>MR</b> (Master Reset) ist Q0 high. Jede steigende Flanke am Takteingang <b>CLK</b> schiebt die 1 einen Ausgang weiter: Q0 → Q1 → … → Q9 → Q0. Mit zehn LEDs entsteht ein <b>Lauflicht</b>. Der Übertragsausgang <b>CO</b> ist während der Zählerstände 0 bis 4 high und während 5 bis 9 low – er liefert genau einen Impuls pro zehn Takte und kann den nächsten CD4017 takten (Zehner, Hunderter …).</p>
        <p>Will man nur bis n zählen, verbindet man den Ausgang Q<sub>n</sub> mit MR: Sobald er high wird, setzt sich der Zähler sofort auf Q0 zurück. Q4 an MR ergibt ein Lauflicht mit vier LEDs. Der Eingang <b>CE̅</b> (Clock Enable) hält den Zähler an, solange er high ist; im Normalbetrieb liegt er an Masse.</p>
        <p><b>Schieberegister 74HC595:</b> Das Hineinschieben geht in drei Schritten:</p>
        <ol>
          <li>Das nächste Bit an <b>SER</b> anlegen (0 oder 1).</li>
          <li>Einen Impuls auf <b>SRCLK</b> geben: Bei der steigenden Flanke rückt jedes Bit im Schieberegister eine Stelle weiter (Q<sub>A</sub> → Q<sub>B</sub> → … → Q<sub>H</sub> → Q<sub>H</sub>′), und das Bit an SER wird zu Q<sub>A</sub>. Das bisherige Bit aus Q<sub>H</sub> fällt hinten heraus.</li>
          <li>Nach acht Bits einen Impuls auf <b>RCLK</b>: Erst jetzt werden alle acht Bits gleichzeitig ins Speicherregister übernommen und erscheinen an den Ausgängen.</li>
        </ol>
        <p class="merke">Das Speicherregister ist der Clou des 74HC595: Während die neuen Bits hineingeschoben werden, zeigen die Ausgänge unverändert das alte Muster. So flackern die LEDs nicht durch Zwischenzustände, und alle acht Ausgänge schalten im selben Augenblick um.</p>
        <p><b>Am Mikrocontroller:</b> Ein <a href="#mikrocontroller">Mikrocontroller</a> hat oft zu wenige Pins. Mit nur drei Leitungen (Daten, Schiebetakt, Speichertakt) steuert er über einen 74HC595 acht Ausgänge. Verbindet man Q<sub>H</sub>′ mit SER des nächsten Bausteins, werden es 16, 24 oder beliebig viele – an denselben drei Pins. Die Übertragung entspricht der seriellen Schnittstelle <b>SPI</b>, die viele Controller in Hardware beherrschen (MOSI = Daten, SCK = Takt, ein freier Pin als Latch). In der Arduino-Welt erledigt das die Funktion <code>shiftOut()</code>. Umgekehrt liest ein 74HC165 acht Taster über drei Pins ein.</p>`,
      formeln: `
        <span class="formel">Binärzähler mit n Flipflops: 2<sup>n</sup> Zustände, f<sub>Q,n</sub> = f<sub>Takt</sub> / 2<sup>n</sup></span>
        <span class="formel">Johnson-Zähler mit n Flipflops: 2n Zustände &nbsp;&nbsp; (CD4017: 5 Flipflops → 10 Zustände)</span>
        <span class="formel">CD4017: f<sub>CO</sub> = f<sub>Takt</sub> / 10</span>
        <span class="formel">74HC595: Ladezeit für k Bits = k / f<sub>SRCLK</sub> &nbsp;&nbsp; (8 Bit bei 1 MHz: 8 µs)</span>
        <span class="formel">LED am 74HC595: I = (U<sub>OH</sub> − U<sub>LED</sub>) / R<sub>V</sub> = (4,7 V − 2 V) / 470 Ω ≈ 5,7 mA</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>CD4017B (bei 5 V)</th><th>74HC595 (bei 4,5 V)</th></tr>
          <tr><td>U<sub>B</sub></td><td>Betriebsspannung</td><td>3 … 18 V</td><td>2 … 6 V</td></tr>
          <tr><td>f<sub>max</sub></td><td>höchste Taktfrequenz</td><td>≈ 2,5 … 5 MHz</td><td>≈ 31 … 38 MHz</td></tr>
          <tr><td>t<sub>pd</sub></td><td>Verzögerung Takt → Ausgang</td><td>≈ 300 ns</td><td>≈ 17 ns</td></tr>
          <tr><td>I<sub>O</sub></td><td>Ausgangsstrom je Pin</td><td>≈ 0,5 … 2 mA</td><td>±6 mA (max. ±35 mA)</td></tr>
          <tr><td>I<sub>ges</sub></td><td>Summe über alle Ausgänge</td><td>–</td><td>max. 70 mA</td></tr>
          <tr><td>Ausgänge</td><td>Anzahl</td><td>10 + Übertrag CO</td><td>8 + seriell Q<sub>H</sub>′</td></tr>
        </table>
        <p class="klein">Richtwerte nach typischen Datenblättern. In der Animation: CD4017 an 9 V mit gemeinsamem Vorwiderstand 1 kΩ; 74HC595 an 5 V mit 470 Ω je LED. Die Takte laufen stark verlangsamt.</p>`,
      anwendungen: `
        <ul>
          <li><b>Lauflichter</b> und Lichteffekte: NE555 als Taktgeber, CD4017 als Verteiler – der Klassiker unter den Bastelschaltungen.</li>
          <li><b>Frequenzteiler</b>: Aus einem Uhrenquarz mit 32 768 Hz macht ein 15-stufiger Binärzähler genau einen Impuls pro Sekunde.</li>
          <li><b>Ablaufsteuerungen</b>: Jeder Ausgang des CD4017 schaltet einen Schritt nacheinander – Ampel, Waschprogramm, Würfel mit sechs Zuständen (Q6 an MR).</li>
          <li><b>Ereigniszähler</b>: Stückzahl auf einem Förderband, Umdrehungen eines Rads, Frequenzmessung (Impulse pro Sekunde).</li>
          <li><b>Porterweiterung</b> am Mikrocontroller: LED-Reihen, Siebensegmentanzeigen, Relaiskarten über 74HC595.</li>
          <li><b>LED-Matrizen</b> und Laufschriften: Mehrere 595er in Kette steuern Hunderte LEDs.</li>
          <li><b>Serielle Datenübertragung</b>: Schieberegister wandeln parallele Daten in einen Bitstrom und zurück – das Grundprinzip von UART, SPI und vielen Bussystemen.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#ne555">NE555</a>:</b> Er liefert den Takt für das Lauflicht; seine Frequenz bestimmt die Geschwindigkeit.</li>
          <li><b>Mit <a href="#flipflop">Flipflops</a> und <a href="#logikgatter">Logikgattern</a>:</b> Aus ihnen sind Zähler und Schieberegister aufgebaut; außen bilden Gatter z. B. die Rücksetzlogik eines Zählers.</li>
          <li><b>Mit <a href="#led">LEDs</a> und <a href="#widerstand">Widerständen</a>:</b> Beim CD4017 genügt ein gemeinsamer Vorwiderstand, weil immer nur eine LED leuchtet; beim 74HC595 braucht jede LED ihren eigenen.</li>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> Er schiebt die Daten in den 74HC595 – drei Pins statt acht.</li>
          <li><b>Mit <a href="#transistor">Transistor</a>, <a href="#mosfet">MOSFET</a> oder <a href="#relais">Relais</a>:</b> für Lasten, die mehr Strom brauchen, als ein Ausgang liefern kann; es gibt auch Schieberegister mit eingebauten Leistungstreibern (TPIC6B595).</li>
          <li><b>Mit <a href="#quarz">Quarz</a>:</b> Ein Quarzoszillator mit nachgeschaltetem Binärzähler ergibt einen sehr genauen Zeittakt, etwa in jeder Quarzuhr.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> 100 nF an der Versorgung jedes ICs; ein RC-Glied an MR setzt den Zähler beim Einschalten zuverlässig zurück.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Lauflicht mit dem Dezimalzähler CD4017',
      beschreibung: 'Jede steigende Taktflanke schiebt die leuchtende LED einen Ausgang weiter: Q0 → Q1 → … → Q9 → Q0. Stelle die Taktfrequenz ein und setze den Zähler mit „Reset“ zurück. Der Übertrag CO teilt den Takt durch zehn.',
      viewBox: '0 0 800 580',
      regler: [
        { id: 'f', label: 'Taktfrequenz', min: 0.5, max: 10, schritt: 0.5, wert: 2, einheit: 'Hz', format: (v) => hz(v) },
        { id: 'reset', label: 'Reset-Taster (MR)', typ: 'knopf', text: 'Reset' },
      ],
      setup(c) {
        const s = c.svg;
        c.ph = 0; c.stand = 0; c.resetBis = -1; c.takt = false;
        // Taktgeber
        BT.block(s, 30, 70, 120, 60, BT.T('Takt', 'Clock'), { aus: ['rechts', 0.5] }, { titel: BT.T('Taktgeber', 'Clock generator'),
          hilfeText: () => BT.T(`Liefert ein Rechtecksignal mit ${hz(c.p.f)}, z. B. ein NE555 als astabile Kippstufe.`, `Supplies a square wave at ${hz(c.p.f)}, e.g. an NE555 astable multivibrator.`) });
        c.netzTakt = [BT.draht(s, [[150, 100], [220, 100]])];
        // Versorgung und Reset-Taster mit Pull-down
        BT.zweipol(s, 'bat', 50, 260, 50, 400, { hilfeText: BT.T('Betriebsspannung 9 V – der CD4017 verträgt 3 bis 18 V. Er und der Taktgeber hängen ebenfalls daran (nicht gezeichnet).',
          'Supply voltage 9 V – the CD4017 accepts 3 to 18 V. It and the clock generator are also connected to it (not drawn).') });
        BT.text(s, 18, 335, '9 V', 'beschr');
        BT.draht(s, [[50, 260], [50, 160], [80, 160]]);
        c.tR = BT.zweipol(s, 'schalter', 80, 160, 150, 160, { halb: 22, hilfe: [BT.T('Reset-Taster', 'Reset push-button'), ''],
          hilfeText: BT.T('Legt beim Drücken 9 V an MR (Master Reset): Der Zähler springt sofort auf Q0, egal wo er gerade steht. Anklicken drückt ihn kurz.',
            'Applies 9 V to MR (master reset) when pressed: the counter jumps straight to Q0, wherever it is. Click to press it briefly.') });
        c.tR.g.style.cursor = 'pointer';
        c.tR.g.addEventListener('click', () => c.sim.aenderung(c, 'reset'));
        BT.text(s, 115, 184, 'Reset', 'klein-beschr');
        c.netzMR = [BT.draht(s, [[150, 160], [220, 160]]), BT.draht(s, [[180, 160], [180, 260]])];
        BT.knoten(s, 180, 160);
        BT.zweipol(s, 'R', 180, 260, 180, 330, { halb: 20, hilfe: ['Pull-down 100 kΩ', ''], hilfeText: BT.T('Hält MR auf 0, solange der Taster offen ist – sonst würde der Zähler zufällig zurückgesetzt.', 'Keeps MR at 0 while the button is open – otherwise the counter would reset at random.') });
        BT.draht(s, [[180, 330], [180, 440]]);
        // CD4017
        const x0 = 250, dx = 56;
        const pins = { clk: ['links', 40 / 140], mr: ['links', 100 / 140] };
        for (let i = 0; i < 10; i++) pins['q' + i] = ['unten', (x0 + i * dx - 220) / 560];
        const ic = BT.block(s, 220, 60, 560, 140, '', pins, { titel: 'CD4017',
          hilfeText: () => BT.T(`Dezimalzähler (Johnson-Zähler aus fünf Flipflops mit Dekoder). Gerade ist Q${c.stand} high, alle anderen Ausgänge low. Übertrag CO = ${c.stand < 5 ? 1 : 0}.`,
            `Decade counter (Johnson counter of five flip-flops with decoder). Currently Q${c.stand} is high, all other outputs are low. Carry CO = ${c.stand < 5 ? 1 : 0}.`) });
        BT.text(s, 238, 104, 'CLK', 'klein-beschr', 'start');
        BT.text(s, 228, 164, 'MR', 'klein-beschr', 'start');
        BT.text(s, 500, 104, 'CD4017', 'beschr');
        BT.text(s, 500, 126, BT.T('Dezimalzähler mit 10 Ausgängen', 'decade counter with 10 outputs'), 'klein-beschr');
        BT.el(s, 'path', { d: 'M 220 90 L 233 100 L 220 110 Z', class: 'symbol' });   // Dreieck: flankengesteuerter Takteingang
        c.leds = []; c.ausNetze = [];
        for (let i = 0; i < 10; i++) {
          const x = x0 + i * dx;
          BT.text(s, x, 192, 'Q' + i, 'klein-beschr');
          c.ausNetze.push(BT.draht(s, [[x, 200], [x, 240]]));
          const led = BT.zweipol(s, 'LED', x, 240, x, 310, { halb: 20, hilfe: ['LED Q' + i, ''],
            hilfeText: () => BT.T(`Hängt an Ausgang Q${i}. Sie leuchtet beim Zählerstand ${i}${c.stand === i ? ' – also gerade jetzt' : ''}.`,
              `Connected to output Q${i}. It lights at count ${i}${c.stand === i ? ' – that is, right now' : ''}.`) });
          c.leds.push(led.sym.querySelector('path'));
          BT.draht(s, [[x, 310], [x, 340]]);
          if (i > 0 && i < 9) BT.knoten(s, x, 340);
        }
        BT.draht(s, [[x0, 340], [x0 + 9 * dx, 340]]);
        // gemeinsamer Vorwiderstand
        const xr = x0 + 4.5 * dx;
        BT.knoten(s, xr, 340);
        BT.draht(s, [[xr, 340], [xr, 360]]);
        BT.zweipol(s, 'R', xr, 360, xr, 420, { halb: 20, hilfe: [BT.T('Gemeinsamer Vorwiderstand 1 kΩ', 'Common series resistor 1 kΩ'), ''],
          hilfeText: () => BT.T(`Da immer nur eine LED leuchtet, reicht ein Widerstand für alle zehn. Strom gerade ${BT.fmt(c.iLed, 'A')}.`, `Since only one LED is lit at a time, one resistor is enough for all ten. Current now ${BT.fmt(c.iLed, 'A')}.`) });
        BT.text(s, xr + 16, 395, '1 kΩ', 'klein-beschr', 'start');
        BT.draht(s, [[50, 400], [50, 440], [xr, 440], [xr, 420]]);
        BT.knoten(s, 180, 440);
        BT.text(s, 320, 458, BT.T('Masse (0 V)', 'ground (0 V)'), 'klein-beschr');
        c.hinweis = BT.text(s, 500, 36, '', 'beschr');
        c.graph = new BT.Zeitgraph(s, { x: 110, y: 480, b: 650, h: 80, spanne: 6, ymin: -0.3, ymax: 6.5, ymaxText: ' ', yminText: ' ',
          titel: BT.T('Zeitdiagramm', 'Time diagram'),
          kurven: [{ klasse: 'kurve3', name: BT.T('Takt', 'clock') }, { klasse: 'kurve1', name: 'Q0' }, { klasse: 'kurve2', name: BT.T('Übertrag CO', 'carry CO') }] });
        spurText(s, c.graph, 2, BT.T('Takt', 'clock'));
        spurText(s, c.graph, 1, 'Q0');
        spurText(s, c.graph, 0, 'CO');
      },
      aenderung(c, was) {
        if (was === 'reset') { c.resetBis = c.t + 0.3; c.stand = 0; }
      },
      update(c, dt) {
        const reset = c.t < c.resetBis;
        c.ph += dt * c.p.f;
        while (c.ph >= 1) {                     // jede ganze Periode beginnt mit einer steigenden Flanke
          c.ph -= 1;
          if (!reset) c.stand = (c.stand + 1) % 10;
        }
        if (reset) c.stand = 0;
        c.takt = c.ph < 0.5;
        c.iLed = (UOH1 - ULED) / RGEM;
        c.tR.g.setzen(reset);
        pegel(c.netzTakt, c.takt); pegel(c.netzMR, reset);
        c.leds.forEach((l, i) => BT.leuchte(l, [239, 68, 68], i === c.stand ? 1 : 0.03));
        c.ausNetze.forEach((n, i) => pegel([n], i === c.stand));
        BT.setText(c.hinweis, reset ? BT.T('Reset: Der Zähler wird auf Q0 gehalten', 'Reset: the counter is held at Q0')
          : BT.T(`Zählerstand ${c.stand}: Ausgang Q${c.stand} ist high`, `Count ${c.stand}: output Q${c.stand} is high`));
        c.graph.add(c.t, [spur(2, c.takt), spur(1, c.stand === 0), spur(0, c.stand < 5)]);
        c.anzeige(BT.T('Zählerstand', 'Count'), String(c.stand));
        c.anzeige(BT.T('Aktiver Ausgang', 'Active output'), 'Q' + c.stand);
        c.anzeige(BT.T('Takt', 'Clock'), c.takt ? '1' : '0');
        c.anzeige(BT.T('Taktfrequenz', 'Clock frequency'), hz(c.p.f));
        c.anzeige(BT.T('Übertrag CO', 'Carry CO'), c.stand < 5 ? BT.T('1 (Stand 0 … 4)', '1 (count 0 … 4)') : BT.T('0 (Stand 5 … 9)', '0 (count 5 … 9)'));
        c.anzeige(BT.T('Frequenz an CO', 'Frequency at CO'), hz(c.p.f / 10));
        c.anzeige(BT.T('LED-Strom', 'LED current'), BT.fmt(c.iLed, 'A'));
        c.anzeige(BT.T('Reset (MR)', 'Reset (MR)'), reset ? BT.T('aktiv', 'active') : BT.T('nicht aktiv', 'inactive'), reset);
      },
    }, {
      titel: 'Schieberegister 74HC595: acht Ausgänge an drei Pins',
      beschreibung: 'Der Mikrocontroller schiebt Bit für Bit hinein: „Bit 0“ oder „Bit 1 schieben“ legt das Bit an SER und gibt einen Schiebetakt – alle Bits rücken eine Stelle weiter. Die LEDs ändern sich erst, wenn du mit „Übernehmen“ den Speichertakt gibst.',
      viewBox: '0 0 800 530',
      regler: [
        { id: 'bit0', label: 'Schiebetakt mit SER = 0', typ: 'knopf', text: 'Bit 0 schieben' },
        { id: 'bit1', label: 'Schiebetakt mit SER = 1', typ: 'knopf', text: 'Bit 1 schieben' },
        { id: 'latch', label: 'Speichertakt (RCLK)', typ: 'knopf', text: 'Übernehmen' },
      ],
      setup(c) {
        const s = c.svg;
        c.sr = [0, 0, 0, 0, 0, 0, 0, 0]; c.latch = c.sr.slice();
        c.ser = 0; c.schiebBis = -1; c.speichBis = -1; c.anzahl = 0; c.verloren = null;
        // Mikrocontroller
        BT.block(s, 30, 80, 130, 190, 'µC', { ds: ['rechts', 30 / 190], sh: ['rechts', 80 / 190], st: ['rechts', 130 / 190], gnd: ['unten', 0.5] },
          { titel: BT.T('Mikrocontroller', 'Microcontroller'), hilfeText: BT.T('Steuert mit nur drei Ausgangspins (Daten, Schiebetakt, Speichertakt) acht LEDs. Per SPI geht das in wenigen Mikrosekunden; hier stark verlangsamt.',
            'Controls eight LEDs with only three output pins (data, shift clock, storage clock). Via SPI this takes a few microseconds; here it is greatly slowed down.') });
        BT.text(s, 95, 134, BT.T('Mikrocontroller', 'microcontroller'), 'klein-beschr');
        c.netzSer = [BT.draht(s, [[160, 110], [250, 110]])];
        c.netzSh = [BT.draht(s, [[160, 160], [250, 160]])];
        c.netzSt = [BT.draht(s, [[160, 210], [250, 210]])];
        BT.text(s, 205, 102, BT.T('Daten', 'data'), 'klein-beschr');
        BT.text(s, 205, 152, BT.T('Schiebetakt', 'shift clock'), 'klein-beschr');
        BT.text(s, 205, 202, BT.T('Speichertakt', 'storage clock'), 'klein-beschr');
        // 74HC595
        const x0 = 350, dx = 56;
        const pins = { ser: ['links', 60 / 220], sh: ['links', 110 / 220], st: ['links', 160 / 220] };
        for (let i = 0; i < 8; i++) pins['q' + i] = ['unten', (x0 + i * dx - 250) / 530];
        BT.block(s, 250, 50, 530, 220, '', pins, { titel: '74HC595',
          hilfeText: () => BT.T(`8-Bit-Schieberegister mit Speicherregister. Im Schieberegister steht ${c.sr.join('')}, an den Ausgängen ${c.latch.join('')} (Q_A … Q_H).`,
            `8-bit shift register with storage register. The shift register holds ${c.sr.join('')}, the outputs show ${c.latch.join('')} (Q_A … Q_H).`) });
        BT.text(s, 256, 114, 'SER', 'klein-beschr', 'start');
        BT.text(s, 256, 164, 'SRCLK', 'klein-beschr', 'start');
        BT.text(s, 256, 214, 'RCLK', 'klein-beschr', 'start');
        BT.text(s, 760, 72, '74HC595', 'beschr', 'end');
        BT.text(s, 330, 97, BT.T('Schieberegister (rückt bei SRCLK weiter)', 'shift register (moves on at SRCLK)'), 'klein-beschr', 'start');
        BT.text(s, 330, 170, BT.T('Speicherregister (übernimmt bei RCLK)', 'storage register (latches at RCLK)'), 'klein-beschr', 'start');
        c.zSr = []; c.zLa = []; c.tSr = []; c.tLa = [];
        for (let i = 0; i < 8; i++) {
          const x = x0 + i * dx;
          c.zSr.push(BT.el(s, 'rect', { x: x - 20, y: 104, width: 40, height: 36, rx: 5, class: 'flaeche' }));
          c.tSr.push(BT.text(s, x, 128, '0', 'beschr'));
          c.zLa.push(BT.el(s, 'rect', { x: x - 20, y: 177, width: 40, height: 36, rx: 5, class: 'flaeche' }));
          c.tLa.push(BT.text(s, x, 201, '0', 'beschr'));
          BT.text(s, x, 260, 'Q_' + QNAMEN[i], 'klein-beschr');
        }
        BT.hilfe(BT.treffer(s, 328, 100, 436, 44), BT.T('Schieberegister', 'Shift register'),
          () => BT.T(`Acht D-Flipflops in Reihe. Bei jedem Schiebetakt wandert jedes Bit eine Zelle nach rechts, links kommt das Bit von SER hinein. Inhalt: ${c.sr.join(' ')}.`,
            `Eight D flip-flops in series. With each shift clock every bit moves one cell to the right; the bit from SER enters on the left. Contents: ${c.sr.join(' ')}.`));
        BT.hilfe(BT.treffer(s, 328, 173, 436, 44), BT.T('Speicherregister', 'Storage register'),
          () => BT.T(`Acht weitere Flipflops, die die Ausgänge treiben. Sie übernehmen den Inhalt des Schieberegisters nur beim Speichertakt – deshalb flackern die LEDs beim Schieben nicht. Inhalt: ${c.latch.join(' ')}.`,
            `Eight more flip-flops that drive the outputs. They take over the contents of the shift register only on the storage clock – so the LEDs do not flicker while shifting. Contents: ${c.latch.join(' ')}.`));
        // LEDs mit eigenen Vorwiderständen
        c.leds = [];
        for (let i = 0; i < 8; i++) {
          const x = x0 + i * dx;
          BT.zweipol(s, 'R', x, 270, x, 330, { halb: 16, hilfe: [BT.T('Vorwiderstand 470 Ω', 'Series resistor 470 Ω'), ''],
            hilfeText: BT.T('Jede LED braucht hier ihren eigenen Widerstand, weil mehrere gleichzeitig leuchten können. Etwa 5,7 mA je LED.', 'Each LED needs its own resistor here, because several can be lit at once. About 5.7 mA per LED.') });
          const led = BT.zweipol(s, 'LED', x, 330, x, 400, { halb: 20, hilfe: ['LED Q_' + QNAMEN[i], ''],
            hilfeText: () => BT.T(`Zeigt Ausgang Q_${QNAMEN[i]} = ${c.latch[i]}. Im Schieberegister wartet an dieser Stelle ${c.sr[i]}.`,
              `Shows output Q_${QNAMEN[i]} = ${c.latch[i]}. In the shift register, ${c.sr[i]} is waiting at this position.`) });
          c.leds.push(led.sym.querySelector('path'));
          BT.draht(s, [[x, 400], [x, 420]]);
          if (i < 7) BT.knoten(s, x, 420);
        }
        BT.draht(s, [[95, 270], [95, 420], [x0 + 7 * dx, 420]]);
        BT.text(s, 200, 412, BT.T('Masse (0 V)', 'ground (0 V)'), 'klein-beschr');
        c.hinweis = BT.text(s, 400, 30, '', 'beschr');
        c.graph = new BT.Zeitgraph(s, { x: 110, y: 452, b: 650, h: 60, spanne: 8, ymin: -0.3, ymax: 6.5, ymaxText: ' ', yminText: ' ',
          titel: BT.T('Signale vom Mikrocontroller', 'Signals from the microcontroller'),
          kurven: [{ klasse: 'kurve1', name: 'SER' }, { klasse: 'kurve3', name: 'SRCLK' }, { klasse: 'kurve2', name: 'RCLK' }] });
        spurText(s, c.graph, 2, 'SER');
        spurText(s, c.graph, 1, 'SRCLK');
        spurText(s, c.graph, 0, 'RCLK');
      },
      aenderung(c, was) {
        if (was === 'bit0' || was === 'bit1') {
          c.ser = was === 'bit1' ? 1 : 0;
          c.verloren = c.sr[7];
          c.sr = [c.ser, ...c.sr.slice(0, 7)];
          c.schiebBis = c.t + 0.35; c.anzahl++;
          c.meldung = 'schieben';
        } else if (was === 'latch') {
          c.latch = c.sr.slice();
          c.speichBis = c.t + 0.35;
          c.meldung = 'latch';
        }
      },
      update(c) {
        const sh = c.t < c.schiebBis, st = c.t < c.speichBis;
        for (let i = 0; i < 8; i++) {
          BT.setText(c.tSr[i], String(c.sr[i])); BT.setText(c.tLa[i], String(c.latch[i]));
          c.zSr[i].style.fill = c.sr[i] ? 'var(--akzent-hell)' : '';
          c.zLa[i].style.fill = c.latch[i] ? 'var(--akzent-hell)' : '';
          BT.leuchte(c.leds[i], [239, 68, 68], c.latch[i] ? 1 : 0.03);
        }
        pegel(c.netzSer, c.ser); pegel(c.netzSh, sh); pegel(c.netzSt, st);
        const neu = c.sr.join('') !== c.latch.join('');
        BT.setText(c.hinweis, sh ? BT.T(`Schiebetakt: Bit ${c.ser} rückt in Q_A ein, alle anderen eine Stelle weiter`, `Shift clock: bit ${c.ser} enters Q_A, all others move one place on`)
          : st ? BT.T('Speichertakt: alle acht Bits gleichzeitig an die Ausgänge', 'Storage clock: all eight bits to the outputs at once')
            : neu ? BT.T('Neue Bits warten im Schieberegister – die LEDs zeigen noch das alte Muster', 'New bits are waiting in the shift register – the LEDs still show the old pattern')
              : BT.T('Ausgänge und Schieberegister stimmen überein', 'Outputs and shift register match'));
        c.graph.add(c.t, [spur(2, c.ser), spur(1, sh), spur(0, st)]);
        const wert = c.latch.reduce((a, b, i) => a + b * (1 << i), 0);
        const an = c.latch.reduce((a, b) => a + b, 0);
        c.anzeige(BT.T('Schieberegister Q_A … Q_H', 'Shift register Q_A … Q_H'), c.sr.join(' '));
        c.anzeige(BT.T('Ausgänge Q_A … Q_H', 'Outputs Q_A … Q_H'), c.latch.join(' '), neu);
        c.anzeige(BT.T('Wert der Ausgänge (Q_H = höchstes Bit)', 'Value of the outputs (Q_H = highest bit)'), String(wert));
        c.anzeige(BT.T('Schiebetakte bisher', 'Shift clocks so far'), String(c.anzahl));
        c.anzeige(BT.T('Zuletzt hinausgeschoben (Q_H′)', 'Last shifted out (Q_H′)'), c.verloren === null ? '–' : String(c.verloren));
        c.anzeige(BT.T('Strom aller LEDs', 'Current of all LEDs'), BT.fmt(an * (UOH2 - ULED) / RV2, 'A'));
      },
    }],
  });
})();
