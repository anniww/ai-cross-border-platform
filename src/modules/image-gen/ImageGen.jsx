import { useState, useRef, useCallback } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import { storage } from '../../utils/storage';
import { IconZap, IconUpload, IconDownload, IconTrash, IconHistory, IconRefresh, IconStar } from '../../components/icons/Icons';

const RATIOS = ['1:1','3:2','2:3','3:4','4:3','4:5','5:4','9:16','16:9','21:9'];

export default function ImageGen() {
  const { t } = useI18n();
  const [mode, setMode] = useState('text2img');
  const [prompt, setPrompt] = useState('');
  const [negPrompt, setNegPrompt] = useState('');
  const [ratio, setRatio] = useState('1:1');
  const [clarity, setClarity] = useState(80);
  const [styleStr, setStyleStr] = useState(70);
  const [realism, setRealism] = useState(60);
  const [uploadedImgs, setUploadedImgs] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const fileRef = useRef(null);
  const history = storage.getHistory?.('imageGen') || [];

  const handleFiles = (files) => {
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => setUploadedImgs(prev => [...prev, { id: Date.now() + Math.random(), url: e.target.result, name: file.name }]);
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    handleFiles(Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/')));
  }, []);

  const optimizePrompt = async () => {
    if (!prompt.trim()) return;
    setOptimizing(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: '你是专业AI绘图提示词优化专家。将用户描述优化为高质量英文绘图提示词，适配广告/电商/社媒风格。直接输出优化后的提示词。' },
        { role: 'user', content: prompt }
      ], 'imageGen');
      setPrompt(result);
    } catch (err) { alert('优化失败: ' + err.message); }
    setOptimizing(false);
  };

  const generate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: '你是AI图片生成助手。根据提示词描述一个详细的图片场景，以JSON返回：{"description":"详细场景描述","suggestedPrompt":"优化英文提示词","tags":["标签1","标签2"]}' },
        { role: 'user', content: `提示词:${prompt}\n比例:${ratio}\n清晰度:${clarity}%\n风格:${styleStr}%\n写实:${realism}%${negPrompt ? '\n排除:' + negPrompt : ''}` }
      ], 'imageGen');
      const record = { id: Date.now(), prompt, negPrompt, ratio, params: { clarity, styleStr, realism }, result, timestamp: Date.now() };
      setResults(prev => [record, ...prev]);
      storage.addToHistory?.('imageGen', record);
    } catch (err) { alert('生成失败: ' + err.message); }
    setLoading(false);
  };

  const reuseParams = (item) => {
    setPrompt(item.prompt || '');
    setNegPrompt(item.negPrompt || '');
    setRatio(item.ratio || '1:1');
    if (item.params) { setClarity(item.params.clarity || 80); setStyleStr(item.params.styleStr || 70); setRealism(item.params.realism || 60); }
    setShowHistory(false);
  };

  const Slider = ({ label, value, onChange }) => (
    <div>
      <div className="flex justify-between mb-1.5">
        <span className="field-label !mb-0">{label}</span>
        <span className="text-xs font-mono font-medium" style={{ color: 'var(--accent-light)' }}>{value}%</span>
      </div>
      <input type="range" min="10" max="100" value={value} onChange={e => onChange(+e.target.value)} />
    </div>
  );

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-7xl mx-auto p-5 lg:p-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{t('imageGen.title')}</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>文生图 / 图生图 · AI 提示词优化 · 10种比例模板</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Left - Controls */}
          <div className="lg:col-span-2 space-y-4">
            {/* Mode */}
            <div className="card-static p-4">
              <div className="flex rounded-lg p-0.5" style={{ background: 'var(--bg-raised)' }}>
                {['text2img', 'img2img'].map(m => (
                  <button key={m} onClick={() => setMode(m)}
                    className="flex-1 py-2 rounded-md text-xs font-semibold transition-all"
                    style={{ background: mode === m ? 'var(--accent)' : 'transparent', color: mode === m ? 'white' : 'var(--text-secondary)' }}>
                    {t(`imageGen.${m === 'text2img' ? 'textToImage' : 'imageToImage'}`)}
                  </button>
                ))}
              </div>
            </div>

            {/* Upload */}
            {mode === 'img2img' && (
              <div className="card-static p-4">
                <div onDrop={handleDrop} onDragOver={e => e.preventDefault()} onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all"
                  style={{ borderColor: 'var(--border-default)', color: 'var(--text-tertiary)' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-default)'}>
                  <IconUpload size={24} />
                  <p className="text-xs mt-2">{t('imageGen.dragDrop')}</p>
                </div>
                <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={e => handleFiles(Array.from(e.target.files))} />
                {uploadedImgs.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {uploadedImgs.map(img => (
                      <div key={img.id} className="relative w-14 h-14 rounded-lg overflow-hidden group" style={{ border: '1px solid var(--border-subtle)' }}>
                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                        <button onClick={e => { e.stopPropagation(); setUploadedImgs(prev => prev.filter(x => x.id !== img.id)); }}
                          className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                          <IconTrash size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Prompt */}
            <div className="card-static p-4 space-y-3">
              <div>
                <label className="field-label">{t('imageGen.prompt')}</label>
                <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder={t('imageGen.promptPlaceholder')} rows={3} className="input-field resize-none" />
                <button onClick={optimizePrompt} disabled={optimizing || !prompt.trim()} className="btn btn-secondary btn-sm mt-2 w-full">
                  <IconStar size={12} /> {optimizing ? '...' : t('imageGen.optimizePrompt')}
                </button>
              </div>
              <div>
                <label className="field-label">{t('imageGen.negativePrompt')}</label>
                <textarea value={negPrompt} onChange={e => setNegPrompt(e.target.value)} placeholder={t('imageGen.negativePlaceholder')} rows={2} className="input-field resize-none" />
              </div>
            </div>

            {/* Ratio */}
            <div className="card-static p-4">
              <label className="field-label mb-2">{t('imageGen.aspectRatio')}</label>
              <div className="flex flex-wrap gap-1.5">
                {RATIOS.map(r => (
                  <button key={r} onClick={() => setRatio(r)} className={`chip ${ratio === r ? 'chip-active' : ''}`}>{r}</button>
                ))}
              </div>
            </div>

            {/* Params */}
            <div className="card-static p-4 space-y-4">
              <Slider label={t('imageGen.clarity')} value={clarity} onChange={setClarity} />
              <Slider label={t('imageGen.styleStrength')} value={styleStr} onChange={setStyleStr} />
              <Slider label={t('imageGen.realism')} value={realism} onChange={setRealism} />
            </div>

            {/* Generate */}
            <button onClick={generate} disabled={loading || !prompt.trim()} className="btn btn-primary btn-lg w-full">
              {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> {t('imageGen.generating')}</> : <><IconZap size={15} /> {t('imageGen.generate')}</>}
            </button>
          </div>

          {/* Right - Results */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>生成结果</span>
                {results.length > 0 && <span className="badge badge-accent">{results.length}</span>}
              </div>
              <button onClick={() => setShowHistory(!showHistory)} className="btn btn-ghost btn-sm">
                <IconHistory size={14} /> {showHistory ? '返回' : t('imageGen.history')}
              </button>
            </div>

            {showHistory ? (
              <div className="card-static p-4 animate-fade-in">
                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {history.length === 0 ? (
                    <p className="text-center py-10 text-sm" style={{ color: 'var(--text-tertiary)' }}>{t('imageGen.noHistory')}</p>
                  ) : history.map((h, i) => (
                    <div key={i} onClick={() => reuseParams(h)}
                      className="p-3 rounded-xl cursor-pointer transition-all"
                      style={{ background: 'var(--bg-raised)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-overlay)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-raised)'}>
                      <p className="text-xs truncate" style={{ color: 'var(--text-primary)' }}>{h.prompt}</p>
                      <p className="text-[10px] mt-1" style={{ color: 'var(--text-tertiary)' }}>{h.ratio} · {new Date(h.timestamp).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : results.length === 0 ? (
              <div className="card-static flex flex-col items-center justify-center py-20">
                <div className="text-4xl mb-3 opacity-40">🎨</div>
                <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>{t('imageGen.noHistory')}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>输入提示词开始创作</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.map(r => (
                  <div key={r.id} className="card p-4 animate-fade-in">
                    <div className="rounded-lg p-3 mb-3" style={{ background: 'var(--bg-raised)', minHeight: '100px' }}>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{r.result?.substring(0, 200)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>{r.prompt}</p>
                        <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-tertiary)' }}>{r.ratio}</p>
                      </div>
                      <div className="flex gap-1 shrink-0 ml-2">
                        <button className="btn btn-ghost btn-icon btn-xs"><IconDownload size={12} /></button>
                        <button onClick={() => setResults(prev => prev.filter(x => x.id !== r.id))} className="btn btn-ghost btn-icon btn-xs"><IconTrash size={12} /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
