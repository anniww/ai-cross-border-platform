import { useState } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import storage from '../../utils/storage';
import { IconZap, IconCopy, IconCheck, IconRefresh, IconTrash, IconPlus } from '../../components/icons/Icons';

const PLATFORMS = ['Facebook', 'Instagram', 'TikTok', 'Google', 'YouTube', 'X (Twitter)', 'Amazon', 'Shopee', 'Pinterest', 'Threads'];
const OPTIMIZE_ACTIONS = ['simplify', 'expand', 'rewrite', 'summarize', 'polish'];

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
  const [scripts, setScripts] = useState(() => storage.get('ad_scripts', []));
  const [editingScript, setEditingScript] = useState(null);
  const [scriptForm, setScriptForm] = useState({ name: '', type: 'dm', content: '' });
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
      storage.addToHistory('ad_copy', { product, platform, targetLang, result });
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
    let updated;
    if (editingScript) {
      updated = scripts.map(s => s.id === editingScript ? { ...s, ...scriptForm } : s);
      setEditingScript(null);
    } else {
      updated = [{ id: Date.now().toString(36), ...scriptForm, createdAt: Date.now() }, ...scripts];
    }
    setScripts(updated);
    storage.set('ad_scripts', updated);
    setScriptForm({ name: '', type: 'dm', content: '' });
  };

  const deleteScript = (id) => {
    const updated = scripts.filter(s => s.id !== id);
    setScripts(updated);
    storage.set('ad_scripts', updated);
  };

  const tabs = [
    { key: 'copy', label: t('adCopy.title') },
    { key: 'hashtags', label: t('adCopy.hashtags') },
    { key: 'scripts', label: t('adCopy.scripts') },
    { key: 'optimize', label: '文案优化' },
  ];

  const CopyBlock = ({ label, content, id }) => content ? (
    <div className="glass-card p-4 mb-3">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-xs font-semibold uppercase" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>{label}</h4>
        <button onClick={() => copyText(content, id)} className="btn-secondary !py-1 !px-2 !text-[10px] flex items-center gap-1">
          {copied === id ? <><IconCheck size={10} /> 已复制</> : <><IconCopy size={10} /> 复制</>}
        </button>
      </div>
      <div className="p-3 rounded-lg text-xs leading-relaxed whitespace-pre-wrap" style={{ background: 'var(--bg-input)', color: 'var(--text-secondary)', border: '1px solid var(--border-secondary)' }}>
        {content}
      </div>
    </div>
  ) : null;

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 p-4 overflow-auto">
      {/* Left Panel */}
      <div className="lg:w-2/5 space-y-4 animate-fade-in">
        <div className="glass-card p-5">
          <div className="space-y-3">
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
                  <option value="ru">Русский</option>
                  <option value="th">ไทย</option>
                </select>
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer pb-2.5">
                  <input type="checkbox" checked={bilingual} onChange={e => setBilingual(e.target.checked)}
                    className="w-4 h-4 rounded" style={{ accentColor: 'var(--accent)' }} />
                  <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{t('adCopy.bilingual')}</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card p-2">
          <div className="flex gap-1" style={{ background: 'var(--bg-input)', borderRadius: '10px', padding: '3px' }}>
            {tabs.map(tb => (
              <button key={tb.key} onClick={() => setTab(tb.key)}
                className="flex-1 py-2 rounded-lg text-[10px] font-semibold transition-all duration-200"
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

        {(tab === 'copy' || tab === 'hashtags') && (
          <button onClick={tab === 'copy' ? generateCopy : generateHashtags}
            disabled={loading || !product.trim()} className="btn-accent w-full !py-3 !text-sm !rounded-xl flex items-center justify-center gap-2">
            {loading ? <><IconRefresh size={16} /> 生成中...</> : <><IconZap size={16} /> {t('adCopy.generate')}</>}
          </button>
        )}
      </div>

      {/* Right Panel */}
      <div className="lg:w-3/5 space-y-4 animate-fade-in" style={{ animationDelay: '100ms' }}>
        {tab === 'copy' && (
          <>
            {titles.length > 0 && (
              <div className="glass-card p-5">
                <h4 className="text-xs font-semibold uppercase mb-3" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>{t('adCopy.adTitle')}</h4>
                <div className="space-y-2">
                  {titles.map((title, i) => (
                    <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg group transition-all" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-secondary)' }}>
                      <span className="text-xs flex-1" style={{ color: 'var(--text-primary)' }}>{title}</span>
                      <button onClick={() => copyText(title, `title-${i}`)} className="opacity-0 group-hover:opacity-100 transition" style={{ color: 'var(--accent)' }}>
                        {copied === `title-${i}` ? <IconCheck size={14} /> : <IconCopy size={14} />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <CopyBlock label={t('adCopy.longCopy')} content={longCopy} id="long" />
            <CopyBlock label={t('adCopy.shortCopy')} content={shortCopy} id="short" />
            <CopyBlock label={t('adCopy.videoCopy')} content={videoCopy} id="video" />
            {!longCopy && !shortCopy && titles.length === 0 && (
              <div className="glass-card p-5 text-center py-16">
                <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--accent-glow)' }}>
                  <span style={{ fontSize: '32px' }}>📝</span>
                </div>
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>等待生成文案</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>输入产品信息开始创作</p>
              </div>
            )}
          </>
        )}

        {tab === 'hashtags' && [
          { key: 'platform', label: t('adCopy.platformTags') },
          { key: 'region', label: t('adCopy.regionTags') },
          { key: 'industry', label: t('adCopy.industryTags') },
        ].map(section => (
          <div key={section.key} className="glass-card p-5">
            <h4 className="text-xs font-semibold uppercase mb-3" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>{section.label}</h4>
            <div className="flex flex-wrap gap-2">
              {hashtags[section.key]?.length > 0 ? hashtags[section.key].map((tag, i) => (
                <span key={i} className="chip" onClick={() => copyText(tag, `${section.key}-${i}`)}>
                  {tag} {copied === `${section.key}-${i}` ? '✓' : ''}
                </span>
              )) : <p className="text-xs" style={{ color: 'var(--text-muted)' }}>点击生成获取标签</p>}
            </div>
          </div>
        ))}

        {tab === 'scripts' && (
          <div className="space-y-4">
            <div className="glass-card p-5">
              <h4 className="text-xs font-semibold uppercase mb-3" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>
                {editingScript ? t('adCopy.editScript') : t('adCopy.addScript')}
              </h4>
              <div className="space-y-3">
                <input value={scriptForm.name} onChange={e => setScriptForm(p => ({ ...p, name: e.target.value }))} className="input-field" placeholder="话术名称" />
                <select value={scriptForm.type} onChange={e => setScriptForm(p => ({ ...p, type: e.target.value }))} className="input-field">
                  <option value="dm">{t('adCopy.dmScript')}</option>
                  <option value="traffic">{t('adCopy.trafficScript')}</option>
                  <option value="cs">{t('adCopy.csScript')}</option>
                </select>
                <textarea value={scriptForm.content} onChange={e => setScriptForm(p => ({ ...p, content: e.target.value }))} className="input-field resize-none" rows={4} placeholder="话术内容..." />
                <div className="flex gap-2">
                  <button onClick={saveScript} className="btn-accent !py-2 !px-4 !text-xs flex items-center gap-1"><IconPlus size={12} /> {t('common.save')}</button>
                  {editingScript && <button onClick={() => { setEditingScript(null); setScriptForm({ name: '', type: 'dm', content: '' }); }} className="btn-secondary !py-2 !px-4 !text-xs">{t('common.cancel')}</button>}
                </div>
              </div>
            </div>
            {scripts.map(s => (
              <div key={s.id} className="glass-card p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{s.name}</h4>
                    <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>{s.type}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditingScript(s.id); setScriptForm(s); }} className="text-[11px] font-medium" style={{ color: 'var(--accent)' }}>编辑</button>
                    <button onClick={() => copyText(s.content, s.id)} className="text-[11px] font-medium" style={{ color: 'var(--success)' }}>{copied === s.id ? '✓' : '复制'}</button>
                    <button onClick={() => deleteScript(s.id)} className="text-[11px] font-medium" style={{ color: 'var(--danger)' }}>删除</button>
                  </div>
                </div>
                <p className="text-xs whitespace-pre-wrap leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{s.content}</p>
              </div>
            ))}
            {scripts.length === 0 && <p className="text-center py-8 text-xs" style={{ color: 'var(--text-muted)' }}>暂无话术，请添加</p>}
          </div>
        )}

        {tab === 'optimize' && (
          <div className="space-y-4">
            <div className="glass-card p-5">
              <h4 className="text-xs font-semibold uppercase mb-3" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>原文案</h4>
              <textarea value={optimizeText} onChange={e => setOptimizeText(e.target.value)} className="input-field resize-none" rows={4} placeholder="粘贴需要优化的文案..." />
              <div className="flex flex-wrap gap-2 mt-3">
                {OPTIMIZE_ACTIONS.map(action => (
                  <button key={action} onClick={() => optimizeCopy(action)} disabled={loading || !optimizeText.trim()}
                    className="chip chip-active disabled:opacity-40">
                    {t(`adCopy.${action}`)}
                  </button>
                ))}
              </div>
            </div>
            {optimizedResult && (
              <div className="glass-card p-5">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-semibold uppercase" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>优化结果</h4>
                  <button onClick={() => copyText(optimizedResult, 'optimized')} className="btn-secondary !py-1 !px-2 !text-[10px] flex items-center gap-1">
                    {copied === 'optimized' ? <><IconCheck size={10} /> 已复制</> : <><IconCopy size={10} /> 复制</>}
                  </button>
                </div>
                <div className="p-3 rounded-lg text-xs leading-relaxed whitespace-pre-wrap" style={{ background: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
                  {optimizedResult}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
