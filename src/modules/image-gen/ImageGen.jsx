import { useState, useRef, useCallback } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import storage from '../../utils/storage';
import { IconZap, IconUpload, IconDownload, IconTrash, IconHistory, IconRefresh, IconCopy } from '../../components/icons/Icons';

const ASPECT_RATIOS = [
  { label: '1:1', w: 1024, h: 1024 },
  { label: '3:2', w: 1024, h: 683 },
  { label: '2:3', w: 683, h: 1024 },
  { label: '3:4', w: 768, h: 1024 },
  { label: '4:3', w: 1024, h: 768 },
  { label: '4:5', w: 819, h: 1024 },
  { label: '5:4', w: 1024, h: 819 },
  { label: '9:16', w: 576, h: 1024 },
  { label: '16:9', w: 1024, h: 576 },
  { label: '21:9', w: 1024, h: 439 },
];

export default function ImageGen() {
  const { t } = useI18n();
  const [mode, setMode] = useState('text2img');
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [clarity, setClarity] = useState(80);
  const [styleStrength, setStyleStrength] = useState(70);
  const [realism, setRealism] = useState(60);
  const [composition, setComposition] = useState(50);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [generatedImages, setGeneratedImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [history, setHistory] = useState(() => storage.getHistory('imageGen'));
  const [showHistory, setShowHistory] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    handleFiles(files);
  }, []);

  const handleFiles = (files) => {
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImages(prev => [...prev, { id: Date.now() + Math.random(), url: e.target.result, name: file.name }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (id) => setUploadedImages(prev => prev.filter(img => img.id !== id));

  const optimizePrompt = async () => {
    if (!prompt.trim()) return;
    setOptimizing(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: '你是一个专业的AI图片提示词优化专家。请将用户的描述优化为更适合AI生图的高质量提示词，适配广告/电商/海外社媒风格。直接输出优化后的提示词，不要解释。' },
        { role: 'user', content: `请优化这个图片生成提示词：${prompt}` }
      ], 'imageGen');
      setPrompt(result);
    } catch (error) {
      alert('优化失败: ' + error.message);
    } finally {
      setOptimizing(false);
    }
  };

  const generateImage = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: '你是一个AI图片生成助手。用户请求生成图片，请根据提示词描述一个详细的图片场景，并以JSON格式返回：{"description": "详细场景描述", "suggestedPrompt": "优化后的英文提示词", "tags": ["标签1","标签2"]}' },
        { role: 'user', content: `生成图片，提示词：${prompt}\n比例：${aspectRatio}\n清晰度：${clarity}%\n风格强度：${styleStrength}%\n写实度：${realism}%\n${negativePrompt ? '排除：' + negativePrompt : ''}` }
      ], 'imageGen');
      const record = { prompt, negativePrompt, aspectRatio, params: { clarity, styleStrength, realism, composition }, result, timestamp: Date.now() };
      const newHistory = storage.addToHistory('imageGen', record);
      setHistory(newHistory);
      setGeneratedImages(prev => [{ ...record, id: Date.now() }, ...prev]);
    } catch (error) {
      alert('生成失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const reuseParams = (item) => {
    setPrompt(item.prompt || '');
    setNegativePrompt(item.negativePrompt || '');
    setAspectRatio(item.aspectRatio || '1:1');
    if (item.params) {
      setClarity(item.params.clarity || 80);
      setStyleStrength(item.params.styleStrength || 70);
      setRealism(item.params.realism || 60);
      setComposition(item.params.composition || 50);
    }
    setShowHistory(false);
  };

  const SliderControl = ({ label, value, setter }) => (
    <div>
      <div className="flex justify-between mb-1.5">
        <span className="field-label !mb-0">{label}</span>
        <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>{value}%</span>
      </div>
      <input type="range" min="0" max="100" value={value} onChange={(e) => setter(Number(e.target.value))} />
    </div>
  );

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 p-4 overflow-auto">
      {/* Left Panel - Controls */}
      <div className="lg:w-1/2 space-y-4 animate-fade-in">
        {/* Mode Switch */}
        <div className="glass-card p-5">
          <div className="flex gap-2 mb-5" style={{ background: 'var(--bg-input)', borderRadius: '12px', padding: '4px' }}>
            {['text2img', 'img2img'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className="flex-1 py-2 rounded-[10px] text-xs font-semibold transition-all duration-200"
                style={{
                  background: mode === m ? 'var(--accent-gradient)' : 'transparent',
                  color: mode === m ? 'white' : 'var(--text-secondary)',
                  boxShadow: mode === m ? '0 2px 8px var(--accent-glow)' : 'none',
                }}
              >
                {t(`imageGen.${m === 'text2img' ? 'textToImage' : 'imageToImage'}`)}
              </button>
            ))}
          </div>

          {/* Image Upload */}
          {mode === 'img2img' && (
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 mb-4"
              style={{ borderColor: 'var(--border-primary)', background: 'var(--bg-input)' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-glow)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-primary)'; e.currentTarget.style.background = 'var(--bg-input)'; }}
            >
              <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(Array.from(e.target.files))} />
              <div style={{ color: 'var(--accent)' }} className="mb-2"><IconUpload size={32} /></div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{t('imageGen.dragDrop')}</p>
            </div>
          )}

          {/* Uploaded Images Preview */}
          {uploadedImages.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {uploadedImages.map(img => (
                <div key={img.id} className="relative w-16 h-16 rounded-xl overflow-hidden group" style={{ border: '1px solid var(--border-secondary)' }}>
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                  <button onClick={(e) => { e.stopPropagation(); removeImage(img.id); }} className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                    <IconTrash size={14} />
                  </button>
                </div>
              ))}
              {uploadedImages.length > 1 && (
                <button onClick={() => setUploadedImages([])} className="text-[11px] self-end" style={{ color: 'var(--danger)' }}>
                  {t('imageGen.batchDelete')}
                </button>
              )}
            </div>
          )}

          {/* Prompt */}
          <div className="space-y-3">
            <div>
              <label className="field-label">{t('imageGen.prompt')}</label>
              <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={t('imageGen.promptPlaceholder')} className="input-field resize-none" rows={3} />
              <button onClick={optimizePrompt} disabled={optimizing || !prompt.trim()} className="mt-2 btn-accent !py-1.5 !px-3 !text-[11px] !rounded-lg flex items-center gap-1.5 disabled:opacity-40">
                <IconZap size={12} />
                {optimizing ? '...' : t('imageGen.optimizePrompt')}
              </button>
            </div>
            <div>
              <label className="field-label">{t('imageGen.negativePrompt')}</label>
              <textarea value={negativePrompt} onChange={(e) => setNegativePrompt(e.target.value)} placeholder={t('imageGen.negativePlaceholder')} className="input-field resize-none" rows={2} />
            </div>
          </div>
        </div>

        {/* Aspect Ratio */}
        <div className="glass-card p-5">
          <label className="field-label mb-3">{t('imageGen.aspectRatio')}</label>
          <div className="grid grid-cols-5 gap-2">
            {ASPECT_RATIOS.map(r => (
              <button
                key={r.label}
                onClick={() => setAspectRatio(r.label)}
                className="py-2 rounded-lg text-[11px] font-semibold transition-all duration-200"
                style={{
                  background: aspectRatio === r.label ? 'var(--accent-glow)' : 'var(--bg-input)',
                  color: aspectRatio === r.label ? 'var(--accent)' : 'var(--text-secondary)',
                  border: `1px solid ${aspectRatio === r.label ? 'var(--accent)' : 'var(--border-secondary)'}`,
                }}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Parameters */}
        <div className="glass-card p-5 space-y-4">
          <SliderControl label={t('imageGen.clarity')} value={clarity} setter={setClarity} />
          <SliderControl label={t('imageGen.styleStrength')} value={styleStrength} setter={setStyleStrength} />
          <SliderControl label={t('imageGen.realism')} value={realism} setter={setRealism} />
          <SliderControl label={t('imageGen.composition')} value={composition} setter={setComposition} />
        </div>

        {/* Generate Button */}
        <button onClick={generateImage} disabled={loading || !prompt.trim()} className="btn-accent w-full !py-3.5 !text-sm !rounded-xl flex items-center justify-center gap-2">
          {loading ? (
            <><IconRefresh size={16} className="animate-spin" /> {t('imageGen.generating')}</>
          ) : (
            <><IconZap size={16} /> {t('imageGen.generate')}</>
          )}
        </button>
      </div>

      {/* Right Panel - Results & History */}
      <div className="lg:w-1/2 space-y-4 animate-fade-in" style={{ animationDelay: '100ms' }}>
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {showHistory ? t('imageGen.history') : t('imageGen.preview')}
            </h3>
            <button onClick={() => setShowHistory(!showHistory)} className="btn-secondary !py-1.5 !px-3 !text-[11px] flex items-center gap-1.5">
              <IconHistory size={12} />
              {showHistory ? t('imageGen.preview') : t('imageGen.history')}
            </button>
          </div>

          {showHistory ? (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {history.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: 'var(--bg-input)' }}>
                    <IconHistory size={24} />
                  </div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{t('imageGen.noHistory')}</p>
                </div>
              ) : (
                history.map(item => (
                  <div key={item.id} className="p-3 rounded-xl transition-all duration-200" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-secondary)' }}>
                    <p className="text-xs line-clamp-2 mb-2" style={{ color: 'var(--text-secondary)' }}>{item.prompt}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {item.aspectRatio} · {new Date(item.savedAt || item.timestamp).toLocaleDateString()}
                      </span>
                      <button onClick={() => reuseParams(item)} className="text-[11px] font-medium" style={{ color: 'var(--accent)' }}>
                        {t('imageGen.reuse')}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div>
              {generatedImages.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--accent-glow)' }}>
                    <span style={{ color: 'var(--accent)', fontSize: '32px' }}>✨</span>
                  </div>
                  <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>等待生成</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>输入提示词开始创作</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {generatedImages.map(img => (
                    <div key={img.id} className="p-4 rounded-xl" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-secondary)' }}>
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-xs line-clamp-2 flex-1 mr-2" style={{ color: 'var(--text-secondary)' }}>{img.prompt}</p>
                        <span className="text-[10px] shrink-0 px-2 py-0.5 rounded-full" style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>{img.aspectRatio}</span>
                      </div>
                      <div className="p-3 rounded-lg text-xs whitespace-pre-wrap" style={{ background: 'var(--bg-card)', color: 'var(--text-secondary)', border: '1px solid var(--border-secondary)' }}>
                        {img.result}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
