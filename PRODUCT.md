# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

Students of St. Paul's High School, Hajipur. They open the app on their own Android phones (small, regular and large; tablets where practical) to find out what matters today: classes, notices, homework, tests, attendance. They also use it to reach individual school services such as fees, results and the school bus. Parents, teachers and admins are not the target audience.

## Product Purpose

A student companion app for St. Paul's High School that feels like a well-designed student app rather than a traditional school ERP. It brings school information and utilities into one calm, predictable place. Success means students can see what they need today at a glance, can reach any major feature within two taps of Home, and find the app motivating rather than administrative.

## Positioning

It is the school's own student app and carries St. Paul's identity. Most school ERPs list every feature with equal weight on a crowded dashboard. This app puts today's information first, keeps academic standing on its own encouraging Rankings tab, and gathers all utilities into one searchable launcher.

## Operating Context

- Students use it day to day on Android phones, often to check something quickly. Expo Web is for previews only; real validation happens on Android devices and emulators.
- It replaces an existing school app, whose current screens include a home dashboard (Communication, Academics and Add-ons groups), Attendance, Student profile, Announcements and Bus location.
- Notifications should deep-link to the relevant feature once they are implemented.

## Capabilities and Constraints

**Navigation (decided):** four persistent bottom tabs.
1. **Home:** a daily companion screen. In order: a greeting by time of day with the student's name, avatar and notifications; a daily motivational quote with its author; general information (the date, today's timetable, upcoming events and important notices); reminders (attendance summary, upcoming tests, homework due); and recent announcements. The quote should stand out without dominating the screen. Home should not become a dense dashboard.
2. **Rankings:** overall, test-wise and subject-wise ranks, rank history, and test details (marks out of total, rank, date, number of students ranked, last updated). The student's own result comes first, then the leaderboard around it.
3. **Apps / Explore:** a searchable, categorised launcher for features. It is a real destination, not a "More" page. Structure: search, pinned apps (initially Attendance, Homework, Results and Timetable), category groups, then the full grid.
   - Academics: Homework, Results/Marks, E-content, Online Tests, Online Classes
   - School life: Calendar, Announcements, Events
   - Services: Fees, Bus Tracking/Transport, Write to School
   - Personal: Attendance and profile-related tools
4. **Profile:** student details, class and roll number, personal and guardian information, contact details, password and account settings, grouped into sections rather than one long form.

**Feature screens** open full-screen with a predictable header, a page title and back navigation, never as modals. They don't need the bottom bar. Navigation state is preserved, so returning from a feature does not reset Home. The Android back button must work correctly throughout.

**Stack:** Expo, React Native, TypeScript, Tamagui and Expo Router, all already in the repo. Reanimated is a candidate for motion, not a requirement.

**Data:** prototypes use clearly fictional sample data, kept separate from UI components so it can later be replaced by API data. Nothing may suggest that sample data is real school results.

**Open decisions:**
- "Apps" or "Explore" as the tab label
- Home content density and final wireframe
- Rankings hierarchy, chart choices and ranking scope
- App icon design and category layout
- Specifications for each utility screen
- Folder architecture
- Backend/API and data contracts
- Which features are actually available to students in the real school system
- Whether pinning or customising apps is added (not needed for the first prototype)

## Brand Commitments

- **Name:** **SPdash** is the app's working name and may change later. It serves St. Paul's High School, Hajipur. The repo and `app.json` still use the old placeholder "sparkify".
- **Logo:** the school's existing logo and institutional identity must be kept. School crest green is `#235111`. **The logo file is still missing**; the user will add it to `assets/`.
- **Binding visual direction (set by the user; DESIGN.md will expand it):** "Forest & Earth", combining Material 3 usability with editorial typography and hierarchy, on light, warm cream surfaces. Animation is moderate. The school's crest colours support the identity without taking over the interface. The full token list is in `st_pauls_ui_ux_brief_for_claude.md`.
- **Voice:** approachable, clear and motivating, never childish, overly decorative or generic.

## Evidence on Hand

- `st_pauls_ui_ux_brief_for_claude.md`: the design brief. The top half is the current direction; the older summary at the bottom is background on the existing app's screens only.
- No logo file yet (pending from the user).
- No real student data, testimonials or school records. Never invent them or present them as real.

## Product Principles

1. **Today first.** Put what a student needs to know today above everything else, and don't give every item equal weight.
2. **Predictable over clever.** Familiar Material/Android navigation, consistent headers and back behaviour, and every major feature within two taps of Home.
3. **Encourage, never shame.** Rankings and performance views motivate improvement. No humiliating language, aggressive competition visuals or unnecessary exposure of other students.
4. **Calm and purposeful.** Use colour, decoration and motion only where they help understanding. Not everything needs a card.
5. **One consistent system.** Shared tokens and reusable components rather than styling each screen separately.

## Accessibility & Inclusion

- Touch targets at least 48 × 48 dp.
- Supports system font scaling; avoids fixed heights.
- Sufficient contrast. Status is never shown by colour alone.
- Handles safe areas, system bars and the keyboard correctly.
- Empty, loading, error and populated states are all designed.
