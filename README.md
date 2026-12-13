# Folio — Student Task Management System

Folio is a calm, well-organized workspace for a student's tasks, schedules, subjects and academic progress.
It is a **front-end only React app** (React + Vite + React Router). All data is saved in the browser with `localStorage`.

**Group ID:** G13-PID-01 · Varun Dev Singh Pathania · Krish Khullar · Uriansh

> **Demo login only.** Accounts live in this browser's localStorage, which is **not secure**.
> This is a front-end demonstration of authentication, not real production security —
> do not use a real password. A real app would check passwords on a server and store them hashed.

---

## Features

| Page | What it does |
|---|---|
| **Landing** (`#/`) | Introduction, feature cards, app screenshots, how it works |
| **Sign in** (`#/signin`) | Sign in, create an account, continue as guest, Remember me, input validation and error messages |
| **Home / Dashboard** (`#/home`) | Profile, study streak, productivity score, quick statistics, today's schedule, tasks due soon, progress overview |
| **Tasks** (`#/tasks`) | Add, edit, delete, archive and tick off tasks; due dates, priority, category, difficulty; search and 7 filters |
| **Calendar** (`#/calendar`) | Month calendar with month navigation, task deadlines on their dates, day panel with quick add, weekly timetable, events, upcoming deadlines, exam countdown |
| **Subjects** (`#/subjects`) | Course cards with progress (+ / −), next task and exam per subject, add and remove subjects, "View tasks" link |
| **Progress** (`#/progress`) | Completion ring, weekly bar chart, subject progress, assignment and exam progress, academic goals |
| **About** (`#/about`) | What Folio is, main features, technologies, team |

Everything saves automatically and is still there after a refresh. Changes made in one browser tab show up in other open tabs.

---

## Commands

You need [Node.js](https://nodejs.org/) 18 or newer.

```bash
# 1. Install dependencies
npm install

# 2. Run the project locally (opens http://localhost:5173)
npm run dev

# 3. Build the project (output goes to the dist/ folder)
npm run build
npm run preview      # optional: preview the built site

# 4. Deploy to GitHub Pages
npm run deploy
```

### Deploying to GitHub Pages (first time)

1. Push this project to a GitHub repository (for example `Student_Task_Management_System`).
2. Run `npm run deploy`. This builds the site and pushes the `dist/` folder to a branch called `gh-pages`.
3. On GitHub, open **Settings → Pages**, set **Source** to *Deploy from a branch*, choose the **gh-pages** branch and the **/(root)** folder, and save.
4. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

Run `npm run deploy` again whenever you want to publish changes.

**Why it works on GitHub Pages:**
- `vite.config.js` uses `base: "./"`, so every file path is relative and works under any repository name.
- The app uses **HashRouter**, so page addresses look like `.../#/tasks`. GitHub Pages only ever loads `index.html`, and React Router reads the part after `#`, so refreshing any page never gives a 404.
- Images live in `public/images/` and are referenced with `import.meta.env.BASE_URL`.

---

## Project structure

```
index.html                 the single HTML page React draws into
vite.config.js             Vite settings (base "./" for GitHub Pages)
public/
  images/
    logo.svg               favicon
    team/                  team avatars (About page)
    screens/               app screenshots (Landing page)
src/
  main.jsx                 starts React: HashRouter + context providers
  App.jsx                  all routes (React Router)
  components/
    AppLayout.jsx          Navbar + page + Footer
    Navbar.jsx             menu bar (NavLink, mobile menu, logout)
    Footer.jsx
    Loader.jsx             loading screen (once per tab)
    ProtectedRoute.jsx     sends logged-out users to Sign in
    Modal.jsx              "are you sure?" window
    TaskCard.jsx  StatsCard.jsx  ProgressBar.jsx  Ring.jsx  PageHero.jsx
    StatusViews.jsx        loading skeleton and error box
    ErrorBoundary.jsx      friendly message if a page crashes
    ScrollManager.jsx      scrolls to the top on page change
    home/                  the sections of the Home page
  pages/
    Landing.jsx  SignIn.jsx  Home.jsx  Tasks.jsx  Calendar.jsx
    Subjects.jsx  Progress.jsx  About.jsx  NotFound.jsx
  context/
    AuthContext.jsx        logged-in user, login / register / guest / logout
    DataContext.jsx        tasks, events, subjects: loading, auto-save, tab sync
    ToastContext.jsx       small pop-up messages
  hooks/
    useTasks.js            tasks + counts + groups (useMemo)
    useDocumentTitle.js    browser tab title
  services/
    storageService.js      Promise-based localStorage "fake backend"
    authService.js         sign in / sign up / guest / logout (async/await)
    taskService.js         load and save tasks, events, subjects
  data/
    initialData.js         starter tasks and subjects, timetable, quotes, features
    images.js              every image, kept in arrays
  utils/
    dates.js               date helpers
    stats.js               counts, streak, hours, productivity score, next exam
  styles/
    global.css  components.css  responsive.css  + one file per page
```

---

## React concepts used (and where)

| Concept | Where it is used |
|---|---|
| **useState** | Tasks, events and subjects (`DataContext`), login state (`AuthContext`), every form (controlled inputs), edit mode, filter and search (`Tasks`), selected date and month (`Calendar`), modal open/closed, mobile menu, toasts, loader |
| **useEffect** | Loading saved data when a user logs in, auto-saving to localStorage when a list changes, syncing between browser tabs (`storage` event + cleanup), document title, Escape-key listeners with cleanup, loader and toast timers with `clearTimeout` |
| **useRef** | Focusing the task title when adding or editing, focusing the email / name field on Sign in, focusing the Cancel button when the modal opens, scrolling to the Add-task, Add-event, Dashboard and Features sections, remembering data owner and toast ids without re-rendering |
| **useMemo** | Task counts and groups, filtered and searched lists, calendar grid, deadlines, statistics |
| **useCallback** | All data actions in `DataContext`, auth actions, modal close handlers |
| **useNavigate / useLocation** | Redirect after login/logout, Quick actions, Calendar → edit a task, Subjects → view tasks, return to the page you tried to open |
| **Images through arrays** | `src/data/images.js` → `teamMembers` (About) and `appScreens` (Landing), rendered with `map()` |
| **Promises** | `storageService.js` returns Promises; `fetchWorkspace` uses `Promise.all(...).then().catch()`; `authService.js` uses `async/await`; forgot-password uses `.catch()`; the UI shows loading (skeleton, spinner on Sign in), success (toasts, form messages) and error states (error box with *Try again*) |
| **Props, composition, conditional rendering, lists with keys, event handling, controlled forms** | Throughout the components and pages |

---

## Data and storage

| Key | Stores | Kept in |
|---|---|---|
| `folioUser` | Who is logged in | localStorage with *Remember me*, otherwise sessionStorage |
| `folioAccounts` | Accounts created with *Create one* | localStorage |
| `folioTasks_<email>` | That user's tasks | localStorage |
| `folioEvents_<email>` | Calendar events | localStorage |
| `folioSubjects_<email>` | Subjects and progress | localStorage |
| `folioLoaderShown` | Loading screen already played in this tab | sessionStorage |

Logging out removes only `folioUser`, so every task is still there at the next sign-in.
