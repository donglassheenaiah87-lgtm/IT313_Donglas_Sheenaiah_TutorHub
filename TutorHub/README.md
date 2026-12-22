# TutorHub

**TutorHub** is a React Native mobile application built with Expo, TypeScript, and Supabase that lets Villanueva Campus students sign in, browse and search peer tutoring sessions, detect schedule conflicts, book spots, check in within 200 meters of the room, set local reminders, and manage their profile.

## Screenshots

> Add screenshots from your Android phone or emulator before submission (at least 4 screens required: e.g. Login, Sessions, Session Details, Book Session modal, My Bookings, Profile / Dark Mode).

| Login | Sessions | Session Details | Book Session |
| --- | --- | --- | --- |
| _TODO: add screenshot_ | _TODO: add screenshot_ | _TODO: add screenshot_ | _TODO: add screenshot_ |

## Features (User Point of View)

- **Accounts (Supabase Auth):** Register with email/password confirmation, log in, log out, friendly validation and error messages, and automatic session restoration on app restart.
- **Browse, Search & Filter:** Browse peer tutoring sessions in a pull-to-refresh list, search case-insensitively by subject or tutor, filter by category (`All`, `Programming`, `Math`, `Science`, `Languages`, `Business`), and clear filters in one tap.
- **Session Details & Booking:** View full tutor, schedule, room, and seat details, then book through a modal form validating a 10-digit student ID and a topic of at least 5 characters.
- **Schedule Conflict Check (F21):** Before booking, overlapping sessions on the same day trigger a warning banner showing the conflicting session and time, switch the button label to **Book anyway**, and mark affected sessions on the list with a **Conflict** badge. Touching end/start times do not conflict.
- **My Bookings & RLS:** View and cancel only your own bookings (enforced in Supabase via Row Level Security `auth.uid() = user_id`), with a live count badge on the Bookings tab.
- **Location Check-In (200 m):** Confirm attendance using device GPS and a haversine distance calculation; check-in succeeds only within 200 meters of the tutoring room and updates `checked_in` in Supabase.
- **Local Reminders:** Schedule a local notification naming the subject and room (5-second delay for easy testing), or tap again to cancel it.
- **Profile Photo:** Pick from the photo library or take a photo with the camera (square crop), with granted, denied, and blocked (`Open Settings`) permission handling.
- **Dark Mode (F22 Enhancement):** Toggle between light and dark themes from the Profile tab with `ThemeContext`, persisted across restarts via AsyncStorage.

## Technologies Used

| Technology | Purpose |
| --- | --- |
| Expo (SDK 58) & React Native 0.88 | Cross-platform Android mobile runtime and tooling |
| TypeScript (strict mode, no `any`) | Static type safety across screens, services, hooks, and navigation |
| React Navigation 7 (native stack + bottom tabs) | Root Auth/App switching, tabs, details screen, and modal booking form |
| Zustand (+ `persist`) | Shared filter state (`tutorhub:filter:v1`) and profile photo/reminder IDs (`tutorhub:profile:v1`) |
| TanStack Query | Server state caching, loading/error/empty states, pull-to-refresh, and mutation invalidation |
| Supabase (`@supabase/supabase-js`) | PostgreSQL database, Row Level Security (RLS), and email/password authentication |
| AsyncStorage | Local persistence for auth sessions, Zustand stores, and Dark Mode preference |
| `expo-image-picker` | Photo library and camera capture with square crop |
| `expo-location` | Foreground GPS coordinates for 200 m check-in |
| `expo-notifications` | Local tutoring session reminders |
| `@expo/vector-icons` (`Ionicons`) | Consistent iconography styled with `StyleSheet.create` (no UI kits) |
| Jest, `jest-expo`, React Native Testing Library | Unit, component, and mocked screen testing |
| EAS Build | Cloud Android APK generation (`preview` profile) |

## Folder Structure

