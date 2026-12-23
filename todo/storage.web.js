const key = 'rn-todo-tutorial.tasks';

export function loadTasks() {
  return JSON.parse(localStorage.getItem(key) || '[]');
}

export function saveTasks(tasks) {
  localStorage.setItem(key, JSON.stringify(tasks));
}
