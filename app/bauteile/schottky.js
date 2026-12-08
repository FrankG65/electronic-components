/* Bauteil: Schottky-Diode */
(() => {
  const VT = 0.02585;
  const iSchottky = (U) => 1e-5 * (Math.exp(Math.min(U, 1.2) / (1.05 * VT)) - 1);
  const iSilizium = (U) => 1e-9 * (Math.exp(Math.min(U, 2) / (2 * VT)) - 1);

  /** Arbeitspunkt einer Diode an Quelle Uq über R_V = 10 Ω: (Uq − U) / R_V = I(U), per Bisektion. */
  const arbeitspunkt = (iFn, Uq, Rv = 10) => {
    let lo = 0, hi = Math.max(0, Uq);
    for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if ((Uq - m) / Rv > iFn(m)) lo = m; else hi = m; }
    return (lo + hi) / 2;
  };

  BT.register({
    id: 'schottky', name: 'Schottky-Diode',
    kurz: 'Eine Diode mit halber Durchlassspannung und sehr kurzer Schaltzeit.',
    suchwoerter: ['schottky', 'metall-halbleiter', 'schnell', '1n5819', 'freilauf'],
    symbol(svg) {
      BT.zweipol(svg, 'D', 15, 50, 145, 50, { halb: 28 });
      // S-Haken an den Enden des Kathodenbalkens (Balken liegt bei x = 89, y = 39…61)
      BT.el(svg, 'path', { d: 'M 89 39 l 8 0 M 89 61 l -8 0', class: 'draht dick', fill: 'none' });
    },
    abschnitte: {
      aufbau: `
        <p>Statt eines PN-Übergangs hat die Schottky-Diode einen <b>Metall-Halbleiter-Übergang</b>: Auf schwach dotiertes N-Silizium ist eine Metallschicht (Platin, Molybdän, Chrom) aufgebracht. An dieser Grenze entsteht die <b>Schottky-Barriere</b>, die wie eine Diode wirkt.</p>
        <p>Im Schaltzeichen trägt der Kathodenbalken kleine Haken in S-Form. Verbreitete Typen: 1N5817 bis 1N5819 (1 A), BAT41/BAT54 (Kleinsignal), SB560 (5 A); in Netzteilen sitzen oft Doppel-Schottky-Dioden im TO-220-Gehäuse.</p>`,
      funktion: `
        <p>Am Metall-Halbleiter-Übergang fließen nur <b>Elektronen</b> – es gibt keine Löcher, die erst wieder ausgeräumt werden müssten. Daraus folgen die beiden entscheidenden Vorteile:</p>
        <ul>
          <li><b>Kleine Durchlassspannung:</b> 0,2–0,4 V statt 0,7 V. Bei 3 A spart das rund 1 W Verlustleistung.</li>
          <li><b>Sehr schnelles Sperren:</b> Es gibt praktisch keine Sperrverzögerungszeit, weil keine Ladungsträger gespeichert sind. Deshalb taugt sie für Schaltregler mit 100 kHz und mehr, wo eine normale Diode heiß würde.</li>
        </ul>
        <p class="merke">Nachteile: Die Sperrspannung ist begrenzt (meist 20–100 V), und der <b>Sperrstrom ist deutlich größer</b> als bei Siliziumdioden – er steigt mit der Temperatur stark an. Bei Hitze kann das zum Aufschaukeln führen (thermisches Weglaufen).</p>`,
      formeln: `
        <span class="formel">I = I<sub>S</sub> · (e<sup>U/(n·U<sub>T</sub>)</sup> − 1) &nbsp;&nbsp; (wie bei jeder Diode, aber I<sub>S</sub> ist viel größer)</span>
        <span class="formel">P<sub>V</sub> = U<sub>F</sub> · I &nbsp;&nbsp; (Verlustleistung – der halbe U<sub>F</sub> halbiert sie fast)</span>
        <span class="formel">Wirkungsgrad-Gewinn ≈ (0,7 V − 0,35 V) / U<sub>aus</sub></span>
        <table>
          <tr><th>Kennwert</th><th>Schottky</th><th>Silizium-PN</th></tr>
          <tr><td>U<sub>F</sub> bei 1 A</td><td>0,3 … 0,6 V</td><td>0,8 … 1,1 V</td></tr>
          <tr><td>U<sub>RRM</sub></td><td>20 … 200 V</td><td>bis 1000 V</td></tr>
          <tr><td>Sperrverzögerung t<sub>rr</sub></td><td>&lt; 10 ns (praktisch null)</td><td>2 … 3000 ns</td></tr>
          <tr><td>Sperrstrom</td><td>µA … mA</td><td>nA … µA</td></tr>
        </table>
        <p class="klein">Richtwerte; die Animation zeigt eine Schottky mit U_F ≈ 0,3 V im Vergleich zu einer Siliziumdiode.</p>`,
      anwendungen: `
        <ul>
          <li><b>Gleichrichter in Schaltnetzteilen</b> und Abwärtswandlern</li>
          <li><b>Freilaufdiode</b> bei schnell schaltenden Lasten</li>
          <li><b>Verpolungsschutz</b> mit geringem Spannungsverlust</li>
          <li><b>Solarmodule</b>: Bypass- und Rückstromdioden</li>
          <li><b>Signalgleichrichtung</b> bis in den Gigahertz-Bereich (Detektordioden)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Spule und MOSFET:</b> das Dreigespann im Abwärtswandler. Die Schottky übernimmt den Strom in der Sperrphase – schnell und verlustarm.</li>
          <li><b>Mit Siliziumdiode:</b> direkter Vergleich in der Animation. Bei hoher Sperrspannung bleibt die Siliziumdiode erste Wahl.</li>
          <li><b>Mit Elko:</b> In Schaltnetzteilen bilden beide zusammen die Ausgangsstufe.</li>
          <li><b>Mit Kühlkörper:</b> Wegen des temperaturabhängigen Sperrstroms braucht eine Leistungs-Schottky eine gute Kühlung.</li>
          <li><b>Verwandte:</b> Siliziumdiode, schnelle Diode (Fast Recovery), Synchrongleichrichter aus MOSFETs (noch verlustärmer).</li>
        </ul>`,
    },
    sims: [BT.simWiderstand({
      titel: 'Schottky gegen Siliziumdiode',
      beschreibung: 'Die Schottky hängt mit einem Vorwiderstand an einer einstellbaren Quelle. Sie leitet schon ab etwa 0,3 V – eine Siliziumdiode an derselben Quelle erst ab 0,7 V. Der Unterschied ist bares Geld an Verlustleistung.',
      // Die Quellenspannung ist einstellbar; der Arbeitspunkt beider Dioden wird mit dem Vorwiderstand gelöst,
      // damit Regler, Kennlinie und Messanzeigen dieselben Werte zeigen.
      name: BT.T('Schottky', 'Schottky'), typ: 'D', U: (c) => c.p.Uq, Rv: 10,
      regler: [{ id: 'Uq', label: 'Quellenspannung', min: 0, max: 5, schritt: 0.05, wert: 2, einheit: 'V' }],
      rFn: (c) => { const ud = arbeitspunkt(iSchottky, c.p.Uq); const i = iSchottky(ud); c.ud = ud; return i > 1e-12 ? ud / i : 1e12; },
      hilfeBauteil: (c) => BT.T(`Metall-Halbleiter-Übergang. An ihr liegen ${BT.fmt(c.ud, 'V')}, es fließen ${BT.fmt(iSchottky(c.ud), 'A')}. Eine Siliziumdiode bräuchte an derselben Quelle ${BT.fmt(arbeitspunkt(iSilizium, c.p.Uq), 'V')}.`,
        `Metal-semiconductor junction. It drops ${BT.fmt(c.ud, 'V')} and carries ${BT.fmt(iSchottky(c.ud), 'A')}. A silicon diode on the same source would drop ${BT.fmt(arbeitspunkt(iSilizium, c.p.Uq), 'V')}.`),
      zeichne(c, g) {
        // S-Haken am Kathodenbalken des Schaltzeichens (Balken: 409,209 … 431,209)
        BT.el(g, 'path', { d: 'M 431 209 l 0 8 M 409 209 l 0 -8', class: 'draht dick', fill: 'none' });
        BT.text(g, 205, 350, BT.T('Vergleich beider Kennlinien rechts', 'Comparison of both characteristics on the right'), 'klein-beschr');
      },
      kennlinie: { xmin: 0, xmax: 0.9, ymin: 0, ymax: 0.5, xname: 'U in V', yname: 'I in A', titel: BT.T('Kennlinien', 'Characteristics'),
        fn: (c, u) => iSchottky(u), xWert: (c) => c.ud, yWert: (c) => iSchottky(c.ud) },
      aktualisiere(c) {
        if (!c.zweite) {
          c.zweite = BT.el(c.kl.g, 'polyline', { class: 'kurve kurve2', fill: 'none' });
          BT.text(c.kl.g, 600, 320, BT.T('Schottky', 'Schottky'), 'legende kurve1', 'start');
          BT.text(c.kl.g, 690, 320, BT.T('Silizium', 'silicon'), 'legende kurve2', 'start');
        }
        const p = [];
        for (let i = 0; i <= 120; i++) { const u = 0.9 * i / 120; p.push(c.kl.xp(u).toFixed(1) + ',' + c.kl.yp(iSilizium(u)).toFixed(1)); }
        c.zweite.setAttribute('points', p.join(' '));
      },
      anzeigen(c) {
        const uSi = arbeitspunkt(iSilizium, c.p.Uq), iSi = iSilizium(uSi), iS = iSchottky(c.ud);
        c.anzeige(BT.T('Silizium an derselben Quelle', 'Silicon on the same source'), BT.fmt(uSi, 'V') + ' · ' + BT.fmt(iSi, 'A'));
        c.anzeige(BT.T('Verlust in der Schottky', 'Loss in the Schottky'), BT.fmt(c.ud * iS, 'W'));
        c.anzeige(BT.T('Verlust in der Siliziumdiode', 'Loss in the silicon diode'), BT.fmt(uSi * iSi, 'W'));
      },
      sim: { viewBox: '0 0 800 400' },
    })],
  });
})();
