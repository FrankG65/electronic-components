/* Bauteil: Netzteil (Transformator → Brückengleichrichter → Ladekondensator → Spannungsregler) */
(() => {
  const U2EFF = 12, UPEAK = U2EFF * Math.SQRT2, UF2 = 1.4;   // Trafo 12 V~, zwei Dioden in Reihe
  const UAUS = 5, DROPOUT = 2, IQ = 0.005;                  // 7805: 5 V, 2 V Mindestdifferenz, Eigenverbrauch
  const ZEITLUPE = 25;                                       // eine Netzperiode dauert hier 0,5 s

  BT.register({
    id: 'netzteil', name: 'Netzteil',
    kurz: 'Macht aus der Netzspannung eine kleine, stabile Gleichspannung: Trafo, Gleichrichter, Ladekondensator und Regler hintereinander.',
    suchwoerter: ['netzteil', 'netzgerät', 'trafonetzteil', 'linearnetzteil', 'steckernetzteil', 'schaltnetzteil', 'gleichspannung', 'restwelligkeit', 'brummspannung', 'siebung', '7805', 'dropout', 'psu', 'power supply'],
    symbol(svg) {
      // Umrichter nach DIN EN 60617: Quadrat mit Diagonale, Wechselspannung links oben, Gleichspannung rechts unten
      BT.el(svg, 'rect', { x: 50, y: 20, width: 60, height: 60, class: 'symbol' });
      BT.el(svg, 'line', { x1: 50, y1: 80, x2: 110, y2: 20, class: 'draht' });
      BT.text(svg, 66, 44, '~', 'gross-beschr');
      BT.el(svg, 'line', { x1: 86, y1: 62, x2: 102, y2: 62, class: 'draht' });
      BT.el(svg, 'line', { x1: 86, y1: 69, x2: 102, y2: 69, class: 'draht' });
      BT.draht(svg, [[14, 50], [50, 50]]);
      BT.draht(svg, [[110, 50], [146, 50]]);
    },
    abschnitte: {
      aufbau: `
        <p>Ein <b>Netzteil</b> (auch Netzgerät) versorgt eine Schaltung aus der Steckdose. Fast alle Elektronik braucht eine <b>kleine, gleichmäßige Gleichspannung</b> – 5 V für einen <a href="#mikrocontroller">Mikrocontroller</a>, 12 V für ein Relais –, die Steckdose liefert aber 230 V Wechselspannung mit 50 Hz. Das klassische <b>Trafonetzteil</b> (auch Linearnetzteil) erledigt das in vier Stufen, die man auf jeder Platine wiedererkennt:</p>
        <ol>
          <li><b><a href="#transformator">Transformator</a></b>: setzt die Netzspannung auf eine kleine Wechselspannung herab (hier 230 V~ → 12 V~) und trennt die Schaltung <b>galvanisch</b> vom Netz – es gibt keine leitende Verbindung zur Steckdose, nur eine magnetische.</li>
          <li><b><a href="#brueckengleichrichter">Brückengleichrichter</a></b>: vier <a href="#diode">Dioden</a> klappen die negativen Halbwellen nach oben. Heraus kommen lauter positive „Buckel“ – eine pulsierende Gleichspannung.</li>
          <li><b>Ladekondensator</b> (ein großer <a href="#elko">Elko</a>, auch Siebkondensator): lädt sich in den Spitzen auf und überbrückt die Täler. Übrig bleibt eine Gleichspannung mit einer kleinen Sägezahn-Schwankung, der <b>Restwelligkeit</b> (Brummspannung).</li>
          <li><b><a href="#spannungsregler">Spannungsregler</a></b> (z.&nbsp;B. 7805): bügelt die Restwelligkeit glatt und liefert unabhängig von Last und Netzschwankungen genau 5 V. Kleine Kondensatoren an seinem Ein- und Ausgang verhindern, dass er schwingt.</li>
        </ol>
        <p>Dazu kommen eine <a href="#sicherung">Sicherung</a> auf der Netzseite, oft ein <a href="#varistor">Varistor</a> gegen Spannungsspitzen und eine LED als Betriebsanzeige.</p>`,
      funktion: `
        <p><b>Stufe 1 – Trafo:</b> Aus 230 V Effektivwert (Scheitelwert 325 V) werden 12 V Effektivwert, also ein Scheitelwert von 12 V · √2 ≈ 17 V. Die Angabe auf dem Typenschild gilt bei Nennlast; im Leerlauf liefert ein kleiner Trafo oft 10 bis 20 % mehr.</p>
        <p><b>Stufe 2 – Gleichrichter:</b> In jeder Halbwelle leiten zwei diagonal gegenüberliegende Dioden. Weil der Strom immer durch zwei Dioden fließt, gehen etwa 1,4 V verloren – die Buckel erreichen rund 15,6 V. Sie kommen mit 100 Hz, doppelt so oft wie die Netzfrequenz.</p>
        <p><b>Stufe 3 – Ladekondensator:</b> Nur ganz kurz an jeder Spitze, solange die Buckelspannung höher ist als die Kondensatorspannung, leiten die Dioden und laden den Elko nach. In der übrigen Zeit liefert allein der Kondensator den Strom und entlädt sich dabei langsam. Je größer der Laststrom und je kleiner der Kondensator, desto tiefer sinkt die Spannung bis zur nächsten Spitze: Die Restwelligkeit wächst. Weil die ganze Ladung in diesen kurzen Momenten nachfließen muss, sind die <b>Ladestromspitzen</b> in den Dioden ein Vielfaches des Laststroms.</p>
        <p><b>Stufe 4 – Regler:</b> Der 7805 hält seinen Ausgang auf 5 V, solange sein Eingang mindestens etwa 2 V höher liegt (Dropout). Die Restwelligkeit stört ihn also nicht – <b>solange das tiefste Tal der Kondensatorspannung über 7 V bleibt</b>. Rutscht es darunter, kann der Regler nicht mehr nachregeln: Im Takt von 100 Hz bricht der Ausgang kurz ein, das Gerät brummt oder der Mikrocontroller startet neu.</p>
        <p class="merke">Dimensionierungsregel: Der <b>tiefste Punkt</b> der Spannung am Ladekondensator muss über U<sub>aus</sub> + U<sub>Dropout</sub> bleiben – auch bei Unterspannung im Netz (−10 %) und größtem Laststrom. Daraus folgt die Größe des Kondensators: C ≥ I / (100 Hz · ΔU).</p>
        <p><b>Schaltnetzteil zum Vergleich:</b> Heute sind die meisten Netzteile – Handy-Ladegeräte, PC-Netzteile, USB-Steckernetzteile – <a href="#schaltregler">Schaltnetzteile</a>. Sie richten die Netzspannung <i>zuerst</i> gleich (≈ 325 V Gleichspannung), zerhacken sie dann mit einem <a href="#mosfet">MOSFET</a> mit 50 bis 500 kHz und übertragen sie über einen winzigen Ferrit-Trafo. Weil der Trafo umso kleiner sein darf, je höher die Frequenz ist, wiegt ein 60-W-Schaltnetzteil nur rund 150 g statt über ein Kilogramm. Geregelt wird über einen <a href="#tl431">TL431</a> und einen <a href="#optokoppler">Optokoppler</a>, der Wirkungsgrad liegt bei 85 bis 95 % statt 40 bis 60 %. Der Preis: Sie sind aufwendiger, erzeugen hochfrequente Störungen und haben eine Restwelligkeit im Kilohertzbereich. Für empfindliche Audio- und Messtechnik nimmt man deshalb bis heute gern das Trafonetzteil.</p>`,
      formeln: `
        <span class="formel">Û<sub>2</sub> = U<sub>2,eff</sub> · √2 &nbsp;&nbsp; (12 V~ → 17,0 V Scheitelwert)</span>
        <span class="formel">U<sub>C,max</sub> ≈ Û<sub>2</sub> − 2 · U<sub>F</sub> ≈ 17,0 V − 1,4 V = 15,6 V</span>
        <span class="formel">ΔU<sub>Brumm</sub> ≈ I<sub>Last</sub> / (2 · f<sub>Netz</sub> · C) = I<sub>Last</sub> / (100 Hz · C)</span>
        <span class="formel">U<sub>C,min</sub> = U<sub>C,max</sub> − ΔU<sub>Brumm</sub> ≥ U<sub>aus</sub> + U<sub>Dropout</sub> = 7 V</span>
        <span class="formel">C<sub>min</sub> = I<sub>Last</sub> / (100 Hz · (U<sub>C,max</sub> − 7 V))</span>
        <span class="formel">P<sub>Regler</sub> ≈ (U<sub>C,Mittel</sub> − U<sub>aus</sub>) · I<sub>Last</sub> &nbsp;&nbsp; η ≈ U<sub>aus</sub> / U<sub>C,Mittel</sub></span>
        <p>Beispiel: 1 A Laststrom, U<sub>C,max</sub> = 15,6 V → C<sub>min</sub> = 1 A / (100 Hz · 8,6 V) ≈ 1160 µF. Mit Reserve für Netzunterspannung und Elko-Toleranz (−20 %) wählt man 2200 µF.</p>
        <table>
          <tr><th>Stufe</th><th>Typisches Bauteil (5 V / 1 A)</th><th>Worauf es ankommt</th></tr>
          <tr><td>Trafo</td><td>230 V / 12 V, 18 VA, z.&nbsp;B. Block VB 18/1/12</td><td>Leistung ≈ 1,5 … 1,8 × Gleichstromleistung wegen der Ladestromspitzen</td></tr>
          <tr><td>Gleichrichter</td><td>B80C1500 oder 4 × 1N4007</td><td>Sperrspannung ≥ 1,5 × Û<sub>2</sub>, Stoßstrom beim Einschalten</td></tr>
          <tr><td>Ladekondensator</td><td>2200 µF / 25 V (Elko)</td><td>Spannungsfestigkeit &gt; Leerlaufspannung, Brummstrombelastbarkeit</td></tr>
          <tr><td>Regler</td><td>7805 im TO‑220 mit Kühlkörper</td><td>Dropout 2 V, Verlustleistung ≈ 6 … 8 W bei 1 A</td></tr>
          <tr><td>Kleinkondensatoren</td><td>330 nF am Eingang, 100 nF … 10 µF am Ausgang</td><td>direkt an den Reglerbeinen</td></tr>
        </table>
        <table>
          <tr><th>Vergleich</th><th>Trafonetzteil 5 V / 1 A</th><th>Schaltnetzteil 5 V / 1 A</th></tr>
          <tr><td>Wirkungsgrad</td><td>≈ 35 … 50 %</td><td>≈ 80 … 90 %</td></tr>
          <tr><td>Leerlaufverlust</td><td>≈ 1 … 2 W (Trafo)</td><td>&lt; 0,1 W</td></tr>
          <tr><td>Gewicht</td><td>≈ 400 g</td><td>≈ 50 g</td></tr>
          <tr><td>Restwelligkeit am Ausgang</td><td>≈ 1 mV, 100 Hz</td><td>≈ 20 … 50 mV, 50 … 200 kHz</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: ideale Dioden mit zusammen 1,4 V, kein Innenwiderstand des Trafos, 7805 mit 2 V Dropout und 5 mA Eigenverbrauch; die Last ist ein Widerstand, der bei 5 V den eingestellten Strom zieht. Zeitlupe 25×.</p>`,
      anwendungen: `
        <ul>
          <li><b>Labornetzgeräte</b> und Audio-Verstärker, bei denen geringes Rauschen wichtiger ist als Gewicht und Wirkungsgrad</li>
          <li><b>Steckernetzteile</b> älterer Bauart (schwerer „Klotz“ an der Steckdose) – heute fast überall durch Schaltnetzteile ersetzt</li>
          <li><b>Versorgung von Steuerungen</b> in Heizungen, Waschmaschinen und Industrieanlagen: robust, einfach, störarm</li>
          <li><b>Bastel- und Lernschaltungen</b>: Jede Stufe lässt sich einzeln messen und verstehen</li>
          <li><b>Nachregelung</b>: Selbst hinter Schaltnetzteilen sitzt oft noch ein Linearregler, der die hochfrequente Restwelligkeit für Analogteile wegfiltert</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#transformator">Transformator</a>:</b> Er bestimmt die Höhe der Spannung und sorgt für die Sicherheit (galvanische Trennung). Ist seine Spannung zu niedrig, reicht es nicht für Regler plus Dropout; ist sie zu hoch, verheizt der Regler unnötig viel.</li>
          <li><b>Mit <a href="#brueckengleichrichter">Brückengleichrichter</a>:</b> nutzt beide Halbwellen und verdoppelt damit die Brummfrequenz auf 100 Hz – der Ladekondensator darf dadurch halb so groß sein wie bei einer einzelnen Diode.</li>
          <li><b>Mit <a href="#elko">Elko</a>:</b> Der Ladekondensator entscheidet über die Restwelligkeit. Zu klein: Dropout und Brumm. Zu groß: riesige Einschaltstromspitze für Dioden und Sicherung.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a>:</b> unterdrückt die Restwelligkeit um den Faktor 1000 und mehr (≈ 60 … 70 dB), braucht aber 2 V Abstand und einen Kühlkörper.</li>
          <li><b>Mit <a href="#ntc">NTC</a> und <a href="#sicherung">Sicherung</a>:</b> Ein NTC als Einschaltstrombegrenzer bremst den Ladestromstoß, die träge Sicherung übersteht ihn.</li>
          <li><b>Mit <a href="#schaltregler">Schaltregler</a>:</b> Ersetzt man den 7805 durch einen Schaltregler, steigt der Wirkungsgrad stark; das ganze Schaltnetzteil geht noch einen Schritt weiter und spart auch den schweren Trafo.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Vom Netz zur stabilen Gleichspannung',
      beschreibung: 'Alle vier Stufen in einer Schaltung, darunter je ein Zeitdiagramm. Erhöhe den Laststrom oder verkleinere den Ladekondensator und beobachte, wie die Restwelligkeit wächst – bis ihr tiefster Punkt unter die Dropout-Grenze von 7 V rutscht und der Ausgang einbricht. Die Dioden leuchten nur, solange sie den Kondensator nachladen. <i>Zeitlupe 25×.</i>',
      viewBox: '0 0 800 490',
      regler: [
        { id: 'I', label: 'Laststrom', min: 0.05, max: 1, schritt: 0.01, wert: 0.5, einheit: 'A' },
        { id: 'C', label: 'Ladekondensator', min: 100, max: 4700, schritt: 10, wert: 1000, format: v => Math.round(v) + ' µF' },
      ],
      setup(c) {
        const s = c.svg;
        c.uc = 0; c.verlauf = [];
        const xl = 70, xr = 290, yp = 50, ym = 290, ya = 210;
        // --- Stufe 1: Netz und Trafo (sitzt in Leiterform zwischen den Diodenzweigen, so kreuzt sich nichts)
        BT.zweipol(s, 'quelle', 150, 100, 210, 100, { halb: 20, wechsel: true, hilfe: [BT.T('Netz 230 V~', 'Mains 230 V AC'), ''],
          hilfeText: BT.T('Steckdose: 230 V Effektivwert, Scheitelwert 325 V, 50 Hz. Sie ist nur magnetisch über den Trafo mit der übrigen Schaltung verbunden.',
            'Wall socket: 230 V RMS, peak 325 V, 50 Hz. It is only connected magnetically, through the transformer, to the rest of the circuit.') });
        BT.text(s, 180, 76, BT.T('① Netz 230 V~', '① mains 230 V AC'), 'klein-beschr');
        BT.draht(s, [[130, 180], [130, 100], [150, 100]]);
        BT.draht(s, [[210, 100], [230, 100], [230, 180]]);
        BT.zweipol(s, 'L', 130, 180, 230, 180, { halb: 35, hilfe: [BT.T('Primärwicklung', 'Primary winding'), ''],
          hilfeText: BT.T('Viele Windungen dünner Draht an 230 V. Sie erzeugt im Eisenkern ein magnetisches Wechselfeld.',
            'Many turns of thin wire on 230 V. It creates an alternating magnetic field in the iron core.') });
        BT.zweipol(s, 'L', xl + 60, ya, xr - 60, ya, { halb: 35, kern: 2, hilfe: [BT.T('Sekundärwicklung mit Eisenkern', 'Secondary winding with iron core'), ''],
          hilfeText: BT.T('Wenige Windungen dicker Draht: Das Magnetfeld induziert hier 12 V~ (Scheitelwert 17 V). Die beiden Striche sind der gemeinsame Eisenkern.',
            'A few turns of thick wire: the magnetic field induces 12 V AC here (peak 17 V). The two lines are the shared iron core.') });
        BT.text(s, 180, 246, BT.T('② Trafo 12 V~', '② transformer 12 V AC'), 'klein-beschr');
        BT.draht(s, [[xl, ya], [xl + 60, ya]]); BT.draht(s, [[xr - 60, ya], [xr, ya]]);
        // --- Stufe 2: Brückengleichrichter in Leiterform
        c.dioden = [];
        const lagen = [[xl, ya, xl, yp], [xr, ya, xr, yp], [xl, ym, xl, ya], [xr, ym, xr, ya]];
        lagen.forEach(([x1, y1, x2, y2], i) => {
          c.dioden.push(BT.zweipol(s, 'D', x1, y1, x2, y2, { halb: 22, hilfe: [BT.T(`Gleichrichterdiode D${i + 1}`, `Rectifier diode D${i + 1}`), ''],
            hilfeText: () => BT.T(`Leitet nur in Pfeilrichtung – und nur kurz an der Spitze jeder Halbwelle, solange die Trafospannung den Ladekondensator übertrifft. Gerade ${c.leitet && c.leitet.includes(i) ? 'leitend' : 'sperrend'}.`,
              `Conducts only in the direction of the arrow – and only briefly at the peak of each half-wave, while the transformer voltage exceeds the smoothing capacitor. Currently ${c.leitet && c.leitet.includes(i) ? 'conducting' : 'blocking'}.`) }));
        });
        BT.knoten(s, xl, ya); BT.knoten(s, xr, ya); BT.knoten(s, xr, yp); BT.knoten(s, xr, ym);
        BT.text(s, 180, 40, BT.T('③ Gleichrichter', '③ rectifier'), 'klein-beschr');
        BT.text(s, 310, 40, '+', 'beschr'); BT.text(s, 310, 312, '−', 'beschr');
        // --- Stufe 3: Ladekondensator
        BT.draht(s, [[xl, yp], [xr, yp], [360, yp], [420, yp]]);
        BT.draht(s, [[xl, ym], [xr, ym], [360, ym], [475, ym], [600, ym], [690, ym], [690, 250]]);
        c.kond = BT.zweipol(s, 'Cel', 360, yp, 360, ym, { halb: 30, hilfe: [BT.T('Ladekondensator (Elko)', 'Smoothing capacitor (electrolytic)'), ''],
          hilfeText: () => BT.T(`C = ${Math.round(c.p.C)} µF. Er wird an jeder Spitze nachgeladen und liefert dazwischen allein den Strom. Restwelligkeit ≈ I / (100 Hz · C) = ${BT.fmt(c.rippleTheorie, 'V')}.`,
            `C = ${Math.round(c.p.C)} µF. It is recharged at every peak and supplies the current on its own in between. Ripple ≈ I / (100 Hz · C) = ${BT.fmt(c.rippleTheorie, 'V')}.`) });
        BT.knoten(s, 360, yp); BT.knoten(s, 360, ym);
        BT.text(s, 342, 160, BT.T('④ U_C', '④ U_C'), 'klein-beschr', 'end');
        c.ucText = BT.text(s, 342, 180, '', 'klein-beschr', 'end');
        c.cText = BT.text(s, 380, 240, '', 'klein-beschr', 'start');
        // --- Stufe 4: Spannungsregler 7805
        c.regler = BT.block(s, 420, 30, 110, 90, '7805', { ein: ['links', 20 / 90], gnd: ['unten', 0.5], aus: ['rechts', 20 / 90] },
          { titel: BT.T('Spannungsregler 7805', 'Voltage regulator 7805'),
            hilfeText: () => BT.T(`Macht aus der welligen Kondensatorspannung feste 5 V – solange sein Eingang nie unter 7 V fällt. Tiefster Wert gerade: ${BT.fmt(c.ucMin, 'V')}. Er verheizt etwa ${BT.fmt(c.pRegler, 'W')}.`,
              `Turns the rippling capacitor voltage into a fixed 5 V – as long as its input never drops below 7 V. Lowest value right now: ${BT.fmt(c.ucMin, 'V')}. It dissipates about ${BT.fmt(c.pRegler, 'W')}.`) });
        c.zustand = BT.text(s, 475, 84, '', 'klein-beschr');
        BT.text(s, 428, 108, 'IN', 'klein-beschr', 'start'); BT.text(s, 522, 108, 'OUT', 'klein-beschr', 'end');
        BT.text(s, 475, 115, 'GND', 'klein-beschr');
        BT.draht(s, [c.regler.gnd, [475, ym]]);
        BT.knoten(s, 475, ym);
        BT.draht(s, [c.regler.aus, [600, yp], [690, yp], [690, 90]]);
        BT.zweipol(s, 'Cel', 600, yp, 600, ym, { halb: 22, hilfe: [BT.T('Ausgangskondensator', 'Output capacitor'), ''],
          hilfeText: BT.T('Einige µF direkt am Regler: Er fängt schnelle Laststöße ab und verhindert, dass der Regler schwingt.',
            'A few µF right at the regulator: it absorbs fast load steps and keeps the regulator from oscillating.') });
        BT.knoten(s, 600, yp); BT.knoten(s, 600, ym);
        BT.zweipol(s, 'R', 690, 90, 690, 250, { halb: 34, hilfe: [BT.T('Verbraucher', 'Load'), ''],
          hilfeText: () => BT.T(`Zieht bei 5 V ${BT.fmt(c.p.I, 'A')} – etwa ein Mikrocontroller mit Display. Gerade liegen ${BT.fmt(c.uaus, 'V')} an.`,
            `Draws ${BT.fmt(c.p.I, 'A')} at 5 V – a microcontroller with a display, say. It currently sees ${BT.fmt(c.uaus, 'V')}.`) });
        BT.text(s, 645, 30, BT.T('⑤ U_aus', '⑤ U_out'), 'klein-beschr');
        c.ausText = BT.text(s, 708, 175, '', 'beschr', 'start');
        c.warnung = BT.text(s, 400, 330, '', 'beschr');
        // --- Zeitdiagramme, eines je Stufe (Zeitlupe 25×: das Fenster zeigt zwei Netzperioden)
        const g = (i, titel, ymin, ymax, yminText, ymaxText, klasse, hilfe) => new BT.Zeitgraph(s, {
          x: 52 + i * 150, y: 362, b: 104, h: 96, spanne: 1, ymin, ymax, yminText, ymaxText, titel,
          kurven: [{ klasse }], hilfeTitel: titel, hilfe });
        c.g1 = g(0, BT.T('① Netz', '① mains'), -350, 350, '−350 V', '+350 V', 'kurve2',
          BT.T('Netzspannung: Sinus mit 325 V Scheitelwert (230 V effektiv), 50 Hz.', 'Mains voltage: sine wave with a peak of 325 V (230 V RMS), 50 Hz.'));
        c.g2 = g(1, BT.T('② Trafo', '② transformer'), -20, 20, '−20 V', '+20 V', 'kurve2',
          BT.T('Nach dem Trafo: dieselbe Form, aber nur 17 V Scheitelwert (12 V effektiv).', 'After the transformer: the same shape, but a peak of only 17 V (12 V RMS).'));
        c.g3 = g(2, BT.T('③ gleichgerichtet', '③ rectified'), 0, 20, '0 V', '20 V', 'kurve3',
          BT.T('Was die Brücke ohne Kondensator liefern würde: lauter positive Buckel mit 100 Hz, 1,4 V niedriger als die Trafospannung.', 'What the bridge would deliver without a capacitor: nothing but positive humps at 100 Hz, 1.4 V below the transformer voltage.'));
        c.g4 = g(3, BT.T('④ geglättet', '④ smoothed'), 0, 20, '0 V', '20 V', 'kurve1',
          () => BT.T(`Spannung am Ladekondensator: Sägezahn zwischen ${BT.fmt(c.ucMin, 'V')} und ${BT.fmt(c.ucMax, 'V')}. Die gestrichelte Linie ist die Dropout-Grenze des Reglers (7 V).`,
            `Voltage across the smoothing capacitor: a sawtooth between ${BT.fmt(c.ucMin, 'V')} and ${BT.fmt(c.ucMax, 'V')}. The dashed line is the regulator’s dropout limit (7 V).`));
        c.g5 = g(4, BT.T('⑤ geregelt', '⑤ regulated'), 0, 10, '0 V', '10 V', 'kurve1',
          () => BT.T(`Ausgang des 7805: ${c.einbruch ? 'bricht in jedem Tal ein, weil die Eingangsspannung unter 7 V fällt' : 'konstant 5 V, die Restwelligkeit ist verschwunden'}.`,
            `Output of the 7805: ${c.einbruch ? 'dips in every trough because the input falls below 7 V' : 'a constant 5 V, the ripple has gone'}.`));
        const y7 = c.g4.yp(UAUS + DROPOUT);
        BT.el(c.g4.g, 'line', { x1: c.g4.x, x2: c.g4.x + c.g4.b, y1: y7, y2: y7, class: 'kurve kurve2', style: 'stroke-width:1.5;stroke-dasharray:5 4' });
        BT.text(c.g4.g, c.g4.x + c.g4.b - 3, y7 + 13, '7 V', 'achse', 'end');
        for (let i = 0; i < 4; i++) BT.text(s, 52 + i * 150 + 104 + 23, 414, '→', 'beschr');
      },
      aenderung(c) {
        const C = c.p.C * 1e-6;
        c.rippleTheorie = (c.p.I + IQ) / (2 * 50 * C);
        BT.setText(c.cText, Math.round(c.p.C) + ' µF');
      },
      update(c, dt) {
        const C = c.p.C * 1e-6, n = 40, h = dt / ZEITLUPE / n;
        let u2 = 0, laedt = false;
        for (let k = 1; k <= n; k++) {
          const t = (c.t - dt + k * dt / n) / ZEITLUPE;
          u2 = UPEAK * Math.sin(2 * Math.PI * 50 * t);
          const buckel = Math.max(0, Math.abs(u2) - UF2);
          if (buckel >= c.uc) { c.uc = buckel; laedt = buckel > 0.5; }
          else {
            const ua = c.uc >= UAUS + DROPOUT ? UAUS : Math.max(0, c.uc - DROPOUT);
            const iEin = c.p.I * ua / UAUS + IQ;
            c.uc = Math.max(0, c.uc - iEin / C * h);
            laedt = false;
          }
        }
        const buckel = Math.max(0, Math.abs(u2) - UF2);
        c.uaus = c.uc >= UAUS + DROPOUT ? UAUS : Math.max(0, c.uc - DROPOUT);
        // Restwelligkeit über die letzte Netzperiode (0,5 s in Zeitlupe) messen
        c.verlauf.push([c.t, c.uc, c.uaus, (c.uc - c.uaus) * c.p.I * c.uaus / UAUS]);
        while (c.verlauf.length && c.verlauf[0][0] < c.t - 0.5) c.verlauf.shift();
        const werte = c.verlauf.map(v => v[1]);
        c.ucMin = Math.min(...werte); c.ucMax = Math.max(...werte);
        const ausMin = Math.min(...c.verlauf.map(v => v[2]));
        const ucMittel = werte.reduce((a, b) => a + b, 0) / werte.length;
        const eingeschwungen = c.t > 1.2;
        c.einbruch = eingeschwungen && ausMin < UAUS - 0.01;
        c.pRegler = c.verlauf.reduce((a, v) => a + v[3], 0) / c.verlauf.length;
        // Leitende Dioden hervorheben (nur während des Nachladens)
        c.leitet = laedt ? (u2 >= 0 ? [0, 3] : [1, 2]) : [];
        c.dioden.forEach((d, i) => {
          const an = c.leitet.includes(i);
          d.sym.querySelector('path').style.fill = an ? '#22c55e' : '';
          d.g.style.filter = an ? 'drop-shadow(0 0 6px #22c55e)' : 'none';
        });
        c.g1.add(c.t, [UPEAK / U2EFF * 230 * Math.sin(2 * Math.PI * 50 * c.t / ZEITLUPE)]);
        c.g2.add(c.t, [u2]);
        c.g3.add(c.t, [buckel]);
        c.g4.add(c.t, [c.uc]);
        c.g5.add(c.t, [c.uaus]);
        const dropout = c.uc < UAUS + DROPOUT;
        c.regler.rahmen.style.fill = c.einbruch || dropout ? 'rgba(234,179,8,.3)' : '';
        BT.setText(c.zustand, dropout || c.einbruch ? BT.T('Dropout', 'dropout') : BT.T('regelt', 'regulating'));
        BT.setText(c.ucText, BT.fmt(c.uc, 'V'));
        BT.setText(c.ausText, BT.fmt(c.uaus, 'V'));
        BT.setText(c.warnung, !eingeschwungen ? BT.T('Der Ladekondensator lädt sich auf …', 'The smoothing capacitor is charging …')
          : c.einbruch ? BT.T('Restwelligkeit zu groß: Das Tal fällt unter 7 V – der Ausgang bricht ein', 'Ripple too large: the trough falls below 7 V – the output dips')
            : BT.T('Tal über 7 V: Der Regler gleicht die Restwelligkeit vollständig aus', 'Trough above 7 V: the regulator fully evens out the ripple'));
        const cMin = (c.p.I + IQ) / (100 * (UPEAK - UF2 - UAUS - DROPOUT));
        c.anzeige(BT.T('Trafo (Scheitelwert)', 'Transformer (peak)'), BT.fmt(UPEAK, 'V'));
        c.anzeige(BT.T('Ladekondensator: Spitze', 'Smoothing capacitor: peak'), eingeschwungen ? BT.fmt(c.ucMax, 'V') : '…');
        c.anzeige(BT.T('Ladekondensator: tiefster Wert', 'Smoothing capacitor: lowest value'), eingeschwungen ? BT.fmt(c.ucMin, 'V') : '…', c.einbruch);
        c.anzeige(BT.T('Restwelligkeit gemessen', 'Ripple, measured'), eingeschwungen ? BT.fmt(c.ucMax - c.ucMin, 'V') : '…');
        c.anzeige(BT.T('Restwelligkeit nach Formel (Obergrenze)', 'Ripple from the formula (upper bound)'), c.rippleTheorie > UPEAK - UF2 ? '> ' + BT.fmt(UPEAK - UF2, 'V') : BT.fmt(c.rippleTheorie, 'V'));
        c.anzeige(BT.T('Dropout-Grenze (5 V + 2 V)', 'Dropout limit (5 V + 2 V)'), '7 V');
        c.anzeige(BT.T('Nötiger Ladekondensator', 'Smoothing capacitor needed'), Math.round(cMin * 1e6) + ' µF', cMin > C);
        c.anzeige(BT.T('Ausgang (tiefster Wert)', 'Output (lowest value)'), eingeschwungen ? BT.fmt(ausMin, 'V') : '…', c.einbruch);
        c.anzeige(BT.T('Wärme im Regler', 'Heat in the regulator'), BT.fmt(c.pRegler, 'W'));
        c.anzeige(BT.T('Wirkungsgrad ab Ladekondensator', 'Efficiency from the capacitor on'), Math.round(UAUS / Math.max(ucMittel, UAUS) * 100) + ' %');
      },
    }],
  });
})();
