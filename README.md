# Playwright BDD template

A standalone TypeScript starter based on a fixtures-and-page-objects architecture.
Includes hand-written Gherkin, CSV test data, reusable UI components, validated
environment settings, logging and HTML/JUnit reports.

No database, data seeding, feature templates, project-specific authentication or
feature-file generator is included.

## Quick start (PowerShell)

Requires Node.js 22.18+ (Node.js 24 LTS recommended) and npm.

```powershell
Set-Location 'C:\path\to\playwright-bdd-template'
npm ci
npx playwright install chromium
Copy-Item .env.example .env
npm run typecheck
npm test
```

The example runs against BBC Home at `https://www.bbc.co.uk/` and requires
internet access. It navigates to the base URL, then retrieves the first promo
headline, checks that it is non-empty, logs it and attaches it to the test report.
The headline text is not hard-coded because BBC stories change throughout the day.
The local demo server is disabled by default.

If your organisation uses a private npm feed, it must provide or proxy the public
packages listed in `package.json`. Alternatively use an organisation-approved
public registry. If certificate trust fails, configure your approved CA using
`NODE_EXTRA_CA_CERTS` or use Node's supported system CA option; do not disable TLS
verification.

## Structure

```text
api/
  features/                      API Gherkin scenarios
  steps/                         API step definitions
ui/
  features/                      UI Gherkin scenarios
  steps/                         UI step definitions
  pages/
    pom.page.ts                  BBC Home page object and promo headline
    sign-in.page.ts              Local sign-in page object
    components/
      componentPom.page.ts       Reusable BBC header component
      cookies.comp.ts            Cookie consent actions
data/
  data.csv                       Static sample records, selected by id
  data.ts                        CSV parsing, schema and validation
  demo.html                      Local demo application (removable)
  sign-in.html                   Local sign-in and result page template
  data.json                      Registered demo users (test credentials only)
  users.ts                       Validated demo user loading
setup/
  cookies.setup.ts               Accept cookies and save browser state
fixtures/
  test.fixture.ts                Pages, data, logger and isolated scenario state
lib/
  env.lib.ts                     Load .env and validate settings
  logger.lib.ts                  Contextual debug/info/warn/error logging
utils/
  commands.ts                    Shared helpers
  demo-server.ts                 Local demo server (removable)
.env.example
.gitignore
package.json
package-lock.json
playwright.config.ts
tsconfig.json
```

## How the layers work

`features -> steps -> fixtures -> ui/pages/components`

- API and UI features and steps live in their respective `api/` and `ui/`
  directories. Each project discovers its own features and step definitions.
- Features describe behaviour. Edit and commit `.feature` files directly.
- Steps bind Gherkin text using `createBdd(test)`. Import `test` from the custom
  fixture, not from `@playwright/test`, so page/data fixtures are available.
- Fixtures construct page objects and provide fresh scenario state for every
  scenario, including parallel runs.
- Page objects own locators and user actions. Compose reusable component objects
  with Zod. Empty files, invalid rows, duplicate ids and missing ids fail explicitly.
- Logging supports `DEBUG=true`. Do not log passwords, tokens or sensitive test
  records. Logs are written to the console and captured in Playwright results.

**BDD compilation is not feature generation:** `bddgen` compiles the existing
Gherkin into disposable Playwright tests in `.features-gen`. This is required by
`playwright-bdd`. It never creates or rewrites your `.feature` files. Generated
tests, reports and results are gitignored.

## Commands

| Command | Purpose |
| --- | --- |
| `npm test` | Compile BDD and run UI and API projects headless |
| `npm run test:headed` | Run with a visible browser |
| `npm run test:ui` | Open Playwright UI |
| `npm run test:debug` | Run with Playwright Inspector |
| `npm run test:list` | Compile BDD and list scenarios without a browser |
| `npm run typecheck` | Check TypeScript types |
| `npm run bdd` | Compile existing features only |
| `npm run report` | Open the last HTML report |
| `npm run demo` | Start the demo manually (stop before running tests) |

Pass Playwright options after `--`:

```powershell
npm test -- --grep "@smoke"
npm test -- --project=ui --workers=1
npm test -- --project=api --workers=1
```

Reports are written to `playwright-report` and `test-results/results.xml`.
Screenshots, video and traces are retained on failure under `test-results`.
The HTML report can contain sensitive UI data; treat it accordingly.

## Cookie setup dependency

The `setup` project opens BBC Home in a clean browser context, accepts cookies
using `CookiesComponent`, and saves cookies and local storage to
`.playwright/cookie-state.json`. It verifies the saved state in a fresh context.
The `ui` project depends on `setup` and loads that file for every browser test
context, so scenarios do not need their own cookie-acceptance steps.

```powershell
npm test -- --project=ui
```

The dependency runs automatically before UI tests. A setup failure prevents
dependent tests from running. The state is refreshed each run and is already
gitignored through `.playwright/`; do not commit it or print its contents.
Other UI projects can reuse it by adding `dependencies: ['setup']` and
`use: { storageState: '.playwright/cookie-state.json' }` to their configuration.

Playwright UI mode does not run setup dependencies automatically. Before using
`npm run test:ui`, run `npm test -- --project=setup`, or enable and run the `setup`
project in the UI project filter. Rerun setup when the saved cookies expire.
Do not use `--no-deps` on a normal run unless valid saved state already exists.

## Adapt to another project

