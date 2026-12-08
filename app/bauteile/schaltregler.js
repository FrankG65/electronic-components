/* Bauteil: Schaltregler (Abwärtswandler, Step-down, Buck) */
(() => {
  // Werte der Animation: angelehnt an LM2596 (150 kHz) mit typischer Außenbeschaltung
  const F = 150e3, T = 1 / F;               // Schaltfrequenz und Periodendauer
  const L = 33e-6, C = 220e-6, ESR = 0.05;  // Speicherdrossel, Ausgangskondensator und dessen Serienwiderstand
  const UD = 0.45;                          // Flussspannung der Schottky-Freilaufdiode
  const RDS_H = 0.1, RDS_L = 0.03;          // Einschaltwiderstand oberer Schalter / Synchron-MOSFET
  const DCR = 0.04;                         // Drahtwiderstand der Drossel
  const IQ = 0.005, TSW = 40e-9;            // Eigenverbrauch des Reglers, Summe der Schaltflanken
  const DMAX = 0.95;                        // größtes Tastverhältnis
  const TANIM = 1.2;                        // eine Schaltperiode (6,7 µs) dauert in der Animation 1,2 s
  const TUS = T * 1e6;                      // Periodendauer in µs (für die Diagramme)
  const FARBE_EIN = '#f59e0b', FARBE_FREI = '#8b5cf6';        // Strompfade
  const TEXT_EIN = '#d97706', TEXT_FREI = '#8b5cf6';           // dieselben Farben, als Schrift in Hell und Dunkel lesbar

  /** Betriebspunkt berechnen: Tastverhältnis, Ausgangsspannung, Drosselstrom, Verluste. */
  function rechne(p) {
    const Ui = p.uein, Io = p.I, sync = p.freilauf === 'sync';
    const Ub = sync ? Io * RDS_L : UD;     // Spannungsabfall im Freilaufzweig
    const r = { Ui, Io, sync, Ub, dcm: false, anschlag: false };
    let D, Uo, dI;
    if (p.modus === 'regel') {
      Uo = p.usoll;
      D = (Uo + Ub) / (Ui + Ub);
      if (D > DMAX) { D = DMAX; Uo = D * (Ui + Ub) - Ub; r.anschlag = true; }
      dI = (Ui - Uo) * D * T / L;
      if (!sync && Io < dI / 2) {
        // lückender Betrieb: Der Drosselstrom fällt in jeder Periode auf null
        r.dcm = true;
        D = Math.sqrt(2 * L * (Uo + Ub) * Io / ((Ui - Uo) * T * (Ui + Ub)));
      }
    } else {
      D = p.D / 100;
      Uo = Math.max(0, D * (Ui + Ub) - Ub);
      dI = (Ui - Uo) * D * T / L;
      if (!sync && Io < dI / 2) {
        r.dcm = true;
        // Ausgangsspannung im lückenden Betrieb: Io(Uo) fällt mit Uo – Lösung durch Halbieren
        const io = (U) => (Ui - U) * D * D * T * (Ui + Ub) / (2 * L * (U + Ub));
        let a = Uo, b = Ui;
        for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (io(m) > Io) a = m; else b = m; }
        Uo = (a + b) / 2;
      }
    }
    r.D = D; r.Uo = Uo;
    if (r.dcm) {
      r.Ipk = (Ui - Uo) * D * T / L;
      r.D2 = r.Ipk * L / ((Uo + Ub) * T);
      r.Imin = 0; r.Imax = r.Ipk; r.dI = r.Ipk;
      r.irms2 = r.Ipk * r.Ipk * (D + r.D2) / 3;
      r.isw2 = r.Ipk * r.Ipk * D / 3;
      r.ifrei = r.Ipk * r.D2 / 2;
      r.ifrei2 = r.Ipk * r.Ipk * r.D2 / 3;
    } else {
      r.dI = (Ui - Uo) * D * T / L;
      r.Imin = Io - r.dI / 2; r.Imax = Io + r.dI / 2;
      r.irms2 = Io * Io + r.dI * r.dI / 12;
      r.isw2 = D * r.irms2;
      r.ifrei = Io * (1 - D);
      r.ifrei2 = (1 - D) * r.irms2;
    }
    // Verluste
    r.pSchalter = RDS_H * r.isw2 + 0.5 * Ui * Io * TSW * F;
    r.pFrei = sync ? RDS_L * r.ifrei2 : UD * r.ifrei;
    r.pDrossel = DCR * r.irms2;
    r.pEigen = IQ * Ui;
    r.pVerlust = r.pSchalter + r.pFrei + r.pDrossel + r.pEigen;
    r.pAus = Uo * Io;
    r.eta = r.pAus / (r.pAus + r.pVerlust);
    r.iEin = (r.pAus + r.pVerlust) / Ui;
    // Linearregler zum Vergleich: verheizt die ganze Differenzspannung
    r.pLin = (Ui - Uo) * Io + IQ * Ui;
    r.etaLin = r.pAus / (Ui * (Io + IQ));
    r.welligkeit = r.dI / (8 * F * C) + ESR * r.dI;
    return r;
  }

  /** Augenblickswerte an der Stelle ph (0 … 1) der Schaltperiode. */
  function welle(r, ph) {
    if (ph < r.D) return { u: r.Ui, i: r.dcm ? r.Ipk * ph / r.D : r.Imin + r.dI * ph / r.D, phase: 'ein' };
    if (r.dcm) {
      if (ph < r.D + r.D2) return { u: -r.Ub, i: r.Ipk * (1 - (ph - r.D) / r.D2), phase: 'frei' };
      return { u: r.Uo, i: 0, phase: 'pause' };
    }
    const i = r.Imax - r.dI * (ph - r.D) / (1 - r.D);
    return { u: r.sync ? -i * RDS_L : -r.Ub, i, phase: 'frei' };
  }

  const pfad = (pts) => 'M' + pts.map(p => p.join(',')).join(' L');
  const hoch = (v, schritt) => Math.ceil(v / schritt - 1e-9) * schritt;

  BT.register({
    id: 'schaltregler', name: 'Schaltregler (Step-down)',
    kurz: 'Zerhackt die Eingangsspannung und glättet sie mit Drossel und Kondensator – fast ohne Wärmeverlust.',
    suchwoerter: ['schaltregler', 'step-down', 'stepdown', 'buck', 'abwärtswandler', 'tiefsetzsteller', 'dc-dc', 'gleichspannungswandler', 'pwm', 'tastverhältnis', 'lm2596', 'mp1584', 'tps5430', 'schaltnetzteil', 'wirkungsgrad', 'freilaufdiode', 'synchrongleichrichter'],
    symbol(svg) {
      // Gleichstromumrichter nach DIN EN 60617-6: Kasten mit Diagonale, oben links und unten rechts Gleichstromzeichen
      BT.el(svg, 'rect', { x: 44, y: 14, width: 72, height: 72, class: 'symbol' });
      BT.el(svg, 'line', { x1: 44, y1: 86, x2: 116, y2: 14, class: 'draht duenn' });
      for (const [x, y] of [[52, 32], [86, 66]]) {
        BT.el(svg, 'line', { x1: x, y1: y, x2: x + 22, y2: y, class: 'draht duenn' });
        for (let i = 0; i < 3; i++) BT.el(svg, 'line', { x1: x + i * 8, y1: y + 5, x2: x + i * 8 + 5, y2: y + 5, class: 'draht duenn' });
      }
      BT.draht(svg, [[14, 50], [44, 50]]);
      BT.draht(svg, [[116, 50], [146, 50]]);
    },
    abschnitte: {
      aufbau: `
        <p>Ein Abwärts-Schaltregler (englisch <i>buck converter</i> oder <i>step-down converter</i>, deutsch auch <b>Tiefsetzsteller</b>) macht aus einer höheren Gleichspannung eine niedrigere – wie ein <a href="#spannungsregler">Linearregler</a>, aber ohne die überschüssige Spannung zu verheizen. Er besteht aus nur fünf wesentlichen Teilen:</p>
        <ul>
          <li>einem schnellen <b>Schalter</b> zwischen Eingang und Schaltknoten – meist ein <a href="#mosfet">MOSFET</a>, bei älteren Typen wie dem LM2596 ein Bipolartransistor,</li>
          <li>einer <b>Freilaufdiode</b> (eine <a href="#schottky">Schottky-Diode</a>) vom Schaltknoten nach Masse – oder statt ihrer einem zweiten MOSFET, dem <b>Synchron-MOSFET</b>,</li>
          <li>einer <b>Speicherdrossel</b> (eine <a href="#drossel">Drossel</a> mit Ferritkern, typisch 10 bis 100 µH),</li>
          <li>einem <b>Ausgangskondensator</b>, der die Restwelligkeit glättet (oft ein <a href="#elko">Elko</a> mit kleinem Serienwiderstand oder mehrere Keramikkondensatoren),</li>
          <li>der <b>Regelung</b>: Ein Spannungsteiler führt die Ausgangsspannung an einen Fehlerverstärker zurück, der sie mit einer Referenz (etwa 0,8 V oder 1,23 V) vergleicht und daraus das Tastverhältnis eines <b>PWM-Signals</b> (Pulsweitenmodulation) bildet.</li>
        </ul>
        <p>Schalter, Regelung, Referenz und Schutzschaltungen stecken bei den gängigen Typen in einem einzigen IC. Außen bleiben Drossel, Kondensatoren, Diode und der Spannungsteiler. Fertige Module mit LM2596 oder MP1584 kosten nur wenige Euro und sind bei Bastlern beliebt, weil sie per Trimmer auf jede Ausgangsspannung einstellbar sind.</p>
        <p>Der Punkt zwischen Schalter, Diode und Drossel heißt <b>Schaltknoten</b> (englisch <i>switch node</i>, SW). Dort springt die Spannung im Takt der Schaltfrequenz zwischen der vollen Eingangsspannung und nahezu null hin und her – das ist das „Zerhacken“, das dem Schaltregler seinen Namen gibt.</p>`,
      funktion: `
        <p>Ein Schaltregler arbeitet in einem schnellen Zweitakt, typisch 100 000 bis 2 000 000 Mal pro Sekunde:</p>
        <ol>
          <li><b>Schalter ein</b> (Dauer D·T): Die Eingangsspannung liegt am Schaltknoten. An der Drossel liegt die Differenz U<sub>ein</sub> − U<sub>aus</sub>; ihr Strom steigt deshalb gleichmäßig an, und sie speichert Energie in ihrem Magnetfeld. Der Strom fließt aus der Quelle durch Schalter, Drossel und Verbraucher.</li>
          <li><b>Schalter aus</b> (Dauer (1 − D)·T): Die Drossel will ihren Strom nicht hergeben (Selbstinduktion). Sie zieht den Schaltknoten unter null, bis die Freilaufdiode leitet, und treibt den Strom im Kreis weiter: Drossel → Verbraucher → Masse → Diode → Drossel. Der Strom sinkt dabei wieder ab, die gespeicherte Energie geht an den Verbraucher.</li>
        </ol>
        <p>Der Drosselstrom bildet so ein <b>Dreieck</b> um den Laststrom herum, die Spannung am Schaltknoten ein <b>Rechteck</b>. Der Ausgangskondensator nimmt die Spitzen des Dreiecks auf und gibt sie in den Tälern wieder ab – am Ausgang bleibt eine nahezu glatte Gleichspannung mit wenigen Millivolt Restwelligkeit.</p>
        <p class="merke">Die Ausgangsspannung ist der <b>Mittelwert des Rechtecks</b> am Schaltknoten: U<sub>aus</sub> ≈ D · U<sub>ein</sub>. Weil ein idealer Schalter entweder ganz offen ist (kein Strom) oder ganz geschlossen (keine Spannung), entsteht an ihm kaum Wärme. Deshalb erreichen Schaltregler 85 bis 95 % Wirkungsgrad, wo ein Linearregler nur U<sub>aus</sub>/U<sub>ein</sub> schafft.</p>
        <p>Die <b>Regelung</b> stellt das Tastverhältnis D ständig nach: Steigt die Eingangsspannung, werden die Einschaltpulse kürzer; zieht der Verbraucher mehr Strom, gleicht die Regelung die zusätzlichen Spannungsabfälle aus. Ohne Regelung (festes D) würde die Ausgangsspannung der Eingangsspannung proportional folgen.</p>
        <p>Bei sehr kleinem Laststrom fällt der Drosselstrom innerhalb jeder Periode bis auf null: Der Regler arbeitet dann im <b>lückenden Betrieb</b> (englisch <i>discontinuous conduction mode</i>, DCM). Die einfache Formel U<sub>aus</sub> = D · U<sub>ein</sub> gilt dort nicht mehr; die Regelung braucht dann deutlich kürzere Pulse. Ein <b>Synchronregler</b> ersetzt die Freilaufdiode durch einen MOSFET, der genau dann leitet, wenn der obere Schalter sperrt. Er spart die 0,4 bis 0,5 V Flussspannung der Diode – bei kleinen Ausgangsspannungen ein großer Gewinn. Zwischen den beiden Schaltern muss eine kurze <b>Totzeit</b> liegen, sonst entsteht ein Kurzschluss (siehe <a href="#hbruecke">H-Brücke</a>).</p>`,
      formeln: `
        <span class="formel">U<sub>aus</sub> ≈ D · U<sub>ein</sub> &nbsp;&nbsp; (D = t<sub>ein</sub> / T, Tastverhältnis)</span>
        <span class="formel">genauer mit Diode: D = (U<sub>aus</sub> + U<sub>F</sub>) / (U<sub>ein</sub> + U<sub>F</sub>)</span>
        <span class="formel">ΔI<sub>L</sub> = (U<sub>ein</sub> − U<sub>aus</sub>) · D / (f · L) &nbsp;&nbsp; (Höhe des Stromdreiecks)</span>
        <span class="formel">ΔU<sub>aus</sub> ≈ ΔI<sub>L</sub> / (8 · f · C) + ΔI<sub>L</sub> · ESR &nbsp;&nbsp; (Restwelligkeit)</span>
        <span class="formel">lückender Betrieb, wenn I<sub>aus</sub> &lt; ΔI<sub>L</sub> / 2</span>
        <span class="formel">η = P<sub>aus</sub> / (P<sub>aus</sub> + P<sub>Verlust</sub>) &nbsp;&nbsp; I<sub>ein</sub> ≈ U<sub>aus</sub> · I<sub>aus</sub> / (η · U<sub>ein</sub>)</span>
        <p>Weil der Wirkungsgrad hoch ist, ist der <b>Eingangsstrom kleiner als der Ausgangsstrom</b>: Aus 24 V auf 5 V bei 2 A zieht ein Schaltregler nur etwa 0,47 A aus der Quelle, ein Linearregler dagegen die vollen 2 A.</p>
        <table>
          <tr><th>Kennwert</th><th>LM2596</th><th>MP1584</th><th>TPS5430</th></tr>
          <tr><td>Eingangsspannung</td><td>4,5 … 40 V</td><td>4,5 … 28 V</td><td>5,5 … 36 V</td></tr>
          <tr><td>Ausgangsstrom</td><td>3 A</td><td>3 A</td><td>3 A (4 A Spitze)</td></tr>
          <tr><td>Schaltfrequenz</td><td>150 kHz fest</td><td>100 kHz … 1,5 MHz einstellbar</td><td>500 kHz fest</td></tr>
          <tr><td>Referenzspannung</td><td>1,23 V</td><td>0,8 V</td><td>1,221 V</td></tr>
          <tr><td>Schalter</td><td>Bipolartransistor, U<sub>sat</sub> ≈ 1,2 V</td><td>MOSFET 150 mΩ</td><td>MOSFET 100 mΩ</td></tr>
          <tr><td>Freilauf</td><td colspan="3">externe Schottky-Diode (asynchron)</td></tr>
          <tr><td>Wirkungsgrad typ.</td><td>73 … 90 %</td><td>bis 92 %</td><td>bis 95 %</td></tr>
          <tr><td>Gehäuse</td><td>TO‑220‑5, TO‑263</td><td>SOIC‑8E</td><td>SO‑8 PowerPAD</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: 150 kHz, L = 33 µH, C = 220 µF (ESR 50 mΩ), Schottky-Diode 0,45 V, Schalter 100 mΩ, Synchron-MOSFET 30 mΩ. Eine Schaltperiode von 6,7 µs läuft in Zeitlupe (1,2 s).</p>`,
      anwendungen: `
        <ul>
          <li><b>USB-Ladegeräte im Auto</b>: aus 12 bis 14 V werden 5 V bei mehreren Ampere – ein Linearregler würde dabei über 10 W verheizen</li>
          <li><b>Versorgung von Prozessoren und FPGAs</b>: mehrphasige Synchronregler liefern 1 V bei über 100 A direkt neben dem Chip</li>
          <li><b>Akkugeräte</b>: Handys, Laptops und Akkuschrauber, in denen jedes Prozent Wirkungsgrad Laufzeit bringt</li>
          <li><b>Bastelmodule</b> mit LM2596 oder MP1584 zur Versorgung von Mikrocontrollern aus 12-V- oder 24-V-Netzteilen</li>
          <li><b>LED-Treiber</b>: Der Schaltregler regelt dann nicht die Spannung, sondern den Strom durch die LED-Kette</li>
          <li><b>Schaltnetzteile</b>: hinter Gleichrichter und Transformator die letzte Stufe, oft mit einem <a href="#tl431">TL431</a> in der Rückführung</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#drossel">Drossel</a>:</b> Ihr Sättigungsstrom muss über dem Spitzenstrom I<sub>aus</sub> + ΔI<sub>L</sub>/2 liegen. Gerät der Kern in Sättigung, bricht die Induktivität ein und der Strom schießt hoch.</li>
          <li><b>Mit <a href="#schottky">Schottky-Diode</a>:</b> Sie ist schnell und hat eine kleine Flussspannung. Eine gewöhnliche Gleichrichterdiode wie die 1N4007 ist zu langsam – sie wird heiß und verschlechtert den Wirkungsgrad.</li>
          <li><b>Mit <a href="#elko">Elko</a> und Keramikkondensator:</b> Am Eingang fließen rechteckige Stromstöße – ein Kondensator dicht am IC muss sie liefern. Am Ausgang bestimmt der ESR die Restwelligkeit.</li>
          <li><b>Mit <a href="#mosfet">MOSFET</a>:</b> Als Schalter und als Synchrongleichrichter. Ein N-Kanal-MOSFET oben braucht eine Gate-Spannung über der Eingangsspannung – sie kommt aus einem kleinen „Bootstrap“-Kondensator.</li>
          <li><b>Mit <a href="#spannungsregler">Linearregler</a>:</b> Wo das Rauschen des Schaltreglers stört (Audio, Messtechnik), folgt ihm ein LDO, der nur noch wenige Zehntelvolt verheizt.</li>
          <li><b>Mit der Leiterplatte:</b> Der Schaltknoten springt in Nanosekunden um viele Volt und strahlt Störungen ab. Kurze Leitungen, eine durchgehende Massefläche und ein kleiner Stromkreis aus Eingangskondensator, Schalter und Diode sind Pflicht.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Zerhacken und glätten: der Abwärtswandler',
      beschreibung: 'Der Schalter öffnet und schließt in Zeitlupe (eine Periode von 6,7 µs dauert hier 1,2 s). Orange: Schalter ein, Strom aus der Quelle. Violett: Schalter aus, die Drossel treibt den Strom über den Freilaufzweig weiter. Stelle Sollspannung, Eingangsspannung und Laststrom ein – oder stelle den Betrieb auf „D von Hand“ und sieh, dass U_aus ≈ D · U_ein ist.',
      viewBox: '0 0 800 510',
      regler: [
        { id: 'modus', label: 'Betrieb', typ: 'auswahl', wert: 'regel',
          optionen: [['regel', 'geregelt (Sollspannung)'], ['hand', 'D von Hand']] },
        { id: 'usoll', label: 'Sollspannung U_soll (bei Regelung)', min: 1.2, max: 15, schritt: 0.1, wert: 5, einheit: 'V' },
        { id: 'D', label: 'Tastverhältnis D (von Hand)', min: 10, max: 95, schritt: 1, wert: 40, format: (v) => Math.round(v) + ' %' },
        { id: 'uein', label: 'Eingangsspannung U_ein', min: 6, max: 30, schritt: 0.5, wert: 12, einheit: 'V' },
        { id: 'I', label: 'Laststrom', min: 0.05, max: 3, schritt: 0.05, wert: 1.5, einheit: 'A' },
        { id: 'freilauf', label: 'Freilaufzweig', typ: 'auswahl', wert: 'diode',
          optionen: [['diode', 'Schottky-Diode'], ['sync', 'Synchron-MOSFET']] },
      ],
      setup(c) {
        const s = c.svg;
        c.r = rechne(c.p);
        c.freiArt = null;                       // nach „Neu starten“ den Freilaufzweig neu zeichnen
        // Hervorhebung des Strompfads: unter allen Leitungen
        c.pfadG = BT.el(s, 'g', { class: 'deko' });
        c.pfadEin = BT.el(c.pfadG, 'polyline', { fill: 'none', style: `stroke:${FARBE_EIN};stroke-width:11;stroke-linejoin:round;stroke-linecap:round;opacity:0` });
        c.pfadFrei = BT.el(c.pfadG, 'polyline', { fill: 'none', style: `stroke:${FARBE_FREI};stroke-width:11;stroke-linejoin:round;stroke-linecap:round;opacity:0` });
        // Eingang
        BT.zweipol(s, 'quelle', 45, 120, 45, 230, { halb: 24, hilfe: [BT.T('Eingangsspannung', 'Input voltage'), ''],
          hilfeText: () => BT.T(`U_ein = ${BT.fmt(c.p.uein, 'V')}. Die Quelle liefert im Mittel nur ${BT.fmt(c.r.iEin, 'A')} – weniger als der Laststrom, weil der Regler die Leistung umformt statt sie zu verheizen.`,
            `U_in = ${BT.fmt(c.p.uein, 'V')}. On average the source supplies only ${BT.fmt(c.r.iEin, 'A')} – less than the load current, because the regulator converts the power instead of burning it.`) });
        BT.text(s, 24, 154, '+', 'beschr');
        c.einText = BT.text(s, 62, 30, '', 'klein-beschr');
        BT.draht(s, [[45, 120], [45, 40], [350, 40], [350, 60]]);
        BT.knoten(s, 115, 40);
        BT.zweipol(s, 'C', 115, 40, 115, 280, { halb: 22, hilfe: [BT.T('Eingangskondensator', 'Input capacitor'), ''],
          hilfeText: BT.T('Liefert die rechteckigen Stromstöße, die der Schalter in jeder Einschaltphase zieht. Er muss dicht am Regler sitzen, sonst stört der Regler die Versorgung.',
            'Supplies the rectangular current pulses the switch draws in every on-phase. It must sit close to the regulator, otherwise the regulator disturbs the supply.') });
        // Regel-IC
        c.block = BT.block(s, 150, 80, 90, 170, 'PWM', { g1: ['rechts', 14 / 170], g2: ['rechts', 140 / 170], fb: ['oben', 0.5], gnd: ['unten', 0.5] },
          { titel: BT.T('PWM-Regler', 'PWM controller'), hilfeText: () => c.p.modus === 'regel'
            ? BT.T(`Vergleicht die zurückgeführte Ausgangsspannung mit seiner Referenz und stellt das Tastverhältnis nach: gerade D = ${Math.round(c.r.D * 100)} %, damit U_aus = ${BT.fmt(c.r.Uo, 'V')} bleibt.${c.r.anschlag ? ' Das Tastverhältnis ist am Anschlag – die Eingangsspannung reicht nicht.' : ''}`,
              `Compares the fed-back output voltage with its reference and adjusts the duty cycle: currently D = ${Math.round(c.r.D * 100)} %, so that U_out stays at ${BT.fmt(c.r.Uo, 'V')}.${c.r.anschlag ? ' The duty cycle is at its limit – the input voltage is not sufficient.' : ''}`)
            : BT.T(`Regelung abgeschaltet: Das Tastverhältnis steht fest auf ${Math.round(c.r.D * 100)} %. Die Ausgangsspannung folgt jetzt der Eingangsspannung.`,
              `Control switched off: the duty cycle is fixed at ${Math.round(c.r.D * 100)} %. The output voltage now follows the input voltage.`) });
        BT.text(s, 195, 130, BT.T('Regler', 'controller'), 'klein-beschr');
        c.dText = BT.text(s, 195, 160, '', 'beschr');
        BT.draht(s, [[195, 250], [195, 280]]);
        BT.draht(s, [c.block.g1, [274, 94]]);
        // Oberer Schalter
        BT.fet(s, 320, 94, 'mosfet-n', { titel: BT.T('Schalter (MOSFET)', 'Switch (MOSFET)'),
          hilfeText: () => BT.T(`Verbindet in der Einschaltphase den Schaltknoten mit dem Eingang – für D = ${Math.round(c.r.D * 100)} % jeder Periode. Er ist entweder ganz an oder ganz aus und erwärmt sich deshalb kaum: ${BT.fmt(c.r.pSchalter, 'W')}.`,
            `Connects the switch node to the input during the on-phase – for D = ${Math.round(c.r.D * 100)} % of every period. It is either fully on or fully off and therefore hardly heats up: ${BT.fmt(c.r.pSchalter, 'W')}.`) });
        c.s1Text = BT.text(s, 362, 100, 'T1', 'klein-beschr', 'start');
        BT.draht(s, [[350, 128], [350, 160]]);
        BT.knoten(s, 350, 160);
        BT.text(s, 366, 152, 'SW', 'klein-beschr', 'start');
        BT.hilfe(BT.treffer(s, 340, 142, 50, 26), BT.T('Schaltknoten', 'Switch node'),
          () => BT.T(`Springt zwischen ${BT.fmt(c.p.uein, 'V')} (Schalter ein) und etwa ${BT.fmt(-c.r.Ub, 'V')} (Freilauf). Sein Mittelwert ist die Ausgangsspannung.`,
            `Jumps between ${BT.fmt(c.p.uein, 'V')} (switch on) and about ${BT.fmt(-c.r.Ub, 'V')} (freewheeling). Its average is the output voltage.`));
        // Freilaufzweig (Diode oder Synchron-MOSFET) – wird bei Umschaltung neu gezeichnet
        c.freiG = BT.el(s, 'g');
        // Drossel, Ausgang, Last
        BT.draht(s, [[350, 160], [400, 160]]);
        BT.zweipol(s, 'L', 400, 160, 500, 160, { halb: 32, kern: 1, hilfe: [BT.T('Speicherdrossel 33 µH', 'Storage inductor, 33 µH'), ''],
          hilfeText: () => BT.T(`Speichert in der Einschaltphase Energie im Magnetfeld und gibt sie im Freilauf ab. Ihr Strom pendelt als Dreieck zwischen ${BT.fmt(c.r.Imin, 'A')} und ${BT.fmt(c.r.Imax, 'A')}.`,
            `Stores energy in its magnetic field during the on-phase and releases it while freewheeling. Its current swings as a triangle between ${BT.fmt(c.r.Imin, 'A')} and ${BT.fmt(c.r.Imax, 'A')}.`) });
        BT.text(s, 450, 136, 'L = 33 µH', 'klein-beschr');
        BT.draht(s, [[500, 160], [680, 160]]);
        BT.knoten(s, 560, 160);
        BT.zweipol(s, 'C', 560, 160, 560, 280, { halb: 22, hilfe: [BT.T('Ausgangskondensator 220 µF', 'Output capacitor, 220 µF'), ''],
          hilfeText: () => BT.T(`Nimmt die Spitzen des Stromdreiecks auf und gibt sie in den Tälern ab. Restwelligkeit gerade ${BT.fmt(c.r.welligkeit, 'V')}.`,
            `Absorbs the peaks of the current triangle and returns them in the troughs. Ripple currently ${BT.fmt(c.r.welligkeit, 'V')}.`) });
        BT.text(s, 584, 226, 'C', 'klein-beschr', 'start');
        BT.zweipol(s, 'R', 680, 160, 680, 280, { halb: 28, hilfe: [BT.T('Verbraucher', 'Load'), ''],
          hilfeText: () => BT.T(`Zieht ${BT.fmt(c.p.I, 'A')} bei ${BT.fmt(c.r.Uo, 'V')} und bekommt ${BT.fmt(c.r.pAus, 'W')}.`,
            `Draws ${BT.fmt(c.p.I, 'A')} at ${BT.fmt(c.r.Uo, 'V')} and receives ${BT.fmt(c.r.pAus, 'W')}.`) });
        BT.text(s, 698, 216, BT.T('Last', 'load'), 'klein-beschr', 'start');
        c.lastText = BT.text(s, 698, 234, '', 'klein-beschr', 'start');
        c.ausText = BT.text(s, 620, 150, '', 'beschr');
        // Masse
        BT.draht(s, [[45, 230], [45, 280], [680, 280]]);
        for (const x of [115, 195, 350, 560]) BT.knoten(s, x, 280);
        // Rückführung der Ausgangsspannung zum Regler – springt über die Eingangsleitung
        BT.draht(s, [[560, 160], [560, 21], [195, 21]]);
        BT.leitungsbruecke(s, [195, 21], c.block.fb, [40]);
        BT.text(s, 380, 14, BT.T('Rückführung von U_aus', 'feedback of U_out'), 'klein-beschr');
        // Elektronenfluss (entgegen der technischen Stromrichtung)
        c.fluss = BT.el(s, 'g');
        // Phase und Legende
        c.phaseText = BT.text(s, 400, 312, '', 'beschr');
        // Diagramme
        c.kl1 = new BT.Kennlinie(s, { x: 70, y: 372, b: 310, h: 110, xmin: 0, xmax: 3 * TUS, ymin: -3, ymax: 15, n: 600,
          xname: BT.T('t in µs', 't in µs'), yname: BT.T('U in V', 'U in V'), titel: BT.T('Schaltknoten und Ausgang', 'Switch node and output'),
          fn: () => 0, hilfeTitel: BT.T('Spannung am Schaltknoten', 'Voltage at the switch node'),
          hilfe: () => BT.T(`Rechteck am Schaltknoten: ${Math.round(c.r.D * 100)} % der Zeit ${BT.fmt(c.p.uein, 'V')}, sonst nahe 0 V. Die waagerechte Linie ist die geglättete Ausgangsspannung ${BT.fmt(c.r.Uo, 'V')} – der Mittelwert des Rechtecks.`,
            `Rectangle at the switch node: ${Math.round(c.r.D * 100)} % of the time ${BT.fmt(c.p.uein, 'V')}, otherwise close to 0 V. The horizontal line is the smoothed output voltage ${BT.fmt(c.r.Uo, 'V')} – the average of the rectangle.`) });
        c.kl2 = new BT.Kennlinie(s, { x: 460, y: 372, b: 310, h: 110, xmin: 0, xmax: 3 * TUS, ymin: -1, ymax: 4, n: 600,
          xname: BT.T('t in µs', 't in µs'), yname: BT.T('I in A', 'I in A'), titel: BT.T('Drosselstrom', 'Inductor current'),
          fn: () => 0, hilfeTitel: BT.T('Strom in der Drossel', 'Current in the inductor'),
          hilfe: () => c.r.dcm
            ? BT.T(`Lückender Betrieb: Der Strom steigt bis ${BT.fmt(c.r.Ipk, 'A')}, fällt dann auf null und bleibt dort bis zur nächsten Periode. Der Mittelwert ist der Laststrom ${BT.fmt(c.p.I, 'A')}.`,
              `Discontinuous mode: the current rises to ${BT.fmt(c.r.Ipk, 'A')}, then falls to zero and stays there until the next period. Its average is the load current ${BT.fmt(c.p.I, 'A')}.`)
            : BT.T(`Dreieck zwischen ${BT.fmt(c.r.Imin, 'A')} und ${BT.fmt(c.r.Imax, 'A')}: steigt bei geschlossenem Schalter, fällt im Freilauf. Der Mittelwert ist der Laststrom ${BT.fmt(c.p.I, 'A')} (gestrichelt).`,
              `Triangle between ${BT.fmt(c.r.Imin, 'A')} and ${BT.fmt(c.r.Imax, 'A')}: rises while the switch is closed, falls while freewheeling. Its average is the load current ${BT.fmt(c.p.I, 'A')} (dashed).`) });
        for (const kl of [c.kl1, c.kl2]) {
          kl.zusatz = BT.el(kl.g, 'polyline', { class: 'kurve kurve3', fill: 'none' });
          kl.skala = BT.el(kl.g, 'g');
        }
        c.kl2.zusatz.style.strokeDasharray = '6 4';
        BT.text(c.kl1.g, 380, 366, 'U_SW', 'legende kurve1', 'end');
        BT.text(c.kl1.g, 336, 366, BT.T('U_aus', 'U_out'), 'legende kurve3', 'end');
        BT.text(c.kl2.g, 770, 366, BT.T('I_last', 'I_load'), 'legende kurve3', 'end');
        BT.text(c.kl2.g, 726, 366, 'I_L', 'legende kurve2', 'end');
        c.kl2.kurve.classList.replace('kurve1', 'kurve2');
      },
      aenderung(c, welcher) {
        const r = c.r = rechne(c.p);
        // Freilaufzweig zeichnen
        if (c.freiArt !== c.p.freilauf) {
          c.freiArt = c.p.freilauf;
          c.freiG.remove(); c.freiG = BT.el(c.svg, 'g');
          c.svg.insertBefore(c.freiG, c.fluss);
          if (r.sync) {
            BT.draht(c.freiG, [c.block.g2, [274, 220]]);
            BT.fet(c.freiG, 320, 220, 'mosfet-n', { titel: BT.T('Synchron-MOSFET', 'Synchronous MOSFET'),
              hilfeText: () => BT.T(`Leitet, wenn der obere Schalter sperrt, und ersetzt so die Diode. An seinen 30 mΩ fallen nur ${BT.fmt(c.p.I * RDS_L, 'V')} ab statt 0,45 V – Verlust ${BT.fmt(c.r.pFrei, 'W')}. Er darf nie gleichzeitig mit dem oberen Schalter leiten.`,
                `Conducts while the upper switch is off and thus replaces the diode. Only ${BT.fmt(c.p.I * RDS_L, 'V')} drops across its 30 mΩ instead of 0.45 V – loss ${BT.fmt(c.r.pFrei, 'W')}. It must never conduct at the same time as the upper switch.`) });
            BT.text(c.freiG, 362, 226, 'T2', 'klein-beschr', 'start');
            BT.draht(c.freiG, [[350, 160], [350, 186]]);
            BT.draht(c.freiG, [[350, 254], [350, 280]]);
            c.freiPunkte = [[350, 280], [350, 254], [320, 254], [320, 186], [350, 186], [350, 160]];
          } else {
            BT.zweipol(c.freiG, 'D', 350, 280, 350, 160, { halb: 20, hilfe: [BT.T('Freilaufdiode (Schottky)', 'Freewheeling diode (Schottky)'), ''],
              hilfeText: () => BT.T(`Sperrt, solange der Schalter leitet. Im Freilauf übernimmt sie den Drosselstrom; an ihr fallen ${BT.fmt(UD, 'V')} ab – Verlust ${BT.fmt(c.r.pFrei, 'W')}.`,
                `Blocks while the switch conducts. During freewheeling it takes over the inductor current; ${BT.fmt(UD, 'V')} drops across it – loss ${BT.fmt(c.r.pFrei, 'W')}.`) });
            BT.text(c.freiG, 366, 226, 'D', 'klein-beschr', 'start');
            c.freiPunkte = [[350, 280], [350, 160]];
          }
          const last = [[400, 160], [500, 160], [560, 160], [680, 160], [680, 280], [560, 280], [350, 280]];
          c.ptsEin = [[45, 120], [45, 40], [350, 40], [350, 60], [320, 60], [320, 128], [350, 128], [350, 160]].concat(last.slice(0, 5)).concat([[45, 280], [45, 230]]);
          c.ptsFrei = c.freiPunkte.concat(last);
          c.pfadEin.setAttribute('points', c.ptsEin.map(p => p.join(',')).join(' '));
          c.pfadFrei.setAttribute('points', c.ptsFrei.map(p => p.join(',')).join(' '));
          c.fluss.remove(); c.fluss = BT.el(c.svg, 'g');
          // Elektronen laufen entgegen der technischen Stromrichtung: Punktliste umdrehen
          c.fEin = new BT.Fluss(c.fluss, pfad([...c.ptsEin].reverse()), 40);
          c.fFrei = new BT.Fluss(c.fluss, pfad([...c.ptsFrei].reverse()), 24);
        }
        // Diagramme
        const kurz = (ph) => welle(r, ((ph % 1) + 1) % 1);
        c.kl1.ymax = Math.max(10, hoch(c.p.uein + 2, 5));
        c.kl1.setFn(t => kurz(t / TUS).u);
        c.kl1.zusatz.setAttribute('points', `${c.kl1.x},${c.kl1.yp(r.Uo).toFixed(1)} ${c.kl1.x + c.kl1.b},${c.kl1.yp(r.Uo).toFixed(1)}`);
        c.kl2.ymax = Math.max(1, hoch(r.Imax + 0.25, 1));
        c.kl2.ymin = Math.min(-0.5, -hoch(-r.Imin + 0.25, 0.5));
        c.kl2.setFn(t => kurz(t / TUS).i);
        c.kl2.zusatz.setAttribute('points', `${c.kl2.x},${c.kl2.yp(r.Io).toFixed(1)} ${c.kl2.x + c.kl2.b},${c.kl2.yp(r.Io).toFixed(1)}`);
        for (const [kl, einheit] of [[c.kl1, 'V'], [c.kl2, 'A']]) {
          const null0 = kl.g.querySelector('.nulllinie');
          if (null0) { const y0 = kl.yp(0).toFixed(1); null0.setAttribute('y1', y0); null0.setAttribute('y2', y0); }
          kl.skala.remove(); kl.skala = BT.el(kl.g, 'g');
          BT.text(kl.skala, kl.x - 4, kl.y + 10, BT.fmt(kl.ymax, einheit), 'achse', 'end');
          BT.text(kl.skala, kl.x - 4, kl.yp(0) + 4, '0', 'achse', 'end');
          if (kl.y + kl.h - kl.yp(0) > 16) BT.text(kl.skala, kl.x - 4, kl.y + kl.h, BT.fmt(kl.ymin, einheit), 'achse', 'end');
          for (let k = 0; k <= 2; k++) BT.text(kl.skala, kl.xp(k * TUS), kl.y + kl.h + 15, k ? (k * TUS).toFixed(1).replace('.', BT.sprache === 'en' ? '.' : ',') : '0', 'achse');
        }
        // feste Texte
        BT.setText(c.einText, BT.T('U_ein = ', 'U_in = ') + BT.fmt(c.p.uein, 'V'));
        BT.setText(c.ausText, BT.T('U_aus = ', 'U_out = ') + BT.fmt(r.Uo, 'V'));
        BT.setText(c.lastText, BT.fmt(c.p.I, 'A'));
        BT.setText(c.dText, 'D = ' + Math.round(r.D * 100) + ' %');
        c.block.rahmen.style.fill = r.anschlag ? 'rgba(234,179,8,.3)' : '';
        c.anzeige(BT.T('Ausgangsspannung U_aus', 'Output voltage U_out'), BT.fmt(r.Uo, 'V'), r.anschlag);
        c.anzeige(BT.T('Tastverhältnis D', 'Duty cycle D'), r.anschlag ? BT.T(`${Math.round(r.D * 100)} % (Anschlag)`, `${Math.round(r.D * 100)} % (limit)`) : Math.round(r.D * 100) + ' %', r.anschlag);
        c.anzeige(BT.T('D · U_ein', 'D · U_in'), BT.fmt(r.D * r.Ui, 'V'));
        c.anzeige(BT.T('Betriebsart', 'Operating mode'), r.dcm ? BT.T('lückend (Strom fällt auf null)', 'discontinuous (current drops to zero)')
          : BT.T('nicht lückend', 'continuous'), r.dcm);
        c.anzeige(BT.T('Drosselstrom (min … max)', 'Inductor current (min … max)'), BT.fmt(r.Imin, 'A') + ' … ' + BT.fmt(r.Imax, 'A'));
        c.anzeige(BT.T('Restwelligkeit am Ausgang', 'Output ripple'), BT.fmt(r.welligkeit, 'V'));
        c.anzeige(BT.T('Eingangsstrom (Mittelwert)', 'Input current (average)'), BT.fmt(r.iEin, 'A'));
        c.anzeige(BT.T('Verluste Schaltregler', 'Losses, switching regulator'), BT.fmt(r.pVerlust, 'W'));
        c.anzeige(BT.T('Wirkungsgrad Schaltregler', 'Efficiency, switching regulator'), Math.round(r.eta * 100) + ' %');
        c.anzeige(BT.T('Linearregler: Verluste', 'Linear regulator: losses'), BT.fmt(r.pLin, 'W'), r.pLin > 2);
        c.anzeige(BT.T('Linearregler: Wirkungsgrad', 'Linear regulator: efficiency'), Math.round(r.etaLin * 100) + ' %', r.etaLin < 0.5);
      },
      update(c, dt) {
        const r = c.r;
        const z = c.t / TANIM;
        const w = welle(r, z % 1);
        c.pfadEin.style.opacity = w.phase === 'ein' ? 0.42 : 0;
        c.pfadFrei.style.opacity = w.phase === 'frei' ? 0.42 : 0;
        c.fEin.g.style.display = w.phase === 'ein' ? '' : 'none';
        c.fFrei.g.style.display = w.phase === 'frei' ? '' : 'none';
        const v = Math.abs(w.i) < 1e-4 ? 0 : Math.sign(w.i) * Math.abs(BT.vAusStrom(w.i, 0.05)) * 0.6;
        c.fEin.setV(v); c.fFrei.setV(v);
        c.fEin.step(dt); c.fFrei.step(dt);
        const tm = (z % 3) * TUS;
        c.kl1.setPunkt(tm, w.u);
        c.kl2.setPunkt(tm, w.i);
        const t = w.phase === 'ein' ? [BT.T('Schalter ein: Die Quelle treibt Strom durch die Drossel, ihr Strom steigt', 'Switch on: the source drives current through the inductor, its current rises'), TEXT_EIN]
          : w.phase === 'frei' ? [r.sync ? BT.T('Schalter aus: Die Drossel treibt den Strom über den Synchron-MOSFET weiter', 'Switch off: the inductor keeps the current flowing through the synchronous MOSFET')
            : BT.T('Schalter aus: Die Drossel treibt den Strom über die Diode weiter, er sinkt', 'Switch off: the inductor keeps the current flowing through the diode, it falls'), TEXT_FREI]
            : [BT.T('Lücke: Drossel leer, der Kondensator versorgt den Verbraucher allein', 'Gap: inductor empty, the capacitor alone supplies the load'), ''];
        if (w.i < -1e-4) t[0] = BT.T('Strom kurz rückwärts: Der Synchron-MOSFET leitet in beide Richtungen', 'Current briefly reversed: the synchronous MOSFET conducts in both directions');
        BT.setText(c.phaseText, t[0]);
        c.phaseText.style.fill = t[1];
      },
    }],
  });
})();
