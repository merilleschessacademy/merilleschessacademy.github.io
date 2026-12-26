import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { Testimonial } from '../types';

interface TestimonialsCarouselProps {
  testimonials: Testimonial[];
  className?: string;
}

const GAP_PX = 20;
const TRANSITION_MS = 650;

export const TestimonialsCarousel: React.FC<TestimonialsCarouselProps> = ({
  testimonials,
  className = '',
}) => {
  const count = testimonials.length;
  const viewportRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  // Track index inside tripled list [0 .. 3*count - 1]; middle copy starts at count
  const [trackIdx, setTrackIdx] = useState(() => (count > 1 ? count : 0));
  const [animate, setAnimate] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const snapTimerRef = useRef<number | null>(null);

  const extended = useMemo(() => {
    if (count <= 1) return testimonials;
    return [...testimonials, ...testimonials, ...testimonials];
  }, [testimonials, count]);

  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => setViewportWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Keep trackIdx aligned if testimonials count changes
  useEffect(() => {
    if (count > 1) {
      setAnimate(false);
      setTrackIdx(count);
    } else {
      setTrackIdx(0);
    }
  }, [count]);

  // Clear pending snap timer on unmount
  useEffect(() => {
    return () => {
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
    };
  }, []);

  // Re-enable animation on the frame right after an invisible boundary reset
  useEffect(() => {
    if (animate) return;
    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setAnimate(true));
    });
    return () => window.cancelAnimationFrame(raf);
  }, [animate]);

  const scheduleBoundaryNormalize = (nextIdx: number) => {
    if (count <= 1) return;
    if (snapTimerRef.current !== null) {
      window.clearTimeout(snapTimerRef.current);
    }
    if (nextIdx >= count * 2 || nextIdx < count) {
      snapTimerRef.current = window.setTimeout(() => {
        const normalized = ((nextIdx % count) + count) % count + count;
        setAnimate(false);
        setTrackIdx(normalized);
        snapTimerRef.current = null;
      }, TRANSITION_MS + 30);
    }
  };

  const goToTrackIdx = (nextIdx: number) => {
    if (count <= 1) return;
    setAnimate(true);
    setTrackIdx(nextIdx);
    scheduleBoundaryNormalize(nextIdx);
  };

  const handleStep = (dir: -1 | 1) => {
    if (count <= 1) return;
    goToTrackIdx(trackIdx + dir);
  };

  // Auto-advance (only Pause button pauses it — no hover pause)
  useEffect(() => {
    if (userPaused || count <= 1) return;
    const id = window.setInterval(() => {
      setAnimate(true);
      setTrackIdx((prev) => {
        const next = prev + 1;
        scheduleBoundaryNormalize(next);
        return next;
      });
    }, 4500);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userPaused, count]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.targetTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const dx = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) >= 42) {
      handleStep(dx < 0 ? 1 : -1);
    }
  };

  if (!count) return null;

  const activeRealIdx = ((trackIdx % count) + count) % count;

  const handleSelectDot = (targetRealIdx: number) => {
    if (targetRealIdx === activeRealIdx || count <= 1) return;
    let delta = targetRealIdx - activeRealIdx;
    if (delta > count / 2) delta -= count;
    if (delta < -count / 2) delta += count;
    goToTrackIdx(trackIdx + delta);
  };

  // Responsive card width so center card is cleanly spotlighted with side peeks on desktop/tablet
  const isMobile = viewportWidth > 0 && viewportWidth < 768;
  const cardWidth =
    viewportWidth === 0
      ? 360
      : isMobile
        ? Math.max(260, viewportWidth - 16)
        : Math.min(430, Math.max(300, Math.round(viewportWidth * 0.42)));

  const stepPx = cardWidth + GAP_PX;
  // Center the active card inside the viewport container
  const translateX =
    viewportWidth > 0
      ? viewportWidth / 2 - (trackIdx * stepPx + cardWidth / 2)
      : 0;

  return (
    <div className={className}>
      <div className="mb-4">
        <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
          Student &amp; Parent Stories
        </span>
        <h2 className="m-0 text-[1.6rem] font-extrabold tracking-[-0.025em]">
          What Our Students &amp; Parents Say
        </h2>
      </div>

      {/* Continuous Spotlight Track — zero unmounting, zero blinking */}
      <div
        ref={viewportRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative overflow-hidden py-5"
      >
        <div
          className="flex items-stretch will-change-transform"
          style={{
            gap: `${GAP_PX}px`,
            transform: `translate3d(${translateX}px, 0, 0)`,
            transition: animate
              ? `transform ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
              : 'none',
          }}
        >
          {extended.map((t, idx) => {
            const isActive = idx === trackIdx;
            const realIdx = ((idx % count) + count) % count;
            return (
              <article
                key={`${realIdx}-${idx}`}
                onClick={!isActive ? () => goToTrackIdx(idx) : undefined}
                aria-current={isActive ? 'true' : undefined}
                aria-hidden={idx < count || idx >= count * 2}
                className={`flex shrink-0 flex-col justify-between gap-4 rounded-2xl border p-5 will-change-transform sm:p-6 ${
                  isActive
                    ? 'mca-card-shadow z-10 border-[var(--border-gold)] bg-[var(--surface)] opacity-100 ring-1 ring-[var(--border-gold)]/40'
                    : 'cursor-pointer border-[var(--border)] bg-[var(--surface)] opacity-45 hover:opacity-75'
                }`}
                style={{
                  width: `${cardWidth}px`,
                  transform: isMobile
                    ? isActive
                      ? 'scale(1)'
                      : 'scale(0.95)'
                    : isActive
                      ? 'scale(1.05)'
                      : 'scale(0.9)',
                  transition: animate
                    ? `transform ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1), border-color 400ms ease, box-shadow 400ms ease`
                    : 'none',
                }}
              >
                <div>
                  <div className="mb-2.5 flex items-start justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-bold transition-colors duration-300 ${
                        isActive
                          ? 'border border-[var(--border-gold)] bg-[rgba(212,175,55,0.18)] text-[0.72rem] text-[var(--gold-light)]'
                          : 'border border-[var(--border)] bg-[var(--bg-alt)] text-[0.68rem] text-[var(--text-muted)]'
                      }`}
                    >
                      {t.tag}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`select-none font-serif text-[2.2rem] leading-[0.65] transition-colors duration-300 ${
                        isActive
                          ? 'text-[var(--gold-light)]'
                          : 'text-[var(--text-muted)]/40'
                      }`}
                    >
                      “
                    </span>
                  </div>

                  <p
                    className={`m-0 text-[0.9rem] leading-relaxed transition-colors duration-300 sm:text-[0.94rem] ${
                      isActive
                        ? 'font-medium text-[var(--text)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    “{t.text}”
                  </p>
                </div>

                <div className="flex items-center gap-3 border-t border-[var(--border)] pt-3">
                  <span className="mca-avatar grid h-[40px] w-[40px] shrink-0 place-items-center rounded-full text-[0.84rem] font-extrabold">
                    {t.initials || t.author.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <strong className="block truncate text-[0.92rem]">
                      {t.author}
                    </strong>
                    <small className="text-[0.76rem] text-[var(--text-muted)]">
                      {t.role}
                    </small>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Lower Footer Row: Centered Pagination Dots + Right-Aligned Arrow & Pause Controls */}
      <div className="mt-3 grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <div className="hidden sm:block" aria-hidden="true" />
        {count > 1 ? (
          <div
            className="flex flex-wrap items-center justify-center gap-1.5"
            role="tablist"
            aria-label="Testimonials navigation"
          >
            {testimonials.map((t, idx) => {
              const selected = idx === activeRealIdx;
              return (
                <button
                  key={`${t.author}-dot-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`View testimonial ${idx + 1}: ${t.author}`}
                  onClick={() => handleSelectDot(idx)}
                  className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                    selected
                      ? 'w-7 bg-[var(--gold)]'
                      : 'w-2 bg-[var(--text-muted)]/35 hover:bg-[var(--gold-light)]/75'
                  }`}
                />
              );
            })}
          </div>
        ) : (
          <span aria-hidden="true" />
        )}

        <div className="flex items-center justify-end gap-2 sm:col-start-3">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous testimonial"
            className="mca-btn-secondary inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition hover:-translate-y-px hover:brightness-110"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? 'Play testimonials' : 'Pause testimonials'}
            aria-pressed={userPaused}
            className={`${
              userPaused ? 'mca-btn-primary' : 'mca-btn-secondary'
            } inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-[0.8rem] font-bold transition hover:-translate-y-px hover:brightness-110`}
          >
            {userPaused ? (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                Play
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next testimonial"
            className="mca-btn-secondary inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition hover:-translate-y-px hover:brightness-110"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
