import React, { useState } from 'react';
import {
  Sprout,
  Mail,
  Lock,
  Phone,
  User,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  KeyRound,
  UserPlus,
  LogIn,
  MapPin,
  Sparkles
} from 'lucide-react';

export default function LoginPage({ user, onLogin, onLogout, onNavigateBeginner }) {
  const [isRegister, setIsRegister] = useState(false);
  const [loginMethod, setLoginMethod] = useState('phone'); // 'phone' | 'email'

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [stateRegion, setStateRegion] = useState('Punjab');

  // OTP State
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (loginMethod === 'phone' && !phone) return;
    if (loginMethod === 'email' && !email) return;
    setOtpSent(true);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const userData = {
      name: name || (loginMethod === 'phone' ? `Farmer ${phone.slice(-4)}` : email.split('@')[0]),
      email: email || `${phone}@cropwise.farmer`,
      phone: phone || '+91 98765 43210',
      stateRegion,
      isLoggedIn: true,
      loginTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    onLogin(userData);
  };

  if (user) {
    return (
      <div style={{ maxWidth: '680px', margin: '1rem auto' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <div style={{ background: '#ecfdf5', width: '72px', height: '72px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto', border: '3px solid #6ee7b7' }}>
            <ShieldCheck size={40} color="#059669" />
          </div>

          <span className="brand-badge" style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', marginBottom: '0.5rem', display: 'inline-block' }}>
            VERIFIED FARMER ACCOUNT
          </span>

          <h2 style={{ fontSize: '1.6rem', color: '#064e3b', marginBottom: '0.25rem' }}>
            Welcome back, {user.name}!
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
            Logged in via {user.email} • Region: <strong>{user.stateRegion}</strong>
          </p>

          <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '14px', marginBottom: '1.75rem', border: '1px solid #e2e8f0', textAlign: 'left' }}>
            <h4 style={{ fontSize: '0.9rem', color: '#334155', marginBottom: '0.75rem' }}>Active Farmer Profile:</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem', color: '#475569' }}>
              <div>👤 <strong>Farmer Name:</strong> {user.name}</div>
              <div>📱 <strong>Mobile:</strong> {user.phone}</div>
              <div>📍 <strong>Location:</strong> {user.stateRegion}</div>
              <div>⚡ <strong>Session Active:</strong> {user.loginTime}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button className="btn btn-primary" style={{ padding: '0.8rem 1.4rem' }} onClick={onNavigateBeginner}>
              <span>Start Field Advisory Triage</span>
              <ArrowRight size={18} />
            </button>
            <button className="btn btn-secondary" onClick={onLogout}>
              Sign Out of Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '480px', margin: '1rem auto' }}>
      <div className="card" style={{ padding: '2rem' }}>
        {/* Header Branding */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ background: '#d1fae5', width: '56px', height: '56px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem auto' }}>
            <Sprout size={32} color="#059669" />
          </div>
          <h2 style={{ fontSize: '1.5rem', color: '#0f172a' }}>
            {isRegister ? 'Create Farmer Account' : 'Farmer Sign In'}
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '0.2rem' }}>
            {isRegister ? 'Join CropWise AI to save field reports & recommendations' : 'Access your saved soil tests & field strategy snapshots'}
          </p>
        </div>

        {/* Login Method Tabs (Phone OTP vs Email) */}
        <div style={{ display: 'flex', background: '#f1f5f9', padding: '0.25rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
          <button
            type="button"
            className={`btn ${loginMethod === 'phone' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1, padding: '0.45rem', fontSize: '0.85rem', border: 'none' }}
            onClick={() => { setLoginMethod('phone'); setOtpSent(false); }}
          >
            <Phone size={16} />
            <span>Mobile OTP</span>
          </button>
          <button
            type="button"
            className={`btn ${loginMethod === 'email' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1, padding: '0.45rem', fontSize: '0.85rem', border: 'none' }}
            onClick={() => { setLoginMethod('email'); setOtpSent(false); }}
          >
            <Mail size={16} />
            <span>Email & Password</span>
          </button>
        </div>

        {/* Phone OTP Login Flow */}
        {loginMethod === 'phone' && (
          <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}>
            {isRegister && (
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Full Name / किसान का नाम</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '2.4rem' }}
                    placeholder="E.g. Ramesh Kumar"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">Mobile Number / मोबाइल नंबर</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>+91</span>
                <input
                  type="tel"
                  maxLength="10"
                  className="form-input"
                  style={{ paddingLeft: '3.2rem' }}
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  disabled={otpSent}
                  required
                />
              </div>
            </div>

            {otpSent && (
              <div className="form-group" style={{ marginBottom: '1.25rem', background: '#ecfdf5', padding: '1rem', borderRadius: '12px', border: '1px solid #a7f3d0' }}>
                <label className="form-label" style={{ color: '#047857' }}>Enter 4-Digit OTP Code (Sent to +91 {phone})</label>
                <div style={{ position: 'relative' }}>
                  <KeyRound size={18} color="#059669" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    maxLength="4"
                    className="form-input"
                    style={{ paddingLeft: '2.4rem', fontSize: '1.2rem', letterSpacing: '0.4em', fontWeight: '800', textAlign: 'center' }}
                    placeholder="1234"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                  />
                </div>
                <div style={{ fontSize: '0.75rem', color: '#059669', marginTop: '0.35rem', textAlign: 'center' }}>
                  Demo OTP: Enter any 4 digits (e.g. 1234)
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.8rem', fontSize: '1rem', marginBottom: '1.25rem' }}>
              {otpSent ? (
                <>
                  <CheckCircle size={18} />
                  <span>Verify OTP & Sign In</span>
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  <span>Get 4-Digit OTP Code</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Email & Password Login Flow */}
        {loginMethod === 'email' && (
          <form onSubmit={handleVerifyOtp}>
            {isRegister && (
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '2.4rem' }}
                    placeholder="Farmer Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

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

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.8rem', fontSize: '1rem', marginBottom: '1.25rem' }}>
              {isRegister ? <UserPlus size={18} /> : <LogIn size={18} />}
              <span>{isRegister ? 'Create Farmer Account' : 'Sign In'}</span>
            </button>
          </form>
        )}

        {/* Toggle Register / Login */}
        <div style={{ textAlign: 'center', fontSize: '0.875rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
          <button
            type="button"
            style={{ background: 'none', border: 'none', color: '#059669', cursor: 'pointer', fontWeight: '700' }}
            onClick={() => { setIsRegister(!isRegister); setOtpSent(false); }}
          >
            {isRegister ? 'Already have an account? Sign In' : 'New farmer? Create a free account'}
          </button>
        </div>
      </div>
    </div>
  );
}
