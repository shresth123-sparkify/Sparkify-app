# SPdash: tasks

## Tomorrow (Fri 18 Dec 2026)

### 1. Redo the animations (current ones don't work for us)
- [ ] Decide what motion Home should actually have: the brief asks for "moderate, polished, not flashy", 150–250 ms for ordinary transitions.
- [x] Rework the quote: now an almanac panel with words sliding in from the sides and an inverting author (`src/components/home/QuoteBlock.tsx`).
- [ ] Rework or remove the Home entrance fade in `src/app/(tabs)/index.tsx` (`useEntrance`).
- [ ] Consider Reanimated (`bunx expo install react-native-reanimated`) instead of RN `Animated` if the new motion needs it.
- [ ] Keep "Remove animations" (reduced motion) support.

### 2. Dummy data
- [ ] Move the remaining sample data out of `src/data/home.ts` into editable files under `src/data/dummy/`, like `user.ts` and `quotes.ts`:
  - [ ] timetable (subjects, rooms, teachers per weekday)
  - [ ] homework and tests
  - [ ] notices and events
  - [ ] announcements
  - [ ] attendance
- [ ] Add getter functions for each (`getTimetable`, `getUpcoming`, …) so screens never import the dummy files directly.
- [ ] Add dummy data for Rankings (fictional names, marks, ranks) ready for that screen.
- [ ] Fill in your own fictional names and values.

## Home critique follow-up (from 18 Dec 2026, score 24/40)

Report: `.impeccable/critique/2026-12-18T17-12-26Z__src-app-tabs-index-tsx.md`.
Decided: Home never scrolls · quote stays prominent · quote changes once a day · "due tomorrow" goes in the green block (no Coming up list).

- [ ] **`/impeccable layout`** (F1, F3, F7): "Due tomorrow: …" line in the green block; design for modern 9:20 phones (360×800) first; 9:16 (360×640) is the shortest screen and only needs to fit, with things folding away; announcement gives way first (fold "Also new", then shrink body), quote stays; replace the muted "Announcements" label with a real heading or drop it.
- [ ] **`/impeccable adapt`** (F2, F11): large font sizes without scrolling. Order of giving way: announcement to title only → grid drops "Changed"/"Submit" words (border and fill still show them) → greeting to one line. Grid cells `minHeight` instead of fixed 58.
- [ ] **`/impeccable quieter`** (F8): one quote per day, swipe still works. Do it together with the animation redo above.
- [ ] **`/impeccable clarify`** (F4): name every tab under its icon (Material 3); active tab keeps the sage pill.
- [ ] **`/impeccable harden`** (F9): "Updated 7:42" line, offline and error states, ready for real data.
- [ ] **`/impeccable polish`** (F5, F6, F10): day-sheet handle drags to close (sheet slides up) or remove it; sheet's Submit/Changed match the block; calmer backdrop (stronger veil or crop). Needs a sharper school photo from you.
- [ ] F15: make the announcement card tappable once the Announcements screen exists.
- [ ] Re-run `/impeccable critique home` afterwards.
- [ ] Decide: delete unused code (`LeadBlock.tsx`, `UpcomingSection`, `getDayState`, `fractionOf`/`hourTicks`/`hourLabel`)?
- [ ] Small fixes: header date off the type scale. (Forest "Changed" contrast and the small grid words were fixed 19 Dec.)

## Routine block follow-up (critique 19 Dec 2026, 24/40)

Report: `.impeccable/critique/2026-12-19T06-30-23Z__src-components-home-dayblock-tsx.md`.

