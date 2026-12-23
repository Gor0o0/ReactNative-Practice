import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, Text, View, Pressable, useWindowDimensions } from 'react-native';
import { createGameStore, actions, nextAnimal, MAX_MISSES } from './game.cjs';

const store = createGameStore();
const clock = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

function Metric({ caption, value, color }) {
  return <View style={styles.metric}><Text style={[styles.metricValue, { color }]}>{value}</Text><Text style={styles.caption}>{caption}</Text></View>;
}

export default function App() {
  const state = useSyncExternalStore(store.subscribe, store.getState);
  const { width, height } = useWindowDimensions();
  const id = useRef(0);

  useEffect(() => {
    if (state.status !== 'playing') return;
    let lastSpawn = 0;
    const pulse = setInterval(() => {
      const now = Date.now();
      let current = store.getState();
      if (current.status !== 'playing') return;
      store.dispatch(actions.tick(now));
      for (const animal of current.animals) {
        if (animal.deadline <= now) store.dispatch(actions.expire(animal.id));
      }
      current = store.getState();
      if (now - lastSpawn >= Math.max(480, 1050 - current.elapsed * 9)) {
        const animal = nextAnimal(current, now, ++id.current);
        if (animal) store.dispatch(actions.spawn(animal));
        lastSpawn = now;
      }
    }, 100);
    return () => clearInterval(pulse);
  }, [state.status, state.round]);

  const start = () => store.dispatch(actions.start(Date.now()));
  const boardWidth = Math.min(width - 36, 460);
  const boardHeight = Math.max(220, Math.min(height - 245, 465));
  const cellW = (boardWidth - 24) / 3;
  const cellH = (boardHeight - 24) / 4;
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#EAF3E9" />
      <View style={[styles.page, { width: boardWidth }]}>
        <Text style={styles.eyebrow}>МИНИ-ИГРА · 01</Text>
        <Text style={styles.title}>Animal Rescue</Text>
        <Text style={styles.subtitle}>Лови зверей, но не трогай панду!</Text>
        <View style={styles.metrics}>
          <Metric caption="ОЧКИ" value={state.score} color="#2B6548" />
          <Metric caption="ВРЕМЯ" value={clock(state.elapsed)} color="#18372E" />
          <Metric caption="ПРОМАХИ" value={`${state.misses}/${MAX_MISSES}`} color="#AB523B" />
        </View>
        <View style={[styles.board, { width: boardWidth, height: boardHeight }]} testID="board">
          <Pressable accessibilityLabel="Пустое поле" testID="empty-area" onPress={() => store.dispatch(actions.miss())} style={StyleSheet.absoluteFill} >
            {Array.from({ length: 12 }, (_, slot) => (
              <View pointerEvents="none" key={slot} style={[styles.hole, { left: 12 + cellW * (slot % 3) + cellW * 0.18, top: 12 + cellH * Math.floor(slot / 3) + cellH * 0.33, width: cellW * 0.64, height: cellH * 0.55 }]} />
            ))}
          </Pressable>
          {state.animals.map(a => <Pressable key={a.id} testID={`animal-${a.kind}`} accessibilityLabel={a.title} onPress={() => store.dispatch(actions.tap(a.id))}
            style={[styles.animal, { left: 12 + cellW * (a.slot % 3) + 3, top: 12 + cellH * Math.floor(a.slot / 3) + 3, width: cellW - 6, height: cellH - 6 }, a.kind === 'panda' && styles.panda]}>
            <Text style={[styles.icon, { fontSize: Math.min(cellH * 0.45, 50) }]}>{a.icon}</Text>
            <Text style={styles.animalLabel}>{a.title}</Text>
          </Pressable>)}
          {state.status !== 'playing' && <View style={styles.overlay}>
            <View style={styles.card}>
              <Text style={styles.cardIcon}>{state.status === 'ready' ? '🌿' : state.reason === 'panda' ? '🐼' : '🍂'}</Text>
              <Text style={styles.cardTitle}>{state.status === 'ready' ? 'Готов к игре?' : 'Игра окончена'}</Text>
              <Text style={styles.cardText}>{state.status === 'ready' ? 'Нажимай на появляющихся зверей. Четыре промаха или касание панды завершают раунд.' : state.reason === 'panda' ? 'Ты коснулся панды!' : 'Четыре промаха.'}</Text>
              {state.status === 'ended' && <Text style={styles.cardStats}>Поймано: {state.caught} · Спасено панд: {state.pandas}{'\n'}Убежало: {state.escaped} · Очки: {state.score}</Text>}
              <Pressable testID="start" onPress={start} style={({ pressed }) => [styles.primary, pressed && { opacity: 0.82 }]} accessibilityRole="button">
                <Text style={styles.primaryText}>{state.status === 'ready' ? 'Начать игру' : 'Играть снова'}</Text>
              </Pressable>
            </View>
          </View>}
        </View>
        <View style={styles.footer}><Text style={styles.footIcon}>🐼</Text><Text style={styles.footText}>Панда — друг. Пропусти её!</Text><Text style={styles.lives}>{'♥'.repeat(MAX_MISSES-state.misses)}{'♡'.repeat(state.misses)}</Text></View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#EAF3E9' },
  page: { alignSelf: 'center', paddingTop: 16, paddingBottom: 8, flex: 1, justifyContent: 'center' },
  eyebrow: { fontSize: 11, letterSpacing: 2, color: '#548167', fontWeight: '700' },
  title: { fontSize: 34, color: '#18372E', fontWeight: '900', marginTop: 3 },
  subtitle: { fontSize: 13, color: '#547163', marginTop: 4, marginBottom: 15 },
  metrics: { flexDirection: 'row', backgroundColor: '#FBFDF8', borderWidth: 1, borderColor: '#D5E4D6', borderRadius: 18, marginBottom: 12, paddingVertical: 11 },
  metric: { flex: 1, alignItems: 'center' },
  metricValue: { fontSize: 23, fontWeight: '800', fontVariant: ['tabular-nums'] },
  caption: { fontSize: 10, letterSpacing: 1, fontWeight: '700', color: '#75877A', marginTop: 3 },
  board: { backgroundColor: '#BBD9AF', borderWidth: 2, borderColor: '#98BE91', borderRadius: 22, overflow: 'hidden' },
  hole: { position: 'absolute', backgroundColor: '#A3C69A', borderRadius: 30, opacity: 0.50 },
  animal: { position: 'absolute', borderRadius: 17, backgroundColor: '#F9FCED', borderColor: '#8EBA80', borderWidth: 1, justifyContent: 'center', alignItems: 'center', elevation: 3, shadowColor: '#315B38', shadowOpacity: 0.20, shadowRadius: 3, shadowOffset: { width: 0, height: 3 } },
  panda: { borderWidth: 2, borderColor: '#D5A361', backgroundColor: '#FFF4D8' },
  icon: { textAlign: 'center' },
  animalLabel: { fontSize: 11, fontWeight: '700', color: '#36543B' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: '#395B3966', alignItems: 'center', justifyContent: 'center', padding: 18 },
  card: { width: '100%', maxWidth: 300, backgroundColor: '#F9FCEC', padding: 20, borderRadius: 22, alignItems: 'center', borderWidth: 1, borderColor: '#D5E4D6', elevation: 3 },
  cardIcon: { fontSize: 40, marginBottom: 9 },
  cardTitle: { fontWeight: '800', color: '#18372E', fontSize: 22, textAlign: 'center' },
  cardText: { color: '#486859', fontSize: 14, lineHeight: 20, textAlign: 'center', marginVertical: 10 },
  cardStats: { color: '#486859', textAlign: 'center', fontSize: 12, lineHeight: 19, marginBottom: 10 },
  primary: { backgroundColor: '#2D6E4E', borderRadius: 13, paddingHorizontal: 23, paddingVertical: 13, alignSelf: 'stretch', marginTop: 3 },
  primaryText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF', textAlign: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  footIcon: { fontSize: 17, marginRight: 7 },
  footText: { color: '#547163', fontSize: 12, flex: 1 },
  lives: { color: '#B75B48', fontSize: 19, fontWeight: 'bold', letterSpacing: 1 },
});
