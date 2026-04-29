import { useState } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import storage from '../../utils/storage';
import { titleTemplates, geoKeywords, generateKeywordVariants } from '../../utils/seoTemplates';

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
        const parsed = JSON.parse(result);
        setTitles(parsed);
      } catch {
        setTitles({ seo: [result], ad: [], viral: [] });
      }
      storage.addToHistory('seo_titles', { product, brand, industry, country, result });
    } catch (error) {
      alert('生成失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const generateKeywords = async () => {
    if (!product.trim()) return;
    setLoading(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: '你是SEO关键词专家。根据产品生成五类关键词，以JSON格式返回：{"shortTail":["词1","词2","词3","词4","词5"],"exactRoot":["词1","词2","词3"],"mediumLongTail":["词1","词2","词3","词4","词5"],"blueOcean":["词1","词2","词3","词4","词5"],"questionSearch":["词1","词2","词3","词4","词5"]}' },
        { role: 'user', content: `产品：${product}\n行业：${industry}\n目标地区：${country}` }
      ], 'seo');
      try {
        setKeywords(JSON.parse(result));
      } catch {
        const basic = generateKeywordVariants(product);
        setKeywords(basic);
      }
      storage.addToHistory('seo_keywords', { product, industry, country, result });
    } catch (error) {
      const basic = generateKeywordVariants(product);
      setKeywords(basic);
    } finally {
      setLoading(false);
    }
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
      try {
        setGeoResults(JSON.parse(result));
      } catch {
        setGeoResults(geo.prefix.map(p => `${p} ${product}`).concat(geo.suffix.map(s => `${product} ${s}`)));
      }
    } catch (error) {
      const geo = geoKeywords[country] || geoKeywords['US'];
      setGeoResults(geo.prefix.map(p => `${p} ${product}`));
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(''), 1500);
  };

  const copyAll = (items) => {
    navigator.clipboard.writeText(items.join('\n'));
    setCopied('all');
    setTimeout(() => setCopied(''), 1500);
  };

  const tabs = [
    { key: 'titles', label: t('seo.titleGen') },
    { key: 'keywords', label: t('seo.keywords') },
    { key: 'geo', label: t('seo.geoKeywords') },
  ];

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 p-4 overflow-auto">
      {/* Left - Input */}
      <div className="lg:w-2/5 space-y-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
          <h3 className="font-medium text-slate-800 mb-3">{t('seo.title')}</h3>
          <div className="space-y-3">
            <div>
              <label className="text-sm text-slate-600 mb-1 block">{t('seo.product')}</label>
              <input value={product} onChange={e => setProduct(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="例：智能手表" />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">品牌名称</label>
              <input value={brand} onChange={e => setBrand(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="例：TechBrand" />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">{t('seo.industry')}</label>
              <input value={industry} onChange={e => setIndustry(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="例：消费电子" />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">{t('seo.country')}</label>
              <select value={country} onChange={e => setCountry(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {GEO_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex gap-2">
          {tabs.map(tb => (
            <button key={tb.key} onClick={() => setTab(tb.key)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${tab === tb.key ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}`}>
              {tb.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => { if (tab === 'titles') generateTitles(); else if (tab === 'keywords') generateKeywords(); else generateGeoKeywords(); }}
          disabled={loading || !product.trim()}
          className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
        >
          {loading ? '生成中...' : t('seo.generate')}
        </button>
      </div>

      {/* Right - Results */}
      <div className="lg:w-3/5 space-y-4">
        {tab === 'titles' && (
          <>
            {[
              { key: 'seo', label: t('seo.seoTitle'), icon: '🔍' },
              { key: 'ad', label: t('seo.adTitle'), icon: '📢' },
              { key: 'viral', label: t('seo.viralTitle'), icon: '🔥' },
            ].map(section => (
              <div key={section.key} className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-slate-800 text-sm">{section.icon} {section.label}</h4>
                  {titles[section.key]?.length > 0 && (
                    <button onClick={() => copyAll(titles[section.key])} className="text-xs text-indigo-600 hover:text-indigo-800">
                      {copied === 'all' ? '✓ 已复制' : '复制全部'}
                    </button>
                  )}
                </div>
                <div className="space-y-1.5">
                  {titles[section.key]?.length > 0 ? titles[section.key].map((title, i) => (
                    <div key={i} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2 group">
                      <span className="text-sm text-slate-700 flex-1">{title}</span>
                      <button onClick={() => copyToClipboard(title, `${section.key}-${i}`)} className="text-xs text-slate-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition ml-2">
                        {copied === `${section.key}-${i}` ? '✓' : '复制'}
                      </button>
                    </div>
                  )) : (
                    <p className="text-sm text-slate-400 py-2">点击生成按钮获取标题</p>
                  )}
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'keywords' && (
          <div className="space-y-3">
            {KEYWORD_TYPES.map(type => (
              <div key={type} className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-slate-800 text-sm">{t(`seo.${type}`)}</h4>
                  {keywords[type]?.length > 0 && (
                    <button onClick={() => copyAll(keywords[type])} className="text-xs text-indigo-600 hover:text-indigo-800">复制全部</button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {keywords[type]?.map((kw, i) => (
                    <span key={i} onClick={() => copyToClipboard(kw, `${type}-${i}`)} className="px-2 py-1 bg-slate-100 text-slate-700 rounded-md text-xs cursor-pointer hover:bg-indigo-100 hover:text-indigo-700 transition">
                      {kw} {copied === `${type}-${i}` ? '✓' : ''}
                    </span>
                  )) || <p className="text-sm text-slate-400">点击生成按钮获取关键词</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'geo' && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-slate-800">{t('seo.geoKeywords')} - {country}</h4>
              {geoResults.length > 0 && (
                <button onClick={() => copyAll(geoResults)} className="text-xs text-indigo-600 hover:text-indigo-800">复制全部</button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {geoResults.length > 0 ? geoResults.map((kw, i) => (
                <span key={i} onClick={() => copyToClipboard(kw, `geo-${i}`)} className="px-2.5 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm cursor-pointer hover:bg-green-100 transition border border-green-200">
                  📍 {kw} {copied === `geo-${i}` ? '✓' : ''}
                </span>
              )) : (
                <p className="text-sm text-slate-400 py-4 w-full text-center">选择地区并点击生成按钮获取GEO关键词</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
