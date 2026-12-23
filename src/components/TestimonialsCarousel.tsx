import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { Testimonial } from '../types';

interface TestimonialsCarouselProps {
  testimonials: Testimonial[];
  className?: string;
}

export const TestimonialsCarousel: React.FC<TestimonialsCarouselProps> = ({
  testimonials,
  className = '',
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const floatScrollRef = useRef(0);
  const resumeAtRef = useRef(0);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const isEffectivelyPaused = userPaused || isHoverPaused;

  const getMetrics = (track: HTMLDivElement) => {
    const firstCard = track.firstElementChild as HTMLElement | null;
    const secondCard = track.children[1] as HTMLElement | null;
    const stepSize =
      firstCard && secondCard
        ? secondCard.offsetLeft - firstCard.offsetLeft
        : firstCard
          ? firstCard.getBoundingClientRect().width + 20
          : 370;
    const halfWidth = testimonials.length * stepSize;
    return { stepSize, halfWidth };
  };

  useEffect(() => {
    const el = scrollContainerRef.current;
    const track = trackRef.current;
    if (!el || !track || testimonials.length === 0) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 42;
    floatScrollRef.current = el.scrollLeft;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const isTempPaused = now < resumeAtRef.current;
      if (!isEffectivelyPaused && !isTempPaused) {
        const { halfWidth } = getMetrics(track);
        if (halfWidth > 0) {
          if (Math.abs(el.scrollLeft - floatScrollRef.current) > 2) {
            floatScrollRef.current = el.scrollLeft;
          }
          floatScrollRef.current += speedPxPerSec * dt;
          if (floatScrollRef.current >= halfWidth) {
            floatScrollRef.current -= halfWidth;
          }
          el.scrollLeft = floatScrollRef.current;
        }
      } else {
        floatScrollRef.current = el.scrollLeft;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isEffectivelyPaused, testimonials.length]);

  const handleManualSlide = (dir: -1 | 1) => {
    const el = scrollContainerRef.current;
    const track = trackRef.current;
    if (!el || !track || testimonials.length === 0) return;

    resumeAtRef.current = performance.now() + 2600;

    const { stepSize, halfWidth } = getMetrics(track);
    let currentLeft = el.scrollLeft;

    if (halfWidth > 0) {
      if (dir === -1 && currentLeft < stepSize * 0.5) {
        currentLeft += halfWidth;
        el.scrollLeft = currentLeft;
      } else if (dir === 1 && currentLeft >= halfWidth) {
        currentLeft -= halfWidth;
        el.scrollLeft = currentLeft;
      }
    }

    const currentIdx = currentLeft / stepSize;
    const targetIdx =
      dir === 1
        ? Math.floor(currentIdx + 0.08) + 1
        : Math.ceil(currentIdx - 0.08) - 1;
    const targetLeft = Math.max(0, Math.round(targetIdx * stepSize));

    floatScrollRef.current = targetLeft;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  if (!testimonials.length) return null;

  return (
    <div className={className}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
            Student &amp; Parent Stories
          </span>
          <h2 className="m-0 text-[1.6rem] font-extrabold tracking-[-0.025em]">
            What Our Students &amp; Parents Say
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleManualSlide(-1)}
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
            onClick={() => handleManualSlide(1)}
            aria-label="Next testimonial"
            className="mca-btn-secondary inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition hover:-translate-y-px hover:brightness-110"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        onMouseEnter={() => setIsHoverPaused(true)}
        onMouseLeave={() => setIsHoverPaused(false)}
        onFocus={() => setIsHoverPaused(true)}
        onBlur={() => setIsHoverPaused(false)}
        onTouchStart={() => setIsHoverPaused(true)}
        onTouchEnd={() => setIsHoverPaused(false)}
        className="mca-testimonial-marquee py-1"
      >
        <div ref={trackRef} className="mca-testimonial-track">
          {[...testimonials, ...testimonials].map((t, idx) => (
            <article
              key={`${t.author}-${idx}`}
              aria-hidden={idx >= testimonials.length}
              className="flex w-[320px] shrink-0 flex-col justify-between gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 sm:w-[350px]"
            >
              <div>
                <span className="mb-2.5 inline-block rounded-full border border-[var(--border-gold)] bg-[rgba(212,175,55,0.16)] px-2.5 py-1 text-[0.72rem] font-bold text-[var(--gold-light)]">
                  {t.tag}
                </span>
                <p className="m-0 text-[0.9rem] text-[var(--text-muted)]">
                  “{t.text}”
                </p>
              </div>
              <div className="flex items-center gap-3 border-t border-[var(--border)] pt-3">
                <span className="mca-avatar grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full text-[0.82rem] font-extrabold">
                  {t.initials || t.author.slice(0, 2).toUpperCase()}
                </span>
                <div>
                  <strong className="block text-[0.9rem]">{t.author}</strong>
                  <small className="text-[0.78rem] text-[var(--text-muted)]">
                    {t.role}
                  </small>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
