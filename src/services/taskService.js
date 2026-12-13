// =====================================================
// taskService.js  -  load and save tasks, events and subjects
// Each user has their own lists: the storage key includes their email.
// =====================================================
import { getItem, setItem } from "./storageService";
import { makeStarterSubjects, makeStarterTasks } from "../data/initialData";

export function tasksKey(user) {
  return "folioTasks_" + (user ? user.email : "guest");
}
export function eventsKey(user) {
  return "folioEvents_" + (user ? user.email : "guest");
}
export function subjectsKey(user) {
  return "folioSubjects_" + (user ? user.email : "guest");
}

// ---------- TASKS ----------
// first visit: save and return the starter tasks
export async function fetchTasks(user) {
  const saved = await getItem(tasksKey(user));
  if (saved === null) {
    const starter = makeStarterTasks();
    await setItem(tasksKey(user), starter);
    return starter;
  }
  return saved;
}

export function saveTasks(user, tasks) {
  return setItem(tasksKey(user), tasks);
}

// ---------- CALENDAR EVENTS ----------
export async function fetchEvents(user) {
  const saved = await getItem(eventsKey(user));
  return saved || [];
}

export function saveEvents(user, events) {
  return setItem(eventsKey(user), events);
}

// ---------- SUBJECTS ----------
export async function fetchSubjects(user) {
  const saved = await getItem(subjectsKey(user));
  if (saved === null) {
    const starter = makeStarterSubjects();
    await setItem(subjectsKey(user), starter);
    return starter;
  }
  return saved;
}

export function saveSubjects(user, subjects) {
  return setItem(subjectsKey(user), subjects);
}

// loads all three lists at the same time
export function fetchWorkspace(user) {
  return Promise.all([fetchTasks(user), fetchEvents(user), fetchSubjects(user)]).then(function (results) {
    return { tasks: results[0], events: results[1], subjects: results[2] };
  });
}

// the next free id number for a list of items
export function nextId(items) {
  let newId = 1;
  items.forEach(function (item) {
    if (item.id >= newId) {
      newId = item.id + 1;
    }
  });
  return newId;
}
