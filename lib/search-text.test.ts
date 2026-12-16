import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToMarkdown } from 'fumadocs-core/server';
import { searchComponents } from './search-text.ts';

type Props = Record<string, unknown>;

function searchText(name: keyof typeof searchComponents, props: Props) {
  const component = searchComponents[name] as (props: Props) => string;
  return renderToMarkdown(createElement(component, props), { target: 'search' });
}

test('a setting path is its steps', async () => {
  const path = 'Settings > Account › Update AniList';
  assert.equal(await searchText('SettingPath', { path }), 'Settings › Account › Update AniList');
});

test('a remote key is its name', async () => {
  assert.equal(await searchText('Key', { name: 'hold-ok' }), 'Hold OK');
});

test('a screenshot is its caption', async () => {
  const frame = { device: 'tv', src: '/screens/home.png', alt: 'Home' };
  assert.equal(
    await searchText('DeviceFrame', { ...frame, caption: 'Pick a show.' }),
    'Pick a show.',
  );
  assert.equal(await searchText('DeviceFrame', frame), '');
});

test('a planned badge is its note', async () => {
  assert.equal(await searchText('Planned', { children: 'Not out yet.' }), '(Not out yet.)');
  assert.equal(await searchText('Planned', {}), '');
});

test('a property table is its property names', async () => {
  const type = { siteUrl: { type: 'String?' }, attach: { type: 'Unit' } };
  assert.equal(await searchText('TypeTable', { type }), 'siteUrl, attach');
});

test('a file is its name', async () => {
  assert.equal(await searchText('File', { name: 'build.yml' }), 'build.yml');
});
