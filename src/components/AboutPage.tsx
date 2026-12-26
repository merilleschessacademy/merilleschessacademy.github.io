import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronUp,
  Flame,
  Medal,
  ShieldCheck,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import type {
  AchievementScope,
  CoachAchievementGroup,
  HeroData,
  PhotoPosition,
  RouteId,
} from '../types';
import {
  COACH_ACHIEVEMENT_GROUPS,
  DEFAULT_COACH_RATINGS,
  FALLBACK_COACH_SVG,
} from '../data/defaultSiteData';
import { AutoFitPhoto } from './AutoFitPhoto';

const SCOPE_STYLES: Record<AchievementScope, string> = {
  International:
    'border-[rgba(192,132,252,0.4)] bg-[rgba(192,132,252,0.12)] text-[#d8b4fe]',
  National:
    'border-[var(--border-gold)] bg-[rgba(212,175,55,0.12)] text-[var(--gold-light)]',
  Regional:
    'border-[rgba(56,189,248,0.38)] bg-[rgba(56,189,248,0.12)] text-[#7dd3fc]',
  Provincial:
    'border-[rgba(96,165,250,0.38)] bg-[rgba(96,165,250,0.12)] text-[#93c5fd]',
  Official:
    'border-[rgba(52,211,153,0.4)] bg-[rgba(52,211,153,0.12)] text-[var(--green)]',
  City: 'border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)]',
};

