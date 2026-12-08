/* Bauteil: PNP-Transistor */
(() => {
  /** PNP-Schaltzeichen aus der Symbolbibliothek: Pfeil sitzt am Emitter (oben) und zeigt zur Basis. */
  const pnp = (s, bx, by, r = 32) => BT.pnp(s, bx, by, r);

  BT.register({
    id: 'pnp', name: 'PNP-Transistor',
    kurz: 'Der spiegelbildliche Bruder des NPN: Er schaltet auf der Plusseite und wird mit einem Strom nach Masse gesteuert.',
    suchwoerter: ['pnp', 'bc557', 'high side', 'spiegelbild', 'bipolar'],
    symbol(svg) {
      const t = pnp(svg, 70, 50, 28);
      BT.draht(svg, [[30, 50], [70, 50]]);
      BT.draht(svg, [t.e, [104, 8]]); BT.draht(svg, [t.c, [104, 92]]);
      BT.text(svg, 40, 42, 'B', 'beschr'); BT.text(svg, 120, 20, 'E', 'beschr'); BT.text(svg, 120, 92, 'C', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Der PNP-Transistor hat die Schichtfolge <b>P – N – P</b>, also genau umgekehrt wie der NPN. Der Emitter ist hoch P-dotiert, die Basis dünn und N-dotiert, der Kollektor P-dotiert.</p>
        <p>Im Schaltzeichen zeigt der <b>Pfeil am Emitter nach innen</b> – zur Basis hin. Merkhilfe: „PNP – Pfeil nach innen, Pluspol am Emitter“. Typische Bauteile: BC557 (Gegenstück zum BC547), BC327, 2N3906, TIP127 (Darlington).</p>
        <p>In Datenblättern sind alle Spannungen und Ströme <b>negativ</b> angegeben, weil sie sich auf dieselben Bezugspunkte wie beim NPN beziehen.</p>`,
      funktion: `
        <p>Alles läuft spiegelbildlich: Der Emitter liegt an der <b>höchsten</b> Spannung (meist direkt am Pluspol), und der Transistor leitet, wenn die Basis um etwa <b>0,7 V negativer</b> ist als der Emitter. Der Steuerstrom fließt also <i>aus</i> der Basis heraus zur Masse, nicht hinein.</p>
        <p>Der Rest ist identisch zum NPN: I<sub>C</sub> = B · I<sub>B</sub>, dieselben drei Betriebsbereiche (gesperrt, aktiv, Sättigung), dieselben Grenzwerte.</p>
        <p class="merke">Der große Vorteil: Ein PNP schaltet die <b>Plusleitung</b> (High-Side). Die Last liegt dann fest an Masse – praktisch für Lampen, Motoren und Sensoren mit gemeinsamer Masse. Ein NPN schaltet dagegen in der Minusleitung (Low-Side).</p>
        <p>Historisch waren PNP-Typen aus Germanium zuerst verbreitet; heute sind NPN-Typen meist etwas schneller und billiger, weil Elektronen beweglicher sind als Löcher.</p>`,
      formeln: `
        <span class="formel">I<sub>C</sub> = B · I<sub>B</sub> &nbsp;&nbsp; (Beträge; Vorzeichen umgekehrt zum NPN)</span>
        <span class="formel">Leitend, wenn U<sub>EB</sub> ≈ 0,7 V, also U<sub>B</sub> ≈ U<sub>E</sub> − 0,7 V</span>
        <span class="formel">R<sub>B</sub> ≈ (U<sub>E</sub> − 0,7 V − U<sub>steuer</sub>) / I<sub>B</sub></span>
        <table>
          <tr><th>Kennwert</th><th>BC557B</th><th>Gegenstück BC547B</th></tr>
          <tr><td>U<sub>CEO</sub></td><td>−45 V</td><td>+45 V</td></tr>
          <tr><td>I<sub>C</sub> dauernd</td><td>−100 mA</td><td>+100 mA</td></tr>
          <tr><td>P<sub>tot</sub></td><td>625 mW</td><td>625 mW</td></tr>
          <tr><td>h<sub>FE</sub></td><td>180 … 460</td><td>200 … 450</td></tr>
        </table>
        <p class="klein">Richtwerte; BC547-Werte sind im Bauteil „Bipolartransistor (NPN)“ mit Datenblatt belegt.</p>`,
      anwendungen: `
        <ul>
          <li><b>High-Side-Schalter</b>: schaltet die Versorgung einer Last ein und aus</li>
          <li><b>Gegentaktendstufe</b>: NPN und PNP im Paar treiben einen Lautsprecher</li>
          <li><b>Stromspiegel</b> und Konstantstromquellen auf der Plusseite</li>
          <li><b>Pegelwandlung</b> zwischen Schaltungsteilen mit verschiedenen Spannungen</li>
          <li><b>Verpolungsschutz</b> und einfache Spannungsregler</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit NPN-Transistor:</b> das komplementäre Paar – zusammen bilden sie Gegentaktstufen und H-Brücken.</li>
          <li><b>Mit Mikrocontroller:</b> Vorsicht, der Ausgang muss die Basis auf Masse ziehen können. Liegt die Last an 12 V, braucht es einen NPN davor als Treiber.</li>
          <li><b>Mit Widerstand:</b> Ein Pull-up-Widerstand zwischen Emitter und Basis hält den PNP sicher gesperrt, solange niemand steuert.</li>
          <li><b>Mit Diode:</b> Freilaufdiode bei induktiver Last, genau wie beim NPN.</li>
          <li><b>Verwandte:</b> P-Kanal-MOSFET – übernimmt heute oft die High-Side-Aufgabe, weil er spannungsgesteuert ist.</li>
        </ul>`,
    },
    sims: [{
      titel: 'High-Side-Schalter: der PNP schaltet die Plusleitung',
      beschreibung: 'Die Lampe hängt fest an Masse. Der PNP leitet, sobald die Basis gegenüber dem Emitter um etwa 0,7 V negativer wird – also wenn der Steuereingang nach unten gezogen wird.',
      viewBox: '0 0 800 430',
      regler: [
        { id: 'Ub', label: 'Steuerspannung an der Basis', min: 0, max: 12, schritt: 0.05, wert: 12, einheit: 'V' },
        { id: 'Rb', label: 'Basiswiderstand R_B', min: 1000, max: 100000, schritt: 500, wert: 10000, einheit: 'Ω' },
        { id: 'B', label: 'Stromverstärkung B', min: 50, max: 400, schritt: 5, wert: 200, format: v => String(v) },
      ],
      setup(c) {
        const s = c.svg;
        BT.zweipol(s, 'bat', 80, 150, 80, 320, { hilfeText: BT.T('Versorgung 12 V. Der Pluspol geht direkt an den Emitter.', '12 V supply. The positive terminal goes straight to the emitter.') });
        BT.text(s, 44, 240, '12 V', 'beschr'); BT.text(s, 112, 170, '+', 'beschr');
        BT.draht(s, [[80, 150], [80, 90], [454, 90]]);
        const t = pnp(s, 420, 150, 32);
        BT.draht(s, [t.e, [454, 90]]);
        BT.text(s, 470, 128, 'E', 'beschr', 'start'); BT.text(s, 470, 196, 'C', 'beschr', 'start'); BT.text(s, 384, 142, 'B', 'beschr', 'end');
        BT.treffer(t.g, 410, 110, 62, 80);
        BT.hilfe(t.g, BT.T('PNP-Transistor', 'PNP transistor'),
          () => BT.T(`Emitter am Pluspol, Pfeil zeigt nach innen. Er leitet, wenn die Basis ${BT.fmt(c.ueb, 'V')} unter dem Emitter liegt – gerade ${c.leitet ? 'leitend' : 'gesperrt'}.`,
            `Emitter at the positive rail, arrow pointing inwards. It conducts when the base is ${BT.fmt(c.ueb, 'V')} below the emitter – currently ${c.leitet ? 'conducting' : 'off'}.`));
        BT.draht(s, [t.c, [454, 240], [454, 250]]);
        c.glow = BT.el(s, 'circle', { cx: 454, cy: 290, r: 28, class: 'deko' });
        BT.zweipol(s, 'lampe', 454, 250, 454, 330, { halb: 26, hilfe: [BT.T('Lampe', 'Lamp'), ''],
          hilfeText: () => BT.T(`Liegt fest an Masse – das ist der Vorteil des High-Side-Schalters. Gerade fließen ${BT.fmt(c.ic, 'A')}.`,
            `Permanently connected to ground – that is the advantage of a high-side switch. Current now: ${BT.fmt(c.ic, 'A')}.`) });
        BT.draht(s, [[454, 330], [454, 370], [80, 370], [80, 320]]);
        // Steuerzweig – die Leitung endet genau am Basisanschluss des Transistors
        BT.draht(s, [t.b, [300, 150]]);
        BT.zweipol(s, 'R', 300, 150, 200, 150, { halb: 28, hilfe: [BT.T('Basiswiderstand R_B', 'Base resistor R_B'), ''],
          hilfeText: () => BT.T(`R_B = ${BT.fmt(c.p.Rb, 'Ω')} begrenzt den Basisstrom, der hier aus dem Transistor heraus zur Steuerquelle fließt.`,
            `R_B = ${BT.fmt(c.p.Rb, 'Ω')} limits the base current, which here flows out of the transistor towards the control source.`) });
        BT.text(s, 250, 130, 'R_B', 'beschr');
        BT.draht(s, [[200, 150], [150, 150], [150, 220]]);
        BT.zweipol(s, 'quelle', 150, 220, 150, 300, { halb: 22, hilfe: [BT.T('Steuerspannung', 'Control voltage'), ''],
          hilfeText: () => BT.T(`Gerade ${BT.fmt(c.p.Ub, 'V')}. Je weiter sie unter 12 V liegt, desto mehr Basisstrom fließt.`,
            `Currently ${BT.fmt(c.p.Ub, 'V')}. The further below 12 V it is, the more base current flows.`) });
        BT.draht(s, [[150, 300], [150, 370]]);
        c.fB = new BT.Fluss(s, 'M150,220 L150,150 L200,150 L300,150 L420,150', 14);
        c.fC = new BT.Fluss(s, 'M80,320 L80,370 L454,370 L454,330 L454,250 L454,180 L420,160 L420,140 L454,120 L454,90 L80,90 L80,150', 32);
        c.zustand = BT.text(s, 300, 400, '', 'beschr');
      },
      aenderung(c) {
        const UE = 12, ueb = UE - c.p.Ub;
        c.ueb = ueb;
        const ib = Math.max(0, (ueb - 0.65) / c.p.Rb) * BT.clamp((ueb - 0.5) / 0.2, 0, 1);
        const icMax = 11.9 / 60;         // Lampe mit 60 Ω
        const ic = Math.min(c.p.B * ib, icMax);
        c.ic = ic; c.leitet = ib > 1e-7;
        const zustand = !c.leitet ? BT.T('gesperrt – Lampe aus', 'off – lamp dark')
          : ic < icMax * 0.98 ? BT.T('aktiver Bereich', 'active region') : BT.T('Sättigung – Lampe voll an', 'saturation – lamp fully on');
        BT.leuchte(c.glow, [250, 204, 21], ic / icMax);
        c.glow.style.opacity = ic > 1e-4 ? 1 : 0;
        BT.setText(c.zustand, zustand);
        c.fB.setV(ib > 1e-8 ? -BT.vAusStrom(ib, 1e-3) : 0);
        c.fC.setV(ic > 1e-8 ? BT.vAusStrom(ic, 1e-2) : 0);
        c.anzeige(BT.T('Spannung Emitter–Basis', 'Emitter-base voltage'), BT.fmt(ueb, 'V'));
        c.anzeige(BT.T('Basisstrom', 'Base current'), BT.fmt(ib, 'A'));
        c.anzeige(BT.T('Kollektorstrom', 'Collector current'), BT.fmt(ic, 'A'));
        c.anzeige(BT.T('Zustand', 'State'), zustand, c.leitet);
        c.anzeige(BT.T('Schaltet die', 'Switches the'), BT.T('Plusleitung (High-Side)', 'positive rail (high side)'));
      },
      update(c, dt) { c.fB.step(dt); c.fC.step(dt); },
    }],
  });
})();
