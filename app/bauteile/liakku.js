/* Bauteil: Lithium-Akku mit Ladeschaltung (CC/CV, Schutzschaltung) */
(() => {
  const Q = 1.0;            // Kapazität der Zelle in Ah (1000 mAh)
  const RI = 0.25;          // Innenwiderstand einschließlich Polarisation in Ω
  const ULADE = 4.2, UUEBER = 4.3, UTIEF = 2.4, UFREI = 3.0, UVOR = 2.9, RLAST = 3.7, RKURZ = 0.02;   // UFREI: DW01A gibt nach Tiefentladung wieder frei (V_ODR), UVOR: TP4056 lädt darunter nur vor
  // Leerlaufspannung über dem Ladezustand (unter 0 %: Bereich der Tiefentladung, über 100 %: Überladung)
  const OCV = [[-0.12, 2.0], [-0.06, 2.6], [0, 3.0], [0.05, 3.45], [0.1, 3.55], [0.2, 3.65], [0.4, 3.75], [0.6, 3.85],
    [0.8, 3.98], [0.9, 4.07], [1.0, 4.2], [1.1, 4.5]];
  const ocv = (soc) => {
    soc = BT.clamp(soc, OCV[0][0], OCV[OCV.length - 1][0]);
    for (let i = 1; i < OCV.length; i++) if (soc <= OCV[i][0]) {
      const [a, ua] = OCV[i - 1], [b, ub] = OCV[i];
      return ua + (ub - ua) * (soc - a) / (b - a);
    }
    return OCV[OCV.length - 1][1];
  };
  const zahl = (v, st = 2) => BT.T(v.toFixed(st).replace('.', ','), v.toFixed(st));
  const uhr = (h) => { const m = Math.round(h * 60); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; };

  /** Ein Zeitschritt des Modells (hh in Stunden). */
  function schritt(c, hh) {
    const m = c.p.modus, u0 = ocv(c.soc);
    let I = 0;
    if (m === 'nachladen' && c.schutz === 'uv') {
      // Entlade-FET gesperrt: Der Ladestrom (Vorladung, ein Zehntel) fließt über dessen Body-Diode,
      // bis die Zelle die Freigabeschwelle des DW01A erreicht.
      I = 0.1 * c.icc; if (u0 >= UFREI) c.schutz = 'ok';
    } else if (m === 'laden' || m === 'nachladen') {
      if (!c.voll) {
        if (c.phase === 'cc') { I = u0 < UVOR ? 0.1 * c.icc : c.icc; if (u0 + I * RI >= ULADE) c.phase = 'cv'; }
        if (c.phase === 'cv') { I = Math.min(c.icc, Math.max(0, (ULADE - u0) / RI)); if (I < 0.1 * Q && hh > 0) { c.voll = true; I = 0; } }
      }
    } else if (m === 'defekt') {
      if (c.schutz === 'ok') { I = c.icc; if (u0 + I * RI >= UUEBER) { c.schutz = 'ov'; I = 0; } }
    } else if (m === 'entladen') {
      if (c.schutz === 'ok') { I = -u0 / (RLAST + RI); if (u0 + I * RI <= UTIEF) { c.schutz = 'uv'; I = 0; } }
    } else if (m === 'kurz') {
      if (c.schutz === 'ok') { I = -u0 / (RKURZ + RI); if (hh > 0) { c.schutz = 'oc'; c.daten.push([c.th, u0 + I * RI, I]); I = 0; } }
    }
    c.spitze = Math.max(c.spitze, Math.abs(I));
    c.I = I; c.U = u0 + I * RI;
    c.soc += I * hh / Q; c.th += hh;
    if (I > 0) c.geladen += I * hh;
  }

  /** Elektronenfluss passend zum Betriebsfall; nach einer Tiefentladung zuerst durch die Body-Diode des Entlade-FET. */
  function fluss(c) {
    const m = c.p.modus;
    const weg = m === 'entladen' ? 'entladen' : m === 'kurz' ? 'kurz' : m === 'nachladen' && c.schutz === 'uv' ? 'diode' : 'laden';
    if (weg === c.flussWeg) return;
    c.flussWeg = weg;
    c.flussG.remove(); c.flussG = BT.el(c.svg, 'g');
    c.fluesse = weg === 'entladen' ? [new BT.Fluss(c.flussG, 'M 360 175 L 360 300 L 700 300 L 700 95 L 360 95', 22)]
      : weg === 'kurz' ? [new BT.Fluss(c.flussG, 'M 360 175 L 360 300 L 760 300 L 760 95 L 360 95', 22)]
        : weg === 'diode' ? [new BT.Fluss(c.flussG, 'M 250 200 L 250 352 L 650 352 L 650 300 L 474 300 L 474 322 L 406 322 L 406 300 L 360 300 L 360 175', 22), new BT.Fluss(c.flussG, 'M 360 95 L 270 95', 4)]
          : [new BT.Fluss(c.flussG, 'M 250 200 L 250 352 L 650 352 L 650 300 L 360 300 L 360 175', 20), new BT.Fluss(c.flussG, 'M 360 95 L 270 95', 4)];
  }

  /** Texte, LEDs und MOSFET-Zustände im Bild nachführen. */
  function bild(c) {
    const m = c.p.modus;
    c.phaseLang = !c.usb ? BT.T('kein Eingang', 'no input') : c.schutz === 'uv' ? BT.T('Vorladung mit C/10 über die Body-Diode des gesperrten Entlade-FET', 'pre-charge at C/10 through the body diode of the blocked discharge FET') : c.schutz === 'ov' ? BT.T('lädt nicht (Schutz hat abgeschaltet)', 'not charging (protection has cut off)')
      : c.voll ? BT.T('fertig, Strom unter C/10', 'finished, current below C/10') : c.phase === 'cv' ? BT.T('CV – konstante Spannung 4,2 V', 'CV – constant voltage 4.2 V')
        : m === 'defekt' ? BT.T('defekt – nur konstanter Strom', 'faulty – constant current only') : BT.T('CC – konstanter Strom', 'CC – constant current');
    BT.setText(c.phaseText, !c.usb ? BT.T('aus', 'off') : c.schutz === 'uv' || (c.phase === 'cc' && ocv(c.soc) < UVOR) ? BT.T('Vorladung', 'pre-charge') : c.schutz === 'ov' ? '–' : c.voll ? BT.T('voll', 'full') : c.phase === 'cv' ? 'CV' : m === 'defekt' ? BT.T('CC (defekt)', 'CC (faulty)') : 'CC');
    const laedt = c.usb && c.I > 1e-4;
    BT.leuchte(c.ledR, [239, 68, 68], laedt ? 1 : 0);
    BT.leuchte(c.ledG, [34, 197, 94], c.usb && c.voll ? 1 : 0);
    BT.setText(c.uText, BT.fmt(c.U, 'V'));
    c.fetEan = !(c.schutz === 'uv' || c.schutz === 'oc');
    c.fetLan = c.schutz !== 'ov';
    // gesperrter FET wird abgeblendet – seine Body-Diode nicht, sie kann ja gerade leiten
    for (const [g, an] of [[c.fetE, c.fetEan], [c.fetL, c.fetLan]])
      for (const k of g.querySelector('.sym-fet').children) if (k !== g.body.g && k.tagName !== 'circle') k.style.opacity = an ? 1 : 0.4;
    BT.setText(c.fetEText, c.fetEan ? BT.T('leitet', 'on') : BT.T('gesperrt', 'off'));
    BT.setText(c.fetLText, c.fetLan ? BT.T('leitet', 'on') : BT.T('gesperrt', 'off'));
    // Body-Dioden leuchten, wenn Strom durch einen gesperrten FET fließt (Laden: I > 0, Entladen: I < 0)
    c.dE = !c.fetEan && c.I > 1e-4; c.dL = !c.fetLan && c.I < -1e-4;
    BT.leuchte(c.fetE.body.dreieck, [34, 197, 94], c.dE ? 1 : 0);
    BT.leuchte(c.fetL.body.dreieck, [34, 197, 94], c.dL ? 1 : 0);
    if (c.flussG) fluss(c);
    c.schutzLang = { ok: BT.T('alles in Ordnung', 'all fine'), ov: BT.T('Überladung erkannt (über 4,3 V) – Lade-FET gesperrt', 'overcharge detected (above 4.3 V) – charge FET off'),
      uv: c.p.modus === 'nachladen' ? BT.T('Tiefentladung – Entlade-FET gesperrt; Laden über seine Body-Diode, Freigabe bei 3,0 V', 'over-discharge – discharge FET off; charging through its body diode, release at 3.0 V')
        : BT.T('Tiefentladung erkannt (unter 2,4 V) – Entlade-FET gesperrt', 'over-discharge detected (below 2.4 V) – discharge FET off'),
      oc: BT.T('Kurzschluss erkannt – Entlade-FET gesperrt', 'short circuit detected – discharge FET off') }[c.schutz];
    BT.setText(c.schutzText, { ok: BT.T('überwacht', 'monitoring'), ov: BT.T('Überladung!', 'overcharge!'), uv: BT.T('Tiefentladung!', 'over-discharge!'), oc: BT.T('Kurzschluss!', 'short circuit!') }[c.schutz]);
  }

  /** Diagramm mit festen Achsen, Skalenwerten und frei setzbaren Kurven. */
  function diagramm(s, o) {
    const g = BT.el(s, 'g', { class: 'graph' });
    const { x, y, b, h } = o;
    BT.el(g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    const d = { g, o };
    d.xp = (v) => x + (BT.clamp(v, o.xmin, o.xmax) - o.xmin) / (o.xmax - o.xmin) * b;
    d.yp = (v) => y + h - (BT.clamp(v, o.ymin, o.ymax) - o.ymin) / (o.ymax - o.ymin) * h;
    d.skala = BT.el(g, 'g');
    d.achsen = (xt, yt) => {
      d.skala.remove(); d.skala = BT.el(g, 'g'); g.insertBefore(d.skala, g.children[1]);
      for (const [v, t] of xt) {
        if (v > o.xmin && v < o.xmax) BT.el(d.skala, 'line', { x1: d.xp(v), x2: d.xp(v), y1: y, y2: y + h, class: 'gitter' });
        BT.text(d.skala, d.xp(v), y + h + 13, t, 'achse');
      }
      for (const [v, t] of yt) {
        if (v > o.ymin && v < o.ymax) BT.el(d.skala, 'line', { x1: x, x2: x + b, y1: d.yp(v), y2: d.yp(v), class: 'gitter' });
        BT.text(d.skala, x - 4, d.yp(v) + 4, t, 'achse', 'end');
      }
    };
    if (o.titel) BT.text(g, x, y - 6, o.titel, 'graph-titel', 'start');
    BT.text(g, x + b, y + h + 28, o.xname, 'achse', 'end');
    BT.text(g, x, y - 22, o.yname, 'achse', 'start');
    d.linie = (klasse, stil) => BT.el(g, 'polyline', { class: 'kurve ' + klasse, fill: 'none', style: stil || '' });
    d.setze = (l, pkt) => l.setAttribute('points', pkt.map(([a, c]) => d.xp(a).toFixed(1) + ',' + d.yp(c).toFixed(1)).join(' '));
    d.waagerecht = (v, stil) => {
      const l = BT.el(g, 'line', { x1: x, x2: x + b, y1: d.yp(v), y2: d.yp(v), style: stil });
      return l;
    };
    d.punkt = () => BT.el(g, 'circle', { r: 6, class: 'arbeitspunkt' });
    d.setzePunkt = (p, a, c) => { p.setAttribute('cx', BT.clamp(d.xp(a), x + 6, x + b - 6).toFixed(1)); p.setAttribute('cy', BT.clamp(d.yp(c), y + 6, y + h - 6).toFixed(1)); };
    BT.hilfe(g, o.hilfeTitel, o.hilfe);
    return d;
  }

  BT.register({
    id: 'liakku', name: 'Lithium-Akku mit Ladeschaltung',
    kurz: 'Eine Lithium-Ionen-Zelle braucht ein genaues Ladeverfahren (CC/CV bis 4,2 V) und eine Schutzschaltung gegen Über- und Tiefentladung und Kurzschluss.',
    suchwoerter: ['lithium', 'li-ion', 'lipo', 'akku', 'laden', 'ladegerät', 'cc/cv', 'tp4056', 'dw01', 'bms', 'schutzschaltung', 'tiefentladung', 'überladung', '18650', 'c-rate'],
    symbol(svg) {
      BT.zweipol(svg, 'bat', 20, 46, 140, 46, { halb: 26, hilfe: false });
      BT.text(svg, 70, 24, '+', 'beschr');
      BT.text(svg, 92, 24, '−', 'beschr');
      BT.text(svg, 80, 84, 'Li-Ion  4,2 V', 'klein-beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Lithium-Akku besteht im Alltag aus drei Teilen, die zusammengehören:</p>
        <ul>
          <li>Die <b>Zelle</b> selbst: Anode aus <b>Graphit</b>, in dessen Schichten sich Lithium einlagert, Kathode aus einem <b>Lithium-Metalloxid</b> (LiCoO₂, NMC, LiFePO₄ …), dazwischen ein Separator aus porösem Kunststoff und ein organischer, brennbarer Elektrolyt mit dem Leitsalz LiPF₆. Bauformen sind Rundzellen (18650, 21700), prismatische Zellen und flache <b>Pouch-Zellen</b> („LiPo“) in Alufolie.</li>
          <li>Die <b>Schutzschaltung</b> (englisch <i>protection circuit module</i>, PCM): ein kleiner Wächter-IC wie der <b>DW01A</b> und ein Doppel-MOSFET wie der <b>FS8205A</b> im Minuspfad (zwei N-Kanal-MOSFETs mit gemeinsamem Drain). Sie sitzt bei Handyakkus und „geschützten“ 18650-Zellen direkt am Akku. Zwischen den Polen der Zelle (B+, B−) und den Anschlüssen nach außen (P+, P−) liegen die beiden MOSFETs.</li>
          <li>Das <b>Ladegerät</b> bzw. der <b>Lade-IC</b>: für eine Zelle zum Beispiel der <b>TP4056</b> (bis 1 A aus 5 V, linear geregelt), in Geräten oft ein Schaltregler-Lader. Ein einziger Widerstand am PROG-Anschluss legt den Ladestrom fest.</li>
        </ul>
        <p>Bei Akkupacks mit mehreren Zellen in Reihe heißt die Elektronik <b>Batteriemanagementsystem (BMS)</b>. Es überwacht jede Zelle einzeln, gleicht Ladungsunterschiede aus (<b>Balancing</b>), misst Temperaturen und schaltet im Fehlerfall ab. Im Elektroauto meldet es außerdem Ladezustand und Alterung an das Fahrzeug.</p>`,
      funktion: `
        <p><b>Laden nach CC/CV.</b> Lithium-Zellen werden in zwei Phasen geladen:</p>
        <ul>
          <li><b>CC – konstanter Strom</b> (<i>constant current</i>): Der Lader schickt den eingestellten Strom hinein, etwa 0,5 C. Die Zellspannung steigt dabei langsam. Weil am Innenwiderstand zusätzlich I·R<sub>i</sub> abfällt, liegt die Klemmenspannung etwas über der „Ruhespannung“ der Zelle.</li>
          <li><b>CV – konstante Spannung</b> (<i>constant voltage</i>): Sobald die Klemmenspannung <b>4,20 V</b> erreicht (genau auf ±1 %), hält der Lader diese Spannung fest. Weil die Ruhespannung der Zelle weiter steigt, wird der Strom von selbst immer kleiner.</li>
          <li><b>Ladeschluss</b>: Unterschreitet der Strom etwa <b>C/10</b> (beim TP4056 ein Zehntel des eingestellten Stroms), schaltet der Lader ab. Eine Erhaltungsladung gibt es bei Lithium – anders als bei Blei oder NiMH – nicht.</li>
        </ul>
        <p>Ist die Zelle sehr tief entladen (unter etwa 2,9 V), lädt der TP4056 zuerst mit einem Zehntel des Stroms vor (<b>Vorladung</b>, englisch <i>trickle charge</i>), bis die Spannung wieder im normalen Bereich liegt. Mit höherem Ladestrom wird die 4,2-V-Grenze früher erreicht – die CV-Phase wird dann länger, die Gesamtzeit sinkt aber trotzdem.</p>
        <p><b>Schutzschaltung.</b> Der DW01A misst ständig die Zellspannung und über den Spannungsabfall an den MOSFETs auch den Strom:</p>
        <ul>
          <li><b>Überladung</b> (über ≈ 4,3 V): Der <b>Lade-FET</b> sperrt. Entladen bleibt über dessen interne Body-Diode möglich.</li>
          <li><b>Tiefentladung</b> (unter ≈ 2,4 V): Der <b>Entlade-FET</b> sperrt; erst ein angeschlossenes Ladegerät gibt den Akku wieder frei. Bis die Zelle wieder 3,0 V erreicht, fließt der Ladestrom über die <b>Body-Diode</b> des gesperrten Entlade-FET – im Betriebsfall „Nach Tiefentladung“ leuchtet sie dabei auf. Der TP4056 lädt unter 2,9 V nur mit einem Zehntel des Stroms vor.</li>
          <li><b>Überstrom und Kurzschluss</b>: Steigt der Spannungsabfall an den MOSFETs über die Schwelle, sperrt der Entlade-FET – bei Kurzschluss innerhalb von Mikrosekunden.</li>
        </ul>
        <p class="merke">Laden mit konstantem Strom bis 4,2 V, dann mit konstanter Spannung, bis der Strom auf etwa C/10 gefallen ist. Die Schutzschaltung ist nur die letzte Sicherung, nicht das Ladegerät – sie greift erst bei 4,3 V und 2,4 V.</p>
        <p><b>Gefahren.</b> Lithium-Zellen speichern viel Energie in einem brennbaren Elektrolyten.</p>
        <ul>
          <li><b>Überladen</b> über 4,2 V lagert metallisches Lithium an der Anode ab (<i>lithium plating</i>), zersetzt den Elektrolyten und erzeugt Gas – die Pouch-Zelle bläht sich auf. Im schlimmsten Fall beginnt ein <b>thermisches Durchgehen</b> (<i>thermal runaway</i>): Die Zelle heizt sich selbst immer weiter auf, bis sie brennt; das Feuer lässt sich kaum löschen.</li>
          <li><b>Kurzschluss</b>: Eine Zelle mit 25 mΩ kann über 100 A liefern. Drähte glühen, die Zelle überhitzt. Ungeschützte 18650-Zellen nie lose in der Hosentasche neben Schlüsseln tragen.</li>
          <li><b>Wärme und Kälte</b>: Laden nur zwischen etwa 0 °C und 45 °C. Unter 0 °C entsteht schon bei kleinen Strömen Lithium-Plating.</li>
          <li><b>Tiefentladung</b> unter etwa 2 V löst Kupfer von der Anode; beim späteren Laden können innere Kurzschlüsse entstehen. Solche Zellen gehören entsorgt.</li>
          <li><b>Mechanische Schäden</b>: Eine gequetschte oder durchstochene Zelle kann sofort oder später brennen.</li>
        </ul>`,
      formeln: `
        <span class="formel">I<sub>Lade</sub> = C-Rate · Q &nbsp;&nbsp; (0,5 C bei 1000 mAh = 500 mA)</span>
        <span class="formel">TP4056: &nbsp; I<sub>Lade</sub> = 1200 V / R<sub>PROG</sub> &nbsp;&nbsp; (1,2 kΩ → 1 A, 2,4 kΩ → 500 mA)</span>
        <span class="formel">CC-Phase endet bei U<sub>Kl</sub> = U₀ + I · R<sub>i</sub> = 4,2 V</span>
        <span class="formel">CV-Phase: I = (4,2 V − U₀) / R<sub>i</sub> &nbsp;&nbsp; (sinkt, bis I &lt; C/10)</span>
        <span class="formel">Ladezeit ≈ Q / I<sub>Lade</sub> + 0,5 … 1 h für die CV-Phase</span>
        <span class="formel">P<sub>Lade-IC</sub> = (U<sub>ein</sub> − U<sub>Akku</sub>) · I &nbsp;&nbsp; (Linearlader: 5 V auf 3,6 V bei 1 A = 1,4 W Wärme)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typischer Wert</th></tr>
          <tr><td>Ladeschlussspannung</td><td>CV-Spannung, Toleranz ±1 %</td><td>4,20 V (LiFePO₄: 3,65 V; „HV“-Zellen 4,35 V)</td></tr>
          <tr><td>Nennspannung</td><td>Mittelwert beim Entladen</td><td>3,6 … 3,7 V</td></tr>
          <tr><td>Entladeschluss</td><td>nicht unterschreiten</td><td>2,5 … 3,0 V</td></tr>
          <tr><td>Standard-Ladestrom</td><td>schonend, lange Lebensdauer</td><td>0,5 C (schnell: 1 C und mehr)</td></tr>
          <tr><td>Ladeschlussstrom</td><td>Ende der CV-Phase</td><td>C/10 … C/20</td></tr>
          <tr><td>Ladetemperatur</td><td>sonst Lithium-Plating</td><td>0 … 45 °C</td></tr>
          <tr><td>TP4056</td><td>linearer Ein-Zellen-Lader</td><td>bis 1 A, 4,2 V ±1 %, Vorladung unter 2,9 V</td></tr>
          <tr><td>DW01A</td><td>Schutz-IC</td><td>Überladung 4,3 V, Tiefentladung 2,4 V, Überstrom 150 mV an den FETs</td></tr>
          <tr><td>FS8205A</td><td>Doppel-N-MOSFET</td><td>je ≈ 25 mΩ, 20 V</td></tr>
        </table>
        <p class="klein">Richtwerte; maßgeblich sind die Datenblätter von Zelle, Lade-IC und Schutz-IC. Die Animation nutzt eine 1000-mAh-Zelle mit R<sub>i</sub> = 0,25 Ω (einschließlich Polarisation).</p>`,
      anwendungen: `
        <ul>
          <li><b>Smartphones, Tablets, Laptops</b>: Ladechip mit CC/CV, Schutzschaltung und „Fuel Gauge“, die den Ladezustand misst.</li>
          <li><b>Bastelprojekte</b>: TP4056-Modul mit eingebautem DW01A/FS8205A an einer 18650- oder LiPo-Zelle, dahinter ein Aufwärtswandler auf 5 V – fertig ist die Powerbank.</li>
          <li><b>Akkuwerkzeug, E-Bike, Elektroauto</b>: viele Zellen in Reihe und parallel, mit BMS für Balancing, Temperaturüberwachung und Abschaltung.</li>
          <li><b>Modellbau und Drohnen</b>: LiPo-Packs mit Balancer-Stecker, geladen mit Balancer-Ladegeräten.</li>
          <li><b>Heimspeicher</b> für Solaranlagen, meist mit den sichereren LiFePO₄-Zellen.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#mosfet">MOSFET</a>:</b> zwei N-Kanal-MOSFETs gegeneinander („back to back“, gemeinsamer Drain) im Minuspfad. Jeder kann nur eine Stromrichtung sperren, weil seine Body-Diode die andere durchlässt – zusammen trennen sie den Akku in beide Richtungen. Im Schaltbild sind die Body-Dioden eingezeichnet.</li>
          <li><b>Mit <a href="#ntc">NTC</a>:</b> Ein Heißleiter im Akkupack meldet die Temperatur an Lader oder BMS; außerhalb von 0 … 45 °C wird nicht geladen.</li>
          <li><b>Mit <a href="#sicherung">Sicherung</a> und <a href="#ptc">PTC</a>:</b> zusätzliche Absicherung, falls die Elektronik versagt. In 18650-Zellen sitzt oft ein PTC-Ring unter der Kappe.</li>
          <li><b>Mit <a href="#schaltregler">Schaltregler</a>:</b> Aufwärtswandler machen aus 3,0 … 4,2 V stabile 5 V (Powerbank); Schaltregler-Lader laden schneller mit weniger Wärme als der lineare TP4056.</li>
          <li><b>Mit <a href="#led">LED</a>:</b> Die Ausgänge CHRG und STDBY des TP4056 schalten je eine LED: rot beim Laden, grün, wenn der Akku voll ist.</li>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> misst über einen Spannungsteiler die Akkuspannung und schaltet bei niedrigem Stand ab, bevor der Schutz-IC eingreifen muss.</li>
          <li><b>Grundlagen:</b> Aufbau, Innenwiderstand und andere Zellchemien siehe <a href="#batterie">Batterie und Akku</a>; zum Puffern von Stromspitzen der <a href="#superkondensator">Superkondensator</a>.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Laden nach CC/CV und Schutzschaltung im Zeitraffer',
      beschreibung: 'Ein TP4056 lädt eine 1000-mAh-Zelle aus USB. Beobachte im Zeitraffer, wie erst der Strom konstant bleibt (CC) und dann die Spannung bei 4,2 V (CV), bis der Strom unter C/10 fällt. Wähle andere Betriebsfälle, um die Schutzschaltung DW01A mit ihren beiden MOSFETs arbeiten zu sehen: Überladung bei defektem Lader, Tiefentladung durch einen Verbraucher, Kurzschluss – und das Laden nach einer Tiefentladung, bei dem der Strom zuerst über die Body-Diode des gesperrten Entlade-FET fließt (sie leuchtet dann grün).',
      viewBox: '0 0 800 600',
      regler: [
        { id: 'modus', label: 'Betriebsfall', typ: 'auswahl', wert: 'laden',
          optionen: [['laden', 'Normal laden'], ['nachladen', 'Nach Tiefentladung'], ['defekt', 'Lader defekt'], ['entladen', 'Entladen'], ['kurz', 'Kurzschluss']] },
        { id: 'crate', label: 'Ladestrom (C-Rate)', min: 0.2, max: 1, schritt: 0.05, wert: 0.5, aktivWenn: (p) => p.modus === 'laden' || p.modus === 'nachladen' || p.modus === 'defekt',
          format: v => BT.T(`${v.toFixed(2).replace('.', ',')} C = ${Math.round(v * 1000)} mA`, `${v.toFixed(2)} C = ${Math.round(v * 1000)} mA`) },
        { id: 'soc0', label: 'Ladezustand beim Start', min: 0, max: 90, schritt: 5, wert: 10, format: v => Math.round(v) + ' %', aktivWenn: (p) => p.modus !== 'nachladen' },
      ],
      setup(c) {
        const s = c.svg;
        // ---- USB und Lade-IC ----
        BT.zweipol(s, 'quelle', 50, 250, 50, 130, { halb: 22, hilfe: [BT.T('USB-Netzteil 5 V', 'USB power supply 5 V'), ''],
          hilfeText: BT.T('Liefert 5 V. Der Lade-IC macht daraus den richtigen Ladestrom und die richtige Ladespannung – der Akku darf nie direkt an 5 V.',
            'Supplies 5 V. The charger IC turns this into the right charging current and voltage – the battery must never be connected directly to 5 V.') });
        BT.text(s, 26, 195, '5 V', 'beschr', 'end');
        BT.draht(s, [[50, 130], [50, 95], [70, 95]]);
        c.sUsb = BT.zweipol(s, 'schalter', 70, 95, 110, 95, { halb: 20, hilfe: [BT.T('USB-Stecker', 'USB plug'), ''],
          hilfeText: () => (c.usb ? BT.T('Eingesteckt: Der Lader bekommt 5 V.', 'Plugged in: the charger gets 5 V.') : BT.T('Ausgesteckt: Der Akku versorgt nur den Verbraucher.', 'Unplugged: the battery only supplies the load.')) });
        BT.text(s, 90, 66, 'USB', 'klein-beschr');
        BT.draht(s, [[110, 95], [130, 95]]);
        const tp = BT.block(s, 130, 60, 140, 140, 'TP4056', { ein: ['links', 0.25], bat: ['rechts', 0.25], prog: ['unten', 0.25], gnd: ['unten', 0.857] },
          { titel: BT.T('Lade-IC TP4056', 'Charger IC TP4056'),
            hilfeText: () => BT.T(`Linearer Lader für eine Lithium-Zelle. Phase gerade: ${c.phaseLang}. Er verheizt (5 V − U_Akku)·I = ${BT.fmt(c.usb ? Math.max(0, 5 - c.U) * Math.max(0, c.I) : 0, 'W')}.`,
              `Linear charger for one lithium cell. Current phase: ${c.phaseLang}. It dissipates (5 V − U_bat)·I = ${BT.fmt(c.usb ? Math.max(0, 5 - c.U) * Math.max(0, c.I) : 0, 'W')}.`) });
        BT.text(s, 136, 112, 'IN', 'klein-beschr', 'start');
        BT.text(s, 264, 112, 'BAT', 'klein-beschr', 'end');
        BT.text(s, 165, 192, 'PROG', 'klein-beschr');
        BT.text(s, 250, 192, 'GND', 'klein-beschr');
        c.phaseText = BT.text(s, 200, 132, '', 'beschr');
        c.ledR = BT.el(s, 'circle', { cx: 148, cy: 156, r: 6, class: 'deko', style: 'stroke:var(--draht);stroke-width:1' });
        c.ledG = BT.el(s, 'circle', { cx: 210, cy: 156, r: 6, class: 'deko', style: 'stroke:var(--draht);stroke-width:1' });
        BT.text(s, 157, 160, 'CHRG', 'klein-beschr', 'start');
        BT.text(s, 219, 160, 'STDBY', 'klein-beschr', 'start');
        BT.draht(s, [[50, 250], [50, 352], [165, 352]]);
        BT.zweipol(s, 'R', tp.prog[0], tp.prog[1], 165, 290, { halb: 20, hilfe: [BT.T('Programmierwiderstand R_PROG', 'Programming resistor R_PROG'), ''],
          hilfeText: () => BT.T(`Legt den Ladestrom fest: I = 1200 V / R_PROG = 1200 V / ${BT.fmt(c.rprog, 'Ω')} = ${BT.fmt(c.icc, 'A')}.`,
            `Sets the charging current: I = 1200 V / R_PROG = 1200 V / ${BT.fmt(c.rprog, 'Ω')} = ${BT.fmt(c.icc, 'A')}.`) });
        BT.text(s, 152, 244, 'R_PROG', 'beschr', 'end');
        c.rprogText = BT.text(s, 152, 262, '', 'klein-beschr', 'end');
        BT.draht(s, [[165, 290], [165, 352]]);
        BT.draht(s, [[165, 352], [250, 352]]);
        BT.draht(s, [tp.gnd, [250, 352]]);
        BT.draht(s, [[250, 352], [650, 352], [650, 300]]);
        BT.knoten(s, 165, 352); BT.knoten(s, 250, 352);
        // ---- Zelle (B+ / B−) ----
        BT.draht(s, [tp.bat, [360, 95]]);
        BT.zweipol(s, 'bat', 360, 95, 360, 175, { halb: 20, hilfe: [BT.T('Lithium-Ionen-Zelle 1000 mAh', 'Lithium-ion cell 1000 mAh'), ''],
          hilfeText: () => BT.T(`Ladezustand ${Math.round(BT.clamp(c.soc, 0, 1) * 100)} %, Ruhespannung ${BT.fmt(ocv(c.soc), 'V')}, an den Polen ${BT.fmt(c.U, 'V')}. Der Unterschied ist I·R_i.`,
            `State of charge ${Math.round(BT.clamp(c.soc, 0, 1) * 100)} %, rest voltage ${BT.fmt(ocv(c.soc), 'V')}, at the terminals ${BT.fmt(c.U, 'V')}. The difference is I·R_i.`) });
        BT.text(s, 334, 120, 'Li-Ion', 'beschr', 'end');
        BT.text(s, 334, 138, '1000 mAh', 'klein-beschr', 'end');
        c.uText = BT.text(s, 334, 162, '', 'beschr', 'end');
        BT.draht(s, [[360, 95], [490, 95]]);
        BT.draht(s, [[490, 95], [700, 95]]);
        BT.knoten(s, 360, 95); BT.knoten(s, 490, 95); BT.knoten(s, 700, 95);
        BT.text(s, 722, 86, 'P+', 'klein-beschr', 'start');
        // ---- Schutzschaltung ----
        const dw = BT.block(s, 400, 140, 180, 70, 'DW01A', { vdd: ['oben', 0.5], vss: ['links', 50 / 70], od: ['unten', 40 / 180], oc: ['unten', 140 / 180], cs: ['rechts', 42 / 70] },
          { titel: BT.T('Schutz-IC DW01A', 'Protection IC DW01A'),
            hilfeText: () => BT.T(`Überwacht die Zellspannung (4,3 V / 2,4 V) und über den Spannungsabfall an den MOSFETs den Strom. Zustand: ${c.schutzLang}.`,
              `Monitors the cell voltage (4.3 V / 2.4 V) and, via the voltage drop across the MOSFETs, the current. State: ${c.schutzLang}.`) });
        c.schutzText = BT.text(s, 490, 196, '', 'klein-beschr');
        BT.draht(s, [[490, 95], dw.vdd]);
        BT.draht(s, [[360, 175], [360, 300], [406, 300]]);
        BT.draht(s, [dw.vss, [360, 190]]);
        BT.knoten(s, 360, 190);
        // Wie im FS8205A: gemeinsamer Drain in der Mitte, die Sources außen an B− bzw. P−.
        // Nur so lässt die Body-Diode des Entlade-FET Ladestrom durch und die des Lade-FET Entladestrom.
        const fet = (cx, spiegel, titel, text, bodyHilfe) => {
          const g = BT.el(s, 'g', { transform: `translate(${cx},270)${spiegel ? ' scale(-1,1)' : ''} rotate(90)` });
          const f = BT.fet(g, 0, 0, 'mosfet-n', { titel, hilfeText: text, body: true, bodyHilfe });
          g.body = f.body;
          return g;
        };
        c.fetE = fet(440, false, BT.T('Entlade-FET', 'Discharge FET'),
          () => BT.T(`Wird vom Ausgang OD geschaltet. ${c.fetEan ? 'Leitet gerade.' : 'Gesperrt: Der Akku kann nicht mehr entladen werden.'} Seine Body-Diode lässt Ladestrom trotzdem durch.`,
            `Switched by output OD. ${c.fetEan ? 'Currently conducting.' : 'Blocked: the battery can no longer be discharged.'} Its body diode still lets charging current through.`),
          [BT.T('Body-Diode des Entlade-FET', 'Body diode of the discharge FET'),
            () => BT.T(`Anode an der Source (B−), Kathode am gemeinsamen Drain: Sie leitet in Laderichtung. Ist der Entlade-FET gesperrt, kann der Akku so trotzdem geladen werden – mit etwa 0,7 V Verlust. ${c.dE ? 'Gerade leitet sie.' : 'Gerade fließt kein Strom durch sie.'}`,
              `Anode at the source (B−), cathode at the common drain: it conducts in the charging direction. If the discharge FET is off, the battery can still be charged this way – losing about 0.7 V. ${c.dE ? 'It is conducting right now.' : 'No current is flowing through it right now.'}`)]);
        c.fetL = fet(540, true, BT.T('Lade-FET', 'Charge FET'),
          () => BT.T(`Wird vom Ausgang OC geschaltet. ${c.fetLan ? 'Leitet gerade.' : 'Gesperrt: Es kann kein Ladestrom mehr fließen.'} Seine Body-Diode lässt Entladestrom trotzdem durch.`,
            `Switched by output OC. ${c.fetLan ? 'Currently conducting.' : 'Blocked: no more charging current can flow.'} Its body diode still lets discharge current through.`),
          [BT.T('Body-Diode des Lade-FET', 'Body diode of the charge FET'),
            () => BT.T(`Anode an der Source (P−), Kathode am gemeinsamen Drain: Sie leitet in Entladerichtung. Ist der Lade-FET nach einer Überladung gesperrt, kann der Akku so weiter entladen werden. ${c.dL ? 'Gerade leitet sie.' : 'Gerade fließt kein Strom durch sie.'}`,
              `Anode at the source (P−), cathode at the common drain: it conducts in the discharging direction. If the charge FET is off after an overcharge, the battery can still be discharged this way. ${c.dL ? 'It is conducting right now.' : 'No current is flowing through it right now.'}`)]);
        BT.draht(s, [dw.od, [440, 224]]);
        BT.draht(s, [dw.oc, [540, 224]]);
        BT.draht(s, [[474, 300], [506, 300]]);
        BT.text(s, 440, 372, BT.T('Entlade-FET', 'discharge FET'), 'klein-beschr');
        BT.text(s, 540, 372, BT.T('Lade-FET', 'charge FET'), 'klein-beschr');
        c.fetEText = BT.text(s, 440, 388, '', 'klein-beschr');
        c.fetLText = BT.text(s, 540, 388, '', 'klein-beschr');
        BT.draht(s, [dw.cs, [610, dw.cs[1]], [610, 300]]);
        BT.draht(s, [[574, 300], [610, 300]]);
        BT.draht(s, [[610, 300], [650, 300]]);
        BT.draht(s, [[650, 300], [700, 300]]);
        BT.knoten(s, 610, 300); BT.knoten(s, 650, 300); BT.knoten(s, 700, 300);
        BT.text(s, 680, 320, 'P−', 'klein-beschr');
        // ---- Verbraucher und Kurzschluss ----
        BT.draht(s, [[700, 95], [700, 120]]);
        c.sLast = BT.zweipol(s, 'schalter', 700, 120, 700, 170, { halb: 20, hilfe: [BT.T('Schalter Verbraucher', 'Load switch'), ''],
          hilfeText: () => (c.p.modus === 'entladen' ? BT.T('Geschlossen: Der Verbraucher entlädt den Akku mit etwa 1 C.', 'Closed: the load discharges the battery at about 1 C.') : BT.T('Offen: kein Verbraucher angeschlossen.', 'Open: no load connected.')) });
        BT.text(s, 686, 150, BT.T('Last', 'load'), 'klein-beschr', 'end');
        BT.draht(s, [[700, 170], [700, 185]]);
        BT.zweipol(s, 'R', 700, 185, 700, 275, { halb: 26, hilfe: [BT.T('Verbraucher R_L = 3,7 Ω', 'Load R_L = 3.7 Ω'), ''],
          hilfeText: BT.T('Zieht bei 3,7 V etwa 1 A – das entlädt die 1000-mAh-Zelle in rund einer Stunde (1 C).', 'Draws about 1 A at 3.7 V – this empties the 1000 mAh cell in about one hour (1 C).') });
        BT.text(s, 686, 236, 'R_L', 'beschr', 'end');
        BT.draht(s, [[700, 275], [700, 300]]);
        BT.draht(s, [[700, 95], [760, 95], [760, 150]]);
        c.sKurz = BT.zweipol(s, 'schalter', 760, 150, 760, 220, { halb: 20, hilfe: [BT.T('Kurzschluss', 'Short circuit'), ''],
          hilfeText: () => (c.p.modus === 'kurz' ? BT.T('Geschlossen: P+ und P− sind direkt verbunden – zum Beispiel durch einen Schlüsselbund.', 'Closed: P+ and P− are connected directly – by a bunch of keys, for example.') : BT.T('Offen: kein Kurzschluss.', 'Open: no short circuit.')) });
        BT.draht(s, [[760, 220], [760, 300], [700, 300]]);
        BT.text(s, 752, 320, BT.T('Kurzschluss', 'short'), 'klein-beschr');
        c.flussG = BT.el(s, 'g');

        // ---- Diagramme ----
        c.dU = diagramm(s, { x: 70, y: 420, b: 300, h: 130, xmin: 0, xmax: 1, ymin: 2.3, ymax: 4.5,
          titel: BT.T('Zellspannung', 'Cell voltage'), xname: 't in h', yname: 'U in V', hilfeTitel: BT.T('Spannung über der Zeit', 'Voltage over time'),
          hilfe: BT.T('Klemmenspannung der Zelle im Zeitraffer. Gestrichelt: 4,2 V (Ladeschluss) sowie die Schwellen der Schutzschaltung, 4,3 V und 2,4 V.',
            'Terminal voltage of the cell, sped up. Dashed: 4.2 V (end of charge) and the thresholds of the protection circuit, 4.3 V and 2.4 V.') });
        c.dU.achsen([], [[2.5, '2,5'], [3, '3,0'], [3.5, '3,5'], [4, '4,0']].map(([v, t]) => [v, BT.T(t, t.replace(',', '.'))]));
        c.dU.waagerecht(ULADE, 'stroke:var(--kurve1);stroke-width:1.2;stroke-dasharray:6 4;opacity:.8');
        c.dU.waagerecht(UUEBER, 'stroke:var(--loch);stroke-width:1.2;stroke-dasharray:3 3');
        c.dU.waagerecht(UTIEF, 'stroke:var(--loch);stroke-width:1.2;stroke-dasharray:3 3');
        BT.text(c.dU.g, 366, c.dU.yp(UUEBER) - 4, '4,3 V', 'achse', 'end');
        BT.text(c.dU.g, 366, c.dU.yp(ULADE) + 13, '4,2 V', 'achse', 'end');
        BT.text(c.dU.g, 366, c.dU.yp(UTIEF) - 4, '2,4 V', 'achse', 'end');
        c.lU = c.dU.linie('kurve1');
        c.pU = c.dU.punkt();
        c.dI = diagramm(s, { x: 470, y: 420, b: 300, h: 130, xmin: 0, xmax: 1, ymin: -1.2, ymax: 1.2,
          titel: BT.T('Strom (+ laden, − entladen)', 'Current (+ charge, − discharge)'), xname: 't in h', yname: 'I in A', hilfeTitel: BT.T('Strom über der Zeit', 'Current over time'),
          hilfe: () => BT.T(`Positiv: Ladestrom, negativ: Entladestrom. Gestrichelt: C/10 = 100 mA – darunter beendet der Lader die CV-Phase.`,
            `Positive: charging current, negative: discharge current. Dashed: C/10 = 100 mA – below it the charger ends the CV phase.`) });
        c.dI.achsen([], [[-1, '−1'], [-0.5, BT.T('−0,5', '−0.5')], [0, '0'], [0.5, BT.T('0,5', '0.5')], [1, '1']]);
        c.dI.waagerecht(0, 'stroke:var(--gedimmt);stroke-width:1');
        c.dI.waagerecht(0.1, 'stroke:var(--kurve2);stroke-width:1.2;stroke-dasharray:6 4;opacity:.8');
        BT.text(c.dI.g, 766, c.dI.yp(0.1) - 4, 'C/10', 'achse', 'end');
        c.lI = c.dI.linie('kurve2');
        c.pI = c.dI.punkt();
        c.tmax = 0;
      },
      aenderung(c) {
        // Jede Änderung startet den Vorgang neu
        const m = c.p.modus;
        c.soc = m === 'nachladen' ? -0.09 : c.p.soc0 / 100; c.th = 0; c.daten = [];   // nach Tiefentladung: Ruhespannung ≈ 2,3 V
        c.icc = c.p.crate * Q; c.rprog = 1200 / c.icc;
        c.phase = (m === 'laden' || m === 'nachladen' || m === 'defekt') ? 'cc' : 'aus';
        c.schutz = m === 'nachladen' ? 'uv' : 'ok'; c.voll = false; c.geladen = 0; c.spitze = 0;
        c.usb = m === 'laden' || m === 'nachladen' || m === 'defekt';
        c.sUsb.g.setzen(c.usb); c.sLast.g.setzen(m === 'entladen'); c.sKurz.g.setzen(m === 'kurz');
        const tmax = m === 'entladen' ? 1.5 : m === 'kurz' ? 1 : Math.ceil((m === 'nachladen' ? 2.2 : 1.3) / c.p.crate + 0.5);
        c.speed = tmax * 3600 / 45;       // ganze Zeitachse in etwa 45 s
        if (tmax !== c.tmax) {
          c.tmax = tmax;
          for (const d of [c.dU, c.dI]) {
            d.o.xmax = tmax;
            const xt = []; for (let k = 0; k <= tmax; k += (tmax <= 2 ? 0.5 : 1)) xt.push([k, BT.T(String(k).replace('.', ','), String(k))]);
            const yt = d === c.dU ? [[2.5, '2,5'], [3, '3,0'], [3.5, '3,5'], [4, '4,0']].map(([v, t]) => [v, BT.T(t, t.replace(',', '.'))])
              : [[-1, '−1'], [-0.5, BT.T('−0,5', '−0.5')], [0, '0'], [0.5, BT.T('0,5', '0.5')], [1, '1']];
            d.achsen(xt, yt);
          }
        }
        BT.setText(c.rprogText, c.usb ? BT.fmt(c.rprog, 'Ω') : '');
        schritt(c, 0); bild(c);
        // Elektronenfluss passend zum Betriebsfall
        c.flussWeg = null; fluss(c);
      },
      update(c, dt) {
        const ende = c.th >= c.tmax;
        if (!ende) {
          const n = 20, hh = Math.min(dt * c.speed / 3600, c.tmax - c.th) / n;
          for (let k = 0; k < n; k++) schritt(c, hh);
        }
        const vorher = c.daten.length ? c.daten[c.daten.length - 1][0] : -1;
        if (c.th - vorher > c.tmax / 400 || !c.daten.length) c.daten.push([c.th, c.U, c.I]);
        c.dU.setze(c.lU, c.daten.map(d => [d[0], d[1]]));
        c.dI.setze(c.lI, c.daten.map(d => [d[0], d[2]]));
        c.dU.setzePunkt(c.pU, c.th, c.U); c.dI.setzePunkt(c.pI, c.th, c.I);
        const v = BT.vAusStrom(Math.abs(c.I), 0.05);
        for (const f of c.fluesse) { f.g.style.display = Math.abs(c.I) > 1e-4 ? '' : 'none'; f.setV(v); f.step(dt); }
        bild(c);
        c.anzeige(BT.T('Zeit (Zeitraffer)', 'Time (sped up)'), uhr(c.th));
        c.anzeige(BT.T('Lader', 'Charger'), c.phaseLang);
        c.anzeige(BT.T('Zellspannung', 'Cell voltage'), BT.fmt(c.U, 'V'), c.U > ULADE + 0.005 || c.U < 2.8);
        c.anzeige(BT.T('Strom', 'Current'), (c.I > 0 ? '+' : '') + BT.fmt(c.I, 'A'), Math.abs(c.I) > 2);
        c.anzeige(BT.T('Größter Strom seit Start', 'Peak current since start'), BT.fmt(c.spitze, 'A'), c.spitze > 2);
        c.anzeige(BT.T('Ladezustand', 'State of charge'), Math.round(BT.clamp(c.soc, 0, 1.1) * 100) + ' %', c.soc > 1 || c.soc < 0);
        c.anzeige(BT.T('Seit Start geladen', 'Charged since start'), Math.round(c.geladen * 1000) + ' mAh');
        c.anzeige(BT.T('Wärme in der Zelle I²·R_i', 'Heat in the cell I²·R_i'), BT.fmt(c.I * c.I * RI, 'W'), c.I * c.I * RI > 5);
        c.anzeige(BT.T('Schutzschaltung', 'Protection circuit'), c.schutzLang, c.schutz !== 'ok');
      },
    }],
  });

})();
