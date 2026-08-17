import React from 'react';
import { History, ArrowRight, Trash2, Calendar, FileSpreadsheet } from 'lucide-react';

export default function SessionHistory({ historyList, onLoadSession, onDeleteSession }) {
  if (!historyList || historyList.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
        <History size={48} color="#cbd5e1" style={{ margin: '0 auto 1rem auto' }} />
        <h3 style={{ color: '#475569', marginBottom: '0.5rem' }}>No Saved Sessions Yet</h3>
        <p style={{ color: '#64748b', fontSize: '0.9rem', maxWidth: '440px', margin: '0 auto' }}>
          Complete a Beginner triage or Intermediate field analysis to save session snapshots and resume anytime.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h2>Saved Field Sessions</h2>
        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
          {historyList.length} session{historyList.length > 1 ? 's' : ''} stored locally
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {historyList.map((session) => (
          <div key={session.id} className="card" style={{ margin: 0, padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                  <span style={{ fontSize: '1.25rem' }}>{session.cropIcon || '🌱'}</span>
                  <h3 style={{ fontSize: '1.15rem' }}>{session.cropName || 'Field Advisory'}</h3>
                  <span className={`source-badge ${session.hasSoilTest ? 'soil' : 'estimate'}`}>
                    {session.hasSoilTest ? 'Soil Test Verified' : 'AI Estimate Derived'}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', fontSize: '0.825rem', color: '#64748b' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Calendar size={14} />
                    {new Date(session.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span>Match Score: <strong style={{ color: '#059669' }}>{session.matchPercent}%</strong></span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '0.45rem 0.65rem', color: '#dc2626' }}
                  onClick={() => onDeleteSession(session.id)}
                  title="Delete Session"
                >
                  <Trash2 size={16} />
                </button>

                <button
                  className="btn btn-primary"
                  style={{ padding: '0.45rem 0.9rem' }}
                  onClick={() => onLoadSession(session)}
                >
                  <span>Resume Session</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
