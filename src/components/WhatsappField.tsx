import React, { useMemo } from 'react';
import { sanitizeDigitsOnly, sanitizePhoneInput } from '../data/defaultSiteData';

const COUNTRY_CODES: { code: string; label: string }[] = [
  { code: '+1', label: 'US/CA +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+61', label: 'AU +61' },
  { code: '+65', label: 'SG +65' },
  { code: '+971', label: 'UAE +971' },
  { code: '+966', label: 'SA +966' },
  { code: '+974', label: 'QA +974' },
  { code: '+965', label: 'KW +965' },
  { code: '+81', label: 'JP +81' },
  { code: '+82', label: 'KR +82' },
  { code: '+60', label: 'MY +60' },
  { code: '+64', label: 'NZ +64' },
  { code: '+852', label: 'HK +852' },
  { code: '+886', label: 'TW +886' },
  { code: '+49', label: 'DE +49' },
  { code: '+33', label: 'FR +33' },
  { code: '+39', label: 'IT +39' },
  { code: '+34', label: 'ES +34' },
  { code: '+91', label: 'IN +91' },
  { code: '+63', label: 'PH +63' },
];

// Match longest dial code prefix first (e.g. +971 before +97 or +1).
const SORTED_CODES = [...COUNTRY_CODES].sort(
  (a, b) => b.code.length - a.code.length
);

function parseWhatsappValue(raw: string): { code: string; digits: string } {
  const trimmed = (raw || '').trim();
  if (!trimmed) return { code: '', digits: '' };
  if (trimmed.startsWith('+')) {
    const matched = SORTED_CODES.find((c) => trimmed.startsWith(c.code));
    if (matched) {
      return {
        code: matched.code,
        digits: sanitizeDigitsOnly(trimmed.slice(matched.code.length)),
      };
    }
    return { code: 'other', digits: sanitizePhoneInput(trimmed) };
  }
  return { code: 'other', digits: sanitizePhoneInput(`+${trimmed}`) };
}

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
  placeholder = 'International number',
}) => {
  const [selectedCode, setSelectedCode] = React.useState<string>(
    () => parseWhatsappValue(value).code
  );

  const parsed = useMemo(() => parseWhatsappValue(value), [value]);

  // Keep dropdown synchronized when external value changes (e.g. profile reset or prefill)
  React.useEffect(() => {
    if (value && parsed.code !== selectedCode) {
      setSelectedCode(parsed.code);
    }
  }, [value, parsed.code, selectedCode]);

  const localValue =
    selectedCode === 'other'
      ? value
      : selectedCode === ''
        ? sanitizeDigitsOnly(value)
        : parsed.code === selectedCode
          ? parsed.digits
          : sanitizeDigitsOnly(value);

  const handleCodeChange = (nextCode: string) => {
    setSelectedCode(nextCode);
    if (nextCode === 'other') {
      const onlyDigits = sanitizeDigitsOnly(localValue);
      onChange(onlyDigits ? `+${onlyDigits}` : '');
    } else if (nextCode === '') {
      const onlyDigits = sanitizeDigitsOnly(localValue);
      onChange(onlyDigits ? `+${onlyDigits}` : '');
    } else {
      const onlyDigits = sanitizeDigitsOnly(
        selectedCode === 'other' ? value : parsed.digits || localValue
      );
      onChange(onlyDigits ? `${nextCode}${onlyDigits}` : '');
    }
  };

  const handleNumberChange = (rawInput: string) => {
    if (selectedCode === 'other') {
      onChange(sanitizePhoneInput(rawInput));
    } else if (selectedCode === '') {
      const digits = sanitizeDigitsOnly(rawInput);
      onChange(digits ? `+${digits}` : '');
    } else {
      const digits = sanitizeDigitsOnly(rawInput);
      onChange(digits ? `${selectedCode}${digits}` : '');
    }
  };

  return (
    <div className="flex w-full items-stretch overflow-hidden rounded-[9px] border border-[var(--border)] bg-[var(--bg-alt)] focus-within:border-transparent focus-within:outline focus-within:outline-2 focus-within:outline-[var(--gold)]">
      <select
        aria-label="WhatsApp country code"
        value={selectedCode}
        onChange={(e) => handleCodeChange(e.target.value)}
        className="w-auto max-w-[116px] shrink-0 cursor-pointer border-0 border-r border-[var(--border)] bg-transparent py-[0.68rem] pl-2.5 pr-1 text-[0.84rem] font-semibold text-[var(--text)] focus:outline-none"
      >
        <option
          value=""
          className="bg-[var(--surface)] text-[var(--text-muted)]"
        >
          Code
        </option>
        {COUNTRY_CODES.map((c) => (
          <option
            key={c.code}
            value={c.code}
            className="bg-[var(--surface)] text-[var(--text)]"
          >
            {c.label}
          </option>
        ))}
        <option
          value="other"
          className="bg-[var(--surface)] text-[var(--text)]"
        >
          Other +
        </option>
      </select>
      <input
        id={id}
        type="tel"
        inputMode={selectedCode === 'other' ? 'tel' : 'numeric'}
        pattern={selectedCode === 'other' ? undefined : '[0-9]*'}
        className="min-w-0 flex-1 border-0 bg-transparent px-3 py-[0.68rem] text-[0.92rem] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
        placeholder={selectedCode === 'other' ? '+code & number' : placeholder}
        value={localValue}
        onChange={(e) => handleNumberChange(e.target.value)}
      />
    </div>
  );
};
