/* Bauteil: Sicherung */
(() => {
  const IN = 1;   // Nennstrom der Beispielsicherung
  BT.register({
    id: 'sicherung', name: 'Sicherung',
    kurz: 'Ein dünner Draht, der sich opfert: Bei Überstrom schmilzt er und trennt den Stromkreis.',
    suchwoerter: ['schmelzsicherung', 'feinsicherung', 'flink', 'träge', 'automat', 'überstrom'],
    symbol(svg) {
      BT.draht(svg, [[15, 50], [145, 50]]);
      BT.el(svg, 'rect', { x: 50, y: 36, width: 60, height: 28, class: 'symbol' });
      BT.el(svg, 'line', { x1: 50, y1: 50, x2: 110, y2: 50, class: 'draht' });   // Schmelzleiter durch das Rechteck (DIN EN 60617)
    },
    abschnitte: {
      aufbau: `
        <p>Die klassische <b>Feinsicherung</b> ist ein Glasröhrchen von 5 × 20 mm mit zwei Metallkappen; dazwischen spannt sich der <b>Schmelzleiter</b> aus einer dünnen Legierung. Träge Typen tragen zusätzlich eine kleine Feder oder eine Lotperle, die den Draht erst nach längerer Überlast trennt.</p>
        <table>
          <tr><th>Bauform</th><th>Einsatz</th></tr>
          <tr><td>Feinsicherung 5 × 20 mm (Glas oder Keramik)</td><td>Geräte, Netzteile; Keramik bei höherem Schaltvermögen</td></tr>
          <tr><td>SMD-Sicherung</td><td>auf Platinen, oft nur wenige hundert Milliampere</td></tr>
          <tr><td>Kfz-Flachsicherung</td><td>Fahrzeuge, farbcodiert nach Stromstärke</td></tr>
          <tr><td>Leitungsschutzschalter (Automat)</td><td>Hausinstallation, wieder einschaltbar</td></tr>
          <tr><td>PTC (rückstellend)</td><td>elektronische Alternative, siehe Bauteil „PTC-Kaltleiter“</td></tr>
        </table>
        <p>Aufgedruckt sind Nennstrom, Nennspannung und die <b>Charakteristik</b>: <b>F</b> (<i>fast</i>) für flink, <b>T</b> (<i>time lag</i>) für träge, dazu M, FF und TT für sehr flinke bzw. sehr träge Typen.</p>`,
      funktion: `
        <p>Der Schmelzleiter ist bewusst der dünnste Punkt der Leitung. Fließt Strom, erwärmt er sich mit P = I²·R. Beim Nennstrom gibt er die Wärme noch ab; bei Überlast steigt die Temperatur bis zum Schmelzpunkt – der Draht reißt, ein kurzer Lichtbogen entsteht und erlischt.</p>
        <p>Wichtig: Eine Sicherung löst <b>nicht</b> genau beim Nennstrom aus. Üblich ist, dass sie den Nennstrom dauerhaft trägt, beim 1,5-Fachen in Minuten und beim Mehrfachen in Millisekunden auslöst. Je größer der Überstrom, desto schneller – diesen Zusammenhang beschreibt die <b>Auslösekennlinie</b>.</p>
        <p>Zwei weitere Kennwerte zählen:</p>
        <ul>
          <li><b>I²t-Wert</b>: Maß für die durchgelassene Energie. Empfindliche Halbleiter brauchen eine Sicherung mit kleinem I²t.</li>
          <li><b>Schaltvermögen</b>: der größte Kurzschlussstrom, den die Sicherung sicher abschalten kann, ohne zu platzen. Glas kann weniger als Keramik mit Sandfüllung.</li>
        </ul>
        <p class="merke">Niemals eine Sicherung „stärker“ ersetzen oder überbrücken. Sie schützt nicht das Gerät, sondern verhindert Brände – sie muss zur Leitung passen, nicht zum Wunsch nach Ruhe.</p>`,
      formeln: `
        <span class="formel">P = I² · R &nbsp;&nbsp; (Erwärmung des Schmelzleiters)</span>
        <span class="formel">I²t = ∫ i² dt &nbsp;&nbsp; (durchgelassene Energie bis zum Abschalten)</span>
        <span class="formel">Faustregel: Auslösezeit ~ 1 / (I/I<sub>N</sub>)² &nbsp;&nbsp; – doppelter Strom, etwa ein Viertel der Zeit</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Nennstrom I<sub>N</sub></td><td>Dauerstrom ohne Auslösen</td><td>32 mA … 20 A</td></tr>
          <tr><td>Nennspannung</td><td>bis hierhin erlischt der Lichtbogen sicher</td><td>250 V (Feinsicherung)</td></tr>
          <tr><td>Charakteristik</td><td>F = flink, T = träge</td><td>T bei Trafos und Motoren</td></tr>
          <tr><td>Schaltvermögen</td><td>größter beherrschbarer Kurzschlussstrom</td><td>35 A … 1500 A</td></tr>
          <tr><td>I²t</td><td>Durchlassenergie</td><td>A²s, im Datenblatt angegeben</td></tr>
        </table>
        <p class="klein">Richtwerte; der genaue Wert steht im Datenblatt des Herstellers.</p>`,
      anwendungen: `
        <ul>
          <li><b>Netzeingang</b> jedes Geräts, direkt hinter dem Stecker</li>
          <li><b>Schutz einzelner Baugruppen</b> auf der Platine</li>
          <li><b>Fahrzeuge</b>: ein Sicherungskasten je Stromkreis</li>
          <li><b>Hausinstallation</b>: Leitungsschutzschalter schützen die Leitungen in der Wand</li>
          <li><b>Absicherung von Varistoren und Akkus</b>, die im Fehlerfall niederohmig werden</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Varistor:</b> Pflichtpaar am Netzeingang – der Varistor fängt Spitzen ab, die Sicherung trennt ihn ab, wenn er am Ende leitend wird.</li>
          <li><b>Mit Transformator:</b> Beim Einschalten fließt kurz ein Vielfaches des Nennstroms, deshalb gehört hier eine <b>träge</b> Sicherung hin.</li>
          <li><b>Mit Elko:</b> Große Kondensatoren verursachen beim Einschalten ebenfalls Stromspitzen; ein NTC als Einschaltstrombegrenzer entlastet die Sicherung.</li>
          <li><b>Mit PTC:</b> Die rückstellende Variante für Kleinspannung; die Schmelzsicherung bleibt dort, wo es wirklich um Brandschutz geht.</li>
          <li><b>Mit Diode:</b> Eine Diode als Verpolungsschutz zusammen mit der Sicherung – bei falscher Polung wird die Sicherung gezielt geopfert.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Überstrom: wann die Sicherung auslöst',
      beschreibung: 'Erhöhe den Strom über den Nennwert von 1 A. Der Schmelzleiter erwärmt sich; je größer der Überstrom, desto schneller schmilzt er. Flink und träge unterscheiden sich deutlich.',
      viewBox: '0 0 800 500',
      regler: [
        { id: 'I', label: 'Strom im Stromkreis', min: 0, max: 6, schritt: 0.05, wert: 0.8, einheit: 'A' },
        { id: 'art', label: 'Charakteristik', typ: 'auswahl', wert: 'F', optionen: [['F', 'F – flink'], ['T', 'T – träge']] },
        { id: 'neu', label: 'Neue Sicherung', typ: 'knopf', text: 'Einsetzen' },
      ],
      setup(c) {
        const s = c.svg; c.waerme = 0; c.heil = true; c.zeit = 0;
        BT.zweipol(s, 'bat', 80, 130, 80, 290, { hilfeText: BT.T('Speist den Stromkreis.', 'Feeds the circuit.') });
        BT.text(s, 44, 215, '12 V', 'beschr');
        BT.draht(s, [[80, 130], [80, 80], [250, 80]]);
        // Sicherung als Glasröhrchen
        BT.el(s, 'rect', { x: 250, y: 50, width: 180, height: 60, rx: 12, class: 'glas' });
        BT.el(s, 'rect', { x: 250, y: 50, width: 26, height: 60, rx: 8, class: 'metall' });
        BT.el(s, 'rect', { x: 404, y: 50, width: 26, height: 60, rx: 8, class: 'metall' });
        c.draht = BT.el(s, 'path', { d: 'M 276 80 L 404 80', class: 'draht', style: 'stroke-width:4' });
        c.lichtbogen = BT.el(s, 'path', { d: 'M 320 80 l 10 -14 l -4 14 l 12 -10', class: 'funke deko', opacity: 0, style: 'stroke:#facc15;stroke-width:3;fill:none' });
        BT.hilfe(BT.treffer(s, 245, 45, 190, 70), BT.T('Feinsicherung 1 A', 'Fuse 1 A'),
          () => BT.T(`Glasröhrchen 5 × 20 mm, Nennstrom 1 A, Charakteristik ${c.p.art}. Zustand: ${c.heil ? 'heil' : 'durchgebrannt'}. Temperatur des Schmelzleiters: ${Math.round(c.waerme * 100)} % bis zum Schmelzpunkt.`,
            `Glass tube 5 × 20 mm, rated current 1 A, characteristic ${c.p.art}. State: ${c.heil ? 'intact' : 'blown'}. Temperature of the fuse wire: ${Math.round(c.waerme * 100)} % of the melting point.`));
        BT.text(s, 340, 132, BT.T('1 A, 250 V', '1 A, 250 V'), 'klein-beschr');
        BT.draht(s, [[430, 80], [620, 80], [620, 140]]);
        c.glow = BT.el(s, 'circle', { cx: 620, cy: 200, r: 28, class: 'deko' });
        BT.zweipol(s, 'lampe', 620, 140, 620, 260, { halb: 32, hilfe: [BT.T('Verbraucher', 'Load'), ''],
          hilfeText: () => BT.T(`Zieht gerade ${BT.fmt(c.heil ? c.p.I : 0, 'A')}.`, `Currently draws ${BT.fmt(c.heil ? c.p.I : 0, 'A')}.`) });
        BT.draht(s, [[620, 260], [620, 300], [80, 300], [80, 290]]);
        c.f = new BT.Fluss(s, 'M80,290 L80,300 L620,300 L620,260 L620,140 L620,80 L430,80 L276,80 L80,80 L80,130', 30);
        // Wärmebalken
        BT.el(s, 'rect', { x: 250, y: 170, width: 180, height: 22, rx: 11, class: 'graph-flaeche' });
        c.balken = BT.el(s, 'rect', { x: 250, y: 170, width: 0, height: 22, rx: 11, style: 'fill:#ef4444' });
        BT.text(s, 340, 162, BT.T('Erwärmung des Schmelzleiters', 'Heating of the fuse wire'), 'klein-beschr');
        c.zustand = BT.text(s, 340, 215, '', 'beschr');
        c.kl = new BT.Kennlinie(s, { x: 150, y: 340, b: 500, h: 130, xmin: 1, xmax: 6, ymin: 0, ymax: 10,
          xname: BT.T('Strom / Nennstrom', 'current / rated current'), yname: BT.T('Zeit in s', 'time in s'),
          titel: BT.T('Auslösekennlinie', 'Trip curve'), fn: () => 0 });
      },
      aenderung(c, was) {
        if (was === 'neu') { c.heil = true; c.waerme = 0; c.zeit = 0; }
        const k = c.p.art === 'T' ? 4 : 1;
        c.kl.setFn(x => BT.clamp(k / Math.max(x * x - 1, 0.02), 0, 10));
      },
      update(c, dt) {
        const I = c.heil ? c.p.I : 0;
        const k = c.p.art === 'T' ? 4 : 1;
        // Erwärmung: Zufuhr ~ I², Abfuhr ~ Temperatur
        c.waerme = BT.clamp(c.waerme + (I * I / (IN * IN) - 1 - c.waerme) / k * dt, 0, 1.2);
        if (c.waerme >= 1 && c.heil) { c.heil = false; c.zeit = c.t; }
        c.draht.setAttribute('d', c.heil ? 'M 276 80 L 404 80' : 'M 276 80 L 326 80 M 354 80 L 404 80');
        c.draht.style.stroke = c.heil ? `rgb(${Math.round(203 + 36 * c.waerme)},${Math.round(213 - 150 * c.waerme)},${Math.round(225 - 180 * c.waerme)})` : 'var(--gedimmt)';
        c.lichtbogen.setAttribute('opacity', !c.heil && c.t - c.zeit < 0.5 ? 1 : 0);
        c.balken.setAttribute('width', (180 * BT.clamp(c.waerme, 0, 1)).toFixed(1));
        BT.leuchte(c.glow, [250, 204, 21], c.heil ? BT.clamp(I / IN, 0, 1) : 0);
        c.glow.style.opacity = c.heil && I > 0.05 ? 1 : 0;
        c.f.setV(BT.vAusStrom(I, 0.05));
        c.f.step(dt);
        c.kl.setPunkt(Math.max(c.p.I / IN, 1), BT.clamp(k / Math.max((c.p.I / IN) ** 2 - 1, 0.02), 0, 10));
        BT.setText(c.zustand, c.heil ? BT.T('Sicherung heil', 'fuse intact') : BT.T('Sicherung durchgebrannt – Stromkreis getrennt', 'fuse blown – circuit interrupted'));
        c.anzeige(BT.T('Strom', 'Current'), BT.fmt(I, 'A'), c.p.I > IN);
        c.anzeige(BT.T('Vielfaches des Nennstroms', 'Multiple of rated current'), (c.p.I / IN).toFixed(2).replace('.', BT.T(',', '.')) + ' ×');
        c.anzeige(BT.T('Erwärmung', 'Heating'), Math.round(BT.clamp(c.waerme, 0, 1) * 100) + ' %', c.waerme > 0.8);
        c.anzeige(BT.T('Zustand', 'State'), c.heil ? BT.T('heil', 'intact') : BT.T('durchgebrannt', 'blown'), !c.heil);
        c.anzeige(BT.T('Charakteristik', 'Characteristic'), c.p.art === 'T' ? BT.T('T – träge', 'T – time lag') : BT.T('F – flink', 'F – fast'));
      },
    }],
  });
})();
