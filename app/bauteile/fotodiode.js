/* Bauteil: Fotodiode */
(() => {
  BT.register({
    id: 'fotodiode', name: 'Fotodiode',
    kurz: 'Eine Diode, die Licht in Strom umwandelt – schnell und streng proportional zur Helligkeit.',
    suchwoerter: ['photodiode', 'licht', 'sensor', 'bpw34', 'infrarot', 'empfänger'],
    symbol(svg) {
      BT.zweipol(svg, 'D', 15, 60, 145, 60, { halb: 26 });
      for (const o of [0, 16]) {
        BT.el(svg, 'line', { x1: 56 + o, y1: 18, x2: 70 + o, y2: 34, class: 'draht duenn' });
        BT.el(svg, 'path', { d: `M ${70 + o} 34 l -2 -7 l 6 2 z`, class: 'pfeilspitze' });
      }
    },
    abschnitte: {
      aufbau: `
        <p>Eine Fotodiode ist ein PN-Übergang mit einem <b>Fenster</b>, durch das Licht auf die Sperrschicht fällt. Meist liegt zwischen P und N eine zusätzliche, undotierte Schicht – daher der Name <b>PIN-Diode</b> (P–Intrinsic–N). Diese Zone ist groß und feldstark, fängt also viel Licht ein und arbeitet sehr schnell.</p>
        <p>Das Gehäuse bestimmt die Anwendung: klares Epoxid für sichtbares Licht, <b>schwarzes Filtermaterial</b> für Infrarot (dann sieht man gar nichts durch, es ist aber kein Defekt), oder ein TO-18-Metallgehäuse mit Glasfenster. Ein verbreiteter Typ ist die <b>BPW34</b>.</p>`,
      funktion: `
        <p>Jedes ausreichend energiereiche Photon erzeugt in der Sperrschicht ein <b>Elektron-Loch-Paar</b>. Das elektrische Feld trennt beide sofort: Es fließt ein Strom, der sehr genau <b>proportional zur Beleuchtungsstärke</b> ist – über viele Zehnerpotenzen hinweg linear.</p>
        <p>Zwei Betriebsarten:</p>
        <ul>
          <li><b>Sperrbetrieb (photoconductive):</b> Die Diode liegt in Sperrrichtung an einer Spannung. Die Sperrschicht wird breiter, die Kapazität kleiner – das macht sie <b>sehr schnell</b> (Nanosekunden). Es fließt aber ein kleiner Dunkelstrom.</li>
          <li><b>Elementbetrieb (photovoltaic):</b> ohne äußere Spannung. Die Diode erzeugt selbst eine Spannung (wie eine winzige Solarzelle), ist dafür langsamer, aber sehr rauscharm.</li>
        </ul>
        <p class="merke">Der Fotostrom ist klein – typisch Nanoampere bis Mikroampere. Deshalb folgt fast immer ein <b>Transimpedanzverstärker</b>: ein Operationsverstärker, der Strom in Spannung umsetzt.</p>`,
      formeln: `
        <span class="formel">I<sub>Photo</sub> = S · E &nbsp;&nbsp; (S = Empfindlichkeit in A/W bzw. nA/lx, E = Bestrahlungsstärke)</span>
        <span class="formel">U<sub>aus</sub> = I<sub>Photo</sub> · R<sub>f</sub> &nbsp;&nbsp; (Transimpedanzverstärker mit Rückkoppelwiderstand R<sub>f</sub>)</span>
        <span class="formel">Grenzfrequenz ≈ 1 / (2π · R<sub>f</sub> · C<sub>D</sub>) &nbsp;&nbsp; – kleine Diodenkapazität C<sub>D</sub> ist entscheidend</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Empfindlichkeit</td><td>Fotostrom je Lichtleistung</td><td>0,3 … 0,7 A/W</td></tr>
          <tr><td>Dunkelstrom</td><td>Strom ohne Licht (steigt mit der Temperatur)</td><td>1 … 30 nA</td></tr>
          <tr><td>Sperrschichtkapazität</td><td>bestimmt die Geschwindigkeit</td><td>10 … 100 pF</td></tr>
          <tr><td>Anstiegszeit</td><td>im Sperrbetrieb</td><td>ns … µs</td></tr>
          <tr><td>Spektralbereich</td><td>Silizium</td><td>400 … 1100 nm (Maximum ≈ 900 nm)</td></tr>
        </table>
        <p class="klein">Richtwerte verbreiteter Silizium-Fotodioden.</p>`,
      anwendungen: `
        <ul>
          <li><b>Infrarot-Empfänger</b> in Fernbedienungen und Lichtschranken</li>
          <li><b>Lichtwellenleiter</b>: Empfänger für Glasfaserstrecken</li>
          <li><b>Belichtungsmessung</b> in Kameras, Umgebungslichtsensor in Handys</li>
          <li><b>Drehzahl- und Positionsmessung</b> mit Lochscheiben (Encoder)</li>
          <li><b>Pulsoximeter</b> und medizinische Messtechnik</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Operationsverstärker:</b> Der Transimpedanzverstärker macht aus Nanoampere eine messbare Spannung – die Standardschaltung.</li>
          <li><b>Mit LED oder Laserdiode:</b> Sender und Empfänger einer Lichtschranke oder Datenstrecke.</li>
          <li><b>Mit Widerstand:</b> Die einfachste Auswertung ist ein Lastwiderstand (siehe Animation) – billig, aber langsamer und weniger linear.</li>
          <li><b>Mit Transistor im selben Gehäuse:</b> ergibt den empfindlicheren, aber langsameren Fototransistor.</li>
          <li><b>Verwandte:</b> LDR (viel langsamer), Solarzelle (große Fläche, Energiegewinnung), Fototransistor, Avalanche-Fotodiode (eingebaute Verstärkung).</li>
        </ul>`,
    },
    sims: [BT.simWiderstand({
      titel: 'Licht wird zu Strom',
      beschreibung: 'Die Fotodiode liegt in Sperrrichtung. Mehr Licht bedeutet mehr Fotostrom und damit mehr Spannung am Arbeitswiderstand – fast perfekt linear.',
      name: BT.T('Fotodiode', 'Photodiode'), typ: 'D', U: 5, Rv: 100000,
      regler: [{ id: 'E', label: 'Beleuchtungsstärke', min: 0, max: 1000, schritt: 5, wert: 200, einheit: 'lx' }],
      rFn: (c) => {
        const i = 1e-9 + c.p.E * 5e-9;   // ≈ 5 nA je Lux plus Dunkelstrom
        c.iPhoto = i;
        return Math.max(1e-3, (5 - i * 100000) / i);
      },
      hilfeBauteil: (c) => BT.T(`PIN-Fotodiode in Sperrrichtung. Bei ${BT.fmt(c.p.E, 'lx')} fließen ${BT.fmt(c.iPhoto, 'A')} Fotostrom. Jedes Photon erzeugt ein Elektron-Loch-Paar, das Feld trennt beide sofort.`,
        `PIN photodiode in reverse direction. At ${BT.fmt(c.p.E, 'lx')} the photocurrent is ${BT.fmt(c.iPhoto, 'A')}. Every photon creates an electron-hole pair, and the field separates them immediately.`),
      zeichne(c, g) {
        // Lichtquelle links im freien Feld der Schleife – stößt nicht mit der Beschriftung
        // „Fotodiode“ (x 468) oder der Kennlinie (ab x 580) zusammen.
        c.licht = BT.lichtquelle(g, 300, 150, 22);
        BT.hilfe(c.licht.g, BT.T('Lichtquelle', 'Light source'),
          () => BT.T(`Beleuchtungsstärke ${BT.fmt(c.p.E, 'lx')}.`, `Illuminance ${BT.fmt(c.p.E, 'lx')}.`));
        // zwei Pfeile zum Schaltzeichen hin: einfallendes Licht (DIN EN 60617)
        for (const o of [0, 26]) {
          BT.el(g, 'line', { x1: 368, y1: 145 + o, x2: 400, y2: 177 + o, class: 'draht duenn' });
          BT.el(g, 'path', { d: `M 400 ${177 + o} l -9 1 l 1 -8 z`, class: 'pfeilspitze' });
        }
      },
      kennlinie: { xmin: -50, xmax: 1050, ymin: -0.25, ymax: 5.4, xname: 'E in lx', yname: BT.T('I in µA', 'I in µA'), titel: BT.T('Fotostrom', 'Photocurrent'),
        fn: (c, x) => (1e-9 + x * 5e-9) * 1e6, xWert: (c) => c.p.E, yWert: (c) => c.iPhoto * 1e6 },
      aktualisiere(c) { c.licht.setz(Math.sqrt(c.p.E / 1000)); },
      anzeigen(c) {
        c.anzeige(BT.T('Fotostrom', 'Photocurrent'), BT.fmt(c.iPhoto, 'A'));
        c.anzeige(BT.T('Beleuchtungsstärke', 'Illuminance'), BT.fmt(c.p.E, 'lx'));
        c.anzeige(BT.T('Dunkelstrom', 'Dark current'), '1 nA');
        c.anzeige(BT.T('Arbeitswiderstand', 'Load resistor'), '100 kΩ');
      },
      sim: { viewBox: '0 0 800 400' },
    })],
  });
})();
