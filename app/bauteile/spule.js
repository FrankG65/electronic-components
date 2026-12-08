/* Bauteil: Spule (Induktivität) */
(() => {
  /** Spulenwicklung um einen Kern zeichnen; liefert Gruppe. */
  function wicklung(s, x1, x2, y, r, n) {
    const g = BT.el(s, 'g');
    BT.el(g, 'rect', { x: x1 - 10, y: y - r + 6, width: x2 - x1 + 20, height: 2 * r - 12, class: 'metall', rx: 4 });
    const schritt = (x2 - x1) / n;
    for (let i = 0; i < n; i++) {
      const x = x1 + i * schritt;
      BT.el(g, 'path', { d: `M ${x} ${y + r} C ${x + schritt * 0.2} ${y + r}, ${x + schritt * 0.5} ${y - r}, ${x + schritt} ${y - r}`, class: 'draht', style: 'stroke:#b45309;stroke-width:3.2' });
    }
    return g;
  }
  /** Magnetfeldlinien (geschlossene Ellipsen um die Spule). */
  function feldlinien(s, cx, cy, rx0, ry0, n) {
    const g = BT.el(s, 'g', { opacity: 0 });
    for (let i = 0; i < n; i++) {
      BT.el(g, 'ellipse', { cx, cy, rx: rx0 + i * 34, ry: ry0 + i * 26, class: 'magnetlinie', 'stroke-dasharray': '10 8' });
    }
    return g;
  }

  BT.register({
    id: 'spule',
    name: 'Spule',
    kurz: 'Speichert Energie im Magnetfeld und wehrt sich gegen jede Stromänderung.',
    symbol(svg) {
      BT.zweipol(svg, 'L', 15, 50, 145, 50, { halb: 32 });
      BT.text(svg, 80, 30, 'L', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Eine Spule ist ein <b>aufgewickelter isolierter Draht</b> (meist Kupferlackdraht). Die Windungen liegen auf einem <b>Spulenkörper</b>, oft um einen <b>Kern</b> aus Eisen, Ferrit oder Pulvereisen. Ein solcher Kern bündelt das Magnetfeld und vervielfacht die Induktivität (Permeabilität µ<sub>r</sub> bis zu mehreren Tausend).</p>
        <table>
          <tr><th>Bauform</th><th>Eigenschaften</th></tr>
          <tr><td>Luftspule</td><td>ohne Kern, sehr linear, für hohe Frequenzen (Funk)</td></tr>
          <tr><td>Ferritkern-/Ringkernspule</td><td>große Induktivität auf kleinem Raum, Schaltnetzteile, Entstörung</td></tr>
          <tr><td>Drossel</td><td>Spule zum Sieben/Glätten von Strömen</td></tr>
          <tr><td>Transformator</td><td>zwei gekoppelte Spulen auf einem gemeinsamen Kern</td></tr>
        </table>
        <p>Im Schaltzeichen nach DIN EN 60617 ist die Spule ein ausgefülltes Rechteck (ältere Darstellung: Bögen); ein Strich daneben kennzeichnet einen Kern.</p>`,
      funktion: `
        <p>Jeder Strom erzeugt ein <b>Magnetfeld</b>. In der Spule addieren sich die Felder aller Windungen – innen entsteht ein starkes, nahezu gleichförmiges Feld mit Nord- und Südpol wie bei einem Stabmagneten.</p>
        <p>Ändert sich der Strom, ändert sich das Magnetfeld, und das induziert in der Spule selbst eine Spannung (<b>Selbstinduktion</b>). Nach der <b>Lenzschen Regel</b> ist diese Spannung immer so gerichtet, dass sie der Änderung entgegenwirkt: Beim Einschalten bremst sie den Stromanstieg, beim Ausschalten versucht sie, den Strom weiterzutreiben – dabei können sehr hohe Spannungsspitzen entstehen.</p>
        <p class="merke">Kondensator: Spannung kann nicht springen. Spule: <b>Strom</b> kann nicht springen.</p>
        <p>Für Gleichstrom (nach dem Einschwingen) ist eine Spule nur ein Stück Draht. Für Wechselstrom wirkt sie als <b>Blindwiderstand</b>, der mit der Frequenz wächst.</p>`,
      formeln: `
        <span class="formel">u<sub>L</sub> = L · di/dt &nbsp;&nbsp; (Induktionsspannung)</span>
        <span class="formel">L = µ₀ · µ<sub>r</sub> · N² · A / l &nbsp;&nbsp; (lange Zylinderspule)</span>
        <span class="formel">W = ½ · L · I²</span>
        <span class="formel">Einschalten: i(t) = (U₀/R) · (1 − e<sup>−t/τ</sup>) &nbsp;&nbsp; τ = L / R</span>
        <span class="formel">X<sub>L</sub> = 2π · f · L &nbsp;&nbsp; (induktiver Blindwiderstand)</span>
        <span class="formel">LC-Schwingkreis: f₀ = 1 / (2π · √(L · C))</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th></tr>
          <tr><td>Induktivität L</td><td>in Henry (H); üblich µH, mH</td></tr>
          <tr><td>Sättigungsstrom</td><td>darüber verliert der Kern seine Wirkung, L bricht ein</td></tr>
          <tr><td>Gleichstromwiderstand R<sub>DC</sub></td><td>ohmscher Widerstand des Drahtes</td></tr>
          <tr><td>Güte Q</td><td>Verhältnis Blindwiderstand zu Verlustwiderstand</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Schaltnetzteile</b> (Abwärts-/Aufwärtswandler) als Energiespeicher</li>
          <li><b>Transformatoren</b> zum Umsetzen von Wechselspannungen</li>
          <li><b>Filter und Entstördrosseln</b> gegen hochfrequente Störungen</li>
          <li><b>Schwingkreise</b> in Radios und Sendern</li>
          <li><b>Elektromagnete</b>: Relais, Türöffner, Lautsprecher, Motoren</li>
          <li><b>Zündspule</b> im Auto: nutzt die Spannungsspitze beim Abschalten</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Widerstand → RL-Glied:</b> Der Strom steigt mit τ = L/R an (Animation 1).</li>
          <li><b>Mit Kondensator → LC-Schwingkreis:</b> Energie pendelt zwischen den Feldern hin und her (Animation 2). Grundlage für Radioempfang und Oszillatoren.</li>
          <li><b>Mit Diode → Freilaufdiode:</b> Beim Abschalten einer Spule (z.&nbsp;B. Relais) übernimmt eine antiparallele Diode den Strom und schützt Transistoren vor der Spannungsspitze (siehe „Relais“).</li>
          <li><b>Mit Transistor/MOSFET:</b> schnell geschaltet entstehen Aufwärts- und Abwärtswandler.</li>
          <li><b>Mit einer zweiten Spule:</b> magnetische Kopplung → Transformator.</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Einschalten und Ausschalten einer Spule (RL-Glied)',
        beschreibung: 'Beim Einschalten baut sich das Magnetfeld langsam auf, die Induktionsspannung bremst den Strom. In Stellung „Aus“ hält die Spule den Strom über den Widerstand noch eine Weile aufrecht. <i>Zeitlupe 10×.</i>',
        viewBox: '0 0 800 520',
        regler: [
          { id: 'ein', label: 'Umschalter', typ: 'schalter', wert: true, an: 'Ein', aus: 'Aus (Kurzschluss über R)' },
          { id: 'U0', label: 'Spannung U₀', min: 1, max: 12, schritt: 0.5, wert: 9, einheit: 'V' },
          { id: 'R', label: 'Widerstand R', min: 10, max: 100, schritt: 1, wert: 22, einheit: 'Ω' },
          { id: 'L', label: 'Induktivität L', min: 0.5, max: 5, schritt: 0.1, wert: 2, einheit: 'H' },
        ],
        setup(c) {
          const s = c.svg; c.i = 0; c.uL = 0;
          BT.zweipol(s, 'bat', 80, 110, 80, 330, { hilfeText: () => BT.T(`Liefert U₀ = ${BT.fmt(c.p.U0, 'V')}. Langer Strich = Pluspol, kurzer dicker Strich = Minuspol.`, `Supplies U₀ = ${BT.fmt(c.p.U0, 'V')}. Long line = positive terminal, short thick line = negative terminal.`) });
          c.uText = BT.text(s, 40, 225, '', 'beschr');
          BT.draht(s, [[80, 110], [80, 70], [200, 70]]);
          BT.draht(s, [[200, 130], [200, 330]]); BT.knoten(s, 200, 330);
          BT.hilfe(BT.treffer(s, 185, 55, 85, 85), 'Umschalter', () => BT.T(`Steht auf „${c.p.ein ? 'Ein' : 'Aus'}“. Bei „Aus“ ist die Batterie abgetrennt und die Spule über R kurzgeschlossen – sie treibt den Strom mit der Energie ihres Magnetfelds noch eine Weile weiter.`, `Set to “${c.p.ein ? 'On' : 'Off'}”. In “Off” the battery is disconnected and the coil is shorted through R – it keeps the current flowing for a while using the energy of its magnetic field.`));
          for (const [x, y] of [[200, 70], [200, 130], [260, 100]]) BT.el(s, 'circle', { cx: x, cy: y, r: 4, class: 'knoten' });
          c.hebel = BT.el(s, 'line', { x1: 260, y1: 100, x2: 202, y2: 72, class: 'draht dick' });
          BT.text(s, 190, 62, 'Ein', 'klein-beschr', 'end'); BT.text(s, 190, 150, 'Aus', 'klein-beschr', 'end');
          BT.draht(s, [[260, 100], [300, 100]]);
          BT.zweipol(s, 'R', 300, 100, 400, 100, { halb: 30, hilfeText: () => BT.T(`R = ${BT.fmt(c.p.R, 'Ω')} begrenzt den Endstrom auf U₀/R = ${BT.fmt(c.p.U0 / c.p.R, 'A')} und bestimmt mit L die Zeitkonstante τ = L/R.`, `R = ${BT.fmt(c.p.R, 'Ω')} limits the final current to U₀/R = ${BT.fmt(c.p.U0 / c.p.R, 'A')} and, together with L, sets the time constant τ = L/R.`) }); BT.text(s, 350, 85, 'R', 'beschr');
          BT.draht(s, [[400, 100], [420, 100], [420, 220], [440, 220]]);
          BT.draht(s, [[680, 220], [720, 220], [720, 330], [80, 330]]);
          c.feld = feldlinien(s, 560, 220, 150, 50, 3);
          c.feld.classList.add('deko');
          BT.hilfe(wicklung(s, 440, 680, 220, 26, 12), 'Spule mit Eisenkern', () => BT.T(`Kupferdraht-Windungen (braun) um einen Eisenkern (grau), der das Magnetfeld verstärkt. L = ${BT.fmt(c.p.L, 'H')}, Strom gerade ${BT.fmt(c.i, 'A')}, Induktionsspannung ${BT.fmt(c.uL, 'V')}.`, `Copper wire turns (brown) around an iron core (grey) that strengthens the magnetic field. L = ${BT.fmt(c.p.L, 'H')}, current right now ${BT.fmt(c.i, 'A')}, induced voltage ${BT.fmt(c.uL, 'V')}.`));
          // Der Strom fließt durch die Spule von links nach rechts; die vorderen (gezeichneten)
          // Windungen laufen dabei nach oben. Rechte-Hand-Regel ⇒ Nordpol links, Südpol rechts.
          c.nord = BT.text(s, 405, 205, '', 'beschr'); c.sued = BT.text(s, 705, 205, '', 'beschr');
          // unter den Feldlinien, sonst läuft eine Feldlinie durch die Beschriftung
          BT.text(s, 560, 352, 'Spule mit Eisenkern', 'klein-beschr');
          c.f = new BT.Fluss(s, 'M80,330 L720,330 L720,220 L680,220 L440,220 L420,220 L420,100 L260,100 L200,70 L80,70 L80,110', 40);
          c.f2 = new BT.Fluss(s, 'M200,330 L720,330 L720,220 L680,220 L440,220 L420,220 L420,100 L260,100 L200,130 L200,330', 36);
          c.ind = BT.text(s, 580, 105, '', 'beschr');   // über den Feldlinien (bei y = 160 lief eine Feldlinie hindurch)
          c.graph = new BT.Zeitgraph(s, { x: 80, y: 380, b: 680, h: 120, spanne: 12, ymin: -12, ymax: 12, ymaxText: '+12', yminText: '−12',
            kurven: [{ klasse: 'kurve1', name: 'Strom i (·R, in V)' }, { klasse: 'kurve2', name: 'Induktionsspannung u_L' }] });
        },
        aenderung(c) {
          c.hebel.setAttribute('y2', c.p.ein ? 72 : 128);
          BT.setText(c.uText, BT.fmt(c.p.U0, 'V'));
        },
        update(c, dt) {
          const { U0, R, L } = c.p, Uq = c.p.ein ? U0 : 0, dtr = dt / 10, n = 10;
          for (let k = 0; k < n; k++) { c.uL = Uq - c.i * R; c.i += c.uL / L * dtr / n; }
          const Imax = 12 / 10;
          const anteil = BT.clamp(Math.abs(c.i) / Imax * 2.5, 0, 1);
          c.feld.setAttribute('opacity', anteil.toFixed(2));
          c.feld.querySelectorAll('ellipse').forEach((e, k) => e.setAttribute('stroke-dashoffset', (-(c.t * 40 * anteil) - k * 6).toFixed(1)));
          BT.setText(c.nord, Math.abs(c.i) > 0.005 ? 'N' : ''); BT.setText(c.sued, Math.abs(c.i) > 0.005 ? 'S' : '');
          c.f.sichtbar(c.p.ein); c.f2.sichtbar(!c.p.ein);
          const v = BT.vAusStrom(c.i, 0.05);
          c.f.setV(c.p.ein ? v : 0); c.f2.setV(c.p.ein ? 0 : v);
          c.f.step(dt); c.f2.step(dt);
          BT.setText(c.ind, Math.abs(c.uL) > 0.3 ? (c.p.ein ? 'Induktion bremst den Anstieg' : 'Induktion treibt den Strom weiter') : '');
          c.graph.add(c.t, [c.i * R, c.uL]);
          c.anzeige('Strom i', BT.fmt(c.i, 'A'));
          c.anzeige('Induktionsspannung u_L', BT.fmt(c.uL, 'V'));
          c.anzeige('Zeitkonstante τ = L/R', BT.fmt(L / R, 's'));
          c.anzeige('Endstrom U₀/R', BT.fmt(U0 / R, 'A'));
          c.anzeige('Energie W = ½·L·i²', BT.fmt(0.5 * L * c.i * c.i, 'J'));
        },
      },
      {
        titel: 'LC-Schwingkreis: Energie pendelt zwischen Kondensator und Spule',
        beschreibung: 'Der Kondensator wird geladen und dann mit der Spule verbunden. Die Ladung fließt hin und her – elektrisches und magnetisches Feld wechseln sich ab. Der Widerstand dämpft die Schwingung. <i>Zeitlupe 500×.</i>',
        viewBox: '0 0 800 520',
        regler: [
          { id: 'L', label: 'Induktivität L', min: 0.01, max: 0.1, schritt: 0.001, wert: 0.05, einheit: 'H' },
          { id: 'C', label: 'Kapazität C', min: 10e-6, max: 100e-6, schritt: 1e-6, wert: 47e-6, einheit: 'F' },
          { id: 'R', label: 'Dämpfungswiderstand R', min: 0, max: 20, schritt: 0.5, wert: 2, einheit: 'Ω' },
          { id: 'start', label: 'Neu anstoßen', typ: 'knopf', text: 'Kondensator laden' },
        ],
        setup(c) {
          const s = c.svg; c.u = 10; c.i = 0;
          // Schleife: Kondensator links, Spule rechts
          BT.draht(s, [[200, 200], [200, 80], [600, 80], [600, 150]]);
          BT.draht(s, [[200, 240], [200, 330], [600, 330], [600, 290]]);
          BT.zweipol(s, 'R', 340, 330, 460, 330, { halb: 30, hilfe: ['Verlustwiderstand R', ''], hilfeText: () => BT.T(`R = ${BT.fmt(c.p.R, 'Ω')}. Steht für die Verluste im Draht. Er wandelt bei jeder Schwingung etwas Energie in Wärme um – die Schwingung klingt ab. Bei R = 0 schwingt der Kreis ewig.`, `R = ${BT.fmt(c.p.R, 'Ω')}. Represents the losses in the wire. With every oscillation it turns some energy into heat – the oscillation dies away. With R = 0 the circuit oscillates forever.`) }); BT.text(s, 400, 360, 'R (Verluste)', 'klein-beschr');
          BT.el(s, 'rect', { x: 130, y: 194, width: 140, height: 8, class: 'metall' });
          BT.el(s, 'rect', { x: 130, y: 238, width: 140, height: 8, class: 'metall' });
          BT.hilfe(BT.treffer(s, 125, 160, 150, 115), 'Kondensator C', () => BT.T(`C = ${BT.fmt(c.p.C, 'F')}. Speichert die Energie im elektrischen Feld zwischen den Platten. Spannung gerade: ${BT.fmt(c.u, 'V')}.`, `C = ${BT.fmt(c.p.C, 'F')}. Stores the energy in the electric field between the plates. Voltage right now: ${BT.fmt(c.u, 'V')}.`));
          c.efeld = BT.el(s, 'g', { class: 'deko' });
          for (let k = 0; k < 6; k++) BT.el(c.efeld, 'line', { x1: 145 + k * 22, y1: 205, x2: 145 + k * 22, y2: 235, class: 'feldlinie' });
          c.plus = []; c.minus = [];
          for (let k = 0; k < 6; k++) {
            c.plus.push(BT.text(s, 145 + k * 22, 188, '', 'gross-beschr'));
            c.minus.push(BT.text(s, 145 + k * 22, 268, '', 'gross-beschr'));
          }
          BT.text(s, 280, 226, 'Kondensator C', 'klein-beschr', 'start');
          c.bfeld = BT.el(s, 'g', { opacity: 0 });
          for (let k = 0; k < 3; k++) BT.el(c.bfeld, 'ellipse', { cx: 600, cy: 220, rx: 50 + k * 30, ry: 110 + k * 22, class: 'magnetlinie', 'stroke-dasharray': '10 8' });
          const g = BT.el(s, 'g', { transform: 'rotate(90 600 220)' });
          BT.hilfe(g, 'Spule L', () => BT.T(`L = ${BT.fmt(c.p.L, 'H')}. Speichert die Energie im Magnetfeld (grüne Linien). Strom gerade: ${BT.fmt(c.i, 'A')}.`, `L = ${BT.fmt(c.p.L, 'H')}. Stores the energy in the magnetic field (green lines). Current right now: ${BT.fmt(c.i, 'A')}.`));
          wicklung(g, 530, 670, 220, 24, 8);
          BT.text(s, 470, 226, 'Spule L', 'klein-beschr', 'end');   // links neben den Feldlinien
          c.f = new BT.Fluss(s, 'M200,240 L200,330 L600,330 L600,290 L600,150 L600,80 L200,80 L200,200', 34);
          // Energiebalken
          BT.text(s, 735, 70, 'Energie', 'klein-beschr');
          BT.el(s, 'rect', { x: 715, y: 80, width: 18, height: 200, class: 'graph-flaeche' });
          BT.el(s, 'rect', { x: 740, y: 80, width: 18, height: 200, class: 'graph-flaeche' });
          c.wc = BT.el(s, 'rect', { x: 715, y: 80, width: 18, height: 0, style: 'fill:var(--feld)' });
          c.wl = BT.el(s, 'rect', { x: 740, y: 80, width: 18, height: 0, style: 'fill:var(--magnet)' });
          BT.hilfe(BT.treffer(s, 710, 60, 55, 245), 'Energiebalken', 'Links (violett): Energie im elektrischen Feld des Kondensators, rechts (grün): Energie im Magnetfeld der Spule. Die Summe bleibt gleich – nur der Widerstand nimmt Energie weg.');
          BT.text(s, 724, 298, 'W_C', 'klein-beschr'); BT.text(s, 749, 298, 'W_L', 'klein-beschr');
          c.graph = new BT.Zeitgraph(s, { x: 80, y: 385, b: 680, h: 115, spanne: 8, ymin: -11, ymax: 11, ymaxText: '+', yminText: '−',
            kurven: [{ klasse: 'kurve1', name: 'Spannung u_C' }, { klasse: 'kurve3', name: 'Strom i (skaliert)' }] });
        },
        aenderung(c, was) {
          if (was === 'start') { c.u = 10; c.i = 0; c.graph.leeren(); }
        },
        update(c, dt) {
          const { L, C, R } = c.p, n = 40, h = dt / 500 / n;
          for (let k = 0; k < n; k++) { c.i += (c.u - R * c.i) / L * h; c.u -= c.i / C * h; }
          const Z = Math.sqrt(L / C), f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
          const W0 = 0.5 * C * 100, Wc = 0.5 * C * c.u * c.u, Wl = 0.5 * L * c.i * c.i;
          c.wc.setAttribute('y', 280 - 200 * Wc / W0); c.wc.setAttribute('height', 200 * Wc / W0);
          c.wl.setAttribute('y', 280 - 200 * Wl / W0); c.wl.setAttribute('height', 200 * Wl / W0);
          const a = BT.clamp(Math.abs(c.u) / 10, 0, 1);
          c.efeld.setAttribute('opacity', a.toFixed(2));
          const n6 = Math.round(a * 6);
          c.plus.forEach((t, k) => { t.textContent = k < n6 ? (c.u > 0 ? '+' : '−') : ''; t.style.fill = c.u > 0 ? 'var(--loch)' : 'var(--elektron)'; });
          c.minus.forEach((t, k) => { t.textContent = k < n6 ? (c.u > 0 ? '−' : '+') : ''; t.style.fill = c.u > 0 ? 'var(--elektron)' : 'var(--loch)'; });
          c.bfeld.setAttribute('opacity', BT.clamp(Math.abs(c.i) * Z / 10, 0, 1).toFixed(2));
          // Elektronen fließen entgegen der technischen Stromrichtung (i > 0: technisch im Uhrzeigersinn oben nach rechts)
          c.f.setV(-160 * c.i * Z / 10); c.f.step(dt);
          c.graph.add(c.t, [c.u, c.i * Z]);
          c.anzeige('Resonanzfrequenz f₀', BT.fmt(f0, 'Hz'));
          c.anzeige('Periodendauer T (echt)', BT.fmt(1 / f0, 's'));
          c.anzeige('Spannung u_C', BT.fmt(c.u, 'V'));
          c.anzeige('Strom i', BT.fmt(c.i, 'A'));
          c.anzeige('Energie im E-Feld', Math.round(100 * Wc / W0) + ' %');
          c.anzeige('Energie im B-Feld', Math.round(100 * Wl / W0) + ' %');
        },
      },
    ],
  });
})();
