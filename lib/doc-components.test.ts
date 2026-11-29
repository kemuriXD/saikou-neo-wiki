import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keysLabel, parseKeys, settingSteps } from './doc-components.ts';

test('splits a setting path on › or >', () => {
  assert.deepEqual(settingSteps('Settings › Account › Update AniList'), [
    'Settings',
    'Account',
    'Update AniList',
  ]);
  assert.deepEqual(settingSteps('Settings > Player'), ['Settings', 'Player']);
});

test('drops empty steps and extra spaces', () => {
  assert.deepEqual(settingSteps('  Settings ›› Player › '), ['Settings', 'Player']);
});

test('reads keys split by spaces or commas, in any case', () => {
  assert.deepEqual(parseKeys('down Down, OK'), ['down', 'down', 'ok']);
  assert.deepEqual(parseKeys('hold-ok play-pause'), ['hold-ok', 'play-pause']);
});

test('rejects an unknown key', () => {
  assert.throws(() => parseKeys('down jump'), /Unknown remote key "jump"/);
});

test('labels a run of keys for screen readers', () => {
  assert.equal(keysLabel(parseKeys('down down ok')), 'Down, Down, OK');
  assert.equal(keysLabel(['hold-ok']), 'Hold OK');
});
