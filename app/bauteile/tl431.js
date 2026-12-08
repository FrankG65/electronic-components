/* Bauteil: Spannungsreferenz TL431 (einstellbare Präzisions-Z-Diode) */
(() => {
  const VREF = 2.495, IREF = 2e-6;     // Referenzspannung und Strom in den REF-Anschluss
  const ZKA = 0.2;                     // dynamische Impedanz zwischen Kathode und Anode
  const IMIN = 1e-3, IMAX = 0.1;       // nötiger Mindeststrom, zulässiger Höchststrom
  const UMAX = 36, PMAX = 0.77;        // höchste Kathodenspannung, Verlustleistung im TO-92
  const SCHWANK = 2, TSCHWANK = 2;     // Schwankung der Eingangsspannung: ±2 V, eine Schwingung in 2 s
  // Z-Dioden der E24-Reihe (BZX79) mit ihrem differenziellen Widerstand bei 5 mA (Richtwerte)
  const ZDIODEN = [[2.7, 100], [3.0, 95], [3.3, 95], [3.6, 90], [3.9, 90], [4.3, 90], [4.7, 80], [5.1, 60], [5.6, 40], [6.2, 10],
    [6.8, 15], [7.5, 15], [8.2, 15], [9.1, 15], [10, 20], [11, 20], [12, 25], [13, 30], [15, 30], [16, 40], [18, 45], [20, 55],
    [22, 55], [24, 70], [27, 80], [30, 80], [33, 80], [36, 90]];
  const IZT = 5e-3, PZMAX = 0.5;      // Prüfstrom der Z-Diode, Verlustleistung der BZX79

  /** Spannung am TL431-Zweig bei der Eingangsspannung ue. */
  function tl(p, ue) {
    const uSoll = VREF * (1 + p.R1 / p.R2) + IREF * p.R1;
    const rp = 1 / (1 / (p.R1 + p.R2) + 1 / p.RL);   // Spannungsteiler und Last parallel
    const kaputt = uSoll > UMAX;
    const ika = kaputt ? -1 : ((ue - uSoll) / p.Rv - uSoll / rp) / (1 + ZKA / p.Rv + ZKA / rp);
    if (ika > 0) return { u: uSoll + ZKA * ika, ika, uSoll, rp, regelt: true, kaputt };
    return { u: ue * rp / (p.Rv + rp), ika: 0, uSoll, rp, regelt: false, kaputt };
  }

  /** Z-Diode der E24-Reihe, die der eingestellten Spannung am nächsten liegt. */
  const naechsteZ = (u) => ZDIODEN.reduce((a, b) => (Math.abs(b[0] - u) < Math.abs(a[0] - u) ? b : a));

  /** Kennlinie der Z-Diode: Spannung beim Strom i. Bei 5 mA genau U_Z mit dem differenziellen Widerstand rz.
   *  Kleine Z-Spannungen haben einen weichen Knick (logarithmischer Anteil), große wirken eher wie ein Widerstand. */
  function zKennlinie(z, i) {
    const [uz, rz] = z, a = uz < 5.6 ? 0.85 : uz < 6.8 ? 0.5 : 0.2;
    return uz + a * rz * IZT * Math.log(i / IZT) + (1 - a) * rz * (i - IZT);
  }

  /** Spannung am Z-Dioden-Zweig: Knotenregel (U_ein − U)/R_V = U/R_L + I_Z, gelöst durch Halbieren. */
  function zd(p, z, ue) {
    const rest = (i) => { const u = zKennlinie(z, i); return (ue - u) / p.Rv - u / p.RL - i; };
    let a = 1e-9, b = ue / p.Rv;
    if (rest(a) <= 0) return { u: ue * p.RL / (p.Rv + p.RL), iz: 0 };   // Spannung reicht nicht: Z-Diode sperrt
    for (let k = 0; k < 80; k++) { const m = Math.sqrt(a * b); if (rest(m) > 0) a = m; else b = m; }
    const iz = Math.sqrt(a * b);
    return { u: zKennlinie(z, iz), iz };
  }

  /** Schaltzeichen des TL431 wie im Datenblatt: Z-Dioden-Symbol (Kathode oben), Referenzanschluss seitlich am Dreieck.
   *  Bezugspunkt (x, y) ist die Mitte; Anschlüsse k (oben), a (unten), ref (rechts). */
  function tl431Sym(s, x, y, h = 40, opt = {}) {
    const g = BT.el(s, 'g', { class: 'sym-tl431' });
    const k = [x, y - h], a = [x, y + h], ref = [x + 30, y + 1];
    BT.el(g, 'line', { x1: x, y1: y - h, x2: x, y2: y - 9, class: 'draht' });
    BT.el(g, 'line', { x1: x, y1: y + 10, x2: x, y2: y + h, class: 'draht' });
    const dreieck = BT.el(g, 'path', { d: `M ${x - 12} ${y + 10} L ${x + 12} ${y + 10} L ${x} ${y - 9} Z`, class: 'symbol' });
    // Sperrbalken mit Z-Haken (Kathode)
    BT.el(g, 'line', { x1: x - 12, y1: y - 9, x2: x + 12, y2: y - 9, class: 'draht dick' });
    BT.el(g, 'line', { x1: x - 12, y1: y - 9, x2: x - 12, y2: y - 4, class: 'draht dick' });
    BT.el(g, 'line', { x1: x + 12, y1: y - 9, x2: x + 12, y2: y - 14, class: 'draht dick' });
    // Referenzanschluss: trifft die Flanke des Dreiecks
    BT.el(g, 'line', { x1: x + 6, y1: y + 1, x2: x + 30, y2: y + 1, class: 'draht' });
    for (const p of [k, a, ref]) BT.anschluss(g, p[0], p[1]);
    if (opt.titel) BT.hilfe(BT.treffer(g, x - 16, y - h, 50, 2 * h), opt.titel, opt.hilfeText || '');
    return { g, k, a, ref, dreieck };
  }

  BT.register({
    id: 'tl431', name: 'Spannungsreferenz (TL431)',
    kurz: 'Eine Z-Diode, deren Spannung man mit zwei Widerständen einstellt – und die viel genauer und stabiler ist als jede gewöhnliche.',
    suchwoerter: ['tl431', 'tl432', 'spannungsreferenz', 'referenz', 'shunt-regler', 'shuntregler', 'einstellbare z-diode', 'präzisions-z-diode', 'bandgap', 'optokoppler', 'schaltnetzteil', 'atl431', 'lm431', 'as431', 'kz431'],
    symbol(svg) {
      const t = tl431Sym(svg, 70, 50, 40);
      BT.draht(svg, [t.ref, [124, 51]]);
      BT.text(svg, 50, 22, 'K', 'klein-beschr'); BT.text(svg, 50, 88, 'A', 'klein-beschr');
      BT.text(svg, 136, 46, 'REF', 'klein-beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Der <b>TL431</b> sieht aus wie ein kleiner Transistor (TO‑92 oder SOT‑23), ist aber eine vollständige kleine Regelschaltung mit drei Anschlüssen: <b>Kathode (K)</b>, <b>Anode (A)</b> und <b>Referenz (REF)</b>. Im Inneren stecken eine sehr genaue <b>Bandgap-Referenz</b> mit 2,495 V, ein <b>Operationsverstärker</b> als Vergleicher und ein <b>Ausgangstransistor</b>, der zwischen Kathode und Anode Strom ableitet.</p>
        <p>Das Schaltzeichen im Datenblatt zeigt deshalb eine <a href="#zdiode">Z-Diode</a> mit einem dritten Anschluss, der seitlich an das Dreieck geführt ist. Wie eine Z-Diode wird der TL431 in Sperrrichtung betrieben – Kathode an Plus, Anode an Masse – und immer über einen <b>Vorwiderstand</b> versorgt.</p>
        <p>Der Baustein wurde 1977 von Texas Instruments eingeführt und gehört heute zu den meistgebauten Halbleitern überhaupt: In nahezu jedem Steckernetzteil steckt einer. Zahlreiche Hersteller bauen ihn nach (LM431, AS431, KA431, AZ431); der <b>TLV431</b> ist die Variante mit 1,24 V Referenz für kleine Spannungen.</p>`,
      funktion: `
        <p>Der eingebaute Verstärker vergleicht die Spannung am REF-Anschluss mit der inneren Referenz von 2,495 V. Liegt REF darüber, steuert er den Ausgangstransistor weiter auf: Er zieht mehr Strom über den Vorwiderstand, die Spannung an der Kathode sinkt. Liegt REF darunter, zieht er weniger. So stellt sich die Kathodenspannung genau so ein, dass am REF-Anschluss <b>2,495 V</b> anliegen.</p>
        <p>Mit einem <b>Spannungsteiler</b> R<sub>1</sub>/R<sub>2</sub> von der Kathode zum REF-Anschluss lässt sich damit jede Spannung zwischen 2,495 V und 36 V einstellen. Verbindet man REF direkt mit der Kathode, ist der TL431 eine 2,495-V-Referenz.</p>
        <p class="merke">Gegenüber einer gewöhnlichen Z-Diode hat der TL431 zwei große Vorteile: Seine Spannung ist <b>frei einstellbar</b> statt auf die Stufen der E24-Reihe festgelegt, und er ist viel <b>härter</b>: Sein dynamischer Widerstand liegt bei 0,2 Ω statt 10 bis 100 Ω. Schwankt die Eingangsspannung oder der Laststrom, ändert sich seine Spannung kaum.</p>
        <p>Damit er regeln kann, braucht er mindestens etwa <b>1 mA</b> Kathodenstrom; der Vorwiderstand muss so klein sein, dass auch bei kleinster Eingangsspannung und größter Last noch dieser Strom übrig bleibt. Wie eine Z-Diode ist er ein <b>Parallelregler</b> (englisch <i>shunt regulator</i>): Er verheizt den Strom, den der Verbraucher nicht braucht. Mehr als 100 mA verträgt er nicht – für größere Ströme steuert er einen <a href="#transistor">Transistor</a> an.</p>
        <p>Seine wichtigste Aufgabe hat er aber im <b>Schaltnetzteil</b>: Dort sitzt er auf der Ausgangsseite und vergleicht die Ausgangsspannung mit seiner Referenz. Statt Strom zu verheizen, schickt er ihn durch die LED eines <a href="#optokoppler">Optokopplers</a>. Das Licht überträgt das Regelsignal über die Isolationsgrenze hinweg zum Regel-IC auf der Netzseite, das daraufhin die Pulsbreite verringert. So wird die Ausgangsspannung geregelt, ohne dass eine leitende Verbindung zur Netzspannung besteht.</p>`,
      formeln: `
        <span class="formel">U<sub>KA</sub> = U<sub>ref</sub> · (1 + R<sub>1</sub>/R<sub>2</sub>) + I<sub>ref</sub> · R<sub>1</sub> &nbsp;&nbsp; (U<sub>ref</sub> = 2,495 V, I<sub>ref</sub> ≈ 2 µA)</span>
        <span class="formel">R<sub>1</sub> = R<sub>2</sub> · (U<sub>KA</sub> / U<sub>ref</sub> − 1)</span>
        <span class="formel">R<sub>V</sub> ≤ (U<sub>ein,min</sub> − U<sub>KA</sub>) / (I<sub>Last,max</sub> + I<sub>Teiler</sub> + I<sub>KA,min</sub>)</span>
        <span class="formel">ΔU<sub>aus</sub> ≈ ΔU<sub>ein</sub> · r / R<sub>V</sub> &nbsp;&nbsp; (r: 0,2 Ω beim TL431, 10 … 100 Ω bei einer Z-Diode)</span>
        <span class="formel">P = U<sub>KA</sub> · I<sub>KA</sub></span>
        <table>
          <tr><th>Kennwert</th><th>TL431</th><th>TL431B</th><th>TLV431</th><th>Z-Diode BZX79 5V1</th></tr>
          <tr><td>Referenzspannung</td><td>2,495 V</td><td>2,495 V</td><td>1,24 V</td><td>5,1 V fest</td></tr>
          <tr><td>Toleranz</td><td>±1 … 2 %</td><td>±0,5 %</td><td>±1,5 %</td><td>±5 %</td></tr>
          <tr><td>Einstellbereich</td><td>2,5 … 36 V</td><td>2,5 … 36 V</td><td>1,24 … 6 V</td><td>–</td></tr>
          <tr><td>Kathodenstrom</td><td>1 … 100 mA</td><td>1 … 100 mA</td><td>0,1 … 15 mA</td><td>bis ≈ 80 mA</td></tr>
          <tr><td>Dynamischer Widerstand</td><td>0,2 Ω</td><td>0,2 Ω</td><td>0,25 Ω</td><td>60 Ω (bei 5 mA)</td></tr>
          <tr><td>Temperaturdrift</td><td colspan="2">≈ 4 … 14 mV (typ.) über den ganzen Bereich</td><td>≈ 4 mV</td><td>≈ −0,8 … +2 mV/K</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: TL431 mit 0,2 Ω, Mindeststrom 1 mA; die Vergleichs-Z-Diode ist jeweils der nächstliegende Wert der E24-Reihe mit dem differenziellen Widerstand einer BZX79 bei 5 mA.</p>`,
      anwendungen: `
        <ul>
          <li><b>Rückführung in Schaltnetzteilen</b>: TL431 plus <a href="#optokoppler">Optokoppler</a> regeln die Ausgangsspannung von Ladegeräten und Steckernetzteilen über die Isolationsgrenze hinweg</li>
          <li><b>Präzise Referenzspannung</b> für <a href="#adwandler">A/D-Wandler</a>, Messgeräte und Komparatoren</li>
          <li><b>Einstellbare Z-Diode</b> für Spannungen, die es als Z-Diode nicht gibt, etwa 4,1 V oder 13,8 V</li>
          <li><b>Spannungswächter</b>: Er schaltet, sobald eine Spannung eine genau festgelegte Schwelle überschreitet – zum Beispiel als Tiefentladeschutz für Akkus</li>
          <li><b>Konstantstromquelle</b> zusammen mit einem Transistor: Die Referenz liegt an einem Messwiderstand</li>
          <li><b>Linearregler</b> aus TL431 und Leistungstransistor, wenn mehr als 100 mA gebraucht werden</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> Der Spannungsteiler bestimmt die Spannung; Metallschichtwiderstände mit 1 % Toleranz nutzen die Genauigkeit des TL431 aus. Der Vorwiderstand begrenzt den Strom.</li>
          <li><b>Mit <a href="#zdiode">Z-Diode</a>:</b> Beide sind Parallelregler. Der TL431 ist genauer, einstellbar und viel härter, die Z-Diode billiger und braucht keinen Spannungsteiler.</li>
          <li><b>Mit <a href="#optokoppler">Optokoppler</a>:</b> Die LED des Optokopplers liegt mit einem Widerstand in Reihe zum TL431. Je mehr die Ausgangsspannung steigt, desto heller leuchtet sie – und desto stärker drosselt der Regler auf der Netzseite.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> Ein Kondensator von der Kathode zum REF-Anschluss bestimmt im Schaltnetzteil das Regelverhalten. Bestimmte Werte direkt an der Kathode bringen ihn dagegen zum Schwingen – das Datenblatt zeigt dafür eine Stabilitätskurve.</li>
          <li><b>Mit <a href="#transistor">Transistor</a>:</b> Ein Transistor als Längsregler, vom TL431 gesteuert, ergibt einen genauen Spannungsregler für größere Ströme.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a> und <a href="#schaltregler">Schaltregler</a>:</b> Sie enthalten selbst eine Bandgap-Referenz nach demselben Prinzip.</li>
        </ul>`,
    },
    sims: [{
      titel: 'TL431 gegen Z-Diode',
      beschreibung: 'Links ein TL431, dessen Spannung du mit R_1 und R_2 einstellst, rechts eine gewöhnliche Z-Diode mit dem nächstliegenden Wert der E24-Reihe. Beide hängen an derselben Eingangsspannung, haben denselben Vorwiderstand und dieselbe Last. Schalte die Schwankung ein (±2 V in Zeitlupe) und vergleiche, wie stark die beiden Ausgänge mitschwanken.',
      viewBox: '0 0 800 500',
      regler: [
        { id: 'R1', label: 'R_1 (Kathode → REF)', min: 0, max: 100000, schritt: 500, wert: 10000, einheit: 'Ω' },
        { id: 'R2', label: 'R_2 (REF → Masse)', min: 2200, max: 47000, schritt: 100, wert: 10000, einheit: 'Ω' },
        { id: 'Rv', label: 'Vorwiderstand R_V', min: 100, max: 4700, schritt: 10, wert: 470, einheit: 'Ω' },
        { id: 'ue', label: 'Eingangsspannung U_ein', min: 5, max: 40, schritt: 0.5, wert: 12, einheit: 'V' },
        { id: 'RL', label: 'Lastwiderstand R_L', min: 100, max: 10000, schritt: 50, wert: 1000, einheit: 'Ω' },
        { id: 'schwank', label: 'Schwankung der Eingangsspannung', typ: 'schalter', wert: true, an: '±2 V', aus: 'Aus' },
      ],
      setup(c) {
        const s = c.svg;
        // Quelle und Zuleitungen
        BT.zweipol(s, 'quelle', 75, 120, 75, 260, { halb: 24, hilfe: [BT.T('Eingangsspannung', 'Input voltage'), ''],
          hilfeText: () => BT.T(`Gerade ${BT.fmt(c.ueJetzt, 'V')}${c.p.schwank ? ` – sie schwankt um ±${SCHWANK} V` : ''}. Beide Zweige hängen an derselben Quelle.`,
            `Currently ${BT.fmt(c.ueJetzt, 'V')}${c.p.schwank ? ` – it fluctuates by ±${SCHWANK} V` : ''}. Both branches hang on the same source.`) });
        c.ueText = BT.text(s, 52, 196, '', 'beschr', 'end');
        BT.text(s, 60, 166, '+', 'beschr');
        BT.draht(s, [[75, 120], [75, 50], [110, 50]]);
        BT.draht(s, [[75, 50], [75, 20], [480, 20], [480, 50]]);
        BT.knoten(s, 75, 50);
        const vorHilfe = (zweig) => () => BT.T(`R_V = ${BT.fmt(c.p.Rv, 'Ω')}. Über ihm fällt der Rest der Eingangsspannung ab; sein Strom teilt sich auf ${zweig} und Last auf.`,
          `R_V = ${BT.fmt(c.p.Rv, 'Ω')}. The rest of the input voltage drops across it; its current is shared between ${zweig === 'TL431' ? 'TL431' : 'Zener diode'} and load.`);
        BT.zweipol(s, 'R', 110, 50, 210, 50, { halb: 26, hilfe: [BT.T('Vorwiderstand (TL431-Zweig)', 'Series resistor (TL431 branch)'), ''], hilfeText: vorHilfe('TL431') });
        BT.text(s, 160, 37, 'R_V', 'klein-beschr');
        // TL431-Zweig
        BT.draht(s, [[210, 50], [400, 50]]);
        BT.knoten(s, 250, 50); BT.knoten(s, 330, 50);
        c.tlSym = tl431Sym(s, 250, 169, 40, { titel: BT.T('TL431', 'TL431'),
          hilfeText: () => c.tl.kaputt ? BT.T(`Eingestellt wären ${BT.fmt(c.tl.uSoll, 'V')} – mehr als die zulässigen 36 V. So lässt sich der TL431 nicht betreiben.`, `The setting would be ${BT.fmt(c.tl.uSoll, 'V')} – more than the permitted 36 V. The TL431 cannot be operated like this.`)
            : c.tl.regelt ? BT.T(`Hält die Kathode auf ${BT.fmt(c.tl.u, 'V', 4)}, damit am REF-Anschluss genau 2,495 V anliegen. Er leitet dazu ${BT.fmt(c.tl.ika, 'A')} ab und verheizt ${BT.fmt(c.tl.u * c.tl.ika, 'W')}.`,
              `Holds the cathode at ${BT.fmt(c.tl.u, 'V', 4)} so that exactly 2.495 V is present at the REF pin. To do so it sinks ${BT.fmt(c.tl.ika, 'A')} and dissipates ${BT.fmt(c.tl.u * c.tl.ika, 'W')}.`)
              : BT.T('Regelt nicht: Der Vorwiderstand lässt nicht genug Strom durch, die Spannung erreicht den eingestellten Wert nicht.', 'Not regulating: the series resistor does not let enough current through, the voltage does not reach the set value.') });
        BT.draht(s, [[250, 50], [250, 129]]);
        BT.draht(s, [[250, 209], [250, 300]]);
        BT.draht(s, [c.tlSym.ref, [330, 170]]);
        BT.knoten(s, 330, 170);
        BT.text(s, 234, 174, 'TL431', 'beschr', 'end');
        BT.text(s, 240, 120, 'K', 'klein-beschr', 'end');
        BT.text(s, 240, 226, 'A', 'klein-beschr', 'end');
        BT.text(s, 302, 162, 'REF', 'klein-beschr');
        BT.zweipol(s, 'R', 330, 50, 330, 170, { halb: 24, hilfe: [BT.T('R_1 (oberer Teilerwiderstand)', 'R_1 (upper divider resistor)'), ''],
          hilfeText: () => BT.T(`R_1 = ${BT.fmt(c.p.R1, 'Ω')}. Je größer R_1 im Verhältnis zu R_2, desto höher die Spannung: 2,495 V · (1 + R_1/R_2) = ${BT.fmt(c.tl.uSoll, 'V')}.`,
            `R_1 = ${BT.fmt(c.p.R1, 'Ω')}. The larger R_1 compared with R_2, the higher the voltage: 2.495 V · (1 + R_1/R_2) = ${BT.fmt(c.tl.uSoll, 'V')}.`) });
        BT.zweipol(s, 'R', 330, 170, 330, 300, { halb: 24, hilfe: [BT.T('R_2 (unterer Teilerwiderstand)', 'R_2 (lower divider resistor)'), ''],
          hilfeText: () => BT.T(`R_2 = ${BT.fmt(c.p.R2, 'Ω')}. An ihm liegen im Regelbetrieb genau 2,495 V – das ist die Spannung am REF-Anschluss.`,
            `R_2 = ${BT.fmt(c.p.R2, 'Ω')}. In regulation exactly 2.495 V is across it – that is the voltage at the REF pin.`) });
        BT.text(s, 346, 106, 'R_1', 'klein-beschr', 'start'); c.r1Text = BT.text(s, 346, 122, '', 'klein-beschr', 'start');
        BT.text(s, 346, 232, 'R_2', 'klein-beschr', 'start'); c.r2Text = BT.text(s, 346, 248, '', 'klein-beschr', 'start');
        const lastHilfe = (zweig) => () => BT.T(`R_L = ${BT.fmt(c.p.RL, 'Ω')}; er bekommt ${BT.fmt(c[zweig].u, 'V')} und zieht ${BT.fmt(c[zweig].u / c.p.RL, 'A')}.`,
          `R_L = ${BT.fmt(c.p.RL, 'Ω')}; it receives ${BT.fmt(c[zweig].u, 'V')} and draws ${BT.fmt(c[zweig].u / c.p.RL, 'A')}.`);
        BT.zweipol(s, 'R', 400, 50, 400, 300, { halb: 26, hilfe: [BT.T('Last (TL431-Zweig)', 'Load (TL431 branch)'), ''], hilfeText: lastHilfe('tl') });
        BT.text(s, 416, 172, 'R_L', 'klein-beschr', 'start'); c.rl1Text = BT.text(s, 416, 188, '', 'klein-beschr', 'start');
        // Z-Dioden-Zweig
        BT.zweipol(s, 'R', 480, 50, 580, 50, { halb: 26, hilfe: [BT.T('Vorwiderstand (Z-Dioden-Zweig)', 'Series resistor (Zener branch)'), ''], hilfeText: vorHilfe('Z-Diode') });
        BT.text(s, 530, 37, 'R_V', 'klein-beschr');
        BT.draht(s, [[580, 50], [700, 50]]);
        BT.knoten(s, 620, 50);
        BT.zweipol(s, 'Z', 620, 300, 620, 50, { halb: 22, hilfe: [BT.T('Gewöhnliche Z-Diode', 'Ordinary Zener diode'), ''],
          hilfeText: () => BT.T(`Z-Diode ${BT.fmt(c.z[0], 'V')} aus der E24-Reihe – der Wert, der ${BT.fmt(c.tl.uSoll, 'V')} am nächsten liegt. Ihr differenzieller Widerstand (${c.z[1]} Ω bei 5 mA) lässt die Spannung mit dem Strom wandern: gerade ${BT.fmt(c.zz.iz, 'A')}.`,
            `Zener diode ${BT.fmt(c.z[0], 'V')} from the E24 series – the value closest to ${BT.fmt(c.tl.uSoll, 'V')}. Its differential resistance (${c.z[1]} Ω at 5 mA) lets the voltage wander with the current: currently ${BT.fmt(c.zz.iz, 'A')}.`) });
        BT.text(s, 604, 168, BT.T('Z-Diode', 'Zener'), 'klein-beschr', 'end'); c.zText = BT.text(s, 604, 186, '', 'klein-beschr', 'end');
        BT.zweipol(s, 'R', 700, 50, 700, 300, { halb: 26, hilfe: [BT.T('Last (Z-Dioden-Zweig)', 'Load (Zener branch)'), ''], hilfeText: lastHilfe('zz') });
        BT.text(s, 716, 172, 'R_L', 'klein-beschr', 'start'); c.rl2Text = BT.text(s, 716, 188, '', 'klein-beschr', 'start');
        // Masse
        BT.draht(s, [[75, 260], [75, 300], [700, 300]]);
        for (const x of [250, 330, 400, 620]) BT.knoten(s, x, 300);
        // Ergebnisse
        c.tlAus = BT.text(s, 250, 330, '', 'beschr');
        c.zAus = BT.text(s, 640, 330, '', 'beschr');
        c.warnung = BT.text(s, 400, 352, '', 'klein-beschr');
        // Elektronen: vom Minuspol über Masse durch TL431 bzw. Z-Diode und Vorwiderstand zum Pluspol
        c.fTl = new BT.Fluss(s, 'M75,260 L75,300 L250,300 L250,209 L250,129 L250,50 L210,50 L110,50 L75,50 L75,120', 26);
        c.fZ = new BT.Fluss(s, 'M75,260 L75,300 L620,300 L620,50 L580,50 L480,50 L480,20 L75,20 L75,50 L75,120', 34);
        // Diagramme
        c.gEin = new BT.Zeitgraph(s, { x: 70, y: 392, b: 300, h: 80, spanne: 6, ymin: 0, ymax: 45, ymaxText: '45 V', yminText: '0 V',
          titel: BT.T('Eingangsspannung', 'Input voltage'), kurven: [{ klasse: 'kurve3', name: BT.T('U_ein', 'U_in') }],
          hilfe: BT.T('Die gemeinsame Eingangsspannung beider Zweige. Mit eingeschalteter Schwankung pendelt sie um ±2 V.', 'The common input voltage of both branches. With fluctuation switched on it swings by ±2 V.') });
        c.gAus = new BT.Zeitgraph(s, { x: 450, y: 392, b: 320, h: 80, spanne: 6, ymin: -0.5, ymax: 0.5, ymaxText: '+500 mV', yminText: '−500 mV',
          titel: BT.T('Abweichung der Ausgänge', 'Deviation of the outputs'),
          kurven: [{ klasse: 'kurve1', name: 'TL431' }, { klasse: 'kurve2', name: BT.T('Z-Diode', 'Zener') }],
          hilfe: () => BT.T(`Wie weit jede Ausgangsspannung von ihrem Mittelwert abweicht. Z-Diode: ±${BT.fmt(c.abwZ, 'V')}, TL431: nur ±${BT.fmt(c.abwTl, 'V')}.`,
            `How far each output voltage deviates from its average. Zener diode: ±${BT.fmt(c.abwZ, 'V')}, TL431: only ±${BT.fmt(c.abwTl, 'V')}.`) });
        c.ueJetzt = c.p.ue;
      },
      aenderung(c) {
        const p = c.p;
        c.tl = tl(p, p.ue);
        c.z = naechsteZ(Math.min(36, c.tl.uSoll));
        c.zz = zd(p, c.z, p.ue);
        // Schwankung: Spitze-Spitze-Werte aus den beiden Extremen der Eingangsspannung
        const a = p.schwank ? SCHWANK : 0;
        c.abwTl = (tl(p, p.ue + a).u - tl(p, p.ue - a).u) / 2;
        c.abwZ = (zd(p, c.z, p.ue + a).u - zd(p, c.z, p.ue - a).u) / 2;
        const d = 0.1;
        c.steilTl = (tl(p, p.ue + d).u - tl(p, p.ue - d).u) / (2 * d);
        c.steilZ = (zd(p, c.z, p.ue + d).u - zd(p, c.z, p.ue - d).u) / (2 * d);
        BT.setText(c.r1Text, BT.fmt(p.R1, 'Ω'));
        BT.setText(c.r2Text, BT.fmt(p.R2, 'Ω'));
        BT.setText(c.rl1Text, BT.fmt(p.RL, 'Ω'));
        BT.setText(c.rl2Text, BT.fmt(p.RL, 'Ω'));
        BT.setText(c.zText, BT.fmt(c.z[0], 'V') + ' · ' + c.z[1] + ' Ω');
        const ptl = c.tl.u * c.tl.ika, pz = c.zz.u * c.zz.iz;
        const warn = c.tl.kaputt ? BT.T('Eingestellte Spannung über 36 V – zu hoch für den TL431', 'Set voltage above 36 V – too high for the TL431')
          : !c.tl.regelt ? BT.T('TL431 regelt nicht: R_V zu groß oder U_ein zu klein', 'TL431 not regulating: R_V too large or U_in too small')
            : c.tl.ika < IMIN ? BT.T('Kathodenstrom unter 1 mA – der TL431 regelt nur noch ungenau', 'Cathode current below 1 mA – the TL431 regulates only poorly')
              : c.tl.ika > IMAX ? BT.T('Kathodenstrom über 100 mA – der TL431 wird zerstört', 'Cathode current above 100 mA – the TL431 is destroyed')
                : ptl > PMAX ? BT.T('Verlustleistung zu hoch für das TO-92-Gehäuse', 'Power dissipation too high for the TO-92 package')
                  : pz > PZMAX ? BT.T('Z-Diode überlastet: mehr als 0,5 W', 'Zener diode overloaded: more than 0.5 W') : '';
        BT.setText(c.warnung, warn);
        c.warnung.style.fill = warn ? '#dc2626' : '';
        c.tlSym.dreieck.style.fill = warn ? 'rgba(239,68,68,.3)' : c.tl.regelt ? 'rgba(34,197,94,.3)' : '';
        c.anzeige(BT.T('Eingestellt: 2,495 V · (1 + R_1/R_2)', 'Set: 2.495 V · (1 + R_1/R_2)'), BT.fmt(c.tl.uSoll, 'V', 4), c.tl.kaputt);
        c.anzeige(BT.T('Ausgang TL431', 'Output, TL431'), BT.fmt(c.tl.u, 'V', 4), !c.tl.regelt);
        c.anzeige(BT.T('Kathodenstrom I_KA', 'Cathode current I_KA'), BT.fmt(c.tl.ika, 'A'), c.tl.ika < IMIN || c.tl.ika > IMAX);
        c.anzeige(BT.T('Verlustleistung TL431', 'Power dissipation, TL431'), BT.fmt(ptl, 'W'), ptl > PMAX);
        c.anzeige(BT.T('Vergleichs-Z-Diode (E24)', 'Comparison Zener (E24)'), BT.fmt(c.z[0], 'V'));
        c.anzeige(BT.T('Ausgang Z-Diode', 'Output, Zener diode'), BT.fmt(c.zz.u, 'V', 4), c.zz.iz <= 0);
        c.anzeige(BT.T('Strom durch die Z-Diode', 'Current through the Zener'), BT.fmt(c.zz.iz, 'A'), c.zz.iz <= 0);
        c.anzeige(BT.T('Verlustleistung Z-Diode', 'Power dissipation, Zener'), BT.fmt(pz, 'W'), pz > PZMAX);
        c.anzeige(BT.T('Änderung je 1 V Eingang: TL431', 'Change per 1 V of input: TL431'), BT.fmt(c.steilTl, 'V'));
        c.anzeige(BT.T('Änderung je 1 V Eingang: Z-Diode', 'Change per 1 V of input: Zener'), BT.fmt(c.steilZ, 'V'));
        c.anzeige(BT.T('Schwankung am Ausgang: TL431', 'Output fluctuation: TL431'), p.schwank ? '±' + BT.fmt(c.abwTl, 'V') : '–');
        c.anzeige(BT.T('Schwankung am Ausgang: Z-Diode', 'Output fluctuation: Zener'), p.schwank ? '±' + BT.fmt(c.abwZ, 'V') : '–');
      },
      update(c, dt) {
        const p = c.p;
        const ue = c.ueJetzt = p.ue + (p.schwank ? SCHWANK * Math.sin(2 * Math.PI * c.t / TSCHWANK) : 0);
        const t = tl(p, ue), z = zd(p, c.z, ue);
        c.gEin.add(c.t, [ue]);
        c.gAus.add(c.t, [t.u - c.tl.u, z.u - c.zz.u]);
        BT.setText(c.ueText, BT.fmt(ue, 'V'));
        BT.setText(c.tlAus, 'TL431: ' + BT.fmt(t.u, 'V', 4));
        BT.setText(c.zAus, BT.T(`Z-Diode: ${BT.fmt(z.u, 'V', 4)}`, `Zener: ${BT.fmt(z.u, 'V', 4)}`));
        c.fTl.setV(BT.vAusStrom(t.ika, 1e-3)); c.fTl.step(dt);
        c.fZ.setV(BT.vAusStrom(z.iz, 1e-3)); c.fZ.step(dt);
      },
    }],
  });
})();
