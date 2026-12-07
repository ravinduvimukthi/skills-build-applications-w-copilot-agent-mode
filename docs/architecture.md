# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier: Keep React routes and the shared API client in the frontend. Route components own rendering and accessible loading, empty, and error states; requests use relative `/api` paths through the Vite proxy.
- Logic tier: Keep API behavior and validation in Express routes/services. Services own business rules and return deliberate 4xx responses for invalid or missing resources rather than exposing cast errors as 500s.
- Data tier: Use Mongoose models for persisted fields, references, required-field validation, and safe defaults. Keep seeding idempotent and preserve unrelated existing records.
- Activity tracking: Validate the request fields and referenced user/team, persist their IDs with the activity type and minutes, and compute `points` and `occurredAt` on the server.
- Team management: Require a name, retain the submitted name and mascot, and default members to an empty array when omitted.
- Leaderboard: Aggregate activity points by team, order highest total first, and return 1-based ranks with the team name and total.
- Workout suggestions: Find the requested user by email and recommend a workout whose focus reflects that user's goal or recent activity, with an explanatory reason; return a deliberate 4xx for an unknown email.

## Implementation order

1. Complete model validation and defaults; run the data contract tests. Preserve the currently passing seed/idempotency behavior.
2. Implement the API service behavior against the existing contracts—activity and team operations, leaderboard aggregation, then user-specific workout suggestions; run the API contract tests.
3. Replace the presentation placeholders with API-backed route content and accessible loading, empty, and error states; run the frontend contract tests.
4. Run both build commands after the tier-specific tests pass. Keep the existing tier boundaries and ports; authentication remains out of scope.

## Test plan

Baseline results from the current test run:

- Backend command: `npm test --prefix octofit-tracker/backend` — 8 failed, 1 passed (9 total), comprising the data- and API-contract results below.
- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — 4 failed, 1 passed. The failing model-contract cases cover User `name`, `email`, and `fitnessGoal`; Team `name`, `mascot`, and default `members`; Activity `user`, `team`, `type`, `minutes`, `points`, and `occurredAt`; and Workout `focus`, `minutes`, and `difficulty`. The seed/idempotency test passes, including retention of unrelated records. Acceptance: all five tests pass without regressing seed behavior.
- API command: `npm run test:api --prefix octofit-tracker/backend` — 4 failed. Activity and team invalid-input requests receive `501` instead of `400`; the leaderboard is empty; workout suggestions do not match the user's goal/activity. Acceptance: all four tests pass, including invalid/missing-reference 4xx responses, valid creation/listing, ranked totals, and user-matched suggestions.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — 15 failed. Failures cover API content and the workout request for a specific user, plus loading, empty, and accessible API-error states on all four routes. Acceptance: all 15 tests pass.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — not run in the baseline. Acceptance: TypeScript check succeeds.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — not run in the baseline. Acceptance: TypeScript check and Vite production build succeed.
