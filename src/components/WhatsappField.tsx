import React from 'react';
import { sanitizePhoneInput } from '../data/defaultSiteData';

interface WhatsappFieldProps {
  id: string;
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
}

export const WhatsappField: React.FC<WhatsappFieldProps> = ({
  id,
  value,
  onChange,
  placeholder = 'e.g. +15551234567',
}) => {
  return (
    <div>
      <input
        id={id}
        type="tel"
        inputMode="tel"
        className="mca-input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(sanitizePhoneInput(e.target.value))}
      />
      <p className="mb-0 mt-1 text-[0.7rem] leading-snug text-[var(--text-muted)]">
        Include country code starting with <strong>+</strong> (e.g. +1 US, +44
        UK, +65 SG, +971 UAE).
      </p>
    </div>
  );
};
