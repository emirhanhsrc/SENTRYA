import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Sparkles, User, Loader2 } from 'lucide-react';
import { aiService } from '../services/api';

export default function VoiceAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Merhaba! Ben SENTRYA Akıllı Asistanıyım. Canlı kamerayı doğrudan izliyor ve "Kamerayı sağa çevir", "Odada kimse var mı?" gibi sorularınızı yanıtlıyorum.'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (queryText = input) => {
    const textToSend = queryText.trim();
    if (!textToSend || loading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: textToSend }]);
    setLoading(true);

    try {
      const res = await aiService.askScene(textToSend);
      setMessages(prev => [...prev, { role: 'assistant', text: res.answer || 'Yanıt alınamadı.' }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Analiz hatası: ' + err.message }]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    'Şu an kadrajda ne var?',
    'Kamerayı biraz sağa çevir',
    'Ortam aydınlık mı?'
  ];

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '460px', padding: '18px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c084fc' }}>
            <Sparkles size={16} />
          </div>
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#f8fafc' }}>
              Gemini Vision AI
            </h4>
            <p style={{ fontSize: '10px', color: '#64748b' }}>Canlı Görsel Analiz & Sesli/Yazılı Kontrol</p>
          </div>
        </div>
        <span style={{ fontSize: '10px', fontFamily: 'monospace', fontWeight: 700, color: '#c084fc', border: '1px solid rgba(168,85,247,0.3)', padding: '2px 8px', borderRadius: '4px' }}>
          GEMINI 2.0 FLASH
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              gap: '8px',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
            }}
          >
            {msg.role === 'assistant' && (
              <div style={{ width: '26px', height: '26px', borderRadius: '50%', backgroundColor: 'rgba(2,132,199,0.2)', border: '1px solid rgba(2,132,199,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#38bdf8', flexShrink: 0, marginTop: '2px' }}>
                <Bot size={14} />
              </div>
            )}
            <div style={{
              padding: '10px 14px',
              borderRadius: '12px',
              maxWidth: '85%',
              fontSize: '12px',
              lineHeight: 1.5,
              backgroundColor: msg.role === 'user' ? '#0284c7' : '#090e1a',
              color: msg.role === 'user' ? '#ffffff' : '#e2e8f0',
              border: msg.role === 'user' ? 'none' : '1px solid rgba(255,255,255,0.08)',
              borderBottomRightRadius: msg.role === 'user' ? '2px' : '12px',
              borderBottomLeftRadius: msg.role === 'user' ? '12px' : '2px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
            }}>
              {msg.text}
            </div>
            {msg.role === 'user' && (
              <div style={{ width: '26px', height: '26px', borderRadius: '50%', backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', flexShrink: 0, marginTop: '2px' }}>
                <User size={14} />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#94a3b8', padding: '6px 0' }}>
            <Loader2 size={14} className="animate-spin" color="#38bdf8" />
            <span>Kamera karesi Gemini tarafından inceleniyor...</span>
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', padding: '6px 0', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        {quickQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            disabled={loading}
            style={{
              fontSize: '10px',
              whiteSpace: 'nowrap',
              backgroundColor: '#090e1a',
              color: '#94a3b8',
              border: '1px solid rgba(255,255,255,0.08)',
              padding: '4px 10px',
              borderRadius: '20px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div style={{ display: 'flex', gap: '8px', paddingTop: '10px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Kameraya bir şey sorun veya yönlendirin..."
          disabled={loading}
          style={{
            flex: 1,
            backgroundColor: '#090e1a',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '8px',
            padding: '8px 12px',
            fontSize: '12px',
            color: '#f8fafc',
            outline: 'none'
          }}
        />
        <button
          onClick={() => handleSend()}
          disabled={loading || !input.trim()}
          className="btn btn-primary"
          style={{ width: '38px', height: '38px', padding: 0 }}
        >
          <Send size={15} />
        </button>
      </div>
    </div>
  );
}
