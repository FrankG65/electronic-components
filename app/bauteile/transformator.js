/* Bauteil: Transformator */
(() => {
  BT.register({
    id: 'transformator', name: 'Transformator',
    kurz: 'Zwei gekoppelte Spulen auf einem Kern – sie setzen Wechselspannungen um und trennen Stromkreise.',
    suchwoerter: ['trafo', 'übersetzung', 'windungszahl', 'netzteil', 'galvanische trennung'],
    symbol(svg) {
      BT.draht(svg, [[20, 20], [50, 20], [50, 80], [20, 80]]);
      BT.draht(svg, [[140, 20], [110, 20], [110, 80], [140, 80]]);
      BT.el(svg, 'rect', { x: 44, y: 18, width: 12, height: 64, class: 'symbol gefuellt' });
      BT.el(svg, 'rect', { x: 104, y: 18, width: 12, height: 64, class: 'symbol gefuellt' });
      BT.el(svg, 'line', { x1: 76, y1: 14, x2: 76, y2: 86, class: 'draht' });
      BT.el(svg, 'line', { x1: 84, y1: 14, x2: 84, y2: 86, class: 'draht' });
    },
    abschnitte: {
      aufbau: `
        <p>Ein Transformator besteht aus zwei (oder mehr) <b>Wicklungen</b> auf einem gemeinsamen <b>Eisenkern</b>. Die <b>Primärwicklung</b> wird gespeist, an der <b>Sekundärwicklung</b> entsteht die umgesetzte Spannung. Der Kern besteht aus dünnen, gegeneinander isolierten Blechen (meist in E- und I-Form geschichtet) oder aus einem Ringkern; die Bleche unterdrücken <b>Wirbelströme</b>.</p>
        <table>
          <tr><th>Bauform</th><th>Eigenschaften</th></tr>
          <tr><td>EI-Kern</td><td>günstig, verbreitet, etwas Streufeld</td></tr>
          <tr><td>Ringkern</td><td>kompakt, leise, wenig Streufeld, hoher Einschaltstrom</td></tr>
          <tr><td>Ferritkern</td><td>für Schaltnetzteile mit 20–200 kHz, deshalb sehr klein</td></tr>
          <tr><td>Trenntrafo</td><td>Übersetzung 1:1, dient nur der Sicherheit</td></tr>
        </table>`,
      funktion: `
        <p>Ein Wechselstrom in der Primärwicklung erzeugt im Kern ein wechselndes Magnetfeld. Dieses Feld durchsetzt auch die Sekundärwicklung und <b>induziert</b> dort eine Spannung. Entscheidend ist das Verhältnis der Windungszahlen: Doppelt so viele Windungen bedeuten doppelte Spannung – aber nur den halben Strom, denn die Leistung bleibt (abzüglich Verlusten) gleich.</p>
        <p class="merke">Ein Transformator arbeitet nur mit <b>Wechselspannung</b>. Bei Gleichspannung ändert sich das Magnetfeld nicht, es wird nichts induziert, und die Primärwicklung wirkt nur noch als kleiner Widerstand – sie brennt durch.</p>
        <p>Weil Primär- und Sekundärseite <b>keine leitende Verbindung</b> haben, trennt ein Transformator die Stromkreise galvanisch. Das ist der Grund, warum klassische Netzteile sicher sind.</p>
        <p>Verluste entstehen durch den Drahtwiderstand (Kupferverluste), durch Ummagnetisierung und Wirbelströme (Eisenverluste) und durch Streufeld. Netztrafos erreichen 80–95 %, große Verteiltransformatoren über 99 %.</p>`,
      formeln: `
        <span class="formel">U₂ / U₁ = N₂ / N₁ &nbsp;&nbsp; (Spannungsübersetzung)</span>
        <span class="formel">I₂ / I₁ = N₁ / N₂ &nbsp;&nbsp; (Stromübersetzung – umgekehrt)</span>
        <span class="formel">P₁ ≈ P₂ &nbsp;&nbsp; (ideal; real P₂ = η · P₁)</span>
        <span class="formel">Widerstandsübersetzung: R₁ = (N₁/N₂)² · R₂</span>
        <span class="formel">U<sub>eff</sub> ≈ 4,44 · f · N · A · B̂ &nbsp;&nbsp; (Transformatorhauptgleichung)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th></tr>
          <tr><td>Nennleistung</td><td>in VA (Scheinleistung)</td></tr>
          <tr><td>Übersetzungsverhältnis</td><td>N₁ : N₂, z. B. 230 V : 12 V</td></tr>
          <tr><td>Leerlaufspannung</td><td>liegt ohne Last höher als die Nennspannung</td></tr>
          <tr><td>Kurzschlussspannung</td><td>Maß für den Innenwiderstand</td></tr>
          <tr><td>Schutzklasse</td><td>z. B. „sicherheitsgetrennt“ für Spielzeug und Medizintechnik</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Netzteile</b>: 230 V auf eine ungefährliche Kleinspannung</li>
          <li><b>Stromversorgungsnetz</b>: Hochspannung für den Transport, Niederspannung beim Verbraucher</li>
          <li><b>Galvanische Trennung</b> in Medizingeräten und beim Arbeiten an Netzgeräten</li>
          <li><b>Anpassung</b> von Lautsprechern, Antennen und Röhrenverstärkern (Impedanzwandlung)</li>
          <li><b>Messwandler</b>: Strom- und Spannungswandler in der Energietechnik</li>
          <li><b>Zündtrafo</b>, Schweißtrafo, Induktionsherd</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Dioden und Elko:</b> der klassische Aufbau eines Netzteils – Trafo, Gleichrichter, Siebelko.</li>
          <li><b>Mit Sicherung:</b> gehört primärseitig immer dazu; ein Windungsschluss zieht sonst sehr hohe Ströme.</li>
          <li><b>Mit Schalter oder Relais:</b> Beim Einschalten eines Ringkerntrafos fließt kurz ein Vielfaches des Nennstroms – deshalb Einschaltstrombegrenzer (NTC).</li>
          <li><b>Mit MOSFET und Ferritkern:</b> ein Schaltnetzteil; die hohe Frequenz macht den Kern winzig.</li>
          <li><b>Verwandte:</b> Spule (eine Wicklung), Übertrager für Signale, Optokoppler (Trennung ohne Magnetfeld).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Spannung hoch oder herunter setzen',
      beschreibung: 'Ändere die Windungszahlen und sieh, wie Spannung und Strom auf der Sekundärseite gegenläufig reagieren. Die Leistung bleibt – abzüglich der Verluste – gleich. <i>Zeitlupe 100×.</i>',
      viewBox: '0 0 800 430',
      regler: [
        { id: 'N1', label: 'Windungen primär N₁', min: 100, max: 2000, schritt: 10, wert: 1000, format: v => String(Math.round(v)) },
        { id: 'N2', label: 'Windungen sekundär N₂', min: 10, max: 2000, schritt: 10, wert: 52, format: v => String(Math.round(v)) },
        { id: 'RL', label: 'Lastwiderstand', min: 2, max: 200, schritt: 1, wert: 12, einheit: 'Ω' },
      ],
      setup(c) {
        const s = c.svg;
        BT.zweipol(s, 'quelle', 70, 130, 70, 290, { wechsel: true, hilfe: [BT.T('Netz 230 V~', 'Mains 230 V AC'), ''],
          hilfeText: BT.T('Wechselspannung 230 V mit 50 Hz. Nur sie erzeugt im Kern ein wechselndes Magnetfeld.',
            'Alternating voltage of 230 V at 50 Hz. Only this creates a changing magnetic field in the core.') });
        BT.text(s, 30, 215, '230 V~', 'beschr');
        BT.draht(s, [[70, 130], [70, 80], [240, 80]]);
        BT.draht(s, [[70, 290], [70, 340], [240, 340]]);
        // Kern
        BT.el(s, 'rect', { x: 360, y: 60, width: 26, height: 300, class: 'metall' });
        BT.el(s, 'rect', { x: 414, y: 60, width: 26, height: 300, class: 'metall' });
        BT.hilfe(BT.treffer(s, 355, 55, 90, 310), BT.T('Eisenkern', 'Iron core'),
          BT.T('Geschichtete, gegeneinander isolierte Bleche. Sie führen das Magnetfeld von der einen Wicklung zur anderen und unterdrücken Wirbelströme.',
            'Laminated sheets, insulated from each other. They guide the magnetic field from one winding to the other and suppress eddy currents.'));
        c.feld = BT.el(s, 'g', { class: 'deko' });
        for (let i = 0; i < 3; i++) BT.el(c.feld, 'ellipse', { cx: 400, cy: 210, rx: 26 + i * 9, ry: 120 + i * 12, class: 'magnetlinie', 'stroke-dasharray': '10 8' });
        // Wicklungen
        c.prim = BT.el(s, 'g'); c.sek = BT.el(s, 'g');
        BT.draht(s, [[240, 80], [300, 80]]); BT.draht(s, [[240, 340], [300, 340]]);
        BT.draht(s, [[460, 80], [560, 80], [560, 140]]);
        BT.draht(s, [[460, 340], [560, 340], [560, 280]]);
        BT.zweipol(s, 'R', 560, 140, 560, 280, { halb: 36, hilfe: [BT.T('Last', 'Load'), ''],
          hilfeText: () => BT.T(`R_L = ${BT.fmt(c.p.RL, 'Ω')}. Sie bestimmt, wie viel Strom sekundär fließt – und damit, wie viel primär nachfließen muss.`,
            `R_L = ${BT.fmt(c.p.RL, 'Ω')}. It sets how much current flows on the secondary side – and therefore how much has to flow on the primary side.`) });
        c.u1 = BT.text(s, 300, 50, '', 'klein-beschr');
        c.u2 = BT.text(s, 500, 50, '', 'klein-beschr');
        c.f1 = new BT.Fluss(s, 'M70,290 L70,340 L300,340 L300,80 L70,80 L70,130', 24);
        c.f2 = new BT.Fluss(s, 'M460,340 L560,340 L560,280 L560,140 L560,80 L460,80 L460,340', 20);
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 370, b: 680, h: 60, spanne: 0.06, ymin: -350, ymax: 350, ymaxText: '+350 V', yminText: '−350 V',
          kurven: [{ klasse: 'kurve2', name: BT.T('primär', 'primary') }, { klasse: 'kurve1', name: BT.T('sekundär', 'secondary') }] });
      },
      aenderung(c) {
        const zeichneSpule = (g, x, n, farbe) => {
          g.innerHTML = '';
          const windungen = BT.clamp(Math.round(n / 110), 3, 18);
          for (let i = 0; i < windungen; i++) {
            const y = 80 + i * (260 / windungen);
            BT.el(g, 'path', { d: `M ${x} ${y} C ${x + 40} ${y - 6}, ${x + 40} ${y + 20}, ${x} ${y + 260 / windungen}`,
              class: 'draht', style: 'stroke:#b45309;stroke-width:3.4;fill:none' });
          }
          // Anschlüsse der Wicklung bekanntgeben, damit die Leitungen daran enden dürfen
          BT.anschluss(g, x, 80); BT.anschluss(g, x, 340);
        };
        zeichneSpule(c.prim, 300, c.p.N1);
        zeichneSpule(c.sek, 460, c.p.N2);
        BT.hilfe(BT.treffer(c.prim, 290, 70, 60, 290), BT.T('Primärwicklung', 'Primary winding'),
          () => BT.T(`${Math.round(c.p.N1)} Windungen. Sie erzeugt das Magnetfeld; die Zeichnung zeigt nur sinnbildlich wenige Windungen.`,
            `${Math.round(c.p.N1)} turns. It creates the magnetic field; the drawing only shows a few turns symbolically.`));
        BT.hilfe(BT.treffer(c.sek, 450, 70, 60, 290), BT.T('Sekundärwicklung', 'Secondary winding'),
          () => BT.T(`${Math.round(c.p.N2)} Windungen. Hier wird die Spannung induziert: U₂ = U₁ · N₂/N₁ = ${BT.fmt(c.U2, 'V')}.`,
            `${Math.round(c.p.N2)} turns. The voltage is induced here: U₂ = U₁ · N₂/N₁ = ${BT.fmt(c.U2, 'V')}.`));
      },
      update(c, dt) {
        const ue = c.p.N2 / c.p.N1, U1 = 230;
        const U2 = U1 * ue, I2 = U2 / c.p.RL, I1 = I2 * ue;
        const P2 = U2 * I2, eta = 0.9, P1 = P2 / eta;
        c.U2 = U2;
        const phase = 2 * Math.PI * 50 * c.t / 100;
        c.graph.add(c.t, [325 * Math.sin(phase), U2 * Math.SQRT2 * Math.sin(phase)]);
        c.feld.setAttribute('opacity', (0.35 + 0.3 * Math.abs(Math.sin(phase))).toFixed(2));
        c.feld.querySelectorAll('ellipse').forEach((e, k) => e.setAttribute('stroke-dashoffset', (-c.t * 60 - k * 6).toFixed(1)));
        c.f1.setV(BT.vAusStrom(I1, 0.1) * Math.sign(Math.cos(phase)));
        c.f2.setV(BT.vAusStrom(I2, 0.1) * Math.sign(Math.cos(phase)));
        c.f1.step(dt); c.f2.step(dt);
        BT.setText(c.u1, 'U₁ = 230 V');
        BT.setText(c.u2, 'U₂ = ' + BT.fmt(U2, 'V'));
        c.anzeige(BT.T('Übersetzung N₁ : N₂', 'Ratio N₁ : N₂'), Math.round(c.p.N1) + ' : ' + Math.round(c.p.N2));
        c.anzeige(BT.T('Sekundärspannung U₂', 'Secondary voltage U₂'), BT.fmt(U2, 'V'));
        c.anzeige(BT.T('Sekundärstrom I₂', 'Secondary current I₂'), BT.fmt(I2, 'A'));
        c.anzeige(BT.T('Primärstrom I₁', 'Primary current I₁'), BT.fmt(I1, 'A'));
        c.anzeige(BT.T('Leistung sekundär', 'Power, secondary'), BT.fmt(P2, 'W'));
        c.anzeige(BT.T('Leistung primär (η = 90 %)', 'Power, primary (η = 90 %)'), BT.fmt(P1, 'W'));
        c.anzeige(BT.T('Art', 'Type'), U2 > 230 ? BT.T('Aufwärtstrafo', 'step-up transformer') : BT.T('Abwärtstrafo', 'step-down transformer'));
      },
    }],
  });
})();
