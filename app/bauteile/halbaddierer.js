/* Schaltung: Halbaddierer (und Volladdierer) */
(() => {
  const UOH = 4.8, ULED = 2.0, RV = 330;   // 74HC-Ausgang, rote/grüne LED, Vorwiderstand

  /** Gatter nach DIN EN 60617-12 wie in app/bauteile/logikgatter.js: Rechteck mit Funktionszeichen oben,
   *  Eingänge links (y-Werte), Ausgang rechts; alle Anschlüsse werden gemeldet. */
  function gatter(s, x, y, b, h, zeichen, eingaenge, opt = {}) {
    const g = BT.el(s, 'g', { class: 'sym-gatter' });
    const rahmen = BT.el(g, 'rect', { x, y, width: b, height: h, class: 'symbol' });
    BT.text(g, x + b / 2, y + 28, zeichen, 'gross-beschr');
    const aus = [x + b, opt.ausY ?? y + h / 2];
    const ein = eingaenge.map(yy => [x, yy]);
    for (const p of [...ein, aus]) BT.anschluss(g, p[0], p[1]);
    if (opt.titel) BT.hilfe(BT.treffer(g, x, y, b, h), opt.titel, opt.hilfeText || '');
    return { g, rahmen, ein, aus };
  }

  /** Leitungen eines Netzes nach Pegel einfärben (1 = orange). */
  const pegel = (gruppen, an) => gruppen.forEach(g => g.querySelectorAll('.draht').forEach(e => { e.style.stroke = an ? 'var(--kurve2)' : ''; }));
  const bit = (v) => (v ? 1 : 0);

  BT.register({
    id: 'halbaddierer', name: 'Halbaddierer',
    kurz: 'Ein XOR- und ein UND-Gatter addieren zwei Bits: Das XOR liefert die Summe, das UND den Übertrag. Aus solchen Bausteinen rechnet jeder Prozessor.',
    suchwoerter: ['halbaddierer', 'volladdierer', 'addierer', 'half adder', 'full adder', 'xor', 'und', 'and', 'summe', 'übertrag', 'carry', 'binär', 'dualzahl', '74hc283', 'rechenwerk', 'alu'],
    symbol(svg) {
      const x = gatter(svg, 70, 8, 40, 38, '=1', [17, 37]);
      const u = gatter(svg, 70, 54, 40, 38, '&', [63, 83]);
      BT.draht(svg, [[14, 17], x.ein[0]]);
      BT.knoten(svg, 34, 17);
      BT.draht(svg, [[34, 17], [34, 83], u.ein[1]]);
      BT.leitungsbruecke(svg, [14, 63], [50, 63], [34], 5);
      BT.knoten(svg, 50, 63);
      BT.draht(svg, [[50, 63], [50, 37], x.ein[1]]);
      BT.draht(svg, [[50, 63], u.ein[0]]);
      BT.draht(svg, [x.aus, [138, 27]]);
      BT.draht(svg, [u.aus, [138, 73]]);
      BT.text(svg, 8, 21, 'A', 'klein-beschr', 'middle');
      BT.text(svg, 8, 67, 'B', 'klein-beschr', 'middle');
      BT.text(svg, 148, 31, 'S', 'klein-beschr', 'middle');
      BT.text(svg, 148, 77, 'C', 'klein-beschr', 'middle');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Halbaddierer ist die kleinste Rechenschaltung: Er addiert zwei einzelne Bits A und B. Er besteht aus nur zwei <a href="#logikgatter">Logikgattern</a>:</p>
        <ul>
          <li>einem <b>XOR-Gatter</b> (Exklusiv-ODER, Zeichen „=1“) für die <b>Summe S</b> – im 74HC86 stecken vier davon,</li>
          <li>einem <b>UND-Gatter</b> (Zeichen „&amp;“) für den <b>Übertrag C</b> (englisch <i>carry</i>) – zum Beispiel aus dem 74HC08.</li>
        </ul>
        <p>Beide Gatter bekommen dieselben Eingänge: Die Leitungen von A und B verzweigen sich an <b>Knotenpunkten</b> und laufen zu beiden Gattern. Wo sich dabei zwei Leitungen ohne Verbindung kreuzen, zeigt ein kleiner Bogen (Leitungsbrücke), dass sie sich nicht berühren.</p>
        <p>In der Animation kommen die Eingänge von zwei Schaltern gegen +5 V; je ein <a href="#widerstand">Pull-down-Widerstand</a> (10 kΩ) hält den Eingang auf 0, solange der Schalter offen ist. Die Ausgänge treiben über 330-Ω-Vorwiderstände je eine <a href="#led">LED</a>. Versorgung und Masse der Gatter-ICs (Pin 14 und Pin 7) lässt man in Logikplänen üblicherweise weg.</p>
        <p>Der <b>Volladdierer</b> (zweites Bild) addiert zusätzlich einen Übertrag C<sub>in</sub> von der vorherigen Stelle. Er besteht aus zwei Halbaddierern und einem ODER-Gatter („≥1“), das die beiden Teilüberträge zusammenfasst – zusammen fünf Gatter.</p>`,
      funktion: `
        <p>Im Zweiersystem gibt es nur die Ziffern 0 und 1. Die Addition zweier Bits hat vier Fälle:</p>
        <table>
          <tr><th>A</th><th>B</th><th>A + B</th><th>Übertrag C</th><th>Summe S</th></tr>
          <tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
          <tr><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td></tr>
          <tr><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td></tr>
          <tr><td>1</td><td>1</td><td>2 = binär 10</td><td>1</td><td>0</td></tr>
        </table>
        <p>Die Spalte S ist genau die Wahrheitstabelle von <b>XOR</b>: 1, wenn die Eingänge verschieden sind. Die Spalte C ist die von <b>UND</b>: 1 nur, wenn beide 1 sind. Bei 1 + 1 entsteht wie beim schriftlichen Rechnen mit Dezimalzahlen ein Übertrag in die nächste Stelle („0 hin, 1 im Sinn“).</p>
        <p>„Halb“ heißt der Addierer, weil er keinen Übertrag von einer vorherigen Stelle aufnehmen kann – er taugt nur für die niedrigste Stelle. Für jede weitere Stelle braucht man einen <b>Volladdierer</b> mit drei Eingängen A, B und C<sub>in</sub>: Der erste Halbaddierer addiert A und B, der zweite addiert dazu C<sub>in</sub>. Entsteht in einem der beiden ein Übertrag, ist C<sub>out</sub> = 1; beide zugleich kann nicht passieren, deshalb genügt ein ODER.</p>
        <p class="merke">Ein Halbaddierer ist ein XOR plus ein UND. Ein Volladdierer sind zwei Halbaddierer plus ein ODER. Schaltet man n Volladdierer hintereinander und gibt jeweils C<sub>out</sub> an C<sub>in</sub> der nächsten Stelle weiter, entsteht ein n-Bit-Addierer.</p>
        <p>Bei diesem <b>Ripple-Carry-Addierer</b> muss der Übertrag nacheinander durch alle Stellen „rieseln“; jede Stufe kostet eine Gatterlaufzeit. Schnelle Addierer wie der <b>74HC283</b> (4 Bit) berechnen die Überträge deshalb mit zusätzlicher Logik vorab (<i>Carry-Lookahead</i>). Prozessoren addieren 64-Bit-Zahlen in einem einzigen Takt – mit genau diesen Ideen, nur milliardenfach in Silizium.</p>`,
      formeln: `
        <span class="formel">Halbaddierer: S = A ⊕ B &nbsp;&nbsp; C = A ∧ B</span>
        <span class="formel">Volladdierer: S = A ⊕ B ⊕ C<sub>in</sub> &nbsp;&nbsp; C<sub>out</sub> = (A ∧ B) ∨ (C<sub>in</sub> ∧ (A ⊕ B))</span>
        <span class="formel">Zahlenwert: A + B + C<sub>in</sub> = 2 · C<sub>out</sub> + S</span>
        <span class="formel">Laufzeit Ripple-Carry: t ≈ n · t<sub>Übertrag</sub> &nbsp;&nbsp; (n Stellen)</span>
        <table>
          <tr><th>Baustein</th><th>Inhalt</th><th>Kennwerte (74HC, 5 V)</th></tr>
          <tr><td>74HC86</td><td>4 × XOR mit 2 Eingängen</td><td>t<sub>pd</sub> ≈ 11 ns</td></tr>
          <tr><td>74HC08</td><td>4 × UND mit 2 Eingängen</td><td>t<sub>pd</sub> ≈ 7 ns</td></tr>
          <tr><td>74HC32</td><td>4 × ODER mit 2 Eingängen</td><td>t<sub>pd</sub> ≈ 6 ns</td></tr>
          <tr><td>74HC283</td><td>4-Bit-Volladdierer mit schnellem Übertrag</td><td>A + B → Σ in ≈ 20 ns, C<sub>in</sub> → C<sub>out</sub> ≈ 15 ns</td></tr>
          <tr><td>CD4008</td><td>4-Bit-Volladdierer (CMOS 3 … 18 V)</td><td>deutlich langsamer: A + B → Σ ≈ 400 ns, C<sub>in</sub> → C<sub>out</sub> ≈ 170 ns bei 5 V</td></tr>
        </table>
        <p class="klein">Richtwerte nach typischen Datenblättern. Ein Halbaddierer belegt je ein Gatter aus einem 74HC86 und einem 74HC08; ein Volladdierer zusätzlich ein Gatter aus dem 74HC32. In der Animation: 5 V, Ausgänge mit 330 Ω und LED belastet (U<sub>OH</sub> ≈ 4,8 V, LED-Strom ≈ 8,5 mA).</p>`,
      anwendungen: `
        <ul>
          <li><b>Rechenwerk (ALU)</b> jedes Prozessors und Mikrocontrollers: Addieren, und über das Zweierkomplement auch Subtrahieren</li>
          <li><b>Zähler und Adressrechnung</b>: „plus 1“ ist ein Addierer mit B = 0 und C<sub>in</sub> = 1</li>
          <li><b>Prüfsummen und Paritätsbits</b>: Das XOR-Gatter des Halbaddierers ist zugleich ein 2-Bit-Paritätsgenerator</li>
          <li><b>Lehre und Experiment</b>: Der Halbaddierer ist der klassische Einstieg in die Digitaltechnik – mit zwei Schaltern, zwei Gattern und zwei LEDs aufgebaut</li>
          <li><b>Multiplizierer</b>: Hardware-Multiplikation besteht aus vielen Volladdierern in Reihen und Spalten</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#logikgatter">Logikgattern</a>:</b> XOR, UND und ODER sind die Bausteine; dort stehen Aufbau, Pegel und Wahrheitstabellen der einzelnen Gatter.</li>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> Pull-down-Widerstände an Schalter-Eingängen verhindern offene CMOS-Eingänge; Vorwiderstände begrenzen den LED-Strom.</li>
          <li><b>Mit <a href="#led">LED</a>:</b> zeigen die Ergebnisbits an. Ein 74HC-Ausgang darf etwa 4 bis 6 mA sicher liefern, kurzzeitig mehr.</li>
          <li><b>Mit <a href="#taster">Taster</a>:</b> Mechanische Kontakte prellen; für eine Addition ist das egal, für einen Zähler am Eingang nicht.</li>
          <li><b>Mit <a href="#flipflop">Flipflop</a> und <a href="#zaehler">Zähler</a>:</b> Addierer und Speicher zusammen ergeben einen Akkumulator – das Herz einfacher Rechenmaschinen.</li>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> Er enthält Addierer schon in seiner ALU; als eigene Schaltung braucht man sie nur noch zum Lernen oder in sehr schneller Spezialhardware.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Halbaddierer: zwei Schalter, XOR und UND',
      beschreibung: 'Schalte A und B (Knöpfe rechts oder direkt auf die Schalter klicken). Das XOR-Gatter bildet die Summe S, das UND-Gatter den Übertrag C. Farbig markierte Leitungen führen 1 (5 V); die aktive Zeile der Wahrheitstabelle ist hervorgehoben.',
      viewBox: '0 0 800 500',
      regler: [
        { id: 'a', label: 'Schalter A', typ: 'schalter', wert: true, an: 'zu (1)', aus: 'offen (0)' },
        { id: 'b', label: 'Schalter B', typ: 'schalter', wert: false, an: 'zu (1)', aus: 'offen (0)' },
      ],
      setup(c) {
        const s = c.svg;
        const umschalten = (id) => () => { const r = c.sim.regler.find(q => q.id === id); r._setze(!c.p[id]); };
        // Versorgung
        BT.zweipol(s, 'bat', 40, 150, 40, 300, { hilfeText: BT.T('Betriebsspannung 5 V für Schalter und Gatter. Die Gatter-ICs sind ebenfalls an 5 V und Masse angeschlossen; diese Leitungen lässt man in Logikplänen weg.',
          'Supply voltage 5 V for the switches and gates. The gate ICs are also connected to 5 V and ground; logic diagrams leave these lines out.') });
        BT.text(s, 64, 230, '5 V', 'beschr', 'start');
        BT.draht(s, [[40, 150], [40, 80], [100, 80], [100, 230]]);
        BT.knoten(s, 100, 130);
        // Schalter
        const schalterHilfe = (id) => () => BT.T(`Legt im geschlossenen Zustand 5 V an Eingang ${id.toUpperCase()}. Gerade ${c.p[id] ? 'zu: ' + id.toUpperCase() + ' = 1' : 'offen: ' + id.toUpperCase() + ' = 0'}. Anklicken schaltet um.`,
          `Applies 5 V to input ${id.toUpperCase()} when closed. Currently ${c.p[id] ? 'closed: ' + id.toUpperCase() + ' = 1' : 'open: ' + id.toUpperCase() + ' = 0'}. Click to toggle.`);
        c.sA = BT.zweipol(s, 'schalter', 100, 130, 170, 130, { halb: 22, hilfe: [BT.T('Schalter A', 'Switch A'), ''], hilfeText: schalterHilfe('a') });
        c.sB = BT.zweipol(s, 'schalter', 100, 230, 170, 230, { halb: 22, hilfe: [BT.T('Schalter B', 'Switch B'), ''], hilfeText: schalterHilfe('b') });
        for (const [t, id] of [[c.sA, 'a'], [c.sB, 'b']]) { t.g.style.cursor = 'pointer'; t.g.addEventListener('click', umschalten(id)); }
        BT.text(s, 135, 108, 'A', 'beschr');
        BT.text(s, 135, 208, 'B', 'beschr');
        // Netz A: zum XOR, über einen Knoten zum UND, Pull-down nach Masse
        c.netzA = [BT.draht(s, [[170, 130], [360, 130]]), BT.draht(s, [[220, 130], [220, 300]]), BT.draht(s, [[280, 130], [280, 350], [360, 350]])];
        BT.knoten(s, 220, 130); BT.knoten(s, 280, 130);
        // Netz B: springt mit Leitungsbrücken über die senkrechten Leitungen von A
        c.netzB = [BT.leitungsbruecke(s, [170, 230], [320, 230], [220, 280]), BT.draht(s, [[250, 230], [250, 320]]),
          BT.draht(s, [[320, 230], [320, 170], [360, 170]]), BT.draht(s, [[320, 230], [320, 310], [360, 310]])];
        BT.knoten(s, 250, 230); BT.knoten(s, 320, 230);
        const pd = (n) => BT.T(`Pull-down-Widerstand 10 kΩ: Hält Eingang ${n} auf 0, solange der Schalter offen ist. Ohne ihn wäre der CMOS-Eingang offen und sein Pegel zufällig.`,
          `Pull-down resistor 10 kΩ: keeps input ${n} at 0 while the switch is open. Without it the CMOS input would float and its level would be random.`);
        BT.zweipol(s, 'R', 220, 300, 220, 380, { halb: 20, hilfe: [BT.T('Pull-down A', 'Pull-down A'), ''], hilfeText: pd('A') });
        BT.zweipol(s, 'R', 250, 320, 250, 400, { halb: 20, hilfe: [BT.T('Pull-down B', 'Pull-down B'), ''], hilfeText: pd('B') });
        BT.text(s, 206, 345, '10 kΩ', 'klein-beschr', 'end');
        BT.text(s, 264, 395, '10 kΩ', 'klein-beschr', 'start');
        BT.draht(s, [[220, 380], [220, 470]]);
        BT.draht(s, [[250, 400], [250, 470]]);
        c.pegelA = BT.text(s, 196, 118, '', 'klein-beschr');
        c.pegelB = BT.text(s, 196, 212, '', 'klein-beschr');
        // Gatter
        const xor = gatter(s, 360, 110, 80, 80, '=1', [130, 170], { titel: BT.T('XOR-Gatter (Summe)', 'XOR gate (sum)'),
          hilfeText: () => BT.T(`Exklusiv-ODER, z. B. im 74HC86: 1, wenn A und B verschieden sind. Gerade ${bit(c.p.a)} ⊕ ${bit(c.p.b)} = ${bit(c.S)} – das ist die Summenstelle S.`,
            `Exclusive OR, e.g. in the 74HC86: 1 if A and B differ. Currently ${bit(c.p.a)} ⊕ ${bit(c.p.b)} = ${bit(c.S)} – this is the sum bit S.`) });
        const und = gatter(s, 360, 290, 80, 80, '&', [310, 350], { titel: BT.T('UND-Gatter (Übertrag)', 'AND gate (carry)'),
          hilfeText: () => BT.T(`UND, z. B. im 74HC08: 1 nur, wenn A und B beide 1 sind. Gerade ${bit(c.p.a)} ∧ ${bit(c.p.b)} = ${bit(c.C)} – das ist der Übertrag C in die nächste Stelle.`,
            `AND, e.g. in the 74HC08: 1 only if A and B are both 1. Currently ${bit(c.p.a)} ∧ ${bit(c.p.b)} = ${bit(c.C)} – this is the carry C into the next digit.`) });
        c.xorRahmen = xor.rahmen; c.undRahmen = und.rahmen;
        // Ausgang S
        c.netzS = [BT.draht(s, [xor.aus, [490, 150]])];
        BT.text(s, 466, 142, 'S', 'beschr');
        const rHilfe = (was) => () => BT.T(`Vorwiderstand 330 Ω für die LED ${was}. Strom gerade ${BT.fmt(was === 'S' ? c.iS : c.iC, 'A')}.`, `Series resistor 330 Ω for LED ${was}. Current right now ${BT.fmt(was === 'S' ? c.iS : c.iC, 'A')}.`);
        BT.zweipol(s, 'R', 490, 150, 550, 150, { halb: 18, hilfe: [BT.T('Vorwiderstand 330 Ω', 'Series resistor 330 Ω'), ''], hilfeText: rHilfe('S') });
        c.netzS.push(BT.draht(s, [[550, 150], [600, 150], [600, 200]]));
        const ledS = BT.zweipol(s, 'LED', 600, 200, 600, 280, { halb: 22, hilfe: [BT.T('LED Summe S', 'LED sum S'), ''],
          hilfeText: () => BT.T(`Zeigt die Summenstelle: S = ${bit(c.S)}.`, `Shows the sum bit: S = ${bit(c.S)}.`) });
        c.ledS = ledS.sym.querySelector('path');
        BT.text(s, 584, 236, BT.T('Summe', 'sum'), 'klein-beschr', 'end');
        BT.text(s, 584, 254, 'S', 'beschr', 'end');
        // Ausgang C
        c.netzC = [BT.draht(s, [und.aus, [470, 330]])];
        BT.text(s, 456, 322, 'C', 'beschr');
        BT.zweipol(s, 'R', 470, 330, 530, 330, { halb: 18, hilfe: [BT.T('Vorwiderstand 330 Ω', 'Series resistor 330 Ω'), ''], hilfeText: rHilfe('C') });
        c.netzC.push(BT.draht(s, [[530, 330], [540, 330], [540, 360]]));
        const ledC = BT.zweipol(s, 'LED', 540, 360, 540, 430, { halb: 20, hilfe: [BT.T('LED Übertrag C', 'LED carry C'), ''],
          hilfeText: () => BT.T(`Zeigt den Übertrag: C = ${bit(c.C)}.`, `Shows the carry: C = ${bit(c.C)}.`) });
        c.ledC = ledC.sym.querySelector('path');
        BT.text(s, 522, 392, BT.T('Übertrag', 'carry'), 'klein-beschr', 'end');
        BT.text(s, 522, 410, 'C', 'beschr', 'end');
        BT.draht(s, [[540, 430], [540, 470]]);
        // Masse
        BT.draht(s, [[40, 300], [40, 470], [600, 470], [600, 280]]);
        for (const x of [220, 250, 540]) BT.knoten(s, x, 470);
        BT.text(s, 400, 490, BT.T('Masse (0 V)', 'ground (0 V)'), 'klein-beschr');
        // Wahrheitstabelle
        BT.text(s, 718, 34, BT.T('Wahrheitstabelle', 'Truth table'), 'graph-titel');
        BT.el(s, 'rect', { x: 648, y: 44, width: 140, height: 148, rx: 8, class: 'graph-flaeche' });
        c.markierung = BT.el(s, 'rect', { x: 652, y: 0, width: 132, height: 26, rx: 5, style: 'fill: var(--akzent-hell); stroke: var(--akzent); stroke-width: 1.5' });
        const sp = [670, 700, 738, 768];
        ['A', 'B', 'C', 'S'].forEach((k, i) => BT.text(s, sp[i], 66, k, 'beschr'));
        [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([a, b], j) => {
          [a, b, a & b, a ^ b].forEach((v, i) => BT.text(s, sp[i], 98 + j * 30, String(v), i < 2 ? 'klein-beschr' : 'beschr'));
        });
        BT.el(s, 'line', { x1: 718, y1: 50, x2: 718, y2: 186, class: 'gitter' });
        BT.hilfe(BT.treffer(s, 648, 44, 140, 148), BT.T('Wahrheitstabelle', 'Truth table'),
          () => BT.T(`Alle vier Kombinationen von A und B. Links die Eingänge, rechts das Ergebnis als zweistellige Dualzahl C S. Hervorgehoben: ${bit(c.p.a)} + ${bit(c.p.b)} = ${bit(c.C)}${bit(c.S)} (binär) = ${bit(c.p.a) + bit(c.p.b)}.`,
            `All four combinations of A and B. Inputs on the left, the result as a two-digit binary number C S on the right. Highlighted: ${bit(c.p.a)} + ${bit(c.p.b)} = ${bit(c.C)}${bit(c.S)} (binary) = ${bit(c.p.a) + bit(c.p.b)}.`));
        BT.text(s, 718, 222, 'S = A ⊕ B', 'beschr');
        BT.text(s, 718, 246, 'C = A ∧ B', 'beschr');
        c.rechnung = BT.text(s, 718, 284, '', 'beschr');
        c.rechnung2 = BT.text(s, 718, 304, '', 'klein-beschr');
      },
      aenderung(c) {
        const a = !!c.p.a, b = !!c.p.b;
        c.S = a !== b; c.C = a && b;
        c.iS = c.S ? (UOH - ULED) / RV : 0; c.iC = c.C ? (UOH - ULED) / RV : 0;
        c.sA.g.setzen(a); c.sB.g.setzen(b);
        pegel(c.netzA, a); pegel(c.netzB, b); pegel(c.netzS, c.S); pegel(c.netzC, c.C);
        BT.setText(c.pegelA, 'A = ' + bit(a));
        BT.setText(c.pegelB, 'B = ' + bit(b));
        BT.leuchte(c.ledS, [34, 197, 94], c.S ? 1 : 0.03);
        BT.leuchte(c.ledC, [239, 68, 68], c.C ? 1 : 0.03);
        c.markierung.setAttribute('y', 98 + (bit(a) * 2 + bit(b)) * 30 - 18);
        BT.setText(c.rechnung, `${bit(a)} + ${bit(b)} = ${bit(c.C)}${bit(c.S)}`);
        BT.setText(c.rechnung2, BT.T(`binär ${bit(c.C)}${bit(c.S)} = dezimal ${bit(a) + bit(b)}`, `binary ${bit(c.C)}${bit(c.S)} = decimal ${bit(a) + bit(b)}`));
      },
      update(c) {
        c.anzeige(BT.T('Eingänge A, B', 'Inputs A, B'), `${bit(c.p.a)}, ${bit(c.p.b)}`);
        c.anzeige(BT.T('Summe S = A ⊕ B', 'Sum S = A ⊕ B'), String(bit(c.S)), c.S);
        c.anzeige(BT.T('Übertrag C = A ∧ B', 'Carry C = A ∧ B'), String(bit(c.C)), c.C);
        c.anzeige(BT.T('Ergebnis (binär C S)', 'Result (binary C S)'), `${bit(c.C)}${bit(c.S)}`);
        c.anzeige(BT.T('Ergebnis (dezimal)', 'Result (decimal)'), String(bit(c.p.a) + bit(c.p.b)));
        c.anzeige(BT.T('LED-Strom je leuchtender LED', 'Current per lit LED'), BT.fmt((UOH - ULED) / RV, 'A'));
      },
    }, {
      titel: 'Volladdierer: zwei Halbaddierer und ein ODER',
      beschreibung: 'Der Volladdierer addiert drei Bits: A, B und den Übertrag C_in aus der vorherigen Stelle. Halbaddierer 1 (oben links XOR, unten UND) addiert A und B, Halbaddierer 2 addiert C_in dazu, das ODER-Gatter fasst beide Teilüberträge zu C_out zusammen. Klicke auf die Eingänge oder nutze die Knöpfe. Vier solche Stufen hintereinander ergeben einen 4-Bit-Addierer wie den 74HC283.',
      viewBox: '0 0 800 600',
      regler: [
        { id: 'a', label: 'Eingang A', typ: 'schalter', wert: true, an: '1', aus: '0' },
        { id: 'b', label: 'Eingang B', typ: 'schalter', wert: true, an: '1', aus: '0' },
        { id: 'cin', label: 'Übertrag C_in', typ: 'schalter', wert: false, an: '1', aus: '0' },
      ],
      setup(c) {
        const s = c.svg;
        const umschalten = (id) => () => { const r = c.sim.regler.find(q => q.id === id); r._setze(!c.p[id]); };
        // Eingänge als Anschlusspunkte (offene Kreise) – anklickbar
        const eingang = (id, name, y) => {
          const g = BT.el(s, 'g');
          const kreis = BT.el(g, 'circle', { cx: 60, cy: y, r: 6, class: 'symbol' });
          BT.anschluss(g, 66, y);
          BT.text(g, 44, y + 5, name, 'beschr', 'end');
          const wert = BT.text(g, 84, y - 8, '', 'klein-beschr', 'start');
          const t = BT.treffer(g, 20, y - 16, 56, 32);
          t.style.cursor = 'pointer';
          t.addEventListener('click', umschalten(id));
          BT.hilfe(t, BT.T(`Eingang ${BT.tr(name)}`, `Input ${BT.tr(name)}`), () => BT.T(`Gerade ${bit(c.p[id])}. Anklicken schaltet um.${id === 'cin' ? ' C_in ist der Übertrag aus der nächstniedrigeren Stelle.' : ''}`,
            `Currently ${bit(c.p[id])}. Click to toggle.${id === 'cin' ? ' C_in is the carry from the next lower digit.' : ''}`));
          return { kreis, wert };
        };
        c.ein = { a: eingang('a', 'A', 100), b: eingang('b', 'B', 160), cin: eingang('cin', 'C_in', 230) };
        // Netz A
        c.netzA = [BT.draht(s, [[66, 100], [200, 100]]), BT.draht(s, [[120, 100], [120, 420], [200, 420]])];
        BT.knoten(s, 120, 100);
        // Netz B (springt über A)
        c.netzB = [BT.leitungsbruecke(s, [66, 160], [150, 160], [120]), BT.draht(s, [[150, 160], [200, 160]]), BT.draht(s, [[150, 160], [150, 380], [200, 380]])];
        BT.knoten(s, 150, 160);
        // Netz C_in (springt über A, B und Z)
        c.netzCin = [BT.leitungsbruecke(s, [66, 230], [370, 230], [120, 150, 340]), BT.draht(s, [[370, 230], [370, 190], [400, 190]]), BT.draht(s, [[370, 230], [370, 270], [400, 270]])];
        BT.knoten(s, 370, 230);
        // Gatter
        const g = (x, y, b, h, z, ein, titel, text) => gatter(s, x, y, b, h, z, ein, { titel, hilfeText: text });
        const x1 = g(200, 80, 70, 100, '=1', [100, 160], BT.T('XOR 1 (Halbaddierer 1)', 'XOR 1 (half adder 1)'),
          () => BT.T(`Zwischensumme Z = A ⊕ B = ${bit(c.Z)}.`, `Intermediate sum Z = A ⊕ B = ${bit(c.Z)}.`));
        const u1 = g(200, 360, 70, 80, '&', [380, 420], BT.T('UND 1 (Halbaddierer 1)', 'AND 1 (half adder 1)'),
          () => BT.T(`Übertrag aus A + B: A ∧ B = ${bit(c.C1)}.`, `Carry from A + B: A ∧ B = ${bit(c.C1)}.`));
        const x2 = g(400, 110, 70, 100, '=1', [130, 190], BT.T('XOR 2 (Halbaddierer 2)', 'XOR 2 (half adder 2)'),
          () => BT.T(`Summe S = Z ⊕ C_in = ${bit(c.Z)} ⊕ ${bit(c.p.cin)} = ${bit(c.S)}.`, `Sum S = Z ⊕ C_in = ${bit(c.Z)} ⊕ ${bit(c.p.cin)} = ${bit(c.S)}.`));
        const u2 = g(400, 250, 70, 80, '&', [270, 310], BT.T('UND 2 (Halbaddierer 2)', 'AND 2 (half adder 2)'),
          () => BT.T(`Übertrag aus Z + C_in: C_in ∧ Z = ${bit(c.C2)}.`, `Carry from Z + C_in: C_in ∧ Z = ${bit(c.C2)}.`));
        const od = g(560, 310, 70, 110, '≥1', [330, 400], BT.T('ODER-Gatter', 'OR gate'),
          () => BT.T(`Fasst die beiden Teilüberträge zusammen: C_out = ${bit(c.C1)} ∨ ${bit(c.C2)} = ${bit(c.Cout)}. Beide zugleich 1 kommt nie vor.`,
            `Combines the two partial carries: C_out = ${bit(c.C1)} ∨ ${bit(c.C2)} = ${bit(c.Cout)}. Both being 1 at the same time never happens.`));
        BT.text(s, 235, 72, BT.T('Halbaddierer 1', 'half adder 1'), 'klein-beschr');
        BT.text(s, 435, 102, BT.T('Halbaddierer 2', 'half adder 2'), 'klein-beschr');
        // Zwischensumme Z
        c.netzZ = [BT.draht(s, [x1.aus, x2.ein[0]]), BT.draht(s, [[340, 130], [340, 310], u2.ein[1]])];
        BT.knoten(s, 340, 130);
        BT.text(s, 300, 122, 'Z', 'beschr');
        // Teilüberträge
        c.netzC2 = [BT.draht(s, [u2.aus, [520, 290], [520, 330], od.ein[0]])];
        c.netzC1 = [BT.draht(s, [u1.aus, od.ein[1]])];
        BT.text(s, 494, 282, 'C_2', 'klein-beschr');
        BT.text(s, 300, 392, 'C_1', 'klein-beschr');
        // Ausgänge
        const ausgang = (name, y, quelle) => {
          const g2 = BT.el(s, 'g');
          BT.el(g2, 'circle', { cx: 696, cy: y, r: 6, class: 'symbol' });
          BT.anschluss(g2, 690, y);
          const lampe = BT.el(g2, 'circle', { cx: 728, cy: y, r: 14, class: 'glas' });
          BT.text(g2, 750, y + 5, name, 'beschr', 'start');
          const netz = [BT.draht(s, [quelle, [690, y]])];
          return { lampe, netz, g: g2 };
        };
        c.ausS = ausgang('S', 160, x2.aus);
        c.ausC = ausgang('C_out', 365, od.aus);
        c.netzS = c.ausS.netz; c.netzCout = c.ausC.netz;
        BT.hilfe(BT.treffer(c.ausS.g, 712, 144, 32, 32), BT.T('Anzeige S', 'Indicator S'), () => BT.T(`Summenstelle dieser Stelle: S = ${bit(c.S)}.`, `Sum bit of this digit: S = ${bit(c.S)}.`));
        BT.hilfe(BT.treffer(c.ausC.g, 712, 349, 32, 32), BT.T('Anzeige C_out', 'Indicator C_out'), () => BT.T(`Übertrag in die nächsthöhere Stelle: C_out = ${bit(c.Cout)}. Bei einem 4-Bit-Addierer geht er an C_in der nächsten Stufe.`, `Carry into the next higher digit: C_out = ${bit(c.Cout)}. In a 4-bit adder it goes to C_in of the next stage.`));
        // Formeln
        BT.text(s, 500, 40, 'S = A ⊕ B ⊕ C_in', 'beschr', 'start');
        BT.text(s, 500, 64, 'C_out = (A ∧ B) ∨ (C_in ∧ (A ⊕ B))', 'klein-beschr', 'start');
        c.rechnung = BT.text(s, 600, 470, '', 'beschr');
        // Wahrheitstabelle quer (8 Spalten)
        const ty = 480;
        BT.text(s, 60, ty - 8, BT.T('Wahrheitstabelle', 'Truth table'), 'graph-titel', 'start');
        BT.el(s, 'rect', { x: 60, y: ty, width: 500, height: 112, rx: 8, class: 'graph-flaeche' });
        c.spalte = BT.el(s, 'rect', { x: 0, y: ty + 3, width: 40, height: 106, rx: 5, style: 'fill: var(--akzent-hell); stroke: var(--akzent); stroke-width: 1.5' });
        const zeilen = ['A', 'B', 'C_in', 'S', 'C_out'];
        zeilen.forEach((z, i) => BT.text(s, 112, ty + 20 + i * 20, z, i < 3 ? 'klein-beschr' : 'beschr', 'end'));
        BT.el(s, 'line', { x1: 66, y1: ty + 65, x2: 554, y2: ty + 65, class: 'gitter' });
        for (let k = 0; k < 8; k++) {
          const a = (k >> 2) & 1, b = (k >> 1) & 1, ci = k & 1, sum = a + b + ci;
          [a, b, ci, sum & 1, sum >> 1].forEach((v, i) => BT.text(s, 150 + k * 55, ty + 20 + i * 20, String(v), i < 3 ? 'klein-beschr' : 'beschr'));
        }
        BT.hilfe(BT.treffer(s, 60, ty, 500, 112), BT.T('Wahrheitstabelle des Volladdierers', 'Truth table of the full adder'),
          () => BT.T(`Alle acht Kombinationen, hier quer geschrieben. Die markierte Spalte liegt gerade an: ${bit(c.p.a)} + ${bit(c.p.b)} + ${bit(c.p.cin)} = ${bit(c.Cout)}${bit(c.S)} (binär).`,
            `All eight combinations, written sideways here. The highlighted column is present right now: ${bit(c.p.a)} + ${bit(c.p.b)} + ${bit(c.p.cin)} = ${bit(c.Cout)}${bit(c.S)} (binary).`));
        BT.text(s, 680, 520, BT.T('4 Stufen in Reihe:', '4 stages in a row:'), 'klein-beschr');
        BT.text(s, 680, 540, BT.T('4-Bit-Addierer', '4-bit adder'), 'klein-beschr');
        BT.text(s, 680, 562, '74HC283', 'beschr');
      },
      aenderung(c) {
        const a = !!c.p.a, b = !!c.p.b, ci = !!c.p.cin;
        c.Z = a !== b; c.C1 = a && b; c.S = c.Z !== ci; c.C2 = ci && c.Z; c.Cout = c.C1 || c.C2;
        pegel(c.netzA, a); pegel(c.netzB, b); pegel(c.netzCin, ci); pegel(c.netzZ, c.Z);
        pegel(c.netzC1, c.C1); pegel(c.netzC2, c.C2); pegel(c.netzS, c.S); pegel(c.netzCout, c.Cout);
        for (const [id, e] of Object.entries(c.ein)) {
          BT.setText(e.wert, String(bit(c.p[id])));
          e.kreis.style.fill = c.p[id] ? 'var(--kurve2)' : '';
        }
        BT.leuchte(c.ausS.lampe, [34, 197, 94], c.S ? 1 : 0.03);
        BT.leuchte(c.ausC.lampe, [239, 68, 68], c.Cout ? 1 : 0.03);
        const k = bit(a) * 4 + bit(b) * 2 + bit(ci);
        c.spalte.setAttribute('x', 150 + k * 55 - 20);
        const summe = `${bit(a)} + ${bit(b)} + ${bit(ci)} = ${bit(a) + bit(b) + bit(ci)} = `;
        BT.setText(c.rechnung, BT.T(summe + `binär ${bit(c.Cout)}${bit(c.S)}`, summe + `binary ${bit(c.Cout)}${bit(c.S)}`));
      },
      update(c) {
        c.anzeige(BT.T('Eingänge A, B, C_in', 'Inputs A, B, C_in'), `${bit(c.p.a)}, ${bit(c.p.b)}, ${bit(c.p.cin)}`);
        c.anzeige(BT.T('Zwischensumme Z = A ⊕ B', 'Intermediate sum Z = A ⊕ B'), String(bit(c.Z)));
        c.anzeige(BT.T('Summe S', 'Sum S'), String(bit(c.S)), c.S);
        c.anzeige(BT.T('Übertrag C_out', 'Carry C_out'), String(bit(c.Cout)), c.Cout);
        c.anzeige(BT.T('Ergebnis (dezimal)', 'Result (decimal)'), String(bit(c.p.a) + bit(c.p.b) + bit(c.p.cin)));
      },
    }],
  });
})();
