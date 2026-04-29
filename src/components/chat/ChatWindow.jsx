import { useState, useRef, useEffect } from 'react';
import { useI18n } from '../../i18n';
import aiService from '../../services/aiService';
import { IconClose, IconSend, IconTrash, IconChat } from '../icons/Icons';

export default function ChatWindow({ isOpen, onClose }) {
  const { t } = useI18n();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus();
  }, [isOpen]);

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
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ ${error.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed bottom-4 right-4 w-[380px] max-w-[calc(100vw-32px)] z-50 flex flex-col animate-slide-right"
      style={{
        height: '520px',
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-primary)',
        borderRadius: '20px',
        boxShadow: 'var(--shadow-elevated)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 shrink-0"
        style={{ background: 'var(--accent-gradient)' }}
      >
        <div className="flex items-center gap-2 text-white">
          <IconChat size={18} />
          <span className="text-sm font-semibold">{t('chat.title')}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setMessages([])} className="w-7 h-7 flex items-center justify-center rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition" title={t('chat.clear')}>
            <IconTrash size={14} />
          </button>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition">
            <IconClose size={14} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-10">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: 'var(--accent-glow)' }}>
              <span style={{ color: 'var(--accent)' }}><IconChat size={24} /></span>
            </div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>AI 智能助手</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>随时修改文案、优化提示词、咨询投放问题</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className="max-w-[85%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed"
              style={msg.role === 'user' ? {
                background: 'var(--accent-gradient)',
                color: 'white',
                borderBottomRightRadius: '6px',
              } : {
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-secondary)',
                borderBottomLeftRadius: '6px',
              }}
            >
              <div className="whitespace-pre-wrap break-words">{msg.content}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-secondary)' }}>
              <div className="flex gap-1.5">
                <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'var(--accent)', animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'var(--accent)', animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'var(--accent)', animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="px-3 py-3 shrink-0" style={{ borderTop: '1px solid var(--glass-border)' }}>
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('chat.placeholder')}
            className="input-field resize-none !rounded-xl"
            rows={1}
            style={{ minHeight: '38px', maxHeight: '100px' }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || loading}
            className="btn-accent !p-2.5 !rounded-xl shrink-0 disabled:opacity-40"
          >
            <IconSend size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
