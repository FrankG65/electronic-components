/* Bauteil: Solarzelle */
(() => {
  const ISC = 0.5, I0 = 1e-9, VT = 0.02585, NZ = 36;   // Kurzschlussstrom je Zelle, Diodenparameter, Zellen in Reihe
  // Strom eines Moduls aus NZ Zellen in Reihe bei Spannung U und Beleuchtung b (0…1)
  const iModul = (U, b) => Math.max(0, ISC * b - I0 * (Math.exp(Math.min(U / NZ, 1) / (1.3 * VT)) - 1));

  BT.register({
    id: 'solarzelle', name: 'Solarzelle',
    kurz: 'Ein großflächiger PN-Übergang, der aus Licht direkt elektrische Energie macht.',
    suchwoerter: ['photovoltaik', 'pv', 'modul', 'sonne', 'mpp', 'strom aus licht'],
    symbol(svg) {
      BT.zweipol(svg, 'D', 15, 60, 145, 60, { halb: 26 });
      for (const o of [0, 16]) {
        BT.el(svg, 'line', { x1: 56 + o, y1: 18, x2: 70 + o, y2: 34, class: 'draht duenn' });
        BT.el(svg, 'path', { d: `M ${70 + o} 34 l -2 -7 l 6 2 z`, class: 'pfeilspitze' });
      }
      BT.el(svg, 'line', { x1: 20, y1: 92, x2: 140, y2: 92, class: 'draht dick' });
    },
    abschnitte: {
      aufbau: `
        <p>Eine Siliziumsolarzelle ist ein <b>großflächiger PN-Übergang</b>: unter einer sehr dünnen, stark N-dotierten Oberschicht liegt der dicke P-dotierte Träger. Oben sitzen feine <b>Silberfinger</b> und Sammelschienen, die den Strom abführen, ohne zu viel Licht zu verdecken; unten ist die Rückseite ganzflächig metallisiert. Eine <b>Antireflexschicht</b> gibt der Zelle die typische blauschwarze Farbe.</p>
        <table>
          <tr><th>Art</th><th>Wirkungsgrad (Modul)</th><th>Merkmal</th></tr>
          <tr><td>monokristallin</td><td>≈ 20 … 23 %</td><td>gleichmäßig schwarz, teurer</td></tr>
          <tr><td>polykristallin</td><td>≈ 15 … 18 %</td><td>bläulich, kristalline Struktur sichtbar</td></tr>
          <tr><td>Dünnschicht (CdTe, CIGS)</td><td>≈ 10 … 16 %</td><td>biegsam, geringer Materialeinsatz</td></tr>
        </table>
        <p>Weil eine einzelne Zelle nur etwa <b>0,5–0,7 V</b> liefert, schaltet man im Modul typischerweise 36, 60 oder 72 Zellen in Reihe.</p>`,
      funktion: `
        <p>Das Prinzip ist dasselbe wie bei der Fotodiode: Licht erzeugt Elektron-Loch-Paare, das Feld der Sperrschicht trennt sie. Der Unterschied liegt im Ziel – hier geht es um <b>Leistung</b>, nicht um ein Messsignal. Deshalb ist die Fläche groß und die Zelle arbeitet ohne äußere Spannung als <b>Stromquelle</b>.</p>
        <p>Die Kennlinie ist die einer Diode, nach unten verschoben um den Fotostrom. Daraus folgen drei wichtige Punkte:</p>
        <ul>
          <li><b>Kurzschlussstrom I<sub>SC</sub></b>: fast genau proportional zur Beleuchtung.</li>
          <li><b>Leerlaufspannung U<sub>OC</sub></b>: hängt nur logarithmisch vom Licht ab, sinkt aber deutlich mit der <b>Temperatur</b> (≈ −0,3 … −0,35 %/K).</li>
          <li><b>Punkt größter Leistung (MPP)</b>: liegt dazwischen. Dort ist das Produkt U · I am größten – ein <b>MPP-Tracker</b> im Wechselrichter stellt ihn laufend ein.</li>
        </ul>
        <p class="merke">Wird eine Zelle in einer Reihe verschattet, begrenzt sie den Strom aller anderen und wird selbst heiß. Deshalb überbrücken <b>Bypass-Dioden</b> jeweils eine Zellgruppe.</p>`,
      formeln: `
        <span class="formel">I = I<sub>Photo</sub> − I₀ · (e<sup>U/(n·U<sub>T</sub>)</sup> − 1) &nbsp;&nbsp; (Eindiodenmodell)</span>
        <span class="formel">P = U · I, &nbsp; MPP = Maximum von P</span>
        <span class="formel">FF = (U<sub>MPP</sub> · I<sub>MPP</sub>) / (U<sub>OC</sub> · I<sub>SC</sub>) &nbsp;&nbsp; (Füllfaktor, typisch 0,7 … 0,85)</span>
        <span class="formel">η = P<sub>MPP</sub> / (E · A) &nbsp;&nbsp; (Wirkungsgrad; Standard E = 1000 W/m²)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>U<sub>OC</sub> je Zelle</td><td>Leerlaufspannung</td><td>0,6 … 0,7 V</td></tr>
          <tr><td>I<sub>SC</sub></td><td>Kurzschlussstrom, ∝ Beleuchtung</td><td>je nach Fläche</td></tr>
          <tr><td>Temperaturgang</td><td>Spannung sinkt bei Wärme</td><td>≈ −0,3 … −0,35 %/K</td></tr>
          <tr><td>STC</td><td>Prüfbedingungen: 1000 W/m², 25 °C, AM 1,5</td><td>Normangabe</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Photovoltaikanlagen</b> auf Dach und Freifläche</li>
          <li><b>Inselanlagen</b>: Gartenhaus, Wohnmobil, Parkscheinautomat</li>
          <li><b>Kleinverbraucher</b>: Taschenrechner, Gartenleuchte, Sensorknoten</li>
          <li><b>Raumfahrt</b>: Satelliten mit Galliumarsenid-Zellen</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Bypass-Diode:</b> überbrückt verschattete Zellgruppen und verhindert Hitzeschäden.</li>
          <li><b>Mit Rückstromdiode (Schottky):</b> verhindert, dass sich der Akku nachts über das Modul entlädt.</li>
          <li><b>Mit Akku und Laderegler:</b> der klassische Inselbetrieb; der Laderegler sucht zugleich den MPP.</li>
          <li><b>Mit Wechselrichter:</b> macht aus der Gleichspannung netzkonformen Wechselstrom.</li>
          <li><b>Verwandte:</b> Fotodiode (dasselbe Prinzip, auf Messen statt Leisten ausgelegt), LED (umgekehrte Richtung: Strom wird zu Licht).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Kennlinie, Leistung und der Punkt größter Leistung',
      beschreibung: 'Ändere Beleuchtung und Lastwiderstand. Die Leistungskurve zeigt den MPP – nur dort liefert das Modul sein Maximum. Bei zu großer oder zu kleiner Last verschenkst du Leistung.',
      viewBox: '0 0 800 450',
      regler: [
        { id: 'b', label: 'Beleuchtung', min: 0.05, max: 1, schritt: 0.01, wert: 0.8, format: v => Math.round(v * 1000) + ' W/m²' },
        { id: 'RL', label: 'Lastwiderstand', min: 1, max: 300, schritt: 1, wert: 38, einheit: 'Ω' },
      ],
      setup(c) {
        const s = c.svg;
        // Modul mit Zellen
        BT.el(s, 'rect', { x: 60, y: 90, width: 300, height: 190, rx: 8, class: 'metall' });
        c.zellen = [];
        for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
          c.zellen.push(BT.el(s, 'rect', { x: 70 + i * 48, y: 100 + j * 45, width: 42, height: 39, rx: 3, style: 'fill:#1e3a8a' }));
          for (let k = 1; k < 4; k++) BT.el(s, 'line', { x1: 70 + i * 48 + k * 10, y1: 100 + j * 45, x2: 70 + i * 48 + k * 10, y2: 139 + j * 45, style: 'stroke:#cbd5e1;stroke-width:1' });
        }
        BT.hilfe(BT.treffer(s, 55, 85, 310, 200), BT.T('Solarmodul (36 Zellen)', 'Solar module (36 cells)'),
          () => BT.T(`36 Zellen in Reihe, jede liefert etwa 0,6 V. Bei ${Math.round(c.p.b * 1000)} W/m² gerade ${BT.fmt(c.U, 'V')} und ${BT.fmt(c.I, 'A')}. Die feinen Linien sind die Silberfinger, die den Strom abführen.`,
            `36 cells in series, each giving about 0.6 V. At ${Math.round(c.p.b * 1000)} W/m² it currently delivers ${BT.fmt(c.U, 'V')} and ${BT.fmt(c.I, 'A')}. The fine lines are the silver fingers that collect the current.`));
        c.sonne = BT.lichtquelle(s, 200, 50, 24);
        BT.draht(s, [[360, 130], [470, 130], [470, 170]]);
        BT.draht(s, [[360, 240], [430, 240], [430, 330], [470, 330]]);
        BT.zweipol(s, 'R', 470, 170, 470, 290, { halb: 32, hilfe: [BT.T('Last', 'Load'), ''],
          hilfeText: () => BT.T(`R_L = ${BT.fmt(c.p.RL, 'Ω')}. Sie bestimmt, wo auf der Kennlinie das Modul arbeitet. Bester Wert gerade: ${BT.fmt(c.rMpp, 'Ω')}.`,
            `R_L = ${BT.fmt(c.p.RL, 'Ω')}. It decides where on the characteristic the module works. Best value right now: ${BT.fmt(c.rMpp, 'Ω')}.`) });
        BT.draht(s, [[470, 290], [470, 330]]);
        c.kl = new BT.Kennlinie(s, { x: 540, y: 60, b: 230, h: 180, xmin: -1, xmax: 26, ymin: -0.03, ymax: 0.6,
          xname: 'U in V', yname: 'I in A', titel: BT.T('Strom-Spannungs-Kennlinie', 'Current-voltage curve'), fn: () => 0 });
        c.kp = new BT.Kennlinie(s, { x: 540, y: 270, b: 230, h: 150, xmin: -1, xmax: 26, ymin: -0.45, ymax: 9,
          xname: 'U in V', yname: 'P in W', titel: BT.T('Leistung', 'Power'), fn: () => 0 });
        c.mpp = BT.el(c.kp.g, 'circle', { r: 6, style: 'fill:var(--akzent3,#65a30d);stroke:var(--karte);stroke-width:2' });
        c.mppText = BT.text(s, 280, 320, '', 'beschr');
      },
      aenderung(c) {
        const b = c.p.b;
        c.kl.setFn(u => iModul(u, b));
        c.kp.setFn(u => u * iModul(u, b));
        // Arbeitspunkt mit der Last bestimmen (Bisektion)
        let a = 0, z = 24;
        for (let k = 0; k < 60; k++) { const m = (a + z) / 2; if (iModul(m, b) > m / c.p.RL) a = m; else z = m; }
        c.U = a; c.I = a / c.p.RL;
        // MPP suchen
        let best = [0, 0, 0];
        for (let i = 0; i <= 240; i++) { const u = 24 * i / 240, p = u * iModul(u, b); if (p > best[2]) best = [u, iModul(u, b), p]; }
        c.uMpp = best[0]; c.iMpp = best[1]; c.pMpp = best[2];
        c.rMpp = best[1] > 1e-6 ? best[0] / best[1] : 1e6;
        c.kl.setPunkt(c.U, c.I); c.kp.setPunkt(c.U, c.U * c.I);
        c.mpp.setAttribute('cx', c.kp.xp(best[0])); c.mpp.setAttribute('cy', c.kp.yp(best[2]));
        c.zellen.forEach((z2, i) => z2.style.fill = `rgb(${Math.round(20 + 40 * b)},${Math.round(40 + 70 * b)},${Math.round(90 + 110 * b)})`);
        c.sonne.setz(b);
        BT.setText(c.mppText, BT.T('MPP: ', 'MPP: ') + BT.fmt(c.pMpp, 'W') + ' bei ' + BT.fmt(c.uMpp, 'V'));
        c.anzeige(BT.T('Spannung', 'Voltage'), BT.fmt(c.U, 'V'));
        c.anzeige(BT.T('Strom', 'Current'), BT.fmt(c.I, 'A'));
        c.anzeige(BT.T('Leistung jetzt', 'Power now'), BT.fmt(c.U * c.I, 'W'));
        c.anzeige(BT.T('Bestmögliche Leistung (MPP)', 'Best possible power (MPP)'), BT.fmt(c.pMpp, 'W'));
        c.anzeige(BT.T('Ausnutzung', 'Utilisation'), c.pMpp > 0 ? Math.round(100 * c.U * c.I / c.pMpp) + ' %' : '–', c.pMpp > 0 && c.U * c.I < 0.8 * c.pMpp);
        c.anzeige(BT.T('Beste Last für den MPP', 'Best load for the MPP'), BT.fmt(c.rMpp, 'Ω'));
      },
      update() {},
    }],
  });
})();
