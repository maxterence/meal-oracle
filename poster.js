(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.MealOracle = root.MealOracle || {};
  root.MealOracle.Poster = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const SERIF_STACK = '"Noto Serif SC", "Songti SC", "STSong", "PMingLiU", serif';
  const SANS_STACK = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif';

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawSpark(ctx, x, y, r, color) {
    const inner = r * 0.28;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + inner, y - inner);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x + inner, y + inner);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - inner, y + inner);
    ctx.lineTo(x - r, y);
    ctx.lineTo(x - inner, y - inner);
    ctx.closePath();
    ctx.fill();
  }

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const chars = Array.from(String(text || ''));
    let line = '';
    let row = 0;
    for (let i = 0; i < chars.length; i += 1) {
      const testLine = line + chars[i];
      if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
        ctx.fillText(line, x, y + row * lineHeight);
        row += 1;
        line = chars[i];
        if (maxLines && row >= maxLines - 1) {
          let rest = line + chars.slice(i + 1).join('');
          while (rest.length > 1 && ctx.measureText(rest + '…').width > maxWidth) {
            rest = rest.slice(0, -1);
          }
          ctx.fillText(rest + (ctx.measureText(line + chars.slice(i + 1).join('')).width > maxWidth ? '…' : ''), x, y + row * lineHeight);
          return row + 1;
        }
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, y + row * lineHeight);
      row += 1;
    }
    return row;
  }

  function drawVectorEmblem(ctx, card, cx, cy, size) {
    const s = size / 100;
    ctx.save();
    ctx.translate(cx, cy);

    // Halo medallion
    const grad = ctx.createRadialGradient(0, 0, 6 * s, 0, 0, 48 * s);
    grad.addColorStop(0, card.rarity === 'ssr' ? 'rgba(247,226,168,0.85)' : 'rgba(212,175,99,0.22)');
    grad.addColorStop(1, 'rgba(212,175,99,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 48 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = card.rarity === 'ssr' ? '#c89e4c' : card.accent;
    ctx.lineWidth = 1.6 * s;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(0, 0, 38 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Pure Canvas 2D vector motif per category so canvas is never tainted
    ctx.strokeStyle = '#241d17';
    ctx.lineWidth = 2.4 * s;
    if (card.category === 'drink') {
      // Cup
      ctx.fillStyle = card.accent;
      ctx.beginPath();
      ctx.moveTo(-18 * s, -14 * s);
      ctx.lineTo(18 * s, -14 * s);
      ctx.lineTo(13 * s, 26 * s);
      ctx.lineTo(-13 * s, 26 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cream rim
      ctx.fillStyle = '#fff5e3';
      ctx.beginPath();
      ctx.ellipse(0, -14 * s, 18 * s, 5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Straw
      ctx.strokeStyle = '#c89e4c';
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(6 * s, -32 * s);
      ctx.lineTo(0, 4 * s);
      ctx.stroke();
    } else if (card.category === 'side') {
      // Plate
      ctx.fillStyle = '#f8f2e4';
      ctx.beginPath();
      ctx.ellipse(0, 12 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Three savory bites
      ctx.fillStyle = card.accent;
      [-12, 0, 12].forEach((ox, idx) => {
        ctx.beginPath();
        ctx.arc(ox * s, (idx === 1 ? -2 : 4) * s, 10 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else {
      // Bowl
      ctx.fillStyle = card.accent;
      ctx.beginPath();
      ctx.arc(0, -2 * s, 24 * s, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#183638';
      ctx.beginPath();
      ctx.moveTo(-29 * s, -1 * s);
      ctx.lineTo(29 * s, -1 * s);
      ctx.quadraticCurveTo(25 * s, 25 * s, 0, 26 * s);
      ctx.quadraticCurveTo(-25 * s, 25 * s, -29 * s, -1 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gold bowl stripe
      ctx.strokeStyle = '#d4af63';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.moveTo(-22 * s, 8 * s);
      ctx.lineTo(22 * s, 8 * s);
      ctx.stroke();
      // Steam swirls
      ctx.strokeStyle = '#c89e4c';
      ctx.lineWidth = 2 * s;
      ctx.lineCap = 'round';
      [-9, 2, 12].forEach((ox) => {
        ctx.beginPath();
        ctx.moveTo(ox * s, -18 * s);
        ctx.bezierCurveTo((ox - 5) * s, -26 * s, (ox + 5) * s, -30 * s, ox * s, -37 * s);
        ctx.stroke();
      });
    }

    drawSpark(ctx, 28 * s, -26 * s, 4.5 * s, '#c89e4c');
    ctx.restore();
  }

  function generatePosterDataURL(payload) {
    const { trio, verdict, dateLabel } = payload;
    const width = 750;
    const height = 1200;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Deep velvet emerald backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#071617');
    bg.addColorStop(0.45, '#0e282a');
    bg.addColorStop(1, '#09191b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle candle glow behind top emblem
    const glow = ctx.createRadialGradient(width / 2, 230, 20, width / 2, 230, 390);
    glow.addColorStop(0, 'rgba(222,182,99,0.20)');
    glow.addColorStop(1, 'rgba(222,182,99,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, 650);

    // Decorative astrolabe ring
    ctx.save();
    ctx.strokeStyle = 'rgba(212,175,99,0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(width / 2, 205, 130, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.arc(width / 2, 205, 114, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Outer double gold frame
    ctx.strokeStyle = '#c89e4c';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, 30, 30, width - 60, height - 60, 24);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(212,175,99,0.42)';
    ctx.lineWidth = 1;
    roundRectPath(ctx, 42, 42, width - 84, height - 84, 18);
    ctx.stroke();

    // Corner stars
    drawSpark(ctx, 64, 64, 7, '#e2be70');
    drawSpark(ctx, width - 64, 64, 7, '#e2be70');
    drawSpark(ctx, 64, height - 64, 7, '#e2be70');
    drawSpark(ctx, width - 64, height - 64, 7, '#e2be70');

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(232,199,123,0.88)';
    ctx.font = `500 22px ${SANS_STACK}`;
    ctx.fillText('✦ 深夜食堂 · 灵感三牌阵 ✦', width / 2, 108);

    ctx.fillStyle = '#f8eed8';
    ctx.font = `700 56px ${SERIF_STACK}`;
    ctx.fillText('今日开饭签', width / 2, 178);

    ctx.fillStyle = 'rgba(212,175,99,0.8)';
    ctx.font = `400 21px ${SANS_STACK}`;
    ctx.fillText(dateLabel || '', width / 2, 218);

    // Three drawn cards
    const slots = [
      { label: '主食', card: trio.main },
      { label: '配菜', card: trio.side },
      { label: '饮品', card: trio.drink },
    ];
    const rarityLabel = { common: '常规', rare: '珍藏', ssr: '秘境' };
    const cardW = 204;
    const cardH = 344;
    const gap = 22;
    const startX = (width - (cardW * 3 + gap * 2)) / 2;
    const cardY = 290;

    slots.forEach(({ label, card }, idx) => {
      const cx = startX + idx * (cardW + gap);
      const isSSR = card.rarity === 'ssr';
      const isRare = card.rarity === 'rare';

      // Slot header above card
      ctx.fillStyle = 'rgba(232,199,123,0.85)';
      ctx.font = `600 20px ${SERIF_STACK}`;
      ctx.fillText(label, cx + cardW / 2, cardY - 18);

      // Card shadow & glow
      ctx.save();
      ctx.shadowColor = isSSR ? 'rgba(238,198,104,0.45)' : 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = isSSR ? 26 : 18;
      ctx.shadowOffsetY = 8;

      const paper = ctx.createLinearGradient(cx, cardY, cx, cardY + cardH);
      paper.addColorStop(0, isSSR ? '#fdf4d8' : '#faf3e4');
      paper.addColorStop(1, isSSR ? '#f3deaa' : '#eee0c4');
      ctx.fillStyle = paper;
      roundRectPath(ctx, cx, cardY, cardW, cardH, 16);
      ctx.fill();
      ctx.restore();

      // Border
      ctx.strokeStyle = isSSR ? '#c9932e' : isRare ? '#5f9c92' : '#c89e4c';
      ctx.lineWidth = isSSR ? 3.2 : 2;
      roundRectPath(ctx, cx + 1, cardY + 1, cardW - 2, cardH - 2, 16);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(180,140,68,0.38)';
      ctx.lineWidth = 1;
      roundRectPath(ctx, cx + 9, cardY + 9, cardW - 18, cardH - 18, 10);
      ctx.stroke();

      // Numeral
      ctx.fillStyle = '#8b6f3f';
      ctx.font = `600 16px ${SERIF_STACK}`;
      ctx.fillText(card.numeral, cx + cardW / 2, cardY + 34);

      // Emblem
      drawVectorEmblem(ctx, card, cx + cardW / 2, cardY + 118, 108);

      // Dish Name
      ctx.fillStyle = '#241d17';
      ctx.font = `700 23px ${SERIF_STACK}`;
      drawWrappedText(ctx, card.name, cx + cardW / 2, cardY + 216, cardW - 26, 28, 2);

      // Mood line
      ctx.fillStyle = '#6c5a43';
      ctx.font = `400 15px ${SANS_STACK}`;
      drawWrappedText(ctx, card.mood, cx + cardW / 2, cardY + 264, cardW - 28, 20, 2);

      // Rarity seal
      const badgeColor = isSSR ? '#9d6a16' : isRare ? '#2a6f67' : '#7b6a52';
      ctx.fillStyle = badgeColor;
      roundRectPath(ctx, cx + cardW / 2 - 34, cardY + cardH - 44, 68, 24, 12);
      ctx.fill();
      ctx.fillStyle = '#fff9ec';
      ctx.font = `600 14px ${SANS_STACK}`;
      ctx.fillText(rarityLabel[card.rarity] || '常规', cx + cardW / 2, cardY + cardH - 27);
    });

    // Verdict card panel
    const panelX = 68;
    const panelY = 696;
    const panelW = width - 136;
    const panelH = 312;

    ctx.fillStyle = 'rgba(13,38,40,0.82)';
    roundRectPath(ctx, panelX, panelY, panelW, panelH, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212,175,99,0.62)';
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, panelX, panelY, panelW, panelH, 20);
    ctx.stroke();

    ctx.fillStyle = '#e6c67d';
    ctx.font = `500 19px ${SANS_STACK}`;
    ctx.fillText('— 今日搭配灵感 —', width / 2, panelY + 52);

    ctx.fillStyle = '#fbf1da';
    ctx.font = `700 40px ${SERIF_STACK}`;
    ctx.fillText(verdict.title, width / 2, panelY + 114);

    ctx.fillStyle = 'rgba(244,233,208,0.88)';
    ctx.font = `400 22px ${SANS_STACK}`;
    drawWrappedText(ctx, verdict.summary, width / 2, panelY + 170, panelW - 76, 34, 2);

    // Tags
    const tags = Array.isArray(verdict.tags) ? verdict.tags.slice(0, 3) : [];
    const tagW = 132;
    const tagGap = 18;
    const tagsStartX = width / 2 - (tags.length * tagW + (tags.length - 1) * tagGap) / 2;
    tags.forEach((tag, i) => {
      const tx = tagsStartX + i * (tagW + tagGap);
      ctx.fillStyle = 'rgba(212,175,99,0.16)';
      roundRectPath(ctx, tx, panelY + 242, tagW, 38, 19);
      ctx.fill();
      ctx.strokeStyle = 'rgba(212,175,99,0.55)';
      ctx.lineWidth = 1.1;
      roundRectPath(ctx, tx, panelY + 242, tagW, 38, 19);
      ctx.stroke();
      ctx.fillStyle = '#f1d691';
      ctx.font = `500 18px ${SANS_STACK}`;
      ctx.fillText(tag, tx + tagW / 2, panelY + 268);
    });

    // Footer compliance note
    ctx.fillStyle = 'rgba(212,175,99,0.68)';
    ctx.font = `400 18px ${SANS_STACK}`;
    ctx.fillText('今日开饭牌 · 仅供娱乐与点餐灵感参考', width / 2, height - 102);

    ctx.fillStyle = 'rgba(212,175,99,0.36)';
    ctx.font = `400 15px ${SANS_STACK}`;
    ctx.fillText('今天，也要好好吃饭', width / 2, height - 68);

    return canvas.toDataURL('image/png');
  }

  return {
    generatePosterDataURL,
  };
});
