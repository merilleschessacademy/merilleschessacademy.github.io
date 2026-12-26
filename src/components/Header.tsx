import React, { useState } from 'react';
import type { RouteId, ThemeMode } from '../types';
import { FALLBACK_LOGO_SVG } from '../data/defaultSiteData';

interface HeaderProps {
  currentRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  logoSrc: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  isAdmin: boolean;
  onLogout: () => void;
  currentStudentName?: string | null;
}

const NAV_ITEMS: { route: RouteId; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'about', label: 'About Coach' },
  { route: 'programs', label: 'Programs & Rates' },
  { route: 'gallery', label: 'Gallery' },
  { route: 'merch', label: 'Merch' },
  { route: 'contact', label: 'Contact & Venue' },
];

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  logoSrc,
  theme,
  onToggleTheme,
  isAdmin,
  onLogout,
  currentStudentName,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (route: RouteId) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <>
      {isAdmin && (
        <div className="mca-admin-bar py-2 text-[0.84rem] text-white">
          <div className="mca-container flex flex-wrap items-center justify-between gap-3">
            <div>
              <strong>Admin Mode Active</strong> · Logged in as Coach Nezil
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleNavClick('admin')}
                className="mca-btn-primary cursor-pointer rounded-lg px-3 py-1.5 text-[0.8rem] font-bold transition hover:brightness-105"
              >
                Open Admin Dashboard
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="mca-btn-secondary cursor-pointer rounded-lg px-3 py-1.5 text-[0.8rem] font-bold transition hover:brightness-105"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="mca-header sticky top-0 z-50">
        <div className="mca-container flex items-center justify-between gap-4 py-3">
          <a
            href="#/home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            className="flex items-center gap-3"
            aria-label="Merilles Chess Academy Home"
          >
            <div className="mca-crest grid h-[46px] w-[46px] shrink-0 place-items-center overflow-hidden rounded-full bg-white p-[2px]">
              <img
                src={logoSrc}
                width={46}
                height={46}
                fetchPriority="high"
                decoding="async"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.src !== FALLBACK_LOGO_SVG) {
                    target.src = FALLBACK_LOGO_SVG;
                  }
                }}
                alt="Merilles Chess Academy Crest"
                className="h-full w-full rounded-full object-contain"
              />
            </div>
            <div className="flex flex-col leading-[1.1]">
              <strong className="text-[0.96rem] font-extrabold tracking-[-0.02em]">
                MERILLES CHESS ACADEMY
              </strong>
              <small className="text-[0.7rem] font-semibold tracking-[0.06em] text-[var(--gold-light)]">
                EST. 2023
              </small>
            </div>
          </a>

          <nav
            className={`${
              mobileOpen
                ? 'flex absolute left-0 right-0 top-full flex-col border-b border-[var(--border-gold)] bg-[var(--bg-alt)] px-[4%] py-4'
                : 'hidden'
            } gap-1.5 text-[0.88rem] font-semibold text-[var(--text-muted)] lg:static lg:flex lg:flex-row lg:border-0 lg:bg-transparent lg:p-0`}
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={`#/${item.route}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.route);
                  }}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    active
                      ? 'bg-[rgba(212,175,55,0.14)] text-[var(--gold-light)]'
                      : 'hover:bg-[rgba(212,175,55,0.14)] hover:text-[var(--gold-light)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="mt-3 flex items-center justify-center gap-2.5 border-t border-[var(--border)] pt-3.5 lg:hidden">
              <a
                href="#/student"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('student');
                }}
                className="mca-btn-secondary inline-flex min-w-[120px] cursor-pointer items-center justify-center rounded-[10px] px-4 py-2 text-[0.84rem] font-bold transition hover:brightness-105"
              >
                {currentStudentName ? 'My Account' : 'Sign In'}
              </a>
              <a
                href="#/book-online"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('book-online');
                }}
                className="mca-btn-primary inline-flex min-w-[120px] cursor-pointer items-center justify-center rounded-[10px] px-4 py-2 text-[0.84rem] font-bold transition hover:brightness-105"
              >
                Enroll
              </a>
            </div>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              title={
                theme === 'royal'
                  ? 'Switch to Light Ivory Theme'
                  : 'Switch to Royal Blue Theme'
              }
              aria-label="Toggle color theme"
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-[9px] border border-[var(--border-gold)] bg-[var(--surface)] text-base text-[var(--gold-light)] transition hover:brightness-110"
            >
              ◐
            </button>
            <a
              href="#/student"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('student');
              }}
              className={`hidden rounded-[10px] px-3 py-2 text-[0.88rem] font-bold transition lg:inline-flex ${
                currentRoute === 'student'
                  ? 'text-[var(--gold-light)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--gold-light)]'
              }`}
            >
              {currentStudentName ? 'My Account' : 'Sign In'}
            </a>
            <a
              href="#/book-online"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('book-online');
              }}
              className="mca-btn-primary hidden items-center justify-center rounded-[10px] px-4 py-2 text-[0.88rem] font-bold transition hover:-translate-y-px hover:brightness-105 lg:inline-flex"
            >
              Enroll
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
              className="flex cursor-pointer flex-col gap-[5px] bg-transparent p-1.5 lg:hidden"
            >
              <span className="h-[2px] w-[22px] bg-[var(--gold-light)]" />
              <span className="h-[2px] w-[22px] bg-[var(--gold-light)]" />
              <span className="h-[2px] w-[22px] bg-[var(--gold-light)]" />
            </button>
          </div>
        </div>
      </header>
    </>
  );
};
