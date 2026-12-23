import React, { useState } from 'react';
import type {
  ClassProgram,
  ContactData,
  OnlineSlot,
  PreparedActionLinks,
  RouteId,
} from '../types';
import { buildActionLinks } from '../data/defaultSiteData';
import { ClassCard } from './ClassCard';
import { ActionLinksFeedback } from './ActionLinksFeedback';

interface ElitePageProps {
  title: string;
  subtitle: string;
  classes: ClassProgram[];
  onlineSlots: OnlineSlot[];
  contact: ContactData;
  onNavigate: (route: RouteId) => void;
}

export const ElitePage: React.FC<ElitePageProps> = ({
  title,
  subtitle,
  classes,
  onlineSlots,
  contact,
  onNavigate,
}) => {
  const eliteClasses = classes.filter(
    (c) => c.placement === 'elite' || c.placement === 'both'
  );
  const waitlistOptions = eliteClasses.length ? eliteClasses : classes;

  const [program, setProgram] = useState(
    waitlistOptions[0]
      ? `${waitlistOptions[0].title} (${waitlistOptions[0].time})`
      : ''
  );
  const [name, setName] = useState('');
  const [level, setLevel] = useState('');
  const [userContact, setUserContact] = useState('');
  const [pref, setPref] = useState('');
  const [actionLinks, setActionLinks] = useState<PreparedActionLinks | null>(
    null
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen =
      program ||
      (waitlistOptions[0]
        ? `${waitlistOptions[0].title} (${waitlistOptions[0].time})`
        : 'Elite Class');
    const msg = `MCA Elite / Priority Waitlist\nClass: ${chosen}\nStudent: ${name.trim()}\nRating/Level: ${level.trim()}\nContact: ${userContact.trim()}\nPreferred Schedule: ${pref.trim() || 'Flexible'}`;
    setActionLinks(
      buildActionLinks(
        contact.phone,
        contact.email,
        `MCA Elite Waitlist: ${name.trim()}`,
        msg
      )
    );
    setName('');
    setLevel('');
    setUserContact('');
    setPref('');
  };

  return (
    <section className="mca-page-fade">
      <div className="mca-page-header mb-10 pb-8 pt-10">
        <div className="mca-container flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
              Elite Training
            </span>
            <h1 className="mb-1.5 text-[clamp(1.9rem,3.6vw,2.75rem)] font-extrabold leading-[1.15] tracking-[-0.025em]">
              {title}
            </h1>
            <p className="m-0 max-w-[64ch] text-[var(--text-muted)]">
              {subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('programs')}
            className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold transition hover:-translate-y-px hover:brightness-105"
          >
            ← Back to Standard Programs
          </button>
        </div>
      </div>

      <div className="mca-container pb-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[repeat(auto-fit,minmax(330px,1fr))]">
          {eliteClasses.length ? (
            eliteClasses.map((cls) => (
              <ClassCard
                key={cls.id}
                cls={cls}
                onlineSlots={onlineSlots}
                isElitePage
                onNavigate={onNavigate}
              />
            ))
          ) : (
            <p className="text-[var(--text-muted)]">
              No classes currently placed in Elite. Use the Admin Dashboard to
              move or add classes here.
            </p>
          )}
        </div>

        <div className="mca-card-shadow mt-9 max-w-[680px] rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-6">
          <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
            Join the Waitlist
          </span>
          <h2 className="mb-2 text-[1.5rem] font-extrabold tracking-[-0.025em]">
            Let Us Know You&apos;re Interested
          </h2>
          <p className="mb-5 text-[var(--text-muted)]">
            Once Coach Nezil finalizes the exact schedule and venue/hybrid hours,
            waitlisted students are notified first.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="mb-3.5">
              <label
                htmlFor="ewProgram"
                className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
              >
                Select Class
              </label>
              <select
                id="ewProgram"
                className="mca-input"
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                required
              >
                {waitlistOptions.map((c) => {
                  const val = `${c.title} (${c.time})`;
                  return (
                    <option key={c.id} value={val}>
                      {val}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="mb-3.5">
                <label
                  htmlFor="ewName"
                  className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                >
                  Athlete / Student Name
                </label>
                <input
                  id="ewName"
                  type="text"
                  className="mca-input"
                  required
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="mb-3.5">
                <label
                  htmlFor="ewLevel"
                  className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                >
                  Current Rating / Achievements
                </label>
                <input
                  id="ewLevel"
                  type="text"
                  className="mca-input"
                  required
                  placeholder="e.g., 1600 Elo / MRAA Qualifier"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="mb-3.5">
                <label
                  htmlFor="ewContact"
                  className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                >
                  WhatsApp / Email / Messenger
                </label>
                <input
                  id="ewContact"
                  type="text"
                  className="mca-input"
                  required
                  placeholder="0912... or email"
                  value={userContact}
                  onChange={(e) => setUserContact(e.target.value)}
                />
              </div>
              <div className="mb-3.5">
                <label
                  htmlFor="ewPref"
                  className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                >
                  Preferred Days / Time
                </label>
                <input
                  id="ewPref"
                  type="text"
                  className="mca-input"
                  placeholder="e.g., Fri Evening or Sun Afternoon"
                  value={pref}
                  onChange={(e) => setPref(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="mca-btn-primary w-full cursor-pointer rounded-[10px] px-4 py-3 text-[0.9rem] font-bold transition hover:-translate-y-px hover:brightness-105"
            >
              Submit Priority Waitlist Request
            </button>

            <ActionLinksFeedback actionLinks={actionLinks} />
          </form>
        </div>
      </div>
    </section>
  );
};
