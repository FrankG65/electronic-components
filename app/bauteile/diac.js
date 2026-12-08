/* Bauteil: Diac */
(() => {
  const UBO = 32;        // Kippspannung
  const DU = 6;          // Rückschlag beim Zünden
  BT.register({
    id: 'diac', name: 'Diac',
    kurz: 'Der Zündhelfer: Er sperrt bis etwa 32 V und bricht dann schlagartig durch – in beide Richtungen.',
    suchwoerter: ['diac', 'kippspannung', 'zünddiode', 'triggerdiode', 'db3', 'dimmer', 'rückschlag', 'knickkennlinie'],
    symbol(svg) {
      BT.draht(svg, [[70, 8], [70, 26]]);
      BT.el(svg, 'path', { d: 'M 48 26 L 92 26 L 70 54 Z', class: 'symbol' });
      BT.el(svg, 'path', { d: 'M 48 82 L 92 82 L 70 54 Z', class: 'symbol' });
      BT.draht(svg, [[70, 82], [70, 100]]);
      BT.text(svg, 104, 40, 'A1', 'beschr', 'start');
      BT.text(svg, 104, 78, 'A2', 'beschr', 'start');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Diac (von <i>diode for alternating current</i>) ist ein <b>symmetrisches Dreischichtbauelement</b> – meist N‑P‑N – ganz ohne Steueranschluss. Beide Anschlüsse sind gleichwertig; eine Polung gibt es nicht, deshalb heißen sie einfach A1 und A2.</p>
        <p>Er steckt in einem winzigen Glas- oder Kunststoffgehäuse wie eine kleine Diode. Der verbreitetste Typ heißt <b>DB3</b> und kippt bei 32 V ± 4 V.</p>
        <p>Im selben Gehäuse mit einem Triac vereint ergibt sich der <b>Quadrac</b> – ein kompletter Dimmerschalter in einem Bauteil.</p>`,
      funktion: `
        <p>Bis zur <b>Kippspannung</b> U<sub>BO</sub> (englisch <i>breakover voltage</i>) sperrt der Diac und lässt nur einige Mikroampere durch. Wird sie überschritten, bricht er lawinenartig durch – und zwar so, dass die Spannung an ihm dabei <b>einbricht</b>, typisch um 5 bis 10 V. Dieser <b>Rückschlag</b> (<i>breakback</i>) ist der eigentliche Trick: Die im Kondensator gespeicherte Ladung entlädt sich schlagartig und erzeugt einen kräftigen, kurzen Stromimpuls – genau das, was ein Thyristor oder Triac zum sauberen Zünden braucht.</p>
        <p class="merke">Ein Bauteil mit <b>negativem Widerstandsbereich</b>: Mehr Strom bedeutet dort weniger Spannung. Deshalb kann der Diac nicht „ein bisschen“ leiten – er kippt oder er sperrt.</p>
        <p>Weil er in beide Richtungen gleich arbeitet, zündet er den Triac in der positiven wie in der negativen Halbwelle beim selben Winkel. Ohne Diac würde ein Triac bei kleinen Zündströmen unsauber und in beiden Halbwellen unterschiedlich zünden – die Lampe flackerte mit 50 Hz.</p>
        <p>Die klassische Dimmerschaltung besteht deshalb aus nur vier Teilen: ein <b>Potentiometer</b> und ein <b>Kondensator</b> bilden ein RC‑Glied, das die Phase verschiebt; sobald die Kondensatorspannung die Kippspannung erreicht, zündet der <b>Diac</b> den <b>Triac</b>. Je größer der Widerstand, desto später wird die Kippspannung erreicht und desto dunkler die Lampe.</p>`,
      formeln: `
        <span class="formel">u<sub>C</sub>(t) = û · sin(ωt − φ) · R/√(R² + 1/(ωC)²) &nbsp;&nbsp; (Spannung am RC‑Glied, phasenverschoben)</span>
        <span class="formel">φ = arctan(1/(ωRC)) &nbsp;&nbsp; (Phasenverschiebung – sie bestimmt den Zündwinkel)</span>
        <span class="formel">u<sub>C</sub> ≥ U<sub>BO</sub> → Diac kippt → Impuls ins Gate</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch (DB3)</th></tr>
          <tr><td>U<sub>BO</sub></td><td>Kippspannung</td><td>32 V ± 4 V</td></tr>
          <tr><td>ΔU</td><td>Rückschlag beim Kippen</td><td>≥ 5 V (typisch 9 V)</td></tr>
          <tr><td>I<sub>BO</sub></td><td>Strom beim Kippen</td><td>≤ 50 µA</td></tr>
          <tr><td>I<sub>Impuls</sub></td><td>Spitzenstrom des Zündimpulses</td><td>2 A für 20 µs</td></tr>
          <tr><td>Symmetrie</td><td>Unterschied zwischen beiden Richtungen</td><td>≤ 3 V</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: Kippspannung 32 V, Rückschlag 6 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Zündung von Triacs</b> in Dimmern, Drehzahlstellern und Heizungsreglern – die mit Abstand häufigste Anwendung</li>
          <li><b>Zündung von Thyristoren</b> in gesteuerten Gleichrichtern</li>
          <li><b>Startschaltungen</b> für Leuchtstofflampen-Vorschaltgeräte</li>
          <li><b>Kippschwingungserzeuger</b>: zusammen mit einem RC‑Glied entsteht ein einfacher Sägezahngenerator</li>
          <li><b>Quadrac</b>: Diac und Triac in einem Gehäuse als fertiger Wechselstromschalter</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#triac">Triac</a>:</b> das Standardpaar im Dimmer – der Diac liefert den Impuls, der Triac schaltet die Leistung.</li>
          <li><b>Mit <a href="#potentiometer">Potentiometer</a> und <a href="#kondensator">Kondensator</a>:</b> das RC‑Glied bestimmt über die Phasenverschiebung den Zündwinkel und damit die Helligkeit.</li>
          <li><b>Mit <a href="#thyristor">Thyristor</a>:</b> funktioniert genauso, nur für eine Halbwelle.</li>
          <li><b>Mit <a href="#zdiode">Z-Diode</a>:</b> beide haben eine Durchbruchspannung – die Z-Diode hält sie jedoch konstant, der Diac bricht ein und kippt.</li>
          <li><b>Mit <a href="#varistor">Varistor</a>:</b> beide arbeiten symmetrisch; der Varistor begrenzt Energie, der Diac schaltet.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Der Dimmer: RC-Glied, Diac, Triac',
      beschreibung: 'Die komplette Dimmerschaltung. Drehe am Potentiometer und verfolge, wie sich die Kondensatorspannung später oder früher auf die Kippspannung zuarbeitet. Erreicht sie 32 V, kippt der Diac und zündet den Triac. <i>Zeitlupe 25×.</i>',
      viewBox: '0 0 800 480',
      regler: [
        { id: 'R', label: 'Potentiometer', min: 10000, max: 470000, schritt: 5000, wert: 100000, einheit: 'Ω' },
        { id: 'C', label: 'Kondensator', typ: 'auswahl', wert: '4.7e-8', optionen: [['2.2e-8', '22 nF'], ['4.7e-8', '47 nF'], ['1e-7', '100 nF']] },
      ],
      setup(c) {
        const s = c.svg; c.uc = 0; c.gezuendet = false; c.leitet = 0; c.impuls = 0;
        BT.zweipol(s, 'quelle', 60, 140, 60, 300, { wechsel: true, hilfe: [BT.T('Netz 230 V~', 'Mains, 230 V AC'), ''],
          hilfeText: () => BT.T(`Sinus mit 50 Hz. Gerade ${BT.fmt(c.unetz, 'V')}.`, `50 Hz sine wave. Currently ${BT.fmt(c.unetz, 'V')}.`) });
        BT.text(s, 112, 228, '230 V~', 'beschr');
        BT.draht(s, [[60, 140], [60, 80], [200, 80]]);
        const lampe = BT.zweipol(s, 'lampe', 200, 80, 330, 80, { halb: 28, hilfe: [BT.T('Glühlampe 100 W', 'Light bulb, 100 W'), ''],
          hilfeText: () => BT.T(`Sie bekommt ${Math.round(c.anteil * 100)} % der vollen Leistung.`, `It receives ${Math.round(c.anteil * 100)} % of full power.`) });
        c.lampe = lampe.sym.querySelector('circle');
        BT.draht(s, [[330, 80], [470, 80], [470, 176]]);   // Leitung bis an die Dreieckskanten
        BT.knoten(s, 470, 80);
        // Triac
        c.toben = BT.el(s, 'path', { d: 'M 432 160 L 432 224 L 508 192 Z', class: 'symbol' });
        c.tunten = BT.el(s, 'path', { d: 'M 508 160 L 508 224 L 432 192 Z', class: 'symbol' });
        BT.el(s, 'line', { x1: 432, y1: 192, x2: 508, y2: 192, class: 'draht dick' });
        BT.draht(s, [[470, 208], [470, 300]]);
        BT.text(s, 398, 158, 'MT2', 'beschr', 'end'); BT.text(s, 398, 228, 'MT1', 'beschr', 'end');
        BT.hilfe(BT.treffer(s, 426, 154, 88, 76), 'Triac',
          () => BT.T(`Wartet auf den Impuls vom Diac. Gerade ${c.leitet ? 'leitend' : 'gesperrt'}.`,
            `Waiting for the pulse from the diac. Currently ${c.leitet ? 'conducting' : 'blocking'}.`));
        // RC-Glied: Potentiometer und Kondensator
        BT.draht(s, [[470, 80], [660, 80], [660, 120]]);
        BT.zweipol(s, 'R', 660, 120, 660, 180, { halb: 24, hilfe: [BT.T('Potentiometer', 'Potentiometer'), ''],
          hilfeText: () => BT.T(`R = ${BT.fmt(c.p.R, 'Ω')}. Je größer, desto später erreicht der Kondensator die Kippspannung – desto dunkler die Lampe.`,
            `R = ${BT.fmt(c.p.R, 'Ω')}. The larger it is, the later the capacitor reaches the breakover voltage – the dimmer the lamp.`) });
        BT.el(s, 'path', { d: 'M 700 180 L 672 150', class: 'draht duenn' });
        BT.el(s, 'path', { d: 'M 672 150 l 10 1 l -4 -9 z', class: 'pfeilspitze' });
        BT.draht(s, [[660, 180], [660, 216]]);
        BT.knoten(s, 660, 216);
        BT.zweipol(s, 'C', 660, 216, 660, 300, { halb: 24, hilfe: [BT.T('Kondensator', 'Capacitor'), ''],
          hilfeText: () => BT.T(`C = ${BT.fmt(parseFloat(c.p.C), 'F')}. Seine Spannung eilt der Netzspannung nach – gerade ${BT.fmt(c.uc, 'V')}.`,
            `C = ${BT.fmt(parseFloat(c.p.C), 'F')}. Its voltage lags the mains – currently ${BT.fmt(c.uc, 'V')}.`) });
        BT.draht(s, [[660, 300], [470, 300]]);
        // Diac liegt zwischen dem Abgriff des RC-Glieds und dem Gate des Triacs (liegend gezeichnet)
        const dg = BT.el(s, 'g');
        c.doben = BT.el(dg, 'path', { d: 'M 536 194 L 536 238 L 562 216 Z', class: 'symbol' });
        c.dunten = BT.el(dg, 'path', { d: 'M 588 194 L 588 238 L 562 216 Z', class: 'symbol' });
        BT.anschluss(dg, 536, 216); BT.anschluss(dg, 588, 216);
        BT.draht(s, [[508, 216], [536, 216]]);     // zum Gate des Triacs
        BT.draht(s, [[588, 216], [660, 216]]);     // zum Abgriff zwischen R und C
        BT.hilfe(BT.treffer(s, 530, 190, 64, 52), 'Diac',
          () => BT.T(`Sperrt bis ${UBO} V. Gerade liegen ${BT.fmt(Math.abs(c.uc), 'V')} an – ${c.gezuendet ? 'gekippt, Impuls läuft' : 'noch gesperrt'}.`,
            `Blocks up to ${UBO} V. Currently ${BT.fmt(Math.abs(c.uc), 'V')} across it – ${c.gezuendet ? 'tripped, pulse running' : 'still blocking'}.`));
        BT.text(s, 562, 258, 'Diac', 'klein-beschr');
        BT.draht(s, [[470, 300], [470, 340], [60, 340], [60, 300]]);
        c.fluss = new BT.Fluss(s, 'M60,300 L60,340 L470,340 L470,300 L470,208 L470,176 L470,80 L330,80 L200,80 L60,80 L60,140', 24);
        c.zustand = BT.text(s, 230, 320, '', 'beschr');
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 390, b: 680, h: 70, spanne: 1.0, ymin: -60, ymax: 60,
          ymaxText: '+60 V', yminText: '−60 V', titel: BT.T('Spannung am Kondensator und Kippschwelle', 'Capacitor voltage and breakover level'),
          kurven: [{ klasse: 'kurve1', name: BT.T('Kondensator', 'capacitor') }, { klasse: 'kurve2', name: BT.T('Kippschwelle', 'breakover') }] });
      },
      aenderung(c) {
        const C = parseFloat(c.p.C);
        const omega = 2 * Math.PI * 50;
        c.phi = Math.atan(1 / (omega * c.p.R * C));                  // Phasenverschiebung des RC-Glieds
        c.amplitude = 325 * Math.cos(c.phi);                          // Scheitelwert am Kondensator (vereinfacht)
        // Zündwinkel: wann erreicht die verschobene Kurve die Kippspannung?
        const verh = BT.clamp(UBO / Math.max(1, c.amplitude), -1, 1);
        c.alpha = BT.clamp((c.phi + Math.asin(verh)) * 180 / Math.PI, 0, 180);
        const a = c.alpha * Math.PI / 180;
        c.ueff = 230 * Math.sqrt(Math.max(0, 1 - a / Math.PI + Math.sin(2 * a) / (2 * Math.PI)));
        c.anteil = BT.clamp((c.ueff / 230) ** 2, 0, 1);
      },
      update(c, dt) {
        const n = 20, schritt = dt / 25 / n;
        for (let k = 0; k < n; k++) {
          const t = c.t / 25 + k * schritt;
          const phase = (2 * Math.PI * 50 * t) % (2 * Math.PI);
          c.unetz = 325 * Math.sin(phase);
          const inHalb = phase < Math.PI ? phase : phase - Math.PI;
          const vorzeichen = phase < Math.PI ? 1 : -1;
          // Kondensatorspannung: phasenverschobener Sinus, nach dem Kippen entladen
          const roh = c.amplitude * Math.sin(phase - c.phi);
          if (inHalb < 0.02) { c.leitet = 0; c.gezuendet = false; c.impuls = 0; }
          if (!c.gezuendet && Math.abs(roh) >= UBO && roh * vorzeichen > 0) {
            c.gezuendet = true; c.leitet = vorzeichen; c.impuls = 1;
          }
          c.uc = c.gezuendet ? vorzeichen * Math.max(0, UBO - DU) * Math.exp(-(inHalb - c.alpha * Math.PI / 180) * 20) : roh;
          c.impuls = Math.max(0, c.impuls - schritt * 400);
        }
        c.graph.add(c.t, [c.uc, c.unetz >= 0 ? UBO : -UBO]);
        BT.leuchte(c.lampe, [250, 204, 21], c.anteil);
        c.toben.style.fill = c.leitet > 0 ? '#22c55e' : '';
        c.tunten.style.fill = c.leitet < 0 ? '#22c55e' : '';
        c.doben.style.fill = c.gezuendet && c.leitet > 0 ? '#f97316' : '';
        c.dunten.style.fill = c.gezuendet && c.leitet < 0 ? '#f97316' : '';
        c.fluss.setV(c.leitet ? 1.6 * c.anteil * (c.leitet > 0 ? 1 : -1) : 0);
        BT.setText(c.zustand, c.gezuendet ? BT.T('Diac gekippt – Triac leitet', 'diac tripped – triac conducting')
          : BT.T('Kondensator lädt sich auf …', 'capacitor is charging …'));
        c.anzeige(BT.T('Spannung am Kondensator', 'Voltage at the capacitor'), BT.fmt(c.uc, 'V'));
        c.anzeige(BT.T('Kippspannung des Diac', 'Breakover voltage of the diac'), UBO + ' V');
        c.anzeige(BT.T('Phasenverschiebung', 'Phase shift'), Math.round(c.phi * 180 / Math.PI) + '°');
        c.anzeige(BT.T('Zündwinkel α', 'Firing angle α'), Math.round(c.alpha) + '°');
        c.anzeige(BT.T('Zustand', 'State'), c.gezuendet ? BT.T('gezündet', 'fired') : BT.T('wartet', 'waiting'), c.gezuendet);
        c.anzeige(BT.T('Effektivwert an der Lampe', 'RMS value at the lamp'), BT.fmt(c.ueff, 'V'));
        c.anzeige(BT.T('Anteil der vollen Leistung', 'Share of full power'), Math.round(c.anteil * 100) + ' %');
      },
    }],
  });
})();
