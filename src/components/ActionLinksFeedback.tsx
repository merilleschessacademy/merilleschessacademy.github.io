import React from 'react';
import type { PreparedActionLinks } from '../types';

interface ActionLinksFeedbackProps {
  actionLinks: PreparedActionLinks | null;
  message?: string;
  isError?: boolean;
}

export const ActionLinksFeedback: React.FC<ActionLinksFeedbackProps> = ({
  actionLinks,
  message,
  isError = false,
}) => {
  if (!actionLinks && !message) return null;

  return (
    <div
      className={`mt-3.5 text-[0.85rem] ${
        isError ? 'text-[var(--red)]' : 'text-[var(--green)]'
      }`}
      role="status"
    >
      {actionLinks ? (
        <>
          <div>{actionLinks.label}</div>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <a
              className="mca-btn-primary inline-flex items-center justify-center rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold transition hover:-translate-y-px hover:brightness-105"
              href={actionLinks.waUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Send via WhatsApp
            </a>
            <a
              className="mca-btn-secondary inline-flex items-center justify-center rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold transition hover:-translate-y-px hover:brightness-105"
              href={actionLinks.mailUrl}
            >
              Send via Email
            </a>
          </div>
        </>
      ) : (
        message
      )}
    </div>
  );
};
