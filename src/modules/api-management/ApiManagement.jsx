import { useState, useEffect } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';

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

  useEffect(() => {
    loadApis();
  }, []);

  const loadApis = () => {
    setApis(aiService.getApis());
  };

  const handleSubmit = () => {
    if (!form.name.trim() || !form.apiUrl.trim() || !form.apiKey.trim()) return;
    if (editingId) {
      aiService.updateApi(editingId, form);
    } else {
      aiService.addApi(form);
    }
    loadApis();
    resetForm();
  };

  const resetForm = () => {
    setForm({ name: '', apiUrl: '', apiKey: '', model: '', isDefault: false });
    setShowForm(false);
    setEditingId(null);
  };

  const editApi = (api) => {
    setForm({ name: api.name, apiUrl: api.apiUrl, apiKey: api.apiKey, model: api.model, isDefault: api.isDefault });
    setEditingId(api.id);
    setShowForm(true);
  };

  const deleteApi = (id) => {
    if (confirm('确定删除此 API 接口？')) {
      aiService.deleteApi(id);
      loadApis();
    }
  };

  const toggleActive = (id, active) => {
    aiService.updateApi(id, { active: !active });
    loadApis();
  };

  const setDefault = (id) => {
    apis.forEach(api => {
      aiService.updateApi(api.id, { isDefault: api.id === id });
    });
    loadApis();
  };

  const testApi = async (api) => {
    setTesting(prev => ({ ...prev, [api.id]: true }));
    const result = await aiService.testConnection(api);
    setTestResults(prev => ({ ...prev, [api.id]: result }));
    setTesting(prev => ({ ...prev, [api.id]: false }));
  };

  const bindFunction = (funcKey, apiId) => {
    aiService.bindFunction(funcKey, apiId);
  };

  const addDefaultDeepSeek = () => {
    setForm({
      name: 'DeepSeek',
      apiUrl: 'https://api.deepseek.com/chat/completions',
      apiKey: '',
      model: 'deepseek-chat',
      isDefault: true,
    });
    setShowForm(true);
  };

  return (
    <div className="h-full p-4 overflow-auto">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">⚙️ {t('apiManagement.title')}</h2>
          <div className="flex gap-2">
            <button onClick={addDefaultDeepSeek} className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700">
              + DeepSeek 快速添加
            </button>
            <button onClick={() => setShowForm(true)} className="px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">
              + {t('apiManagement.addApi')}
            </button>
          </div>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <h3 className="font-medium text-slate-800 mb-3">{editingId ? t('apiManagement.editApi') : t('apiManagement.addApi')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">{t('apiManagement.apiName')}</label>
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="例：DeepSeek" />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">{t('apiManagement.model')}</label>
                <input value={form.model} onChange={e => setForm(p => ({ ...p, model: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="例：deepseek-chat" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm text-slate-600 mb-1 block">{t('apiManagement.apiUrl')}</label>
                <input value={form.apiUrl} onChange={e => setForm(p => ({ ...p, apiUrl: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="https://api.deepseek.com/chat/completions" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm text-slate-600 mb-1 block">{t('apiManagement.apiKey')}</label>
                <input type="password" value={form.apiKey} onChange={e => setForm(p => ({ ...p, apiKey: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="sk-..." />
              </div>
              <div className="sm:col-span-2 flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.isDefault} onChange={e => setForm(p => ({ ...p, isDefault: e.target.checked }))} className="rounded" />
                  {t('apiManagement.setDefault')}
                </label>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={handleSubmit} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">{t('apiManagement.save')}</button>
              <button onClick={resetForm} className="px-4 py-2 bg-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-300">{t('apiManagement.cancel')}</button>
            </div>
          </div>
        )}

        {/* API List */}
        {apis.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-slate-200">
            <p className="text-4xl mb-3">⚙️</p>
            <p className="text-slate-500">{t('apiManagement.noApis')}</p>
            <p className="text-slate-400 text-sm mt-1">点击上方按钮添加 DeepSeek 或其他 AI 接口</p>
          </div>
        ) : (
          <div className="space-y-3">
            {apis.map(api => (
              <div key={api.id} className={`bg-white rounded-xl p-4 shadow-sm border ${api.active ? 'border-slate-200' : 'border-slate-200 opacity-60'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${api.active ? 'bg-green-500' : 'bg-slate-400'}`}></span>
                    <h4 className="font-medium text-slate-800">{api.name}</h4>
                    {api.isDefault && <span className="text-xs px-1.5 py-0.5 bg-indigo-100 text-indigo-600 rounded">默认</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => testApi(api)} disabled={testing[api.id]} className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 disabled:opacity-50">
                      {testing[api.id] ? t('apiManagement.testing') : t('apiManagement.test')}
                    </button>
                    <button onClick={() => toggleActive(api.id, api.active)} className={`text-xs px-2 py-1 rounded ${api.active ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                      {api.active ? t('apiManagement.active') : t('apiManagement.inactive')}
                    </button>
                    <button onClick={() => setDefault(api.id)} className="text-xs px-2 py-1 bg-amber-100 text-amber-600 rounded hover:bg-amber-200">{t('apiManagement.setDefault')}</button>
                    <button onClick={() => editApi(api)} className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded hover:bg-slate-200">{t('common.edit')}</button>
                    <button onClick={() => deleteApi(api.id)} className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200">{t('common.delete')}</button>
                  </div>
                </div>
                <div className="text-xs text-slate-500 space-y-0.5">
                  <p>模型: {api.model} | URL: {api.apiUrl}</p>
                  <p>Key: {'•'.repeat(Math.min(api.apiKey?.length || 0, 20))}...{api.apiKey?.slice(-4)}</p>
                </div>
                {testResults[api.id] && (
                  <div className={`mt-2 text-xs px-2 py-1 rounded ${testResults[api.id].success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {testResults[api.id].success ? '✅ ' + t('apiManagement.testSuccess') : '❌ ' + testResults[api.id].message}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Function Binding */}
        {apis.length > 0 && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <h3 className="font-medium text-slate-800 mb-3">🔗 {t('apiManagement.bindFunction')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FUNCTIONS.map(func => (
                <div key={func.key} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2">
                  <span className="text-sm text-slate-700">{func.label}</span>
                  <select
                    onChange={e => bindFunction(func.key, e.target.value)}
                    className="border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    defaultValue=""
                  >
                    <option value="">自动选择</option>
                    {apis.filter(a => a.active).map(api => (
                      <option key={api.id} value={api.id}>{api.name}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
          <h4 className="font-medium text-blue-800 text-sm mb-2">💡 使用说明</h4>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• 支持无限添加 AI 接口，兼容 OpenAI 格式的 API</li>
            <li>• 每个功能模块可独立绑定不同的 AI 模型</li>
            <li>• 启用多个接口时，系统自动轮流调用并支持备用容错</li>
            <li>• API Key 仅保存在浏览器本地，不会上传到服务器</li>
            <li>• 推荐添加 DeepSeek 接口：https://api.deepseek.com/chat/completions</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
