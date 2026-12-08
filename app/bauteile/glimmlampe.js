/* Bauteil: Glimmlampe */
(() => {
  const UZ = 90, UB = 60, RD = 5000;   // Zündspannung, Brennspannung, differentieller Widerstand im Brennbereich
  const IMIN = 1e-5;                   // unter 10 µA reißt die Entladung ab
  const ZEITLUPE = 50, F = 50;
  const GLIMM = [255, 110, 40];        // Neon: orangerot

  /** Schaltzeichen Glimmlampe nach DIN EN 60617: Kolben (Kreis), zwei Elektroden, Punkt für die Gasfüllung.
   *  Senkrecht, Bezugspunkt = Mitte. Anschlüsse oben und unten. */
  function glimmSym(s, x, y, r = 28, opt = {}) {
    const g = BT.el(s, 'g', { class: 'sym-glimmlampe' });
    const oben = [x, y - r - 14], unten = [x, y + r + 14];
    BT.el(g, 'circle', { cx: x, cy: y, r, class: 'symbol' });
    const glowOben = BT.el(g, 'ellipse', { cx: x, cy: y - 8, rx: r * 0.62, ry: 6, class: 'deko', style: 'opacity:0' });
    const glowUnten = BT.el(g, 'ellipse', { cx: x, cy: y + 8, rx: r * 0.62, ry: 6, class: 'deko', style: 'opacity:0' });
    BT.el(g, 'line', { x1: oben[0], y1: oben[1], x2: x, y2: y - 8, class: 'draht' });
    BT.el(g, 'line', { x1: x - r * 0.5, y1: y - 8, x2: x + r * 0.5, y2: y - 8, class: 'draht dick' });
    BT.el(g, 'line', { x1: x - r * 0.5, y1: y + 8, x2: x + r * 0.5, y2: y + 8, class: 'draht dick' });
    BT.el(g, 'line', { x1: x, y1: y + 8, x2: unten[0], y2: unten[1], class: 'draht' });
    BT.el(g, 'circle', { cx: x + r * 0.66, cy: y, r: 3, style: 'fill:var(--draht)' });   // Punkt: gasgefüllt
    BT.anschluss(g, oben[0], oben[1]); BT.anschluss(g, unten[0], unten[1]);
    if (opt.titel) BT.hilfe(BT.treffer(g, x - r - 4, y - r - 14, 2 * r + 8, 2 * r + 28), opt.titel, opt.hilfeText || '');
    return { g, oben, unten, glowOben, glowUnten };
  }

  BT.register({
    id: 'glimmlampe', name: 'Glimmlampe',
    kurz: 'Ein Neon-Lämpchen, das ab etwa 90 V zündet und orange glimmt – klassisch in Netzkontrollen und Phasenprüfern.',
    suchwoerter: ['neon', 'glimmlampe', 'gasentladung', 'zündspannung', 'brennspannung', 'phasenprüfer', 'spannungsprüfer', 'netzkontrolle', 'ne-2', 'glimmentladung'],
    symbol(svg) {
      glimmSym(svg, 80, 50, 28);
    },
    abschnitte: {
      aufbau: `
        <p>Eine Glimmlampe ist ein kleiner <b>Glaskolben</b>, in dem sich zwei <b>Elektroden</b> – meist zwei parallele Drähte oder Plättchen aus Nickel oder Eisen – mit wenigen Millimetern Abstand gegenüberstehen. Der Kolben ist mit <b>Neon</b> (oft mit etwas Argon) bei geringem Druck gefüllt, typisch einige zehn Millibar. Die Elektroden sind häufig mit Barium beschichtet, damit sie leichter Elektronen abgeben.</p>
        <p>Bekannte Bauformen sind die winzige <b>NE-2</b> (6 mm Durchmesser, ohne Sockel, nur mit zwei Drähten) und Glimmlampen mit E10-Sockel. In Netzkontrollleuchten steckt der <b>Vorwiderstand</b> oft schon im Sockel oder im Gehäuse.</p>
        <p>Im Schaltzeichen zeichnet man den Kolben als Kreis, darin die beiden Elektroden; der <b>Punkt</b> bedeutet „gasgefüllt“.</p>`,
      funktion: `
        <p>Im Gas gibt es immer ein paar freie Elektronen (erzeugt durch kosmische Strahlung oder Radioaktivität der Umgebung). Liegt eine Spannung an den Elektroden, werden sie beschleunigt. Ab der <b>Zündspannung</b> (bei Neon etwa 70–100 V, in der Animation 90 V) haben sie genug Energie, um beim Zusammenstoß weitere Neon-Atome zu <b>ionisieren</b>: Aus einem Elektron werden zwei, vier, acht … – eine <b>Elektronenlawine</b>. Die positiven Ionen fliegen zur Kathode und schlagen dort neue Elektronen heraus. Damit trägt sich die Entladung selbst: Die Lampe <b>zündet</b>.</p>
        <p>Brennt die Entladung einmal, genügt eine deutlich kleinere Spannung, um sie aufrechtzuerhalten: die <b>Brennspannung</b> von etwa 55–65 V. Zwischen Zünden und Löschen liegt also eine <b>Hysterese</b>: Erhöht man die Spannung langsam, zündet die Lampe erst bei 90 V; senkt man sie wieder, brennt sie bis knapp 60 V weiter.</p>
        <p>Weil die Spannung an der brennenden Lampe nahezu konstant bleibt, egal wie viel Strom fließt, würde der Strom ohne Begrenzung lawinenartig ansteigen und die Elektroden zerstören. Eine Glimmlampe braucht deshalb <b>immer einen Vorwiderstand</b> – an 230 V typischerweise 100 … 220 kΩ, für einen Strom von rund 1 mA.</p>
        <p>Das Leuchten entsteht, wenn angeregte Neon-Atome in ihren Grundzustand zurückfallen. Es sitzt als <b>Glimmhaut</b> dicht an der <b>negativen Elektrode</b> (Kathode), denn dort ist die Ionisierung am stärksten (<i>negatives Glimmlicht</i>). An Gleichspannung leuchtet deshalb nur eine Elektrode – so erkennt man die Polung. An Wechselspannung wechselt die Kathode 100-mal pro Sekunde, beide Elektroden glimmen abwechselnd, für das Auge gleichzeitig.</p>
        <p class="merke">Faustregel: Zündet bei ≈ 90 V, brennt mit ≈ 60 V, leuchtet an der Kathode, nie ohne Vorwiderstand. Der Strom ist winzig (0,3 … 2 mA), die Leistung liegt bei etwa 0,1 W.</p>`,
      formeln: `
        <span class="formel">Zünden: |u| ≥ U<sub>Z</sub> &nbsp;&nbsp; Löschen: Strom sinkt gegen null, |u| ≈ U<sub>B</sub></span>
        <span class="formel">I = (U − U<sub>B</sub>) / (R<sub>V</sub> + r<sub>d</sub>) &nbsp;&nbsp; (Strom im Brennzustand, r<sub>d</sub> ≈ einige kΩ)</span>
        <span class="formel">R<sub>V</sub> ≈ (U − U<sub>B</sub>) / I &nbsp;&nbsp; z.&nbsp;B. (230 V − 60 V) / 1 mA ≈ 170 kΩ → 150 kΩ … 220 kΩ</span>
        <span class="formel">P<sub>RV</sub> = I<sub>eff</sub>² · R<sub>V</sub> &nbsp;&nbsp; (≈ 0,15 W bei 150 kΩ an 230 V – Widerstand mit ≥ 0,25 W und ausreichender Spannungsfestigkeit)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch (NE-2)</th></tr>
          <tr><td>U<sub>Z</sub></td><td>Zündspannung</td><td>65 … 95 V</td></tr>
          <tr><td>U<sub>B</sub></td><td>Brennspannung</td><td>55 … 65 V</td></tr>
          <tr><td>I</td><td>Betriebsstrom</td><td>0,3 … 1 mA (max. ≈ 2 mA)</td></tr>
          <tr><td>R<sub>V</sub> an 230 V</td><td>Vorwiderstand</td><td>100 … 220 kΩ</td></tr>
          <tr><td>Lebensdauer</td><td>bis die Helligkeit halbiert ist</td><td>10 000 … 25 000 h</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: U<sub>Z</sub> = 90 V, U<sub>B</sub> = 60 V, r<sub>d</sub> = 5 kΩ; Wechselspannung 50 Hz in Zeitlupe 50×.</p>`,
      anwendungen: `
        <ul>
          <li><b>Netzkontrollleuchte</b> in Steckdosenleisten, Schaltern, Herdplatten und Waschmaschinen – mit eingebautem Vorwiderstand direkt an 230 V</li>
          <li><b>Phasenprüfer</b> („Lügenstift“): Schraubendreher mit Glimmlampe und Vorwiderstand von etwa 1 MΩ. Berührt die Spitze den Außenleiter und der Finger die Kappe, fließt ein winziger Strom durch den Körper zur Erde – die Lampe glimmt.</li>
          <li><b>Spannungsanzeige</b> und Polaritätsprüfung: Glimmt nur eine Elektrode, liegt Gleichspannung an; die glimmende ist der Minuspol.</li>
          <li><b>Kippschwinger</b>: Glimmlampe parallel zu einem Kondensator, der über einen Widerstand geladen wird – sie zündet bei 90 V, entlädt den Kondensator bis 60 V und erlischt. So blinkt sie im Takt.</li>
          <li>Früher: <b>Spannungsstabilisatoren</b> (Glimmstabilisatoren) in Röhrengeräten und <b>Nixie-Röhren</b> als Ziffernanzeigen</li>
        </ul>
        <p class="merke"><b>Sicherheit:</b> Arbeiten an 230 V sind lebensgefährlich und gehören in die Hand von Elektrofachkräften. Ein Phasenprüfer ist <b>kein Spannungsprüfer</b>: Er leuchtet bei schlechtem Erdkontakt (Gummisohlen, Holzleiter) womöglich nicht, obwohl Spannung anliegt. Spannungsfreiheit stellt man nur mit einem <b>zweipoligen Spannungsprüfer</b> fest. Einen Phasenprüfer mit gesprungenem Griff oder fehlendem Vorwiderstand nie benutzen.</p>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> Der Vorwiderstand ist Pflicht. Der Arbeitspunkt liegt im Schnittpunkt von Brennkennlinie und Widerstandsgerade (siehe Diagramm).</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> RC-Glied plus Glimmlampe ergibt den einfachsten Blinker bzw. Sägezahngenerator.</li>
          <li><b>Mit <a href="#led">LED</a>:</b> Moderne Netzkontrollen verwenden LEDs mit Vorwiderstand und Diode oder einem Kondensatornetzteil. LEDs sind heller, Glimmlampen dafür robuster gegen Überspannung und brauchen keine Gleichrichtung.</li>
          <li><b>Mit <a href="#diac">Diac</a>:</b> Beide zeigen ein Kippverhalten mit Rückschlag – zünden bei einer hohen Spannung, brennen bei einer kleineren weiter. Die Glimmlampe war in frühen Zündschaltungen der Vorläufer des Diacs.</li>
          <li><b>Mit <a href="#zdiode">Z-Diode</a>:</b> Die nahezu konstante Brennspannung wurde früher zur Spannungsstabilisierung genutzt – die Z-Diode hat diese Aufgabe übernommen.</li>
          <li><b>Mit <a href="#varistor">Varistor</a>:</b> Gasgefüllte Überspannungsableiter arbeiten nach demselben Prinzip wie die Glimmlampe, zünden aber erst bei einigen hundert Volt.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Zünden, Brennen, Glimmen an der Kathode',
      beschreibung: 'Stelle Spannungsart und Spannung ein. Bei Gleichspannung siehst du die Hysterese: Erhöhe langsam, bis die Lampe bei 90 V zündet, und senke dann wieder – sie brennt bis etwa 60 V weiter. Es glimmt nur die negative Elektrode. Bei Wechselspannung glimmen beide abwechselnd. <i>Wechselspannung in Zeitlupe 50×.</i>',
      viewBox: '0 0 800 480',
      regler: [
        { id: 'art', label: 'Quelle', typ: 'auswahl', wert: 'gleich', optionen: [['gleich', 'Gleichspannung'], ['wechsel', 'Wechselspannung 50 Hz']] },
        { id: 'U', label: 'Spannung U (bei ~ Effektivwert)', min: 0, max: 250, schritt: 1, wert: 100, einheit: 'V' },
        { id: 'Rv', label: 'Vorwiderstand R_V', min: 47000, max: 470000, schritt: 1000, wert: 150000, einheit: 'Ω' },
      ],
      setup(c) {
        const s = c.svg;
        c.brennt = false; c.u = 0; c.ul = 0; c.i = 0; c.art = null;
        c.quelleG = BT.el(s, 'g');
        c.plus = BT.text(s, 50, 104, '+', 'beschr', 'end'); c.minus = BT.text(s, 50, 268, '−', 'beschr', 'end');
        c.uText = BT.text(s, 104, 185, '', 'beschr', 'start');
        BT.draht(s, [[70, 110], [70, 60], [150, 60]]);
        BT.zweipol(s, 'R', 150, 60, 290, 60, { halb: 34, hilfe: [BT.T('Vorwiderstand R_V', 'Series resistor R_V'), ''],
          hilfeText: () => BT.T(`R_V = ${BT.fmt(c.p.Rv, 'Ω')}. Er begrenzt den Strom, denn an der brennenden Glimmlampe bleibt die Spannung fast konstant. Gerade fallen an ihm ${BT.fmt(Math.abs(c.u - c.ul), 'V')} ab.`,
            `R_V = ${BT.fmt(c.p.Rv, 'Ω')}. It limits the current, because the voltage across the burning glow lamp stays almost constant. Right now ${BT.fmt(Math.abs(c.u - c.ul), 'V')} drop across it.`) });
        BT.text(s, 220, 42, 'R_V', 'beschr');
        c.rvText = BT.text(s, 220, 92, '', 'klein-beschr');
        BT.draht(s, [[290, 60], [380, 60], [380, 138]]);
        c.gl = glimmSym(s, 380, 180, 28, { titel: BT.T('Glimmlampe (Schaltzeichen)', 'Glow lamp (circuit symbol)'),
          hilfeText: () => BT.T(`Kreis = Kolben, zwei Elektroden E1 (oben) und E2 (unten), Punkt = Gasfüllung. Gerade ${c.brennt ? 'brennt sie mit ' + BT.fmt(Math.abs(c.ul), 'V') : 'ist sie aus'}.`,
            `Circle = bulb, two electrodes E1 (top) and E2 (bottom), dot = gas filling. Right now it is ${c.brennt ? 'burning at ' + BT.fmt(Math.abs(c.ul), 'V') : 'off'}.`) });
        BT.text(s, 414, 168, 'E1', 'klein-beschr', 'start');
        BT.text(s, 414, 202, 'E2', 'klein-beschr', 'start');
        BT.draht(s, [[380, 222], [380, 300], [70, 300], [70, 250]]);
        c.fluss = new BT.Fluss(s, 'M70,250 L70,300 L380,300 L380,222 L380,138 L380,60 L290,60 L150,60 L70,60 L70,110', 28);
        c.zustand = BT.text(s, 225, 340, '', 'beschr');

        // Blick in den Glaskolben: zwei Drahtelektroden, Glimmhaut an der Kathode
        const k = BT.el(s, 'g');
        BT.el(k, 'rect', { x: 470, y: 78, width: 100, height: 172, rx: 42, class: 'glas' });
        c.glimm1 = BT.el(k, 'rect', { x: 494, y: 112, width: 22, height: 112, rx: 11, class: 'deko', style: 'opacity:0' });
        c.glimm2 = BT.el(k, 'rect', { x: 524, y: 112, width: 22, height: 112, rx: 11, class: 'deko', style: 'opacity:0' });
        BT.el(k, 'path', { d: 'M 505 222 L 505 282 M 535 222 L 535 282', style: 'stroke:var(--metall);stroke-width:2.5;fill:none' });
        BT.el(k, 'rect', { x: 502, y: 118, width: 6, height: 104, rx: 2, class: 'metall' });
        BT.el(k, 'rect', { x: 532, y: 118, width: 6, height: 104, rx: 2, class: 'metall' });
        BT.text(k, 520, 100, BT.T('Neon', 'neon'), 'klein-beschr');
        BT.text(k, 505, 298, 'E1', 'klein-beschr'); BT.text(k, 535, 298, 'E2', 'klein-beschr');
        c.polE1 = BT.text(k, 496, 278, '', 'beschr', 'end'); c.polE2 = BT.text(k, 544, 278, '', 'beschr', 'start');
        BT.text(s, 520, 330, BT.T('Blick in den Glaskolben', 'Inside the glass bulb'), 'klein-beschr');
        BT.hilfe(BT.treffer(k, 466, 74, 108, 226), BT.T('Elektroden im Neon', 'Electrodes in neon'),
          () => BT.T(c.brennt ? `Die Glimmhaut sitzt an der negativen Elektrode (Kathode) – gerade ${c.u >= 0 ? 'E2' : 'E1'}. Dort schlagen die Neon-Ionen Elektronen heraus und regen das Gas zum Leuchten an.`
            : 'Die Lampe ist aus: Die Spannung hat die Zündspannung noch nicht erreicht oder ist unter die Brennspannung gefallen. Das Gas isoliert.',
          c.brennt ? `The glow sits on the negative electrode (cathode) – right now ${c.u >= 0 ? 'E2' : 'E1'}. There the neon ions knock out electrons and excite the gas to glow.`
            : 'The lamp is off: the voltage has not yet reached the striking voltage or has dropped below the maintaining voltage. The gas insulates.'));

        // Kennlinie: Sperrast bis U_Z, Brennast bei U_B, Widerstandsgerade
        c.kl = new BT.Kennlinie(s, { x: 610, y: 70, b: 165, h: 190, xmin: 0, xmax: 120, ymin: 0, ymax: 2,
          xname: 'U in V', yname: 'I in mA', titel: BT.T('Kennlinie', 'Characteristic'),
          fn: (u) => (u <= UZ ? 0 : -1),
          hilfe: BT.T('Unten: Bis zur Zündspannung U_Z = 90 V fließt kein Strom. Senkrechter Ast: Brennt die Lampe, bleibt die Spannung bei ≈ 60 V, nur der Strom ändert sich. Gestrichelt: Widerstandsgerade des Vorwiderstands – wo sie den Brennast schneidet, liegt der Arbeitspunkt.',
            'Bottom: up to the striking voltage U_Z = 90 V no current flows. Steep branch: once the lamp is burning the voltage stays at ≈ 60 V, only the current changes. Dashed: load line of the series resistor – where it crosses the burning branch is the operating point.') });
        const xp = v => c.kl.xp(v), yp = v => c.kl.yp(v);
        BT.el(c.kl.g, 'polyline', { points: `${xp(UB)},${yp(0)} ${xp(UB + RD * 0.002)},${yp(2)}`, class: 'kurve kurve1', fill: 'none' });
        for (const [u, t, dx] of [[UZ, 'U_Z', 4], [UB, 'U_B', -4]]) {
          BT.el(c.kl.g, 'line', { x1: xp(u), y1: yp(0), x2: xp(u), y2: yp(2), class: 'nulllinie' });
          BT.text(c.kl.g, xp(u) + dx, c.kl.y + 40, t, 'achse', dx > 0 ? 'start' : 'end');
        }
        c.gerade = BT.el(c.kl.g, 'line', { class: 'kurve kurve2', style: 'stroke-dasharray:5 4' });
        c.kl.g.appendChild(c.kl.punkt);
        BT.text(s, 610, 302, BT.T('— Glimmlampe', '— glow lamp'), 'legende kurve1', 'start');
        BT.text(s, 610, 318, BT.T('- - Widerstandsgerade', '- - load line'), 'legende kurve2', 'start');

        c.graph = new BT.Zeitgraph(s, { x: 110, y: 380, b: 650, h: 76, spanne: 3, ymin: -360, ymax: 360,
          ymaxText: '+360 V', yminText: '−360 V', titel: BT.T('Zeitverlauf', 'Time plot'),
          kurven: [{ klasse: 'kurve2', name: BT.T('Quelle u', 'source u') }, { klasse: 'kurve1', name: BT.T('Glimmlampe u_GL', 'glow lamp u_GL') },
            { klasse: 'kurve3', name: BT.T('Strom (1 mA ≙ 100 V)', 'current (1 mA ≙ 100 V)') }] });
      },
      aenderung(c) {
        if (c.art !== c.p.art) {
          c.art = c.p.art;
          while (c.quelleG.firstChild) c.quelleG.firstChild.remove();
          const wechsel = c.art === 'wechsel';
          BT.zweipol(c.quelleG, 'quelle', 70, 110, 70, 250, { halb: 26, wechsel, hilfe: [wechsel ? BT.T('Wechselspannungsquelle', 'AC voltage source') : BT.T('Gleichspannungsquelle', 'DC voltage source'), ''],
            hilfeText: () => (c.p.art === 'wechsel'
              ? BT.T(`Sinus 50 Hz mit ${BT.fmt(c.p.U, 'V')} effektiv, Scheitelwert ${BT.fmt(c.p.U * Math.SQRT2, 'V')}. Gerade ${BT.fmt(c.u, 'V')}.`,
                `50 Hz sine wave, ${BT.fmt(c.p.U, 'V')} RMS, peak ${BT.fmt(c.p.U * Math.SQRT2, 'V')}. Right now ${BT.fmt(c.u, 'V')}.`)
              : BT.T(`Liefert ${BT.fmt(c.p.U, 'V')} Gleichspannung, Pluspol oben.`, `Supplies ${BT.fmt(c.p.U, 'V')} DC, positive terminal at the top.`)) });
          c.plus.style.opacity = wechsel ? 0 : 1; c.minus.style.opacity = wechsel ? 0 : 1;
          c.brennt = false;
          c.graph.leeren();
        }
        BT.setText(c.uText, c.p.art === 'wechsel' ? BT.fmt(c.p.U, 'V') + ' ~' : BT.fmt(c.p.U, 'V'));
        BT.setText(c.rvText, BT.fmt(c.p.Rv, 'Ω'));
      },
      update(c, dt) {
        const n = 10, h = dt / ZEITLUPE / n;
        const wechsel = c.p.art === 'wechsel';
        let iMax = 0;
        for (let k = 0; k < n; k++) {
          const t = (c.t - dt) / ZEITLUPE + (k + 1) * h;
          c.u = wechsel ? c.p.U * Math.SQRT2 * Math.sin(2 * Math.PI * F * t) : c.p.U;
          const ua = Math.abs(c.u);
          if (!c.brennt && ua >= UZ) c.brennt = true;
          let i = 0;
          if (c.brennt) {
            i = (ua - UB) / (c.p.Rv + RD);
            if (i <= IMIN) { c.brennt = false; i = 0; }
          }
          c.i = i; iMax = Math.max(iMax, i);
          c.ul = c.brennt ? Math.sign(c.u) * (UB + RD * i) : c.u;
        }
        const ua = Math.abs(c.u);
        c.graph.add(c.t, [c.u, c.ul, Math.sign(c.u) * c.i * 100000]);
        // Glimmhaut an der Kathode: u > 0 heißt E1 positiv, also glimmt E2
        const hell = c.brennt ? BT.clamp(0.35 + c.i / 0.0015, 0, 1) : 0;
        const k1 = c.u < 0 ? hell : 0, k2 = c.u >= 0 ? hell : 0;
        for (const [el, w] of [[c.glimm1, k1], [c.glimm2, k2], [c.gl.glowOben, k1], [c.gl.glowUnten, k2]]) {
          BT.leuchte(el, GLIMM, w);
          el.style.opacity = w > 0.01 ? 1 : 0;
        }
        BT.setText(c.polE1, ua < 1 ? '' : c.u > 0 ? '+' : '−');
        BT.setText(c.polE2, ua < 1 ? '' : c.u > 0 ? '−' : '+');
        c.fluss.setV(c.brennt ? Math.sign(c.u) * BT.vAusStrom(c.i, 1e-4) : 0);
        c.fluss.step(dt);
        // Kennlinie: Arbeitspunkt und momentane Widerstandsgerade (von U = |u| bei I = 0 bis I = |u|/R_V)
        c.kl.setPunkt(Math.abs(c.ul), c.i * 1000);
        const imax = ua / c.p.Rv * 1000;
        let u1 = 0, i1 = imax;
        if (i1 > 2) { i1 = 2; u1 = ua - 0.002 * c.p.Rv; }
        const u2 = Math.min(120, ua), i2 = (ua - u2) / c.p.Rv * 1000;
        c.gerade.setAttribute('x1', c.kl.xp(u1).toFixed(1)); c.gerade.setAttribute('y1', c.kl.yp(i1).toFixed(1));
        c.gerade.setAttribute('x2', c.kl.xp(u2).toFixed(1)); c.gerade.setAttribute('y2', c.kl.yp(i2).toFixed(1));
        c.gerade.style.opacity = ua > 0.5 && u1 < 120 ? 1 : 0;   // ganz außerhalb des Rahmens: nicht zeichnen
        const kathode = c.u >= 0 ? 'E2' : 'E1';
        BT.setText(c.zustand, c.i > 0.002 ? BT.T('zu viel Strom – R_V vergrößern!', 'too much current – increase R_V!')
          : c.brennt ? BT.T(`brennt – an ${kathode} (Kathode) glimmt es`, `burning – ${kathode} (cathode) glows`)
          : ua >= UB && !wechsel ? BT.T('aus – erst bei 90 V zündet sie', 'off – it only strikes at 90 V') : BT.T('aus', 'off'));
        c.anzeige(BT.T('Zustand', 'State'), c.brennt ? BT.T('brennt', 'burning') : BT.T('aus', 'off'), c.brennt);
        c.anzeige(BT.T('Quellenspannung u (jetzt)', 'Source voltage u (now)'), BT.fmt(c.u, 'V'));
        c.anzeige(BT.T('Spannung an der Glimmlampe', 'Voltage across the glow lamp'), BT.fmt(c.ul, 'V'));
        c.anzeige(BT.T('Strom', 'Current'), BT.fmt(c.i, 'A'), c.i > 0.002);
        c.anzeige(BT.T('Leistung Glimmlampe', 'Power in glow lamp'), BT.fmt(Math.abs(c.ul) * c.i, 'W'));
        c.anzeige(BT.T('Leistung im R_V', 'Power in R_V'), BT.fmt(c.i * c.i * c.p.Rv, 'W'));
        c.anzeige(BT.T('Glimmende Elektrode', 'Glowing electrode'), !c.brennt ? '–' : wechsel ? BT.T(`${kathode} (wechselt)`, `${kathode} (alternating)`) : BT.T('E2 = Minuspol', 'E2 = negative terminal'));
        c.anzeige(BT.T('U_Z / U_B', 'U_Z / U_B'), `${UZ} V / ${UB} V`);
        const gefahr = c.p.U > (wechsel ? 50 : 120);   // Grenzen der Kleinspannung: 50 V~ bzw. 120 V–
        c.anzeige(BT.T('Sicherheit', 'Safety'), gefahr ? BT.T('Lebensgefahr', 'danger to life') : BT.T('Kleinspannung', 'extra-low voltage'), gefahr);
      },
    }],
  });
})();
