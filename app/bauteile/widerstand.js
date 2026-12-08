/* Bauteil: Widerstand */
(() => {
  const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
  const WERTE = [];
  for (const dek of [10, 100, 1000]) for (const e of E12) WERTE.push(Math.round(e * dek * 10) / 10);
  WERTE.push(10000);
  const FARBEN = [['schwarz', '#111', 'black'], ['braun', '#7c4a1e', 'brown'], ['rot', '#dc2626', 'red'], ['orange', '#f97316', 'orange'], ['gelb', '#facc15', 'yellow'],
    ['grün', '#16a34a', 'green'], ['blau', '#2563eb', 'blue'], ['violett', '#7c3aed', 'violet'], ['grau', '#9ca3af', 'grey'], ['weiß', '#f9fafb', 'white']];

  /** 4-Ring-Farbcode: zwei Ziffern, Multiplikator, Toleranz (Gold = ±5 %). */
  function farbcode(R) {
    const exp = Math.floor(Math.log10(R)) - 1;
    const zz = Math.round(R / Math.pow(10, exp));
    const d1 = Math.floor(zz / 10), d2 = zz % 10;
    return [d1, d2, exp];
  }

  BT.register({
    id: 'widerstand',
    name: 'Widerstand',
    kurz: 'Begrenzt den Strom und wandelt elektrische Energie in Wärme um.',
    symbol(svg) {
      BT.zweipol(svg, 'R', 15, 50, 145, 50, { halb: 32 });
      BT.text(svg, 80, 28, 'R', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Festwiderstand besteht aus einem <b>Trägerkörper</b> (meist Keramik), auf den eine <b>Widerstandsschicht</b> aufgebracht ist, zwei <b>Anschlusskappen</b> mit Drähten und einer isolierenden <b>Lackschicht</b>. Bauformen:</p>
        <table>
          <tr><th>Bauform</th><th>Widerstandsmaterial</th><th>Eigenschaften</th></tr>
          <tr><td>Kohleschicht</td><td>Kohlenstoff-Schicht, wendelförmig eingeschliffen</td><td>billig, Toleranz ±5 %, etwas Rauschen</td></tr>
          <tr><td>Metallschicht</td><td>dünne Metalllegierung (z.&nbsp;B. Nickel-Chrom)</td><td>Toleranz ±1 % oder besser, rauscharm, temperaturstabil</td></tr>
          <tr><td>Drahtwiderstand</td><td>Widerstandsdraht (z.&nbsp;B. Konstantan) auf Keramikkörper</td><td>hohe Belastbarkeit (Watt-Bereich), aber Induktivität</td></tr>
          <tr><td>SMD-Widerstand</td><td>Dickschicht auf Keramikplättchen</td><td>winzig, für automatische Bestückung</td></tr>
        </table>
        <p>Der Widerstandswert wird durch die <b>Länge der Wendel</b> eingestellt: Ein Laser oder eine Schleifscheibe schneidet eine Spirale in die Schicht – je länger und schmaler der Pfad, desto größer der Widerstand. Bedrahtete Widerstände tragen einen <b>Farbcode</b> (Farbringe), SMD-Widerstände einen Zahlencode (z.&nbsp;B. „472“ = 47·10² Ω = 4,7 kΩ).</p>`,
      funktion: `
        <p>In einem Metall bewegen sich freie Elektronen. Legt man eine Spannung an, werden sie vom elektrischen Feld beschleunigt, stoßen aber ständig mit den schwingenden Atomrümpfen des Kristallgitters zusammen und geben dabei Energie ab – das Material erwärmt sich. Diese „Behinderung“ der Ladungsträger nennt man <b>elektrischen Widerstand</b>.</p>
        <p>Für viele Materialien gilt bei konstanter Temperatur das <b>Ohmsche Gesetz</b>: Der Strom ist proportional zur Spannung. Die Kennlinie <i>I(U)</i> ist eine Gerade, deren Steigung der Leitwert <i>G = 1/R</i> ist.</p>
        <p class="merke">Ein Widerstand „verbraucht“ keinen Strom: Was hineinfließt, fließt auch wieder heraus. Er wandelt aber elektrische <b>Leistung</b> in Wärme um.</p>`,
      formeln: `
        <span class="formel">U = R · I &nbsp;&nbsp;⇔&nbsp;&nbsp; I = U / R &nbsp;&nbsp;(Ohmsches Gesetz)</span>
        <span class="formel">P = U · I = I² · R = U² / R</span>
        <span class="formel">R = ρ · l / A &nbsp;&nbsp;(Drahtwiderstand: ρ spezifischer Widerstand, l Länge, A Querschnitt)</span>
        <span class="formel">Reihe: R<sub>ges</sub> = R₁ + R₂ &nbsp;&nbsp;·&nbsp;&nbsp; Parallel: 1/R<sub>ges</sub> = 1/R₁ + 1/R₂</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Nennwert</td><td>Widerstand in Ohm (Ω), genormt nach E-Reihen (E12, E24, E96)</td><td>1 Ω … 10 MΩ</td></tr>
          <tr><td>Toleranz</td><td>erlaubte Abweichung vom Nennwert</td><td>±1 %, ±5 %</td></tr>
          <tr><td>Belastbarkeit</td><td>maximale Dauerleistung</td><td>0,25 W (bedrahtet), 0,1 W (SMD 0603)</td></tr>
          <tr><td>TK</td><td>Temperaturkoeffizient: Änderung pro Kelvin</td><td>50 … 250 ppm/K</td></tr>
        </table>
        <p><b>Farbcode (4 Ringe):</b> 1. Ziffer, 2. Ziffer, Multiplikator (Zehnerpotenz), Toleranz. Farben 0–9: schwarz, braun, rot, orange, gelb, grün, blau, violett, grau, weiß. Gold = ±5 %, Silber = ±10 %.</p>`,
      anwendungen: `
        <ul>
          <li><b>Strombegrenzung</b>, z.&nbsp;B. Vorwiderstand einer LED</li>
          <li><b>Spannungsteiler</b> zum Herabsetzen oder Messen von Spannungen</li>
          <li><b>Pull-up-/Pull-down-Widerstände</b> an Digitaleingängen (definierter Pegel)</li>
          <li><b>Basiswiderstand</b> eines Transistors</li>
          <li><b>Strommessung</b> über einen kleinen Messwiderstand (Shunt)</li>
          <li><b>Heizelemente</b> (Toaster, Heizdraht) – hier ist die Wärme erwünscht</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Kondensator → RC-Glied:</b> Der Widerstand bestimmt, wie schnell sich der Kondensator lädt (Zeitkonstante τ = R·C). Grundlage für Filter, Verzögerungen und Taktgeber.</li>
          <li><b>Mit Spule → RL-Glied:</b> Der Strom durch die Spule steigt mit τ = L/R an; der Widerstand dämpft auch Schwingkreise.</li>
          <li><b>Mit LED/Diode:</b> Der Vorwiderstand legt den Strom fest, denn eine Diode allein hat oberhalb der Schwellspannung kaum Widerstand.</li>
          <li><b>Mit Transistor:</b> Basis- bzw. Gatewiderstand begrenzt den Steuerstrom, Kollektorwiderstand macht aus Stromänderungen Spannungsänderungen (Verstärker).</li>
          <li><b>Mit anderen Widerständen:</b> Reihen- und Parallelschaltung ergeben neue Gesamtwerte (siehe zweite Animation).</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Ohmsches Gesetz: Strom, Spannung und Wärme',
        beschreibung: 'Eine Batterie treibt Elektronen durch den Widerstand. Ändere Spannung und Widerstand und beobachte Stromstärke, Erwärmung und den Farbcode.',
        regler: [
          { id: 'U', label: 'Spannung U', min: 0, max: 12, schritt: 0.1, wert: 6, einheit: 'V' },
          { id: 'i', label: 'Widerstand R (E12-Reihe)', min: 0, max: WERTE.length - 1, schritt: 1, wert: 12, format: i => BT.fmt(WERTE[i], 'Ω') },
        ],
        setup(c) {
          const s = c.svg;
          BT.draht(s, [[80, 90], [560, 90], [560, 330], [80, 330]]);
          BT.el(s, 'line', { x1: 80, y1: 90, x2: 80, y2: 330, class: 'draht' });
          BT.el(s, 'rect', { x: 64, y: 180, width: 32, height: 60, fill: 'var(--flaeche)' });
          BT.zweipol(s, 'bat', 80, 150, 80, 270, { hilfeText: () => BT.T(`Liefert gerade ${BT.fmt(c.p.U, 'V')}. Langer dünner Strich = Pluspol, kurzer dicker Strich = Minuspol. Die Batterie „pumpt“ die Elektronen durch den Stromkreis.`, `Supplies ${BT.fmt(c.p.U, 'V')} right now. Long thin line = positive terminal, short thick line = negative terminal. The battery “pumps” the electrons around the circuit.`) });
          BT.text(s, 112, 196, '+', 'gross-beschr'); BT.text(s, 112, 238, '−', 'gross-beschr');
          c.uText = BT.text(s, 40, 215, '', 'beschr');
          // großer Widerstandskörper
          BT.el(s, 'rect', { x: 230, y: 64, width: 180, height: 52, rx: 22, fill: 'var(--flaeche)' });
          c.koerper = BT.el(s, 'rect', { x: 230, y: 64, width: 180, height: 52, rx: 22, class: 'symbol' });
          c.waerme = BT.el(s, 'g', { opacity: 0 });
          for (let i = 0; i < 4; i++) BT.el(c.waerme, 'path', { d: `M ${262 + i * 38} 54 q -8 -10 0 -20 q 8 -10 0 -20`, stroke: '#ef4444', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' });
          c.ringe = [];
          [258, 288, 318, 378].forEach(x => c.ringe.push(BT.el(s, 'rect', { x, y: 64, width: 14, height: 52 })));
          c.ringe[3].setAttribute('fill', '#c9a227');
          c.ringe.forEach((r, i) => BT.hilfe(r, ['1. Farbring: erste Ziffer', '2. Farbring: zweite Ziffer', '3. Farbring: Multiplikator', '4. Farbring: Toleranz'][i],
            i < 2 ? 'Ziffern-Farben: schwarz 0, braun 1, rot 2, orange 3, gelb 4, grün 5, blau 6, violett 7, grau 8, weiß 9.'
              : i === 2 ? 'Gibt an, wie viele Nullen an die zwei Ziffern angehängt werden (Gold = ×0,1).' : 'Gold bedeutet ±5 %: Der echte Wert darf so viel vom aufgedruckten abweichen.'));
          BT.hilfe(c.koerper, 'Widerstandskörper', () => BT.T(`Keramikkörper mit Widerstandsschicht. Hier stoßen die Elektronen an die Atome (graue Punkte) und geben Energie als Wärme ab. Gerade: R = ${BT.fmt(c.R, 'Ω')}, I = ${BT.fmt(c.I, 'A')}, P = ${BT.fmt(c.I * c.I * c.R, 'W')}.`, `Ceramic body with a resistive layer. Here the electrons bump into the atoms (grey dots) and give off energy as heat. Right now: R = ${BT.fmt(c.R, 'Ω')}, I = ${BT.fmt(c.I, 'A')}, P = ${BT.fmt(c.I * c.I * c.R, 'W')}.`));
          BT.hilfe(c.waerme, 'Wärme', 'Die Wellenlinien zeigen die Erwärmung. Je größer die Leistung P = U · I, desto heißer wird der Widerstand – ein kleiner Widerstand verträgt etwa 0,25 W.', { fokus: false });
          // Gitteratome im Widerstand
          for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++)
            BT.el(s, 'circle', { cx: 246 + i * 21, cy: 80 + j * 20, r: 4.5, fill: 'var(--metall)', opacity: 0.55, class: 'deko' });
          c.fluss = new BT.Fluss(s, 'M80,210 L80,330 L560,330 L560,90 L80,90 Z', 46);
          BT.text(s, 320, 150, 'Widerstand R', 'beschr');
          c.cText = BT.text(s, 320, 172, '', 'klein-beschr');
          BT.text(s, 320, 362, 'Elektronen fließen vom Minuspol (−) durch den Widerstand zum Pluspol (+)', 'klein-beschr');
          BT.el(s, 'path', { d: 'M 470 300 l 40 0 m -10 -6 l 10 6 l -10 6', class: 'draht duenn' });
          BT.text(s, 490, 290, 'Elektronen', 'klein-beschr');
          c.kl = new BT.Kennlinie(s, { x: 610, y: 110, b: 170, h: 200, xmin: 0, xmax: 12, ymin: 0, ymax: 0.15, xname: 'U in V', yname: 'I in A', titel: 'Kennlinie I(U)', fn: u => u / 100 });
          BT.text(s, 695, 345, 'Steigung = 1/R', 'klein-beschr');
        },
        aenderung(c) {
          const R = WERTE[c.p.i], U = c.p.U, I = U / R, P = U * I;
          c.R = R; c.I = I;
          c.kl.setFn(u => u / R); c.kl.setPunkt(U, I);
          BT.setText(c.uText, BT.fmt(U, 'V', 3));
          const [d1, d2, m] = farbcode(R);
          c.ringe[0].setAttribute('fill', FARBEN[d1][1]); c.ringe[1].setAttribute('fill', FARBEN[d2][1]);
          c.ringe[2].setAttribute('fill', m < 0 ? '#c9a227' : FARBEN[m][1]);
          const mName = m < 0 ? 'gold (×0,1)' : FARBEN[m][0];
          const mNameEn = m < 0 ? 'gold (×0.1)' : FARBEN[m][2];
          BT.setText(c.cText, BT.T(`Farbcode: ${FARBEN[d1][0]} – ${FARBEN[d2][0]} – ${mName} – gold`, `Colour code: ${FARBEN[d1][2]} – ${FARBEN[d2][2]} – ${mNameEn} – gold`));
          const heiss = BT.clamp(P / 3, 0, 1);
          c.koerper.style.fill = `rgba(239,68,68,${(heiss * 0.6).toFixed(2)})`;
          c.waerme.setAttribute('opacity', heiss.toFixed(2));
          c.fluss.setV(BT.vAusStrom(I, 0.01));
          c.anzeige('Strom I = U/R', BT.fmt(I, 'A'));
          c.anzeige('Leistung P = U·I', BT.fmt(P, 'W'), P > 0.25);
          c.anzeige('Widerstand R', BT.fmt(R, 'Ω'));
          c.anzeige('Leitwert G = 1/R', BT.fmt(1 / R, 'S'));
          if (P > 0.25) c.anzeige('Hinweis', 'über 0,25 W – zu heiß!', true);
          else c.anzeige('Hinweis', 'Belastung ok (≤ 0,25 W)');
        },
        update(c, dt) { c.fluss.step(dt); },
      },
      {
        titel: 'Reihen- und Parallelschaltung',
        beschreibung: 'Zwei Widerstände an 9 V: In Reihe teilen sie sich die Spannung, parallel teilen sie sich den Strom.',
        regler: [
          { id: 'art', label: 'Schaltungsart', typ: 'auswahl', wert: 'reihe', optionen: [['reihe', 'Reihenschaltung'], ['parallel', 'Parallelschaltung']] },
          { id: 'R1', label: 'R₁', min: 100, max: 1000, schritt: 10, wert: 220, einheit: 'Ω' },
          { id: 'R2', label: 'R₂', min: 100, max: 1000, schritt: 10, wert: 470, einheit: 'Ω' },
        ],
        setup(c) { c.ebene = BT.el(c.svg, 'g'); c.gebaut = false; },
        aenderung(c, was) {
          const U = 9, { R1, R2 } = c.p, reihe = c.p.art === 'reihe';
          if (!c.gebaut || was === 'art') {
            c.ebene.remove(); c.ebene = BT.el(c.svg, 'g'); const s = c.ebene; c.gebaut = true;
            BT.zweipol(s, 'bat', 100, 120, 100, 320, { hilfeText: 'Liefert 9 V. Langer dünner Strich = Pluspol, kurzer dicker Strich = Minuspol.' });
            BT.text(s, 60, 225, '9 V', 'beschr');
            if (reihe) {
              BT.draht(s, [[100, 120], [100, 80], [680, 80], [680, 360], [100, 360], [100, 320]]);
              BT.el(s, 'rect', { x: 250, y: 60, width: 120, height: 40, fill: 'var(--flaeche)' });
              BT.el(s, 'rect', { x: 470, y: 60, width: 120, height: 40, fill: 'var(--flaeche)' });
              BT.zweipol(s, 'R', 250, 80, 370, 80, { halb: 40, hilfe: ['Widerstand R₁', ''], hilfeText: () => BT.T(`R₁ = ${BT.fmt(c.p.R1, 'Ω')}. In Reihe fließt durch R₁ und R₂ derselbe Strom; die Spannung teilt sich im Verhältnis der Widerstände auf.`, `R₁ = ${BT.fmt(c.p.R1, 'Ω')}. In series the same current flows through R₁ and R₂; the voltage is shared in proportion to the resistances.`) });
              BT.zweipol(s, 'R', 470, 80, 590, 80, { halb: 40, hilfe: ['Widerstand R₂', ''], hilfeText: () => BT.T(`R₂ = ${BT.fmt(c.p.R2, 'Ω')}. Der größere Widerstand bekommt den größeren Teil der Spannung.`, `R₂ = ${BT.fmt(c.p.R2, 'Ω')}. The larger resistor gets the larger share of the voltage.`) });
              BT.text(s, 310, 55, 'R₁', 'beschr'); BT.text(s, 530, 55, 'R₂', 'beschr');
              c.t1 = BT.text(s, 310, 130, '', 'beschr'); c.t2 = BT.text(s, 530, 130, '', 'beschr');
              c.f = [new BT.Fluss(s, 'M100,320 L100,360 L680,360 L680,80 L100,80 L100,120', 44)];
            } else {
              // Die Sammelschienen enden am zweiten Zweig – ein weiterführender Bogen nach rechts
              // sähe wie eine stromlose zusätzliche Masche aus.
              BT.draht(s, [[100, 120], [100, 80], [450, 80]]);
              BT.draht(s, [[450, 360], [100, 360], [100, 320]]);
              BT.draht(s, [[300, 80], [300, 360]]); BT.draht(s, [[450, 80], [450, 360]]);
              for (const x of [300, 450]) BT.el(s, 'rect', { x: x - 20, y: 160, width: 40, height: 120, fill: 'var(--flaeche)' });
              BT.knoten(s, 300, 80); BT.knoten(s, 300, 360);   // nur hier verzweigt sich der Strom wirklich; bei 450 endet die Schiene nur
              BT.zweipol(s, 'R', 300, 160, 300, 280, { halb: 40, hilfe: ['Widerstand R₁', ''], hilfeText: () => BT.T(`R₁ = ${BT.fmt(c.p.R1, 'Ω')}. Parallel liegt an R₁ und R₂ dieselbe Spannung; durch den kleineren Widerstand fließt mehr Strom.`, `R₁ = ${BT.fmt(c.p.R1, 'Ω')}. In parallel R₁ and R₂ have the same voltage; more current flows through the smaller resistor.`) });
              BT.zweipol(s, 'R', 450, 160, 450, 280, { halb: 40, hilfe: ['Widerstand R₂', ''], hilfeText: () => BT.T(`R₂ = ${BT.fmt(c.p.R2, 'Ω')}. Der Gesamtwiderstand parallel ist immer kleiner als der kleinste Einzelwiderstand.`, `R₂ = ${BT.fmt(c.p.R2, 'Ω')}. In parallel the total resistance is always smaller than the smallest single resistance.`) });
              BT.text(s, 270, 225, 'R₁', 'beschr', 'end'); BT.text(s, 480, 225, 'R₂', 'beschr', 'start');
              c.t1 = BT.text(s, 300, 400, '', 'beschr'); c.t2 = BT.text(s, 450, 400, '', 'beschr');
              c.f = [new BT.Fluss(s, 'M100,320 L100,360 L300,360', 8), new BT.Fluss(s, 'M300,360 L300,80', 14),
                new BT.Fluss(s, 'M300,360 L450,360 L450,80 L300,80', 22), new BT.Fluss(s, 'M300,80 L100,80 L100,120', 10)];
            }
            c.tg = BT.text(s, 390, 425, '', 'klein-beschr');
          }
          let Rg, I, I1, I2, U1, U2;
          if (reihe) { Rg = R1 + R2; I = U / Rg; I1 = I2 = I; U1 = I * R1; U2 = I * R2; }
          else { Rg = 1 / (1 / R1 + 1 / R2); I = U / Rg; U1 = U2 = U; I1 = U / R1; I2 = U / R2; }
          BT.setText(c.t1, reihe ? `U₁ = ${BT.fmt(U1, 'V')}` : `I₁ = ${BT.fmt(I1, 'A')}`);
          BT.setText(c.t2, reihe ? `U₂ = ${BT.fmt(U2, 'V')}` : `I₂ = ${BT.fmt(I2, 'A')}`);
          BT.setText(c.tg, reihe ? 'Reihe: gleicher Strom überall, U₁ + U₂ = 9 V' : 'Parallel: gleiche Spannung, I = I₁ + I₂ (Knotenregel)');
          if (reihe) c.f[0].setV(BT.vAusStrom(I));
          else { c.f[0].setV(BT.vAusStrom(I)); c.f[1].setV(BT.vAusStrom(I1)); c.f[2].setV(BT.vAusStrom(I2)); c.f[3].setV(BT.vAusStrom(I)); }
          c.anzeige('Gesamtwiderstand', BT.fmt(Rg, 'Ω'));
          c.anzeige('Gesamtstrom I', BT.fmt(I, 'A'));
          c.anzeige('Teil 1', reihe ? `U₁ = ${BT.fmt(U1, 'V')}` : `I₁ = ${BT.fmt(I1, 'A')}`);
          c.anzeige('Teil 2', reihe ? `U₂ = ${BT.fmt(U2, 'V')}` : `I₂ = ${BT.fmt(I2, 'A')}`);
        },
        update(c, dt) { c.f.forEach(f => f.step(dt)); },
      },
    ],
  });
})();
