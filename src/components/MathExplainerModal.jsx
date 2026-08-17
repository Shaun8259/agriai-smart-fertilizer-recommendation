import React from 'react';
import { X, Calculator, Info, CheckCircle2 } from 'lucide-react';

export default function MathExplainerModal({ recommendation, onClose }) {
  if (!recommendation) return null;

  const { mathBreakdown, crop, inputSource } = recommendation;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Calculator className="text-emerald-600" size={24} color="#059669" />
            <h2 style={{ fontSize: '1.4rem' }}>Transparent Recommendation Math</h2>
          </div>
          <button className="btn btn-secondary" style={{ padding: '0.4rem 0.6rem' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', marginBottom: '1.25rem', border: '1px solid #e2e8f0' }}>
          <p style={{ fontSize: '0.9rem', color: '#334155' }}>
            Overall Suitability Score for <strong>{crop.name}</strong>:
          </p>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: '#059669', display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.2rem' }}>
            {recommendation.overallMatchPercent}%
            <span style={{ fontSize: '0.9rem', fontWeight: '500', color: '#64748b' }}>
              (Derived from raw calculated score = {mathBreakdown.totalScore})
            </span>
          </div>
        </div>

        <h4 style={{ marginBottom: '0.8rem', color: '#1e293b' }}>Formula Weight Breakdown:</h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
          {/* Soil pH Fit */}
          <div style={{ border: '1px solid #e2e8f0', padding: '0.85rem 1.1rem', borderRadius: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', fontSize: '0.95rem' }}>
              <span>1. Soil pH Fit (Weight: 30%)</span>
              <span style={{ color: '#059669' }}>+{Math.round(mathBreakdown.phFit.weighted * 100)} pts</span>
            </div>
            <div style={{ fontSize: '0.825rem', color: '#64748b', marginTop: '0.25rem' }}>
              Formula: <code>max(0, 1 - |current_pH - ideal_pH| / 1.5)</code>
              <br />
              Raw Fit Score: {mathBreakdown.phFit.raw} | Weighted Contribution: {mathBreakdown.phFit.weighted}
            </div>
          </div>

          {/* Nutrient Fit */}
          <div style={{ border: '1px solid #e2e8f0', padding: '0.85rem 1.1rem', borderRadius: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', fontSize: '0.95rem' }}>
              <span>2. N-P-K Nutrient Fit (Weight: 25%)</span>
              <span style={{ color: '#059669' }}>+{Math.round(mathBreakdown.nutrientFit.weighted * 100)} pts</span>
            </div>
            <div style={{ fontSize: '0.825rem', color: '#64748b', marginTop: '0.25rem' }}>
              Formula: Average match of N, P, K levels against crop optimal requirements.
              <br />
              Raw Fit Score: {mathBreakdown.nutrientFit.raw} | Weighted Contribution: {mathBreakdown.nutrientFit.weighted}
              {inputSource === 'estimate' && (
                <div style={{ color: '#d97706', marginTop: '0.2rem', fontWeight: '500' }}>
                  ⚠️ Uses AI estimated soil values. Measure via soil test to lock in exact score!
                </div>
              )}
            </div>
          </div>

          {/* Climate Fit */}
          <div style={{ border: '1px solid #e2e8f0', padding: '0.85rem 1.1rem', borderRadius: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', fontSize: '0.95rem' }}>
              <span>3. Climate & Weather Fit (Weight: 20%)</span>
              <span style={{ color: '#059669' }}>+{Math.round(mathBreakdown.climateFit.weighted * 100)} pts</span>
            </div>
            <div style={{ fontSize: '0.825rem', color: '#64748b', marginTop: '0.25rem' }}>
              Formula: Match between location temperature / rainfall forecast and crop tolerance bounds.
              <br />
              Raw Fit Score: {mathBreakdown.climateFit.raw} | Weighted Contribution: {mathBreakdown.climateFit.weighted}
            </div>
          </div>

          {/* Growth Stage Fit */}
          <div style={{ border: '1px solid #e2e8f0', padding: '0.85rem 1.1rem', borderRadius: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', fontSize: '0.95rem' }}>
              <span>4. Growth Stage Alignment (Weight: 15%)</span>
              <span style={{ color: '#059669' }}>+{Math.round(mathBreakdown.growthStageFit.weighted * 100)} pts</span>
            </div>
            <div style={{ fontSize: '0.825rem', color: '#64748b', marginTop: '0.25rem' }}>
              Evaluates nutrient application timing vs crop growth stage requirements.
              <br />
              Raw Fit Score: {mathBreakdown.growthStageFit.raw} | Weighted Contribution: {mathBreakdown.growthStageFit.weighted}
            </div>
          </div>

          {/* Visual AI Signal */}
          <div style={{ border: '1px solid #e2e8f0', padding: '0.85rem 1.1rem', borderRadius: '10px', background: '#fefce8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', fontSize: '0.95rem' }}>
              <span>5. Visual AI Triage Signal (Weight: 10% - Capped)</span>
              <span style={{ color: '#059669' }}>+{Math.round(mathBreakdown.visualSignal.weighted * 100)} pts</span>
            </div>
            <div style={{ fontSize: '0.825rem', color: '#78350f', marginTop: '0.25rem' }}>
              <Info size={14} style={{ display: 'inline', marginRight: '4px' }} />
              <strong>Intentionally capped at 10% max weight</strong> because a leaf photo shows visual symptoms, not soil chemistry.
              <br />
              Raw Visual Signal: {mathBreakdown.visualSignal.raw} | Weighted Contribution: {mathBreakdown.visualSignal.weighted}
            </div>
          </div>
        </div>

        <button className="btn btn-primary" style={{ width: '100%' }} onClick={onClose}>
          <CheckCircle2 size={18} />
          <span>Understood — Close Math View</span>
        </button>
      </div>
    </div>
  );
}
