/* Bauteil: P-Kanal-MOSFET */
(() => {
  const UTH = -2.2, K = 0.04;   // Schwellspannung (negativ), Steilheit
  const idP = (ugs, uds) => {   // Beträge: ugs und uds negativ gerechnet, hier mit Beträgen gearbeitet
    const uov = -ugs + UTH;     // Überschuss über die Schwelle (positiv, wenn leitend)
    if (uov <= 0) return { id: 0, bereich: 'gesperrt' };
    const u = -uds;
    if (u < uov) return { id: K * (uov * u - u * u / 2), bereich: 'ohmscher Bereich (Schalter ein)' };
    return { id: K / 2 * uov * uov, bereich: 'Sättigung (Abschnürung)' };
  };

  BT.register({
    id: 'pmosfet', name: 'P-Kanal-MOSFET',
    kurz: 'Der MOSFET für die Plusleitung: Er schaltet ein, wenn das Gate nach unten gezogen wird.',
    suchwoerter: ['p-kanal', 'pmos', 'irf9540', 'high side', 'lastschalter', 'verpolungsschutz'],
    symbol(svg) {
      BT.draht(svg, [[25, 60], [62, 60]]);                 // Gate-Zuleitung
      BT.el(svg, 'line', { x1: 62, y1: 28, x2: 62, y2: 72, class: 'draht dick' });   // isolierte Gate-Platte
      for (const y of [26, 50, 74]) BT.el(svg, 'line', { x1: 72, y1: y - 9, x2: 72, y2: y + 9, class: 'draht dick' });
      BT.draht(svg, [[72, 26], [110, 26], [110, 6]]);
      BT.draht(svg, [[72, 74], [110, 74], [110, 94]]);
      BT.draht(svg, [[110, 26], [110, 50], [72, 50]]);     // Substrat an Source (oben)
      BT.knoten(svg, 110, 26);
      BT.el(svg, 'path', { d: 'M 86 50 l -12 -6 l 0 12 z', class: 'pfeilspitze' });
      BT.text(svg, 20, 52, 'G', 'beschr'); BT.text(svg, 128, 18, 'S', 'beschr'); BT.text(svg, 128, 92, 'D', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Der P-Kanal-MOSFET ist das Spiegelbild des N-Kanal-Typs: Das Substrat ist <b>N-dotiert</b>, Source und Drain sind <b>P⁺-Inseln</b>. Alles andere – Gate-Oxid, isoliertes Gate, Body-Diode – ist gleich aufgebaut, nur mit umgekehrten Vorzeichen.</p>
        <p>Im Schaltzeichen zeigt der Pfeil am Substrat <b>vom Kanal weg</b>. Verbreitete Typen: IRF9540 (−100 V, −19 A), FDS4435, AO3401 als kleiner SMD-Lastschalter.</p>
        <p class="merke">Weil Löcher deutlich träger sind als Elektronen, braucht ein P-Kanal-MOSFET bei gleicher Chipfläche etwa den <b>zwei- bis dreifachen Einschaltwiderstand</b> eines vergleichbaren N-Kanal-Typs. Er ist deshalb meist größer oder teurer.</p>`,
      funktion: `
        <p>Der P-Kanal-MOSFET leitet, wenn das Gate <b>negativer als die Source</b> ist – die Source liegt dabei am Pluspol. Unterschreitet U<sub>GS</sub> die (negative) Schwellspannung, zieht das Feld Löcher an die Oberfläche und bildet den <b>P-Kanal</b>.</p>
        <p>Das macht ihn zum natürlichen <b>High-Side-Schalter</b>: Die Last hängt an Masse, der MOSFET sitzt zwischen Plus und Last. Zum Einschalten genügt es, das Gate nach Masse zu ziehen – genau das kann ein Mikrocontroller oder ein kleiner NPN-Transistor leicht.</p>
        <p>Beim N-Kanal-MOSFET in derselben Rolle bräuchte man dagegen eine Spannung <b>oberhalb</b> der Versorgung und damit einen Ladungspumpen-Treiber.</p>
        <p>Eine klassische Anwendung ist der <b>Verpolungsschutz</b>: Der P-MOSFET liegt in der Plusleitung, sein Gate an Masse. Bei richtiger Polung leitet er mit wenigen Milliohm; bei falscher sperrt er, und auch seine Body-Diode zeigt in die sperrende Richtung.</p>`,
      formeln: `
        <span class="formel">|U<sub>GS</sub>| &gt; |U<sub>th</sub>| &nbsp;&nbsp; (beide negativ; erst dann bildet sich der Kanal)</span>
        <span class="formel">I<sub>D</sub> = K/2 · (U<sub>GS</sub> − U<sub>th</sub>)² &nbsp;&nbsp; (Sättigung, mit negativen Werten gerechnet)</span>
        <span class="formel">P<sub>V</sub> = I<sub>D</sub>² · R<sub>DS(on)</sub></span>
        <table>
          <tr><th>Kennwert</th><th>P-Kanal (IRF9540)</th><th>N-Kanal (IRLZ44N)</th></tr>
          <tr><td>U<sub>DSS</sub></td><td>−100 V</td><td>+55 V</td></tr>
          <tr><td>R<sub>DS(on)</sub></td><td>≈ 0,2 Ω</td><td>0,022 Ω</td></tr>
          <tr><td>Schwellspannung</td><td>−2 … −4 V</td><td>+1 … +2 V</td></tr>
          <tr><td>Steuerung</td><td>Gate nach unten ziehen</td><td>Gate nach oben ziehen</td></tr>
        </table>
        <p class="klein">Richtwerte; die IRLZ44N-Werte sind im Bauteil „MOSFET (N-Kanal)“ mit Datenblatt belegt. In der Animation: U_th = −2,2 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Lastschalter</b> in batteriebetriebenen Geräten (Versorgung ganz abtrennen)</li>
          <li><b>Verpolungsschutz</b> mit nur wenigen Millivolt Verlust statt 0,7 V bei einer Diode</li>
          <li><b>High-Side-Schalter</b> für Motoren, LED-Streifen, Sensoren</li>
          <li><b>CMOS-Logik</b>: zusammen mit dem N-Kanal-Typ Grundbaustein jedes Prozessors</li>
          <li><b>H-Brücken</b>: oben P-Kanal, unten N-Kanal – spart den Treiberbaustein</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit N-Kanal-MOSFET:</b> Das Paar bildet den CMOS-Inverter: Immer leitet genau einer, deshalb fließt im Ruhezustand fast kein Strom.</li>
          <li><b>Mit NPN-Transistor als Treiber:</b> Der NPN zieht das Gate nach Masse – nötig, wenn die Versorgung höher ist als die Logikspannung.</li>
          <li><b>Mit Widerstand:</b> Ein Pull-up-Widerstand zwischen Source und Gate hält den P-MOSFET sicher gesperrt.</li>
          <li><b>Mit Z-Diode:</b> schützt das empfindliche Gate-Oxid vor zu hoher Spannung.</li>
          <li><b>Verwandte:</b> PNP-Transistor (dieselbe Rolle, aber stromgesteuert), N-Kanal-MOSFET.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Gate nach unten ziehen, Last einschalten',
      beschreibung: 'Die Source liegt am Pluspol. Senke die Gate-Spannung: Unterhalb von etwa −2,2 V gegenüber der Source entsteht der Kanal und die Lampe leuchtet.',
      viewBox: '0 0 800 430',
      regler: [
        { id: 'Ug', label: 'Gate-Spannung (gegen Masse)', min: 0, max: 12, schritt: 0.05, wert: 12, einheit: 'V' },
        { id: 'RL', label: 'Lastwiderstand', min: 5, max: 200, schritt: 1, wert: 24, einheit: 'Ω' },
      ],
      setup(c) {
        const s = c.svg;
        BT.zweipol(s, 'bat', 80, 150, 80, 320, { hilfeText: BT.T('Versorgung 12 V.', '12 V supply.') });
        BT.text(s, 44, 240, '12 V', 'beschr');
        BT.draht(s, [[80, 150], [80, 90], [470, 90]]);
        // P-MOSFET: Gate-Platte ist ein Symbolteil, keine Leitung
        BT.draht(s, [[380, 170], [418, 170]]);
        BT.el(s, 'line', { x1: 418, y1: 128, x2: 418, y2: 212, class: 'draht dick' });
        for (const y of [136, 170, 204]) BT.el(s, 'line', { x1: 428, y1: y - 13, x2: 428, y2: y + 13, class: 'draht dick' });
        BT.draht(s, [[428, 136], [470, 136], [470, 90]]);          // Source an die Plusleitung
        BT.draht(s, [[428, 170], [470, 170], [470, 136]]);          // Substrat an Source
        BT.knoten(s, 470, 136);
        BT.draht(s, [[428, 204], [530, 204], [530, 250]]);          // Drain zur Last
        BT.el(s, 'path', { d: 'M 444 170 l -14 -7 l 0 14 z', class: 'pfeilspitze' });
        BT.text(s, 492, 112, 'S', 'beschr', 'start'); BT.text(s, 548, 256, 'D', 'beschr', 'start'); BT.text(s, 366, 164, 'G', 'beschr', 'end');
        BT.hilfe(BT.treffer(s, 410, 115, 70, 100), BT.T('P-Kanal-MOSFET', 'P-channel MOSFET'),
          () => BT.T(`Source am Pluspol. Er leitet, wenn das Gate ${BT.fmt(Math.abs(c.ugs), 'V')} unter der Source liegt (Schwelle 2,2 V). Gerade: ${c.bereich}.`,
            `Source at the positive rail. It conducts when the gate is ${BT.fmt(Math.abs(c.ugs), 'V')} below the source (threshold 2.2 V). Currently: ${c.bereich}.`));
        c.glow = BT.el(s, 'circle', { cx: 530, cy: 290, r: 28, class: 'deko' });
        BT.zweipol(s, 'lampe', 530, 250, 530, 330, { halb: 26, hilfe: [BT.T('Last', 'Load'), ''],
          hilfeText: () => BT.T(`Liegt an Masse. Gerade fließen ${BT.fmt(c.id, 'A')}.`, `Connected to ground. Current now ${BT.fmt(c.id, 'A')}.`) });
        BT.draht(s, [[530, 330], [530, 370], [80, 370], [80, 320]]);
        // Gate-Ansteuerung
        BT.draht(s, [[380, 170], [300, 170], [300, 230]]);
        BT.zweipol(s, 'quelle', 300, 230, 300, 300, { halb: 22, hilfe: [BT.T('Gate-Spannung', 'Gate voltage'), ''],
          hilfeText: () => BT.T(`Gerade ${BT.fmt(c.p.Ug, 'V')} gegen Masse. Zum Einschalten muss sie unter ${BT.fmt(12 + UTH, 'V')} sinken.`,
            `Currently ${BT.fmt(c.p.Ug, 'V')} against ground. To switch on it must fall below ${BT.fmt(12 + UTH, 'V')}.`) });
        BT.draht(s, [[300, 300], [300, 370]]);
        c.f = new BT.Fluss(s, 'M80,320 L80,370 L530,370 L530,330 L530,250 L530,204 L428,204 L428,136 L470,136 L470,90 L80,90 L80,150', 30);
        c.kl = new BT.Kennlinie(s, { x: 570, y: 90, b: 200, h: 200, xmin: 0, xmax: 12, ymin: 0, ymax: 0.6,
          xname: BT.T('Gate-Spannung in V', 'gate voltage in V'), yname: 'I_D', titel: BT.T('Strom über Gate-Spannung', 'Current over gate voltage'), fn: () => 0 });
        c.zustand = BT.text(s, 300, 405, '', 'beschr');
      },
      aenderung(c) {
        const US = 12;
        const strom = (ug) => {
          // Arbeitspunkt: Strom durch den MOSFET = Strom durch die Last.
          // Gesucht ist die Lastspannung uLast; über dem MOSFET liegen dann US − uLast.
          const ugs = ug - US;
          let a = 0, z = US;
          for (let k = 0; k < 50; k++) {
            const m = (a + z) / 2;
            if (idP(ugs, -(US - m)).id > m / c.p.RL) a = m; else z = m;
          }
          const uLast = (a + z) / 2;
          const r = idP(ugs, -(US - uLast));
          return { id: uLast / c.p.RL, uLast, bereich: r.bereich };
        };
        const r = strom(c.p.Ug);
        c.ugs = c.p.Ug - US; c.id = r.id; c.bereich = r.bereich;
        c.kl.setFn(ug => strom(ug).id);
        c.kl.setPunkt(c.p.Ug, r.id);
        BT.leuchte(c.glow, [250, 204, 21], BT.clamp(r.id / (12 / c.p.RL), 0, 1));
        c.glow.style.opacity = r.id > 1e-4 ? 1 : 0;
        c.f.setV(r.id > 1e-6 ? BT.vAusStrom(r.id, 0.05) : 0);
        const zustand = r.id < 1e-5 ? BT.T('gesperrt – Lampe aus', 'off – lamp dark') : BT.T('leitend – Lampe an', 'conducting – lamp on');
        BT.setText(c.zustand, zustand);
        c.anzeige(BT.T('Gate-Source-Spannung', 'Gate-source voltage'), BT.fmt(c.ugs, 'V'));
        c.anzeige(BT.T('Schwellspannung', 'Threshold voltage'), BT.fmt(UTH, 'V'));
        c.anzeige(BT.T('Laststrom', 'Load current'), BT.fmt(r.id, 'A'));
        c.anzeige(BT.T('Bereich', 'Region'), c.bereich, r.id > 1e-5);
        c.anzeige(BT.T('Gatestrom', 'Gate current'), BT.T('≈ 0 A (isoliert)', '≈ 0 A (insulated)'));
      },
      update(c, dt) { c.f.step(dt); },
    }],
  });
})();
