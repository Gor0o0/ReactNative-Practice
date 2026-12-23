import React, { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { loadTasks, saveTasks } from './storage';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState('');
  const [ready, setReady] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const nextId = useRef(1);

  useEffect(() => {
    try {
      const stored = loadTasks();
      if (Array.isArray(stored)) {
        setTasks(stored);
        nextId.current = Math.max(0, ...stored.map(item => item.id)) + 1;
      }
    } catch {
      setSaveError(true);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      saveTasks(tasks);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [tasks, ready]);

  function addTask() {
    const title = text.trim();
    if (!title || !ready) return;
    const task = { id: nextId.current++, title, done: false };
    setTasks(current => [...current, task]);
    setText('');
  }

  const doneCount = tasks.filter(task => task.done).length;

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#F4F5F1" />
      <View style={styles.content}>
        <Text style={styles.eyebrow}>PERSONAL PLANNER</Text>
        <Text style={styles.heading}>My tasks</Text>
        <Text style={styles.subtitle}>One thing at a time.</Text>

        <View style={styles.progressCard}>
          <View style={styles.progressLabels}>
            <Text style={styles.progressTitle}>Your progress</Text>
            <Text style={styles.progressCount}>{doneCount} / {tasks.length} done</Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${tasks.length ? doneCount / tasks.length * 100 : 0}%` }]} />
          </View>
        </View>

        <View style={styles.inputRow}>
          <TextInput
            accessibilityLabel="New task"
            placeholder="Write a new task..."
            placeholderTextColor="#7A807B"
            value={text}
            onChangeText={setText}
            onSubmitEditing={addTask}
            returnKeyType="done"
            maxLength={160}
            style={styles.input}
            editable={ready}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add task"
            disabled={!text.trim() || !ready}
            onPress={addTask}
            style={({ pressed }) => [styles.add, (!text.trim() || !ready) && styles.disabled, pressed && styles.pressed]}
          >
            <Text style={styles.addText}>+ Add</Text>
          </Pressable>
        </View>
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>TASK LIST</Text>
          <Text style={styles.remaining}>{tasks.length - doneCount} remaining</Text>
        </View>
        {ready && <FlatList
          style={styles.list}
          data={tasks}
          keyExtractor={task => String(task.id)}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<View style={styles.empty}>
            <Text style={styles.emptyTitle}>A little room to breathe.</Text>
            <Text style={styles.emptyText}>Add your first task above.</Text>
          </View>}
          renderItem={({ item }) => <View style={styles.task}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{checked: item.done}}
              aria-checked={item.done}
              accessibilityLabel={item.title}
              onPress={() => setTasks(current => current.map(task => task.id === item.id ? { ...task, done: !task.done } : task))}
              style={styles.taskLabel}
            >
              <View style={[styles.checkbox, item.done && styles.checked]}>
                {item.done && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={[styles.taskText, item.done && styles.done]}>{item.title}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Delete ${item.title}`}
              onPress={() => setTasks(current => current.filter(task => task.id !== item.id))}
              style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
            >
              <Text style={styles.removeText}>×</Text>
            </Pressable>
          </View>}
        />}
        {saveError && <Text style={styles.error}>Local storage is unavailable. Changes may not be saved.</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F5F1' },
  content: { flex: 1, width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 24, paddingTop: 58, paddingBottom: 24 },
  eyebrow: { color: '#67806D', fontSize: 11, letterSpacing: 2, fontWeight: '700' },
  heading: { color: '#252E26', fontWeight: '800', fontSize: 42, marginTop: 7, letterSpacing: -1.5 },
  subtitle: { color: '#677068', fontSize: 16, marginTop: 3, marginBottom: 28 },
  progressCard: { backgroundColor: '#E1E9DD', borderRadius: 16, padding: 18, marginBottom: 22 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  progressTitle: { fontWeight: '600', color: '#304A37', fontSize: 14 },
  progressCount: { fontSize: 13, fontWeight: '600', color: '#57715E' },
  track: { height: 7, borderRadius: 6, backgroundColor: '#C8D6C8', overflow: 'hidden' },
  fill: { backgroundColor: '#4C7658', height: '100%', borderRadius: 6 },
  inputRow: { flexDirection: 'row', alignItems: 'stretch', gap: 8, marginBottom: 27 },
  input: { flex: 1, minWidth: 0, borderColor: '#D6DCD4', borderWidth: 1, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 14, backgroundColor: '#FFF', fontSize: 15, color: '#263329' },
  add: { backgroundColor: '#426649', borderRadius: 12, minWidth: 78, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12 },
  addText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  disabled: { backgroundColor: '#97A899' },
  pressed: { opacity: 0.67 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { color: '#58655A', fontSize: 12, fontWeight: '700', letterSpacing: 1.4 },
  remaining: { color: '#68766B', fontSize: 12 },
  list: { flex: 1 },
  task: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E0E5DD', paddingLeft: 12, paddingRight: 4, marginBottom: 9, minHeight: 56 },
  taskLabel: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 11, gap: 12 },
  checkbox: { width: 23, height: 23, borderRadius: 7, borderWidth: 1.5, borderColor: '#A8B9A8', alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: '#4C7658', borderColor: '#4C7658' },
  checkmark: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  taskText: { flex: 1, fontSize: 15, color: '#2F3A31' },
  done: { color: '#78817A', textDecorationLine: 'line-through' },
  remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  removeText: { fontSize: 26, color: '#9B6F68' },
  empty: { alignItems: 'center', padding: 30, borderWidth: 1, borderStyle: 'dashed', borderColor: '#CCD8CB', borderRadius: 14 },
  emptyTitle: { color: '#425B46', fontWeight: '600', fontSize: 14 },
  emptyText: { color: '#748078', marginTop: 7, fontSize: 13 },
  error: { marginTop: 12, color: '#9A4234', fontSize: 12 },
});
