/* Bauteil: Trimmer (Trimmpotentiometer) */
(() => {
  const RMAX = 10000;
  BT.register({
    id: 'trimmer', name: 'Trimmer',
    kurz: 'Ein kleines Potentiometer zum einmaligen Abgleichen auf der Platine.',
    suchwoerter: ['trimmpoti', 'abgleich', 'einstellwiderstand', 'spindeltrimmer'],
    symbol(svg) {
      BT.zweipol(svg, 'R', 15, 60, 145, 60, { halb: 32 });
      BT.draht(svg, [[80, 18], [80, 46]]);
      BT.el(svg, 'line', { x1: 68, y1: 24, x2: 92, y2: 24, class: 'draht' });
      BT.el(svg, 'line', { x1: 80, y1: 24, x2: 74, y2: 16, class: 'draht' });
    },
    abschnitte: {
      aufbau: `
        <p>Ein Trimmer ist ein Potentiometer in Kleinstbauform: Widerstandsbahn aus <b>Kohleschicht</b> oder <b>Cermet</b> (Keramik-Metall-Gemisch), darüber ein Schleifer, der mit einem <b>Schraubendreher</b> verstellt wird – es gibt keinen Knopf. Bauformen: offene Kohle-Trimmer (billig, ±20 %), gekapselte Cermet-Trimmer (stabil) und <b>Spindeltrimmer</b> mit 10–25 Umdrehungen für sehr feines Einstellen.</p>
        <p>Im Schaltzeichen unterscheidet nur der Strich mit dem kleinen Schrägstrich am Pfeil den Trimmer vom Drehpotentiometer.</p>`,
      funktion: `
        <p>Elektrisch verhält sich ein Trimmer genau wie ein <b>Potentiometer</b>: Der Schleifer teilt die Bahn in zwei Teilwiderstände, die zusammen den Nennwert ergeben. Er wird als Spannungsteiler (drei Anschlüsse) oder als veränderlicher Widerstand (zwei Anschlüsse) eingesetzt.</p>
        <p>Der Unterschied liegt im Einsatz: Ein Trimmer wird beim <b>Abgleich</b> einmal eingestellt und bleibt dann stehen. Deshalb ist er nur für wenige hundert Verstellungen ausgelegt, während ein Bedien-Poti Zehntausende Bewegungen aushält.</p>
        <p class="merke">Sicherheitsregel: Beim Abgleich darf ein Trimmer niemals den Strom allein begrenzen. Immer einen Festwiderstand in Reihe legen, damit auch in der Endstellung (0 Ω) nichts durchbrennt.</p>`,
      formeln: `
        <span class="formel">R₁ + R₂ = R<sub>Nenn</sub></span>
        <span class="formel">Als Spannungsteiler: U<sub>A</sub> = U<sub>E</sub> · R₂ / (R₁ + R₂)</span>
        <span class="formel">Als Vorwiderstand mit Festwiderstand: R<sub>ges</sub> = R<sub>fest</sub> + R<sub>Trimmer</sub></span>
        <span class="formel">Auflösung eines Spindeltrimmers ≈ R<sub>Nenn</sub> / (Umdrehungen · 360°) je Grad</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Nennwiderstand</td><td>Gesamtwert, meist in E3-Stufen</td><td>100 Ω … 1 MΩ</td></tr>
          <tr><td>Toleranz</td><td>Abweichung des Nennwerts</td><td>±10 … ±20 % (Cermet ±10 %)</td></tr>
          <tr><td>Belastbarkeit</td><td>maximale Leistung</td><td>0,1 … 0,5 W</td></tr>
          <tr><td>Lebensdauer</td><td>zulässige Verstellungen</td><td>200 … 1000 Zyklen</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Abgleich</b> von Messverstärkern, Nullpunkt und Verstärkung</li>
          <li><b>Kontrasteinstellung</b> an LC-Displays</li>
          <li><b>Ausgangsspannung</b> einstellbarer Spannungsregler festlegen</li>
          <li><b>Empfindlichkeit</b> von Sensorschaltungen (Lichtschranke, Bewegungsmelder)</li>
          <li>Kalibrieren von Oszillator-Frequenzen und Zeitgliedern</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Festwiderstand:</b> Reihenschaltung begrenzt den Einstellbereich auf einen sinnvollen Bereich und schützt vor der 0-Ω-Stellung.</li>
          <li><b>Mit Spannungsregler (z.&nbsp;B. LM317):</b> Der Trimmer im Rückkopplungszweig stellt die Ausgangsspannung ein.</li>
          <li><b>Mit Operationsverstärker:</b> Trimmer als Rückkopplungswiderstand stellt die Verstärkung ein.</li>
          <li><b>Mit NTC oder LDR:</b> Der Trimmer legt die Schaltschwelle eines Sensor-Spannungsteilers fest.</li>
          <li><b>Verwandte:</b> Potentiometer (zum Bedienen), Digitalpotentiometer (per Mikrocontroller einstellbar).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Abgleich mit dem Schraubendreher',
      beschreibung: 'Der Trimmer stellt zusammen mit einem Festwiderstand den Strom durch eine LED ein. Dreh am Trimmer und beobachte, wie der Schleifer wandert – der Festwiderstand verhindert, dass bei 0 Ω zu viel Strom fließt.',
      viewBox: '0 0 800 420',
      regler: [
        { id: 'a', label: 'Trimmerstellung (Umdrehungen)', min: 0, max: 1, schritt: 0.002, wert: 0.5, format: v => (v * 10).toFixed(1).replace('.', BT.T(',', '.')) + BT.T(' von 10', ' of 10') },
        { id: 'Rf', label: 'Festwiderstand in Reihe', typ: 'auswahl', wert: '150', optionen: [['150', '150 Ω'], ['330', '330 Ω'], ['47', '47 Ω']] },
      ],
      setup(c) {
        const s = c.svg, F = BT.LEDFARBEN.rot;
        BT.zweipol(s, 'bat', 70, 130, 70, 300, { hilfeText: BT.T('Liefert 9 V.', 'Supplies 9 V.') });
        BT.text(s, 34, 220, '9 V', 'beschr');
        BT.draht(s, [[70, 130], [70, 90], [150, 90]]);
        BT.zweipol(s, 'R', 150, 90, 270, 90, { halb: 30, hilfe: [BT.T('Festwiderstand', 'Fixed resistor'), ''],
          hilfeText: () => BT.T(`R = ${c.p.Rf} Ω. Er bleibt auch dann im Stromkreis, wenn der Trimmer auf 0 Ω steht – sonst würde die LED durchbrennen.`,
            `R = ${c.p.Rf} Ω. It stays in the circuit even when the trimmer is at 0 Ω – otherwise the LED would burn out.`) });
        c.rfText = BT.text(s, 210, 75, '', 'klein-beschr');
        BT.draht(s, [[270, 90], [340, 90]]);
        // Trimmer-Bahn
        BT.el(s, 'rect', { x: 340, y: 78, width: 180, height: 24, class: 'symbol' });
        c.bahn = BT.el(s, 'rect', { x: 340, y: 78, width: 90, height: 24, style: 'fill:var(--akzent);opacity:.35' });
        BT.hilfe(BT.treffer(s, 340, 74, 180, 32), BT.T('Widerstandsbahn (10 kΩ)', 'Resistive track (10 kΩ)'),
          () => BT.T(`Nur der eingefärbte Teil links vom Schleifer liegt im Stromkreis: ${BT.fmt(c.rT, 'Ω')}.`,
            `Only the coloured part to the left of the wiper is in the circuit: ${BT.fmt(c.rT, 'Ω')}.`));
        c.schleifer = BT.el(s, 'g');
        BT.draht(s, [[520, 90], [600, 90], [600, 140]]);
        c.glow = BT.el(s, 'circle', { cx: 600, cy: 200, r: 30, class: 'deko' });
        const led = BT.zweipol(s, 'LED', 600, 160, 600, 240, { halb: 24,
          hilfeText: () => BT.T(`Rote LED, Nennstrom 20 mA. Gerade fließen ${BT.fmt(c.I, 'A')}.`, `Red LED, rated current 20 mA. Right now ${BT.fmt(c.I, 'A')} flows.`) });
        led.sym.querySelector('path').style.fill = F.hex;
        BT.draht(s, [[600, 140], [600, 160]]); BT.draht(s, [[600, 240], [600, 330], [70, 330], [70, 300]]);
        c.f = new BT.Fluss(s, 'M70,300 L70,330 L600,330 L600,240 L600,160 L600,90 L340,90 L150,90 L70,90 L70,130', 34);
        // innerhalb der Masche, aber oberhalb der unteren Leitung (y = 330) – sonst deckt
        // die Diagrammfläche die Leitung ab und der Stromkreis sieht unterbrochen aus
        c.kl = new BT.Kennlinie(s, { x: 180, y: 165, b: 220, h: 130, xmin: 0, xmax: 1, ymin: 0, ymax: 0.045,
          xname: BT.T('Stellung', 'Position'), yname: BT.T('I in A', 'I in A'), titel: BT.T('Strom über der Stellung', 'Current over position'), fn: () => 0 });
      },
      aenderung(c) {
        const Rf = parseFloat(c.p.Rf), rT = (1 - c.p.a) * RMAX * 0.02 + (1 - c.p.a) * 0;
        // nur ein kleiner Teil der Bahn liegt im Strompfad (Trimmer als veränderlicher Widerstand, 0…200 Ω wirksam)
        const R = (1 - c.p.a) * 600;
        c.rT = R;
        const ap = BT.ledArbeitspunkt(9, Rf + R, BT.LEDFARBEN.rot.uf);
        c.I = ap.I;
        c.bahn.setAttribute('width', (180 * (1 - c.p.a)).toFixed(1));
        const x = 340 + 180 * (1 - c.p.a);
        c.schleifer.innerHTML = '';
        const pfeil = BT.el(c.schleifer, 'path', { d: `M ${x - 9} 56 L ${x} 76 L ${x + 9} 56 Z`, class: 'pfeilspitze' });
        BT.anschluss(pfeil, x, 58);     // hier setzt die Schleiferleitung an
        BT.draht(c.schleifer, [[x, 58], [x, 40], [520, 40], [520, 90]]);
        BT.el(c.schleifer, 'line', { x1: x - 10, y1: 44, x2: x + 10, y2: 32, class: 'draht dick' });
        BT.hilfe(BT.treffer(c.schleifer, x - 16, 30, 32, 50), BT.T('Schleifer mit Schlitz', 'Wiper with slot'),
          () => BT.T(`Mit einem Schraubendreher verstellt. Stellung: ${(c.p.a * 10).toFixed(1).replace('.', ',')} von 10 Umdrehungen.`,
            `Adjusted with a screwdriver. Position: ${(c.p.a * 10).toFixed(1)} of 10 turns.`));
        BT.setText(c.rfText, 'R = ' + Rf + ' Ω');
        BT.leuchte(c.glow, BT.LEDFARBEN.rot.rgb, ap.I / 0.02);
        c.glow.style.opacity = ap.I > 1e-5 ? 1 : 0;
        c.f.setV(BT.vAusStrom(ap.I, 1e-3));
        c.kl.setFn(x2 => BT.ledArbeitspunkt(9, Rf + (1 - x2) * 600, BT.LEDFARBEN.rot.uf).I);
        c.kl.setPunkt(c.p.a, ap.I);
        c.anzeige(BT.T('Wirksamer Trimmerwiderstand', 'Effective trimmer resistance'), BT.fmt(R, 'Ω'));
        c.anzeige(BT.T('Gesamtwiderstand', 'Total resistance'), BT.fmt(Rf + R, 'Ω'));
        c.anzeige(BT.T('LED-Strom', 'LED current'), BT.fmt(ap.I, 'A'), ap.I > 0.03);
        c.anzeige(BT.T('Helligkeit', 'Brightness'), Math.round(100 * BT.clamp(ap.I / 0.02, 0, 9.99)) + ' %');
      },
      update(c, dt) { c.f.step(dt); },
    }],
  });
})();
