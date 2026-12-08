/* Schaltung: Wechselrichter */
(() => {
  const UDC = 12;                 // Batteriespannung
  const UE = 27;                  // Trafo 1 : 27 (12 V Sinus-PWM mit m = 1 → 230 V)
  const F0 = 1000, Q = 0.7;       // LC-Filter: L = 1 mH, C = 25 µF → f₀ ≈ 1 kHz, durch die Last auf Q ≈ 0,7 gedämpft
  const NTRAEGER = 20;            // Trägerimpulse je Periode in der Darstellung (real: 16 … 20 kHz)
  const LUPE = 4;                 // Zeitlupe: eine Periode der Ausgangsspannung dauert in der Animation 4 s
  const ROT = '#ef4444';

  /** Brückenspannung u_AB / U_DC (−1, 0, +1) beim Phasenwinkel th (0 … 2π). */
  function bruecke(form, m, th) {
    th = ((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (form === 'rechteck') return th < Math.PI ? 1 : -1;
    if (form === 'modsinus') {
      const w = m * Math.PI / 2;               // halbe Pulsbreite
      if (Math.abs(th - Math.PI / 2) < w) return 1;
      if (Math.abs(th - 3 * Math.PI / 2) < w) return -1;
      return 0;
    }
    // Sinus-PWM, unipolar: Sollwert m·sin mit einem Dreieck (0 … 1) vergleichen
    const ref = m * Math.sin(th);
    const pos = (th / (2 * Math.PI) * NTRAEGER) % 1;
    const traeger = 1 - Math.abs(2 * pos - 1);
    return Math.abs(ref) > traeger ? Math.sign(ref) : 0;
  }

  /** Übertragungsfunktion des LC-Tiefpasses bei der Frequenz f: [Betrag, Phase]. */
  function filterH(f) {
    const x = f / F0, re = 1 - x * x, im = x / Q;
    return [1 / Math.hypot(re, im), -Math.atan2(im, re)];
  }

  /** Fourier-Koeffizienten (Sinus-Amplituden bezogen auf U_DC) der ungeraden Harmonischen.
   *  Rechteck und modifizierter Sinus analytisch; bei Sinus-PWM enthält das Basisband nur die
   *  Grundschwingung, die übrigen Anteile liegen um die Trägerfrequenz (≈ 20 kHz). */
  function harmonische(form, m, nmax = 99) {
    const b = {};
    for (let n = 1; n <= nmax; n += 2) {
      if (form === 'rechteck') b[n] = 4 / (n * Math.PI);
      else if (form === 'modsinus') b[n] = 4 / (n * Math.PI) * Math.sin(n * Math.PI / 2) * Math.sin(n * m * Math.PI / 2);
      else b[n] = n === 1 ? m : 0;
    }
    return b;
  }

  function rechne(p) {
    const m = p.m, form = p.form, f = p.f;
    const b = harmonische(form, m);
    const r = { b, f, T: 1 / f, ue: p.trafo ? UE : 1 };
    // Effektivwert vor dem Filter (bezogen auf U_DC)
    r.effVor = form === 'rechteck' ? 1 : form === 'modsinus' ? Math.sqrt(m) : Math.sqrt(2 * m / Math.PI);
    r.grund = Math.abs(b[1]) / Math.SQRT2;
    r.thdVor = Math.sqrt(Math.max(0, r.effVor * r.effVor / (r.grund * r.grund) - 1));
    // nach dem Filter: jede Harmonische mit |H| gewichtet
    let summe = 0, summeOber = 0;
    r.bNach = {};
    for (const n in b) {
      const [betrag] = filterH(n * f);
      const a = b[n] * betrag;
      r.bNach[n] = a;
      summe += a * a / 2;
      if (+n > 1) summeOber += a * a / 2;
    }
    r.effNach = Math.sqrt(summe);
    r.grundNach = Math.abs(r.bNach[1]) / Math.SQRT2;
    r.thdNach = Math.sqrt(summeOber) / r.grundNach;
    r.eff = p.filter ? r.effNach : r.effVor;
    r.thd = p.filter ? r.thdNach : r.thdVor;
    r.uAus = (th) => {
      if (!p.filter) return bruecke(form, m, th);
      let u = 0;
      for (const n in b) {
        if (!b[n]) continue;
        const [betrag, phase] = filterH(n * f);
        u += b[n] * betrag * Math.sin(n * th + phase);
      }
      return u;
    };
    // Scheitelwert am Ausgang (bezogen auf U_DC)
    r.spitzeAus = 1;
    if (p.filter) { r.spitzeAus = 0; for (let k = 0; k < 400; k++) r.spitzeAus = Math.max(r.spitzeAus, Math.abs(r.uAus(k / 400 * 2 * Math.PI))); }
    return r;
  }

  /** Lokales Diagramm mit Skalenwerten (stehendes Oszilloskopbild über zwei Perioden). */
  function diagramm(s, o) {
    const d = Object.assign({ kurven: [{ klasse: 'kurve1' }] }, o);
    const { x, y, b, h } = d;
    d.g = BT.el(s, 'g', { class: 'graph' });
    BT.el(d.g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    d.xp = (v) => x + (BT.clamp(v, d.xmin, d.xmax) - d.xmin) / (d.xmax - d.xmin) * b;
    d.yp = (v) => y + h - (BT.clamp(v, d.ymin, d.ymax) - d.ymin) / (d.ymax - d.ymin) * h;
    d.skala = BT.el(d.g, 'g');
    d.setSkala = (xticks, yticks) => {
      d.skala.innerHTML = '';
      for (const [v, t] of yticks) {
        BT.el(d.skala, 'line', { x1: x, x2: x + b, y1: d.yp(v), y2: d.yp(v), class: v === 0 ? 'nulllinie' : 'gitter' });
        BT.text(d.skala, x - 4, d.yp(v) + 4, t, 'achse', 'end');
      }
      for (const [v, t] of xticks) {
        BT.el(d.skala, 'line', { x1: d.xp(v), x2: d.xp(v), y1: y, y2: y + h, class: 'gitter' });
        if (t) BT.text(d.skala, d.xp(v), y + h + 14, t, 'achse');
      }
    };
    if (d.titel) BT.text(d.g, x - 40, y - 24, d.titel, 'graph-titel', 'start');
    d.xnameText = BT.text(d.g, x + b, y + h + 30, d.xname || '', 'achse', 'end');
    d.ynameText = BT.text(d.g, x - 40, y - 8, d.yname || '', 'achse', 'start');
    d.legende = d.kurven.map(k => BT.text(d.g, 0, y - 8, '', 'legende ' + k.klasse, 'end'));
    d.setLegende = (namen) => {
      let lx = x + b;
      for (let i = d.kurven.length - 1; i >= 0; i--) {
        BT.setText(d.legende[i], namen[i] || '');
        d.legende[i].setAttribute('x', lx);
        lx -= String(BT.tr(namen[i] || '')).replace(/_/g, '').length * 6.6 + 14;
      }
    };
    d.linien = d.kurven.map(k => BT.el(d.g, 'polyline', { class: 'kurve ' + k.klasse, fill: 'none' }));
    d.setPunkte = (i, pkt) => d.linien[i].setAttribute('points', pkt.map(([a, b2]) => d.xp(a).toFixed(1) + ',' + d.yp(b2).toFixed(1)).join(' '));
    BT.hilfe(BT.treffer(d.g, x, y, b, h), d.hilfeTitel, d.hilfe);
    return d;
  }

  /** Strompfade (technische Stromrichtung) für die Hervorhebung in der Brücke. */
  const PFADE = {
    plus: [[50, 170], [50, 40], [200, 40], [200, 200], [420, 200], null, [420, 290], [330, 290], [330, 430], [50, 430], [50, 290]],
    minus: [[50, 170], [50, 40], [330, 40], [330, 290], [420, 290], null, [420, 200], [200, 200], [200, 430], [50, 430], [50, 290]],
    null: [[420, 200], [200, 200], [200, 430], [330, 430], [330, 290], [420, 290]],
  };

  BT.register({
    id: 'wechselrichter', name: 'Wechselrichter',
    kurz: 'Macht aus Gleichspannung Wechselspannung: Vier Schalter polen die Batterie im Takt um, ein Filter glättet die Pulse zum Sinus.',
    suchwoerter: ['wechselrichter', 'inverter', 'spannungswandler', 'solarwechselrichter', 'usv', 'frequenzumrichter', 'sinus-pwm', 'spwm', 'modifizierter sinus', 'rechteck', 'h-brücke', 'vollbrücke', 'lc-filter', 'thd', 'effektivwert', '230 v', 'inselwechselrichter'],
    symbol(svg) {
      BT.zweipol(svg, 'bat', 20, 36, 20, 64, { halb: 10, hilfe: false });
      BT.draht(svg, [[20, 36], [20, 28], [54, 28]]);
      BT.draht(svg, [[20, 64], [20, 72], [54, 72]]);
      BT.el(svg, 'rect', { x: 54, y: 18, width: 52, height: 64, class: 'symbol' });
      BT.el(svg, 'line', { x1: 54, y1: 82, x2: 106, y2: 18, class: 'draht duenn' });
      BT.text(svg, 67, 42, '=', 'beschr');
      BT.text(svg, 93, 72, '~', 'beschr');
      BT.draht(svg, [[106, 28], [140, 28], [140, 36]]);
      BT.draht(svg, [[106, 72], [140, 72], [140, 64]]);
      BT.zweipol(svg, 'lampe', 140, 36, 140, 64, { halb: 14, hilfe: false });
    },
    abschnitte: {
      aufbau: `
        <p>Ein Wechselrichter (englisch <i>inverter</i>) erzeugt aus einer Gleichspannung – einer <a href="#batterie">Batterie</a>, einem <a href="#liakku">Akku</a> oder <a href="#solarzelle">Solarmodulen</a> – eine Wechselspannung. Sein Herz ist eine <b>Vollbrücke</b> (H-Brücke) aus vier Schaltern:</p>
        <ul>
          <li><b>Vier <a href="#mosfet">MOSFETs</a></b> Q1 bis Q4, je zwei übereinander zu einer <b>Halbbrücke</b>. Die Last hängt zwischen den beiden Mittelpunkten A und B. In großen Geräten nimmt man <a href="#igbt">IGBTs</a>. Die eingebaute Body-Diode jedes MOSFETs (im Schaltzeichen rechts daneben gezeichnet) lässt den Strom einer induktiven Last auch in Gegenrichtung fließen.</li>
          <li><b>Gate-Treiber</b> mit eingebauter Totzeit, gesteuert von einem <a href="#mikrocontroller">Mikrocontroller</a> oder einem speziellen PWM-Baustein (früher z. B. SG3525). Die oberen N-Kanal-MOSFETs brauchen eine Gate-Spannung über der Versorgung (Bootstrap-Schaltung).</li>
          <li>Ein <b>LC-Filter</b> aus einer <a href="#drossel">Drossel</a> und einem <a href="#kondensator">Kondensator</a> glättet bei Sinus-PWM die schnellen Pulse zur Sinusspannung.</li>
          <li>Zum Erreichen von 230 V entweder ein <b>50-Hz-<a href="#transformator">Transformator</a></b> hinter der Brücke (schwer, aber robust) oder – heute üblich – ein vorgeschalteter Hochsetzsteller bzw. Hochfrequenz-Wandler, der zuerst etwa 350 V Gleichspannung erzeugt; dann arbeitet die Brücke direkt auf 230 V.</li>
          <li>Dazu ein großer <a href="#elko">Elko</a> am Gleichspannungseingang, eine <a href="#sicherung">Sicherung</a> und Überwachung von Strom, Spannung und Temperatur.</li>
        </ul>`,
      funktion: `
        <p>Die Brücke kennt drei Ausgangszustände: <b>Q1 + Q4</b> leiten → am Ausgang liegt +U<sub>DC</sub>. <b>Q3 + Q2</b> leiten → −U<sub>DC</sub>. <b>Q2 + Q4</b> (beide unten) leiten → 0 V, der Laststrom läuft im Kreis weiter. Durch geschicktes Umschalten zwischen diesen Zuständen entsteht die Wechselspannung. Je nach Aufwand unterscheidet man drei Kurvenformen:</p>
        <ul>
          <li><b>Rechteck</b>: Die Brücke polt einfach 50-mal pro Sekunde um. Einfach und verlustarm, aber der Effektivwert ist so groß wie der Scheitelwert, und das Signal enthält viele Oberschwingungen (Klirrfaktor THD ≈ 48 %). Motoren brummen und werden warm.</li>
          <li><b>Modifizierter Sinus</b> (eigentlich ein Treppen-Rechteck): Zwischen den Pulsen liegt eine Pause mit 0 V. Mit der Pulsbreite lässt sich der Effektivwert einstellen – bei halber Breite hat ein Signal mit 325 V Spitze genau 230 V effektiv. Der Klirrfaktor ist am kleinsten (≈ 31 %) bei einer Pulsbreite von zwei Dritteln, weil dann die 3. Oberschwingung verschwindet; bei der verbreiteten halben Pulsbreite ist er mit ≈ 48 % so groß wie beim Rechteck. Glühlampen, Heizgeräte und viele Schaltnetzteile kommen damit aus, Motoren und manche Netzteile nicht.</li>
          <li><b>Sinus-PWM</b>: Die Brücke schaltet mit 16 bis 20 kHz. Die Pulsbreite folgt dem Sinus – breit im Scheitel, schmal im Nulldurchgang. Das LC-Filter lässt die 50 Hz durch und unterdrückt die Schaltfrequenz. Am Ausgang entsteht ein sauberer Sinus (THD meist unter 3 %), wie aus der Steckdose.</li>
        </ul>
        <p class="merke">Das LC-Filter wirkt nur gegen <b>schnelle</b> Anteile: Seine Grenzfrequenz von etwa 1 kHz liegt weit unter der Schaltfrequenz, aber weit über 50 Hz. Die tiefen Oberschwingungen eines Rechtecks (150 Hz, 250 Hz …) kommen deshalb fast ungedämpft hindurch. Einen guten Sinus bekommt man nur, wenn schon die Pulsbreiten dem Sinus folgen.</p>
        <p>Der Unterschied zur <a href="#hbruecke">H-Brücke als Motortreiber</a>: Dort soll der Motor eine einstellbare <b>Gleichspannung</b> sehen, die PWM gibt nur den Mittelwert vor. Beim Wechselrichter ändert sich der Sollwert selbst sinusförmig, und die Brücke muss Energie in beide Richtungen umschlagen – auch zurück in den Zwischenkreis, wenn Strom und Spannung bei induktiver Last verschiedene Vorzeichen haben.</p>`,
      formeln: `
        <span class="formel">Rechteck: U<sub>eff</sub> = U<sub>DC</sub> &nbsp;&nbsp; Grundschwingung Û<sub>1</sub> = 4/π · U<sub>DC</sub> ≈ 1,27 · U<sub>DC</sub></span>
        <span class="formel">modifizierter Sinus (Pulsbreite a · 180°): U<sub>eff</sub> = √a · Û &nbsp;&nbsp; a = 0,5: 325 V Spitze → 230 V eff.</span>
        <span class="formel">Sinus-PWM (Aussteuerung m): Û<sub>1</sub> = m · U<sub>DC</sub> &nbsp;&nbsp; U<sub>eff</sub> = m · U<sub>DC</sub> / √2</span>
        <span class="formel">LC-Filter: f<sub>0</sub> = 1 / (2π · √(L · C)) &nbsp;&nbsp; Dämpfung oberhalb f<sub>0</sub> ≈ (f<sub>0</sub> / f)² &nbsp;&nbsp; (40 dB je Dekade)</span>
        <span class="formel">Klirrfaktor: THD = √(U<sub>2</sub>² + U<sub>3</sub>² + …) / U<sub>1</sub> &nbsp;&nbsp; Trafo: U<sub>2</sub> = ü · U<sub>1</sub></span>
        <table>
          <tr><th>Kennwert</th><th>Rechteck</th><th>modifizierter Sinus</th><th>Sinus-PWM mit LC-Filter</th></tr>
          <tr><td>THD</td><td>≈ 48 %</td><td>≈ 31 … 48 % (je nach Pulsbreite)</td><td>&lt; 3 %</td></tr>
          <tr><td>Wirkungsgrad</td><td colspan="2">90 … 95 %</td><td>90 … 97 % (Solarwechselrichter bis 98 %)</td></tr>
          <tr><td>geeignet für</td><td>Heizung, Glühlampe</td><td>Lampen, Ladegeräte, einfache Geräte</td><td>alles, auch Motoren und empfindliche Netzteile</td></tr>
        </table>
        <table>
          <tr><th>Bauteil</th><th>typische Dimensionierung</th></tr>
          <tr><td>Brücken-MOSFETs bei 12 V</td><td>40 … 60 V, R<sub>DS,on</sub> wenige mΩ, z. B. IRFB7430 (40 V, 1,3 mΩ)</td></tr>
          <tr><td>Brücke direkt an 230 V</td><td>600-V-MOSFETs oder IGBTs, z. B. IKW40N65 (650 V, 40 A)</td></tr>
          <tr><td>Schaltfrequenz Sinus-PWM</td><td>16 … 20 kHz (über der Hörgrenze)</td></tr>
          <tr><td>LC-Filter (1 kW, 230 V)</td><td>L ≈ 1 … 3 mH, C ≈ 2 … 10 µF (Folienkondensator, X2)</td></tr>
          <tr><td>50-Hz-Trafo</td><td>z. B. 2 × 9 V → 230 V, 300 VA … 3 kVA</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: U<sub>DC</sub> = 12 V, LC-Filter mit f<sub>0</sub> = 1 kHz und Q ≈ 0,7 (L = 1 mH, C = 25 µF, Last ≈ 4,4 Ω), Trafo 1 : 27 ohne Verluste. Die Sinus-PWM ist mit nur 20 Pulsen je Periode gezeichnet; gerechnet wird mit der realen Trägerfrequenz von etwa 20 kHz, deren Reste hinter dem Filter unter 0,1 % liegen. Die Zeitachse läuft in Zeitlupe (eine Periode = 4 s).</p>`,
      anwendungen: `
        <ul>
          <li><b>Solarwechselrichter</b>: speisen die Energie von Solarmodulen ins Netz ein; sie suchen zusätzlich laufend den Punkt maximaler Leistung (MPP-Tracking) und synchronisieren sich mit dem Netz.</li>
          <li><b>Unterbrechungsfreie Stromversorgung (USV)</b>: hält Rechner und Server bei Netzausfall aus Akkus am Laufen.</li>
          <li><b>Frequenzumrichter</b>: erzeugen für Drehstrommotoren drei Phasen mit einstellbarer Frequenz und Spannung – so laufen Pumpen, Lüfter, Aufzüge, E-Autos und Züge mit stufenlos einstellbarer Drehzahl. Statt einer Vollbrücke haben sie drei Halbbrücken.</li>
          <li><b>Inselwechselrichter</b> für Wohnmobil, Boot und Gartenhaus: 12 V oder 24 V aus der Batterie werden zu 230 V.</li>
          <li><b>Induktionskochfelder</b> und Ladegeräte für E-Autos enthalten Brücken, die Wechselspannung mit vielen Kilohertz erzeugen.</li>
          <li><b>Hochspannungs-Gleichstrom-Übertragung</b>: Am Ende der Leitung machen riesige Wechselrichter aus Gleichstrom wieder Drehstrom.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#hbruecke">H-Brücke</a>:</b> gleicher Aufbau aus vier Schaltern – die Physik der Schalter, Querstrom und Totzeit stehen dort.</li>
          <li><b>Mit <a href="#mosfet">MOSFET</a> und <a href="#igbt">IGBT</a>:</b> MOSFETs bei niedrigen Spannungen und hohen Frequenzen, IGBTs bei hohen Spannungen und Strömen.</li>
          <li><b>Mit <a href="#transformator">Transformator</a>:</b> setzt die Spannung hoch und trennt galvanisch. Ein 50-Hz-Trafo darf keinen Gleichanteil bekommen, sonst geht sein Kern in die Sättigung – die Brücke muss exakt symmetrisch schalten.</li>
          <li><b>Mit <a href="#drossel">Drossel</a> und <a href="#kondensator">Kondensator</a>:</b> bilden das Ausgangsfilter. Der Kondensator muss für Wechselspannung zugelassen sein (Folienkondensator), Elkos sind hier falsch.</li>
          <li><b>Mit <a href="#solarzelle">Solarzelle</a> und <a href="#batterie">Batterie</a>:</b> liefern die Gleichspannung; bei 12 V fließen für 1 kW über 80 A – dicke Kabel und eine Sicherung direkt an der Batterie sind Pflicht.</li>
          <li><b>Mit <a href="#gleichstrommotor">Motoren</a> und <a href="#netzteil">Netzteilen</a>:</b> Rechteck und modifizierter Sinus lassen Motoren brummen und warm werden; Netzteile mit Eingangsfilter (Kondensator direkt am Netz) bekommen bei steilen Flanken hohe Stromspitzen.</li>
          <li><b>Mit <a href="#gluehlampe">Glühlampe</a>:</b> Für sie zählt nur der Effektivwert – sie leuchtet an jeder Kurvenform gleich hell, wenn der Effektivwert stimmt.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Aus Gleichspannung wird Wechselspannung',
      beschreibung: 'Die vier MOSFETs polen die 12-V-Batterie im Takt um. Wähle die Kurvenform, schalte LC-Filter und Trafo zu und vergleiche Brückenspannung (dünn) und Ausgangsspannung (dick). Die Hervorhebung zeigt den Strompfad des Augenblicks: orange aus der Batterie, violett im Nullzustand. Die Zeit läuft in Zeitlupe (eine Periode = 4 s); die Sinus-PWM ist mit nur 20 Pulsen je Periode gezeichnet, real sind es rund 400.',
      viewBox: '0 0 800 650',
      regler: [
        { id: 'form', label: 'Kurvenform', typ: 'auswahl', wert: 'spwm', optionen: [['rechteck', 'Rechteck'], ['modsinus', 'modifizierter Sinus'], ['spwm', 'Sinus-PWM']] },
        { id: 'm', label: 'Aussteuerung m bzw. Pulsbreite', min: 0.1, max: 1, schritt: 0.01, wert: 0.9, format: (v) => Math.round(v * 100) + ' %', aktivWenn: (p) => p.form !== 'rechteck' },
        { id: 'f', label: 'Ausgangsfrequenz f', min: 10, max: 100, schritt: 1, wert: 50, einheit: 'Hz' },
        { id: 'filter', label: 'LC-Filter', typ: 'schalter', wert: true, an: 'eingebaut', aus: 'ohne' },
        { id: 'trafo', label: 'Trafo auf 230 V', typ: 'schalter', wert: false, an: 'eingebaut', aus: 'ohne' },
      ],
      setup(c) {
        const s = c.svg;
        c.phase = 0;
        // Hervorhebung des Strompfads (unter den Leitungen)
        c.pfadG = BT.el(s, 'g', { class: 'deko' });
        c.overlay = [0, 1].map(() => BT.el(c.pfadG, 'polyline', { fill: 'none', style: 'stroke-width:11;stroke-linejoin:round;stroke-linecap:round;opacity:0' }));
        // Batterie
        BT.zweipol(s, 'bat', 50, 170, 50, 290, { halb: 22, hilfeText: BT.T('Gleichspannungsquelle 12 V (Batterie oder Solarspeicher), oben der Pluspol. Für 1 kW Ausgangsleistung müsste sie über 80 A liefern.', 'DC source 12 V (battery or solar storage), positive terminal on top. For 1 kW of output power it would have to deliver more than 80 A.') });
        BT.text(s, 74, 235, '12 V', 'beschr', 'start');
        BT.draht(s, [[50, 170], [50, 40], [330, 40], [330, 76]]);
        BT.draht(s, [[50, 290], [50, 430], [330, 430], [330, 394]]);
        BT.draht(s, [[200, 40], [200, 76]]); BT.knoten(s, 200, 40);
        BT.draht(s, [[200, 394], [200, 430]]); BT.knoten(s, 200, 430);
        // Vier MOSFETs
        const fetHilfe = (n) => () => {
          const an = c.q ? c.q[n - 1] : false;
          const seite = n <= 2 ? 'A' : 'B', oben = n % 2 === 1;
          return BT.T(`Gerade ${an ? 'leitend' : 'gesperrt'}. Q${n} verbindet Punkt ${seite} mit ${oben ? 'Plus' : 'Minus'}. Er schaltet im Wechsel mit Q${n % 2 ? n + 1 : n - 1}; leiten beide zugleich, ist die Batterie kurzgeschlossen.`,
            `Currently ${an ? 'conducting' : 'off'}. Q${n} connects point ${seite} to ${oben ? 'plus' : 'minus'}. It switches alternately with Q${n % 2 ? n + 1 : n - 1}; if both conduct at once, the battery is short-circuited.`);
        };
        c.fets = [[170, 110, 1], [170, 360, 2], [300, 110, 3], [300, 360, 4]].map(([x, y, n]) =>
          BT.fet(s, x, y, 'mosfet-n', { titel: BT.T(`MOSFET Q${n}`, `MOSFET Q${n}`), hilfeText: fetHilfe(n), body: true,
            bodyHilfe: [BT.T(`Body-Diode von Q${n}`, `Body diode of Q${n}`), BT.T(
              'Die eingebaute Inversdiode des MOSFETs (Anode an der Source). Schaltet die Brücke um, will der Strom in Filterdrossel und Trafo weiterfließen – er fließt dann kurz über diese Dioden zurück zur Batterie (Freilauf), bis der nächste MOSFET leitet.',
              'The MOSFET’s built-in reverse diode (anode at the source). When the bridge switches, the current in the filter inductor and transformer wants to keep flowing – it then briefly flows back to the battery through these diodes (freewheeling) until the next MOSFET conducts.')] }));
        BT.draht(s, [c.fets[0].s, c.fets[1].d]);
        BT.draht(s, [c.fets[2].s, c.fets[3].d]);
        BT.knoten(s, 200, 200); BT.knoten(s, 330, 290);
        // Q1/Q2 links beschriftet, Q3/Q4 rechts neben ihrer Body-Diode (links davon sitzt die Diode von Q1/Q2)
        c.gateTexte = [[120, 110, 'end'], [120, 360, 'end'], [372, 110, 'start'], [372, 360, 'start']].map(([x, y, a], i) => {
          BT.text(s, x, y + 5, 'Q' + (i + 1), 'beschr', a);
          return BT.text(s, x, y + 22, '', 'klein-beschr', a);
        });
        BT.text(s, 212, 192, 'A', 'beschr', 'start');
        BT.text(s, 342, 282, 'B', 'beschr', 'start');
        // Brückenausgänge
        BT.leitungsbruecke(s, [200, 200], [420, 200], [330]);
        BT.draht(s, [[330, 290], [420, 290]]);
        c.ausG = BT.el(s, 'g');
        c.zustandText = BT.text(s, 210, 462, '', 'beschr');
        // Oszilloskop
        c.osz = diagramm(s, { x: 80, y: 510, b: 400, h: 100, xmin: 0, xmax: 2, ymin: -1.15, ymax: 1.15,
          titel: BT.T('Spannungen über zwei Perioden', 'Voltages over two periods'),
          kurven: [{ klasse: 'kurve1' }, { klasse: 'kurve2' }],
          hilfeTitel: BT.T('Oszilloskop', 'Oscilloscope'),
          hilfe: () => BT.T(`Dünn: Spannung zwischen A und B (Brückenausgang). Dick: Spannung an der Lampe. Effektivwert am Ausgang ${BT.fmt(c.r.eff * UDC * c.r.ue, 'V')}, Klirrfaktor ${Math.round(c.r.thd * 100)} %. Der senkrechte Strich zeigt den Augenblick, zu dem die Brücke oben gezeichnet ist.`,
            `Thin: voltage between A and B (bridge output). Thick: voltage at the lamp. RMS value at the output ${BT.fmt(c.r.eff * UDC * c.r.ue, 'V')}, distortion ${Math.round(c.r.thd * 100)} %. The vertical line marks the instant shown in the bridge above.`) });
        c.marker = BT.el(c.osz.g, 'line', { y1: 510, y2: 610, class: 'nulllinie', style: 'stroke: var(--akzent2); stroke-width: 2; stroke-dasharray: none' });
        // Oberschwingungen als Balken
        c.balkenG = BT.el(s, 'g', { class: 'graph' });
        BT.el(c.balkenG, 'rect', { x: 580, y: 510, width: 200, height: 100, class: 'graph-flaeche' });
        BT.text(c.balkenG, 540, 486, BT.T('Oberschwingungen', 'Harmonics'), 'graph-titel', 'start');
        BT.text(c.balkenG, 540, 502, BT.T('Û_n in % von U_DC', 'Û_n in % of U_DC'), 'achse', 'start');
        for (const [v, t] of [[0, '0'], [50, '50'], [100, '100']]) {
          const yy = 610 - v / 130 * 100;
          BT.el(c.balkenG, 'line', { x1: 580, x2: 780, y1: yy, y2: yy, class: 'gitter' });
          BT.text(c.balkenG, 576, yy + 4, t, 'achse', 'end');
        }
        c.balken = [1, 3, 5, 7, 9, 11].map((n, i) => {
          const x = 588 + i * 32;
          BT.text(c.balkenG, x + 12, 624, String(n), 'achse');
          return [BT.el(c.balkenG, 'rect', { x, y: 610, width: 11, height: 0, class: 'kurve1', style: 'stroke:none;opacity:.55' }),
            BT.el(c.balkenG, 'rect', { x: x + 13, y: 610, width: 11, height: 0, class: 'kurve2', style: 'stroke:none' })];
        });
        BT.text(c.balkenG, 780, 640, BT.T('n (Vielfache von f)', 'n (multiples of f)'), 'achse', 'end');
        c.balkenHinweis = BT.text(c.balkenG, 680, 540, '', 'achse');
        BT.hilfe(BT.treffer(c.balkenG, 580, 510, 200, 100), BT.T('Oberschwingungen', 'Harmonics'),
          () => BT.T(`Amplituden der Grundschwingung (n = 1) und der Oberschwingungen mit 3-, 5-, 7-facher … Frequenz. Blass: an der Brücke, kräftig: am Ausgang${c.p.filter ? ' hinter dem LC-Filter' : ''}. Das Filter (1 kHz) dämpft erst ab etwa der 20. Oberschwingung merklich.`,
            `Amplitudes of the fundamental (n = 1) and of the harmonics at 3, 5, 7 … times the frequency. Pale: at the bridge, strong: at the output${c.p.filter ? ' after the LC filter' : ''}. The filter (1 kHz) only attenuates noticeably from about the 20th harmonic.`));
      },
      aenderung(c, was) {
        const p = c.p, s = c.svg;
        c.r = rechne(p);
        if (was === undefined || was === 'filter' || was === 'trafo') {
          c.ausG.remove(); c.ausG = BT.el(s, 'g');
          s.insertBefore(c.ausG, c.zustandText);
          const g = c.ausG;
          let xa = 420;
          if (p.filter) {
            BT.zweipol(g, 'L', 420, 200, 500, 200, { halb: 26, hilfe: [BT.T('Filterdrossel L = 1 mH', 'Filter inductor L = 1 mH'), ''],
              hilfeText: BT.T('Lässt die 50-Hz-Grundschwingung fast ungehindert durch, bremst aber die schnellen Stromänderungen der Pulse. Zusammen mit C bildet sie einen Tiefpass mit f₀ ≈ 1 kHz.',
                'Lets the 50 Hz fundamental pass almost unhindered but slows down the fast current changes of the pulses. Together with C it forms a low-pass filter with f₀ ≈ 1 kHz.') });
            BT.text(g, 460, 184, 'L 1 mH', 'klein-beschr');
            BT.draht(g, [[500, 200], [540, 200]]);
            BT.zweipol(g, 'C', 540, 200, 540, 290, { halb: 16, hilfe: [BT.T('Filterkondensator C = 25 µF', 'Filter capacitor C = 25 µF'), ''],
              hilfeText: BT.T('Schließt die hohen Frequenzen kurz, die Grundschwingung bleibt. Für Wechselspannung muss es ein Folienkondensator sein, kein Elko.',
                'Short-circuits the high frequencies; the fundamental remains. For AC it must be a film capacitor, not an electrolytic one.') });
            BT.text(g, 518, 250, 'C 25 µF', 'klein-beschr', 'end');
            BT.draht(g, [[420, 290], [540, 290]]);
            BT.knoten(g, 540, 200); BT.knoten(g, 540, 290);
            xa = 540;
          }
          let xl = xa;
          if (p.trafo) {
            BT.draht(g, [[xa, 200], [600, 200]]);
            BT.draht(g, [[xa, 290], [600, 290]]);
            const tg = BT.el(g, 'g');
            BT.zweipol(tg, 'L', 600, 200, 600, 290, { halb: 32, hilfe: false });
            BT.zweipol(tg, 'L', 650, 200, 650, 290, { halb: 32, hilfe: false });
            BT.el(tg, 'line', { x1: 621, y1: 206, x2: 621, y2: 284, class: 'draht' });
            BT.el(tg, 'line', { x1: 629, y1: 206, x2: 629, y2: 284, class: 'draht' });
            BT.hilfe(BT.treffer(tg, 588, 200, 74, 90), BT.T('Transformator 1 : 27', 'Transformer 1 : 27'),
              () => BT.T(`Setzt die Spannung im Verhältnis der Windungszahlen hoch: ${BT.fmt(c.r.eff * UDC, 'V')} → ${BT.fmt(c.r.eff * UDC * UE, 'V')} (effektiv). Er trennt den Ausgang außerdem galvanisch von der Batterie.`,
                `Steps the voltage up in the ratio of the numbers of turns: ${BT.fmt(c.r.eff * UDC, 'V')} → ${BT.fmt(c.r.eff * UDC * UE, 'V')} (RMS). It also isolates the output galvanically from the battery.`));
            BT.text(g, 625, 188, BT.T('Trafo', 'transformer'), 'klein-beschr');
            BT.text(g, 625, 312, '1 : 27', 'klein-beschr');
            xl = 650;
          }
          BT.draht(g, [[xl, 200], [740, 200]]);
          BT.draht(g, [[xl, 290], [740, 290]]);
          const lampe = BT.zweipol(g, 'lampe', 740, 200, 740, 290, { halb: 30, hilfe: [BT.T('Lampe (Last)', 'Lamp (load)'), ''],
            hilfeText: () => BT.T(`${p.trafo ? '230-V-Lampe' : '12-V-Lampe'}. Ihre Helligkeit hängt nur vom Effektivwert ab: gerade ${BT.fmt(c.r.eff * UDC * c.r.ue, 'V')}.`,
              `${p.trafo ? '230 V lamp' : '12 V lamp'}. Its brightness depends only on the RMS value: currently ${BT.fmt(c.r.eff * UDC * c.r.ue, 'V')}.`) });
          c.lampeKreis = lampe.sym.querySelector('circle');
          BT.text(g, 740, 320, p.trafo ? BT.T('Lampe 230 V', 'lamp 230 V') : BT.T('Lampe 12 V', 'lamp 12 V'), 'klein-beschr');
          BT.text(g, 708, 250, 'u_aus', 'beschr', 'end');
        }
        // Oszilloskop: Skalen und Kurven
        const ue = c.r.ue, U = UDC * ue;
        c.osz.setSkala([[0, '0'], [0.5, ''], [1, 'T'], [1.5, ''], [2, '2T']], [[1, '+' + BT.fmt(U, 'V')], [0, '0'], [-1, '−' + BT.fmt(U, 'V')]]);
        BT.setText(c.osz.xnameText, BT.T(`t (T = ${BT.fmt(c.r.T, 's')})`, `t (T = ${BT.fmt(c.r.T, 's')})`));
        BT.setText(c.osz.ynameText, p.trafo ? BT.T('u in V (Brücke × 27)', 'u in V (bridge × 27)') : BT.T('u in V', 'u in V'));
        c.osz.setLegende(['u_AB', 'u_aus']);
        const pb = [], pa = [], N = 800;
        let alt = null;
        for (let k = 0; k <= N; k++) {
          const u = 2 * k / N, th = u * 2 * Math.PI;
          const v = bruecke(p.form, p.m, Math.min(th, 4 * Math.PI - 1e-9));
          if (alt !== null && v !== alt) pb.push([u, alt]);
          pb.push([u, v]); alt = v;
          pa.push([u, c.r.uAus(th)]);
        }
        c.osz.setPunkte(0, pb);
        c.osz.setPunkte(1, pa);
        c.osz.linien[0].style.strokeWidth = 1.5;
        // Balken
        [1, 3, 5, 7, 9, 11].forEach((n, i) => {
          const vor = Math.abs(c.r.b[n]) * 100, nach = Math.abs(p.filter ? c.r.bNach[n] : c.r.b[n]) * 100;
          for (const [el, v] of [[c.balken[i][0], vor], [c.balken[i][1], nach]]) {
            const hh = Math.min(100, v / 130 * 100);
            el.setAttribute('y', (610 - hh).toFixed(1)); el.setAttribute('height', hh.toFixed(1));
          }
        });
        BT.setText(c.balkenHinweis, p.form === 'spwm' ? BT.T('Rest erst bei ≈ 20 kHz', 'residue only at ≈ 20 kHz') : '');
      },
      update(c, dt) {
        const p = c.p, r = c.r;
        c.phase = (c.phase + dt / LUPE) % 2;
        const th = c.phase * 2 * Math.PI;
        const zustand = bruecke(p.form, p.m, th);
        // Brückenzustand: +1 → Q1 + Q4, −1 → Q3 + Q2, 0 → Q2 + Q4
        c.q = zustand > 0 ? [true, false, false, true] : zustand < 0 ? [false, true, true, false] : [false, true, false, true];
        c.q.forEach((an, i) => {
          BT.setText(c.gateTexte[i], an ? BT.T('leitet', 'on') : BT.T('sperrt', 'off'));
          c.gateTexte[i].style.fill = an ? '#16a34a' : '';
        });
        const x = c.osz.xp(c.phase).toFixed(1);
        c.marker.setAttribute('x1', x); c.marker.setAttribute('x2', x);
        // Strompfad hervorheben (orange: Energie aus der Batterie, violett: Nullzustand)
        const pfad = zustand > 0 ? PFADE.plus : zustand < 0 ? PFADE.minus : PFADE.null;
        const teile = [[]];
        for (const pt of pfad) { if (pt === null) teile.push([]); else teile[teile.length - 1].push(pt); }
        c.overlay.forEach((o, i) => {
          if (!teile[i]) { o.style.opacity = 0; return; }
          o.setAttribute('points', teile[i].map(q => q.join(',')).join(' '));
          o.style.stroke = zustand === 0 ? '#8b5cf6' : '#f59e0b';
          o.style.opacity = 0.4;
        });
        BT.setText(c.zustandText, zustand > 0 ? BT.T('Q1 + Q4 leiten: u_AB = +12 V', 'Q1 + Q4 on: u_AB = +12 V')
          : zustand < 0 ? BT.T('Q3 + Q2 leiten: u_AB = −12 V', 'Q3 + Q2 on: u_AB = −12 V') : BT.T('Q2 + Q4 leiten: u_AB = 0 V', 'Q2 + Q4 on: u_AB = 0 V'));
        // Lampe: Helligkeit aus dem Effektivwert (Nennwert 12 V bzw. 230 V)
        const un = p.trafo ? 230 : UDC;
        const ueff = r.eff * UDC * r.ue;
        if (c.lampeKreis) BT.leuchte(c.lampeKreis, [250, 204, 21], Math.min(1, Math.pow(ueff / un, 3.4)));
        const ueber = p.trafo && ueff > 253;
        c.anzeige(BT.T('Kurvenform', 'Waveform'), { rechteck: BT.T('Rechteck', 'square wave'), modsinus: BT.T('modifizierter Sinus', 'modified sine'), spwm: BT.T('Sinus-PWM', 'sine PWM') }[p.form]);
        c.anzeige(BT.T('Effektivwert an der Brücke', 'RMS value at the bridge'), BT.fmt(r.effVor * UDC, 'V'));
        c.anzeige(BT.T('Effektivwert am Ausgang', 'RMS value at the output'), BT.fmt(ueff, 'V'), ueber);
        c.anzeige(BT.T('Scheitelwert am Ausgang', 'Peak value at the output'), BT.fmt(r.spitzeAus * UDC * r.ue, 'V'));
        c.anzeige(BT.T('Grundschwingung (effektiv)', 'Fundamental (RMS)'), BT.fmt((p.filter ? r.grundNach : r.grund) * UDC * r.ue, 'V'));
        c.anzeige(BT.T('Klirrfaktor THD', 'Distortion THD'), p.form === 'spwm' && p.filter ? '< 1 %' : Math.round(r.thd * 100) + ' %', r.thd > 0.1);
        c.anzeige(BT.T('Ausgangsfrequenz', 'Output frequency'), BT.fmt(p.f, 'Hz'));
        c.anzeige(BT.T('Hinweis', 'Note'), ueber ? BT.T('Überspannung: über 230 V + 10 %', 'overvoltage: above 230 V + 10 %')
          : p.form === 'spwm' && !p.filter ? BT.T('ohne Filter nur Pulse', 'without filter only pulses')
            : p.form === 'spwm' ? BT.T('sauberer Sinus', 'clean sine wave') : BT.T('Oberschwingungen bleiben', 'harmonics remain'), ueber);
      },
    }],
  });
})();
