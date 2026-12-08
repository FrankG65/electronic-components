/* Bauteil: Kapazitätsdiode (Varicap) */
(() => {
  const C0 = 40e-12, UD = 0.7, M = 0.5, L = 220e-6;    // C bei 0 V, Diffusionsspannung, Exponent, Schwingkreisspule
  const cVar = (U) => C0 / Math.pow(1 + U / UD, M);

  BT.register({
    id: 'kapazitaetsdiode', name: 'Kapazitätsdiode',
    kurz: 'Eine Diode als einstellbarer Kondensator – damit stimmt die Elektronik den Sender ab.',
    suchwoerter: ['varicap', 'varaktor', 'abstimmdiode', 'bb105', 'pll', 'vco'],
    symbol(svg) {
      BT.zweipol(svg, 'D', 15, 50, 145, 50, { halb: 26 });
      BT.el(svg, 'line', { x1: 112, y1: 26, x2: 112, y2: 74, class: 'draht dick' });
    },
    abschnitte: {
      aufbau: `
        <p>Eine Kapazitätsdiode (auch <b>Varicap</b> oder Varaktor) ist eine Diode, die für den <b>Sperrbetrieb</b> gebaut ist. Das Dotierungsprofil am Übergang ist so gewählt, dass sich die Sperrschichtkapazität besonders stark und gleichmäßig mit der Spannung ändert.</p>
        <p>Im Schaltzeichen steht neben dem Kathodenstrich ein zweiter Balken – das Kondensatorsymbol. Typische Bauteile: BB105, BB212, 1SV149; oft sitzen zwei Dioden gegeneinander in einem Gehäuse (Doppelvaraktor), damit sich Verzerrungen aufheben.</p>`,
      funktion: `
        <p>Jede gesperrte Diode ist ein Kondensator: Die ladungsfreie <b>Sperrschicht</b> ist das Dielektrikum, die angrenzenden leitenden Zonen sind die Platten. Erhöht man die Sperrspannung, wird die Sperrschicht breiter – der Plattenabstand wächst und die Kapazität sinkt.</p>
        <p>Damit lässt sich ein Schwingkreis <b>elektronisch</b> abstimmen, ohne bewegliche Teile. Genau das steckt hinter der Sendertaste am Radio: Eine Steuerspannung verstimmt den Kreis, bis die gewünschte Frequenz erreicht ist. In Verbindung mit einer <b>PLL</b> (Phasenregelschleife) rastet die Frequenz exakt auf einem Raster ein.</p>
        <p class="merke">Die Diode muss immer <b>gesperrt</b> bleiben. Wird die Hochfrequenzspannung so groß, dass sie kurzzeitig leitet, entstehen Verzerrungen. Deshalb koppelt man das Signal über einen kleinen Kondensator ein und legt die Steuerspannung über einen hochohmigen Widerstand an.</p>`,
      formeln: `
        <span class="formel">C(U) = C₀ / (1 + U/U<sub>D</sub>)<sup>m</sup> &nbsp;&nbsp; (m ≈ 0,33 … 0,5; abrupt: 0,5)</span>
        <span class="formel">f₀ = 1 / (2π · √(L · C)) &nbsp;&nbsp; (Resonanz des abgestimmten Kreises)</span>
        <span class="formel">Abstimmbereich: f<sub>max</sub>/f<sub>min</sub> = √(C<sub>max</sub>/C<sub>min</sub>)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>C bei 1 V</td><td>Kapazität bei kleiner Sperrspannung</td><td>5 … 500 pF</td></tr>
          <tr><td>Kapazitätsverhältnis</td><td>C<sub>max</sub> / C<sub>min</sub> im Steuerbereich</td><td>3 … 30</td></tr>
          <tr><td>Güte Q</td><td>Verluste bei Hochfrequenz</td><td>50 … 500</td></tr>
          <tr><td>Steuerspannung</td><td>Arbeitsbereich</td><td>0,5 … 30 V</td></tr>
        </table>
        <p class="klein">In der Animation: C₀ = 40 pF, m = 0,5, Spule 220 µH.</p>`,
      anwendungen: `
        <ul>
          <li><b>Senderabstimmung</b> in Radio, Fernseher und Funkgeräten</li>
          <li><b>Spannungsgesteuerte Oszillatoren</b> (VCO) in PLL-Schaltungen</li>
          <li><b>Frequenzmodulation</b>: Das Tonsignal verstimmt den Oszillator</li>
          <li><b>Automatische Scharfabstimmung</b> (AFC) in Empfängern</li>
          <li><b>Parametrische Verstärker</b> in der Hochfrequenztechnik</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Spule → abgestimmter Kreis:</b> die eigentliche Anwendung (siehe Animation).</li>
          <li><b>Mit Drehkondensator:</b> dieselbe Aufgabe, nur mechanisch. Die Kapazitätsdiode ist kleiner, billiger, fernsteuerbar und verschleißfrei.</li>
          <li><b>Mit Widerstand und Koppelkondensator:</b> trennen Steuergleichspannung und Hochfrequenzsignal voneinander.</li>
          <li><b>Mit Quarz:</b> ergibt einen in engen Grenzen nachstimmbaren, sehr genauen Oszillator (VCXO).</li>
          <li><b>Mit PLL-Baustein:</b> regelt die Steuerspannung automatisch so, dass die Frequenz exakt stimmt.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Abstimmen mit Spannung statt mit der Hand',
      beschreibung: 'Der Regler verstellt die Steuerspannung links. Sie gelangt über den Entkopplungswiderstand als Sperrspannung an die Diode: Die Sperrschicht wird breiter, die Kapazität sinkt und der Schwingkreis geht auf eine höhere Frequenz. Genau so wählt ein Radio den Sender.',
      viewBox: '0 0 800 440',
      regler: [{ id: 'U', label: 'Steuerspannung (Sperrspannung)', min: 0.5, max: 25, schritt: 0.1, wert: 6, einheit: 'V' }],
      setup(c) {
        const s = c.svg;
        // Vollständige Abstimmschaltung: Die einstellbare Steuerspannung liegt über den
        // Entkopplungswiderstand an der Kathode der Kapazitätsdiode (Sperrrichtung, Anode an Masse).
        // Der Koppelkondensator trennt die Gleichspannung von der Spule, lässt die Hochfrequenz aber durch.
        const ym = 300, yo = 110, xk = 300, xs = 460;
        BT.zweipol(s, 'bat', 100, 150, 100, 270, { hilfe: [BT.T('Steuerspannung U_St', 'Tuning voltage U_St'), ''],
          hilfeText: () => BT.T(`Einstellbare Gleichspannung, gerade ${BT.fmt(c.p.U, 'V')} – genau sie verstellt der Regler. Plus liegt an der Kathode, die Diode sperrt also.`,
            `Adjustable DC voltage, currently ${BT.fmt(c.p.U, 'V')} – exactly what the control sets. Plus goes to the cathode, so the diode is reverse-biased.`) });
        c.uText = BT.text(s, 62, 214, '', 'beschr', 'end');
        BT.el(s, 'path', { d: 'M 82 236 L 122 176', class: 'draht duenn' });
        BT.el(s, 'path', { d: 'M 122 176 l -10 2 l 5 8 z', class: 'pfeilspitze' });
        BT.draht(s, [[100, 150], [100, yo], [180, yo]]);
        BT.zweipol(s, 'R', 180, yo, 260, yo, { halb: 22, hilfe: [BT.T('Entkopplungswiderstand 100 kΩ', 'Decoupling resistor 100 kΩ'), ''],
          hilfeText: BT.T('Führt die Steuerspannung zur Diode, hält aber die Hochfrequenz des Schwingkreises von der Spannungsquelle fern. Es fließt fast kein Strom, weil die Diode sperrt.',
            'Feeds the tuning voltage to the diode but keeps the resonant circuit’s high frequency away from the source. Almost no current flows because the diode blocks.') });
        BT.text(s, 220, yo - 18, 'R_E = 100 kΩ', 'klein-beschr');
        BT.draht(s, [[260, yo], [xk, yo]]);
        BT.knoten(s, xk, yo);
        BT.zweipol(s, 'D', xk, ym, xk, yo, { halb: 26, varicap: true, hilfe: [BT.T('Kapazitätsdiode', 'Varicap diode'), ''],
          hilfeText: () => BT.T(`In Sperrrichtung betrieben: Kathode oben an der Steuerspannung, Anode an Masse. Bei ${BT.fmt(c.p.U, 'V')} wirkt sie wie ein Kondensator mit ${BT.fmt(c.C, 'F')}.`,
            `Operated in reverse: cathode at the top on the tuning voltage, anode to ground. At ${BT.fmt(c.p.U, 'V')} it acts like a capacitor of ${BT.fmt(c.C, 'F')}.`) });
        BT.text(s, xk - 28, 210, 'C_D', 'beschr', 'end');
        BT.zweipol(s, 'C', xk, yo, 400, yo, { halb: 18, hilfe: [BT.T('Koppelkondensator 10 nF', 'Coupling capacitor 10 nF'), ''],
          hilfeText: BT.T('Sperrt die Steuerspannung gegenüber der Spule (sonst würde die Spule sie kurzschließen). Für die Hochfrequenz ist er fast ein Draht.',
            'Blocks the tuning voltage from the coil (otherwise the coil would short it). For the high frequency it is almost a wire.') });
        BT.text(s, 350, yo - 22, 'C_K', 'klein-beschr');
        BT.draht(s, [[400, yo], [xs, yo], [xs, 150]]);
        BT.zweipol(s, 'L', xs, 150, xs, 260, { halb: 34, hilfe: [BT.T('Spule 220 µH', 'Coil 220 µH'), ''],
          hilfeText: BT.T('Bildet mit der Kapazitätsdiode den Schwingkreis, dessen Frequenz abgestimmt wird.', 'Forms the resonant circuit with the varicap diode; its frequency is what gets tuned.') });
        BT.text(s, xs + 22, 210, 'L', 'beschr', 'start');
        BT.draht(s, [[xs, 260], [xs, ym], [xk, ym], [100, ym], [100, 270]]);
        BT.knoten(s, xk, ym);
        BT.text(s, 380, ym + 20, BT.T('Masse', 'ground'), 'klein-beschr');
        // Was in der Diode passiert: PN-Übergang mit wachsender Sperrschicht (Bild unten rechts)
        BT.el(s, 'rect', { x: 300, y: 336, width: 100, height: 52, class: 'p-zone' });
        BT.el(s, 'rect', { x: 400, y: 336, width: 100, height: 52, class: 'n-zone' });
        c.zone = BT.el(s, 'rect', { y: 336, height: 52, class: 'sperr' });
        BT.text(s, 318, 368, 'P', 'beschr'); BT.text(s, 482, 368, 'N', 'beschr');
        BT.text(s, 400, 404, BT.T('Sperrschicht = Dielektrikum', 'Depletion layer = dielectric'), 'klein-beschr');
        BT.hilfe(BT.treffer(s, 300, 330, 200, 64), BT.T('Innenleben der Kapazitätsdiode', 'Inside the varicap diode'),
          () => BT.T(`Die ladungsfreie Sperrschicht wirkt als Dielektrikum. Je höher die Sperrspannung (${BT.fmt(c.p.U, 'V')}), desto breiter sie wird – und desto kleiner die Kapazität.`,
            `The charge-free depletion layer acts as the dielectric. The higher the reverse voltage (${BT.fmt(c.p.U, 'V')}), the wider it gets – and the smaller the capacitance.`));
        // Skala
        BT.el(s, 'rect', { x: 540, y: 70, width: 230, height: 230, rx: 10, class: 'graph-flaeche' });
        BT.text(s, 655, 92, BT.T('Empfangsfrequenz', 'Receiving frequency'), 'beschr');
        c.sender = [[1600, 'Pop Wave'], [2200, 'Radio 1'], [3100, 'Classic FM'], [4400, 'Talk Radio']];
        c.balken = [];
        c.sender.forEach(([f, name], i) => {
          const y = 130 + i * 42;
          const bez = name + ' · ' + (f / 1000).toFixed(1).replace('.', ',') + ' MHz';
          BT.text(s, 558, y - 6, BT.T(bez, name + ' · ' + (f / 1000).toFixed(1) + ' MHz'), 'klein-beschr', 'start');
          BT.el(s, 'rect', { x: 558, y, width: 190, height: 12, rx: 6, class: 'graph-flaeche' });
          c.balken.push(BT.el(s, 'rect', { x: 558, y, width: 0, height: 12, rx: 6, style: 'fill:var(--akzent)' }));
        });
        c.fText = BT.text(s, 540, 330, '', 'beschr', 'start');
        c.kl = new BT.Kennlinie(s, { x: 60, y: 340, b: 200, h: 70, xmin: 0.3, xmax: 26, ymin: 0, ymax: 42,
          xname: 'U in V', yname: 'C in pF', fn: (u) => cVar(u) * 1e12 });
      },
      aenderung(c) {
        const C = cVar(c.p.U);
        c.C = C;
        const f = 1 / (2 * Math.PI * Math.sqrt(L * C)) / 1000;   // kHz
        const breite = (10 + 60 * Math.sqrt(c.p.U / 25)) * 100 / 150;
        c.zone.setAttribute('x', (400 - breite / 2).toFixed(1));
        BT.setText(c.uText, BT.fmt(c.p.U, 'V'));
        c.zone.setAttribute('width', breite.toFixed(1));
        c.kl.setFn(u => cVar(u) * 1e12); c.kl.setPunkt(c.p.U, C * 1e12);
        let bester = null;
        c.sender.forEach(([sf, name], i) => {
          const guete = 1 / (1 + Math.pow((f - sf) / 90, 2));
          c.balken[i].setAttribute('width', (190 * guete).toFixed(1));
          if (!bester || guete > bester[0]) bester = [guete, BT.T(name, name)];
        });
        const info = BT.T('Resonanz: ', 'Resonance: ') + BT.fmt(f * 1000, 'Hz', 4) + ' · C = ' + BT.fmt(C, 'F');
        BT.setText(c.fText, BT.T(info, info));
        c.anzeige(BT.T('Sperrspannung', 'Reverse voltage'), BT.fmt(c.p.U, 'V'));
        c.anzeige(BT.T('Kapazität', 'Capacitance'), BT.fmt(C, 'F'));
        c.anzeige(BT.T('Resonanzfrequenz', 'Resonant frequency'), BT.fmt(f * 1000, 'Hz', 4));
        c.anzeige(BT.T('Bester Empfang', 'Best reception'), bester[0] > 0.3 ? bester[1] : BT.T('nur Rauschen', 'only noise'), bester[0] > 0.3);
        c.anzeige(BT.T('Kapazitätsverhältnis', 'Capacitance ratio'), (cVar(0.5) / cVar(25)).toFixed(1).replace('.', BT.T(',', '.')) + ' : 1');
      },
      update() {},
    }],
  });
})();
