/* Bauteil: Feuchtesensor (kapazitiv) */
(() => {
  // Kennlinie des HS1101LF (TE, Datenblatt HPC052): 180 pF bei 55 % r. F. und 25 °C, im Mittel 0,31 pF je Prozent (33 … 75 % rF)
  const C55 = 180e-12, TK = -0.01e-12;                      // Temperaturkoeffizient −0,01 pF/K (Datenblatt)
  const R4 = 49.9e3, R2 = 576e3, LN2 = Math.log(2);         // Oszillator mit TLC555 (Datenblattschaltung)
  const kapazitaet = (rh, T) => C55 * (3.903e-8 * rh ** 3 - 8.294e-6 * rh ** 2 + 2.188e-3 * rh + 0.898) + TK * (T - 25);
  const frequenz = (C) => 1 / (LN2 * C * (R4 + 2 * R2));
  // Magnus-Formel (über Wasser): Sättigungsdampfdruck in hPa, absolute Feuchte in g/m³, Taupunkt in °C
  const B = 17.62, CC = 243.12;
  const esat = (T) => 6.112 * Math.exp(B * T / (CC + T));
  const absolut = (T, rh) => 216.7 * esat(T) * rh / 100 / (273.15 + T);
  const taupunkt = (T, rh) => { const g = Math.log(Math.max(rh, 0.1) / 100) + B * T / (CC + T); return CC * g / (B - g); };
  const komma = (v, d = 1) => BT.T(v.toFixed(d).replace('.', ','), v.toFixed(d));

  BT.register({
    id: 'feuchte', name: 'Feuchtesensor',
    kurz: 'Ein Kondensator, dessen Dielektrikum Wasser aus der Luft aufnimmt – so misst er die relative Luftfeuchte.',
    suchwoerter: ['feuchte', 'luftfeuchte', 'hygrometer', 'humidity', 'hs1101', 'dht22', 'dht11', 'sht31', 'bme280', 'taupunkt', 'kapazitiv'],
    symbol(svg) {
      // Kondensator mit Schrägstrich für die Abhängigkeit von einer physikalischen Größe (hier: Feuchte)
      const x1 = 15, x2 = 145, y = 52, m = (x1 + x2) / 2;
      BT.zweipol(svg, 'C', x1, y, x2, y, { halb: 26 });
      BT.draht(svg, [[m - 30, y + 30], [m + 26, y - 26], [m + 40, y - 26]], 'draht duenn');
      BT.text(svg, m + 34, y + 36, BT.T('% rF', '% RH'), 'klein-beschr', 'start');
    },
    abschnitte: {
      aufbau: `
        <p>Der verbreitetste Feuchtesensor ist ein kleiner <b>Kondensator</b> auf einem Träger aus Glas, Keramik oder Silizium. Auf der <b>Grundelektrode</b> liegt eine wenige Mikrometer dicke Schicht aus einem <b>Polymer</b> (etwa Polyimid oder Celluloseacetat). Sie ist das Dielektrikum. Darüber sitzt eine <b>Deckelektrode</b>, die so dünn oder so fein strukturiert ist, dass Wasserdampf durch sie hindurch ins Polymer gelangt.</p>
        <p>Es gibt den Sensor als <b>einzelnes Bauteil</b> (etwa den HS1101LF mit 180 pF, Nachfolger des HS1101), das man selbst auswerten muss, und – heute viel häufiger – als <b>fertigen digitalen Sensor</b>. Bei ihm sitzen Feuchteelement, Temperatursensor, Messverstärker, A/D-Wandler und ein Speicher mit den Abgleichwerten zusammen in einem Gehäuse von wenigen Millimetern:</p>
        <table>
          <tr><th>Typ</th><th>Schnittstelle</th><th>Genauigkeit Feuchte</th><th>Besonderheit</th></tr>
          <tr><td>DHT11</td><td>eigenes 1-Draht-Protokoll</td><td>±5 % rF</td><td>billig, nur 20 … 80 % rF, ganze Prozent</td></tr>
          <tr><td>DHT22 (AM2302)</td><td>eigenes 1-Draht-Protokoll</td><td>±2 … 5 % rF</td><td>0 … 100 % rF, höchstens alle 2 s eine Messung</td></tr>
          <tr><td>SHT31</td><td>I²C</td><td>±2 % rF</td><td>schnell, mit Heizelement gegen Betauung</td></tr>
          <tr><td>BME280</td><td>I²C oder SPI</td><td>±3 % rF</td><td>misst zusätzlich Temperatur und Luftdruck</td></tr>
          <tr><td>HS1101LF</td><td>analog (Kapazität)</td><td>±2 % rF Abweichung von der Kennlinie (10 … 90 % rF)</td><td>nackter Kondensator, Auswertung selbst bauen</td></tr>
        </table>
        <p>Das Gehäuse hat eine Öffnung, oft mit einer wasserabweisenden Membran (PTFE) davor: Wasserdampf soll hinein, Staub und Spritzwasser nicht.</p>`,
      funktion: `
        <p>Wasser hat eine sehr hohe <b>Permittivität</b> (ε<sub>r</sub> ≈ 80), das trockene Polymer nur etwa 3 bis 4. Das Polymer nimmt Wassermoleküle aus der Luft auf, bis es mit ihr im Gleichgewicht ist. Wie viel es aufnimmt, hängt von der <b>relativen Luftfeuchte</b> ab: Je feuchter die Luft, desto mehr Wasser steckt im Dielektrikum, desto größer wird ε<sub>r</sub> und damit die Kapazität – beim HS1101LF um im Mittel 0,31 pF je Prozent.</p>
        <p>Die <b>relative Feuchte</b> (in % rF) gibt an, wie viel Wasserdampf die Luft enthält, verglichen mit dem Höchstwert, den sie bei dieser Temperatur aufnehmen kann. Warme Luft kann viel mehr Wasser tragen als kalte: Bei 30 °C sind es rund 30 g/m³, bei 0 °C nur knapp 5 g/m³. Deshalb sinkt die relative Feuchte, wenn man Luft erwärmt, obwohl kein Wasser verschwindet.</p>
        <p>Kühlt man Luft ab, steigt ihre relative Feuchte, bis sie 100 % erreicht. Diese Temperatur heißt <b>Taupunkt</b>. Wird es noch kälter, kondensiert Wasser als Tau oder Beschlag – an der kalten Fensterscheibe, an der Bierflasche aus dem Kühlschrank oder in einer schlecht gedämmten Ecke, wo dann Schimmel wächst. Der Taupunkt hängt nur von der tatsächlichen Wassermenge ab und lässt sich aus Temperatur und relativer Feuchte berechnen.</p>
        <p><b>Auswertung:</b> Eine Kapazität von 160 bis 195 pF kann ein Mikrocontroller nicht direkt messen. Die klassische Lösung ist ein <b>Oszillator</b>: Der Sensor bestimmt als Zeitkondensator die Frequenz eines <a href="#ne555">NE555</a>. Steigt die Feuchte, wächst C und die <b>Frequenz sinkt</b>; der <a href="#mikrocontroller">Mikrocontroller</a> zählt die Impulse. Digitale Sensoren erledigen das intern und liefern gleich die fertige Zahl samt Temperatur.</p>
        <p class="merke">Ein kapazitiver Feuchtesensor misst die <b>relative</b> Feuchte – und die hängt stark von der Temperatur ab. Er muss deshalb dieselbe Temperatur haben wie die Luft, die er messen soll: Ein Sensor direkt neben einem warmen Spannungsregler zeigt zu trockene Luft an.</p>
        <p>Weitere Bauformen: <b>resistive</b> Sensoren (der Widerstand einer Salz- oder Polymerschicht sinkt mit der Feuchte; billig, aber ungenauer) und <b>Taupunktspiegel</b>, die einen Spiegel kühlen, bis er beschlägt – sehr genau, aber groß und teuer.</p>`,
      formeln: `
        <span class="formel">C = ε₀ · ε<sub>r</sub>(φ) · A / d &nbsp;&nbsp; (Plattenkondensator; ε<sub>r</sub> wächst mit der Feuchte φ)</span>
        <span class="formel">HS1101LF: C(φ) ≈ 180 pF · (3,903·10⁻⁸·φ³ − 8,294·10⁻⁶·φ² + 2,188·10⁻³·φ + 0,898) &nbsp;&nbsp; (φ in % rF, 25 °C)</span>
        <span class="formel">relative Feuchte: φ = e / e<sub>s</sub>(T) · 100 % &nbsp;&nbsp; (e: Dampfdruck, e<sub>s</sub>: Sättigungsdampfdruck)</span>
        <span class="formel">Magnus-Formel: e<sub>s</sub>(T) = 6,112 hPa · e<sup>17,62·T / (243,12 °C + T)</sup></span>
        <span class="formel">Taupunkt: γ = ln(φ/100 %) + 17,62·T / (243,12 °C + T) &nbsp;→&nbsp; T<sub>d</sub> = 243,12 °C · γ / (17,62 − γ)</span>
        <span class="formel">absolute Feuchte: ρ<sub>w</sub> = 216,7 g·K/(m³·hPa) · e / (273,15 °C + T)</span>
        <span class="formel">Oszillator (NE555, astabil): f = 1 / (ln 2 · C · (R<sub>1</sub> + 2·R<sub>2</sub>))</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>Messbereich</td><td>relative Feuchte</td><td>0 … 100 % rF (nicht betauend)</td></tr>
          <tr><td>Genauigkeit</td><td>Abweichung nach Abgleich</td><td>±1,5 … 5 % rF</td></tr>
          <tr><td>Empfindlichkeit</td><td>Kapazitätsänderung im Mittel, 33 … 75 % rF (HS1101LF)</td><td>0,31 pF je % rF (beim Vorgänger HS1101 ≈ 0,34)</td></tr>
          <tr><td>Temperaturkoeffizient</td><td>Kapazitätsänderung je Kelvin (HS1101LF)</td><td>−0,01 pF/K</td></tr>
          <tr><td>Grundkapazität</td><td>bei 55 % rF (HS1101LF)</td><td>180 pF (177 … 183 pF)</td></tr>
          <tr><td>Ansprechzeit τ<sub>63</sub></td><td>bis 63 % eines Sprungs erreicht sind</td><td>5 … 10 s (bewegte Luft)</td></tr>
          <tr><td>Hysterese</td><td>Unterschied steigend/fallend</td><td>±1 % rF</td></tr>
          <tr><td>Langzeitdrift</td><td>Alterung des Polymers</td><td>&lt; 0,5 % rF pro Jahr</td></tr>
        </table>
        <p class="klein">In der Animation: Kennlinie des HS1101LF, TLC555-Oszillator nach der Datenblattschaltung mit R<sub>1</sub> = 49,9 kΩ und R<sub>2</sub> = 576 kΩ (499 kΩ plus Abgleich-Poti; ≈ 6,7 kHz bei 55 % rF, die Datenblatt-Tabelle nennt 6,6 kHz). Die Ansprechzeit ist verkürzt dargestellt.</p>`,
      anwendungen: `
        <ul>
          <li><b>Raumklima und Lüftung:</b> Wetterstation, Hygrometer, Lüftungsanlage und Badlüfter, der bei Dampf von selbst anläuft</li>
          <li><b>Schimmelschutz:</b> Warnung, wenn eine Wandtemperatur unter den Taupunkt fällt</li>
          <li><b>Auto:</b> Sensor an der Frontscheibe erkennt drohenden Beschlag und schaltet rechtzeitig die Klimaanlage zu</li>
          <li><b>Haushaltsgeräte:</b> Wäschetrockner (Restfeuchte), Luftentfeuchter, Backofen mit Dampfgaren</li>
          <li><b>Landwirtschaft und Lager:</b> Gewächshaus, Getreidelager, Museum und Archiv</li>
          <li><b>Elektronik selbst:</b> Bastelprojekte mit DHT22 oder BME280 am Mikrocontroller, Überwachung von Schaltschränken</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#ne555">NE555</a>:</b> Der Sensor ist der Zeitkondensator; mehr Feuchte → größere Kapazität → niedrigere Frequenz (siehe Animation).</li>
          <li><b>Mit <a href="#mikrocontroller">Mikrocontroller</a>:</b> zählt die Oszillatorimpulse oder liest einen digitalen Sensor über I²C oder 1-Draht aus und rechnet den Taupunkt aus.</li>
          <li><b>Mit <a href="#ntc">NTC</a> oder Temperatursensor:</b> Ohne Temperatur ist die relative Feuchte nur die halbe Information – für Taupunkt und absolute Feuchte braucht man beide Werte. Digitale Sensoren haben ihn deshalb gleich eingebaut.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a>:</b> Physikalisch ist der Sensor genau das – ein Plattenkondensator, dessen Dielektrikum sich ändert. Leitungs- und Streukapazitäten von einigen pF verfälschen deshalb die Messung; der Oszillator gehört direkt neben den Sensor.</li>
          <li><b>Mit <a href="#kapazitaetsdiode">Kapazitätsdiode</a>:</b> ebenfalls ein veränderlicher Kondensator, nur wird dort die Kapazität elektrisch statt durch Wasser verstellt.</li>
          <li><b>Mit Heizwiderstand:</b> Manche Sensoren (SHT31) heizen sich kurz auf, um Kondenswasser zu vertreiben – danach misst man wieder bei Raumtemperatur.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Wasser im Dielektrikum: Feuchte, Kapazität und Taupunkt',
      beschreibung: 'Stelle relative Feuchte und Temperatur ein. Wassermoleküle aus der Luft wandern durch die poröse Deckelektrode ins Polymer, die Kapazität steigt und die Frequenz des Oszillators sinkt. Unten links siehst du, wie viel Wasser die Luft enthält und bei welcher Temperatur sie zu tauen beginnt.',
      viewBox: '0 0 800 480',
      regler: [
        { id: 'rh', label: 'Relative Luftfeuchte φ', min: 5, max: 100, schritt: 1, wert: 55, einheit: '%' },
        { id: 'T', label: 'Lufttemperatur T', min: -10, max: 50, schritt: 1, wert: 20, einheit: '°C' },
      ],
      setup(c) {
        const s = c.svg;
        c.w = c.p.rh / 100;                                   // Wassergehalt des Polymers (folgt der Feuchte verzögert)
        // ---- Querschnitt durch den Sensor ----
        const xl = 160, xr = 420, yE = 166, yP = 174, yG = 246, yT = 256;
        c.box = { xl, xr, yo: 52, yu: yE - 6, yP, yG };
        BT.text(s, 290, 36, BT.T('Luft mit Wasserdampf', 'Air with water vapour'), 'beschr');
        const luft = BT.el(s, 'rect', { x: xl, y: 46, width: xr - xl, height: yE - 46, rx: 6, class: 'graph-flaeche' });
        BT.hilfe(BT.treffer(s, xl, 46, xr - xl, yE - 46), BT.T('Umgebungsluft', 'Ambient air'),
          () => BT.T(`Bei ${BT.fmt(c.p.T, '°C')} und ${BT.fmt(c.p.rh, '%')} relativer Feuchte enthält jeder Kubikmeter ${komma(absolut(c.p.T, c.p.rh))} g Wasserdampf. Mehr als ${komma(absolut(c.p.T, 100))} g/m³ kann die Luft bei dieser Temperatur nicht tragen.`,
            `At ${BT.fmt(c.p.T, '°C')} and ${BT.fmt(c.p.rh, '%')} relative humidity, every cubic metre holds ${komma(absolut(c.p.T, c.p.rh))} g of water vapour. At this temperature the air cannot carry more than ${komma(absolut(c.p.T, 100))} g/m³.`));
        luft.style.opacity = 0.9;
        c.polymer = BT.el(s, 'rect', { x: xl, y: yP, width: xr - xl, height: yG - yP, class: 'oxid' });
        BT.hilfe(BT.treffer(s, xl, yP, xr - xl, yG - yP), BT.T('Polymerschicht (Dielektrikum)', 'Polymer layer (dielectric)'),
          () => BT.T(`Nimmt Wasser aus der Luft auf, bis sie mit ihr im Gleichgewicht ist – gerade so viel wie bei ${Math.round(c.w * 100)} % rF. Wasser hat ε_r ≈ 80, das Polymer nur ≈ 3,5: Mehr Wasser bedeutet mehr Kapazität.`,
            `Takes up water from the air until it is in balance with it – right now as much as at ${Math.round(c.w * 100)} % RH. Water has ε_r ≈ 80, the polymer only ≈ 3.5: more water means more capacitance.`));
        // poröse Deckelektrode: Stege mit Lücken
        for (let x = xl; x < xr; x += 40) BT.el(s, 'rect', { x, y: yE, width: Math.min(30, xr - x), height: yP - yE, class: 'metall' });
        BT.hilfe(BT.treffer(s, xl, yE - 4, xr - xl, yP - yE + 6), BT.T('Deckelektrode (porös)', 'Top electrode (porous)'),
          BT.T('Eine Platte des Kondensators. Sie ist so fein durchbrochen, dass Wasserdampf durch die Lücken ins Polymer gelangt – und genauso schnell wieder heraus.',
            'One plate of the capacitor. It has such fine openings that water vapour passes through the gaps into the polymer – and out again just as quickly.'));
        BT.el(s, 'rect', { x: xl, y: yG, width: xr - xl, height: yT - yG, class: 'metall' });
        BT.hilfe(BT.treffer(s, xl, yG, xr - xl, yT - yG + 2), BT.T('Grundelektrode', 'Bottom electrode'),
          BT.T('Die zweite Platte des Kondensators, direkt auf dem Träger. Zwischen beiden Elektroden liegt das feuchteempfindliche Polymer.',
            'The second plate of the capacitor, directly on the substrate. The humidity-sensitive polymer lies between the two electrodes.'));
        BT.el(s, 'rect', { x: xl, y: yT, width: xr - xl, height: 24, class: 'flaeche' });
        BT.hilfe(BT.treffer(s, xl, yT + 2, xr - xl, 22), BT.T('Träger', 'Substrate'),
          BT.T('Glas, Keramik oder Silizium. Er trägt die Schichten und nimmt selbst kein Wasser auf.', 'Glass, ceramic or silicon. It carries the layers and absorbs no water itself.'));
        BT.text(s, xl - 10, yE + 7, BT.T('Deckelektrode', 'Top electrode'), 'klein-beschr', 'end');
        BT.text(s, xl - 10, (yP + yG) / 2 - 2, BT.T('Polymer', 'Polymer'), 'klein-beschr', 'end');
        BT.text(s, xl - 10, (yP + yG) / 2 + 13, BT.T('(Dielektrikum)', '(dielectric)'), 'klein-beschr', 'end');
        BT.text(s, xl - 10, yG + 9, BT.T('Grundelektrode', 'Bottom electrode'), 'klein-beschr', 'end');
        BT.text(s, xl - 10, yT + 17, BT.T('Träger', 'Substrate'), 'klein-beschr', 'end');
        // Wassermoleküle: O mit zwei H
        const molekuel = () => {
          const g = BT.el(s, 'g', { opacity: 0 });
          BT.el(g, 'circle', { cx: 0, cy: 0, r: 4.5, style: 'fill:var(--loch)' });
          BT.el(g, 'circle', { cx: -4.5, cy: 3.5, r: 2.4, style: 'fill:var(--elektron)' });
          BT.el(g, 'circle', { cx: 4.5, cy: 3.5, r: 2.4, style: 'fill:var(--elektron)' });
          return g;
        };
        c.luftM = []; c.innenM = [];
        for (let i = 0; i < 70; i++) c.luftM.push({ g: molekuel(), x: xl + 10 + Math.random() * (xr - xl - 20), y: 60 + Math.random() * 90, vx: 0, vy: 0, w: Math.random() * 6 });
        for (let i = 0; i < 30; i++) {
          const x = xl + 12 + ((i * 37) % 236) + (i % 3) * 3, y = yP + 12 + ((i * 23) % 50);
          c.innenM.push({ g: molekuel(), x0: x, y0: y, w: Math.random() * 6 });
        }
        // ---- Kennlinie C(φ) ----
        c.klC = new BT.Kennlinie(s, { x: 480, y: 60, b: 290, h: 120, xmin: 0, xmax: 100, ymin: 155, ymax: 205,
          xname: 'φ in %', yname: 'C in pF', fn: (rh) => kapazitaet(rh, c.p.T) * 1e12,
          hilfeTitel: BT.T('Kennlinie C(φ)', 'Characteristic C(φ)'),
          hilfe: BT.T('Kapazität des Sensors über der relativen Feuchte (HS1101LF). Sie steigt fast gerade um im Mittel 0,31 pF je Prozent. Der Punkt zeigt den aktuellen Wert.',
            'Sensor capacitance versus relative humidity (HS1101LF). It rises almost linearly by 0.31 pF per per cent on average. The dot shows the current value.') });
        // ---- Auswertung: Sensor → Oszillator → Mikrocontroller ----
        BT.zweipol(s, 'C', 510, 262, 510, 338, { halb: 22, hilfe: [BT.T('Feuchtesensor C_H', 'Humidity sensor C_H'), ''],
          hilfeText: () => BT.T(`Der Sensor als Zeitkondensator des Oszillators: gerade ${BT.fmt(c.C, 'F')}.`, `The sensor as the oscillator’s timing capacitor: currently ${BT.fmt(c.C, 'F')}.`) });
        BT.text(s, 486, 304, 'C_H', 'beschr', 'end');
        const osz = BT.block(s, 570, 240, 110, 120, '555', { c: ['links', 22 / 120], gnd: ['links', 98 / 120], f: ['rechts', 0.5] },
          { titel: BT.T('Oszillator (TLC555)', 'Oscillator (TLC555)'),
            hilfeText: () => BT.T(`Astabile Kippstufe mit R_1 = 49,9 kΩ und R_2 = 576 kΩ. Der Sensor lädt und entlädt sich ständig; die Frequenz f = 1/(ln 2 · C · (R_1 + 2·R_2)) beträgt gerade ${BT.fmt(c.f, 'Hz')}.`,
              `Astable multivibrator with R_1 = 49.9 kΩ and R_2 = 576 kΩ. The sensor is constantly charged and discharged; the frequency f = 1/(ln 2 · C · (R_1 + 2·R_2)) is currently ${BT.fmt(c.f, 'Hz')}.`) });
        BT.text(s, 625, 290, BT.T('Oszillator', 'Oscillator'), 'klein-beschr');
        BT.text(s, 578, 266, 'C', 'klein-beschr', 'start');
        BT.text(s, 578, 342, 'GND', 'klein-beschr', 'start');
        BT.draht(s, [[510, 262], osz.c]);
        BT.draht(s, [[510, 338], osz.gnd]);
        const mc = BT.block(s, 716, 270, 60, 60, '', { ein: ['links', 0.5] },
          { titel: BT.T('Mikrocontroller', 'Microcontroller'),
            hilfeText: () => BT.T(`Zählt die Impulse eine Zeit lang und rechnet aus der Frequenz (${BT.fmt(c.f, 'Hz')}) die Feuchte zurück. Mit der Temperatur berechnet er auch den Taupunkt.`,
              `Counts the pulses for a while and works the humidity back out of the frequency (${BT.fmt(c.f, 'Hz')}). Together with the temperature it also calculates the dew point.`) });
        BT.text(s, 746, 306, 'µC', 'beschr');
        BT.draht(s, [osz.f, mc.ein]);
        BT.text(s, 698, 292, 'f', 'beschr');
        // ---- Ausgangssignal des Oszillators ----
        c.klF = new BT.Kennlinie(s, { x: 480, y: 392, b: 290, h: 52, xmin: 0, xmax: 1000, ymin: -0.6, ymax: 6, n: 1400,
          xname: 't in µs', yname: BT.T('Ausgang des Oszillators: U in V', 'Oscillator output: U in V'), fn: () => 0,
          hilfeTitel: BT.T('Ausgangssignal des Oszillators', 'Oscillator output signal'),
          hilfe: () => BT.T(`Rechtecksignal mit ${BT.fmt(c.f, 'Hz')} – hier ein Ausschnitt von 1 ms mit ${komma(c.f / 1000, 2)} Perioden. Mehr Feuchte → größere Kapazität → längere Perioden.`,
            `Square wave at ${BT.fmt(c.f, 'Hz')} – here a 1 ms window with ${komma(c.f / 1000, 2)} periods. More humidity → larger capacitance → longer periods.`) });
        c.klF.punkt.style.display = 'none';
        // ---- Wassergehalt der Luft und Taupunkt ----
        c.klT = new BT.Kennlinie(s, { x: 60, y: 334, b: 360, h: 106, xmin: -10, xmax: 50, ymin: 0, ymax: 90,
          xname: 'T in °C', yname: BT.T('Wasserdampf ρ_w in g/m³', 'Water vapour ρ_w in g/m³'), fn: (T) => absolut(T, 100),
          hilfeTitel: BT.T('Sättigungskurve und Taupunkt', 'Saturation curve and dew point'),
          hilfe: () => BT.T(`Die Kurve zeigt, wie viel Wasserdampf die Luft höchstens tragen kann (100 % rF). Der orange Punkt ist die Luft jetzt: ${komma(absolut(c.p.T, c.p.rh))} g/m³ bei ${BT.fmt(c.p.T, '°C')}. Kühlt sie ab, wandert sie waagerecht nach links, bis sie bei ${BT.fmt(c.td, '°C')} die Kurve trifft – den Taupunkt.`,
            `The curve shows the most water vapour the air can carry (100 % RH). The orange dot is the air now: ${komma(absolut(c.p.T, c.p.rh))} g/m³ at ${BT.fmt(c.p.T, '°C')}. If it cools down, it moves horizontally to the left until it meets the curve at ${BT.fmt(c.td, '°C')} – the dew point.`) });
        c.tauLinie = BT.el(c.klT.g, 'line', { class: 'nulllinie', style: 'stroke-width:1.6' });
        c.tauPunkt = BT.el(c.klT.g, 'circle', { r: 5, style: 'fill:var(--elektron)' });
        c.tauText = BT.text(c.klT.g, 0, 0, '', 'achse', 'middle');
      },
      aenderung(c) {
        const { rh, T } = c.p;
        c.td = taupunkt(T, rh);
        c.C = kapazitaet(c.w * 100, T); c.f = frequenz(c.C);
        c.klC.setFn((x) => kapazitaet(x, T) * 1e12);
        const k = c.klT, rho = absolut(T, rh);
        k.setPunkt(T, rho);
        const xd = k.xp(BT.clamp(c.td, k.xmin, k.xmax)), y = k.yp(rho);
        c.tauLinie.setAttribute('x1', xd.toFixed(1)); c.tauLinie.setAttribute('x2', k.xp(T).toFixed(1));
        c.tauLinie.setAttribute('y1', y.toFixed(1)); c.tauLinie.setAttribute('y2', y.toFixed(1));
        c.tauPunkt.setAttribute('cx', BT.clamp(xd, k.x + 5, k.x + k.b - 5).toFixed(1));
        c.tauPunkt.setAttribute('cy', BT.clamp(y, k.y + 5, k.y + k.h - 5).toFixed(1));
        c.tauPunkt.style.opacity = c.td >= k.xmin ? 1 : 0;
        // Feste Stelle oben im Diagramm, rechts neben der 0-°C-Linie: Die Kurve steigt erst ganz rechts
        // bis nach oben – dort kreuzt sie den Text bei keiner Reglerstellung.
        c.tauText.setAttribute('text-anchor', 'start');
        c.tauText.setAttribute('x', (k.xp(0) + 12).toFixed(1));
        c.tauText.setAttribute('y', (k.y + 16).toFixed(1));
        BT.setText(c.tauText, c.td >= k.xmin ? BT.T('Taupunkt ' + BT.fmt(c.td, '°C'), 'dew point ' + BT.fmt(c.td, '°C'))
          : BT.T('← Taupunkt ' + BT.fmt(c.td, '°C'), '← dew point ' + BT.fmt(c.td, '°C')));
      },
      update(c, dt) {
        const { rh, T } = c.p, B0 = c.box;
        c.w += (rh / 100 - c.w) * Math.min(1, dt / 1.2);        // Ansprechzeit (verkürzt)
        const rhEff = c.w * 100;
        c.C = kapazitaet(rhEff, T); c.f = frequenz(c.C);
        // Moleküle in der Luft: Anzahl proportional zur absoluten Feuchte; Wärme = schnellere Bewegung
        const nLuft = Math.round(BT.clamp(absolut(T, rh) / 83, 0, 1) * c.luftM.length);
        const v = 30 + 1.2 * (T + 10);
        c.luftM.forEach((m, i) => {
          m.vx += (Math.random() - 0.5) * v * 6 * dt; m.vy += (Math.random() - 0.5) * v * 6 * dt;
          const sp = Math.hypot(m.vx, m.vy); if (sp > v) { m.vx *= v / sp; m.vy *= v / sp; }
          m.x += m.vx * dt; m.y += m.vy * dt;
          if (m.x < B0.xl + 8 || m.x > B0.xr - 8) { m.vx = -m.vx; m.x = BT.clamp(m.x, B0.xl + 8, B0.xr - 8); }
          if (m.y < B0.yo + 6 || m.y > B0.yu) { m.vy = -m.vy; m.y = BT.clamp(m.y, B0.yo + 6, B0.yu); }
          m.w += dt * 2;
          m.g.setAttribute('transform', `translate(${m.x.toFixed(1)},${m.y.toFixed(1)}) rotate(${(m.w * 40 % 360).toFixed(0)})`);
          m.g.setAttribute('opacity', i < nLuft ? 1 : 0);
        });
        // eingelagerte Moleküle: Anzahl folgt dem Wassergehalt des Polymers (also der relativen Feuchte)
        const nInnen = Math.round(c.w * c.innenM.length);
        c.innenM.forEach((m, i) => {
          m.w += dt * 3;
          const x = m.x0 + 2 * Math.sin(m.w * 1.7), y = m.y0 + 2 * Math.cos(m.w * 1.3);
          m.g.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`);
          m.g.setAttribute('opacity', i < nInnen ? 0.95 : 0);
        });
        c.polymer.style.opacity = (0.35 + 0.5 * c.w).toFixed(2);
        c.klC.setPunkt(rhEff, c.C * 1e12);
        // Rechtecksignal: High beim Laden über R1+R2, Low beim Entladen über R2
        const tH = LN2 * (R4 + R2) * c.C * 1e6, tL = LN2 * R2 * c.C * 1e6, Tp = tH + tL;
        if (Math.abs((c._Tp || 0) - Tp) > 0.05) { c._Tp = Tp; c.klF.setFn((t) => ((t % Tp) < tH ? 5 : 0)); }
        const ad = absolut(T, rh);
        c.anzeige(BT.T('Relative Feuchte φ', 'Relative humidity φ'), BT.fmt(rh, '%') + BT.T(' rF', ' RH'));
        c.anzeige(BT.T('Kapazität C_H', 'Capacitance C_H'), BT.fmt(c.C, 'F', 4));
        c.anzeige(BT.T('Oszillatorfrequenz', 'Oscillator frequency'), BT.fmt(c.f, 'Hz', 4));
        c.anzeige(BT.T('Absolute Feuchte', 'Absolute humidity'), komma(ad) + ' g/m³');
        c.anzeige(BT.T('Taupunkt', 'Dew point'), BT.fmt(c.td, '°C'));
        c.anzeige(BT.T('Abstand zum Taupunkt', 'Margin to dew point'), BT.fmt(T - c.td, 'K'), T - c.td < 3);
        c.anzeige(BT.T('Sensor gerade', 'Sensor right now'), Math.abs(rhEff - rh) > 1
          ? (rhEff < rh ? BT.T('nimmt Wasser auf …', 'absorbing water …') : BT.T('gibt Wasser ab …', 'releasing water …'))
          : (rh >= 98 ? BT.T('Betauung droht!', 'condensation imminent!') : BT.T('im Gleichgewicht', 'in equilibrium')), rh >= 98);
      },
    }],
  });
})();
