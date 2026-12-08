# Changelog

All notable changes to this project. The version number follows [Semantic Versioning](https://semver.org/):

- **Patch** (x.y.**Z**) – bug fixes and corrections (drawings, values, texts, layout)
- **Minor** (x.**Y**.0) – new components, circuits or functions
- **Major** (**X**.0.0) – fundamental rework (structure, interface, data format)

The current version is stored in the file `VERSION` and is inserted everywhere during the build.

## 1.0.0 – 2026-12-08

First published version.

- **93 entries** in 10 groups: basics, passive components, diodes, transistors, thyristors, integrated circuits, electromechanics and transducers, sensors, sources and lamps, and 13 complete circuits.
- **105 interactive animations** with sliders, meters and mouse help for every part of the drawings.
- **Two interfaces** (classic and “young”), each in **English and German**; light and dark mode; search and collapsible navigation.
- **Circuit symbols to IEC 60617**, drawn from a common symbol library; automatic geometry check of every drawing in every control position (loose wire ends, lines through labels, crossings without a wire bridge).
- **Datasheet check:** the ratings of all entries were checked against 166 manufacturers’ datasheets – 598 values verified with a link to the source, 40 typical values where no datasheet was available.
- **MOSFET symbols** as enhancement types with optional body diode; lithium battery protection circuit with a common drain as in the FS8205A.
- **Documentation** as website and PDF in both languages, with glossary, drawing review log, test results, time and token log.
- **Self-test and browser test** in Chrome, Firefox, Brave and Opera, including layout checks at phone width.
