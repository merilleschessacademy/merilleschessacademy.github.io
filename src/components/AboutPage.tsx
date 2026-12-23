import React from 'react';
import { Award, CheckCircle2, Flame, Timer, Trophy, Zap } from 'lucide-react';
import type { HeroData, PhotoPosition, RouteId } from '../types';
import {
  DEFAULT_COACH_RATINGS,
  FALLBACK_COACH_SVG,
} from '../data/defaultSiteData';
import { AutoFitPhoto } from './AutoFitPhoto';

interface AboutPageProps {
  hero: HeroData;
  coachSrc: string;
  photoPos?: PhotoPosition;
  onNavigate: (route: RouteId) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  hero,
  coachSrc,
  photoPos = 'top',
  onNavigate,
}) => {
  const ratings = { ...DEFAULT_COACH_RATINGS, ...(hero.ratings || {}) };
  const FIDE_RATINGS = [
    { label: 'Standard', value: ratings.fideStandard || '—', highlight: false },
    { label: 'Rapid', value: ratings.fideRapid || '—', highlight: true },
  ];
  const CHESSCOM_RATINGS = [
    { label: 'Rapid', value: ratings.chesscomRapid || '—', icon: Timer },
    { label: 'Blitz', value: ratings.chesscomBlitz || '—', icon: Zap },
    { label: 'Bullet', value: ratings.chesscomBullet || '—', icon: Flame },
  ];
  const LICHESS_RATINGS = [
    { label: 'Rapid', value: ratings.lichessRapid || '—', icon: Timer },
    { label: 'Blitz', value: ratings.lichessBlitz || '—', icon: Zap },
    { label: 'Bullet', value: ratings.lichessBullet || '—', icon: Flame },
  ];
  return (
    <section className="mca-page-fade">
      <div className="mca-page-header mb-10 pb-8 pt-10">
        <div className="mca-container text-center">
          <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
            Meet Your Coach
          </span>
          <h1 className="mb-1.5 text-[clamp(1.9rem,3.6vw,2.75rem)] font-extrabold leading-[1.15] tracking-[-0.025em]">
            {hero.bioHeading}
          </h1>
          <p className="mx-auto my-0 max-w-[64ch] text-[var(--text-muted)]">
            20+ years of playing, coaching, and guiding chess students of all
            ages.
          </p>
        </div>
      </div>

      <div className="mca-container pb-16">
        <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-[0.86fr_1.14fr]">
          <div className="mca-card-shadow rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-4">
            <AutoFitPhoto
              src={coachSrc}
              fallbackSrc={FALLBACK_COACH_SVG}
              alt="AGM Nezil Merilles competing over the chessboard"
              position={photoPos}
              className="rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)]"
            />
          </div>

          <div className="space-y-4 leading-relaxed text-[var(--text-muted)]">
            <h2 className="m-0 text-[1.45rem] font-extrabold tracking-[-0.02em] text-[var(--text)]">
              About Coach
            </h2>
            <p>{hero.bioPara1}</p>
            <p>{hero.bioPara2}</p>
            {hero.bioPara3 && <p>{hero.bioPara3}</p>}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('programs')}
                className="mca-btn-primary cursor-pointer rounded-[10px] px-5 py-2.5 text-[0.88rem] font-bold transition hover:-translate-y-px hover:brightness-105"
              >
                Explore Programs
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="mca-btn-secondary cursor-pointer rounded-[10px] px-5 py-2.5 text-[0.88rem] font-bold transition hover:-translate-y-px hover:brightness-105"
              >
                Contact Coach
              </button>
            </div>
          </div>
        </div>

        {/* Titles & Credentials Grid */}
        {hero.credentials.length > 0 && (
          <div className="mca-card-shadow mt-8 rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-5">
            <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="m-0 text-[1.22rem] font-extrabold tracking-[-0.02em]">
                  Titles, Licenses &amp; Achievements
                </h2>
                <p className="mb-0 mt-0.5 text-[0.82rem] text-[var(--text-muted)]">
                  Competitive highlights and national coaching credentials
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {hero.credentials.map((cred, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] px-3.5 py-2.5 transition hover:border-[var(--border-gold)]"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[var(--border-gold)] bg-[rgba(212,175,55,0.12)] text-[var(--gold-light)]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </span>
                  <strong className="text-[0.86rem] font-bold leading-snug text-[var(--text)]">
                    {cred}
                  </strong>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Compact Official Ratings Card */}
        <div className="mca-card-shadow mt-6 rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-5">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="m-0 text-[1.22rem] font-extrabold tracking-[-0.02em]">
                Official Ratings
              </h2>
              <p className="mb-0 mt-0.5 text-[0.82rem] text-[var(--text-muted)]">
                Verified FIDE, Chess.com, and Lichess ratings
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[0.78fr_1.11fr_1.11fr]">
            {/* FIDE Rating */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3.5">
              <div className="mb-2.5 flex items-center gap-2">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-[var(--border-gold)] bg-[rgba(212,175,55,0.12)] text-[var(--gold-light)]">
                  <Award className="h-3.5 w-3.5" />
                </span>
                <span className="text-[0.85rem] font-bold text-[var(--text)]">
                  FIDE Rating
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {FIDE_RATINGS.map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-lg border px-3 py-2 ${
                      item.highlight
                        ? 'border-[var(--border-gold)] bg-[rgba(212,175,55,0.08)]'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                      {item.label}
                    </span>
                    <strong
                      className={`mt-0.5 block text-[1.22rem] font-extrabold leading-tight tabular-nums ${
                        item.highlight
                          ? 'text-[var(--gold-light)]'
                          : 'text-[var(--text)]'
                      }`}
                    >
                      {item.value}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Chess.com Peak */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3.5">
              <div className="mb-2.5 flex items-center gap-2">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-[rgba(52,211,153,0.35)] bg-[rgba(52,211,153,0.12)] text-[var(--green)]">
                  <Trophy className="h-3.5 w-3.5" />
                </span>
                <span className="text-[0.85rem] font-bold text-[var(--text)]">
                  Chess.com Peak
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {CHESSCOM_RATINGS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2"
                    >
                      <span className="flex items-center gap-1 text-[0.66rem] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                        <Icon className="h-3 w-3 text-[var(--gold-light)]" />
                        {item.label}
                      </span>
                      <strong className="mt-0.5 block text-[1.18rem] font-extrabold leading-tight tabular-nums text-[var(--text)]">
                        {item.value}
                      </strong>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Lichess Peak */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3.5">
              <div className="mb-2.5 flex items-center gap-2">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-[var(--border-gold)] bg-[rgba(212,175,55,0.12)] text-[var(--gold-light)]">
                  <Trophy className="h-3.5 w-3.5" />
                </span>
                <span className="text-[0.85rem] font-bold text-[var(--text)]">
                  Lichess Peak
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {LICHESS_RATINGS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2"
                    >
                      <span className="flex items-center gap-1 text-[0.66rem] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                        <Icon className="h-3 w-3 text-[var(--gold-light)]" />
                        {item.label}
                      </span>
                      <strong className="mt-0.5 block text-[1.18rem] font-extrabold leading-tight tabular-nums text-[var(--text)]">
                        {item.value}
                      </strong>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
