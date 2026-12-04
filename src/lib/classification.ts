import { getPostTags } from './tags';

export const GENRES = ['食べる', '観光', '宿泊', '体験', 'イベント', '文化・歴史', '自然', '買い物'];

const KNOWN_AREAS = new Set([
  '熊本県内全域','熊本地域','熊本市エリア','熊本市中央区','熊本市東区','熊本市西区','熊本市南区','熊本市北区',
  '荒尾・玉名地域','荒尾市','玉名市','玉東町','南関町','長洲町','和水町','玉名・荒尾・山鹿',
  '山鹿・鹿本地域','山鹿市',
  '菊池地域','菊池市','合志市','大津町','菊陽町','菊池・合志',
  '阿蘇地域','阿蘇市','南阿蘇村','高森町','西原村','小国町','南小国町','産山村','南阿蘇・高森・西原村','小国・南小国・産山',
  '宇城地域','宇土市','宇城市','美里町',
  '上益城地域','益城町','御船町','嘉島町','甲佐町','山都町',
  '八代地域','八代市','氷川町',
  '水俣・芦北地域','水俣市','芦北町','津奈木町',
  '人吉・球磨地域','人吉市','錦町','多良木町','湯前町','水上村','相良村','五木村','山江村','球磨村','あさぎり町','球磨地域','人吉・水俣・葦北・球磨',
  '天草地域','天草市','上天草市','苓北町','天草郡','天草エリア'
]);

export function getPostArea(data: { area?: string; category?: string }): string {
  const value = (data.area || data.category || '').trim();
  return KNOWN_AREAS.has(value) ? value : '熊本県内全域';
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
