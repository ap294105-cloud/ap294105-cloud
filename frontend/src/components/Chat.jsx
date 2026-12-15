import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Bot, HelpCircle, Loader2 } from 'lucide-react';

export default function Chat({ messages, onSendMessage, isGenerating }) {
  const safeMessages = Array.isArray(messages) ? messages : [];
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || isGenerating) return;
    onSendMessage(input.trim());
    setInput('');
  };

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [safeMessages.length, isGenerating]);

  // Safe markdown to HTML formatter helper
  const renderMarkdown = (text) => {
    if (!text) return '';

    const escapeHtml = (str) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const formatInline = (segment) => {
      const codeSpans = [];
      let out = escapeHtml(segment).replace(/`([^`]+)`/g, (_, code) => {
        const token = `@@INLINECODE_${codeSpans.length}@@`;
        codeSpans.push(`<code style="background: rgba(255,255,255,0.06); padding: 2px 4px; border-radius: 4px; font-family: monospace; font-size: 0.85em; color: var(--primary);">${code}</code>`);
        return token;
      });
      // Bold (**text**)
      out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      // Italic (*text*)
      out = out.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
      return out.replace(/@@INLINECODE_(\d+)@@/g, (_, idx) => codeSpans[Number(idx)] || '');
    };

    const codeBlocks = [];
    const normalized = String(text)
      .replace(/\r\n?/g, '\n')
      .replace(/```[^\n]*\n([\s\S]*?)```/g, (_, code) => {
        const token = `\n\n@@CODEBLOCK_${codeBlocks.length}@@\n\n`;
        codeBlocks.push(
          `<pre style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-color); border-radius: 8px; padding: 12px; overflow-x: auto; margin-bottom: 12px; font-family: monospace; font-size: 0.85em; line-height: 1.5;"><code>${escapeHtml(code.replace(/\n$/, ''))}</code></pre>`
        );
        return token;
      });

    // Split blocks on blank lines before inline formatting so list markers are not misparsed as italics
    const blocks = normalized.split(/\n{2,}/);
    return blocks
      .map((block) => block.trim())
      .filter(Boolean)
      .map((trimmed) => {
        const codeMatch = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/);
        if (codeMatch) {
          return codeBlocks[Number(codeMatch[1])] || '';
        }

        // Unordered lists
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const items = trimmed.split('\n').map(item => {
            const content = formatInline(item.replace(/^[-*]\s+/, ''));
            return `<li style="margin-left: 1.25rem; margin-bottom: 4px; list-style-type: disc;">${content}</li>`;
          }).join('');
          return `<ul style="margin-bottom: 12px; display: block;">${items}</ul>`;
        }

        // Ordered lists
        if (/^\d+\.\s+/.test(trimmed)) {
          const items = trimmed.split('\n').map(item => {
            const content = formatInline(item.replace(/^\d+\.\s+/, ''));
            return `<li style="margin-left: 1.25rem; margin-bottom: 4px; list-style-type: decimal;">${content}</li>`;
          }).join('');
          return `<ol style="margin-bottom: 12px; display: block;">${items}</ol>`;
        }

        // Headers
        if (trimmed.startsWith('### ')) {
          return `<h4 style="font-size: 1.05rem; font-weight: 700; color: var(--primary); margin: 12px 0 6px 0; font-family: var(--font-heading);">${formatInline(trimmed.replace(/^###\s+/, ''))}</h4>`;
        }
        if (trimmed.startsWith('## ')) {
          return `<h3 style="font-size: 1.15rem; font-weight: 700; color: var(--accent); margin: 16px 0 8px 0; font-family: var(--font-heading);">${formatInline(trimmed.replace(/^##\s+/, ''))}</h3>`;
        }
        if (trimmed.startsWith('# ')) {
          return `<h2 style="font-size: 1.3rem; font-weight: 800; color: #fff; margin: 20px 0 10px 0; font-family: var(--font-heading);">${formatInline(trimmed.replace(/^#\s+/, ''))}</h2>`;
        }

        // Default paragraph
        return `<p style="margin-bottom: 12px; line-height: 1.6; display: block;">${formatInline(trimmed).replace(/\n/g, '<br />')}</p>`;
      }).join('');
  };

  return (
    <div className="chat-layout">
      {safeMessages.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Bot size={40} /></div>
          <h3 className="empty-state-title">AI Study Assistant</h3>
          <p className="empty-state-desc">
            Ask specific questions about your notes! The AI tutor will answer questions contextually based on the text you provided.
          </p>
        </div>
      ) : (
        <div className="chat-messages-container">
          {safeMessages.map((msg, index) => (
            <div key={index} className={`chat-message ${msg?.role === 'user' ? 'student' : 'tutor'}`}>
              <div className="chat-avatar">
                {msg?.role === 'user' ? <User size={18} /> : <Bot size={18} />}
              </div>
              <div 
                className="chat-bubble"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(msg?.content) }}
              />
            </div>
          ))}

          {/* Typing state */}
          {isGenerating && (
            <div className="chat-message tutor">
              <div className="chat-avatar">
                <Bot size={18} />
              </div>
              <div className="chat-bubble" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Loader2 size={16} className="spinner" />
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Tutor is thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Input container */}
      <form onSubmit={handleSend} className="chat-input-bar">
        <input
          type="text"
          className="input-text"
          placeholder="Ask a question about your notes..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isGenerating}
        />
        <button 
          type="submit" 
          className={`btn btn-primary ${(isGenerating || !input.trim()) ? 'btn-disabled' : ''}`}
          disabled={isGenerating || !input.trim()}
        >
          <Send size={16} />
          Send
        </button>
      </form>
    </div>
  );
}
