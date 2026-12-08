/* Schaltung: Wien-Brücken-Oszillator (OPV, Wien-Glied in der Mitkopplung, Gegenkopplung mit Amplitudenstabilisierung) */
(() => {
  const USAT = 10.5;              // Aussteuergrenze des OPV bei ±12 V, V
  const PERIODEN_PRO_S = 1.5;     // Zeitlupe
  const TAU_W = 12.6;             // thermische Zeitkonstante (Lampe, NTC) in Einheiten von RC (≈ 2 Perioden, stark verkürzt)
  const B_LAMPE = 0.15, B_NTC = 0.05;   // Erwärmung: relative Widerstandsänderung je V² mittlerem Spannungsquadrat
  const RG_LAMPE = 150;           // Kaltwiderstand der Lampe, Ω
  const RG = 10000;               // R_g bei den übrigen Varianten, Ω
  const RF1 = 15000;              // fester Teil von R_f bei der Dioden-Variante, Ω
  const IS = 2.5e-9, NUT = 1.9 * 0.02585;   // Diode 1N4148: Sättigungsstrom und n · U_T

  /** Fast harte Begrenzung des OPV-Ausgangs auf ±USAT. */
  const begrenze = (x) => x / Math.pow(1 + Math.pow(Math.abs(x / USAT), 8), 1 / 8);

  /** Spannung an R_f2 ∥ zwei antiparallelen Dioden, wenn der Strom i hindurchfließt (Intervallhalbierung). */
  const diodenSpannung = (i, rf2) => {
    if (rf2 <= 0) return 0;
    let lo = -1.2, hi = 1.2;
    for (let k = 0; k < 40; k++) {
      const u = (lo + hi) / 2;
      const strom = u / rf2 + IS * (Math.exp(u / NUT) - Math.exp(-u / NUT));
      if (strom > i) hi = u; else lo = u;
    }
    return (lo + hi) / 2;
  };

  /** Diagramm mit mehreren Kurven und wahlweise logarithmischer x-Achse (lokal: BT.Kennlinie zeichnet nur
   *  eine Kurve auf linearen Achsen). Kurven werden am Rahmen abgeschnitten (clipPath). */
  const diagramm = (s, o) => {
    const d = Object.assign({ kurven: [], xlog: false, xticks: [], yticks: [] }, o);
    const { x, y, b, h } = d;
    d.g = BT.el(s, 'g', { class: 'graph' });
    BT.el(d.g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    const id = 'clip-' + Math.random().toString(36).slice(2, 9);
    BT.el(BT.el(BT.el(d.g, 'defs'), 'clipPath', { id }), 'rect', { x, y, width: b, height: h });
    d.xp = (v) => x + (d.xlog ? (Math.log10(v) - Math.log10(d.xmin)) / (Math.log10(d.xmax) - Math.log10(d.xmin))
      : (v - d.xmin) / (d.xmax - d.xmin)) * b;
    d.yp = (v) => y + h - (v - d.ymin) / (d.ymax - d.ymin) * h;
    d.raster = BT.el(d.g, 'g');
    d.achsen = () => {
      while (d.raster.firstChild) d.raster.firstChild.remove();
      for (const [v, t] of d.xticks) {
        const px = d.xp(v);
        if (px < x - 0.5 || px > x + b + 0.5) continue;
        if (px > x + 0.5 && px < x + b - 0.5) BT.el(d.raster, 'line', { x1: px, x2: px, y1: y, y2: y + h, class: 'gitter' });
        if (t) BT.text(d.raster, px, y + h + 14, t, 'achse');
      }
      for (const [v, t, null0] of d.yticks) {
        const py = d.yp(v);
        if (py > y + 0.5 && py < y + h - 0.5) BT.el(d.raster, 'line', { x1: x, x2: x + b, y1: py, y2: py, class: null0 ? 'nulllinie' : 'gitter' });
        if (t) BT.text(d.raster, x - 4, py + 4, t, 'achse', 'end');
      }
    };
    d.achsen();
    if (d.titel) BT.text(d.g, x, y - 8, d.titel, 'graph-titel', 'start');
    if (d.yname) BT.text(d.g, x + b, y - 8, d.yname, 'achse', 'end');
    if (d.xname) BT.text(d.g, x + b, y + h + 30, d.xname, 'achse', 'end');
    const kg = BT.el(d.g, 'g', { 'clip-path': `url(#${id})` });
    d.extra = BT.el(kg, 'g');
    d.linien = d.kurven.map(k => BT.el(kg, 'polyline', Object.assign({ class: 'kurve ' + k.klasse, fill: 'none' }, k.strich ? { 'stroke-dasharray': k.strich } : {})));
    let lx = x;
    for (const k of d.kurven) {
      if (!k.name) continue;
      BT.el(d.g, 'line', Object.assign({ x1: lx, x2: lx + 16, y1: y + h + 26, y2: y + h + 26, class: 'kurve ' + k.klasse }, k.strich ? { 'stroke-dasharray': k.strich } : {}));
      const t = BT.text(d.g, lx + 20, y + h + 30, k.name, 'legende ' + k.klasse, 'start');
      lx += 30 + t.getComputedTextLength();
    }
    const grenze = (v) => BT.clamp(isFinite(v) ? v : d.ymin, d.ymin - (d.ymax - d.ymin), d.ymax + (d.ymax - d.ymin));
    /** Kurve i aus einer Funktion fn(x) neu zeichnen. */
    d.setze = (i, fn, n = 160) => {
      const p = [];
      for (let j = 0; j <= n; j++) {
        const xv = d.xlog ? d.xmin * Math.pow(d.xmax / d.xmin, j / n) : d.xmin + (d.xmax - d.xmin) * j / n;
        p.push(d.xp(xv).toFixed(1) + ',' + d.yp(grenze(fn(xv))).toFixed(1));
      }
      d.linien[i].setAttribute('points', p.join(' '));
    };
    if (d.hilfe) BT.hilfe(d.g, d.hilfeTitel || d.titel, d.hilfe);
    return d;
  };

  /** Betrag und Phase des Wien-Glieds bei x = f / f_0. */
  const wienK = (x) => ({ betrag: 1 / Math.sqrt(9 + Math.pow(x - 1 / x, 2)), phase: Math.atan((1 / x - x) / 3) * 180 / Math.PI });

  BT.register({
    id: 'wienbruecke', name: 'Wien-Brücken-Oszillator',
    kurz: 'Ein OPV, ein RC-Netz, das nur eine Frequenz phasenrichtig zurückgibt, und eine Regelung der Verstärkung auf genau 3 – der Klassiker für saubere Sinusschwingungen.',
    suchwoerter: ['wien', 'wien-brücke', 'wienbrücke', 'wien-robinson', 'oszillator', 'sinusgenerator', 'tongenerator', 'hp200a', 'hewlett-packard', 'glühlampe', 'amplitudenstabilisierung', 'mitkopplung', 'barkhausen'],
    symbol(svg) {
      // Mini-Schaltung (verkleinert, Schaltzeichen in Normgröße): Wien-Glied an +, R_f/R_g an −
      const g = BT.el(svg, 'g', { transform: 'translate(16,1) scale(0.58)' });
      BT.el(g, 'path', { d: 'M 90 28 L 90 92 L 138 60 Z', class: 'symbol' });
      BT.text(g, 95, 50, '−', 'klein-beschr', 'start');
      BT.text(g, 95, 84, '+', 'klein-beschr', 'start');
      BT.draht(g, [[138, 60], [215, 60]]);
      BT.knoten(g, 160, 60); BT.knoten(g, 190, 60);
      BT.draht(g, [[160, 60], [160, 12]]);
      BT.zweipol(g, 'R', 160, 12, 68, 12, { halb: 16, hilfe: false });
      BT.draht(g, [[68, 12], [68, 44], [90, 44]]);
      BT.knoten(g, 68, 44);
      BT.zweipol(g, 'R', 68, 44, 22, 44, { halb: 11, hilfe: false });
      BT.draht(g, [[22, 44], [22, 52]]); BT.masseSym(g, 22, 52);
      BT.draht(g, [[190, 60], [190, 108]]);
      BT.zweipol(g, 'R', 190, 108, 150, 108, { halb: 12, hilfe: false });
      BT.zweipol(g, 'C', 150, 108, 116, 108, { halb: 9, hilfe: false });
      BT.draht(g, [[116, 108], [40, 108]]);
      BT.knoten(g, 96, 108); BT.knoten(g, 68, 108);
      BT.draht(g, [[68, 108], [68, 76], [90, 76]]);
      BT.zweipol(g, 'R', 40, 108, 40, 146, { halb: 10, hilfe: false });
      BT.zweipol(g, 'C', 96, 108, 96, 146, { halb: 8, hilfe: false });
      BT.draht(g, [[40, 146], [96, 146]]);
      BT.knoten(g, 68, 146); BT.masseSym(g, 68, 146);
    },
    abschnitte: {
      aufbau: `
        <p>Der Wien-Brücken-Oszillator ist der klassische Generator für <b>saubere Sinusschwingungen</b> im Hörbereich. Er besteht aus einem <a href="#opv">Operationsverstärker</a> und zwei Rückführungen vom Ausgang zu den beiden Eingängen:</p>
        <ul>
          <li><b>Mitkopplung über das Wien-Glied</b> zum + Eingang: eine Reihenschaltung aus <a href="#widerstand">Widerstand</a> R und <a href="#kondensator">Kondensator</a> C, gefolgt von einer Parallelschaltung aus R und C nach Masse. Das ist ein <i>Bandpass</i>: Tiefe Frequenzen sperrt der Reihen-Kondensator, hohe schließt der Parallel-Kondensator kurz.</li>
          <li><b>Gegenkopplung über R<sub>f</sub> und R<sub>g</sub></b> zum − Eingang: Dieser Spannungsteiler macht aus dem OPV einen nichtinvertierenden Verstärker mit v = 1 + R<sub>f</sub>/R<sub>g</sub>.</li>
          <li>Ein <b>nichtlineares Bauteil</b> in der Gegenkopplung, das die Verstärkung bei großer Amplitude etwas senkt: eine kleine <a href="#gluehlampe">Glühlampe</a> statt R<sub>g</sub>, ein <a href="#ntc">NTC</a> statt R<sub>f</sub> oder zwei antiparallele <a href="#diode">Dioden</a> parallel zu einem Teil von R<sub>f</sub>.</li>
        </ul>
        <p>Den Namen hat die Schaltung von <b>Max Wien</b>, der 1891 eine Messbrücke mit genau diesem RC-Netz in einem Brückenzweig beschrieb. Wien-Glied und Gegenkopplungsteiler bilden zusammen tatsächlich eine Brücke; der OPV sitzt in ihrer Diagonale.</p>
        <p><b>Geschichte:</b> 1939 baute <b>William Hewlett</b> aus seiner Abschlussarbeit an der Stanford-Universität den Tongenerator <b>HP200A</b> – das erste Produkt der Firma Hewlett-Packard, gegründet in einer Garage in Palo Alto. Sein Kniff war eine gewöhnliche <b>Glühlampe</b> als temperaturabhängiger Widerstand in der Gegenkopplung. Sie hielt die Amplitude konstant und machte das Gerät klirrarm, einfach und billig. Walt Disney kaufte acht Geräte des Nachfolgemodells HP200B für die Tonarbeiten am Film „Fantasia“.</p>`,
      funktion: `
        <p><b>Das Wien-Glied wählt die Frequenz.</b> Bei tiefen Frequenzen eilt seine Ausgangsspannung der Eingangsspannung voraus (der Reihen-C wirkt), bei hohen Frequenzen hinkt sie hinterher (der Parallel-C wirkt). Genau bei <b>f<sub>0</sub> = 1/(2πRC)</b> ist die Phasenverschiebung <b>null</b> und das Glied lässt am meisten durch – genau <b>ein Drittel</b> der Ausgangsspannung.</p>
        <p><b>Der Verstärker gleicht das Drittel aus.</b> Da der nichtinvertierende Verstärker die Phase nicht dreht, ist die Schleife bei f<sub>0</sub> gleichphasig. Mit v = 3 wird aus dem Drittel wieder das Ganze – die Schleifenverstärkung ist genau 1 (Barkhausen-Kriterium). Dazu muss R<sub>f</sub> = 2 · R<sub>g</sub> sein.</p>
        <ul>
          <li><b>v &lt; 3:</b> Jede Schwingung klingt ab, die Schaltung bleibt still.</li>
          <li><b>v &gt; 3:</b> Die Schwingung wächst – ohne Gegenmaßnahme so lange, bis der OPV an die Versorgungsspannung stößt. Dann werden die Spitzen abgeschnitten, aus dem Sinus wird fast ein Rechteck.</li>
        </ul>
        <p class="merke">Ein Oszillator braucht zum <b>Anschwingen</b> etwas mehr als v = 3, im <b>Dauerbetrieb</b> aber genau 3. Diesen Widerspruch löst die <b>Amplitudenstabilisierung</b>: Ein Bauteil, das bei großer Amplitude die Verstärkung senkt, regelt v von selbst auf 3 ein – bei einer Amplitude, die noch weit unter der Begrenzung liegt.</p>
        <p>Die drei üblichen Lösungen:</p>
        <ul>
          <li><b><a href="#gluehlampe">Glühlampe</a> als R<sub>g</sub>:</b> Ihr Wolframfaden ist ein Kaltleiter. Je größer die Amplitude, desto wärmer der Faden, desto größer R<sub>g</sub> und desto kleiner v. Weil der Faden träge ist (Zehntelsekunden), ändert sich sein Widerstand <i>innerhalb</i> einer Periode kaum – die Kurvenform bleibt sauber. Klirrfaktor deutlich unter 0,1 %.</li>
          <li><b><a href="#ntc">NTC</a> als R<sub>f</sub>:</b> Ein kleiner Heißleiter wird durch die Signalleistung warm, sein Widerstand sinkt – v sinkt ebenfalls. Wirkt wie die Lampe, nur mit umgekehrtem Temperaturkoeffizienten an der anderen Stelle.</li>
          <li><b>Zwei antiparallele <a href="#diode">Dioden</a> parallel zu einem Teil von R<sub>f</sub>:</b> Ab etwa 0,5 V leiten sie und überbrücken diesen Teil. Einfach und schnell, aber die Dioden wirken <i>innerhalb</i> jeder Periode – der Sinus wird an den Spitzen leicht abgeflacht (Klirrfaktor typisch um 1 %).</li>
        </ul>
        <p>Wer es noch besser will, misst die Amplitude mit einem Gleichrichter und regelt die Verstärkung mit einem <a href="#jfet">JFET</a> als spannungsgesteuertem Widerstand.</p>`,
      formeln: `
        <span class="formel">Schwingfrequenz (gleiche R und C): &nbsp; f<sub>0</sub> = 1 / (2π · R · C)</span>
        <span class="formel">Wien-Glied: &nbsp; k = U<sub>+</sub> / U<sub>aus</sub> = 1 / (3 + j(f/f<sub>0</sub> − f<sub>0</sub>/f)) &nbsp; ⇒ &nbsp; bei f<sub>0</sub>: k = 1/3, Phase 0°</span>
        <span class="formel">Verstärkung des nichtinvertierenden Verstärkers: &nbsp; v = 1 + R<sub>f</sub> / R<sub>g</sub></span>
        <span class="formel">Schwingbedingung: &nbsp; k · v = 1 &nbsp; ⇒ &nbsp; v = 3, &nbsp; R<sub>f</sub> = 2 · R<sub>g</sub> &nbsp; (zum Anschwingen etwas mehr)</span>
        <span class="formel">Anwachsen bzw. Abklingen je Periode (ohne Begrenzung): &nbsp; Faktor e<sup>π(v − 3)</sup></span>
        <table>
          <tr><th>Variante</th><th>R und C</th><th>Gegenkopplung</th><th>f<sub>0</sub></th></tr>
          <tr><td>Prüfton 1 kHz, Dioden</td><td>16 kΩ, 10 nF</td><td>R<sub>g</sub> = 10 kΩ, R<sub>f</sub> = 15 kΩ + 10 kΩ ∥ 2 × 1N4148 (v kalt 3,5)</td><td>995 Hz</td></tr>
          <tr><td>Startwerte der Animation</td><td>15,9 kΩ, 10 nF</td><td>R<sub>g</sub> = 10 kΩ, R<sub>f</sub> = 23 kΩ (v = 3,3)</td><td>1,00 kHz</td></tr>
          <tr><td>Glühlampe</td><td>1,6 kΩ, 100 nF</td><td>R<sub>g</sub> = Lampe (kalt ≈ 150 Ω), R<sub>f</sub> ≈ 2,2 · R<sub>g, kalt</sub></td><td>995 Hz</td></tr>
          <tr><td>Durchstimmbar 20 Hz … 20 kHz</td><td>Tandem-Potentiometer + Bereichsschalter 100 nF / 10 nF / 1 nF</td><td>Lampe, NTC oder JFET-Regelung</td><td>3 Bereiche je ×10</td></tr>
        </table>
        <p>Als OPV eignen sich für den Hörbereich rauscharme Typen wie <b>NE5532</b> oder <b>TL071</b>; bei Lampen-Stabilisierung muss der OPV einige 10 mA in den niederohmigen Gegenkopplungszweig liefern können. Die Kondensatoren sollten Folien- oder C0G-Typen sein, damit f<sub>0</sub> stabil bleibt.</p>
        <p class="klein">Richtwerte. In der Animation: OPV mit ±12 V (Aussteuerung bis ±10,5 V), Kondensatorbereich wird automatisch gewählt, Schwingung in Zeitlupe (1,5 Perioden je Sekunde). Die Erwärmung von Lampe und NTC ist auf etwa zwei Perioden verkürzt – in Wirklichkeit dauert sie viele hundert Perioden.</p>`,
      anwendungen: `
        <ul>
          <li><b>Tongeneratoren</b> (Audio-Oszillatoren) für Messung und Reparatur von Verstärkern – vom HP200A bis zu heutigen Bausätzen</li>
          <li><b>Klirrarme Prüfsignale</b> zum Messen des Klirrfaktors von Audiogeräten: gute Wien-Oszillatoren erreichen 0,001 % und weniger</li>
          <li><b>Referenzschwingungen</b> für Wechselstrom-Messbrücken und Sensorauswertungen (z.&nbsp;B. für induktive Wegaufnehmer)</li>
          <li><b>Lehre:</b> der anschaulichste Oszillator – Mitkopplung, Gegenkopplung und Amplitudenregelung in einer Schaltung</li>
        </ul>
        <p>Für feste, sehr genaue Frequenzen nimmt man <a href="#quarz">Quarzoszillatoren</a>, für Rechteck- und Dreieckssignale <a href="#ne555">NE555</a> oder <a href="#funktionsgenerator">Funktionsgeneratoren</a>, die heute meist digital (DDS) arbeiten.</p>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit dem <a href="#opv">Operationsverstärker</a>:</b> Er muss bei f<sub>0</sub> noch weit mehr als die Verstärkung 3 haben und schnell genug sein (Anstiegsrate), sonst verschiebt sich die Frequenz und der Sinus verzerrt.</li>
          <li><b>Mit <a href="#widerstand">Widerständen</a> und <a href="#kondensator">Kondensatoren</a>:</b> Beide R und beide C bestimmen f<sub>0</sub>. Zum Durchstimmen verstellt man beide R gleichzeitig mit einem <a href="#potentiometer">Tandem-Potentiometer</a> – oder beide C mit einem Doppel-<a href="#drehkondensator">Drehkondensator</a>, wie im HP200A.</li>
          <li><b>Mit der <a href="#gluehlampe">Glühlampe</a>:</b> Ihr Kaltleiterverhalten ist die Amplitudenregelung. Die thermische Trägheit macht die Kurve sauber, lässt die Amplitude nach einem Frequenzwechsel aber kurz „pumpen“.</li>
          <li><b>Mit dem <a href="#ntc">NTC</a>:</b> spiegelbildlich zur Lampe, an die Stelle von R<sub>f</sub>. Auch hier ist die Trägheit erwünscht.</li>
          <li><b>Mit <a href="#diode">Dioden</a>:</b> Die einfachste Begrenzung; ihr Knick um 0,5 V legt die Amplitude fest und verformt die Spitzen etwas.</li>
          <li><b>Mit der Last:</b> Eine Last am Ausgang belastet auch das Wien-Glied nicht, solange der OPV-Ausgang niederohmig bleibt. Für niederohmige Lasten folgt ein Pufferverstärker.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Wien-Brücke: Verstärkung genau 3 – und wer dafür sorgt',
      beschreibung: 'Das Wien-Glied gibt bei f_0 genau ein Drittel der Ausgangsspannung phasenrichtig an den + Eingang. Stell die Verstärkung v = 1 + R_f/R_g ein: Unter 3 klingt die Schwingung ab, über 3 wächst sie. Ohne Stabilisierung stößt sie dann an die Versorgung und verzerrt. Wähle Glühlampe, NTC oder Dioden – sie regeln die wirksame Verstärkung von selbst auf 3. Zeitlupe: 1,5 Perioden je Sekunde.',
      viewBox: '0 0 800 600',
      regler: [
        { id: 'v', label: 'Verstärkung v = 1 + R_f/R_g (kalt)', min: 2, max: 5, schritt: 0.05, wert: 3.3, format: (v) => BT.fmt(v, '').trim() },
        { id: 'lf', label: 'Frequenz f_0', min: Math.log10(20), max: Math.log10(20000), schritt: 0.01, wert: 3, format: (v) => BT.fmt(Math.pow(10, v), 'Hz') },
        { id: 'stab', label: 'Stabilisierung', typ: 'auswahl', wert: 'lampe', optionen: [
          ['keine', 'keine'], ['lampe', 'Glühlampe'], ['ntc', 'NTC'], ['dioden', 'Dioden']] },
        { id: 'stoss', label: 'Schwingung', typ: 'knopf', text: 'Anstoßen' },
      ],
      setup(c) {
        const s = c.svg;
        c.a = 0; c.pp = 0.5; c.h = 0; c.vo = 0; c.ud = 0; c.gezeichnet = false;
        c.spitzen = []; c.ampVerlauf = [];
        // ---- OPV ----
        c.opv = BT.opvSym(s, 400, 200, 120, 70, { titel: BT.T('Operationsverstärker (nichtinvertierend)', 'Operational amplifier (non-inverting)'),
          hilfeText: () => BT.T(`Verstärkt die Spannung am + Eingang um v = 1 + R_f/R_g, ohne die Phase zu drehen. Ausgang gerade ${BT.fmt(c.vo, 'V')}${c.begrenzt ? ' – am Anschlag!' : ''}.`,
            `Amplifies the voltage at the + input by v = 1 + R_f/R_g without shifting the phase. Output currently ${BT.fmt(c.vo, 'V')}${c.begrenzt ? ' – at the rail!' : ''}.`) });
        BT.draht(s, [c.opv.vplus, [340, 130]]);
        BT.text(s, 340, 124, '+12 V', 'klein-beschr');
        BT.draht(s, [c.opv.vminus, [340, 268]]);
        BT.text(s, 340, 284, '−12 V', 'klein-beschr');
        BT.hilfe(BT.treffer(s, 318, 110, 44, 20), BT.T('Versorgung', 'Supply'),
          BT.T('±12 V. Der Ausgang kommt bis etwa ±10,5 V – mehr geht nicht.', '±12 V. The output reaches about ±10.5 V – no further.'));
        // ---- Ausgang ----
        BT.draht(s, [c.opv.aus, [570, 200]]);
        BT.anschluss(BT.el(s, 'circle', { cx: 574, cy: 200, r: 4, class: 'symbol' }), 570, 200);   // Ausgangsklemme
        BT.text(s, 574, 183, BT.T('U_aus', 'U_out'), 'beschr');
        BT.knoten(s, 500, 200); BT.knoten(s, 530, 200);
        BT.draht(s, [[500, 200], [500, 90]]);
        // ---- Gegenkopplung: Knoten am − Eingang, R_g nach Masse ----
        BT.knoten(s, 240, 165);
        BT.draht(s, [[240, 165], c.opv.minus]);
        BT.draht(s, [[240, 165], [240, 90]]);
        BT.draht(s, [[240, 165], [170, 165]]);
        BT.masseSym(s, 170, 255);
        c.var = BT.el(s, 'g');          // R_f und R_g – je nach Stabilisierung neu gezeichnet
        // ---- Mitkopplung: Wien-Glied ----
        BT.draht(s, [[530, 200], [530, 320]]);
        BT.zweipol(s, 'R', 530, 320, 440, 320, { halb: 22, hilfe: [BT.T('Reihen-R des Wien-Glieds', 'Series R of the Wien network'), ''],
          hilfeText: () => BT.T(`R = ${BT.fmt(c.R, 'Ω')}. Bildet mit dem Reihen-C den oberen Teil des Wien-Glieds.`, `R = ${BT.fmt(c.R, 'Ω')}. Forms the upper part of the Wien network together with the series C.`) });
        BT.zweipol(s, 'C', 440, 320, 350, 320, { hilfe: [BT.T('Reihen-C des Wien-Glieds', 'Series C of the Wien network'), ''],
          hilfeText: () => BT.T(`C = ${BT.fmt(c.C, 'F')}. Sperrt tiefe Frequenzen: Unter f_0 eilt die Spannung am + Eingang deshalb voraus.`, `C = ${BT.fmt(c.C, 'F')}. Blocks low frequencies, so below f_0 the voltage at the + input leads.`) });
        BT.text(s, 485, 302, 'R', 'klein-beschr');
        BT.text(s, 395, 298, 'C', 'klein-beschr');
        BT.draht(s, [[350, 320], [240, 320]]);
        BT.knoten(s, 240, 320);
        BT.draht(s, [[240, 320], [240, 235], c.opv.plus]);
        BT.text(s, 228, 280, BT.T('U₊', 'U₊'), 'beschr', 'end');
        BT.hilfe(BT.treffer(s, 196, 264, 40, 22), BT.T('Spannung am + Eingang', 'Voltage at the + input'),
          () => BT.T(`U₊ = ${BT.fmt(c.pp, 'V')}. Bei f_0 genau ein Drittel von U_aus und gleichphasig.`, `U₊ = ${BT.fmt(c.pp, 'V')}. At f_0 exactly one third of U_out and in phase.`));
        BT.draht(s, [[240, 320], [240, 350]]);
        BT.draht(s, [[200, 350], [280, 350]]);
        BT.knoten(s, 240, 350);
        BT.zweipol(s, 'R', 200, 350, 200, 430, { halb: 20, hilfe: [BT.T('Parallel-R des Wien-Glieds', 'Parallel R of the Wien network'), ''],
          hilfeText: () => BT.T(`R = ${BT.fmt(c.R, 'Ω')} nach Masse, parallel zum zweiten C.`, `R = ${BT.fmt(c.R, 'Ω')} to ground, in parallel with the second C.`) });
        BT.zweipol(s, 'C', 280, 350, 280, 430, { hilfe: [BT.T('Parallel-C des Wien-Glieds', 'Parallel C of the Wien network'), ''],
          hilfeText: () => BT.T(`C = ${BT.fmt(c.C, 'F')}. Schließt hohe Frequenzen kurz: Über f_0 hinkt die Spannung am + Eingang deshalb hinterher.`, `C = ${BT.fmt(c.C, 'F')}. Shorts high frequencies, so above f_0 the voltage at the + input lags.`) });
        BT.text(s, 186, 395, 'R', 'klein-beschr', 'end');
        BT.text(s, 298, 395, 'C', 'klein-beschr', 'start');
        BT.draht(s, [[200, 430], [280, 430]]);
        BT.knoten(s, 240, 430);
        BT.masseSym(s, 240, 430);
        c.werteText = BT.text(s, 400, 356, '', 'klein-beschr');
        // ---- Anzeige der wirksamen Verstärkung ----
        const gx = 380, gb = 180, gy = 404;
        c.gx = (v) => gx + BT.clamp((v - 1) / 4, 0, 1) * gb;
        const gg = BT.el(s, 'g');
        BT.text(gg, gx, gy - 8, BT.T('wirksame Verstärkung v', 'effective gain v'), 'klein-beschr', 'start');
        BT.el(gg, 'rect', { x: gx, y: gy, width: gb, height: 14, rx: 3, class: 'graph-flaeche' });
        c.balken = BT.el(gg, 'rect', { x: gx, y: gy + 2, width: 0, height: 10, rx: 2 });
        BT.el(gg, 'line', { x1: c.gx(3), x2: c.gx(3), y1: gy - 3, y2: gy + 17, class: 'nulllinie', style: 'stroke-width:2' });
        for (const v of [1, 3, 5]) BT.text(gg, c.gx(v), gy + 30, String(v), 'achse');
        BT.hilfe(BT.treffer(gg, gx - 4, gy - 22, gb + 8, 58), BT.T('Wirksame Verstärkung', 'Effective gain'),
          () => BT.T(`Gerade v ≈ ${BT.fmt(c.vw, '').trim()}. Die Strichmarke bei 3 ist die Schwingbedingung: Dort gleicht der Verstärker das Drittel des Wien-Glieds genau aus.`,
            `Currently v ≈ ${BT.fmt(c.vw, '').trim()}. The mark at 3 is the oscillation condition: there the amplifier exactly makes up for the third of the Wien network.`));
        c.hinweis = BT.text(s, 380, 474, '', 'beschr');
        // ---- Oszilloskop ----
        c.graph = new BT.Zeitgraph(s, { x: 60, y: 508, b: 700, h: 80, spanne: 3, ymin: -12, ymax: 12, ymaxText: '+12 V', yminText: '−12 V',
          titel: BT.T('Oszilloskop (Zeitlupe)', 'Oscilloscope (slow motion)'),
          kurven: [{ klasse: 'kurve1', name: BT.T('U_aus', 'U_out') }, { klasse: 'kurve2', name: 'U₊' }] });
        // ---- Frequenzgang des Wien-Glieds ----
        const xt = [[0.1, '0,1'], [0.2, ''], [0.5, ''], [1, '1'], [2, ''], [5, ''], [10, '10']].map(([v, t]) => [v, BT.T(t, t.replace(',', '.'))]);
        c.bode1 = diagramm(s, { x: 630, y: 64, b: 150, h: 86, xlog: true, xmin: 0.1, xmax: 10, ymin: 0, ymax: 0.4,
          xticks: xt, yticks: [[1 / 3, '1/3'], [0, '0']], titel: BT.T('Wien-Glied', 'Wien network'), yname: '|k|',
          kurven: [{ klasse: 'kurve2' }], hilfeTitel: BT.T('Frequenzgang des Wien-Glieds: Betrag', 'Frequency response of the Wien network: magnitude'),
          hilfe: BT.T('Wie viel der Ausgangsspannung am + Eingang ankommt. Das Maximum liegt bei f = f_0 und beträgt genau 1/3.', 'How much of the output voltage arrives at the + input. The maximum is at f = f_0 and is exactly 1/3.') });
        c.bode1.setze(0, (x) => wienK(x).betrag);
        c.bode2 = diagramm(s, { x: 630, y: 214, b: 150, h: 86, xlog: true, xmin: 0.1, xmax: 10, ymin: -90, ymax: 90,
          xticks: xt, yticks: [[90, '+90°'], [0, '0°', true], [-90, '−90°']], yname: BT.T('Phase φ in °', 'phase φ in °'), xname: 'f / f_0',
          kurven: [{ klasse: 'kurve2' }], hilfeTitel: BT.T('Frequenzgang des Wien-Glieds: Phase', 'Frequency response of the Wien network: phase'),
          hilfe: BT.T('Unter f_0 eilt U₊ voraus (positiv), darüber hinkt es nach (negativ). Nur bei f_0 ist die Phase null – nur dort kann die Schaltung schwingen.', 'Below f_0, U₊ leads (positive), above it lags (negative). Only at f_0 is the phase zero – only there can the circuit oscillate.') });
        c.bode2.setze(0, (x) => wienK(x).phase);
        for (const d of [c.bode1, c.bode2]) {
          BT.el(d.extra, 'line', { x1: d.xp(1), x2: d.xp(1), y1: d.y, y2: d.y + d.h, class: 'nulllinie', style: 'stroke-width:1.5' });
          BT.el(d.extra, 'circle', { cx: d.xp(1), cy: d.yp(d === c.bode1 ? 1 / 3 : 0), r: 4, class: 'arbeitspunkt' });
        }
      },
      aenderung(c, id) {
        const f = Math.pow(10, c.p.lf);
        c.f0 = f;
        c.C = f < 200 ? 100e-9 : f < 2000 ? 10e-9 : 1e-9;
        c.R = 1 / (2 * Math.PI * f * c.C);
        BT.setText(c.werteText, `R = ${BT.fmt(c.R, 'Ω')} · C = ${BT.fmt(c.C, 'F')}`);
        const art = c.p.stab;
        // Widerstände der Gegenkopplung im kalten Zustand
        c.rg0 = art === 'lampe' ? RG_LAMPE : RG;
        c.rf0 = (c.p.v - 1) * c.rg0;
        c.rf1 = art === 'dioden' ? Math.min(RF1, c.rf0) : c.rf0;
        c.rf2 = art === 'dioden' ? Math.max(0, c.rf0 - RF1) : 0;
        if (id === 'stoss') { c.a = 0; c.pp = 0.5; c.spitzen = []; c.ampVerlauf = []; }
        if (id === 'stab' || !c.gezeichnet) { c.h = 0; zeichneGegenkopplung(c); }
      },
      update(c, dt) {
        const dtau = dt * PERIODEN_PRO_S * 2 * Math.PI;
        const n = Math.max(1, Math.ceil(dtau / 0.05)), hs = dtau / n;
        let z = [c.a, c.pp, c.h];
        for (let i = 0; i < n; i++) {
          const k1 = abl(c, z), k2 = abl(c, z.map((x, j) => x + hs / 2 * k1[j]));
          const k3 = abl(c, z.map((x, j) => x + hs / 2 * k2[j])), k4 = abl(c, z.map((x, j) => x + hs * k3[j]));
          z = z.map((x, j) => x + hs / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
        }
        z[1] += (Math.random() - 0.5) * 2e-3;      // Rauschen
        [c.a, c.pp, c.h] = z;
        const r = ausgang(c, c.pp, c.h);
        c.vo = r.vo; c.ud = r.ud;
        c.graph.add(c.t, [c.vo, c.pp]);
        c.spitzen.push([c.t, Math.abs(c.vo), c.vo, c.pp]);
        while (c.spitzen.length && c.spitzen[0][0] < c.t - 1 / PERIODEN_PRO_S) c.spitzen.shift();
        c.amp = Math.max(...c.spitzen.map(q => q[1]));
        c.begrenzt = c.amp > USAT * 0.96;
        // wirksame Verstärkung: Ausgleichsgerade U_aus = v · U₊ über die letzte Periode (Grundschwingung);
        // bei sehr kleiner Amplitude die Kleinsignalverstärkung
        let sxy = 0, sxx = 0;
        for (const q of c.spitzen) { sxy += q[2] * q[3]; sxx += q[3] * q[3]; }
        c.vw = c.amp > 0.05 && sxx > 1e-9 ? sxy / sxx : r.vklein;
        // Trend der Amplitude gegenüber einer Periode zuvor
        c.ampVerlauf.push([c.t, c.amp]);
        while (c.ampVerlauf.length > 1 && c.ampVerlauf[1][0] < c.t - 1 / PERIODEN_PRO_S) c.ampVerlauf.shift();
        const trend = (c.amp - c.ampVerlauf[0][1]) / Math.max(c.amp, 1e-6);
        const art = c.p.stab;
        c.rgJetzt = art === 'lampe' ? c.rg0 * (1 + B_LAMPE * c.h) : c.rg0;
        c.rfJetzt = art === 'ntc' ? c.rf0 / (1 + B_NTC * c.h) : c.rf0;
        // Balken
        c.balken.setAttribute('width', Math.max(0, c.gx(c.vw) - c.gx(1)).toFixed(1));
        c.balken.style.fill = Math.abs(c.vw - 3) < 0.06 ? '#22c55e' : c.vw > 3 ? '#ef4444' : '#3b82f6';
        if (c.lampenKreis) BT.leuchte(c.lampenKreis, [250, 204, 21], BT.clamp((c.rgJetzt / c.rg0 - 1) * 3, 0, 1));
        if (c.dSym) for (const [p, an] of [[c.dSym[0], c.ud < -0.45], [c.dSym[1], c.ud > 0.45]]) p.style.fill = an ? '#f59e0b' : '';
        c.opv.dreieck.style.fill = c.begrenzt ? '#fca5a5' : '';
        const zustand = c.amp < 0.05 ? (c.p.v < 3 ? 'aus' : 'auf') : c.begrenzt ? 'grenze'
          : trend > 0.02 ? 'auf' : trend < -0.02 || c.p.v < 3 ? 'ab' : 'stabil';
        BT.setText(c.hinweis, {
          aus: BT.T('v < 3: Die Schaltung schwingt nicht', 'v < 3: the circuit does not oscillate'),
          ab: BT.T('v < 3: Die Schwingung klingt ab', 'v < 3: the oscillation dies away'),
          auf: BT.T('v > 3: Die Schwingung wächst', 'v > 3: the oscillation grows'),
          stabil: BT.T('Stabil: wirksame Verstärkung genau 3 – sauberer Sinus', 'Stable: effective gain exactly 3 – clean sine wave'),
          grenze: BT.T('Begrenzt: OPV am Anschlag, die Spitzen werden abgeschnitten', 'Clipped: the op-amp hits the rail, the peaks are cut off'),
        }[zustand]);
        c.anzeige(BT.T('Frequenz f_0', 'Frequency f_0'), BT.fmt(c.f0, 'Hz'));
        c.anzeige(BT.T('Wien-Glied', 'Wien network'), `R = ${BT.fmt(c.R, 'Ω')}, C = ${BT.fmt(c.C, 'F')}`);
        c.anzeige(BT.T('Verstärkung kalt', 'Gain when cold'), BT.fmt(c.p.v, '').trim(), c.p.v < 3);
        c.anzeige(BT.T('wirksame Verstärkung', 'Effective gain'), BT.fmt(c.vw, '').trim());
        c.anzeige(BT.T('Amplitude U_aus', 'Amplitude U_out'), BT.fmt(c.amp, 'V'), c.begrenzt);
        c.anzeige(BT.T('Zustand', 'State'), {
          aus: BT.T('schwingt nicht', 'not oscillating'), ab: BT.T('klingt ab', 'dying away'), auf: BT.T('wächst an', 'growing'),
          stabil: BT.T('stabil', 'stable'), grenze: BT.T('begrenzt (verzerrt)', 'clipped (distorted)'),
        }[zustand], zustand === 'grenze' || zustand === 'aus');
        c.anzeige(BT.T('Gegenkopplung jetzt', 'Feedback now'),
          art === 'dioden' ? BT.T(`R_f1 = ${BT.fmt(c.rf1, 'Ω')}, R_f2 = ${BT.fmt(c.rf2, 'Ω')}, Dioden ${Math.abs(c.ud) > 0.45 ? 'leiten' : 'sperren'}`,
            `R_f1 = ${BT.fmt(c.rf1, 'Ω')}, R_f2 = ${BT.fmt(c.rf2, 'Ω')}, diodes ${Math.abs(c.ud) > 0.45 ? 'conducting' : 'off'}`)
            : `R_f = ${BT.fmt(c.rfJetzt, 'Ω')}, R_g = ${BT.fmt(c.rgJetzt, 'Ω')}`);
      },
    }],
  });

  /** Ausgangsspannung aus der Spannung p am + Eingang und dem Wärmezustand h (mittleres Spannungsquadrat in V²). */
  function ausgang(c, p, h) {
    const art = c.p.stab;
    if (art === 'dioden') {
      const i = p / RG;                                  // Strom durch R_g (U_− = U₊)
      const ud = diodenSpannung(i, c.rf2);
      return { vo: begrenze(p + i * c.rf1 + ud), ud, uw: 0, vklein: c.p.v };
    }
    let rf = c.rf0, rg = c.rg0;
    if (art === 'lampe') rg = c.rg0 * (1 + B_LAMPE * h);
    if (art === 'ntc') rf = c.rf0 / (1 + B_NTC * h);
    const v = 1 + rf / rg;
    const vo = begrenze(v * p);
    // Spannung am temperaturabhängigen Bauteil (heizt es auf)
    const uw = art === 'lampe' ? vo * rg / (rf + rg) : art === 'ntc' ? vo * rf / (rf + rg) : 0;
    return { vo, ud: 0, uw, vklein: v };
  }

  /** Ableitungen: Spannung am Reihen-C (a), am Parallel-C = U₊ (p) und Wärmezustand (h); Zeit in RC. */
  function abl(c, [a, p, h]) {
    const r = ausgang(c, p, h);
    const i = r.vo - a - p;                              // Strom durch den Reihenzweig (normiert: R = 1)
    const dh = (c.p.stab === 'lampe' || c.p.stab === 'ntc') ? (r.uw * r.uw - h) / TAU_W : 0;
    return [i, i - p, dh];
  }

  /** R_f und R_g passend zur gewählten Stabilisierung zeichnen. */
  function zeichneGegenkopplung(c) {
    c.gezeichnet = true;
    c.var.remove();
    c.var = BT.el(c.svg, 'g');
    const g = c.var, art = c.p.stab;
    c.lampenKreis = null; c.dSym = null;
    // R_g bzw. Lampe senkrecht von (170,165) nach Masse
    if (art === 'lampe') {
      const l = BT.zweipol(g, 'lampe', 170, 165, 170, 255, { halb: 22, hilfe: [BT.T('Glühlampe als R_g', 'Incandescent lamp as R_g'), ''],
        hilfeText: () => BT.T(`Kaltleiter: kalt ${BT.fmt(c.rg0, 'Ω')}, gerade ${BT.fmt(c.rgJetzt, 'Ω')}. Wird die Amplitude größer, heizt sich der Faden auf, R_g steigt und die Verstärkung sinkt – bis v = 3.`,
          `PTC resistor: ${BT.fmt(c.rg0, 'Ω')} when cold, currently ${BT.fmt(c.rgJetzt, 'Ω')}. If the amplitude grows, the filament heats up, R_g rises and the gain falls – until v = 3.`) });
      c.lampenKreis = l.sym.querySelector('circle');
      BT.text(g, 146, 214, BT.T('Lampe', 'lamp'), 'klein-beschr', 'end');
    } else {
      BT.zweipol(g, 'R', 170, 165, 170, 255, { halb: 22, hilfe: [BT.T('Widerstand R_g', 'Resistor R_g'), ''],
        hilfeText: () => BT.T(`R_g = ${BT.fmt(c.rg0, 'Ω')} vom − Eingang nach Masse. Mit R_f bildet er den Spannungsteiler der Gegenkopplung.`,
          `R_g = ${BT.fmt(c.rg0, 'Ω')} from the − input to ground. Together with R_f it forms the feedback voltage divider.`) });
      BT.text(g, 156, 214, 'R_g', 'klein-beschr', 'end');
    }
    // R_f oben zwischen (240,90) und (500,90)
    const rfHilfe = () => BT.T(`R_f = ${BT.fmt(c.rfJetzt ?? c.rf0, 'Ω')}. Verstärkung v = 1 + R_f/R_g = ${BT.fmt(1 + (c.rfJetzt ?? c.rf0) / (c.rgJetzt ?? c.rg0), '').trim()}.`,
      `R_f = ${BT.fmt(c.rfJetzt ?? c.rf0, 'Ω')}. Gain v = 1 + R_f/R_g = ${BT.fmt(1 + (c.rfJetzt ?? c.rf0) / (c.rgJetzt ?? c.rg0), '').trim()}.`);
    if (art === 'dioden') {
      BT.zweipol(g, 'R', 240, 90, 350, 90, { halb: 20, hilfe: [BT.T('Widerstand R_f1', 'Resistor R_f1'), ''],
        hilfeText: () => BT.T(`R_f1 = ${BT.fmt(c.rf1, 'Ω')} – immer wirksam. Leiten die Dioden voll, bleibt nur er: v = 1 + R_f1/R_g = ${BT.fmt(1 + c.rf1 / RG, '').trim()} (unter 3).`,
          `R_f1 = ${BT.fmt(c.rf1, 'Ω')} – always active. When the diodes conduct fully, only it remains: v = 1 + R_f1/R_g = ${BT.fmt(1 + c.rf1 / RG, '').trim()} (below 3).`) });
      BT.text(g, 295, 72, 'R_f1', 'klein-beschr');
      BT.zweipol(g, 'R', 350, 90, 450, 90, { halb: 20, hilfe: [BT.T('Widerstand R_f2', 'Resistor R_f2'), ''],
        hilfeText: () => BT.T(`R_f2 = ${BT.fmt(c.rf2, 'Ω')}. Solange die Dioden sperren, zählt er voll mit (v = ${BT.fmt(c.p.v, '').trim()}); bei großer Amplitude schließen ihn die Dioden kurz.`,
          `R_f2 = ${BT.fmt(c.rf2, 'Ω')}. While the diodes are off it counts in full (v = ${BT.fmt(c.p.v, '').trim()}); at large amplitude the diodes short it.`) });
      BT.text(g, 400, 114, 'R_f2', 'klein-beschr');
      BT.draht(g, [[450, 90], [500, 90]]);
      BT.draht(g, [[350, 90], [350, 30]]);
      BT.draht(g, [[450, 90], [450, 30]]);
      for (const p of [[350, 90], [450, 90], [350, 60], [450, 60]]) BT.knoten(g, ...p);
      const dHilfe = () => BT.T(`Zwei antiparallele Dioden (1N4148). Ab etwa 0,5 V leiten sie und überbrücken R_f2 – die Verstärkung sinkt. Gerade: ${BT.fmt(c.ud, 'V')} an R_f2.`,
        `Two anti-parallel diodes (1N4148). Above about 0.5 V they conduct and bypass R_f2 – the gain falls. Currently: ${BT.fmt(c.ud, 'V')} across R_f2.`);
      const d1 = BT.zweipol(g, 'D', 350, 60, 450, 60, { halb: 16, hilfe: [BT.T('Diode D_1', 'Diode D_1'), ''], hilfeText: dHilfe });
      const d2 = BT.zweipol(g, 'D', 450, 30, 350, 30, { halb: 16, hilfe: [BT.T('Diode D_2', 'Diode D_2'), ''], hilfeText: dHilfe });
      c.dSym = [d1.sym.querySelector('path'), d2.sym.querySelector('path')];
      BT.text(g, 340, 50, 'D_1, D_2', 'klein-beschr', 'end');
    } else {
      const rf = BT.zweipol(g, 'R', 240, 90, 500, 90, { halb: 26, hilfe: [art === 'ntc' ? BT.T('NTC als R_f', 'NTC as R_f') : BT.T('Widerstand R_f', 'Resistor R_f'), ''],
        hilfeText: art === 'ntc' ? () => BT.T(`Heißleiter: kalt ${BT.fmt(c.rf0, 'Ω')}, gerade ${BT.fmt(c.rfJetzt, 'Ω')}. Mehr Amplitude erwärmt ihn, R_f sinkt und mit ihm die Verstärkung – bis v = 3.`,
          `Thermistor: ${BT.fmt(c.rf0, 'Ω')} when cold, currently ${BT.fmt(c.rfJetzt, 'Ω')}. More amplitude warms it up, R_f falls and the gain with it – until v = 3.`) : rfHilfe });
      if (art === 'ntc') {
        // Schaltzeichen des NTC (DIN EN 60617): schräger Strich durch das Rechteck, dazu „−t°“
        BT.el(rf.sym, 'line', { x1: -34, y1: 14, x2: 34, y2: -14, class: 'draht' });
        BT.text(g, 412, 112, '−t°', 'klein-beschr', 'start');
        BT.text(g, 370, 64, BT.T('NTC (R_f)', 'NTC (R_f)'), 'klein-beschr');
      } else BT.text(g, 370, 72, 'R_f', 'klein-beschr');
    }
  }
})();
