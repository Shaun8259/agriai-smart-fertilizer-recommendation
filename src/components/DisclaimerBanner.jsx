import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { getTranslation } from '../data/i18n';

export default function DisclaimerBanner({ lang = 'en' }) {
  return (
    <div className="disclaimer-bar" role="alert">
      <AlertTriangle size={16} className="disclaimer-icon" />
      <span>{getTranslation(lang, 'disclaimer')}</span>
    </div>
  );
}