1. Copy this folder, excluding `node_modules`, `.env`, generated tests and reports,
   into a new project or Git repository. Rename the package in `package.json` and
   run `npm install --package-lock-only` to update the lockfile.
2. Copy `.env.example` to `.env`; set `USE_DEMO_APP=false` and change `BASE_URL`.
   `BASE_URL` is required and must be a valid HTTP(S) URL. Existing process/CI
   variables take precedence over `.env`. Boolean settings accept only `true` or
   `false`; invalid values fail at startup. `USERNAME` and `PASSWORD` are optional;
   add them to your local `.env` only if needed. Add any other required
   project-specific settings to the Zod schema in `lib/env.lib.ts`.
3. Replace the sample features, steps, page objects and CSV schema/records with
   your own. Register new page objects in `fixtures/test.fixture.ts`. New files
   under `api/features`, `api/steps`, `ui/features` and `ui/steps` are
   discovered automatically.
4. Remove `data/demo.html`, `utils/demo-server.ts`, the `demo` npm script, and the
   demo-only `webServer`/environment settings if no longer needed.
5. Add authentication only if your application requires it. Never commit `.env`,
   credentials or saved browser storage state.
6. Add Firefox/WebKit projects to `playwright.config.ts` if needed, then install
   their browsers using `npx playwright install`.

The sample `@bbc` scenario targets BBC Home. Changing `BASE_URL` alone does not
adapt its locators or expectations for arbitrary sites. The included local demo
matches the BBC page, header and cookie component POMs: it includes navigation,
promo headlines and cookie preferences that persist across page loads and saved
browser contexts. Stories are fictional; the demo is not an official BBC service.
News, Sport and Weather link to local sections; Sign in opens the local sign-in
page. The demo contains no images or external image requests.

To run the existing setup and scenario against the local demo in PowerShell:

```powershell
$env:BASE_URL = 'http://127.0.0.1:4173'
$env:USE_DEMO_APP = 'true'
npm test -- --project=ui
npm test -- --project=api
```

Playwright starts and stops the demo server automatically. Stop any manually
started demo before running tests; port 4173 must be free. For a manual preview,
run `npm run demo` and open `http://127.0.0.1:4173`. To return to live BBC testing,
set `BASE_URL=https://www.bbc.co.uk/` and `USE_DEMO_APP=false`.

## Local demo sign in

The homepage Sign in link opens `/sign-in`, with username and password fields,
a Sign in button and a Forgot password button. Credentials are submitted using
`POST` to the local server, not placed in URLs. Only username/password pairs from
`data/data.json` are accepted, matched exactly and case-sensitively within the
same record. No trimming or case conversion is applied.

- Valid credentials redirect to `/sign-in-success`: **Sign in successful**.
- Invalid credentials redirect to `/sign-in-failed`: **Sign in failed**.
- Forgot password opens `/forgot-password`:
  **We are sorry you lost your credentials.** No credentials are needed for it.

The server loads and validates the JSON at startup; restart the demo after
changing users. It never serves the JSON file or logs submitted credentials.
Use fictional test credentials only: passwords are plaintext demo data, and
the local HTTP connection is not encrypted. There is no registration, external
authentication service, session login or real password recovery. Result pages
are demo messages, not protected resources.

The `@demo @signin` UI scenarios check registered users, invalid credentials and
forgotten credentials. The separate `api` project runs the `@demo @api` feature.
Both projects are generated from their own feature files and output directories.
The UI project alone depends on the cookie setup project. The UI scenarios check an incorrect password,
an unknown username and forgotten credentials. They are generated only when
`USE_DEMO_APP=true`, so they never submit local credentials to live BBC.

### Sign-in API

`GET /api/headlines` returns the demo homepage promo headlines as JSON:
`{ "headlines": [{ "title": "...", "category": "..." }] }`. The API feature
checks the response status, shape and every expected headline/category pair.

`PATCH /api/headlines` accepts `{ "category": "...", "title": "..." }` and
updates the headline matching that category in memory. It returns the updated
headline; a subsequent GET confirms the change. An unknown category returns `404`
with `{ "error": "headline_not_found" }`. Changes reset when the demo server
restarts. The API scenarios cover updates for each category and an unknown one.

`POST /api/sign-in` accepts a JSON body containing non-empty string `username`
and `password` fields. It validates both fields against the same record in
`data/data.json` using exact, case-sensitive matching.

- `200` with `{ "authenticated": true }` for a registered credential pair.
- `401` with `{ "authenticated": false }` for invalid credentials, without
  distinguishing an unknown username from a wrong password.
- `400` with `{ "error": "invalid_request" }` for malformed JSON or invalid fields.
- `413` with `{ "error": "request_too_large" }` when the request body exceeds 8 KiB.
- `415` with `{ "error": "unsupported_media_type" }` unless the request is JSON.

Responses never include usernames or passwords. The `@demo @api` feature checks
valid registered users, invalid and case-changed credentials, malformed JSON,
invalid fields and unsupported content types. These API tests are excluded from
live BBC runs and execute only when `USE_DEMO_APP=true`. This endpoint is for the
local demo only; it is not production authentication and does not create a session.

For CI, install with `npm ci`, install browser dependencies using
`npx playwright install --with-deps chromium`, run `npm run typecheck` and
`npm test`, and publish the HTML/JUnit reports even when tests fail. Set `CI=true`
as an environment variable. The template forbids focused tests and enables two
retries on CI. Do not reuse generated tests after changing features/steps: the
test scripts compile them on each invocation.
