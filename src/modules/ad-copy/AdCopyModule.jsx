import { useState } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import { storage } from '../../utils/storage';
import { IconZap, IconCopy, IconCheck, IconRefresh, IconTrash, IconPlus } from '../../components/icons/Icons';

const PLATFORMS = ['Facebook', 'Instagram', 'TikTok', 'Google', 'YouTube', 'X (Twitter)', 'Amazon', 'Shopee', 'Pinterest', 'Threads'];

export default function AdCopyModule() {
  const { t } = useI18n();
  const [tab, setTab] = useState('copy');
  const [product, setProduct] = useState('');
  const [platform, setPlatform] = useState('Facebook');
  const [targetLang, setTargetLang] = useState('en');
  const [bilingual, setBilingual] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState('');
  const [titles, setTitles] = useState([]);
  const [longCopy, setLongCopy] = useState('');
  const [shortCopy, setShortCopy] = useState('');
  const [videoCopy, setVideoCopy] = useState('');
  const [hashtags, setHashtags] = useState({ platform: [], region: [], industry: [] });
  const [scripts, setScripts] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ad_scripts') || '[]'); } catch { return []; }
  });
  const [scriptForm, setScriptForm] = useState({ name: '', content: '' });
  const [optimizeText, setOptimizeText] = useState('');
  const [optimizedResult, setOptimizedResult] = useState('');

  const copyText = (text, id) => { navigator.clipboard.writeText(text); setCopied(id); setTimeout(() => setCopied(''), 1500); };

  const generateCopy = async () => {
    if (!product.trim()) return;
    setLoading(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: `你是跨境广告文案专家。根据产品信息为${platform}平台生成广告文案，以JSON格式返回：{"titles":["标题1","标题2","标题3"],"longCopy":"长版文案","shortCopy":"短版文案","videoCopy":"短视频口播文案"}${bilingual ? '。每个文案都要中英双语对照。' : `。用${targetLang === 'zh' ? '中文' : '英文'}输出。`}` },
        { role: 'user', content: `产品/服务：${product}\n平台：${platform}\n目标语言：${targetLang}` }
      ], 'adCopy');
      try {
        const json = JSON.parse(result.replace(/```json?\n?/g, '').replace(/```/g, '').trim());
        setTitles(json.titles || []);
        setLongCopy(json.longCopy || '');
        setShortCopy(json.shortCopy || '');
        setVideoCopy(json.videoCopy || '');
      } catch { setLongCopy(result); }
      storage.addToHistory?.('ad_copy', { product, platform, targetLang, result });
    } catch (error) { alert('生成失败: ' + error.message); }
    finally { setLoading(false); }
  };

  const generateHashtags = async () => {
    if (!product.trim()) return;
    setLoading(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: '你是社媒标签专家。生成三组标签，以JSON格式返回：{"platform":["#标签1","#标签2"],"region":["#标签1","#标签2"],"industry":["#标签1","#标签2"]}' },
        { role: 'user', content: `产品：${product}\n平台：${platform}` }
      ], 'adCopy');
      try { setHashtags(JSON.parse(result.replace(/```json?\n?/g, '').replace(/```/g, '').trim())); }
      catch { setHashtags({ platform: [result], region: [], industry: [] }); }
    } catch (error) { alert('生成失败: ' + error.message); }
    finally { setLoading(false); }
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
    } catch (error) { alert('优化失败: ' + error.message); }
    finally { setLoading(false); }
  };

  const saveScript = () => {
    if (!scriptForm.name.trim() || !scriptForm.content.trim()) return;
    const updated = [{ id: Date.now(), ...scriptForm, createdAt: new Date().toISOString() }, ...scripts];
    setScripts(updated);
    localStorage.setItem('ad_scripts', JSON.stringify(updated));
    setScriptForm({ name: '', content: '' });
  };

  const deleteScript = (id) => {
    const updated = scripts.filter(s => s.id !== id);
    setScripts(updated);
    localStorage.setItem('ad_scripts', JSON.stringify(updated));
  };

  const tabs = [
    { key: 'copy', label: t('adCopy.title') },
    { key: 'hashtags', label: t('adCopy.hashtags') },
    { key: 'scripts', label: t('adCopy.scripts') },
    { key: 'optimize', label: '文案优化' },
  ];

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-7xl mx-auto p-5 lg:p-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{t('adCopy.title')}</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>10大平台模板 · 多语言生成 · 话术库 · 文案优化</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Left */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card-static p-4 space-y-3">
              <div>
                <label className="field-label">产品/服务描述</label>
                <textarea value={product} onChange={e => setProduct(e.target.value)} className="input-field resize-none" rows={2} placeholder="描述你的产品/服务..." />
              </div>
              <div>
                <label className="field-label">{t('adCopy.platform')}</label>
                <select value={platform} onChange={e => setPlatform(e.target.value)} className="input-field">
                  {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="field-label">目标语言</label>
                  <select value={targetLang} onChange={e => setTargetLang(e.target.value)} className="input-field">
                    <option value="zh">中文</option>
                    <option value="en">English</option>
                    <option value="ja">日本語</option>
                    <option value="ko">한국어</option>
                    <option value="es">Español</option>
                    <option value="fr">Français</option>
                    <option value="de">Deutsch</option>
                    <option value="pt">Português</option>
                    <option value="ar">العربية</option>
                    <option value="th">ไทย</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer pb-2.5">
                    <input type="checkbox" checked={bilingual} onChange={e => setBilingual(e.target.checked)} className="w-4 h-4 rounded" style={{ accentColor: 'var(--accent)' }} />
                    <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{t('adCopy.bilingual')}</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="card-static p-1">
              <div className="flex rounded-lg p-0.5" style={{ background: 'var(--bg-raised)' }}>
                {tabs.map(tb => (
                  <button key={tb.key} onClick={() => setTab(tb.key)}
                    className="flex-1 py-2 rounded-md text-[10px] font-medium transition-all"
                    style={{ background: tab === tb.key ? 'var(--accent)' : 'transparent', color: tab === tb.key ? 'white' : 'var(--text-secondary)' }}>
                    {tb.label}
                  </button>
                ))}
              </div>
            </div>

            {(tab === 'copy' || tab === 'hashtags') && (
              <button onClick={tab === 'copy' ? generateCopy : generateHashtags}
                disabled={loading || !product.trim()} className="btn btn-primary btn-lg w-full">
                {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> 生成中...</> : <><IconZap size={15} /> {t('adCopy.generate')}</>}
              </button>
            )}
          </div>

          {/* Right */}
          <div className="lg:col-span-3 space-y-4">
            {tab === 'copy' && (
              <>
                {titles.length === 0 && !longCopy ? (
                  <div className="card-static flex flex-col items-center justify-center py-20">
                    <div className="text-4xl mb-3 opacity-40">✍️</div>
                    <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>输入产品信息生成广告文案</p>
                  </div>
                ) : (
                  <div className="space-y-4 animate-fade-in">
                    {titles.length > 0 && (
                      <div className="card-static p-4">
                        <h4 className="text-xs font-semibold mb-3" style={{ color: 'var(--accent-light)' }}>{t('adCopy.adTitle')}</h4>
                        <div className="space-y-2">
                          {titles.map((title, i) => (
                            <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg group" style={{ background: 'var(--bg-raised)' }}>
                              <span className="text-xs flex-1" style={{ color: 'var(--text-primary)' }}>{title}</span>
                              <button onClick={() => copyText(title, `t-${i}`)} className="opacity-0 group-hover:opacity-100 transition" style={{ color: 'var(--accent)' }}>
                                {copied === `t-${i}` ? <IconCheck size={14} /> : <IconCopy size={14} />}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {[{ label: t('adCopy.longCopy'), content: longCopy, id: 'long' }, { label: t('adCopy.shortCopy'), content: shortCopy, id: 'short' }, { label: t('adCopy.videoCopy'), content: videoCopy, id: 'video' }].filter(b => b.content).map(block => (
                      <div key={block.id} className="card-static p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-xs font-semibold" style={{ color: 'var(--accent-light)' }}>{block.label}</h4>
                          <button onClick={() => copyText(block.content, block.id)} className="btn btn-ghost btn-xs">
                            {copied === block.id ? <IconCheck size={12} /> : <IconCopy size={12} />}
                          </button>
                        </div>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text-secondary)' }}>{block.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {tab === 'hashtags' && (
              ['platform', 'region', 'industry'].map(section => (
                <div key={section} className="card-static p-4">
                  <h4 className="text-xs font-semibold mb-3" style={{ color: 'var(--accent-light)' }}>
                    {section === 'platform' ? t('adCopy.platformTags') : section === 'region' ? t('adCopy.regionTags') : t('adCopy.industryTags')}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {hashtags[section]?.length > 0 ? hashtags[section].map((tag, i) => (
                      <button key={i} onClick={() => copyText(tag, `${section}-${i}`)} className={`chip ${copied === `${section}-${i}` ? 'chip-active' : ''}`}>{tag}</button>
                    )) : <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>点击生成获取标签</p>}
                  </div>
                </div>
              ))
            )}

            {tab === 'scripts' && (
              <div className="space-y-4">
                <div className="card-static p-4 space-y-3">
                  <h4 className="text-xs font-semibold" style={{ color: 'var(--accent-light)' }}>{t('adCopy.addScript')}</h4>
                  <input value={scriptForm.name} onChange={e => setScriptForm(prev => ({ ...prev, name: e.target.value }))} placeholder="话术名称" className="input-field" />
                  <textarea value={scriptForm.content} onChange={e => setScriptForm(prev => ({ ...prev, content: e.target.value }))} placeholder="话术内容..." rows={3} className="input-field resize-none" />
                  <button onClick={saveScript} disabled={!scriptForm.name.trim() || !scriptForm.content.trim()} className="btn btn-primary btn-sm w-full"><IconPlus size={14} /> 保存话术</button>
                </div>
                {scripts.length === 0 ? (
                  <div className="card-static flex flex-col items-center justify-center py-16">
                    <div className="text-4xl mb-3 opacity-40">💬</div>
                    <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>暂无话术，添加常用话术模板</p>
                  </div>
                ) : scripts.map(s => (
                  <div key={s.id} className="card p-3 group">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>{s.name}</p>
                        <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{s.content}</p>
                      </div>
                      <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition">
                        <button onClick={() => copyText(s.content, `s-${s.id}`)} className="btn btn-ghost btn-icon btn-xs">
                          {copied === `s-${s.id}` ? <IconCheck size={12} /> : <IconCopy size={12} />}
                        </button>
                        <button onClick={() => deleteScript(s.id)} className="btn btn-ghost btn-icon btn-xs" style={{ color: 'var(--danger)' }}><IconTrash size={12} /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'optimize' && (
              <div className="space-y-4">
                <div className="card-static p-4">
                  <label className="field-label">输入需要优化的文案</label>
                  <textarea value={optimizeText} onChange={e => setOptimizeText(e.target.value)} placeholder="粘贴需要优化的文案..." rows={4} className="input-field resize-none" />
                  <div className="flex flex-wrap gap-2 mt-3">
                    {['simplify', 'expand', 'rewrite', 'summarize', 'polish'].map(action => (
                      <button key={action} onClick={() => optimizeCopy(action)} disabled={loading || !optimizeText.trim()}
                        className="chip chip-active">
                        {{ simplify: '精简', expand: '扩写', rewrite: '改写', summarize: '总结', polish: '润色' }[action]}
                      </button>
                    ))}
                  </div>
                </div>
                {optimizedResult && (
                  <div className="card-static p-4 animate-fade-in">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-semibold" style={{ color: 'var(--accent-light)' }}>优化结果</h4>
                      <button onClick={() => copyText(optimizedResult, 'opt')} className="btn btn-ghost btn-xs">
                        {copied === 'opt' ? <IconCheck size={12} /> : <IconCopy size={12} />}
                      </button>
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text-secondary)' }}>{optimizedResult}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
