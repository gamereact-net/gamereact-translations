# GameREACT – Übersetzungen / Translations

Texte der Webseite [gamereact.net](https://gamereact.net), eine Datei je Sprache. Jeder darf mithelfen.
*Texts of the website gamereact.net, one file per language. Everyone can help. English version below.*

## Deutsch

**Einen Fehler verbessern**

1. Datei öffnen (z. B. `de.json`), oben rechts auf den Stift klicken.
2. Nur den Text rechts vom Doppelpunkt ändern, nie den Schlüssel links.
3. „Commit changes …“ und dann „Create pull request“.

**Eine neue Sprache**

1. `en.json` kopieren und nach dem Sprachkürzel benennen, z. B. `fr.json`.
2. Übersetzen und als Pull Request schicken. Es muss nicht alles auf einmal sein; noch fehlende Zeilen einfach weglassen.
3. Eingeschaltet wird die Sprache, sobald sie einmal vollständig ist. Kommen später Texte dazu, erscheinen diese bis zur Übersetzung auf Englisch.

**Regeln**

- `{name}` ist ein Platzhalter und bleibt genau so stehen: `{count} Spieler`.
- `{link}…{/link}`, `{b}…{/b}` und `{span}…{/span}` umschließen einen Verweis oder eine Hervorhebung. Sie dürfen im Satz an eine andere Stelle. `{br}` ist ein Zeilenumbruch.
- Schlüssel mit `_one` und `_other` sind Einzahl und Mehrzahl. Braucht deine Sprache mehr Formen, ergänze `_few`, `_many`, `_two` oder `_zero`.
- Kein HTML. Spielnamen, GameREACT, Steam, Twitch und Discord bleiben unverändert.

Jeder Pull Request wird automatisch geprüft. Selbst prüfen: `node pruefen.mjs`.

## English

**Fix a mistake**

1. Open the file (for example `en.json`) and click the pencil at the top right.
2. Only change the text to the right of the colon, never the key on the left.
3. Choose “Commit changes …”, then “Create pull request”.

**Add a language**

1. Copy `en.json` and name it after the language code, for example `fr.json`.
2. Translate it and send a pull request. You don't have to finish everything at once; just leave out lines that are still missing.
3. The language is switched on once it has been complete. Texts added later appear in English until they are translated.

**Rules**

- `{name}` is a placeholder and must stay exactly as it is: `{count} players`.
- `{link}…{/link}`, `{b}…{/b}` and `{span}…{/span}` wrap a link or highlighted words. You may move them within the sentence. `{br}` is a line break.
- Keys ending in `_one` and `_other` are singular and plural. If your language needs more forms, add `_few`, `_many`, `_two` or `_zero`.
- No HTML. Game titles, GameREACT, Steam, Twitch and Discord stay unchanged.

Every pull request is checked automatically. To check it yourself: `node pruefen.mjs`.

## Lizenz / License

[CC0 1.0](LICENSE): Mit deinem Beitrag gibst du deine Übersetzung frei, ohne Bedingungen. / By contributing you release your translation into the public domain.
