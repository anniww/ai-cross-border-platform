import { useState, useEffect } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import { IconPlus, IconTrash, IconCheck, IconRefresh, IconSettings } from '../../components/icons/Icons';

const FUNCTIONS = [
  { key: 'default', label: '默认' },
  { key: 'imageGen', label: 'AI 生图' },
  { key: 'seo', label: 'SEO 优化' },
  { key: 'adCopy', label: '广告文案' },
  { key: 'compliance', label: '合规检测' },
  { key: 'landingPage', label: '落地页生成' },
  { key: 'chat', label: 'AI 对话' },
];

export default function ApiManagement() {
  const { t } = useI18n();
  const [apis, setApis] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', apiUrl: '', apiKey: '', model: '', isDefault: false });
  const [testResults, setTestResults] = useState({});
  const [testing, setTesting] = useState({});

  useEffect(() => { loadApis(); }, []);
  const loadApis = () => { setApis(aiService.getApis()); };

  const handleSubmit = () => {
    if (!form.name.trim() || !form.apiUrl.trim() || !form.apiKey.trim()) return;
    if (editingId) { aiService.updateApi(editingId, form); } else { aiService.addApi(form); }
    loadApis(); resetForm();
  };

  const resetForm = () => { setForm({ name: '', apiUrl: '', apiKey: '', model: '', isDefault: false }); setShowForm(false); setEditingId(null); };

  const editApi = (api) => {
    setForm({ name: api.name, apiUrl: api.apiUrl, apiKey: api.apiKey, model: api.model, isDefault: api.isDefault });
    setEditingId(api.id); setShowForm(true);
  };

  const deleteApi = (id) => { if (confirm('确定删除此 API 接口？')) { aiService.deleteApi(id); loadApis(); } };
  const toggleActive = (id, active) => { aiService.updateApi(id, { active: !active }); loadApis(); };
  const setDefault = (id) => { apis.forEach(api => { aiService.updateApi(api.id, { isDefault: api.id === id }); }); loadApis(); };
  const testApi = async (api) => { setTesting(p => ({ ...p, [api.id]: true })); const r = await aiService.testConnection(api); setTestResults(p => ({ ...p, [api.id]: r })); setTesting(p => ({ ...p, [api.id]: false })); };
  const bindFunction = (funcKey, apiId) => { aiService.bindFunction(funcKey, apiId); };

  const addDefaultDeepSeek = () => {
    setForm({ name: 'DeepSeek', apiUrl: 'https://api.deepseek.com/chat/completions', apiKey: '', model: 'deepseek-chat', isDefault: true });
    setShowForm(true);
  };

  return (
    <div className="h-full p-4 overflow-auto">
      <div className="max-w-4xl mx-auto space-y-4 animate-fade-in">
        {/* Header */}
        <div className="glass-card p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent-gradient)' }}>
              <IconSettings size={20} />
            </div>
            <div>
              <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{t('apiManagement.title')}</h2>
              <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>管理 AI 模型接口 · 支持无限添加</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={addDefaultDeepSeek} className="btn-secondary !py-2 !px-3 !text-xs flex items-center gap-1">
              <IconPlus size={12} /> DeepSeek
            </button>
            <button onClick={() => setShowForm(true)} className="btn-accent !py-2 !px-3 !text-xs flex items-center gap-1">
              <IconPlus size={12} /> {t('apiManagement.addApi')}
            </button>
          </div>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="glass-card p-5">
            <h3 className="text-xs font-semibold uppercase mb-4" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>
              {editingId ? t('apiManagement.editApi') : t('apiManagement.addApi')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="field-label">{t('apiManagement.apiName')}</label>
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input-field" placeholder="例：DeepSeek" />
              </div>
              <div>
                <label className="field-label">{t('apiManagement.model')}</label>
                <input value={form.model} onChange={e => setForm(p => ({ ...p, model: e.target.value }))} className="input-field" placeholder="例：deepseek-chat" />
              </div>
              <div className="sm:col-span-2">
                <label className="field-label">{t('apiManagement.apiUrl')}</label>
                <input value={form.apiUrl} onChange={e => setForm(p => ({ ...p, apiUrl: e.target.value }))} className="input-field" placeholder="https://api.deepseek.com/chat/completions" />
              </div>
              <div className="sm:col-span-2">
                <label className="field-label">{t('apiManagement.apiKey')}</label>
                <input type="password" value={form.apiKey} onChange={e => setForm(p => ({ ...p, apiKey: e.target.value }))} className="input-field" placeholder="sk-..." />
              </div>
              <div className="sm:col-span-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isDefault} onChange={e => setForm(p => ({ ...p, isDefault: e.target.checked }))}
                    className="w-4 h-4 rounded" style={{ accentColor: 'var(--accent)' }} />
                  <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{t('apiManagement.setDefault')}</span>
                </label>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={handleSubmit} className="btn-accent !py-2 !px-4 !text-xs">{t('apiManagement.save')}</button>
              <button onClick={resetForm} className="btn-secondary !py-2 !px-4 !text-xs">{t('apiManagement.cancel')}</button>
            </div>
          </div>
        )}

        {/* API List */}
        {apis.length === 0 ? (
          <div className="glass-card p-5 text-center py-16">
            <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--accent-glow)' }}>
              <IconSettings size={36} />
            </div>
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>{t('apiManagement.noApis')}</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>点击上方按钮添加 DeepSeek 或其他 AI 接口</p>
          </div>
        ) : (
          <div className="space-y-3">
            {apis.map(api => (
              <div key={api.id} className="glass-card p-4" style={{ opacity: api.active ? 1 : 0.5 }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: api.active ? 'var(--success)' : 'var(--text-muted)' }} />
                    <h4 className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{api.name}</h4>
                    {api.isDefault && (
                      <span className="text-[9px] px-2 py-0.5 rounded-full font-semibold" style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>默认</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => testApi(api)} disabled={testing[api.id]}
                      className="btn-secondary !py-1 !px-2 !text-[10px] flex items-center gap-1">
                      {testing[api.id] ? <><IconRefresh size={10} /> 测试中</> : t('apiManagement.test')}
                    </button>
                    <button onClick={() => toggleActive(api.id, api.active)}
                      className="text-[10px] px-2 py-1 rounded-lg font-medium transition"
                      style={{ background: api.active ? 'rgba(52,211,153,0.1)' : 'var(--bg-input)', color: api.active ? 'var(--success)' : 'var(--text-muted)' }}>
                      {api.active ? '已启用' : '已禁用'}
                    </button>
                    <button onClick={() => setDefault(api.id)} className="text-[10px] px-2 py-1 rounded-lg font-medium" style={{ background: 'rgba(251,191,36,0.1)', color: 'var(--warning)' }}>设为默认</button>
                    <button onClick={() => editApi(api)} className="text-[10px] font-medium" style={{ color: 'var(--accent)' }}>编辑</button>
                    <button onClick={() => deleteApi(api.id)} className="text-[10px] font-medium" style={{ color: 'var(--danger)' }}>删除</button>
                  </div>
                </div>
                <div className="text-[11px] space-y-0.5" style={{ color: 'var(--text-muted)' }}>
                  <p>模型: <span style={{ color: 'var(--text-secondary)' }}>{api.model}</span> | URL: <span style={{ color: 'var(--text-secondary)' }}>{api.apiUrl}</span></p>
                  <p>Key: {'•'.repeat(Math.min(api.apiKey?.length || 0, 20))}...{api.apiKey?.slice(-4)}</p>
                </div>
                {testResults[api.id] && (
                  <div className="mt-2 text-[11px] px-3 py-1.5 rounded-lg" style={{
                    background: testResults[api.id].success ? 'rgba(52,211,153,0.08)' : 'rgba(248,113,113,0.08)',
                    color: testResults[api.id].success ? 'var(--success)' : 'var(--danger)',
                    border: `1px solid ${testResults[api.id].success ? 'rgba(52,211,153,0.2)' : 'rgba(248,113,113,0.2)'}`,
                  }}>
                    {testResults[api.id].success ? '✅ ' + t('apiManagement.testSuccess') : '❌ ' + testResults[api.id].message}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Function Binding */}
        {apis.length > 0 && (
          <div className="glass-card p-5">
            <h3 className="text-xs font-semibold uppercase mb-3" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>{t('apiManagement.bindFunction')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FUNCTIONS.map(func => (
                <div key={func.key} className="flex items-center justify-between p-2.5 rounded-lg" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-secondary)' }}>
                  <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>{func.label}</span>
                  <select onChange={e => bindFunction(func.key, e.target.value)} className="input-field !w-auto !py-1 !px-2 !text-[10px]" defaultValue="">
                    <option value="">自动选择</option>
                    {apis.filter(a => a.active).map(api => <option key={api.id} value={api.id}>{api.name}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="glass-card p-4" style={{ borderLeft: '3px solid var(--accent)' }}>
          <h4 className="text-xs font-semibold mb-2" style={{ color: 'var(--accent)' }}>使用说明</h4>
          <div className="text-[11px] space-y-1" style={{ color: 'var(--text-secondary)' }}>
            <p>• 支持无限添加 AI 接口，兼容 OpenAI 格式的 API</p>
            <p>• 每个功能模块可独立绑定不同的 AI 模型</p>
            <p>• 启用多个接口时，系统自动轮流调用并支持备用容错</p>
            <p>• API Key 仅保存在浏览器本地，不会上传到服务器</p>
            <p>• 推荐添加 DeepSeek：https://api.deepseek.com/chat/completions</p>
          </div>
        </div>
      </div>
    </div>
  );
}
