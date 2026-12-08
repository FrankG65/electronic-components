/* Bauteil: Schwingquarz */
(() => {
  BT.register({
    id: 'quarz', name: 'Schwingquarz',
    kurz: 'Ein Kristall, der extrem genau schwingt – der Taktgeber jeder Uhr und jedes Rechners.',
    suchwoerter: ['quartz', 'oszillator', 'takt', 'piezo', '32768', 'uhrenquarz'],
    symbol(svg) {
      BT.draht(svg, [[15, 50], [58, 50]]); BT.draht(svg, [[102, 50], [145, 50]]);
      BT.el(svg, 'line', { x1: 58, y1: 24, x2: 58, y2: 76, class: 'draht dick' });
      BT.el(svg, 'line', { x1: 102, y1: 24, x2: 102, y2: 76, class: 'draht dick' });
      BT.el(svg, 'rect', { x: 68, y: 22, width: 24, height: 56, class: 'symbol' });
    },
    abschnitte: {
      aufbau: `
        <p>Im Inneren sitzt ein dünnes, genau geschliffenes <b>Quarzplättchen</b> (Siliziumdioxid) zwischen zwei aufgedampften Elektroden, aufgehängt an federnden Haltern. Das Ganze steckt luftdicht in einem Metallgehäuse, oft im Vakuum, damit die Luft die Schwingung nicht bremst.</p>
        <p>Die <b>Schnittrichtung</b> des Kristalls bestimmt, wie stark die Frequenz von der Temperatur abhängt. Der verbreitete <b>AT-Schnitt</b> ist über einen weiten Bereich sehr stabil. <b>Uhrenquarze</b> mit 32 768 Hz sind als winzige Stimmgabel geformt und stecken in einem Zylinder von 2 mm Durchmesser.</p>
        <p>Warum 32 768 Hz? Das ist 2<sup>15</sup>. Fünfzehnmal halbiert ergibt das genau einen Takt pro Sekunde – mit einfachen Teilerstufen.</p>`,
      funktion: `
        <p>Quarz ist <b>piezoelektrisch</b>: Druck erzeugt eine Spannung, und umgekehrt verformt eine angelegte Spannung den Kristall. Legt man eine Wechselspannung an, gerät das Plättchen ins Schwingen – und bei seiner mechanischen Eigenfrequenz besonders heftig.</p>
        <p>Elektrisch verhält sich der Quarz deshalb wie ein Schwingkreis aus einer sehr großen Induktivität, einer winzigen Kapazität und einem kleinen Widerstand. Entscheidend ist seine <b>Güte Q</b>: Sie liegt bei 10 000 bis über 1 000 000, während ein guter LC-Schwingkreis etwa 100 erreicht. Deshalb ist die Frequenz so stabil, dass sie kaum von Bauteiltoleranzen abhängt.</p>
        <p>Es gibt zwei dicht beieinanderliegende Frequenzen: die <b>Serienresonanz</b> f<sub>s</sub> (kleinster Widerstand) und wenige Promille darüber die <b>Parallelresonanz</b> f<sub>p</sub>. Je nach Schaltung arbeitet der Quarz in der einen oder anderen; deshalb geben Datenblätter eine <b>Lastkapazität</b> an, meist 12,5 oder 18 pF.</p>`,
      formeln: `
        <span class="formel">f = 1 / (2π · √(L · C)) &nbsp;&nbsp; (Ersatzschaltbild mit sehr großem L)</span>
        <span class="formel">Q = 2π · f · L / R &nbsp;&nbsp; (Güte, bei Quarzen 10⁴ … 10⁶)</span>
        <span class="formel">Genauigkeit: Δf/f in ppm &nbsp;&nbsp; (1 ppm ≈ 2,6 Sekunden Abweichung pro Monat)</span>
        <span class="formel">Uhrenquarz: 32 768 Hz = 2¹⁵ → 15 Teilerstufen ergeben 1 Hz</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Nennfrequenz</td><td>aufgedruckt</td><td>32,768 kHz … 50 MHz</td></tr>
          <tr><td>Toleranz</td><td>Abweichung bei 25 °C</td><td>±10 … ±50 ppm</td></tr>
          <tr><td>Lastkapazität C<sub>L</sub></td><td>wofür der Quarz abgeglichen ist</td><td>12,5 … 20 pF</td></tr>
          <tr><td>Temperaturgang</td><td>Uhrenquarz: Parabel um ≈ 25 °C</td><td>≈ −0,035 ppm/K²</td></tr>
          <tr><td>Alterung</td><td>Drift über die Jahre</td><td>±3 … ±5 ppm im ersten Jahr</td></tr>
        </table>
        <p class="klein">Übliche Richtwerte; einzelne Typen weichen ab.</p>`,
      anwendungen: `
        <ul>
          <li><b>Uhren</b> von der Armbanduhr bis zur Funkuhr-Rückfallebene</li>
          <li><b>Takt</b> für Mikrocontroller, Prozessoren und Speicher</li>
          <li><b>Funk</b>: stabile Sende- und Empfangsfrequenzen</li>
          <li><b>Messtechnik</b>: Zeit- und Frequenznormale</li>
          <li><b>Quarzwaagen</b>: Eine aufgedampfte Schicht verstimmt den Quarz messbar</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit zwei Kondensatoren und einem Verstärker:</b> die Pierce-Schaltung, die in fast jedem Mikrocontroller steckt. Die beiden Lastkondensatoren (oft 22 pF) ziehen die Frequenz auf den Datenblattwert.</li>
          <li><b>Mit Teilerstufen (Flipflops):</b> 32 768 Hz werden fünfzehnmal halbiert – übrig bleibt der Sekundentakt.</li>
          <li><b>Mit Kapazitätsdiode:</b> ergibt einen in kleinen Grenzen nachstimmbaren Oszillator (VCXO).</li>
          <li><b>Mit Heizung oder Temperaturkompensation:</b> macht aus einem einfachen Quarz ein hochgenaues Normal (TCXO, OCXO).</li>
          <li><b>Verwandte:</b> Keramikresonator (billiger, ungenauer), LC-Schwingkreis (viel ungenauer), Atomuhr (viel genauer).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Resonanz und Sekundentakt',
      beschreibung: 'Stimme die Anregung auf die Eigenfrequenz des Quarzes ab: Nur ganz nah daran schwingt er kräftig – das ist seine hohe Güte. Rechts teilt die Kette aus Flipflops den Takt bis auf eine Sekunde herunter.',
      viewBox: '0 0 800 470',
      regler: [
        { id: 'abw', label: 'Abweichung der Anregung', min: -200, max: 200, schritt: 1, wert: 0, format: v => (v > 0 ? '+' : '') + v + ' ppm' },
        { id: 'Q', label: 'Güte Q', min: 1000, max: 100000, schritt: 1000, wert: 50000, format: v => BT.fmt(v, '') },
      ],
      setup(c) {
        const s = c.svg; c.phase = 0; c.sek = 0;
        // Quarz als Plättchen zwischen Elektroden
        BT.el(s, 'rect', { x: 120, y: 110, width: 170, height: 120, rx: 10, class: 'glas' });
        c.plaettchen = BT.el(s, 'rect', { x: 178, y: 128, width: 54, height: 84, class: 'symbol' });
        BT.el(s, 'rect', { x: 150, y: 160, width: 28, height: 20, class: 'metall' });
        BT.el(s, 'rect', { x: 232, y: 160, width: 28, height: 20, class: 'metall' });
        BT.hilfe(BT.treffer(s, 115, 105, 180, 130), BT.T('Quarzplättchen', 'Quartz blank'),
          () => BT.T(`Dünn geschliffener Quarzkristall zwischen zwei Elektroden. Piezoelektrisch: Spannung verformt ihn, Verformung erzeugt Spannung. Güte Q = ${BT.fmt(c.p.Q, '')}.`,
            `Thinly ground quartz crystal between two electrodes. Piezoelectric: voltage deforms it, deformation creates voltage. Quality factor Q = ${BT.fmt(c.p.Q, '')}.`));
        BT.text(s, 205, 258, '32 768 Hz', 'beschr');
        BT.draht(s, [[120, 170], [60, 170], [60, 300], [205, 300]]);
        BT.draht(s, [[290, 170], [350, 170]]);
        // Anregung
        BT.zweipol(s, 'quelle', 205, 300, 205, 360, { wechsel: true, halb: 20, hilfe: [BT.T('Anregung', 'Drive'), ''],
          hilfeText: () => BT.T(`Wechselspannung, gerade ${(32768 * (1 + c.p.abw / 1e6)).toFixed(3).replace('.', ',')} Hz. Nur dicht an der Eigenfrequenz schwingt der Quarz kräftig.`,
            `Alternating voltage, currently ${(32768 * (1 + c.p.abw / 1e6)).toFixed(3)} Hz. Only close to its natural frequency does the crystal swing strongly.`) });
        BT.draht(s, [[205, 360], [350, 360], [350, 170]]);
        // Amplitudenbalken
        BT.el(s, 'rect', { x: 380, y: 90, width: 30, height: 200, class: 'graph-flaeche' });
        c.balken = BT.el(s, 'rect', { x: 380, y: 290, width: 30, height: 0, style: 'fill:var(--akzent)' });
        BT.text(s, 395, 310, BT.T('Amplitude', 'Amplitude'), 'klein-beschr');
        BT.hilfe(BT.treffer(s, 375, 85, 40, 210), BT.T('Schwingungsstärke', 'Strength of the oscillation'),
          () => BT.T(`Zeigt, wie kräftig der Quarz mitschwingt. Bei ${c.p.abw} ppm Abweichung sind es ${Math.round(c.a * 100)} %.`,
            `Shows how strongly the crystal resonates. At ${c.p.abw} ppm offset it is ${Math.round(c.a * 100)} %.`));
        // Teilerkette
        c.led = [];
        for (let i = 0; i < 5; i++) {
          const x = 460 + i * 66;
          BT.el(s, 'rect', { x, y: 120, width: 52, height: 60, rx: 8, class: 'symbol' });
          BT.text(s, x + 26, 157, ':2', 'beschr');
          c.led.push(BT.el(s, 'circle', { cx: x + 26, cy: 200, r: 9, class: 'deko' }));
          BT.hilfe(BT.treffer(s, x, 115, 52, 70), BT.T('Teilerstufe (Flipflop)', 'Divider stage (flip-flop)'),
            BT.T('Jede Stufe halbiert die Frequenz. Fünfzehn Stufen machen aus 32 768 Hz genau 1 Hz.',
              'Every stage halves the frequency. Fifteen stages turn 32,768 Hz into exactly 1 Hz.'));
        }
        BT.text(s, 620, 100, BT.T('… 15 Stufen …', '… 15 stages …'), 'klein-beschr');
        BT.draht(s, [[410, 150], [460, 150]]);
        // Die Stufen hängen hintereinander – die Verbindungen dazwischen gehören ins Bild
        for (let i = 0; i < 4; i++) BT.draht(s, [[512 + i * 66, 150], [526 + i * 66, 150]]);
        // Sekundenanzeige
        BT.el(s, 'rect', { x: 600, y: 230, width: 150, height: 70, rx: 10, class: 'graph-flaeche' });
        BT.draht(s, [[770, 180], [770, 216], [725, 216], [725, 230]]);   // Ausgang der letzten Stufe zur Sekundenanzeige
        BT.text(s, 675, 252, BT.T('Sekundentakt', 'Seconds tick'), 'klein-beschr');
        c.sekText = BT.text(s, 675, 285, '', 'gross-beschr');
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 385, b: 440, h: 60, spanne: 4, ymin: -1.2, ymax: 1.2, ymaxText: '+', yminText: '−',
          kurven: [{ klasse: 'kurve1', name: BT.T('Schwingung (verlangsamt)', 'oscillation (slowed down)') }] });
      },
      aenderung(c) {
        // Resonanzkurve: Amplitude hängt von Verstimmung und Güte ab
        const delta = c.p.abw / 1e6;
        c.a = 1 / Math.sqrt(1 + Math.pow(2 * c.p.Q * delta, 2));
      },
      update(c, dt) {
        c.phase += dt * 2.5;
        c.balken.setAttribute('height', (200 * c.a).toFixed(1));
        c.balken.setAttribute('y', (290 - 200 * c.a).toFixed(1));
        const auslenkung = 6 * c.a * Math.sin(c.phase * 6);
        c.plaettchen.setAttribute('width', (54 + auslenkung).toFixed(1));
        c.plaettchen.setAttribute('x', (178 - auslenkung / 2).toFixed(1));
        c.led.forEach((l, i) => {
          const an = Math.sin(c.phase * 6 / Math.pow(2, i + 1)) > 0;
          BT.leuchte(l, [34, 211, 238], an && c.a > 0.1 ? 1 : 0.05);
        });
        c.sek += dt * c.a * (1 + c.p.abw / 1e6);
        BT.setText(c.sekText, Math.floor(c.sek) + ' s');
        c.graph.add(c.t, [c.a * Math.sin(c.phase * 6)]);
        const fehler = c.p.abw * 2.628;  // Sekunden pro Monat je ppm
        c.anzeige(BT.T('Eigenfrequenz', 'Natural frequency'), '32 768 Hz');
        c.anzeige(BT.T('Anregung', 'Drive frequency'), (32768 * (1 + c.p.abw / 1e6)).toFixed(3).replace('.', BT.T(',', '.')) + ' Hz');
        c.anzeige(BT.T('Schwingungsstärke', 'Strength of oscillation'), Math.round(c.a * 100) + ' %', c.a < 0.3);
        c.anzeige(BT.T('Güte Q', 'Quality factor Q'), BT.fmt(c.p.Q, ''));
        c.anzeige(BT.T('Bandbreite f/Q', 'Bandwidth f/Q'), BT.fmt(32768 / c.p.Q, 'Hz'));
        const gang = BT.T((fehler >= 0 ? '+' : '') + fehler.toFixed(1).replace('.', ',') + ' s/Monat',
          (fehler >= 0 ? '+' : '') + fehler.toFixed(1) + ' s/month');
        c.anzeige(BT.T('Gangabweichung', 'Clock error'), BT.T(gang, gang));
      },
    }],
  });
})();
