# EF-Sinn · Eichentisch V2

**Hier weiterarbeiten** · [Aufmaß und Abnahme in Aufgabe #26](https://github.com/MKI13/MKI13.github.io/issues/26) · [Blender-Datei](eiche.blend) · [3D-Modell für die Website](../../assets/3d/eiche/eiche.glb) · [Maße](params.json)

Stand 12. Dezember 2026 im Zweig `website/eichentisch-v2`. Die Ansicht liegt zur Prüfung vor. Die Veröffentlichung auf ef-sinn.de steht noch aus.

## Als Erstes die Balkenbreiten prüfen

1. Eine Stirnseite als Bezug festlegen. Von dort aus die Balken **von links nach rechts in Millimetern** aufschreiben. Bei abweichender Teilung der zweiten Plattenhälfte deren Breiten in derselben Richtung separat erfassen.
2. Die Plattenbreite unabhängig messen und mit der Summe der Einzelbreiten vergleichen. Länge, Stärke und Gesamthöhe ergänzen. Danach die Maße und Positionen von Beinen und Sockeln prüfen.
3. Die Werte in [Aufgabe #26](https://github.com/MKI13/MKI13.github.io/issues/26) festhalten. Das Repository ist öffentlich. Private Kundenfotos und persönliche Daten bleiben außerhalb des Projekts.

**Der derzeitige Ansatz von 8 × 137,5 mm ergibt 1.100 mm.** Die Einteilung ist geschätzt. Erst das Aufmaß zeigt, ob die Anzahl stimmt und alle Balken gleich breit sind.

![Gesamtansicht des Eichentischs im Modell V2](ansichten/Esstisch.webp)

| Hirnholz der Tischplatte | Einteiliger Fußsockel |
| --- | --- |
| [![Stirnseite und Oberseite der Balken](ansichten/Hirnholz.webp)](ansichten/Hirnholz.webp) | [![Maserung über die Ecke des Sockels](ansichten/Sockel.webp)](ansichten/Sockel.webp) |
| Jedes Hirnholzfeld reicht bis zu den Kanten des zugehörigen Balkens. Stirn- und Oberseite beziehen sich auf dieselbe Holzstruktur. | Die Maserung läuft an jedem der vier Sockel über die Ecken und die Fase. Jeder Sockel besteht aus einem geschlossenen Körper. |

Die Bilder zeigen Renderings des Modells. Die Eichenstruktur ist rechnerisch nachgebildet. Die Originalfotos, das Logo und die Farben der Website bleiben erhalten. Verdeckte Verbindungen und eine mögliche Auszugsmechanik sind ungeklärt. Das Modell dient der Kundenansicht und eignet sich nicht als Fertigungsgrundlage.

## Wo die Ansicht zu finden ist

Auf der [Startseite](../../index.html), bei der [fünften Referenz](../../portfolio.html) und unter [Möbelbau](../../leistungen/moebelbau.html) öffnet **In 3D ansehen** am Tischfoto dieselbe Ansicht. Das Modell lädt erst beim Öffnen. Ziehen dreht den Tisch. Das Mausrad oder zwei Finger ändern die Vergrößerung. **Hirnholz** und **Sockel** führen zu den Details.

GitHub zeigt die Dateien des Zweigs an. Für die interaktive Ansicht im ausgecheckten Projektordner folgenden Befehl ausführen.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Danach [die Startseite](http://127.0.0.1:8000/) oder [direkt die 3D-Ansicht](http://127.0.0.1:8000/assets/3d/eiche/) öffnen. Strg+C beendet die Vorschau.

## Welche Werte noch vorläufig sind

| Bauteil | Modellwert in mm | Eintrag in [params.json](params.json) |
| --- | --- | --- |
| Länge × Breite × Gesamthöhe | 3.000 × 1.100 × 760 | `length`, `width`, `height` |
| Plattenstärke und mittlere Querfuge | 70 und 2 | `top`, `seam` |
| Aufteilung über die Breite | 8 Balken pro Plattenhälfte, jeweils 137,5 breit | `planks`, Breite geteilt durch Anzahl |
| Bein | 140 × 140 | `leg` |
| Sockel | 182 × 182, Höhe 90 | `foot`, `footheight` |
| Stirnkante bis Beinachse | 410 | `legEnd` |
| Längskante bis Außenseite des Beins | 60 | `legSide` |

## Modell und Website bearbeiten

- [eiche.blend](eiche.blend) enthält die Bauteile und die eingebettete Holztextur. Die Website verwendet [eiche.glb](../../assets/3d/eiche/eiche.glb). Änderungen in Blender werden erst nach einem Export in der Ansicht sichtbar.
- [layout.py](layout.py), [oak.py](oak.py) und [model.py](model.py) erzeugen Textur, Bauteile und Export. Für dauerhafte Änderungen die Werte und Skripte mitführen. Ein neuer Aufbau überschreibt manuelle Änderungen in seinem Arbeitsordner.
- **Bei ungleichen Breiten** zuerst eine Liste der Einzelmaße hinterlegen. Die aktuelle Berechnung `K = W / N` geht von gleichen Breiten aus. Geometrie, Lage, Holzstruktur, Texturkoordinaten und [Prüfung](quality.py) gemeinsam auf die Einzelmaße umstellen. Die Sollwerte im [Webtest](../../tests/test_table_3d.py) mit dem bestätigten Aufmaß abgleichen.
- [3D-Ansicht](../../assets/3d/eiche/) und [Dialog](../../assets/js/tisch-3d.js) sind vom [Feinschliff der Startseite](../../assets/js/startseite-feinschliff.js) getrennt. Auch die [Dialoggestaltung](../../assets/css/tisch-3d.css) und die [Startseitenstile](../../assets/css/startseite-feinschliff.css) liegen separat vor.

### Prüfung und Neuaufbau

Vom Projektstamm aus ausführen. Für die Modellprüfung werden Python 3, NumPy und Pillow benötigt. Der Neuaufbau nutzt zusätzlich SciPy und Blender. Geprüft mit Blender 4.3.2, NumPy 2.3.5, SciPy 1.17.0 und Pillow 13.0.0.

```sh
python3 -m unittest discover -s tests -v
python3 tools/eichentisch/quality.py
```

Für den Neuaufbau in einem separaten Arbeitsordner zunächst die gewünschten Parameter im Quellordner prüfen. Die folgenden Befehle verändern die Webdatei nicht.

```sh
arbeit="$(mktemp -d)"
cp tools/eichentisch/*.py tools/eichentisch/params.json "$arbeit/"
python3 "$arbeit/oak.py" &&
blender -b --factory-startup --python-exit-code 1 --python "$arbeit/model.py" &&
python3 "$arbeit/quality.py"
printf 'Arbeitsordner %s\n' "$arbeit"
```

Nach der Sichtkontrolle des neuen Modells die erzeugte Datei `Eiche.glb` als `assets/3d/eiche/eiche.glb` übernehmen. Auf die Groß- und Kleinschreibung achten. Die passende `eiche.blend` und die Ansichten mitführen. Bei einem neuen Aufmaß auch die Tabelle oben aktualisieren.

V2 umfasst 36 geschlossene Körper mit 10.064 Dreiecken. Der Neuaufbau ergab dieselbe GLB-Datei wie die Vorschau. Die automatischen Prüfungen ergänzen die Sichtkontrolle am Werkstück. Vor der Veröffentlichung den [Prüfstand](../../docs/WORK_STATUS.md), die Browser-Ergebnisse und [Aufgabe #26](https://github.com/MKI13/MKI13.github.io/issues/26) durchgehen. Die Freigabe zur Veröffentlichung steht aus.
