// =====================================================
// useTasks  -  everything a page needs about tasks, in one hook
// =====================================================
import { useMemo } from "react";
import { useData } from "../context/DataContext";
import { getTaskCounts, isOverdue } from "../utils/stats";

export default function useTasks() {
  const data = useData();
  const tasks = data.tasks;

  // counts are only worked out again when the task list changes
  const counts = useMemo(function () {
    return getTaskCounts(tasks);
  }, [tasks]);

  // put every task in the right group (same rules as the original Tasks page)
  const groups = useMemo(function () {
    const result = { high: [], overdue: [], pending: [], done: [], archived: [] };
    tasks.forEach(function (t) {
      if (t.archived) {
        result.archived.push(t);
      } else if (t.done) {
        result.done.push(t);
      } else if (isOverdue(t)) {
        result.overdue.push(t);
      } else if (t.priority === "High") {
        result.high.push(t);
      } else {
        result.pending.push(t);
      }
    });
    return result;
  }, [tasks]);

  return {
    tasks,
    counts,
    groups,
    addTask: data.addTask,
    updateTask: data.updateTask,
    deleteTask: data.deleteTask,
    setTaskDone: data.setTaskDone,
    toggleArchive: data.toggleArchive
  };
}
