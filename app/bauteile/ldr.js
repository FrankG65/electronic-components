/* Bauteil: LDR (Fotowiderstand) */
(() => {
  const rLdr = (lux) => 50000 / Math.pow(Math.max(lux, 0.05) / 10, 0.7) / 5 + 80; // ~10 kΩ bei 10 lx, γ ≈ 0,7
  BT.register({
    id: 'ldr', name: 'LDR (Fotowiderstand)',
    kurz: 'Ein Widerstand, der bei Licht leitet – der einfachste Helligkeitssensor.',
    suchwoerter: ['fotowiderstand', 'photowiderstand', 'licht', 'helligkeit', 'dämmerung', 'gl5528'],
    symbol(svg) {
      BT.zweipol(svg, 'R', 15, 60, 145, 60, { halb: 30 });
      for (const o of [0, 16]) {
        BT.el(svg, 'line', { x1: 56 + o, y1: 16, x2: 70 + o, y2: 32, class: 'draht duenn' });
        BT.el(svg, 'path', { d: `M ${70 + o} 32 l -2 -7 l 6 2 z`, class: 'pfeilspitze' });
      }
      BT.el(svg, 'circle', { cx: 80, cy: 60, r: 32, class: 'symbol', style: 'fill:none' });
    },
    abschnitte: {
      aufbau: `
        <p>Ein LDR (<i>light dependent resistor</i>) besteht aus einer <b>Halbleiterschicht</b> – meist Cadmiumsulfid (CdS) – auf einem Keramikplättchen. Zwei kammartig ineinandergreifende Elektroden vergrößern die beleuchtete Fläche und verkürzen den Weg zwischen den Kontakten; daher das typische Mäander-Muster unter dem Fenster. Ein Glas- oder Kunststofffenster schützt die Schicht.</p>
        <p class="merke">Cadmium ist in der EU durch die RoHS-Richtlinie eingeschränkt; in neuen Geräten werden deshalb meist <b>Fotodioden</b> oder <b>Fototransistoren</b> eingesetzt. Für Bastelprojekte und zum Lernen sind LDRs weiterhin verbreitet.</p>`,
      funktion: `
        <p>Trifft Licht auf den Halbleiter, hebt jedes Photon ein Elektron über die Bandlücke ins Leitungsband und hinterlässt ein Loch (<b>innerer fotoelektrischer Effekt</b>). Mehr Licht bedeutet mehr freie Ladungsträger – der Widerstand sinkt.</p>
        <p>Im Dunkeln sind es einige hundert Kiloohm bis Megaohm, bei heller Beleuchtung nur noch einige hundert Ohm. Der Zusammenhang ist in doppelt-logarithmischer Darstellung näherungsweise eine Gerade: R ∝ E<sup>−γ</sup> mit γ ≈ 0,5…0,9.</p>
        <p>LDRs sind <b>träge</b>: Nach einem Lichtwechsel brauchen sie einige Millisekunden bis zu einer Sekunde. Für schnelle Signale (Lichtschranke, Fernbedienung) nimmt man Fotodioden.</p>`,
      formeln: `
        <span class="formel">R ≈ R₁₀ · (E / 10 lx)<sup>−γ</sup> &nbsp;&nbsp; (E Beleuchtungsstärke in Lux, γ Steilheit)</span>
        <span class="formel">Spannungsteiler: U<sub>A</sub> = U · R<sub>LDR</sub> / (R<sub>V</sub> + R<sub>LDR</sub>)</span>
        <span class="formel">Beste Empfindlichkeit, wenn R<sub>V</sub> ≈ R<sub>LDR</sub> bei der Schaltschwelle</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Hellwiderstand</td><td>bei 10 lx</td><td>5 … 20 kΩ</td></tr>
          <tr><td>Dunkelwiderstand</td><td>nach einigen Sekunden Dunkelheit</td><td>0,5 … 20 MΩ</td></tr>
          <tr><td>γ (Gamma)</td><td>Steilheit der Kennlinie</td><td>0,5 … 0,9</td></tr>
          <tr><td>Ansprechzeit</td><td>Trägheit bei Lichtwechsel</td><td>5 ms … 1 s</td></tr>
          <tr><td>Spektrum</td><td>Empfindlichkeitsmaximum</td><td>≈ 540 nm (grün, ähnlich dem Auge)</td></tr>
        </table>
        <p class="klein">Übliche Richtwerte verbreiteter CdS-Typen; Datenblätter einzelner Hersteller waren nicht automatisch abrufbar.</p>`,
      anwendungen: `
        <ul>
          <li><b>Dämmerungsschalter</b> für Straßen- und Gartenbeleuchtung</li>
          <li><b>Helligkeitsregelung</b> von Displays und Nachtlichtern</li>
          <li><b>Lichtschranken</b> und Zählwerke (langsame Vorgänge)</li>
          <li><b>Belichtungsmesser</b> in älteren Kameras</li>
          <li>Linienfolger-Roboter und Lernbausätze</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Widerstand → Spannungsteiler:</b> die Standardschaltung (siehe Animation). Oben oder unten eingebaut, kehrt sich die Wirkungsrichtung um.</li>
          <li><b>Mit Trimmer:</b> stellt die Schaltschwelle des Dämmerungsschalters ein.</li>
          <li><b>Mit Transistor oder Relais:</b> schaltet die Lampe, wenn es dunkel wird.</li>
          <li><b>Mit Operationsverstärker (Komparator) oder Schmitt-Trigger:</b> verhindert das Flattern am Umschaltpunkt.</li>
          <li><b>Mit Mikrocontroller:</b> Teilerspannung an einen ADC-Eingang.</li>
          <li><b>Verwandte:</b> Fotodiode (schnell, linear), Fototransistor (empfindlicher), Solarzelle (erzeugt selbst Spannung).</li>
        </ul>`,
    },
    sims: [BT.simWiderstand({
      titel: 'Dämmerungsschalter: Widerstand sinkt mit dem Licht',
      beschreibung: 'Dreh die Helligkeit auf: Der LDR wird niederohmig, die Spannung an ihm sinkt. Unterschreitet sie die Schwelle, schaltet ein Dämmerungsschalter die Lampe aus.',
      name: 'LDR', typ: 'R', U: 5, Rv: 10000,
      regler: [{ id: 'E', label: 'Beleuchtungsstärke', min: -1, max: 4, schritt: 0.05, wert: 1,
        format: v => BT.fmt(Math.pow(10, v), 'lx') }],
      rFn: (c) => rLdr(Math.pow(10, c.p.E)),
      hilfeBauteil: (c) => BT.T(`Cadmiumsulfid-Schicht im Mäander. Bei ${BT.fmt(Math.pow(10, c.p.E), 'lx')} sind es ${BT.fmt(c.R, 'Ω')}. Jedes Photon erzeugt ein Elektron-Loch-Paar – mehr Licht, weniger Widerstand.`,
        `Cadmium sulfide layer in a meander pattern. At ${BT.fmt(Math.pow(10, c.p.E), 'lx')} it is ${BT.fmt(c.R, 'Ω')}. Every photon creates an electron-hole pair – more light, less resistance.`),
      zeichne(c, g) {
        // Lichtquelle links neben dem LDR: rechts daneben steht die Beschriftung „LDR“,
        // die von der Sonne sonst verdeckt wird.
        c.licht = BT.lichtquelle(g, 300, 190, 26);
        BT.hilfe(c.licht.g, BT.T('Lichtquelle', 'Light source'),
          () => BT.T(`Beleuchtungsstärke ${BT.fmt(Math.pow(10, c.p.E), 'lx')} – zum Vergleich: Vollmond 0,2 lx, Wohnzimmer 100 lx, bedeckter Himmel 5000 lx.`,
            `Illuminance ${BT.fmt(Math.pow(10, c.p.E), 'lx')} – for comparison: full moon 0.2 lx, living room 100 lx, overcast sky 5000 lx.`));
        for (let i = 0; i < 4; i++) BT.el(g, 'line', { x1: 346, y1: 172 + i * 10, x2: 402, y2: 180 + i * 8, class: 'draht duenn', style: 'stroke:#facc15' });
        // Schaltzeichen vervollständigen (DIN EN 60617): zwei Pfeile zeigen auf das Bauteil
        for (const o of [0, 10]) {      // Versatz quer zur Pfeilrichtung, damit zwei Pfeile nebeneinander stehen
          BT.el(g, 'line', { x1: 374 + o, y1: 241 + o, x2: 400 + o, y2: 215 + o, class: 'draht duenn' });
          BT.el(g, 'path', { d: `M ${400 + o} ${215 + o} l -4 9 l -5 -5 z`, class: 'pfeilspitze' });
        }
        c.vergleich = BT.text(g, 300, 280, '', 'klein-beschr');
      },
      kennlinie: { xmin: -1, xmax: 4, ymin: 0, ymax: 30000, xname: 'log(E/lx)', yname: 'R', titel: 'R(E)',
        fn: (c, x) => rLdr(Math.pow(10, x)), xWert: (c) => c.p.E, yWert: (c, R) => R },
      aktualisiere(c) {
        c.licht.setz((c.p.E + 1) / 5);
        const E = Math.pow(10, c.p.E);
        BT.setText(c.vergleich, E < 1 ? BT.T('Nacht', 'night') : E < 50 ? BT.T('Dämmerung', 'twilight') : E < 500 ? BT.T('Zimmerlicht', 'room light') : BT.T('Tageslicht', 'daylight'));
      },
      anzeigen(c) {
        c.anzeige(BT.T('Beleuchtungsstärke', 'Illuminance'), BT.fmt(Math.pow(10, c.p.E), 'lx'));
        c.anzeige(BT.T('Schaltschwelle 2,5 V', 'Switching threshold 2.5 V'), c.U > 2.5 ? BT.T('Lampe ein', 'lamp on') : BT.T('Lampe aus', 'lamp off'), c.U > 2.5);
      },
      sim: { viewBox: '0 0 800 400' },
    })],
  });
})();
