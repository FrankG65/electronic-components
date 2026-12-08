/* Bauteil: Relais */
(() => {
  const L = 0.1, RSP = 120, U = 12, ZEITLUPE = 300, R_FUNKE = 10000;
  const I_AN = 0.07, I_AB = 0.035; // Anzugs- und Abfallstrom
  const DREH = { x: 450, y: 110 };  // Drehpunkt des Ankers

  BT.register({
    id: 'relais',
    name: 'Relais',
    kurz: 'Ein elektromagnetischer Schalter: Ein kleiner Steuerstrom schaltet einen getrennten Laststromkreis.',
    symbol(svg) {
      BT.el(svg, 'rect', { x: 20, y: 32, width: 44, height: 36, class: 'symbol' });
      BT.el(svg, 'line', { x1: 28, y1: 68, x2: 56, y2: 32, class: 'draht' });
      BT.draht(svg, [[42, 10], [42, 32]]); BT.draht(svg, [[42, 68], [42, 90]]);
      BT.el(svg, 'line', { x1: 64, y1: 50, x2: 100, y2: 50, class: 'draht duenn', 'stroke-dasharray': '4 4' });
      BT.draht(svg, [[120, 90], [120, 70], [104, 38]]);
      BT.draht(svg, [[132, 10], [132, 34], [124, 34]]);
    },
    abschnitte: {
      aufbau: `
        <p>Ein klassisches elektromechanisches Relais besteht aus:</p>
        <ul>
          <li><b>Spule</b> mit Eisenkern (Elektromagnet) – der Steuerkreis</li>
          <li><b>Joch</b>: Eisenteil, das den magnetischen Kreis schließt</li>
          <li><b>Anker</b>: beweglicher Eisenhebel, der vom Kern angezogen wird</li>
          <li><b>Rückstellfeder</b>: zieht den Anker zurück, wenn die Spule stromlos ist</li>
          <li><b>Kontaktsatz</b>: Schließer (NO, <i>normally open</i>), Öffner (NC, <i>normally closed</i>) oder Wechsler (COM, NO und NC)</li>
        </ul>
        <p>Steuerkreis und Lastkreis sind <b>galvanisch getrennt</b> – es gibt keine leitende Verbindung zwischen ihnen. Typische Spulenspannungen: 5 V, 12 V, 24 V; Kontakte schalten z.&nbsp;B. 230 V / 10 A.</p>
        <p>Verwandte: <b>Reed-Relais</b> (Kontaktzungen im Glasröhrchen), <b>Schütz</b> (großes Relais für Motoren), <b>Halbleiterrelais</b> (SSR, ohne bewegte Teile, mit Optokoppler und Triac/MOSFET).</p>`,
      funktion: `
        <p>Fließt Strom durch die Spule, entsteht ein Magnetfeld, das den Anker anzieht. Der Anker bewegt die Kontaktfeder – der Lastkontakt schließt (Schließer). Wird der Spulenstrom abgeschaltet, zieht die Feder den Anker zurück.</p>
        <p><b>Hysterese:</b> Zum Anziehen ist ein größerer Strom nötig (<b>Anzugsstrom</b>) als zum Halten, denn bei angezogenem Anker ist der Luftspalt klein und das Magnetfeld stärker. Der Anker fällt erst bei einem deutlich kleineren Strom ab (<b>Abfallstrom</b>). Dadurch „flattert“ das Relais nicht.</p>
        <p><b>Abschalt-Spannungsspitze:</b> Die Spule ist eine Induktivität und will den Strom beim Abschalten weitertreiben. Ohne Schutz entsteht eine Spannungsspitze von hunderten Volt – sie erzeugt Funken am Schalter und zerstört Transistoren. Eine <b>Freilaufdiode</b> antiparallel zur Spule übernimmt den Strom und begrenzt die Spitze auf ≈ 0,7 V (dafür fällt das Relais etwas später ab).</p>`,
      formeln: `
        <span class="formel">I<sub>Spule</sub> = U<sub>Spule</sub> / R<sub>Spule</sub> &nbsp;&nbsp; (Endwert)</span>
        <span class="formel">τ = L / R<sub>Spule</sub> &nbsp;&nbsp; (Anzugsverzögerung)</span>
        <span class="formel">u<sub>Spitze</sub> = −L · di/dt &nbsp;&nbsp; (beim Abschalten, sehr groß ohne Freilaufdiode)</span>
        <span class="formel">P<sub>Spule</sub> = U² / R<sub>Spule</sub></span>
        <p>In der Animation: U = 12 V, R<sub>Spule</sub> = 120 Ω, L = 0,1 H → I = 100 mA, τ ≈ 0,83 ms; Anzug bei 70 mA, Abfall bei 35 mA. <i>Zeitlupe 300×.</i></p>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th></tr>
          <tr><td>Nennspannung der Spule</td><td>z.&nbsp;B. 5 V, 12 V, 24 V (DC) oder 230 V (AC)</td></tr>
          <tr><td>Spulenwiderstand</td><td>bestimmt Steuerstrom und Leistungsaufnahme</td></tr>
          <tr><td>Kontaktbelastbarkeit</td><td>maximale Schaltspannung und -strom, z.&nbsp;B. 250 V AC / 10 A</td></tr>
          <tr><td>Anzugs-/Abfallspannung</td><td>z.&nbsp;B. ≤ 75 % bzw. ≥ 10 % der Nennspannung</td></tr>
          <tr><td>Schaltzeit</td><td>typisch 5 … 15 ms</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Netzspannung schalten</b> mit einem Mikrocontroller (Lampen, Pumpen, Heizungen) – sicher getrennt</li>
          <li><b>Kfz-Technik</b>: Hupe, Scheinwerfer, Anlasser (große Ströme mit kleinem Schalter)</li>
          <li><b>Selbsthaltung</b> und Verriegelungen in der Steuerungstechnik</li>
          <li><b>Umschalten</b> von Signalen, z.&nbsp;B. Lautsprecher-Einschaltverzögerung</li>
          <li>Historisch: <b>Relais-Computer</b> (Zuse Z3, 1941) und Telefonvermittlungen</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Diode (Freilaufdiode):</b> unverzichtbar, siehe Animation – ohne sie Funken und Spannungsspitze.</li>
          <li><b>Mit Transistor/MOSFET:</b> Ein Mikrocontroller-Pin kann die Spule (oft 30–100 mA) nicht direkt treiben – ein Transistor schaltet sie.</li>
          <li><b>Mit LED:</b> Kontroll-LED mit Vorwiderstand parallel zur Spule zeigt den Schaltzustand.</li>
          <li><b>Mit Kondensator:</b> parallel zur Spule → Abfallverzögerung; RC-Glied (Snubber) über den Kontakten verringert Funken beim Schalten induktiver Lasten.</li>
          <li><b>Mit Spule:</b> Das Relais <i>ist</i> eine Spule – alle Gesetze der Induktivität (τ = L/R) gelten.</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Relais schaltet eine Lampe – mit und ohne Freilaufdiode',
        beschreibung: 'Links der Steuerkreis mit Taster und Spule, rechts der getrennte Lastkreis mit Lampe. Beobachte Magnetfeld, Anker und Kontakt. Schalte die Freilaufdiode aus und dann den Taster aus: Es entsteht eine gefährliche Spannungsspitze (Funke). <i>Zeitlupe 300×.</i>',
        viewBox: '0 0 800 520',
        regler: [
          { id: 'ein', label: 'Taster (Steuerkreis)', typ: 'schalter', wert: false, an: 'Ein', aus: 'Aus' },
          { id: 'diode', label: 'Freilaufdiode', typ: 'schalter', wert: true, an: 'eingebaut', aus: 'fehlt' },
        ],
        setup(c) {
          const s = c.svg; c.i = 0; c.u = 0; c.winkel = -12; c.zu = false; c.spitze = 0;
          // Steuerkreis
          BT.zweipol(s, 'bat', 60, 130, 60, 300, { hilfeText: 'Versorgt den Steuerkreis mit 12 V.' }); BT.text(s, 30, 220, '12 V', 'beschr', 'end');
          BT.draht(s, [[60, 130], [60, 60], [110, 60]]);
          c.schalter = BT.zweipol(s, 'schalter', 110, 60, 190, 60, { halb: 22, hilfe: ['Taster', ''], hilfeText: () => BT.T(`Gerade ${c.p.ein ? 'geschlossen' : 'offen'}. Schaltet den kleinen Steuerstrom durch die Spule. Beim Öffnen ohne Freilaufdiode entsteht hier ein Funke.`, `Currently ${c.p.ein ? 'closed' : 'open'}. Switches the small control current through the coil. When it opens without a flyback diode, a spark appears here.`) }).g;
          BT.text(s, 150, 40, 'Taster', 'klein-beschr');
          c.funke = BT.el(s, 'path', { d: 'M 165 40 l 8 12 l -6 2 l 10 14 l -14 -10 l 6 -2 z', class: 'funke deko', opacity: 0 });
          BT.draht(s, [[190, 60], [320, 60], [320, 120]]);
          BT.draht(s, [[320, 290], [320, 340], [60, 340], [60, 300]]);
          BT.knoten(s, 320, 60 + 40); BT.knoten(s, 320, 315);
          c.diodeG = BT.el(s, 'g');
          // Spule mit Kern
          c.feld = BT.el(s, 'g', { opacity: 0 });
          for (let k = 0; k < 3; k++) BT.el(c.feld, 'ellipse', { cx: 320, cy: 200, rx: 45 + k * 28, ry: 95 + k * 18, class: 'magnetlinie', 'stroke-dasharray': '8 7' });
          c.feld.classList.add('deko');
          BT.hilfe(BT.el(s, 'rect', { x: 305, y: 120, width: 30, height: 170, class: 'metall' }), 'Spule mit Eisenkern', () => BT.T(`Elektromagnet: Fließt Strom (gerade ${BT.fmt(c.i, 'A')}), wird der Eisenkern magnetisch und zieht den Anker an. Anzug ab 70 mA, Abfall erst unter 35 mA.`, `Electromagnet: when current flows (right now ${BT.fmt(c.i, 'A')}), the iron core becomes magnetic and pulls in the armature. Pull-in from 70 mA, drop-out only below 35 mA.`));
          for (let k = 0; k < 9; k++) BT.el(s, 'path', { d: `M 296 ${136 + k * 17} C 300 ${142 + k * 17}, 340 ${136 + k * 17}, 344 ${128 + k * 17}`, class: 'draht', style: 'stroke:#b45309;stroke-width:3.2' });
          BT.text(s, 352, 282, 'Spule', 'klein-beschr', 'start');
          // Joch
          BT.hilfe(BT.el(s, 'path', { d: 'M 305 290 L 305 300 L 460 300 L 460 118 L 445 118 L 445 290 L 335 290 Z', class: 'metall', opacity: 0.8 }), 'Joch', 'Eisenteil, das den magnetischen Kreis vom Kern zum Anker schließt. Es trägt auch das Lager (Drehpunkt) des Ankers.');
          BT.text(s, 395, 316, 'Joch', 'klein-beschr');
          // Anker (Hebel um Drehpunkt)
          c.anker = BT.hilfe(BT.el(s, 'g'), 'Anker', () => BT.T(`Beweglicher Eisenhebel, der sich um den Drehpunkt dreht. Gerade ${c.zu ? 'angezogen – der rechte Arm drückt auf den Kontakt' : 'abgefallen – die Feder hält ihn oben'}.`, `Movable iron lever that turns around the pivot. Currently ${c.zu ? 'pulled in – the right arm presses on the contact' : 'released – the spring holds it up'}.`));
          BT.el(c.anker, 'rect', { x: 296, y: 104, width: 154, height: 10, class: 'metall' });
          BT.el(c.anker, 'line', { x1: 450, y1: 109, x2: 572, y2: 109, class: 'draht dick' });
          BT.el(c.anker, 'circle', { cx: 572, cy: 109, r: 5, class: 'knoten' });
          BT.el(s, 'circle', { cx: DREH.x, cy: DREH.y, r: 5, class: 'knoten' });
          BT.text(s, 375, 92, 'Anker', 'klein-beschr');
          c.feder = BT.hilfe(BT.el(s, 'path', { class: 'draht duenn' }), 'Rückstellfeder', 'Zieht den Anker zurück, sobald das Magnetfeld zu schwach wird.', { fokus: false });
          BT.text(s, 300, 30, 'Feder', 'klein-beschr', 'start');
          // fester Kontakt und Lastkreis
          BT.hilfe(BT.el(s, 'rect', { x: 560, y: 96, width: 24, height: 8, class: 'metall' }), 'Kontakt (Schließer)', () => BT.T(`Fester Gegenkontakt. Berührt ihn der Ankerarm, ist der Lastkreis geschlossen. Gerade: ${c.winkel > -1.5 ? 'geschlossen' : 'offen'}.`, `Fixed counter contact. When the armature arm touches it, the load circuit is closed. Right now: ${c.winkel > -1.5 ? 'closed' : 'open'}.`));
          BT.text(s, 500, 170, 'Kontakt (Schließer)', 'klein-beschr', 'start');   // unterhalb: daneben ist kein Platz, der englische Text ist länger
          BT.draht(s, [[572, 96], [572, 40], [720, 40], [720, 90]]);
          c.glow = BT.el(s, 'circle', { cx: 720, cy: 130, r: 30, class: 'deko' });
          BT.zweipol(s, 'lampe', 720, 90, 720, 170, { halb: 26, hilfeText: 'Last im getrennten Stromkreis (24 V). Leuchtet, wenn der Relaiskontakt geschlossen ist.' });
          BT.text(s, 676, 135, 'Lampe', 'klein-beschr', 'end');   // links neben der Lampe: rechts ist der Rand der Zeichenfläche
          BT.zweipol(s, 'bat', 720, 210, 720, 330, { hilfeText: 'Versorgt den Lastkreis mit 24 V. Steuer- und Lastkreis haben keine leitende Verbindung (galvanische Trennung).' }); BT.text(s, 755, 275, '24 V', 'beschr', 'start');
          BT.draht(s, [[720, 170], [720, 210]]);
          BT.draht(s, [[720, 330], [720, 370], [480, 370], [480, 140], [DREH.x, DREH.y]]);   // endet genau am Drehpunkt (Lager = Anschluss des Ankers)
          BT.text(s, 600, 395, 'Lastkreis (galvanisch getrennt)', 'klein-beschr');
          BT.text(s, 190, 365, 'Steuerkreis', 'klein-beschr');
          c.fS = new BT.Fluss(s, 'M60,300 L60,340 L320,340 L320,290 L320,120 L320,60 L190,60 L110,60 L60,60 L60,130', 34);
          c.fD = new BT.Fluss(s, 'M320,100 L230,100 L230,315 L320,315 L320,290 L320,120 L320,100', 18);
          c.fL = new BT.Fluss(s, 'M720,330 L720,370 L480,370 L480,140 L450,110 L572,109 L572,40 L720,40 L720,90 L720,170 L720,210', 30);
          c.zustand = BT.text(s, 630, 470, '', 'beschr');
          c.graph = new BT.Zeitgraph(s, { x: 60, y: 410, b: 380, h: 95, spanne: 4, ymin: -40, ymax: 15, ymaxText: '+15 V', yminText: '−40 V',
            kurven: [{ klasse: 'kurve1', name: 'i (·120 Ω)' }, { klasse: 'kurve2', name: 'u_Spule' }] });
        },
        aenderung(c, was) {
          c.schalter.setzen(c.p.ein);
          c.diodeG.remove(); c.diodeG = BT.el(c.svg, 'g');
          if (c.p.diode) {
            BT.draht(c.diodeG, [[320, 100], [230, 100], [230, 140]]);
            BT.zweipol(c.diodeG, 'D', 230, 280, 230, 140, { halb: 18, hilfe: ['Freilaufdiode', ''], hilfeText: 'Liegt in Sperrrichtung parallel zur Spule. Im Betrieb fließt kein Strom durch sie. Beim Abschalten übernimmt sie den Spulenstrom und verhindert die gefährliche Spannungsspitze.' });
            BT.draht(c.diodeG, [[230, 280], [230, 315], [320, 315]]);
            BT.text(c.diodeG, 205, 215, 'Freilauf-', 'klein-beschr', 'end');
            BT.text(c.diodeG, 205, 231, 'diode', 'klein-beschr', 'end');
          }
          if (was === 'ein' && !c.p.ein) c.spitze = 0;
        },
        update(c, dt) {
          const n = 20, h = dt / ZEITLUPE / n;
          for (let k = 0; k < n; k++) {
            if (c.p.ein) c.u = U - 0, c.i += (U - RSP * c.i) / L * h;
            else if (c.i > 1e-6) {
              const uSp = c.p.diode ? -(0.7 + 0 * c.i) : -R_FUNKE * c.i;
              c.u = uSp; c.i += (uSp - RSP * c.i) / L * h;
              if (c.i < 0) c.i = 0;
            } else { c.i = 0; c.u = 0; }
          }
          if (!c.p.ein && c.i <= 1e-6) c.u = 0;
          c.spitze = Math.min(c.spitze, c.u);
          if (c.i > I_AN) c.zu = true;
          if (c.i < I_AB) c.zu = false;
          const ziel = c.zu ? 0 : -12;
          c.winkel += BT.clamp(ziel - c.winkel, -60 * dt, 60 * dt); // mechanische Trägheit
          c.anker.setAttribute('transform', `rotate(${-c.winkel} ${DREH.x} ${DREH.y})`);
          const rad = -c.winkel * Math.PI / 180, ax = DREH.x - 140 * Math.cos(rad), ay = DREH.y - 140 * Math.sin(rad);
          c.feder.setAttribute('d', `M ${ax.toFixed(1)} ${(ay - 4).toFixed(1)} l 6 -8 l -12 -8 l 12 -8 l -12 -8 l 6 -8 L ${ax.toFixed(1)} 30`);
          const kontakt = c.winkel > -1.5;
          c.feld.setAttribute('opacity', BT.clamp(c.i / 0.1, 0, 1).toFixed(2));
          c.feld.querySelectorAll('ellipse').forEach((e, k) => e.setAttribute('stroke-dashoffset', (-c.t * 50 * c.i / 0.1 - k * 5).toFixed(1)));
          c.funke.setAttribute('opacity', !c.p.ein && c.u < -50 ? (0.6 + 0.4 * Math.random()).toFixed(2) : 0);
          BT.leuchte(c.glow, [250, 204, 21], kontakt ? 1 : 0);
          c.glow.style.opacity = kontakt ? 1 : 0;
          const vS = BT.vAusStrom(c.i, 0.01);
          c.fS.setV(c.p.ein ? vS : 0); c.fS.sichtbar(c.p.ein);
          c.fD.setV(!c.p.ein && c.p.diode ? vS : 0); c.fD.sichtbar(!c.p.ein && c.p.diode && c.i > 1e-4);
          c.fL.setV(kontakt ? 120 : 0); c.fL.sichtbar(kontakt);
          [c.fS, c.fD, c.fL].forEach(f => f.step(dt));
          c.graph.add(c.t, [c.i * RSP, c.u]);
          BT.setText(c.zustand, kontakt ? 'Kontakt geschlossen – Lampe an' : 'Kontakt offen – Lampe aus');
          c.anzeige('Spulenstrom i', BT.fmt(c.i, 'A'));
          c.anzeige('Spannung an der Spule', BT.fmt(c.u, 'V'), c.u < -50);
          c.anzeige('Anker', c.zu ? 'angezogen' : 'abgefallen');
          c.anzeige('Lastkontakt', kontakt ? 'geschlossen' : 'offen', kontakt);
          c.anzeige('Letzte Abschaltspitze', c.spitze < -0.01 ? BT.fmt(c.spitze, 'V') : '–', c.spitze < -50);
          c.anzeige('Anzug / Abfall bei', '70 mA / 35 mA');
        },
      },
    ],
  });
})();
