/* Bauteil: Optokoppler */
(() => {
  const UB2 = 5;          // Versorgung des Ausgangskreises
  const RV = 220;         // Vorwiderstand der LED
  const UCESAT = 0.2;     // Sättigungsspannung des Fototransistors

  /** Pfeilspitze mit der Spitze bei (x, y), zeigend in Richtung (dx, dy) – liegt genau auf ihrer Linie. */
  const pfeil = (g, x, y, dx, dy, laenge = 9, breite = 4) => {
    const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    const bx = x - ux * laenge, by = y - uy * laenge;
    return BT.el(g, 'path', { d: `M ${x.toFixed(1)} ${y.toFixed(1)} L ${(bx - uy * breite).toFixed(1)} ${(by + ux * breite).toFixed(1)} L ${(bx + uy * breite).toFixed(1)} ${(by - ux * breite).toFixed(1)} Z`, class: 'pfeilspitze' });
  };

  /** Masse-Symbole (DIN EN 60617-2). Die Symbolbibliothek hat keins, deshalb hier lokal.
   *  art 'masse': Strich mit Schraffur (Masse); art 'signal': offenes Dreieck (Bezugspunkt eines getrennten Kreises).
   *  Anschluss oben bei (x, y). */
  const masse = (s, x, y, art, titel, text) => {
    const g = BT.el(s, 'g', { class: 'sym-masse' });
    if (art === 'signal') {
      BT.el(g, 'path', { d: `M ${x - 13} ${y} L ${x + 13} ${y} L ${x} ${y + 15} Z`, class: 'symbol' });
    } else {
      BT.el(g, 'line', { x1: x - 14, y1: y, x2: x + 14, y2: y, class: 'draht dick' });
      for (let i = 0; i < 4; i++) BT.el(g, 'line', { x1: x - 9 + i * 7, y1: y + 2, x2: x - 15 + i * 7, y2: y + 10, class: 'draht duenn' });
    }
    BT.anschluss(g, x, y);
    BT.hilfe(BT.treffer(g, x - 16, y - 4, 32, 22), titel, text);
    return g;
  };

  BT.register({
    id: 'optokoppler', name: 'Optokoppler',
    kurz: 'Überträgt ein Signal mit Licht statt mit Draht: zwei Stromkreise arbeiten zusammen, ohne leitend verbunden zu sein.',
    suchwoerter: ['optokoppler', 'optocoupler', 'pc817', '6n137', 'galvanische trennung', 'potentialtrennung', 'isolation', 'ctr', 'stromübertragungsverhältnis', 'trennspannung'],
    symbol(svg) {
      BT.el(svg, 'rect', { x: 22, y: 6, width: 106, height: 88, rx: 4, class: 'symbol', style: 'fill:none;stroke-dasharray:5 4' });
      BT.draht(svg, [[44, 6], [44, 24]]);
      BT.zweipol(svg, 'LED', 44, 24, 44, 76, { halb: 14, hilfe: false });
      BT.draht(svg, [[44, 76], [44, 94]]);
      const t = BT.npn(svg, 80, 50, 24);
      BT.draht(svg, [t.c, [114, 10]]); BT.draht(svg, [t.e, [114, 90]]);
      BT.el(svg, 'line', { x1: 60, y1: 44, x2: 70, y2: 49, class: 'draht duenn' });
      pfeil(svg, 76, 52, 2, 1, 6, 3);
    },
    abschnitte: {
      aufbau: `
        <p>Ein Optokoppler (auch <b>Optoisolator</b>) vereint zwei Bauteile in einem lichtdichten Gehäuse: eine <b>Infrarot-LED</b> als Sender und gegenüber einen <a href="#fototransistor">Fototransistor</a> als Empfänger. Zwischen beiden liegt nur ein Spalt aus durchsichtigem Kunststoff oder Silikon – er lässt Licht durch, aber keinen Strom.</p>
        <p>Das typische Gehäuse ist ein kleines DIL-Gehäuse mit vier oder sechs Beinchen (<b>PC817</b>: 4 Anschlüsse). Links liegen Anode und Kathode der LED, rechts Kollektor und Emitter des Fototransistors. Im Schaltzeichen umschließt ein Rahmen beide Teile, die Pfeile dazwischen stehen für das Licht.</p>
        <p>Es gibt mehrere Bauarten des Empfängers:</p>
        <ul>
          <li><b>Fototransistor</b> (PC817, CNY17): einfach und billig, aber langsam (einige Mikrosekunden).</li>
          <li><b>Foto-Darlington</b> (4N33): sehr empfindlich, noch langsamer.</li>
          <li><b>Logikausgang</b> (6N137): Fotodiode, Verstärker und Schmitt-Trigger im Chip – schnell genug für 10 Mbit/s.</li>
          <li><b>Fototriac</b> (MOC3021): zum Zünden eines <a href="#triac">Triacs</a> am 230-V-Netz.</li>
        </ul>
        <p>Das Wichtigste steht nicht im Schaltplan, sondern im Gehäuse: Der Abstand zwischen Eingangs- und Ausgangsseite und die Isolierung dazwischen bestimmen die <b>Trennspannung</b> – beim PC817 5000 V.</p>`,
      funktion: `
        <p>Fließt ein Strom I<sub>F</sub> (F für <i>forward</i>, Durchlassrichtung) durch die LED, sendet sie Infrarotlicht aus. Das Licht trifft auf die Basis-Kollektor-Sperrschicht des Fototransistors und erzeugt dort Ladungsträger – das wirkt wie ein Basisstrom. Der Transistor verstärkt ihn und lässt einen Kollektorstrom I<sub>C</sub> fließen.</p>
        <p>Wie gut das gelingt, sagt das <b>Stromübertragungsverhältnis</b> CTR (<i>current transfer ratio</i>): Es ist das Verhältnis von Ausgangsstrom zu Eingangsstrom, angegeben in Prozent. Bei CTR = 100 % ruft 1 mA in der LED 1 mA im Transistor hervor. Der CTR streut stark von Exemplar zu Exemplar – deshalb wird der PC817 in Klassen A bis D sortiert verkauft – und er sinkt mit dem Alter der LED und mit steigender Temperatur.</p>
        <p class="merke">Das Entscheidende ist die <b>galvanische Trennung</b>: Zwischen Eingangs- und Ausgangskreis gibt es keine leitende Verbindung, nicht einmal eine gemeinsame Masse. Deshalb tragen beide Seiten im Schaltplan <b>verschiedene Masse-Symbole</b>. Eine Spannungsspitze oder ein Fehler auf der einen Seite kann die andere nicht erreichen – nur das Licht überquert die Lücke.</p>
        <p>Am Ausgang sitzt meist ein <b>Arbeitswiderstand</b> R<sub>L</sub> zwischen Versorgung und Kollektor. Leuchtet die LED nicht, sperrt der Transistor und der Ausgang liegt hoch. Leuchtet sie, zieht der Transistor den Ausgang nach unten. Ist I<sub>F</sub> · CTR größer als der Strom, den R<sub>L</sub> überhaupt durchlässt, ist der Transistor <b>gesättigt</b>: Der Ausgang liegt dann bei etwa 0,2 V und mehr LED-Strom ändert nichts mehr. Für sicheres Schalten legt man die Schaltung genau so aus – mit Reserve für den sinkenden CTR.</p>
        <p>Der Fototransistor ist langsam, weil seine große, lichtempfindliche Sperrschicht eine hohe Kapazität hat. Ein kleiner R<sub>L</sub> macht ihn schneller, braucht aber mehr LED-Strom.</p>`,
      formeln: `
        <span class="formel">CTR = I<sub>C</sub> / I<sub>F</sub> · 100 %</span>
        <span class="formel">I<sub>C</sub> = CTR · I<sub>F</sub> &nbsp;&nbsp; (solange der Transistor nicht gesättigt ist)</span>
        <span class="formel">U<sub>aus</sub> = U<sub>B</sub> − I<sub>C</sub> · R<sub>L</sub> &nbsp;&nbsp; (nicht unter U<sub>CE,sat</sub> ≈ 0,2 V)</span>
        <span class="formel">sicher gesättigt, wenn: &nbsp; CTR<sub>min</sub> · I<sub>F</sub> &gt; (U<sub>B</sub> − 0,2 V) / R<sub>L</sub></span>
        <span class="formel">Vorwiderstand der LED: &nbsp; R<sub>V</sub> = (U<sub>ein</sub> − U<sub>F</sub>) / I<sub>F</sub></span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>PC817</th><th>6N137</th></tr>
          <tr><td>CTR</td><td>Stromübertragungsverhältnis</td><td>50 … 600 % (Klassen A–D)</td><td>– (Logikausgang)</td></tr>
          <tr><td>U<sub>F</sub></td><td>Durchlassspannung der LED</td><td>1,2 V (bei 20 mA)</td><td>1,4 V</td></tr>
          <tr><td>I<sub>F</sub></td><td>LED-Strom</td><td>5 … 20 mA, max. 50 mA</td><td>5 … 15 mA</td></tr>
          <tr><td>U<sub>CEO</sub></td><td>höchste Ausgangsspannung</td><td>80 V</td><td>5 V Versorgung</td></tr>
          <tr><td>U<sub>iso</sub></td><td>Trennspannung (1 Minute)</td><td>5000 V<sub>eff</sub></td><td>2500 … 5000 V<sub>eff</sub></td></tr>
          <tr><td>t<sub>r</sub>, t<sub>f</sub></td><td>Anstiegs-/Abfallzeit</td><td>≈ 4 µs</td><td>&lt; 0,1 µs (10 Mbit/s)</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: LED-Vorwiderstand 220 Ω, Ausgangskreis an eigener 5-V-Versorgung.</p>`,
      anwendungen: `
        <ul>
          <li><b>Schaltnetzteil:</b> Die Ausgangsspannung wird auf der Sekundärseite gemessen (meist mit einem <a href="#tl431">TL431</a>), ein Optokoppler meldet sie über die Trennstelle zurück an den Regler-Chip auf der Netzseite. So regelt das Netzteil, ohne dass Netzspannung den Ausgang erreichen kann.</li>
          <li><b>Schutz eines <a href="#mikrocontroller">Mikrocontrollers</a>:</b> Signale von Maschinen, langen Leitungen oder 24-V-Sensoren kommen über einen Optokoppler herein. Eine Überspannung zerstört dann höchstens die billige LED, nicht den Controller.</li>
          <li><b>Netzsteuerung:</b> Fototriac-Koppler (MOC3021) zünden Triacs für Lampen und Motoren an 230 V.</li>
          <li><b>Datenschnittstellen:</b> MIDI, isolierte RS-485- und CAN-Busse, Feldbusse in der Industrie.</li>
          <li><b>Masseschleifen auftrennen:</b> in Audio- und Messtechnik gegen Brummen.</li>
          <li><b>Pegelwandlung:</b> ein 3,3-V-Signal schaltet einen 24-V-Kreis.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#widerstand">Widerstand</a> vor der LED:</b> Pflicht – er begrenzt I<sub>F</sub> genau wie bei jeder <a href="#led">LED</a>.</li>
          <li><b>Mit Arbeitswiderstand am Ausgang:</b> Er macht aus dem Kollektorstrom eine Spannung; zusammen mit dem CTR entscheidet er, ob der Ausgang sicher durchschaltet.</li>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> Der Ausgang kann direkt an einen Eingang mit Pull-up – der Fototransistor zieht ihn dann nach Masse.</li>
          <li><b>Mit <a href="#tl431">TL431</a>:</b> das klassische Paar für die Spannungsregelung in Netzteilen.</li>
          <li><b>Mit <a href="#triac">Triac</a>:</b> als Fototriac-Koppler für die sichere Ansteuerung am Netz.</li>
          <li><b>Mit <a href="#transistor">Transistor</a> oder <a href="#mosfet">MOSFET</a>:</b> wenn der Ausgang mehr Strom schalten muss als die 50 mA des Fototransistors.</li>
          <li><b>Im Vergleich zum <a href="#relais">Relais</a>:</b> auch galvanisch getrennt, aber ohne Verschleiß, lautlos und tausendmal schneller – dafür nur für kleine Ströme.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Licht überbrückt die Trennstelle',
      beschreibung: 'Links der Steuerkreis mit der Infrarot-LED, rechts der Ausgangskreis mit eigener Versorgung und eigener Masse – zwei getrennte Stromkreise. Stelle den LED-Strom ein: Der Kollektorstrom folgt mit dem Faktor CTR, bis der Transistor gesättigt ist. So meldet ein Netzteil seine Ausgangsspannung über die Trennstelle zurück, und so bleibt ein Mikrocontroller vor fremden Spannungen geschützt.',
      viewBox: '0 0 800 540',
      regler: [
        { id: 'IF', label: 'Steuerstrom I_F (LED)', min: 0, max: 20, schritt: 0.5, wert: 3, format: v => BT.fmt(v / 1000, 'A') },
        { id: 'RL', label: 'Arbeitswiderstand R_L', min: 200, max: 10000, schritt: 100, wert: 1000, einheit: 'Ω' },
        { id: 'ctr', label: 'CTR-Klasse', typ: 'auswahl', wert: '1.3',
          optionen: [['0.8', '80 % (Klasse A, untere Grenze)'], ['1.3', '130 % (Klasse B)'], ['2', '200 % (Klasse C)'], ['3', '300 % (Klasse D)']] },
      ],
      setup(c) {
        const s = c.svg; c.zeit = 0;
        // Gehäuse des Optokopplers (gestrichelter Rahmen)
        BT.hilfe(BT.treffer(s, 280, 130, 240, 190), BT.T('Gehäuse des Optokopplers', 'Optocoupler package'),
          BT.T('Lichtdichtes Gehäuse mit LED und Fototransistor. Dazwischen nur durchsichtige Isolierung: Der PC817 hält 5000 V zwischen den beiden Seiten aus.',
            'Light-tight package with LED and phototransistor. Between them there is only transparent insulation: the PC817 withstands 5000 V between the two sides.'));
        BT.el(s, 'rect', { x: 280, y: 130, width: 240, height: 190, rx: 6, class: 'symbol', style: 'fill:none;stroke-dasharray:7 5' });
        BT.text(s, 400, 152, 'PC817', 'beschr');
        c.zustand = BT.text(s, 400, 30, '', 'beschr');
        // ---- Eingangskreis ----
        BT.zweipol(s, 'quelle', 110, 160, 110, 280, { halb: 24, hilfe: [BT.T('Steuerquelle', 'Control source'), ''],
          hilfeText: () => BT.T(`Treibt den LED-Strom. Für ${BT.fmt(c.p.IF / 1000, 'A')} braucht sie ${BT.fmt(c.uein, 'V')} – z. B. ein Ausgang eines Mikrocontrollers oder eine Netzteil-Regelung.`,
            `Drives the LED current. For ${BT.fmt(c.p.IF / 1000, 'A')} it needs ${BT.fmt(c.uein, 'V')} – for example a microcontroller output or a power-supply control loop.`) });
        BT.text(s, 132, 176, '+', 'beschr', 'start');
        c.ueinText = BT.text(s, 80, 225, '', 'beschr', 'end');
        BT.draht(s, [[110, 160], [110, 100], [150, 100]]);
        BT.zweipol(s, 'R', 150, 100, 250, 100, { halb: 22, hilfe: [BT.T('Vorwiderstand R_V = 220 Ω', 'Series resistor R_V = 220 Ω'), ''],
          hilfeText: () => BT.T(`Begrenzt den LED-Strom. An ihm fallen gerade ${BT.fmt(c.p.IF / 1000 * RV, 'V')} ab.`,
            `Limits the LED current. Right now ${BT.fmt(c.p.IF / 1000 * RV, 'V')} drop across it.`) });
        BT.text(s, 200, 84, 'R_V', 'beschr');
        BT.draht(s, [[250, 100], [330, 100], [330, 170]]);
        const led = BT.zweipol(s, 'LED', 330, 170, 330, 270, { halb: 22, hilfe: [BT.T('Infrarot-LED (Sender)', 'Infrared LED (transmitter)'), ''],
          hilfeText: () => BT.T(`Leuchtet unsichtbar bei etwa 940 nm. I_F = ${BT.fmt(c.p.IF / 1000, 'A')}, U_F = ${BT.fmt(c.uf, 'V')}. Die rote Farbe macht das Licht hier nur sichtbar.`,
            `Emits invisible light at about 940 nm. I_F = ${BT.fmt(c.p.IF / 1000, 'A')}, U_F = ${BT.fmt(c.uf, 'V')}. The red colour only makes the light visible here.`) });
        c.ledSym = led.sym.querySelector('path');
        BT.draht(s, [[330, 270], [330, 370], [110, 370], [110, 280]]);
        BT.knoten(s, 220, 370);
        BT.draht(s, [[220, 370], [220, 392]]);
        masse(s, 220, 392, 'masse', BT.T('Masse des Steuerkreises (GND_1)', 'Ground of the control circuit (GND_1)'),
          BT.T('Bezugspunkt nur für die linke Seite. Er ist mit der Masse des Ausgangskreises nicht verbunden – deshalb ein anderes Symbol.',
            'Reference point for the left side only. It is not connected to the ground of the output circuit – hence a different symbol.'));
        BT.text(s, 244, 404, 'GND_1', 'klein-beschr', 'start');
        // ---- Licht im Gehäuse ----
        c.licht = BT.el(s, 'g');
        c.strahlen = [205, 220, 235].map(y => BT.el(c.licht, 'line', { x1: 362, y1: y, x2: 398, y2: y + 4,
          style: 'stroke:#ef4444;stroke-width:3;stroke-linecap:round;stroke-dasharray:4 7' }));
        BT.hilfe(BT.treffer(s, 356, 196, 46, 50), BT.T('Lichtweg', 'Light path'),
          () => BT.T(`Nur Licht überquert die Lücke, kein Strom. Lichtleistung gerade etwa ${Math.round(c.p.IF / 20 * 100)} % des Höchstwerts in der Animation.`,
            `Only light crosses the gap, no current. Light output right now about ${Math.round(c.p.IF / 20 * 100)} % of the maximum in the animation.`));
        // ---- Ausgangskreis ----
        const t = BT.npn(s, 450, 220, 28, { titel: BT.T('Fototransistor (Empfänger)', 'Phototransistor (receiver)'),
          hilfeText: () => BT.T(`Das Licht ersetzt den Basisstrom. I_C = CTR · I_F = ${Math.round(parseFloat(c.p.ctr) * 100)} % · ${BT.fmt(c.p.IF / 1000, 'A')} → ${BT.fmt(c.ic, 'A')}${c.satt ? ' (gesättigt, R_L begrenzt)' : ''}.`,
            `The light replaces the base current. I_C = CTR · I_F = ${Math.round(parseFloat(c.p.ctr) * 100)} % · ${BT.fmt(c.p.IF / 1000, 'A')} → ${BT.fmt(c.ic, 'A')}${c.satt ? ' (saturated, limited by R_L)' : ''}.`) });
        for (const y of [200, 222]) {
          BT.el(s, 'line', { x1: 406, y1: y, x2: 426, y2: y + 9, class: 'draht duenn' });
          pfeil(s, 432, y + 11.7, 20, 9);
        }
        BT.draht(s, [t.c, [484, 160], [600, 160]]);
        BT.draht(s, [[600, 160], [600, 140]]);
        BT.zweipol(s, 'R', 600, 140, 600, 70, { halb: 22, hilfe: [BT.T('Arbeitswiderstand R_L', 'Load resistor R_L'), ''],
          hilfeText: () => BT.T(`R_L = ${BT.fmt(c.p.RL, 'Ω')}. Er lässt höchstens ${BT.fmt((UB2 - UCESAT) / c.p.RL, 'A')} durch – mehr Kollektorstrom ist nicht möglich.`,
            `R_L = ${BT.fmt(c.p.RL, 'Ω')}. It passes at most ${BT.fmt((UB2 - UCESAT) / c.p.RL, 'A')} – more collector current is not possible.`) });
        BT.text(s, 582, 110, 'R_L', 'beschr', 'end');
        BT.draht(s, [[600, 70], [600, 50], [740, 50], [740, 160]]);
        BT.zweipol(s, 'bat', 740, 160, 740, 280, { hilfeText: BT.T('Eigene Versorgung des Ausgangskreises: 5 V. Sie hat mit der Steuerquelle links nichts zu tun.',
          'Separate supply of the output circuit: 5 V. It has nothing to do with the control source on the left.') });
        BT.text(s, 764, 225, '5 V', 'beschr', 'start');
        BT.draht(s, [[740, 280], [740, 370], [484, 370], t.e]);
        BT.knoten(s, 620, 370);
        BT.draht(s, [[620, 370], [620, 392]]);
        masse(s, 620, 392, 'signal', BT.T('Masse des Ausgangskreises (GND_2)', 'Ground of the output circuit (GND_2)'),
          BT.T('Eigener Bezugspunkt der rechten Seite. Zwischen GND_1 und GND_2 dürfen Tausende Volt liegen, ohne dass Strom fließt.',
            'Separate reference point of the right side. There may be thousands of volts between GND_1 and GND_2 without any current flowing.'));
        BT.text(s, 642, 404, 'GND_2', 'klein-beschr', 'start');
        // Ausgang
        BT.knoten(s, 600, 160);
        BT.draht(s, [[600, 160], [655, 160]]);
        const klemme = BT.el(s, 'circle', { cx: 660, cy: 160, r: 5, class: 'symbol' });
        BT.hilfe(BT.treffer(s, 630, 130, 64, 80), BT.T('Ausgang U_aus', 'Output U_out'),
          () => BT.T(`Gegen GND_2 gemessen: ${BT.fmt(c.uaus, 'V')}. Dunkle LED → Ausgang hoch (5 V), helle LED → Ausgang tief.`,
            `Measured against GND_2: ${BT.fmt(c.uaus, 'V')}. LED dark → output high (5 V), LED bright → output low.`));
        BT.anschluss(klemme, 655, 160);
        BT.text(s, 660, 144, BT.T('U_aus', 'U_out'), 'beschr');
        c.uText = BT.text(s, 662, 192, '', 'gross-beschr');
        BT.text(s, 407, 345, BT.T('galvanisch getrennt', 'galvanically isolated'), 'klein-beschr');
        // Elektronenfluss in beiden Kreisen
        c.flussEin = new BT.Fluss(s, 'M110,280 L110,370 L330,370 L330,270 L330,170 L330,100 L250,100 L150,100 L110,100 L110,160', 14);
        c.flussAus = new BT.Fluss(s, 'M740,280 L740,370 L484,370 L484,250 L450,229 L450,211 L484,190 L484,160 L600,160 L600,140 L600,70 L600,50 L740,50 L740,160', 18);
        c.kl = new BT.Kennlinie(s, { x: 120, y: 448, b: 560, h: 66, xmin: 0, xmax: 20, ymin: 0, ymax: 25,
          xname: BT.T('I_F in mA', 'I_F in mA'), yname: BT.T('I_C in mA', 'I_C in mA'),
          titel: BT.T('Kollektorstrom über LED-Strom', 'Collector current versus LED current'), fn: () => 0 });
        c.ymaxText = BT.text(s, 116, 458, '', 'achse', 'end');
        BT.text(s, 116, 514, '0', 'achse', 'end');
        BT.text(s, 120, 528, '0', 'achse', 'start');
      },
      aenderung(c) {
        const ctr = parseFloat(c.p.ctr);
        const iF = c.p.IF / 1000;
        c.uf = iF > 0 ? 1.0 + 0.1 * Math.log10(1 + c.p.IF) * 1.6 : 0;
        c.uein = iF > 0 ? c.uf + iF * RV : 0;
        const imax = (UB2 - UCESAT) / c.p.RL;
        c.ic = Math.min(ctr * iF, imax);
        c.satt = ctr * iF >= imax && iF > 0;
        c.uaus = UB2 - c.ic * c.p.RL;
        const imaxMa = imax * 1000;
        // Maßstab der Kennlinie an den größten möglichen Strom anpassen
        const oben = Math.min(ctr * 20, imaxMa) * 1.25;
        const stufen = [0.5, 1, 2, 5, 10, 20, 25, 50, 100];
        c.kl.ymax = stufen.find(v => v >= oben) || 100;
        BT.setText(c.ymaxText, BT.fmt(c.kl.ymax / 1000, 'A'));
        c.kl.setFn(x => Math.min(ctr * x, imaxMa));
        c.kl.setPunkt(c.p.IF, c.ic * 1000);
        c.flussEin.setV(iF > 0 ? BT.vAusStrom(iF, 1e-3) : 0);
        c.flussAus.setV(c.ic > 0 ? BT.vAusStrom(c.ic, 1e-3) : 0);
        c.flussEin.sichtbar(iF > 0); c.flussAus.sichtbar(c.ic > 0);
      },
      update(c, dt) {
        c.zeit += dt;
        const hell = BT.clamp(c.p.IF / 20, 0, 1);
        BT.leuchte(c.ledSym, [239, 68, 68], 0.05 + 0.95 * hell);
        c.licht.style.opacity = hell > 0 ? (0.25 + 0.75 * hell).toFixed(2) : '0';
        const off = (-c.zeit * 40 % 11).toFixed(1);
        for (const l of c.strahlen) l.style.strokeDashoffset = off;
        c.flussEin.step(dt); c.flussAus.step(dt);
        BT.setText(c.uText, BT.fmt(c.uaus, 'V'));
        BT.setText(c.ueinText, BT.fmt(c.uein, 'V'));
        const zustand = c.p.IF === 0 ? 'aus' : c.satt ? 'satt' : 'linear';
        BT.setText(c.zustand, zustand === 'aus' ? BT.T('LED dunkel – Transistor sperrt, Ausgang hoch', 'LED dark – transistor off, output high')
          : zustand === 'satt' ? BT.T('Transistor gesättigt – Ausgang sicher tief', 'Transistor saturated – output reliably low')
            : BT.T('Linearer Bereich: I_C = CTR · I_F', 'Linear region: I_C = CTR · I_F'));
        c.anzeige(BT.T('LED-Strom I_F', 'LED current I_F'), BT.fmt(c.p.IF / 1000, 'A'));
        c.anzeige(BT.T('Spannung der Steuerquelle', 'Control source voltage'), BT.fmt(c.uein, 'V'));
        c.anzeige('CTR', Math.round(parseFloat(c.p.ctr) * 100) + ' %');
        c.anzeige(BT.T('Kollektorstrom I_C', 'Collector current I_C'), BT.fmt(c.ic, 'A'));
        c.anzeige(BT.T('Ausgangsspannung U_aus', 'Output voltage U_out'), BT.fmt(c.uaus, 'V'));
        c.anzeige(BT.T('Zustand', 'State'), zustand === 'aus' ? BT.T('gesperrt', 'off') : zustand === 'satt' ? BT.T('gesättigt', 'saturated') : BT.T('linear', 'linear'), zustand === 'linear');
        c.anzeige(BT.T('Verbindung GND_1 – GND_2', 'Connection GND_1 – GND_2'), BT.T('keine', 'none'));
        c.anzeige(BT.T('Trennspannung', 'Isolation voltage'), '5000 V');
      },
    }],
  });
})();
