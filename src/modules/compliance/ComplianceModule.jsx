import { useState } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import { platforms, checkCompliance } from '../../utils/platformRules';
import { IconZap, IconCheck, IconRefresh } from '../../components/icons/Icons';

const SCAN_TYPES = ['full', 'title', 'copy', 'script'];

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
    try {
      const content = [title && `标题：${title}`, copy && `文案：${copy}`, script && `话术：${script}`].filter(Boolean).join('\n\n');
      if (content) {
        const aiResult = await aiService.chat([
          { role: 'system', content: `你是${platforms[platform]?.name}平台广告合规审核专家。请检查以下内容是否符合平台规则，以JSON格式返回：{"issues":[{"source":"标题/文案/话术","type":"error/warning","message":"具体问题描述","suggestion":"修改建议","severity":"high/medium/low"}],"score":0-100,"summary":"总体评价"}` },
          { role: 'user', content: `平台：${platforms[platform]?.name}\n${content}` }
        ], 'compliance');
        try {
          const parsed = JSON.parse(aiResult.replace(/```json?\n?/g, '').replace(/```/g, '').trim());
          if (parsed.issues) allIssues.push(...parsed.issues);
          setResults({ issues: allIssues, score: parsed.score || (allIssues.length === 0 ? 100 : Math.max(0, 100 - allIssues.length * 15)), summary: parsed.summary || '', platform: platforms[platform]?.name });
        } catch {
          setResults({ issues: allIssues, score: allIssues.length === 0 ? 100 : Math.max(0, 100 - allIssues.length * 15), summary: aiResult, platform: platforms[platform]?.name });
        }
      } else {
        setResults({ issues: [], score: 100, summary: '请输入需要检测的内容', platform: platforms[platform]?.name });
      }
    } catch (error) {
      setResults({ issues: allIssues, score: allIssues.length === 0 ? 100 : Math.max(0, 100 - allIssues.length * 15), summary: '本地规则检测完成（AI检测失败：' + error.message + '）', platform: platforms[platform]?.name });
    } finally { setLoading(false); }
  };

  const autoFix = async (issue, index) => {
    try {
      const result = await aiService.chat([
        { role: 'system', content: `你是${platforms[platform]?.name}平台合规修正专家。请修正以下违规内容，直接输出修正后的文本。` },
        { role: 'user', content: `违规问题：${issue.message}\n原内容：${issue.source === '标题' ? title : issue.source === '文案' ? copy : script}\n建议：${issue.suggestion || ''}` }
      ], 'compliance');
      setFixedContent(prev => ({ ...prev, [index]: result }));
    } catch (error) { alert('修正失败: ' + error.message); }
  };

  const getScoreBg = (score) => score >= 80 ? 'linear-gradient(135deg, #10b981, #34d399)' : score >= 50 ? 'linear-gradient(135deg, #f59e0b, #fbbf24)' : 'linear-gradient(135deg, #ef4444, #f87171)';

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-7xl mx-auto p-5 lg:p-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{t('compliance.title')}</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>10大平台规则库 · AI智能审核 · 一键修复 · 合规评分</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Left */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card-static p-4 space-y-3">
              <div>
                <label className="field-label">{t('compliance.platform')}</label>
                <select value={platform} onChange={e => setPlatform(e.target.value)} className="input-field">
                  {Object.entries(platforms).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.name}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label">检测类型</label>
                <div className="flex flex-wrap gap-1.5">
                  {SCAN_TYPES.map(st => (
                    <button key={st} onClick={() => setCheckType(st)} className={`chip ${checkType === st ? 'chip-active' : ''}`}>
                      {st === 'full' ? t('compliance.fullScan') : t(`compliance.check${st.charAt(0).toUpperCase() + st.slice(1)}`)}
                    </button>
                  ))}
                </div>
              </div>
              {(checkType === 'full' || checkType === 'title') && (
                <div><label className="field-label">标题</label><input value={title} onChange={e => setTitle(e.target.value)} className="input-field" placeholder="输入标题..." /></div>
              )}
              {(checkType === 'full' || checkType === 'copy') && (
                <div><label className="field-label">文案</label><textarea value={copy} onChange={e => setCopy(e.target.value)} className="input-field resize-none" rows={3} placeholder="输入文案..." /></div>
              )}
              {(checkType === 'full' || checkType === 'script') && (
                <div><label className="field-label">话术</label><textarea value={script} onChange={e => setScript(e.target.value)} className="input-field resize-none" rows={3} placeholder="输入话术..." /></div>
              )}
            </div>

            {/* Platform Rules */}
            {platforms[platform] && (
              <div className="card-static p-4">
                <h4 className="text-xs font-semibold mb-2" style={{ color: 'var(--accent-light)' }}>{platforms[platform].name} 规则</h4>
                <div className="space-y-1.5">
                  {platforms[platform].restrictions?.slice(0, 4).map((r, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      <span className="text-[10px] mt-0.5">⚠️</span><span>{r}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button onClick={runScan} disabled={loading || (!title.trim() && !copy.trim() && !script.trim())}
              className="btn btn-primary btn-lg w-full">
              {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> {t('compliance.scanning')}</> : <><IconZap size={15} /> {t('compliance.scan')}</>}
            </button>
          </div>

          {/* Right */}
          <div className="lg:col-span-3 space-y-4">
            {results ? (
              <div className="space-y-4 animate-fade-in">
                {/* Score */}
                <div className="card-static p-5 text-center">
                  <div className="flex items-center justify-center gap-4 mb-3">
                    <div className="w-20 h-20 rounded-2xl flex items-center justify-center" style={{ background: getScoreBg(results.score) }}>
                      <span className="text-2xl font-bold text-white">{results.score}</span>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                        {results.score >= 80 ? '✅ 合规通过' : results.score >= 50 ? '⚠️ 存在风险' : '❌ 不合规'}
                      </p>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>{results.platform} · {results.issues.length} 个问题</p>
                      <div className="mt-2 h-1.5 w-32 rounded-full overflow-hidden" style={{ background: 'var(--bg-raised)' }}>
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${results.score}%`, background: getScoreBg(results.score) }} />
                      </div>
                    </div>
                  </div>
                  {results.summary && <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>{results.summary}</p>}
                </div>

                {/* Issues */}
                {results.issues?.length > 0 ? (
                  <div className="space-y-2">
                    {results.issues.map((issue, i) => (
                      <div key={i} className="card p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2 min-w-0 flex-1">
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0" style={{
                              background: issue.type === 'error' || issue.severity === 'high' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                              color: issue.type === 'error' || issue.severity === 'high' ? 'var(--danger)' : 'var(--warning)',
                            }}>{issue.source || '内容'}</span>
                            <div className="min-w-0">
                              <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>{issue.message}</p>
                              {issue.suggestion && <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-tertiary)' }}>💡 {issue.suggestion}</p>}
                            </div>
                          </div>
                          <button onClick={() => autoFix(issue, i)} className="btn btn-secondary btn-xs shrink-0">{t('compliance.autoFix')}</button>
                        </div>
                        {fixedContent[i] && (
                          <div className="mt-2 p-2 rounded-lg text-xs" style={{ background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.15)', color: 'var(--success)' }}>✅ {fixedContent[i]}</div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="card-static p-8 text-center">
                    <div className="text-3xl mb-2">✅</div>
                    <p className="text-sm font-medium" style={{ color: 'var(--success)' }}>{t('compliance.passed')}</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>内容符合 {results.platform} 平台规范</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="card-static flex flex-col items-center justify-center py-20">
                <div className="text-4xl mb-3 opacity-40">🛡️</div>
                <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>输入内容并选择平台，一键检测合规性</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>支持10大平台规则库 + AI深度审核</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
