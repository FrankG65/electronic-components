/* Bauteil: Darlington-Transistor */
(() => {
  BT.register({
    id: 'darlington', name: 'Darlington-Transistor',
    kurz: 'Zwei Transistoren hintereinander: Die Stromverstärkungen multiplizieren sich auf mehrere Tausend.',
    suchwoerter: ['darlington', 'tip120', 'uln2003', 'hohe verstärkung', 'treiber'],
    symbol(svg) {
      // Stufe 1 oben links, Stufe 2 darunter rechts; Emitter 1 speist Basis 2, Kollektoren gemeinsam.
      const t1 = BT.npn(svg, 30, 34, 20), t2 = BT.npn(svg, 72, 64, 20);
      BT.draht(svg, [[8, 34], [30, 34]]);                 // Basis
      BT.draht(svg, [t1.e, t2.b]);                        // Emitter 1 → Basis 2
      BT.draht(svg, [t1.c, [130, 4], [152, 4]]);          // gemeinsamer Kollektor
      BT.draht(svg, [t2.c, [130, 34], [130, 4]]);
      BT.knoten(svg, 130, 4);
      BT.draht(svg, [t2.e, [152, 94]]);                   // Emitter
    },
    abschnitte: {
      aufbau: `
        <p>Ein Darlington besteht aus <b>zwei Transistoren</b>: Der Emitter des ersten speist direkt die Basis des zweiten, beide Kollektoren sind verbunden. Von außen sieht es aus wie ein einzelner Transistor mit Basis, Kollektor und Emitter.</p>
        <p>Man findet die Schaltung als <b>fertiges Bauteil</b> (TIP120, BD679, MPSA13) oder als <b>Array</b> mit sieben Stufen in einem IC (ULN2003 – mit eingebauten Freilaufdioden und Basiswiderständen). Genauso gut lässt sie sich aus zwei einzelnen Transistoren aufbauen.</p>
        <p>Eine Variante ist die <b>Sziklai-Schaltung</b> (Komplementär-Darlington) aus einem NPN und einem PNP; sie braucht nur eine statt zwei Basis-Emitter-Spannungen.</p>`,
      funktion: `
        <p>Der erste Transistor verstärkt den winzigen Eingangsstrom um B₁, der zweite dessen Emitterstrom nochmals um B₂. Das Ergebnis ist eine <b>Gesamtverstärkung B₁ · B₂</b> von typisch 1000 bis 30 000: Schon ein Strom von 0,1 mA aus einem Mikrocontroller-Pin schaltet mehrere Ampere.</p>
        <p>Zwei Eigenschaften erkauft man sich dafür:</p>
        <ul>
          <li><b>Doppelte Schwellspannung:</b> Es sind zwei Basis-Emitter-Strecken in Reihe – der Darlington leitet erst ab etwa <b>1,2–1,4 V</b>.</li>
          <li><b>Höhere Restspannung:</b> Durchgeschaltet bleiben rund <b>0,7–1,2 V</b> übrig statt 0,2 V. Bei 3 A sind das schon 3 W Abwärme – ein Kühlkörper ist Pflicht.</li>
        </ul>
        <p class="merke">Für verlustarmes Schalten großer Ströme ist heute ein <b>MOSFET</b> meist die bessere Wahl: Er braucht gar keinen Steuerstrom und hat im eingeschalteten Zustand nur Milliohm. Der Darlington punktet dort, wo eine einfache, robuste Stromverstärkung reicht.</p>`,
      formeln: `
        <span class="formel">B<sub>ges</sub> ≈ B₁ · B₂ &nbsp;&nbsp; (typisch 1000 … 30 000)</span>
        <span class="formel">U<sub>BE,ges</sub> ≈ 2 · 0,7 V = 1,4 V</span>
        <span class="formel">U<sub>CE,sat</sub> ≈ 0,7 … 1,2 V &nbsp;&nbsp; (höher als beim Einzeltransistor)</span>
        <span class="formel">P<sub>V</sub> = U<sub>CE,sat</sub> · I<sub>C</sub> &nbsp;&nbsp; (Wärme im Bauteil)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>TIP120 (Richtwert)</th></tr>
          <tr><td>h<sub>FE</sub></td><td>Gesamtverstärkung</td><td>≥ 1000 (typ. 2500)</td></tr>
          <tr><td>I<sub>C,max</sub></td><td>Dauerstrom</td><td>5 A</td></tr>
          <tr><td>U<sub>CEO</sub></td><td>Spannungsfestigkeit</td><td>60 V</td></tr>
          <tr><td>U<sub>CE,sat</sub></td><td>Restspannung</td><td>≈ 2 V bei 3 A</td></tr>
        </table>
        <p class="klein">Richtwerte; Hersteller-Datenblatt beachten.</p>`,
      anwendungen: `
        <ul>
          <li><b>Treiber für Relais, Motoren und Magnetventile</b> am Mikrocontroller</li>
          <li><b>Schrittmotor-Ansteuerung</b> mit dem ULN2003</li>
          <li><b>Leistungsendstufen</b> in älteren Audioverstärkern</li>
          <li><b>Berührungssensoren</b>: Schon der Widerstand der Haut genügt als Steuerstrom</li>
          <li><b>Fotodioden-Verstärker</b>, wenn es einfach sein soll</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Relais und Freilaufdiode:</b> die Standardschaltung; beim ULN2003 sind die Dioden schon eingebaut.</li>
          <li><b>Mit Widerstand zwischen Basis und Emitter:</b> leitet Reststrom ab, sonst schaltet der Darlington wegen seiner hohen Verstärkung nur zögerlich ab.</li>
          <li><b>Mit Kühlkörper:</b> wegen der hohen Restspannung schon bei mittleren Strömen nötig.</li>
          <li><b>Mit MOSFET:</b> die moderne Alternative – spannungsgesteuert und verlustärmer.</li>
          <li><b>Verwandte:</b> Sziklai-Paar, Leistungs-IGBT (verbindet Darlington-Idee mit MOSFET-Ansteuerung).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Zwei Transistoren, tausendfache Verstärkung',
      beschreibung: 'Ein winziger Basisstrom schaltet einen Motor. Vergleiche mit einem Einzeltransistor: Bei gleicher Ansteuerung bleibt der Motor dort fast stehen. Achte auf die höhere Schwelle von 1,4 V und die Restspannung.',
      viewBox: '0 0 800 440',
      regler: [
        { id: 'Ue', label: 'Steuerspannung', min: 0, max: 5, schritt: 0.01, wert: 3, einheit: 'V' },
        { id: 'Rb', label: 'Basiswiderstand R_B', min: 1000, max: 200000, schritt: 1000, wert: 47000, einheit: 'Ω' },
        { id: 'art', label: 'Schaltung', typ: 'auswahl', wert: 'darl', optionen: [['darl', 'Darlington (B = 1000)'], ['einzel', 'Einzeltransistor (B = 200)']] },
      ],
      setup(c) {
        const s = c.svg;
        BT.zweipol(s, 'quelle', 70, 200, 70, 300, { hilfe: [BT.T('Steuerquelle', 'Control source'), ''],
          hilfeText: () => BT.T(`Gerade ${BT.fmt(c.p.Ue, 'V')} – etwa ein Mikrocontroller-Ausgang.`, `Currently ${BT.fmt(c.p.Ue, 'V')} – e.g. a microcontroller output.`) });
        BT.draht(s, [[70, 200], [70, 150], [150, 150]]);
        BT.zweipol(s, 'R', 150, 150, 270, 150, { halb: 30, hilfe: [BT.T('Basiswiderstand R_B', 'Base resistor R_B'), ''],
          hilfeText: () => BT.T(`R_B = ${BT.fmt(c.p.Rb, 'Ω')}. Beim Darlington darf er groß sein, weil kaum Basisstrom nötig ist.`,
            `R_B = ${BT.fmt(c.p.Rb, 'Ω')}. With a Darlington it may be large, because hardly any base current is needed.`) });
        BT.text(s, 210, 132, 'R_B', 'beschr');
        BT.draht(s, [[270, 150], [330, 150]]);
        c.stufen = BT.el(s, 'g');
        BT.draht(s, [[70, 300], [70, 390], [560, 390]]);
        // Lastkreis
        BT.zweipol(s, 'bat', 700, 150, 700, 300, { hilfeText: BT.T('Motorversorgung 12 V.', '12 V motor supply.') });
        BT.text(s, 740, 230, '12 V', 'beschr', 'start');
        BT.draht(s, [[700, 150], [700, 80], [560, 80]]);
        BT.el(s, 'circle', { cx: 560, cy: 130, r: 34, class: 'symbol' });
        BT.text(s, 560, 138, 'M', 'gross-beschr');
        // Drehmarke am Rand des Motorkreises (nicht durch die Mitte, damit sie das „M“ frei lässt)
        c.rotor = BT.el(s, 'line', { x1: 560, y1: 108, x2: 560, y2: 98, class: 'draht dick' });
        BT.hilfe(BT.treffer(s, 524, 94, 72, 72), BT.T('Motor', 'Motor'),
          () => BT.T(`Dreht sich, sobald Strom fließt. Gerade ${BT.fmt(c.ic, 'A')}.`, `Turns as soon as current flows. Currently ${BT.fmt(c.ic, 'A')}.`));
        BT.draht(s, [[560, 96], [560, 80]]);
        BT.draht(s, [[560, 164], [560, 200]]);
        BT.draht(s, [[700, 300], [700, 390], [560, 390]]);
        c.zustand = BT.text(s, 400, 420, '', 'beschr');
      },
      aenderung(c) {
        const darl = c.p.art === 'darl';
        const B = darl ? 1000 : 200, uSchwelle = darl ? 1.35 : 0.65, uSat = darl ? 1.0 : 0.2;
        c.stufen.remove(); c.stufen = BT.el(c.svg, 'g');
        const g = c.stufen;
        if (darl) {
          // Stufe 1: Basis bei (330,150); Stufe 2 so gesetzt, dass ihre Basis genau auf dem
          // Emitter der Stufe 1 liegt. Die Kollektoren treffen sich auf einer Sammelleitung.
          const t1 = BT.npn(g, 330, 150, 26), t2 = BT.npn(g, 390, 180, 26);
          BT.draht(g, [t1.e, t2.b]);                                        // Emitter 1 → Basis 2
          BT.draht(g, [t1.c, [364, 110], [500, 110], [500, 200], [560, 200]]);
          BT.draht(g, [t2.c, [424, 110]]); BT.knoten(g, 424, 110);
          BT.draht(g, [t2.e, [424, 300], [424, 390]]); BT.knoten(g, 424, 390);
          BT.el(g, 'rect', { x: 306, y: 100, width: 154, height: 136, rx: 12, class: 'symbol', style: 'fill:none;stroke-dasharray:6 5;opacity:.6' });
          BT.text(g, 383, 92, BT.T('Darlington: zwei Stufen in einem Gehäuse', 'Darlington: two stages in one package'), 'klein-beschr');
          BT.hilfe(BT.treffer(g, 306, 100, 154, 136), BT.T('Darlington-Paar', 'Darlington pair'),
            () => BT.T(`Der erste Transistor verstärkt ${BT.fmt(c.ib, 'A')} auf ${BT.fmt(c.ib * 50, 'A')}, der zweite daraus ${BT.fmt(c.ic, 'A')}. Zusammen B ≈ 1000, dafür Schwelle 1,4 V.`,
              `The first transistor amplifies ${BT.fmt(c.ib, 'A')} to ${BT.fmt(c.ib * 50, 'A')}, the second that to ${BT.fmt(c.ic, 'A')}. Together B ≈ 1000, but the threshold is 1.4 V.`));
        } else {
          const t = BT.npn(g, 390, 180, 26);
          BT.draht(g, [[330, 150], [360, 150], [360, 180], t.b]);
          BT.draht(g, [t.c, [424, 110], [500, 110], [500, 200], [560, 200]]);
          BT.draht(g, [t.e, [424, 300], [424, 390]]); BT.knoten(g, 424, 390);
          BT.hilfe(BT.treffer(g, 370, 150, 70, 76), BT.T('Einzeltransistor', 'Single transistor'),
            () => BT.T(`B = 200, Schwelle 0,7 V. Mit demselben Basisstrom von ${BT.fmt(c.ib, 'A')} kommt er nur auf ${BT.fmt(c.ic, 'A')}.`,
              `B = 200, threshold 0.7 V. With the same base current of ${BT.fmt(c.ib, 'A')} it only reaches ${BT.fmt(c.ic, 'A')}.`));
        }
        const ib = Math.max(0, (c.p.Ue - uSchwelle) / c.p.Rb) * BT.clamp((c.p.Ue - uSchwelle + 0.2) / 0.25, 0, 1);
        const icMax = (12 - uSat) / 6;   // Motor mit 6 Ω
        const ic = Math.min(B * ib, icMax);
        c.ib = ib; c.ic = ic; c.B = B;
        if (!c.f || c.artAlt !== c.p.art) {
          c.artAlt = c.p.art;
          c.f = new BT.Fluss(g, 'M700,300 L700,390 L560,390 L424,390 L424,300 L424,210 L424,150 L424,110 L500,110 L500,200 L560,200 L560,164 L560,96 L560,80 L700,80 L700,150', 28);
        }
        c.f.setV(ic > 1e-6 ? BT.vAusStrom(ic, 0.05) : 0);
        const zustand = ib < 1e-9 ? BT.T('gesperrt – Motor steht', 'off – motor stopped')
          : ic < icMax * 0.95 ? BT.T('teilweise durchgesteuert', 'partly on') : BT.T('voll durchgeschaltet', 'fully on');
        BT.setText(c.zustand, zustand);
        c.anzeige(BT.T('Basisstrom', 'Base current'), BT.fmt(ib, 'A'));
        c.anzeige(BT.T('Motorstrom', 'Motor current'), BT.fmt(ic, 'A'));
        c.anzeige(BT.T('Stromverstärkung', 'Current gain'), 'B ≈ ' + B);
        c.anzeige(BT.T('Nötige Steuerspannung ab', 'Needs a control voltage from'), BT.fmt(uSchwelle + 0.05, 'V'));
        c.anzeige(BT.T('Restspannung', 'Residual voltage'), BT.fmt(uSat, 'V'));
        c.anzeige(BT.T('Verlustwärme', 'Heat loss'), BT.fmt(uSat * ic, 'W'), uSat * ic > 2);
      },
      update(c, dt) {
        if (c.f) c.f.step(dt);
        c.winkel = (c.winkel || 0) + dt * c.ic * 3;
        const sn = Math.sin(c.winkel), cs = Math.cos(c.winkel);
        c.rotor.setAttribute('x1', (560 + sn * 22).toFixed(1));
        c.rotor.setAttribute('y1', (130 - cs * 22).toFixed(1));
        c.rotor.setAttribute('x2', (560 + sn * 32).toFixed(1));
        c.rotor.setAttribute('y2', (130 - cs * 32).toFixed(1));
      },
    }],
  });
})();
