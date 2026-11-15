import React, { useState, useRef, useEffect } from 'react';
import { Box, Typography, Paper, TextField, IconButton, Button, CircularProgress } from '@mui/material';
import { Send, Bot, Sparkles, User, Mic } from 'lucide-react';
import { aiService } from '../services/api';

export default function VoiceAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Merhaba! Ben SENTRYA Yapay Zeka Asistanıyım. Kamera görüntüsünü canlı izleyip sorularınızı yanıtlayabilir veya "Kamerayı sağa çevir" gibi komutları uygulayabilirim.'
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
      setMessages(prev => [...prev, { role: 'assistant', text: 'Yapay zeka analizinde hata oluştu: ' + err.message }]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    'Şu an kadrajda ne var?',
    'Kamerayı biraz sağa çevir',
    'Oda aydınlık mı?',
    'Önemli bir hareket var mı?'
  ];

  return (
    <Paper sx={{
      p: 2,
      backgroundColor: '#0f172a',
      border: '1px solid #1e293b',
      borderRadius: '8px',
      display: 'flex',
      flexDirection: 'column',
      height: '480px',
      color: '#e2e8f0'
    }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1.5, borderBottom: '1px solid #1e293b' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Sparkles size={18} color="#38bdf8" />
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            GEMINI LIVE ASİSTAN
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: '#10b981', fontFamily: 'monospace' }}>
          Gemini 2.0 Flash
        </Typography>
      </Box>

      {/* Messages Scroll Area */}
      <Box ref={scrollRef} sx={{ flex: 1, overflowY: 'auto', py: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {messages.map((m, idx) => (
          <Box
            key={idx}
            sx={{
              display: 'flex',
              gap: 1,
              alignItems: 'flex-start',
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%'
            }}
          >
            {m.role === 'assistant' && (
              <Box sx={{ width: 24, height: 24, borderRadius: '50%', backgroundColor: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 0.5 }}>
                <Bot size={14} color="#fff" />
              </Box>
            )}
            <Paper sx={{
              p: 1.5,
              borderRadius: '6px',
              backgroundColor: m.role === 'user' ? '#0369a1' : '#1e293b',
              color: '#f8fafc',
              fontSize: '13px',
              lineHeight: 1.4
            }}>
              {m.text}
            </Paper>
            {m.role === 'user' && (
              <Box sx={{ width: 24, height: 24, borderRadius: '50%', backgroundColor: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 0.5 }}>
                <User size={14} color="#cbd5e1" />
              </Box>
            )}
          </Box>
        ))}
        {loading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#38bdf8' }}>
            <CircularProgress size={16} color="inherit" />
            <Typography variant="caption">Gemini canlı görüntüyü analiz ediyor...</Typography>
          </Box>
        )}
      </Box>

      {/* Quick Prompts */}
      <Box sx={{ display: 'flex', gap: 0.8, overflowX: 'auto', pb: 1 }}>
        {quickQuestions.map((q, i) => (
          <Button
            key={i}
            size="small"
            onClick={() => handleSend(q)}
            sx={{
              fontSize: '11px',
              color: '#94a3b8',
              backgroundColor: '#1e293b',
              whiteSpace: 'nowrap',
              textTransform: 'none',
              borderRadius: '12px',
              px: 1.2,
              py: 0.3,
              '&:hover': { backgroundColor: '#334155', color: '#fff' }
            }}
          >
            {q}
          </Button>
        ))}
      </Box>

      {/* Input Field */}
      <Box sx={{ display: 'flex', gap: 1, pt: 1, borderTop: '1px solid #1e293b' }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Kamera hakkında soru sor veya yönlendir..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
          sx={{
            '& .MuiOutlinedInput-root': {
              backgroundColor: '#020617',
              color: '#fff',
              fontSize: '13px',
              '& fieldset': { borderColor: '#1e293b' },
              '&:hover fieldset': { borderColor: '#38bdf8' },
            }
          }}
        />
        <IconButton
          onClick={() => handleSend()}
          disabled={loading || !input.trim()}
          sx={{ backgroundColor: '#0284c7', color: '#fff', '&:hover': { backgroundColor: '#0369a1' } }}
        >
          <Send size={16} />
        </IconButton>
      </Box>
    </Paper>
  );
}
