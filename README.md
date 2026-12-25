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

Open http://localhost:3000. Without Firebase settings the app starts with a small
made-up checklist and keeps everything in that browser.

## Connect Firebase

1. Create a Firebase project with a web app, a Firestore database (production
   mode) and the Google sign-in method.
2. Copy `.env.example` to `.env.local` and fill it in from the `firebaseConfig`
   block of the web app.
3. Publish the rules and the app:

   ```sh
   npx firebase-tools login
   npm run build
   npx firebase-tools deploy --project <project-id>
   ```

4. In the Firebase console, open Firestore and create a collection `admins` with
   one empty document per admin. The document ID is the admin's Google email
   address in lower case.
5. Open the app, go to Settings, sign in, and import the SOP from Excel.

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

| Firestore document                   | Holds                                  | Who can write      |
| ------------------------------------ | -------------------------------------- | ------------------ |
| `catalog/main`                       | Regions and services                   | Admins             |
| `sops/{region}__{service}`           | Positions, timeline and tasks          | Admins             |
| `runs/{region}__{service}__{week}`   | Ticks and the current timeline         | Anyone             |
| `admins/{email}`                     | Who is an admin                        | Firebase console   |

- Ticks belong to an ISO week in Jakarta time, so every Monday starts unchecked.
- Volunteers do not sign in. Anyone who has the link can read the checklist, tick
  tasks, and choose the SC view.
- Ticks made offline are sent when the connection returns.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run test:rules   # Firestore rules, needs Java 21 or newer
```
