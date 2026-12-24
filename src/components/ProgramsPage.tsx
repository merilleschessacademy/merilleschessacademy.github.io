import React, { useMemo, useRef, useState } from 'react';
import { Check, Compass, Trophy } from 'lucide-react';
import type {
  ClassProgram,
  EnrollmentAvailability,
  F2FScheduleData,
  OnlineSlot,
  RouteId,
} from '../types';
import { getF2FTrackSlotInfo } from '../data/defaultSiteData';
import { ClassCard } from './ClassCard';
import {
  LevelAssessmentModal,
  type AssessmentTrackKey,
} from './LevelAssessmentModal';

interface ProgramsPageProps {
  classes: ClassProgram[];
  onlineSlots: OnlineSlot[];
  f2fSchedule?: F2FScheduleData;
  enrollmentAvailability?: EnrollmentAvailability;
  onNavigate: (route: RouteId) => void;
  onEnrollSelect?: (tab: 'online' | 'f2f', track?: TrackKey) => void;
}

type TrackKey = 'beginner' | 'advanced' | 'elite';

export const ProgramsPage: React.FC<ProgramsPageProps> = ({
  classes,
  onlineSlots,
  f2fSchedule,
  enrollmentAvailability,
  onNavigate,
  onEnrollSelect,
}) => {
  const [activeTrack, setActiveTrack] = useState<TrackKey>('beginner');
  const [mobileProgramTab, setMobileProgramTab] = useState<'online' | 'f2f'>('online');
  const [assessmentOpen, setAssessmentOpen] = useState(false);
  const f2fSectionRef = useRef<HTMLDivElement>(null);

  const handleAssessmentSelectTrack = (track: AssessmentTrackKey) => {
    setActiveTrack(track);
    setMobileProgramTab('f2f');
    window.setTimeout(() => {
      f2fSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 60);
  };

  const onlineClass = useMemo(
    () => classes.find((c) => c.isOnlineCalendar) || classes[0] || null,
    [classes]
  );

  const trackMap = useMemo(() => {
    const nonOnline = classes.filter((c) => c.id !== onlineClass?.id);
    const findMatch = (
      predicate: (c: ClassProgram) => boolean,
      fallbackIdx: number
    ) => nonOnline.find(predicate) || nonOnline[fallbackIdx] || null;

    return {
      beginner: findMatch(
        (c) =>
          c.id === 'beginner-f2f' ||
          c.title.toLowerCase().includes('beginner') ||
          c.title.toLowerCase().includes('zero knowledge'),
        0
      ),
      advanced: findMatch(
        (c) =>
          c.id === 'advanced-f2f' ||
          c.title.toLowerCase().includes('intermediate') ||
          c.title.toLowerCase().includes('advanced'),
        1
      ),
      elite: findMatch(
        (c) =>
          c.placement === 'elite' ||
          c.id === 'elite-class' ||
          c.title.toLowerCase().includes('elite'),
        2
      ),
    };
  }, [classes, onlineClass]);

  const TRACK_BUTTONS: { key: TrackKey; label: string }[] = [
    { key: 'beginner', label: 'Zero Knowledge / Beginner' },
    { key: 'advanced', label: 'Intermediate / Advanced' },
    { key: 'elite', label: 'Elite' },
  ];

  const selectedF2FClass =
    trackMap[activeTrack] || trackMap.beginner || trackMap.advanced || trackMap.elite;

  return (
    <section className="mca-page-fade">
      <div className="mca-page-header mb-10 pb-8 pt-10">
        <div className="mca-container text-center">
          <div>
            <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
              Our Classes
            </span>
            <h1 className="mb-1.5 text-[clamp(1.9rem,3.6vw,2.75rem)] font-extrabold leading-[1.15] tracking-[-0.025em]">
              Chess Coaching for Every Level
            </h1>
            <p className="mx-auto my-0 max-w-[64ch] text-[var(--text-muted)]">
              Choose between private 1-on-1 online lessons or group face-to-face
              classes in Calapan City.
            </p>
          </div>
        </div>
      </div>

      <div className="mca-container pb-16">
        {/* Level Assessment Banner */}
        <div className="mca-card-shadow mb-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-start gap-3.5 sm:items-center">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--border-gold)] bg-[rgba(212,175,55,0.14)] text-[var(--gold-light)]">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="m-0 text-[1rem] font-extrabold tracking-[-0.015em] text-[var(--text)]">
                Not sure which level fits you?
              </h2>
              <p className="mb-0 mt-0.5 text-[0.84rem] text-[var(--text-muted)]">
                Take our quick 20-item assessment to find the right class for
                you.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAssessmentOpen(true)}
            className="mca-btn-primary inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-4 py-2.5 text-[0.84rem] font-bold transition hover:-translate-y-px hover:brightness-105 sm:w-auto"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Take Level Assessment
          </button>
        </div>

        {/* Mobile-only side-by-side switcher for Online 1-on-1 Coaching vs Face-to-Face Classes */}
        <div
          className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-1.5 lg:hidden"
          role="tablist"
          aria-label="Program Type"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileProgramTab === 'online'}
            onClick={() => setMobileProgramTab('online')}
            className={`cursor-pointer rounded-lg px-2.5 py-2.5 text-center text-[0.78rem] font-bold leading-tight transition ${
              mobileProgramTab === 'online'
                ? 'mca-btn-primary'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            Online 1-on-1 Coaching
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileProgramTab === 'f2f'}
            onClick={() => setMobileProgramTab('f2f')}
            className={`cursor-pointer rounded-lg px-2.5 py-2.5 text-center text-[0.78rem] font-bold leading-tight transition ${
              mobileProgramTab === 'f2f'
                ? 'mca-btn-primary'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            Face-to-Face Classes
          </button>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-3 lg:grid-cols-2">
          {/* Header Row — Online Coaching */}
          <div
            className={`${
              mobileProgramTab === 'online' ? 'flex' : 'hidden'
            } min-h-[40px] flex-wrap items-center justify-between gap-2 lg:order-1 lg:flex`}
          >
            <span className="inline-block whitespace-nowrap text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--gold-light)] xl:text-[0.76rem]">
              Online · 1-on-1 Coaching
            </span>
          </div>

          {/* Header Row — Face-to-Face with Level Switcher */}
          <div
            ref={f2fSectionRef}
            className={`${
              mobileProgramTab === 'f2f' ? 'flex' : 'hidden'
            } min-h-[40px] w-full min-w-0 scroll-mt-24 flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between lg:order-2 lg:flex lg:flex-nowrap`}
          >
            <div className="flex shrink-0 items-center gap-2">
              <span className="inline-block whitespace-nowrap text-[0.7rem] font-bold uppercase tracking-[0.06em] text-[var(--gold-light)] xl:text-[0.74rem]">
                Face-to-Face
                <span className="hidden xl:inline"> Classes</span>
              </span>
            </div>
            <div
              className="grid w-full min-w-0 grid-cols-[minmax(0,1.25fr)_minmax(0,1.25fr)_minmax(0,0.62fr)] gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-1 sm:flex sm:w-auto sm:shrink-0 sm:flex-nowrap sm:gap-0.5 xl:gap-1"
              role="tablist"
              aria-label="Face-to-Face Track Selector"
            >
              {TRACK_BUTTONS.map((btn) => {
                const active = activeTrack === btn.key;
                return (
                  <button
                    key={btn.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTrack(btn.key)}
                    className={`min-w-0 cursor-pointer rounded-lg px-1.5 py-1.5 text-center text-[0.62rem] font-bold leading-[1.15] transition sm:whitespace-nowrap sm:px-2 sm:text-[0.68rem] xl:px-2.5 xl:text-[0.72rem] ${
                      active
                        ? 'mca-btn-primary'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card Row — Online Coaching */}
          <div
            className={`${
              mobileProgramTab === 'online' ? 'flex' : 'hidden'
            } flex-col lg:order-3 lg:flex`}
          >
            {onlineClass && (
              <div className="flex flex-1 flex-col">
                <ClassCard
                  cls={onlineClass}
                  onlineSlots={onlineSlots}
                  isEnrollmentPaused={enrollmentAvailability?.onlineOpen === false}
                  onNavigate={onNavigate}
                  onEnrollClick={
                    onEnrollSelect ? () => onEnrollSelect('online') : undefined
                  }
                />
              </div>
            )}
          </div>

          {/* Card Row — Face-to-Face */}
          <div
            className={`${
              mobileProgramTab === 'f2f' ? 'flex' : 'hidden'
            } flex-col lg:order-4 lg:flex`}
          >
            {selectedF2FClass && (
              <div className="flex flex-1 flex-col">
                <ClassCard
                  cls={selectedF2FClass}
                  onlineSlots={onlineSlots}
                  isElitePage={activeTrack === 'elite'}
                  isEnrollmentPaused={enrollmentAvailability?.f2fOpen === false}
                  f2fSlotInfo={getF2FTrackSlotInfo(f2fSchedule, activeTrack)}
                  onNavigate={onNavigate}
                  onEnrollClick={
                    onEnrollSelect
                      ? () => onEnrollSelect('f2f', activeTrack)
                      : undefined
                  }
                />
              </div>
            )}
          </div>
        </div>

        {/* Compact Package Inclusions Strip */}
        <div className="mca-card-shadow mt-8 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="grid grid-cols-1 divide-y divide-[var(--border)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            {/* Online 1-on-1 Inclusions */}
            <div
              className={`${
                mobileProgramTab === 'online' ? 'block' : 'hidden'
              } p-5 sm:p-6 lg:block`}
            >
              <span className="mb-1 inline-block text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[var(--gold-light)]">
                What&apos;s Included · Online 1-on-1
              </span>
              <h3 className="mb-3 text-[1.02rem] font-extrabold tracking-[-0.015em] text-[var(--text)]">
                Personalized Coaching Perks
              </h3>
              <ul className="m-0 grid list-none gap-2 p-0 text-[0.84rem] text-[var(--text-muted)] sm:grid-cols-2">
                {[
                  'Flexible scheduling options',
                  'Personalized study plan',
                  'PGN records & engine analysis',
                  'Coach feedback & progress tracking',
                  'Training materials & assignments',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 leading-snug">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gold-light)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Face-to-Face Inclusions */}
            <div
              className={`${
                mobileProgramTab === 'f2f' ? 'block' : 'hidden'
              } p-5 sm:p-6 lg:block`}
            >
              <span className="mb-1 inline-block text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[var(--gold-light)]">
                What&apos;s Included · Face-to-Face Classes
              </span>
              <h3 className="mb-3 text-[1.02rem] font-extrabold tracking-[-0.015em] text-[var(--text)]">
                Classroom Training Perks
              </h3>
              <ul className="m-0 grid list-none gap-2 p-0 text-[0.84rem] text-[var(--text-muted)] sm:grid-cols-2">
                {[
                  'Direct coaching w/ AGM Nezil Merilles',
                  'Small-group coaching & peer sparring',
                  'FREE MCA Chess Notation Notebook',
                  'Mini tournament w/ medals & certificates',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 leading-snug">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gold-light)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Shared Bonus Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2 border-t border-[var(--border-gold)] bg-[rgba(212,175,55,0.08)] px-5 py-3 text-center text-[0.82rem]">
            <Trophy
              className="h-4 w-4 shrink-0 text-[var(--gold-light)]"
              aria-hidden="true"
            />
            <span className="font-bold text-[var(--gold-light)]">
              Included in all programs:
            </span>
            <span className="text-[var(--text)]">
              Lifetime Access to MCA Online Training &amp; Monthly Chess Grand
              Prix with Prizes
            </span>
          </div>
        </div>
      </div>

      <LevelAssessmentModal
        isOpen={assessmentOpen}
        onClose={() => setAssessmentOpen(false)}
        onSelectTrack={handleAssessmentSelectTrack}
        onBookOnline={() => {
          if (onEnrollSelect) {
            onEnrollSelect('online');
          } else {
            onNavigate('book-online');
          }
        }}
      />
    </section>
  );
};
