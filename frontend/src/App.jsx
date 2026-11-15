import React, { useState } from 'react';
import { ThemeProvider, createTheme, CssBaseline, Box } from '@mui/material';
import Navbar from './components/Navbar';
import LiveView from './views/LiveView';
import AiAssistantView from './views/AiAssistantView';
import RecordingsView from './views/RecordingsView';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: '#080c14', paper: '#0f172a' },
    primary: { main: '#0284c7' },
    secondary: { main: '#38bdf8' },
    text: { primary: '#f8fafc', secondary: '#94a3b8' }
  },
  typography: { fontFamily: '"Inter", -apple-system, sans-serif' }
});

export default function App() {
  const [currentTab, setCurrentTab] = useState('live');

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', backgroundColor: '#080c14' }}>
        <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />
        {currentTab === 'live' && <LiveView />}
        {currentTab === 'ai' && <AiAssistantView />}
        {currentTab === 'recordings' && <RecordingsView />}
      </Box>
    </ThemeProvider>
  );
}
