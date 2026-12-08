/* Bauteil: Glühlampe */
(() => {
  // Modell einer 12-V-Glühlampe mit 21 W (Kfz-Bremslicht, nicht halogen)
  const UN = 12, PN = 21, TN = 2800, T0 = 293;      // Nennwerte, Raumtemperatur in K
  const RN = UN * UN / PN;                          // Warmwiderstand ≈ 6,86 Ω
  const EXP = 1.2;                                  // Wolfram: ρ ~ T^1,2
  const R0 = RN / Math.pow(TN / T0, EXP);           // Kaltwiderstand ≈ 0,46 Ω
  const ANTEIL_STRAHLUNG = 0.85;                    // Rest: Wärmeleitung über Gas und Haltedrähte
  const CTH = 0.0008;                               // Wärmekapazität des Glühfadens in J/K
  const ZEITLUPE = 25;
  const LED_LMW = 150;                              // Lichtausbeute einer guten weißen LED in lm/W

  const rVonT = (T) => R0 * Math.pow(T / T0, EXP);
  const pVerlust = (T) => PN * (ANTEIL_STRAHLUNG * (Math.pow(T, 4) - Math.pow(T0, 4)) / (Math.pow(TN, 4) - Math.pow(T0, 4))
    + (1 - ANTEIL_STRAHLUNG) * (T - T0) / (TN - T0));
  const pStrahlung = (T) => PN * ANTEIL_STRAHLUNG * (Math.pow(T, 4) - Math.pow(T0, 4)) / (Math.pow(TN, 4) - Math.pow(T0, 4));

  /** Gleichgewichtstemperatur bei der Spannung U (elektrische Leistung = abgegebene Wärme). */
  function tStationaer(U) {
    if (U <= 0) return T0;
    let a = T0, b = 4500;
    for (let k = 0; k < 50; k++) {
      const m = (a + b) / 2;
      if (U * U / rVonT(m) > pVerlust(m)) a = m; else b = m;
    }
    return (a + b) / 2;
  }

  /** Planck-Strahler: Anteil im Sichtbaren (380–780 nm) und Lichtausbeute der Strahlung in lm/W. */
  const lichtCache = {};
  function licht(T) {
    const key = Math.round(T / 10) * 10;
    if (lichtCache[key]) return lichtCache[key];
    const h = 6.626e-34, c = 2.998e8, k = 1.381e-23;
    const gesamt = Math.pow(Math.PI, 4) / 15 * Math.pow(k * key / (h * c), 4);   // ∫ λ⁻⁵/(e^(hc/λkT) − 1) dλ
    let sicht = 0, hell = 0;
    for (let l = 380; l <= 780; l += 5) {
      const lm = l * 1e-9, x = h * c / (lm * k * key);
      const b = x > 700 ? 0 : 1 / (Math.pow(lm, 5) * (Math.exp(x) - 1));
      const v = 1.019 * Math.exp(-285.4 * Math.pow(l / 1000 - 0.559, 2));   // Augenempfindlichkeit V(λ)
      sicht += b * 5e-9; hell += b * v * 5e-9;
    }
    const r = { sicht: sicht / gesamt, lmw: 683 * hell / gesamt };
    lichtCache[key] = r;
    return r;
  }

  /** Farbe eines glühenden Körpers (Näherung nach T. Helland), etwas röter bei niedriger Temperatur. */
  function gluehfarbe(T) {
    const t = Math.max(T, 1000) / 100;
    let r, g, b;
    if (t <= 66) {
      r = 255; g = 99.47 * Math.log(t) - 161.12;
      b = t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
    } else {
      r = 329.7 * Math.pow(t - 60, -0.1332); g = 288.12 * Math.pow(t - 60, -0.0755); b = 255;
    }
    if (T < 1600) g *= BT.clamp((T - 700) / 900, 0.15, 1);
    return [r, g, b].map(v => Math.round(BT.clamp(v, 0, 255)));
  }
  const farbname = (T) => T < 800 ? BT.T('kein sichtbares Glühen', 'no visible glow') : T < 1200 ? BT.T('dunkelrot', 'dark red')
    : T < 1700 ? BT.T('kirschrot bis orange', 'cherry red to orange') : T < 2300 ? BT.T('gelborange', 'yellowish orange')
      : T < 3000 ? BT.T('warmweiß (gelblich)', 'warm white (yellowish)') : BT.T('hellweiß', 'bright white');

  const LICHT_NENN = pStrahlung(TN) * licht(TN).sicht;   // sichtbare Leistung bei Nennspannung

  BT.register({
    id: 'gluehlampe', name: 'Glühlampe',
    kurz: 'Ein Wolframdraht glüht weiß – einfache Lichtquelle, aber 95 % der Energie werden zu Wärme.',
    suchwoerter: ['glühbirne', 'birne', 'wolfram', 'glühfaden', 'halogen', 'einschaltstrom', 'farbtemperatur', 'kaltleiter', 'lampe', 'kfz-lampe'],
    symbol(svg) {
      BT.zweipol(svg, 'lampe', 15, 50, 145, 50, { halb: 34 });
    },
    abschnitte: {
      aufbau: `
        <p>Eine Glühlampe besteht aus einem dünnen, meist doppelt gewendelten <b>Glühfaden aus Wolfram</b>, der von zwei <b>Haltedrähten</b> getragen wird. Diese führen durch einen gasdichten Quetschfuß im Glas zum <b>Sockel</b> (Schraubsockel E27/E14, Bajonettsockel BA15s beim Auto). Der <b>Glaskolben</b> ist luftleer oder mit einem Schutzgas (Argon, Stickstoff, bei teuren Lampen Krypton) gefüllt, damit das heiße Wolfram nicht verbrennt.</p>
        <p>Wolfram hat den höchsten Schmelzpunkt aller Metalle (3422 °C). Trotzdem dampfen bei rund 2500 °C laufend Atome ab: Der Faden wird an einer Stelle dünner, dort heißer – und brennt irgendwann durch. Der dunkle Belag an alten Lampen ist niedergeschlagenes Wolfram.</p>
        <p>Die <b>Halogenlampe</b> ist eine Weiterentwicklung: Ein Zusatz von Brom oder Iod im kleinen Quarzglaskolben holt abgedampftes Wolfram zurück auf den Faden (<i>Halogen-Kreisprozess</i>). Dadurch darf der Faden heißer werden – das Licht ist weißer und die Ausbeute etwas höher.</p>
        <p>Im Schaltplan zeichnet man eine Lampe als <b>Kreis mit Kreuz</b> (Leuchtmelder nach DIN EN 60617).</p>`,
      funktion: `
        <p>Fließt Strom durch den Faden, wird er durch seinen Widerstand stark erwärmt (P = U · I). Ein heißer Körper sendet <b>Wärmestrahlung</b> aus – je heißer, desto mehr und desto kurzwelliger. Bei etwa 800 K (gut 500 °C) beginnt er <b>dunkelrot</b> zu glühen, bei 1500 K leuchtet er orange, bei rund 2700 K <b>gelblich-weiß</b>. Diese Temperatur nennt man die <b>Farbtemperatur</b> des Lichts: Glühlampen haben etwa 2700 K („warmweiß“), Halogenlampen 3000 K, Tageslicht etwa 6500 K.</p>
        <p>Das Problem: Selbst bei 2800 K liegt nur ein kleiner Teil der Strahlung im sichtbaren Bereich, der größte Teil ist unsichtbares <b>Infrarot</b>. Hinzu kommt Wärme, die über das Gas und die Haltedrähte abfließt. Unterm Strich werden nur etwa <b>5 %</b> der elektrischen Leistung zu Licht (in der Animation sind es bei Nennspannung gut 8 % der Leistung als sichtbare Strahlung), <b>rund 95 % zu Wärme</b>. Deshalb sind Glühlampen für die allgemeine Beleuchtung in der EU seit 2009–2012 schrittweise vom Markt genommen worden.</p>
        <p>Der Widerstand von Metallen steigt mit der Temperatur – Wolfram ist ein <b>Kaltleiter</b> (wie ein <a href="#ptc">PTC</a>, nur ohne Sprung). Kalt hat der Faden nur etwa <b>ein Zehntel bis ein Fünfzehntel</b> seines Betriebswiderstands. Im Moment des Einschaltens fließt deshalb ein <b>Einschaltstrom</b> vom 10- bis 15-fachen des Nennstroms. Nach wenigen Millisekunden ist der Faden heiß und der Strom sinkt auf den Nennwert.</p>
        <p class="merke">Glühlampen brennen meist beim Einschalten durch: Der hohe Einschaltstrom erhitzt die dünnste Stelle des Fadens schlagartig. Gleichzeitig regelt sich die Lampe selbst: Steigt die Spannung, steigt auch der Widerstand – der Strom wächst langsamer als die Spannung, die Kennlinie I(U) ist gekrümmt.</p>
        <p>Die Lebensdauer hängt extrem von der Spannung ab: 5 % Überspannung halbieren sie ungefähr, 5 % Unterspannung verdoppeln sie fast – allerdings wird das Licht dann deutlich röter und dunkler.</p>`,
      formeln: `
        <span class="formel">R(T) ≈ R<sub>20</sub> · (T / 293 K)<sup>1,2</sup> &nbsp;&nbsp; (Wolfram, grobe Näherung)</span>
        <span class="formel">R<sub>warm</sub> = U<sub>N</sub>² / P<sub>N</sub> &nbsp;&nbsp; z.&nbsp;B. 12 V, 21 W → 6,9 Ω; kalt nur ≈ 0,46 Ω</span>
        <span class="formel">I<sub>Einschalt</sub> = U / R<sub>kalt</sub> ≈ 10 … 15 · I<sub>N</sub></span>
        <span class="formel">P<sub>Strahlung</sub> = ε · σ · A · T⁴ &nbsp;&nbsp; (Stefan-Boltzmann: doppelte Temperatur, 16-fache Strahlung)</span>
        <span class="formel">λ<sub>max</sub> = 2898 µm·K / T &nbsp;&nbsp; (Wiensches Gesetz: bei 2800 K liegt das Maximum bei 1 µm – im Infrarot)</span>
        <span class="formel">Lichtausbeute η = Φ / P &nbsp;&nbsp; (Lichtstrom in Lumen je Watt)</span>
        <table>
          <tr><th>Lampe</th><th>Leistung</th><th>Lichtstrom</th><th>Lichtausbeute</th><th>Farbtemperatur</th></tr>
          <tr><td>Glühlampe E27, 230 V</td><td>60 W</td><td>≈ 710 lm</td><td>≈ 12 lm/W</td><td>2700 K</td></tr>
          <tr><td>Glühlampe E27, 230 V</td><td>100 W</td><td>≈ 1340 lm</td><td>≈ 13 lm/W</td><td>2800 K</td></tr>
          <tr><td>Halogen-Stiftsockel G4, 12 V</td><td>20 W</td><td>≈ 320 lm</td><td>≈ 16 lm/W</td><td>2800 K</td></tr>
          <tr><td>Kfz-Lampe P21W, 12 V</td><td>21 W</td><td>≈ 460 lm</td><td>≈ 22 lm/W</td><td>≈ 3000 K</td></tr>
          <tr><td>LED-Lampe E27 (Vergleich)</td><td>8 W</td><td>≈ 800 lm</td><td>≈ 100 … 150 lm/W</td><td>2700 … 6500 K</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: 12 V, 21 W, Fadentemperatur 2800 K bei Nennspannung, Kaltwiderstand 0,46 Ω, Zeitlupe 25×.</p>`,
      anwendungen: `
        <ul>
          <li><b>Früher</b> die Standard-Beleuchtung in Wohnung, Auto und Taschenlampe – heute fast überall durch LEDs ersetzt</li>
          <li><b>Kontroll- und Anzeigelampen</b> in alten Geräten, Modellbahnen und Spielautomaten</li>
          <li><b>Halogenlampen</b> in Scheinwerfern, Bühnen- und Fotolicht, wo ein lückenloses Farbspektrum gefragt ist</li>
          <li><b>Wärmequelle</b>: Infrarot-Heizstrahler, Brutlampen, Backofenlampe, früher sogar der „Easy-Bake“-Spielzeugofen</li>
          <li><b>Strombegrenzung</b>: Weil ihr Widerstand mit dem Strom steigt, schützt eine Glühlampe in Reihe Verstärkerausgänge oder Testaufbauten („Glühbirnen-Vorschaltung“ beim Reparieren von Netzteilen); im Wien-Brücken-Oszillator stabilisiert sie die Amplitude</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#led">LED</a>:</b> Die LED erzeugt Licht direkt im Halbleiter statt über Wärme und ist deshalb etwa zehnmal effizienter. Sie braucht aber einen Vorwiderstand oder Treiber, die Glühlampe nicht.</li>
          <li><b>Mit <a href="#ptc">PTC</a> und <a href="#ntc">NTC</a>:</b> Der Glühfaden ist selbst ein Kaltleiter. Gegen den Einschaltstrom großer Halogenanlagen schaltet man einen NTC (Heißleiter) in Reihe – kalt hochohmig, warm niederohmig.</li>
          <li><b>Mit <a href="#sicherung">Sicherung</a>:</b> Der Einschaltstromstoß kann flinke Sicherungen auslösen; für Lampenkreise nimmt man träge Sicherungen.</li>
          <li><b>Mit <a href="#transistor">Transistor</a> und <a href="#relais">Relais</a>:</b> Wer eine Lampe elektronisch schaltet, muss den Schalter auf den Einschaltstrom auslegen, nicht nur auf den Nennstrom.</li>
          <li><b>Mit <a href="#triac">Triac</a>:</b> Glühlampen lassen sich mit einem Phasenanschnitt-Dimmer stufenlos dimmen; ihr Licht wird dabei röter. LED-Lampen brauchen dafür eine eigens „dimmbare“ Elektronik.</li>
          <li><b>Mit <a href="#transformator">Transformator</a>:</b> 12-V-Halogenlampen hängen an einem Trafo oder elektronischen Vorschaltgerät.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Glühfaden: Temperatur, Farbe und Einschaltstrom',
      beschreibung: 'Stelle die Spannung ein und schalte die Lampe aus und wieder ein. Der kalte Faden hat nur ein Fünfzehntel seines Warmwiderstands – beim Einschalten schießt der Strom kurz hoch, bis der Faden glüht. Die Farbe folgt der Temperatur: dunkelrot, orange, gelblich-weiß. <i>Zeitlupe 25×.</i>',
      viewBox: '0 0 800 500',
      regler: [
        { id: 'U', label: 'Spannung U', min: 0, max: 14, schritt: 0.1, wert: 12, einheit: 'V' },
        { id: 'ein', label: 'Lichtschalter', typ: 'schalter', wert: true, an: 'Ein', aus: 'Aus' },
      ],
      setup(c) {
        const s = c.svg;
        c.T = T0; c.i = 0;
        BT.zweipol(s, 'quelle', 70, 110, 70, 250, { halb: 26, hilfe: [BT.T('Spannungsquelle', 'Voltage source'), ''],
          hilfeText: () => BT.T(`Liefert ${BT.fmt(c.p.U, 'V')} Gleichspannung (Nennspannung der Lampe: 12 V). Der Pluspol ist oben.`,
            `Supplies ${BT.fmt(c.p.U, 'V')} DC (rated voltage of the lamp: 12 V). The positive terminal is at the top.`) });
        BT.text(s, 50, 104, '+', 'beschr', 'end'); BT.text(s, 50, 268, '−', 'beschr', 'end');
        c.uText = BT.text(s, 104, 185, '', 'beschr', 'start');
        BT.draht(s, [[70, 110], [70, 60], [130, 60]]);
        c.schalter = BT.zweipol(s, 'schalter', 130, 60, 210, 60, { halb: 22, hilfe: [BT.T('Lichtschalter', 'Light switch'), ''],
          hilfeText: () => BT.T(`Gerade ${c.p.ein ? 'geschlossen' : 'offen'}. Schalte aus und wieder ein und beobachte die Stromspitze im Zeitdiagramm.`,
            `Currently ${c.p.ein ? 'closed' : 'open'}. Switch off and on again and watch the current spike in the time diagram.`) });
        BT.draht(s, [[210, 60], [300, 60], [300, 110]]);
        const lampe = BT.zweipol(s, 'lampe', 300, 110, 300, 250, { halb: 30, hilfe: [BT.T('Glühlampe (Schaltzeichen)', 'Light bulb (circuit symbol)'), ''],
          hilfeText: () => BT.T(`Kreis mit Kreuz nach DIN EN 60617. Widerstand gerade ${BT.fmt(rVonT(c.T), 'Ω')}, Strom ${BT.fmt(c.i, 'A')}.`,
            `Circle with a cross according to IEC 60617. Resistance right now ${BT.fmt(rVonT(c.T), 'Ω')}, current ${BT.fmt(c.i, 'A')}.`) });
        c.symKreis = lampe.sym.querySelector('circle');
        BT.draht(s, [[300, 250], [300, 300], [70, 300], [70, 250]]);
        c.fluss = new BT.Fluss(s, 'M70,250 L70,300 L300,300 L300,250 L300,110 L300,60 L210,60 L130,60 L70,60 L70,110', 28);
        c.rText = BT.text(s, 185, 330, '', 'klein-beschr');
        c.zustand = BT.text(s, 185, 352, '', 'beschr');

        // Glühlampe als Bild: Glaskolben, Haltedrähte, Wendel, Sockel
        const bx = 450, by = 140;
        const kolben = BT.el(s, 'g');
        BT.el(kolben, 'path', { d: `M ${bx - 24} 200 C ${bx - 26} 186, ${bx - 62} 172, ${bx - 62} ${by} A 62 62 0 1 1 ${bx + 62} ${by} C ${bx + 62} 172, ${bx + 26} 186, ${bx + 24} 200 Z`, class: 'glas' });
        c.schein = BT.el(kolben, 'circle', { cx: bx, cy: by - 6, r: 46, class: 'deko' });
        BT.el(kolben, 'path', { d: `M ${bx - 10} 200 L ${bx - 10} 150 L ${bx - 26} ${by - 20} M ${bx + 10} 200 L ${bx + 10} 150 L ${bx + 26} ${by - 20} M ${bx} 200 L ${bx} ${by - 13}`, style: 'stroke:var(--metall);stroke-width:2;fill:none' });
        let wendel = `M ${bx - 26} ${by - 20}`;
        for (let k = 1; k <= 13; k++) wendel += ` L ${bx - 26 + k * 4} ${by - 20 + (k % 2 ? -7 : 7) * (k < 13 ? 1 : 0)}`;
        BT.el(kolben, 'path', { d: wendel, style: 'stroke:var(--draht);stroke-width:2.2;fill:none;stroke-linejoin:round' });
        c.faden = BT.el(kolben, 'path', { d: wendel, style: 'stroke-width:3;fill:none;stroke-linejoin:round', class: 'deko' });
        BT.el(kolben, 'rect', { x: bx - 24, y: 200, width: 48, height: 40, rx: 4, class: 'metall' });
        for (let k = 0; k < 4; k++) BT.el(kolben, 'path', { d: `M ${bx - 24} ${206 + k * 9} L ${bx + 24} ${210 + k * 9}`, style: 'stroke:var(--draht);stroke-width:1.2;fill:none' });
        BT.el(kolben, 'path', { d: `M ${bx - 10} 240 L ${bx + 10} 240 L ${bx + 6} 250 L ${bx - 6} 250 Z`, style: 'fill:var(--draht)' });
        BT.hilfe(BT.treffer(kolben, bx - 64, by - 64, 128, 190), BT.T('Glühlampe von innen', 'Inside the light bulb'),
          () => BT.T(`Wolframwendel bei ${Math.round(c.T)} K (${Math.round(c.T - 273)} °C) – Farbe: ${farbname(c.T)}. Haltedrähte führen den Strom zum Sockel; der Kolben ist mit Schutzgas gefüllt, damit der Faden nicht verbrennt.`,
            `Tungsten coil at ${Math.round(c.T)} K (${Math.round(c.T - 273)} °C) – colour: ${farbname(c.T)}. Support wires carry the current to the base; the bulb is filled with inert gas so the filament does not burn.`));
        BT.text(s, bx, 272, BT.T('Wolframwendel im Glaskolben', 'Tungsten coil in the glass bulb'), 'klein-beschr');
        c.tText = BT.text(s, bx, 292, '', 'beschr');

        // Kennlinie I(U) im eingeschwungenen Zustand
        c.kl = new BT.Kennlinie(s, { x: 600, y: 70, b: 175, h: 190, xmin: 0, xmax: 14, ymin: 0, ymax: 2.4,
          xname: 'U in V', yname: 'I in A', titel: BT.T('Kennlinie I(U)', 'Characteristic I(U)'),
          fn: (u) => u / rVonT(tStationaer(u)),
          hilfe: BT.T('Dick: Strom bei heißem Faden – die Kurve biegt sich nach rechts, weil der Widerstand mit der Temperatur steigt. Gerade: ein fester Widerstand mit 6,9 Ω. Steile Linie: kalter Faden (0,46 Ω) – darauf startet der Arbeitspunkt beim Einschalten.',
            'Thick: current with a hot filament – the curve bends to the right because the resistance rises with temperature. Straight line: a fixed resistor of 6.9 Ω. Steep line: cold filament (0.46 Ω) – the operating point starts on it when switching on.') });
        const xp = v => c.kl.xp(v), yp = v => c.kl.yp(v);
        BT.el(c.kl.g, 'line', { x1: xp(0), y1: yp(0), x2: xp(14), y2: yp(14 / RN), class: 'kurve kurve2', style: 'stroke-dasharray:5 4' });
        BT.el(c.kl.g, 'line', { x1: xp(0), y1: yp(0), x2: xp(2.4 * R0), y2: yp(2.4), class: 'kurve kurve3', style: 'stroke-dasharray:2 4' });
        c.kl.g.appendChild(c.kl.punkt);
        BT.text(s, 600, 296, BT.T('— Glühlampe (heiß)', '— light bulb (hot)'), 'legende kurve1', 'start');
        BT.text(s, 600, 312, BT.T('- - fester Widerstand 6,9 Ω', '- - fixed resistor 6.9 Ω'), 'legende kurve2', 'start');
        BT.text(s, 600, 328, BT.T('··· kalter Faden 0,46 Ω', '··· cold filament 0.46 Ω'), 'legende kurve3', 'start');

        c.graph = new BT.Zeitgraph(s, { x: 110, y: 395, b: 650, h: 80, spanne: 4, ymin: 0, ymax: 30,
          ymaxText: '30 A', yminText: '0', titel: BT.T('Einschalten', 'Switching on'),
          kurven: [{ klasse: 'kurve1', name: BT.T('Strom i', 'current i') }, { klasse: 'kurve2', name: BT.T('Fadentemperatur (oben = 3000 K)', 'filament temperature (top = 3000 K)') }] });
      },
      aenderung(c, id) {
        c.schalter.g.setzen(c.p.ein);
        BT.setText(c.uText, BT.fmt(c.p.U, 'V'));
        c.Tss = tStationaer(c.p.U);
      },
      update(c, dt) {
        const n = 20, h = dt / ZEITLUPE / n;
        let iMax = 0;
        for (let k = 0; k < n; k++) {
          const R = rVonT(c.T);
          const i = c.p.ein ? c.p.U / R : 0;
          const pel = i * i * R;
          c.T = BT.clamp(c.T + (pel - pVerlust(c.T)) / CTH * h, T0, 4000);
          c.i = i; iMax = Math.max(iMax, i);
        }
        const R = rVonT(c.T), P = c.i * c.i * R;
        const l = licht(c.T), pStr = pStrahlung(c.T);
        const pLicht = pStr * l.sicht;
        const lumen = pStr * l.lmw;
        c.graph.add(c.t, [iMax, c.T / 100]);
        const hell = BT.clamp(Math.sqrt(pLicht / LICHT_NENN), 0, 1.15);
        const rgb = gluehfarbe(c.T);
        const glut = BT.clamp((c.T - 750) / 900, 0, 1);
        const weiss = rgb.map(v => Math.round(v + (255 - v) * 0.6 * BT.clamp(hell, 0, 1)));   // der Faden selbst wirkt heller als sein Schein
        c.faden.style.stroke = `rgba(${weiss[0]},${weiss[1]},${weiss[2]},${glut.toFixed(3)})`;
        c.faden.style.filter = glut > 0.3 ? `drop-shadow(0 0 ${(2 + 6 * hell).toFixed(1)}px rgb(${rgb.join(',')}))` : 'none';
        BT.leuchte(c.schein, rgb, hell * 0.55);
        c.schein.style.opacity = glut > 0.05 ? 1 : 0;
        BT.leuchte(c.symKreis, rgb, hell);
        c.fluss.setV(c.p.ein ? BT.vAusStrom(c.i, 0.05) : 0);
        c.kl.setPunkt(c.p.ein ? c.p.U : 0, c.i);
        BT.setText(c.tText, `${Math.round(c.T)} K ≈ ${Math.round(c.T - 273)} °C`);
        BT.setText(c.rText, BT.T(`R = ${BT.fmt(R, 'Ω')} (kalt ${BT.fmt(R0, 'Ω')}, heiß ${BT.fmt(RN, 'Ω')})`, `R = ${BT.fmt(R, 'Ω')} (cold ${BT.fmt(R0, 'Ω')}, hot ${BT.fmt(RN, 'Ω')})`));
        const iSs = c.p.U / rVonT(c.Tss);
        const anlauf = c.p.ein && c.i > 2.5 * iSs && c.i > 0.05;
        const heizt = c.p.ein && c.T < c.Tss - 60;
        BT.setText(c.zustand, !c.p.ein ? (c.T > 400 ? BT.T('aus – der Faden kühlt ab', 'off – the filament cools down') : BT.T('aus', 'off'))
          : anlauf ? BT.T('Einschaltstromstoß!', 'Inrush current!') : heizt ? BT.T('Faden heizt sich auf …', 'filament heating up …')
            : c.T > c.Tss + 60 ? BT.T('Faden kühlt ab …', 'filament cooling down …') : c.p.U < 0.05 ? BT.T('keine Spannung', 'no voltage') : BT.T('eingeschwungen', 'steady state'));
        c.anzeige(BT.T('Strom i', 'Current i'), BT.fmt(c.i, 'A'), anlauf);
        c.anzeige(BT.T('Fadenwiderstand R', 'Filament resistance R'), BT.fmt(R, 'Ω'));
        c.anzeige(BT.T('Fadentemperatur', 'Filament temperature'), Math.round(c.T) + ' K');
        c.anzeige(BT.T('Lichtfarbe', 'Light colour'), farbname(c.T));
        c.anzeige(BT.T('Elektrische Leistung', 'Electrical power'), BT.fmt(P, 'W'));
        c.anzeige(BT.T('Davon sichtbares Licht', 'Of which visible light'), P > 0.01 ? BT.fmt(100 * pLicht / P, '%') : '0 %');
        c.anzeige(BT.T('Lichtstrom', 'Luminous flux'), Math.round(lumen) + ' lm');
        c.anzeige(BT.T('Lichtausbeute', 'Luminous efficacy'), P > 0.01 ? (lumen / P).toFixed(1).replace('.', BT.sprache === 'en' ? '.' : ',') + ' lm/W' : '–');
        c.anzeige(BT.T('LED (150 lm/W) für gleiches Licht', 'LED (150 lm/W) for the same light'), lumen >= 1 ? BT.fmt(lumen / LED_LMW, 'W') : '–');
        c.anzeige(BT.T('Spitzenstrom beim Einschalten', 'Peak current at switch-on'), BT.fmt(c.p.U / R0, 'A') + ` (${Math.round(RN / R0)} × I_N)`);
        c.fluss.step(dt);
      },
    }],
  });
})();
