export type PracticeCatalogItem = {
  id: string;
  title: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  tags: string[];
  xp: number;
};

export const practiceCatalog: PracticeCatalogItem[] = [
  { id: 'line-basic', title: '線を引く練習', category: '線画', difficulty: 'beginner', description: '線の強弱と安定感を整える基礎メニュー', tags: ['線画', '基礎'], xp: 20 },
  { id: 'curve-basic', title: '曲線の練習', category: '線画', difficulty: 'beginner', description: '曲線を滑らかに描くための反復練習', tags: ['線画', '曲線'], xp: 18 },
  { id: 'circle-ellipse', title: '円・楕円の描き分け', category: '線画', difficulty: 'beginner', description: '円と楕円の構造を理解する', tags: ['線画', '形'], xp: 18 },
  { id: 'box-perspective', title: '箱の配置練習', category: 'パース', difficulty: 'beginner', description: '一点透視・二点透視を使った箱の配置', tags: ['パース', '立体'], xp: 24 },
  { id: 'room-perspective', title: '部屋のパース練習', category: 'パース', difficulty: 'intermediate', description: '部屋の奥行きと平面の整理', tags: ['パース', '空間'], xp: 28 },
  { id: 'gesture-drawing', title: 'ジェスチャードローイング', category: '実践', difficulty: 'beginner', description: '動きのあるポーズを素早く捉える', tags: ['実践', '人体'], xp: 22 },
  { id: 'stick-figure', title: '棒人間からの人体練習', category: '人体', difficulty: 'beginner', description: '骨格とバランスを理解する', tags: ['人体', '構造'], xp: 22 },
  { id: 'light-shadow', title: '球体の陰影練習', category: '光・影', difficulty: 'intermediate', description: '光源と明暗の関係を学ぶ', tags: ['光・影', '陰影'], xp: 26 },
  { id: 'color-study', title: '配色の色彩練習', category: '色彩', difficulty: 'intermediate', description: '配色と雰囲気作りを意識する', tags: ['色彩', '配色'], xp: 24 },
  { id: 'texture-study', title: '質感の観察練習', category: '質感', difficulty: 'intermediate', description: '木・金属・布などの質感を描く', tags: ['質感', '観察'], xp: 24 },
  { id: 'background-scene', title: '背景の構成練習', category: '背景', difficulty: 'intermediate', description: '空・雲・建物を組み合わせる', tags: ['背景', '構図'], xp: 24 },
  { id: 'composition-study', title: '構図の演出練習', category: '構図', difficulty: 'intermediate', description: '日の丸・三分割・対角線を使う', tags: ['構図', '演出'], xp: 24 },
  { id: 'character-design', title: 'キャラクターデザイン練習', category: 'キャラクターデザイン', difficulty: 'advanced', description: 'シルエットと衣装の設計を行う', tags: ['キャラクターデザイン', '設定'], xp: 30 },
  { id: 'croquis-30s', title: 'クロッキー（30秒）', category: '実践', difficulty: 'beginner', description: '素早くポーズを捉える総合力トレーニング', tags: ['実践', 'クロッキー'], xp: 20 },
  { id: 'croquis-1m', title: 'クロッキー（1分）', category: '実践', difficulty: 'beginner', description: '姿勢と動きのバランスを把握する', tags: ['実践', 'クロッキー'], xp: 22 },
  { id: 'croquis-5m', title: 'クロッキー（5分）', category: '実践', difficulty: 'intermediate', description: '形と構造を丁寧に捉える', tags: ['実践', 'クロッキー'], xp: 26 },
  { id: 'copy-study', title: '模写練習', category: '実践', difficulty: 'intermediate', description: '構造と表現の解像度を上げる', tags: ['実践', '模写'], xp: 24 },
  { id: 'drawing-study', title: 'デッサン練習', category: '実践', difficulty: 'intermediate', description: '立体感と陰影を強化する', tags: ['実践', 'デッサン'], xp: 26 },
  { id: 'one-page-comic', title: '漫画1ページ制作', category: '実践', difficulty: 'advanced', description: '構図・人物・演出を一つの作品にまとめる', tags: ['実践', '漫画'], xp: 32 },
  { id: 'original-work', title: 'オリジナル作品制作', category: '実践', difficulty: 'advanced', description: '一枚絵やキャラ制作で総合力を鍛える', tags: ['実践', '制作'], xp: 34 },
];
