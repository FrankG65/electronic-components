/* Bauteil: Elektronenröhre (Triode) */
(() => {
  // Triode etwa wie ein System der ECC82 (12AU7): Durchgriff 1/μ, Raumladungsgesetz (Langmuir-Child)
  const MU = 17, K = 6.8e-4;          // Verstärkungsfaktor μ, Perveanz in A/V^1,5
  const RA = 10000;                   // Anodenwiderstand
  const ZEITLUPE_SIGNAL = 1;          // Tonsignal sichtbar mit 1 Hz (echt: einige hundert Hz bis kHz)
  const SIGNAL = 1;                   // Scheitelwert des Eingangssignals in V

  /** Anodenstrom bei Gitterspannung ug und Anodenspannung ua (Emission e = 0…1 je nach Heizung). */
  const iaVon = (ug, ua, e = 1) => {
    const ust = ug + ua / MU;          // Steuerspannung
    return ust > 0 ? e * K * Math.pow(ust, 1.5) : 0;
  };
  /** Arbeitspunkt mit Anodenwiderstand: U_a = U_B − I_a · R_a, per Bisektion. */
  const arbeitspunkt = (ug, ub, e) => {
    let a = 0, b = ub;
    for (let k = 0; k < 60; k++) {
      const m = (a + b) / 2;
      if (ub - iaVon(ug, m, e) * RA > m) a = m; else b = m;
    }
    const ua = (a + b) / 2;
    return { ua, ia: (ub - ua) / RA };
  };

  /** Schaltzeichen Triode, indirekt geheizt (DIN EN 60617-5): Kolben, Anode oben, Gitter gestrichelt,
   *  Kathode mit Heizfaden darunter. Bezugspunkt = Kolbenmitte. Anschlüsse: a (oben), g (links), k und f1/f2 (unten). */
  function triodeSym(s, x, y, r = 46, opt = {}) {
    const g = BT.el(s, 'g', { class: 'sym-triode' });
    const m = r / 46;                                   // alle inneren Maße wachsen mit dem Kolben
    const q = (v) => Math.round(v * m * 10) / 10;
    const unten = y + r + 10;
    const a = [x, y - r - 10], gi = [x - r - 10, y], k = [x + q(22), unten], f1 = [x - q(16), unten], f2 = [x + q(2), unten];
    const kolben = BT.el(g, 'circle', { cx: x, cy: y, r, class: 'symbol' });
    const L = (x1, y1, x2, y2, kl = 'draht', st) => BT.el(g, 'line', Object.assign({ x1, y1, x2, y2, class: kl }, st ? { style: st } : {}));
    // Anode: dicker Strich oben, Zuleitung nach oben
    L(x - q(20), y - q(24), x + q(20), y - q(24), 'draht dick'); L(a[0], a[1], x, y - q(24));
    // Gitter: gestrichelte Linie, Zuleitung nach links
    L(x - q(22), y, x + q(22), y, 'draht', 'stroke-dasharray:5 4'); L(gi[0], gi[1], x - q(22), y);
    // Kathode (indirekt geheizt): waagerechter Strich mit abgewinkeltem Ende, Zuleitung nach unten rechts
    BT.el(g, 'polyline', { points: `${x - q(20)},${y + q(22)} ${x - q(20)},${y + q(16)} ${x + q(22)},${y + q(16)}`, style: 'stroke:var(--draht);stroke-width:2.4;fill:none' });
    L(x + q(22), y + q(16), k[0], k[1]);
    // Heizfaden: Dach unter der Kathode, zwei Zuleitungen nach unten
    BT.el(g, 'polyline', { points: `${f1[0]},${y + q(36)} ${x - q(7)},${y + q(26)} ${f2[0]},${y + q(36)}`, style: 'stroke:var(--draht);stroke-width:2.4;fill:none' });
    L(f1[0], y + q(36), f1[0], f1[1]); L(f2[0], y + q(36), f2[0], f2[1]);
    for (const p of [a, gi, k, f1, f2]) BT.anschluss(g, p[0], p[1]);
    if (opt.titel) BT.hilfe(BT.treffer(g, x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8), opt.titel, opt.hilfeText || '');
    return { g, a, g1: gi, k, f1, f2, kolben };
  }

  BT.register({
    id: 'roehre', name: 'Elektronenröhre (Triode)',
    kurz: 'Der Vorläufer des Transistors: Eine geheizte Kathode sendet Elektronen aus, ein Gitter steuert ihren Weg zur Anode.',
    suchwoerter: ['röhre', 'triode', 'vakuumröhre', 'elektronenröhre', 'ecc83', 'ecc82', '12ax7', 'glühemission', 'gitter', 'anode', 'kathode', 'röhrenverstärker', 'gitarrenverstärker', 'audion'],
    symbol(svg) {
      triodeSym(svg, 80, 50, 36);
    },
    abschnitte: {
      aufbau: `
        <p>Eine Triode ist ein luftleer gepumpter <b>Glaskolben</b> (Vakuum) mit drei Elektroden:</p>
        <ul>
          <li>Die <b>Kathode</b> – ein kleines Nickelröhrchen, beschichtet mit Barium- und Strontiumoxid. In ihm steckt isoliert ein <b>Heizfaden</b>, der sie auf etwa 800 °C bringt (<i>indirekte Heizung</i>, typisch 6,3 V). Bei sehr alten oder Batterieröhren glüht der Faden selbst und ist zugleich die Kathode (<i>direkte Heizung</i>).</li>
          <li>Das <b>Gitter</b> – eine feine Drahtwendel aus Molybdän, die die Kathode in geringem Abstand umgibt. Die Elektronen müssen durch ihre Lücken hindurch.</li>
          <li>Die <b>Anode</b> (Platte) – ein Blech, das alles umschließt und die Elektronen auffängt.</li>
        </ul>
        <p>Ein silbrig glänzender Fleck oben im Kolben ist der <b>Getter</b>: Barium, das beim Herstellen verdampft wurde und restliche Gasmoleküle bindet. Wird er milchig weiß, ist Luft eingedrungen und die Röhre ist kaputt.</p>
        <p>Im Schaltzeichen ist der Kolben ein Kreis; die Anode ein dicker Strich oben, das Gitter eine <b>gestrichelte Linie</b> (es lässt Elektronen durch), darunter die Kathode und als kleines Dach der Heizfaden. In Doppeltrioden wie der ECC83 stecken zwei solche Systeme in einem Kolben.</p>`,
      funktion: `
        <p>Die heiße Kathode gibt Elektronen ab: Die Wärmebewegung reicht, damit sie die Oberfläche verlassen – die <b>Glühemission</b> (Edison-Richardson-Effekt). Ohne Heizung fließt gar nichts. Ist die Anode positiv gegenüber der Kathode, zieht sie die Elektronen durch das Vakuum zu sich – es fließt der <b>Anodenstrom</b> I<sub>a</sub>. Umgekehrt (Anode negativ) fließt kein Strom: Schon die einfache Zweipolröhre, die <b>Diode</b>, ist ein Gleichrichter.</p>
        <p>Das <b>Gitter</b> sitzt viel näher an der Kathode als die Anode. Macht man es leicht <b>negativ</b> (einige Volt), stößt es die Elektronen ab und bremst sie: Ein Teil kehrt zur Kathode zurück. Schon kleine Änderungen der Gitterspannung ändern den Anodenstrom stark – stärker als große Änderungen der Anodenspannung. Wie viel stärker, gibt der <b>Verstärkungsfaktor μ</b> an (bei der ECC82 etwa 17, bei der ECC83 etwa 100).</p>
        <p>Weil das Gitter negativ bleibt, fängt es kaum Elektronen ein: Es fließt praktisch <b>kein Gitterstrom</b>. Die Röhre wird also – wie ein <a href="#mosfet">MOSFET</a> – <b>leistungslos über eine Spannung gesteuert</b>.</p>
        <p class="merke">Verstärkerstufe: Mit einem <b>Anodenwiderstand</b> R<sub>a</sub> wird aus der Stromänderung eine Spannungsänderung. Steigt die Gitterspannung um 1 V, sinkt die Anodenspannung um viele Volt – das Signal kommt verstärkt und <b>umgekehrt (um 180° phasenverschoben)</b> heraus. Genau das zeigt die Animation.</p>
        <p><b>Geschichte:</b> 1904 erfand John Ambrose Fleming die Röhrendiode, 1906 setzte Lee de Forest das Gitter dazwischen („Audion“), 1912/13 bauten Robert von Lieben, Alexander Meißner und andere daraus Verstärker und Oszillatoren. Damit begann die Elektronik: Rundfunk, Telefon-Fernleitungen, Radar und die ersten Computer (ENIAC, 1945, mit rund 18 000 Röhren). Ab 1947 löste der <a href="#transistor">Transistor</a> die Röhre nach und nach ab – er braucht keine Heizung, ist winzig, robust und hält fast ewig.</p>`,
      formeln: `
        <span class="formel">I<sub>a</sub> = K · (U<sub>g</sub> + U<sub>a</sub>/μ)<sup>3/2</sup> &nbsp;&nbsp; (Raumladungsgesetz nach Langmuir und Child)</span>
        <span class="formel">S = ∂I<sub>a</sub>/∂U<sub>g</sub> &nbsp;&nbsp; (Steilheit in mA/V) &nbsp;&nbsp;&nbsp; r<sub>a</sub> = ∂U<sub>a</sub>/∂I<sub>a</sub> &nbsp;&nbsp; (Innenwiderstand)</span>
        <span class="formel">μ = S · r<sub>a</sub> &nbsp;&nbsp; (Barkhausen-Gleichung)</span>
        <span class="formel">v<sub>u</sub> = −μ · R<sub>a</sub> / (R<sub>a</sub> + r<sub>a</sub>) &nbsp;&nbsp; (Spannungsverstärkung der Kathodenbasisschaltung)</span>
        <table>
          <tr><th>Röhre</th><th>Art</th><th>μ</th><th>S</th><th>r<sub>a</sub></th><th>Heizung</th></tr>
          <tr><td>ECC83 / 12AX7</td><td>Doppeltriode</td><td>100</td><td>1,6 mA/V</td><td>62 kΩ</td><td>6,3 V / 0,3 A</td></tr>
          <tr><td>ECC82 / 12AU7</td><td>Doppeltriode</td><td>17</td><td>2,2 mA/V</td><td>7,7 kΩ</td><td>6,3 V / 0,3 A</td></tr>
          <tr><td>ECC81 / 12AT7</td><td>Doppeltriode (HF)</td><td>60</td><td>5,5 mA/V</td><td>11 kΩ</td><td>6,3 V / 0,3 A</td></tr>
          <tr><td>EL84 / 6BQ5</td><td>Endpentode</td><td>–</td><td>11 mA/V</td><td>40 kΩ</td><td>6,3 V / 0,76 A</td></tr>
          <tr><td>300B</td><td>Leistungstriode, direkt geheizt</td><td>3,9</td><td>5,5 mA/V</td><td>0,7 kΩ</td><td>5 V / 1,2 A</td></tr>
        </table>
        <p class="klein">Richtwerte aus Datenblättern. In der Animation: μ = 17, K = 0,68 mA/V<sup>3/2</sup> (ähnlich ECC82), R<sub>a</sub> = 10 kΩ, Heizung 6,3 V; das Tonsignal läuft stark verlangsamt mit 1 Hz.</p>`,
      anwendungen: `
        <ul>
          <li><b>Gitarrenverstärker</b>: Übersteuerte Röhrenstufen verzerren „weich“ und mit vielen geradzahligen Obertönen – der begehrte warme Klang. ECC83 im Vorverstärker, EL84 oder 6L6 in der Endstufe sind bis heute Standard.</li>
          <li><b>HiFi-Verstärker</b> für Liebhaber, Studio-Mikrofonvorverstärker und Kompressoren</li>
          <li><b>Röhrenradio</b> und frühes Fernsehen: Jede Stufe – Hochfrequenzverstärker, Mischer, Oszillator, Demodulator, Endstufe – war eine Röhre. Ein „Magisches Auge“ zeigte die Senderabstimmung.</li>
          <li><b>Hochleistung bei hohen Frequenzen</b>: Rundfunksender, Magnetron im Mikrowellenherd, Klystron und Wanderfeldröhre in Satelliten und Radar – hier ist die Röhre bis heute unersetzt.</li>
          <li><b>Bildröhre</b> (Braunsche Röhre) in alten Fernsehern und Oszilloskopen, <b>Röntgenröhre</b> in der Medizin – ebenfalls Glühkathoden im Vakuum</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#transistor">Transistor</a>:</b> Der Transistor übernahm die Aufgabe der Röhre: Basis ≈ Gitter, Kollektor ≈ Anode, Emitter ≈ Kathode. Er wird aber über einen Strom gesteuert und braucht nur wenige Volt statt 100–300 V.</li>
          <li><b>Mit <a href="#jfet">JFET</a> und <a href="#mosfet">MOSFET</a>:</b> Die Feldeffekttransistoren ähneln der Röhre am meisten – spannungsgesteuert, hoher Eingangswiderstand, ein JFET braucht wie die Triode eine negative Steuerspannung.</li>
          <li><b>Mit <a href="#transformator">Transformator</a>:</b> Die Anodenspannung von 250 V liefert ein Netztrafo mit Gleichrichter; die Endstufe braucht einen Ausgangsübertrager, weil die Röhre hochohmig ist und der <a href="#lautsprecher">Lautsprecher</a> nur 4–8 Ω hat.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> Koppelkondensatoren trennen die hohe Anoden-Gleichspannung vom nächsten Gitter, Elkos (oft 450 V) glätten die Anodenspannung.</li>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> Der Anodenwiderstand bestimmt die Verstärkung; ein Kathodenwiderstand erzeugt die negative Gittervorspannung automatisch (wie die Selbstvorspannung beim JFET).</li>
          <li><b>Mit <a href="#opv">Operationsverstärker</a>:</b> Die ersten Operationsverstärker (um 1940–1960) waren aus Röhren gebaut. Ihr Name stammt aus dieser Zeit: Sie führten in Analogrechnern Rechenoperationen aus.</li>
        </ul>
        <p class="merke"><b>Sicherheit:</b> Röhrengeräte arbeiten mit 250–500 V Gleichspannung, und die Siebkondensatoren bleiben nach dem Ausschalten oft minutenlang geladen. Öffnen und Reparieren nur mit Fachkenntnis.</p>`,
    },
    sims: [{
      titel: 'Triode als Verstärker: das Gitter bremst die Elektronen',
      beschreibung: 'Die geheizte Kathode sendet Elektronen aus, die zur positiven Anode fliegen. Mach das Gitter negativer – es stößt die Elektronen ab, viele kehren um, der Anodenstrom sinkt. Mit dem Tonsignal am Gitter siehst du die Verstärkung: kleine Schwankung am Gitter, große (und umgekehrte) an der Anode. <i>Signal stark verlangsamt.</i>',
      viewBox: '0 0 800 530',
      regler: [
        { id: 'ug', label: 'Gitterspannung U_g', min: -12, max: 0, schritt: 0.1, wert: -4, einheit: 'V' },
        { id: 'ub', label: 'Anodenspannung U_B', min: 50, max: 300, schritt: 5, wert: 250, einheit: 'V' },
        { id: 'heiz', label: 'Heizung', typ: 'schalter', wert: true, an: 'Ein (6,3 V)', aus: 'Aus' },
        { id: 'signal', label: 'Tonsignal am Gitter', typ: 'schalter', wert: true, an: 'Ein (±1 V)', aus: 'Aus' },
      ],
      setup(c) {
        const s = c.svg;
        c.emission = c.p.heiz ? 1 : 0; c.uSig = 0; c.ap = { ua: 0, ia: 0 }; c.teilchen = [];
        const X = 230, Y = 190, R = 46;
        const tr = triodeSym(s, X, Y, R, { titel: BT.T('Triode (Schaltzeichen)', 'Triode (circuit symbol)'),
          hilfeText: () => BT.T(`Oben die Anode, gestrichelt das Gitter, darunter die Kathode mit dem Heizfaden. Gerade fließen ${BT.fmt(c.ap.ia, 'A')} Anodenstrom.`,
            `Anode at the top, the grid dashed, below it the cathode with the heater. Anode current right now: ${BT.fmt(c.ap.ia, 'A')}.`) });
        c.kolben = tr.kolben;
        BT.text(s, X - 6, tr.a[1] - 4, 'A', 'klein-beschr', 'end');
        BT.text(s, tr.g1[0] - 8, Y - 8, 'G', 'klein-beschr', 'start');
        BT.text(s, tr.k[0] + 6, tr.k[1] - 2, 'K', 'klein-beschr', 'start');
        // Anodenwiderstand und Anodenbatterie
        const ra = BT.zweipol(s, 'R', 230, 50, 230, tr.a[1], { halb: 22, hilfe: [BT.T('Anodenwiderstand R_a', 'Anode resistor R_a'), ''],
          hilfeText: () => BT.T(`R_a = 10 kΩ. Der Anodenstrom ${BT.fmt(c.ap.ia, 'A')} erzeugt an ihm ${BT.fmt(c.ap.ia * RA, 'V')} – ändert sich der Strom, ändert sich die Anodenspannung. So wird aus der Steuerung eine Spannungsverstärkung.`,
            `R_a = 10 kΩ. The anode current ${BT.fmt(c.ap.ia, 'A')} produces ${BT.fmt(c.ap.ia * RA, 'V')} across it – when the current changes, the anode voltage changes. That is how control becomes voltage gain.`) });
        BT.text(s, 210, 92, 'R_a', 'beschr', 'end');
        BT.draht(s, [[230, 50], [360, 50], [360, 150]]);
        BT.zweipol(s, 'bat', 360, 150, 360, 250, { halb: 20, hilfe: [BT.T('Anodenbatterie U_B', 'Anode supply U_B'), ''],
          hilfeText: () => BT.T(`U_B = ${BT.fmt(c.p.ub, 'V')}, Pluspol oben. Früher lieferte das eine Anodenbatterie oder ein Netzteil mit Gleichrichterröhre.`,
            `U_B = ${BT.fmt(c.p.ub, 'V')}, positive terminal at the top. In the old days an HT battery or a power supply with a rectifier valve provided this.`) });
        c.ubText = BT.text(s, 382, 205, '', 'beschr', 'start');
        // Ausgang an der Anode
        BT.knoten(s, 230, tr.a[1]);
        BT.draht(s, [[230, tr.a[1]], [300, tr.a[1]]]);
        BT.hilfe(BT.el(s, 'circle', { cx: 305, cy: tr.a[1], r: 5, class: 'symbol' }), BT.T('Ausgang U_a', 'Output U_a'),
          () => BT.T(`Anodenspannung gerade ${BT.fmt(c.uaJetzt || 0, 'V')}. Hier greift die nächste Stufe das verstärkte Signal ab (über einen Koppelkondensator).`,
            `Anode voltage right now ${BT.fmt(c.uaJetzt || 0, 'V')}. The next stage takes the amplified signal from here (via a coupling capacitor).`));
        c.uaText = BT.text(s, 305, tr.a[1] - 12, '', 'beschr');
        // Gitterkreis: Tonsignal und Gittervorspannung in Reihe
        BT.draht(s, [tr.g1, [100, Y], [100, 205]]);
        BT.zweipol(s, 'quelle', 100, 205, 100, 258, { halb: 18, wechsel: true, hilfe: [BT.T('Tonsignal u_e', 'Audio signal u_e'), ''],
          hilfeText: () => BT.T(c.p.signal ? `Kleine Wechselspannung ±${SIGNAL} V, wie sie ein Mikrofon oder eine Gitarre (nach einer Vorstufe) liefert. Gerade ${BT.fmt(c.uSig, 'V')}.` : 'Ausgeschaltet – am Gitter liegt nur die Vorspannung.',
            c.p.signal ? `Small AC voltage ±${SIGNAL} V, as delivered by a microphone or guitar (after a preamp). Right now ${BT.fmt(c.uSig, 'V')}.` : 'Switched off – only the bias voltage is at the grid.') });
        BT.text(s, 76, 236, 'u_e', 'beschr', 'end');
        BT.zweipol(s, 'bat', 100, 312, 100, 258, { halb: 14, hilfe: [BT.T('Gittervorspannung U_g', 'Grid bias U_g'), ''],
          hilfeText: () => BT.T(`U_g = ${BT.fmt(c.p.ug, 'V')}: Minuspol zum Gitter. Je negativer, desto mehr Elektronen werden zurückgestoßen.`,
            `U_g = ${BT.fmt(c.p.ug, 'V')}: negative terminal towards the grid. The more negative, the more electrons are pushed back.`) });
        BT.text(s, 76, 292, 'U_g', 'beschr', 'end');
        c.ugText = BT.text(s, 76, 312, '', 'klein-beschr', 'end');
        // Masseleitung, Kathode
        BT.draht(s, [[100, 312], [100, 340], [360, 340], [360, 250]]);
        BT.draht(s, [tr.k, [tr.k[0], 340]]);
        BT.knoten(s, tr.k[0], 340);
        BT.knoten(s, 310, 340);
        BT.masseSym(s, 310, 340);
        // Heizkreis
        BT.draht(s, [tr.f1, [tr.f1[0], 262], [160, 262]]);
        BT.zweipol(s, 'bat', 160, 262, 160, 312, { halb: 14, hilfe: [BT.T('Heizspannung U_H', 'Heater voltage U_H'), ''],
          hilfeText: () => BT.T(c.p.heiz ? `6,3 V, etwa 0,3 A. Der Heizfaden bringt die Kathode auf rund 800 °C – erst dann treten Elektronen aus. Emission gerade ${Math.round(c.emission * 100)} %.` : `Heizung aus – die Kathode kühlt ab, Emission gerade ${Math.round(c.emission * 100)} %.`,
            c.p.heiz ? `6.3 V, about 0.3 A. The heater brings the cathode to about 800 °C – only then do electrons leave it. Emission right now ${Math.round(c.emission * 100)} %.` : `Heater off – the cathode cools down, emission right now ${Math.round(c.emission * 100)} %.`) });
        BT.text(s, 184, 292, 'U_H', 'beschr', 'start');
        BT.draht(s, [tr.f2, [tr.f2[0], 312], [160, 312]]);
        c.zustand = BT.text(s, 230, 392, '', 'beschr');
        c.fluss = new BT.Fluss(s, 'M360,250 L360,340 L252,340 L252,246 M230,134 L230,50 L360,50 L360,150', 24);

        // Blick in die Röhre: Kathode unten, Gitter, Anode oben – Elektronen fliegen sichtbar
        const bx = 440, bb = 140, oben = 70, unten = 330;
        const blick = BT.el(s, 'g');
        BT.el(blick, 'rect', { x: bx, y: oben - 16, width: bb, height: unten - oben + 40, rx: 30, class: 'glas' });
        c.anode = BT.el(blick, 'rect', { x: bx + 14, y: oben, width: bb - 28, height: 10, rx: 2, class: 'metall' });
        c.gitterY = 250;
        c.gitter = [];
        for (let i = 0; i < 9; i++) c.gitter.push(BT.el(blick, 'circle', { cx: bx + 10 + i * 15, cy: c.gitterY, r: 3, class: 'metall', style: 'stroke:var(--draht);stroke-width:1' }));
        c.kathode = BT.el(blick, 'rect', { x: bx + 14, y: 304, width: bb - 28, height: 10, rx: 3, style: 'stroke:var(--draht);stroke-width:1.2' });
        c.teilchenG = BT.el(blick, 'g', { class: 'fluss' });
        BT.text(s, bx - 6, oben + 9, BT.T('Anode', 'anode'), 'klein-beschr', 'end');
        BT.text(s, bx - 6, c.gitterY + 4, BT.T('Gitter', 'grid'), 'klein-beschr', 'end');
        BT.text(s, bx - 6, 313, BT.T('Kathode', 'cathode'), 'klein-beschr', 'end');
        BT.text(s, bx + bb / 2, 372, BT.T('Blick in die Röhre (Vakuum)', 'Inside the valve (vacuum)'), 'klein-beschr');
        BT.hilfe(BT.treffer(blick, bx, oben - 16, bb, unten - oben + 40), BT.T('Elektronen im Vakuum', 'Electrons in the vacuum'),
          () => BT.T(`Die heiße Kathode gibt Elektronen ab (Glühemission). Das Gitter bei ${BT.fmt(c.p.ug + c.uSig, 'V')} stößt sie ab – nur ein Teil kommt durch und fliegt zur Anode (${BT.fmt(c.uaJetzt || 0, 'V')}). Die übrigen kehren zur Kathode zurück.`,
            `The hot cathode emits electrons (thermionic emission). The grid at ${BT.fmt(c.p.ug + c.uSig, 'V')} repels them – only some get through and fly to the anode (${BT.fmt(c.uaJetzt || 0, 'V')}). The rest return to the cathode.`));
        c.blick = { bx, bb, oben, unten };
        for (let i = 0; i < 46; i++) c.teilchen.push({ el: BT.el(c.teilchenG, 'circle', { r: 3, class: 'e', style: 'opacity:0' }), aktiv: false });

        // Kennlinienfeld I_a(U_g)
        c.kl = new BT.Kennlinie(s, { x: 615, y: 70, b: 160, h: 200, xmin: -12, xmax: 0, ymin: 0, ymax: 0.02,
          xname: 'U_g in V', yname: BT.T('I_a von 0 bis 20 mA', 'I_a from 0 to 20 mA'), fn: () => 0, hilfeTitel: BT.T('Kennlinienfeld', 'Characteristics'),
          hilfe: BT.T('Anodenstrom über der Gitterspannung. Dünne Kurven: bei fester Anodenspannung 100, 200 und 300 V. Dicke Kurve: bei der Anodenspannung, die gerade an der Röhre liegt. Je negativer das Gitter, desto kleiner der Strom; ab einer bestimmten Spannung ist die Röhre gesperrt.',
            'Anode current versus grid voltage. Thin curves: at fixed anode voltages of 100, 200 and 300 V. Thick curve: at the anode voltage currently across the valve. The more negative the grid, the smaller the current; below a certain voltage the valve is cut off.') });
        for (const ua of [100, 200, 300]) {
          const p = [];
          for (let k = 0; k <= 60; k++) {
            const ug = -12 + 12 * k / 60, ia = iaVon(ug, ua);
            if (ia > 0.02) { p.push(c.kl.xp(-ua / MU + Math.pow(0.02 / K, 2 / 3)).toFixed(1) + ',' + c.kl.yp(0.02).toFixed(1)); break; }
            p.push(c.kl.xp(ug).toFixed(1) + ',' + c.kl.yp(ia).toFixed(1));
          }
          BT.el(c.kl.g, 'polyline', { points: p.join(' '), class: 'kurve kurve3', fill: 'none', style: 'stroke-width:1.2;opacity:.7' });
        }
        c.kl.g.appendChild(c.kl.kurve); c.kl.g.appendChild(c.kl.punkt);
        BT.text(s, 615, 300, BT.T('— bei aktuellem U_a', '— at present U_a'), 'legende kurve1', 'start');
        BT.text(s, 615, 316, BT.T('— U_a = 100 / 200 / 300 V', '— U_a = 100 / 200 / 300 V'), 'legende kurve3', 'start');

        // Zeitdiagramm: Eingang und Ausgang (Wechselanteile)
        c.graph = new BT.Zeitgraph(s, { x: 110, y: 435, b: 650, h: 76, spanne: 4, ymin: -40, ymax: 40,
          ymaxText: '+40 V', yminText: '−40 V', titel: BT.T('Verstärkung', 'Amplification'),
          kurven: [{ klasse: 'kurve2', name: BT.T('Eingang u_e × 10', 'input u_e × 10') }, { klasse: 'kurve1', name: BT.T('Ausgang Δu_a', 'output Δu_a') }] });
      },
      aenderung(c) {
        c.ap0 = arbeitspunkt(c.p.ug, c.p.ub, 1);
        BT.setText(c.ubText, BT.fmt(c.p.ub, 'V'));
        BT.setText(c.ugText, BT.fmt(c.p.ug, 'V'));
      },
      update(c, dt) {
        // Kathode heizt in einigen Sekunden auf bzw. kühlt ab (echte Röhren: 10 … 30 s)
        c.emission = BT.clamp(c.emission + (c.p.heiz ? 1 : -1) * dt / 3, 0, 1);
        const e = c.emission < 0.2 ? 0 : Math.pow(c.emission, 3);   // unterhalb von etwa 600 °C praktisch keine Emission
        c.uSig = c.p.signal ? SIGNAL * Math.sin(2 * Math.PI * ZEITLUPE_SIGNAL * c.t) : 0;
        const ug = Math.min(0, c.p.ug + c.uSig);
        c.ap = arbeitspunkt(ug, c.p.ub, e);
        c.uaJetzt = c.ap.ua;
        const ruhe = arbeitspunkt(c.p.ug, c.p.ub, e);
        // Verstärkung aus kleinem Schritt um den Arbeitspunkt
        const d = 0.05, a1 = arbeitspunkt(Math.min(0, c.p.ug + d), c.p.ub, e), a0 = arbeitspunkt(c.p.ug - d, c.p.ub, e);
        const v = (a1.ua - a0.ua) / (2 * d);
        // Steilheit bei fester Anodenspannung (Datenblattgröße): S = 1,5 · K · √(U_g + U_a/μ)
        const ust = c.p.ug + ruhe.ua / MU;
        const steil = ust > 0 ? 1.5 * K * e * Math.sqrt(ust) : 0;
        c.graph.add(c.t, [c.uSig * 10, c.ap.ua - ruhe.ua]);
        // Kennlinie bei der aktuell anliegenden Anodenspannung
        const uaFest = c.ap.ua;
        c.kl.setFn(u => iaVon(u, uaFest, e));
        c.kl.setPunkt(ug, c.ap.ia);
        // Kathode glüht
        BT.leuchte(c.kathode, [255, 120, 40], c.emission);
        // Elektronen: Austritt ∝ Emission, Durchlass am Gitter ∝ Anodenstrom / Sättigungsstrom
        const { bx, bb, oben, unten } = c.blick;
        const iVoll = iaVon(0, c.ap.ua, 1) || 1e-9;
        const durch = BT.clamp(c.ap.ia / Math.max(iVoll, 0.004), 0, 1);
        c.neu = (c.neu || 0) + dt * 26 * e;
        const gy = c.gitterY;
        for (const t of c.teilchen) {
          if (!t.aktiv && c.neu >= 1) {
            c.neu -= 1;
            Object.assign(t, { aktiv: true, x: bx + 18 + Math.random() * (bb - 36), y: 302, vy: -55, durch: Math.random() < durch });
          }
          if (!t.aktiv) continue;
          let a;
          if (t.y < gy) a = -(250 + 2 * c.ap.ua);          // hinter dem Gitter: die Anode zieht kräftig
          else if (t.durch) a = -120;                        // kommt durch die Lücken
          else a = 95;                                       // negatives Gitter bremst und schickt zurück
          t.vy += a * dt; t.y += t.vy * dt;
          if (t.y < oben + 12 || t.y > 303) { t.aktiv = false; t.el.style.opacity = 0; continue; }
          t.el.setAttribute('cx', t.x.toFixed(1)); t.el.setAttribute('cy', t.y.toFixed(1));
          t.el.style.opacity = 1;
        }
        if (c.neu > 3) c.neu = 3;
        BT.setText(c.uaText, 'U_a = ' + BT.fmt(c.ap.ua, 'V'));
        c.fluss.setV(BT.vAusStrom(c.ap.ia, 1e-3));
        c.fluss.step(dt);
        const gesperrt = c.ap.ia < 1e-5;
        BT.setText(c.zustand, e < 0.05 ? BT.T('Kathode kalt – keine Elektronen', 'cathode cold – no electrons')
          : e < 0.95 ? (c.p.heiz ? BT.T('Kathode heizt auf …', 'cathode heating up …') : BT.T('Kathode kühlt ab …', 'cathode cooling down …'))
            : gesperrt ? BT.T('Gitter so negativ: Röhre gesperrt', 'grid so negative: valve cut off') : BT.T('Röhre leitet – Anodenstrom fließt', 'valve conducting – anode current flows'));
        c.anzeige(BT.T('Anodenstrom I_a', 'Anode current I_a'), BT.fmt(c.ap.ia, 'A'));
        c.anzeige(BT.T('Anodenspannung U_a', 'Anode voltage U_a'), BT.fmt(c.ap.ua, 'V'));
        c.anzeige(BT.T('Gitterspannung jetzt', 'Grid voltage now'), BT.fmt(ug, 'V'));
        c.anzeige(BT.T('Gitterstrom', 'Grid current'), '≈ 0 A');
        c.anzeige(BT.T('Steilheit S', 'Transconductance S'), BT.fmt(steil, 'A/V'));
        c.anzeige(BT.T('Verstärkung v_u', 'Voltage gain v_u'), Math.abs(v) > 0.05 ? '−' + Math.abs(v).toFixed(1).replace('.', BT.sprache === 'en' ? '.' : ',') : '0');
        c.anzeige(BT.T('Verlustleistung an der Anode', 'Anode dissipation'), BT.fmt(c.ap.ia * c.ap.ua, 'W'), c.ap.ia * c.ap.ua > 2.75);
        c.anzeige(BT.T('Emission der Kathode', 'Cathode emission'), Math.round(e * 100) + ' %');
      },
    }],
  });
})();
