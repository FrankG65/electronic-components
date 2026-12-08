/* Bauteil: Gassensor (Metalloxid-Halbleiter, MQ-2 / MQ-135) */
(() => {
  const UB = 5;                 // Versorgung
  const R0 = 10000;             // R_S bei 1000 ppm Wasserstoff (Bezugswert des Datenblatts)
  const LUFT = 9.8;             // R_S/R_0 in sauberer Luft (MQ-2)
  const R_KALT = 3e6;           // kalter Sensor: sehr hochohmig
  const RH = 33;                // Heizwiderstand
  const T_HEISS = 300, T_RAUM = 22, TAU = 3;   // Heiztemperatur, Raumtemperatur, Aufwärm-Zeitkonstante (Zeitraffer)
  // Kennlinien aus zwei Punkten der Datenblattkurve (200 ppm und 10 000 ppm), Richtwerte
  const GASE = {
    propan: { n200: 1.7, n10k: 0.27 },
    methan: { n200: 3.0, n10k: 0.70 },
    wasserstoff: { n200: 2.1, n10k: 0.33 },
    alkohol: { n200: 2.9, n10k: 0.65 },
  };
  for (const g of Object.values(GASE)) { g.m = Math.log(g.n10k / g.n200) / Math.log(50); g.a = g.n200 / Math.pow(200, g.m); }
  /** R_S/R_0 bei ppm: Potenzgesetz des Datenblatts, nach oben durch den Wert in sauberer Luft begrenzt. */
  const verhaeltnis = (gas, ppm) => {
    const g = GASE[gas], k = 4;
    const p = g.a * Math.pow(Math.max(ppm, 1e-3), g.m);
    return Math.pow(Math.pow(LUFT, -k) + Math.pow(p, -k), -1 / k);
  };
  /** Umkehrung für die Auswertung im Mikrocontroller (kalibriert auf Propan). */
  const ppmAus = (ratio) => Math.pow(ratio / GASE.propan.a, 1 / GASE.propan.m);

  const innen = (x, y) => x > 96 && x < 224 && y > 94 && y < 210;   // Bereich von Schicht und Beschriftungen
  const zahl = (v, n = 1) => { const s = v.toFixed(n); return BT.sprache === 'en' ? s : s.replace('.', ','); };
  const ppmText = (p) => {
    const r = p < 100 ? Math.round(p) : p < 1000 ? Math.round(p / 10) * 10 : Math.round(p / 100) * 100;
    return String(r).replace(/\B(?=(\d{3})+(?!\d))/g, BT.sprache === 'en' ? ',' : '.') + ' ppm';
  };

  /** Gassensor als Widerstand mit Schrägstrich (Abhängigkeit von einer äußeren Größe) und Kennzeichnung „Gas“,
   *  senkrecht zwischen (x, y1) und (x, y2). Alle Zusatzteile hängen am Symbol selbst. */
  function gasSym(s, x, y1, y2, opt = {}) {
    const h = opt.halb || 28;
    const r = BT.zweipol(s, 'R', x, y1, x, y2, { halb: h, hilfe: [opt.titel, ''], hilfeText: opt.hilfeText });
    // im gedrehten Symbol-Koordinatensystem: Längsachse x von −h bis +h
    BT.el(r.sym, 'line', { x1: -h - 6, y1: -15, x2: h + 6, y2: 15, class: 'draht duenn' });
    BT.el(r.sym, 'line', { x1: h + 6, y1: 15, x2: h + 14, y2: 15, class: 'draht duenn' });
    const ym = (y1 + y2) / 2;
    BT.text(s, x - 20, ym + h + 20, 'Gas', 'klein-beschr', 'end');
    return r;
  }

  BT.register({
    id: 'gassensor', name: 'Gassensor',
    kurz: 'Ein beheiztes Metalloxid, dessen Widerstand sinkt, sobald brennbare oder reduzierende Gase in der Luft sind.',
    suchwoerter: ['mq-2', 'mq-135', 'mq2', 'mq135', 'gas', 'zinndioxid', 'sno2', 'metalloxid', 'mox', 'luftqualität', 'propan', 'methan', 'rauch', 'alkohol', 'gaswarner'],
    symbol(svg) {
      BT.draht(svg, [[15, 50], [50, 50]]); BT.draht(svg, [[110, 50], [145, 50]]);
      BT.el(svg, 'rect', { x: 50, y: 40, width: 60, height: 20, class: 'symbol' });
      BT.el(svg, 'line', { x1: 40, y1: 78, x2: 120, y2: 22, class: 'draht duenn' });
      BT.el(svg, 'line', { x1: 28, y1: 78, x2: 40, y2: 78, class: 'draht duenn' });
      BT.text(svg, 130, 88, 'Gas', 'klein-beschr', 'end');
    },
    abschnitte: {
      aufbau: `
        <p>Die verbreiteten Gassensoren der <b>MQ-Reihe</b> (MQ-2, MQ-3, MQ-7, MQ-135 …) sind <b>Metalloxid-Halbleitersensoren</b> (englisch MOS oder MOX). In dem kleinen Gehäuse mit dem Edelstahlnetz steckt:</p>
        <ul>
          <li>ein winziges <b>Keramikröhrchen</b> aus Aluminiumoxid,</li>
          <li>darauf eine poröse, gesinterte Schicht aus <b>Zinndioxid (SnO₂)</b> – dem eigentlichen Sensormaterial, oft mit etwas Platin oder Palladium als Katalysator,</li>
          <li>zwei <b>Goldelektroden</b> an den Enden der Schicht (Anschlüsse A und B, zusammen R<sub>S</sub>),</li>
          <li>eine <b>Heizwendel</b> aus Nickel-Chrom im Inneren des Röhrchens (Anschlüsse H–H, etwa 33 Ω),</li>
          <li>ein <b>doppeltes Edelstahlnetz</b> als Flammensperre: Der heiße Sensor darf ein brennbares Gemisch nicht selbst entzünden.</li>
        </ul>
        <p>Der Sensor hat sechs Beine: je zwei für A, B und H. Auf den beliebten Modulplatinen sitzen zusätzlich ein <b>Lastwiderstand</b> R<sub>L</sub>, ein Komparator LM393 mit Poti für die Alarmschwelle, eine Betriebs-LED und eine Alarm-LED. Das Modul liefert dann zwei Ausgänge: <b>AOUT</b> (analoge Spannung) und <b>DOUT</b> (Alarm ja/nein).</p>`,
      funktion: `
        <p>Zinndioxid ist ein <b>n-Halbleiter</b>: Es leitet über freie Elektronen. Bei etwa <b>200 … 400 °C</b> lagert sich Sauerstoff aus der Luft an der Oberfläche der Körnchen an und „fängt“ sich dabei Elektronen ein (es entstehen O⁻-Ionen). An jeder Korngrenze bildet sich so eine Sperrschicht, die Elektronen nur schwer überwinden. In sauberer Luft ist der Widerstand deshalb <b>hoch</b>.</p>
        <p>Kommt ein <b>reduzierendes Gas</b> dazu – Propan, Butan, Methan, Wasserstoff, Kohlenmonoxid, Alkoholdampf, Rauch –, reagiert es mit dem angelagerten Sauerstoff (zum Beispiel zu CO₂ und Wasser). Die eingefangenen Elektronen werden <b>frei</b>, die Sperrschichten werden dünner, der Widerstand <b>sinkt</b>. Je mehr Gas, desto kleiner R<sub>S</sub> – nicht linear, sondern nach einem Potenzgesetz: In doppelt logarithmischer Darstellung ergibt die Kennlinie fast eine Gerade.</p>
        <p><b>Warum die Heizung?</b> Die Reaktionen an der Oberfläche laufen nur heiß schnell genug ab. Ein kalter Sensor ist sehr hochohmig und fast unempfindlich. Nach dem Einschalten braucht er einige Minuten, bis die Temperatur stabil ist; ein neuer Sensor sollte vor der ersten Kalibrierung sogar 24 … 48 Stunden „einbrennen“. Die Heizung braucht etwa 150 mA bei 5 V – mehr als ein Mikrocontroller-Pin liefern kann.</p>
        <p><b>Messschaltung:</b> R<sub>S</sub> bildet mit dem Lastwiderstand R<sub>L</sub> einen <a href="#widerstand">Spannungsteiler</a>. Sinkt R<sub>S</sub>, steigt die Spannung an R<sub>L</sub>. Ein <a href="#adwandler">A/D-Wandler</a> liest sie ein; der Mikrocontroller rechnet über die Kennlinie zurück auf ppm (<i>parts per million</i>, Millionstel Volumenanteile).</p>
        <p><b>Grenzen:</b></p>
        <ul>
          <li><b>Querempfindlichkeit:</b> Der Sensor reagiert auf viele Gase zugleich und kann sie nicht unterscheiden. Ein MQ-2, der auf Propan kalibriert ist, zeigt bei Methan viel zu wenig, bei Wasserstoff fast dasselbe an. In der Animation lässt sich das über die Auswahl „Gas“ ausprobieren.</li>
          <li><b>Feuchte und Temperatur</b> verschieben die Kennlinie deutlich; genaue Messungen brauchen eine Kompensation.</li>
          <li><b>Exemplarstreuung und Alterung:</b> R<sub>0</sub> schwankt von Sensor zu Sensor etwa um den Faktor 3 und wandert mit der Zeit; jeder Sensor muss einzeln kalibriert werden.</li>
          <li><b>Vergiftung:</b> Silikondämpfe, Schwefelverbindungen und Chlor können die Oberfläche dauerhaft unempfindlich machen.</li>
        </ul>
        <p class="merke">Ein MQ-Sensor zeigt zuverlässig, <b>dass</b> sich die Luft verändert – aber nicht genau, <b>welches</b> Gas in <b>welcher</b> Menge da ist. Für den Schutz von Menschen gehören <b>zertifizierte Gas- und CO-Melder</b> (EN 50291, EN 50194) in die Wohnung; ein Bastelsensor ist dafür kein Ersatz.</p>`,
      formeln: `
        <span class="formel">U<sub>aus</sub> = U<sub>B</sub> · R<sub>L</sub> / (R<sub>S</sub> + R<sub>L</sub>) &nbsp;&nbsp; (Spannungsteiler)</span>
        <span class="formel">R<sub>S</sub> = R<sub>L</sub> · (U<sub>B</sub> − U<sub>aus</sub>) / U<sub>aus</sub> &nbsp;&nbsp; (Rückrechnung aus der gemessenen Spannung)</span>
        <span class="formel">R<sub>S</sub> / R<sub>0</sub> = a · c<sup>m</sup> &nbsp;&nbsp; ⇔ &nbsp;&nbsp; c = (R<sub>S</sub> / (a · R<sub>0</sub>))<sup>1/m</sup> &nbsp;&nbsp; (Kennlinie, m ≈ −0,4 … −0,5 beim MQ-2)</span>
        <span class="formel">R<sub>0</sub> ≈ R<sub>S,Luft</sub> / 9,8 &nbsp;&nbsp; (Kalibrierung des MQ-2 in sauberer Luft)</span>
        <span class="formel">P<sub>H</sub> = U<sub>H</sub>² / R<sub>H</sub> = (5 V)² / 33 Ω ≈ 0,76 W &nbsp;&nbsp; (Heizleistung)</span>
        <table>
          <tr><th>Kennwert</th><th>MQ-2</th><th>MQ-135</th><th>MQ-7</th></tr>
          <tr><td>Hauptsächlich für</td><td>Propan, Butan, Methan, Wasserstoff, Rauch</td><td>Luftqualität: NH₃, Benzol, Alkohol, Rauch, (CO₂)</td><td>Kohlenmonoxid</td></tr>
          <tr><td>Messbereich</td><td>200 … 10 000 ppm</td><td>10 … 1000 ppm</td><td>20 … 2000 ppm</td></tr>
          <tr><td>Heizung</td><td>5 V, 33 Ω, ≤ 800 mW</td><td>5 V, 33 Ω, ≤ 800 mW</td><td>wechselnd 5 V / 1,4 V</td></tr>
          <tr><td>R<sub>S</sub> (Bezugsgas)</td><td>3 … 30 kΩ (1000 ppm Isobutan)</td><td>30 … 200 kΩ (100 ppm NH₃)</td><td>2 … 20 kΩ (100 ppm CO)</td></tr>
          <tr><td>R<sub>S</sub>/R<sub>0</sub> in Luft</td><td>≈ 9,8</td><td>≈ 3,6</td><td>≈ 27</td></tr>
          <tr><td>Lastwiderstand R<sub>L</sub></td><td>5 … 47 kΩ (Modul: oft 1 kΩ)</td><td>10 … 47 kΩ</td><td>10 kΩ</td></tr>
          <tr><td>Aufwärmen</td><td colspan="3">einige Minuten; vor der ersten Kalibrierung 24 … 48 h einbrennen</td></tr>
        </table>
        <p class="klein">Richtwerte aus den Datenblättern von Hanwei/Winsen; die Kurven gelten für 20 °C und 65 % relative Feuchte. In der Animation: MQ-2 mit R<sub>0</sub> = 10 kΩ, R<sub>S</sub>/R<sub>0</sub> = 9,8 in Luft, Kennlinien aus der Datenblattkurve abgelesen; Aufwärmen im Zeitraffer (Zeitkonstante 3 s statt einiger Minuten).</p>`,
      anwendungen: `
        <ul>
          <li><b>Gaswarner</b> in Wohnmobil, Boot und Werkstatt (Propan/Butan aus Gasflaschen) – als zusätzliche Warnung, die eigentliche Sicherheit leisten geprüfte Geräte</li>
          <li><b>Luftqualitätsampeln</b> und Lüftungssteuerung (MQ-135), etwa im Klassenzimmer oder Bad</li>
          <li><b>Atemalkohol-Tester</b> zum Spielen (MQ-3) – nicht gerichtsfest</li>
          <li><b>Rauch- und Brandfrüherkennung</b> in Maschinen und Schaltschränken</li>
          <li><b>Lecksuche</b> an Gasleitungen mit einem Handgerät („Schnüffler“)</li>
          <li><b>Lern- und Bastelprojekte</b> mit <a href="#mikrocontroller">Mikrocontroller</a>, Anzeige und <a href="#piezo">Summer</a></li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#widerstand">Widerstand</a> (R<sub>L</sub>):</b> bildet den Spannungsteiler. Am empfindlichsten ist die Schaltung, wenn R<sub>L</sub> etwa so groß ist wie R<sub>S</sub> im interessanten Bereich.</li>
          <li><b>Mit <a href="#adwandler">A/D-Wandler</a> und <a href="#mikrocontroller">Mikrocontroller</a>:</b> lesen AOUT ein, rechnen auf R<sub>S</sub>/R<sub>0</sub> und ppm um und speichern R<sub>0</sub> aus der Kalibrierung in sauberer Luft.</li>
          <li><b>Mit <a href="#opv">Operationsverstärker</a> als Komparator</b> (LM393 auf dem Modul): vergleicht AOUT mit der am <a href="#trimmer">Trimmer</a> eingestellten Schwelle und schaltet DOUT – ganz ohne Mikrocontroller.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a>:</b> Die Heizung braucht stabile 5 V bei etwa 150 mA; schwankt die Heizspannung, wandert auch die Messung. Ein USB-Port oder ein Linearregler mit genug Reserve ist Pflicht.</li>
          <li><b>Mit <a href="#mosfet">MOSFET</a>:</b> schaltet die Heizung, etwa beim MQ-7 im Wechsel 60 s heiß, 90 s lauwarm, oder zum Stromsparen im Batteriebetrieb.</li>
          <li><b>Mit <a href="#ntc">NTC</a> und einem Feuchtesensor:</b> zur Kompensation der Umgebungsbedingungen.</li>
          <li><b>Mit <a href="#relais">Relais</a> oder <a href="#transistor">Transistor</a>:</b> schaltet bei Alarm einen Lüfter oder eine Hupe.</li>
          <li><b>Verwandt mit <a href="#ntc">NTC</a> und <a href="#ldr">LDR</a>:</b> ebenfalls ein Widerstand, der von einer äußeren Größe abhängt – hier eben von der Luftzusammensetzung.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Metalloxid-Sensor: Gas senkt den Widerstand',
      beschreibung: 'Die Heizung bringt die Zinndioxid-Schicht auf Betriebstemperatur (im Zeitraffer). Erhöhe dann die Gaskonzentration: Das Gas reagiert mit dem angelagerten Sauerstoff, R_S sinkt, die Spannung am Lastwiderstand steigt. Überschreitet sie die Alarmschwelle, schlägt der Mikrocontroller Alarm. Wähle ein anderes Gas, um die Querempfindlichkeit zu sehen: Die Auswertung ist auf Propan kalibriert.',
      viewBox: '0 0 800 560',
      regler: [
        { id: 'lg', label: 'Gaskonzentration (logarithmisch)', min: 0, max: 4, schritt: 0.05, wert: 0, format: v => ppmText(Math.pow(10, v)) },
        { id: 'gas', label: 'Gas', typ: 'auswahl', wert: 'propan',
          optionen: [['propan', 'Propan (Flüssiggas)'], ['methan', 'Methan (Erdgas)'], ['wasserstoff', 'Wasserstoff'], ['alkohol', 'Alkoholdampf']] },
        { id: 'heiz', label: 'Heizung', typ: 'schalter', wert: true, an: 'Heizung an', aus: 'Heizung aus' },
        { id: 'RL', label: 'Lastwiderstand R_L', min: 1000, max: 47000, schritt: 1000, wert: 10000, einheit: 'Ω' },
        { id: 'us', label: 'Alarmschwelle', min: 0.5, max: 4.5, schritt: 0.1, wert: 2.5, einheit: 'V' },
      ],
      setup(c) {
        const s = c.svg;
        c.Th = T_RAUM;
        // ---- Sensor im Schnitt ----
        c.molG = BT.el(s, 'g', { class: 'deko' });
        c.mol = [];
        for (let i = 0; i < 30; i++) {
          let x, y;
          do { x = 40 + Math.random() * 240; y = 60 + Math.random() * 150; } while (innen(x, y));
          c.mol.push({ x, y, vx: 0, vy: 0,
            el: BT.el(c.molG, 'circle', { r: 4.5, style: 'fill:#a855f7;opacity:0.8' }) });
        }
        BT.el(s, 'path', { d: 'M 75 225 L 75 125 A 85 80 0 0 1 245 125 L 245 225', class: 'deko', style: 'fill:none;stroke:var(--metall);stroke-width:3;stroke-dasharray:3 3' });
        BT.el(s, 'path', { d: 'M 83 225 L 83 127 A 77 72 0 0 1 237 127 L 237 225', class: 'deko', style: 'fill:none;stroke:var(--metall);stroke-width:2;stroke-dasharray:2 3' });
        BT.text(s, 160, 36, BT.T('Edelstahl-Doppelnetz', 'double stainless-steel mesh'), 'klein-beschr');
        BT.hilfe(BT.treffer(s, 70, 40, 180, 40), BT.T('Edelstahl-Doppelnetz', 'Double stainless-steel mesh'),
          BT.T('Lässt Gas hindurch, wirkt aber als Flammensperre: Der rund 300 °C heiße Sensor kann ein brennbares Gemisch draußen nicht entzünden.',
            'Lets gas through but acts as a flame arrester: the sensor, at around 300 °C, cannot ignite a flammable mixture outside.'));
        c.schicht = BT.el(s, 'rect', { x: 103, y: 122, width: 114, height: 36, rx: 6 });
        BT.el(s, 'rect', { x: 111, y: 130, width: 98, height: 20, rx: 3, style: 'fill:#f5f5f4;stroke:#a8a29e;stroke-width:1' });
        c.wendel = BT.el(s, 'path', { d: (() => { let d = 'M 114 140'; for (let x = 118; x <= 206; x += 8) d += ` L ${x} ${x % 16 ? 134 : 146}`; return d + ' L 206 140'; })(), style: 'fill:none;stroke-width:2' });
        BT.el(s, 'rect', { x: 101, y: 120, width: 10, height: 40, rx: 2, style: 'fill:#d4a72c' });
        BT.el(s, 'rect', { x: 209, y: 120, width: 10, height: 40, rx: 2, style: 'fill:#d4a72c' });
        c.oMinus = [];
        for (let i = 0; i < 14; i++) c.oMinus.push(BT.el(s, 'circle', { cx: 116 + i * 7, cy: 119, r: 2.6, style: 'fill:#dc2626' }));
        BT.text(s, 160, 108, BT.T('SnO₂-Schicht', 'SnO₂ layer'), 'klein-beschr');
        BT.text(s, 160, 176, BT.T('Heizwendel (innen)', 'heater coil (inside)'), 'klein-beschr');
        c.tText = BT.text(s, 160, 200, '', 'beschr');
        BT.hilfe(BT.treffer(s, 100, 112, 120, 50), BT.T('Zinndioxid-Schicht (R_S)', 'Tin dioxide layer (R_S)'),
          () => BT.T(`Poröses SnO₂ zwischen zwei Goldelektroden. Rote Punkte: angelagerter Sauerstoff (O⁻), der Elektronen festhält. Gas verbraucht ihn – gerade R_S = ${BT.fmt(c.Rs, 'Ω')}.`,
            `Porous SnO₂ between two gold electrodes. Red dots: adsorbed oxygen (O⁻), which traps electrons. Gas uses it up – currently R_S = ${BT.fmt(c.Rs, 'Ω')}.`));
        BT.hilfe(BT.treffer(s, 100, 164, 120, 42), BT.T('Heizwendel', 'Heater coil'),
          () => BT.T(`Nickel-Chrom-Draht im Aluminiumoxid-Röhrchen, 33 Ω. Er heizt die Schicht auf rund 300 °C – gerade ${Math.round(c.Th)} °C.`,
            `Nickel-chromium wire in the alumina tube, 33 Ω. It heats the layer to around 300 °C – currently ${Math.round(c.Th)} °C.`));
        BT.el(s, 'rect', { x: 70, y: 225, width: 180, height: 26, rx: 4, style: 'fill:#57534e;stroke:var(--draht);stroke-width:1.5' });
        for (let i = 0; i < 6; i++) BT.el(s, 'path', { d: `M ${95 + i * 26} 251 L ${95 + i * 26} 270`, class: 'deko', style: 'stroke:var(--metall);stroke-width:3' });
        BT.text(s, 160, 290, BT.T('6 Beine: 2 × A, 2 × B, 2 × H', '6 pins: 2 × A, 2 × B, 2 × H'), 'klein-beschr');
        BT.hilfe(BT.treffer(s, 30, 50, 40, 170), BT.T('Gasmoleküle', 'Gas molecules'),
          () => BT.T(`Violette Punkte: Moleküle des gewählten Gases, ${ppmText(c.ppm)}. 10 000 ppm sind 1 Volumenprozent.`,
            `Violet dots: molecules of the selected gas, ${ppmText(c.ppm)}. 10,000 ppm is 1 per cent by volume.`));

        // ---- Schaltung ----
        BT.zweipol(s, 'bat', 340, 80, 340, 220, { halb: 22, hilfeText: BT.T('5 V für Heizung und Messkreis. Die Heizung allein braucht rund 150 mA.', '5 V for heater and measuring circuit. The heater alone draws about 150 mA.') });
        BT.text(s, 324, 156, '5 V', 'beschr', 'end');
        const adc = BT.block(s, 630, 120, 140, 100, '', { vcc: ['oben', 0.5], ain: ['links', 0.4], gnd: ['unten', 0.5] },
          { titel: BT.T('Mikrocontroller mit A/D-Wandler', 'Microcontroller with A/D converter'),
            hilfeText: () => BT.T(`Misst ${BT.fmt(c.U, 'V')} (ADC-Wert ${c.adcWert} von 1023), rechnet über die Kennlinie auf ${c.warm ? ppmText(c.ppmBer) : '–'} Propan um und vergleicht mit der Alarmschwelle ${BT.fmt(c.p.us, 'V')}.`,
              `Measures ${BT.fmt(c.U, 'V')} (ADC value ${c.adcWert} of 1023), converts it via the characteristic to ${c.warm ? ppmText(c.ppmBer) : '–'} propane and compares it with the alarm threshold ${BT.fmt(c.p.us, 'V')}.`) });
        BT.text(s, 700, 146, BT.T('µC + ADC', 'µC + ADC'), 'beschr');
        BT.text(s, 636, 164, 'A0', 'klein-beschr', 'start');
        c.adcText = BT.text(s, 712, 176, '', 'klein-beschr');
        c.alarmText = BT.text(s, 700, 204, '', 'beschr');
        BT.draht(s, [[340, 80], [340, 40], [700, 40], adc.vcc]);
        BT.draht(s, [[340, 220], [340, 270], [700, 270], adc.gnd]);
        c.schalter = BT.zweipol(s, 'schalter', 420, 40, 420, 100, { halb: 16, hilfe: [BT.T('Heizungsschalter', 'Heater switch'), ''],
          hilfeText: () => (c.p.heiz ? BT.T('Geschlossen: Die Heizung bekommt 5 V.', 'Closed: the heater gets 5 V.') : BT.T('Offen: Die Heizung ist aus, der Sensor kühlt ab und wird unempfindlich.', 'Open: the heater is off, the sensor cools down and becomes insensitive.')) });
        BT.text(s, 436, 76, BT.T('Heizung', 'heater'), 'klein-beschr', 'start');
        BT.zweipol(s, 'R', 420, 100, 420, 270, { halb: 26, hilfe: [BT.T('Heizwiderstand R_H', 'Heater resistor R_H'), ''],
          hilfeText: () => BT.T(`33 Ω an 5 V: ${c.p.heiz ? BT.fmt(UB / RH, 'A') + ' und ' + BT.fmt(UB * UB / RH, 'W') : 'gerade ausgeschaltet'}.`,
            `33 Ω on 5 V: ${c.p.heiz ? BT.fmt(UB / RH, 'A') + ' and ' + BT.fmt(UB * UB / RH, 'W') : 'currently switched off'}.`) });
        BT.text(s, 436, 182, 'R_H', 'beschr', 'start');
        BT.text(s, 436, 200, '33 Ω', 'klein-beschr', 'start');
        gasSym(s, 540, 40, 160, { titel: BT.T('Sensorwiderstand R_S', 'Sensor resistance R_S'),
          hilfeText: () => BT.T(`Zwischen den Elektroden A und B: gerade ${BT.fmt(c.Rs, 'Ω')}, also R_S/R_0 = ${zahl(c.Rs / R0, 2)}. Je mehr Gas, desto kleiner.`,
            `Between electrodes A and B: currently ${BT.fmt(c.Rs, 'Ω')}, so R_S/R_0 = ${zahl(c.Rs / R0, 2)}. The more gas, the smaller.`) });
        BT.text(s, 560, 96, 'R_S', 'beschr', 'start');
        BT.zweipol(s, 'R', 540, 160, 540, 270, { halb: 24, hilfe: [BT.T('Lastwiderstand R_L', 'Load resistor R_L'), ''],
          hilfeText: () => BT.T(`R_L = ${BT.fmt(c.p.RL, 'Ω')}. Bildet mit R_S den Spannungsteiler; an ihm liegt die Ausgangsspannung ${BT.fmt(c.U, 'V')}.`,
            `R_L = ${BT.fmt(c.p.RL, 'Ω')}. Forms the voltage divider with R_S; the output voltage ${BT.fmt(c.U, 'V')} appears across it.`) });
        BT.text(s, 558, 210, 'R_L', 'beschr', 'start');
        c.rlText = BT.text(s, 558, 228, '', 'klein-beschr', 'start');
        BT.draht(s, [[540, 160], adc.ain]);
        BT.text(s, 588, 152, 'A_OUT', 'klein-beschr');
        for (const [x, y] of [[420, 40], [540, 40], [540, 160], [420, 270], [540, 270]]) BT.knoten(s, x, y);
        c.flussH = new BT.Fluss(s, 'M 340 220 L 340 270 L 420 270 L 420 40 L 340 40 L 340 80', 10);
        c.flussS = new BT.Fluss(s, 'M 340 220 L 340 270 L 540 270 L 540 40 L 340 40 L 340 80', 12);

        // ---- Diagramme ----
        c.g1 = new BT.Zeitgraph(s, { x: 60, y: 340, b: 340, h: 74, spanne: 20, ymin: 0, ymax: 5, ymaxText: '5 V', yminText: '0 V',
          titel: BT.T('Ausgangsspannung U_aus', 'Output voltage U_out'), kurven: [{ klasse: 'kurve1', name: BT.T('U_aus', 'U_out') }],
          hilfe: BT.T('Spannung am Lastwiderstand über der Zeit. Die gestrichelte Linie ist die Alarmschwelle.', 'Voltage across the load resistor over time. The dashed line is the alarm threshold.') });
        c.swLinie = BT.el(c.g1.g, 'line', { x1: 60, x2: 400, style: 'stroke:var(--akzent2);stroke-width:1.5;stroke-dasharray:6 4' });
        c.g2 = new BT.Zeitgraph(s, { x: 60, y: 460, b: 340, h: 60, spanne: 20, ymin: 0, ymax: 400, ymaxText: '400 °C', yminText: '0 °C',
          titel: BT.T('Temperatur der Sensorschicht', 'Temperature of the sensing layer'), kurven: [{ klasse: 'kurve2', name: BT.T('T', 'T') }],
          hilfe: BT.T('Nach dem Einschalten der Heizung steigt die Temperatur langsam (hier im Zeitraffer). Erst wenn sie stabil ist, gelten die Messwerte.', 'After the heater is switched on, the temperature rises slowly (sped up here). Only once it is stable are the readings valid.') });
        c.kl = new BT.Kennlinie(s, { x: 490, y: 360, b: 280, h: 150, xmin: 0, xmax: 4, ymin: -1, ymax: 1.2,
          titel: BT.T('Kennlinie MQ-2', 'MQ-2 characteristic'), yname: BT.T('R_S / R_0', 'R_S / R_0'), fn: () => 0,
          hilfe: BT.T('Doppelt logarithmisch: Widerstandsverhältnis R_S/R_0 über der Gaskonzentration. Dick: das gewählte Gas; dünn: die anderen Gase. Der Punkt zeigt den Sensor jetzt – solange er kalt ist, liegt er weit oben.',
            'Log-log scale: resistance ratio R_S/R_0 versus gas concentration. Thick: the selected gas; thin: the other gases. The dot shows the sensor now – while it is cold it sits far above.') });
        c.andere = Object.keys(GASE).map(() => BT.el(c.kl.g, 'polyline', { fill: 'none', style: 'stroke:var(--gedimmt);stroke-width:1.2;stroke-dasharray:4 3' }));
        [[0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10⁴']].forEach(([v, t]) => {
          if (v > 0 && v < 4) BT.el(c.kl.g, 'line', { x1: c.kl.xp(v), x2: c.kl.xp(v), y1: 360, y2: 510, class: 'gitter' });
          BT.text(c.kl.g, c.kl.xp(v), 524, t, 'achse');
        });
        [[-1, '0,1'], [0, '1'], [1, '10']].forEach(([v, t]) => {
          BT.el(c.kl.g, 'line', { x1: 490, x2: 770, y1: c.kl.yp(v), y2: c.kl.yp(v), class: 'gitter' });
          BT.text(c.kl.g, 486, c.kl.yp(v) + 4, BT.T(t, t.replace(',', '.')), 'achse', 'end');
        });
        BT.text(c.kl.g, 770, 540, BT.T('c in ppm (logarithmisch)', 'c in ppm (logarithmic)'), 'achse', 'end');
        c.kl.g.appendChild(c.kl.kurve); c.kl.g.appendChild(c.kl.punkt);   // Kurve und Punkt über das Gitter
      },
      aenderung(c) {
        c.ppm = Math.pow(10, c.p.lg);
        c.schalter.g.setzen(c.p.heiz);
        BT.setText(c.rlText, BT.fmt(c.p.RL, 'Ω'));
        const y = c.g1.yp(c.p.us).toFixed(1);
        c.swLinie.setAttribute('y1', y); c.swLinie.setAttribute('y2', y);
        c.kl.setFn((x) => Math.log10(verhaeltnis(c.p.gas, Math.pow(10, x))));
        Object.keys(GASE).forEach((g, i) => {
          const pts = [];
          if (g !== c.p.gas) for (let k = 0; k <= 80; k++) { const x = 4 * k / 80; pts.push(c.kl.xp(x).toFixed(1) + ',' + c.kl.yp(Math.log10(verhaeltnis(g, Math.pow(10, x)))).toFixed(1)); }
          c.andere[i].setAttribute('points', pts.join(' '));
        });
        const n = Math.round(1 + 29 * c.p.lg / 4);
        c.mol.forEach((m, i) => { m.el.style.display = i < n ? '' : 'none'; });
        rechne(c);
      },
      update(c, dt) {
        const ziel = c.p.heiz ? T_HEISS : T_RAUM;
        c.Th += (ziel - c.Th) * Math.min(1, dt / TAU);
        rechne(c);
        // Gasmoleküle: zufällige Bewegung im Bereich um den Sensor
        for (const m of c.mol) {
          if (m.el.style.display === 'none') continue;
          m.vx = BT.clamp(m.vx + (Math.random() - 0.5) * 200 * dt, -40, 40);
          m.vy = BT.clamp(m.vy + (Math.random() - 0.5) * 200 * dt, -40, 40);
          const xa = m.x, ya = m.y;
          m.x += m.vx * dt; m.y += m.vy * dt;
          if (innen(m.x, m.y)) { m.x = xa; m.y = ya; m.vx = -m.vx; m.vy = -m.vy; }   // nicht über Schicht und Beschriftungen
          if (m.x < 34 || m.x > 286) { m.vx = -m.vx; m.x = BT.clamp(m.x, 34, 286); }
          if (m.y < 52 || m.y > 216) { m.vy = -m.vy; m.y = BT.clamp(m.y, 52, 216); }
          m.el.setAttribute('cx', m.x.toFixed(1)); m.el.setAttribute('cy', m.y.toFixed(1));
        }
        c.flussH.setV(c.p.heiz ? BT.vAusStrom(UB / RH, 1e-2) : 0); c.flussH.sichtbar(c.p.heiz); c.flussH.step(dt);
        c.flussS.setV(BT.vAusStrom(c.I, 1e-2)); c.flussS.step(dt);
        c.g1.add(c.t, [c.U]);
        c.g2.add(c.t, [c.Th]);
      },
    }],
  });

  /** Sensorwiderstand, Teilerspannung, Auswertung und Anzeigen aus dem aktuellen Zustand. */
  function rechne(c) {
    const h = BT.clamp((c.Th - T_RAUM) / (T_HEISS - T_RAUM), 0, 1);
    c.ratio = verhaeltnis(c.p.gas, c.ppm);
    c.Rs = Math.pow(10, (1 - h) * Math.log10(R_KALT) + h * Math.log10(R0 * c.ratio));
    c.U = UB * c.p.RL / (c.Rs + c.p.RL);
    c.I = UB / (c.Rs + c.p.RL);
    c.adcWert = Math.round(c.U / UB * 1023);
    c.warm = h > 0.95;
    c.rsMess = c.p.RL * (UB - c.U) / Math.max(c.U, 1e-6);
    c.ppmBer = ppmAus(c.rsMess / R0);
    const alarm = c.warm && c.U >= c.p.us;
    // Bild
    c.schicht.style.fill = `rgb(${Math.round(150 - 90 * h * (1 - Math.log10(c.ratio) / Math.log10(LUFT)))},${Math.round(150 - 40 * h)},${Math.round(160 + 60 * h * (1 - Math.log10(c.ratio) / Math.log10(LUFT)))})`;
    const glut = h;
    c.wendel.style.stroke = `rgb(${Math.round(90 + 165 * glut)},${Math.round(90 + 60 * glut)},${Math.round(90 - 60 * glut)})`;
    const nO = Math.round(14 * h * BT.clamp(Math.log10(c.ratio) / Math.log10(LUFT), 0, 1));
    c.oMinus.forEach((o, i) => { o.style.display = (i * 5) % 14 < nO ? '' : 'none'; });
    BT.setText(c.tText, 'T = ' + Math.round(c.Th) + ' °C');
    BT.setText(c.adcText, BT.T('ADC: ', 'ADC: ') + c.adcWert);
    BT.setText(c.alarmText, !c.p.heiz ? BT.T('Heizung aus', 'heater off') : !c.warm ? BT.T('Aufwärmen …', 'warming up …') : alarm ? BT.T('ALARM', 'ALARM') : BT.T('Luft ok', 'air OK'));
    c.alarmText.style.fill = alarm ? '#dc2626' : '';
    c.kl.setPunkt(c.p.lg, Math.log10(c.Rs / R0));
    // Anzeigen
    c.anzeige(BT.T('Gaskonzentration', 'Gas concentration'), ppmText(c.ppm));
    c.anzeige(BT.T('Temperatur der Schicht', 'Layer temperature'), Math.round(c.Th) + ' °C', !c.warm);
    c.anzeige(BT.T('Sensorwiderstand R_S', 'Sensor resistance R_S'), BT.fmt(c.Rs, 'Ω'));
    c.anzeige('R_S / R_0', zahl(c.Rs / R0, 2));
    c.anzeige(BT.T('Ausgangsspannung U_aus', 'Output voltage U_out'), BT.fmt(c.U, 'V'));
    c.anzeige(BT.T('berechnet (Kalibrierung Propan)', 'calculated (propane calibration)'), c.warm ? (c.rsMess / R0 > 0.9 * LUFT ? BT.T('≈ 0 (saubere Luft)', '≈ 0 (clean air)') : ppmText(Math.min(c.ppmBer, 99999))) : BT.T('ungültig (kalt)', 'invalid (cold)'),
      c.warm && c.p.gas !== 'propan' && c.ppm >= 200);
    c.anzeige(BT.T('Heizung', 'Heater'), c.p.heiz ? BT.fmt(UB / RH, 'A') + ' · ' + BT.fmt(UB * UB / RH, 'W') : BT.T('aus', 'off'));
    c.anzeige(BT.T('Zustand', 'State'), !c.p.heiz ? BT.T('Heizung aus – Sensor unempfindlich', 'heater off – sensor insensitive') : !c.warm ? BT.T('Aufwärmen – Messwert ungültig', 'warming up – reading invalid') : alarm ? BT.T('Alarm', 'alarm') : BT.T('kein Alarm', 'no alarm'), alarm || !c.warm);
  }
})();
