/* Bauteil: Triac */
(() => {
  const UNETZ = 325, F = 50;
  BT.register({
    id: 'triac', name: 'Triac',
    kurz: 'Zwei Thyristoren in einem Gehäuse: Er schaltet beide Halbwellen und ist das Herz jedes Dimmers.',
    suchwoerter: ['triac', 'dimmer', 'wechselstromsteller', 'phasenanschnitt', 'bta', 'snubber', 'quadrant'],
    symbol(svg) {
      BT.el(svg, 'line', { x1: 48, y1: 50, x2: 92, y2: 50, class: 'draht dick' });
      BT.el(svg, 'path', { d: 'M 48 26 L 48 74 L 86 50 Z', class: 'symbol' });
      BT.el(svg, 'path', { d: 'M 92 26 L 92 74 L 54 50 Z', class: 'symbol' });
      BT.draht(svg, [[70, 40], [70, 8]]);    // Anschlüsse bis an die Dreieckskanten
      BT.draht(svg, [[70, 60], [70, 92]]);
      BT.draht(svg, [[48, 68], [20, 82]]);
      BT.text(svg, 86, 20, 'MT2', 'beschr', 'start');
      BT.text(svg, 86, 88, 'MT1', 'beschr', 'start');
      BT.text(svg, 14, 78, 'G', 'beschr', 'end');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Triac (von <i>triode for alternating current</i>) ist im Grunde ein <b>antiparalleles Thyristorpaar auf einem Chip</b>: zwei Vierschichtstrukturen, die in entgegengesetzter Richtung leiten und sich ein gemeinsames Gate teilen.</p>
        <p>Weil es kein „oben“ und „unten“ mehr gibt, heißen die Lastanschlüsse nicht Anode und Kathode, sondern <b>MT1</b> und <b>MT2</b> (<i>main terminal</i>). Das <b>Gate</b> bezieht sich dabei immer auf MT1.</p>
        <p>Typische Gehäuse sind TO‑220 und das isolierte TO‑220‑Gehäuse für 4 bis 25 A, wie man es in jedem Dimmer und in Waschmaschinensteuerungen findet.</p>`,
      funktion: `
        <p>Der Triac zündet wie ein Thyristor, nur in <b>beiden Halbwellen</b>. Dadurch nutzt er die ganze Sinuskurve und erreicht bei früher Zündung die volle Leistung – der einzelne Thyristor käme nur auf die Hälfte. Gelöscht wird er wieder von selbst: In jedem Nulldurchgang fällt der Strom unter den Haltestrom.</p>
        <p>Je nach Polarität von MT2 und Gate unterscheidet man <b>vier Zündquadranten</b>. Die Quadranten I und III (Gate hat dieselbe Polarität wie MT2) brauchen den kleinsten Zündstrom; Quadrant IV ist am unempfindlichsten und wird oft ganz gemieden. Sogenannte <b>Snubberless</b>- oder Vierquadrant-Typen sind hier besonders gutmütig.</p>
        <p class="merke">Der größte Stolperstein beim Triac ist das <b>Kommutieren bei induktiver Last</b>: Strom und Spannung sind dort gegeneinander verschoben. Im Nulldurchgang des Stroms liegt bereits wieder Spannung an – ist deren Anstieg zu steil, zündet der Triac ungewollt sofort wieder durch und wird nie mehr gelöscht. Deshalb bekommt er ein <b>RC‑Glied</b> (Snubber) parallel, typisch 100 Ω mit 100 nF.</p>
        <p>Weil der Anschnitt den Strom hart einschaltet, entstehen Oberwellen und Störungen. Eine <b>Entstördrossel</b> gehört deshalb in jeden Dimmer. Elektronische Trafos und LED-Lampen vertragen diesen Anschnitt oft schlecht – daher die Angabe „dimmbar“ auf der Verpackung.</p>`,
      formeln: `
        <span class="formel">U<sub>eff</sub> = û/√2 · √(1 − α/π + sin(2α)/(2π)) &nbsp;&nbsp; (beide Halbwellen angeschnitten)</span>
        <span class="formel">P = U<sub>eff</sub>² / R &nbsp;&nbsp; (ohmsche Last)</span>
        <span class="formel">α = 0° → volle Leistung &nbsp;·&nbsp; α = 90° → halbe Leistung &nbsp;·&nbsp; α = 180° → aus</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>U<sub>DRM</sub></td><td>Sperrspannung</td><td>400 … 800 V (Netz: 600 V aufwärts)</td></tr>
          <tr><td>I<sub>T(RMS)</sub></td><td>Dauerstrom</td><td>4 … 40 A</td></tr>
          <tr><td>I<sub>GT</sub></td><td>Zündstrom</td><td>5 … 50 mA</td></tr>
          <tr><td>I<sub>H</sub></td><td>Haltestrom</td><td>10 … 60 mA</td></tr>
          <tr><td>(du/dt)<sub>c</sub></td><td>zulässige Spannungssteilheit beim Kommutieren</td><td>5 … 50 V/µs</td></tr>
          <tr><td>Beispiel</td><td>BTA16-600B</td><td>600 V, 16 A, isoliertes Gehäuse</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: 230 V~, 50 Hz, Durchlassspannung 1,5 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Dimmer</b> für Glühlampen und dimmbare LED-Leuchtmittel</li>
          <li><b>Drehzahlsteuerung</b> von Bohrmaschinen, Lüftern und Staubsaugern</li>
          <li><b>Heizungsregelung</b> in Lötstationen, Backöfen und Heizlüftern</li>
          <li><b>Schalten statt Relais</b> in Waschmaschinen und Kaffeemaschinen – lautlos und ohne Kontaktabbrand</li>
          <li><b>Solid-State-Relais</b>: Optokoppler und Triac in einem Gehäuse</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#diac">Diac</a>:</b> die klassische Dimmerschaltung – RC‑Glied, Diac, Triac, mehr braucht es nicht.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a> und <a href="#widerstand">Widerstand</a>:</b> als Snubber gegen ungewolltes Zünden bei induktiver Last.</li>
          <li><b>Mit <a href="#drossel">Drossel</a>:</b> Entstördrossel gegen die steilen Stromflanken.</li>
          <li><b>Mit Optokoppler (Optotriac):</b> trennt die Steuerung sicher vom Netz; viele Typen zünden nur im Nulldurchgang und erzeugen dadurch kaum Störungen.</li>
          <li><b>Mit <a href="#thyristor">Thyristor</a>:</b> derselbe Mechanismus, aber nur eine Richtung; bei sehr großen Strömen nimmt man weiterhin zwei Thyristoren statt eines Triacs.</li>
          <li><b>Mit <a href="#varistor">Varistor</a>:</b> fängt Netzspitzen ab, die den Triac sonst durchschlagen könnten.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Beide Halbwellen anschneiden – der Dimmer',
      beschreibung: 'Der Triac zündet in jeder Halbwelle neu. Vergleiche die Lampenhelligkeit mit dem einzelnen Thyristor: Bei gleichem Winkel kommt hier doppelt so viel Leistung an. Schalte auf induktive Last und sieh, warum ein Snubber nötig ist. <i>Zeitlupe 25×.</i>',
      viewBox: '0 0 800 470',
      regler: [
        { id: 'alpha', label: 'Zündwinkel α', min: 0, max: 175, schritt: 1, wert: 45, einheit: '°' },
        { id: 'R', label: 'Lastwiderstand', min: 50, max: 1000, schritt: 10, wert: 230, einheit: 'Ω' },
        { id: 'last', label: 'Art der Last', typ: 'auswahl', wert: 'ohm',
          optionen: [['ohm', 'ohmsch (Lampe)'], ['ind', 'induktiv (Motor)'], ['ind-snubber', 'induktiv mit Snubber']] },
      ],
      setup(c) {
        const s = c.svg; c.u = 0; c.i = 0; c.leitet = 0;
        BT.zweipol(s, 'quelle', 70, 150, 70, 310, { wechsel: true, hilfe: [BT.T('Netz 230 V~', 'Mains, 230 V AC'), ''],
          hilfeText: () => BT.T(`Sinus mit 50 Hz, Scheitelwert 325 V. Gerade ${BT.fmt(c.unetz, 'V')}.`,
            `50 Hz sine wave, peak 325 V. Currently ${BT.fmt(c.unetz, 'V')}.`) });
        BT.text(s, 100, 238, '230 V~', 'beschr', 'start');
        BT.draht(s, [[70, 150], [70, 90], [250, 90]]);
        const lampe = BT.zweipol(s, 'lampe', 250, 90, 390, 90, { halb: 30, hilfe: [BT.T('Last', 'Load'), ''],
          hilfeText: () => BT.T(`${BT.fmt(c.p.R, 'Ω')}, gerade ${BT.fmt(c.ueff, 'V')} effektiv und ${BT.fmt(c.leistung, 'W')}.`,
            `${BT.fmt(c.p.R, 'Ω')}, currently ${BT.fmt(c.ueff, 'V')} RMS and ${BT.fmt(c.leistung, 'W')}.`) });
        c.lampe = lampe.sym.querySelector('circle');
        c.lastText = BT.text(s, 320, 140, '', 'klein-beschr');
        // Triac groß: zwei gegensinnige, einander überlappende Dreiecke an einer gemeinsamen Linie
        const tri = BT.triacSym(s, 520, 212, 34, { titel: 'Triac',
          hilfeText: () => BT.T(`Zündet in jeder Halbwelle bei ${c.p.alpha}°. Gerade ${c.leitet ? (c.leitet > 0 ? 'leitend (positive Halbwelle)' : 'leitend (negative Halbwelle)') : 'gesperrt'}.`,
            `Fires at ${c.p.alpha}° in every half-wave. Currently ${c.leitet ? (c.leitet > 0 ? 'conducting (positive half-wave)' : 'conducting (negative half-wave)') : 'blocking'}.`) });
        c.oben = tri.oben; c.unten = tri.unten;
        BT.draht(s, [[390, 90], [520, 90], [520, 195]]);   // Leitung bis an die Dreieckskanten
        BT.draht(s, [[520, 229], [520, 300]]);
        BT.text(s, 576, 182, 'MT2', 'beschr', 'start'); BT.text(s, 576, 250, 'MT1', 'beschr', 'start');
        c.gate = BT.el(s, 'circle', { cx: 394, cy: 282, r: 13, class: 'symbol' });
        BT.draht(s, [tri.gate, [405, 275]]);   // Leitung endet am Kreis der Zündsteuerung
        BT.text(s, 394, 312, 'G', 'beschr');
        BT.hilfe(BT.treffer(s, 368, 256, 56, 68), BT.T('Zündsteuerung', 'Gate control'),
          () => BT.T(`Gibt zweimal je Periode einen Impuls – einmal positiv, einmal negativ. Zündwinkel ${c.p.alpha}°.`,
            `Sends a pulse twice per period – once positive, once negative. Firing angle ${c.p.alpha}°.`));
        // Snubber
        c.snubber = BT.el(s, 'g');
        BT.draht(s, [[520, 300], [520, 350], [70, 350], [70, 310]]);
        c.fluss = new BT.Fluss(s, 'M70,310 L70,350 L520,350 L520,300 L520,229 L520,195 L520,90 L390,90 L250,90 L70,90 L70,150', 26);
        c.zustand = BT.text(s, 250, 330, '', 'beschr');
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 380, b: 680, h: 70, spanne: 1.0, ymin: -340, ymax: 340,
          ymaxText: '+325 V', yminText: '−325 V', titel: BT.T('Netz und Last', 'Mains and load'),
          kurven: [{ klasse: 'kurve2', name: BT.T('Netz', 'mains') }, { klasse: 'kurve1', name: BT.T('an der Last', 'at the load') }] });
      },
      aenderung(c) {
        const a = c.p.alpha * Math.PI / 180;
        c.ueff = UNETZ / Math.SQRT2 * Math.sqrt(Math.max(0, 1 - a / Math.PI + Math.sin(2 * a) / (2 * Math.PI)));
        c.leistung = c.ueff * c.ueff / c.p.R;
        c.induktiv = c.p.last !== 'ohm';
        c.mitSnubber = c.p.last === 'ind-snubber';
        c.durchgezuendet = false;   // bei jeder Änderung neu beurteilen
        BT.setText(c.lastText, c.induktiv ? BT.T('induktiv: Strom eilt nach', 'inductive: current lags')
          : BT.T('ohmsch: Strom folgt der Spannung', 'resistive: current follows the voltage'));
        c.snubber.remove(); c.snubber = BT.el(c.svg, 'g');
        if (c.mitSnubber) {
          BT.zweipol(c.snubber, 'R', 640, 170, 640, 210, { halb: 16, hilfe: [BT.T('Snubber-Widerstand 100 Ω', 'Snubber resistor, 100 Ω'), ''],
            hilfeText: BT.T('Begrenzt zusammen mit dem Kondensator die Spannungssteilheit beim Kommutieren.',
              'Together with the capacitor it limits the rate of voltage rise during commutation.') });
          BT.zweipol(c.snubber, 'C', 640, 210, 640, 256, { halb: 16, hilfe: [BT.T('Snubber-Kondensator 100 nF', 'Snubber capacitor, 100 nF'), ''],
            hilfeText: BT.T('Nimmt die steile Spannungsflanke auf, damit der Triac nicht von selbst wieder zündet.',
              'Absorbs the steep voltage edge so the triac does not fire again by itself.') });
          BT.draht(c.snubber, [[520, 150], [640, 150], [640, 170]]);
          BT.draht(c.snubber, [[640, 256], [640, 300], [520, 300]]);
          BT.text(c.snubber, 690, 216, 'Snubber', 'klein-beschr');
        }
      },
      update(c, dt) {
        const n = 20, schritt = dt / 25 / n;
        for (let k = 0; k < n; k++) {
          const t = c.t / 25 + k * schritt;
          const phase = (2 * Math.PI * F * t) % (2 * Math.PI);
          c.unetz = UNETZ * Math.sin(phase);
          const inHalb = phase < Math.PI ? phase : phase - Math.PI;     // Winkel innerhalb der Halbwelle
          const vorzeichen = phase < Math.PI ? 1 : -1;
          // Löschen im Nulldurchgang; bei induktiver Last ohne Snubber zündet der Triac sofort wieder durch
          if (inHalb < 0.02) c.leitet = (c.induktiv && !c.mitSnubber && c.durchgezuendet) ? vorzeichen : 0;
          if (inHalb >= c.p.alpha * Math.PI / 180) c.leitet = vorzeichen;
          if (c.leitet && c.induktiv && !c.mitSnubber && c.p.alpha > 10) c.durchgezuendet = true;
          c.u = c.leitet ? (Math.abs(c.unetz) > 1.5 ? c.unetz - 1.5 * vorzeichen : 0) : 0;
          c.i = c.u / c.p.R;
        }
        c.graph.add(c.t, [c.unetz, c.u]);
        const durch = c.induktiv && !c.mitSnubber && c.durchgezuendet;
        const pVoll = UNETZ * UNETZ / 2 / c.p.R;
        const hell = BT.clamp((durch ? pVoll : c.leistung) / pVoll, 0, 1);
        BT.leuchte(c.lampe, [250, 204, 21], hell);
        c.oben.style.fill = c.leitet > 0 ? '#22c55e' : '';
        c.unten.style.fill = c.leitet < 0 ? '#22c55e' : '';
        c.gate.style.fill = c.leitet ? '' : '#94a3b8';
        c.fluss.setV(c.leitet ? BT.vAusStrom(Math.abs(c.i), 0.5) * (c.leitet > 0 ? 1 : -1) : 0);
        BT.setText(c.zustand, durch ? BT.T('durchgezündet – der Triac löscht nicht mehr!', 'latched on – the triac no longer turns off!')
          : c.leitet ? BT.T('gezündet – Strom fließt', 'fired – current flowing')
            : BT.T('gesperrt – wartet auf den Zündimpuls', 'blocking – waiting for the gate pulse'));
        c.anzeige(BT.T('Netzspannung (Momentanwert)', 'Mains voltage (instantaneous)'), BT.fmt(c.unetz, 'V'));
        c.anzeige(BT.T('Halbwelle', 'Half-wave'), c.unetz >= 0 ? BT.T('positiv', 'positive') : BT.T('negativ', 'negative'));
        c.anzeige(BT.T('Zustand', 'State'), c.leitet ? BT.T('leitend', 'conducting') : BT.T('gesperrt', 'blocking'), !!c.leitet);
        c.anzeige(BT.T('Spannung an der Last', 'Voltage at the load'), BT.fmt(c.u, 'V'));
        c.anzeige(BT.T('Effektivwert U_eff', 'RMS value U_eff'), BT.fmt(durch ? UNETZ / Math.SQRT2 : c.ueff, 'V'));
        c.anzeige(BT.T('Leistung', 'Power'), BT.fmt(durch ? pVoll : c.leistung, 'W'));
        c.anzeige(BT.T('Anteil der vollen Leistung', 'Share of full power'), Math.round(hell * 100) + ' %');
        if (c.induktiv) {
          c.anzeige(BT.T('Kommutieren', 'Commutation'), c.mitSnubber ? BT.T('Snubber bremst die Flanke', 'snubber slows the edge')
            : BT.T('zu steile Flanke – zündet durch', 'edge too steep – it latches on'), !c.mitSnubber);
        }
      },
    }],
  });
})();
