/* Bauteil: Generator / Dynamo (Wechselstromgenerator mit drehendem Magneten) */
(() => {
  const PSI = 0.0764;       // verketteter Fluss N·Φ in V·s (Scheitel 12 V bei 1500 U/min)
  const RI = 8;             // Innenwiderstand der Spule in Ω
  const RL = 12;            // Lampe 6 V / 3 W
  const UF = 0.7;           // Flussspannung je Diode
  const MR = 0.004;         // Lager- und Luftreibung in N·m
  const ZEITLUPE = 20;
  const TAU_LAMPE = 0.08;   // thermische Trägheit des Glühfadens in s (Echtzeit)
  const R0 = [170, 170];    // Mitte des Magnetläufers
  const RR = 44;
  const ROT = '#ef4444', GRUEN = '#16a34a';
  const rad = (g) => g * Math.PI / 180;

  /** Generator-Schaltzeichen für Wechselstrom: G im Kreis mit Sinuslinie (fehlt in der Symbolbibliothek). */
  function wechselG(s, x, y, r, opt) {
    const m = BT.maschineSym(s, x, y, r, 'G', opt);
    BT.el(m.g, 'path', { d: `M ${x - 10} ${y + 15} q 5 -8 10 0 t 10 0`, class: 'draht duenn', fill: 'none' });
    return m;
  }

  BT.register({
    id: 'generator', name: 'Generator / Dynamo',
    kurz: 'Bewegung wird zu Strom: Ein Magnet dreht sich vor einer Spule, der wechselnde Magnetfluss induziert eine Wechselspannung – und je mehr Strom man entnimmt, desto schwerer dreht er sich.',
    suchwoerter: ['generator', 'dynamo', 'fahrraddynamo', 'nabendynamo', 'lichtmaschine', 'induktion', 'induktionsgesetz', 'lenzsche regel', 'lenz', 'wechselspannung', 'wechselstrom', 'kurbel', 'kurbeltaschenlampe', 'windrad', 'magnetfluss', 'gleichrichter', 'alternator'],
    symbol(svg) {
      BT.draht(svg, [[80, 4], [80, 22]]);
      BT.draht(svg, [[80, 78], [80, 96]]);
      wechselG(svg, 80, 50, 28, {});
    },
    abschnitte: {
      aufbau: `
        <p>Ein Generator wandelt mechanische Energie in elektrische um. Er besteht wie ein Motor aus einem feststehenden <b>Ständer</b> und einem drehbaren <b>Läufer</b>; der eine trägt die <b>Magnete</b>, der andere die <b>Spulen</b> aus Kupferdraht. Ein <b>Eisenkern</b> führt den Magnetfluss durch die Spule und verstärkt ihn.</p>
        <ul>
          <li><b>Fahrraddynamo</b> (Seitenläufer): Ein Reibrad dreht einen Dauermagneten mit mehreren Polen; die feststehende Spule sitzt in einem Klauenpol-Ständer. Kein Schleifkontakt nötig.</li>
          <li><b>Nabendynamo</b>: dasselbe Prinzip mit 26 … 28 Polen in der Vorderradnabe – leicht, leise und fast verschleißfrei.</li>
          <li><b>Lichtmaschine im Auto</b>: Drehstromgenerator mit Erregerwicklung im Läufer (über Schleifringe gespeist), eingebautem <a href="#brueckengleichrichter">Brückengleichrichter</a> und Spannungsregler.</li>
          <li><b>Kraftwerksgenerator</b>: Synchrongenerator mit hunderten Megawatt; die Turbine dreht den Läufer mit 3000 U/min (zweipolig, 50 Hz).</li>
          <li><b>Gleichstromgenerator</b> (historischer „Dynamo“): wie ein <a href="#gleichstrommotor">Gleichstrommotor</a> mit Kommutator, der die Wechselspannung mechanisch gleichrichtet.</li>
        </ul>
        <p>Die Animation zeigt den einfachsten Aufbau: Ein zweipoliger Magnet dreht sich zwischen den Polschuhen eines U-förmigen Eisenkerns, auf dem die Spule sitzt.</p>`,
      funktion: `
        <p>Grundlage ist das <b>Induktionsgesetz</b> von Michael Faraday: Ändert sich der magnetische Fluss Φ durch eine Spule, entsteht an ihren Enden eine Spannung. Sie ist umso größer, je mehr Windungen N die Spule hat und je schneller sich der Fluss ändert: u = N · dΦ/dt.</p>
        <p>Dreht sich der Magnet, zeigt sein Nordpol mal nach links, mal nach rechts – der Fluss im Eisenkern kehrt bei jeder halben Umdrehung seine Richtung um. Er ändert sich am schnellsten, wenn der Magnet quer steht (Fluss gerade null), und gar nicht, wenn ein Pol genau vor einem Polschuh steht (Fluss maximal). Deshalb ist die induzierte Spannung eine <b>Sinusspannung</b>, die gegenüber dem Fluss um eine Viertelperiode verschoben ist. Doppelte Drehzahl bedeutet doppelte Frequenz <b>und</b> doppelte Spannung.</p>
        <p>Schließt man eine Last an, fließt ein Strom durch die Spule. Dieser Strom erzeugt selbst ein Magnetfeld, das nach der <b>Lenzschen Regel</b> seiner Ursache entgegenwirkt: Es bremst den Magneten. Die Kurbel geht schwerer – man muss genau die elektrische Leistung, die die Lampe verbraucht (plus die Verluste), als mechanische Leistung hineinstecken. Ohne Last dreht sich der Generator dagegen fast frei.</p>
        <p>Viele Verbraucher brauchen Gleichspannung. Dazu richtet ein <a href="#brueckengleichrichter">Brückengleichrichter</a> beide Halbwellen gleich; ein <a href="#elko">Elko</a> glättet die pulsierende Spannung.</p>
        <p class="merke">Generator und Motor sind dieselbe Maschine in zwei Richtungen: Ein <a href="#gleichstrommotor">Motor</a>, den man von außen antreibt, liefert Spannung; ein Generator, an den man Spannung legt, dreht sich. Energie entsteht dabei nie aus dem Nichts – jedes Watt, das die Lampe leuchtet, muss jemand an der Kurbel leisten.</p>`,
      formeln: `
        <span class="formel">u = N · dΦ/dt &nbsp;&nbsp; (Induktionsgesetz; das Minuszeichen der Lenzschen Regel gibt die Richtung an)</span>
        <span class="formel">Φ(t) = Φ̂ · cos(ω t) &nbsp; ⇒ &nbsp; u(t) = N · Φ̂ · ω · sin(ω t) &nbsp;&nbsp; û = N · Φ̂ · ω</span>
        <span class="formel">f = p · n / 60 &nbsp;&nbsp; (p Polpaarzahl, n in U/min; zweipolig bei 3000 U/min → 50 Hz)</span>
        <span class="formel">U<sub>eff</sub> = û / √2 &nbsp;&nbsp; i = u / (R<sub>i</sub> + R<sub>L</sub>) &nbsp;&nbsp; P = u · i</span>
        <span class="formel">M<sub>Antrieb</sub> = P<sub>el</sub> / ω + M<sub>Reibung</sub> &nbsp;&nbsp; (mehr Strom → mehr Bremsmoment)</span>
        <table>
          <tr><th>Kennwert</th><th>Seitenläuferdynamo</th><th>Nabendynamo</th><th>Kurbeltaschenlampe</th><th>Lichtmaschine (Pkw)</th></tr>
          <tr><td>Ausgang</td><td>6 V~, 3 W (bzw. 2,4 W + 0,6 W)</td><td>6 V~, 3 W</td><td>≈ 3 … 5 V (über Gleichrichter, Akku)</td><td>14 V Gleichspannung</td></tr>
          <tr><td>Bauart</td><td>Dauermagnet, ≈ 8 Pole</td><td>Dauermagnet, 26 … 28 Pole</td><td>Dauermagnet + Getriebe</td><td>Klauenpol, Erregerwicklung, Drehstrom</td></tr>
          <tr><td>Drehzahl</td><td>≈ 1000 … 3000 U/min (Reibrad)</td><td>≈ 100 … 300 U/min (Rad)</td><td>Kurbel ≈ 120 U/min, Getriebe ≈ 1 : 20</td><td>≈ 1500 … 18 000 U/min</td></tr>
          <tr><td>Wirkungsgrad</td><td>≈ 20 … 40 %</td><td>≈ 50 … 70 %</td><td>≈ 30 … 50 %</td><td>≈ 60 … 75 %</td></tr>
          <tr><td>Leistung</td><td>3 W</td><td>3 W</td><td>≈ 0,5 … 2 W</td><td>≈ 1 … 3 kW</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: zweipoliger Magnet, N · Φ̂ = 0,076 V·s (Scheitelwert 12 V bei 1500 U/min), Innenwiderstand der Spule 8 Ω, Lampe 6 V / 3 W (12 Ω), Siliziumdioden mit je 0,7 V. Der Läufer dreht 20-mal langsamer; Spannung und Strom werden in derselben Zeitlupe gezeigt.</p>`,
      anwendungen: `
        <ul>
          <li><b>Fahrradbeleuchtung</b>: Seitenläufer- und Nabendynamo, heute meist mit LED-Scheinwerfer und eingebautem Gleichrichter</li>
          <li><b>Kraftwerke</b>: Fast aller Strom im Netz stammt aus Synchrongeneratoren in Wasser-, Wind-, Gas- und Kohlekraftwerken</li>
          <li><b>Auto</b>: Lichtmaschine lädt die Batterie und versorgt das Bordnetz</li>
          <li><b>Notfallgeräte</b>: Kurbelradios und Kurbeltaschenlampen, Schüttel-Taschenlampen mit Linearmagnet</li>
          <li><b>Windräder</b>: vom kleinen Bastler-Windrad (oft mit umgebautem <a href="#bldc">BLDC-Motor</a>) bis zur Großanlage</li>
          <li><b>Rückgewinnung (Rekuperation)</b>: Elektroautos, E-Bikes und Straßenbahnen bremsen, indem ihr Motor als Generator Strom zurückspeist</li>
          <li><b>Messen</b>: Tachogeneratoren liefern eine Spannung proportional zur Drehzahl</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#brueckengleichrichter">Brückengleichrichter</a>:</b> macht aus der Wechselspannung eine pulsierende Gleichspannung; dabei gehen an zwei <a href="#diode">Dioden</a> je etwa 0,7 V verloren – bei kleinen Spannungen ein großer Anteil. <a href="#schottky">Schottky-Dioden</a> verlieren weniger.</li>
          <li><b>Mit <a href="#elko">Elko</a> bzw. <a href="#superkondensator">Superkondensator</a>:</b> glättet die gleichgerichtete Spannung oder speichert Energie, damit das Licht im Stand weiterleuchtet.</li>
          <li><b>Mit <a href="#zdiode">Z-Diode</a> bzw. <a href="#tvsdiode">TVS-Diode</a>:</b> begrenzt die Spannung, denn ohne Last steigt sie mit der Drehzahl immer weiter – bei schneller Abfahrt leicht auf 20 … 50 V.</li>
          <li><b>Mit <a href="#led">LED</a>:</b> braucht viel weniger Leistung als eine Glühlampe; ein Dynamo kann deshalb mit LED schon bei Schrittgeschwindigkeit hell leuchten.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a>:</b> hält die Ladespannung für Akkus oder USB-Geräte konstant, egal wie schnell gefahren oder gekurbelt wird.</li>
          <li><b>Mit <a href="#transformator">Transformator</a>:</b> beruht auf demselben Induktionsgesetz – nur ändert sich dort der Fluss durch Wechselstrom in der Primärspule statt durch Bewegung.</li>
          <li><b>Mit <a href="#gleichstrommotor">Motor</a>:</b> Dieselbe Maschine, umgekehrt betrieben. Jeder drehende Motor erzeugt auch eine Gegenspannung.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Drehen, induzieren, leuchten – und die Kurbel wird schwerer',
      beschreibung: 'Der Magnet (rot Nordpol, grün Südpol) dreht sich zwischen den Polschuhen des Eisenkerns. Der Fluss in der Spule wechselt ständig seine Richtung, und es wird eine Wechselspannung induziert (Zeitdiagramm unten). Stelle die Drehzahl ein, schalte die Lampe zu und wähle, ob sie Wechselspannung oder über einen Brückengleichrichter gleichgerichtete Spannung bekommt. Mit Last steigt das Moment, das du zum Drehen brauchst (Lenzsche Regel). Der Läufer dreht 20-mal langsamer.',
      viewBox: '0 0 800 500',
      regler: [
        { id: 'n', label: 'Drehzahl', min: 0, max: 1500, schritt: 10, wert: 900, format: (v) => Math.round(v) + ' U/min' },
        { id: 'last', label: 'Lampe', typ: 'schalter', wert: true, an: 'angeschlossen', aus: 'abgetrennt' },
        { id: 'art', label: 'Ausgang', typ: 'auswahl', wert: 'wechsel', optionen: [['wechsel', 'Wechselspannung direkt'], ['gleich', 'über Brückengleichrichter']] },
      ],
      setup(c) {
        const s = c.svg;
        c.theta = 0; c.hell = 0; c.mMittel = 0; c.pMittel = 0;
        // Eisenkern: zwei Schenkel mit Polschuhen und ein Joch unten
        const dx = Math.sqrt(50 * 50 - 35 * 35);
        const kern = BT.el(s, 'g');
        BT.el(kern, 'path', { d: `M 90 135 L ${(R0[0] - dx).toFixed(1)} 135 A 50 50 0 0 0 ${(R0[0] - dx).toFixed(1)} 205 L 112 205 L 112 280 L 90 280 Z`, class: 'metall' });
        BT.el(kern, 'path', { d: `M 250 135 L ${(R0[0] + dx).toFixed(1)} 135 A 50 50 0 0 1 ${(R0[0] + dx).toFixed(1)} 205 L 228 205 L 228 280 L 250 280 Z`, class: 'metall' });
        BT.el(kern, 'rect', { x: 90, y: 280, width: 160, height: 22, class: 'metall' });
        BT.hilfe(kern, BT.T('Eisenkern mit Polschuhen', 'Iron core with pole shoes'), () => BT.T(`Führt den Magnetfluss vom einen Pol des Magneten durch die Spule zum anderen. Fluss gerade ${Math.round(100 * Math.cos(rad(c.theta)))} % des Höchstwerts${Math.abs(Math.cos(rad(c.theta))) < 0.2 ? ' – fast null, aber er ändert sich jetzt am schnellsten' : ''}.`,
          `Guides the magnetic flux from one pole of the magnet through the coil to the other. Flux right now ${Math.round(100 * Math.cos(rad(c.theta)))} % of its maximum${Math.abs(Math.cos(rad(c.theta))) < 0.2 ? ' – almost zero, but it is changing fastest now' : ''}.`));
        c.fluss = BT.el(s, 'path', { d: 'M 101 150 L 101 291 L 239 291 L 239 150', class: 'magnetlinie deko', 'stroke-dasharray': '7 6', style: 'stroke-width:3' });
        // Spule auf dem Joch
        const spule = BT.el(s, 'g');
        BT.el(spule, 'rect', { x: 128, y: 272, width: 84, height: 38, rx: 5, style: 'fill:#b45309;stroke:var(--draht);stroke-width:1.2' });
        for (let i = 0; i < 11; i++) BT.el(spule, 'path', { d: `M ${134 + i * 7.2} 272 L ${134 + i * 7.2} 310`, class: 'deko', style: 'stroke:#7c2d12;stroke-width:1' });
        BT.hilfe(spule, BT.T('Spule (Induktionsspule)', 'Coil (induction coil)'), () => BT.T(`Viele Windungen Kupferlackdraht. Der wechselnde Fluss induziert gerade u = ${BT.fmt(c.u0 || 0, 'V')}. Fließt Strom (${BT.fmt(c.i || 0, 'A')}), erzeugt die Spule ein Gegenfeld, das den Magneten bremst.`,
          `Many turns of enamelled copper wire. The changing flux is inducing u = ${BT.fmt(c.u0 || 0, 'V')} right now. When current flows (${BT.fmt(c.i || 0, 'A')}), the coil creates an opposing field that brakes the magnet.`));
        BT.text(s, 170, 330, 'Induktionsspule', 'klein-beschr');
        BT.text(s, 80, 120, 'Eisenkern', 'klein-beschr', 'start');
        // Magnetläufer mit Kurbel
        c.laeufer = BT.el(s, 'g');
        BT.el(c.laeufer, 'path', { d: `M ${R0[0]} ${R0[1] - RR} A ${RR} ${RR} 0 0 1 ${R0[0]} ${R0[1] + RR} Z`, style: `fill:${ROT};opacity:.85` });
        BT.el(c.laeufer, 'path', { d: `M ${R0[0]} ${R0[1] + RR} A ${RR} ${RR} 0 0 1 ${R0[0]} ${R0[1] - RR} Z`, style: `fill:${GRUEN};opacity:.85` });
        BT.hilfe(c.laeufer, BT.T('Drehender Dauermagnet', 'Rotating permanent magnet'), () => BT.T(`Dreht sich mit ${Math.round(c.p.n)} U/min (in der Animation 20-mal langsamer). Jede Umdrehung ergibt eine volle Periode der Wechselspannung: f = ${BT.fmt(c.p.n / 60, 'Hz')}.`,
          `Turns at ${Math.round(c.p.n)} rpm (20 times slower in the animation). Each revolution gives one full period of the alternating voltage: f = ${BT.fmt(c.p.n / 60, 'Hz')}.`));
        c.nT = BT.text(s, 0, 0, 'N', 'beschr'); c.sT = BT.text(s, 0, 0, 'S', 'beschr');
        c.nT.style.fill = c.sT.style.fill = '#fff';
        c.kurbel = BT.el(s, 'path', { style: 'stroke:var(--draht);stroke-width:7;stroke-linecap:round;fill:none' });
        c.knauf = BT.el(s, 'circle', { r: 9, style: 'fill:var(--akzent2);stroke:var(--draht);stroke-width:2' });
        BT.el(s, 'circle', { cx: R0[0], cy: R0[1], r: 6, style: 'fill:#e5e7eb;stroke:var(--draht);stroke-width:1.5' });
        BT.hilfe(c.knauf, BT.T('Kurbel (Antrieb)', 'Crank (drive)'), () => BT.T(`Hier wird die mechanische Leistung hineingesteckt: gerade ${BT.fmt(c.pMittel, 'W')} bei einem Moment von ${BT.fmt(c.mMittel, 'N·m')}.${c.p.last ? ' Mit Lampe geht sie schwerer – die Lenzsche Regel.' : ' Ohne Last dreht sie sich fast frei.'}`,
          `This is where the mechanical power goes in: right now ${BT.fmt(c.pMittel, 'W')} at a torque of ${BT.fmt(c.mMittel, 'N·m')}.${c.p.last ? ' With the lamp it is harder to turn – Lenz’s law.' : ' Without a load it turns almost freely.'}`));
        c.lenz = BT.text(s, 170, 52, '', 'beschr');
        c.lenz2 = BT.text(s, 170, 72, '', 'klein-beschr');
        c.zeitlupe = BT.text(s, 170, 352, '', 'klein-beschr');
        // Schaltung (wird je nach Ausgang neu gezeichnet)
        BT.text(s, 360, 40, 'Schaltung', 'graph-titel', 'start');
        c.kreis = BT.el(s, 'g');
        // Zeitdiagramm
        c.graph = new BT.Zeitgraph(s, { x: 60, y: 410, b: 712, h: 72, spanne: 3, ymin: -14, ymax: 14, ymaxText: '+14 V', yminText: '−14 V',
          titel: BT.T('Spannungen (Zeitlupe 20×)', 'Voltages (slow motion 20×)'),
          kurven: [{ klasse: 'kurve1', name: BT.T('induziert u', 'induced u') }, { klasse: 'kurve2', name: BT.T('an der Lampe', 'at the lamp') }],
          hilfe: BT.T('Grün: die in der Spule induzierte Spannung u = N · dΦ/dt – ein Sinus, dessen Höhe und Frequenz mit der Drehzahl wachsen. Orange: die Spannung an der Lampe, kleiner wegen des Innenwiderstands der Spule und – mit Gleichrichter – immer positiv.',
            'Green: the voltage induced in the coil u = N · dΦ/dt – a sine whose height and frequency grow with speed. Orange: the voltage at the lamp, smaller because of the coil’s internal resistance and – with the rectifier – always positive.') });
      },
      aenderung(c, was) {
        if (was === 'n') return;
        c.kreis.remove(); c.kreis = BT.el(c.svg, 'g');
        const g = c.kreis;
        const gen = wechselG(g, 380, 230, 28, { titel: BT.T('Generator (Schaltzeichen)', 'Generator (circuit symbol)'),
          hilfeText: () => BT.T(`Der Generator links als Schaltzeichen: Wechselspannungsquelle mit dem Innenwiderstand der Spule (8 Ω). Leerlaufspannung gerade ${BT.fmt(c.u0 || 0, 'V')}, Scheitelwert ${BT.fmt(PSI * c.p.n * Math.PI / 30, 'V')}.`,
            `The generator on the left as a circuit symbol: AC voltage source with the internal resistance of the coil (8 Ω). Open-circuit voltage right now ${BT.fmt(c.u0 || 0, 'V')}, peak value ${BT.fmt(PSI * c.p.n * Math.PI / 30, 'V')}.`) });
        BT.text(g, 342, 236, 'Generator', 'klein-beschr', 'end');
        const lampeHilfe = () => BT.T(`Glühlampe 6 V / 3 W. Leistung gerade im Mittel ${BT.fmt(c.pL || 0, 'W')} – sie ${(c.hell || 0) > 0.6 ? 'leuchtet hell' : (c.hell || 0) > 0.15 ? 'leuchtet schwach' : (c.hell || 0) > 0.02 ? 'glimmt' : 'bleibt dunkel'}.`,
          `Bulb 6 V / 3 W. Average power right now ${BT.fmt(c.pL || 0, 'W')} – it ${(c.hell || 0) > 0.6 ? 'shines brightly' : (c.hell || 0) > 0.15 ? 'glows weakly' : (c.hell || 0) > 0.02 ? 'just glimmers' : 'stays dark'}.`);
        const schalterHilfe = () => BT.T(`Gerade ${c.p.last ? 'geschlossen: Die Lampe ist angeschlossen, Strom fließt und bremst den Generator' : 'offen: kein Strom, der Generator läuft im Leerlauf'}.`,
          `Currently ${c.p.last ? 'closed: the lamp is connected, current flows and brakes the generator' : 'open: no current, the generator runs without load'}.`);
        if (c.p.art === 'wechsel') {
          BT.draht(g, [gen.oben, [380, 120], [450, 120]]);
          c.schalter = BT.zweipol(g, 'schalter', 450, 120, 530, 120, { halb: 22, hilfe: [BT.T('Schalter (Last)', 'Switch (load)'), ''], hilfeText: schalterHilfe }).g;
          BT.draht(g, [[530, 120], [680, 120], [680, 180]]);
          c.glow = BT.el(g, 'circle', { cx: 680, cy: 230, r: 30, class: 'deko' });
          BT.zweipol(g, 'lampe', 680, 180, 680, 280, { halb: 26, hilfe: [BT.T('Lampe', 'Lamp'), ''], hilfeText: lampeHilfe });
          BT.draht(g, [[680, 280], [680, 340], [380, 340], gen.unten]);
          BT.text(g, 720, 235, '6 V / 3 W', 'klein-beschr', 'start');
          c.fl = new BT.Fluss(g, 'M380,258 L380,340 L680,340 L680,280 L680,180 L680,120 L530,120 L450,120 L380,120 L380,202', 26);
        } else {
          BT.draht(g, [gen.oben, [380, 150], [520, 150], [520, 186]]);
          BT.draht(g, [gen.unten, [380, 310], [520, 310], [520, 274]]);
          const dH = BT.T('Diode des Brückengleichrichters: Je zwei Dioden leiten abwechselnd und lassen den Strom immer in derselben Richtung durch die Lampe fließen. An jeder fallen etwa 0,7 V ab.',
            'Diode of the bridge rectifier: two diodes at a time conduct alternately and make the current always flow through the lamp in the same direction. About 0.7 V drops across each.');
          for (const [a, b] of [[[520, 186], [564, 230]], [[520, 274], [564, 230]], [[476, 230], [520, 186]], [[476, 230], [520, 274]]])
            BT.zweipol(g, 'D', a[0], a[1], b[0], b[1], { halb: 13, hilfe: [BT.T('Gleichrichterdiode', 'Rectifier diode'), ''], hilfeText: dH });
          for (const p of [[520, 186], [520, 274], [476, 230], [564, 230]]) BT.knoten(g, p[0], p[1]);
          BT.text(g, 578, 222, '+', 'beschr', 'start');
          BT.text(g, 464, 222, '−', 'beschr', 'end');
          BT.draht(g, [[564, 230], [600, 230], [600, 120], [610, 120]]);
          c.schalter = BT.zweipol(g, 'schalter', 610, 120, 670, 120, { halb: 20, hilfe: [BT.T('Schalter (Last)', 'Switch (load)'), ''], hilfeText: schalterHilfe }).g;
          BT.draht(g, [[670, 120], [710, 120], [710, 180]]);
          c.glow = BT.el(g, 'circle', { cx: 710, cy: 230, r: 30, class: 'deko' });
          BT.zweipol(g, 'lampe', 710, 180, 710, 280, { halb: 26, hilfe: [BT.T('Lampe', 'Lamp'), ''], hilfeText: lampeHilfe });
          BT.draht(g, [[710, 280], [710, 380], [440, 380]]);
          BT.draht(g, [[476, 230], [440, 230]]);
          BT.leitungsbruecke(g, [440, 230], [440, 380], [310]);
          BT.text(g, 686, 266, '6 V / 3 W', 'klein-beschr', 'end');
          c.fl = new BT.Fluss(g, 'M476,230 L440,230 L440,380 L710,380 L710,280 L710,180 L710,120 L670,120 L610,120 L600,120 L600,230 L564,230', 26);
        }
        c.schalter.setzen(c.p.last);
      },
      update(c, dt) {
        const w = c.p.n * Math.PI / 30;
        c.theta = (c.theta + c.p.n * 6 / ZEITLUPE * dt) % 360;     // Grad, gegen den Uhrzeigersinn
        const th = rad(c.theta);
        const u0 = PSI * w * Math.sin(th);                          // u = −dψ/dt mit ψ = Ψ·cos θ
        c.u0 = u0;
        const gleich = c.p.art === 'gleich';
        let i = 0, uL = 0;
        if (c.p.last) {
          if (!gleich) { i = u0 / (RI + RL); uL = i * RL; }
          else { const ue = Math.abs(u0) - 2 * UF; i = ue > 0 ? ue / (RI + RL) : 0; uL = i * RL; }
        } else uL = 0;
        c.i = i;
        const pEl = gleich ? Math.abs(u0) * i : u0 * i;             // Leistung aus der Spule
        const pL = i * i * RL;
        // Mittelwerte (Echtzeit-Glättung) für Lampe und Kurbel
        const tReal = dt / ZEITLUPE;
        const a = Math.min(1, tReal / TAU_LAMPE);
        c.pLf = (c.pLf || 0) + (pL - (c.pLf || 0)) * a;
        const b = Math.min(1, dt / 0.6);
        c.pL = (c.pL || 0) + (pL - (c.pL || 0)) * b;
        const pMech = pEl + MR * w;
        c.pMittel += (pMech - c.pMittel) * b;
        c.mMittel = w > 0.1 ? c.pMittel / w : 0;
        c.hell = BT.clamp(c.pLf / 3, 0, 1);
        if (c.glow) { BT.leuchte(c.glow, [250, 204, 21], c.hell); c.glow.style.opacity = c.hell > 0.01 ? 1 : 0; }
        // Läufer und Kurbel
        c.laeufer.setAttribute('transform', `rotate(${(-c.theta).toFixed(2)} ${R0[0]} ${R0[1]})`);
        const [nx, ny] = [R0[0] + 24 * Math.cos(th), R0[1] - 24 * Math.sin(th)];
        const [sx, sy] = [R0[0] - 24 * Math.cos(th), R0[1] + 24 * Math.sin(th)];
        c.nT.setAttribute('x', nx.toFixed(1)); c.nT.setAttribute('y', (ny + 5).toFixed(1));
        c.sT.setAttribute('x', sx.toFixed(1)); c.sT.setAttribute('y', (sy + 5).toFixed(1));
        const k = th + Math.PI / 2;
        const kx = R0[0] + 36 * Math.cos(k), ky = R0[1] - 36 * Math.sin(k);
        c.kurbel.setAttribute('d', `M ${R0[0]} ${R0[1]} L ${kx.toFixed(1)} ${ky.toFixed(1)}`);
        c.knauf.setAttribute('cx', kx.toFixed(1)); c.knauf.setAttribute('cy', ky.toFixed(1));
        // Fluss im Kern: Stärke und Richtung
        const phi = Math.cos(th);
        c.fluss.style.opacity = (0.15 + 0.85 * Math.abs(phi)).toFixed(2);
        c.flussPos = ((c.flussPos || 0) + Math.sign(phi) * 30 * dt * (c.p.n > 0 ? 1 : 0)) % 130;
        c.fluss.setAttribute('stroke-dashoffset', (-c.flussPos).toFixed(1));
        // Elektronen
        if (c.fl) {
          const v = Math.abs(i) > 1e-3 ? Math.sign(i) * Math.abs(BT.vAusStrom(i, 0.02)) * 0.6 : 0;
          c.fl.setV(gleich ? Math.abs(v) : v);
          c.fl.step(dt);
          c.fl.sichtbar(c.p.last);
        }
        c.graph.add(c.t, [u0, uL]);
        const schwer = c.p.last && c.mMittel > 2.5 * MR;
        const faktor = c.mMittel / MR;
        BT.setText(c.lenz, c.p.n < 1 ? BT.T('Kurbel steht still', 'Crank at rest') : schwer ? BT.T(`Kurbel geht ${Math.round(faktor)}-mal so schwer`, `Crank is ${Math.round(faktor)} times harder to turn`) : BT.T('Kurbel dreht sich leicht', 'Crank turns easily'));
        c.lenz.style.fill = schwer ? 'var(--akzent2)' : '';
        BT.setText(c.lenz2, c.p.n < 1 ? '' : c.p.last ? (schwer ? BT.T('Strom in der Spule bremst den Magneten (Lenz)', 'current in the coil brakes the magnet (Lenz)') : BT.T('wenig Strom, kaum Bremsmoment', 'little current, hardly any braking torque')) : BT.T('ohne Last kein Strom, kein Bremsmoment', 'no load, no current, no braking torque'));
        BT.setText(c.zeitlupe, c.p.n > 0 ? BT.T(`Zeitlupe 1 : ${ZEITLUPE}`, `slow motion 1 : ${ZEITLUPE}`) : '');
        const uS = PSI * w;
        c.anzeige(BT.T('Drehzahl / Frequenz', 'Speed / frequency'), BT.T(`${Math.round(c.p.n)} U/min · ${BT.fmt(c.p.n / 60, 'Hz')}`, `${Math.round(c.p.n)} rpm · ${BT.fmt(c.p.n / 60, 'Hz')}`));
        c.anzeige(BT.T('Scheitelwert û = N·Φ̂·ω', 'Peak value û = N·Φ̂·ω'), BT.fmt(uS, 'V'));
        c.anzeige(BT.T('Effektivwert (Leerlauf)', 'RMS value (no load)'), BT.fmt(uS / Math.SQRT2, 'V'));
        c.anzeige(BT.T('Strom jetzt', 'Current now'), BT.fmt(i, 'A'));
        c.anzeige(BT.T('Lampenleistung (Mittel)', 'Lamp power (average)'), BT.fmt(c.pL, 'W'), c.pL > 3.3);
        c.anzeige(BT.T('Antriebsmoment (Mittel)', 'Driving torque (average)'), BT.fmt(c.mMittel, 'N·m'), schwer);
        c.anzeige(BT.T('Mechanische Leistung', 'Mechanical power'), BT.fmt(c.pMittel, 'W'));
        c.anzeige(BT.T('Lampe', 'Lamp'), !c.p.last ? BT.T('abgetrennt', 'disconnected') : c.hell > 0.6 ? BT.T('hell', 'bright') : c.hell > 0.15 ? BT.T('schwach', 'dim') : c.hell > 0.02 ? BT.T('glimmt', 'glimmers') : BT.T('dunkel', 'dark'));
      },
    }],
  });
})();
