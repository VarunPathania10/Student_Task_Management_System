// =====================================================
// DataContext  -  the logged-in user's tasks, events and subjects
//
// - loads them (asynchronously) when a user logs in
// - saves them automatically whenever they change (useEffect)
// - keeps several open tabs in sync (the "storage" event)
// =====================================================
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";
import { readJSON } from "../services/storageService";
import {
  eventsKey, fetchWorkspace, nextId, saveEvents, saveSubjects, saveTasks, subjectsKey, tasksKey
} from "../services/taskService";
import { subjectStyles } from "../data/initialData";
import { todayString } from "../utils/dates";

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [status, setStatus] = useState("idle");   // idle | loading | ready | error
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  // refs remember things between renders without re-drawing the page
  const ownerRef = useRef(null);                                         // whose data is in state
  const skipSave = useRef({ tasks: true, events: true, subjects: true }); // don't re-save data we just loaded

  // ---------- 1. load the data when a user logs in ----------
  useEffect(function () {
    if (!user) {
      ownerRef.current = null;
      setTasks([]); setEvents([]); setSubjects([]);
      setStatus("idle");
      return;
    }

    let cancelled = false;   // becomes true if the user changes before loading finishes
    setStatus("loading");
    setError("");

    fetchWorkspace(user)
      .then(function (data) {
        if (cancelled) return;
        skipSave.current = { tasks: true, events: true, subjects: true };
        ownerRef.current = user.email;
        setTasks(data.tasks);
        setEvents(data.events);
        setSubjects(data.subjects);
        setStatus("ready");
      })
      .catch(function (err) {
        if (cancelled) return;
        setError(err.message || "Could not load your data.");
        setStatus("error");
      });

    return function () {
      cancelled = true;
    };
  }, [user, reloadCount]);

  // ---------- 2. save automatically whenever a list changes ----------
  // writes one list to localStorage (unless we just loaded it)
  function persist(name, list, save) {
    if (status !== "ready" || !user || ownerRef.current !== user.email) return;
    if (skipSave.current[name]) {
      skipSave.current[name] = false;
      return;
    }
    save(user, list).catch(function (err) {
      showToast(err.message, "error");
    });
  }
  useEffect(function () { persist("tasks", tasks, saveTasks); }, [tasks]);          // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(function () { persist("events", events, saveEvents); }, [events]);      // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(function () { persist("subjects", subjects, saveSubjects); }, [subjects]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- 3. another tab changed the data -> load the new copy ----------
  useEffect(function () {
    if (!user) return;
    function handleStorage(event) {
      if (event.newValue === null) return;
      const value = readJSON(localStorage, event.key);
      if (value === null) return;
      if (event.key === tasksKey(user)) {
        skipSave.current.tasks = true;
        setTasks(value);
      } else if (event.key === eventsKey(user)) {
        skipSave.current.events = true;
        setEvents(value);
      } else if (event.key === subjectsKey(user)) {
        skipSave.current.subjects = true;
        setSubjects(value);
      }
    }
    window.addEventListener("storage", handleStorage);
    return function () {
      window.removeEventListener("storage", handleStorage);
    };
  }, [user]);

  const reload = useCallback(function () {
    setReloadCount(function (n) { return n + 1; });
  }, []);

  // ---------- TASK ACTIONS ----------
  const addTask = useCallback(function (details) {
    setTasks(function (list) {
      return [...list, { ...details, id: nextId(list), done: false }];
    });
  }, []);

  // change the details but keep id, done and archived
  const updateTask = useCallback(function (id, details) {
    setTasks(function (list) {
      return list.map(function (task) {
        if (task.id !== id) return task;
        const updated = { ...details, id: task.id, done: task.done };
        if (task.doneOn) updated.doneOn = task.doneOn;
        if (task.archived) updated.archived = true;
        return updated;
      });
    });
  }, []);

  const deleteTask = useCallback(function (id) {
    setTasks(function (list) { return list.filter(function (task) { return task.id !== id; }); });
  }, []);

  // tick or untick one task
  const setTaskDone = useCallback(function (id, isDone) {
    setTasks(function (list) {
      return list.map(function (task) {
        if (task.id !== id) return task;
        const updated = { ...task, done: isDone };
        if (isDone) {
          updated.doneOn = todayString();
        } else {
          delete updated.doneOn;
        }
        return updated;
      });
    });
  }, []);

  const toggleArchive = useCallback(function (id) {
    setTasks(function (list) {
      return list.map(function (task) {
        return task.id === id ? { ...task, archived: !task.archived } : task;
      });
    });
  }, []);

  // ---------- EVENT ACTIONS ----------
  const addEvent = useCallback(function (details) {
    setEvents(function (list) { return [...list, { ...details, id: nextId(list) }]; });
  }, []);

  const deleteEvent = useCallback(function (id) {
    setEvents(function (list) { return list.filter(function (e) { return e.id !== id; }); });
  }, []);

  // ---------- SUBJECT ACTIONS ----------
  const changeSubjectProgress = useCallback(function (name, change) {
    setSubjects(function (list) {
      return list.map(function (s) {
        if (s.name !== name) return s;
        return { ...s, progress: Math.max(0, Math.min(100, s.progress + change)) };
      });
    });
  }, []);

  const addSubject = useCallback(function (details) {
    setSubjects(function (list) {
      const style = subjectStyles[list.length % subjectStyles.length];
      return [...list, { ...details, progress: 0, custom: true, ...style }];
    });
  }, []);

  const removeSubject = useCallback(function (name) {
    setSubjects(function (list) { return list.filter(function (s) { return s.name !== name; }); });
  }, []);

  const value = useMemo(function () {
    return {
      tasks, events, subjects, status, error, reload,
      addTask, updateTask, deleteTask, setTaskDone, toggleArchive,
      addEvent, deleteEvent,
      changeSubjectProgress, addSubject, removeSubject
    };
  }, [tasks, events, subjects, status, error, reload, addTask, updateTask, deleteTask, setTaskDone,
      toggleArchive, addEvent, deleteEvent, changeSubjectProgress, addSubject, removeSubject]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}
