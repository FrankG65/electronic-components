/* Bauteil: Operationsverstärker */
(() => {
  const UB = 12;          // einfache Versorgung in der Animation
  BT.register({
    id: 'opv', name: 'Operationsverstärker',
    kurz: 'Der Rechenknecht der Analogtechnik: Er verstärkt so stark, dass erst die äußere Beschaltung bestimmt, was er tut.',
    suchwoerter: ['operationsverstärker', 'opv', 'op-amp', 'opamp', 'lm358', 'tl071', 'komparator', 'gegenkopplung', 'invertierend', 'verstärker'],
    symbol(svg) {
      BT.el(svg, 'path', { d: 'M 44 16 L 44 84 L 100 50 Z', class: 'symbol' });
      BT.draht(svg, [[20, 32], [44, 32]]); BT.draht(svg, [[20, 68], [44, 68]]);
      BT.draht(svg, [[100, 50], [124, 50]]);
      BT.text(svg, 54, 38, '−', 'beschr', 'start');
      BT.text(svg, 54, 76, '+', 'beschr', 'start');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Operationsverstärker (kurz OP oder OPV) ist eine integrierte Schaltung aus zwanzig bis hundert Transistoren. Von außen zählen nur fünf Anschlüsse: der <b>invertierende Eingang</b> (−), der <b>nichtinvertierende Eingang</b> (+), der <b>Ausgang</b> und die beiden Versorgungsanschlüsse.</p>
        <p>Innen arbeiten drei Stufen zusammen: ein <b>Differenzverstärker</b> am Eingang, eine Spannungsverstärkerstufe mit sehr hoher Verstärkung und eine <b>Gegentakt-Endstufe</b>, die Strom liefern kann. Der Name stammt aus den Analogrechnern der 1940er Jahre, in denen solche Verstärker mathematische <i>Operationen</i> ausführten: addieren, integrieren, differenzieren.</p>
        <p>Je nach Eingangsstufe unterscheidet man Typen mit Bipolartransistoren (<b>LM358</b>, <b>µA741</b>) und solche mit <a href="#jfet">JFET</a>- oder CMOS-Eingang (<b>TL071</b>, <b>LMC6482</b>), die fast keinen Eingangsstrom brauchen.</p>`,
      funktion: `
        <p>Für sich allein ist ein OP kaum zu gebrauchen: Seine Leerlaufverstärkung beträgt 100 000 und mehr. Schon ein Millivolt Unterschied zwischen den Eingängen treibt den Ausgang an den Anschlag. Nützlich wird er erst durch <b>Gegenkopplung</b> – einen Teil des Ausgangs führt man auf den invertierenden Eingang zurück.</p>
        <p class="merke">Daraus folgen die beiden „goldenen Regeln“: Der OP stellt seinen Ausgang so ein, dass die <b>Spannungsdifferenz zwischen den Eingängen null</b> wird (virtueller Kurzschluss), und er <b>entnimmt den Eingängen praktisch keinen Strom</b>. Mit diesen zwei Sätzen lässt sich fast jede OP-Schaltung im Kopf ausrechnen.</p>
        <p>Die Verstärkung legen dann nur noch zwei Widerstände fest. Beim <b>nichtinvertierenden Verstärker</b> ist sie 1 + R<sub>2</sub>/R<sub>1</sub>, beim <b>invertierenden</b> −R<sub>2</sub>/R<sub>1</sub>. Weitere Grundschaltungen: Impedanzwandler (Verstärkung 1, aber sehr hoher Eingangswiderstand), Summierer, Integrator, Differenzverstärker und aktive Filter.</p>
        <p>Grenzen gibt es trotzdem. Der Ausgang kommt nicht ganz an die Versorgungsspannung heran – außer bei <b>Rail-to-Rail</b>-Typen. Das <b>Verstärkungs-Bandbreite-Produkt</b> ist konstant: Ein OP mit 1 MHz schafft bei zehnfacher Verstärkung nur noch 100 kHz. Und die <b>Anstiegsrate</b> (slew rate) begrenzt, wie schnell sich der Ausgang bewegen kann.</p>
        <p>Ohne Gegenkopplung wird der OP zum <b>Komparator</b>: Er vergleicht nur noch und springt an den oberen oder unteren Anschlag. Für diesen Zweck gibt es eigene, schnellere Bausteine (LM393).</p>`,
      formeln: `
        <span class="formel">nichtinvertierend: &nbsp; V = 1 + R<sub>2</sub> / R<sub>1</sub></span>
        <span class="formel">invertierend: &nbsp; V = − R<sub>2</sub> / R<sub>1</sub></span>
        <span class="formel">U<sub>aus</sub> = V · U<sub>ein</sub>, &nbsp; begrenzt durch die Versorgung</span>
        <span class="formel">f<sub>grenz</sub> = GBP / V &nbsp;&nbsp; (Verstärkungs-Bandbreite-Produkt geteilt durch die Verstärkung)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>LM358</th><th>TL071</th></tr>
          <tr><td>V<sub>0</sub></td><td>Leerlaufverstärkung</td><td>100 dB (100 000×)</td><td>106 dB</td></tr>
          <tr><td>GBP</td><td>Verstärkungs-Bandbreite-Produkt</td><td>0,7 … 1,1 MHz</td><td>4 MHz</td></tr>
          <tr><td>SR</td><td>Anstiegsrate</td><td>0,3 V/µs</td><td>16 V/µs</td></tr>
          <tr><td>I<sub>B</sub></td><td>Eingangsstrom</td><td>20 nA</td><td>20 pA (JFET)</td></tr>
          <tr><td>U<sub>os</sub></td><td>Offsetspannung</td><td>2 mV</td><td>3 mV</td></tr>
          <tr><td>U<sub>B</sub></td><td>Versorgung</td><td>3 … 30 V (auch einfach)</td><td>±3 … ±18 V</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: einfache Versorgung mit 12 V, Ausgang bis etwa 10,8 V aussteuerbar.</p>`,
      anwendungen: `
        <ul>
          <li><b>Messverstärker</b> für Sensorsignale – Thermoelement, Dehnungsmessstreifen, Mikrofon</li>
          <li><b>Aktive Filter</b> in Audiotechnik und Messgeräten</li>
          <li><b>Impedanzwandler</b> zwischen hochohmiger Quelle und niederohmiger Last</li>
          <li><b>Komparator</b> und Schmitt-Trigger für Schaltschwellen</li>
          <li><b>Strom-Spannungs-Wandler</b> hinter einer <a href="#fotodiode">Fotodiode</a></li>
          <li><b>Regelverstärker</b> in Netzteilen und Motorreglern</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit zwei <a href="#widerstand">Widerständen</a>:</b> Sie allein bestimmen die Verstärkung – der OP führt nur aus.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a> in der Gegenkopplung:</b> wird aus dem Verstärker ein Integrator oder ein aktives Filter.</li>
          <li><b>Mit <a href="#fotodiode">Fotodiode</a>:</b> als Transimpedanzverstärker – der Klassiker der Lichtmessung.</li>
          <li><b>Mit <a href="#jfet">JFET</a>:</b> als Eingangsstufe für höchsten Eingangswiderstand (TL071).</li>
          <li><b>Mit <a href="#zdiode">Z-Diode</a>:</b> als Referenz, gegen die der OP vergleicht oder regelt.</li>
          <li><b>Mit Stützkondensatoren:</b> 100 nF an beiden Versorgungsanschlüssen – sonst schwingt die Schaltung gern.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Nichtinvertierender Verstärker: zwei Widerstände bestimmen alles',
      beschreibung: 'Die Verstärkung ist 1 + R₂/R₁. Dreh die Eingangsspannung hoch, bis der Ausgang an die Versorgung stößt – dann ist Schluss, egal wie groß die Verstärkung rechnerisch wäre. Schalte die Gegenkopplung ab und der OP wird zum Komparator.',
      viewBox: '0 0 800 450',
      regler: [
        { id: 'uein', label: 'Eingangsspannung', min: 0, max: 5, schritt: 0.05, wert: 1, einheit: 'V' },
        { id: 'R1', label: 'R_1 (nach Masse)', min: 1000, max: 100000, schritt: 1000, wert: 10000, einheit: 'Ω' },
        { id: 'R2', label: 'R_2 (Gegenkopplung)', min: 0, max: 200000, schritt: 1000, wert: 20000, einheit: 'Ω' },
        { id: 'gegen', label: 'Gegenkopplung', typ: 'schalter', wert: true, an: 'Verstärker', aus: 'Komparator' },
      ],
      setup(c) {
        const s = c.svg;
        // Dreieck
        c.dreieck = BT.el(s, 'path', { d: 'M 330 140 L 330 300 L 470 220 Z', class: 'symbol' });
        BT.text(s, 350, 182, '−', 'gross-beschr', 'start');
        BT.text(s, 350, 272, '+', 'gross-beschr', 'start');
        BT.hilfe(BT.treffer(s, 326, 136, 150, 168), BT.T('Operationsverstärker', 'Operational amplifier'),
          () => BT.T(`Stellt den Ausgang so ein, dass beide Eingänge gleich sind. Gerade: + = ${BT.fmt(c.p.uein, 'V')}, − = ${BT.fmt(c.uminus, 'V')}.`,
            `Adjusts the output until both inputs are equal. Currently: + = ${BT.fmt(c.p.uein, 'V')}, − = ${BT.fmt(c.uminus, 'V')}.`));
        // Versorgung
        BT.draht(s, [[370, 140], [370, 92]]);
        BT.text(s, 370, 86, '+12 V', 'klein-beschr');
        BT.draht(s, [[370, 300], [370, 350]]);
        BT.text(s, 344, 368, BT.T('Masse', 'ground'), 'klein-beschr');
        BT.hilfe(BT.treffer(s, 340, 76, 60, 28), BT.T('Versorgung', 'Supply'),
          BT.T('Einfache Versorgung mit 12 V. Der Ausgang kommt nicht ganz an die Versorgung heran – hier bis etwa 10,8 V.',
            'Single supply of 12 V. The output cannot quite reach the supply – here up to about 10.8 V.'));
        // Eingang an +
        BT.zweipol(s, 'quelle', 90, 230, 190, 230, { halb: 22, hilfe: [BT.T('Eingangsspannung', 'Input voltage'), ''],
          hilfeText: () => BT.T(`Gerade ${BT.fmt(c.p.uein, 'V')} am nichtinvertierenden Eingang.`, `Currently ${BT.fmt(c.p.uein, 'V')} at the non-inverting input.`) });
        // Die Eingangsleitung kreuzt den Gegenkopplungszweig ohne Verbindung: Leitungsbrücke
        BT.leitungsbruecke(s, [190, 230], [320, 230], [280]);
        BT.draht(s, [[320, 230], [320, 260], [330, 260]]);
        BT.text(s, 210, 222, BT.T('Eingang', 'input'), 'klein-beschr');
        BT.draht(s, [[90, 230], [90, 350], [370, 350]]);
        // Rückführung
        c.rueck = BT.el(s, 'g');
        // Ausgang
        BT.draht(s, [[470, 220], [665, 220], [665, 280]]);
        BT.knoten(s, 540, 220);
        BT.el(s, 'rect', { x: 600, y: 280, width: 130, height: 60, rx: 8, class: 'graph-flaeche' });
        BT.text(s, 665, 302, BT.T('Ausgang', 'Output'), 'klein-beschr');
        c.ausText = BT.text(s, 665, 330, '', 'gross-beschr');
        BT.hilfe(BT.treffer(s, 600, 280, 130, 60), BT.T('Ausgangsspannung', 'Output voltage'),
          () => BT.T(`U_aus = ${BT.fmt(c.uaus, 'V')}${c.anschlag ? ' – am Anschlag!' : ''}`, `U_out = ${BT.fmt(c.uaus, 'V')}${c.anschlag ? ' – at the rail!' : ''}`));
        c.hinweis = BT.text(s, 300, 410, '', 'beschr');
        c.kl = new BT.Kennlinie(s, { x: 600, y: 96, b: 180, h: 130, xmin: 0, xmax: 5, ymin: 0, ymax: 12,
          xname: BT.T('Eingang in V', 'input in V'), yname: BT.T('Ausgang in V', 'output in V'),
          titel: BT.T('Übertragungskennlinie', 'Transfer curve'), fn: () => 0 });
      },
      aenderung(c) {
        c.v = c.p.gegen ? 1 + c.p.R2 / Math.max(1, c.p.R1) : 100000;
        const max = UB - 1.2;
        c.uaus = BT.clamp(c.p.uein * c.v, 0, max);
        c.anschlag = c.p.uein * c.v > max;
        c.uminus = c.p.gegen ? c.uaus / c.v : 0;       // bei Gegenkopplung folgt − dem Eingang
        c.kl.setFn(x => BT.clamp(x * c.v, 0, max));
        c.kl.setPunkt(c.p.uein, c.uaus);
        // Rückführung zeichnen
        c.rueck.remove(); c.rueck = BT.el(c.svg, 'g');
        if (c.p.gegen) {
          BT.draht(c.rueck, [[540, 220], [540, 60], [280, 60], [280, 180], [330, 180]]);
          BT.zweipol(c.rueck, 'R', 480, 60, 380, 60, { halb: 22, hilfe: [BT.T('R_2 (Gegenkopplung)', 'R_2 (feedback)'), ''],
            hilfeText: () => BT.T(`R_2 = ${BT.fmt(c.p.R2, 'Ω')}. Zusammen mit R_1 ergibt sich die Verstärkung 1 + R_2/R_1 = ${BT.fmt(c.v, '')}.`,
              `R_2 = ${BT.fmt(c.p.R2, 'Ω')}. Together with R_1 it sets the gain 1 + R_2/R_1 = ${BT.fmt(c.v, '')}.`) });
          BT.draht(c.rueck, [[280, 180], [280, 240]]);
          BT.knoten(c.rueck, 280, 180);
          BT.zweipol(c.rueck, 'R', 280, 240, 280, 320, { halb: 22, hilfe: [BT.T('R_1 (nach Masse)', 'R_1 (to ground)'), ''],
            hilfeText: () => BT.T(`R_1 = ${BT.fmt(c.p.R1, 'Ω')}. Über ihn fließt der Teil des Ausgangsstroms, der die Verstärkung bestimmt.`,
              `R_1 = ${BT.fmt(c.p.R1, 'Ω')}. It carries the part of the output current that sets the gain.`) });
          BT.draht(c.rueck, [[280, 320], [280, 350], [370, 350]]);
        } else {
          BT.draht(c.rueck, [[330, 180], [280, 180], [280, 320], [280, 350], [370, 350]]);
          BT.text(c.rueck, 250, 250, BT.T('− an Masse', '− to ground'), 'klein-beschr', 'end');
        }
      },
      update(c) {
        BT.setText(c.ausText, BT.fmt(c.uaus, 'V'));
        BT.setText(c.hinweis, !c.p.gegen ? BT.T('Ohne Gegenkopplung: nur noch „größer oder kleiner“ – ein Komparator', 'Without feedback: only “greater or smaller” – a comparator')
          : c.anschlag ? BT.T('Ausgang am Anschlag – die Versorgung begrenzt', 'Output at the rail – limited by the supply')
            : BT.T('Beide Eingänge sind gleich – der OP hat eingeregelt', 'Both inputs are equal – the op-amp has settled'));
        c.dreieck.style.fill = c.anschlag ? '#fca5a5' : '';
        c.anzeige(BT.T('Eingangsspannung', 'Input voltage'), BT.fmt(c.p.uein, 'V'));
        c.anzeige(BT.T('Verstärkung', 'Gain'), c.p.gegen ? BT.fmt(c.v, '') + '×' : BT.T('≈ 100 000× (offen)', '≈ 100,000× (open loop)'));
        c.anzeige(BT.T('Ausgangsspannung', 'Output voltage'), BT.fmt(c.uaus, 'V'), c.anschlag);
        c.anzeige(BT.T('Spannung am − Eingang', 'Voltage at the − input'), BT.fmt(c.uminus, 'V'));
        c.anzeige(BT.T('Differenz der Eingänge', 'Difference of the inputs'), BT.fmt(Math.abs(c.p.uein - c.uminus), 'V'));
        c.anzeige(BT.T('Zustand', 'State'), c.anschlag ? BT.T('begrenzt', 'clipping') : BT.T('linear', 'linear'), c.anschlag);
        c.anzeige(BT.T('Grenzfrequenz bei 1 MHz GBP', 'Cut-off at 1 MHz GBP'), BT.fmt(1e6 / Math.max(1, c.v), 'Hz'));
      },
    }],
  });
})();