```text
TutorHub/
├── App.tsx                       # Providers (QueryClient, Theme, Auth, ErrorBoundary) + RootNavigator
├── app.json                      # App identity, icon, adaptive icon, splash screen, permissions
├── eas.json                      # EAS Build profiles (development, preview APK, production)
├── jest.config.js                # Jest config with jest-expo preset and @/ moduleNameMapper
├── jest.setup.js                 # AsyncStorage and @expo/vector-icons mocks
├── tsconfig.json                 # Strict TypeScript config with @/* path alias
├── .env.example                  # Required EXPO_PUBLIC_ Supabase environment variable template
├── supabase/
│   └── schema.sql                # Tables, RLS policies, and 8 starter tutoring sessions
├── assets/                       # Custom TutorHub icon, adaptive icons, splash screen, favicon
└── src/
    ├── __tests__/                # Unit, component, and mocked screen tests
    ├── components/               # SessionCard, FilterChip, FormField, PrimaryButton, StatusView, ErrorBoundary
    ├── context/                  # AuthContext.tsx (useAuth), ThemeContext.tsx (useTheme)
    ├── data/                     # Starter fixture data for tests/seed reference only
    ├── hooks/                    # useSessions, useBookings, useBookSession, useCancelBooking, useCheckInBooking
    ├── navigation/               # RootNavigator, AuthStack, AppTabs, types.ts
    ├── screens/                  # Splash, Login, Register, Sessions, SessionDetails, BookSession, MyBookings, Profile
    ├── services/                 # supabase.ts, sessionsApi.ts, bookingsApi.ts, authApi.ts, device.ts
    ├── store/                    # useFilterStore.ts, useProfileStore.ts
    ├── theme/                    # colors.ts (light and dark palettes)
    ├── types/                    # tutoring.ts (TutorSession, Booking, Category, Day)
    └── utils/                    # filterSessions.ts, hasConflict.ts, distance.ts, format.ts
```

## Navigation Structure

This project uses **React Navigation 7** (native stack + bottom tabs):

```text
RootNavigator
├── SplashScreen          (shown while AuthContext restores session & ThemeContext loads)
├── AuthStack             (when signed out)
│   ├── Login
│   └── Register
└── AppStack              (when signed in)
    ├── Tabs (AppTabs)
    │   ├── Sessions      (header: "TutorHub")
    │   ├── MyBookings    (header: "My Bookings", live badge hidden at 0)
    │   └── Profile       (header: "Profile")
    ├── SessionDetails    (params: { sessionId: number }, title = session subject)
    └── BookSession       (params: { sessionId: number }, modal presentation)
```

Only `sessionId` is passed in route params—never whole session objects—and switching between Auth and App stacks is driven strictly by `AuthContext` state.

## State Management

- **Server state (`TanStack Query`):** Tutoring sessions (`['sessions']`, 5-minute `staleTime`) and bookings (`['bookings']`, 1-minute `staleTime`). Mutations (`useBookSession`, `useCancelBooking`, `useCheckInBooking`) invalidate `['bookings']` automatically so the tab badge, cards, and My Bookings stay in sync.
- **Auth session (`AuthContext`):** Shares Supabase `session`, `loading`, and `isConfigured` via a guarded `useAuth()` hook that throws if used outside `AuthProvider`.
- **Shared client state (`Zustand` + `AsyncStorage`):**
  - `useFilterStore` (`tutorhub:filter:v1`): `searchQuery` and `selectedCategory`, read strictly through selectors.
  - `useProfileStore` (`tutorhub:profile:v1`): `photoUri` and scheduled `reminderIds`.
- **Theme preference (`ThemeContext` + `AsyncStorage`):** `mode` (`'light' | 'dark'`) persisted under `tutorhub:theme:v1`.

## Database & Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run the contents of [`supabase/schema.sql`](supabase/schema.sql).
   - Creates `sessions` and `bookings` with primary keys, foreign keys, and `unique (user_id, session_id)`.
   - Enables RLS on both tables.
   - Adds public read policy on `sessions` and **four ownership-based policies** (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) on `bookings` using `auth.uid() = user_id`.
   - Inserts the 8 starter tutoring sessions (with **Data Structures** and **Calculus 1** overlapping on Monday afternoon to test F21).
3. **Important:** Replace the `lat`/`lng` values in `sessions` with the actual Villanueva Campus tutoring-room coordinates (or a test point near your phone) before verifying 200 m check-in. The starter SQL coordinates come from the assignment PDF and have not been independently verified as exact campus building coordinates.
4. In Supabase **Authentication → Providers → Email**, decide whether email confirmation should be enabled (or disable it during local class testing).
5. Copy your Project URL and **anon / public** key (never commit the `service_role` key).

