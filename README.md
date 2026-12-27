# SPdash

A student companion app for **St. Paul's High School, Hajipur**, built to feel like a modern student app instead of a cluttered school ERP. It puts what matters today first: your classes, homework, tests and notices. Everything else is two taps away.

> Proudly ~80% human made.

## Why

The school's current app works, but it's a crowded dashboard where everything has the same weight. SPdash is an attempt to make it calm, quick to read and actually motivating to open, so students can get ready for the next school day at home in a few seconds.

## Features

The app has four tabs:

| Tab | What's in it |
| --- | --- |
| **Home** | Greeting, a daily motivational quote, today's timetable, what's due tomorrow, upcoming events, notices and announcements |
| **Productivity** | Study timer with a full-screen Focus mode, a daily goal bar, a weekly study graph, exam prep and session history |
| **Apps** | A launcher for school services: Rankings, Attendance, Announcements, Calendar, Fees, School bus and Write to school |
| **Profile** | A student ID card, personal and family details, light/dark appearance, change password and log out |

Other details:

- **Rankings:** your own result first, then a podium for the top 3 and the students around you, for each term exam.
- **Themes:** "Crest + Earth" light and "Forest" dark, built from the school's crest colours. The app follows your phone's setting or you can pick one.
- **Reduced motion:** respects Android's "Remove animations" setting.

> All student data in the app is **fictional sample data**. It isn't connected to the school's systems yet.

## Tech stack

- [Expo](https://expo.dev) SDK 58 with React Native 0.88 and React 19
- [Expo Router](https://docs.expo.dev/router/introduction/) for file-based navigation (typed routes)
- [Tamagui](https://tamagui.dev) for UI and theming
- TypeScript (strict)
- [Lucide](https://lucide.dev) icons, Inter and Plus Jakarta Sans fonts
- [EAS Build](https://docs.expo.dev/build/introduction/) for Android builds

## Getting started

You need [Bun](https://bun.sh) and the Expo Go app (or an Android emulator).

```bash
git clone https://github.com/shresth123-sparkify/Sparkify-app.git
cd Sparkify-app
bun install
bunx expo start
```

Scan the QR code with Expo Go, or press `a` to open it on an Android emulator.

Add packages with `bunx expo install <package>` so their versions match the Expo SDK.

### Checks

```bash
bunx expo lint      # lint
bunx tsc --noEmit   # typecheck
```

### Building an APK

```bash
bunx eas-cli build -p android --profile preview
```

The `preview` profile in `eas.json` makes an APK you can install directly on a phone. `production` makes a Play Store build.

## Project structure

```
src/
├── app/            # screens and routes (Expo Router)
│   └── (tabs)/     # Home, Productivity, Apps, Profile
├── components/     # UI, grouped by screen
├── data/           # data getters; sample data lives in data/dummy/
├── features/       # feature logic
├── hooks/          # shared hooks
└── theme/          # colour palettes, fonts, spacing, animations
```

All colours live in `src/theme/config.ts`. Screens use theme tokens instead of hardcoded colours.

## License

Licensed under **Jaa v4**, a next-gen license: do whatever you want with the code. You don't have to mention me, but if you do I'll be **happy**. The legal text is in [LICENSE](LICENSE).
