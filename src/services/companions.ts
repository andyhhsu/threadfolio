import type {
  CompanionRarity,
  CompanionRewardAction,
  CompanionState,
  OwnedCompanionRecord,
} from '@/src/types/models';

export const COMPANION_DRAW_COST = 10;
export const COMPANION_PITY_THRESHOLD = 4; // 5th draw (when counter === 4) guarantees new or rare+
export const REVISIT_MIN_AGE_MS = 3 * 24 * 60 * 60 * 1000; // 3 days
export const MAX_REVISITS_PER_DAY = 3;

export const REWARD_POINTS: Record<CompanionRewardAction, number> = {
  save_post: 1,
  tag_archive: 2,
  write_note: 3,
  revisit_old: 2,
  clear_inbox: 3,
};

export const REWARD_LABELS: Record<CompanionRewardAction, string> = {
  save_post: '收藏文章',
  tag_archive: '標籤歸檔',
  write_note: '寫下筆記',
  revisit_old: '回顧舊藏',
  clear_inbox: '清空待整理',
};

export const RARITY_META: Record<
  CompanionRarity,
  {
    label: string;
    english: string;
    rateLabel: string;
    weight: number;
    badgeBgLight: string;
    badgeTextLight: string;
    badgeBgDark: string;
    badgeTextDark: string;
    ringColor: string;
  }
> = {
  common: {
    label: '原紙',
    english: 'ORIGIN PAPER',
    rateLabel: '70%',
    weight: 0.7,
    badgeBgLight: '#EFE8DC',
    badgeTextLight: '#6B6054',
    badgeBgDark: '#2C2722',
    badgeTextDark: '#C9BFAF',
    ringColor: '#B8AA96',
  },
  rare: {
    label: '彩箋',
    english: 'TINTED WASHI',
    rateLabel: '25%',
    weight: 0.25,
    badgeBgLight: '#FCECE6',
    badgeTextLight: '#A84225',
    badgeBgDark: '#3E251E',
    badgeTextDark: '#F2A289',
    ringColor: '#C45D3E',
  },
  legendary: {
    label: '金箔',
    english: 'GOLD FOIL',
    rateLabel: '5%',
    weight: 0.05,
    badgeBgLight: '#FBF1D6',
    badgeTextLight: '#8E6212',
    badgeBgDark: '#3A301A',
    badgeTextDark: '#F0CB75',
    ringColor: '#D4A853',
  },
};

export interface CompanionDefinition {
  id: string;
  name: string;
  nickname: string;
  rarity: CompanionRarity;
  limitedTag?: string;
  isSecret?: boolean;
  title: string;
  bio: string;
  quotes: [string, string, string, string];
}

export const SECRET_EASTER_EGG_COMPANION_ID = 'secret-dragon';

