import React, { useState } from 'react';
import { Facebook, Lock, Mail, MapPin, Phone } from 'lucide-react';
import type { ContactData, RouteId } from '../types';
import { FALLBACK_LOGO_SVG } from '../data/defaultSiteData';
import { POLICY_DOCUMENTS, POLICY_ORDER, type PolicyDocKey } from '../data/policyDocuments';
import { PolicyModal } from './PolicyModal';

interface FooterProps {
  contact: ContactData;
  logoSrc: string;
  onNavigate: (route: RouteId) => void;
}

const FOOTER_PAGES: { route: RouteId; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'about', label: 'About Coach' },
  { route: 'programs', label: 'Programs & Rates' },
  { route: 'gallery', label: 'Gallery' },
  { route: 'merch', label: 'Merch' },
  { route: 'contact', label: 'Contact & Venue' },
];

export const Footer: React.FC<FooterProps> = ({
  contact,
  logoSrc,
  onNavigate,
}) => {
  const [activePolicy, setActivePolicy] = useState<PolicyDocKey | null>(null);
  const cleanPhone = contact.phone.replace(/\s+/g, '');

  return (
    <>
      <footer className="mt-auto border-t border-[var(--border-gold)] bg-[var(--bg-alt)] pb-6 pt-11 text-[0.88rem] text-[var(--text-muted)]">
        <div className="mca-container">
          <div className="grid grid-cols-1 gap-8 border-b border-[var(--border)] pb-7 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <div className="mca-crest grid h-[46px] w-[46px] shrink-0 place-items-center overflow-hidden rounded-full bg-white p-[2px]">
                  <img
                    src={logoSrc}
                    width={46}
                    height={46}
                    loading="lazy"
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
                  <strong className="text-[0.96rem] font-extrabold tracking-[-0.02em] text-[var(--text)]">
                    MERILLES CHESS ACADEMY
                  </strong>
                  <small className="text-[0.7rem] font-semibold tracking-[0.06em] text-[var(--gold-light)]">
                    EST. 2023
                  </small>
                </div>
              </div>
              <p className="mt-3.5 max-w-[38ch]">{contact.footerDesc}</p>
            </div>

            <div>
              <h4 className="mb-3 text-[0.95rem] font-extrabold text-[var(--gold-light)]">
                Pages
              </h4>
              <ul className="m-0 list-none space-y-1.5 p-0">
                {FOOTER_PAGES.map((page) => (
                  <li key={page.route}>
                    <a
                      href={`#/${page.route}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(page.route);
                      }}
                      className="transition hover:text-[var(--gold-light)]"
                    >
                      {page.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-[0.95rem] font-extrabold text-[var(--gold-light)]">
                Contact &amp; Inquiries
              </h4>
              <ul className="m-0 list-none space-y-2.5 p-0">
                <li className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-light)]"
                    aria-hidden="true"
                  />
                  <span>{contact.venue}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone
                    className="h-4 w-4 shrink-0 text-[var(--gold-light)]"
                    aria-hidden="true"
                  />
                  <a
                    href={`tel:${cleanPhone}`}
                    className="transition hover:text-[var(--gold-light)]"
                  >
                    {contact.phone}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail
                    className="h-4 w-4 shrink-0 text-[var(--gold-light)]"
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${contact.email}`}
                    className="break-all transition hover:text-[var(--gold-light)]"
                  >
                    {contact.email}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Facebook
                    className="h-4 w-4 shrink-0 text-[var(--gold-light)]"
                    aria-hidden="true"
                  />
                  <a
                    href="https://web.facebook.com/p/Merilles-Chess-Academy-61570917334309/?_rdc=1&_rdr#"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-[var(--gold-light)]"
                  >
                    Merilles Chess Academy
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 pt-5 md:flex-row md:flex-nowrap md:items-center md:justify-between md:gap-3">
            <p className="m-0 text-left text-[0.74rem] leading-none sm:text-[0.78rem] md:shrink-0 md:whitespace-nowrap md:text-[0.74rem] lg:text-[0.82rem]">
              {contact.copyright}
            </p>
            <div className="flex w-full flex-nowrap items-center justify-between gap-2.5 md:w-auto md:shrink-0 md:justify-end md:gap-3 lg:gap-5">
              <div className="flex flex-nowrap items-center gap-x-3 text-[0.74rem] leading-none sm:gap-x-4 md:gap-x-3 md:text-[0.74rem] lg:gap-x-4 lg:text-[0.82rem]">
                {POLICY_ORDER.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActivePolicy(key)}
                    className="cursor-pointer whitespace-nowrap bg-transparent p-0 font-medium leading-none text-[var(--text-muted)] transition hover:text-[var(--gold-light)] hover:underline"
                  >
                    {POLICY_DOCUMENTS[key].label}
                  </button>
                ))}
              </div>
              <a
                href="#/admin"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('admin');
                }}
                aria-label="Admin Access"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-transparent text-[var(--text-muted)] opacity-20 transition hover:opacity-65"
              >
                <Lock className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      <PolicyModal
        activeKey={activePolicy}
        onClose={() => setActivePolicy(null)}
      />
    </>
  );
};
