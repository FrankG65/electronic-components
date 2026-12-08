/* Bauteil: IGBT */
(() => {
  const UTH = 5.5, K = 3.0, UCE0 = 0.9;   // Schwellspannung, Steilheit, Restspannung
  BT.register({
    id: 'igbt', name: 'IGBT',
    kurz: 'Der Leistungsschalter für hohe Spannungen: MOSFET-Ansteuerung mit der Durchlassfähigkeit eines Bipolartransistors.',
    suchwoerter: ['igbt', 'umrichter', 'wechselrichter', 'induktionsherd', 'leistungselektronik', 'motorsteuerung'],
    symbol(svg) {
      BT.draht(svg, [[25, 50], [58, 50]]);
      BT.el(svg, 'line', { x1: 58, y1: 26, x2: 58, y2: 74, class: 'draht dick' });
      BT.el(svg, 'line', { x1: 68, y1: 26, x2: 68, y2: 74, class: 'draht dick' });
      BT.draht(svg, [[68, 36], [110, 36], [110, 8]]);
      BT.draht(svg, [[68, 64], [110, 64], [110, 92]]);
      BT.el(svg, 'path', { d: 'M 92 64 l -12 -6 l 0 12 z', class: 'pfeilspitze' });
      BT.text(svg, 20, 42, 'G', 'beschr'); BT.text(svg, 128, 20, 'C', 'beschr'); BT.text(svg, 128, 90, 'E', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Ein IGBT (<i>insulated gate bipolar transistor</i>) ist ein Mischwesen: Er wird am Eingang wie ein <b>MOSFET</b> über ein isoliertes Gate gesteuert, leitet aber im Lastkreis wie ein <b>Bipolartransistor</b>. Dazu bekommt ein N-Kanal-MOSFET eine zusätzliche P-dotierte Schicht am Kollektor, die Löcher in die Driftzone einspeist.</p>
        <p>Die Anschlüsse heißen deshalb <b>Gate, Kollektor und Emitter</b>. Fast immer sitzt im selben Gehäuse eine <b>Freilaufdiode</b>, weil IGBTs meist induktive Lasten schalten. Bauformen: TO-247 für einzelne Bauteile, große Module mit mehreren hundert Ampere für Umrichter.</p>`,
      funktion: `
        <p>Die zusätzliche P-Schicht schwemmt Löcher in die ansonsten hochohmige Driftzone. Diese <b>Ladungsträgerüberschwemmung</b> senkt den Widerstand drastisch – ein IGBT für 1200 V hat im leitenden Zustand nur etwa 1,5–2,5 V Spannungsabfall, während ein MOSFET gleicher Spannungsklasse ein Vielfaches davon hätte.</p>
        <p>Daraus ergibt sich die Arbeitsteilung in der Leistungselektronik:</p>
        <ul>
          <li><b>MOSFET</b>: bis etwa 200 V und bei hohen Schaltfrequenzen – sein Widerstand ist dort klein und er schaltet sehr schnell.</li>
          <li><b>IGBT</b>: ab etwa 300 V aufwärts, bis zu einigen Kilovolt und tausenden Ampere.</li>
        </ul>
        <p class="merke">Der Preis ist der <b>Tailstrom</b>: Beim Abschalten müssen die eingeschwemmten Löcher erst rekombinieren, der Strom klingt mit einem Schwanz aus. Das kostet Energie bei jedem Schaltvorgang und begrenzt die Frequenz auf typisch 2–20 kHz. Außerdem bleibt immer eine <b>Restspannung</b> von etwa 0,7–1 V, auch bei kleinem Strom – anders als beim MOSFET, der sich wie ein Widerstand verhält.</p>`,
      formeln: `
        <span class="formel">U<sub>CE,sat</sub> ≈ U<sub>CE0</sub> + r · I<sub>C</sub> &nbsp;&nbsp; (Restspannung plus Bahnwiderstand)</span>
        <span class="formel">P<sub>Durchlass</sub> = U<sub>CE,sat</sub> · I<sub>C</sub> &nbsp;&nbsp; (steigt nur linear, nicht quadratisch wie beim MOSFET)</span>
        <span class="formel">P<sub>Schalt</sub> = (E<sub>on</sub> + E<sub>off</sub>) · f &nbsp;&nbsp; (Schaltverluste wachsen mit der Frequenz)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>U<sub>CES</sub></td><td>Spannungsfestigkeit</td><td>600 V … 6,5 kV</td></tr>
          <tr><td>I<sub>C</sub></td><td>Dauerstrom</td><td>10 A … 3600 A (Module)</td></tr>
          <tr><td>U<sub>GE(th)</sub></td><td>Schwellspannung am Gate</td><td>4 … 6,5 V</td></tr>
          <tr><td>Ansteuerung</td><td>Gate-Spannung</td><td>+15 V ein, −5 … 0 V aus</td></tr>
          <tr><td>Schaltfrequenz</td><td>begrenzt durch den Tailstrom</td><td>2 … 20 kHz</td></tr>
        </table>
        <p class="klein">Richtwerte; in der Animation: Schwelle 5,5 V, Restspannung 0,9 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Frequenzumrichter</b> für Drehstrommotoren in der Industrie</li>
          <li><b>Antriebe</b> in Elektroautos, Zügen und Straßenbahnen</li>
          <li><b>Solar-Wechselrichter</b> und Windkraftanlagen</li>
          <li><b>Induktionsherd</b> und Mikrowelle</li>
          <li><b>Schweißgeräte</b> und unterbrechungsfreie Stromversorgungen</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Freilaufdiode:</b> zwingend bei induktiven Lasten; beim IGBT meist schon im Gehäuse.</li>
          <li><b>Mit Gate-Treiber und Optokoppler:</b> Der Treiber liefert kräftige Impulse zum Umladen der Gate-Kapazität, der Optokoppler trennt die Steuerung von der Hochspannung galvanisch.</li>
          <li><b>Mit Gate-Widerstand:</b> bremst das Schalten gezielt aus – langsamer heißt weniger Störungen, aber mehr Verluste.</li>
          <li><b>Mit MOSFET:</b> Konkurrent im Bereich darunter; moderne Siliziumkarbid-MOSFETs dringen inzwischen in IGBT-Gebiete vor.</li>
          <li><b>Mit Kondensator (Zwischenkreis):</b> puffert die Gleichspannung, aus der die IGBT-Brücke den Wechselstrom formt.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Schalten mit Spannung, leiten wie ein Bipolartransistor',
      beschreibung: 'Vergleiche IGBT und MOSFET bei derselben Last. Bei kleinem Strom ist der MOSFET besser, bei großem Strom gewinnt der IGBT – seine Restspannung bleibt fast gleich, während der MOSFET quadratisch zulegt.',
      viewBox: '0 0 800 430',
      regler: [
        { id: 'Uge', label: 'Gate-Spannung U_GE', min: 0, max: 15, schritt: 0.1, wert: 15, einheit: 'V' },
        { id: 'I', label: 'Laststrom', min: 1, max: 60, schritt: 1, wert: 25, einheit: 'A' },
        { id: 'f', label: 'Schaltfrequenz', min: 1000, max: 20000, schritt: 500, wert: 8000, einheit: 'Hz' },
      ],
      setup(c) {
        const s = c.svg;
        BT.zweipol(s, 'bat', 70, 150, 70, 310, { hilfeText: BT.T('Zwischenkreis 600 V.', 'DC link, 600 V.') });
        BT.text(s, 100, 240, '600 V', 'beschr', 'start');
        BT.draht(s, [[70, 150], [70, 90], [316, 90]]);
        // Motor als Last
        BT.el(s, 'circle', { cx: 350, cy: 90, r: 34, class: 'symbol' });
        BT.text(s, 350, 98, 'M', 'gross-beschr');
        BT.hilfe(BT.treffer(s, 314, 54, 72, 72), BT.T('Motorwicklung', 'Motor winding'),
          () => BT.T(`Induktive Last mit ${BT.fmt(c.p.I, 'A')}. Beim Abschalten braucht sie die Freilaufdiode.`, `Inductive load carrying ${BT.fmt(c.p.I, 'A')}. At turn-off it needs the flyback diode.`));
        BT.draht(s, [[384, 90], [470, 90], [470, 130]]);
        // IGBT-Symbol groß
        BT.draht(s, [[380, 200], [430, 200]]);
        BT.el(s, 'line', { x1: 430, y1: 160, x2: 430, y2: 240, class: 'draht dick' });
        BT.el(s, 'line', { x1: 444, y1: 160, x2: 444, y2: 240, class: 'draht dick' });
        BT.draht(s, [[444, 176], [470, 176], [470, 130]]);
        BT.draht(s, [[444, 224], [470, 224], [470, 300]]);
        BT.el(s, 'path', { d: 'M 462 224 l -14 -7 l 0 14 z', class: 'pfeilspitze' });
        BT.text(s, 492, 112, 'C', 'beschr', 'start'); BT.text(s, 492, 290, 'E', 'beschr', 'start'); BT.text(s, 370, 194, 'G', 'beschr', 'end');
        BT.hilfe(BT.treffer(s, 420, 150, 70, 100), 'IGBT',
          () => BT.T(`Gate isoliert wie beim MOSFET, Lastkreis leitet wie ein Bipolartransistor. Gerade ${c.leitet ? 'eingeschaltet' : 'gesperrt'}, Restspannung ${BT.fmt(c.uce, 'V')}.`,
            `Gate insulated like a MOSFET, load path conducting like a bipolar transistor. Currently ${c.leitet ? 'on' : 'off'}, residual voltage ${BT.fmt(c.uce, 'V')}.`));
        // Freilaufdiode – parallel zur induktiven Last, Kathode zum Pluspol
        BT.zweipol(s, 'D', 400, 34, 300, 34, { halb: 22, hilfe: [BT.T('Freilaufdiode', 'Flyback diode'), ''],
          hilfeText: BT.T('Sitzt beim IGBT meist im selben Gehäuse. Sie übernimmt den Motorstrom, sobald der IGBT sperrt.',
            'In an IGBT it usually sits in the same package. It takes over the motor current as soon as the IGBT blocks.') });
        BT.draht(s, [[300, 90], [300, 34]]); BT.knoten(s, 300, 90);
        BT.draht(s, [[400, 90], [400, 34]]); BT.knoten(s, 400, 90);
        BT.draht(s, [[470, 300], [470, 350], [70, 350], [70, 310]]);
        // Gate
        BT.draht(s, [[380, 200], [300, 200], [300, 250]]);
        BT.zweipol(s, 'quelle', 300, 250, 300, 310, { halb: 20, hilfe: [BT.T('Gate-Treiber', 'Gate driver'), ''],
          hilfeText: () => BT.T(`Liefert ${BT.fmt(c.p.Uge, 'V')}. Oberhalb von 5,5 V schaltet der IGBT durch; Strom fließt dabei fast keiner, nur die Gate-Kapazität wird umgeladen.`,
            `Supplies ${BT.fmt(c.p.Uge, 'V')}. Above 5.5 V the IGBT turns on; hardly any current flows, only the gate capacitance is charged.`) });
        BT.draht(s, [[300, 310], [300, 350]]);
        c.f = new BT.Fluss(s, 'M70,310 L70,350 L470,350 L470,300 L470,224 L444,210 L444,176 L470,160 L470,90 L384,90 L300,90 L70,90 L70,150', 28);
        c.vergleich = BT.text(s, 690, 382, '', 'klein-beschr');
        c.kl = new BT.Kennlinie(s, { x: 600, y: 90, b: 180, h: 230, xmin: 0, xmax: 60, ymin: 0, ymax: 190,
          xname: BT.T('Strom in A', 'current in A'), yname: BT.T('P in W', 'P in W'),
          titel: BT.T('Durchlassverluste', 'Conduction loss'), fn: () => 0 });
      },
      aenderung(c) {
        const ueber = c.p.Uge - UTH;
        c.leitet = ueber > 0;
        const rMos = 0.05;    // Vergleichs-MOSFET mit 50 mΩ
        const uce = c.leitet ? UCE0 + c.p.I * 0.012 : 600;
        c.uce = c.leitet ? uce : 600;
        const pIgbt = c.leitet ? uce * c.p.I : 0;
        const pMos = c.leitet ? c.p.I * c.p.I * rMos : 0;
        const pSchalt = c.leitet ? 0.0025 * c.p.f : 0;   // Schaltverluste, vereinfacht
        c.kl.setFn(i => UCE0 * 1 + i * 0.012 ? (UCE0 + i * 0.012) * i : 0);
        if (!c.zweite) {
          c.zweite = BT.el(c.kl.g, 'polyline', { class: 'kurve kurve2', fill: 'none' });
          BT.text(c.kl.g, 606, 358, 'IGBT', 'legende kurve1', 'start');
          BT.text(c.kl.g, 672, 358, 'MOSFET 50 mΩ', 'legende kurve2', 'start');
        }
        const p = [];
        for (let i = 0; i <= 60; i++) p.push(c.kl.xp(i).toFixed(1) + ',' + c.kl.yp(i * i * rMos).toFixed(1));
        c.zweite.setAttribute('points', p.join(' '));
        c.kl.setPunkt(c.p.I, pIgbt);
        c.f.setV(c.leitet ? BT.vAusStrom(c.p.I, 1) : 0);
        BT.setText(c.vergleich, BT.T(pIgbt < pMos ? 'Hier gewinnt der IGBT' : 'Hier gewinnt der MOSFET',
          pIgbt < pMos ? 'Here the IGBT wins' : 'Here the MOSFET wins'));
        c.anzeige(BT.T('Zustand', 'State'), c.leitet ? BT.T('eingeschaltet', 'on') : BT.T('gesperrt', 'off'), c.leitet);
        c.anzeige(BT.T('Restspannung U_CE,sat', 'Residual voltage U_CE,sat'), c.leitet ? BT.fmt(uce, 'V') : '600 V');
        c.anzeige(BT.T('Durchlassverluste IGBT', 'Conduction loss, IGBT'), BT.fmt(pIgbt, 'W'));
        c.anzeige(BT.T('Zum Vergleich MOSFET', 'MOSFET for comparison'), BT.fmt(pMos, 'W'));
        c.anzeige(BT.T('Schaltverluste bei dieser Frequenz', 'Switching loss at this frequency'), BT.fmt(pSchalt, 'W'), pSchalt > 30);
        c.anzeige(BT.T('Gesamtverluste', 'Total loss'), BT.fmt(pIgbt + pSchalt, 'W'));
      },
      update(c, dt) { c.f.step(dt); },
    }],
  });
})();
