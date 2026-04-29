import { useState } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import { platforms, checkCompliance } from '../../utils/platformRules';
import { IconZap, IconShield, IconCheck, IconRefresh } from '../../components/icons/Icons';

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

  const getScoreColor = (score) => score >= 80 ? 'score-high' : score >= 50 ? 'score-mid' : 'score-low';
  const getScoreBg = (score) => score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)';

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 p-4 overflow-auto">
      {/* Left Panel */}
      <div className="lg:w-2/5 space-y-4 animate-fade-in">
        <div className="glass-card p-5">
          <div className="space-y-3">
            <div>
              <label className="field-label">{t('compliance.platform')}</label>
              <select value={platform} onChange={e => setPlatform(e.target.value)} className="input-field">
                {Object.entries(platforms).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.name}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">检测类型</label>
              <div className="flex flex-wrap gap-2">
                {SCAN_TYPES.map(st => (
                  <button key={st} onClick={() => setCheckType(st)} className="chip"
                    style={checkType === st ? { background: 'var(--accent-glow)', color: 'var(--accent)', borderColor: 'var(--accent)' } : {}}>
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
        </div>

        <button onClick={runScan} disabled={loading || (!title.trim() && !copy.trim() && !script.trim())}
          className="btn-accent w-full !py-3 !text-sm !rounded-xl flex items-center justify-center gap-2">
          {loading ? <><IconRefresh size={16} /> {t('compliance.scanning')}</> : <><IconShield size={16} /> {t('compliance.scan')}</>}
        </button>

        {platforms[platform] && (
          <div className="glass-card p-5">
            <h4 className="text-xs font-semibold uppercase mb-3" style={{ color: 'var(--accent)', letterSpacing: '0.5px' }}>{platforms[platform].name} 平台规则</h4>
            <div className="space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {platforms[platform].restrictions?.map((r, i) => (
                <div key={i} className="flex items-start gap-2 p-2 rounded-lg" style={{ background: 'var(--bg-input)' }}>
                  <span style={{ color: 'var(--warning)' }}>⚠</span><span>{r}</span>
                </div>
              ))}
              {platforms[platform].titleMaxLength && (
                <div className="flex items-center justify-between p-2 rounded-lg" style={{ background: 'var(--bg-input)' }}>
                  <span>标题限制</span><span className="font-semibold" style={{ color: 'var(--accent)' }}>{platforms[platform].titleMaxLength} 字符</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right Panel */}
      <div className="lg:w-3/5 space-y-4 animate-fade-in" style={{ animationDelay: '100ms' }}>
        {results ? (
          <>
            <div className="glass-card p-6 text-center">
              <div className="mb-3">
                <span className={`text-5xl font-black ${getScoreColor(results.score)}`}>{results.score}</span>
                <span className="text-lg font-medium ml-1" style={{ color: 'var(--text-muted)' }}>/100</span>
              </div>
              <div className="w-full h-2 rounded-full overflow-hidden mb-3" style={{ background: 'var(--bg-input)' }}>
                <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${results.score}%`, background: getScoreBg(results.score) }} />
              </div>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {results.platform} · {results.issues.length === 0 ? t('compliance.passed') : `发现 ${results.issues.length} 个问题`}
              </p>
            </div>

            {results.summary && (
              <div className="glass-card p-4">
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{results.summary}</p>
              </div>
            )}

            {results.issues?.length > 0 ? (
              <div className="space-y-3">
                {results.issues.map((issue, i) => (
                  <div key={i} className="glass-card p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{
                          background: issue.type === 'error' || issue.severity === 'high' ? 'rgba(248,113,113,0.15)' : 'rgba(251,191,36,0.15)',
                          color: issue.type === 'error' || issue.severity === 'high' ? 'var(--danger)' : 'var(--warning)',
                        }}>
                          {issue.source || '内容'}
                        </span>
                        <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>{issue.message}</span>
                      </div>
                      <button onClick={() => autoFix(issue, i)} className="btn-secondary !py-1 !px-2 !text-[10px] shrink-0 ml-2">
                        {t('compliance.autoFix')}
                      </button>
                    </div>
                    {issue.suggestion && <p className="text-xs" style={{ color: 'var(--accent)' }}>建议：{issue.suggestion}</p>}
                    {issue.word && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded mt-1 inline-block" style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--danger)' }}>违禁词: {issue.word}</span>
                    )}
                    {fixedContent[i] && (
                      <div className="mt-2 p-2.5 rounded-lg text-xs" style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)', color: 'var(--success)' }}>
                        ✅ {fixedContent[i]}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-card p-8 text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: 'rgba(52,211,153,0.1)', color: 'var(--success)' }}>
                  <IconCheck size={32} />
                </div>
                <p className="text-sm font-medium" style={{ color: 'var(--success)' }}>{t('compliance.passed')}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>内容符合 {results.platform} 平台规范</p>
              </div>
            )}
          </>
        ) : (
          <div className="glass-card p-5 text-center py-20">
            <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>
              <IconShield size={36} />
            </div>
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>全平台合规检测</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>输入内容并选择平台，一键检测合规性</p>
          </div>
        )}
      </div>
    </div>
  );
}
