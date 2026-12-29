const test = require('node:test');
const assert = require('node:assert/strict');
const Store = require('../store.js');
const Cards = require('../cards.js');

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
  };
}

test('recordDraw unlocks new cards and tracks repeated draw count preserving firstUnlockedAt', () => {
  const mem = createMemoryStorage();
  const times = ['2026-12-29T10:00:00.000Z', '2026-12-29T12:30:00.000Z'];
  let idx = 0;
  const store = Store.createStore(mem, 30, () => times[idx++]);

  const first = store.recordDraw('main-01');
  assert.equal(first.isNew, true);
  assert.equal(first.entry.count, 1);
  assert.equal(first.entry.firstUnlockedAt, '2026-12-29T10:00:00.000Z');

  const second = store.recordDraw('main-01');
  assert.equal(second.isNew, false);
  assert.equal(second.entry.count, 2);
  assert.equal(second.entry.firstUnlockedAt, '2026-12-29T10:00:00.000Z');
});

test('state persists across store instances', () => {
  const mem = createMemoryStorage();
  const s1 = Store.createStore(mem, 30, () => '2026-12-29T08:00:00.000Z');
  s1.recordDraw('main-01');
  s1.recordDraw('drink-02');
  s1.recordTrioCompleted();
  s1.setMuted(true);

  const s2 = Store.createStore(mem, 30);
  const state = s2.getState();
  assert.equal(state.unlocked['main-01'].count, 1);
  assert.equal(state.unlocked['drink-02'].count, 1);
  assert.equal(state.totalDraws, 1);
  assert.equal(s2.isMuted(), true);
});

test('corrupted JSON in storage recovers to clean default state', () => {
  const mem = createMemoryStorage();
  mem.setItem('meal-oracle:v1', '{not-valid-json');
  const store = Store.createStore(mem, 30);
  assert.deepEqual(store.getState(), { unlocked: {}, muted: false, totalDraws: 0 });
});

test('throwing storage degrades gracefully in memory', () => {
  const broken = {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
    removeItem() {
      throw new Error('SecurityError');
    },
  };
  const store = Store.createStore(broken, 30, () => '2026-12-29T09:00:00.000Z');
  const res = store.recordDraw('side-01');
  assert.equal(res.isNew, true);
  assert.equal(store.getState().unlocked['side-01'].count, 1);
  store.setMuted(true);
  assert.equal(store.isMuted(), true);
  store.resetAll();
  assert.equal(Object.keys(store.getState().unlocked).length, 0);
});

test('getStats computes exact unlocked counts by category and rarity', () => {
  const mem = createMemoryStorage();
  const store = Store.createStore(mem, Cards.CARDS.length);
  const mainSSR = Cards.CARDS.find((c) => c.category === 'main' && c.rarity === 'ssr');
  const sideCommon = Cards.CARDS.find((c) => c.category === 'side' && c.rarity === 'common');
  store.recordDraw(mainSSR.id);
  store.recordDraw(sideCommon.id);

  const stats = store.getStats(Cards.CARDS);
  assert.equal(stats.unlockedCount, 2);
  assert.equal(stats.totalCount, 30);
  assert.equal(stats.byCategory.main.unlocked, 1);
  assert.equal(stats.byCategory.main.total, 12);
  assert.equal(stats.byCategory.side.unlocked, 1);
  assert.equal(stats.byCategory.side.total, 10);
  assert.equal(stats.byCategory.drink.unlocked, 0);
  assert.equal(stats.byCategory.drink.total, 8);
  assert.equal(stats.byRarity.ssr.unlocked, 1);
  assert.equal(stats.byRarity.common.unlocked, 1);
  assert.equal(stats.byRarity.rare.unlocked, 0);
});
