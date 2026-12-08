/* Bauteil: Mikrofon (dynamisch und Elektret) */
(() => {
  const P0 = 20e-6;                 // Bezugsschalldruck 20 µPa (Hörschwelle)
  const R_EIN = 2000;               // Eingangswiderstand eines Mikrofon-Vorverstärkers
  const UB = 5, RS = 2200, RL = 10000, ID = 0.3e-3;   // Elektret-Speisung: 5 V über 2,2 kΩ, 0,3 mA JFET-Strom, Verstärkereingang 10 kΩ
  const MAX_EL = 115;               // ab hier verzerrt eine Elektretkapsel deutlich

  // Zahl mit Dezimalkomma (bzw. Punkt im Englischen) und Vorzeichen
  const zahl = (v, n = 1) => { const s = Math.abs(v).toFixed(n); return BT.sprache === 'en' ? s : s.replace('.', ','); };
  const db = (v) => (Math.abs(v) < 0.05 ? '±' : v > 0 ? '+' : '−') + zahl(v) + ' dB';
  const log10 = Math.log10;
  // Filterbausteine für den Frequenzgang
  const hp1 = (f, fc) => (f / fc) / Math.sqrt(1 + (f / fc) ** 2);
  const hp2 = (f, fc) => { const x = (f / fc) ** 2; return x / Math.sqrt(1 + x * x); };
  const lp2 = (f, fc) => 1 / Math.sqrt(1 + (f / fc) ** 4);
  const buckel = (f, fm, hoehe, breite) => hoehe * Math.exp(-(Math.log2(f / fm) ** 2) / (2 * breite * breite));
  const ARTEN = {
    // Tauchspulmikrofon wie das Shure SM58: 1,6 mV/Pa, Bassabfall, Präsenzanhebung um 5 kHz
    dyn: { S: 1.6e-3, Z: 300, gang: (f) => 20 * log10(hp2(f, 70) * lp2(f, 13000)) + buckel(f, 5000, 5, 0.7) },
    // Elektretkapsel wie die CUI CMA-4544PF-W: −44 dBV/Pa (6,3 mV/Pa) an 2,2 kΩ, sehr linear
    el: { S: 6.3e-3, Z: RS, gang: (f) => 20 * log10(hp1(f, 22) * lp2(f, 17000)) + buckel(f, 9000, 2, 0.8) },
  };
  // Schöne Skalenendwerte 1 – 2 – 5
  const skala = (v) => {
    const e = Math.pow(10, Math.floor(log10(v)));
    for (const m of [1, 2, 5, 10]) if (m * e >= v) return m * e;
    return 10 * e;
  };

  /** Mikrofon nach DIN EN 60617: Kreis mit tangentialem Strich (die Membranseite); Anschlüsse oben und unten. */
  function mikrofonSym(s, x, y, r = 24, opt = {}) {
    const g = BT.el(s, 'g', { class: 'sym-mikrofon' });
    BT.el(g, 'circle', { cx: x, cy: y, r, class: 'symbol' });
    BT.el(g, 'line', { x1: x - r, y1: y - r, x2: x - r, y2: y + r, class: 'draht dick' });
    const oben = [x, y - r], unten = [x, y + r];
    BT.anschluss(g, ...oben); BT.anschluss(g, ...unten);
    BT.hilfe(BT.treffer(g, x - r - 6, y - r - 4, 2 * r + 10, 2 * r + 8), opt.titel, opt.hilfeText);
    return { g, oben, unten };
  }

  BT.register({
    id: 'mikrofon', name: 'Mikrofon',
    kurz: 'Das Ohr der Elektronik: Eine hauchdünne Membran folgt dem Schall, und daraus wird eine winzige Wechselspannung von wenigen Millivolt.',
    suchwoerter: ['mikrofon', 'mikro', 'microphone', 'mic', 'elektret', 'electret', 'kondensatormikrofon', 'dynamisch', 'tauchspule', 'schall', 'mems', 'phantomspeisung', 'dbv'],
    symbol(svg) {
      BT.el(svg, 'circle', { cx: 80, cy: 50, r: 24, class: 'symbol' });
      BT.el(svg, 'line', { x1: 56, y1: 26, x2: 56, y2: 74, class: 'draht dick' });
      BT.draht(svg, [[80, 26], [80, 8]]); BT.draht(svg, [[80, 74], [80, 92]]);
    },
    abschnitte: {
      aufbau: `
        <p>Ein Mikrofon ist ein <b>Schallwandler</b>: Es wandelt Druckschwankungen der Luft in eine elektrische Wechselspannung um. Das Herz ist immer eine <b>Membran</b> – eine dünne, leichte Folie, die vom Schall hin- und hergeschoben wird. Wie aus der Bewegung eine Spannung wird, unterscheidet die beiden wichtigsten Bauarten.</p>
        <p><b>Dynamisches Mikrofon (Tauchspulmikrofon):</b> An der Membran klebt eine kleine <b>Schwingspule</b> aus sehr dünnem Kupfer- oder Aluminiumdraht. Sie taucht in den ringförmigen Luftspalt eines <b>Topfmagneten</b> (heute meist Neodym). Das ist genau der Aufbau eines <a href="#lautsprecher">Lautsprechers</a>, nur kleiner und leichter – und tatsächlich kann man einen Lautsprecher als (schlechtes) Mikrofon benutzen. Dynamische Mikrofone sind robust, brauchen keine Stromversorgung und vertragen enorme Lautstärken; sie sind der Standard auf der Bühne.</p>
        <p><b>Elektret-Kondensatormikrofon:</b> Hier bilden eine metallisierte Kunststoffmembran und eine gelochte <b>Gegenelektrode</b> einen winzigen <a href="#kondensator">Kondensator</a> mit nur wenigen Pikofarad, Abstand einige zehn Mikrometer. Eine der beiden Seiten besteht aus einem <b>Elektret</b> – einem Kunststoff (z. B. FEP/Teflon), in den bei der Herstellung elektrische Ladung „eingefroren“ wurde, die jahrzehntelang bleibt. In der kleinen Metallkapsel (Ø 4 … 10 mm) sitzt zusätzlich ein <a href="#jfet">JFET</a> als Impedanzwandler. Solche Kapseln stecken in Headsets, Telefonen, Babyfonen und Bastelmodulen.</p>
        <ul>
          <li><b>Klassisches Kondensatormikrofon (Studio):</b> gleiches Prinzip, aber ohne Elektret; die Ladung kommt von einer Polarisationsspannung, gespeist über die <b>Phantomspeisung</b> mit 48 V aus dem Mischpult.</li>
          <li><b>MEMS-Mikrofon:</b> ein Kondensatormikrofon als Siliziumchip von wenigen Millimetern, mit eingebautem Verstärker und oft digitalem Ausgang – in jedem Smartphone stecken mehrere davon.</li>
        </ul>`,
      funktion: `
        <p><b>Dynamisch – Induktion:</b> Der Schalldruck schiebt die Membran und mit ihr die Spule im Magnetfeld hin und her. Bewegt sich ein Leiter quer zu Magnetfeldlinien, wird in ihm eine Spannung <b>induziert</b> – proportional zur Flussdichte B, zur Drahtlänge l im Spalt und zur Geschwindigkeit v. Das Mikrofon ist also ein winziger <a href="#generator">Generator</a>. Weil die Membran im mittleren Frequenzbereich durch Reibung gebremst wird, folgt ihre Geschwindigkeit dem Schalldruck: Die Ausgangsspannung ist ein Abbild des Schalls. Die Spannung ist klein (etwa 2 mV bei 1 Pa), dafür ist die Quelle niederohmig (150 … 600 Ω) und rauscht kaum.</p>
        <p><b>Elektret – Ladung bleibt, Abstand ändert sich:</b> Die Ladung Q auf dem Elektret ist fest. Für einen Kondensator gilt U = Q / C, und die Kapazität hängt vom Plattenabstand d ab: C = ε · A / d. Also ist U = Q · d / (ε · A) – die Spannung wächst und schrumpft genau mit dem Abstand. Drückt der Schall die Membran zur Gegenelektrode, sinkt die Spannung, beim Zurückschwingen steigt sie. So entsteht ohne jede Stromversorgung schon eine Signalspannung.</p>
        <p>Das Problem: Die Kapsel hat nur etwa 5 … 10 pF. Schon das Kabel oder ein Verstärkereingang würde das Signal kurzschließen. Darum sitzt die Gegenelektrode direkt am <b>Gate des eingebauten JFET</b>. Der JFET nimmt praktisch keinen Strom auf und steuert mit der winzigen Gate-Spannung seinen Drainstrom – er wandelt die extrem hochohmige Quelle in eine niederohmige um.</p>
        <ol>
          <li>Eine Spannung von 1,5 … 10 V speist den JFET über einen <b>Arbeitswiderstand</b> von typisch 2,2 kΩ. Der Anschluss mit Verbindung zum Gehäuse ist Masse (Source), der andere ist Drain und zugleich Ausgang.</li>
          <li>Der Schall ändert den Drainstrom um einige Mikroampere, am Widerstand entsteht daraus eine Wechselspannung von einigen Millivolt.</li>
          <li>Ein <b>Koppelkondensator</b> trennt die Gleichspannung (etwa 3 … 4 V am Drain) ab und gibt nur das Tonsignal an den Verstärker weiter.</li>
        </ol>
        <p class="merke">Ein dynamisches Mikrofon ist ein Generator und braucht keinen Strom. Ein Elektretmikrofon braucht immer eine Speisung über einen Widerstand – sonst arbeitet der eingebaute JFET nicht, und es kommt nichts heraus. Die Polung ist dabei wichtig: Gehäuse an Masse.</p>
        <p><b>Richtcharakteristik:</b> Ist die Membran nur von vorn offen, reagiert sie auf den Druck aus allen Richtungen gleich (<i>Kugel</i>). Lässt man durch Öffnungen hinten Schall mit Verzögerung auf die Rückseite, löschen sich Anteile von hinten aus: Es entsteht die <i>Niere</i>, die auf der Bühne Rückkopplungen aus den Lautsprechern unterdrückt.</p>`,
      formeln: `
        <span class="formel">p = p<sub>0</sub> · 10<sup>L/20</sup> &nbsp;&nbsp; (Schalldruck aus Schalldruckpegel L, p<sub>0</sub> = 20 µPa)</span>
        <span class="formel">94 dB SPL = 1 Pa &nbsp;&nbsp; (Bezugswert für die Empfindlichkeit)</span>
        <span class="formel">u = S · p &nbsp;&nbsp; (Ausgangsspannung = Empfindlichkeit · Schalldruck)</span>
        <span class="formel">S<sub>dBV</sub> = 20 · lg(S / (1 V/Pa)) &nbsp;&nbsp; (z. B. 6,3 mV/Pa ≙ −44 dBV)</span>
        <span class="formel">dynamisch: u<sub>ind</sub> = B · l · v &nbsp;&nbsp; (Flussdichte · Drahtlänge · Geschwindigkeit)</span>
        <span class="formel">Elektret: U = Q / C = Q · d / (ε<sub>0</sub> · ε<sub>r</sub> · A) &nbsp;&nbsp; (Spannung wächst mit dem Abstand d)</span>
        <p>Der <b>Frequenzgang</b> gibt an, um wie viel Dezibel die Empfindlichkeit bei einer Frequenz von der bei 1 kHz abweicht. „50 Hz … 15 kHz“ bedeutet meist: innerhalb dieser Grenzen höchstens einige dB Abweichung.</p>
        <table>
          <tr><th>Kennwert</th><th>dynamisch (Shure SM58)</th><th>Elektret (CUI CMA-4544PF-W)</th><th>MEMS, analog (typisch)</th></tr>
          <tr><td>Empfindlichkeit</td><td>1,6 mV/Pa = −56 dBV</td><td>6,3 mV/Pa = −44 dBV (±2 dB)</td><td>10 … 13 mV/Pa ≈ −38 … −40 dBV</td></tr>
          <tr><td>Frequenzbereich</td><td>50 Hz … 15 kHz</td><td>20 Hz … 20 kHz</td><td>50 Hz … 20 kHz</td></tr>
          <tr><td>Impedanz</td><td>300 Ω</td><td>2,2 kΩ (Arbeitswiderstand)</td><td>≈ 200 … 400 Ω</td></tr>
          <tr><td>Speisung</td><td>keine</td><td>3 V (max. 10 V), ≤ 0,5 mA</td><td>1,5 … 3,6 V</td></tr>
          <tr><td>Signal-Rausch-Abstand</td><td>– (kein aktives Bauteil)</td><td>60 dB</td><td>60 … 70 dB</td></tr>
          <tr><td>Richtcharakteristik</td><td>Niere</td><td>Kugel</td><td>Kugel</td></tr>
        </table>
        <p class="klein">Richtwerte nach Herstellerangaben. In der Animation: dynamisch an 2 kΩ Vorverstärkereingang; Elektret mit 5 V über 2,2 kΩ, 0,3 mA Ruhestrom, Verstärkereingang 10 kΩ.</p>`,
      anwendungen: `
        <ul>
          <li><b>Bühne und Gesang:</b> dynamische Mikrofone wegen Robustheit und Rückkopplungsfestigkeit</li>
          <li><b>Studio:</b> Kondensatormikrofone mit Phantomspeisung für feinste Details</li>
          <li><b>Telefon, Headset, Laptop:</b> Elektretkapseln und MEMS-Mikrofone</li>
          <li><b>Smartphone und Sprachassistent:</b> mehrere MEMS-Mikrofone für Richtwirkung und Geräuschunterdrückung</li>
          <li><b>Bastelprojekte:</b> Elektretmodule für Klatschschalter, Lautstärkemesser und Spracherkennung mit dem <a href="#mikrocontroller">Mikrocontroller</a></li>
          <li><b>Messtechnik:</b> Messmikrofone mit besonders glattem Frequenzgang zum Einmessen von Lautsprechern</li>
          <li><b>Hörgeräte:</b> winzige Elektret- und MEMS-Kapseln</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> Der Arbeitswiderstand (meist 2,2 kΩ) speist den JFET der Elektretkapsel und macht aus dem Stromsignal eine Spannung. Größer = mehr Signal, aber weniger Spannungsreserve.</li>
          <li><b>Mit <a href="#elko">Elektrolytkondensator</a> bzw. <a href="#kondensator">Kondensator</a>:</b> trennt als Koppelkondensator (1 … 10 µF) die Gleichspannung ab; zusammen mit dem Verstärkereingang bildet er einen Hochpass.</li>
          <li><b>Mit <a href="#opv">Operationsverstärker</a> oder <a href="#transistor">Transistor</a>:</b> Wenige Millivolt reichen für nichts – ein Vorverstärker hebt sie um 20 … 60 dB an.</li>
          <li><b>Mit <a href="#audioverstaerker">Audioverstärker</a> und <a href="#lautsprecher">Lautsprecher</a>:</b> ergibt eine Sprechanlage. Zeigt das Mikrofon in den Lautsprecher, schaukelt sich das Signal zum Pfeifen auf (Rückkopplung).</li>
          <li><b>Mit <a href="#adwandler">A/D-Wandler</a>:</b> Zum Digitalisieren wird das Signal verstärkt und auf die halbe Referenzspannung angehoben, weil der Wandler keine negativen Spannungen verarbeitet.</li>
          <li><b>Mit <a href="#jfet">JFET</a>:</b> steckt schon in der Elektretkapsel – er ist der Grund, warum die Kapsel eine Speisung und die richtige Polung braucht.</li>
          <li><b>Mit Störquellen:</b> Netzbrummen (50 Hz) koppelt leicht in lange Leitungen ein; Bühnenmikrofone arbeiten deshalb symmetrisch über XLR-Kabel.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Vom Schall zur Spannung',
      beschreibung: 'Eine Schallwelle läuft (in Zeitlupe) auf die Membran zu und schiebt sie hin und her. Wähle die Bauart: Beim dynamischen Mikrofon bewegt die Membran eine Spule im Magnetfeld, beim Elektretmikrofon ändert sie den Abstand zur Gegenelektrode, und der eingebaute JFET braucht eine Speisung über einen Widerstand. Stelle Tonhöhe und Lautstärke ein und lies die Ausgangsspannung in Millivolt ab.',
      viewBox: '0 0 800 560',
      regler: [
        { id: 'art', label: 'Bauart', typ: 'auswahl', wert: 'dyn',
          optionen: [['dyn', 'dynamisch (Tauchspule)'], ['el', 'Elektret-Kondensator']] },
        { id: 'lf', label: 'Frequenz des Tons', min: 1.699, max: 4.204, schritt: 0.01, wert: 3, format: (v) => BT.fmt(Math.pow(10, v), 'Hz') },
        { id: 'L', label: 'Lautstärke (Schalldruckpegel)', min: 40, max: 120, schritt: 1, wert: 94, format: (v) => v + ' dB SPL' },
      ],
      setup(c) {
        const s = c.svg; c.phase = 0; c.artGezeichnet = null; c.d = 0;
        // ---- Schallwelle ----
        c.welle = BT.el(s, 'g');
        c.boegen = [];
        for (let i = 0; i < 16; i++) {
          c.boegen.push(BT.el(c.welle, 'path', { fill: 'none', style: i % 2 ? 'stroke:var(--kurve1);stroke-width:1.5;stroke-dasharray:4 5' : 'stroke:var(--kurve1);stroke-width:3.5;stroke-linecap:round' }));
        }
        BT.hilfe(BT.treffer(s, 30, 60, 255, 200), BT.T('Schallwelle', 'Sound wave'),
          () => BT.T(`Dicke Bögen: Verdichtungen (Überdruck), gestrichelt: Verdünnungen (Unterdruck). ${BT.fmt(c.f, 'Hz')}, Wellenlänge in Luft ${BT.fmt(343 / c.f, 'm')}. Schalldruck ${BT.fmt(c.peff, 'Pa')} (Effektivwert) – winzig gegen den Luftdruck von 100 000 Pa.`,
            `Thick arcs: compressions (overpressure), dashed: rarefactions (underpressure). ${BT.fmt(c.f, 'Hz')}, wavelength in air ${BT.fmt(343 / c.f, 'm')}. Sound pressure ${BT.fmt(c.peff, 'Pa')} (RMS) – tiny compared with the air pressure of 100 000 Pa.`));
        BT.text(s, 150, 44, BT.T('Schallwelle →', 'sound wave →'), 'beschr');
        // ---- wechselnde Teile: Kapsel und Schaltung ----
        c.bild = BT.el(s, 'g');
        c.status = BT.text(s, 400, 312, '', 'beschr');
        // ---- Diagramme ----
        const zg = (y, titel, klasse, name) => {
          const g = new BT.Zeitgraph(s, { x: 70, y, b: 420, h: 68, spanne: 4, ymin: -1, ymax: 1, ymaxText: '', yminText: '',
            titel, kurven: [{ klasse, name }] });
          g.oben = BT.text(g.g, 66, y + 10, '', 'achse', 'end');
          g.unten = BT.text(g.g, 66, y + 68, '', 'achse', 'end');
          return g;
        };
        c.gp = zg(348, BT.T('Schalldruck p', 'Sound pressure p'), 'kurve1', BT.T('Schall', 'sound'));
        c.gu = zg(452, BT.T('Ausgangsspannung u (am Verstärkereingang)', 'Output voltage u (at the amplifier input)'), 'kurve2', BT.T('Mikrofon', 'microphone'));
        c.kl = new BT.Kennlinie(s, { x: 590, y: 372, b: 180, h: 148, xmin: 1.3, xmax: 4.3, ymin: -20, ymax: 10,
          titel: BT.T('Frequenzgang', 'Frequency response'), xname: BT.T('f in Hz (log.)', 'f in Hz (log.)'), yname: BT.T('Pegel in dB', 'level in dB'),
          fn: () => 0,
          hilfe: BT.T('Wie stark das Mikrofon bei jeder Tonhöhe reagiert, bezogen auf 1 kHz (0 dB). Der Punkt zeigt die eingestellte Frequenz.',
            'How strongly the microphone responds at each pitch, relative to 1 kHz (0 dB). The dot marks the selected frequency.') });
        for (const [lg, t] of [[2, '100'], [3, '1 k'], [4, '10 k']]) {
          BT.el(c.kl.g, 'line', { x1: c.kl.xp(lg), x2: c.kl.xp(lg), y1: 372, y2: 520, class: 'gitter' });
          BT.text(c.kl.g, c.kl.xp(lg), 516, t, 'achse');
        }
        BT.text(c.kl.g, 586, c.kl.yp(0) + 4, '0', 'achse', 'end');
      },
      aenderung(c) {
        const a = ARTEN[c.p.art];
        c.f = Math.pow(10, c.p.lf);
        c.peff = P0 * Math.pow(10, c.p.L / 20);
        c.gdb = a.gang(c.f);
        const belastung = c.p.art === 'dyn' ? R_EIN / (R_EIN + a.Z) : (RL / (RL + RS));   // Spannungsteiler bzw. RS ∥ RL statt RS
        c.u0 = a.S * c.peff * Math.pow(10, c.gdb / 20);          // Effektivwert ohne Last bzw. an 2,2 kΩ
        c.ueff = c.u0 * belastung;
        c.uspitze = c.ueff * Math.SQRT2;
        c.pspitze = c.peff * Math.SQRT2;
        c.zuLaut = c.p.art === 'el' && c.p.L > MAX_EL;
        // Zeitlupe: aus Hertz und Kilohertz werden Bruchteile von Hertz
        c.fd = 0.35 + 0.55 * (c.p.lf - 1.7);
        c.lam = 50 + 150 * (4.2 - c.p.lf) / 2.5;
        // Achsen der Zeitdiagramme anpassen
        const sp = skala(c.pspitze * 1.1), su = skala(c.uspitze * 1.1);
        if (sp !== c.sp || su !== c.su) { c.gp.leeren(); c.gu.leeren(); }
        c.sp = sp; c.su = su;
        BT.setText(c.gp.oben, '+' + BT.fmt(sp, 'Pa')); BT.setText(c.gp.unten, '−' + BT.fmt(sp, 'Pa'));
        BT.setText(c.gu.oben, '+' + BT.fmt(su, 'V')); BT.setText(c.gu.unten, '−' + BT.fmt(su, 'V'));
        c.kl.setFn((x) => a.gang(Math.pow(10, x)));
        c.kl.setPunkt(c.p.lf, c.gdb);
        // sichtbarer Membranhub (stark übertrieben, logarithmisch)
        c.hub = 2 + 11 * (c.p.L - 40) / 80;
        if (c.artGezeichnet !== c.p.art) zeichne(c);
      },
      update(c, dt) {
        c.phase = (c.phase + c.fd * dt) % 1;
        const sn = Math.sin(2 * Math.PI * c.phase);
        // Wellenbögen: Verdichtungen dort, wo die Phase der Welle ¼ ist
        const xm = 296, cx = -200, cy = 160;
        const st = (0.25 + 0.75 * BT.clamp((c.p.L - 40) / 80, 0, 1)).toFixed(2);
        c.boegen.forEach((b, i) => {
          const k = Math.floor(i / 2), versatz = i % 2 ? 0.5 : 0;
          let q = (c.phase - 0.25 - versatz) % 1; if (q < 0) q += 1;
          const x = xm - c.lam * (q + k);
          if (x < 34) { b.setAttribute('d', ''); return; }
          const R = x - cx, th = Math.asin(100 / R);
          const x0 = cx + R * Math.cos(th);
          b.setAttribute('d', `M ${x0.toFixed(1)} ${(cy - 100).toFixed(1)} A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${x0.toFixed(1)} ${(cy + 100).toFixed(1)}`);
          b.style.opacity = st;
        });
        c.d = c.hub * sn;                         // Überdruck schiebt die Membran nach innen (rechts)
        const z = c.zeichnung;
        if (z) z.bewege(c.d, sn);
        const u = c.zuLaut ? Math.tanh(1.6 * sn) / Math.tanh(1.6) : sn;   // übersteuerte Kapsel: abgeflachte Spitzen
        c.gp.add(c.t, [c.pspitze * sn / c.sp]);
        c.gu.add(c.t, [c.uspitze * u / c.su]);
        BT.setText(c.status, c.zuLaut ? BT.T('Zu laut für die Elektretkapsel: Die Spitzen werden flach – es klirrt', 'Too loud for the electret capsule: the peaks flatten – it distorts')
          : c.p.art === 'dyn' ? BT.T('Spule bewegt sich im Magnetfeld → induzierte Spannung', 'Coil moves in the magnetic field → induced voltage')
            : BT.T('Abstand ändert sich → Spannung am JFET-Gate → Strom durch 2,2 kΩ', 'Gap changes → voltage at the JFET gate → current through 2.2 kΩ'));
        const a = ARTEN[c.p.art];
        c.anzeige(BT.T('Schalldruckpegel', 'Sound pressure level'), c.p.L + ' dB SPL');
        c.anzeige(BT.T('Schalldruck (Effektivwert)', 'Sound pressure (RMS)'), BT.fmt(c.peff, 'Pa'));
        c.anzeige(BT.T('Empfindlichkeit', 'Sensitivity'), BT.fmt(a.S, 'V/Pa') + ' = −' + zahl(-20 * log10(a.S)) + ' dBV');
        c.anzeige(BT.T('Frequenzgang bei dieser Frequenz', 'Frequency response at this frequency'), db(c.gdb), c.gdb < -6);
        c.anzeige(BT.T('Ausgangsspannung (Effektivwert)', 'Output voltage (RMS)'), BT.fmt(c.ueff, 'V'));
        c.anzeige(BT.T('Spitzenwert û', 'Peak value û'), BT.fmt(c.uspitze, 'V'));
        c.anzeige(BT.T('Quellimpedanz', 'Source impedance'), BT.fmt(a.Z, 'Ω'));
        if (c.p.art === 'el') {
          c.anzeige(BT.T('Gleichspannung am Drain', 'DC voltage at the drain'), BT.fmt(UB - ID * RS, 'V'));
          c.anzeige(BT.T('Speisestrom des JFET', 'JFET supply current'), BT.fmt(ID, 'A'));
        } else {
          c.anzeige(BT.T('Gleichspannung am Drain', 'DC voltage at the drain'), BT.T('– (keine Speisung nötig)', '– (no supply needed)'));
          c.anzeige(BT.T('Speisestrom des JFET', 'JFET supply current'), BT.T('– (kein JFET)', '– (no JFET)'));
        }
        c.anzeige(BT.T('Zustand', 'State'), c.zuLaut ? BT.T('übersteuert', 'overloaded') : BT.T('unverzerrt', 'undistorted'), c.zuLaut);
      },
    }],
  });

  /** Kapsel und Schaltung für die gewählte Bauart neu zeichnen. */
  function zeichne(c) {
    const g = c.bild;
    while (g.firstChild) g.firstChild.remove();
    c.artGezeichnet = c.p.art;
    if (c.p.art === 'dyn') zeichneDynamisch(c, g); else zeichneElektret(c, g);
  }

  function zeichneDynamisch(c, s) {
    // ---- Kapsel im Schnitt ----
    BT.el(s, 'rect', { x: 300, y: 62, width: 170, height: 196, rx: 14, class: 'flaeche' });
    BT.el(s, 'line', { x1: 298, y1: 70, x2: 298, y2: 250, style: 'stroke:var(--gedimmt);stroke-width:3;stroke-dasharray:3 4' });
    const membran = BT.el(s, 'path', { fill: 'none', style: 'stroke:var(--kurve2);stroke-width:3.5;stroke-linecap:round' });
    // Topfmagnet: Polkern (Magnet) in der Mitte, Eisentopf außen
    BT.el(s, 'rect', { x: 334, y: 96, width: 110, height: 24, class: 'metall' });
    BT.el(s, 'rect', { x: 334, y: 200, width: 110, height: 24, class: 'metall' });
    BT.el(s, 'rect', { x: 444, y: 96, width: 16, height: 128, class: 'metall' });
    BT.el(s, 'rect', { x: 342, y: 142, width: 102, height: 36, style: 'fill:#ef4444' });
    BT.text(s, 356, 166, 'N', 'beschr');
    BT.text(s, 348, 114, 'S', 'beschr'); BT.text(s, 348, 218, 'S', 'beschr');
    BT.hilfe(BT.treffer(s, 334, 96, 126, 128), BT.T('Topfmagnet', 'Pot magnet'),
      BT.T('Der Dauermagnet in der Mitte (N) und der Eisentopf (S) bilden einen schmalen Ringspalt, in dem das Magnetfeld quer zur Spule verläuft – etwa 1 Tesla.',
        'The permanent magnet in the centre (N) and the iron pot (S) form a narrow ring gap in which the magnetic field runs across the coil – about 1 tesla.'));
    // Schwingspule mit Spulenträger, an der Membran befestigt
    const spule = BT.el(s, 'g');
    BT.el(spule, 'rect', { x: 318, y: 128, width: 20, height: 3, style: 'fill:var(--gedimmt)' });
    BT.el(spule, 'rect', { x: 318, y: 189, width: 20, height: 3, style: 'fill:var(--gedimmt)' });
    BT.el(spule, 'rect', { x: 338, y: 124, width: 26, height: 12, rx: 2, style: 'fill:#b45309' });
    BT.el(spule, 'rect', { x: 338, y: 184, width: 26, height: 12, rx: 2, style: 'fill:#b45309' });
    BT.hilfe(BT.treffer(spule, 334, 120, 34, 80), BT.T('Schwingspule', 'Voice coil'),
      () => BT.T(`Hängt an der Membran und bewegt sich mit ihr im Magnetspalt. Dabei wird die Spannung u = B · l · v induziert – gerade ${BT.fmt(c.ueff, 'V')} (Effektivwert).`,
        `Attached to the diaphragm, it moves with it in the magnetic gap. This induces the voltage u = B · l · v – currently ${BT.fmt(c.ueff, 'V')} (RMS).`));
    BT.hilfe(BT.treffer(s, 302, 70, 14, 180), BT.T('Membran', 'Diaphragm'),
      () => BT.T(`Eine hauchdünne Kunststofffolie. Der Schalldruck von ${BT.fmt(c.peff, 'Pa')} schiebt sie hin und her; die Bewegung ist hier stark übertrieben – in Wirklichkeit sind es Mikrometer.`,
        `A wafer-thin plastic film. The sound pressure of ${BT.fmt(c.peff, 'Pa')} pushes it to and fro; the movement is greatly exaggerated here – in reality it is micrometres.`));
    BT.text(s, 385, 82, BT.T('dynamische Kapsel', 'dynamic capsule'), 'klein-beschr');
    BT.text(s, 310, 278, BT.T('Membran', 'diaphragm'), 'klein-beschr');
    BT.text(s, 395, 278, BT.T('Spule', 'coil'), 'klein-beschr');
    BT.text(s, 395, 294, BT.T('im Magnetspalt', 'in the magnetic gap'), 'klein-beschr');
    // ---- Schaltung: Mikrofon am Vorverstärkereingang ----
    const m = mikrofonSym(s, 580, 170, 24, { titel: BT.T('Mikrofon (Schaltzeichen)', 'Microphone (circuit symbol)'),
      hilfeText: () => BT.T(`Kreis mit Strich auf der Membranseite. Das dynamische Mikrofon wirkt wie eine kleine Wechselspannungsquelle mit ${BT.fmt(ARTEN.dyn.Z, 'Ω')} Innenwiderstand: ${BT.fmt(c.u0, 'V')} ohne Last.`,
        `Circle with a bar on the diaphragm side. The dynamic microphone acts like a small AC voltage source with ${BT.fmt(ARTEN.dyn.Z, 'Ω')} internal resistance: ${BT.fmt(c.u0, 'V')} without load.`) });
    BT.text(s, 612, 226, BT.T('Mikrofon', 'microphone'), 'klein-beschr', 'start');
    BT.draht(s, [m.oben, [580, 80], [720, 80], [720, 120]]);
    BT.zweipol(s, 'R', 720, 120, 720, 220, { halb: 24, hilfe: [BT.T('Eingang des Vorverstärkers', 'Preamplifier input'), ''],
      hilfeText: () => BT.T(`R_ein = 2 kΩ. Zusammen mit den 300 Ω des Mikrofons ein Spannungsteiler: ${BT.fmt(c.ueff, 'V')} kommen an.`,
        `R_in = 2 kΩ. Together with the 300 Ω of the microphone it forms a voltage divider: ${BT.fmt(c.ueff, 'V')} arrive.`) });
    BT.text(s, 740, 166, 'R_ein', 'beschr', 'start');
    BT.text(s, 740, 186, '2 kΩ', 'klein-beschr', 'start');
    BT.draht(s, [[720, 220], [720, 260], [580, 260], m.unten]);
    BT.text(s, 650, 176, BT.T('Signal u', 'signal u'), 'beschr');
    BT.text(s, 650, 112, BT.T('keine Speisung nötig', 'no supply needed'), 'klein-beschr');
    c.zeichnung = {
      bewege(d) {
        membran.setAttribute('d', `M 314 72 Q ${(314 + 2 * d).toFixed(1)} 160 314 248`);
        spule.setAttribute('transform', `translate(${(0.87 * d).toFixed(1)},0)`);
      },
    };
    c.zeichnung.bewege(0);
  }

  function zeichneElektret(c, s) {
    // ---- Kapsel im Schnitt: Metallbecher, vorn Schalleinlass ----
    BT.el(s, 'rect', { x: 300, y: 70, width: 150, height: 10, class: 'metall' });
    BT.el(s, 'rect', { x: 300, y: 240, width: 150, height: 10, class: 'metall' });
    BT.el(s, 'rect', { x: 440, y: 70, width: 10, height: 180, class: 'metall' });
    for (let y = 80; y < 240; y += 20) BT.el(s, 'rect', { x: 300, y, width: 6, height: 12, class: 'metall' });
    // Abstandsring
    BT.el(s, 'rect', { x: 321, y: 82, width: 29, height: 6, class: 'oxid' });
    BT.el(s, 'rect', { x: 321, y: 232, width: 29, height: 6, class: 'oxid' });
    // gelochte Gegenelektrode
    for (let y = 88; y < 232; y += 18) BT.el(s, 'rect', { x: 350, y, width: 8, height: 12, style: 'fill:var(--kurve3)' });
    const membran = BT.el(s, 'path', { fill: 'none', style: 'stroke:var(--kurve2);stroke-width:3.5;stroke-linecap:round' });
    // Ladungen: fest auf dem Elektret (−), influenziert auf der Gegenelektrode (+)
    const ladungen = [];
    for (let y = 104; y <= 216; y += 28) {
      ladungen.push([y, BT.text(s, 329, y + 4, '−', 'klein-beschr')]);
      BT.text(s, 344, y + 4, '+', 'klein-beschr');
    }
    // JFET mit Zuleitung vom Gate
    BT.el(s, 'path', { d: 'M 358 160 L 384 160', style: 'stroke:var(--draht);stroke-width:2;fill:none' });
    BT.el(s, 'rect', { x: 384, y: 146, width: 46, height: 28, rx: 3, style: 'fill:#1f2937;stroke:#94a3b8;stroke-width:1' });
    BT.text(s, 407, 165, 'JFET', 'klein-beschr').style.fill = '#f8fafc';
    BT.hilfe(BT.treffer(s, 380, 140, 54, 40), BT.T('Eingebauter JFET', 'Built-in JFET'),
      () => BT.T(`Sein Gate hängt an der Gegenelektrode. Die winzige Spannungsänderung steuert seinen Drainstrom (Ruhestrom ${BT.fmt(ID, 'A')}) – so wird aus der extrem hochohmigen Kapsel eine kräftige Quelle.`,
        `Its gate is connected to the back plate. The tiny change in voltage controls its drain current (quiescent current ${BT.fmt(ID, 'A')}) – this turns the extremely high-impedance capsule into a strong source.`));
    BT.hilfe(BT.treffer(s, 312, 84, 50, 152), BT.T('Membran und Gegenelektrode', 'Diaphragm and back plate'),
      () => BT.T(`Ein Kondensator von wenigen Pikofarad. Die Ladung des Elektrets ist fest; drückt der Schall die Membran näher heran, sinkt die Spannung (U = Q · d / (ε · A)). Abstand gerade ${c.d >= 0 ? 'kleiner' : 'größer'} als in Ruhe.`,
        `A capacitor of a few picofarads. The charge of the electret is fixed; when the sound pushes the diaphragm closer, the voltage drops (U = Q · d / (ε · A)). Gap currently ${c.d >= 0 ? 'smaller' : 'larger'} than at rest.`));
    BT.text(s, 375, 62, BT.T('Elektretkapsel', 'electret capsule'), 'klein-beschr');
    BT.text(s, 306, 270, BT.T('Elektret-Membran', 'electret diaphragm'), 'klein-beschr', 'start');
    BT.text(s, 340, 288, BT.T('Gegenelektrode', 'back plate'), 'klein-beschr', 'start');
    // ---- Schaltung: Speisung über R, Koppelkondensator, Verstärkereingang ----
    BT.zweipol(s, 'bat', 524, 110, 524, 190, { hilfeText: BT.T('Speisespannung 5 V für den JFET in der Kapsel. Ohne sie bleibt das Mikrofon stumm.',
      'Supply voltage 5 V for the JFET in the capsule. Without it the microphone stays silent.') });
    BT.text(s, 498, 155, '5 V', 'beschr', 'end');
    BT.draht(s, [[524, 110], [524, 50], [640, 50]]);
    BT.zweipol(s, 'R', 640, 50, 640, 130, { halb: 20, hilfe: [BT.T('Arbeitswiderstand 2,2 kΩ', 'Load resistor 2.2 kΩ'), ''],
      hilfeText: () => BT.T(`Speist den JFET mit ${BT.fmt(ID, 'A')}. An ihm fallen ${BT.fmt(ID * RS, 'V')} ab, also liegen ${BT.fmt(UB - ID * RS, 'V')} am Drain. Ändert der Schall den Strom, schwankt diese Spannung im Takt.`,
        `Feeds the JFET with ${BT.fmt(ID, 'A')}. It drops ${BT.fmt(ID * RS, 'V')}, so ${BT.fmt(UB - ID * RS, 'V')} are at the drain. When the sound changes the current, this voltage swings in step.`) });
    BT.text(s, 656, 96, '2,2 kΩ', 'klein-beschr', 'start');
    BT.draht(s, [[640, 130], [640, 150]]);
    BT.knoten(s, 640, 150);
    const m = mikrofonSym(s, 640, 196, 24, { titel: BT.T('Elektretmikrofon (Schaltzeichen)', 'Electret microphone (circuit symbol)'),
      hilfeText: BT.T('Zwei Anschlüsse: Plus (Drain, oben) und Masse (Source, mit dem Gehäuse verbunden). Falsch herum angeschlossen, arbeitet der JFET nicht.',
        'Two terminals: plus (drain, top) and ground (source, connected to the case). Connected the wrong way round, the JFET does not work.') });
    BT.draht(s, [[640, 150], m.oben]);
    BT.text(s, 652, 168, '+', 'beschr', 'start');
    BT.zweipol(s, 'Cel', 640, 150, 724, 150, { halb: 14, hilfe: [BT.T('Koppelkondensator 10 µF', 'Coupling capacitor 10 µF'), ''],
      hilfeText: () => BT.T(`Hält die ${BT.fmt(UB - ID * RS, 'V')} Gleichspannung vom Verstärker fern und lässt nur das Tonsignal durch. Plus zeigt zum Mikrofon.`,
        `Keeps the ${BT.fmt(UB - ID * RS, 'V')} DC voltage away from the amplifier and passes only the audio signal. Plus faces the microphone.`) });
    BT.text(s, 684, 180, '10 µF', 'klein-beschr');
    BT.draht(s, [[724, 150], [760, 150], [760, 170]]);
    BT.zweipol(s, 'R', 760, 170, 760, 240, { halb: 18, hilfe: [BT.T('Verstärkereingang 10 kΩ', 'Amplifier input 10 kΩ'), ''],
      hilfeText: () => BT.T(`Hier kommt das reine Wechselspannungssignal an: ${BT.fmt(c.ueff, 'V')} (Effektivwert).`, `This is where the pure AC signal arrives: ${BT.fmt(c.ueff, 'V')} (RMS).`) });
    BT.text(s, 746, 202, BT.T('Eingang', 'input'), 'klein-beschr', 'end');
    BT.text(s, 746, 218, '10 kΩ', 'klein-beschr', 'end');
    BT.draht(s, [m.unten, [640, 262]]);
    BT.draht(s, [[524, 190], [524, 262], [760, 262], [760, 240]]);
    BT.knoten(s, 640, 262); BT.knoten(s, 700, 262);
    BT.masseSym(s, 700, 262);
    c.zeichnung = {
      bewege(d) {
        membran.setAttribute('d', `M 321 86 Q ${(321 + 2 * d).toFixed(1)} 160 321 234`);
        for (const [y, t] of ladungen) {
          const tt = (y - 86) / 148;
          t.setAttribute('transform', `translate(${(4 * d * tt * (1 - tt)).toFixed(1)},0)`);
        }
      },
    };
    c.zeichnung.bewege(0);
  }
})();
