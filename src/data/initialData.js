// =====================================================
// initialData.js  -  starter data and fixed lists
// The starter tasks and subjects are loaded the very first time a user opens Folio.
// =====================================================
import { daysFromToday } from "../utils/dates";

// tasks shown the very first time (same ones that were in the original HTML)
export function makeStarterTasks() {
  return [
    { id: 1, difficulty: "Hard", title: "DBMS Assignment 3 — ER Diagram Design", subject: "Database Management",
      due: daysFromToday(1), hours: 3, priority: "High", category: "Assignment", done: false,
      desc: "Design a normalized ER diagram for a library management system, covering entities, relationships and cardinality." },
    { id: 2, difficulty: "Hard", title: "Computer Networks — Mid-Sem Exam", subject: "Computer Networks",
      due: daysFromToday(4), hours: 6, priority: "High", category: "Exam", done: false,
      desc: "Covers OSI model, TCP/IP, routing algorithms and subnetting. Revise chapters 1–6." },
    { id: 3, difficulty: "Medium", title: "Java Programming — Inheritance Lab", subject: "Java Programming",
      due: daysFromToday(-2), hours: 2, priority: "Medium", category: "Homework", done: false,
      desc: "Implement a class hierarchy demonstrating single and multilevel inheritance." },
    { id: 4, difficulty: "Medium", title: "Web Development — Responsive Portfolio Page", subject: "Web Development",
      due: daysFromToday(6), hours: 4, priority: "Medium", category: "Project", done: false,
      desc: "Build a responsive personal portfolio using CSS Grid and Flexbox." },
    { id: 5, difficulty: "Easy", title: "Data Structures — Binary Tree Traversal Notes", subject: "Data Structures",
      due: daysFromToday(8), hours: 1.5, priority: "Low", category: "Homework", done: false,
      desc: "Summarize inorder, preorder and postorder traversal with code snippets." },
    { id: 6, difficulty: "Medium", title: "Computer Networks — Lab Report 2", subject: "Computer Networks",
      due: daysFromToday(-1), hours: 2, priority: "Low", category: "Assignment", done: true,
      doneOn: daysFromToday(-1),
      desc: "Submitted analysis of packet transmission using Wireshark captures." },
    { id: 7, difficulty: "Easy", title: "Web Development — CSS Layout Exercise", subject: "Web Development",
      due: daysFromToday(-2), hours: 1, priority: "Low", category: "Homework", done: true,
      doneOn: daysFromToday(-2),
      desc: "Recreated a magazine-style layout using CSS Grid." }
  ];
}

// colour styles a subject card can use (the first five match the original subjects)
export const subjectStyles = [
  { tagBg: "linear-gradient(135deg,var(--gold),var(--gold-soft))", fillClass: "", fillStyle: "" },
  { tagBg: "linear-gradient(135deg,var(--teal),#7fe6db)", fillClass: "fill-teal", fillStyle: "" },
  { tagBg: "linear-gradient(135deg,var(--rose),#f0899b)", fillClass: "fill-rose", fillStyle: "" },
  { tagBg: "linear-gradient(135deg,var(--violet),#aca6ea)", fillClass: "",
    fillStyle: "background:linear-gradient(90deg,var(--violet),#aca6ea);" },
  { tagBg: "linear-gradient(135deg,var(--gold),var(--rose))", fillClass: "", fillStyle: "" }
];

// first time: start with these 5 subjects
export function makeStarterSubjects() {
  return [
    { name: "Data Structures", code: "DS", teacher: "Dr. R. Kapoor", credits: 4, progress: 68, ...subjectStyles[0] },
    { name: "Java Programming", code: "JV", teacher: "Prof. S. Nair", credits: 3, progress: 54, ...subjectStyles[1] },
    { name: "Web Development", code: "WD", teacher: "Ms. P. Iyer", credits: 3, progress: 75, ...subjectStyles[2] },
    { name: "Database Management", code: "DB", teacher: "Dr. A. Verma", credits: 4, progress: 60, ...subjectStyles[3] },
    { name: "Computer Networks", code: "CN", teacher: "Dr. M. Rao", credits: 3, progress: 48, ...subjectStyles[4] }
  ];
}

// small emoji for each subject (same ones used before)
export const subjectIcons = {
  "Data Structures": "🌳",
  "Java Programming": "☕",
  "Web Development": "💻",
  "Database Management": "📘",
  "Computer Networks": "🌐"
};

// ---------- WEEKLY TIMETABLE ----------
// each row is a time slot, each slot has Mon..Fri
// type is one of: class, lab, exam, study  (matches the CSS classes)
export const timetableTimes = ["9:00 – 10:00", "10:00 – 11:00", "11:00 – 1:00", "2:00 – 3:00", "6:00 – 7:30"];
export const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export const timetable = [
  // 9:00
  [["class", "Data Structures"], ["class", "Java Programming"], ["class", "Data Structures"], ["class", "DBMS"], ["class", "Computer Networks"]],
  // 10:00
  [["class", "DBMS"], null, ["class", "Computer Networks"], ["class", "Java Programming"], null],
  // 11:00
  [["lab", "Web Dev Lab"], ["lab", "DBMS Lab"], null, ["lab", "Networks Lab"], ["lab", "Java Lab"]],
  // 2:00
  [null, ["class", "Web Development"], ["class", "Web Development"], null, ["exam", "CN Quiz"]],
  // 6:00
  [["study", "Self-study: DBMS"], ["study", "Self-study: DS"], ["study", "Self-study: CN"], ["study", "Self-study: Java"], null]
];

export const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const quotes = [
  "Small, consistent effort on the right tasks beats last-minute cramming, every single time.",
  "Start with the hardest task while your mind is fresh.",
  "Break big assignments into small steps and tick them off one by one.",
  "A short study session every day is better than one long night before the exam.",
  "Done is better than perfect. Finish the first draft, then improve it.",
  "Rest is part of studying. Take breaks so your brain can remember more."
];

// the feature cards shown on the Landing and About pages
export const features = [
  { title: "Task ledger", text: "Priority, difficulty, due dates and category tags for every task.", tone: "" },
  { title: "Weekly timetable", text: "Classes, labs, exams and study sessions on one grid.", tone: "card-teal" },
  { title: "Subject overview", text: "Instructor, credits and progress per course.", tone: "card-violet" },
  { title: "Exam countdowns", text: "Know exactly how many days are left, and how ready you are.", tone: "card-rose" },
  { title: "Progress dashboard", text: "Completion rings, weekly bar charts and exam-prep tracking.", tone: "" },
  { title: "Saved in your browser", text: "Add, tick off, filter and delete tasks — everything is remembered when you come back.", tone: "card-teal" }
];
