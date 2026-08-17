import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DisclaimerBanner from './components/DisclaimerBanner';
import BeginnerWizard from './components/BeginnerWizard';
import IntermediateWorkspace from './components/IntermediateWorkspace';
import SessionHistory from './components/SessionHistory';
import LoginPage from './components/LoginPage';
import AuthModal from './components/AuthModal';
import FeedbackModal from './components/FeedbackModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('beginner');
  const [lang, setLang] = useState('en'); // 'en' | 'hi' (Pictorial Mode)

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('cropwise_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [historyList, setHistoryList] = useState(() => {
    const saved = localStorage.getItem('cropwise_sessions');
    return saved ? JSON.parse(saved) : [
      {
        id: 101,
        cropId: 'rice',
        cropName: 'Rice (Oryza sativa)',
        cropIcon: '🌾',
        hasSoilTest: false,
        matchPercent: 78,
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString()
      }
    ];
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [feedbackSession, setFeedbackSession] = useState(null);

  // Sync session storage
  useEffect(() => {
    localStorage.setItem('cropwise_sessions', JSON.stringify(historyList));
  }, [historyList]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('cropwise_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('cropwise_user');
    }
  }, [user]);

  // Session Handlers
  const handleSaveSession = (newSession) => {
    setHistoryList((prev) => [newSession, ...prev]);
    setFeedbackSession(newSession);
  };

  const handleDeleteSession = (id) => {
    setHistoryList((prev) => prev.filter((s) => s.id !== id));
  };

  const handleLoadSession = (session) => {
    setActiveTab('workspace');
  };

  // Feedback Submission
  const handleSubmitFeedback = (feedbackData) => {
    const savedFeedback = JSON.parse(localStorage.getItem('cropwise_feedback') || '[]');
    localStorage.setItem('cropwise_feedback', JSON.stringify([feedbackData, ...savedFeedback]));
  };

  return (
    <div className="app-container">
      {/* Top Sticky Glass Navigation & Disclaimer */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onOpenAuth={() => setActiveTab('login')}
        lang={lang}
        onToggleLang={() => setLang(lang === 'en' ? 'hi' : 'en')}
      />
      <DisclaimerBanner lang={lang} />

      {/* Main View Area */}
      <main className="main-content">
        {activeTab === 'beginner' && (
          <BeginnerWizard
            onSaveSession={handleSaveSession}
            onOpenFeedback={() => setIsFeedbackModalOpen(true)}
            lang={lang}
          />
        )}

        {activeTab === 'workspace' && (
          <IntermediateWorkspace
            onSaveSession={handleSaveSession}
            onOpenFeedback={() => setIsFeedbackModalOpen(true)}
            lang={lang}
          />
        )}

        {activeTab === 'history' && (
          <SessionHistory
            historyList={historyList}
            onLoadSession={handleLoadSession}
            onDeleteSession={handleDeleteSession}
          />
        )}

        {activeTab === 'login' && (
          <LoginPage
            user={user}
            onLogin={(userData) => { setUser(userData); setActiveTab('beginner'); }}
            onLogout={() => setUser(null)}
            onNavigateBeginner={() => setActiveTab('beginner')}
          />
        )}
      </main>

      {/* Auth Modal (for popup triggers) */}
      {isAuthModalOpen && (
        <AuthModal
          user={user}
          onClose={() => setIsAuthModalOpen(false)}
          onLogin={(userData) => setUser(userData)}
          onLogout={() => setUser(null)}
        />
      )}

      {/* Outcome Feedback Modal */}
      {isFeedbackModalOpen && (
        <FeedbackModal
          sessionData={feedbackSession}
          onClose={() => setIsFeedbackModalOpen(false)}
          onSubmitFeedback={handleSubmitFeedback}
        />
      )}

      {/* Footer */}
      <footer style={{ background: '#0f172a', color: '#94a3b8', padding: '2rem 1.5rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: 'auto' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', fontSize: '0.825rem', lineHeight: 1.6 }}>
          <strong style={{ color: '#10b981', display: 'block', marginBottom: '0.4rem', fontSize: '0.9rem' }}>
            Engineering Principle
          </strong>
          "The AI should assist agricultural decision-making rather than pretend that a photograph alone can replace soil testing or professional agronomic judgment."
        </div>
      </footer>
    </div>
  );
}
