/* Bauteil: Fototransistor */
(() => {
  const B = 250;   // Stromverstärkung
  const iFoto = (lux) => 1e-9 + lux * 4e-9;          // Basisstrom aus Licht
  const iC = (lux) => Math.min(B * iFoto(lux), 0.02);

  BT.register({
    id: 'fototransistor', name: 'Fototransistor',
    kurz: 'Eine Fotodiode mit eingebautem Verstärker: Licht steuert direkt den Kollektorstrom.',
    suchwoerter: ['phototransistor', 'lichtschranke', 'optokoppler', 'bpw40', 'infrarot', 'gabellichtschranke'],
    symbol(svg) {
      const t = BT.npn(svg, 78, 50, 26);
      BT.draht(svg, [t.c, [112, 10]]); BT.draht(svg, [t.e, [112, 90]]);
      for (const o of [0, 16]) {
        BT.el(svg, 'line', { x1: 14 + o, y1: 26, x2: 32 + o, y2: 40, class: 'draht duenn' });
        BT.el(svg, 'path', { d: `M ${32 + o} 40 l -2 -7 l 6 2 z`, class: 'pfeilspitze' });
      }
    },
    abschnitte: {
      aufbau: `
        <p>Ein Fototransistor ist ein normaler Bipolartransistor, dessen <b>Basis-Kollektor-Übergang</b> großflächig ausgeführt und für Licht zugänglich ist. Die Basis hat oft gar keinen eigenen Anschluss – das Bauteil hat dann nur zwei Beine wie eine Diode.</p>
        <p>Das Gehäuse ähnelt einer LED: klares Epoxid für sichtbares Licht, schwarzes Filtermaterial für Infrarot. Verbreitet sind BPW40, SFH309 und die Fototransistoren in Optokopplern wie dem PC817. Eine Bauform mit Linse bündelt den Empfang auf wenige Grad.</p>`,
      funktion: `
        <p>Das Licht erzeugt im Basisgebiet Ladungsträger – genau wie bei einer Fotodiode. Dieser <b>Fotostrom wirkt als Basisstrom</b> und wird vom Transistor um seine Stromverstärkung B verstärkt. Ergebnis: Bei gleicher Beleuchtung liefert ein Fototransistor etwa <b>100- bis 500-mal mehr Strom</b> als eine Fotodiode.</p>
        <p>Dafür gibt es zwei Nachteile:</p>
        <ul>
          <li><b>Langsamer:</b> Die große Basis-Kollektor-Kapazität und der Verstärkungsvorgang bremsen; typisch sind Mikrosekunden statt Nanosekunden.</li>
          <li><b>Weniger linear:</b> B hängt selbst vom Strom und der Temperatur ab. Für Messzwecke nimmt man deshalb eine Fotodiode mit Verstärker.</li>
        </ul>
        <p class="merke">Für reines <b>Erkennen</b> – Licht da oder nicht – ist der Fototransistor ideal: Er braucht nur einen Arbeitswiderstand und liefert sofort einen brauchbaren Spannungshub. Genau deshalb steckt er in jeder Lichtschranke und in fast jedem Optokoppler.</p>
        <p>Ist die Basis herausgeführt, kann man dort mit einem Widerstand nach Masse die Empfindlichkeit senken und das Bauteil schneller machen.</p>`,
      formeln: `
        <span class="formel">I<sub>C</sub> ≈ B · I<sub>Photo</sub> &nbsp;&nbsp; (Fotostrom wirkt als Basisstrom)</span>
        <span class="formel">U<sub>aus</sub> = U<sub>B</sub> − I<sub>C</sub> · R<sub>C</sub> &nbsp;&nbsp; (Arbeitswiderstand am Kollektor)</span>
        <span class="formel">Grenzfrequenz ≈ 1 / (2π · R<sub>C</sub> · C<sub>CB</sub> · B)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Hellstrom</td><td>Kollektorstrom bei definierter Beleuchtung</td><td>0,5 … 20 mA</td></tr>
          <tr><td>Dunkelstrom</td><td>ohne Licht</td><td>1 … 100 nA</td></tr>
          <tr><td>Anstiegszeit</td><td>deutlich langsamer als eine Fotodiode</td><td>2 … 20 µs</td></tr>
          <tr><td>Empfindlichkeitsmaximum</td><td>Silizium</td><td>≈ 900 nm (Infrarot)</td></tr>
          <tr><td>U<sub>CEO</sub></td><td>Spannungsfestigkeit</td><td>30 … 70 V</td></tr>
        </table>
        <p class="klein">Richtwerte; in der Animation: B = 250, Arbeitswiderstand 10 kΩ.</p>`,
      anwendungen: `
        <ul>
          <li><b>Lichtschranken</b>: Gabellichtschranke im Drucker, Reflexlichtschranke im Roboter</li>
          <li><b>Optokoppler</b>: zusammen mit einer LED im selben Gehäuse</li>
          <li><b>Drehzahl- und Positionsmessung</b> mit Lochscheibe</li>
          <li><b>Infrarot-Empfänger</b> für einfache Fernsteuerungen</li>
          <li><b>Füllstands- und Rauchmelder</b> nach dem Streulichtprinzip</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Infrarot-LED:</b> das Standardpaar für Lichtschranken und Optokoppler (siehe Animation).</li>
          <li><b>Mit Arbeitswiderstand:</b> wandelt den Strom in eine Spannung. Groß = empfindlich, aber langsam; klein = schnell, aber kleiner Hub.</li>
          <li><b>Mit Schmitt-Trigger:</b> macht aus dem weichen Übergang eine saubere digitale Flanke ohne Flattern.</li>
          <li><b>Mit Mikrocontroller:</b> direkt an einen Digitaleingang, oft genügt der interne Pull-up.</li>
          <li><b>Verwandte:</b> Fotodiode (schneller, linearer), LDR (viel langsamer), Fotodarlington (noch empfindlicher, noch langsamer).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Lichtschranke: unterbrochen oder frei?',
      beschreibung: 'Eine Infrarot-LED strahlt auf den Fototransistor. Schiebe das Hindernis hinein und beobachte, wie der Kollektorstrom einbricht und die Ausgangsspannung hochspringt.',
      viewBox: '0 0 800 430',
      regler: [
        { id: 'pos', label: 'Hindernis', min: 0, max: 100, schritt: 1, wert: 0, format: v => v + ' %' },
        { id: 'Rc', label: 'Arbeitswiderstand R_C', min: 1000, max: 100000, schritt: 1000, wert: 10000, einheit: 'Ω' },
      ],
      setup(c) {
        const s = c.svg;
        // Sender
        BT.zweipol(s, 'bat', 70, 120, 70, 300, { hilfeText: BT.T('Versorgung 5 V für Sender und Empfänger.', '5 V supply for transmitter and receiver.') });
        BT.text(s, 34, 215, '5 V', 'beschr');
        // +5-V-Schiene über dem Hindernis; beide Zweige hängen daran
        BT.draht(s, [[70, 120], [70, 30], [504, 30]]);
        BT.draht(s, [[170, 30], [170, 110]]); BT.knoten(s, 170, 30);
        BT.zweipol(s, 'R', 170, 110, 170, 170, { halb: 22, hilfe: [BT.T('Vorwiderstand 220 Ω', 'Series resistor 220 Ω'), ''],
          hilfeText: BT.T('Begrenzt den Strom der Infrarot-LED auf etwa 15 mA.', 'Limits the infrared LED current to about 15 mA.') });
        const led = BT.zweipol(s, 'LED', 170, 170, 170, 240, { halb: 22, hilfe: [BT.T('Infrarot-LED', 'Infrared LED'), ''],
          hilfeText: BT.T('Sendet unsichtbares Licht bei etwa 940 nm – genau dort, wo der Fototransistor am empfindlichsten ist.',
            'Emits invisible light at about 940 nm – exactly where the phototransistor is most sensitive.') });
        led.sym.querySelector('path').style.fill = '#be3c5a';
        BT.draht(s, [[170, 240], [170, 330], [70, 330], [70, 300]]);
        // Strahl
        c.strahl = BT.el(s, 'g');
        // Hindernis
        c.hindernis = BT.el(s, 'rect', { x: 300, y: 60, width: 36, height: 120, rx: 4, style: 'fill:#64748b' });
        BT.hilfe(c.hindernis, BT.T('Hindernis', 'Obstacle'),
          () => BT.T(`Schiebt sich zu ${c.p.pos} % in den Strahl. Ab etwa 50 % bricht der Strom deutlich ein.`,
            `Moves ${c.p.pos} % into the beam. From about 50 % the current drops noticeably.`));
        // Empfänger
        const t = BT.npn(s, 470, 230, 28);
        BT.draht(s, [t.c, [504, 140]]);
        BT.draht(s, [t.e, [504, 300], [504, 330], [170, 330]]);
        for (const o of [0, 18]) {
          BT.el(s, 'line', { x1: 400 + o, y1: 196, x2: 426 + o, y2: 216, class: 'draht duenn' });
          BT.el(s, 'path', { d: `M ${426 + o} 216 l -3 -8 l 8 2 z`, class: 'pfeilspitze' });
        }
        BT.hilfe(BT.treffer(s, 455, 190, 70, 90), BT.T('Fototransistor', 'Phototransistor'),
          () => BT.T(`Das Licht erzeugt den Basisstrom, der Transistor verstärkt ihn um B = ${B}. Gerade ${BT.fmt(c.ic, 'A')}.`,
            `The light creates the base current, which the transistor amplifies by B = ${B}. Currently ${BT.fmt(c.ic, 'A')}.`));
        BT.draht(s, [[504, 140], [504, 110]]);
        BT.zweipol(s, 'R', 504, 110, 504, 70, { halb: 18, hilfe: [BT.T('Arbeitswiderstand R_C', 'Load resistor R_C'), ''],
          hilfeText: () => BT.T(`R_C = ${BT.fmt(c.p.Rc, 'Ω')}. Er macht aus dem Strom eine Spannung: groß = empfindlich, aber langsam.`,
            `R_C = ${BT.fmt(c.p.Rc, 'Ω')}. It turns the current into a voltage: large = sensitive, but slow.`) });
        BT.draht(s, [[504, 70], [504, 30]]);
        BT.knoten(s, 504, 140);
        BT.draht(s, [[504, 140], [620, 140]]);
        BT.el(s, 'rect', { x: 620, y: 100, width: 130, height: 80, rx: 8, class: 'graph-flaeche' });
        BT.text(s, 685, 124, BT.T('Ausgang', 'Output'), 'klein-beschr');
        c.uText = BT.text(s, 685, 158, '', 'gross-beschr');
        BT.hilfe(BT.treffer(s, 620, 100, 130, 80), BT.T('Ausgangsspannung', 'Output voltage'),
          () => BT.T(`Bei freiem Strahl nahe 0 V, bei unterbrochenem Strahl nahe 5 V. Gerade ${BT.fmt(c.u, 'V')}.`,
            `Close to 0 V with a clear beam, close to 5 V when interrupted. Currently ${BT.fmt(c.u, 'V')}.`));
        c.zustand = BT.text(s, 400, 390, '', 'beschr');
        c.fluss = new BT.Fluss(s, 'M504,330 L504,300 L504,250 L470,232 L470,210 L504,190 L504,140 L504,110 L504,70 L504,30 L170,30 L70,30 L70,120', 16);
      },
      aenderung(c) {
        const frei = BT.clamp(1 - c.p.pos / 70, 0, 1);
        const lux = 900 * frei;
        const ic = Math.min(iC(lux), 4.9 / c.p.Rc);
        c.ic = ic;
        c.u = 5 - ic * c.p.Rc;
        c.hindernis.setAttribute('y', (60 + 1.2 * c.p.pos).toFixed(1));
        // Strahl
        c.strahl.innerHTML = '';
        if (frei > 0.02) {
          BT.el(c.strahl, 'line', { x1: 196, y1: 205, x2: 440, y2: 205,
            style: `stroke:#f87171;stroke-width:${(2 + 6 * frei).toFixed(1)};opacity:${(0.3 + 0.6 * frei).toFixed(2)};stroke-dasharray:14 9` });
        }
        BT.setText(c.uText, BT.fmt(c.u, 'V'));
        const unterbrochen = c.u > 2.5;
        BT.setText(c.zustand, unterbrochen ? BT.T('Strahl unterbrochen – Ausgang high', 'beam interrupted – output high')
          : BT.T('Strahl frei – Ausgang low', 'beam clear – output low'));
        c.fluss.setV(ic > 1e-9 ? BT.vAusStrom(ic, 1e-4) : 0);
        c.anzeige(BT.T('Beleuchtung am Empfänger', 'Illumination at the receiver'), BT.fmt(lux, 'lx'));
        c.anzeige(BT.T('Fotostrom (Basis)', 'Photocurrent (base)'), BT.fmt(iFoto(lux), 'A'));
        c.anzeige(BT.T('Kollektorstrom', 'Collector current'), BT.fmt(ic, 'A'));
        c.anzeige(BT.T('Ausgangsspannung', 'Output voltage'), BT.fmt(c.u, 'V'));
        c.anzeige(BT.T('Verstärkung gegenüber Fotodiode', 'Gain over a photodiode'), B + '×');
        c.anzeige(BT.T('Zustand', 'State'), unterbrochen ? BT.T('unterbrochen', 'interrupted') : BT.T('frei', 'clear'), unterbrochen);
      },
      update(c, dt) { c.fluss.step(dt); },
    }],
  });
})();
