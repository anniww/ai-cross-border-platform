import { useState } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import storage from '../../utils/storage';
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
      try {
        const parsed = JSON.parse(result.replace(/```json?\n?/g, '').replace(/```/g, '').trim());
        setTitles(parsed);
      } catch { setTitles({ seo: [result], ad: [], viral: [] }); }
      storage.addToHistory('seo_titles', { product, brand, industry, country, result });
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
      storage.addToHistory('seo_keywords', { product, industry, country, result });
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
    <div className="h-full flex flex-col lg:flex-row gap-4 p-4 overflow-auto">
      {/* Left Panel */}
      <div className="lg:w-2/5 space-y-4 animate-fade-in">
        <div className="glass-card p-5">
          <div className="space-y-3">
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
        </div>

        <div className="glass-card p-2">
          <div className="flex gap-1" style={{ background: 'var(--bg-input)', borderRadius: '10px', padding: '3px' }}>
            {tabs.map(tb => (
              <button key={tb.key} onClick={() => setTab(tb.key)}
                className="flex-1 py-2 rounded-lg text-[11px] font-semibold transition-all duration-200"
                style={{
                  background: tab === tb.key ? 'var(--accent-gradient)' : 'transparent',
                  color: tab === tb.key ? 'white' : 'var(--text-secondary)',
                  boxShadow: tab === tb.key ? '0 2px 8px var(--accent-glow)' : 'none',
                }}>
                {tb.label}
              </button>
            ))}
          </div>
        </div>

        <button onClick={() => { if (tab === 'titles') generateTitles(); else if (tab === 'keywords') generateKeywords(); else generateGeoKeywords(); }}
          disabled={loading || !product.trim()} className="btn-accent w-full !py-3 !text-sm !rounded-xl flex items-center justify-center gap-2">
          {loading ? <><IconRefresh size={16} /> 生成中...</> : <><IconZap size={16} /> {t('seo.generate')}</>}
        </button>
      </div>

      {/* Right Panel */}
      <div className="lg:w-3/5 space-y-4 animate-fade-in" style={{ animationDelay: '100ms' }}>
        {tab === 'titles' && [
          { key: 'seo', label: t('seo.seoTitle') },
          { key: 'ad', label: t('seo.adTitle') },
          { key: 'viral', label: t('seo.viralTitle') },
        ].map(section => (
          <div key={section.key} className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-semibold uppercase" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>{section.label}</h4>
              {titles[section.key]?.length > 0 && (
                <button onClick={() => copyAll(titles[section.key])} className="btn-secondary !py-1 !px-2 !text-[10px] flex items-center gap-1">
                  {copied === 'all' ? <><IconCheck size={10} /> 已复制</> : <><IconCopy size={10} /> 全部复制</>}
                </button>
              )}
            </div>
            {titles[section.key]?.length > 0 ? (
              <div className="space-y-2">
                {titles[section.key].map((title, i) => (
                  <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg group transition-all" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-secondary)' }}>
                    <span className="text-xs flex-1" style={{ color: 'var(--text-primary)' }}>{title}</span>
                    <button onClick={() => copyText(title, `${section.key}-${i}`)} className="opacity-0 group-hover:opacity-100 transition" style={{ color: 'var(--accent)' }}>
                      {copied === `${section.key}-${i}` ? <IconCheck size={14} /> : <IconCopy size={14} />}
                    </button>
                  </div>
                ))}
              </div>
            ) : <p className="text-xs text-center py-4" style={{ color: 'var(--text-muted)' }}>点击生成获取标题</p>}
          </div>
        ))}

        {tab === 'keywords' && KEYWORD_TYPES.map(type => (
          <div key={type} className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-semibold uppercase" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>{t(`seo.${type}`)}</h4>
              {keywords[type]?.length > 0 && (
                <button onClick={() => copyAll(keywords[type])} className="btn-secondary !py-1 !px-2 !text-[10px] flex items-center gap-1">
                  <IconCopy size={10} /> 全部复制
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {keywords[type]?.length > 0 ? keywords[type].map((kw, i) => (
                <span key={i} className="chip" onClick={() => copyText(kw, `${type}-${i}`)}>
                  {kw} {copied === `${type}-${i}` ? '✓' : ''}
                </span>
              )) : <p className="text-xs" style={{ color: 'var(--text-muted)' }}>点击生成获取关键词</p>}
            </div>
          </div>
        ))}

        {tab === 'geo' && (
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-semibold uppercase" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>{t('seo.geoKeywords')} - {country}</h4>
              {geoResults.length > 0 && (
                <button onClick={() => copyAll(geoResults)} className="btn-secondary !py-1 !px-2 !text-[10px] flex items-center gap-1">
                  <IconCopy size={10} /> 全部复制
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {geoResults.length > 0 ? geoResults.map((kw, i) => (
                <span key={i} className="chip" onClick={() => copyText(kw, `geo-${i}`)}>
                  {kw} {copied === `geo-${i}` ? '✓' : ''}
                </span>
              )) : <p className="text-xs text-center py-6 w-full" style={{ color: 'var(--text-muted)' }}>选择地区并点击生成按钮获取GEO关键词</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
