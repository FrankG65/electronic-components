/* Bauteil: Logikgatter */
(() => {
  const UB = 5;            // Betriebsspannung in der Animation
  const RV = 330;          // Vorwiderstand der LED
  const ULED = 2.0;        // Flussspannung der roten LED
  const UOH = 4.8;         // High-Pegel eines 74HC-Ausgangs bei etwa 9 mA Last

  /** Gatter nach DIN EN 60617-12: Rechteck mit Funktionszeichen, Negation als Kreis am Ausgang.
   *  Eingänge links (y-Werte), Ausgang rechts; alle Anschlüsse werden gemeldet. */
  function gatter(s, x, y, b, h, zeichen, neg, eingaenge, opt = {}) {
    const g = BT.el(s, 'g', { class: 'sym-gatter' });
    const rahmen = BT.el(g, 'rect', { x, y, width: b, height: h, class: 'symbol' });
    const text = BT.text(g, x + b / 2, y + 30, zeichen, 'gross-beschr');
    const ym = opt.ausY ?? y + h / 2;
    let aus = [x + b, ym];
    if (neg) { BT.el(g, 'circle', { cx: x + b + 6, cy: ym, r: 6, class: 'symbol' }); aus = [x + b + 12, ym]; }
    const ein = eingaenge.map(yy => [x, yy]);
    for (const p of [...ein, aus]) BT.anschluss(g, p[0], p[1]);
    if (opt.titel) BT.hilfe(BT.treffer(g, x, y, b + 12, h), opt.titel, opt.hilfeText || '');
    return { g, rahmen, ein, aus, text };
  }

  const ARTEN = {
    und: { zeichen: '&', neg: false, f: (a, b) => a && b, typ: '74HC08 / CD4081', us: 'AND', formel: 'Q = A ∧ B',
      regel: ['Der Ausgang ist nur 1, wenn A UND B 1 sind.', 'The output is 1 only if A AND B are 1.'] },
    oder: { zeichen: '≥1', neg: false, f: (a, b) => a || b, typ: '74HC32 / CD4071', us: 'OR', formel: 'Q = A ∨ B',
      regel: ['Der Ausgang ist 1, sobald mindestens ein Eingang 1 ist.', 'The output is 1 as soon as at least one input is 1.'] },
    nicht: { zeichen: '1', neg: true, f: (a) => !a, typ: '74HC04 / CD4069', us: 'NOT', formel: 'Q = ¬A', ein: 1,
      regel: ['Der Ausgang ist immer das Gegenteil des Eingangs.', 'The output is always the opposite of the input.'] },
    nand: { zeichen: '&', neg: true, f: (a, b) => !(a && b), typ: '74HC00 / CD4011', us: 'NAND', formel: 'Q = ¬(A ∧ B)',
      regel: ['Der Ausgang ist nur 0, wenn A und B 1 sind.', 'The output is 0 only if A and B are 1.'] },
    nor: { zeichen: '≥1', neg: true, f: (a, b) => !(a || b), typ: '74HC02 / CD4001', us: 'NOR', formel: 'Q = ¬(A ∨ B)',
      regel: ['Der Ausgang ist nur 1, wenn beide Eingänge 0 sind.', 'The output is 1 only if both inputs are 0.'] },
    xor: { zeichen: '=1', neg: false, f: (a, b) => a !== b, typ: '74HC86 / CD4070', us: 'XOR', formel: 'Q = A ⊕ B',
      regel: ['Der Ausgang ist 1, wenn genau ein Eingang 1 ist – die Eingänge also verschieden sind.', 'The output is 1 if exactly one input is 1 – that is, if the inputs differ.'] },
  };

  /** Leitungen eines Netzes nach Pegel einfärben (1 = orange). */
  const pegel = (gruppen, an) => gruppen.forEach(g => g.querySelectorAll('.draht').forEach(e => { e.style.stroke = an ? 'var(--kurve2)' : ''; }));

  BT.register({
    id: 'logikgatter', name: 'Logikgatter',
    kurz: 'Die Grundbausteine jedes Computers: Sie verknüpfen Nullen und Einsen nach festen Regeln – UND, ODER, NICHT und ihre Verwandten.',
    suchwoerter: ['logikgatter', 'gatter', 'und', 'oder', 'nicht', 'nand', 'nor', 'xor', 'and', 'or', 'not', 'inverter', '74hc00', '74hc08', 'cd4011', 'cmos', 'ttl', 'digital', 'wahrheitstabelle', 'boolesch'],
    symbol(svg) {
      BT.el(svg, 'rect', { x: 52, y: 14, width: 50, height: 72, class: 'symbol' });
      BT.text(svg, 77, 38, '&', 'beschr');
      BT.el(svg, 'circle', { cx: 108, cy: 50, r: 6, class: 'symbol' });
      BT.draht(svg, [[22, 32], [52, 32]]); BT.draht(svg, [[22, 68], [52, 68]]);
      BT.draht(svg, [[114, 50], [138, 50]]);
    },
    abschnitte: {
      aufbau: `
        <p>Ein Logikgatter ist eine kleine Schaltung, die nur zwei Zustände kennt: <b>0</b> (low, keine Spannung) und <b>1</b> (high, nahe der Betriebsspannung). Aus einem oder mehreren Eingängen bildet es nach einer festen Regel einen Ausgang. Mehrere gleiche Gatter sitzen in einem Gehäuse: Der <b>74HC00</b> enthält vier NAND-Gatter mit je zwei Eingängen in einem 14-poligen Gehäuse, Pin 7 ist Masse, Pin 14 die Versorgung.</p>
        <p>Heute bestehen fast alle Gatter aus <b>CMOS</b>-Technik („Complementary Metal-Oxide-Semiconductor“): Jeder Eingang steuert ein Paar aus einem <a href="#pmosfet">P-Kanal-MOSFET</a> und einem <a href="#mosfet">N-Kanal-MOSFET</a>. Die P-Transistoren ziehen den Ausgang nach oben zur Versorgung, die N-Transistoren nach unten zur Masse. Ein <b>NAND-Gatter</b> braucht genau vier Transistoren:</p>
        <ul>
          <li>zwei <b>P-MOSFETs parallel</b> zwischen Versorgung und Ausgang – ist auch nur ein Eingang 0, leitet einer von ihnen und der Ausgang wird 1,</li>
          <li>zwei <b>N-MOSFETs in Reihe</b> zwischen Ausgang und Masse – nur wenn beide Eingänge 1 sind, leiten beide und ziehen den Ausgang auf 0.</li>
        </ul>
        <p>Weil immer eine der beiden Hälften sperrt, fließt im Ruhezustand praktisch kein Strom – CMOS-Gatter verbrauchen nur beim Umschalten Energie. Ein <b>Inverter</b> (NICHT) kommt mit zwei Transistoren aus; UND und ODER sind intern ein NAND bzw. NOR mit nachgeschaltetem Inverter, also sechs Transistoren.</p>
        <p>Die ältere <b>TTL</b>-Technik („Transistor-Transistor-Logik“, Reihe 74xx ab 1964) arbeitet mit <a href="#transistor">Bipolartransistoren</a>, braucht genau 5 V und zieht auch in Ruhe einige Milliampere. Die Reihe <b>74HCT</b> ist CMOS mit TTL-kompatiblen Eingangsschwellen, die ältere <b>CD4000</b>-Reihe (CD4011 = vier NAND) verträgt 3 bis 18 V.</p>`,
      funktion: `
        <p>Jedes Gatter lässt sich vollständig durch seine <b>Wahrheitstabelle</b> beschreiben: Sie listet alle Kombinationen der Eingänge und den zugehörigen Ausgang. Bei zwei Eingängen sind das vier Zeilen.</p>
        <table>
          <tr><th>Gatter</th><th>Zeichen DIN EN 60617</th><th>amerikanische Form</th><th>Regel</th></tr>
          <tr><td>UND (AND)</td><td>Rechteck mit „&amp;“</td><td>D-Form, gerade Rückseite</td><td>1 nur, wenn alle Eingänge 1 sind</td></tr>
          <tr><td>ODER (OR)</td><td>Rechteck mit „≥1“</td><td>Schild mit gewölbter Rückseite</td><td>1, wenn mindestens ein Eingang 1 ist</td></tr>
          <tr><td>NICHT (NOT)</td><td>Rechteck mit „1“, Kreis am Ausgang</td><td>Dreieck mit Kreis</td><td>kehrt den Eingang um</td></tr>
          <tr><td>NAND</td><td>„&amp;“ mit Kreis am Ausgang</td><td>D-Form mit Kreis</td><td>0 nur, wenn alle Eingänge 1 sind</td></tr>
          <tr><td>NOR</td><td>„≥1“ mit Kreis am Ausgang</td><td>Schild mit Kreis</td><td>1 nur, wenn alle Eingänge 0 sind</td></tr>
          <tr><td>XOR (Exklusiv-ODER)</td><td>Rechteck mit „=1“</td><td>Schild mit zusätzlichem Bogen am Eingang</td><td>1, wenn genau ein Eingang 1 ist</td></tr>
        </table>
        <p>Der kleine <b>Kreis</b> am Ausgang heißt <b>Negation</b> und bedeutet „umgekehrt“. In Europa schreibt die Norm DIN EN 60617-12 die Rechteckform vor; in amerikanischen Datenblättern und vielen Lehrbüchern findet man die runden „distinctive shapes“ nach ANSI/IEEE Std 91 – beide bedeuten dasselbe.</p>
        <p class="merke">Mit <b>NAND-Gattern allein</b> lässt sich jede beliebige Logik bauen: Verbindet man beide Eingänge, entsteht ein NICHT; ein NAND mit nachgeschaltetem NICHT ergibt UND. Dasselbe gilt für NOR. Deshalb gelten NAND und NOR als <b>universelle Gatter</b>.</p>
        <p>Damit ein Gatter 0 und 1 sicher unterscheidet, sind <b>Pegelbereiche</b> festgelegt. Zwischen dem höchsten Low-Pegel und dem niedrigsten High-Pegel liegt eine verbotene Zone. Ein Ausgang liefert seinen Pegel stets mit Sicherheitsabstand zur Eingangsschwelle des nächsten Gatters – dieser <b>Störabstand</b> sorgt dafür, dass kleine Störungen auf der Leitung nicht zu falschen Bits werden.</p>
        <p>Ein <b>offener CMOS-Eingang</b> ist gefährlich: Er nimmt irgendeine Spannung an, oft genau die halbe Versorgung, beide Transistoren leiten halb, das Gatter wird warm und der Ausgang zappelt. Deshalb hält in der Animation ein <b>Pull-down-Widerstand</b> (10 kΩ nach Masse) jeden Eingang auf 0, solange der Taster nicht gedrückt ist. Unbenutzte Eingänge legt man immer fest an Masse oder Versorgung.</p>`,
      formeln: `
        <span class="formel">UND: Q = A ∧ B &nbsp;&nbsp; ODER: Q = A ∨ B &nbsp;&nbsp; NICHT: Q = ¬A</span>
        <span class="formel">NAND: Q = ¬(A ∧ B) &nbsp;&nbsp; NOR: Q = ¬(A ∨ B) &nbsp;&nbsp; XOR: Q = A ⊕ B</span>
        <span class="formel">De Morgan: ¬(A ∧ B) = ¬A ∨ ¬B &nbsp;&nbsp;·&nbsp;&nbsp; ¬(A ∨ B) = ¬A ∧ ¬B</span>
        <span class="formel">Störabstand: U<sub>OH,min</sub> − U<sub>IH,min</sub> bzw. U<sub>IL,max</sub> − U<sub>OL,max</sub></span>
        <span class="formel">LED am Ausgang: I = (U<sub>OH</sub> − U<sub>LED</sub>) / R<sub>V</sub> = (4,8 V − 2 V) / 330 Ω ≈ 8,5 mA</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>74LS00 (TTL)</th><th>74HC00 (CMOS)</th><th>CD4011B (CMOS)</th></tr>
          <tr><td>U<sub>B</sub></td><td>Betriebsspannung</td><td>4,75 … 5,25 V</td><td>2 … 6 V</td><td>3 … 18 V</td></tr>
          <tr><td>U<sub>IH</sub></td><td>sicher erkannte 1</td><td>≥ 2,0 V</td><td>≥ 3,15 V (bei 4,5 V)</td><td>≥ 3,5 V (bei 5 V)</td></tr>
          <tr><td>U<sub>IL</sub></td><td>sicher erkannte 0</td><td>≤ 0,8 V</td><td>≤ 1,35 V (bei 4,5 V)</td><td>≤ 1,5 V (bei 5 V)</td></tr>
          <tr><td>U<sub>OH</sub></td><td>Ausgang high</td><td>≥ 2,5 V</td><td>≥ 3,98 V bei 4 mA</td><td>≈ 4,95 V (unbelastet)</td></tr>
          <tr><td>U<sub>OL</sub></td><td>Ausgang low</td><td>≤ 0,5 V</td><td>≤ 0,26 V bei 4 mA</td><td>≤ 0,05 V (unbelastet)</td></tr>
          <tr><td>I<sub>O</sub></td><td>Ausgangsstrom</td><td>−0,4 / +8 mA</td><td>±4 mA (max. ±25 mA)</td><td>≈ ±0,5 mA</td></tr>
          <tr><td>t<sub>pd</sub></td><td>Laufzeit Eingang → Ausgang</td><td>≈ 10 ns</td><td>≈ 9 ns</td><td>≈ 125 ns</td></tr>
          <tr><td>I<sub>Ruhe</sub></td><td>Ruhestrom je Gehäuse</td><td>≈ 0,8 … 2,4 mA</td><td>≤ 2 µA</td><td>≤ 1 µA</td></tr>
        </table>
        <p class="klein">Richtwerte nach typischen Datenblättern. In der Animation: 5 V Versorgung, Ausgang mit 330 Ω und roter LED belastet.</p>`,
      anwendungen: `
        <ul>
          <li><b>Rechenwerke</b> in Prozessoren: Ein Halbaddierer ist ein XOR (Summe) plus ein UND (Übertrag) – Milliarden solcher Gatter stecken in jedem Rechner.</li>
          <li><b>Verriegelungen</b>: Eine Maschine läuft nur, wenn Schutztür zu UND Starttaster gedrückt (UND-Gatter).</li>
          <li><b>Alarmanlagen</b>: Alarm, sobald Fenster 1 ODER Fenster 2 ODER die Tür offen ist.</li>
          <li><b>Wechselschaltung</b> per Elektronik: XOR – jeder der beiden Schalter kann das Licht umschalten.</li>
          <li><b>Signalaufbereitung</b>: Inverter mit Schmitt-Trigger-Eingang (74HC14) säubern verrauschte Flanken, entprellen Taster und bilden einfache Oszillatoren.</li>
          <li><b>Pegelanpassung</b> zwischen 3,3-V- und 5-V-Bausteinen, etwa mit 74HCT-Gattern.</li>
          <li><b>Speicher</b>: Zwei rückgekoppelte NAND- oder NOR-Gatter ergeben ein <a href="#flipflop">Flipflop</a>.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> als Pull-up oder Pull-down an Eingängen, die sonst offen wären (Taster, Schalter), und als Vorwiderstand jeder LED.</li>
          <li><b>Mit <a href="#led">LED</a>:</b> ein 74HC-Ausgang treibt eine LED mit wenigen Milliampere direkt; für mehr Strom braucht es einen <a href="#transistor">Transistor</a> oder <a href="#mosfet">MOSFET</a>.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> 100 nF direkt zwischen Versorgung und Masse jedes Gehäuses – beim Umschalten fließen kurze Stromspitzen, die sonst die Versorgung stören. Zusammen mit einem Widerstand entsteht ein Zeitglied zum Entprellen.</li>
          <li><b>Mit <a href="#flipflop">Flipflop</a> und <a href="#zaehler">Zähler</a>:</b> Gatter bilden deren Steuerlogik, etwa um einen Zähler bei einem bestimmten Stand zurückzusetzen.</li>
          <li><b>Mit <a href="#ne555">NE555</a>:</b> liefert den Takt für Gatterschaltungen; ein Gatter kann ihn ein- und ausschalten (UND mit Freigabe).</li>
          <li><b>Mit <a href="#relais">Relais</a>:</b> nur über einen Transistor mit Freilaufdiode – die Spule braucht mehr Strom als ein Gatterausgang liefern darf.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Gatter ausprobieren: Taster, LED und Wahrheitstabelle',
      beschreibung: 'Wähle ein Gatter und drücke die Taster A und B (Knöpfe rechts oder direkt auf die Taster in der Schaltung klicken). Die LED zeigt den Ausgang, die passende Zeile der Wahrheitstabelle leuchtet mit. Farbig markierte Leitungen führen 1 (5 V).',
      viewBox: '0 0 800 470',
      regler: [
        { id: 'art', label: 'Gatter', typ: 'auswahl', wert: 'und',
          optionen: [['und', 'UND (AND)'], ['oder', 'ODER (OR)'], ['nicht', 'NICHT (NOT)'], ['nand', 'NAND'], ['nor', 'NOR'], ['xor', 'XOR (Exklusiv-ODER)']] },
        { id: 'a', label: 'Taster A', typ: 'schalter', wert: false, an: 'gedrückt (1)', aus: 'offen (0)' },
        { id: 'b', label: 'Taster B', typ: 'schalter', wert: false, an: 'gedrückt (1)', aus: 'offen (0)' },
      ],
      setup(c) {
        const s = c.svg;
        const umschalten = (id) => () => { const r = c.sim.regler.find(q => q.id === id); r._setze(!c.p[id]); };
        // Versorgung
        BT.zweipol(s, 'bat', 50, 130, 50, 330, { hilfeText: BT.T('Betriebsspannung 5 V für Taster und Gatter. Das Gatter selbst ist ebenfalls an 5 V und Masse angeschlossen (Pin 14 und Pin 7); diese Anschlüsse lässt man in Logikplänen meist weg.',
          'Supply voltage 5 V for the push-buttons and the gate. The gate itself is also connected to 5 V and ground (pin 14 and pin 7); logic diagrams usually leave these connections out.') });
        BT.text(s, 18, 235, '5 V', 'beschr');
        BT.draht(s, [[50, 130], [50, 90], [100, 90], [100, 250]]);
        BT.knoten(s, 100, 160);
        // Taster A und B gegen +5 V
        c.tA = BT.zweipol(s, 'schalter', 100, 160, 180, 160, { halb: 24, hilfe: [BT.T('Taster A', 'Push-button A'), ''],
          hilfeText: () => BT.T(`Legt beim Drücken 5 V an Eingang A. Gerade ${c.p.a ? 'gedrückt: A = 1' : 'offen: A = 0'}. Anklicken schaltet um.`,
            `Applies 5 V to input A when pressed. Currently ${c.p.a ? 'pressed: A = 1' : 'open: A = 0'}. Click to toggle.`) });
        c.tB = BT.zweipol(s, 'schalter', 100, 250, 180, 250, { halb: 24, hilfe: [BT.T('Taster B', 'Push-button B'), ''],
          hilfeText: () => (ARTEN[c.p.art].ein === 1
            ? BT.T('Das NICHT-Gatter hat nur einen Eingang – Taster B ist gerade ohne Wirkung.', 'The NOT gate has only one input – push-button B has no effect right now.')
            : BT.T(`Legt beim Drücken 5 V an Eingang B. Gerade ${c.p.b ? 'gedrückt: B = 1' : 'offen: B = 0'}. Anklicken schaltet um.`,
              `Applies 5 V to input B when pressed. Currently ${c.p.b ? 'pressed: B = 1' : 'open: B = 0'}. Click to toggle.`)) });
        for (const [t, id] of [[c.tA, 'a'], [c.tB, 'b']]) { t.g.style.cursor = 'pointer'; t.g.addEventListener('click', umschalten(id)); }
        BT.text(s, 140, 134, 'Taster A', 'klein-beschr');
        BT.text(s, 140, 224, 'Taster B', 'klein-beschr');
        // Eingangsleitungen mit Pull-down-Widerständen
        c.netzA = [BT.draht(s, [[180, 160], [340, 160]]), BT.draht(s, [[230, 160], [230, 280]])];
        BT.knoten(s, 230, 160);
        c.netzB = [BT.leitungsbruecke(s, [180, 250], [280, 250], [230]), BT.draht(s, [[280, 250], [280, 300]])];
        const pd = (name) => BT.T(`Pull-down-Widerstand 10 kΩ: Hält Eingang ${name} sicher auf 0, solange der Taster offen ist. Ohne ihn wäre der Eingang offen und sein Pegel zufällig. Bei gedrücktem Taster fließen durch ihn 0,5 mA.`,
          `Pull-down resistor 10 kΩ: keeps input ${name} safely at 0 while the button is open. Without it the input would float and its level would be random. With the button pressed, 0.5 mA flows through it.`);
        BT.zweipol(s, 'R', 230, 280, 230, 350, { halb: 20, hilfe: [BT.T('Pull-down A', 'Pull-down A'), ''], hilfeText: pd('A') });
        BT.zweipol(s, 'R', 280, 300, 280, 360, { halb: 20, hilfe: [BT.T('Pull-down B', 'Pull-down B'), ''], hilfeText: pd('B') });
        BT.text(s, 216, 320, '10 kΩ', 'klein-beschr', 'end');
        BT.text(s, 294, 335, '10 kΩ', 'klein-beschr', 'start');
        BT.draht(s, [[230, 350], [230, 400]]);
        BT.draht(s, [[280, 360], [280, 400]]);
        c.pegelA = BT.text(s, 318, 150, '', 'klein-beschr');
        c.pegelB = BT.text(s, 318, 240, '', 'klein-beschr');
        // Gatter (wird je nach Auswahl neu gezeichnet)
        c.gatterG = BT.el(s, 'g');
        // Ausgang mit LED
        c.netzQ = [BT.draht(s, [[452, 205], [490, 205]])];
        BT.text(s, 470, 195, 'Q', 'beschr');
        BT.zweipol(s, 'R', 490, 205, 560, 205, { halb: 18, hilfe: [BT.T('Vorwiderstand 330 Ω', 'Series resistor 330 Ω'), ''],
          hilfeText: () => BT.T(`Begrenzt den LED-Strom. Gerade ${BT.fmt(c.iLed, 'A')}.`, `Limits the LED current. Currently ${BT.fmt(c.iLed, 'A')}.`) });
        c.netzQ.push(BT.draht(s, [[560, 205], [600, 205], [600, 240]]));
        const led = BT.zweipol(s, 'LED', 600, 240, 600, 330, { halb: 22, hilfe: [BT.T('LED am Ausgang', 'LED at the output'), ''],
          hilfeText: () => BT.T(`Zeigt den Ausgang Q: ${c.q ? 'Q = 1, sie leuchtet' : 'Q = 0, sie bleibt dunkel'}.`, `Shows the output Q: ${c.q ? 'Q = 1, it lights' : 'Q = 0, it stays dark'}.`) });
        c.ledSym = led.sym.querySelector('path');
        // Masse
        BT.draht(s, [[50, 330], [50, 400], [600, 400], [600, 330]]);
        BT.knoten(s, 230, 400); BT.knoten(s, 280, 400);
        BT.text(s, 420, 420, BT.T('Masse (0 V)', 'ground (0 V)'), 'klein-beschr');
        // Wahrheitstabelle
        BT.text(s, 717, 34, BT.T('Wahrheitstabelle', 'Truth table'), 'graph-titel');
        c.tabelleG = BT.el(s, 'g');
        c.hinweis = BT.text(s, 400, 456, '', 'beschr');
      },
      aenderung(c, was) {
        const art = ARTEN[c.p.art];
        const zwei = art.ein !== 1;
        if (was === undefined || was === 'art') {
          // Gatter
          c.gatterG.remove(); c.gatterG = BT.el(c.svg, 'g');
          c.svg.insertBefore(c.gatterG, c.hinweis);
          const g = gatter(c.gatterG, 340, 130, 100, 150, art.zeichen, art.neg, zwei ? [160, 250] : [160], {
            ausY: 205, titel: BT.T('Logikgatter', 'Logic gate'),
            hilfeText: () => BT.T(`${BT.tr(c.sim.regler[0].optionen.find(o => o[0] === c.p.art)[1])}, z. B. im ${art.typ}. ${art.regel[0]} Zeichen nach DIN EN 60617: „${art.zeichen}“${art.neg ? ' mit Negationskreis am Ausgang' : ''}.`,
              `${BT.tr(c.sim.regler[0].optionen.find(o => o[0] === c.p.art)[1])}, e.g. in the ${art.typ}. ${art.regel[1]} Symbol to DIN EN 60617: “${art.zeichen}”${art.neg ? ' with a negation circle at the output' : ''}.`) });
          c.gatterRahmen = g.rahmen;
          // Eingang B: beim Inverter endet die Leitung am Pull-down
          c.netzB2 = zwei ? [BT.draht(c.gatterG, [[280, 250], [340, 250]])] : [];
          if (zwei) BT.knoten(c.gatterG, 280, 250);
          else BT.text(c.gatterG, 296, 238, BT.T('nicht benutzt', 'not used'), 'klein-beschr');
          // Ausgang: ohne Negationskreis kurze Leitung bis zum gemeinsamen Ausgangspunkt
          c.netzQ2 = art.neg ? [] : [BT.draht(c.gatterG, [[440, 205], [452, 205]])];
          // Wahrheitstabelle
          c.tabelleG.remove(); c.tabelleG = BT.el(c.svg, 'g');
          const zeilen = zwei ? [[0, 0], [0, 1], [1, 0], [1, 1]] : [[0], [1]];
          const sp = zwei ? [680, 717, 760] : [690, 750];
          const unten = 72 + zeilen.length * 30;
          BT.el(c.tabelleG, 'rect', { x: 648, y: 44, width: 140, height: unten - 38, rx: 8, class: 'graph-flaeche' });
          c.markierung = BT.el(c.tabelleG, 'rect', { x: 652, y: 0, width: 132, height: 26, rx: 5, style: 'fill: var(--akzent-hell); stroke: var(--akzent); stroke-width: 1.5' });
          (zwei ? ['A', 'B', 'Q'] : ['A', 'Q']).forEach((k, i) => BT.text(c.tabelleG, sp[i], 66, k, 'beschr'));
          c.zeilen = zeilen.map((z, j) => {
            const y = 98 + j * 30;
            const q = art.f(!!z[0], !!z[1]) ? 1 : 0;
            [...z, q].forEach((v, i) => BT.text(c.tabelleG, sp[i], y, String(v), i === z.length ? 'beschr' : 'klein-beschr'));
            return z;
          });
          BT.text(c.tabelleG, 717, unten + 30, art.formel, 'beschr');
          BT.text(c.tabelleG, 717, unten + 52, BT.T('amerikanisch: ' + art.us, 'US name: ' + art.us), 'klein-beschr');
          BT.hilfe(BT.treffer(c.tabelleG, 648, 44, 140, unten - 38), BT.T('Wahrheitstabelle', 'Truth table'),
            () => BT.T(`Listet alle ${zwei ? 'vier' : 'zwei'} Eingangskombinationen und den Ausgang. Hervorgehoben ist die Zeile, die gerade anliegt. ${art.regel[0]}`,
              `Lists all ${zwei ? 'four' : 'two'} input combinations and the output. The highlighted row is the one present right now. ${art.regel[1]}`));
        }
        const a = !!c.p.a, b = zwei && !!c.p.b;
        c.q = art.f(a, b);
        c.uq = c.q ? UOH : 0;
        c.iLed = c.q ? (UOH - ULED) / RV : 0;
        const zeile = c.zeilen.findIndex(z => z[0] === (a ? 1 : 0) && (z.length === 1 || z[1] === (b ? 1 : 0)));
        c.markierung.setAttribute('y', 98 + zeile * 30 - 18);
        c.tA.g.setzen(a); c.tB.g.setzen(!!c.p.b);
        pegel([...c.netzA], a); pegel([...c.netzB, ...c.netzB2], !!c.p.b); pegel([...c.netzQ, ...c.netzQ2], c.q);
        BT.setText(c.pegelA, 'A = ' + (a ? 1 : 0));
        BT.setText(c.pegelB, zwei ? 'B = ' + (b ? 1 : 0) : '');
        BT.leuchte(c.ledSym, [239, 68, 68], c.q ? 1 : 0.03);
        BT.setText(c.hinweis, BT.T(art.regel[0], art.regel[1]));
      },
      update(c) {
        const art = ARTEN[c.p.art];
        const zwei = art.ein !== 1;
        const opt = c.sim.regler[0].optionen.find(o => o[0] === c.p.art)[1];
        c.anzeige(BT.T('Gatter', 'Gate'), opt);
        c.anzeige(BT.T('Typen', 'Types'), art.typ);
        c.anzeige(BT.T('Eingang A', 'Input A'), c.p.a ? BT.T('1 (5 V)', '1 (5 V)') : BT.T('0 (0 V)', '0 (0 V)'));
        c.anzeige(BT.T('Eingang B', 'Input B'), !zwei ? BT.T('– (nur ein Eingang)', '– (one input only)') : c.p.b ? '1 (5 V)' : '0 (0 V)');
        c.anzeige(BT.T('Ausgang Q', 'Output Q'), c.q ? '1' : '0', c.q);
        c.anzeige(BT.T('Ausgangsspannung U_Q', 'Output voltage U_Q'), BT.fmt(c.uq, 'V'));
        c.anzeige(BT.T('LED-Strom', 'LED current'), BT.fmt(c.iLed, 'A'));
        c.anzeige(BT.T('Funktion', 'Function'), art.formel);
      },
    }],
  });
})();
