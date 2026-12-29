(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.MealOracle = root.MealOracle || {};
  root.MealOracle.Store = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const STORAGE_KEY = 'meal-oracle:v1';

  function createEmptyState() {
    return {
      unlocked: {},
      muted: false,
      totalDraws: 0,
    };
  }

  function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object') {
      return createEmptyState();
    }
    const unlocked = {};
    if (raw.unlocked && typeof raw.unlocked === 'object' && !Array.isArray(raw.unlocked)) {
      for (const [cardId, entry] of Object.entries(raw.unlocked)) {
        if (
          entry &&
          typeof entry === 'object' &&
          typeof entry.count === 'number' &&
          entry.count > 0 &&
          typeof entry.firstUnlockedAt === 'string'
        ) {
          unlocked[cardId] = {
            count: Math.floor(entry.count),
            firstUnlockedAt: entry.firstUnlockedAt,
          };
        }
      }
    }
    return {
      unlocked,
      muted: Boolean(raw.muted),
      totalDraws:
        typeof raw.totalDraws === 'number' && Number.isFinite(raw.totalDraws) && raw.totalDraws >= 0
          ? Math.floor(raw.totalDraws)
          : 0,
    };
  }

  function createStore(storage, totalCards, nowFn) {
    const getNow = typeof nowFn === 'function' ? nowFn : () => new Date().toISOString();
    let state = loadState();

    function loadState() {
      if (!storage || typeof storage.getItem !== 'function') {
        return createEmptyState();
      }
      try {
        const raw = storage.getItem(STORAGE_KEY);
        if (!raw) return createEmptyState();
        return sanitizeState(JSON.parse(raw));
      } catch (_err) {
        return createEmptyState();
      }
    }

    function persist() {
      if (!storage || typeof storage.setItem !== 'function') {
        return;
      }
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (_err) {
        // Degrade silently in private mode or quota-exceeded environments.
      }
    }

    function cloneState() {
      const unlocked = {};
      for (const [k, v] of Object.entries(state.unlocked)) {
        unlocked[k] = { count: v.count, firstUnlockedAt: v.firstUnlockedAt };
      }
      return {
        unlocked,
        muted: state.muted,
        totalDraws: state.totalDraws,
      };
    }

    return {
      getState: cloneState,

      recordDraw(cardId) {
        const existing = state.unlocked[cardId];
        if (existing) {
          existing.count += 1;
          persist();
          return {
            isNew: false,
            entry: { count: existing.count, firstUnlockedAt: existing.firstUnlockedAt },
          };
        }
        const entry = { count: 1, firstUnlockedAt: getNow() };
        state.unlocked[cardId] = entry;
        persist();
        return {
          isNew: true,
          entry: { count: entry.count, firstUnlockedAt: entry.firstUnlockedAt },
        };
      },

      recordTrioCompleted() {
        state.totalDraws += 1;
        persist();
        return state.totalDraws;
      },

      isMuted() {
        return state.muted;
      },

      setMuted(muted) {
        state.muted = Boolean(muted);
        persist();
        return state.muted;
      },

      getStats(cards) {
        const list = Array.isArray(cards) ? cards : [];
        const byCategory = {
          main: { unlocked: 0, total: 0 },
          side: { unlocked: 0, total: 0 },
          drink: { unlocked: 0, total: 0 },
        };
        const byRarity = {
          common: { unlocked: 0, total: 0 },
          rare: { unlocked: 0, total: 0 },
          ssr: { unlocked: 0, total: 0 },
        };
        let unlockedCount = 0;

        for (const card of list) {
          const isUnlocked = Boolean(state.unlocked[card.id]);
          if (byCategory[card.category]) {
            byCategory[card.category].total += 1;
            if (isUnlocked) byCategory[card.category].unlocked += 1;
          }
          if (byRarity[card.rarity]) {
            byRarity[card.rarity].total += 1;
            if (isUnlocked) byRarity[card.rarity].unlocked += 1;
          }
          if (isUnlocked) unlockedCount += 1;
        }

        return {
          unlockedCount,
          totalCount: list.length || totalCards || 0,
          byCategory,
          byRarity,
        };
      },

      resetAll() {
        state = createEmptyState();
        if (storage && typeof storage.removeItem === 'function') {
          try {
            storage.removeItem(STORAGE_KEY);
          } catch (_err) {
            // Ignore storage removal errors.
          }
        }
      },
    };
  }

  return {
    STORAGE_KEY,
    createStore,
  };
});
