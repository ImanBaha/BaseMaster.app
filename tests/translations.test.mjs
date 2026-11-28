import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { BADGES, RANKS } from '../lib/progress.js';
import { LEVELS, MAIN_BASES } from '../lib/bases.js';

// Every English text passed to t() needs a Malay entry, so switching language never
// leaves half the screen in English.
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const msDir = join(root, 'lib/translations/ms');

async function loadMalay() {
  const dictionary = {};
  for (const file of readdirSync(msDir).filter(name => name !== 'index.js')) {
    Object.assign(dictionary, (await import(`../lib/translations/ms/${file}`)).default);
  }
  return dictionary;
}

function literalKeys() {
  const files = ['App.js', ...['screens', 'components', 'lib'].flatMap(dir =>
    readdirSync(join(root, dir)).filter(name => name.endsWith('.js')).map(name => `${dir}/${name}`))];
  const keys = new Set();
  const pattern = /\bt\(\s*(['"])((?:\\.|(?!\1).)+)\1/g;
  for (const file of files) {
    const source = readFileSync(join(root, file), 'utf8');
    for (const match of source.matchAll(pattern)) keys.add(match[2].replace(/\\'/g, "'"));
  }
  return keys;
}

test('every t() text and data label has a Malay translation', async () => {
  const ms = await loadMalay();
  const keys = new Set([
    ...literalKeys(),
    ...BADGES.flatMap(badge => [badge.title, badge.description]),
    ...RANKS.map(rank => rank.name),
    ...Object.values(LEVELS).map(level => level.title),
    ...MAIN_BASES.map(base => base.name),
  ]);
  const missing = [...keys].filter(key => !(key in ms));
  assert.deepEqual(missing, []);
});
