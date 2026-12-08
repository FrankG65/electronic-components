/* Bauteil: Konstantstromquelle (LM317 mit einem Widerstand oder Transistor mit Z-Diode bzw. zwei Dioden) */
(() => {
  const UREF = 1.25, UD317 = 1.75;       // LM317: Referenz zwischen OUT und ADJ, nötige Mindestdifferenz darüber
  const UZ = 3.3, UBE = 0.65, UCESAT = 0.2, RB = 2200;
  const RLMAX = 1000;
  /** Kennwerte der gewählten Schaltung: Sollstrom und nötige Restspannung am Regelglied. */
  const art = (p) => {
    if (p.art === 'lm317') return { iSoll: UREF / p.RS, uRef: UREF, rest: UD317 };
    const ub = p.art === 'zdiode' ? UZ : 2 * UBE;
    return { iSoll: (ub - UBE) / p.RS, uRef: ub - UBE, rest: UCESAT };
  };
  /** Strom bei Lastwiderstand rl: Konstant, solange die Versorgung reicht, sonst wie ein Widerstand. */
  const strom = (p, rl) => {
    const a = art(p);
    return Math.min(a.iSoll, Math.max(0, p.UB - a.rest) / (rl + p.RS));
  };

  BT.register({
    id: 'konstantstrom', name: 'Konstantstromquelle',
    kurz: 'Liefert immer denselben Strom, egal wie groß die Last ist – die Spannung stellt sich von selbst passend ein.',
    suchwoerter: ['konstantstromquelle', 'stromquelle', 'konstantstrom', 'stromregler', 'lm317', 'led-treiber', 'stromsenke', 'stromspiegel', 'ccs', 'current source', 'ladegerät', 'cc/cv'],
    symbol(svg) {
      BT.stromquelleSym(svg, 20, 50, 140, 50, { r: 22 });
      BT.pfeil(svg, 128, 34, 1, 0);
      BT.el(svg, 'line', { x1: 102, y1: 34, x2: 120, y2: 34, class: 'draht duenn' });
      BT.text(svg, 110, 24, 'I', 'klein-beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Eine <b>Konstantstromquelle</b> ist das Gegenstück zur gewohnten Spannungsquelle: Eine Batterie oder ein <a href="#spannungsregler">Spannungsregler</a> hält die <i>Spannung</i> fest, und der Strom ergibt sich aus der Last. Eine Stromquelle hält den <b>Strom</b> fest, und die Spannung ergibt sich aus der Last. Ihr Schaltzeichen ist ein Kreis, dessen Strich <b>quer</b> zur Leitung liegt (bei der Spannungsquelle liegt er längs); ein Pfeil daneben gibt die Stromrichtung an.</p>
        <p>Eine ideale Stromquelle gibt es nicht – sie müsste bei unendlich großer Last unendlich hohe Spannung liefern. Gebaut wird sie immer als <b>Regelschaltung</b> aus drei Teilen:</p>
        <ul>
          <li>einem <b>Messwiderstand</b> R<sub>S</sub> (Shunt), an dem der Strom eine kleine Spannung erzeugt,</li>
          <li>einer <b>Referenzspannung</b>, mit der diese verglichen wird (Bandgap im <a href="#spannungsregler">LM317</a>, eine <a href="#zdiode">Z-Diode</a> oder zwei <a href="#diode">Dioden</a>),</li>
          <li>einem <b>Stellglied</b>, das wie ein verstellbarer Widerstand den Strom nachführt – ein <a href="#transistor">Transistor</a> oder der Längstransistor im Regler-IC.</li>
        </ul>
        <p>Die einfachste Bauform ist der <b>LM317 mit einem einzigen Widerstand</b> zwischen OUT und ADJ. Ebenso verbreitet ist der <b>Transistor mit Basisvorspannung</b>: Eine Z-Diode oder zwei Dioden in Durchlassrichtung halten die Basis fest, der Emitterwiderstand bestimmt den Strom. Für LEDs gibt es fertige Treiber-ICs, für Kleinstströme den JFET mit verbundenem Gate und Source (Stromregeldiode).</p>`,
      funktion: `
        <p><b>LM317:</b> Der Regler hält zwischen seinem Ausgang OUT und dem Einstellanschluss ADJ stur <b>1,25 V</b>. Liegt dazwischen nur der Widerstand R<sub>S</sub>, fließt durch ihn I = 1,25 V / R<sub>S</sub> – und weil aus ADJ nur etwa 50 µA kommen, fließt genau dieser Strom auch durch die Last darunter. Wird die Last größer, steigt die Spannung an ihr; der Regler gibt mehr Spannung frei, bis der Strom wieder stimmt.</p>
        <p><b>Transistor mit Z-Diode:</b> Die Z-Diode hält die Basis auf 3,3 V. Der Emitter liegt immer eine Basis-Emitter-Spannung (≈ 0,65 V) tiefer, also bei 2,65 V – und zwar am Emitterwiderstand R<sub>S</sub>. Damit liegt der Emitterstrom fest: I = 2,65 V / R<sub>S</sub>. Der Kollektorstrom ist praktisch genauso groß und fließt durch die Last im Kollektorzweig, gleichgültig wie groß sie ist. Mit <b>zwei Dioden</b> statt der Z-Diode liegen an R<sub>S</sub> nur noch etwa 0,65 V: Das spart Spannung, und weil Dioden und Basis-Emitter-Strecke mit der Temperatur gleich driften, bleibt der Strom erstaunlich stabil.</p>
        <p class="merke">Eine Stromquelle hält den Strom nur, solange ihr <b>Spannung übrig bleibt</b>. Die Lastspannung I · R<sub>L</sub> plus das, was Regelglied und Messwiderstand brauchen, muss kleiner als die Versorgungsspannung sein. Diese Grenze heißt <b>Arbeitsbereich</b> oder <i>compliance voltage</i>. Darüber wird aus der Stromquelle ein gewöhnlicher Widerstand – der Strom sinkt.</p>
        <p>Innerhalb des Arbeitsbereichs verhält sich die Quelle wie ein <b>sehr großer Innenwiderstand</b>: Eine Spannungsänderung an der Last ändert den Strom kaum. Gute Stromquellen erreichen dynamische Innenwiderstände von mehreren Megaohm. Was die Last nicht an Spannung braucht, verheizt das Regelglied – genau wie beim Linearregler.</p>`,
      formeln: `
        <span class="formel">LM317: &nbsp; I = 1,25 V / R<sub>S</sub> + I<sub>ADJ</sub> &nbsp;&nbsp; (I<sub>ADJ</sub> ≈ 50 µA)</span>
        <span class="formel">Transistor mit Z-Diode: &nbsp; I ≈ (U<sub>Z</sub> − U<sub>BE</sub>) / R<sub>S</sub></span>
        <span class="formel">Transistor mit zwei Dioden: &nbsp; I ≈ (2 · U<sub>F</sub> − U<sub>BE</sub>) / R<sub>S</sub> ≈ 0,65 V / R<sub>S</sub></span>
        <span class="formel">R<sub>L,max</sub> = (U<sub>B</sub> − U<sub>Rest</sub> − I · R<sub>S</sub>) / I &nbsp;&nbsp; (U<sub>Rest</sub> ≈ 1,75 V beim LM317, ≈ 0,2 V beim Transistor)</span>
        <span class="formel">P<sub>Regelglied</sub> = (U<sub>B</sub> − I · R<sub>L</sub> − I · R<sub>S</sub>) · I</span>
        <table>
          <tr><th>Bauform</th><th>Strombereich</th><th>Spannungsbedarf</th><th>Typische Werte</th></tr>
          <tr><td>LM317 + 1 Widerstand</td><td>10 mA … 1,5 A</td><td>≈ 3 V (1,25 V an R<sub>S</sub> + Dropout)</td><td>R<sub>S</sub> = 62 Ω → 20 mA; 1,2 Ω → 1 A</td></tr>
          <tr><td>BC547 + Z-Diode 3,3 V</td><td>1 … 100 mA</td><td>≈ 2,9 V</td><td>R<sub>S</sub> = 130 Ω → 20 mA</td></tr>
          <tr><td>BC547 + 2 × 1N4148</td><td>0,1 … 50 mA</td><td>≈ 0,9 V</td><td>R<sub>S</sub> = 33 Ω → 20 mA</td></tr>
          <tr><td>Stromregeldiode (JFET), z.&nbsp;B. E‑452</td><td>0,1 … 18 mA fest</td><td>≈ 0,5 … 4,6 V (E‑452: 3,7 V)</td><td>bis 100 V</td></tr>
          <tr><td>LED-Treiber-IC, z.&nbsp;B. PT4115</td><td>bis 1,2 A</td><td>≈ 1 V</td><td>Schaltregler, Wirkungsgrad ≈ 95 %</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: LM317 mit 1,25 V Referenz und 1,75 V Mindestdifferenz; Transistor mit U<sub>BE</sub> = 0,65 V, U<sub>CE,sat</sub> = 0,2 V, Z-Diode 3,3 V, Basisvorwiderstand 2,2 kΩ; Basis- und ADJ-Strom vernachlässigt.</p>`,
      anwendungen: `
        <ul>
          <li><b>LED-Treiber</b>: Die Helligkeit einer <a href="#led">LED</a> hängt am Strom, nicht an der Spannung. Eine Stromquelle hält sie gleich hell, auch wenn die Versorgung schwankt, und betreibt mehrere LEDs in Reihe ohne Vorwiderstände</li>
          <li><b>Akkus laden</b>: Ladegeräte laden zuerst mit konstantem Strom (CC) und gehen erst kurz vor dem Ziel auf konstante Spannung (CV) über – das CC/CV-Verfahren für Lithium-Akkus</li>
          <li><b>Labornetzgeräte</b> mit Strombegrenzung: Der eingestellte Strom wird nie überschritten, ein Kurzschluss schadet nicht</li>
          <li><b>Messtechnik</b>: Ein bekannter Strom durch einen Pt100 oder <a href="#ntc">NTC</a> macht den Widerstand direkt als Spannung messbar; auch die Vierleitermessung arbeitet so</li>
          <li><b>Im Inneren von ICs</b>: Stromquellen und Stromspiegel stellen in jedem <a href="#opv">Operationsverstärker</a> die Arbeitspunkte ein</li>
          <li><b>Galvanik und Elektrolyse</b>: Die abgeschiedene Menge hängt nur von Strom und Zeit ab</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#led">LED</a>:</b> Die Flussspannung einer LED streut von Exemplar zu Exemplar und sinkt beim Erwärmen. An einer Spannungsquelle würde der Strom deshalb davonlaufen, an einer Stromquelle bleibt er fest.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a>:</b> Derselbe LM317 wird zur Strom- oder zur Spannungsquelle – es kommt nur darauf an, wo die Last hängt.</li>
          <li><b>Mit <a href="#zdiode">Z-Diode</a> und <a href="#transistor">Transistor</a>:</b> Die Z-Diode liefert die Referenz, der Transistor wirkt als Stellglied; zusammen ergeben sie die einfachste diskrete Stromquelle.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> Ein Kondensator, der mit konstantem Strom geladen wird, lädt sich <i>linear</i> auf (U = I · t / C) – so entstehen saubere Dreieck- und Sägezahnspannungen, etwa im <a href="#funktionsgenerator">Funktionsgenerator</a>.</li>
          <li><b>Mit <a href="#schaltregler">Schaltregler</a>:</b> Für große LED-Ströme arbeitet man getaktet, damit die überschüssige Spannung nicht verheizt wird.</li>
          <li><b>Mit <a href="#mosfet">MOSFET</a> und <a href="#opv">OPV</a>:</b> Ein OPV, der die Spannung am Shunt mit einer Referenz vergleicht und einen MOSFET ansteuert, ergibt eine sehr genaue Stromquelle für hohe Ströme – etwa als elektronische Last.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Gleicher Strom bei jeder Last',
      beschreibung: 'Wähle die Schaltung und verändere den Lastwiderstand. Der Strom bleibt fest, nur die Spannung an der Last passt sich an – bis die Versorgungsspannung nicht mehr reicht. Die gestrichelte Kurve zeigt zum Vergleich einen einfachen Vorwiderstand an derselben Spannung.',
      viewBox: '0 0 800 460',
      regler: [
        { id: 'art', label: 'Schaltung', typ: 'auswahl', wert: 'lm317', optionen: [['lm317', 'LM317 + Widerstand'], ['zdiode', 'Transistor + Z-Diode'], ['dioden', 'Transistor + 2 Dioden']] },
        { id: 'RL', label: 'Lastwiderstand R_L', min: 0, max: RLMAX, schritt: 5, wert: 200, einheit: 'Ω' },
        { id: 'RS', label: 'Stromeinstellwiderstand R_S', min: 10, max: 250, schritt: 1, wert: 62, einheit: 'Ω' },
        { id: 'UB', label: 'Versorgungsspannung U_B', min: 6, max: 30, schritt: 0.5, wert: 12, einheit: 'V' },
      ],
      setup(c) {
        c.schaltG = BT.el(c.svg, 'g');
        c.kennG = BT.el(c.svg, 'g');
        // Ersatzschaltbild: ideale Stromquelle mit Last
        const s = c.svg;
        BT.text(s, 600, 352, BT.T('Ersatzbild: ideale Stromquelle', 'Equivalent: ideal current source'), 'klein-beschr');
        BT.stromquelleSym(s, 540, 440, 540, 375, { titel: BT.T('Ideale Stromquelle', 'Ideal current source'),
          hilfeText: () => BT.T(`Schaltzeichen nach DIN EN 60617: Kreis mit Strich quer zur Leitung. Sie liefert immer ${BT.fmt(c.iSoll, 'A')}, die Spannung ergibt sich aus der Last. Die echte Schaltung links verhält sich so, solange die Versorgung reicht.`,
            `Symbol to DIN EN 60617: a circle with a line across the wire. It always delivers ${BT.fmt(c.iSoll, 'A')}; the voltage follows from the load. The real circuit on the left behaves like this as long as the supply is sufficient.`) });
        BT.draht(s, [[540, 375], [540, 365], [660, 365], [660, 380]]);
        BT.draht(s, [[660, 430], [660, 440], [540, 440]]);
        BT.zweipol(s, 'R', 660, 380, 660, 430, { halb: 16, hilfe: [BT.T('Last R_L', 'Load R_L'), ''],
          hilfeText: () => BT.T(`An der idealen Quelle läge an ${BT.fmt(c.p.RL, 'Ω')} die Spannung ${BT.fmt(c.iSoll * c.p.RL, 'V')} – egal wie groß sie wird.`,
            `With the ideal source, ${BT.fmt(c.p.RL, 'Ω')} would see ${BT.fmt(c.iSoll * c.p.RL, 'V')} – however large that gets.`) });
        BT.pfeil(s, 612, 365, 1, 0);
        BT.text(s, 600, 395, 'I', 'beschr');
        c.ersatzU = BT.text(s, 676, 410, '', 'klein-beschr', 'start');
      },
      aenderung(c, id) {
        const p = c.p, a = art(p);
        c.iSoll = a.iSoll;
        if (!id || id === 'art') zeichneSchaltung(c);
        zeichneKennlinie(c);
      },
      update(c, dt) {
        const p = c.p, a = art(p);
        const I = strom(p, p.RL), UL = I * p.RL, URS = I * p.RS;
        const uRegel = Math.max(0, p.UB - UL - URS);
        const grenze = I < a.iSoll * 0.999;
        const rlMax = Math.max(0, (p.UB - a.rest) / a.iSoll - p.RS);
        c.I = I; c.UL = UL; c.uRegel = uRegel; c.grenze = grenze; c.rlMax = rlMax;
        c.fluss.setV(BT.vAusStrom(I, 0.02));
        c.fluss.step(dt);
        c.stellglied.style.filter = grenze ? 'drop-shadow(0 0 6px #eab308)' : 'none';
        BT.setText(c.iText, 'I = ' + BT.fmt(I, 'A'));
        BT.setText(c.uText, 'U_L = ' + BT.fmt(UL, 'V'));
        BT.setText(c.ubText, BT.fmt(p.UB, 'V'));
        BT.setText(c.ersatzU, 'U = ' + BT.fmt(a.iSoll * p.RL, 'V'));
        c.kennPunkt.setPunkt(p.RL, I * 1000);
        BT.setText(c.status, grenze ? BT.T('Versorgung reicht nicht – der Strom sinkt', 'Supply not sufficient – the current drops')
          : BT.T('Strom wird konstant gehalten', 'Current is held constant'));
        c.anzeige(BT.T('Sollstrom', 'Set current'), BT.fmt(a.iSoll, 'A'));
        c.anzeige(BT.T('Strom durch die Last', 'Current through the load'), BT.fmt(I, 'A'), grenze);
        c.anzeige(BT.T('Spannung an der Last', 'Voltage across the load'), BT.fmt(UL, 'V'));
        c.anzeige(BT.T('Spannung an R_S', 'Voltage across R_S'), BT.fmt(URS, 'V'));
        c.anzeige(p.art === 'lm317' ? BT.T('Spannung am LM317', 'Voltage across the LM317') : BT.T('Spannung U_CE am Transistor', 'Voltage U_CE across the transistor'), BT.fmt(uRegel, 'V'), grenze);
        c.anzeige(BT.T('Größte Last, die noch geht', 'Largest load that still works'), BT.fmt(rlMax, 'Ω'));
        c.anzeige(BT.T('Wärme im Regelglied', 'Heat in the control element'), BT.fmt(uRegel * I, 'W'), uRegel * I > 1);
        c.anzeige(BT.T('Zustand', 'State'), grenze ? BT.T('Grenze erreicht', 'limit reached') : BT.T('regelt', 'regulating'), grenze);
      },
    }],
  });

  /** Schaltung der gewählten Bauform zeichnen (wird beim Umschalten neu aufgebaut). */
  function zeichneSchaltung(c) {
    c.schaltG.remove(); c.schaltG = BT.el(c.svg, 'g');
    const s = c.schaltG, p = c.p;
    // Versorgung links, gemeinsam für alle Bauformen
    BT.zweipol(s, 'quelle', 50, 170, 50, 310, { halb: 24, hilfe: [BT.T('Versorgungsspannung U_B', 'Supply voltage U_B'), ''],
      hilfeText: () => BT.T(`${BT.fmt(c.p.UB, 'V')} Gleichspannung. Sie begrenzt, wie viel Spannung die Stromquelle der Last höchstens geben kann.`,
        `${BT.fmt(c.p.UB, 'V')} DC. It limits how much voltage the current source can give the load at most.`) });
    BT.text(s, 30, 222, '+', 'beschr');
    c.ubText = BT.text(s, 74, 245, '', 'klein-beschr', 'start');
    let flussPfad;
    if (p.art === 'lm317') {
      BT.draht(s, [[50, 170], [50, 80], [150, 80]]);
      const ic = BT.block(s, 150, 50, 110, 80, 'LM317', { ein: ['links', 0.375], aus: ['rechts', 0.375], adj: ['unten', 0.5] },
        { titel: BT.T('LM317 (Regler)', 'LM317 (regulator)'),
          hilfeText: () => BT.T(`Hält zwischen OUT und ADJ immer 1,25 V. Liegt dort nur R_S, ist der Strom fest: 1,25 V / ${BT.fmt(c.p.RS, 'Ω')} = ${BT.fmt(c.iSoll, 'A')}. An ihm selbst fallen gerade ${BT.fmt(c.uRegel, 'V')} ab.`,
            `Always holds 1.25 V between OUT and ADJ. If only R_S sits there, the current is fixed: 1.25 V / ${BT.fmt(c.p.RS, 'Ω')} = ${BT.fmt(c.iSoll, 'A')}. Right now ${BT.fmt(c.uRegel, 'V')} drops across it.`) });
      c.stellglied = ic.rahmen;
      BT.text(s, 156, 112, 'IN', 'klein-beschr', 'start'); BT.text(s, 254, 112, 'OUT', 'klein-beschr', 'end');
      BT.text(s, 205, 124, 'ADJ', 'klein-beschr');
      BT.draht(s, [ic.aus, [320, 80]]);
      BT.zweipol(s, 'R', 320, 80, 320, 190, { halb: 26, hilfe: [BT.T('Stromeinstellwiderstand R_S', 'Current-setting resistor R_S'), ''],
        hilfeText: () => BT.T(`${BT.fmt(c.p.RS, 'Ω')}. An ihm liegen immer 1,25 V – daraus folgt der Strom.`, `${BT.fmt(c.p.RS, 'Ω')}. It always has 1.25 V across it – that sets the current.`) });
      BT.text(s, 338, 140, 'R_S', 'klein-beschr', 'start');
      BT.draht(s, [ic.adj, [205, 190], [320, 190]]);
      BT.knoten(s, 320, 190);
      lastZeichnen(c, s, 320, 190, 380);
      BT.draht(s, [[50, 310], [50, 380], [320, 380]]);
      flussPfad = 'M 50 310 L 50 380 L 320 380 L 320 190 L 320 80 L 260 80 M 150 80 L 50 80 L 50 170';
    } else {
      const xb = 150, xt = 254;
      BT.draht(s, [[50, 170], [50, 60], [xb, 60], [xt, 60]]);
      BT.knoten(s, xb, 60);
      BT.zweipol(s, 'R', xb, 60, xb, 200, { halb: 26, hilfe: [BT.T('Basisvorwiderstand 2,2 kΩ', 'Base resistor 2.2 kΩ'), ''],
        hilfeText: () => BT.T(`Versorgt ${p.art === 'zdiode' ? 'die Z-Diode' : 'die beiden Dioden'} mit etwa ${BT.fmt((c.p.UB - (p.art === 'zdiode' ? UZ : 2 * UBE)) / RB, 'A')} – genug, damit die Basisspannung feststeht.`,
          `Feeds ${p.art === 'zdiode' ? 'the Zener diode' : 'the two diodes'} with about ${BT.fmt((c.p.UB - (p.art === 'zdiode' ? UZ : 2 * UBE)) / RB, 'A')} – enough to pin down the base voltage.`) });
      BT.text(s, xb - 18, 135, 'R_B', 'klein-beschr', 'end');
      BT.knoten(s, xb, 200);
      if (p.art === 'zdiode') {
        BT.zweipol(s, 'Z', xb, 380, xb, 200, { halb: 22, hilfe: [BT.T('Z-Diode 3,3 V', 'Zener diode 3.3 V'), ''],
          hilfeText: BT.T('In Sperrrichtung betrieben: Sie hält die Basis fest auf 3,3 V, egal wie hoch U_B ist.', 'Operated in reverse: it holds the base firmly at 3.3 V, however high U_B is.') });
        BT.text(s, xb - 18, 295, '3,3 V', 'klein-beschr', 'end');
      } else {
        for (const [y1, y2, n] of [[200, 290, 1], [290, 380, 2]]) {
          BT.zweipol(s, 'D', xb, y1, xb, y2, { halb: 20, hilfe: [BT.T('Diode ', 'Diode ') + n, ''],
            hilfeText: BT.T('In Durchlassrichtung: je etwa 0,65 V. Zusammen halten die beiden Dioden die Basis auf 1,3 V – und driften mit der Temperatur genau wie die Basis-Emitter-Strecke.',
              'Forward-biased: about 0.65 V each. Together the two diodes hold the base at 1.3 V – and drift with temperature just like the base-emitter junction.') });
        }
        BT.text(s, xb - 18, 295, '1,3 V', 'klein-beschr', 'end');
      }
      BT.knoten(s, xb, 380);
      const t = BT.npn(s, 220, 200, 30, { titel: BT.T('NPN-Transistor (Stellglied)', 'NPN transistor (control element)'),
        hilfeText: () => BT.T(`Der Emitter folgt der Basis mit 0,65 V Abstand. So liegt an R_S immer ${BT.fmt(art(c.p).uRef, 'V')}, und der Kollektorstrom bleibt fest. U_CE gerade ${BT.fmt(c.uRegel, 'V')}.`,
          `The emitter follows the base 0.65 V lower. So R_S always has ${BT.fmt(art(c.p).uRef, 'V')} across it, and the collector current stays fixed. U_CE right now ${BT.fmt(c.uRegel, 'V')}.`) });
      c.stellglied = t.g;
      BT.draht(s, [[xb, 200], t.b]);
      lastZeichnen(c, s, xt, 60, t.c[1]);
      BT.zweipol(s, 'R', xt, t.e[1], xt, 380, { halb: 26, hilfe: [BT.T('Emitterwiderstand R_S', 'Emitter resistor R_S'), ''],
        hilfeText: () => BT.T(`${BT.fmt(c.p.RS, 'Ω')}. An ihm liegt die Basisspannung minus 0,65 V = ${BT.fmt(art(c.p).uRef, 'V')} – daraus folgt der Strom.`,
          `${BT.fmt(c.p.RS, 'Ω')}. It has the base voltage minus 0.65 V = ${BT.fmt(art(c.p).uRef, 'V')} across it – that sets the current.`) });
      BT.text(s, xt + 18, 310, 'R_S', 'klein-beschr', 'start');
      BT.draht(s, [[50, 310], [50, 380], [xb, 380], [xt, 380]]);
      flussPfad = `M 50 310 L 50 380 L ${xt} 380 L ${xt} 60 L 50 60 L 50 170`;
    }
    c.fluss = new BT.Fluss(s, flussPfad, 22);
    c.status = BT.text(s, 210, 430, '', 'beschr');
  }

  /** Last senkrecht von (x, y1) nach (x, y2) mit Strompfeil und Messwerten. */
  function lastZeichnen(c, s, x, y1, y2) {
    const ym = (y1 + y2) / 2;
    BT.zweipol(s, 'R', x, y1, x, y2, { halb: 28, hilfe: [BT.T('Last R_L', 'Load R_L'), ''],
      hilfeText: () => BT.T(`${BT.fmt(c.p.RL, 'Ω')} – etwa eine LED-Kette oder ein Akku. Strom ${BT.fmt(c.I, 'A')}, Spannung ${BT.fmt(c.UL, 'V')}. ${c.grenze ? 'Zu groß: Die Versorgung reicht nicht mehr für den vollen Strom.' : 'Ihre Spannung passt sich an, der Strom bleibt.'}`,
        `${BT.fmt(c.p.RL, 'Ω')} – an LED string or a battery, say. Current ${BT.fmt(c.I, 'A')}, voltage ${BT.fmt(c.UL, 'V')}. ${c.grenze ? 'Too large: the supply can no longer provide the full current.' : 'Its voltage adapts, the current stays the same.'}`) });
    BT.pfeil(s, x, y1 + 20, 0, 1);
    c.iText = BT.text(s, x + 14, y1 + 20, '', 'klein-beschr', 'start');
    c.uText = BT.text(s, x + 22, ym + 5, '', 'klein-beschr', 'start');
  }

  /** Kennlinie I(R_L) mit Vergleichskurve „nur Vorwiderstand“ und Grenze des Arbeitsbereichs. */
  function zeichneKennlinie(c) {
    c.kennG.remove(); c.kennG = BT.el(c.svg, 'g');
    const p = c.p, a = art(p);
    const ymax = Math.max(1, Math.ceil(a.iSoll * 1000 * 1.25 / 5) * 5);
    const k = new BT.Kennlinie(c.kennG, { x: 470, y: 70, b: 300, h: 230, xmin: 0, xmax: RLMAX, ymin: 0, ymax,
      titel: BT.T('Strom durch die Last', 'Current through the load'), xname: 'R_L / Ω', yname: 'I / mA',
      fn: (rl) => strom(p, rl) * 1000,
      hilfe: BT.T('Durchgezogen: die Stromquelle – waagerecht, solange die Versorgung reicht. Gestrichelt: ein einfacher Vorwiderstand an derselben Spannung, der bei R_L = 0 denselben Strom liefert. Der orange Punkt ist die eingestellte Last.',
        'Solid: the current source – flat as long as the supply is sufficient. Dashed: a plain series resistor on the same voltage that gives the same current at R_L = 0. The orange dot is the selected load.') });
    // Vergleich: nur ein Vorwiderstand R = U_B / I_soll
    const rv = p.UB / a.iSoll, pts = [];
    for (let i = 0; i <= 100; i++) { const rl = RLMAX * i / 100; pts.push(k.xp(rl).toFixed(1) + ',' + k.yp(p.UB / (rv + rl) * 1000).toFixed(1)); }
    BT.el(k.g, 'polyline', { points: pts.join(' '), class: 'kurve kurve2', fill: 'none', style: 'stroke-dasharray:6 5;stroke-width:2' });
    // Grenze des Arbeitsbereichs
    const rlMax = (p.UB - a.rest) / a.iSoll - p.RS;
    if (rlMax > 0 && rlMax < RLMAX) {
      const xg = k.xp(rlMax);
      BT.el(k.g, 'line', { x1: xg, x2: xg, y1: k.y, y2: k.y + k.h, class: 'nulllinie' });
      const rechts = xg > k.x + k.b - 60;
      BT.text(k.g, rechts ? xg - 4 : xg + 4, k.y + k.h - 6, BT.T('Grenze', 'limit'), 'achse', rechts ? 'end' : 'start');
    }
    BT.text(k.g, k.x - 4, k.y + 10, String(ymax), 'achse', 'end');
    BT.text(k.g, k.x - 4, k.y + k.h, '0', 'achse', 'end');
    BT.text(k.g, k.x, k.y + k.h + 15, '0', 'achse', 'start');
    BT.text(k.g, k.x + k.b - 6, k.y + 16, BT.T('Stromquelle', 'current source'), 'legende kurve1', 'end');
    BT.text(k.g, k.x + k.b - 6, k.y + 32, BT.T('Vorwiderstand', 'series resistor'), 'legende kurve2', 'end');
    k.setPunkt(p.RL, strom(p, p.RL) * 1000);
    c.kennPunkt = k;
  }
})();
