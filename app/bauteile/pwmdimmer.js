/* Schaltung: PWM-Dimmer */
(() => {
  const UB = 12;                       // Versorgung der Last
  const RDS = 0.025;                   // IRLZ44N bei U_GS = 5 V
  const UF = 0.45;                     // Schottky-Freilaufdiode
  const R_MOT = 4, L_MOT = 2e-3, KE = 0.75;   // Motor: Wicklung 4 Ω, 2 mH; Gegenspannung ≈ 0,75 · D · U_B (vereinfacht)
  const LUPE = 2.5;                    // Zeitlupe: eine PWM-Periode dauert in der Animation 2,5 s
  const XL = 520;                      // Spalte der Last
  const LASTEN = {
    led: { pmax: 12, name: ['LED-Streifen', 'LED strip'], daten: '12 V / 12 W' },
    lampe: { pmax: 21, name: ['Glühlampe', 'Filament lamp'], daten: '12 V / 21 W' },
    motor: { pmax: null, name: ['Motor', 'Motor'], daten: '12 V, 4 Ω' },
  };

  /** Empfundene Helligkeit nach CIE L* (0…1) aus der relativen Leuchtdichte Y (0…1). */
  const lstern = (Y) => (Y > 0.008856 ? 1.16 * Math.cbrt(Y) - 0.16 : 9.033 * Y);
  /** Relative Lichtmenge aus dem Tastgrad: LED linear, Glühlampe ≈ D^1,7 (Lichtstrom ∝ U^3,4 bei U_eff = √D · U_B). */
  const licht = (last, D) => (last === 'lampe' ? Math.pow(D, 1.7) : D);
  const prozent = (v) => Math.round(v * 100) + ' %';

  /** Lokales Diagramm mit Skalenwerten (BT.Zeitgraph rollt in Echtzeit – hier wird ein stehendes
   *  Oszilloskopbild mit echter Zeitachse gebraucht, BT.Kennlinie kennt nur eine Kurve). */
  function diagramm(s, o) {
    const d = Object.assign({ kurven: [{ klasse: 'kurve1' }], xticks: [], yticks: [] }, o);
    const { x, y, b, h } = d;
    d.g = BT.el(s, 'g', { class: 'graph' });
    BT.el(d.g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    d.xp = (v) => x + (BT.clamp(v, d.xmin, d.xmax) - d.xmin) / (d.xmax - d.xmin) * b;
    d.yp = (v) => y + h - (BT.clamp(v, d.ymin, d.ymax) - d.ymin) / (d.ymax - d.ymin) * h;
    d.skala = BT.el(d.g, 'g');
    d.setSkala = (xticks, yticks) => {
      d.skala.innerHTML = '';
      for (const [v, t] of yticks) {
        BT.el(d.skala, 'line', { x1: x, x2: x + b, y1: d.yp(v), y2: d.yp(v), class: 'gitter' });
        BT.text(d.skala, x - 4, d.yp(v) + 4, t, 'achse', 'end');
      }
      for (const [v, t] of xticks) {
        BT.el(d.skala, 'line', { x1: d.xp(v), x2: d.xp(v), y1: y, y2: y + h, class: 'gitter' });
        BT.text(d.skala, d.xp(v), y + h + 14, t, 'achse');
      }
    };
    d.setSkala(d.xticks, d.yticks);
    if (d.titel) BT.text(d.g, d.titelX ?? x, d.titelY ?? y - 8, d.titel, 'graph-titel', 'start');
    if (d.xname) d.xnameText = BT.text(d.g, x + b, y + h + (d.xnameY || 28), d.xname, 'achse', 'end');
    d.linien = d.kurven.map(k => BT.el(d.g, 'polyline', { class: 'kurve ' + k.klasse, fill: 'none' }));
    let lx = x + b;
    for (let i = d.kurven.length - 1; i >= 0; i--) {
      const k = d.kurven[i];
      if (!k.name) continue;
      BT.text(d.g, lx, y - 8, k.name, 'legende ' + k.klasse, 'end');
      lx -= String(BT.tr(k.name)).length * 7 + 14;
    }
    d.setPunkte = (i, pkt) => d.linien[i].setAttribute('points', pkt.map(([a, b2]) => d.xp(a).toFixed(1) + ',' + d.yp(b2).toFixed(1)).join(' '));
    BT.hilfe(BT.treffer(d.g, x, y, b, h), d.hilfeTitel, d.hilfe);
    return d;
  }

  /** Laststrom über eine Periode: Ohmsche Last springt, der Motor (R-L mit Gegenspannung) folgt
   *  exponentiell und treibt den Strom in den Pausen über die Freilaufdiode weiter (stationärer Zustand). */
  function rechne(p) {
    const f = Math.pow(10, p.flog), T = 1 / f, D = p.D / 100;
    const r = { f, T, D, ug: p.quelle === 'ne555' ? 10.5 : 5 };
    if (p.last !== 'motor') {
      const ion = LASTEN[p.last].pmax / UB;
      r.ion = ion;
      r.iAt = (t) => ((t % T) < D * T ? ion : 0);
      r.iMittel = D * ion;
      r.pQuelle = D * UB * ion;
      r.imax = ion;
      r.luecke = false;
      return r;
    }
    const tau = L_MOT / R_MOT, E = KE * D * UB;
    const Iinf = (UB - E) / R_MOT, If = (E + UF) / R_MOT;
    const ton = D * T, toff = T - ton;
    const ende = (i0) => Iinf + (i0 - Iinf) * Math.exp(-ton / tau);
    const nachAus = (i1) => {
      if (i1 <= 0) return 0;
      const t0 = tau * Math.log((i1 + If) / If);
      return t0 <= toff ? 0 : -If + (i1 + If) * Math.exp(-toff / tau);
    };
    let i0 = 0;
    for (let k = 0; k < 400; k++) { const neu = nachAus(ende(i0)); if (Math.abs(neu - i0) < 1e-9) { i0 = neu; break; } i0 = neu; }
    const i1 = ton > 0 ? ende(i0) : i0;
    r.E = E; r.tau = tau; r.i0 = i0; r.i1 = i1;
    r.iAt = (t) => {
      const tp = t % T;
      if (tp < ton) return Math.max(0, Iinf + (i0 - Iinf) * Math.exp(-tp / tau));
      const ta = tp - ton;
      return Math.max(0, -If + (i1 + If) * Math.exp(-ta / tau));
    };
    // Mittelwerte numerisch über eine Periode
    let summe = 0, summeEin = 0, nullen = 0;
    const n = 600;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n * T, i = r.iAt(t);
      summe += i; if (t < ton) summeEin += i; if (i < 1e-6) nullen++;
    }
    r.iMittel = summe / n;
    r.pQuelle = UB * summeEin / n;
    r.luecke = nullen > 2 && D > 0 && D < 1;
    r.imax = Math.max(0.05, Iinf);
    r.ion = Iinf;
    return r;
  }

  BT.register({
    id: 'pwmdimmer', name: 'PWM-Dimmer',
    kurz: 'Ein MOSFET schaltet die Last viele hundert Mal pro Sekunde ganz ein und ganz aus. Das Verhältnis von Ein- zu Auszeit bestimmt die Helligkeit – fast ohne Verluste.',
    suchwoerter: ['pwm', 'pulsweitenmodulation', 'dimmer', 'dimmen', 'tastgrad', 'tastverhältnis', 'duty cycle', 'led-streifen', 'mosfet', 'logic-level', 'irlz44n', 'analogwrite', 'flimmern', 'freilaufdiode', 'motordrehzahl', 'lüfter', 'gamma'],
    symbol(svg) {
      BT.zweipol(svg, 'LED', 112, 4, 112, 40, { halb: 12, hilfe: false });
      const q = BT.fet(svg, 82, 56, 'mosfet-n', { h: 16 });
      BT.draht(svg, [[112, 40], q.d]);
      BT.draht(svg, [q.s, [112, 76]]);
      BT.masseSym(svg, 112, 76);
      BT.draht(svg, [[14, 56], q.gate]);
      BT.el(svg, 'polyline', { points: '8,44 8,30 18,30 18,44 30,44 30,30 40,30 40,44 52,44', class: 'draht duenn', fill: 'none' });
      BT.text(svg, 136, 14, '+U', 'klein-beschr', 'start');
    },
    abschnitte: {
      aufbau: `
        <p>Ein PWM-Dimmer besteht aus drei Teilen: einer <b>Steuerung</b>, die ein Rechtecksignal mit einstellbarem Tastgrad erzeugt, einem <b>Leistungsschalter</b> und der <b>Last</b>. Die Bauteile im Einzelnen:</p>
        <ul>
          <li><b>PWM-Quelle</b>: ein <a href="#mikrocontroller">Mikrocontroller</a> (beim Arduino mit <code>analogWrite()</code>, 8 Bit, etwa 490 Hz) oder ein <a href="#ne555">NE555</a> als astabile Kippstufe. Beim 555 teilen zwei Dioden und ein Poti den Lade- und den Entladeweg des Zeitkondensators auf, sodass sich der Tastgrad zwischen etwa 5 und 95 % verstellen lässt, ohne dass sich die Frequenz stark ändert. Diese Beschaltung ist in der Animation nicht gezeichnet.</li>
          <li><b>Gate-Widerstand</b> R<sub>G</sub> (≈ 100 Ω): begrenzt den Umladestrom des Gates und dämpft Schwingungen auf der Leitung.</li>
          <li><b>Pull-down-Widerstand</b> (10 kΩ) vom Gate nach Masse: hält den MOSFET sicher aus, solange der Steuerausgang noch offen ist – etwa beim Start des Mikrocontrollers.</li>
          <li><b>Logic-Level-MOSFET</b> (N-Kanal, <a href="#mosfet">Anreicherungstyp</a>) als <b>Low-Side-Schalter</b> zwischen Last und Masse. „Logic Level“ heißt: Er ist schon mit 4,5 bis 5 V am Gate voll durchgeschaltet. Typisch sind IRLZ44N, IRLB8721 oder für kleine Ströme der AO3400 im SOT-23-Gehäuse.</li>
          <li><b>Last</b> zwischen Pluspol und Drain: ein <a href="#led">LED-Streifen</a> (je drei LEDs mit Vorwiderstand in Reihe, viele solche Segmente parallel), eine <a href="#gluehlampe">Glühlampe</a> oder ein <a href="#gleichstrommotor">Gleichstrommotor</a>.</li>
          <li><b>Freilaufdiode</b> parallel zu jeder induktiven Last (Motor, <a href="#relais">Relais</a>, Magnetventil), am besten eine schnelle <a href="#schottky">Schottky-Diode</a> wie 1N5819 oder SS34.</li>
        </ul>
        <p>Dazu gehören ein <a href="#elko">Elko</a> an der Versorgung, der die Stromstöße beim Schalten abfängt, und dicke, kurze Leitungen im Laststromkreis.</p>`,
      funktion: `
        <p><b>Pulsweitenmodulation</b> (PWM) heißt: Die Last wird nicht mit einer kleineren Spannung betrieben, sondern sehr schnell ganz ein- und ganz ausgeschaltet. Die Periodendauer T bleibt gleich, nur die Einschaltzeit t<sub>ein</sub> ändert sich. Ihr Anteil an der Periode ist der <b>Tastgrad</b> D (englisch <i>duty cycle</i>). Im Mittel bekommt die Last D · U<sub>B</sub> und die Leistung D · P<sub>max</sub>.</p>
        <p class="merke">Der MOSFET kennt nur „ganz an“ (wenige Milliohm, kaum Spannung, kaum Verlust) und „ganz aus“ (kein Strom, kein Verlust). Deshalb wird er auch bei 10 A kaum warm. Ein Vorwiderstand oder ein Transistor im Teilbetrieb würde dagegen die gesamte Differenzleistung verheizen.</p>
        <p>Ob das Auge das Ein und Aus bemerkt, hängt von der <b>Frequenz</b> ab. Unterhalb von etwa 60 bis 100 Hz sieht man ein deutliches <b>Flimmern</b>. Darüber verschmilzt das Licht für ruhig blickende Augen, aber bei schnellen Augenbewegungen oder bewegten Gegenständen zerfällt eine Leuchte noch bis in den Kilohertzbereich in eine Kette einzelner Bilder (<i>Perlschnur-</i> oder <i>stroboskopischer Effekt</i>). Gute LED-Treiber arbeiten deshalb mit einigen Kilohertz; die Empfehlung IEEE 1789 hält Flimmern oberhalb von etwa 3 kHz für unbedenklich. Eine Glühlampe flimmert viel weniger: Ihre Wendel kühlt in den kurzen Pausen kaum ab.</p>
        <p>Das <b>Helligkeitsempfinden</b> ist nicht linear: Das Auge reagiert ungefähr auf das Verhältnis zweier Helligkeiten, nicht auf ihren Unterschied. 10 % Lichtleistung wirken schon wie etwa 38 % Helligkeit, 50 % wie gut drei Viertel (Helligkeitsmaß L* der CIE). Wer gleichmäßig dimmen will, rechnet im Mikrocontroller mit einer <b>Gamma-Korrektur</b> (Tastgrad ≈ Stellwert<sup>2,2</sup> bis Stellwert<sup>2,8</sup>) und braucht für die dunklen Stufen mehr als 8 Bit Auflösung.</p>
        <p>Beim <b>Motor</b> wirkt die Induktivität der Wicklung: Der Strom steigt beim Einschalten langsam an und will beim Ausschalten weiterfließen. Ohne Freilaufdiode würde die Wicklung die Drain-Spannung so weit hochtreiben, bis der MOSFET durchbricht. Mit Diode fließt der Strom in der Pause im Kreis aus Wicklung und Diode weiter und klingt langsam ab. Ist die Frequenz zu niedrig, sinkt er bis auf null (<i>lückender Strom</i>), der Motor ruckelt und brummt. Zwischen etwa 20 Hz und 16 kHz hört man die Wicklung außerdem pfeifen – Lüfter und Motortreiber arbeiten deshalb meist mit 20 bis 25 kHz.</p>`,
      formeln: `
        <span class="formel">T = 1 / f &nbsp;&nbsp; D = t<sub>ein</sub> / T</span>
        <span class="formel">U<sub>mittel</sub> = D · U<sub>B</sub> &nbsp;&nbsp; I<sub>mittel</sub> = D · I<sub>max</sub> &nbsp;&nbsp; P = D · P<sub>max</sub> &nbsp;&nbsp; (ohmsche Last)</span>
        <span class="formel">P<sub>MOSFET</sub> ≈ D · I<sub>max</sub>² · R<sub>DS,on</sub> + Schaltverluste</span>
        <span class="formel">Umschaltzeit ≈ Q<sub>G</sub> / I<sub>G</sub> &nbsp;&nbsp; (Gate-Ladung durch Gate-Strom)</span>
        <span class="formel">empfundene Helligkeit (CIE L*): L* = 1,16 · ∛Y − 0,16 &nbsp;&nbsp; (Y = relative Lichtmenge, für Y &gt; 0,9 %)</span>
        <table>
          <tr><th>Bauteil</th><th>Kennwert</th><th>Typischer Wert</th></tr>
          <tr><td>IRLZ44N (Logic Level)</td><td>U<sub>DS</sub>, I<sub>D</sub></td><td>55 V, 47 A</td></tr>
          <tr><td></td><td>R<sub>DS,on</sub> bei 10 / 5 / 4 V</td><td>22 / 25 / 35 mΩ</td></tr>
          <tr><td></td><td>U<sub>GS(th)</sub>, Q<sub>G</sub></td><td>1 … 2 V, ≈ 48 nC</td></tr>
          <tr><td>AO3400 (SOT-23)</td><td>U<sub>DS</sub>, I<sub>D</sub>, R<sub>DS,on</sub> bei 4,5 V</td><td>30 V, 5,8 A, ≤ 33 mΩ (typ. 19 mΩ)</td></tr>
          <tr><td>IRF540N (<i>kein</i> Logic Level)</td><td>R<sub>DS,on</sub> bei 10 V, U<sub>GS(th)</sub></td><td>44 mΩ, 2 … 4 V – an 5 V nur halb durchgesteuert</td></tr>
          <tr><td>Arduino Uno <code>analogWrite()</code></td><td>Frequenz, Auflösung</td><td>≈ 490 Hz (Pin 5 und 6: ≈ 980 Hz), 8 Bit</td></tr>
          <tr><td>NE555-Dimmer</td><td>Tastgrad, Frequenz</td><td>≈ 5 … 95 %, je nach R und C 100 Hz … 30 kHz</td></tr>
          <tr><td>1N5819 / SS34</td><td>Schottky-Freilaufdiode</td><td>40 V, 1 A bzw. 3 A, U<sub>F</sub> ≤ 0,6 V bzw. ≤ 0,5 V bei Nennstrom</td></tr>
          <tr><td>Gate-Widerstand / Pull-down</td><td>übliche Werte</td><td>47 … 220 Ω / 10 … 100 kΩ</td></tr>
        </table>
        <p class="klein">Richtwerte nach typischen Datenblättern. In der Animation: 12 V, IRLZ44N, LED-Streifen 12 W, Glühlampe 21 W, Motor mit 4 Ω und 2 mH Wicklung; seine Gegenspannung ist vereinfacht als 0,75 · D · U<sub>B</sub> angenommen. Das Oszilloskopbild zeigt drei Perioden mit echter Zeitachse; der Leuchtpunkt läuft in Zeitlupe (eine Periode = 2,5 s).</p>`,
      anwendungen: `
        <ul>
          <li><b>LED-Streifen und LED-Leuchten</b> dimmen, auch RGB-Streifen mit drei MOSFETs für Rot, Grün und Blau</li>
          <li><b>Hintergrundbeleuchtung</b> von Displays und Bildschirmen</li>
          <li><b>Drehzahl von Lüftern und Pumpen</b>: PC-Lüfter mit vier Anschlüssen bekommen ein 25-kHz-PWM-Signal</li>
          <li><b>Motordrehzahl</b> in Akkuschraubern, Modellbau und Spielzeug; für beide Drehrichtungen mit <a href="#hbruecke">H-Brücke</a></li>
          <li><b>Heizelemente</b>, Lötkolben und 3D-Drucker-Heizbetten – hier reicht wegen der großen Wärmeträgheit eine sehr niedrige Frequenz</li>
          <li><b>Schaltnetzteile</b> und <a href="#schaltregler">Schaltregler</a> beruhen auf demselben Prinzip, regeln den Tastgrad aber automatisch nach</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#mosfet">MOSFET</a>:</b> Entscheidend ist, dass er bei der vorhandenen Gate-Spannung voll durchschaltet – ein normaler MOSFET wie der IRF540N bleibt an 5 V halb leitend und wird heiß. Die Gate-Kapazität muss bei jedem Schaltvorgang umgeladen werden; bei hohen Frequenzen braucht man einen Gate-Treiber.</li>
          <li><b>Mit <a href="#ne555">NE555</a> oder <a href="#mikrocontroller">Mikrocontroller</a>:</b> Der 555 ist die einfachste PWM-Quelle ohne Programm; der Mikrocontroller kann zusätzlich Gamma-Korrektur, sanftes Ein- und Ausblenden und Fernbedienung.</li>
          <li><b>Mit <a href="#led">LED</a>:</b> Die Helligkeit folgt fast linear dem mittleren Strom, die Farbe bleibt gleich – anders als beim Absenken der Spannung, bei dem LEDs unterhalb ihrer Flussspannung einfach ausgehen.</li>
          <li><b>Mit <a href="#gluehlampe">Glühlampe</a>:</b> Der kalte Glühfaden hat einen viel kleineren Widerstand; beim Einschalten fließt kurz ein Vielfaches des Nennstroms. Der MOSFET muss diesen Einschaltstrom aushalten.</li>
          <li><b>Mit <a href="#gleichstrommotor">Gleichstrommotor</a> und <a href="#diode">Diode</a>:</b> Die Freilaufdiode ist Pflicht. Sie muss schnell sein und den vollen Motorstrom tragen; langsame Gleichrichterdioden wie die 1N4007 werden bei einigen Kilohertz heiß.</li>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> Gate-Widerstand und Pull-down gehören immer dazu; ohne Pull-down kann ein offenes Gate den MOSFET halb einschalten.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> Ein Elko an der Versorgung liefert die Stromspitzen. Einen Kondensator parallel zu einer LED-Last zu setzen, wäre dagegen falsch: Er würde bei jedem Einschalten kurzgeschlossen.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Tastgrad, Frequenz und Flimmern',
      beschreibung: 'Die Steuerung schaltet den Logic-Level-MOSFET mit dem eingestellten Tastgrad ein und aus. Das Oszilloskop unten zeigt drei Perioden von Gate-Spannung und Laststrom mit echter Zeitachse; der Leuchtpunkt läuft in Zeitlupe (eine Periode = 2,5 s), und farbig markierte Leitungen führen gerade High-Pegel. Unter etwa 100 Hz flimmert die LED – das Flimmern ist in derselben Zeitlupe gezeigt. Beim Motor siehst du, wie die Freilaufdiode den Strom in den Pausen übernimmt.',
      viewBox: '0 0 800 660',
      regler: [
        { id: 'quelle', label: 'PWM-Quelle', typ: 'auswahl', wert: 'mc', optionen: [['mc', 'Mikrocontroller (5 V)'], ['ne555', 'NE555 (an 12 V)']] },
        { id: 'last', label: 'Last', typ: 'auswahl', wert: 'led', optionen: [['led', 'LED-Streifen 12 W'], ['lampe', 'Glühlampe 21 W'], ['motor', 'Motor mit Freilaufdiode']] },
        { id: 'D', label: 'Tastgrad D', min: 0, max: 100, schritt: 1, wert: 30, format: (v) => Math.round(v) + ' %' },
        { id: 'flog', label: 'PWM-Frequenz f', min: 0.7, max: 4.3, schritt: 0.01, wert: 2.69, format: (v) => BT.fmt(Math.pow(10, v), 'Hz', 2) },
      ],
      setup(c) {
        const s = c.svg;
        c.phase = 0;
        // Versorgung
        BT.zweipol(s, 'bat', 50, 170, 50, 290, { halb: 22, hilfeText: BT.T('Versorgung 12 V für die Last, oben der Pluspol. Ein Elko direkt daneben (nicht gezeichnet) liefert die kurzen Stromspitzen beim Einschalten.', 'Supply 12 V for the load, positive terminal on top. An electrolytic capacitor right next to it (not drawn) supplies the short current peaks at switch-on.') });
        BT.text(s, 74, 235, '12 V', 'beschr', 'start');
        BT.draht(s, [[50, 170], [50, 50], [XL, 50]]);
        BT.draht(s, [[50, 290], [50, 470], [XL, 470], [XL, 414]]);
        // Steuerung (Mikrocontroller oder NE555)
        const blk = BT.block(s, 130, 160, 140, 140, '', { vcc: ['oben', 0.5], gnd: ['unten', 0.5], out: ['rechts', 0.5] }, {
          titel: BT.T('PWM-Quelle', 'PWM source'),
          hilfeText: () => (c.p.quelle === 'mc'
            ? BT.T(`Mikrocontroller, z. B. Arduino Nano, versorgt über seinen Spannungsregler am Eingang VIN. Ein Timer schaltet den Ausgang D9 mit ${BT.fmt(c.r.f, 'Hz')} und ${Math.round(c.r.D * 100)} % Tastgrad zwischen 0 und 5 V um.`,
              `Microcontroller, e.g. Arduino Nano, powered via its voltage regulator at the VIN input. A timer switches output D9 between 0 and 5 V at ${BT.fmt(c.r.f, 'Hz')} and ${Math.round(c.r.D * 100)} % duty cycle.`)
            : BT.T(`NE555 als astabile Kippstufe direkt an 12 V. Poti, zwei Dioden und der Zeitkondensator (hier nicht gezeichnet) stellen ${BT.fmt(c.r.f, 'Hz')} und ${Math.round(c.r.D * 100)} % Tastgrad ein. Sein Ausgang (Pin 3) liefert etwa 10,5 V.`,
              `NE555 as an astable multivibrator directly on 12 V. Pot, two diodes and the timing capacitor (not drawn here) set ${BT.fmt(c.r.f, 'Hz')} and ${Math.round(c.r.D * 100)} % duty cycle. Its output (pin 3) delivers about 10.5 V.`)) });
        c.blkName = BT.text(s, 200, 222, '', 'gross-beschr');
        c.blkTyp = BT.text(s, 200, 246, '', 'klein-beschr');
        c.pinV = BT.text(s, 206, 180, '', 'achse', 'start');
        c.pinG = BT.text(s, 206, 292, '', 'achse', 'start');
        c.pinO = BT.text(s, 262, 226, '', 'achse', 'end');
        BT.draht(s, [blk.vcc, [200, 50]]); BT.knoten(s, 200, 50);
        BT.draht(s, [blk.gnd, [200, 470]]); BT.knoten(s, 200, 470);
        // Gate-Ansteuerung
        c.gateNetz = [BT.draht(s, [blk.out, [300, 230]])];
        BT.zweipol(s, 'R', 300, 230, 370, 230, { halb: 18, hilfe: [BT.T('Gate-Widerstand R_G = 100 Ω', 'Gate resistor R_G = 100 Ω'), ''],
          hilfeText: BT.T('Begrenzt den Strom, mit dem die Gate-Kapazität umgeladen wird, und dämpft Schwingungen. Er macht das Schalten etwas langsamer, schützt aber den Ausgang der Steuerung.',
            'Limits the current that charges and discharges the gate capacitance and damps oscillations. It makes switching a little slower but protects the output of the controller.') });
        BT.text(s, 335, 212, 'R_G 100 Ω', 'klein-beschr');
        c.gateNetz.push(BT.draht(s, [[370, 230], [410, 230], [410, 380], [444, 380]]));
        BT.knoten(s, 410, 380);
        BT.zweipol(s, 'R', 410, 380, 410, 470, { halb: 18, hilfe: [BT.T('Pull-down-Widerstand 10 kΩ', 'Pull-down resistor 10 kΩ'), ''],
          hilfeText: BT.T('Zieht das Gate nach Masse, solange die Steuerung noch nichts ausgibt (z. B. beim Einschalten). So bleibt der MOSFET sicher aus und schaltet nie zufällig halb ein.',
            'Pulls the gate to ground as long as the controller outputs nothing (e.g. at power-up). This keeps the MOSFET safely off so it never turns half on by accident.') });
        BT.knoten(s, 410, 470);
        BT.text(s, 396, 430, '10 kΩ', 'klein-beschr', 'end');
        // MOSFET
        c.fet = BT.fet(s, 490, 380, 'mosfet-n', { titel: BT.T('Logic-Level-MOSFET IRLZ44N', 'Logic-level MOSFET IRLZ44N'),
          hilfeText: () => BT.T(`N-Kanal-Anreicherungstyp, schon bei 5 V am Gate voll durchgeschaltet (R_DS,on ≈ 25 mΩ). Gerade ${c.an ? 'leitend' : 'gesperrt'}. Verlust im Mittel ≈ ${BT.fmt(c.pFet, 'W')} – ohne Kühlkörper problemlos.`,
            `N-channel enhancement type, fully on with just 5 V at the gate (R_DS,on ≈ 25 mΩ). Currently ${c.an ? 'conducting' : 'off'}. Average loss ≈ ${BT.fmt(c.pFet, 'W')} – no heat sink needed.`) });
        BT.text(s, 560, 376, BT.T('IRLZ44N', 'IRLZ44N'), 'klein-beschr', 'start');
        c.fetZustand = BT.text(s, 560, 394, '', 'klein-beschr', 'start');
        BT.text(s, 530, 342, 'D', 'achse', 'start');
        BT.text(s, 530, 432, 'S', 'achse', 'start');
        BT.text(s, 452, 400, 'G', 'achse', 'start');
        // Last (wird je nach Auswahl neu gezeichnet)
        c.lastG = BT.el(s, 'g');
        // Elektronen: Hauptkreis und Freilaufkreis
        c.flussG = BT.el(s, 'g');
        c.flussHaupt = new BT.Fluss(c.flussG, `M50,290 L50,470 L${XL},470 L${XL},50 L50,50 L50,170`, 30);
        c.flussFrei = null;
        // Rechte Spalte: Kennwerte im Bild
        c.info = [0, 1, 2, 3, 4].map(i => BT.text(s, 640, 80 + i * 22, '', i === 0 ? 'beschr' : 'klein-beschr', 'start'));
        c.warn = BT.text(s, 640, 204, '', 'beschr', 'start');
        c.warn2 = BT.text(s, 640, 224, '', 'klein-beschr', 'start');
        // Helligkeitsempfinden
        c.hell = diagramm(s, { x: 670, y: 300, b: 110, h: 120, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
          xticks: [[0, '0'], [0.5, '50'], [1, '100']], yticks: [[0, '0'], [0.5, '50'], [1, '100']],
          titel: BT.T('Helligkeit in %', 'Brightness in %'), titelX: 630, titelY: 272, xname: BT.T('D in %', 'D in %'), xnameY: 30,
          kurven: [{ klasse: 'kurve3', name: BT.T('Licht', 'light') }, { klasse: 'kurve2', name: BT.T('Auge', 'eye') }],
          hilfeTitel: BT.T('Helligkeitsempfinden', 'Perceived brightness'),
          hilfe: () => BT.T(`Violett: Lichtmenge in Prozent der vollen Leistung. Orange: wie hell das Auge es empfindet (CIE L*). Bei D = ${Math.round(c.r.D * 100)} % kommt ${prozent(licht(c.p.last, c.r.D))} des Lichts an, das wirkt wie ${prozent(lstern(licht(c.p.last, c.r.D)))} Helligkeit.`,
            `Violet: amount of light in per cent of full power. Orange: how bright the eye perceives it (CIE L*). At D = ${Math.round(c.r.D * 100)} % ${prozent(licht(c.p.last, c.r.D))} of the light arrives, which looks like ${prozent(lstern(licht(c.p.last, c.r.D)))} brightness.`) });
        c.hellPunkt = BT.el(c.hell.g, 'circle', { r: 5, class: 'arbeitspunkt' });
        // Oszilloskop: Gate-Spannung und Laststrom über drei Perioden
        const gHilfe = (was) => () => BT.T(`Drei Perioden mit echter Zeitachse: T = ${BT.fmt(c.r.T, 's')}, davon ${BT.fmt(c.r.D * c.r.T, 's')} ein. ${was} Der senkrechte Strich läuft in Zeitlupe mit.`,
          `Three periods on a real time axis: T = ${BT.fmt(c.r.T, 's')}, of which ${BT.fmt(c.r.D * c.r.T, 's')} on. ${BT.tr(was)} The vertical line moves along in slow motion.`);
        c.osziG = diagramm(s, { x: 90, y: 512, b: 520, h: 42, xmin: 0, xmax: 3, ymin: -0.08, ymax: 1.15,
          titel: BT.T('Gate-Spannung U_GS', 'Gate voltage U_GS'), kurven: [{ klasse: 'kurve2' }],
          hilfeTitel: BT.T('Oszilloskop: Gate-Spannung', 'Oscilloscope: gate voltage'),
          hilfe: gHilfe(BT.T('Oben: Steuersignal am Gate, ein Rechteck zwischen 0 V und dem High-Pegel der Steuerung.', 'Top: control signal at the gate, a square wave between 0 V and the high level of the controller.')) });
        c.osziI = diagramm(s, { x: 90, y: 588, b: 520, h: 42, xmin: 0, xmax: 3, ymin: -0.08, ymax: 1.15,
          titel: BT.T('Laststrom I', 'Load current I'), kurven: [{ klasse: 'kurve1' }],
          xname: 't', xnameY: 28,
          hilfeTitel: BT.T('Oszilloskop: Laststrom', 'Oscilloscope: load current'),
          hilfe: gHilfe(BT.T('Unten: Strom durch die Last. Bei LED und Lampe springt er mit dem Gate, beim Motor steigt und fällt er wegen der Induktivität der Wicklung langsam.', 'Bottom: current through the load. For the LED and the lamp it jumps with the gate; for the motor it rises and falls slowly because of the inductance of the winding.')) });
        c.marker = [c.osziG, c.osziI].map(d => BT.el(d.g, 'line', { y1: d.y, y2: d.y + d.h, class: 'nulllinie', style: 'stroke: var(--akzent2); stroke-width: 2; stroke-dasharray: none' }));
      },
      aenderung(c, was) {
        const p = c.p, s = c.svg;
        const r = c.r = rechne(p);
        const motor = p.last === 'motor';
        // Steuerung beschriften
        const mc = p.quelle === 'mc';
        BT.setText(c.blkName, mc ? 'µC' : 'NE555');
        BT.setText(c.blkTyp, mc ? BT.T('z. B. Arduino Nano', 'e.g. Arduino Nano') : BT.T('astabil, mit Poti', 'astable, with pot'));
        BT.setText(c.pinV, mc ? 'VIN' : '8');
        BT.setText(c.pinG, mc ? 'GND' : '1');
        BT.setText(c.pinO, mc ? 'D9' : '3');
        // Last neu zeichnen
        if (was === undefined || was === 'last') {
          c.lastG.remove(); c.lastG = BT.el(s, 'g');
          s.insertBefore(c.lastG, c.flussG);
          const g = c.lastG;
          if (p.last === 'led') {
            BT.zweipol(g, 'R', XL, 50, XL, 110, { halb: 16, hilfe: [BT.T('Vorwiderstand im Segment', 'Series resistor in the segment'), ''],
              hilfeText: BT.T('Jedes Segment eines 12-V-Streifens hat drei LEDs und einen kleinen Vorwiderstand (z. B. 150 Ω), der den Strom auf etwa 20 mA je Segment begrenzt.', 'Each segment of a 12 V strip has three LEDs and a small series resistor (e.g. 150 Ω) that limits the current to about 20 mA per segment.') });
            c.leds = [110, 170, 230].map(y => BT.zweipol(g, 'LED', XL, y, XL, y + 60, { halb: 18, hilfe: [BT.T('LED im Streifen', 'LED in the strip'), ''],
              hilfeText: () => BT.T(`Leuchtet nur, während der MOSFET leitet. Gemittelt: ${prozent(licht('led', r.D))} Lichtmenge, empfunden wie ${prozent(lstern(licht('led', r.D)))}.${c.flimmern ? ' Bei dieser Frequenz flimmert sie sichtbar.' : ''}`,
                `Lights only while the MOSFET conducts. On average: ${prozent(licht('led', r.D))} of the light, perceived as ${prozent(lstern(licht('led', r.D)))}.${c.flimmern ? ' At this frequency it flickers visibly.' : ''}`) }).sym.querySelector('path'));
            BT.draht(g, [[XL, 290], [XL, 346]]);
            BT.text(g, 500, 150, BT.T('LED-Streifen', 'LED strip'), 'beschr', 'end');
            BT.text(g, 500, 170, '12 V / 12 W', 'klein-beschr', 'end');
            BT.text(g, 500, 188, BT.T('ein Segment von vielen', 'one segment of many'), 'achse', 'end');
          } else if (p.last === 'lampe') {
            BT.draht(g, [[XL, 50], [XL, 140]]);
            const z = BT.zweipol(g, 'lampe', XL, 140, XL, 240, { halb: 30, hilfe: [BT.T('Glühlampe 12 V / 21 W', 'Filament lamp 12 V / 21 W'), ''],
              hilfeText: () => BT.T(`Die Wendel bekommt im Mittel ${BT.fmt(r.D * 21, 'W')}. Weil sie heiß und träge ist, flimmert sie viel weniger als eine LED. Lichtstrom etwa ∝ U^3,4 – deshalb wirkt sie beim Dimmen schnell dunkel und rötlich.`,
                `On average the filament receives ${BT.fmt(r.D * 21, 'W')}. Because it is hot and slow to cool, it flickers much less than an LED. Light output roughly ∝ U^3.4 – so it gets dark and reddish quickly when dimmed.`) });
            c.lampeKreis = z.sym.querySelector('circle');
            BT.draht(g, [[XL, 240], [XL, 346]]);
            BT.text(g, 486, 186, BT.T('Glühlampe', 'Filament lamp'), 'beschr', 'end');
            BT.text(g, 486, 206, '12 V / 21 W', 'klein-beschr', 'end');
          } else {
            c.motor = BT.maschineSym(g, XL, 185, 32, 'M', { gleich: true, titel: BT.T('Gleichstrommotor', 'DC motor'),
              hilfeText: () => BT.T(`Wicklung 4 Ω und 2 mH: Der Strom kann nicht springen, er steigt und fällt mit der Zeitkonstante τ = L/R = 0,5 ms. Mittlerer Strom ${BT.fmt(r.iMittel, 'A')}${r.luecke ? ', der Strom lückt' : ''}.`,
                `Winding 4 Ω and 2 mH: the current cannot jump, it rises and falls with the time constant τ = L/R = 0.5 ms. Average current ${BT.fmt(r.iMittel, 'A')}${r.luecke ? ', the current is discontinuous' : ''}.`) });
            BT.draht(g, [[XL, 50], c.motor.oben]);
            c.rotor = BT.el(g, 'circle', { cx: XL, cy: 163, r: 4, class: 'deko', style: 'fill: var(--akzent2)' });
            BT.draht(g, [c.motor.unten, [XL, 300], [XL, 346]]);
            BT.knoten(g, XL, 50); BT.knoten(g, XL, 300);
            BT.draht(g, [[XL, 50], [600, 50], [600, 110]]);
            c.diode = BT.zweipol(g, 'D', 600, 300, 600, 110, { halb: 20, hilfe: [BT.T('Freilaufdiode (Schottky)', 'Freewheeling diode (Schottky)'), ''],
              hilfeText: () => BT.T(`Sperrt, solange der MOSFET leitet. In der Pause übernimmt sie den Strom der Wicklung, sonst würde die Drain-Spannung hochschießen und den MOSFET zerstören. ${c.freilauf ? 'Gerade leitet sie.' : 'Gerade sperrt sie.'}`,
                `Blocks while the MOSFET conducts. During the pause it takes over the current of the winding; otherwise the drain voltage would shoot up and destroy the MOSFET. ${c.freilauf ? 'It is conducting now.' : 'It is blocking now.'}`) });
            BT.draht(g, [[600, 300], [XL, 300]]);
            BT.text(g, 614, 210, 'D_F', 'klein-beschr', 'start');
            BT.text(g, 500, 120, BT.T('Motor', 'Motor'), 'beschr', 'end');
            BT.text(g, 500, 140, '12 V, 4 Ω, 2 mH', 'klein-beschr', 'end');
          }
          if (c.flussFrei) { c.flussFrei.g.remove(); c.flussFrei = null; }
          if (motor) c.flussFrei = new BT.Fluss(c.flussG, `M${XL},50 L600,50 L600,300 L${XL},300 L${XL},50`, 22);
        }
        // Flimmern bzw. Pfeifen
        c.flimmern = (p.last === 'led' && r.f < 100) || (p.last === 'lampe' && r.f < 20);
        c.strobo = p.last === 'led' && r.f >= 100 && r.f < 3000;
        c.pfeifen = motor && r.f >= 20 && r.f <= 16000 && r.D > 0 && r.D < 1;
        // Mittlere Leistungen
        const pmax = motor ? null : LASTEN[p.last].pmax;
        c.pLast = motor ? r.pQuelle : r.D * pmax;
        c.pFet = motor ? r.iMittel * r.iMittel * RDS : r.D * r.ion * r.ion * RDS;
        // Kennwerte im Bild
        BT.setText(c.info[0], motor ? `P = ${BT.fmt(c.pLast, 'W')}` : 'P = D · P_max');
        BT.setText(c.info[1], motor ? BT.T('(aus der Quelle, gemittelt)', '(from source, averaged)') : `= ${Math.round(r.D * 100)} % · ${pmax} W = ${BT.fmt(c.pLast, 'W')}`);
        BT.setText(c.info[2], motor ? BT.T(`I_mittel = ${BT.fmt(r.iMittel, 'A')}`, `I_avg = ${BT.fmt(r.iMittel, 'A')}`) : BT.T(`U_mittel = ${BT.fmt(r.D * UB, 'V')}`, `U_avg = ${BT.fmt(r.D * UB, 'V')}`));
        BT.setText(c.info[3], `T = ${BT.fmt(r.T, 's')}`);
        BT.setText(c.info[4], BT.T(`t_ein = ${BT.fmt(r.D * r.T, 's')}`, `t_on = ${BT.fmt(r.D * r.T, 's')}`));
        const warnung = c.flimmern ? [BT.T('⚠ Flimmern sichtbar', '⚠ visible flicker'), p.last === 'led' ? BT.T('Auge sieht es unter 100 Hz', 'eye sees it below 100 Hz') : BT.T('Wendel kühlt ab', 'filament cools down')]
          : c.strobo ? [BT.T('kein Flimmern', 'no flicker'), BT.T('Perlschnureffekt möglich', 'strobe effect possible')]
            : motor && r.luecke ? [BT.T('⚠ Strom lückt', '⚠ current gaps'), BT.T('Motor ruckelt und brummt', 'motor judders and hums')]
              : c.pfeifen ? [BT.T('Wicklung pfeift', 'winding whines'), BT.T('Frequenz im Hörbereich', 'frequency in audible range')]
                : [BT.T('ruhig', 'steady'), motor ? BT.T('über dem Hörbereich', 'above the audible range') : BT.T('kein sichtbares Flimmern', 'no visible flicker')];
        BT.setText(c.warn, warnung[0]); BT.setText(c.warn2, warnung[1]);
        c.warn.style.fill = c.flimmern || (motor && r.luecke) ? '#dc2626' : '';
        // Helligkeitskurven
        const hellAktiv = !motor;
        c.hell.g.style.opacity = hellAktiv ? 1 : 0.35;
        const n = 60, pl = [], pa = [];
        for (let k = 0; k <= n; k++) { const D = k / n, Y = licht(motor ? 'led' : p.last, D); pl.push([D, Y]); pa.push([D, lstern(Y)]); }
        c.hell.setPunkte(0, pl); c.hell.setPunkte(1, pa);
        const Y = licht(motor ? 'led' : p.last, r.D);
        c.hellPunkt.setAttribute('cx', BT.clamp(c.hell.xp(r.D), c.hell.x + 5, c.hell.x + c.hell.b - 5).toFixed(1));
        c.hellPunkt.setAttribute('cy', BT.clamp(c.hell.yp(lstern(Y)), c.hell.y + 5, c.hell.y + c.hell.h - 5).toFixed(1));
        // Oszilloskop: Skalen und Kurven
        const tick = [[0, '0'], [1, 'T'], [2, '2T'], [3, '3T']];
        c.osziG.setSkala(tick.map(([v]) => [v, '']), [[0, '0'], [1, BT.fmt(r.ug, 'V')]]);
        c.osziI.setSkala(tick, [[0, '0'], [1, BT.fmt(r.imax, 'A')]]);
        BT.setText(c.osziI.xnameText, BT.T(`t (T = ${BT.fmt(r.T, 's')})`, `t (T = ${BT.fmt(r.T, 's')})`));
        const pg = [], pi = [], N = 450;
        for (let k = 0; k <= N; k++) {
          const u = 3 * k / N, t = u * r.T;
          const an = r.D >= 1 || (r.D > 0 && (u % 1) < r.D - 1e-9);
          pg.push([u, an ? 1 : 0]);
          pi.push([u, r.iAt(Math.min(t, 3 * r.T - 1e-12)) / r.imax]);
        }
        // senkrechte Flanken exakt einzeichnen
        const flanken = (pkt) => { const out = []; pkt.forEach((q, i) => { if (i && Math.abs(q[1] - pkt[i - 1][1]) > 0.5) out.push([q[0], pkt[i - 1][1]]); out.push(q); }); return out; };
        c.osziG.setPunkte(0, flanken(pg));
        c.osziI.setPunkte(0, motor ? pi : flanken(pi));
      },
      update(c, dt) {
        const r = c.r, p = c.p, motor = p.last === 'motor';
        c.phase = (c.phase + dt / LUPE) % 3;
        const u = c.phase % 1;
        c.an = r.D >= 1 || (r.D > 0 && u < r.D);
        for (const m of c.marker) { const x = c.osziG.xp(c.phase).toFixed(1); m.setAttribute('x1', x); m.setAttribute('x2', x); }
        // Gate-Leitungen einfärben
        c.gateNetz.forEach(g => g.querySelectorAll('.draht').forEach(e => { e.style.stroke = c.an ? 'var(--kurve2)' : ''; }));
        BT.setText(c.fetZustand, c.an ? BT.T('leitet', 'on') : BT.T('sperrt', 'off'));
        c.fetZustand.style.fill = c.an ? '#16a34a' : '';
        // Augenblicklicher Strom (Zeitlupe) für Elektronen und Freilauf
        const iJetzt = r.iAt(u * r.T);
        c.freilauf = motor && !c.an && iJetzt > 1e-4;
        c.flussHaupt.setV(c.an && iJetzt > 1e-4 ? BT.vAusStrom(iJetzt, 0.05) * 0.6 : 0);
        c.flussHaupt.step(dt);
        c.flussHaupt.sichtbar(c.an && iJetzt > 1e-4);
        if (c.flussFrei) {
          c.flussFrei.setV(c.freilauf ? BT.vAusStrom(iJetzt, 0.05) * 0.6 : 0);
          c.flussFrei.step(dt);
          c.flussFrei.g.style.opacity = c.freilauf ? 1 : 0;
        }
        // Leuchten: ruhig (gemittelt) oder flimmernd (in Zeitlupe)
        const Y = licht(p.last, r.D);
        const hell = c.flimmern ? (c.an ? 1 : 0) : lstern(Y);
        if (p.last === 'led' && c.leds) c.leds.forEach(l => BT.leuchte(l, [250, 204, 21], hell));
        if (p.last === 'lampe' && c.lampeKreis) BT.leuchte(c.lampeKreis, [251, 146, 60], c.flimmern ? (c.an ? 1 : 0.35) * lstern(Y) + 0.1 * c.an : lstern(Y));
        if (motor && c.rotor) {
          c.winkel = (c.winkel || 0) + (r.E / (KE * UB)) * 2 * Math.PI * 0.8 * dt;
          c.rotor.setAttribute('cx', (XL + 25 * Math.sin(c.winkel)).toFixed(1));
          c.rotor.setAttribute('cy', (185 - 25 * Math.cos(c.winkel)).toFixed(1));
        }
        // Anzeigen
        c.anzeige(BT.T('Frequenz f', 'Frequency f'), BT.fmt(r.f, 'Hz'), c.flimmern);
        c.anzeige(BT.T('Periodendauer T', 'Period T'), BT.fmt(r.T, 's'));
        c.anzeige(BT.T('Einschaltzeit t_ein = D · T', 'On-time t_on = D · T'), BT.fmt(r.D * r.T, 's'));
        c.anzeige(BT.T('Gate-Spannung (high)', 'Gate voltage (high)'), BT.fmt(r.ug, 'V'));
        c.anzeige(BT.T('Mittlere Leistung', 'Average power'), BT.fmt(c.pLast, 'W'));
        c.anzeige(BT.T('Mittlerer Laststrom', 'Average load current'), BT.fmt(r.iMittel, 'A'));
        c.anzeige(BT.T('Verlust im MOSFET (ohne Schaltverluste)', 'Loss in the MOSFET (without switching losses)'), BT.fmt(c.pFet, 'W'));
        c.anzeige(BT.T('Empfundene Helligkeit', 'Perceived brightness'), motor ? '–' : prozent(lstern(Y)));
        c.anzeige(BT.T('Bewertung', 'Assessment'), BT.tr(c.warn._t || ''), c.flimmern || (motor && r.luecke));
      },
    }],
  });
})();
