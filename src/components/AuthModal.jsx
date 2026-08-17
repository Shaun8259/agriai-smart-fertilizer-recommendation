import React, { useState } from 'react';
import { X, Lock, Mail, UserPlus, LogIn, ShieldCheck } from 'lucide-react';

export default function AuthModal({ user, onClose, onLogin, onLogout }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;

    onLogin({
      email,
      name: email.split('@')[0],
      isLoggedIn: true
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={20} className="text-emerald-600" color="#059669" />
            <span>{user ? 'Farmer Account' : isRegister ? 'Register Account' : 'Sign In'}</span>
          </h2>
          <button className="btn btn-secondary" style={{ padding: '0.35rem 0.55rem' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {user ? (
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <ShieldCheck size={48} color="#10b981" style={{ margin: '0 auto 0.75rem auto' }} />
            <h3 style={{ marginBottom: '0.25rem' }}>Active Session</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Logged in as <strong>{user.email}</strong>
            </p>

            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => { onLogout(); onClose(); }}>
              Sign Out of Session
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="email"
                  className="form-input"
                  style={{ paddingLeft: '2.4rem' }}
                  placeholder="farmer@agri.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="password"
                  className="form-input"
                  style={{ paddingLeft: '2.4rem' }}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>
              {isRegister ? <UserPlus size={16} /> : <LogIn size={16} />}
              <span>{isRegister ? 'Create Account' : 'Sign In'}</span>
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.85rem' }}>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: '#059669', cursor: 'pointer', fontWeight: '600' }}
                onClick={() => setIsRegister(!isRegister)}
              >
                {isRegister ? 'Already have an account? Sign In' : 'New farmer? Create an account'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