export const COMPANION_CATALOG: CompanionDefinition[] = [
  // ── 原紙 Common (6) ──
  {
    id: 'paper-kitten',
    name: '摺紙小貓',
    nickname: '紙團',
    rarity: 'common',
    title: '桌角打盹的書籤守衛',
    bio: '用厚棉手工紙折出的米白小貓，耳後別著一小段陶土紅緞帶，最喜歡趴在剛整理好的文章卡片上打呼嚕。',
    quotes: [
      '今天滑到的好文，我已經幫你折角記下來囉。',
      '慢慢讀沒關係，書桌上的燈會一直替你留著。',
      '把待整理清空的感覺，就像曬過太陽的棉紙一樣蓬鬆。',
      '每寫下一行筆記，我們的小書庫就又暖了一分呢。',
    ],
  },
  {
    id: 'paper-crane',
    name: '和紙千鶴',
    nickname: '雲箋',
    rarity: 'common',
    title: '銜來靈感的摺紙使者',
    bio: '翅尖微染一抹朱紅印泥的宣紙千鶴，每次你從 Threads 分享好文時，它都輕巧地替你接住。',
    quotes: [
      '好靈感總是飛得很快，還好你一鍵就接住了。',
      '偶爾回頭翻翻上週存的紙箋，常會有意外收穫。',
      '標籤就像信封上的郵戳，讓回憶隨時有跡可循。',
      '一千次安靜的累積，會帶你飛到更遠的風景。',
    ],
  },
  {
    id: 'paper-duck',
    name: '茶杯小鴨',
    nickname: '暖羽',
    rarity: 'common',
    title: '圍著茶綠圍巾的午茶小鴨',
    bio: '圓滾滾的棉紙小鴨，頸上繫著鼠尾草綠和紙圍巾，最愛陪你在午後邊喝茶邊逛收藏清單。',
    quotes: [
      '先喝口熱茶吧，滑太久手機眼睛會酸喔。',
      '這家口袋名單感覺很棒，週末要不要去探探看？',
      '不用急著一次看完，留著明天慢慢品嚐也很好。',
      '能跟你一起守著這片安靜的小角落，真幸福。',
    ],
  },
  {
    id: 'paper-squirrel',
    name: '松鼠書童',
    nickname: '橡實',
    rarity: 'common',
    title: '分類控的囤糧小專家',
    bio: '雙手緊緊抱著陶土紅紙橡實的小松鼠，對每個 #標籤 都瞭若指掌，絕不會忘記東西藏在哪裡。',
    quotes: [
      '好文章就像橡實，貼上標籤才不會忘記埋在哪！',
      '想找哪篇？打兩個關鍵字，我一秒就幫你翻出來。',
      '今天又歸檔了好多顆飽滿的靈感果實，太有成就感了。',
      '你的書庫比我的過冬儲藏室還整齊一百倍！',
    ],
  },
  {
    id: 'paper-bear',
    name: '午睡小熊',
    nickname: '棉花糖',
    rarity: 'common',
    title: '抱著小手帳的慢讀夥伴',
    bio: '總是瞇著眼懷抱牛皮紙手帳的厚實小熊，提醒你閱讀不必焦慮，舒服的步調就是最好的步調。',
    quotes: [
      '累了就先存起來，明天精神好再讀也不遲。',
      '一句短短的心得筆記，勝過存了一百篇卻沒看。',
      '安靜、無廣告的閱讀時光，最適合打個小盹了。',
      '謝謝你把這麼多溫柔的文字，都交給我抱在懷裡。',
    ],
  },
  {
    id: 'paper-rabbit',
    name: '長耳紙兔',
    nickname: '月白',
    rarity: 'common',
    title: '豎起長耳傾聽文字的白兔',
    bio: '有著修長折線耳朵的純淨紙兔，腳邊總擺著一張陶土紅書籤牌，特別擅長記住你喜歡的創作者。',
    quotes: [
      '豎起耳朵聽到了嗎？你最喜歡的作者又寫出好文了。',
      '去「索引」頁看看吧，你的常收藏創作者都在那裡排隊。',
      '把喜歡的句子留著，哪天迷茫時它會輕輕拉你一把。',
      '月光下的紙箋特別溫柔，今晚也一起安心閱讀吧。',
    ],
  },

  // ── 彩箋 Rare (4) ──
  {
    id: 'coffee-shiba',
    name: '手沖咖啡柴犬',
    nickname: '淺焙',
    rarity: 'rare',
    title: '咖啡杯裡的探店領航員',
    bio: '從陶土紅摺紙咖啡杯裡探出頭的和紙柴犬，耳邊別著一片手沖咖啡葉，專治「上次存的那家咖啡廳叫什麼」。',
    quotes: [
      '汪！今天這篇的文字像淺焙耶加雪菲一樣明亮順口。',
      '口袋裡的咖啡與美食清單越來越豐富了，週末衝一間？',
      '點卡片就能直接跳回 Threads 原文看最新公休公告喔！',
      '和你一起逛遍這座城市的巷弄好店，是我的頭號任務。',
    ],
  },
  {
    id: 'glasses-fox',
    name: '閱讀狐狸',
    nickname: '赤茶',
    rarity: 'rare',
    title: '戴圓眼鏡的編輯室評論家',
    bio: '赤陶與象牙白雙色和紙折成的聰明小狐狸，架著古銅圓框眼鏡，總在你寫個人筆記時悄悄點頭讚許。',
    quotes: [
      '把別人的觀點轉成自己的一行筆記，知識才真正屬於你。',
      '好眼光！這篇很值得右滑別上陶土紅精選書籤。',
      '資訊很吵雜，但你的這座私人編輯室總是清澈有序。',
      '能與懂得品味文字的主人同行，真是件無比優雅的事。',
    ],
  },
  {
    id: 'matcha-frog',
    name: '抹茶和菓子蛙',
    nickname: '森茶',
    rarity: 'rare',
    title: '靜坐紅墊的茶室冥想家',
    bio: '由靜謐抹茶綠和紙折成的圓潤青蛙，端坐在陶土紅摺紙座墊上，頭頂一片嫩葉，為浮躁的網路滑文帶來禪意。',
    quotes: [
      '深呼吸——把真正有共鳴的留下，其餘的就隨風滑過吧。',
      '這份清單沒有演算法催促你，只有你想讀的節奏。',
      '切換到深色暖炭夜讀模式，夜晚的茶室格外靜謐。',
      '心靜下來時，一則短短的串文也能照見整片森林。',
    ],
  },
  {
    id: 'lantern-hedgehog',
    name: '提燈刺蝟',
    nickname: '暖燭',
    rarity: 'rare',
    title: '深夜巡書庫的提燈守護者',
    bio: '有著細緻多層牛皮紙折刺的小刺蝟，提著一盞散發暖琥珀光的和紙小燈籠，陪你走過每一個睡前整理時刻。',
    quotes: [
      '夜深了，我提著小燈籠陪你把今天收的靈感歸位。',
      '放心，這裡沒有任何追蹤器，你的私密筆記只有我們知道。',
      '記得偶爾到設定頁匯出一份備份，讓微光永遠不滅。',
      '就算整座城市都睡著了，這盞紙燈也只為你的閱讀亮著。',
    ],
  },

  // ── 金箔 Legendary (2) ──
  {
    id: 'gold-owl',
    name: '金箔夜讀貓頭鷹',
    nickname: '星箋',
    rarity: 'legendary',
    title: '典藏書庫的燙金館長',
    bio: '傳說級手工細宣紙貓頭鷹，羽翼邊緣與胸前手工鑲嵌細緻拉絲金箔，佇立在夾著陶土紅書籤的精裝書冊上。',
    quotes: [
      '唯有真正用心整理思考的人，才會遇見燙金的星光。',
      '你收藏的不是零碎貼文，而是屬於自己的人生註腳。',
      '每一篇被重新翻開的舊箋，都在替未來的你點亮座標。',
      '致最懂珍惜靈感的館長：願這座私人書閣陪你走過漫長歲月。',
    ],
  },
  {
    id: 'gold-deer',
    name: '星夜金箔白鹿',
    nickname: '鹿鳴',
    rarity: 'legendary',
    title: '踏光而來的紙藝靈獸',
    bio: '極稀有的細宣紙立體白鹿，雙角閃耀溫潤拉絲金箔，頸繫一縷陶土紅緞帶，只在靜心耕耘書庫時悄然現身。',
    quotes: [
      '林深見鹿，字靜生光——歡迎來到屬於你的清淨藏書閣。',
      '真正珍貴的觀點不喧嘩，卻會在你需要的瞬間悄然發亮。',
      '所有的標籤與筆記終將連成星圖，指引你下一次靈感躍遷。',
      '金箔不為炫耀而生，而是為你日復一日的專注加冕。',
    ],
  },

  // ── 🎄 聖誕限定系列（原紙 1 / 彩箋 1 / 金箔 1，平均分布） ──
  {
    id: 'christmas-penguin',
    name: '聖誕樹小企鵝',
    nickname: '松果',
    rarity: 'common',
    limitedTag: '🎄 聖誕限定',
    title: '抱著迷你松樹的節慶小使者',
    bio: '圓滾滾的炭灰與米白和紙小企鵝，斜戴陶土紅聖誕帽，雙翅緊緊懷抱一棵頂著金箔星星的迷你摺紙聖誕樹。',
    quotes: [
      '聖誕快樂！我把今年最棒的 Threads 好文都掛上小聖誕樹囉。',
      '外面冷颼颼的，窩在被窩裡逛逛收藏清單最舒服了！',
      '這棵小松樹每收一篇好文就會更亮一點喔。',
      '願你的冬天跟剛泡好的熱可可一樣暖呼呼的！',
    ],
  },
  {
    id: 'christmas-snowman',
    name: '暖星燈小雪人',
    nickname: '冬燈',
    rarity: 'rare',
    limitedTag: '🎄 聖誕限定',
    title: '提著暖光紙星的冬夜讀伴',
    bio: '由雪白棉紙與細緻金線折成的立體小雪人，繫著松針綠流蘇紙圍巾，提著一盞散發暖琥珀微光的摺紙星星燈。',
    quotes: [
      '平安夜不急著睡，我提著星光紙燈陪你慢慢讀。',
      '寫下一句年終心得筆記，給今年的自己留個溫暖句點吧。',
      '切到深色夜讀模式時，我手上的小星燈看起來最浪漫了。',
      '雖然我是雪人，但只要跟你一起翻書庫，心裡永遠是暖的！',
    ],
  },
  {
    id: 'christmas-reindeer',
    name: '雪鈴金箔小馴鹿',
    nickname: '雪鈴',
    rarity: 'legendary',
    limitedTag: '🎄 聖誕限定',
    title: '踏雪送來靈感的燙金鹿使',
    bio: '聖誕典藏級手工棉紙小馴鹿，頭頂閃耀溫潤拉絲金箔鹿角，耳畔別著松針柊葉，頸上陶土紅圍巾繫著一顆霧金小雪鈴。',
    quotes: [
      '叮噹——把今年滑過最珍貴的靈感，都裝進你的聖誕禮物袋吧。',
      '遇見雪鈴的人，明年一定會收藏到滿滿改變人生的好文章！',
      '跨越一整年的文字星光，今晚都在你的私人書庫裡輕聲迴響。',
      '致最懂珍惜思考的你：願來年每個靈感都閃閃發亮，聖誕快樂！',
    ],
  },

  // ── ✦ 隱藏彩蛋 Secret Easter Egg (1 — never in normal gacha pool!) ──
  {
    id: 'secret-dragon',
    name: '金箔小書龍',
    nickname: '墨麟',
    rarity: 'legendary',
    limitedTag: '✦ 隱藏彩蛋',
    isSecret: true,
    title: '藏在印章深處的傳說守書龍',
    bio: '唯有連續輕敲七下《脆箋》印章才會甦醒的神話紙藝小龍。以暖白手抄和紙折出雙翼與金箔小角，懷裡抱著一卷繫著陶土紅繩的秘密手札。',
    quotes: [
      '噓——連敲七下才把我叫醒，你果然是最細心的守書人！',
      '這卷紅繩書箋裡，收著我替你守護的每一份靈感星光。',
      '別告訴別人左上角印章的秘密喔，這是屬於我們的小暗號。',
      '金箔龍翼展開時，所有沉睡的舊收藏都會重新發亮！',
    ],
  },
];

