import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Sparkles, User, Loader2, ArrowRight } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Badge } from './ui/badge';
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
      setMessages(prev => [...prev, { role: 'assistant', text: 'Analiz sırasında hata: ' + err.message }]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    'Şu an kadrajda ne var?',
    'Kamerayı biraz sağa çevir',
    'Ortam aydınlık mı?',
    'Önemli bir nesne/hareket var mı?'
  ];

  return (
    <Card className="border-slate-800 bg-slate-900/95 backdrop-blur-md shadow-xl flex flex-col h-[480px] p-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-purple-600/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
            <Sparkles size={16} />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100">
              Gemini Vision AI
            </h4>
            <p className="text-[10px] text-slate-400">Canlı Kamera Analizi & Sesli Kontrol</p>
          </div>
        </div>
        <Badge variant="outline" className="font-mono text-[10px] border-purple-500/30 text-purple-400">
          GEMINI 2.0 FLASH
        </Badge>
      </div>

      {/* Messages Scroll Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 py-3 pr-1 text-xs">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="h-6 w-6 rounded-full bg-sky-600/20 text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/30 mt-0.5">
                <Bot size={14} />
              </div>
            )}
            <div
              className={`p-2.5 rounded-xl max-w-[85%] leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-sky-600 text-white rounded-br-none shadow-md'
                  : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-bl-none shadow-sm'
              }`}
            >
              {msg.text}
            </div>
            {msg.role === 'user' && (
              <div className="h-6 w-6 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center shrink-0 border border-slate-700 mt-0.5">
                <User size={13} />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex gap-2.5 items-center text-slate-400 text-xs py-1">
            <Loader2 size={15} className="animate-spin text-sky-400" />
            <span>Kamera görüntüsü inceleniyor...</span>
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 pt-1 no-scrollbar">
        {quickQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            disabled={loading}
            className="text-[10px] whitespace-nowrap bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 px-2.5 py-1 rounded-full transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Kameraya bir şey sorun veya komut verin..."
          disabled={loading}
          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
        />
        <Button
          size="sm"
          variant="cyber"
          onClick={() => handleSend()}
          disabled={loading || !input.trim()}
          className="h-8 w-8 p-0"
        >
          <Send size={14} />
        </Button>
      </div>
    </Card>
  );
}
