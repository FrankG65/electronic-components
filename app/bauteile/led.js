/* Bauteil: LED (Leuchtdiode) */
(() => {
  const FARBEN = {
    ir: { name: 'Infrarot (940 nm)', uf: 1.25, rgb: [190, 60, 90], hex: '#be3c5a', material: 'GaAs' },
    rot: { name: 'Rot (630 nm)', uf: 1.9, rgb: [239, 68, 68], hex: '#ef4444', material: 'AlGaInP' },
    gelb: { name: 'Gelb (590 nm)', uf: 2.0, rgb: [250, 204, 21], hex: '#eab308', material: 'AlGaInP' },
    gruen: { name: 'Grün (525 nm)', uf: 2.9, rgb: [34, 197, 94], hex: '#22c55e', material: 'InGaN' },
    blau: { name: 'Blau (470 nm)', uf: 3.1, rgb: [59, 130, 246], hex: '#3b82f6', material: 'InGaN' },
  };
  const IN = 0.02; // Nennstrom 20 mA

  /** LED-Kennlinie: Shockley so skaliert, dass bei U_F genau 20 mA fließen. */
  function ledStrom(U, uf) { return BT.shockley(U - uf, IN, 2) + IN; }
  function ledI(U, uf) { return U <= 0 ? 0 : Math.max(0, ledStrom(U, uf)); }
  /** Arbeitspunkt Ub = I·R + U_D per Bisektion lösen. */
  BT.ledArbeitspunkt = function (Ub, R, uf) {
    let a = 0, b = Math.max(0, Ub);
    for (let k = 0; k < 60; k++) {
      const m = (a + b) / 2;
      if (ledI(m, uf) * R + m > Ub) b = m; else a = m;
    }
    return { U: a, I: ledI(a, uf) };
  };
  BT.LEDFARBEN = FARBEN;

  BT.register({
    id: 'led',
    name: 'LED (Leuchtdiode)',
    kurz: 'Eine Diode, die beim Stromfluss Licht aussendet – Farbe je nach Halbleitermaterial.',
    symbol(svg) {
      BT.zweipol(svg, 'LED', 15, 60, 145, 60, { halb: 28 });
      BT.text(svg, 50, 88, 'A', 'beschr'); BT.text(svg, 110, 88, 'K', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Eine LED (<i>Light Emitting Diode</i>) ist eine Diode aus einem <b>Verbindungshalbleiter</b> (z.&nbsp;B. Galliumarsenid, Galliumnitrid). Der winzige <b>LED-Chip</b> sitzt in einem <b>Reflektor-Napf</b> auf dem Kathodenanschluss, ein feiner <b>Bonddraht</b> verbindet ihn mit der Anode. Ein <b>Kunststoffgehäuse</b> (Epoxidharz) wirkt als Linse.</p>
        <p>Erkennungsmerkmale bei bedrahteten 5-mm-LEDs: <b>langes Bein = Anode (+)</b>, kurzes Bein und abgeflachte Gehäuseseite = Kathode (−).</p>
        <p><b>Weiße LEDs</b> sind meist blaue LEDs mit einer gelben <b>Leuchtstoffschicht</b> (Phosphor), die einen Teil des blauen Lichts in gelbes umwandelt – zusammen wirkt es weiß.</p>`,
      funktion: `
        <p>In Durchlassrichtung strömen Elektronen aus dem N-Gebiet und Löcher aus dem P-Gebiet in den Übergang und <b>rekombinieren</b>: Ein Elektron „fällt“ in ein Loch. Dabei wird die Energie der <b>Bandlücke</b> frei. Bei Silizium entsteht vor allem Wärme, bei direkten Halbleitern wie GaN oder GaAs wird sie als <b>Lichtteilchen (Photon)</b> abgegeben.</p>
        <p>Die Bandlücke bestimmt die <b>Farbe</b> (Wellenlänge) – und gleichzeitig die <b>Durchlassspannung</b>: Blaues Licht ist energiereicher als rotes, daher braucht eine blaue LED ≈ 3 V, eine rote nur ≈ 1,8–2 V.</p>
        <p>Die Helligkeit ist nahezu proportional zum <b>Strom</b>. Da der Strom oberhalb von U<sub>F</sub> extrem steil ansteigt, muss er immer begrenzt werden – mit einem <b>Vorwiderstand</b> oder einer Konstantstromquelle.</p>`,
      formeln: `
        <span class="formel">R<sub>V</sub> = (U<sub>B</sub> − U<sub>F</sub>) / I<sub>F</sub> &nbsp;&nbsp; (Vorwiderstand)</span>
        <span class="formel">E = h · f = h · c / λ &nbsp;&nbsp; → &nbsp;&nbsp; U<sub>F</sub> ≈ 1240 V·nm / λ</span>
        <span class="formel">P<sub>R</sub> = (U<sub>B</sub> − U<sub>F</sub>) · I<sub>F</sub> &nbsp;&nbsp; (Verlustleistung im Vorwiderstand)</span>
        <p>Beispiel: rote LED (U<sub>F</sub> = 2 V, I<sub>F</sub> = 20 mA) an 5 V: R<sub>V</sub> = 3 V / 0,02 A = 150 Ω.</p>
        <table>
          <tr><th>Farbe</th><th>Wellenlänge</th><th>U<sub>F</sub> typisch</th><th>Material</th></tr>
          <tr><td>Infrarot</td><td>850 … 940 nm</td><td>1,2 … 1,5 V</td><td>GaAs</td></tr>
          <tr><td>Rot</td><td>620 … 640 nm</td><td>1,8 … 2,1 V</td><td>AlGaInP</td></tr>
          <tr><td>Gelb</td><td>585 … 595 nm</td><td>2,0 … 2,2 V</td><td>AlGaInP</td></tr>
          <tr><td>Grün (hell)</td><td>520 … 530 nm</td><td>2,8 … 3,2 V</td><td>InGaN</td></tr>
          <tr><td>Blau / Weiß</td><td>450 … 470 nm</td><td>2,9 … 3,4 V</td><td>InGaN</td></tr>
        </table>
        <p>Typische Grenzwerte einer 5-mm-LED: I<sub>F</sub> = 20 mA Dauerstrom, Sperrspannung nur ≈ 5 V!</p>`,
      anwendungen: `
        <ul>
          <li><b>Anzeige- und Kontrollleuchten</b>, Sieben-Segment-Anzeigen</li>
          <li><b>Beleuchtung</b>: LED-Lampen, Autoscheinwerfer, Taschenlampen</li>
          <li><b>Bildschirme</b>: Hintergrundbeleuchtung, LED-Wände, Mikro-LED</li>
          <li><b>Infrarot-Fernbedienung</b>, Lichtschranken, Optokoppler</li>
          <li><b>Datenübertragung</b> über Lichtwellenleiter</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Widerstand:</b> Der Vorwiderstand ist Pflicht. Der Arbeitspunkt liegt im Schnittpunkt von LED-Kennlinie und Widerstandsgerade (siehe Diagramm in der Animation).</li>
          <li><b>Mit Transistor/MOSFET:</b> Ein Mikrocontroller-Pin liefert oft nur wenige mA – ein Transistor schaltet größere LED-Ströme (siehe „Bipolartransistor“).</li>
          <li><b>Mit Kondensator:</b> RC-Glied + Transistor ergeben einen Blinker; ein Kondensator lässt eine LED nach dem Abschalten nachglühen.</li>
          <li><b>Mit Fototransistor:</b> LED + Fototransistor im gemeinsamen Gehäuse = Optokoppler zur galvanischen Trennung.</li>
          <li><b>Mehrere LEDs:</b> In Reihe addieren sich die Durchlassspannungen; parallel nie ohne eigene Vorwiderstände, da sich der Strom ungleich verteilt.</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'LED mit Vorwiderstand: Strom, Farbe und Licht',
        beschreibung: 'Wähle Farbe, Batteriespannung und Vorwiderstand. Unten siehst du den PN-Übergang: Jede Rekombination sendet ein Photon aus. Im Diagramm liegt der Arbeitspunkt dort, wo sich LED-Kennlinie und Widerstandsgerade schneiden.',
        viewBox: '0 0 800 480',
        regler: [
          { id: 'farbe', label: 'LED-Farbe', typ: 'auswahl', wert: 'rot', optionen: Object.entries(FARBEN).map(([k, v]) => [k, v.name]) },
          { id: 'Ub', label: 'Batteriespannung U_B', min: 0, max: 12, schritt: 0.1, wert: 5, einheit: 'V' },
          { id: 'R', label: 'Vorwiderstand R_V', min: 22, max: 1000, schritt: 1, wert: 150, einheit: 'Ω' },
        ],
        setup(c) {
          const s = c.svg;
          BT.zweipol(s, 'bat', 70, 60, 70, 250, { hilfeText: () => BT.T(`Liefert U_B = ${BT.fmt(c.p.Ub, 'V')}. Davon „verbraucht“ die LED nur ihre Durchlassspannung, der Rest fällt am Vorwiderstand ab.`, `Supplies U_B = ${BT.fmt(c.p.Ub, 'V')}. The LED only “uses” its forward voltage; the rest drops across the series resistor.`) });
          c.ubText = BT.text(s, 35, 160, '', 'beschr');
          BT.draht(s, [[70, 60], [70, 40], [150, 40]]);
          BT.zweipol(s, 'R', 150, 40, 300, 40, { halb: 36, hilfe: ['Vorwiderstand R_V', ''], hilfeText: () => BT.T(`R_V = ${BT.fmt(c.p.R, 'Ω')}. Ohne ihn würde der Strom durch die LED unbegrenzt steigen und sie zerstören. Für 20 mA: R_V = (U_B − U_F) / 20 mA.`, `R_V = ${BT.fmt(c.p.R, 'Ω')}. Without it the current through the LED would rise without limit and destroy it. For 20 mA: R_V = (U_B − U_F) / 20 mA.`) }); BT.text(s, 225, 28, 'R_V', 'beschr');
          BT.draht(s, [[300, 40], [420, 40], [420, 80]]);
          c.glow = BT.el(s, 'circle', { cx: 420, cy: 150, r: 36, class: 'deko' });
          c.ledG = BT.zweipol(s, 'LED', 420, 80, 420, 220, { halb: 26, hilfeText: () => BT.T(`${BT.LEDFARBEN[c.p.farbe].name}, Material ${BT.LEDFARBEN[c.p.farbe].material}. Strom gerade ${BT.fmt(c.ap.I, 'A')} bei ${BT.fmt(c.ap.U, 'V')}. Die Helligkeit wächst mit dem Strom; Nennstrom 20 mA.`, `${BT.tr(BT.LEDFARBEN[c.p.farbe].name)}, material ${BT.LEDFARBEN[c.p.farbe].material}. Current right now ${BT.fmt(c.ap.I, 'A')} at ${BT.fmt(c.ap.U, 'V')}. Brightness increases with current; rated current 20 mA.`) });
          BT.text(s, 470, 154, 'LED', 'beschr', 'start');
          BT.draht(s, [[420, 220], [420, 250], [70, 250]]);
          c.f = new BT.Fluss(s, 'M70,250 L420,250 L420,220 L420,80 L420,40 L300,40 L150,40 L70,40 L70,60', 30);
          c.urText = BT.text(s, 225, 70, '', 'klein-beschr');
          c.udText = BT.text(s, 470, 175, '', 'klein-beschr', 'start');
          c.pn = new BT.PN(s, { x: 70, y: 330, b: 470, h: 100, photonen: true, n: 26 });
          c.kl = new BT.Kennlinie(s, { x: 600, y: 60, b: 180, h: 200, xmin: -0.4, xmax: 4.2, ymin: -0.003, ymax: 0.05, xname: 'U in V', yname: 'I in A', titel: 'Arbeitspunkt', fn: u => 0 });
          c.gerade = BT.el(c.kl.g, 'line', { class: 'kurve kurve2' });
          c.kl.g.appendChild(c.kl.punkt);
          BT.text(s, 690, 295, 'LED-Kennlinie', 'legende kurve1');
          BT.text(s, 690, 312, 'Widerstandsgerade', 'legende kurve2');
        },
        aenderung(c) {
          const F = FARBEN[c.p.farbe], { Ub, R } = c.p;
          const ap = BT.ledArbeitspunkt(Ub, R, F.uf);
          c.ap = ap;
          c.pn.farbe = F.hex;
          c.ledG.sym.querySelector('path').style.fill = F.hex;
          BT.leuchte(c.glow, F.rgb, ap.I / IN);
          c.glow.style.opacity = ap.I > 1e-4 ? 1 : 0;
          BT.setText(c.ubText, BT.fmt(Ub, 'V'));
          BT.setText(c.urText, 'U_R = ' + BT.fmt(ap.I * R, 'V'));
          BT.setText(c.udText, 'U_LED = ' + BT.fmt(ap.U, 'V'));
          c.kl.setFn(u => ledI(u, F.uf));
          c.kl.setPunkt(ap.U, ap.I);
          const xp = v => c.kl.xp(v), yp = v => c.kl.yp(v);
          // Widerstandsgerade von (0, U_B/R) bis (U_B, 0) – nur der Teil innerhalb des Rahmens,
          // sonst läge sie bei kleinem R als waagerechter Strich auf der Oberkante.
          let u1 = 0, i1 = Ub / R;
          if (i1 > c.kl.ymax) { i1 = c.kl.ymax; u1 = Ub - c.kl.ymax * R; }
          const u2 = Math.min(c.kl.xmax, Ub), i2 = (Ub - u2) / R;
          c.gerade.setAttribute('x1', xp(u1)); c.gerade.setAttribute('y1', yp(i1));
          c.gerade.setAttribute('x2', xp(u2)); c.gerade.setAttribute('y2', yp(i2));
          c.pn.setZustand(ap.U - F.uf + 0.7, ap.I);
          c.f.setV(BT.vAusStrom(ap.I, 1e-3));
          const Rideal = (Ub - F.uf) / IN;
          c.anzeige('LED-Strom I', BT.fmt(ap.I, 'A'), ap.I > 0.03);
          c.anzeige('Helligkeit', Math.round(100 * BT.clamp(ap.I / IN, 0, 9.99)) + BT.T(' % von 20 mA', ' % of 20 mA'));
          c.anzeige('Spannung an LED', BT.fmt(ap.U, 'V'));
          c.anzeige('Leistung im R_V', BT.fmt(ap.I * ap.I * R, 'W'));
          c.anzeige('R_V für 20 mA', Rideal > 0 ? BT.fmt(Rideal, 'Ω') : 'U_B zu klein');
          c.anzeige('Material', F.material);
          if (ap.I > 0.03) c.anzeige('Warnung', 'Überlast – LED altert/brennt durch!', true);
          else c.anzeige('Warnung', ap.I < 1e-4 ? 'zu wenig Spannung – LED aus' : 'keine');
        },
        update(c, dt) { c.pn.step(dt); c.f.step(dt); },
      },
    ],
  });
})();
