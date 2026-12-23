import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import {
  POLICY_DOCUMENTS,
  type PolicyDocKey,
} from '../data/policyDocuments';

interface PolicyModalProps {
  activeKey: PolicyDocKey | null;
  onClose: () => void;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({
  activeKey,
  onClose,
}) => {
  useEffect(() => {
    if (!activeKey) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeKey, onClose]);

  if (!activeKey) return null;

  const doc = POLICY_DOCUMENTS[activeKey];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      onClick={onClose}
    >
      <div
        className="mca-card-shadow flex max-h-[88vh] w-full max-w-[760px] flex-col overflow-hidden rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] bg-[var(--bg-alt)] px-6 py-4">
          <div className="min-w-0">
            <h2
              id="policy-modal-title"
              className="m-0 text-[1.15rem] font-extrabold leading-snug tracking-[-0.02em] text-[var(--text)]"
            >
              {doc.title}
            </h2>
            <p className="mb-0 mt-1 text-[0.8rem] font-semibold text-[var(--gold-light)]">
              Effective Date: {doc.effectiveDate}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy"
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition hover:border-[var(--border-gold)] hover:text-[var(--gold-light)]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 text-[0.9rem] leading-relaxed text-[var(--text-muted)]">
          {doc.intro?.map((para, idx) => (
            <p key={`intro-${idx}`} className="mb-3 mt-0">
              {para}
            </p>
          ))}

          <div className="space-y-5">
            {doc.sections.map((section, sIdx) => (
              <div key={sIdx}>
                {section.heading && (
                  <h3 className="mb-2 mt-0 text-[0.96rem] font-extrabold text-[var(--text)]">
                    {section.heading}
                  </h3>
                )}
                {section.paragraphs?.map((para, pIdx) => {
                  const isBoldLine =
                    para === 'Merilles Chess Academy' ||
                    para === 'Merilles Chess Academy (MCA)';
                  return (
                    <p
                      key={`p-${pIdx}`}
                      className={`mb-2 mt-0 ${isBoldLine ? 'font-bold text-[var(--text)]' : ''}`}
                    >
                      {para}
                    </p>
                  );
                })}
                {section.bullets && (
                  <ul className="mb-2 mt-1 list-disc space-y-1 pl-5">
                    {section.bullets.map((item, bIdx) => (
                      <li key={`b-${bIdx}`}>{item}</li>
                    ))}
                  </ul>
                )}
                {section.afterParagraphs?.map((para, aIdx) => (
                  <p key={`a-${aIdx}`} className="mb-2 mt-2">
                    {para}
                  </p>
                ))}
              </div>
            ))}
          </div>

          <p className="mb-0 mt-6 border-t border-[var(--border)] pt-4 text-[0.86rem] font-medium text-[var(--text)]">
            {doc.closing}
          </p>
        </div>
      </div>
    </div>
  );
};
