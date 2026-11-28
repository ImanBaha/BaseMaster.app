# BaseMaster 2.0

<img src="assets/images/icon.png" alt="BaseMaster app icon" width="120" align="right" />

Learn number bases (binary, octal, decimal, hexadecimal) the way the KSSM Form 4
"Asas Nombor" chapter teaches them: convert, see the working, read the lessons and
practise with quizzes.

Expo SDK 58 / React Native 0.88, the same stack and conventions as KitaDua and
LARI2Gether V2. Everything is stored on the phone (AsyncStorage); there is no server.

## Features

### Converter
- Live results in binary, octal, decimal and hexadecimal as you type, plus one extra
  base of your choice (any base from 2 to 36).
- Input in any base from 2 to 36, including very long numbers (exact, using BigInt) and
  negative numbers. `0b`, `0o` and `0x` prefixes, spaces and underscores are accepted.
- Clear hints when a digit doesn't belong to the base (e.g. "9 is not a digit in base 8").
- Copy any result, paste input from the clipboard, share all results, or save the
  conversion to History.
- **Show working** under any result explains the conversion step by step, using the
  same methods as the textbook:
  - place values to decimal (Jadual 1.1, 1.2, 1.7)
  - repeated division with remainders read upwards (Contoh 1.1, 1.9)
  - grouping bits in 3s or 4s between binary and octal/hex (Contoh 1.3, 1.11)

### Lessons
- The 9 KSSM Form 4 "Asas Nombor" pages, swiped left and right, with page dots,
  a title and a one-line summary for each page.
- Tap a page to view it full screen, turned sideways so it fills the phone.
- Pages-read progress; each page gives XP the first time you open it.
- Cheat sheet: 0-16, 0-63 or 0-255 in every base, searchable by any value.

### Quiz and daily challenge
- 10 multiple-choice questions per round at three levels:
  - Easy: binary and decimal, up to 31
  - Medium: all four bases, up to 255
  - Hard: mixed pairs, up to 4095
- Wrong options look plausible (nearby values, flipped bits, digits read in the wrong base).
- Optional timed mode (20 seconds per question), a combo counter, the working shown
  after every answer, and a review of your mistakes at the end.
- A daily challenge on the Home screen: the same question for everyone all day,
  worth bonus XP once per day.

### Progress
- XP from saved conversions, new lesson pages, correct answers, perfect rounds and
  daily challenges.
- Six ranks named after units of data: Bit, Nibble, Byte, Word, Kilobyte, Megabyte.
- 12 badges (e.g. Bookworm, Perfect Score, Hex Hero, Week Warrior) with progress bars
  and a pop-up when one is unlocked.
- Daily practice streak and a 4-week activity grid on the Achievements screen.
- History of saved conversions: star favourites (kept when clearing), tap one to
  reopen it in the converter.

### Profile and settings
- Change your name, see your rank and stats.
- Theme: follow the phone, light or dark.
- Language: English or Bahasa Melayu (switchable on the Welcome screen too).
- Background music (the BaseMaster theme song): off by default, pauses in the background.
- Check for updates, reset progress, or start over.

## What's new in 2.0

| Area | Before (1.0) | Now (2.0) |
| --- | --- | --- |
| Start | Fake login (any username/password) | Welcome screen: pick a language, enter your name |
| Navigation | Two round buttons + hamburger menu | Floating tab bar: Home, Convert, Learn, Quiz, Profile |
| Converter | Convert button, 4 bases, `NaN` on bad input | Live results, any base 2-36, huge numbers (BigInt), invalid-digit hints, copy/paste/share, save to history |
| Working | - | Step-by-step: place values, repeated division, bit grouping (same methods as the textbook) |
| Lessons | Vertical pager, no page numbers | Swipe pager with dots, titles and summaries, full-screen view, pages-read progress |
| Practice | - | Quiz (Easy/Medium/Hard, timed mode, combos, mistake review) and a daily challenge |
| Progress | - | XP, ranks (Bit to Megabyte), 12 badges, daily streak and 4-week activity grid |
| Reference | - | Cheat sheet 0-255 in every base, searchable |
| Settings | - | Light/dark/system theme, English/Bahasa Melayu, background music switch, update check, reset |
| Music | Always played on the main screen | Off by default, switch in Profile, pauses in the background |
| Releases | Bare `android/` folder from SDK 49 | Config plugins in `app.json`, EAS Build + EAS Update (OTA) |
| Icon | Expo placeholder icon | B₁₆ chip on a coral gradient, with an Android adaptive icon |
| Splash | Wide logo on pink | B₁₆ chip and name on coral (light) or near-black (dark) |
| Welcome logo | Wide BaseMaster word mark | The app icon with the BaseMaster name |

## Icon and splash screen

The app icon is a white chip showing **B₁₆** ("B" for BaseMaster, 16 for hexadecimal)
on the app's coral-to-pink gradient, with faint binary digits in the background. The
same mark is used on the splash screen and the Welcome screen.

![Splash screen in light and dark mode](docs/splash-preview.png)

| File | Used for |
| --- | --- |
| `assets/images/icon.png` | App icon (1024 × 1024) |
| `assets/images/adaptive-icon.png` | Android adaptive icon foreground (chip on transparent, inside the safe zone) |
| `assets/images/adaptive-background.png` | Android adaptive icon background (gradient with binary pattern) |
| `assets/images/splash-icon.png` | Splash image; background `#FF6B6B` in light mode, `#1A1418` in dark mode |
| `assets/images/logo.png` | Rounded logo on the Welcome screen |
| `assets/images/favicon.png` | Browser tab icon for the web version |

The icon and splash screen are part of the native app, so changes to them need a new
APK (`npm run build:apk`); they don't arrive through `npm run update`, and Expo Go
always shows its own icon and loading screen.

## Project layout

```
App.js                 navigation (stack + tabs), splash, music, update check
screens/               Welcome, Home, Converter, Learn, Quiz, Profile, History,
                       Achievements, CheatSheet
components/            ui.js (Screen, Card, Button, Chip...), TabBar, StepsCard,
                       BadgeToast, ErrorBoundary
lib/bases.js           conversion maths, working steps, quiz questions (pure)
lib/progress.js        XP, ranks, streaks, badges (pure)
lib/AppContext.js      saved state: profile, history, stats, settings
lib/theme.js           light/dark colours  ->  useTheme(), useThemedStyles()
lib/i18n.js            English/Malay       ->  useLanguage().t('English text')
lib/translations/ms/   Malay dictionary, one file per area (register in index.js)
tests/                 node --test suites
```

## Conventions

- Styles: `const styles = useThemedStyles(makeStyles)` with
  `makeStyles = (colors) => StyleSheet.create({...})`. Use colour tokens so dark mode works.
- Text: `const { t } = useLanguage()`; the English text is the key. Add the Malay to
  `lib/translations/ms/*.js`. `npm test` fails if a `t('...')` text has no Malay entry.

## Commands

```bash
npm install
npm start            # Expo Go (scan the QR code)
npm run web          # in the browser
npm test             # unit tests + translation coverage
npm run build:apk    # Android APK (EAS preview profile)
npm run update -- --message "What changed"   # over-the-air JS update
```

Expo Go is the quickest way to try changes on a phone: everything in the app works in it.
The phone and PC must be on the same Wi-Fi. The Expo Free plan has a monthly limit on
Android builds; if `build:apk` reports it, test in Expo Go until the limit resets.

A new APK is needed when the native side changes (new native package, plugin,
permission, icon/splash or SDK upgrade). Raise `version` in `app.json` when you do:
`runtimeVersion` follows it, so older APKs never receive JavaScript they can't run.
