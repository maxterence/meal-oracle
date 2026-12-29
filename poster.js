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

  function drawPetal(ctx, x, y, rx, ry, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffd6e8';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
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
          ctx.fillText(
            rest + (ctx.measureText(line + chars.slice(i + 1).join('')).width > maxWidth ? '…' : ''),
            x,
            y + row * lineHeight,
          );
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

    // Sakura-lavender-champagne halo medallion
    const grad = ctx.createRadialGradient(0, 0, 6 * s, 0, 0, 48 * s);
    grad.addColorStop(
      0,
      card.rarity === 'ssr'
        ? 'rgba(255,244,196,0.94)'
        : card.rarity === 'rare'
          ? 'rgba(218,196,255,0.62)'
          : 'rgba(255,196,222,0.42)',
    );
    grad.addColorStop(1, 'rgba(255,220,236,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 48 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle =
      card.rarity === 'ssr' ? '#d89b4d' : card.rarity === 'rare' ? '#956bd4' : '#e082aa';
    ctx.lineWidth = 1.6 * s;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.arc(0, 0, 38 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = '#431e33';
    ctx.lineWidth = 2.4 * s;
    if (card.category === 'drink') {
      ctx.fillStyle = card.accent;
      ctx.beginPath();
      ctx.moveTo(-18 * s, -14 * s);
      ctx.lineTo(18 * s, -14 * s);
      ctx.lineTo(13 * s, 26 * s);
      ctx.lineTo(-13 * s, 26 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5f9';
      ctx.beginPath();
      ctx.ellipse(0, -14 * s, 18 * s, 5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#d89b4d';
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(6 * s, -32 * s);
      ctx.lineTo(0, 4 * s);
      ctx.stroke();
    } else if (card.category === 'side') {
      ctx.fillStyle = '#fff9f7';
      ctx.beginPath();
      ctx.ellipse(0, 12 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = card.accent;
      [-12, 0, 12].forEach((ox, idx) => {
        ctx.beginPath();
        ctx.arc(ox * s, (idx === 1 ? -2 : 4) * s, 10 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else {
      ctx.fillStyle = card.accent;
      ctx.beginPath();
      ctx.arc(0, -2 * s, 24 * s, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#9c3a67';
      ctx.beginPath();
      ctx.moveTo(-29 * s, -1 * s);
      ctx.lineTo(29 * s, -1 * s);
      ctx.quadraticCurveTo(25 * s, 25 * s, 0, 26 * s);
      ctx.quadraticCurveTo(-25 * s, 25 * s, -29 * s, -1 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ffe6a8';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.moveTo(-22 * s, 8 * s);
      ctx.lineTo(22 * s, 8 * s);
      ctx.stroke();
      ctx.strokeStyle = '#d89b4d';
      ctx.lineWidth = 2 * s;
      ctx.lineCap = 'round';
      [-9, 2, 12].forEach((ox) => {
        ctx.beginPath();
        ctx.moveTo(ox * s, -18 * s);
        ctx.bezierCurveTo((ox - 5) * s, -26 * s, (ox + 5) * s, -30 * s, ox * s, -37 * s);
        ctx.stroke();
      });
    }

    drawSpark(ctx, 28 * s, -26 * s, 4.8 * s, '#d89b4d');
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

    // Dreamy twilight sakura-rose backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#3b1734');
    bg.addColorStop(0.48, '#662d57');
    bg.addColorStop(1, '#34152f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Soft rose & lavender glows
    const glowTop = ctx.createRadialGradient(width / 2, 220, 20, width / 2, 220, 420);
    glowTop.addColorStop(0, 'rgba(255,192,222,0.34)');
    glowTop.addColorStop(1, 'rgba(255,192,222,0)');
    ctx.fillStyle = glowTop;
    ctx.fillRect(0, 0, width, 680);

    const glowBot = ctx.createRadialGradient(width * 0.78, 980, 20, width * 0.78, 980, 360);
    glowBot.addColorStop(0, 'rgba(202,148,245,0.28)');
    glowBot.addColorStop(1, 'rgba(202,148,245,0)');
    ctx.fillStyle = glowBot;
    ctx.fillRect(0, 620, width, 580);

    // Original 6-point woven star magic circle
    ctx.save();
    ctx.strokeStyle = 'rgba(255,226,168,0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(width / 2, 206, 134, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,198,224,0.20)';
    ctx.setLineDash([5, 8]);
    ctx.beginPath();
    ctx.arc(width / 2, 206, 118, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(width / 2, 92);
    ctx.lineTo(width / 2 + 98, 263);
    ctx.lineTo(width / 2 - 98, 263);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(width / 2, 320);
    ctx.lineTo(width / 2 - 98, 149);
    ctx.lineTo(width / 2 + 98, 149);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Scattered drifting sakura petals
    [
      [92, 160, 12, 6, 0.5, 0.5],
      [648, 210, 14, 7, -0.7, 0.48],
      [118, 650, 10, 5, 0.9, 0.4],
      [632, 670, 13, 6, -0.4, 0.46],
      [84, 1040, 11, 5, -0.6, 0.36],
      [656, 1072, 12, 6, 0.4, 0.42],
    ].forEach(([x, y, rx, ry, rot, a]) => drawPetal(ctx, x, y, rx, ry, rot, a));

    // Double champagne-gold border
    ctx.strokeStyle = '#ffe2a6';
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, 30, 30, width - 60, height - 60, 26);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,204,226,0.48)';
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, 42, 42, width - 84, height - 84, 20);
    ctx.stroke();

    drawSpark(ctx, 64, 64, 7.5, '#ffe8b0');
    drawSpark(ctx, width - 64, 64, 7.5, '#ffd2e6');
    drawSpark(ctx, 64, height - 64, 7.5, '#ffd2e6');
    drawSpark(ctx, width - 64, height - 64, 7.5, '#ffe8b0');

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe2f0';
    ctx.font = `500 22px ${SANS_STACK}`;
    ctx.fillText('✿ 星樱食光 · 魔法三牌阵 ✿', width / 2, 108);

    ctx.fillStyle = '#fff6f9';
    ctx.font = `700 56px ${SERIF_STACK}`;
    ctx.fillText('今日开饭签', width / 2, 178);

    ctx.fillStyle = '#ffe4a8';
    ctx.font = `400 21px ${SANS_STACK}`;
    ctx.fillText(dateLabel || '', width / 2, 218);

    // Three cards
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

      ctx.fillStyle = '#ffe6a8';
      ctx.font = `600 20px ${SERIF_STACK}`;
      ctx.fillText(label, cx + cardW / 2, cardY - 18);

      ctx.save();
      ctx.shadowColor = isSSR ? 'rgba(255,214,128,0.58)' : 'rgba(32,8,24,0.45)';
      ctx.shadowBlur = isSSR ? 28 : 18;
      ctx.shadowOffsetY = 8;

      const paper = ctx.createLinearGradient(cx, cardY, cx, cardY + cardH);
      if (isSSR) {
        paper.addColorStop(0, '#fffdf2');
        paper.addColorStop(0.55, '#ffe6ef');
        paper.addColorStop(1, '#f8d48b');
      } else if (isRare) {
        paper.addColorStop(0, '#fcf9ff');
        paper.addColorStop(1, '#eadfff');
      } else {
        paper.addColorStop(0, '#fffaf8');
        paper.addColorStop(1, '#fae2eb');
      }
      ctx.fillStyle = paper;
      roundRectPath(ctx, cx, cardY, cardW, cardH, 16);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = isSSR ? '#df9f34' : isRare ? '#9e74d9' : '#e092b3';
      ctx.lineWidth = isSSR ? 3.2 : 2;
      roundRectPath(ctx, cx + 1, cardY + 1, cardW - 2, cardH - 2, 16);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(216,155,77,0.44)';
      ctx.lineWidth = 1;
      roundRectPath(ctx, cx + 9, cardY + 9, cardW - 18, cardH - 18, 10);
      ctx.stroke();

      ctx.fillStyle = '#a64a74';
      ctx.font = `600 16px ${SERIF_STACK}`;
      ctx.fillText(card.numeral, cx + cardW / 2, cardY + 34);

      drawVectorEmblem(ctx, card, cx + cardW / 2, cardY + 118, 108);

      ctx.fillStyle = '#431e33';
      ctx.font = `700 23px ${SERIF_STACK}`;
      drawWrappedText(ctx, card.name, cx + cardW / 2, cardY + 216, cardW - 26, 28, 2);

      ctx.fillStyle = '#7f4968';
      ctx.font = `400 15px ${SANS_STACK}`;
      drawWrappedText(ctx, card.mood, cx + cardW / 2, cardY + 264, cardW - 28, 20, 2);

      const badgeFill = isSSR ? '#cf7742' : isRare ? '#7a52ba' : '#c65a8a';
      ctx.fillStyle = badgeFill;
      roundRectPath(ctx, cx + cardW / 2 - 34, cardY + cardH - 44, 68, 24, 12);
      ctx.fill();
      ctx.fillStyle = '#fff9fb';
      ctx.font = `600 14px ${SANS_STACK}`;
      ctx.fillText(rarityLabel[card.rarity] || '常规', cx + cardW / 2, cardY + cardH - 27);
    });

    // Verdict panel
    const panelX = 68;
    const panelY = 696;
    const panelW = width - 136;
    const panelH = 312;

    ctx.fillStyle = 'rgba(64,24,52,0.86)';
    roundRectPath(ctx, panelX, panelY, panelW, panelH, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,222,170,0.68)';
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, panelX, panelY, panelW, panelH, 22);
    ctx.stroke();

    ctx.fillStyle = '#ffe6a8';
    ctx.font = `500 19px ${SANS_STACK}`;
    ctx.fillText('— 今日搭配灵感 —', width / 2, panelY + 52);

    ctx.fillStyle = '#fff6f9';
    ctx.font = `700 40px ${SERIF_STACK}`;
    ctx.fillText(verdict.title, width / 2, panelY + 114);

    ctx.fillStyle = 'rgba(255,238,245,0.9)';
    ctx.font = `400 22px ${SANS_STACK}`;
    drawWrappedText(ctx, verdict.summary, width / 2, panelY + 170, panelW - 76, 34, 2);

    const tags = Array.isArray(verdict.tags) ? verdict.tags.slice(0, 3) : [];
    const tagW = 132;
    const tagGap = 18;
    const tagsStartX = width / 2 - (tags.length * tagW + (tags.length - 1) * tagGap) / 2;
    tags.forEach((tag, i) => {
      const tx = tagsStartX + i * (tagW + tagGap);
      ctx.fillStyle = 'rgba(244,153,191,0.24)';
      roundRectPath(ctx, tx, panelY + 242, tagW, 38, 19);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,214,198,0.58)';
      ctx.lineWidth = 1.2;
      roundRectPath(ctx, tx, panelY + 242, tagW, 38, 19);
      ctx.stroke();
      ctx.fillStyle = '#ffe6a8';
      ctx.font = `500 18px ${SANS_STACK}`;
      ctx.fillText(tag, tx + tagW / 2, panelY + 268);
    });

    ctx.fillStyle = 'rgba(255,226,236,0.82)';
    ctx.font = `400 18px ${SANS_STACK}`;
    ctx.fillText('今日开饭牌 · 仅供娱乐与点餐灵感参考', width / 2, height - 102);

    ctx.fillStyle = 'rgba(255,214,174,0.56)';
    ctx.font = `400 15px ${SANS_STACK}`;
    ctx.fillText('今天，也要好好吃饭', width / 2, height - 68);

    return canvas.toDataURL('image/png');
  }

  return {
    generatePosterDataURL,
  };
});
