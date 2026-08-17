import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Beaker,
  AlertTriangle,
  Layers,
  Calculator,
  BarChart3,
  CheckCircle2,
  HelpCircle,
  MapPin,
  Loader2
} from 'lucide-react';
import { CROP_CATALOG } from '../data/cropCatalog';
import { calculateRecommendation } from '../services/recommendationEngine';
import MathExplainerModal from './MathExplainerModal';

export default function IntermediateWorkspace({ onSaveSession, onOpenFeedback }) {
  const [selectedCrop, setSelectedCrop] = useState('rice');
  const [inputSource, setInputSource] = useState('estimate'); // 'manual' | 'soil' | 'estimate'
  const [fieldAreaAcres, setFieldAreaAcres] = useState(2.5); // Acre measurement
  const [location, setLocation] = useState('Bathinda, Punjab, India');

  // Soil Parameters
  const [nVal, setNVal] = useState(40);
  const [pVal, setPVal] = useState(20);
  const [kVal, setKVal] = useState(25);
  const [phVal, setPhVal] = useState(6.2);
  const [tempVal, setTempVal] = useState(28);
  const [rainVal, setRainVal] = useState(1100);

  // GPS Geolocation state
  const [isLocating, setIsLocating] = useState(false);
  const [locationSuccess, setLocationSuccess] = useState(false);

  // Analysis State
  const [recommendation, setRecommendation] = useState(null);
  const [showMathModal, setShowMathModal] = useState(false);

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
            setLocation(`GPS Coordinates (${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E)`);
          }
          setLocationSuccess(true);
        } catch (err) {
          setLocation(`GPS Coordinates (${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E)`);
          setLocationSuccess(true);
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        alert('Could not retrieve precise GPS location.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Recalculate recommendation on parameter change
  useEffect(() => {
    const rec = calculateRecommendation({
      cropId: selectedCrop,
      soilData: { N: nVal, P: pVal, K: kVal, ph: phVal },
      climateData: { temp: tempVal, rainfall: rainVal },
      triageResult: { topConfidence: inputSource === 'soil' ? 82 : 45 },
      inputSource,
      fieldAreaAcres: parseFloat(fieldAreaAcres) || 2.5
    });
    setRecommendation(rec);
  }, [selectedCrop, inputSource, nVal, pVal, kVal, phVal, tempVal, rainVal, fieldAreaAcres]);

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      {/* Workspace Header */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
              <Sliders size={24} className="text-emerald-600" color="#059669" />
              <h2 style={{ fontSize: '1.45rem' }}>Intermediate Field Advisory Workspace</h2>
            </div>
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              Adjust soil parameters, acreage in acres, and GPS map location for precision recommendations.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-secondary" onClick={() => setShowMathModal(true)}>
              <Calculator size={16} color="#059669" />
              <span>Show Math Breakdown</span>
            </button>

            <button
              className="btn btn-primary"
              onClick={() => {
                onSaveSession({
                  id: Date.now(),
                  cropId: selectedCrop,
                  cropName: CROP_CATALOG[selectedCrop].name,
                  cropIcon: CROP_CATALOG[selectedCrop].icon,
                  hasSoilTest: inputSource === 'soil',
                  fieldAreaAcres,
                  matchPercent: recommendation?.overallMatchPercent || 80,
                  timestamp: new Date().toISOString()
                });
                alert(`Workspace snapshot saved for ${fieldAreaAcres} Acres!`);
              }}
            >
              <CheckCircle2 size={16} />
              <span>Save Workspace State</span>
            </button>
          </div>
        </div>
      </div>

      {/* Downstream Estimate Warning Banner */}
      {inputSource === 'estimate' && (
        <div className="estimate-warning-box">
          <AlertTriangle size={20} color="#d97706" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong style={{ color: '#92400e', display: 'block', marginBottom: '0.15rem' }}>
              ⚠️ Downstream Recommendations Derived from AI Estimates
            </strong>
            <span style={{ fontSize: '0.825rem', color: '#b45309' }}>
              Nutrient deficits for your <strong>{fieldAreaAcres} Acre</strong> field currently rely on inferred soil parameters. Switch to <strong>Soil Test Measured</strong> mode for lab-grade accuracy.
            </span>
          </div>
        </div>
      )}

      {/* Grid: Inputs Panel + Match Output */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(340px, 1fr) minmax(360px, 1.2fr)', gap: '1.5rem', marginBottom: '1.5rem' }}>
        
        {/* Left Column: Controls, Acreage & GPS Location */}
        <div className="card" style={{ margin: 0 }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Field & Soil Controls</h3>

          {/* Input Source Selector Badges */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="form-label" style={{ marginBottom: '0.5rem' }}>Data Input Source:</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                className={`btn ${inputSource === 'manual' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
                onClick={() => setInputSource('manual')}
              >
                <Sliders size={14} />
                <span>Manual Entry</span>
              </button>

              <button
                className={`btn ${inputSource === 'soil' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
                onClick={() => setInputSource('soil')}
              >
                <Beaker size={14} />
                <span>Soil Test Measured</span>
              </button>

              <button
                className={`btn ${inputSource === 'estimate' ? 'btn-amber' : 'btn-secondary'}`}
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
                onClick={() => setInputSource('estimate')}
              >
                <Layers size={14} />
                <span>AI Estimate</span>
              </button>
            </div>
          </div>

          {/* Crop Selector */}
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label className="form-label">Crop Selection</label>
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

          {/* Acreage Slider & Input */}
          <div className="form-group" style={{ marginBottom: '1.25rem' }}>
            <div className="form-label">
              <span>Field Area (Acres):</span>
              <strong style={{ color: '#059669' }}>{fieldAreaAcres} Acres ({(fieldAreaAcres / 2.471).toFixed(2)} ha)</strong>
            </div>
            <input
              type="range"
              min="0.5"
              max="25"
              step="0.5"
              value={fieldAreaAcres}
              onChange={(e) => setFieldAreaAcres(parseFloat(e.target.value))}
            />
          </div>

          {/* GPS Location Button */}
          <div className="form-group" style={{ marginBottom: '1.25rem' }}>
            <div className="form-label">
              <span>Field Location</span>
              {locationSuccess && <span style={{ color: '#059669', fontSize: '0.75rem', fontWeight: '600' }}>✓ GPS Map Coordinates Verified</span>}
            </div>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <input
                type="text"
                className="form-input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                style={{ flex: 1, fontSize: '0.85rem' }}
              />
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem', background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0' }}
                onClick={handleDetectLocation}
                disabled={isLocating}
                title="Detect GPS Map Location"
              >
                {isLocating ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />}
              </button>
            </div>
          </div>

          {/* Interactive NPK Sliders */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <div className="form-label">
                <span>Available Nitrogen (N):</span>
                <strong style={{ color: '#059669' }}>{nVal} kg/ha</strong>
              </div>
              <input
                type="range"
                min="10"
                max="250"
                value={nVal}
                onChange={(e) => setNVal(parseInt(e.target.value))}
              />
            </div>

            <div className="form-group">
              <div className="form-label">
                <span>Available Phosphorus (P):</span>
                <strong style={{ color: '#059669' }}>{pVal} kg/ha</strong>
              </div>
              <input
                type="range"
                min="5"
                max="120"
                value={pVal}
                onChange={(e) => setPVal(parseInt(e.target.value))}
              />
            </div>

            <div className="form-group">
              <div className="form-label">
                <span>Available Potassium (K):</span>
                <strong style={{ color: '#059669' }}>{kVal} kg/ha</strong>
              </div>
              <input
                type="range"
                min="5"
                max="150"
                value={kVal}
                onChange={(e) => setKVal(parseInt(e.target.value))}
              />
            </div>

            <div className="form-group">
              <div className="form-label">
                <span>Soil pH:</span>
                <strong style={{ color: '#059669' }}>{phVal}</strong>
              </div>
              <input
                type="range"
                min="4.5"
                max="9.0"
                step="0.1"
                value={phVal}
                onChange={(e) => setPhVal(parseFloat(e.target.value))}
              />
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Suitability & Total Acreage Deficit Dashboard */}
        <div className="card" style={{ margin: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
                  <span className={`source-badge ${inputSource === 'soil' ? 'soil' : inputSource === 'manual' ? 'manual' : 'estimate'}`}>
                    {inputSource === 'soil' ? 'Measured Data' : inputSource === 'manual' ? 'Manual Data' : 'AI Estimate Derived'}
                  </span>
                  <span className="source-badge manual">
                    {fieldAreaAcres} Acres
                  </span>
                </div>
                <h3 style={{ fontSize: '1.25rem' }}>Crop Suitability Score</h3>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '2.2rem', fontWeight: '800', color: '#059669' }}>
                  {recommendation?.overallMatchPercent}%
                </div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Weighted Match</span>
              </div>
            </div>

            {/* Total Field Requirement (Acre Scaled) */}
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', marginBottom: '1.25rem', border: '1px solid #e2e8f0' }}>
              <h4 style={{ fontSize: '0.9rem', color: '#334155', marginBottom: '0.65rem' }}>
                Total Fertilizer Deficit for Entire {fieldAreaAcres} Acre Field:
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', textAlign: 'center' }}>
                <div style={{ background: 'white', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Total N</div>
                  <strong style={{ fontSize: '1.1rem', color: recommendation?.gaps.nTotalFieldKg > 0 ? '#dc2626' : '#059669' }}>
                    {recommendation?.gaps.nTotalFieldKg} kg
                  </strong>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>({recommendation?.gaps.nGapPerHa} kg/ha)</div>
                </div>

                <div style={{ background: 'white', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Total P</div>
                  <strong style={{ fontSize: '1.1rem', color: recommendation?.gaps.pTotalFieldKg > 0 ? '#d97706' : '#059669' }}>
                    {recommendation?.gaps.pTotalFieldKg} kg
                  </strong>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>({recommendation?.gaps.pGapPerHa} kg/ha)</div>
                </div>

                <div style={{ background: 'white', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Total K</div>
                  <strong style={{ fontSize: '1.1rem', color: recommendation?.gaps.kTotalFieldKg > 0 ? '#d97706' : '#059669' }}>
                    {recommendation?.gaps.kTotalFieldKg} kg
                  </strong>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>({recommendation?.gaps.kGapPerHa} kg/ha)</div>
                </div>
              </div>
            </div>

            {/* Agronomic Rationale Text */}
            <div style={{ fontSize: '0.875rem', color: '#475569', lineHeight: 1.6 }}>
              <strong>Agronomic Rationale:</strong> Scaled for your <strong>{fieldAreaAcres} Acre field</strong> ({recommendation?.hectares} ha), basal phosphorus should be applied at sowing followed by split Nitrogen top-dressing at tillering.
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-amber" style={{ width: '100%' }} onClick={onOpenFeedback}>
              <HelpCircle size={16} />
              <span>Log Outcome Feedback</span>
            </button>
          </div>
        </div>
      </div>

      {/* Side-by-Side Strategy Comparison Tool */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BarChart3 size={20} className="text-emerald-600" color="#059669" />
              <span>Side-by-Side Strategy Comparison ({fieldAreaAcres} Acres)</span>
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
              Compare precision synthetic, organic, and quick foliar intervention options scaled to your field size.
            </p>
          </div>
        </div>

        <div className="comparison-grid">
          {recommendation?.strategyOptions.map((strat) => (
            <div
              key={strat.id}
              className={`strategy-card ${strat.isRecommended ? 'recommended' : ''}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span className="source-badge manual" style={{ fontSize: '0.7rem' }}>
                  {strat.type}
                </span>
                {strat.isRecommended && (
                  <span style={{ background: '#059669', color: 'white', fontSize: '0.7rem', fontWeight: '700', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                    TOP CHOICE
                  </span>
                )}
              </div>

              <h4 style={{ fontSize: '1.05rem', color: '#1e293b' }}>{strat.title}</h4>

              <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
                {strat.rationale}
              </div>

              <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Projected Yield Benefit:</div>
                <strong style={{ fontSize: '1.1rem', color: '#059669' }}>{strat.estimatedYieldImprovement}</strong>
              </div>

              <div style={{ marginTop: 'auto' }}>
                <button className={`btn ${strat.isRecommended ? 'btn-primary' : 'btn-secondary'}`} style={{ width: '100%', fontSize: '0.85rem' }}>
                  Select This Strategy
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Math Explainer Modal */}
      {showMathModal && (
        <MathExplainerModal
          recommendation={recommendation}
          onClose={() => setShowMathModal(false)}
        />
      )}
    </div>
  );
}
