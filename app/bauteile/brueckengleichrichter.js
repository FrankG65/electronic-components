/* Bauteil: Brückengleichrichter */
(() => {
  BT.register({
    id: 'brueckengleichrichter', name: 'Brückengleichrichter',
    kurz: 'Vier Dioden im Quadrat: Sie machen aus Wechselspannung eine Gleichspannung – beide Halbwellen werden genutzt.',
    suchwoerter: ['graetz', 'brücke', 'gleichrichter', 'netzteil', 'b250c1500'],
    symbol(svg) {
      BT.el(svg, 'path', { d: 'M 80 14 L 140 50 L 80 86 L 20 50 Z', class: 'symbol', style: 'fill:none' });
      BT.el(svg, 'path', { d: 'M 64 42 L 88 50 L 64 58 Z', class: 'pfeilspitze' });
      BT.el(svg, 'line', { x1: 90, y1: 40, x2: 90, y2: 60, class: 'draht dick' });
      BT.text(svg, 148, 56, '+', 'beschr'); BT.text(svg, 12, 56, '−', 'beschr');
      BT.text(svg, 80, 10, '~', 'beschr'); BT.text(svg, 80, 100, '~', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Brückengleichrichter (nach Leo Graetz auch <b>Graetz-Brücke</b>) besteht aus <b>vier Dioden</b>, die im Quadrat verschaltet sind. Zwei gegenüberliegende Ecken sind die Wechselspannungseingänge (~), die beiden anderen liefern Plus und Minus.</p>
        <p>Es gibt ihn als vier einzelne Dioden oder als fertigen Block mit vier Anschlüssen – im runden, flachen oder im quadratischen Gehäuse mit Loch für die Schraube am Kühlkörper. Typbezeichnungen wie <b>B250C1500</b> nennen Sperrspannung (250 V~) und Strom (1500 mA).</p>`,
      funktion: `
        <p>In jeder Halbwelle leiten genau <b>zwei gegenüberliegende Dioden</b>, die beiden anderen sperren. Dadurch fließt der Strom durch die Last immer in dieselbe Richtung – auch wenn die Eingangsspannung ihre Polarität wechselt. Aus einer Sinusschwingung werden so lauter positive Buckel: eine <b>pulsierende Gleichspannung</b> mit der doppelten Netzfrequenz, also 100 Hz bei 50-Hz-Netz.</p>
        <p>Der Preis: Der Strom durchläuft immer <b>zwei</b> Dioden in Reihe, es gehen also etwa 1,4 V verloren. Bei kleinen Spannungen fällt das ins Gewicht – dort nimmt man Schottky-Dioden oder einen Synchrongleichrichter.</p>
        <p class="merke">Erst ein <b>Ladekondensator</b> macht daraus eine brauchbare Gleichspannung: Er lädt sich auf den Scheitelwert (U<sub>eff</sub> · √2 − 1,4 V) auf und überbrückt die Lücken. Ohne ihn pulsiert die Spannung bis auf null herunter.</p>`,
      formeln: `
        <span class="formel">U<sub>aus</sub> ≈ U<sub>eff</sub> · √2 − 1,4 V &nbsp;&nbsp; (Leerlauf, mit Ladekondensator)</span>
        <span class="formel">f<sub>Brumm</sub> = 2 · f<sub>Netz</sub> &nbsp;&nbsp; (100 Hz bei 50 Hz)</span>
        <span class="formel">U<sub>SS</sub> ≈ I<sub>Last</sub> / (f<sub>Brumm</sub> · C)</span>
        <span class="formel">P<sub>Dioden</sub> ≈ 2 · U<sub>F</sub> · I<sub>Last</sub></span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th></tr>
          <tr><td>U<sub>RRM</sub> je Diode</td><td>mindestens das 1,5-Fache des Scheitelwerts</td></tr>
          <tr><td>I<sub>F(AV)</sub></td><td>mittlerer Dauerstrom</td></tr>
          <tr><td>I<sub>FSM</sub></td><td>Stoßstrom beim Laden des Kondensators – oft der kritische Wert</td></tr>
          <tr><td>Verlustleistung</td><td>etwa 1,4 V × Laststrom; ab etwa 1 A Kühlkörper nötig</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Netzteile</b> aller Art, vom Steckernetzteil bis zum Labornetzgerät</li>
          <li><b>Ladegeräte</b> und Lichtmaschinen-Gleichrichter im Fahrzeug</li>
          <li><b>Verpolungsschutz</b>: Egal wie herum man anschließt, die Polarität am Ausgang stimmt</li>
          <li><b>Motorsteuerungen</b> und Schweißgeräte</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Transformator:</b> Der Trafo setzt die Spannung herab und trennt galvanisch, die Brücke richtet gleich.</li>
          <li><b>Mit Elko:</b> glättet die Buckel zu einer brauchbaren Gleichspannung (siehe Animation).</li>
          <li><b>Mit Spannungsregler (z.&nbsp;B. 7805):</b> macht aus der geglätteten, noch schwankenden Spannung eine feste.</li>
          <li><b>Mit Sicherung und NTC:</b> Beim Einschalten lädt sich der Elko schlagartig – der Stoßstrom kann die Dioden überlasten.</li>
          <li><b>Mit Schottky-Dioden:</b> halbieren die Flussspannung; bei 5-V-Netzteilen deutlich spürbar.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Aus Wechsel- wird Gleichspannung',
      beschreibung: 'Verfolge, welches Diodenpaar gerade leitet (es leuchtet auf). Schalte den Ladekondensator zu und sieh, wie aus den Buckeln eine fast glatte Gleichspannung wird. <i>Zeitlupe 25×.</i>',
      viewBox: '0 0 800 500',
      regler: [
        { id: 'C', label: 'Ladekondensator', typ: 'auswahl', wert: '0.001', optionen: [['0', 'ohne'], ['0.0001', '100 µF'], ['0.001', '1000 µF'], ['0.0047', '4700 µF']] },
        { id: 'RL', label: 'Lastwiderstand', min: 20, max: 1000, schritt: 10, wert: 100, einheit: 'Ω' },
      ],
      setup(c) {
        const s = c.svg; c.u = 0;
        // Brücke in Leiterform: zwei senkrechte Diodenzweige, die Wechselspannung liegt
        // zwischen ihren Mittelpunkten. So kreuzt sich keine Leitung (die Raute bräuchte eine Kreuzung).
        const xl = 240, xr = 420, yp = 120, ym = 380, ya = 250;
        BT.zweipol(s, 'quelle', 290, ya, 370, ya, { halb: 20, wechsel: true, hilfe: [BT.T('Trafo, 12 V~', 'Transformer, 12 V AC'), ''],
          hilfeText: BT.T('Wechselspannung 12 V (Scheitelwert ≈ 17 V) mit 50 Hz.', 'Alternating voltage of 12 V (peak ≈ 17 V) at 50 Hz.') });
        BT.text(s, 330, ya - 30, '12 V~', 'beschr');
        BT.draht(s, [[xl, ya], [290, ya]]); BT.draht(s, [[370, ya], [xr, ya]]);
        c.dioden = [];
        const lagen = [[xl, ya, xl, yp], [xr, ya, xr, yp], [xl, ym, xl, ya], [xr, ym, xr, ya]];
        lagen.forEach(([x1, y1, x2, y2], i) => {
          const d = BT.zweipol(s, 'D', x1, y1, x2, y2, { halb: 22, hilfe: [BT.T('Diode ', 'Diode ') + (i + 1), ''],
            hilfeText: () => BT.T(`Leitet nur in Pfeilrichtung. Gerade ${c.leitet && c.leitet.includes(i) ? 'leitend' : 'sperrend'}. In jeder Halbwelle arbeiten genau zwei diagonal gegenüberliegende Dioden.`,
              `Conducts only in the direction of the arrow. Currently ${c.leitet && c.leitet.includes(i) ? 'conducting' : 'blocking'}. In each half-wave exactly two diagonally opposite diodes work.`) });
          c.dioden.push(d);
        });
        BT.knoten(s, xl, ya); BT.knoten(s, xr, ya); BT.knoten(s, xr, yp); BT.knoten(s, xr, ym);
        BT.text(s, xl - 14, ya + 6, '~', 'beschr', 'end'); BT.text(s, xr + 14, ya + 6, '~', 'beschr', 'start');
        BT.draht(s, [[xl, yp], [xr, yp], [560, yp], [680, yp], [680, 190]]);
        BT.draht(s, [[xl, ym], [xr, ym], [560, ym], [680, ym], [680, 350]]);
        BT.text(s, 490, yp - 10, '+', 'gross-beschr'); BT.text(s, 490, ym + 26, '−', 'gross-beschr');
        c.kondG = BT.el(s, 'g'); // Knoten entstehen erst mit dem Ladekondensator (siehe aenderung)
        BT.zweipol(s, 'R', 680, 190, 680, 350, { halb: 40, hilfe: [BT.T('Last', 'Load'), ''],
          hilfeText: () => BT.T(`R_L = ${BT.fmt(c.p.RL, 'Ω')} – sie zieht ${BT.fmt(c.u / c.p.RL, 'A')}.`, `R_L = ${BT.fmt(c.p.RL, 'Ω')} – it draws ${BT.fmt(c.u / c.p.RL, 'A')}.`) });
        // Zeitlupe 25×: eine Netzperiode dauert hier 0,5 s – das Fenster zeigt gut drei Perioden.
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 424, b: 680, h: 44, spanne: 1.5, ymin: -20, ymax: 20, ymaxText: '+20 V', yminText: '−20 V',
          kurven: [{ klasse: 'kurve2', name: BT.T('Eingang', 'input') }, { klasse: 'kurve1', name: BT.T('Ausgang', 'output') }] });
      },
      aenderung(c) {
        const C = parseFloat(c.p.C);
        c.kondG.remove(); c.kondG = BT.el(c.svg, 'g');
        if (C > 0) {
          BT.zweipol(c.kondG, 'C', 560, 120, 560, 380, { halb: 30, hilfe: [BT.T('Ladekondensator', 'Smoothing capacitor'), ''],
            hilfeText: () => BT.T(`C = ${BT.fmt(C, 'F')}. Er lädt sich auf den Scheitelwert und überbrückt die Lücken zwischen den Buckeln.`,
              `C = ${BT.fmt(C, 'F')}. It charges to the peak value and bridges the gaps between the humps.`) });
          BT.knoten(c.kondG, 560, 120); BT.knoten(c.kondG, 560, 380);
        } else {
          BT.text(c.kondG, 560, 270, BT.T('kein Kondensator', 'no capacitor'), 'klein-beschr');
        }
      },
      update(c, dt) {
        const C = parseFloat(c.p.C), n = 24, h = dt / 25 / n;
        let ein = 0;
        for (let k = 0; k < n; k++) {
          const t = c.t + k * dt / n;
          ein = 17 * Math.sin(2 * Math.PI * 50 * t / 25);
          const gleich = Math.max(0, Math.abs(ein) - 1.4);
          if (C <= 0) c.u = gleich;
          else if (gleich > c.u) c.u = gleich;
          else c.u = Math.max(0, c.u - c.u / c.p.RL / C * h);
        }
        c.leitet = ein >= 0 ? [0, 3] : [1, 2];
        c.dioden.forEach((d, i) => {
          const an = c.leitet.includes(i) && Math.abs(ein) > 1.4;
          d.sym.querySelector('path').style.fill = an ? '#22c55e' : '';
          d.g.style.filter = an ? 'drop-shadow(0 0 6px #22c55e)' : 'none';
        });
        c.graph.add(c.t, [ein, c.u]);
        c.min = c.t < 0.1 ? c.u : Math.min(c.min, c.u);
        c.max = c.t < 0.1 ? c.u : Math.max(c.max, c.u);
        c.anzeige(BT.T('Eingang (Momentanwert)', 'Input (instantaneous)'), BT.fmt(ein, 'V'));
        c.anzeige(BT.T('Ausgang', 'Output'), BT.fmt(c.u, 'V'));
        c.anzeige(BT.T('Leitendes Paar', 'Conducting pair'), ein >= 0 ? BT.T('Diode 1 und 4', 'diode 1 and 4') : BT.T('Diode 2 und 3', 'diode 2 and 3'));
        if (c.t > 0.1) c.anzeige(BT.T('Brummspannung', 'Ripple'), BT.fmt(c.max - c.min, 'V'), (c.max - c.min) > 2);
        c.anzeige(BT.T('Laststrom', 'Load current'), BT.fmt(c.u / c.p.RL, 'A'));
        c.anzeige(BT.T('Verlust in den Dioden', 'Loss in the diodes'), BT.fmt(1.4 * c.u / c.p.RL, 'W'));
      },
    }],
  });
})();
