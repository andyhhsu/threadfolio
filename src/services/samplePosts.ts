import type { CreatePostInput } from '@/src/db/types';

export interface SampleSeedItem {
  post: CreatePostInput;
  tags: string[];
}

export function getSampleSeedItems(): SampleSeedItem[] {
  const now = Date.now();
  const hour = 60 * 60 * 1000;

  return [
    {
      post: {
        canonicalUrl: 'https://www.threads.net/@taipei.coffee.notes/post/C9SampleCafe01',
        originalUrl: 'https://www.threads.net/@taipei.coffee.notes/post/C9SampleCafe01?xmt=AQGz1',
        postCode: 'C9SampleCafe01',
        authorHandle: 'taipei.coffee.notes',
        authorName: '台北巷弄咖啡誌',
        contentText:
          '大安區靜巷裡藏著一間只有八個座位的手沖吧台，下午三點陽光斜射在木質吧台上超級療癒。老闆的衣索比亞水洗帶著明顯白桃與茉莉花香，布丁微苦焦糖收尾非常平衡。#台北咖啡 #手沖 #周末散步',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
        suggestedHashtags: ['台北咖啡', '手沖', '周末散步'],
        note: '週末約朋友去，記得先看 IG 公告當日公休時間。',
        status: 'archived',
        isStarred: true,
        parseStatus: 'parsed',
        createdAt: now - 2 * hour,
      },
      tags: ['台北咖啡', '周末散步'],
    },
    {
      post: {
        canonicalUrl: 'https://www.threads.net/@ui.craft.studio/post/C9SampleDesign02',
        originalUrl: 'https://www.threads.net/@ui.craft.studio/post/C9SampleDesign02',
        postCode: 'C9SampleDesign02',
        authorHandle: 'ui.craft.studio',
        authorName: '林森設計筆記',
        contentText:
          '做了十年介面設計後最大的體悟：讓使用者覺得「順手」的關鍵從來不是炫技動畫，而是減少一次不必要的跳轉。如果列表卡片已經看懂 80% 的脈絡，點擊就直接帶他去目的地，整理動作留在手勢與抽屜裡就好。#設計靈感 #UX思考 #產品設計',
        thumbnailUrl: null,
        suggestedHashtags: ['設計靈感', 'UX思考', '產品設計'],
        note: '這段 UX 原則超準，可以直接當作下次介面改版的檢核標準。',
        status: 'archived',
        isStarred: true,
        parseStatus: 'parsed',
        createdAt: now - 7 * hour,
      },
      tags: ['設計靈感', 'UX思考'],
    },
    {
      post: {
        canonicalUrl: 'https://www.threads.net/@dev.workflow.tw/post/C9SampleAI03',
        originalUrl: 'https://www.threads.net/@dev.workflow.tw/post/C9SampleAI03',
        postCode: 'C9SampleAI03',
        authorHandle: 'dev.workflow.tw',
        authorName: '阿凱的效率實驗室',
        contentText:
          '分享一個我每天都在用的個人知識整理術：\n1. 滑社群看到好文先無腦秒存進收件匣，絕不打斷閱讀流\n2. 睡前花 3 分鐘左右滑動清空：值得回味的加星號，普通參考直接歸檔\n3. 用 2-3 個寬鬆標籤就好，剩下交給全文搜尋！\n#知識管理 #工作流 #個人成長',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=80',
        suggestedHashtags: ['知識管理', '工作流', '個人成長'],
        note: '',
        status: 'inbox',
        isStarred: false,
        parseStatus: 'parsed',
        createdAt: now - 22 * hour,
      },
      tags: [],
    },
    {
      post: {
        canonicalUrl: 'https://www.threads.net/@kyoto.slowtravel/post/C9SampleTravel04',
        originalUrl: 'https://www.threads.net/@kyoto.slowtravel/post/C9SampleTravel04',
        postCode: 'C9SampleTravel04',
        authorHandle: 'kyoto.slowtravel',
        authorName: '京都慢旅筆記',
        contentText:
          '鴨川清晨六點半幾乎沒有觀光客，沿著出町柳往南走到三條，買一顆剛出爐的豆餅配熱焙茶，看著水鳥貼著水面滑行，是這趟關西旅行最捨不得忘記的片段。#京都旅行 #慢旅',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80',
        suggestedHashtags: ['京都旅行', '慢旅'],
        note: '秋天行程參考：出町ふたば豆餅早上 8:30 開門。',
        status: 'archived',
        isStarred: false,
        parseStatus: 'parsed',
        createdAt: now - 68 * hour,
      },
      tags: ['京都旅行'],
    },
  ];
}
