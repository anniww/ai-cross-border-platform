// Platform-specific compliance rules, banned words, and ad restrictions

export const platforms = {
  amazon: {
    name: 'Amazon',
    icon: '🛒',
    titleMaxLength: 200,
    descMaxLength: 2000,
    bulletPoints: 5,
    bulletMaxLength: 500,
    bannedWords: ['best', 'top', '#1', 'guaranteed', 'free shipping', 'cheapest', 'sale', 'discount', 'limited time', 'act now', 'buy now', 'click here'],
    imageRules: { minWidth: 1000, minHeight: 1000, maxSize: 10, formats: ['jpg', 'png'], bgWhite: true, noText: true, noWatermark: true },
    tagRules: { maxTags: 250, charLimit: 250 },
    restrictions: ['不允许使用夸大宣传词', '主图必须白底', '不允许添加水印或促销文字', '标题不允许使用全大写', '不允许虚假评价引导'],
  },
  shopee: {
    name: 'Shopee',
    icon: '🧡',
    titleMaxLength: 120,
    descMaxLength: 3000,
    bannedWords: ['假货', 'fake', '仿品', 'replica', 'copy', '高仿', 'AAA', '原单'],
    imageRules: { minWidth: 800, minHeight: 800, maxSize: 5, formats: ['jpg', 'png'], ratio: '1:1' },
    tagRules: { maxTags: 18 },
    restrictions: ['不允许售卖假冒伪劣商品', '图片不允许拼图超过限制', '不允许引导站外交易', '价格不允许虚标'],
  },
  tiktok: {
    name: 'TikTok',
    icon: '🎵',
    titleMaxLength: 150,
    descMaxLength: 2200,
    captionMaxLength: 150,
    bannedWords: ['earn money fast', 'get rich quick', 'miracle', 'cure', 'weight loss guaranteed', 'before and after'],
    imageRules: { ratio: '9:16', minWidth: 1080, minHeight: 1920 },
    tagRules: { maxTags: 30, maxHashtagLength: 100 },
    restrictions: ['不允许虚假健康声明', '不允许未经授权的品牌使用', '不允许暴力或成人内容', '广告必须标注为广告', '不允许引导未成年人消费'],
  },
  facebook: {
    name: 'Facebook',
    icon: '📘',
    titleMaxLength: 40,
    descMaxLength: 125,
    bodyMaxLength: 2000,
    bannedWords: ['you are', 'your body', 'your weight', 'personal attributes', 'race', 'religion', 'sexual orientation'],
    imageRules: { ratio: '1.91:1', minWidth: 1200, minHeight: 628, textOverlay: 20 },
    tagRules: { maxTags: 30 },
    restrictions: ['不允许涉及个人属性的定向广告', '图片文字占比不超过20%', '不允许误导性内容', '不允许歧视性内容', '落地页必须与广告内容一致'],
  },
  instagram: {
    name: 'Instagram',
    icon: '📸',
    titleMaxLength: 40,
    captionMaxLength: 2200,
    bannedWords: ['follow for follow', 'f4f', 'like for like', 'l4l', 'dm to buy'],
    imageRules: { ratios: ['1:1', '4:5', '1.91:1'], minWidth: 1080 },
    tagRules: { maxTags: 30, maxHashtagLength: 100 },
    restrictions: ['不允许使用虚假互动引导', '品牌合作必须标注', '不允许售卖违禁品', '不允许使用误导性滤镜做效果对比'],
  },
  x: {
    name: 'X (Twitter)',
    icon: '✖',
    tweetMaxLength: 280,
    adTitleMaxLength: 70,
    adDescMaxLength: 200,
    bannedWords: ['hack', 'exploit', 'leaked', 'free followers'],
    imageRules: { ratio: '16:9', minWidth: 1200, minHeight: 675 },
    tagRules: { maxTags: 10 },
    restrictions: ['推文限制280字符', '不允许垃圾信息和自动化滥用', '不允许误导性政治广告', '不允许操纵趋势话题'],
  },
  youtube: {
    name: 'YouTube',
    icon: '▶️',
    titleMaxLength: 100,
    descMaxLength: 5000,
    tagMaxLength: 500,
    bannedWords: ['sub4sub', 'subscribe and win', 'free giveaway', 'click bait'],
    imageRules: { ratio: '16:9', minWidth: 1280, minHeight: 720 },
    tagRules: { maxTags: 15, maxTagLength: 500 },
    restrictions: ['缩略图不允许误导性内容', '标题不允许全大写点击诱导', '不允许虚假赠品活动', '广告必须符合YouTube广告政策'],
  },
  threads: {
    name: 'Threads',
    icon: '🧵',
    postMaxLength: 500,
    bannedWords: ['follow train', 'engagement pod'],
    imageRules: { ratios: ['1:1', '4:5'], minWidth: 1080 },
    tagRules: { maxTags: 5 },
    restrictions: ['帖子限制500字符', '不允许垃圾营销', '不允许虚假信息传播'],
  },
  pinterest: {
    name: 'Pinterest',
    icon: '📌',
    titleMaxLength: 100,
    descMaxLength: 500,
    bannedWords: ['weight loss before after', 'miracle cure', 'get rich'],
    imageRules: { ratio: '2:3', minWidth: 1000, minHeight: 1500 },
    tagRules: { maxTags: 20 },
    restrictions: ['图片必须高质量', '不允许虚假健康声明', '不允许成人内容', 'Pin描述必须准确描述内容'],
  },
  vk: {
    name: 'VK',
    icon: '💙',
    postMaxLength: 15895,
    adTitleMaxLength: 33,
    adDescMaxLength: 70,
    bannedWords: ['обман', 'развод', 'лохотрон', 'заработок без вложений'],
    imageRules: { minWidth: 537, minHeight: 240 },
    tagRules: { maxTags: 10 },
    restrictions: ['广告标题限33字符', '广告描述限70字符', '不允许虚假广告', '必须遵守俄罗斯广告法'],
  },
};

export function checkCompliance(content, platform, type = 'copy') {
  const rules = platforms[platform];
  if (!rules) return { passed: true, issues: [] };

  const issues = [];
  const text = typeof content === 'string' ? content : '';

  // Check length limits
  if (type === 'title' && rules.titleMaxLength && text.length > rules.titleMaxLength) {
    issues.push({ type: 'error', field: 'length', message: `标题超出${rules.name}限制（${text.length}/${rules.titleMaxLength}字符）` });
  }
  if (type === 'copy' && rules.descMaxLength && text.length > rules.descMaxLength) {
    issues.push({ type: 'error', field: 'length', message: `文案超出${rules.name}限制（${text.length}/${rules.descMaxLength}字符）` });
  }

  // Check banned words
  if (rules.bannedWords) {
    rules.bannedWords.forEach(word => {
      if (text.toLowerCase().includes(word.toLowerCase())) {
        issues.push({ type: 'error', field: 'bannedWord', word, message: `包含${rules.name}违禁词: "${word}"` });
      }
    });
  }

  return {
    passed: issues.filter(i => i.type === 'error').length === 0,
    issues,
    platform: rules.name,
    restrictions: rules.restrictions,
  };
}

export default platforms;
