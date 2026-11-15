import React from 'react';
import VoiceAssistant from '../components/VoiceAssistant';

export default function AiAssistantView() {
  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-100 tracking-tight">
          Gemini Multimodal Akıllı Asistan
        </h2>
        <p className="text-xs text-slate-400">
          Kamera görüntüsünü doğrudan analiz eder, sorularınızı Türkçe yanıtlar ve motor/akıllı ev komutlarını yerine getirir.
        </p>
      </div>
      <VoiceAssistant />
    </div>
  );
}
