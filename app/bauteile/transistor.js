/* Bauteil: Bipolartransistor (NPN) */
(() => {
  const VT = 0.02585;

  BT.register({
    id: 'transistor',
    name: 'Bipolartransistor (NPN)',
    kurz: 'Ein kleiner Basisstrom steuert einen großen Kollektorstrom – Verstärker und Schalter in einem.',
    symbol(svg) {
      const t = BT.npn(svg, 70, 50, 28);
      BT.draht(svg, [[30, 50], [70, 50]]);
      BT.draht(svg, [t.c, [104, 8]]); BT.draht(svg, [t.e, [104, 92]]);
      BT.text(svg, 40, 42, 'B', 'beschr'); BT.text(svg, 120, 20, 'C', 'beschr'); BT.text(svg, 120, 92, 'E', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Bipolartransistor besteht aus <b>drei Halbleiterschichten</b> – beim NPN-Typ: N – P – N. Jede Schicht hat einen Anschluss:</p>
        <table>
          <tr><th>Anschluss</th><th>Schicht</th><th>Eigenschaft</th></tr>
          <tr><td><b>Emitter (E)</b></td><td>N, sehr hoch dotiert</td><td>„sendet“ Elektronen aus</td></tr>
          <tr><td><b>Basis (B)</b></td><td>P, sehr dünn (wenige µm) und schwach dotiert</td><td>Steueranschluss</td></tr>
          <tr><td><b>Kollektor (C)</b></td><td>N, groß, mäßig dotiert</td><td>„sammelt“ die Elektronen ein</td></tr>
        </table>
        <p>Damit gibt es zwei PN-Übergänge: Basis-Emitter-Diode und Basis-Kollektor-Diode. Der <b>PNP-Typ</b> ist spiegelbildlich aufgebaut (alle Spannungen und Ströme umgekehrt). Im Schaltzeichen zeigt der <b>Pfeil am Emitter</b> die technische Stromrichtung: beim NPN nach außen („<i>Nicht Pfeilt Nach</i> innen“).</p>
        <p>Typische Kleinsignaltypen: BC547 (NPN), BC557 (PNP), 2N2222, 2N3904. Leistungstypen: TIP120, BD139.</p>`,
      funktion: `
        <p>Legt man an die Basis-Emitter-Strecke mehr als ≈ 0,6–0,7 V, wird diese Diode leitend: Der Emitter schießt <b>Elektronen in die Basis</b>. Weil die Basis so dünn ist, rekombinieren nur sehr wenige davon dort (sie bilden den kleinen <b>Basisstrom</b>). Die allermeisten diffundieren durch die Basis hindurch und werden vom starken Feld der gesperrten Basis-Kollektor-Diode zum Kollektor gezogen – der große <b>Kollektorstrom</b>.</p>
        <p>Das Verhältnis ist nahezu konstant: die <b>Stromverstärkung</b> B (oder β, h<sub>FE</sub>), typischerweise 100–500.</p>
        <p><b>Drei Betriebszustände:</b></p>
        <ul>
          <li><b>Sperrbereich:</b> U<sub>BE</sub> &lt; 0,6 V → kein Strom, Schalter „aus“.</li>
          <li><b>Aktiver Bereich (Verstärker):</b> I<sub>C</sub> = B · I<sub>B</sub> – der Transistor steuert stufenlos.</li>
          <li><b>Sättigung (Schalter „ein“):</b> Der Lastkreis begrenzt den Strom, mehr Basisstrom bringt nichts mehr. U<sub>CE</sub> fällt auf ≈ 0,1–0,3 V.</li>
        </ul>`,
      formeln: `
        <span class="formel">I<sub>C</sub> = B · I<sub>B</sub> &nbsp;&nbsp; (aktiver Bereich)</span>
        <span class="formel">I<sub>E</sub> = I<sub>B</sub> + I<sub>C</sub></span>
        <span class="formel">I<sub>C</sub> ≈ I<sub>S</sub> · e<sup>U<sub>BE</sub>/U<sub>T</sub></sup> &nbsp;&nbsp; (Ebers-Moll, vereinfacht)</span>
        <span class="formel">Schalter: R<sub>B</sub> ≈ (U<sub>E</sub> − 0,7 V) / (Ü · I<sub>C</sub>/B) &nbsp;&nbsp; mit Übersteuerungsfaktor Ü ≈ 3 … 10</span>
        <span class="formel">P<sub>V</sub> = U<sub>CE</sub> · I<sub>C</sub></span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>BC547B</th></tr>
          <tr><td>B (h<sub>FE</sub>)</td><td>Gleichstromverstärkung</td><td>200 … 450</td></tr>
          <tr><td>I<sub>C,max</sub></td><td>maximaler Kollektorstrom</td><td>100 mA</td></tr>
          <tr><td>U<sub>CEO</sub></td><td>maximale Kollektor-Emitter-Spannung</td><td>45 V</td></tr>
          <tr><td>P<sub>tot</sub></td><td>maximale Verlustleistung</td><td>500 mW</td></tr>
          <tr><td>U<sub>CE,sat</sub></td><td>Restspannung in Sättigung</td><td>≈ 0,1 … 0,2 V</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Schalter</b>: LEDs, Relais, Motoren vom Mikrocontroller aus schalten</li>
          <li><b>Verstärker</b>: Audio-Vorverstärker, Mikrofonverstärker (Emitterschaltung)</li>
          <li><b>Impedanzwandler</b>: Emitterfolger (Kollektorschaltung)</li>
          <li><b>Konstantstromquellen</b>, Stromspiegel, Spannungsregler</li>
          <li><b>Oszillatoren</b> und Kippschaltungen (astabiler Multivibrator = Blinker)</li>
          <li>Milliarden von Transistoren bilden <b>integrierte Schaltungen</b> (heute meist als MOSFET)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit LED und Widerständen:</b> Der Klassiker „Transistor als Schalter“ – siehe Animation 1. Der Basiswiderstand begrenzt I<sub>B</sub>, der Kollektorwiderstand den LED-Strom.</li>
          <li><b>Mit Relais + Freilaufdiode:</b> Der Transistor schaltet die Relaisspule; die Diode schützt ihn vor der Abschaltspitze der Spule.</li>
          <li><b>Mit Kondensatoren:</b> Koppelkondensatoren trennen Gleichspannungen zwischen Verstärkerstufen; zwei Transistoren + zwei RC-Glieder ergeben einen Blinker.</li>
          <li><b>Mit Z-Diode:</b> Z-Diode an der Basis → stabilisierte Ausgangsspannung am Emitter (Längsregler).</li>
          <li><b>Mit Potentiometer:</b> Ein Spannungsteiler stellt den Arbeitspunkt (Basisvorspannung) ein.</li>
          <li><b>Mit einem zweiten Transistor:</b> Darlington-Schaltung (B ≈ B₁ · B₂).</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Transistor als Schalter: ein kleiner Strom schaltet eine LED',
        beschreibung: 'Links der Steuerkreis (Basisstrom), rechts der Laststromkreis mit LED. Erhöhe die Eingangsspannung: Unter 0,7 V sperrt der Transistor, darüber wächst I_C = B · I_B, bis die LED voll leuchtet (Sättigung).',
        viewBox: '0 0 800 460',
        regler: [
          { id: 'Ue', label: 'Eingangsspannung U_E', min: 0, max: 5, schritt: 0.01, wert: 0.9, einheit: 'V' },
          { id: 'Rb', label: 'Basiswiderstand R_B', min: 1000, max: 100000, schritt: 500, wert: 22000, einheit: 'Ω' },
          { id: 'B', label: 'Stromverstärkung B', min: 50, max: 400, schritt: 5, wert: 200, format: v => String(v) },
        ],
        setup(c) {
          const s = c.svg, F = BT.LEDFARBEN.rot;
          BT.zweipol(s, 'quelle', 100, 230, 100, 370, { hilfe: ['Steuerspannung U_E', ''], hilfeText: () => BT.T(`U_E = ${BT.fmt(c.p.Ue, 'V')} – z. B. der Ausgang eines Mikrocontrollers. Erst ab etwa 0,7 V fließt ein Basisstrom.`, `U_E = ${BT.fmt(c.p.Ue, 'V')} – e.g. the output of a microcontroller. A base current only flows above about 0.7 V.`) }); c.ueText = BT.text(s, 55, 305, '', 'beschr');
          BT.text(s, 132, 250, '+', 'beschr');
          BT.draht(s, [[100, 230], [100, 200], [200, 200]]);
          BT.zweipol(s, 'R', 200, 200, 340, 200, { halb: 34, hilfe: ['Basiswiderstand R_B', ''], hilfeText: () => BT.T(`R_B = ${BT.fmt(c.p.Rb, 'Ω')}. Begrenzt den kleinen Steuerstrom I_B = (U_E − 0,7 V) / R_B. Ohne ihn würde die Basis-Emitter-Diode überlastet.`, `R_B = ${BT.fmt(c.p.Rb, 'Ω')}. Limits the small control current I_B = (U_E − 0.7 V) / R_B. Without it the base-emitter diode would be overloaded.`) }); BT.text(s, 270, 180, 'R_B', 'beschr');
          BT.draht(s, [[340, 200], [420, 200], [420, 310], [500, 310]]);
          const t = BT.npn(s, 500, 310, 32);
          BT.treffer(t.g, 490, 270, 62, 80);
          BT.hilfe(t.g, 'NPN-Transistor', () => BT.T(`B = Basis (Steuereingang), C = Kollektor, E = Emitter (Pfeil zeigt nach außen). Ein kleiner Basisstrom (${BT.fmt(c.ib, 'A')}) steuert einen großen Kollektorstrom (${BT.fmt(c.ic, 'A')}). Zustand: ${c.zst}.`, `B = base (control input), C = collector, E = emitter (arrow points outwards). A small base current (${BT.fmt(c.ib, 'A')}) controls a large collector current (${BT.fmt(c.ic, 'A')}). State: ${BT.tr(c.zst)}.`));
          BT.text(s, 455, 300, 'B', 'beschr'); BT.text(s, 552, 268, 'C', 'beschr', 'start'); BT.text(s, 552, 365, 'E', 'beschr', 'start');
          BT.draht(s, [t.c, [534, 260]]); BT.draht(s, [t.e, [534, 400]]);
          BT.draht(s, [[100, 370], [100, 400], [700, 400], [700, 300]]);
          BT.knoten(s, 534, 400);
          // Lastkreis
          BT.zweipol(s, 'bat', 700, 150, 700, 300, { hilfeText: 'Versorgt den Laststromkreis mit 9 V. Langer Strich = Pluspol.' }); BT.text(s, 740, 230, '9 V', 'beschr', 'start');
          BT.draht(s, [[700, 150], [700, 50], [534, 50], [534, 70]]);
          BT.zweipol(s, 'R', 534, 70, 534, 150, { halb: 26, hilfe: ['Kollektorwiderstand R_C', ''], hilfeText: 'R_C = 330 Ω. Begrenzt den Strom durch die LED, wenn der Transistor voll durchschaltet.' }); BT.text(s, 566, 115, 'R_C = 330 Ω', 'klein-beschr', 'start');
          c.glow = BT.el(s, 'circle', { cx: 534, cy: 200, r: 30, class: 'deko' });
          const led = BT.zweipol(s, 'LED', 534, 160, 534, 240, { halb: 24, hilfeText: () => BT.T(`Rote LED im Laststromkreis. Sie leuchtet, sobald der Transistor durchschaltet. Strom gerade ${BT.fmt(c.ic, 'A')}.`, `Red LED in the load circuit. It lights up as soon as the transistor switches on. Current right now ${BT.fmt(c.ic, 'A')}.`) });
          led.sym.querySelector('path').style.fill = F.hex;
          BT.draht(s, [[534, 150], [534, 160]]); BT.draht(s, [[534, 240], [534, 260]]);
          BT.text(s, 566, 205, 'LED', 'beschr', 'start');
          c.fB = new BT.Fluss(s, 'M100,370 L100,400 L534,400 L534,340 L502,318 L500,310 L420,310 L420,200 L340,200 L200,200 L100,200 L100,230', 30);
          c.fC = new BT.Fluss(s, 'M700,300 L700,400 L534,400 L534,340 L506,320 L506,300 L534,280 L534,260 L534,50 L700,50 L700,150', 36);
          c.zustand = BT.text(s, 300, 440, '', 'beschr');
          c.kl = new BT.Kennlinie(s, { x: 70, y: 40, b: 230, h: 110, xmin: 0, xmax: 5, ymin: 0, ymax: 0.025, xname: 'U_E in V', yname: 'I_C', titel: 'Steuerkennlinie', fn: u => 0 });
        },
        aenderung(c) {
          const { Ue, Rb, B } = c.p, Ub = 9, Rc = 330, uf = BT.LEDFARBEN.rot.uf;
          const rechne = (u) => {
            // weicher Übergang der Basis-Emitter-Diode
            const ib = Math.max(0, (u - 0.62) / Rb) * BT.clamp((u - 0.5) / 0.2, 0, 1);
            const icMax = BT.ledArbeitspunkt(Ub - 0.15, Rc, uf).I;
            return { ib, ic: Math.min(B * ib, icMax), icMax };
          };
          c.kl.setFn(u => rechne(u).ic);
          const { ib, ic, icMax } = rechne(Ue);
          c.kl.setPunkt(Ue, ic);
          const uLed = ic > 1e-7 ? uf + 2 * VT * Math.log(ic / 0.02) : 0;
          const uce = Math.max(0.1, Ub - ic * Rc - Math.max(0, uLed));
          const zustand = ib < 1e-7 ? 'gesperrt' : ic < icMax * 0.98 ? 'aktiver Bereich' : 'Sättigung (voll ein)';
          c.ib = ib; c.ic = ic; c.zst = zustand;
          BT.leuchte(c.glow, BT.LEDFARBEN.rot.rgb, ic / 0.02);
          c.glow.style.opacity = ic > 1e-5 ? 1 : 0;
          BT.setText(c.ueText, BT.fmt(Ue, 'V'));
          BT.setText(c.zustand, BT.T('Zustand: ' + zustand, 'State: ' + BT.tr(zustand)));
          c.fB.setV(ib > 1e-8 ? BT.vAusStrom(ib, 1e-3) : 0);
          c.fC.setV(ic > 1e-8 ? BT.vAusStrom(ic, 1e-3) : 0);
          c.anzeige('Basisstrom I_B', BT.fmt(ib, 'A'));
          c.anzeige('Kollektorstrom I_C', BT.fmt(ic, 'A'));
          c.anzeige('B · I_B (möglich)', BT.fmt(B * ib, 'A'));
          c.anzeige('U_CE', BT.fmt(ib < 1e-7 ? Ub - 1e-9 : uce, 'V'));
          c.anzeige('Verhältnis I_C / I_B', ib > 1e-9 ? Math.round(ic / ib) + '×' : '–');
          c.anzeige('Zustand', zustand, zustand.startsWith('Sätt'));
        },
        update(c, dt) { c.fB.step(dt); c.fC.step(dt); },
      },
      {
        titel: 'Blick ins Innere: Elektronen fliegen durch die dünne Basis',
        beschreibung: 'Der Emitter (N) schießt Elektronen in die sehr dünne Basis (P). Nur wenige rekombinieren dort mit Löchern und fließen über den Basisanschluss ab (rot markiert) – die meisten erreichen den Kollektor. Zur Anschauung ist hier nur jedes 10. Elektron ein „Basis-Elektron“ (B = 10); real ist B ≈ 100–500.',
        viewBox: '0 0 800 380',
        regler: [
          { id: 'Ube', label: 'Basis-Emitter-Spannung U_BE', min: 0.4, max: 0.78, schritt: 0.002, wert: 0.68, einheit: 'V' },
        ],
        setup(c) {
          const s = c.svg; c.e = []; c.akku = 0;
          BT.hilfe(BT.el(s, 'rect', { x: 100, y: 120, width: 190, height: 160, class: 'n-zone' }), 'Emitter (N⁺)', 'Sehr stark N-dotiert, enthält viele freie Elektronen. Ist die Basis-Emitter-Spannung über ≈ 0,6 V, „schießt“ er Elektronen in die Basis.');
          BT.hilfe(BT.el(s, 'rect', { x: 290, y: 120, width: 60, height: 160, class: 'p-zone' }), 'Basis (P)', 'Sehr dünn und schwach dotiert. Nur wenige Elektronen treffen hier auf ein Loch (rot umrandet) und fließen über den Basisanschluss ab – die meisten fliegen hindurch.');
          BT.hilfe(BT.el(s, 'rect', { x: 350, y: 120, width: 340, height: 160, class: 'n-zone', opacity: 0.7 }), 'Kollektor (N)', 'Großer, N-dotierter Bereich. Sein elektrisches Feld zieht die Elektronen aus der Basis an und sammelt sie ein – das ist der große Kollektorstrom.');
          BT.el(s, 'rect', { x: 86, y: 114, width: 14, height: 172, class: 'metall' });
          BT.el(s, 'rect', { x: 690, y: 114, width: 14, height: 172, class: 'metall' });
          BT.hilfe(BT.el(s, 'rect', { x: 296, y: 106, width: 48, height: 14, class: 'metall' }), 'Basisanschluss', () => BT.T(`Über ihn fließt der kleine Basisstrom ab. U_BE = ${BT.fmt(c.p.Ube, 'V')}.`, `The small base current flows out through it. U_BE = ${BT.fmt(c.p.Ube, 'V')}.`));
          BT.text(s, 195, 305, 'Emitter (N⁺)', 'beschr'); BT.text(s, 320, 305, 'Basis (P)', 'beschr'); BT.text(s, 520, 305, 'Kollektor (N)', 'beschr');
          BT.text(s, 93, 100, 'E', 'gross-beschr'); BT.text(s, 697, 100, 'C', 'gross-beschr');
          // Basiszuleitung endet an der Beschriftung „B“ – die Beschriftung steht daneben, nicht auf der Leitung
          BT.text(s, 346, 68, 'B', 'gross-beschr', 'start');
          BT.draht(s, [[320, 106], [320, 62], [340, 62]]);
          c.lage = BT.el(s, 'g', { class: 'deko' });
          c.istText = BT.text(s, 400, 350, '', 'klein-beschr');
        },
        update(c, dt) {
          const Is = 1e-14, Ic = Is * Math.exp(c.p.Ube / VT), Ib = Ic / 10;
          const rate = Ic < 1e-6 ? 0 : BT.clamp(4 + 9 * Math.log10(Ic / 1e-6), 0, 45);
          c.akku += rate * dt;
          while (c.akku >= 1) {
            c.akku -= 1;
            c.zaehler = (c.zaehler || 0) + 1;
            const basis = c.zaehler % 10 === 0;
            const el = BT.el(c.lage, 'circle', { r: 4.5, class: 'e' });
            if (basis) el.setAttribute('stroke', 'var(--loch)'), el.setAttribute('stroke-width', 2.5);
            c.e.push({ el, x: 104, y: 130 + Math.random() * 140, basis, vy: (Math.random() - 0.5) * 30 });
          }
          c.e = c.e.filter(p => {
            if (p.basis && p.x > 300) { p.y -= 160 * dt; p.x += (320 - p.x) * 4 * dt; if (p.y < 60) { p.el.remove(); return false; } }
            else { p.x += (p.x < 290 ? 140 : p.x < 350 ? 120 : 230) * dt; p.y = BT.clamp(p.y + p.vy * dt, 126, 274); }
            if (p.x > 690) { p.el.remove(); return false; }
            p.el.setAttribute('cx', p.x.toFixed(1)); p.el.setAttribute('cy', p.y.toFixed(1));
            return true;
          });
          BT.setText(c.istText, BT.T(`Elektronen pro Sekunde in der Animation: ${rate.toFixed(0)} (logarithmisch skaliert)`, `Electrons per second in the animation: ${rate.toFixed(0)} (logarithmic scale)`));
          c.anzeige('Kollektorstrom I_C', BT.fmt(Ic, 'A'));
          c.anzeige('Basisstrom I_B (B = 10)', BT.fmt(Ib, 'A'));
          c.anzeige('Emitterstrom I_E', BT.fmt(Ic + Ib, 'A'));
          c.anzeige('Faustregel', '+60 mV U_BE ≈ 10× I_C');
        },
      },
    ],
  });
})();
