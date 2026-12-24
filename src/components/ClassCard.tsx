import React from 'react';
import type { ClassProgram, OnlineSlot, RouteId } from '../types';
import {
  formatApproxUsdFromPhp,
  formatF2FSlotsLabel,
  getStatusPillClasses,
} from '../data/defaultSiteData';

interface ClassCardProps {
  cls: ClassProgram;
  onlineSlots?: OnlineSlot[];
  isElitePage?: boolean;
  isEnrollmentPaused?: boolean;
  compact?: boolean;
  f2fSlotInfo?: {
    max: number;
    taken: number;
    remaining: number;
    hasSchedule: boolean;
  };
  onNavigate: (route: RouteId) => void;
  onEnrollClick?: () => void;
}

export const ClassCard: React.FC<ClassCardProps> = ({
  cls,
  isElitePage = false,
  isEnrollmentPaused = false,
  compact = false,
  f2fSlotInfo,
  onNavigate,
  onEnrollClick,
}) => {
  const statusLower = (cls.status || '').toLowerCase();
  const isClosed =
    isEnrollmentPaused ||
    statusLower.includes('closed') ||
    statusLower.includes('full') ||
    statusLower.includes('paused');
  const isAwaitingOrTba =
    statusLower.includes('awaiting') || statusLower.includes('tba');
  const isInquiryOnly = isClosed || isAwaitingOrTba;

  const ctaRoute: RouteId = isInquiryOnly ? 'contact' : 'book-online';

  const ctaLabel = isInquiryOnly
    ? isClosed
      ? 'Inquire About Availability →'
      : 'Inquire About Schedule →'
    : cls.isOnlineCalendar
      ? 'Enroll in Online 1-on-1 →'
      : isElitePage || cls.placement === 'elite'
        ? 'Enroll in Elite Class →'
        : 'Enroll in Face-to-Face →';

  const ctaButtonStyle = isInquiryOnly ? 'mca-btn-secondary' : 'mca-btn-primary';

  const handleCtaClick = () => {
    if (isInquiryOnly) {
      onNavigate('contact');
      return;
    }
    if (onEnrollClick) {
      onEnrollClick();
    } else {
      onNavigate(ctaRoute);
    }
  };

  const cardSurface = isElitePage
    ? 'mca-program-elite border'
    : cls.featured
      ? 'mca-program-featured border'
      : 'bg-[var(--surface)] border border-[var(--border)]';

  return (
    <article
      className={`${cardSurface} mca-card-shadow flex h-full flex-col rounded-[14px] ${
        compact ? 'p-4' : 'p-6'
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span
          className={`font-semibold text-[var(--text-muted)] ${
            compact ? 'text-[0.72rem]' : 'text-[0.78rem]'
          }`}
        >
          {cls.type}
        </span>
        <span
          className={`${
            isEnrollmentPaused
              ? 'bg-[rgba(248,113,113,0.18)] text-[var(--red)]'
              : getStatusPillClasses(cls.status)
          } shrink-0 rounded-full px-2 py-0.5 text-[0.68rem] font-bold`}
        >
          {isEnrollmentPaused ? 'Enrollment Paused' : cls.status}
        </span>
      </div>

      <h3
        className={`mb-2 font-extrabold leading-tight tracking-[-0.025em] ${
          compact ? 'text-[1.06rem]' : 'text-[1.22rem]'
        }`}
      >
        {cls.title}
      </h3>
      <p
        className={`mb-3.5 text-[var(--text-muted)] ${
          compact ? 'text-[0.82rem] leading-snug' : 'text-[0.91rem]'
        }`}
      >
        {cls.desc}
      </p>

      <ul className="mb-4 list-none border-t border-[var(--border)] p-0">
        <li
          className={`flex justify-between gap-2 border-b border-[var(--border)] ${
            compact ? 'py-1.5 text-[0.76rem]' : 'py-2 text-[0.84rem]'
          }`}
        >
          <span className="shrink-0 text-[var(--text-muted)]">
            {compact ? 'Days' : 'Schedule Days'}
          </span>
          <strong className="text-right">{cls.days}</strong>
        </li>
        <li
          className={`flex justify-between gap-2 border-b border-[var(--border)] ${
            compact ? 'py-1.5 text-[0.76rem]' : 'py-2 text-[0.84rem]'
          }`}
        >
          <span className="shrink-0 text-[var(--text-muted)]">
            {compact ? 'Time' : 'Class Time'}
          </span>
          <strong className="text-right">{cls.time}</strong>
        </li>
        <li
          className={`flex justify-between gap-2 border-b border-[var(--border)] ${
            compact ? 'py-1.5 text-[0.76rem]' : 'py-2 text-[0.84rem]'
          }`}
        >
          <span className="shrink-0 text-[var(--text-muted)]">Sessions</span>
          <strong className="text-right">{cls.sessions}</strong>
        </li>
        <li
          className={`flex justify-between gap-2 border-b border-[var(--border)] ${
            compact ? 'py-1.5 text-[0.76rem]' : 'py-2 text-[0.84rem]'
          }`}
        >
          <span className="shrink-0 text-[var(--text-muted)]">Duration</span>
          <strong className="text-right">{cls.duration}</strong>
        </li>
        <li
          className={`flex justify-between gap-2 border-b border-[var(--border)] ${
            compact ? 'py-1.5 text-[0.76rem]' : 'py-2 text-[0.84rem]'
          }`}
        >
          <span className="shrink-0 text-[var(--text-muted)]">
            {cls.isOnlineCalendar ||
            (cls.type || '').toLowerCase().includes('online')
              ? compact
                ? 'Platform'
                : 'Venue / Platform'
              : 'Venue'}
          </span>
          <strong className="text-right">{cls.venue}</strong>
        </li>
        {f2fSlotInfo &&
          f2fSlotInfo.hasSchedule &&
          !cls.isOnlineCalendar &&
          !isEnrollmentPaused && (
            <li
              className={`border-b border-[var(--border)] ${
                compact ? 'py-1.5 text-[0.76rem]' : 'py-2 text-[0.84rem]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-[var(--text-muted)]">
                  Available Slots
                </span>
                <strong
                  className={`text-right ${
                    f2fSlotInfo.remaining === 0
                      ? 'text-[var(--red)]'
                      : f2fSlotInfo.remaining <= 4
                        ? 'text-[var(--amber)]'
                        : 'text-[var(--green)]'
                  }`}
                >
                  {formatF2FSlotsLabel(f2fSlotInfo.remaining, f2fSlotInfo.max)}
                </strong>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-alt)]">
                <div
                  className={`h-full rounded-full transition-all ${
                    f2fSlotInfo.remaining === 0
                      ? 'bg-[var(--red)]'
                      : f2fSlotInfo.remaining <= 4
                        ? 'bg-[var(--amber)]'
                        : 'bg-[var(--green)]'
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (f2fSlotInfo.remaining / Math.max(1, f2fSlotInfo.max)) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
            </li>
          )}
      </ul>

      {(() => {
        const regularUsd = cls.isOnlineCalendar
          ? formatApproxUsdFromPhp(cls.rate)
          : null;
        const promoUsd =
          cls.isOnlineCalendar && cls.promoRate
            ? formatApproxUsdFromPhp(cls.promoRate)
            : null;
        const cleanRateSub = cls.isOnlineCalendar
          ? (cls.rateSub || '').replace(/\s*\(~?\$[\d,.]+\s*USD\)/i, '').trim()
          : cls.rateSub;

        if (cls.promoRate) {
          return (
            <div className="mt-auto flex flex-col gap-3">
              <div className="grid grid-cols-2 divide-x divide-[var(--border)] rounded-[10px] border border-[var(--border)] bg-[var(--bg-alt)]">
                <div className="px-3.5 py-3">
                  <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                    {cleanRateSub || 'Regular Rate'}
                  </span>
                  <div className="mt-0.5 text-[1.22rem] font-extrabold leading-tight tracking-[-0.02em] text-[var(--text)]">
                    {cls.rate}
                  </div>
                  {regularUsd && (
                    <span className="mt-0.5 block text-[0.72rem] font-medium text-[var(--text-muted)]">
                      {regularUsd}
                    </span>
                  )}
                </div>

                <div className="px-3.5 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-[0.7rem] font-bold uppercase tracking-[0.04em] text-[var(--gold-light)]">
                      {cls.promoLabel || 'Discounted'}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[1.22rem] font-extrabold leading-tight tracking-[-0.02em] text-[var(--gold-light)]">
                    {cls.promoRate}
                  </div>
                  <span className="mt-0.5 block text-[0.72rem] font-medium text-[var(--text-muted)]">
                    {[promoUsd, cls.promoNote].filter(Boolean).join(' · ')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCtaClick}
                className={`${ctaButtonStyle} inline-flex w-full cursor-pointer items-center justify-center rounded-[10px] font-bold transition hover:-translate-y-px hover:brightness-105 ${
                  compact ? 'px-3 py-2 text-[0.8rem]' : 'px-4 py-2.5 text-[0.88rem]'
                }`}
              >
                {ctaLabel}
              </button>
            </div>
          );
        }

        return (
          <div
            className={`mt-auto flex gap-3 ${
              compact
                ? 'flex-col items-stretch'
                : 'flex-wrap items-center justify-between'
            }`}
          >
            <div>
              <small className="block text-[0.72rem] text-[var(--text-muted)]">
                Coaching Rate
              </small>
              <div
                className={`font-extrabold tracking-[-0.02em] text-[var(--gold-light)] ${
                  compact ? 'text-[1.18rem]' : 'text-[1.35rem]'
                }`}
              >
                {cls.rate}{' '}
                <span className="text-[0.74rem] font-medium text-[var(--text-muted)]">
                  {[cleanRateSub, regularUsd].filter(Boolean).join(' · ')}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCtaClick}
              className={`${ctaButtonStyle} inline-flex cursor-pointer items-center justify-center rounded-[10px] font-bold transition hover:-translate-y-px hover:brightness-105 ${
                compact ? 'w-full px-3 py-2 text-[0.8rem]' : 'px-4 py-2.5 text-[0.88rem]'
              }`}
            >
              {ctaLabel}
            </button>
          </div>
        );
      })()}
    </article>
  );
};
