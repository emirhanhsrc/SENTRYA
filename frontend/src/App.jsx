import React, { useState } from 'react';
import Navbar from './components/Navbar';
import LiveView from './views/LiveView';
import AiAssistantView from './views/AiAssistantView';
import RecordingsView from './views/RecordingsView';

export default function App() {
  const [currentTab, setCurrentTab] = useState('live');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-white">
      <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />
      <div className="flex-1">
        {currentTab === 'live' && <LiveView />}
        {currentTab === 'ai' && <AiAssistantView />}
        {currentTab === 'recordings' && <RecordingsView />}
      </div>
    </div>
  );
}
