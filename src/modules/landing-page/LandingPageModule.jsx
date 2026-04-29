import { useState } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import storage from '../../utils/storage';
import { IconZap, IconRefresh, IconDownload, IconCopy } from '../../components/icons/Icons';

const STYLES = [
  { key: 'business', label: '商务风', color: '#3b82f6' },
  { key: 'tech', label: '科技风', color: '#8b5cf6' },
  { key: 'ecommerce', label: '电商风', color: '#f59e0b' },
  { key: 'minimal', label: '简约风', color: '#10b981' },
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
        { role: 'system', content: `你是一个专业的落地页HTML开发专家。请生成一个完整的、可直接使用的HTML落地页。要求：1.完整HTML文档含<!DOCTYPE html> 2.内联CSS，${styleDesc}设计风格 3.全响应式 4.包含hero/品牌介绍/产品展示/核心优势/联系区域/footer 5.现代化设计渐变圆角阴影 6.预埋SEO关键词 7.直接输出HTML代码不要markdown包裹` },
        { role: 'user', content: `品牌名称：${form.brandName}\n品牌介绍：${form.brandDesc}\n产品/服务：${form.productName}\n产品描述：${form.productDesc}\n核心优势：${form.advantages}\n联系方式：${form.contactInfo}\nSEO关键词：${form.seoKeywords}\n页面风格：${styleDesc}\n语言：${form.targetLang === 'zh' ? '中文' : form.targetLang === 'en' ? '英文' : form.targetLang}` }
      ], 'landingPage', { maxTokens: 4096 });
      let html = result;
      if (html.startsWith('```')) html = html.replace(/^```html?\n?/, '').replace(/\n?```$/, '');
      setGeneratedHtml(html); setEditHtml(html); setShowPreview(true);
      storage.addToHistory('landingPage', { ...form, html });
    } catch (error) { alert('生成失败: ' + error.message); }
    finally { setLoading(false); }
  };

  const aiEditContent = async () => {
    const instruction = prompt('请输入修改指令（如：把标题改大、增加客户评价板块、修改配色为蓝色）');
    if (!instruction) return;
    setLoading(true);
    try {
      const result = await aiService.chat([
        { role: 'system', content: '你是HTML落地页编辑专家。根据用户指令修改HTML代码，直接输出完整修改后HTML，不要markdown包裹。' },
        { role: 'user', content: `修改指令：${instruction}\n\n当前HTML：\n${editHtml}` }
      ], 'landingPage', { maxTokens: 4096 });
      let html = result;
      if (html.startsWith('```')) html = html.replace(/^```html?\n?/, '').replace(/\n?```$/, '');
      setGeneratedHtml(html); setEditHtml(html);
    } catch (error) { alert('编辑失败: ' + error.message); }
    finally { setLoading(false); }
  };

  const exportCode = () => {
    const blob = new Blob([editHtml || generatedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${form.brandName || 'landing-page'}.html`;
    a.click(); URL.revokeObjectURL(url);
  };

  const saveDraft = () => {
    storage.saveDraft('landingPage', { ...form, html: editHtml || generatedHtml });
    setDrafts(storage.getDrafts('landingPage'));
  };

  const loadDraft = (draft) => {
    setForm({ brandName: draft.brandName || '', brandDesc: draft.brandDesc || '', productName: draft.productName || '', productDesc: draft.productDesc || '', advantages: draft.advantages || '', contactInfo: draft.contactInfo || '', style: draft.style || 'business', seoKeywords: draft.seoKeywords || '', targetLang: draft.targetLang || 'zh' });
    if (draft.html) { setGeneratedHtml(draft.html); setEditHtml(draft.html); setShowPreview(true); }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 p-4 overflow-auto">
      {/* Left Panel */}
      <div className="lg:w-2/5 space-y-4 animate-fade-in">
        <div className="glass-card p-5">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="field-label">{t('landingPage.brandName')}</label><input value={form.brandName} onChange={e => updateForm('brandName', e.target.value)} className="input-field" placeholder="品牌名称" /></div>
              <div><label className="field-label">{t('landingPage.productName')}</label><input value={form.productName} onChange={e => updateForm('productName', e.target.value)} className="input-field" placeholder="产品名称" /></div>
            </div>
            <div><label className="field-label">{t('landingPage.brandDesc')}</label><textarea value={form.brandDesc} onChange={e => updateForm('brandDesc', e.target.value)} className="input-field resize-none" rows={2} placeholder="品牌介绍..." /></div>
            <div><label className="field-label">{t('landingPage.productDesc')}</label><textarea value={form.productDesc} onChange={e => updateForm('productDesc', e.target.value)} className="input-field resize-none" rows={2} placeholder="产品描述..." /></div>
            <div><label className="field-label">{t('landingPage.advantages')}</label><textarea value={form.advantages} onChange={e => updateForm('advantages', e.target.value)} className="input-field resize-none" rows={2} placeholder="核心优势，逗号分隔..." /></div>
            <div><label className="field-label">{t('landingPage.contactInfo')}</label><input value={form.contactInfo} onChange={e => updateForm('contactInfo', e.target.value)} className="input-field" placeholder="联系方式" /></div>
            <div><label className="field-label">{t('landingPage.seoEmbed')}</label><input value={form.seoKeywords} onChange={e => updateForm('seoKeywords', e.target.value)} className="input-field" placeholder="SEO关键词，逗号分隔" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="field-label">{t('landingPage.style')}</label>
                <div className="flex gap-2">
                  {STYLES.map(s => (
                    <button key={s.key} onClick={() => updateForm('style', s.key)} className="flex flex-col items-center gap-1 p-2 rounded-lg transition-all flex-1"
                      style={{ background: form.style === s.key ? 'var(--accent-glow)' : 'var(--bg-input)', border: `1px solid ${form.style === s.key ? 'var(--accent)' : 'var(--border-secondary)'}` }}>
                      <div className="w-4 h-4 rounded-full" style={{ background: s.color }} />
                      <span className="text-[9px] font-medium" style={{ color: form.style === s.key ? 'var(--accent)' : 'var(--text-muted)' }}>{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="field-label">语言</label>
                <select value={form.targetLang} onChange={e => updateForm('targetLang', e.target.value)} className="input-field">
                  <option value="zh">中文</option><option value="en">English</option><option value="ja">日本語</option>
                  <option value="ko">한국어</option><option value="es">Español</option><option value="ar">العربية</option>
                  <option value="fr">Français</option><option value="de">Deutsch</option><option value="pt">Português</option>
                  <option value="ru">Русский</option><option value="th">ไทย</option><option value="vi">Tiếng Việt</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={generatePage} disabled={loading || !form.brandName.trim() || !form.productName.trim()}
            className="btn-accent flex-1 !py-3 !text-sm !rounded-xl flex items-center justify-center gap-2">
            {loading ? <><IconRefresh size={16} /> {t('landingPage.generating')}</> : <><IconZap size={16} /> {t('landingPage.generate')}</>}
          </button>
          {generatedHtml && (
            <>
              <button onClick={aiEditContent} className="btn-secondary !py-3 !px-3 !text-[10px]">{t('landingPage.editContent')}</button>
              <button onClick={exportCode} className="btn-secondary !py-3 !px-3 !text-[10px] flex items-center gap-1"><IconDownload size={12} /></button>
              <button onClick={saveDraft} className="btn-secondary !py-3 !px-3 !text-[10px]">保存</button>
            </>
          )}
        </div>

        {drafts.length > 0 && (
          <div className="glass-card p-4">
            <h4 className="text-xs font-semibold uppercase mb-2" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>草稿列表</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {drafts.map(d => (
                <div key={d.id} className="flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all"
                  style={{ background: 'var(--bg-input)', border: '1px solid var(--border-secondary)' }} onClick={() => loadDraft(d)}>
                  <div>
                    <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>{d.brandName} - {d.productName}</span>
                    <span className="text-[10px] ml-2" style={{ color: 'var(--text-muted)' }}>{new Date(d.savedAt).toLocaleDateString()}</span>
                  </div>
                  <span className="text-[10px]" style={{ color: 'var(--accent)' }}>加载</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right Panel - Preview */}
      <div className="lg:w-3/5 animate-fade-in" style={{ animationDelay: '100ms' }}>
        {showPreview && generatedHtml ? (
          <div className="glass-card overflow-hidden h-full flex flex-col">
            <div className="flex items-center justify-between px-4 py-2 shrink-0" style={{ borderBottom: '1px solid var(--glass-border)' }}>
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full" style={{ background: '#ff5f57' }} />
                  <div className="w-3 h-3 rounded-full" style={{ background: '#febc2e' }} />
                  <div className="w-3 h-3 rounded-full" style={{ background: '#28c840' }} />
                </div>
                <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>预览</span>
              </div>
              <button onClick={() => setEditMode(!editMode)} className="text-[10px] font-medium" style={{ color: 'var(--accent)' }}>
                {editMode ? '预览模式' : '代码模式'}
              </button>
            </div>
            {editMode ? (
              <textarea value={editHtml} onChange={e => { setEditHtml(e.target.value); setGeneratedHtml(e.target.value); }}
                className="flex-1 w-full p-4 text-xs font-mono resize-none outline-none"
                style={{ background: 'var(--bg-input)', color: 'var(--text-secondary)' }} />
            ) : (
              <iframe srcDoc={generatedHtml} className="flex-1 w-full bg-white" sandbox="allow-scripts" title="Landing Page Preview" />
            )}
          </div>
        ) : (
          <div className="glass-card p-5 text-center py-20 h-full flex flex-col items-center justify-center">
            <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--accent-glow)' }}>
              <span style={{ fontSize: '32px' }}>🌐</span>
            </div>
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>AI 落地页生成器</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>填写品牌信息，一键生成专业落地页</p>
          </div>
        )}
      </div>
    </div>
  );
}
