import React, { useState } from 'react';
import { X, ThumbsUp, HelpCircle, XCircle, Send, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function FeedbackModal({ sessionData, onClose, onSubmitFeedback }) {
  const [outcome, setOutcome] = useState(null); // 'helped' | 'no_change' | 'did_not_apply'
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!outcome) return;

    onSubmitFeedback({
      sessionId: sessionData?.id || Date.now(),
      outcome,
      notes,
      timestamp: new Date().toISOString()
    });

    setSubmitted(true);
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });

    setTimeout(() => {
      onClose();
    }, 1800);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.35rem' }}>Recommendation Outcome Feedback</h2>
          <button className="btn btn-secondary" style={{ padding: '0.4rem 0.6rem' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <CheckCircle2 size={56} color="#10b981" style={{ margin: '0 auto 1rem auto' }} />
            <h3 style={{ color: '#047857', marginBottom: '0.5rem' }}>Thank You for Your Feedback!</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              Your response fuels the continuous agronomic validation loop for future recommendations.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p style={{ fontSize: '0.95rem', color: '#334155', marginBottom: '1rem' }}>
              Did you apply the recommended fertilizer strategy for <strong>{sessionData?.cropName || 'your field'}</strong>?
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <button
                type="button"
                className={`btn ${outcome === 'helped' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ justifyContent: 'flex-start', padding: '0.85rem 1.1rem' }}
                onClick={() => setOutcome('helped')}
              >
                <ThumbsUp size={20} color={outcome === 'helped' ? 'white' : '#10b981'} />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: '600' }}>Applied & Helped</div>
                  <div style={{ fontSize: '0.775rem', opacity: 0.85 }}>Yield/health improved noticeably after application</div>
                </div>
              </button>

              <button
                type="button"
                className={`btn ${outcome === 'no_change' ? 'btn-amber' : 'btn-secondary'}`}
                style={{ justifyContent: 'flex-start', padding: '0.85rem 1.1rem' }}
                onClick={() => setOutcome('no_change')}
              >
                <HelpCircle size={20} color={outcome === 'no_change' ? 'white' : '#d97706'} />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: '600' }}>Applied & No Change</div>
                  <div style={{ fontSize: '0.775rem', opacity: 0.85 }}>Symptom persisted; soil test may be required</div>
                </div>
              </button>

              <button
                type="button"
                className={`btn ${outcome === 'did_not_apply' ? 'btn-secondary' : 'btn-secondary'}`}
                style={{
                  justify: 'flex-start',
                  padding: '0.85rem 1.1rem',
                  border: outcome === 'did_not_apply' ? '2px solid #64748b' : undefined,
                  background: outcome === 'did_not_apply' ? '#f1f5f9' : undefined
                }}
                onClick={() => setOutcome('did_not_apply')}
              >
                <XCircle size={20} color="#64748b" />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: '600', color: '#334155' }}>Didn't Apply</div>
                  <div style={{ fontSize: '0.775rem', color: '#64748b' }}>Chose alternative strategy or deferred</div>
                </div>
              </button>
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Field Notes / Observations (Optional)</label>
              <textarea
                className="form-input"
                rows={3}
                placeholder="E.g., Applied Urea on 12th Aug, leaves turned dark green within 5 days..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={!outcome}>
                <Send size={16} />
                <span>Submit Outcome</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
