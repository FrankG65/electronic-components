/* Bauteil: NTC-Heißleiter */
(() => {
  const R25 = 10000, B = 3950;      // typische Werte eines 10-kΩ-NTC
  const rNtc = (T) => R25 * Math.exp(B * (1 / (T + 273.15) - 1 / 298.15));

  BT.register({
    id: 'ntc', name: 'NTC-Heißleiter',
    kurz: 'Ein Widerstand, der bei Wärme besser leitet – der klassische Temperaturfühler.',
    suchwoerter: ['temperatur', 'thermistor', 'fühler', 'heissleiter'],
    symbol(svg) {
      BT.zweipol(svg, 'R', 15, 55, 145, 55, { halb: 32 });
      BT.el(svg, 'line', { x1: 44, y1: 82, x2: 116, y2: 28, class: 'draht' });
      BT.text(svg, 118, 90, '−t°', 'klein-beschr', 'end');
    },
    abschnitte: {
      aufbau: `
        <p>Ein NTC (<i>negative temperature coefficient</i>) besteht aus einer gesinterten <b>Metalloxid-Keramik</b> (Mischungen aus Mangan-, Nickel-, Kobalt- oder Eisenoxid) mit zwei aufgebrachten Kontakten. Bauformen: Perle (winzig, im Glas eingeschmolzen, sehr schnell), Scheibe, SMD-Chip oder Fühler im Metallgehäuse mit Kabel.</p>
        <p>Angegeben werden der <b>Nennwiderstand bei 25 °C</b> (R<sub>25</sub>, z.&nbsp;B. 10 kΩ) und der <b>B-Wert</b> (Materialkonstante, typisch 3000–4500 K). In der Animation: R<sub>25</sub> = 10 kΩ, B = 3950 K.</p>`,
      funktion: `
        <p>In der Keramik gibt es nur wenige frei bewegliche Ladungsträger. Wärme liefert die Energie, um weitere Ladungsträger aus ihren Bindungen zu lösen: Je heißer das Material, desto <b>mehr</b> Ladungsträger und desto <b>kleiner</b> der Widerstand. Der Zusammenhang ist stark nichtlinear (exponentiell) – 10 K mehr können den Widerstand fast halbieren.</p>
        <p class="merke"><b>Eigenerwärmung:</b> Durch den Messstrom entsteht Wärme im NTC selbst. Deshalb misst man mit kleinen Strömen; sonst zeigt der Fühler zu viel an. Genau dieser Effekt wird in Einschaltstrombegrenzern dagegen ausgenutzt.</p>`,
      formeln: `
        <span class="formel">R(T) = R₂₅ · e<sup>B · (1/T − 1/T₂₅)</sup> &nbsp;&nbsp; (T in Kelvin, T₂₅ = 298,15 K)</span>
        <span class="formel">T = 1 / ( 1/T₂₅ + (1/B) · ln(R/R₂₅) ) &nbsp;&nbsp; (Temperatur aus dem gemessenen Widerstand)</span>
        <span class="formel">α = −B / T² &nbsp;&nbsp; (Temperaturkoeffizient, bei 25 °C ≈ −4 %/K)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>R₂₅</td><td>Widerstand bei 25 °C</td><td>100 Ω … 100 kΩ</td></tr>
          <tr><td>B-Wert</td><td>Materialkonstante, bestimmt die Steilheit</td><td>3000 … 4500 K</td></tr>
          <tr><td>Toleranz</td><td>Abweichung von R₂₅ bzw. B</td><td>±1 … ±5 %</td></tr>
          <tr><td>Temperaturbereich</td><td>Einsatzbereich</td><td>−55 … +150 °C</td></tr>
        </table>
        <p class="klein">Die Werte sind übliche Richtwerte; für eine konkrete Schaltung gilt das Datenblatt des verwendeten Typs.</p>`,
      anwendungen: `
        <ul>
          <li><b>Temperaturmessung</b>: 3D-Drucker, Heizungen, Akkupacks, Kühlschränke</li>
          <li><b>Temperaturüberwachung</b> und Abschaltung bei Übertemperatur</li>
          <li><b>Einschaltstrombegrenzung</b> in Netzteilen: kalt hochohmig, nach dem Einschalten warm und niederohmig</li>
          <li><b>Temperaturkompensation</b> von Schaltungen, deren Werte selbst mit der Temperatur wandern</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Widerstand → Spannungsteiler:</b> Die übliche Messschaltung (siehe Animation). Für die beste Empfindlichkeit wählt man den Festwiderstand etwa so groß wie den NTC bei der interessanten Temperatur.</li>
          <li><b>Mit Mikrocontroller:</b> Die Teilerspannung geht an einen ADC-Eingang; aus dem Widerstand wird per Formel oder Tabelle die Temperatur berechnet.</li>
          <li><b>Mit Operationsverstärker:</b> als Komparator – überschreitet die Temperatur eine Schwelle, schaltet der Ausgang um (Thermostat).</li>
          <li><b>Mit Kondensator:</b> parallel zum Teiler glättet er Störungen auf langen Fühlerleitungen.</li>
          <li><b>Verwandte:</b> PTC-Kaltleiter (Widerstand steigt mit der Temperatur), Thermoelement, Halbleiter-Temperatursensor.</li>
        </ul>`,
    },
    sims: [BT.simWiderstand({
      titel: 'Temperaturfühler: Widerstand sinkt mit der Wärme',
      beschreibung: 'Zieh am Temperaturregler: Der Widerstand des NTC fällt exponentiell, der Strom steigt und die Spannung am NTC sinkt. Diese Spannung liest ein Mikrocontroller ein.',
      name: 'NTC', typ: 'R', U: 5, Rv: 10000,
      regler: [{ id: 'T', label: 'Temperatur', min: -20, max: 120, schritt: 1, wert: 25, format: v => v + ' °C' }],
      rFn: (c) => rNtc(c.p.T),
      hilfeBauteil: (c) => BT.T(`Metalloxid-Keramik. Bei ${c.p.T} °C sind es ${BT.fmt(c.R, 'Ω')} (bei 25 °C genau 10 kΩ). Je wärmer, desto mehr freie Ladungsträger – desto kleiner der Widerstand.`,
        `Metal-oxide ceramic. At ${c.p.T} °C it is ${BT.fmt(c.R, 'Ω')} (exactly 10 kΩ at 25 °C). The warmer it gets, the more free charge carriers – and the lower the resistance.`),
      zeichne(c, g) {
        // Schaltzeichen vervollständigen (DIN EN 60617): schräger Strich durch das Rechteck und „−t°“
        BT.el(g, 'line', { x1: 393, y1: 164, x2: 447, y2: 236, class: 'draht' });
        BT.text(g, 385, 238, '−t°', 'klein-beschr', 'end');
        c.therm = BT.thermometer(g, 545, 120, 150);
        BT.hilfe(c.therm.g, BT.T('Umgebungstemperatur', 'Ambient temperature'),
          () => BT.T(`Gerade ${c.p.T} °C. Der NTC nimmt die Temperatur seiner Umgebung an.`, `Currently ${c.p.T} °C. The NTC takes on the temperature of its surroundings.`));
        c.tText = BT.text(g, 545, 310, '', 'beschr');
      },
      kennlinie: { xmin: -20, xmax: 120, ymin: 0, ymax: 60000, xname: 'T in °C', yname: 'R', titel: 'R(T)',
        fn: (c, T) => rNtc(T), xWert: (c) => c.p.T, yWert: (c, R) => R },
      aktualisiere(c) { c.therm.setz((c.p.T + 20) / 140); BT.setText(c.tText, c.p.T + ' °C'); },
      anzeigen(c) {
        c.anzeige(BT.T('Temperaturkoeffizient', 'Temperature coefficient'), (-B / Math.pow(c.p.T + 273.15, 2) * 100).toFixed(1).replace('.', BT.T(',', '.')) + ' %/K');
        c.anzeige(BT.T('Widerstand bei 25 °C', 'Resistance at 25 °C'), '10 kΩ (R₂₅)');
      },
      sim: { viewBox: '0 0 800 400' },
    })],
  });
})();
