import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Globe,
  Smartphone,
} from 'lucide-react';
import type { PaymentSettingsData } from '../types';
import { DEFAULT_GCASH_QR_PATH } from '../data/defaultSiteData';

interface PaymentMethodsPanelProps {
  paymentSettings: PaymentSettingsData;
  heading?: string;
  subtitle?: string;
  compact?: boolean;
}

export const PaymentMethodsPanel: React.FC<PaymentMethodsPanelProps> = ({
  paymentSettings,
  heading = 'Payment Options',
  subtitle = 'Pay locally via GCash (QR Ph) or internationally via Wise.',
  compact = false,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showWiseBank, setShowWiseBank] = useState(false);

  const showGcash = paymentSettings.gcashEnabled;
  const showWise = paymentSettings.wiseEnabled;

  if (!showGcash && !showWise) return null;

  const handleCopy = (key: string, value: string) => {
    if (!value) return;
    navigator.clipboard?.writeText(value).catch(() => {
      // Ignore clipboard failure in restricted contexts
    });
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const qrSrc = paymentSettings.gcashQrDataUrl || DEFAULT_GCASH_QR_PATH;

  return (
    <div className={compact ? '' : 'mt-12'}>
      <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
        How to Pay
      </span>
      <h2
        className={`${
          compact ? 'mb-1 text-[1.25rem]' : 'mb-1.5 text-[1.6rem]'
        } font-extrabold tracking-[-0.025em]`}
      >
        {heading}
      </h2>
      <p className="mb-5 max-w-[65ch] text-[0.88rem] text-[var(--text-muted)]">
        {subtitle}
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {showGcash && (
          <div className="mca-card-shadow rounded-[14px] border border-[var(--border-gold)] bg-[var(--surface)] p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[rgba(37,99,235,0.22)] text-[#60a5fa]">
                  <Smartphone className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h3 className="m-0 text-[1.02rem] font-extrabold">
                    GCash / QR Ph
                  </h3>
                  <small className="text-[0.74rem] font-semibold text-[var(--text-muted)]">
                    Local / Face-to-Face &amp; PH
                  </small>
                </div>
              </div>
              <span className="rounded-full bg-[rgba(52,211,153,0.16)] px-2.5 py-0.5 text-[0.7rem] font-bold text-[var(--green)]">
                PHP (₱)
              </span>
            </div>

            <div className="flex flex-col items-center gap-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3.5 sm:flex-row sm:items-start">
              <div className="shrink-0 rounded-xl border border-[#e5e7eb] bg-white p-2 text-center">
                <img
                  src={qrSrc}
                  alt="GCash QR Ph Code"
                  loading="lazy"
                  decoding="async"
                  className="h-24 w-24 object-contain"
                />
                <a
                  href={qrSrc}
                  download="MCA-GCash-QR.png"
                  className="mt-1 inline-flex items-center gap-1 text-[0.68rem] font-bold text-[#0b1e44] hover:underline"
                >
                  <Download className="h-3 w-3" />
                  Save QR
                </a>
              </div>

              <div className="w-full min-w-0 flex-1 space-y-2 text-[0.85rem]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Account Name</span>
                  <strong className="text-right">
                    {paymentSettings.gcashAccountName || '—'}
                  </strong>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2">
                  <span className="text-[var(--text-muted)]">GCash Number</span>
                  <div className="flex items-center gap-2">
                    <strong className="text-[var(--gold-light)]">
                      {paymentSettings.gcashNumber || '—'}
                    </strong>
                    {paymentSettings.gcashNumber && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy('gcash', paymentSettings.gcashNumber)
                        }
                        aria-label="Copy GCash number"
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition hover:border-[var(--border-gold)] hover:text-[var(--gold-light)]"
                      >
                        {copiedKey === 'gcash' ? (
                          <Check className="h-3.5 w-3.5 text-[var(--green)]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {paymentSettings.gcashNote && (
              <p className="mb-0 mt-3 text-[0.82rem] text-[var(--text-muted)]">
                {paymentSettings.gcashNote}
              </p>
            )}
          </div>
        )}

        {showWise && (
          <div className="mca-card-shadow rounded-[14px] border border-[var(--border-gold)] bg-[var(--surface)] p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[rgba(52,211,153,0.18)] text-[var(--green)]">
                  <Globe className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h3 className="m-0 text-[1.02rem] font-extrabold">Wise</h3>
                  <small className="text-[0.74rem] font-semibold text-[var(--text-muted)]">
                    Online / Foreign Enrollees
                  </small>
                </div>
              </div>
              <span className="rounded-full border border-[var(--border-gold)] bg-[rgba(212,175,55,0.16)] px-2.5 py-0.5 text-[0.7rem] font-bold text-[var(--gold-light)]">
                USD / Global
              </span>
            </div>

            <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3.5 text-[0.85rem]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">Wise Email</span>
                <div className="flex items-center gap-2">
                  <strong className="break-all text-right text-[var(--gold-light)]">
                    {paymentSettings.wiseDetail || '—'}
                  </strong>
                  {paymentSettings.wiseDetail && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy('wise', paymentSettings.wiseDetail)
                      }
                      aria-label="Copy Wise email"
                      className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition hover:border-[var(--border-gold)] hover:text-[var(--gold-light)]"
                    >
                      {copiedKey === 'wise' ? (
                        <Check className="h-3.5 w-3.5 text-[var(--green)]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2">
                <span className="text-[var(--text-muted)]">Beneficiary</span>
                <div className="flex items-center gap-2">
                  <strong className="text-right">
                    {paymentSettings.wiseAccountName || '—'}
                  </strong>
                  {paymentSettings.wiseAccountName && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          'wise-name',
                          paymentSettings.wiseAccountName
                        )
                      }
                      aria-label="Copy Wise beneficiary"
                      className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition hover:border-[var(--border-gold)] hover:text-[var(--gold-light)]"
                    >
                      {copiedKey === 'wise-name' ? (
                        <Check className="h-3.5 w-3.5 text-[var(--green)]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-2">
                <button
                  type="button"
                  onClick={() => setShowWiseBank((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1 text-[0.76rem] font-bold text-[var(--gold-light)] hover:underline"
                >
                  {showWiseBank ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                  {showWiseBank
                    ? 'Hide US Bank / Wire Details'
                    : 'Show US Bank / Wire Details (ACH / SWIFT)'}
                </button>

                {showWiseBank && (
                  <div className="mt-2 grid grid-cols-1 gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 text-[0.78rem] sm:grid-cols-2">
                    {[
                      {
                        k: 'acct',
                        label: 'Account Number',
                        val:
                          paymentSettings.wiseBankAccountNumber ||
                          '219905903692',
                      },
                      {
                        k: 'route',
                        label: 'Routing Number',
                        val: paymentSettings.wiseRoutingNumber || '101019628',
                      },
                      {
                        k: 'swift',
                        label: 'SWIFT / BIC',
                        val: paymentSettings.wiseSwiftBic || 'TRWIUS35XXX',
                      },
                      {
                        k: 'bank',
                        label: 'Bank Name & Address',
                        val:
                          paymentSettings.wiseBankNameAddress ||
                          'Wise US Inc, 108 W 13th St, Wilmington, DE, 19801, United States',
                      },
                    ].map((row) => (
                      <div
                        key={row.k}
                        className="flex items-start justify-between gap-1.5"
                      >
                        <div className="min-w-0">
                          <span className="block text-[0.68rem] text-[var(--text-muted)]">
                            {row.label}
                          </span>
                          <strong className="break-words">{row.val}</strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(`panel-${row.k}`, row.val)}
                          aria-label={`Copy ${row.label}`}
                          className="mt-1 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded border border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] hover:border-[var(--border-gold)] hover:text-[var(--gold-light)]"
                        >
                          {copiedKey === `panel-${row.k}` ? (
                            <Check className="h-3 w-3 text-[var(--green)]" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {paymentSettings.wiseNote && (
              <p className="mb-0 mt-3 text-[0.82rem] text-[var(--text-muted)]">
                {paymentSettings.wiseNote}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
