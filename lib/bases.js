// Number base maths for the converter, the step-by-step explanations and the quiz.
// Pure functions only (no React), so tests/bases.test.mjs can run them with node --test.
// Whole numbers of any size are supported through BigInt.

export const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const MIN_BASE = 2;
export const MAX_BASE = 36;

// The four bases taught in the lessons. Names are English keys shown through t().
export const MAIN_BASES = [
  { base: 2, name: 'Binary', short: 'BIN', prefix: '0b' },
  { base: 8, name: 'Octal', short: 'OCT', prefix: '0o' },
  { base: 10, name: 'Decimal', short: 'DEC', prefix: '' },
  { base: 16, name: 'Hexadecimal', short: 'HEX', prefix: '0x' },
];

export const baseInfo = (base) =>
  MAIN_BASES.find(item => item.base === base) || { base, name: 'Base {n}', short: `B${base}`, prefix: '' };

// Value of one digit character, or -1
export const digitValue = (char) => DIGITS.indexOf(String(char).toUpperCase());

// "  0x1f_a0 " -> "1FA0"; keeps a leading minus sign. A 0x / 0b / 0o prefix is only
// removed when it matches the base being read (so "0B1" in hex stays a number).
export function normalize(input, base) {
  let text = String(input ?? '').trim().replace(/[\s_,]/g, '').toUpperCase();
  let sign = '';
  if (text.startsWith('-')) {
    sign = '-';
    text = text.slice(1);
  }
  const prefix = { 2: '0B', 8: '0O', 16: '0X' }[base];
  if (prefix && text.startsWith(prefix) && text.length > 2) text = text.slice(2);
  return sign + text;
}

// { ok, value, error, invalid } - error is an English key for t(), invalid lists bad digits
export function parse(input, base) {
  const text = normalize(input, base);
  if (!text || text === '-') return { ok: false, empty: true, error: 'Type a number to convert' };
  const negative = text.startsWith('-');
  const digits = negative ? text.slice(1) : text;
  const invalid = [...new Set([...digits].filter(char => {
    const value = digitValue(char);
    return value < 0 || value >= base;
  }))];
  if (invalid.length) {
    return { ok: false, invalid, error: '{digits} is not a digit in base {base}' };
  }
  let value = 0n;
  const big = BigInt(base);
  for (const char of digits) value = value * big + BigInt(digitValue(char));
  return { ok: true, value: negative ? -value : value, digits, negative };
}

export function toBase(value, base) {
  return BigInt(value).toString(base).toUpperCase();
}

// Convert to several bases at once: { 2: '1010', 8: '12', ... } or null if invalid
export function convertAll(input, fromBase, targets = MAIN_BASES.map(item => item.base)) {
  const parsed = parse(input, fromBase);
  if (!parsed.ok) return null;
  const out = {};
  targets.forEach(base => { out[base] = toBase(parsed.value, base); });
  return out;
}

// Spaces between digit groups so long numbers are readable:
// binary/hex in 4s, octal in 3s, others in 3s (from the right)
export function groupDigits(text, base) {
  const negative = text.startsWith('-');
  const digits = negative ? text.slice(1) : text;
  const size = base === 2 || base === 16 ? 4 : 3;
  const groups = [];
  for (let end = digits.length; end > 0; end -= size) groups.unshift(digits.slice(Math.max(0, end - size), end));
  return (negative ? '-' : '') + groups.join(' ');
}

// Base n -> decimal by place values, like Jadual 1.1/1.2/1.7 in the lessons.
// rows: [{ digit, value, power, place, term }] from the left; null if too long to explain.
export const MAX_STEP_DIGITS = 24;
export function placeValueSteps(input, base) {
  const parsed = parse(input, base);
  if (!parsed.ok || parsed.digits.length > MAX_STEP_DIGITS) return null;
  const digits = parsed.digits.replace(/^0+(?=.)/, '');
  const big = BigInt(base);
  const rows = [...digits].map((digit, i) => {
    const power = digits.length - 1 - i;
    const place = big ** BigInt(power);
    const value = BigInt(digitValue(digit));
    return { digit, value: value.toString(), power, place: place.toString(), term: (value * place).toString() };
  });
  const total = rows.reduce((sum, row) => sum + BigInt(row.term), 0n);
  return { base, rows, total: total.toString(), negative: parsed.negative };
}

// Decimal -> base n by repeated division, like Contoh 1.1/1.9 in the lessons.
// rows: [{ dividend, quotient, remainder, digit }]; read the digits from the bottom up.
export const MAX_DIVISION_ROWS = 40;
export function divisionSteps(value, base) {
  let n = BigInt(value);
  const negative = n < 0n;
  if (negative) n = -n;
  const big = BigInt(base);
  const rows = [];
  if (n === 0n) rows.push({ dividend: '0', quotient: '0', remainder: '0', digit: '0' });
  while (n > 0n) {
    const quotient = n / big;
    const remainder = n % big;
    rows.push({ dividend: n.toString(), quotient: quotient.toString(), remainder: remainder.toString(), digit: DIGITS[Number(remainder)] });
    n = quotient;
    if (rows.length > MAX_DIVISION_ROWS) return null;
  }
  return { base, rows, result: (negative ? '-' : '') + rows.map(row => row.digit).reverse().join(''), negative };
}

