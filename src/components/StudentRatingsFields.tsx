import React from 'react';
import type { StudentChessRatings } from '../types';

interface StudentRatingsFieldsProps {
  idPrefix: string;
  values: StudentChessRatings;
  onChange: (next: StudentChessRatings) => void;
  subtitle?: string;
  compact?: boolean;
}

export const StudentRatingsFields: React.FC<StudentRatingsFieldsProps> = ({
  idPrefix,
  values,
  onChange,
  subtitle = '(optional · leave blank if none)',
  compact = false,
}) => {
  const updateField = (key: keyof StudentChessRatings, val: string) => {
    onChange({
      ...values,
      [key]: val,
    });
  };

  const labelSize = compact ? 'text-[0.72rem]' : 'text-[0.76rem]';
  const inputCls = compact
    ? 'mca-input py-1.5 text-[0.84rem]'
    : 'mca-input py-2 text-[0.86rem]';

  return (
    <div>
      <span
        className={`mb-1.5 block font-semibold text-[var(--text-muted)] ${
          compact ? 'text-[0.78rem]' : 'text-[0.82rem]'
        }`}
      >
        Chess Ratings{' '}
        <span className="text-[0.7rem] font-normal">{subtitle}</span>
      </span>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="min-w-0">
          <label
            htmlFor={`${idPrefix}OnlineRapid`}
            className={`mb-1 block font-medium text-[var(--text-muted)] ${labelSize}`}
          >
            Online Rapid
          </label>
          <input
            id={`${idPrefix}OnlineRapid`}
            type="text"
            maxLength={24}
            className={inputCls}
            placeholder="e.g. 1450"
            value={values.onlineRapid || ''}
            onChange={(e) => updateField('onlineRapid', e.target.value)}
          />
        </div>
        <div className="min-w-0">
          <label
            htmlFor={`${idPrefix}OnlineBlitz`}
            className={`mb-1 block font-medium text-[var(--text-muted)] ${labelSize}`}
          >
            Online Blitz
          </label>
          <input
            id={`${idPrefix}OnlineBlitz`}
            type="text"
            maxLength={24}
            className={inputCls}
            placeholder="e.g. 1380"
            value={values.onlineBlitz || ''}
            onChange={(e) => updateField('onlineBlitz', e.target.value)}
          />
        </div>
        <div className="min-w-0">
          <label
            htmlFor={`${idPrefix}Fide`}
            className={`mb-1 block font-medium text-[var(--text-muted)] ${labelSize}`}
          >
            FIDE Rating
          </label>
          <input
            id={`${idPrefix}Fide`}
            type="text"
            maxLength={24}
            className={inputCls}
            placeholder="Optional"
            value={values.fideRating || ''}
            onChange={(e) => updateField('fideRating', e.target.value)}
          />
        </div>
        <div className="min-w-0">
          <label
            htmlFor={`${idPrefix}Ncfp`}
            className={`mb-1 block font-medium text-[var(--text-muted)] ${labelSize}`}
          >
            NCFP Rating
          </label>
          <input
            id={`${idPrefix}Ncfp`}
            type="text"
            maxLength={24}
            className={inputCls}
            placeholder="Optional"
            value={values.ncfpRating || ''}
            onChange={(e) => updateField('ncfpRating', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};
