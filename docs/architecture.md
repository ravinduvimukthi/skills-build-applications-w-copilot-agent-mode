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


- Presentation tier decision: The React 19 frontend owns the user interface, page routing, user interactions, and rendering. Route components and the shared API client belong in `octofit-tracker/frontend/src`; components use that client for all backend requests via relative `/api` paths through the Vite proxy, not direct Express URLs. Each route displays accessible loading, empty, success, and error states. React Router handles navigation and Bootstrap provides responsive styling. The Express backend owns API behavior, validation, and business rules, while persistence belongs to the backend data tier; keep business logic and database access out of the frontend.
- Data tier decision: MongoDB is the persistence layer, accessed through Mongoose models in octofit-tracker/backend/src/models. Define schemas with required-field validation, appropriate references, and safe defaults. Keep seed data in octofit-tracker/backend/src/scripts/seed.ts and make seeding idempotent without deleting unrelated existing records.
- Activity tracking approach: The backend activity service validates the submitted userId, teamId, activity type, and minutes. Verify that the referenced user and team exist and that their IDs are valid before creating an activity. Store the user and team references, type, and minutes, and calculate points and occurredAt on the server. Return a deliberate 4xx response for invalid input or missing references instead of a 500 error.
- Team management approach: Validate that each team has a non-empty name, preserve the submitted name and mascot, and store member references as an array. Return HTTP 400 when the name is missing and ensure GET and POST team endpoints return the expected team data.
- Leaderboard approach: Calculate each team's total points from its activities, sort teams by total points in descending order, and return each team's name, totalPoints, and 1-based rank. Return an empty leaderboard when no qualifying activity records exist.
- Workout suggestions approach: Find the seeded user by the email in the route parameter, use that user's fitness goal and recent activity patterns to select relevant workouts, and include a reason explaining the recommendation. Return a deliberate 4xx response for an unknown email.

## Implementation order

1. Complete model validation and defaults; run the data contract tests. Preserve the currently passing seed/idempotency behavior.
2. Implement the API service behavior against the existing contracts—activity and team operations, leaderboard aggregation, then user-specific workout suggestions; run the API contract tests.
3. Replace the presentation placeholders with API-backed route content and accessible loading, empty, and error states; run the frontend contract tests.
4. Run both build commands after the tier-specific tests pass. Keep the existing tier boundaries and ports; authentication remains out of scope.
- Logic tier decision: The Express and TypeScript backend owns API routes, request validation, business logic, and service operations. Keep backend code in octofit-tracker/backend/src, expose API endpoints on port 8000, and return deliberate 4xx responses for invalid input or missing resources instead of exposing database errors as 500 responses.

## Test plan

Baseline results from the current test run:

- Backend command: `npm test --prefix octofit-tracker/backend` — 8 failed, 1 passed (9 total), comprising the data- and API-contract results below.
- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — 4 failed, 1 passed. The failing model-contract cases cover User `name`, `email`, and `fitnessGoal`; Team `name`, `mascot`, and default `members`; Activity `user`, `team`, `type`, `minutes`, `points`, and `occurredAt`; and Workout `focus`, `minutes`, and `difficulty`. The seed/idempotency test passes, including retention of unrelated records. Acceptance: all five tests pass without regressing seed behavior.
- API command: `npm run test:api --prefix octofit-tracker/backend` — 4 failed. Activity and team invalid-input requests receive `501` instead of `400`; the leaderboard is empty; workout suggestions do not match the user's goal/activity. Acceptance: all four tests pass, including invalid/missing-reference 4xx responses, valid creation/listing, ranked totals, and user-matched suggestions.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — 15 failed. Failures cover API content and the workout request for a specific user, plus loading, empty, and accessible API-error states on all four routes. Acceptance: all 15 tests pass.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — not run in the baseline. Acceptance: TypeScript check succeeds.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — not run in the baseline. Acceptance: TypeScript check and Vite production build succeed.

Final verification results:

- Data-tier: `npm run test:data --prefix octofit-tracker/backend` — 5 passed.
- API: `npm run test:api --prefix octofit-tracker/backend` — 4 passed.
- Frontend: `npm test --prefix octofit-tracker/frontend` — 15 passed.
- Backend build: `npm run build --prefix octofit-tracker/backend` — passed.
- Frontend build: `npm run build --prefix octofit-tracker/frontend` — passed.