## Environment Variables & Running Locally

```bash
cd TutorHub
npm install
cp .env.example .env
```

Fill in `.env` (already ignored by `.gitignore`):

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
```

Start the app:

```bash
npx expo start
```

### Demo Account

> Create two accounts directly inside the app's **Register** screen (or Supabase Dashboard) to verify Row Level Security isolation between users. Do **not** commit real passwords to GitHub.

- Account 1: _register via app (e.g. `student1@example.com`)_
- Account 2: _register via app (e.g. `student2@example.com`)_

## Running Type Checks & Tests

```bash
npx tsc --noEmit
npm test
```

Included test suites (`src/__tests__/`):
- `filterSessions.test.ts` — all sessions, case-insensitive subject & tutor search, combined category + query, empty result.
- `hasConflict.test.ts` — overlap on same day, touching times (no conflict), different day, empty list.
- `distance.test.ts` — identical coordinates (0 m), short distance inside 200 m, distance outside 200 m.
- `SessionCard.test.tsx` — card rendering, `Booked` badge & `onPress`, `Conflict` badge.
- `SessionsScreen.test.tsx` — mocked service data load + empty search message, error state + `Retry` recovery.

## Schedule Conflict Rule (F21) & Enhancement (F22)

- **Pure function:** `hasConflict(candidate, bookedSessions)` in `src/utils/hasConflict.ts` converts `"HH:MM"` times to minutes since midnight, skips the candidate session itself and different days, and checks `candidateStart < bookedEnd && candidateEnd > bookedStart`. Back-to-back sessions like `13:00–14:30` and `14:30–16:00` return `null` (no conflict).
- **UI integration:** Shows a **Conflict** badge on affected `SessionCard` items in the Sessions list, displays a warning banner naming the conflicting session and schedule in `SessionDetailsScreen` and `BookSessionScreen`, and switches the submit button to **Book anyway**.
- **F22 Enhancement — Dark Mode:** `ThemeContext` provides light and dark color palettes (`src/theme/colors.ts`) applied consistently across every screen, header, bottom tab bar, card, form input, and modal. Toggled via a Switch on the Profile tab and persisted in `AsyncStorage`.

## Debugging Story (Reproduce · Locate · Explain · Fix)

- **Reproduce:** After installing packages on Expo SDK 58 with TypeScript 6 and `@testing-library/react-native` v14, running `npx tsc --noEmit` failed with `Cannot find name 'describe'/'it'/'expect'`, and `npm test` failed with `Cannot find module 'expo-asset'` plus `` `render` function has not been called `` in `SessionCard.test.tsx`.
- **Locate:** Inspected `tsconfig.json`, `jest.setup.js`, and `node_modules/@testing-library/react-native/dist/render.d.ts`.
- **Explain:**
  1. TypeScript 6.0 defaults `compilerOptions.types` to empty unless test runner globals are explicitly listed.
  2. `@expo/vector-icons` transitively imports `expo-font` → `expo-asset`, which isn't installed standalone or mocked in the Jest environment.
  3. `@testing-library/react-native` v14 changed `render()` to return a `Promise` (async API), so querying `screen` synchronously before awaiting `render()` ran before mounting finished.
  4. `FlatList`'s `ListFooterComponent` in `MyBookingsScreen.tsx` rejected `null` under strict types (requires `undefined`).
- **Fix:** Added `"types": ["jest"]` in `tsconfig.json`, mocked `@expo/vector-icons` in `jest.setup.js`, updated `SessionCard.test.tsx` and `SessionsScreen.test.tsx` to `await render(...)` / `await fireEvent...`, and returned `undefined` instead of `null` for `ListFooterComponent`. Re-ran `npx tsc --noEmit` and `npm test` to verify zero errors and all tests passing.

## EAS Preview APK Build

Android package: `com.donglas.tutorhub`

```bash
npm install --global eas-cli
eas login
eas build:configure
eas build --platform android --profile preview
```

Before building, configure `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in your EAS environment variables (or in the `preview.env` block of `eas.json` locally without committing real secrets).

- **Preview Build Link:** _TODO: add your EAS build link or installed-app screenshot after running `eas build --platform android --profile preview`._
