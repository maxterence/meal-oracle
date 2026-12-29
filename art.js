(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.MealOracle = root.MealOracle || {};
  root.MealOracle.Art = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  function spark(x, y, r, color) {
    const inner = (r * 0.28).toFixed(1);
    return `<path d="M${x} ${y - r} L${x + Number(inner)} ${y - Number(inner)} L${x + r} ${y} L${x + Number(inner)} ${y + Number(inner)} L${x} ${y + r} L${x - Number(inner)} ${y + Number(inner)} L${x - r} ${y} L${x - Number(inner)} ${y - Number(inner)} Z" fill="${color}"/>`;
  }

  function steam(xOffsets, yTop, color) {
    return xOffsets
      .map(
        (x, i) =>
          `<path d="M${x} ${yTop + 14} C${x - 4} ${yTop + 7}, ${x + 4} ${yTop + 5}, ${x + (i % 2 === 0 ? -1 : 1)} ${yTop}" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" opacity="0.72"/>`,
      )
      .join('');
  }

  function medallionBackdrop(card) {
    const gold = '#d89b4d';
    const rose = '#e06d9f';
    const lavender = '#9d76d8';
    const accent = card.accent || gold;
    if (card.rarity === 'ssr') {
      const rays = Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const x1 = (60 + Math.cos(a) * 40).toFixed(1);
        const y1 = (60 + Math.sin(a) * 40).toFixed(1);
        const x2 = (60 + Math.cos(a) * (i % 2 === 0 ? 52 : 46)).toFixed(1);
        const y2 = (60 + Math.sin(a) * (i % 2 === 0 ? 52 : 46)).toFixed(1);
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 2 === 0 ? gold : rose}" stroke-width="1.4" opacity="0.82"/>`;
      }).join('');
      return `
        <defs>
          <radialGradient id="g-${card.id}" cx="50%" cy="46%" r="52%">
            <stop offset="0%" stop-color="#fff4c4" stop-opacity="0.96"/>
            <stop offset="52%" stop-color="#ffbcd8" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#fce4ee" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="52" fill="url(#g-${card.id})"/>
        ${rays}
        <circle cx="60" cy="60" r="41" fill="none" stroke="${gold}" stroke-width="1.5"/>
        <circle cx="60" cy="60" r="36" fill="none" stroke="${rose}" stroke-width="0.9" stroke-dasharray="2.5 3.5"/>
        ${spark(20, 25, 4.8, gold)}
        ${spark(101, 29, 4.2, rose)}
        ${spark(96, 94, 4.4, gold)}
      `;
    }
    if (card.rarity === 'rare') {
      return `
        <defs>
          <radialGradient id="g-${card.id}" cx="50%" cy="48%" r="48%">
            <stop offset="0%" stop-color="#dfd0ff" stop-opacity="0.58"/>
            <stop offset="100%" stop-color="#f7ecff" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="46" fill="url(#g-${card.id})"/>
        <path d="M24 68 A37 37 0 1 1 96 68" fill="none" stroke="${lavender}" stroke-width="1.3" opacity="0.82"/>
        <circle cx="60" cy="60" r="39" fill="none" stroke="${rose}" stroke-width="1" stroke-dasharray="3 4" opacity="0.65"/>
        ${spark(24, 29, 3.8, gold)}
        ${spark(97, 33, 3.4, lavender)}
      `;
    }
    return `
      <circle cx="60" cy="60" r="41" fill="#f7b4cf" opacity="0.24"/>
      <circle cx="60" cy="60" r="37" fill="none" stroke="${accent}" stroke-width="1" opacity="0.42"/>
      <circle cx="60" cy="60" r="43" fill="none" stroke="${rose}" stroke-width="0.9" opacity="0.48"/>
      ${spark(92, 27, 3, gold)}
      ${spark(26, 92, 2.2, rose)}
    `;
  }

  function dishGlyph(card) {
    const ink = '#241d17';
    const gold = '#d4af63';
    const c = card.accent;
    switch (card.id) {
      // 主食
      case 'main-01': // 黄金蛋炒饭
        return `
          ${steam([52, 62], 24, gold)}
          <path d="M28 60 Q60 28 92 60 Z" fill="#f2cf78" stroke="${ink}" stroke-width="2"/>
          <ellipse cx="48" cy="48" rx="4" ry="2.6" fill="#d99a3c" transform="rotate(-18 48 48)"/>
          <ellipse cx="64" cy="44" rx="4.5" ry="2.8" fill="#d99a3c" transform="rotate(15 64 44)"/>
          <circle cx="56" cy="53" r="2.2" fill="#4f8b55"/>
          <circle cx="72" cy="52" r="2" fill="#4f8b55"/>
          <circle cx="42" cy="55" r="1.9" fill="#4f8b55"/>
          <path d="M24 60 H96 C94 82 79 90 60 90 C41 90 26 82 24 60 Z" fill="#1d3c3d" stroke="${ink}" stroke-width="2"/>
          <path d="M31 67 H89" stroke="${gold}" stroke-width="1.3" opacity="0.7"/>
          <line x1="74" y1="30" x2="94" y2="54" stroke="#8a5a33" stroke-width="3" stroke-linecap="round"/>
        `;
      case 'main-02': // 番茄牛腩拌面
        return `
          ${steam([48, 60, 72], 22, c)}
          <path d="M24 58 H96 C94 82 78 90 60 90 C42 90 26 82 24 58 Z" fill="#f8efe0" stroke="${ink}" stroke-width="2"/>
          <ellipse cx="60" cy="58" rx="33" ry="9" fill="#d66041" stroke="${ink}" stroke-width="1.6"/>
          <path d="M36 58 Q48 49 60 58 T84 58" fill="none" stroke="#f5d58c" stroke-width="2.5"/>
          <rect x="44" y="49" width="11" height="8" rx="3" fill="#7c3e2a" stroke="${ink}" stroke-width="1.3"/>
          <circle cx="72" cy="51" r="6" fill="#d94e3b" stroke="${ink}" stroke-width="1.3"/>
          <path d="M28 69 Q60 76 92 69" fill="none" stroke="${c}" stroke-width="1.6" opacity="0.65"/>
        `;
      case 'main-03': // 沙县鸡腿饭
        return `
          <ellipse cx="60" cy="65" rx="35" ry="21" fill="#f6ecda" stroke="${ink}" stroke-width="2"/>
          <ellipse cx="60" cy="64" rx="28" ry="15" fill="#fffaf0" stroke="${gold}" stroke-width="1"/>
          <ellipse cx="52" cy="57" rx="15" ry="10" fill="#a85e2b" stroke="${ink}" stroke-width="1.8" transform="rotate(-14 52 57)"/>
          <line x1="65" y1="53" x2="77" y2="49" stroke="#f3eadb" stroke-width="4" stroke-linecap="round"/>
          <circle cx="76" cy="48" r="3" fill="#f3eadb" stroke="${ink}" stroke-width="1.2"/>
          <ellipse cx="73" cy="68" rx="7" ry="5.5" fill="#9c6a38" stroke="${ink}" stroke-width="1.4"/>
          <path d="M36 69 Q42 62 48 69 T58 70" fill="#4f915d" stroke="${ink}" stroke-width="1.2"/>
        `;
      case 'main-04': // 鲜虾云吞面
        return `
          ${steam([54, 67], 23, c)}
          <path d="M24 58 H96 C93 83 78 90 60 90 C42 90 27 83 24 58 Z" fill="#1b3c3f" stroke="${ink}" stroke-width="2"/>
          <ellipse cx="60" cy="58" rx="33" ry="9" fill="#e9d29c" stroke="${ink}" stroke-width="1.6"/>
          <path d="M36 58 Q46 53 56 59 T78 57" fill="none" stroke="#f7e3ab" stroke-width="2.2"/>
          <path d="M40 53 Q47 41 56 53 Q48 60 40 53 Z" fill="#fff3e2" stroke="${ink}" stroke-width="1.4"/>
          <path d="M58 51 Q66 39 75 51 Q66 58 58 51 Z" fill="#fff3e2" stroke="${ink}" stroke-width="1.4"/>
          <circle cx="48" cy="51" r="3" fill="#e07b5d"/>
          <circle cx="67" cy="49" r="3" fill="#e07b5d"/>
          <line x1="28" y1="69" x2="92" y2="69" stroke="${gold}" stroke-width="1.4"/>
        `;
      case 'main-05': // 烤鸡腿能量碗
        return `
          <path d="M24 56 H96 C93 81 78 90 60 90 C42 90 27 81 24 56 Z" fill="#2c4a3e" stroke="${ink}" stroke-width="2"/>
          <circle cx="44" cy="52" r="10" fill="#5b9659" stroke="${ink}" stroke-width="1.5"/>
          <circle cx="74" cy="50" r="10" fill="#e29945" stroke="${ink}" stroke-width="1.5"/>
          <ellipse cx="59" cy="52" rx="13" ry="8" fill="#a86838" stroke="${ink}" stroke-width="1.6"/>
          <circle cx="60" cy="44" r="5" fill="#e46049" stroke="${ink}" stroke-width="1.2"/>
          <path d="M35 67 Q60 74 85 67" fill="none" stroke="${gold}" stroke-width="1.2"/>
        `;
      case 'main-06': // 鲜肉小笼包
        return `
          ${steam([46, 60, 74], 20, '#c89e4c')}
          <ellipse cx="60" cy="64" rx="33" ry="15" fill="#c79b5c" stroke="${ink}" stroke-width="2"/>
          <path d="M27 64 V74 C27 84 93 84 93 74 V64" fill="#a97d42" stroke="${ink}" stroke-width="2"/>
          <path d="M40 60 Q48 45 56 60 Z" fill="#fbf3e6" stroke="${ink}" stroke-width="1.5"/>
          <path d="M56 54 Q64 39 72 54 Z" fill="#fbf3e6" stroke="${ink}" stroke-width="1.5"/>
          <path d="M62 63 Q71 48 80 63 Z" fill="#fbf3e6" stroke="${ink}" stroke-width="1.5"/>
          <circle cx="48" cy="52" r="1.4" fill="${gold}"/>
          <circle cx="64" cy="46" r="1.4" fill="${gold}"/>
          <circle cx="71" cy="55" r="1.4" fill="${gold}"/>
        `;
      case 'main-07': // 川味口水鸡拌饭
        return `
          <path d="M25 58 H95 C92 82 78 90 60 90 C42 90 28 82 25 58 Z" fill="#f7eddc" stroke="${ink}" stroke-width="2"/>
          <ellipse cx="60" cy="57" rx="31" ry="9" fill="#c93e31" stroke="${ink}" stroke-width="1.5"/>
          <rect x="40" y="47" width="16" height="9" rx="4" fill="#e7be89" stroke="${ink}" stroke-width="1.4"/>
          <rect x="59" y="45" width="16" height="9" rx="4" fill="#e7be89" stroke="${ink}" stroke-width="1.4"/>
          <circle cx="48" cy="57" r="2.2" fill="#f2cf7e"/>
          <circle cx="66" cy="58" r="2.2" fill="#f2cf7e"/>
          <circle cx="76" cy="55" r="2" fill="#4f8b55"/>
          <path d="M40 72 Q60 77 80 72" fill="none" stroke="${c}" stroke-width="1.7"/>
        `;
      case 'main-08': // 日式豚骨拉面
        return `
          ${steam([46, 60, 74], 19, gold)}
          <line x1="25" y1="36" x2="96" y2="30" stroke="#7d4a2c" stroke-width="3" stroke-linecap="round"/>
          <path d="M22 57 H98 C95 83 80 91 60 91 C40 91 25 83 22 57 Z" fill="#1b2d31" stroke="${ink}" stroke-width="2"/>
          <ellipse cx="60" cy="57" rx="34" ry="10" fill="#f2e4c4" stroke="${ink}" stroke-width="1.6"/>
          <circle cx="46" cy="55" r="8" fill="#c27a4d" stroke="${ink}" stroke-width="1.5"/>
          <ellipse cx="68" cy="54" rx="7" ry="9" fill="#fffaf0" stroke="${ink}" stroke-width="1.4"/>
          <circle cx="68" cy="55" r="4" fill="#e6922c"/>
          <path d="M31 68 H89" stroke="${gold}" stroke-width="1.5" stroke-dasharray="4 3"/>
          <rect x="78" y="42" width="10" height="14" rx="1" fill="#234033" stroke="${ink}" stroke-width="1.2" transform="rotate(14 83 49)"/>
        `;
      case 'main-09': // 韩式石锅拌饭
        return `
          ${steam([50, 62, 72], 20, '#e36a48')}
          <path d="M26 57 H94 L88 84 Q60 93 32 84 Z" fill="#2a292b" stroke="${ink}" stroke-width="2"/>
          <ellipse cx="60" cy="57" rx="32" ry="10" fill="#e8cfa2" stroke="${ink}" stroke-width="1.5"/>
          <path d="M33 56 A26 8 0 0 1 56 49 L60 57 Z" fill="#5e9958"/>
          <path d="M60 57 L64 49 A26 8 0 0 1 87 56 Z" fill="#db763d"/>
          <circle cx="60" cy="55" r="8" fill="#fffaf0" stroke="${ink}" stroke-width="1.4"/>
          <circle cx="60" cy="55" r="4.2" fill="#e0522b"/>
          <rect x="20" y="62" width="7" height="5" rx="2" fill="#2a292b" stroke="${gold}" stroke-width="1.1"/>
          <rect x="93" y="62" width="7" height="5" rx="2" fill="#2a292b" stroke="${gold}" stroke-width="1.1"/>
        `;
      case 'main-10': // 潮汕牛肉粿条
        return `
          ${steam([49, 64], 21, '#7fc2aa')}
          <path d="M24 58 H96 C92 82 78 90 60 90 C42 90 28 82 24 58 Z" fill="#f7f2e7" stroke="${ink}" stroke-width="2"/>
          <ellipse cx="60" cy="58" rx="33" ry="9" fill="#d9e5d1" stroke="${ink}" stroke-width="1.5"/>
          <path d="M36 58 Q48 53 60 59 T84 57" fill="none" stroke="#fffdf7" stroke-width="3"/>
          <ellipse cx="47" cy="52" rx="9" ry="5" fill="#c77667" stroke="${ink}" stroke-width="1.3"/>
          <ellipse cx="69" cy="51" rx="9" ry="5" fill="#b46358" stroke="${ink}" stroke-width="1.3"/>
          <circle cx="60" cy="60" r="2" fill="#4f8b55"/>
          <circle cx="52" cy="61" r="1.8" fill="#d4a259"/>
          <path d="M30 70 H90" stroke="${c}" stroke-width="2" stroke-dasharray="3 3"/>
        `;
      case 'main-11': // 腊味双拼煲仔饭
        return `
          ${steam([48, 60, 72], 19, gold)}
          <path d="M26 57 H94 C93 80 79 88 60 88 C41 88 27 80 26 57 Z" fill="#5e3326" stroke="${ink}" stroke-width="2"/>
          <path d="M90 63 L103 60 L103 68 L90 71 Z" fill="#5e3326" stroke="${ink}" stroke-width="1.8"/>
          <ellipse cx="60" cy="56" rx="31" ry="9" fill="#f2d9a4" stroke="${ink}" stroke-width="1.5"/>
          <ellipse cx="46" cy="54" rx="7" ry="4" fill="#9c2f29" stroke="${ink}" stroke-width="1.2" transform="rotate(-18 46 54)"/>
          <ellipse cx="59" cy="51" rx="7" ry="4" fill="#9c2f29" stroke="${ink}" stroke-width="1.2" transform="rotate(10 59 51)"/>
          <ellipse cx="73" cy="54" rx="7" ry="4" fill="#6f3629" stroke="${ink}" stroke-width="1.2" transform="rotate(-8 73 54)"/>
          <circle cx="55" cy="59" r="3" fill="#4b8a4e"/>
          <circle cx="66" cy="59" r="3" fill="#4b8a4e"/>
        `;
      case 'main-12': // 黑松露菌菇烩饭 SSR
        return `
          ${steam([52, 68], 18, gold)}
          <path d="M18 60 H102 C99 78 82 88 60 88 C38 88 21 78 18 60 Z" fill="#f8f0dc" stroke="${gold}" stroke-width="2.2"/>
          <ellipse cx="60" cy="58" rx="34" ry="11" fill="#e9dfc0" stroke="${ink}" stroke-width="1.5"/>
          <path d="M44 54 C44 42 58 42 58 54 Z" fill="#70543f" stroke="${ink}" stroke-width="1.5"/>
          <rect x="49" y="54" width="4" height="5" fill="#d9c6a3"/>
          <path d="M62 52 C62 39 78 39 78 52 Z" fill="#4b3a2e" stroke="${ink}" stroke-width="1.5"/>
          <rect x="68" y="52" width="4" height="6" fill="#d9c6a3"/>
          <circle cx="56" cy="60" r="3.5" fill="#2b211b" stroke="${gold}" stroke-width="1"/>
          ${spark(60, 32, 5.5, gold)}
        `;

      // 配菜
      case 'side-01': // 拍黄瓜
        return `
          <ellipse cx="60" cy="68" rx="35" ry="15" fill="#f7f0e1" stroke="${ink}" stroke-width="2"/>
          <rect x="36" y="53" width="22" height="12" rx="4" fill="#63aa69" stroke="${ink}" stroke-width="1.6" transform="rotate(-12 47 59)"/>
          <rect x="57" y="48" width="22" height="12" rx="4" fill="#4d8f56" stroke="${ink}" stroke-width="1.6" transform="rotate(14 68 54)"/>
          <rect x="48" y="59" width="22" height="12" rx="4" fill="#7ac07b" stroke="${ink}" stroke-width="1.6" transform="rotate(5 59 65)"/>
          <circle cx="56" cy="54" r="2.2" fill="#d44c3c"/>
          <circle cx="64" cy="66" r="1.8" fill="#f4e6b8"/>
        `;
      case 'side-02': // 冰镇盐水毛豆
        return `
          <path d="M30 67 C28 52 52 38 72 44 C82 47 82 59 70 65 C55 72 34 78 30 67 Z" fill="#6da357" stroke="${ink}" stroke-width="2"/>
          <circle cx="44" cy="63" r="6" fill="#89bd6e" stroke="${ink}" stroke-width="1.3"/>
          <circle cx="57" cy="56" r="6" fill="#89bd6e" stroke="${ink}" stroke-width="1.3"/>
          <circle cx="69" cy="52" r="5.2" fill="#89bd6e" stroke="${ink}" stroke-width="1.3"/>
          <path d="M40 76 C50 66 74 58 88 68 C88 79 66 88 45 84 Z" fill="#598d46" stroke="${ink}" stroke-width="2"/>
          <circle cx="55" cy="76" r="5" fill="#7eb162"/>
          <circle cx="69" cy="73" r="5" fill="#7eb162"/>
        `;
      case 'side-03': // 椒盐甜玉米
        return `
          <ellipse cx="60" cy="68" rx="34" ry="16" fill="#1d3a3b" stroke="${ink}" stroke-width="2"/>
          <circle cx="44" cy="63" r="5.5" fill="#f0c854" stroke="${ink}" stroke-width="1.3"/>
          <circle cx="56" cy="58" r="5.5" fill="#e5b33d" stroke="${ink}" stroke-width="1.3"/>
          <circle cx="68" cy="60" r="5.5" fill="#f5d56c" stroke="${ink}" stroke-width="1.3"/>
          <circle cx="76" cy="66" r="5" fill="#e2a935" stroke="${ink}" stroke-width="1.3"/>
          <circle cx="52" cy="67" r="5" fill="#f6d874" stroke="${ink}" stroke-width="1.3"/>
          <circle cx="64" cy="68" r="5.2" fill="#eab843" stroke="${ink}" stroke-width="1.3"/>
          <circle cx="60" cy="50" r="2" fill="#fff7dc"/>
          <circle cx="48" cy="52" r="1.6" fill="#4f8b55"/>
        `;
      case 'side-04': // 蒜蓉西兰花
        return `
          <ellipse cx="60" cy="76" rx="30" ry="11" fill="#f6eee0" stroke="${ink}" stroke-width="1.8"/>
          <path d="M52 76 L55 56 H65 L68 76 Z" fill="#82b470" stroke="${ink}" stroke-width="1.8"/>
          <circle cx="46" cy="53" r="12" fill="#3f7f58" stroke="${ink}" stroke-width="1.8"/>
          <circle cx="60" cy="44" r="13" fill="#4f9668" stroke="${ink}" stroke-width="1.8"/>
          <circle cx="74" cy="53" r="12" fill="#3d7854" stroke="${ink}" stroke-width="1.8"/>
          <circle cx="57" cy="41" r="2.2" fill="#f5e7bf"/>
          <circle cx="68" cy="49" r="2" fill="#f5e7bf"/>
        `;
      case 'side-05': // 蜜汁烤鸡翅
        return `
          <ellipse cx="60" cy="74" rx="34" ry="13" fill="#f7eddc" stroke="${ink}" stroke-width="2"/>
          <path d="M32 64 C30 48 56 40 76 50 C88 56 86 70 70 70 C54 70 36 74 32 64 Z" fill="#b95c2d" stroke="${ink}" stroke-width="2"/>
          <path d="M40 58 Q56 49 72 56" fill="none" stroke="#ebba78" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="46" cy="61" r="1.4" fill="#fff1cc"/>
          <circle cx="58" cy="60" r="1.4" fill="#fff1cc"/>
          <circle cx="68" cy="62" r="1.4" fill="#fff1cc"/>
        `;
      case 'side-06': // 冰糖烤红薯
        return `
          ${steam([54, 66], 23, gold)}
          <path d="M26 70 C28 50 56 38 86 48 C96 52 94 68 78 76 C56 86 24 84 26 70 Z" fill="#8e4332" stroke="${ink}" stroke-width="2"/>
          <path d="M42 62 C52 50 72 48 80 56 C74 68 52 72 42 62 Z" fill="#f0a83e" stroke="${ink}" stroke-width="1.5"/>
          <path d="M52 57 Q63 53 71 58" fill="none" stroke="#ffe49c" stroke-width="2"/>
        `;
      case 'side-07': // 藤椒麻辣鸭脖
        return `
          <ellipse cx="60" cy="70" rx="35" ry="15" fill="#1e2d30" stroke="${gold}" stroke-width="1.6"/>
          <rect x="33" y="54" width="38" height="13" rx="6.5" fill="#9c322b" stroke="${ink}" stroke-width="1.8" transform="rotate(-14 52 60)"/>
          <rect x="46" y="61" width="38" height="13" rx="6.5" fill="#7d2520" stroke="${ink}" stroke-width="1.8" transform="rotate(8 65 67)"/>
          <circle cx="40" cy="52" r="2.2" fill="#e54d39"/>
          <circle cx="79" cy="56" r="2.2" fill="#63aa69"/>
          <circle cx="62" cy="71" r="1.5" fill="#f7e2b2"/>
        `;
      case 'side-08': // 章鱼小丸子
        return `
          ${steam([52, 68], 22, gold)}
          <path d="M24 68 L34 84 H86 L96 68 Z" fill="#8a5a36" stroke="${ink}" stroke-width="2"/>
          <circle cx="44" cy="62" r="11" fill="#e5a65b" stroke="${ink}" stroke-width="1.8"/>
          <circle cx="60" cy="56" r="12" fill="#e5a65b" stroke="${ink}" stroke-width="1.8"/>
          <circle cx="76" cy="62" r="11" fill="#e5a65b" stroke="${ink}" stroke-width="1.8"/>
          <path d="M36 60 Q44 52 52 60 M51 54 Q60 45 69 54 M68 60 Q76 52 84 60" fill="none" stroke="#613320" stroke-width="2.5"/>
          <circle cx="60" cy="49" r="1.8" fill="#4f8b55"/>
          <line x1="78" y1="30" x2="64" y2="50" stroke="#7d4a2c" stroke-width="2.4" stroke-linecap="round"/>
        `;
      case 'side-09': // 炙烤明太子玉子烧
        return `
          <ellipse cx="60" cy="76" rx="34" ry="11" fill="#1c393c" stroke="${gold}" stroke-width="1.4"/>
          <rect x="33" y="51" width="28" height="24" rx="7" fill="#f2c459" stroke="${ink}" stroke-width="1.8"/>
          <rect x="55" y="46" width="32" height="27" rx="8" fill="#f6cf70" stroke="${ink}" stroke-width="1.8"/>
          <path d="M62 56 Q71 50 80 56" fill="none" stroke="#d96747" stroke-width="4" stroke-linecap="round"/>
          <circle cx="47" cy="63" r="6" fill="none" stroke="#c99031" stroke-width="1.6"/>
        `;
      case 'side-10': // 金脆五花肉配生菜 SSR
        return `
          <path d="M24 68 Q34 40 60 46 Q86 40 96 68 Q60 88 24 68 Z" fill="#5e9e62" stroke="${ink}" stroke-width="1.8"/>
          <rect x="36" y="48" width="48" height="10" rx="3" fill="#cf983e" stroke="${ink}" stroke-width="1.6"/>
          <rect x="36" y="58" width="48" height="8" rx="2" fill="#f5e6cf" stroke="${ink}" stroke-width="1.3"/>
          <rect x="36" y="66" width="48" height="9" rx="3" fill="#a84836" stroke="${ink}" stroke-width="1.6"/>
          ${spark(60, 32, 5.5, gold)}
          ${spark(31, 46, 3.4, gold)}
        `;

      // 饮品
      case 'drink-01': // 冰美式
        return `
          <path d="M40 34 H80 L74 88 H46 Z" fill="#eef4f2" stroke="${ink}" stroke-width="2"/>
          <path d="M43 49 H77 L73 86 H47 Z" fill="#4f3728"/>
          <rect x="48" y="52" width="10" height="10" rx="2" fill="#d9e7e4" opacity="0.72" transform="rotate(-12 53 57)"/>
          <rect x="61" y="59" width="10" height="10" rx="2" fill="#d9e7e4" opacity="0.65" transform="rotate(14 66 64)"/>
          <path d="M40 34 Q60 28 80 34" fill="none" stroke="${ink}" stroke-width="1.8"/>
          <line x1="62" y1="18" x2="58" y2="66" stroke="${gold}" stroke-width="2.6" stroke-linecap="round"/>
        `;
      case 'drink-02': // 桂花酸梅汤
        return `
          <path d="M38 40 H82 L77 86 Q60 91 43 86 Z" fill="#6f2d43" stroke="${ink}" stroke-width="2"/>
          <ellipse cx="60" cy="40" rx="22" ry="6" fill="#9c4863" stroke="${ink}" stroke-width="1.6"/>
          <circle cx="52" cy="54" r="2.2" fill="#f2cf78"/>
          <circle cx="66" cy="49" r="2.2" fill="#f2cf78"/>
          <circle cx="62" cy="64" r="2" fill="#f2cf78"/>
          <circle cx="49" cy="68" r="2" fill="#f2cf78"/>
          <line x1="60" y1="40" x2="72" y2="22" stroke="${gold}" stroke-width="2.4" stroke-linecap="round"/>
        `;
      case 'drink-03': // 青提冷萃茶
        return `
          <path d="M39 36 H81 L76 87 H44 Z" fill="#dfeee0" stroke="${ink}" stroke-width="2"/>
          <path d="M42 47 H78 L75 85 H45 Z" fill="#77b079" opacity="0.88"/>
          <circle cx="52" cy="60" r="6" fill="#a8d483" stroke="${ink}" stroke-width="1.3"/>
          <circle cx="65" cy="68" r="6.5" fill="#9ec97a" stroke="${ink}" stroke-width="1.3"/>
          <circle cx="66" cy="53" r="5" fill="#b4dc92" stroke="${ink}" stroke-width="1.2"/>
          <line x1="59" y1="19" x2="54" y2="74" stroke="#2c4e38" stroke-width="2.5" stroke-linecap="round"/>
        `;
      case 'drink-04': // 热红枣姜茶
        return `
          ${steam([52, 65], 20, '#e39e72')}
          <path d="M33 48 H81 V72 C81 85 70 89 57 89 C44 89 33 85 33 72 Z" fill="#f5e9d6" stroke="${ink}" stroke-width="2"/>
          <path d="M81 53 C93 53 93 72 81 72" fill="none" stroke="${ink}" stroke-width="2.2"/>
          <ellipse cx="57" cy="48" rx="24" ry="7" fill="#9c422c" stroke="${ink}" stroke-width="1.6"/>
          <ellipse cx="51" cy="48" rx="6" ry="3.5" fill="#6b1f1c"/>
          <ellipse cx="64" cy="49" rx="5" ry="3" fill="#e8c37d"/>
        `;
      case 'drink-05': // 港式丝袜奶茶
        return `
          ${steam([54, 66], 20, gold)}
          <path d="M35 44 H79 L74 86 H40 Z" fill="#f7eedc" stroke="${ink}" stroke-width="2"/>
          <path d="M37 49 H77 L73 84 H41 Z" fill="#b97b42"/>
          <path d="M79 51 C91 51 91 69 77 69" fill="none" stroke="${ink}" stroke-width="2.2"/>
          <ellipse cx="57" cy="44" rx="22" ry="6" fill="#dfb384" stroke="${ink}" stroke-width="1.5"/>
          <path d="M40 72 H74" stroke="${gold}" stroke-width="1.8"/>
          <path d="M33 86 H81" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
        `;
      case 'drink-06': // 杨枝甘露
        return `
          <path d="M38 35 H82 L77 88 H43 Z" fill="#f8eed4" stroke="${ink}" stroke-width="2"/>
          <path d="M41 48 H79 L75 86 H45 Z" fill="#e8a638"/>
          <path d="M43 72 Q60 66 77 72 L75 86 H45 Z" fill="#fff8ea" opacity="0.72"/>
          <circle cx="52" cy="57" r="4.5" fill="#f5c654" stroke="${ink}" stroke-width="1.1"/>
          <circle cx="67" cy="60" r="4" fill="#df614e"/>
          <circle cx="55" cy="79" r="3" fill="#fffdf7" stroke="${ink}" stroke-width="0.9"/>
          <circle cx="66" cy="78" r="3" fill="#fffdf7" stroke="${ink}" stroke-width="0.9"/>
          <line x1="65" y1="18" x2="60" y2="76" stroke="#2c4e38" stroke-width="2.6" stroke-linecap="round"/>
        `;
      case 'drink-07': // 芋泥波波鲜奶
        return `
          <path d="M38 36 H82 L76 88 H44 Z" fill="#f5eff9" stroke="${ink}" stroke-width="2"/>
          <path d="M42 62 Q60 56 78 62 L75 86 H45 Z" fill="#8b6ca6"/>
          <circle cx="51" cy="79" r="3.6" fill="#2d1f2d"/>
          <circle cx="60" cy="81" r="3.6" fill="#2d1f2d"/>
          <circle cx="69" cy="78" r="3.6" fill="#2d1f2d"/>
          <path d="M40 36 Q60 28 80 36" fill="#d9cee3" stroke="${ink}" stroke-width="1.6"/>
          <line x1="62" y1="18" x2="58" y2="76" stroke="${gold}" stroke-width="3" stroke-linecap="round"/>
        `;
      case 'drink-08': // 深夜桂花酒酿拿铁 SSR
        return `
          ${steam([52, 68], 17, gold)}
          <path d="M36 42 H80 L74 87 H42 Z" fill="#2a221d" stroke="${gold}" stroke-width="2"/>
          <path d="M39 58 H77 L73 85 H43 Z" fill="#e9dac1"/>
          <path d="M38 44 Q58 53 78 44 L77 58 H39 Z" fill="#9a6838"/>
          <circle cx="49" cy="48" r="2.2" fill="#f7da84"/>
          <circle cx="63" cy="46" r="2.2" fill="#f7da84"/>
          <circle cx="57" cy="52" r="1.8" fill="#f7da84"/>
          <path d="M80 49 C92 49 92 67 78 67" fill="none" stroke="${gold}" stroke-width="2"/>
          ${spark(60, 29, 5.5, gold)}
        `;
      default:
        return `<circle cx="60" cy="60" r="24" fill="${c}" stroke="${ink}" stroke-width="2"/>`;
    }
  }

  function renderCardEmblem(card) {
    return `<svg class="card-emblem-svg" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">${medallionBackdrop(card)}${dishGlyph(card)}</svg>`;
  }

  let backSeq = 0;

  function renderCardBackSVG() {
    backSeq += 1;
    const gradId = `foil-grad-${backSeq}`;
    const softId = `blush-grad-${backSeq}`;
    return `
      <svg class="card-back-svg" viewBox="0 0 140 210" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff1c4"/>
            <stop offset="48%" stop-color="#e9b963"/>
            <stop offset="100%" stop-color="#fff0c6"/>
          </linearGradient>
          <radialGradient id="${softId}" cx="50%" cy="48%" r="48%">
            <stop offset="0%" stop-color="#ffdce9" stop-opacity="0.46"/>
            <stop offset="100%" stop-color="#cc5286" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="70" cy="105" r="54" fill="url(#${softId})"/>
        <!-- Double champagne-gold ornamental borders -->
        <rect x="6" y="6" width="128" height="198" rx="11" fill="none" stroke="url(#${gradId})" stroke-width="1.8"/>
        <rect x="12" y="12" width="116" height="186" rx="7" fill="none" stroke="#ffd8e8" stroke-width="0.8" opacity="0.72"/>
        <!-- Ribbon corner arcs -->
        <path d="M12 30 Q30 30 30 12 M128 30 Q110 30 110 12 M12 180 Q30 180 30 198 M128 180 Q110 180 110 198" fill="none" stroke="url(#${gradId})" stroke-width="1.2"/>
        <!-- Top & bottom crest diamonds -->
        <circle cx="70" cy="28" r="10" fill="none" stroke="url(#${gradId})" stroke-width="1"/>
        ${spark(70, 28, 5.5, '#fff1c4')}
        <circle cx="70" cy="182" r="10" fill="none" stroke="url(#${gradId})" stroke-width="1"/>
        ${spark(70, 182, 5.5, '#fff1c4')}
        <!-- Celestial magic circle & winged emblem (original) -->
        <circle cx="70" cy="105" r="39" fill="none" stroke="url(#${gradId})" stroke-width="1.2"/>
        <circle cx="70" cy="105" r="32" fill="none" stroke="#ffd8e8" stroke-width="0.75" stroke-dasharray="2.5 3.5"/>
        <!-- Stylized soft angel wings left & right -->
        <path d="M35 104 C22 93, 18 82, 24 76 C33 78, 41 88, 47 96" fill="#ffe7f2" stroke="url(#${gradId})" stroke-width="1.1" opacity="0.92"/>
        <path d="M33 109 C22 106, 20 99, 25 94 C31 94, 38 99, 43 104" fill="#ffd2e6" stroke="url(#${gradId})" stroke-width="0.9" opacity="0.86"/>
        <path d="M105 104 C118 93, 122 82, 116 76 C107 78, 99 88, 93 96" fill="#ffe7f2" stroke="url(#${gradId})" stroke-width="1.1" opacity="0.92"/>
        <path d="M107 109 C118 106, 120 99, 115 94 C109 94, 102 99, 97 104" fill="#ffd2e6" stroke="url(#${gradId})" stroke-width="0.9" opacity="0.86"/>
        <!-- Center 5-petal sakura star crest -->
        <g transform="translate(70,105)">
          <ellipse cx="0" cy="-14" rx="5.6" ry="10.5" fill="#fff3f7" stroke="url(#${gradId})" stroke-width="0.9"/>
          <ellipse cx="0" cy="-14" rx="5.6" ry="10.5" fill="#ffd8e8" stroke="url(#${gradId})" stroke-width="0.9" transform="rotate(72)"/>
          <ellipse cx="0" cy="-14" rx="5.6" ry="10.5" fill="#fff3f7" stroke="url(#${gradId})" stroke-width="0.9" transform="rotate(144)"/>
          <ellipse cx="0" cy="-14" rx="5.6" ry="10.5" fill="#ffd8e8" stroke="url(#${gradId})" stroke-width="0.9" transform="rotate(216)"/>
          <ellipse cx="0" cy="-14" rx="5.6" ry="10.5" fill="#fff3f7" stroke="url(#${gradId})" stroke-width="0.9" transform="rotate(288)"/>
          <circle cx="0" cy="0" r="6" fill="url(#${gradId})"/>
          <circle cx="0" cy="0" r="2.6" fill="#fff8df"/>
        </g>
        <!-- Vertical ornamental spear line -->
        <path d="M70 42 V64 M70 146 V168" stroke="url(#${gradId})" stroke-width="1" stroke-linecap="round"/>
        ${spark(28, 56, 3.2, '#fff1c4')}
        ${spark(112, 56, 3.2, '#ffd8e8')}
        ${spark(28, 154, 3.2, '#ffd8e8')}
        ${spark(112, 154, 3.2, '#fff1c4')}
      </svg>
    `;
  }

  function renderLockedSVG(category) {
    const stroke = '#f0a7c6';
    if (category === 'drink') {
      return `<svg viewBox="0 0 80 80" width="54" height="54" aria-hidden="true">
        <circle cx="40" cy="40" r="28" fill="none" stroke="${stroke}" stroke-width="1" stroke-dasharray="3 3" opacity="0.65"/>
        <path d="M26 24 H54 L49 58 H31 Z" fill="none" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <line x1="42" y1="15" x2="39" y2="44" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    }
    if (category === 'side') {
      return `<svg viewBox="0 0 80 80" width="54" height="54" aria-hidden="true">
        <circle cx="40" cy="40" r="28" fill="none" stroke="${stroke}" stroke-width="1" stroke-dasharray="3 3" opacity="0.65"/>
        <ellipse cx="40" cy="48" rx="22" ry="9" fill="none" stroke="${stroke}" stroke-width="2"/>
        <circle cx="34" cy="39" r="6" fill="none" stroke="${stroke}" stroke-width="1.8"/>
        <circle cx="46" cy="36" r="6" fill="none" stroke="${stroke}" stroke-width="1.8"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 80 80" width="54" height="54" aria-hidden="true">
      <circle cx="40" cy="40" r="28" fill="none" stroke="${stroke}" stroke-width="1" stroke-dasharray="3 3" opacity="0.65"/>
      <path d="M18 39 H62 C60 54 51 59 40 59 C29 59 20 54 18 39 Z" fill="none" stroke="${stroke}" stroke-width="2"/>
      <path d="M32 31 C30 26, 35 25, 33 21 M45 31 C43 26, 48 25, 46 21" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }

  return {
    renderCardEmblem,
    renderCardBackSVG,
    renderLockedSVG,
  };
});
