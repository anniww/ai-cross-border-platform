import { useState } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import storage from '../../utils/storage';
import { platforms } from '../../utils/platformRules';

const OPTIMIZE_ACTIONS = ['simplify', 'expand', 'rewrite', 'summarize', 'polish'];

export default function AdCopyModule() {
  const { t } = useI18n();
  const [tab, setTab] = useState('copy');
  const [product, setProduct] = useState('');
  const [platform, setPlatform] = useState('facebook');
  const [targetLang, setTargetLang] = useState('en');
  const [results, setResults] = useState({ titles: [], longCopy: '', shortCopy: '', videoCopy: '' });
  const [hashtags, setHashtags] = useState({ platform: [], region: [], industry: [] });
  const [scripts, setScripts] = useState(() => storage.get('ad_scripts', []));
  const [editingScript, setEditingScript] = useState(null);
  const [scriptForm, setScriptForm] = useState({ name: '', type: 'dm', content: '' });
  const [loading, setLoading] = useState(false);
  const [optimizeText, setOptimizeText] = useState('');
  const [optimizedResult, setOptimizedResult] = useState('');
  const [bilingual, setBilingual] = useState(false);
  const [copied, setCopied] = useState('');

  const generateCopy = async () => {
    if (!product.trim()) return;
    setLoading(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: `你是跨境电商广告文案专家。根据产品信息为${platforms[platform]?.name || platform}平台生成完整广告内容。以JSON格式返回：{"titles":["标题1","标题2","标题3"],"longCopy":"长版文案","shortCopy":"短版文案","videoCopy":"短视频口播文案"}。${bilingual ? '每项内容都要中英双语，用\\n---\\n分隔。' : ''}` },
        { role: 'user', content: `产品：${product}\n平台：${platform}\n目标语言：${targetLang}` }
      ], 'adCopy');
      try {
        setResults(JSON.parse(result));
      } catch {
        setResults({ titles: [], longCopy: result, shortCopy: '', videoCopy: '' });
      }
      storage.addToHistory('ad_copy', { product, platform, targetLang, result });
    } catch (error) {
      alert('生成失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const generateHashtags = async () => {
    if (!product.trim()) return;
    setLoading(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: '你是社交媒体标签专家。生成三类标签，以JSON格式返回：{"platform":["#标签1","#标签2"],"region":["#标签1","#标签2"],"industry":["#标签1","#标签2"]}，每类至少8个。' },
        { role: 'user', content: `产品：${product}\n平台：${platform}` }
      ], 'adCopy');
      try {
        setHashtags(JSON.parse(result));
      } catch {
        setHashtags({ platform: [result], region: [], industry: [] });
      }
    } catch (error) {
      alert('生成失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const optimizeCopy = async (action) => {
    if (!optimizeText.trim()) return;
    setLoading(true);
    try {
      const actionMap = { simplify: '精简', expand: '扩写', rewrite: '改写', summarize: '总结', polish: '润色' };
      const result = await aiService.chat([
        { role: 'system', content: `你是文案优化专家。请对以下文案进行"${actionMap[action]}"处理，直接输出结果。` },
        { role: 'user', content: optimizeText }
      ], 'adCopy');
      setOptimizedResult(result);
    } catch (error) {
      alert('优化失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const saveScript = () => {
    if (!scriptForm.name.trim() || !scriptForm.content.trim()) return;
    let updated;
    if (editingScript) {
      updated = scripts.map(s => s.id === editingScript ? { ...s, ...scriptForm } : s);
    } else {
      updated = [...scripts, { ...scriptForm, id: Date.now().toString(36) }];
    }
    setScripts(updated);
    storage.set('ad_scripts', updated);
    setScriptForm({ name: '', type: 'dm', content: '' });
    setEditingScript(null);
  };

  const deleteScript = (id) => {
    const updated = scripts.filter(s => s.id !== id);
    setScripts(updated);
    storage.set('ad_scripts', updated);
  };

  const copyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(''), 1500);
  };

  const tabs = [
    { key: 'copy', label: t('adCopy.title') },
    { key: 'hashtags', label: t('adCopy.hashtags') },
    { key: 'scripts', label: t('adCopy.scripts') },
    { key: 'optimize', label: '文案优化' },
  ];

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 p-4 overflow-auto">
      {/* Left - Input */}
      <div className="lg:w-2/5 space-y-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
          <h3 className="font-medium text-slate-800 mb-3">{t('adCopy.title')}</h3>
          <div className="space-y-3">
            <div>
              <label className="text-sm text-slate-600 mb-1 block">产品/服务描述</label>
              <textarea value={product} onChange={e => setProduct(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" rows={3} placeholder="描述你的产品或服务..." />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">{t('adCopy.platform')}</label>
              <select value={platform} onChange={e => setPlatform(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {Object.entries(platforms).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.name}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={bilingual} onChange={e => setBilingual(e.target.checked)} className="rounded" />
                {t('adCopy.bilingual')}
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {tabs.map(tb => (
            <button key={tb.key} onClick={() => setTab(tb.key)} className={`px-3 py-2 rounded-lg text-sm font-medium transition ${tab === tb.key ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}`}>
              {tb.label}
            </button>
          ))}
        </div>

        {tab !== 'optimize' && tab !== 'scripts' && (
          <button
            onClick={() => tab === 'hashtags' ? generateHashtags() : generateCopy()}
            disabled={loading || !product.trim()}
            className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {loading ? '生成中...' : t('adCopy.generate')}
          </button>
        )}
      </div>

      {/* Right - Results */}
      <div className="lg:w-3/5 space-y-4">
        {tab === 'copy' && (
          <>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <h4 className="font-medium text-slate-800 text-sm mb-2">{t('adCopy.adTitle')}</h4>
              <div className="space-y-1.5">
                {results.titles?.length > 0 ? results.titles.map((title, i) => (
                  <div key={i} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2 group">
                    <span className="text-sm">{title}</span>
                    <button onClick={() => copyText(title, `title-${i}`)} className="text-xs text-slate-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100">{copied === `title-${i}` ? '✓' : '复制'}</button>
                  </div>
                )) : <p className="text-sm text-slate-400">等待生成...</p>}
              </div>
            </div>
            {['longCopy', 'shortCopy', 'videoCopy'].map(key => (
              <div key={key} className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-slate-800 text-sm">{t(`adCopy.${key}`)}</h4>
                  {results[key] && <button onClick={() => copyText(results[key], key)} className="text-xs text-indigo-600">{copied === key ? '✓ 已复制' : '复制'}</button>}
                </div>
                <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-700 whitespace-pre-wrap min-h-[60px]">
                  {results[key] || '等待生成...'}
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'hashtags' && (
          <>
            {[
              { key: 'platform', label: t('adCopy.platformTags'), icon: '🏷️' },
              { key: 'region', label: t('adCopy.regionTags'), icon: '📍' },
              { key: 'industry', label: t('adCopy.industryTags'), icon: '🏭' },
            ].map(section => (
              <div key={section.key} className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                <h4 className="font-medium text-slate-800 text-sm mb-2">{section.icon} {section.label}</h4>
                <div className="flex flex-wrap gap-1.5">
                  {hashtags[section.key]?.length > 0 ? hashtags[section.key].map((tag, i) => (
                    <span key={i} onClick={() => copyText(tag, `${section.key}-${i}`)} className="px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xs cursor-pointer hover:bg-blue-100 transition">
                      {tag} {copied === `${section.key}-${i}` ? '✓' : ''}
                    </span>
                  )) : <p className="text-sm text-slate-400">点击生成获取标签</p>}
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'scripts' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <h4 className="font-medium text-slate-800 text-sm mb-3">{editingScript ? t('adCopy.editScript') : t('adCopy.addScript')}</h4>
              <div className="space-y-2">
                <input value={scriptForm.name} onChange={e => setScriptForm(p => ({ ...p, name: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="话术名称" />
                <select value={scriptForm.type} onChange={e => setScriptForm(p => ({ ...p, type: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="dm">{t('adCopy.dmScript')}</option>
                  <option value="traffic">{t('adCopy.trafficScript')}</option>
                  <option value="cs">{t('adCopy.csScript')}</option>
                </select>
                <textarea value={scriptForm.content} onChange={e => setScriptForm(p => ({ ...p, content: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" rows={4} placeholder="话术内容..." />
                <div className="flex gap-2">
                  <button onClick={saveScript} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">{t('common.save')}</button>
                  {editingScript && <button onClick={() => { setEditingScript(null); setScriptForm({ name: '', type: 'dm', content: '' }); }} className="px-4 py-2 bg-slate-200 text-slate-600 rounded-lg text-sm">{t('common.cancel')}</button>}
                </div>
              </div>
            </div>
            {scripts.map(s => (
              <div key={s.id} className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-sm">{s.name} <span className="text-xs text-slate-400">({s.type})</span></h4>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditingScript(s.id); setScriptForm(s); }} className="text-xs text-indigo-600">编辑</button>
                    <button onClick={() => copyText(s.content, s.id)} className="text-xs text-green-600">{copied === s.id ? '✓' : '复制'}</button>
                    <button onClick={() => deleteScript(s.id)} className="text-xs text-red-500">删除</button>
                  </div>
                </div>
                <p className="text-sm text-slate-600 whitespace-pre-wrap">{s.content}</p>
              </div>
            ))}
            {scripts.length === 0 && <p className="text-center text-slate-400 text-sm py-8">暂无话术，请添加</p>}
          </div>
        )}

        {tab === 'optimize' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <h4 className="font-medium text-slate-800 text-sm mb-2">原文案</h4>
              <textarea value={optimizeText} onChange={e => setOptimizeText(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" rows={4} placeholder="粘贴需要优化的文案..." />
              <div className="flex flex-wrap gap-2 mt-3">
                {OPTIMIZE_ACTIONS.map(action => (
                  <button key={action} onClick={() => optimizeCopy(action)} disabled={loading || !optimizeText.trim()} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm hover:bg-indigo-100 hover:text-indigo-700 disabled:opacity-50 transition">
                    {t(`adCopy.${action}`)}
                  </button>
                ))}
              </div>
            </div>
            {optimizedResult && (
              <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-slate-800 text-sm">优化结果</h4>
                  <button onClick={() => copyText(optimizedResult, 'optimized')} className="text-xs text-indigo-600">{copied === 'optimized' ? '✓ 已复制' : '复制'}</button>
                </div>
                <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-700 whitespace-pre-wrap">{optimizedResult}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
