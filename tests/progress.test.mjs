import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BADGES, computeStreaks, emptyStats, getRank, markActive, newBadges, quizXp, XP } from '../lib/progress.js';

test('ranks follow XP thresholds', () => {
  assert.equal(getRank(0).name, 'Bit');
  assert.equal(getRank(99).name, 'Bit');
  assert.equal(getRank(100).name, 'Nibble');
  assert.equal(getRank(150).xpToNext, 150);
  assert.equal(getRank(150).progress, 0.25);
  assert.equal(getRank(99999).next, null);
  assert.equal(getRank(99999).progress, 1);
});

test('streaks count consecutive days and expire after a missed day', () => {
  const days = ['2026-11-20', '2026-11-21', '2026-11-22', '2026-11-25', '2026-11-26'];
  assert.deepEqual(computeStreaks(days, '2026-11-27'), { current: 2, best: 3 });
  assert.deepEqual(computeStreaks(days, '2026-11-28'), { current: 0, best: 3 });
  assert.deepEqual(computeStreaks([], '2026-11-28'), { current: 0, best: 0 });
  // Across a month end
  assert.equal(computeStreaks(['2026-10-31', '2026-11-01'], '2026-11-01').current, 2);
});

test('markActive adds a day once', () => {
  const once = markActive(emptyStats(), '2026-11-28');
  assert.deepEqual(once.activeDays, ['2026-11-28']);
  assert.equal(markActive(once, '2026-11-28'), once);
});

test('newBadges reports only badges earned by the change', () => {
  const before = emptyStats();
  const after = { ...before, conversions: 1 };
  assert.deepEqual(newBadges(before, after).map(badge => badge.id), ['first_convert']);
  assert.deepEqual(newBadges(after, after), []);
});

test('every badge has a reachable target', () => {
  for (const badge of BADGES) {
    const [current, target] = badge.progress(emptyStats());
    assert.equal(current, 0, badge.id);
    assert.ok(target > 0, badge.id);
  }
});

test('quiz XP adds the perfect bonus only for full marks', () => {
  assert.equal(quizXp(10, 10, 10), 100 + XP.perfectBonus);
  assert.equal(quizXp(10, 9, 10), 90);
  assert.equal(quizXp(10, 0, 0), 0);
});
