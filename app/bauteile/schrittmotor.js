/* Bauteil: Schrittmotor (bipolar, Hybrid, 200 Schritte je Umdrehung) */
(() => {
  const ZAEHNE = 50;        // Polpaare des Hybridläufers: 50 × 4 Vollschritte = 200 Schritte je Umdrehung
  const TH = 0.4;           // Haltemoment in N·m (NEMA 17, Nennstrom)
  const J = 3e-5;           // Trägheitsmoment Läufer + Last in kg·m²
  const BV = 4e-3;          // Dämpfung in N·m·s/rad
  const FC = 500;           // Eckfrequenz (Vollschritte/s), ab der das Moment wegen der Wicklungsinduktivität sinkt
  const ZEITLUPE = 50;
  const ST = [200, 195];    // Mitte des Ständers
  const RA = 140, RI = 116, RP = 56, RR = 48;   // Ring außen/innen, Polspitze, Läufer
  const ROT = '#ef4444', GRUEN = '#16a34a';
  const POLE = [[90, 'A'], [270, 'A'], [0, 'B'], [180, 'B']];   // Winkel (mathematisch) und Spule
  const rad = (g) => g * Math.PI / 180;
  /** Winkel mit einer Nachkommastelle (ohne SI-Vorsatz, sonst würde aus 0,9° „900 m°“). */
  const grad = (v) => { const t = (Math.abs(v) < 0.05 ? 0 : v).toFixed(1).replace('-', '−'); return (BT.sprache === 'en' ? t : t.replace('.', ',')) + '°'; };
  const xy = (r, a) => [ST[0] + r * Math.cos(a), ST[1] - r * Math.sin(a)];

  BT.register({
    id: 'schrittmotor', name: 'Schrittmotor',
    kurz: 'Dreht nicht einfach, sondern springt: Jeder Takt am Treiber schiebt den Läufer um genau einen Schritt weiter – 200 Schritte für eine Umdrehung.',
    suchwoerter: ['schrittmotor', 'stepper', 'stepper motor', 'nema 17', 'nema17', 'a4988', 'drv8825', 'tmc2209', 'vollschritt', 'halbschritt', 'mikroschritt', 'microstepping', 'schrittverlust', 'haltemoment', '1,8°', '3d-drucker', 'cnc', 'bipolar', 'unipolar', '28byj-48'],
    symbol(svg) {
      BT.draht(svg, [[80, 4], [80, 22]]);
      BT.draht(svg, [[80, 78], [80, 96]]);
      BT.maschineSym(svg, 80, 50, 28, 'M');
      // Schrittmotor: Rechteckimpulse im Kreis (zum Symbol gehörig, relativ zur Mitte)
      BT.el(svg, 'path', { d: 'M 66 72 L 66 64 L 73 64 L 73 72 L 80 72 L 80 64 L 87 64 L 87 72 L 94 72', class: 'draht duenn', fill: 'none' });
    },
    abschnitte: {
      aufbau: `
        <p>Ein Schrittmotor hat – wie ein <a href="#bldc">bürstenloser Motor</a> – die Wicklungen im feststehenden <b>Ständer</b> und einen Läufer mit <b>Dauermagnet</b>; Bürsten und Kommutator gibt es nicht. Beim verbreiteten <b>Hybrid-Schrittmotor</b> (z. B. Baugröße NEMA 17 in 3D-Druckern) sitzt ein axial magnetisierter Ringmagnet zwischen zwei gezahnten Eisenscheiben: Die eine Scheibe ist ein Nordpol, die andere ein Südpol, beide haben je <b>50 Zähne</b> und sind um einen halben Zahn gegeneinander versetzt.</p>
        <p>Der Ständer hat acht Polschuhe, die ebenfalls fein gezahnt sind. Auf ihnen liegen zwei Wicklungen, <b>Phase A</b> und <b>Phase B</b>. Beim <b>bipolaren</b> Motor hat jede Phase zwei Anschlüsse (vier Drähte insgesamt); der Treiber muss den Strom in jeder Phase umpolen können und enthält dazu je eine <a href="#hbruecke">H-Brücke</a>. <b>Unipolare</b> Motoren (z. B. der kleine 28BYJ-48 mit Getriebe) haben eine Mittelanzapfung an jeder Wicklung und kommen mit einfachen Transistorschaltern aus, nutzen das Kupfer aber nur zur Hälfte.</p>
        <p>Die Animation zeigt den Ständer vereinfacht mit vier Polen und einem zweipoligen Läufer: Ein Schritt ist dort 90° (Vollschritt) bzw. 45° (Halbschritt). Im echten Motor mit 50 Zähnen ist derselbe Vorgang 50-mal feiner – ein Vollschritt sind dann 360° / 200 = <b>1,8°</b>.</p>`,
      funktion: `
        <p>Fließt Strom durch eine Phase, werden ihre Pole zu Elektromagneten: oben ein Südpol, unten ein Nordpol (oder umgekehrt, je nach Stromrichtung). Der Dauermagnet des Läufers dreht sich so, dass sein Nordpol zum Südpol des Ständers zeigt, und <b>rastet dort ein</b>. Schaltet der Treiber auf die nächste Stromkombination, wandert das Ständerfeld um einen Schritt weiter, und der Läufer folgt.</p>
        <ul>
          <li><b>Vollschritt</b>: Beide Phasen sind immer bestromt, die Stromrichtungen wechseln reihum (+A +B, −A +B, −A −B, +A −B). Das Feld steht jeweils zwischen zwei Polen – 4 Schritte je Feldumdrehung, 200 Schritte je Wellenumdrehung, volles Drehmoment.</li>
          <li><b>Halbschritt</b>: Zwischen zwei Vollschritten wird eine Phase kurz abgeschaltet; das Feld steht dann genau auf einem Pol. 8 Schritte je Feldumdrehung, 400 je Umdrehung (0,9°), ruhigerer Lauf.</li>
          <li><b>Mikroschritt</b>: Der Treiber stellt die beiden Phasenströme sinus- und kosinusförmig in feinen Stufen ein (A4988 bis 1/16, TMC2209 bis 1/256). Das Feld dreht fast stufenlos – sehr leise, aber das Moment je Mikroschritt ist klein.</li>
        </ul>
        <p>Der Treiber <b>A4988</b> macht das alles selbst: Er bekommt vom <a href="#mikrocontroller">Mikrocontroller</a> nur einen Takt an <b>STEP</b> (jede steigende Flanke = ein Schritt) und die Richtung an <b>DIR</b>. Die Eingänge MS1 bis MS3 wählen Voll-, Halb- oder Mikroschritt. Den Phasenstrom regelt er mit PWM auf einen einstellbaren Wert (Poti auf der Platine) – deshalb darf die Versorgungsspannung viel höher sein als die Nennspannung der Wicklung.</p>
        <p>Ein Schrittmotor läuft <b>ohne Rückmeldung</b> (<i>open loop</i>): Die Steuerung zählt einfach die Takte und „weiß“ dadurch, wo der Läufer steht. Das stimmt aber nur, solange er jedem Schritt folgt. Ist die Last zu groß oder die Schrittfrequenz zu hoch, reißt der Läufer ab und bleibt zurück – <b>Schrittverlust</b>. Bei hoher Frequenz kommt hinzu, dass der Strom in der Wicklungs-<a href="#spule">Induktivität</a> nicht mehr schnell genug ansteigt; das verfügbare Drehmoment sinkt.</p>
        <p class="merke">Ein Schrittmotor <b>merkt nicht</b>, wenn er Schritte verliert – die Position ist danach falsch, und die Steuerung arbeitet mit einem Fehler weiter (beim 3D-Drucker: verschobene Schichten). Abhilfe: Drehzahl langsam hochfahren (<b>Rampe</b>), Strom richtig einstellen, nicht im Resonanzbereich laufen, Mikroschritt nutzen – oder einen Endschalter für eine Referenzfahrt.</p>`,
      formeln: `
        <span class="formel">Schrittwinkel α = 360° / (Schritte je Umdrehung) &nbsp;&nbsp; 1,8° bei 200 Schritten, 0,9° im Halbschritt</span>
        <span class="formel">Winkel φ = Anzahl der Schritte · α</span>
        <span class="formel">n = f<sub>Schritt</sub> · α / 360° · 60 &nbsp;&nbsp; (Drehzahl in U/min; 1000 Vollschritte/s → 300 U/min)</span>
        <span class="formel">M(θ) = M<sub>H</sub> · sin(θ<sub>Feld</sub> − θ<sub>Läufer</sub>) &nbsp;&nbsp; (elektrischer Winkel θ = 50 · mechanischer Winkel)</span>
        <span class="formel">i<sub>A</sub> = I · cos θ<sub>Feld</sub>, &nbsp; i<sub>B</sub> = I · sin θ<sub>Feld</sub> &nbsp;&nbsp; (Mikroschritt-Ströme des Treibers)</span>
        <table>
          <tr><th>Kennwert</th><th>NEMA 17 (z. B. 17HS4401)</th><th>NEMA 23</th><th>28BYJ-48 (unipolar, mit Getriebe)</th></tr>
          <tr><td>Schritte je Umdrehung</td><td>200 (1,8°)</td><td>200 (1,8°)</td><td>32 × Getriebe ≈ 64 → ≈ 2048 an der Welle</td></tr>
          <tr><td>Nennstrom je Phase</td><td>≈ 1,7 A</td><td>≈ 2,8 … 4 A</td><td>≈ 0,1 … 0,2 A (5 V)</td></tr>
          <tr><td>Wicklungswiderstand</td><td>≈ 1,5 Ω</td><td>≈ 0,5 … 1 Ω</td><td>≈ 50 Ω</td></tr>
          <tr><td>Haltemoment</td><td>≈ 0,4 N·m</td><td>≈ 1 … 3 N·m</td><td>≈ 0,03 N·m (nach Getriebe)</td></tr>
          <tr><td>Treiber</td><td>A4988, DRV8825, TMC2209</td><td>TB6600, DM542</td><td>ULN2003</td></tr>
        </table>
        <table>
          <tr><th>Kennwert A4988</th><th>Wert</th></tr>
          <tr><td>Motorspannung V<sub>MOT</sub></td><td>8 … 35 V</td></tr>
          <tr><td>Phasenstrom</td><td>bis ≈ 1 A ohne, bis 2 A mit Kühlung</td></tr>
          <tr><td>Schrittarten</td><td>voll, ½, ¼, ⅛, 1/16 (MS1 … MS3)</td></tr>
          <tr><td>STEP-Impuls</td><td>mindestens 1 µs high und 1 µs low</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: Haltemoment 0,4 N·m, Trägheitsmoment 30 g·cm², Moment sinkt oberhalb von etwa 500 Vollschritten/s. Die Zeit läuft 50-mal langsamer; die Anzeige des Läufers ist das vereinfachte Vierpol-Modell, die Wellenanzeige zeigt den echten Winkel.</p>`,
      anwendungen: `
        <ul>
          <li><b>3D-Drucker und CNC-Fräsen</b>: je ein NEMA-17- oder NEMA-23-Motor pro Achse, angesteuert über A4988, DRV8825 oder TMC-Treiber</li>
          <li><b>Drucker und Scanner</b>: Papiervorschub, Druckkopf und Scanschlitten</li>
          <li><b>Kameras und Teleskope</b>: Fokus, Zoom und Nachführung</li>
          <li><b>Lüftungsklappen</b> und Drosselklappen im Auto, Zeigerinstrumente im Tacho</li>
          <li><b>Plotter, Laserschneider, Wickelmaschinen</b> – überall, wo eine Position ohne Sensor genau angefahren werden soll</li>
          <li><b>Bastelprojekte</b>: der billige 28BYJ-48 mit ULN2003-Platine für Uhren, Drehteller und Rollos</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> erzeugt die STEP-Takte und die Rampe (langsam anfahren und abbremsen) und zählt die Position mit.</li>
          <li><b>Mit <a href="#hbruecke">H-Brücke</a>:</b> Jede Phase eines bipolaren Motors braucht eine eigene Brücke – ein Treiber-IC wie der A4988 enthält zwei davon plus Stromregelung.</li>
          <li><b>Mit <a href="#elko">Elko</a>:</b> Mindestens 47 … 100 µF direkt an V<sub>MOT</sub>. Ohne ihn erzeugen die Leitungsinduktivitäten beim Schalten Spannungsspitzen, die den Treiber zerstören können.</li>
          <li><b>Mit <a href="#potentiometer">Potentiometer</a> bzw. <a href="#trimmer">Trimmer</a>:</b> Auf der Treiberplatine stellt er die Referenzspannung und damit den Phasenstrom ein.</li>
          <li><b>Mit <a href="#taster">Taster</a> oder <a href="#reedkontakt">Reedkontakt</a>:</b> als Endschalter für die Referenzfahrt beim Einschalten, weil der Motor selbst seine Lage nicht kennt.</li>
          <li><b>Mit <a href="#servomotor">Servomotor</a>:</b> der Gegenentwurf mit Rückmeldung – er korrigiert Abweichungen selbst, braucht dafür aber einen Sensor.</li>
          <li><b>Mit <a href="#spule">Spule</a>:</b> Jede Phase ist eine Induktivität; deshalb steigt der Strom bei hoher Schrittfrequenz nicht mehr voll an, und das Moment sinkt.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Schritt für Schritt – und was bei zu hoher Frequenz passiert',
      beschreibung: 'Der Treiber A4988 bestromt die Spulen A und B nacheinander; der Magnetläufer rastet beim Ständerfeld (gestrichelter Pfeil) ein. Wähle Voll- oder Halbschritt, Richtung, Schrittfrequenz und Last. Wird die Frequenz zu hoch oder die Last zu groß, kann der Läufer nicht mehr folgen: Er verliert Schritte, obwohl der Treiber weiter zählt. Das Bild zeigt ein vereinfachtes Modell mit 90° je Vollschritt; die Wellenanzeige unten links zeigt den echten Winkel (1,8° je Vollschritt). Die Zeit läuft 50-mal langsamer.',
      viewBox: '0 0 800 500',
      regler: [
        { id: 'lauf', label: 'Takt an STEP', typ: 'schalter', wert: true, an: 'läuft', aus: 'angehalten' },
        { id: 'modus', label: 'Schrittart (MS1)', typ: 'auswahl', wert: 'voll', optionen: [['voll', 'Vollschritt (1,8°)'], ['halb', 'Halbschritt (0,9°)']] },
        { id: 'dir', label: 'Richtung (DIR)', typ: 'schalter', wert: true, an: 'im Uhrzeigersinn', aus: 'gegen den Uhrzeigersinn' },
        { id: 'f', label: 'Schrittfrequenz', min: 20, max: 1500, schritt: 10, wert: 150, format: (v) => Math.round(v) + ' Hz', aktivWenn: (p) => p.lauf },
        { id: 'ML', label: 'Lastmoment', min: 0, max: 0.35, schritt: 0.01, wert: 0.05, format: (v) => BT.fmt(v, 'N·m') },
        { id: 'neu', label: 'Position', typ: 'knopf', text: 'neu ausrichten (Referenzfahrt)' },
      ],
      setup(c) {
        const s = c.svg;
        c.k = 0; c.tn = 0; c.w = 0; c.befohlen = 0; c.iA = c.iB = Math.SQRT1_2;
        c.th = rad(45) / ZAEHNE;   // mechanischer Winkel der Welle
        // Ständerring und Pole
        const d = (r) => `M ${ST[0] - r} ${ST[1]} A ${r} ${r} 0 1 0 ${ST[0] + r} ${ST[1]} A ${r} ${r} 0 1 0 ${ST[0] - r} ${ST[1]} Z`;
        const ring = BT.el(s, 'path', { d: d(RA) + ' ' + d(RI), class: 'metall', 'fill-rule': 'evenodd', style: 'opacity:.8' });
        BT.hilfe(ring, BT.T('Ständer (Stator)', 'Stator'), BT.T('Feststehendes Eisenblechpaket mit den Polen. Es trägt die Spulen und führt das Magnetfeld. Im echten Motor sind die Polschuhe fein gezahnt.', 'Stationary laminated iron core carrying the poles and coils and guiding the magnetic field. In a real motor the pole shoes have fine teeth.'));
        c.spulen = []; c.polText = [];
        for (const [a, ph] of POLE) {
          const g = BT.el(s, 'g', { transform: `rotate(${-a} ${ST[0]} ${ST[1]})` });
          BT.el(g, 'rect', { x: ST[0] + RP, y: ST[1] - 18, width: RI - RP + 4, height: 36, class: 'metall', style: 'stroke:var(--draht);stroke-width:1' });
          const sp = BT.el(g, 'rect', { x: ST[0] + 79, y: ST[1] - 27, width: 31, height: 54, rx: 4, style: 'fill:#b45309;stroke:var(--draht);stroke-width:1.2' });
          for (let i = 0; i < 5; i++) BT.el(g, 'path', { d: `M ${ST[0] + 83 + i * 5.8} ${ST[1] - 27} L ${ST[0] + 83 + i * 5.8} ${ST[1] + 27}`, class: 'deko', style: 'stroke:#7c2d12;stroke-width:1' });
          BT.hilfe(sp, BT.T(`Spule ${ph}`, `Coil ${ph}`), () => {
            const i = ph === 'A' ? c.iA : c.iB;
            return BT.T(`Teil der Phase ${ph}. Strom gerade ${Math.round(100 * i)} % von I_max${Math.abs(i) < 0.01 ? ' – stromlos' : ''}. Die beiden gegenüberliegenden Spulen einer Phase sind in Reihe geschaltet und machen ihre Pole zu entgegengesetzten Magnetpolen.`,
              `Part of phase ${ph}. Current right now ${Math.round(100 * i)} % of I_max${Math.abs(i) < 0.01 ? ' – no current' : ''}. The two opposite coils of a phase are connected in series and turn their poles into opposite magnetic poles.`);
          });
          c.spulen.push({ el: sp, a, ph });
          const [tx, ty] = xy(64, rad(a));
          c.polText.push(BT.text(s, tx + (a === 0 ? 2 : a === 180 ? -2 : 0), ty + 5, '', 'beschr'));
        }
        BT.text(s, ST[0], ST[1] - RA - 10, 'Spule A', 'klein-beschr');
        BT.text(s, ST[0], ST[1] + RA + 20, 'Spule A', 'klein-beschr');
        BT.text(s, ST[0] + RA + 8, ST[1] + 4, 'Spule B', 'klein-beschr', 'start');
        BT.text(s, ST[0] - RA - 8, ST[1] + 4, 'Spule B', 'klein-beschr', 'end');
        // Läufer (Dauermagnet) – zwei Hälften, werden in update gedreht
        c.laeufer = BT.el(s, 'g');
        c.nHaelfte = BT.el(c.laeufer, 'path', { d: `M ${ST[0]} ${ST[1] - RR} A ${RR} ${RR} 0 0 1 ${ST[0]} ${ST[1] + RR} Z`, style: `fill:${ROT};opacity:.85` });
        c.sHaelfte = BT.el(c.laeufer, 'path', { d: `M ${ST[0]} ${ST[1] + RR} A ${RR} ${RR} 0 0 1 ${ST[0]} ${ST[1] - RR} Z`, style: `fill:${GRUEN};opacity:.85` });
        BT.hilfe(c.laeufer, BT.T('Läufer (Dauermagnet)', 'Rotor (permanent magnet)'), () => BT.T(`Sein Nordpol (rot) dreht sich zum Südpol des Ständerfelds. Abstand zum Feld gerade ${Math.round(c.nachlauf || 0)}° (elektrisch). Über 90° kann das Moment die Last nicht mehr halten, über 180° springt der Läufer in die nächste Rastlage – Schrittverlust.`,
          `Its north pole (red) turns towards the south pole of the stator field. Lag behind the field right now ${Math.round(c.nachlauf || 0)}° (electrical). Above 90° the torque can no longer hold the load, above 180° the rotor jumps to the next detent position – a lost step.`));
        c.nT = BT.text(s, 0, 0, 'N', 'beschr'); c.sT = BT.text(s, 0, 0, 'S', 'beschr');
        c.nT.style.fill = c.sT.style.fill = '#fff';
        c.feldLinie = BT.el(s, 'path', { class: 'magnetlinie deko', 'stroke-dasharray': '6 4', style: 'stroke-width:2.5' });
        c.feldSpitze = BT.el(s, 'path', { class: 'deko', style: 'fill:var(--magnet)' });
        BT.el(s, 'circle', { cx: ST[0], cy: ST[1], r: 6, class: 'metall', style: 'stroke:var(--draht);stroke-width:1.5' });
        // Welle des echten Motors
        const W = [70, 440];
        BT.el(s, 'circle', { cx: W[0], cy: W[1], r: 38, class: 'flaeche' });
        for (let i = 0; i < 12; i++) {
          const a = rad(i * 30), r1 = i % 3 ? 32 : 28;
          BT.el(s, 'path', { d: `M ${(W[0] + r1 * Math.sin(a)).toFixed(1)} ${(W[1] - r1 * Math.cos(a)).toFixed(1)} L ${(W[0] + 37 * Math.sin(a)).toFixed(1)} ${(W[1] - 37 * Math.cos(a)).toFixed(1)}`, class: 'deko', style: 'stroke:var(--gedimmt);stroke-width:1.2' });
        }
        c.zeiger = BT.el(s, 'path', { class: 'deko', style: 'stroke:var(--akzent2);stroke-width:4;stroke-linecap:round' });
        BT.el(s, 'circle', { cx: W[0], cy: W[1], r: 4, style: 'fill:var(--draht)' });
        BT.hilfe(BT.treffer(s, W[0] - 40, W[1] - 40, 80, 80), BT.T('Welle des echten Motors', 'Shaft of the real motor'),
          () => BT.T(`Der echte Hybrid-Schrittmotor hat 50 Zähne: Ein Vollschritt sind 1,8°, ein Halbschritt 0,9°. Die Welle steht gerade bei ${grad(c.wWinkel || 0)}.`,
            `The real hybrid stepper has 50 teeth: one full step is 1.8°, one half step 0.9°. The shaft is currently at ${grad(c.wWinkel || 0)}.`));
        c.W = W;
        BT.text(s, 124, 426, 'Welle (200 Schritte je Umdrehung)', 'klein-beschr', 'start');
        c.wText = BT.text(s, 124, 448, '', 'beschr', 'start');
        c.status = BT.text(s, 124, 472, '', 'beschr', 'start');
        // Treiber A4988
        const b = BT.block(s, 500, 50, 130, 190, 'A4988', { step: ['links', 0.32], dir: ['links', 0.5], ms1: ['links', 0.68],
          a1: ['rechts', 0.25], a2: ['rechts', 0.4], b1: ['rechts', 0.6], b2: ['rechts', 0.75], vmot: ['unten', 0.3], gnd: ['unten', 0.7] },
        { titel: BT.T('Schrittmotortreiber A4988', 'Stepper driver A4988'), hilfeText: () => BT.T(`Enthält zwei H-Brücken und regelt die Ströme der Spulen A und B. Jede steigende Flanke an STEP schaltet einen Schritt weiter, DIR legt die Richtung fest, MS1 = ${c.p.modus === 'halb' ? '1: Halbschritt' : '0: Vollschritt'}. Gezählt: ${c.befohlen} Schritte.`,
          `Contains two H-bridges and regulates the currents of coils A and B. Every rising edge at STEP moves one step on, DIR sets the direction, MS1 = ${c.p.modus === 'halb' ? '1: half step' : '0: full step'}. Counted: ${c.befohlen} steps.`) });
        for (const [n, p] of [['STEP', b.step], ['DIR', b.dir], ['MS1', b.ms1]]) BT.text(s, p[0] + 8, p[1] + 5, n, 'klein-beschr', 'start');
        for (const [n, p] of [['1A', b.a1], ['1B', b.a2], ['2A', b.b1], ['2B', b.b2]]) BT.text(s, p[0] - 8, p[1] + 5, n, 'klein-beschr', 'end');
        BT.text(s, b.vmot[0], b.vmot[1] - 8, 'VMOT', 'klein-beschr');
        BT.text(s, b.gnd[0], b.gnd[1] - 8, 'GND', 'klein-beschr');
        c.sig = {};
        for (const [n, p] of [['step', b.step], ['dir', b.dir], ['ms1', b.ms1]]) {
          BT.draht(s, [[p[0] - 56, p[1]], p]);
          c.sig[n] = BT.text(s, p[0] - 62, p[1] + 5, '', 'klein-beschr', 'end');
        }
        BT.text(s, 432, 92, 'vom Mikrocontroller', 'klein-beschr', 'end');
        for (const [n, p] of [['Spule A (+)', b.a1], ['Spule A (−)', b.a2], ['Spule B (+)', b.b1], ['Spule B (−)', b.b2]]) {
          BT.draht(s, [p, [p[0] + 34, p[1]]]);
          BT.text(s, p[0] + 40, p[1] + 4, n, 'klein-beschr', 'start');
        }
        BT.draht(s, [b.vmot, [b.vmot[0], b.vmot[1] + 22]]);
        BT.text(s, b.vmot[0], b.vmot[1] + 38, 'V_MOT 12 V', 'klein-beschr');
        BT.draht(s, [b.gnd, [b.gnd[0], b.gnd[1] + 14]]);
        BT.masseSym(s, b.gnd[0], b.gnd[1] + 14);
        // Spulenströme
        c.graph = new BT.Zeitgraph(s, { x: 430, y: 316, b: 350, h: 76, spanne: 4, ymin: -1.2, ymax: 1.2, ymaxText: '+1,2', yminText: '−1,2',
          titel: BT.T('Spulenströme (Anteil von I_max)', 'Coil currents (share of I_max)'),
          kurven: [{ klasse: 'kurve1', name: 'i_A' }, { klasse: 'kurve2', name: 'i_B' }],
          hilfe: BT.T('Ströme in Spule A und B, wie sie der A4988 einstellt. Im Vollschritt fließen in beiden Phasen je 71 % (Feld zwischen den Polen), im Halbschritt abwechselnd 100 %, 71 % und 0 %. Die Zeit läuft 50-mal langsamer.',
            'Currents in coils A and B as set by the A4988. In full step both phases carry 71 % (field between the poles), in half step alternately 100 %, 71 % and 0 %. Time runs 50 times slower.') });
        // Schrittfolge-Tabelle
        c.tabelle = BT.el(s, 'g');
        c.tabMarke = BT.el(c.tabelle, 'rect', { y: 418, width: 36, height: 62, rx: 5, class: 'deko', style: 'fill:var(--akzent-hell);stroke:var(--akzent)' });
        BT.hilfe(BT.treffer(c.tabelle, 430, 412, 350, 72), BT.T('Schrittfolge', 'Step sequence'), () => BT.T(`Ströme in A und B für jeden Schritt (in % von I_max). Markiert ist der Schritt, den der Treiber gerade ausgibt. ${c.p.dir ? 'Im Uhrzeigersinn' : 'Gegen den Uhrzeigersinn'} läuft er die Spalten ${c.p.dir ? 'von rechts nach links' : 'von links nach rechts'} ab.`,
          `Currents in A and B for each step (in % of I_max). The step the driver is outputting right now is highlighted. ${c.p.dir ? 'Clockwise' : 'Anticlockwise'} it runs through the columns ${c.p.dir ? 'from right to left' : 'from left to right'}.`));
        BT.text(c.tabelle, 430, 433, 'Schritt', 'klein-beschr', 'start');
        BT.text(c.tabelle, 430, 454, 'i_A', 'klein-beschr', 'start');
        BT.text(c.tabelle, 430, 475, 'i_B', 'klein-beschr', 'start');
        c.zellen = [];
        for (let j = 0; j < 8; j++) c.zellen.push([433, 454, 475].map(y => BT.text(c.tabelle, 0, y, '', 'klein-beschr')));
      },
      aenderung(c, was) {
        if (was === 'neu') {
          // Referenzfahrt: Läufer wieder in die Rastlage des aktuellen Feldes, Zähler auf null
          c.k = 0; c.befohlen = 0; c.w = 0; c.th = rad(45) / ZAEHNE;
        }
        if (was === 'modus') {
          // Feldwinkel beibehalten, Schrittzähler auf die neue Schrittweite umrechnen
          const feld = c.feldWinkel || 45;
          c.k = c.p.modus === 'halb' ? Math.round((feld - 45) / 45) : Math.round((feld - 45) / 90);
        }
        // Tabelle der Schrittfolge
        const halb = c.p.modus === 'halb', n = halb ? 8 : 4, bw = halb ? 37 : 64;
        c.zellen.forEach((z, j) => {
          const x = 478 + bw * (j + 0.5);
          z.forEach(t => t.setAttribute('x', x.toFixed(1)));
          const f = rad(45 + j * (halb ? 45 : 90));
          const pr = (v) => { const p = Math.round(100 * v); return p === 0 ? '0' : (p > 0 ? '+' : '−') + Math.abs(p); };
          BT.setText(z[0], j < n ? String(j + 1) : '');
          BT.setText(z[1], j < n ? pr(Math.cos(f)) : '');
          BT.setText(z[2], j < n ? pr(Math.sin(f)) : '');
        });
        c.tabMarke.setAttribute('width', bw - 4);
        c.tabBreite = bw;
      },
      update(c, dt) {
        const halb = c.p.modus === 'halb';
        const schritt = halb ? 45 : 90;                       // Schritt im Modell (elektrischer Winkel)
        const f = c.p.f, fVoll = f * schritt / 90;
        const g = 1 / Math.sqrt(1 + (fVoll / FC) ** 2);       // Momentabfall durch die Induktivität
        const ML = c.p.ML;
        const tReal = dt / ZEITLUPE, n = Math.max(1, Math.ceil(tReal / 2e-5)), h = tReal / n;
        c.tReal = (c.tReal || 0);
        for (let i = 0; i < n; i++) {
          c.tReal += h;
          if (c.p.lauf && c.tReal >= c.tn) {
            c.k += c.p.dir ? -1 : 1; c.befohlen += 1;
            c.tn = c.tReal + 1 / f; c.puls = 0.06;
          }
          if (!c.p.lauf) c.tn = c.tReal;
          const feld = rad(45 + c.k * schritt);
          let net = TH * (c.p.lauf ? g : 1) * Math.sin(feld - ZAEHNE * c.th) - BV * c.w;
          if (Math.abs(c.w) < 1e-4 && Math.abs(net) <= ML) c.w = 0;
          else { net -= ML * Math.sign(c.w || net); c.w += net / J * h; }
          c.th += c.w * h;
        }
        c.puls = Math.max(0, (c.puls || 0) - dt);
        const feldG = 45 + c.k * schritt;
        c.feldWinkel = ((feldG % 360) + 360) % 360;
        const feld = rad(feldG), thE = ZAEHNE * c.th;
        c.iA = Math.cos(feld); c.iB = Math.sin(feld);
        if (Math.abs(c.iA) < 1e-9) c.iA = 0;
        if (Math.abs(c.iB) < 1e-9) c.iB = 0;
        const verloren = Math.round((feld - thE) / (2 * Math.PI)) * (halb ? 8 : 4);
        c.nachlauf = ((feld - thE) * 180 / Math.PI) - verloren * schritt;
        c.verloren = verloren;
        // Läufer und Feld zeichnen
        c.laeufer.setAttribute('transform', `rotate(${(-thE * 180 / Math.PI).toFixed(2)} ${ST[0]} ${ST[1]})`);
        const [nx, ny] = xy(26, thE), [sx, sy] = xy(26, thE + Math.PI);
        c.nT.setAttribute('x', nx.toFixed(1)); c.nT.setAttribute('y', (ny + 5).toFixed(1));
        c.sT.setAttribute('x', sx.toFixed(1)); c.sT.setAttribute('y', (sy + 5).toFixed(1));
        const [fx, fy] = xy(RP - 4, feld), [bx, by] = xy(RP - 16, feld);
        const ux = Math.cos(feld), uy = -Math.sin(feld);
        c.feldLinie.setAttribute('d', `M ${ST[0]} ${ST[1]} L ${bx.toFixed(1)} ${by.toFixed(1)}`);
        c.feldSpitze.setAttribute('d', `M ${fx.toFixed(1)} ${fy.toFixed(1)} L ${(bx - uy * 6).toFixed(1)} ${(by + ux * 6).toFixed(1)} L ${(bx + uy * 6).toFixed(1)} ${(by - ux * 6).toFixed(1)} Z`);
        // Pole: Projektion des Feldes auf die Polachse → Südpol (zieht den Nordpol des Läufers an) oder Nordpol
        c.spulen.forEach((sp, i) => {
          const strom = sp.ph === 'A' ? c.iA : c.iB;
          const p = Math.cos(feld - rad(sp.a));
          sp.el.style.filter = Math.abs(strom) > 0.01 ? `drop-shadow(0 0 ${(3 + 5 * Math.abs(strom)).toFixed(1)}px #f59e0b)` : 'none';
          sp.el.style.opacity = Math.abs(strom) > 0.01 ? 1 : 0.45;
          const t = c.polText[i];
          BT.setText(t, Math.abs(p) < 0.05 ? '' : p > 0 ? 'S' : 'N');
          t.style.fill = p > 0 ? GRUEN : ROT;
          t.style.opacity = (0.35 + 0.65 * Math.abs(p)).toFixed(2);
        });
        // Welle
        c.wWinkel = ((c.th * 180 / Math.PI) % 360 + 360) % 360;
        const wa = Math.PI / 2 + c.th - rad(45) / ZAEHNE;   // Zeiger startet oben und dreht wie der Läufer
        c.zeiger.setAttribute('d', `M ${c.W[0]} ${c.W[1]} L ${(c.W[0] + 30 * Math.cos(wa)).toFixed(1)} ${(c.W[1] - 30 * Math.sin(wa)).toFixed(1)}`);
        const alpha = halb ? 0.9 : 1.8;
        c.sollWinkel = -c.k * alpha;                                      // im Uhrzeigersinn positiv
        c.istWinkel = -(thE - rad(45)) / rad(schritt) * alpha;
        const w1 = grad;
        BT.setText(c.wText, BT.T(`Soll ${w1(c.sollWinkel)} · Ist ${w1(c.istWinkel)}`, `target ${w1(c.sollWinkel)} · actual ${w1(c.istWinkel)}`));
        const fehler = verloren !== 0 && c.befohlen > 0;
        BT.setText(c.status, fehler ? BT.T(`⚠ Schrittverlust: ${Math.abs(verloren)} Schritte fehlen`, `⚠ Step loss: ${Math.abs(verloren)} steps missing`)
          : c.p.lauf ? BT.T('Läufer folgt jedem Schritt', 'rotor follows every step') : BT.T('Läufer wird festgehalten (Haltemoment)', 'rotor is held in place (holding torque)'));
        c.status.style.fill = fehler ? ROT : '';
        // Signale am Treiber
        BT.setText(c.sig.step, c.p.lauf ? (c.puls > 0 ? BT.T('Takt ⎍', 'pulse ⎍') : Math.round(f) + ' Hz') : '0 Hz');
        c.sig.step.style.fill = c.puls > 0 ? 'var(--akzent2)' : '';
        BT.setText(c.sig.dir, c.p.dir ? '1' : '0');
        BT.setText(c.sig.ms1, halb ? '1' : '0');
        // Tabelle: aktuelle Spalte markieren
        const nT = halb ? 8 : 4;
        const j = ((Math.round((feldG - 45) / schritt) % nT) + nT) % nT;
        c.tabMarke.setAttribute('x', (478 + c.tabBreite * j + 2).toFixed(1));
        c.graph.add(c.t, [c.iA, c.iB]);
        const n0 = fVoll * 1.8 / 360 * 60;
        c.anzeige(BT.T('STEP-Takte gezählt', 'STEP pulses counted'), String(c.befohlen));
        c.anzeige(BT.T('Winkel je Schritt', 'Angle per step'), BT.T(halb ? '0,9°' : '1,8°', halb ? '0.9°' : '1.8°'));
        c.anzeige(BT.T('Sollwinkel / Istwinkel', 'Target / actual angle'), w1(c.sollWinkel) + ' / ' + w1(c.istWinkel), fehler);
        c.anzeige(BT.T('Verlorene Schritte', 'Lost steps'), String(Math.abs(verloren)), fehler);
        c.anzeige(BT.T('Drehzahl bei dieser Frequenz', 'Speed at this frequency'), c.p.lauf ? BT.T(BT.fmt(n0, 'U/min'), BT.fmt(n0, 'rpm')) : '0');
        c.anzeige(BT.T('Verfügbares Moment', 'Available torque'), BT.fmt(TH * (c.p.lauf ? g : 1), 'N·m'), TH * g < ML);
        c.anzeige(BT.T('Nachlauf hinter dem Feld', 'Lag behind the field'), Math.round(c.nachlauf) + '° ' + BT.T('elektr.', 'el.'));
      },
    }],
  });
})();
