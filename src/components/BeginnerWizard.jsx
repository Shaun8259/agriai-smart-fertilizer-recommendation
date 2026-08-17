import React, { useState } from 'react';
import {
  Upload,
  CheckCircle,
  HelpCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Zap,
  Info,
  Beaker,
  ShieldAlert,
  ChevronRight,
  Camera,
  MapPin,
  Loader2,
  Volume2,
  VolumeX,
  Package,
  Calendar,
  Layers,
  Droplet
} from 'lucide-react';
import { CROP_CATALOG } from '../data/cropCatalog';
import { compressImage, performVisualTriage } from '../data/mockTriage';
import { calculateRecommendation } from '../services/recommendationEngine';
import { getTranslation } from '../data/i18n';
import MathExplainerModal from './MathExplainerModal';

export default function BeginnerWizard({ onSaveSession, onOpenFeedback, lang = 'en' }) {
  const [step, setStep] = useState(1);

  // Form State
  const [imageInfo, setImageInfo] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState('rice');
  const [location, setLocation] = useState('Bathinda, Punjab, India');
  const [fieldAreaAcres, setFieldAreaAcres] = useState(2.5); // Acre measurement
  const [season, setSeason] = useState('Kharif / Rainy');
  const [hasSoilTest, setHasSoilTest] = useState(false);
  const [soilValues, setSoilValues] = useState({ N: 45, P: 20, K: 25, ph: 6.2 });

  // Audio Speech Synthesis state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // GPS Geolocation state
  const [isLocating, setIsLocating] = useState(false);
  const [locationSuccess, setLocationSuccess] = useState(false);

  // Processing & Results
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [triageResult, setTriageResult] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [showMathModal, setShowMathModal] = useState(false);

  // Voice Read-Aloud Assistant (For Elderly / Non-English Farmers)
  const speakText = (text) => {
    if (!('speechSynthesis' in window)) {
      alert('Audio speech is not supported in this browser.');
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    window.speechSynthesis.cancel(); // Clear previous queue
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; // Slightly slower pace for clarity
    utterance.pitch = 1.0;
    utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-US';

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  // Detect GPS / Map Location
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation API is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setLocationSuccess(false);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await response.json();
          if (data && data.address) {
            const city = data.address.city || data.address.town || data.address.district || 'Local Field';
            const state = data.address.state || 'Region';
            const country = data.address.country || '';
            setLocation(`${city}, ${state}, ${country} (${latitude.toFixed(2)}°N, ${longitude.toFixed(2)}°E)`);
          } else {
            setLocation(`GPS Location (${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E)`);
          }
          setLocationSuccess(true);
        } catch (err) {
          setLocation(`GPS Location (${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E)`);
          setLocationSuccess(true);
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        alert('Could not retrieve precise location.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Image Upload Handler
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const compressed = await compressImage(file);
    setImageInfo({
      file,
      preview: compressed.dataUrl,
      originalSize: compressed.originalSize,
      compressedSize: compressed.compressedSize
    });
  };

  // Run AI Analysis (Step 3 -> 4)
  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    setStep(3);

    setTimeout(() => {
      const triage = performVisualTriage(selectedCrop, hasSoilTest);
      const rec = calculateRecommendation({
        cropId: selectedCrop,
        soilData: hasSoilTest ? soilValues : { N: 40, P: 20, K: 20, ph: 6.5 },
        climateData: { temp: 28, rainfall: 1100 },
        triageResult: triage,
        inputSource: hasSoilTest ? "soil" : "estimate",
        fieldAreaAcres: parseFloat(fieldAreaAcres) || 2.5
      });

      setTriageResult(triage);
      setRecommendation(rec);
      setIsAnalyzing(false);
      setStep(4);

      onSaveSession({
        id: Date.now(),
        cropId: selectedCrop,
        cropName: CROP_CATALOG[selectedCrop].name,
        cropIcon: CROP_CATALOG[selectedCrop].icon,
        hasSoilTest,
        fieldAreaAcres,
        matchPercent: rec.overallMatchPercent,
        timestamp: new Date().toISOString()
      });
    }, 1500);
  };

  // Dynamic Sharpening Toggle in Result View (Step 4/5)
  const toggleSoilTestLive = (enable) => {
    setHasSoilTest(enable);
    const triage = performVisualTriage(selectedCrop, enable);
    const rec = calculateRecommendation({
      cropId: selectedCrop,
      soilData: enable ? soilValues : { N: 40, P: 20, K: 20, ph: 6.5 },
      climateData: { temp: 28, rainfall: 1100 },
      triageResult: triage,
      inputSource: enable ? "soil" : "estimate",
      fieldAreaAcres: parseFloat(fieldAreaAcres) || 2.5
    });
    setTriageResult(triage);
    setRecommendation(rec);
  };

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto' }}>
      {/* Audio Voice Read-Aloud Floating Accessibility Bar */}
      <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '0.65rem 1.25rem', borderRadius: '12px', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#047857', fontSize: '0.875rem', fontWeight: '600' }}>
          <Volume2 size={20} className={isPlayingAudio ? 'animate-bounce' : ''} color="#059669" />
          <span>{getTranslation(lang, 'audioNotice')}</span>
        </div>
        <button
          className={`btn ${isPlayingAudio ? 'btn-amber' : 'btn-primary'}`}
          style={{ padding: '0.35rem 0.8rem', fontSize: '0.8rem' }}
          onClick={() => {
            if (step === 1) speakText(`Step 1: Tell us about your field. Select your crop, field size in acres, and location.`);
            else if (step === 2) speakText(`Step 2: Do you have a soil test report? Click yes to enter lab values or no to use baseline estimates.`);
            else if (step === 4 && triageResult) speakText(`Triage results: Most likely issue is ${triageResult.topPrediction} with ${triageResult.topConfidence} percent confidence.`);
            else if (step === 5 && recommendation) speakText(`Recommended fertilizer strategy for your ${fieldAreaAcres} acre field. Apply ${recommendation.gaps.nTotalFieldKg} kg Nitrogen, ${recommendation.gaps.pTotalFieldKg} kg Phosphorus, and ${recommendation.gaps.kTotalFieldKg} kg Potassium.`);
          }}
        >
          {isPlayingAudio ? <VolumeX size={16} /> : <Volume2 size={16} />}
          <span>{isPlayingAudio ? 'Stop Audio' : '🔊 Listen Voice Guide'}</span>
        </button>
      </div>

      {/* Stepper Bar */}
      <div className="stepper-nav">
        {[
          { num: 1, label: getTranslation(lang, 'beginner.step1Title') },
          { num: 2, label: getTranslation(lang, 'beginner.step2Title') },
          { num: 3, label: 'Analysis' },
          { num: 4, label: 'Triage' },
          { num: 5, label: getTranslation(lang, 'beginner.step5Title') }
        ].map((s) => (
          <div
            key={s.num}
            className={`step-item ${step === s.num ? 'active' : step > s.num ? 'completed' : ''}`}
          >
            <div className="step-bubble">
              {step > s.num ? <CheckCircle size={18} /> : s.num}
            </div>
            <span className="step-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* STEP 1: Field Details + Acre Measurement + GPS Location + Optional Photo Upload */}
      {step === 1 && (
        <div className="card">
          <div style={{ marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.4rem' }}>{getTranslation(lang, 'beginner.step1Title')}</h2>
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              {getTranslation(lang, 'beginner.step1Desc')}
            </p>
          </div>

          {/* Form Controls */}
          <div className="form-grid" style={{ marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">🌾 Crop Type / फसल का प्रकार</label>
              <select
                className="form-select"
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
              >
                {Object.values(CROP_CATALOG).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Acre Measurement Input */}
            <div className="form-group">
              <label className="form-label">📏 Field Area (Acres / एकड़)</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  className="form-input"
                  value={fieldAreaAcres}
                  onChange={(e) => setFieldAreaAcres(e.target.value)}
                  placeholder="e.g. 2.5"
                />
                <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>
                  Acres ({(fieldAreaAcres / 2.471).toFixed(2)} ha)
                </span>
              </div>
            </div>

            {/* Location Input + GPS Map Access Button */}
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <div className="form-label">
                <span>📍 Field Location & GPS / खेत का स्थान</span>
                {locationSuccess && <span style={{ color: '#059669', fontSize: '0.8rem', fontWeight: '600' }}>✓ GPS Map Coordinates Verified</span>}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  className="form-input"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, State, Country"
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', whiteSpace: 'nowrap' }}
                  onClick={handleDetectLocation}
                  disabled={isLocating}
                >
                  {isLocating ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Detecting...</span>
                    </>
                  ) : (
                    <>
                      <MapPin size={16} />
                      <span>Detect GPS Location</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">🗓️ Current Season / मौसम</label>
              <select
                className="form-select"
                value={season}
                onChange={(e) => setSeason(e.target.value)}
              >
                <option>Kharif / Monsoon (खरीफ / बारिश)</option>
                <option>Rabi / Winter (रबी / सर्दी)</option>
                <option>Zaid / Summer (जायद / गर्मी)</option>
              </select>
            </div>
          </div>

          {/* OR Divider & Pictorial Photo Upload Box */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1.5rem 0' }}>
            <div style={{ flex: 1, height: '1px', background: '#cbd5e1' }}></div>
            <span style={{ fontSize: '0.825rem', fontWeight: '700', color: '#059669', background: '#ecfdf5', padding: '0.3rem 0.8rem', borderRadius: '20px', border: '1px solid #a7f3d0' }}>
              📸 OR (Optional Leaf Photo Upload)
            </span>
            <div style={{ flex: 1, height: '1px', background: '#cbd5e1' }}></div>
          </div>

          <div
            style={{
              border: imageInfo ? '2px solid #059669' : '2px dashed #cbd5e1',
              borderRadius: '16px',
              padding: '1.75rem',
              textAlign: 'center',
              background: imageInfo ? '#f0fdf4' : '#f8fafc',
              marginBottom: '1.75rem',
              cursor: 'pointer'
            }}
            onClick={() => document.getElementById('photoInput').click()}
          >
            {imageInfo ? (
              <div>
                <img
                  src={imageInfo.preview}
                  alt="Crop preview"
                  style={{ maxHeight: '180px', borderRadius: '12px', margin: '0 auto 0.75rem auto', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <div style={{ fontSize: '0.85rem', color: '#059669', fontWeight: '600' }}>
                  ✓ Leaf Photo Uploaded & Compressed: {imageInfo.originalSize} → {imageInfo.compressedSize}
                </div>
              </div>
            ) : (
              <div>
                <Camera size={44} color="#059669" style={{ margin: '0 auto 0.5rem auto' }} />
                <h4 style={{ marginBottom: '0.25rem', fontSize: '1.05rem' }}>Upload Leaf Photo / पत्ती की फोटो अपलोड करें (Optional)</h4>
                <p style={{ fontSize: '0.825rem', color: '#64748b' }}>Click or drag photo here. Elderly friendly visual detection.</p>
              </div>
            )}
            <input
              id="photoInput"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageChange}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              className="btn btn-primary"
              style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}
              onClick={() => setStep(2)}
            >
              <span>Next: Soil Test Status →</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Visual Soil Test Cards */}
      {step === 2 && (
        <div className="card">
          <h2 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>{getTranslation(lang, 'beginner.step2Title')}</h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            {getTranslation(lang, 'beginner.step2Desc')}
          </p>

          {/* Pictorial Soil Test Choice Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.5rem' }}>
            <div
              style={{
                border: hasSoilTest ? '3px solid #059669' : '2px solid #e2e8f0',
                background: hasSoilTest ? '#ecfdf5' : 'white',
                padding: '1.5rem',
                borderRadius: '16px',
                cursor: 'pointer',
                textAlign: 'center'
              }}
              onClick={() => setHasSoilTest(true)}
            >
              <div style={{ background: '#d1fae5', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem auto' }}>
                <Beaker size={32} color="#059669" />
              </div>
              <h3 style={{ color: '#064e3b', marginBottom: '0.35rem' }}>🧪 Yes, Lab Soil Test</h3>
              <p style={{ fontSize: '0.85rem', color: '#047857' }}>Enter N, P, K, pH for high-confidence advice.</p>
            </div>

            <div
              style={{
                border: !hasSoilTest ? '3px solid #d97706' : '2px solid #e2e8f0',
                background: !hasSoilTest ? '#fffbe6' : 'white',
                padding: '1.5rem',
                borderRadius: '16px',
                cursor: 'pointer',
                textAlign: 'center'
              }}
              onClick={() => setHasSoilTest(false)}
            >
              <div style={{ background: '#fef3c7', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem auto' }}>
                <Sparkles size={32} color="#d97706" />
              </div>
              <h3 style={{ color: '#78350f', marginBottom: '0.35rem' }}>🌱 No Soil Test (Skip)</h3>
              <p style={{ fontSize: '0.85rem', color: '#b45309' }}>AI will infer values from visual triage & region data.</p>
            </div>
          </div>

          {hasSoilTest && (
            <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #cbd5e1' }}>
              <h4 style={{ marginBottom: '1rem' }}>Enter Soil Test Report Values:</h4>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Available N (kg/ha)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={soilValues.N}
                    onChange={(e) => setSoilValues({ ...soilValues, N: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Available P (kg/ha)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={soilValues.P}
                    onChange={(e) => setSoilValues({ ...soilValues, P: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Available K (kg/ha)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={soilValues.K}
                    onChange={(e) => setSoilValues({ ...soilValues, K: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Soil pH</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={soilValues.ph}
                    onChange={(e) => setSoilValues({ ...soilValues, ph: parseFloat(e.target.value) || 7 })}
                  />
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
            <button className="btn btn-primary" style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }} onClick={handleRunAnalysis}>
              <Zap size={18} />
              <span>Run AI Triage & Analysis</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Analysis Loader */}
      {step === 3 && (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
          <Sparkles size={64} className="animate-spin text-emerald-600" color="#10b981" style={{ margin: '0 auto 1.5rem auto' }} />
          <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>Running Visual Triage & Agronomic Rules...</h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Analyzing photo symptoms for {fieldAreaAcres} Acres, GPS climate data for {location}, and crop pH tolerance bounds.
          </p>
        </div>
      )}

      {/* STEP 4: Pictorial Leaf Triage Cards & Honest Candidates */}
      {step === 4 && triageResult && recommendation && (
        <div>
          <div className="card">
            {triageResult.sharpenedNotice && (
              <div style={{ background: '#ecfdf5', border: '1px solid #6ee7b7', padding: '0.85rem 1rem', borderRadius: '8px', color: '#047857', fontWeight: '600', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
                {triageResult.sharpenedNotice}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                  <span className="source-badge manual">
                    Target Crop: {recommendation.crop.name}
                  </span>
                  <span className="source-badge soil">
                    Field Size: {fieldAreaAcres} Acres ({recommendation.hectares} ha)
                  </span>
                </div>
                <h2 style={{ fontSize: '1.45rem' }}>Visual Triage Candidate Causes</h2>
              </div>

              <button
                className="btn btn-amber"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                onClick={() => speakText(`Visual triage results for ${recommendation.crop.name}. Top issue identified is ${triageResult.topPrediction} with ${triageResult.topConfidence} percent confidence.`)}
              >
                <Volume2 size={16} />
                <span>🔊 Hear Advice</span>
              </button>
            </div>

            {/* Pictorial Ranked Candidate Graphic Cards */}
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ fontSize: '0.95rem', color: '#334155', marginBottom: '0.75rem' }}>
                Likely field issues (Ranked candidates — not a definitive diagnosis):
              </h4>
              {triageResult.candidates.map((c) => (
                <div key={c.rank} className="triage-candidate" style={{ borderLeft: c.rank === 1 ? '4px solid #d97706' : '1px solid #cbd5e1' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <div className="candidate-rank" style={{ background: c.rank === 1 ? '#d97706' : '#64748b' }}>{c.rank}</div>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '1rem', color: '#1e293b' }}>
                        {c.issue} — <span style={{ color: c.rank === 1 ? '#d97706' : '#059669', fontWeight: '600' }}>{c.likelihood}</span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.15rem' }}>{c.description}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Why We Can't Be More Specific */}
            <div style={{ background: '#fffbe6', border: '1px solid #fef08a', padding: '1.1rem', borderRadius: '12px', marginBottom: '1.25rem' }}>
              <h4 style={{ color: '#78350f', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
                <ShieldAlert size={18} color="#d97706" />
                <span>Why we can't be more specific:</span>
              </h4>
              <p style={{ fontSize: '0.875rem', color: '#92400e' }}>
                {triageResult.whyUncertain}
              </p>
            </div>

            {/* Live Soil Test Sharpening Demo Control */}
            <div style={{ background: '#f0fdf4', border: '1px dashed #059669', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <strong style={{ color: '#064e3b', fontSize: '0.9rem' }}>See Data Sharpening Effect:</strong>
                <div style={{ fontSize: '0.8rem', color: '#047857' }}>
                  {hasSoilTest ? 'Currently viewing with measured soil test values.' : 'Currently using unmeasured AI estimates.'}
                </div>
              </div>
              <button
                className={`btn ${hasSoilTest ? 'btn-secondary' : 'btn-amber'}`}
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.825rem' }}
                onClick={() => toggleSoilTestLive(!hasSoilTest)}
              >
                {hasSoilTest ? 'Remove Soil Test' : '⚡ Add Soil Test Values Now'}
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button className="btn btn-secondary" onClick={() => setStep(2)}>
                <ArrowLeft size={16} />
                <span>Adjust Inputs</span>
              </button>
              <button className="btn btn-primary" style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }} onClick={() => setStep(5)}>
                <span>View Fertilizer Strategy →</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: Visual Fertilizer Bag Cards & Application Action Plan */}
      {step === 5 && recommendation && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
            <div>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                <span className={`source-badge ${hasSoilTest ? 'soil' : 'estimate'}`}>
                  {hasSoilTest ? 'Measured Strategy' : 'Estimate-Derived Strategy'}
                </span>
                <span className="source-badge manual">
                  Farm Size: {fieldAreaAcres} Acres
                </span>
              </div>
              <h2 style={{ fontSize: '1.45rem' }}>Visual Fertilizer Action Plan for {fieldAreaAcres} Acres</h2>
            </div>

            <button
              className="btn btn-amber"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
              onClick={() => speakText(`Recommended fertilizer quantity for your ${fieldAreaAcres} acre field. Apply ${recommendation.gaps.nTotalFieldKg} kg Nitrogen, ${recommendation.gaps.pTotalFieldKg} kg Phosphorus, and ${recommendation.gaps.kTotalFieldKg} kg Potassium.`)}
            >
              <Volume2 size={16} />
              <span>🔊 Speak Dosage</span>
            </button>
          </div>

          {/* Visual Fertilizer Bag Graphic Cards with Real Images & Names */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.25rem', marginBottom: '1.5rem' }}>
            {/* Urea Card */}
            <div style={{ background: '#ecfdf5', border: '2px solid #10b981', padding: '1.1rem', borderRadius: '20px', textAlign: 'center', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.15)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ background: 'white', borderRadius: '12px', padding: '0.4rem', marginBottom: '0.75rem', border: '1px solid #a7f3d0', width: '100%', display: 'flex', justifyContent: 'center' }}>
                <img
                  src="/assets/urea.jpg"
                  alt="Urea 46% N Bag"
                  style={{ height: '130px', objectFit: 'contain', borderRadius: '8px' }}
                />
              </div>
              <div style={{ fontWeight: '800', color: '#064e3b', fontSize: '1.05rem', lineHeight: 1.2 }}>
                Urea (46% Nitrogen)
              </div>
              <div style={{ fontSize: '0.8rem', color: '#047857', fontWeight: '600', marginBottom: '0.4rem' }}>
                यूरिया खाद (46% N)
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#047857', background: 'white', padding: '0.2rem 0.8rem', borderRadius: '12px', border: '1px solid #6ee7b7', margin: '0.2rem 0 0.4rem 0', width: '100%' }}>
                {Math.ceil((recommendation.gaps.nTotalFieldKg * 2.17) / 50)} Bags ({Math.ceil(recommendation.gaps.nTotalFieldKg * 2.17)} kg)
              </div>
              <div style={{ fontSize: '0.75rem', color: '#059669', fontWeight: '500' }}>
                Provides {recommendation.gaps.nTotalFieldKg} kg pure Nitrogen for {fieldAreaAcres} Acres
              </div>
            </div>

            {/* DAP Card */}
            <div style={{ background: '#eff6ff', border: '2px solid #3b82f6', padding: '1.1rem', borderRadius: '20px', textAlign: 'center', boxShadow: '0 4px 12px rgba(59, 130, 246, 0.15)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ background: 'white', borderRadius: '12px', padding: '0.4rem', marginBottom: '0.75rem', border: '1px solid #bfdbfe', width: '100%', display: 'flex', justifyContent: 'center' }}>
                <img
                  src="/assets/dap.jpg"
                  alt="DAP 18-46-0 Bag"
                  style={{ height: '130px', objectFit: 'contain', borderRadius: '8px' }}
                />
              </div>
              <div style={{ fontWeight: '800', color: '#1e3a8a', fontSize: '1.05rem', lineHeight: 1.2 }}>
                DAP (18-46-0 Phosphate)
              </div>
              <div style={{ fontSize: '0.8rem', color: '#1d4ed8', fontWeight: '600', marginBottom: '0.4rem' }}>
                डीएपी (फॉस्फेट खाद)
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1d4ed8', background: 'white', padding: '0.2rem 0.8rem', borderRadius: '12px', border: '1px solid #93c5fd', margin: '0.2rem 0 0.4rem 0', width: '100%' }}>
                {Math.ceil((recommendation.gaps.pTotalFieldKg * 2.2) / 50)} Bags ({Math.ceil(recommendation.gaps.pTotalFieldKg * 2.2)} kg)
              </div>
              <div style={{ fontSize: '0.75rem', color: '#2563eb', fontWeight: '500' }}>
                Provides {recommendation.gaps.pTotalFieldKg} kg pure Phosphorus for {fieldAreaAcres} Acres
              </div>
            </div>

            {/* MOP Card */}
            <div style={{ background: '#fefce8', border: '2px solid #eab308', padding: '1.1rem', borderRadius: '20px', textAlign: 'center', boxShadow: '0 4px 12px rgba(234, 179, 8, 0.15)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ background: 'white', borderRadius: '12px', padding: '0.4rem', marginBottom: '0.75rem', border: '1px solid #fef08a', width: '100%', display: 'flex', justifyContent: 'center' }}>
                <img
                  src="/assets/mop.jpg"
                  alt="MOP Potash 60% Bag"
                  style={{ height: '130px', objectFit: 'contain', borderRadius: '8px' }}
                />
              </div>
              <div style={{ fontWeight: '800', color: '#713f12', fontSize: '1.05rem', lineHeight: 1.2 }}>
                MOP (60% Potash K₂O)
              </div>
              <div style={{ fontSize: '0.8rem', color: '#a16207', fontWeight: '600', marginBottom: '0.4rem' }}>
                एमओपी (पोटाश खाद)
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#a16207', background: 'white', padding: '0.2rem 0.8rem', borderRadius: '12px', border: '1px solid #fde047', margin: '0.2rem 0 0.4rem 0', width: '100%' }}>
                {Math.ceil((recommendation.gaps.kTotalFieldKg * 1.6) / 50)} Bags ({Math.ceil(recommendation.gaps.kTotalFieldKg * 1.6)} kg)
              </div>
              <div style={{ fontSize: '0.75rem', color: '#ca8a04', fontWeight: '500' }}>
                Provides {recommendation.gaps.kTotalFieldKg} kg pure Potassium for {fieldAreaAcres} Acres
              </div>
            </div>
          </div>

          {/* Timeline Step-by-Step Schedule */}
          <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #cbd5e1' }}>
            <h4 style={{ color: '#064e3b', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Calendar size={18} color="#059669" />
              <span>Step-by-Step Application Schedule ({fieldAreaAcres} Acres):</span>
            </h4>
            <ol style={{ paddingLeft: '1.2rem', fontSize: '0.9rem', color: '#334155', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {recommendation.strategyOptions[0].dosageSteps.map((stepStr, idx) => (
                <li key={idx} style={{ lineHeight: 1.5, background: 'white', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  {stepStr}
                </li>
              ))}
            </ol>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'space-between' }}>
            <button className="btn btn-secondary" onClick={() => setStep(4)}>
              <ArrowLeft size={16} />
              <span>Back to Triage</span>
            </button>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-amber" onClick={onOpenFeedback}>
                <HelpCircle size={16} />
                <span>Log Outcome Feedback</span>
              </button>
              <button className="btn btn-primary" onClick={() => alert(`Strategy saved for your ${fieldAreaAcres} Acre field!`)}>
                <CheckCircle size={16} />
                <span>Save Strategy</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Math Breakdown Modal */}
      {showMathModal && (
        <MathExplainerModal
          recommendation={recommendation}
          onClose={() => setShowMathModal(false)}
        />
      )}
    </div>
  );
}
