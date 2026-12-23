const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createGameStore, actions, nextAnimal } = require('./game.cjs');
const animal = (kind = 'fox', id = 1, slot = 0) => ({ kind, id, slot, deadline: 10 });
function playing() { const store = createGameStore(); store.dispatch(actions.start(1000)); return store; }
test('score, tap once, expired target and timer', () => {
  const store = playing();
  store.dispatch(actions.spawn(animal()));
  store.dispatch(actions.tap(1));
  store.dispatch(actions.tap(1));
  assert.equal(store.getState().score, 1);
  assert.equal(store.getState().caught, 1);
  store.dispatch(actions.spawn(animal('rabbit', 2, 1)));
  store.dispatch(actions.expire(2));
  assert.equal(store.getState().score, 0);
  assert.equal(store.getState().escaped, 1);
  store.dispatch(actions.tick(5200));
  assert.equal(store.getState().elapsed, 4);
});
test('four empty taps end game and restart clears all state', () => {
  const store = playing();
  for(let i=0;i<3;i++) store.dispatch(actions.miss());
  assert.equal(store.getState().status,'playing');
  store.dispatch(actions.miss());
  assert.equal(store.getState().status,'ended');
  assert.equal(store.getState().reason,'misses');
  store.dispatch(actions.tick(99999));
  assert.equal(store.getState().elapsed,0);
  store.dispatch(actions.start(10000));
  assert.equal(store.getState().status,'playing');
  assert.equal(store.getState().score,0);
  assert.equal(store.getState().misses,0);
});
test('panda must be ignored; clicking panda ends game', () => {
  const store = playing();
  store.dispatch(actions.spawn(animal('panda')));
  store.dispatch(actions.expire(1));
  assert.equal(store.getState().pandas,1);
  assert.equal(store.getState().score,0);
  store.dispatch(actions.spawn(animal('panda',2,1)));
  store.dispatch(actions.tap(2));
  assert.equal(store.getState().reason,'panda');
});
test('random spawn selects unoccupied slot, prevents overlapping/duplicate targets', () => {
  const store = playing();
  store.dispatch(actions.spawn(animal()));
  const generated = nextAnimal(store.getState(),1000,2,()=>0);
  assert.equal(generated.kind,'fox');
  assert.equal(generated.slot,1);
  store.dispatch(actions.spawn(animal('panda',2,0)));
  assert.equal(store.getState().animals.length,1);
  store.dispatch(actions.spawn(generated));
  assert.equal(store.getState().animals.length,2);
});
