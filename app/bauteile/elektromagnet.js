/* Bauteil: Elektromagnet */
(() => {
  const MU0 = 4e-7 * Math.PI;
  const LAENGE = 0.1, FLAECHE = 3.14e-4;     // Spulenlänge 10 cm, Kernquerschnitt (Ø 2 cm)
  const MU_R = 200, B_SAT = 1.6;             // wirksame Permeabilität des offenen Kerns, Sättigung
  const R_KERN = 10;                         // mm, Kernradius – bestimmt, wie schnell das Feld vor dem Pol abnimmt
  const F_FEDER = 0.05;                      // N, Rückstellkraft der Feder am Eisenstück
  const MM = 0.55;                           // mm je Bildpunkt
  const bInnen = (N, I, kern) => {
    const b0 = MU0 * N * Math.abs(I) / LAENGE;
    return kern ? B_SAT * Math.tanh(MU_R * b0 / B_SAT) : b0;
  };
  const kraft = (B, spalt) => { const bs = B * Math.pow(R_KERN / (R_KERN + spalt), 3); return bs * bs * FLAECHE / (2 * MU0); };

  /** Beschriftung mit Hintergrundrand, damit sie über Feldlinien lesbar bleibt. */
  const halo = (t) => { t.setAttribute('style', 'paint-order:stroke;stroke:var(--flaeche);stroke-width:5px;stroke-linejoin:round'); return t; };

  // Spule mit 12 sichtbaren Windungen zwischen x0 und x1, Mitte y, halbe Höhe r
  const X0 = 262, X1 = 440, YM = 220, RS = 40, WN = 12, P = (X1 - X0) / WN;

  BT.register({
    id: 'elektromagnet',
    name: 'Elektromagnet',
    kurz: 'Eine stromdurchflossene Spule mit Eisenkern: ein Magnet, den man ein- und ausschalten und in der Stärke steuern kann.',
    suchwoerter: ['elektromagnet', 'magnet', 'spule', 'eisenkern', 'hubmagnet', 'haftmagnet', 'durchflutung', 'amperewindungen', 'rechte-hand-regel', 'feldlinien', 'freilaufdiode', 'solenoid'],
    symbol(svg) {
      // Spule (Wicklung) mit Eisenkern nach DIN EN 60617-4
      BT.draht(svg, [[10, 60], [40, 60]]);
      BT.el(svg, 'rect', { x: 40, y: 53, width: 80, height: 14, class: 'symbol gefuellt' });
      BT.draht(svg, [[120, 60], [150, 60]]);
      BT.el(svg, 'line', { x1: 40, y1: 42, x2: 120, y2: 42, class: 'draht' });
    },
    abschnitte: {
      aufbau: `
        <p>Ein Elektromagnet besteht aus zwei Teilen:</p>
        <ul>
          <li>einer <b>Spule</b> aus isoliertem Kupferdraht (Kupferlackdraht) mit vielen <b>Windungen</b>, oft auf einem Spulenkörper aus Kunststoff,</li>
          <li>einem <b>Kern aus weichmagnetischem Eisen</b>, der in der Spule steckt. Er bündelt das Magnetfeld und verstärkt es um ein Vielfaches.</li>
        </ul>
        <p>„Weichmagnetisch“ heißt: Das Eisen lässt sich leicht magnetisieren und verliert seine Magnetisierung fast vollständig, sobald der Strom abgeschaltet wird. Ein Dauermagnet aus hartmagnetischem Stahl würde magnetisch bleiben.</p>
        <p>Je nach Aufgabe hat der Eisenkreis eine andere Form:</p>
        <ul>
          <li><b>Stabkern:</b> die einfachste Form, wie in der Animation – das Feld tritt an beiden Enden aus.</li>
          <li><b>Topf- oder Haftmagnet:</b> Ein Eisentopf umschließt die Spule, beide Pole liegen auf einer Fläche. Ein aufgelegtes Eisenstück schließt den Kreis fast ohne Luftspalt – riesige Haltekräfte.</li>
          <li><b>Hubmagnet (Solenoid):</b> Ein beweglicher Eisenkolben wird in die Spule hineingezogen – für Türöffner, Ventile und Verriegelungen.</li>
          <li><b>Klappanker:</b> Ein Eisenhebel wird angezogen – so arbeitet das <a href="#relais">Relais</a>.</li>
        </ul>
        <p>Im Schaltplan zeichnet man einen Elektromagneten als Spule mit Eisenkern (Rechteck mit Strich) oder als Betätigungsspule (Rechteck mit Schrägstrich) wie beim Relais.</p>`,
      funktion: `
        <p>Jeder Strom erzeugt um sich ein Magnetfeld. In einer Spule addieren sich die Felder aller Windungen: Innen verlaufen die Feldlinien gerade und dicht beieinander, außen schließen sie sich in großen Bögen. Das Feld sieht dann aus wie das eines Stabmagneten – mit einem <b>Nordpol</b>, an dem die Feldlinien austreten, und einem <b>Südpol</b>, an dem sie eintreten.</p>
        <p><b>Rechte-Hand-Regel (Spulenregel):</b> Umfasst man die Spule mit der rechten Hand so, dass die Finger in <i>technischer</i> Stromrichtung (von Plus nach Minus) um die Windungen zeigen, dann zeigt der abgespreizte Daumen zum Nordpol. Polt man den Strom um, tauschen Nord- und Südpol die Plätze.</p>
        <p>Die Stärke des Feldes hängt von der <b>Durchflutung</b> Θ = N · I ab: Doppelt so viele Windungen wirken wie doppelt so viel Strom. Ein Eisenkern verstärkt das Feld um seine Permeabilität µ<sub>r</sub>, weil sich die winzigen magnetischen Bereiche im Eisen (Weiss-Bezirke) nach dem Feld ausrichten. Sind alle ausgerichtet, ist das Eisen <b>gesättigt</b> (etwa 1,5 … 2 T) – mehr Strom bringt dann kaum noch mehr Feld.</p>
        <p>Ein Elektromagnet zieht Eisen, Nickel und Kobalt an, egal mit welchem Pol, denn er magnetisiert das Eisenstück so, dass sich ungleiche Pole gegenüberstehen. Die Kraft wächst mit dem Quadrat der Flussdichte und nimmt mit dem Luftspalt sehr stark ab: Ein Magnet, der ein anliegendes Eisenstück mit vielen Newton hält, kann es aus zwei Zentimetern Abstand oft gar nicht heranziehen.</p>
        <p><b>Abschalten:</b> Eine Spule speichert Energie im Magnetfeld (W = ½ · L · I²). Wird der Strom plötzlich unterbrochen, erzeugt sie eine hohe Gegenspannung, die am Schalter einen Funken zieht. Eine <a href="#diode">Freilaufdiode</a> parallel zur Spule übernimmt den Strom und lässt ihn langsam abklingen.</p>
        <p class="merke">Strom durch eine Spule mit Eisenkern ergibt einen schaltbaren Magneten: Θ = N · I bestimmt die Stärke, die Stromrichtung bestimmt die Pole (rechte Hand: Finger in Stromrichtung, Daumen zeigt zum Nordpol).</p>`,
      formeln: `
        <span class="formel">Θ = N · I &nbsp;&nbsp; (Durchflutung, Einheit A bzw. „Amperewindungen“)</span>
        <span class="formel">H = N · I / l &nbsp;&nbsp; (magnetische Feldstärke in einer langen Spule, Einheit A/m)</span>
        <span class="formel">B = µ<sub>0</sub> · µ<sub>r</sub> · H ≈ µ · N · I / l &nbsp;&nbsp; (Flussdichte, Einheit Tesla T)</span>
        <span class="formel">µ<sub>0</sub> = 4π · 10<sup>−7</sup> V·s/(A·m) ≈ 1,257 µH/m</span>
        <span class="formel">F ≈ B² · A / (2 · µ<sub>0</sub>) &nbsp;&nbsp; (Haltekraft an einer Polfläche A)</span>
        <span class="formel">τ = L / R &nbsp;&nbsp;&nbsp; W = ½ · L · I²</span>
        <p>In der Animation: Spulenlänge l = 10 cm, Kern Ø 2 cm (A = 3,14 cm²), wirksames µ<sub>r</sub> = 200 für den offenen Stabkern, Sättigung bei 1,6 T. Beispiel: 500 Windungen, 1 A → H = 5000 A/m, ohne Kern B = 6,3 mT, mit Kern rund 1 T.</p>
        <table>
          <tr><th>Werkstoff</th><th>µ<sub>r</sub> (Größenordnung)</th><th>Sättigung</th></tr>
          <tr><td>Luft, Kupfer, Kunststoff</td><td>1</td><td>–</td></tr>
          <tr><td>Weicheisen, Baustahl</td><td>2 000 … 6 000</td><td>≈ 1,6 … 2,1 T</td></tr>
          <tr><td>Elektroblech (Fe-Si)</td><td>4 000 … 8 000</td><td>≈ 1,5 … 2 T</td></tr>
          <tr><td>Ferrit (Mn-Zn)</td><td>1 000 … 15 000</td><td>≈ 0,3 … 0,5 T</td></tr>
          <tr><td>Nickel-Eisen (Mu-Metall)</td><td>bis 500 000</td><td>≈ 0,8 T</td></tr>
        </table>
        <p class="klein">Ein offener Stabkern erreicht wegen des Luftwegs außen nur einen Bruchteil davon. Typische Hubmagnete: 12 oder 24 V, 5 … 50 W, Hub 5 … 20 mm, Kräfte von einigen Newton; Haftmagnete Ø 40 mm halten mehrere hundert Newton.</p>`,
      anwendungen: `
        <ul>
          <li><b>Relais und Schütze:</b> Der Elektromagnet bewegt Kontakte (siehe <a href="#relais">Relais</a>).</li>
          <li><b>Hubmagnete:</b> Türöffner, Magnetventile in Waschmaschinen und Heizungen, Verriegelungen, Weichen der Modellbahn</li>
          <li><b>Lasthebemagnete</b> auf Schrottplätzen und in Stahlwerken, <b>Haftmagnete</b> an Brandschutztüren (bei Alarm stromlos → Tür fällt zu)</li>
          <li><b>Lautsprecher, Klingeln, Summer:</b> Wechselstrom lässt einen Anker oder eine Membran schwingen (siehe <a href="#lautsprecher">Lautsprecher</a>)</li>
          <li><b>Motoren und Generatoren:</b> Feldwicklungen erzeugen das Magnetfeld, in dem sich der Läufer dreht</li>
          <li><b>Magnetschwebebahn, Teilchenbeschleuniger, Kernspintomograph</b> (dort mit supraleitenden Spulen und mehreren Tesla)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#spule">Spule</a>:</b> Der Elektromagnet ist eine Spule – Induktivität L, Selbstinduktion und τ = L/R gelten genauso.</li>
          <li><b>Mit <a href="#diode">Diode</a> (Freilaufdiode):</b> antiparallel zur Wicklung schützt sie den Schalter vor der Abschaltspannung. Nachteil: Der Magnet fällt langsamer ab. Schneller geht es mit einer <a href="#zdiode">Z-Diode</a> oder einer <a href="#tvsdiode">TVS-Diode</a> in Reihe zur Freilaufdiode.</li>
          <li><b>Mit <a href="#transistor">Transistor</a> oder <a href="#mosfet">MOSFET</a>:</b> schaltet den Spulenstrom aus einem Mikrocontroller heraus; ohne Freilaufdiode würde die Abschaltspitze ihn zerstören.</li>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> Der Drahtwiderstand der Wicklung bestimmt den Strom I = U/R und die Erwärmung P = I² · R. Manche Hubmagnete werden nach dem Anziehen über einen Vorwiderstand oder per <a href="#hbruecke">PWM</a> mit weniger Strom gehalten.</li>
          <li><b>Mit <a href="#reedkontakt">Reedkontakt</a>:</b> Eine Spule um einen Reedkontakt ergibt ein Reed-Relais.</li>
          <li><b>Mit Dauermagnet:</b> Je nach Stromrichtung ziehen sich Elektromagnet und Dauermagnet an oder stoßen sich ab – das ist das Prinzip des <a href="#lautsprecher">Lautsprechers</a> und der Gleichstrommotoren.</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Feld, Pole und Zugkraft einer Spule',
        beschreibung: 'Stelle Strom und Windungszahl ein und schalte den Eisenkern zu. Die Feldlinien werden dichter, und ab einer bestimmten Kraft zieht der Magnet das Eisenstück gegen die Feder heran. Polst du um, tauschen Nord- und Südpol – prüfe es mit der rechten Hand: Finger in Stromrichtung, Daumen zeigt zum Nordpol.',
        viewBox: '0 0 800 520',
        regler: [
          { id: 'I', label: 'Strom I', min: 0, max: 2, schritt: 0.05, wert: 1, einheit: 'A' },
          { id: 'N', label: 'Windungszahl N', min: 50, max: 1000, schritt: 50, wert: 500, format: (v) => String(v) },
          { id: 'kern', label: 'Eisenkern', typ: 'schalter', wert: true, an: 'eingesetzt', aus: 'fehlt (Luftspule)' },
          { id: 'pol', label: 'Polung', typ: 'auswahl', wert: 'oben', optionen: [['oben', '+ oben'], ['unten', '+ unten (umgepolt)']] },
        ],
        setup(c) {
          const s = c.svg; c.ax = 0; c.zieht = false;
          // Feldlinien (hinter allem)
          c.feld = BT.el(s, 'g', { class: 'deko' });
          c.loops = [];
          for (let k = 1; k <= 3; k++) for (const seite of [-1, 1]) {
            const yi = YM + seite * 13, h = 22 + 26 * k, w = 55 + 28 * k;
            const yc = (yi + seite * h).toFixed(0);
            const d = `M 230 ${yi} L 470 ${yi} C ${470 + w} ${yc}, ${230 - w} ${yc}, 230 ${yi}`;
            c.loops.push([k, BT.el(c.feld, 'path', { d, class: 'magnetlinie', 'stroke-dasharray': '9 7' })]);
          }
          // Kern
          c.kernEl = BT.hilfe(BT.el(s, 'rect', { x: 222, y: YM - 20, width: 256, height: 40, class: 'metall' }), BT.T('Eisenkern', 'Iron core'),
            () => BT.T(`Weichmagnetisches Eisen verstärkt das Feld um µ_r ≈ 200 (offener Stabkern). Gerade ${BT.fmt(c.B, 'T')}${c.B > 1.2 ? ' – nahe der Sättigung' : ''}.`,
              `Soft magnetic iron increases the field by µ_r ≈ 200 (open rod core). Right now ${BT.fmt(c.B, 'T')}${c.B > 1.2 ? ' – close to saturation' : ''}.`));
          // Wicklung: hinten dünn, vorn kräftig
          const wg = BT.el(s, 'g');
          for (let i = 0; i < WN; i++) {
            const x = X0 + i * P;
            BT.el(wg, 'line', { x1: x + P / 2, y1: YM + RS, x2: x + P, y2: YM - RS, style: 'stroke:#b45309;stroke-width:2;opacity:.45' });
          }
          for (let i = 0; i < WN; i++) {
            const x = X0 + i * P;
            BT.el(wg, 'path', { d: `M ${x} ${YM - RS} C ${x - 4} ${YM - 10}, ${x + P / 2 - 4} ${YM + 10}, ${x + P / 2} ${YM + RS}`, style: 'stroke:#b45309;stroke-width:3.4;fill:none;stroke-linecap:round' });
          }
          const spule = BT.el(s, 'g');
          BT.anschluss(spule, X0, YM - RS); BT.anschluss(spule, X1 - P / 2, YM + RS);
          BT.hilfe(BT.treffer(spule, X0 - 4, YM - RS - 4, X1 - X0 + 8, 2 * RS + 8), BT.T('Spule', 'Coil'),
            () => BT.T(`${c.p.N} Windungen, Strom ${BT.fmt(c.p.I, 'A')}: Durchflutung Θ = N·I = ${BT.fmt(c.p.N * c.p.I, 'A')}. Die Pfeile zeigen die technische Stromrichtung auf der Vorderseite.`,
              `${c.p.N} turns, current ${BT.fmt(c.p.I, 'A')}: magnetomotive force Θ = N·I = ${BT.fmt(c.p.N * c.p.I, 'A')}. The arrows show the conventional current direction on the front.`));
          c.pfeile = BT.el(s, 'g', { class: 'deko' });
          halo(BT.text(s, 350, 300, BT.T('Spule', 'coil'), 'klein-beschr'));
          // Pole
          c.polL = BT.text(s, 238, YM + 8, '', 'gross-beschr');
          c.polR = BT.text(s, 462, YM + 8, '', 'gross-beschr');
          // Eisenstück mit Feder
          c.stueck = BT.el(s, 'g');
          BT.el(c.stueck, 'rect', { x: 0, y: YM - 27, width: 26, height: 54, class: 'metall', style: 'stroke:var(--draht);stroke-width:1.5' });
          halo(BT.text(c.stueck, 13, YM + 46, BT.T('Eisen', 'iron'), 'klein-beschr'));
          BT.hilfe(BT.treffer(c.stueck, -4, YM - 30, 34, 60), BT.T('Eisenstück', 'Iron piece'),
            () => BT.T(`Die Feder hält es mit ${BT.fmt(F_FEDER, 'N')} zurück. Gerade wirkt eine Zugkraft von ${BT.fmt(c.F, 'N')} – es wird ${c.zieht ? 'angezogen' : 'nicht angezogen'}.`,
              `The spring holds it back with ${BT.fmt(F_FEDER, 'N')}. Right now a pulling force of ${BT.fmt(c.F, 'N')} acts on it – it is ${c.zieht ? 'pulled in' : 'not pulled in'}.`));
          c.kraftPfeil = BT.el(s, 'g', { class: 'deko' });
          c.feder = BT.el(s, 'path', { class: 'draht duenn', fill: 'none' });
          BT.el(s, 'rect', { x: 690, y: YM - 34, width: 10, height: 68, class: 'metall' });
          BT.text(s, 650, YM - 44, BT.T('Feder', 'spring'), 'klein-beschr');
          // Stromkreis
          c.quelle = BT.zweipol(s, 'quelle', 80, 140, 80, 300, { halb: 26, hilfe: [BT.T('Netzgerät', 'Power supply'), ''],
            hilfeText: () => BT.T(`Stellt die Spannung U = I·R = ${BT.fmt(c.U, 'V')} ein, damit ${BT.fmt(c.p.I, 'A')} durch die Wicklung (${BT.fmt(c.R, 'Ω')}) fließen.`,
              `Sets the voltage U = I·R = ${BT.fmt(c.U, 'V')} so that ${BT.fmt(c.p.I, 'A')} flows through the winding (${BT.fmt(c.R, 'Ω')}).`) });
          c.plusO = BT.text(s, 104, 150, '', 'beschr', 'start');
          c.plusU = BT.text(s, 104, 302, '', 'beschr', 'start');
          BT.draht(s, [[80, 140], [80, 80], [X0, 80], [X0, YM - RS]]);
          BT.draht(s, [[X1 - P / 2, YM + RS], [X1 - P / 2, 330], [80, 330], [80, 300]]);
          c.fluss = new BT.Fluss(s, `M80,300 L80,330 L${X1 - P / 2},330 L${X1 - P / 2},${YM + RS} L${X0},${YM - RS} L${X0},80 L80,80 L80,140`, 30);
          c.regel = BT.text(s, 610, 420, '', 'klein-beschr');
          c.regel2 = BT.text(s, 610, 440, '', 'klein-beschr');
          c.zustand = BT.text(s, 610, 470, '', 'beschr');
        },
        aenderung(c, was) {
          const kern = c.p.kern;
          c.kernEl.style.display = kern ? '' : 'none';
          c.R = c.p.N * 0.0072;
          c.U = c.p.I * c.R;
          c.B = bInnen(c.p.N, c.p.I, kern);
          // Stromrichtungspfeile auf drei vorderen Windungen
          c.pfeile.innerHTML = '';
          const runter = c.p.pol === 'oben';
          if (c.p.I > 0) for (const i of [2, 6, 10]) {
            const x = X0 + i * P + P / 4 - 1;
            const g = BT.el(c.pfeile, 'path', { d: 'M 0 7 L -5 -4 L 5 -4 Z', style: 'fill:#ea580c' });
            g.setAttribute('transform', `translate(${x.toFixed(1)},${YM}) rotate(${runter ? 0 : 180})`);
          }
          BT.setText(c.plusO, runter ? '+' : '−');
          BT.setText(c.plusU, runter ? '−' : '+');
          const nRechts = runter;
          BT.setText(c.polL, c.p.I > 0 ? (nRechts ? 'S' : 'N') : '');
          BT.setText(c.polR, c.p.I > 0 ? (nRechts ? 'N' : 'S') : '');
          c.polL.style.fill = nRechts ? '#16a34a' : '#dc2626';
          c.polR.style.fill = nRechts ? '#dc2626' : '#16a34a';
          if (c.kl) c.kl.g.remove();
          const ymax = kern ? 1.8 : 0.03;
          c.kl = new BT.Kennlinie(c.svg, { x: 90, y: 410, b: 360, h: 80, xmin: 0, xmax: 2, ymin: 0, ymax,
            xname: BT.T('Strom I in A (0 … 2)', 'current I in A (0 … 2)'), yname: kern ? BT.T('B in T (0 … 1,8)', 'B in T (0 … 1.8)') : BT.T('B in mT (0 … 30)', 'B in mT (0 … 30)'),
            fn: (x) => bInnen(c.p.N, x, kern),
            hilfe: kern ? BT.T('Flussdichte im Kern über dem Strom: zuerst steil, dann flach – das Eisen geht in die Sättigung.', 'Flux density in the core versus current: steep at first, then flat – the iron saturates.')
              : BT.T('Flussdichte in der Luftspule über dem Strom: eine Gerade, B = µ_0·N·I/l. Beachte die viel kleinere Achse (mT statt T).', 'Flux density in the air-core coil versus current: a straight line, B = µ_0·N·I/l. Note the much smaller axis (mT instead of T).') });
          c.kl.setPunkt(c.p.I, c.B);
          BT.setText(c.regel, BT.T('Rechte Hand: Finger in Stromrichtung,', 'Right hand: fingers in current direction,'));
          BT.setText(c.regel2, BT.T(`Daumen zeigt zum Nordpol (${nRechts ? 'rechts' : 'links'})`, `thumb points to the north pole (${nRechts ? 'right' : 'left'})`));
        },
        update(c, dt) {
          const kern = c.p.kern;
          const kontakt = (kern ? 478 : X1) + 2, ruhe = kontakt + 20 / MM;      // 20 mm Ruheabstand
          if (!c.ax) c.ax = ruhe;
          const spalt = Math.max(0.5, (c.ax - kontakt) * MM);
          c.F = kraft(c.B, spalt);
          c.Fhalt = kraft(c.B, 0.5);
          c.zieht = c.F > F_FEDER;
          const ziel = c.zieht ? kontakt : ruhe;
          c.ax += BT.clamp(ziel - c.ax, -(c.zieht ? 260 : 60) * dt, (c.zieht ? 260 : 60) * dt);
          if (c.ax < kontakt) c.ax = kontakt;
          c.stueck.setAttribute('transform', `translate(${c.ax.toFixed(1)},0)`);
          // Feder vom Eisenstück zur Wand
          const a = c.ax + 26, b = 690, n = 10, st = (b - a) / n;
          let d = `M ${a.toFixed(1)} ${YM}`;
          for (let i = 1; i < n; i++) d += ` L ${(a + i * st).toFixed(1)} ${YM + (i % 2 ? -9 : 9)}`;
          c.feder.setAttribute('d', d + ` L ${b} ${YM}`);
          // Kraftpfeil (logarithmisch)
          c.kraftPfeil.innerHTML = '';
          if (c.F > 1e-4) {
            const len = BT.clamp(14 * (Math.log10(c.F / 1e-4) + 0.5), 6, 70), y = YM - 62, x = c.ax + 20;
            BT.el(c.kraftPfeil, 'line', { x1: x, y1: y, x2: x - len, y2: y, style: 'stroke:#ea580c;stroke-width:3' });
            BT.el(c.kraftPfeil, 'path', { d: `M ${x - len - 8} ${y} l 9 -5 l 0 10 z`, style: 'fill:#ea580c' });
            halo(BT.text(c.kraftPfeil, x + 6, y + 5, 'F', 'beschr', 'start'));
          }
          // Feldlinien: Dichte und Laufrichtung
          const st2 = c.p.I > 0 ? BT.clamp((Math.log10(c.B) + 4.2) / 4.4, 0, 1) : 0;
          const vor = c.p.pol === 'oben' ? -1 : 1;                 // innen von S nach N
          c.loops.forEach(([k, l]) => {
            l.style.opacity = BT.clamp(st2 * 3 - (k - 1), 0, 1).toFixed(2);
            l.setAttribute('stroke-dashoffset', (vor * c.t * 40 * st2).toFixed(1));
          });
          c.fluss.setV(c.p.I > 0 ? (c.p.pol === 'oben' ? 1 : -1) * BT.vAusStrom(c.p.I, 0.05) : 0);
          c.fluss.sichtbar(c.p.I > 0); c.fluss.step(dt);
          BT.setText(c.zustand, c.zieht ? BT.T('Eisenstück wird angezogen', 'iron piece is pulled in') : BT.T('Kraft zu klein – Feder hält', 'force too small – spring holds'));
          c.anzeige(BT.T('Durchflutung Θ = N·I', 'Magnetomotive force Θ = N·I'), BT.fmt(c.p.N * c.p.I, 'A'));
          c.anzeige(BT.T('Feldstärke H = N·I/l', 'Field strength H = N·I/l'), BT.fmt(c.p.N * c.p.I / LAENGE, 'A/m'));
          c.anzeige(BT.T('Flussdichte B', 'Flux density B'), BT.fmt(c.B, 'T'), kern && c.B > 1.3);
          c.anzeige(BT.T('Nordpol', 'North pole'), c.p.I > 0 ? (c.p.pol === 'oben' ? BT.T('rechts', 'right') : BT.T('links', 'left')) : '–');
          c.anzeige(BT.T('Zugkraft auf das Eisen', 'Pull on the iron'), BT.fmt(c.F, 'N'), c.zieht);
          c.anzeige(BT.T('Haltekraft anliegend', 'Holding force in contact'), BT.fmt(c.Fhalt, 'N'));
          c.anzeige(BT.T('Spannung / Leistung', 'Voltage / power'), BT.fmt(c.U, 'V') + ' / ' + BT.fmt(c.U * c.p.I, 'W'));
        },
      },
      {
        titel: 'Abschalten: Funke oder Freilaufdiode',
        beschreibung: 'Ein Haftmagnet hält eine Eisenplatte. Schalte ihn aus: Ohne Freilaufdiode bricht der Strom schlagartig ab – die Spule erzeugt eine Spannungsspitze von rund −1000 V, und am Schalter springt ein Funke. Mit Freilaufdiode klingt der Strom langsam ab, dafür lässt der Magnet die Platte etwas später los. <i>Zeitlupe 50×.</i>',
        viewBox: '0 0 800 500',
        regler: [
          { id: 'ein', label: 'Schalter', typ: 'schalter', wert: true, an: 'Ein', aus: 'Aus' },
          { id: 'diode', label: 'Freilaufdiode', typ: 'schalter', wert: true, an: 'eingebaut', aus: 'fehlt' },
        ],
        setup(c) {
          const s = c.svg;
          const L = 0.6, R = 24, U = 12, ZL = 50, R_FUNKE = 2000, I_AN = 0.4, I_AB = 0.15;
          Object.assign(c, { L, R, U, ZL, R_FUNKE, I_AN, I_AB, i: c.p.ein ? U / R : 0, u: 0, spitze: 0, haelt: !!c.p.ein, py: 0, tAus: null, verz: null });
          BT.zweipol(s, 'bat', 60, 130, 60, 300, { hilfeText: BT.T('Batterie 12 V für den Haftmagneten.', 'Battery 12 V for the holding magnet.') });
          BT.text(s, 36, 220, '12 V', 'beschr', 'end');
          BT.draht(s, [[60, 130], [60, 60], [110, 60]]);
          c.schalter = BT.zweipol(s, 'schalter', 110, 60, 190, 60, { halb: 22, hilfe: [BT.T('Schalter', 'Switch'), ''],
            hilfeText: () => BT.T(`Gerade ${c.p.ein ? 'geschlossen' : 'offen'}. Öffnet er ohne Freilaufdiode, springt hier ein Funke über.`, `Currently ${c.p.ein ? 'closed' : 'open'}. If it opens without a flyback diode, a spark jumps across here.`) }).g;
          c.funke = BT.el(s, 'path', { d: 'M 165 36 l 8 12 l -6 2 l 10 14 l -14 -10 l 6 -2 z', class: 'funke deko', opacity: 0 });
          BT.draht(s, [[190, 60], [420, 60], [420, 120]]);
          BT.knoten(s, 420, 90);
          BT.zweipol(s, 'L', 420, 120, 420, 300, { halb: 44, kern: 1, hilfe: [BT.T('Wicklung des Haftmagneten', 'Winding of the holding magnet'), ''],
            hilfeText: () => BT.T(`L = 0,6 H, R = 24 Ω, τ = L/R = 25 ms. Strom gerade ${BT.fmt(c.i, 'A')}; die Platte hält ab ${BT.fmt(I_AN, 'A')} und fällt unter ${BT.fmt(I_AB, 'A')} ab.`,
              `L = 0.6 H, R = 24 Ω, τ = L/R = 25 ms. Current right now ${BT.fmt(c.i, 'A')}; the plate is held from ${BT.fmt(I_AN, 'A')} and drops below ${BT.fmt(I_AB, 'A')}.`) });
          BT.text(s, 456, 205, 'L = 0,6 H', 'klein-beschr', 'start');
          BT.text(s, 456, 222, 'R = 24 Ω', 'klein-beschr', 'start');
          BT.knoten(s, 420, 330);
          BT.draht(s, [[420, 300], [420, 360], [60, 360], [60, 300]]);
          c.diodeG = BT.el(s, 'g');
          // Bild: Haftmagnet mit Eisenplatte
          const hx = 560;
          BT.hilfe(BT.el(s, 'rect', { x: hx, y: 110, width: 160, height: 56, rx: 4, class: 'metall' }), BT.T('Haftmagnet', 'Holding magnet'),
            () => BT.T(`Topfmagnet: Die Spule sitzt in einem Eisentopf, beide Pole liegen unten. Er hält die Platte, solange mindestens ${BT.fmt(I_AB, 'A')} fließen.`,
              `Pot magnet: the coil sits in an iron pot, both poles face downwards. It holds the plate as long as at least ${BT.fmt(I_AB, 'A')} flows.`));
          for (let k = 0; k < 2; k++) BT.el(s, 'rect', { x: hx + 22 + k * 86, y: 128, width: 30, height: 38, style: 'fill:#b45309' });
          BT.text(s, hx + 80, 100, BT.T('Haftmagnet', 'holding magnet'), 'klein-beschr');
          c.feld = BT.el(s, 'g', { class: 'deko' });
          for (const [a, b] of [[hx + 10, hx + 72], [hx + 88, hx + 150]]) BT.el(c.feld, 'path', { d: `M ${a} 166 C ${a} 186, ${b} 186, ${b} 166`, class: 'magnetlinie', 'stroke-dasharray': '5 4' });
          c.platte = BT.el(s, 'g');
          BT.el(c.platte, 'rect', { x: hx + 4, y: 168, width: 152, height: 14, class: 'metall', style: 'stroke:var(--draht);stroke-width:1.5' });
          BT.el(c.platte, 'line', { x1: hx + 80, y1: 182, x2: hx + 80, y2: 204, class: 'draht duenn' });
          BT.el(c.platte, 'rect', { x: hx + 60, y: 204, width: 40, height: 30, rx: 3, style: 'fill:var(--gedimmt)' });
          BT.text(c.platte, hx + 80, 224, '2 kg', 'klein-beschr').style.fill = 'var(--karte)';
          BT.hilfe(BT.treffer(c.platte, hx, 166, 160, 70), BT.T('Eisenplatte mit Last', 'Iron plate with load'),
            () => BT.T(c.haelt ? 'Wird vom Magneten gehalten.' : 'Ist abgefallen – der Spulenstrom war zu klein.', c.haelt ? 'Held by the magnet.' : 'Has dropped – the coil current was too small.'));
          BT.el(s, 'rect', { x: hx - 10, y: 300, width: 180, height: 8, class: 'metall' });
          c.zustand = BT.text(s, hx + 80, 336, '', 'beschr');
          c.fS = new BT.Fluss(s, 'M60,300 L60,360 L420,360 L420,300 L420,120 L420,60 L190,60 L110,60 L60,60 L60,130', 30);
          c.fD = new BT.Fluss(s, 'M420,90 L320,90 L320,330 L420,330 L420,300 L420,120 L420,90', 16);
          c.graph = new BT.Zeitgraph(s, { x: 80, y: 400, b: 680, h: 80, spanne: 4, ymin: -40, ymax: 15, ymaxText: '+15 V', yminText: '−40 V',
            titel: BT.T('Spule: Strom (als i·R) und Spannung', 'Coil: current (as i·R) and voltage'), kurven: [{ klasse: 'kurve1', name: 'i · R' }, { klasse: 'kurve2', name: 'u_Spule' }] });
        },
        aenderung(c, was) {
          c.schalter.setzen(c.p.ein);
          c.diodeG.remove(); c.diodeG = BT.el(c.svg, 'g');
          if (c.p.diode) {
            BT.draht(c.diodeG, [[420, 90], [320, 90], [320, 140]]);
            BT.zweipol(c.diodeG, 'D', 320, 280, 320, 140, { halb: 18, hilfe: [BT.T('Freilaufdiode', 'Flyback diode'), ''],
              hilfeText: BT.T('Liegt in Sperrrichtung parallel zur Wicklung: im Betrieb stromlos. Beim Abschalten übernimmt sie den Spulenstrom und begrenzt die Spannung auf etwa −0,7 V.', 'Reverse-biased in parallel with the winding: no current in normal operation. When switching off, it takes over the coil current and limits the voltage to about −0.7 V.') });
            BT.draht(c.diodeG, [[320, 280], [320, 330], [420, 330]]);
            BT.text(c.diodeG, 296, 205, BT.T('Freilauf-', 'flyback'), 'klein-beschr', 'end');
            BT.text(c.diodeG, 296, 221, BT.T('diode', 'diode'), 'klein-beschr', 'end');
          }
          if (was === 'ein') { if (!c.p.ein) { c.spitze = 0; c.tAus = c.t; c.verz = null; } }
        },
        update(c, dt) {
          const n = 40, h = dt / c.ZL / n;
          for (let k = 0; k < n; k++) {
            if (c.p.ein) { c.u = c.U; c.i += (c.U - c.R * c.i) / c.L * h; }
            else if (c.i > 1e-6) {
              const uSp = c.p.diode ? -0.7 : -c.R_FUNKE * c.i;
              c.u = uSp; c.i += (uSp - c.R * c.i) / c.L * h;
              if (c.i < 0) c.i = 0;
            } else { c.i = 0; c.u = 0; }
          }
          if (!c.p.ein && c.i <= 1e-6) c.u = 0;
          c.spitze = Math.min(c.spitze, c.u);
          if (c.i > c.I_AN) c.haelt = true;
          if (c.i < c.I_AB && c.haelt) { c.haelt = false; if (c.tAus != null) c.verz = (c.t - c.tAus) / c.ZL; }
          c.py += BT.clamp((c.haelt ? 0 : 66) - c.py, -400 * dt, 400 * dt);
          c.platte.setAttribute('transform', `translate(0,${c.py.toFixed(1)})`);
          c.feld.style.opacity = BT.clamp(c.i / 0.5, 0, 1).toFixed(2);
          c.funke.setAttribute('opacity', !c.p.ein && c.u < -50 ? (0.6 + 0.4 * Math.random()).toFixed(2) : 0);
          const v = BT.vAusStrom(c.i, 0.01);
          c.fS.setV(c.p.ein ? v : 0); c.fS.sichtbar(c.p.ein && c.i > 1e-4);
          c.fD.setV(!c.p.ein && c.p.diode ? v : 0); c.fD.sichtbar(!c.p.ein && c.p.diode && c.i > 1e-4);
          c.fS.step(dt); c.fD.step(dt);
          c.graph.add(c.t, [c.i * c.R, c.u]);
          BT.setText(c.zustand, c.haelt ? BT.T('Platte wird gehalten', 'plate is held') : BT.T('Platte abgefallen', 'plate has dropped'));
          c.anzeige(BT.T('Spulenstrom i', 'Coil current i'), BT.fmt(c.i, 'A'));
          c.anzeige(BT.T('Spannung an der Spule', 'Voltage across the coil'), BT.fmt(c.u, 'V'), c.u < -50);
          c.anzeige(BT.T('Letzte Abschaltspitze', 'Last switch-off spike'), c.spitze < -0.01 ? BT.fmt(c.spitze, 'V') : '–', c.spitze < -50);
          c.anzeige(BT.T('Platte', 'Plate'), c.haelt ? BT.T('gehalten', 'held') : BT.T('abgefallen', 'dropped'));
          c.anzeige(BT.T('Abfallverzögerung', 'Release delay'), c.verz == null ? '–' : BT.fmt(c.verz, 's'));
          c.anzeige(BT.T('Gespeicherte Energie ½·L·i²', 'Stored energy ½·L·i²'), BT.fmt(0.5 * c.L * c.i * c.i, 'J'));
        },
      },
    ],
  });
})();
