// XP, ranks, practice streaks and badges. Pure functions (tests/progress.test.mjs);
// lib/AppContext.js stores the numbers in AsyncStorage.
import { dayKey } from './bases.js';

export const LESSON_COUNT = 9;

// XP rewards
export const XP = {
  conversion: 2,
  lesson: 5,
  perfectBonus: 50,
  daily: 25,
};

// Ranks named after units of data, fitting for a number base app. name is an English key.
export const RANKS = [
  { name: 'Bit', minXp: 0, color: '#9E9E9E', icon: 'radio-button-off' },
  { name: 'Nibble', minXp: 100, color: '#4CAF50', icon: 'leaf' },
  { name: 'Byte', minXp: 300, color: '#2196F3', icon: 'cube' },
  { name: 'Word', minXp: 700, color: '#9C27B0', icon: 'layers' },
  { name: 'Kilobyte', minXp: 1500, color: '#FF9800', icon: 'server' },
  { name: 'Megabyte', minXp: 3000, color: '#FF6B6B', icon: 'planet' },
];

export function getRank(xp = 0) {
  let index = 0;
  RANKS.forEach((rank, i) => { if (xp >= rank.minXp) index = i; });
  const next = RANKS[index + 1] || null;
  const progress = next ? (xp - RANKS[index].minXp) / (next.minXp - RANKS[index].minXp) : 1;
  return { ...RANKS[index], index, next, xpToNext: next ? next.minXp - xp : 0, progress };
}

export const emptyStats = () => ({
  xp: 0,
  conversions: 0,
  quizzes: 0,
  perfectQuizzes: 0,
  perfectHard: 0,
  correctAnswers: 0,
  answered: 0,
  bestScores: { easy: 0, medium: 0, hard: 0 },
  lessonsRead: [],
  activeDays: [],
  dailyDone: [],
});

const DAY_MS = 24 * 60 * 60 * 1000;
const dayNumber = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(new Date(y, m - 1, d).getTime() / DAY_MS);
};

// Current and best streak of days with any practice (activeDays holds "YYYY-MM-DD")
export function computeStreaks(activeDays = [], today = dayKey()) {
  const days = [...new Set(activeDays)].map(dayNumber).sort((a, b) => a - b);
  let best = 0;
  let length = 0;
  days.forEach((day, i) => {
    length = i > 0 && day - days[i - 1] === 1 ? length + 1 : 1;
    best = Math.max(best, length);
  });
  const last = days[days.length - 1];
  // Still alive if the last active day was today or yesterday
  const current = last !== undefined && dayNumber(today) - last <= 1 ? length : 0;
  return { current, best };
}

// Adds today to activeDays (kept to the last 400 days)
export function markActive(stats, today = dayKey()) {
  if (stats.activeDays.includes(today)) return stats;
  return { ...stats, activeDays: [...stats.activeDays, today].slice(-400) };
}

// progress(s) returns [current, target]. title/description are English keys for t().
export const BADGES = [
  { id: 'first_convert', title: 'First Conversion', description: 'Save your first conversion', icon: 'swap-horizontal', color: '#FF6B6B', progress: s => [s.conversions, 1] },
  { id: 'convert_25', title: 'Converter Pro', description: 'Save 25 conversions', icon: 'calculator', color: '#FF9800', progress: s => [s.conversions, 25] },
  { id: 'first_lesson', title: 'Curious Mind', description: 'Open your first lesson page', icon: 'book', color: '#4CAF50', progress: s => [s.lessonsRead.length, 1] },
  { id: 'all_lessons', title: 'Bookworm', description: 'Read all {n} lesson pages', icon: 'library', color: '#2E7D32', progress: s => [s.lessonsRead.length, LESSON_COUNT] },
  { id: 'first_quiz', title: 'Quiz Starter', description: 'Finish your first quiz', icon: 'help-circle', color: '#2196F3', progress: s => [s.quizzes, 1] },
  { id: 'quiz_10', title: 'Quiz Master', description: 'Finish 10 quizzes', icon: 'school', color: '#3F51B5', progress: s => [s.quizzes, 10] },
  { id: 'perfect', title: 'Perfect Score', description: 'Get every question right in a quiz', icon: 'star', color: '#FFC107', progress: s => [s.perfectQuizzes, 1] },
  { id: 'hex_hero', title: 'Hex Hero', description: 'Get a perfect score on Hard', icon: 'flash', color: '#9C27B0', progress: s => [s.perfectHard, 1] },
  { id: 'sharp_100', title: 'Sharp Mind', description: 'Answer 100 questions correctly', icon: 'bulb', color: '#00BCD4', progress: s => [s.correctAnswers, 100] },
  { id: 'daily_5', title: 'Daily Habit', description: 'Solve 5 daily challenges', icon: 'calendar', color: '#E91E63', progress: s => [s.dailyDone.length, 5] },
  { id: 'streak_3', title: 'On a Roll', description: 'Practise 3 days in a row', icon: 'flame', color: '#F44336', progress: s => [computeStreaks(s.activeDays).best, 3] },
  { id: 'streak_7', title: 'Week Warrior', description: 'Practise 7 days in a row', icon: 'trophy', color: '#795548', progress: s => [computeStreaks(s.activeDays).best, 7] },
];

export const isEarned = (badge, stats) => {
  const [current, target] = badge.progress(stats);
  return current >= target;
};

export const earnedIds = (stats) => BADGES.filter(badge => isEarned(badge, stats)).map(badge => badge.id);

// Badges in `after` that were not earned in `before`
export const newBadges = (before, after) => {
  const had = new Set(earnedIds(before));
  return BADGES.filter(badge => !had.has(badge.id) && isEarned(badge, after));
};

// XP for one finished quiz
export function quizXp(levelXp, correct, total) {
  return correct * levelXp + (total > 0 && correct === total ? XP.perfectBonus : 0);
}
