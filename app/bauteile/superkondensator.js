/* Bauteil: Superkondensator */
(() => {
  BT.register({
    id: 'superkondensator', name: 'Superkondensator',
    kurz: 'Kondensator mit riesiger Kapazität – lädt in Sekunden und überbrückt Stromausfälle.',
    suchwoerter: ['supercap', 'goldcap', 'doppelschicht', 'ultracap', 'farad'],
    symbol(svg) {
      BT.draht(svg, [[15, 50], [62, 50]]); BT.draht(svg, [[98, 50], [145, 50]]);
      BT.el(svg, 'line', { x1: 62, y1: 24, x2: 62, y2: 76, class: 'draht dick' });
      BT.el(svg, 'line', { x1: 72, y1: 24, x2: 72, y2: 76, class: 'draht dick' });
      BT.el(svg, 'line', { x1: 88, y1: 24, x2: 88, y2: 76, class: 'draht dick' });
      BT.el(svg, 'line', { x1: 98, y1: 24, x2: 98, y2: 76, class: 'draht dick' });
      BT.text(svg, 80, 94, '2 × C', 'klein-beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Superkondensator (auch Doppelschichtkondensator, Supercap oder Goldcap) hat keine isolierende Schicht im klassischen Sinn. Seine Elektroden bestehen aus <b>Aktivkohle</b> mit einer gewaltigen inneren Oberfläche – ein Gramm kann über 1000 m² haben. Zwischen den Elektroden sitzt ein poröser Separator, getränkt mit <b>Elektrolyt</b>.</p>
        <p>Legt man Spannung an, bildet sich an jeder Elektrodenoberfläche eine nur <b>wenige Moleküle dünne Doppelschicht</b> aus Ionen. Diese winzige Dicke und die riesige Fläche ergeben zusammen Kapazitäten von Farad bis Tausenden Farad – millionenfach mehr als bei einem Keramikkondensator.</p>
        <p>Weil ein einzelnes Element nur etwa 2,5–2,7 V verträgt, sind Typen für 5,5 V intern <b>zwei in Reihe geschaltete Zellen</b>. Deshalb zeigt das Schaltzeichen oft zwei Kondensatoren.</p>`,
      funktion: `
        <p>Es gelten dieselben Gesetze wie beim Kondensator: Q = C·U und W = ½·C·U². Zwei Dinge sind anders:</p>
        <ul>
          <li><b>Spannungsverlauf beim Entladen:</b> Ein Akku hält seine Spannung lange fast konstant, ein Superkondensator nicht – seine Spannung sinkt linear mit der entnommenen Ladung. Geräte dahinter brauchen deshalb meist einen Spannungswandler.</li>
          <li><b>Nur die halbe Energie ist nutzbar:</b> Entlädt man von U auf U/2, sind das bereits 75 % der gespeicherten Energie. Darunter arbeiten viele Schaltungen nicht mehr.</li>
        </ul>
        <p>Gegenüber einem Akku punktet er mit sehr vielen Lade- und Entladezyklen (Hunderttausende statt einiger Hundert) und mit hoher Leistung in kurzer Zeit. Dafür speichert er je Gramm deutlich weniger Energie und <b>verliert durch Leckstrom</b> innerhalb von Tagen bis Wochen seine Ladung.</p>`,
      formeln: `
        <span class="formel">W = ½ · C · U² &nbsp;&nbsp; (Energie; 1 F bei 5 V ≈ 12,5 J)</span>
        <span class="formel">Nutzbare Energie von U₁ auf U₂: W = ½ · C · (U₁² − U₂²)</span>
        <span class="formel">t = C · (U₁ − U₂) / I &nbsp;&nbsp; (Überbrückungszeit bei konstantem Strom)</span>
        <span class="formel">Reihenschaltung: U<sub>ges</sub> = n · U<sub>Zelle</sub>, C<sub>ges</sub> = C / n</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Kapazität</td><td>oft mit weiter Toleranz</td><td>0,1 F … 3000 F</td></tr>
          <tr><td>Zellenspannung</td><td>nie überschreiten</td><td>2,5 … 2,7 V (wässrig 2,1 … 2,3 V)</td></tr>
          <tr><td>ESR</td><td>innerer Widerstand, begrenzt den Strom</td><td>unter 1 mΩ … 100 Ω</td></tr>
          <tr><td>Leckstrom</td><td>Selbstentladung</td><td>µA … mA</td></tr>
          <tr><td>Zyklen</td><td>Lade-/Entladevorgänge</td><td>&gt; 100 000</td></tr>
        </table>
        <p class="klein">Richtwerte; für konkrete Typen gilt das Datenblatt.</p>`,
      anwendungen: `
        <ul>
          <li><b>Datenerhalt</b> bei Stromausfall: Uhr, Speicher, Zählerstände</li>
          <li><b>Pufferung</b> kurzer Lastspitzen, etwa beim Senden eines Funkmoduls</li>
          <li><b>Rückgewinnung von Bremsenergie</b> in Bussen, Bahnen und Kränen</li>
          <li><b>Anlaufhilfe</b> für Motoren und Kaltstart von Fahrzeugen</li>
          <li><b>Blitzlicht</b> und Werkzeuge, die kurz sehr viel Leistung brauchen</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Widerstand:</b> begrenzt den Ladestrom. Ein leerer Superkondensator wirkt wie ein Kurzschluss – ohne Begrenzung bricht die Versorgung ein.</li>
          <li><b>Mit Diode:</b> verhindert, dass der geladene Kondensator in die abgeschaltete Versorgung zurückfließt.</li>
          <li><b>Mit Spannungswandler:</b> nötig, damit die sinkende Spannung trotzdem eine stabile Betriebsspannung ergibt.</li>
          <li><b>Mit Balancier-Widerständen:</b> Bei mehreren Zellen in Reihe sorgen sie dafür, dass keine Zelle überladen wird.</li>
          <li><b>Mit Akku:</b> Der Akku liefert die Dauerleistung, der Superkondensator die Spitzen – beides zusammen schont den Akku.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Laden, Puffern und Überbrücken',
      beschreibung: 'Lade den Superkondensator und schalte dann die Versorgung ab: Er versorgt die Last weiter, seine Spannung sinkt aber gleichmäßig. Unterhalb der Mindestspannung schaltet das Gerät ab.',
      viewBox: '0 0 800 430',
      regler: [
        { id: 'C', label: 'Kapazität', min: 0.1, max: 10, schritt: 0.1, wert: 1, einheit: 'F' },
        { id: 'IL', label: 'Strom der Last', min: 0.001, max: 0.2, schritt: 0.001, wert: 0.02, einheit: 'A' },
        { id: 'quelle', label: 'Versorgung', typ: 'schalter', wert: true, an: 'eingeschaltet', aus: 'abgeschaltet' },
        { id: 'leeren', label: 'Zurücksetzen', typ: 'knopf', text: 'Entladen' },
      ],
      setup(c) {
        const s = c.svg; c.u = 0; c.zeitAus = 0;
        BT.zweipol(s, 'bat', 80, 120, 80, 280, { hilfeText: BT.T('Liefert 5 V – zum Beispiel ein USB-Anschluss.', 'Supplies 5 V – a USB port, for example.') });
        BT.text(s, 44, 205, '5 V', 'beschr');
        BT.draht(s, [[80, 120], [80, 70], [200, 70]]);
        c.schalter = BT.zweipol(s, 'schalter', 200, 70, 280, 70, { halb: 22, hilfe: [BT.T('Versorgung', 'Supply'), ''],
          hilfeText: () => BT.T(`Gerade ${c.p.quelle ? 'eingeschaltet' : 'abgeschaltet'}. Bei abgeschalteter Versorgung übernimmt der Superkondensator.`,
            `Currently ${c.p.quelle ? 'on' : 'off'}. With the supply off, the supercapacitor takes over.`) }).g;
        BT.zweipol(s, 'R', 310, 70, 410, 70, { halb: 26, hilfe: [BT.T('Ladewiderstand 10 Ω', 'Charging resistor 10 Ω'), ''],
          hilfeText: BT.T('Begrenzt den Ladestrom. Ein leerer Superkondensator wirkt sonst wie ein Kurzschluss.',
            'Limits the charging current. An empty supercapacitor would otherwise act like a short circuit.') });
        BT.draht(s, [[280, 70], [310, 70]]); BT.draht(s, [[410, 70], [470, 70]]);
        BT.knoten(s, 470, 70); BT.knoten(s, 470, 330);
        // Superkondensator als zwei Zellen
        BT.draht(s, [[470, 70], [470, 140]]);
        for (const y of [140, 196]) {
          BT.el(s, 'line', { x1: 436, y1: y, x2: 504, y2: y, class: 'draht dick' });
          BT.el(s, 'line', { x1: 436, y1: y + 12, x2: 504, y2: y + 12, class: 'draht dick' });
          BT.draht(s, [[470, y + 12], [470, y + 56]]);   // bis zur nächsten Zelle bzw. zum Knoten
        }
        BT.draht(s, [[470, 252], [470, 330]]);
        c.fuell = BT.el(s, 'rect', { x: 512, y: 140, width: 18, height: 0, style: 'fill:var(--akzent);opacity:.65' });
        BT.el(s, 'rect', { x: 512, y: 140, width: 18, height: 124, class: 'symbol', style: 'fill:none' });
        BT.hilfe(BT.treffer(s, 428, 130, 110, 145), BT.T('Superkondensator (2 Zellen)', 'Supercapacitor (2 cells)'),
          () => BT.T(`C = ${BT.fmt(c.p.C, 'F')}, geladen auf ${BT.fmt(c.u, 'V')}. Zwei Zellen in Reihe, weil eine Zelle nur etwa 2,7 V verträgt. Gespeichert: ${BT.fmt(0.5 * c.p.C * c.u * c.u, 'J')}.`,
            `C = ${BT.fmt(c.p.C, 'F')}, charged to ${BT.fmt(c.u, 'V')}. Two cells in series because one cell only tolerates about 2.7 V. Stored: ${BT.fmt(0.5 * c.p.C * c.u * c.u, 'J')}.`));
        BT.draht(s, [[470, 70], [660, 70], [660, 130]]);
        BT.zweipol(s, 'lampe', 660, 130, 660, 230, { halb: 30, hilfe: [BT.T('Gerät (Last)', 'Device (load)'), ''],
          hilfeText: () => BT.T(`Zieht ${BT.fmt(c.p.IL, 'A')} und arbeitet ab 2,5 V.`, `Draws ${BT.fmt(c.p.IL, 'A')} and works from 2.5 V upwards.`) });
        c.glow = BT.el(s, 'circle', { cx: 660, cy: 180, r: 26, class: 'deko' });
        BT.draht(s, [[660, 230], [660, 330], [80, 330], [80, 280]]);
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 350, b: 680, h: 70, spanne: 20, ymin: 0, ymax: 5.5, ymaxText: '5,5 V', yminText: '0',
          kurven: [{ klasse: 'kurve1', name: BT.T('Spannung', 'Voltage') }] });
      },
      aenderung(c, was) {
        if (was === 'leeren') { c.u = 0; c.zeitAus = 0; c.graph.leeren(); }
        if (was === 'quelle' && !c.p.quelle) c.zeitAus = c.t;
        c.schalter.setzen(c.p.quelle);
      },
      update(c, dt) {
        const n = 10, h = dt / n, RL = 10;
        for (let k = 0; k < n; k++) {
          const laden = c.p.quelle ? (5 - c.u) / RL : 0;
          const last = c.u > 2.5 ? c.p.IL : 0;
          c.u = BT.clamp(c.u + (laden - last) / c.p.C * h, 0, 5);
        }
        const an = c.u > 2.5;
        c.fuell.setAttribute('height', (124 * c.u / 5).toFixed(1));
        c.fuell.setAttribute('y', (264 - 124 * c.u / 5).toFixed(1));
        BT.leuchte(c.glow, [250, 204, 21], an ? 1 : 0);
        c.glow.style.opacity = an ? 1 : 0;
        c.graph.add(c.t, [c.u]);
        const rest = an ? c.p.C * (c.u - 2.5) / c.p.IL : 0;
        c.anzeige(BT.T('Spannung', 'Voltage'), BT.fmt(c.u, 'V'));
        c.anzeige(BT.T('Gespeicherte Energie', 'Stored energy'), BT.fmt(0.5 * c.p.C * c.u * c.u, 'J'));
        c.anzeige(BT.T('Gerät', 'Device'), an ? BT.T('läuft', 'running') : BT.T('aus (unter 2,5 V)', 'off (below 2.5 V)'), !an);
        c.anzeige(BT.T('Restlaufzeit ohne Versorgung', 'Remaining time without supply'), an ? BT.fmt(rest, 's') : '–');
        c.anzeige(BT.T('Nutzbarer Anteil bis 2,5 V', 'Usable share down to 2.5 V'), '75 %');
        c.anzeige(BT.T('Ladung Q = C·U', 'Charge Q = C·U'), BT.fmt(c.p.C * c.u, 'C'));
      },
    }],
  });
})();
