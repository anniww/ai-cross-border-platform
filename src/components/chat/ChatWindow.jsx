import { useState, useRef, useEffect } from 'react';
import { useI18n } from '../../i18n';
import { IconSend, IconClose, IconTrash } from '../icons/Icons';
import aiService from '../../services/aiService';

export default function ChatWindow({ isOpen, onClose }) {
  const { t } = useI18n();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { if (isOpen && inputRef.current) inputRef.current.focus(); }, [isOpen]);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    try {
      const reply = await aiService.chat(newMessages, 'chat');
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: `错误: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-scale-in" style={{ width: '380px', maxWidth: 'calc(100vw - 32px)' }}>
      <div className="flex flex-col rounded-2xl overflow-hidden" style={{ height: '520px', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', boxShadow: 'var(--shadow-lg)' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 shrink-0" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--success)' }} />
            <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{t('chat.title')}</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setMessages([])} className="w-7 h-7 flex items-center justify-center rounded-lg transition-all"
              style={{ color: 'var(--text-tertiary)' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--danger)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-tertiary)'}>
              <IconTrash size={14} />
            </button>
            <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg transition-all"
              style={{ color: 'var(--text-tertiary)' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-tertiary)'}>
              <IconClose size={14} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="text-3xl mb-3">✨</div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>AI 助手随时为你服务</p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>改文案、改提示词、合规修改、关键词拓展...</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed ${msg.role === 'user' ? 'rounded-br-md' : 'rounded-bl-md'}`}
                style={{
                  background: msg.role === 'user' ? 'var(--accent)' : 'var(--bg-raised)',
                  color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                }}>
                <p className="whitespace-pre-wrap break-words">{msg.content}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-md" style={{ background: 'var(--bg-raised)' }}>
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--accent)', animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--accent)', animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--accent)', animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="px-3 py-3 shrink-0" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center gap-2 rounded-xl px-3 py-1" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-default)' }}>
            <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }}}
              placeholder={t('chat.placeholder')} rows={1}
              className="flex-1 bg-transparent border-none outline-none resize-none text-[13px] py-2"
              style={{ color: 'var(--text-primary)', maxHeight: '80px' }} />
            <button onClick={sendMessage} disabled={!input.trim() || loading}
              className="btn btn-primary btn-icon btn-sm shrink-0"
              style={{ opacity: (!input.trim() || loading) ? 0.4 : 1 }}>
              <IconSend size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
