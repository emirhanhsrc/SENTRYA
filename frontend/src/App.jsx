import React, { useState } from 'react';
import Navbar from './components/Navbar';
import LiveView from './views/LiveView';
import AiAssistantView from './views/AiAssistantView';
import RecordingsView from './views/RecordingsView';

export default function App() {
  const [currentTab, setCurrentTab] = useState('live');

  return (
    <div className="app-container">
      <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />
      <div style={{ flex: 1 }}>
        {currentTab === 'live' && <LiveView />}
        {currentTab === 'ai' && <AiAssistantView />}
        {currentTab === 'recordings' && <RecordingsView />}
      </div>
    </div>
  );
}
