// =====================================================
// images.js  -  every image used by the website, kept in arrays
// Components render these lists with map(), so adding an image means adding one object here.
// =====================================================

// BASE_URL is "./" (see vite.config.js), so the paths keep working on GitHub Pages
const base = import.meta.env.BASE_URL;

// the project team (shown on the About page)
export const teamMembers = [
  {
    id: 1,
    name: "Varun Dev Singh Pathania",
    role: "Team leader",
    work: "Loading page, Sign in, About page",
    src: base + "images/team/varun.svg",
    alt: "Avatar of Varun Dev Singh Pathania"
  },
  {
    id: 2,
    name: "Krish Khullar",
    role: "Member 1",
    work: "Home page, Tasks",
    src: base + "images/team/krish.svg",
    alt: "Avatar of Krish Khullar"
  },
  {
    id: 3,
    name: "Uriansh",
    role: "Member 2",
    work: "Calendar, Subjects, Progress",
    src: base + "images/team/uriansh.svg",
    alt: "Avatar of Uriansh"
  }
];

// screenshots of the app (shown on the Landing page)
export const appScreens = [
  { id: 1, src: base + "images/screens/dashboard.jpg", alt: "Folio dashboard", caption: "Dashboard" },
  { id: 2, src: base + "images/screens/tasks.jpg", alt: "Folio task ledger", caption: "Tasks" },
  { id: 3, src: base + "images/screens/calendar.jpg", alt: "Folio month calendar", caption: "Calendar" },
  { id: 4, src: base + "images/screens/progress.jpg", alt: "Folio progress page", caption: "Progress" }
];
