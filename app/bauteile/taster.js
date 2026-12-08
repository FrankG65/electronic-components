/* Bauteil: Schalter und Taster */
(() => {
  /* ---------- Lokales Schaltzeichen: Kontakt nach DIN EN 60617-7, senkrecht gezeichnet ----------
   * art: 'NO' Schließer, 'NC' Öffner, 'CO' Wechsler (Umschalter).
   * Bezug: x und Mitte m; Anschlüsse bei m − L (oben) und m + L (unten).
   * Unten liegt immer die Wurzel des Schaltglieds (gemeinsamer Anschluss), oben die festen Kontakte.
   * betaetigung: 'druck' (Taster: Druckknopf-Zeichen, kehrt selbsttätig zurück) oder 'hand' (Schalter, rastend).
   * Liefert { g, unten, no, nc, setzen(anteil 0…1) } – setzen bewegt Schaltglied und Betätigung. */
  const H = 30;   // halbe Länge des Schaltglieds
  function kontakt(s, x, m, art, opt = {}) {
    const L = opt.L || 80;
    const g = BT.el(s, 'g', { class: 'sym-kontakt' });
    const aus = { g, unten: [x, m + L] };
    const linie = (x1, y1, x2, y2, k = 'draht') => BT.el(g, 'line', { x1, y1, x2, y2, class: k });
    linie(x, m + L, x, m + H);                                   // Zuleitung zur Wurzel
    let ruhe, betaetigt;                                          // Spitze des Schaltglieds
    if (art === 'NO') {
      aus.no = [x, m - L];
      linie(x, m - L, x, m - H);
      ruhe = [x - 18, m - H - 2]; betaetigt = [x, m - H];
    } else if (art === 'NC') {
      aus.nc = [x, m - L];
      linie(x, m - L, x, m - H); linie(x, m - H, x + 18, m - H);   // Haken des Öffners
      ruhe = [x + 18, m - H - 4]; betaetigt = [x - 14, m - H - 2];
    } else {
      aus.no = [x - 20, m - L]; aus.nc = [x + 20, m - L];
      linie(x - 20, m - L, x - 20, m - H);
      linie(x + 20, m - L, x + 20, m - H); linie(x + 20, m - H, x + 8, m - H);
      ruhe = [x + 16, m - H - 4]; betaetigt = [x - 22, m - H - 4];
    }
    const glied = linie(x, m + H, ruhe[0], ruhe[1], 'draht dick');   // Schaltglied etwas kräftiger, damit es auch geschlossen erkennbar bleibt
    // Betätigung: gestrichelte Wirkverbindung nach links, am Ende das Betätigungszeichen
    const xa = x - (opt.weg || 80);
    const wirk = BT.el(g, 'line', { x1: x, y1: m, x2: xa, y2: m, class: 'draht duenn', 'stroke-dasharray': '5 4' });
    const knopf = BT.el(g, 'g');
    if ((opt.betaetigung || 'druck') === 'druck') {
      // Druckknopf (DIN EN 60617-2, 02-13-05): eckige Klammer
      BT.el(knopf, 'path', { d: `M ${xa - 7} ${m - 9} L ${xa} ${m - 9} L ${xa} ${m + 9} L ${xa - 7} ${m + 9}`, class: 'draht', fill: 'none' });
    } else {
      // Handbetätigung allgemein (02-13-01): kurzer Querstrich
      BT.el(knopf, 'line', { x1: xa, y1: m - 9, x2: xa, y2: m + 9, class: 'draht' });
    }
    const punkte = [aus.unten, aus.no, aus.nc].filter(Boolean);
    for (const p of punkte) BT.anschluss(g, p[0], p[1]);
    BT.treffer(g, xa - 10, m - L + 10, x - xa + 46, 2 * L - 20);
    if (opt.titel) BT.hilfe(g, opt.titel, opt.hilfeText || '');
    const xBei = (sp) => x + (sp[0] - x) * H / (m + H - sp[1]);   // Schaltglied auf Höhe m
    aus.setzen = (a) => {
      const sx = BT.lerp(ruhe[0], betaetigt[0], a), sy = BT.lerp(ruhe[1], betaetigt[1], a);
      glied.setAttribute('x2', sx.toFixed(1)); glied.setAttribute('y2', sy.toFixed(1));
      const xm = xBei([sx, sy]);
      wirk.setAttribute('x1', xm.toFixed(1));
      const schub = xm - xBei(ruhe);
      wirk.setAttribute('x2', (xa + schub).toFixed(1));
      knopf.setAttribute('transform', `translate(${schub.toFixed(1)},0)`);
    };
    aus.setzen(0);
    return aus;
  }

  const ARTNAME = {
    NO: BT.T('Schließer (NO)', 'Make contact (NO)'),
    NC: BT.T('Öffner (NC)', 'Break contact (NC)'),
    CO: BT.T('Wechsler (CO)', 'Changeover contact (CO)'),
  };

  // Prell-Animation
  const PER = 0.12, T_DRUECK = 0.01, T_LOS = 0.07, ZEITLUPE = 25, U = 5;
  const RP = 10000, RRC = 10000, VT_PLUS = 3.0, VT_MINUS = 1.8, DT = 2e-5;

  /** Zeitpunkte, an denen ein prellender Kontakt umschaltet: Liste [Zeit, geschlossen]. */
  function prellFolge(t0, dauer, endZu) {
    const ev = [[t0, endZu]];
    if (dauer <= 0) return ev;
    const n = 3 + Math.floor(Math.random() * 4), slot = dauer / n;
    for (let k = 0; k < n; k++) {
      const f = 0.25 + 0.45 * k / n, w = (1 - f) * (0.35 + 0.45 * Math.random());
      ev.push([t0 + k * slot + slot * f, !endZu]);
      ev.push([t0 + k * slot + slot * (f + w), endZu]);
    }
    return ev;
  }

  BT.register({
    id: 'taster',
    name: 'Schalter und Taster',
    kurz: 'Mechanische Kontakte, die einen Stromkreis von Hand schließen oder öffnen – rastend als Schalter, federnd als Taster.',
    suchwoerter: ['schalter', 'taster', 'drucktaster', 'kippschalter', 'schließer', 'öffner', 'wechsler', 'umschalter', 'prellen', 'entprellen', 'pull-up', 'pull-down', 'schmitt-trigger', 'button', 'switch'],
    symbol(svg) {
      // Schließer mit Druckknopf (Taster) nach DIN EN 60617
      BT.draht(svg, [[100, 92], [100, 66]]);
      BT.el(svg, 'line', { x1: 100, y1: 66, x2: 84, y2: 30, class: 'draht' });
      BT.draht(svg, [[100, 8], [100, 32]]);
      BT.el(svg, 'line', { x1: 92, y1: 48, x2: 48, y2: 48, class: 'draht duenn', 'stroke-dasharray': '5 4' });
      BT.el(svg, 'path', { d: 'M 41 39 L 48 39 L 48 57 L 41 57', class: 'draht', fill: 'none' });
    },
    abschnitte: {
      aufbau: `
        <p>Jeder Schalter und jeder Taster enthält dieselben Grundteile:</p>
        <ul>
          <li><b>Kontakte</b> aus gut leitendem, abbrandfestem Metall – meist Silber oder Silberlegierungen (AgNi, AgSnO₂), bei kleinen Signalströmen auch vergoldet. Ein Kontakt ist fest, der andere sitzt auf einer beweglichen <b>Kontaktfeder</b> (dem Schaltglied).</li>
          <li>Eine <b>Betätigung</b>: Druckknopf, Wippe, Kipphebel, Schiebeknopf oder Drehknopf.</li>
          <li>Eine <b>Feder</b>, die die Kontakte zusammendrückt oder zurückholt, und bei rastenden Schaltern eine <b>Rastung</b>, die die Stellung festhält.</li>
          <li>Ein isolierendes <b>Gehäuse</b> mit Anschlüssen (Lötstifte, Schraub- oder Steckklemmen).</li>
        </ul>
        <p><b>Taster</b> und <b>Schalter</b> unterscheiden sich nur in der Mechanik: Ein <b>Taster</b> kehrt nach dem Loslassen von selbst in die Ruhelage zurück (Klingelknopf, Tastaturtaste). Ein <b>Schalter</b> rastet ein und bleibt in seiner Stellung, bis er erneut betätigt wird (Lichtschalter, Kippschalter).</p>
        <p>Nach der Wirkung der Kontakte unterscheidet man drei Grundformen:</p>
        <table>
          <tr><th>Kontaktart</th><th>Ruhelage</th><th>Betätigt</th><th>Kürzel</th></tr>
          <tr><td><b>Schließer</b></td><td>offen</td><td>geschlossen</td><td>NO (<i>normally open</i>), Arbeitskontakt</td></tr>
          <tr><td><b>Öffner</b></td><td>geschlossen</td><td>offen</td><td>NC (<i>normally closed</i>), Ruhekontakt</td></tr>
          <tr><td><b>Wechsler</b> (Umschalter)</td><td>gemeinsamer Anschluss mit NC verbunden</td><td>gemeinsamer Anschluss mit NO verbunden</td><td>CO (<i>changeover</i>), COM/NO/NC</td></tr>
        </table>
        <p>Ein Schalter kann mehrere Kontakte gleichzeitig betätigen. Die englischen Kurzbezeichnungen sind auch bei uns üblich: <b>SPST</b> (ein Pol, ein Schaltweg – einfacher Ein/Aus), <b>SPDT</b> (ein Pol, Wechsler), <b>DPDT</b> (zwei Wechsler, z.&nbsp;B. zum Umpolen eines Motors).</p>
        <p><b>Schaltzeichen nach DIN EN 60617-7:</b> Der Kontakt wird immer in der <b>Ruhelage</b> gezeichnet, also unbetätigt. Der schräge Strich ist das Schaltglied. Beim Schließer steht es offen, beim Öffner liegt es an einem kleinen Haken an, beim Wechsler liegt es am Öffnerkontakt und geht beim Betätigen zum Schließerkontakt. Eine gestrichelte Linie verbindet das Schaltglied mit dem Zeichen für die Betätigung: Die <b>eckige Klammer</b> steht für Betätigung durch Drücken mit selbsttätiger Rückstellung (Taster), ein einfacher <b>Querstrich</b> für Handbetätigung allgemein.</p>`,
      funktion: `
        <p>Wird der Taster gedrückt, berühren sich die Kontaktflächen, und Strom kann fließen. Der Widerstand an der Berührstelle heißt <b>Kontaktwiderstand</b>; er liegt bei guten Kontakten bei 10 … 100 mΩ. Er hängt von der Andruckkraft und von der Oberfläche ab: Oxid- und Fremdschichten erhöhen ihn. Deshalb brauchen Silberkontakte eine gewisse Mindestlast, die die Schicht „durchschlägt“ – für sehr kleine Signalströme nimmt man vergoldete Kontakte.</p>
        <p><b>Prellen:</b> Metallkontakte sind federnd. Treffen sie aufeinander, springen sie mehrmals kurz zurück, bevor sie sicher aufliegen – wie ein Ball, der auf dem Boden aufschlägt. In dieser <b>Prellzeit</b> (typisch 0,5 … 10 ms) schaltet der Kontakt viele Male an und aus. Eine Lampe merkt davon nichts, ein <a href="#mikrocontroller">Mikrocontroller</a> oder ein <a href="#zaehler">Zähler</a> aber schon: Er ist schnell genug, um jedes einzelne Prellen als eigenen Tastendruck zu zählen.</p>
        <p><b>Entprellen</b> heißt, aus dem zappeligen Signal einen einzigen sauberen Wechsel zu machen:</p>
        <ul>
          <li><b>RC-Glied mit Schmitt-Trigger:</b> Ein <a href="#widerstand">Widerstand</a> und ein <a href="#kondensator">Kondensator</a> glätten das Signal; die Spannung am Kondensator ändert sich so langsam, dass die kurzen Prellimpulse sie kaum bewegen. Ein Schmitt-Trigger mit zwei Schaltschwellen (Hysterese) macht daraus wieder eine saubere Flanke.</li>
          <li><b>Software:</b> Der Mikrocontroller übernimmt einen neuen Zustand erst, wenn der Eingang eine Wartezeit lang (z.&nbsp;B. 10 … 20 ms) ununterbrochen gleich geblieben ist.</li>
          <li><b>Wechsler mit Flipflop:</b> Ein Wechsler setzt bzw. löscht ein <a href="#flipflop">RS-Flipflop</a>. Das Prellen am einen Kontakt ändert nichts, weil das Schaltglied den anderen Kontakt nicht mehr erreicht.</li>
        </ul>
        <p><b>Pull-up und Pull-down:</b> Ein offener Taster liefert keine Spannung, ein Logikeingang würde dann „in der Luft hängen“ und zufällig 0 oder 1 lesen. Ein Widerstand legt ihn deshalb fest: Beim <b>Pull-up</b> zieht er den Eingang auf die Betriebsspannung, der Taster schaltet nach Masse (gedrückt = 0, „low-aktiv“). Beim <b>Pull-down</b> zieht er ihn auf Masse, der Taster schaltet zur Betriebsspannung (gedrückt = 1).</p>
        <p class="merke">Schalter rasten, Taster federn zurück. Jeder mechanische Kontakt prellt – an einem schnellen Digitaleingang muss er deshalb entprellt werden, und ein offener Eingang braucht immer einen Pull-up- oder Pull-down-Widerstand.</p>`,
      formeln: `
        <span class="formel">τ = R · C &nbsp;&nbsp; (Zeitkonstante des Entprell-Glieds)</span>
        <span class="formel">u<sub>C</sub>(t) = U · e<sup>−t/τ</sup> &nbsp;&nbsp; (Entladen beim Drücken, Pull-up-Schaltung)</span>
        <span class="formel">t<sub>Schwelle</sub> = τ · ln(U / U<sub>T−</sub>) &nbsp;&nbsp; (Verzögerung, bis der Schmitt-Trigger umschaltet)</span>
        <span class="formel">I = U / R<sub>P</sub> &nbsp;&nbsp; (Strom durch den gedrückten Taster)</span>
        <p>Faustregel: τ sollte deutlich größer als die Prellzeit sein, aber klein genug, dass die Verzögerung nicht stört – meist 5 … 20 ms. In der Animation: U = 5 V, R<sub>P</sub> = 10 kΩ, R = 10 kΩ, Schmitt-Trigger mit U<sub>T+</sub> = 3,0 V und U<sub>T−</sub> = 1,8 V. Beim Drücken entlädt sich C nur über R, beim Loslassen lädt er sich über R<sub>P</sub> + R – also doppelt so langsam.</p>
        <table>
          <tr><th>Kennwert</th><th>Kurztaster für Leiterplatten (6 × 6 mm)</th><th>Kippschalter</th><th>Mikroschalter</th></tr>
          <tr><td>Schaltstrom / -spannung</td><td>50 mA / 12 V DC</td><td>3 … 10 A / 250 V AC</td><td>5 … 16 A / 250 V AC</td></tr>
          <tr><td>Kontaktwiderstand</td><td>≤ 100 mΩ</td><td>≤ 10 … 20 mΩ</td><td>≤ 15 … 30 mΩ</td></tr>
          <tr><td>Isolationswiderstand</td><td>≥ 100 MΩ</td><td>≥ 1 GΩ</td><td>≥ 100 MΩ</td></tr>
          <tr><td>Prellzeit</td><td>≤ 5 ms</td><td>≤ 10 ms</td><td>≤ 2 … 5 ms</td></tr>
          <tr><td>Mechanische Lebensdauer</td><td>100 000 … 1 Mio. Betätigungen</td><td>30 000 … 100 000</td><td>1 … 50 Mio.</td></tr>
          <tr><td>Betätigungskraft</td><td>1,6 … 2,5 N</td><td>–</td><td>0,5 … 3 N</td></tr>
        </table>
        <p class="klein">Richtwerte typischer Bauformen. Die elektrische Lebensdauer unter Nennlast ist kleiner als die mechanische, weil jeder Schaltfunke etwas Kontaktmaterial abträgt.</p>`,
      anwendungen: `
        <ul>
          <li><b>Bedienung von Geräten:</b> Tastaturen, Fernbedienungen, Bedienfelder, Lichtschalter, Netzschalter</li>
          <li><b>Eingaben an Mikrocontrollern:</b> Taster mit internem Pull-up-Widerstand, Entprellung per Software</li>
          <li><b>Endschalter und Mikroschalter:</b> melden, dass eine Tür zu ist oder ein Schlitten am Anschlag steht (Drucker, 3D-Drucker, Aufzug)</li>
          <li><b>Not-Halt:</b> Öffner mit Zwangsöffnung – bei Drahtbruch oder Kontaktverschweißen wird trotzdem sicher abgeschaltet</li>
          <li><b>Wechselschaltung</b> im Treppenhaus: zwei Wechsler schalten eine Lampe von zwei Stellen</li>
          <li><b>DIP-Schalter und Kodierschalter</b> zum Einstellen von Adressen und Optionen auf Leiterplatten</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> als Pull-up oder Pull-down unverzichtbar, sonst ist der Eingang bei offenem Taster undefiniert.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> bildet zusammen mit einem Widerstand das RC-Glied zum Entprellen.</li>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> Interne Pull-ups lassen sich per Software zuschalten; das Entprellen erledigt meist ein Zeitgeber im Programm.</li>
          <li><b>Mit <a href="#flipflop">Flipflop</a> und <a href="#zaehler">Zähler</a>:</b> reagieren auf jede Flanke – ein ungefilterter Taster zählt dann mehrfach.</li>
          <li><b>Mit <a href="#relais">Relais</a>:</b> Ein kleiner Taster schaltet die Relaisspule, das Relais den großen Laststrom.</li>
          <li><b>Mit <a href="#spule">Spule</a> oder Motor:</b> Beim Öffnen induktiver Lasten entsteht ein Abschaltfunke, der die Kontakte abbrennt – dagegen helfen Freilaufdiode oder RC-Löschglied.</li>
          <li><b>Mit <a href="#led">LED</a>:</b> beleuchtete Taster haben eine LED im Knopf mit eigenen Anschlüssen; sie braucht ihren Vorwiderstand.</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Schließer, Öffner und Wechsler – als Taster und als Schalter',
        beschreibung: 'Wähle Kontaktart und Bauart und betätige den Kontakt mit dem Knopf. Ein Taster springt nach dem Loslassen von selbst zurück, ein Schalter bleibt in seiner Stellung. Die Schaltzeichen zeigen immer die Ruhelage – in der Animation bewegt sich das Schaltglied mit.',
        viewBox: '0 0 800 420',
        regler: [
          { id: 'art', label: 'Kontaktart', typ: 'auswahl', wert: 'NO', optionen: [['NO', 'Schließer (NO)'], ['NC', 'Öffner (NC)'], ['CO', 'Wechsler (CO)']] },
          { id: 'bauart', label: 'Bauart', typ: 'auswahl', wert: 'taster', optionen: [['taster', 'Taster (federt zurück)'], ['schalter', 'Schalter (rastet ein)']] },
          { id: 'druck', label: 'Betätigen', typ: 'knopf', text: 'drücken' },
        ],
        setup(c) {
          c.betaetigt = false; c.los = 0; c.pos = 0; c.netz = null;
          BT.text(c.svg, 600, 380, BT.T('Schaltzeichen in Ruhelage, Schaltglied bewegt sich mit', 'Symbol in rest position, the contact blade moves with it'), 'klein-beschr');
          c.zustand = BT.text(c.svg, 600, 170, '', 'beschr');
          c.zustand2 = BT.text(c.svg, 600, 196, '', 'klein-beschr');
          c.zustand3 = BT.text(c.svg, 600, 222, '', 'klein-beschr');
        },
        aenderung(c, was) {
          if (was === 'druck') {
            if (c.p.bauart === 'taster') { c.betaetigt = true; c.los = c.t + 1.2; }
            else c.betaetigt = !c.betaetigt;
            return;
          }
          c.betaetigt = false; c.pos = 0;                 // neue Kontakt- oder Bauart: in Ruhelage neu zeichnen
          if (c.netz) c.netz.remove();
          const s = c.netz = BT.el(c.svg, 'g');
          const art = c.p.art, x = 380, m = 250;
          BT.zweipol(s, 'bat', 100, 300, 100, 140, { hilfeText: BT.T('Batterie 4,5 V. Pluspol (langer Strich) unten, Minuspol oben.', 'Battery 4.5 V. Positive terminal (long line) at the bottom, negative terminal at the top.') });
          BT.text(s, 76, 226, '4,5 V', 'beschr', 'end');
          BT.draht(s, [[100, 300], [100, 370], [x, 370], [x, 330]]);
          const taster = c.p.bauart === 'taster';
          c.k = kontakt(s, x, m, art, { betaetigung: taster ? 'druck' : 'hand', weg: 90,
            titel: ARTNAME[art], hilfeText: () => {
              const zu = c.pos > 0.5;
              const lage = zu ? BT.T('betätigt', 'actuated') : BT.T('in Ruhelage', 'at rest');
              const was = art === 'NO' ? (zu ? BT.T('Der Kontakt ist geschlossen.', 'The contact is closed.') : BT.T('Der Kontakt ist offen.', 'The contact is open.'))
                : art === 'NC' ? (zu ? BT.T('Der Kontakt ist offen.', 'The contact is open.') : BT.T('Der Kontakt ist geschlossen.', 'The contact is closed.'))
                  : (zu ? BT.T('Der gemeinsame Anschluss ist mit dem Schließerkontakt (links) verbunden.', 'The common terminal is connected to the make contact (left).')
                    : BT.T('Der gemeinsame Anschluss ist mit dem Öffnerkontakt (rechts) verbunden.', 'The common terminal is connected to the break contact (right).'));
              const bet = taster ? BT.T('Druckknopf (eckige Klammer): federt selbsttätig zurück.', 'Push button (square bracket): springs back by itself.')
                : BT.T('Handbetätigung (Querstrich): bleibt in seiner Stellung.', 'Manual actuation (bar): stays in its position.');
              return BT.T(`Gerade ${lage}. ${was} ${bet}`, `Currently ${lage}. ${was} ${bet}`);
            } });
          BT.text(s, x + 40, m + 5, ARTNAME[art], 'beschr', 'start');
          BT.text(s, x - 90, m + 34, taster ? BT.T('Druckknopf', 'push button') : BT.T('Handbetätigung', 'manual actuator'), 'klein-beschr');
          const lampe = (y, titel, text) => {
            const glow = BT.el(s, 'circle', { cx: 240, cy: y, r: 15, class: 'deko' });
            BT.zweipol(s, 'lampe', 280, y, 200, y, { halb: 22, hilfe: [titel, ''], hilfeText: text });
            return glow;
          };
          c.glows = [];
          if (art === 'CO') {
            BT.draht(s, [[100, 140], [100, 100]]);
            BT.knoten(s, 100, 100);
            BT.draht(s, [c.k.no, [x - 20, 100], [280, 100]]);
            BT.draht(s, [[200, 100], [100, 100]]);
            BT.draht(s, [c.k.nc, [x + 20, 40], [280, 40]]);
            BT.draht(s, [[200, 40], [100, 40], [100, 100]]);
            c.glows.push(lampe(100, BT.T('Lampe am Schließerkontakt', 'Lamp on the make contact'), () => BT.T(`Leuchtet nur, solange der Wechsler betätigt ist – gerade ${c.pos > 0.5 ? 'an' : 'aus'}.`, `Lights only while the changeover contact is actuated – currently ${c.pos > 0.5 ? 'on' : 'off'}.`)));
            c.glows.push(lampe(40, BT.T('Lampe am Öffnerkontakt', 'Lamp on the break contact'), () => BT.T(`Leuchtet in der Ruhelage – gerade ${c.pos > 0.5 ? 'aus' : 'an'}.`, `Lights in the rest position – currently ${c.pos > 0.5 ? 'off' : 'on'}.`)));
            BT.text(s, 240, 132, BT.T('Lampe 1 (NO)', 'lamp 1 (NO)'), 'klein-beschr');
            BT.text(s, 240, 72, BT.T('Lampe 2 (NC)', 'lamp 2 (NC)'), 'klein-beschr');
            c.fluss = [new BT.Fluss(s, `M100,140 L100,100 L200,100 L280,100 L${x - 20},100 L${x - 20},170 L${x},330 L${x},370 L100,370 L100,300`, 26),
              new BT.Fluss(s, `M100,140 L100,100 L100,40 L200,40 L280,40 L${x + 20},40 L${x + 20},170 L${x},330 L${x},370 L100,370 L100,300`, 30)];
          } else {
            const oben = art === 'NO' ? c.k.no : c.k.nc;
            BT.draht(s, [oben, [x, 100], [280, 100]]);
            BT.draht(s, [[200, 100], [100, 100], [100, 140]]);
            c.glows.push(lampe(100, BT.T('Lampe', 'Lamp'), () => BT.T(`Gerade ${c.leuchtet ? 'an' : 'aus'}. ${art === 'NO' ? 'Am Schließer leuchtet sie, solange betätigt ist.' : 'Am Öffner leuchtet sie in der Ruhelage und geht beim Betätigen aus.'}`,
              `Currently ${c.leuchtet ? 'on' : 'off'}. ${art === 'NO' ? 'With a make contact it lights while the contact is actuated.' : 'With a break contact it lights at rest and goes out when actuated.'}`)));
            BT.text(s, 240, 132, BT.T('Lampe', 'lamp'), 'klein-beschr');
            c.fluss = [new BT.Fluss(s, `M100,140 L100,100 L200,100 L280,100 L${x},100 L${x},330 L${x},370 L100,370 L100,300`, 28)];
          }
        },
        update(c, dt) {
          if (c.p.bauart === 'taster' && c.betaetigt && c.t > c.los) c.betaetigt = false;
          const ziel = c.betaetigt ? 1 : 0;
          c.pos += BT.clamp(ziel - c.pos, -8 * dt, 8 * dt);
          c.k.setzen(c.pos);
          const zu = c.pos > 0.98, offen = c.pos < 0.02;
          const art = c.p.art;
          let an = [];
          if (art === 'NO') an = [zu];
          else if (art === 'NC') an = [offen];
          else an = [zu, offen];
          c.leuchtet = an[0];
          an.forEach((a, i) => {
            BT.leuchte(c.glows[i], [250, 204, 21], a ? 1 : 0);
            c.glows[i].style.opacity = a ? 1 : 0;
            c.fluss[i].setV(a ? 70 : 0); c.fluss[i].sichtbar(a); c.fluss[i].step(dt);
          });
          const taster = c.p.bauart === 'taster';
          BT.setText(c.zustand, c.betaetigt ? BT.T('betätigt', 'actuated') : BT.T('Ruhelage', 'rest position'));
          BT.setText(c.zustand2, art === 'CO' ? (zu ? BT.T('COM ↔ NO: Lampe 1 an', 'COM ↔ NO: lamp 1 on') : offen ? BT.T('COM ↔ NC: Lampe 2 an', 'COM ↔ NC: lamp 2 on') : BT.T('Schaltglied unterwegs', 'blade moving'))
            : (an[0] ? BT.T('Stromkreis geschlossen', 'circuit closed') : BT.T('Stromkreis offen', 'circuit open')));
          BT.setText(c.zustand3, taster ? BT.T('Taster: federt nach dem Loslassen zurück', 'push button: springs back when released')
            : BT.T('Schalter: bleibt in seiner Stellung', 'switch: stays in its position'));
          c.anzeige(BT.T('Kontaktart', 'Contact type'), ARTNAME[art]);
          c.anzeige(BT.T('Betätigung', 'Actuation'), c.betaetigt ? BT.T('betätigt', 'actuated') : BT.T('Ruhelage', 'rest'), c.betaetigt);
          if (art === 'CO') {
            c.anzeige(BT.T('Lampe 1 (NO)', 'Lamp 1 (NO)'), an[0] ? BT.T('an', 'on') : BT.T('aus', 'off'));
            c.anzeige(BT.T('Lampe 2 (NC)', 'Lamp 2 (NC)'), an[1] ? BT.T('an', 'on') : BT.T('aus', 'off'));
          } else {
            c.anzeige(BT.T('Lampe 1 (NO)', 'Lamp 1 (NO)'), art === 'NO' ? (an[0] ? BT.T('an', 'on') : BT.T('aus', 'off')) : '–');
            c.anzeige(BT.T('Lampe 2 (NC)', 'Lamp 2 (NC)'), art === 'NC' ? (an[0] ? BT.T('an', 'on') : BT.T('aus', 'off')) : '–');
          }
          c.anzeige(BT.T('Nach dem Loslassen', 'After releasing'), taster ? BT.T('zurück in Ruhelage', 'back to rest') : BT.T('bleibt so', 'stays'));
        },
      },
      {
        titel: 'Prellen in Zeitlupe – und wie man es entprellt',
        beschreibung: 'Ein Finger drückt den Taster immer wieder. Beim Schließen und Öffnen prellt der Kontakt: Er schaltet mehrmals kurz hin und her. Ohne Entprellung zählt der Mikrocontroller jeden Preller als eigenen Tastendruck. Schalte ein RC-Glied mit Schmitt-Trigger oder die Software-Entprellung zu. <i>Zeitlupe 25×, ein Durchgang dauert 120 ms.</i>',
        viewBox: '0 0 800 540',
        regler: [
          { id: 'pull', label: 'Beschaltung', typ: 'auswahl', wert: 'up', optionen: [['up', 'Pull-up'], ['down', 'Pull-down']] },
          { id: 'modus', label: 'Entprellung', typ: 'auswahl', wert: 'keine', optionen: [['keine', 'keine'], ['rc', 'RC + Schmitt-Trigger'], ['sw', 'Software']] },
          { id: 'prell', label: 'Prelldauer', min: 0, max: 0.01, schritt: 0.0005, wert: 0.004, einheit: 's' },
          { id: 'tau', label: 'Zeitkonstante τ = R·C', min: 0.001, max: 0.02, schritt: 0.0005, wert: 0.006, einheit: 's', aktivWenn: (p) => p.modus === 'rc' },
          { id: 'warte', label: 'Wartezeit (Software)', min: 0.001, max: 0.02, schritt: 0.0005, wert: 0.008, einheit: 's', aktivWenn: (p) => p.modus === 'sw' },
        ],
        setup(c) {
          c.ts = 0; c.zyklus = -1; c.ev = []; c.zu = false; c.finger = false; c.uc = U; c.schmitt = true;
          c.erkannt = false; c.stabilSeit = 0; c.gezaehlt = 0; c.echt = 0; c.tErst = null; c.verz = null; c.netz = null; c.letzteProbe = -1;
        },
        aenderung(c, was) {
          const pu = c.p.pull === 'up';
          if (was === 'prell' || (c.netz && was === 'tau') || (c.netz && was === 'warte')) return;
          if (c.netz) c.netz.remove();
          const s = c.netz = BT.el(c.svg, 'g');
          // Zustände neu beginnen
          c.uc = pu ? U : 0; c.schmitt = pu; c.erkannt = false; c.gezaehlt = 0; c.echt = 0; c.verz = null; c.tErst = null;
          BT.zweipol(s, 'bat', 60, 120, 60, 260, { hilfeText: BT.T('Betriebsspannung 5 V für Taster und Mikrocontroller.', 'Supply voltage 5 V for the push button and the microcontroller.') });
          BT.text(s, 38, 196, '5 V', 'beschr', 'end');
          BT.draht(s, [[60, 120], [60, 60], [200, 60]]);
          BT.draht(s, [[60, 260], [60, 330], [200, 330]]);
          BT.knoten(s, 200, 190);
          const rHilfe = pu
            ? BT.T('Pull-up-Widerstand 10 kΩ: zieht den Eingang auf 5 V, solange der Taster offen ist. Gedrückt liegt der Eingang an Masse (low-aktiv).', 'Pull-up resistor 10 kΩ: pulls the input to 5 V while the button is open. When pressed, the input is at ground (active low).')
            : BT.T('Pull-down-Widerstand 10 kΩ: zieht den Eingang auf 0 V, solange der Taster offen ist. Gedrückt liegt der Eingang an 5 V (high-aktiv).', 'Pull-down resistor 10 kΩ: pulls the input to 0 V while the button is open. When pressed, the input is at 5 V (active high).');
          const tHilfe = () => BT.T(`Prellt nach jedem Schließen und Öffnen etwa ${BT.fmt(c.p.prell, 's')} lang. Gerade ${c.zu ? 'geschlossen' : 'offen'}.`,
            `Bounces for about ${BT.fmt(c.p.prell, 's')} after each closing and opening. Currently ${c.zu ? 'closed' : 'open'}.`);
          if (pu) {
            BT.zweipol(s, 'R', 200, 60, 200, 170, { halb: 26, hilfe: [BT.T('Pull-up-Widerstand', 'Pull-up resistor'), ''], hilfeText: rHilfe });
            BT.text(s, 218, 120, 'R_P = 10 kΩ', 'klein-beschr', 'start');
            BT.draht(s, [[200, 170], [200, 210]]);
            c.k = kontakt(s, 200, 270, 'NO', { L: 60, weg: 70, titel: BT.T('Taster (Schließer)', 'Push button (make contact)'), hilfeText: tHilfe });
            BT.text(s, 130, 306, BT.T('Taster', 'button'), 'klein-beschr');
          } else {
            c.k = kontakt(s, 200, 115, 'NO', { L: 55, weg: 70, titel: BT.T('Taster (Schließer)', 'Push button (make contact)'), hilfeText: tHilfe });
            BT.text(s, 130, 150, BT.T('Taster', 'button'), 'klein-beschr');
            BT.draht(s, [[200, 170], [200, 210]]);
            BT.zweipol(s, 'R', 200, 210, 200, 330, { halb: 26, hilfe: [BT.T('Pull-down-Widerstand', 'Pull-down resistor'), ''], hilfeText: rHilfe });
            BT.text(s, 218, 275, 'R_P = 10 kΩ', 'klein-beschr', 'start');
          }
          BT.knoten(s, 200, 330);
          const mc = BT.block(s, 560, 130, 170, 120, 'µC', { ein: ['links', 0.5], gnd: ['unten', 0.5] }, {
            titel: BT.T('Mikrocontroller', 'Microcontroller'),
            hilfeText: () => BT.T(`Zählt jeden Wechsel nach „gedrückt“ als Tastendruck. Bisher ${c.gezaehlt} gezählt bei ${c.echt} echten Drücken.${c.p.modus === 'sw' ? ` Software-Entprellung: Ein neuer Zustand gilt erst nach ${BT.fmt(c.p.warte, 's')} ohne Änderung.` : ''}`,
              `Counts every change to “pressed” as a key press. So far ${c.gezaehlt} counted for ${c.echt} real presses.${c.p.modus === 'sw' ? ` Software debouncing: a new state only counts after ${BT.fmt(c.p.warte, 's')} without change.` : ''}`) });
          c.zText = BT.text(s, 645, 200, '', 'beschr');
          BT.text(s, 645, 226, c.p.modus === 'sw' ? BT.T('Software-Entprellung', 'software debouncing') : BT.T('Zähler', 'counter'), 'klein-beschr');
          BT.draht(s, [mc.gnd, [645, 330], [370, 330]]);
          if (c.p.modus === 'rc') {
            BT.draht(s, [[200, 190], [250, 190]]);
            BT.zweipol(s, 'R', 250, 190, 330, 190, { halb: 22, hilfe: [BT.T('Widerstand des RC-Glieds', 'Resistor of the RC network'), ''],
              hilfeText: () => BT.T(`R = 10 kΩ. Zusammen mit C ergibt sich τ = R·C = ${BT.fmt(c.p.tau, 's')}.`, `R = 10 kΩ. Together with C it gives τ = R·C = ${BT.fmt(c.p.tau, 's')}.`) });
            BT.text(s, 290, 172, 'R = 10 kΩ', 'klein-beschr');
            BT.draht(s, [[330, 190], [370, 190]]);
            BT.knoten(s, 370, 190);
            BT.zweipol(s, 'C', 370, 190, 370, 330, { halb: 14, hilfe: [BT.T('Kondensator des RC-Glieds', 'Capacitor of the RC network'), ''],
              hilfeText: () => BT.T(`C = ${BT.fmt(c.p.tau / RRC, 'F')}, gerade ${BT.fmt(c.uc, 'V')}. Seine Spannung ändert sich so langsam, dass kurze Preller sie kaum bewegen.`,
                `C = ${BT.fmt(c.p.tau / RRC, 'F')}, currently ${BT.fmt(c.uc, 'V')}. Its voltage changes so slowly that short bounces hardly move it.`) });
            c.cText = BT.text(s, 392, 265, '', 'klein-beschr', 'start');
            BT.knoten(s, 370, 330);
            BT.draht(s, [[370, 330], [200, 330]]);
            BT.draht(s, [[370, 190], [430, 190]]);
            // Schmitt-Trigger nach DIN EN 60617-12: Rechteck mit „1“ und Hysteresezeichen
            const st = BT.block(s, 430, 160, 60, 60, '', { ein: ['links', 0.5], aus: ['rechts', 0.5] }, {
              titel: BT.T('Schmitt-Trigger', 'Schmitt trigger'),
              hilfeText: () => BT.T(`Puffer mit zwei Schwellen: Er schaltet erst über ${BT.fmt(VT_PLUS, 'V')} auf 1 und erst unter ${BT.fmt(VT_MINUS, 'V')} auf 0. Dazwischen behält er seinen Zustand – gerade ${c.schmitt ? '1' : '0'}.`,
                `Buffer with two thresholds: it switches to 1 only above ${BT.fmt(VT_PLUS, 'V')} and to 0 only below ${BT.fmt(VT_MINUS, 'V')}. In between it keeps its state – currently ${c.schmitt ? '1' : '0'}.`) });
            BT.text(s, 448, 198, '1', 'beschr');
            BT.el(s, 'path', { d: 'M 458 202 L 472 202 L 472 180 L 482 180 M 466 202 L 466 180 L 478 180', class: 'draht duenn', fill: 'none' });
            BT.text(s, 460, 240, BT.T('Schmitt-Trigger', 'Schmitt trigger'), 'klein-beschr');
            BT.draht(s, [st.aus, mc.ein]);
            BT.text(s, 525, 180, BT.T('Eingang', 'input'), 'klein-beschr');
          } else {
            BT.draht(s, [[200, 190], mc.ein]);
            BT.draht(s, [[370, 330], [200, 330]]);
            BT.text(s, 470, 180, BT.T('Eingang', 'input'), 'klein-beschr');
          }
          // Zeitdiagramme
          const kurven = [{ klasse: 'kurve2', name: BT.T('Eingang roh', 'raw input') }];
          if (c.p.modus === 'rc') kurven.push({ klasse: 'kurve1', name: BT.T('Kondensator', 'capacitor') }, { klasse: 'kurve3', name: BT.T('Schwellen', 'thresholds') }, { klasse: 'kurve3' });
          c.g1 = new BT.Zeitgraph(s, { x: 80, y: 366, b: 690, h: 74, spanne: PER, ymin: -0.3, ymax: 5.5, ymaxText: '5 V', yminText: '0 V',
            titel: BT.T('Spannung am Eingang (120 ms)', 'Voltage at the input (120 ms)'), kurven });
          c.g2 = new BT.Zeitgraph(s, { x: 80, y: 486, b: 690, h: 36, spanne: PER, ymin: -0.2, ymax: 2.3, ymaxText: BT.T('Finger', 'finger'), yminText: BT.T('erkannt', 'detected'),
            titel: BT.T('Tastendruck', 'Key press'), kurven: [{ klasse: 'kurve1', name: BT.T('Finger drückt', 'finger presses') }, { klasse: 'kurve2', name: BT.T('vom µC erkannt', 'detected by µC') }],
            hilfe: BT.T('Oben: wann der Finger wirklich drückt. Unten: was der Mikrocontroller daraus erkennt. Jede Stufe nach oben zählt als ein Tastendruck.', 'Top: when the finger really presses. Bottom: what the microcontroller makes of it. Every step up counts as a key press.') });
          c.ts = Math.floor(c.ts / PER) * PER; c.zyklus = -1; c.ev = []; c.zu = false; c.finger = false; c.letzteProbe = -1;
        },
        update(c, dt) {
          const pu = c.p.pull === 'up', rc = c.p.modus === 'rc', sw = c.p.modus === 'sw';
          const C = c.p.tau / RRC;
          const ziel = c.ts + dt / ZEITLUPE;
          const knoten = () => {
            if (rc) {
              if (c.zu) return pu ? 0 : U;
              return pu ? (U * RRC + c.uc * RP) / (RP + RRC) : c.uc * RP / (RP + RRC);
            }
            return c.zu ? (pu ? 0 : U) : (pu ? U : 0);
          };
          const punkt = () => {
            const w = [knoten()];
            if (rc) w.push(c.uc, VT_PLUS, VT_MINUS);
            c.g1.add(c.ts, w);
            c.g2.add(c.ts, [c.finger ? 2.1 : 1.2, c.erkannt ? 1 : 0]);
          };
          while (c.ts < ziel) {
            c.ts += DT;
            const z = Math.floor(c.ts / PER);
            if (z !== c.zyklus) {                                    // neuer Durchgang: Drücken und Loslassen planen
              c.zyklus = z;
              const t0 = z * PER;
              c.ev = prellFolge(t0 + T_DRUECK, c.p.prell, true).concat(prellFolge(t0 + T_LOS, c.p.prell * 0.5, false));
            }
            const ph = c.ts - c.zyklus * PER;
            const finger = ph >= T_DRUECK && ph < T_LOS;
            if (finger && !c.finger) { c.echt++; c.tErst = c.ts; }
            if (finger !== c.finger) { punkt(); c.finger = finger; punkt(); }
            let wechsel = false;
            while (c.ev.length && c.ev[0][0] <= c.ts) { const zu = c.ev.shift()[1]; if (zu !== c.zu) { punkt(); c.zu = zu; wechsel = true; } }
            // RC-Glied
            if (rc) {
              const zuU = pu ? 0 : U;
              if (c.zu) c.uc += (zuU - c.uc) * DT / (RRC * C);
              else c.uc += ((pu ? U : 0) - c.uc) * DT / ((RP + RRC) * C);
              if (c.uc > VT_PLUS) c.schmitt = true;
              if (c.uc < VT_MINUS) c.schmitt = false;
            }
            const roh = knoten() > 2.5;                               // logischer Pegel am Eingang
            const pegel = rc ? c.schmitt : roh;
            const gedr = pu ? !pegel : pegel;
            let neu = c.erkannt;
            if (sw) {
              if (wechsel) c.stabilSeit = c.ts;
              if (gedr !== c.erkannt && c.ts - c.stabilSeit >= c.p.warte) neu = gedr;
            } else neu = gedr;
            if (neu !== c.erkannt) {
              punkt(); c.erkannt = neu; punkt();
              if (neu) { c.gezaehlt++; if (c.tErst != null) { c.verz = c.ts - c.tErst; c.tErst = null; } }
            }
            if (wechsel) punkt();
            if (c.ts - c.letzteProbe >= 1e-4) { c.letzteProbe = c.ts; punkt(); }
          }
          c.k.setzen(c.zu ? 1 : 0);
          BT.setText(c.zText, BT.T(`gezählt: ${c.gezaehlt}`, `counted: ${c.gezaehlt}`));
          if (c.cText) BT.setText(c.cText, 'C = ' + BT.fmt(C, 'F'));
          const fehl = c.gezaehlt - c.echt;
          c.anzeige(BT.T('Finger', 'Finger'), c.finger ? BT.T('drückt', 'pressing') : BT.T('losgelassen', 'released'));
          c.anzeige(BT.T('Kontakt', 'Contact'), c.zu ? BT.T('geschlossen', 'closed') : BT.T('offen', 'open'));
          c.anzeige(BT.T('Spannung am Eingang', 'Voltage at the input'), BT.fmt(knoten(), 'V'));
          if (rc) c.anzeige(BT.T('Spannung am Kondensator', 'Capacitor voltage'), BT.fmt(c.uc, 'V'));
          c.anzeige(BT.T('Echte Tastendrücke', 'Real key presses'), String(c.echt));
          c.anzeige(BT.T('Vom µC gezählt', 'Counted by the µC'), String(c.gezaehlt), Math.abs(fehl) > 1);
          c.anzeige(BT.T('Verzögerung der Erkennung', 'Detection delay'), c.verz == null ? '–' : BT.fmt(c.verz, 's'));
          c.anzeige(BT.T('Ergebnis', 'Result'), Math.abs(fehl) > 1 ? BT.T('Mehrfachzählung', 'multiple counts') : BT.T('sauber entprellt', 'cleanly debounced'), Math.abs(fehl) > 1);
        },
      },
    ],
  });
})();
