import { getPostTags } from './tags';

export const GENRES = ['食べる', '観光', '宿泊', '体験', 'イベント', '文化・歴史', '自然', '買い物'];

export function getPostArea(data: { area?: string; category?: string }): string {
  const value = (data.area || data.category || '').trim();
  return value && value !== 'お知らせ' ? value : '熊本県内全域';
}

export function getPostGenres(data: { genres?: string[]; slug: string }): string[] {
  const explicit = (data.genres || []).filter((genre) => GENRES.includes(genre));
  if (explicit.length) return [...new Set(explicit)];
  const tags = getPostTags(data.slug).map((tag) => tag.toLowerCase());
  const rules: Record<string, string[]> = {
    '食べる': ['食べる','グルメ','ランチ','ディナー','カフェ','スイーツ','ラーメン','パン','料理','飲食','レストラン','居酒屋','テイクアウト'],
    '宿泊': ['宿泊','ホテル','旅館','民宿','温泉宿','ゲストハウス'],
    '体験': ['体験','アクティビティ','遊び','ものづくり','キャンプ','アウトドア'],
    'イベント': ['イベント','祭り','フェス','マルシェ','花火','百華百彩'],
    '文化・歴史': ['歴史','文化','神社','寺','城','伝統','工芸','史跡'],
    '自然': ['自然','山','海','川','滝','絶景','花','紅葉','桜'],
    '買い物': ['買い物','ショッピング','雑貨','お土産','土産','道の駅','市場']
  };
  const inferred = GENRES.filter((genre) => (rules[genre] || []).some((word) => tags.some((tag) => tag.includes(word))));
  return inferred.length ? inferred : ['観光'];
}
