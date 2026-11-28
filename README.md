# BaseMaster 2.0

Learn number bases (binary, octal, decimal, hexadecimal) the way the KSSM Form 4
"Asas Nombor" chapter teaches them: convert, see the working, read the lessons and
practise with quizzes.

Expo SDK 58 / React Native 0.88, the same stack and conventions as KitaDua and
LARI2Gether V2. Everything is stored on the phone (AsyncStorage); there is no server.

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

A new APK is needed when the native side changes (new native package, plugin,
permission, icon/splash or SDK upgrade). Raise `version` in `app.json` when you do:
`runtimeVersion` follows it, so older APKs never receive JavaScript they can't run.
