import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseKey, parseRows, settingSteps } from './doc-components.ts';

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

test('reads a key name in any case', () => {
  assert.equal(parseKey('OK'), 'ok');
  assert.equal(parseKey(' Hold-OK '), 'hold-ok');
});

test('rejects an unknown key', () => {
  assert.throws(() => parseKey('jump'), /Unknown remote key "jump"/);
});

test('shows every legend row when none are picked', () => {
  assert.deepEqual(parseRows(), ['dpad', 'ok', 'hold-ok', 'back', 'play-pause']);
});

test('keeps picked rows in legend order', () => {
  assert.deepEqual(parseRows('back, DPAD ok'), ['dpad', 'ok', 'back']);
});

test('rejects an unknown row', () => {
  assert.throws(() => parseRows('ok menu'), /Unknown remote row "menu"/);
});
