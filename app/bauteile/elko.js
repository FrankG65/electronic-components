/* Bauteil: Elektrolytkondensator */
(() => {
  BT.register({
    id: 'elko', name: 'Elektrolytkondensator',
    kurz: 'Großer, gepolter Kondensator – glättet Netzteile und puffert Energie.',
    suchwoerter: ['elko', 'elektrolyt', 'glättung', 'polung', 'esr', 'siebelko'],
    symbol(svg) {
      BT.draht(svg, [[15, 50], [66, 50]]); BT.draht(svg, [[80, 50], [145, 50]]);
      BT.el(svg, 'line', { x1: 66, y1: 26, x2: 66, y2: 74, class: 'draht dick' });
      BT.el(svg, 'rect', { x: 76, y: 26, width: 10, height: 48, class: 'symbol gefuellt' });
      BT.text(svg, 50, 22, '+', 'gross-beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Aluminium-Elko besteht aus zwei <b>Aluminiumfolien</b> und einem dazwischen gewickelten, mit <b>Elektrolyt</b> getränkten Papier. Die eigentliche Isolierschicht ist die hauchdünne <b>Aluminiumoxidschicht</b> auf der Anodenfolie, elektrochemisch erzeugt und nur Bruchteile eines Mikrometers dick. Weil die Anodenfolie aufgeraut (geätzt) ist, hat sie ein Vielfaches ihrer geometrischen Fläche – daher die großen Kapazitätswerte.</p>
        <p>Der Wickel steckt in einem Aluminiumbecher mit Gummidichtung und besitzt oben eine eingeprägte <b>Sollbruchstelle</b> (Kreuz oder Y), damit er bei Überdruck kontrolliert aufreißt statt zu platzen.</p>
        <p>Verwandte: <b>Tantal-Elko</b> (kleiner, stabiler, aber empfindlich gegen Überspannung) und <b>Polymer-Elko</b> (sehr kleiner ESR, lange Lebensdauer).</p>`,
      funktion: `
        <p>Elektrisch ist der Elko ein Kondensator: Q = C · U. Besonders ist die <b>Polung</b> – die Oxidschicht entsteht nur, wenn der Pluspol an der Anode liegt. Verpolt man ihn, wird die Schicht abgebaut, es fließt ein wachsender Strom, der Elektrolyt verdampft und der Becher reißt an der Sollbruchstelle auf.</p>
        <p>Drei Eigenschaften unterscheiden ihn vom Keramikkondensator:</p>
        <ul>
          <li><b>ESR</b> (Ersatz-Serienwiderstand): Der Elektrolyt leitet nicht perfekt. Beim Laden und Entladen entsteht Wärme – deshalb altern Siebelkos in warmen Netzteilen.</li>
          <li><b>Leckstrom</b>: Durch die Oxidschicht fließt dauernd ein kleiner Strom.</li>
          <li><b>Lebensdauer</b>: Der Elektrolyt trocknet aus. Als Faustregel verdoppelt sich die Lebensdauer je 10 K niedrigerer Temperatur.</li>
        </ul>`,
      formeln: `
        <span class="formel">Q = C · U &nbsp;&nbsp;·&nbsp;&nbsp; W = ½ · C · U²</span>
        <span class="formel">Brummspannung nach dem Gleichrichter: U<sub>SS</sub> ≈ I<sub>Last</sub> / (f · C) &nbsp;&nbsp; (f = 100 Hz bei Zweiweg-Gleichrichtung am 50-Hz-Netz)</span>
        <span class="formel">P<sub>Verlust</sub> = I<sub>eff</sub>² · ESR &nbsp;&nbsp; (Erwärmung durch den Brummstrom)</span>
        <span class="formel">Lebensdauer: L = L₀ · 2<sup>(T₀ − T)/10 K</sup> &nbsp;&nbsp; (10-K-Regel)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Kapazität</td><td>Toleranz meist weit</td><td>1 µF … 100 mF, ±20 %</td></tr>
          <tr><td>Nennspannung</td><td>nie überschreiten, 20 % Reserve einplanen</td><td>6,3 … 450 V</td></tr>
          <tr><td>ESR</td><td>innerer Widerstand bei 100 kHz</td><td>einige mΩ … einige Ω</td></tr>
          <tr><td>Rippelstrom</td><td>zulässiger Brummstrom</td><td>mA … mehrere A</td></tr>
          <tr><td>Lebensdauer</td><td>bei Höchsttemperatur</td><td>1000 … 10 000 h bei 105 °C</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Siebung</b> hinter dem Gleichrichter im Netzteil</li>
          <li><b>Pufferung</b> kurzer Stromspitzen (Motoranlauf, Blitzgerät, Audio-Endstufe)</li>
          <li><b>Koppelkondensator</b> in Audioschaltungen (bipolare Typen)</li>
          <li><b>Stützkondensator</b> an Spannungsreglern und Schaltreglern</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Gleichrichterdioden:</b> zusammen das klassische Netzteil – die Dioden laden den Elko in den Spitzen, er versorgt die Last dazwischen (siehe Animation).</li>
          <li><b>Mit Keramikkondensator:</b> Der Elko puffert langsame, große Lastwechsel, der kleine Keramikkondensator parallel dazu fängt schnelle Spitzen ab, für die der Elko wegen seines ESR zu träge ist.</li>
          <li><b>Mit Widerstand:</b> Ein Entladewiderstand (Bleeder) entlädt große Elkos nach dem Ausschalten – geladene Netzteil-Elkos sind gefährlich.</li>
          <li><b>Mit Spannungsregler:</b> Elkos am Ein- und Ausgang halten den Regler stabil.</li>
          <li><b>Verwandte:</b> Superkondensator (noch größere Kapazität), Folienkondensator (verlustarm, ungepolt).</li>
        </ul>`,
    },
    sims: [{
      titel: 'Siebelko im Netzteil: aus Wellen wird Gleichspannung',
      beschreibung: 'Der Gleichrichter liefert pulsierende Spannung. Der Elko füllt die Lücken – je größer seine Kapazität und je kleiner der Laststrom, desto glatter wird die Spannung. Ohne Elko bleibt die Welligkeit voll erhalten.',
      viewBox: '0 0 800 430',
      regler: [
        { id: 'C', label: 'Kapazität des Elkos', min: 10e-6, max: 4700e-6, schritt: 10e-6, wert: 470e-6, einheit: 'F' },
        { id: 'IL', label: 'Laststrom', min: 0.01, max: 1, schritt: 0.01, wert: 0.2, einheit: 'A' },
        { id: 'ein', label: 'Elko eingebaut', typ: 'schalter', wert: true, an: 'ja', aus: 'nein' },
      ],
      setup(c) {
        const s = c.svg; c.u = 0;
        BT.zweipol(s, 'quelle', 70, 110, 70, 270, { wechsel: true, hilfe: [BT.T('Trafo-Sekundärseite', 'Transformer secondary'), ''],
          hilfeText: BT.T('Liefert 17 V Wechselspannung (Spitzenwert ≈ 24 V) mit 50 Hz.', 'Supplies 17 V AC (peak ≈ 24 V) at 50 Hz.') });
        BT.text(s, 32, 195, '17 V~', 'beschr');
        BT.draht(s, [[70, 110], [70, 70], [200, 70]]);
        BT.zweipol(s, 'D', 200, 70, 300, 70, { halb: 24,
          hilfeText: BT.T('Gleichrichter: lässt nur die positiven Halbwellen durch und verhindert, dass sich der Elko zurück in den Trafo entlädt.',
            'Rectifier: passes only the positive half-waves and prevents the capacitor from discharging back into the transformer.') });
        BT.draht(s, [[300, 70], [460, 70]]);
        c.elkoG = BT.el(s, 'g'); // Knoten entstehen erst mit dem Elko (siehe aenderung)
        BT.draht(s, [[460, 70], [640, 70], [640, 120]]);
        BT.zweipol(s, 'R', 640, 120, 640, 260, { halb: 36, hilfe: [BT.T('Last', 'Load'), ''],
          hilfeText: () => BT.T(`Das versorgte Gerät, dargestellt als Stromsenke mit ${BT.fmt(c.p.IL, 'A')}.`, `The device being supplied, shown as a current sink of ${BT.fmt(c.p.IL, 'A')}.`) });
        BT.draht(s, [[640, 260], [640, 310], [70, 310], [70, 270]]);
        // Zeitlupe 8×: eine Netzperiode dauert hier 0,16 s – das Fenster zeigt gut drei Perioden.
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 336, b: 680, h: 72, spanne: 0.5, ymin: 0, ymax: 26, ymaxText: '26 V', yminText: '0',
          kurven: [{ klasse: 'kurve2', name: BT.T('Gleichrichter', 'Rectifier') }, { klasse: 'kurve1', name: BT.T('am Elko', 'at the capacitor') }] });
      },
      aenderung(c) {
        c.elkoG.remove(); c.elkoG = BT.el(c.svg, 'g');
        if (c.p.ein) {
          const g = c.elkoG;
          // Schaltzeichen: gerade Platte (Anode, +) und gefüllte Platte (Katode) mit kleinem Spalt
          BT.el(g, 'line', { x1: 430, y1: 178, x2: 490, y2: 178, class: 'draht dick' });
          BT.el(g, 'rect', { x: 430, y: 188, width: 60, height: 14, class: 'symbol gefuellt' });
          BT.draht(g, [[460, 70], [460, 178]]); BT.draht(g, [[460, 202], [460, 310]]);
          BT.knoten(g, 460, 70); BT.knoten(g, 460, 310);
          BT.text(g, 412, 172, '+', 'gross-beschr');
          // Ladungsanzeige neben dem Symbol – keine Leitung läuft hindurch
          c.fuell = BT.el(g, 'rect', { x: 522, y: 234, width: 40, height: 0, style: 'fill:var(--akzent);opacity:.5' });
          BT.el(g, 'rect', { x: 522, y: 150, width: 40, height: 84, class: 'symbol', style: 'fill:none' });
          BT.text(g, 542, 144, BT.T('Ladung', 'charge'), 'klein-beschr');
          BT.hilfe(BT.treffer(g, 420, 160, 80, 60), BT.T('Elektrolytkondensator', 'Electrolytic capacitor'),
            () => BT.T(`C = ${BT.fmt(c.p.C, 'F')}, gerade auf ${BT.fmt(c.u, 'V')} geladen. Der lange Strich und das Plus zeigen die Anode – verpolt wird der Elko zerstört.`,
              `C = ${BT.fmt(c.p.C, 'F')}, currently charged to ${BT.fmt(c.u, 'V')}. The long line and the plus mark the anode – connected the wrong way round the capacitor is destroyed.`));
        } else {
          BT.text(c.elkoG, 460, 190, BT.T('kein Elko', 'no capacitor'), 'klein-beschr');
        }
      },
      update(c, dt) {
        const n = 20, h = dt / 8 / n;
        let gleich = 0;
        for (let k = 0; k < n; k++) {
          const t = c.t + k * dt / n;
          gleich = Math.max(0, 24 * Math.sin(2 * Math.PI * 50 * t / 8) - 0.7);
          if (!c.p.ein) { c.u = gleich; continue; }
          if (gleich > c.u) c.u = gleich;                       // Diode lädt nach
          else c.u = Math.max(0, c.u - c.p.IL / c.p.C * h);     // Last entlädt
        }
        if (c.fuell) { const a = BT.clamp(c.u / 26, 0, 1); c.fuell.setAttribute('y', 234 - 84 * a); c.fuell.setAttribute('height', 84 * a); }
        c.graph.add(c.t, [gleich, c.u]);
        c.min = c.min === undefined || c.t < 0.3 ? c.u : Math.min(c.min, c.u);
        c.max = c.max === undefined || c.t < 0.3 ? c.u : Math.max(c.max, c.u);
        if (c.t > 0.3) {
          c.anzeige(BT.T('Brummspannung (Spitze-Spitze)', 'Ripple voltage (peak-peak)'), BT.fmt(c.max - c.min, 'V'), (c.max - c.min) > 3);
          c.anzeige(BT.T('Kleinste Spannung', 'Lowest voltage'), BT.fmt(c.min, 'V'));
        }
        c.anzeige(BT.T('Spannung am Elko', 'Voltage at the capacitor'), BT.fmt(c.u, 'V'));
        c.anzeige(BT.T('Rechnerisch U_SS ≈ I/(f·C)', 'Calculated U_pp ≈ I/(f·C)'), c.p.ein ? BT.fmt(c.p.IL / (100 * c.p.C), 'V') : '–');
        c.anzeige(BT.T('Gespeicherte Energie', 'Stored energy'), BT.fmt(0.5 * c.p.C * c.u * c.u, 'J'));
      },
    }],
  });
})();
