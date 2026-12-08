/* Bauteil: Potentiometer */
(() => {
  const RPOT = 10000, UE = 10;

  BT.register({
    id: 'potentiometer',
    name: 'Potentiometer',
    kurz: 'Ein einstellbarer Widerstand mit Schleifer – der klassische Drehregler und Spannungsteiler.',
    symbol(svg) {
      BT.zweipol(svg, 'R', 15, 60, 145, 60, { halb: 32 });
      BT.draht(svg, [[80, 18], [80, 46]]);
      BT.el(svg, 'path', { d: 'M 73 40 L 80 52 L 87 40 Z', class: 'pfeilspitze' });
      BT.text(svg, 100, 24, 'S', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Potentiometer („Poti“) besitzt eine <b>Widerstandsbahn</b> (Kohleschicht, Cermet oder Draht) mit zwei festen Endanschlüssen und einen beweglichen <b>Schleifer</b> (dritter Anschluss), der über die Bahn gleitet. Der Schleifer wird über eine <b>Achse</b> gedreht (Drehpoti, meist ≈ 270°) oder über einen Schieber bewegt (Schiebepoti, Fader).</p>
        <table>
          <tr><th>Bauform</th><th>Einsatz</th></tr>
          <tr><td>Drehpotentiometer</td><td>Lautstärkeregler, Bedienknöpfe</td></tr>
          <tr><td>Schiebepotentiometer</td><td>Mischpulte</td></tr>
          <tr><td>Trimmpotentiometer (Trimmer)</td><td>einmaliges Abgleichen auf der Platine (mit Schraubendreher)</td></tr>
          <tr><td>Mehrgang-Poti (Wendelpoti)</td><td>sehr feine Einstellung über 10 Umdrehungen</td></tr>
          <tr><td>Digitalpotentiometer</td><td>IC, per Mikrocontroller einstellbar</td></tr>
        </table>
        <p><b>Kennlinie:</b> linear (Kennzeichnung „B“ oder „lin“) oder logarithmisch („A“ oder „log“) – letzteres für Lautstärkeregler, weil das Ohr Lautstärke logarithmisch wahrnimmt.</p>`,
      funktion: `
        <p>Der Gesamtwiderstand zwischen den Enden ist fest. Der Schleifer teilt die Bahn in zwei Teilwiderstände R₁ (oben) und R₂ (unten), deren Summe immer den Nennwert ergibt.</p>
        <p>Zwei Betriebsarten:</p>
        <ul>
          <li><b>Spannungsteiler</b> (alle drei Anschlüsse): Am Schleifer liegt ein einstellbarer Bruchteil der Eingangsspannung – zwischen 0 V und U<sub>E</sub>.</li>
          <li><b>Veränderlicher Widerstand / Rheostat</b> (nur Schleifer und ein Ende): stellt einen Strom ein.</li>
        </ul>
        <p class="merke">Belastet man den Spannungsteiler mit einem Lastwiderstand, liegt dieser parallel zu R₂ – die Ausgangsspannung sinkt unter den idealen Wert. Faustregel: Lastwiderstand mindestens 10-mal größer als der Poti-Wert.</p>`,
      formeln: `
        <span class="formel">R₁ + R₂ = R<sub>Poti</sub></span>
        <span class="formel">Unbelastet: U<sub>A</sub> = U<sub>E</sub> · R₂ / (R₁ + R₂)</span>
        <span class="formel">Belastet: U<sub>A</sub> = U<sub>E</sub> · (R₂ ∥ R<sub>L</sub>) / (R₁ + R₂ ∥ R<sub>L</sub>) &nbsp;&nbsp; mit R₂ ∥ R<sub>L</sub> = R₂·R<sub>L</sub>/(R₂+R<sub>L</sub>)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th></tr>
          <tr><td>Nennwiderstand</td><td>z.&nbsp;B. 1 kΩ, 10 kΩ, 100 kΩ</td></tr>
          <tr><td>Kennlinie</td><td>linear (B) / logarithmisch (A)</td></tr>
          <tr><td>Belastbarkeit</td><td>meist nur 0,05 … 0,5 W</td></tr>
          <tr><td>Drehwinkel / Lebensdauer</td><td>≈ 270°, 10 000 … 1 000 000 Zyklen</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Lautstärke-, Klang-, Helligkeitsregler</b></li>
          <li><b>Sollwertgeber</b>: analoger Eingang eines Mikrocontrollers (Joystick, Drehknopf)</li>
          <li><b>Abgleich</b> von Messschaltungen (Trimmer)</li>
          <li><b>Positionssensor</b>: Drosselklappe, Servomotor (Winkelrückmeldung)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Last (Widerstand):</b> belasteter Spannungsteiler – siehe Animation, Kurve wird „durchgebogen“.</li>
          <li><b>Mit Transistor:</b> Poti als Basisspannungsteiler stellt den Arbeitspunkt ein; besser: Poti steuert die Basis über einen Vorwiderstand.</li>
          <li><b>Mit Kondensator:</b> Poti + Kondensator = einstellbares RC-Glied (z.&nbsp;B. Blinkfrequenz, Klangfilter).</li>
          <li><b>Mit LED:</b> als Vorwiderstand nie bis 0 Ω drehen – immer einen festen Mindestwiderstand in Reihe schalten.</li>
          <li><b>Mit Mikrocontroller:</b> Schleifer an einen ADC-Eingang (Analog-Digital-Umsetzer) → Drehwinkel als Zahl.</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Spannungsteiler: unbelastet und belastet',
        beschreibung: 'Drehe am Knopf (Schleiferstellung). Die Farbe der Bahn zeigt das Potential: rot = 10 V, blau = 0 V. Schließe eine Last an und vergleiche die Ausgangsspannung mit dem idealen Wert.',
        viewBox: '0 0 800 520',
        regler: [
          { id: 'a', label: 'Schleiferstellung', min: 0, max: 1, schritt: 0.005, wert: 0.6, format: v => Math.round(v * 100) + ' %' },
          { id: 'RL', label: 'Last am Ausgang', typ: 'auswahl', wert: 'keine', optionen: [['keine', 'keine Last'], ['100000', 'R_L = 100 kΩ'], ['10000', 'R_L = 10 kΩ'], ['1000', 'R_L = 1 kΩ']] },
        ],
        setup(c) {
          const s = c.svg;
          BT.zweipol(s, 'bat', 80, 120, 80, 320, { hilfeText: 'Liefert 10 V an die beiden Enden der Widerstandsbahn.' }); BT.text(s, 40, 225, '10 V', 'beschr');
          BT.draht(s, [[80, 120], [80, 80], [180, 80], [180, 200], [200, 200]]);
          BT.draht(s, [[560, 200], [580, 200], [580, 380], [80, 380], [80, 320]]);
          c.bahn = [];
          for (let i = 0; i < 36; i++) c.bahn.push(BT.el(s, 'rect', { x: 200 + i * 10, y: 188, width: 10.5, height: 24 }));
          // Anschlüsse A und E der Bahn melden, damit die Zuleitungen dort sauber enden
          const bahnRahmen = BT.el(s, 'rect', { x: 200, y: 188, width: 360, height: 24, fill: 'none', class: 'draht' });
          BT.anschluss(bahnRahmen, 200, 200); BT.anschluss(bahnRahmen, 560, 200);
          BT.hilfe(BT.treffer(s, 200, 186, 360, 28), 'Widerstandsbahn (10 kΩ)', () => BT.T(`Die Spannung fällt entlang der Bahn gleichmäßig von 10 V (rot, links) auf 0 V (blau, rechts) ab. Der Schleifer teilt sie in R₁ = ${BT.fmt((1 - c.p.a) * RPOT, 'Ω')} und R₂ = ${BT.fmt(c.p.a * RPOT, 'Ω')}.`, `The voltage falls evenly along the track from 10 V (red, left) to 0 V (blue, right). The wiper divides it into R₁ = ${BT.fmt((1 - c.p.a) * RPOT, 'Ω')} and R₂ = ${BT.fmt(c.p.a * RPOT, 'Ω')}.`));
          BT.text(s, 200, 235, 'A (10 V)', 'klein-beschr', 'start'); BT.text(s, 560, 235, 'E (0 V)', 'klein-beschr', 'end');
          BT.text(s, 380, 258, 'Widerstandsbahn 10 kΩ', 'klein-beschr');
          c.lastG = BT.el(s, 'g');
          c.dyn = BT.el(s, 'g');
          // Messgerät (unter der Bahn – rechts daneben liegt bei Last der Lastwiderstand R_L)
          BT.hilfe(BT.el(s, 'rect', { x: 400, y: 280, width: 150, height: 62, rx: 8, class: 'graph-flaeche' }), 'Voltmeter', 'Misst die Ausgangsspannung U_A zwischen Schleifer und Masse.');
          BT.text(s, 475, 300, 'Ausgang U_A', 'klein-beschr');
          c.uaText = BT.text(s, 475, 331, '', 'gross-beschr');
          // Drehknopf
          BT.hilfe(BT.el(s, 'circle', { cx: 110, cy: 450, r: 40, class: 'symbol' }), 'Drehknopf', () => BT.T(`Beim echten Poti dreht man die Achse um etwa 270°. Stellung gerade ${Math.round(c.p.a * 100)} %. Einstellen mit dem Regler „Schleiferstellung“.`, `On a real potentiometer you turn the shaft through about 270°. Position right now ${Math.round(c.p.a * 100)} %. Set it with the “Wiper position” slider.`));
          c.zeiger = BT.el(s, 'line', { x1: 110, y1: 450, x2: 110, y2: 416, class: 'draht dick' });
          BT.text(s, 110, 508, 'Drehknopf', 'klein-beschr');
          c.kl = new BT.Kennlinie(s, { x: 240, y: 405, b: 330, h: 95, xmin: 0, xmax: 1, ymin: 0, ymax: 10, xname: 'Stellung', yname: 'U_A', titel: '', fn: x => 10 * x });
          c.ideal = BT.el(c.kl.g, 'line', { x1: c.kl.xp(0), y1: c.kl.yp(0), x2: c.kl.xp(1), y2: c.kl.yp(10), class: 'kurve kurve2', 'stroke-dasharray': '6 5' });
          BT.text(s, 590, 430, 'ideal (ohne Last)', 'legende kurve2', 'start');
          BT.text(s, 590, 450, 'mit Last', 'legende kurve1', 'start');
          c.f = [];
        },
        aenderung(c) {
          const a = c.p.a, RL = c.p.RL === 'keine' ? Infinity : parseFloat(c.p.RL);
          const teiler = (x) => {
            const R2 = x * RPOT, R1 = RPOT - R2;
            const R2p = isFinite(RL) ? (R2 * RL) / (R2 + RL || 1) : R2;
            return R1 + R2p > 0 ? UE * R2p / (R1 + R2p) : 0;
          };
          const Ua = teiler(a), R2 = a * RPOT, R1 = RPOT - R2;
          c.ua = Ua;
          const IL = isFinite(RL) ? Ua / RL : 0;
          const Ib = R2 > 1e-6 ? Ua / R2 : UE / RPOT; // Strom durch R₂ (S–E)
          const It = R2 > 1e-6 ? Ib + IL : UE / RPOT;  // Gesamtstrom durch R₁
          c.kl.setFn(teiler); c.kl.setPunkt(a, Ua);
          // Potential entlang der Bahn
          c.bahn.forEach((r, i) => {
            const pos = (i + 0.5) / 36; // 0 = A, 1 = E
            const u = pos <= 1 - a ? UE - (UE - Ua) * (pos / Math.max(1 - a, 1e-6)) : Ua * (1 - (pos - (1 - a)) / Math.max(a, 1e-6));
            const t = BT.clamp(u / UE, 0, 1);
            r.setAttribute('fill', `rgb(${Math.round(59 + 180 * t)},${Math.round(130 - 62 * t)},${Math.round(246 - 178 * t)})`);
          });
          const xw = 200 + (1 - a) * 360;
          c.dyn.remove(); c.dyn = BT.el(c.svg, 'g');
          const d = c.dyn;
          const pfeil = BT.hilfe(BT.el(d, 'path', { d: `M ${xw - 8} 170 L ${xw} 186 L ${xw + 8} 170 Z`, class: 'pfeilspitze' }), 'Schleifer', () => BT.T(`Gleitet über die Bahn und greift dort die Spannung ab: U_A = ${BT.fmt(c.ua, 'V')}.`, `Slides along the track and picks up the voltage there: U_A = ${BT.fmt(c.ua, 'V')}.`));
          BT.anschluss(pfeil, xw, 172);   // hier setzt die Schleiferleitung an
          BT.draht(d, [[xw, 172], [xw, 140], [680, 140], [680, 160]]);
          // Beschriftung an fester Stelle über der waagerechten Schleiferleitung:
          // wandert sie mit dem Schleifer, läuft bei kleinen Stellungen eine Leitung hindurch.
          BT.knoten(d, 680, 140); BT.text(d, 620, 132, 'Schleifer S', 'klein-beschr');
          BT.knoten(d, 680, 380);
          if (isFinite(RL)) {
            BT.zweipol(d, 'R', 680, 160, 680, 380, { halb: 40, hilfe: ['Lastwiderstand R_L', ''], hilfeText: () => BT.T(`R_L = ${BT.fmt(RL, 'Ω')}. Liegt parallel zu R₂ und zieht die Ausgangsspannung unter den idealen Wert. Faustregel: R_L mindestens 10× größer als das Poti.`, `R_L = ${BT.fmt(RL, 'Ω')}. It is in parallel with R₂ and pulls the output voltage below the ideal value. Rule of thumb: R_L at least 10× larger than the potentiometer.`) });
            BT.text(d, 700, 330, 'R_L', 'beschr', 'start');
          } else {
            BT.el(d, 'circle', { cx: 680, cy: 160, r: 4, class: 'knoten' });
            BT.el(d, 'circle', { cx: 680, cy: 360, r: 4, class: 'knoten' });
            BT.draht(d, [[680, 360], [680, 380]]);
          }
          BT.draht(d, [[580, 380], [680, 380]]);
          c.f = [
            new BT.Fluss(d, 'M80,320 L80,380 L580,380', 14),
            new BT.Fluss(d, `M580,380 L580,200 L${xw},200`, 10),
            new BT.Fluss(d, `M${xw},200 L200,200 L180,200 L180,80 L80,80 L80,120`, 18),
          ];
          c.f[0].setV(BT.vAusStrom(It, 1e-3)); c.f[1].setV(BT.vAusStrom(Ib, 1e-3)); c.f[2].setV(BT.vAusStrom(It, 1e-3));
          if (isFinite(RL)) { const fl = new BT.Fluss(d, `M580,380 L680,380 L680,140 L${xw},140 L${xw},186`, 14); fl.setV(BT.vAusStrom(IL, 1e-3)); c.f.push(fl); }
          const w = (-135 + (1 - a) * 270) * Math.PI / 180;
          c.zeiger.setAttribute('x2', 110 + 34 * Math.sin(w)); c.zeiger.setAttribute('y2', 450 - 34 * Math.cos(w));
          BT.setText(c.uaText, BT.fmt(Ua, 'V', 3));
          c.anzeige('Ausgang U_A', BT.fmt(Ua, 'V', 3));
          c.anzeige('Ideal (ohne Last)', BT.fmt(UE * a, 'V', 3));
          c.anzeige('R₁ (A–S)', BT.fmt(R1, 'Ω')); c.anzeige('R₂ (S–E)', BT.fmt(R2, 'Ω'));
          c.anzeige('Strom durch R₁', BT.fmt(It, 'A'));
          c.anzeige('Laststrom', BT.fmt(IL, 'A'));
          const fehler = a > 0.001 ? (1 - Ua / (UE * a)) * 100 : 0;
          c.anzeige('Abweichung durch Last', BT.T(fehler.toFixed(1).replace('.', ','), fehler.toFixed(1)) + ' %', fehler > 10);
        },
        update(c, dt) { c.f.forEach(f => f.step(dt)); },
      },
    ],
  });
})();
