import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterMessages, normalize } from './filter.ts';
import type { AppMessage } from './messages.ts';

const offline: AppMessage = {
  ids: { tv: 'streams_offline' },
  message: 'This TV isn’t online. Check its Wi-Fi or cable',
  meaning: 'The TV lost its internet connection while looking for streams.',
  action: 'Check the network, then press Try again.',
};
const notFound: AppMessage = {
  ids: { tv: 'streams_not_found' },
  message: 'Couldn’t find {show}. Try another source.',
  meaning: 'The source has no page for this show.',
  action: 'Pick another source on the left.',
};
const pairing: AppMessage = {
  ids: { phone: 'pair_unreachable' },
  message: 'Couldn’t reach the TV',
  meaning: 'The phone and the TV can’t see each other.',
  action: 'Put both on the same Wi-Fi.',
};
const all = [offline, notFound, pairing];

test('an empty or blank query keeps every message in order', () => {
  assert.deepEqual(filterMessages(all, ''), all);
  assert.deepEqual(filterMessages(all, '   '), all);
});

test('matches part of a word, ignoring case', () => {
  assert.deepEqual(filterMessages(all, 'ONLI'), [offline]);
});

test('a straight apostrophe finds a curly one and the other way round', () => {
  assert.deepEqual(filterMessages(all, "couldn't reach"), [pairing]);
  assert.deepEqual(filterMessages([{ ...pairing, message: "Couldn't reach the TV" }], 'couldn’t'), [
    { ...pairing, message: "Couldn't reach the TV" },
  ]);
});

test('every word has to match, in any order', () => {
  assert.deepEqual(filterMessages(all, 'source find'), [notFound]);
  assert.deepEqual(filterMessages(all, 'source wifi'), []);
});

test('searches what it means and what to do too', () => {
  assert.deepEqual(filterMessages(all, 'same wi-fi'), [pairing]);
});

test('messages that match in their own text come first', () => {
  // "Wi-Fi" is in the offline message but only in the pairing entry's action.
  assert.deepEqual(filterMessages(all, 'wi-fi'), [offline, pairing]);
  assert.deepEqual(filterMessages([pairing, offline], 'wi-fi'), [offline, pairing]);
});

test('a query that is only punctuation keeps every message', () => {
  assert.deepEqual(filterMessages(all, ' . '), all);
});

test('normalize folds case, quotes and spaces', () => {
  assert.equal(normalize('  Couldn’t FIND  '), "couldn't find");
});
