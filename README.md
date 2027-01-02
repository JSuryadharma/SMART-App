# SMART

Service Ministry Assignment & Responsibility Tracker: a phone-first checklist for
church service teams. Pick a region and service, view the list as your position,
and tick tasks off. The service coordinator (SC) sees every position live and
moves the timeline for everyone.

Built with Next.js as a static export, on Firebase Hosting and Firestore. It has
no server, so it fits the free Spark plan.

## Run it

```sh
npm install
npm run dev
```

Open http://localhost:3000. In development the app starts with a small made-up
checklist and keeps everything in that browser.

## Put it online

The app lives at https://gms-smart-app.web.app, a Hosting site in the Firebase
project `smart-app-6f2f5`. The project is set in `.env.production` and
`.firebaserc`, the site in `firebase.json`. In the Firebase
console it needs a Firestore database (production mode).

1. Publish the app and the Firestore rules:

   ```sh
   npx firebase-tools@15 login
   npm run deploy
   ```

2. Open the app, go to Settings, and import the SOP from Excel.

To run `npm run dev` against a Firebase project instead of sample data, copy
`.env.example` to `.env.local` and fill it in.

## Excel layout

One worksheet is one checklist.

- Row 1: position names from column B on. A position called `SC` becomes the
  service coordinator.
- Column A: the timeline, top to bottom. Text in brackets at the end becomes the
  detail line.
- Other cells: numbered tasks (`1. …`, `2. …`), one per line.
- A cell merged across all positions is a task for everyone.
- A row with nothing in column A, such as `D-DAY`, is a heading.

Importing again replaces the checklist. Tasks that did not change keep their
ticks.

## How it works

| Firestore document                 | Holds                          |
| ---------------------------------- | ------------------------------ |
| `catalog/main`                     | Regions and services           |
| `sops/{region}__{service}`         | Positions, timeline and tasks  |
| `runs/{region}__{service}__{week}` | Ticks and the current timeline |
| `versions/{region}__{service}__{week}` | SOP as it was up to that week |

- Ticks belong to a week that runs from Tuesday to Monday in Jakarta time, so the
  checklist starts unchecked every Tuesday at 00:00. Nothing is erased: earlier
  weeks stay stored, and the last 26 can be opened under "Past weeks".
- The first edit of an SOP in a week saves the version before it, so past weeks
  keep showing the tasks they were run with.
- There is no login. Anyone who has the link can read the checklist, tick tasks,
  choose the SC view, and change the SOP in Settings. Keep the Excel file: it is
  the backup if someone changes the SOP by mistake.
- Ticks made offline are sent when the connection returns.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run test:rules   # Firestore rules, needs Java 21 or newer
```