export const DRAWABLE_COMPANION_CATALOG: CompanionDefinition[] = COMPANION_CATALOG.filter(
  (c) => !c.isSecret
);

export const COMPANION_BY_ID: Record<string, CompanionDefinition> = Object.fromEntries(
  COMPANION_CATALOG.map((c) => [c.id, c])
);

export function createDefaultCompanionState(): CompanionState {
  return {
    // Welcome gift: 10 points so users can experience their very first paper-envelope draw right away!
    points: COMPANION_DRAW_COST,
    totalEarnedPoints: COMPANION_DRAW_COST,
    drawsCount: 0,
    pityCounter: 0,
    activeCompanionId: null,
    owned: {},
    rewardedSavePostIds: [],
    rewardedTagPostIds: [],
    rewardedNotePostIds: [],
    lastInboxClearDate: null,
    revisitLogDate: null,
    revisitedPostIdsToday: [],
  };
}

export function normalizeCompanionState(raw?: Partial<CompanionState> | null): CompanionState {
  const base = createDefaultCompanionState();
  if (!raw || typeof raw !== 'object') return base;

  const owned: Record<string, OwnedCompanionRecord> = {};
  if (raw.owned && typeof raw.owned === 'object') {
    for (const [id, rec] of Object.entries(raw.owned)) {
      if (COMPANION_BY_ID[id] && rec && typeof rec.count === 'number' && rec.count > 0) {
        owned[id] = {
          companionId: id,
          count: Math.floor(rec.count),
          firstObtainedAt: typeof rec.firstObtainedAt === 'number' ? rec.firstObtainedAt : Date.now(),
          lastObtainedAt: typeof rec.lastObtainedAt === 'number' ? rec.lastObtainedAt : Date.now(),
        };
      }
    }
  }

  const activeCompanionId =
    raw.activeCompanionId && owned[raw.activeCompanionId]
      ? raw.activeCompanionId
      : Object.keys(owned)[0] ?? null;

  return {
    points: typeof raw.points === 'number' && raw.points >= 0 ? Math.floor(raw.points) : base.points,
    totalEarnedPoints:
      typeof raw.totalEarnedPoints === 'number' && raw.totalEarnedPoints >= 0
        ? Math.floor(raw.totalEarnedPoints)
        : base.totalEarnedPoints,
    drawsCount:
      typeof raw.drawsCount === 'number' && raw.drawsCount >= 0 ? Math.floor(raw.drawsCount) : 0,
    pityCounter:
      typeof raw.pityCounter === 'number' && raw.pityCounter >= 0 ? Math.floor(raw.pityCounter) : 0,
    activeCompanionId,
    owned,
    rewardedSavePostIds: Array.isArray(raw.rewardedSavePostIds)
      ? raw.rewardedSavePostIds.slice(-300)
      : [],
    rewardedTagPostIds: Array.isArray(raw.rewardedTagPostIds)
      ? raw.rewardedTagPostIds.slice(-300)
      : [],
    rewardedNotePostIds: Array.isArray(raw.rewardedNotePostIds)
      ? raw.rewardedNotePostIds.slice(-300)
      : [],
    lastInboxClearDate: typeof raw.lastInboxClearDate === 'string' ? raw.lastInboxClearDate : null,
    revisitLogDate: typeof raw.revisitLogDate === 'string' ? raw.revisitLogDate : null,
    revisitedPostIdsToday: Array.isArray(raw.revisitedPostIdsToday)
      ? raw.revisitedPostIdsToday.slice(-20)
      : [],
  };
}

