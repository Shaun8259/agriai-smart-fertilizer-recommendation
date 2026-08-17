import React from 'react';
import { Sprout, Compass, Sliders, History, UserCheck, LogIn, Globe } from 'lucide-react';
import { getTranslation } from '../data/i18n';

export default function Navbar({ activeTab, setActiveTab, user, onOpenAuth, lang = 'en', onToggleLang }) {
  return (
    <header className="navbar">
      <div className="nav-inner">
        <a href="#home" className="brand-logo" onClick={() => setActiveTab('beginner')}>
          <Sprout size={28} className="text-emerald-400" color="#10b981" />
          <span>{getTranslation(lang, 'appTitle')}</span>
          <span className="brand-badge">v2.0 MVP</span>
        </a>

        <nav className="nav-tabs">
          <button
            className={`nav-btn ${activeTab === 'beginner' ? 'active' : ''}`}
            onClick={() => setActiveTab('beginner')}
          >
            <Compass size={16} />
            <span>{getTranslation(lang, 'nav.beginner')}</span>
          </button>

          <button
            className={`nav-btn ${activeTab === 'workspace' ? 'active' : ''}`}
            onClick={() => setActiveTab('workspace')}
          >
            <Sliders size={16} />
            <span>{getTranslation(lang, 'nav.workspace')}</span>
          </button>

          <button
            className={`nav-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <History size={16} />
            <span>{getTranslation(lang, 'nav.history')}</span>
          </button>
        </nav>

        <div className="nav-auth" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {/* Language / Pictorial Mode Toggle */}
          <button
            className="btn btn-secondary"
            style={{ padding: '0.4rem 0.75rem', fontSize: '0.825rem', background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}
            onClick={onToggleLang}
            title="Switch Language / चित्र मोड"
          >
            <Globe size={16} color="#34d399" />
            <span>{lang === 'en' ? 'English' : 'हिंदी / Pictorial'}</span>
          </button>

          {user ? (
            <button className={`btn btn-secondary ${activeTab === 'login' ? 'active' : ''}`} onClick={() => setActiveTab('login')}>
              <UserCheck size={16} color="#10b981" />
              <span>{user.name || user.email || 'Farmer Account'}</span>
            </button>
          ) : (
            <button className={`btn ${activeTab === 'login' ? 'btn-primary active' : 'btn-primary'}`} onClick={() => setActiveTab('login')}>
              <LogIn size={16} />
              <span>{getTranslation(lang, 'nav.login')}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
