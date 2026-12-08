/* Bauteil: Laserdiode */
(() => {
  const ITH = 0.025, ETA = 1.2;   // Schwellstrom 25 mA, Steilheit W/A
  const leistung = (I, t) => Math.max(0, (I - ITH * (1 + (t - 25) * 0.006)) * ETA);

  BT.register({
    id: 'laserdiode', name: 'Laserdiode',
    kurz: 'Eine LED mit Spiegeln: Oberhalb des Schwellstroms sendet sie gebündeltes, gleichfarbiges Licht aus.',
    suchwoerter: ['laser', 'laserpointer', 'dvd', 'lwl', 'schwellstrom', 'kohärent'],
    symbol(svg) {
      BT.zweipol(svg, 'LED', 15, 60, 145, 60, { halb: 26 });
      // gebündelter Strahl: längerer Pfeil in Richtung der beiden Emissionspfeile
      BT.el(svg, 'line', { x1: 99, y1: 33, x2: 133, y2: 16, class: 'draht' });
      BT.el(svg, 'path', { d: 'M 133 16 l -9 -1 l 3 7 z', class: 'pfeilspitze' });
    },
    abschnitte: {
      aufbau: `
        <p>Der Kern ist eine <b>Doppel-Heterostruktur</b>: Eine dünne aktive Schicht (z.&nbsp;B. GaAs) liegt zwischen zwei Schichten mit größerer Bandlücke. Sie hält Ladungsträger <i>und</i> Licht zusammen – wie ein Lichtleiter von wenigen Mikrometern Dicke.</p>
        <p>An den Stirnflächen ist der Kristall <b>gespalten</b>. Weil Halbleiter und Luft sehr unterschiedlich brechen, wirken diese Flächen als <b>Spiegel</b> und bilden den Resonator. Eine Seite ist teildurchlässig – dort tritt der Strahl aus.</p>
        <p>Im Gehäuse (meist TO-18/TO-38, 5,6 mm) sitzt fast immer eine <b>Monitordiode</b> an der Rückseite, die einen Teil des Lichts misst. Bauformen: Kantenemitter (Standard) und <b>VCSEL</b>, die senkrecht zur Oberfläche abstrahlen.</p>`,
      funktion: `
        <p>Unterhalb des <b>Schwellstroms</b> arbeitet das Bauteil wie eine gewöhnliche LED: Die Rekombination ist spontan, das Licht breitbandig und ungerichtet.</p>
        <p>Oberhalb der Schwelle kippt das Verhalten: Im Resonator sind so viele angeregte Ladungsträger vorhanden, dass ein vorbeifliegendes Photon ein <b>exakt gleiches</b> Photon auslöst – gleiche Wellenlänge, gleiche Richtung, gleiche Phase (<b>stimulierte Emission</b>). Die Lichtleistung steigt ab da steil und fast linear mit dem Strom.</p>
        <p class="merke"><b>Zwei Gefahren.</b> Erstens steigt die Leistung so steil, dass schon wenige Milliampere zu viel die Spiegelflächen zerstören – eine Laserdiode braucht immer eine <b>Stromregelung</b> mit Rückmeldung über die Monitordiode, niemals nur einen Vorwiderstand. Zweitens ist der Strahl gebündelt und schon bei wenigen Milliwatt <b>augengefährlich</b>; außerdem sind viele Typen unsichtbar im Infraroten.</p>
        <p>Der Schwellstrom steigt mit der Temperatur – bei Wärme muss also mehr Strom fließen, was die Regelung berücksichtigen muss.</p>`,
      formeln: `
        <span class="formel">P<sub>opt</sub> ≈ η · (I − I<sub>th</sub>) &nbsp;&nbsp; (oberhalb der Schwelle, η = Steilheit in W/A)</span>
        <span class="formel">I<sub>th</sub>(T) = I<sub>th25</sub> · e<sup>(T − 25 °C)/T₀</sup> &nbsp;&nbsp; (Schwellstrom steigt mit der Temperatur)</span>
        <span class="formel">λ ≈ 1240 V·nm / E<sub>g</sub> &nbsp;&nbsp; (Wellenlänge aus der Bandlücke)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Schwellstrom I<sub>th</sub></td><td>ab hier lasert sie</td><td>10 … 50 mA</td></tr>
          <tr><td>Steilheit</td><td>Lichtleistung je Strom</td><td>0,5 … 1,5 W/A</td></tr>
          <tr><td>Wellenlänge</td><td>650 nm rot, 780 nm CD, 405 nm Blu-ray</td><td>405 … 1550 nm</td></tr>
          <tr><td>U<sub>F</sub></td><td>Durchlassspannung</td><td>2,1 … 3 V (rot)</td></tr>
          <tr><td>Strahlöffnung</td><td>stark elliptisch, daher Linse nötig</td><td>≈ 8° × 22°</td></tr>
        </table>
        <p class="klein">Richtwerte; in der Animation: I_th = 25 mA bei 25 °C, Steilheit 1,2 W/A.</p>`,
      anwendungen: `
        <ul>
          <li><b>Lichtwellenleiter</b>: Rückgrat des Internets</li>
          <li><b>Optische Laufwerke</b>: CD, DVD, Blu-ray</li>
          <li><b>Laserpointer</b>, Nivelliergeräte, Entfernungsmesser</li>
          <li><b>Materialbearbeitung</b>: Schneiden, Schweißen, Gravieren</li>
          <li><b>Sensorik</b>: Lidar im Fahrzeug, 3D-Gesichtserkennung mit VCSEL</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Monitordiode und Regelschaltung:</b> die Pflichtkombination. Die Fotodiode misst die Leistung, die Regelung hält sie konstant.</li>
          <li><b>Mit Fotodiode am anderen Ende:</b> Sender und Empfänger einer Glasfaserstrecke.</li>
          <li><b>Mit Peltier-Element und NTC:</b> hält die Temperatur konstant, damit Wellenlänge und Schwellstrom stabil bleiben.</li>
          <li><b>Mit Kapazitätsdiode oder Gitter:</b> stimmt die Wellenlänge ab (abstimmbare Laser).</li>
          <li><b>Verwandte:</b> LED (spontane Emission, ungerichtet), Fotodiode (Umkehrung), VCSEL.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Schwellstrom: ab hier wird aus Leuchten ein Laser',
      beschreibung: 'Erhöhe den Strom. Unterhalb der Schwelle glimmt die Diode nur wie eine schwache LED, darüber steigt die Lichtleistung steil an und der Strahl bündelt sich. Mehr Wärme verschiebt die Schwelle nach oben.',
      viewBox: '0 0 800 430',
      regler: [
        { id: 'I', label: 'Diodenstrom', min: 0, max: 80, schritt: 0.5, wert: 40, format: v => BT.fmt(v / 1000, 'A') },
        { id: 'T', label: 'Temperatur', min: 0, max: 80, schritt: 1, wert: 25, format: v => v + ' °C' },
      ],
      setup(c) {
        const s = c.svg;
        // Chip mit Resonator
        BT.el(s, 'rect', { x: 80, y: 150, width: 220, height: 110, rx: 4, class: 'metall' });
        BT.el(s, 'rect', { x: 80, y: 190, width: 220, height: 30, class: 'n-zone' });
        c.aktiv = BT.el(s, 'rect', { x: 80, y: 198, width: 220, height: 14, style: 'fill:#ef4444;opacity:.5' });
        // Spiegel mit Rand, damit sie sich hell wie dunkel vom Chipkörper abheben
        BT.el(s, 'rect', { x: 76, y: 150, width: 8, height: 110, style: 'fill:#64748b;stroke:var(--text);stroke-width:2' });
        BT.el(s, 'rect', { x: 296, y: 150, width: 8, height: 110, style: 'fill:#e2e8f0;stroke:var(--text);stroke-width:2;stroke-dasharray:6 4' });
        BT.text(s, 80, 142, BT.T('Spiegel', 'mirror'), 'klein-beschr');
        BT.text(s, 300, 142, BT.T('teildurchlässig', 'partly transparent'), 'klein-beschr');
        BT.text(s, 190, 282, BT.T('aktive Schicht (wenige µm)', 'active layer (a few µm)'), 'klein-beschr');
        BT.hilfe(BT.treffer(s, 70, 145, 240, 120), BT.T('Laserchip mit Resonator', 'Laser chip with resonator'),
          () => BT.T(`Die aktive Schicht liegt zwischen zwei gespaltenen Kristallflächen, die als Spiegel wirken. Gerade ${c.p.I.toFixed(1).replace('.', ',')} mA – ${c.p.I / 1000 > c.ith ? 'oberhalb' : 'unterhalb'} der Schwelle von ${(c.ith * 1000).toFixed(1).replace('.', ',')} mA.`,
            `The active layer sits between two cleaved crystal faces acting as mirrors. Currently ${c.p.I.toFixed(1)} mA – ${c.p.I / 1000 > c.ith ? 'above' : 'below'} the threshold of ${(c.ith * 1000).toFixed(1)} mA.`));
        // Strahl
        c.strahl = BT.el(s, 'g');
        c.spontan = BT.el(s, 'g');
        // Monitordiode
        BT.el(s, 'rect', { x: 40, y: 185, width: 14, height: 40, class: 'symbol' });
        BT.text(s, 47, 250, BT.T('Monitor-', 'monitor'), 'klein-beschr');
        BT.text(s, 47, 264, BT.T('diode', 'diode'), 'klein-beschr');
        BT.hilfe(BT.treffer(s, 34, 180, 26, 50), BT.T('Monitordiode', 'Monitor photodiode'),
          BT.T('Misst einen kleinen Teil des Lichts an der Rückseite. Die Regelung hält damit die Leistung konstant – ohne sie zerstört sich die Laserdiode selbst.',
            'Measures a small part of the light at the back. The control loop uses it to keep the power constant – without it the laser diode destroys itself.'));
        c.kl = new BT.Kennlinie(s, { x: 430, y: 90, b: 320, h: 230, xmin: 0, xmax: 84, ymin: 0, ymax: 76,
          xname: BT.T('Strom in mA', 'current in mA'), yname: BT.T('P in mW', 'P in mW'),
          titel: BT.T('Lichtleistung über Strom', 'Optical power versus current'), fn: () => 0 });
        c.zustand = BT.text(s, 190, 350, '', 'beschr');
      },
      aenderung(c) {
        const T = c.p.T, I = c.p.I / 1000;
        c.ith = ITH * (1 + (T - 25) * 0.006);
        const P = leistung(I, T);
        c.P = P;
        c.kl.setFn(i => leistung(i / 1000, T) * 1000);
        c.kl.setPunkt(c.p.I, P * 1000);
        const lasert = I > c.ith;
        c.aktiv.style.opacity = (0.3 + 0.7 * BT.clamp(I / 0.08, 0, 1)).toFixed(2);
        // Strahl zeichnen
        c.strahl.innerHTML = ''; c.spontan.innerHTML = '';
        if (lasert) {
          const staerke = BT.clamp(P / 0.06, 0.1, 1);
          BT.el(c.strahl, 'rect', { x: 304, y: 198 - 3 * staerke, width: 90, height: 14 + 6 * staerke, rx: 6,
            style: `fill:#ef4444;opacity:${(0.35 + 0.5 * staerke).toFixed(2)};filter:drop-shadow(0 0 ${(6 + 14 * staerke).toFixed(0)}px #ef4444)` });
          BT.text(c.strahl, 350, 180, BT.T('gebündelt', 'collimated'), 'klein-beschr');
        } else {
          for (let i = 0; i < 9; i++) {
            const w = (-70 + i * 17) * Math.PI / 180;
            BT.el(c.spontan, 'line', { x1: 306, y1: 205, x2: 306 + Math.cos(w) * 70, y2: 205 + Math.sin(w) * 70,
              style: 'stroke:#f87171;stroke-width:2;opacity:.5' });
          }
          // unter den Strahlenfächer, sonst überdeckt der Text „teildurchlässig“
          BT.text(c.spontan, 360, 302, BT.T('ungerichtet (wie LED)', 'undirected (like an LED)'), 'klein-beschr');
        }
        BT.setText(c.zustand, lasert ? BT.T('Laserbetrieb – stimulierte Emission', 'lasing – stimulated emission')
          : BT.T('unterhalb der Schwelle – spontane Emission', 'below threshold – spontaneous emission'));
        c.anzeige(BT.T('Strom', 'Current'), BT.fmt(I, 'A'));
        c.anzeige(BT.T('Schwellstrom bei dieser Temperatur', 'Threshold current at this temperature'), BT.fmt(c.ith, 'A'));
        c.anzeige(BT.T('Lichtleistung', 'Optical power'), BT.fmt(P, 'W'), P > 0.05);
        c.anzeige(BT.T('Betriebsart', 'Mode'), lasert ? BT.T('Laser', 'laser') : BT.T('LED-Betrieb', 'LED mode'), lasert);
        c.anzeige(BT.T('Steilheit', 'Slope efficiency'), '1,2 W/A');
        if (P > 0.05) c.anzeige(BT.T('Warnung', 'Warning'), BT.T('Augengefahr – nie hineinsehen', 'eye hazard – never look into the beam'), true);
        else c.anzeige(BT.T('Warnung', 'Warning'), BT.T('keine', 'none'));
      },
      update() {},
    }],
  });
})();
