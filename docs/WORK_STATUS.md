# EF-Sinn Webseite – dauerhafter Arbeitsstand

Veröffentlichter Stand vom 25. November 2026 · Website-Version: `v2026.11.25.1` · Sprachskript: `20261125.1`

## 12. Dezember 2026 · Eichentisch, überarbeitete Holzdetails

**[Beim Aufmaß weiterarbeiten](../tools/eichentisch/README.md)** · [Aufgabe #26 mit Abnahmekriterien](https://github.com/MKI13/MKI13.github.io/issues/26)

Der Arbeitszweig `website/eichentisch-v2` basiert auf `dcf58e8`. Die Freigabe für die Veröffentlichung steht aus. Zuerst die Einzelbreiten aller Balken in derselben Richtung aufnehmen und die Summe mit der Plattenbreite vergleichen. Die [bearbeitbare Blender-Datei](../tools/eichentisch/eiche.blend), die [Modellparameter](../tools/eichentisch/params.json) und der reproduzierbare Export liegen mit dem Modell vor.

Die [3D-Ansicht](https://github.com/MKI13/MKI13.github.io/commit/3655b416a7edec6346bbfac8a7e5b827fc15608a) ist getrennt vom Feinschliff gespeichert. Die Startseite, die fünfte Referenz und die Seite Möbelbau öffnen am jeweiligen Originalfoto dieselbe 3D-Ansicht. Erst der Klick lädt das Modell. Die vier Gesamtansichten und zwei Nahaufnahmen verwenden dieselbe Geometrie. Die Darstellung unterstützt WebGL und Canvas 2D. Falls beide Wege scheitern, erscheint die Originalaufnahme.

### Handwerkliche Vorgaben für die nächsten Bearbeitungen

Der Inhaber ist Schreiner und legt Wert auf eine auch in Nahaufnahmen nachvollziehbare Konstruktion. Vor der Übergabe jedes Modells die Faserrichtung, den Werkstoff, die tatsächlichen Bauteilgrenzen und die Holzzeichnung über Kanten und Fasen abgleichen. Jedes Hirnholzfeld muss genau die Breite seines Balkens einnehmen. Die Jahresringe müssen zur Ansicht auf der Oberseite und den Außenkanten gehören. Beim Eichentisch ist jeder Fußsockel nach Angabe des Inhabers aus einem Stück gefertigt. Seine Maserung läuft um alle vier Ecken.

Die Anzahl der Plattenbalken sowie die Abmessungen sind unbestätigt. Angenommen wurden acht gleich breite Balken je Plattenhälfte bei 1.100 mm Plattenbreite. Die Textur ist eine berechnete Annäherung. Der Tisch ist ein Anschauungsmodell. Für Maße, verdeckte Verbindungen und eine mögliche Auszugsfunktion fehlen gesicherte Angaben.

### Stand der Prüfung

46 automatisierte Tests bestanden. Alle 36 Körper wurden nach dem Export überprüft. Die Ober- und Stirnseiten wurden anhand der jeweiligen Balkenbreite abgeglichen. Die Grafik wurde mit OpenGL ES und der JavaScript-Softwaredarstellung in sechs Ansichten für Hoch- und Querformat geprüft. Die Interaktionen liefen mit simulierten Eingaben. Der lokale Browser-Audit war ohne ausführbares Chromium nicht möglich. Die Ergebnisse von „Website Quality“ stehen unter „Checks“ im Pull Request. Die Abnahme auf einem echten Mobilgerät bleibt separat offen.

Die Blender-Datei wurde mit eingebetteter Textur und 36 Bauteilen erneut geöffnet. Der Neuaufbau mit Blender 4.3.2 ergab eine bytegleiche GLB-Datei mit 4.027.088 Bytes. Die Prüfung umfasst die 16 Balkenabschnitte, die vier umlaufenden Sockeltexturen und die geschlossenen Körper. Die SHA-256-Prüfsumme der V2 lautet `bc5910519a576902124f67ad37f0a57b92edf31ee5a0d21717b4ff65809a954b`.

Vor Veröffentlichung sind die Proportionen mit dem Inhaber abzugleichen und die Browserprüfungen einschließlich der Touch-Bedienung, Galerie und Sprache auf der Vorschau auszuführen. Danach den aktuellen Stand von main und etwaige Reviews prüfen. Die bestehende Freigabe zur früheren Version gilt nicht als Freigabe für diese Ansicht.

### Optionale Ergänzung zur Startseite

Der [zweite Änderungssatz](https://github.com/MKI13/MKI13.github.io/commit/908580f984fddfa7bdaeed748e73cd8de56001ad) übernimmt den vorher ausgewählten Feinschliff mit Fotogalerie, Sprachmenü und zurückhaltenden Animationen. Die ursprünglichen acht WebP-Dateien wurden anhand ihrer Prüfsummen zugeordnet. Die Erweiterung greift erst nach dem Laden des Wörterbuchs. Die Ansicht am Tisch wird unabhängig davon über den ersten Änderungssatz eingebunden. Beide Schritte liegen zur Prüfung vor und wurden nicht veröffentlicht.

## Zuerst lesen, wenn ein Chat endet

Repository: `MKI13/MKI13.github.io`. **GitHub Pages veröffentlicht `main` aus `/` unter `https://www.ef-sinn.de/`.** Der zu Beginn vorgefundene Repository-Standardzweig war ein alter Designzweig; deshalb Produktionsstand immer ausdrücklich gegen `main` prüfen. Keine anderen Projekte auf dem GEEKOM-PC verändern.

Die damalige Freigabe zur Fertigstellung und Veröffentlichung nach bestandenen Tests bezog sich auf den Novemberstand. Eine alte Chatnotiz zu Commit `e066bc7` ließ sich auf GitHub nicht verifizieren. Ausgangspunkt dieser tatsächlich implementierten Version ist `f39d5fff849e9bbcb2d03e4e26259a5c6cb5ef0d`; ältere behauptete Testergebnisse werden nicht übernommen.

## Deutsch als Standardsprache

Version `v2026.11.25.1` öffnet neue Tabs auf Deutsch, unabhängig von der Sprache des Browsers. Wer eine andere Sprache auswählt, behält sie beim Navigieren im selben Tab. Ein Browser-Test mit Einstellung `el-GR` prüft beide Wege. Das Sprachskript hat auf allen 14 Seiten eine neue Cache-Version. Für eine Rücknahme dieser Korrektur ist `v2026.11.25` der gesicherte vorherige Stand.

## Veröffentlichung und Rücksprung vom 25. November 2026

| Version | Inhalt |
| --- | --- |
| [`v2026.11.25`](https://github.com/MKI13/MKI13.github.io/tree/v2026.11.25) | Freigegebene Überarbeitung aus PR #23 mit Leistungsreferenzen, Projektanfrage, Sprachfassungen und Datenschutzhinweisen zur KI-Assistenz bei E-Mails. |
| [`v2026.10.31`](https://github.com/MKI13/MKI13.github.io/tree/v2026.10.31) | Geprüfter vorheriger GitHub-Pages-Stand bei `12e4c112f760e8e46ad30be4fdbf295f7cc33567`. |

Für den Rücksprung auf dem aktuellen `main` einen Rücknahme-PR für den Merge von [PR #23](https://github.com/MKI13/MKI13.github.io/pull/23) erstellen. GitHub bietet dafür beim zusammengeführten Pull Request „Revert“ an. Per Git auf einem neuen Zweig von `main` mit `git revert -m 1 <Merge-Commit-von-PR-23>` beginnen. Spätere Änderungen vor der Freigabe des Rücksprungs prüfen. Wenn inzwischen kein weiterer Merge vorliegt, muss der resultierende Git-Baum dem Tag `v2026.10.31` entsprechen. Nach der Freigabe den Pages-Build und die ausgelieferte Website prüfen.

## Sprachfassungen, Referenzen und Projektanfragen vom 25. November 2026

- Die Projektanfrage erfasst Projektart, Beschreibung, Ort, Maße, Zeitraum und zwei optionale Termine sowie Kontaktdaten. Der Kunde prüft den Entwurf und versendet die E-Mail. Fotos können im E-Mail-Programm angehängt werden. Die sichtbare [KI-Anleitung](https://www.ef-sinn.de/contact.html#anfrage-mit-ki) und `ki-anfrage.json` erläutern die Vorbereitung und die passenden Formularfelder.
- Maßmöbel, Küchen und Parkett zeigen je ein ausgeführtes Projekt aus den vorhandenen Referenzen. Der Projektverweis springt zum passenden Eintrag. Beide Seiten verlinken die Anfrage mit der passenden Projektart.
- Sechs Sprachfassungen wurden eigenständig redigiert. Die Leistungen, Bedienelemente, Formularmeldungen, E-Mail-Texte und 20 ältere Referenzbeschreibungen wurden konkretisiert. Alle sieben Varianten haben denselben Schlüsselsatz und vollständige Rechtstexte.
- Die Inhalte stehen als normale HTML-Texte auf der Website. Die Seitenadressen und kanonischen URLs werden beibehalten. Die Sitemap weist die wesentlichen Inhaltsänderungen aus. `llms.txt` und `ki-anfrage.json` ergänzen die öffentlichen Seiten und verweisen direkt auf Leistungen, Referenzen und Anfrage. Die Sprachumschaltung erfolgt innerhalb der bestehenden URLs. [Google Search Central](https://developers.google.com/search/docs/appearance/ai-features)
- Die Datenschutzerklärung erläutert den Mailanbieter Proton, das Hosting, die sitzungsbezogene Sprachwahl sowie die KI-Assistenz bei der E-Mail-Bearbeitung und den möglichen Empfänger OpenAI Codex. Das Impressum enthält die Umsatzsteuer-Identifikationsnummer. Umfang und Vertragsgrundlage der externen Verarbeitung einzelner Anfragen bleiben betriebsseitig zu prüfen.

Der Arbeitsstand wird über Pull Request #23 und die private Vorschau geprüft. Interaktiver Chromium-Test: die drei Wege von der Leistung zur Referenz und zur vorausgewählten Projektart, die sieben Fassungen der Kontaktseite sowie Ort, Maße, Zeitraum und beide Termine im E-Mail-Entwurf getestet. Die automatisierten Prüfberichte sind dem Pull Request zugeordnet.

## Website-Überarbeitung vom 23. November 2026

Grundlage ist `main` bei Commit `12e4c11`. Die öffentlich ausgelieferte Startseite und `index.html` dieses Commits waren beim Vergleich identisch. Die Überarbeitung liegt im separaten Zweig `website/ueberarbeitung-20261123`.

| Geprüfter Bereich | Ergebnis der Überarbeitung |
| --- | --- |
| Startseite und Kundenweg | Klarer Einstieg mit Projektanfrage und Referenzen. Doppelte Abschnitte und die zweite Galerie auf der Startseite entfallen. Die zentrale Referenzseite enthält weiterhin alle 30 Projekte samt Filter und Bildansicht. |
| Gestaltung und Bedienbarkeit | Durchgängige Farben, gut sichtbare Tastaturfokusse, lokalisierter Sprunglink und eine durchgehende Überschriftenhierarchie auf den geprüften Kernseiten. Die gemeinsame Linkfarbe erreicht auf Weiß 7,68:1, die bisherige 3,63:1. |
| Bilder und Ladeumfang | Eigenes Foto mit responsiven WebP-Varianten, priorisierter Abruf und festen Bildmaßen. Die Startseite enthält 38.927 statt 67.693 Byte HTML vor Komprimierung. Im Browser wurde bei 320 und 360 px die 480er-Variante gewählt. Die Originaldateien blieben erhalten. |
| Auffindbarkeit | Produktion behält ihre kanonischen Adressen. Die Sitemap nennt das Änderungsdatum der Startseite. Die strukturierten Betriebsdaten verwenden eine eindeutige Büroadresse. Die sichtbaren FAQ bleiben vorhanden. Google hat das separate FAQ-Suchergebnis 2026 eingestellt. [Google Search Central](https://developers.google.com/search/updates) |
| Technische Grundlagen | Gültiges Favicon, funktionierende Navigation von verschachtelten Fehlerseiten und lokale Einbindung von Bildern, Stilen und Skripten. Die öffentliche Domain hat weiterhin ihren eigenen Produktionszweig. |
| Datenschutz und Kontakt | Keine weiteren Drittanbieter und kein automatischer Versand. Die Anfrage wird im Tab vorbereitet. Die Testanfrage wurde angezeigt, kopiert und als Textdatei gespeichert. |
| KI-Auffindbarkeit | Live geprüft: `/llms.txt` und `/ki-anfrage.json` sind erreichbar. `/MLS` liefert 404. Die maschinenlesbaren Dateien bleiben unter ihren bisherigen URLs erreichbar. |

Prüfnachweis: 39 statische Python-Tests und JavaScript-Syntaxprüfung bestanden. Interaktiver Chromium-Browsertest für 14 Seiten bei 320, 360, 768 und 1.440 px ohne horizontalen Überlauf, fehlende Hauptüberschrift oder Fehler bei den im Test geladenen Bildern. Zusätzlich geprüft: alle sieben Sprachvarianten auf der Startseite, Parkett-Vorauswahl, Anfragevorschau, Kopieren, Textdownload, Kontakt bei deaktivierten Seitenskripten sowie Galerie-Filter und Öffnen/Schließen per Tastatur. Die GitHub-Prüfläufe verwendeten bislang das wechselnde Runner-Image `ubuntu-latest`. Nach dessen Wechsel auf Ubuntu 26.04 konnte Playwright 1.58.2 nicht starten. Beide Prüfläufe sind deshalb auf Ubuntu 24.04 festgelegt. Die vollständige bestehende lokale Playwright-Suite startete in dieser Umgebung wegen eines fehlenden Chromium-Programms und gesperrtem Download nicht. Es gab keine externe Testsendung, keinen Safari-Gerätetest und keine Messung echter Nutzerdaten aus Search Console oder Core Web Vitals.

Die Überarbeitung vom 25. November führt im Impressum die Umsatzsteuer-Identifikationsnummer und entfernt die gewöhnliche Steuernummer. § 5 DDG nennt die einschlägige Umsatzsteuer- beziehungsweise Wirtschafts-Identifikationsnummer. [§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html)

## Historischer Arbeitsstand zu Issue #16

Arbeitszweig: `website/issue-16-direct-delivery`, Basis `11c45e3`. Serverdienst und optionale siebensprachige Browseroberfläche sind implementiert. Einstieg: `server/README.md`. Der Dienst enthält HTTP-Verarbeitung, serverseitige Bildprüfung/Neucodierung, eine transaktionale Warteschlange, geschützte Wiederholungen, TLS-SMTP und getrennte INBOX-Verifikation. Dies ist eine ausführbare Codebasis, aber noch kein aktivierter öffentlicher Versand.

Im lokalen Integrationstest werden Browser, echte API und eine tatsächliche TLS-SMTP-Verbindung zum lokalen Testempfänger einschließlich Fotos und Antwortadresse geprüft. Keine externe Nachricht wurde versendet. Die vollständigen Prüfungen und die Produktionsgrenzen gehören in den zugehörigen Pull Request und unter `docs/qa/issue16-*`.

**Produktionsabschluss noch offen:** Kein freigegebener öffentlicher Backendserver oder Website-SMTP-Zugang ist nachgewiesen. Die Website-Umgebung enthält keine entsprechenden SMTP-/Hosting-Variablen; vorhandene SSH-Aliase benennen Hermes-Rechner. Deshalb bleibt `assets/js/inquiry-delivery-config.js` deaktiviert. Vor Aktivierung sind Hosting, eigener SMTP-Token, echter Eingang einer freigegebenen Testanfrage und betriebsspezifische Datenschutzhinweise zu verifizieren. Issue #16 wurde auf Wunsch des Inhabers ohne Aktivierung des öffentlichen Versands geschlossen. Keine anderen Projekte oder öffentlichen GEEKOM-Ports verändern.

## Abgeschlossene Fortsetzung: Issue #18

Die erhaltenen Änderungen auf `website/review-followup-20260914` wurden gegen den veröffentlichten Stand `9f60287` geprüft. Die zwei Review-Befunde aus PR #17 sind behoben: Bildgrößen nach tatsächlichem Layout und Pixeldichte, sowie die Beschreibung von Vorschau und ausdrücklicher E-Mail-Übergabe in allen sieben Sprachen.

Nachweise: **39/39 Python-Tests, 67/67 Chromium-Prüfungen**. Tatsächlich gewählte Bilddateien, erzwungene explizite Rückfallwerte und das Nachladen großer Dialogbilder sind mitgeprüft. Der gesamte Bildgenerator lief erneut durch: alle 14 HTML-Dateien blieben per Prüfsumme identisch; Originale und WebP-Dateien blieben unverändert. Berichte liegen unter `docs/qa/` und in den CI-Artefakten.

Issue #16: Infrastruktur-Vorprüfung und konkrete Empfehlung stehen in `docs/ISSUE-16-DELIVERY-DECISION.md`. Kein Backend wurde aktiviert und kein Vertrag geschlossen. Hosting- und SMTP-Freigabe sowie echter Zustelltest bleiben offen.

## In dieser Version umgesetzt

1. **Bilder:** 79 vorhandene Originalbilder in 228 Varianten-Zuordnungen aufbereitet. Eigene Referenzfotos unverändert erhalten, SHA-256-Herkunftsnachweise im Manifest. Originale insgesamt 63.345.576 Bytes; jeweils größte WebP-Ausführung insgesamt 12.224.534 Bytes, **80,7 % weniger**. Dies ist ein Dateigrößenvergleich, keine erfundene Ladezeitmessung.
2. **Anfrage-Assistent:** Name/Beschreibung prüfen, optionale Maße und Zeitraum, Vorschau, E-Mail-Übergabe, Kopieren, echte UTF-8-Textdatei, Bearbeiten. Lange Anfragen werden nicht abgeschnitten; klare Ausweichmöglichkeit für gesperrte Zwischenablage. Ohne JavaScript keine Formularübertragung und keine persönlichen Eingaben in der URL.
3. **Sprachen:** Alle neuen Oberflächentexte in sieben Sprachen. Ausfälle des Browser-Speichers und der Sprachdatei sowie überholte Antworten nach schnellem Umschalten abgefangen. Eingaben und Projektwahl bleiben beim Sprachwechsel erhalten.
4. **Darstellung und Bedienung:** Kontaktseite bei 360 Pixeln ohne Überlauf; Startbereich wächst mit seinem Inhalt statt Texte abzuschneiden. Bildansicht der Referenzen als echtes Dialogfenster mit Tastatur-/Touch-Bedienung, Escape und Fokusrückgabe. Kein leerer Bildverweis mehr.
5. **Prüfungen und Fortsetzung:** 39 Python-Regressionstests und 67 Browserprüfungen, reproduzierbarer Audit mit Screenshots, GitHub-Workflow, aktualisierte README/Deployment-Anleitung und `AGENTS.md`.

## Nachweise und Grenzen

Lokaler Prüflauf: `python3 -m unittest discover -s tests -v`; `qa/browser-audit.mjs` prüft 14 Seiten in drei Breiten und die realen Bedienwege in Chromium. `npm audit` meldete für die festgeschriebenen Testabhängigkeiten keine bekannten Schwachstellen. Berichte und Screenshots: `.qa-results/` bzw. das GitHub-Actions-Artefakt. Die endgültige GitHub-Prüfung, Merge-Revision und Live-Verifikation gehören in den Abschlusskommentar des zugehörigen Release-Pull-Requests; vor einer weiteren Bearbeitung diesen Kommentar und den tatsächlichen Pages-Status lesen.

Testnachrichten sind künstlich. E-Mail-Links werden abgefangen; keine Kundenanfrage wurde versendet. Zwischenablage-Erfolg/-Ablehnung werden an der Browser-API simuliert; der Textdatei-Download wird als echte Datei geprüft. Chromium-Desktop-/Touch-Prüfung ist kein Test auf einem echten iPhone/Safari. Es wird keine pauschale rechtliche oder vollständige Barrierefreiheitskonformität behauptet.

## Noch offen: genau abgegrenzt

**Issue #16 – echter Direktversand mit optionalen Foto-Anhängen.** Vor Aktivierung: vorhandene Backendmöglichkeiten prüfen, Anbieter/Kosten und Datenschutzgrundlage klären, Empfangsadresse aktivieren und einen echten Ende-zu-Ende-Zustelltest nachweisen. Der derzeitige Assistent öffnet das E-Mail-Programm; der Besucher versendet dort selbst. Kein unbestätigter Drittanbieter wurde eingeschaltet.

## Nächster Einstieg

Vor weiteren Veröffentlichungen den aktuellen Stand von `main`, die PR-Prüfungen und die erteilte Freigabe kontrollieren. Den öffentlichen GitHub-Pages-Build nach dem Merge prüfen. Direktversand bleibt gemäß Abschluss von Issue #16 deaktiviert.
