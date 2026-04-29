import { useState } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import { storage } from '../../utils/storage';
import { geoKeywords, generateKeywordVariants } from '../../utils/seoTemplates';
import { IconZap, IconCopy, IconCheck, IconRefresh } from '../../components/icons/Icons';

const KEYWORD_TYPES = ['shortTail', 'exactRoot', 'mediumLongTail', 'blueOcean', 'questionSearch'];
const GEO_REGIONS = Object.keys(geoKeywords);

export default function SeoModule() {
  const { t } = useI18n();
  const [tab, setTab] = useState('titles');
  const [product, setProduct] = useState('');
  const [brand, setBrand] = useState('');
  const [industry, setIndustry] = useState('');
  const [country, setCountry] = useState('US');
  const [titles, setTitles] = useState({ seo: [], ad: [], viral: [] });
  const [keywords, setKeywords] = useState({});
  const [geoResults, setGeoResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState('');

  const generateTitles = async () => {
    if (!product.trim()) return;
    setLoading(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: '你是SEO标题优化专家。根据产品信息生成三类标题，以JSON格式返回：{"seo":["标题1","标题2","标题3","标题4","标题5"],"ad":["标题1","标题2","标题3","标题4","标题5"],"viral":["标题1","标题2","标题3","标题4","标题5"]}。seo是搜索引擎收录级标题，ad是广告短标题，viral是引流爆款标题。' },
        { role: 'user', content: `产品：${product}\n品牌：${brand}\n行业：${industry}\n目标地区：${country}` }
      ], 'seo');
      try { setTitles(JSON.parse(result.replace(/```json?\n?/g, '').replace(/```/g, '').trim())); }
      catch { setTitles({ seo: [result], ad: [], viral: [] }); }
      storage.addToHistory?.('seo_titles', { product, brand, industry, country, result });
    } catch (error) { alert('生成失败: ' + error.message); }
    finally { setLoading(false); }
  };

  const generateKeywords = async () => {
    if (!product.trim()) return;
    setLoading(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: '你是SEO关键词专家。根据产品生成五类关键词，以JSON格式返回：{"shortTail":["词1","词2","词3","词4","词5"],"exactRoot":["词1","词2","词3"],"mediumLongTail":["词1","词2","词3","词4","词5"],"blueOcean":["词1","词2","词3","词4","词5"],"questionSearch":["词1","词2","词3","词4","词5"]}' },
        { role: 'user', content: `产品：${product}\n行业：${industry}\n目标地区：${country}` }
      ], 'seo');
      try { setKeywords(JSON.parse(result.replace(/```json?\n?/g, '').replace(/```/g, '').trim())); }
      catch { setKeywords(generateKeywordVariants(product)); }
      storage.addToHistory?.('seo_keywords', { product, industry, country, result });
    } catch (error) { setKeywords(generateKeywordVariants(product)); }
    finally { setLoading(false); }
  };

  const generateGeoKeywords = async () => {
    if (!product.trim()) return;
    setLoading(true);
    try {
      const geo = geoKeywords[country] || geoKeywords['US'];
      const result = await aiService.chat([
        { role: 'system', content: '你是GEO地域SEO专家。根据产品和地区生成本地化定向关键词，以JSON数组格式返回：["关键词1","关键词2",...]，至少生成15个。' },
        { role: 'user', content: `产品：${product}\n地区：${country}\n地区前缀参考：${geo.prefix.join(',')}\n地区后缀参考：${geo.suffix.join(',')}\n城市：${geo.cities.join(',')}` }
      ], 'seo');
      try { setGeoResults(JSON.parse(result.replace(/```json?\n?/g, '').replace(/```/g, '').trim())); }
      catch { setGeoResults(geo.prefix.map(p => `${p} ${product}`).concat(geo.suffix.map(s => `${product} ${s}`))); }
    } catch (error) {
      const geo = geoKeywords[country] || geoKeywords['US'];
      setGeoResults(geo.prefix.map(p => `${p} ${product}`));
    } finally { setLoading(false); }
  };

  const copyText = (text, id) => { navigator.clipboard.writeText(text); setCopied(id); setTimeout(() => setCopied(''), 1500); };
  const copyAll = (items) => { navigator.clipboard.writeText(items.join('\n')); setCopied('all'); setTimeout(() => setCopied(''), 1500); };

  const tabs = [
    { key: 'titles', label: t('seo.titleGen') },
    { key: 'keywords', label: t('seo.keywords') },
    { key: 'geo', label: t('seo.geoKeywords') },
  ];

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-7xl mx-auto p-5 lg:p-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{t('seo.title')}</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>关键词研究 · 标题生成 · GEO地域优化 · 多语言SEO</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Left */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card-static p-4 space-y-3">
              <div>
                <label className="field-label">{t('seo.product')}</label>
                <input value={product} onChange={e => setProduct(e.target.value)} className="input-field" placeholder="输入产品/服务名称..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="field-label">品牌</label>
                  <input value={brand} onChange={e => setBrand(e.target.value)} className="input-field" placeholder="品牌名称" />
                </div>
                <div>
                  <label className="field-label">{t('seo.industry')}</label>
                  <input value={industry} onChange={e => setIndustry(e.target.value)} className="input-field" placeholder="行业领域" />
                </div>
              </div>
              <div>
                <label className="field-label">{t('seo.country')}</label>
                <select value={country} onChange={e => setCountry(e.target.value)} className="input-field">
                  {GEO_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            </div>

            {/* Tabs */}
            <div className="card-static p-1">
              <div className="flex rounded-lg p-0.5" style={{ background: 'var(--bg-raised)' }}>
                {tabs.map(tb => (
                  <button key={tb.key} onClick={() => setTab(tb.key)}
                    className="flex-1 py-2 rounded-md text-xs font-medium transition-all"
                    style={{ background: tab === tb.key ? 'var(--accent)' : 'transparent', color: tab === tb.key ? 'white' : 'var(--text-secondary)' }}>
                    {tb.label}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => { if (tab === 'titles') generateTitles(); else if (tab === 'keywords') generateKeywords(); else generateGeoKeywords(); }}
              disabled={loading || !product.trim()} className="btn btn-primary btn-lg w-full">
              {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> 生成中...</> : <><IconZap size={15} /> {t('seo.generate')}</>}
            </button>
          </div>

          {/* Right */}
          <div className="lg:col-span-3 space-y-4">
            {tab === 'titles' && ['seo', 'ad', 'viral'].map(section => (
              <div key={section} className="card-static p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-semibold" style={{ color: 'var(--accent-light)' }}>
                    {section === 'seo' ? t('seo.seoTitle') : section === 'ad' ? t('seo.adTitle') : t('seo.viralTitle')}
                  </h4>
                  {titles[section]?.length > 0 && (
                    <button onClick={() => copyAll(titles[section])} className="btn btn-ghost btn-xs">
                      {copied === 'all' ? <><IconCheck size={10} /> 已复制</> : <><IconCopy size={10} /> 全部</>}
                    </button>
                  )}
                </div>
                {titles[section]?.length > 0 ? (
                  <div className="space-y-2">
                    {titles[section].map((title, i) => (
                      <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg group transition-all"
                        style={{ background: 'var(--bg-raised)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-overlay)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-raised)'}>
                        <span className="text-xs flex-1" style={{ color: 'var(--text-primary)' }}>{title}</span>
                        <button onClick={() => copyText(title, `${section}-${i}`)} className="opacity-0 group-hover:opacity-100 transition" style={{ color: 'var(--accent)' }}>
                          {copied === `${section}-${i}` ? <IconCheck size={14} /> : <IconCopy size={14} />}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-xs text-center py-4" style={{ color: 'var(--text-tertiary)' }}>点击生成获取标题</p>}
              </div>
            ))}

            {tab === 'keywords' && KEYWORD_TYPES.map(type => (
              <div key={type} className="card-static p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-semibold" style={{ color: 'var(--accent-light)' }}>{t(`seo.${type}`)}</h4>
                  {keywords[type]?.length > 0 && (
                    <button onClick={() => copyAll(keywords[type])} className="btn btn-ghost btn-xs"><IconCopy size={10} /> 全部</button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {keywords[type]?.length > 0 ? keywords[type].map((kw, i) => (
                    <button key={i} onClick={() => copyText(kw, `${type}-${i}`)} className={`chip ${copied === `${type}-${i}` ? 'chip-active' : ''}`}>{kw}</button>
                  )) : <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>点击生成获取关键词</p>}
                </div>
              </div>
            ))}

            {tab === 'geo' && (
              <div className="card-static p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-semibold" style={{ color: 'var(--accent-light)' }}>{t('seo.geoKeywords')} - {country}</h4>
                  {geoResults.length > 0 && (
                    <button onClick={() => copyAll(geoResults)} className="btn btn-ghost btn-xs"><IconCopy size={10} /> 全部</button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {geoResults.length > 0 ? geoResults.map((kw, i) => (
                    <button key={i} onClick={() => copyText(kw, `geo-${i}`)} className={`chip ${copied === `geo-${i}` ? 'chip-active' : ''}`}>{kw}</button>
                  )) : <p className="text-xs text-center py-8 w-full" style={{ color: 'var(--text-tertiary)' }}>选择地区并点击生成按钮获取GEO关键词</p>}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
