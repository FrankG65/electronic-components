/* Bauteil: PTC-Kaltleiter */
(() => {
  const RK = 10, TS = 120, STEIL = 0.18;  // Kaltwiderstand, Sprungtemperatur, Steilheit
  const rPtc = (T) => RK * (1 + Math.exp((T - TS) * STEIL) * 300) * (1 + Math.max(0, T - 25) * 0.003);

  BT.register({
    id: 'ptc', name: 'PTC-Kaltleiter',
    kurz: 'Ein Widerstand, der bei Wärme sperrt – schützt als rückstellende Sicherung vor Überstrom.',
    suchwoerter: ['kaltleiter', 'polyfuse', 'multifuse', 'rückstellende sicherung', 'thermistor'],
    symbol(svg) {
      BT.zweipol(svg, 'R', 15, 55, 145, 55, { halb: 32 });
      BT.el(svg, 'polyline', { points: '44,82 70,82 116,28', class: 'draht', fill: 'none' });
      BT.text(svg, 118, 90, '+t°', 'klein-beschr', 'end');
    },
    abschnitte: {
      aufbau: `
        <p>Es gibt zwei Bauarten:</p>
        <ul>
          <li><b>Keramik-PTC</b> aus dotiertem Bariumtitanat. Oberhalb der <b>Curie-Temperatur</b> (Sprungtemperatur, je nach Typ 60–180 °C) steigt der Widerstand um mehrere Zehnerpotenzen.</li>
          <li><b>Polymer-PTC</b> (PPTC, Handelsnamen Multifuse, PolySwitch): Kunststoff mit eingelagerten Rußteilchen. Wird er warm, dehnt sich der Kunststoff aus, die leitenden Ketten reißen auf – der Widerstand springt hoch. Kühlt er ab, schließen sich die Ketten wieder: eine <b>rückstellende Sicherung</b>.</li>
        </ul>
        <p>Angegeben werden <b>Haltestrom</b> (löst nicht aus), <b>Auslösestrom</b> (löst sicher aus) und maximale Spannung.</p>`,
      funktion: `
        <p>Unterhalb der Sprungtemperatur ist der PTC niederohmig und stört kaum. Fließt zu viel Strom, erwärmt er sich selbst (P = I²·R). Erreicht er die Sprungtemperatur, steigt sein Widerstand steil an, der Strom bricht ein – und genau dieser Reststrom hält ihn warm. Der PTC bleibt im hochohmigen Zustand („verriegelt“), bis die Spannung abgeschaltet wird.</p>
        <p class="merke">Ein PTC schaltet nicht so schnell ab wie eine Schmelzsicherung (typisch Sekundenbruchteile bis Sekunden) und wird im ausgelösten Zustand heiß. Dafür muss man ihn nie wechseln.</p>
        <p>Keramik-PTCs werden außerdem als <b>selbstregelnde Heizung</b> benutzt: Sie heizen bis zur Sprungtemperatur und regeln sich dann selbst herunter – überhitzen ist kaum möglich.</p>`,
      formeln: `
        <span class="formel">P = I² · R &nbsp;&nbsp; (Eigenerwärmung, löst das Auslösen aus)</span>
        <span class="formel">I<sub>Halte</sub> &lt; I &lt; I<sub>Auslöse</sub> &nbsp;&nbsp; (Graubereich: Auslösen möglich, aber nicht garantiert)</span>
        <span class="formel">R(T) steigt oberhalb T<sub>C</sub> näherungsweise exponentiell</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch (PPTC)</th></tr>
          <tr><td>I<sub>H</sub> (hold)</td><td>Strom, bei dem er sicher nicht auslöst</td><td>50 mA … 3 A</td></tr>
          <tr><td>I<sub>T</sub> (trip)</td><td>Strom, bei dem er sicher auslöst</td><td>etwa 2 × I<sub>H</sub></td></tr>
          <tr><td>U<sub>max</sub></td><td>maximale Betriebsspannung</td><td>6 … 60 V</td></tr>
          <tr><td>R<sub>min</sub></td><td>Widerstand im kalten Zustand</td><td>0,02 … 7,3 Ω</td></tr>
          <tr><td>Auslösezeit</td><td>bei 5 × I<sub>H</sub> (Höchstwert)</td><td>2 … 20 s</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Rückstellende Sicherung</b> an USB-Anschlüssen, Modellbahnen, Akkupacks, Lautsprechern</li>
          <li><b>Motorschutz</b>: in die Wicklung eingebaut, meldet er Übertemperatur</li>
          <li><b>Selbstregelnde Heizungen</b>: Spiegelheizung, Standheizung, Lötkolben</li>
          <li><b>Einschaltstrombegrenzung</b> bei Entmagnetisierungsspulen alter Fernseher</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit NTC:</b> genau entgegengesetztes Verhalten. NTC misst Temperatur, PTC schützt vor Strom.</li>
          <li><b>Mit Schmelzsicherung:</b> Der PTC ist rückstellend, die Schmelzsicherung löst schneller und sicherer aus. In empfindlichen Geräten kombiniert man beide.</li>
          <li><b>Mit Varistor:</b> PTC gegen Überstrom, Varistor gegen Überspannung – oft gemeinsam am Netzeingang.</li>
          <li><b>Mit Transistor/MOSFET:</b> Eine elektronische Strombegrenzung ist schneller und einstellbar, braucht aber eine Versorgung und mehr Bauteile.</li>
        </ul>`,
    },
    sims: [BT.simWiderstand({
      titel: 'Rückstellende Sicherung: ab der Sprungtemperatur sperrt sie',
      beschreibung: 'Erhöhe die Temperatur. Bis zur Sprungtemperatur bleibt der PTC niederohmig, danach steigt sein Widerstand um Zehnerpotenzen und der Strom bricht ein.',
      name: 'PTC', typ: 'R', U: 12, Rv: 10,
      regler: [{ id: 'T', label: 'Temperatur des PTC', min: 0, max: 180, schritt: 1, wert: 25, format: v => v + ' °C' }],
      rFn: (c) => rPtc(c.p.T),
      hilfeBauteil: (c) => BT.T(`Polymer- oder Keramik-PTC. Bei ${c.p.T} °C sind es ${BT.fmt(c.R, 'Ω')}. Oberhalb der Sprungtemperatur von ${TS} °C reißen die leitenden Pfade auf – der Widerstand springt hoch.`,
        `Polymer or ceramic PTC. At ${c.p.T} °C it is ${BT.fmt(c.R, 'Ω')}. Above the switching temperature of ${TS} °C the conducting paths break up – the resistance jumps up.`),
      zeichne(c, g) {
        // Schaltzeichen vervollständigen (DIN EN 60617): abgewinkelter Strich durch das Rechteck und „+t°“
        BT.el(g, 'line', { x1: 393, y1: 164, x2: 393, y2: 190, class: 'draht' });
        BT.el(g, 'line', { x1: 393, y1: 190, x2: 447, y2: 236, class: 'draht' });
        BT.text(g, 385, 238, '+t°', 'klein-beschr', 'end');
        c.therm = BT.thermometer(g, 545, 120, 150);
        BT.hilfe(c.therm.g, BT.T('Temperatur des PTC', 'Temperature of the PTC'),
          () => BT.T(`Gerade ${c.p.T} °C. Im Betrieb heizt der eigene Strom das Bauteil auf – deshalb löst es bei Überstrom selbst aus.`,
            `Currently ${c.p.T} °C. In operation the component is heated by its own current – that is why it trips by itself on overcurrent.`));
        c.tText = BT.text(g, 545, 310, '', 'beschr');
        c.zustand = BT.text(g, 300, 370, '', 'beschr');
      },
      kennlinie: { xmin: 0, xmax: 180, ymin: 0, ymax: 3000, xname: 'T in °C', yname: 'R', titel: 'R(T)',
        fn: (c, T) => rPtc(T), xWert: (c) => c.p.T, yWert: (c, R) => R },
      aktualisiere(c) {
        c.therm.setz(c.p.T / 180); BT.setText(c.tText, c.p.T + ' °C');
        const aus = c.R > 200;
        BT.setText(c.zustand, aus ? BT.T('ausgelöst – Strom fast null', 'tripped – current almost zero') : BT.T('leitet normal', 'conducting normally'));
      },
      anzeigen(c) {
        c.anzeige(BT.T('Zustand', 'State'), c.R > 200 ? BT.T('ausgelöst', 'tripped') : BT.T('leitet', 'conducting'), c.R > 200);
        c.anzeige(BT.T('Verlustleistung im PTC', 'Power in the PTC'), BT.fmt(c.I * c.I * c.R, 'W'));
      },
      sim: { viewBox: '0 0 800 400' },
    })],
  });
})();