- [x] **layout** (F1, F4): one-line rows with short names on Home (`label` in `src/data/home.ts`: English, Eng. Lit., SST, Chem., Comp.); rows line up across columns; block ~30dp shorter.
- [x] Home: announcement gives way before the quote (body, then "Also new", then its heading fold away); fixed the card never measuring itself, so it never shrank.
- [x] **distill** (F2, F3): dropped the "now" outline and the dimmed finished periods on Home (the day sheet keeps them); only Submit and Changed are marked; the spoken summary reads the whole day.
- [x] **clarify** (F5, F6): a changed period shows a swap icon in place of its number (so Submit + Changed shows both); "Full day ›" at the right of the title row (chevron only at large font sizes).
- [x] **harden** (F7): "No timetable yet" empty state instead of the block disappearing (also when a day has only Prayer/zero period); columns split at half (4 | 4 for eight periods); a period without a number shows its position.
- [x] **polish** (F9): tags and numbers at full colour in every theme (were faded to 75–90%, below 4.5:1 in forest/mocha/dark); tag words 12px regular beside the semibold name; sheet tags 12px; forest/mocha muted ink 0.84; forest "Changed" ink darker (4.85:1).
- [ ] F8: check the routine block at 130% font size on a real Android device (Expo web can't simulate font scale).
- [ ] Check the short names with real students; edit them in `labels` in `src/data/home.ts`.

## Palette (19 Dec 2026)

- [x] Light theme is now **Crest + Earth** (crest green #235111 block and tab pill, deep earth-brown quote panel, near-black ink on white); dark theme is **Forest** (forest-green ground, leaf-green block). Comparison pages: `~/Downloads/spdash-palettes/`.
- [x] Profile → Appearance: Match phone / Light / Dark (`earth` ↔ `forest`), saved between launches; follows the phone by default; navigation and the Android window background follow the theme.
- [ ] Splash screen and adaptive-icon background in `app.json` are still the old colours (splash has no dark variant, icon bg #0A1A12). Needs a native rebuild after changing.
- [ ] Decide: delete the unused `light`, `dark` and `mocha` palettes.
- [ ] Run `/impeccable document` so DESIGN.md's Colors section matches the new palette.

## Rankings (shaped 19 Dec 2026)

Chosen: option 3 "Almanac numeral" on the canvas https://claude.ai/artifact/Pfq3KpzQtd446v4FQHmAbz
- [x] Dummy data `src/data/dummy/rankings.ts` (Bachha + roll no., 41 students, 4 term exams, 9 subjects) with getters.
- [x] Build `src/app/(tabs)/rankings.tsx`: green numeral block → exam tabs with ranks → top three (type podium) + 2 above / You / 1 below → marks sheet with Total.
- [x] States handled in code: no results yet, not ranked (absent), ties ("Joint 7th"), you on the podium, Updated line. Only the Periodic 2 path is seen on screen; try the others by editing the dummy file.
- [x] Loading, couldn't-load (Try again), stale-after-failed-refresh, and pull to refresh. Try them with `simulate` in `src/data/dummy/rankings.ts`.
- [x] Critique follow-up (19 Dec, 26/40): clarify (F1, F3), harden (F6), layout (F4 "4th not shown", F5 tighter podium).
- [x] `/impeccable polish` on Rankings (light + dark checked on Expo web): 2nd/3rd in ink, "of 41" beside the numeral, "Room to grow" only below the class average, "ranked by total marks".
- [x] Re-run critique: 26 → 29/40 (`.impeccable/critique/2026-12-19T08-18-56Z__src-app-tabs-rankings-tsx.md`).
- [x] harden: exam switch keeps the last result dimmed until the next loads (F1); ties share a podium step with "Joint" (F4).
- [x] polish: "You" pill on the podium (F3); "Sample data" comes from `isSample` in the data (F6); footer says "Checked at 1:55 pm" (F7).
- [x] distill: dropped the "IX-C" and "of 41" lines and the "Top three" label; podium is now three bars (2 · 1 · 3) with each student's percentage on the bar; marks sheet cut to 6 subjects (English, Hindi, Maths, Science, SST, Computer; out of 600).
- [x] delight: podium "prize-giving": 3rd, 2nd, then 1st rise out of the floor line when results open or the exam changes (`usePodiumCall` in `TopThree.tsx`; instant under Reduce Motion).
- [x] Animations replay on every visit: coming back to Home or Rankings (from another tab or a screen on top) plays their entrances again (`useFocusVisit` in `src/hooks/`).
- [x] delight: the big rank numeral counts up from 1 to your rank (0.4–0.65 s whatever the rank; big ranks skip numbers), on every reveal (`RankNumeral` in `RankBlock.tsx`).
- [x] Neighbours: your row is a sage card (8dp) with your percentage large in brown; each neighbour shows their gap from you in percentage points in brown ("+1.7%", "−0.3%", "Level"). "th" reduced to 26 and top-aligned with the numeral; Android scroll indicator hidden on Rankings.
- [x] Podium and neighbours now use the secondary (earth-brown) colours: 1st bar, your card and the podium "You" pill in `secondarySoft` with `secondaryInk`; green stays with the rank block. Update DESIGN.md (brown was "tests only").
- [x] Neighbours: 3 above and 2 below you, each with their own percentage (not gaps); your card shows just your name (no "You ·"); "Ranked by total marks" removed (only "Checked at" stays); change sentence 18 and "Marks sheet" 16.
- [x] Podium shows two decimals (97.43 / 95.29 / 94.68; dummy totals 584.58 / 571.74 / 568.08), neighbours whole percents, your card one decimal.
- [x] Your Periodic 2 result is 90% (540/600, marks 88/89/96/90/87/90), still 7th; 4th–6th moved above 90%. "Checked at" line under the neighbours removed (`useRankings` still tracks `checkedAt` if it's wanted back).
- [ ] Critique 3 (19 Dec, 28/40, `.impeccable/critique/2026-12-19T09-36-32Z__src-app-tabs-rankings-tsx.md`). Kept by choice: the reveal replays on every visit; whole % for neighbours, two decimals on your card.
  - [x] F1 `/impeccable animate`: the count-up still starts at 1 (your choice) but always takes 0.5 s, jumping +2, +3 … for big ranks (about 8 numbers shown; 38th goes 1, 6, 11 … 36, 38).
  - Your choice: title stays centred, no "Sample data" line (F2 and F6 dropped).
  - [ ] Still open from critique 3: F5 (no "of 41" on screen; ask before adding), F7 (no confirmation after a successful refresh), F8 (`/impeccable document`), F9 (you appear twice when you're on the podium), F10 (subject history).
- [ ] Check the podium rise and the rank count-up on a real Android phone (smoothness, and that it isn't tiring after many opens).
- [ ] `/impeccable document` for Rankings' pieces in DESIGN.md. When the real API arrives, set `isSample: false`.
- [ ] `/impeccable document`: add Rankings' 112dp numeral and 2px ink rules (podium floor, Total) to DESIGN.md (critique F7).
- [ ] Later: tap a subject to see its marks across the year (critique F12).
- [ ] Check Rankings in the dark (Forest) theme and at 130% font size on a real device.

## Features from the old school app (screenshot 19 Dec 2026)

The school's current app (`~/Downloads/WhatsApp Image 2026-12-19 at 4.11.11 PM.jpeg`) has 12 tiles. The ticked ones are the features we need. They live on the Apps tab (`src/app/(tabs)/apps.tsx`, still a stub).

**Already done (at least partly)**
- [x] **Announcements**: newest ones on Home (`AnnouncementSection`, `getAnnouncements` in `src/data/home.ts`). Still needs its own full-list screen (see F15 above).
- [x] **Marks**: Rankings tab with the marks sheet (6 subjects, out of 600) and term-exam switch.
- [x] **Homework** (not ticked): "Submit" tags in the routine block and the day sheet. No homework list screen.

**Ticked, still to build**
- [ ] **Announcements screen**: full list, read/unread, tap a Home card to open one.
- [ ] **Attendance**: only dummy numbers exist (`attendance` in `src/data/home.ts`, 20 of 21 days). Needs a screen: this month's %, a calendar of present/absent days, past months.
- [ ] **Fees Payment**: what's due, due dates, past receipts. Paying in the app needs the school's payment gateway; start with view-only.
- [ ] **Annual Calendar**: holidays, exams and events by month; mark exam days so they connect to Rankings' term exams.
- [ ] **Bus Location**: the student's bus route, stop and live position. Needs live GPS data from the school or bus operator; ask whether they have it.
- [ ] **Write To school**: a message form to the class teacher or office (subject, message, sent list).
- [x] Apps tab is now a grid (`src/app/(tabs)/apps/index.tsx`) with its own stack. Rankings moved there from the tab bar (`apps/rankings.tsx`); Announcements, Attendance, Write to school, Fees, Calendar and Bus location are placeholder pages in `src/app/(tabs)/apps/`.
- [x] Productivity (now a tab beside Home, `src/app/(tabs)/productivity.tsx`): decided what goes in it (see "Productivity" below).
- [ ] Rankings has no back button now that it opens from Apps (Android back, iOS swipe and tapping Apps again all work). Add one to the green block?
- [ ] Dummy data for each new feature under `src/data/dummy/` with getter functions (as in task 2 above).

**Not ticked (decide later)**
- [ ] Notice Board: probably merge into Announcements.
- [ ] E-Content, Online Class, Online Test: likely not needed, since students study at home without lessons in the app. Confirm with the school.

## Productivity (planned 19 Dec 2026, built 19 Dec)

Purpose: where a student, at home in the evening, plans and does their study. School deadlines are **not** typed in here; they come from Homework/Calendar and show up read-only.
Layout chosen on the canvas https://claude.ai/artifact/T9VvQYncYzooXVPZaCpN9r : layout 1 "Timer first" + D (exam card beside the goal when an exam is within 14 days; otherwise the goal bar and week graph).

**Built** (`src/app/(tabs)/productivity/`, `src/components/productivity/`, `src/features/productivity/`)
- [x] Green focus block: Pomodoro / Stopwatch switch, subject chips, 25:00, Start focus. While a session runs it shows the live time and reopens Focus mode.
- [x] Focus mode (full screen): time, subject, round, progress bar, Pause/Resume, Stop (saves focus of 1 min or more), Hide (Back) keeps it running. Pomodoro 25/5/15, long break after 4 rounds; after a break it waits for "Start round N".
- [x] Timer keeps the right time in the background and across app restarts (worked out from timestamps, saved with AsyncStorage).
- [x] Progress row: no exam near → "45 of 60 min today" + bar + 7-day graph; exam near → brown exam card (days, chapter bar, "11 of 24 chapters ›") beside a goal card. Try both with `simulate` in `src/data/dummy/productivity.ts`.
- [x] (19 Dec, your call) Progress row always shows the goal bar + week graph; the exam card + goal card pair is gone. Exam prep (`productivity/exam-prep.tsx`) now has no way in, and `getNextExam`/`isExamNear` in `src/data/productivity.ts` are unused.
- [x] Week graph and goal bar are in the secondary (earth-brown) colours: today solid `secondary`, past days at 45%, goal bar `secondary` on `secondarySoft`. Today now stands out in Forest too. Update DESIGN.md (brown on Productivity).
- [x] Daily goal: tap the pencil → 30/45/60/90/120 min, saved.
- [x] Tonight's tasks: school items (tick only), own tasks (tap to edit), star, due dates, "N done" folds away; add/edit as a bottom sheet; all saved.
- [x] "Saved 25 min of Maths." line after stopping a session.
- [x] Dummy data `src/data/dummy/productivity.ts` with getters in `src/data/productivity.ts`.

**Still to do**
- [ ] Check Focus mode on a real phone (only the main page was checked, on Expo web; Focus mode, the sheets and dark theme not yet seen).
- [x] Notification when a focus round or break ends (`src/features/productivity/notify.ts`, local only; nothing on web). Screen stays on in Focus mode (`expo-keep-awake`). Needs a new native build before it works on the phone.
- [ ] Android 14+ delivers these at an *approximate* time unless the app has the exact-alarm permission (`SCHEDULE_EXACT_ALARM` in `app.json` → `android.permissions`). Check on the phone how late they arrive; add the permission only if it's noticeably late.
- [x] Edit Pomodoro lengths: tap "25 min focus, then a 5 min break ✎" under the time (saved; a running session keeps its own lengths).
- [ ] **Focus history** page (`productivity/history.tsx`, placeholder): day / week view, minutes per subject, streak.
- [ ] **Exam prep** page (`productivity/exam-prep.tsx`, placeholder): chapter checklist per subject (not started / revised / done); the "11 of 24" count should come from it.
- [ ] "Pack for tomorrow" checklist (decided: on Productivity, folded).
- [ ] Daily study reminder notification ("Study time, 6 pm"); gentle streaks.
- [x] `/impeccable critique productivity` (19 Dec, 25/40): `.impeccable/critique/2026-12-19T12-34-37Z__src-app-tabs-productivity-index-tsx.md`. You chose: fix everything; Undo after Stop.
  - [x] harden pass 1 (F2, F3, F4, F15): alerts + keep-awake; "Ended · saved N min · Undo" after Stop; "Deleted … · Undo" after deleting a task; warning line if the phone can't save. Notices are a bar above the tab bar (`src/components/ui/NoticeBar.tsx`, new `noticeAction` colour in all five palettes).
  - [x] layout (F1, F6, F7): running/paused block is left-aligned with a "Paused" tag, a Pause/Resume/Start button and "Focus mode ›"; Focus mode has a 10dp white (yellow on breaks) progress bar and four round dots; the goal card's number is 32 beside the exam card's 40.
  - [x] clarify (F5, F8, F12, F13, F14): checkbox says "Mark … done", own-task rows say "Edit …" and show a chevron (school rows don't); the star alone marks Important; "25 min focus, then a break" beside the time; "Focus mode ›" on the block; "to Annual exam" (a one-word exam name gets "exam").
  - [x] harden pass 2 (F9, F10, F11): "Later…" pill opens a six-week calendar in the task sheet; Pomodoro lengths sheet (focus 15–50, short 3/5/10, long 10–30); ▶ on every unfinished task with a subject starts focus on it (hidden while a session runs). Choice pills moved to `src/components/ui/ChoiceField.tsx`.
  - [x] polish (light + dark + tablet width on Expo web): chosen subject pill is now inverted like the timer-type switch (it was dark green on dark green in Forest); every text pair ≥4.5:1 in both themes (lowest 4.7:1); unused date helpers removed.
  - [x] ~~Decide: in the dark (Forest) theme the exam card uses Forest's quote colour (#183626), so it looks almost the same as the goal card beside it (only its tan text and bar differ). Keep, or give the exam card its own brown in Forest?~~ Exam card removed.
  - [x] distill the task sheet's pills: 16 → 9 (Subject: 6, no "None"; Due: Today · Tomorrow · Pick a date). Tap a chosen pill again to clear it.
  - [x] "Remove all my tasks" critiqued (23/40) and replaced by "Clear N done" at the end of the open done list (own done tasks deleted, school ones taken off the list; Undo 10 s, merges).
  - [ ] Re-run `/impeccable critique productivity`.
- [ ] `/impeccable document` for the exam card, week graph and notice bar in DESIGN.md.
- [x] Outside review (19 Dec): timer block has a slim pill switch and compact wrapping subject chips, chosen = quiet `onAccentPick` surface (new key, all five palettes) instead of inverted white; timer 60; smaller, fainter pencil. Tasks: "N to do · N done" under the heading, "All done for tonight" with a tick, "+ Add task" at the end of the list (was top-right), "Done (N)" fold. Tab bar: active pill is the pale `accentTint` (was sage `navPill`), all icons stroke 2. Not done: page title 28 (would change every screen's Display), the review's point 6 (cut off).
- [ ] Check the "All done for tonight" and empty states on screen (only the 5-to-do list was seen).

**Left out on purpose**: study-time leaderboards (invites fake timers; Rankings covers results), app blocking / focus lock (unreliable on Android), notes, ambient sounds, full weekly planner.

## Profile critique follow-up (19 Dec 2026, 28/40)

Report: `.impeccable/critique/2026-12-19T14-29-54Z__src-app-tabs-profile-tsx.md`. Your choice: a missing parent keeps "Not added yet" (F2 dropped).

- [x] **layout** (F1, F10): admission number has its own full-width row on the ID card; session joins the school line ("St. Paul's High School, Hajipur. Session 2026–27"); the Phone row is as tall as its neighbours (44dp call button with a 48dp touch target). Checked at 390 and 360 wide, light and dark.
- [ ] **adapt** (F5): card facts row wraps or stacks at large font sizes.
- [ ] **harden** (F4, F7): bus time stored with am/pm in the data; long email breaks only after "@" or "." (it breaks mid-word at 360 wide now).
- [ ] **clarify** (F3, F6, F8, F9): "Forgot it? Ask the school office…" under Current password; name the class teacher; "Phone" → "Home phone"; demo notices labelled the same way.
- [ ] **delight** (F12): long-press admission number or phone to copy.
- [ ] **polish** (F11, optional): visible close for the Settings sheet; final pass.

## Later
- [ ] Verify Home on a real Android device or emulator (no `adb` on this machine yet), including 130% font scale. Needed to finish the design review.
- [ ] Get the school crest as a proper file (SVG or 1024px+ PNG, transparent background).
- [ ] Decide: dark mode, where the crest goes, "Apps" vs "Explore".
- [ ] Add a "Random quotes" setting that switches Home to `getRandomQuote()` (shows the quotes left out of today's minute schedule). The function exists in `src/data/quotes.ts`.
- [ ] Make Coming up / Announcements rows tappable once their feature screens exist.
- [ ] Tablet: side navigation rail instead of the bottom bar.
- [ ] Delete `motivational.md` (quotes now live in `src/data/dummy/quotes.ts`).
- [ ] Check the disputed quote attributions (Aristotle, Franklin "100 ways", Henry Ford).
- [ ] Rename the app from "sparkify" to SPdash in `app.json` when the name is final.
