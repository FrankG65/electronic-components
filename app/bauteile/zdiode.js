/* Bauteil: Z-Diode */
(() => {
  const RZ = 5; // differentieller Widerstand im Durchbruch (Ω)

  BT.register({
    id: 'zdiode',
    name: 'Z-Diode',
    kurz: 'Eine Diode, die in Sperrrichtung bei einer genau festgelegten Spannung leitet – ideal zum Stabilisieren.',
    symbol(svg) {
      BT.zweipol(svg, 'Z', 15, 50, 145, 50, { halb: 28 });
      BT.text(svg, 50, 30, 'A', 'beschr'); BT.text(svg, 110, 30, 'K', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Aufgebaut wie eine normale Siliziumdiode (PN-Übergang), aber <b>sehr hoch dotiert</b>. Dadurch ist die Sperrschicht extrem dünn und das elektrische Feld darin sehr stark. Die <b>Durchbruchspannung U<sub>Z</sub></b> wird über die Dotierung exakt eingestellt – erhältlich in den Stufen der E24-Reihe von ≈ 2,4 V bis über 200 V (z.&nbsp;B. ZPD 5,1 oder BZX55C5V1).</p>
        <p>Benannt nach dem Physiker Clarence Zener. Gehäuse meist Glas (DO-35) mit Kathodenring oder SMD.</p>`,
      funktion: `
        <p><b>In Durchlassrichtung</b> verhält sich eine Z-Diode wie eine normale Diode (≈ 0,7 V).</p>
        <p><b>In Sperrrichtung</b> sperrt sie zunächst. Erreicht die Spannung U<sub>Z</sub>, „bricht“ sie kontrolliert durch – ohne Schaden, solange die Verlustleistung eingehalten wird. Ab dann steigt der Strom sehr steil an, während die Spannung fast konstant bleibt. Zwei physikalische Effekte:</p>
        <ul>
          <li><b>Zener-Effekt</b> (U<sub>Z</sub> &lt; ≈ 5 V): Das starke Feld reißt Elektronen direkt aus ihren Bindungen (Tunneleffekt). Temperaturkoeffizient negativ.</li>
          <li><b>Lawinen-Effekt</b> (U<sub>Z</sub> &gt; ≈ 5 V): Beschleunigte Elektronen schlagen weitere Elektronen frei – eine Lawine. Temperaturkoeffizient positiv.</li>
        </ul>
        <p class="merke">Um 5–6 V heben sich beide Temperatureffekte nahezu auf – deshalb sind 5,1-V- bis 6,2-V-Z-Dioden besonders temperaturstabil.</p>
        <p>Die Z-Diode wird daher immer <b>in Sperrrichtung</b> und <b>mit Vorwiderstand</b> betrieben: Steigt die Eingangsspannung, nimmt die Z-Diode mehr Strom auf; der zusätzliche Spannungsabfall entsteht am Vorwiderstand – am Ausgang bleibt U<sub>Z</sub>.</p>`,
      formeln: `
        <span class="formel">R<sub>V</sub> = (U<sub>E</sub> − U<sub>Z</sub>) / (I<sub>Z</sub> + I<sub>L</sub>)</span>
        <span class="formel">P<sub>Z</sub> = U<sub>Z</sub> · I<sub>Z</sub> ≤ P<sub>tot</sub></span>
        <span class="formel">r<sub>Z</sub> = ΔU<sub>Z</sub> / ΔI<sub>Z</sub> &nbsp;&nbsp; (differentieller Widerstand, wenige Ω)</span>
        <span class="formel">Stabilisierungsfaktor ≈ R<sub>V</sub> / r<sub>Z</sub> &nbsp;&nbsp; (wie stark Eingangsschwankungen gedämpft werden)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>Beispiel ZPD 5,1</th></tr>
          <tr><td>U<sub>Z</sub></td><td>Z-Spannung bei Prüfstrom</td><td>5,1 V ± 5 %</td></tr>
          <tr><td>I<sub>Z,min</sub></td><td>Mindeststrom für sauberes Stabilisieren</td><td>≈ 1 … 5 mA</td></tr>
          <tr><td>P<sub>tot</sub></td><td>maximale Verlustleistung</td><td>0,5 W</td></tr>
          <tr><td>r<sub>Z</sub></td><td>differentieller Widerstand</td><td>≈ 5 … 60 Ω</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Einfache Spannungsstabilisierung</b> für kleine Ströme</li>
          <li><b>Referenzspannung</b> für Messschaltungen und Spannungsregler</li>
          <li><b>Überspannungsschutz</b> von Eingängen (Begrenzerschaltung)</li>
          <li><b>Pegelverschiebung</b>, Spannungsüberwachung (z.&nbsp;B. Batterie-Unterspannung)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Widerstand:</b> Ohne Vorwiderstand gibt es keine Stabilisierung, sondern nur einen Kurzschluss oberhalb von U<sub>Z</sub>.</li>
          <li><b>Mit Last:</b> Je mehr Strom die Last zieht, desto weniger bleibt für die Z-Diode. Fällt I<sub>Z</sub> auf null, bricht die Ausgangsspannung ein (in der Animation ausprobieren!).</li>
          <li><b>Mit Kondensator:</b> Ein Kondensator am Ausgang glättet zusätzlich; zusammen mit Gleichrichter-Dioden entsteht ein einfaches Netzteil.</li>
          <li><b>Mit Transistor:</b> Z-Diode an der Basis + Transistor als Emitterfolger = Längsregler für größere Ströme (U<sub>aus</sub> ≈ U<sub>Z</sub> − 0,7 V).</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Spannungsstabilisierung mit Z-Diode',
        beschreibung: 'Die Eingangsspannung kann schwanken („Brummen“), die Z-Diode hält die Ausgangsspannung trotzdem fast konstant. Der Überschuss fällt am Vorwiderstand ab. Vergrößere die Last (kleiner R_L), bis die Stabilisierung zusammenbricht.',
        viewBox: '0 0 800 500',
        regler: [
          { id: 'Uz', label: 'Z-Spannung U_Z', typ: 'auswahl', wert: '5.1', optionen: [['3.3', '3,3 V'], ['5.1', '5,1 V'], ['9.1', '9,1 V']] },
          { id: 'Ue', label: 'Eingangsspannung U_E', min: 0, max: 20, schritt: 0.1, wert: 12, einheit: 'V' },
          { id: 'brumm', label: 'Brummen (Schwankung ±2 V)', typ: 'schalter', wert: true, an: 'Ein', aus: 'Aus' },
          { id: 'Rv', label: 'Vorwiderstand R_V', min: 100, max: 1000, schritt: 10, wert: 330, einheit: 'Ω' },
          { id: 'RL', label: 'Lastwiderstand R_L', min: 100, max: 5000, schritt: 10, wert: 1000, einheit: 'Ω' },
        ],
        setup(c) {
          const s = c.svg;
          BT.zweipol(s, 'quelle', 70, 80, 70, 280, { hilfe: ['Eingangsspannung U_E', ''], hilfeText: 'Ungeregelte Spannung, z. B. aus einem Netzteil. Mit „Brummen“ schwankt sie um ±2 V – wie bei einer schlecht geglätteten Gleichspannung.' });
          c.ueText = BT.text(s, 30, 185, '', 'beschr');
          BT.text(s, 30, 207, 'U_E', 'klein-beschr'); // neben der Quelle, nicht auf der unteren Leitung
          BT.draht(s, [[70, 80], [70, 50], [140, 50]]);
          BT.zweipol(s, 'R', 140, 50, 300, 50, { halb: 36, hilfe: ['Vorwiderstand R_V', ''], hilfeText: () => BT.T(`R_V = ${BT.fmt(c.p.Rv, 'Ω')}. An ihm fällt die überschüssige Spannung U_E − U_Z ab. Ohne ihn gäbe es keine Stabilisierung, sondern einen Kurzschluss.`, `R_V = ${BT.fmt(c.p.Rv, 'Ω')}. The excess voltage U_E − U_Z drops across it. Without it there would be no regulation, just a short circuit.`) }); BT.text(s, 220, 35, 'R_V', 'beschr');
          c.urvText = BT.text(s, 220, 85, '', 'klein-beschr');
          BT.draht(s, [[300, 50], [560, 50], [560, 90]]);
          BT.draht(s, [[380, 50], [380, 90]]); BT.knoten(s, 380, 50); BT.knoten(s, 380, 300);
          BT.zweipol(s, 'Z', 380, 270, 380, 90, { halb: 26, hilfeText: () => BT.T(`U_Z = ${String(c.p.Uz).replace('.', ',')} V. Eingebaut in Sperrrichtung (Strich oben, zum Pluspol). Sie nimmt genau so viel Strom auf, dass am Ausgang U_Z bleibt.`, `U_Z = ${c.p.Uz} V. Installed in reverse direction (bar at the top, towards plus). It takes exactly as much current as needed to keep U_Z at the output.`) }); BT.text(s, 345, 185, 'Z', 'beschr', 'end');
          BT.zweipol(s, 'R', 560, 90, 560, 270, { halb: 40, hilfe: ['Lastwiderstand R_L', ''], hilfeText: () => BT.T(`R_L = ${BT.fmt(c.p.RL, 'Ω')}. Steht für das Gerät, das versorgt wird. Je kleiner R_L, desto mehr Strom zieht es – bleibt für die Z-Diode nichts übrig, bricht die Spannung ein.`, `R_L = ${BT.fmt(c.p.RL, 'Ω')}. Represents the device being supplied. The smaller R_L, the more current it draws – if nothing is left for the Zener diode, the voltage collapses.`) }); BT.text(s, 595, 185, 'R_L', 'beschr', 'start');
          BT.draht(s, [[560, 270], [560, 300], [70, 300], [70, 280]]); BT.draht(s, [[380, 270], [380, 300]]);
          // Spannungsanzeige
          BT.hilfe(BT.el(s, 'rect', { x: 640, y: 120, width: 130, height: 60, rx: 8, class: 'graph-flaeche' }), 'Voltmeter', 'Zeigt die stabilisierte Ausgangsspannung an der Last.');
          BT.text(s, 705, 140, 'U_aus', 'klein-beschr');
          c.uaText = BT.text(s, 705, 168, '', 'gross-beschr');
          c.fE = new BT.Fluss(s, 'M70,300 L380,300', 10);
          c.fZ = new BT.Fluss(s, 'M380,300 L380,50', 9);
          c.fL = new BT.Fluss(s, 'M380,300 L560,300 L560,50 L380,50', 18);
          c.fO = new BT.Fluss(s, 'M380,50 L70,50 L70,80', 10);
          c.izText = BT.text(s, 345, 230, '', 'klein-beschr', 'end');
          c.ilText = BT.text(s, 595, 230, '', 'klein-beschr', 'start');
          c.graph = new BT.Zeitgraph(s, { x: 80, y: 360, b: 420, h: 120, spanne: 4, ymin: 0, ymax: 22, ymaxText: '22 V', yminText: '0',
            kurven: [{ klasse: 'kurve2', name: 'U_E' }, { klasse: 'kurve1', name: 'U_aus' }] });
          // xmax wird je nach U_Z nachgeführt, damit die Kurve nicht an der Oberkante „klebt“.
          c.kl = new BT.Kennlinie(s, { x: 580, y: 360, b: 190, h: 120, xmin: 0, xmax: 5.4, ymin: 0, ymax: 60, xname: 'Sperrspannung in V', yname: 'I in mA', titel: 'Z-Kennlinie', fn: u => 0 });
        },
        update(c, dt) {
          const Uz = parseFloat(c.p.Uz), { Rv, RL } = c.p;
          const Ue = Math.max(0, c.p.Ue + (c.p.brumm ? 2 * Math.sin(2 * Math.PI * 1.2 * c.t) : 0));
          let Ua = (Ue / Rv) / (1 / Rv + 1 / RL);
          let Iz = 0;
          if (Ua > Uz) { Ua = (Ue / Rv + Uz / RZ) / (1 / Rv + 1 / RL + 1 / RZ); Iz = (Ua - Uz) / RZ; }
          const IL = Ua / RL, Ie = Iz + IL;
          if (c._uz !== Uz) { c._uz = Uz; c.kl.xmax = Uz + 0.5; c.kl.setFn(u => u > Uz ? (u - Uz) / RZ * 1000 : 0); }
          c.kl.setPunkt(Ua, Iz * 1000);
          BT.setText(c.ueText, BT.fmt(Ue, 'V', 3));
          BT.setText(c.uaText, BT.fmt(Ua, 'V', 3));
          BT.setText(c.urvText, 'U_RV = ' + BT.fmt(Ue - Ua, 'V', 3));
          BT.setText(c.izText, 'I_Z = ' + BT.fmt(Iz, 'A'));
          BT.setText(c.ilText, 'I_L = ' + BT.fmt(IL, 'A'));
          c.fE.setV(BT.vAusStrom(Ie, 1e-3)); c.fO.setV(BT.vAusStrom(Ie, 1e-3));
          c.fZ.setV(BT.vAusStrom(Iz, 1e-3)); c.fL.setV(BT.vAusStrom(IL, 1e-3));
          [c.fE, c.fZ, c.fL, c.fO].forEach(f => f.step(dt));
          c.graph.add(c.t, [Ue, Ua]);
          const stabil = Iz > 1e-3;
          c.anzeige('Ausgangsspannung', BT.fmt(Ua, 'V', 3));
          c.anzeige('Z-Strom I_Z', BT.fmt(Iz, 'A'), !stabil);
          c.anzeige('Laststrom I_L', BT.fmt(IL, 'A'));
          c.anzeige('Leistung Z-Diode', BT.fmt(Uz * Iz, 'W'), Uz * Iz > 0.5);
          c.anzeige('Zustand', stabil ? 'stabilisiert ✓' : 'nicht stabil (I_Z zu klein)', !stabil);
        },
      },
    ],
  });
})();
