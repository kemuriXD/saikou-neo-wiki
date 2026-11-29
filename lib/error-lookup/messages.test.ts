import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { appMessages, type App } from './messages.ts';
import { messageParts } from './parts.ts';

test('every message names at least one string and has text in each field', () => {
  for (const entry of appMessages) {
    assert.ok(Object.keys(entry.ids).length > 0, entry.message);
    for (const field of [entry.message, entry.meaning, entry.action]) {
      assert.ok(field.trim().length > 0, entry.message);
    }
  }
});

test('no message is listed twice', () => {
  const seen = new Set<string>();
  for (const entry of appMessages) {
    assert.ok(!seen.has(entry.message), `listed twice: ${entry.message}`);
    seen.add(entry.message);
  }
});

// Android's string escapes, turned back into the text the app shows.
function unescapeAndroid(raw: string): string {
  let text = raw.trim();
  if (text.startsWith('"') && text.endsWith('"')) text = text.slice(1, -1);
  return text
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\n/g, '\n')
    .replace(/\\(['"@?\\])/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function readStrings(file: string): Map<string, string> {
  const strings = new Map<string, string>();
  const xml = readFileSync(file, 'utf8');
  for (const match of xml.matchAll(/<string name="([^"]+)"[^>]*>([\s\S]*?)<\/string>/g)) {
    strings.set(match[1], unescapeAndroid(match[2]));
  }
  return strings;
}

test('no string is named by two messages', () => {
  const seen = new Set<string>();
  for (const entry of appMessages) {
    for (const [app, id] of Object.entries(entry.ids)) {
      const key = `${app} ${id}`;
      assert.ok(!seen.has(key), `named twice: ${key}`);
      seen.add(key);
    }
  }
});

// Both sides with their filled-in parts blanked: %1$s in the app, {show} here.
// The TV and phone apps sometimes use a straight apostrophe where the other
// uses a curly one, so one entry can cover both, apostrophes aside.
function shape(text: string): string {
  return text.replace(/%\d+\$[a-z]/g, '{}').replace(/’/g, "'");
}
function ourShape(message: string): string {
  return messageParts(message)
    .map((part) => (part.fill ? '{}' : part.text))
    .join('')
    .replace(/’/g, "'");
}

const appDir = process.env.SAIKOU_NEO_APP_DIR;
const files: Record<App, string> = {
  tv: 'ui-tv/src/main/res/values/strings.xml',
  phone: 'ui-phone/src/main/res/values/strings.xml',
};

test(
  'every message matches the app’s strings.xml',
  { skip: appDir ? false : 'set SAIKOU_NEO_APP_DIR to a copy of the app repo' },
  () => {
    const strings = {
      tv: readStrings(join(appDir!, files.tv)),
      phone: readStrings(join(appDir!, files.phone)),
    };
    for (const entry of appMessages) {
      for (const [app, id] of Object.entries(entry.ids) as [App, string][]) {
        const text = strings[app].get(id);
        assert.ok(text !== undefined, `${app} has no string named ${id}`);
        assert.equal(ourShape(entry.message), shape(text), `${app} ${id}`);
      }
    }
  },
);

test('messageParts splits out the parts the app fills in', () => {
  assert.deepEqual(messageParts('Couldn’t find {show}. Try another source.'), [
    { text: 'Couldn’t find ', fill: false },
    { text: 'show', fill: true },
    { text: '. Try another source.', fill: false },
  ]);
  assert.deepEqual(messageParts('{server} stopped answering'), [
    { text: 'server', fill: true },
    { text: ' stopped answering', fill: false },
  ]);
  assert.deepEqual(messageParts('Couldn’t search'), [{ text: 'Couldn’t search', fill: false }]);
});
