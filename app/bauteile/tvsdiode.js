/* Bauteil: TVS-Diode (Suppressordiode) */
(() => {
  const UBR = 6.8, UCL = 10.5;   // Durchbruchspannung, Klemmspannung beim Nennstoßstrom
  BT.register({
    id: 'tvsdiode', name: 'TVS-Diode',
    kurz: 'Eine Schutzdiode, die Spannungsspitzen in Nanosekunden kurzschließt.',
    suchwoerter: ['suppressor', 'transil', 'esd', 'p6ke', 'überspannungsschutz', 'schutzdiode'],
    symbol(svg) {
      BT.draht(svg, [[15, 50], [50, 50]]); BT.draht(svg, [[110, 50], [145, 50]]);
      BT.el(svg, 'path', { d: 'M 50 26 L 80 50 L 50 74 Z', class: 'symbol' });
      BT.el(svg, 'path', { d: 'M 110 26 L 80 50 L 110 74 Z', class: 'symbol' });
      BT.el(svg, 'line', { x1: 80, y1: 22, x2: 80, y2: 78, class: 'draht dick' });
    },
    abschnitte: {
      aufbau: `
        <p>Eine TVS-Diode (<i>transient voltage suppressor</i>, auch Suppressor- oder Transildiode) ist im Kern eine <b>Z-Diode mit sehr großer Chipfläche</b>. Die große Fläche nimmt kurzzeitig viel Energie auf, ohne zu überhitzen.</p>
        <p>Es gibt sie <b>unidirektional</b> (ein PN-Übergang, für Gleichspannung) und <b>bidirektional</b> (zwei gegeneinander geschaltete Übergänge, für Wechselspannung und Datenleitungen). Das Schaltzeichen zeigt entsprechend ein oder zwei Dreiecke.</p>
        <p>Typenreihen: P6KE (600 W), 1.5KE (1500 W), SMBJ/SMAJ als SMD, dazu winzige ESD-Schutzdioden mit wenigen Pikofarad für USB und HDMI.</p>`,
      funktion: `
        <p>Im Normalbetrieb liegt die Betriebsspannung unterhalb der <b>Durchbruchspannung</b> – die TVS-Diode sperrt und zieht nur einen kleinen Leckstrom – bei Typen ab etwa 15 V Durchbruchspannung rund 1 µA, bei sehr niedrigen wie der P6KE6.8A bis zu 1 mA. Steigt die Spannung durch eine Störung darüber, bricht sie in <b>unter einer Nanosekunde</b> durch und leitet den Stoßstrom an der geschützten Schaltung vorbei. Die Spannung wird auf die <b>Klemmspannung</b> begrenzt – darüber kommt nichts an.</p>
        <p>Geprüft wird mit genormten Impulsen, etwa <b>8/20 µs</b> (Blitzsimulation) oder dem sehr kurzen ESD-Impuls nach IEC 61000-4-2, der eine Entladung über den menschlichen Körper nachbildet.</p>
        <p class="merke">Unterschied zum Varistor: Die TVS-Diode ist <b>schneller und präziser</b> und altert kaum, verträgt aber weniger Energie. Der Varistor schluckt mehr Joule, klemmt dafür weicher und verbraucht sich. In Netzgeräten kombiniert man beides: Varistor als Grobschutz, TVS als Feinschutz.</p>`,
      formeln: `
        <span class="formel">U<sub>BR</sub> &gt; U<sub>Betrieb</sub> · 1,1 &nbsp;&nbsp; (Auswahlregel: Durchbruch über der Betriebsspannung)</span>
        <span class="formel">P<sub>PP</sub> = U<sub>CL</sub> · I<sub>PP</sub> &nbsp;&nbsp; (Spitzenleistung beim Prüfimpuls)</span>
        <span class="formel">Klemmfaktor = U<sub>CL</sub> / U<sub>BR</sub> &nbsp;&nbsp; (typisch 1,3 … 1,5)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>U<sub>RWM</sub></td><td>Dauerbetriebsspannung – darunter sperrt sie</td><td>5 … 400 V</td></tr>
          <tr><td>U<sub>BR</sub></td><td>Durchbruchspannung beim Prüfstrom (1 … 10 mA)</td><td>knapp über U<sub>RWM</sub></td></tr>
          <tr><td>U<sub>CL</sub></td><td>Klemmspannung beim Nennstoßstrom</td><td>1,3 … 1,5 × U<sub>BR</sub></td></tr>
          <tr><td>P<sub>PP</sub></td><td>Spitzenleistung (10/1000 µs)</td><td>400 W … 30 kW</td></tr>
          <tr><td>Kapazität</td><td>wichtig bei Datenleitungen</td><td>0,5 pF … einige nF</td></tr>
        </table>
        <p class="klein">In der Animation: U_BR = 6,8 V, Klemmspannung ≈ 10,5 V (P6KE6.8A) – passend zum Schutz einer 5-V-Schaltung.</p>`,
      anwendungen: `
        <ul>
          <li><b>ESD-Schutz</b> an USB-, HDMI- und Antennenbuchsen</li>
          <li><b>Schutz von Mikrocontroller-Eingängen</b> und Sensorleitungen</li>
          <li><b>Kfz-Elektronik</b>: schützt vor Lastabwurf (load dump) im Bordnetz</li>
          <li><b>Schnittstellen</b> wie RS-485 und CAN auf langen Leitungen</li>
          <li><b>Feinschutz</b> hinter dem Varistor am Netzeingang</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Varistor:</b> Grobschutz und Feinschutz ergänzen sich – oft mit einer Drossel dazwischen, die den Strom in die Bauteile aufteilt.</li>
          <li><b>Mit Widerstand oder Drossel in Reihe:</b> begrenzt den Strom, damit die TVS-Diode die Energie verkraftet.</li>
          <li><b>Mit Z-Diode:</b> verwandt, aber die Z-Diode ist für den Dauerbetrieb gebaut, die TVS nur für kurze Impulse.</li>
          <li><b>Mit Mikrocontroller:</b> gehört an jeden Eingang, der nach außen führt.</li>
          <li><b>Achtung Kapazität:</b> Bei schnellen Datenleitungen (USB 3, HDMI) nur Typen mit sehr kleiner Kapazität verwenden, sonst verschleift sich das Signal.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Spitze abfangen in Nanosekunden',
      beschreibung: 'Löse eine Störspitze aus und vergleiche mit und ohne TVS-Diode. Sie klemmt die Spannung auf etwa 11 V – die 5-V-Schaltung dahinter übersteht das. <i>Zeitlupe 50 000×.</i>',
      viewBox: '0 0 800 470',
      regler: [
        { id: 'schutz', label: 'TVS-Diode eingebaut', typ: 'schalter', wert: true, an: 'ja', aus: 'nein' },
        { id: 'hoehe', label: 'Höhe der Störspitze', min: 10, max: 400, schritt: 5, wert: 120, einheit: 'V' },
        { id: 'puls', label: 'Störimpuls', typ: 'knopf', text: 'ESD-Impuls ⚡' },
      ],
      setup(c) {
        const s = c.svg; c.t0 = -99; c.spitze = 0; c.u = 5;
        BT.zweipol(s, 'bat', 70, 130, 70, 290, { hilfeText: BT.T('Versorgung 5 V der geschützten Schaltung.', '5 V supply of the protected circuit.') });
        BT.text(s, 36, 215, '5 V', 'beschr');
        BT.draht(s, [[70, 130], [70, 80], [240, 80]]);
        BT.zweipol(s, 'R', 240, 80, 350, 80, { halb: 26, hilfe: [BT.T('Leitungswiderstand', 'Line resistance'), ''],
          hilfeText: BT.T('Steht für Widerstand und Induktivität der Zuleitung. Er begrenzt, wie viel Strom die Störung liefern kann.',
            'Represents the resistance and inductance of the cable. It limits how much current the disturbance can deliver.') });
        BT.draht(s, [[350, 80], [620, 80], [620, 140]]);
        c.tvsG = BT.el(s, 'g'); // Knoten entstehen erst mit der TVS-Diode (siehe aenderung)
        BT.el(s, 'rect', { x: 576, y: 140, width: 100, height: 150, rx: 10, class: 'graph-flaeche' });
        BT.text(s, 626, 164, BT.T('Chip (5 V)', 'Chip (5 V)'), 'beschr');
        c.uText = BT.text(s, 626, 208, '', 'gross-beschr');
        c.zustand = BT.text(s, 626, 248, '', 'klein-beschr');
        BT.hilfe(BT.treffer(s, 576, 140, 100, 150), BT.T('Geschützter Baustein', 'Protected chip'),
          () => BT.T(`Verträgt etwa 7 V. Gerade liegen ${BT.fmt(c.u, 'V')} an. Höchste Spitze seit dem Start: ${BT.fmt(c.spitze, 'V')}.`,
            `Tolerates about 7 V. Currently ${BT.fmt(c.u, 'V')} is present. Highest peak since start: ${BT.fmt(c.spitze, 'V')}.`));
        BT.draht(s, [[620, 290], [620, 330], [70, 330], [70, 290]]);
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 360, b: 680, h: 72, spanne: 2, ymin: 0, ymax: 60, ymaxText: '60 V', yminText: '0',
          titel: BT.T('Spannung am Baustein', 'Voltage at the chip'), kurven: [{ klasse: 'kurve1', name: BT.T('Spannung', 'Voltage') }] });
      },
      aenderung(c, was) {
        if (was === 'puls') { c.t0 = c.t; c.spitze = 0; c.graph.leeren(); }
        c.tvsG.remove(); c.tvsG = BT.el(c.svg, 'g');
        if (c.p.schutz) {
          const g = c.tvsG;
          // zwei Dreiecke, deren Spitzen am gemeinsamen Katodenbalken anliegen (wie im Schaltzeichen)
          BT.draht(g, [[480, 80], [480, 172]]); BT.draht(g, [[480, 238], [480, 330]]);
          BT.knoten(g, 480, 80); BT.knoten(g, 480, 330);
          BT.el(g, 'path', { d: 'M 456 172 L 504 172 L 480 205 Z', class: 'symbol' });
          BT.el(g, 'path', { d: 'M 456 238 L 504 238 L 480 205 Z', class: 'symbol' });
          BT.el(g, 'line', { x1: 452, y1: 205, x2: 508, y2: 205, class: 'draht dick' });
          BT.text(g, 430, 210, 'TVS', 'beschr', 'end');
          BT.hilfe(BT.treffer(g, 446, 145, 70, 120), BT.T('TVS-Diode 6,8 V', 'TVS diode 6.8 V'),
            () => BT.T(`Sperrt unter 6,8 V. Bei der Spitze bricht sie in unter einer Nanosekunde durch und klemmt auf etwa ${UCL.toFixed(1).replace('.', ',')} V.`,
              `Blocks below 6.8 V. During a spike it breaks down in less than a nanosecond and clamps at about ${UCL.toFixed(1)} V.`));
        } else {
          BT.text(c.tvsG, 480, 210, BT.T('kein Schutz', 'no protection'), 'klein-beschr');
        }
      },
      update(c, dt) {
        const alter = (c.t - c.t0) * 1000;
        const stoer = c.t0 > -1 && alter >= 0 && alter < 60
          ? c.p.hoehe * (Math.exp(-alter / 16) - Math.exp(-alter / 1.5)) * 1.12 : 0;
        const roh = 5 + stoer;
        let u = roh;
        if (c.p.schutz && roh > UBR) {
          // Klemmung: oberhalb des Durchbruchs steigt die Spannung nur noch wenig
          u = UBR + (UCL - UBR) * Math.min(1, Math.log10(1 + (roh - UBR) / 8));
        }
        c.u = u;
        c.spitze = Math.max(c.spitze, u);
        BT.setText(c.uText, BT.fmt(u, 'V', 3));
        BT.setText(c.zustand, u > 7 ? BT.T('zu viel!', 'too much!') : BT.T('unversehrt', 'unharmed'));
        c.graph.add(c.t, [u]);
        c.anzeige(BT.T('Spannung am Baustein', 'Voltage at the chip'), BT.fmt(u, 'V', 3), u > 7);
        c.anzeige(BT.T('Höchste Spitze', 'Highest peak'), BT.fmt(c.spitze, 'V', 3), c.spitze > 7);
        c.anzeige(BT.T('Ohne Schutz wären es', 'Without protection it would be'), BT.fmt(roh, 'V', 3));
        c.anzeige(BT.T('Durchbruchspannung', 'Breakdown voltage'), UBR.toFixed(1).replace('.', BT.T(',', '.')) + ' V');
        c.anzeige(BT.T('Zustand', 'State'), c.spitze > 7 ? BT.T('Baustein beschädigt', 'chip damaged') : BT.T('Baustein heil', 'chip intact'), c.spitze > 7);
      },
    }],
  });
})();
