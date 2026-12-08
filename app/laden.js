/* Lädt Kern, Sprachdateien und alle Bauteildateien. Eine Seite bindet nur diese Datei ein:
 *   <script src="../app/laden.js" data-sprache="en"></script>
 * So muss ein neues Bauteil nur hier eingetragen werden, nicht in jeder der vier Oberflächen. */
'use strict';
(() => {
  const eigen = document.currentScript;
  const basis = eigen.src.replace(/laden\.js(\?.*)?$/, '');
  const englisch = eigen.dataset.sprache === 'en';
  // Gruppen und Reihenfolge der Bauteile; Dateiname = Bauteil-Id
  window.BT_GRUPPEN = [
    ['grundlagen', 'Grundlagen', 'Basics', ['widerstand', 'kondensator', 'spule', 'potentiometer']],
    ['passiv', 'Weitere passive Bauteile', 'More passive components', ['trimmer', 'ntc', 'ptc', 'ldr', 'varistor', 'elko', 'drehkondensator', 'superkondensator', 'transformator', 'drossel', 'quarz', 'sicherung']],
    ['dioden', 'Dioden', 'Diodes', ['diode', 'schottky', 'brueckengleichrichter', 'fotodiode', 'solarzelle', 'kapazitaetsdiode', 'led', 'laserdiode', 'tvsdiode', 'zdiode']],
    ['transistoren', 'Transistoren', 'Transistors', ['transistor', 'pnp', 'darlington', 'mosfet', 'pmosfet', 'jfet', 'igbt', 'fototransistor']],
    ['thyristoren', 'Thyristoren', 'Thyristors', ['thyristor', 'triac', 'diac']],
    ['ics', 'Integrierte Schaltungen', 'Integrated circuits', ['opv', 'ne555', 'spannungsregler', 'tl431', 'schaltregler', 'logikgatter', 'flipflop', 'zaehler', 'adwandler', 'optokoppler', 'mikrocontroller', 'hbruecke', 'audioverstaerker']],
    ['elektromechanik', 'Elektromechanik und Wandler', 'Electromechanics and transducers', ['taster', 'reedkontakt', 'relais', 'elektromagnet', 'gleichstrommotor', 'schrittmotor', 'servomotor', 'bldc', 'generator', 'lautsprecher', 'mikrofon', 'piezo']],
    ['sensoren', 'Sensoren', 'Sensors', ['hall', 'thermoelement', 'dms', 'feuchte', 'drehgeber', 'beschleunigung', 'ultraschall', 'pir', 'gassensor']],
    ['quellen', 'Quellen und Leuchtmittel', 'Sources and lamps', ['batterie', 'liakku', 'brennstoffzelle', 'netzteil', 'konstantstrom', 'funktionsgenerator', 'gluehlampe', 'glimmlampe', 'roehre']],
    ['schaltungen', 'Schaltungen', 'Circuits', ['rcfilter', 'glaettung', 'verdoppler', 'emitterschaltung', 'kippstufe', 'schmitttrigger', 'wheatstone', 'phasenschieber', 'wienbruecke', 'sallenkey', 'pwmdimmer', 'halbaddierer', 'wechselrichter']],
  ];
  const dateien = ['core.js', 'symbole.js', 'sprache/datenblatt.js'];
  if (englisch) dateien.push('sprache/en.js', 'sprache/en-inhalt.js');
  for (const g of window.BT_GRUPPEN) for (const id of g[3]) dateien.push('bauteile/' + id + '.js');
  for (const d of dateien) document.write('<script src="' + basis + d + '"><\/script>');
})();
