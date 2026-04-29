// SEO Title Templates and Keyword Generation Utilities

export const titleTemplates = {
  seo: [
    '{product} - {feature} | {brand} 官方',
    '{year}年最新{product} | {feature} - {brand}',
    '{product}推荐：{feature}，{benefit}',
    '专业{product} | {feature} | 全球配送 - {brand}',
    '{product} - {benefit} | 免费咨询 - {brand}',
    'Top {product} for {feature} | {brand} Official',
    'Best {product} {year} - {feature} | {brand}',
    '{product}: {feature} & {benefit} | Shop {brand}',
    'Premium {product} | {feature} - Free Shipping | {brand}',
    '{product} - {feature} | Trusted by Millions | {brand}',
  ],
  ad: [
    '🔥 {product} 限时特惠',
    '✨ 全新{product}，{benefit}',
    '💰 {product} 工厂直销价',
    '🎯 {feature}的{product}',
    '⭐ 热销{product}，{benefit}',
    '🔥 {product} Flash Sale',
    '✨ New {product} - {benefit}',
    '💰 {product} Factory Direct',
    '🎯 {product} with {feature}',
    '⭐ Best-Selling {product}',
  ],
  viral: [
    '震惊！这款{product}竟然能{benefit}',
    '99%的人不知道的{product}秘密',
    '用了这个{product}，{benefit}效果惊人',
    '别再买错了！{product}选购终极指南',
    '实测{product}：{benefit}，真的假的？',
    'You Won\'t Believe What This {product} Can Do',
    'Stop Buying Wrong {product} - Ultimate Guide',
    '{product} Review: Is {benefit} Really True?',
    'Why Everyone Is Switching to This {product}',
    'The {product} Secret Nobody Tells You',
  ],
};

export const geoKeywords = {
  US: { prefix: ['USA', 'American', 'US-based'], suffix: ['free shipping US', 'buy in America', 'US store'], cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Miami'] },
  UK: { prefix: ['UK', 'British', 'London'], suffix: ['free delivery UK', 'buy in UK', 'UK shop'], cities: ['London', 'Manchester', 'Birmingham', 'Edinburgh'] },
  JP: { prefix: ['日本', '東京', '大阪'], suffix: ['日本直送', '日本購入', '送料無料'], cities: ['東京', '大阪', '名古屋', '福岡'] },
  KR: { prefix: ['한국', '서울', '부산'], suffix: ['한국 직배송', '무료배송', '한국 구매'], cities: ['서울', '부산', '인천', '대구'] },
  DE: { prefix: ['Deutschland', 'German', 'Berlin'], suffix: ['kostenloser Versand', 'kaufen in Deutschland'], cities: ['Berlin', 'München', 'Hamburg', 'Frankfurt'] },
  FR: { prefix: ['France', 'Paris', 'French'], suffix: ['livraison gratuite', 'acheter en France'], cities: ['Paris', 'Lyon', 'Marseille', 'Toulouse'] },
  RU: { prefix: ['Россия', 'Москва', 'Russian'], suffix: ['бесплатная доставка', 'купить в России'], cities: ['Москва', 'Санкт-Петербург', 'Новосибирск'] },
  BR: { prefix: ['Brasil', 'São Paulo', 'Brazilian'], suffix: ['frete grátis', 'comprar no Brasil'], cities: ['São Paulo', 'Rio de Janeiro', 'Brasília'] },
  SA: { prefix: ['السعودية', 'الرياض', 'Saudi'], suffix: ['توصيل مجاني', 'شراء في السعودية'], cities: ['الرياض', 'جدة', 'الدمام'] },
  TH: { prefix: ['ไทย', 'กรุงเทพ', 'Thai'], suffix: ['ส่งฟรี', 'ซื้อในไทย'], cities: ['กรุงเทพ', 'เชียงใหม่', 'พัทยา'] },
  VN: { prefix: ['Việt Nam', 'Hà Nội', 'Vietnamese'], suffix: ['miễn phí vận chuyển', 'mua tại Việt Nam'], cities: ['Hà Nội', 'TP.HCM', 'Đà Nẵng'] },
  ID: { prefix: ['Indonesia', 'Jakarta', 'Indonesian'], suffix: ['gratis ongkir', 'beli di Indonesia'], cities: ['Jakarta', 'Surabaya', 'Bandung'] },
  MY: { prefix: ['Malaysia', 'KL', 'Malaysian'], suffix: ['free shipping MY', 'beli di Malaysia'], cities: ['Kuala Lumpur', 'Penang', 'Johor Bahru'] },
  PH: { prefix: ['Philippines', 'Manila', 'Filipino'], suffix: ['free shipping PH', 'buy in Philippines'], cities: ['Manila', 'Cebu', 'Davao'] },
  ES: { prefix: ['España', 'Madrid', 'Spanish'], suffix: ['envío gratis', 'comprar en España'], cities: ['Madrid', 'Barcelona', 'Valencia'] },
  IT: { prefix: ['Italia', 'Milano', 'Italian'], suffix: ['spedizione gratuita', 'acquista in Italia'], cities: ['Milano', 'Roma', 'Napoli'] },
  NL: { prefix: ['Nederland', 'Amsterdam', 'Dutch'], suffix: ['gratis verzending', 'kopen in Nederland'], cities: ['Amsterdam', 'Rotterdam', 'Den Haag'] },
  PL: { prefix: ['Polska', 'Warszawa', 'Polish'], suffix: ['darmowa wysyłka', 'kup w Polsce'], cities: ['Warszawa', 'Kraków', 'Wrocław'] },
};

export function generateKeywordVariants(baseKeyword, type = 'all') {
  const variants = {
    shortTail: [],
    exactRoot: [],
    mediumLongTail: [],
    blueOcean: [],
    questionSearch: [],
  };

  const kw = baseKeyword.trim();
  if (!kw) return variants;

  variants.shortTail = [kw, `${kw} 推荐`, `${kw} 品牌`, `best ${kw}`, `top ${kw}`, `${kw} review`];
  variants.exactRoot = [kw, `${kw}s`, `${kw} product`, `${kw} service`, `buy ${kw}`, `${kw} online`];
  variants.mediumLongTail = [`best ${kw} for beginners`, `affordable ${kw} 2024`, `${kw} comparison guide`, `professional ${kw} recommendation`, `${kw} vs alternatives`];
  variants.blueOcean = [`${kw} for small business`, `eco-friendly ${kw}`, `${kw} DIY alternative`, `budget ${kw} options`, `${kw} local supplier`];
  variants.questionSearch = [`what is the best ${kw}`, `how to choose ${kw}`, `where to buy ${kw}`, `is ${kw} worth it`, `${kw} how to use`];

  return type === 'all' ? variants : { [type]: variants[type] || [] };
}

export default { titleTemplates, geoKeywords, generateKeywordVariants };
