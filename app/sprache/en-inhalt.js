/* English texts, part 2: content per component (name, summary, sections, animation titles).
 * Structure mirrors the German texts in app/bauteile/*.js – sections and animations must match one to one. */
'use strict';
Object.assign(BT.EN_BAUTEIL, {
  widerstand: {
    name: 'Resistor',
    kurz: 'Limits the current and turns electrical energy into heat.',
    sims: [
      { titel: 'Ohm’s law: current, voltage and heat', beschreibung: 'A battery drives electrons through the resistor. Change voltage and resistance and watch the current, the heating and the colour code.' },
      { titel: 'Series and parallel circuits', beschreibung: 'Two resistors on 9 V: in series they share the voltage, in parallel they share the current.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A fixed resistor consists of a <b>carrier body</b> (usually ceramic) coated with a <b>resistive layer</b>, two <b>end caps</b> with leads and an insulating <b>lacquer coating</b>. Types:</p>
        <table>
          <tr><th>Type</th><th>Resistive material</th><th>Properties</th></tr>
          <tr><td>Carbon film</td><td>carbon layer with a cut helix</td><td>cheap, tolerance ±5 %, some noise</td></tr>
          <tr><td>Metal film</td><td>thin metal alloy (e.g. nickel-chromium)</td><td>tolerance ±1 % or better, low noise, temperature-stable</td></tr>
          <tr><td>Wirewound</td><td>resistance wire (e.g. constantan) on a ceramic body</td><td>high power rating (watts), but inductive</td></tr>
          <tr><td>SMD resistor</td><td>thick film on a ceramic chip</td><td>tiny, for automatic assembly</td></tr>
        </table>
        <p>The resistance value is set by the <b>length of the helix</b>: a laser or grinding wheel cuts a spiral into the layer – the longer and narrower the path, the higher the resistance. Leaded resistors carry a <b>colour code</b> (bands), SMD resistors a number code (e.g. “472” = 47·10² Ω = 4.7 kΩ).</p>`,
      funktion: `
        <p>A metal contains free electrons. When a voltage is applied, the electric field accelerates them, but they constantly collide with the vibrating atom cores of the crystal lattice and lose energy – the material heats up. This “obstruction” of the charge carriers is called <b>electrical resistance</b>.</p>
        <p>For many materials at constant temperature <b>Ohm’s law</b> applies: the current is proportional to the voltage. The characteristic <i>I(U)</i> is a straight line whose slope is the conductance <i>G = 1/R</i>.</p>
        <p class="merke">A resistor does not “use up” current: what flows in also flows out. It does, however, convert electrical <b>power</b> into heat.</p>`,
      formeln: `
        <span class="formel">U = R · I &nbsp;&nbsp;⇔&nbsp;&nbsp; I = U / R &nbsp;&nbsp;(Ohm’s law)</span>
        <span class="formel">P = U · I = I² · R = U² / R</span>
        <span class="formel">R = ρ · l / A &nbsp;&nbsp;(wire: ρ resistivity, l length, A cross-section)</span>
        <span class="formel">Series: R<sub>tot</sub> = R₁ + R₂ &nbsp;&nbsp;·&nbsp;&nbsp; Parallel: 1/R<sub>tot</sub> = 1/R₁ + 1/R₂</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>Nominal value</td><td>resistance in ohms (Ω), standardised in E series (E12, E24, E96)</td><td>1 Ω … 10 MΩ</td></tr>
          <tr><td>Tolerance</td><td>permitted deviation from the nominal value</td><td>±1 %, ±5 %</td></tr>
          <tr><td>Power rating</td><td>maximum continuous power</td><td>0.25 W (leaded), 0.1 W (SMD 0603)</td></tr>
          <tr><td>TC</td><td>temperature coefficient: change per kelvin</td><td>50 … 250 ppm/K</td></tr>
        </table>
        <p><b>Colour code (4 bands):</b> 1st digit, 2nd digit, multiplier (power of ten), tolerance. Colours 0–9: black, brown, red, orange, yellow, green, blue, violet, grey, white. Gold = ±5 %, silver = ±10 %.</p>`,
      anwendungen: `
        <ul>
          <li><b>Current limiting</b>, e.g. the series resistor of an LED</li>
          <li><b>Voltage dividers</b> for reducing or measuring voltages</li>
          <li><b>Pull-up/pull-down resistors</b> on digital inputs (defined level)</li>
          <li><b>Base resistor</b> of a transistor</li>
          <li><b>Current measurement</b> with a small sense resistor (shunt)</li>
          <li><b>Heating elements</b> (toaster, heating wire) – here the heat is wanted</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a capacitor → RC circuit:</b> the resistor sets how fast the capacitor charges (time constant τ = R·C). Basis for filters, delays and clock generators.</li>
          <li><b>With an inductor → RL circuit:</b> the current through the coil rises with τ = L/R; the resistor also damps resonant circuits.</li>
          <li><b>With an LED/diode:</b> the series resistor sets the current, because above its threshold a diode has hardly any resistance.</li>
          <li><b>With a transistor:</b> a base or gate resistor limits the control current; a collector resistor turns current changes into voltage changes (amplifier).</li>
          <li><b>With other resistors:</b> series and parallel connections give new total values (see second animation).</li>
        </ul>`,
    },
  },

  kondensator: {
    name: 'Capacitor',
    kurz: 'Stores electric charge and energy in the electric field between two plates.',
    sims: [
      { titel: 'Charging and discharging through a resistor (RC circuit)', beschreibung: 'Switch between charge and discharge. Watch the plates charge up, the electric field grow, and voltage and current follow exponential curves.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A capacitor consists of <b>two conducting surfaces (electrodes, “plates”)</b> separated by an insulator – the <b>dielectric</b>. The larger the area, the thinner the dielectric and the higher its permittivity, the larger the capacitance.</p>
        <table>
          <tr><th>Type</th><th>Dielectric</th><th>Properties</th></tr>
          <tr><td>Ceramic capacitor (MLCC)</td><td>ceramic, many stacked layers</td><td>small, cheap, pF … µF, non-polarised</td></tr>
          <tr><td>Film capacitor</td><td>plastic film</td><td>precise, low loss, nF … µF</td></tr>
          <tr><td>Electrolytic capacitor</td><td>very thin oxide layer on aluminium</td><td>large capacitance (µF … mF), <b>polarised</b>!</td></tr>
          <tr><td>Double-layer capacitor</td><td>electrochemical double layer</td><td>“supercapacitor”, up to thousands of farads</td></tr>
        </table>
        <p>On an electrolytic capacitor the negative lead is marked with a stripe. Connected the wrong way round, the oxide layer breaks down – the capacitor can heat up and burst.</p>`,
      funktion: `
        <p>When a voltage is applied, electrons flow onto one plate and away from the other. <b>No</b> current flows through the dielectric itself. One plate becomes negative and the other positive; between them an <b>electric field</b> forms, which stores energy.</p>
        <p>The fuller the capacitor, the greater its counter-voltage and the smaller the charging current. Charged through a resistor, the voltage therefore does not rise linearly but <b>exponentially</b>: to 63 % after one time constant τ, to over 99 % after 5 τ.</p>
        <p>For <b>DC</b> a charged capacitor acts like an open circuit; <b>AC</b> “passes through” because it is constantly recharged – the higher the frequency, the better (lower reactance).</p>`,
      formeln: `
        <span class="formel">Q = C · U &nbsp;&nbsp; (charge = capacitance · voltage)</span>
        <span class="formel">C = ε₀ · ε<sub>r</sub> · A / d &nbsp;&nbsp; (parallel-plate capacitor)</span>
        <span class="formel">W = ½ · C · U²</span>
        <span class="formel">Charging: u<sub>C</sub>(t) = U₀ · (1 − e<sup>−t/τ</sup>) &nbsp;&nbsp; Discharging: u<sub>C</sub>(t) = U₀ · e<sup>−t/τ</sup> &nbsp;&nbsp; τ = R · C</span>
        <span class="formel">X<sub>C</sub> = 1 / (2π · f · C) &nbsp;&nbsp; (capacitive reactance)</span>
        <span class="formel">Parallel: C<sub>tot</sub> = C₁ + C₂ &nbsp;·&nbsp; Series: 1/C<sub>tot</sub> = 1/C₁ + 1/C₂</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th></tr>
          <tr><td>Capacitance C</td><td>in farads (F); usually pF, nF, µF</td></tr>
          <tr><td>Rated voltage</td><td>maximum continuous voltage – above it the dielectric may break down</td></tr>
          <tr><td>ESR</td><td>equivalent series resistance: internal losses, important in power supplies</td></tr>
          <tr><td>Leakage current</td><td>small current through the dielectric (mainly electrolytics)</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Smoothing</b> the rectified voltage in a power supply</li>
          <li><b>Decoupling</b>: 100 nF right at every IC catches voltage dips</li>
          <li><b>Coupling</b>: pass an AC signal, block the DC part (e.g. audio)</li>
          <li><b>Timers</b> and clock generators (e.g. with the NE555 timer IC)</li>
          <li><b>Filters</b> (low-pass, high-pass), <b>resonant circuits</b></li>
          <li><b>Energy storage</b> for camera flashes, back-up during power cuts</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a resistor → RC circuit:</b> sets the charging/discharging time (τ = R·C). As a low-pass filter it passes low frequencies; cut-off frequency f<sub>c</sub> = 1/(2π·R·C). See the animation above.</li>
          <li><b>With an inductor → LC resonant circuit:</b> energy swings back and forth between the electric field (capacitor) and the magnetic field (coil). Resonant frequency f₀ = 1/(2π·√(L·C)). Animation on the “Inductor” page.</li>
          <li><b>With a diode → rectifier with smoothing:</b> the diode charges the capacitor at the peaks, the capacitor supplies the current in between.</li>
          <li><b>With a transistor:</b> coupling capacitors in amplifier stages; capacitor + transistor as a multivibrator (flasher).</li>
          <li><b>With a relay:</b> a capacitor across the coil delays the drop-out.</li>
        </ul>`,
    },
  },

  spule: {
    name: 'Inductor (coil)',
    kurz: 'Stores energy in its magnetic field and resists every change of current.',
    sims: [
      { titel: 'Switching an inductor on and off (RL circuit)', beschreibung: 'At switch-on the magnetic field builds up slowly and the induced voltage slows the current. In the “Off” position the coil keeps the current flowing through the resistor for a while. <i>Slow motion 10×.</i>' },
      { titel: 'LC resonant circuit: energy swings between capacitor and coil', beschreibung: 'The capacitor is charged and then connected to the coil. The charge flows back and forth – electric and magnetic field take turns. The resistor damps the oscillation. <i>Slow motion 500×.</i>' },
    ],
    abschnitte: {
      aufbau: `
        <p>An inductor is a <b>coiled insulated wire</b> (usually enamelled copper wire). The turns sit on a <b>coil former</b>, often around a <b>core</b> of iron, ferrite or powdered iron. Such a core concentrates the magnetic field and multiplies the inductance (permeability µ<sub>r</sub> up to several thousand).</p>
        <table>
          <tr><th>Type</th><th>Properties</th></tr>
          <tr><td>Air-core coil</td><td>no core, very linear, for high frequencies (radio)</td></tr>
          <tr><td>Ferrite / toroidal core</td><td>large inductance in a small space, switch-mode power supplies, interference suppression</td></tr>
          <tr><td>Choke</td><td>coil for filtering/smoothing currents</td></tr>
          <tr><td>Transformer</td><td>two coupled coils on a common core</td></tr>
        </table>
        <p>In the circuit symbol according to IEC 60617 an inductor is a filled rectangle (older style: arcs); a line next to it marks a core.</p>`,
      funktion: `
        <p>Every current creates a <b>magnetic field</b>. In a coil the fields of all turns add up – inside there is a strong, almost uniform field with a north and a south pole, like a bar magnet.</p>
        <p>When the current changes, the magnetic field changes, and this induces a voltage in the coil itself (<b>self-induction</b>). According to <b>Lenz’s law</b> this voltage always opposes the change: at switch-on it slows the rise of the current, at switch-off it tries to keep the current flowing – very high voltage spikes can occur.</p>
        <p class="merke">Capacitor: the voltage cannot jump. Inductor: the <b>current</b> cannot jump.</p>
        <p>For DC (once settled) an inductor is just a piece of wire. For AC it acts as a <b>reactance</b> that grows with frequency.</p>`,
      formeln: `
        <span class="formel">u<sub>L</sub> = L · di/dt &nbsp;&nbsp; (induced voltage)</span>
        <span class="formel">L = µ₀ · µ<sub>r</sub> · N² · A / l &nbsp;&nbsp; (long solenoid)</span>
        <span class="formel">W = ½ · L · I²</span>
        <span class="formel">Switch-on: i(t) = (U₀/R) · (1 − e<sup>−t/τ</sup>) &nbsp;&nbsp; τ = L / R</span>
        <span class="formel">X<sub>L</sub> = 2π · f · L &nbsp;&nbsp; (inductive reactance)</span>
        <span class="formel">LC resonant circuit: f₀ = 1 / (2π · √(L · C))</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th></tr>
          <tr><td>Inductance L</td><td>in henries (H); usually µH, mH</td></tr>
          <tr><td>Saturation current</td><td>above it the core loses its effect and L collapses</td></tr>
          <tr><td>DC resistance R<sub>DC</sub></td><td>ohmic resistance of the wire</td></tr>
          <tr><td>Quality factor Q</td><td>ratio of reactance to loss resistance</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Switch-mode power supplies</b> (buck/boost converters) as energy storage</li>
          <li><b>Transformers</b> for converting AC voltages</li>
          <li><b>Filters and suppression chokes</b> against high-frequency interference</li>
          <li><b>Resonant circuits</b> in radios and transmitters</li>
          <li><b>Electromagnets</b>: relays, door openers, loudspeakers, motors</li>
          <li><b>Ignition coil</b> in a car: uses the voltage spike at switch-off</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a resistor → RL circuit:</b> the current rises with τ = L/R (animation 1).</li>
          <li><b>With a capacitor → LC resonant circuit:</b> energy swings back and forth between the fields (animation 2). Basis of radio reception and oscillators.</li>
          <li><b>With a diode → flyback diode:</b> when a coil (e.g. a relay) is switched off, an anti-parallel diode takes over the current and protects transistors from the voltage spike (see “Relay”).</li>
          <li><b>With a transistor/MOSFET:</b> switched quickly, they form boost and buck converters.</li>
          <li><b>With a second coil:</b> magnetic coupling → transformer.</li>
        </ul>`,
    },
  },

  diode: {
    name: 'Diode',
    kurz: 'An electrical valve: lets current through in one direction only.',
    sims: [
      { titel: 'The PN junction: depletion layer, forward and reverse direction', beschreibung: 'Red dots are holes, blue dots electrons. In the yellow depletion layer there are no free charge carriers, only fixed ions. Move the voltage in the forward direction above ≈ 0.6 V and the charge carriers recombine (yellow flashes).' },
    ],
    abschnitte: {
      aufbau: `
        <p>A semiconductor diode consists of a silicon crystal with two differently <b>doped</b> regions:</p>
        <ul>
          <li><b>P region</b> (anode, A): doped with trivalent impurity atoms (e.g. boron) – electrons are missing, there are mobile <b>holes</b> (positive charge carriers).</li>
          <li><b>N region</b> (cathode, K): doped with pentavalent impurity atoms (e.g. phosphorus) – there are <b>free electrons</b>.</li>
        </ul>
        <p>The boundary is called the <b>PN junction</b>. The package (glass, plastic, SMD) carries a <b>ring on the cathode side</b> – like the bar in the circuit symbol.</p>
        <table>
          <tr><th>Type</th><th>Forward voltage</th><th>Special feature</th></tr>
          <tr><td>Silicon rectifier diode (1N4007)</td><td>≈ 0.7 V</td><td>up to 1000 V reverse voltage, 1 A</td></tr>
          <tr><td>Small-signal diode (1N4148)</td><td>≈ 0.7 V</td><td>fast switching</td></tr>
          <tr><td>Schottky diode</td><td>≈ 0.2 … 0.4 V</td><td>metal-semiconductor junction, very fast</td></tr>
          <tr><td>Germanium diode</td><td>≈ 0.3 V</td><td>historic, crystal radios</td></tr>
        </table>`,
      funktion: `
        <p><b>Without voltage:</b> at the junction, electrons from the N region move into the P region and fill holes there (recombination). What remains are fixed, charged atom cores (ions): a <b>space-charge region</b> without free charge carriers – the <b>depletion layer</b>. Its field prevents further movement (built-in voltage ≈ 0.7 V for silicon).</p>
        <p><b>Reverse direction</b> (plus at the cathode): the external voltage pulls the charge carriers away from the junction – the depletion layer becomes <b>wider</b>, only a tiny reverse current flows.</p>
        <p><b>Forward direction</b> (plus at the anode): the charge carriers are pushed into the junction, the depletion layer becomes <b>narrower</b>. From ≈ 0.6–0.7 V it practically disappears, electrons and holes flow into each other and recombine – the current rises <b>exponentially</b>.</p>
        <p class="merke">If the maximum reverse voltage is exceeded, the diode breaks down. For normal diodes this destroys the component – for the Zener diode it is intended.</p>`,
      formeln: `
        <span class="formel">I = I<sub>S</sub> · (e<sup>U / (n · U<sub>T</sub>)</sup> − 1) &nbsp;&nbsp; (Shockley equation)</span>
        <span class="formel">U<sub>T</sub> = k · T / q ≈ 25.85 mV at 27 °C</span>
        <p>I<sub>S</sub>: saturation current (pA … nA), n: emission coefficient (1 … 2). Rule of thumb: every 60–120 mV more voltage multiplies the current by ten.</p>
        <table>
          <tr><th>Rating</th><th>Meaning</th></tr>
          <tr><td>U<sub>F</sub></td><td>forward voltage at rated current</td></tr>
          <tr><td>I<sub>F</sub></td><td>maximum continuous forward current</td></tr>
          <tr><td>U<sub>RRM</sub></td><td>maximum repetitive reverse voltage</td></tr>
          <tr><td>I<sub>R</sub></td><td>reverse current</td></tr>
          <tr><td>t<sub>rr</sub></td><td>reverse recovery time when switching</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Rectifiers</b> (half-wave, bridge rectifier) in power supplies</li>
          <li><b>Reverse-polarity protection</b>: protects devices from batteries inserted the wrong way</li>
          <li><b>Flyback diode</b> across relay and motor coils</li>
          <li><b>Signal demodulation</b> (e.g. AM radio), limiters, diode logic gates</li>
          <li><b>Temperature measurement</b>: U<sub>F</sub> drops by ≈ 2 mV per kelvin</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a resistor:</b> without current limiting, the exponential rise would destroy the diode – a series resistor sets the operating point.</li>
          <li><b>With a capacitor:</b> rectifier + smoothing capacitor = simple power supply; peak detector.</li>
          <li><b>With an inductor/relay:</b> a flyback diode removes the switch-off voltage spike (see “Relay”).</li>
          <li><b>With a transistor:</b> the base-emitter junction of a bipolar transistor is itself a diode; diodes protect transistors from reverse voltages.</li>
          <li><b>Relatives:</b> LED (emits light on recombination), Zener diode (uses breakdown), photodiode (light creates current).</li>
        </ul>`,
    },
  },

  led: {
    name: 'LED (light-emitting diode)',
    kurz: 'A diode that emits light when current flows – the colour depends on the semiconductor material.',
    sims: [
      { titel: 'LED with series resistor: current, colour and light', beschreibung: 'Choose colour, battery voltage and series resistor. Below you see the PN junction: every recombination emits a photon. In the diagram the operating point lies where the LED characteristic and the resistor load line intersect.' },
    ],
    abschnitte: {
      aufbau: `
        <p>An LED (<i>light-emitting diode</i>) is a diode made of a <b>compound semiconductor</b> (e.g. gallium arsenide, gallium nitride). The tiny <b>LED chip</b> sits in a <b>reflector cup</b> on the cathode lead; a fine <b>bond wire</b> connects it to the anode. A <b>plastic package</b> (epoxy resin) acts as a lens.</p>
        <p>How to recognise the leads of a leaded 5 mm LED: <b>long leg = anode (+)</b>, short leg and flat side of the package = cathode (−).</p>
        <p><b>White LEDs</b> are usually blue LEDs with a yellow <b>phosphor layer</b> that converts part of the blue light into yellow – together it looks white.</p>`,
      funktion: `
        <p>In the forward direction, electrons from the N region and holes from the P region flow into the junction and <b>recombine</b>: an electron “falls” into a hole. This releases the energy of the <b>band gap</b>. In silicon this is mostly heat; in direct semiconductors such as GaN or GaAs it is emitted as a <b>particle of light (photon)</b>.</p>
        <p>The band gap determines the <b>colour</b> (wavelength) – and at the same time the <b>forward voltage</b>: blue light has more energy than red, so a blue LED needs ≈ 3 V, a red one only ≈ 1.8–2 V.</p>
        <p>Brightness is almost proportional to <b>current</b>. Because the current rises extremely steeply above U<sub>F</sub>, it must always be limited – with a <b>series resistor</b> or a constant-current source.</p>`,
      formeln: `
        <span class="formel">R<sub>V</sub> = (U<sub>B</sub> − U<sub>F</sub>) / I<sub>F</sub> &nbsp;&nbsp; (series resistor)</span>
        <span class="formel">E = h · f = h · c / λ &nbsp;&nbsp; → &nbsp;&nbsp; U<sub>F</sub> ≈ 1240 V·nm / λ</span>
        <span class="formel">P<sub>R</sub> = (U<sub>B</sub> − U<sub>F</sub>) · I<sub>F</sub> &nbsp;&nbsp; (power loss in the series resistor)</span>
        <p>Example: red LED (U<sub>F</sub> = 2 V, I<sub>F</sub> = 20 mA) on 5 V: R<sub>V</sub> = 3 V / 0.02 A = 150 Ω.</p>
        <table>
          <tr><th>Colour</th><th>Wavelength</th><th>typical U<sub>F</sub></th><th>Material</th></tr>
          <tr><td>Infrared</td><td>850 … 940 nm</td><td>1.2 … 1.5 V</td><td>GaAs</td></tr>
          <tr><td>Red</td><td>620 … 640 nm</td><td>1.8 … 2.1 V</td><td>AlGaInP</td></tr>
          <tr><td>Yellow</td><td>585 … 595 nm</td><td>2.0 … 2.2 V</td><td>AlGaInP</td></tr>
          <tr><td>Green (bright)</td><td>520 … 530 nm</td><td>2.8 … 3.2 V</td><td>InGaN</td></tr>
          <tr><td>Blue / white</td><td>450 … 470 nm</td><td>2.9 … 3.4 V</td><td>InGaN</td></tr>
        </table>
        <p>Typical limits of a 5 mm LED: I<sub>F</sub> = 20 mA continuous, reverse voltage only ≈ 5 V!</p>`,
      anwendungen: `
        <ul>
          <li><b>Indicator and pilot lights</b>, seven-segment displays</li>
          <li><b>Lighting</b>: LED lamps, car headlights, torches</li>
          <li><b>Screens</b>: backlighting, LED walls, micro-LED</li>
          <li><b>Infrared remote controls</b>, light barriers, optocouplers</li>
          <li><b>Data transmission</b> over optical fibres</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a resistor:</b> the series resistor is a must. The operating point is where the LED characteristic and the resistor load line intersect (see diagram in the animation).</li>
          <li><b>With a transistor/MOSFET:</b> a microcontroller pin often supplies only a few mA – a transistor switches larger LED currents (see “Bipolar transistor”).</li>
          <li><b>With a capacitor:</b> RC circuit + transistor make a flasher; a capacitor lets an LED glow on after switch-off.</li>
          <li><b>With a phototransistor:</b> LED + phototransistor in one package = optocoupler for galvanic isolation.</li>
          <li><b>Several LEDs:</b> in series the forward voltages add up; never in parallel without their own series resistors, because the current divides unevenly.</li>
        </ul>`,
    },
  },

  zdiode: {
    name: 'Zener diode',
    kurz: 'A diode that conducts in the reverse direction at a precisely defined voltage – ideal for regulation.',
    sims: [
      { titel: 'Voltage regulation with a Zener diode', beschreibung: 'The input voltage may vary (“ripple”), yet the Zener diode keeps the output voltage almost constant. The excess drops across the series resistor. Increase the load (smaller R_L) until the regulation collapses.' },
    ],
    abschnitte: {
      aufbau: `
        <p>Built like a normal silicon diode (PN junction), but <b>very heavily doped</b>. This makes the depletion layer extremely thin and the electric field in it very strong. The <b>breakdown voltage U<sub>Z</sub></b> is set precisely via the doping – available in the steps of the E24 series from ≈ 2.4 V to over 200 V (e.g. ZPD 5.1 or BZX55C5V1).</p>
        <p>Named after the physicist Clarence Zener. Usually in a glass package (DO-35) with a cathode ring, or SMD.</p>`,
      funktion: `
        <p><b>In the forward direction</b> a Zener diode behaves like a normal diode (≈ 0.7 V).</p>
        <p><b>In the reverse direction</b> it blocks at first. When the voltage reaches U<sub>Z</sub>, it “breaks down” in a controlled way – without damage, as long as the power rating is respected. From then on the current rises very steeply while the voltage stays almost constant. Two physical effects:</p>
        <ul>
          <li><b>Zener effect</b> (U<sub>Z</sub> &lt; ≈ 5 V): the strong field pulls electrons directly out of their bonds (tunnel effect). Negative temperature coefficient.</li>
          <li><b>Avalanche effect</b> (U<sub>Z</sub> &gt; ≈ 5 V): accelerated electrons knock out further electrons – an avalanche. Positive temperature coefficient.</li>
        </ul>
        <p class="merke">Around 5–6 V both temperature effects almost cancel out – which is why 5.1 V to 6.2 V Zener diodes are particularly temperature-stable.</p>
        <p>A Zener diode is therefore always operated <b>in the reverse direction</b> and <b>with a series resistor</b>: if the input voltage rises, the Zener diode takes more current; the additional voltage drop appears across the series resistor – the output stays at U<sub>Z</sub>.</p>`,
      formeln: `
        <span class="formel">R<sub>V</sub> = (U<sub>E</sub> − U<sub>Z</sub>) / (I<sub>Z</sub> + I<sub>L</sub>)</span>
        <span class="formel">P<sub>Z</sub> = U<sub>Z</sub> · I<sub>Z</sub> ≤ P<sub>tot</sub></span>
        <span class="formel">r<sub>Z</sub> = ΔU<sub>Z</sub> / ΔI<sub>Z</sub> &nbsp;&nbsp; (dynamic resistance, a few Ω)</span>
        <span class="formel">Regulation factor ≈ R<sub>V</sub> / r<sub>Z</sub> &nbsp;&nbsp; (how strongly input variations are reduced)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>Example ZPD 5.1</th></tr>
          <tr><td>U<sub>Z</sub></td><td>Zener voltage at test current</td><td>5.1 V ± 5 %</td></tr>
          <tr><td>I<sub>Z,min</sub></td><td>minimum current for clean regulation</td><td>≈ 1 … 5 mA</td></tr>
          <tr><td>P<sub>tot</sub></td><td>maximum power dissipation</td><td>0.5 W</td></tr>
          <tr><td>r<sub>Z</sub></td><td>dynamic resistance</td><td>≈ 5 … 60 Ω</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Simple voltage regulation</b> for small currents</li>
          <li><b>Reference voltage</b> for measuring circuits and voltage regulators</li>
          <li><b>Overvoltage protection</b> of inputs (clamping circuit)</li>
          <li><b>Level shifting</b>, voltage monitoring (e.g. battery undervoltage)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a resistor:</b> without a series resistor there is no regulation, just a short circuit above U<sub>Z</sub>.</li>
          <li><b>With a load:</b> the more current the load draws, the less is left for the Zener diode. If I<sub>Z</sub> drops to zero, the output voltage collapses (try it in the animation!).</li>
          <li><b>With a capacitor:</b> a capacitor at the output smooths further; together with rectifier diodes it forms a simple power supply.</li>
          <li><b>With a transistor:</b> Zener diode at the base + transistor as emitter follower = series regulator for larger currents (U<sub>out</sub> ≈ U<sub>Z</sub> − 0.7 V).</li>
        </ul>`,
    },
  },

  transistor: {
    name: 'Bipolar transistor (NPN)',
    kurz: 'A small base current controls a large collector current – amplifier and switch in one.',
    sims: [
      { titel: 'Transistor as a switch: a small current switches an LED', beschreibung: 'On the left the control circuit (base current), on the right the load circuit with LED. Increase the input voltage: below 0.7 V the transistor is off, above it I_C = B · I_B grows until the LED is fully lit (saturation).' },
      { titel: 'Look inside: electrons fly through the thin base', beschreibung: 'The emitter (N) fires electrons into the very thin base (P). Only a few recombine there with holes and flow out through the base contact (red outline) – most reach the collector. For clarity only every 10th electron is a “base electron” here (B = 10); in reality B ≈ 100–500.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A bipolar transistor consists of <b>three semiconductor layers</b> – for the NPN type: N – P – N. Each layer has a terminal:</p>
        <table>
          <tr><th>Terminal</th><th>Layer</th><th>Property</th></tr>
          <tr><td><b>Emitter (E)</b></td><td>N, very heavily doped</td><td>“emits” electrons</td></tr>
          <tr><td><b>Base (B)</b></td><td>P, very thin (a few µm) and lightly doped</td><td>control terminal</td></tr>
          <tr><td><b>Collector (C)</b></td><td>N, large, moderately doped</td><td>“collects” the electrons</td></tr>
        </table>
        <p>So there are two PN junctions: the base-emitter diode and the base-collector diode. The <b>PNP type</b> is built as a mirror image (all voltages and currents reversed). In the circuit symbol the <b>arrow on the emitter</b> shows the conventional current direction: outwards for NPN.</p>
        <p>Typical small-signal types: BC547 (NPN), BC557 (PNP), 2N2222, 2N3904. Power types: TIP120, BD139.</p>`,
      funktion: `
        <p>If more than ≈ 0.6–0.7 V is applied across the base-emitter junction, this diode conducts: the emitter fires <b>electrons into the base</b>. Because the base is so thin, only very few of them recombine there (they form the small <b>base current</b>). Most of them diffuse through the base and are pulled to the collector by the strong field of the reverse-biased base-collector junction – the large <b>collector current</b>.</p>
        <p>The ratio is almost constant: the <b>current gain</b> B (or β, h<sub>FE</sub>), typically 100–500.</p>
        <p><b>Three operating states:</b></p>
        <ul>
          <li><b>Cut-off:</b> U<sub>BE</sub> &lt; 0.6 V → no current, switch “off”.</li>
          <li><b>Active region (amplifier):</b> I<sub>C</sub> = B · I<sub>B</sub> – the transistor controls continuously.</li>
          <li><b>Saturation (switch “on”):</b> the load circuit limits the current, more base current makes no difference. U<sub>CE</sub> drops to ≈ 0.1–0.3 V.</li>
        </ul>`,
      formeln: `
        <span class="formel">I<sub>C</sub> = B · I<sub>B</sub> &nbsp;&nbsp; (active region)</span>
        <span class="formel">I<sub>E</sub> = I<sub>B</sub> + I<sub>C</sub></span>
        <span class="formel">I<sub>C</sub> ≈ I<sub>S</sub> · e<sup>U<sub>BE</sub>/U<sub>T</sub></sup> &nbsp;&nbsp; (Ebers-Moll, simplified)</span>
        <span class="formel">Switch: R<sub>B</sub> ≈ (U<sub>E</sub> − 0.7 V) / (k · I<sub>C</sub>/B) &nbsp;&nbsp; with overdrive factor k ≈ 3 … 10</span>
        <span class="formel">P<sub>V</sub> = U<sub>CE</sub> · I<sub>C</sub></span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>BC547B</th></tr>
          <tr><td>B (h<sub>FE</sub>)</td><td>DC current gain</td><td>200 … 450</td></tr>
          <tr><td>I<sub>C,max</sub></td><td>maximum collector current</td><td>100 mA</td></tr>
          <tr><td>U<sub>CEO</sub></td><td>maximum collector-emitter voltage</td><td>45 V</td></tr>
          <tr><td>P<sub>tot</sub></td><td>maximum power dissipation</td><td>500 mW</td></tr>
          <tr><td>U<sub>CE,sat</sub></td><td>residual voltage in saturation</td><td>≈ 0.1 … 0.2 V</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Switches</b>: LEDs, relays, motors switched from a microcontroller</li>
          <li><b>Amplifiers</b>: audio preamplifiers, microphone amplifiers (common emitter)</li>
          <li><b>Impedance converters</b>: emitter follower (common collector)</li>
          <li><b>Constant-current sources</b>, current mirrors, voltage regulators</li>
          <li><b>Oscillators</b> and multivibrators (astable multivibrator = flasher)</li>
          <li>Billions of transistors form <b>integrated circuits</b> (today mostly MOSFETs)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an LED and resistors:</b> the classic “transistor as a switch” – see animation 1. The base resistor limits I<sub>B</sub>, the collector resistor the LED current.</li>
          <li><b>With a relay + flyback diode:</b> the transistor switches the relay coil; the diode protects it from the coil’s switch-off spike.</li>
          <li><b>With capacitors:</b> coupling capacitors separate DC levels between amplifier stages; two transistors + two RC circuits make a flasher.</li>
          <li><b>With a Zener diode:</b> Zener diode at the base → regulated output voltage at the emitter (series regulator).</li>
          <li><b>With a potentiometer:</b> a voltage divider sets the operating point (base bias).</li>
          <li><b>With a second transistor:</b> Darlington pair (B ≈ B₁ · B₂).</li>
        </ul>`,
    },
  },

  mosfet: {
    name: 'MOSFET (N-channel)',
    kurz: 'A field-effect transistor: the gate voltage creates a conducting channel – with almost no control current.',
    sims: [
      { titel: 'Cross-section: the gate voltage creates the channel', beschreibung: 'Increase U_GS: the holes (red) are pushed away and electrons (blue) gather under the gate. Above U_th = 2 V the conducting channel forms and electrons flow from source to drain. At a large U_DS the channel is pinched off at the drain end.' },
    ],
    abschnitte: {
      aufbau: `
        <p>MOSFET stands for <i>metal-oxide-semiconductor field-effect transistor</i>. For the N-channel enhancement type:</p>
        <ul>
          <li><b>Substrate</b> (body): lightly P-doped silicon</li>
          <li><b>Source (S)</b> and <b>drain (D)</b>: two heavily N-doped islands in the substrate</li>
          <li><b>Gate (G)</b>: electrode (metal or polysilicon) above the area between source and drain, separated by an extremely thin <b>insulating layer of silicon dioxide</b> (gate oxide, a few nanometres)</li>
        </ul>
        <p>The gate is therefore completely insulated – together with the substrate it forms a small <b>capacitor</b>. The source is usually connected internally to the substrate; this creates a <b>body diode</b> between drain and source.</p>
        <p>Power MOSFETs (e.g. IRLZ44N, IRF540N) consist of thousands of parallel cells and switch many amperes. Small-signal types: 2N7000, BS170.</p>`,
      funktion: `
        <p><b>Gate voltage 0 V:</b> between source and drain there are two PN junctions facing each other – no current flows. The MOSFET is <b>off</b>.</p>
        <p><b>Positive gate voltage:</b> the gate charges up positively. Its electric field pushes away the holes in the substrate and attracts electrons to the surface. Above the <b>threshold voltage U<sub>th</sub></b> so many electrons gather there that a thin N-conducting layer forms – the <b>channel (inversion layer)</b>. Now electrons can flow from source to drain.</p>
        <p>The higher U<sub>GS</sub>, the thicker the channel and the lower the resistance R<sub>DS(on)</sub>. At a high drain voltage the channel is constricted at the drain end (<b>pinch-off</b>): the current then depends almost only on U<sub>GS</sub>.</p>
        <p class="merke">In steady state no current flows into the gate – the MOSFET is controlled by <b>voltage</b>, the bipolar transistor by <b>current</b>. Current is only needed briefly to recharge the gate capacitance.</p>`,
      formeln: `
        <span class="formel">U<sub>GS</sub> &lt; U<sub>th</sub>: &nbsp; I<sub>D</sub> = 0</span>
        <span class="formel">Ohmic region (U<sub>DS</sub> &lt; U<sub>GS</sub> − U<sub>th</sub>): &nbsp; I<sub>D</sub> = K · [(U<sub>GS</sub> − U<sub>th</sub>) · U<sub>DS</sub> − U<sub>DS</sub>²/2]</span>
        <span class="formel">Saturation: &nbsp; I<sub>D</sub> = K/2 · (U<sub>GS</sub> − U<sub>th</sub>)²</span>
        <span class="formel">P<sub>V</sub> = I<sub>D</sub>² · R<sub>DS(on)</sub> &nbsp;&nbsp; (loss as a switch)</span>
        <p>In the animation: U<sub>th</sub> = 2 V, K = 50 mA/V².</p>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>IRLZ44N</th></tr>
          <tr><td>U<sub>GS(th)</sub></td><td>threshold voltage</td><td>1 … 2 V (“logic level”)</td></tr>
          <tr><td>R<sub>DS(on)</sub></td><td>on-state resistance</td><td>22 mΩ at 5 V</td></tr>
          <tr><td>I<sub>D,max</sub></td><td>maximum drain current</td><td>47 A</td></tr>
          <tr><td>U<sub>DS,max</sub></td><td>maximum drain-source voltage</td><td>55 V</td></tr>
          <tr><td>Q<sub>g</sub></td><td>gate charge (determines switching speed)</td><td>48 nC</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Power switches</b>: motors, LED strips, heaters switched from a microcontroller</li>
          <li><b>Switch-mode power supplies</b> and converters (hundreds of thousands of switching cycles per second)</li>
          <li><b>PWM</b> control (pulse-width modulation) of brightness and speed</li>
          <li><b>Digital logic</b>: processors consist of billions of CMOS transistors</li>
          <li><b>Reverse-polarity protection</b> with very low voltage loss</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a resistor at the gate:</b> a small gate resistor (e.g. 100 Ω) damps oscillations; a pull-down resistor (e.g. 10 kΩ) keeps the gate safely at 0 V when the input is open – otherwise it “floats”.</li>
          <li><b>With a capacitor:</b> the gate capacitance forms an RC circuit with the gate resistor, which limits the switching speed.</li>
          <li><b>With an inductor:</b> MOSFET + coil + diode + capacitor = switching regulator (buck/boost converter). Inductive loads need a flyback diode at switch-off.</li>
          <li><b>With an LED/lamp:</b> connected as a “low-side switch” between load and ground.</li>
          <li><b>With a P-channel MOSFET:</b> an N- and a P-channel transistor together form the CMOS inverter – the basic building block of digital technology.</li>
        </ul>`,
    },
  },

  potentiometer: {
    name: 'Potentiometer',
    kurz: 'An adjustable resistor with a wiper – the classic rotary control and voltage divider.',
    sims: [
      { titel: 'Voltage divider: unloaded and loaded', beschreibung: 'Turn the knob (wiper position). The colour of the track shows the potential: red = 10 V, blue = 0 V. Connect a load and compare the output voltage with the ideal value.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A potentiometer (“pot”) has a <b>resistive track</b> (carbon film, cermet or wire) with two fixed end terminals and a movable <b>wiper</b> (third terminal) that slides along the track. The wiper is turned via a <b>shaft</b> (rotary pot, usually ≈ 270°) or moved with a slider (slide pot, fader).</p>
        <table>
          <tr><th>Type</th><th>Use</th></tr>
          <tr><td>Rotary potentiometer</td><td>volume controls, control knobs</td></tr>
          <tr><td>Slide potentiometer</td><td>mixing consoles</td></tr>
          <tr><td>Trimmer potentiometer</td><td>one-off adjustment on the circuit board (with a screwdriver)</td></tr>
          <tr><td>Multi-turn pot</td><td>very fine adjustment over 10 turns</td></tr>
          <tr><td>Digital potentiometer</td><td>IC, adjustable by a microcontroller</td></tr>
        </table>
        <p><b>Taper:</b> linear (marked “B” or “lin”) or logarithmic (“A” or “log”) – the latter for volume controls, because the ear perceives loudness logarithmically.</p>`,
      funktion: `
        <p>The total resistance between the ends is fixed. The wiper divides the track into two partial resistances R₁ (top) and R₂ (bottom), which always add up to the nominal value.</p>
        <p>Two modes of operation:</p>
        <ul>
          <li><b>Voltage divider</b> (all three terminals): the wiper carries an adjustable fraction of the input voltage – between 0 V and U<sub>E</sub>.</li>
          <li><b>Variable resistor / rheostat</b> (only wiper and one end): sets a current.</li>
        </ul>
        <p class="merke">If you load the voltage divider with a load resistor, it is in parallel with R₂ – the output voltage drops below the ideal value. Rule of thumb: load resistance at least 10 times the potentiometer value.</p>`,
      formeln: `
        <span class="formel">R₁ + R₂ = R<sub>pot</sub></span>
        <span class="formel">Unloaded: U<sub>A</sub> = U<sub>E</sub> · R₂ / (R₁ + R₂)</span>
        <span class="formel">Loaded: U<sub>A</sub> = U<sub>E</sub> · (R₂ ∥ R<sub>L</sub>) / (R₁ + R₂ ∥ R<sub>L</sub>) &nbsp;&nbsp; with R₂ ∥ R<sub>L</sub> = R₂·R<sub>L</sub>/(R₂+R<sub>L</sub>)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th></tr>
          <tr><td>Nominal resistance</td><td>e.g. 1 kΩ, 10 kΩ, 100 kΩ</td></tr>
          <tr><td>Taper</td><td>linear (B) / logarithmic (A)</td></tr>
          <tr><td>Power rating</td><td>usually only 0.05 … 0.5 W</td></tr>
          <tr><td>Rotation / lifetime</td><td>≈ 270°, 10,000 … 1,000,000 cycles</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Volume, tone and brightness controls</b></li>
          <li><b>Set-point input</b>: analogue input of a microcontroller (joystick, knob)</li>
          <li><b>Calibration</b> of measuring circuits (trimmer)</li>
          <li><b>Position sensor</b>: throttle valve, servo motor (angle feedback)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a load (resistor):</b> loaded voltage divider – see animation, the curve “sags”.</li>
          <li><b>With a transistor:</b> a pot as base voltage divider sets the operating point; better: the pot drives the base through a series resistor.</li>
          <li><b>With a capacitor:</b> pot + capacitor = adjustable RC circuit (e.g. flashing rate, tone filter).</li>
          <li><b>With an LED:</b> as a series resistor never turn it down to 0 Ω – always add a fixed minimum resistance in series.</li>
          <li><b>With a microcontroller:</b> wiper to an ADC input (analogue-to-digital converter) → angle as a number.</li>
        </ul>`,
    },
  },

  relais: {
    name: 'Relay',
    kurz: 'An electromagnetic switch: a small control current switches a separate load circuit.',
    sims: [
      { titel: 'A relay switches a lamp – with and without flyback diode', beschreibung: 'On the left the control circuit with push button and coil, on the right the separate load circuit with lamp. Watch the magnetic field, the armature and the contact. Remove the flyback diode and then release the button: a dangerous voltage spike (spark) occurs. <i>Slow motion 300×.</i>' },
    ],
    abschnitte: {
      aufbau: `
        <p>A classic electromechanical relay consists of:</p>
        <ul>
          <li><b>Coil</b> with iron core (electromagnet) – the control circuit</li>
          <li><b>Yoke</b>: iron part that closes the magnetic circuit</li>
          <li><b>Armature</b>: movable iron lever that is attracted by the core</li>
          <li><b>Return spring</b>: pulls the armature back when the coil is de-energised</li>
          <li><b>Contact set</b>: normally open (NO), normally closed (NC) or changeover (COM, NO and NC)</li>
        </ul>
        <p>Control circuit and load circuit are <b>galvanically isolated</b> – there is no conductive connection between them. Typical coil voltages: 5 V, 12 V, 24 V; the contacts switch e.g. 230 V / 10 A.</p>
        <p>Relatives: <b>reed relay</b> (contact reeds in a glass tube), <b>contactor</b> (large relay for motors), <b>solid-state relay</b> (SSR, no moving parts, with optocoupler and triac/MOSFET).</p>`,
      funktion: `
        <p>When current flows through the coil, a magnetic field forms that attracts the armature. The armature moves the contact spring – the load contact closes (normally open). When the coil current is switched off, the spring pulls the armature back.</p>
        <p><b>Hysteresis:</b> a larger current is needed to pull in (<b>pull-in current</b>) than to hold, because with the armature attracted the air gap is small and the magnetic field stronger. The armature only drops out at a much smaller current (<b>drop-out current</b>). This prevents the relay from “chattering”.</p>
        <p><b>Switch-off voltage spike:</b> the coil is an inductance and tries to keep the current flowing at switch-off. Without protection a spike of hundreds of volts occurs – it causes sparks at the switch and destroys transistors. A <b>flyback diode</b> across the coil takes over the current and limits the spike to ≈ 0.7 V (the relay then drops out a little later).</p>`,
      formeln: `
        <span class="formel">I<sub>coil</sub> = U<sub>coil</sub> / R<sub>coil</sub> &nbsp;&nbsp; (final value)</span>
        <span class="formel">τ = L / R<sub>coil</sub> &nbsp;&nbsp; (pull-in delay)</span>
        <span class="formel">u<sub>spike</sub> = −L · di/dt &nbsp;&nbsp; (at switch-off, very large without flyback diode)</span>
        <span class="formel">P<sub>coil</sub> = U² / R<sub>coil</sub></span>
        <p>In the animation: U = 12 V, R<sub>coil</sub> = 120 Ω, L = 0.1 H → I = 100 mA, τ ≈ 0.83 ms; pull-in at 70 mA, drop-out at 35 mA. <i>Slow motion 300×.</i></p>
        <table>
          <tr><th>Rating</th><th>Meaning</th></tr>
          <tr><td>Rated coil voltage</td><td>e.g. 5 V, 12 V, 24 V (DC) or 230 V (AC)</td></tr>
          <tr><td>Coil resistance</td><td>determines control current and power consumption</td></tr>
          <tr><td>Contact rating</td><td>maximum switching voltage and current, e.g. 250 V AC / 10 A</td></tr>
          <tr><td>Pull-in / drop-out voltage</td><td>e.g. ≤ 75 % or ≥ 10 % of the rated voltage</td></tr>
          <tr><td>Switching time</td><td>typically 5 … 15 ms</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Switching mains voltage</b> with a microcontroller (lamps, pumps, heaters) – safely isolated</li>
          <li><b>Automotive</b>: horn, headlights, starter (large currents with a small switch)</li>
          <li><b>Self-latching</b> and interlocks in control engineering</li>
          <li><b>Switching</b> signals, e.g. delayed loudspeaker switch-on</li>
          <li>Historic: <b>relay computers</b> (Zuse Z3, 1941) and telephone exchanges</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a diode (flyback diode):</b> indispensable, see animation – without it, sparks and a voltage spike.</li>
          <li><b>With a transistor/MOSFET:</b> a microcontroller pin cannot drive the coil (often 30–100 mA) directly – a transistor switches it.</li>
          <li><b>With an LED:</b> an indicator LED with series resistor across the coil shows the switching state.</li>
          <li><b>With a capacitor:</b> across the coil → drop-out delay; an RC circuit (snubber) across the contacts reduces sparks when switching inductive loads.</li>
          <li><b>With an inductor:</b> the relay <i>is</i> an inductor – all laws of inductance (τ = L/R) apply.</li>
        </ul>`,
    },
  },
  trimmer: {
    name: 'Trimmer (trim potentiometer)',
    kurz: 'A small potentiometer for one-off adjustment on the circuit board.',
    sims: [{ titel: 'Adjusting with a screwdriver', beschreibung: 'Together with a fixed resistor, the trimmer sets the current through an LED. Turn the trimmer and watch the wiper move – the fixed resistor prevents too much current at 0 Ω.' }],
    abschnitte: {
      aufbau: `
        <p>A trimmer is a potentiometer in a very small package: a resistive track of <b>carbon film</b> or <b>cermet</b> (ceramic-metal mixture) with a wiper that is moved with a <b>screwdriver</b> – there is no knob. Types: open carbon trimmers (cheap, ±20 %), sealed cermet trimmers (stable) and <b>multi-turn trimmers</b> with 10–25 turns for very fine adjustment.</p>
        <p>In the circuit symbol, only the small slanted line at the arrow distinguishes a trimmer from a rotary potentiometer.</p>`,
      funktion: `
        <p>Electrically a trimmer behaves exactly like a <b>potentiometer</b>: the wiper divides the track into two partial resistances that add up to the nominal value. It is used as a voltage divider (three terminals) or as a variable resistor (two terminals).</p>
        <p>The difference is in how it is used: a trimmer is set once during <b>calibration</b> and then stays put. It is therefore designed for only a few hundred adjustments, whereas a control potentiometer survives tens of thousands of movements.</p>
        <p class="merke">Safety rule: a trimmer must never be the only thing limiting the current. Always put a fixed resistor in series so that nothing burns out in the end position (0 Ω).</p>`,
      formeln: `
        <span class="formel">R₁ + R₂ = R<sub>nom</sub></span>
        <span class="formel">As a voltage divider: U<sub>A</sub> = U<sub>E</sub> · R₂ / (R₁ + R₂)</span>
        <span class="formel">As a series resistor with a fixed resistor: R<sub>tot</sub> = R<sub>fixed</sub> + R<sub>trimmer</sub></span>
        <span class="formel">Resolution of a multi-turn trimmer ≈ R<sub>nom</sub> / (turns · 360°) per degree</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>Nominal resistance</td><td>total value, usually in E3 steps</td><td>100 Ω … 1 MΩ</td></tr>
          <tr><td>Tolerance</td><td>deviation of the nominal value</td><td>±10 … ±20 % (cermet ±10 %)</td></tr>
          <tr><td>Power rating</td><td>maximum power</td><td>0.1 … 0.5 W</td></tr>
          <tr><td>Lifetime</td><td>permitted adjustments</td><td>200 … 1000 cycles</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Calibration</b> of measuring amplifiers, offset and gain</li>
          <li><b>Contrast adjustment</b> on LC displays</li>
          <li>Setting the <b>output voltage</b> of adjustable voltage regulators</li>
          <li><b>Sensitivity</b> of sensor circuits (light barrier, motion detector)</li>
          <li>Calibrating oscillator frequencies and timing circuits</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a fixed resistor:</b> in series it limits the adjustment to a sensible range and protects against the 0 Ω position.</li>
          <li><b>With a voltage regulator (e.g. LM317):</b> the trimmer in the feedback path sets the output voltage.</li>
          <li><b>With an operational amplifier:</b> the trimmer as feedback resistor sets the gain.</li>
          <li><b>With an NTC or LDR:</b> the trimmer sets the switching threshold of a sensor voltage divider.</li>
          <li><b>Relatives:</b> potentiometer (for operating), digital potentiometer (set by a microcontroller).</li>
        </ul>`,
    },
  },

  ntc: {
    name: 'NTC thermistor',
    kurz: 'A resistor that conducts better when warm – the classic temperature sensor.',
    sims: [{ titel: 'Temperature sensor: resistance falls as it gets warmer', beschreibung: 'Move the temperature slider: the resistance of the NTC falls exponentially, the current rises and the voltage across the NTC drops. A microcontroller reads this voltage.' }],
    abschnitte: {
      aufbau: `
        <p>An NTC (<i>negative temperature coefficient</i>) consists of a sintered <b>metal-oxide ceramic</b> (mixtures of manganese, nickel, cobalt or iron oxide) with two contacts. Types: bead (tiny, sealed in glass, very fast), disc, SMD chip, or a probe in a metal housing with a cable.</p>
        <p>The ratings given are the <b>nominal resistance at 25 °C</b> (R<sub>25</sub>, e.g. 10 kΩ) and the <b>B value</b> (material constant, typically 3000–4500 K). In the animation: R<sub>25</sub> = 10 kΩ, B = 3950 K.</p>`,
      funktion: `
        <p>The ceramic contains only few mobile charge carriers. Heat provides the energy to free further charge carriers from their bonds: the hotter the material, the <b>more</b> charge carriers and the <b>lower</b> the resistance. The relation is strongly non-linear (exponential) – 10 K more can almost halve the resistance.</p>
        <p class="merke"><b>Self-heating:</b> the measuring current itself produces heat inside the NTC. That is why small currents are used; otherwise the sensor reads too high. In inrush-current limiters exactly this effect is used on purpose.</p>`,
      formeln: `
        <span class="formel">R(T) = R₂₅ · e<sup>B · (1/T − 1/T₂₅)</sup> &nbsp;&nbsp; (T in kelvin, T₂₅ = 298.15 K)</span>
        <span class="formel">T = 1 / ( 1/T₂₅ + (1/B) · ln(R/R₂₅) ) &nbsp;&nbsp; (temperature from the measured resistance)</span>
        <span class="formel">α = −B / T² &nbsp;&nbsp; (temperature coefficient, ≈ −4 %/K at 25 °C)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>R₂₅</td><td>resistance at 25 °C</td><td>100 Ω … 100 kΩ</td></tr>
          <tr><td>B value</td><td>material constant, sets the steepness</td><td>3000 … 4500 K</td></tr>
          <tr><td>Tolerance</td><td>deviation of R₂₅ or B</td><td>±1 … ±5 %</td></tr>
          <tr><td>Temperature range</td><td>operating range</td><td>−55 … +150 °C</td></tr>
        </table>
        <p class="klein">These are common guide values; for a real circuit the datasheet of the actual type applies.</p>`,
      anwendungen: `
        <ul>
          <li><b>Temperature measurement</b>: 3D printers, heating systems, battery packs, refrigerators</li>
          <li><b>Temperature monitoring</b> and shutdown on overtemperature</li>
          <li><b>Inrush-current limiting</b> in power supplies: high resistance when cold, low when warm</li>
          <li><b>Temperature compensation</b> of circuits whose own values drift with temperature</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a resistor → voltage divider:</b> the usual measuring circuit (see animation). For the best sensitivity, choose the fixed resistor roughly equal to the NTC at the temperature of interest.</li>
          <li><b>With a microcontroller:</b> the divider voltage goes to an ADC input; the temperature is calculated from the resistance by formula or lookup table.</li>
          <li><b>With an operational amplifier:</b> as a comparator – when the temperature crosses a threshold, the output switches (thermostat).</li>
          <li><b>With a capacitor:</b> in parallel with the divider it smooths interference on long sensor cables.</li>
          <li><b>Relatives:</b> PTC thermistor (resistance rises with temperature), thermocouple, semiconductor temperature sensor.</li>
        </ul>`,
    },
  },

ptc: {
    name: 'PTC thermistor',
    kurz: 'A resistor that blocks when it gets warm – a resettable fuse against overcurrent.',
    sims: [{ titel: 'Resettable fuse: it blocks above the switching temperature', beschreibung: 'Raise the temperature. Up to the switching temperature the PTC stays low-resistance; above it, the resistance rises by orders of magnitude and the current collapses.' }],
    abschnitte: {
      aufbau: `
        <p>There are two kinds:</p>
        <ul>
          <li><b>Ceramic PTC</b> made of doped barium titanate. Above the <b>Curie temperature</b> (switching temperature, 60–180 °C depending on type) the resistance rises by several orders of magnitude.</li>
          <li><b>Polymer PTC</b> (PPTC, trade names Multifuse, PolySwitch): plastic filled with carbon particles. When it gets warm the plastic expands, the conducting chains break apart and the resistance jumps up. When it cools down the chains close again: a <b>resettable fuse</b>.</li>
        </ul>
        <p>The ratings given are the <b>hold current</b> (does not trip), the <b>trip current</b> (trips for certain) and the maximum voltage.</p>`,
      funktion: `
        <p>Below the switching temperature the PTC has a low resistance and hardly affects the circuit. If too much current flows, it heats itself (P = I²·R). When it reaches the switching temperature its resistance rises steeply, the current collapses – and exactly this remaining current keeps it warm. The PTC stays in the high-resistance state (“latched”) until the supply is switched off.</p>
        <p class="merke">A PTC does not switch off as quickly as a fuse (typically fractions of a second to seconds) and gets hot while tripped. In return it never has to be replaced.</p>
        <p>Ceramic PTCs are also used as <b>self-regulating heaters</b>: they heat up to the switching temperature and then throttle themselves – overheating is almost impossible.</p>`,
      formeln: `
        <span class="formel">P = I² · R &nbsp;&nbsp; (self-heating, which causes the trip)</span>
        <span class="formel">I<sub>hold</sub> &lt; I &lt; I<sub>trip</sub> &nbsp;&nbsp; (grey zone: tripping possible but not guaranteed)</span>
        <span class="formel">R(T) rises roughly exponentially above T<sub>C</sub></span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical (PPTC)</th></tr>
          <tr><td>I<sub>H</sub> (hold)</td><td>current at which it definitely does not trip</td><td>50 mA … 3 A</td></tr>
          <tr><td>I<sub>T</sub> (trip)</td><td>current at which it definitely trips</td><td>about 2 × I<sub>H</sub></td></tr>
          <tr><td>V<sub>max</sub></td><td>maximum operating voltage</td><td>6 … 60 V</td></tr>
          <tr><td>R<sub>min</sub></td><td>resistance when cold</td><td>0.02 … 7.3 Ω</td></tr>
          <tr><td>Trip time</td><td>at 5 × I<sub>H</sub> (maximum)</td><td>2 … 20 s</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Resettable fuse</b> on USB ports, model railways, battery packs, loudspeakers</li>
          <li><b>Motor protection</b>: built into the winding, it reports overtemperature</li>
          <li><b>Self-regulating heaters</b>: mirror heating, auxiliary heaters, soldering irons</li>
          <li><b>Inrush-current limiting</b> in the degaussing coils of old televisions</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an NTC:</b> exactly the opposite behaviour. An NTC measures temperature, a PTC protects against current.</li>
          <li><b>With a fuse:</b> the PTC resets itself, the fuse trips faster and more reliably. In sensitive equipment both are combined.</li>
          <li><b>With a varistor:</b> PTC against overcurrent, varistor against overvoltage – often together at the mains input.</li>
          <li><b>With a transistor/MOSFET:</b> an electronic current limiter is faster and adjustable, but needs a supply and more parts.</li>
        </ul>`,
    },
  },

  ldr: {
    name: 'LDR (photoresistor)',
    kurz: 'A resistor that conducts in the light – the simplest brightness sensor.',
    sims: [{ titel: 'Twilight switch: resistance falls with light', beschreibung: 'Turn up the brightness: the LDR becomes low-resistance and the voltage across it drops. When it falls below the threshold, a twilight switch turns the lamp off.' }],
    abschnitte: {
      aufbau: `
        <p>An LDR (<i>light dependent resistor</i>) consists of a <b>semiconductor layer</b> – usually cadmium sulfide (CdS) – on a ceramic plate. Two comb-shaped interlocking electrodes enlarge the illuminated area and shorten the path between the contacts; hence the typical meander pattern under the window. A glass or plastic window protects the layer.</p>
        <p class="merke">Cadmium is restricted in the EU by the RoHS directive; new equipment therefore mostly uses <b>photodiodes</b> or <b>phototransistors</b>. For hobby projects and for learning, LDRs are still common.</p>`,
      funktion: `
        <p>When light hits the semiconductor, every photon lifts an electron across the band gap into the conduction band and leaves a hole behind (<b>internal photoelectric effect</b>). More light means more free charge carriers – the resistance falls.</p>
        <p>In the dark it is several hundred kilohms to megohms, in bright light only a few hundred ohms. On a log-log scale the relation is roughly a straight line: R ∝ E<sup>−γ</sup> with γ ≈ 0.5…0.9.</p>
        <p>LDRs are <b>slow</b>: after a change of light they need several milliseconds up to a second. For fast signals (light barrier, remote control) photodiodes are used.</p>`,
      formeln: `
        <span class="formel">R ≈ R₁₀ · (E / 10 lx)<sup>−γ</sup> &nbsp;&nbsp; (E illuminance in lux, γ steepness)</span>
        <span class="formel">Voltage divider: U<sub>A</sub> = U · R<sub>LDR</sub> / (R<sub>V</sub> + R<sub>LDR</sub>)</span>
        <span class="formel">Best sensitivity when R<sub>V</sub> ≈ R<sub>LDR</sub> at the switching threshold</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>Light resistance</td><td>at 10 lx</td><td>5 … 20 kΩ</td></tr>
          <tr><td>Dark resistance</td><td>after a few seconds in the dark</td><td>0.5 … 20 MΩ</td></tr>
          <tr><td>γ (gamma)</td><td>steepness of the characteristic</td><td>0.5 … 0.9</td></tr>
          <tr><td>Response time</td><td>sluggishness on a change of light</td><td>5 ms … 1 s</td></tr>
          <tr><td>Spectrum</td><td>peak sensitivity</td><td>≈ 540 nm (green, similar to the eye)</td></tr>
        </table>
        <p class="klein">Common guide values of widespread CdS types; datasheets of individual manufacturers could not be fetched automatically.</p>`,
      anwendungen: `
        <ul>
          <li><b>Twilight switches</b> for street and garden lighting</li>
          <li><b>Brightness control</b> of displays and night lights</li>
          <li><b>Light barriers</b> and counters (slow processes)</li>
          <li><b>Exposure meters</b> in older cameras</li>
          <li>Line-following robots and learning kits</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a resistor → voltage divider:</b> the standard circuit (see animation). Mounted at the top or the bottom, the direction of the effect is reversed.</li>
          <li><b>With a trimmer:</b> sets the switching threshold of a twilight switch.</li>
          <li><b>With a transistor or relay:</b> switches the lamp when it gets dark.</li>
          <li><b>With an operational amplifier (comparator) or Schmitt trigger:</b> prevents chattering at the switching point.</li>
          <li><b>With a microcontroller:</b> divider voltage to an ADC input.</li>
          <li><b>Relatives:</b> photodiode (fast, linear), phototransistor (more sensitive), solar cell (generates a voltage itself).</li>
        </ul>`,
    },
  },

varistor: {
    name: 'Varistor (VDR)',
    kurz: 'A voltage-dependent resistor that short-circuits overvoltage spikes.',
    sims: [{ titel: 'An overvoltage spike is clipped', beschreibung: 'Trigger a voltage spike and compare: without a varistor it reaches the device in full, with one it is limited to the clamping voltage. <i>Slow motion 20,000×.</i>' }],
    abschnitte: {
      aufbau: `
        <p>A varistor (<i>variable resistor</i>, also MOV = <i>metal oxide varistor</i>) is a disc of sintered <b>zinc oxide</b> with additives, metallised on both sides and usually dipped in lacquer. Inside there are millions of tiny zinc-oxide grains; at every grain boundary sits a thin barrier that acts like two Zener diodes back to back. All grain boundaries together produce the typical symmetrical behaviour.</p>
        <p>The size (e.g. 7, 14 or 20 mm diameter) determines how much energy the varistor can absorb.</p>`,
      funktion: `
        <p>Below the <b>varistor voltage</b> almost no current flows – the varistor is practically not there. If the voltage rises above it, one grain boundary after another breaks down and the current rises extremely steeply: the varistor “clamps” the voltage and dissipates the energy of the disturbance.</p>
        <p>The behaviour is <b>symmetrical</b> (the same for both polarities) and therefore ideal for AC. The characteristic is described by I = k·U<sup>α</sup>; α is between 25 and 50, far beyond an ohmic resistor (α = 1).</p>
        <p class="merke"><b>Wear:</b> every spike it absorbs damages the varistor a little and its leakage current grows. In the end it can become permanently conductive and catch fire – which is why every mains varistor needs a <b>fuse</b> or a thermal disconnector in front of it, as built into surge-protected power strips.</p>`,
      formeln: `
        <span class="formel">I = k · U<sup>α</sup> &nbsp;&nbsp; (α ≈ 25 … 50; for a resistor α = 1)</span>
        <span class="formel">V<sub>N</sub> = varistor voltage, measured at I = 1 mA</span>
        <span class="formel">W = ∫ u · i dt &nbsp;&nbsp; (energy absorbed per pulse, in joules)</span>
        <p>Choice for a 230 V mains: V<sub>N</sub> about 385–470 V, so that the varistor is not stressed by the mains peaks (≈ 325 V) all the time. In the animation: V<sub>N</sub> = 430 V, α = 30.</p>
        <table>
          <tr><th>Rating</th><th>Meaning</th></tr>
          <tr><td>V<sub>N</sub> (1 mA)</td><td>varistor voltage – from here it conducts noticeably</td></tr>
          <tr><td>V<sub>c</sub></td><td>maximum continuous operating voltage (AC or DC)</td></tr>
          <tr><td>V<sub>clamp</sub></td><td>residual voltage during the test pulse, clearly above V<sub>N</sub></td></tr>
          <tr><td>I<sub>max</sub></td><td>surge current capability, tested with the standard 8/20 µs pulse</td></tr>
          <tr><td>W<sub>max</sub></td><td>maximum energy per pulse in joules</td></tr>
        </table>
        <p class="klein">The standard 8/20 µs pulse means 8 µs rise time and 20 µs until it falls to half the value.</p>`,
      anwendungen: `
        <ul>
          <li><b>Surge protection</b> in power strips, power supplies and at equipment inputs</li>
          <li><b>Arc suppression</b> across relay contacts and motor windings</li>
          <li><b>Protection of measuring and data lines</b> (small varistors)</li>
          <li><b>Automotive electronics</b>: protects against spikes on the vehicle supply</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a fuse or PTC:</b> mandatory. The varistor ages and can finally short-circuit; the fuse then disconnects it from the mains.</li>
          <li><b>With an inductor and capacitor:</b> together they form a multi-stage mains filter – the varistor takes the spike, the filter the high-frequency remains.</li>
          <li><b>With a TVS diode:</b> the varistor handles a lot of energy but reacts more slowly and clamps less sharply. The TVS diode is faster and more precise, but more delicate. Often both are combined.</li>
          <li><b>With a relay:</b> on AC a varistor takes the role of the flyback diode.</li>
        </ul>`,
    },
  },

elko: {
    name: 'Electrolytic capacitor',
    kurz: 'A large, polarised capacitor – it smooths power supplies and buffers energy.',
    sims: [{ titel: 'Smoothing capacitor in a power supply: waves become DC', beschreibung: 'The rectifier delivers a pulsating voltage. The capacitor fills the gaps – the larger its capacitance and the smaller the load current, the smoother the voltage. Without it the full ripple remains.' }],
    abschnitte: {
      aufbau: `
        <p>An aluminium electrolytic capacitor consists of two <b>aluminium foils</b> with a paper soaked in <b>electrolyte</b> wound between them. The actual insulating layer is the extremely thin <b>aluminium oxide layer</b> on the anode foil, created electrochemically and only a fraction of a micrometre thick. Because the anode foil is roughened (etched), its real area is many times its geometric area – hence the large capacitance values.</p>
        <p>The winding sits in an aluminium can with a rubber seal and has a stamped <b>pressure relief vent</b> (a cross or Y) on top so that it opens in a controlled way instead of bursting.</p>
        <p>Relatives: <b>tantalum capacitor</b> (smaller, more stable, but sensitive to overvoltage) and <b>polymer capacitor</b> (very low ESR, long life).</p>`,
      funktion: `
        <p>Electrically it is a capacitor: Q = C · U. What is special is the <b>polarity</b> – the oxide layer only forms when the positive terminal is at the anode. Connected the wrong way round, the layer is broken down, a growing current flows, the electrolyte evaporates and the can opens at the vent.</p>
        <p>Three properties set it apart from a ceramic capacitor:</p>
        <ul>
          <li><b>ESR</b> (equivalent series resistance): the electrolyte does not conduct perfectly. Charging and discharging produce heat – which is why smoothing capacitors age in warm power supplies.</li>
          <li><b>Leakage current</b>: a small current flows continuously through the oxide layer.</li>
          <li><b>Lifetime</b>: the electrolyte dries out. As a rule of thumb the lifetime doubles for every 10 K lower temperature.</li>
        </ul>`,
      formeln: `
        <span class="formel">Q = C · U &nbsp;&nbsp;·&nbsp;&nbsp; W = ½ · C · U²</span>
        <span class="formel">Ripple after the rectifier: U<sub>pp</sub> ≈ I<sub>load</sub> / (f · C) &nbsp;&nbsp; (f = 100 Hz for full-wave rectification on a 50 Hz mains)</span>
        <span class="formel">P<sub>loss</sub> = I<sub>rms</sub>² · ESR &nbsp;&nbsp; (heating by the ripple current)</span>
        <span class="formel">Lifetime: L = L₀ · 2<sup>(T₀ − T)/10 K</sup> &nbsp;&nbsp; (10 K rule)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>Capacitance</td><td>tolerance usually wide</td><td>1 µF … 100 mF, ±20 %</td></tr>
          <tr><td>Rated voltage</td><td>never exceed, plan 20 % headroom</td><td>6.3 … 450 V</td></tr>
          <tr><td>ESR</td><td>internal resistance at 100 kHz</td><td>a few mΩ … a few Ω</td></tr>
          <tr><td>Ripple current</td><td>permitted ripple current</td><td>mA … several A</td></tr>
          <tr><td>Lifetime</td><td>at maximum temperature</td><td>1000 … 10,000 h at 105 °C</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Smoothing</b> after the rectifier in a power supply</li>
          <li><b>Buffering</b> short current peaks (motor start, camera flash, audio amplifier)</li>
          <li><b>Coupling capacitor</b> in audio circuits (bipolar types)</li>
          <li><b>Decoupling</b> at voltage regulators and switching regulators</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With rectifier diodes:</b> together the classic power supply – the diodes charge the capacitor at the peaks, it supplies the load in between (see animation).</li>
          <li><b>With a ceramic capacitor:</b> the electrolytic buffers slow, large load changes, while the small ceramic capacitor in parallel catches fast spikes for which the electrolytic is too slow because of its ESR.</li>
          <li><b>With a resistor:</b> a bleeder resistor discharges large capacitors after switch-off – charged power-supply capacitors are dangerous.</li>
          <li><b>With a voltage regulator:</b> capacitors at the input and output keep the regulator stable.</li>
          <li><b>Relatives:</b> supercapacitor (even larger capacitance), film capacitor (low loss, not polarised).</li>
        </ul>`,
    },
  },

drehkondensator: {
    name: 'Variable capacitor',
    kurz: 'A capacitor you can adjust by hand – this is how you tune a radio to a station.',
    sims: [{ titel: 'Choosing a station: tuning the resonant circuit', beschreibung: 'Turn the knob: the capacitance changes and the resonant frequency moves. When it hits a station’s frequency, that station becomes loud – the others stay quiet.' }],
    abschnitte: {
      aufbau: `
        <p>A variable capacitor consists of two interleaved plate packs: the fixed <b>stator</b> and the rotating <b>rotor</b> on a shaft. The dielectric is <b>air</b> (classic radios, low loss) or a thin <b>plastic film</b> (small pocket radios). Turning the shaft makes the rotor plates mesh more or less deeply between the stator plates – the effective area and therefore the capacitance change.</p>
        <p>The rotor plates are often cut in a crescent shape so that the frequency is spread evenly across the dial. Multi-gang types have several packs on one shaft to tune the receiving and oscillator circuits together. Small versions for one-off adjustment are called <b>trimmer capacitors</b>.</p>`,
      funktion: `
        <p>The capacitance of a parallel-plate capacitor grows with the overlapping area: C = ε₀ · ε<sub>r</sub> · A / d. In a variable capacitor the plate spacing stays the same and only the area changes – so C changes almost linearly with the angle.</p>
        <p>Together with a coil the variable capacitor forms a <b>resonant circuit</b>. Its resonant frequency f₀ = 1/(2π·√(L·C)) shifts as you turn it: only the station whose frequency is currently matched produces a large voltage in the circuit – all others are suppressed. That is exactly what <b>tuning</b> a radio means.</p>
        <p class="merke">Because frequency follows 1/√C, a capacitance range of 1:30 gives a frequency range of only about 1:5.5 – just right for the medium-wave band.</p>`,
      formeln: `
        <span class="formel">C = ε₀ · ε<sub>r</sub> · (n − 1) · A / d &nbsp;&nbsp; (n = number of plates)</span>
        <span class="formel">f₀ = 1 / (2π · √(L · C)) &nbsp;&nbsp; (resonance with the antenna coil)</span>
        <span class="formel">Frequency ratio = √(C<sub>max</sub> / C<sub>min</sub>)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>C<sub>min</sub> … C<sub>max</sub></td><td>adjustment range</td><td>3 … 500 pF</td></tr>
          <tr><td>Angle</td><td>mechanical range</td><td>180°</td></tr>
          <tr><td>Quality factor</td><td>losses (air better than film)</td><td>high for air types</td></tr>
          <tr><td>Voltage rating</td><td>set by the plate spacing</td><td>a few hundred volts</td></tr>
        </table>
        <p class="klein">Guide values of common broadcast tuning capacitors; individual types differ.</p>`,
      anwendungen: `
        <ul>
          <li><b>Station selection</b> in radios (medium wave, short wave, FM)</li>
          <li><b>Antenna matching</b> in amateur radio (antenna tuner)</li>
          <li><b>Alignment</b> of filters and oscillators (trimmer capacitor)</li>
          <li><b>Measurement</b>: adjustable capacitance standards</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a coil → resonant circuit:</b> the actual application, see the animation. The coil sets the band, the capacitor the fine selection.</li>
          <li><b>With a diode:</b> a resonant circuit plus a diode makes a crystal radio that works without any power supply.</li>
          <li><b>With a transistor:</b> the tuned circuit sits at the input or in the feedback path of an amplifier or oscillator.</li>
          <li><b>Relatives:</b> varicap diode – the same job, but tuned electronically by a voltage instead of mechanically.</li>
        </ul>`,
    },
  },

superkondensator: {
    name: 'Supercapacitor',
    kurz: 'A capacitor with enormous capacitance – charges in seconds and bridges power cuts.',
    sims: [{ titel: 'Charging, buffering and bridging', beschreibung: 'Charge the supercapacitor and then switch the supply off: it keeps the load running, but its voltage falls steadily. Below the minimum voltage the device switches off.' }],
    abschnitte: {
      aufbau: `
        <p>A supercapacitor (also double-layer capacitor, supercap or Goldcap) has no insulating layer in the classic sense. Its electrodes are made of <b>activated carbon</b> with an enormous internal surface – one gram can have more than 1000 m². Between the electrodes sits a porous separator soaked in <b>electrolyte</b>.</p>
        <p>When a voltage is applied, a <b>double layer</b> of ions only a few molecules thick forms on each electrode surface. This tiny thickness together with the huge area gives capacitances from farads to thousands of farads – a million times more than a ceramic capacitor.</p>
        <p>Because a single cell only tolerates about 2.5–2.7 V, types rated 5.5 V contain <b>two cells in series</b>. That is why the symbol often shows two capacitors.</p>`,
      funktion: `
        <p>The same laws apply as for any capacitor: Q = C·U and W = ½·C·U². Two things are different:</p>
        <ul>
          <li><b>Voltage while discharging:</b> a battery holds its voltage almost constant for a long time, a supercapacitor does not – its voltage falls linearly with the charge taken out. Devices behind it therefore usually need a voltage converter.</li>
          <li><b>Only half the energy is usable:</b> discharging from U to U/2 already releases 75 % of the stored energy. Below that many circuits stop working.</li>
        </ul>
        <p>Compared with a battery it offers very many charge and discharge cycles (hundreds of thousands instead of a few hundred) and high power in a short time. In return it stores much less energy per gram and <b>loses its charge</b> through leakage within days or weeks.</p>`,
      formeln: `
        <span class="formel">W = ½ · C · U² &nbsp;&nbsp; (energy; 1 F at 5 V ≈ 12.5 J)</span>
        <span class="formel">Usable energy from U₁ to U₂: W = ½ · C · (U₁² − U₂²)</span>
        <span class="formel">t = C · (U₁ − U₂) / I &nbsp;&nbsp; (bridging time at constant current)</span>
        <span class="formel">In series: U<sub>tot</sub> = n · U<sub>cell</sub>, C<sub>tot</sub> = C / n</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>Capacitance</td><td>often with a wide tolerance</td><td>0.1 F … 3000 F</td></tr>
          <tr><td>Cell voltage</td><td>never exceed</td><td>2.5 … 2.7 V (aqueous 2.1 … 2.3 V)</td></tr>
          <tr><td>ESR</td><td>internal resistance, limits the current</td><td>below 1 mΩ … 100 Ω</td></tr>
          <tr><td>Leakage current</td><td>self-discharge</td><td>µA … mA</td></tr>
          <tr><td>Cycles</td><td>charge/discharge cycles</td><td>&gt; 100,000</td></tr>
        </table>
        <p class="klein">Guide values; for a specific type the datasheet applies.</p>`,
      anwendungen: `
        <ul>
          <li><b>Data retention</b> during a power cut: clock, memory, meter readings</li>
          <li><b>Buffering</b> short load peaks, for example when a radio module transmits</li>
          <li><b>Recovering braking energy</b> in buses, trains and cranes</li>
          <li><b>Starting aid</b> for motors and cold starting of vehicles</li>
          <li><b>Camera flashes</b> and tools that need a lot of power for a short time</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a resistor:</b> limits the charging current. An empty supercapacitor acts like a short circuit – without limiting, the supply collapses.</li>
          <li><b>With a diode:</b> prevents the charged capacitor from feeding back into a supply that has been switched off.</li>
          <li><b>With a voltage converter:</b> needed so that the falling voltage still gives a stable supply voltage.</li>
          <li><b>With balancing resistors:</b> with several cells in series they make sure no cell is overcharged.</li>
          <li><b>With a battery:</b> the battery supplies the steady power, the supercapacitor the peaks – together they spare the battery.</li>
        </ul>`,
    },
  },

transformator: {
    name: 'Transformer',
    kurz: 'Two coupled coils on one core – they convert alternating voltages and separate circuits.',
    sims: [{ titel: 'Stepping voltage up or down', beschreibung: 'Change the numbers of turns and see how voltage and current on the secondary side react in opposite ways. The power stays the same, apart from the losses. <i>Slow motion 100×.</i>' }],
    abschnitte: {
      aufbau: `
        <p>A transformer consists of two (or more) <b>windings</b> on a common <b>iron core</b>. The <b>primary winding</b> is fed, and the converted voltage appears on the <b>secondary winding</b>. The core is made of thin sheets insulated from each other (usually stacked in E and I shapes) or of a toroid; the laminations suppress <b>eddy currents</b>.</p>
        <table>
          <tr><th>Type</th><th>Properties</th></tr>
          <tr><td>EI core</td><td>cheap, widespread, some stray field</td></tr>
          <tr><td>Toroidal core</td><td>compact, quiet, little stray field, high inrush current</td></tr>
          <tr><td>Ferrite core</td><td>for switch-mode supplies at 20–200 kHz, therefore very small</td></tr>
          <tr><td>Isolating transformer</td><td>ratio 1:1, used purely for safety</td></tr>
        </table>`,
      funktion: `
        <p>An alternating current in the primary winding creates a changing magnetic field in the core. This field also passes through the secondary winding and <b>induces</b> a voltage there. What matters is the ratio of the numbers of turns: twice as many turns mean twice the voltage – but only half the current, because the power stays the same apart from losses.</p>
        <p class="merke">A transformer only works with <b>alternating voltage</b>. With direct voltage the magnetic field does not change, nothing is induced, and the primary winding acts only as a small resistor – it burns out.</p>
        <p>Because primary and secondary have <b>no conductive connection</b>, a transformer isolates the circuits galvanically. That is why classic power supplies are safe.</p>
        <p>Losses come from the wire resistance (copper losses), from magnetising and eddy currents (iron losses) and from the stray field. Mains transformers reach 80–95 %, large distribution transformers over 99 %.</p>`,
      formeln: `
        <span class="formel">U₂ / U₁ = N₂ / N₁ &nbsp;&nbsp; (voltage ratio)</span>
        <span class="formel">I₂ / I₁ = N₁ / N₂ &nbsp;&nbsp; (current ratio – the other way round)</span>
        <span class="formel">P₁ ≈ P₂ &nbsp;&nbsp; (ideal; in reality P₂ = η · P₁)</span>
        <span class="formel">Impedance ratio: R₁ = (N₁/N₂)² · R₂</span>
        <span class="formel">U<sub>rms</sub> ≈ 4.44 · f · N · A · B̂ &nbsp;&nbsp; (transformer equation)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th></tr>
          <tr><td>Rated power</td><td>in VA (apparent power)</td></tr>
          <tr><td>Turns ratio</td><td>N₁ : N₂, e.g. 230 V : 12 V</td></tr>
          <tr><td>No-load voltage</td><td>higher than the rated voltage when unloaded</td></tr>
          <tr><td>Short-circuit voltage</td><td>a measure of the internal resistance</td></tr>
          <tr><td>Safety class</td><td>e.g. “safety isolating” for toys and medical equipment</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Power supplies</b>: 230 V down to a safe low voltage</li>
          <li><b>The grid</b>: high voltage for transport, low voltage at the consumer</li>
          <li><b>Galvanic isolation</b> in medical equipment and when working on mains devices</li>
          <li><b>Matching</b> loudspeakers, antennas and valve amplifiers (impedance conversion)</li>
          <li><b>Instrument transformers</b>: current and voltage transformers in power engineering</li>
          <li><b>Ignition transformer</b>, welding transformer, induction hob</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With diodes and an electrolytic capacitor:</b> the classic power supply – transformer, rectifier, smoothing capacitor.</li>
          <li><b>With a fuse:</b> always needed on the primary side; a shorted turn would otherwise draw very high currents.</li>
          <li><b>With a switch or relay:</b> when a toroidal transformer is switched on, a multiple of the rated current flows briefly – hence inrush-current limiters (NTC).</li>
          <li><b>With a MOSFET and a ferrite core:</b> a switch-mode power supply; the high frequency makes the core tiny.</li>
          <li><b>Relatives:</b> inductor (one winding), signal transformer, optocoupler (isolation without a magnetic field).</li>
        </ul>`,
    },
  },

drossel: {
    name: 'Choke and ferrite',
    kurz: 'Coils against interference: they let direct current through and slow down high-frequency noise.',
    sims: [{ titel: 'Catching interference: how a filter works', beschreibung: 'On the left a useful signal with interference on top, on the right the filtered result. Switch the choke and the capacitor in and change the interference frequency: the higher it is, the more strongly it is attenuated.' }],
    abschnitte: {
      aufbau: `
        <p>A <b>choke</b> is a coil whose job is not storing but <b>slowing down</b> currents. Common forms:</p>
        <table>
          <tr><th>Type</th><th>Use</th></tr>
          <tr><td>Axial choke (looks like a resistor with colour bands)</td><td>simple suppression, µH range</td></tr>
          <tr><td>SMD choke</td><td>on circuit boards, next to every switching regulator</td></tr>
          <tr><td>Storage choke with powder core</td><td>switch-mode supplies, handles high currents without saturating</td></tr>
          <tr><td>Common-mode choke</td><td>mains filter: two windings wound in opposite directions on one toroid</td></tr>
          <tr><td>Clip-on ferrite / ferrite ring</td><td>simply clamped around a cable</td></tr>
        </table>
        <p><b>Ferrite</b> is a ceramic material of iron oxide with zinc, manganese or nickel. It conducts the magnetic field well but hardly conducts electric current – so there are almost no eddy currents and it still works at many megahertz.</p>`,
      funktion: `
        <p>The reactance of a coil grows with frequency: X<sub>L</sub> = 2π·f·L. For direct current the choke is almost just a piece of wire, for interference at 10 MHz it is a large resistance. That is how it lets the wanted signal through and holds the interference back.</p>
        <p>A <b>clip-on ferrite</b> on a cable works slightly differently: the outgoing and returning conductors both pass through the ring. Their fields cancel as long as the current flows out and back properly (<b>differential mode</b>). Interference currents running on all wires at the same time (<b>common mode</b>, typical when a cable acts as an antenna) do create a field in the ferrite and are damped. The common-mode choke works the same way.</p>
        <p class="merke">At high frequencies ferrite behaves more and more like a <b>resistor</b>: it turns the interference energy into heat instead of merely reflecting it. That is why manufacturers quote the <b>impedance at 100 MHz</b>.</p>`,
      formeln: `
        <span class="formel">X<sub>L</sub> = 2π · f · L &nbsp;&nbsp; (reactance)</span>
        <span class="formel">LC low-pass: f<sub>c</sub> = 1 / (2π · √(L · C))</span>
        <span class="formel">a = 20 · log₁₀(U<sub>in</sub> / U<sub>out</sub>) dB &nbsp;&nbsp; (attenuation in decibels)</span>
        <span class="formel">Saturation: B = µ · N · I / l &nbsp;&nbsp; – too much current makes the core useless</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>Inductance</td><td>measured at a low frequency</td><td>1 µH … 10 mH</td></tr>
          <tr><td>Rated current</td><td>continuous current without overheating</td><td>0.1 … 20 A</td></tr>
          <tr><td>Saturation current</td><td>above it L collapses</td><td>usually a little above the rated current</td></tr>
          <tr><td>R<sub>DC</sub></td><td>wire resistance, causes losses</td><td>mΩ … a few Ω</td></tr>
          <tr><td>Impedance at 100 MHz</td><td>the key figure for ferrite cores</td><td>50 … 600 Ω</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Suppression</b> of power supplies, monitor cables, USB and data lines</li>
          <li><b>Storage choke</b> in buck and boost regulators</li>
          <li><b>Mains filters</b> (common-mode choke plus capacitors) in almost every device</li>
          <li><b>Smoothing</b> after rectifiers (LC filter)</li>
          <li><b>Radio interference suppression</b> of motors and ignition systems</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a capacitor → LC filter:</b> the choke holds the interference back, the capacitor diverts it to ground. Only together do they give strong attenuation (see animation).</li>
          <li><b>With a MOSFET and a diode:</b> storage choke in a buck or boost converter.</li>
          <li><b>With a varistor and a fuse:</b> together the typical mains input of a device.</li>
          <li><b>With a transformer:</b> both use the same effect; the transformer transfers energy, the choke holds it back.</li>
          <li><b>Watch saturation:</b> with large direct currents a ferrite core loses its effect – then only a bigger core or an air gap helps.</li>
        </ul>`,
    },
  },

quarz: {
    name: 'Quartz crystal',
    kurz: 'A crystal that oscillates extremely accurately – the clock of every watch and every computer.',
    sims: [{ titel: 'Resonance and the seconds tick', beschreibung: 'Tune the drive to the crystal’s natural frequency: only very close to it does it oscillate strongly – that is its high quality factor. On the right a chain of flip-flops divides the clock down to one second.' }],
    abschnitte: {
      aufbau: `
        <p>Inside sits a thin, precisely ground <b>quartz blank</b> (silicon dioxide) between two evaporated electrodes, suspended on springy holders. The whole thing is sealed in a metal can, often in a vacuum so that air does not damp the oscillation.</p>
        <p>The <b>cut</b> of the crystal determines how strongly the frequency depends on temperature. The common <b>AT cut</b> is very stable over a wide range. <b>Watch crystals</b> at 32,768 Hz are shaped as a tiny tuning fork and sit in a cylinder 2 mm across.</p>
        <p>Why 32,768 Hz? That is 2<sup>15</sup>. Halved fifteen times it gives exactly one tick per second – with simple divider stages.</p>`,
      funktion: `
        <p>Quartz is <b>piezoelectric</b>: pressure creates a voltage, and conversely an applied voltage deforms the crystal. Apply an alternating voltage and the blank starts to vibrate – especially strongly at its mechanical natural frequency.</p>
        <p>Electrically the crystal therefore behaves like a resonant circuit made of a very large inductance, a tiny capacitance and a small resistance. What matters is its <b>quality factor Q</b>: it is between 10,000 and over 1,000,000, whereas a good LC circuit reaches about 100. That is why the frequency is so stable that component tolerances hardly matter.</p>
        <p>There are two closely spaced frequencies: the <b>series resonance</b> f<sub>s</sub> (lowest impedance) and, a few parts per thousand above it, the <b>parallel resonance</b> f<sub>p</sub>. Depending on the circuit the crystal works at one or the other; that is why datasheets specify a <b>load capacitance</b>, usually 12.5 or 18 pF.</p>`,
      formeln: `
        <span class="formel">f = 1 / (2π · √(L · C)) &nbsp;&nbsp; (equivalent circuit with a very large L)</span>
        <span class="formel">Q = 2π · f · L / R &nbsp;&nbsp; (quality factor, 10⁴ … 10⁶ for crystals)</span>
        <span class="formel">Accuracy: Δf/f in ppm &nbsp;&nbsp; (1 ppm ≈ 2.6 seconds error per month)</span>
        <span class="formel">Watch crystal: 32,768 Hz = 2¹⁵ → 15 divider stages give 1 Hz</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>Nominal frequency</td><td>printed on the can</td><td>32.768 kHz … 50 MHz</td></tr>
          <tr><td>Tolerance</td><td>deviation at 25 °C</td><td>±10 … ±50 ppm</td></tr>
          <tr><td>Load capacitance C<sub>L</sub></td><td>what the crystal is trimmed for</td><td>12.5 … 20 pF</td></tr>
          <tr><td>Temperature behaviour</td><td>watch crystal: a parabola around ≈ 25 °C</td><td>≈ −0.035 ppm/K²</td></tr>
          <tr><td>Ageing</td><td>drift over the years</td><td>±3 … ±5 ppm in the first year</td></tr>
        </table>
        <p class="klein">Common guide values; individual types differ.</p>`,
      anwendungen: `
        <ul>
          <li><b>Clocks</b>, from a wristwatch to the fallback of a radio-controlled clock</li>
          <li><b>Clock signal</b> for microcontrollers, processors and memory</li>
          <li><b>Radio</b>: stable transmit and receive frequencies</li>
          <li><b>Measurement</b>: time and frequency standards</li>
          <li><b>Quartz microbalances</b>: a deposited layer detunes the crystal measurably</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With two capacitors and an amplifier:</b> the Pierce circuit built into almost every microcontroller. The two load capacitors (often 22 pF) pull the frequency to the datasheet value.</li>
          <li><b>With divider stages (flip-flops):</b> 32,768 Hz halved fifteen times leaves the one-second tick.</li>
          <li><b>With a varicap diode:</b> gives an oscillator that can be tuned within small limits (VCXO).</li>
          <li><b>With a heater or temperature compensation:</b> turns a simple crystal into a high-precision reference (TCXO, OCXO).</li>
          <li><b>Relatives:</b> ceramic resonator (cheaper, less accurate), LC circuit (much less accurate), atomic clock (much more accurate).</li>
        </ul>`,
    },
  },

sicherung: {
    name: 'Fuse',
    kurz: 'A thin wire that sacrifices itself: on overcurrent it melts and breaks the circuit.',
    sims: [{ titel: 'Overcurrent: when the fuse blows', beschreibung: 'Raise the current above the rated value of 1 A. The fuse wire heats up; the larger the overcurrent, the faster it melts. Fast and time-lag types behave very differently.' }],
    abschnitte: {
      aufbau: `
        <p>The classic <b>cartridge fuse</b> is a glass tube of 5 × 20 mm with two metal caps; between them runs the <b>fuse wire</b> made of a thin alloy. Time-lag types also contain a small spring or a solder bead that only breaks the wire after a longer overload.</p>
        <table>
          <tr><th>Type</th><th>Use</th></tr>
          <tr><td>Cartridge fuse 5 × 20 mm (glass or ceramic)</td><td>appliances, power supplies; ceramic for higher breaking capacity</td></tr>
          <tr><td>SMD fuse</td><td>on circuit boards, often only a few hundred milliamps</td></tr>
          <tr><td>Automotive blade fuse</td><td>vehicles, colour-coded by current</td></tr>
          <tr><td>Circuit breaker</td><td>house wiring, can be switched back on</td></tr>
          <tr><td>PTC (resettable)</td><td>electronic alternative, see the component “PTC thermistor”</td></tr>
        </table>
        <p>Printed on it are the rated current, the rated voltage and the <b>characteristic</b>: <b>F</b> (<i>fast</i>), <b>T</b> (<i>time lag</i>), plus M, FF and TT for very fast or very slow types.</p>`,
      funktion: `
        <p>The fuse wire is deliberately the thinnest point of the circuit. When current flows it heats up with P = I²·R. At the rated current it can still give off that heat; on overload the temperature rises to the melting point – the wire breaks, a short arc forms and goes out.</p>
        <p>Important: a fuse does <b>not</b> blow exactly at its rated current. Typically it carries the rated current indefinitely, blows within minutes at 1.5 times and within milliseconds at several times that value. The bigger the overcurrent, the faster – this relation is the <b>trip curve</b>.</p>
        <p>Two more ratings matter:</p>
        <ul>
          <li><b>I²t value</b>: a measure of the energy let through. Sensitive semiconductors need a fuse with a low I²t.</li>
          <li><b>Breaking capacity</b>: the largest short-circuit current the fuse can interrupt safely without bursting. Glass handles less than ceramic filled with sand.</li>
        </ul>
        <p class="merke">Never replace a fuse with a “stronger” one or bridge it. It does not protect the device, it prevents fires – it has to match the wiring, not the wish for peace and quiet.</p>`,
      formeln: `
        <span class="formel">P = I² · R &nbsp;&nbsp; (heating of the fuse wire)</span>
        <span class="formel">I²t = ∫ i² dt &nbsp;&nbsp; (energy let through until it clears)</span>
        <span class="formel">Rule of thumb: trip time ~ 1 / (I/I<sub>N</sub>)² &nbsp;&nbsp; – twice the current, about a quarter of the time</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>Rated current I<sub>N</sub></td><td>continuous current without blowing</td><td>32 mA … 20 A</td></tr>
          <tr><td>Rated voltage</td><td>up to here the arc is extinguished safely</td><td>250 V (cartridge fuse)</td></tr>
          <tr><td>Characteristic</td><td>F = fast, T = time lag</td><td>T for transformers and motors</td></tr>
          <tr><td>Breaking capacity</td><td>largest short-circuit current it can handle</td><td>35 A … 1500 A</td></tr>
          <tr><td>I²t</td><td>let-through energy</td><td>A²s, given in the datasheet</td></tr>
        </table>
        <p class="klein">Guide values; the exact figure is in the manufacturer’s datasheet.</p>`,
      anwendungen: `
        <ul>
          <li><b>Mains input</b> of every appliance, right behind the plug</li>
          <li><b>Protecting individual sections</b> on a circuit board</li>
          <li><b>Vehicles</b>: a fuse box with one fuse per circuit</li>
          <li><b>House wiring</b>: circuit breakers protect the cables in the wall</li>
          <li><b>Protecting varistors and batteries</b>, which become low-resistance when they fail</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a varistor:</b> a mandatory pair at the mains input – the varistor catches spikes, the fuse disconnects it when it finally becomes conductive.</li>
          <li><b>With a transformer:</b> at switch-on a multiple of the rated current flows briefly, so a <b>time-lag</b> fuse belongs here.</li>
          <li><b>With an electrolytic capacitor:</b> large capacitors also cause current peaks at switch-on; an NTC as an inrush limiter takes the load off the fuse.</li>
          <li><b>With a PTC:</b> the resettable variant for low voltage; the melting fuse stays where fire protection really matters.</li>
          <li><b>With a diode:</b> a diode as reverse-polarity protection together with the fuse – with the wrong polarity the fuse is sacrificed on purpose.</li>
        </ul>`,
    },
  },

schottky: {
    name: 'Schottky diode',
    kurz: 'A diode with half the forward voltage and a very short switching time.',
    sims: [{ titel: 'Schottky versus silicon diode', beschreibung: 'The Schottky hangs on an adjustable source through a series resistor. It conducts from about 0.3 V – a silicon diode on the same source only from 0.7 V. The difference is real money in power loss.' }],
    abschnitte: {
      aufbau: `
        <p>Instead of a PN junction, the Schottky diode has a <b>metal-semiconductor junction</b>: a metal layer (platinum, molybdenum, chromium) is deposited on lightly doped N silicon. At this boundary the <b>Schottky barrier</b> forms, which acts like a diode.</p>
        <p>In the circuit symbol the cathode bar carries small S-shaped hooks. Common types: 1N5817 to 1N5819 (1 A), BAT41/BAT54 (small signal), SB560 (5 A); power supplies often use dual Schottky diodes in a TO-220 package.</p>`,
      funktion: `
        <p>At a metal-semiconductor junction only <b>electrons</b> carry the current – there are no holes that would first have to be cleared out. This gives the two decisive advantages:</p>
        <ul>
          <li><b>Low forward voltage:</b> 0.2–0.4 V instead of 0.7 V. At 3 A that saves roughly 1 W of power.</li>
          <li><b>Very fast turn-off:</b> there is practically no reverse recovery time, because no charge carriers are stored. That makes it suitable for switching regulators at 100 kHz and more, where a normal diode would get hot.</li>
        </ul>
        <p class="merke">Drawbacks: the reverse voltage is limited (usually 20–100 V), and the <b>reverse current is much larger</b> than in silicon diodes – it rises steeply with temperature. When hot this can run away thermally.</p>`,
      formeln: `
        <span class="formel">I = I<sub>S</sub> · (e<sup>U/(n·U<sub>T</sub>)</sup> − 1) &nbsp;&nbsp; (as for any diode, but I<sub>S</sub> is much larger)</span>
        <span class="formel">P<sub>V</sub> = U<sub>F</sub> · I &nbsp;&nbsp; (power loss – half the U<sub>F</sub> almost halves it)</span>
        <span class="formel">Efficiency gain ≈ (0.7 V − 0.35 V) / U<sub>out</sub></span>
        <table>
          <tr><th>Rating</th><th>Schottky</th><th>Silicon PN</th></tr>
          <tr><td>V<sub>F</sub> at 1 A</td><td>0.3 … 0.6 V</td><td>0.8 … 1.1 V</td></tr>
          <tr><td>V<sub>RRM</sub></td><td>20 … 200 V</td><td>up to 1000 V</td></tr>
          <tr><td>Reverse recovery t<sub>rr</sub></td><td>&lt; 10 ns (practically zero)</td><td>2 … 3000 ns</td></tr>
          <tr><td>Reverse current</td><td>µA … mA</td><td>nA … µA</td></tr>
        </table>
        <p class="klein">Guide values; the animation shows a Schottky with V_F ≈ 0.3 V compared with a silicon diode.</p>`,
      anwendungen: `
        <ul>
          <li><b>Rectifiers in switch-mode supplies</b> and buck converters</li>
          <li><b>Flyback diode</b> for fast-switching loads</li>
          <li><b>Reverse-polarity protection</b> with little voltage loss</li>
          <li><b>Solar panels</b>: bypass and blocking diodes</li>
          <li><b>Signal rectification</b> up into the gigahertz range (detector diodes)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an inductor and a MOSFET:</b> the trio in a buck converter. The Schottky takes over the current in the off phase – fast and with low loss.</li>
          <li><b>With a silicon diode:</b> a direct comparison in the animation. At high reverse voltages the silicon diode remains the first choice.</li>
          <li><b>With an electrolytic capacitor:</b> in switch-mode supplies the two form the output stage.</li>
          <li><b>With a heatsink:</b> because of the temperature-dependent reverse current, a power Schottky needs good cooling.</li>
          <li><b>Relatives:</b> silicon diode, fast-recovery diode, synchronous rectifier made of MOSFETs (even lower loss).</li>
        </ul>`,
    },
  },

brueckengleichrichter: {
    name: 'Bridge rectifier',
    kurz: 'Four diodes in a square: they turn alternating voltage into direct voltage – both half-waves are used.',
    sims: [{ titel: 'Turning AC into DC', beschreibung: 'Watch which pair of diodes is conducting (it lights up). Switch in the smoothing capacitor and see how the humps become an almost flat direct voltage. <i>Slow motion 25×.</i>' }],
    abschnitte: {
      aufbau: `
        <p>A bridge rectifier (after Leo Graetz also called a <b>Graetz bridge</b>) consists of <b>four diodes</b> connected in a square. Two opposite corners are the AC inputs (~), the other two deliver plus and minus.</p>
        <p>It comes as four separate diodes or as a ready-made block with four terminals – in a round, flat or square package with a hole for a screw on a heatsink. Type numbers such as <b>B250C1500</b> state the reverse voltage (250 V AC) and the current (1500 mA).</p>`,
      funktion: `
        <p>In each half-wave exactly <b>two opposite diodes</b> conduct while the other two block. The current through the load therefore always flows in the same direction – even though the input voltage changes polarity. A sine wave thus becomes a series of positive humps: a <b>pulsating direct voltage</b> at twice the mains frequency, that is 100 Hz on a 50 Hz grid.</p>
        <p>The price: the current always passes through <b>two</b> diodes in series, so about 1.4 V is lost. At low voltages that matters – there one uses Schottky diodes or a synchronous rectifier.</p>
        <p class="merke">Only a <b>smoothing capacitor</b> turns this into a usable direct voltage: it charges to the peak value (U<sub>rms</sub> · √2 − 1.4 V) and bridges the gaps. Without it the voltage drops all the way to zero between the humps.</p>`,
      formeln: `
        <span class="formel">U<sub>out</sub> ≈ U<sub>rms</sub> · √2 − 1.4 V &nbsp;&nbsp; (no load, with smoothing capacitor)</span>
        <span class="formel">f<sub>ripple</sub> = 2 · f<sub>mains</sub> &nbsp;&nbsp; (100 Hz at 50 Hz)</span>
        <span class="formel">U<sub>pp</sub> ≈ I<sub>load</sub> / (f<sub>ripple</sub> · C)</span>
        <span class="formel">P<sub>diodes</sub> ≈ 2 · U<sub>F</sub> · I<sub>load</sub></span>
        <table>
          <tr><th>Rating</th><th>Meaning</th></tr>
          <tr><td>V<sub>RRM</sub> per diode</td><td>at least 1.5 times the peak value</td></tr>
          <tr><td>I<sub>F(AV)</sub></td><td>average continuous current</td></tr>
          <tr><td>I<sub>FSM</sub></td><td>surge current when charging the capacitor – often the critical figure</td></tr>
          <tr><td>Power loss</td><td>about 1.4 V × load current; from about 1 A a heatsink is needed</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Power supplies</b> of all kinds, from a plug-in supply to a laboratory unit</li>
          <li><b>Chargers</b> and alternator rectifiers in vehicles</li>
          <li><b>Reverse-polarity protection</b>: whichever way round you connect it, the output polarity is right</li>
          <li><b>Motor controls</b> and welding equipment</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a transformer:</b> the transformer steps the voltage down and isolates, the bridge rectifies.</li>
          <li><b>With an electrolytic capacitor:</b> smooths the humps into a usable direct voltage (see animation).</li>
          <li><b>With a voltage regulator (e.g. 7805):</b> turns the smoothed but still varying voltage into a fixed one.</li>
          <li><b>With a fuse and an NTC:</b> at switch-on the capacitor charges abruptly – the surge current can overload the diodes.</li>
          <li><b>With Schottky diodes:</b> halves the forward voltage; clearly noticeable in 5 V supplies.</li>
        </ul>`,
    },
  },

fotodiode: {
    name: 'Photodiode',
    kurz: 'A diode that turns light into current – fast and strictly proportional to brightness.',
    sims: [{ titel: 'Light becomes current', beschreibung: 'The photodiode is reverse-biased. More light means more photocurrent and therefore more voltage across the load resistor – almost perfectly linear.' }],
    abschnitte: {
      aufbau: `
        <p>A photodiode is a PN junction with a <b>window</b> through which light falls onto the depletion layer. Usually there is an additional undoped layer between P and N – hence the name <b>PIN diode</b> (P–intrinsic–N). This zone is large and has a strong field, so it captures a lot of light and works very fast.</p>
        <p>The package determines the application: clear epoxy for visible light, <b>black filter material</b> for infrared (you then cannot see through it at all, but that is not a fault), or a TO-18 metal can with a glass window. A common type is the <b>BPW34</b>.</p>`,
      funktion: `
        <p>Every photon with enough energy creates an <b>electron-hole pair</b> in the depletion layer. The electric field separates them immediately: a current flows that is very accurately <b>proportional to the illuminance</b> – linear over many orders of magnitude.</p>
        <p>Two operating modes:</p>
        <ul>
          <li><b>Reverse bias (photoconductive):</b> the diode is reverse-biased. The depletion layer becomes wider and the capacitance smaller – which makes it <b>very fast</b> (nanoseconds). However, a small dark current flows.</li>
          <li><b>Photovoltaic mode:</b> without an external voltage. The diode generates a voltage itself (like a tiny solar cell); it is slower but very low-noise.</li>
        </ul>
        <p class="merke">The photocurrent is small – typically nanoamps to microamps. That is why a <b>transimpedance amplifier</b> almost always follows: an operational amplifier that converts current into voltage.</p>`,
      formeln: `
        <span class="formel">I<sub>photo</sub> = S · E &nbsp;&nbsp; (S = sensitivity in A/W or nA/lx, E = irradiance)</span>
        <span class="formel">U<sub>out</sub> = I<sub>photo</sub> · R<sub>f</sub> &nbsp;&nbsp; (transimpedance amplifier with feedback resistor R<sub>f</sub>)</span>
        <span class="formel">Cut-off frequency ≈ 1 / (2π · R<sub>f</sub> · C<sub>D</sub>) &nbsp;&nbsp; – a small diode capacitance C<sub>D</sub> is decisive</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>Sensitivity</td><td>photocurrent per light power</td><td>0.3 … 0.7 A/W</td></tr>
          <tr><td>Dark current</td><td>current without light (rises with temperature)</td><td>1 … 30 nA</td></tr>
          <tr><td>Junction capacitance</td><td>determines the speed</td><td>10 … 100 pF</td></tr>
          <tr><td>Rise time</td><td>in reverse bias</td><td>ns … µs</td></tr>
          <tr><td>Spectral range</td><td>silicon</td><td>400 … 1100 nm (peak ≈ 900 nm)</td></tr>
        </table>
        <p class="klein">Guide values of common silicon photodiodes.</p>`,
      anwendungen: `
        <ul>
          <li><b>Infrared receivers</b> in remote controls and light barriers</li>
          <li><b>Optical fibre</b>: receivers for fibre links</li>
          <li><b>Exposure metering</b> in cameras, ambient light sensors in phones</li>
          <li><b>Speed and position measurement</b> with slotted discs (encoders)</li>
          <li><b>Pulse oximeters</b> and medical instruments</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an operational amplifier:</b> the transimpedance amplifier turns nanoamps into a measurable voltage – the standard circuit.</li>
          <li><b>With an LED or laser diode:</b> transmitter and receiver of a light barrier or data link.</li>
          <li><b>With a resistor:</b> the simplest readout is a load resistor (see animation) – cheap, but slower and less linear.</li>
          <li><b>With a transistor in the same package:</b> gives the more sensitive but slower phototransistor.</li>
          <li><b>Relatives:</b> LDR (much slower), solar cell (large area, energy harvesting), phototransistor, avalanche photodiode (built-in gain).</li>
        </ul>`,
    },
  },

solarzelle: {
    name: 'Solar cell',
    kurz: 'A large-area PN junction that turns light directly into electrical energy.',
    sims: [{ titel: 'Characteristic, power and the maximum power point', beschreibung: 'Change the illumination and the load resistance. The power curve shows the MPP – only there does the module deliver its maximum. With too large or too small a load you give power away.' }],
    abschnitte: {
      aufbau: `
        <p>A silicon solar cell is a <b>large-area PN junction</b>: under a very thin, heavily N-doped top layer lies the thick P-doped base. On top sit fine <b>silver fingers</b> and busbars that carry the current away without blocking too much light; the back is fully metallised. An <b>anti-reflection coating</b> gives the cell its typical blue-black colour.</p>
        <table>
          <tr><th>Kind</th><th>Efficiency (module)</th><th>Feature</th></tr>
          <tr><td>monocrystalline</td><td>≈ 20 … 23 %</td><td>evenly black, more expensive</td></tr>
          <tr><td>polycrystalline</td><td>≈ 15 … 18 %</td><td>bluish, crystal structure visible</td></tr>
          <tr><td>thin film (CdTe, CIGS)</td><td>≈ 10 … 16 %</td><td>flexible, little material</td></tr>
        </table>
        <p>Because a single cell only delivers about <b>0.5–0.7 V</b>, a module typically connects 36, 60 or 72 cells in series.</p>`,
      funktion: `
        <p>The principle is the same as in a photodiode: light creates electron-hole pairs and the field of the depletion layer separates them. The difference is the goal – here it is about <b>power</b>, not a measurement signal. That is why the area is large and the cell works without an external voltage, as a <b>current source</b>.</p>
        <p>The characteristic is that of a diode, shifted downwards by the photocurrent. Three points follow from it:</p>
        <ul>
          <li><b>Short-circuit current I<sub>SC</sub></b>: almost exactly proportional to the illumination.</li>
          <li><b>Open-circuit voltage U<sub>OC</sub></b>: depends only logarithmically on the light, but drops noticeably with <b>temperature</b> (≈ −0.3 … −0.35 %/K).</li>
          <li><b>Maximum power point (MPP)</b>: lies in between. There the product U · I is largest – an <b>MPP tracker</b> in the inverter keeps adjusting to it.</li>
        </ul>
        <p class="merke">If one cell in a string is shaded, it limits the current of all the others and gets hot itself. That is why <b>bypass diodes</b> bridge groups of cells.</p>`,
      formeln: `
        <span class="formel">I = I<sub>photo</sub> − I₀ · (e<sup>U/(n·U<sub>T</sub>)</sup> − 1) &nbsp;&nbsp; (single-diode model)</span>
        <span class="formel">P = U · I, &nbsp; MPP = maximum of P</span>
        <span class="formel">FF = (U<sub>MPP</sub> · I<sub>MPP</sub>) / (U<sub>OC</sub> · I<sub>SC</sub>) &nbsp;&nbsp; (fill factor, typically 0.7 … 0.85)</span>
        <span class="formel">η = P<sub>MPP</sub> / (E · A) &nbsp;&nbsp; (efficiency; standard E = 1000 W/m²)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>U<sub>OC</sub> per cell</td><td>open-circuit voltage</td><td>0.6 … 0.7 V</td></tr>
          <tr><td>I<sub>SC</sub></td><td>short-circuit current, ∝ illumination</td><td>depends on area</td></tr>
          <tr><td>Temperature behaviour</td><td>voltage falls when warm</td><td>≈ −0.3 … −0.35 %/K</td></tr>
          <tr><td>STC</td><td>test conditions: 1000 W/m², 25 °C, AM 1.5</td><td>standard figure</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Photovoltaic systems</b> on roofs and open ground</li>
          <li><b>Off-grid systems</b>: garden sheds, camper vans, parking meters</li>
          <li><b>Small loads</b>: calculators, garden lights, sensor nodes</li>
          <li><b>Spaceflight</b>: satellites with gallium arsenide cells</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a bypass diode:</b> bridges shaded groups of cells and prevents heat damage.</li>
          <li><b>With a blocking diode (Schottky):</b> stops the battery from discharging through the module at night.</li>
          <li><b>With a battery and a charge controller:</b> the classic off-grid setup; the controller also tracks the MPP.</li>
          <li><b>With an inverter:</b> turns the direct voltage into grid-compatible alternating current.</li>
          <li><b>Relatives:</b> photodiode (same principle, designed for measuring instead of power), LED (the reverse: current becomes light).</li>
        </ul>`,
    },
  },

kapazitaetsdiode: {
    name: 'Varicap diode',
    kurz: 'A diode used as an adjustable capacitor – this is how electronics tunes to a station.',
    sims: [{ titel: 'Tuning with voltage instead of by hand', beschreibung: 'The control sets the tuning voltage on the left. It reaches the diode as a reverse voltage through the decoupling resistor: the depletion layer becomes wider, the capacitance falls and the resonant circuit moves to a higher frequency. That is exactly how a radio selects a station.' }],
    abschnitte: {
      aufbau: `
        <p>A varicap diode (also called a varactor) is a diode built for <b>reverse operation</b>. The doping profile at the junction is chosen so that the junction capacitance changes particularly strongly and smoothly with voltage.</p>
        <p>In the circuit symbol a second bar sits next to the cathode line – the capacitor symbol. Typical parts: BB105, BB212, 1SV149; often two diodes sit back to back in one package (dual varactor) so that distortions cancel.</p>`,
      funktion: `
        <p>Every reverse-biased diode is a capacitor: the charge-free <b>depletion layer</b> is the dielectric, the adjoining conducting zones are the plates. Raising the reverse voltage widens the depletion layer – the plate spacing grows and the capacitance falls.</p>
        <p>This allows a resonant circuit to be tuned <b>electronically</b>, with no moving parts. That is what lies behind the station button on a radio: a control voltage detunes the circuit until the wanted frequency is reached. Combined with a <b>PLL</b> (phase-locked loop) the frequency locks exactly onto a grid.</p>
        <p class="merke">The diode must always stay <b>reverse-biased</b>. If the radio-frequency voltage becomes so large that it conducts briefly, distortion occurs. The signal is therefore coupled in through a small capacitor and the control voltage applied through a high-value resistor.</p>`,
      formeln: `
        <span class="formel">C(U) = C₀ / (1 + U/U<sub>D</sub>)<sup>m</sup> &nbsp;&nbsp; (m ≈ 0.33 … 0.5; abrupt junction: 0.5)</span>
        <span class="formel">f₀ = 1 / (2π · √(L · C)) &nbsp;&nbsp; (resonance of the tuned circuit)</span>
        <span class="formel">Tuning range: f<sub>max</sub>/f<sub>min</sub> = √(C<sub>max</sub>/C<sub>min</sub>)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>C at 1 V</td><td>capacitance at low reverse voltage</td><td>5 … 500 pF</td></tr>
          <tr><td>Capacitance ratio</td><td>C<sub>max</sub> / C<sub>min</sub> in the control range</td><td>3 … 30</td></tr>
          <tr><td>Quality factor Q</td><td>losses at radio frequency</td><td>50 … 500</td></tr>
          <tr><td>Control voltage</td><td>working range</td><td>0.5 … 30 V</td></tr>
        </table>
        <p class="klein">In the animation: C₀ = 40 pF, m = 0.5, coil 220 µH.</p>`,
      anwendungen: `
        <ul>
          <li><b>Station tuning</b> in radios, televisions and transceivers</li>
          <li><b>Voltage-controlled oscillators</b> (VCO) in PLL circuits</li>
          <li><b>Frequency modulation</b>: the audio signal detunes the oscillator</li>
          <li><b>Automatic fine tuning</b> (AFC) in receivers</li>
          <li><b>Parametric amplifiers</b> in radio-frequency engineering</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a coil → tuned circuit:</b> the actual application (see animation).</li>
          <li><b>With a variable capacitor:</b> the same job, but mechanical. The varicap is smaller, cheaper, remotely controllable and free of wear.</li>
          <li><b>With a resistor and a coupling capacitor:</b> they keep the DC control voltage and the radio-frequency signal apart.</li>
          <li><b>With a quartz crystal:</b> gives a very accurate oscillator that can be tuned within narrow limits (VCXO).</li>
          <li><b>With a PLL chip:</b> adjusts the control voltage automatically so that the frequency is exactly right.</li>
        </ul>`,
    },
  },

laserdiode: {
    name: 'Laser diode',
    kurz: 'An LED with mirrors: above the threshold current it emits collimated light of a single colour.',
    sims: [{ titel: 'Threshold current: where glowing becomes lasing', beschreibung: 'Raise the current. Below the threshold the diode only glows like a weak LED; above it the optical power rises steeply and the beam becomes collimated. More heat pushes the threshold up.' }],
    abschnitte: {
      aufbau: `
        <p>The core is a <b>double heterostructure</b>: a thin active layer (e.g. GaAs) lies between two layers with a larger band gap. It confines both charge carriers <i>and</i> light – like a light guide a few micrometres thick.</p>
        <p>At the end faces the crystal is <b>cleaved</b>. Because semiconductor and air refract very differently, these faces act as <b>mirrors</b> and form the resonator. One side is partly transparent – that is where the beam leaves.</p>
        <p>Inside the package (usually TO-18/TO-38, 5.6 mm) there is almost always a <b>monitor photodiode</b> at the back measuring part of the light. Types: edge emitters (standard) and <b>VCSELs</b>, which emit perpendicular to the surface.</p>`,
      funktion: `
        <p>Below the <b>threshold current</b> the device works like an ordinary LED: recombination is spontaneous, the light broadband and undirected.</p>
        <p>Above the threshold the behaviour flips: the resonator holds so many excited carriers that a passing photon triggers an <b>exactly identical</b> photon – same wavelength, same direction, same phase (<b>stimulated emission</b>). From there the optical power rises steeply and almost linearly with current.</p>
        <p class="merke"><b>Two dangers.</b> First, the power rises so steeply that a few milliamps too many destroy the mirror facets – a laser diode always needs a <b>current control loop</b> with feedback from the monitor diode, never just a series resistor. Second, the beam is collimated and already hazardous to the eye at a few milliwatts; many types are invisible infrared.</p>
        <p>The threshold current rises with temperature – when warm, more current is needed, which the control loop has to take into account.</p>`,
      formeln: `
        <span class="formel">P<sub>opt</sub> ≈ η · (I − I<sub>th</sub>) &nbsp;&nbsp; (above threshold, η = slope efficiency in W/A)</span>
        <span class="formel">I<sub>th</sub>(T) = I<sub>th25</sub> · e<sup>(T − 25 °C)/T₀</sup> &nbsp;&nbsp; (threshold rises with temperature)</span>
        <span class="formel">λ ≈ 1240 V·nm / E<sub>g</sub> &nbsp;&nbsp; (wavelength from the band gap)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>Threshold current I<sub>th</sub></td><td>from here it lases</td><td>10 … 50 mA</td></tr>
          <tr><td>Slope efficiency</td><td>optical power per current</td><td>0.5 … 1.5 W/A</td></tr>
          <tr><td>Wavelength</td><td>650 nm red, 780 nm CD, 405 nm Blu-ray</td><td>405 … 1550 nm</td></tr>
          <tr><td>V<sub>F</sub></td><td>forward voltage</td><td>2.1 … 3 V (red)</td></tr>
          <tr><td>Beam divergence</td><td>strongly elliptical, so a lens is needed</td><td>≈ 8° × 22°</td></tr>
        </table>
        <p class="klein">Guide values; in the animation: I_th = 25 mA at 25 °C, slope 1.2 W/A.</p>`,
      anwendungen: `
        <ul>
          <li><b>Optical fibre</b>: the backbone of the internet</li>
          <li><b>Optical drives</b>: CD, DVD, Blu-ray</li>
          <li><b>Laser pointers</b>, levelling instruments, rangefinders</li>
          <li><b>Material processing</b>: cutting, welding, engraving</li>
          <li><b>Sensing</b>: lidar in vehicles, 3D face recognition with VCSELs</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a monitor diode and a control circuit:</b> the mandatory combination. The photodiode measures the power, the loop keeps it constant.</li>
          <li><b>With a photodiode at the far end:</b> transmitter and receiver of a fibre link.</li>
          <li><b>With a Peltier element and an NTC:</b> keeps the temperature constant so that wavelength and threshold stay stable.</li>
          <li><b>With a varicap diode or a grating:</b> tunes the wavelength (tunable lasers).</li>
          <li><b>Relatives:</b> LED (spontaneous emission, undirected), photodiode (the reverse), VCSEL.</li>
        </ul>`,
    },
  },

tvsdiode: {
    name: 'TVS diode',
    kurz: 'A protection diode that short-circuits voltage spikes within nanoseconds.',
    sims: [{ titel: 'Catching a spike in nanoseconds', beschreibung: 'Trigger a spike and compare with and without the TVS diode. It clamps the voltage at about 11 V – the 5 V circuit behind it survives. <i>Slow motion 50,000×.</i>' }],
    abschnitte: {
      aufbau: `
        <p>A TVS diode (<i>transient voltage suppressor</i>, also called a transil) is essentially a <b>Zener diode with a very large chip area</b>. The large area absorbs a lot of energy for a short time without overheating.</p>
        <p>It comes <b>unidirectional</b> (one PN junction, for DC) and <b>bidirectional</b> (two junctions back to back, for AC and data lines). The circuit symbol accordingly shows one or two triangles.</p>
        <p>Common series: P6KE (600 W), 1.5KE (1500 W), SMBJ/SMAJ as SMD, plus tiny ESD protection diodes of a few picofarads for USB and HDMI.</p>`,
      funktion: `
        <p>In normal operation the supply voltage stays below the <b>breakdown voltage</b> – the TVS diode blocks and draws only a small leakage current – about 1 µA for types from roughly 15 V breakdown voltage, up to 1 mA for very low ones such as the P6KE6.8A. If a disturbance pushes the voltage above it, the diode breaks down in <b>less than a nanosecond</b> and diverts the surge current past the protected circuit. The voltage is limited to the <b>clamping voltage</b> – nothing above that gets through.</p>
        <p>Testing uses standard pulses such as <b>8/20 µs</b> (lightning simulation) or the very short ESD pulse to IEC 61000-4-2, which models a discharge through the human body.</p>
        <p class="merke">Difference from a varistor: the TVS diode is <b>faster and more precise</b> and hardly ages, but handles less energy. A varistor swallows more joules, clamps more softly and wears out. In mains equipment both are combined: the varistor as coarse protection, the TVS as fine protection.</p>`,
      formeln: `
        <span class="formel">U<sub>BR</sub> &gt; U<sub>operating</sub> · 1.1 &nbsp;&nbsp; (selection rule: breakdown above the operating voltage)</span>
        <span class="formel">P<sub>PP</sub> = U<sub>CL</sub> · I<sub>PP</sub> &nbsp;&nbsp; (peak power during the test pulse)</span>
        <span class="formel">Clamping factor = U<sub>CL</sub> / U<sub>BR</sub> &nbsp;&nbsp; (typically 1.3 … 1.5)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>U<sub>RWM</sub></td><td>continuous working voltage – below it the diode blocks</td><td>5 … 400 V</td></tr>
          <tr><td>U<sub>BR</sub></td><td>breakdown voltage at the test current (1 … 10 mA)</td><td>just above U<sub>RWM</sub></td></tr>
          <tr><td>U<sub>CL</sub></td><td>clamping voltage at the rated surge current</td><td>1.3 … 1.5 × U<sub>BR</sub></td></tr>
          <tr><td>P<sub>PP</sub></td><td>peak power (10/1000 µs)</td><td>400 W … 30 kW</td></tr>
          <tr><td>Capacitance</td><td>important on data lines</td><td>0.5 pF … a few nF</td></tr>
        </table>
        <p class="klein">In the animation: U_BR = 6.8 V, clamping voltage ≈ 10.5 V (P6KE6.8A) – suitable for protecting a 5 V circuit.</p>`,
      anwendungen: `
        <ul>
          <li><b>ESD protection</b> on USB, HDMI and antenna sockets</li>
          <li><b>Protecting microcontroller inputs</b> and sensor lines</li>
          <li><b>Automotive electronics</b>: protects against load dump on the vehicle supply</li>
          <li><b>Interfaces</b> such as RS-485 and CAN on long cables</li>
          <li><b>Fine protection</b> behind the varistor at the mains input</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a varistor:</b> coarse and fine protection complement each other – often with a choke in between that shares the current between the parts.</li>
          <li><b>With a resistor or choke in series:</b> limits the current so that the TVS diode can cope with the energy.</li>
          <li><b>With a Zener diode:</b> related, but the Zener diode is built for continuous operation, the TVS only for short pulses.</li>
          <li><b>With a microcontroller:</b> belongs on every input that leads to the outside world.</li>
          <li><b>Watch the capacitance:</b> on fast data lines (USB 3, HDMI) use only types with very low capacitance, otherwise the signal is smeared.</li>
        </ul>`,
    },
  },

pnp: {
    name: 'PNP transistor',
    kurz: 'The mirror image of the NPN: it switches the positive rail and is controlled by a current towards ground.',
    sims: [{ titel: 'High-side switch: the PNP switches the positive rail', beschreibung: 'The lamp is permanently connected to ground. The PNP conducts as soon as the base is about 0.7 V below the emitter – that is, when the control input is pulled down.' }],
    abschnitte: {
      aufbau: `
        <p>The PNP transistor has the layer sequence <b>P – N – P</b>, exactly the reverse of the NPN. The emitter is heavily P-doped, the base thin and N-doped, the collector P-doped.</p>
        <p>In the circuit symbol the <b>arrow on the emitter points inwards</b> – towards the base. Mnemonic: “PNP – pointing in, plus at the emitter”. Typical parts: BC557 (the counterpart of the BC547), BC327, 2N3906, TIP127 (Darlington).</p>
        <p>In datasheets all voltages and currents are given as <b>negative</b> values, because they refer to the same reference points as for the NPN.</p>`,
      funktion: `
        <p>Everything is mirrored: the emitter sits at the <b>highest</b> voltage (usually directly at the positive rail), and the transistor conducts when the base is about <b>0.7 V more negative</b> than the emitter. The control current therefore flows <i>out of</i> the base towards ground, not into it.</p>
        <p>The rest is identical to the NPN: I<sub>C</sub> = B · I<sub>B</sub>, the same three operating regions (off, active, saturation), the same limits.</p>
        <p class="merke">The big advantage: a PNP switches the <b>positive line</b> (high side). The load then sits permanently at ground – handy for lamps, motors and sensors with a common ground. An NPN switches in the negative line (low side).</p>
        <p>Historically, germanium PNP types came first; today NPN types are usually a little faster and cheaper, because electrons are more mobile than holes.</p>`,
      formeln: `
        <span class="formel">I<sub>C</sub> = B · I<sub>B</sub> &nbsp;&nbsp; (magnitudes; signs reversed compared with the NPN)</span>
        <span class="formel">Conducting when U<sub>EB</sub> ≈ 0.7 V, that is U<sub>B</sub> ≈ U<sub>E</sub> − 0.7 V</span>
        <span class="formel">R<sub>B</sub> ≈ (U<sub>E</sub> − 0.7 V − U<sub>control</sub>) / I<sub>B</sub></span>
        <table>
          <tr><th>Rating</th><th>BC557B</th><th>Counterpart BC547B</th></tr>
          <tr><td>U<sub>CEO</sub></td><td>−45 V</td><td>+45 V</td></tr>
          <tr><td>I<sub>C</sub> continuous</td><td>−100 mA</td><td>+100 mA</td></tr>
          <tr><td>P<sub>tot</sub></td><td>625 mW</td><td>625 mW</td></tr>
          <tr><td>h<sub>FE</sub></td><td>180 … 460</td><td>200 … 450</td></tr>
        </table>
        <p class="klein">Guide values; the BC547 figures are backed by a datasheet in the component “Bipolar transistor (NPN)”.</p>`,
      anwendungen: `
        <ul>
          <li><b>High-side switch</b>: switches the supply of a load on and off</li>
          <li><b>Push-pull output stage</b>: an NPN and a PNP pair drive a loudspeaker</li>
          <li><b>Current mirrors</b> and constant-current sources on the positive side</li>
          <li><b>Level shifting</b> between circuit sections with different voltages</li>
          <li><b>Reverse-polarity protection</b> and simple voltage regulators</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an NPN transistor:</b> the complementary pair – together they form push-pull stages and H bridges.</li>
          <li><b>With a microcontroller:</b> careful, the output must be able to pull the base to ground. If the load runs on 12 V, an NPN is needed in front as a driver.</li>
          <li><b>With a resistor:</b> a pull-up resistor between emitter and base keeps the PNP safely off while nothing is driving it.</li>
          <li><b>With a diode:</b> a flyback diode for inductive loads, exactly as with the NPN.</li>
          <li><b>Relatives:</b> P-channel MOSFET – today it often takes over the high-side job, because it is voltage-controlled.</li>
        </ul>`,
    },
  },

darlington: {
    name: 'Darlington transistor',
    kurz: 'Two transistors in cascade: their current gains multiply to several thousand.',
    sims: [{ titel: 'Two transistors, a thousandfold gain', beschreibung: 'A tiny base current switches a motor. Compare it with a single transistor: with the same drive the motor there almost stops. Note the higher threshold of 1.4 V and the residual voltage.' }],
    abschnitte: {
      aufbau: `
        <p>A Darlington consists of <b>two transistors</b>: the emitter of the first feeds the base of the second, and both collectors are joined. From the outside it looks like a single transistor with base, collector and emitter.</p>
        <p>The circuit is available as a <b>ready-made part</b> (TIP120, BD679, MPSA13) or as an <b>array</b> of seven stages in one IC (ULN2003 – with built-in flyback diodes and base resistors). It can just as well be built from two separate transistors.</p>
        <p>A variant is the <b>Sziklai pair</b> (complementary Darlington) made of an NPN and a PNP; it needs only one base-emitter voltage instead of two.</p>`,
      funktion: `
        <p>The first transistor amplifies the tiny input current by B₁, the second amplifies its emitter current again by B₂. The result is a <b>total gain of B₁ · B₂</b>, typically 1000 to 30,000: a current of only 0.1 mA from a microcontroller pin switches several amps.</p>
        <p>Two properties are the price for this:</p>
        <ul>
          <li><b>Double threshold:</b> there are two base-emitter junctions in series – the Darlington only conducts above about <b>1.2–1.4 V</b>.</li>
          <li><b>Higher residual voltage:</b> when fully on, about <b>0.7–1.2 V</b> remains instead of 0.2 V. At 3 A that is already 3 W of heat – a heatsink is mandatory.</li>
        </ul>
        <p class="merke">For switching large currents with low loss a <b>MOSFET</b> is usually the better choice today: it needs no control current at all and has only milliohms when on. The Darlington scores where a simple, rugged current gain is enough.</p>`,
      formeln: `
        <span class="formel">B<sub>total</sub> ≈ B₁ · B₂ &nbsp;&nbsp; (typically 1000 … 30,000)</span>
        <span class="formel">U<sub>BE,total</sub> ≈ 2 · 0.7 V = 1.4 V</span>
        <span class="formel">U<sub>CE,sat</sub> ≈ 0.7 … 1.2 V &nbsp;&nbsp; (higher than for a single transistor)</span>
        <span class="formel">P<sub>V</sub> = U<sub>CE,sat</sub> · I<sub>C</sub> &nbsp;&nbsp; (heat in the device)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>TIP120 (guide value)</th></tr>
          <tr><td>h<sub>FE</sub></td><td>total gain</td><td>≥ 1000 (typ. 2500)</td></tr>
          <tr><td>I<sub>C,max</sub></td><td>continuous current</td><td>5 A</td></tr>
          <tr><td>U<sub>CEO</sub></td><td>voltage rating</td><td>60 V</td></tr>
          <tr><td>U<sub>CE,sat</sub></td><td>residual voltage</td><td>≈ 2 V at 3 A</td></tr>
        </table>
        <p class="klein">Guide values; check the manufacturer’s datasheet.</p>`,
      anwendungen: `
        <ul>
          <li><b>Drivers for relays, motors and solenoid valves</b> on a microcontroller</li>
          <li><b>Stepper motor drive</b> with the ULN2003</li>
          <li><b>Power output stages</b> in older audio amplifiers</li>
          <li><b>Touch sensors</b>: even the resistance of skin is enough as a control current</li>
          <li><b>Photodiode amplifiers</b> where simplicity matters</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a relay and a flyback diode:</b> the standard circuit; in the ULN2003 the diodes are already built in.</li>
          <li><b>With a resistor between base and emitter:</b> drains the residual current, otherwise the Darlington turns off only sluggishly because of its high gain.</li>
          <li><b>With a heatsink:</b> needed even at moderate currents because of the high residual voltage.</li>
          <li><b>With a MOSFET:</b> the modern alternative – voltage-controlled and with lower loss.</li>
          <li><b>Relatives:</b> Sziklai pair, power IGBT (combines the Darlington idea with MOSFET control).</li>
        </ul>`,
    },
  },

pmosfet: {
    name: 'P-channel MOSFET',
    kurz: 'The MOSFET for the positive rail: it switches on when the gate is pulled down.',
    sims: [{ titel: 'Pull the gate down, switch the load on', beschreibung: 'The source sits at the positive rail. Lower the gate voltage: below about −2.2 V relative to the source the channel forms and the lamp lights up.' }],
    abschnitte: {
      aufbau: `
        <p>The P-channel MOSFET is the mirror image of the N-channel type: the substrate is <b>N-doped</b>, source and drain are <b>P⁺ islands</b>. Everything else – gate oxide, insulated gate, body diode – is built the same way, only with reversed signs.</p>
        <p>In the circuit symbol the arrow at the substrate points <b>away from the channel</b>. Common types: IRF9540 (−100 V, −19 A), FDS4435, AO3401 as a small SMD load switch.</p>
        <p class="merke">Because holes are much less mobile than electrons, a P-channel MOSFET needs about <b>two to three times the on-resistance</b> of a comparable N-channel type for the same chip area. It is therefore usually larger or more expensive.</p>`,
      funktion: `
        <p>A P-channel MOSFET conducts when the gate is <b>more negative than the source</b> – the source sitting at the positive rail. When U<sub>GS</sub> falls below the (negative) threshold voltage, the field pulls holes to the surface and forms the <b>P channel</b>.</p>
        <p>This makes it the natural <b>high-side switch</b>: the load hangs at ground, the MOSFET sits between plus and load. To switch on, the gate only has to be pulled towards ground – exactly what a microcontroller or a small NPN transistor can easily do.</p>
        <p>An N-channel MOSFET in the same role would need a voltage <b>above</b> the supply and therefore a charge-pump driver.</p>
        <p>A classic application is <b>reverse-polarity protection</b>: the P-MOSFET sits in the positive line with its gate at ground. With the right polarity it conducts with a few milliohms; with the wrong one it blocks, and its body diode also points in the blocking direction.</p>`,
      formeln: `
        <span class="formel">|U<sub>GS</sub>| &gt; |U<sub>th</sub>| &nbsp;&nbsp; (both negative; only then does the channel form)</span>
        <span class="formel">I<sub>D</sub> = K/2 · (U<sub>GS</sub> − U<sub>th</sub>)² &nbsp;&nbsp; (saturation, calculated with negative values)</span>
        <span class="formel">P<sub>V</sub> = I<sub>D</sub>² · R<sub>DS(on)</sub></span>
        <table>
          <tr><th>Rating</th><th>P channel (IRF9540)</th><th>N channel (IRLZ44N)</th></tr>
          <tr><td>U<sub>DSS</sub></td><td>−100 V</td><td>+55 V</td></tr>
          <tr><td>R<sub>DS(on)</sub></td><td>≈ 0.2 Ω</td><td>0.022 Ω</td></tr>
          <tr><td>Threshold voltage</td><td>−2 … −4 V</td><td>+1 … +2 V</td></tr>
          <tr><td>Control</td><td>pull the gate down</td><td>pull the gate up</td></tr>
        </table>
        <p class="klein">Guide values; the IRLZ44N figures are backed by a datasheet in the component “MOSFET (N-channel)”. In the animation: U_th = −2.2 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Load switches</b> in battery-powered devices (cutting the supply completely)</li>
          <li><b>Reverse-polarity protection</b> with only a few millivolts of loss instead of 0.7 V for a diode</li>
          <li><b>High-side switches</b> for motors, LED strips, sensors</li>
          <li><b>CMOS logic</b>: together with the N-channel type the basic building block of every processor</li>
          <li><b>H bridges</b>: P channel on top, N channel at the bottom – saves the driver chip</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an N-channel MOSFET:</b> the pair forms the CMOS inverter: exactly one of them conducts, so almost no current flows at rest.</li>
          <li><b>With an NPN transistor as a driver:</b> the NPN pulls the gate to ground – needed when the supply is higher than the logic voltage.</li>
          <li><b>With a resistor:</b> a pull-up resistor between source and gate keeps the P-MOSFET safely off.</li>
          <li><b>With a Zener diode:</b> protects the delicate gate oxide from excessive voltage.</li>
          <li><b>Relatives:</b> PNP transistor (same role, but current-controlled), N-channel MOSFET.</li>
        </ul>`,
    },
  },

jfet: {
    name: 'JFET',
    kurz: 'A field-effect transistor that conducts by itself – the control voltage pinches the channel off.',
    sims: [{ titel: 'Normally on: the control voltage pinches the channel off', beschreibung: 'At 0 V on the gate the full current already flows. Make the gate more negative: the depletion layers grow into the channel until at −3 V nothing gets through.' }],
    abschnitte: {
      aufbau: `
        <p>In a JFET (<i>junction field-effect transistor</i>) a continuous <b>channel</b> of doped silicon runs from source to drain. On its sides sit oppositely doped <b>gate regions</b>. Unlike a MOSFET there is <b>no insulating oxide</b>: the gate is a PN junction that stays reverse-biased in operation.</p>
        <p>There are N-channel types (BF245, J113, 2N3819) and P-channel types. In the circuit symbol the gate arrow of an N-channel device points towards the channel.</p>`,
      funktion: `
        <p>The decisive difference from a MOSFET: the JFET is <b>normally on</b> (a depletion type). Without any control voltage the full current I<sub>DSS</sub> already flows. Making the gate <b>negative</b> with respect to the source widens the depletion layer of the PN junction into the channel and constricts it. At the <b>pinch-off voltage U<sub>P</sub></b> (typically −1 to −6 V) the channel is closed and the current is zero.</p>
        <p>Because the gate stays reverse-biased, practically <b>no current</b> flows into it – the input resistance is in the gigaohm range. That makes the JFET ideal for high-impedance sources.</p>
        <p class="merke">Important rule: the gate must <b>never become positive</b> (for an N-channel type), otherwise the PN junction conducts and the device behaves like a diode. Also note: a JFET conducts when nothing drives it – switch the control off and current flows. In protection circuits that is sometimes wanted and sometimes dangerous.</p>
        <p>JFETs are particularly <b>low-noise</b>. That is why they sit at the input of measuring amplifiers, microphones and pickups.</p>`,
      formeln: `
        <span class="formel">I<sub>D</sub> = I<sub>DSS</sub> · (1 − U<sub>GS</sub>/U<sub>P</sub>)² &nbsp;&nbsp; (pinch-off region, the JFET’s Shockley equation)</span>
        <span class="formel">S = dI<sub>D</sub>/dU<sub>GS</sub> = −2·I<sub>DSS</sub>/U<sub>P</sub> · (1 − U<sub>GS</sub>/U<sub>P</sub>) &nbsp;&nbsp; (transconductance)</span>
        <span class="formel">Self-bias: U<sub>GS</sub> = −I<sub>D</sub> · R<sub>S</sub> &nbsp;&nbsp; (a resistor at the source creates the negative gate voltage by itself)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>I<sub>DSS</sub></td><td>current at U<sub>GS</sub> = 0</td><td>2 … 20 mA</td></tr>
          <tr><td>U<sub>P</sub></td><td>pinch-off voltage</td><td>−1 … −6 V</td></tr>
          <tr><td>Input resistance</td><td>gate reverse-biased</td><td>&gt; 10⁹ Ω</td></tr>
          <tr><td>Noise</td><td>very low</td><td>better than a bipolar transistor</td></tr>
        </table>
        <p class="klein">Guide values; in the animation: I_DSS = 12 mA, U_P = −3 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Input stage</b> of low-noise amplifiers, oscilloscope probes</li>
          <li><b>Impedance converters</b> for piezo pickups and electret microphones (a tiny JFET sits inside the microphone itself)</li>
          <li><b>Analogue switches</b> and adjustable resistors in the ohmic region</li>
          <li><b>Constant-current sources</b>: tie the gate to the source and you have a current source of I<sub>DSS</sub></li>
          <li><b>Radio-frequency amplifiers</b> in receivers</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a resistor at the source:</b> creates the required negative gate voltage by itself (self-bias) – which is why a JFET amplifier works from a single supply voltage.</li>
          <li><b>With a bipolar transistor:</b> JFET as a low-noise input, bipolar as a powerful following stage.</li>
          <li><b>With an operational amplifier:</b> many op-amps have JFET inputs (e.g. TL071) – high input resistance, small input current.</li>
          <li><b>With a capacitor:</b> a coupling capacitor at the gate, because the operating point depends on the DC level.</li>
          <li><b>Relatives:</b> MOSFET (insulated gate, usually normally off), MESFET and HEMT for very high frequencies.</li>
        </ul>`,
    },
  },

igbt: {
    name: 'IGBT',
    kurz: 'The power switch for high voltages: MOSFET control with the conduction of a bipolar transistor.',
    sims: [{ titel: 'Switched by voltage, conducting like a bipolar transistor', beschreibung: 'Compare IGBT and MOSFET with the same load. At small currents the MOSFET is better; at large currents the IGBT wins – its residual voltage stays almost the same while the MOSFET rises quadratically.' }],
    abschnitte: {
      aufbau: `
        <p>An IGBT (<i>insulated gate bipolar transistor</i>) is a hybrid: at its input it is driven like a <b>MOSFET</b> through an insulated gate, but in the load path it conducts like a <b>bipolar transistor</b>. To achieve this, an N-channel MOSFET gets an additional P-doped layer at the collector that injects holes into the drift zone.</p>
        <p>The terminals are therefore called <b>gate, collector and emitter</b>. Almost always a <b>flyback diode</b> sits in the same package, because IGBTs mostly switch inductive loads. Packages: TO-247 for single devices, large modules with several hundred amps for converters.</p>`,
      funktion: `
        <p>The additional P layer floods the otherwise high-resistance drift zone with holes. This <b>conductivity modulation</b> lowers the resistance dramatically – an IGBT for 1200 V drops only about 1.5–2.5 V when conducting, while a MOSFET of the same voltage class would drop several times that.</p>
        <p>This leads to the division of labour in power electronics:</p>
        <ul>
          <li><b>MOSFET</b>: up to about 200 V and at high switching frequencies – there its resistance is small and it switches very fast.</li>
          <li><b>IGBT</b>: from about 300 V upwards, up to several kilovolts and thousands of amps.</li>
        </ul>
        <p class="merke">The price is the <b>tail current</b>: at turn-off the injected holes first have to recombine, so the current fades out with a tail. That costs energy at every switching event and limits the frequency to typically 2–20 kHz. In addition a <b>residual voltage</b> of about 0.7–1 V always remains, even at small currents – unlike a MOSFET, which behaves like a resistor.</p>`,
      formeln: `
        <span class="formel">U<sub>CE,sat</sub> ≈ U<sub>CE0</sub> + r · I<sub>C</sub> &nbsp;&nbsp; (residual voltage plus bulk resistance)</span>
        <span class="formel">P<sub>cond</sub> = U<sub>CE,sat</sub> · I<sub>C</sub> &nbsp;&nbsp; (rises only linearly, not quadratically as for a MOSFET)</span>
        <span class="formel">P<sub>switch</sub> = (E<sub>on</sub> + E<sub>off</sub>) · f &nbsp;&nbsp; (switching losses grow with frequency)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>U<sub>CES</sub></td><td>voltage rating</td><td>600 V … 6.5 kV</td></tr>
          <tr><td>I<sub>C</sub></td><td>continuous current</td><td>10 A … 3600 A (modules)</td></tr>
          <tr><td>U<sub>GE(th)</sub></td><td>gate threshold voltage</td><td>4 … 6.5 V</td></tr>
          <tr><td>Drive</td><td>gate voltage</td><td>+15 V on, −5 … 0 V off</td></tr>
          <tr><td>Switching frequency</td><td>limited by the tail current</td><td>2 … 20 kHz</td></tr>
        </table>
        <p class="klein">Guide values; in the animation: threshold 5.5 V, residual voltage 0.9 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Frequency converters</b> for three-phase motors in industry</li>
          <li><b>Drives</b> in electric cars, trains and trams</li>
          <li><b>Solar inverters</b> and wind turbines</li>
          <li><b>Induction hobs</b> and microwave ovens</li>
          <li><b>Welding equipment</b> and uninterruptible power supplies</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a flyback diode:</b> mandatory with inductive loads; in an IGBT it is usually already in the package.</li>
          <li><b>With a gate driver and an optocoupler:</b> the driver delivers strong pulses to charge the gate capacitance, the optocoupler isolates the control from the high voltage.</li>
          <li><b>With a gate resistor:</b> deliberately slows the switching down – slower means less interference but more loss.</li>
          <li><b>With a MOSFET:</b> the competitor below its range; modern silicon-carbide MOSFETs are now moving into IGBT territory.</li>
          <li><b>With a capacitor (DC link):</b> buffers the direct voltage from which the IGBT bridge forms the alternating current.</li>
        </ul>`,
    },
  },

fototransistor: {
    name: 'Phototransistor',
    kurz: 'A photodiode with a built-in amplifier: light directly controls the collector current.',
    sims: [{ titel: 'Light barrier: interrupted or clear?', beschreibung: 'An infrared LED shines onto the phototransistor. Push the obstacle in and watch the collector current collapse and the output voltage jump up.' }],
    abschnitte: {
      aufbau: `
        <p>A phototransistor is an ordinary bipolar transistor whose <b>base-collector junction</b> is made large and accessible to light. Often the base has no terminal at all – the device then has only two legs, like a diode.</p>
        <p>The package resembles an LED: clear epoxy for visible light, black filter material for infrared. Common parts are the BPW40, SFH309 and the phototransistors inside optocouplers such as the PC817. A version with a lens narrows the reception to a few degrees.</p>`,
      funktion: `
        <p>The light creates charge carriers in the base region – exactly as in a photodiode. This <b>photocurrent acts as the base current</b> and is amplified by the transistor’s current gain B. The result: for the same illumination a phototransistor delivers about <b>100 to 500 times more current</b> than a photodiode.</p>
        <p>There are two drawbacks:</p>
        <ul>
          <li><b>Slower:</b> the large base-collector capacitance and the amplification process slow it down; typical response is microseconds instead of nanoseconds.</li>
          <li><b>Less linear:</b> B itself depends on current and temperature. For measurements one therefore uses a photodiode with an amplifier.</li>
        </ul>
        <p class="merke">For pure <b>detection</b> – light present or not – the phototransistor is ideal: it needs only a load resistor and immediately delivers a usable voltage swing. That is exactly why it sits in every light barrier and in almost every optocoupler.</p>
        <p>If the base is brought out, a resistor to ground there reduces the sensitivity and makes the device faster.</p>`,
      formeln: `
        <span class="formel">I<sub>C</sub> ≈ B · I<sub>photo</sub> &nbsp;&nbsp; (the photocurrent acts as the base current)</span>
        <span class="formel">U<sub>out</sub> = U<sub>B</sub> − I<sub>C</sub> · R<sub>C</sub> &nbsp;&nbsp; (load resistor at the collector)</span>
        <span class="formel">Cut-off frequency ≈ 1 / (2π · R<sub>C</sub> · C<sub>CB</sub> · B)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>Light current</td><td>collector current at a defined illumination</td><td>0.5 … 20 mA</td></tr>
          <tr><td>Dark current</td><td>without light</td><td>1 … 100 nA</td></tr>
          <tr><td>Rise time</td><td>clearly slower than a photodiode</td><td>2 … 20 µs</td></tr>
          <tr><td>Peak sensitivity</td><td>silicon</td><td>≈ 900 nm (infrared)</td></tr>
          <tr><td>U<sub>CEO</sub></td><td>voltage rating</td><td>30 … 70 V</td></tr>
        </table>
        <p class="klein">Guide values; in the animation: B = 250, load resistor 10 kΩ.</p>`,
      anwendungen: `
        <ul>
          <li><b>Light barriers</b>: slotted sensors in printers, reflective sensors in robots</li>
          <li><b>Optocouplers</b>: together with an LED in one package</li>
          <li><b>Speed and position measurement</b> with a slotted disc</li>
          <li><b>Infrared receivers</b> for simple remote controls</li>
          <li><b>Level and smoke detectors</b> working on the scattered-light principle</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an infrared LED:</b> the standard pair for light barriers and optocouplers (see animation).</li>
          <li><b>With a load resistor:</b> turns the current into a voltage. Large = sensitive but slow; small = fast but less swing.</li>
          <li><b>With a Schmitt trigger:</b> turns the soft transition into a clean digital edge without chattering.</li>
          <li><b>With a microcontroller:</b> straight to a digital input, often the internal pull-up is enough.</li>
          <li><b>Relatives:</b> photodiode (faster, more linear), LDR (much slower), photodarlington (even more sensitive, even slower).</li>
        </ul>`,
    },
  },

thyristor: {
    name: 'Thyristor',
    kurz: 'The electronic switch that stays on by itself: one short gate pulse is enough, and only the zero crossing turns it off.',
    sims: [{ titel: 'Phase control: firing later means less power', beschreibung: 'Move the firing angle and watch which piece of the half-wave reaches the lamp. The thyristor conducts only the positive half-wave – and after the gate pulse it stays on by itself until the voltage reaches the zero crossing. <i>Slow motion 25×.</i>' }],
    abschnitte: {
      aufbau: `
        <p>A thyristor (silicon controlled rectifier, SCR) consists of <b>four semiconductor layers</b> in the order P‑N‑P‑N – that is, three PN junctions in a row. Three terminals are brought out: the <b>anode</b> (A) at the outer P layer, the <b>cathode</b> (K) at the outer N layer and the <b>gate</b> (G) at the inner P layer.</p>
        <p>You can picture the four layers as <b>two interlocked transistors</b>: a PNP and an NPN, where the collector of each feeds the base of the other. Exactly this feedback explains the whole behaviour.</p>
        <p>Packages range from small TO‑220 cases for a few amps up to <b>press-pack</b> discs the size of a palm, carrying several kiloamps in power engineering.</p>`,
      funktion: `
        <p>At rest the thyristor blocks in <b>both directions</b>. A short current pulse into the gate starts the feedback: the NPN part conducts, supplying base current for the PNP part, which in turn drives the NPN part harder. Within a few microseconds the device tips into the conducting state – and <b>stays there by itself</b>, even when the gate has long been without current.</p>
        <p class="merke">That is the decisive difference from a transistor: the thyristor <b>fires</b> instead of controlling. It knows only “off” and “fully on”. You cannot turn it off through the gate, only by letting the load current fall below the <b>holding current</b> I<sub>H</sub> – in the AC mains this happens by itself at every zero crossing.</p>
        <p>Hence the typical application, <b>phase-angle control</b>: in each half-wave the control circuit waits for an adjustable angle and then fires. The later the firing, the smaller the remaining piece of voltage and the lower the power. Because the thyristor conducts only one polarity, it also acts as a rectifier; for both half-waves you use two thyristors back to back or a <a href="#triac">triac</a>.</p>
        <p>Two things need care: too steep a voltage rise can fire the thyristor unintentionally (<b>du/dt firing</b>, which is why an RC network called a <i>snubber</i> is often fitted in parallel), and after turn-off it needs its <b>turn-off time</b> before it can block voltage again.</p>`,
      formeln: `
        <span class="formel">u(t) = û · sin(2π·f·t) &nbsp;&nbsp; (mains voltage, û ≈ 325 V for 230 V AC)</span>
        <span class="formel">U<sub>rms</sub> = û/2 · √(1 − α/π + sin(2α)/(2π)) &nbsp;&nbsp; (RMS value after firing at angle α, one half-wave)</span>
        <span class="formel">P = U<sub>rms</sub>² / R &nbsp;&nbsp; (power in a resistive load)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>U<sub>DRM</sub> / U<sub>RRM</sub></td><td>blocking voltage, forward and reverse</td><td>400 V … 8 kV</td></tr>
          <tr><td>I<sub>T(AV)</sub></td><td>continuous current (average)</td><td>1 A … 5000 A</td></tr>
          <tr><td>I<sub>GT</sub></td><td>gate trigger current</td><td>0.2 … 50 mA</td></tr>
          <tr><td>I<sub>H</sub></td><td>holding current – below it the device turns off</td><td>5 … 100 mA</td></tr>
          <tr><td>t<sub>q</sub></td><td>turn-off time</td><td>15 … 400 µs</td></tr>
          <tr><td>U<sub>T</sub></td><td>forward voltage when conducting</td><td>1 … 2 V</td></tr>
        </table>
        <p class="klein">Guide values. In the animation: 230 V AC, 50 Hz, forward voltage 1.5 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Dimmers and speed controllers</b> for lamps, drills and fans (usually as a triac)</li>
          <li><b>Soft starters</b> for large motors, to limit the inrush current</li>
          <li><b>Controlled rectifiers</b> in electroplating, welding and railway converters</li>
          <li><b>High-voltage direct current transmission</b> (HVDC) with press-pack discs in series</li>
          <li><b>Crowbar protection</b>: on overvoltage a thyristor fires and shorts the supply until the fuse blows</li>
          <li><b>Ignition systems</b> and flash units that discharge a capacitor in an instant</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#diac">diac</a>:</b> the classic dimmer circuit – an RC network shifts the phase, the diac breaks over at about 32 V and delivers the firing pulse.</li>
          <li><b>With a <a href="#kondensator">capacitor</a> and a <a href="#widerstand">resistor</a> (snubber):</b> limits the rate of voltage rise and prevents unintended firing.</li>
          <li><b>With a <a href="#drossel">choke</a>:</b> takes the edge off the steep current steps that phase control produces and that would otherwise reach the mains as interference.</li>
          <li><b>With an optocoupler:</b> isolates the control electronics from the mains – mandatory in every safe dimmer circuit.</li>
          <li><b>With a <a href="#triac">triac</a>:</b> the triac is effectively a pair of thyristors for both half-waves.</li>
          <li><b>With an <a href="#igbt">IGBT</a>:</b> the modern rival – it can be turned off, but is less rugged at very large currents.</li>
        </ul>`,
    },
  },

  triac: {
    name: 'Triac',
    kurz: 'Two thyristors in one package: it switches both half-waves and is the heart of every dimmer.',
    sims: [{ titel: 'Phase control on both half-waves – the dimmer', beschreibung: 'The triac fires again in every half-wave. Compare the lamp brightness with the single thyristor: at the same angle twice as much power arrives here. Switch to an inductive load and see why a snubber is needed. <i>Slow motion 25×.</i>' }],
    abschnitte: {
      aufbau: `
        <p>A triac (from <i>triode for alternating current</i>) is essentially an <b>anti-parallel pair of thyristors on one chip</b>: two four-layer structures that conduct in opposite directions and share a common gate.</p>
        <p>Because there is no longer a “top” and “bottom”, the load terminals are not called anode and cathode but <b>MT1</b> and <b>MT2</b> (main terminal). The <b>gate</b> always refers to MT1.</p>
        <p>Typical packages are TO‑220 and the insulated TO‑220 case for 4 to 25 A, as found in every dimmer and in washing-machine controllers.</p>`,
      funktion: `
        <p>The triac fires like a thyristor, but in <b>both half-waves</b>. It therefore uses the whole sine wave and reaches full power when fired early – a single thyristor would only manage half. It turns off by itself again: at every zero crossing the current falls below the holding current.</p>
        <p>Depending on the polarity of MT2 and the gate there are <b>four firing quadrants</b>. Quadrants I and III (gate with the same polarity as MT2) need the smallest trigger current; quadrant IV is the least sensitive and is often avoided entirely. So-called <b>snubberless</b> or four-quadrant types are particularly forgiving here.</p>
        <p class="merke">The biggest pitfall with a triac is <b>commutation with an inductive load</b>: there, current and voltage are shifted against each other. At the zero crossing of the current there is already voltage across the device again – if it rises too steeply, the triac immediately fires again by itself and never turns off. That is why it gets an <b>RC network</b> (snubber) in parallel, typically 100 Ω with 100 nF.</p>
        <p>Because phase control switches the current on hard, harmonics and interference arise. An <b>interference-suppression choke</b> therefore belongs in every dimmer. Electronic transformers and LED lamps often cope badly with this kind of control – hence the word “dimmable” on the packaging.</p>`,
      formeln: `
        <span class="formel">U<sub>rms</sub> = û/√2 · √(1 − α/π + sin(2α)/(2π)) &nbsp;&nbsp; (both half-waves phase-controlled)</span>
        <span class="formel">P = U<sub>rms</sub>² / R &nbsp;&nbsp; (resistive load)</span>
        <span class="formel">α = 0° → full power &nbsp;·&nbsp; α = 90° → half power &nbsp;·&nbsp; α = 180° → off</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>U<sub>DRM</sub></td><td>blocking voltage</td><td>400 … 800 V (mains: 600 V and up)</td></tr>
          <tr><td>I<sub>T(RMS)</sub></td><td>continuous current</td><td>4 … 40 A</td></tr>
          <tr><td>I<sub>GT</sub></td><td>gate trigger current</td><td>5 … 50 mA</td></tr>
          <tr><td>I<sub>H</sub></td><td>holding current</td><td>10 … 60 mA</td></tr>
          <tr><td>(du/dt)<sub>c</sub></td><td>permitted rate of voltage rise during commutation</td><td>5 … 50 V/µs</td></tr>
          <tr><td>Example</td><td>BTA16-600B</td><td>600 V, 16 A, insulated package</td></tr>
        </table>
        <p class="klein">Guide values. In the animation: 230 V AC, 50 Hz, forward voltage 1.5 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Dimmers</b> for incandescent lamps and dimmable LED lamps</li>
          <li><b>Speed control</b> of drills, fans and vacuum cleaners</li>
          <li><b>Heating control</b> in soldering stations, ovens and fan heaters</li>
          <li><b>Switching instead of a relay</b> in washing machines and coffee makers – silent and without contact erosion</li>
          <li><b>Solid-state relays</b>: optocoupler and triac in one package</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#diac">diac</a>:</b> the classic dimmer circuit – RC network, diac, triac, nothing more is needed.</li>
          <li><b>With a <a href="#kondensator">capacitor</a> and a <a href="#widerstand">resistor</a>:</b> as a snubber against unintended firing with an inductive load.</li>
          <li><b>With a <a href="#drossel">choke</a>:</b> an interference-suppression choke against the steep current edges.</li>
          <li><b>With an optocoupler (opto-triac):</b> isolates the control side safely from the mains; many types fire only at the zero crossing and therefore cause hardly any interference.</li>
          <li><b>With a <a href="#thyristor">thyristor</a>:</b> the same mechanism, but in one direction only; at very large currents two thyristors are still used instead of one triac.</li>
          <li><b>With a <a href="#varistor">varistor</a>:</b> catches mains spikes that might otherwise break through the triac.</li>
        </ul>`,
    },
  },

  diac: {
    name: 'Diac',
    kurz: 'The firing helper: it blocks up to about 32 V and then breaks down abruptly – in both directions.',
    sims: [{ titel: 'The dimmer: RC network, diac, triac', beschreibung: 'The complete dimmer circuit. Turn the potentiometer and follow how the capacitor voltage works its way towards the breakover voltage sooner or later. Once it reaches 32 V the diac breaks over and fires the triac. <i>Slow motion 25×.</i>' }],
    abschnitte: {
      aufbau: `
        <p>A diac (from <i>diode for alternating current</i>) is a <b>symmetrical three-layer device</b> – usually N‑P‑N – with no control terminal at all. Both terminals are equivalent; there is no polarity, so they are simply called A1 and A2.</p>
        <p>It comes in a tiny glass or plastic case like a small diode. The most common type is the <b>DB3</b>, breaking over at 32 V ± 4 V.</p>
        <p>Combined with a triac in the same package it becomes a <b>quadrac</b> – a complete AC switch in one component.</p>`,
      funktion: `
        <p>Up to the <b>breakover voltage</b> U<sub>BO</sub> the diac blocks and passes only a few microamps. Once it is exceeded, the device breaks down like an avalanche – and in such a way that the voltage across it <b>collapses</b>, typically by 5 to 10 V. This <b>breakback</b> is the real trick: the charge stored in the capacitor discharges at once and produces a strong, short current pulse – exactly what a thyristor or triac needs for clean firing.</p>
        <p class="merke">A device with a <b>negative resistance region</b>: more current means less voltage there. That is why a diac cannot conduct “a little” – it either breaks over or it blocks.</p>
        <p>Because it behaves identically in both directions, it fires the triac at the same angle in the positive and the negative half-wave. Without a diac a triac would fire unevenly at small trigger currents, and differently in each half-wave – the lamp would flicker at 50 Hz.</p>
        <p>The classic dimmer circuit therefore consists of only four parts: a <b>potentiometer</b> and a <b>capacitor</b> form an RC network that shifts the phase; as soon as the capacitor voltage reaches the breakover voltage, the <b>diac</b> fires the <b>triac</b>. The larger the resistance, the later the breakover voltage is reached and the dimmer the lamp.</p>`,
      formeln: `
        <span class="formel">u<sub>C</sub>(t) = û · sin(ωt − φ) · R/√(R² + 1/(ωC)²) &nbsp;&nbsp; (voltage across the RC network, phase-shifted)</span>
        <span class="formel">φ = arctan(1/(ωRC)) &nbsp;&nbsp; (phase shift – it sets the firing angle)</span>
        <span class="formel">u<sub>C</sub> ≥ U<sub>BO</sub> → the diac breaks over → pulse into the gate</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical (DB3)</th></tr>
          <tr><td>U<sub>BO</sub></td><td>breakover voltage</td><td>32 V ± 4 V</td></tr>
          <tr><td>ΔU</td><td>breakback when it trips</td><td>≥ 5 V (typically 9 V)</td></tr>
          <tr><td>I<sub>BO</sub></td><td>current at breakover</td><td>≤ 50 µA</td></tr>
          <tr><td>I<sub>pulse</sub></td><td>peak current of the firing pulse</td><td>2 A for 20 µs</td></tr>
          <tr><td>Symmetry</td><td>difference between the two directions</td><td>≤ 3 V</td></tr>
        </table>
        <p class="klein">Guide values. In the animation: breakover voltage 32 V, breakback 6 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Firing triacs</b> in dimmers, speed controllers and heating regulators – by far the most common use</li>
          <li><b>Firing thyristors</b> in controlled rectifiers</li>
          <li><b>Starter circuits</b> for fluorescent-lamp ballasts</li>
          <li><b>Relaxation oscillators</b>: together with an RC network it forms a simple sawtooth generator</li>
          <li><b>Quadrac</b>: diac and triac in one package as a ready-made AC switch</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#triac">triac</a>:</b> the standard pair in a dimmer – the diac supplies the pulse, the triac switches the power.</li>
          <li><b>With a <a href="#potentiometer">potentiometer</a> and a <a href="#kondensator">capacitor</a>:</b> the RC network sets the firing angle through its phase shift, and with it the brightness.</li>
          <li><b>With a <a href="#thyristor">thyristor</a>:</b> works just the same, but for one half-wave.</li>
          <li><b>With a <a href="#zdiode">Zener diode</a>:</b> both have a breakdown voltage – but the Zener diode holds it constant, while the diac collapses and breaks over.</li>
          <li><b>With a <a href="#varistor">varistor</a>:</b> both work symmetrically; the varistor limits energy, the diac switches.</li>
        </ul>`,
    },
  },

ne555: {
    name: 'Timer NE555',
    kurz: 'The most-built chip in the world: from two resistors and a capacitor it makes a clock, a blinker or a delay.',
    sims: [{ titel: 'Astable multivibrator: the blinker', beschreibung: 'The capacitor swings between ⅓ and ⅔ of the supply voltage. Change R₁, R₂ and C and watch frequency and duty cycle follow – the supply voltage plays no part in it.' }],
    abschnitte: {
      aufbau: `
        <p>The NE555 is an <b>integrated circuit</b> with eight pins, designed in 1971 by Hans Camenzind. Inside are about 25 transistors, two diodes and fifteen resistors, arranged as five blocks:</p>
        <ul>
          <li>a <b>resistor chain</b> of three equal resistors (hence the name “555”) that divides the supply voltage into thirds,</li>
          <li>two <b>comparators</b> that compare a voltage with ⅓ U<sub>B</sub> and ⅔ U<sub>B</sub>,</li>
          <li>a <b>flip-flop</b> that remembers which state the timer is in,</li>
          <li>a <b>push-pull output stage</b> that can source or sink up to 200 mA,</li>
          <li>a <b>discharge transistor</b> that empties the capacitor again.</li>
        </ul>
        <p>The eight pins are: 1 ground, 2 trigger, 3 output, 4 reset, 5 control voltage, 6 threshold, 7 discharge, 8 supply. The modern CMOS version (<b>TLC555</b>, <b>ICM7555</b>) needs microamps instead of milliamps and works from 2 V upwards.</p>`,
      funktion: `
        <p>Most often the 555 runs as an <b>astable multivibrator</b>, that is, a square-wave generator. The sequence is an endless back and forth:</p>
        <ol>
          <li>The capacitor charges through R<sub>1</sub> <i>and</i> R<sub>2</sub>. The output is <b>high</b>.</li>
          <li>When it reaches <b>⅔ U<sub>B</sub></b>, the upper comparator flips the flip-flop: output <b>low</b>, and the discharge transistor turns on.</li>
          <li>The capacitor discharges through R<sub>2</sub> into the discharge pin.</li>
          <li>At <b>⅓ U<sub>B</sub></b> the lower comparator flips it back – and it all starts again.</li>
        </ol>
        <p class="merke">Because both thresholds come from the same divider chain, the frequency is <b>independent of the supply voltage</b>. Whether 5 V or 15 V: the blinker blinks at the same rate. Only R<sub>1</sub>, R<sub>2</sub> and C set the time.</p>
        <p>While charging, R<sub>1</sub>+R<sub>2</sub> act; while discharging, only R<sub>2</sub>. The high time is therefore always longer than the low time – the duty cycle never falls below 50 %. If you need exactly 50 %, put a diode across R<sub>2</sub> or divide the frequency by two.</p>
        <p>In the second basic circuit, the <b>monostable</b>, a short pulse at the trigger produces exactly one output pulse of length t = 1.1 · R · C – the classic delay, for example for a staircase light.</p>`,
      formeln: `
        <span class="formel">t<sub>high</sub> = 0.693 · (R<sub>1</sub> + R<sub>2</sub>) · C &nbsp;&nbsp; (charging through both resistors)</span>
        <span class="formel">t<sub>low</sub> = 0.693 · R<sub>2</sub> · C &nbsp;&nbsp; (discharging through R<sub>2</sub>)</span>
        <span class="formel">f = 1.44 / ((R<sub>1</sub> + 2·R<sub>2</sub>) · C)</span>
        <span class="formel">duty cycle = (R<sub>1</sub> + R<sub>2</sub>) / (R<sub>1</sub> + 2·R<sub>2</sub>) &nbsp;&nbsp; (always &gt; 50 %)</span>
        <span class="formel">monostable: t = 1.1 · R · C</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>NE555 (bipolar)</th><th>TLC555 (CMOS)</th></tr>
          <tr><td>U<sub>B</sub></td><td>supply voltage</td><td>4.5 … 16 V</td><td>2 … 15 V</td></tr>
          <tr><td>I<sub>quiescent</sub></td><td>own consumption</td><td>3 … 10 mA</td><td>180 µA</td></tr>
          <tr><td>I<sub>out</sub></td><td>output current</td><td>±200 mA</td><td>±10 mA (100 mA sink)</td></tr>
          <tr><td>f<sub>max</sub></td><td>upper frequency</td><td>≈ 100 kHz</td><td>≈ 2 MHz</td></tr>
          <tr><td>Accuracy</td><td>deviation of the time</td><td colspan="2">1 … 3 % (set by the capacitor)</td></tr>
        </table>
        <p class="klein">Guide values. In the animation: 9 V supply.</p>`,
      anwendungen: `
        <ul>
          <li><b>Blinking lights</b> and chaser lights, often the first home-built electronics project</li>
          <li><b>Clock generation</b> for counters, shift registers and simple digital circuits</li>
          <li><b>Delays</b> as a monostable: staircase lighting, fan run-on</li>
          <li><b>Tone generators</b> and simple sirens (two 555s in a row)</li>
          <li><b>Pulse-width modulation</b> for dimming an LED or driving a motor</li>
          <li><b>Debouncing</b> push buttons and producing clean pulses</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#widerstand">resistor</a> and a <a href="#kondensator">capacitor</a>:</b> they alone set the time – the 555 is only the switch around them.</li>
          <li><b>With an <a href="#elko">electrolytic capacitor</a>:</b> for long times; its ±20 % tolerance then sets the accuracy.</li>
          <li><b>With an <a href="#led">LED</a> and a series resistor:</b> straight at the output, which delivers up to 200 mA.</li>
          <li><b>With a <a href="#transistor">transistor</a> or a <a href="#mosfet">MOSFET</a>:</b> when more current is needed than the output provides.</li>
          <li><b>With a decoupling capacitor (100 nF):</b> mandatory right at the supply pins – the output stage draws strong current spikes when it switches.</li>
          <li><b>With a <a href="#relais">relay</a>:</b> as a time switch; then a flyback diode belongs with it.</li>
        </ul>`,
    },
  },

  opv: {
    name: 'Operational amplifier',
    kurz: 'The workhorse of analogue electronics: it amplifies so strongly that only the circuitry around it decides what it does.',
    sims: [{ titel: 'Non-inverting amplifier: two resistors decide everything', beschreibung: 'The gain is 1 + R₂/R₁. Turn the input voltage up until the output hits the supply – that is the end of it, however large the gain would be on paper. Switch the feedback off and the op-amp becomes a comparator.' }],
    abschnitte: {
      aufbau: `
        <p>An operational amplifier (op-amp) is an integrated circuit of twenty to a hundred transistors. From the outside only five pins matter: the <b>inverting input</b> (−), the <b>non-inverting input</b> (+), the <b>output</b> and the two supply pins.</p>
        <p>Inside, three stages work together: a <b>differential amplifier</b> at the input, a voltage amplifier stage with very high gain, and a <b>push-pull output stage</b> that can deliver current. The name comes from the analogue computers of the 1940s, where such amplifiers carried out mathematical <i>operations</i>: adding, integrating, differentiating.</p>
        <p>Depending on the input stage there are types with bipolar transistors (<b>LM358</b>, <b>µA741</b>) and types with <a href="#jfet">JFET</a> or CMOS inputs (<b>TL071</b>, <b>LMC6482</b>) that need almost no input current.</p>`,
      funktion: `
        <p>On its own an op-amp is hardly usable: its open-loop gain is 100,000 or more. A single millivolt between the inputs drives the output to the rail. It becomes useful only through <b>negative feedback</b> – part of the output is fed back to the inverting input.</p>
        <p class="merke">From this follow the two “golden rules”: the op-amp adjusts its output until the <b>voltage difference between the inputs is zero</b> (a virtual short), and it <b>draws practically no current</b> from the inputs. With those two sentences almost any op-amp circuit can be worked out in your head.</p>
        <p>The gain is then set by two resistors only. For the <b>non-inverting amplifier</b> it is 1 + R<sub>2</sub>/R<sub>1</sub>, for the <b>inverting</b> one −R<sub>2</sub>/R<sub>1</sub>. Other basic circuits: voltage follower (gain 1, but very high input resistance), summing amplifier, integrator, difference amplifier and active filters.</p>
        <p>There are limits all the same. The output does not quite reach the supply voltage – except in <b>rail-to-rail</b> types. The <b>gain-bandwidth product</b> is constant: an op-amp with 1 MHz manages only 100 kHz at a gain of ten. And the <b>slew rate</b> limits how fast the output can move.</p>
        <p>Without feedback the op-amp becomes a <b>comparator</b>: it only compares and jumps to the upper or lower rail. For that purpose there are dedicated, faster devices (LM393).</p>`,
      formeln: `
        <span class="formel">non-inverting: &nbsp; V = 1 + R<sub>2</sub> / R<sub>1</sub></span>
        <span class="formel">inverting: &nbsp; V = − R<sub>2</sub> / R<sub>1</sub></span>
        <span class="formel">U<sub>out</sub> = V · U<sub>in</sub>, &nbsp; limited by the supply</span>
        <span class="formel">f<sub>cut-off</sub> = GBP / V &nbsp;&nbsp; (gain-bandwidth product divided by the gain)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>LM358</th><th>TL071</th></tr>
          <tr><td>V<sub>0</sub></td><td>open-loop gain</td><td>100 dB (100,000×)</td><td>106 dB</td></tr>
          <tr><td>GBP</td><td>gain-bandwidth product</td><td>0.7 … 1.1 MHz</td><td>4 MHz</td></tr>
          <tr><td>SR</td><td>slew rate</td><td>0.3 V/µs</td><td>16 V/µs</td></tr>
          <tr><td>I<sub>B</sub></td><td>input current</td><td>20 nA</td><td>20 pA (JFET)</td></tr>
          <tr><td>U<sub>os</sub></td><td>offset voltage</td><td>2 mV</td><td>3 mV</td></tr>
          <tr><td>U<sub>B</sub></td><td>supply</td><td>3 … 30 V (single too)</td><td>±3 … ±18 V</td></tr>
        </table>
        <p class="klein">Guide values. In the animation: single supply of 12 V, output usable up to about 10.8 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Measuring amplifiers</b> for sensor signals – thermocouple, strain gauge, microphone</li>
          <li><b>Active filters</b> in audio equipment and instruments</li>
          <li><b>Buffers</b> between a high-impedance source and a low-impedance load</li>
          <li><b>Comparators</b> and Schmitt triggers for switching thresholds</li>
          <li><b>Current-to-voltage converters</b> behind a <a href="#fotodiode">photodiode</a></li>
          <li><b>Control amplifiers</b> in power supplies and motor controllers</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With two <a href="#widerstand">resistors</a>:</b> they alone set the gain – the op-amp only carries it out.</li>
          <li><b>With a <a href="#kondensator">capacitor</a> in the feedback path:</b> the amplifier becomes an integrator or an active filter.</li>
          <li><b>With a <a href="#fotodiode">photodiode</a>:</b> as a transimpedance amplifier – the classic of light measurement.</li>
          <li><b>With a <a href="#jfet">JFET</a>:</b> as the input stage for the highest input resistance (TL071).</li>
          <li><b>With a <a href="#zdiode">Zener diode</a>:</b> as the reference the op-amp compares against or regulates to.</li>
          <li><b>With decoupling capacitors:</b> 100 nF at both supply pins – otherwise the circuit likes to oscillate.</li>
        </ul>`,
    },
  },

  spannungsregler: {
    name: 'Voltage regulator',
    kurz: 'Turns a varying voltage into a fixed one – and burns off the rest as heat.',
    sims: [{ titel: 'A fixed voltage, paid for with heat', beschreibung: 'Move the input voltage and the load current. Watch how the output stays stubbornly at 5 V – until the input falls below the dropout limit. The thermometer shows what the regulator burns off in the process.' }],
    abschnitte: {
      aufbau: `
        <p>A linear regulator is essentially a <b>controlled valve</b>: a series transistor between input and output whose resistance is adjusted continuously so that the output voltage stays constant. Around it sit a <b>reference voltage</b> (usually a bandgap reference of 1.25 V), an <b>error amplifier</b> comparing the output with the reference, and protection circuits against overcurrent and overtemperature.</p>
        <p>The classic is the <b>78xx</b> series with a fixed output voltage (7805 = 5 V, 7812 = 12 V) in a TO‑220 package with three legs: input, ground, output. Adjustable is the <b>LM317</b>: two resistors set the output voltage between 1.25 V and 37 V.</p>
        <p>Modern <b>LDO</b> regulators (low dropout, such as the AMS1117 or MCP1700) need only 0.2 to 1.2 V between input and output instead of two volts, because they use a P-channel MOSFET as the valve instead of a Darlington pair.</p>`,
      funktion: `
        <p>The control loop works without pause: a divider feeds part of the output voltage back to the error amplifier, which compares it with the reference. If the output falls, the valve opens further; if it rises, the valve closes. Because this happens very quickly, the output voltage stays stable even with a varying load and a varying input voltage.</p>
        <p class="merke">The price is <b>heat</b>: the regulator burns the whole excess voltage times the current. From 12 V down to 5 V at 1 A that is 7 W – more than the 5 W that reach the load. The efficiency is simply U<sub>out</sub>/U<sub>in</sub>.</p>
        <p>Downwards there is the <b>dropout limit</b>: if the input voltage falls to about two volts above the output voltage (below 7 V for the 7805), the regulator can no longer regulate – the output collapses and follows the input.</p>
        <p>Two protections are built in: <b>current limiting</b> (about 1.5 A in the 7805) and <b>thermal shutdown</b> at about 150 °C chip temperature. An overloaded regulator is therefore not destroyed but switches itself off in intervals.</p>
        <p>Where efficiency matters, a <b>switching regulator</b> is used instead: it chops the voltage and reshapes it through an inductor and a capacitor, reaching 85 to 95 % – but it is noisier in the electrical sense and needs more components.</p>`,
      formeln: `
        <span class="formel">P<sub>loss</sub> = (U<sub>in</sub> − U<sub>out</sub>) · I<sub>out</sub></span>
        <span class="formel">η = U<sub>out</sub> / U<sub>in</sub> &nbsp;&nbsp; (efficiency of a linear regulator)</span>
        <span class="formel">U<sub>in</sub> ≥ U<sub>out</sub> + U<sub>dropout</sub> &nbsp;&nbsp; (otherwise regulation breaks down)</span>
        <span class="formel">LM317: &nbsp; U<sub>out</sub> = 1.25 V · (1 + R<sub>2</sub>/R<sub>1</sub>)</span>
        <span class="formel">ϑ<sub>chip</sub> = ϑ<sub>ambient</sub> + P<sub>loss</sub> · R<sub>th</sub></span>
        <table>
          <tr><th>Rating</th><th>7805</th><th>LM317</th><th>MCP1700 (LDO)</th></tr>
          <tr><td>Output voltage</td><td>5 V fixed</td><td>1.25 … 37 V</td><td>2.5 / 3.0 / 3.3 V</td></tr>
          <tr><td>Current</td><td>1 A (1.5 A briefly)</td><td>1.5 A</td><td>250 mA</td></tr>
          <tr><td>Dropout</td><td>2 V</td><td>3 V</td><td>0.18 V</td></tr>
          <tr><td>Own consumption</td><td>3.2 mA</td><td>3.5 mA</td><td>1.6 µA</td></tr>
          <tr><td>Thermal resistance</td><td colspan="2">TO‑220 without a heat sink ≈ 65 K/W, with one 3 … 10 K/W</td><td>SOT‑23</td></tr>
        </table>
        <p class="klein">Guide values. In the animation: 7805 with 5 V output, dropout 2 V, ambient 25 °C.</p>`,
      anwendungen: `
        <ul>
          <li><b>Power supplies</b> for hobby circuits, microcontrollers and instruments</li>
          <li><b>Clean supply</b> for sensitive analogue circuits – a linear regulator is far quieter than a switching one</li>
          <li><b>From a car battery</b> (12 to 14 V) down to 5 V for add-on devices</li>
          <li><b>Constant-current source</b> with the LM317: a single resistor is enough</li>
          <li><b>Post-regulation</b> behind a switching regulator when its residual ripple is a nuisance</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an <a href="#elko">electrolytic capacitor</a>:</b> 330 nF at the input, 100 µF at the output – without them the regulator tends to oscillate.</li>
          <li><b>With a <a href="#brueckengleichrichter">bridge rectifier</a> and a smoothing capacitor:</b> the classic power-supply chain of transformer → rectifier → smoothing → regulator.</li>
          <li><b>With a heat sink:</b> essential from about one watt of loss; the heat has to go somewhere, or the thermal shutdown cuts in.</li>
          <li><b>With a <a href="#diode">diode</a>:</b> a protection diode from output to input stops a charged output capacitor from driving the regulator backwards.</li>
          <li><b>With a <a href="#drossel">choke</a> and a <a href="#mosfet">MOSFET</a>:</b> the parts of a switching regulator, which does the same job at a higher efficiency.</li>
          <li><b>With a <a href="#zdiode">Zener diode</a>:</b> the simple predecessor – it also stabilises, but without a control loop and only for small currents.</li>
        </ul>`,
    },
  },

logikgatter: {
    name: 'Logic gate',
    kurz: 'The basic building blocks of every computer: they combine zeros and ones according to fixed rules – AND, OR, NOT and their relatives.',
    sims: [
      { titel: 'Try out gates: push-buttons, LED and truth table', beschreibung: 'Choose a gate and press push-buttons A and B (buttons on the right, or click the push-buttons in the circuit directly). The LED shows the output, and the matching row of the truth table lights up. Highlighted wires carry 1 (5 V).' },
    ],
    abschnitte: {
      aufbau: `
        <p>A logic gate is a small circuit that knows only two states: <b>0</b> (low, no voltage) and <b>1</b> (high, close to the supply voltage). From one or more inputs it forms an output according to a fixed rule. Several identical gates sit in one package: the <b>74HC00</b> contains four NAND gates with two inputs each in a 14-pin package; pin 7 is ground, pin 14 the supply.</p>
        <p>Today almost all gates use <b>CMOS</b> technology (“complementary metal-oxide semiconductor”): each input drives a pair made of a <a href="#pmosfet">P-channel MOSFET</a> and an <a href="#mosfet">N-channel MOSFET</a>. The P transistors pull the output up to the supply, the N transistors pull it down to ground. A <b>NAND gate</b> needs exactly four transistors:</p>
        <ul>
          <li>two <b>P-MOSFETs in parallel</b> between supply and output – if even one input is 0, one of them conducts and the output becomes 1,</li>
          <li>two <b>N-MOSFETs in series</b> between output and ground – only if both inputs are 1 do both conduct and pull the output to 0.</li>
        </ul>
        <p>Because one of the two halves is always off, practically no current flows at rest – CMOS gates only use energy while switching. An <b>inverter</b> (NOT) manages with two transistors; AND and OR are internally a NAND or NOR followed by an inverter, i.e. six transistors.</p>
        <p>The older <b>TTL</b> technology (“transistor-transistor logic”, 74xx series from 1964) works with <a href="#transistor">bipolar transistors</a>, needs exactly 5 V and draws several milliamps even at rest. The <b>74HCT</b> series is CMOS with TTL-compatible input thresholds; the older <b>CD4000</b> series (CD4011 = four NAND) accepts 3 to 18 V.</p>`,
      funktion: `
        <p>Every gate can be described completely by its <b>truth table</b>: it lists all combinations of the inputs and the resulting output. With two inputs that is four rows.</p>
        <table>
          <tr><th>Gate</th><th>Symbol DIN EN 60617</th><th>American shape</th><th>Rule</th></tr>
          <tr><td>AND</td><td>rectangle with “&amp;”</td><td>D shape, straight back</td><td>1 only if all inputs are 1</td></tr>
          <tr><td>OR</td><td>rectangle with “≥1”</td><td>shield with curved back</td><td>1 if at least one input is 1</td></tr>
          <tr><td>NOT</td><td>rectangle with “1”, circle at the output</td><td>triangle with circle</td><td>inverts the input</td></tr>
          <tr><td>NAND</td><td>“&amp;” with circle at the output</td><td>D shape with circle</td><td>0 only if all inputs are 1</td></tr>
          <tr><td>NOR</td><td>“≥1” with circle at the output</td><td>shield with circle</td><td>1 only if all inputs are 0</td></tr>
          <tr><td>XOR (exclusive OR)</td><td>rectangle with “=1”</td><td>shield with an extra arc at the input</td><td>1 if exactly one input is 1</td></tr>
        </table>
        <p>The small <b>circle</b> at the output is called <b>negation</b> and means “inverted”. In Europe the standard DIN EN 60617-12 prescribes the rectangular shape; American datasheets and many textbooks use the rounded “distinctive shapes” to ANSI/IEEE Std 91 – both mean the same.</p>
        <p class="merke">Any logic at all can be built from <b>NAND gates alone</b>: connecting both inputs gives a NOT; a NAND followed by a NOT gives AND. The same is true for NOR. That is why NAND and NOR are called <b>universal gates</b>.</p>
        <p>So that a gate tells 0 and 1 apart reliably, <b>level ranges</b> are defined. Between the highest low level and the lowest high level lies a forbidden zone. An output always delivers its level with a safety margin to the input threshold of the next gate – this <b>noise margin</b> ensures that small disturbances on the wire do not turn into wrong bits.</p>
        <p>An <b>open CMOS input</b> is dangerous: it takes on some random voltage, often exactly half the supply; both transistors conduct half-way, the gate gets warm and the output jitters. That is why in the animation a <b>pull-down resistor</b> (10 kΩ to ground) holds each input at 0 as long as the button is not pressed. Unused inputs are always tied firmly to ground or the supply.</p>`,
      formeln: `
        <span class="formel">AND: Q = A ∧ B &nbsp;&nbsp; OR: Q = A ∨ B &nbsp;&nbsp; NOT: Q = ¬A</span>
        <span class="formel">NAND: Q = ¬(A ∧ B) &nbsp;&nbsp; NOR: Q = ¬(A ∨ B) &nbsp;&nbsp; XOR: Q = A ⊕ B</span>
        <span class="formel">De Morgan: ¬(A ∧ B) = ¬A ∨ ¬B &nbsp;&nbsp;·&nbsp;&nbsp; ¬(A ∨ B) = ¬A ∧ ¬B</span>
        <span class="formel">Noise margin: U<sub>OH,min</sub> − U<sub>IH,min</sub> or U<sub>IL,max</sub> − U<sub>OL,max</sub></span>
        <span class="formel">LED at the output: I = (U<sub>OH</sub> − U<sub>LED</sub>) / R<sub>V</sub> = (4.8 V − 2 V) / 330 Ω ≈ 8.5 mA</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>74LS00 (TTL)</th><th>74HC00 (CMOS)</th><th>CD4011B (CMOS)</th></tr>
          <tr><td>U<sub>B</sub></td><td>supply voltage</td><td>4.75 … 5.25 V</td><td>2 … 6 V</td><td>3 … 18 V</td></tr>
          <tr><td>U<sub>IH</sub></td><td>reliably detected 1</td><td>≥ 2.0 V</td><td>≥ 3.15 V (at 4.5 V)</td><td>≥ 3.5 V (at 5 V)</td></tr>
          <tr><td>U<sub>IL</sub></td><td>reliably detected 0</td><td>≤ 0.8 V</td><td>≤ 1.35 V (at 4.5 V)</td><td>≤ 1.5 V (at 5 V)</td></tr>
          <tr><td>U<sub>OH</sub></td><td>output high</td><td>≥ 2.5 V</td><td>≥ 3.98 V at 4 mA</td><td>≈ 4.95 V (unloaded)</td></tr>
          <tr><td>U<sub>OL</sub></td><td>output low</td><td>≤ 0.5 V</td><td>≤ 0.26 V at 4 mA</td><td>≤ 0.05 V (unloaded)</td></tr>
          <tr><td>I<sub>O</sub></td><td>output current</td><td>−0.4 / +8 mA</td><td>±4 mA (max. ±25 mA)</td><td>≈ ±0.5 mA</td></tr>
          <tr><td>t<sub>pd</sub></td><td>delay input → output</td><td>≈ 10 ns</td><td>≈ 9 ns</td><td>≈ 125 ns</td></tr>
          <tr><td>I<sub>quiescent</sub></td><td>quiescent current per package</td><td>≈ 0.8 … 2.4 mA</td><td>≤ 2 µA</td><td>≤ 1 µA</td></tr>
        </table>
        <p class="klein">Typical values from common datasheets. In the animation: 5 V supply, output loaded with 330 Ω and a red LED.</p>`,
      anwendungen: `
        <ul>
          <li><b>Arithmetic units</b> in processors: a half adder is an XOR (sum) plus an AND (carry) – billions of such gates sit in every computer.</li>
          <li><b>Interlocks</b>: a machine only runs if the guard door is closed AND the start button is pressed (AND gate).</li>
          <li><b>Alarm systems</b>: alarm as soon as window 1 OR window 2 OR the door is open.</li>
          <li><b>Two-way switching</b> done electronically: XOR – either of the two switches can toggle the light.</li>
          <li><b>Signal conditioning</b>: inverters with Schmitt-trigger inputs (74HC14) clean up noisy edges, debounce push-buttons and form simple oscillators.</li>
          <li><b>Level shifting</b> between 3.3 V and 5 V devices, for example with 74HCT gates.</li>
          <li><b>Memory</b>: two NAND or NOR gates fed back to each other form a <a href="#flipflop">flip-flop</a>.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#widerstand">resistor</a>:</b> as pull-up or pull-down on inputs that would otherwise float (push-buttons, switches), and as the series resistor of every LED.</li>
          <li><b>With an <a href="#led">LED</a>:</b> a 74HC output drives an LED directly with a few milliamps; for more current you need a <a href="#transistor">transistor</a> or <a href="#mosfet">MOSFET</a>.</li>
          <li><b>With a <a href="#kondensator">capacitor</a>:</b> 100 nF directly between supply and ground of every package – switching causes short current spikes that would otherwise disturb the supply. Together with a resistor it forms a timing network for debouncing.</li>
          <li><b>With <a href="#flipflop">flip-flops</a> and <a href="#zaehler">counters</a>:</b> gates form their control logic, for example to reset a counter at a certain count.</li>
          <li><b>With the <a href="#ne555">NE555</a>:</b> it supplies the clock for gate circuits; a gate can switch it on and off (AND with an enable input).</li>
          <li><b>With a <a href="#relais">relay</a>:</b> only via a transistor with a flyback diode – the coil needs more current than a gate output may deliver.</li>
        </ul>`,
    },
  },

flipflop: {
    name: 'Flip-flop',
    kurz: 'The smallest memory cell in electronics: two gates fed back to each other remember one bit – even long after the button has been released.',
    sims: [
      { titel: 'RS flip-flop: two gates hold each other in place', beschreibung: 'Briefly press “set” and release it again: Q stays 1 – the flip-flop has remembered the bit. Only “reset” clears it. Press both to see the forbidden state. The feedback runs in slow motion (about 0.1 s per gate). Highlighted wires carry 1.' },
      { titel: 'D flip-flop: transfer only on the clock edge', beschreibung: 'Set the D input and give a clock pulse: only on the rising edge does Q take the value of D. Change D in between – Q stays until the next edge comes. With “continuous clock” a 0.5 Hz clock runs.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A flip-flop is a <b>bistable multivibrator</b>: a circuit with exactly two stable states, staying in either of them for as long as you like. So it stores one <b>bit</b>. Its outputs are called <b>Q</b> and <b>Q̄</b> (“Q bar”) – in normal operation Q̄ is always the opposite of Q.</p>
        <p>The simplest flip-flop, the <b>RS flip-flop</b> (also SR latch), consists of just two <a href="#logikgatter">logic gates</a> whose outputs are fed crosswise back to an input of the other. This <b>feedback</b> is the whole trick: each gate holds the other in its state.</p>
        <ul>
          <li>made of two <b>NOR gates</b>: inputs S (set) and R (reset) are <i>active high</i> – a 1 triggers the action,</li>
          <li>made of two <b>NAND gates</b>: inputs S̄ and R̄ are <i>active low</i> – a 0 triggers the action; at rest both are at 1.</li>
        </ul>
        <p>In practice <b>clocked</b> flip-flops in ready-made ICs are mostly used. The <b>74HC74</b> contains two <b>D flip-flops</b> with a clock input (C, also CLK or CP) and an additional set and reset input each (S̄<sub>D</sub>, R̄<sub>D</sub>) that act independently of the clock. The <b>CD4013</b> is its counterpart from the CMOS 4000 series for 3 to 18 V. Inside, these flip-flops consist of about six gates working as a <b>master-slave</b> pair: a first latch takes in the input while the clock is 0, a second passes it on to the output when the clock changes to 1.</p>
        <p>Other types: the <b>JK flip-flop</b> (74HC109, CD4027) also knows “toggle”; the <b>T flip-flop</b> (toggle) changes its state with every clock – the basic building block of every <a href="#zaehler">counter</a>.</p>`,
      funktion: `
        <p><b>RS flip-flop made of NOR gates:</b> a NOR only gives 1 if both inputs are 0. When S is pressed, the lower output Q̄ becomes 0. This 0 goes to the upper gate, which also has R = 0 – its output Q becomes 1. This 1 goes back to the lower gate and keeps Q̄ at 0, <b>even when S is released again</b>. Only pressing R flips everything back.</p>
        <table>
          <tr><th>S</th><th>R</th><th>Q afterwards</th><th>Meaning</th></tr>
          <tr><td>0</td><td>0</td><td>Q stays</td><td>store</td></tr>
          <tr><td>1</td><td>0</td><td>1</td><td>set</td></tr>
          <tr><td>0</td><td>1</td><td>0</td><td>reset</td></tr>
          <tr><td>1</td><td>1</td><td>Q = Q̄ = 0</td><td>forbidden</td></tr>
        </table>
        <p>The <b>forbidden state</b> S = R = 1 does not destroy anything, but it is contradictory: with the NOR flip-flop Q and Q̄ both become 0 (with the NAND flip-flop and S̄ = R̄ = 0 both become 1). If both buttons are then released <i>at the same time</i>, chance decides – the gate that is a few nanoseconds faster wins. That is why circuits are designed so that this case never occurs.</p>
        <p class="merke">A flip-flop stores because its outputs act back on its inputs: the gate that currently delivers 1 holds the other at 0 and vice versa. This works as long as the supply is present – without power the bit is lost (volatile memory, like the main memory of a computer).</p>
        <p><b>D flip-flop:</b> it has only one data input D and one clock input C. The output takes the value of D <b>exactly at the moment of the rising clock edge</b> (change from 0 to 1) and holds it until the next rising edge. If D changes between two edges, nothing happens at the output. The small <b>triangle</b> at the clock input in the symbol means exactly that: <i>edge-triggered</i>. A D flip-flop has no forbidden state.</p>
        <p>For the transfer to work reliably, D must be stable for a short time before the edge (<b>setup time</b>) and shortly after it (<b>hold time</b>). If these times are violated, the flip-flop can hang undecided between 0 and 1 for a moment – this is called <b>metastability</b>.</p>
        <p>A mechanical <b>push-button bounces</b>: its contacts spring back and forth for a few milliseconds when closing, producing many short pulses. At the clock input of a flip-flop each of them would count as an edge. In real circuits clock buttons are therefore debounced with an RC network and a Schmitt trigger or with an RS flip-flop – in the animation the buttons are ideal.</p>`,
      formeln: `
        <span class="formel">RS flip-flop (NOR): Q<sub>new</sub> = S ∨ (¬R ∧ Q) &nbsp;&nbsp; with the condition S ∧ R = 0</span>
        <span class="formel">D flip-flop: Q<sub>new</sub> = D &nbsp;&nbsp; (on the rising clock edge)</span>
        <span class="formel">T flip-flop: Q<sub>new</sub> = ¬Q &nbsp;&nbsp; (D flip-flop with Q̄ fed back to D) &nbsp;→&nbsp; f<sub>out</sub> = f<sub>clock</sub> / 2</span>
        <span class="formel">highest clock frequency: f<sub>max</sub> ≈ 1 / (t<sub>pd</sub> + t<sub>su</sub>)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>74HC74 (at 4.5 V)</th><th>CD4013B (at 5 V)</th></tr>
          <tr><td>U<sub>B</sub></td><td>supply voltage</td><td>2 … 6 V</td><td>3 … 18 V</td></tr>
          <tr><td>t<sub>pd</sub></td><td>delay clock → Q</td><td>≈ 20 ns</td><td>≈ 150 ns</td></tr>
          <tr><td>t<sub>su</sub></td><td>setup time (D before the edge)</td><td>≈ 20 ns (max.)</td><td>≈ 40 ns (max.)</td></tr>
          <tr><td>t<sub>h</sub></td><td>hold time (D after the edge)</td><td>0 ns</td><td>≈ 2 ns (max. 5 ns)</td></tr>
          <tr><td>f<sub>max</sub></td><td>highest clock frequency</td><td>≈ 31 … 50 MHz</td><td>≈ 3.5 … 7 MHz</td></tr>
          <tr><td>I<sub>O</sub></td><td>output current</td><td>±4 mA (max. ±25 mA)</td><td>≈ ±0.5 mA</td></tr>
          <tr><td>Contents</td><td>flip-flops per package</td><td>2 D-FF with set/reset</td><td>2 D-FF with set/reset</td></tr>
        </table>
        <p class="klein">Typical values from common datasheets. In the animation everything runs in heavy slow motion; the gate delay is stretched to about 0.1 s so that you can follow the switching.</p>`,
      anwendungen: `
        <ul>
          <li><b>Debouncing push-buttons</b>: an RS flip-flop with a changeover button delivers exactly one clean edge per press.</li>
          <li><b>On/off with two buttons</b>: “start” sets, “stop” resets – the classic latching circuit as it used to be built with relays.</li>
          <li><b>Registers</b> in processors: eight, 32 or 64 D flip-flops with a common clock store a whole data word.</li>
          <li><b>Frequency dividers</b> and <a href="#zaehler">counters</a>: a D flip-flop with Q̄ fed to D halves the clock; several in a chain count in binary.</li>
          <li><b>Shift registers</b>: D flip-flops in series pass on one bit per clock.</li>
          <li><b>Synchronising</b> asynchronous signals (e.g. a push-button) to the clock of a microcontroller – usually with two flip-flops in a row against metastability.</li>
          <li><b>Static RAM (SRAM)</b>: every memory cell is a tiny flip-flop made of six transistors.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#logikgatter">logic gates</a>:</b> they are its building material – and outside they form the control logic that decides when a flip-flop sets or resets.</li>
          <li><b>With <a href="#widerstand">resistors</a>:</b> as pull-down or pull-up on button inputs so that no input is left floating.</li>
          <li><b>With a <a href="#kondensator">capacitor</a>:</b> 100 nF at the supply of every IC; an RC network at the set input makes sure the flip-flop starts in a defined state at switch-on (power-on reset).</li>
          <li><b>With the <a href="#ne555">NE555</a>:</b> it supplies the clock – and itself contains an RS flip-flop that is set and reset by two comparators.</li>
          <li><b>With an <a href="#led">LED</a>:</b> shows the stored state; a 74HC output drives it directly with a series resistor.</li>
          <li><b>With a <a href="#relais">relay</a> or <a href="#mosfet">MOSFET</a>:</b> switches large loads via a driver, turned on and off by the flip-flop.</li>
        </ul>`,
    },
  },

zaehler: {
    name: 'Counters and shift registers',
    kurz: 'Flip-flops in a chain: they count clock pulses, make running lights run and turn three microcontroller pins into eight outputs.',
    sims: [
      { titel: 'Running light with the CD4017 decade counter', beschreibung: 'Every rising clock edge moves the lit LED on by one output: Q0 → Q1 → … → Q9 → Q0. Set the clock frequency and reset the counter with “Reset”. The carry output CO divides the clock by ten.' },
      { titel: '74HC595 shift register: eight outputs from three pins', beschreibung: 'The microcontroller shifts in bit by bit: “Shift bit 0” or “Shift bit 1” puts the bit on SER and gives a shift clock – all bits move on by one place. The LEDs only change when you give the storage clock with “Latch”.' },
    ],
    abschnitte: {
      aufbau: `
        <p>Counters and shift registers are chains of <a href="#flipflop">flip-flops</a>. Each flip-flop stores one bit; how the flip-flops are connected to each other decides what the chain does.</p>
        <ul>
          <li><b>Asynchronous binary counter</b> (ripple counter): each flip-flop is wired as a T flip-flop and halves the frequency. The output of the first clocks the second, its output the third and so on. n flip-flops count from 0 to 2<sup>n</sup> − 1. Examples: <b>74HC393</b> (two times 4 bits), <b>CD4040</b> (12 bits).</li>
          <li><b>Synchronous counter</b>: all flip-flops share the same clock; gates decide which flip-flop toggles on the next clock. All outputs change at the same time – important at high frequencies (<b>74HC161</b>, <b>74HC590</b>).</li>
          <li><b>Johnson counter</b>: five D flip-flops in a ring, with the last output fed back inverted to the start. It runs through ten states. The <b>CD4017</b> is such a counter with built-in decoding logic: it has ten outputs Q0 … Q9, of which exactly one is always high.</li>
          <li><b>Shift register</b>: D flip-flops in series, each output feeds the D input of the next, all on the same clock. With every clock each bit moves on by one place.</li>
        </ul>
        <p>The <b>74HC595</b> is an 8-bit shift register with a second, parallel <b>storage register</b> (latch) behind it. Its most important pins: <b>SER</b> (serial data input, also DS), <b>SRCLK</b> (shift clock, also SHCP), <b>RCLK</b> (storage clock, also STCP or latch), the outputs <b>Q<sub>A</sub> … Q<sub>H</sub></b>, <b>Q<sub>H</sub>′</b> (serial output for chaining), <b>OE̅</b> (output enable, active low) and <b>SRCLR̅</b> (clear shift register). The counterpart for reading in is the <b>74HC165</b> (parallel in, serial out); the CMOS 4000 series offers the <b>CD4094</b>.</p>`,
      funktion: `
        <p><b>CD4017 decade counter:</b> after switch-on or a pulse at the reset input <b>MR</b> (master reset), Q0 is high. Every rising edge at the clock input <b>CLK</b> moves the 1 on by one output: Q0 → Q1 → … → Q9 → Q0. With ten LEDs this makes a <b>running light</b>. The carry output <b>CO</b> is high during counts 0 to 4 and low during 5 to 9 – it delivers exactly one pulse per ten clocks and can clock the next CD4017 (tens, hundreds …).</p>
        <p>To count only up to n, connect output Q<sub>n</sub> to MR: as soon as it goes high, the counter immediately resets to Q0. Q4 to MR gives a running light with four LEDs. The input <b>CE̅</b> (clock enable) stops the counter while it is high; in normal operation it is tied to ground.</p>
        <p><b>74HC595 shift register:</b> shifting in takes three steps:</p>
        <ol>
          <li>Put the next bit on <b>SER</b> (0 or 1).</li>
          <li>Give a pulse on <b>SRCLK</b>: on the rising edge every bit in the shift register moves on by one place (Q<sub>A</sub> → Q<sub>B</sub> → … → Q<sub>H</sub> → Q<sub>H</sub>′), and the bit on SER becomes Q<sub>A</sub>. The previous bit from Q<sub>H</sub> drops out at the end.</li>
          <li>After eight bits, give a pulse on <b>RCLK</b>: only now are all eight bits transferred to the storage register at once and appear at the outputs.</li>
        </ol>
        <p class="merke">The storage register is the clever part of the 74HC595: while the new bits are being shifted in, the outputs still show the old pattern unchanged. So the LEDs do not flicker through intermediate states, and all eight outputs switch at the same instant.</p>
        <p><b>On a microcontroller:</b> a <a href="#mikrocontroller">microcontroller</a> often has too few pins. With only three lines (data, shift clock, storage clock) it controls eight outputs via a 74HC595. Connect Q<sub>H</sub>′ to SER of the next device and it becomes 16, 24 or as many as you like – on the same three pins. The transfer corresponds to the serial interface <b>SPI</b>, which many controllers handle in hardware (MOSI = data, SCK = clock, a free pin as latch). In the Arduino world the function <code>shiftOut()</code> does it. Conversely, a 74HC165 reads in eight push-buttons via three pins.</p>`,
      formeln: `
        <span class="formel">Binary counter with n flip-flops: 2<sup>n</sup> states, f<sub>Q,n</sub> = f<sub>clock</sub> / 2<sup>n</sup></span>
        <span class="formel">Johnson counter with n flip-flops: 2n states &nbsp;&nbsp; (CD4017: 5 flip-flops → 10 states)</span>
        <span class="formel">CD4017: f<sub>CO</sub> = f<sub>clock</sub> / 10</span>
        <span class="formel">74HC595: loading time for k bits = k / f<sub>SRCLK</sub> &nbsp;&nbsp; (8 bits at 1 MHz: 8 µs)</span>
        <span class="formel">LED on the 74HC595: I = (U<sub>OH</sub> − U<sub>LED</sub>) / R<sub>V</sub> = (4.7 V − 2 V) / 470 Ω ≈ 5.7 mA</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>CD4017B (at 5 V)</th><th>74HC595 (at 4.5 V)</th></tr>
          <tr><td>U<sub>B</sub></td><td>supply voltage</td><td>3 … 18 V</td><td>2 … 6 V</td></tr>
          <tr><td>f<sub>max</sub></td><td>highest clock frequency</td><td>≈ 2.5 … 5 MHz</td><td>≈ 31 … 38 MHz</td></tr>
          <tr><td>t<sub>pd</sub></td><td>delay clock → output</td><td>≈ 300 ns</td><td>≈ 17 ns</td></tr>
          <tr><td>I<sub>O</sub></td><td>output current per pin</td><td>≈ 0.5 … 2 mA</td><td>±6 mA (max. ±35 mA)</td></tr>
          <tr><td>I<sub>total</sub></td><td>sum over all outputs</td><td>–</td><td>max. 70 mA</td></tr>
          <tr><td>Outputs</td><td>number</td><td>10 + carry CO</td><td>8 + serial Q<sub>H</sub>′</td></tr>
        </table>
        <p class="klein">Typical values from common datasheets. In the animation: CD4017 on 9 V with a common 1 kΩ series resistor; 74HC595 on 5 V with 470 Ω per LED. The clocks run greatly slowed down.</p>`,
      anwendungen: `
        <ul>
          <li><b>Running lights</b> and light effects: NE555 as clock generator, CD4017 as distributor – the classic among hobby circuits.</li>
          <li><b>Frequency dividers</b>: a 15-stage binary counter turns a 32,768 Hz watch crystal into exactly one pulse per second.</li>
          <li><b>Sequence control</b>: each output of the CD4017 switches one step after another – traffic light, washing programme, dice with six states (Q6 to MR).</li>
          <li><b>Event counters</b>: number of items on a conveyor belt, revolutions of a wheel, frequency measurement (pulses per second).</li>
          <li><b>Port expansion</b> on a microcontroller: LED rows, seven-segment displays, relay boards via 74HC595.</li>
          <li><b>LED matrices</b> and scrolling text: several 595s in a chain drive hundreds of LEDs.</li>
          <li><b>Serial data transmission</b>: shift registers turn parallel data into a bit stream and back – the basic principle of UART, SPI and many bus systems.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With the <a href="#ne555">NE555</a>:</b> it supplies the clock for the running light; its frequency sets the speed.</li>
          <li><b>With <a href="#flipflop">flip-flops</a> and <a href="#logikgatter">logic gates</a>:</b> counters and shift registers are built from them; outside, gates form e.g. the reset logic of a counter.</li>
          <li><b>With <a href="#led">LEDs</a> and <a href="#widerstand">resistors</a>:</b> with the CD4017 one common series resistor is enough because only one LED is ever lit; with the 74HC595 each LED needs its own.</li>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> it shifts the data into the 74HC595 – three pins instead of eight.</li>
          <li><b>With a <a href="#transistor">transistor</a>, <a href="#mosfet">MOSFET</a> or <a href="#relais">relay</a>:</b> for loads that need more current than an output can deliver; there are also shift registers with built-in power drivers (TPIC6B595).</li>
          <li><b>With a <a href="#quarz">crystal</a>:</b> a crystal oscillator followed by a binary counter gives a very accurate time base, as in every quartz watch.</li>
          <li><b>With a <a href="#kondensator">capacitor</a>:</b> 100 nF at the supply of every IC; an RC network at MR reliably resets the counter at switch-on.</li>
        </ul>`,
    },
  },

schaltregler: {
    name: 'Switching regulator (step-down)',
    kurz: 'Chops up the input voltage and smooths it with an inductor and a capacitor – with hardly any heat loss.',
    sims: [
      { titel: 'Chop and smooth: the buck converter', beschreibung: 'The switch opens and closes in slow motion (a period of 6.7 µs takes 1.2 s here). Orange: switch on, current from the source. Violet: switch off, the inductor keeps the current flowing through the freewheeling path. Set the target voltage, input voltage and load current – or set the operation to “D by hand” and see that U_out ≈ D · U_in.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A step-down switching regulator (<i>buck converter</i>) turns a higher DC voltage into a lower one – like a <a href="#spannungsregler">linear regulator</a>, but without burning off the excess voltage as heat. It consists of only five essential parts:</p>
        <ul>
          <li>a fast <b>switch</b> between the input and the switch node – usually a <a href="#mosfet">MOSFET</a>, in older types such as the LM2596 a bipolar transistor,</li>
          <li>a <b>freewheeling diode</b> (a <a href="#schottky">Schottky diode</a>) from the switch node to ground – or, instead of it, a second MOSFET, the <b>synchronous MOSFET</b>,</li>
          <li>a <b>storage inductor</b> (an <a href="#drossel">inductor</a> with a ferrite core, typically 10 to 100 µH),</li>
          <li>an <b>output capacitor</b> that smooths the remaining ripple (often an <a href="#elko">electrolytic capacitor</a> with a low series resistance, or several ceramic capacitors),</li>
          <li>the <b>control loop</b>: a voltage divider feeds the output voltage back to an error amplifier, which compares it with a reference (about 0.8 V or 1.23 V) and derives the duty cycle of a <b>PWM signal</b> (pulse-width modulation) from it.</li>
        </ul>
        <p>In common types the switch, control loop, reference and protection circuits sit in a single IC. Outside remain the inductor, capacitors, diode and voltage divider. Ready-made modules with an LM2596 or MP1584 cost only a few euros and are popular with hobbyists because a trimmer sets them to any output voltage.</p>
        <p>The point between switch, diode and inductor is called the <b>switch node</b> (SW). There the voltage jumps back and forth at the switching frequency between the full input voltage and almost zero – this is the “chopping” that gives the switching regulator its name.</p>`,
      funktion: `
        <p>A switching regulator works in a fast two-stroke cycle, typically 100,000 to 2,000,000 times per second:</p>
        <ol>
          <li><b>Switch on</b> (duration D·T): the input voltage is at the switch node. The difference U<sub>in</sub> − U<sub>out</sub> is across the inductor; its current therefore rises steadily and it stores energy in its magnetic field. The current flows from the source through the switch, the inductor and the load.</li>
          <li><b>Switch off</b> (duration (1 − D)·T): the inductor does not want to give up its current (self-induction). It pulls the switch node below zero until the freewheeling diode conducts, and drives the current round the loop: inductor → load → ground → diode → inductor. The current falls again, and the stored energy goes to the load.</li>
        </ol>
        <p>The inductor current thus forms a <b>triangle</b> around the load current, the voltage at the switch node a <b>rectangle</b>. The output capacitor absorbs the peaks of the triangle and returns them in the troughs – at the output an almost smooth DC voltage with a few millivolts of ripple remains.</p>
        <p class="merke">The output voltage is the <b>average of the rectangle</b> at the switch node: U<sub>out</sub> ≈ D · U<sub>in</sub>. Because an ideal switch is either fully open (no current) or fully closed (no voltage), hardly any heat is produced in it. This is why switching regulators reach 85 to 95 % efficiency, where a linear regulator only manages U<sub>out</sub>/U<sub>in</sub>.</p>
        <p>The <b>control loop</b> constantly readjusts the duty cycle D: if the input voltage rises, the on-pulses become shorter; if the load draws more current, the control loop compensates for the additional voltage drops. Without control (fixed D) the output voltage would follow the input voltage proportionally.</p>
        <p>At a very small load current the inductor current drops to zero within each period: the regulator then works in <b>discontinuous conduction mode</b> (DCM). The simple formula U<sub>out</sub> = D · U<sub>in</sub> no longer applies there; the control loop then needs much shorter pulses. A <b>synchronous regulator</b> replaces the freewheeling diode with a MOSFET that conducts exactly when the upper switch is off. It saves the 0.4 to 0.5 V forward voltage of the diode – a big gain at low output voltages. There must be a short <b>dead time</b> between the two switches, otherwise a short circuit occurs (see <a href="#hbruecke">H-bridge</a>).</p>`,
      formeln: `
        <span class="formel">U<sub>out</sub> ≈ D · U<sub>in</sub> &nbsp;&nbsp; (D = t<sub>on</sub> / T, duty cycle)</span>
        <span class="formel">more precisely with a diode: D = (U<sub>out</sub> + U<sub>F</sub>) / (U<sub>in</sub> + U<sub>F</sub>)</span>
        <span class="formel">ΔI<sub>L</sub> = (U<sub>in</sub> − U<sub>out</sub>) · D / (f · L) &nbsp;&nbsp; (height of the current triangle)</span>
        <span class="formel">ΔU<sub>out</sub> ≈ ΔI<sub>L</sub> / (8 · f · C) + ΔI<sub>L</sub> · ESR &nbsp;&nbsp; (ripple)</span>
        <span class="formel">discontinuous mode when I<sub>out</sub> &lt; ΔI<sub>L</sub> / 2</span>
        <span class="formel">η = P<sub>out</sub> / (P<sub>out</sub> + P<sub>loss</sub>) &nbsp;&nbsp; I<sub>in</sub> ≈ U<sub>out</sub> · I<sub>out</sub> / (η · U<sub>in</sub>)</span>
        <p>Because the efficiency is high, the <b>input current is smaller than the output current</b>: from 24 V to 5 V at 2 A a switching regulator draws only about 0.47 A from the source, whereas a linear regulator draws the full 2 A.</p>
        <table>
          <tr><th>Parameter</th><th>LM2596</th><th>MP1584</th><th>TPS5430</th></tr>
          <tr><td>Input voltage</td><td>4.5 … 40 V</td><td>4.5 … 28 V</td><td>5.5 … 36 V</td></tr>
          <tr><td>Output current</td><td>3 A</td><td>3 A</td><td>3 A (4 A peak)</td></tr>
          <tr><td>Switching frequency</td><td>150 kHz fixed</td><td>100 kHz … 1.5 MHz adjustable</td><td>500 kHz fixed</td></tr>
          <tr><td>Reference voltage</td><td>1.23 V</td><td>0.8 V</td><td>1.221 V</td></tr>
          <tr><td>Switch</td><td>bipolar transistor, U<sub>sat</sub> ≈ 1.2 V</td><td>MOSFET 150 mΩ</td><td>MOSFET 100 mΩ</td></tr>
          <tr><td>Freewheeling</td><td colspan="3">external Schottky diode (asynchronous)</td></tr>
          <tr><td>Typical efficiency</td><td>73 … 90 %</td><td>up to 92 %</td><td>up to 95 %</td></tr>
          <tr><td>Package</td><td>TO‑220‑5, TO‑263</td><td>SOIC‑8E</td><td>SO‑8 PowerPAD</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: 150 kHz, L = 33 µH, C = 220 µF (ESR 50 mΩ), Schottky diode 0.45 V, switch 100 mΩ, synchronous MOSFET 30 mΩ. One switching period of 6.7 µs runs in slow motion (1.2 s).</p>`,
      anwendungen: `
        <ul>
          <li><b>USB chargers in the car</b>: 12 to 14 V become 5 V at several amperes – a linear regulator would burn off more than 10 W</li>
          <li><b>Supplying processors and FPGAs</b>: multiphase synchronous regulators deliver 1 V at over 100 A right next to the chip</li>
          <li><b>Battery-powered devices</b>: mobile phones, laptops and cordless drills, where every per cent of efficiency adds running time</li>
          <li><b>Hobby modules</b> with an LM2596 or MP1584 to supply microcontrollers from 12 V or 24 V power supplies</li>
          <li><b>LED drivers</b>: the switching regulator then regulates not the voltage but the current through the LED string</li>
          <li><b>Switch-mode power supplies</b>: the last stage after rectifier and transformer, often with a <a href="#tl431">TL431</a> in the feedback path</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an <a href="#drossel">inductor</a>:</b> its saturation current must be above the peak current I<sub>out</sub> + ΔI<sub>L</sub>/2. If the core saturates, the inductance collapses and the current shoots up.</li>
          <li><b>With a <a href="#schottky">Schottky diode</a>:</b> it is fast and has a low forward voltage. An ordinary rectifier diode such as the 1N4007 is too slow – it gets hot and spoils the efficiency.</li>
          <li><b>With an <a href="#elko">electrolytic</a> and a ceramic capacitor:</b> rectangular current pulses flow at the input – a capacitor close to the IC has to supply them. At the output the ESR determines the ripple.</li>
          <li><b>With a <a href="#mosfet">MOSFET</a>:</b> as the switch and as the synchronous rectifier. An N-channel MOSFET at the top needs a gate voltage above the input voltage – it comes from a small “bootstrap” capacitor.</li>
          <li><b>With a <a href="#spannungsregler">linear regulator</a>:</b> where the noise of the switching regulator is a problem (audio, measurement), it is followed by an LDO that burns off only a few tenths of a volt.</li>
          <li><b>With the circuit board:</b> the switch node jumps by many volts within nanoseconds and radiates interference. Short traces, a continuous ground plane and a small loop of input capacitor, switch and diode are a must.</li>
        </ul>`,
    },
  },

hbruecke: {
    name: 'Motor driver (H-bridge)',
    kurz: 'Four switches around a motor: with them it turns forwards, backwards, brakes – and with PWM as fast as you like.',
    sims: [
      { titel: 'Four switches, two directions – and one danger', beschreibung: 'Choose the mode and set the speed with PWM. Orange shows the current path in the on-phase, violet the freewheeling through the diodes, blue the braking current and red the short circuit. The PWM runs in slow motion (a period of 50 µs takes 0.5 s), the motor responds in real time to the average. Under “by hand” you switch each MOSFET individually with Q1 to Q4 – and see what happens when both on one side conduct.' },
    ],
    abschnitte: {
      aufbau: `
        <p>An <b>H-bridge</b> (also <i>full bridge</i>) consists of four electronic switches arranged around a DC motor so that the drawing looks like the letter H: two vertical <b>half-bridges</b>, each with one switch to plus (<i>high side</i>) and one to ground (<i>low side</i>), and the motor in between as the crossbar.</p>
        <p>Today the switches are almost always <a href="#mosfet">MOSFETs</a>, in older chips such as the L298N still <a href="#transistor">bipolar transistors</a>. Each switch has a <b>freewheeling diode</b> in parallel – with MOSFETs this is the body diode that is there anyway, often assisted by fast <a href="#schottky">Schottky diodes</a>. They catch the current of the motor winding when a switch opens.</p>
        <p>A <b>motor driver IC</b> contains one or two such bridges, plus gate drivers, logic with two inputs per motor (IN1/IN2 or PWM/DIR), protection against overtemperature, overcurrent and undervoltage – and above all a built-in <b>dead time</b> that prevents both switches of a half-bridge from conducting at the same time.</p>`,
      funktion: `
        <p>Depending on which two switches are closed, there are four useful states:</p>
        <table>
          <tr><th>State</th><th>conducting switches</th><th>Effect</th></tr>
          <tr><td>Forwards</td><td>Q1 top left + Q4 bottom right</td><td>current from A to B, the motor turns clockwise</td></tr>
          <tr><td>Backwards</td><td>Q3 top right + Q2 bottom left</td><td>current from B to A, the motor turns anticlockwise</td></tr>
          <tr><td>Braking</td><td>Q2 + Q4 (both at the bottom)</td><td>motor short-circuited, it brakes itself as a generator</td></tr>
          <tr><td>Coasting</td><td>none</td><td>motor disconnected, it slowly runs down</td></tr>
        </table>
        <p>The <b>speed</b> is set with <b>pulse-width modulation</b> (PWM): one of the two switches is turned on and off at 20 kHz or more. Because of its inertia and the inductance of its winding, the motor only sees the average, i.e. D · U<sub>B</sub>. During the off-pauses the winding keeps its current flowing – through the <b>freewheeling diode</b> of the opposite switch. Without this path, opening the switch would produce a voltage spike of hundreds of volts that destroys the transistors.</p>
        <p class="merke"><b>Never</b> may both switches of one side conduct at the same time. Then the supply is connected directly to ground through two MOSFETs – a short circuit called <b>shoot-through</b>. At 12 V and 20 mΩ each, far more than 100 A flow; the transistors burn out within microseconds. That is why a driver, when changing over, first turns one transistor off, waits a <b>dead time</b> of a few hundred nanoseconds and only then turns the other one on.</p>
        <p>A spinning motor is also a <b>generator</b>: it produces a back-EMF E that grows with the speed. When starting, E is zero and the current is limited only by the small winding resistance – so the starting current is a multiple of the running current. When braking, E itself drives a current through the short-circuited winding, which slows the motor down.</p>`,
      formeln: `
        <span class="formel">U<sub>motor</sub> = D · U<sub>B</sub> &nbsp;&nbsp; (average with PWM)</span>
        <span class="formel">I = (U<sub>motor</sub> − E) / R<sub>A</sub> &nbsp;&nbsp; E = k · ω &nbsp;&nbsp; (E back-EMF, R<sub>A</sub> winding resistance)</span>
        <span class="formel">I<sub>start</sub> = U<sub>B</sub> / R<sub>A</sub> &nbsp;&nbsp; (E = 0 at standstill)</span>
        <span class="formel">I<sub>shoot</sub> = U<sub>B</sub> / (2 · R<sub>DS,on</sub> + R<sub>source</sub>)</span>
        <span class="formel">P<sub>loss</sub> ≈ I² · 2 · R<sub>DS,on</sub> &nbsp;&nbsp; or ≈ I · 2 · U<sub>CE,sat</sub> for bipolar bridges</span>
        <table>
          <tr><th>Parameter</th><th>L298N</th><th>DRV8833</th><th>TB6612FNG</th></tr>
          <tr><td>Bridges</td><td>2</td><td>2</td><td>2</td></tr>
          <tr><td>Motor voltage</td><td>up to 46 V</td><td>2.7 … 10.8 V</td><td>up to 15 V</td></tr>
          <tr><td>Current per bridge</td><td>2 A (3 A peak)</td><td>1.5 A RMS (2 A peak)</td><td>1.2 A (3.2 A peak)</td></tr>
          <tr><td>Switches</td><td>bipolar, together ≈ 2 … 4 V loss</td><td>MOSFET, ≈ 360 mΩ high + low side</td><td>MOSFET, ≈ 0.5 Ω high + low side</td></tr>
          <tr><td>PWM up to</td><td>≈ 25 … 40 kHz</td><td>50 kHz</td><td>100 kHz</td></tr>
          <tr><td>Freewheeling diodes</td><td>external ones required</td><td colspan="2">built in (body diodes)</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: 12 V, MOSFETs with 20 mΩ, a motor with 2 Ω winding resistance and a no-load speed of about 5500 rpm. The PWM period (50 µs at 20 kHz) runs in slow motion; the motor responds in real time to the average.</p>`,
      anwendungen: `
        <ul>
          <li><b>Robots and model vehicles</b>: two motors, steering by different speeds – the standard project with an L298N or TB6612</li>
          <li><b>Electric windows, mirrors and seats</b> in cars, which have to move in both directions</li>
          <li><b>Stepper motors</b>: a bipolar winding needs one H-bridge each; printers and 3D printers drive their axes this way</li>
          <li><b>Actuators</b> for valves, flaps and roller shutters</li>
          <li><b>Inverters</b>: with fast PWM an H-bridge produces a sinusoidal AC voltage from a DC voltage</li>
          <li><b>Peltier elements</b>, which cool or heat depending on the direction of the current</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#mosfet">MOSFET</a>:</b> the smaller R<sub>DS,on</sub>, the cooler the bridge. The upper N-channel MOSFETs need a gate voltage above U<sub>B</sub> (charge pump or bootstrap); simpler but lossier are <a href="#pmosfet">P-channel MOSFETs</a> at the top.</li>
          <li><b>With a <a href="#diode">diode</a> or <a href="#schottky">Schottky diode</a>:</b> the freewheeling diodes must be fast and withstand the full motor current – with the L298N, four external diodes are part of the mandatory circuit.</li>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> it supplies PWM and direction. The driver logic must be chosen so that nothing dangerous happens at start-up (outputs still floating) – pull-down resistors at the inputs.</li>
          <li><b>With an <a href="#elko">electrolytic capacitor</a>:</b> a large capacitor right at the bridge absorbs the current peaks and takes up the energy that the braking motor feeds back.</li>
          <li><b>With a <a href="#kondensator">capacitor</a> at the motor:</b> 100 nF directly at the motor terminals suppress the radio interference of the brushes.</li>
          <li><b>With a <a href="#sicherung">fuse</a>:</b> protects the supply in case shoot-through or a stalled motor happens after all.</li>
          <li><b>With a <a href="#relais">relay</a>:</b> two changeover relays form a mechanical H-bridge – without PWM, but without the risk of shoot-through if wired correctly.</li>
        </ul>`,
    },
  },

tl431: {
    name: 'Voltage reference (TL431)',
    kurz: 'A Zener diode whose voltage you set with two resistors – and which is far more precise and stable than any ordinary one.',
    sims: [
      { titel: 'TL431 versus Zener diode', beschreibung: 'On the left a TL431 whose voltage you set with R_1 and R_2, on the right an ordinary Zener diode with the nearest value of the E24 series. Both hang on the same input voltage, have the same series resistor and the same load. Switch on the fluctuation (±2 V in slow motion) and compare how much the two outputs swing along.' },
    ],
    abschnitte: {
      aufbau: `
        <p>The <b>TL431</b> looks like a small transistor (TO‑92 or SOT‑23), but it is a complete little control circuit with three terminals: <b>cathode (K)</b>, <b>anode (A)</b> and <b>reference (REF)</b>. Inside are a very precise <b>bandgap reference</b> of 2.495 V, an <b>operational amplifier</b> as a comparator and an <b>output transistor</b> that sinks current between cathode and anode.</p>
        <p>The circuit symbol in the datasheet therefore shows a <a href="#zdiode">Zener diode</a> with a third terminal led to the side of the triangle. Like a Zener diode, the TL431 is operated in the reverse direction – cathode to plus, anode to ground – and always supplied through a <b>series resistor</b>.</p>
        <p>The device was introduced by Texas Instruments in 1977 and is today one of the most widely built semiconductors of all: there is one in almost every plug-in power supply. Many manufacturers make it under licence or as a copy (LM431, AS431, KA431, AZ431); the <b>TLV431</b> is the variant with a 1.24 V reference for low voltages.</p>`,
      funktion: `
        <p>The built-in amplifier compares the voltage at the REF pin with the internal reference of 2.495 V. If REF is above it, it drives the output transistor harder: it draws more current through the series resistor and the cathode voltage falls. If REF is below it, it draws less. The cathode voltage thus settles exactly where <b>2.495 V</b> is present at the REF pin.</p>
        <p>With a <b>voltage divider</b> R<sub>1</sub>/R<sub>2</sub> from the cathode to the REF pin, any voltage between 2.495 V and 36 V can be set. If REF is connected directly to the cathode, the TL431 is a 2.495 V reference.</p>
        <p class="merke">Compared with an ordinary Zener diode the TL431 has two big advantages: its voltage is <b>freely adjustable</b> instead of being tied to the steps of the E24 series, and it is much <b>stiffer</b>: its dynamic resistance is about 0.2 Ω instead of 10 to 100 Ω. If the input voltage or the load current varies, its voltage hardly changes.</p>
        <p>To be able to regulate it needs at least about <b>1 mA</b> of cathode current; the series resistor must be small enough that this current is still left over at the lowest input voltage and the largest load. Like a Zener diode it is a <b>shunt regulator</b>: it burns off the current that the load does not need. It cannot take more than 100 mA – for larger currents it drives a <a href="#transistor">transistor</a>.</p>
        <p>Its most important job, however, is in the <b>switch-mode power supply</b>: there it sits on the output side and compares the output voltage with its reference. Instead of burning off current, it sends it through the LED of an <a href="#optokoppler">optocoupler</a>. The light carries the control signal across the isolation barrier to the control IC on the mains side, which then reduces the pulse width. In this way the output voltage is regulated without any conducting connection to the mains voltage.</p>`,
      formeln: `
        <span class="formel">U<sub>KA</sub> = U<sub>ref</sub> · (1 + R<sub>1</sub>/R<sub>2</sub>) + I<sub>ref</sub> · R<sub>1</sub> &nbsp;&nbsp; (U<sub>ref</sub> = 2.495 V, I<sub>ref</sub> ≈ 2 µA)</span>
        <span class="formel">R<sub>1</sub> = R<sub>2</sub> · (U<sub>KA</sub> / U<sub>ref</sub> − 1)</span>
        <span class="formel">R<sub>V</sub> ≤ (U<sub>in,min</sub> − U<sub>KA</sub>) / (I<sub>load,max</sub> + I<sub>divider</sub> + I<sub>KA,min</sub>)</span>
        <span class="formel">ΔU<sub>out</sub> ≈ ΔU<sub>in</sub> · r / R<sub>V</sub> &nbsp;&nbsp; (r: 0.2 Ω for the TL431, 10 … 100 Ω for a Zener diode)</span>
        <span class="formel">P = U<sub>KA</sub> · I<sub>KA</sub></span>
        <table>
          <tr><th>Parameter</th><th>TL431</th><th>TL431B</th><th>TLV431</th><th>Zener BZX79 5V1</th></tr>
          <tr><td>Reference voltage</td><td>2.495 V</td><td>2.495 V</td><td>1.24 V</td><td>5.1 V fixed</td></tr>
          <tr><td>Tolerance</td><td>±1 … 2 %</td><td>±0.5 %</td><td>±1.5 %</td><td>±5 %</td></tr>
          <tr><td>Adjustment range</td><td>2.5 … 36 V</td><td>2.5 … 36 V</td><td>1.24 … 6 V</td><td>–</td></tr>
          <tr><td>Cathode current</td><td>1 … 100 mA</td><td>1 … 100 mA</td><td>0.1 … 15 mA</td><td>up to ≈ 80 mA</td></tr>
          <tr><td>Dynamic resistance</td><td>0.2 Ω</td><td>0.2 Ω</td><td>0.25 Ω</td><td>60 Ω (at 5 mA)</td></tr>
          <tr><td>Temperature drift</td><td colspan="2">≈ 4 … 14 mV (typ.) over the whole range</td><td>≈ 4 mV</td><td>≈ −0.8 … +2 mV/K</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: TL431 with 0.2 Ω, minimum current 1 mA; the comparison Zener diode is always the nearest value of the E24 series with the differential resistance of a BZX79 at 5 mA.</p>`,
      anwendungen: `
        <ul>
          <li><b>Feedback in switch-mode power supplies</b>: TL431 plus <a href="#optokoppler">optocoupler</a> regulate the output voltage of chargers and plug-in power supplies across the isolation barrier</li>
          <li><b>Precise reference voltage</b> for <a href="#adwandler">A/D converters</a>, measuring instruments and comparators</li>
          <li><b>Adjustable Zener diode</b> for voltages that do not exist as Zener diodes, such as 4.1 V or 13.8 V</li>
          <li><b>Voltage monitor</b>: it switches as soon as a voltage exceeds a precisely defined threshold – for example as deep-discharge protection for batteries</li>
          <li><b>Constant current source</b> together with a transistor: the reference sits across a sense resistor</li>
          <li><b>Linear regulator</b> made of a TL431 and a power transistor when more than 100 mA is needed</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#widerstand">resistor</a>:</b> the voltage divider sets the voltage; metal film resistors with 1 % tolerance make use of the TL431’s accuracy. The series resistor limits the current.</li>
          <li><b>With a <a href="#zdiode">Zener diode</a>:</b> both are shunt regulators. The TL431 is more precise, adjustable and much stiffer, the Zener diode cheaper and needs no voltage divider.</li>
          <li><b>With an <a href="#optokoppler">optocoupler</a>:</b> the LED of the optocoupler is in series with the TL431 via a resistor. The more the output voltage rises, the brighter it shines – and the more the regulator on the mains side throttles back.</li>
          <li><b>With a <a href="#kondensator">capacitor</a>:</b> a capacitor from the cathode to the REF pin sets the control behaviour in a switch-mode power supply. Certain values directly at the cathode, on the other hand, make it oscillate – the datasheet shows a stability curve for this.</li>
          <li><b>With a <a href="#transistor">transistor</a>:</b> a transistor as a series pass element, controlled by the TL431, makes a precise voltage regulator for larger currents.</li>
          <li><b>With a <a href="#spannungsregler">voltage regulator</a> and a <a href="#schaltregler">switching regulator</a>:</b> they contain a bandgap reference based on the same principle themselves.</li>
        </ul>`,
    },
  },

optokoppler: {
    name: 'Optocoupler',
    kurz: 'Transmits a signal by light instead of by wire: two circuits work together without being conductively connected.',
    sims: [
      { titel: 'Light bridges the isolation gap', beschreibung: 'On the left the control circuit with the infrared LED, on the right the output circuit with its own supply and its own ground – two separate circuits. Set the LED current: the collector current follows with the factor CTR until the transistor saturates. This is how a power supply reports its output voltage back across the isolation barrier, and how a microcontroller stays protected from foreign voltages.' },
    ],
    abschnitte: {
      aufbau: `
        <p>An optocoupler (also <b>opto-isolator</b>) combines two components in one light-tight package: an <b>infrared LED</b> as transmitter and, facing it, a <a href="#fototransistor">phototransistor</a> as receiver. Between the two there is only a gap of transparent plastic or silicone – it lets light through, but no current.</p>
        <p>The typical package is a small DIL package with four or six pins (<b>PC817</b>: 4 pins). On one side are the anode and cathode of the LED, on the other the collector and emitter of the phototransistor. In the circuit symbol a frame encloses both parts, and the arrows between them stand for the light.</p>
        <p>There are several kinds of receiver:</p>
        <ul>
          <li><b>Phototransistor</b> (PC817, CNY17): simple and cheap, but slow (a few microseconds).</li>
          <li><b>Photo-Darlington</b> (4N33): very sensitive, even slower.</li>
          <li><b>Logic output</b> (6N137): photodiode, amplifier and Schmitt trigger on the chip – fast enough for 10 Mbit/s.</li>
          <li><b>Phototriac</b> (MOC3021): for triggering a <a href="#triac">triac</a> on the 230 V mains.</li>
        </ul>
        <p>The most important part is not in the circuit diagram but in the package: the distance between input and output side and the insulation between them determine the <b>isolation voltage</b> – 5000 V for the PC817.</p>`,
      funktion: `
        <p>When a current I<sub>F</sub> (F for <i>forward</i>) flows through the LED, it emits infrared light. The light falls on the base-collector junction of the phototransistor and creates charge carriers there – this acts like a base current. The transistor amplifies it and lets a collector current I<sub>C</sub> flow.</p>
        <p>How well this works is given by the <b>current transfer ratio</b> CTR: the ratio of output current to input current, stated in per cent. With CTR = 100 %, 1 mA in the LED causes 1 mA in the transistor. The CTR varies widely from part to part – which is why the PC817 is sold sorted into classes A to D – and it falls as the LED ages and as the temperature rises.</p>
        <p class="merke">The key feature is <b>galvanic isolation</b>: there is no conductive connection between the input and output circuits, not even a common ground. That is why the two sides carry <b>different ground symbols</b> in the circuit diagram. A voltage spike or a fault on one side cannot reach the other – only the light crosses the gap.</p>
        <p>At the output there is usually a <b>load resistor</b> R<sub>L</sub> between the supply and the collector. When the LED is dark, the transistor is off and the output is high. When it lights up, the transistor pulls the output down. If I<sub>F</sub> · CTR is larger than the current R<sub>L</sub> can pass at all, the transistor is <b>saturated</b>: the output then sits at about 0.2 V and more LED current changes nothing. For reliable switching the circuit is designed exactly like this – with a margin for the falling CTR.</p>
        <p>The phototransistor is slow because its large light-sensitive junction has a high capacitance. A small R<sub>L</sub> makes it faster but needs more LED current.</p>`,
      formeln: `
        <span class="formel">CTR = I<sub>C</sub> / I<sub>F</sub> · 100 %</span>
        <span class="formel">I<sub>C</sub> = CTR · I<sub>F</sub> &nbsp;&nbsp; (as long as the transistor is not saturated)</span>
        <span class="formel">U<sub>out</sub> = U<sub>B</sub> − I<sub>C</sub> · R<sub>L</sub> &nbsp;&nbsp; (not below U<sub>CE,sat</sub> ≈ 0.2 V)</span>
        <span class="formel">reliably saturated if: &nbsp; CTR<sub>min</sub> · I<sub>F</sub> &gt; (U<sub>B</sub> − 0.2 V) / R<sub>L</sub></span>
        <span class="formel">LED series resistor: &nbsp; R<sub>V</sub> = (U<sub>in</sub> − U<sub>F</sub>) / I<sub>F</sub></span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>PC817</th><th>6N137</th></tr>
          <tr><td>CTR</td><td>Current transfer ratio</td><td>50 … 600 % (classes A–D)</td><td>– (logic output)</td></tr>
          <tr><td>U<sub>F</sub></td><td>LED forward voltage</td><td>1.2 V (at 20 mA)</td><td>1.4 V</td></tr>
          <tr><td>I<sub>F</sub></td><td>LED current</td><td>5 … 20 mA, max. 50 mA</td><td>5 … 15 mA</td></tr>
          <tr><td>U<sub>CEO</sub></td><td>maximum output voltage</td><td>80 V</td><td>5 V supply</td></tr>
          <tr><td>U<sub>iso</sub></td><td>isolation voltage (1 minute)</td><td>5000 V<sub>rms</sub></td><td>2500 … 5000 V<sub>rms</sub></td></tr>
          <tr><td>t<sub>r</sub>, t<sub>f</sub></td><td>rise/fall time</td><td>≈ 4 µs</td><td>&lt; 0.1 µs (10 Mbit/s)</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: LED series resistor 220 Ω, output circuit on its own 5 V supply.</p>`,
      anwendungen: `
        <ul>
          <li><b>Switch-mode power supply:</b> the output voltage is measured on the secondary side (usually with a <a href="#tl431">TL431</a>), and an optocoupler reports it back across the isolation barrier to the controller chip on the mains side. The supply regulates without mains voltage ever reaching the output.</li>
          <li><b>Protecting a <a href="#mikrocontroller">microcontroller</a>:</b> signals from machines, long cables or 24 V sensors come in through an optocoupler. An overvoltage then destroys at most the cheap LED, not the controller.</li>
          <li><b>Mains control:</b> phototriac couplers (MOC3021) trigger triacs for lamps and motors on 230 V.</li>
          <li><b>Data interfaces:</b> MIDI, isolated RS-485 and CAN buses, industrial fieldbuses.</li>
          <li><b>Breaking ground loops:</b> in audio and measurement equipment against hum.</li>
          <li><b>Level shifting:</b> a 3.3 V signal switches a 24 V circuit.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#widerstand">resistor</a> before the LED:</b> mandatory – it limits I<sub>F</sub> just as with any <a href="#led">LED</a>.</li>
          <li><b>With a load resistor at the output:</b> it turns the collector current into a voltage; together with the CTR it decides whether the output switches reliably.</li>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> the output can go straight to an input with pull-up – the phototransistor then pulls it to ground.</li>
          <li><b>With a <a href="#tl431">TL431</a>:</b> the classic pair for voltage regulation in power supplies.</li>
          <li><b>With a <a href="#triac">triac</a>:</b> as a phototriac coupler for safe control on the mains.</li>
          <li><b>With a <a href="#transistor">transistor</a> or <a href="#mosfet">MOSFET</a>:</b> when the output has to switch more current than the 50 mA of the phototransistor.</li>
          <li><b>Compared with a <a href="#relais">relay</a>:</b> also galvanically isolated, but without wear, silent and a thousand times faster – though only for small currents.</li>
        </ul>`,
    },
  },

mikrocontroller: {
    name: 'Microcontroller',
    kurz: 'A whole little computer on one chip: it reads buttons and sensors and, following its program, switches LEDs, motors and relays.',
    sims: [
      { titel: 'A program runs line by line', beschreibung: 'On the left the program in flash memory; the highlighted line is being executed. Press the button: the program only notices when it next passes the line with digitalRead(). As long as the button is held down, the LED blinks. Everything runs in extreme slow motion – the real chip manages millions of instructions per second.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A microcontroller (<b>µC</b> or <b>MCU</b> for short, <i>microcontroller unit</i>) contains everything a small computer needs on a single chip:</p>
        <ul>
          <li>a <b>processor core</b> (CPU) that executes instruction after instruction – clocked at 16 MHz to 240 MHz,</li>
          <li><b>flash memory</b> for the program; it keeps its contents even without power,</li>
          <li><b>working memory</b> (RAM) for variables – only a few kilobytes, lost when the power is switched off,</li>
          <li><b>inputs/outputs</b> (GPIO, <i>general purpose input/output</i>): pins that the program uses as inputs or outputs,</li>
          <li><b>timers</b> for precise timing and <a href="#adwandler">PWM</a> signals,</li>
          <li>an <a href="#adwandler">A/D converter</a> (ADC) that turns voltages into numbers,</li>
          <li>interfaces such as UART, I²C and SPI to talk to sensors and other chips.</li>
        </ul>
        <p>Unlike the processor of a PC, a microcontroller needs hardly any parts around it: a supply, a decoupling capacitor, often a <a href="#quarz">crystal</a> for the clock – done. Depending on the type it costs between 50 cents and a few euros, and it sits in washing machines, remote controls, cars and toys, usually by the dozen.</p>
        <p>Well-known examples: the <b>ATmega328P</b> in the Arduino Uno (8 bit, 16 MHz, 5 V), the <b>RP2040</b> in the Raspberry Pi Pico (two 32-bit cores, 133 MHz, 3.3 V) and the <b>ESP32</b> (two cores, 240 MHz, with Wi-Fi and Bluetooth).</p>`,
      funktion: `
        <p>After power-up the CPU fetches the first instruction from flash, executes it, fetches the next – on and on, millions of times per second. An Arduino program has two parts: <code>setup()</code> runs once at start-up and configures the pins, <code>loop()</code> then runs again and again forever.</p>
        <p>Every pin can be an <b>input</b> or an <b>output</b> – the program decides with <code>pinMode()</code>:</p>
        <ul>
          <li>As an <b>output</b> the chip internally connects the pin either to the supply (HIGH, e.g. 5 V) or to ground (LOW, 0 V). It then acts like a small changeover switch that can source or sink current.</li>
          <li>As an <b>input</b> the pin has a very high resistance and only detects whether the voltage is above or below a threshold (on the ATmega328P about 0.6 · U<sub>B</sub> and 0.3 · U<sub>B</sub>).</li>
        </ul>
        <p class="merke">An open input “floats”: it picks up interference and reads HIGH or LOW at random. That is why every button needs a <b>pull-up resistor</b> (e.g. 10 kΩ to plus). It holds the input HIGH while the button is open; when pressed, the button pulls the pin to ground, LOW. Many chips have such a resistor built in, which can be switched on with <code>INPUT_PULLUP</code>.</p>
        <p>Each output can only handle a little current: on the ATmega328P 20 mA recommended and 40 mA as the absolute limit, on the RP2040 2 to 12 mA depending on the setting. An <a href="#led">LED</a> therefore always needs a <b>series resistor</b>, and motors or <a href="#relais">relays</a> are switched via a <a href="#transistor">transistor</a> or <a href="#mosfet">MOSFET</a>.</p>
        <p>The program only checks the button when it passes the line with <code>digitalRead()</code> (“polling”). During <code>delay()</code> the CPU just waits and notices nothing. For fast reactions there are <b>interrupts</b>: an event at the pin interrupts the program immediately.</p>`,
      formeln: `
        <span class="formel">LED series resistor: &nbsp; R<sub>V</sub> = (U<sub>B</sub> − U<sub>F</sub>) / I<sub>LED</sub> &nbsp;&nbsp; (5 V, red LED, 15 mA → 200 Ω)</span>
        <span class="formel">Current through the pull-up with the button pressed: &nbsp; I = U<sub>B</sub> / R<sub>pu</sub> &nbsp;&nbsp; (5 V / 10 kΩ = 0.5 mA)</span>
        <span class="formel">Duration of one instruction: &nbsp; t = 1 / f<sub>clock</sub> &nbsp;&nbsp; (16 MHz → 62.5 ns)</span>
        <table>
          <tr><th>Rating</th><th>ATmega328P</th><th>RP2040</th><th>ESP32</th></tr>
          <tr><td>Core</td><td>8-bit AVR</td><td>2 × 32-bit Cortex-M0+</td><td>2 × 32-bit Xtensa LX6</td></tr>
          <tr><td>Clock</td><td>16 MHz (max. 20)</td><td>133 MHz</td><td>240 MHz</td></tr>
          <tr><td>Flash / RAM</td><td>32 KB / 2 KB</td><td>external (2 MB) / 264 KB</td><td>external (4 MB) / 520 KB</td></tr>
          <tr><td>Supply, logic level</td><td>1.8 … 5.5 V</td><td>3.3 V (not 5 V tolerant)</td><td>3.3 V (not 5 V tolerant)</td></tr>
          <tr><td>Current per pin</td><td>20 mA recommended, 40 mA max.</td><td>2 … 12 mA selectable</td><td>20 mA recommended, 40 mA max.</td></tr>
          <tr><td>ADC</td><td>10 bit, 6 channels</td><td>12 bit, 4 channels</td><td>12 bit, 18 channels</td></tr>
          <tr><td>Special feature</td><td>very robust, for beginners</td><td>programmable I/O (PIO)</td><td>Wi-Fi and Bluetooth</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: pull-up 10 kΩ, series resistor 220 Ω, red LED with 2 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Household appliances:</b> washing machine, coffee machine, microwave – reading keys, driving the display and the heater</li>
          <li><b>Cars:</b> dozens of control units, from window lifters to engine management</li>
          <li><b>Making and learning:</b> Arduino, Raspberry Pi Pico, Calliope</li>
          <li><b>Internet of Things:</b> sending sensor readings over Wi-Fi with the ESP32, switching sockets</li>
          <li><b>Control and measurement:</b> temperature controllers, battery chargers, power supplies with display</li>
          <li><b>Motor control:</b> drones, 3D printers, cordless screwdrivers (via an <a href="#hbruecke">H-bridge</a>)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#widerstand">resistor</a>:</b> as pull-up or pull-down at an input, as series resistor at an output.</li>
          <li><b>With an <a href="#led">LED</a>:</b> directly at the pin, but only with a series resistor – otherwise the current exceeds the limit of the output.</li>
          <li><b>With a <a href="#transistor">transistor</a> or <a href="#mosfet">MOSFET</a>:</b> as an amplifier for anything that needs more than a few milliamps.</li>
          <li><b>With a <a href="#relais">relay</a>:</b> via a transistor and with a freewheeling diode, otherwise the switch-off spike of the coil destroys the pin.</li>
          <li><b>With an <a href="#optokoppler">optocoupler</a>:</b> protects the inputs from foreign voltages and keeps mains voltage away.</li>
          <li><b>With a <a href="#spannungsregler">voltage regulator</a>:</b> supplies the clean 5 V or 3.3 V the chip needs.</li>
          <li><b>With a <a href="#quarz">crystal</a>:</b> for an accurate clock, e.g. for clocks and serial interfaces.</li>
          <li><b>With a <a href="#potentiometer">potentiometer</a>:</b> at the ADC input a rotation becomes a number.</li>
          <li><b>With a decoupling capacitor (100 nF):</b> right at every supply pin – the CPU draws short current spikes on every clock cycle.</li>
        </ul>`,
    },
  },

adwandler: {
    name: 'A/D and D/A converters',
    kurz: 'The bridge between the analogue and the digital world: the A/D converter turns a voltage into a number, the D/A converter turns a number into a voltage.',
    sims: [
      { titel: 'A/D converter: voltage becomes steps', beschreibung: 'A 1 kHz sine wave (or an adjustable DC voltage) is sampled and rounded to the nearest step. Few bits give coarse staircases, more bits fine ones. If you lower the sampling rate below 2 kHz, the shape of the signal is lost. Below you see the quantisation error of every sample. In slow motion: 2 ms take 4 s here.' },
      { titel: 'D/A converter: R-2R ladder or PWM', beschreibung: 'A number from 0 to 15 becomes a voltage. In the R-2R ladder each bit connects its resistor to 5 V or to ground – the output voltage rises in 16 equal steps. With PWM a pin switches rapidly between 0 V and 5 V; the duty cycle sets the mean value, and an RC low-pass smooths it. Increase the time constant and watch the ripple shrink while the output becomes more sluggish. The PWM runs in slow motion (one period per second).' },
    ],
    abschnitte: {
      aufbau: `
        <p>Sensors, microphones and potentiometers deliver <b>analogue</b> voltages that can take any value. A <a href="#mikrocontroller">microcontroller</a>, however, only calculates with <b>numbers</b>. Two building blocks mediate between them:</p>
        <ul>
          <li>The <b>A/D converter</b> (ADC, <i>analogue-to-digital converter</i>) measures a voltage and outputs a number.</li>
          <li>The <b>D/A converter</b> (DAC, <i>digital-to-analogue converter</i>) turns a number back into a voltage.</li>
        </ul>
        <p>Every converter needs a <b>reference voltage</b> U<sub>ref</sub> – the yardstick it compares against. A 10-bit ADC with U<sub>ref</sub> = 5 V divides the range 0 … 5 V into 1024 steps; the value 512 then means 2.5 V.</p>
        <p>The main types of ADC:</p>
        <ul>
          <li><b>Successive approximation</b> (SAR): an internal DAC and a <a href="#opv">comparator</a> try out bit by bit from the highest to the lowest – like a guessing game with “higher/lower”. Fast and accurate; the built-in ADCs of microcontrollers work like this.</li>
          <li><b>Delta-sigma</b>: samples very often with just one bit and averages digitally. Slow but very accurate (16 to 24 bits) – for example the <b>ADS1115</b>.</li>
          <li><b>Flash converter</b>: one comparator for every step, all at the same time. Extremely fast but costly – for oscilloscopes and radio technology.</li>
        </ul>
        <p>For DACs the <b>R-2R ladder</b> made of just two resistor values and <b>pulse-width modulation</b> (PWM) with a low-pass filter are the most common. Ready-made DAC chips such as the <b>MCP4725</b> (12 bit, I²C) do everything in a tiny package.</p>`,
      funktion: `
        <p><b>Sampling:</b> the ADC does not measure continuously but at fixed intervals – at the <b>sampling rate</b> f<sub>A</sub>. Between two measurements a hold circuit (<i>sample and hold</i>) keeps the value. For a signal to remain recoverable, the <b>sampling theorem</b> (Nyquist-Shannon) says it must be sampled at least twice as often as the highest frequency in the signal. A CD therefore samples at 44.1 kHz for tones up to 20 kHz. If sampling is too infrequent, false frequencies appear (<i>aliasing</i>) that do not exist in the original.</p>
        <p><b>Quantising:</b> every sample is rounded to the nearest step. The step size is called the <b>LSB</b> (<i>least significant bit</i>): U<sub>ref</sub> / 2<sup>n</sup>. The difference between the real and the rounded value is the <b>quantisation error</b>; it always lies between −½ and +½ LSB. Every additional bit halves it.</p>
        <p class="merke">An A/D converter chops the signal up twice: in <b>time</b> (sampling rate) and in <b>height</b> (resolution in bits). Together they decide how accurate the digital image is.</p>
        <p><b>R-2R ladder:</b> each bit connects a 2R resistor either to U<sub>ref</sub> (bit = 1) or to ground (bit = 0). The chain of R and 2R divides so cleverly that each bit contributes exactly half as much to the output voltage as the next higher one. Result: U<sub>out</sub> = number · U<sub>ref</sub> / 2<sup>n</sup>. Only two resistor values are needed, but they must match each other very precisely. The ladder is usually followed by an <a href="#opv">operational amplifier</a> as a buffer so that a load does not upset the division.</p>
        <p><b>PWM:</b> a microcontroller pin can only do 0 V or 5 V. But if it switches back and forth quickly, what matters is the <b>mean value</b>. The <b>duty cycle</b> D is the fraction of the period during which the output is HIGH: at D = 25 % the mean value is 25 % of 5 V = 1.25 V. An <a href="#led">LED</a> or a motor averages by itself; for a true DC voltage an <b>RC low-pass</b> made of a <a href="#widerstand">resistor</a> and a <a href="#kondensator">capacitor</a> smooths it. The larger the time constant τ = R · C compared with the PWM period, the smaller the residual ripple – but the more slowly the output follows a change.</p>`,
      formeln: `
        <span class="formel">Step size: &nbsp; 1 LSB = U<sub>ref</sub> / 2<sup>n</sup> &nbsp;&nbsp; (10 bit, 5 V → 4.88 mV)</span>
        <span class="formel">ADC: &nbsp; number = round(U<sub>in</sub> / U<sub>ref</sub> · 2<sup>n</sup>) &nbsp;&nbsp; DAC: &nbsp; U<sub>out</sub> = number · U<sub>ref</sub> / 2<sup>n</sup></span>
        <span class="formel">Quantisation error: &nbsp; |e| ≤ ½ LSB; &nbsp; signal-to-noise ratio ≈ 6.02 dB · n + 1.76 dB</span>
        <span class="formel">Sampling theorem: &nbsp; f<sub>A</sub> &gt; 2 · f<sub>max</sub></span>
        <span class="formel">PWM: &nbsp; D = t<sub>on</sub> / T, &nbsp; U<sub>mean</sub> = D · U<sub>H</sub>; &nbsp; ripple after RC ≈ U<sub>H</sub> · D · (1 − D) · T / τ &nbsp; (for τ ≫ T)</span>
        <span class="formel">Cut-off frequency of the RC low-pass: &nbsp; f<sub>c</sub> = 1 / (2π · R · C)</span>
        <table>
          <tr><th>Device</th><th>Type</th><th>Resolution</th><th>Speed</th><th>Special features</th></tr>
          <tr><td>ADS1115</td><td>ADC, delta-sigma</td><td>16 bit</td><td>8 … 860 samples/s</td><td>I²C, 4 inputs, amplifier ±0.256 … ±6.144 V</td></tr>
          <tr><td>MCP4725</td><td>DAC</td><td>12 bit</td><td>≈ 6 µs settling time</td><td>I²C, 2.7 … 5.5 V, buffered output</td></tr>
          <tr><td>ATmega328P (built in)</td><td>ADC, SAR</td><td>10 bit</td><td>≈ 10,000 samples/s</td><td>6 channels, U<sub>ref</sub> 5 V or 1.1 V</td></tr>
          <tr><td>RP2040 (built in)</td><td>ADC, SAR</td><td>12 bit</td><td>500,000 samples/s</td><td>4 channels, 3.3 V</td></tr>
          <tr><td>ESP32 (built in)</td><td>ADC + 2 DACs</td><td>12 bit / 8 bit</td><td>up to 2 million samples/s (DMA)</td><td>ADC noticeably inaccurate near the ends of its range</td></tr>
          <tr><td>Arduino analogWrite</td><td>PWM</td><td>8 bit (0 … 255)</td><td>490 Hz or 980 Hz</td><td>needs an RC low-pass for a true DC voltage</td></tr>
        </table>
        <p class="klein">Typical values. In the animations: ADC with U<sub>ref</sub> = 3.3 V and a 1 kHz sine wave; DAC with 4 bits and U<sub>ref</sub> = 5 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Measuring:</b> temperature with an <a href="#ntc">NTC</a>, light with an <a href="#ldr">LDR</a>, angle with a <a href="#potentiometer">potentiometer</a> – all through an ADC input</li>
          <li><b>Battery and power-supply monitoring:</b> measuring the voltage through a voltage divider</li>
          <li><b>Audio:</b> microphone → ADC, music file → DAC → <a href="#audioverstaerker">amplifier</a> → loudspeaker (smartphone, sound card, CD player)</li>
          <li><b>Control:</b> a DAC as an adjustable voltage for power supplies, lab instruments and motor controllers</li>
          <li><b>PWM:</b> dimming LEDs, setting motor speed, positioning servos – without a real DAC</li>
          <li><b>Radio and video:</b> very fast converters in oscilloscopes, software-defined radios and cameras</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> almost every one has an ADC built in, many also PWM outputs; external converters connect via I²C or SPI.</li>
          <li><b>With an <a href="#opv">operational amplifier</a>:</b> adapts the sensor signal to the input range beforehand and buffers the output of an R-2R ladder.</li>
          <li><b>With a <a href="#widerstand">resistor</a> and <a href="#kondensator">capacitor</a>:</b> as a low-pass in front of the ADC against aliasing and after the PWM for smoothing.</li>
          <li><b>With a <a href="#spannungsregler">voltage regulator</a> or <a href="#tl431">TL431</a>:</b> a clean, stable reference voltage – every error of the reference ends up in every reading.</li>
          <li><b>With a <a href="#potentiometer">potentiometer</a>:</b> the simplest sensor of all – a rotation becomes a number.</li>
          <li><b>With a <a href="#mosfet">MOSFET</a>:</b> amplifies a PWM signal for motors and LED strips.</li>
        </ul>`,
    },
  },

audioverstaerker: {
    name: 'Audio amplifier (LM386)',
    kurz: 'A small power amplifier with eight pins: it turns a weak audio signal into enough power for a loudspeaker.',
    sims: [
      { titel: 'Volume, gain and clipping', beschreibung: 'An audio signal (1 kHz, in slow motion) passes through the volume control into the LM386 and from there through the coupling capacitor to the loudspeaker. Set volume and gain: as long as everything fits, the output is an enlarged copy of the input. If the signal gets too large, the output hits the limits set by the supply voltage and the peaks are cut off.' },
    ],
    abschnitte: {
      aufbau: `
        <p>The <b>LM386</b> is a complete audio power amplifier in an eight-pin package – a kind of <a href="#opv">operational amplifier</a> whose output stage is strong enough to drive a loudspeaker directly. Inside, a differential amplifier with <a href="#pnp">PNP transistors</a> at the input, a voltage amplifier stage and a push-pull output stage work together.</p>
        <p>The pins:</p>
        <table>
          <tr><th>Pin</th><th>Name</th><th>Purpose</th></tr>
          <tr><td>1 and 8</td><td>Gain</td><td>set the gain: open = 20, capacitor between them = 200</td></tr>
          <tr><td>2</td><td>−input</td><td>usually to ground</td></tr>
          <tr><td>3</td><td>+input</td><td>audio signal, e.g. from the volume control</td></tr>
          <tr><td>4</td><td>GND</td><td>ground</td></tr>
          <tr><td>5</td><td>Output</td><td>to the loudspeaker (via coupling capacitor)</td></tr>
          <tr><td>6</td><td>V<sub>S</sub></td><td>supply voltage 4 … 12 V</td></tr>
          <tr><td>7</td><td>Bypass</td><td>capacitor against hum from the supply</td></tr>
        </table>
        <p>Only a few parts surround the chip: a <a href="#potentiometer">potentiometer</a> as volume control, a large <b>coupling <a href="#elko">electrolytic capacitor</a></b> (220 … 470 µF) to the loudspeaker, the <b>Zobel network</b> (10 Ω and 47 nF) and decoupling capacitors on the supply.</p>`,
      funktion: `
        <p>The LM386 runs on a single supply voltage. So that the output can still swing up and down, it settles by itself to <b>half the supply voltage</b> at rest – 4.5 V with 9 V. The amplified audio signal swings around this value.</p>
        <p>A loudspeaker, however, cannot tolerate DC: more than half an ampere would flow through its voice coil (only 8 Ω), the cone would sit off-centre and the coil would get hot. The <b>coupling capacitor</b> at the output blocks the DC part and passes only the AC part. Together with the loudspeaker it forms a high-pass: 250 µF into 8 Ω passes tones from about 80 Hz upwards.</p>
        <p>The <b>gain</b> is fixed internally at 20 (26 dB). A capacitor between pin 1 and pin 8 bypasses an internal 1.35 kΩ resistor and raises it to 200 (46 dB). A resistor in series with this capacitor sets any value in between.</p>
        <p class="merke">More gain does not mean unlimited loudness: the output cannot go beyond the supply voltage. If the signal gets too large, the peaks of the wave are <b>cut off</b> (clipping, overdrive). That sounds distorted and harsh and puts particular stress on tweeters. With 9 V and 8 Ω the limit is about 0.7 W.</p>
        <p>The <b>Zobel network</b> of 10 Ω and 47 nF from the output to ground keeps the load resistive at very high frequencies. The voice coil is an <a href="#spule">inductor</a> whose impedance rises with frequency – without the Zobel network the amplifier may start to oscillate by itself.</p>`,
      formeln: `
        <span class="formel">Gain: &nbsp; v = U<sub>out</sub> / U<sub>in</sub> = 2 · 15 kΩ / (150 Ω + 1.35 kΩ ∥ R<sub>G</sub>) &nbsp;&nbsp; (20 … 200)</span>
        <span class="formel">in decibels: &nbsp; v<sub>dB</sub> = 20 · lg v &nbsp;&nbsp; (20 → 26 dB, 200 → 46 dB)</span>
        <span class="formel">Output power (sine, undistorted): &nbsp; P = Û² / (2 · R<sub>L</sub>)</span>
        <span class="formel">largest peak value: &nbsp; Û<sub>max</sub> ≈ (U<sub>S</sub> − 2.4 V) / 2</span>
        <span class="formel">lower cut-off frequency of the coupling capacitor: &nbsp; f<sub>l</sub> = 1 / (2π · R<sub>L</sub> · C)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>LM386N-1</th><th>LM386N-3</th><th>LM386N-4</th></tr>
          <tr><td>U<sub>S</sub></td><td>Supply voltage</td><td>4 … 12 V</td><td>4 … 12 V</td><td>5 … 18 V</td></tr>
          <tr><td>P<sub>out</sub></td><td>Output power (10 % THD)</td><td>325 mW (6 V, 8 Ω)</td><td>700 mW (9 V, 8 Ω)</td><td>1 W (16 V, 32 Ω)</td></tr>
          <tr><td>v</td><td>Voltage gain</td><td colspan="3">20 … 200 (26 … 46 dB)</td></tr>
          <tr><td>I<sub>q</sub></td><td>Quiescent current</td><td colspan="3">4 … 8 mA</td></tr>
          <tr><td>R<sub>in</sub></td><td>Input resistance</td><td colspan="3">50 kΩ</td></tr>
          <tr><td>B</td><td>Bandwidth (v = 20)</td><td colspan="3">300 kHz</td></tr>
          <tr><td>THD</td><td>Distortion at 125 mW</td><td colspan="3">0.2 %</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: signal source with 200 mV peak, loudspeaker 8 Ω, 1 kHz tone in slow motion.</p>`,
      anwendungen: `
        <ul>
          <li><b>Small loudspeaker amplifiers</b> for hobby projects, door chimes and toys</li>
          <li><b>Radio receivers:</b> the classic output stage in kits and world-band receivers</li>
          <li><b>Guitar practice amplifiers</b> and effects units (“Smokey Amp”, “Little Gem”)</li>
          <li><b>Speech output</b> from a <a href="#mikrocontroller">microcontroller</a> or after a <a href="#adwandler">D/A converter</a></li>
          <li><b>Intercom</b> and baby monitor</li>
          <li><b>Signal tracer</b> in the workshop: you hear where in a device the audio signal gets lost</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#potentiometer">potentiometer</a>:</b> as a voltage divider in front of pin 3 – the volume control.</li>
          <li><b>With an <a href="#elko">electrolytic capacitor</a> at the output:</b> separates the 4.5 V DC from the loudspeaker; if it is too small, the bass is missing.</li>
          <li><b>With a <a href="#kondensator">capacitor</a> between pins 1 and 8:</b> raises the gain from 20 to 200; with a <a href="#widerstand">resistor</a> in series to any value in between.</li>
          <li><b>With a Zobel network:</b> 10 Ω and 47 nF prevent the inductive voice coil from making the amplifier oscillate.</li>
          <li><b>With decoupling capacitors:</b> 100 µF and 100 nF at pin 6 – the output stage draws strong current surges in time with the music.</li>
          <li><b>With a <a href="#spannungsregler">voltage regulator</a>:</b> not needed – the LM386 runs straight from a 9 V battery; hum from a mains adapter is suppressed by a capacitor at pin 7.</li>
          <li><b>With an <a href="#opv">operational amplifier</a> in front:</b> as a preamplifier for a microphone whose signal is only a few millivolts.</li>
        </ul>`,
    },
  },

mikrofon: {
    name: 'Microphone',
    kurz: 'The ear of electronics: a wafer-thin diaphragm follows the sound, and this turns into a tiny AC voltage of a few millivolts.',
    sims: [
      { titel: 'From sound to voltage', beschreibung: 'A sound wave travels (in slow motion) towards the diaphragm and pushes it to and fro. Choose the type: in the dynamic microphone the diaphragm moves a coil in a magnetic field; in the electret microphone it changes the gap to the back plate, and the built-in JFET needs a supply through a resistor. Set pitch and loudness and read the output voltage in millivolts.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A microphone is a <b>sound transducer</b>: it converts pressure fluctuations of the air into an electrical AC voltage. At its heart there is always a <b>diaphragm</b> – a thin, light film that is pushed back and forth by the sound. How the movement becomes a voltage is what distinguishes the two most important types.</p>
        <p><b>Dynamic microphone (moving-coil microphone):</b> A small <b>voice coil</b> of very thin copper or aluminium wire is glued to the diaphragm. It sits in the ring-shaped air gap of a <b>pot magnet</b> (today usually neodymium). This is exactly the construction of a <a href="#lautsprecher">loudspeaker</a>, only smaller and lighter – and indeed a loudspeaker can be used as a (poor) microphone. Dynamic microphones are robust, need no power supply and can handle enormous sound levels; they are the standard on stage.</p>
        <p><b>Electret condenser microphone:</b> Here a metallised plastic diaphragm and a perforated <b>back plate</b> form a tiny <a href="#kondensator">capacitor</a> of only a few picofarads, with a gap of a few tens of micrometres. One of the two sides is made of an <b>electret</b> – a plastic (e.g. FEP/Teflon) into which an electric charge was “frozen” during manufacture and which stays there for decades. The small metal capsule (Ø 4 … 10 mm) also contains a <a href="#jfet">JFET</a> as an impedance converter. Such capsules are found in headsets, telephones, baby monitors and hobby modules.</p>
        <ul>
          <li><b>Classic condenser microphone (studio):</b> the same principle, but without electret; the charge comes from a polarising voltage supplied via <b>phantom power</b> of 48 V from the mixing desk.</li>
          <li><b>MEMS microphone:</b> a condenser microphone as a silicon chip a few millimetres in size, with a built-in amplifier and often a digital output – every smartphone contains several of them.</li>
        </ul>`,
      funktion: `
        <p><b>Dynamic – induction:</b> The sound pressure pushes the diaphragm and with it the coil back and forth in the magnetic field. When a conductor moves across magnetic field lines, a voltage is <b>induced</b> in it – proportional to the flux density B, the wire length l in the gap and the velocity v. So the microphone is a tiny <a href="#generator">generator</a>. Because the diaphragm is damped by friction in the middle frequency range, its velocity follows the sound pressure: the output voltage is an image of the sound. The voltage is small (about 2 mV at 1 Pa), but the source has a low impedance (150 … 600 Ω) and produces hardly any noise.</p>
        <p><b>Electret – the charge stays, the gap changes:</b> The charge Q on the electret is fixed. For a capacitor U = Q / C, and the capacitance depends on the plate spacing d: C = ε · A / d. So U = Q · d / (ε · A) – the voltage grows and shrinks exactly with the gap. When the sound pushes the diaphragm towards the back plate, the voltage drops; when it swings back, it rises. This produces a signal voltage without any power supply.</p>
        <p>The problem: the capsule has only about 5 … 10 pF. Even the cable or an amplifier input would short-circuit the signal. That is why the back plate is connected directly to the <b>gate of the built-in JFET</b>. The JFET draws practically no current and uses the tiny gate voltage to control its drain current – it converts the extremely high-impedance source into a low-impedance one.</p>
        <ol>
          <li>A voltage of 1.5 … 10 V supplies the JFET through a <b>load resistor</b> of typically 2.2 kΩ. The terminal connected to the case is ground (source), the other one is the drain and at the same time the output.</li>
          <li>The sound changes the drain current by a few microamps; across the resistor this becomes an AC voltage of a few millivolts.</li>
          <li>A <b>coupling capacitor</b> removes the DC voltage (about 3 … 4 V at the drain) and passes only the audio signal on to the amplifier.</li>
        </ol>
        <p class="merke">A dynamic microphone is a generator and needs no current. An electret microphone always needs a supply through a resistor – otherwise the built-in JFET does not work and nothing comes out. Polarity matters: the case goes to ground.</p>
        <p><b>Polar pattern:</b> If the diaphragm is open only at the front, it responds equally to pressure from all directions (<i>omnidirectional</i>). If openings at the back let sound reach the rear of the diaphragm with a delay, parts coming from behind cancel out: the result is the <i>cardioid</i>, which suppresses feedback from the loudspeakers on stage.</p>`,
      formeln: `
        <span class="formel">p = p<sub>0</sub> · 10<sup>L/20</sup> &nbsp;&nbsp; (sound pressure from sound pressure level L, p<sub>0</sub> = 20 µPa)</span>
        <span class="formel">94 dB SPL = 1 Pa &nbsp;&nbsp; (reference value for the sensitivity)</span>
        <span class="formel">u = S · p &nbsp;&nbsp; (output voltage = sensitivity · sound pressure)</span>
        <span class="formel">S<sub>dBV</sub> = 20 · lg(S / (1 V/Pa)) &nbsp;&nbsp; (e.g. 6.3 mV/Pa ≙ −44 dBV)</span>
        <span class="formel">dynamic: u<sub>ind</sub> = B · l · v &nbsp;&nbsp; (flux density · wire length · velocity)</span>
        <span class="formel">electret: U = Q / C = Q · d / (ε<sub>0</sub> · ε<sub>r</sub> · A) &nbsp;&nbsp; (the voltage grows with the gap d)</span>
        <p>The <b>frequency response</b> states by how many decibels the sensitivity at a given frequency differs from that at 1 kHz. “50 Hz … 15 kHz” usually means: no more than a few dB of deviation within these limits.</p>
        <table>
          <tr><th>Rating</th><th>dynamic (Shure SM58)</th><th>electret (CUI CMA-4544PF-W)</th><th>MEMS, analogue (typical)</th></tr>
          <tr><td>Sensitivity</td><td>1.6 mV/Pa = −56 dBV</td><td>6.3 mV/Pa = −44 dBV (±2 dB)</td><td>10 … 13 mV/Pa ≈ −38 … −40 dBV</td></tr>
          <tr><td>Frequency range</td><td>50 Hz … 15 kHz</td><td>20 Hz … 20 kHz</td><td>50 Hz … 20 kHz</td></tr>
          <tr><td>Impedance</td><td>300 Ω</td><td>2.2 kΩ (load resistor)</td><td>≈ 200 … 400 Ω</td></tr>
          <tr><td>Supply</td><td>none</td><td>3 V (max. 10 V), ≤ 0.5 mA</td><td>1.5 … 3.6 V</td></tr>
          <tr><td>Signal-to-noise ratio</td><td>– (no active component)</td><td>60 dB</td><td>60 … 70 dB</td></tr>
          <tr><td>Polar pattern</td><td>cardioid</td><td>omnidirectional</td><td>omnidirectional</td></tr>
        </table>
        <p class="klein">Typical values from manufacturers’ data. In the animation: dynamic into a 2 kΩ preamplifier input; electret with 5 V through 2.2 kΩ, 0.3 mA quiescent current, amplifier input 10 kΩ.</p>`,
      anwendungen: `
        <ul>
          <li><b>Stage and vocals:</b> dynamic microphones because they are robust and resistant to feedback</li>
          <li><b>Studio:</b> condenser microphones with phantom power for the finest detail</li>
          <li><b>Telephone, headset, laptop:</b> electret capsules and MEMS microphones</li>
          <li><b>Smartphone and voice assistant:</b> several MEMS microphones for directivity and noise suppression</li>
          <li><b>Hobby projects:</b> electret modules for clap switches, sound level meters and speech recognition with the <a href="#mikrocontroller">microcontroller</a></li>
          <li><b>Measurement:</b> measurement microphones with a particularly flat frequency response for calibrating loudspeakers</li>
          <li><b>Hearing aids:</b> tiny electret and MEMS capsules</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#widerstand">resistor</a>:</b> the load resistor (usually 2.2 kΩ) supplies the JFET of the electret capsule and turns the current signal into a voltage. Larger = more signal, but less voltage headroom.</li>
          <li><b>With an <a href="#elko">electrolytic capacitor</a> or <a href="#kondensator">capacitor</a>:</b> as a coupling capacitor (1 … 10 µF) it removes the DC voltage; together with the amplifier input it forms a high-pass filter.</li>
          <li><b>With an <a href="#opv">operational amplifier</a> or <a href="#transistor">transistor</a>:</b> a few millivolts are not enough for anything – a preamplifier raises them by 20 … 60 dB.</li>
          <li><b>With an <a href="#audioverstaerker">audio amplifier</a> and <a href="#lautsprecher">loudspeaker</a>:</b> this makes an intercom. If the microphone points at the loudspeaker, the signal builds up into a howl (feedback).</li>
          <li><b>With an <a href="#adwandler">A/D converter</a>:</b> for digitising, the signal is amplified and shifted up to half the reference voltage, because the converter cannot handle negative voltages.</li>
          <li><b>With a <a href="#jfet">JFET</a>:</b> already inside the electret capsule – it is the reason why the capsule needs a supply and the correct polarity.</li>
          <li><b>With sources of interference:</b> mains hum (50 Hz) easily couples into long cables; stage microphones therefore work balanced over XLR cables.</li>
        </ul>`,
    },
  },

piezo: {
    name: 'Piezo buzzer',
    kurz: 'A ceramic disc that bends and beeps when a voltage is applied – and that, the other way round, produces a voltage when you knock on it.',
    sims: [
      { titel: 'Piezo disc: buzzer and sensor', beschreibung: 'In buzzer mode a square-wave voltage drives the disc, and it bends in step (greatly exaggerated and in slow motion). Change the frequency and watch in the resonance curve how loud it gets – at 4 kHz the deflection is largest. As a sensor everything is reversed: a knock bends the disc, it rings on at its resonance and produces a voltage while doing so.' },
    ],
    abschnitte: {
      aufbau: `
        <p>The heart of a piezo buzzer is a <b>bending disc</b>: a thin <b>brass disc</b> (Ø 12 … 35 mm, about 0.2 mm thick) with a smaller disc of <b>piezo ceramic</b> glued onto it. The ceramic is usually lead zirconate titanate, <b>PZT</b> for short, and carries a vapour-deposited <b>silver electrode</b> on top. The brass disc is the second electrode. Two wires are enough – red to the ceramic, black to the brass.</p>
        <p>To make the tone loud, the disc sits in a small plastic housing with a sound opening. Housing and air volume are dimensioned so that together with the disc they have a strong <b>resonance</b>, usually between 2 and 5 kHz – exactly where the ear is most sensitive.</p>
        <ul>
          <li><b>Passive piezo (sounder, “transducer”):</b> only disc and housing. It only makes a sound when it is fed an AC or square-wave voltage of the desired frequency – for example from a <a href="#mikrocontroller">microcontroller</a> or an <a href="#ne555">NE555</a>. In return it can play melodies.</li>
          <li><b>Active buzzer:</b> additionally contains a small <b>oscillator</b> with a <a href="#transistor">transistor</a>. It beeps as soon as a DC voltage is applied – one tone, fixed; observe the polarity (positive usually on the longer lead or marked “+”).</li>
        </ul>
        <p>For three-terminal buzzers the ceramic has a small additional <b>feedback electrode</b>: through it the built-in oscillator tunes its frequency precisely to the resonance of the disc by itself.</p>`,
      funktion: `
        <p>Piezo ceramic is <b>piezoelectric</b> (“piezein”, Greek: to press). In its crystals the positive and negative charges are slightly displaced from each other; during manufacture these tiny dipoles were all aligned by a strong field (<b>polarisation</b>).</p>
        <ol>
          <li><b>Inverse piezo effect – voltage makes movement:</b> When a voltage is applied, the ceramic contracts or expands across its surface. Because it is firmly glued to the brass, which keeps its size, the whole disc bends – like a bimetal strip. A square-wave voltage makes it snap back and forth in step, the disc pushes against the air: a tone.</li>
          <li><b>Direct piezo effect – movement makes voltage:</b> When the disc is bent, the charges shift and a voltage appears at the electrodes. A firm knock delivers a few volts up to more than ten volts. This is how knock sensors, electronic drums and the spark in a gas lighter work (there with thousands of volts from a hard blow on a small crystal).</li>
        </ol>
        <p><b>Resonance:</b> The disc is a mechanical oscillator with a natural frequency. If it is driven at exactly this frequency, the movement builds up and the tone becomes much louder – typically 20 … 30 dB more than far away from it. A passive piezo therefore sounds strong at 4 kHz but only thin at 500 Hz. A square wave has a special feature: it also contains three and five times the frequency. At one third of the resonant frequency (about 1.3 kHz) the third harmonic excites the resonance – there is a small side peak there, and an even smaller one at one fifth.</p>
        <p>The timing of the movement also reveals the resonance: far below it the disc follows the voltage immediately, exactly at resonance it lags by a quarter period (90°), far above it vibrates in antiphase.</p>
        <p class="merke">Electrically a piezo is not a resistor but a <a href="#kondensator">capacitor</a> of about 10 … 30 nF. A DC voltage bends it only once – a tone only comes from AC voltage. And because as a sensor it can produce many volts, a microcontroller input needs protection.</p>`,
      formeln: `
        <span class="formel">f<sub>0</sub> = resonant frequency, for passive buzzers usually 2 … 5 kHz (here 4 kHz)</span>
        <span class="formel">H(f) = 1 / √((1 − (f/f<sub>0</sub>)²)² + (f/(f<sub>0</sub>·Q))²) &nbsp;&nbsp; (resonance curve, quality factor Q ≈ 10)</span>
        <span class="formel">square wave = fundamental + ⅓ · 3rd harmonic + ⅕ · 5th harmonic + … &nbsp;&nbsp; (fundamental: 2U/π peak)</span>
        <span class="formel">L ≈ L<sub>ref</sub> + 20 · lg(U / U<sub>ref</sub>) &nbsp;&nbsp; (double the voltage = +6 dB)</span>
        <span class="formel">I<sub>average</sub> ≈ C · U · f &nbsp;&nbsp; (charge-reversal current of the capacitor)</span>
        <span class="formel">sensor: U = Q / C &nbsp;&nbsp; (generated charge divided by capacitance)</span>
        <table>
          <tr><th>Rating</th><th>passive piezo (e.g. Murata PKM17EPP-4001)</th><th>active buzzer (typical, 5 V)</th><th>piezo bending disc Ø 27 mm</th></tr>
          <tr><td>Resonant frequency</td><td>4.0 kHz</td><td>2.3 … 4 kHz (fixed)</td><td>4.6 kHz ± 0.5 kHz</td></tr>
          <tr><td>Drive</td><td>square wave 3 … 25 V<sub>pp</sub></td><td>DC voltage 3 … 24 V</td><td>AC voltage up to 30 V<sub>pp</sub></td></tr>
          <tr><td>Sound pressure</td><td>≥ 72 dB at 10 cm (3 V<sub>pp</sub> square wave)</td><td>85 … 95 dB at 10 cm</td><td>– (quiet without housing)</td></tr>
          <tr><td>Capacitance</td><td>≈ 7 nF</td><td>–</td><td>≈ 20 nF</td></tr>
          <tr><td>Current</td><td>&lt; 1 mA</td><td>10 … 30 mA</td><td>&lt; 1 mA</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: f<sub>0</sub> = 4 kHz, Q = 10, 85 dB at 10 cm with a 5 V square wave, C = 20 nF, series resistor 100 Ω; sensor into 1 MΩ with about 2 V per newton of knocking force.</p>`,
      anwendungen: `
        <ul>
          <li><b>Signal tones</b> in household appliances, alarm clocks, smoke detectors, tills and calculators</li>
          <li><b>Melodies and tones</b> with the microcontroller (e.g. <code>tone()</code> on the Arduino) through a passive piezo</li>
          <li><b>Alarm sounders</b> and reversing warners – active buzzers on DC voltage</li>
          <li><b>Knock and vibration sensors:</b> door knockers, electronic drum pads, knock sensor in a car engine</li>
          <li><b>Ignition:</b> piezo lighters and gas igniters produce the spark with a blow on a crystal</li>
          <li><b>Ultrasound:</b> distance sensors and ultrasonic cleaners use piezo transducers at 40 kHz and above</li>
          <li><b>Pickups</b> for acoustic guitars under the bridge</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> a pin supplies the square-wave voltage directly; a series resistor of 100 … 1000 Ω limits the current peaks when the capacitance is recharged.</li>
          <li><b>With an <a href="#ne555">NE555</a>:</b> as a simple tone generator for a passive piezo; R and C set the frequency to the resonance.</li>
          <li><b>With a <a href="#transistor">transistor</a> or <a href="#hbruecke">H-bridge</a>:</b> for more loudness; the H-bridge applies the voltage alternately in both directions and so doubles the voltage swing (+6 dB).</li>
          <li><b>With an <a href="#spule">inductor</a>:</b> an inductor in parallel with the piezo forms a resonant circuit with its capacitance and produces high voltage peaks when switched off – this makes it much louder.</li>
          <li><b>With a <a href="#widerstand">resistor</a>:</b> as a sensor the piezo needs a resistor of about 1 MΩ in parallel so that the charge can drain away and the input does not “float”.</li>
          <li><b>With a <a href="#zdiode">Zener diode</a> or protection diodes:</b> they limit the voltage of a knock sensor before it reaches the <a href="#adwandler">A/D converter</a>.</li>
          <li><b>With a <a href="#quarz">quartz crystal</a>:</b> the same effect, but as an extremely precise frequency reference instead of a sound source.</li>
          <li><b>Compared with the <a href="#lautsprecher">loudspeaker</a>:</b> piezos are flat, economical and loud at their resonance, but reproduce low tones and music only poorly.</li>
        </ul>`,
    },
  },

gleichstrommotor: {
    name: 'DC motor',
    kurz: 'Current in a magnetic field produces force: the commutator reverses the winding at just the right moment, so the rotor keeps on turning.',
    sims: [
      { titel: 'Rotor, commutator and back-EMF', beschreibung: 'On the left the motor in cross-section: the current flows out of the page in the right-hand conductor (dot) and into it in the left-hand one (cross); the forces (orange arrows) turn the rotor. Top right the commutator, enlarged: when the coil stands vertical, the segments under the brushes change over and the current direction in the coil reverses. Set the voltage and the load and watch how the back-EMF limits the current. With “start from standstill” you see the starting current. The rotor turns in slow motion (100 times slower).' },
    ],
    abschnitte: {
      aufbau: `
        <p>A DC motor consists of a stationary part, the <b>stator</b>, and a rotating part, the <b>rotor</b> (in a DC motor also called the <b>armature</b>). In small motors two curved <b>permanent magnets</b> in the housing create the magnetic field; the sheet-steel housing closes the magnetic circuit around the outside. Large motors have <b>field windings</b> instead of magnets.</p>
        <p>The rotor is a stack of thin iron laminations insulated from each other (this reduces eddy currents) with slots in which the <b>armature winding</b> of enamelled copper wire lies. Small motors have three coils, larger ones seven to twelve and more. On the shaft sits the <b>commutator</b>: a ring of copper <b>segments</b> insulated from each other, to which the ends of the coils are soldered.</p>
        <p>Two <b>brushes</b> – springy metal strips in toy motors, blocks of graphite (<i>carbon brushes</i>) in more powerful motors – press on the commutator and carry the current from the terminals into whichever coil is in the right position. They are the wearing parts of the motor.</p>
        <ul>
          <li><b>Permanent-magnet motor</b>: the standard type for toys, car fans, pumps and cordless tools</li>
          <li><b>Coreless motor</b>: rotor without iron, just a self-supporting winding – very light, fast and free of cogging</li>
          <li><b>Series-wound motor</b> (universal motor): field winding in series with the armature, also runs on AC – drills, vacuum cleaners</li>
        </ul>`,
      funktion: `
        <p>A current-carrying conductor in a magnetic field experiences a force, the <b>Lorentz force</b> F = B · I · l. It is perpendicular to both the field direction and the current direction. In the animation the current flows out of the page in the right-hand conductor (dot) and into the page in the left-hand one (cross): on the right the force acts upwards, on the left downwards – together they produce a <b>torque</b> that turns the rotor anticlockwise.</p>
        <p>After half a revolution the conductors would have swapped places, and the torque would turn the rotor back. This is exactly where the <b>commutator</b> steps in: at the moment the coil stands vertical (in the <i>neutral zone</i>, where it produces no torque), the segments under the brushes change over. This reverses the current direction in the coil – the conductor that is currently on the right always carries the current “out of the page”. So the torque always acts in the same direction.</p>
        <p>When the rotor turns, the conductors move through the magnetic field and a voltage is induced in them – the motor is a <a href="#generator">generator</a> at the same time. This <b>back-EMF</b> (back electromotive force) E = k · ω grows with speed and opposes the applied voltage. Only the difference is left to drive the current: I = (U − E) / R<sub>A</sub>.</p>
        <p>The whole behaviour of the motor follows from this:</p>
        <ul>
          <li><b>Start-up</b>: at standstill E = 0. Only the small winding resistance limits the current – the <b>starting current</b> is five to ten times the operating current, and the starting torque is correspondingly high.</li>
          <li><b>No load</b>: the motor accelerates until E is almost as large as U. Only the small current needed to overcome friction still flows.</li>
          <li><b>Load</b>: when the load slows the motor down, E falls, the current rises, and with it the torque M = k · I – until motor torque and load torque are equal. The motor therefore regulates itself.</li>
          <li><b>Stall</b>: if the motor is held still, the starting current flows continuously – the winding quickly gets hot.</li>
        </ul>
        <p class="merke">The speed depends mainly on the <b>voltage</b> (no-load speed n<sub>0</sub> ≈ U / k), the torque on the <b>current</b> (M = k · I). The <b>direction of rotation</b> is reversed by reversing the voltage – an <a href="#hbruecke">H-bridge</a> does this electronically.</p>`,
      formeln: `
        <span class="formel">U = I · R<sub>A</sub> + E &nbsp;&nbsp; with &nbsp; E = k · ω &nbsp;&nbsp; (armature voltage equation)</span>
        <span class="formel">M = k · I &nbsp;&nbsp; (torque; k in N·m/A is the same number as k in V·s/rad)</span>
        <span class="formel">I<sub>start</sub> = U / R<sub>A</sub> &nbsp;&nbsp; M<sub>start</sub> = k · U / R<sub>A</sub></span>
        <span class="formel">ω<sub>0</sub> ≈ U / k &nbsp;&nbsp; n = ω · 60 / (2π) &nbsp;&nbsp; (speed in rpm)</span>
        <span class="formel">ω = (U − M · R<sub>A</sub> / k) / k &nbsp;&nbsp; (speed falls linearly with load torque)</span>
        <span class="formel">P<sub>mech</sub> = M · ω &nbsp;&nbsp; η = P<sub>mech</sub> / (U · I)</span>
        <table>
          <tr><th>Parameter</th><th>Toy motor (size 130)</th><th>Size 380/385</th><th>Coreless 12 V (e.g. Faulhaber 2224)</th><th>Wiper motor 12 V</th></tr>
          <tr><td>Rated voltage</td><td>1.5 … 3 V</td><td>6 … 12 V</td><td>12 V</td><td>12 V</td></tr>
          <tr><td>No-load speed</td><td>≈ 9000 … 12 000 rpm</td><td>≈ 12 000 … 16 000 rpm</td><td>≈ 7800 rpm</td><td>≈ 40 … 60 rpm (after the gearbox)</td></tr>
          <tr><td>No-load current</td><td>≈ 0.15 … 0.2 A</td><td>≈ 0.3 … 0.5 A</td><td>≈ 14 mA</td><td>≈ 1 … 2 A</td></tr>
          <tr><td>Starting current</td><td>≈ 2 A</td><td>≈ 5 … 10 A</td><td>≈ 1.4 A</td><td>≈ 20 … 30 A</td></tr>
          <tr><td>Efficiency (max.)</td><td>≈ 40 … 60 %</td><td>≈ 50 … 70 %</td><td>≈ 80 %</td><td>≈ 50 … 70 %</td></tr>
        </table>
        <p class="klein">Typical values that vary a lot with the winding – the datasheet is what counts. In the animation: R<sub>A</sub> = 1.5 Ω, k = 0.02 V·s/rad (no-load speed at 12 V just under 5700 rpm, starting current 8 A), friction torque 4 mN·m. The rotor turns in slow motion (100 times slower), current and speed run in real time.</p>`,
      anwendungen: `
        <ul>
          <li><b>Toys and models</b>: cars, railways, boats – with size 130 and 280 motors</li>
          <li><b>In the car</b>: window lifters, wipers, seat adjustment, blower fans, starter motor – often thirty or more motors per vehicle</li>
          <li><b>Cordless tools</b> in the budget range, household appliances such as blenders and electric toothbrushes</li>
          <li><b>Pumps</b> for aquariums, windscreen washers and fountains</li>
          <li><b>Precision mechanics</b>: coreless motors in cameras, medical devices and robots</li>
          <li><b>Gear motors</b> and <a href="#servomotor">servo motors</a>: a small fast motor with a gearbox delivers high torque at low speed</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an <a href="#hbruecke">H-bridge</a>:</b> switches direction and braking electronically and sets the speed by PWM.</li>
          <li><b>With a <a href="#mosfet">MOSFET</a> or <a href="#transistor">transistor</a>:</b> enough for one direction as a simple switch or PWM controller.</li>
          <li><b>With a <a href="#diode">flyback diode</a>:</b> the armature winding is an <a href="#spule">inductor</a>. When switched off it keeps the current flowing; without a diode a voltage spike occurs that destroys the switching transistor.</li>
          <li><b>With a <a href="#kondensator">capacitor</a>:</b> 10 … 100 nF directly across the terminals (often plus one to the housing each) suppress the radio interference produced at the brushes during commutation.</li>
          <li><b>With a <a href="#sicherung">fuse</a> or <a href="#ptc">PTC</a>:</b> protects winding and supply when the motor stalls and draws the starting current continuously.</li>
          <li><b>With an <a href="#elko">electrolytic capacitor</a>:</b> supports the supply during the starting current surge, so that e.g. a <a href="#mikrocontroller">microcontroller</a> on the same battery does not reset.</li>
          <li><b>With a <a href="#relais">relay</a>:</b> simply switches large motors (starters, pumps) on and off.</li>
          <li><b>As a <a href="#generator">generator</a>:</b> every DC motor that is turned from outside delivers a voltage proportional to its speed – this is also how tachogenerators work.</li>
        </ul>`,
    },
  },

schrittmotor: {
    name: 'Stepper motor',
    kurz: 'It does not simply turn, it jumps: every clock pulse at the driver moves the rotor on by exactly one step – 200 steps for one revolution.',
    sims: [
      { titel: 'Step by step – and what happens when the frequency is too high', beschreibung: 'The A4988 driver energises coils A and B one after the other; the magnet rotor locks onto the stator field (dashed arrow). Choose full or half step, direction, step frequency and load. If the frequency is too high or the load too large, the rotor can no longer follow: it loses steps although the driver keeps counting. The picture shows a simplified model with 90° per full step; the shaft display at the bottom left shows the real angle (1.8° per full step). Time runs 50 times slower.' },
    ],
    abschnitte: {
      aufbau: `
        <p>Like a <a href="#bldc">brushless motor</a>, a stepper motor has its windings in the stationary <b>stator</b> and a rotor with a <b>permanent magnet</b>; there are no brushes and no commutator. In the common <b>hybrid stepper motor</b> (e.g. frame size NEMA 17 in 3D printers) an axially magnetised ring magnet sits between two toothed iron discs: one disc is a north pole, the other a south pole, each has <b>50 teeth</b>, and they are offset from each other by half a tooth.</p>
        <p>The stator has eight pole shoes, which are also finely toothed. They carry two windings, <b>phase A</b> and <b>phase B</b>. In a <b>bipolar</b> motor each phase has two connections (four wires in total); the driver must be able to reverse the current in each phase and contains one <a href="#hbruecke">H-bridge</a> per phase for this. <b>Unipolar</b> motors (e.g. the small 28BYJ-48 with gearbox) have a centre tap on each winding and manage with simple transistor switches, but use only half of the copper at a time.</p>
        <p>The animation shows the stator simplified with four poles and a two-pole rotor: one step there is 90° (full step) or 45° (half step). In the real motor with 50 teeth the same process is 50 times finer – one full step is then 360° / 200 = <b>1.8°</b>.</p>`,
      funktion: `
        <p>When current flows through a phase, its poles become electromagnets: a south pole at the top, a north pole at the bottom (or the other way round, depending on the current direction). The rotor’s permanent magnet turns so that its north pole faces the south pole of the stator, and <b>locks in place</b> there. When the driver switches to the next current combination, the stator field moves on by one step, and the rotor follows.</p>
        <ul>
          <li><b>Full step</b>: both phases always carry current, the current directions change in turn (+A +B, −A +B, −A −B, +A −B). The field lies between two poles each time – 4 steps per field revolution, 200 steps per shaft revolution, full torque.</li>
          <li><b>Half step</b>: between two full steps one phase is briefly switched off; the field then lies exactly on a pole. 8 steps per field revolution, 400 per revolution (0.9°), smoother running.</li>
          <li><b>Microstepping</b>: the driver sets the two phase currents in fine steps following a sine and cosine (A4988 down to 1/16, TMC2209 down to 1/256). The field turns almost continuously – very quiet, but the torque per microstep is small.</li>
        </ul>
        <p>The <b>A4988</b> driver does all this itself: from the <a href="#mikrocontroller">microcontroller</a> it only receives a clock at <b>STEP</b> (every rising edge = one step) and the direction at <b>DIR</b>. The inputs MS1 to MS3 select full, half or microstepping. It regulates the phase current with PWM to an adjustable value (potentiometer on the board) – which is why the supply voltage may be much higher than the rated voltage of the winding.</p>
        <p>A stepper motor runs <b>without feedback</b> (<i>open loop</i>): the controller simply counts the pulses and so “knows” where the rotor is. But this is only true as long as the rotor follows every step. If the load is too large or the step frequency too high, the rotor breaks away and falls behind – <b>step loss</b>. At high frequency there is the added problem that the current in the winding <a href="#spule">inductance</a> no longer rises fast enough; the available torque falls.</p>
        <p class="merke">A stepper motor <b>does not notice</b> when it loses steps – the position is then wrong, and the controller carries on with an error (in a 3D printer: shifted layers). Remedies: ramp the speed up slowly (<b>acceleration ramp</b>), set the current correctly, avoid the resonance range, use microstepping – or add a limit switch for a homing run.</p>`,
      formeln: `
        <span class="formel">step angle α = 360° / (steps per revolution) &nbsp;&nbsp; 1.8° with 200 steps, 0.9° in half step</span>
        <span class="formel">angle φ = number of steps · α</span>
        <span class="formel">n = f<sub>step</sub> · α / 360° · 60 &nbsp;&nbsp; (speed in rpm; 1000 full steps/s → 300 rpm)</span>
        <span class="formel">M(θ) = M<sub>H</sub> · sin(θ<sub>field</sub> − θ<sub>rotor</sub>) &nbsp;&nbsp; (electrical angle θ = 50 · mechanical angle)</span>
        <span class="formel">i<sub>A</sub> = I · cos θ<sub>field</sub>, &nbsp; i<sub>B</sub> = I · sin θ<sub>field</sub> &nbsp;&nbsp; (microstep currents of the driver)</span>
        <table>
          <tr><th>Parameter</th><th>NEMA 17 (e.g. 17HS4401)</th><th>NEMA 23</th><th>28BYJ-48 (unipolar, with gearbox)</th></tr>
          <tr><td>Steps per revolution</td><td>200 (1.8°)</td><td>200 (1.8°)</td><td>32 × gearbox ≈ 64 → ≈ 2048 at the shaft</td></tr>
          <tr><td>Rated current per phase</td><td>≈ 1.7 A</td><td>≈ 2.8 … 4 A</td><td>≈ 0.1 … 0.2 A (5 V)</td></tr>
          <tr><td>Winding resistance</td><td>≈ 1.5 Ω</td><td>≈ 0.5 … 1 Ω</td><td>≈ 50 Ω</td></tr>
          <tr><td>Holding torque</td><td>≈ 0.4 N·m</td><td>≈ 1 … 3 N·m</td><td>≈ 0.03 N·m (after the gearbox)</td></tr>
          <tr><td>Driver</td><td>A4988, DRV8825, TMC2209</td><td>TB6600, DM542</td><td>ULN2003</td></tr>
        </table>
        <table>
          <tr><th>A4988 parameter</th><th>Value</th></tr>
          <tr><td>Motor voltage V<sub>MOT</sub></td><td>8 … 35 V</td></tr>
          <tr><td>Phase current</td><td>up to ≈ 1 A without, up to 2 A with cooling</td></tr>
          <tr><td>Step modes</td><td>full, ½, ¼, ⅛, 1/16 (MS1 … MS3)</td></tr>
          <tr><td>STEP pulse</td><td>at least 1 µs high and 1 µs low</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: holding torque 0.4 N·m, moment of inertia 30 g·cm², torque falls above about 500 full steps/s. Time runs 50 times slower; the rotor picture is the simplified four-pole model, the shaft display shows the real angle.</p>`,
      anwendungen: `
        <ul>
          <li><b>3D printers and CNC mills</b>: one NEMA 17 or NEMA 23 motor per axis, driven by A4988, DRV8825 or TMC drivers</li>
          <li><b>Printers and scanners</b>: paper feed, print head and scanner carriage</li>
          <li><b>Cameras and telescopes</b>: focus, zoom and tracking</li>
          <li><b>Ventilation flaps</b> and throttle valves in cars, pointer instruments in the speedometer</li>
          <li><b>Plotters, laser cutters, winding machines</b> – wherever a position has to be reached accurately without a sensor</li>
          <li><b>Hobby projects</b>: the cheap 28BYJ-48 with ULN2003 board for clocks, turntables and blinds</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> generates the STEP pulses and the ramp (start and stop gently) and keeps count of the position.</li>
          <li><b>With an <a href="#hbruecke">H-bridge</a>:</b> each phase of a bipolar motor needs its own bridge – a driver IC such as the A4988 contains two of them plus current regulation.</li>
          <li><b>With an <a href="#elko">electrolytic capacitor</a>:</b> at least 47 … 100 µF directly at V<sub>MOT</sub>. Without it, the wiring inductances produce voltage spikes during switching that can destroy the driver.</li>
          <li><b>With a <a href="#potentiometer">potentiometer</a> or <a href="#trimmer">trimmer</a>:</b> on the driver board it sets the reference voltage and therefore the phase current.</li>
          <li><b>With a <a href="#taster">push button</a> or <a href="#reedkontakt">reed switch</a>:</b> as a limit switch for the homing run at power-up, because the motor itself does not know its position.</li>
          <li><b>With a <a href="#servomotor">servo motor</a>:</b> the opposite approach with feedback – it corrects deviations itself, but needs a sensor to do so.</li>
          <li><b>With an <a href="#spule">inductor</a>:</b> each phase is an inductance; that is why the current no longer rises fully at high step frequency, and the torque falls.</li>
        </ul>`,
    },
  },

servomotor: {
    name: 'Servo motor',
    kurz: 'Motor, gearbox, potentiometer and controller in one housing: the length of a control pulse sets the angle the arm moves to and holds.',
    sims: [
      { titel: 'Pulse width in, angle out – the control loop inside the servo', beschreibung: 'Set the pulse width of the control signal (top right the time diagram: one pulse every 20 ms). The controller compares the target angle from the pulse width with the actual angle from the potentiometer and drives the motor until the arm stops. With a load on the arm a small deviation remains; if the load is larger than the servo’s torque, the servo gives way. Without a signal it does not hold its position. The movement runs 4 times slower.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A hobby servo such as the popular <b>SG90</b> is a small <b>actuator</b>: a plastic housing of about 23 × 12 × 29 mm contains</p>
        <ul>
          <li>a small <a href="#gleichstrommotor">DC motor</a> that turns very fast,</li>
          <li>a multi-stage <b>gearbox</b> (plastic in the SG90, reduction around 1 : 300) that greatly reduces the speed and multiplies the torque accordingly,</li>
          <li>a <a href="#potentiometer">potentiometer</a> whose spindle is firmly connected to the output shaft – it reports the actual angle back as a voltage,</li>
          <li>a small <b>control circuit</b> with pulse decoder, comparator and an <a href="#hbruecke">H-bridge</a> for the motor.</li>
        </ul>
        <p>An <b>arm</b> (<i>servo horn</i>) is pushed onto the splined output shaft. The servo is connected by three wires: <b>brown</b> = ground, <b>red</b> = supply (4.8 … 6 V), <b>orange</b> = control signal. Larger servos such as the MG996R have metal gears and considerably more force; “digital” servos use a <a href="#mikrocontroller">microcontroller</a> instead of the analogue circuit and regulate faster and more stiffly.</p>`,
      funktion: `
        <p>The control signal is a series of rectangular pulses repeated every <b>20 ms</b> (50 Hz). It is not the frequency but the <b>pulse width</b> that carries the information: a pulse of <b>1 ms</b> means “fully right” (0°), <b>1.5 ms</b> “centre” (90°), <b>2 ms</b> “fully left” (180°). Many servos also accept 0.5 … 2.5 ms and then cover a larger range – the exact mapping varies from type to type.</p>
        <p>The electronics work as a <b>control loop</b>:</p>
        <ol>
          <li>The <b>pulse decoder</b> converts the pulse width into a <b>target value</b> (set point).</li>
          <li>The <b>potentiometer</b> supplies the <b>actual value</b>, i.e. the angle at which the arm really is.</li>
          <li>The <b>controller</b> forms the difference, the <b>control error</b> e = target − actual.</li>
          <li>If e is large, the motor gets full voltage in the right direction via the H-bridge; the smaller e becomes, the less it gets. Within a small <b>dead band</b> (around 1°) the motor stays off so that it does not keep twitching back and forth.</li>
        </ol>
        <p>If a load pushes the arm away, the control error grows and the controller pushes back with more current. That is why a servo actively holds its position – as long as signal and supply are present. With a pure proportional controller a small deviation remains that grows with the load. If the load becomes larger than the stall torque, the servo gives way.</p>
        <p class="merke">A servo does <b>not</b> need real PWM with a variable duty cycle, but pulses of a particular <b>length</b>. If the signal is missing, an analogue servo no longer holds its position. And: when starting and under load, even a small SG90 draws several hundred milliamperes – do not power it from the 5 V pin of a microcontroller board when several servos are running.</p>`,
      formeln: `
        <span class="formel">φ<sub>target</sub> = (t<sub>p</sub> − 1 ms) · 180° / 1 ms &nbsp;&nbsp; (1 ms → 0°, 1.5 ms → 90°, 2 ms → 180°)</span>
        <span class="formel">T = 20 ms &nbsp;&nbsp; f = 1 / T = 50 Hz &nbsp;&nbsp; duty cycle t<sub>p</sub> / T = 5 … 10 %</span>
        <span class="formel">e = φ<sub>target</sub> − φ<sub>actual</sub> &nbsp;&nbsp; u<sub>motor</sub> = K<sub>P</sub> · e &nbsp;&nbsp; (limited to ± U<sub>B</sub>)</span>
        <span class="formel">M<sub>output</sub> = i · η · M<sub>motor</sub> &nbsp;&nbsp; n<sub>output</sub> = n<sub>motor</sub> / i &nbsp;&nbsp; (i gear ratio, η gearbox efficiency)</span>
        <span class="formel">remaining deviation ≈ K<sub>P</sub>⁻¹ · M<sub>load</sub> / M<sub>stall</sub></span>
        <table>
          <tr><th>Parameter</th><th>SG90 (micro servo)</th><th>MG90S</th><th>MG996R (standard servo)</th></tr>
          <tr><td>Operating voltage</td><td>4.8 … 6 V</td><td>4.8 … 6 V</td><td>4.8 … 7.2 V</td></tr>
          <tr><td>Torque</td><td>≈ 1.8 kg·cm (0.18 N·m)</td><td>≈ 2.2 kg·cm</td><td>≈ 9 … 11 kg·cm</td></tr>
          <tr><td>Speed for 60°</td><td>≈ 0.1 s</td><td>≈ 0.1 s</td><td>≈ 0.17 s</td></tr>
          <tr><td>Range</td><td>≈ 180°</td><td>≈ 180°</td><td>≈ 120 … 180°</td></tr>
          <tr><td>Gears</td><td>plastic</td><td>metal</td><td>metal</td></tr>
          <tr><td>Current (idle / stalled)</td><td>≈ 10 mA / ≈ 0.5 … 0.7 A</td><td>≈ 10 mA / ≈ 0.7 A</td><td>≈ 10 mA / ≈ 2.5 A</td></tr>
          <tr><td>Weight</td><td>9 g</td><td>13 g</td><td>55 g</td></tr>
        </table>
        <p class="klein">Typical values from retailers’ specifications, which vary a lot for cheap servos. In the animation: stall torque 0.18 N·m, 0.1 s per 60°, controller fully driven from 8° deviation, dead band 1°. The movement runs 4 times slower.</p>`,
      anwendungen: `
        <ul>
          <li><b>Model making</b>: rudders of aircraft and boats, steering of RC cars, throttle linkages</li>
          <li><b>Robotics</b>: joints of robot arms, walking robots and grippers; camera pan-tilt heads</li>
          <li><b>Microcontroller projects</b>: pointers, barriers, flaps, model railway points – with the Arduino “Servo” library in a few lines</li>
          <li><b>Industry</b>: there, “servo motor” means any controlled drive with a position encoder, usually a <a href="#bldc">brushless motor</a> with an encoder and its own inverter – the principle is the same</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> generates the control pulses with a timer; one output is enough for one servo. A common ground for servo and controller is essential.</li>
          <li><b>With an <a href="#ne555">NE555</a>:</b> can serve as a simple pulse generator – a potentiometer adjusts the pulse width and so directly the angle.</li>
          <li><b>With a <a href="#potentiometer">potentiometer</a>:</b> sits inside the servo as the position sensor; its wear makes old servos jitter.</li>
          <li><b>With a <a href="#spannungsregler">voltage regulator</a> and <a href="#elko">electrolytic capacitor</a>:</b> a separate 5 V supply with a large buffer capacitor (e.g. 470 µF), otherwise the voltage dips at start-up and the controller resets.</li>
          <li><b>With a <a href="#gleichstrommotor">DC motor</a> and <a href="#hbruecke">H-bridge</a>:</b> these are the parts the servo is made of inside.</li>
          <li><b>Compared with a <a href="#schrittmotor">stepper motor</a>:</b> the servo knows its position (feedback) and corrects it, but can only move through a limited angle; the stepper turns endlessly but does not know whether it has lost steps.</li>
        </ul>`,
    },
  },

bldc: {
    name: 'Brushless motor (BLDC)',
    kurz: 'Magnet in the rotor, coils in the stator, electronics instead of brushes: Hall sensors report the position, and the driver switches the three coils in turn.',
    sims: [
      { titel: 'Hall sensors report, the electronics switch on', beschreibung: 'The magnet rotor turns in the field of the three coils U, V and W. The Hall sensors H1 to H3 light up when the north pole (red) is in front of them. From their code the driver reads in the commutation table which coil goes to plus (orange) and which to minus (blue). The stator field (dashed arrow) always leads the rotor by 60 to 120°. Set PWM, load and direction. The rotor turns 100 times slower than calculated.' },
    ],
    abschnitte: {
      aufbau: `
        <p>In the brushless DC motor (BLDC, also <b>EC motor</b> for “electronically commutated”) the classic <a href="#gleichstrommotor">DC motor</a> is, so to speak, turned inside out: the <b>windings</b> sit in the stationary <b>stator</b>, the <b>rotor</b> carries <b>permanent magnets</b>. Because the coils do not rotate, neither brushes nor a commutator are needed – the job of switching over is taken over by electronics.</p>
        <p>The stator has three winding phases <b>U, V and W</b>, usually connected in star, so that only three wires lead to the motor. In small motors they lie on 3, 6, 9 or 12 teeth; the rotor has 2, 4, 8 or 14 magnet poles. There are two designs:</p>
        <ul>
          <li><b>Inrunner</b>: magnet rotor inside, coils outside – fast-spinning, e.g. in tools and model cars</li>
          <li><b>Outrunner</b>: the magnet bell turns on the outside around the coil star – lots of torque, typical for drones, PC fans and hard disks</li>
        </ul>
        <p>So that the electronics know which coils to energise, many motors have three <b>Hall sensors</b> in the stator. A Hall sensor is a semiconductor that detects a magnetic field: its output is high when a north pole is in front of it and low for a south pole. Motors without sensors (<i>sensorless</i>) detect the position from the back-EMF in the winding that is currently not energised.</p>`,
      funktion: `
        <p>The three Hall sensors are offset by 120° (electrical). Together they deliver a 3-bit code that changes six times during one revolution of the magnetic field – each code stands for a <b>sector</b> of 60°. For each sector the driver switches on exactly two phases: one to plus, one to minus; the third stays open. This assignment is written in the <b>commutation table</b>.</p>
        <p>The table is chosen so that the stator field always leads the rotor magnet by <b>60 … 120°</b>. The magnet is therefore constantly “pulled forwards”, like a donkey after a carrot. Before it reaches the field, the next Hall change reports the new sector, and the driver moves the field on. This six-step switching is called <b>block commutation</b> (trapezoidal commutation). For the other direction of rotation the electronics use a table in which the field <b>lags</b> by 60 … 120°.</p>
        <p>The <b>speed</b> is set, as with the brushed motor, by the voltage, here by <b>PWM</b> on the bridge transistors: the rotating magnets generate a back-EMF E = k · ω in the windings, and only as much current flows as the difference to the average voltage allows.</p>
        <p>More sophisticated controllers feed all three phases at the same time with sinusoidal currents (<b>field-oriented control</b>, FOC). The field then rotates smoothly instead of in 60° jumps – the motor runs more quietly and with less torque ripple.</p>
        <p class="merke">Advantages over the brushed motor: no brush wear, no sparks, higher efficiency (80 … 95 %), very high speeds and a long service life. The price is the electronics – without a driver a BLDC motor does not turn; connected to DC it just twitches into one position.</p>`,
      formeln: `
        <span class="formel">sector = 60° electrical &nbsp;&nbsp; 6 commutations per electrical revolution</span>
        <span class="formel">θ<sub>electrical</sub> = p · θ<sub>mechanical</sub> &nbsp;&nbsp; (p number of pole pairs)</span>
        <span class="formel">f<sub>Hall</sub> = p · n / 60 &nbsp;&nbsp; (frequency of one Hall signal, n in rpm)</span>
        <span class="formel">U<sub>average</sub> = D · U<sub>B</sub> = I · R + E &nbsp;&nbsp; E = k · ω &nbsp;&nbsp; M = k · I</span>
        <span class="formel">n<sub>0</sub> ≈ K<sub>V</sub> · U &nbsp;&nbsp; (K<sub>V</sub> in rpm per volt, given for model motors)</span>
        <table>
          <tr><th>Parameter</th><th>PC fan 120 mm</th><th>Drone motor 2207, 1750 KV</th><th>Hard disk motor</th><th>E-bike hub motor</th></tr>
          <tr><td>Voltage</td><td>12 V</td><td>4S battery, ≈ 15 V</td><td>12 V</td><td>36 … 48 V</td></tr>
          <tr><td>Speed</td><td>≈ 600 … 2000 rpm</td><td>up to ≈ 25 000 rpm</td><td>5400 / 7200 rpm (regulated)</td><td>≈ 200 … 350 rpm</td></tr>
          <tr><td>Current / power</td><td>≈ 0.1 … 0.3 A</td><td>up to ≈ 40 A (≈ 600 W)</td><td>≈ 0.5 A</td><td>≈ 250 … 500 W</td></tr>
          <tr><td>Position sensing</td><td>one Hall sensor in the fan IC</td><td>sensorless (back-EMF)</td><td>sensorless</td><td>3 Hall sensors</td></tr>
          <tr><td>Design</td><td>outrunner</td><td>outrunner</td><td>outrunner</td><td>outrunner (hub turns)</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: two-pole rotor (electrical = mechanical angle), 12 V, winding resistance 4 Ω, k = 0.035 V·s/rad (no-load at full PWM ≈ 3200 rpm). The rotor turns 100 times slower than calculated.</p>`,
      anwendungen: `
        <ul>
          <li><b>Fans</b> in PCs, power supplies and refrigerators – almost all are brushless today</li>
          <li><b>Drones and model aircraft</b>: outrunners with a controller (ESC, <i>electronic speed controller</i>)</li>
          <li><b>Hard disks, fans, CD and DVD drives</b>: constant, quiet speed for years</li>
          <li><b>Cordless tools</b> of the better class: more power and run time from the same battery</li>
          <li><b>E-bikes, e-scooters and electric cars</b> (there as a large permanent-magnet synchronous motor)</li>
          <li><b>Household</b>: cordless vacuum cleaners, direct-drive washing machines, heating circulation pumps</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#mosfet">MOSFETs</a>:</b> a BLDC driver consists of three half-bridges with six MOSFETs in total – like an <a href="#hbruecke">H-bridge</a> with a third leg.</li>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> reads the Hall sensors, looks up the commutation table and generates the PWM. Dedicated motor ICs do this entirely without software.</li>
          <li><b>With an <a href="#elko">electrolytic capacitor</a>:</b> large, low-ESR capacitors at the driver buffer the high pulse currents – a common cause of failure in drone controllers when they are missing.</li>
          <li><b>With a <a href="#reedkontakt">reed switch</a>:</b> a mechanical relative of the Hall sensor; but far too slow and prone to wear for commutation.</li>
          <li><b>With a <a href="#generator">generator</a>:</b> if a BLDC motor is turned from outside, it delivers a three-phase voltage at U, V, W. Sensorless controllers use exactly this back-EMF to detect the position.</li>
          <li><b>With a <a href="#sicherung">fuse</a>:</b> if the motor stalls, a very large current flows; drivers therefore switch off on overcurrent.</li>
        </ul>`,
    },
  },

generator: {
    name: 'Generator / dynamo',
    kurz: 'Motion becomes electricity: a magnet turns in front of a coil, the changing magnetic flux induces an alternating voltage – and the more current you draw, the harder it is to turn.',
    sims: [
      { titel: 'Turn, induce, light up – and the crank gets harder', beschreibung: 'The magnet (red north pole, green south pole) turns between the pole shoes of the iron core. The flux in the coil keeps reversing its direction, and an alternating voltage is induced (time diagram at the bottom). Set the speed, connect the lamp and choose whether it receives AC voltage or voltage rectified by a bridge rectifier. With a load, the torque you need to turn it rises (Lenz’s law). The rotor turns 20 times slower.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A generator converts mechanical energy into electrical energy. Like a motor, it consists of a stationary <b>stator</b> and a rotating <b>rotor</b>; one carries the <b>magnets</b>, the other the <b>coils</b> of copper wire. An <b>iron core</b> guides the magnetic flux through the coil and strengthens it.</p>
        <ul>
          <li><b>Bottle dynamo</b> (bicycle): a friction wheel turns a permanent magnet with several poles; the stationary coil sits in a claw-pole stator. No sliding contact needed.</li>
          <li><b>Hub dynamo</b>: the same principle with 26 … 28 poles in the front wheel hub – light, quiet and almost wear-free.</li>
          <li><b>Car alternator</b>: three-phase generator with a field winding in the rotor (fed via slip rings), built-in <a href="#brueckengleichrichter">bridge rectifier</a> and voltage regulator.</li>
          <li><b>Power station generator</b>: synchronous generator of hundreds of megawatts; the turbine turns the rotor at 3000 rpm (two-pole, 50 Hz).</li>
          <li><b>DC generator</b> (the historical “dynamo”): like a <a href="#gleichstrommotor">DC motor</a> with a commutator that rectifies the alternating voltage mechanically.</li>
        </ul>
        <p>The animation shows the simplest design: a two-pole magnet turns between the pole shoes of a U-shaped iron core that carries the coil.</p>`,
      funktion: `
        <p>The basis is Michael Faraday’s <b>law of induction</b>: when the magnetic flux Φ through a coil changes, a voltage appears at its ends. It is larger the more turns N the coil has and the faster the flux changes: u = N · dΦ/dt.</p>
        <p>As the magnet turns, its north pole points sometimes left, sometimes right – the flux in the iron core reverses its direction every half revolution. It changes fastest when the magnet stands crosswise (flux just zero), and not at all when a pole is exactly in front of a pole shoe (flux at its maximum). That is why the induced voltage is a <b>sine wave</b>, shifted by a quarter period relative to the flux. Double the speed means double the frequency <b>and</b> double the voltage.</p>
        <p>If a load is connected, a current flows through the coil. This current creates a magnetic field of its own which, according to <b>Lenz’s law</b>, opposes its cause: it brakes the magnet. The crank becomes harder to turn – you have to put in exactly the electrical power the lamp uses (plus the losses) as mechanical power. Without a load, on the other hand, the generator turns almost freely.</p>
        <p>Many loads need DC voltage. For this a <a href="#brueckengleichrichter">bridge rectifier</a> rectifies both half-waves; an <a href="#elko">electrolytic capacitor</a> smooths the pulsating voltage.</p>
        <p class="merke">Generator and motor are the same machine working in two directions: a <a href="#gleichstrommotor">motor</a> driven from outside delivers a voltage; a generator to which a voltage is applied turns. Energy never comes from nothing – every watt the lamp shines with has to be supplied by someone at the crank.</p>`,
      formeln: `
        <span class="formel">u = N · dΦ/dt &nbsp;&nbsp; (law of induction; the minus sign of Lenz’s law gives the direction)</span>
        <span class="formel">Φ(t) = Φ̂ · cos(ω t) &nbsp; ⇒ &nbsp; u(t) = N · Φ̂ · ω · sin(ω t) &nbsp;&nbsp; û = N · Φ̂ · ω</span>
        <span class="formel">f = p · n / 60 &nbsp;&nbsp; (p number of pole pairs, n in rpm; two-pole at 3000 rpm → 50 Hz)</span>
        <span class="formel">U<sub>rms</sub> = û / √2 &nbsp;&nbsp; i = u / (R<sub>i</sub> + R<sub>L</sub>) &nbsp;&nbsp; P = u · i</span>
        <span class="formel">M<sub>drive</sub> = P<sub>el</sub> / ω + M<sub>friction</sub> &nbsp;&nbsp; (more current → more braking torque)</span>
        <table>
          <tr><th>Parameter</th><th>Bottle dynamo</th><th>Hub dynamo</th><th>Crank torch</th><th>Car alternator</th></tr>
          <tr><td>Output</td><td>6 V~, 3 W (or 2.4 W + 0.6 W)</td><td>6 V~, 3 W</td><td>≈ 3 … 5 V (via rectifier, battery)</td><td>14 V DC</td></tr>
          <tr><td>Design</td><td>permanent magnet, ≈ 8 poles</td><td>permanent magnet, 26 … 28 poles</td><td>permanent magnet + gearbox</td><td>claw pole, field winding, three-phase</td></tr>
          <tr><td>Speed</td><td>≈ 1000 … 3000 rpm (friction wheel)</td><td>≈ 100 … 300 rpm (wheel)</td><td>crank ≈ 120 rpm, gearbox ≈ 1 : 20</td><td>≈ 1500 … 18 000 rpm</td></tr>
          <tr><td>Efficiency</td><td>≈ 20 … 40 %</td><td>≈ 50 … 70 %</td><td>≈ 30 … 50 %</td><td>≈ 60 … 75 %</td></tr>
          <tr><td>Power</td><td>3 W</td><td>3 W</td><td>≈ 0.5 … 2 W</td><td>≈ 1 … 3 kW</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: two-pole magnet, N · Φ̂ = 0.076 V·s (peak 12 V at 1500 rpm), internal resistance of the coil 8 Ω, lamp 6 V / 3 W (12 Ω), silicon diodes with 0.7 V each. The rotor turns 20 times slower; voltage and current are shown in the same slow motion.</p>`,
      anwendungen: `
        <ul>
          <li><b>Bicycle lights</b>: bottle and hub dynamos, today mostly with an LED headlight and built-in rectifier</li>
          <li><b>Power stations</b>: almost all electricity in the grid comes from synchronous generators in hydro, wind, gas and coal power stations</li>
          <li><b>Car</b>: the alternator charges the battery and supplies the on-board electrical system</li>
          <li><b>Emergency devices</b>: crank radios and crank torches, shake torches with a linear magnet</li>
          <li><b>Wind turbines</b>: from the small hobby wind turbine (often a converted <a href="#bldc">BLDC motor</a>) to the large installation</li>
          <li><b>Energy recovery (regenerative braking)</b>: electric cars, e-bikes and trams brake by letting their motor feed current back as a generator</li>
          <li><b>Measurement</b>: tachogenerators deliver a voltage proportional to speed</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#brueckengleichrichter">bridge rectifier</a>:</b> turns the alternating voltage into a pulsating DC voltage; about 0.7 V is lost at each of two <a href="#diode">diodes</a> – a large share at low voltages. <a href="#schottky">Schottky diodes</a> lose less.</li>
          <li><b>With an <a href="#elko">electrolytic capacitor</a> or <a href="#superkondensator">supercapacitor</a>:</b> smooths the rectified voltage or stores energy so that the light keeps shining when standing still.</li>
          <li><b>With a <a href="#zdiode">Zener diode</a> or <a href="#tvsdiode">TVS diode</a>:</b> limits the voltage, because without a load it keeps rising with speed – easily to 20 … 50 V on a fast descent.</li>
          <li><b>With an <a href="#led">LED</a>:</b> needs far less power than a bulb; a dynamo with an LED can therefore shine brightly even at walking pace.</li>
          <li><b>With a <a href="#spannungsregler">voltage regulator</a>:</b> keeps the charging voltage for batteries or USB devices constant, however fast you ride or crank.</li>
          <li><b>With a <a href="#transformator">transformer</a>:</b> based on the same law of induction – only there the flux changes because of alternating current in the primary coil instead of motion.</li>
          <li><b>With a <a href="#gleichstrommotor">motor</a>:</b> the same machine, operated the other way round. Every rotating motor also generates a back-EMF.</li>
        </ul>`,
    },
  },

taster: {
    name: 'Switches and push buttons',
    kurz: 'Mechanical contacts that close or open a circuit by hand – latching as a switch, springing back as a push button.',
    sims: [
      { titel: 'Make, break and changeover contacts – as push button and as switch', beschreibung: 'Choose the contact type and the design and actuate the contact with the button. A push button springs back by itself when released, a switch stays in its position. The symbols always show the rest position – in the animation the contact blade moves along.' },
      { titel: 'Contact bounce in slow motion – and how to debounce it', beschreibung: 'A finger presses the push button again and again. When closing and opening, the contact bounces: it switches back and forth several times. Without debouncing, the microcontroller counts every bounce as a separate key press. Add an RC network with Schmitt trigger or the software debouncing. <i>Slow motion 25×, one cycle lasts 120 ms.</i>' },
    ],
    abschnitte: {
      aufbau: `
        <p>Every switch and every push button contains the same basic parts:</p>
        <ul>
          <li><b>Contacts</b> made of a highly conductive, arc-resistant metal – usually silver or silver alloys (AgNi, AgSnO₂), gold-plated for small signal currents. One contact is fixed, the other sits on a movable <b>contact spring</b> (the contact blade).</li>
          <li>An <b>actuator</b>: push button, rocker, toggle lever, slider or rotary knob.</li>
          <li>A <b>spring</b> that presses the contacts together or pulls them back, and in latching switches a <b>detent</b> that holds the position.</li>
          <li>An insulating <b>housing</b> with terminals (solder pins, screw or plug-in terminals).</li>
        </ul>
        <p><b>Push buttons</b> and <b>switches</b> differ only in their mechanics: a <b>push button</b> returns to its rest position by itself when released (doorbell button, keyboard key). A <b>switch</b> latches and stays in its position until it is operated again (light switch, toggle switch).</p>
        <p>By the action of the contacts there are three basic forms:</p>
        <table>
          <tr><th>Contact type</th><th>At rest</th><th>Actuated</th><th>Abbreviation</th></tr>
          <tr><td><b>Make contact</b></td><td>open</td><td>closed</td><td>NO (<i>normally open</i>)</td></tr>
          <tr><td><b>Break contact</b></td><td>closed</td><td>open</td><td>NC (<i>normally closed</i>)</td></tr>
          <tr><td><b>Changeover contact</b></td><td>common terminal connected to NC</td><td>common terminal connected to NO</td><td>CO (<i>changeover</i>), COM/NO/NC</td></tr>
        </table>
        <p>One switch can operate several contacts at the same time. The usual abbreviations are <b>SPST</b> (single pole, single throw – a simple on/off), <b>SPDT</b> (single pole, changeover) and <b>DPDT</b> (two changeover contacts, e.g. for reversing a motor).</p>
        <p><b>Circuit symbols to IEC 60617-7 (DIN EN 60617-7):</b> a contact is always drawn in its <b>rest position</b>, i.e. not actuated. The slanted line is the contact blade. In a make contact it stands open, in a break contact it rests against a small hook, in a changeover contact it rests on the break contact and moves to the make contact when actuated. A dashed line connects the blade with the symbol for the actuation: the <b>square bracket</b> stands for operation by pushing with automatic return (push button), a simple <b>bar</b> for manual operation in general.</p>`,
      funktion: `
        <p>When the push button is pressed, the contact surfaces touch and current can flow. The resistance at the point of contact is called the <b>contact resistance</b>; with good contacts it is 10 … 100 mΩ. It depends on the contact force and on the surface: oxide and contamination layers increase it. Silver contacts therefore need a certain minimum load that “breaks through” the layer – for very small signal currents gold-plated contacts are used.</p>
        <p><b>Bouncing:</b> metal contacts are springy. When they hit each other, they bounce back briefly several times before they rest firmly – like a ball hitting the floor. During this <b>bounce time</b> (typically 0.5 … 10 ms) the contact switches on and off many times. A lamp does not notice, but a <a href="#mikrocontroller">microcontroller</a> or a <a href="#zaehler">counter</a> does: it is fast enough to count every single bounce as a separate key press.</p>
        <p><b>Debouncing</b> means turning the jittery signal into one single clean transition:</p>
        <ul>
          <li><b>RC network with Schmitt trigger:</b> a <a href="#widerstand">resistor</a> and a <a href="#kondensator">capacitor</a> smooth the signal; the capacitor voltage changes so slowly that the short bounce pulses hardly move it. A Schmitt trigger with two switching thresholds (hysteresis) turns it back into a clean edge.</li>
          <li><b>Software:</b> the microcontroller only accepts a new state once the input has stayed the same without interruption for a waiting time (e.g. 10 … 20 ms).</li>
          <li><b>Changeover contact with flip-flop:</b> a changeover contact sets or resets an <a href="#flipflop">SR flip-flop</a>. Bouncing at one contact changes nothing, because the blade no longer reaches the other contact.</li>
        </ul>
        <p><b>Pull-up and pull-down:</b> an open push button supplies no voltage, so a logic input would “float” and read 0 or 1 at random. A resistor therefore fixes it: with a <b>pull-up</b> it pulls the input to the supply voltage and the button switches to ground (pressed = 0, “active low”). With a <b>pull-down</b> it pulls the input to ground and the button switches to the supply voltage (pressed = 1).</p>
        <p class="merke">Switches latch, push buttons spring back. Every mechanical contact bounces – on a fast digital input it must therefore be debounced, and an open input always needs a pull-up or pull-down resistor.</p>`,
      formeln: `
        <span class="formel">τ = R · C &nbsp;&nbsp; (time constant of the debounce network)</span>
        <span class="formel">u<sub>C</sub>(t) = U · e<sup>−t/τ</sup> &nbsp;&nbsp; (discharging when pressed, pull-up circuit)</span>
        <span class="formel">t<sub>threshold</sub> = τ · ln(U / U<sub>T−</sub>) &nbsp;&nbsp; (delay until the Schmitt trigger switches)</span>
        <span class="formel">I = U / R<sub>P</sub> &nbsp;&nbsp; (current through the pressed button)</span>
        <p>Rule of thumb: τ should be clearly larger than the bounce time but small enough for the delay not to matter – usually 5 … 20 ms. In the animation: U = 5 V, R<sub>P</sub> = 10 kΩ, R = 10 kΩ, Schmitt trigger with U<sub>T+</sub> = 3.0 V and U<sub>T−</sub> = 1.8 V. When pressed, C discharges through R only; when released it charges through R<sub>P</sub> + R – i.e. twice as slowly.</p>
        <table>
          <tr><th>Rating</th><th>PCB tactile switch (6 × 6 mm)</th><th>Toggle switch</th><th>Microswitch</th></tr>
          <tr><td>Switching current / voltage</td><td>50 mA / 12 V DC</td><td>3 … 10 A / 250 V AC</td><td>5 … 16 A / 250 V AC</td></tr>
          <tr><td>Contact resistance</td><td>≤ 100 mΩ</td><td>≤ 10 … 20 mΩ</td><td>≤ 15 … 30 mΩ</td></tr>
          <tr><td>Insulation resistance</td><td>≥ 100 MΩ</td><td>≥ 1 GΩ</td><td>≥ 100 MΩ</td></tr>
          <tr><td>Bounce time</td><td>≤ 5 ms</td><td>≤ 10 ms</td><td>≤ 2 … 5 ms</td></tr>
          <tr><td>Mechanical life</td><td>100,000 … 1 million operations</td><td>30,000 … 100,000</td><td>1 … 50 million</td></tr>
          <tr><td>Operating force</td><td>1.6 … 2.5 N</td><td>–</td><td>0.5 … 3 N</td></tr>
        </table>
        <p class="klein">Typical values of common types. The electrical life at rated load is shorter than the mechanical life, because every switching spark removes a little contact material.</p>`,
      anwendungen: `
        <ul>
          <li><b>Operating devices:</b> keyboards, remote controls, control panels, light switches, mains switches</li>
          <li><b>Inputs to microcontrollers:</b> push buttons with internal pull-up resistor, debouncing in software</li>
          <li><b>Limit switches and microswitches:</b> report that a door is shut or a carriage has reached its end stop (printers, 3D printers, lifts)</li>
          <li><b>Emergency stop:</b> break contacts with positive opening – switching off safely even if a wire breaks or a contact welds</li>
          <li><b>Two-way switching</b> in a staircase: two changeover switches control one lamp from two places</li>
          <li><b>DIP switches and coding switches</b> for setting addresses and options on circuit boards</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#widerstand">resistor</a>:</b> indispensable as pull-up or pull-down, otherwise the input is undefined while the button is open.</li>
          <li><b>With a <a href="#kondensator">capacitor</a>:</b> forms the RC network for debouncing together with a resistor.</li>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> internal pull-ups can be enabled in software; debouncing is usually done by a timer in the program.</li>
          <li><b>With a <a href="#flipflop">flip-flop</a> and <a href="#zaehler">counter</a>:</b> they react to every edge – an unfiltered push button then counts several times.</li>
          <li><b>With a <a href="#relais">relay</a>:</b> a small push button switches the relay coil, the relay switches the large load current.</li>
          <li><b>With an <a href="#spule">inductor</a> or motor:</b> opening inductive loads produces a switch-off spark that erodes the contacts – a flyback diode or an RC snubber helps.</li>
          <li><b>With an <a href="#led">LED</a>:</b> illuminated push buttons have an LED in the button with its own terminals; it needs its series resistor.</li>
        </ul>`,
    },
  },

reedkontakt: {
    name: 'Reed switch',
    kurz: 'Two iron reeds in a glass tube that touch in a magnetic field – a switch operated by a magnet.',
    sims: [
      { titel: 'A magnet approaches: pull-in, release and hysteresis', beschreibung: 'Use the slider to move the magnet closer until the reeds snap together and the LED lights up. Then move it away again: the contact only opens at a clearly larger distance. The diagram shows how the field decreases with distance, and the two switching thresholds. <i>Reeds and gap not to scale.</i>' },
      { titel: 'Application: cycle computer', beschreibung: 'A magnet on a spoke passes the reed switch on the fork once per wheel turn and closes it briefly. The cycle computer measures the time between two pulses and uses the wheel circumference to calculate the speed: v = U / T. <i>Slow motion 4×.</i>' },
    ],
    abschnitte: {
      aufbau: `
        <p>A reed switch (<i>reed</i> = a thin, springy tongue) consists of only three parts:</p>
        <ul>
          <li><b>Two contact reeds</b> made of a soft magnetic iron-nickel alloy (about 52 % nickel). They are contact spring, conductor and part of the magnetic circuit at the same time.</li>
          <li>The ends of the reeds overlap with a tiny <b>gap</b> of a few hundredths to tenths of a millimetre. The contact surfaces are plated with rhodium, ruthenium or gold.</li>
          <li>A hermetically sealed <b>glass tube</b>, filled with an inert gas (nitrogen) or evacuated. The contacts are thus protected from dust, moisture and oxidation.</li>
        </ul>
        <p>Typical glass lengths are between 5 and 50 mm. Reed switches exist as <b>make contacts</b> (the most common form), as <b>changeover contacts</b> (with an additional non-magnetic counter reed) and as bistable versions with a small holding magnet.</p>
        <p>Wind a coil around a reed switch and you get a <b>reed relay</b>: very fast, with tiny control power and galvanically isolated – popular in measuring equipment and automatic test systems.</p>
        <p>In circuit diagrams it is usually drawn as a make contact with a circle or oval around it that indicates the glass envelope.</p>`,
      funktion: `
        <p>An external magnetic field, whether from a permanent magnet or a coil, passes through the reeds. Because they are made of soft magnetic material, they become magnets themselves: <b>opposite poles</b> (N facing S) form at the overlapping ends. These attract each other. As soon as the attraction is larger than the spring force of the reeds, they <b>snap</b> together and the contact closes.</p>
        <p>Closing is a fast, clean jump: the smaller the gap becomes, the stronger the attraction – the movement reinforces itself. When the magnet is removed, the reeds spring back and the contact opens.</p>
        <p><b>Hysteresis:</b> when the reeds are closed, the magnetic circuit has almost no air gap and the field in the reeds is much stronger. A weaker external field is therefore enough to hold them than to pull them in. The contact <b>only opens at a larger distance</b> of the magnet than the one at which it closed. This difference prevents chattering when the magnet sits right at the switching threshold.</p>
        <p><b>Orientation of the magnet:</b> a magnet whose axis lies parallel to the reed switch has the strongest effect. If the magnet stands across it, or exactly in the middle with one pole, the reeds may be magnetised with like poles – then the contact does not close, or only at certain positions. A magnet moved along a reed switch can therefore close it two or three times.</p>
        <p class="merke">A reed switch is a switch without any mechanical connection to the outside: a magnet nearby closes it, and because it only opens again at a larger distance, it switches cleanly and without chattering.</p>`,
      formeln: `
        <span class="formel">B(d) ≈ B<sub>0</sub> · (r<sub>0</sub> / (d + r<sub>0</sub>))³ &nbsp;&nbsp; (the field of a small magnet falls with the third power of the distance)</span>
        <span class="formel">Pull-in: B ≥ B<sub>in</sub> &nbsp;&nbsp;&nbsp; Release: B &lt; B<sub>out</sub> &nbsp;&nbsp;&nbsp; B<sub>out</sub> &lt; B<sub>in</sub></span>
        <span class="formel">Θ = N · I &nbsp;&nbsp; (excitation by a coil, unit ampere-turns AT)</span>
        <p>The sensitivity of a reed switch is given in <b>ampere-turns</b>: the magnetomotive force Θ of a standardised test coil at which it pulls in. A sensitive contact pulls in at 10 AT already, an insensitive one only at 50 AT. In the animation: pull-in at 3.8 mT, release at 2.0 mT at the location of the contact.</p>
        <table>
          <tr><th>Rating</th><th>Small reed switch (14 mm glass)</th><th>Power reed switch (50 mm glass)</th></tr>
          <tr><td>Switching voltage</td><td>max. 100 … 200 V DC</td><td>max. 400 V DC</td></tr>
          <tr><td>Switching current</td><td>0.5 A</td><td>up to 3 A</td></tr>
          <tr><td>Switching power</td><td>10 W</td><td>50 … 100 W</td></tr>
          <tr><td>Contact resistance</td><td>≤ 100 mΩ</td><td>≤ 100 mΩ</td></tr>
          <tr><td>Insulation resistance</td><td>≥ 10<sup>12</sup> Ω</td><td>≥ 10<sup>10</sup> Ω</td></tr>
          <tr><td>Pull-in excitation</td><td>10 … 30 AT</td><td>40 … 100 AT</td></tr>
          <tr><td>Release / pull-in</td><td>about 40 … 80 %</td><td>about 40 … 80 %</td></tr>
          <tr><td>Operate time (incl. bounce)</td><td>≈ 0.5 ms</td><td>≈ 2 ms</td></tr>
          <tr><td>Life</td><td>10<sup>8</sup> … 10<sup>9</sup> operations (small load)</td><td>10<sup>6</sup> … 10<sup>7</sup></td></tr>
        </table>
        <p class="klein">Typical values of common reed switches. With loads that draw inrush currents (lamps, capacitors) the life drops sharply.</p>`,
      anwendungen: `
        <ul>
          <li><b>Door and window contacts</b> in alarm systems: the magnet sits in the sash, the reed switch in the frame. Window closed = contact closed; if it is opened, the contact opens and the system raises the alarm.</li>
          <li><b>Cycle computer:</b> a magnet on a spoke briefly closes the reed switch on the fork once per turn. The computer measures the time between two pulses and calculates the speed from the wheel circumference.</li>
          <li><b>Level sensors:</b> a float with a ring magnet slides along a tube containing reed switches.</li>
          <li><b>Counters</b> for water and gas meters (pulse output), anemometers, rain gauges with tipping bucket</li>
          <li><b>Reed relays</b> in measuring instruments and automatic test equipment: fast, low control power, very high insulation resistance</li>
          <li><b>End-position sensors</b> on pneumatic cylinders (magnet ring on the piston) and lid switches in laptops and flip phones</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a permanent magnet:</b> strength, distance and orientation decide when it switches – see the animation.</li>
          <li><b>With an <a href="#spule">inductor</a> (coil):</b> gives a reed relay. When the coil is switched off, the driver needs a flyback diode.</li>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> like a push button on an input with pull-up resistor; a reed switch also bounces briefly and is therefore debounced (see <a href="#taster">switches and push buttons</a>).</li>
          <li><b>With an <a href="#led">LED</a> or <a href="#widerstand">resistor</a>:</b> a series resistor limits the current – the delicate contacts only tolerate a few hundred milliamperes.</li>
          <li><b>With a <a href="#kondensator">capacitor</a> and filament lamps:</b> inrush currents can weld the contacts. A resistor in series protects them.</li>
          <li><b>With a <a href="#relais">relay</a>:</b> if a reed switch is to switch large loads, it drives a relay or a transistor.</li>
          <li><b>Compared with a Hall sensor:</b> a Hall sensor measures magnetic fields electronically and without wear, but needs a supply voltage. The reed switch needs no power and is a genuine, potential-free switch.</li>
        </ul>`,
    },
  },

elektromagnet: {
    name: 'Electromagnet',
    kurz: 'A coil with an iron core carrying a current: a magnet that can be switched on and off and controlled in strength.',
    sims: [
      { titel: 'Field, poles and pulling force of a coil', beschreibung: 'Set the current and the number of turns and insert the iron core. The field lines get denser, and above a certain force the magnet pulls the iron piece in against the spring. If you reverse the polarity, north and south pole swap – check it with your right hand: fingers in the direction of the current, the thumb points to the north pole.' },
      { titel: 'Switching off: spark or flyback diode', beschreibung: 'A holding magnet holds an iron plate. Switch it off: without a flyback diode the current stops abruptly – the coil produces a voltage spike of about −1000 V, and a spark jumps across the switch. With a flyback diode the current decays slowly, but the magnet releases the plate a little later. <i>Slow motion 50×.</i>' },
    ],
    abschnitte: {
      aufbau: `
        <p>An electromagnet consists of two parts:</p>
        <ul>
          <li>a <b>coil</b> of insulated copper wire (enamelled copper wire) with many <b>turns</b>, often on a plastic bobbin,</li>
          <li>a <b>core of soft magnetic iron</b> inside the coil. It concentrates the magnetic field and makes it many times stronger.</li>
        </ul>
        <p>“Soft magnetic” means: the iron is easily magnetised and loses its magnetisation almost completely as soon as the current is switched off. A permanent magnet made of hard magnetic steel would stay magnetic.</p>
        <p>Depending on the task, the iron circuit has a different shape:</p>
        <ul>
          <li><b>Rod core:</b> the simplest form, as in the animation – the field emerges at both ends.</li>
          <li><b>Pot or holding magnet:</b> an iron pot surrounds the coil, both poles lie on one face. An iron piece placed on it closes the circuit with almost no air gap – huge holding forces.</li>
          <li><b>Solenoid (lifting magnet):</b> a movable iron plunger is drawn into the coil – for door openers, valves and locks.</li>
          <li><b>Hinged armature:</b> an iron lever is attracted – this is how the <a href="#relais">relay</a> works.</li>
        </ul>
        <p>In circuit diagrams an electromagnet is drawn as an inductor with iron core (rectangle with a line) or as an operating coil (rectangle with a diagonal line) as in the relay.</p>`,
      funktion: `
        <p>Every current creates a magnetic field around itself. In a coil the fields of all turns add up: inside, the field lines run straight and close together; outside, they close in wide arcs. The field then looks like that of a bar magnet – with a <b>north pole</b> where the field lines emerge and a <b>south pole</b> where they enter.</p>
        <p><b>Right-hand rule (coil rule):</b> if you grip the coil with your right hand so that the fingers point around the turns in the <i>conventional</i> current direction (from plus to minus), the outstretched thumb points to the north pole. Reverse the current, and north and south pole swap places.</p>
        <p>The strength of the field depends on the <b>magnetomotive force</b> Θ = N · I: twice as many turns act like twice the current. An iron core increases the field by its permeability µ<sub>r</sub>, because the tiny magnetic regions in the iron (Weiss domains) align with the field. Once all are aligned, the iron is <b>saturated</b> (about 1.5 … 2 T) – more current then hardly brings more field.</p>
        <p>An electromagnet attracts iron, nickel and cobalt, whichever pole faces them, because it magnetises the iron piece so that unlike poles face each other. The force grows with the square of the flux density and decreases very strongly with the air gap: a magnet that holds an iron piece in contact with many newtons often cannot pull it in at all from two centimetres away.</p>
        <p><b>Switching off:</b> a coil stores energy in its magnetic field (W = ½ · L · I²). If the current is interrupted suddenly, it produces a high counter-voltage that draws a spark at the switch. A <a href="#diode">flyback diode</a> in parallel with the coil takes over the current and lets it decay slowly.</p>
        <p class="merke">Current through a coil with an iron core gives a switchable magnet: Θ = N · I sets the strength, the current direction sets the poles (right hand: fingers in the direction of the current, thumb points to the north pole).</p>`,
      formeln: `
        <span class="formel">Θ = N · I &nbsp;&nbsp; (magnetomotive force, unit A or “ampere-turns”)</span>
        <span class="formel">H = N · I / l &nbsp;&nbsp; (magnetic field strength in a long coil, unit A/m)</span>
        <span class="formel">B = µ<sub>0</sub> · µ<sub>r</sub> · H ≈ µ · N · I / l &nbsp;&nbsp; (flux density, unit tesla T)</span>
        <span class="formel">µ<sub>0</sub> = 4π · 10<sup>−7</sup> V·s/(A·m) ≈ 1.257 µH/m</span>
        <span class="formel">F ≈ B² · A / (2 · µ<sub>0</sub>) &nbsp;&nbsp; (holding force on a pole face A)</span>
        <span class="formel">τ = L / R &nbsp;&nbsp;&nbsp; W = ½ · L · I²</span>
        <p>In the animation: coil length l = 10 cm, core Ø 2 cm (A = 3.14 cm²), effective µ<sub>r</sub> = 200 for the open rod core, saturation at 1.6 T. Example: 500 turns, 1 A → H = 5000 A/m, without core B = 6.3 mT, with core about 1 T.</p>
        <table>
          <tr><th>Material</th><th>µ<sub>r</sub> (order of magnitude)</th><th>Saturation</th></tr>
          <tr><td>Air, copper, plastic</td><td>1</td><td>–</td></tr>
          <tr><td>Soft iron, structural steel</td><td>2,000 … 6,000</td><td>≈ 1.6 … 2.1 T</td></tr>
          <tr><td>Electrical steel (Fe-Si)</td><td>4,000 … 8,000</td><td>≈ 1.5 … 2 T</td></tr>
          <tr><td>Ferrite (Mn-Zn)</td><td>1,000 … 15,000</td><td>≈ 0.3 … 0.5 T</td></tr>
          <tr><td>Nickel-iron (mu-metal)</td><td>up to 500,000</td><td>≈ 0.8 T</td></tr>
        </table>
        <p class="klein">Because of the air path outside, an open rod core reaches only a fraction of this. Typical solenoids: 12 or 24 V, 5 … 50 W, stroke 5 … 20 mm, forces of a few newtons; holding magnets of Ø 40 mm hold several hundred newtons.</p>`,
      anwendungen: `
        <ul>
          <li><b>Relays and contactors:</b> the electromagnet moves contacts (see <a href="#relais">relay</a>).</li>
          <li><b>Solenoids:</b> door openers, solenoid valves in washing machines and heating systems, locks, points on model railways</li>
          <li><b>Lifting magnets</b> in scrapyards and steelworks, <b>holding magnets</b> on fire doors (de-energised on alarm → the door closes)</li>
          <li><b>Loudspeakers, bells, buzzers:</b> alternating current makes an armature or a cone vibrate (see <a href="#lautsprecher">loudspeaker</a>)</li>
          <li><b>Motors and generators:</b> field windings create the magnetic field in which the rotor turns</li>
          <li><b>Maglev trains, particle accelerators, MRI scanners</b> (there with superconducting coils and several tesla)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an <a href="#spule">inductor</a>:</b> the electromagnet is a coil – inductance L, self-induction and τ = L/R apply just the same.</li>
          <li><b>With a <a href="#diode">diode</a> (flyback diode):</b> connected antiparallel to the winding it protects the switch from the switch-off voltage. Drawback: the magnet releases more slowly. A <a href="#zdiode">Zener diode</a> or a <a href="#tvsdiode">TVS diode</a> in series with the flyback diode makes it faster.</li>
          <li><b>With a <a href="#transistor">transistor</a> or <a href="#mosfet">MOSFET</a>:</b> switches the coil current from a microcontroller; without a flyback diode the switch-off spike would destroy it.</li>
          <li><b>With a <a href="#widerstand">resistor</a>:</b> the wire resistance of the winding sets the current I = U/R and the heating P = I² · R. Some solenoids are held with less current after pulling in, via a series resistor or by <a href="#hbruecke">PWM</a>.</li>
          <li><b>With a <a href="#reedkontakt">reed switch</a>:</b> a coil around a reed switch gives a reed relay.</li>
          <li><b>With a permanent magnet:</b> depending on the current direction, electromagnet and permanent magnet attract or repel each other – the principle of the <a href="#lautsprecher">loudspeaker</a> and of DC motors.</li>
        </ul>`,
    },
  },

lautsprecher: {
    name: 'Loudspeaker',
    kurz: 'Turns electrical oscillations into sound: a voice coil in the field of a permanent magnet moves a cone.',
    sims: [
      { titel: 'Voice coil, cone and sound waves', beschreibung: 'An audio signal drives current through the voice coil. In the ring gap of the permanent magnet a force acts on it, and the cone pushes the air in front of it. The dots on the right are air particles: compressions and rarefactions travel to the right. At low tones the excursion is large, at high tones tiny – yet the sound is still loud. <i>Slow motion, wavelength not to scale; the excursion is magnified 4×.</i>' },
      { titel: 'Impedance and frequency response', beschreibung: 'At the top the impedance versus frequency: at the resonant frequency f_s there is a steep peak, towards high frequencies it rises because of the voice-coil inductance. At the bottom the sound pressure level at 1 m: below f_s it falls steeply, above it it is almost flat. Change f_s, the nominal impedance and the voltage of the amplifier.' },
    ],
    abschnitte: {
      aufbau: `
        <p>By far the most common loudspeaker is the <b>electrodynamic loudspeaker</b> (moving-coil loudspeaker). Its parts:</p>
        <ul>
          <li><b>Magnet system:</b> a ring-shaped <b>permanent magnet</b> (ferrite or neodymium) between two iron parts – the back plate with the <b>pole piece</b> in the middle and the <b>front plate</b>. Between pole piece and front plate there remains a narrow <b>ring gap</b> (about 1 mm) with a strong, radially directed magnetic field (0.5 … 1.5 T).</li>
          <li><b>Voice coil:</b> a few metres of thin copper or aluminium wire on a light former (paper, Kapton, aluminium). It dips into the ring gap without touching it.</li>
          <li><b>Cone</b> (diaphragm) made of paper, plastic or metal, firmly attached to the coil former, with a <b>dust cap</b> in the middle.</li>
          <li><b>Surround</b> (outside) and <b>spider</b> (inside): two soft suspensions that guide cone and coil and pull them back to the rest position.</li>
          <li><b>Basket</b> (chassis): the frame that carries everything, with the terminals (plus usually marked red).</li>
        </ul>
        <p>Depending on the frequency range there are <b>woofers</b> (large, heavy cone, Ø 16 … 38 cm), <b>midrange drivers</b>, <b>tweeters</b> (small dome, Ø 2 … 3 cm) and <b>full-range drivers</b>. Other types are piezo tweeters, ribbon and electrostatic loudspeakers.</p>
        <p>The circuit symbol to IEC 60617 is a small rectangle (the drive) with a horn (the cone).</p>`,
      funktion: `
        <p>When current flows through the voice coil, the <b>Lorentz force</b> F = B · l · I acts on the wire in the magnetic field of the ring gap. Because the field is radial everywhere and the current runs all the way round, the force points along the axis – forwards or backwards depending on the current direction. An alternating current therefore pushes the coil and with it the cone back and forth in step with the signal.</p>
        <p>The cone pushes the air in front of it: <b>compressions</b> and <b>rarefactions</b> form alternately in front of it and spread out at the speed of sound (343 m/s). This is a <b>longitudinal wave</b>: the air particles only move back and forth, only the pressure travels on. The wavelength is λ = c / f – 3.4 m at 100 Hz, 3.4 cm at 10 kHz.</p>
        <p><b>Resonant frequency f<sub>s</sub>:</b> the mass of the cone and the stiffness of the suspension form an oscillating system. At f<sub>s</sub> the cone moves most easily. Below f<sub>s</sub> the spring governs the movement: the excursion is large but the sound is quiet. Above f<sub>s</sub> the mass governs: the excursion falls with 1/f², but the sound pressure stays the same, because it depends on the acceleration of the cone. That is why the frequency response above f<sub>s</sub> is flat. At high frequencies it falls again because of the voice-coil inductance and cone break-up (in the simple model of the animation only because of the inductance).</p>
        <p><b>Impedance:</b> a loudspeaker is not a fixed resistor. Its nominal impedance (4 Ω or 8 Ω) only applies on average. At f<sub>s</sub> the impedance rises steeply, because the moving coil induces a back voltage. Towards high frequencies it rises slowly because of the coil inductance.</p>
        <p><b>Efficiency:</b> only about 0.5 … 2 % of the electrical power becomes sound; the rest turns into heat in the voice coil. A measure of this is the <b>sensitivity</b> in dB at 1 W and 1 m distance (typically 85 … 95 dB).</p>
        <p class="merke">Current through the voice coil in the magnetic field produces a force, the cone moves the air, and sound is created. Above the resonant frequency the sound pressure is almost independent of frequency, although the excursion becomes tiny as the frequency rises.</p>`,
      formeln: `
        <span class="formel">F = B · l · I &nbsp;&nbsp; (force on the voice coil, B·l = force factor in T·m)</span>
        <span class="formel">f<sub>s</sub> = 1 / (2π · √(m · n)) &nbsp;&nbsp; (resonance from moving mass m and compliance n of the suspension)</span>
        <span class="formel">λ = c / f &nbsp;&nbsp; (c ≈ 343 m/s at 20 °C)</span>
        <span class="formel">Z(f) = R<sub>e</sub> + jωL<sub>e</sub> + (B·l)² / Z<sub>mech</sub> &nbsp;&nbsp; (electrical impedance)</span>
        <span class="formel">L<sub>p</sub> = 20 · lg(p / 20 µPa) dB &nbsp;&nbsp; (sound pressure level)</span>
        <span class="formel">η = P<sub>acoustic</sub> / P<sub>electrical</sub></span>
        <p>Model in the animation: cone Ø 16 cm, moving mass 10 g, DC resistance R<sub>e</sub> = 0.8 · nominal impedance, force factor B·l = 6 T·m (8 Ω), voice-coil inductance 0.4 mH (8 Ω). Radiation into half space (infinite baffle).</p>
        <table>
          <tr><th>Rating</th><th>Full-range 10 cm</th><th>Woofer 20 cm</th><th>Dome tweeter 25 mm</th></tr>
          <tr><td>Nominal impedance</td><td>4 or 8 Ω</td><td>4 or 8 Ω</td><td>4 or 8 Ω</td></tr>
          <tr><td>DC resistance R<sub>e</sub></td><td>3.2 / 6.4 Ω</td><td>3.3 / 6.5 Ω</td><td>3.0 / 6.0 Ω</td></tr>
          <tr><td>Resonant frequency f<sub>s</sub></td><td>80 … 120 Hz</td><td>25 … 45 Hz</td><td>700 … 1500 Hz</td></tr>
          <tr><td>Frequency range</td><td>80 Hz … 20 kHz</td><td>30 Hz … 3 kHz</td><td>2 … 25 kHz</td></tr>
          <tr><td>Power handling (rated)</td><td>10 … 30 W</td><td>50 … 100 W</td><td>50 … 100 W (with crossover)</td></tr>
          <tr><td>Sensitivity (1 W / 1 m)</td><td>85 … 88 dB</td><td>87 … 91 dB</td><td>88 … 92 dB</td></tr>
          <tr><td>Efficiency</td><td>≈ 0.3 … 0.5 %</td><td>≈ 0.5 … 1 %</td><td>≈ 0.6 … 1 %</td></tr>
          <tr><td>Maximum excursion X<sub>max</sub></td><td>± 2 mm</td><td>± 5 … 8 mm</td><td>± 0.2 mm</td></tr>
        </table>
        <p class="klein">Typical values. Rule of thumb: +3 dB of sensitivity corresponds to twice the efficiency.</p>`,
      anwendungen: `
        <ul>
          <li><b>Hi-fi and studio loudspeakers:</b> woofer, midrange and tweeter with a crossover in one cabinet</li>
          <li><b>Headphones, phones, laptops:</b> miniature loudspeakers of a few millimetres</li>
          <li><b>Public address</b> in halls and at concerts, announcements via 100 V systems (with transformer)</li>
          <li><b>Signalling:</b> door chimes, warning tones in appliances and vehicles</li>
          <li><b>In reverse as a microphone:</b> a moving loudspeaker produces a voltage – this is how dynamic microphones and some intercoms work</li>
          <li><b>Tactile transducers</b> (“bass shakers”) and vibration exciters for bass you can feel</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an <a href="#audioverstaerker">audio amplifier</a>:</b> the amplifier must be able to drive the nominal impedance. Into 4 Ω it delivers twice the power of 8 Ω at the same voltage – and twice the current.</li>
          <li><b>With an <a href="#elko">electrolytic capacitor</a>:</b> amplifiers with a single supply voltage couple the loudspeaker through a large electrolytic capacitor (a few hundred µF) so that no DC pushes the voice coil off centre.</li>
          <li><b>With a <a href="#kondensator">capacitor</a> and an <a href="#spule">inductor</a>:</b> in a crossover a capacitor passes only the treble to the tweeter, an inductor only the bass to the woofer.</li>
          <li><b>With a <a href="#widerstand">resistor</a>:</b> a Zobel network (R and C in series, in parallel with the loudspeaker) compensates the impedance rise of the voice coil.</li>
          <li><b>With a <a href="#transformator">transformer</a>:</b> a matching transformer adapts loudspeakers to 100 V PA systems or old valve amplifiers.</li>
          <li><b>With an <a href="#elektromagnet">electromagnet</a>:</b> the principle is related – except that here a coil moves in the field of a permanent magnet instead of attracting iron.</li>
          <li><b>Enclosure:</b> without an enclosure, the front and rear waves cancel each other at low frequencies (“acoustic short circuit”). A baffle, a closed box or a bass-reflex enclosure prevents this.</li>
        </ul>`,
    },
  },

feuchte: {
    name: 'Humidity sensor',
    kurz: 'A capacitor whose dielectric absorbs water from the air – this is how it measures relative humidity.',
    sims: [
      { titel: 'Water in the dielectric: humidity, capacitance and dew point', beschreibung: 'Set relative humidity and temperature. Water molecules from the air pass through the porous top electrode into the polymer, the capacitance rises and the frequency of the oscillator falls. Bottom left you can see how much water the air holds and at what temperature it starts to condense.' },
    ],
    abschnitte: {
      aufbau: `
        <p>The most common humidity sensor is a small <b>capacitor</b> on a substrate of glass, ceramic or silicon. On the <b>bottom electrode</b> lies a layer of <b>polymer</b> (such as polyimide or cellulose acetate) only a few micrometres thick. It is the dielectric. On top sits a <b>top electrode</b> that is so thin or so finely structured that water vapour passes through it into the polymer.</p>
        <p>The sensor is available as a <b>discrete component</b> (such as the HS1101LF with 180 pF, successor of the HS1101), which you have to read out yourself, and – far more often today – as a <b>ready-made digital sensor</b>. In this, the humidity element, temperature sensor, measuring amplifier, A/D converter and a memory holding the calibration values sit together in a package just a few millimetres across:</p>
        <table>
          <tr><th>Type</th><th>Interface</th><th>Humidity accuracy</th><th>Special feature</th></tr>
          <tr><td>DHT11</td><td>own single-wire protocol</td><td>±5 % RH</td><td>cheap, only 20 … 80 % RH, whole per cent</td></tr>
          <tr><td>DHT22 (AM2302)</td><td>own single-wire protocol</td><td>±2 … 5 % RH</td><td>0 … 100 % RH, at most one reading every 2 s</td></tr>
          <tr><td>SHT31</td><td>I²C</td><td>±2 % RH</td><td>fast, with heater against condensation</td></tr>
          <tr><td>BME280</td><td>I²C or SPI</td><td>±3 % RH</td><td>also measures temperature and air pressure</td></tr>
          <tr><td>HS1101LF</td><td>analogue (capacitance)</td><td>±2 % RH deviation from the curve (10 … 90 % RH)</td><td>bare capacitor, build the readout yourself</td></tr>
        </table>
        <p>The package has an opening, often covered by a water-repellent membrane (PTFE): water vapour should get in, dust and splashes should not.</p>`,
      funktion: `
        <p>Water has a very high <b>permittivity</b> (ε<sub>r</sub> ≈ 80), the dry polymer only about 3 to 4. The polymer takes up water molecules from the air until it is in equilibrium with it. How much it absorbs depends on the <b>relative humidity</b>: the more humid the air, the more water there is in the dielectric, the larger ε<sub>r</sub> becomes and with it the capacitance – by 0.31 pF per per cent on average for the HS1101LF.</p>
        <p><b>Relative humidity</b> (in % RH) states how much water vapour the air contains compared with the maximum it can hold at that temperature. Warm air can carry far more water than cold air: at 30 °C it is about 30 g/m³, at 0 °C barely 5 g/m³. That is why relative humidity falls when air is warmed, even though no water disappears.</p>
        <p>If air is cooled, its relative humidity rises until it reaches 100 %. This temperature is called the <b>dew point</b>. If it gets colder still, water condenses as dew or mist – on a cold window pane, on a bottle from the fridge or in a badly insulated corner, where mould then grows. The dew point depends only on the actual amount of water and can be calculated from temperature and relative humidity.</p>
        <p><b>Readout:</b> a microcontroller cannot measure a capacitance of 160 to 195 pF directly. The classic solution is an <b>oscillator</b>: as the timing capacitor, the sensor sets the frequency of an <a href="#ne555">NE555</a>. If the humidity rises, C grows and the <b>frequency falls</b>; the <a href="#mikrocontroller">microcontroller</a> counts the pulses. Digital sensors do this internally and deliver the finished number straight away, together with the temperature.</p>
        <p class="merke">A capacitive humidity sensor measures <b>relative</b> humidity – and that depends strongly on temperature. The sensor must therefore be at the same temperature as the air it is meant to measure: a sensor right next to a warm voltage regulator reports air that is too dry.</p>
        <p>Other types: <b>resistive</b> sensors (the resistance of a salt or polymer layer falls with humidity; cheap but less accurate) and <b>chilled-mirror hygrometers</b>, which cool a mirror until it mists up – very accurate, but large and expensive.</p>`,
      formeln: `
        <span class="formel">C = ε₀ · ε<sub>r</sub>(φ) · A / d &nbsp;&nbsp; (parallel-plate capacitor; ε<sub>r</sub> grows with humidity φ)</span>
        <span class="formel">HS1101LF: C(φ) ≈ 180 pF · (3.903·10⁻⁸·φ³ − 8.294·10⁻⁶·φ² + 2.188·10⁻³·φ + 0.898) &nbsp;&nbsp; (φ in % RH, 25 °C)</span>
        <span class="formel">relative humidity: φ = e / e<sub>s</sub>(T) · 100 % &nbsp;&nbsp; (e: vapour pressure, e<sub>s</sub>: saturation vapour pressure)</span>
        <span class="formel">Magnus formula: e<sub>s</sub>(T) = 6.112 hPa · e<sup>17.62·T / (243.12 °C + T)</sup></span>
        <span class="formel">Dew point: γ = ln(φ/100 %) + 17.62·T / (243.12 °C + T) &nbsp;→&nbsp; T<sub>d</sub> = 243.12 °C · γ / (17.62 − γ)</span>
        <span class="formel">absolute humidity: ρ<sub>w</sub> = 216.7 g·K/(m³·hPa) · e / (273.15 °C + T)</span>
        <span class="formel">Oscillator (NE555, astable): f = 1 / (ln 2 · C · (R<sub>1</sub> + 2·R<sub>2</sub>))</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical</th></tr>
          <tr><td>Measuring range</td><td>relative humidity</td><td>0 … 100 % RH (non-condensing)</td></tr>
          <tr><td>Accuracy</td><td>deviation after calibration</td><td>±1.5 … 5 % RH</td></tr>
          <tr><td>Sensitivity</td><td>average change in capacitance, 33 … 75 % RH (HS1101LF)</td><td>0.31 pF per % RH (predecessor HS1101 ≈ 0.34)</td></tr>
          <tr><td>Temperature coefficient</td><td>change in capacitance per kelvin (HS1101LF)</td><td>−0.01 pF/K</td></tr>
          <tr><td>Nominal capacitance</td><td>at 55 % RH (HS1101LF)</td><td>180 pF (177 … 183 pF)</td></tr>
          <tr><td>Response time τ<sub>63</sub></td><td>until 63 % of a step is reached</td><td>5 … 10 s (moving air)</td></tr>
          <tr><td>Hysteresis</td><td>difference rising/falling</td><td>±1 % RH</td></tr>
          <tr><td>Long-term drift</td><td>ageing of the polymer</td><td>&lt; 0.5 % RH per year</td></tr>
        </table>
        <p class="klein">In the animation: characteristic of the HS1101LF, TLC555 oscillator after the datasheet circuit with R<sub>1</sub> = 49.9 kΩ and R<sub>2</sub> = 576 kΩ (499 kΩ plus trimming pot; ≈ 6.7 kHz at 55 % RH, the datasheet table gives 6.6 kHz). The response time is shown shortened.</p>`,
      anwendungen: `
        <ul>
          <li><b>Indoor climate and ventilation:</b> weather station, hygrometer, ventilation system and the bathroom fan that starts by itself when there is steam</li>
          <li><b>Mould protection:</b> warning when a wall temperature falls below the dew point</li>
          <li><b>Cars:</b> a sensor on the windscreen detects imminent misting and switches on the air conditioning in good time</li>
          <li><b>Household appliances:</b> tumble dryer (residual moisture), dehumidifier, oven with steam cooking</li>
          <li><b>Agriculture and storage:</b> greenhouse, grain store, museum and archive</li>
          <li><b>Electronics itself:</b> hobby projects with a DHT22 or BME280 on a microcontroller, monitoring of control cabinets</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With the <a href="#ne555">NE555</a>:</b> the sensor is the timing capacitor; more humidity → larger capacitance → lower frequency (see animation).</li>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> counts the oscillator pulses or reads a digital sensor via I²C or single-wire and calculates the dew point.</li>
          <li><b>With an <a href="#ntc">NTC</a> or temperature sensor:</b> without the temperature, relative humidity is only half the information – dew point and absolute humidity need both values. Digital sensors therefore have one built in.</li>
          <li><b>With a <a href="#kondensator">capacitor</a>:</b> physically, the sensor is exactly that – a parallel-plate capacitor whose dielectric changes. Wiring and stray capacitances of a few pF therefore falsify the measurement; the oscillator belongs right next to the sensor.</li>
          <li><b>With a <a href="#kapazitaetsdiode">varicap diode</a>:</b> also a variable capacitor, except that there the capacitance is adjusted electrically rather than by water.</li>
          <li><b>With a heating resistor:</b> some sensors (SHT31) briefly heat themselves to drive off condensed water – afterwards they measure at room temperature again.</li>
        </ul>`,
    },
  },

drehgeber: {
    name: 'Rotary encoder',
    kurz: 'Two square-wave signals offset by 90° reveal how far and in which direction a shaft turns.',
    sims: [
      { titel: 'Two tracks offset by 90°: detecting steps and direction', beschreibung: 'Turn the knob with the slider or step by step with the buttons (at speed 0). Pickups A and B scan the pitch; the time diagram shows the two offset square waves. Compare how the simple method and the state machine cope with the bouncing of the mechanical contacts.' },
    ],
    abschnitte: {
      aufbau: `
        <p>An <b>incremental rotary encoder</b> turns a rotary movement into pulses. On the shaft sits a disc with a regular <b>pitch</b>: alternating conducting and non-conducting areas, or alternating slots and bars. Two fixed <b>pickups A and B</b> scan this pitch. They are offset from each other by exactly a quarter of the pitch.</p>
        <ul>
          <li><b>Mechanical</b> (such as the EC11, on the <b>KY-040</b> module): two wipers slide over a copper track with segments; a third contact C connects the track to ground. There is also a <b>detent</b> – a spring with a ball or cam that you feel at every step. Many encoders also have a push button in the shaft (terminal SW).</li>
          <li><b>Optical</b>: a slotted disc made of metal or glass runs through two <b>slotted light barriers</b> (each an <a href="#led">LED</a> and a <a href="#fototransistor">phototransistor</a>). Wear-free, bounce-free and very fine, with up to several thousand lines per revolution.</li>
          <li><b>Magnetic</b>: a ring with many magnetic poles runs past <a href="#hall">Hall sensors</a> – robust against dirt and oil.</li>
        </ul>
        <p>The KY-040 has five terminals: <b>CLK</b> (= A), <b>DT</b> (= B), <b>SW</b> (push button), <b>+</b> and <b>GND</b>. The 10 kΩ pull-up resistors are already on the board.</p>`,
      funktion: `
        <p>Each pickup delivers a <b>square wave</b> as the shaft turns: in the mechanical encoder the contact closes to ground and pulls the line low; in the optical one the phototransistor switches when light falls through a slot. Because B is offset by a quarter of the pitch, the two signals are <b>90° out of phase</b> – they are called <b>quadrature signals</b>.</p>
        <p>From <i>one</i> signal you could only count; from both you can also tell the <b>direction</b>: clockwise, A changes first and B follows (A leads B); anticlockwise it is the other way round. The sequence of states of A and B clockwise is 11 → 01 → 00 → 10 → 11. Only one bit changes at each step – this is a <b>Gray code</b>.</p>
        <p>A <b>state machine</b> in the <a href="#mikrocontroller">microcontroller</a> compares the old state with the new one at every edge and counts +1 or −1. This gives four counts per signal period (<b>quadruple evaluation</b>). On the KY-040 one detent corresponds to exactly one period, i.e. four edges.</p>
        <p class="merke">Mechanical contacts <b>bounce</b>: when closing and opening they spring back and forth for a few milliseconds and produce a burst of short pulses. A simple method (“on a falling edge of A, look at what B is doing”) then miscounts. The remedy is an RC debounce network (e.g. 10 kΩ and 10 nF) or Gray-code evaluation: because only one signal ever jumps back and forth while bouncing, the extra +1 and −1 cancel each other out.</p>
        <p>An incremental encoder does not know where it is after switching on – it only counts changes. Many optical encoders therefore have a third track with one <b>index pulse</b> (Z or I) per revolution for homing. An <b>absolute encoder</b>, by contrast, has many tracks (often in Gray code) or a magnetic sensor and immediately delivers a unique angle for every position, even after a power failure – important for robots and machine tools.</p>`,
      formeln: `
        <span class="formel">Angle per detent: Δφ = 360° / number of detents &nbsp;&nbsp; (KY-040: 360° / 20 = 18°)</span>
        <span class="formel">Resolution with quadruple evaluation: 4 · lines per revolution</span>
        <span class="formel">Angle = count · 360° / (4 · lines)</span>
        <span class="formel">Signal frequency: f = n · lines / 60 &nbsp;&nbsp; (n in rpm) – the readout must catch every edge</span>
        <span class="formel">Direction: state old → new in the sequence 11 → 01 → 00 → 10 forwards = +1, backwards = −1</span>
        <table>
          <tr><th>Type</th><th>Principle</th><th>Resolution</th><th>Special feature</th></tr>
          <tr><td>KY-040 / EC11</td><td>mechanical, wipers</td><td>20 detents, 20 periods per rev</td><td>bounces, life ≈ 30,000 revolutions, with push button</td></tr>
          <tr><td>Bourns PEC11R</td><td>mechanical</td><td>12 … 24 periods per rev</td><td>control knob for equipment</td></tr>
          <tr><td>Optical encoder (e.g. HEDS-5500)</td><td>slotted disc, light barriers</td><td>96 … 1024 lines per rev</td><td>bounce-free, signal frequency above 100 kHz</td></tr>
          <tr><td>Industrial encoder</td><td>optical, glass disc</td><td>up to 10,000 lines per rev</td><td>outputs A, B, Z, often as differential signals (RS-422)</td></tr>
          <tr><td>Magnetic absolute encoder (AS5600)</td><td>Hall sensors, magnet on the shaft</td><td>12 bit = 4096 positions</td><td>knows its position immediately after switch-on</td></tr>
        </table>
        <p class="klein">In the animation: 20 detents per revolution as on the KY-040; the bouncing is stretched to about 40 ms so that it shows in the time diagram (in reality usually 1 … 5 ms).</p>`,
      anwendungen: `
        <ul>
          <li><b>Control knob</b> without an end stop: volume on the car radio, menus on 3D printers, oscilloscopes and microwaves</li>
          <li><b>Scroll wheel of a computer mouse</b> – usually a small mechanical or optical encoder</li>
          <li><b>Motors with speed and position control:</b> encoder on a <a href="#gleichstrommotor">DC motor</a>, in robots, machine tools and servo drives</li>
          <li><b>Length measurement</b> with a measuring wheel: cable and film cutters, surveyor’s wheel</li>
          <li><b>Absolute encoders</b> in robot joints, wind turbines and steering-angle sensors in cars</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> A and B go to two inputs with pull-ups, evaluated by pin-change interrupt or state machine; many microcontrollers even have a dedicated counter unit for this (quadrature decoder).</li>
          <li><b>With <a href="#widerstand">resistor</a> and <a href="#kondensator">capacitor</a>:</b> pull-up resistors hold the lines high; an RC network on each output debounces the contacts.</li>
          <li><b>With a <a href="#taster">push button</a>:</b> the same bouncing problem; the push button in the KY-040 shaft needs the same treatment.</li>
          <li><b>With <a href="#zaehler">counter</a> and <a href="#flipflop">flip-flop</a>:</b> a D flip-flop that takes over the state of B on the edge of A delivers a direction signal for an up/down counter – direction detection without any software.</li>
          <li><b>With a <a href="#potentiometer">potentiometer</a>:</b> the pot delivers an absolute position but has an end stop and wears out; the encoder turns endlessly, and the value lives in the device’s memory.</li>
          <li><b>With <a href="#schrittmotor">stepper motor</a> and <a href="#servomotor">servo motor</a>:</b> an encoder on the shaft tells whether the motor really is where it should be (closed control loop).</li>
        </ul>`,
    },
  },

beschleunigung: {
    name: 'Accelerometer (MEMS)',
    kurz: 'A tiny mass on springs on the chip: its displacement changes two capacitors in opposite directions – this is how a phone senses tilt, steps and impacts.',
    sims: [
      { titel: 'Proof mass and differential capacitor', beschreibung: 'Tilt the device or accelerate it. The mass on the chip shifts against the springs, one gap gets narrower, the other wider: C₁ and C₂ change in opposite directions. Also try walking (step counter) and an impact with different measuring ranges.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A MEMS accelerometer (<b>MEMS</b> = micro-electro-mechanical system) is a movable mechanism etched directly from the silicon of a chip. At its heart is a <b>proof mass</b> (also called seismic mass) – a silicon plate a few tenths of a millimetre across – hanging on thin, folded <b>springs</b>. The springs are attached to the substrate by <b>anchors</b>; the mass itself floats a few micrometres above the floor.</p>
        <p>The mass carries many fine fingers that reach like a <b>comb</b> between fixed fingers. The fixed fingers belong to two separate electrodes E<sub>1</sub> and E<sub>2</sub>. The gaps between the fingers are only 1 to 2 µm. This creates two capacitors C<sub>1</sub> (mass – E<sub>1</sub>) and C<sub>2</sub> (mass – E<sub>2</sub>) of about 100 fF (0.1 pF) each.</p>
        <p>Next to the mechanism, the same package holds an <b>ASIC</b> (application-specific integrated circuit) with measuring amplifier, A/D converter, filter and digital interface. There are three such structures for three axes in space; an <b>IMU</b> device such as the MPU-6050 also contains a three-axis gyroscope (rotation-rate sensor).</p>`,
      funktion: `
        <p>When the chip is accelerated, the mass “lags behind”: its inertia shifts it relative to the frame until the spring force balances the inertial force. The displacement is proportional to the acceleration – according to Hooke’s law x = m · a / k. With a natural frequency of about 5 kHz this is only around <b>10 nm per g</b>, roughly a hundredth of the gap.</p>
        <p>Because the mass sits between two electrodes, one gap becomes smaller and the other larger: C<sub>1</sub> rises, C<sub>2</sub> falls. This arrangement is called a <b>differential capacitor</b>. The electronics applies antiphase square waves to E<sub>1</sub> and E<sub>2</sub> and measures how much charge is left over on the mass. If both capacitors are equal, the charges cancel; every displacement produces a signal with a sign. Disturbances such as temperature or ageing affect both capacitors equally and drop out.</p>
        <p><b>Gravity</b> acts on the mass too: a sensor at rest measures 1 g “upwards” (the reaction force of the support). If the phone lies flat, the z axis shows +1 g and x and y show 0; if you tilt it, the 1 g is shared between the axes. From these components the phone calculates the <b>tilt angle</b>: a<sub>x</sub> = 1 g · sin(tilt).</p>
        <p class="merke">An accelerometer cannot tell gravity from real acceleration – it always measures the sum. In free fall all axes show 0 g. Hard disks and laptops use this to park the read/write heads before the impact.</p>
        <p>The <b>measuring range</b> can be switched on digital sensors. A small range (±2 g) resolves finely and suits tilt and steps; with impacts it is quickly overloaded. Impacts need ±16 g or more – crash sensors in the airbag control unit measure up to ±100 g and beyond.</p>`,
      formeln: `
        <span class="formel">Hooke’s law: x = m · a / k = a / ω₀² &nbsp;&nbsp; (ω₀ = 2π · f₀ = √(k/m))</span>
        <span class="formel">Parallel-plate capacitor: C = ε₀ · A / d</span>
        <span class="formel">Differential capacitor: C<sub>1</sub> = ε₀ · A / (d₀ − x) &nbsp;·&nbsp; C<sub>2</sub> = ε₀ · A / (d₀ + x)</span>
        <span class="formel">for small x: (C<sub>1</sub> − C<sub>2</sub>) / (C<sub>1</sub> + C<sub>2</sub>) ≈ x / d₀ &nbsp;&nbsp; (linear in a)</span>
        <span class="formel">Tilt: a<sub>x</sub> = g · sin(α) &nbsp;→&nbsp; α = arcsin(a<sub>x</sub> / g) &nbsp;&nbsp; (g ≈ 9.81 m/s²)</span>
        <span class="formel">Raw value (16 bit): value = a · 32768 / range &nbsp;&nbsp; (±2 g → 16384 LSB/g)</span>
        <table>
          <tr><th>Type</th><th>Axes</th><th>Measuring range</th><th>Resolution / interface</th><th>Special feature</th></tr>
          <tr><td>MPU-6050</td><td>3 + 3 gyro</td><td>±2 / 4 / 8 / 16 g</td><td>16 bit, I²C</td><td>hobby classic (GY-521), with gyroscope</td></tr>
          <tr><td>ADXL345</td><td>3</td><td>±2 / 4 / 8 / 16 g</td><td>up to 13 bit (≈ 4 mg/LSB), I²C or SPI</td><td>tap and free-fall detection built in</td></tr>
          <tr><td>LIS3DH</td><td>3</td><td>±2 / 4 / 8 / 16 g</td><td>up to 12 bit, I²C or SPI</td><td>very economical (from 2 µA)</td></tr>
          <tr><td>ADXL335</td><td>3</td><td>±3 g</td><td>analogue, 300 mV/g</td><td>output voltage straight to the A/D converter</td></tr>
          <tr><td>Crash sensor (airbag)</td><td>1 … 2</td><td>±50 … ±480 g</td><td>digital, vehicle bus</td><td>safety-certified</td></tr>
        </table>
        <p class="klein">In the animation: f₀ = 5 kHz (≈ 9.9 nm/g), d₀ = 1.3 µm, C₀ = 100 fF per side, raw values as on the MPU-6050. The motion of the mass is greatly magnified, the settling greatly slowed down.</p>`,
      anwendungen: `
        <ul>
          <li><b>Smartphone and tablet:</b> the display rotates with the device (portrait/landscape), games with tilt control, spirit level</li>
          <li><b>Step counter and fitness band:</b> every step produces a short burst of acceleration that is counted</li>
          <li><b>Airbag and belt tensioner:</b> crash sensors detect the impact within a few milliseconds</li>
          <li><b>Vehicle dynamics:</b> ESP, rollover detection, tilt sensor of the car alarm</li>
          <li><b>Drones and robots:</b> together with the gyroscope for attitude control (IMU)</li>
          <li><b>Protection and monitoring:</b> free-fall detection in laptops, vibration measurement on machines, earthquake detectors</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#kondensator">capacitor</a>:</b> the measurement relies on two tiny parallel-plate capacitors whose plate spacing changes.</li>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> reads the raw values via I²C or SPI, converts them to g and evaluates them (tilt angle, steps, impact). An interrupt output reports events such as a tap or free fall.</li>
          <li><b>With an <a href="#adwandler">A/D converter</a>:</b> analogue types such as the ADXL335 deliver a voltage that an A/D converter digitises.</li>
          <li><b>With a <a href="#spannungsregler">voltage regulator</a>:</b> most modules run on 3.3 V; breakout boards bring a small regulator and level shifters for this.</li>
          <li><b>With a <a href="#piezo">piezo</a>:</b> piezoelectric accelerometers measure high frequencies (vibration, structure-borne sound) but no static acceleration – so no tilt either.</li>
          <li><b>With a <a href="#servomotor">servo motor</a>:</b> measuring the tilt and compensating with the servo gives a simple stabiliser (camera gimbal).</li>
        </ul>`,
    },
  },

ultraschall: {
    name: 'Ultrasonic sensor',
    kurz: 'Measures distances like a bat: it sends out a short 40 kHz tone and times how long the echo takes to come back.',
    sims: [
      { titel: 'Echo ranging: measure the time of flight, calculate the distance', beschreibung: 'The microcontroller starts a measurement with a short trigger pulse. The transmitter sends out 8 cycles at 40 kHz, and the echo pin stays high until the echo is back. Move the obstacle, change the air temperature and try a soft or tilted surface. Slow motion: 1 ms takes 0.1 s in the animation.' },
    ],
    abschnitte: {
      aufbau: `
        <p>An ultrasonic sensor such as the widely used <b>HC-SR04</b> is a small module with two silver “eyes”. These are two <b>ultrasonic transducers</b>: each can contains a <a href="#piezo">piezo disc</a> with a small horn, tuned to a resonant frequency of <b>40 kHz</b> – far above the upper limit of human hearing (about 16 … 20 kHz).</p>
        <ul>
          <li><b>Transmitter (T, “transmit”):</b> the piezo disc is driven at 40 kHz and radiates a short burst of sound.</li>
          <li><b>Receiver (R, “receive”):</b> the second disc works the other way round, like a microphone: the returning echo bends it and produces a tiny AC voltage of a few millivolts.</li>
          <li><b>Electronics on the back:</b> a small microcontroller or logic chip that controls the sequence, a driver (often a MAX232-like level converter) that drives the transmitter with about 10 V<sub>pp</sub>, and a multi-stage <a href="#opv">operational amplifier</a> with filter and comparator for the weak echo.</li>
        </ul>
        <p>On the outside the module has just four pins: <b>VCC</b> (5 V), <b>Trig</b> (input: start a measurement), <b>Echo</b> (output: result as a pulse width) and <b>GND</b>. Waterproof versions such as the JSN-SR04T use a single encapsulated transducer that transmits and listens in turn.</p>`,
      funktion: `
        <p>The principle is <b>echo ranging</b> – the same method bats use to find their way. A measurement goes like this:</p>
        <ol>
          <li>The <a href="#mikrocontroller">microcontroller</a> sets the <b>Trig</b> pin high for at least <b>10 µs</b>.</li>
          <li>The module then sends out a short train of <b>8 cycles at 40 kHz</b> (200 µs in total).</li>
          <li>At the same time it sets the <b>Echo</b> pin high and waits.</li>
          <li>When the sound hits an obstacle, part of it is reflected. As soon as the receiver detects the echo, Echo goes low again.</li>
          <li>The <b>width of the echo pulse</b> is the time the sound needs to travel there <i>and</i> back. The microcontroller measures it and calculates the distance.</li>
        </ol>
        <p>Because the sound covers the distance twice, the time is halved: <b>s = c · t / 2</b>. The <b>speed of sound c</b> is not a fixed number: in dry air it is about 343 m/s at 20 °C, only 331 m/s at 0 °C and as much as 355 m/s at 40 °C. Anyone who wants accurate results also measures the air temperature (for example with an <a href="#ntc">NTC</a>) and calculates c accordingly.</p>
        <p><b>Limits</b> – the animation shows them via the “Obstacle” selection:</p>
        <ul>
          <li><b>Soft surfaces</b> (curtains, clothing, foam, plants) absorb a large part of the sound. The echo is weak and is only detected at close range.</li>
          <li><b>Tilted surfaces</b> act like a mirror: by the law angle of incidence = angle of reflection the sound is deflected to the side and never comes back. From a tilt of about 15 … 20° the HC-SR04 then reports “nothing”, or measures a different, more distant target via a detour.</li>
          <li><b>Minimum distance:</b> the transmitter keeps ringing for a short time after sending, and the 200 µs of the burst already correspond to about 3.5 cm of travel. Below about 2 cm the echo returns while the sensor is still “deaf”.</li>
          <li><b>Beam angle:</b> the sound beam is about 15° to 30° wide. Small or thin objects (a chair leg, a wire) reflect too little; two objects inside the beam cannot be told apart – the nearest one is reported.</li>
          <li><b>Several sensors</b> interfere with each other if they transmit at the same time; they are therefore polled one after another.</li>
        </ul>
        <p class="merke">What is measured is a <b>time</b>, not a length directly. The accuracy therefore depends on the speed of sound – and that depends mainly on the air temperature: about 0.17 % error per kelvin, i.e. roughly 1.7 cm over 1 m for a 10 K difference.</p>`,
      formeln: `
        <span class="formel">s = c · t / 2 &nbsp;&nbsp; (t = width of the echo pulse, path there and back)</span>
        <span class="formel">c ≈ 331.3 m/s + 0.606 m/(s·K) · ϑ &nbsp;&nbsp; (ϑ = air temperature in °C)</span>
        <span class="formel">s in cm ≈ t in µs / 58 &nbsp;&nbsp; (rule of thumb for 20 °C; 58 µs per centimetre of distance)</span>
        <span class="formel">λ = c / f = 343 m/s / 40 kHz ≈ 8.6 mm &nbsp;&nbsp; (wavelength – smaller objects reflect poorly)</span>
        <span class="formel">t<sub>max</sub> = 2 · 4 m / 343 m/s ≈ 23 ms &nbsp;&nbsp; (hence at most one measurement about every 60 ms)</span>
        <table>
          <tr><th>Rating</th><th>HC-SR04</th><th>US-100</th><th>JSN-SR04T (waterproof)</th><th>MaxBotix MB1010</th></tr>
          <tr><td>Supply</td><td>5 V, ≈ 15 mA</td><td>2.4 … 5.5 V</td><td>3 … 5.5 V</td><td>2.5 … 5.5 V</td></tr>
          <tr><td>Measuring range</td><td>2 … 400 cm</td><td>2 … 450 cm</td><td>25 … 450 cm</td><td>15 … 645 cm</td></tr>
          <tr><td>Frequency</td><td>40 kHz</td><td>40 kHz</td><td>40 kHz</td><td>42 kHz</td></tr>
          <tr><td>Beam angle</td><td>≈ 15° (in practice up to 30°)</td><td>≈ 15°</td><td>≈ 75°</td><td>wide (≈ 60°)</td></tr>
          <tr><td>Resolution</td><td>≈ 3 mm</td><td>≈ 1 mm</td><td>≈ 5 mm</td><td>2.5 cm (1 inch)</td></tr>
          <tr><td>Output</td><td>Trig/Echo</td><td>Trig/Echo or UART, temperature compensation</td><td>Trig/Echo</td><td>analogue, PWM, UART</td></tr>
        </table>
        <p class="klein">Typical values from dealer and manufacturer information; they vary between clones. In the animation: c from the formula above, range 4 m on a hard, flat wall, 1.2 m on a soft surface, slow motion 1 ms ≙ 0.1 s.</p>`,
      anwendungen: `
        <ul>
          <li><b>Parking aids</b> in cars: several transducers in the bumper, the beep gets faster the closer the obstacle</li>
          <li><b>Robots and robot vacuum cleaners:</b> detecting obstacles before a collision</li>
          <li><b>Level measurement</b> in tanks, cisterns and silos – measured from above onto the surface, without contact</li>
          <li><b>Presence and counting:</b> people at doors, vehicles at barriers, parcels on conveyor belts</li>
          <li><b>Hobby projects:</b> electronic tape measure, theremin, touch-free soap dispenser, traffic light for parking in the garage</li>
          <li><b>Related technology:</b> echo sounders and sonar in water, ultrasound imaging in medicine (there with megahertz frequencies)</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> it generates the 10 µs trigger pulse and measures the echo width with a timer or with <code>pulseIn()</code>. With 3.3 V controllers the 5 V echo output needs a voltage divider made of two <a href="#widerstand">resistors</a> (e.g. 1 kΩ / 2 kΩ).</li>
          <li><b>With a <a href="#piezo">piezo</a>:</b> transmitter and receiver are piezo transducers – the same effect as in the buzzer, just at 40 kHz and with a horn for a focused sound beam.</li>
          <li><b>With an <a href="#opv">operational amplifier</a>:</b> on the module, several stages amplify the echo by a factor of 1000 and more; a comparator turns it into the digital edge.</li>
          <li><b>With an <a href="#ntc">NTC</a> or another temperature sensor:</b> compensates for the temperature dependence of the speed of sound.</li>
          <li><b>With a <a href="#kondensator">capacitor</a>:</b> 100 µF directly across VCC/GND absorbs the current peaks while transmitting; without it the sensor often measures unreliably on long leads.</li>
          <li><b>With a <a href="#servomotor">servo motor</a>:</b> swept on a servo, the sensor scans its surroundings like a simple radar.</li>
          <li><b>Compared with a light barrier and <a href="#fototransistor">phototransistor</a>:</b> ultrasound measures the distance and also sees glass and clear liquids, but is slower and coarser.</li>
        </ul>`,
    },
  },

pir: {
    name: 'Motion detector (PIR)',
    kurz: 'Sees the heat radiation of people and animals – and only reports when it changes, i.e. when someone moves.',
    sims: [
      { titel: 'Motion detector: two elements, one Fresnel lens, one difference signal', beschreibung: 'A person walks across the fan of detection zones. Each zone belongs either to element A (green) or to element B (orange). Because the two elements are connected in opposition, a signal only appears when the heat radiation on them changes differently. Also try: move the person with the slider and then let them stand still, an empty room, and even warming by the sun.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A PIR motion detector (“<i>passive infrared</i>”) emits nothing itself – it only receives the <b>heat radiation</b> (infrared, wavelength around 10 µm) that every warm body gives off. It consists of three parts:</p>
        <ul>
          <li><b>Pyroelectric sensor</b> in a small metal can (TO-5) with a silicon window that only lets long-wave infrared through. Inside are <b>two sensing elements of equal size</b> made of a pyroelectric crystal (e.g. lithium tantalate or a PZT ceramic), side by side. They are connected <b>in opposition</b> (in series, with opposite polarity). A built-in <a href="#jfet">JFET</a> with a resistor of about 47 GΩ turns the tiny charge into a measurable voltage.</li>
          <li><b>Fresnel lens:</b> the milky white dome. It consists of many small, flat-pressed lens segments made of polyethylene. Each segment images a narrow section of the room onto the two elements. This creates a <b>fan of detection zones</b>, alternately for element A and element B.</li>
          <li><b>Evaluation electronics:</b> on the <b>HC-SR501</b> module the BISS0001 chip with two amplifier stages, window comparator and timer. Two pots set the <b>sensitivity</b> (range about 3 … 7 m) and the <b>hold time</b> (about 3 s … 5 min); a jumper selects <b>retriggerable (H)</b> or <b>single (L)</b> triggering.</li>
        </ul>
        <p>On the outside the module has just three pins: VCC (4.5 … 20 V), OUT (3.3 V on motion) and GND.</p>`,
      funktion: `
        <p><b>Pyroelectric effect:</b> the crystal is permanently electrically polarised. When its temperature changes, this polarisation changes too, and a charge appears on the electrodes. The key point: charge is only produced by a <b>change</b> in temperature. If the temperature stays the same, the charge drains away through the high-value resistor and the signal returns to zero. A person standing still is invisible to the sensor.</p>
        <p><b>Why two elements in opposition?</b> If the whole room warms up evenly – the sun comes out from behind a cloud, the heating starts – both elements warm up equally. Their charges have opposite polarity and cancel out: no signal. But when a person walks through the room, their heat radiation falls through the Fresnel lens <b>first onto one element, then onto the other</b>. This creates a difference signal with a positive and a negative swing – exactly what the electronics evaluate.</p>
        <ol>
          <li>The person walks across the fan of zones.</li>
          <li>Every zone boundary produces an upward or downward swing in the difference signal.</li>
          <li>If a swing exceeds the set <b>threshold</b> (window comparator: upwards or downwards), the output goes high.</li>
          <li>The output stays on for the <b>hold time</b>. In mode H every further movement extends the time, in mode L it does not.</li>
          <li>After switching off, the detector is <b>blocked</b> for about 2.5 s so that switching the lamp does not trigger it again straight away.</li>
        </ol>
        <p>A PIR detector is most sensitive to movement <b>across</b> the fan of zones. Someone walking straight towards the detector stays in the same zone for a long time and is detected late. Very slow movements produce changes that are too gradual; glass panes block heat radiation – the detector “sees” nothing through a window.</p>
        <p class="merke">A PIR detector does not measure temperature and does not detect presence, only <b>changes in heat radiation</b>. Anyone sitting completely still is “forgotten” once the hold time has run out – hence the typical waving when the light goes off in the office.</p>`,
      formeln: `
        <span class="formel">i<sub>p</sub> = p · A · dT/dt &nbsp;&nbsp; (pyroelectric current: pyroelectric coefficient p, area A, change in temperature per time)</span>
        <span class="formel">u<sub>diff</sub> = u<sub>A</sub> − u<sub>B</sub> &nbsp;&nbsp; (opposing connection: equal changes cancel)</span>
        <span class="formel">λ<sub>max</sub> ≈ 2898 µm·K / T ≈ 2898 / 310 ≈ 9.4 µm &nbsp;&nbsp; (radiation maximum of a human, Wien’s law)</span>
        <span class="formel">f ≈ v / b &nbsp;&nbsp; (signal frequency: speed divided by zone width at the person’s position; best 0.1 … 5 Hz)</span>
        <table>
          <tr><th>Rating</th><th>HC-SR501 (module)</th><th>AM312 (mini module)</th><th>RE200B sensor (element only)</th></tr>
          <tr><td>Supply</td><td>4.5 … 20 V, ≈ 50 µA quiescent current</td><td>2.7 … 12 V, &lt; 0.1 mA</td><td>3 … 15 V</td></tr>
          <tr><td>Output</td><td>3.3 V high / 0 V low</td><td>VCC − 0.1 V high</td><td>analogue, a few mV</td></tr>
          <tr><td>Range</td><td>3 … 7 m (pot)</td><td>3 … 5 m</td><td>– (depends on the lens)</td></tr>
          <tr><td>Detection angle</td><td>≈ 110° (cone)</td><td>≈ 100°</td><td>–</td></tr>
          <tr><td>Hold time</td><td>≈ 3 s … 5 min (pot)</td><td>≈ 2 s (fixed)</td><td>–</td></tr>
          <tr><td>Blocking time</td><td>≈ 2.5 s</td><td>≈ 2 s</td><td>–</td></tr>
          <tr><td>Warm-up time after switch-on</td><td>≈ 30 … 60 s</td><td>≈ 10 … 60 s</td><td>–</td></tr>
          <tr><td>Spectral range</td><td colspan="2">5 … 14 µm (window)</td><td>5 … 14 µm</td></tr>
        </table>
        <p class="klein">Typical values from dealer and manufacturer information. In the animation: 5 lens segments, each with one zone for A and one for B, person at a distance of 3.5 m, thermal time constant 0.12 s, electrical time constant 1.2 s, blocking time 2.5 s.</p>`,
      anwendungen: `
        <ul>
          <li><b>Lighting control:</b> outdoor lights, stairwells, corridors, cellars – the light comes on when someone arrives</li>
          <li><b>Burglar alarms:</b> room monitoring, often combined with microwave radar (“dual detector”) against false alarms</li>
          <li><b>Saving energy:</b> presence detectors in offices and classrooms that switch off lights and ventilation when the room is empty</li>
          <li><b>Automatic doors</b>, hand dryers, taps (there mostly with infrared reflection instead of PIR)</li>
          <li><b>Wildlife cameras</b> and bird-box cameras: the PIR wakes the camera from its power-saving sleep</li>
          <li><b>Hobby projects</b> with a <a href="#mikrocontroller">microcontroller</a>: night light, visitor counter, Halloween scare</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> the 3.3 V output connects directly to a digital input – even on 5 V controllers, because 3.3 V is reliably recognised as high there. An interrupt wakes the controller from sleep.</li>
          <li><b>With an <a href="#led">LED</a> and <a href="#widerstand">series resistor</a>:</b> the simplest indicator (see animation); the output supplies a few milliamperes.</li>
          <li><b>With a <a href="#transistor">transistor</a>, <a href="#mosfet">MOSFET</a> or <a href="#relais">relay</a>:</b> switches lamps and LED strips with larger currents; a relay also needs a flyback diode.</li>
          <li><b>With an <a href="#optokoppler">optocoupler</a> or <a href="#triac">triac</a>:</b> in mains motion detectors for the 230 V lamp – this is done by a finished, approved device.</li>
          <li><b>With an <a href="#ldr">LDR</a>:</b> the HC-SR501 has a place for a light-dependent resistor: the detector then only switches in the dark.</li>
          <li><b>With a <a href="#jfet">JFET</a>:</b> sits in the sensor can and turns the charge of the crystal into a voltage (source follower).</li>
          <li><b>With an <a href="#opv">operational amplifier</a>:</b> two amplifier stages with a band-pass filter (about 0.4 … 7 Hz) raise the signal from millivolts to volts; a window comparator compares it with the threshold.</li>
          <li><b>Related:</b> <a href="#piezo">piezo</a> ceramics (same family of materials, but pressure instead of heat) and the <a href="#ultraschall">ultrasonic sensor</a> (active, measures distance).</li>
        </ul>`,
    },
  },

gassensor: {
    name: 'Gas sensor',
    kurz: 'A heated metal oxide whose resistance drops as soon as flammable or reducing gases are in the air.',
    sims: [
      { titel: 'Metal-oxide sensor: gas lowers the resistance', beschreibung: 'The heater brings the tin dioxide layer up to operating temperature (sped up). Then increase the gas concentration: the gas reacts with the adsorbed oxygen, R_S drops and the voltage across the load resistor rises. If it exceeds the alarm threshold, the microcontroller raises the alarm. Choose a different gas to see the cross-sensitivity: the evaluation is calibrated for propane.' },
    ],
    abschnitte: {
      aufbau: `
        <p>The popular gas sensors of the <b>MQ series</b> (MQ-2, MQ-3, MQ-7, MQ-135 …) are <b>metal-oxide semiconductor sensors</b> (MOS or MOX). Inside the small housing with the stainless-steel mesh there is:</p>
        <ul>
          <li>a tiny <b>ceramic tube</b> made of aluminium oxide,</li>
          <li>on it a porous, sintered layer of <b>tin dioxide (SnO₂)</b> – the actual sensing material, often with a little platinum or palladium as a catalyst,</li>
          <li>two <b>gold electrodes</b> at the ends of the layer (pins A and B, together R<sub>S</sub>),</li>
          <li>a <b>heater coil</b> made of nickel-chromium inside the tube (pins H–H, about 33 Ω),</li>
          <li>a <b>double stainless-steel mesh</b> as a flame arrester: the hot sensor must not ignite a flammable mixture itself.</li>
        </ul>
        <p>The sensor has six legs: two each for A, B and H. The popular module boards also carry a <b>load resistor</b> R<sub>L</sub>, an LM393 comparator with a pot for the alarm threshold, a power LED and an alarm LED. The module then provides two outputs: <b>AOUT</b> (analogue voltage) and <b>DOUT</b> (alarm yes/no).</p>`,
      funktion: `
        <p>Tin dioxide is an <b>n-type semiconductor</b>: it conducts via free electrons. At about <b>200 … 400 °C</b>, oxygen from the air is adsorbed on the surface of the grains and “captures” electrons in the process (O⁻ ions are formed). At every grain boundary this creates a barrier layer that electrons find hard to cross. In clean air the resistance is therefore <b>high</b>.</p>
        <p>When a <b>reducing gas</b> is added – propane, butane, methane, hydrogen, carbon monoxide, alcohol vapour, smoke – it reacts with the adsorbed oxygen (for example to CO₂ and water). The captured electrons are <b>released</b>, the barrier layers become thinner and the resistance <b>drops</b>. The more gas, the smaller R<sub>S</sub> – not linearly, but following a power law: on a log-log plot the characteristic is almost a straight line.</p>
        <p><b>Why the heater?</b> The reactions at the surface only run fast enough when hot. A cold sensor has a very high resistance and is hardly sensitive at all. After switching on it needs a few minutes until the temperature is stable; a new sensor should even be “burned in” for 24 … 48 hours before its first calibration. The heater draws about 150 mA at 5 V – more than a microcontroller pin can supply.</p>
        <p><b>Measuring circuit:</b> R<sub>S</sub> forms a <a href="#widerstand">voltage divider</a> with the load resistor R<sub>L</sub>. When R<sub>S</sub> drops, the voltage across R<sub>L</sub> rises. An <a href="#adwandler">A/D converter</a> reads it in; the microcontroller converts it back to ppm (<i>parts per million</i>, millionths by volume) using the characteristic.</p>
        <p><b>Limits:</b></p>
        <ul>
          <li><b>Cross-sensitivity:</b> the sensor reacts to many gases at once and cannot tell them apart. An MQ-2 calibrated for propane shows far too little for methane and almost the same for hydrogen. In the animation you can try this with the “Gas” selection.</li>
          <li><b>Humidity and temperature</b> shift the characteristic considerably; accurate measurements need compensation.</li>
          <li><b>Part-to-part variation and ageing:</b> R<sub>0</sub> varies by a factor of about 3 from sensor to sensor and drifts over time; every sensor must be calibrated individually.</li>
          <li><b>Poisoning:</b> silicone vapours, sulphur compounds and chlorine can make the surface permanently insensitive.</li>
        </ul>
        <p class="merke">An MQ sensor reliably shows <b>that</b> the air is changing – but not exactly <b>which</b> gas is present in <b>what</b> quantity. To protect people, <b>certified gas and CO alarms</b> (EN 50291, EN 50194) belong in the home; a hobby sensor is no substitute for them.</p>`,
      formeln: `
        <span class="formel">U<sub>out</sub> = U<sub>B</sub> · R<sub>L</sub> / (R<sub>S</sub> + R<sub>L</sub>) &nbsp;&nbsp; (voltage divider)</span>
        <span class="formel">R<sub>S</sub> = R<sub>L</sub> · (U<sub>B</sub> − U<sub>out</sub>) / U<sub>out</sub> &nbsp;&nbsp; (calculated back from the measured voltage)</span>
        <span class="formel">R<sub>S</sub> / R<sub>0</sub> = a · c<sup>m</sup> &nbsp;&nbsp; ⇔ &nbsp;&nbsp; c = (R<sub>S</sub> / (a · R<sub>0</sub>))<sup>1/m</sup> &nbsp;&nbsp; (characteristic, m ≈ −0.4 … −0.5 for the MQ-2)</span>
        <span class="formel">R<sub>0</sub> ≈ R<sub>S,air</sub> / 9.8 &nbsp;&nbsp; (calibration of the MQ-2 in clean air)</span>
        <span class="formel">P<sub>H</sub> = U<sub>H</sub>² / R<sub>H</sub> = (5 V)² / 33 Ω ≈ 0.76 W &nbsp;&nbsp; (heater power)</span>
        <table>
          <tr><th>Rating</th><th>MQ-2</th><th>MQ-135</th><th>MQ-7</th></tr>
          <tr><td>Mainly for</td><td>propane, butane, methane, hydrogen, smoke</td><td>air quality: NH₃, benzene, alcohol, smoke, (CO₂)</td><td>carbon monoxide</td></tr>
          <tr><td>Measuring range</td><td>200 … 10,000 ppm</td><td>10 … 1000 ppm</td><td>20 … 2000 ppm</td></tr>
          <tr><td>Heater</td><td>5 V, 33 Ω, ≤ 800 mW</td><td>5 V, 33 Ω, ≤ 800 mW</td><td>alternating 5 V / 1.4 V</td></tr>
          <tr><td>R<sub>S</sub> (reference gas)</td><td>3 … 30 kΩ (1000 ppm isobutane)</td><td>30 … 200 kΩ (100 ppm NH₃)</td><td>2 … 20 kΩ (100 ppm CO)</td></tr>
          <tr><td>R<sub>S</sub>/R<sub>0</sub> in air</td><td>≈ 9.8</td><td>≈ 3.6</td><td>≈ 27</td></tr>
          <tr><td>Load resistor R<sub>L</sub></td><td>5 … 47 kΩ (module: often 1 kΩ)</td><td>10 … 47 kΩ</td><td>10 kΩ</td></tr>
          <tr><td>Warm-up</td><td colspan="3">a few minutes; burn in for 24 … 48 h before the first calibration</td></tr>
        </table>
        <p class="klein">Typical values from the Hanwei/Winsen datasheets; the curves apply at 20 °C and 65 % relative humidity. In the animation: MQ-2 with R<sub>0</sub> = 10 kΩ, R<sub>S</sub>/R<sub>0</sub> = 9.8 in air, characteristics read off the datasheet curve; warm-up sped up (time constant 3 s instead of a few minutes).</p>`,
      anwendungen: `
        <ul>
          <li><b>Gas warning devices</b> in motorhomes, boats and workshops (propane/butane from gas bottles) – as an additional warning; the actual safety is provided by approved devices</li>
          <li><b>Air-quality traffic lights</b> and ventilation control (MQ-135), for example in classrooms or bathrooms</li>
          <li><b>Breath-alcohol testers</b> for fun (MQ-3) – not admissible as evidence</li>
          <li><b>Early detection of smoke and fire</b> in machines and control cabinets</li>
          <li><b>Leak detection</b> on gas pipes with a hand-held device (“sniffer”)</li>
          <li><b>Learning and hobby projects</b> with a <a href="#mikrocontroller">microcontroller</a>, display and <a href="#piezo">buzzer</a></li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#widerstand">resistor</a> (R<sub>L</sub>):</b> forms the voltage divider. The circuit is most sensitive when R<sub>L</sub> is about as large as R<sub>S</sub> in the range of interest.</li>
          <li><b>With an <a href="#adwandler">A/D converter</a> and <a href="#mikrocontroller">microcontroller</a>:</b> read in AOUT, convert to R<sub>S</sub>/R<sub>0</sub> and ppm, and store R<sub>0</sub> from the calibration in clean air.</li>
          <li><b>With an <a href="#opv">operational amplifier</a> as a comparator</b> (LM393 on the module): compares AOUT with the threshold set on the <a href="#trimmer">trimmer</a> and switches DOUT – without any microcontroller.</li>
          <li><b>With a <a href="#spannungsregler">voltage regulator</a>:</b> the heater needs a stable 5 V at about 150 mA; if the heater voltage fluctuates, the reading drifts too. A USB port or a linear regulator with enough reserve is a must.</li>
          <li><b>With a <a href="#mosfet">MOSFET</a>:</b> switches the heater, for example on the MQ-7 alternating 60 s hot and 90 s lukewarm, or to save power in battery operation.</li>
          <li><b>With an <a href="#ntc">NTC</a> and a humidity sensor:</b> to compensate for the ambient conditions.</li>
          <li><b>With a <a href="#relais">relay</a> or <a href="#transistor">transistor</a>:</b> switches on a fan or a horn in the event of an alarm.</li>
          <li><b>Related to the <a href="#ntc">NTC</a> and <a href="#ldr">LDR</a>:</b> also a resistor that depends on an external quantity – here on the composition of the air.</li>
        </ul>`,
    },
  },

hall: {
    name: 'Hall sensor',
    kurz: 'Measures magnetic fields: in the field the charge carriers in a current-carrying plate are pushed to one side – a voltage appears across it.',
    sims: [
      { titel: 'Hall effect: the Lorentz force pushes the charge carriers aside', beschreibung: 'The control current I flows through the semiconductor plate. The magnetic field B is perpendicular to the plate (⊙ points out of the page, ⊗ into it). Set B and watch the charge carriers being deflected towards an edge until enough charge has collected there: then the Hall field balances the Lorentz force, and the voltmeter shows the Hall voltage. Reversing the pole reverses it, and so does a p-type instead of an n-type material. <i>In reality the edges charge up in just picoseconds.</i>' },
      { titel: 'Hall switch A3144 as a speed sensor', beschreibung: 'A small magnet sits on the wheel. Every time it passes the sensor, the flux density rises above the operate point B_OP: the output transistor switches on and pulls OUT to 0 V. When B falls below B_RP, it turns off again and the pull-up resistor lifts OUT to 5 V. The microcontroller measures the time between the pulses and calculates the speed. Increase the air gap or turn the magnet round – the A3144 only reacts to a south pole that is close enough. <i>Slow motion 50×.</i>' },
    ],
    abschnitte: {
      aufbau: `
        <p>The heart of every Hall sensor is a thin <b>Hall plate</b> made of a semiconductor – in teaching equipment a germanium plate a few millimetres across, in modern sensors a tiny layer only micrometres thick on a silicon chip. It has <b>four connections</b>: the <b>control current</b> I flows lengthwise through the plate between two opposite ones, and the <b>Hall voltage</b> U<sub>H</sub> is picked off across it at the other two. In circuit diagrams it is shown as a resistor rectangle with a cross – the sign for magnetic dependence – and two extra connections on the long sides (IEC 60617, symbol S00688).</p>
        <p>The effect is named after Edwin Hall, who discovered it in 1879 in a gold foil. In metals it is tiny; it only becomes useful in semiconductors with few but fast charge carriers: <b>indium antimonide</b> (InSb) and <b>indium arsenide</b> (InAs) for bare Hall elements, <b>gallium arsenide</b> and <b>silicon</b> for integrated sensors.</p>
        <p>A bare Hall element only delivers millivolts. Almost all Hall sensors you can buy are therefore <b>Hall ICs</b>: next to the plate the package (usually TO-92 with three legs, or SOT-23) contains a constant current source, an amplifier, temperature compensation and – depending on the type – a Schmitt trigger with an output transistor (<b>Hall switch</b>) or a linear output stage (<b>linear Hall sensor</b>). The sensitive area lies behind the marked front face.</p>`,
      funktion: `
        <p>Moving charge carriers in a magnetic field experience the <b>Lorentz force</b>: it acts at right angles to the direction of motion and at right angles to the field. In the Hall plate it pushes the charge carriers towards one long edge. Charge collects there, while it is missing at the opposite edge – an electric field builds up between the edges, the <b>Hall field</b>.</p>
        <p>This field pulls the charge carriers back. It grows until its force exactly cancels the Lorentz force; after that all charge carriers move straight on again. In reality this takes only trillionths of a second. The voltage between the edges is then the Hall voltage: <b>proportional to the current and to the magnetic flux density</b>, and the larger, the thinner the plate and the fewer charge carriers it contains.</p>
        <p>If the magnetic field is reversed (north instead of south pole), the Hall voltage reverses too. And: electrons (n-type) and holes (p-type) are deflected <b>to the same side</b>, because they move in opposite directions and have opposite charges. The voltage, however, has the opposite sign. So the Hall effect reveals which charge carriers carry the current in a semiconductor – an important measuring method in semiconductor technology.</p>
        <p><b>Hall switches</b> such as the <b>A3144</b> compare the amplified Hall voltage with two thresholds. When the flux density exceeds the <b>operate point B<sub>OP</sub></b> (south pole in front of the face), the output transistor switches on and pulls the output to ground. Only when it falls below the <b>release point B<sub>RP</sub></b> does it switch off again. The difference is the <b>hysteresis</b>: it prevents chattering when the magnet sits exactly at the threshold. The output is an <b>open collector</b> – it can only pull to ground; a <b>pull-up resistor</b> provides the high voltage.</p>
        <p><b>Linear Hall sensors</b> such as the <b>SS49E</b>, on the other hand, output a voltage that follows the flux density: half the supply voltage without a field (2.5 V at 5 V), more with a south pole, less with a north pole – about 1.4 mV per gauss, i.e. 14 mV/mT.</p>
        <p class="merke">A Hall sensor measures the magnetic field <b>without contact and without wear</b> – even at standstill. That distinguishes it from the <a href="#reedkontakt">reed switch</a> (mechanical, bounces) and from an induction coil (only gives a signal when something moves).</p>`,
      formeln: `
        <span class="formel">U<sub>H</sub> = R<sub>H</sub> · I · B / d &nbsp;&nbsp; (R<sub>H</sub> Hall coefficient, I control current, B flux density, d thickness of the plate)</span>
        <span class="formel">R<sub>H</sub> = 1 / (n · e) &nbsp;&nbsp; (n carrier density, e = 1.602·10⁻¹⁹ C; negative for electrons)</span>
        <span class="formel">F<sub>L</sub> = q · v · B &nbsp;&nbsp; = &nbsp;&nbsp; F<sub>E</sub> = q · U<sub>H</sub> / b &nbsp;&nbsp; (balance; v drift velocity, b width)</span>
        <span class="formel">linear sensor: &nbsp; U<sub>out</sub> = U<sub>S</sub>/2 + S · B &nbsp;&nbsp; (SS49E: S ≈ 14 mV/mT)</span>
        <span class="formel">speed: &nbsp; n = 60 / (T · z) &nbsp;&nbsp; (T time between two pulses in s, z magnets on the wheel, n in rpm)</span>
        <table>
          <tr><th>Type</th><th>Kind</th><th>Typical ratings</th></tr>
          <tr><td>Hall plate n-Ge (teaching equipment)</td><td>bare Hall element</td><td>R<sub>H</sub> ≈ 4·10⁻³ m³/C, d = 1 mm, U<sub>H</sub> ≈ 40 mV at 30 mA and 0.3 T</td></tr>
          <tr><td>A3144</td><td>unipolar Hall switch, open collector</td><td>4.5 … 24 V; B<sub>OP</sub> 7 … 35 mT, hysteresis ≈ 2 … 5.5 mT; up to 25 mA</td></tr>
          <tr><td>US1881</td><td>latch (bipolar)</td><td>switches on at south ≈ +10 mT and off again only at north ≈ −10 mT</td></tr>
          <tr><td>SS49E</td><td>linear, analogue output</td><td>2.7 … 6.5 V; 2.5 V at 0 mT; ≈ 14 mV/mT; range ≈ ±100 mT</td></tr>
          <tr><td>ACS712-05B</td><td>current measurement via the field of a conductor</td><td>±5 A, 185 mV/A, galvanically isolated</td></tr>
        </table>
        <p class="klein">Typical values; the switching points of Hall switches vary widely from one part to the next. In the second animation: B<sub>OP</sub> = 22 mT, B<sub>RP</sub> = 16.5 mT.</p>`,
      anwendungen: `
        <ul>
          <li><b>Speed and position sensing</b>: crankshaft and camshaft sensors in cars, wheel speed for ABS, fans with a tacho signal</li>
          <li><b>Commutation</b> of brushless motors: three Hall sensors report the rotor position (<a href="#bldc">BLDC motor</a>)</li>
          <li><b>End positions and lids</b>: lid switches in laptops and phones, door contacts, level floats</li>
          <li><b>Current measurement without breaking</b> the circuit (ACS712, DC clamp meters)</li>
          <li><b>Joysticks, accelerator pedals and rotary encoders</b> with a linear or angle Hall sensor – free of wear</li>
          <li><b>Magnetic field measurement</b> with a teslameter in the lab, compass in a smartphone</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a pull-up <a href="#widerstand">resistor</a>:</b> the open collector of a Hall switch needs one (typically 10 kΩ to 5 V or 3.3 V). Many <a href="#mikrocontroller">microcontrollers</a> have it built in.</li>
          <li><b>With a microcontroller:</b> the switch output goes to an interrupt or counter input; the speed is calculated from the spacing of the pulses. A linear sensor goes to the <a href="#adwandler">A/D converter</a>.</li>
          <li><b>With a permanent magnet:</b> the flux density falls off very quickly with distance – just a few millimetres more air gap decide whether the switch still triggers at all. With the A3144 the <b>south pole</b> must face the front.</li>
          <li><b>With an <a href="#opv">operational amplifier</a>:</b> bare Hall elements only deliver millivolts; a differential amplifier raises the signal.</li>
          <li><b>With an <a href="#elektromagnet">electromagnet</a> or current conductor:</b> the field is proportional to the current – this is how a Hall sensor measures currents without contact.</li>
          <li><b>With a <a href="#kondensator">capacitor</a>:</b> 100 nF directly at the supply pins keeps interference away; a small RC low-pass at the output calms the signal on long cables.</li>
          <li><b>Relatives:</b> <a href="#reedkontakt">reed switch</a> (mechanical magnetic switch), magnetoresistive sensors (AMR, GMR) with even higher sensitivity, inductive proximity switches.</li>
        </ul>`,
    },
  },

thermoelement: {
    name: 'Thermocouple',
    kurz: 'Two different metals joined at one end: a temperature difference produces a small voltage – temperature measurement up to well above 1000 °C.',
    sims: [
      { titel: 'Thermoelectric voltage and cold-junction compensation', beschreibung: 'The measuring junction sits in the furnace; at the terminal block (reference junction) the wire ends are connected to the instrument with copper leads. The thermoelectric voltage arises along the temperature gradient in both wires and depends only on the difference T_M − T_V. Warm up the terminals: without compensation the instrument then reads too low. With compensation a sensor measures T_V and adds the missing voltage.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A thermocouple consists of <b>two wires made of different metals or alloys</b> that are welded together at one end. This joint is the <b>measuring junction</b> (also “hot junction”). The two other ends lead to the <b>reference junction</b>, where they change over to copper leads to the instrument.</p>
        <p>The pairings are standardised (IEC 60584) and identified by code letters. The most common is <b>type K</b>: one leg of nickel-chromium (NiCr, positive), the other of nickel (Ni, more precisely nickel-aluminium, negative). There are also type J (iron/copper-nickel), type T (copper/copper-nickel) and the expensive platinum types R, S and B for very high temperatures.</p>
        <p>In practice the wire pair usually sits in a <b>mineral-insulated (sheathed) thermocouple</b>: a thin stainless-steel tube filled with magnesium oxide powder as insulation – flexible, robust and sealed. The connection to the instrument is made with <b>compensating cable</b> of the same (or thermoelectrically equivalent) materials, because every transition to another metal would be a new, unwanted reference junction. Under IEC, type K cables have a green sheath, and so does the connector.</p>`,
      funktion: `
        <p>In a metal that is hot at one end and cold at the other, the electrons at the hot end have more kinetic energy. They preferentially drift towards the cold end until the resulting charge shift slows down any further flow. A small voltage then exists between the ends. This <b>Seebeck effect</b> (Thomas Seebeck, 1821) has a different strength in every material – expressed by the <b>Seebeck coefficient</b>.</p>
        <p>If you measure on a single wire, you see nothing of it: the measuring leads experience the same temperature gradient and cancel the effect. Only with <b>two different metals</b> is a difference left over. This <b>thermoelectric voltage</b> depends only on the two temperatures at the measuring junction and the reference junction – not on how warm the wires are in between. For type K it is about <b>41 µV per kelvin</b> of temperature difference, so roughly 41 mV at 1000 °C.</p>
        <p class="merke">A thermocouple always measures only the <b>difference</b> between the measuring junction and the reference junction. To get the absolute temperature you have to know the temperature of the reference junction and add its thermoelectric voltage – <b>cold-junction compensation</b>.</p>
        <p>In the past the reference junction was put into iced water (0 °C) for this. Today a temperature sensor at the terminals measures their temperature T<sub>V</sub>, and the electronics adds the voltage E(T<sub>V</sub>) that the thermocouple would deliver at this temperature against 0 °C. Chips such as the <b>MAX31855</b> (type K, 14 bits, 0.25 °C resolution, SPI interface) or its predecessor MAX6675 handle amplification, compensation and digitising in one package. The MAX31855 also detects a broken sensor and shorts to ground or supply.</p>
        <p>The characteristic is not quite straight. For accurate measurements one calculates with the <b>reference tables</b> of the standard or with polynomials instead of a fixed factor.</p>`,
      formeln: `
        <span class="formel">U<sub>th</sub> ≈ S · (T<sub>M</sub> − T<sub>V</sub>) &nbsp;&nbsp; (S Seebeck coefficient of the pairing, type K ≈ 41 µV/K)</span>
        <span class="formel">exact: &nbsp; U<sub>th</sub> = E(T<sub>M</sub>) − E(T<sub>V</sub>) &nbsp;&nbsp; (E from the reference table, referred to 0 °C)</span>
        <span class="formel">compensation: &nbsp; E(T<sub>M</sub>) = U<sub>th</sub> + E(T<sub>V</sub>) &nbsp; → &nbsp; T<sub>M</sub> from the table</span>
        <span class="formel">without compensation: error ≈ −(T<sub>V</sub> − 0 °C) &nbsp;&nbsp; (reading too low by the terminal temperature)</span>
        <table>
          <tr><th>Type</th><th>Plus / minus</th><th>Range</th><th>Sensitivity</th><th>Properties</th></tr>
          <tr><td>K</td><td>NiCr / Ni</td><td>−200 … +1370 °C (continuous up to ≈ 1100 °C)</td><td>≈ 41 µV/K</td><td>standard type, inexpensive, resistant to oxidation</td></tr>
          <tr><td>J</td><td>Fe / CuNi</td><td>−210 … +1200 °C (usually up to 750 °C)</td><td>≈ 52 µV/K</td><td>sensitive, iron rusts in air</td></tr>
          <tr><td>T</td><td>Cu / CuNi</td><td>−270 … +400 °C</td><td>≈ 42 µV/K</td><td>accurate at low temperatures, food, refrigeration</td></tr>
          <tr><td>S</td><td>PtRh10 / Pt</td><td>−50 … +1768 °C</td><td>≈ 10 µV/K</td><td>very stable and accurate, expensive (platinum), glass and steel industry</td></tr>
        </table>
        <p class="klein">Typical values according to IEC 60584; the sensitivity applies around 0 … 100 °C. The animation uses the reference tables (linear between the table points).</p>`,
      anwendungen: `
        <ul>
          <li><b>Furnaces and kilns</b>: ceramics, heat treatment, pizza ovens, smokers</li>
          <li><b>Exhaust gas temperature</b> in cars (upstream of the catalytic converter) and in gas turbines</li>
          <li><b>Flame monitoring</b> in gas cookers and gas boilers: if the flame goes out, the thermoelectric voltage drops and the valve closes (flame failure device)</li>
          <li><b>3D printers, soldering stations, hot-air guns</b> – wherever it gets too hot for an <a href="#ntc">NTC</a></li>
          <li><b>Multimeters</b> with a temperature function (type K probe included)</li>
          <li><b>Thermoelectric generator</b>: many thermocouples in series (thermopile) produce electricity, e.g. in space probes with a radioisotope battery</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With an <a href="#opv">operational amplifier</a>:</b> millivolts have to be amplified, about 100 times. Low-noise types with a small offset voltage are needed – 1 mV of offset would already be an error of 25 K.</li>
          <li><b>With a temperature sensor at the reference junction:</b> an <a href="#ntc">NTC</a>, Pt100 or a silicon diode measures the terminal temperature for the compensation.</li>
          <li><b>With an <a href="#adwandler">A/D converter</a> and <a href="#mikrocontroller">microcontroller</a>:</b> the MAX31855 delivers the finished temperature via SPI; the microcontroller only reads 32 bits.</li>
          <li><b>With a <a href="#kondensator">capacitor</a>:</b> a small capacitor (e.g. 10 nF) across the thermocouple inputs filters interference on long cables.</li>
          <li><b>With a relay or <a href="#triac">triac</a>:</b> in the temperature controller of a furnace, which switches the heating according to the measured temperature.</li>
          <li><b>Relatives:</b> <a href="#ntc">NTC</a> and <a href="#ptc">PTC</a> (resistance changes, only up to about 150 °C), Pt100 (accurate up to 600 °C), Peltier element (the reverse: a current produces a temperature difference).</li>
        </ul>`,
    },
  },

dms: {
    name: 'Strain gauge',
    kurz: 'A wafer-thin resistive foil glued onto a part: when the part is stretched, the resistance rises – this is how every kitchen scale weighs.',
    sims: [
      { titel: 'Bending beam with strain gauges in a Wheatstone bridge', beschreibung: 'Hang a weight on the clamped aluminium beam. It bends: the top surface is stretched, the bottom compressed, and the strain gauges glued on change their resistance by fractions of an ohm. The bridge turns this into a few millivolts. Compare quarter, half and full bridge. <i>Deflection and stretching of the grid greatly exaggerated.</i>' },
    ],
    abschnitte: {
      aufbau: `
        <p>A strain gauge (German DMS) is a <b>resistor made of metal foil</b>, only a few micrometres thick, that runs back and forth in a <b>meander</b> (grid). The foil lies on a thin <b>carrier</b> of polyimide or epoxy and is covered with a protective layer. Two solder pads at one end serve as connections. Typical sizes: grid 3 to 10 mm long.</p>
        <p>The foil material is usually <b>constantan</b> (copper-nickel), because its resistance hardly changes with temperature but clearly with strain. Common nominal resistances are <b>120 Ω, 350 Ω and 1000 Ω</b>.</p>
        <p>The strain gauge is <b>firmly glued with a special adhesive</b> onto the part whose deformation it is to measure – a bending beam, a shaft, a bridge girder. It then stretches and compresses exactly with the surface. The meander tracks lie in the measuring direction; across it the gauge is almost insensitive, because the short end loops hardly count.</p>
        <p>In a <b>load cell</b> there are usually four strain gauges glued onto an aluminium block with holes (double bending beam), two at stretched and two at compressed points, already wired as a full bridge. Four wires lead out: excitation (red/black) and signal (green/white).</p>`,
      funktion: `
        <p>When the foil strip is stretched, its tracks become <b>longer and thinner</b>. Both increase the resistance (R = ρ · l / A). Compression does the opposite: shorter, thicker, lower resistance. The relative change of resistance is proportional to the <b>strain</b> ε = Δl / l:</p>
        <p style="text-align:center"><b>ΔR / R = k · ε</b></p>
        <p>The <b>gauge factor</b> k is about 2 for constantan. The strains are tiny: a steel part under full load stretches by about 1 ‰, i.e. 1000 µm/m. A 350 Ω gauge then changes by just 0.7 Ω – not reliably measurable with an ordinary ohmmeter.</p>
        <p>That is why the strain gauge sits in a <b>Wheatstone bridge</b>: two voltage dividers of two resistors each, side by side on the same supply voltage. If all four are equal, both midpoints are at exactly half the voltage, and the <b>bridge voltage</b> U<sub>d</sub> between them is zero. Even a tiny change in one arm unbalances the bridge, and U<sub>d</sub> becomes measurable – a few millivolts.</p>
        <ul>
          <li><b>Quarter bridge:</b> one strain gauge and three fixed resistors. U<sub>d</sub> ≈ U<sub>B</sub> · k · ε / 4. Simple, but sensitive to temperature.</li>
          <li><b>Half bridge:</b> one stretched and one compressed gauge in the same divider. The effects add up (double signal), temperature changes cancel out, and the characteristic is exactly linear.</li>
          <li><b>Full bridge:</b> four gauges, two stretched, two compressed – four times the signal, best compensation. Every load cell is built this way.</li>
        </ul>
        <p class="merke">The bridge voltage is proportional to the excitation voltage. Load cells are therefore specified in <b>mV/V</b>: a cell with 1 mV/V delivers 5 mV at rated load and 5 V excitation. It does not work without a good amplifier.</p>
        <p>In kitchen and parcel scales this amplifier is usually an <b>HX711</b>: a 24-bit A/D converter with a built-in amplifier (gain 128 or 64) and its own bridge excitation, which passes the readings to a microcontroller over two lines (clock and data). At gain 128 and 5 V excitation its input range extends to about ±20 mV – just right for a load cell.</p>`,
      formeln: `
        <span class="formel">ε = Δl / l &nbsp;&nbsp; (strain, often in µm/m; 1000 µm/m = 1 ‰)</span>
        <span class="formel">ΔR / R = k · ε &nbsp;&nbsp; (gauge factor, constantan ≈ 2)</span>
        <span class="formel">bending beam: &nbsp; ε = 6 · F · L / (E · b · h²) &nbsp;&nbsp; (L lever arm, E Young’s modulus, b width, h height)</span>
        <span class="formel">quarter bridge: U<sub>d</sub> ≈ U<sub>B</sub> · k · ε / 4 &nbsp;&nbsp; half bridge: U<sub>d</sub> = U<sub>B</sub> · k · ε / 2 &nbsp;&nbsp; full bridge: U<sub>d</sub> = U<sub>B</sub> · k · ε</span>
        <span class="formel">U<sub>d</sub> = U<sub>B</sub> · ( R<sub>2</sub>/(R<sub>1</sub>+R<sub>2</sub>) − R<sub>4</sub>/(R<sub>3</sub>+R<sub>4</sub>) ) &nbsp;&nbsp; (general)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>Typical</th></tr>
          <tr><td>Nominal resistance</td><td>resistance without strain</td><td>120 Ω, 350 Ω, 1000 Ω</td></tr>
          <tr><td>Gauge factor</td><td>sensitivity</td><td>≈ 2.0 … 2.1 (constantan); semiconductor gauges over 100</td></tr>
          <tr><td>Measuring range</td><td>permissible strain</td><td>±3000 … ±50,000 µm/m</td></tr>
          <tr><td>Load cell</td><td>rated output</td><td>1 … 2 mV/V, e.g. 1 kg or 5 kg rated load</td></tr>
          <tr><td>HX711</td><td>bridge amplifier with 24-bit A/D converter</td><td>gain 128/64, 10 or 80 readings/s, input range ±20 mV (128, 5 V)</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: aluminium beam 12 × 6 mm, lever arm 100 mm, E = 70 GPa, 350 Ω gauges with k = 2, U<sub>B</sub> = 5 V. At 5 kg this gives ≈ 970 µm/m.</p>`,
      anwendungen: `
        <ul>
          <li><b>Scales</b>: kitchen, bathroom, parcel, crane and vehicle scales – almost all electronic scales work with strain-gauge load cells</li>
          <li><b>Force and torque measurement</b>: testing machines, torque tools, pedal power meters on racing bikes</li>
          <li><b>Structural monitoring</b>: bridges, cranes, aircraft wings and wind turbines are monitored for overload and fatigue</li>
          <li><b>Pressure sensors</b>: strain gauges on a diaphragm measure its deflection</li>
          <li><b>Experimental mechanics</b>: measuring stresses in parts that cannot be calculated</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With fixed <a href="#widerstand">resistors</a>:</b> in the quarter and half bridge they complete the bridge; they must have tight tolerances and be temperature-stable (metal film, 0.1 %).</li>
          <li><b>With an <a href="#opv">operational amplifier</a>:</b> as an instrumentation amplifier (three op-amps or an INA125) that picks off the tiny differential voltage at high impedance and amplifies it.</li>
          <li><b>With an <a href="#adwandler">A/D converter</a> and <a href="#mikrocontroller">microcontroller</a>:</b> the HX711 combines amplifier and A/D converter. At switch-on the microcontroller subtracts the zero point (tare) and converts to grams with a calibration factor.</li>
          <li><b>With a <a href="#spannungsregler">voltage regulator</a>:</b> the bridge voltage is proportional to the excitation – a stable supply or a ratiometric A/D converter (reference = excitation) is a must.</li>
          <li><b>With temperature:</b> if the beam warms up, it expands without any load. Half and full bridges cancel this effect, because all gauges are affected equally.</li>
          <li><b>Relatives:</b> <a href="#piezo">piezo</a> force sensors (only for changing forces), <a href="#potentiometer">potentiometers</a> as displacement sensors, capacitive pressure sensors.</li>
        </ul>`,
    },
  },

gluehlampe: {
    name: 'Incandescent lamp',
    kurz: 'A tungsten wire glows white – a simple light source, but 95 % of the energy turns into heat.',
    sims: [
      { titel: 'Filament: temperature, colour and inrush current', beschreibung: 'Set the voltage and switch the lamp off and on again. The cold filament has only one fifteenth of its hot resistance – at switch-on the current shoots up briefly until the filament glows. The colour follows the temperature: dark red, orange, yellowish white. <i>Slow motion 25×.</i>' },
    ],
    abschnitte: {
      aufbau: `
        <p>An incandescent lamp consists of a thin, usually double-coiled <b>tungsten filament</b> carried by two <b>support wires</b>. These lead through a gas-tight pinch in the glass to the <b>base</b> (Edison screw E27/E14, bayonet base BA15s in cars). The <b>glass bulb</b> is evacuated or filled with an inert gas (argon, nitrogen, krypton in expensive lamps) so that the hot tungsten does not burn.</p>
        <p>Tungsten has the highest melting point of all metals (3422 °C). Even so, at around 2500 °C atoms constantly evaporate: the filament becomes thinner at one spot, hotter there – and eventually burns through. The dark deposit on old lamps is condensed tungsten.</p>
        <p>The <b>halogen lamp</b> is a further development: a small amount of bromine or iodine in the small quartz-glass bulb carries evaporated tungsten back onto the filament (<i>halogen cycle</i>). This allows the filament to run hotter – the light is whiter and the efficacy somewhat higher.</p>
        <p>In circuit diagrams a lamp is drawn as a <b>circle with a cross</b> (indicator lamp according to IEC 60617).</p>`,
      funktion: `
        <p>When current flows through the filament, its resistance heats it strongly (P = U · I). A hot body emits <b>thermal radiation</b> – the hotter it is, the more and the shorter the wavelength. At about 800 K (just over 500 °C) it starts to glow <b>dark red</b>, at 1500 K it shines orange, at around 2700 K <b>yellowish white</b>. This temperature is called the <b>colour temperature</b> of the light: incandescent lamps have about 2700 K (“warm white”), halogen lamps 3000 K, daylight about 6500 K.</p>
        <p>The problem: even at 2800 K only a small part of the radiation lies in the visible range; most of it is invisible <b>infrared</b>. On top of that, heat flows away through the gas and the support wires. All in all only about <b>5 %</b> of the electrical power becomes light (in the animation it is a little over 8 % of the power as visible radiation at rated voltage), <b>around 95 % becomes heat</b>. That is why incandescent lamps for general lighting were phased out in the EU step by step from 2009 to 2012.</p>
        <p>The resistance of metals rises with temperature – tungsten is a <b>PTC conductor</b> (like a <a href="#ptc">PTC thermistor</a>, only without the jump). When cold, the filament has only about <b>one tenth to one fifteenth</b> of its operating resistance. At the moment of switch-on an <b>inrush current</b> of 10 to 15 times the rated current therefore flows. After a few milliseconds the filament is hot and the current drops to its rated value.</p>
        <p class="merke">Incandescent lamps usually fail at switch-on: the high inrush current suddenly heats the thinnest spot of the filament. At the same time the lamp regulates itself: if the voltage rises, the resistance rises too – the current grows more slowly than the voltage, the characteristic I(U) is curved.</p>
        <p>The lifetime depends extremely on the voltage: 5 % overvoltage roughly halves it, 5 % undervoltage almost doubles it – but then the light becomes noticeably redder and dimmer.</p>`,
      formeln: `
        <span class="formel">R(T) ≈ R<sub>20</sub> · (T / 293 K)<sup>1.2</sup> &nbsp;&nbsp; (tungsten, rough approximation)</span>
        <span class="formel">R<sub>hot</sub> = U<sub>N</sub>² / P<sub>N</sub> &nbsp;&nbsp; e.g. 12 V, 21 W → 6.9 Ω; cold only ≈ 0.46 Ω</span>
        <span class="formel">I<sub>inrush</sub> = U / R<sub>cold</sub> ≈ 10 … 15 · I<sub>N</sub></span>
        <span class="formel">P<sub>radiation</sub> = ε · σ · A · T⁴ &nbsp;&nbsp; (Stefan–Boltzmann: double the temperature, 16 times the radiation)</span>
        <span class="formel">λ<sub>max</sub> = 2898 µm·K / T &nbsp;&nbsp; (Wien’s law: at 2800 K the maximum is at 1 µm – in the infrared)</span>
        <span class="formel">Luminous efficacy η = Φ / P &nbsp;&nbsp; (luminous flux in lumens per watt)</span>
        <table>
          <tr><th>Lamp</th><th>Power</th><th>Luminous flux</th><th>Efficacy</th><th>Colour temperature</th></tr>
          <tr><td>Incandescent E27, 230 V</td><td>60 W</td><td>≈ 710 lm</td><td>≈ 12 lm/W</td><td>2700 K</td></tr>
          <tr><td>Incandescent E27, 230 V</td><td>100 W</td><td>≈ 1340 lm</td><td>≈ 13 lm/W</td><td>2800 K</td></tr>
          <tr><td>Halogen capsule G4, 12 V</td><td>20 W</td><td>≈ 320 lm</td><td>≈ 16 lm/W</td><td>2800 K</td></tr>
          <tr><td>Car lamp P21W, 12 V</td><td>21 W</td><td>≈ 460 lm</td><td>≈ 22 lm/W</td><td>≈ 3000 K</td></tr>
          <tr><td>LED lamp E27 (comparison)</td><td>8 W</td><td>≈ 800 lm</td><td>≈ 100 … 150 lm/W</td><td>2700 … 6500 K</td></tr>
        </table>
        <p class="klein">Guide values. In the animation: 12 V, 21 W, filament temperature 2800 K at rated voltage, cold resistance 0.46 Ω, slow motion 25×.</p>`,
      anwendungen: `
        <ul>
          <li><b>Formerly</b> the standard lighting at home, in cars and torches – today almost everywhere replaced by LEDs</li>
          <li><b>Indicator and pilot lamps</b> in old equipment, model railways and arcade machines</li>
          <li><b>Halogen lamps</b> in headlights, stage and photo lighting, where a continuous colour spectrum is needed</li>
          <li><b>Heat source</b>: infrared heaters, brooder lamps, oven lamps, once even the “Easy-Bake” toy oven</li>
          <li><b>Current limiting</b>: because its resistance rises with current, a lamp in series protects amplifier outputs or test setups (“light-bulb limiter” when repairing power supplies); in the Wien bridge oscillator it stabilises the amplitude</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#led">LED</a>:</b> the LED produces light directly in the semiconductor instead of via heat and is therefore about ten times more efficient. It does need a series resistor or driver, which the incandescent lamp does not.</li>
          <li><b>With <a href="#ptc">PTC</a> and <a href="#ntc">NTC</a>:</b> the filament itself is a PTC conductor. To tame the inrush current of large halogen installations an NTC thermistor is placed in series – high-resistance when cold, low-resistance when warm.</li>
          <li><b>With <a href="#sicherung">fuse</a>:</b> the inrush surge can blow fast-acting fuses; lamp circuits use time-delay fuses.</li>
          <li><b>With <a href="#transistor">transistor</a> and <a href="#relais">relay</a>:</b> anyone switching a lamp electronically must rate the switch for the inrush current, not just the rated current.</li>
          <li><b>With <a href="#triac">triac</a>:</b> incandescent lamps can be dimmed smoothly with a phase-control dimmer; their light becomes redder. LED lamps need specially “dimmable” electronics for this.</li>
          <li><b>With <a href="#transformator">transformer</a>:</b> 12 V halogen lamps are fed from a transformer or an electronic ballast.</li>
        </ul>`,
    },
  },

glimmlampe: {
    name: 'Neon glow lamp',
    kurz: 'A little neon lamp that strikes at about 90 V and glows orange – a classic in mains indicators and test screwdrivers.',
    sims: [
      { titel: 'Striking, burning, glow at the cathode', beschreibung: 'Choose the type of voltage and set the voltage. With DC you can see the hysteresis: raise it slowly until the lamp strikes at 90 V, then lower it again – it keeps burning down to about 60 V. Only the negative electrode glows. With AC both glow alternately. <i>AC in slow motion 50×.</i>' },
    ],
    abschnitte: {
      aufbau: `
        <p>A glow lamp is a small <b>glass bulb</b> in which two <b>electrodes</b> – usually two parallel wires or small plates of nickel or iron – face each other a few millimetres apart. The bulb is filled with <b>neon</b> (often with a little argon) at low pressure, typically a few tens of millibars. The electrodes are often coated with barium so that they release electrons more easily.</p>
        <p>Well-known types are the tiny <b>NE-2</b> (6 mm diameter, no base, just two wires) and glow lamps with an E10 base. In mains indicator lamps the <b>series resistor</b> is often already built into the base or housing.</p>
        <p>In the circuit symbol the bulb is drawn as a circle with the two electrodes inside; the <b>dot</b> means “gas-filled”.</p>`,
      funktion: `
        <p>There are always a few free electrons in the gas (produced by cosmic rays or natural radioactivity). When a voltage is applied to the electrodes they are accelerated. Above the <b>striking voltage</b> (for neon about 70–100 V, 90 V in the animation) they have enough energy to <b>ionise</b> further neon atoms in collisions: one electron becomes two, four, eight … – an <b>electron avalanche</b>. The positive ions fly to the cathode and knock new electrons out of it there. The discharge now sustains itself: the lamp <b>strikes</b>.</p>
        <p>Once the discharge is burning, a much lower voltage is enough to keep it going: the <b>maintaining voltage</b> of about 55–65 V. So there is a <b>hysteresis</b> between striking and extinguishing: if you raise the voltage slowly the lamp only strikes at 90 V; if you lower it again it keeps burning down to just under 60 V.</p>
        <p>Because the voltage across the burning lamp stays almost constant no matter how much current flows, the current would rise like an avalanche without a limit and destroy the electrodes. A glow lamp therefore <b>always needs a series resistor</b> – on 230 V typically 100 … 220 kΩ, for a current of around 1 mA.</p>
        <p>The light is produced when excited neon atoms fall back to their ground state. It sits as a <b>glow layer</b> close to the <b>negative electrode</b> (cathode), because that is where ionisation is strongest (<i>negative glow</i>). On DC only one electrode glows – this is how you can tell the polarity. On AC the cathode changes 100 times per second; both electrodes glow alternately, to the eye at the same time.</p>
        <p class="merke">Rule of thumb: strikes at ≈ 90 V, burns at ≈ 60 V, glows at the cathode, never without a series resistor. The current is tiny (0.3 … 2 mA), the power is about 0.1 W.</p>`,
      formeln: `
        <span class="formel">Striking: |u| ≥ U<sub>Z</sub> &nbsp;&nbsp; Extinguishing: current falls towards zero, |u| ≈ U<sub>B</sub></span>
        <span class="formel">I = (U − U<sub>B</sub>) / (R<sub>V</sub> + r<sub>d</sub>) &nbsp;&nbsp; (current while burning, r<sub>d</sub> ≈ a few kΩ)</span>
        <span class="formel">R<sub>V</sub> ≈ (U − U<sub>B</sub>) / I &nbsp;&nbsp; e.g. (230 V − 60 V) / 1 mA ≈ 170 kΩ → 150 kΩ … 220 kΩ</span>
        <span class="formel">P<sub>RV</sub> = I<sub>rms</sub>² · R<sub>V</sub> &nbsp;&nbsp; (≈ 0.15 W with 150 kΩ on 230 V – use a resistor rated ≥ 0.25 W with sufficient voltage rating)</span>
        <table>
          <tr><th>Rating</th><th>Meaning</th><th>typical (NE-2)</th></tr>
          <tr><td>U<sub>Z</sub></td><td>striking voltage</td><td>65 … 95 V</td></tr>
          <tr><td>U<sub>B</sub></td><td>maintaining (burning) voltage</td><td>55 … 65 V</td></tr>
          <tr><td>I</td><td>operating current</td><td>0.3 … 1 mA (max. ≈ 2 mA)</td></tr>
          <tr><td>R<sub>V</sub> on 230 V</td><td>series resistor</td><td>100 … 220 kΩ</td></tr>
          <tr><td>Lifetime</td><td>until the brightness has halved</td><td>10,000 … 25,000 h</td></tr>
        </table>
        <p class="klein">Guide values. In the animation: U<sub>Z</sub> = 90 V, U<sub>B</sub> = 60 V, r<sub>d</sub> = 5 kΩ; 50 Hz AC in slow motion 50×.</p>`,
      anwendungen: `
        <ul>
          <li><b>Mains indicator lamp</b> in power strips, switches, cookers and washing machines – with a built-in series resistor directly on 230 V</li>
          <li><b>Test screwdriver</b> (neon phase tester): a screwdriver with a glow lamp and a series resistor of about 1 MΩ. When the tip touches the live conductor and the finger touches the cap, a tiny current flows through the body to earth – the lamp glows.</li>
          <li><b>Voltage indication</b> and polarity testing: if only one electrode glows, DC is present; the glowing one is the negative pole.</li>
          <li><b>Relaxation oscillator</b>: glow lamp in parallel with a capacitor charged through a resistor – it strikes at 90 V, discharges the capacitor down to 60 V and goes out. So it flashes rhythmically.</li>
          <li>Formerly: <b>voltage stabilisers</b> (glow-discharge regulator tubes) in valve equipment and <b>Nixie tubes</b> as digit displays</li>
        </ul>
        <p class="merke"><b>Safety:</b> working on 230 V is life-threatening and belongs in the hands of qualified electricians. A test screwdriver is <b>not a voltage tester</b>: with poor earth contact (rubber soles, wooden ladder) it may not light although voltage is present. Absence of voltage can only be verified with a <b>two-pole voltage tester</b>. Never use a test screwdriver with a cracked handle or a missing series resistor.</p>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#widerstand">resistor</a>:</b> the series resistor is mandatory. The operating point lies where the burning characteristic and the load line cross (see diagram).</li>
          <li><b>With <a href="#kondensator">capacitor</a>:</b> an RC network plus glow lamp makes the simplest flasher or sawtooth generator.</li>
          <li><b>With <a href="#led">LED</a>:</b> modern mains indicators use LEDs with a series resistor and diode or a capacitive dropper. LEDs are brighter; glow lamps are more robust against overvoltage and need no rectification.</li>
          <li><b>With <a href="#diac">diac</a>:</b> both show breakover behaviour with snap-back – striking at a high voltage, burning on at a lower one. In early trigger circuits the glow lamp was the forerunner of the diac.</li>
          <li><b>With <a href="#zdiode">Zener diode</a>:</b> the almost constant maintaining voltage was once used for voltage stabilisation – the Zener diode has taken over this job.</li>
          <li><b>With <a href="#varistor">varistor</a>:</b> gas discharge surge arresters work on the same principle as the glow lamp but only strike at a few hundred volts.</li>
        </ul>`,
    },
  },

roehre: {
    name: 'Vacuum tube (triode)',
    kurz: 'The forerunner of the transistor: a heated cathode emits electrons, a grid controls their way to the anode.',
    sims: [
      { titel: 'Triode as an amplifier: the grid holds the electrons back', beschreibung: 'The heated cathode emits electrons that fly to the positive anode. Make the grid more negative – it repels the electrons, many turn back, the anode current falls. With the audio signal on the grid you can see the amplification: a small swing at the grid, a large (and inverted) one at the anode. <i>Signal greatly slowed down.</i>' },
    ],
    abschnitte: {
      aufbau: `
        <p>A triode is an evacuated <b>glass bulb</b> (vacuum) with three electrodes:</p>
        <ul>
          <li>The <b>cathode</b> – a small nickel tube coated with barium and strontium oxide. Inside it, insulated, sits a <b>heater</b> that brings it to about 800 °C (<i>indirect heating</i>, typically 6.3 V). In very old or battery valves the filament itself glows and is the cathode at the same time (<i>direct heating</i>).</li>
          <li>The <b>grid</b> – a fine wire helix of molybdenum surrounding the cathode at a small distance. The electrons have to pass through its gaps.</li>
          <li>The <b>anode</b> (plate) – a metal sheet that encloses everything and collects the electrons.</li>
        </ul>
        <p>A shiny silvery patch at the top of the bulb is the <b>getter</b>: barium that was evaporated during manufacture and binds remaining gas molecules. If it turns milky white, air has got in and the valve is dead.</p>
        <p>In the circuit symbol the bulb is a circle; the anode is a thick line at the top, the grid a <b>dashed line</b> (it lets electrons through), below it the cathode and, as a small roof, the heater. Double triodes such as the ECC83 contain two such systems in one bulb.</p>`,
      funktion: `
        <p>The hot cathode releases electrons: thermal motion is enough for them to leave the surface – <b>thermionic emission</b> (Edison–Richardson effect). Without heating nothing flows at all. If the anode is positive with respect to the cathode, it pulls the electrons through the vacuum towards itself – the <b>anode current</b> I<sub>a</sub> flows. The other way round (anode negative) no current flows: even the simple two-electrode valve, the <b>diode</b>, is a rectifier.</p>
        <p>The <b>grid</b> sits much closer to the cathode than the anode. If it is made slightly <b>negative</b> (a few volts), it repels the electrons and holds them back: some return to the cathode. Even small changes of the grid voltage change the anode current strongly – more strongly than large changes of the anode voltage. How much more is given by the <b>amplification factor μ</b> (about 17 for the ECC82, about 100 for the ECC83).</p>
        <p>Because the grid stays negative it hardly catches any electrons: practically <b>no grid current</b> flows. So the valve is – like a <a href="#mosfet">MOSFET</a> – <b>controlled by a voltage without drawing power</b>.</p>
        <p class="merke">Amplifier stage: with an <b>anode resistor</b> R<sub>a</sub> the change of current becomes a change of voltage. If the grid voltage rises by 1 V, the anode voltage falls by many volts – the signal comes out amplified and <b>inverted (shifted by 180°)</b>. That is exactly what the animation shows.</p>
        <p><b>History:</b> in 1904 John Ambrose Fleming invented the vacuum diode; in 1906 Lee de Forest put the grid in between (“Audion”); in 1912/13 Robert von Lieben, Alexander Meissner and others built amplifiers and oscillators from it. This was the beginning of electronics: broadcasting, long-distance telephone lines, radar and the first computers (ENIAC, 1945, with around 18,000 valves). From 1947 the <a href="#transistor">transistor</a> gradually replaced the valve – it needs no heating, is tiny, robust and lasts almost for ever.</p>`,
      formeln: `
        <span class="formel">I<sub>a</sub> = K · (U<sub>g</sub> + U<sub>a</sub>/μ)<sup>3/2</sup> &nbsp;&nbsp; (space-charge law after Langmuir and Child)</span>
        <span class="formel">S = ∂I<sub>a</sub>/∂U<sub>g</sub> &nbsp;&nbsp; (transconductance in mA/V) &nbsp;&nbsp;&nbsp; r<sub>a</sub> = ∂U<sub>a</sub>/∂I<sub>a</sub> &nbsp;&nbsp; (internal resistance)</span>
        <span class="formel">μ = S · r<sub>a</sub> &nbsp;&nbsp; (Barkhausen equation)</span>
        <span class="formel">v<sub>u</sub> = −μ · R<sub>a</sub> / (R<sub>a</sub> + r<sub>a</sub>) &nbsp;&nbsp; (voltage gain of the common-cathode stage)</span>
        <table>
          <tr><th>Valve</th><th>Type</th><th>μ</th><th>S</th><th>r<sub>a</sub></th><th>Heater</th></tr>
          <tr><td>ECC83 / 12AX7</td><td>double triode</td><td>100</td><td>1.6 mA/V</td><td>62 kΩ</td><td>6.3 V / 0.3 A</td></tr>
          <tr><td>ECC82 / 12AU7</td><td>double triode</td><td>17</td><td>2.2 mA/V</td><td>7.7 kΩ</td><td>6.3 V / 0.3 A</td></tr>
          <tr><td>ECC81 / 12AT7</td><td>double triode (RF)</td><td>60</td><td>5.5 mA/V</td><td>11 kΩ</td><td>6.3 V / 0.3 A</td></tr>
          <tr><td>EL84 / 6BQ5</td><td>output pentode</td><td>–</td><td>11 mA/V</td><td>40 kΩ</td><td>6.3 V / 0.76 A</td></tr>
          <tr><td>300B</td><td>power triode, directly heated</td><td>3.9</td><td>5.5 mA/V</td><td>0.7 kΩ</td><td>5 V / 1.2 A</td></tr>
        </table>
        <p class="klein">Guide values from data sheets. In the animation: μ = 17, K = 0.68 mA/V<sup>3/2</sup> (similar to the ECC82), R<sub>a</sub> = 10 kΩ, heater 6.3 V; the audio signal runs greatly slowed down at 1 Hz.</p>`,
      anwendungen: `
        <ul>
          <li><b>Guitar amplifiers</b>: overdriven valve stages distort “softly” and with many even-order harmonics – the coveted warm sound. ECC83 in the preamp, EL84 or 6L6 in the power stage are still standard today.</li>
          <li><b>Hi-fi amplifiers</b> for enthusiasts, studio microphone preamps and compressors</li>
          <li><b>Valve radio</b> and early television: every stage – RF amplifier, mixer, oscillator, demodulator, output stage – was a valve. A “magic eye” showed the station tuning.</li>
          <li><b>High power at high frequencies</b>: broadcast transmitters, the magnetron in the microwave oven, klystron and travelling-wave tube in satellites and radar – here the valve is still irreplaceable.</li>
          <li><b>Picture tube</b> (cathode-ray tube) in old TVs and oscilloscopes, <b>X-ray tube</b> in medicine – also hot cathodes in a vacuum</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#transistor">transistor</a>:</b> the transistor took over the job of the valve: base ≈ grid, collector ≈ anode, emitter ≈ cathode. However, it is controlled by a current and needs only a few volts instead of 100–300 V.</li>
          <li><b>With <a href="#jfet">JFET</a> and <a href="#mosfet">MOSFET</a>:</b> field-effect transistors resemble the valve most closely – voltage-controlled, high input resistance; like the triode, a JFET needs a negative control voltage.</li>
          <li><b>With <a href="#transformator">transformer</a>:</b> the anode voltage of 250 V comes from a mains transformer with rectifier; the output stage needs an output transformer because the valve has a high impedance and the <a href="#lautsprecher">loudspeaker</a> only 4–8 Ω.</li>
          <li><b>With <a href="#kondensator">capacitor</a>:</b> coupling capacitors separate the high anode DC voltage from the next grid; electrolytic capacitors (often 450 V) smooth the anode supply.</li>
          <li><b>With <a href="#widerstand">resistor</a>:</b> the anode resistor sets the gain; a cathode resistor produces the negative grid bias automatically (like self-biasing with the JFET).</li>
          <li><b>With <a href="#opv">operational amplifier</a>:</b> the first operational amplifiers (around 1940–1960) were built from valves. Their name dates from this time: they carried out mathematical operations in analogue computers.</li>
        </ul>
        <p class="merke"><b>Safety:</b> valve equipment works with 250–500 V DC, and the smoothing capacitors often stay charged for minutes after switching off. Open and repair only with expert knowledge.</p>`,
    },
  },

netzteil: {
    name: 'Power supply',
    kurz: 'Turns the mains voltage into a small, stable DC voltage: transformer, rectifier, smoothing capacitor and regulator in a row.',
    sims: [{ titel: 'From the mains to a stable DC voltage', beschreibung: 'All four stages in one circuit, each with its own time diagram below. Increase the load current or reduce the smoothing capacitor and watch the ripple grow – until its lowest point slips below the 7 V dropout limit and the output dips. The diodes only light up while they are recharging the capacitor. <i>Slow motion 25×.</i>' }],
    abschnitte: {
      aufbau: `
        <p>A <b>power supply</b> (power supply unit, PSU) feeds a circuit from the wall socket. Almost all electronics need a <b>small, steady DC voltage</b> – 5 V for a <a href="#mikrocontroller">microcontroller</a>, 12 V for a relay – but the socket delivers 230 V AC at 50 Hz. The classic <b>transformer power supply</b> (also called a linear power supply) does the job in four stages that you can recognise on any circuit board:</p>
        <ol>
          <li><b><a href="#transformator">Transformer</a></b>: steps the mains voltage down to a small AC voltage (here 230 V AC → 12 V AC) and isolates the circuit <b>galvanically</b> from the mains – there is no conductive connection to the socket, only a magnetic one.</li>
          <li><b><a href="#brueckengleichrichter">Bridge rectifier</a></b>: four <a href="#diode">diodes</a> flip the negative half-waves upwards. What comes out is a series of positive “humps” – a pulsating DC voltage.</li>
          <li><b>Smoothing capacitor</b> (a large <a href="#elko">electrolytic capacitor</a>, also called a reservoir capacitor): charges up at the peaks and bridges the troughs. What remains is a DC voltage with a small sawtooth fluctuation, the <b>ripple</b>.</li>
          <li><b><a href="#spannungsregler">Voltage regulator</a></b> (e.g. 7805): irons out the ripple and supplies exactly 5 V regardless of load and mains fluctuations. Small capacitors at its input and output stop it from oscillating.</li>
        </ol>
        <p>On top of that come a <a href="#sicherung">fuse</a> on the mains side, often a <a href="#varistor">varistor</a> against voltage spikes and an LED as a power indicator.</p>`,
      funktion: `
        <p><b>Stage 1 – transformer:</b> 230 V RMS (peak 325 V) becomes 12 V RMS, i.e. a peak of 12 V · √2 ≈ 17 V. The rating plate value applies at rated load; with no load a small transformer often delivers 10 to 20 % more.</p>
        <p><b>Stage 2 – rectifier:</b> in each half-wave two diagonally opposite diodes conduct. Because the current always flows through two diodes, about 1.4 V is lost – the humps reach around 15.6 V. They arrive at 100 Hz, twice as often as the mains frequency.</p>
        <p><b>Stage 3 – smoothing capacitor:</b> only very briefly at each peak, while the hump voltage is higher than the capacitor voltage, do the diodes conduct and top up the capacitor. For the rest of the time the capacitor alone supplies the current and slowly discharges. The larger the load current and the smaller the capacitor, the further the voltage sinks before the next peak: the ripple grows. Because all the charge has to flow back in during these short moments, the <b>charging current peaks</b> in the diodes are many times the load current.</p>
        <p><b>Stage 4 – regulator:</b> the 7805 holds its output at 5 V as long as its input is at least about 2 V higher (dropout). So the ripple does not bother it – <b>as long as the lowest trough of the capacitor voltage stays above 7 V</b>. If it slips below that, the regulator can no longer regulate: at 100 Hz the output briefly dips, the device hums or the microcontroller resets.</p>
        <p class="merke">Design rule: the <b>lowest point</b> of the voltage across the smoothing capacitor must stay above U<sub>out</sub> + U<sub>dropout</sub> – even with low mains voltage (−10 %) and the largest load current. This gives the size of the capacitor: C ≥ I / (100 Hz · ΔU).</p>
        <p><b>Compared with a switched-mode power supply:</b> today most power supplies – phone chargers, PC power supplies, USB plug-in adapters – are <a href="#schaltregler">switched-mode power supplies</a>. They rectify the mains voltage <i>first</i> (≈ 325 V DC), then chop it with a <a href="#mosfet">MOSFET</a> at 50 to 500 kHz and transfer it through a tiny ferrite transformer. Because the transformer can be smaller the higher the frequency, a 60 W switched-mode supply weighs only around 150 g instead of over a kilogram. Regulation runs through a <a href="#tl431">TL431</a> and an <a href="#optokoppler">optocoupler</a>, and the efficiency is 85 to 95 % instead of 40 to 60 %. The price: they are more complex, generate high-frequency interference and have ripple in the kilohertz range. For sensitive audio and measurement equipment the transformer power supply is therefore still popular today.</p>`,
      formeln: `
        <span class="formel">Û<sub>2</sub> = U<sub>2,rms</sub> · √2 &nbsp;&nbsp; (12 V AC → 17.0 V peak)</span>
        <span class="formel">U<sub>C,max</sub> ≈ Û<sub>2</sub> − 2 · U<sub>F</sub> ≈ 17.0 V − 1.4 V = 15.6 V</span>
        <span class="formel">ΔU<sub>ripple</sub> ≈ I<sub>load</sub> / (2 · f<sub>mains</sub> · C) = I<sub>load</sub> / (100 Hz · C)</span>
        <span class="formel">U<sub>C,min</sub> = U<sub>C,max</sub> − ΔU<sub>ripple</sub> ≥ U<sub>out</sub> + U<sub>dropout</sub> = 7 V</span>
        <span class="formel">C<sub>min</sub> = I<sub>load</sub> / (100 Hz · (U<sub>C,max</sub> − 7 V))</span>
        <span class="formel">P<sub>regulator</sub> ≈ (U<sub>C,mean</sub> − U<sub>out</sub>) · I<sub>load</sub> &nbsp;&nbsp; η ≈ U<sub>out</sub> / U<sub>C,mean</sub></span>
        <p>Example: 1 A load current, U<sub>C,max</sub> = 15.6 V → C<sub>min</sub> = 1 A / (100 Hz · 8.6 V) ≈ 1160 µF. With a margin for low mains voltage and capacitor tolerance (−20 %) you choose 2200 µF.</p>
        <table>
          <tr><th>Stage</th><th>Typical part (5 V / 1 A)</th><th>What matters</th></tr>
          <tr><td>Transformer</td><td>230 V / 12 V, 18 VA, e.g. Block VB 18/1/12</td><td>Power ≈ 1.5 … 1.8 × the DC power because of the charging current peaks</td></tr>
          <tr><td>Rectifier</td><td>B80C1500 or 4 × 1N4007</td><td>Reverse voltage ≥ 1.5 × Û<sub>2</sub>, surge current at switch-on</td></tr>
          <tr><td>Smoothing capacitor</td><td>2200 µF / 25 V (electrolytic)</td><td>Voltage rating &gt; no-load voltage, ripple current rating</td></tr>
          <tr><td>Regulator</td><td>7805 in TO‑220 with heat sink</td><td>Dropout 2 V, power dissipation ≈ 6 … 8 W at 1 A</td></tr>
          <tr><td>Small capacitors</td><td>330 nF at the input, 100 nF … 10 µF at the output</td><td>right at the regulator pins</td></tr>
        </table>
        <table>
          <tr><th>Comparison</th><th>Transformer supply 5 V / 1 A</th><th>Switched-mode supply 5 V / 1 A</th></tr>
          <tr><td>Efficiency</td><td>≈ 35 … 50 %</td><td>≈ 80 … 90 %</td></tr>
          <tr><td>No-load loss</td><td>≈ 1 … 2 W (transformer)</td><td>&lt; 0.1 W</td></tr>
          <tr><td>Weight</td><td>≈ 400 g</td><td>≈ 50 g</td></tr>
          <tr><td>Output ripple</td><td>≈ 1 mV, 100 Hz</td><td>≈ 20 … 50 mV, 50 … 200 kHz</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: ideal diodes with 1.4 V together, no internal resistance in the transformer, 7805 with 2 V dropout and 5 mA quiescent current; the load is a resistor that draws the set current at 5 V. Slow motion 25×.</p>`,
      anwendungen: `
        <ul>
          <li><b>Bench power supplies</b> and audio amplifiers, where low noise matters more than weight and efficiency</li>
          <li><b>Plug-in power supplies</b> of the older kind (the heavy “brick” at the socket) – today replaced almost everywhere by switched-mode supplies</li>
          <li><b>Supplying controls</b> in heating systems, washing machines and industrial plants: robust, simple, low interference</li>
          <li><b>Hobby and teaching circuits</b>: every stage can be measured and understood on its own</li>
          <li><b>Post-regulation</b>: even behind switched-mode supplies there is often a linear regulator that filters out the high-frequency ripple for analogue sections</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#transformator">transformer</a>:</b> it sets the voltage level and provides the safety (galvanic isolation). If its voltage is too low, there is not enough for the regulator plus dropout; if it is too high, the regulator burns off an unnecessary amount.</li>
          <li><b>With <a href="#brueckengleichrichter">bridge rectifier</a>:</b> uses both half-waves and so doubles the ripple frequency to 100 Hz – the smoothing capacitor can be half the size it would need with a single diode.</li>
          <li><b>With <a href="#elko">electrolytic capacitor</a>:</b> the smoothing capacitor decides the ripple. Too small: dropout and hum. Too large: a huge inrush current peak for the diodes and the fuse.</li>
          <li><b>With <a href="#spannungsregler">voltage regulator</a>:</b> suppresses the ripple by a factor of 1000 or more (≈ 60 … 70 dB), but needs 2 V of headroom and a heat sink.</li>
          <li><b>With <a href="#ntc">NTC</a> and <a href="#sicherung">fuse</a>:</b> an NTC as an inrush current limiter tames the charging surge, and a slow-blow fuse survives it.</li>
          <li><b>With <a href="#schaltregler">switching regulator</a>:</b> replacing the 7805 with a switching regulator raises the efficiency considerably; the complete switched-mode power supply goes one step further and also saves the heavy transformer.</li>
        </ul>`,
    },
  },

konstantstrom: {
    name: 'Constant current source',
    kurz: 'Always delivers the same current, however large the load – the voltage adjusts itself to suit.',
    sims: [{ titel: 'The same current for every load', beschreibung: 'Choose the circuit and change the load resistance. The current stays fixed; only the voltage across the load adapts – until the supply voltage is no longer enough. For comparison, the dashed curve shows a plain series resistor on the same voltage.' }],
    abschnitte: {
      aufbau: `
        <p>A <b>constant current source</b> is the counterpart of the familiar voltage source: a battery or a <a href="#spannungsregler">voltage regulator</a> holds the <i>voltage</i> fixed, and the current follows from the load. A current source holds the <b>current</b> fixed, and the voltage follows from the load. Its symbol is a circle whose line lies <b>across</b> the wire (in the voltage source it lies along it); an arrow beside it shows the direction of the current.</p>
        <p>An ideal current source does not exist – with an infinitely large load it would have to deliver an infinitely high voltage. It is always built as a <b>control circuit</b> made of three parts:</p>
        <ul>
          <li>a <b>sense resistor</b> R<sub>S</sub> (shunt), across which the current produces a small voltage,</li>
          <li>a <b>reference voltage</b> that this is compared with (a bandgap in the <a href="#spannungsregler">LM317</a>, a <a href="#zdiode">Zener diode</a> or two <a href="#diode">diodes</a>),</li>
          <li>a <b>control element</b> that adjusts the current like a variable resistor – a <a href="#transistor">transistor</a> or the series transistor inside the regulator IC.</li>
        </ul>
        <p>The simplest form is the <b>LM317 with a single resistor</b> between OUT and ADJ. Just as common is the <b>transistor with base bias</b>: a Zener diode or two forward-biased diodes hold the base fixed, and the emitter resistor sets the current. For LEDs there are ready-made driver ICs, and for very small currents the JFET with gate and source connected (current regulator diode).</p>`,
      funktion: `
        <p><b>LM317:</b> the regulator stubbornly holds <b>1.25 V</b> between its output OUT and the adjust pin ADJ. If only the resistor R<sub>S</sub> sits between them, the current through it is I = 1.25 V / R<sub>S</sub> – and because only about 50 µA comes out of ADJ, exactly this current also flows through the load below. If the load gets larger, the voltage across it rises; the regulator releases more voltage until the current is right again.</p>
        <p><b>Transistor with Zener diode:</b> the Zener diode holds the base at 3.3 V. The emitter always sits one base-emitter voltage (≈ 0.65 V) lower, i.e. at 2.65 V – and it does so across the emitter resistor R<sub>S</sub>. That fixes the emitter current: I = 2.65 V / R<sub>S</sub>. The collector current is practically the same and flows through the load in the collector branch, whatever its size. With <b>two diodes</b> instead of the Zener diode, only about 0.65 V is left across R<sub>S</sub>: that saves voltage, and because the diodes and the base-emitter junction drift with temperature in the same way, the current stays remarkably stable.</p>
        <p class="merke">A current source only holds the current as long as it has <b>voltage to spare</b>. The load voltage I · R<sub>L</sub> plus what the control element and the sense resistor need must be smaller than the supply voltage. This limit is called the <b>compliance range</b> or <i>compliance voltage</i>. Beyond it the current source turns into an ordinary resistor – the current falls.</p>
        <p>Within the compliance range the source behaves like a <b>very large internal resistance</b>: a change of voltage across the load hardly changes the current. Good current sources reach dynamic internal resistances of several megohms. Whatever voltage the load does not need is burnt off by the control element – just as in a linear regulator.</p>`,
      formeln: `
        <span class="formel">LM317: &nbsp; I = 1.25 V / R<sub>S</sub> + I<sub>ADJ</sub> &nbsp;&nbsp; (I<sub>ADJ</sub> ≈ 50 µA)</span>
        <span class="formel">Transistor with Zener diode: &nbsp; I ≈ (U<sub>Z</sub> − U<sub>BE</sub>) / R<sub>S</sub></span>
        <span class="formel">Transistor with two diodes: &nbsp; I ≈ (2 · U<sub>F</sub> − U<sub>BE</sub>) / R<sub>S</sub> ≈ 0.65 V / R<sub>S</sub></span>
        <span class="formel">R<sub>L,max</sub> = (U<sub>B</sub> − U<sub>rest</sub> − I · R<sub>S</sub>) / I &nbsp;&nbsp; (U<sub>rest</sub> ≈ 1.75 V for the LM317, ≈ 0.2 V for the transistor)</span>
        <span class="formel">P<sub>control element</sub> = (U<sub>B</sub> − I · R<sub>L</sub> − I · R<sub>S</sub>) · I</span>
        <table>
          <tr><th>Design</th><th>Current range</th><th>Voltage needed</th><th>Typical values</th></tr>
          <tr><td>LM317 + 1 resistor</td><td>10 mA … 1.5 A</td><td>≈ 3 V (1.25 V across R<sub>S</sub> + dropout)</td><td>R<sub>S</sub> = 62 Ω → 20 mA; 1.2 Ω → 1 A</td></tr>
          <tr><td>BC547 + Zener diode 3.3 V</td><td>1 … 100 mA</td><td>≈ 2.9 V</td><td>R<sub>S</sub> = 130 Ω → 20 mA</td></tr>
          <tr><td>BC547 + 2 × 1N4148</td><td>0.1 … 50 mA</td><td>≈ 0.9 V</td><td>R<sub>S</sub> = 33 Ω → 20 mA</td></tr>
          <tr><td>Current regulator diode (JFET), e.g. E‑452</td><td>0.1 … 18 mA fixed</td><td>≈ 0.5 … 4.6 V (E‑452: 3.7 V)</td><td>up to 100 V</td></tr>
          <tr><td>LED driver IC, e.g. PT4115</td><td>up to 1.2 A</td><td>≈ 1 V</td><td>switching regulator, efficiency ≈ 95 %</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: LM317 with a 1.25 V reference and 1.75 V minimum headroom; transistor with U<sub>BE</sub> = 0.65 V, U<sub>CE,sat</sub> = 0.2 V, Zener diode 3.3 V, base resistor 2.2 kΩ; base and ADJ currents neglected.</p>`,
      anwendungen: `
        <ul>
          <li><b>LED drivers</b>: the brightness of an <a href="#led">LED</a> depends on the current, not the voltage. A current source keeps it equally bright even when the supply fluctuates, and drives several LEDs in series without series resistors</li>
          <li><b>Charging batteries</b>: chargers first charge at constant current (CC) and switch to constant voltage (CV) only shortly before the end – the CC/CV method for lithium batteries</li>
          <li><b>Bench power supplies</b> with current limiting: the set current is never exceeded, and a short circuit does no harm</li>
          <li><b>Measurement</b>: a known current through a Pt100 or an <a href="#ntc">NTC</a> makes the resistance directly measurable as a voltage; four-wire measurement works the same way</li>
          <li><b>Inside ICs</b>: current sources and current mirrors set the operating points in every <a href="#opv">operational amplifier</a></li>
          <li><b>Electroplating and electrolysis</b>: the amount deposited depends only on current and time</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#led">LED</a>:</b> the forward voltage of an LED varies from one specimen to the next and falls as it warms up. On a voltage source the current would therefore run away; on a current source it stays fixed.</li>
          <li><b>With <a href="#spannungsregler">voltage regulator</a>:</b> the same LM317 becomes a current source or a voltage source – it only depends on where the load is connected.</li>
          <li><b>With <a href="#zdiode">Zener diode</a> and <a href="#transistor">transistor</a>:</b> the Zener diode provides the reference, the transistor acts as the control element; together they make the simplest discrete current source.</li>
          <li><b>With <a href="#kondensator">capacitor</a>:</b> a capacitor charged with a constant current charges <i>linearly</i> (U = I · t / C) – this is how clean triangle and sawtooth voltages are made, for example in a <a href="#funktionsgenerator">function generator</a>.</li>
          <li><b>With <a href="#schaltregler">switching regulator</a>:</b> for large LED currents one works in switched mode so that the excess voltage is not burnt off as heat.</li>
          <li><b>With <a href="#mosfet">MOSFET</a> and <a href="#opv">op-amp</a>:</b> an op-amp that compares the voltage across the shunt with a reference and drives a MOSFET makes a very accurate current source for high currents – for example as an electronic load.</li>
        </ul>`,
    },
  },

funktionsgenerator: {
    name: 'Function generator',
    kurz: 'Produces sine, square, triangle or sawtooth waves at the push of a button – with adjustable frequency, amplitude and DC offset.',
    sims: [{ titel: 'Generating signals and reading them on the oscilloscope', beschreibung: 'Choose the waveform, frequency, amplitude and offset; for the square wave also the duty cycle. The screen shows the signal like an oscilloscope: count the divisions and multiply by V/div or ms/div. With the 50 Ω termination the voltage is halved.' }],
    abschnitte: {
      aufbau: `
        <p>A <b>function generator</b> is a test instrument that supplies <b>test signals</b>: periodic voltages with a precisely adjustable waveform, frequency, amplitude and DC offset. It is the counterpart of the oscilloscope – one generates signals, the other displays them. Typical controls:</p>
        <ul>
          <li><b>Waveform</b>: sine, square, triangle, sawtooth (ramp), and on modern instruments also pulse, noise and freely drawn curves (<i>arbitrary</i>)</li>
          <li><b>Frequency</b>: from fractions of a hertz up to several tens of megahertz</li>
          <li><b>Amplitude</b>: usually given as a peak-to-peak value (V<sub>pp</sub>)</li>
          <li><b>Offset</b>: a DC component that shifts the whole curve up or down</li>
          <li><b>Duty cycle</b> for the square wave: the fraction of the period during which the signal is “high”</li>
          <li><b>Output</b>: a BNC socket with an internal resistance of <b>50 Ω</b>, often with a sync or trigger output as well</li>
        </ul>
        <p>Older instruments built the signal in analogue fashion: a capacitor is charged and discharged by a <a href="#konstantstrom">constant current source</a> (triangle), a <a href="#opv">comparator</a> turns this into the square wave, and a diode network rounds the triangle into a sine (XR2206 or ICL8038 chips). Today almost all instruments work digitally on the <b>DDS principle</b>.</p>`,
      funktion: `
        <p><b>DDS – direct digital synthesis:</b> a crystal clock (e.g. 125 MHz) drives a <b>phase accumulator</b>, a register to which a number M (the frequency word) is added on every clock cycle. When it overflows, a new period begins. The upper part of the register points into a <b>table</b> holding one period of the waveform; the value read goes to a fast <b>D/A converter</b>, and a low-pass filter smooths the steps. Because only the number M determines how fast the phase goes round, the frequency can be adjusted in tiny steps and without jumps – with the accuracy of the <a href="#quarz">crystal</a>.</p>
        <p><b>Output stage:</b> an amplifier sets the amplitude, an added DC component the offset. Behind it sits a resistor of <b>50 Ω</b>. It matches the generator to 50 Ω coaxial cable so that no reflections occur at the cable end, and it protects the output in case of a short circuit.</p>
        <p class="merke">A generator with 50 Ω internal resistance forms a <b>voltage divider</b> with the load. A high-impedance input (oscilloscope: 1 MΩ) receives the full open-circuit voltage, a 50 Ω termination only <b>half</b> of it. Many instruments can therefore be set to “High Z” or “50 Ω load” and convert the display accordingly – if the setting does not match the circuit, you measure double or half.</p>
        <p><b>The waveforms</b> each have their purpose: the <b>sine</b> contains only a single frequency and is suited to frequency responses of filters and amplifiers. The <b>square wave</b> contains many harmonics; its edges show how fast a circuit reacts and whether it overshoots. <b>Triangle</b> and <b>sawtooth</b> rise evenly – ideal for sweeping through characteristic curves or making distortion visible.</p>`,
      formeln: `
        <span class="formel">T = 1 / f &nbsp;&nbsp;&nbsp; U<sub>pp</sub> = 2 · Û</span>
        <span class="formel">U<sub>rms</sub>: &nbsp; sine Û / √2 &nbsp;·&nbsp; square (50 %) Û &nbsp;·&nbsp; triangle and sawtooth Û / √3 &nbsp; (without offset)</span>
        <span class="formel">Square wave with duty cycle D: &nbsp; mean = U<sub>offset</sub> + Û · (2D − 1)</span>
        <span class="formel">U<sub>load</sub> = U<sub>0</sub> · R<sub>L</sub> / (R<sub>L</sub> + 50 Ω) &nbsp;&nbsp; (into 50 Ω: half)</span>
        <span class="formel">DDS: &nbsp; f<sub>out</sub> = M · f<sub>clock</sub> / 2<sup>N</sup> &nbsp;&nbsp; resolution Δf = f<sub>clock</sub> / 2<sup>N</sup></span>
        <span class="formel">Oscilloscope: &nbsp; U = vertical divisions · V/div &nbsp;&nbsp; t = horizontal divisions · s/div</span>
        <p>DDS example: 125 MHz clock, 32-bit accumulator → Δf = 125 MHz / 2<sup>32</sup> ≈ 0.03 Hz. For 1 kHz you need M = 1000 Hz · 2<sup>32</sup> / 125 MHz ≈ 34 360.</p>
        <table>
          <tr><th>Rating</th><th>XR2206 (analogue)</th><th>AD9833 (DDS chip)</th><th>Bench DDS generator</th></tr>
          <tr><td>Frequency range</td><td>0.01 Hz … 1 MHz</td><td>0 … 12.5 MHz</td><td>1 µHz … 30 MHz (sine)</td></tr>
          <tr><td>Waveforms</td><td>sine, triangle, square</td><td>sine, triangle, square</td><td>plus sawtooth, pulse, noise, arbitrary</td></tr>
          <tr><td>Frequency resolution</td><td>continuous (pot)</td><td>0.1 Hz with a 25 MHz clock</td><td>1 µHz</td></tr>
          <tr><td>Output voltage</td><td>≈ 3 V<sub>pp</sub></td><td>0.6 V<sub>pp</sub></td><td>1 mV … 10 V<sub>pp</sub> into 50 Ω (20 V<sub>pp</sub> open circuit)</td></tr>
          <tr><td>Sine distortion</td><td>≈ 0.5 %</td><td>≈ 0.1 % after the filter</td><td>&lt; 0.1 %</td></tr>
          <tr><td>Output resistance</td><td>≈ 600 Ω</td><td>200 Ω (internal)</td><td>50 Ω</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: ideal source with 50 Ω internal resistance, at most ±10 V open-circuit voltage (clipped above that), oscilloscope input 1 MΩ.</p>`,
      anwendungen: `
        <ul>
          <li><b>Measuring frequency response</b>: feed a sine into a filter or amplifier and read on the oscilloscope how much gets through at each frequency</li>
          <li><b>Checking the step response</b>: a square wave shows rise time, overshoot and ringing of a circuit</li>
          <li><b>Simulating clock signals</b>: a square wave with a suitable duty cycle as a stand-in for a <a href="#mikrocontroller">microcontroller</a> or <a href="#ne555">NE555</a> clock, for example for <a href="#zaehler">counters</a> and <a href="#flipflop">flip-flops</a></li>
          <li><b>Imitating sensors</b>: with offset and a triangle you can fake a slowly changing reading, e.g. for an <a href="#adwandler">A/D converter</a></li>
          <li><b>Audio</b>: testing loudspeakers, microphones and <a href="#audioverstaerker">amplifiers</a> with sine tones</li>
          <li><b>Training</b>: together with the oscilloscope the most important instrument on the lab bench</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With the oscilloscope:</b> the generator supplies, the oscilloscope displays. V/div and s/div must suit the signal; the trigger makes every sweep start at the same point of the period so that the picture stands still.</li>
          <li><b>With <a href="#widerstand">resistor</a> (termination):</b> a 50 Ω termination halves the voltage but prevents reflections on long cables – indispensable at high frequencies and with steep edges.</li>
          <li><b>With <a href="#kondensator">capacitor</a>:</b> a coupling capacitor removes the offset; together with a resistor it forms a high-pass filter that “differentiates” a square wave into spikes.</li>
          <li><b>With <a href="#opv">op-amp</a>:</b> integrators, comparators and Schmitt triggers built from operational amplifiers are the building blocks of the analogue function generator.</li>
          <li><b>With <a href="#quarz">crystal</a>:</b> in a DDS generator the crystal oscillator determines the accuracy of the frequency.</li>
          <li><b>With <a href="#led">LED</a> and <a href="#lautsprecher">loudspeaker</a>:</b> a slow square wave makes an LED blink, a sine in the audible range makes the tone – because of the 50 Ω and the low power, both usually need an amplifier.</li>
        </ul>`,
    },
  },

batterie: {
    name: 'Battery and rechargeable battery',
    kurz: 'Turns chemical energy into electrical energy – with a voltage, a capacity and an internal resistance that costs voltage under load.',
    sims: [
      { titel: 'Internal resistance, terminal voltage and discharge curve', beschreibung: 'Choose the cell chemistry, the load resistance and the state of charge. On the left you see the cell in cross-section: electrons leave the anode via the negative terminal, ions travel inside through the separator. On the right the equivalent circuit: the larger the current, the more voltage is lost across the internal resistance R_i. Below, the discharge curve – without load (dashed) and with load.' },
    ],
    abschnitte: {
      aufbau: `
        <p>The smallest unit is the <b>galvanic cell</b>. Strictly speaking, a “battery” is several cells connected together – in everyday language a single cell is called that too. Every cell consists of the same four parts:</p>
        <ul>
          <li><b>Anode</b> – the <b>negative terminal</b> during discharge. Here a substance is <i>oxidised</i>, i.e. it gives off electrons (zinc, metal hydride, lithium in graphite, lead).</li>
          <li><b>Cathode</b> – the <b>positive terminal</b> during discharge. Here a substance is <i>reduced</i>, i.e. it takes up electrons (manganese dioxide, nickel oxyhydroxide, lithium metal oxide, lead dioxide).</li>
          <li><b>Electrolyte</b> – a conductive liquid, gel or paste in which <b>ions</b> can move, but electrons cannot.</li>
          <li><b>Separator</b> – a porous separating layer (paper, plastic fleece). It lets ions through but stops anode and cathode from touching and short-circuiting the cell internally.</li>
        </ul>
        <p>On top of that there are the <b>casing</b>, the <b>current collectors</b> (metal foils or pins that connect the electrodes to the terminals) and, in rechargeable batteries, often a <b>safety vent</b>. In round cells (AA, 18650) the layers are wound up or nested inside each other; in pouch cells they are stacked.</p>
        <p><b>Primary cells</b> (batteries in the narrow sense, e.g. alkaline, lithium coin cell) can only be discharged once – their reaction cannot be reversed cleanly. <b>Secondary cells</b> (accumulators or rechargeable batteries: NiMH, Li-ion, lead-acid) can be recharged: an external current drives the reaction backwards.</p>
        <table>
          <tr><th>Cell chemistry</th><th>Nominal voltage</th><th>Type</th><th>Feature</th></tr>
          <tr><td>Alkaline (Zn/MnO₂)</td><td>1.5 V</td><td>primary</td><td>cheap, long shelf life, voltage falls steadily</td></tr>
          <tr><td>Lithium (Li/MnO₂, CR2032)</td><td>3 V</td><td>primary</td><td>coin cell, very low self-discharge</td></tr>
          <tr><td>NiMH</td><td>1.2 V</td><td>secondary</td><td>replacement for AA/AAA, very flat discharge curve</td></tr>
          <tr><td>Li-ion (e.g. NMC, LiCoO₂)</td><td>3.6 … 3.7 V</td><td>secondary</td><td>high energy density, needs a protection circuit</td></tr>
          <tr><td>LiFePO₄</td><td>3.2 V</td><td>secondary</td><td>safer, very long cycle life</td></tr>
          <tr><td>Lead-acid (Pb/PbO₂)</td><td>2 V per cell</td><td>secondary</td><td>heavy, cheap, high currents (car battery: 6 cells = 12 V)</td></tr>
        </table>`,
      funktion: `
        <p>Every electrode material has its own tendency to give off electrons. The <b>difference</b> between these tendencies at anode and cathode is the cell voltage – so it depends only on the <b>chemistry</b>, not on the size of the cell. An alkaline AA cell and an alkaline D cell both deliver 1.5 V; the big one just stores more charge.</p>
        <p>During discharge two currents flow at the same time and together form a closed loop:</p>
        <ul>
          <li><b>Outside</b>, <b>electrons</b> flow from the anode (−) through the load to the cathode (+). The conventional current direction is the other way round: from plus to minus.</li>
          <li><b>Inside</b>, <b>ions</b> travel through the electrolyte and the separator and balance the charge – positive ions (Li⁺, H⁺) to the cathode, negative ions (OH⁻) to the anode. Without this internal ion current the external electron current would stop immediately.</li>
        </ul>
        <p>If the external circuit is opened, the reaction stops; the cell then shows its <b>open-circuit voltage U₀</b>. When a rechargeable battery is charged, a charger with a higher voltage pushes the current through in the opposite direction and reverses the reaction.</p>
        <p><b>Internal resistance.</b> Ions do not move through the electrolyte without friction, and there are contact resistances at the electrodes and collectors as well. In the <b>equivalent circuit</b> this is summarised as an ideal voltage source U₀ with a resistor R<sub>i</sub> in series. When current flows, the voltage I·R<sub>i</sub> drops across R<sub>i</sub>, and only the <b>terminal voltage</b> U<sub>T</sub> = U₀ − I·R<sub>i</sub> remains at the terminals. The lost power I²·R<sub>i</sub> heats the cell. Towards the end of the discharge and in the cold, R<sub>i</sub> rises noticeably.</p>
        <p class="merke">The voltage of a cell depends on its chemistry, its capacity on the amount of active material. Under load the terminal voltage drops by I·R<sub>i</sub> – that is why a weak battery collapses exactly when a lot of current is needed.</p>
        <p><b>Capacity</b> is the charge a cell can deliver until it reaches its <b>end-of-discharge voltage</b>, given in ampere-hours (Ah) or milliampere-hours (mAh). 2000 mAh means: 2000 mA for one hour or 200 mA for ten hours. At high currents the usable capacity is smaller, because the terminal voltage reaches the cut-off voltage earlier. The stored <b>energy</b> in watt-hours is capacity times nominal voltage.</p>
        <p><b>Series and parallel connection.</b> In <b>series</b> the voltages add up (four AA cells give 6 V), the capacity in mAh stays the same, and the internal resistances add up as well. In <b>parallel</b> the capacities and the possible currents add up, the voltage stays the same, and the internal resistance falls. Battery packs are described like this: “3S2P” means three cells in series, two such strings in parallel – for Li-ion that is 11.1 V and twice the capacity. Only identical cells at the same state of charge may be connected in parallel, otherwise balancing currents flow.</p>`,
      formeln: `
        <span class="formel">U<sub>T</sub> = U₀ − I · R<sub>i</sub> &nbsp;&nbsp; (terminal voltage under load)</span>
        <span class="formel">I = U₀ / (R<sub>i</sub> + R<sub>L</sub>) &nbsp;&nbsp; (current with load resistance R<sub>L</sub>)</span>
        <span class="formel">I<sub>SC</sub> = U₀ / R<sub>i</sub> &nbsp;&nbsp; (short-circuit current)</span>
        <span class="formel">R<sub>i</sub> = (U₀ − U<sub>T</sub>) / I &nbsp;&nbsp; (measuring the internal resistance: voltage without and with load)</span>
        <span class="formel">t ≈ Q / I &nbsp;&nbsp; (run time; 2500 mAh / 250 mA ≈ 10 h)</span>
        <span class="formel">W = Q · U<sub>nom</sub> &nbsp;&nbsp; (energy; 2600 mAh · 3.7 V ≈ 9.6 Wh)</span>
        <span class="formel">C-rate = I / Q &nbsp;&nbsp; (1 C discharges in one hour, 0.5 C in two)</span>
        <span class="formel">Series: U = n · U<sub>cell</sub>, &nbsp; parallel: Q = m · Q<sub>cell</sub></span>
        <table>
          <tr><th>Type</th><th>U<sub>nom</sub></th><th>End of charge / end of discharge</th><th>Capacity</th><th>R<sub>i</sub> (new)</th><th>Energy density</th></tr>
          <tr><td>Alkaline AA (LR6)</td><td>1.5 V</td><td>– / 0.9 V</td><td>2500 … 2900 mAh</td><td>0.15 … 0.3 Ω</td><td>≈ 140 Wh/kg</td></tr>
          <tr><td>NiMH AA (HR6)</td><td>1.2 V</td><td>≈ 1.45 V / 1.0 V</td><td>1900 … 2500 mAh</td><td>20 … 40 mΩ</td><td>≈ 80 Wh/kg</td></tr>
          <tr><td>Li-ion 18650</td><td>3.6 … 3.7 V</td><td>4.2 V / 2.5 … 3.0 V</td><td>2500 … 3500 mAh</td><td>15 … 60 mΩ</td><td>≈ 250 Wh/kg</td></tr>
          <tr><td>CR2032 (coin cell)</td><td>3 V</td><td>– / 2.0 V</td><td>≈ 225 mAh</td><td>10 … 30 Ω</td><td>≈ 200 Wh/kg</td></tr>
          <tr><td>Lead-acid battery 12 V / 7 Ah</td><td>2 V per cell</td><td>2.4 V / 1.75 V per cell</td><td>7 Ah</td><td>≈ 20 mΩ (block)</td><td>≈ 35 Wh/kg</td></tr>
        </table>
        <p class="klein">Typical values; capacity and internal resistance depend strongly on manufacturer, current, temperature and age.</p>`,
      anwendungen: `
        <ul>
          <li><b>Alkaline cells</b> in remote controls, clocks, smoke detectors and toys – wherever little current is needed over a long time.</li>
          <li><b>NiMH batteries</b> as a rechargeable replacement for AA and AAA batteries, e.g. in cameras, radios and game controllers.</li>
          <li><b>Lithium-ion cells</b> in smartphones, laptops, cordless tools, e-bikes and electric cars (there thousands of cells in series and parallel).</li>
          <li><b>Lithium coin cells</b> (CR2032) as backup batteries for clock ICs and in sensors, car keys and scales.</li>
          <li><b>Lead-acid batteries</b> as starter batteries in cars, in uninterruptible power supplies (UPS), emergency lighting and alarm systems.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#widerstand">resistor</a>:</b> the load resistor forms a voltage divider with the internal resistance. A source delivers the most power when R<sub>L</sub> = R<sub>i</sub> (power matching) – but then half of it is wasted in the cell. Batteries are therefore always operated with R<sub>L</sub> ≫ R<sub>i</sub>.</li>
          <li><b>With a <a href="#sicherung">fuse</a>:</b> with a small R<sub>i</sub>, a short circuit drives enormous currents – hundreds of amperes in a car battery. A fuse right at the terminal protects the wiring from burning through.</li>
          <li><b>With a <a href="#diode">diode</a> or <a href="#schottky">Schottky diode</a>:</b> reverse-polarity protection, or decoupling two sources (power supply and backup battery) so that neither charges the other.</li>
          <li><b>With a <a href="#spannungsregler">voltage regulator</a> or <a href="#schaltregler">switching regulator</a>:</b> they turn the falling battery voltage into a fixed supply voltage. A boost converter squeezes the last reserves out of an almost empty cell.</li>
          <li><b>With a <a href="#kondensator">capacitor</a> and <a href="#superkondensator">supercapacitor</a>:</b> they supply short current peaks so that the terminal voltage does not collapse because of R<sub>i</sub> – important for radio modules on coin cells.</li>
          <li><b>With a <a href="#liakku">lithium battery charging circuit</a>:</b> lithium cells may only be operated with a controlled charging method and a protection circuit.</li>
          <li><b>Relatives:</b> <a href="#brennstoffzelle">fuel cell</a> (same principle, but the “fuel” is supplied continuously) and <a href="#solarzelle">solar cell</a> (supplies current from light instead of chemistry).</li>
        </ul>`,
    },
  },

liakku: {
    name: 'Lithium battery with charging circuit',
    kurz: 'A lithium-ion cell needs an exact charging method (CC/CV up to 4.2 V) and a protection circuit against overcharge, over-discharge and short circuit.',
    sims: [
      { titel: 'CC/CV charging and protection circuit, sped up', beschreibung: 'A TP4056 charges a 1000 mAh cell from USB. Watch, sped up, how first the current stays constant (CC) and then the voltage at 4.2 V (CV), until the current falls below C/10. Choose other operating cases to see the DW01A protection circuit with its two MOSFETs at work: overcharge with a faulty charger, over-discharge by a load, a short circuit – and charging after a deep discharge, where the current first flows through the body diode of the blocked discharge FET (it then lights up green).' },
    ],
    abschnitte: {
      aufbau: `
        <p>In everyday use a lithium battery consists of three parts that belong together:</p>
        <ul>
          <li>The <b>cell</b> itself: an anode made of <b>graphite</b>, in whose layers lithium is stored, a cathode made of a <b>lithium metal oxide</b> (LiCoO₂, NMC, LiFePO₄ …), between them a separator of porous plastic and an organic, flammable electrolyte with the conducting salt LiPF₆. Designs are round cells (18650, 21700), prismatic cells and flat <b>pouch cells</b> (“LiPo”) in aluminium foil.</li>
          <li>The <b>protection circuit</b> (protection circuit module, PCM): a small supervisor IC such as the <b>DW01A</b> and a dual MOSFET such as the <b>FS8205A</b> in the negative path (two N-channel MOSFETs with a common drain). It sits directly on the battery in phone batteries and “protected” 18650 cells. The two MOSFETs lie between the cell terminals (B+, B−) and the outside connections (P+, P−).</li>
          <li>The <b>charger</b> or <b>charger IC</b>: for one cell, for example the <b>TP4056</b> (up to 1 A from 5 V, linear), in devices often a switch-mode charger. A single resistor on the PROG pin sets the charging current.</li>
        </ul>
        <p>In battery packs with several cells in series the electronics is called a <b>battery management system (BMS)</b>. It monitors every cell individually, equalises differences in charge (<b>balancing</b>), measures temperatures and switches off in the event of a fault. In an electric car it also reports the state of charge and ageing to the vehicle.</p>`,
      funktion: `
        <p><b>CC/CV charging.</b> Lithium cells are charged in two phases:</p>
        <ul>
          <li><b>CC – constant current</b>: the charger pushes in the set current, for example 0.5 C. The cell voltage rises slowly. Because an additional I·R<sub>i</sub> drops across the internal resistance, the terminal voltage is a little above the “rest voltage” of the cell.</li>
          <li><b>CV – constant voltage</b>: as soon as the terminal voltage reaches <b>4.20 V</b> (accurate to ±1 %), the charger holds this voltage. Because the rest voltage of the cell keeps rising, the current becomes smaller and smaller by itself.</li>
          <li><b>End of charge</b>: when the current falls below about <b>C/10</b> (in the TP4056 one tenth of the set current), the charger switches off. Unlike lead-acid or NiMH, there is no trickle charge for lithium.</li>
        </ul>
        <p>If the cell is very deeply discharged (below about 2.9 V), the TP4056 first pre-charges it with a tenth of the current (<b>pre-charge</b> or <i>trickle charge</i>) until the voltage is back in the normal range. With a higher charging current the 4.2 V limit is reached earlier – the CV phase then becomes longer, but the total time still drops.</p>
        <p><b>Protection circuit.</b> The DW01A continuously measures the cell voltage and, via the voltage drop across the MOSFETs, the current as well:</p>
        <ul>
          <li><b>Overcharge</b> (above ≈ 4.3 V): the <b>charge FET</b> switches off. Discharging remains possible via its internal body diode.</li>
          <li><b>Over-discharge</b> (below ≈ 2.4 V): the <b>discharge FET</b> switches off; only a connected charger releases the battery again. Until the cell is back at 3.0 V, the charging current flows through the <b>body diode</b> of the blocked discharge FET – in the operating case “after deep discharge” it lights up. Below 2.9 V the TP4056 only pre-charges at a tenth of the current.</li>
          <li><b>Overcurrent and short circuit</b>: if the voltage drop across the MOSFETs rises above the threshold, the discharge FET switches off – within microseconds in the case of a short circuit.</li>
        </ul>
        <p class="merke">Charge with constant current up to 4.2 V, then with constant voltage until the current has fallen to about C/10. The protection circuit is only the last line of defence, not the charger – it only acts at 4.3 V and 2.4 V.</p>
        <p><b>Hazards.</b> Lithium cells store a lot of energy in a flammable electrolyte.</p>
        <ul>
          <li><b>Overcharging</b> above 4.2 V deposits metallic lithium on the anode (<i>lithium plating</i>), decomposes the electrolyte and produces gas – the pouch cell swells. In the worst case <b>thermal runaway</b> begins: the cell heats itself up further and further until it catches fire; the fire is very hard to put out.</li>
          <li><b>Short circuit</b>: a cell with 25 mΩ can deliver more than 100 A. Wires glow, the cell overheats. Never carry unprotected 18650 cells loose in a trouser pocket next to keys.</li>
          <li><b>Heat and cold</b>: charge only between about 0 °C and 45 °C. Below 0 °C lithium plating occurs even at small currents.</li>
          <li><b>Over-discharge</b> below about 2 V dissolves copper from the anode; on later charging, internal short circuits can form. Such cells should be disposed of.</li>
          <li><b>Mechanical damage</b>: a crushed or punctured cell can catch fire immediately or later.</li>
        </ul>`,
      formeln: `
        <span class="formel">I<sub>charge</sub> = C-rate · Q &nbsp;&nbsp; (0.5 C at 1000 mAh = 500 mA)</span>
        <span class="formel">TP4056: &nbsp; I<sub>charge</sub> = 1200 V / R<sub>PROG</sub> &nbsp;&nbsp; (1.2 kΩ → 1 A, 2.4 kΩ → 500 mA)</span>
        <span class="formel">The CC phase ends at U<sub>T</sub> = U₀ + I · R<sub>i</sub> = 4.2 V</span>
        <span class="formel">CV phase: I = (4.2 V − U₀) / R<sub>i</sub> &nbsp;&nbsp; (falls until I &lt; C/10)</span>
        <span class="formel">Charging time ≈ Q / I<sub>charge</sub> + 0.5 … 1 h for the CV phase</span>
        <span class="formel">P<sub>charger IC</sub> = (U<sub>in</sub> − U<sub>bat</sub>) · I &nbsp;&nbsp; (linear charger: 5 V to 3.6 V at 1 A = 1.4 W of heat)</span>
        <table>
          <tr><th>Parameter</th><th>Meaning</th><th>Typical value</th></tr>
          <tr><td>End-of-charge voltage</td><td>CV voltage, tolerance ±1 %</td><td>4.20 V (LiFePO₄: 3.65 V; “HV” cells 4.35 V)</td></tr>
          <tr><td>Nominal voltage</td><td>average during discharge</td><td>3.6 … 3.7 V</td></tr>
          <tr><td>End of discharge</td><td>do not go below</td><td>2.5 … 3.0 V</td></tr>
          <tr><td>Standard charging current</td><td>gentle, long service life</td><td>0.5 C (fast: 1 C and more)</td></tr>
          <tr><td>Termination current</td><td>end of the CV phase</td><td>C/10 … C/20</td></tr>
          <tr><td>Charging temperature</td><td>otherwise lithium plating</td><td>0 … 45 °C</td></tr>
          <tr><td>TP4056</td><td>linear single-cell charger</td><td>up to 1 A, 4.2 V ±1 %, pre-charge below 2.9 V</td></tr>
          <tr><td>DW01A</td><td>protection IC</td><td>overcharge 4.3 V, over-discharge 2.4 V, overcurrent 150 mV across the FETs</td></tr>
          <tr><td>FS8205A</td><td>dual N-channel MOSFET</td><td>≈ 25 mΩ each, 20 V</td></tr>
        </table>
        <p class="klein">Typical values; the datasheets of the cell, charger IC and protection IC are authoritative. The animation uses a 1000 mAh cell with R<sub>i</sub> = 0.25 Ω (including polarisation).</p>`,
      anwendungen: `
        <ul>
          <li><b>Smartphones, tablets, laptops</b>: charger chip with CC/CV, protection circuit and a “fuel gauge” that measures the state of charge.</li>
          <li><b>Hobby projects</b>: a TP4056 module with built-in DW01A/FS8205A on an 18650 or LiPo cell, followed by a boost converter to 5 V – and the power bank is done.</li>
          <li><b>Cordless tools, e-bikes, electric cars</b>: many cells in series and parallel, with a BMS for balancing, temperature monitoring and shutdown.</li>
          <li><b>Model making and drones</b>: LiPo packs with a balancer plug, charged with balancing chargers.</li>
          <li><b>Home storage</b> for solar systems, usually with the safer LiFePO₄ cells.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#mosfet">MOSFET</a>:</b> two N-channel MOSFETs back to back (common drain) in the negative path. Each can only block one current direction, because its body diode lets the other through – together they disconnect the battery in both directions. The body diodes are drawn in the circuit diagram.</li>
          <li><b>With an <a href="#ntc">NTC</a>:</b> a thermistor in the battery pack reports the temperature to the charger or BMS; outside 0 … 45 °C there is no charging.</li>
          <li><b>With a <a href="#sicherung">fuse</a> and <a href="#ptc">PTC</a>:</b> additional protection in case the electronics fail. 18650 cells often have a PTC ring under the cap.</li>
          <li><b>With a <a href="#schaltregler">switching regulator</a>:</b> boost converters turn 3.0 … 4.2 V into a stable 5 V (power bank); switch-mode chargers charge faster with less heat than the linear TP4056.</li>
          <li><b>With an <a href="#led">LED</a>:</b> the CHRG and STDBY outputs of the TP4056 each drive an LED: red while charging, green when the battery is full.</li>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> measures the battery voltage via a voltage divider and shuts down at a low level before the protection IC has to step in.</li>
          <li><b>Basics:</b> construction, internal resistance and other cell chemistries, see <a href="#batterie">battery and rechargeable battery</a>; for buffering current peaks, the <a href="#superkondensator">supercapacitor</a>.</li>
        </ul>`,
    },
  },

brennstoffzelle: {
    name: 'Fuel cell',
    kurz: 'Produces electric current directly from hydrogen and oxygen – without combustion; only water and heat are left over.',
    sims: [
      { titel: 'PEM fuel cell: protons through the membrane, electrons through the load', beschreibung: 'Hydrogen (green) flows along the anode and splits at the platinum into protons (orange) and electrons (blue). The protons travel through the membrane, the electrons flow through the load. At the cathode, water (turquoise) forms with the oxygen (red). Increase the load current and watch the voltage fall along the characteristic – and how it collapses when there is too little hydrogen.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A fuel cell is a galvanic cell whose “fuel” is not built in but <b>supplied continuously</b>. The most common type for vehicles and small devices is the <b>PEM fuel cell</b> (proton exchange membrane, polymer electrolyte membrane). Its heart is the <b>membrane electrode assembly</b> (MEA), only about half a millimetre thick:</p>
        <ul>
          <li><b>Membrane</b> – a plastic film (e.g. Nafion), 10 to 50 µm thick. It conducts <b>only protons</b> (H⁺), no electrons, and keeps the two gases apart. To conduct, it has to be moist.</li>
          <li><b>Anode and cathode</b> – thin catalyst layers of carbon with very finely dispersed <b>platinum</b> on both sides of the membrane. This is where the reactions take place.</li>
          <li><b>Gas diffusion layers</b> – porous carbon-fibre paper that brings the gases evenly to the catalyst, conducts electrons and removes water.</li>
          <li><b>Bipolar plates</b> – graphite or stainless-steel plates with milled <b>gas channels</b> (flow field). They distribute hydrogen and air, conduct the current to the neighbouring cell and remove heat.</li>
        </ul>
        <p>A single cell delivers only about <b>0.6 to 0.8 V</b> under load. To get usable voltages, many cells are therefore stacked into a <b>stack</b>: each bipolar plate is at the same time the cathode of one cell and the anode of the next, so the cells are electrically in series. A vehicle stack has 300 to 400 cells and delivers 100 kW and more.</p>
        <table>
          <tr><th>Type</th><th>Electrolyte</th><th>Temperature</th><th>Use</th></tr>
          <tr><td>PEMFC</td><td>polymer membrane (conducts H⁺)</td><td>60 … 90 °C</td><td>car, bus, backup power, forklift</td></tr>
          <tr><td>DMFC</td><td>polymer membrane, fuel methanol</td><td>60 … 120 °C</td><td>camping, measuring stations</td></tr>
          <tr><td>AFC</td><td>potassium hydroxide (conducts OH⁻)</td><td>60 … 120 °C</td><td>space flight (Apollo)</td></tr>
          <tr><td>SOFC</td><td>ceramic (conducts O²⁻)</td><td>650 … 1000 °C</td><td>power plants, natural-gas heating units</td></tr>
        </table>`,
      funktion: `
        <p>The cell carries out the oxyhydrogen reaction 2 H₂ + O₂ → 2 H₂O – but <b>split into two halves</b>, so that the electrons have to take the detour through the external circuit:</p>
        <ul>
          <li><b>Anode (−):</b> hydrogen flows in through the channels. At the platinum, each H₂ molecule splits into two protons and two electrons: H₂ → 2 H⁺ + 2 e⁻.</li>
          <li><b>Membrane:</b> the <b>protons</b> travel through the moist membrane to the cathode. The <b>electrons</b> cannot do that – they flow via the bipolar plate through the load and do work there.</li>
          <li><b>Cathode (+):</b> oxygen from the air takes up the electrons and combines with the protons to form water: ½ O₂ + 2 H⁺ + 2 e⁻ → H₂O. The water is blown out with the exhaust air.</li>
        </ul>
        <p>In theory the reaction delivers 1.23 V. Even without load, however, only about 1.0 V is measured, and under load the voltage falls further. The <b>characteristic U(I)</b> has three typical regions:</p>
        <ul>
          <li><b>Activation losses</b> at small currents: the reaction at the cathode needs a “push” – the voltage first drops steeply (logarithmically).</li>
          <li><b>Ohmic losses</b> in the middle region: resistance of the membrane and the contacts; the characteristic is almost straight.</li>
          <li><b>Concentration losses</b> at large currents: the gases do not reach the catalyst fast enough, and the voltage collapses. If too little hydrogen is supplied, this happens much earlier.</li>
        </ul>
        <p class="merke">A fuel cell is not a storage device but a converter: it delivers current for as long as hydrogen and oxygen are supplied. Under load its voltage falls considerably – which is why it almost always works together with a voltage converter and a buffer battery.</p>
        <p><b>Efficiency.</b> The heating value of hydrogen corresponds to a cell voltage of 1.48 V (higher heating value) or 1.25 V (lower heating value). At 0.7 V the cell therefore turns just under half of the chemical energy into electricity; the rest becomes <b>heat</b>, which a cooling circuit removes. Including auxiliary units (air compressor, pumps, humidification), vehicle systems reach 40 to 60 %. If the heat is used as well, for example in a fuel-cell heating system, more than 85 % in total is possible. The efficiency is highest at low load – unlike in a combustion engine.</p>`,
      formeln: `
        <span class="formel">Anode: H₂ → 2 H⁺ + 2 e⁻ &nbsp;&nbsp; Cathode: ½ O₂ + 2 H⁺ + 2 e⁻ → H₂O</span>
        <span class="formel">U ≈ E₀ − A · ln(j / j₀) − R · j − concentration loss &nbsp;&nbsp; (j = I / area)</span>
        <span class="formel">n<sub>H₂</sub> = I / (2 · F) &nbsp;&nbsp; (F = 96 485 C/mol; 1 A needs 0.42 l H₂ per hour)</span>
        <span class="formel">η<sub>cell</sub> ≈ U / 1.48 V · fuel utilisation</span>
        <span class="formel">Stack: U<sub>stack</sub> = n · U<sub>cell</sub>, &nbsp; P = U<sub>stack</sub> · I</span>
        <table>
          <tr><th>Parameter</th><th>Meaning</th><th>Typical value (PEM)</th></tr>
          <tr><td>Theoretical voltage</td><td>from the reaction energy</td><td>1.23 V</td></tr>
          <tr><td>Open-circuit voltage</td><td>without load</td><td>0.95 … 1.0 V</td></tr>
          <tr><td>Operating voltage</td><td>at rated load</td><td>0.6 … 0.8 V per cell</td></tr>
          <tr><td>Current density</td><td>current per area</td><td>0.5 … 1.5 A/cm²</td></tr>
          <tr><td>Stack power density</td><td>vehicle</td><td>3 … 5 kW/l</td></tr>
          <tr><td>Operating temperature</td><td>the membrane must stay moist</td><td>60 … 90 °C</td></tr>
          <tr><td>Hydrogen consumption</td><td>car per 100 km</td><td>≈ 1 kg</td></tr>
          <tr><td>Service life</td><td>car / bus</td><td>5000 h / 25 000 h</td></tr>
        </table>
        <p class="klein">Typical values. The animation calculates with a cell of 50 cm² active area.</p>`,
      anwendungen: `
        <ul>
          <li><b>Fuel-cell vehicles</b>: cars, buses, lorries and trains (e.g. hydrogen trains on regional lines) – refuelling in minutes, ranges of 500 km and more.</li>
          <li><b>Backup power</b> for mobile phone masts, data centres and public authorities: long-lasting, quiet, without exhaust gases.</li>
          <li><b>Home energy</b>: fuel-cell heating systems produce electricity and heat at the same time from natural gas or hydrogen.</li>
          <li><b>Space flight</b>: Apollo and the Space Shuttle got electricity and drinking water from fuel cells.</li>
          <li><b>Off-grid devices</b>: methanol fuel cells for motorhomes, measuring stations and traffic signs.</li>
          <li><b>Energy storage</b>: surplus green electricity produces hydrogen by electrolysis, and the fuel cell later turns it back into electricity.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With a <a href="#schaltregler">switching regulator</a> (DC/DC converter):</b> the stack voltage varies strongly with the load. A converter turns it into a fixed voltage for the on-board supply or the motor inverter.</li>
          <li><b>With a <a href="#batterie">battery</a> or <a href="#superkondensator">supercapacitor</a>:</b> the fuel cell reacts sluggishly to load steps (gas supply). A buffer supplies the peaks when accelerating and absorbs braking energy; the cell runs steadily in its favourable range.</li>
          <li><b>With a <a href="#diode">diode</a>:</b> prevents current from flowing backwards into the stack when the gas supply is switched off.</li>
          <li><b>With a <a href="#mosfet">MOSFET</a>:</b> disconnects the stack from the load during start-up and shutdown and forms the switches of the converter.</li>
          <li><b>With a <a href="#mikrocontroller">microcontroller</a>:</b> the controller monitors every single cell voltage. If a cell drops (gas starvation, membrane too dry), the load is reduced before the cell is reversed and damaged.</li>
          <li><b>With an <a href="#ntc">NTC</a> or temperature sensors:</b> they control the cooling circuit so that the membrane neither dries out nor stays too cold.</li>
          <li><b>Relatives:</b> <a href="#batterie">battery</a> (same principle, but the reactants are built in), <a href="#solarzelle">solar cell</a> (also a DC source with a strongly load-dependent voltage).</li>
        </ul>`,
    },
  },

rcfilter: {
    name: 'RC low-pass and high-pass filter',
    kurz: 'A resistor and a capacitor separate high frequencies from low ones – the simplest filter circuit in electronics.',
    sims: [
      { titel: 'Low-pass and high-pass in the time and frequency domain', beschreibung: 'Choose low-pass or high-pass and set R, C and the input frequency. At the top right an oscilloscope shows input and output (two periods, the cursor moves in slow motion); below are the Bode plot with the cut-off frequency, the −3 dB line and the asymptote of −20 dB/decade, and the phase shift. The orange dot is the frequency you have set. Try a square wave far below and far above f_g.' },
    ],
    abschnitte: {
      aufbau: `
        <p>An <b>RC network</b> consists of just two components: a <a href="#widerstand">resistor</a> R and a <a href="#kondensator">capacitor</a> C. They form a <b>voltage divider</b> in which one part – the capacitor – depends on frequency. The input voltage U<sub>in</sub> is applied to the series combination, and the output voltage U<sub>out</sub> is taken across one of the two components. Which one decides what the circuit does:</p>
        <table>
          <tr><th>Circuit</th><th>Series element (in the line)</th><th>Shunt element (output)</th><th>passes</th></tr>
          <tr><td><b>Low-pass</b></td><td>resistor R</td><td>capacitor C</td><td>low frequencies and DC</td></tr>
          <tr><td><b>High-pass</b></td><td>capacitor C</td><td>resistor R</td><td>high frequencies, blocks DC</td></tr>
        </table>
        <p>Both circuits are <b>first-order passive filters</b>: passive because they need no power supply and no amplifier; first-order because they contain only a single energy store (the capacitor). In practice R and C are ordinary standard parts – metal film resistors and ceramic or film capacitors. Electrolytic capacitors are hardly suitable for filters because of their wide tolerance (usually ±20 %) and their polarity, except as coupling capacitors.</p>
        <p>Important for understanding: the circuit only behaves as calculated if the <b>source has a low impedance</b> and the <b>load a high impedance</b>. A load at the output is in parallel with the shunt element and shifts the cut-off frequency. That is why an RC filter is often followed by an <a href="#opv">operational amplifier</a> as a buffer.</p>`,
      funktion: `
        <p>For alternating voltage the capacitor has a <b>reactance</b> X<sub>C</sub> = 1 / (2π · f · C): at low frequencies it is very large (infinite for DC), at high frequencies very small. The resistor R, on the other hand, always stays the same. So the divider made of R and X<sub>C</sub> changes its ratio with frequency.</p>
        <p><b>Low-pass:</b> at low frequencies X<sub>C</sub> ≫ R – almost the whole voltage is across the capacitor, i.e. at the output. At high frequencies the capacitor practically short-circuits the output and the voltage drops across R. <b>High-pass:</b> exactly the other way round – the capacitor in the line blocks low frequencies and lets high ones through.</p>
        <p>The boundary between “pass” and “block” is the <b>cut-off frequency f<sub>g</sub></b> (also corner or −3 dB frequency). There X<sub>C</sub> is exactly as large as R. Because the voltages across R and C do not simply add up but are shifted by 90° against each other, the output there is not half but 1/√2 ≈ 70.7 % of the input voltage – that is −3 dB. At the same time the output is shifted by exactly <b>45°</b>: lagging in the low-pass (−45°), leading in the high-pass (+45°).</p>
        <p>Well beyond the cut-off frequency (in the stop band) the output voltage halves with every doubling of frequency. In the <b>Bode plot</b> – level in decibels against a logarithmic frequency axis – this becomes a straight line with a slope of <b>−20 dB per decade</b> (= −6 dB per octave): ten times the frequency, a tenth of the voltage. There the phase approaches −90° (low-pass), while in the pass band it tends towards 0°.</p>
        <p><b>In the time domain</b> you see the same thing differently: with a square wave the capacitor charges through R with the <b>time constant τ = R · C</b>. The low-pass rounds off the edges (at a very high frequency only a small triangle is left – it acts as an <b>integrator</b>), the high-pass only passes the steps, which then decay exponentially (at a low frequency only spikes remain – <b>differentiator</b>). After 1 τ 63 % is reached, after 5 τ the charging is regarded as complete.</p>
        <p class="merke">Cut-off frequency f<sub>g</sub> = 1 / (2π · R · C). There: output = 70.7 % (−3 dB), phase shift 45°. Beyond it the level falls by 20 dB per decade. Time constant and cut-off frequency are two sides of the same coin: τ = 1 / (2π · f<sub>g</sub>).</p>`,
      formeln: `
        <span class="formel">X<sub>C</sub> = 1 / (2π · f · C) &nbsp;&nbsp; τ = R · C</span>
        <span class="formel">f<sub>g</sub> = 1 / (2π · R · C) = 1 / (2π · τ)</span>
        <span class="formel">Low-pass: &nbsp; U<sub>out</sub>/U<sub>in</sub> = 1 / √(1 + (f/f<sub>g</sub>)²) &nbsp;&nbsp; φ = −arctan(f/f<sub>g</sub>)</span>
        <span class="formel">High-pass: &nbsp; U<sub>out</sub>/U<sub>in</sub> = (f/f<sub>g</sub>) / √(1 + (f/f<sub>g</sub>)²) &nbsp;&nbsp; φ = 90° − arctan(f/f<sub>g</sub>)</span>
        <span class="formel">Level in dB: &nbsp; A = 20 · lg(U<sub>out</sub>/U<sub>in</sub>) &nbsp;&nbsp; (0.707 → −3 dB, 0.1 → −20 dB, 0.01 → −40 dB)</span>
        <span class="formel">Square wave, low-pass: &nbsp; u<sub>C</sub>(t) = U<sub>end</sub> + (U<sub>start</sub> − U<sub>end</sub>) · e<sup>−t/τ</sup></span>
        <p>Example: R = 1 kΩ, C = 100 nF → τ = 100 µs, f<sub>g</sub> = 1 / (2π · 100 µs) ≈ 1.59 kHz. At 15.9 kHz (one decade above) the low-pass still passes about 10 % (−20 dB), at 159 kHz about 1 % (−40 dB).</p>
        <table>
          <tr><th>Application</th><th>typical values</th><th>f<sub>g</sub></th></tr>
          <tr><td>Coupling capacitor in front of an audio amplifier (high-pass)</td><td>C = 1 µF film, R = 47 kΩ input resistance</td><td>≈ 3.4 Hz</td></tr>
          <tr><td>Anti-aliasing in front of a microcontroller’s ADC (low-pass)</td><td>R = 1 kΩ, C = 100 nF (X7R)</td><td>≈ 1.6 kHz</td></tr>
          <tr><td>Smoothing a PWM signal into a DC voltage (low-pass)</td><td>R = 10 kΩ, C = 1 µF with 1 kHz PWM</td><td>≈ 16 Hz</td></tr>
          <tr><td>Switch debouncing (low-pass)</td><td>R = 10 kΩ, C = 100 nF, τ = 1 ms</td><td>≈ 160 Hz</td></tr>
          <tr><td>Bass and treble controls, first-order loudspeaker crossovers</td><td>R a few kΩ, C 10 nF … 1 µF</td><td>100 Hz … 10 kHz</td></tr>
          <tr><td>RF decoupling at supply pins</td><td>R = 10 … 100 Ω, C = 100 nF</td><td>16 … 160 kHz</td></tr>
        </table>
        <p class="klein">In the animation: ideal source with a peak of 1 V, unloaded output. With the square wave, level and phase refer to the fundamental.</p>`,
      anwendungen: `
        <ul>
          <li><b>Coupling capacitors</b> (high-pass) between amplifier stages: they pass the audio signal and keep the DC voltage of the operating point away – see <a href="#audioverstaerker">audio amplifier</a> and <a href="#transistor">transistor</a>.</li>
          <li><b>Anti-aliasing filters</b> in front of an <a href="#adwandler">A/D converter</a>: frequencies above half the sampling rate must be removed first, otherwise they show up as false tones.</li>
          <li><b>PWM smoothing</b>: a <a href="#mikrocontroller">microcontroller</a> uses pulse-width modulation and an RC low-pass to produce an adjustable DC voltage (a simple D/A converter).</li>
          <li><b>Switch debouncing</b> and interference suppression at inputs, often together with a Schmitt trigger.</li>
          <li><b>Tone control</b>: bass and treble controls in amplifiers and mixing desks, simple crossovers for tweeters.</li>
          <li><b>Timing elements</b>: the time constant τ = R · C sets delays, for example for the reset of microcontrollers or in the <a href="#ne555">NE555</a>.</li>
          <li><b>Interference suppression</b>: RC networks on supply and signal lines keep high-frequency interference away, RC snubbers damp switching spikes at <a href="#relais">relays</a>, <a href="#triac">triacs</a> and <a href="#thyristor">thyristors</a>.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With the <a href="#widerstand">resistor</a> and <a href="#kondensator">capacitor</a>:</b> the product R · C alone sets the cut-off frequency. Doubling R or doubling C halves f<sub>g</sub> – which one you change depends on how heavily source and load are loaded.</li>
          <li><b>With the load:</b> a load resistor R<sub>L</sub> at the output is in parallel with the shunt element. In the low-pass this lowers the output voltage even in the pass band and raises f<sub>g</sub>. Rule of thumb: R<sub>L</sub> ≥ 10 · R.</li>
          <li><b>With the source:</b> its internal resistance adds to R. A function generator with 50 Ω noticeably shifts a filter with R = 100 Ω.</li>
          <li><b>With the <a href="#opv">operational amplifier</a>:</b> as a voltage follower it decouples filter and load; with two RC networks in the feedback path it forms a <b>second-order active filter</b> (−40 dB/decade), for example the <a href="#sallenkey">Sallen-Key circuit</a>.</li>
          <li><b>In cascade:</b> two RC networks in series give −40 dB/decade, but they load each other. Three high-passes in a row turn the phase by 180° – this is what the <a href="#phasenschieber">phase-shift oscillator</a> uses. Low-pass and high-pass together form a band-pass in the <a href="#wienbruecke">Wien bridge</a>.</li>
          <li><b>With the <a href="#spule">inductor</a>:</b> an RL network works the mirror-image way (inductor in the line = low-pass) with f<sub>g</sub> = R / (2π · L); L and C together give a second-order filter with resonance.</li>
        </ul>`,
    },
  },

glaettung: {
    name: 'Rectifier with smoothing',
    kurz: 'Transformer, rectifier and smoothing capacitor: alternating voltage becomes a DC voltage with a small ripple – paid for with short, high current peaks in the diodes.',
    sims: [
      { titel: 'Smoothing with the reservoir capacitor', beschreibung: 'Choose a half-wave or bridge rectifier and set the smoothing capacitor and the load current. At the top you see the capacitor voltage (sawtooth) over the rectified humps, below it the current through the diodes: nothing but short, high peaks. The diodes only light up while they are recharging the capacitor. Two mains periods, a stationary trace; the cursor moves in 50× slow motion.' },
    ],
    abschnitte: {
      aufbau: `
        <p>This circuit is the heart of every classic power supply. It consists of three stages whose components have their own pages:</p>
        <ol>
          <li><b><a href="#transformator">Transformer</a></b>: steps the mains voltage down (here 230 V AC → 12 V AC, peak Û ≈ 17 V) and isolates the circuit galvanically from the mains.</li>
          <li><b>Rectifier</b>: either a single <a href="#diode">diode</a> (<b>half-wave rectifier</b>, uses only the positive half-wave) or a <a href="#brueckengleichrichter">bridge rectifier</a> of four diodes (<b>full-wave or Graetz rectifier</b>, uses both half-waves).</li>
          <li><b>Smoothing capacitor</b> (also reservoir or filter capacitor): a large <a href="#elko">electrolytic capacitor</a> across the output. It stores charge at every voltage peak and releases it to the load in the gaps.</li>
        </ol>
        <p>The <b>load</b> is connected to the output. In the animation it draws a fixed current – that is how, for example, a <a href="#spannungsregler">voltage regulator</a> behaves that turns the smoothed voltage into a stable one. The complete power supply with regulator is shown on the <a href="#netzteil">power supply</a> page; here the focus is on smoothing itself: ripple, mean value and the current peaks in the diodes.</p>
        <p>Rectifier and capacitor form a loop with the transformer, whose winding resistance limits the charging current. This small resistance (about 0.5 to 1 Ω on the secondary side of a 20 VA transformer, plus the bulk resistance of the diodes) determines how high the current peaks become.</p>`,
      funktion: `
        <p><b>Without a capacitor</b> the rectifier only delivers “humps”: the voltage rises to the peak value minus the diode voltage and then falls back to zero. With the half-wave rectifier every second half-wave is missing altogether. The arithmetic mean of this pulsating DC voltage is only 0.318 · Û (half-wave) or 0.637 · Û (bridge).</p>
        <p><b>With a smoothing capacitor</b> everything changes: the capacitor charges to almost the peak value at the first peak. As soon as the transformer voltage falls again, the diode’s cathode is higher than its anode – the diode blocks. Now the capacitor alone supplies the load current and discharges almost linearly. Only shortly before the next peak does the transformer voltage exceed the capacitor voltage again; the diode conducts once more and tops it up. This produces a <b>sawtooth</b>, the <b>ripple voltage</b>, superimposed on a DC voltage.</p>
        <p><b>Charging current peaks:</b> all the charge the load takes during a whole period has to flow back in the short time during which the diode conducts. This interval is called the <b>conduction angle</b> (in degrees of the mains period) and is usually only about 20° to 70°. If it is a sixth of the time, the current must on average be six times the load current – and because the pulse is peaked, the peak is higher still. The larger the capacitor, the smaller the ripple, but also the shorter the conduction angle and the higher the peaks. They stress the diodes, the transformer (which is therefore chosen larger) and the capacitor, which heats up from the <b>ripple current</b>.</p>
        <p><b>Half-wave versus bridge:</b> with the half-wave rectifier there is a peak only every 20 ms (50 Hz ripple), with the bridge every 10 ms (100 Hz). For the same ripple the bridge therefore needs only half the capacitor. On the other hand, two diodes in series sit in the charging path, costing about 1.4 V together instead of just 0.7 V. In addition, the half-wave rectifier loads the transformer in one direction only, which pre-magnetises the core – one reason why it is only used for small currents.</p>
        <p class="merke">Rule of thumb: ripple U<sub>r,pp</sub> ≈ I / (f · C) with f = 50 Hz (half-wave) or 100 Hz (bridge). A large smoothing capacitor smooths well but causes short, high current peaks in the diodes – often several times the load current.</p>`,
      formeln: `
        <span class="formel">Û = U<sub>RMS</sub> · √2 &nbsp;&nbsp; (12 V AC → 17.0 V)</span>
        <span class="formel">U<sub>max</sub> ≈ Û − n · U<sub>F</sub> &nbsp;&nbsp; (n = 1 half-wave, n = 2 bridge; U<sub>F</sub> ≈ 0.7 V)</span>
        <span class="formel">U<sub>r,pp</sub> ≈ I<sub>load</sub> / (f<sub>r</sub> · C) &nbsp;&nbsp; f<sub>r</sub> = 50 Hz (half-wave) or 100 Hz (bridge)</span>
        <span class="formel">U<sub>mean</sub> ≈ U<sub>max</sub> − U<sub>r,pp</sub> / 2</span>
        <span class="formel">I<sub>diode,mean</sub> = I<sub>load</sub> (half-wave) or I<sub>load</sub> / 2 (bridge, per diode)</span>
        <span class="formel">î<sub>D</sub> ≈ I<sub>load</sub> · 360° / (conduction angle · pulses per period) · (1.5 … 2)</span>
        <p>The rule of thumb slightly overestimates the ripple because it assumes the capacitor discharges over the whole period; in fact it is being charged for part of the time. For design purposes that is the safe side. Example bridge, 1 A, 2200 µF: U<sub>r,pp</sub> ≈ 1 A / (100 Hz · 2.2 mF) ≈ 4.5 V.</p>
        <table>
          <tr><th>Component</th><th>typical choice (12 V AC, 1 A)</th><th>what matters</th></tr>
          <tr><td>Transformer</td><td>230 V / 12 V, 20 … 25 VA</td><td>rating ≈ 1.5 … 1.8 × DC power because of the current peaks</td></tr>
          <tr><td>Rectifier</td><td>bridge B80C1500 or 4 × 1N4007 (1 A, 1000 V, I<sub>FSM</sub> = 30 A); for 3 A: 1N5408 or GBU4</td><td>reverse voltage ≥ 1.5 × Û, inrush current at switch-on</td></tr>
          <tr><td>Smoothing capacitor</td><td>2200 … 4700 µF / 25 V, 105 °C</td><td>rule of thumb 1000 … 2000 µF per ampere (bridge), ripple current rating</td></tr>
          <tr><td>Small-signal supply</td><td>half-wave with 1N4148/1N4007, 100 … 470 µF</td><td>only sensible for a few mA</td></tr>
        </table>
        <table>
          <tr><th>Comparison (without capacitor)</th><th>Half-wave</th><th>Bridge</th></tr>
          <tr><td>arithmetic mean</td><td>0.318 · Û</td><td>0.637 · Û</td></tr>
          <tr><td>ripple frequency</td><td>50 Hz</td><td>100 Hz</td></tr>
          <tr><td>diode voltage in the charging path</td><td>≈ 0.7 V</td><td>≈ 1.4 V</td></tr>
          <tr><td>reverse voltage per diode (with C)</td><td>≈ 2 · Û</td><td>≈ Û</td></tr>
        </table>
        <p class="klein">In the animation: transformer 12 V AC / 50 Hz, internal resistance of transformer and diodes together 0.8 Ω, diodes with a 0.7 V threshold, load drawing a constant current. The values come from a time-step calculation in the steady state. Slow motion 50×.</p>`,
      anwendungen: `
        <ul>
          <li><b>Transformer power supplies</b> for amplifiers, bench power supplies and controllers – usually followed by a <a href="#spannungsregler">voltage regulator</a> (see <a href="#netzteil">power supply</a>).</li>
          <li><b>Input stage of switch-mode power supplies</b>: bridge plus capacitor turn 230 V AC into about 325 V DC, which the <a href="#schaltregler">switching regulator</a> then chops.</li>
          <li><b>Auxiliary voltages</b> from an extra winding, often as a half-wave rectifier with a small capacitor.</li>
          <li><b>Chargers</b> and simple supplies for <a href="#relais">relays</a> and <a href="#gleichstrommotor">DC motors</a>, which tolerate some ripple.</li>
          <li><b>Peak rectifiers</b> in measurement: the same circuit with a small current measures the peak value of an alternating voltage.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With the <a href="#elko">electrolytic capacitor</a>:</b> its capacitance sets the ripple, its ESR and temperature its service life – the ripple current heats it up. Choose a voltage rating above the no-load voltage (transformer 10 … 20 % higher at no load).</li>
          <li><b>With the <a href="#diode">diodes</a>:</b> not the mean current but the current peaks and the inrush at switch-on (an empty capacitor acts like a short circuit) are critical. <a href="#schottky">Schottky diodes</a> halve the forward voltage.</li>
          <li><b>With the <a href="#transformator">transformer</a>:</b> its winding resistance limits the current peaks; the pulsed load heats it more than a sinusoidal current of the same power.</li>
          <li><b>With the <a href="#spannungsregler">voltage regulator</a>:</b> it still needs its minimum headroom (dropout) at the lowest point of the ripple and suppresses the rest.</li>
          <li><b>With <a href="#ntc">NTC</a> and <a href="#sicherung">fuse</a>:</b> an NTC thermistor limits the inrush current into the empty capacitor; the fuse must be a slow-blow type.</li>
          <li><b>With an <a href="#drossel">inductor</a> or an RC network:</b> a second filter stage (LC or RC <a href="#rcfilter">low-pass</a>) reduces the ripple further without making the smoothing capacitor even larger.</li>
        </ul>`,
    },
  },

verdoppler: {
    name: 'Voltage doubler',
    kurz: 'Diodes and capacitors “stack” the half-waves: twice the peak value as a DC voltage – and a multiple of it as a cascade.',
    sims: [
      { titel: 'Half-wave by half-wave to double the voltage', beschreibung: 'Choose the circuit (for the Greinacher cascade also the number of stages) and watch how, after switching on, the capacitors charge one after another, half-wave by half-wave. Conducting diodes light up green. With the load resistor you can see how the output voltage drops under load. <i>Slow motion 30×: one mains period takes 0.6 s.</i>' },
    ],
    abschnitte: {
      aufbau: `
        <p>A <b>voltage doubler</b> needs no transformer with a higher voltage, just <a href="#diode">diodes</a> and <a href="#kondensator">capacitors</a>. From an alternating voltage with a peak value Û it produces a DC voltage of about 2 · Û. There are three basic forms:</p>
        <table>
          <tr><th>Circuit</th><th>Components</th><th>Output</th></tr>
          <tr><td><b>Villard circuit</b> (Paul Villard, 1901), also clamper</td><td>1 capacitor in series, 1 diode across</td><td>pulsating between ≈ 0 and 2 · Û – not a smooth DC voltage</td></tr>
          <tr><td><b>Greinacher doubler</b> (Heinrich Greinacher, 1913/1914), also half-wave doubler</td><td>Villard stage + peak rectifier: 2 diodes, 2 capacitors</td><td>DC voltage ≈ 2 · Û, 50 Hz ripple</td></tr>
          <tr><td><b>Delon circuit</b> (Jules Delon, around 1908), also bridge or full-wave doubler</td><td>2 diodes, 2 capacitors in series, source connected to their midpoint</td><td>DC voltage ≈ 2 · Û, 100 Hz ripple</td></tr>
        </table>
        <p>Connecting Greinacher stages in series gives the <b>Greinacher cascade</b> (Greinacher 1920; rediscovered in 1932 by John Cockcroft and Ernest Walton for their particle accelerator, hence also <b>Cockcroft–Walton generator</b> or high-voltage cascade). Each stage consists of two diodes and two capacitors; the capacitors form two “columns”: the upper one (pump column) swings with the input voltage, the lower one (smoothing column) carries the growing DC voltage. With n stages you reach about 2 · n · Û at no load.</p>
        <p>For high voltage, film or ceramic capacitors and high-voltage diodes are used; each component only has to withstand about 2 · Û, even if many kilovolts come out at the end. For small voltages <a href="#elko">electrolytic capacitors</a> and <a href="#schottky">Schottky diodes</a> will do.</p>`,
      funktion: `
        <p><b>Villard:</b> in the negative half-wave the diode conducts and charges the capacitor to Û (minus the diode voltage) – with its positive terminal on the output side. In the positive half-wave the diode blocks; now the source and the charged capacitor are <b>in series</b> and their voltages add up. The output therefore swings between about 0 V and 2 · Û: the alternating voltage is merely “clamped” (shifted) upwards by Û, and its mean value is Û.</p>
        <p><b>Greinacher:</b> the Villard stage is followed by a peak rectifier: a second diode charges a second capacitor to 2 · Û at each peak of the shifted voltage. It holds the voltage while the first stage is recharged. In a cascade each stage pushes the charge one level higher: the capacitors charge <b>one after another, half-wave by half-wave</b> – first C1, then C2, then C3 … – and it takes several periods until the top stage has its full voltage.</p>
        <p><b>Delon:</b> each of the two capacitors is charged to Û as in a half-wave rectifier – the upper one in the positive, the lower one in the negative half-wave. Because they are in series, their voltages add up to 2 · Û at the output. Both half-waves are used, and the ripple is at 100 Hz.</p>
        <p><b>Under load</b> the output voltage drops because the capacitors give up charge between top-ups. In addition, the diode voltages are subtracted from the no-load voltage (about 0.7 V per conducting diode). In a cascade the load drop grows with the cube of the number of stages – more than five to ten stages are only worthwhile for tiny currents.</p>
        <p class="merke">A voltage multiplier delivers a high voltage, but only a <b>small current</b>. The energy still comes from the source: double the voltage means at least double the input current. Ideal: U<sub>out</sub> = 2 · n · Û; in reality minus the diode voltages and the load drop.</p>`,
      formeln: `
        <span class="formel">Villard: &nbsp; u<sub>out</sub>(t) ≈ u<sub>in</sub>(t) + Û − U<sub>F</sub> &nbsp;&nbsp; (peak ≈ 2 · Û − U<sub>F</sub>, mean ≈ Û)</span>
        <span class="formel">Greinacher, Delon (no load): &nbsp; U<sub>out</sub> ≈ 2 · Û − 2 · U<sub>F</sub></span>
        <span class="formel">Cascade with n stages (no load): &nbsp; U<sub>out</sub> ≈ 2 · n · (Û − U<sub>F</sub>)</span>
        <span class="formel">Load drop (cascade, equal C): &nbsp; ΔU ≈ I / (f · C) · (2n³/3 + n²/2 − n/6)</span>
        <span class="formel">Ripple (cascade): &nbsp; δU ≈ I / (f · C) · n · (n + 1) / 2</span>
        <p>For n = 1 (Greinacher doubler) both formulas give I / (f · C) – as with the half-wave rectifier. Example: 1 mA, 50 Hz, 100 nF → ΔU ≈ 200 V per stage; with four stages already (2 · 64/3 + 8 − 2/3) · 200 V ≈ 10 kV. That is why high-voltage cascades work at frequencies of 10 to 100 kHz.</p>
        <table>
          <tr><th>Example</th><th>Circuit</th><th>typical values</th></tr>
          <tr><td>Microwave oven</td><td>Villard (diode reversed: negative high voltage)</td><td>transformer ≈ 2 kV AC, C ≈ 1 µF / 2.1 kV, HV diode; magnetron at ≈ −4 kV pulsating</td></tr>
          <tr><td>CRT television (picture tube)</td><td>cascade (tripler) on the line output transformer</td><td>≈ 25 … 27 kV at ≈ 1 mA, f ≈ 15.6 kHz</td></tr>
          <tr><td>X-ray unit, test equipment</td><td>multi-stage cascade</td><td>50 … 150 kV (medical), up to the MV range (laboratory)</td></tr>
          <tr><td>Photomultiplier, Geiger counter</td><td>cascade, taps at every stage</td><td>500 V … 2 kV, µA currents</td></tr>
          <tr><td>Electronic circuit (charge pump)</td><td>Greinacher driven by a square wave from an <a href="#ne555">NE555</a></td><td>2 × 1N4148 / Schottky, 2 × 10 µF; from 9 V ≈ 16 V at a few mA</td></tr>
        </table>
        <p class="klein">In the animation: transformer 12 V AC (Û = 17.0 V), 50 Hz, internal resistance 2 Ω; diodes with a 0.7 V threshold; all capacitors the same size. The circuit is calculated time step by time step with nodal analysis. Slow motion 30×.</p>`,
      anwendungen: `
        <ul>
          <li><b>Microwave oven</b>: the high-voltage transformer, capacitor and diode form a Villard circuit that feeds the magnetron with a pulsating high voltage.</li>
          <li><b>X-ray tubes</b> and high-voltage test equipment: multi-stage Greinacher cascades deliver 50 kV to over 1 MV.</li>
          <li><b>Picture tubes</b> of televisions and monitors: the anode voltage of ≈ 25 kV came from a cascade on the line output transformer (later a diode-split transformer).</li>
          <li><b>Photomultipliers</b>, Geiger counters, image intensifiers: a cascade supplies the graded dynode voltages at the same time.</li>
          <li><b>Laser printers, photocopiers, ionisers, air purifiers</b>: corona voltage of a few kV.</li>
          <li><b>Particle accelerators</b>: in 1932 the Cockcroft–Walton accelerator brought about the first artificial nuclear transmutation.</li>
          <li><b>Charge pumps</b> in integrated circuits (e.g. RS-232 drivers, gate drivers for <a href="#mosfet">MOSFETs</a>): the same idea with switches instead of diodes.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#diode">diodes</a>:</b> each conducting diode costs its forward voltage; reverse voltage per diode ≈ 2 · Û. For high frequencies use fast diodes, for small voltages <a href="#schottky">Schottky diodes</a>.</li>
          <li><b>With <a href="#kondensator">capacitors</a>:</b> their size determines load drop and ripple. The voltage rating only needs to be ≈ 2 · Û (the first stage even just Û).</li>
          <li><b>With the <a href="#transformator">transformer</a>:</b> it supplies the alternating voltage and must be able to deliver current in both half-waves; its internal resistance limits the charging current peaks.</li>
          <li><b>With the <a href="#brueckengleichrichter">bridge rectifier</a> and <a href="#glaettung">smoothing</a>:</b> the Delon circuit is half a bridge in which two diodes are replaced by capacitors – the same smoothing physics, just with double the voltage.</li>
          <li><b>With oscillators:</b> an <a href="#ne555">NE555</a>, a <a href="#kippstufe">multivibrator</a> or a <a href="#mikrocontroller">microcontroller</a> supplies the square wave for small doublers without a transformer; a higher frequency allows smaller capacitors.</li>
          <li><b>With the <a href="#widerstand">resistor</a>:</b> a bleeder resistor across the output is a must with high voltage – otherwise charged cascades remain dangerous for a long time.</li>
        </ul>`,
    },
  },

emitterschaltung: {
    name: 'Transistor amplifier (common emitter)',
    kurz: 'The basic amplifier circuit: one transistor turns a small AC signal into a large one – with inverted polarity.',
    sims: [
      { titel: 'Operating point, gain and clipping', beschreibung: 'A 1 kHz sine wave (in slow motion) drives the base. In the output characteristics the operating point moves back and forth along its track; below you see input and output: inverted and amplified. Switch in C_E, turn up the amplitude or push the operating point away from the centre with R_2 – then the peaks are cut off.' },
    ],
    abschnitte: {
      aufbau: `
        <p>The common-emitter circuit is the most important basic circuit of the <a href="#transistor">bipolar transistor</a>. It owes its name to the fact that, for the AC signal, the <b>emitter</b> is the common reference point of input and output: the signal goes into the base and is taken off, amplified, at the collector. The two other basic circuits are the common-collector circuit (emitter follower) and the common-base circuit.</p>
        <p>Besides the NPN transistor (a BC547B in the animation), a complete amplifier stage needs six components:</p>
        <ul>
          <li><b>Base voltage divider R<sub>1</sub>/R<sub>2</sub></b> – two <a href="#widerstand">resistors</a> between supply and ground. They fix the DC voltage at the base and thus the <b>operating point</b>, i.e. the quiescent state without a signal.</li>
          <li><b>Collector resistor R<sub>C</sub></b> – converts the change of the collector current into a change of voltage. This is where the amplified signal appears.</li>
          <li><b>Emitter resistor R<sub>E</sub></b> – provides <b>negative feedback</b>: if the current rises, the emitter voltage rises and holds the transistor back. This stabilises the operating point against temperature and spread between samples.</li>
          <li><b>Emitter capacitor C<sub>E</sub></b> (optional) – an <a href="#elko">electrolytic capacitor</a> across R<sub>E</sub>. It short-circuits R<sub>E</sub> for the AC signal and removes the negative feedback for the signal: the gain rises sharply.</li>
          <li><b>Coupling capacitors C<sub>K1</sub> and C<sub>K2</sub></b> – <a href="#kondensator">capacitors</a> at input and output. They pass the AC signal but block the DC voltage. So the signal source does not shift the operating point, and the DC voltage of the collector does not reach the next stage.</li>
        </ul>
        <p>In the animation the source is a 1 kHz sine-wave generator, and the supply delivers 12 V.</p>`,
      funktion: `
        <p><b>Without a signal</b> a quiescent current flows: the divider lifts the base to about 2 V, the emitter sits about 0.65 V lower, i.e. at about 1.4 V. Through R<sub>E</sub> = 1 kΩ this gives about 1.4 mA – and almost the same current flows through R<sub>C</sub>. The collector settles at a quiescent voltage around which the signal will later swing. This point lies on the <b>load line</b> in the <b>output characteristics</b>: the line connects the open-circuit point (I<sub>C</sub> = 0, U<sub>CE</sub> = U<sub>B</sub>) with the short-circuit current U<sub>B</sub>/(R<sub>C</sub> + R<sub>E</sub>).</p>
        <p><b>With a signal</b> the base voltage swings around its quiescent value. Even small changes of U<sub>BE</sub> change the collector current noticeably. More current means a larger voltage drop across R<sub>C</sub> – the collector voltage <b>falls</b>. So when the input voltage rises, the output voltage falls: output and input are <b>180° out of phase</b>. That is exactly what the minus sign in the gain formula stands for.</p>
        <p>How much the stage amplifies is decided by the emitter branch. <b>Without C<sub>E</sub></b> the emitter voltage follows the base almost one to one, and the current changes by u<sub>e</sub>/R<sub>E</sub>. The gain is then simply v ≈ −R<sub>C</sub>/R<sub>E</sub>, about −4.7 here – small, but very linear and independent of the individual transistor. <b>With C<sub>E</sub></b> the emitter stays fixed for the signal; only the small <b>differential emitter resistance</b> r<sub>e</sub> = U<sub>T</sub>/I<sub>C</sub> (about 18 Ω at 1.4 mA) holds it back. The gain jumps to about −250, but it depends on the quiescent current and the temperature, and because the diode characteristic is curved, the stage distorts visibly at just a few millivolts of input.</p>
        <p><b>Overdriving:</b> the collector cannot rise above the supply voltage (the transistor then turns off, I<sub>C</sub> = 0), and it cannot fall below about 0.2 V above the emitter (saturation). If the signal becomes too large, the stage cuts off the peaks – this is <b>clipping</b>. If the operating point is not in the centre, one half-wave hits its limit much earlier than the other.</p>
        <p class="merke">The operating point belongs in the middle of the load line, so that the signal has the same room upwards and downwards. R<sub>E</sub> stabilises it, C<sub>E</sub> restores the gain for the signal – at the price of distortion and spread. Good amplifiers therefore leave part of R<sub>E</sub> unbypassed.</p>`,
      formeln: `
        <span class="formel">U<sub>base</sub> ≈ U<sub>B</sub> · R<sub>2</sub> / (R<sub>1</sub> + R<sub>2</sub>) &nbsp;&nbsp; (divider current ≥ 10 · I<sub>B</sub>)</span>
        <span class="formel">U<sub>E</sub> = U<sub>base</sub> − 0.65 V, &nbsp; I<sub>C</sub> ≈ I<sub>E</sub> = U<sub>E</sub> / R<sub>E</sub></span>
        <span class="formel">U<sub>CE</sub> = U<sub>B</sub> − I<sub>C</sub> · (R<sub>C</sub> + R<sub>E</sub>) &nbsp;&nbsp; (load line)</span>
        <span class="formel">r<sub>e</sub> = U<sub>T</sub> / I<sub>C</sub> ≈ 26 mV / I<sub>C</sub></span>
        <span class="formel">without C<sub>E</sub>: &nbsp; v = −R<sub>C</sub> / (R<sub>E</sub> + r<sub>e</sub>) ≈ −R<sub>C</sub> / R<sub>E</sub></span>
        <span class="formel">with C<sub>E</sub>: &nbsp; v ≈ −R<sub>C</sub> / r<sub>e</sub> = −R<sub>C</sub> · I<sub>C</sub> / U<sub>T</sub></span>
        <span class="formel">r<sub>in</sub> ≈ R<sub>1</sub> ∥ R<sub>2</sub> ∥ β · (R<sub>E</sub> + r<sub>e</sub>), &nbsp; r<sub>out</sub> ≈ R<sub>C</sub></span>
        <span class="formel">lower cut-off frequency per coupling capacitor: &nbsp; f<sub>l</sub> = 1 / (2π · r · C<sub>K</sub>)</span>
        <table>
          <tr><th>Quantity</th><th>Meaning</th><th>Values in the animation</th></tr>
          <tr><td>U<sub>B</sub></td><td>supply voltage</td><td>12 V</td></tr>
          <tr><td>R<sub>1</sub> / R<sub>2</sub></td><td>base voltage divider</td><td>47 kΩ / 10 kΩ → U<sub>base</sub> ≈ 2.05 V</td></tr>
          <tr><td>R<sub>C</sub></td><td>collector resistor</td><td>4.7 kΩ</td></tr>
          <tr><td>R<sub>E</sub></td><td>emitter resistor</td><td>1 kΩ</td></tr>
          <tr><td>I<sub>C</sub>, U<sub>CE</sub></td><td>operating point</td><td>≈ 1.4 mA, ≈ 4.0 V</td></tr>
          <tr><td>v</td><td>voltage gain</td><td>≈ −4.6 without C<sub>E</sub>, ≈ −250 with C<sub>E</sub></td></tr>
          <tr><td>C<sub>K1</sub>, C<sub>K2</sub>, C<sub>E</sub></td><td>coupling and emitter capacitors</td><td>10 µF, 10 µF, 100 µF</td></tr>
        </table>
        <table>
          <tr><th>Transistor</th><th>Current gain h<sub>FE</sub></th><th>U<sub>CEO</sub></th><th>I<sub>C,max</sub></th><th>Special feature</th></tr>
          <tr><td>BC547B</td><td>200 … 450</td><td>45 V</td><td>100 mA</td><td>standard small-signal type</td></tr>
          <tr><td>BC550C</td><td>420 … 800</td><td>45 V</td><td>100 mA</td><td>low noise, for preamplifiers</td></tr>
          <tr><td>2N3904</td><td>100 … 300</td><td>40 V</td><td>200 mA</td><td>American standard type</td></tr>
        </table>
        <p class="klein">Typical values. The animation uses B = 250, U<sub>T</sub> = 25.85 mV, an exponential base-emitter characteristic and ideal capacitors (at 1 kHz they act like short circuits). The output is unloaded; a load R<sub>L</sub> would be in parallel with R<sub>C</sub> and lower the gain.</p>`,
      anwendungen: `
        <ul>
          <li><b>Microphone and pickup preamplifiers</b>: raise millivolt signals to line level</li>
          <li><b>Sensor amplifiers</b> for small AC signals, for example after a <a href="#piezo">piezo</a> or a <a href="#fotodiode">photodiode</a></li>
          <li><b>Intermediate stages</b> in radios, transceivers and oscillators</li>
          <li><b>Driver stage</b> ahead of an output stage with higher current</li>
          <li>The <b>teaching example</b> par excellence: operating point, output characteristics and small-signal analysis are learnt on this stage</li>
          <li>Today often replaced by an <a href="#opv">operational amplifier</a> – the transistor amplifier then sits inside it</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With the <a href="#transistor">transistor</a>:</b> its current gain varies widely; the emitter resistor makes the stage almost independent of it. With a <a href="#pnp">PNP transistor</a> everything is mirrored: negative supply, or the transistor “hanging” from plus.</li>
          <li><b>With <a href="#kondensator">coupling capacitors</a>:</b> together with the input and output resistances they form high-pass filters. Values that are too small cut off the low notes.</li>
          <li><b>With an <a href="#elko">electrolytic capacitor</a> as C<sub>E</sub>:</b> fit it with the right polarity – plus to the emitter, minus to ground. At the lowest frequency it must still be small compared with r<sub>e</sub>, hence 100 µF and more.</li>
          <li><b>With the next stage:</b> its input resistance lies in parallel with R<sub>C</sub> and lowers the gain. An emitter follower in between decouples them.</li>
          <li><b>With the <a href="#potentiometer">potentiometer</a>:</b> used instead of R<sub>2</sub>, it lets you set the operating point – exactly what the slider in the animation does.</li>
          <li><b>With the <a href="#ntc">NTC</a>:</b> used in the past in the base divider for temperature compensation; today the emitter resistor does that job.</li>
        </ul>`,
    },
  },

kippstufe: {
    name: 'Astable multivibrator',
    kurz: 'Two transistors switch each other off via two capacitors – an alternating flasher without an IC.',
    sims: [
      { titel: 'Alternating flasher: two transistors switch each other', beschreibung: 'The LEDs flash alternately. Below are the voltages at the collectors and at the bases: at switch-over the base of the transistor that has just turned off jumps far negative and then charges back up through R_B. Short periods run in slow motion.' },
    ],
    abschnitte: {
      aufbau: `
        <p>The astable multivibrator (in German <i>astabile Kippstufe</i>) is the classic square-wave generator built from discrete parts. It consists of two identical halves that are cross-connected:</p>
        <ul>
          <li>two NPN <a href="#transistor">transistors</a> T<sub>1</sub> and T<sub>2</sub> (for example BC547), working as switches,</li>
          <li>one <b>collector load</b> each – here an <a href="#led">LED</a> with a 470 Ω series resistor, otherwise simply a <a href="#widerstand">resistor</a>,</li>
          <li>one <b>base resistor</b> each, R<sub>B1</sub> and R<sub>B2</sub>, from the supply to the base,</li>
          <li>two <b>coupling capacitors</b> C<sub>1</sub> and C<sub>2</sub> (<a href="#elko">electrolytic capacitors</a>), each from the collector of one transistor to the base of the other – the <b>cross-coupling</b> that gives the circuit its character.</li>
        </ul>
        <p>In the schematic the two coupling branches cross the base lines. They are <i>not</i> connected there; the small arcs (wire crossovers) show this. “Astable” means that the circuit has no stable state – it flips back and forth by itself, endlessly. Its relatives are the <b>monostable</b> multivibrator (one stable state, one pulse per trigger) and the <b>bistable</b> multivibrator, the <a href="#flipflop">flip-flop</a>.</p>`,
      funktion: `
        <p>Suppose <b>T<sub>1</sub> is conducting</b>. Its collector is almost at ground, LED1 is lit. Capacitor C<sub>1</sub> is connected with its left side to this collector and with its right side to the base of T<sub>2</sub>. Just before, the collector of T<sub>1</sub> was still close to the supply voltage – C<sub>1</sub> was charged to that voltage. Because the voltage across a <a href="#kondensator">capacitor</a> cannot change abruptly, the base of T<sub>2</sub> jumps down by the same amount when T<sub>1</sub> turns on: to a <b>negative voltage</b> of roughly −U<sub>B</sub>. T<sub>2</sub> is reliably off.</p>
        <p>Now R<sub>B2</sub> recharges the capacitor: the base voltage of T<sub>2</sub> creeps exponentially from about −U<sub>B</sub> towards +U<sub>B</sub>. At about +0.7 V T<sub>2</sub> starts to conduct. Its collector falls to ground, LED2 comes on – and through C<sub>2</sub> the base of T<sub>1</sub> is now pulled negative. T<sub>1</sub> turns off, and the game starts again as a mirror image.</p>
        <p>The transistor that is off lets its collector rise again through LED and series resistor, recharging its coupling capacitor for the next switch-over. This is quick (470 Ω · C), which is why the edges at the collectors are almost vertical – only the rising edge is slightly rounded, and the LED that has just gone out glows faintly for a moment while recharging.</p>
        <p class="merke">Each half sets the duration of the <i>other</i>: R<sub>B2</sub>·C<sub>1</sub> determines how long T<sub>2</sub> is off (LED1 lit), R<sub>B1</sub>·C<sub>2</sub> how long T<sub>1</sub> is off. The base voltage shows the typical negative spike of almost −U<sub>B</sub> – more reverse voltage than the base-emitter junction of a transistor normally has to withstand.</p>
        <p>With LEDs as the load, the collector does not reach the full supply voltage but only U<sub>B</sub> minus the LED voltage. The negative spike is correspondingly smaller, and the times become somewhat shorter than the rule of thumb predicts – especially at low supply voltage. The animation shows both values.</p>`,
      formeln: `
        <span class="formel">t<sub>1</sub> ≈ 0.69 · R<sub>B2</sub> · C<sub>1</sub> &nbsp;&nbsp; (T<sub>2</sub> off, LED1 lit)</span>
        <span class="formel">t<sub>2</sub> ≈ 0.69 · R<sub>B1</sub> · C<sub>2</sub> &nbsp;&nbsp; (T<sub>1</sub> off, LED2 lit)</span>
        <span class="formel">T = t<sub>1</sub> + t<sub>2</sub> ≈ 0.69 · (R<sub>B1</sub> · C<sub>1</sub> + R<sub>B2</sub> · C<sub>2</sub>), &nbsp; f = 1 / T</span>
        <span class="formel">more precisely: t = R<sub>B</sub> · C · ln((U<sub>B</sub> − U<sub>min</sub>) / (U<sub>B</sub> − 0.7 V)) &nbsp;&nbsp; (U<sub>min</sub>: negative peak of the base voltage)</span>
        <span class="formel">reliable saturation: &nbsp; R<sub>B</sub> &lt; B · R<sub>C</sub> &nbsp;&nbsp; (B: current gain, R<sub>C</sub>: collector load)</span>
        <p>The 0.69 is ln 2: without an LED the base jumps to about −U<sub>B</sub> and charges towards +U<sub>B</sub>; by 0 V exactly half of the way is done. Because the supply voltage appears in both numerator and denominator, the frequency hardly depends on it.</p>
        <table>
          <tr><th>Application</th><th>R<sub>B</sub></th><th>C</th><th>Collector load</th><th>Period T</th></tr>
          <tr><td>alternating flasher</td><td>47 kΩ</td><td>22 µF</td><td>LED + 470 Ω</td><td>≈ 1.4 s</td></tr>
          <tr><td>fast flasher</td><td>22 kΩ</td><td>10 µF</td><td>LED + 470 Ω</td><td>≈ 0.3 s</td></tr>
          <tr><td>tone generator (1 kHz)</td><td>33 kΩ</td><td>22 nF</td><td>1 kΩ</td><td>≈ 1 ms</td></tr>
          <tr><td>clock for counters</td><td>100 kΩ</td><td>1 µF</td><td>4.7 kΩ</td><td>≈ 0.14 s</td></tr>
        </table>
        <table>
          <tr><th>BC547B rating</th><th>Value</th><th>Meaning here</th></tr>
          <tr><td>U<sub>EBO</sub></td><td>6 V</td><td>maximum reverse voltage of the base – the negative spike must not exceed it</td></tr>
          <tr><td>h<sub>FE</sub></td><td>200 … 450</td><td>a base current of a few tens of µA is enough for 15 mA LED current</td></tr>
          <tr><td>U<sub>CE,sat</sub></td><td>≈ 0.1 … 0.2 V</td><td>collector of the conducting transistor</td></tr>
        </table>
        <p class="klein">Typical values. The animation assumes saturated transistors (U<sub>CE</sub> = 0.1 V, U<sub>BE</sub> = 0.7 V), a red LED with a threshold of 1.7 V and C<sub>1</sub> = C<sub>2</sub> = C. Short periods run in slow motion.</p>`,
      anwendungen: `
        <ul>
          <li><b>Alternating flasher</b> – the classic hobby project, for example for level crossings on a model railway</li>
          <li><b>Tone generator</b> and buzzer with a small capacitor (kilohertz range)</li>
          <li><b>Clock generator</b> for simple counters and running lights</li>
          <li><b>Square-wave source</b> for voltage converters and charge pumps</li>
          <li><b>Teaching circuit</b> for capacitor recharging and the transistor as a switch</li>
          <li>In products today usually replaced by the <a href="#ne555">NE555</a>, a logic gate or a <a href="#mikrocontroller">microcontroller</a></li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#elko">electrolytic capacitors</a>:</b> plus to the collector, minus to the base – after all, the base side goes negative. Their tolerance of ±20 % means the two halves are rarely exactly equal in length.</li>
          <li><b>With <a href="#led">LEDs</a>:</b> they reduce the voltage swing at the collector by their forward voltage; blue and white LEDs therefore need a supply of at least 6 V.</li>
          <li><b>With the <a href="#transistor">transistor</a>:</b> above about 6 V supply the negative spike can exceed the permissible base-emitter reverse voltage U<sub>EBO</sub>. Remedy: a <a href="#diode">diode</a> in series with the base, or a lower voltage.</li>
          <li><b>With the <a href="#ne555">NE555</a>:</b> it does the same job with a more accurate frequency and an adjustable duty cycle.</li>
          <li><b>With the <a href="#flipflop">flip-flop</a>:</b> replace the coupling capacitors with resistors and the astable becomes a bistable multivibrator – it stays in either state.</li>
          <li><b>With the <a href="#potentiometer">potentiometer</a>:</b> in series with a base resistor it makes the flashing rate adjustable.</li>
        </ul>`,
    },
  },

schmitttrigger: {
    name: 'Schmitt trigger',
    kurz: 'A comparator with two switching thresholds: it turns noisy or slow signals into clean square waves.',
    sims: [
      { titel: 'Two thresholds instead of one: hysteresis against chattering', beschreibung: 'A slow, noisy signal runs into the Schmitt trigger. Top right is the hysteresis curve, below is the time plot with both thresholds. At the very bottom, for comparison, a simple comparator without hysteresis: it chatters at every zero crossing. Increase the noise or reduce R_1 until the Schmitt trigger chatters too.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A Schmitt trigger is a <b>comparator with positive feedback</b>. The comparator – here an <a href="#opv">operational amplifier</a> without negative feedback – compares two voltages and drives its output to the upper or lower limit. What is new is a voltage divider made of two <a href="#widerstand">resistors</a> R<sub>1</sub> and R<sub>2</sub>, which feeds part of the output voltage back to the <b>non-inverting input (+)</b>. Because this reinforces the signal in the same direction, it is called positive feedback – the opposite of the negative feedback of an amplifier.</p>
        <p>Two basic forms are common:</p>
        <ul>
          <li><b>Non-inverting:</b> the input signal reaches the + input through R<sub>1</sub>, R<sub>2</sub> leads back from the output, and the − input is connected to ground (or to a reference voltage). When the input rises above the upper threshold, the output jumps up.</li>
          <li><b>Inverting:</b> the signal goes directly to the − input; the + input hangs on the divider R<sub>2</sub> (to the output) / R<sub>1</sub> (to ground). When the input rises above the upper threshold, the output jumps down.</li>
        </ul>
        <p>The circuit is named after Otto H. Schmitt, who described it in 1934 – still with valves – as a “thermionic trigger”. It is also available as a ready-made logic device: the <b>74HC14</b> contains six inverting Schmitt triggers, the <b>CD40106</b> likewise in CMOS 4000 technology. In the symbol according to IEC 60617-12 (DIN EN 60617-12) you recognise them by the <b>hysteresis sign</b> in the box – a small loop that reproduces exactly the curve from the animation.</p>`,
      funktion: `
        <p>A simple comparator switches at exactly one voltage. If the input signal creeps slowly past this threshold with a little noise on top, it crosses the threshold back and forth several times in quick succession: the output <b>chatters</b> or “bounces”. A following counter would count every one of these edges.</p>
        <p>Positive feedback shifts the threshold depending on the state of the output. For the non-inverting Schmitt trigger: if the output is low (−U<sub>sat</sub>), it pulls the + input down with it – the input first has to rise above the <b>upper threshold U<sub>T+</sub></b> before the output flips. If the output is high, the input must fall below the <b>lower threshold U<sub>T−</sub></b>. At the moment of flipping, the positive feedback reinforces the movement itself: the output jumps over abruptly, even if the input changes only slowly.</p>
        <p>The distance between the two thresholds is called <b>hysteresis</b> U<sub>H</sub>. As long as the noise is smaller than the hysteresis, it can no longer flip the output back – every edge occurs exactly once. In the curve U<sub>a</sub>(U<sub>e</sub>) this appears as a rectangular loop, traversed on the upper or the lower branch depending on the direction.</p>
        <p class="merke">Schmitt triggers have two switching thresholds instead of one. Which one applies depends on the output – the circuit has a memory. The hysteresis must be larger than the noise but smaller than the signal swing, otherwise it never switches.</p>
        <p>If the hysteresis is too large – i.e. the thresholds lie outside the range the input signal reaches – the output stays put. In the animation this happens when R<sub>1</sub> becomes too large compared with R<sub>2</sub>.</p>`,
      formeln: `
        <p><b>Non-inverting</b> (input via R<sub>1</sub> to +, feedback R<sub>2</sub>, − to ground):</p>
        <span class="formel">U<sub>T±</sub> = ± U<sub>sat</sub> · R<sub>1</sub> / R<sub>2</sub></span>
        <span class="formel">U<sub>H</sub> = U<sub>T+</sub> − U<sub>T−</sub> = 2 · U<sub>sat</sub> · R<sub>1</sub> / R<sub>2</sub></span>
        <p><b>Inverting</b> (input to −, divider R<sub>2</sub> from the output and R<sub>1</sub> to ground at +):</p>
        <span class="formel">U<sub>T±</sub> = ± U<sub>sat</sub> · R<sub>1</sub> / (R<sub>1</sub> + R<sub>2</sub>)</span>
        <span class="formel">U<sub>H</sub> = 2 · U<sub>sat</sub> · R<sub>1</sub> / (R<sub>1</sub> + R<sub>2</sub>)</span>
        <p>With a reference voltage U<sub>ref</sub> instead of ground, the centre of the two thresholds shifts; the hysteresis stays the same.</p>
        <table>
          <tr><th>Device</th><th>Type</th><th>Supply</th><th>Thresholds (typical)</th><th>Hysteresis</th></tr>
          <tr><td>74HC14</td><td>6 inverting Schmitt triggers, CMOS</td><td>2 … 6 V</td><td>at 4.5 V: U<sub>T+</sub> ≈ 2.5 V, U<sub>T−</sub> ≈ 1.6 V</td><td>≈ 0.9 V</td></tr>
          <tr><td>CD40106</td><td>6 inverting Schmitt triggers, CMOS 4000</td><td>3 … 18 V</td><td>at 10 V: U<sub>T+</sub> ≈ 5.9 V, U<sub>T−</sub> ≈ 3.9 V</td><td>≈ 2 V</td></tr>
          <tr><td>LM393 + 2 resistors</td><td>comparator, open collector</td><td>2 … 30 V (LM393B: 2 … 36 V)</td><td colspan="2">freely selectable via R<sub>1</sub>, R<sub>2</sub> (pull-up resistor at the output required)</td></tr>
          <tr><td>TL071 + 2 resistors</td><td>operational amplifier as comparator</td><td>±5 … ±18 V</td><td colspan="2">freely selectable; slower than a real comparator</td></tr>
        </table>
        <p class="klein">Typical values. The animation uses a ±12 V supply and U<sub>sat</sub> = ±11 V; input ±5 V, one period lasts 6 s. The dashed line in the curve is the comparator without hysteresis.</p>`,
      anwendungen: `
        <ul>
          <li><b>Debouncing</b> <a href="#taster">push buttons</a> and switches together with an RC network</li>
          <li><b>Signal conditioning</b>: turning noisy, smeared or long-distance digital signals back into clean edges</li>
          <li><b>Threshold switches</b> for sensors: twilight switch with an <a href="#ldr">LDR</a>, thermostat with an <a href="#ntc">NTC</a> – the hysteresis prevents flickering at the switching point</li>
          <li><b>Square-wave generator</b>: an inverting Schmitt trigger with a resistor and a <a href="#kondensator">capacitor</a> from the output back to the input oscillates by itself</li>
          <li><b>Sine-to-square converter</b> in frequency counters and tachometers (<a href="#hall">Hall sensor</a>, <a href="#drehgeber">rotary encoder</a>)</li>
          <li><b>Microcontroller inputs</b>: many pins have built-in Schmitt triggers</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With the <a href="#opv">operational amplifier</a>:</b> negative feedback makes it an amplifier, positive feedback a Schmitt trigger – the same two resistors, just connected to the other input.</li>
          <li><b>With <a href="#widerstand">resistors</a>:</b> their ratio sets the hysteresis. Large values (10 kΩ … 1 MΩ) load the source and the output only slightly.</li>
          <li><b>With a <a href="#kondensator">capacitor</a> and a resistor:</b> at the input as a low-pass filter against bouncing; fed back from the output to the inverting input they make an oscillator.</li>
          <li><b>With the <a href="#ne555">NE555</a>:</b> inside, it is a Schmitt trigger with fixed thresholds at ⅓ and ⅔ U<sub>B</sub>.</li>
          <li><b>With <a href="#logikgatter">logic gates</a>:</b> normal gates have only one threshold; slowly rising signals need a 74HC14 in front.</li>
          <li><b>With the <a href="#taster">push button</a>:</b> its bouncing contacts produce many pulses instead of one without a Schmitt trigger.</li>
        </ul>`,
    },
  },

phasenschieber: {
    name: 'Phase-shift oscillator',
    kurz: 'Three RC networks shift the phase by 180°, an inverting amplifier adds another 180° – and the circuit produces a sine wave all by itself.',
    sims: [
      { titel: 'Three RC networks and an amplifier: building up or dying away', beschreibung: 'The op-amp amplifies by R_f/R and inverts the phase by 180°; at f_0 the RC chain shifts it by another 180° and attenuates to 1/29. Set the gain below 29: the oscillation dies away. Above 29 it grows until the op-amp hits its limits – the higher the gain, the more the sine wave is distorted. R and C set the frequency (slow motion: two periods per second).' },
    ],
    abschnitte: {
      aufbau: `
        <p>The phase-shift oscillator is one of the simplest <b>sine-wave generators</b>. It consists of two parts: a <b>chain of three RC networks</b> and an <b>inverting amplifier</b> whose output is fed back to its own input through this chain.</p>
        <p>The components of the circuit in the animation:</p>
        <ul>
          <li><b>Three <a href="#kondensator">capacitors</a> C</b> in series and <b>three <a href="#widerstand">resistors</a> R</b> across them to ground – together three <b>high-pass filters</b> (C in series, R to ground). Each stage passes high frequencies and shifts the phase of the voltage forward.</li>
          <li>An <a href="#opv">operational amplifier</a> as an <b>inverting amplifier</b>. The third R of the chain is also its input resistor: it ends at the − input, which sits practically at 0 V as a <i>virtual ground</i> – electrically, exactly like a resistor to ground.</li>
          <li>The <b>feedback resistor R<sub>f</sub></b> from the output to the − input. It sets the gain: v = −R<sub>f</sub>/R.</li>
          <li>The + input is connected to ground; the op-amp is supplied with ±12 V.</li>
        </ul>
        <p>Instead of an op-amp a single <a href="#transistor">transistor</a> in common-emitter configuration will do – it inverts as well. That was the classic design with <a href="#roehre">valves</a> and later with transistors. There is also the chain with the parts swapped (R in series, C to ground, i.e. three low-pass filters); it oscillates at a different frequency but needs the same gain.</p>`,
      funktion: `
        <p>An oscillator is an amplifier that receives its own output signal back as its input signal – and <b>in phase</b>. The tiniest noise is amplified, fed back, amplified again … and grows into an oscillation. The condition for this is called the <b>Barkhausen criterion</b>:</p>
        <ul>
          <li><b>Phase condition:</b> once round the loop, the phase shift must be 360° (or 0°).</li>
          <li><b>Magnitude condition:</b> the loop gain – gain times attenuation of the feedback path – must be at least 1.</li>
        </ul>
        <p>The inverting amplifier provides 180°. The missing 180° come from the RC chain, and only at <b>one single frequency f<sub>0</sub></b>. A single RC stage can shift the phase by just under 90° at most – but by then the signal has almost vanished. Two stages would get just under 180°; only with three is 180° reached at a still usable amplitude. That is why there are three stages.</p>
        <p>You often read that each stage shifts by 60°. That is only true if the stages are decoupled by buffers. In the simple chain each stage loads the previous one; the shifts are shared unevenly: about <b>56°, 56° and 68°</b>. At f<sub>0</sub> they add up to exactly 180°, and the voltage at the end of the chain has shrunk to <b>1/29</b>. The amplifier has to make up for that: <b>R<sub>f</sub>/R ≥ 29</b>.</p>
        <p class="merke">If the gain is less than 29, any oscillation dies away. If it is exactly 29, it stays the same – an unstable state you never hit exactly. If it is larger, the oscillation grows until the amplifier reaches its limits. This <b>limiting</b> pushes the effective gain down to 29 by itself – at the cost of a distorted waveform. The closer you stay above 29, the cleaner the sine wave.</p>
        <p>Because limiting by overdriving deforms the curve, better circuits use gentler limiting: two anti-parallel <a href="#diode">diodes</a> across part of R<sub>f</sub>, or a <a href="#jfet">JFET</a> as a voltage-controlled resistor that readjusts the gain.</p>`,
      formeln: `
        <span class="formel">Oscillation frequency (high-pass chain, three equal stages): &nbsp; f<sub>0</sub> = 1 / (2π · √6 · R · C)</span>
        <span class="formel">Low-pass chain (R in series, C to ground): &nbsp; f<sub>0</sub> = √6 / (2π · R · C)</span>
        <span class="formel">Attenuation of the chain at f<sub>0</sub>: &nbsp; k = U<sub>3</sub> / U<sub>out</sub> = −1/29 &nbsp; (phase 180°)</span>
        <span class="formel">Oscillation condition (Barkhausen): &nbsp; |k · v| ≥ 1 &nbsp; ⇒ &nbsp; R<sub>f</sub> / R ≥ 29</span>
        <span class="formel">Transistor version (load resistor R<sub>C</sub>, textbook approximation): &nbsp; f<sub>0</sub> = 1 / (2π R C √(6 + 4 R<sub>C</sub>/R)), &nbsp; h<sub>FE</sub> ≥ 23 + 29 R/R<sub>C</sub> + 4 R<sub>C</sub>/R &nbsp; (at least 44.5)</span>
        <p>Typical designs with an op-amp (high-pass chain, R<sub>f</sub> a little above 29 · R, often a fixed resistor plus a <a href="#trimmer">trimmer</a>):</p>
        <table>
          <tr><th>Purpose</th><th>R</th><th>C</th><th>R<sub>f</sub></th><th>f<sub>0</sub> calculated</th></tr>
          <tr><td>Low-frequency oscillator (LFO)</td><td>47 kΩ</td><td>100 nF</td><td>1.5 MΩ</td><td>13.8 Hz</td></tr>
          <tr><td>Hum tone</td><td>10 kΩ</td><td>68 nF</td><td>330 kΩ</td><td>95.6 Hz</td></tr>
          <tr><td>Start values of the animation</td><td>10 kΩ</td><td>10 nF</td><td>350 kΩ</td><td>650 Hz</td></tr>
          <tr><td>1 kHz test tone</td><td>10 kΩ</td><td>6.8 nF</td><td>330 kΩ</td><td>956 Hz</td></tr>
          <tr><td>Upper audio range</td><td>4.7 kΩ</td><td>1.5 nF</td><td>150 kΩ</td><td>9.2 kHz</td></tr>
        </table>
        <p>Up to a few kilohertz, standard op-amps such as the <b>TL071</b> (3 MHz gain-bandwidth product) or the <b>LM358</b> (0.7 MHz, 1.2 MHz as LM358B) are good enough. Rule of thumb: the gain-bandwidth product should be at least 100 times larger than 29 · f<sub>0</sub>; otherwise the op-amp itself adds phase shift and the frequency moves.</p>
        <p class="klein">In the animation: op-amp with ±12 V, output swing up to ±10.5 V. The oscillation runs in strong slow motion – two periods per second, whatever frequency R and C give.</p>`,
      anwendungen: `
        <ul>
          <li><b>Fixed-frequency sine generators</b> for test tones and simple measurement set-ups – few, cheap components</li>
          <li><b>Tremolo in guitar amplifiers:</b> in many valve amplifiers (such as the “vibrato” channels of classic Fender amps) a phase-shift oscillator with one valve produces the slow swelling of the volume.</li>
          <li><b>Low-frequency oscillators (LFO)</b> in effects units and synthesisers</li>
          <li><b>Teaching example</b> for feedback and the Barkhausen criterion – hardly any circuit shows the oscillation condition so clearly</li>
        </ul>
        <p>For high-quality, tunable sine generators the <a href="#wienbruecke">Wien bridge oscillator</a> is preferred: you only have to adjust two instead of three components at once, and it needs a gain of only 3 instead of 29.</p>`,
      wechselwirkung: `
        <ul>
          <li><b>With the <a href="#opv">operational amplifier</a>:</b> it must still manage the gain of 29 safely at f<sub>0</sub>. An op-amp that is too slow adds phase shift and lowers the frequency.</li>
          <li><b>With <a href="#widerstand">resistors</a> and <a href="#kondensator">capacitors</a>:</b> they set the frequency. Film or C0G ceramic capacitors keep f<sub>0</sub> stable; cheap X7R types change their capacitance with temperature and voltage.</li>
          <li><b>With a <a href="#trimmer">trimmer</a> in R<sub>f</sub>:</b> it sets the gain just above 29 – just enough for the circuit to start reliably and yet distort little.</li>
          <li><b>With <a href="#diode">diodes</a> or <a href="#zdiode">Zener diodes</a> across R<sub>f</sub>:</b> they limit the amplitude softly before the op-amp hits its rails.</li>
          <li><b>With a <a href="#transistor">transistor</a> instead of an op-amp:</b> its current gain h<sub>FE</sub> must be at least about 45; the load resistor detunes the frequency slightly.</li>
          <li><b>With the load at the output:</b> a low-impedance load does not change the chain as long as the op-amp output can drive it. With the transistor version, a buffer afterwards is better.</li>
        </ul>`,
    },
  },

wienbruecke: {
    name: 'Wien bridge oscillator',
    kurz: 'An op-amp, an RC network that returns only one frequency in phase, and a control that holds the gain at exactly 3 – the classic circuit for clean sine waves.',
    sims: [
      { titel: 'Wien bridge: gain of exactly 3 – and who takes care of it', beschreibung: 'At f_0 the Wien network passes exactly one third of the output voltage, in phase, to the + input. Set the gain v = 1 + R_f/R_g: below 3 the oscillation dies away, above 3 it grows. Without stabilisation it then hits the supply and distorts. Choose lamp, NTC or diodes – they bring the effective gain to 3 by themselves. Slow motion: 1.5 periods per second.' },
    ],
    abschnitte: {
      aufbau: `
        <p>The Wien bridge oscillator is the classic generator for <b>clean sine waves</b> in the audio range. It consists of an <a href="#opv">operational amplifier</a> and two feedback paths from the output to the two inputs:</p>
        <ul>
          <li><b>Positive feedback through the Wien network</b> to the + input: a series combination of <a href="#widerstand">resistor</a> R and <a href="#kondensator">capacitor</a> C, followed by a parallel combination of R and C to ground. This is a <i>band-pass filter</i>: the series capacitor blocks low frequencies, the parallel capacitor shorts high ones.</li>
          <li><b>Negative feedback through R<sub>f</sub> and R<sub>g</sub></b> to the − input: this voltage divider turns the op-amp into a non-inverting amplifier with v = 1 + R<sub>f</sub>/R<sub>g</sub>.</li>
          <li>A <b>non-linear component</b> in the negative feedback that lowers the gain slightly at large amplitude: a small <a href="#gluehlampe">incandescent lamp</a> instead of R<sub>g</sub>, an <a href="#ntc">NTC</a> instead of R<sub>f</sub>, or two anti-parallel <a href="#diode">diodes</a> across part of R<sub>f</sub>.</li>
        </ul>
        <p>The circuit is named after <b>Max Wien</b>, who in 1891 described a measuring bridge with exactly this RC network in one arm. Together, the Wien network and the feedback divider really do form a bridge; the op-amp sits across its diagonal.</p>
        <p><b>History:</b> in 1939 <b>William Hewlett</b> turned his graduate thesis at Stanford University into the audio oscillator <b>HP200A</b> – the first product of the Hewlett-Packard company, founded in a garage in Palo Alto. His trick was an ordinary <b>incandescent lamp</b> as a temperature-dependent resistor in the negative feedback. It kept the amplitude constant and made the instrument low in distortion, simple and cheap. Walt Disney bought eight units of the successor model HP200B for the sound work on the film “Fantasia”.</p>`,
      funktion: `
        <p><b>The Wien network selects the frequency.</b> At low frequencies its output voltage leads the input voltage (the series C acts), at high frequencies it lags behind (the parallel C acts). Exactly at <b>f<sub>0</sub> = 1/(2πRC)</b> the phase shift is <b>zero</b> and the network passes the most – exactly <b>one third</b> of the output voltage.</p>
        <p><b>The amplifier makes up for the third.</b> As the non-inverting amplifier does not shift the phase, the loop is in phase at f<sub>0</sub>. With v = 3 the third becomes the whole again – the loop gain is exactly 1 (Barkhausen criterion). For this, R<sub>f</sub> must equal 2 · R<sub>g</sub>.</p>
        <ul>
          <li><b>v &lt; 3:</b> any oscillation dies away, the circuit stays silent.</li>
          <li><b>v &gt; 3:</b> the oscillation grows – without countermeasures until the op-amp hits the supply voltage. Then the peaks are cut off and the sine wave becomes almost a square wave.</li>
        </ul>
        <p class="merke">An oscillator needs a little more than v = 3 to <b>start up</b>, but exactly 3 in <b>steady operation</b>. This contradiction is resolved by <b>amplitude stabilisation</b>: a component that lowers the gain at large amplitude brings v to 3 by itself – at an amplitude still well below the limit.</p>
        <p>The three usual solutions:</p>
        <ul>
          <li><b><a href="#gluehlampe">Incandescent lamp</a> as R<sub>g</sub>:</b> its tungsten filament is a PTC resistor. The larger the amplitude, the warmer the filament, the larger R<sub>g</sub> and the smaller v. Because the filament is slow (tenths of a second), its resistance hardly changes <i>within</i> one period – the waveform stays clean. Distortion well below 0.1 %.</li>
          <li><b><a href="#ntc">NTC</a> as R<sub>f</sub>:</b> a small thermistor is warmed by the signal power, its resistance falls – and so does v. It works like the lamp, only with the opposite temperature coefficient in the other position.</li>
          <li><b>Two anti-parallel <a href="#diode">diodes</a> across part of R<sub>f</sub>:</b> above about 0.5 V they conduct and bypass that part. Simple and fast, but the diodes act <i>within</i> every period – the sine wave is slightly flattened at the peaks (distortion typically around 1 %).</li>
        </ul>
        <p>For even better results, the amplitude is measured with a rectifier and the gain is controlled by a <a href="#jfet">JFET</a> acting as a voltage-controlled resistor.</p>`,
      formeln: `
        <span class="formel">Oscillation frequency (equal R and C): &nbsp; f<sub>0</sub> = 1 / (2π · R · C)</span>
        <span class="formel">Wien network: &nbsp; k = U<sub>+</sub> / U<sub>out</sub> = 1 / (3 + j(f/f<sub>0</sub> − f<sub>0</sub>/f)) &nbsp; ⇒ &nbsp; at f<sub>0</sub>: k = 1/3, phase 0°</span>
        <span class="formel">Gain of the non-inverting amplifier: &nbsp; v = 1 + R<sub>f</sub> / R<sub>g</sub></span>
        <span class="formel">Oscillation condition: &nbsp; k · v = 1 &nbsp; ⇒ &nbsp; v = 3, &nbsp; R<sub>f</sub> = 2 · R<sub>g</sub> &nbsp; (a little more to start up)</span>
        <span class="formel">Growth or decay per period (without limiting): &nbsp; factor e<sup>π(v − 3)</sup></span>
        <table>
          <tr><th>Version</th><th>R and C</th><th>Negative feedback</th><th>f<sub>0</sub></th></tr>
          <tr><td>1 kHz test tone, diodes</td><td>16 kΩ, 10 nF</td><td>R<sub>g</sub> = 10 kΩ, R<sub>f</sub> = 15 kΩ + 10 kΩ ∥ 2 × 1N4148 (v cold 3.5)</td><td>995 Hz</td></tr>
          <tr><td>Start values of the animation</td><td>15.9 kΩ, 10 nF</td><td>R<sub>g</sub> = 10 kΩ, R<sub>f</sub> = 23 kΩ (v = 3.3)</td><td>1.00 kHz</td></tr>
          <tr><td>Incandescent lamp</td><td>1.6 kΩ, 100 nF</td><td>R<sub>g</sub> = lamp (cold ≈ 150 Ω), R<sub>f</sub> ≈ 2.2 · R<sub>g, cold</sub></td><td>995 Hz</td></tr>
          <tr><td>Tunable 20 Hz … 20 kHz</td><td>dual-gang potentiometer + range switch 100 nF / 10 nF / 1 nF</td><td>lamp, NTC or JFET control</td><td>3 ranges of ×10 each</td></tr>
        </table>
        <p>For the audio range, low-noise op-amps such as the <b>NE5532</b> or <b>TL071</b> are suitable; with lamp stabilisation the op-amp must be able to deliver some tens of mA into the low-impedance feedback path. The capacitors should be film or C0G types so that f<sub>0</sub> stays stable.</p>
        <p class="klein">Typical values. In the animation: op-amp with ±12 V (output swing up to ±10.5 V), the capacitor range is chosen automatically, oscillation in slow motion (1.5 periods per second). The heating of lamp and NTC is shortened to about two periods – in reality it takes many hundreds of periods.</p>`,
      anwendungen: `
        <ul>
          <li><b>Audio oscillators</b> (tone generators) for measuring and repairing amplifiers – from the HP200A to today’s kits</li>
          <li><b>Low-distortion test signals</b> for measuring the distortion of audio equipment: good Wien oscillators reach 0.001 % and less</li>
          <li><b>Reference oscillations</b> for AC measuring bridges and sensor electronics (e.g. for inductive displacement transducers)</li>
          <li><b>Teaching:</b> the most illustrative oscillator – positive feedback, negative feedback and amplitude control in one circuit</li>
        </ul>
        <p>For fixed, very accurate frequencies <a href="#quarz">crystal oscillators</a> are used; for square and triangle waves the <a href="#ne555">NE555</a> or <a href="#funktionsgenerator">function generators</a>, which today mostly work digitally (DDS).</p>`,
      wechselwirkung: `
        <ul>
          <li><b>With the <a href="#opv">operational amplifier</a>:</b> at f<sub>0</sub> it must still have far more than a gain of 3 and be fast enough (slew rate); otherwise the frequency shifts and the sine wave distorts.</li>
          <li><b>With <a href="#widerstand">resistors</a> and <a href="#kondensator">capacitors</a>:</b> both Rs and both Cs set f<sub>0</sub>. For tuning, both Rs are adjusted together with a dual-gang <a href="#potentiometer">potentiometer</a> – or both Cs with a dual <a href="#drehkondensator">variable capacitor</a>, as in the HP200A.</li>
          <li><b>With the <a href="#gluehlampe">incandescent lamp</a>:</b> its PTC behaviour is the amplitude control. The thermal inertia keeps the waveform clean, but makes the amplitude “bounce” briefly after a change of frequency.</li>
          <li><b>With the <a href="#ntc">NTC</a>:</b> the mirror image of the lamp, in the place of R<sub>f</sub>. Here too the inertia is welcome.</li>
          <li><b>With <a href="#diode">diodes</a>:</b> the simplest limiting; their knee at about 0.5 V sets the amplitude and slightly deforms the peaks.</li>
          <li><b>With the load:</b> a load at the output does not load the Wien network as long as the op-amp output stays low-impedance. For low-impedance loads a buffer amplifier follows.</li>
        </ul>`,
    },
  },

sallenkey: {
    name: 'Active filter (Sallen-Key)',
    kurz: 'Two resistors, two capacitors and an op-amp as a voltage follower: a second-order filter that separates twice as steeply as an RC network – and whose quality factor you can choose.',
    sims: [
      { titel: 'Sallen-Key filter: Bode plot and step response', beschreibung: 'Choose low-pass or high-pass, the cut-off frequency f_g and the filter type (or a free quality factor Q). On the left the frequency response compared with a simple RC network with the same cut-off frequency: −40 instead of −20 dB per decade, with resonant peaking at high Q. On the right the response to a voltage step of 1 V: the higher Q, the more the output overshoots.' },
    ],
    abschnitte: {
      aufbau: `
        <p>The Sallen-Key filter (after R. P. Sallen and E. L. Key, who described it in 1955 at MIT Lincoln Laboratory) is the most popular circuit for <b>second-order active filters</b>. In the <b>unity-gain version</b> shown here, a low-pass filter consists of only five components:</p>
        <ul>
          <li>Two <a href="#widerstand">resistors</a> R<sub>1</sub> and R<sub>2</sub> in series in the signal path.</li>
          <li>A <a href="#kondensator">capacitor</a> C<sub>2</sub> from the second node to ground – as in a simple RC low-pass filter.</li>
          <li>A capacitor C<sub>1</sub> from the node between the resistors <b>back to the output</b>. This positive feedback makes the difference: it lifts the voltage near the cut-off frequency and so allows a steep yet flat response.</li>
          <li>An <a href="#opv">operational amplifier</a> as a <b>voltage follower</b> (output connected directly to the − input, gain 1). It practically does not load the RC network and provides a low-impedance output.</li>
        </ul>
        <p>For the <b>high-pass filter</b> you simply swap resistors and capacitors: C<sub>1</sub> and C<sub>2</sub> in series in the signal path, R<sub>1</sub> to the output, R<sub>2</sub> to ground. Band-pass filters can be built this way too. Higher-order filters are made by cascading several second-order stages (and, if needed, a first-order RC stage).</p>`,
      funktion: `
        <p>A simple <b>RC network</b> (first order) attenuates above its cut-off frequency at <b>20 dB per decade</b>: at ten times the frequency only a tenth of the voltage gets through. That is often not enough – interference at twice the frequency is hardly weakened.</p>
        <p>Two capacitors mean <b>two energy stores</b> – the filter is of second order and falls at <b>40 dB per decade</b>: at ten times the frequency only a hundredth remains. If you simply connected two RC networks one after the other, they would load each other, and the transition around the cut-off frequency would be soft and drop off early.</p>
        <p>This is where the capacitor C<sub>1</sub>, taken to the output, helps: below the cut-off frequency the output follows the input, there is hardly any voltage across C<sub>1</sub> – it does not interfere. Near the cut-off frequency the output pushes current into the middle node through C<sub>1</sub> and <b>lifts the curve</b>. How much is set by the <b>quality factor Q</b>; with unity gain it is determined solely by the ratio of the capacitors.</p>
        <p>Depending on Q, the classic filter types are distinguished:</p>
        <ul>
          <li><b>Bessel</b> (Q = 0.58): hardly any overshoot, all frequencies are delayed by the same time – the waveform is preserved. Ideal for square waves and pulses; in return the softest transition.</li>
          <li><b>Butterworth</b> (Q = 0.71): the passband is <b>maximally flat</b>, no peaking. The good compromise, and therefore the most common type.</li>
          <li><b>Chebyshev</b> (Q = 0.96 for 1 dB, 1.30 for 3 dB ripple): steeper transition, bought with <b>peaking</b> in the passband and marked overshoot.</li>
        </ul>
        <p class="merke">A high quality factor means a sharper edge, but <b>resonant peaking</b> in the frequency response and <b>overshoot</b> with ringing in the step response. From about Q = 5 the filter rings like a struck bell – and becomes sensitive to component tolerances.</p>`,
      formeln: `
        <span class="formel">Low-pass, unity gain: &nbsp; H(s) = 1 / (1 + s · C<sub>2</sub>(R<sub>1</sub> + R<sub>2</sub>) + s² · R<sub>1</sub>R<sub>2</sub>C<sub>1</sub>C<sub>2</sub>)</span>
        <span class="formel">Pole frequency: &nbsp; f<sub>0</sub> = 1 / (2π · √(R<sub>1</sub>R<sub>2</sub>C<sub>1</sub>C<sub>2</sub>))</span>
        <span class="formel">Quality factor (low-pass): &nbsp; Q = √(R<sub>1</sub>R<sub>2</sub>C<sub>1</sub>C<sub>2</sub>) / (C<sub>2</sub>(R<sub>1</sub> + R<sub>2</sub>)) &nbsp; ⇒ &nbsp; with R<sub>1</sub> = R<sub>2</sub>: &nbsp; Q = ½ · √(C<sub>1</sub>/C<sub>2</sub>)</span>
        <span class="formel">High-pass with C<sub>1</sub> = C<sub>2</sub>: &nbsp; Q = ½ · √(R<sub>2</sub>/R<sub>1</sub>) &nbsp; (R<sub>2</sub> to ground, R<sub>1</sub> to the output)</span>
        <span class="formel">Slope well beyond the cut-off frequency: &nbsp; 40 dB/decade (12 dB/octave), RC network: 20 dB/decade</span>
        <span class="formel">Resonant peaking (Q &gt; 0.707): &nbsp; |H|<sub>max</sub> = Q / √(1 − 1/(4Q²))</span>
        <span class="formel">Overshoot of the step response: &nbsp; os = e<sup>−π / √(4Q² − 1)</sup></span>
        <table>
          <tr><th>Type</th><th>Q</th><th>f<sub>g</sub> / f<sub>0</sub> (low-pass)</th><th>Peaking</th><th>Overshoot</th><th>C<sub>1</sub> / C<sub>2</sub></th></tr>
          <tr><td>critically damped</td><td>0.50</td><td>0.64</td><td>–</td><td>0 %</td><td>1</td></tr>
          <tr><td>Bessel</td><td>0.58</td><td>0.79</td><td>–</td><td>0.4 %</td><td>1.33</td></tr>
          <tr><td>Butterworth</td><td>0.71</td><td>1.00</td><td>–</td><td>4.3 %</td><td>2</td></tr>
          <tr><td>Chebyshev 1 dB</td><td>0.96</td><td>1.25</td><td>1.0 dB</td><td>15 %</td><td>3.66</td></tr>
          <tr><td>Chebyshev 3 dB</td><td>1.30</td><td>1.39</td><td>3.0 dB</td><td>27 %</td><td>6.81</td></tr>
        </table>
        <p><b>Example, 1 kHz Butterworth low-pass:</b> C<sub>2</sub> = 10 nF, C<sub>1</sub> = 22 nF (nearest standard value to 20 nF), R<sub>1</sub> = R<sub>2</sub> = 11 kΩ. Suitable op-amps are the TL071, NE5532 or, for a single supply, the MCP6001; the gain-bandwidth product should be at least 100 · Q · f<sub>0</sub>.</p>
        <p class="klein">Typical values. In the animation: R<sub>1</sub> = R<sub>2</sub> for the low-pass, C<sub>1</sub> = C<sub>2</sub> for the high-pass; the slider sets the −3 dB cut-off frequency f<sub>g</sub>, and f<sub>0</sub> is calculated from it. Ideal op-amp.</p>`,
      anwendungen: `
        <ul>
          <li><b>Anti-aliasing filters</b> in front of an <a href="#adwandler">A/D converter</a>: frequencies above half the sampling rate must be removed first</li>
          <li><b>Reconstruction filters</b> after D/A converters and PWM outputs of <a href="#mikrocontroller">microcontrollers</a> – steps or pulses become a smooth voltage</li>
          <li><b>Crossovers</b> in active loudspeakers (e.g. Linkwitz-Riley crossovers made of two Butterworth stages)</li>
          <li><b>Rumble and hiss filters</b> in audio equipment, subwoofer low-pass filters</li>
          <li><b>Measurement:</b> freeing sensor signals from mains hum and interference</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With the <a href="#opv">operational amplifier</a>:</b> as a voltage follower it needs a gain of 1, but enough bandwidth. If it is too slow, high frequencies reach the output directly through C<sub>1</sub> – the low-pass no longer blocks properly far above the cut-off.</li>
          <li><b>With <a href="#kondensator">capacitors</a>:</b> their ratio sets the quality factor. Use film or C0G types with 1–5 % tolerance; X7R ceramics change their value with voltage and distort.</li>
          <li><b>With <a href="#widerstand">resistors</a>:</b> values that are too small load the source and the op-amp, values that are too large add noise and react to input bias currents. 1 kΩ to 100 kΩ is usual.</li>
          <li><b>With the signal source:</b> its internal resistance adds to R<sub>1</sub> and detunes the filter. A low-impedance source or a buffer in front helps.</li>
          <li><b>With the simple <a href="#kondensator">RC network</a>:</b> an additional RC stage after the Sallen-Key gives a third-order filter (60 dB/decade).</li>
        </ul>`,
    },
  },

wheatstone: {
    name: 'Wheatstone bridge',
    kurz: 'Two voltage dividers side by side with a meter between them: this is how resistances are measured very precisely and how tiny changes of sensors become visible.',
    sims: [
      { titel: 'Balancing the bridge and measuring with sensors', beschreibung: 'Choose what sits in the bridge. For balancing, turn the pot R_P until the meter shows 0. Then R_P = R_x – no matter how large the supply voltage is. With an NTC or a strain gauge the bridge is balanced at rest, and U_d shows only the change. For the strain gauge the diagram compares quarter, half and full bridge. The dots show the electrons in both branches; nothing flows through the meter.' },
    ],
    abschnitte: {
      aufbau: `
        <p>The Wheatstone bridge consists of <b>four resistors</b> connected as two <b>voltage dividers</b>. Both dividers are connected in parallel to the same <b>supply voltage</b> U<sub>B</sub>. Between their two midpoints – the <b>bridge diagonal</b> – sits a meter. It is usually drawn as a diamond: supply on the left and right, measuring points at the top and bottom. The components in detail:</p>
        <ul>
          <li><b>R<sub>1</sub> and R<sub>2</sub></b> form the upper, <b>R<sub>3</sub> and R<sub>4</sub></b> the lower voltage divider. Measuring bridges use close-tolerance <a href="#widerstand">metal film resistors</a> (0.1 %, small temperature coefficient).</li>
          <li>One of the resistors is <b>adjustable</b> – a <a href="#potentiometer">potentiometer</a> or <a href="#trimmer">trimmer</a> for balancing – or a <b>sensor</b> whose resistance changes with a measured quantity: a <a href="#dms">strain gauge</a> (force, weight, pressure), an <a href="#ntc">NTC thermistor</a> (temperature), a <a href="#ldr">photoresistor</a> (light).</li>
          <li>The <b>meter</b> in the diagonal used to be a sensitive galvanometer with its zero in the middle. Today an <b>instrumentation amplifier</b> (a special <a href="#opv">operational amplifier</a> made of three op-amps) or a bridge <a href="#adwandler">A/D converter</a> such as the HX711 measures the differential voltage.</li>
          <li>The <b>supply</b> comes from a <a href="#batterie">battery</a> or, better, a <a href="#spannungsregler">voltage regulator</a> – the bridge voltage is proportional to it.</li>
        </ul>
        <p>The circuit is named after Charles Wheatstone, who made it known in 1843; it had already been devised by Samuel Hunter Christie in 1833.</p>`,
      funktion: `
        <p>Each of the two voltage dividers splits U<sub>B</sub> in the ratio of its resistors. The meter only sees the <b>difference</b> between the two midpoint voltages. If both dividers split in the same ratio, the midpoints are at the same potential: the bridge voltage U<sub>d</sub> is zero and no current flows through the meter. The bridge is <b>balanced</b>.</p>
        <p class="merke">Balance condition: <b>R<sub>1</sub> / R<sub>2</sub> = R<sub>3</sub> / R<sub>4</sub></b>. It contains neither the supply voltage nor the meter. A null measurement is therefore more accurate than any direct measurement – the meter only has to recognise “zero”, not display a value precisely.</p>
        <p>This gives two modes of operation:</p>
        <ul>
          <li><b>Null method</b> (balancing): an unknown resistor R<sub>x</sub> sits in one arm, a calibrated pot in another. You turn until U<sub>d</sub> = 0 and calculate R<sub>x</sub> from the three known resistors. This is how laboratory measuring bridges used to work; in the experiment above R<sub>2</sub> = R<sub>4</sub>, so at balance simply R<sub>x</sub> = R<sub>P</sub>.</li>
          <li><b>Deflection method</b>: the bridge is balanced at rest (all arms equal), then the sensor changes its resistance by ΔR. U<sub>d</sub> is a measure of the measured quantity. The big advantage: the resting value has already been subtracted, and the amplifier sees only the change – with a strain gauge often just a few millivolts on 5 V.</li>
        </ul>
        <p>With <b>strain gauges</b> one distinguishes by the number of active arms. In the <b>quarter bridge</b> only one gauge is active; it is the simplest, but slightly non-linear, and it responds to every temperature change of the gauge. In the <b>half bridge</b> two gauges with opposite strain (one stretched, one compressed) sit in the same divider: twice the signal, and uniform heating of both cancels out. The <b>full bridge</b> with four active gauges delivers four times the signal, is linear and temperature-compensated – every load cell is built like this.</p>
        <p>With the <b>NTC</b> the bridge is balanced at 25 °C; above that U<sub>d</sub> becomes positive, below it negative. Because the NTC resistance depends exponentially on temperature, the characteristic is curved and has to be converted in the microcontroller.</p>`,
      formeln: `
        <span class="formel">U<sub>d</sub> = U<sub>B</sub> · ( R<sub>2</sub> / (R<sub>1</sub> + R<sub>2</sub>) − R<sub>4</sub> / (R<sub>3</sub> + R<sub>4</sub>) )</span>
        <span class="formel">Balance (U<sub>d</sub> = 0): R<sub>1</sub> / R<sub>2</sub> = R<sub>3</sub> / R<sub>4</sub> &nbsp;⇒&nbsp; R<sub>x</sub> = R<sub>1</sub> = R<sub>2</sub> · R<sub>3</sub> / R<sub>4</sub></span>
        <span class="formel">Quarter bridge: U<sub>d</sub> ≈ U<sub>B</sub> · ¼ · ΔR/R &nbsp;&nbsp; half bridge: U<sub>d</sub> ≈ U<sub>B</sub> · ½ · ΔR/R &nbsp;&nbsp; full bridge: U<sub>d</sub> = U<sub>B</sub> · ΔR/R</span>
        <span class="formel">Strain gauge: ΔR/R = k · ε &nbsp;&nbsp; (k ≈ 2, ε strain) &nbsp;&nbsp; NTC: R(T) = R<sub>25</sub> · e<sup>B·(1/T − 1/298 K)</sup></span>
        <span class="formel">Sensitivity in mV/V: U<sub>d</sub> / U<sub>B</sub> at rated load</span>
        <table>
          <tr><th>Application</th><th>Bridge resistors</th><th>Supply</th><th>Signal</th><th>Typical parts</th></tr>
          <tr><td>Laboratory measuring bridge</td><td>R<sub>x</sub> 1 Ω … 1 MΩ, decade box or precision pot</td><td>1 … 10 V</td><td>null balance</td><td>metal film 0.1 %, 10-turn helical pot</td></tr>
          <tr><td>Load cell (full bridge)</td><td>4 × 350 Ω or 4 × 1 kΩ</td><td>5 V</td><td>1 … 3 mV/V, i.e. 5 … 15 mV</td><td>HX711 (24 bit, gain 128)</td></tr>
          <tr><td>Strain-gauge quarter bridge</td><td>120 Ω or 350 Ω, k ≈ 2.0</td><td>2.5 … 5 V</td><td>0.5 mV/V at 1000 µm/m</td><td>INA125, AD620, INA333</td></tr>
          <tr><td>Temperature with NTC</td><td>3 × 10 kΩ + NTC 10 kΩ (B 3950 K)</td><td>3.3 … 5 V</td><td>a few 100 mV per 10 K</td><td>NTCLE100E3103, B57861S0103</td></tr>
          <tr><td>Pressure sensor (piezoresistive)</td><td>4 diffused resistors ≈ 5 kΩ on silicon</td><td>5 V</td><td>≈ 10 … 20 mV/V</td><td>MPX2010, MPX5010 (with amplifier)</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: reference resistors 1 kΩ, NTC with R<sub>25</sub> = 10 kΩ and B = 3950 K, strain gauges with 350 Ω and k = 2.0. The meter is assumed to be ideal (infinitely high resistance).</p>`,
      anwendungen: `
        <ul>
          <li><b>Scales</b>: kitchen, parcel and crane scales measure with a strain-gauge full bridge in the load cell.</li>
          <li><b>Pressure and force sensors</b>: tyre pressure sensors, blood pressure monitors and industrial sensors contain a bridge of four resistors on a silicon membrane.</li>
          <li><b>Temperature measurement</b> with an NTC or a platinum resistance thermometer (Pt100), for example in heating controllers and laboratory equipment.</li>
          <li><b>Precise resistance measurement</b>: laboratory measuring bridges and fault location in cables (Murray loop: the ratio of the conductor resistances gives the location of an insulation fault).</li>
          <li><b>Air mass meters</b> in cars and hot-wire anemometers: a heated wire in one arm of the bridge is cooled more, the more air flows past.</li>
          <li><b>Gas detectors</b> with a catalytic sensor (pellistor): an active and a passive sensor sit in the same bridge; combustible gases heat only the active one.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#dms">strain gauge</a> and <a href="#ntc">NTC</a>:</b> the bridge turns their small change of resistance into a voltage that is zero at the resting value – the physics of the sensors is explained there.</li>
          <li><b>With <a href="#potentiometer">potentiometer</a> or <a href="#trimmer">trimmer</a>:</b> for null balancing. With load cells the zero point (tare) is nowadays usually balanced numerically in the microcontroller.</li>
          <li><b>With <a href="#opv">operational amplifier</a>:</b> a simple voltage follower is not enough, because both measuring points sit at about U<sub>B</sub>/2. What is needed is a <b>differential amplifier</b> with high common-mode rejection, ideally an instrumentation amplifier.</li>
          <li><b>With <a href="#adwandler">A/D converter</a>:</b> if the bridge is fed from the same voltage the converter uses as its reference (<i>ratiometric</i> measurement), fluctuations of the supply cancel out.</li>
          <li><b>With <a href="#spannungsregler">voltage regulator</a>:</b> without ratiometric measurement the supply must be stable, because U<sub>d</sub> is directly proportional to it.</li>
          <li><b>With <a href="#widerstand">resistor</a>:</b> the completion resistors must have the same temperature coefficient, otherwise the bridge goes out of balance when it warms up. The measuring current also heats every arm (P = I² · R) – so do not use too high a supply.</li>
        </ul>`,
    },
  },

pwmdimmer: {
    name: 'PWM dimmer',
    kurz: 'A MOSFET switches the load fully on and fully off many hundred times a second. The ratio of on-time to off-time sets the brightness – almost without losses.',
    sims: [
      { titel: 'Duty cycle, frequency and flicker', beschreibung: 'The controller switches the logic-level MOSFET on and off with the selected duty cycle. The oscilloscope at the bottom shows three periods of gate voltage and load current on a real time axis; the cursor moves in slow motion (one period = 2.5 s), and coloured wires are currently at high level. Below about 100 Hz the LED flickers – the flicker is shown in the same slow motion. With the motor you can see how the freewheeling diode takes over the current during the pauses.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A PWM dimmer consists of three parts: a <b>controller</b> that produces a square wave with adjustable duty cycle, a <b>power switch</b> and the <b>load</b>. The components in detail:</p>
        <ul>
          <li><b>PWM source</b>: a <a href="#mikrocontroller">microcontroller</a> (on the Arduino with <code>analogWrite()</code>, 8 bit, about 490 Hz) or an <a href="#ne555">NE555</a> as an astable multivibrator. With the 555, two diodes and a pot split the charging and the discharging path of the timing capacitor, so that the duty cycle can be set between about 5 and 95 % without changing the frequency much. This circuitry is not drawn in the animation.</li>
          <li><b>Gate resistor</b> R<sub>G</sub> (≈ 100 Ω): limits the current that charges the gate and damps oscillations on the line.</li>
          <li><b>Pull-down resistor</b> (10 kΩ) from gate to ground: keeps the MOSFET safely off while the control output is still floating – for example while the microcontroller starts up.</li>
          <li><b>Logic-level MOSFET</b> (N-channel, <a href="#mosfet">enhancement type</a>) as a <b>low-side switch</b> between load and ground. “Logic level” means: it is fully switched on with just 4.5 to 5 V at the gate. Typical types are the IRLZ44N, IRLB8721 or, for small currents, the AO3400 in a SOT-23 package.</li>
          <li><b>Load</b> between the positive terminal and the drain: an <a href="#led">LED strip</a> (three LEDs with a series resistor in each segment, many such segments in parallel), a <a href="#gluehlampe">filament lamp</a> or a <a href="#gleichstrommotor">DC motor</a>.</li>
          <li><b>Freewheeling diode</b> in parallel with every inductive load (motor, <a href="#relais">relay</a>, solenoid valve), ideally a fast <a href="#schottky">Schottky diode</a> such as the 1N5819 or SS34.</li>
        </ul>
        <p>Add to this an <a href="#elko">electrolytic capacitor</a> at the supply to absorb the current surges when switching, and thick, short wires in the load circuit.</p>`,
      funktion: `
        <p><b>Pulse-width modulation</b> (PWM) means: the load is not operated with a lower voltage but is switched fully on and fully off very quickly. The period T stays the same; only the on-time t<sub>on</sub> changes. Its share of the period is the <b>duty cycle</b> D. On average the load receives D · U<sub>B</sub> and the power D · P<sub>max</sub>.</p>
        <p class="merke">The MOSFET knows only “fully on” (a few milliohms, hardly any voltage, hardly any loss) and “fully off” (no current, no loss). That is why it hardly gets warm even at 10 A. A series resistor or a transistor in partial conduction would instead burn up the whole difference in power.</p>
        <p>Whether the eye notices the on and off depends on the <b>frequency</b>. Below about 60 to 100 Hz you see clear <b>flicker</b>. Above that the light merges for a steady gaze, but with fast eye movements or moving objects a lamp still breaks up into a chain of individual images up into the kilohertz range (<i>phantom array</i> or <i>stroboscopic effect</i>). Good LED drivers therefore work at a few kilohertz; the IEEE 1789 recommendation considers flicker above about 3 kHz harmless. A filament lamp flickers much less: its filament hardly cools down in the short pauses.</p>
        <p>The <b>perception of brightness</b> is not linear: the eye responds roughly to the ratio of two brightnesses, not to their difference. 10 % of the light already looks like about 38 % brightness, 50 % like a good three quarters (CIE lightness L*). If you want to dim evenly, calculate a <b>gamma correction</b> in the microcontroller (duty cycle ≈ setting<sup>2.2</sup> to setting<sup>2.8</sup>) and use more than 8 bits of resolution for the dark steps.</p>
        <p>With a <b>motor</b> the inductance of the winding comes into play: the current rises slowly when switching on and wants to keep flowing when switching off. Without a freewheeling diode the winding would drive the drain voltage up until the MOSFET breaks down. With the diode the current keeps flowing in the loop of winding and diode during the pause and decays slowly. If the frequency is too low, it drops to zero (<i>discontinuous current</i>), and the motor judders and hums. Between about 20 Hz and 16 kHz you can also hear the winding whine – which is why fans and motor drivers mostly work at 20 to 25 kHz.</p>`,
      formeln: `
        <span class="formel">T = 1 / f &nbsp;&nbsp; D = t<sub>on</sub> / T</span>
        <span class="formel">U<sub>avg</sub> = D · U<sub>B</sub> &nbsp;&nbsp; I<sub>avg</sub> = D · I<sub>max</sub> &nbsp;&nbsp; P = D · P<sub>max</sub> &nbsp;&nbsp; (resistive load)</span>
        <span class="formel">P<sub>MOSFET</sub> ≈ D · I<sub>max</sub>² · R<sub>DS,on</sub> + switching losses</span>
        <span class="formel">Switching time ≈ Q<sub>G</sub> / I<sub>G</sub> &nbsp;&nbsp; (gate charge divided by gate current)</span>
        <span class="formel">Perceived brightness (CIE L*): L* = 1.16 · ∛Y − 0.16 &nbsp;&nbsp; (Y = relative amount of light, for Y &gt; 0.9 %)</span>
        <table>
          <tr><th>Component</th><th>Rating</th><th>Typical value</th></tr>
          <tr><td>IRLZ44N (logic level)</td><td>U<sub>DS</sub>, I<sub>D</sub></td><td>55 V, 47 A</td></tr>
          <tr><td></td><td>R<sub>DS,on</sub> at 10 / 5 / 4 V</td><td>22 / 25 / 35 mΩ</td></tr>
          <tr><td></td><td>U<sub>GS(th)</sub>, Q<sub>G</sub></td><td>1 … 2 V, ≈ 48 nC</td></tr>
          <tr><td>AO3400 (SOT-23)</td><td>U<sub>DS</sub>, I<sub>D</sub>, R<sub>DS,on</sub> at 4.5 V</td><td>30 V, 5.8 A, ≤ 33 mΩ (typ. 19 mΩ)</td></tr>
          <tr><td>IRF540N (<i>not</i> logic level)</td><td>R<sub>DS,on</sub> at 10 V, U<sub>GS(th)</sub></td><td>44 mΩ, 2 … 4 V – only half switched on at 5 V</td></tr>
          <tr><td>Arduino Uno <code>analogWrite()</code></td><td>frequency, resolution</td><td>≈ 490 Hz (pins 5 and 6: ≈ 980 Hz), 8 bit</td></tr>
          <tr><td>NE555 dimmer</td><td>duty cycle, frequency</td><td>≈ 5 … 95 %, 100 Hz … 30 kHz depending on R and C</td></tr>
          <tr><td>1N5819 / SS34</td><td>Schottky freewheeling diode</td><td>40 V, 1 A or 3 A, U<sub>F</sub> ≤ 0.6 V or ≤ 0.5 V at rated current</td></tr>
          <tr><td>Gate resistor / pull-down</td><td>usual values</td><td>47 … 220 Ω / 10 … 100 kΩ</td></tr>
        </table>
        <p class="klein">Typical values from common datasheets. In the animation: 12 V, IRLZ44N, LED strip 12 W, filament lamp 21 W, motor with 4 Ω and 2 mH winding; its back-EMF is assumed, in simplified form, to be 0.75 · D · U<sub>B</sub>. The oscilloscope shows three periods on a real time axis; the cursor moves in slow motion (one period = 2.5 s).</p>`,
      anwendungen: `
        <ul>
          <li><b>Dimming LED strips and LED lamps</b>, also RGB strips with three MOSFETs for red, green and blue</li>
          <li><b>Backlighting</b> of displays and monitors</li>
          <li><b>Speed of fans and pumps</b>: four-pin PC fans receive a 25 kHz PWM signal</li>
          <li><b>Motor speed</b> in cordless screwdrivers, models and toys; for both directions with an <a href="#hbruecke">H-bridge</a></li>
          <li><b>Heating elements</b>, soldering irons and 3D-printer heated beds – thanks to their large thermal inertia a very low frequency is enough here</li>
          <li><b>Switched-mode power supplies</b> and <a href="#schaltregler">switching regulators</a> are based on the same principle but adjust the duty cycle automatically</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#mosfet">MOSFET</a>:</b> the decisive point is that it switches fully on with the gate voltage available – a normal MOSFET such as the IRF540N stays half conducting at 5 V and gets hot. The gate capacitance has to be charged and discharged at every switching event; at high frequencies a gate driver is needed.</li>
          <li><b>With <a href="#ne555">NE555</a> or <a href="#mikrocontroller">microcontroller</a>:</b> the 555 is the simplest PWM source without a program; the microcontroller can additionally do gamma correction, smooth fading in and out and remote control.</li>
          <li><b>With <a href="#led">LED</a>:</b> the brightness follows the average current almost linearly and the colour stays the same – unlike lowering the voltage, where LEDs simply go out below their forward voltage.</li>
          <li><b>With <a href="#gluehlampe">filament lamp</a>:</b> the cold filament has a much smaller resistance; at switch-on a multiple of the rated current flows for a moment. The MOSFET has to withstand this inrush current.</li>
          <li><b>With <a href="#gleichstrommotor">DC motor</a> and <a href="#diode">diode</a>:</b> the freewheeling diode is mandatory. It must be fast and carry the full motor current; slow rectifier diodes such as the 1N4007 get hot at a few kilohertz.</li>
          <li><b>With <a href="#widerstand">resistor</a>:</b> gate resistor and pull-down always belong to the circuit; without the pull-down a floating gate can turn the MOSFET half on.</li>
          <li><b>With <a href="#kondensator">capacitor</a>:</b> an electrolytic capacitor at the supply delivers the current peaks. Putting a capacitor in parallel with an LED load, on the other hand, would be wrong: it would be short-circuited at every switch-on.</li>
        </ul>`,
    },
  },

halbaddierer: {
    name: 'Half adder',
    kurz: 'An XOR and an AND gate add two bits: the XOR provides the sum, the AND the carry. Every processor calculates with building blocks like these.',
    sims: [
      { titel: 'Half adder: two switches, XOR and AND', beschreibung: 'Switch A and B (buttons on the right or click directly on the switches). The XOR gate forms the sum S, the AND gate the carry C. Coloured wires carry 1 (5 V); the active row of the truth table is highlighted.' },
      { titel: 'Full adder: two half adders and an OR', beschreibung: 'The full adder adds three bits: A, B and the carry C_in from the previous digit. Half adder 1 (XOR at the top left, AND at the bottom) adds A and B, half adder 2 adds C_in, and the OR gate combines the two partial carries into C_out. Click on the inputs or use the buttons. Four such stages in a row make a 4-bit adder like the 74HC283.' },
    ],
    abschnitte: {
      aufbau: `
        <p>A half adder is the smallest arithmetic circuit: it adds two single bits A and B. It consists of just two <a href="#logikgatter">logic gates</a>:</p>
        <ul>
          <li>an <b>XOR gate</b> (exclusive OR, symbol “=1”) for the <b>sum S</b> – the 74HC86 contains four of them,</li>
          <li>an <b>AND gate</b> (symbol “&amp;”) for the <b>carry C</b> – for example from the 74HC08.</li>
        </ul>
        <p>Both gates receive the same inputs: the wires of A and B branch at <b>junctions</b> and run to both gates. Where two wires cross without being connected, a small arc (wire crossover) shows that they do not touch.</p>
        <p>In the animation the inputs come from two switches to +5 V; a <a href="#widerstand">pull-down resistor</a> (10 kΩ) each keeps the input at 0 while the switch is open. The outputs each drive an <a href="#led">LED</a> through a 330 Ω series resistor. Supply and ground of the gate ICs (pin 14 and pin 7) are usually left out of logic diagrams.</p>
        <p>The <b>full adder</b> (second picture) additionally adds a carry C<sub>in</sub> from the previous digit. It consists of two half adders and an OR gate (“≥1”) that combines the two partial carries – five gates in total.</p>`,
      funktion: `
        <p>The binary system has only the digits 0 and 1. Adding two bits has four cases:</p>
        <table>
          <tr><th>A</th><th>B</th><th>A + B</th><th>Carry C</th><th>Sum S</th></tr>
          <tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
          <tr><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td></tr>
          <tr><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td></tr>
          <tr><td>1</td><td>1</td><td>2 = binary 10</td><td>1</td><td>0</td></tr>
        </table>
        <p>Column S is exactly the truth table of <b>XOR</b>: 1 if the inputs differ. Column C is that of <b>AND</b>: 1 only if both are 1. With 1 + 1 a carry into the next digit arises, just as in written addition with decimal numbers (“write 0, carry 1”).</p>
        <p>The adder is called “half” because it cannot accept a carry from a previous digit – it is only suitable for the lowest digit. Every further digit needs a <b>full adder</b> with three inputs A, B and C<sub>in</sub>: the first half adder adds A and B, the second adds C<sub>in</sub> to that. If a carry arises in either of the two, C<sub>out</sub> = 1; both at the same time cannot happen, so an OR is enough.</p>
        <p class="merke">A half adder is an XOR plus an AND. A full adder is two half adders plus an OR. Connect n full adders in a row, each passing C<sub>out</sub> on to C<sub>in</sub> of the next digit, and you get an n-bit adder.</p>
        <p>In this <b>ripple-carry adder</b> the carry has to “ripple” through all digits one after another; each stage costs one gate delay. Fast adders such as the <b>74HC283</b> (4 bit) therefore compute the carries in advance with additional logic (<i>carry lookahead</i>). Processors add 64-bit numbers in a single clock cycle – with exactly these ideas, just billions of times over in silicon.</p>`,
      formeln: `
        <span class="formel">Half adder: S = A ⊕ B &nbsp;&nbsp; C = A ∧ B</span>
        <span class="formel">Full adder: S = A ⊕ B ⊕ C<sub>in</sub> &nbsp;&nbsp; C<sub>out</sub> = (A ∧ B) ∨ (C<sub>in</sub> ∧ (A ⊕ B))</span>
        <span class="formel">Numerical value: A + B + C<sub>in</sub> = 2 · C<sub>out</sub> + S</span>
        <span class="formel">Ripple-carry delay: t ≈ n · t<sub>carry</sub> &nbsp;&nbsp; (n digits)</span>
        <table>
          <tr><th>Device</th><th>Contents</th><th>Ratings (74HC, 5 V)</th></tr>
          <tr><td>74HC86</td><td>4 × XOR with 2 inputs</td><td>t<sub>pd</sub> ≈ 11 ns</td></tr>
          <tr><td>74HC08</td><td>4 × AND with 2 inputs</td><td>t<sub>pd</sub> ≈ 7 ns</td></tr>
          <tr><td>74HC32</td><td>4 × OR with 2 inputs</td><td>t<sub>pd</sub> ≈ 6 ns</td></tr>
          <tr><td>74HC283</td><td>4-bit full adder with fast carry</td><td>A + B → Σ in ≈ 20 ns, C<sub>in</sub> → C<sub>out</sub> ≈ 15 ns</td></tr>
          <tr><td>CD4008</td><td>4-bit full adder (CMOS 3 … 18 V)</td><td>much slower: A + B → Σ ≈ 400 ns, C<sub>in</sub> → C<sub>out</sub> ≈ 170 ns at 5 V</td></tr>
        </table>
        <p class="klein">Typical values from common datasheets. A half adder uses one gate each from a 74HC86 and a 74HC08; a full adder additionally one gate from the 74HC32. In the animation: 5 V, outputs loaded with 330 Ω and an LED (U<sub>OH</sub> ≈ 4.8 V, LED current ≈ 8.5 mA).</p>`,
      anwendungen: `
        <ul>
          <li><b>Arithmetic logic unit (ALU)</b> of every processor and microcontroller: adding, and via two’s complement also subtracting</li>
          <li><b>Counters and address calculation</b>: “plus 1” is an adder with B = 0 and C<sub>in</sub> = 1</li>
          <li><b>Checksums and parity bits</b>: the XOR gate of the half adder is at the same time a 2-bit parity generator</li>
          <li><b>Teaching and experiments</b>: the half adder is the classic introduction to digital electronics – built with two switches, two gates and two LEDs</li>
          <li><b>Multipliers</b>: hardware multiplication consists of many full adders arranged in rows and columns</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#logikgatter">logic gates</a>:</b> XOR, AND and OR are the building blocks; construction, levels and truth tables of the individual gates are explained there.</li>
          <li><b>With <a href="#widerstand">resistor</a>:</b> pull-down resistors at switch inputs prevent floating CMOS inputs; series resistors limit the LED current.</li>
          <li><b>With <a href="#led">LED</a>:</b> they display the result bits. A 74HC output may safely deliver about 4 to 6 mA, briefly more.</li>
          <li><b>With <a href="#taster">push-button</a>:</b> mechanical contacts bounce; for an addition this does not matter, for a counter at the input it does.</li>
          <li><b>With <a href="#flipflop">flip-flop</a> and <a href="#zaehler">counter</a>:</b> adder and memory together form an accumulator – the heart of simple calculating machines.</li>
          <li><b>With <a href="#mikrocontroller">microcontroller</a>:</b> it already contains adders in its ALU; as a separate circuit they are only needed for learning or in very fast special hardware.</li>
        </ul>`,
    },
  },

wechselrichter: {
    name: 'Inverter',
    kurz: 'Turns DC into AC: four switches reverse the polarity of the battery in rhythm, and a filter smooths the pulses into a sine wave.',
    sims: [
      { titel: 'DC becomes AC', beschreibung: 'The four MOSFETs reverse the polarity of the 12 V battery in rhythm. Choose the waveform, add the LC filter and the transformer, and compare the bridge voltage (thin) with the output voltage (thick). The highlight shows the current path of the moment: orange from the battery, violet in the zero state. Time runs in slow motion (one period = 4 s); the sine PWM is drawn with only 20 pulses per period, in reality there are about 400.' },
    ],
    abschnitte: {
      aufbau: `
        <p>An inverter produces an AC voltage from a DC voltage – a <a href="#batterie">battery</a>, a <a href="#liakku">rechargeable battery</a> or <a href="#solarzelle">solar modules</a>. Its heart is a <b>full bridge</b> (H-bridge) of four switches:</p>
        <ul>
          <li><b>Four <a href="#mosfet">MOSFETs</a></b> Q1 to Q4, two above each other forming a <b>half bridge</b>. The load is connected between the two midpoints A and B. Large units use <a href="#igbt">IGBTs</a>. The built-in body diode of each MOSFET (drawn next to the circuit symbol on the right) lets the current of an inductive load flow in the reverse direction too.</li>
          <li><b>Gate drivers</b> with built-in dead time, controlled by a <a href="#mikrocontroller">microcontroller</a> or a dedicated PWM chip (formerly e.g. the SG3525). The upper N-channel MOSFETs need a gate voltage above the supply (bootstrap circuit).</li>
          <li>An <b>LC filter</b> made of an <a href="#drossel">inductor</a> and a <a href="#kondensator">capacitor</a> smooths the fast pulses of sine PWM into a sine voltage.</li>
          <li>To reach 230 V, either a <b>50 Hz <a href="#transformator">transformer</a></b> after the bridge (heavy but robust) or – common today – an upstream boost converter or high-frequency converter that first produces about 350 V DC; the bridge then works directly at 230 V.</li>
          <li>In addition a large <a href="#elko">electrolytic capacitor</a> at the DC input, a <a href="#sicherung">fuse</a> and monitoring of current, voltage and temperature.</li>
        </ul>`,
      funktion: `
        <p>The bridge has three output states: <b>Q1 + Q4</b> conduct → +U<sub>DC</sub> at the output. <b>Q3 + Q2</b> conduct → −U<sub>DC</sub>. <b>Q2 + Q4</b> (both at the bottom) conduct → 0 V, and the load current keeps circulating. The AC voltage is created by switching cleverly between these states. Depending on the effort, there are three waveforms:</p>
        <ul>
          <li><b>Square wave</b>: the bridge simply reverses polarity 50 times a second. Simple and low-loss, but the RMS value is as large as the peak value, and the signal contains many harmonics (total harmonic distortion THD ≈ 48 %). Motors hum and get warm.</li>
          <li><b>Modified sine</b> (actually a stepped square wave): between the pulses there is a pause at 0 V. The pulse width sets the RMS value – at half width a signal with a 325 V peak has exactly 230 V RMS. The distortion is lowest (≈ 31 %) with a pulse width of two thirds, because the 3rd harmonic then disappears; at the common half pulse width it is ≈ 48 %, as large as with the square wave. Filament lamps, heaters and many switched-mode power supplies cope with it, motors and some power supplies do not.</li>
          <li><b>Sine PWM</b>: the bridge switches at 16 to 20 kHz. The pulse width follows the sine – wide at the peak, narrow at the zero crossing. The LC filter lets the 50 Hz through and suppresses the switching frequency. The output is a clean sine wave (THD usually below 3 %), just like from the socket.</li>
        </ul>
        <p class="merke">The LC filter only works against <b>fast</b> components: its corner frequency of about 1 kHz lies far below the switching frequency, but far above 50 Hz. The low harmonics of a square wave (150 Hz, 250 Hz …) therefore pass almost unattenuated. You only get a good sine wave if the pulse widths already follow the sine.</p>
        <p>The difference from the <a href="#hbruecke">H-bridge as a motor driver</a>: there the motor is meant to see an adjustable <b>DC voltage</b>, and PWM only sets the average. In an inverter the setpoint itself changes sinusoidally, and the bridge has to move energy in both directions – also back into the DC link when current and voltage have different signs with an inductive load.</p>`,
      formeln: `
        <span class="formel">Square wave: U<sub>RMS</sub> = U<sub>DC</sub> &nbsp;&nbsp; fundamental Û<sub>1</sub> = 4/π · U<sub>DC</sub> ≈ 1.27 · U<sub>DC</sub></span>
        <span class="formel">Modified sine (pulse width a · 180°): U<sub>RMS</sub> = √a · Û &nbsp;&nbsp; a = 0.5: 325 V peak → 230 V RMS</span>
        <span class="formel">Sine PWM (modulation index m): Û<sub>1</sub> = m · U<sub>DC</sub> &nbsp;&nbsp; U<sub>RMS</sub> = m · U<sub>DC</sub> / √2</span>
        <span class="formel">LC filter: f<sub>0</sub> = 1 / (2π · √(L · C)) &nbsp;&nbsp; attenuation above f<sub>0</sub> ≈ (f<sub>0</sub> / f)² &nbsp;&nbsp; (40 dB per decade)</span>
        <span class="formel">Distortion: THD = √(U<sub>2</sub>² + U<sub>3</sub>² + …) / U<sub>1</sub> &nbsp;&nbsp; transformer: U<sub>2</sub> = n · U<sub>1</sub></span>
        <table>
          <tr><th>Rating</th><th>Square wave</th><th>Modified sine</th><th>Sine PWM with LC filter</th></tr>
          <tr><td>THD</td><td>≈ 48 %</td><td>≈ 31 … 48 % (depending on pulse width)</td><td>&lt; 3 %</td></tr>
          <tr><td>Efficiency</td><td colspan="2">90 … 95 %</td><td>90 … 97 % (solar inverters up to 98 %)</td></tr>
          <tr><td>suitable for</td><td>heaters, filament lamps</td><td>lamps, chargers, simple appliances</td><td>everything, including motors and sensitive power supplies</td></tr>
        </table>
        <table>
          <tr><th>Component</th><th>Typical dimensioning</th></tr>
          <tr><td>Bridge MOSFETs at 12 V</td><td>40 … 60 V, R<sub>DS,on</sub> a few mΩ, e.g. IRFB7430 (40 V, 1.3 mΩ)</td></tr>
          <tr><td>Bridge directly at 230 V</td><td>600 V MOSFETs or IGBTs, e.g. IKW40N65 (650 V, 40 A)</td></tr>
          <tr><td>Switching frequency of sine PWM</td><td>16 … 20 kHz (above the limit of hearing)</td></tr>
          <tr><td>LC filter (1 kW, 230 V)</td><td>L ≈ 1 … 3 mH, C ≈ 2 … 10 µF (film capacitor, X2)</td></tr>
          <tr><td>50 Hz transformer</td><td>e.g. 2 × 9 V → 230 V, 300 VA … 3 kVA</td></tr>
        </table>
        <p class="klein">Typical values. In the animation: U<sub>DC</sub> = 12 V, LC filter with f<sub>0</sub> = 1 kHz and Q ≈ 0.7 (L = 1 mH, C = 25 µF, load ≈ 4.4 Ω), transformer 1 : 27 without losses. The sine PWM is drawn with only 20 pulses per period; the calculation uses the real carrier frequency of about 20 kHz, whose residue behind the filter is below 0.1 %. The time axis runs in slow motion (one period = 4 s).</p>`,
      anwendungen: `
        <ul>
          <li><b>Solar inverters</b>: feed the energy from solar modules into the grid; in addition they continuously search for the point of maximum power (MPP tracking) and synchronise with the grid.</li>
          <li><b>Uninterruptible power supply (UPS)</b>: keeps computers and servers running from batteries during a power cut.</li>
          <li><b>Frequency converters</b>: produce three phases with adjustable frequency and voltage for three-phase motors – this is how pumps, fans, lifts, electric cars and trains run at infinitely variable speed. Instead of one full bridge they have three half bridges.</li>
          <li><b>Off-grid inverters</b> for camper vans, boats and garden sheds: 12 V or 24 V from the battery become 230 V.</li>
          <li><b>Induction hobs</b> and chargers for electric cars contain bridges that produce AC at many kilohertz.</li>
          <li><b>High-voltage DC transmission</b>: at the end of the line huge inverters turn the direct current back into three-phase current.</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>With <a href="#hbruecke">H-bridge</a>:</b> the same arrangement of four switches – the physics of the switches, shoot-through and dead time are explained there.</li>
          <li><b>With <a href="#mosfet">MOSFET</a> and <a href="#igbt">IGBT</a>:</b> MOSFETs at low voltages and high frequencies, IGBTs at high voltages and currents.</li>
          <li><b>With <a href="#transformator">transformer</a>:</b> steps up the voltage and provides galvanic isolation. A 50 Hz transformer must not receive any DC component, otherwise its core saturates – the bridge has to switch exactly symmetrically.</li>
          <li><b>With <a href="#drossel">inductor</a> and <a href="#kondensator">capacitor</a>:</b> they form the output filter. The capacitor must be rated for AC (film capacitor); electrolytic capacitors are wrong here.</li>
          <li><b>With <a href="#solarzelle">solar cell</a> and <a href="#batterie">battery</a>:</b> they supply the DC voltage; at 12 V more than 80 A flow for 1 kW – thick cables and a fuse directly at the battery are mandatory.</li>
          <li><b>With <a href="#gleichstrommotor">motors</a> and <a href="#netzteil">power supplies</a>:</b> square wave and modified sine make motors hum and get warm; power supplies with an input filter (capacitor directly on the mains) receive high current peaks from the steep edges.</li>
          <li><b>With <a href="#gluehlampe">filament lamp</a>:</b> only the RMS value counts for it – it glows equally brightly with any waveform as long as the RMS value is right.</li>
        </ul>`,
    },
  },
});
