import { File, Paths } from 'expo-file-system';

const file = new File(Paths.document, 'tasks.json');

export function loadTasks() {
  return file.exists ? JSON.parse(file.textSync()) : [];
}

export function saveTasks(tasks) {
  if (!file.exists) file.create();
  file.writeSync(JSON.stringify(tasks));
}
