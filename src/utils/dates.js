// =====================================================
// dates.js  -  small date helpers used across the app
// (pure functions: they only work with the values you pass in)
// =====================================================

// returns a date as text like "2026-09-14"
export function makeDateString(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

// today's date as text
export function todayString() {
  return makeDateString(new Date());
}

// date that is "n" days from today (n can be negative)
export function daysFromToday(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return makeDateString(d);
}

// how many days from today until a date (negative = already passed)
export function daysLeft(dateText) {
  const oneDay = 24 * 60 * 60 * 1000;
  const due = new Date(dateText + "T00:00:00");
  const today = new Date(todayString() + "T00:00:00");
  return Math.round((due - today) / oneDay);
}

// turns a date into friendly text, e.g. "Due tomorrow"
export function dueText(dateText) {
  const n = daysLeft(dateText);
  if (n < -1) return "Was due " + Math.abs(n) + " days ago";
  if (n === -1) return "Was due yesterday";
  if (n === 0) return "Due today";
  if (n === 1) return "Due tomorrow";
  return "Due in " + n + " days";
}

// text for completed tasks, e.g. "Completed yesterday"
export function completedText(dateText) {
  const n = Math.abs(daysLeft(dateText));
  if (n === 0) return "Completed today";
  if (n === 1) return "Completed yesterday";
  return "Completed " + n + " days ago";
}

// "2026-09-18" -> { day: 18, month: "Sep" }
export function dateBadge(dateText) {
  const d = new Date(dateText + "T00:00:00");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return { day: d.getDate(), month: months[d.getMonth()] };
}

// "14:30" -> "2:30 PM"
export function formatTime(timeText) {
  if (!timeText) {
    return "";
  }
  const parts = timeText.split(":");
  let hour = Number(parts[0]);
  const ending = hour >= 12 ? "PM" : "AM";
  hour = hour % 12;
  if (hour === 0) {
    hour = 12;
  }
  return hour + ":" + parts[1] + " " + ending;
}

// "dev sharma" -> "DS"
export function getInitials(name) {
  const words = name.trim().split(" ");
  let initials = words[0].charAt(0);
  if (words.length > 1) {
    initials = initials + words[words.length - 1].charAt(0);
  }
  return initials.toUpperCase();
}
