/* Bauteil: Gleichstrommotor (Bürstenmotor mit Dauermagnet) */
(() => {
  const RA = 1.5;          // Ankerwiderstand in Ω
  const KM = 0.02;         // Motorkonstante in V·s/rad = N·m/A
  const J = 4e-5;          // Trägheitsmoment Läufer + Last in kg·m²
  const BV = 2e-6;         // geschwindigkeitsabhängige Reibung in N·m·s/rad
  const MR = 0.004;        // Reibmoment der Lager und Bürsten in N·m
  const ZEITLUPE = 100;    // der Läufer dreht in der Animation 100-mal langsamer
  const C = [200, 150];    // Mitte des Querschnitts
  const RL = 82, RW = 64;  // Läuferradius, Radius der Leiter
  const K = [500, 92];    // Mitte des Kommutators (vergrößert)
  const RK = 30;           // Kommutatorradius
  const SPALT = 14;        // halbe Lücke zwischen den Lamellen in Grad
  const FARBE_A = '#f59e0b', FARBE_B = '#8b5cf6';

  /** Kreisbogen (für die Kommutatorlamellen) um (cx, cy), Winkel in Grad, Bildschirmrichtung. */
  const bogen = (cx, cy, r, a1, a2) => {
    const p = (a) => [(cx + r * Math.cos(a * Math.PI / 180)).toFixed(2), (cy + r * Math.sin(a * Math.PI / 180)).toFixed(2)];
    const [x1, y1] = p(a1), [x2, y2] = p(a2);
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };

  /** Pfeil als Linie und Spitze; setze(x1, y1, x2, y2) verschiebt ihn. */
  function kraftPfeil(g, farbe) {
    const linie = BT.el(g, 'path', { class: 'deko', style: `stroke:${farbe};stroke-width:3;fill:none` });
    const spitze = BT.el(g, 'path', { class: 'deko', style: `fill:${farbe}` });
    return (x1, y1, x2, y2) => {
      const l = Math.hypot(x2 - x1, y2 - y1);
      if (l < 4) { linie.setAttribute('d', ''); spitze.setAttribute('d', ''); return; }
      const ux = (x2 - x1) / l, uy = (y2 - y1) / l, bx = x2 - ux * 10, by = y2 - uy * 10;
      linie.setAttribute('d', `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)}`);
      spitze.setAttribute('d', `M ${x2.toFixed(1)} ${y2.toFixed(1)} L ${(bx - uy * 5).toFixed(1)} ${(by + ux * 5).toFixed(1)} L ${(bx + uy * 5).toFixed(1)} ${(by - ux * 5).toFixed(1)} Z`);
    };
  }

  BT.register({
    id: 'gleichstrommotor', name: 'Gleichstrommotor',
    kurz: 'Strom im Magnetfeld erzeugt Kraft: Der Kommutator polt die Wicklung im richtigen Moment um, damit sich der Läufer immer weiterdreht.',
    suchwoerter: ['gleichstrommotor', 'dc-motor', 'dc motor', 'bürstenmotor', 'kommutator', 'bürste', 'kohlebürste', 'anker', 'läufer', 'rotor', 'stator', 'dauermagnet', 'gegen-emk', 'gegenspannung', 'anlaufstrom', 'drehmoment', 'drehzahl', 'motorkonstante', 'lorentzkraft', 'elektromotor'],
    symbol(svg) {
      BT.draht(svg, [[80, 4], [80, 22]]);
      BT.draht(svg, [[80, 78], [80, 96]]);
      BT.maschineSym(svg, 80, 50, 28, 'M', { gleich: true });
    },
    abschnitte: {
      aufbau: `
        <p>Ein Gleichstrommotor besteht aus einem feststehenden Teil, dem <b>Ständer</b> (<i>Stator</i>), und einem drehbaren Teil, dem <b>Läufer</b> (<i>Rotor</i>, beim Gleichstrommotor auch <b>Anker</b> genannt). Bei kleinen Motoren erzeugen zwei gebogene <b>Dauermagnete</b> im Gehäuse das Magnetfeld; das Gehäuse aus Stahlblech schließt den magnetischen Kreis außen herum. Große Motoren haben statt der Magnete <b>Feldwicklungen</b>.</p>
        <p>Der Läufer ist ein Paket aus dünnen, gegeneinander isolierten Eisenblechen (das verringert Wirbelströme) mit Nuten, in denen die <b>Ankerwicklung</b> aus Kupferlackdraht liegt. Kleine Motoren haben drei, größere sieben bis zwölf und mehr Spulen. Auf der Welle sitzt der <b>Kommutator</b> (<i>Stromwender</i>): ein Ring aus voneinander isolierten Kupfer-<b>Lamellen</b>, an die die Spulenenden angelötet sind.</p>
        <p>Zwei <b>Bürsten</b> – bei Spielzeugmotoren federnde Metallzungen, bei kräftigeren Motoren Klötze aus Graphit (<i>Kohlebürsten</i>) – drücken auf den Kommutator und führen den Strom von den Anschlussklemmen in die gerade passende Spule. Sie sind die Verschleißteile des Motors.</p>
        <ul>
          <li><b>Dauermagnet-Motor</b>: das Standardmodell für Spielzeug, Lüfter im Auto, Pumpen, Akkuwerkzeug</li>
          <li><b>Glockenankermotor</b>: Läufer ohne Eisen, nur eine freitragende Wicklung – sehr leicht, schnell und ruckfrei</li>
          <li><b>Reihenschlussmotor</b> (Universalmotor): Feldwicklung in Reihe zum Anker, läuft auch an Wechselspannung – Bohrmaschine, Staubsauger</li>
        </ul>`,
      funktion: `
        <p>Ein stromdurchflossener Leiter im Magnetfeld erfährt eine Kraft, die <b>Lorentzkraft</b> F = B · I · l. Sie steht senkrecht zur Feldrichtung und zur Stromrichtung. In der Animation fließt der Strom im rechten Leiter aus der Bildebene heraus (Punkt) und im linken hinein (Kreuz): Rechts wirkt die Kraft nach oben, links nach unten – zusammen ergeben sie ein <b>Drehmoment</b>, das den Läufer gegen den Uhrzeigersinn dreht.</p>
        <p>Nach einer halben Umdrehung wären die Leiter vertauscht, und das Drehmoment würde den Läufer zurückdrehen. Genau hier greift der <b>Kommutator</b> ein: In dem Moment, in dem die Spule senkrecht steht (in der <i>neutralen Zone</i>, wo sie kein Drehmoment erzeugt), wechseln die Lamellen unter den Bürsten. Damit kehrt sich die Stromrichtung in der Spule um – der Leiter, der gerade rechts ist, führt immer den Strom „heraus“. Das Drehmoment bleibt so immer gleich gerichtet.</p>
        <p>Dreht sich der Läufer, bewegen sich die Leiter durch das Magnetfeld, und es wird in ihnen eine Spannung induziert – der Motor ist zugleich ein <a href="#generator">Generator</a>. Diese <b>Gegenspannung</b> (<i>Gegen-EMK</i>, elektromotorische Kraft) E = k · ω wächst mit der Drehzahl und ist der angelegten Spannung entgegengerichtet. Für den Strom bleibt nur die Differenz: I = (U − E) / R<sub>A</sub>.</p>
        <p>Daraus folgt das ganze Verhalten des Motors:</p>
        <ul>
          <li><b>Anlauf</b>: Im Stillstand ist E = 0. Nur der kleine Wicklungswiderstand begrenzt den Strom – der <b>Anlaufstrom</b> ist fünf- bis zehnmal so groß wie der Betriebsstrom, das Anlaufmoment entsprechend hoch.</li>
          <li><b>Leerlauf</b>: Der Motor beschleunigt, bis E fast so groß ist wie U. Es fließt nur noch der kleine Strom, der die Reibung überwindet.</li>
          <li><b>Belastung</b>: Bremst die Last den Motor, sinkt E, der Strom steigt, und mit ihm das Drehmoment M = k · I – so lange, bis Motor- und Lastmoment gleich groß sind. Der Motor regelt sich also selbst.</li>
          <li><b>Blockieren</b>: Wird der Motor festgehalten, fließt dauerhaft der Anlaufstrom – die Wicklung wird schnell heiß.</li>
        </ul>
        <p class="merke">Die Drehzahl hängt vor allem von der <b>Spannung</b> ab (Leerlaufdrehzahl n<sub>0</sub> ≈ U / k), das Drehmoment vom <b>Strom</b> (M = k · I). Die <b>Drehrichtung</b> kehrt man um, indem man die Spannung umpolt – das macht eine <a href="#hbruecke">H-Brücke</a> elektronisch.</p>`,
      formeln: `
        <span class="formel">U = I · R<sub>A</sub> + E &nbsp;&nbsp; mit &nbsp; E = k · ω &nbsp;&nbsp; (Spannungsgleichung des Ankers)</span>
        <span class="formel">M = k · I &nbsp;&nbsp; (Drehmoment; k in N·m/A ist dieselbe Zahl wie k in V·s/rad)</span>
        <span class="formel">I<sub>Anlauf</sub> = U / R<sub>A</sub> &nbsp;&nbsp; M<sub>Anlauf</sub> = k · U / R<sub>A</sub></span>
        <span class="formel">ω<sub>0</sub> ≈ U / k &nbsp;&nbsp; n = ω · 60 / (2π) &nbsp;&nbsp; (Drehzahl in U/min)</span>
        <span class="formel">ω = (U − M · R<sub>A</sub> / k) / k &nbsp;&nbsp; (Drehzahl sinkt linear mit dem Lastmoment)</span>
        <span class="formel">P<sub>mech</sub> = M · ω &nbsp;&nbsp; η = P<sub>mech</sub> / (U · I)</span>
        <table>
          <tr><th>Kennwert</th><th>Spielzeugmotor (Bauform 130)</th><th>Bauform 380/385</th><th>Glockenanker 12 V (z. B. Faulhaber 2224)</th><th>Scheibenwischermotor 12 V</th></tr>
          <tr><td>Nennspannung</td><td>1,5 … 3 V</td><td>6 … 12 V</td><td>12 V</td><td>12 V</td></tr>
          <tr><td>Leerlaufdrehzahl</td><td>≈ 9000 … 12 000 U/min</td><td>≈ 12 000 … 16 000 U/min</td><td>≈ 7800 U/min</td><td>≈ 40 … 60 U/min (nach dem Getriebe)</td></tr>
          <tr><td>Leerlaufstrom</td><td>≈ 0,15 … 0,2 A</td><td>≈ 0,3 … 0,5 A</td><td>≈ 14 mA</td><td>≈ 1 … 2 A</td></tr>
          <tr><td>Anlaufstrom</td><td>≈ 2 A</td><td>≈ 5 … 10 A</td><td>≈ 1,4 A</td><td>≈ 20 … 30 A</td></tr>
          <tr><td>Wirkungsgrad (max.)</td><td>≈ 40 … 60 %</td><td>≈ 50 … 70 %</td><td>≈ 80 %</td><td>≈ 50 … 70 %</td></tr>
        </table>
        <p class="klein">Richtwerte, je nach Wicklung stark verschieden – maßgeblich ist das Datenblatt. In der Animation: R<sub>A</sub> = 1,5 Ω, k = 0,02 V·s/rad (Leerlaufdrehzahl bei 12 V knapp 5700 U/min, Anlaufstrom 8 A), Reibmoment 4 mN·m. Der Läufer dreht in Zeitlupe (100-mal langsamer), Strom und Drehzahl laufen in Echtzeit.</p>`,
      anwendungen: `
        <ul>
          <li><b>Spielzeug und Modellbau</b>: Autos, Eisenbahnen, Boote – mit 130er- und 280er-Motoren</li>
          <li><b>Im Auto</b>: Fensterheber, Scheibenwischer, Sitzverstellung, Lüftergebläse, Anlasser – oft dreißig und mehr Motoren pro Fahrzeug</li>
          <li><b>Akkuwerkzeuge</b> der einfachen Preisklasse, Haushaltsgeräte wie Mixer und elektrische Zahnbürsten</li>
          <li><b>Pumpen</b> für Aquarien, Scheibenwaschanlagen und Wasserspiele</li>
          <li><b>Feinmechanik</b>: Glockenankermotoren in Kameras, Medizintechnik und Robotern</li>
          <li><b>Getriebemotoren</b> und <a href="#servomotor">Servomotoren</a>: ein kleiner schneller Motor mit Getriebe liefert großes Drehmoment bei kleiner Drehzahl</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#hbruecke">H-Brücke</a>:</b> schaltet Drehrichtung und Bremse elektronisch und stellt die Drehzahl per PWM ein.</li>
          <li><b>Mit <a href="#mosfet">MOSFET</a> oder <a href="#transistor">Transistor</a>:</b> reicht für eine Drehrichtung als einfacher Schalter oder PWM-Steller.</li>
          <li><b>Mit <a href="#diode">Freilaufdiode</a>:</b> Die Ankerwicklung ist eine <a href="#spule">Spule</a>. Beim Abschalten treibt sie den Strom weiter; ohne Diode entsteht eine Spannungsspitze, die den Schalttransistor zerstört.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> 10 … 100 nF direkt an den Klemmen (oft zusätzlich je einer zum Gehäuse) dämpfen die Funkstörungen, die beim Kommutieren an den Bürsten entstehen.</li>
          <li><b>Mit <a href="#sicherung">Sicherung</a> oder <a href="#ptc">PTC</a>:</b> schützen Wicklung und Versorgung, wenn der Motor blockiert und dauerhaft den Anlaufstrom zieht.</li>
          <li><b>Mit <a href="#elko">Elko</a>:</b> stützt die Versorgung beim Anlaufstromstoß, damit z. B. ein <a href="#mikrocontroller">Mikrocontroller</a> an derselben Batterie keinen Reset macht.</li>
          <li><b>Mit <a href="#relais">Relais</a>:</b> schaltet große Motoren (Anlasser, Pumpen) einfach ein und aus.</li>
          <li><b>Als <a href="#generator">Generator</a>:</b> Jeder Gleichstrommotor, den man von außen dreht, liefert eine Spannung proportional zur Drehzahl – so funktionieren auch Tachogeneratoren.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Läufer, Kommutator und Gegenspannung',
      beschreibung: 'Links der Motor im Querschnitt: Der Strom fließt im rechten Leiter aus der Bildebene heraus (Punkt), im linken hinein (Kreuz), die Kräfte (orange Pfeile) drehen den Läufer. Rechts oben der Kommutator vergrößert: Steht die Spule senkrecht, wechseln die Lamellen unter den Bürsten und die Stromrichtung in der Spule kehrt sich um. Stelle Spannung und Last ein und beobachte, wie die Gegenspannung den Strom begrenzt. Mit „aus dem Stillstand starten“ siehst du den Anlaufstrom. Der Läufer dreht in Zeitlupe (100-mal langsamer).',
      viewBox: '0 0 800 480',
      regler: [
        { id: 'U', label: 'Spannung U', min: 0, max: 12, schritt: 0.1, wert: 9, einheit: 'V' },
        { id: 'ML', label: 'Lastmoment', min: 0, max: 120, schritt: 1, wert: 20, format: (v) => Math.round(v) + ' mN·m' },
        { id: 'neu', label: 'Anlauf', typ: 'knopf', text: 'aus dem Stillstand starten' },
      ],
      setup(c) {
        const s = c.svg;
        c.w = 0; c.phi = 0.3; c.I = 0; c.wechsel = 0;
        // Feldlinien hinter dem Läufer
        c.rotor = BT.el(s, 'circle', { cx: C[0], cy: C[1], r: RL, class: 'metall', style: 'opacity:.45' });
        BT.hilfe(c.rotor, BT.T('Läufer (Anker)', 'Rotor (armature)'),
          () => BT.T(`Blechpaket aus Eisen mit der Ankerwicklung. Dreht sich gerade mit ${Math.round(c.n || 0)} U/min (in der Animation 100-mal langsamer). Das Eisen führt das Magnetfeld von Pol zu Pol.`,
            `Laminated iron core carrying the armature winding. Currently turning at ${Math.round(c.n || 0)} rpm (100 times slower in the animation). The iron guides the magnetic field from pole to pole.`));
        const feld = BT.el(s, 'g', { class: 'deko' });
        for (const y of [100, 125, 150, 175, 200]) {
          const dx = Math.sqrt(95 * 95 - (y - C[1]) ** 2);
          BT.el(feld, 'path', { d: `M ${(C[0] - dx + 2).toFixed(1)} ${y} L ${(C[0] + dx - 2).toFixed(1)} ${y}`, class: 'magnetlinie', 'stroke-dasharray': '7 6', style: 'opacity:.7' });
          BT.el(feld, 'path', { d: `M ${C[0] + 40} ${y} l -8 -4 l 0 8 z`, style: 'fill:var(--magnet);opacity:.8' });
        }
        // Dauermagnete mit Polschuhen
        const dx = Math.sqrt(95 * 95 - 70 * 70);
        const nord = BT.el(s, 'path', { d: `M 45 80 L ${(C[0] - dx).toFixed(1)} 80 A 95 95 0 0 0 ${(C[0] - dx).toFixed(1)} 220 L 45 220 Z`, class: 'symbol', style: 'fill:#ef4444;stroke:none;opacity:.85' });
        const sued = BT.el(s, 'path', { d: `M 355 80 L ${(C[0] + dx).toFixed(1)} 80 A 95 95 0 0 1 ${(C[0] + dx).toFixed(1)} 220 L 355 220 Z`, class: 'symbol', style: 'fill:#16a34a;stroke:none;opacity:.85' });
        BT.hilfe(nord, BT.T('Dauermagnet, Nordpol', 'Permanent magnet, north pole'), BT.T('Erzeugt zusammen mit dem Südpol gegenüber das Magnetfeld (grüne Linien, von N nach S). Die gebogene Form (Polschuh) hält den Luftspalt zum Läufer klein.', 'Together with the south pole opposite it creates the magnetic field (green lines, from N to S). The curved shape (pole shoe) keeps the air gap to the rotor small.'));
        BT.hilfe(sued, BT.T('Dauermagnet, Südpol', 'Permanent magnet, south pole'), BT.T('Gegenpol zum Nordpol. Im Gehäuse aus Stahl schließt sich der magnetische Kreis außen herum.', 'Opposite pole to the north pole. The steel housing closes the magnetic circuit around the outside.'));
        const weiss = 'fill:#fff;font-size:26px;font-weight:700';
        BT.text(s, 75, 160, 'N', 'gross-beschr').setAttribute('style', weiss);
        BT.text(s, 325, 160, 'S', 'gross-beschr').setAttribute('style', weiss);
        // Wicklung und Leiter (Lage wird in update gesetzt)
        c.wickl = BT.el(s, 'path', { class: 'deko', style: 'stroke:#b45309;stroke-width:4;fill:none;opacity:.8' });
        BT.el(s, 'circle', { cx: C[0], cy: C[1], r: 9, class: 'metall', style: 'stroke:var(--draht);stroke-width:1.5' });
        const leiterHilfe = (name) => () => {
          const rechts = name === 'A' ? Math.cos(c.phi) >= 0 : Math.cos(c.phi) < 0;
          return BT.T(`Leiter ${name} der Ankerspule. Er liegt gerade ${rechts ? 'rechts – der Strom fließt aus der Bildebene heraus (Punkt), die Lorentzkraft zeigt nach oben' : 'links – der Strom fließt in die Bildebene hinein (Kreuz), die Lorentzkraft zeigt nach unten'}. Strom: ${BT.fmt(c.I, 'A')}.`,
            `Conductor ${name} of the armature coil. It is currently on the ${rechts ? 'right – the current flows out of the page (dot), the Lorentz force points up' : 'left – the current flows into the page (cross), the Lorentz force points down'}. Current: ${BT.fmt(c.I, 'A')}.`);
        };
        c.leiter = ['A', 'B'].map((name, i) => {
          const g = BT.el(s, 'g');
          const kreis = BT.el(g, 'circle', { r: 12, class: 'symbol', style: `stroke:${i ? FARBE_B : FARBE_A};stroke-width:3` });
          const punkt = BT.el(g, 'circle', { r: 3.5, class: 'deko', style: 'fill:var(--draht)' });
          const kreuz = BT.el(g, 'path', { class: 'deko', style: 'stroke:var(--draht);stroke-width:2.2;fill:none' });
          BT.hilfe(kreis, BT.T(`Leiter ${name}`, `Conductor ${name}`), leiterHilfe(name));
          return { kreis, punkt, kreuz };
        });
        c.pfeile = [kraftPfeil(s, '#ea580c'), kraftPfeil(s, '#ea580c')];
        c.zeitlupe = BT.text(s, C[0], 268, '', 'klein-beschr');
        BT.text(s, C[0], 290, 'Querschnitt durch den Motor', 'klein-beschr');
        // Kommutator vergrößert
        BT.text(s, K[0], 40, 'Kommutator und Bürsten', 'klein-beschr');
        c.komm = BT.el(s, 'g');
        c.lam = [0, 1].map(i => BT.el(c.komm, 'path', { class: 'deko', d: bogen(K[0], K[1], RK, i * 180 - 90 + SPALT, i * 180 + 90 - SPALT), style: `stroke:${i ? FARBE_B : FARBE_A};stroke-width:10;fill:none;stroke-linecap:butt` }));
        BT.el(s, 'circle', { cx: K[0], cy: K[1], r: 8, class: 'metall', style: 'stroke:var(--draht);stroke-width:1.5' });
        BT.hilfe(BT.treffer(s, K[0] - RK - 6, K[1] - RK - 6, 2 * RK + 12, 2 * RK + 12), BT.T('Kommutator (Stromwender)', 'Commutator'),
          () => BT.T(`Zwei Kupferlamellen auf der Welle, orange mit Leiter A, violett mit Leiter B verbunden. Er dreht sich mit dem Läufer. Gerade liegt die ${Math.cos(c.phi) >= 0 ? 'orange' : 'violette'} Lamelle an der Plus-Bürste. Steht die Spule senkrecht, laufen die Lücken unter den Bürsten durch – die Stromrichtung in der Spule kehrt sich um.`,
            `Two copper segments on the shaft, orange connected to conductor A, violet to conductor B. It turns with the rotor. Right now the ${Math.cos(c.phi) >= 0 ? 'orange' : 'violet'} segment touches the plus brush. When the coil stands vertical, the gaps pass under the brushes – the current direction in the coil reverses.`));
        const bH = (plus) => BT.T(`Kohlebürste (${plus ? 'Plus' : 'Minus'}): Gleitet auf dem Kommutator und führt den Strom von der Anschlussklemme in die Lamelle, die gerade darunter liegt. Verschleißt mit der Zeit und erzeugt beim Umschalten kleine Funken.`,
          `Carbon brush (${plus ? 'plus' : 'minus'}): slides on the commutator and feeds the current from the terminal into the segment that is underneath. Wears over time and makes small sparks when switching.`);
        c.buerste = [];
        for (const [x, plus] of [[K[0] + RK + 5, true], [K[0] - RK - 21, false]]) {
          const r = BT.el(s, 'rect', { x, y: K[1] - 10, width: 16, height: 20, rx: 2, class: 'metall', style: 'stroke:var(--draht);stroke-width:1.5' });
          BT.hilfe(r, BT.T('Bürste', 'Brush'), bH(plus));
          c.buerste.push(r);
        }
        BT.draht(s, [[K[0] + RK + 21, K[1]], [K[0] + RK + 60, K[1]]]);
        BT.text(s, K[0] + RK + 66, K[1] + 5, '+ U', 'beschr', 'start');
        BT.draht(s, [[K[0] - RK - 21, K[1]], [K[0] - RK - 60, K[1]]]);
        BT.text(s, K[0] - RK - 66, K[1] + 5, '−', 'beschr', 'end');
        BT.text(s, K[0] + RK + 40, K[1] + 26, 'Bürste', 'klein-beschr');
        BT.text(s, K[0] - RK - 40, K[1] + 26, 'Bürste', 'klein-beschr');
        c.wechselText = BT.text(s, K[0], K[1] + 58, '', 'beschr');
        // Ersatzschaltbild
        BT.text(s, 440, 178, 'Ersatzschaltbild', 'graph-titel', 'start');
        c.quelle = BT.zweipol(s, 'quelle', 460, 220, 460, 320, { halb: 22, hilfe: [BT.T('Spannungsquelle', 'Voltage source'), ''],
          hilfeText: () => BT.T(`Liefert U = ${BT.fmt(c.p.U, 'V')} (oben Plus). Mit der Spannung stellst du die Drehzahl ein.`, `Supplies U = ${BT.fmt(c.p.U, 'V')} (plus on top). The voltage sets the speed.`) });
        BT.text(s, 446, 238, '+', 'beschr', 'end');
        BT.text(s, 430, 276, 'U', 'beschr', 'end');
        BT.draht(s, [[460, 220], [460, 206], [520, 206]]);
        BT.zweipol(s, 'R', 520, 206, 600, 206, { halb: 22, hilfe: [BT.T('Ankerwiderstand R_A', 'Armature resistance R_A'), ''],
          hilfeText: () => BT.T(`Widerstand der Kupferwicklung und der Bürsten, hier 1,5 Ω. An ihm fallen gerade ${BT.fmt(c.I * RA, 'V')} ab und werden ${BT.fmt(c.I * c.I * RA, 'W')} in Wärme umgesetzt.`,
            `Resistance of the copper winding and the brushes, here 1.5 Ω. Right now ${BT.fmt(c.I * RA, 'V')} drop across it and ${BT.fmt(c.I * c.I * RA, 'W')} turn into heat.`) });
        BT.text(s, 560, 236, 'R_A = 1,5 Ω', 'klein-beschr');
        BT.draht(s, [[600, 206], [700, 206], [700, 222]]);
        BT.maschineSym(s, 700, 250, 28, 'M', { gleich: true, titel: BT.T('Motor als Gegenspannung E', 'Motor as back-EMF E'),
          hilfeText: () => BT.T(`Der drehende Läufer wirkt wie eine Spannungsquelle gegen U: E = k · ω = ${BT.fmt(c.E || 0, 'V')}. Je schneller er dreht, desto weniger Strom fließt.`,
            `The spinning rotor acts like a voltage source opposing U: E = k · ω = ${BT.fmt(c.E || 0, 'V')}. The faster it turns, the less current flows.`) });
        BT.text(s, 662, 256, 'E = k·ω', 'klein-beschr', 'end');
        BT.draht(s, [[700, 278], [700, 340], [460, 340], [460, 320]]);
        c.fluss = new BT.Fluss(s, 'M460,320 L460,340 L700,340 L700,278 L700,222 L700,206 L600,206 L520,206 L460,206 L460,220', 22);
        // Zeitdiagramm
        c.graph = new BT.Zeitgraph(s, { x: 60, y: 384, b: 700, h: 80, spanne: 5, ymin: 0, ymax: 10, ymaxText: '10', yminText: '0',
          titel: BT.T('Strom I in A · Drehzahl n in 1000 U/min', 'Current I in A · speed n in 1000 rpm'),
          kurven: [{ klasse: 'kurve1', name: BT.T('Strom I', 'current I') }, { klasse: 'kurve2', name: BT.T('Drehzahl n', 'speed n') }],
          hilfe: BT.T('Strom und Drehzahl in Echtzeit. Beim Anlauf springt der Strom hoch (Anlaufstrom U / R_A), dann wächst die Gegenspannung und der Strom fällt auf den Wert, den die Last braucht.',
            'Current and speed in real time. At start-up the current jumps up (starting current U / R_A), then the back-EMF grows and the current falls to the value the load needs.') });
      },
      aenderung(c, was) {
        if (was === 'neu') { c.w = 0; c.graph.leeren(); }
      },
      update(c, dt) {
        const U = c.p.U, ML = c.p.ML / 1000;
        const n = 10, h = dt / n;
        let I = 0;
        for (let k = 0; k < n; k++) {
          I = (U - KM * c.w) / RA;
          const M = KM * I, gegen = MR + ML;
          if (c.w <= 1e-6 && M <= gegen) { c.w = 0; continue; }   // Haftreibung: Motor bleibt stehen
          c.w = Math.max(0, c.w + (M - gegen - BV * c.w) / J * h);
        }
        I = (U - KM * c.w) / RA;
        c.I = I; c.E = KM * c.w; c.n = c.w * 60 / (2 * Math.PI);
        // Läufer drehen (Zeitlupe)
        c.phi = (c.phi + c.w / ZEITLUPE * dt) % (2 * Math.PI);
        c.wechsel = c.w > 0 && Math.abs(Math.cos(c.phi)) < 0.22 ? 1 : 0;   // Spule nahe der neutralen Zone
        const pos = [c.phi, c.phi + Math.PI].map(a => [C[0] + RW * Math.cos(a), C[1] - RW * Math.sin(a)]);
        c.wickl.setAttribute('d', `M ${pos[0][0].toFixed(1)} ${pos[0][1].toFixed(1)} L ${pos[1][0].toFixed(1)} ${pos[1][1].toFixed(1)}`);
        const fLaenge = I > 0.01 ? 12 + 34 * Math.min(1, I / 8) : 0;
        pos.forEach(([x, y], i) => {
          const L = c.leiter[i];
          for (const e of [L.kreis, L.punkt]) { e.setAttribute('cx', x.toFixed(1)); e.setAttribute('cy', y.toFixed(1)); }
          const rechts = x >= C[0];
          const strom = I > 0.01;
          L.punkt.style.display = strom && rechts ? '' : 'none';
          L.kreuz.setAttribute('d', strom && !rechts ? `M ${(x - 6).toFixed(1)} ${(y - 6).toFixed(1)} L ${(x + 6).toFixed(1)} ${(y + 6).toFixed(1)} M ${(x - 6).toFixed(1)} ${(y + 6).toFixed(1)} L ${(x + 6).toFixed(1)} ${(y - 6).toFixed(1)}` : '');
          const r = rechts ? -1 : 1;    // Kraft rechts nach oben, links nach unten
          c.pfeile[i](x, y + r * 14, x, y + r * (14 + fLaenge));
        });
        c.komm.setAttribute('transform', `rotate(${(-c.phi * 180 / Math.PI).toFixed(2)} ${K[0]} ${K[1]})`);
        BT.setText(c.wechselText, c.wechsel > 0 ? BT.T('Kommutator polt um!', 'Commutator reverses!') : '');
        BT.setText(c.zeitlupe, c.w > 0 ? BT.T(`dreht gegen den Uhrzeigersinn · Zeitlupe 1 : ${ZEITLUPE}`, `turns anticlockwise · slow motion 1 : ${ZEITLUPE}`) : BT.T('Läufer steht', 'rotor stopped'));
        c.fluss.setV(I > 0.01 ? BT.vAusStrom(I, 0.05) : 0);
        c.fluss.step(dt);
        c.graph.add(c.t, [I, c.n / 1000]);
        const M = KM * I, Pm = M * c.w, Pel = U * I;
        c.anzeige(BT.T('Spannung U', 'Voltage U'), BT.fmt(U, 'V'));
        c.anzeige(BT.T('Gegenspannung E = k·ω', 'Back-EMF E = k·ω'), BT.fmt(c.E, 'V'));
        c.anzeige(BT.T('Strom I = (U − E) / R_A', 'Current I = (U − E) / R_A'), BT.fmt(I, 'A'), I > 4);
        c.anzeige(BT.T('Drehzahl n', 'Speed n'), BT.T(Math.round(c.n) + ' U/min', Math.round(c.n) + ' rpm'));
        c.anzeige(BT.T('Drehmoment M = k·I', 'Torque M = k·I'), BT.fmt(M, 'N·m'));
        c.anzeige(BT.T('Anlaufstrom U / R_A', 'Starting current U / R_A'), BT.fmt(U / RA, 'A'));
        c.anzeige(BT.T('Mechanische Leistung', 'Mechanical power'), BT.fmt(Pm, 'W'));
        c.anzeige(BT.T('Wirkungsgrad', 'Efficiency'), Pel > 1e-3 ? Math.round(100 * Pm / Pel) + ' %' : '–');
        c.anzeige(BT.T('Zustand', 'State'), c.w === 0 ? (U > 0 ? BT.T('blockiert – Last zu groß', 'stalled – load too high') : BT.T('aus', 'off'))
          : I > 0.6 * U / RA ? BT.T('Anlauf', 'starting') : BT.T('läuft', 'running'), c.w === 0 && U > 0);
      },
    }],
  });
})();
