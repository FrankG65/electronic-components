/* Bauteil: Flipflop */
(() => {
  const ORANGE = 'var(--kurve2)';

  /** Gatter nach DIN EN 60617-12 (Rechteck, Funktionszeichen, Negationskreis am Ausgang). */
  function gatter(s, x, y, b, h, zeichen, neg, eingaenge, opt = {}) {
    const g = BT.el(s, 'g', { class: 'sym-gatter' });
    const rahmen = BT.el(g, 'rect', { x, y, width: b, height: h, class: 'symbol' });
    BT.text(g, x + b / 2, y + 30, zeichen, 'gross-beschr');
    const ym = opt.ausY ?? y + h / 2;
    let aus = [x + b, ym];
    if (neg) { BT.el(g, 'circle', { cx: x + b + 6, cy: ym, r: 6, class: 'symbol' }); aus = [x + b + 12, ym]; }
    const ein = eingaenge.map(yy => [x, yy]);
    for (const p of [...ein, aus]) BT.anschluss(g, p[0], p[1]);
    if (opt.titel) BT.hilfe(BT.treffer(g, x, y, b + 12, h), opt.titel, opt.hilfeText || '');
    return { g, rahmen, ein, aus };
  }

  /** D-Flipflop nach DIN EN 60617-12: Rechteck mit „1D“ und „C1“, Dreieck = flankengesteuerter Takteingang,
   *  Negationskreis am Ausgang Q̄. Bezugspunkt (x, y) = linke obere Ecke. */
  function dFlipflop(s, x, y, b, h, opt = {}) {
    const g = BT.el(s, 'g', { class: 'sym-dff' });
    const rahmen = BT.el(g, 'rect', { x, y, width: b, height: h, class: 'symbol' });
    const d = [x, y + 40], clk = [x, y + h - 40], q = [x + b, y + 40], qn = [x + b + 12, y + h - 40];
    BT.text(g, x + 10, d[1] + 5, '1D', 'beschr', 'start');
    const dreieck = BT.el(g, 'path', { d: `M ${x} ${clk[1] - 10} L ${x + 13} ${clk[1]} L ${x} ${clk[1] + 10} Z`, class: 'symbol' });
    BT.text(g, x + 20, clk[1] + 5, 'C1', 'beschr', 'start');
    BT.el(g, 'circle', { cx: x + b + 6, cy: qn[1], r: 6, class: 'symbol' });
    for (const p of [d, clk, q, qn]) BT.anschluss(g, p[0], p[1]);
    if (opt.titel) BT.hilfe(BT.treffer(g, x, y, b + 12, h), opt.titel, opt.hilfeText || '');
    return { g, rahmen, dreieck, d, clk, q, qn };
  }

  const pegel = (gruppen, an) => gruppen.forEach(g => g && g.querySelectorAll('.draht').forEach(e => { e.style.stroke = an ? ORANGE : ''; }));

  /** Digitale Spuren für den Zeitgraphen: Spur k (von unten gezählt) liegt bei k·2,5 … k·2,5 + 1,2. */
  const spur = (k, an) => k * 2.5 + (an ? 1.2 : 0);
  /** Beschriftung links neben einer Spur. */
  const spurText = (s, gr, k, text) => BT.text(s, gr.x - 8, gr.yp(k * 2.5 + 0.6) + 4, text, 'klein-beschr', 'end');

  BT.register({
    id: 'flipflop', name: 'Flipflop',
    kurz: 'Die kleinste Speicherzelle der Elektronik: Zwei rückgekoppelte Gatter merken sich ein Bit – auch wenn der Taster längst losgelassen ist.',
    suchwoerter: ['flipflop', 'flip-flop', 'rs-flipflop', 'sr-latch', 'latch', 'd-flipflop', 'jk-flipflop', 'bistabil', 'kippstufe', 'speicher', 'takt', '74hc74', 'cd4013', 'register'],
    symbol(svg) {
      BT.el(svg, 'rect', { x: 50, y: 12, width: 60, height: 76, class: 'symbol' });
      BT.text(svg, 55, 37, '1D', 'beschr', 'start');
      BT.el(svg, 'path', { d: 'M 50 60 L 60 68 L 50 76 Z', class: 'symbol' });
      BT.text(svg, 63, 73, 'C1', 'beschr', 'start');
      BT.el(svg, 'circle', { cx: 115, cy: 68, r: 5, class: 'symbol' });
      BT.draht(svg, [[24, 32], [50, 32]]); BT.draht(svg, [[24, 68], [50, 68]]);
      BT.draht(svg, [[110, 32], [136, 32]]); BT.draht(svg, [[120, 68], [136, 68]]);
    },
    abschnitte: {
      aufbau: `
        <p>Ein Flipflop ist eine <b>bistabile Kippstufe</b>: eine Schaltung mit genau zwei stabilen Zuständen, die in jedem davon beliebig lange bleibt. Damit speichert es ein <b>Bit</b>. Seine Ausgänge heißen <b>Q</b> und <b>Q̄</b> („Q quer“) – im Normalbetrieb ist Q̄ immer das Gegenteil von Q.</p>
        <p>Das einfachste Flipflop, das <b>RS-Flipflop</b> (auch SR-Latch), besteht aus nur zwei <a href="#logikgatter">Logikgattern</a>, deren Ausgänge über Kreuz auf den jeweils anderen Eingang zurückgeführt sind. Diese <b>Rückkopplung</b> ist der ganze Trick: Jedes Gatter hält das andere in seinem Zustand fest.</p>
        <ul>
          <li>aus zwei <b>NOR-Gattern</b>: Eingänge S (Setzen) und R (Rücksetzen) sind <i>high-aktiv</i> – eine 1 löst die Aktion aus,</li>
          <li>aus zwei <b>NAND-Gattern</b>: Eingänge S̄ und R̄ sind <i>low-aktiv</i> – eine 0 löst die Aktion aus; im Ruhezustand liegen beide auf 1.</li>
        </ul>
        <p>In der Praxis verwendet man meist <b>taktgesteuerte</b> Flipflops in fertigen ICs. Der <b>74HC74</b> enthält zwei <b>D-Flipflops</b> mit Takteingang (C, auch CLK oder CP) sowie je einem zusätzlichen Setz- und Rücksetzeingang (S̄<sub>D</sub>, R̄<sub>D</sub>), die unabhängig vom Takt wirken. Der <b>CD4013</b> ist das Gegenstück aus der CMOS-4000-Reihe für 3 bis 18 V. Innen bestehen diese Flipflops aus etwa sechs Gattern, die als <b>Master-Slave</b>-Paar arbeiten: Ein erstes Latch nimmt den Eingang auf, solange der Takt 0 ist, ein zweites gibt ihn beim Wechsel auf 1 an den Ausgang weiter.</p>
        <p>Weitere Arten: Das <b>JK-Flipflop</b> (74HC109, CD4027) kennt zusätzlich „Umschalten“, das <b>T-Flipflop</b> (Toggle) wechselt mit jedem Takt seinen Zustand – Grundbaustein jedes <a href="#zaehler">Zählers</a>.</p>`,
      funktion: `
        <p><b>RS-Flipflop aus NOR-Gattern:</b> Ein NOR liefert nur dann 1, wenn beide Eingänge 0 sind. Drückt man S, wird der untere Ausgang Q̄ zu 0. Diese 0 läuft zum oberen Gatter, an dem auch R = 0 liegt – dessen Ausgang Q wird 1. Diese 1 läuft zurück an das untere Gatter und hält Q̄ auf 0, <b>auch wenn S wieder losgelassen wird</b>. Erst ein Druck auf R kippt das Ganze zurück.</p>
        <table>
          <tr><th>S</th><th>R</th><th>Q danach</th><th>Bedeutung</th></tr>
          <tr><td>0</td><td>0</td><td>Q bleibt</td><td>Speichern</td></tr>
          <tr><td>1</td><td>0</td><td>1</td><td>Setzen</td></tr>
          <tr><td>0</td><td>1</td><td>0</td><td>Rücksetzen</td></tr>
          <tr><td>1</td><td>1</td><td>Q = Q̄ = 0</td><td>verboten</td></tr>
        </table>
        <p>Der <b>verbotene Zustand</b> S = R = 1 zerstört nichts, ist aber widersprüchlich: Beim NOR-Flipflop werden Q und Q̄ beide 0 (beim NAND-Flipflop mit S̄ = R̄ = 0 beide 1). Lässt man danach beide Taster <i>gleichzeitig</i> los, entscheidet der Zufall – das Gatter, das um Nanosekunden schneller ist, gewinnt. Deshalb sorgt man dafür, dass dieser Fall nie eintritt.</p>
        <p class="merke">Ein Flipflop speichert, weil seine Ausgänge auf die Eingänge zurückwirken: Das Gatter, das gerade 1 liefert, hält das andere auf 0 und umgekehrt. Das gilt, solange die Versorgung anliegt – ohne Strom ist das Bit verloren (flüchtiger Speicher, wie im Arbeitsspeicher eines Computers).</p>
        <p><b>D-Flipflop:</b> Es hat nur einen Dateneingang D und einen Takteingang C. Der Ausgang übernimmt den Wert von D <b>genau im Augenblick der steigenden Taktflanke</b> (Wechsel von 0 auf 1) und hält ihn bis zur nächsten steigenden Flanke. Ändert sich D zwischen zwei Flanken, passiert am Ausgang nichts. Das kleine <b>Dreieck</b> am Takteingang im Schaltzeichen bedeutet genau das: <i>flankengesteuert</i>. Einen verbotenen Zustand gibt es beim D-Flipflop nicht.</p>
        <p>Damit die Übernahme sicher klappt, muss D eine kurze Zeit vor der Flanke stabil sein (<b>Setup-Zeit</b>) und kurz danach (<b>Haltezeit</b>). Verletzt man diese Zeiten, kann das Flipflop kurz unentschieden zwischen 0 und 1 hängen – man nennt das <b>Metastabilität</b>.</p>
        <p>Ein mechanischer <b>Taster prellt</b>: Seine Kontakte federn beim Schließen einige Millisekunden lang und erzeugen dabei viele kurze Impulse. Am Takteingang eines Flipflops würde jeder davon als Flanke zählen. In echten Schaltungen entprellt man Takttaster deshalb mit RC-Glied und Schmitt-Trigger oder mit einem RS-Flipflop – in der Animation sind die Taster ideal.</p>`,
      formeln: `
        <span class="formel">RS-Flipflop (NOR): Q<sub>neu</sub> = S ∨ (¬R ∧ Q) &nbsp;&nbsp; mit der Bedingung S ∧ R = 0</span>
        <span class="formel">D-Flipflop: Q<sub>neu</sub> = D &nbsp;&nbsp; (bei der steigenden Taktflanke)</span>
        <span class="formel">T-Flipflop: Q<sub>neu</sub> = ¬Q &nbsp;&nbsp; (D-Flipflop mit Q̄ auf D zurückgeführt) &nbsp;→&nbsp; f<sub>aus</sub> = f<sub>Takt</sub> / 2</span>
        <span class="formel">höchste Taktfrequenz: f<sub>max</sub> ≈ 1 / (t<sub>pd</sub> + t<sub>su</sub>)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>74HC74 (bei 4,5 V)</th><th>CD4013B (bei 5 V)</th></tr>
          <tr><td>U<sub>B</sub></td><td>Betriebsspannung</td><td>2 … 6 V</td><td>3 … 18 V</td></tr>
          <tr><td>t<sub>pd</sub></td><td>Verzögerung Takt → Q</td><td>≈ 20 ns</td><td>≈ 150 ns</td></tr>
          <tr><td>t<sub>su</sub></td><td>Setup-Zeit (D vor der Flanke)</td><td>≈ 20 ns (max.)</td><td>≈ 40 ns (max.)</td></tr>
          <tr><td>t<sub>h</sub></td><td>Haltezeit (D nach der Flanke)</td><td>0 ns</td><td>≈ 2 ns (max. 5 ns)</td></tr>
          <tr><td>f<sub>max</sub></td><td>höchste Taktfrequenz</td><td>≈ 31 … 50 MHz</td><td>≈ 3,5 … 7 MHz</td></tr>
          <tr><td>I<sub>O</sub></td><td>Ausgangsstrom</td><td>±4 mA (max. ±25 mA)</td><td>≈ ±0,5 mA</td></tr>
          <tr><td>Inhalt</td><td>Flipflops je Gehäuse</td><td>2 D-FF mit Setzen/Rücksetzen</td><td>2 D-FF mit Setzen/Rücksetzen</td></tr>
        </table>
        <p class="klein">Richtwerte nach typischen Datenblättern. In der Animation läuft alles in starker Zeitlupe; die Gatterlaufzeit ist auf etwa 0,1 s gedehnt, damit man das Kippen verfolgen kann.</p>`,
      anwendungen: `
        <ul>
          <li><b>Taster entprellen</b>: Ein RS-Flipflop mit Umschalttaster liefert genau eine saubere Flanke pro Druck.</li>
          <li><b>Ein/Aus mit zwei Tastern</b>: „Start“ setzt, „Stopp“ setzt zurück – die klassische Selbsthaltung, wie sie früher mit Relais gebaut wurde.</li>
          <li><b>Register</b> in Prozessoren: Acht, 32 oder 64 D-Flipflops mit gemeinsamem Takt speichern ein ganzes Datenwort.</li>
          <li><b>Frequenzteiler</b> und <a href="#zaehler">Zähler</a>: Ein D-Flipflop mit Q̄ auf D halbiert den Takt; mehrere in Kette zählen binär.</li>
          <li><b>Schieberegister</b>: D-Flipflops in Reihe reichen ein Bit pro Takt weiter.</li>
          <li><b>Synchronisieren</b> asynchroner Signale (z. B. eines Tasters) auf den Takt eines Mikrocontrollers – meist mit zwei Flipflops hintereinander gegen Metastabilität.</li>
          <li><b>Statischer Arbeitsspeicher (SRAM)</b>: Jede Speicherzelle ist ein winziges Flipflop aus sechs Transistoren.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#logikgatter">Logikgattern</a>:</b> Sie sind sein Baumaterial – und bilden außen die Steuerlogik, die festlegt, wann ein Flipflop setzt oder rücksetzt.</li>
          <li><b>Mit <a href="#widerstand">Widerständen</a>:</b> als Pull-down oder Pull-up an Tastereingängen, damit kein Eingang offen bleibt.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> 100 nF an der Versorgung jedes ICs; ein RC-Glied am Setzeingang sorgt dafür, dass das Flipflop beim Einschalten in einem definierten Zustand startet (Power-on-Reset).</li>
          <li><b>Mit <a href="#ne555">NE555</a>:</b> Er liefert den Takt – und enthält selbst ein RS-Flipflop, das von zwei Komparatoren gesetzt und rückgesetzt wird.</li>
          <li><b>Mit <a href="#led">LED</a>:</b> zeigt den gespeicherten Zustand an; ein 74HC-Ausgang treibt sie mit Vorwiderstand direkt.</li>
          <li><b>Mit <a href="#relais">Relais</a> oder <a href="#mosfet">MOSFET</a>:</b> schaltet über einen Treiber große Lasten, die das Flipflop ein- und ausschaltet.</li>
        </ul>`,
    },
    sims: [{
      titel: 'RS-Flipflop: zwei Gatter halten sich gegenseitig fest',
      beschreibung: 'Drücke kurz „Setzen“ und lass wieder los: Q bleibt 1 – das Flipflop hat sich das Bit gemerkt. Erst „Rücksetzen“ löscht es. Drücke beide, um den verbotenen Zustand zu sehen. Die Rückkopplung läuft in Zeitlupe (etwa 0,1 s je Gatter). Farbig markierte Leitungen führen 1.',
      viewBox: '0 0 800 532',
      regler: [
        { id: 'art', label: 'Aufbau aus', typ: 'auswahl', wert: 'nor', optionen: [['nor', 'zwei NOR-Gattern'], ['nand', 'zwei NAND-Gattern']] },
        { id: 's', label: 'Taster Setzen (S)', typ: 'schalter', wert: false, an: 'gedrückt', aus: 'losgelassen' },
        { id: 'r', label: 'Taster Rücksetzen (R)', typ: 'schalter', wert: false, an: 'gedrückt', aus: 'losgelassen' },
      ],
      setup(c) {
        const s = c.svg;
        c.q = false; c.qn = true; c.takt = 0;
        BT.zweipol(s, 'bat', 50, 140, 50, 340, { hilfeText: BT.T('Betriebsspannung 5 V. Die Gatter sind ebenfalls daran angeschlossen; diese Leitungen zeigt der Logikplan nicht.',
          'Supply voltage 5 V. The gates are connected to it as well; the logic diagram does not show these wires.') });
        BT.text(s, 18, 245, '5 V', 'beschr');
        BT.draht(s, [[50, 140], [50, 50], [230, 50]]);
        BT.knoten(s, 130, 50);
        BT.draht(s, [[50, 340], [50, 420], [740, 420], [740, 300]]);
        BT.knoten(s, 130, 420); BT.knoten(s, 230, 420); BT.knoten(s, 660, 420);
        c.ketteG = BT.el(s, 'g');
        // Eingangsleitungen zu den Gattern
        c.leitOben = BT.leitungsbruecke(s, [130, 110], [330, 110], [230]);
        c.leitUnten = BT.draht(s, [[230, 340], [330, 340]]);
        BT.knoten(s, 130, 110); BT.knoten(s, 230, 340);
        c.nameOben = BT.text(s, 290, 100, '', 'beschr');
        c.nameUnten = BT.text(s, 290, 330, '', 'beschr');
        c.gatterG = BT.el(s, 'g');
        // Rückkopplung über Kreuz
        c.netzQ = [BT.draht(s, [[442, 140], [620, 140]]), BT.leitungsbruecke(s, [480, 140], [480, 235], [215]),
          BT.draht(s, [[480, 235], [300, 235], [300, 280], [330, 280]])];
        c.netzQn = [BT.draht(s, [[442, 310], [540, 310]]), BT.draht(s, [[500, 310], [500, 215], [310, 215], [310, 170], [330, 170]])];
        BT.knoten(s, 480, 140); BT.knoten(s, 500, 310);
        BT.hilfe(BT.treffer(s, 296, 210, 210, 30), BT.T('Rückkopplung', 'Feedback'),
          () => BT.T(`Jeder Ausgang führt über Kreuz auf einen Eingang des anderen Gatters. So hält Q = ${c.q ? 1 : 0} das untere und Q̄ = ${c.qn ? 1 : 0} das obere Gatter fest – das ist der Speicher. Wo sich die beiden Leitungen kreuzen, sind sie nicht verbunden (Leitungsbrücke).`,
            `Each output is fed crosswise to an input of the other gate. So Q = ${c.q ? 1 : 0} holds the lower gate and Q̄ = ${c.qn ? 1 : 0} holds the upper gate – that is the memory. Where the two wires cross they are not connected (wire bridge).`));
        // Ausgänge mit LEDs
        BT.text(s, 600, 130, 'Q', 'beschr');
        BT.text(s, 520, 300, 'Q̄', 'beschr');
        BT.zweipol(s, 'R', 620, 140, 690, 140, { halb: 18, hilfe: [BT.T('Vorwiderstand 330 Ω', 'Series resistor 330 Ω'), ''], hilfeText: BT.T('Begrenzt den Strom der LED an Q auf etwa 8 mA.', 'Limits the current of the LED at Q to about 8 mA.') });
        BT.draht(s, [[690, 140], [740, 140], [740, 200]]);
        const ledQ = BT.zweipol(s, 'LED', 740, 200, 740, 300, { halb: 22, hilfe: [BT.T('LED an Q', 'LED at Q'), ''],
          hilfeText: () => BT.T(`Zeigt den gespeicherten Zustand: Q = ${c.q ? '1, sie leuchtet' : '0, sie ist dunkel'}.`, `Shows the stored state: Q = ${c.q ? '1, it lights' : '0, it is dark'}.`) });
        BT.zweipol(s, 'R', 540, 310, 610, 310, { halb: 18, hilfe: [BT.T('Vorwiderstand 330 Ω', 'Series resistor 330 Ω'), ''], hilfeText: BT.T('Begrenzt den Strom der LED an Q̄.', 'Limits the current of the LED at Q̄.') });
        BT.draht(s, [[610, 310], [660, 310], [660, 330]]);
        const ledQn = BT.zweipol(s, 'LED', 660, 330, 660, 400, { halb: 20, hilfe: [BT.T('LED an Q̄', 'LED at Q̄'), ''],
          hilfeText: () => BT.T(`Q̄ ist normalerweise das Gegenteil von Q. Gerade Q̄ = ${c.qn ? 1 : 0}${c.q === c.qn ? ' – gleich wie Q: verbotener Zustand!' : '.'}`,
            `Q̄ is normally the opposite of Q. Currently Q̄ = ${c.qn ? 1 : 0}${c.q === c.qn ? ' – the same as Q: forbidden state!' : '.'}`) });
        BT.draht(s, [[660, 400], [660, 420]]);
        c.ledQ = ledQ.sym.querySelector('path'); c.ledQn = ledQn.sym.querySelector('path');
        c.hinweis = BT.text(s, 470, 30, '', 'beschr');
        c.graph = new BT.Zeitgraph(s, { x: 110, y: 450, b: 650, h: 62, spanne: 8, ymin: -0.3, ymax: 6.5, ymaxText: ' ', yminText: ' ',
          titel: BT.T('Zeitdiagramm', 'Time diagram'),
          kurven: [{ klasse: 'kurve1', name: BT.T('Setzen', 'set') }, { klasse: 'kurve3', name: BT.T('Rücksetzen', 'reset') }, { klasse: 'kurve2', name: 'Q' }] });
        spurText(s, c.graph, 2, BT.T('Setzen', 'set'));
        spurText(s, c.graph, 1, BT.T('Rücksetzen', 'reset'));
        spurText(s, c.graph, 0, 'Q');
      },
      aenderung(c, was) {
        const nand = c.p.art === 'nand';
        const umschalten = (id) => () => { const r = c.sim.regler.find(q => q.id === id); r._setze(!c.p[id]); };
        if (was === undefined || was === 'art') {
          c.q = false; c.qn = true;
          // Gatter neu zeichnen
          c.gatterG.remove(); c.gatterG = BT.el(c.svg, 'g');
          c.svg.insertBefore(c.gatterG, c.hinweis);
          const z = nand ? '&' : '≥1';
          const titel = nand ? BT.T('NAND-Gatter', 'NAND gate') : BT.T('NOR-Gatter', 'NOR gate');
          gatter(c.gatterG, 330, 85, 100, 110, z, true, [110, 170], { ausY: 140, titel,
            hilfeText: () => (nand
              ? BT.T(`Oberes Gatter: Q = NICHT(S̄ UND Q̄). Liefert 1, sobald einer seiner Eingänge 0 ist. Gerade Q = ${c.q ? 1 : 0}.`, `Upper gate: Q = NOT(S̄ AND Q̄). Gives 1 as soon as one of its inputs is 0. Currently Q = ${c.q ? 1 : 0}.`)
              : BT.T(`Oberes Gatter: Q = NICHT(R ODER Q̄). Liefert nur 1, wenn R und Q̄ beide 0 sind. Gerade Q = ${c.q ? 1 : 0}.`, `Upper gate: Q = NOT(R OR Q̄). Gives 1 only if R and Q̄ are both 0. Currently Q = ${c.q ? 1 : 0}.`)) });
          gatter(c.gatterG, 330, 255, 100, 110, z, true, [280, 340], { ausY: 310, titel,
            hilfeText: () => (nand
              ? BT.T(`Unteres Gatter: Q̄ = NICHT(R̄ UND Q). Gerade Q̄ = ${c.qn ? 1 : 0}.`, `Lower gate: Q̄ = NOT(R̄ AND Q). Currently Q̄ = ${c.qn ? 1 : 0}.`)
              : BT.T(`Unteres Gatter: Q̄ = NICHT(S ODER Q). Gerade Q̄ = ${c.qn ? 1 : 0}.`, `Lower gate: Q̄ = NOT(S OR Q). Currently Q̄ = ${c.qn ? 1 : 0}.`)) });
          // Eingangsketten: NOR – Taster nach +5 V, Pull-down nach Masse; NAND – Pull-up nach +5 V, Taster nach Masse
          c.ketteG.remove(); c.ketteG = BT.el(c.svg, 'g');
          c.svg.insertBefore(c.ketteG, c.gatterG);
          const oben = nand ? 's' : 'r', unten = nand ? 'r' : 's';
          c.taster = {};
          const kette = (x, yK, eo, eu, id) => {
            const name = id === 's' ? (nand ? 'S̄' : 'S') : (nand ? 'R̄' : 'R');
            const aktion = id === 's' ? BT.T('Setzen', 'Set') : BT.T('Rücksetzen', 'Reset');
            const tasterHilfe = () => BT.T(`${aktion}: ${nand ? 'zieht beim Drücken den Eingang ' + name + ' auf 0 (low-aktiv)' : 'legt beim Drücken 5 V an den Eingang ' + name + ' (high-aktiv)'}. Gerade ${c.p[id] ? 'gedrückt' : 'losgelassen'}. Anklicken schaltet um.`,
              `${aktion}: ${nand ? 'pulls input ' + name + ' to 0 when pressed (active low)' : 'applies 5 V to input ' + name + ' when pressed (active high)'}. Currently ${c.p[id] ? 'pressed' : 'released'}. Click to toggle.`);
            const rHilfe = nand ? BT.T(`Pull-up-Widerstand 10 kΩ: hält ${name} auf 1, solange der Taster nicht gedrückt ist.`, `Pull-up resistor 10 kΩ: keeps ${name} at 1 while the button is not pressed.`)
              : BT.T(`Pull-down-Widerstand 10 kΩ: hält ${name} auf 0, solange der Taster nicht gedrückt ist.`, `Pull-down resistor 10 kΩ: keeps ${name} at 0 while the button is not pressed.`);
            const teil = (y1, y2, taster) => {
              if (taster) {
                const t = BT.zweipol(c.ketteG, 'schalter', x, y1, x, y2, { halb: Math.min(22, (y2 - y1) / 2 - 6), hilfe: [BT.T('Taster ' + name, 'Push-button ' + name), ''], hilfeText: tasterHilfe });
                t.g.style.cursor = 'pointer'; t.g.addEventListener('click', umschalten(id));
                c.taster[id] = t;
                BT.text(c.ketteG, x + 22, (y1 + y2) / 2 + 4, name, 'beschr', 'start');
              } else {
                BT.zweipol(c.ketteG, 'R', x, y1, x, y2, { halb: Math.min(20, (y2 - y1) / 2 - 6), hilfe: [nand ? 'Pull-up 10 kΩ' : 'Pull-down 10 kΩ', ''], hilfeText: rHilfe });
              }
            };
            if (eo[0] > 50) BT.draht(c.ketteG, [[x, 50], [x, eo[0]]]);
            teil(eo[0], eo[1], !nand);
            if (eo[1] < yK) BT.draht(c.ketteG, [[x, eo[1]], [x, yK]]);
            if (eu[0] > yK) BT.draht(c.ketteG, [[x, yK], [x, eu[0]]]);
            teil(eu[0], eu[1], nand);
            if (eu[1] < 420) BT.draht(c.ketteG, [[x, eu[1]], [x, 420]]);
            return name;
          };
          BT.setText(c.nameOben, kette(130, 110, [50, 110], [250, 320], oben));
          BT.setText(c.nameUnten, kette(230, 340, [150, 230], [340, 420], unten));
          c.oben = oben; c.unten = unten;
        }
        for (const id of ['s', 'r']) c.taster[id].g.setzen(!!c.p[id]);
      },
      update(c, dt) {
        const nand = c.p.art === 'nand';
        // Pegel an den Gattereingängen
        const lev = (id) => (nand ? !c.p[id] : !!c.p[id]);
        const eOben = lev(c.oben), eUnten = lev(c.unten);
        // Gatterlaufzeit in Zeitlupe: alle 0,1 s rechnen beide Gatter gleichzeitig einen Schritt
        c.takt += dt;
        while (c.takt >= 0.1) {
          c.takt -= 0.1;
          const f = nand ? (a, b) => !(a && b) : (a, b) => !(a || b);
          const q = f(eOben, c.qn), qn = f(eUnten, c.q);
          c.q = q; c.qn = qn;
        }
        const verboten = c.p.s && c.p.r;
        pegel([c.leitOben], eOben); pegel([c.leitUnten], eUnten);
        pegel(c.netzQ, c.q); pegel(c.netzQn, c.qn);
        BT.leuchte(c.ledQ, [239, 68, 68], c.q ? 1 : 0.03);
        BT.leuchte(c.ledQn, [34, 197, 94], c.qn ? 1 : 0.03);
        BT.setText(c.hinweis, verboten ? BT.T('Verboten: Setzen und Rücksetzen zugleich – Q und Q̄ sind gleich!', 'Forbidden: set and reset at once – Q and Q̄ are equal!')
          : c.p.s ? BT.T('Setzen gedrückt: Q wird 1', 'Set pressed: Q becomes 1')
            : c.p.r ? BT.T('Rücksetzen gedrückt: Q wird 0', 'Reset pressed: Q becomes 0')
              : BT.T(`Kein Taster gedrückt: Das Flipflop speichert Q = ${c.q ? 1 : 0}`, `No button pressed: the flip-flop stores Q = ${c.q ? 1 : 0}`));
        c.graph.add(c.t, [spur(2, c.p.s), spur(1, c.p.r), spur(0, c.q)]);
        const name = (id) => (id === 's' ? (nand ? 'S̄' : 'S') : (nand ? 'R̄' : 'R'));
        c.anzeige(BT.T('Eingang ' + name('s'), 'Input ' + name('s')), lev('s') ? '1' : '0');
        c.anzeige(BT.T('Eingang ' + name('r'), 'Input ' + name('r')), lev('r') ? '1' : '0');
        c.anzeige(BT.T('Ausgang Q', 'Output Q'), c.q ? '1' : '0', c.q);
        c.anzeige(BT.T('Ausgang Q̄', 'Output Q̄'), c.qn ? '1' : '0');
        c.anzeige(BT.T('Betriebsart', 'Mode'), verboten ? BT.T('verboten', 'forbidden') : c.p.s ? BT.T('Setzen', 'set') : c.p.r ? BT.T('Rücksetzen', 'reset') : BT.T('Speichern', 'store'), verboten);
        c.anzeige(BT.T('Eingänge aktiv bei', 'Inputs active at'), nand ? BT.T('0 (low-aktiv)', '0 (active low)') : BT.T('1 (high-aktiv)', '1 (active high)'));
      },
    }, {
      titel: 'D-Flipflop: Übernahme nur bei der Taktflanke',
      beschreibung: 'Stelle den D-Eingang ein und gib einen Taktimpuls: Erst bei der steigenden Flanke übernimmt Q den Wert von D. Ändere D zwischendurch – Q bleibt, bis die nächste Flanke kommt. Mit „Dauertakt“ läuft ein Takt von 0,5 Hz.',
      viewBox: '0 0 800 510',
      regler: [
        { id: 'd', label: 'Taster D (Daten)', typ: 'schalter', wert: true, an: 'gedrückt (D = 1)', aus: 'losgelassen (D = 0)' },
        { id: 'puls', label: 'Takt-Taster', typ: 'knopf', text: 'Taktimpuls geben' },
        { id: 'dauer', label: 'Dauertakt 0,5 Hz', typ: 'schalter', wert: false, an: 'läuft', aus: 'aus' },
      ],
      setup(c) {
        const s = c.svg;
        c.q = false; c.taktBis = -1; c.altTakt = false; c.flanken = 0; c.blitz = 0; c.ueber = null;
        BT.zweipol(s, 'bat', 50, 140, 50, 320, { hilfeText: BT.T('Betriebsspannung 5 V für Taster und Flipflop (74HC74: Pin 14 an +5 V, Pin 7 an Masse).', 'Supply voltage 5 V for the push-buttons and the flip-flop (74HC74: pin 14 to +5 V, pin 7 to ground).') });
        BT.text(s, 18, 235, '5 V', 'beschr');
        BT.draht(s, [[50, 140], [50, 60], [240, 60]]);
        BT.knoten(s, 150, 60);
        // D-Taster mit Pull-down
        c.tD = BT.zweipol(s, 'schalter', 150, 60, 150, 140, { halb: 24, hilfe: [BT.T('Taster D', 'Push-button D'), ''],
          hilfeText: () => BT.T(`Legt den Wert am Dateneingang fest: gerade D = ${c.p.d ? 1 : 0}. Anklicken schaltet um. Das Flipflop reagiert darauf erst bei der nächsten Taktflanke.`,
            `Sets the value at the data input: currently D = ${c.p.d ? 1 : 0}. Click to toggle. The flip-flop only reacts at the next clock edge.`) });
        c.tD.g.style.cursor = 'pointer';
        c.tD.g.addEventListener('click', () => { const r = c.sim.regler.find(q => q.id === 'd'); r._setze(!c.p.d); });
        BT.text(s, 132, 105, 'D', 'beschr', 'end');
        c.netzD = [BT.draht(s, [[150, 140], [150, 240]]), BT.leitungsbruecke(s, [150, 170], [340, 170], [240])];
        BT.knoten(s, 150, 170);
        BT.zweipol(s, 'R', 150, 240, 150, 310, { halb: 20, hilfe: ['Pull-down 10 kΩ', ''], hilfeText: BT.T('Hält D auf 0, solange der Taster offen ist.', 'Keeps D at 0 while the button is open.') });
        BT.draht(s, [[150, 310], [150, 360]]);
        // Takt-Taster mit Pull-down
        c.tC = BT.zweipol(s, 'schalter', 240, 60, 240, 140, { halb: 24, hilfe: [BT.T('Takt-Taster', 'Clock push-button'), ''],
          hilfeText: () => BT.T(`Erzeugt den Takt. Beim Schließen steigt C von 0 auf 1 – diese Flanke löst die Übernahme aus. Gerade C = ${c.takt ? 1 : 0}. Anklicken gibt einen Impuls. (Ein echter Taster müsste dafür entprellt sein.)`,
            `Generates the clock. On closing, C rises from 0 to 1 – this edge triggers the transfer. Currently C = ${c.takt ? 1 : 0}. Click to give a pulse. (A real push-button would have to be debounced for this.)`) });
        c.tC.g.style.cursor = 'pointer';
        c.tC.g.addEventListener('click', () => c.sim.aenderung(c, 'puls'));
        BT.text(s, 264, 105, BT.T('Takt', 'clock'), 'beschr', 'start');
        c.netzC = [BT.draht(s, [[240, 140], [240, 280]]), BT.draht(s, [[240, 250], [340, 250]])];
        BT.knoten(s, 240, 250);
        BT.zweipol(s, 'R', 240, 280, 240, 340, { halb: 20, hilfe: ['Pull-down 10 kΩ', ''], hilfeText: BT.T('Hält den Takteingang auf 0, solange der Taster offen ist.', 'Keeps the clock input at 0 while the button is open.') });
        BT.draht(s, [[240, 340], [240, 360]]);
        // Flipflop
        BT.text(s, 400, 120, BT.T('½ 74HC74', '½ 74HC74'), 'klein-beschr');
        c.ff = dFlipflop(s, 340, 130, 120, 160, { titel: BT.T('D-Flipflop', 'D flip-flop'),
          hilfeText: () => BT.T(`„1D“ ist der Dateneingang, „C1“ der Takt; das Dreieck heißt: Übernahme bei der steigenden Flanke. Gespeichert: Q = ${c.q ? 1 : 0}. Bisher ${c.flanken} Taktflanken.`,
            `“1D” is the data input, “C1” the clock; the triangle means: transfer on the rising edge. Stored: Q = ${c.q ? 1 : 0}. ${c.flanken} clock edges so far.`) });
        // Ausgänge
        c.netzQ = [BT.draht(s, [[460, 170], [560, 170]])];
        BT.text(s, 500, 160, 'Q', 'beschr');
        BT.zweipol(s, 'R', 560, 170, 630, 170, { halb: 18, hilfe: [BT.T('Vorwiderstand 330 Ω', 'Series resistor 330 Ω'), ''], hilfeText: BT.T('Begrenzt den Strom der LED an Q.', 'Limits the current of the LED at Q.') });
        c.netzQ.push(BT.draht(s, [[630, 170], [720, 170], [720, 200]]));
        const ledQ = BT.zweipol(s, 'LED', 720, 200, 720, 300, { halb: 22, hilfe: [BT.T('LED an Q', 'LED at Q'), ''],
          hilfeText: () => BT.T(`Leuchtet, wenn Q = 1. Gerade Q = ${c.q ? 1 : 0}.`, `Lights when Q = 1. Currently Q = ${c.q ? 1 : 0}.`) });
        c.netzQn = [BT.draht(s, [[472, 250], [520, 250]])];
        BT.text(s, 496, 240, 'Q̄', 'beschr');
        BT.zweipol(s, 'R', 520, 250, 590, 250, { halb: 18, hilfe: [BT.T('Vorwiderstand 330 Ω', 'Series resistor 330 Ω'), ''], hilfeText: BT.T('Begrenzt den Strom der LED an Q̄.', 'Limits the current of the LED at Q̄.') });
        c.netzQn.push(BT.draht(s, [[590, 250], [640, 250], [640, 270]]));
        const ledQn = BT.zweipol(s, 'LED', 640, 270, 640, 340, { halb: 20, hilfe: [BT.T('LED an Q̄', 'LED at Q̄'), ''],
          hilfeText: () => BT.T(`Zeigt den umgekehrten Zustand: Q̄ = ${c.q ? 0 : 1}.`, `Shows the inverted state: Q̄ = ${c.q ? 0 : 1}.`) });
        BT.draht(s, [[640, 340], [640, 360]]);
        BT.draht(s, [[50, 320], [50, 360], [720, 360], [720, 300]]);
        BT.knoten(s, 150, 360); BT.knoten(s, 240, 360); BT.knoten(s, 640, 360);
        c.ledQ = ledQ.sym.querySelector('path'); c.ledQn = ledQn.sym.querySelector('path');
        c.hinweis = BT.text(s, 520, 36, '', 'beschr');
        c.graph = new BT.Zeitgraph(s, { x: 110, y: 400, b: 650, h: 92, spanne: 10, ymin: -0.3, ymax: 6.5, ymaxText: ' ', yminText: ' ',
          titel: BT.T('Zeitdiagramm', 'Time diagram'),
          kurven: [{ klasse: 'kurve3', name: BT.T('Takt C', 'clock C') }, { klasse: 'kurve1', name: 'D' }, { klasse: 'kurve2', name: 'Q' }] });
        spurText(s, c.graph, 2, BT.T('Takt C', 'clock C'));
        spurText(s, c.graph, 1, 'D');
        spurText(s, c.graph, 0, 'Q');
      },
      aenderung(c, was) {
        if (was === 'puls') c.taktBis = c.t + 0.4;
        c.tD.g.setzen(!!c.p.d);
      },
      update(c, dt) {
        const dauer = c.p.dauer && (c.t % 2) < 1;
        c.takt = c.t < c.taktBis || dauer;
        if (c.takt && !c.altTakt) {            // steigende Flanke: D übernehmen
          c.ueber = !!c.p.d; c.q = c.ueber; c.flanken++; c.blitz = 0.35;
        }
        c.altTakt = c.takt;
        c.blitz = Math.max(0, c.blitz - dt);
        c.tC.g.setzen(c.takt);
        c.ff.dreieck.style.fill = c.blitz > 0 ? 'var(--akzent2)' : '';
        pegel(c.netzD, c.p.d); pegel(c.netzC, c.takt); pegel(c.netzQ, c.q); pegel(c.netzQn, !c.q);
        BT.leuchte(c.ledQ, [239, 68, 68], c.q ? 1 : 0.03);
        BT.leuchte(c.ledQn, [34, 197, 94], c.q ? 0.03 : 1);
        BT.setText(c.hinweis, c.blitz > 0 ? BT.T(`Steigende Flanke: Q übernimmt D = ${c.q ? 1 : 0}`, `Rising edge: Q takes D = ${c.q ? 1 : 0}`)
          : (!!c.p.d !== c.q) ? BT.T('D und Q sind verschieden – Q wartet auf die nächste Flanke', 'D and Q differ – Q waits for the next edge')
            : BT.T(`Q speichert ${c.q ? 1 : 0}`, `Q stores ${c.q ? 1 : 0}`));
        c.graph.add(c.t, [spur(2, c.takt), spur(1, c.p.d), spur(0, c.q)]);
        c.anzeige(BT.T('Dateneingang D', 'Data input D'), c.p.d ? '1' : '0');
        c.anzeige(BT.T('Takt C', 'Clock C'), c.takt ? '1' : '0');
        c.anzeige(BT.T('Ausgang Q', 'Output Q'), c.q ? '1' : '0', c.q);
        c.anzeige(BT.T('Ausgang Q̄', 'Output Q̄'), c.q ? '0' : '1');
        c.anzeige(BT.T('Steigende Flanken', 'Rising edges'), String(c.flanken));
        c.anzeige(BT.T('Zuletzt übernommen', 'Last transferred'), c.ueber === null ? BT.T('noch nichts', 'nothing yet') : 'D = ' + (c.ueber ? 1 : 0));
        c.anzeige(BT.T('D und Q', 'D and Q'), (!!c.p.d === c.q) ? BT.T('gleich', 'equal') : BT.T('verschieden – wartet auf Flanke', 'different – waiting for edge'), !!c.p.d !== c.q);
      },
    }],
  });
})();
