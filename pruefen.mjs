#!/usr/bin/env node
/**
 * Prüft die Sprachdateien: node pruefen.mjs [Ordner]
 * Gleiche Datei in gamereact (packages/texte) und gamereact-translations. Ohne Abhängigkeiten.
 *
 * Fehler:   Datei ungültig, unbekannter Schlüssel, Platzhalter fehlen oder sind zu viel, HTML im Text,
 *           de.json und en.json haben nicht dieselben Schlüssel.
 * Hinweis:  Texte, die in einer weiteren Sprache noch fehlen. Sie erscheinen auf Englisch.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const DATEI = /^([a-z]{2}(?:-[A-Z]{2})?)\.json$/;
const SCHLUESSEL = /^[a-z][a-z0-9_]*(\.[a-z0-9][a-z0-9_]*)+$/;
const FORMEN = /_(zero|one|two|few|many|other)$/;
// Steuerzeichen und unsichtbare Zeichen, die Text umdrehen oder verstecken (nur geschützte Leerzeichen sind erlaubt)
const UNSICHTBAR = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/;
const HTML = /<\s*[/!a-z]|&(?:#\w+|[a-z]\w*);|javascript:/i;

const platzhalter = (text) => (text.match(/\{\/?\w+\}/g) ?? []).sort().join(' ');
const doppelte = (roh) => {
  const da = new Set();
  return [...roh.matchAll(/^\s*"([^"]+)"\s*:/gm)].map((m) => m[1]).filter((k) => da.has(k) || !da.add(k));
};

/** Klammern wie {link}…{/link} müssen zusammenpassen und dürfen nicht verschachtelt sein. */
function klammernFalsch(text) {
  const paare = new Set([...text.matchAll(/\{\/(\w+)\}/g)].map((m) => m[1]));
  let offen = null;
  for (const [, zu, name] of text.matchAll(/\{(\/?)(\w+)\}/g)) {
    if (!paare.has(name)) continue;
    if (zu ? offen !== name : offen !== null) return true;
    offen = zu ? null : name;
  }
  return offen !== null;
}

/** @param {Record<string, string>} dateien Dateiname → Inhalt */
export function pruefe(dateien) {
  const fehler = [];
  const stand = [];
  const sprachen = {};
  for (const [name, roh] of Object.entries(dateien)) {
    const code = DATEI.exec(name)?.[1];
    if (!code) {
      fehler.push(`${name}: Dateiname muss ein Sprachkürzel sein, z. B. fr.json`);
      continue;
    }
    let inhalt;
    try {
      inhalt = JSON.parse(roh);
    } catch (e) {
      fehler.push(`${name}: keine gültige JSON-Datei (${e.message})`);
      continue;
    }
    if (typeof inhalt !== 'object' || inhalt === null || Array.isArray(inhalt)) {
      fehler.push(`${name}: muss eine Liste „Schlüssel“: „Text“ in geschweiften Klammern sein`);
      continue;
    }
    for (const k of doppelte(roh)) fehler.push(`${name}: „${k}“ steht doppelt in der Datei`);
    for (const [k, text] of Object.entries(inhalt)) {
      const ort = `${name}: „${k}“`;
      if (!SCHLUESSEL.test(k)) fehler.push(`${ort} ist kein gültiger Schlüssel`);
      if (typeof text !== 'string' || !text.trim()) fehler.push(`${ort} hat keinen Text`);
      else {
        if (HTML.test(text)) fehler.push(`${ort} enthält HTML oder Script`);
        if (UNSICHTBAR.test(text)) fehler.push(`${ort} enthält unsichtbare Zeichen oder einen Zeilenumbruch`);
        if (klammernFalsch(text)) fehler.push(`${ort}: Klammern wie {link}…{/link} passen nicht zusammen`);
      }
    }
    sprachen[code] = inhalt;
  }
  const { de, en } = sprachen;
  if (!de || !en) return { fehler: [...fehler, 'de.json und en.json müssen vorhanden sein'], stand };

  for (const k of Object.keys(de)) if (!(k in en)) fehler.push(`en.json: „${k}“ fehlt`);
  for (const k of Object.keys(en)) if (!(k in de)) fehler.push(`de.json: „${k}“ fehlt`);
  const alle = Object.keys(en);
  for (const [code, inhalt] of Object.entries(sprachen)) {
    for (const [k, text] of Object.entries(inhalt)) {
      if (code === 'en' || typeof text !== 'string') continue;
      // Mehrzahl: Andere Sprachen dürfen mehr Formen haben (_few, _many …), Vorbild ist dann _other
      const vorbild = en[k] ?? (FORMEN.test(k) ? en[k.replace(FORMEN, '_other')] : undefined);
      if (vorbild === undefined) {
        if (code !== 'de') fehler.push(`${code}.json: „${k}“ gibt es nicht in en.json`);
      } else if (typeof vorbild === 'string') {
        const [soll, ist] = [platzhalter(vorbild), platzhalter(text)];
        // „1 Server“ statt „{n} Server“ ist bei der Einzahl erlaubt
        const ohneZahl = (s) => s.split(' ').filter((p) => p && p !== '{n}').join(' ');
        const gleich = FORMEN.test(k) && !k.endsWith('_other') ? ohneZahl(soll) === ohneZahl(ist) : soll === ist;
        if (!gleich) fehler.push(`${code}.json: „${k}“ braucht die Platzhalter ${soll || '(keine)'}, hat aber ${ist || '(keine)'}`);
      }
    }
    const fehlend = alle.filter((k) => !(k in inhalt)).length;
    stand.push({ code, texte: alle.length - fehlend, von: alle.length, fehlend });
  }
  return { fehler, stand };
}

export function leseOrdner(ordner) {
  const weg = new Set(['package.json', 'package-lock.json', 'tsconfig.json', 'stand.json']);
  return Object.fromEntries(
    readdirSync(ordner)
      .filter((f) => f.endsWith('.json') && !weg.has(f))
      .map((f) => [f, readFileSync(join(ordner, f), 'utf8')]),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { fehler, stand } = pruefe(leseOrdner(process.argv[2] ?? '.'));
  for (const s of stand) console.log(`${s.code}: ${s.texte} von ${s.von} Texten${s.fehlend ? `, ${s.fehlend} fehlen noch (erscheinen auf Englisch)` : ', vollständig'}`);
  if (fehler.length) {
    console.error(`\n${fehler.length} Fehler:\n` + fehler.map((f) => `- ${f}`).join('\n'));
    process.exit(1);
  }
  console.log('Alles in Ordnung.');
}