const GROUP_ICONS: Record<CoachAchievementGroup['id'], React.ElementType> = {
  leadership: ShieldCheck,
  tournaments: Trophy,
  youth: Medal,
};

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
  const achievementGroups = useMemo(
    () =>
      hero.achievementGroups && hero.achievementGroups.length > 0
        ? hero.achievementGroups
        : COACH_ACHIEVEMENT_GROUPS,
    [hero.achievementGroups]
  );
  const [activeGroupId, setActiveGroupId] = useState<
    CoachAchievementGroup['id'] | null
  >(null);
  const totalAchievements = useMemo(
    () => achievementGroups.reduce((sum, g) => sum + g.items.length, 0),
    [achievementGroups]
  );
  const activeGroup = useMemo(
    () =>
      activeGroupId
        ? achievementGroups.find((g) => g.id === activeGroupId) || null
        : null,
    [achievementGroups, activeGroupId]
  );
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
              alt="Arena Grandmaster Nezil Arj M. Merilles"
              position={photoPos}
              priority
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

        {/* Unified Coach Credentials, Official Ratings & Achievements Card */}
        <div className="mca-card-shadow mt-6 rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] px-4 py-4 sm:px-6 sm:py-5">
          {/* 1. Titles, Licenses & Highlights */}
          {hero.credentials.length > 0 && (
            <div>
              <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="m-0 text-[1rem] font-extrabold tracking-[-0.015em] text-[var(--gold-light)]">
                  Titles, Licenses &amp; Highlights
                </h2>
                <span className="text-[0.74rem] text-[var(--text-muted)]">
                  Key national coaching credentials
                </span>
              </div>

              <div className="divide-y divide-[var(--border)] sm:grid sm:grid-cols-2 sm:gap-2 sm:divide-y-0 lg:grid-cols-3">
                {hero.credentials.map((cred, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 py-1.5 sm:items-center sm:gap-2.5 sm:rounded-lg sm:border sm:border-[var(--border)] sm:bg-[var(--bg-alt)] sm:px-3 sm:py-2 sm:transition sm:hover:border-[var(--border-gold)]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[var(--gold-light)] sm:mt-0 sm:h-3.5 sm:w-3.5" />
                    <strong className="text-[0.78rem] font-semibold leading-snug text-[var(--text)] sm:text-[0.81rem]">
                      {cred}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Official Ratings */}
          <div
            className={
              hero.credentials.length > 0
                ? 'mt-4 border-t border-[var(--border)] pt-4'
                : ''
            }
          >
            <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="m-0 text-[1rem] font-extrabold tracking-[-0.015em] text-[var(--gold-light)]">
                Official Ratings
              </h3>
              <span className="text-[0.74rem] text-[var(--text-muted)]">
                Verified FIDE, Chess.com Peak &amp; Lichess Peak
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-[0.82fr_1.09fr_1.09fr]">
              {/* FIDE Rating */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] px-3.5 py-2.5">
                <div className="mb-2 flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-[var(--gold-light)]" />
                  <span className="text-[0.78rem] font-bold text-[var(--text)]">
                    FIDE Rating
                  </span>
                </div>
                <div className="grid grid-cols-2 divide-x divide-[var(--border)]">
                  {FIDE_RATINGS.map((item, idx) => (
                    <div
                      key={item.label}
                      className={idx === 0 ? 'pr-3' : 'pl-3'}
                    >
                      <span className="block text-[0.64rem] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                        {item.label}
                      </span>
                      <strong className="mt-0.5 block text-[1.12rem] font-extrabold leading-tight tabular-nums text-[var(--text)] sm:text-[1.2rem]">
                        {item.value}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chess.com Peak */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] px-3.5 py-2.5">
                <div className="mb-2 flex items-center gap-1.5">
                  <Trophy className="h-3.5 w-3.5 text-[var(--gold-light)]" />
                  <span className="text-[0.78rem] font-bold text-[var(--text)]">
                    Chess.com Peak
                  </span>
                </div>
                <div className="grid grid-cols-3 divide-x divide-[var(--border)]">
                  {CHESSCOM_RATINGS.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className={
                          idx === 0 ? 'pr-2.5' : idx === 1 ? 'px-2.5' : 'pl-2.5'
                        }
                      >
                        <span className="flex items-center gap-1 text-[0.62rem] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                          <Icon className="h-2.5 w-2.5 text-[var(--gold-light)]" />
                          {item.label}
                        </span>
                        <strong className="mt-0.5 block text-[1.1rem] font-extrabold leading-tight tabular-nums text-[var(--text)] sm:text-[1.18rem]">
                          {item.value}
                        </strong>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Lichess Peak */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] px-3.5 py-2.5">
                <div className="mb-2 flex items-center gap-1.5">
                  <Trophy className="h-3.5 w-3.5 text-[var(--gold-light)]" />
                  <span className="text-[0.78rem] font-bold text-[var(--text)]">
                    Lichess Peak
                  </span>
                </div>
                <div className="grid grid-cols-3 divide-x divide-[var(--border)]">
                  {LICHESS_RATINGS.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className={
                          idx === 0 ? 'pr-2.5' : idx === 1 ? 'px-2.5' : 'pl-2.5'
                        }
                      >
                        <span className="flex items-center gap-1 text-[0.62rem] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                          <Icon className="h-2.5 w-2.5 text-[var(--gold-light)]" />
                          {item.label}
                        </span>
                        <strong className="mt-0.5 block text-[1.1rem] font-extrabold leading-tight tabular-nums text-[var(--text)] sm:text-[1.18rem]">
                          {item.value}
                        </strong>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Achievements Record (expandable by category) */}
          <div className="mt-4 border-t border-[var(--border)] pt-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <div className="flex items-baseline gap-1.5">
                  <h3 className="m-0 text-[1rem] font-extrabold tracking-[-0.015em] text-[var(--gold-light)]">
                    Achievements Record
                  </h3>
                  <span className="text-[0.7rem] font-semibold tabular-nums text-[var(--text-muted)]">
                    {totalAchievements}
                  </span>
                </div>

                <div
                  className="flex flex-wrap gap-1.5"
                  role="tablist"
                  aria-label="Achievement categories"
                >
                  {achievementGroups.map((group) => {
                    const Icon = GROUP_ICONS[group.id];
                    const isActive = activeGroup?.id === group.id;
                    return (
                      <button
                        key={group.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() =>
                          setActiveGroupId((prev) =>
                            prev === group.id ? null : group.id
                          )
                        }
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[0.71rem] font-bold transition sm:px-2.5 sm:py-1 sm:text-[0.73rem] ${
                          isActive
                            ? 'border-[var(--border-gold)] bg-[rgba(212,175,55,0.14)] text-[var(--gold-light)]'
                            : 'border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] hover:border-[var(--border-gold)] hover:text-[var(--text)]'
                        }`}
                      >
                        <Icon className="h-3 w-3 shrink-0" />
                        <span>{group.shortLabel}</span>
                        <span className="text-[0.65rem] tabular-nums opacity-80">
                          {group.items.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeGroup && (
                <button
                  type="button"
                  onClick={() => setActiveGroupId(null)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg-alt)] px-2 py-0.5 text-[0.7rem] font-bold text-[var(--text-muted)] transition hover:border-[var(--border-gold)] hover:text-[var(--text)]"
                >
                  Minimize
                  <ChevronUp className="h-3 w-3" />
                </button>
              )}
            </div>

            {activeGroup && (
              <div className="mt-2.5 grid grid-cols-1 border-t border-[var(--border)] pt-0.5 md:grid-cols-2 md:gap-x-7">
                {activeGroup.items.length === 0 ? (
                  <p className="py-2.5 text-[0.78rem] italic text-[var(--text-muted)]">
                    No records in this category yet.
                  </p>
                ) : (
                  activeGroup.items.map((item, idx) => {
                    const total = activeGroup.items.length;
                    const isLastMobile = idx === total - 1;
                    const isLastRowDesktop =
                      total % 2 === 0 ? idx >= total - 2 : idx === total - 1;
                    return (
                      <div
                        key={`${activeGroup.id}-${idx}`}
                        className={`flex items-baseline justify-between gap-2 py-1.5 ${
                          isLastMobile
                            ? 'border-b-0'
                            : isLastRowDesktop
                              ? 'border-b border-[var(--border)] md:border-b-0'
                              : 'border-b border-[var(--border)]'
                        }`}
                      >
                        <p className="m-0 min-w-0 flex-1 text-[0.78rem] font-semibold leading-snug text-[var(--text)] sm:text-[0.8rem]">
                          {item.title}
                        </p>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {item.year && (
                            <span className="text-[0.68rem] font-medium tabular-nums text-[var(--text-muted)] sm:text-[0.7rem]">
                              {item.year}
                            </span>
                          )}
                          <span
                            className={`rounded border px-1 py-px text-[0.56rem] font-bold uppercase tracking-[0.04em] sm:px-1.5 sm:text-[0.58rem] ${SCOPE_STYLES[item.scope]}`}
                          >
                            {item.scope}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
