# SITizen: Student Success App (working prototype)

The SITizen front end from `SIT-Canvas/apps/student-success`, now running on a real back end:

```
React + TypeScript (Vite)  ──/api──▶  Spring Boot 4 (Java 21)  ──JDBC──▶  Neon Postgres (schema "sitizen")
frontend/                              backend/                            Flyway migrations + seed data
```

The UI is unchanged. It still uses only SIT Canvas components and tokens, loaded from the SIT-Canvas folder next
to this one. 13 of the 14 screens render pixel-identical to the original mock-up. Home differs only in text
anti-aliasing on one line. What is new: the data comes from the database, and what the student does is **saved**.
Bookings, renewals, the module plan, saved events, checklist ticks, appointments and IWSP choices are all still
there after a reload.

All data is still invented sample data, on a fixed demo date (Thu 18 Feb 2027, 11:42 am, Trimester 2 Week 6).
Nothing is connected to IN4SIT, xSiTe or other SIT systems.

## The problems it tackles

| Pain point | What the prototype does (and saves) |
|---|---|
| Module registration ("bidding") is first come, first served, and clashes show up too late | Module planner: prerequisites, clashes, credit limit, places left, ranked backups. The plan is saved, and a reminder is set for 15 minutes before the window opens |
| DiCE progress is scattered | Graduation progress: unlock steps, 13 micro-modules and the due date in one view |
| Hidden graduation blockers | First-trimester must-dos, with consequences in plain words. Ticks are saved |
| Aid is hard to find and track | Aid finder (answers stay on the device), plus the application stage and its named owner |
| Support handoffs | Every option names a person. Appointments are saved. Counsellor bookings are always private |
| "What should I do next?" | **Your next step** on Home is now worked out by the API: the open item due soonest (IWSP → GIRO → DiCE) |

## Run it on your computer

You need **JDK 21**, **Maven 3.9+** and **Node 22.12+**. If you use IntelliJ IDEA, it has Maven built in: open
`backend/pom.xml` as a project.

**1. Database credentials.** `backend/.env` holds your Neon connection and is git-ignored. To set it up on another
machine, copy `backend/.env.example` to `backend/.env` and fill it in.

**2. Start the API** (port 8080):

```
cd backend
mvn spring-boot:run
```

On first start, Flyway creates the `sitizen` schema in Neon and loads the sample data. It touches nothing else
in the database. Neon may take a few seconds to wake up the first time.

**3. Start the front end** (port 5173), in a second terminal:

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Narrow the window, or open it on your phone on the same Wi-Fi with
`npm run dev -- --host`, to see the phone layout.

**Reset the demo** (undo every booking, plan and tick), in PowerShell while the API is running:

```
Invoke-RestMethod -Method Post http://localhost:8080/api/demo/reset
```

To turn this off, set `app.demo.allow-reset: false` in `backend/src/main/resources/application.yml`.

## Checks

```
cd frontend
npm run typecheck   # strict TypeScript, including the SIT Canvas sources
npm test            # every screen in light and dark from recorded API responses: one h1, unique ids,
                    # alt text, Focus Mark rules, both navs, no literal colours; plus data checks
npm run build       # production build in frontend/dist
```

## How it is built

| Part | Where | Notes |
|---|---|---|
| Screens | `frontend/src/screens/` | Copied from the mock-up. Small edits only where an action now saves: Home (next step), Library (renewals), IWSP, Get help, Module planner (reminder) |
| API client | `frontend/src/api.ts` | `loadAll()` fetches every endpoint once. The old `api.*` functions keep their names and shapes, so the screens did not change |
| Store | `frontend/src/store.tsx` | Each action shows at once and saves in the background. If the server refuses (for example, the room was just taken), the change is undone and a toast explains why |
| SIT Canvas | `../SIT-Canvas/SIT-Canvas` | Not copied. Aliased in `vite.config.ts`. Set `SIT_CANVAS_DIR` if it lives elsewhere |
| REST API | `backend/.../web/StudentController.java` | One GET per thing the app shows, and one call per action |
| Rules | `backend/.../data/StudentActions.java` | Checked on the server too: no double booking, no overlapping bookings, renewal limits, valid plans, at most 3 IWSP preferences |
| Next step | `backend/.../data/NextStepService.java` | Picks the open item due soonest |
| Schema and seed | `backend/src/main/resources/db/migration/` | `V1__schema.sql`: 36 tables, each labelled with the SIT system that would own it. `V2__seed.sql`: the mock-up's sample data |
| Demo settings | `application.yml` → `app.demo` | Sample student, fixed clock, trimester week |

### API

`GET /api/` + `meta`, `me`, `timetable`, `exams`, `deadlines`, `requirements`, `dice`, `registration`,
`offerings`, `module-plan`, `library`, `facilities`, `bookings`, `requests`, `support/options`,
`support/cases`, `appointments`, `aid/schemes`, `aid/application`, `onboarding`, `onboarding/ticks`, `events`,
`saved-events`, `iwsp`, `busyness`, `programmes`, `next-step`

Actions: `POST /bookings`, `DELETE /bookings/{id}`, `POST /library/loans/{id}/renew`, `PUT /module-plan`,
`PUT|DELETE /saved-events/{id}`, `PUT|DELETE /onboarding/{id}/tick`, `POST /appointments`,
`POST /iwsp/preferences`, `POST /reminders`, `POST /demo/reset`. Errors come back as RFC 9457 problem details,
with a `detail` message written for the student.

## Not done yet

- **React Native.** The front end is still React for the web, as agreed for now. SIT Canvas is a web (HTML/CSS)
  library, so React Native needs either an Expo shell around these screens or a native port of SIT Canvas.
- **Sign-in.** Everyone is the demo student (`app.demo.student-id`). SIT SSO would replace `me()` in
  `StudentController`, and nothing else needs to change.
- **SITizen Companion** ("Ask or tell SITizen") was left out on purpose.
- **Real SIT systems.** Each read in `StudentData.java` is the seam where an IN4SIT, xSiTe, library or booking
  integration would go.
- **Automated back-end tests in the repo.** The API logic was exercised against a real Postgres while it was
  built, but there is no JUnit suite yet.
- As with the original: no screen-reader pass by a person, and no testing on physical phones.
