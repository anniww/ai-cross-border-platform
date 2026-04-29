import { useState } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import { platforms, checkCompliance } from '../../utils/platformRules';

export default function ComplianceModule() {
  const { t } = useI18n();
  const [platform, setPlatform] = useState('facebook');
  const [checkType, setCheckType] = useState('full');
  const [title, setTitle] = useState('');
  const [copy, setCopy] = useState('');
  const [script, setScript] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fixedContent, setFixedContent] = useState({});

  const runScan = async () => {
    setLoading(true);
    setResults(null);
    setFixedContent({});

    const allIssues = [];

    // Local rule-based check
    if (checkType === 'full' || checkType === 'title') {
      const titleCheck = checkCompliance(title, platform, 'title');
      allIssues.push(...titleCheck.issues.map(i => ({ ...i, source: '标题' })));
    }
    if (checkType === 'full' || checkType === 'copy') {
      const copyCheck = checkCompliance(copy, platform, 'copy');
      allIssues.push(...copyCheck.issues.map(i => ({ ...i, source: '文案' })));
    }
    if (checkType === 'full' || checkType === 'script') {
      const scriptCheck = checkCompliance(script, platform, 'copy');
      allIssues.push(...scriptCheck.issues.map(i => ({ ...i, source: '话术' })));
    }

    // AI-powered deep check
    try {
      const content = [
        title && `标题：${title}`,
        copy && `文案：${copy}`,
        script && `话术：${script}`,
      ].filter(Boolean).join('\n\n');

      if (content) {
        const aiResult = await aiService.chat([
          { role: 'system', content: `你是${platforms[platform]?.name}平台广告合规审核专家。请检查以下内容是否符合平台规则，以JSON格式返回：{"issues":[{"source":"标题/文案/话术","type":"error/warning","message":"具体问题描述","suggestion":"修改建议"}],"score":0-100,"summary":"总体评价"}` },
          { role: 'user', content: `平台：${platforms[platform]?.name}\n${content}` }
        ], 'compliance');

        try {
          const parsed = JSON.parse(aiResult);
          if (parsed.issues) {
            allIssues.push(...parsed.issues);
          }
          setResults({
            issues: allIssues,
            score: parsed.score || (allIssues.length === 0 ? 100 : Math.max(0, 100 - allIssues.length * 15)),
            summary: parsed.summary || '',
            platform: platforms[platform]?.name,
          });
        } catch {
          setResults({
            issues: allIssues,
            score: allIssues.length === 0 ? 100 : Math.max(0, 100 - allIssues.length * 15),
            summary: aiResult,
            platform: platforms[platform]?.name,
          });
        }
      } else {
        setResults({ issues: [], score: 100, summary: '请输入需要检测的内容', platform: platforms[platform]?.name });
      }
    } catch (error) {
      setResults({
        issues: allIssues,
        score: allIssues.length === 0 ? 100 : Math.max(0, 100 - allIssues.length * 15),
        summary: '本地规则检测完成（AI检测失败：' + error.message + '）',
        platform: platforms[platform]?.name,
      });
    } finally {
      setLoading(false);
    }
  };

  const autoFix = async (issue, index) => {
    try {
      const result = await aiService.chat([
        { role: 'system', content: `你是${platforms[platform]?.name}平台合规修正专家。请修正以下违规内容，直接输出修正后的文本。` },
        { role: 'user', content: `违规问题：${issue.message}\n原内容：${issue.source === '标题' ? title : issue.source === '文案' ? copy : script}\n建议：${issue.suggestion || ''}` }
      ], 'compliance');
      setFixedContent(prev => ({ ...prev, [index]: result }));
    } catch (error) {
      alert('修正失败: ' + error.message);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const checkTypes = [
    { key: 'full', label: t('compliance.fullScan'), icon: '🔍' },
    { key: 'title', label: t('compliance.checkTitle'), icon: '📌' },
    { key: 'copy', label: t('compliance.checkCopy'), icon: '📝' },
    { key: 'script', label: t('compliance.checkScript'), icon: '💬' },
  ];

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 p-4 overflow-auto">
      {/* Left - Input */}
      <div className="lg:w-2/5 space-y-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
          <h3 className="font-medium text-slate-800 mb-3">{t('compliance.title')}</h3>

          <div className="space-y-3">
            <div>
              <label className="text-sm text-slate-600 mb-1 block">{t('compliance.platform')}</label>
              <select value={platform} onChange={e => setPlatform(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {Object.entries(platforms).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.name}</option>)}
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              {checkTypes.map(ct => (
                <button key={ct.key} onClick={() => setCheckType(ct.key)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${checkType === ct.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  {ct.icon} {ct.label}
                </button>
              ))}
            </div>

            <div>
              <label className="text-sm text-slate-600 mb-1 block">广告标题</label>
              <input value={title} onChange={e => setTitle(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="输入广告标题..." />
            </div>

            <div>
              <label className="text-sm text-slate-600 mb-1 block">广告文案</label>
              <textarea value={copy} onChange={e => setCopy(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" rows={4} placeholder="输入广告文案..." />
            </div>

            <div>
              <label className="text-sm text-slate-600 mb-1 block">对话话术</label>
              <textarea value={script} onChange={e => setScript(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" rows={3} placeholder="输入对话话术..." />
            </div>
          </div>
        </div>

        <button
          onClick={runScan}
          disabled={loading || (!title.trim() && !copy.trim() && !script.trim())}
          className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
        >
          {loading ? t('compliance.scanning') : t('compliance.scan')}
        </button>

        {/* Platform Rules */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
          <h4 className="font-medium text-slate-800 text-sm mb-2">📋 {platforms[platform]?.name} 平台规则</h4>
          <div className="space-y-1">
            {platforms[platform]?.restrictions?.map((rule, i) => (
              <p key={i} className="text-xs text-slate-600 flex items-start gap-1">
                <span className="text-amber-500 shrink-0">⚠</span> {rule}
              </p>
            ))}
            {platforms[platform]?.titleMaxLength && (
              <p className="text-xs text-slate-500 mt-2">标题限制: {platforms[platform].titleMaxLength} 字符 | 描述限制: {platforms[platform].descMaxLength || platforms[platform].captionMaxLength || '-'} 字符</p>
            )}
          </div>
        </div>
      </div>

      {/* Right - Results */}
      <div className="lg:w-3/5 space-y-4">
        {results ? (
          <>
            {/* Score */}
            <div className={`rounded-xl p-6 shadow-sm border text-center ${getScoreColor(results.score)}`}>
              <div className="text-4xl font-bold mb-1">{results.score}</div>
              <div className="text-sm">合规评分 · {results.platform}</div>
              <div className="mt-2 text-xs opacity-80">
                {results.score >= 80 ? '✅ ' + t('compliance.passed') : results.score >= 50 ? '⚠️ ' + t('compliance.warning') : '❌ ' + t('compliance.rejected')}
              </div>
            </div>

            {/* Summary */}
            {results.summary && (
              <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                <h4 className="font-medium text-slate-800 text-sm mb-2">📊 检测总结</h4>
                <p className="text-sm text-slate-600 whitespace-pre-wrap">{results.summary}</p>
              </div>
            )}

            {/* Issues */}
            {results.issues?.length > 0 && (
              <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                <h4 className="font-medium text-slate-800 text-sm mb-3">🚨 发现 {results.issues.length} 个问题</h4>
                <div className="space-y-3">
                  {results.issues.map((issue, i) => (
                    <div key={i} className={`rounded-lg p-3 border ${issue.type === 'error' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${issue.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                            {issue.source || '内容'}
                          </span>
                          <p className="text-sm text-slate-700 mt-1">{issue.message}</p>
                          {issue.suggestion && <p className="text-xs text-slate-500 mt-1">💡 {issue.suggestion}</p>}
                          {issue.word && <p className="text-xs text-red-600 mt-1">违禁词: <span className="font-medium bg-red-100 px-1 rounded">{issue.word}</span></p>}
                        </div>
                        <button onClick={() => autoFix(issue, i)} className="text-xs px-2 py-1 bg-indigo-100 text-indigo-600 rounded hover:bg-indigo-200 shrink-0 ml-2">
                          {t('compliance.autoFix')}
                        </button>
                      </div>
                      {fixedContent[i] && (
                        <div className="mt-2 bg-green-50 border border-green-200 rounded-lg p-2">
                          <p className="text-xs text-green-700 font-medium mb-1">✅ AI 修正结果：</p>
                          <p className="text-sm text-green-800">{fixedContent[i]}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.issues?.length === 0 && (
              <div className="bg-green-50 rounded-xl p-8 text-center border border-green-200">
                <p className="text-3xl mb-2">✅</p>
                <p className="text-green-700 font-medium">全部合规通过</p>
                <p className="text-green-600 text-sm mt-1">内容符合 {results.platform} 平台规范</p>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-xl p-16 text-center shadow-sm border border-slate-200">
            <p className="text-4xl mb-3">✅</p>
            <p className="text-slate-500">输入内容并点击扫描开始合规检测</p>
            <p className="text-slate-400 text-sm mt-1">支持 10 大平台独立规则库</p>
          </div>
        )}
      </div>
    </div>
  );
}
