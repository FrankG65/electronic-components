/* Bauteil: Drehkondensator */
(() => {
  const CMIN = 12e-12, CMAX = 365e-12, L = 250e-6;   // typischer AM-Drehko und Antennenspule
  BT.register({
    id: 'drehkondensator', name: 'Drehkondensator',
    kurz: 'Ein von Hand einstellbarer Kondensator – damit sucht man im Radio den Sender.',
    suchwoerter: ['drehko', 'variabler kondensator', 'abstimmung', 'radio', 'trimmkondensator'],
    symbol(svg) {
      BT.draht(svg, [[15, 55], [70, 55]]); BT.draht(svg, [[84, 55], [145, 55]]);
      BT.el(svg, 'line', { x1: 70, y1: 28, x2: 70, y2: 82, class: 'draht dick' });
      BT.el(svg, 'line', { x1: 84, y1: 28, x2: 84, y2: 82, class: 'draht dick' });
      BT.el(svg, 'line', { x1: 46, y1: 92, x2: 110, y2: 22, class: 'draht' });
      BT.el(svg, 'path', { d: 'M 110 22 l -10 1 l 4 5 z', class: 'pfeilspitze' });
    },
    abschnitte: {
      aufbau: `
        <p>Ein Drehkondensator besteht aus zwei ineinandergreifenden Plattenpaketen: dem feststehenden <b>Stator</b> und dem drehbaren <b>Rotor</b> auf einer Achse. Als Dielektrikum dient <b>Luft</b> (klassische Radios, verlustarm) oder eine dünne <b>Kunststofffolie</b> (kleine Taschenradios). Dreht man die Achse, tauchen die Rotorplatten mehr oder weniger tief zwischen die Statorplatten – die wirksame Fläche und damit die Kapazität ändern sich.</p>
        <p>Die Rotorplatten sind oft sichelförmig geschnitten, damit die Frequenz gleichmäßig über die Skala verteilt ist. Mehrfach-Drehkos haben mehrere Pakete auf einer Achse, um Empfangs- und Oszillatorkreis gemeinsam abzustimmen. Kleine Ausführungen zum einmaligen Abgleich heißen <b>Trimmkondensator</b>.</p>`,
      funktion: `
        <p>Die Kapazität eines Plattenkondensators wächst mit der überlappenden Fläche: C = ε₀ · ε<sub>r</sub> · A / d. Beim Drehkondensator bleibt der Plattenabstand gleich, nur die Fläche ändert sich – daher ändert sich C fast linear mit dem Drehwinkel.</p>
        <p>Zusammen mit einer Spule bildet der Drehko einen <b>Schwingkreis</b>. Dessen Resonanzfrequenz f₀ = 1/(2π·√(L·C)) wird beim Drehen verschoben: Nur der Sender, dessen Frequenz gerade getroffen wird, erzeugt im Kreis eine große Spannung – alle anderen werden unterdrückt. Genau das ist das <b>Abstimmen</b> eines Radios.</p>
        <p class="merke">Weil die Frequenz mit 1/√C geht, ergibt ein Kapazitätsbereich von 1:30 nur einen Frequenzbereich von etwa 1:5,5 – gerade passend für den Mittelwellenbereich.</p>`,
      formeln: `
        <span class="formel">C = ε₀ · ε<sub>r</sub> · (n − 1) · A / d &nbsp;&nbsp; (n = Anzahl der Platten)</span>
        <span class="formel">f₀ = 1 / (2π · √(L · C)) &nbsp;&nbsp; (Resonanz mit der Antennenspule)</span>
        <span class="formel">Frequenzverhältnis = √(C<sub>max</sub> / C<sub>min</sub>)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>C<sub>min</sub> … C<sub>max</sub></td><td>Einstellbereich</td><td>3 … 500 pF</td></tr>
          <tr><td>Drehwinkel</td><td>mechanischer Bereich</td><td>180°</td></tr>
          <tr><td>Güte</td><td>Verluste (Luft besser als Folie)</td><td>hoch bei Luftdrehkos</td></tr>
          <tr><td>Spannungsfestigkeit</td><td>bestimmt durch den Plattenabstand</td><td>einige 100 V</td></tr>
        </table>
        <p class="klein">Richtwerte verbreiteter Rundfunk-Drehkos; einzelne Typen weichen ab.</p>`,
      anwendungen: `
        <ul>
          <li><b>Senderwahl</b> in Radios (Mittelwelle, Kurzwelle, UKW)</li>
          <li><b>Antennenanpassung</b> im Amateurfunk (Antennentuner)</li>
          <li><b>Abgleich</b> von Filtern und Oszillatoren (Trimmkondensator)</li>
          <li><b>Messtechnik</b>: einstellbare Kapazitätsnormale</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Spule → Schwingkreis:</b> die eigentliche Anwendung, siehe Animation. Die Spule bestimmt den Bereich, der Drehko die Feinauswahl.</li>
          <li><b>Mit Diode:</b> Schwingkreis und Diode ergeben einen Detektorempfänger, der ganz ohne Stromversorgung auskommt.</li>
          <li><b>Mit Transistor:</b> Der abgestimmte Kreis sitzt im Eingang oder in der Rückkopplung eines Verstärkers oder Oszillators.</li>
          <li><b>Verwandte:</b> Kapazitätsdiode (Varicap) – dieselbe Aufgabe, aber elektronisch über eine Spannung abgestimmt statt mechanisch.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Senderwahl: Schwingkreis abstimmen',
      beschreibung: 'Dreh am Drehko: Die Kapazität ändert sich, die Resonanzfrequenz wandert. Trifft sie die Frequenz eines Senders, wird er laut – die anderen bleiben leise.',
      viewBox: '0 0 800 430',
      regler: [{ id: 'a', label: 'Drehknopf', min: 0, max: 1, schritt: 0.002, wert: 0.5, format: v => Math.round(v * 180) + '°' }],
      setup(c) {
        const s = c.svg;
        // Antenne
        BT.draht(s, [[120, 60], [120, 200]]);
        BT.el(s, 'line', { x1: 90, y1: 60, x2: 150, y2: 60, class: 'draht' });     // Antennenstäbe gehören zum Symbol
        BT.el(s, 'line', { x1: 100, y1: 48, x2: 140, y2: 48, class: 'draht' });
        BT.hilfe(BT.treffer(s, 80, 40, 80, 40), BT.T('Antenne', 'Antenna'),
          BT.T('Nimmt alle Sender gleichzeitig auf – winzige Wechselspannungen in vielen Frequenzen.', 'Picks up all stations at once – tiny alternating voltages at many frequencies.'));
        BT.text(s, 180, 54, BT.T('Antenne', 'Antenna'), 'klein-beschr', 'start');
        BT.draht(s, [[120, 200], [240, 200]]);
        // Spule
        const g = BT.el(s, 'g', { transform: 'rotate(90 300 260)' });
        BT.el(g, 'rect', { x: 240, y: 236, width: 120, height: 48, class: 'metall', rx: 4 });
        for (let i = 0; i < 8; i++) BT.el(g, 'path', { d: `M ${248 + i * 14} 284 C ${252 + i * 14} 290, ${258 + i * 14} 230, ${262 + i * 14} 236`, class: 'draht', style: 'stroke:#b45309;stroke-width:3' });
        BT.hilfe(g, BT.T('Antennenspule', 'Antenna coil'), BT.T(`Ferritantenne mit L = ${BT.fmt(L, 'H')}. Sie legt zusammen mit dem Drehko den Empfangsbereich fest.`, `Ferrite antenna with L = ${BT.fmt(L, 'H')}. Together with the variable capacitor it sets the tuning range.`));
        BT.draht(s, [[240, 200], [300, 200]]); BT.draht(s, [[300, 320], [300, 350], [120, 350], [120, 200]]);
        BT.knoten(s, 240, 200);
        // Drehkondensator
        BT.draht(s, [[240, 200], [460, 200], [460, 230]]);
        BT.draht(s, [[460, 300], [460, 350], [300, 350]]);
        c.platten = BT.el(s, 'g');
        BT.hilfe(BT.treffer(s, 410, 220, 100, 90), BT.T('Drehkondensator', 'Variable capacitor'),
          () => BT.T(`Luft als Dielektrikum. Gerade ${BT.fmt(c.C, 'F')} – je tiefer die beweglichen Platten eintauchen, desto größer die Kapazität.`,
            `Air as the dielectric. Currently ${BT.fmt(c.C, 'F')} – the deeper the moving plates mesh, the larger the capacitance.`));
        // Skala
        BT.el(s, 'rect', { x: 560, y: 90, width: 210, height: 250, rx: 10, class: 'graph-flaeche' });
        BT.text(s, 665, 112, BT.T('Senderskala', 'Tuning dial'), 'beschr');
        c.sender = [[560, 'Deutschlandfunk'], [702, 'Radio 1'], [855, 'Classic FM'], [1053, 'Talk Radio'], [1215, 'Pop Wave']];
        c.balken = [];
        c.sender.forEach(([f, name], i) => {
          const y = 150 + i * 38;
          const bez = name + ' · ' + f + ' kHz';  // Sendernamen sind Eigennamen und bleiben in beiden Sprachen gleich
          BT.text(s, 578, y - 6, BT.T(bez, bez), 'klein-beschr', 'start');
          BT.el(s, 'rect', { x: 578, y, width: 170, height: 12, rx: 6, class: 'graph-flaeche' });
          c.balken.push(BT.el(s, 'rect', { x: 578, y, width: 0, height: 12, rx: 6, style: 'fill:var(--akzent)' }));
          BT.hilfe(BT.treffer(s, 570, y - 20, 190, 36), BT.T(name, name),
            () => BT.T(`Sender auf ${f} kHz. Der Balken zeigt, wie laut er bei der aktuellen Abstimmung ankommt.`,
              `Station on ${f} kHz. The bar shows how loudly it comes through at the current tuning.`));
        });
        c.fText = BT.text(s, 460, 390, '', 'beschr');
      },
      aenderung(c) {
        const C = CMIN + (CMAX - CMIN) * c.p.a;
        c.C = C;
        const f = 1 / (2 * Math.PI * Math.sqrt(L * C)) / 1000;   // kHz
        c.f = f;
        c.platten.innerHTML = '';
        const tief = 10 + 46 * c.p.a;
        for (let i = 0; i < 5; i++) {
          BT.el(c.platten, 'rect', { x: 418 + i * 18, y: 230, width: 7, height: 34, class: 'metall' });
          BT.el(c.platten, 'rect', { x: 427 + i * 18, y: 300 - tief, width: 7, height: tief, style: 'fill:var(--akzent)' });
        }
        // Sammelschienen der Platten: Teil des Schaltzeichens
        BT.el(c.platten, 'line', { x1: 418, y1: 230, x2: 505, y2: 230, class: 'draht' });
        BT.el(c.platten, 'line', { x1: 427, y1: 300, x2: 514, y2: 300, class: 'draht' });
        BT.draht(c.platten, [[460, 226], [460, 230]]);
        const info = BT.T('Resonanz: ', 'Resonance: ') + BT.fmt(f * 1000, 'Hz', 4) + ' · C = ' + BT.fmt(C, 'F');
        BT.setText(c.fText, BT.T(info, info));
        let bester = null;
        c.sender.forEach(([sf, name], i) => {
          const guete = 1 / (1 + Math.pow((f - sf) / 12, 2));
          c.balken[i].setAttribute('width', (170 * guete).toFixed(1));
          if (!bester || guete > bester[0]) bester = [guete, BT.T(name, name)];
        });
        c.anzeige(BT.T('Kapazität', 'Capacitance'), BT.fmt(C, 'F'));
        c.anzeige(BT.T('Resonanzfrequenz', 'Resonant frequency'), BT.fmt(f * 1000, 'Hz', 4));
        c.anzeige(BT.T('Bester Empfang', 'Best reception'), bester[0] > 0.3 ? bester[1] : BT.T('nur Rauschen', 'only noise'), bester[0] > 0.3);
        c.anzeige(BT.T('Empfangsstärke', 'Signal strength'), Math.round(bester[0] * 100) + ' %');
        c.anzeige(BT.T('Abstimmbereich', 'Tuning range'), BT.fmt(1 / (2 * Math.PI * Math.sqrt(L * CMAX)), 'Hz', 3) + ' … ' + BT.fmt(1 / (2 * Math.PI * Math.sqrt(L * CMIN)), 'Hz', 3));
      },
      update() {},
    }],
  });
})();
