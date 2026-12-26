import React from 'react';
import { Award, CalendarCheck, Compass } from 'lucide-react';
import type { HeroData, PhotoPosition, RouteId, Testimonial } from '../types';
import {
  FALLBACK_COACH_SVG,
  parseHeadlineParts,
} from '../data/defaultSiteData';
import { AutoFitPhoto } from './AutoFitPhoto';
import { TestimonialsCarousel } from './TestimonialsCarousel';

const WHY_CHOOSE_MCA = [
  {
    icon: Award,
    title: 'Proven Chess Coach',
    desc: 'Learn directly from an Arena Grandmaster, National Chess Trainer, Licensed Teacher, and 7-time MIMAROPA Champion with 20+ years of experience.',
  },
  {
    icon: Compass,
    title: 'Personalized Learning',
    desc: 'Lessons tailored to your age, skill level, and goals—from complete beginners to regional and national competitors.',
  },
  {
    icon: CalendarCheck,
    title: 'Flexible Options',
    desc: 'Book flexible 1-on-1 online lessons via Zoom with time zone support, or join face-to-face classes in Calapan City.',
  },
];

interface HomePageProps {
  hero: HeroData;
  testimonials: Testimonial[];
  coachSrc: string;
  photoPos?: PhotoPosition;
  onNavigate: (route: RouteId) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  hero,
  testimonials,
  coachSrc,
  photoPos = 'top',
  onNavigate,
}) => {
  const headlineParts = parseHeadlineParts(hero.headline);

  return (
    <section className="mca-page-fade relative overflow-hidden py-14 lg:py-16">
      <div
        className="mca-board-bg pointer-events-none absolute inset-0"
        aria-hidden="true"
      />
      <div className="mca-container relative">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.12fr_0.88fr]">
          <div>
            <h1 className="mb-4 text-[clamp(2.15rem,4.1vw,3.3rem)] font-extrabold leading-[1.15] tracking-[-0.03em]">
              {headlineParts.line1}
              {headlineParts.goldLine && (
                <>
                  <br />
                  <span className="text-[var(--gold-light)]">
                    {headlineParts.goldLine}
                  </span>
                </>
              )}
            </h1>

            <p className="mb-4 max-w-[58ch] text-[1.03rem] text-[var(--text-muted)]">
              {hero.lead}
            </p>

            <div className="mb-6 flex flex-wrap gap-2">
              <span className="rounded-full border border-[var(--border-gold)] bg-[rgba(212,175,55,0.16)] px-3 py-1.5 text-[0.75rem] font-semibold text-[var(--gold-light)]">
                {hero.badge1}
              </span>
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[0.75rem] font-semibold text-[var(--text-muted)]">
                {hero.badge2}
              </span>
            </div>

            <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:gap-3">
              <button
                type="button"
                onClick={() => onNavigate('book-online')}
                className="mca-btn-primary inline-flex cursor-pointer items-center justify-center rounded-[10px] px-3 py-3 text-center text-[0.8rem] font-bold leading-tight transition hover:-translate-y-px hover:brightness-105 sm:px-6 sm:py-3.5 sm:text-[0.96rem]"
              >
                Book Online 1-on-1
              </button>
              <button
                type="button"
                onClick={() => onNavigate('programs')}
                className="mca-btn-secondary inline-flex cursor-pointer items-center justify-center rounded-[10px] px-3 py-3 text-center text-[0.8rem] font-bold leading-tight transition hover:-translate-y-px hover:brightness-105 sm:px-6 sm:py-3.5 sm:text-[0.96rem]"
              >
                View Programs &amp; Rates
              </button>
            </div>
          </div>

          <aside className="mca-coach-hero-card overflow-hidden rounded-[18px]">
            <AutoFitPhoto
              src={coachSrc}
              fallbackSrc={FALLBACK_COACH_SVG}
              alt="Arena Grandmaster Nezil Arj M. Merilles at the chessboard"
              position={photoPos}
              minRatio={1.5}
              maxRatio={1.6}
              priority
              className="mca-coach-photo-frame"
            />

            <div className="p-4">
              <h2 className="m-0 text-[1.3rem] font-extrabold leading-tight tracking-[-0.025em]">
                {hero.coachName}
              </h2>
              <p className="mb-3 mt-1 text-[0.8rem] font-semibold text-[var(--gold-light)]">
                {hero.coachPill}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {hero.stats.map((st, idx) => (
                  <div
                    key={idx}
                    className="rounded-[9px] border border-[var(--border)] bg-[var(--bg-alt)] px-2.5 py-2"
                  >
                    <strong className="block text-[0.95rem] font-extrabold leading-tight text-[var(--gold-light)]">
                      {st.num}
                    </strong>
                    <span className="block text-[0.76rem] font-semibold leading-snug">
                      {st.title}
                    </span>
                    <small className="block text-[0.68rem] leading-snug text-[var(--text-muted)]">
                      {st.sub}
                    </small>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <blockquote className="mx-0 my-12 border-y border-[var(--border-gold)] py-5 text-center text-[0.86rem] font-bold tracking-[0.06em] text-[var(--gold-light)] sm:text-[0.92rem]">
          {hero.motto}
        </blockquote>

        <div className="mb-14">
          <div className="mx-auto mb-8 max-w-[66ch] text-center">
            <h2 className="mb-2.5 mt-0 text-[clamp(1.65rem,3vw,2.25rem)] font-extrabold leading-tight tracking-[-0.025em]">
              Why Choose{' '}
              <span className="text-[var(--gold-light)]">
                Merilles Chess Academy?
              </span>
            </h2>
            <p className="m-0 text-[0.96rem] leading-relaxed text-[var(--text-muted)]">
              We pair real tournament experience with patient, structured
              teaching—helping every student learn with confidence at their own
              pace and schedule.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
            {WHY_CHOOSE_MCA.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="mca-card-shadow flex h-full flex-col rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-4 transition hover:-translate-y-0.5 md:p-6"
                >
                  <div className="mb-2 flex items-center gap-3 md:mb-0 md:block">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--border-gold)] bg-[rgba(212,175,55,0.14)] text-[var(--gold-light)] md:mb-4 md:h-11 md:w-11">
                      <Icon
                        className="h-5 w-5 md:h-5.5 md:w-5.5"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                    </span>
                    <h3 className="m-0 text-[1.06rem] font-extrabold leading-snug tracking-[-0.02em] md:mb-2 md:text-[1.12rem]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="m-0 text-[0.88rem] leading-relaxed text-[var(--text-muted)] md:text-[0.9rem]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <TestimonialsCarousel testimonials={testimonials} />
      </div>
    </section>
  );
};
