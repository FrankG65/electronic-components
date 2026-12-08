/* Bauteil: MOSFET (N-Kanal, Anreicherungstyp) */
(() => {
  const UTH = 2.0, K = 0.05; // Schwellspannung (V), Steilheitsparameter (A/V²)

  function idBerechnen(ugs, uds) {
    const uov = ugs - UTH;
    if (uov <= 0) return { id: 0, bereich: 'gesperrt' };
    if (uds < uov) return { id: K * (uov * uds - uds * uds / 2), bereich: 'ohmscher Bereich (Schalter ein)' };
    return { id: K / 2 * uov * uov, bereich: 'Sättigung (Abschnürung)' };
  }

  BT.register({
    id: 'mosfet',
    name: 'MOSFET (N-Kanal)',
    kurz: 'Ein Feldeffekttransistor: Die Gate-Spannung erzeugt einen leitenden Kanal – fast ohne Steuerstrom.',
    symbol(svg) {
      BT.draht(svg, [[25, 60], [62, 60]]);                 // Gate-Zuleitung
      BT.el(svg, 'line', { x1: 62, y1: 28, x2: 62, y2: 72, class: 'draht dick' });   // isolierte Gate-Platte
      for (const y of [26, 50, 74]) BT.el(svg, 'line', { x1: 72, y1: y - 9, x2: 72, y2: y + 9, class: 'draht dick' });
      BT.draht(svg, [[72, 26], [110, 26], [110, 6]]);
      BT.draht(svg, [[72, 74], [110, 74], [110, 94]]);
      BT.draht(svg, [[110, 74], [110, 50], [72, 50]]);     // Substrat an Source
      BT.knoten(svg, 110, 74);
      BT.el(svg, 'path', { d: 'M 74 50 l 12 -6 l 0 12 z', class: 'pfeilspitze' });
      BT.text(svg, 20, 52, 'G', 'beschr'); BT.text(svg, 128, 18, 'D', 'beschr'); BT.text(svg, 128, 92, 'S', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>MOSFET steht für <i>Metal-Oxide-Semiconductor Field-Effect Transistor</i>. Beim N-Kanal-Anreicherungstyp:</p>
        <ul>
          <li><b>Substrat</b> (Body): schwach P-dotiertes Silizium</li>
          <li><b>Source (S)</b> und <b>Drain (D)</b>: zwei stark N-dotierte Inseln im Substrat</li>
          <li><b>Gate (G)</b>: Elektrode (Metall oder Polysilizium) über dem Bereich zwischen Source und Drain, getrennt durch eine hauchdünne <b>Isolierschicht aus Siliziumdioxid</b> (Gate-Oxid, wenige Nanometer)</li>
        </ul>
        <p>Das Gate ist also vollständig isoliert – es bildet mit dem Substrat einen kleinen <b>Kondensator</b>. Source ist meist intern mit dem Substrat verbunden; dadurch entsteht zwischen Drain und Source eine <b>Body-Diode</b>.</p>
        <p>Leistungs-MOSFETs (z.&nbsp;B. IRLZ44N, IRF540N) bestehen aus Tausenden parallelen Zellen und schalten viele Ampere. Kleinsignaltypen: 2N7000, BS170.</p>`,
      funktion: `
        <p><b>Gate-Spannung 0 V:</b> Zwischen Source und Drain liegen zwei gegeneinander geschaltete PN-Übergänge – es fließt kein Strom. Der MOSFET <b>sperrt</b>.</p>
        <p><b>Positive Gate-Spannung:</b> Das Gate lädt sich positiv auf. Sein elektrisches Feld drückt die Löcher im Substrat weg und zieht Elektronen an die Oberfläche. Ab der <b>Schwellspannung U<sub>th</sub></b> sammeln sich dort so viele Elektronen, dass eine dünne N-leitende Schicht entsteht – der <b>Kanal (Inversionsschicht)</b>. Jetzt können Elektronen von Source nach Drain fließen.</p>
        <p>Je höher U<sub>GS</sub>, desto dicker der Kanal und desto kleiner der Widerstand R<sub>DS(on)</sub>. Bei hoher Drain-Spannung wird der Kanal am Drain-Ende eingeschnürt (<b>Abschnürung</b>): der Strom hängt dann fast nur noch von U<sub>GS</sub> ab.</p>
        <p class="merke">Im Gleichgewicht fließt in das Gate kein Strom – der MOSFET wird mit <b>Spannung</b> gesteuert, der Bipolartransistor mit <b>Strom</b>. Nur zum Umladen der Gate-Kapazität braucht es kurz Strom.</p>`,
      formeln: `
        <span class="formel">U<sub>GS</sub> &lt; U<sub>th</sub>: &nbsp; I<sub>D</sub> = 0</span>
        <span class="formel">Ohmscher Bereich (U<sub>DS</sub> &lt; U<sub>GS</sub> − U<sub>th</sub>): &nbsp; I<sub>D</sub> = K · [(U<sub>GS</sub> − U<sub>th</sub>) · U<sub>DS</sub> − U<sub>DS</sub>²/2]</span>
        <span class="formel">Sättigung: &nbsp; I<sub>D</sub> = K/2 · (U<sub>GS</sub> − U<sub>th</sub>)²</span>
        <span class="formel">P<sub>V</sub> = I<sub>D</sub>² · R<sub>DS(on)</sub> &nbsp;&nbsp; (Verlust als Schalter)</span>
        <p>In der Animation: U<sub>th</sub> = 2 V, K = 50 mA/V².</p>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>IRLZ44N</th></tr>
          <tr><td>U<sub>GS(th)</sub></td><td>Schwellspannung</td><td>1 … 2 V („Logic Level“)</td></tr>
          <tr><td>R<sub>DS(on)</sub></td><td>Widerstand im eingeschalteten Zustand</td><td>22 mΩ bei 5 V</td></tr>
          <tr><td>I<sub>D,max</sub></td><td>maximaler Drainstrom</td><td>47 A</td></tr>
          <tr><td>U<sub>DS,max</sub></td><td>maximale Drain-Source-Spannung</td><td>55 V</td></tr>
          <tr><td>Q<sub>g</sub></td><td>Gate-Ladung (bestimmt die Schaltgeschwindigkeit)</td><td>48 nC</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Leistungsschalter</b>: Motoren, LED-Streifen, Heizungen vom Mikrocontroller aus schalten</li>
          <li><b>Schaltnetzteile</b> und Spannungswandler (Hunderttausende Schaltvorgänge pro Sekunde)</li>
          <li><b>PWM</b>-Steuerung (Pulsweitenmodulation) von Helligkeit und Drehzahl</li>
          <li><b>Digitale Logik</b>: Prozessoren bestehen aus Milliarden CMOS-Transistoren</li>
          <li><b>Verpolungsschutz</b> mit sehr kleinem Spannungsverlust</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Widerstand am Gate:</b> Ein kleiner Gate-Vorwiderstand (z.&nbsp;B. 100 Ω) dämpft Schwingungen; ein Pull-down-Widerstand (z.&nbsp;B. 10 kΩ) hält das Gate bei offenem Eingang sicher auf 0 V – sonst „schwebt“ es.</li>
          <li><b>Mit Kondensator:</b> Die Gate-Kapazität bildet mit dem Gate-Widerstand ein RC-Glied, das die Schaltgeschwindigkeit begrenzt.</li>
          <li><b>Mit Spule:</b> MOSFET + Spule + Diode + Kondensator = Schaltregler (Abwärts-/Aufwärtswandler). Beim Abschalten induktiver Lasten ist eine Freilaufdiode nötig.</li>
          <li><b>Mit LED/Lampe:</b> Als „Low-Side-Schalter“ zwischen Last und Masse geschaltet.</li>
          <li><b>Mit P-Kanal-MOSFET:</b> Ein N- und ein P-Kanal-Transistor zusammen bilden den CMOS-Inverter – Grundbaustein der Digitaltechnik.</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Querschnitt: Die Gate-Spannung erzeugt den Kanal',
        beschreibung: 'Erhöhe U_GS: Die Löcher (rot) werden verdrängt, Elektronen (blau) sammeln sich unter dem Gate. Ab U_th = 2 V entsteht der leitende Kanal und Elektronen fließen von Source nach Drain. Bei großem U_DS wird der Kanal am Drain-Ende abgeschnürt.',
        viewBox: '0 0 800 460',
        regler: [
          { id: 'Ugs', label: 'Gate-Source-Spannung U_GS', min: 0, max: 8, schritt: 0.05, wert: 4, einheit: 'V' },
          { id: 'Uds', label: 'Drain-Source-Spannung U_DS', min: 0, max: 10, schritt: 0.05, wert: 1, einheit: 'V' },
        ],
        setup(c) {
          const s = c.svg;
          BT.hilfe(BT.el(s, 'rect', { x: 80, y: 220, width: 640, height: 200, class: 'p-zone' }), 'P-Substrat (Body)', 'Schwach P-dotiertes Silizium mit Löchern (rot). Unter dem Gate werden die Löcher von der positiven Gate-Spannung weggedrückt.');
          BT.text(s, 400, 410, 'P-Substrat (Body)', 'klein-beschr');
          c.loecher = [];
          for (let i = 0; i < 60; i++) {
            const x = 95 + Math.random() * 610, y = 232 + Math.random() * 170;
            c.loecher.push({ x, y, el: BT.el(s, 'circle', { cx: x, cy: y, r: 4, class: 'h deko' }) });
          }
          BT.hilfe(BT.el(s, 'path', { d: 'M 110 220 L 270 220 L 270 270 Q 270 290 250 290 L 130 290 Q 110 290 110 270 Z', class: 'n-zone', style: 'stroke:var(--elektron);stroke-width:1' }), 'Source (N⁺)', 'Stark N-dotierte Insel voller Elektronen. Aus ihr strömen die Elektronen in den Kanal („Quelle“).');
          BT.hilfe(BT.el(s, 'path', { d: 'M 530 220 L 690 220 L 690 270 Q 690 290 670 290 L 550 290 Q 530 290 530 270 Z', class: 'n-zone', style: 'stroke:var(--elektron);stroke-width:1' }), 'Drain (N⁺)', 'Stark N-dotierte Insel. Hier verlassen die Elektronen den Kanal („Abfluss“), angezogen von der positiven Drain-Spannung.');
          BT.text(s, 190, 278, 'N⁺ Source', 'klein-beschr'); BT.text(s, 610, 278, 'N⁺ Drain', 'klein-beschr');
          for (let i = 0; i < 14; i++) {
            BT.el(s, 'circle', { cx: 125 + (i % 7) * 20, cy: 236 + Math.floor(i / 7) * 16, r: 3.5, class: 'e deko', opacity: 0.6 });
            BT.el(s, 'circle', { cx: 545 + (i % 7) * 20, cy: 236 + Math.floor(i / 7) * 16, r: 3.5, class: 'e deko', opacity: 0.6 });
          }
          BT.hilfe(BT.el(s, 'rect', { x: 250, y: 204, width: 300, height: 16, class: 'oxid' }), 'Gate-Oxid (SiO₂)', 'Hauchdünne Isolierschicht aus Siliziumdioxid. Durch sie fließt kein Strom – das Gate wirkt nur über sein elektrisches Feld. Deshalb braucht ein MOSFET praktisch keinen Steuerstrom.');
          BT.text(s, 735, 216, 'SiO₂', 'klein-beschr', 'start');
          BT.draht(s, [[560, 212], [730, 212]], 'draht duenn');
          BT.hilfe(BT.el(s, 'rect', { x: 250, y: 176, width: 300, height: 28, class: 'metall' }), 'Gate-Elektrode', () => BT.T(`Steueranschluss. U_GS = ${BT.fmt(c.p.Ugs, 'V')}: Die positive Ladung (+) zieht Elektronen an die Oberfläche darunter. Ab U_th = 2 V entsteht der leitende Kanal.`, `Control terminal. U_GS = ${BT.fmt(c.p.Ugs, 'V')}: the positive charge (+) attracts electrons to the surface below. Above U_th = 2 V the conducting channel forms.`));
          BT.hilfe(BT.el(s, 'rect', { x: 140, y: 204, width: 100, height: 16, class: 'metall' }), 'Source-Kontakt', 'Metallanschluss der Source; meist mit Masse (0 V) verbunden.', { fokus: false });
          BT.hilfe(BT.el(s, 'rect', { x: 560, y: 204, width: 100, height: 16, class: 'metall' }), 'Drain-Kontakt', () => BT.T(`Metallanschluss des Drains. U_DS = ${BT.fmt(c.p.Uds, 'V')}.`, `Metal contact of the drain. U_DS = ${BT.fmt(c.p.Uds, 'V')}.`), { fokus: false });
          c.gPlus = [];
          for (let i = 0; i < 10; i++) { const t = BT.text(s, 268 + i * 29, 197, '+', 'beschr'); t.style.fill = 'var(--loch)'; c.gPlus.push(t); }
          c.kanal = BT.el(s, 'polygon', { style: 'fill:var(--elektron);opacity:.35', class: 'deko' });
          BT.hilfe(BT.treffer(s, 262, 220, 276, 26), 'Kanal (Inversionsschicht)', () => c.p.Ugs > 2 ? BT.T(`Dünne Elektronenschicht direkt unter dem Gate – die „Brücke“ von Source nach Drain. Drainstrom gerade ${BT.fmt(c.r.id, 'A')}. Bei großem U_DS wird sie am Drain-Ende abgeschnürt.`, `Thin layer of electrons right under the gate – the “bridge” from source to drain. Drain current right now ${BT.fmt(c.r.id, 'A')}. At large U_DS it is pinched off at the drain end.`) : 'Noch kein Kanal: U_GS liegt unter der Schwellspannung U_th = 2 V. Der MOSFET sperrt.');
          c.kanalE = [];
          for (let i = 0; i < 24; i++) c.kanalE.push(BT.el(s, 'circle', { r: 3.5, class: 'e deko' }));
          // Anschlüsse
          // Zuleitungen enden an ihrer Anschlussbeschriftung – kein loses Ende
          BT.draht(s, [[400, 176], [400, 106]]); BT.text(s, 400, 100, 'Gate (G)', 'beschr');
          BT.draht(s, [[190, 204], [190, 140], [96, 140]]); BT.text(s, 90, 145, 'Source (S)', 'beschr', 'end');
          BT.draht(s, [[610, 204], [610, 140], [704, 140]]); BT.text(s, 710, 145, 'Drain (D)', 'beschr', 'start');
          c.ugsText = BT.text(s, 400, 75, '', 'klein-beschr'); c.udsText = BT.text(s, 710, 165, '', 'klein-beschr', 'start');
          c.fluss = [];
          for (let i = 0; i < 18; i++) c.fluss.push({ x: 270 + i * 15.5, y: 0, el: BT.el(s, 'circle', { r: 4.5, class: 'e deko' }) });
          c.kl = new BT.Kennlinie(s, { x: 70, y: 20, b: 200, h: 95, xmin: 0, xmax: 8, ymin: 0, ymax: 1, xname: 'U_GS', yname: '', titel: 'I_D(U_GS)', fn: u => 0 });
          c.bereich = BT.text(s, 400, 445, '', 'beschr');
        },
        aenderung(c) {
          const { Ugs, Uds } = c.p;
          c.kl.setFn(u => idBerechnen(u, Uds).id);
          c.kl.ymax = Math.max(0.05, idBerechnen(8, Uds).id * 1.05);
          c.kl.setFn(u => idBerechnen(u, Uds).id);
          const r = idBerechnen(Ugs, Uds);
          c.r = r;
          c.kl.setPunkt(Ugs, r.id);
          const uov = Math.max(0, Ugs - UTH);
          const t0 = BT.clamp(uov * 4, 0, 22);
          const td = uov > 0 ? t0 * BT.clamp((uov - Uds) / uov, 0.04, 1) : 0;
          c.t0 = t0; c.td = td;
          c.kanal.setAttribute('points', `270,220 530,220 530,${220 + td} 270,${220 + t0}`);
          const nE = Math.round(BT.clamp(Ugs / UTH, 0, 1) * 8 + BT.clamp(uov / 6, 0, 1) * 16);
          c.kanalE.forEach((e, i) => {
            e.setAttribute('cx', 280 + (i * 37) % 245); e.setAttribute('cy', 222 + ((i * 7) % 5) * Math.max(1, t0 / 5));
            e.style.opacity = i < nE ? 0.9 : 0;
          });
          const nPlus = Math.round(BT.clamp(Ugs / 8, 0, 1) * 10);
          c.gPlus.forEach((t, i) => t.style.opacity = i < nPlus ? 1 : 0);
          const tiefe = Ugs * 9; // Verarmungszone unter dem Gate
          c.loecher.forEach(l => {
            const y = l.x > 255 && l.x < 545 ? Math.max(l.y, 226 + tiefe) : l.y;
            l.el.setAttribute('cy', Math.min(y, 408).toFixed(1));
          });
          BT.setText(c.ugsText, 'U_GS = ' + BT.fmt(Ugs, 'V'));
          BT.setText(c.udsText, 'U_DS = ' + BT.fmt(Uds, 'V'));
          BT.setText(c.bereich, BT.T('Bereich: ' + r.bereich, 'Region: ' + BT.tr(r.bereich)));
          c.anzeige('Drainstrom I_D', BT.fmt(r.id, 'A'));
          c.anzeige('Gatestrom I_G', '≈ 0 A (isoliert)');
          c.anzeige('Kanalwiderstand U_DS/I_D', r.id > 1e-9 && Uds > 0 ? BT.fmt(Uds / r.id, 'Ω') : '∞');
          c.anzeige('Verlustleistung', BT.fmt(r.id * Uds, 'W'));
          c.anzeige('Bereich', r.bereich, r.id > 0);
        },
        update(c, dt) {
          const v = c.r.id > 1e-6 && c.p.Uds > 0 ? BT.vAusStrom(c.r.id, 0.01) : 0;
          for (const p of c.fluss) {
            p.x += v * dt;
            if (p.x > 530) p.x = 270 + (p.x - 530);
            const f = (p.x - 270) / 260, dicke = c.t0 + (c.td - c.t0) * f;
            p.y = 221 + Math.max(1, dicke) * 0.5;
            p.el.setAttribute('cx', p.x.toFixed(1)); p.el.setAttribute('cy', p.y.toFixed(1));
            p.el.style.opacity = v > 0 ? 1 : 0;
          }
        },
      },
    ],
  });
})();
