import { useState, useCallback, useRef } from 'react';
import { initGemini, isGeminiInitialized } from './services/gemini';
import { CouncilSession } from './agents/council';
import ContentForm from './components/ContentForm';
import CouncilPanel from './components/CouncilPanel';
import OutputPanel from './components/OutputPanel';
import ApiKeyModal from './components/ApiKeyModal';
import { Settings, Zap, Github, Key } from 'lucide-react';

function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [showKeyModal, setShowKeyModal] = useState(!localStorage.getItem('gemini_api_key'));
  const [isRunning, setIsRunning] = useState(false);
  const [sessionData, setSessionData] = useState(null);
  const sessionRef = useRef(null);
  const lastFormData = useRef(null);

  const handleSaveKey = useCallback((key) => {
    localStorage.setItem('gemini_api_key', key);
    setApiKey(key);
    initGemini(key);
  }, []);

  const handleSubmit = useCallback(async ({ topic, platform, tone }) => {
    if (!apiKey) {
      setShowKeyModal(true);
      return;
    }

    if (!isGeminiInitialized()) {
      initGemini(apiKey);
    }

    lastFormData.current = { topic, platform, tone };
    setIsRunning(true);
    setSessionData({ messages: [], phase: 'analyzing', finalContent: '', viralScore: 0 });

    const session = new CouncilSession((data) => {
      setSessionData({ ...data });
    });
    sessionRef.current = session;

    await session.run(topic, platform, tone);
    setIsRunning(false);
  }, [apiKey]);

  const handleRegenerate = useCallback(() => {
    if (lastFormData.current) {
      handleSubmit(lastFormData.current);
    }
  }, [handleSubmit]);

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <div className="logo-icon">
              <Zap size={24} />
            </div>
            <div className="logo-text">
              <h1>ViralMind</h1>
              <span className="logo-subtitle">AI Content Council</span>
            </div>
          </div>

          <div className="header-actions">
            <button
              id="api-key-btn"
              className={`header-btn ${apiKey ? 'has-key' : 'no-key'}`}
              onClick={() => setShowKeyModal(true)}
              title="Cấu hình API Key"
            >
              <Key size={18} />
              <span>{apiKey ? 'API Key ✓' : 'Nhập API Key'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        <div className="app-layout">
          {/* Left Panel - Input */}
          <aside className="sidebar">
            <div className="sidebar-header">
              <h2>
                <Settings size={20} />
                Thiết lập Content
              </h2>
              <p>Hội đồng 5 AI chuyên gia sẽ phối hợp tạo content viral cho bạn</p>
            </div>
            <ContentForm onSubmit={handleSubmit} isRunning={isRunning} />
          </aside>

          {/* Right Panel - Council & Output */}
          <section className="main-content">
            <CouncilPanel sessionData={sessionData} />

            {sessionData?.finalContent && (
              <OutputPanel
                content={sessionData.finalContent}
                viralScore={sessionData.viralScore}
                onRegenerate={handleRegenerate}
                isRunning={isRunning}
              />
            )}
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>Powered by Google Gemini 2.5 Flash • Multi-Agent Council System</p>
      </footer>

      {/* API Key Modal */}
      <ApiKeyModal
        isOpen={showKeyModal}
        onClose={() => setShowKeyModal(false)}
        onSave={handleSaveKey}
        currentKey={apiKey}
      />
    </div>
  );
}

export default App;