export function getLocalDateKey(now = Date.now()): string {
  const d = new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getIntimacyInfo(count: number): {
  level: 1 | 2 | 3 | 4;
  label: string;
  stars: number;
  nextCount: number | null;
} {
  if (count >= 7) return { level: 4, label: '典藏', stars: 4, nextCount: null };
  if (count >= 4) return { level: 3, label: '摯友', stars: 3, nextCount: 7 };
  if (count >= 2) return { level: 2, label: '熟稔', stars: 2, nextCount: 4 };
  return { level: 1, label: '初遇', stars: 1, nextCount: 2 };
}

export function getUnlockedQuotes(companionId: string, count: number): string[] {
  const def = COMPANION_BY_ID[companionId];
  if (!def) return [];
  const { level } = getIntimacyInfo(Math.max(1, count));
  return def.quotes.slice(0, level);
}

export interface AwardPointsResult {
  nextState: CompanionState;
  pointsAwarded: number;
  reachedDrawReady: boolean;
}

export function awardCompanionPoints(
  state: CompanionState,
  action: CompanionRewardAction,
  options?: { postId?: string; postCreatedAt?: number; now?: number }
): AwardPointsResult {
  const now = options?.now ?? Date.now();
  const today = getLocalDateKey(now);
  const delta = REWARD_POINTS[action];

  if (action === 'save_post') {
    const pid = options?.postId;
    if (!pid || state.rewardedSavePostIds.includes(pid)) {
      return { nextState: state, pointsAwarded: 0, reachedDrawReady: false };
    }
    const nextPoints = state.points + delta;
    return {
      nextState: {
        ...state,
        points: nextPoints,
        totalEarnedPoints: state.totalEarnedPoints + delta,
        rewardedSavePostIds: [...state.rewardedSavePostIds, pid].slice(-300),
      },
      pointsAwarded: delta,
      reachedDrawReady: state.points < COMPANION_DRAW_COST && nextPoints >= COMPANION_DRAW_COST,
    };
  }

  if (action === 'tag_archive') {
    const pid = options?.postId;
    if (!pid || state.rewardedTagPostIds.includes(pid)) {
      return { nextState: state, pointsAwarded: 0, reachedDrawReady: false };
    }
    const nextPoints = state.points + delta;
    return {
      nextState: {
        ...state,
        points: nextPoints,
        totalEarnedPoints: state.totalEarnedPoints + delta,
        rewardedTagPostIds: [...state.rewardedTagPostIds, pid].slice(-300),
      },
      pointsAwarded: delta,
      reachedDrawReady: state.points < COMPANION_DRAW_COST && nextPoints >= COMPANION_DRAW_COST,
    };
  }

  if (action === 'write_note') {
    const pid = options?.postId;
    if (!pid || state.rewardedNotePostIds.includes(pid)) {
      return { nextState: state, pointsAwarded: 0, reachedDrawReady: false };
    }
    const nextPoints = state.points + delta;
    return {
      nextState: {
        ...state,
        points: nextPoints,
        totalEarnedPoints: state.totalEarnedPoints + delta,
        rewardedNotePostIds: [...state.rewardedNotePostIds, pid].slice(-300),
      },
      pointsAwarded: delta,
      reachedDrawReady: state.points < COMPANION_DRAW_COST && nextPoints >= COMPANION_DRAW_COST,
    };
  }

  if (action === 'revisit_old') {
    const pid = options?.postId;
    const createdAt = options?.postCreatedAt;
    if (!pid || typeof createdAt !== 'number' || now - createdAt < REVISIT_MIN_AGE_MS) {
      return { nextState: state, pointsAwarded: 0, reachedDrawReady: false };
    }
    const todayIds = state.revisitLogDate === today ? state.revisitedPostIdsToday : [];
    if (todayIds.includes(pid) || todayIds.length >= MAX_REVISITS_PER_DAY) {
      return { nextState: state, pointsAwarded: 0, reachedDrawReady: false };
    }
    const nextPoints = state.points + delta;
    return {
      nextState: {
        ...state,
        points: nextPoints,
        totalEarnedPoints: state.totalEarnedPoints + delta,
        revisitLogDate: today,
        revisitedPostIdsToday: [...todayIds, pid],
      },
      pointsAwarded: delta,
      reachedDrawReady: state.points < COMPANION_DRAW_COST && nextPoints >= COMPANION_DRAW_COST,
    };
  }

  // clear_inbox: once per day
  if (state.lastInboxClearDate === today) {
    return { nextState: state, pointsAwarded: 0, reachedDrawReady: false };
  }
  const nextPoints = state.points + delta;
  return {
    nextState: {
      ...state,
      points: nextPoints,
      totalEarnedPoints: state.totalEarnedPoints + delta,
      lastInboxClearDate: today,
    },
    pointsAwarded: delta,
    reachedDrawReady: state.points < COMPANION_DRAW_COST && nextPoints >= COMPANION_DRAW_COST,
  };
}

export interface CompanionDrawOutcome {
  nextState: CompanionState;
  companion: CompanionDefinition;
  isNew: boolean;
  previousCount: number;
  newCount: number;
  leveledUp: boolean;
  wasPityGuaranteed: boolean;
}

function pickWeightedTier(
  weights: Array<{ rarity: CompanionRarity; weight: number }>,
  rng: () => number
): CompanionRarity {
  const total = weights.reduce((acc, w) => acc + w.weight, 0);
  let cursor = rng() * total;
  for (const item of weights) {
    cursor -= item.weight;
    if (cursor <= 0) return item.rarity;
  }
  return weights[weights.length - 1].rarity;
}

export function performCompanionDraw(
  state: CompanionState,
  options?: { now?: number; rng?: () => number }
): CompanionDrawOutcome | null {
  if (state.points < COMPANION_DRAW_COST) {
    return null;
  }

  const now = options?.now ?? Date.now();
  const rng = options?.rng ?? Math.random;
  const isPityDraw = state.pityCounter >= COMPANION_PITY_THRESHOLD;

  const unowned = DRAWABLE_COMPANION_CATALOG.filter((c) => !state.owned[c.id]);
  let pool: CompanionDefinition[];

  if (isPityDraw) {
    if (unowned.length > 0) {
      // Pity guarantees an unowned companion with boosted rare/legendary odds
      const unownedByTier: Record<CompanionRarity, CompanionDefinition[]> = {
        common: unowned.filter((c) => c.rarity === 'common'),
        rare: unowned.filter((c) => c.rarity === 'rare'),
        legendary: unowned.filter((c) => c.rarity === 'legendary'),
      };
      const tierWeights: Array<{ rarity: CompanionRarity; weight: number }> = [];
      if (unownedByTier.common.length > 0) tierWeights.push({ rarity: 'common', weight: 0.45 });
      if (unownedByTier.rare.length > 0) tierWeights.push({ rarity: 'rare', weight: 0.4 });
      if (unownedByTier.legendary.length > 0) tierWeights.push({ rarity: 'legendary', weight: 0.15 });
      const chosenTier = pickWeightedTier(tierWeights, rng);
      pool = unownedByTier[chosenTier];
    } else {
      // All drawable companions owned: pity guarantees rare (80%) or legendary (20%)
      const chosenTier = pickWeightedTier(
        [
          { rarity: 'rare', weight: 0.8 },
          { rarity: 'legendary', weight: 0.2 },
        ],
        rng
      );
      pool = DRAWABLE_COMPANION_CATALOG.filter((c) => c.rarity === chosenTier);
    }
  } else {
    const chosenTier = pickWeightedTier(
      [
        { rarity: 'common', weight: RARITY_META.common.weight },
        { rarity: 'rare', weight: RARITY_META.rare.weight },
        { rarity: 'legendary', weight: RARITY_META.legendary.weight },
      ],
      rng
    );
    pool = DRAWABLE_COMPANION_CATALOG.filter((c) => c.rarity === chosenTier);
  }

  const picked = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
  const existing = state.owned[picked.id];
  const previousCount = existing?.count ?? 0;
  const newCount = previousCount + 1;
  const isNew = previousCount === 0;

  const prevLevel = previousCount > 0 ? getIntimacyInfo(previousCount).level : 0;
  const nextLevel = getIntimacyInfo(newCount).level;
  const leveledUp = !isNew && nextLevel > prevLevel;

  const nextOwned: Record<string, OwnedCompanionRecord> = {
    ...state.owned,
    [picked.id]: {
      companionId: picked.id,
      count: newCount,
      firstObtainedAt: existing?.firstObtainedAt ?? now,
      lastObtainedAt: now,
    },
  };

  // Reset pity whenever user gets a brand-new companion OR hits Rare/Legendary
  const resetsPity = isNew || picked.rarity !== 'common';

  const nextState: CompanionState = {
    ...state,
    points: state.points - COMPANION_DRAW_COST,
    drawsCount: state.drawsCount + 1,
    pityCounter: resetsPity ? 0 : state.pityCounter + 1,
    activeCompanionId: state.activeCompanionId ?? picked.id,
    owned: nextOwned,
  };

  return {
    nextState,
    companion: picked,
    isNew,
    previousCount,
    newCount,
    leveledUp,
    wasPityGuaranteed: isPityDraw,
  };
}

export interface SecretUnlockOutcome {
  nextState: CompanionState;
  companion: CompanionDefinition;
  alreadyUnlocked: boolean;
}

export function unlockSecretCompanion(
  state: CompanionState,
  companionId: string = SECRET_EASTER_EGG_COMPANION_ID,
  now: number = Date.now()
): SecretUnlockOutcome | null {
  const companion = COMPANION_BY_ID[companionId];
  if (!companion) return null;

  const existing = state.owned[companionId];
  if (existing && existing.count > 0) {
    return {
      nextState: state,
      companion,
      alreadyUnlocked: true,
    };
  }

  const nextOwned: Record<string, OwnedCompanionRecord> = {
    ...state.owned,
    [companionId]: {
      companionId,
      count: 1,
      firstObtainedAt: now,
      lastObtainedAt: now,
    },
  };

  return {
    nextState: {
      ...state,
      activeCompanionId: state.activeCompanionId ?? companionId,
      owned: nextOwned,
    },
    companion,
    alreadyUnlocked: false,
  };
}
