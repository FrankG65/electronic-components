/* Bauteil: Bewegungsmelder (PIR, passiver Infrarotsensor) */
(() => {
  const SX = 54, SY = 155;                   // Linse des Melders in der Szene
  const XP = 400;                            // Weg der Person (senkrecht durch die Zonen), 100 px = 1 m
  const Y_MIN = 30, Y_MAX = 285;
  const SEG = [-20, -10, 0, 10, 20];         // Mittelrichtungen der Linsensegmente in Grad
  const OFF = 2.2, HW = 1.8;                 // Versatz der beiden Teilstrahlen, halbe Strahlbreite
  const HALB = 18;                           // halbe Breite der Person, wie der Sensor sie sieht (px)
  const TAU_TH = 0.12, TAU_E = 1.2;          // thermische und elektrische Zeitkonstante in s
  const SPERR = 2.5;                         // Sperrzeit nach dem Abschalten (HC-SR501)
  const U_OUT = 3.3;

  const strahlen = [];
  SEG.forEach((s, i) => { strahlen.push({ a: s - OFF, el: 'A', seg: i }); strahlen.push({ a: s + OFF, el: 'B', seg: i }); });
  const yStrahl = (a, x) => SY + (x - SX) * Math.tan(a * Math.PI / 180);
  /** Anteil, mit dem die Person (Mitte yp) jeden Teilstrahl füllt; Summe je Element. */
  function fluss(yp) {
    let A = 0, B = 0;
    const je = strahlen.map(st => {
      const y1 = yStrahl(st.a - HW, XP), y2 = yStrahl(st.a + HW, XP);
      const ov = Math.max(0, Math.min(y2, yp + HALB) - Math.max(y1, yp - HALB)) / (y2 - y1);
      if (st.el === 'A') A += ov; else B += ov;
      return ov;
    });
    return { A, B, je };
  }
  const zahl = (v, n = 2) => { const s = v.toFixed(n).replace(/^-(?=[0.,]*$)/, '').replace(/^-/, '−'); return BT.sprache === 'en' ? s : s.replace('.', ','); };
  const schwelle = (e) => 0.95 - 0.075 * (e - 1);

  BT.register({
    id: 'pir', name: 'Bewegungsmelder (PIR)',
    kurz: 'Sieht die Wärmestrahlung von Menschen und Tieren – und meldet nur, wenn sie sich ändert, also wenn sich jemand bewegt.',
    suchwoerter: ['pir', 'bewegungsmelder', 'präsenzmelder', 'hc-sr501', 'pyroelektrisch', 'infrarot', 'fresnel', 'wärmestrahlung', 'alarmanlage', 'biss0001', 'am312'],
    symbol(svg) {
      BT.el(svg, 'rect', { x: 30, y: 52, width: 100, height: 34, rx: 4, class: 'symbol' });
      BT.el(svg, 'path', { d: 'M 50 52 A 30 30 0 0 1 110 52 Z', class: 'symbol' });
      for (const x of [62, 80, 98]) BT.el(svg, 'line', { x1: x, y1: 30, x2: x, y2: 52, class: 'draht duenn' });
      BT.text(svg, 80, 75, 'PIR', 'klein-beschr');
      for (const x of [62, 80, 98]) BT.el(svg, 'line', { x1: x, y1: 86, x2: x, y2: 98, class: 'draht' });
    },
    abschnitte: {
      aufbau: `
        <p>Ein PIR-Bewegungsmelder („<i>passive infrared</i>“) sendet selbst nichts aus – er empfängt nur die <b>Wärmestrahlung</b> (Infrarot, Wellenlänge um 10 µm), die jeder warme Körper abgibt. Er besteht aus drei Teilen:</p>
        <ul>
          <li><b>Pyroelektrischer Sensor</b> in einem kleinen Metallgehäuse (TO-5) mit Fenster aus Silizium, das nur langwelliges Infrarot durchlässt. Darin liegen <b>zwei gleich große Sensorelemente</b> aus einem pyroelektrischen Kristall (z. B. Lithiumtantalat oder eine PZT-Keramik) nebeneinander. Sie sind <b>gegenläufig</b> (in Reihe, mit entgegengesetzter Polung) zusammengeschaltet. Ein eingebauter <a href="#jfet">JFET</a> mit einem Widerstand von etwa 47 GΩ wandelt die winzige Ladung in eine messbare Spannung um.</li>
          <li><b>Fresnel-Linse:</b> die milchig-weiße Kuppel. Sie besteht aus vielen kleinen, flach gepressten Linsensegmenten aus Polyethylen. Jedes Segment bildet einen schmalen Ausschnitt des Raums auf die beiden Elemente ab. So entsteht ein <b>Fächer aus Erfassungszonen</b>, abwechselnd für Element A und Element B.</li>
          <li><b>Auswerteelektronik:</b> beim Modul <b>HC-SR501</b> der Baustein BISS0001 mit zwei Verstärkerstufen, Fensterkomparator und Zeitgeber. Zwei Potis stellen <b>Empfindlichkeit</b> (Reichweite etwa 3 … 7 m) und <b>Haltezeit</b> (etwa 3 s … 5 min) ein; eine Steckbrücke wählt zwischen <b>wiederholbarer (H)</b> und <b>einmaliger (L)</b> Auslösung.</li>
        </ul>
        <p>Nach außen hat das Modul nur drei Anschlüsse: VCC (4,5 … 20 V), OUT (3,3 V bei Bewegung) und GND.</p>`,
      funktion: `
        <p><b>Pyroelektrischer Effekt:</b> Der Kristall ist dauerhaft elektrisch polarisiert. Ändert sich seine Temperatur, ändert sich auch diese Polarisation, und an den Elektroden entsteht eine Ladung. Entscheidend: Es entsteht nur bei einer <b>Änderung</b> der Temperatur eine Ladung. Bleibt die Temperatur gleich, fließt die Ladung über den hochohmigen Widerstand ab, und das Signal geht auf null zurück. Ein Mensch, der still steht, ist für den Sensor unsichtbar.</p>
        <p><b>Warum zwei Elemente gegeneinander?</b> Wird der ganze Raum gleichmäßig wärmer – die Sonne kommt hinter einer Wolke hervor, die Heizung springt an –, erwärmen sich beide Elemente gleich. Ihre Ladungen sind entgegengesetzt gepolt und heben sich auf: kein Signal. Läuft dagegen eine Person durch den Raum, fällt ihre Wärmestrahlung durch die Fresnel-Linse <b>erst auf das eine, dann auf das andere</b> Element. Es entsteht ein Differenzsignal mit einem positiven und einem negativen Ausschlag – genau das wertet die Elektronik aus.</p>
        <ol>
          <li>Die Person läuft quer durch den Zonenfächer.</li>
          <li>Jede Zonengrenze erzeugt im Differenzsignal einen Ausschlag nach oben oder unten.</li>
          <li>Überschreitet ein Ausschlag die eingestellte <b>Schwelle</b> (Fensterkomparator: nach oben oder nach unten), schaltet der Ausgang auf high.</li>
          <li>Der Ausgang bleibt für die <b>Haltezeit</b> an. Im Modus H verlängert jede weitere Bewegung die Zeit, im Modus L nicht.</li>
          <li>Nach dem Abschalten ist der Melder etwa 2,5 s <b>gesperrt</b>, damit das Schalten der Lampe ihn nicht gleich wieder auslöst.</li>
        </ol>
        <p>Am empfindlichsten ist ein PIR-Melder für Bewegungen <b>quer</b> zum Zonenfächer. Wer direkt auf den Melder zuläuft, bleibt lange in derselben Zone und wird spät erkannt. Sehr langsame Bewegungen erzeugen zu flache Änderungen; Glasscheiben sind für die Wärmestrahlung undurchlässig – durch ein Fenster „sieht“ der Melder nichts.</p>
        <p class="merke">Ein PIR-Melder misst keine Temperatur und erkennt keine Anwesenheit, sondern nur <b>Änderungen der Wärmestrahlung</b>. Wer ganz still sitzt, wird nach Ablauf der Haltezeit „vergessen“ – daher das typische Winken, wenn im Büro das Licht ausgeht.</p>`,
      formeln: `
        <span class="formel">i<sub>p</sub> = p · A · dT/dt &nbsp;&nbsp; (Pyrostrom: Pyrokoeffizient p, Fläche A, Temperaturänderung je Zeit)</span>
        <span class="formel">u<sub>diff</sub> = u<sub>A</sub> − u<sub>B</sub> &nbsp;&nbsp; (Gegenschaltung: gleiche Änderungen heben sich auf)</span>
        <span class="formel">λ<sub>max</sub> ≈ 2898 µm·K / T ≈ 2898 / 310 ≈ 9,4 µm &nbsp;&nbsp; (Strahlungsmaximum eines Menschen, Wiensches Gesetz)</span>
        <span class="formel">f ≈ v / b &nbsp;&nbsp; (Signalfrequenz: Geschwindigkeit geteilt durch Zonenbreite am Ort der Person; günstig 0,1 … 5 Hz)</span>
        <table>
          <tr><th>Kennwert</th><th>HC-SR501 (Modul)</th><th>AM312 (Mini-Modul)</th><th>Sensor RE200B (nur Element)</th></tr>
          <tr><td>Versorgung</td><td>4,5 … 20 V, ≈ 50 µA Ruhestrom</td><td>2,7 … 12 V, &lt; 0,1 mA</td><td>3 … 15 V</td></tr>
          <tr><td>Ausgang</td><td>3,3 V high / 0 V low</td><td>VCC − 0,1 V high</td><td>analog, wenige mV</td></tr>
          <tr><td>Reichweite</td><td>3 … 7 m (Poti)</td><td>3 … 5 m</td><td>– (hängt von der Linse ab)</td></tr>
          <tr><td>Erfassungswinkel</td><td>≈ 110° (Kegel)</td><td>≈ 100°</td><td>–</td></tr>
          <tr><td>Haltezeit</td><td>≈ 3 s … 5 min (Poti)</td><td>≈ 2 s (fest)</td><td>–</td></tr>
          <tr><td>Sperrzeit</td><td>≈ 2,5 s</td><td>≈ 2 s</td><td>–</td></tr>
          <tr><td>Aufwärmzeit nach dem Einschalten</td><td>≈ 30 … 60 s</td><td>≈ 10 … 60 s</td><td>–</td></tr>
          <tr><td>Spektralbereich</td><td colspan="2">5 … 14 µm (Fenster)</td><td>5 … 14 µm</td></tr>
        </table>
        <p class="klein">Richtwerte aus Händler- und Herstellerangaben. In der Animation: 5 Linsensegmente mit je einer Zone für A und B, Person in 3,5 m Abstand, thermische Zeitkonstante 0,12 s, elektrische Zeitkonstante 1,2 s, Sperrzeit 2,5 s.</p>`,
      anwendungen: `
        <ul>
          <li><b>Lichtsteuerung:</b> Außenleuchten, Treppenhaus, Flur, Keller – das Licht geht an, wenn jemand kommt</li>
          <li><b>Alarmanlagen:</b> Raumüberwachung, oft kombiniert mit Mikrowellen-Radar („Dual-Melder“) gegen Fehlalarme</li>
          <li><b>Energiesparen:</b> Präsenzmelder in Büros und Klassenräumen, die Licht und Lüftung bei leerem Raum abschalten</li>
          <li><b>Automatische Türen</b>, Handtrockner, Wasserhähne (dort meist mit Infrarot-Reflexion statt PIR)</li>
          <li><b>Wildkameras</b> und Vogelhaus-Kameras: Der PIR weckt die Kamera aus dem Stromsparschlaf</li>
          <li><b>Bastelprojekte</b> mit <a href="#mikrocontroller">Mikrocontroller</a>: Nachtlicht, Besucherzähler, Halloween-Erschrecker</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> Der 3,3-V-Ausgang passt direkt an einen Digitaleingang – auch an 5-V-Controller, weil 3,3 V dort sicher als high erkannt werden. Ein Interrupt weckt den Controller aus dem Schlaf.</li>
          <li><b>Mit <a href="#led">LED</a> und <a href="#widerstand">Vorwiderstand</a>:</b> die einfachste Anzeige (siehe Animation); der Ausgang liefert einige Milliampere.</li>
          <li><b>Mit <a href="#transistor">Transistor</a>, <a href="#mosfet">MOSFET</a> oder <a href="#relais">Relais</a>:</b> schaltet Lampen und LED-Streifen mit größerem Strom; ein Relais braucht dabei eine Freilaufdiode.</li>
          <li><b>Mit <a href="#optokoppler">Optokoppler</a> oder <a href="#triac">Triac</a>:</b> in Netz-Bewegungsmeldern für die 230-V-Lampe – dort erledigt das ein fertiges, geprüftes Gerät.</li>
          <li><b>Mit <a href="#ldr">LDR</a>:</b> Auf dem HC-SR501 ist ein Platz für einen Fotowiderstand vorgesehen: Dann schaltet der Melder nur bei Dunkelheit.</li>
          <li><b>Mit <a href="#jfet">JFET</a>:</b> sitzt im Sensorgehäuse und macht aus der Ladung des Kristalls eine Spannung (Source-Folger).</li>
          <li><b>Mit <a href="#opv">Operationsverstärker</a>:</b> Zwei Verstärkerstufen mit Bandpass (etwa 0,4 … 7 Hz) heben das Signal von Millivolt auf Volt; ein Fensterkomparator vergleicht es mit der Schwelle.</li>
          <li><b>Verwandte:</b> <a href="#piezo">Piezo</a>-Keramiken (gleiche Materialfamilie, aber Druck statt Wärme) und <a href="#ultraschall">Ultraschallsensor</a> (aktiv, misst die Entfernung).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Bewegungsmelder: Zwei Elemente, eine Fresnel-Linse, ein Differenzsignal',
      beschreibung: 'Eine Person läuft quer durch den Fächer der Erfassungszonen. Jede Zone gehört entweder zu Element A (grün) oder B (orange). Weil die beiden Elemente gegeneinander geschaltet sind, entsteht nur dann ein Signal, wenn sich die Wärmestrahlung auf ihnen unterschiedlich ändert. Probiere auch: Person per Regler bewegen und dann stehen lassen, leerer Raum, und gleichmäßige Erwärmung durch die Sonne.',
      viewBox: '0 0 800 565',
      regler: [
        { id: 'modus', label: 'Szene', typ: 'auswahl', wert: 'gehen',
          optionen: [['gehen', 'Person geht'], ['hand', 'Person per Regler'], ['leer', 'Raum leer'], ['sonne', 'Sonne wärmt Raum']] },
        { id: 'v', label: 'Gehgeschwindigkeit', min: 0.3, max: 2, schritt: 0.1, wert: 1, einheit: 'm/s', format: v => zahl(v, 1) + ' m/s', aktivWenn: (p) => p.modus === 'gehen' },
        { id: 'pos', label: 'Position der Person', min: 0, max: 100, schritt: 1, wert: 50, format: v => v + ' %', aktivWenn: (p) => p.modus === 'hand' },
        { id: 'emp', label: 'Empfindlichkeit (Poti)', min: 1, max: 10, schritt: 1, wert: 6, format: v => String(v) },
        { id: 'halte', label: 'Haltezeit (Poti)', min: 3, max: 60, schritt: 1, wert: 5, format: v => v + ' s' },
        { id: 'jumper', label: 'Steckbrücke', typ: 'auswahl', wert: 'H',
          optionen: [['H', 'H (wiederholbar)'], ['L', 'L (einmalig)']] },
      ],
      setup(c) {
        const s = c.svg;
        Object.assign(c, { yp: Y_MIN, dir: 1, xA: 0, xB: 0, bA: 0, bB: 0, aus: 0, bis: -1, sperrBis: -1, sonne: 0, letzteY: Y_MIN, bewegt: false, sig: 0, sigA: 0, fA: 0, fB: 0 });
        // ---- Raum (Draufsicht) ----
        BT.el(s, 'rect', { x: 20, y: 15, width: 540, height: 290, rx: 8, class: 'flaeche' });
        c.licht = BT.el(s, 'rect', { x: 20, y: 15, width: 540, height: 290, rx: 8, class: 'deko', style: 'fill:#facc15;opacity:0' });
        BT.text(s, 548, 34, BT.T('Raum von oben', 'room seen from above'), 'klein-beschr', 'end');
        c.zonen = BT.el(s, 'g', { class: 'deko' });
        c.keile = strahlen.map(st => {
          const x2 = 555;
          const p = [[SX, SY], [x2, yStrahl(st.a - HW, x2)], [x2, yStrahl(st.a + HW, x2)]];
          return BT.el(c.zonen, 'path', { d: 'M ' + p.map(q => q[0].toFixed(1) + ' ' + BT.clamp(q[1], 16, 304).toFixed(1)).join(' L ') + ' Z',
            style: `fill:${st.el === 'A' ? '#0d9488' : '#ea580c'};opacity:0.16` });
        });
        BT.hilfe(BT.treffer(s, 440, 20, 110, 280), BT.T('Erfassungszonen', 'Detection zones'),
          BT.T('Jedes Segment der Fresnel-Linse bildet zwei schmale Streifen des Raums ab: einen auf Element A (grün), einen auf Element B (orange). Dazwischen ist der Melder blind.',
            'Each segment of the Fresnel lens images two narrow strips of the room: one onto element A (green), one onto element B (orange). In between, the detector is blind.'));
        // ---- Melder an der Wand ----
        BT.el(s, 'rect', { x: 22, y: 133, width: 18, height: 44, rx: 3, class: 'symbol' });
        BT.el(s, 'path', { d: `M 40 ${SY - 14} A 14 14 0 0 1 40 ${SY + 14} Z`, class: 'glas' });
        BT.text(s, 32, 196, 'PIR', 'klein-beschr', 'start');
        BT.hilfe(BT.treffer(s, 20, 128, 40, 54), BT.T('Bewegungsmelder an der Wand', 'Motion detector on the wall'),
          () => BT.T(`Die Kuppel ist die Fresnel-Linse. Element A empfängt gerade ${zahl(c.fA)}, Element B ${zahl(c.fB)} (Anteil der Wärmestrahlung einer Person). Ausgang: ${c.aus ? 'high' : 'low'}.`,
            `The dome is the Fresnel lens. Element A currently receives ${zahl(c.fA)}, element B ${zahl(c.fB)} (share of one person’s heat radiation). Output: ${c.aus ? 'high' : 'low'}.`));
        // ---- Person (Draufsicht) ----
        c.person = BT.el(s, 'g');
        BT.el(c.person, 'ellipse', { cx: 0, cy: 0, rx: 21, ry: 13, style: 'fill:#ef4444;opacity:0.85' });
        BT.el(c.person, 'circle', { cx: 0, cy: 0, r: 8, style: 'fill:#fca5a5;stroke:#b91c1c;stroke-width:1.5' });
        c.pfeil = BT.el(c.person, 'path', { d: 'M -5 18 L 5 18 L 0 26 Z', style: 'fill:#b91c1c' });
        c.personTreffer = BT.treffer(c.person, -24, -24, 48, 48);
        BT.hilfe(c.personTreffer, BT.T('Person (≈ 37 °C)', 'Person (≈ 37 °C)'),
          () => BT.T(`Strahlt Wärme ab, vor allem bei 9 … 10 µm. ${c.bewegt ? 'Sie bewegt sich gerade – die Strahlung wandert von Zone zu Zone.' : 'Sie steht still – die Strahlung auf den Elementen ändert sich nicht, das Signal klingt ab.'}`,
            `Emits heat, mostly at 9 … 10 µm. ${c.bewegt ? 'The person is moving – the radiation travels from zone to zone.' : 'The person is standing still – the radiation on the elements does not change, the signal dies away.'}`));
        BT.text(s, XP + 30, 296, BT.T('Weg der Person (3,5 m vom Melder)', 'path of the person (3.5 m from the detector)'), 'klein-beschr', 'middle');
        c.sonneG = BT.el(s, 'g');
        BT.el(c.sonneG, 'circle', { cx: 300, cy: 60, r: 18, style: 'fill:#facc15' });
        for (let i = 0; i < 8; i++) {
          const w = i * Math.PI / 4;
          BT.el(c.sonneG, 'line', { x1: 300 + 23 * Math.cos(w), y1: 60 + 23 * Math.sin(w), x2: 300 + 31 * Math.cos(w), y2: 60 + 31 * Math.sin(w), style: 'stroke:#f59e0b;stroke-width:3;stroke-linecap:round' });
        }
        c.sonneTreffer = BT.treffer(c.sonneG, 268, 28, 64, 64);
        BT.hilfe(c.sonneTreffer, BT.T('Sonne / Heizung', 'Sun / heating'),
          BT.T('Erwärmt den ganzen Raum gleichmäßig. Beide Elemente sehen dieselbe Änderung, ihre Signale heben sich in der Gegenschaltung auf. Ein einzelnes Element würde hier fälschlich auslösen.',
            'Warms the whole room evenly. Both elements see the same change, and their signals cancel in the opposing connection. A single element would trigger falsely here.'));

        // ---- Blick ins Innere: Fresnel-Linse und Doppelelement ----
        BT.text(s, 685, 30, BT.T('Blick in den Sensor', 'inside the sensor'), 'beschr');
        const linse = BT.el(s, 'g');
        BT.el(linse, 'path', { d: 'M 610 112 A 75 50 0 0 1 760 112 Z', class: 'glas' });
        for (let i = 1; i < 6; i++) BT.el(linse, 'line', { x1: 610 + 25 * i, y1: 112, x2: 610 + 25 * i, y2: 112 - 50 * Math.sqrt(1 - ((25 * i - 75) / 75) ** 2) + 2, style: 'stroke:var(--gedimmt);stroke-width:1' });
        BT.text(s, 685, 130, BT.T('Fresnel-Linse', 'Fresnel lens'), 'klein-beschr');
        BT.hilfe(BT.treffer(linse, 606, 58, 158, 58), BT.T('Fresnel-Linse', 'Fresnel lens'),
          BT.T('Viele flache Linsensegmente aus Polyethylen nebeneinander. Jedes bündelt die Wärmestrahlung aus einer bestimmten Richtung auf das Doppelelement – so entsteht der Zonenfächer.',
            'Many flat lens segments of polyethylene side by side. Each one focuses the heat radiation from one particular direction onto the dual element – this creates the fan of zones.'));
        BT.el(s, 'circle', { cx: 685, cy: 200, r: 52, class: 'metall' });
        BT.el(s, 'rect', { x: 645, y: 172, width: 80, height: 56, rx: 4, style: 'fill:#334155' });
        c.elA = BT.el(s, 'rect', { x: 652, y: 180, width: 28, height: 40, rx: 2 });
        c.elB = BT.el(s, 'rect', { x: 690, y: 180, width: 28, height: 40, rx: 2 });
        BT.el(s, 'text', { x: 666, y: 205, 'text-anchor': 'middle', style: 'fill:#fff;font-size:15px;font-weight:700' }, 'A+');
        BT.el(s, 'text', { x: 704, y: 205, 'text-anchor': 'middle', style: 'fill:#fff;font-size:15px;font-weight:700' }, 'B−');
        BT.hilfe(BT.treffer(s, 645, 172, 80, 56), BT.T('Pyroelektrisches Doppelelement', 'Pyroelectric dual element'),
          () => BT.T(`Zwei Kristalle, gegenläufig in Reihe geschaltet. Nur eine Änderung der Temperatur erzeugt Ladung. Differenzsignal gerade ${zahl(c.sig)} – Schwelle ±${zahl(schwelle(c.p.emp))}.`,
            `Two crystals connected in series with opposite polarity. Only a change in temperature produces charge. Difference signal currently ${zahl(c.sig)} – threshold ±${zahl(schwelle(c.p.emp))}.`));
        BT.text(s, 685, 274, BT.T('Element A (+) und B (−)', 'element A (+) and B (−)'), 'klein-beschr');
        BT.text(s, 685, 290, BT.T('im Metallgehäuse', 'in a metal can'), 'klein-beschr');

        // ---- Zeitdiagramme ----
        c.g1 = new BT.Zeitgraph(s, { x: 60, y: 362, b: 460, h: 70, spanne: 10, ymin: -1.2, ymax: 1.2, ymaxText: '+', yminText: '−',
          titel: BT.T('Differenzsignal (nach dem Verstärker)', 'Difference signal (after the amplifier)'),
          kurven: [{ klasse: 'kurve1', name: BT.T('A − B', 'A − B') }, { klasse: 'kurve3', name: BT.T('nur A', 'A alone') }],
          hilfe: BT.T('Kurve „A − B“: das Signal der gegenläufigen Elemente, das der Melder auswertet. Kurve „nur A“: was ein einzelnes Element liefern würde. Die gestrichelten Linien sind die Schaltschwelle (Empfindlichkeit).',
            'Curve “A − B”: the signal of the opposing elements, which the detector evaluates. Curve “A alone”: what a single element would deliver. The dashed lines are the switching threshold (sensitivity).') });
        c.sw1 = BT.el(c.g1.g, 'line', { x1: 60, x2: 520, style: 'stroke:var(--akzent2);stroke-width:1.5;stroke-dasharray:6 4' });
        c.sw2 = BT.el(c.g1.g, 'line', { x1: 60, x2: 520, style: 'stroke:var(--akzent2);stroke-width:1.5;stroke-dasharray:6 4' });
        c.g2 = new BT.Zeitgraph(s, { x: 60, y: 482, b: 460, h: 50, spanne: 10, ymin: 0, ymax: U_OUT, ymaxText: BT.T('3,3 V', '3.3 V'), yminText: '0 V',
          titel: BT.T('Ausgang OUT', 'Output OUT'), kurven: [{ klasse: 'kurve2', name: BT.T('OUT', 'OUT') }],
          hilfe: BT.T('Der Ausgang des HC-SR501: 3,3 V, sobald das Differenzsignal die Schwelle überschreitet, und dann für die Haltezeit. Danach folgt eine kurze Sperrzeit.',
            'The output of the HC-SR501: 3.3 V as soon as the difference signal exceeds the threshold, and then for the hold time. After that comes a short blocking time.') });

        // ---- Schaltung: Modul mit LED am Ausgang ----
        BT.zweipol(s, 'bat', 570, 380, 570, 470, { halb: 22, hilfeText: BT.T('Versorgung 5 V für das Modul (erlaubt sind 4,5 … 20 V).', '5 V supply for the module (4.5 … 20 V are allowed).') });
        BT.text(s, 552, 430, '5 V', 'beschr', 'end');
        const m = BT.block(s, 600, 360, 90, 110, '', { vcc: ['oben', 0.5], gnd: ['unten', 0.5], out: ['rechts', 0.5] },
          { titel: BT.T('Modul HC-SR501', 'HC-SR501 module'), hilfeText: () => BT.T(`Enthält Sensor, Verstärker (BISS0001), Fensterkomparator und Zeitgeber. Haltezeit ${c.p.halte} s, Steckbrücke ${c.p.jumper === 'H' ? 'H (wiederholbar)' : 'L (einmalig)'}.`,
            `Contains sensor, amplifier (BISS0001), window comparator and timer. Hold time ${c.p.halte} s, jumper ${c.p.jumper === 'H' ? 'H (retriggerable)' : 'L (single)'}.`) });
        BT.text(s, 645, 405, 'HC-SR501', 'beschr');
        BT.text(s, 645, 380, 'VCC', 'klein-beschr');
        BT.text(s, 645, 462, 'GND', 'klein-beschr');
        BT.text(s, 684, 434, 'OUT', 'klein-beschr', 'end');
        BT.draht(s, [[570, 380], [570, 340], [m.vcc[0], 340], m.vcc]);
        BT.draht(s, [[570, 470], [570, 520], [750, 520]]);
        BT.draht(s, [m.gnd, [645, 520]]); BT.knoten(s, 645, 520);
        c.outDraht = BT.zweipol(s, 'R', 690, 415, 750, 415, { halb: 15, hilfe: [BT.T('Vorwiderstand 1 kΩ', 'Series resistor 1 kΩ'), ''],
          hilfeText: () => BT.T(`Begrenzt den LED-Strom auf etwa ${BT.fmt((U_OUT - 1.8) / 1000, 'A')} – der Ausgang des Moduls darf nur wenig Strom liefern.`,
            `Limits the LED current to about ${BT.fmt((U_OUT - 1.8) / 1000, 'A')} – the module output can only supply a small current.`) });
        BT.text(s, 720, 400, '1 kΩ', 'klein-beschr');
        c.led = BT.zweipol(s, 'LED', 750, 415, 750, 520, { halb: 18, hilfe: [BT.T('Anzeige-LED', 'Indicator LED'), ''],
          hilfeText: () => (c.aus ? BT.T('Leuchtet: Bewegung erkannt, die Haltezeit läuft.', 'Lit: motion detected, the hold time is running.')
            : BT.T('Aus: keine Bewegung erkannt (oder Sperrzeit).', 'Off: no motion detected (or blocking time).')) });
        c.zustand = BT.text(s, 290, 328, '', 'beschr');
      },
      aenderung(c, id) {
        if (id === 'modus') { c.g1.leeren(); c.g2.leeren(); }
        const thr = schwelle(c.p.emp);
        for (const [l, v] of [[c.sw1, thr], [c.sw2, -thr]]) { const y = c.g1.yp(v).toFixed(1); l.setAttribute('y1', y); l.setAttribute('y2', y); }
        const person = c.p.modus === 'gehen' || c.p.modus === 'hand';
        c.person.style.display = person ? '' : 'none';
        c.sonneG.style.display = c.p.modus === 'sonne' ? '' : 'none';
        if (!person) c.fA = c.fB = 0;
      },
      update(c, dt) {
        if (!(dt > 0)) return;
        const modus = c.p.modus;
        const yAlt = c.yp;
        if (modus === 'gehen') {
          c.yp += c.dir * c.p.v * 100 * dt;
          if (c.yp > Y_MAX) { c.yp = Y_MAX; c.dir = -1; }
          if (c.yp < Y_MIN) { c.yp = Y_MIN; c.dir = 1; }
        } else if (modus === 'hand') {
          const ziel = Y_MIN + (Y_MAX - Y_MIN) * c.p.pos / 100;
          const schritt = 200 * dt;                       // höchstens 2 m/s
          c.yp += BT.clamp(ziel - c.yp, -schritt, schritt);
          if (Math.abs(ziel - c.yp) > 0.5) c.dir = Math.sign(ziel - c.yp);
        }
        const person = modus === 'gehen' || modus === 'hand';
        c.bewegt = person && Math.abs(c.yp - yAlt) > 1e-3;
        const f = person ? fluss(c.yp) : { A: 0, B: 0, je: strahlen.map(() => 0) };
        // Sonne: langsamer Wechsel zwischen 0 und 1, für beide Elemente gleich
        if (modus === 'sonne') {
          const ph = c.t % 10, rampe = (x) => { x = BT.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
          c.sonne = 1.3 * (ph < 5 ? rampe((ph - 0.5) / 1.2) : 1 - rampe((ph - 5.5) / 1.2));
        } else c.sonne = 0;
        c.fA = f.A + c.sonne; c.fB = f.B + c.sonne;
        c.licht.style.opacity = (0.18 * c.sonne).toFixed(3);
        // Wärmeträgheit der Kristalle (Tiefpass), dann Ableitung über den hochohmigen Widerstand (Hochpass)
        c.xA += (c.fA - c.xA) * Math.min(1, dt / TAU_TH);
        c.xB += (c.fB - c.xB) * Math.min(1, dt / TAU_TH);
        c.bA += (c.xA - c.bA) * Math.min(1, dt / TAU_E);
        c.bB += (c.xB - c.bB) * Math.min(1, dt / TAU_E);
        const uA = c.xA - c.bA, uB = c.xB - c.bB;
        c.sig = uA - uB; c.sigA = uA;
        // Fensterkomparator und Zeitgeber (BISS0001)
        const thr = schwelle(c.p.emp);
        const ausgeloest = Math.abs(c.sig) > thr;
        if (c.aus) {
          if (ausgeloest && c.p.jumper === 'H') c.bis = Math.max(c.bis, c.t + c.p.halte);
          if (c.t >= c.bis) { c.aus = 0; c.sperrBis = c.t + SPERR; }
        } else if (ausgeloest && c.t >= c.sperrBis) { c.aus = 1; c.bis = c.t + c.p.halte; }
        // Zeichnen
        c.person.setAttribute('transform', `translate(${XP} ${c.yp.toFixed(1)})`);
        c.pfeil.setAttribute('transform', c.dir < 0 ? 'rotate(180)' : '');
        c.pfeil.style.opacity = c.bewegt ? '1' : '0';
        c.keile.forEach((k, i) => { k.style.opacity = (0.16 + 0.5 * f.je[i]).toFixed(2); });
        const warm = (el, v) => { el.style.fill = `rgb(${Math.round(120 + 130 * BT.clamp(v, 0, 1))},${Math.round(120 - 60 * BT.clamp(v, 0, 1))},${Math.round(140 - 90 * BT.clamp(v, 0, 1))})`; };
        warm(c.elA, c.xA); warm(c.elB, c.xB);
        BT.leuchte(c.led.sym.querySelector('path'), [239, 68, 68], c.aus ? 1 : 0);
        c.outDraht.g.querySelectorAll('line').forEach(l => { if (!l.closest('g[transform]')) l.style.stroke = c.aus ? 'var(--kurve2)' : ''; });
        c.g1.add(c.t, [c.sig, c.sigA]);
        c.g2.add(c.t, [c.aus ? U_OUT : 0]);
        const sperre = !c.aus && c.t < c.sperrBis;
        BT.setText(c.zustand, c.aus ? BT.T('Bewegung erkannt – Ausgang high, Haltezeit läuft', 'Motion detected – output high, hold time running')
          : sperre ? BT.T('Sperrzeit – der Melder ignoriert kurz alle Signale', 'Blocking time – the detector briefly ignores all signals')
            : modus === 'sonne' ? BT.T('Gleichmäßige Erwärmung: A und B heben sich auf – Ruhe', 'Even warming: A and B cancel – quiet')
              : c.bewegt ? BT.T('Person bewegt sich – Differenzsignal', 'Person moving – difference signal')
                : BT.T('Keine Bewegung – kein Signal, Ruhe', 'No motion – no signal, quiet'));
        c.anzeige(BT.T('Bewegung', 'Motion'), !person ? BT.T('niemand im Raum', 'nobody in the room') : c.bewegt ? BT.T('Person bewegt sich', 'person moving') : BT.T('Person steht still', 'person standing still'));
        c.anzeige(BT.T('Wärmestrahlung auf A / B', 'Heat radiation on A / B'), zahl(c.fA) + ' / ' + zahl(c.fB));
        c.anzeige(BT.T('Differenzsignal A − B', 'Difference signal A − B'), zahl(c.sig), ausgeloest);
        c.anzeige(BT.T('Schwelle (Empfindlichkeit)', 'Threshold (sensitivity)'), '± ' + zahl(thr));
        c.anzeige(BT.T('ein Element allein', 'a single element alone'), zahl(c.sigA), Math.abs(c.sigA) > thr && !ausgeloest);
        c.anzeige(BT.T('Ausgang OUT', 'Output OUT'), c.aus ? BT.T('3,3 V', '3.3 V') : '0 V', !!c.aus);
        c.anzeige(BT.T('Restliche Haltezeit', 'Remaining hold time'), c.aus ? BT.fmt(Math.max(0, c.bis - c.t), 's') : sperre ? BT.T('Sperrzeit', 'blocking time') : '–');
      },
    }],
  });
})();
