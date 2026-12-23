const { createStore } = require('redux');

const ANIMALS = [
  { kind: 'fox', icon: '🦊', title: 'Лиса' },
  { kind: 'rabbit', icon: '🐰', title: 'Кролик' },
  { kind: 'bear', icon: '🐻', title: 'Медведь' },
  { kind: 'frog', icon: '🐸', title: 'Лягушка' },
  { kind: 'panda', icon: '🐼', title: 'Панда' },
];
const MAX_MISSES = 4;
const START = 'START', SPAWN = 'SPAWN', TAP = 'TAP', MISS = 'MISS', TICK = 'TICK', EXPIRE = 'EXPIRE';
const initial = {
  status: 'ready', startedAt: 0, elapsed: 0, score: 0, misses: 0, caught: 0,
  escaped: 0, pandas: 0, animals: [], reason: '', round: 0,
};
const actions = {
  start: now => ({ type: START, now }),
  spawn: animal => ({ type: SPAWN, animal }),
  tap: id => ({ type: TAP, id }),
  miss: () => ({ type: MISS }),
  tick: now => ({ type: TICK, now }),
  expire: id => ({ type: EXPIRE, id }),
};
function finish(state, reason) {
  return { ...state, status: 'ended', animals: [], reason };
}
function miss(state) {
  const next = { ...state, misses: state.misses + 1, score: state.score - 1 };
  return next.misses >= MAX_MISSES ? finish(next, 'misses') : next;
}
function reducer(state = initial, action) {
  if (action.type === START) {
    return { ...initial, status: 'playing', round: state.round + 1, startedAt: action.now };
  }
  if (state.status !== 'playing') return state;
  switch (action.type) {
    case TICK:
      return { ...state, elapsed: Math.max(state.elapsed, Math.floor((action.now - state.startedAt) / 1000)) };
    case SPAWN:
      if (state.animals.some(a => a.id === action.animal.id || a.slot === action.animal.slot)) return state;
      return { ...state, animals: [...state.animals, action.animal] };
    case TAP: {
      const animal = state.animals.find(a => a.id === action.id);
      if (!animal) return state;
      if (animal.kind === 'panda') return finish(state, 'panda');
      return { ...state, score: state.score + 1, caught: state.caught + 1, animals: state.animals.filter(a => a.id !== action.id) };
    }
    case EXPIRE: {
      const animal = state.animals.find(a => a.id === action.id);
      if (!animal) return state;
      const next = { ...state, animals: state.animals.filter(a => a.id !== action.id) };
      return animal.kind === 'panda' ? { ...next, pandas: next.pandas + 1 } : { ...next, escaped: next.escaped + 1, score: next.score - 1 };
    }
    case MISS: return miss(state);
    default: return state;
  }
}
function nextAnimal(state, now, id, random = Math.random) {
  const free = Array.from({ length: 12 }, (_, slot) => slot).filter(slot => !state.animals.some(a => a.slot === slot));
  if (!free.length) return null;
  const animal = ANIMALS[Math.floor(random() * ANIMALS.length)];
  return {
    ...animal, id, slot: free[Math.floor(random() * free.length)],
    deadline: now + Math.max(1000, 2100 - state.elapsed * 16),
  };
}
module.exports = { createGameStore: () => createStore(reducer), actions, reducer, nextAnimal, MAX_MISSES };
