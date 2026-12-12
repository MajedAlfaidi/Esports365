# Esports365 — CPIS358 static web assignment

An esports results dashboard demo, inspired by score-tracking websites. Dark theme kept from the original project.

## Project structure
- `Esports365/Pages/` contains ASP.NET Core Razor Pages (`Index`, `SignUp`, `ChooseTeam`, `Home`, `Matches`, `About`).
- `Esports365/wwwroot/` contains the shared CSS, JavaScript and image.
- `docs/` contains the independent **static HTML/CSS/JS** version that can be deployed with GitHub Pages.

## Deploy to GitHub Pages
1. Upload/commit the entire repository (including `docs`) on your GitHub account as collaborator.
2. Repository **Settings → Pages → Deploy from a branch**; select **main/master** and folder **/docs**, then Save.
3. The public site opens at `https://<owner>.github.io/<repo>/`.

## Run ASP.NET locally
Requires .NET 10 SDK: `dotnet run --project Esports365/Esports365.csproj`.

## Site pages
Dashboard (`docs/index.html`), Login, Sign Up, Choose Your Favorite Team, Matches, About Us. All share navigation and image map to About Us.

## Assignment features
- HTML headings, `article`, `section`, forms, accessible labels, lists, tables, in-page navigation, a `datalist` in matches search, HTML image maps, and all-page navigation.
- External CSS plus embedded `<style>` and inline `style`; shared classes, responsive navigation, `z-index`, box shadows and borders.
- External JS adds game/team selection, saved preference, match filters, and form validation. Client-side-only demo, no live data and no backend login.

## Important: academic demonstration
All teams, match results, dates and streaming services are **fictional demo examples**. Do not represent them as live esports results.
The Login and Sign Up are visual front-end demonstrations. They do not perform secure authentication or send real passwords to a server.

## GitHub contribution credit
Each teammate should clone/pull, commit their own contributions, and push from their GitHub-linked email. A ZIP does not carry commits or contribution history. Capture a screenshot of each teammate's GitHub contribution calendar for the assignment report.


## Assignment 2 — JavaScript & shared Razor layout

* **Dynamic Picture & Text:** `docs/index.html` and `Esports365/Pages/Home.cshtml` use the three featured game buttons. External JavaScript changes image `src`, heading text, description, button classes and `aria-pressed`.
* **Form Validation (JavaScript):** `docs/assets/site.js` and `Esports365/wwwroot/js/site.js` validate email format, password length, full name and matching signup passwords; both use event handlers and feedback text. These are *prototype forms*, not real authentication.
* **Functions, conditions, repetition:** `initAuth`, `initFeaturedGame`, `initMatches` and `initChoose` demonstrate functions, `if`, `forEach`, `filter` and DOM updates.
* **Embedded JavaScript:** `docs/about.html` and `Esports365/Pages/About.cshtml` include a small inline click handler to show/hide project details, while an external `site.js` remains linked.
* **Master Page:** All six Razor pages use `Esports365/Pages/Shared/_Layout.cshtml`, with shared header, navigation, logo image map, footer, and script imports. The published `/docs` version is **static HTML**, since GitHub Pages cannot execute ASP.NET Core Razor on the server.
* **Deployment:** GitHub Pages → branch `master`, folder `/docs`. The Razor project requires an ASP.NET Core hosting environment and is not executed by GitHub Pages.
* **Demo assets:** Fixture names, dates, results and platforms are illustrative academic examples. No real account is created.


## Assignment 3 — SQL Server CRUD, Cookies & Sessions

The Razor Pages app (not static GitHub Pages) now includes a `/Preferences` page reachable through the main navigation:
- **Cookie:** optional favorite game stored with `Response.Cookies.Append`, read via `Request.Cookies`, removed through `Response.Cookies.Delete`. 30-day lifetime; `HttpOnly`, `SameSite=Lax` and `Secure` on HTTPS. No personal data saved.
- **Session:** server-side game selection and visit counter using `HttpContext.Session.GetString/SetString/GetInt32/SetInt32`; clear session keys via POST. 30-minute inactivity timeout.
- **ASP.NET middleware:** `AddDistributedMemoryCache`, `AddSession` in services and `UseSession` in the pipeline.
- **Database:** the existing `AppDbContext`, EF migrations, seed logic, `AdminMatches` CRUD, and `Matches` DB search remain unchanged from the team's latest code.

### Test on ASP.NET host (not GitHub Pages)

Requires .NET 10 and a valid SQL Server `DefaultConnection` configuration to start the current application. Visit `/Preferences`; select a game, check Remember and submit; refresh, delete game cookie, submit without Remember, and clear session values. The server's SQL startup seed step remains unchanged, so a working DB connection is necessary.

**Hosting caveat:** In-memory session works for a single running instance. Multiple-instance production hosts require a distributed session cache such as Redis or SQL Server.
