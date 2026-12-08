/* Bauteil: Bürstenloser Gleichstrommotor (BLDC) mit Hall-Sensoren und Blockkommutierung */
(() => {
  const UB = 12;            // Versorgung in V
  const RW = 4;             // Widerstand zweier Wicklungen in Reihe in Ω
  const KM = 0.035;         // Motorkonstante in V·s/rad = N·m/A
  const J = 2e-5;           // Trägheitsmoment Läufer + Lüfterrad in kg·m²
  const MR = 0.002;         // Reibmoment in N·m
  const BV = 4e-6;          // Luft- und Lagerreibung in N·m·s/rad
  const ZEITLUPE = 100;
  const ST = [200, 200];    // Mitte des Ständers
  const RA = 140, RI = 116, RP = 56, RR = 48;
  const ROT = '#ef4444', GRUEN = '#16a34a', ORANGE = '#f59e0b', BLAU = '#3b82f6';
  const SPULEN = [['U', 90], ['V', 210], ['W', 330]];        // Lage der drei Spulen (mathematischer Winkel)
  const HALL = [['H1', 30], ['H2', 150], ['H3', 270]];       // Hall-Sensoren zwischen den Spulen
  // Feldrichtung (dorthin zeigt der Nordpol des Läufers) für jede Kombination „Plus-Spule / Minus-Spule“
  const FELD = { 0: ['W', 'V'], 60: ['U', 'V'], 120: ['U', 'W'], 180: ['V', 'W'], 240: ['V', 'U'], 300: ['W', 'U'] };
  const rad = (g) => g * Math.PI / 180;
  const xy = (r, a) => [ST[0] + r * Math.cos(a), ST[1] - r * Math.sin(a)];
  const norm = (g) => ((g % 360) + 360) % 360;
  /** Hall-Code (H1 H2 H3) für einen Läuferwinkel in Grad: high, wenn der Nordpol näher ist. */
  const hallCode = (g) => HALL.map(([, a]) => (Math.cos(rad(g - a)) > 0 ? 1 : 0));

  /** Kommutierungstabelle: 6 Sektoren zu je 60°, das Feld eilt dem Läufer um 60 … 120° voraus. */
  function tabelle(vorwaerts) {
    const zeilen = [];
    for (let k = 0; k < 6; k++) {
      const mitte = 60 * k + 30;
      const feld = norm(vorwaerts ? 60 * k + 120 : 60 * k - 60);
      const [plus, minus] = FELD[feld];
      zeilen.push({ hall: hallCode(mitte), feld, plus, minus });
    }
    return zeilen;
  }

  BT.register({
    id: 'bldc', name: 'Bürstenloser Motor (BLDC)',
    kurz: 'Magnet im Läufer, Spulen im Ständer, Elektronik statt Bürsten: Hall-Sensoren melden die Lage, und der Treiber schaltet die drei Spulen reihum.',
    suchwoerter: ['bldc', 'bürstenlos', 'brushless', 'bürstenloser motor', 'ec-motor', 'elektronisch kommutiert', 'hall-sensor', 'hallsensor', 'kommutierung', 'blockkommutierung', 'drohne', 'lüfter', 'festplatte', 'esc', 'außenläufer', 'drehstrom', 'u v w', 'foc'],
    symbol(svg) {
      BT.draht(svg, [[80, 4], [80, 22]]);
      BT.draht(svg, [[80, 78], [80, 96]]);
      BT.maschineSym(svg, 80, 50, 28, 'M');
      BT.text(svg, 80, 72, '3~', 'klein-beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Beim bürstenlosen Gleichstrommotor (<i>brushless DC</i>, BLDC, auch <b>EC-Motor</b> für „elektronisch kommutiert“) ist der klassische <a href="#gleichstrommotor">Gleichstrommotor</a> gewissermaßen umgedreht: Die <b>Wicklungen</b> sitzen im feststehenden <b>Ständer</b>, der <b>Läufer</b> trägt <b>Dauermagnete</b>. Weil sich die Spulen nicht drehen, braucht man weder Bürsten noch Kommutator – die Arbeit des Umschaltens übernimmt eine Elektronik.</p>
        <p>Der Ständer hat drei Wicklungsstränge <b>U, V und W</b>, meist im Stern geschaltet, so dass nur drei Leitungen zum Motor führen. Bei kleinen Motoren liegen sie auf 3, 6, 9 oder 12 Zähnen; der Läufer hat 2, 4, 8 oder 14 Magnetpole. Es gibt zwei Bauarten:</p>
        <ul>
          <li><b>Innenläufer</b>: Magnetläufer innen, Spulen außen – schnell drehend, z. B. in Werkzeugen und Modellautos</li>
          <li><b>Außenläufer</b>: Die Magnetglocke dreht sich außen um den Spulenstern – viel Drehmoment, typisch für Drohnen, PC-Lüfter und Festplatten</li>
        </ul>
        <p>Damit die Elektronik weiß, welche Spulen sie bestromen muss, sitzen bei vielen Motoren drei <b>Hall-Sensoren</b> im Ständer. Ein Hall-Sensor ist ein Halbleiter, der ein Magnetfeld erkennt: Sein Ausgang ist high, wenn ein Nordpol vor ihm steht, und low bei einem Südpol. Motoren ohne Sensoren (<i>sensorless</i>) erkennen die Lage aus der Gegenspannung in der gerade unbestromten Wicklung.</p>`,
      funktion: `
        <p>Die drei Hall-Sensoren sind um 120° (elektrisch) versetzt. Zusammen liefern sie einen 3-Bit-Code, der sich bei einer Umdrehung des Magnetfelds sechsmal ändert – jeder Code steht für einen <b>Sektor</b> von 60°. Für jeden Sektor schaltet der Treiber genau zwei Stränge ein: einen an Plus, einen an Minus, der dritte bleibt offen. Diese Zuordnung steht in der <b>Kommutierungstabelle</b>.</p>
        <p>Die Tabelle ist so gewählt, dass das Ständerfeld dem Läufermagneten immer um <b>60 … 120°</b> vorauseilt. Der Magnet wird also ständig „vorwärts gezogen“, wie ein Esel hinter der Möhre. Bevor er das Feld erreicht, meldet der nächste Hall-Wechsel den neuen Sektor, und der Treiber schaltet das Feld weiter. Diese sechsstufige Umschaltung heißt <b>Blockkommutierung</b>. Für die andere Drehrichtung verwendet die Elektronik eine Tabelle, bei der das Feld um 60 … 120° <b>nacheilt</b>.</p>
        <p>Die <b>Drehzahl</b> stellt man wie beim Bürstenmotor über die Spannung ein, hier per <b>PWM</b> an den Brückentransistoren: Die drehenden Magnete erzeugen in den Wicklungen eine Gegenspannung E = k · ω, und es fließt nur so viel Strom, wie die Differenz zur mittleren Spannung zulässt.</p>
        <p>Aufwendigere Regler bestromen alle drei Stränge gleichzeitig mit sinusförmigen Strömen (<b>feldorientierte Regelung</b>, FOC). Das Feld dreht dann gleichmäßig statt in 60°-Sprüngen – der Motor läuft leiser und mit weniger Drehmomentwelligkeit.</p>
        <p class="merke">Vorteile gegenüber dem Bürstenmotor: kein Bürstenverschleiß, keine Funken, höherer Wirkungsgrad (80 … 95 %), sehr hohe Drehzahlen und lange Lebensdauer. Der Preis ist die Elektronik – ohne Treiber dreht sich ein BLDC-Motor nicht; an Gleichspannung angeschlossen zuckt er nur in eine Position.</p>`,
      formeln: `
        <span class="formel">Sektor = 60° elektrisch &nbsp;&nbsp; 6 Kommutierungen je elektrischer Umdrehung</span>
        <span class="formel">θ<sub>elektrisch</sub> = p · θ<sub>mechanisch</sub> &nbsp;&nbsp; (p Polpaarzahl)</span>
        <span class="formel">f<sub>Hall</sub> = p · n / 60 &nbsp;&nbsp; (Frequenz eines Hall-Signals, n in U/min)</span>
        <span class="formel">U<sub>mittel</sub> = D · U<sub>B</sub> = I · R + E &nbsp;&nbsp; E = k · ω &nbsp;&nbsp; M = k · I</span>
        <span class="formel">n<sub>0</sub> ≈ K<sub>V</sub> · U &nbsp;&nbsp; (K<sub>V</sub> in U/min je Volt, Angabe bei Modellbaumotoren)</span>
        <table>
          <tr><th>Kennwert</th><th>PC-Lüfter 120 mm</th><th>Drohnenmotor 2207, 1750 KV</th><th>Festplattenmotor</th><th>E-Bike-Nabenmotor</th></tr>
          <tr><td>Spannung</td><td>12 V</td><td>4S-Akku, ≈ 15 V</td><td>12 V</td><td>36 … 48 V</td></tr>
          <tr><td>Drehzahl</td><td>≈ 600 … 2000 U/min</td><td>bis ≈ 25 000 U/min</td><td>5400 / 7200 U/min (geregelt)</td><td>≈ 200 … 350 U/min</td></tr>
          <tr><td>Strom / Leistung</td><td>≈ 0,1 … 0,3 A</td><td>bis ≈ 40 A (≈ 600 W)</td><td>≈ 0,5 A</td><td>≈ 250 … 500 W</td></tr>
          <tr><td>Lagegeber</td><td>ein Hall-Sensor im Lüfter-IC</td><td>sensorlos (Gegenspannung)</td><td>sensorlos</td><td>3 Hall-Sensoren</td></tr>
          <tr><td>Bauart</td><td>Außenläufer</td><td>Außenläufer</td><td>Außenläufer</td><td>Außenläufer (Nabe dreht)</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: zweipoliger Läufer (elektrischer = mechanischer Winkel), 12 V, Wicklungswiderstand 4 Ω, k = 0,035 V·s/rad (Leerlauf bei voller PWM ≈ 3200 U/min). Der Läufer dreht 100-mal langsamer als berechnet.</p>`,
      anwendungen: `
        <ul>
          <li><b>Lüfter</b> in PCs, Netzteilen und Kühlschränken – fast alle sind heute bürstenlos</li>
          <li><b>Drohnen und Modellflugzeuge</b>: Außenläufer mit Regler (ESC, <i>electronic speed controller</i>)</li>
          <li><b>Festplatten, Lüfter, CD- und DVD-Laufwerke</b>: konstante, leise Drehzahl über Jahre</li>
          <li><b>Akkuwerkzeuge</b> der besseren Klasse: mehr Leistung und Laufzeit aus demselben Akku</li>
          <li><b>E-Bikes, E-Scooter und Elektroautos</b> (dort als großer permanenterregter Synchronmotor)</li>
          <li><b>Haushalt</b>: Akkustaubsauger, Waschmaschinen mit Direktantrieb, Heizungsumwälzpumpen</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#mosfet">MOSFETs</a>:</b> Ein BLDC-Treiber besteht aus drei Halbbrücken mit zusammen sechs MOSFETs – wie eine <a href="#hbruecke">H-Brücke</a> mit einem dritten Zweig.</li>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> liest die Hall-Sensoren, schlägt in der Kommutierungstabelle nach und erzeugt die PWM. Spezielle Motor-ICs machen das ganz ohne Software.</li>
          <li><b>Mit <a href="#elko">Elko</a>:</b> Große, niederohmige Kondensatoren am Treiber puffern die hohen Pulsströme – bei Drohnenreglern ein häufiger Ausfallgrund, wenn sie fehlen.</li>
          <li><b>Mit <a href="#reedkontakt">Reedkontakt</a>:</b> ein mechanischer Verwandter des Hall-Sensors; zum Kommutieren aber viel zu langsam und verschleißanfällig.</li>
          <li><b>Mit <a href="#generator">Generator</a>:</b> Dreht man einen BLDC-Motor von außen, liefert er an U, V, W eine Drehspannung. Sensorlose Regler nutzen genau diese Gegenspannung zur Lageerkennung.</li>
          <li><b>Mit <a href="#sicherung">Sicherung</a>:</b> Blockiert der Motor, fließt sehr viel Strom; Treiber schalten deshalb bei Überstrom ab.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Hall-Sensoren melden, die Elektronik schaltet weiter',
      beschreibung: 'Der Magnetläufer dreht sich im Feld der drei Spulen U, V und W. Die Hall-Sensoren H1 bis H3 leuchten, wenn der Nordpol (rot) vor ihnen steht. Aus ihrem Code liest der Treiber in der Kommutierungstabelle ab, welche Spule an Plus (orange) und welche an Minus (blau) kommt. Das Ständerfeld (gestrichelter Pfeil) eilt dem Läufer immer um 60 bis 120° voraus. Stelle PWM, Last und Richtung ein. Der Läufer dreht 100-mal langsamer als berechnet.',
      viewBox: '0 0 800 470',
      regler: [
        { id: 'D', label: 'PWM-Tastverhältnis', min: 0, max: 100, schritt: 1, wert: 60, format: (v) => Math.round(v) + ' %' },
        { id: 'ML', label: 'Lastmoment', min: 0, max: 80, schritt: 1, wert: 10, format: (v) => Math.round(v) + ' mN·m' },
        { id: 'vor', label: 'Drehrichtung', typ: 'schalter', wert: true, an: 'gegen den Uhrzeigersinn', aus: 'im Uhrzeigersinn' },
      ],
      setup(c) {
        const s = c.svg;
        c.w = 0; c.theta = 20; c.I = 0;
        const d = (r) => `M ${ST[0] - r} ${ST[1]} A ${r} ${r} 0 1 0 ${ST[0] + r} ${ST[1]} A ${r} ${r} 0 1 0 ${ST[0] - r} ${ST[1]} Z`;
        const ring = BT.el(s, 'path', { d: d(RA) + ' ' + d(RI), class: 'metall', 'fill-rule': 'evenodd', style: 'opacity:.8' });
        BT.hilfe(ring, BT.T('Ständer (Stator)', 'Stator'), BT.T('Feststehendes Blechpaket mit drei Zähnen, auf denen die Spulen U, V und W sitzen. Hier wird nichts gedreht – deshalb braucht der Motor keine Bürsten.', 'Stationary laminated core with three teeth carrying the coils U, V and W. Nothing turns here – so the motor needs no brushes.'));
        c.spulen = {}; c.polText = {};
        for (const [n, a] of SPULEN) {
          const g = BT.el(s, 'g', { transform: `rotate(${-a} ${ST[0]} ${ST[1]})` });
          BT.el(g, 'rect', { x: ST[0] + RP, y: ST[1] - 18, width: RI - RP + 4, height: 36, class: 'metall', style: 'stroke:var(--draht);stroke-width:1' });
          const sp = BT.el(g, 'rect', { x: ST[0] + 79, y: ST[1] - 27, width: 31, height: 54, rx: 4, style: 'fill:#b45309;stroke:var(--draht);stroke-width:1.2' });
          for (let i = 0; i < 5; i++) BT.el(g, 'path', { d: `M ${ST[0] + 83 + i * 5.8} ${ST[1] - 27} L ${ST[0] + 83 + i * 5.8} ${ST[1] + 27}`, class: 'deko', style: 'stroke:#7c2d12;stroke-width:1' });
          BT.hilfe(sp, BT.T(`Spule ${n}`, `Coil ${n}`), () => {
            const z = c.spulenZustand ? c.spulenZustand[n] : 0;
            return BT.T(`Strang ${n} der Ständerwicklung. Gerade ${z > 0 ? 'an Plus: Der Strom macht den Zahn zum Südpol, er zieht den Nordpol des Läufers an' : z < 0 ? 'an Minus: Der Zahn wird zum Nordpol und zieht den Südpol des Läufers an' : 'offen (nicht bestromt) – in ihm wird nur die Gegenspannung induziert'}.`,
              `Phase ${n} of the stator winding. Currently ${z > 0 ? 'at plus: the current turns the tooth into a south pole that attracts the rotor’s north pole' : z < 0 ? 'at minus: the tooth becomes a north pole and attracts the rotor’s south pole' : 'open (no current) – only the back-EMF is induced in it'}.`);
          });
          c.spulen[n] = sp;
          const [tx, ty] = xy(64, rad(a));
          c.polText[n] = BT.text(s, tx, ty + 5, '', 'beschr');
          const [lx, ly] = xy(RA + 16, rad(a));
          BT.text(s, lx + (a === 210 ? -6 : a === 330 ? 6 : 0), ly + (a === 90 ? 0 : 12), n, 'gross-beschr', a === 210 ? 'end' : a === 330 ? 'start' : 'middle');
        }
        // Hall-Sensoren
        c.hall = HALL.map(([n, a]) => {
          const [x, y] = xy(RP + 6, rad(a));
          const r = BT.el(s, 'rect', { x: x - 8, y: y - 8, width: 16, height: 16, rx: 2, transform: `rotate(${-a + 90} ${x} ${y})`, style: 'stroke:var(--draht);stroke-width:1.5' });
          BT.hilfe(r, BT.T(`Hall-Sensor ${n}`, `Hall sensor ${n}`), () => BT.T(`Erkennt das Magnetfeld des Läufers: Ausgang ${c.hc && c.hc[HALL.findIndex(h => h[0] === n)] ? 'high – vor ihm steht der Nordpol' : 'low – vor ihm steht der Südpol'}. Die drei Sensoren zusammen ergeben den Code ${c.hc ? c.hc.join('') : ''}.`,
            `Detects the magnetic field of the rotor: output ${c.hc && c.hc[HALL.findIndex(h => h[0] === n)] ? 'high – the north pole is in front of it' : 'low – the south pole is in front of it'}. Together the three sensors give the code ${c.hc ? c.hc.join('') : ''}.`));
          const [lx, ly] = xy(RP + 30, rad(a));
          BT.text(s, lx, ly + 4, n, 'klein-beschr');
          return r;
        });
        // Läufer
        c.laeufer = BT.el(s, 'g');
        BT.el(c.laeufer, 'path', { d: `M ${ST[0]} ${ST[1] - RR} A ${RR} ${RR} 0 0 1 ${ST[0]} ${ST[1] + RR} Z`, style: `fill:${ROT};opacity:.85` });
        BT.el(c.laeufer, 'path', { d: `M ${ST[0]} ${ST[1] + RR} A ${RR} ${RR} 0 0 1 ${ST[0]} ${ST[1] - RR} Z`, style: `fill:${GRUEN};opacity:.85` });
        BT.hilfe(c.laeufer, BT.T('Läufer mit Dauermagnet', 'Rotor with permanent magnet'), () => BT.T(`Nordpol rot, Südpol grün. Er dreht mit ${Math.round(c.n || 0)} U/min (in der Animation 100-mal langsamer) und läuft dem Ständerfeld hinterher – gerade ${Math.round(Math.abs(c.vorsprung || 0))}° dahinter.`,
          `North pole red, south pole green. It turns at ${Math.round(c.n || 0)} rpm (100 times slower in the animation) and chases the stator field – currently ${Math.round(Math.abs(c.vorsprung || 0))}° behind it.`));
        c.nT = BT.text(s, 0, 0, 'N', 'beschr'); c.sT = BT.text(s, 0, 0, 'S', 'beschr');
        c.nT.style.fill = c.sT.style.fill = '#fff';
        c.feldLinie = BT.el(s, 'path', { class: 'magnetlinie deko', 'stroke-dasharray': '6 4', style: 'stroke-width:2.5' });
        c.feldSpitze = BT.el(s, 'path', { class: 'deko', style: 'fill:var(--magnet)' });
        BT.el(s, 'circle', { cx: ST[0], cy: ST[1], r: 6, class: 'metall', style: 'stroke:var(--draht);stroke-width:1.5' });
        c.drehText = BT.text(s, ST[0], 384, '', 'klein-beschr');
        // Kommutierungstabelle
        BT.text(s, 430, 30, 'Kommutierungstabelle im Treiber', 'graph-titel', 'start');
        const kx = { H1: 470, H2: 510, H3: 550, U: 630, V: 680, W: 730 };
        c.kx = kx;
        c.marke = BT.el(s, 'rect', { x: 434, width: 330, height: 22, rx: 5, class: 'deko', style: 'fill:var(--akzent-hell);stroke:var(--akzent)' });
        for (const [k, x] of Object.entries(kx)) BT.text(s, x, 56, k, 'beschr');
        BT.text(s, 590, 56, '→', 'beschr');
        BT.el(s, 'path', { d: 'M 434 63 L 764 63', class: 'deko', style: 'stroke:var(--rand);stroke-width:1.5' });
        c.zellen = [];
        for (let z = 0; z < 6; z++) {
          const y = 82 + z * 24;
          c.zellen.push(['H1', 'H2', 'H3', 'U', 'V', 'W'].map(k => BT.text(s, kx[k], y, '', 'beschr')));
        }
        BT.hilfe(BT.treffer(s, 430, 40, 340, 172), BT.T('Kommutierungstabelle', 'Commutation table'),
          () => BT.T(`Zu jedem Hall-Code gehört ein Paar von Spulen: „+“ an Plus, „−“ an Minus, „0“ offen. Die Elektronik schlägt bei jedem Hall-Wechsel die nächste Zeile nach. Markiert ist die aktuelle Zeile (Code ${c.hc ? c.hc.join('') : ''}). Für die andere Drehrichtung gilt eine andere Tabelle.`,
            `Each Hall code belongs to a pair of coils: “+” at plus, “−” at minus, “0” open. At every Hall change the electronics look up the next row. The current row is highlighted (code ${c.hc ? c.hc.join('') : ''}). The other direction of rotation uses a different table.`));
        c.tabText = BT.text(s, 434, 228, '', 'klein-beschr', 'start');
        c.tabText2 = BT.text(s, 434, 244, '', 'klein-beschr', 'start');
        // Hall-Signale über der Zeit
        c.graph = new BT.Zeitgraph(s, { x: 434, y: 276, b: 330, h: 96, spanne: 4, ymin: 0, ymax: 3.6, ymaxText: '', yminText: '',
          titel: BT.T('Hall-Signale (Zeitlupe)', 'Hall signals (slow motion)'),
          kurven: [{ klasse: 'kurve1', name: 'H1' }, { klasse: 'kurve2', name: 'H2' }, { klasse: 'kurve3', name: 'H3' }],
          hilfe: BT.T('Die drei Hall-Signale, übereinander gezeichnet (oben H1, unten H3). Sie sind um ein Drittel einer Periode gegeneinander versetzt; zusammen wechseln sie alle 60° des Läufers – sechsmal je Umdrehung.',
            'The three Hall signals drawn above one another (H1 on top, H3 at the bottom). They are shifted against each other by a third of a period; together they change every 60° of rotor motion – six times per revolution.') });
        // Zustandstexte unten links
        c.zText = BT.text(s, 434, 410, '', 'beschr', 'start');
        c.zText2 = BT.text(s, 434, 432, '', 'klein-beschr', 'start');
        c.zText3 = BT.text(s, 434, 448, '', 'klein-beschr', 'start');
      },
      aenderung(c) {
        c.tab = tabelle(c.p.vor);
        c.tab.forEach((z, i) => {
          const t = c.zellen[i];
          z.hall.forEach((h, j) => BT.setText(t[j], String(h)));
          ['U', 'V', 'W'].forEach((k, j) => {
            const v = z.plus === k ? '+' : z.minus === k ? '−' : '0';
            BT.setText(t[3 + j], v);
            t[3 + j].style.fill = v === '+' ? ORANGE : v === '−' ? BLAU : '';
            t[3 + j].style.fontSize = v === '0' ? '' : '21px';
          });
        });
        BT.setText(c.tabText, c.p.vor ? BT.T('Tabelle für „gegen den Uhrzeigersinn“:', 'Table for “anticlockwise”:') : BT.T('Tabelle für „im Uhrzeigersinn“:', 'Table for “clockwise”:'));
        BT.setText(c.tabText2, BT.T('Das Feld eilt dem Läufer 60 … 120° in Drehrichtung voraus.', 'The field leads the rotor by 60 … 120°.'));
      },
      update(c, dt) {
        const D = c.p.D / 100, ML = c.p.ML / 1000, richtung = c.p.vor ? 1 : -1;
        // Mittelwertmodell: Spannung D·U_B, Gegenspannung, Strom, Moment
        const n = 8, h = dt / n;
        const strom = () => (D > 0 ? (D * UB - richtung * KM * c.w) / RW : 0);
        for (let k = 0; k < n; k++) {
          const M = richtung * KM * strom() * 0.955;           // Mittelwert von sin(60 … 120°)
          const gegen = MR + ML;
          if (Math.abs(c.w) < 1e-6 && Math.abs(M) <= gegen) { c.w = 0; continue; }
          c.w += (M - gegen * Math.sign(c.w || M) - BV * c.w) / J * h;
        }
        c.I = strom();
        c.n = Math.abs(c.w) * 60 / (2 * Math.PI);
        c.theta = norm(c.theta + c.w / ZEITLUPE * dt * 180 / Math.PI);
        // Hall-Code, Tabellenzeile, Feld
        c.hc = hallCode(c.theta);
        const zeile = c.tab.findIndex(z => z.hall.join('') === c.hc.join(''));
        const z = c.tab[Math.max(0, zeile)];
        const an = D > 0;
        c.spulenZustand = { U: 0, V: 0, W: 0 };
        if (an) { c.spulenZustand[z.plus] = 1; c.spulenZustand[z.minus] = -1; }
        c.marke.setAttribute('y', (82 + zeile * 24 - 16).toFixed(1));
        const feld = z.feld;
        c.vorsprung = ((feld - c.theta + 540) % 360) - 180;
        // Läufer und Pole zeichnen
        c.laeufer.setAttribute('transform', `rotate(${(-c.theta).toFixed(2)} ${ST[0]} ${ST[1]})`);
        const th = rad(c.theta);
        const [nx, ny] = xy(26, th), [sx, sy] = xy(26, th + Math.PI);
        c.nT.setAttribute('x', nx.toFixed(1)); c.nT.setAttribute('y', (ny + 5).toFixed(1));
        c.sT.setAttribute('x', sx.toFixed(1)); c.sT.setAttribute('y', (sy + 5).toFixed(1));
        const f = rad(feld), ux = Math.cos(f), uy = -Math.sin(f);
        const [fx, fy] = xy(RP - 8, f), [bx, by] = xy(RP - 20, f);
        c.feldLinie.setAttribute('d', an ? `M ${ST[0]} ${ST[1]} L ${bx.toFixed(1)} ${by.toFixed(1)}` : '');
        c.feldSpitze.setAttribute('d', an ? `M ${fx.toFixed(1)} ${fy.toFixed(1)} L ${(bx - uy * 6).toFixed(1)} ${(by + ux * 6).toFixed(1)} L ${(bx + uy * 6).toFixed(1)} ${(by - ux * 6).toFixed(1)} Z` : '');
        for (const [name] of SPULEN) {
          const zs = c.spulenZustand[name], sp = c.spulen[name], t = c.polText[name];
          sp.style.filter = zs ? `drop-shadow(0 0 ${(3 + 6 * D).toFixed(1)}px ${zs > 0 ? ORANGE : BLAU})` : 'none';
          sp.style.opacity = zs ? 1 : 0.45;
          BT.setText(t, zs > 0 ? 'S' : zs < 0 ? 'N' : '');
          t.style.fill = zs > 0 ? GRUEN : ROT;
        }
        c.hall.forEach((r, i) => { r.style.fill = c.hc[i] ? '#facc15' : 'var(--flaeche)'; });
        c.graph.add(c.t, [2.4 + 0.9 * c.hc[0], 1.2 + 0.9 * c.hc[1], 0.1 + 0.9 * c.hc[2]]);
        BT.setText(c.drehText, c.n < 1 ? BT.T('Läufer steht', 'rotor stopped')
          : BT.T(`${c.p.vor ? 'gegen den Uhrzeigersinn' : 'im Uhrzeigersinn'} · ${Math.round(c.n)} U/min · Zeitlupe 1 : 100`, `${c.p.vor ? 'anticlockwise' : 'clockwise'} · ${Math.round(c.n)} rpm · slow motion 1 : 100`));
        BT.setText(c.zText, an ? BT.T(`Hall-Code ${c.hc.join('')} → ${z.plus} an Plus, ${z.minus} an Minus`, `Hall code ${c.hc.join('')} → ${z.plus} at plus, ${z.minus} at minus`) : BT.T('PWM 0 %: alle Transistoren aus', 'PWM 0 %: all transistors off'));
        const offen = ['U', 'V', 'W'].find(k => an && k !== z.plus && k !== z.minus);
        BT.setText(c.zText2, offen ? BT.T(`Strang ${offen} ist offen – sensorlose Regler`, `Phase ${offen} is open – sensorless controllers`) : '');
        BT.setText(c.zText3, offen ? BT.T('messen dort die Gegenspannung.', 'measure the back-EMF there.') : '');
        const E = KM * Math.abs(c.w);
        const fHall = c.n / 60;
        c.anzeige(BT.T('Mittlere Spannung D·U_B', 'Average voltage D·U_B'), BT.fmt(D * UB, 'V'));
        c.anzeige(BT.T('Gegenspannung E', 'Back-EMF E'), BT.fmt(E, 'V'));
        c.anzeige(BT.T('Strangstrom', 'Phase current'), BT.fmt(Math.abs(c.I), 'A'), Math.abs(c.I) > 1.5);
        c.anzeige(BT.T('Drehmoment', 'Torque'), BT.fmt(KM * c.I * 0.955, 'N·m'), c.I < 0);
        c.anzeige(BT.T('Drehzahl', 'Speed'), BT.T(Math.round(c.n) + ' U/min', Math.round(c.n) + ' rpm'));
        c.anzeige(BT.T('Kommutierungen je Sekunde', 'Commutations per second'), BT.fmt(6 * fHall, 'Hz'));
        c.anzeige(BT.T('Feld vor dem Läufer', 'Field ahead of the rotor'), an ? Math.round(Math.abs(c.vorsprung)) + '°' : '–');
        c.anzeige(BT.T('Zustand', 'State'), !an ? BT.T('aus', 'off') : c.n < 1 ? BT.T('blockiert – Last zu groß', 'stalled – load too high') : BT.T('läuft', 'running'), an && c.n < 1);
      },
    }],
  });
})();
