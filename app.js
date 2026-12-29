(function () {
  'use strict';

  const { Cards, Store, Art, Audio, Poster } = window.MealOracle;
  const store = Store.createStore(
    (function () {
      try {
        return window.localStorage;
      } catch (_err) {
        return null;
      }
    })(),
    Cards.CARDS.length,
  );
  const audio = Audio.createAudio({ isMuted: () => store.isMuted() });

  const SLOT_ORDER = ['main', 'side', 'drink'];
  const SLOT_LABEL = { main: '主食', side: '配菜', drink: '饮品' };
  const FAN_COUNT = 7;

  const state = {
    phase: 'ready', // ready | shuffling | picking | revealing | summary
    filterId: 'all',
    pickedCards: { main: null, side: null, drink: null },
    revealed: { main: false, side: false, drink: false },
    isNewMap: { main: false, side: false, drink: false },
    pickedIndices: new Set(),
    verdict: null,
    dexCategory: 'all',
    timers: [],
  };

  // DOM refs
  const els = {
    dustLayer: document.getElementById('dustLayer'),
    dexBtn: document.getElementById('dexBtn'),
    dexCount: document.getElementById('dexCount'),
    muteBtn: document.getElementById('muteBtn'),
    promptText: document.getElementById('promptText'),
    deckStage: document.getElementById('deckStage'),
    deckStack: document.getElementById('deckStack'),
    fanSpread: document.getElementById('fanSpread'),
    revealSigil: document.getElementById('revealSigil'),
    summaryBanner: document.getElementById('summaryBanner'),
    summaryTitle: document.getElementById('summaryTitle'),
    summaryText: document.getElementById('summaryText'),
    summaryTags: document.getElementById('summaryTags'),
    posterBtn: document.getElementById('posterBtn'),
    rerollBtn: document.getElementById('rerollBtn'),
    summaryDexBtn: document.getElementById('summaryDexBtn'),
    filterBar: document.getElementById('filterBar'),
    shuffleBtn: document.getElementById('shuffleBtn'),
    revealAllBtn: document.getElementById('revealAllBtn'),
    particleLayer: document.getElementById('particleLayer'),
    dexDialog: document.getElementById('dexDialog'),
    dexCloseBtn: document.getElementById('dexCloseBtn'),
    dexSubtitle: document.getElementById('dexSubtitle'),
    dexProgressFill: document.getElementById('dexProgressFill'),
    dexRarityStats: document.getElementById('dexRarityStats'),
    dexTabs: document.getElementById('dexTabs'),
    dexGrid: document.getElementById('dexGrid'),
    detailDialog: document.getElementById('detailDialog'),
    detailCloseBtn: document.getElementById('detailCloseBtn'),
    detailContent: document.getElementById('detailContent'),
    posterDialog: document.getElementById('posterDialog'),
    posterCloseBtn: document.getElementById('posterCloseBtn'),
    posterImg: document.getElementById('posterImg'),
    posterDownloadBtn: document.getElementById('posterDownloadBtn'),
  };

  function later(fn, ms) {
    const id = window.setTimeout(() => {
      state.timers = state.timers.filter((t) => t !== id);
      fn();
    }, ms);
    state.timers.push(id);
    return id;
  }

  function clearTimers() {
    while (state.timers.length) {
      window.clearTimeout(state.timers.pop());
    }
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // Fallback for Safari lacking <dialog closedby="any">
  function wireDialogCloseFallback(dialog) {
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    });
  }

  function initDustMotes() {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 16; i += 1) {
      const mote = document.createElement('span');
      mote.className = 'dust-mote';
      const w = 7 + Math.random() * 6;
      const h = w * 0.6;
      mote.style.width = `${w.toFixed(1)}px`;
      mote.style.height = `${h.toFixed(1)}px`;
      mote.style.left = `${(Math.random() * 100).toFixed(1)}%`;
      mote.style.top = `${(Math.random() * 100).toFixed(1)}%`;
      mote.style.setProperty('--dur', `${(7 + Math.random() * 7).toFixed(1)}s`);
      mote.style.setProperty('--delay', `${(Math.random() * -8).toFixed(1)}s`);
      mote.style.setProperty('--dx', `${((Math.random() - 0.5) * 44).toFixed(0)}px`);
      mote.style.setProperty('--dy', `${(-18 - Math.random() * 34).toFixed(0)}px`);
      frag.appendChild(mote);
    }
    els.dustLayer.appendChild(frag);
  }

  function buildDeckStack() {
    els.deckStack.innerHTML = '';
    const backSVG = Art.renderCardBackSVG();
    for (let i = 0; i < 5; i += 1) {
      const layer = document.createElement('div');
      layer.className = 'stack-layer';
      layer.style.setProperty('--idx', String(i));
      layer.style.setProperty('--tx', `${(i - 2) * 1.4}px`);
      layer.style.setProperty('--ty', `${-i * 2.1}px`);
      layer.style.setProperty('--rot', `${(i - 2) * 1.1}deg`);
      layer.style.setProperty('--dir', i % 2 === 0 ? '-54px' : '54px');
      layer.style.setProperty('--srot', i % 2 === 0 ? '-18deg' : '18deg');
      if (i === 4) {
        layer.innerHTML = backSVG;
        layer.addEventListener('click', () => {
          if (state.phase === 'ready') startShuffle();
        });
      }
      els.deckStack.appendChild(layer);
    }
  }

  function buildFanSpread() {
    els.fanSpread.innerHTML = '';
    const backSVG = Art.renderCardBackSVG();
    for (let i = 0; i < FAN_COUNT; i += 1) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fan-card';
      btn.setAttribute('aria-label', `抽取第 ${i + 1} 张牌`);
      const spreadIdx = i - (FAN_COUNT - 1) / 2;
      btn.style.setProperty('--fx', `${spreadIdx * 36}px`);
      btn.style.setProperty('--angle', `${spreadIdx * 6.5}deg`);
      btn.style.setProperty('--lift', `${Math.abs(spreadIdx) * 4.5}px`);
      btn.style.zIndex = String(i + 1);
      btn.innerHTML = backSVG;
      btn.addEventListener('click', () => onPickFanCard(i, btn));
      els.fanSpread.appendChild(btn);
    }
  }

  function renderFilterBar() {
    els.filterBar.innerHTML = '';
    const locked =
      state.phase === 'shuffling' || state.phase === 'picking' || state.phase === 'revealing';
    for (const filter of Cards.FILTERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip' + (filter.id === state.filterId ? ' is-active' : '');
      btn.textContent = filter.label;
      btn.setAttribute('aria-pressed', String(filter.id === state.filterId));
      btn.disabled = locked;
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.unlock();
        audio.playPick();
        state.filterId = filter.id;
        renderFilterBar();
        if (state.phase === 'ready') {
          setPrompt(`已切换「${filter.label}」，点击洗开三张灵感牌`);
        }
      });
      els.filterBar.appendChild(btn);
    }
  }

  function setPrompt(text) {
    els.promptText.textContent = text;
  }

  function updateDexBadge() {
    const stats = store.getStats(Cards.CARDS);
    els.dexCount.textContent = `${stats.unlockedCount}/${stats.totalCount}`;
  }

  function updateMuteUI() {
    const muted = store.isMuted();
    els.muteBtn.setAttribute('aria-pressed', String(muted));
    els.muteBtn.setAttribute('title', muted ? '取消静音' : '静音');
  }

  function resetSlots() {
    for (const cat of SLOT_ORDER) {
      const slot = document.getElementById(`slot-${cat}`);
      slot.classList.remove('has-card', 'is-target');
      const anchor = slot.querySelector('.slot-card-anchor');
      anchor.innerHTML = '';
    }
  }

  function setActiveTargetSlot() {
    const nextCat = SLOT_ORDER.find((cat) => !state.pickedCards[cat]);
    for (const cat of SLOT_ORDER) {
      const slot = document.getElementById(`slot-${cat}`);
      slot.classList.toggle('is-target', state.phase === 'picking' && cat === nextCat);
    }
  }

  function startShuffle() {
    if (state.phase === 'shuffling' || state.phase === 'picking') return;
    audio.unlock();
    audio.playShuffle();
    clearTimers();

    state.phase = 'shuffling';
    state.pickedCards = { main: null, side: null, drink: null };
    state.revealed = { main: false, side: false, drink: false };
    state.isNewMap = { main: false, side: false, drink: false };
    state.pickedIndices.clear();
    state.verdict = null;

    resetSlots();
    els.revealSigil.hidden = true;
    els.summaryBanner.hidden = true;
    els.revealAllBtn.hidden = true;
    els.shuffleBtn.hidden = false;
    els.shuffleBtn.disabled = true;
    els.deckStage.classList.remove('is-hidden');
    els.fanSpread.classList.remove('is-active');
    els.deckStack.classList.remove('is-hidden', 'is-idle');
    els.deckStack.classList.remove('is-shuffling');
    // Force reflow so repeat shuffles restart animation cleanly
    void els.deckStack.offsetWidth;
    els.deckStack.classList.add('is-shuffling');
    renderFilterBar();
    setPrompt('星樱魔法洗牌中，请稍候…');

    const shuffleMs = prefersReducedMotion() ? 160 : 900;
    later(() => {
      els.deckStack.classList.remove('is-shuffling');
      els.deckStack.classList.add('is-hidden');
      buildFanSpread();
      els.fanSpread.classList.add('is-active');
      state.phase = 'picking';
      setActiveTargetSlot();
      setPrompt('请凭直觉从牌阵中点选 3 张牌（主食 → 配菜 → 饮品）');
    }, shuffleMs);
  }

  function onPickFanCard(index, buttonEl) {
    if (state.phase !== 'picking' || state.pickedIndices.has(index)) return;
    const targetCat = SLOT_ORDER.find((cat) => !state.pickedCards[cat]);
    if (!targetCat) return;

    audio.unlock();
    audio.playPick();
    state.pickedIndices.add(index);
    buttonEl.classList.add('is-picked');
    buttonEl.disabled = true;

    const card = Cards.drawCardForCategory(targetCat, state.filterId);
    state.pickedCards[targetCat] = card;
    mountSlotCard(targetCat, card);

    const remainingCat = SLOT_ORDER.find((cat) => !state.pickedCards[cat]);
    if (remainingCat) {
      setActiveTargetSlot();
      setPrompt(`已收入${SLOT_LABEL[targetCat]}，再点选「${SLOT_LABEL[remainingCat]}」牌`);
    } else {
      state.phase = 'revealing';
      setActiveTargetSlot();
      setPrompt('三牌落定，轻点逐张翻牌揭晓今日灵感');
      later(() => {
        els.fanSpread.classList.remove('is-active');
        els.deckStage.classList.add('is-hidden');
        els.revealSigil.hidden = false;
        els.shuffleBtn.hidden = true;
        els.revealAllBtn.hidden = false;
        els.revealAllBtn.disabled = false;
        renderFilterBar();
        markUnrevealedReady();
      }, prefersReducedMotion() ? 120 : 380);
    }
  }

  function mountSlotCard(cat, card) {
    const slot = document.getElementById(`slot-${cat}`);
    slot.classList.add('has-card');
    const anchor = slot.querySelector('.slot-card-anchor');
    const rarityInfo = Cards.RARITIES[card.rarity];

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'oracle-card is-entering';
    btn.setAttribute('aria-label', `翻开${SLOT_LABEL[cat]}牌`);
    btn.dataset.cat = cat;
    btn.innerHTML = `
      <div class="card-face card-back">${Art.renderCardBackSVG()}</div>
      <div class="card-face card-front" data-rarity="${card.rarity}" aria-hidden="true">
        <div class="card-meta-top">
          <span>${SLOT_LABEL[cat]}</span>
          <span>${card.numeral}</span>
        </div>
        <div class="card-emblem-wrap">${Art.renderCardEmblem(card)}</div>
        <h3 class="card-name">${card.name}</h3>
        <span class="card-rarity-seal" data-rarity="${card.rarity}">${rarityInfo.label}</span>
      </div>
    `;
    btn.addEventListener(
      'animationend',
      () => {
        btn.classList.remove('is-entering');
      },
      { once: true },
    );
    later(() => btn.classList.remove('is-entering'), 460);
    btn.addEventListener('click', () => {
      if (state.phase === 'revealing' && !state.revealed[cat]) {
        revealCard(cat);
      } else if (state.revealed[cat]) {
        openDetailDialog(card);
      }
    });
    anchor.innerHTML = '';
    anchor.appendChild(btn);
  }

  function markUnrevealedReady() {
    for (const cat of SLOT_ORDER) {
      if (!state.revealed[cat]) {
        const cardBtn = document.querySelector(`#slot-${cat} .oracle-card`);
        if (cardBtn) {
          cardBtn.classList.remove('is-entering');
          cardBtn.classList.add('is-ready-flip');
        }
      }
    }
  }

  function burstParticles(targetEl, rarity) {
    if (prefersReducedMotion() || !targetEl) return;
    const stageRect = document.getElementById('appStage').getBoundingClientRect();
    const r = targetEl.getBoundingClientRect();
    const cx = r.left - stageRect.left + r.width / 2;
    const cy = r.top - stageRect.top + r.height / 2;
    const count = rarity === 'ssr' ? 22 : rarity === 'rare' ? 12 : 6;
    const colors =
      rarity === 'ssr'
        ? ['#fff6d2', '#ffacd1', '#f7cf6c']
        : rarity === 'rare'
          ? ['#e4d1ff', '#ffbcd9', '#b18ae8']
          : ['#ffd8ea', '#ffe7a8'];

    for (let i = 0; i < count; i += 1) {
      const p = document.createElement('span');
      p.className = 'spark-particle';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = (rarity === 'ssr' ? 54 : 36) + Math.random() * 44;
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.setProperty('--vx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
      p.style.setProperty('--vy', `${(Math.sin(angle) * dist).toFixed(1)}px`);
      p.style.setProperty('--sz', `${(rarity === 'ssr' ? 5 + Math.random() * 5 : 4 + Math.random() * 3).toFixed(1)}px`);
      p.style.setProperty('--pc', colors[i % colors.length]);
      els.particleLayer.appendChild(p);
      window.setTimeout(() => p.remove(), 820);
    }
  }

  function revealCard(cat) {
    if (state.revealed[cat]) return;
    const card = state.pickedCards[cat];
    if (!card) return;

    state.revealed[cat] = true;
    const result = store.recordDraw(card.id);
    state.isNewMap[cat] = result.isNew;
    updateDexBadge();

    const slot = document.getElementById(`slot-${cat}`);
    const cardBtn = slot.querySelector('.oracle-card');
    if (cardBtn) {
      cardBtn.classList.remove('is-entering', 'is-ready-flip');
      cardBtn.classList.add('is-flipped');
      const front = cardBtn.querySelector('.card-front');
      if (front) front.removeAttribute('aria-hidden');
      const back = cardBtn.querySelector('.card-back');
      if (back) back.setAttribute('aria-hidden', 'true');
      cardBtn.setAttribute('aria-label', `${card.name}，点击查看详情`);
      burstParticles(cardBtn, card.rarity);
    }
    if (result.isNew) {
      const badge = document.createElement('span');
      badge.className = 'new-badge';
      badge.textContent = 'NEW';
      slot.querySelector('.slot-card-anchor').appendChild(badge);
    }

    audio.unlock();
    audio.playFlip(card.rarity);

    const allDone = SLOT_ORDER.every((c) => state.revealed[c]);
    if (allDone) {
      finishRound();
    }
  }

  function revealAll() {
    if (state.phase !== 'revealing') return;
    els.revealAllBtn.disabled = true;
    const unrevealed = SLOT_ORDER.filter((cat) => !state.revealed[cat]);
    unrevealed.forEach((cat, idx) => {
      later(() => revealCard(cat), idx * (prefersReducedMotion() ? 60 : 210));
    });
  }

  function finishRound() {
    state.phase = 'summary';
    store.recordTrioCompleted();
    state.verdict = Cards.buildComboVerdict(state.pickedCards);

    els.summaryTitle.textContent = state.verdict.title;
    els.summaryText.textContent = state.verdict.summary;
    els.summaryTags.innerHTML = state.verdict.tags
      .map((tag) => `<span class="summary-tag">${tag}</span>`)
      .join('');

    els.revealAllBtn.hidden = true;
    els.shuffleBtn.hidden = true;
    els.revealSigil.hidden = true;
    els.deckStage.classList.add('is-hidden');
    els.summaryBanner.hidden = false;
    setPrompt('轻点任意牌面可查看细节，或生成开饭签长图');
    renderFilterBar();
  }

  function resetToReady() {
    clearTimers();
    state.phase = 'ready';
    state.pickedCards = { main: null, side: null, drink: null };
    state.revealed = { main: false, side: false, drink: false };
    state.isNewMap = { main: false, side: false, drink: false };
    state.pickedIndices.clear();
    state.verdict = null;

    resetSlots();
    els.revealSigil.hidden = true;
    els.summaryBanner.hidden = true;
    els.revealAllBtn.hidden = true;
    els.shuffleBtn.hidden = false;
    els.shuffleBtn.disabled = false;
    els.deckStage.classList.remove('is-hidden');
    els.fanSpread.classList.remove('is-active');
    els.deckStack.classList.remove('is-hidden', 'is-shuffling');
    els.deckStack.classList.add('is-idle');
    renderFilterBar();
    setPrompt('默念此刻想吃的感觉，洗开三张灵感牌');
  }

  // ── 图鉴与详情弹窗 ──
  function renderDex() {
    const dexState = store.getState();
    const stats = store.getStats(Cards.CARDS);
    const pct = stats.totalCount ? Math.round((stats.unlockedCount / stats.totalCount) * 100) : 0;

    els.dexSubtitle.textContent = `已点亮 ${stats.unlockedCount} / ${stats.totalCount} 张牌（${pct}%）`;
    els.dexProgressFill.style.width = `${pct}%`;
    els.dexRarityStats.innerHTML = `
      <span>常规 ${stats.byRarity.common.unlocked}/${stats.byRarity.common.total}</span>
      <span>珍藏 ${stats.byRarity.rare.unlocked}/${stats.byRarity.rare.total}</span>
      <span>秘境 ${stats.byRarity.ssr.unlocked}/${stats.byRarity.ssr.total}</span>
    `;

    const visible =
      state.dexCategory === 'all'
        ? Cards.CARDS
        : Cards.CARDS.filter((c) => c.category === state.dexCategory);

    els.dexGrid.innerHTML = '';
    for (const card of visible) {
      const unlockedEntry = dexState.unlocked[card.id];
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'dex-item' + (unlockedEntry ? '' : ' is-locked');
      item.dataset.rarity = card.rarity;

      if (unlockedEntry) {
        item.innerHTML = `
          ${unlockedEntry.count > 1 ? `<span class="dex-item-count">×${unlockedEntry.count}</span>` : ''}
          <span class="dex-item-num">${card.numeral}</span>
          ${Art.renderCardEmblem(card)}
          <span class="dex-item-name">${card.name}</span>
        `;
      } else {
        item.innerHTML = `
          <span class="dex-item-num">${card.numeral}</span>
          ${Art.renderLockedSVG(card.category)}
          <span class="dex-item-name">${Cards.RARITIES[card.rarity].label} · 未解锁</span>
        `;
      }
      item.addEventListener('click', () => openDetailDialog(card));
      els.dexGrid.appendChild(item);
    }
  }

  function openDexDialog() {
    audio.unlock();
    audio.playPick();
    renderDex();
    els.dexDialog.showModal();
  }

  function formatDate(isoStr) {
    try {
      const d = new Date(isoStr);
      if (Number.isNaN(d.getTime())) return '';
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    } catch (_err) {
      return '';
    }
  }

  function openDetailDialog(card) {
    const entry = store.getState().unlocked[card.id];
    const rarityLabel = Cards.RARITIES[card.rarity].label;
    if (entry) {
      const dateStr = formatDate(entry.firstUnlockedAt);
      els.detailContent.innerHTML = `
        <div class="detail-card-hero" data-rarity="${card.rarity}">
          <div class="card-meta-top">
            <span>${SLOT_LABEL[card.category]}</span>
            <span>${card.numeral}</span>
          </div>
          ${Art.renderCardEmblem(card)}
          <h2 class="detail-title" id="detailTitle">${card.name}</h2>
          <p class="detail-mood">${card.mood}</p>
          <span class="card-rarity-seal" data-rarity="${card.rarity}">${rarityLabel}</span>
        </div>
        <p class="detail-note">${card.tip}</p>
        <p class="detail-meta">已遇见 ${entry.count} 次${dateStr ? ` · 首次点亮于 ${dateStr}` : ''}</p>
      `;
    } else {
      els.detailContent.innerHTML = `
        <div class="detail-card-hero is-locked">
          <div class="card-meta-top">
            <span>${SLOT_LABEL[card.category]}</span>
            <span>${card.numeral}</span>
          </div>
          ${Art.renderLockedSVG(card.category)}
          <h2 class="detail-title" id="detailTitle">尚未启封</h2>
          <p class="detail-mood">${rarityLabel}牌</p>
        </div>
        <p class="detail-note">${card.clue}</p>
      `;
    }
    els.detailDialog.showModal();
  }

  function openPosterDialog() {
    if (!state.verdict || !state.pickedCards.main) return;
    audio.unlock();
    audio.playPick();
    const now = new Date();
    const dateLabel = `${now.getFullYear()} 年 ${now.getMonth() + 1} 月 ${now.getDate()} 日`;
    const dataUrl = Poster.generatePosterDataURL({
      trio: state.pickedCards,
      verdict: state.verdict,
      dateLabel,
    });
    els.posterImg.src = dataUrl;
    els.posterDownloadBtn.href = dataUrl;
    els.posterDialog.showModal();
  }

  // ── 事件绑定 ──
  els.shuffleBtn.addEventListener('click', startShuffle);
  els.revealAllBtn.addEventListener('click', revealAll);
  els.rerollBtn.addEventListener('click', startShuffle);
  els.posterBtn.addEventListener('click', openPosterDialog);
  els.dexBtn.addEventListener('click', openDexDialog);
  els.summaryDexBtn.addEventListener('click', openDexDialog);

  els.muteBtn.addEventListener('click', () => {
    const nextMuted = !store.isMuted();
    store.setMuted(nextMuted);
    updateMuteUI();
    if (!nextMuted) {
      audio.unlock();
      audio.playPick();
    }
  });

  els.dexTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.dex-tab');
    if (!tab) return;
    state.dexCategory = tab.dataset.cat || 'all';
    for (const el of els.dexTabs.querySelectorAll('.dex-tab')) {
      const active = el === tab;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-selected', String(active));
    }
    renderDex();
  });

  els.dexCloseBtn.addEventListener('click', () => els.dexDialog.close());
  els.detailCloseBtn.addEventListener('click', () => els.detailDialog.close());
  els.posterCloseBtn.addEventListener('click', () => els.posterDialog.close());

  wireDialogCloseFallback(els.dexDialog);
  wireDialogCloseFallback(els.detailDialog);
  wireDialogCloseFallback(els.posterDialog);

  // 初始化
  initDustMotes();
  buildDeckStack();
  els.deckStack.classList.add('is-idle');
  renderFilterBar();
  updateDexBadge();
  updateMuteUI();
  resetToReady();
})();
