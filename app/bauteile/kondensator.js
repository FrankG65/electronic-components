/* Bauteil: Kondensator */
(() => {
  BT.register({
    id: 'kondensator',
    name: 'Kondensator',
    kurz: 'Speichert elektrische Ladung und Energie im elektrischen Feld zwischen zwei Platten.',
    symbol(svg) {
      BT.zweipol(svg, 'C', 15, 50, 145, 50, { halb: 30 });
      BT.text(svg, 80, 24, 'C', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Kondensator besteht aus <b>zwei leitenden Flächen (Elektroden, „Platten“)</b>, die durch einen Isolator – das <b>Dielektrikum</b> – getrennt sind. Je größer die Fläche, je dünner das Dielektrikum und je höher dessen Permittivität, desto größer die Kapazität.</p>
        <table>
          <tr><th>Bauform</th><th>Dielektrikum</th><th>Eigenschaften</th></tr>
          <tr><td>Keramikkondensator (MLCC)</td><td>Keramik, viele gestapelte Schichten</td><td>klein, billig, pF … µF, ungepolt</td></tr>
          <tr><td>Folienkondensator</td><td>Kunststofffolie</td><td>präzise, verlustarm, nF … µF</td></tr>
          <tr><td>Elektrolytkondensator (Elko)</td><td>hauchdünne Oxidschicht auf Aluminium</td><td>große Kapazität (µF … mF), <b>gepolt</b>!</td></tr>
          <tr><td>Doppelschichtkondensator</td><td>elektrochemische Doppelschicht</td><td>„Superkondensator“, bis zu Tausenden Farad</td></tr>
        </table>
        <p>Beim Elko ist der Minuspol mit einem Streifen markiert. Falsch herum angeschlossen wird die Oxidschicht abgebaut – der Elko kann sich erhitzen und platzen.</p>`,
      funktion: `
        <p>Legt man eine Spannung an, fließen Elektronen auf die eine Platte und von der anderen Platte ab. Durch das Dielektrikum selbst fließt <b>kein</b> Strom. Es entstehen eine negativ und eine positiv geladene Platte, dazwischen ein <b>elektrisches Feld</b>, in dem Energie gespeichert ist.</p>
        <p>Je voller der Kondensator ist, desto größer seine Gegenspannung und desto kleiner der Ladestrom. Über einen Widerstand geladen, steigt die Spannung deshalb nicht linear, sondern <b>exponentiell</b> an: nach einer Zeitkonstante τ auf 63 %, nach 5 τ auf über 99 %.</p>
        <p>Für <b>Gleichspannung</b> wirkt ein geladener Kondensator wie eine Unterbrechung, <b>Wechselspannung</b> „lässt er durch“, weil er ständig umgeladen wird – je höher die Frequenz, desto besser (kleiner Blindwiderstand).</p>`,
      formeln: `
        <span class="formel">Q = C · U &nbsp;&nbsp; (Ladung = Kapazität · Spannung)</span>
        <span class="formel">C = ε₀ · ε<sub>r</sub> · A / d &nbsp;&nbsp; (Plattenkondensator)</span>
        <span class="formel">W = ½ · C · U²</span>
        <span class="formel">Laden: u<sub>C</sub>(t) = U₀ · (1 − e<sup>−t/τ</sup>) &nbsp;&nbsp; Entladen: u<sub>C</sub>(t) = U₀ · e<sup>−t/τ</sup> &nbsp;&nbsp; τ = R · C</span>
        <span class="formel">X<sub>C</sub> = 1 / (2π · f · C) &nbsp;&nbsp; (kapazitiver Blindwiderstand)</span>
        <span class="formel">Parallel: C<sub>ges</sub> = C₁ + C₂ &nbsp;·&nbsp; Reihe: 1/C<sub>ges</sub> = 1/C₁ + 1/C₂</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th></tr>
          <tr><td>Kapazität C</td><td>in Farad (F); üblich pF, nF, µF</td></tr>
          <tr><td>Nennspannung</td><td>maximale Dauerspannung – darüber droht Durchschlag</td></tr>
          <tr><td>ESR</td><td>Ersatz-Serienwiderstand: innere Verluste, wichtig bei Netzteilen</td></tr>
          <tr><td>Leckstrom</td><td>kleiner Strom durch das Dielektrikum (vor allem bei Elkos)</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Glätten</b> der gleichgerichteten Spannung im Netzteil</li>
          <li><b>Abblocken/Entkoppeln</b>: 100 nF direkt an jedem IC fängt Spannungseinbrüche ab</li>
          <li><b>Koppeln</b>: Wechselsignal weiterleiten, Gleichanteil sperren (z.&nbsp;B. Audio)</li>
          <li><b>Zeitglieder</b> und Taktgeber (z.&nbsp;B. mit dem Timer-IC NE555)</li>
          <li><b>Filter</b> (Tiefpass, Hochpass), <b>Schwingkreise</b></li>
          <li><b>Energiespeicher</b> für Blitzgeräte, Pufferung bei Stromausfall</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Widerstand → RC-Glied:</b> bestimmt Lade-/Entladezeit (τ = R·C). Als Tiefpass lässt es tiefe Frequenzen durch; Grenzfrequenz f<sub>g</sub> = 1/(2π·R·C). Siehe Animation oben.</li>
          <li><b>Mit Spule → LC-Schwingkreis:</b> Energie pendelt zwischen elektrischem Feld (Kondensator) und Magnetfeld (Spule) hin und her. Resonanzfrequenz f₀ = 1/(2π·√(L·C)). Animation auf der Seite „Spule“.</li>
          <li><b>Mit Diode → Gleichrichter mit Glättung:</b> Die Diode lädt den Kondensator in den Spitzen, der Kondensator liefert dazwischen den Strom.</li>
          <li><b>Mit Transistor:</b> Koppelkondensatoren in Verstärkerstufen, Kondensator + Transistor als Kippschaltung (Blinker).</li>
          <li><b>Mit Relais:</b> Ein Kondensator parallel zur Spule verzögert das Abfallen.</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Laden und Entladen über einen Widerstand (RC-Glied)',
        beschreibung: 'Schalte zwischen Laden und Entladen um. Beobachte, wie sich die Platten aufladen, das elektrische Feld wächst und Spannung und Strom exponentiell verlaufen.',
        viewBox: '0 0 800 520',
        regler: [
          { id: 'laden', label: 'Umschalter', typ: 'schalter', wert: true, an: 'Laden', aus: 'Entladen' },
          { id: 'U0', label: 'Batteriespannung U₀', min: 1, max: 12, schritt: 0.5, wert: 9, einheit: 'V' },
          { id: 'R', label: 'Widerstand R', min: 1000, max: 10000, schritt: 100, wert: 4700, einheit: 'Ω' },
          { id: 'C', label: 'Kapazität C', min: 100e-6, max: 1000e-6, schritt: 10e-6, wert: 470e-6, einheit: 'F' },
        ],
        setup(c) {
          const s = c.svg;
          c.uc = 0;
          BT.zweipol(s, 'bat', 80, 110, 80, 330, { hilfeText: () => BT.T(`Liefert U₀ = ${BT.fmt(c.p.U0, 'V')}. Beim Laden treibt sie Elektronen auf die untere Platte und saugt sie von der oberen ab.`, `Supplies U₀ = ${BT.fmt(c.p.U0, 'V')}. While charging, it pushes electrons onto the lower plate and pulls them off the upper plate.`) });
          c.uText = BT.text(s, 40, 225, '', 'beschr');
          BT.draht(s, [[80, 110], [80, 70], [200, 70]]);
          BT.draht(s, [[200, 130], [200, 330]]);
          BT.draht(s, [[80, 330], [600, 330], [600, 232]]);
          BT.knoten(s, 200, 330);
          BT.el(s, 'circle', { cx: 200, cy: 70, r: 4, class: 'knoten' });
          BT.el(s, 'circle', { cx: 200, cy: 130, r: 4, class: 'knoten' });
          BT.el(s, 'circle', { cx: 260, cy: 100, r: 4, class: 'knoten' });
          c.hebel = BT.el(s, 'line', { x1: 260, y1: 100, x2: 202, y2: 72, class: 'draht dick' });
          BT.hilfe(BT.treffer(s, 185, 55, 85, 85), 'Umschalter', () => BT.T(`Steht gerade auf „${c.p.laden ? 'Laden' : 'Entladen'}“. Laden: Batterie ist angeschlossen. Entladen: Der Kondensator wird über R kurzgeschlossen und gibt seine Ladung ab. Umschalten mit dem Knopf rechts.`, `Currently set to “${c.p.laden ? 'Charge' : 'Discharge'}”. Charge: the battery is connected. Discharge: the capacitor is shorted through R and releases its charge. Switch with the button on the right.`));
          BT.text(s, 190, 62, 'Laden', 'klein-beschr', 'end'); BT.text(s, 190, 150, 'Entladen', 'klein-beschr', 'end');
          BT.draht(s, [[260, 100], [330, 100]]);
          BT.zweipol(s, 'R', 330, 100, 470, 100, { halb: 36, hilfeText: () => BT.T(`R = ${BT.fmt(c.p.R, 'Ω')}. Bremst den Lade- und Entladestrom. Zusammen mit C bestimmt er die Zeitkonstante τ = R · C = ${BT.fmt(c.p.R * c.p.C, 's')}.`, `R = ${BT.fmt(c.p.R, 'Ω')}. Slows down the charging and discharging current. Together with C it sets the time constant τ = R · C = ${BT.fmt(c.p.R * c.p.C, 's')}.`) });
          BT.text(s, 400, 85, 'R', 'beschr');
          BT.draht(s, [[470, 100], [600, 100], [600, 188]]);
          // Platten
          BT.el(s, 'rect', { x: 520, y: 182, width: 160, height: 8, class: 'metall' });
          BT.el(s, 'rect', { x: 520, y: 230, width: 160, height: 8, class: 'metall' });
          BT.el(s, 'rect', { x: 520, y: 192, width: 160, height: 36, class: 'oxid', opacity: 0.35 });
          BT.text(s, 700, 214, 'Dielektrikum', 'klein-beschr', 'start');
          BT.hilfe(BT.treffer(s, 515, 192, 170, 36), 'Dielektrikum (Isolator)', 'Trennt die beiden Platten. Durch ihn fließt kein Strom – aber hier sitzt das elektrische Feld (violette Pfeile), in dem die Energie gespeichert ist.');
          BT.hilfe(BT.treffer(s, 515, 150, 170, 40), 'Obere Platte (Elektrode)', () => BT.T(`Beim Laden werden hier Elektronen abgezogen – die Platte wird positiv (+). Ladung gerade: Q = ${BT.fmt(c.p.C * c.uc, 'C')}.`, `While charging, electrons are pulled off here – the plate becomes positive (+). Charge right now: Q = ${BT.fmt(c.p.C * c.uc, 'C')}.`));
          BT.hilfe(BT.treffer(s, 515, 230, 170, 36), 'Untere Platte (Elektrode)', 'Beim Laden sammeln sich hier Elektronen – die Platte wird negativ (−).');
          c.feld = BT.el(s, 'g', { opacity: 0 });
          for (let i = 0; i < 7; i++) {
            const x = 535 + i * 22;
            BT.el(c.feld, 'line', { x1: x, y1: 193, x2: x, y2: 226, class: 'feldlinie' });
            BT.el(c.feld, 'path', { d: `M ${x - 4} 220 L ${x} 227 L ${x + 4} 220`, class: 'feldlinie' });
          }
          BT.text(s, 700, 240, 'E-Feld', 'klein-beschr', 'start');
          c.plus = []; c.minus = [];
          for (let i = 0; i < 8; i++) {
            c.plus.push(BT.text(s, 528 + i * 20, 176, '+', 'gross-beschr'));
            c.minus.push(BT.text(s, 528 + i * 20, 258, '−', 'gross-beschr'));
            c.plus[i].style.fill = 'var(--loch)'; c.minus[i].style.fill = 'var(--elektron)';
          }
          c.fLaden = new BT.Fluss(s, 'M80,330 L600,330 L600,234 M600,186 L600,100 L260,100 L200,70 L80,70 L80,110', 36);
          c.fEntladen = new BT.Fluss(s, 'M600,234 L600,330 L200,330 L200,130 L260,100 L600,100 L600,186', 36);
          c.graph = new BT.Zeitgraph(s, { x: 80, y: 380, b: 680, h: 120, spanne: 20, ymin: 0, ymax: 12, ymaxText: '12 V', yminText: '0',
            kurven: [{ klasse: 'kurve1', name: 'Spannung u_C' }, { klasse: 'kurve2', name: 'Strom i (skaliert)' }] });
        },
        aenderung(c) {
          c.hebel.setAttribute('x2', 202); c.hebel.setAttribute('y2', c.p.laden ? 72 : 128);
          BT.setText(c.uText, BT.fmt(c.p.U0, 'V'));
        },
        update(c, dt) {
          const { U0, R, C } = c.p, tau = R * C, Uq = c.p.laden ? U0 : 0;
          const n = 10; // feinere Integration
          for (let k = 0; k < n; k++) c.uc += (Uq - c.uc) / tau * dt / n;
          const I = (Uq - c.uc) / R;
          const anteil = BT.clamp(c.uc / 12, 0, 1);
          c.plus.forEach((t, i) => t.style.opacity = i < Math.round(anteil * 8 + 0.3) && c.uc > 0.05 ? 1 : 0);
          c.minus.forEach((t, i) => t.style.opacity = i < Math.round(anteil * 8 + 0.3) && c.uc > 0.05 ? 1 : 0);
          c.feld.setAttribute('opacity', anteil.toFixed(2));
          c.fLaden.sichtbar(c.p.laden); c.fEntladen.sichtbar(!c.p.laden);
          const v = BT.vAusStrom(Math.abs(I), 1e-3);
          c.fLaden.setV(c.p.laden ? v : 0); c.fEntladen.setV(c.p.laden ? 0 : v);
          c.fLaden.step(dt); c.fEntladen.step(dt);
          c.graph.add(c.t, [c.uc, Math.abs(I) * R * 0.999]);
          c.anzeige('Spannung u_C', BT.fmt(c.uc, 'V'));
          c.anzeige('Strom i', BT.fmt(Math.abs(I), 'A'));
          c.anzeige('Zeitkonstante τ = R·C', BT.fmt(tau, 's'));
          c.anzeige('Ladung Q = C·u', BT.fmt(C * c.uc, 'C'));
          c.anzeige('Energie W = ½·C·u²', BT.fmt(0.5 * C * c.uc * c.uc, 'J'));
          c.anzeige('Ladezustand', U0 > 0 ? Math.round(100 * BT.clamp(c.uc / U0, 0, 1)) + BT.T(' % von U₀', ' % of U₀') : '–');
        },
      },
    ],
  });
})();
