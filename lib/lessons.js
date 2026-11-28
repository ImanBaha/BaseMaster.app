// The lesson pages (from the KSSM Form 4 "Asas Nombor" chapter). title/summary are
// English keys for t(); practice is the quiz level suggested after the page.
export const LESSONS = [
  { image: require('../assets/PBS1.png'), title: 'Number bases table', summary: 'The numbers 0 to 16 in binary, octal, decimal and hexadecimal.' },
  { image: require('../assets/PBS2.png'), title: 'Decimal place values', summary: 'Each digit is multiplied by a power of 10: 1025 = 1000 + 0 + 20 + 5.' },
  { image: require('../assets/PBS3.png'), title: 'Octal to decimal', summary: 'Multiply each digit by a power of 8 and add them up.' },
  { image: require('../assets/PBS4.png'), title: 'Decimal to octal', summary: 'Keep dividing by 8 and read the remainders from the bottom up.' },
  { image: require('../assets/PBS5.png'), title: 'Octal to binary', summary: 'Write each octal digit as 3 binary digits.' },
  { image: require('../assets/PBS6.png'), title: 'Hexadecimal to decimal', summary: 'Multiply each digit by a power of 16 (A = 10 ... F = 15).' },
  { image: require('../assets/PBS7.png'), title: 'Decimal to hexadecimal', summary: 'Keep dividing by 16; remainders 10 to 15 become A to F.' },
  { image: require('../assets/PBS8.png'), title: 'Hexadecimal to binary', summary: 'Write each hex digit as 4 binary digits.' },
  { image: require('../assets/PBS9.png'), title: 'Chapter assessment', summary: 'Practice questions for the whole chapter. Try them, then take a quiz.' },
];

// Did you know? One is shown on the Home screen each day.
export const TIPS = [
  'Computers store everything in binary because a circuit is either off (0) or on (1).',
  'One hexadecimal digit is exactly 4 bits, so a byte (8 bits) is always 2 hex digits.',
  'Web colours like #FF6B6B are three hex bytes: red FF, green 6B and blue 6B.',
  'Octal was popular on early computers whose words were multiples of 3 bits.',
  'In any base, "10" means the base itself: 10 in base 2 is two, in base 16 it is sixteen.',
  'The largest number you can write with n binary digits is 2 to the power n, minus 1.',
  'Unix file permissions like 755 are written in octal: each digit is 3 permission bits.',
  'To multiply a binary number by 2, just add a 0 at the end.',
];
