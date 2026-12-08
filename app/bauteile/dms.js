/* Bauteil: Dehnungsmessstreifen (DMS) */
(() => {
  const K_FAKTOR = 2.0;        // Konstantan-DMS
  const R0 = 350;              // Nennwiderstand in Ω
  const UB = 5;                // Brückenspeisung in V
  const E_ALU = 70e9, BB = 0.012, HB = 0.006, HEBEL = 0.1;   // Aluminium-Biegebalken 12 × 6 mm, Hebelarm 100 mm
  const MMAX = 5000;           // g
  const masse = (g) => (g >= 1000 || g === 0 ? BT.fmt(g / 1000, 'kg') : BT.fmt(g, 'g'));
  const mV = (u) => BT.T((u * 1000).toFixed(3).replace('.', ',').replace('-', '−') + ' mV', (u * 1000).toFixed(3).replace('-', '−') + ' mV');
  const umm = (e) => Math.round(e * 1e6) + ' µm/m';
  const dehnung = (m) => 6 * (m / 1000 * 9.81) * HEBEL / (E_ALU * BB * HB * HB);

  // Balkenbild: eingespannt bei x = 50, freies Ende bei x = 330
  const X0 = 50, LB = 280, YO = 186, DICKE = 24, DMAX = 44;
  const durchbiegung = (x, d) => { const xi = (x - X0) / LB; return d * xi * xi * (3 - xi) / 2; };
  const neigung = (x, d) => { const xi = (x - X0) / LB; return d * (6 * xi - 3 * xi * xi) / 2 / LB; };

  /** Messgerät nach DIN EN 60617: Kreis mit Kennbuchstabe; Zuleitungen bis zu den Anschlüssen. */
  function messgeraet(s, x1, y1, x2, y2, buchstabe, opt = {}) {
    const g = BT.el(s, 'g', { class: 'zweipol' });
    const r = opt.r || 22, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l;
    BT.el(g, 'line', { x1, y1, x2: mx - ux * r, y2: my - uy * r, class: 'draht' });
    BT.el(g, 'line', { x1: mx + ux * r, y1: my + uy * r, x2, y2, class: 'draht' });
    BT.el(g, 'circle', { cx: mx, cy: my, r, class: 'symbol' });
    BT.text(g, mx, my + 6, buchstabe, 'beschr');
    BT.treffer(g, mx - r - 4, my - r - 4, 2 * r + 8, 2 * r + 8);
    BT.hilfe(g, opt.titel, opt.hilfeText);
    BT.anschluss(g, x1, y1); BT.anschluss(g, x2, y2);
    return { g };
  }

  /** DMS-Schaltzeichen: Widerstand mit Schrägstrich (von einer Größe abhängig) und „ε“ – im eigenen
   *  Koordinatensystem des Zweipols gezeichnet, damit nichts verrutscht. */
  function dmsSym(s, typ, x1, y1, x2, y2, opt) {
    const z = BT.zweipol(s, 'R', x1, y1, x2, y2, opt);
    const h = opt.halb || 20;
    BT.el(z.sym, 'line', { x1: -h + 4, y1: 13, x2: h - 4, y2: -13, class: 'draht duenn' });
    return z;
  }

  /** Mäander eines DMS: n Bahnen auf einer Trägerfolie; Mitte (0,0) auf der Balkenoberfläche. */
  function maeander(g, oben) {
    const sgn = oben ? -1 : 1;
    BT.el(g, 'rect', { x: -30, y: oben ? -9 : 0, width: 60, height: 9, rx: 1.5, class: 'oxid', style: 'stroke:var(--akzent2);stroke-width:.8' });
    const ya = sgn * 1.5, yb = sgn * 7.5;
    let y = ya, d = `M -24 ${ya}`;
    for (let i = 0; i < 9; i++) {                 // neun Bahnen, abwechselnd oben und unten verbunden
      const x = -24 + i * 6;
      y = y === ya ? yb : ya;
      d += ` L ${x} ${y}`;
      if (i < 8) d += ` L ${x + 6} ${y}`;
    }
    BT.el(g, 'path', { d, style: 'fill:none;stroke:var(--akzent2);stroke-width:1.4;stroke-linejoin:round' });
  }

  BT.register({
    id: 'dms', name: 'Dehnungsmessstreifen',
    kurz: 'Eine hauchdünne Widerstandsfolie, die auf ein Bauteil geklebt wird: Wird es gedehnt, steigt ihr Widerstand – so wiegt jede Küchenwaage.',
    suchwoerter: ['dms', 'dehnung', 'strain gauge', 'wägezelle', 'waage', 'hx711', 'wheatstone', 'brücke', 'kraftsensor', 'load cell', 'k-faktor'],
    symbol(svg) {
      BT.zweipol(svg, 'R', 15, 55, 145, 55, { halb: 32 });
      BT.el(svg, 'line', { x1: 52, y1: 76, x2: 108, y2: 34, class: 'draht' });
      BT.text(svg, 118, 90, 'ε', 'beschr', 'end');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Dehnungsmessstreifen (DMS, englisch <i>strain gauge</i>) ist ein <b>Widerstand aus einer Metallfolie</b>, nur wenige Mikrometer dick, die in einem <b>Mäander</b> hin und her läuft. Die Folie liegt auf einem dünnen <b>Träger</b> aus Polyimid oder Epoxid und ist mit einer Schutzschicht abgedeckt. Zwei Lötflächen am Ende dienen als Anschlüsse. Typische Größen: Messgitter 3 bis 10 mm lang.</p>
        <p>Als Folienwerkstoff dient meist <b>Konstantan</b> (Kupfer-Nickel), weil sich sein Widerstand mit der Temperatur kaum ändert, mit der Dehnung aber deutlich. Übliche Nennwiderstände sind <b>120 Ω, 350 Ω und 1000 Ω</b>.</p>
        <p>Der DMS wird mit einem Spezialkleber <b>fest auf das Bauteil geklebt</b>, dessen Verformung er messen soll – einen Biegebalken, eine Welle, einen Brückenträger. Er dehnt und staucht sich dann genau mit der Oberfläche mit. Die Mäanderbahnen liegen in Messrichtung; quer dazu ist der DMS fast unempfindlich, weil die kurzen Umkehrbögen kaum zählen.</p>
        <p>In einer <b>Wägezelle</b> (englisch <i>load cell</i>) sind meist vier DMS auf einen Aluminiumblock mit Bohrungen geklebt (Doppelbiegebalken), zwei an gedehnten und zwei an gestauchten Stellen, und schon fertig zur Vollbrücke verschaltet. Herausgeführt sind vier Adern: Speisung (rot/schwarz) und Signal (grün/weiß).</p>`,
      funktion: `
        <p>Wird der Folienstreifen gedehnt, werden seine Bahnen <b>länger und dünner</b>. Beides erhöht den Widerstand (R = ρ · l / A). Beim Stauchen ist es umgekehrt: kürzer, dicker, kleinerer Widerstand. Die relative Widerstandsänderung ist proportional zur <b>Dehnung</b> ε = Δl / l:</p>
        <p style="text-align:center"><b>ΔR / R = k · ε</b></p>
        <p>Der <b>k-Faktor</b> liegt bei Konstantan um 2. Die Dehnungen sind winzig: Ein Stahlteil unter voller Last dehnt sich um etwa 1 ‰, also 1000 µm/m. Dann ändert sich ein 350-Ω-DMS gerade einmal um 0,7 Ω – mit einem gewöhnlichen Ohmmeter nicht zuverlässig messbar.</p>
        <p>Deshalb sitzt der DMS in einer <b>Wheatstone-Brücke</b>: zwei Spannungsteiler aus je zwei Widerständen nebeneinander an derselben Speisespannung. Sind alle vier gleich, liegen beide Mittelpunkte auf genau der halben Spannung, die <b>Brückenspannung</b> U<sub>d</sub> dazwischen ist null. Schon eine winzige Änderung eines Zweigs verstimmt die Brücke, und U<sub>d</sub> wird messbar – einige Millivolt.</p>
        <ul>
          <li><b>Viertelbrücke:</b> ein DMS und drei Festwiderstände. U<sub>d</sub> ≈ U<sub>B</sub> · k · ε / 4. Einfach, aber empfindlich gegen Temperatur.</li>
          <li><b>Halbbrücke:</b> ein gedehnter und ein gestauchter DMS im selben Zweig. Die Wirkungen addieren sich (doppeltes Signal), Temperaturänderungen heben sich auf, und die Kennlinie ist genau linear.</li>
          <li><b>Vollbrücke:</b> vier DMS, zwei gedehnt, zwei gestaucht – vierfaches Signal, beste Kompensation. So ist jede Wägezelle aufgebaut.</li>
        </ul>
        <p class="merke">Die Brückenspannung ist proportional zur Speisespannung. Wägezellen gibt man deshalb in <b>mV/V</b> an: Eine Zelle mit 1 mV/V liefert bei Nennlast und 5 V Speisung 5 mV. Ohne einen guten Verstärker geht es nicht.</p>
        <p>Dieser Verstärker ist in Küchen- und Paketwaagen meist ein <b>HX711</b>: ein 24-Bit-A/D-Wandler mit eingebautem Verstärker (Verstärkung 128 oder 64) und eigener Brückenspeisung, der die Messwerte über zwei Leitungen (Takt und Daten) an einen Mikrocontroller liefert. Bei Verstärkung 128 und 5 V Speisung reicht sein Messbereich bis etwa ±20 mV – genau passend für eine Wägezelle.</p>`,
      formeln: `
        <span class="formel">ε = Δl / l &nbsp;&nbsp; (Dehnung, oft in µm/m; 1000 µm/m = 1 ‰)</span>
        <span class="formel">ΔR / R = k · ε &nbsp;&nbsp; (k-Faktor, Konstantan ≈ 2)</span>
        <span class="formel">Biegebalken: &nbsp; ε = 6 · F · L / (E · b · h²) &nbsp;&nbsp; (L Hebelarm, E Elastizitätsmodul, b Breite, h Höhe)</span>
        <span class="formel">Viertelbrücke: U<sub>d</sub> ≈ U<sub>B</sub> · k · ε / 4 &nbsp;&nbsp; Halbbrücke: U<sub>d</sub> = U<sub>B</sub> · k · ε / 2 &nbsp;&nbsp; Vollbrücke: U<sub>d</sub> = U<sub>B</sub> · k · ε</span>
        <span class="formel">U<sub>d</sub> = U<sub>B</sub> · ( R<sub>2</sub>/(R<sub>1</sub>+R<sub>2</sub>) − R<sub>4</sub>/(R<sub>3</sub>+R<sub>4</sub>) ) &nbsp;&nbsp; (allgemein)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Nennwiderstand</td><td>Widerstand ungedehnt</td><td>120 Ω, 350 Ω, 1000 Ω</td></tr>
          <tr><td>k-Faktor</td><td>Empfindlichkeit</td><td>≈ 2,0 … 2,1 (Konstantan); Halbleiter-DMS bis über 100</td></tr>
          <tr><td>Messbereich</td><td>zulässige Dehnung</td><td>±3000 … ±50 000 µm/m</td></tr>
          <tr><td>Wägezelle</td><td>Nennkennwert</td><td>1 … 2 mV/V, z.&nbsp;B. 1 kg oder 5 kg Nennlast</td></tr>
          <tr><td>HX711</td><td>Brückenverstärker mit 24-Bit-A/D-Wandler</td><td>Verstärkung 128/64, 10 oder 80 Messungen/s, Messbereich ±20 mV (128, 5 V)</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: Aluminiumbalken 12 × 6 mm, Hebelarm 100 mm, E = 70 GPa, DMS 350 Ω mit k = 2, U<sub>B</sub> = 5 V. Bei 5 kg entstehen ≈ 970 µm/m.</p>`,
      anwendungen: `
        <ul>
          <li><b>Waagen</b>: Küchen-, Personen-, Paket-, Kran- und Fahrzeugwaagen – fast alle elektronischen Waagen arbeiten mit DMS-Wägezellen</li>
          <li><b>Kraft- und Drehmomentmessung</b>: Prüfmaschinen, Schraubwerkzeuge, Pedal-Leistungsmesser am Rennrad</li>
          <li><b>Bauwerksüberwachung</b>: Brücken, Kräne, Flugzeugflügel und Windräder werden auf Überlast und Ermüdung überwacht</li>
          <li><b>Drucksensoren</b>: DMS auf einer Membran messen ihre Durchbiegung</li>
          <li><b>Experimentelle Mechanik</b>: Spannungen in Bauteilen messen, die sich nicht berechnen lassen</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit festen <a href="#widerstand">Widerständen</a>:</b> In der Viertel- und Halbbrücke ergänzen sie die Brücke; sie müssen eng toleriert und temperaturstabil sein (Metallfilm, 0,1 %).</li>
          <li><b>Mit <a href="#opv">Operationsverstärker</a>:</b> als Instrumentenverstärker (drei OPs oder ein INA125), der die winzige Differenzspannung hochohmig abgreift und verstärkt.</li>
          <li><b>Mit <a href="#adwandler">A/D-Wandler</a> und <a href="#mikrocontroller">Mikrocontroller</a>:</b> Der HX711 vereint Verstärker und A/D-Wandler. Der Mikrocontroller zieht beim Einschalten den Nullpunkt ab (Tara) und rechnet mit einem Kalibrierfaktor in Gramm um.</li>
          <li><b>Mit <a href="#spannungsregler">Spannungsregler</a>:</b> Die Brückenspannung ist proportional zur Speisung – eine stabile Speisung oder ein ratiometrischer A/D-Wandler (Referenz = Speisung) ist Pflicht.</li>
          <li><b>Mit Temperatur:</b> Wärmt sich der Balken auf, dehnt er sich ohne Last. Halb- und Vollbrücke heben diesen Effekt auf, weil alle DMS gleich betroffen sind.</li>
          <li><b>Verwandte:</b> <a href="#piezo">Piezo</a>-Kraftsensoren (nur für sich ändernde Kräfte), <a href="#potentiometer">Potentiometer</a> als Wegaufnehmer, kapazitive Drucksensoren.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Biegebalken mit DMS in der Wheatstone-Brücke',
      beschreibung: 'Hänge ein Gewicht an den eingespannten Aluminiumbalken. Er biegt sich: Oben wird die Oberfläche gedehnt, unten gestaucht, und die aufgeklebten DMS ändern ihren Widerstand um Bruchteile eines Ohms. Die Brücke macht daraus einige Millivolt. Vergleiche Viertel-, Halb- und Vollbrücke. <i>Durchbiegung und Dehnung des Mäanders stark übertrieben.</i>',
      viewBox: '0 0 800 480',
      regler: [
        { id: 'm', label: 'Masse am Balken', min: 0, max: MMAX, schritt: 50, wert: 2000, format: masse },
        { id: 'bruecke', label: 'Brücke', typ: 'auswahl', wert: 'viertel', optionen: [['viertel', 'Viertelbrücke (1 DMS)'], ['halb', 'Halbbrücke (2 DMS)'], ['voll', 'Vollbrücke (4 DMS)']] },
      ],
      setup(c) {
        const s = c.svg;
        c._d = null;
        // ---- Einspannung ----
        BT.el(s, 'rect', { x: 20, y: 120, width: 30, height: 170, class: 'metall' });
        for (let y = 128; y < 290; y += 14) BT.el(s, 'line', { x1: 20, y1: y + 10, x2: 30, y2: y, class: 'draht duenn deko' });
        BT.hilfe(BT.treffer(s, 20, 120, 30, 170), BT.T('Einspannung', 'Clamp'), BT.T('Hier ist der Balken fest eingespannt. Direkt daneben ist die Biegung – und damit die Dehnung – am größten; deshalb sitzen die DMS dort.',
          'The beam is firmly clamped here. Right next to it the bending – and therefore the strain – is greatest, which is why the strain gauges sit there.'));
        // ---- Balken, DMS, Gewicht ----
        c.balken = BT.el(s, 'path', { class: 'metall', style: 'stroke:var(--draht);stroke-width:1.5' });
        BT.hilfe(BT.treffer(s, 50, 170, 284, 110), BT.T('Biegebalken', 'Bending beam'), () => BT.T(
          `Aluminium, 12 × 6 mm, Hebelarm 100 mm. Bei ${BT.fmt(c.F, 'N')} wird die Oberseite um ${umm(c.eps)} gedehnt, die Unterseite ebenso stark gestaucht.`,
          `Aluminium, 12 × 6 mm, lever arm 100 mm. At ${BT.fmt(c.F, 'N')} the top surface is stretched by ${umm(c.eps)} and the bottom compressed by the same amount.`));
        c.dmsOben = []; c.dmsUnten = [];
        for (const [x, nr] of [[100, 1], [170, 3]]) { const g = BT.el(s, 'g', { class: 'deko' }); maeander(g, true); c.dmsOben.push({ g, x, nr }); }
        for (const [x, nr] of [[100, 2], [170, 4]]) { const g = BT.el(s, 'g', { class: 'deko' }); maeander(g, false); c.dmsUnten.push({ g, x, nr }); }
        c.dmsLab = BT.el(s, 'g');
        c.dmsHilfeO = BT.hilfe(BT.treffer(s, 66, 150, 140, 36), BT.T('DMS auf der Oberseite', 'Strain gauges on the top'), () => BT.T(
          `Gedehnt: Die Bahnen werden länger und dünner, R steigt auf ${BT.fmt(R0 * (1 + c.x), 'Ω')} (+${BT.fmt(R0 * c.x, 'Ω')}).`,
          `Stretched: the tracks get longer and thinner, R rises to ${BT.fmt(R0 * (1 + c.x), 'Ω')} (+${BT.fmt(R0 * c.x, 'Ω')}).`));
        c.dmsHilfeU = BT.hilfe(BT.treffer(s, 66, 212, 140, 40), BT.T('DMS auf der Unterseite', 'Strain gauges on the bottom'), () => BT.T(
          c.p.bruecke === 'viertel' ? 'In der Viertelbrücke unbenutzt. Gestaucht würde ihr Widerstand sinken.' : `Gestaucht: R sinkt auf ${BT.fmt(R0 * (1 - c.x), 'Ω')} (−${BT.fmt(R0 * c.x, 'Ω')}).`,
          c.p.bruecke === 'viertel' ? 'Not used in the quarter bridge. Compressed, their resistance would fall.' : `Compressed: R falls to ${BT.fmt(R0 * (1 - c.x), 'Ω')} (−${BT.fmt(R0 * c.x, 'Ω')}).`));
        c.gewicht = BT.el(s, 'g');
        c.haken = BT.el(c.gewicht, 'line', { style: 'stroke:var(--gedimmt);stroke-width:2' });
        c.klotz = BT.el(c.gewicht, 'rect', { width: 56, height: 38, rx: 5, class: 'glas' });
        c.mText = BT.text(c.gewicht, 0, 0, '', 'klein-beschr');
        c.fPfeil = BT.el(c.gewicht, 'line', { style: 'stroke:var(--kurve2);stroke-width:3' });
        c.fSpitze = BT.el(c.gewicht, 'path', { class: 'pfeilspitze', style: 'fill:var(--kurve2)' });
        c.fText = BT.text(c.gewicht, 0, 0, '', 'klein-beschr', 'end');
        c.gewichtTreffer = BT.hilfe(BT.treffer(c.gewicht, 0, 0, 60, 62), BT.T('Gewicht', 'Weight'), () => BT.T(
          `${masse(c.p.m)} ziehen mit F = m · g = ${BT.fmt(c.F, 'N')} am freien Ende.`,
          `${masse(c.p.m)} pull with F = m · g = ${BT.fmt(c.F, 'N')} at the free end.`));
        // ---- Wheatstone-Brücke ----
        const XL = 520, XR = 700, YT = 100, YB = 380, YM = 240;
        BT.zweipol(s, 'bat', 410, 200, 410, 280, { hilfeText: BT.T('Speisespannung U_B = 5 V für die Brücke. Lange Platte = Plus.', 'Supply voltage U_B = 5 V for the bridge. Long plate = plus.') });
        BT.text(s, 430, 245, 'U_B = 5 V', 'klein-beschr', 'start');
        BT.draht(s, [[410, 200], [410, YT], [XR, YT], [XR, 120]]);
        BT.draht(s, [[XL, YT], [XL, 120]]); BT.knoten(s, XL, YT);
        BT.draht(s, [[410, 280], [410, YB], [XR, YB], [XR, 360]]);
        BT.draht(s, [[XL, YB], [XL, 360]]); BT.knoten(s, XL, YB);
        for (const x of [XL, XR]) { BT.draht(s, [[x, 220], [x, 260]]); BT.knoten(s, x, YM); }
        BT.draht(s, [[XL, YM], [585, YM]]);
        messgeraet(s, 585, YM, 635, YM, 'mV', { r: 22, titel: BT.T('Brückenspannung U_d', 'Bridge voltage U_d'),
          hilfeText: () => BT.T(`Zwischen den beiden Brückenmitten liegen ${mV(c.ud)}. Ohne Last ist die Brücke abgeglichen: 0 V.`,
            `Between the two midpoints of the bridge there are ${mV(c.ud)}. With no load the bridge is balanced: 0 V.`) });
        BT.draht(s, [[635, YM], [XR, YM]]);
        BT.text(s, 610, 206, 'U_d', 'beschr');
        c.udText = BT.text(s, 610, 284, '', 'beschr');
        BT.text(s, 610, 302, BT.T('→ HX711', '→ HX711'), 'klein-beschr');
        BT.text(s, 538, YM - 6, 'A', 'klein-beschr', 'start');
        BT.text(s, 682, YM - 6, 'B', 'klein-beschr', 'end');
        c.arme = BT.el(s, 'g');
        c.geo = { XL, XR };
        // ---- Kennlinie ----
        c.kl = new BT.Kennlinie(s, { x: 60, y: 380, b: 290, h: 72, xmin: 0, xmax: 5, ymin: 0, ymax: 10,
          xname: BT.T('m in kg', 'm in kg'), yname: BT.T('U_d in mV', 'U_d in mV'), fn: () => 0,
          hilfeTitel: BT.T('Kennlinie U_d(m)', 'Characteristic U_d(m)'),
          hilfe: BT.T('Brückenspannung über der Masse für die gewählte Schaltung. Halb- und Vollbrücke liefern das doppelte bzw. vierfache Signal der Viertelbrücke.',
            'Bridge voltage versus mass for the selected circuit. Half and full bridge give twice and four times the signal of the quarter bridge.') });
      },
      aenderung(c) {
        c.F = c.p.m / 1000 * 9.81;
        c.eps = dehnung(c.p.m);
        c.x = K_FAKTOR * c.eps;                         // ΔR/R
        const art = c.p.bruecke;
        // Brückenarme: R1 oben links, R2 unten links, R3 oben rechts, R4 unten rechts
        const arm = {
          R1: art === 'viertel' ? null : { nr: 2, f: -1 },
          R2: { nr: 1, f: 1 },
          R3: art === 'voll' ? { nr: 3, f: 1 } : null,
          R4: art === 'voll' ? { nr: 4, f: -1 } : null,
        };
        const wert = (a) => R0 * (1 + (arm[a] ? arm[a].f * c.x : 0));
        const ud = (x) => {
          const r = (a) => R0 * (1 + (arm[a] ? arm[a].f * x : 0));
          return UB * (r('R2') / (r('R1') + r('R2')) - r('R4') / (r('R3') + r('R4')));
        };
        c.ud = ud(c.x);
        c.R = { R1: wert('R1'), R2: wert('R2'), R3: wert('R3'), R4: wert('R4') };
        // Arme neu zeichnen
        c.arme.remove(); c.arme = BT.el(c.svg, 'g');
        const { XL, XR } = c.geo;
        const lage = { R1: [XL, 120, 220, 'links'], R2: [XL, 260, 360, 'links'], R3: [XR, 120, 220, 'rechts'], R4: [XR, 260, 360, 'rechts'] };
        for (const name of ['R1', 'R2', 'R3', 'R4']) {
          const [x, y1, y2, seite] = lage[name], a = arm[name];
          const titel = a ? BT.T(`DMS ${a.nr}`, `Strain gauge ${a.nr}`) : BT.T('Festwiderstand', 'Fixed resistor');
          const text = () => a
            ? BT.T(`DMS ${a.nr} auf der ${a.f > 0 ? 'Oberseite (gedehnt)' : 'Unterseite (gestaucht)'}: ${BT.fmt(c.R[name], 'Ω')}, also ${a.f > 0 ? '+' : '−'}${BT.fmt(R0 * c.x, 'Ω')} gegenüber 350 Ω.`,
              `Strain gauge ${a.nr} on the ${a.f > 0 ? 'top (stretched)' : 'bottom (compressed)'}: ${BT.fmt(c.R[name], 'Ω')}, i.e. ${a.f > 0 ? '+' : '−'}${BT.fmt(R0 * c.x, 'Ω')} compared with 350 Ω.`)
            : BT.T('350 Ω, Metallfilm 0,1 %. Ergänzt die Brücke, ändert sich nicht mit der Last.', '350 Ω, metal film 0.1 %. Completes the bridge and does not change with the load.');
          const z = (a ? dmsSym : BT.zweipol)(c.arme, 'R', x, y1, x, y2, { halb: 26, hilfe: [titel, ''], hilfeText: text });
          if (a) z.sym.querySelector('rect').style.fill = a.f > 0 ? 'rgba(234,88,12,.35)' : 'rgba(37,99,235,.3)';
          const tx = seite === 'links' ? x - 22 : x + 22, an = seite === 'links' ? 'end' : 'start';
          BT.text(c.arme, tx, (y1 + y2) / 2 - 3, a ? BT.T(`DMS ${a.nr}`, `SG ${a.nr}`) : `R_${name.slice(1)}`, 'klein-beschr', an);
          BT.text(c.arme, tx, (y1 + y2) / 2 + 13, a ? (a.f > 0 ? BT.T('gedehnt', 'stretched') : BT.T('gestaucht', 'compressed')) : '350 Ω', 'achse', an);
        }
        // DMS am Balken: benutzte hervorheben
        const benutzt = new Set(Object.values(arm).filter(Boolean).map(a => a.nr));
        for (const d of c.dmsOben.concat(c.dmsUnten)) d.g.style.opacity = benutzt.has(d.nr) ? 1 : 0.25;
        c.dmsLab.innerHTML = '';
        for (const d of c.dmsOben) BT.text(c.dmsLab, d.x, 164, String(d.nr), 'achse').style.opacity = benutzt.has(d.nr) ? 1 : 0.4;
        for (const d of c.dmsUnten) BT.text(c.dmsLab, d.x, 248, String(d.nr), 'achse').style.opacity = benutzt.has(d.nr) ? 1 : 0.4;
        // Kennlinie
        c.kl.setFn((mkg) => ud(K_FAKTOR * dehnung(mkg * 1000)) * 1000);
        c.kl.setPunkt(c.p.m / 1000, c.ud * 1000);
        BT.setText(c.udText, mV(c.ud));
        // Anzeigen
        const hx = Math.round(c.ud / (0.5 * UB / 128) * 8388608);
        c.anzeige(BT.T('Kraft F = m · g', 'Force F = m · g'), BT.fmt(c.F, 'N'));
        c.anzeige(BT.T('Dehnung ε an den DMS', 'Strain ε at the gauges'), umm(c.eps));
        c.anzeige(BT.T('Widerstandsänderung ΔR', 'Change of resistance ΔR'), BT.fmt(R0 * c.x, 'Ω'));
        c.anzeige(BT.T('ΔR / R = k · ε', 'ΔR / R = k · ε'), (c.x === 0 ? '0' : BT.T((c.x * 100).toPrecision(3).replace('.', ','), (c.x * 100).toPrecision(3))) + ' %');
        c.anzeige(BT.T('Brückenspannung U_d', 'Bridge voltage U_d'), mV(c.ud));
        c.anzeige(BT.T('Kennwert U_d / U_B', 'Output U_d / U_B'), BT.fmt(c.ud / UB, 'V/V'));
        c.anzeige(BT.T('HX711-Rohwert (Verstärkung 128)', 'HX711 raw value (gain 128)'), String(hx));
      },
      update(c) {
        // Balken mit (übertriebener) Biegelinie zeichnen
        const d = DMAX * c.p.m / MMAX;
        if (c._d === d) return;
        c._d = d;
        const oben = [], unten = [];
        for (let x = X0; x <= X0 + LB; x += 10) {
          const w = durchbiegung(x, d);
          oben.push(`${x} ${(YO + w).toFixed(1)}`); unten.push(`${x} ${(YO + DICKE + w).toFixed(1)}`);
        }
        c.balken.setAttribute('d', 'M ' + oben.join(' L ') + ' L ' + unten.reverse().join(' L ') + ' Z');
        const st = 1 + c.eps * 250;                    // Dehnung des Mäanders 250-fach übertrieben
        for (const [liste, y0, f] of [[c.dmsOben, YO, st], [c.dmsUnten, YO + DICKE, 2 - st]]) {
          for (const dm of liste) {
            const w = durchbiegung(dm.x, d), wn = Math.atan(neigung(dm.x, d)) * 180 / Math.PI;
            dm.g.setAttribute('transform', `translate(${dm.x} ${(y0 + w).toFixed(1)}) rotate(${wn.toFixed(2)}) scale(${f.toFixed(3)} 1)`);
          }
        }
        const xe = X0 + LB - 22, ye = YO + DICKE + durchbiegung(xe, d);
        c.gewicht.style.display = c.p.m > 0 ? '' : 'none';
        const yk = ye + 22;
        c.haken.setAttribute('x1', xe); c.haken.setAttribute('y1', ye.toFixed(1)); c.haken.setAttribute('x2', xe); c.haken.setAttribute('y2', yk.toFixed(1));
        c.klotz.setAttribute('x', xe - 28); c.klotz.setAttribute('y', yk.toFixed(1));
        c.mText.setAttribute('x', xe); c.mText.setAttribute('y', (yk + 24).toFixed(1));
        BT.setText(c.mText, masse(c.p.m));
        c.gewichtTreffer.setAttribute('x', xe - 30); c.gewichtTreffer.setAttribute('y', (ye).toFixed(1));
        const pl = 14 + 30 * c.p.m / MMAX, px = xe - 42, py = yk + 4;
        c.fPfeil.setAttribute('x1', px); c.fPfeil.setAttribute('y1', py.toFixed(1)); c.fPfeil.setAttribute('x2', px); c.fPfeil.setAttribute('y2', (py + pl - 8).toFixed(1));
        c.fSpitze.setAttribute('d', `M ${px} ${(py + pl).toFixed(1)} l -6 -12 l 12 0 z`);
        c.fText.setAttribute('x', px - 8); c.fText.setAttribute('y', (py + pl / 2 + 4).toFixed(1));
        BT.setText(c.fText, 'F = ' + BT.fmt(c.F, 'N'));
      },
    }],
  });
})();
