/* Bauteil: Audioverstärker LM386 */
(() => {
  const UQ = 0.2;          // Scheitelwert der Signalquelle (Kopfhörerausgang), V
  const RLS = 8;           // Lautsprecher, Ω

  /** Verstärkung des LM386 bei Widerstand R zwischen Pin 1 und 8 (in Reihe mit einem großen Kondensator).
   *  Innen: 15 kΩ Gegenkopplung, 150 Ω + 1,35 kΩ zum Emitter; R liegt parallel zu den 1,35 kΩ. */
  const rFuer = (a) => {
    const x = 30000 / a - 150;                 // nötiger Ersatzwiderstand für 1,35 kΩ ∥ R
    if (x <= 0.5) return 0;
    if (x >= 1349.5) return Infinity;
    return 1350 * x / (1350 - x);
  };

  /** Elektrolytkondensator (DIN EN 60617: gerade Platte = Plus, gefüllte Platte = Minus) zwischen zwei Punkten.
   *  Die Bibliothek kennt nur den ungepolten Kondensator, deshalb hier lokal. Plus liegt am ersten Punkt. */
  const elko = (s, x1, y1, x2, y2, titel, text) => {
    const g = BT.el(s, 'g', { class: 'zweipol' });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    BT.el(g, 'line', { x1, y1, x2: mx - ux * 4, y2: my - uy * 4, class: 'draht' });
    BT.el(g, 'line', { x1: mx + ux * 8, y1: my + uy * 8, x2, y2, class: 'draht' });
    const sym = BT.el(g, 'g', { transform: `translate(${mx},${my}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})` });
    BT.el(sym, 'line', { x1: -4, y1: -14, x2: -4, y2: 14, class: 'draht dick' });
    BT.el(sym, 'rect', { x: 2, y: -14, width: 6, height: 28, class: 'symbol gefuellt' });
    BT.treffer(sym, -14, -20, 30, 40);
    // Pluszeichen neben der geraden Platte (oberhalb bzw. rechts davon)
    BT.text(g, mx - ux * 14 + uy * 18, my - uy * 14 - ux * 18 + 5, '+', 'beschr');
    BT.anschluss(g, x1, y1); BT.anschluss(g, x2, y2);
    BT.hilfe(g, titel, text);
    return g;
  };

  /** Masse-Symbol (DIN EN 60617-2) – lokal. Anschluss oben bei (x, y). */
  const masse = (s, x, y) => {
    const g = BT.el(s, 'g', { class: 'sym-masse' });
    BT.el(g, 'line', { x1: x - 14, y1: y, x2: x + 14, y2: y, class: 'draht dick' });
    for (let i = 0; i < 4; i++) BT.el(g, 'line', { x1: x - 9 + i * 7, y1: y + 2, x2: x - 15 + i * 7, y2: y + 10, class: 'draht duenn' });
    BT.anschluss(g, x, y);
    BT.hilfe(BT.treffer(g, x - 16, y - 4, 32, 18), BT.T('Masse (0 V)', 'Ground (0 V)'),
      BT.T('Gemeinsamer Bezugspunkt für Signalquelle, Verstärker und Lautsprecher.', 'Common reference point for signal source, amplifier and loudspeaker.'));
    return g;
  };

  /** Lautsprecher (DIN EN 60617: Rechteck mit Trichter), Anschlüsse oben und unten am Rechteck. */
  const lautsprecher = (s, x, y, opt) => {
    const g = BT.el(s, 'g');
    BT.el(g, 'rect', { x: x - 10, y, width: 20, height: 40, class: 'symbol' });
    const trichter = BT.el(g, 'path', { d: `M ${x + 10} ${y} L ${x + 34} ${y - 20} L ${x + 34} ${y + 60} L ${x + 10} ${y + 40} Z`, class: 'symbol' });
    BT.anschluss(g, x, y); BT.anschluss(g, x, y + 40);
    BT.hilfe(BT.treffer(g, x - 12, y - 22, 50, 84), opt.titel, opt.hilfeText);
    return { g, trichter, oben: [x, y], unten: [x, y + 40] };
  };

  BT.register({
    id: 'audioverstaerker', name: 'Audioverstärker (LM386)',
    kurz: 'Ein kleiner Leistungsverstärker mit acht Beinchen: Er macht aus einem schwachen Tonsignal genug Leistung für einen Lautsprecher.',
    suchwoerter: ['audioverstärker', 'lm386', 'endstufe', 'leistungsverstärker', 'lautsprecher', 'verstärkung', 'clipping', 'übersteuerung', 'zobel', 'koppelkondensator', 'nf-verstärker'],
    symbol(svg) {
      BT.el(svg, 'path', { d: 'M 34 16 L 34 84 L 92 50 Z', class: 'symbol' });
      BT.draht(svg, [[14, 50], [34, 50]]);
      BT.draht(svg, [[92, 50], [104, 50]]);
      BT.el(svg, 'rect', { x: 104, y: 40, width: 9, height: 20, class: 'symbol' });
      BT.el(svg, 'path', { d: 'M 113 40 L 127 28 L 127 72 L 113 60 Z', class: 'symbol' });
      BT.text(svg, 54, 56, '386', 'klein-beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Der <b>LM386</b> ist ein vollständiger Audio-Leistungsverstärker in einem achtbeinigen Gehäuse – eine Art <a href="#opv">Operationsverstärker</a>, dessen Endstufe so kräftig ist, dass sie direkt einen Lautsprecher treiben kann. Innen arbeiten ein Differenzverstärker mit <a href="#pnp">PNP-Transistoren</a> am Eingang, eine Spannungsverstärkerstufe und eine Gegentakt-Endstufe.</p>
        <p>Die Anschlüsse:</p>
        <table>
          <tr><th>Pin</th><th>Name</th><th>Aufgabe</th></tr>
          <tr><td>1 und 8</td><td>Gain</td><td>Verstärkung einstellen: offen = 20, Kondensator dazwischen = 200</td></tr>
          <tr><td>2</td><td>−Eingang</td><td>meist an Masse</td></tr>
          <tr><td>3</td><td>+Eingang</td><td>Tonsignal, z. B. vom Lautstärkeregler</td></tr>
          <tr><td>4</td><td>GND</td><td>Masse</td></tr>
          <tr><td>5</td><td>Ausgang</td><td>zum Lautsprecher (über Koppelkondensator)</td></tr>
          <tr><td>6</td><td>V<sub>S</sub></td><td>Betriebsspannung 4 … 12 V</td></tr>
          <tr><td>7</td><td>Bypass</td><td>Kondensator gegen Brummen aus der Versorgung</td></tr>
        </table>
        <p>Rund um den Chip sitzen nur wenige Teile: ein <a href="#potentiometer">Potentiometer</a> als Lautstärkeregler, ein großer <b>Koppel-<a href="#elko">Elko</a></b> (220 … 470 µF) zum Lautsprecher, das <b>Zobel-Glied</b> (10 Ω und 47 nF) und Stützkondensatoren an der Versorgung.</p>`,
      funktion: `
        <p>Der LM386 arbeitet mit nur einer Versorgungsspannung. Damit der Ausgang trotzdem nach oben und unten schwingen kann, regelt er sich in Ruhe von selbst auf die <b>halbe Betriebsspannung</b> ein – bei 9 V also auf 4,5 V. Um diesen Wert schwingt das verstärkte Tonsignal.</p>
        <p>Ein Lautsprecher verträgt aber keine Gleichspannung: Durch seine Schwingspule (nur 8 Ω) würden über ein halbes Ampere fließen, die Membran stünde schief und die Spule würde heiß. Der <b>Koppelkondensator</b> am Ausgang sperrt den Gleichanteil und lässt nur den Wechselanteil durch. Zusammen mit dem Lautsprecher bildet er einen Hochpass: 250 µF an 8 Ω lassen Töne ab etwa 80 Hz passieren.</p>
        <p>Die <b>Verstärkung</b> ist innen auf 20 festgelegt (26 dB). Ein Kondensator zwischen Pin 1 und Pin 8 überbrückt einen inneren Widerstand von 1,35 kΩ und hebt sie auf 200 (46 dB). Ein Widerstand in Reihe mit diesem Kondensator stellt jeden Wert dazwischen ein.</p>
        <p class="merke">Mehr Verstärkung heißt nicht unbegrenzt mehr Lautstärke: Der Ausgang kann nicht über die Betriebsspannung hinaus. Wird das Signal zu groß, werden die Spitzen der Welle <b>abgeschnitten</b> (Clipping, Übersteuerung). Das klingt verzerrt und kratzig und belastet Hochtöner besonders stark. Bei 9 V und 8 Ω ist bei etwa 0,7 W Schluss.</p>
        <p>Das <b>Zobel-Glied</b> aus 10 Ω und 47 nF vom Ausgang nach Masse hält die Last für sehr hohe Frequenzen ohmsch. Die Schwingspule ist nämlich eine <a href="#spule">Spule</a>, deren Widerstand mit der Frequenz steigt – ohne Zobel-Glied kann der Verstärker dann selbst zu schwingen anfangen.</p>`,
      formeln: `
        <span class="formel">Verstärkung: &nbsp; v = U<sub>aus</sub> / U<sub>ein</sub> = 2 · 15 kΩ / (150 Ω + 1,35 kΩ ∥ R<sub>G</sub>) &nbsp;&nbsp; (20 … 200)</span>
        <span class="formel">in Dezibel: &nbsp; v<sub>dB</sub> = 20 · lg v &nbsp;&nbsp; (20 → 26 dB, 200 → 46 dB)</span>
        <span class="formel">Ausgangsleistung (Sinus, unverzerrt): &nbsp; P = Û² / (2 · R<sub>L</sub>)</span>
        <span class="formel">größter Scheitelwert: &nbsp; Û<sub>max</sub> ≈ (U<sub>S</sub> − 2,4 V) / 2</span>
        <span class="formel">untere Grenzfrequenz des Koppelkondensators: &nbsp; f<sub>u</sub> = 1 / (2π · R<sub>L</sub> · C)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>LM386N-1</th><th>LM386N-3</th><th>LM386N-4</th></tr>
          <tr><td>U<sub>S</sub></td><td>Betriebsspannung</td><td>4 … 12 V</td><td>4 … 12 V</td><td>5 … 18 V</td></tr>
          <tr><td>P<sub>aus</sub></td><td>Ausgangsleistung (10 % Klirr)</td><td>325 mW (6 V, 8 Ω)</td><td>700 mW (9 V, 8 Ω)</td><td>1 W (16 V, 32 Ω)</td></tr>
          <tr><td>v</td><td>Spannungsverstärkung</td><td colspan="3">20 … 200 (26 … 46 dB)</td></tr>
          <tr><td>I<sub>Ruhe</sub></td><td>Ruhestrom</td><td colspan="3">4 … 8 mA</td></tr>
          <tr><td>R<sub>ein</sub></td><td>Eingangswiderstand</td><td colspan="3">50 kΩ</td></tr>
          <tr><td>B</td><td>Bandbreite (v = 20)</td><td colspan="3">300 kHz</td></tr>
          <tr><td>THD</td><td>Klirrfaktor bei 125 mW</td><td colspan="3">0,2 %</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: Signalquelle mit 200 mV Scheitelwert, Lautsprecher 8 Ω, Ton 1 kHz in Zeitlupe.</p>`,
      anwendungen: `
        <ul>
          <li><b>Kleine Lautsprecher-Verstärker</b> für Bastelprojekte, Türklingeln und Spielzeug</li>
          <li><b>Radio- und Funkempfänger:</b> die klassische Endstufe in Bausätzen und Weltempfängern</li>
          <li><b>Gitarren-Übungsverstärker</b> und Effektgeräte („Smokey Amp“, „Little Gem“)</li>
          <li><b>Sprachausgabe</b> an einem <a href="#mikrocontroller">Mikrocontroller</a> oder hinter einem <a href="#adwandler">DA-Wandler</a></li>
          <li><b>Intercom</b> und Babyfon</li>
          <li><b>Signalverfolger</b> in der Werkstatt: Man hört, wo in einem Gerät das Tonsignal verloren geht</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#potentiometer">Potentiometer</a>:</b> als Spannungsteiler vor Pin 3 – der Lautstärkeregler.</li>
          <li><b>Mit <a href="#elko">Elko</a> am Ausgang:</b> trennt die 4,5 V Gleichspannung vom Lautsprecher; zu klein gewählt fehlen die Bässe.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a> zwischen Pin 1 und 8:</b> hebt die Verstärkung von 20 auf 200; mit einem <a href="#widerstand">Widerstand</a> in Reihe auf jeden Wert dazwischen.</li>
          <li><b>Mit Zobel-Glied:</b> 10 Ω und 47 nF verhindern, dass die induktive Schwingspule den Verstärker zum Schwingen bringt.</li>
          <li><b>Mit Stützkondensatoren:</b> 100 µF und 100 nF an Pin 6 – die Endstufe zieht im Takt der Musik kräftige Stromstöße.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a>:</b> unnötig – der LM386 läuft direkt an einer 9-V-Batterie; Brummen aus einem Netzteil unterdrückt ein Kondensator an Pin 7.</li>
          <li><b>Mit <a href="#opv">Operationsverstärker</a> davor:</b> als Vorverstärker für ein Mikrofon, dessen Signal nur wenige Millivolt hat.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Lautstärke, Verstärkung und Übersteuerung',
      beschreibung: 'Ein Tonsignal (1 kHz, in Zeitlupe) läuft über den Lautstärkeregler in den LM386 und von dort über den Koppelkondensator zum Lautsprecher. Stelle Lautstärke und Verstärkung ein: Solange alles passt, ist der Ausgang eine vergrößerte Kopie des Eingangs. Wird das Signal zu groß, stößt der Ausgang an die Grenzen der Betriebsspannung und die Spitzen werden abgeschnitten.',
      viewBox: '0 0 800 560',
      regler: [
        { id: 'vol', label: 'Lautstärke (Poti)', min: 0, max: 100, schritt: 1, wert: 30, format: v => v + ' %' },
        { id: 'A', label: 'Verstärkung (Pin 1–8)', min: 20, max: 200, schritt: 1, wert: 50, format: v => v + '× (' + BT.fmt(20 * Math.log10(v), 'dB') + ')' },
        { id: 'US', label: 'Betriebsspannung', typ: 'auswahl', wert: '9', optionen: [['6', '6 V'], ['9', '9 V (Batterie)'], ['12', '12 V']] },
      ],
      setup(c) {
        const s = c.svg; c.phase = 0; c.uein = 0; c.uaus = 0;
        // ---- Verstärker ----
        const opv = BT.opvSym(s, 500, 260, 200, 70, { titel: BT.T('LM386', 'LM386'),
          hilfeText: () => BT.T(`Verstärkt die Spannung an Pin 3 um ${c.p.A}×. Ruhespannung am Ausgang: ${BT.fmt(c.us / 2, 'V')}.${c.clip ? ' Gerade übersteuert!' : ''}`,
            `Amplifies the voltage at pin 3 by ${c.p.A}×. Quiescent output voltage: ${BT.fmt(c.us / 2, 'V')}.${c.clip ? ' Clipping right now!' : ''}`) });
        c.dreieck = opv.dreieck;
        BT.text(s, 372, 268, 'LM386', 'beschr');
        const pin1 = [320, 197], pin8 = [360, 211], pin6 = [480, 253], pin4 = [400, 295];
        for (const p of [pin1, pin8, pin6, pin4]) BT.anschluss(opv.g, p[0], p[1]);
        for (const [t, x, y, a] of [['2', 290, 216, 'end'], ['3', 290, 286, 'end'], ['1', 326, 186, 'start'], ['8', 366, 200, 'start'],
          ['6', 488, 238, 'start'], ['4', 408, 318, 'start'], ['5', 506, 250, 'start']]) BT.text(s, x, y, t, 'klein-beschr', a);
        // ---- Verstärkungsnetzwerk zwischen Pin 1 und 8 ----
        c.netz = BT.el(s, 'g');
        BT.draht(c.netz, [pin1, [320, 80]]);
        BT.zweipol(c.netz, 'R', 320, 80, 440, 80, { halb: 20, hilfe: [BT.T('Widerstand R_G', 'Resistor R_G'), ''],
          hilfeText: () => BT.T(`Stellt die Verstärkung zwischen 20 und 200 ein. Für ${c.p.A}× braucht man ${c.rgText}.`,
            `Sets the gain between 20 and 200. For ${c.p.A}× you need ${c.rgText}.`) });
        c.rgLabel = BT.text(c.netz, 380, 60, '', 'klein-beschr');
        elko(c.netz, 440, 80, 440, 150, BT.T('Kondensator 10 µF (Pin 1–8)', 'Capacitor 10 µF (pins 1–8)'),
          BT.T('Lässt nur das Tonsignal durch, keine Gleichspannung – so ändert sich die Verstärkung, aber nicht der Arbeitspunkt.',
            'Passes only the audio signal, no DC – so the gain changes but not the operating point.'));
        BT.text(c.netz, 420, 120, '10 µF', 'klein-beschr', 'end');
        BT.draht(c.netz, [[440, 150], [360, 150], pin8]);
        // ---- Versorgung ----
        BT.draht(s, [pin6, [480, 40], [770, 40], [770, 160]]);
        BT.zweipol(s, 'bat', 770, 160, 770, 240, { hilfeText: () => BT.T(`Betriebsspannung ${BT.fmt(c.us, 'V')} an Pin 6. Sie begrenzt, wie weit der Ausgang ausschlagen kann.`,
          `Supply voltage ${BT.fmt(c.us, 'V')} at pin 6. It limits how far the output can swing.`) });
        c.usText = BT.text(s, 746, 206, '', 'beschr', 'end');
        BT.draht(s, [[770, 240], [770, 420]]);
        // ---- Eingang: Quelle, Koppelkondensator, Lautstärkeregler ----
        BT.zweipol(s, 'quelle', 80, 240, 80, 340, { halb: 22, wechsel: true, hilfe: [BT.T('Tonquelle', 'Audio source'), ''],
          hilfeText: BT.T('Zum Beispiel der Kopfhörerausgang eines Handys: 1 kHz mit 200 mV Scheitelwert.', 'For example the headphone output of a phone: 1 kHz with 200 mV peak.') });
        BT.draht(s, [[80, 240], [80, 190], [110, 190]]);
        BT.zweipol(s, 'C', 110, 190, 170, 190, { halb: 12, hilfe: [BT.T('Eingangs-Koppelkondensator', 'Input coupling capacitor'), ''],
          hilfeText: BT.T('Lässt das Tonsignal durch, hält aber eine Gleichspannung der Quelle vom Verstärker fern.', 'Passes the audio signal but keeps any DC voltage of the source away from the amplifier.') });
        BT.text(s, 140, 170, '1 µF', 'klein-beschr');
        BT.draht(s, [[170, 190], [200, 190], [200, 210]]);
        BT.zweipol(s, 'R', 200, 210, 200, 350, { halb: 30, hilfe: [BT.T('Lautstärkeregler (Potentiometer 10 kΩ)', 'Volume control (10 kΩ potentiometer)'), ''],
          hilfeText: () => BT.T(`Teilt das Signal: Der Schleifer greift ${c.p.vol} % ab – ${BT.fmt(c.ueinMax, 'V')} Scheitelwert an Pin 3.`,
            `Divides the signal: the wiper picks up ${c.p.vol} % – ${BT.fmt(c.ueinMax, 'V')} peak at pin 3.`) });
        BT.text(s, 186, 262, BT.T('Lautstärke', 'volume'), 'klein-beschr', 'end');
        const sch = BT.el(s, 'g');
        BT.el(sch, 'path', { d: 'M 209 295 L 219 290 L 219 300 Z', class: 'pfeilspitze' });
        BT.anschluss(sch, 219, 295);
        BT.draht(s, [[219, 295], opv.plus]);
        BT.draht(s, [[200, 350], [200, 420]]);
        // − Eingang an Masse; die Leitung springt über die Schleiferleitung
        BT.draht(s, [opv.minus, [260, 225]]);
        BT.leitungsbruecke(s, [260, 225], [260, 420], [295]);
        BT.draht(s, [pin4, [400, 420]]);
        // ---- Ausgang: Zobel-Glied, Koppel-Elko, Lautsprecher ----
        BT.draht(s, [opv.aus, [540, 260]]);
        BT.knoten(s, 540, 260);
        BT.zweipol(s, 'R', 540, 260, 540, 330, { halb: 16, hilfe: [BT.T('Zobel-Glied: 10 Ω', 'Zobel network: 10 Ω'), ''],
          hilfeText: BT.T('Mit dem 47-nF-Kondensator hält er die Last bei sehr hohen Frequenzen ohmsch – sonst kann der Verstärker schwingen.',
            'Together with the 47 nF capacitor it keeps the load resistive at very high frequencies – otherwise the amplifier may oscillate.') });
        BT.text(s, 556, 300, '10 Ω', 'klein-beschr', 'start');
        BT.zweipol(s, 'C', 540, 330, 540, 420, { halb: 12, hilfe: [BT.T('Zobel-Glied: 47 nF', 'Zobel network: 47 nF'), ''],
          hilfeText: BT.T('Für Töne ist er fast eine Unterbrechung, erst weit über dem Hörbereich lässt er Strom durch den 10-Ω-Widerstand.',
            'For audio it is almost an open circuit; only far above the audible range does it let current through the 10 Ω resistor.') });
        BT.text(s, 562, 380, '47 nF', 'klein-beschr', 'start');
        elko(s, 540, 260, 640, 260, BT.T('Ausgangs-Koppelkondensator 250 µF', 'Output coupling capacitor 250 µF'),
          () => BT.T(`Sperrt die ${BT.fmt(c.us / 2, 'V')} Gleichspannung am Ausgang und lässt nur den Ton zum Lautsprecher. Plus zeigt zum Verstärker.`,
            `Blocks the ${BT.fmt(c.us / 2, 'V')} DC at the output and passes only the sound to the loudspeaker. Plus faces the amplifier.`));
        BT.text(s, 600, 234, '250 µF', 'klein-beschr');
        c.ls = lautsprecher(s, 680, 290, { titel: BT.T('Lautsprecher 8 Ω', 'Loudspeaker 8 Ω'),
          hilfeText: () => BT.T(`Bekommt gerade ${BT.fmt(c.p8, 'W')}${c.clip ? ' – verzerrt' : ''}. Die Membran folgt der Spannung.`,
            `Receiving ${BT.fmt(c.p8, 'W')} right now${c.clip ? ' – distorted' : ''}. The cone follows the voltage.`) });
        BT.draht(s, [[640, 260], [680, 260], c.ls.oben]);
        BT.draht(s, [c.ls.unten, [680, 420]]);
        // ---- Masse ----
        BT.draht(s, [[80, 340], [80, 420], [770, 420]]);
        for (const x of [200, 260, 400, 540, 680, 730]) BT.knoten(s, x, 420);
        BT.draht(s, [[730, 420], [730, 436]]);
        masse(s, 730, 436);
        c.status = BT.text(s, 400, 452, '', 'beschr');
        // ---- Zeitdiagramme ----
        c.gEin = new BT.Zeitgraph(s, { x: 80, y: 478, b: 300, h: 62, spanne: 3, ymin: -0.25, ymax: 0.25, ymaxText: BT.T('+0,25 V', '+0.25 V'), yminText: BT.T('−0,25 V', '−0.25 V'),
          titel: BT.T('Eingang (Pin 3)', 'Input (pin 3)'), kurven: [{ klasse: 'kurve1' }] });
        c.gAus = new BT.Zeitgraph(s, { x: 460, y: 478, b: 300, h: 62, spanne: 3, ymin: -6.5, ymax: 6.5, ymaxText: BT.T('+6,5 V', '+6.5 V'), yminText: BT.T('−6,5 V', '−6.5 V'),
          titel: BT.T('Am Lautsprecher', 'At the loudspeaker'), kurven: [{ klasse: 'kurve2', name: BT.T('Ton', 'sound') }, { klasse: 'kurve3', name: BT.T('Grenzen', 'limits') }, { klasse: 'kurve3' }] });
      },
      aenderung(c) {
        c.us = parseFloat(c.p.US);
        c.umax = (c.us - 2.4) / 2;
        c.ueinMax = UQ * c.p.vol / 100;
        c.ideal = c.ueinMax * c.p.A;
        c.ampl = Math.min(c.ideal, c.umax);
        c.clip = c.ideal > c.umax;
        // Leistung am Lautsprecher aus dem (evtl. abgeschnittenen) Sinus
        let q = 0;
        for (let i = 0; i < 400; i++) { const u = BT.clamp(c.ideal * Math.sin(2 * Math.PI * i / 400), -c.umax, c.umax); q += u * u; }
        c.p8 = q / 400 / RLS;
        const rg = rFuer(c.p.A);
        c.rgText = rg === 0 ? BT.T('R_G = 0 Ω (nur der Kondensator)', 'R_G = 0 Ω (capacitor only)')
          : rg === Infinity ? BT.T('keinen R_G – Pin 1 und 8 offen', 'no R_G – pins 1 and 8 open') : BT.T(`R_G = ${BT.fmt(rg, 'Ω')}`, `R_G = ${BT.fmt(rg, 'Ω')}`);
        BT.setText(c.rgLabel, rg === Infinity ? BT.T('offen (v = 20)', 'open (v = 20)') : 'R_G = ' + BT.fmt(rg, 'Ω'));
        c.netz.style.opacity = rg === Infinity ? '0.35' : '1';
        BT.setText(c.usText, BT.fmt(c.us, 'V'));
      },
      update(c, dt) {
        c.phase = (c.phase + dt) % 1;                                  // 1 kHz in Zeitlupe: eine Schwingung pro Sekunde
        const sn = Math.sin(2 * Math.PI * c.phase);
        c.uein = c.ueinMax * sn;
        c.uaus = BT.clamp(c.ideal * sn, -c.umax, c.umax);
        c.gEin.add(c.t, [c.uein]);
        c.gAus.add(c.t, [c.uaus, c.umax, -c.umax]);
        c.ls.trichter.setAttribute('transform', `translate(${(c.uaus / 6.5 * 6).toFixed(2)},0)`);
        c.dreieck.style.fill = c.clip ? 'rgba(239,68,68,.3)' : '';
        BT.setText(c.status, c.p.vol === 0 ? BT.T('Lautstärke auf null – Stille', 'Volume at zero – silence')
          : c.clip ? BT.T('Übersteuert: Die Spitzen werden abgeschnitten – es klingt verzerrt', 'Clipping: the peaks are cut off – it sounds distorted')
            : BT.T('Sauber: Der Ausgang ist eine vergrößerte Kopie des Eingangs', 'Clean: the output is an enlarged copy of the input'));
        c.anzeige(BT.T('Eingang (Scheitelwert)', 'Input (peak)'), BT.fmt(c.ueinMax, 'V'));
        c.anzeige(BT.T('Verstärkung', 'Gain'), c.p.A + '× = ' + BT.fmt(20 * Math.log10(c.p.A), 'dB'));
        c.anzeige(BT.T('Widerstand Pin 1–8', 'Resistor pins 1–8'), c.rgText);
        c.anzeige(BT.T('Ausgang (Scheitelwert)', 'Output (peak)'), BT.fmt(c.ampl, 'V'), c.clip);
        c.anzeige(BT.T('Grenze des Ausgangs', 'Output limit'), '±' + BT.fmt(c.umax, 'V'));
        c.anzeige(BT.T('Leistung an 8 Ω', 'Power into 8 Ω'), BT.fmt(c.p8, 'W'));
        c.anzeige(BT.T('Ruhespannung an Pin 5', 'Quiescent voltage at pin 5'), BT.fmt(c.us / 2, 'V'));
        c.anzeige(BT.T('Zustand', 'State'), c.clip ? BT.T('übersteuert', 'clipping') : BT.T('unverzerrt', 'undistorted'), c.clip);
      },
    }],
  });
})();
