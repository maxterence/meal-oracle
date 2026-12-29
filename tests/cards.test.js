const test = require('node:test');
const assert = require('node:assert/strict');
const Cards = require('../cards.js');

const FORBIDDEN_WORDS = [
  '占卜',
  '算命',
  '运势',
  '吉凶',
  '改运',
  '转运',
  '化解',
  '必准',
  '宿命',
  '塔罗占卜',
  '加微信',
  '二维码',
  '私域',
  '打赏',
  '收费解牌',
];

function assertCleanText(label, text) {
  for (const word of FORBIDDEN_WORDS) {
    assert.equal(
      String(text).includes(word),
      false,
      `${label} contains forbidden word "${word}": ${text}`,
    );
  }
}

test('catalog has exactly 30 unique cards with spec category counts', () => {
  assert.equal(Cards.CARDS.length, 30);
  const ids = new Set(Cards.CARDS.map((c) => c.id));
  assert.equal(ids.size, 30);

  const counts = { main: 0, side: 0, drink: 0 };
  for (const card of Cards.CARDS) {
    assert.ok(card.category in counts, `unexpected category ${card.category}`);
    counts[card.category] += 1;
    assert.ok(card.rarity in Cards.RARITIES, `unexpected rarity ${card.rarity}`);
    assert.ok(card.name.trim().length > 0);
    assert.ok(card.mood.trim().length > 0);
    assert.ok(card.tip.trim().length > 0);
    assert.ok(card.clue.trim().length > 0);
    assert.ok(Array.isArray(card.tags) && card.tags.length >= 1);
    assert.match(card.accent, /^#[0-9a-fA-F]{6}$/);
  }

  assert.deepEqual(counts, { main: 12, side: 10, drink: 8 });
});

test('every category has common, rare, and ssr cards', () => {
  for (const cat of ['main', 'side', 'drink']) {
    for (const rarity of ['common', 'rare', 'ssr']) {
      const matching = Cards.CARDS.filter((c) => c.category === cat && c.rarity === rarity);
      assert.ok(matching.length >= 1, `missing ${rarity} card in ${cat}`);
    }
  }
});

test('all card copy, filters, and generated verdicts avoid forbidden words', () => {
  for (const filter of Cards.FILTERS) {
    assertCleanText(`filter:${filter.id}`, filter.label);
  }
  for (const cat of Cards.CATEGORIES) {
    assertCleanText(`category:${cat.id}`, cat.label);
  }
  for (const card of Cards.CARDS) {
    assertCleanText(`card:${card.id}:name`, card.name);
    assertCleanText(`card:${card.id}:mood`, card.mood);
    assertCleanText(`card:${card.id}:tip`, card.tip);
    assertCleanText(`card:${card.id}:clue`, card.clue);
  }

  let seed = 1;
  const rng = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 50; i += 1) {
    const trio = Cards.drawMealTrio('all', rng);
    const verdict = Cards.buildComboVerdict(trio);
    assertCleanText(`verdict:${i}:title`, verdict.title);
    assertCleanText(`verdict:${i}:summary`, verdict.summary);
    for (const tag of verdict.tags) {
      assertCleanText(`verdict:${i}:tag`, tag);
    }
  }
});

test('drawCardForCategory always returns valid card even with unknown filter', () => {
  for (const cat of ['main', 'side', 'drink']) {
    for (const filterId of ['all', 'warm', 'spicy', 'light', 'quick', 'nonexistent']) {
      for (const roll of [0, 0.25, 0.5, 0.75, 0.9999]) {
        const picked = Cards.drawCardForCategory(cat, filterId, () => roll);
        assert.ok(picked, `expected card for ${cat}/${filterId}/${roll}`);
        assert.equal(picked.category, cat);
      }
    }
  }
});

test('filter tag boosts matching card selection probability (3x weight)', () => {
  const sampleCount = 6000;
  let s = 42;
  const rng = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  let matchedWithAll = 0;
  let matchedWithFilter = 0;
  for (let i = 0; i < sampleCount; i += 1) {
    if (Cards.drawCardForCategory('main', 'spicy', () => (i + 0.5) / sampleCount).tags.includes('spicy')) {
      matchedWithFilter += 1;
    }
    if (Cards.drawCardForCategory('main', 'all', () => (i + 0.5) / sampleCount).tags.includes('spicy')) {
      matchedWithAll += 1;
    }
  }

  assert.ok(
    matchedWithFilter > matchedWithAll * 1.4,
    `expected spicy boost: filtered=${matchedWithFilter} vs all=${matchedWithAll}`,
  );
  // Sanity check rng usage with random sampling too
  const trio = Cards.drawMealTrio('warm', rng);
  assert.equal(trio.main.category, 'main');
  assert.equal(trio.side.category, 'side');
  assert.equal(trio.drink.category, 'drink');
});

test('buildComboVerdict returns non-empty title, summary, and tags for every trio', () => {
  const main = Cards.CARDS.find((c) => c.category === 'main' && c.rarity === 'ssr');
  const side = Cards.CARDS.find((c) => c.category === 'side' && c.rarity === 'common');
  const drink = Cards.CARDS.find((c) => c.category === 'drink' && c.rarity === 'rare');
  const verdict = Cards.buildComboVerdict({ main, side, drink });

  assert.ok(typeof verdict.title === 'string' && verdict.title.length > 0);
  assert.ok(typeof verdict.summary === 'string' && verdict.summary.length > 0);
  assert.ok(Array.isArray(verdict.tags) && verdict.tags.length >= 2);
});
