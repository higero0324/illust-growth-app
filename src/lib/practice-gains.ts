const gainMap: Array<{ keywords: string[]; gains: Record<string, number> }> = [
  { keywords: ['線', '曲線', '円', '楕円', 'ペン', 'クリーン', '線画'], gains: { line: 2.5 } },
  { keywords: ['パース', '透視', '箱', '円柱', '球', '円錐', '多面体', '断面', '回転', '立体'], gains: { perspective: 2.5 } },
  { keywords: ['構図', '三分割', '対角線', '視線', '奥行き', '演出', 'ストーリー', '日の丸'], gains: { composition: 2.2 } },
  { keywords: ['人体', 'ポーズ', '棒人間', '骨格', '筋肉', '顔', '目', '鼻', '口', '耳', '髪', '表情'], gains: { character: 2.5 } },
  { keywords: ['色', '彩度', '明度', '配色', '補色', '色彩', '雰囲気'], gains: { color: 2.2 } },
  { keywords: ['陰影', '光', '影', 'ライティング', '逆光', 'リムライト', '明暗', '光源'], gains: { detail: 2.2 } },
  { keywords: ['質感', '木', '金属', 'ガラス', '布', '革', '水', '肌', '髪'], gains: { detail: 2.2 } },
  { keywords: ['背景', '空', '雲', '建物', '街並み', '室内', '草', '一枚絵'], gains: { detail: 2 } },
  { keywords: ['クロッキー', '模写', 'デッサン', 'ワンドロ', '漫画', '制作', '作品'], gains: { composition: 1.8, character: 1.8, detail: 1.6 } },
];

export function getPracticeGains(text: string): Record<string, number> {
  const lower = text.toLowerCase();
  const gains: Record<string, number> = {};

  gainMap.forEach((entry) => {
    if (entry.keywords.some((keyword) => lower.includes(keyword.toLowerCase()))) {
      Object.entries(entry.gains).forEach(([key, value]) => {
        gains[key] = (gains[key] || 0) + value;
      });
    }
  });

  return Object.keys(gains).length > 0 ? gains : { composition: 1.2 };
}
