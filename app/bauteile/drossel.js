/* Bauteil: Drossel und Ferrit */
(() => {
  const L = 100e-6, R = 0.3;   // Entstördrossel
  BT.register({
    id: 'drossel', name: 'Drossel und Ferrit',
    kurz: 'Spulen gegen Störungen: Sie lassen Gleichstrom durch und bremsen hochfrequente Störsignale aus.',
    suchwoerter: ['entstörung', 'ferritkern', 'klappferrit', 'emv', 'filter', 'speicherdrossel'],
    symbol(svg) {
      BT.zweipol(svg, 'L', 15, 50, 145, 50, { halb: 32 });
      BT.el(svg, 'line', { x1: 48, y1: 32, x2: 112, y2: 32, class: 'draht' });
      BT.el(svg, 'line', { x1: 48, y1: 26, x2: 112, y2: 26, class: 'draht' });
    },
    abschnitte: {
      aufbau: `
        <p>Eine <b>Drossel</b> ist eine Spule, deren Aufgabe nicht das Speichern, sondern das <b>Bremsen</b> von Strömen ist. Gebräuchliche Formen:</p>
        <table>
          <tr><th>Bauform</th><th>Einsatz</th></tr>
          <tr><td>Axialdrossel (wie ein Widerstand mit Farbringen)</td><td>einfache Entstörung, µH-Bereich</td></tr>
          <tr><td>SMD-Drossel</td><td>auf Platinen, neben jedem Schaltregler</td></tr>
          <tr><td>Speicherdrossel mit Pulverkern</td><td>Schaltnetzteile, hält hohe Ströme ohne Sättigung aus</td></tr>
          <tr><td>Stromkompensierte Doppeldrossel</td><td>Netzfilter: zwei Wicklungen gegensinnig auf einem Ringkern</td></tr>
          <tr><td>Klappferrit / Ferritring</td><td>wird einfach über ein Kabel geklemmt</td></tr>
        </table>
        <p><b>Ferrit</b> ist ein keramischer Werkstoff aus Eisenoxid mit Zink, Mangan oder Nickel. Er leitet das Magnetfeld gut, aber den elektrischen Strom praktisch nicht – deshalb entstehen kaum Wirbelströme, und er funktioniert noch bei vielen Megahertz.</p>`,
      funktion: `
        <p>Der Blindwiderstand einer Spule wächst mit der Frequenz: X<sub>L</sub> = 2π·f·L. Für Gleichstrom ist die Drossel fast nur ein Stück Draht, für eine Störung bei 10 MHz dagegen ein großer Widerstand. Deshalb lässt sie das Nutzsignal durch und hält die Störung zurück.</p>
        <p>Ein <b>Klappferrit</b> am Kabel arbeitet etwas anders: Hin- und Rückleiter liegen gemeinsam im Ring. Ihre Felder heben sich auf, solange der Strom ordentlich hin- und zurückfließt (<b>Gegentakt</b>). Störströme, die auf allen Adern gleichzeitig laufen (<b>Gleichtakt</b>, typisch für Antennenwirkung eines Kabels), erzeugen dagegen ein Feld im Ferrit und werden gedämpft. Genau so wirkt auch die stromkompensierte Drossel.</p>
        <p class="merke">Bei hohen Frequenzen verhält sich Ferrit zunehmend wie ein <b>Widerstand</b>: Er wandelt die Störenergie in Wärme um, statt sie nur zu reflektieren. Deshalb geben Hersteller die <b>Impedanz bei 100 MHz</b> an.</p>`,
      formeln: `
        <span class="formel">X<sub>L</sub> = 2π · f · L &nbsp;&nbsp; (Blindwiderstand)</span>
        <span class="formel">Dämpfung eines LC-Tiefpasses: f<sub>g</sub> = 1 / (2π · √(L · C))</span>
        <span class="formel">a = 20 · log₁₀(U<sub>ein</sub> / U<sub>aus</sub>) dB &nbsp;&nbsp; (Dämpfung in Dezibel)</span>
        <span class="formel">Sättigung: B = µ · N · I / l &nbsp;&nbsp; – zu viel Strom macht den Kern wirkungslos</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Induktivität</td><td>bei kleiner Frequenz gemessen</td><td>1 µH … 10 mH</td></tr>
          <tr><td>Nennstrom</td><td>Dauerstrom ohne Überhitzung</td><td>0,1 … 20 A</td></tr>
          <tr><td>Sättigungsstrom</td><td>darüber bricht L ein</td><td>meist etwas über dem Nennstrom</td></tr>
          <tr><td>R<sub>DC</sub></td><td>Drahtwiderstand, erzeugt Verluste</td><td>mΩ … einige Ω</td></tr>
          <tr><td>Impedanz bei 100 MHz</td><td>Kennwert von Ferritkernen</td><td>50 … 600 Ω</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Entstörung</b> von Netzteilen, Monitorkabeln, USB- und Datenleitungen</li>
          <li><b>Speicherdrossel</b> in Schalt- und Aufwärtsreglern</li>
          <li><b>Netzfilter</b> (stromkompensierte Drossel plus Kondensatoren) in fast jedem Gerät</li>
          <li><b>Siebung</b> hinter Gleichrichtern (LC-Filter)</li>
          <li><b>Funkentstörung</b> von Motoren und Zündanlagen</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Kondensator → LC-Filter:</b> Die Drossel hält die Störung auf, der Kondensator leitet sie nach Masse ab. Erst zusammen ergibt sich eine starke Dämpfung (siehe Animation).</li>
          <li><b>Mit MOSFET und Diode:</b> Speicherdrossel im Abwärts- oder Aufwärtswandler.</li>
          <li><b>Mit Varistor und Sicherung:</b> gemeinsam der typische Netzeingang eines Geräts.</li>
          <li><b>Mit Transformator:</b> Beide nutzen denselben Effekt; der Transformator überträgt Energie, die Drossel hält sie zurück.</li>
          <li><b>Achtung Sättigung:</b> Zusammen mit großen Gleichströmen verliert ein Ferritkern seine Wirkung – dann hilft nur ein größerer Kern oder ein Luftspalt.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Störung abfangen: wie ein Filter wirkt',
      beschreibung: 'Links ein Nutzsignal mit überlagerter Störung, rechts das gefilterte Ergebnis. Schalte Drossel und Kondensator zu und ändere die Störfrequenz: Je höher sie ist, desto stärker wird sie gedämpft.',
      viewBox: '0 0 800 450',
      regler: [
        { id: 'f', label: 'Störfrequenz', min: 3, max: 7, schritt: 0.05, wert: 5.5, format: v => BT.fmt(Math.pow(10, v), 'Hz', 3) },
        { id: 'stoer', label: 'Stärke der Störung', min: 0, max: 2, schritt: 0.05, wert: 1, einheit: 'V' },
        { id: 'drossel', label: 'Drossel (100 µH)', typ: 'schalter', wert: true, an: 'eingebaut', aus: 'überbrückt' },
        { id: 'kond', label: 'Kondensator (100 nF)', typ: 'schalter', wert: true, an: 'eingebaut', aus: 'fehlt' },
      ],
      setup(c) {
        const s = c.svg;
        BT.zweipol(s, 'quelle', 70, 110, 70, 270, { wechsel: true, hilfe: [BT.T('Signal mit Störung', 'Signal with interference'), ''],
          hilfeText: () => BT.T(`5 V Nutzsignal plus eine Störung von ${BT.fmt(Math.pow(10, c.p.f), 'Hz', 3)}, Amplitude ${BT.fmt(c.p.stoer, 'V')}.`,
            `5 V useful signal plus interference at ${BT.fmt(Math.pow(10, c.p.f), 'Hz', 3)}, amplitude ${BT.fmt(c.p.stoer, 'V')}.`) });
        BT.text(s, 32, 195, '5 V', 'beschr');
        BT.draht(s, [[70, 110], [70, 70], [230, 70]]);
        c.drosselG = BT.el(s, 'g');
        BT.draht(s, [[380, 70], [520, 70], [520, 120]]);
        c.kondG = BT.el(s, 'g');
        BT.zweipol(s, 'R', 520, 120, 520, 260, { halb: 36, hilfe: [BT.T('Empfänger', 'Receiver'), ''],
          hilfeText: BT.T('Das geschützte Gerät. Es soll nur das Nutzsignal sehen.', 'The protected device. It should only see the useful signal.') });
        BT.text(s, 548, 195, BT.T('Empfänger', 'Receiver'), 'klein-beschr', 'start');
        BT.draht(s, [[520, 260], [520, 330], [70, 330], [70, 270]]);
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 350, b: 680, h: 76, spanne: 2, ymin: 2, ymax: 8, ymaxText: '8 V', yminText: '2 V',
          kurven: [{ klasse: 'kurve2', name: BT.T('vor dem Filter', 'before the filter') }, { klasse: 'kurve1', name: BT.T('nach dem Filter', 'after the filter') }] });
        c.daempfung = BT.text(s, 300, 300, '', 'beschr');
      },
      aenderung(c) {
        c.drosselG.remove(); c.drosselG = BT.el(c.svg, 'g');
        if (c.p.drossel) {
          BT.zweipol(c.drosselG, 'L', 230, 70, 380, 70, { halb: 40, kern: 1, hilfe: [BT.T('Entstördrossel 100 µH', 'Suppression choke 100 µH'), ''],
            hilfeText: () => BT.T(`Ihr Blindwiderstand wächst mit der Frequenz: bei ${BT.fmt(Math.pow(10, c.p.f), 'Hz', 3)} sind es ${BT.fmt(2 * Math.PI * Math.pow(10, c.p.f) * L, 'Ω')}. Für Gleichstrom ist sie fast nur ein Draht.`,
              `Its reactance grows with frequency: at ${BT.fmt(Math.pow(10, c.p.f), 'Hz', 3)} it is ${BT.fmt(2 * Math.PI * Math.pow(10, c.p.f) * L, 'Ω')}. For direct current it is almost just a wire.`) });
          BT.text(c.drosselG, 305, 44, BT.T('Drossel 100 µH', 'Choke 100 µH'), 'klein-beschr');
        } else {
          BT.draht(c.drosselG, [[230, 70], [380, 70]]);
          BT.text(c.drosselG, 305, 52, BT.T('überbrückt', 'bypassed'), 'klein-beschr');
        }
        c.kondG.remove(); c.kondG = BT.el(c.svg, 'g');
        if (c.p.kond) {
          BT.zweipol(c.kondG, 'C', 460, 110, 460, 290, { halb: 30, hilfe: [BT.T('Kondensator 100 nF', 'Capacitor 100 nF'), ''],
            hilfeText: BT.T('Für hohe Frequenzen ist er fast ein Kurzschluss nach Masse – er leitet die Störung ab, bevor sie das Gerät erreicht.',
              'At high frequencies it is almost a short circuit to ground – it diverts the interference before it reaches the device.') });
          BT.draht(c.kondG, [[460, 70], [460, 110]]); BT.draht(c.kondG, [[460, 290], [460, 330]]);
          // Knoten nur zeichnen, wenn hier wirklich etwas abzweigt
          BT.knoten(c.kondG, 460, 70); BT.knoten(c.kondG, 460, 330);
          BT.text(c.kondG, 430, 204, '100 nF', 'klein-beschr', 'end');
        } else {
          BT.text(c.kondG, 430, 204, BT.T('kein Kondensator', 'no capacitor'), 'klein-beschr', 'end');
        }
      },
      update(c, dt) {
        const f = Math.pow(10, c.p.f), C = 100e-9;
        const XL = c.p.drossel ? 2 * Math.PI * f * L : 0;
        const XC = c.p.kond ? 1 / (2 * Math.PI * f * C) : 1e9;
        const RL = 1000;
        // einfacher Spannungsteiler: Drossel in Reihe, Kondensator parallel zur Last
        const zPar = (XC * RL) / Math.sqrt(XC * XC + RL * RL);
        const faktor = zPar / Math.sqrt(zPar * zPar + XL * XL + R * R);
        // Die Störung ist viel zu schnell für eine Echtzeitdarstellung (kHz … MHz). Die Kurve
        // läuft deshalb in starker Zeitlupe; je höher die Störfrequenz, desto mehr Perioden
        // stehen im Fenster (c.p.f ist der Zehnerlogarithmus der Frequenz).
        const perioden = 1.5 * (1 + (c.p.f - 3));     // Perioden je Sekunde Animationszeit
        const phase = 2 * Math.PI * perioden * c.t;
        const roh = 5 + c.p.stoer * Math.sin(phase);
        const gefiltert = 5 + c.p.stoer * faktor * Math.sin(phase - 0.4);
        c.graph.add(c.t, [roh, gefiltert]);
        const dB = -20 * Math.log10(Math.max(faktor, 1e-6));
        const text = BT.T('Dämpfung: ' + dB.toFixed(1).replace('.', ','), 'Attenuation: ' + dB.toFixed(1)) + ' dB';
        BT.setText(c.daempfung, BT.T(text, text));
        c.anzeige(BT.T('Störfrequenz', 'Interference frequency'), BT.fmt(f, 'Hz', 3));
        c.anzeige(BT.T('Blindwiderstand der Drossel', 'Reactance of the choke'), c.p.drossel ? BT.fmt(XL, 'Ω') : BT.T('überbrückt', 'bypassed'));
        c.anzeige(BT.T('Blindwiderstand des Kondensators', 'Reactance of the capacitor'), c.p.kond ? BT.fmt(XC, 'Ω') : '∞');
        c.anzeige(BT.T('Rest der Störung', 'Remaining interference'), BT.fmt(c.p.stoer * faktor, 'V'));
        c.anzeige(BT.T('Dämpfung', 'Attenuation'), dB.toFixed(1).replace('.', BT.T(',', '.')) + ' dB', dB > 20);
      },
    }],
  });
})();