// 2 -> 8 / 16 shortcut and back, like Contoh 1.3/1.11: each octal digit is 3 bits,
// each hex digit 4 bits. Returns null when the pair is not binary <-> 8/16.
export function groupingSteps(input, fromBase, toBase_) {
  const bitsFor = { 8: 3, 16: 4 };
  const parsed = parse(input, fromBase);
  if (!parsed.ok || parsed.negative) return null;
  if (fromBase !== 2 && toBase_ === 2 && bitsFor[fromBase]) {
    const size = bitsFor[fromBase];
    const groups = [...parsed.digits].map(digit => ({
      digit,
      bits: digitValue(digit).toString(2).padStart(size, '0'),
    }));
    const result = toBase(parsed.value, 2);
    return { direction: 'toBinary', size, groups, result };
  }
  if (fromBase === 2 && bitsFor[toBase_]) {
    const size = bitsFor[toBase_];
    const bits = parsed.digits.replace(/^0+(?=.)/, '');
    const padded = bits.padStart(Math.ceil(bits.length / size) * size, '0');
    const groups = [];
    for (let i = 0; i < padded.length; i += size) {
      const chunk = padded.slice(i, i + size);
      groups.push({ bits: chunk, digit: DIGITS[parseInt(chunk, 2)] });
    }
    return { direction: 'fromBinary', size, groups, result: groups.map(group => group.digit).join('').replace(/^0+(?=.)/, '') };
  }
  return null;
}

// ---------- Quiz ----------

// Small seeded random generator so the daily challenge is the same all day
// and tests are repeatable
export function seededRandom(seed) {
  let a = typeof seed === 'number' ? seed : [...String(seed)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761), 1779033703);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Difficulty levels. title is an English key; xp is per correct answer.
export const LEVELS = {
  easy: { id: 'easy', title: 'Easy', max: 31, pairs: [[10, 2], [2, 10]], xp: 10, icon: 'leaf' },
  medium: { id: 'medium', title: 'Medium', max: 255, pairs: [[10, 2], [2, 10], [10, 8], [8, 10], [10, 16], [16, 10], [2, 16], [2, 8]], xp: 15, icon: 'flame' },
  hard: { id: 'hard', title: 'Hard', max: 4095, pairs: [[10, 16], [16, 10], [16, 2], [2, 16], [8, 2], [8, 16], [16, 8], [10, 8], [8, 10], [10, 2]], xp: 20, icon: 'rocket' },
};
export const QUIZ_LENGTH = 10;

const randomInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));

function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// One multiple choice question:
// { from, to, prompt (digits in base from), answer (digits in base to), options[4], value }
export function makeQuestion(levelId = 'easy', rng = Math.random) {
  const level = LEVELS[levelId] || LEVELS.easy;
  const [from, to] = level.pairs[randomInt(rng, 0, level.pairs.length - 1)];
  const value = randomInt(rng, 2, level.max);
  const answer = toBase(value, to);

  // Wrong answers that look plausible: nearby values, a flipped bit, and the digits
  // read in the wrong base (a common mistake)
  const candidates = [value + 1, value - 1, value + 2, value - 2, value ^ 1, value ^ 2, value ^ 4, value + to, value - to];
  const misread = parseInt(toBase(value, from), to);
  if (Number.isFinite(misread)) candidates.push(misread);
  const options = new Set([answer]);
  for (const wrong of shuffle(candidates, rng)) {
    if (options.size >= 4) break;
    if (wrong > 0 && wrong !== value) options.add(toBase(wrong, to));
  }
  let extra = 1;
  while (options.size < 4) options.add(toBase(value + 2 + extra++, to));

  return { from, to, prompt: toBase(value, from), answer, options: shuffle([...options], rng), value };
}

export function makeQuiz(levelId = 'easy', count = QUIZ_LENGTH, rng = Math.random) {
  const seen = new Set();
  const questions = [];
  let guard = 0;
  while (questions.length < count && guard++ < count * 20) {
    const question = makeQuestion(levelId, rng);
    const key = `${question.from}:${question.to}:${question.value}`;
    if (seen.has(key)) continue;
    seen.add(key);
    questions.push(question);
  }
  return questions;
}

// "2026-11-28" in local time
export const dayKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

// Same medium question for everyone all day
export const dailyQuestion = (date = new Date()) => makeQuestion('medium', seededRandom(`daily-${dayKey(date)}`));
