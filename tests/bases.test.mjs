import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  convertAll, dailyQuestion, divisionSteps, groupDigits, groupingSteps, makeQuestion, makeQuiz,
  normalize, parse, placeValueSteps, seededRandom, toBase, LEVELS,
} from '../lib/bases.js';

test('parse reads digits in the given base and rejects bad ones', () => {
  assert.equal(parse('1010', 2).value, 10n);
  assert.equal(parse('ff', 16).value, 255n);
  assert.equal(parse('0x1F', 16).value, 31n);
  assert.equal(parse('-17', 8).value, -15n);
  assert.equal(parse('z', 36).value, 35n);
  const bad = parse('1289', 8);
  assert.equal(bad.ok, false);
  assert.deepEqual(bad.invalid, ['8', '9']);
  assert.equal(parse('', 10).empty, true);
});

test('normalize strips spaces and only the matching prefix', () => {
  assert.equal(normalize(' 1010 1100 ', 2), '10101100');
  assert.equal(normalize('0b101', 2), '101');
  assert.equal(normalize('0B1', 16), '0B1'); // hex digits, not a binary prefix
});

test('convertAll matches the textbook examples', () => {
  assert.equal(convertAll('2266', 10)[8], '4332'); // Contoh 1.1
  assert.equal(convertAll('472', 8)[2], '100111010'); // Contoh 1.3
  assert.equal(convertAll('2001', 8)[10], '1025'); // Jadual 1.2
  assert.equal(convertAll('401', 16)[10], '1025'); // Jadual 1.7
  assert.equal(convertAll('423', 10)[16], '1A7'); // Contoh 1.9
  assert.equal(convertAll('9F2', 16)[2], '100111110010'); // Contoh 1.11
  assert.equal(convertAll('12x', 10), null);
});

test('very large numbers convert exactly (BigInt)', () => {
  const big = '123456789012345678901234567890';
  const hex = convertAll(big, 10)[16];
  assert.equal(convertAll(hex, 16)[10], big);
});

test('groupDigits groups from the right', () => {
  assert.equal(groupDigits('100111010', 2), '1 0011 1010');
  assert.equal(groupDigits('1234567', 10), '1 234 567');
  assert.equal(groupDigits('-FFFF', 16), '-FFFF');
});

test('placeValueSteps adds up digit x place value', () => {
  const steps = placeValueSteps('2001', 8);
  assert.deepEqual(steps.rows.map(row => row.term), ['1024', '0', '0', '1']);
  assert.equal(steps.total, '1025');
  assert.equal(placeValueSteps('1'.repeat(40), 2), null); // too long to explain
});

test('divisionSteps lists remainders, read bottom up', () => {
  const steps = divisionSteps(2266n, 8);
  assert.deepEqual(steps.rows.map(row => row.remainder), ['2', '3', '3', '4']);
  assert.equal(steps.result, '4332');
  assert.equal(divisionSteps(423n, 16).result, '1A7');
  assert.equal(divisionSteps(0n, 2).result, '0');
});

test('groupingSteps handles binary <-> octal/hex both ways', () => {
  const toBin = groupingSteps('472', 8, 2);
  assert.deepEqual(toBin.groups.map(group => group.bits), ['100', '111', '010']);
  assert.equal(toBin.result, '100111010');
  const toHex = groupingSteps('100111110010', 2, 16);
  assert.equal(toHex.result, '9F2');
  assert.equal(groupingSteps('101', 2, 10), null);
});

test('questions have 4 unique options including the right answer', () => {
  const rng = seededRandom(42);
  for (const level of Object.keys(LEVELS)) {
    for (let i = 0; i < 200; i++) {
      const q = makeQuestion(level, rng);
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.options.includes(q.answer));
      assert.equal(toBase(q.value, q.to), q.answer);
      assert.equal(toBase(q.value, q.from), q.prompt);
      assert.ok(q.value <= LEVELS[level].max);
    }
  }
});

test('a quiz has no repeated questions and the daily question is stable', () => {
  const quiz = makeQuiz('medium', 10, seededRandom(7));
  assert.equal(quiz.length, 10);
  assert.equal(new Set(quiz.map(q => `${q.from}:${q.to}:${q.value}`)).size, 10);
  const day = new Date(2026, 10, 28, 9);
  assert.deepEqual(dailyQuestion(day), dailyQuestion(new Date(2026, 10, 28, 22)));
});
