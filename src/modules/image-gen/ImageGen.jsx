import { useState, useRef, useCallback } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import storage from '../../utils/storage';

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
  const dropRef = useRef(null);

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

  const removeImage = (id) => {
    setUploadedImages(prev => prev.filter(img => img.id !== id));
  };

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

      const record = {
        prompt,
        negativePrompt,
        aspectRatio,
        params: { clarity, styleStrength, realism, composition },
        result,
        timestamp: Date.now(),
      };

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

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 p-4 overflow-auto">
      {/* Left Panel - Controls */}
      <div className="lg:w-1/2 space-y-4">
        {/* Mode Switch */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setMode('text2img')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${mode === 'text2img' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {t('imageGen.textToImage')}
            </button>
            <button
              onClick={() => setMode('img2img')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${mode === 'img2img' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {t('imageGen.imageToImage')}
            </button>
          </div>

          {/* Image Upload (img2img mode) */}
          {mode === 'img2img' && (
            <div
              ref={dropRef}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center cursor-pointer hover:border-indigo-400 transition mb-4"
            >
              <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(Array.from(e.target.files))} />
              <p className="text-slate-500 text-sm">{t('imageGen.dragDrop')}</p>
            </div>
          )}

          {/* Uploaded Images Preview */}
          {uploadedImages.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {uploadedImages.map(img => (
                <div key={img.id} className="relative w-20 h-20 rounded-lg overflow-hidden group">
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                  <button
                    onClick={(e) => { e.stopPropagation(); removeImage(img.id); }}
                    className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition"
                  >×</button>
                </div>
              ))}
              {uploadedImages.length > 1 && (
                <button onClick={() => setUploadedImages([])} className="text-xs text-red-500 hover:text-red-700 self-end">
                  {t('imageGen.batchDelete')}
                </button>
              )}
            </div>
          )}

          {/* Prompt */}
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">{t('imageGen.prompt')}</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t('imageGen.promptPlaceholder')}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                rows={3}
              />
              <button
                onClick={optimizePrompt}
                disabled={optimizing || !prompt.trim()}
                className="mt-1 text-xs px-3 py-1 bg-amber-500 text-white rounded-md hover:bg-amber-600 disabled:opacity-50"
              >
                {optimizing ? '...' : t('imageGen.optimizePrompt')}
              </button>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">{t('imageGen.negativePrompt')}</label>
              <textarea
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                placeholder={t('imageGen.negativePlaceholder')}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                rows={2}
              />
            </div>
          </div>
        </div>

        {/* Aspect Ratio */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
          <label className="text-sm font-medium text-slate-700 mb-2 block">{t('imageGen.aspectRatio')}</label>
          <div className="grid grid-cols-5 gap-2">
            {ASPECT_RATIOS.map(r => (
              <button
                key={r.label}
                onClick={() => setAspectRatio(r.label)}
                className={`py-1.5 rounded-lg text-xs font-medium transition ${aspectRatio === r.label ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Parameters */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 space-y-3">
          {[
            { label: t('imageGen.clarity'), value: clarity, setter: setClarity },
            { label: t('imageGen.styleStrength'), value: styleStrength, setter: setStyleStrength },
            { label: t('imageGen.realism'), value: realism, setter: setRealism },
            { label: t('imageGen.composition'), value: composition, setter: setComposition },
          ].map(param => (
            <div key={param.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-700">{param.label}</span>
                <span className="text-slate-500">{param.value}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={param.value}
                onChange={(e) => param.setter(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          ))}
        </div>

        {/* Generate Button */}
        <button
          onClick={generateImage}
          disabled={loading || !prompt.trim()}
          className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {loading ? t('imageGen.generating') : t('imageGen.generate')}
        </button>
      </div>

      {/* Right Panel - Results & History */}
      <div className="lg:w-1/2 space-y-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-slate-800">
              {showHistory ? t('imageGen.history') : t('imageGen.preview')}
            </h3>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="text-xs px-3 py-1 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200"
            >
              {showHistory ? t('imageGen.preview') : t('imageGen.history')}
            </button>
          </div>

          {showHistory ? (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {history.length === 0 ? (
                <p className="text-center text-slate-400 text-sm py-8">{t('imageGen.noHistory')}</p>
              ) : (
                history.map(item => (
                  <div key={item.id} className="border border-slate-200 rounded-lg p-3">
                    <p className="text-sm text-slate-700 mb-1 line-clamp-2">{item.prompt}</p>
                    <p className="text-xs text-slate-400 mb-2">{item.aspectRatio} · {new Date(item.savedAt).toLocaleString()}</p>
                    <div className="flex gap-2">
                      <button onClick={() => reuseParams(item)} className="text-xs px-2 py-1 bg-indigo-100 text-indigo-600 rounded hover:bg-indigo-200">
                        {t('imageGen.reuse')}
                      </button>
                      <button
                        onClick={() => {
                          const newH = storage.removeFromHistory('imageGen', item.id);
                          setHistory(newH);
                        }}
                        className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200"
                      >
                        {t('imageGen.delete')}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {generatedImages.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <p className="text-4xl mb-2">🎨</p>
                  <p className="text-sm">输入提示词开始生成</p>
                </div>
              ) : (
                generatedImages.map(item => (
                  <div key={item.id} className="border border-slate-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-slate-700 mb-1">{item.prompt}</p>
                    <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600 whitespace-pre-wrap">
                      {item.result}
                    </div>
                    <p className="text-xs text-slate-400 mt-2">{item.aspectRatio} · {new Date(item.timestamp).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
