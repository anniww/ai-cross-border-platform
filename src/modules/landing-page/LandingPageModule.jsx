import { useState } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import storage from '../../utils/storage';

const STYLES = [
  { key: 'business', label: '商务风', color: '#1e3a5f' },
  { key: 'tech', label: '科技风', color: '#6366f1' },
  { key: 'ecommerce', label: '跨境电商风', color: '#ea580c' },
  { key: 'minimal', label: '简约广告风', color: '#18181b' },
];

export default function LandingPageModule() {
  const { t } = useI18n();
  const [form, setForm] = useState({
    brandName: '', brandDesc: '', productName: '', productDesc: '',
    advantages: '', contactInfo: '', style: 'business', seoKeywords: '', targetLang: 'zh',
  });
  const [generatedHtml, setGeneratedHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editHtml, setEditHtml] = useState('');
  const [drafts, setDrafts] = useState(() => storage.getDrafts('landingPage'));

  const updateForm = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const generatePage = async () => {
    if (!form.brandName.trim() || !form.productName.trim()) return;
    setLoading(true);
    try {
      const styleDesc = STYLES.find(s => s.key === form.style)?.label || '商务风';
      const result = await aiService.chat([
        { role: 'system', content: `你是一个专业的落地页HTML开发专家。请生成一个完整的、可直接使用的HTML落地页。要求：
1. 完整的HTML文档，包含<!DOCTYPE html>
2. 内联CSS样式，${styleDesc}设计风格
3. 全响应式布局，手机电脑自适应
4. 包含以下区块：头部横幅(hero)、品牌介绍、产品/服务板块、核心优势、内容展示、联系区域、底部版权
5. 轻量化代码，加载快速
6. 预埋SEO关键词到meta标签和正文中
7. 使用现代化设计，渐变色、圆角、阴影等
8. 直接输出完整HTML代码，不要用markdown代码块包裹` },
        { role: 'user', content: `品牌名称：${form.brandName}
品牌介绍：${form.brandDesc}
产品/服务：${form.productName}
产品描述：${form.productDesc}
核心优势：${form.advantages}
联系方式：${form.contactInfo}
SEO关键词：${form.seoKeywords}
页面风格：${styleDesc}
语言：${form.targetLang === 'zh' ? '中文' : form.targetLang === 'en' ? '英文' : form.targetLang}` }
      ], 'landingPage', { maxTokens: 4096 });

      let html = result;
      if (html.startsWith('```')) {
        html = html.replace(/^```html?\n?/, '').replace(/\n?```$/, '');
      }
      setGeneratedHtml(html);
      setEditHtml(html);
      setShowPreview(true);
      storage.addToHistory('landingPage', { ...form, html });
    } catch (error) {
      alert('生成失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const aiEditContent = async () => {
    const instruction = prompt('请输入修改指令（例如：把标题改大、添加一个客户评价区域、更换配色为蓝色）');
    if (!instruction) return;
    setLoading(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: '你是HTML落地页编辑专家。根据用户指令修改HTML代码，直接输出修改后的完整HTML，不要用markdown代码块包裹。' },
        { role: 'user', content: `修改指令：${instruction}\n\n当前HTML：\n${editHtml}` }
      ], 'landingPage', { maxTokens: 4096 });
      let html = result;
      if (html.startsWith('```')) {
        html = html.replace(/^```html?\n?/, '').replace(/\n?```$/, '');
      }
      setGeneratedHtml(html);
      setEditHtml(html);
    } catch (error) {
      alert('编辑失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const exportCode = () => {
    const blob = new Blob([editHtml || generatedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${form.brandName || 'landing-page'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveDraft = () => {
    const draft = storage.saveDraft('landingPage', { ...form, html: editHtml || generatedHtml });
    setDrafts(storage.getDrafts('landingPage'));
  };

  const loadDraft = (draft) => {
    setForm({ brandName: draft.brandName || '', brandDesc: draft.brandDesc || '', productName: draft.productName || '', productDesc: draft.productDesc || '', advantages: draft.advantages || '', contactInfo: draft.contactInfo || '', style: draft.style || 'business', seoKeywords: draft.seoKeywords || '', targetLang: draft.targetLang || 'zh' });
    if (draft.html) {
      setGeneratedHtml(draft.html);
      setEditHtml(draft.html);
      setShowPreview(true);
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 p-4 overflow-auto">
      {/* Left - Form */}
      <div className="lg:w-2/5 space-y-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
          <h3 className="font-medium text-slate-800 mb-3">🌐 {t('landingPage.title')}</h3>
          <div className="space-y-3">
            {[
              { key: 'brandName', label: t('landingPage.brandName'), type: 'input', placeholder: '例：TechBrand' },
              { key: 'brandDesc', label: t('landingPage.brandDesc'), type: 'textarea', placeholder: '品牌故事和介绍...' },
              { key: 'productName', label: t('landingPage.productName'), type: 'input', placeholder: '例：智能手表 Pro' },
              { key: 'productDesc', label: t('landingPage.productDesc'), type: 'textarea', placeholder: '产品功能和特点...' },
              { key: 'advantages', label: t('landingPage.advantages'), type: 'textarea', placeholder: '核心优势，每行一个...' },
              { key: 'contactInfo', label: t('landingPage.contactInfo'), type: 'input', placeholder: '邮箱/电话/WhatsApp...' },
              { key: 'seoKeywords', label: t('landingPage.seoEmbed'), type: 'input', placeholder: 'SEO关键词，逗号分隔...' },
            ].map(field => (
              <div key={field.key}>
                <label className="text-sm text-slate-600 mb-1 block">{field.label}</label>
                {field.type === 'input' ? (
                  <input value={form[field.key]} onChange={e => updateForm(field.key, e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder={field.placeholder} />
                ) : (
                  <textarea value={form[field.key]} onChange={e => updateForm(field.key, e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" rows={2} placeholder={field.placeholder} />
                )}
              </div>
            ))}

            <div>
              <label className="text-sm text-slate-600 mb-1 block">{t('landingPage.style')}</label>
              <div className="grid grid-cols-2 gap-2">
                {STYLES.map(s => (
                  <button key={s.key} onClick={() => updateForm('style', s.key)} className={`py-2 rounded-lg text-sm font-medium transition border ${form.style === s.key ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                    <span className="inline-block w-3 h-3 rounded-full mr-1.5" style={{ backgroundColor: s.color }}></span>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm text-slate-600 mb-1 block">{t('landingPage.multiLang')}</label>
              <select value={form.targetLang} onChange={e => updateForm('targetLang', e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="zh">中文</option>
                <option value="en">English</option>
                <option value="ja">日本語</option>
                <option value="ko">한국어</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
                <option value="ru">Русский</option>
                <option value="ar">العربية</option>
                <option value="pt">Português</option>
                <option value="th">ไทย</option>
                <option value="vi">Tiếng Việt</option>
              </select>
            </div>
          </div>
        </div>

        <button onClick={generatePage} disabled={loading || !form.brandName.trim()} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 transition">
          {loading ? t('landingPage.generating') : t('landingPage.generate')}
        </button>

        {generatedHtml && (
          <div className="flex gap-2">
            <button onClick={aiEditContent} disabled={loading} className="flex-1 py-2 bg-amber-500 text-white rounded-lg text-sm hover:bg-amber-600 disabled:opacity-50">{t('landingPage.editContent')}</button>
            <button onClick={exportCode} className="flex-1 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700">{t('landingPage.exportCode')}</button>
            <button onClick={saveDraft} className="flex-1 py-2 bg-slate-600 text-white rounded-lg text-sm hover:bg-slate-700">保存草稿</button>
          </div>
        )}

        {/* Drafts */}
        {drafts.length > 0 && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <h4 className="font-medium text-slate-800 text-sm mb-2">📁 草稿列表</h4>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {drafts.map(d => (
                <div key={d.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2">
                  <span className="text-sm text-slate-700 truncate">{d.brandName} - {d.productName}</span>
                  <button onClick={() => loadDraft(d)} className="text-xs text-indigo-600 hover:text-indigo-800 shrink-0 ml-2">加载</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right - Preview */}
      <div className="lg:w-3/5">
        {showPreview && generatedHtml ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-full flex flex-col">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-200 shrink-0">
              <span className="text-sm font-medium text-slate-700">{t('landingPage.preview')}</span>
              <div className="flex gap-2">
                <button onClick={() => setEditMode(!editMode)} className={`text-xs px-2 py-1 rounded ${editMode ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {editMode ? '预览模式' : '编辑代码'}
                </button>
              </div>
            </div>
            {editMode ? (
              <textarea
                value={editHtml}
                onChange={e => { setEditHtml(e.target.value); setGeneratedHtml(e.target.value); }}
                className="flex-1 w-full p-4 font-mono text-xs text-slate-700 focus:outline-none resize-none"
                spellCheck={false}
              />
            ) : (
              <iframe
                srcDoc={generatedHtml}
                className="flex-1 w-full border-0"
                title="Landing Page Preview"
                sandbox="allow-scripts"
              />
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl p-16 text-center shadow-sm border border-slate-200 h-full flex flex-col items-center justify-center">
            <p className="text-5xl mb-4">🌐</p>
            <p className="text-slate-500 font-medium">AI 落地页生成器</p>
            <p className="text-slate-400 text-sm mt-2">填写信息后一键生成完整落地页</p>
            <p className="text-slate-400 text-xs mt-1">支持多风格 · 多语言 · SEO优化 · 源码导出</p>
          </div>
        )}
      </div>
    </div>
  );
}
