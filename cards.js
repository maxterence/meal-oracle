(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.MealOracle = root.MealOracle || {};
  root.MealOracle.Cards = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const FILTERS = [
    { id: 'all', label: '随缘盲选' },
    { id: 'warm', label: '热乎暖胃' },
    { id: 'spicy', label: '重口解馋' },
    { id: 'light', label: '清爽低负' },
    { id: 'quick', label: '懒人快手' },
  ];

  const CATEGORIES = [
    { id: 'main', label: '主食' },
    { id: 'side', label: '配菜' },
    { id: 'drink', label: '饮品' },
  ];

  const RARITIES = {
    common: { id: 'common', label: '常规', weight: 68 },
    rare: { id: 'rare', label: '珍藏', weight: 24 },
    ssr: { id: 'ssr', label: '秘境', weight: 8 },
  };

  // 30 张原创菜品：主食 12 / 配菜 10 / 饮品 8
  // 每张均避开任何迷信表述，以「星樱食光 × 诗意灵感」呈现
  const CARDS = [
    // ── 主食（12） ──
    {
      id: 'main-01',
      numeral: 'I',
      name: '黄金蛋炒饭',
      category: 'main',
      rarity: 'common',
      tags: ['quick', 'warm'],
      accent: '#d99a3c',
      mood: '粒粒分明的晚安信号',
      tip: '大火快炒把蛋香锁进每一粒米，加一把葱花就能把今天重启。',
      clue: '偏爱「懒人快手」时最常回应的常驻牌。',
    },
    {
      id: 'main-02',
      numeral: 'II',
      name: '番茄牛腩拌面',
      category: 'main',
      rarity: 'common',
      tags: ['warm'],
      accent: '#c85a3e',
      mood: '浓稠琥珀色里的温柔',
      tip: '酸甜茄汁裹满筋道面条，慢炖的牛腩专治一整天的紧绷。',
      clue: '想喝口热汤、吃点「热乎暖胃」时很容易遇见。',
    },
    {
      id: 'main-03',
      numeral: 'III',
      name: '沙县鸡腿饭',
      category: 'main',
      rarity: 'common',
      tags: ['quick', 'warm'],
      accent: '#b56e38',
      mood: '街头永不失约的踏实',
      tip: '卤得发亮的鸡腿配青菜卤蛋，简简单单却让人心里很稳。',
      clue: '「懒人快手」阵营的可靠老友。',
    },
    {
      id: 'main-04',
      numeral: 'IV',
      name: '鲜虾云吞面',
      category: 'main',
      rarity: 'common',
      tags: ['warm', 'light'],
      accent: '#59a69d',
      mood: '清澈高汤里的一点海风',
      tip: '薄皮裹着整颗爽脆虾仁，竹升面轻轻挑起，鲜得毫不费力。',
      clue: '偏向「清爽低负」或「热乎暖胃」时容易出现。',
    },
    {
      id: 'main-05',
      numeral: 'V',
      name: '烤鸡腿能量碗',
      category: 'main',
      rarity: 'common',
      tags: ['light', 'quick'],
      accent: '#6a9d5f',
      mood: '给身体留一段轻盈呼吸',
      tip: '黑椒烤腿搭糙米与温热时蔬，吃饱之后依然脚步轻快。',
      clue: '「清爽低负」牌堆里的常客。',
    },
    {
      id: 'main-06',
      numeral: 'VI',
      name: '鲜肉小笼包',
      category: 'main',
      rarity: 'common',
      tags: ['warm', 'quick'],
      accent: '#d8b67b',
      mood: '蒸笼揭开那一秒的白雾',
      tip: '轻轻咬一个小口先品汤，记得蘸一点姜丝香醋，慢吃更香。',
      clue: '雾气缭绕的「热乎暖胃」抽卡中常见。',
    },
    {
      id: 'main-07',
      numeral: 'VII',
      name: '川味口水鸡拌饭',
      category: 'main',
      rarity: 'common',
      tags: ['spicy', 'quick'],
      accent: '#c74338',
      mood: '一勺红油唤醒沉睡味蕾',
      tip: '麻香与花生碎层层叠加，把闷了一下午的情绪一口吹散。',
      clue: '选择「重口解馋」时概率大幅提升。',
    },
    {
      id: 'main-08',
      numeral: 'VIII',
      name: '日式豚骨拉面',
      category: 'main',
      rarity: 'rare',
      tags: ['warm'],
      accent: '#d5a858',
      mood: '木纹吧台尽头的深夜灯盏',
      tip: '乳白浓汤配溏心蛋和炙烤叉烧，喝完第一口汤整个人都安静了。',
      clue: '珍藏牌 · 偏爱「热乎暖胃」更容易点亮。',
    },
    {
      id: 'main-09',
      numeral: 'IX',
      name: '韩式石锅拌饭',
      category: 'main',
      rarity: 'rare',
      tags: ['spicy', 'warm'],
      accent: '#cf5336',
      mood: '滋滋作响的焦香锅巴',
      tip: '趁滚烫把辣酱与溏心蛋拌匀，勺底刮出的锅巴才是高光时刻。',
      clue: '珍藏牌 · 在「重口解馋」中藏得最近。',
    },
    {
      id: 'main-10',
      numeral: 'X',
      name: '潮汕牛肉粿条',
      category: 'main',
      rarity: 'rare',
      tags: ['warm', 'light'],
      accent: '#63a88d',
      mood: '三起三落间的鲜嫩分寸',
      tip: '吊龙配芹菜粒和炸蒜酥，配一碟沙茶酱，温柔又有层次。',
      clue: '珍藏牌 · 倾向「清爽低负」或「热乎暖胃」时浮现。',
    },
    {
      id: 'main-11',
      numeral: 'XI',
      name: '腊味双拼煲仔饭',
      category: 'main',
      rarity: 'rare',
      tags: ['warm', 'spicy'],
      accent: '#a94834',
      mood: '砂锅边缘那圈金黄秘密',
      tip: '沿锅边淋一圈甜豉油焖半分钟，盖子掀开，整间屋子都是冬夜香气。',
      clue: '珍藏牌 · 在「热乎暖胃」的牌阵里悄悄等你。',
    },
    {
      id: 'main-12',
      numeral: 'XII',
      name: '黑松露菌菇烩饭',
      category: 'main',
      rarity: 'ssr',
      tags: ['warm', 'light'],
      accent: '#c9a653',
      mood: '藏在月色背后的林间奇遇',
      tip: '绵密奶油米粒裹着野菌与淡淡松露香，像给自己安排了一场隐秘小宴。',
      clue: '秘境隐藏牌 · 仅在夜深或耐心多抽几局时悄然现身。',
    },

    // ── 配菜 / 小食（10） ──
    {
      id: 'side-01',
      numeral: 'XIII',
      name: '蒜香拍黄瓜',
      category: 'side',
      rarity: 'common',
      tags: ['light', 'quick'],
      accent: '#5ea16b',
      mood: '脆响一声解开所有油腻',
      tip: '拍裂的棱角最挂汁，一点陈醋一点香油，简单却百搭一切主食。',
      clue: '「清爽低负」牌堆的常驻搭档。',
    },
    {
      id: 'side-02',
      numeral: 'XIV',
      name: '冰镇盐水毛豆',
      category: 'side',
      rarity: 'common',
      tags: ['light', 'quick'],
      accent: '#78ad62',
      mood: '夏夜风里停不下来的节奏',
      tip: '八角桂皮淡淡回甘，配什么主食都显得轻松自在。',
      clue: '偏爱「清爽低负」或「懒人快手」时常见。',
    },
    {
      id: 'side-03',
      numeral: 'XV',
      name: '椒盐甜玉米',
      category: 'side',
      rarity: 'common',
      tags: ['quick', 'warm'],
      accent: '#d9ae46',
      mood: '细碎金粒里的小确幸',
      tip: '外酥里嫩带着椒盐咸香，趁热用勺子舀着吃最过瘾。',
      clue: '「懒人快手」里人气很高的金色小食。',
    },
    {
      id: 'side-04',
      numeral: 'XVI',
      name: '蒜蓉西兰花',
      category: 'side',
      rarity: 'common',
      tags: ['light', 'warm'],
      accent: '#4d936c',
      mood: '翠绿安静的平衡之选',
      tip: '保留恰到好处的脆感，让这一餐的颜色和营养都悄悄在线。',
      clue: '「清爽低负」阵营的温和守卫。',
    },
    {
      id: 'side-05',
      numeral: 'XVII',
      name: '蜜汁烤鸡翅',
      category: 'side',
      rarity: 'common',
      tags: ['warm', 'spicy'],
      accent: '#c26b36',
      mood: '焦糖微亮的小小犒赏',
      tip: '表皮微焦、肉汁丰沛，今天如果辛苦了，多留一只给自己。',
      clue: '「热乎暖胃」和「重口解馋」都会常遇到它。',
    },
    {
      id: 'side-06',
      numeral: 'XVIII',
      name: '冰糖烤红薯',
      category: 'side',
      rarity: 'common',
      tags: ['warm', 'light'],
      accent: '#cc7b3b',
      mood: '捧在掌心的一团软甜',
      tip: '流心薯肉裹着焦香外皮，像把街头傍晚的暖光攥进了手里。',
      clue: '寻找「热乎暖胃」时很容易揭开。',
    },
    {
      id: 'side-07',
      numeral: 'XIX',
      name: '藤椒麻辣鸭脖',
      category: 'side',
      rarity: 'rare',
      tags: ['spicy', 'quick'],
      accent: '#b83c36',
      mood: '越啃越停不下来的夜话伴侣',
      tip: '先麻后辣、越嚼越香，配一部想看很久的剧刚刚好。',
      clue: '珍藏牌 · 「重口解馋」方向最易触发。',
    },
    {
      id: 'side-08',
      numeral: 'XX',
      name: '章鱼小丸子',
      category: 'side',
      rarity: 'rare',
      tags: ['warm', 'quick'],
      accent: '#d48d4e',
      mood: '木鱼花在热气里轻轻起舞',
      tip: '海苔碎与照烧酱交叠，小心烫口，慢慢感受外脆内软。',
      clue: '珍藏牌 · 常在「懒人快手」中亮相。',
    },
    {
      id: 'side-09',
      numeral: 'XXI',
      name: '炙烤明太子玉子烧',
      category: 'side',
      rarity: 'rare',
      tags: ['warm', 'light'],
      accent: '#d89b4f',
      mood: '层层叠叠的柔软微咸',
      tip: '松软蛋卷裹着微炙酱香，像晚间剧场里一段精致的过场。',
      clue: '珍藏牌 · 偏向「清爽低负」或「热乎暖胃」更常见。',
    },
    {
      id: 'side-10',
      numeral: 'XXII',
      name: '金脆五花肉配生菜',
      category: 'side',
      rarity: 'ssr',
      tags: ['spicy', 'warm'],
      accent: '#cfa14b',
      mood: '咔嚓一声划破深夜寂静',
      tip: '琉璃脆皮遇上清爽生菜与蒜片，丰腴与脆爽达成完美和解。',
      clue: '秘境隐藏牌 · 仅在「重口解馋」的星光隙间偶遇。',
    },

    // ── 饮品（8） ──
    {
      id: 'drink-01',
      numeral: 'XXIII',
      name: '冰美式',
      category: 'drink',
      rarity: 'common',
      tags: ['light', 'quick'],
      accent: '#6f5c4d',
      mood: '利落清醒的一记轻敲',
      tip: '冰块撞击杯壁的声音很治愈，帮你把思绪拨回清晰频道。',
      clue: '「懒人快手」或「清爽低负」的日常之选。',
    },
    {
      id: 'drink-02',
      numeral: 'XXIV',
      name: '桂花酸梅汤',
      category: 'drink',
      rarity: 'common',
      tags: ['light', 'spicy'],
      accent: '#8a4c5e',
      mood: '微酸回甘的老街余韵',
      tip: '乌梅、山楂与一撮干桂花，一口就能把重口辛辣温柔收尾。',
      clue: '搭「重口解馋」主菜时尤为合拍。',
    },
    {
      id: 'drink-03',
      numeral: 'XXV',
      name: '青提冷萃茶',
      category: 'drink',
      rarity: 'common',
      tags: ['light', 'quick'],
      accent: '#6aa477',
      mood: '透亮果香像一阵穿堂风',
      tip: '低甜度保留青提清脆感，给忙碌的一餐留出清爽句点。',
      clue: '「清爽低负」牌堆里常亮着这盏绿光。',
    },
    {
      id: 'drink-04',
      numeral: 'XXVI',
      name: '热红枣姜茶',
      category: 'drink',
      rarity: 'common',
      tags: ['warm'],
      accent: '#b45c44',
      mood: '把微凉的傍晚慢慢捂热',
      tip: '轻辛不呛，暖意从喉间一路落回胃里，特别适合降温的晚上。',
      clue: '点亮「热乎暖胃」时很容易翻到。',
    },
    {
      id: 'drink-05',
      numeral: 'XXVII',
      name: '港式丝袜奶茶',
      category: 'drink',
      rarity: 'rare',
      tags: ['warm', 'quick'],
      accent: '#b57b45',
      mood: '浓茶与淡奶的丝滑二重奏',
      tip: '微苦茶底撑起奶香，冰喝利落、热饮绵长，经典永不过时。',
      clue: '珍藏牌 · 顺着茶香在「懒人快手」或「热乎暖胃」中寻找。',
    },
    {
      id: 'drink-06',
      numeral: 'XXVIII',
      name: '杨枝甘露',
      category: 'drink',
      rarity: 'rare',
      tags: ['light', 'spicy'],
      accent: '#df9d3d',
      mood: '金黄芒果与西柚的轻盈花火',
      tip: '微酸西柚粒点亮椰奶甜润，配重口饭菜简直像开了小风扇。',
      clue: '珍藏牌 · 「重口解馋」与「清爽低负」都有机会相遇。',
    },
    {
      id: 'drink-07',
      numeral: 'XXIX',
      name: '芋泥波波鲜奶',
      category: 'drink',
      rarity: 'rare',
      tags: ['warm'],
      accent: '#8d6fa8',
      mood: '绵密暮紫色里的软糯安慰',
      tip: '先摇匀再大口吸，温和甜度像把一整天的小情绪轻轻包起来。',
      clue: '珍藏牌 · 在「热乎暖胃」的杯盏间悄然浮现。',
    },
    {
      id: 'drink-08',
      numeral: 'XXX',
      name: '深夜桂花酒酿拿铁',
      category: 'drink',
      rarity: 'ssr',
      tags: ['warm', 'light'],
      accent: '#d5b05d',
      mood: '星雾轻笼的微醺无酒精灵感',
      tip: '浅浅米香与桂花叠进柔滑咖啡尾调，零酒精也能尝到月色般浪漫。',
      clue: '秘境隐藏牌 · 听说只有不设限的灵魂最容易抽到它。',
    },
  ];

  const FILTER_IDS = new Set(FILTERS.map((f) => f.id));

  function drawCardForCategory(category, filterId, rng) {
    const rand = typeof rng === 'function' ? rng : Math.random;
    const pool = CARDS.filter((c) => c.category === category);
    if (pool.length === 0) {
      throw new Error('No cards found for category: ' + category);
    }

    const activeFilter = FILTER_IDS.has(filterId) ? filterId : 'all';
    const hasFilterMatch =
      activeFilter !== 'all' && pool.some((c) => c.tags.includes(activeFilter));

    const weights = pool.map((card) => {
      const base = RARITIES[card.rarity].weight;
      const boost = hasFilterMatch && card.tags.includes(activeFilter) ? 3 : 1;
      return base * boost;
    });

    const total = weights.reduce((sum, w) => sum + w, 0);
    let ticket = Math.min(Math.max(rand(), 0), 0.9999999) * total;
    for (let i = 0; i < pool.length; i += 1) {
      ticket -= weights[i];
      if (ticket < 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  function drawMealTrio(filterId, rng) {
    return {
      main: drawCardForCategory('main', filterId, rng),
      side: drawCardForCategory('side', filterId, rng),
      drink: drawCardForCategory('drink', filterId, rng),
    };
  }

  function countTag(trio, tag) {
    return [trio.main, trio.side, trio.drink].filter((c) => c.tags.includes(tag)).length;
  }

  function buildComboVerdict(trio) {
    const cards = [trio.main, trio.side, trio.drink];
    const ssrCount = cards.filter((c) => c.rarity === 'ssr').length;
    const rareCount = cards.filter((c) => c.rarity === 'rare').length;
    const warmCount = countTag(trio, 'warm');
    const spicyCount = countTag(trio, 'spicy');
    const lightCount = countTag(trio, 'light');
    const quickCount = countTag(trio, 'quick');

    if (ssrCount >= 2) {
      return {
        title: '双秘境 · 深夜私藏席',
        summary: '难得的秘境组合同时亮灯，这一顿请把手机放远一点，好好犒劳自己。',
        tags: ['秘境满格', '仪式感拉满', '值得拍照'],
      };
    }
    if (ssrCount === 1) {
      return {
        title: '星灯秘境 · 限量好胃口',
        summary: '抽中了藏在菜单夹层里的隐藏牌，今晚很适合给自己留一点不赶时间的温柔。',
        tags: ['遇见隐藏牌', '味觉彩蛋', '慢享时刻'],
      };
    }
    if (spicyCount >= 2) {
      return {
        title: '红油出鞘 · 痛快解馋局',
        summary: '麻香与清爽轮番接力，把积累了一天的疲惫痛痛快快吃掉。',
        tags: ['重口释放', '解馋首选', '记得配水'],
      };
    }
    if (lightCount >= 2) {
      return {
        title: '青雾轻食 · 无负担回血',
        summary: '色泽清爽、节奏轻盈，吃完还能神清气爽继续下一段安排。',
        tags: ['清爽平衡', '胃口轻松', '自律友好'],
      };
    }
    if (quickCount >= 2) {
      return {
        title: '灯影快手 · 效率满分餐',
        summary: '不用纠结也不用久等，三样利落凑齐，把省下的时间留给发呆。',
        tags: ['省心落座', '不踩雷', '打工人搭子'],
      };
    }
    if (warmCount >= 2 || rareCount >= 2) {
      return {
        title: '暖光慢炖 · 治愈深夜局',
        summary: '热气缓缓升起的时候，很多小烦恼都会自己往后退一步。',
        tags: ['暖胃治愈', '烟火香气', '珍藏搭配'],
      };
    }
    return {
      title: '随机灵感 · 意外好搭配',
      summary: '跳出日常固定清单的一餐，说不定下一口就是新的常点菜单。',
      tags: ['惊喜组合', '换个口味', '开饭灵感'],
    };
  }

  return {
    FILTERS,
    CATEGORIES,
    RARITIES,
    CARDS,
    drawCardForCategory,
    drawMealTrio,
    buildComboVerdict,
  };
});
