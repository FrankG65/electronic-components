/* Bauteil: Drehgeber (inkrementaler Encoder) */
(() => {
  const RASTEN = 20, TEIL = 360 / RASTEN;                  // 20 Rasten je Umdrehung, eine volle Signalperiode je Raste (wie KY-040/EC11)
  const ALPHA = { A: -90, B: -90 + 36 + TEIL / 4, C: 180 }; // Lage der Abnehmer (Grad, Bildschirm); B um ¼ Teilung versetzt = 90° elektrisch
  const SEG0 = 0.375 * TEIL, SEG1 = 0.875 * TEIL;         // leitende Segmente bzw. Schlitze je Teilung
  const mod = (a, m) => ((a % m) + m) % m;
  const aufSegment = (psi) => { const u = mod(psi, TEIL); return u >= SEG0 && u < SEG1; };
  const F = (t) => BT.T(t, t);                            // zusammengesetzter Text, schon in der richtigen Sprache
  const GRAY = { 3: 0, 1: 1, 0: 2, 2: 3 };                // Reihenfolge AB im Uhrzeigersinn: 11 → 01 → 00 → 10
  const PRELLZEIT = 0.04;

  const sektor = (cx, cy, r1, r2, a1, a2) => {
    const p = (r, a) => `${(cx + r * Math.cos(a * Math.PI / 180)).toFixed(2)} ${(cy + r * Math.sin(a * Math.PI / 180)).toFixed(2)}`;
    return `M ${p(r1, a1)} L ${p(r2, a1)} A ${r2} ${r2} 0 0 1 ${p(r2, a2)} L ${p(r1, a2)} A ${r1} ${r1} 0 0 0 ${p(r1, a1)} Z`;
  };

  BT.register({
    id: 'drehgeber', name: 'Drehgeber (Encoder)',
    kurz: 'Zwei um 90° versetzte Rechtecksignale verraten, wie weit und in welche Richtung sich eine Welle dreht.',
    suchwoerter: ['encoder', 'drehgeber', 'inkrementalgeber', 'drehimpulsgeber', 'ky-040', 'ec11', 'quadratur', 'lochscheibe', 'absolutgeber', 'gray-code', 'drehknopf'],
    symbol(svg) {
      BT.el(svg, 'rect', { x: 40, y: 16, width: 64, height: 68, rx: 6, class: 'symbol' });
      BT.el(svg, 'path', { d: 'M 58 58 A 16 16 0 1 1 86 58', class: 'draht duenn', fill: 'none' });
      BT.pfeil(svg, 86, 58, -6, 10, 8, 4);
      BT.text(svg, 72, 78, 'ENC', 'klein-beschr');
      BT.draht(svg, [[104, 34], [128, 34]]); BT.draht(svg, [[104, 66], [128, 66]]);
      BT.text(svg, 138, 38, 'A', 'klein-beschr'); BT.text(svg, 138, 70, 'B', 'klein-beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Ein <b>inkrementaler Drehgeber</b> (englisch <i>rotary encoder</i>) wandelt eine Drehbewegung in Impulse um. Auf der Welle sitzt eine Scheibe mit einer regelmäßigen <b>Teilung</b>: abwechselnd leitende und nichtleitende Felder oder abwechselnd Schlitze und Stege. Zwei feststehende <b>Abnehmer A und B</b> tasten diese Teilung ab. Sie sind genau um eine Viertelteilung gegeneinander versetzt.</p>
        <ul>
          <li><b>Mechanisch</b> (etwa EC11, auf dem Modul <b>KY-040</b>): Zwei Schleiffedern gleiten über eine Kupferbahn mit Segmenten; ein dritter Kontakt C verbindet die Bahn mit Masse. Dazu kommt eine <b>Rastung</b> – eine Feder mit Kugel oder Nocke, die man bei jedem Schritt spürt. Viele Drehgeber haben außerdem einen Taster in der Achse (Anschluss SW).</li>
          <li><b>Optisch</b>: Eine Lochscheibe aus Metall oder Glas läuft durch zwei <b>Gabellichtschranken</b> (je eine <a href="#led">LED</a> und ein <a href="#fototransistor">Fototransistor</a>). Verschleißfrei, prellfrei und mit bis zu einigen tausend Strichen je Umdrehung sehr fein.</li>
          <li><b>Magnetisch</b>: Ein Ring mit vielen Magnetpolen läuft an <a href="#hall">Hall-Sensoren</a> vorbei – robust gegen Schmutz und Öl.</li>
        </ul>
        <p>Das KY-040 hat fünf Anschlüsse: <b>CLK</b> (= A), <b>DT</b> (= B), <b>SW</b> (Taster), <b>+</b> und <b>GND</b>. Auf der Platine sitzen die Pull-up-Widerstände von 10 kΩ gleich mit.</p>`,
      funktion: `
        <p>Jeder Abnehmer liefert beim Drehen ein <b>Rechtecksignal</b>: Beim mechanischen Geber schließt der Kontakt nach Masse und zieht die Leitung auf low, beim optischen schaltet der Fototransistor, wenn Licht durch einen Schlitz fällt. Weil B um eine Viertelteilung versetzt ist, sind die beiden Signale um <b>90° phasenverschoben</b> – man spricht von <b>Quadratursignalen</b>.</p>
        <p>Aus <i>einem</i> Signal könnte man nur zählen, aus beiden erkennt man auch die <b>Richtung</b>: Im Uhrzeigersinn ändert sich A zuerst, B folgt (A eilt B voraus); gegen den Uhrzeigersinn ist es umgekehrt. Die Zustandsfolge von A und B lautet im Uhrzeigersinn 11 → 01 → 00 → 10 → 11. Bei jedem Schritt ändert sich nur ein Bit – das ist ein <b>Gray-Code</b>.</p>
        <p>Ein <b>Zustandsautomat</b> im <a href="#mikrocontroller">Mikrocontroller</a> vergleicht bei jeder Flanke den alten mit dem neuen Zustand und zählt +1 oder −1. So erhält man vier Zählschritte je Signalperiode (<b>Vierfachauswertung</b>). Beim KY-040 entspricht eine Raste genau einer Periode, also vier Flanken.</p>
        <p class="merke">Mechanische Kontakte <b>prellen</b>: Beim Schließen und Öffnen federn sie einige Millisekunden lang und erzeugen ein Bündel kurzer Impulse. Eine einfache Auswertung („bei fallender Flanke von A nachsehen, was B macht“) zählt dann falsch. Abhilfe schafft eine RC-Entprellung (z.&nbsp;B. 10 kΩ und 10 nF) oder die Gray-Auswertung: Weil beim Prellen immer nur ein Signal hin- und herspringt, heben sich die zusätzlichen +1 und −1 gegenseitig auf.</p>
        <p>Ein inkrementaler Geber weiß nach dem Einschalten nicht, wo er steht – er zählt nur Änderungen. Viele optische Geber haben deshalb eine dritte Spur mit einem <b>Nullimpuls</b> (Z oder I) je Umdrehung für die Referenzfahrt. Ein <b>Absolutgeber</b> dagegen hat viele Spuren (oft im Gray-Code) oder einen magnetischen Sensor und liefert zu jeder Stellung sofort einen eindeutigen Winkelwert, auch nach einem Stromausfall – wichtig bei Robotern und Werkzeugmaschinen.</p>`,
      formeln: `
        <span class="formel">Winkel je Raste: Δφ = 360° / Rastenzahl &nbsp;&nbsp; (KY-040: 360° / 20 = 18°)</span>
        <span class="formel">Auflösung mit Vierfachauswertung: 4 · Striche je Umdrehung</span>
        <span class="formel">Winkel = Zählerstand · 360° / (4 · Striche)</span>
        <span class="formel">Signalfrequenz: f = n · Striche / 60 &nbsp;&nbsp; (n in U/min) – die Auswertung muss jede Flanke erfassen</span>
        <span class="formel">Richtung: Zustand alt → neu in der Folge 11 → 01 → 00 → 10 vorwärts = +1, rückwärts = −1</span>
        <table>
          <tr><th>Typ</th><th>Prinzip</th><th>Auflösung</th><th>Besonderheit</th></tr>
          <tr><td>KY-040 / EC11</td><td>mechanisch, Schleifer</td><td>20 Rasten, 20 Perioden je U</td><td>prellt, Lebensdauer ≈ 30 000 Umdrehungen, mit Taster</td></tr>
          <tr><td>Bourns PEC11R</td><td>mechanisch</td><td>12 … 24 Perioden je U</td><td>Bedienknopf für Geräte</td></tr>
          <tr><td>Optischer Geber (z.&nbsp;B. HEDS-5500)</td><td>Lochscheibe, Lichtschranken</td><td>96 … 1024 Striche je U</td><td>prellfrei, bis über 100 kHz Signalfrequenz</td></tr>
          <tr><td>Industriegeber</td><td>optisch, Glasscheibe</td><td>bis 10 000 Striche je U</td><td>Ausgänge A, B, Z, oft als Differenzsignal (RS-422)</td></tr>
          <tr><td>Magnetischer Absolutgeber (AS5600)</td><td>Hall-Sensoren, Magnet auf der Welle</td><td>12 Bit = 4096 Stellungen</td><td>kennt die Lage sofort nach dem Einschalten</td></tr>
        </table>
        <p class="klein">In der Animation: 20 Rasten je Umdrehung wie beim KY-040; das Prellen ist auf etwa 40 ms gedehnt, damit man es im Zeitdiagramm sieht (in Wirklichkeit meist 1 … 5 ms).</p>`,
      anwendungen: `
        <ul>
          <li><b>Bedienknopf</b> ohne Anschlag: Lautstärke am Autoradio, Menüs an 3D-Drucker, Oszilloskop und Mikrowelle</li>
          <li><b>Scrollrad der Computermaus</b> – meist ein kleiner mechanischer oder optischer Drehgeber</li>
          <li><b>Motoren mit Drehzahl- und Lageregelung:</b> Encoder am <a href="#gleichstrommotor">Gleichstrommotor</a>, in Robotern, Werkzeugmaschinen und Servoantrieben</li>
          <li><b>Längenmessung</b> mit Messrad: Kabel- und Folienschneider, Vermessungsrad</li>
          <li><b>Absolutgeber</b> in Robotergelenken, Windkraftanlagen und Lenkwinkelsensoren im Auto</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> A und B an zwei Eingänge mit Pull-up, Auswertung per Pin-Change-Interrupt oder Zustandsautomat; viele Mikrocontroller haben dafür sogar eine eigene Zählereinheit (Quadrature Decoder).</li>
          <li><b>Mit <a href="#widerstand">Widerstand</a> und <a href="#kondensator">Kondensator</a>:</b> Pull-up-Widerstände legen die Leitungen auf high; ein RC-Glied an jedem Ausgang entprellt die Kontakte.</li>
          <li><b>Mit <a href="#taster">Taster</a>:</b> gleiches Problem mit dem Prellen; der Taster in der Achse des KY-040 braucht dieselbe Behandlung.</li>
          <li><b>Mit <a href="#zaehler">Zähler</a> und <a href="#flipflop">Flipflop</a>:</b> Ein D-Flipflop, das bei der Flanke von A den Zustand von B übernimmt, liefert ein Richtungssignal für einen Vor-/Rückwärtszähler – Richtungserkennung ganz ohne Software.</li>
          <li><b>Mit <a href="#potentiometer">Potentiometer</a>:</b> Das Poti liefert eine absolute Stellung, hat aber einen Anschlag und verschleißt; der Drehgeber dreht endlos, und der Wert lebt im Speicher des Geräts.</li>
          <li><b>Mit <a href="#schrittmotor">Schrittmotor</a> und <a href="#servomotor">Servomotor</a>:</b> Ein Encoder an der Welle verrät, ob der Motor wirklich dort steht, wo er hin sollte (geschlossener Regelkreis).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Zwei Spuren, um 90° versetzt: Schritte und Richtung erkennen',
      beschreibung: 'Drehe den Knopf mit dem Regler oder schrittweise mit den Knöpfen (bei Drehzahl 0). Die Abnehmer A und B tasten die Teilung ab; im Zeitdiagramm siehst du die beiden versetzten Rechtecksignale. Vergleiche, wie die einfache Auswertung und der Zustandsautomat mit dem Prellen der mechanischen Kontakte zurechtkommen.',
      viewBox: '0 0 800 520',
      regler: [
        { id: 'n', label: 'Drehgeschwindigkeit (+ = im Uhrzeigersinn)', min: -4, max: 4, schritt: 0.1, wert: 1,
          format: (v) => BT.T((v > 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + ' Rasten/s', (v > 0 ? '+' : '') + v.toFixed(1) + ' detents/s') },
        { id: 'rechts', label: 'Eine Raste weiter', typ: 'knopf', text: '↻ rechts herum', aktivWenn: (p) => Math.abs(p.n) < 0.05 },
        { id: 'links', label: 'Eine Raste zurück', typ: 'knopf', text: '↺ links herum', aktivWenn: (p) => Math.abs(p.n) < 0.05 },
        { id: 'bauart', label: 'Bauart', typ: 'auswahl', wert: 'mech',
          optionen: [['mech', 'mechanisch, ungefiltert'], ['rc', 'mechanisch, RC-entprellt'], ['opt', 'optisch (Lochscheibe)']] },
        { id: 'null', label: 'Zähler', typ: 'knopf', text: 'auf 0 setzen' },
      ],
      setup(c) {
        const s = c.svg, CX = 180, CY = 200;
        c.pos = 0; c.ziel = null; c.basis = 0;
        c.ideal = { A: true, B: true }; c.roh = { A: true, B: true }; c.prellBis = { A: -1, B: -1 };
        c.zaehlG = 0; c.zaehlE = 0; c.zaehlI = 0; c.fehlerG = 0; c.zustand = 3; c.letzteRichtung = 0; c.letzteFlanke = -9; c.verlauf = [];
        BT.text(s, CX, 26, BT.T('Drehgeber von oben', 'Encoder seen from above'), 'beschr');
        // Gehäuse mit Rastmarken (fest)
        const gehaeuse = BT.el(s, 'circle', { cx: CX, cy: CY, r: 116, class: 'glas', style: 'fill:none' });
        for (let k = 0; k < RASTEN; k++) {
          const a = (-90 + k * TEIL) * Math.PI / 180;
          BT.el(s, 'line', { x1: CX + 110 * Math.cos(a), y1: CY + 110 * Math.sin(a), x2: CX + 116 * Math.cos(a), y2: CY + 116 * Math.sin(a), style: 'stroke:var(--gedimmt);stroke-width:1.5' });
        }
        BT.hilfe(gehaeuse, BT.T('Gehäuse mit Rastung', 'Housing with detents'),
          () => BT.T(`Die Striche am Rand sind die ${RASTEN} Rastpositionen (alle ${TEIL}°). Eine Feder drückt die Welle in die nächste Raste – das spürbare Klicken. In jeder Raste sind beim KY-040 beide Kontakte offen (A = B = high).`,
            `The marks on the rim are the ${RASTEN} detent positions (every ${TEIL}°). A spring pushes the shaft into the nearest detent – the click you can feel. In every detent both KY-040 contacts are open (A = B = high).`));
        // drehende Scheibe
        c.scheibe = BT.el(s, 'g');
        c.grund = BT.el(c.scheibe, 'circle', { cx: CX, cy: CY, r: 104, class: 'flaeche' });
        c.ring = BT.el(c.scheibe, 'path', { d: sektor(CX, CY, 52, 62, 0, 180) + ' ' + sektor(CX, CY, 52, 62, 180, 360), class: 'metall' });
        c.segmente = [];
        for (let k = 0; k < RASTEN; k++)
          c.segmente.push(BT.el(c.scheibe, 'path', { d: sektor(CX, CY, 58, 100, SEG0 + k * TEIL, SEG1 + k * TEIL), class: 'metall' }));
        BT.el(c.scheibe, 'circle', { cx: CX, cy: CY, r: 34, class: 'symbol' });
        BT.el(c.scheibe, 'line', { x1: CX, y1: CY - 8, x2: CX, y2: CY - 30, style: 'stroke:var(--akzent2);stroke-width:5;stroke-linecap:round' });
        BT.hilfe(BT.treffer(s, CX - 104, CY - 104, 208, 208), BT.T('Codescheibe mit Drehknopf', 'Code disc with knob'),
          () => c.p.bauart === 'opt'
            ? BT.T(`Lochscheibe mit ${RASTEN} Schlitzen. Wo ein Schlitz unter der Lichtschranke steht, fällt Licht auf den Fototransistor und das Signal wird low. Gerade gedreht: ${BT.fmt(c.pos * TEIL, '°')}.`,
              `Slotted disc with ${RASTEN} slots. Where a slot is under the light barrier, light reaches the phototransistor and the signal goes low. Turned so far: ${BT.fmt(c.pos * TEIL, '°')}.`)
            : BT.T(`Kupferbahn mit ${RASTEN} Segmenten, alle über den inneren Ring mit dem Kontakt C (Masse) verbunden. Berührt eine Schleiffeder ein Segment, zieht sie ihre Leitung auf low. Gerade gedreht: ${BT.fmt(c.pos * TEIL, '°')}.`,
              `Copper track with ${RASTEN} segments, all connected via the inner ring to contact C (ground). When a wiper touches a segment it pulls its line low. Turned so far: ${BT.fmt(c.pos * TEIL, '°')}.`));
        // Abnehmer
        c.feder = {}; c.schranke = {}; c.led = {};
        for (const k of ['A', 'B', 'C']) {
          const a = ALPHA[k] * Math.PI / 180, ri = k === 'C' ? 57 : 80;
          const g = BT.el(s, 'g');
          c.feder[k] = g;
          BT.el(g, 'line', { x1: CX + 124 * Math.cos(a), y1: CY + 124 * Math.sin(a), x2: CX + ri * Math.cos(a), y2: CY + ri * Math.sin(a), style: 'stroke:var(--akzent2);stroke-width:3;stroke-linecap:round' });
          BT.el(g, 'circle', { cx: CX + ri * Math.cos(a), cy: CY + ri * Math.sin(a), r: 4, style: 'fill:var(--akzent2)' });
          const lab = BT.text(s, CX + 136 * Math.cos(a), CY + 136 * Math.sin(a) + 5, k, 'beschr');
          if (k === 'C') { c.cText = lab; continue; }
          const sg = BT.el(s, 'g', { transform: `rotate(${ALPHA[k]} ${CX} ${CY})` });
          c.schranke[k] = sg;
          BT.el(sg, 'rect', { x: CX + 72, y: CY - 7, width: 36, height: 14, rx: 3, class: 'symbol', style: 'fill:none' });
          c.led[k] = BT.el(sg, 'circle', { cx: CX + 89, cy: CY, r: 5, class: 'glas' });
          BT.hilfe(BT.treffer(s, CX + 136 * Math.cos(a) - 18, CY + 136 * Math.sin(a) - 16, 36, 30),
            k === 'A' ? BT.T('Abnehmer A (CLK)', 'Pickup A (CLK)') : BT.T('Abnehmer B (DT)', 'Pickup B (DT)'),
            () => {
              const lo = !c.roh[k];
              const art = c.p.bauart === 'opt' ? BT.T('Lichtschranke', 'light barrier') : BT.T('Schleiffeder', 'wiper');
              return BT.T(`${art.charAt(0).toUpperCase() + art.slice(1)} ${k}${k === 'B' ? ', um eine Viertelteilung (4,5° = 90° elektrisch) gegen A versetzt' : ''}. Signal gerade ${lo ? 'low (0 V)' : 'high (5 V)'}.`,
                `${art.charAt(0).toUpperCase() + art.slice(1)} ${k}${k === 'B' ? ', offset from A by a quarter pitch (4.5° = 90° electrical)' : ''}. Signal currently ${lo ? 'low (0 V)' : 'high (5 V)'}.`);
            });
        }
        const aC = ALPHA.C * Math.PI / 180;
        BT.hilfe(BT.treffer(s, CX + 136 * Math.cos(aC) - 16, CY - 16, 32, 30), BT.T('Kontakt C (Masse)', 'Contact C (ground)'),
          () => c.p.bauart === 'opt' ? BT.T('Beim optischen Geber gibt es keinen Schleifer – die Lichtschranken sind berührungslos.', 'An optical encoder has no wiper – the light barriers work without contact.')
            : BT.T('Gemeinsamer Kontakt: schleift auf dem inneren Ring und verbindet alle Segmente mit Masse.', 'Common contact: slides on the inner ring and connects all segments to ground.'));
        // Zählerstand und Gray-Code-Zustände
        c.zText = BT.text(s, CX, 362, '', 'gross-beschr');
        c.eText = BT.text(s, CX, 386, '', 'klein-beschr');
        BT.text(s, CX, 418, BT.T('Zustand A B (Gray-Code)', 'State A B (Gray code)'), 'klein-beschr');
        c.kaesten = [];
        ['11', '01', '00', '10'].forEach((t, i) => {
          const x = 52 + i * 66;
          const r = BT.el(s, 'rect', { x, y: 428, width: 56, height: 32, rx: 6, class: 'flaeche' });
          BT.text(s, x + 28, 450, t, 'beschr');
          c.kaesten.push(r);
          if (i < 3) BT.pfeil(s, x + 66, 444, 1, 0, 8, 4);
        });
        BT.text(s, CX, 482, BT.T('→ im Uhrzeigersinn · ← dagegen', '→ clockwise · ← anticlockwise'), 'klein-beschr');
        BT.hilfe(BT.treffer(s, 48, 424, 264, 40), BT.T('Zustandsfolge', 'State sequence'),
          () => BT.T(`Im Uhrzeigersinn durchlaufen A und B die Folge 11 → 01 → 00 → 10 → 11, dagegen rückwärts. Bei jedem Schritt ändert sich nur ein Bit. Der Zustandsautomat zählt daraus +1 oder −1 – gerade ${c.zaehlG} Flanken.`,
            `Clockwise, A and B run through 11 → 01 → 00 → 10 → 11, anticlockwise backwards. Only one bit changes per step. The state machine counts +1 or −1 from this – currently ${c.zaehlG} edges.`));
        // Zeitdiagramme
        c.gA = new BT.Zeitgraph(s, { x: 380, y: 50, b: 390, h: 66, spanne: 1.5, ymin: 0, ymax: 6, ymaxText: '6 V', yminText: '0 V',
          kurven: [{ klasse: 'kurve1', name: BT.T('Signal A (CLK)', 'Signal A (CLK)') }] });
        c.gB = new BT.Zeitgraph(s, { x: 380, y: 150, b: 390, h: 66, spanne: 1.5, ymin: 0, ymax: 6, ymaxText: '6 V', yminText: '0 V',
          kurven: [{ klasse: 'kurve2', name: BT.T('Signal B (DT)', 'Signal B (DT)') }] });
        c.rText = BT.text(s, 575, 262, '', 'beschr');
        // Beschaltung des KY-040: Pull-ups, Kontakte nach Masse, Mikrocontroller
        c.schaltung = BT.el(s, 'g');
        const q = c.schaltung;
        BT.text(q, 404, 305, '+5 V', 'beschr', 'end');
        BT.draht(q, [[410, 300], [530, 300]]);
        BT.knoten(q, 430, 300);
        const pull = BT.T('Pull-up-Widerstand 10 kΩ', 'Pull-up resistor 10 kΩ');
        BT.zweipol(q, 'R', 430, 300, 430, 390, { halb: 18, hilfe: [pull, ''], hilfeText: BT.T('Zieht Leitung A auf 5 V (high), solange der Kontakt offen ist.', 'Pulls line A to 5 V (high) as long as the contact is open.') });
        BT.zweipol(q, 'R', 530, 300, 530, 350, { halb: 14, hilfe: [pull, ''], hilfeText: BT.T('Zieht Leitung B auf 5 V (high), solange der Kontakt offen ist.', 'Pulls line B to 5 V (high) as long as the contact is open.') });
        BT.text(q, 414, 349, '10 kΩ', 'klein-beschr', 'end');
        BT.text(q, 514, 329, '10 kΩ', 'klein-beschr', 'end');
        BT.knoten(q, 430, 390); BT.knoten(q, 530, 350);
        BT.draht(q, [[530, 350], [640, 350]]);
        BT.draht(q, [[530, 350], [530, 420]]);
        BT.leitungsbruecke(q, [430, 390], [640, 390], [530]);
        BT.draht(q, [[430, 390], [430, 420]]);
        BT.text(q, 588, 343, 'B (DT)', 'klein-beschr');
        BT.text(q, 588, 383, 'A (CLK)', 'klein-beschr');
        c.sA = BT.zweipol(q, 'schalter', 430, 420, 430, 470, { halb: 18, hilfe: [BT.T('Kontakt A', 'Contact A'), ''],
          hilfeText: () => BT.T(`Schleiffeder A auf der Kupferbahn – gerade ${c.roh.A ? 'offen: A = high' : 'geschlossen: A = low'}.`, `Wiper A on the copper track – currently ${c.roh.A ? 'open: A = high' : 'closed: A = low'}.`) });
        c.sB = BT.zweipol(q, 'schalter', 530, 420, 530, 470, { halb: 18, hilfe: [BT.T('Kontakt B', 'Contact B'), ''],
          hilfeText: () => BT.T(`Schleiffeder B auf der Kupferbahn – gerade ${c.roh.B ? 'offen: B = high' : 'geschlossen: B = low'}.`, `Wiper B on the copper track – currently ${c.roh.B ? 'open: B = high' : 'closed: B = low'}.`) });
        BT.text(q, 412, 450, 'S_A', 'beschr', 'end');
        BT.text(q, 512, 450, 'S_B', 'beschr', 'end');
        BT.draht(q, [[430, 470], [430, 486], [530, 486], [530, 470]]);
        BT.knoten(q, 480, 486);
        BT.masseSym(q, 480, 486, 'masse', { titel: BT.T('Kontakt C an Masse', 'Contact C to ground'), hilfeText: BT.T('Der gemeinsame Kontakt C liegt an Masse (0 V). Ein geschlossener Kontakt zieht seine Leitung deshalb auf low.', 'The common contact C is connected to ground (0 V). A closed contact therefore pulls its line low.') });
        BT.text(q, 466, 480, 'C', 'klein-beschr', 'end');
        BT.block(q, 640, 320, 130, 100, 'µC', { b: ['links', 0.3], a: ['links', 0.7] },
          { titel: BT.T('Mikrocontroller', 'Microcontroller'),
            hilfeText: () => BT.T(`Liest A und B an zwei Eingängen. Der Zustandsautomat steht bei ${c.zaehlG} Flanken = ${BT.fmt(c.zaehlG / 4, '')} Rasten, die einfache Auswertung bei ${c.zaehlE}.`,
              `Reads A and B on two inputs. The state machine is at ${c.zaehlG} edges = ${BT.fmt(c.zaehlG / 4, '')} detents, the simple method at ${c.zaehlE}.`) });
        BT.text(q, 650, 354, 'B', 'klein-beschr', 'start');
        BT.text(q, 650, 394, 'A', 'klein-beschr', 'start');
        c.mcText = BT.text(q, 705, 404, '', 'klein-beschr');
        c.hinweisSchaltung = BT.text(s, 590, 284, '', 'klein-beschr');
      },
      aenderung(c, was) {
        if (was === 'rechts' || was === 'links') {
          const start = c.ziel != null ? c.ziel : Math.round(c.pos);
          c.ziel = start + (was === 'rechts' ? 1 : -1);
        }
        if (was === 'null') { c.zaehlG = 0; c.zaehlE = 0; c.zaehlI = 0; c.fehlerG = 0; c.basis = Math.round(c.pos); c.verlauf = []; }
        const opt = c.p.bauart === 'opt';
        c.grund.setAttribute('class', opt ? 'metall' : 'flaeche');
        c.segmente.forEach(e => { e.setAttribute('class', opt ? '' : 'metall'); e.style.fill = opt ? 'var(--graph-bg)' : ''; });
        c.ring.style.display = opt ? 'none' : '';
        c.cText.style.display = opt ? 'none' : '';
        for (const k of ['A', 'B', 'C']) c.feder[k].style.display = opt ? 'none' : '';
        for (const k of ['A', 'B']) c.schranke[k].style.display = opt ? '' : 'none';
        c.schaltung.style.opacity = opt ? 0.35 : 1;
        BT.setText(c.hinweisSchaltung, opt ? BT.T('Schaltung gilt für den mechanischen KY-040', 'Circuit applies to the mechanical KY-040')
          : c.p.bauart === 'rc' ? BT.T('mit RC-Gliedern an A und B (hier nicht gezeichnet)', 'with RC networks on A and B (not drawn here)') : '');
      },
      update(c, dt) {
        const n = 12, h = dt / n, prellt = c.p.bauart === 'mech';
        for (let i = 0; i < n; i++) {
          const t = c.t - dt + (i + 1) * h;
          // Bewegung: Knopfschritt, gleichmäßiges Drehen oder Einrasten
          if (Math.abs(c.p.n) >= 0.05) { c.ziel = null; c.pos += c.p.n * h; }
          else if (c.ziel != null) {
            const d = c.ziel - c.pos, schritt = 5 * h;
            if (Math.abs(d) <= schritt) { c.pos = c.ziel; c.ziel = null; } else c.pos += Math.sign(d) * schritt;
          } else c.pos += (Math.round(c.pos) - c.pos) * Math.min(1, h * 14);
          const theta = c.pos * TEIL;
          for (const k of ['A', 'B']) {
            const neu = !aufSegment(ALPHA[k] - theta);      // high = Kontakt offen bzw. kein Licht
            if (neu !== c.ideal[k]) {
              if (k === 'A' && !neu) c.zaehlI += c.ideal.B ? 1 : -1;   // Bezug: dieselbe Auswertung ohne Prellen
              c.ideal[k] = neu; if (prellt) c.prellBis[k] = t + PRELLZEIT;
            }
            let r = c.ideal[k];
            if (prellt && t < c.prellBis[k]) r = Math.random() < 0.25 ? !c.roh[k] : c.roh[k];
            if (r !== c.roh[k]) {
              const vorher = { A: c.roh.A ? 5 : 0, B: c.roh.B ? 5 : 0 };
              // einfache Auswertung: fallende Flanke an A, Richtung aus B
              if (k === 'A' && !r) c.zaehlE += c.roh.B ? 1 : -1;
              c.roh[k] = r;
              const code = (c.roh.A ? 2 : 0) + (c.roh.B ? 1 : 0);
              const d = (GRAY[code] - GRAY[c.zustand] + 4) % 4;
              if (d === 1) c.zaehlG++; else if (d === 3) c.zaehlG--; else if (d === 2) c.fehlerG++;
              c.zustand = code; c.letzteFlanke = t;
              c.gA.add(t, [vorher.A]); c.gB.add(t, [vorher.B]);
              c.gA.add(t, [c.roh.A ? 5 : 0]); c.gB.add(t, [c.roh.B ? 5 : 0]);
            }
          }
        }
        { c.gA.add(c.t, [c.roh.A ? 5 : 0]); c.gB.add(c.t, [c.roh.B ? 5 : 0]); }
        c.scheibe.setAttribute('transform', `rotate(${(c.pos * TEIL % 360).toFixed(2)} 180 200)`);
        for (const k of ['A', 'B']) BT.leuchte(c.led[k], [250, 204, 21], c.roh[k] ? 0 : 1);
        c.sA.g.setzen(!c.roh.A); c.sB.g.setzen(!c.roh.B);
        c.kaesten.forEach((r, i) => { r.style.fill = i === GRAY[c.zustand] ? 'var(--akzent-hell)' : ''; r.style.stroke = i === GRAY[c.zustand] ? 'var(--akzent)' : ''; });
        const soll = c.zaehlI;
        // Richtung aus der Zähleränderung der letzten 0,3 s – einzelne Prellimpulse kippen sie so nicht um
        c.verlauf.push([c.t, c.zaehlG]);
        while (c.verlauf.length > 1 && c.verlauf[0][0] < c.t - 0.3) c.verlauf.shift();
        const dz = c.zaehlG - c.verlauf[0][1];
        if (dz) c.letzteRichtung = Math.sign(dz);
        const steht = c.t - c.letzteFlanke > 0.6;
        const richtung = steht ? BT.T('Stillstand', 'stationary')
          : c.letzteRichtung > 0 ? BT.T('im Uhrzeigersinn – A eilt B voraus', 'clockwise – A leads B') : BT.T('gegen den Uhrzeigersinn – B eilt A voraus', 'anticlockwise – B leads A');
        BT.setText(c.rText, F(BT.T('Erkannte Richtung: ', 'Detected direction: ') + richtung));
        const rasten = c.zaehlG / 4;
        const rastenTxt = Number.isInteger(rasten) ? String(rasten) : rasten.toFixed(2).replace('.', BT.T(',', '.'));
        BT.setText(c.zText, F(BT.T('Zählerstand: ', 'Count: ') + rastenTxt.replace('-', '−')));
        BT.setText(c.eText, F(BT.T(`einfache Auswertung: ${c.zaehlE} · tatsächlich: ${soll}`, `simple method: ${c.zaehlE} · actual: ${soll}`).replace(/-/g, '−')));
        BT.setText(c.mcText, F(BT.T(`${c.zaehlG} Flanken`, `${c.zaehlG} edges`).replace('-', '−')));
        c.anzeige(BT.T('Drehzahl', 'Speed'), F(BT.fmt(Math.abs(c.p.n) * 60 / RASTEN, 'U/min').replace('U/min', BT.T('U/min', 'rpm'))));
        c.anzeige(BT.T('Signalfrequenz', 'Signal frequency'), BT.fmt(Math.abs(c.p.n), 'Hz'));
        c.anzeige(BT.T('Winkel seit Nullsetzen', 'Angle since reset'), BT.fmt((c.pos - c.basis) * TEIL, '°'));
        c.anzeige(BT.T('Zustandsautomat', 'State machine'), F(BT.T(`${rastenTxt} Rasten (${c.zaehlG} Flanken)`, `${rastenTxt} detents (${c.zaehlG} edges)`).replace(/-/g, '−')));
        c.anzeige(BT.T('Einfache Auswertung', 'Simple method'), F(String(c.zaehlE).replace('-', '−') + (c.zaehlE !== soll ? BT.T(' – verzählt!', ' – miscounted!') : '')), c.zaehlE !== soll);
        c.anzeige(BT.T('Tatsächlich gedreht', 'Actually turned'), F(BT.T(`${soll} Rasten`, `${soll} detents`).replace('-', '−')));
        c.anzeige(BT.T('Richtung', 'Direction'), steht ? BT.T('Stillstand', 'stationary') : c.letzteRichtung > 0 ? BT.T('im Uhrzeigersinn', 'clockwise') : BT.T('gegen den Uhrzeigersinn', 'anticlockwise'));
        c.anzeige(BT.T('Zustand A B', 'State A B'), (c.roh.A ? '1' : '0') + ' ' + (c.roh.B ? '1' : '0'));
      },
    }],
  });
})();
