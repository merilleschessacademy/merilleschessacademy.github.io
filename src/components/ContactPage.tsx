import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import type {
  ContactData,
  EnrolleeAccount,
  PreparedActionLinks,
  RouteId,
  StudentInquiry,
} from '../types';
import {
  buildActionLinks,
  sanitizeDigitsOnly,
  sanitizePhoneInput,
} from '../data/defaultSiteData';
import { ActionLinksFeedback } from './ActionLinksFeedback';

interface ContactPageProps {
  contact: ContactData;
  currentStudent: EnrolleeAccount | null;
  onAddInquiry: (
    payload: Omit<StudentInquiry, 'id' | 'status' | 'createdAt'>
  ) => void;
  onNavigate: (route: RouteId) => void;
}

const FACEBOOK_PAGE_URL =
  'https://web.facebook.com/p/Merilles-Chess-Academy-61570917334309/?_rdc=1&_rdr#';

const INQUIRY_OPTIONS = [
  'General Inquiry',
  'Classes & Enrollment',
  'School Clinics & Workshops',
  'Tournaments & Officiating',
  'Partnership & Sponsorship',
];

export const ContactPage: React.FC<ContactPageProps> = ({
  contact,
  currentStudent,
  onAddInquiry,
  onNavigate,
}) => {
  const [name, setName] = useState(currentStudent?.fullName || '');
  const [email, setEmail] = useState(currentStudent?.email || '');
  const [mobile, setMobile] = useState(
    currentStudent?.mobile || currentStudent?.phone || ''
  );
  const [whatsapp, setWhatsapp] = useState(currentStudent?.whatsapp || '');
  const [inquiryType, setInquiryType] = useState(INQUIRY_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [actionLinks, setActionLinks] = useState<PreparedActionLinks | null>(
    null
  );

  useEffect(() => {
    if (!currentStudent) return;
    setName((prev) => prev || currentStudent.fullName);
    setEmail((prev) => prev || currentStudent.email);
    setMobile((prev) => prev || currentStudent.mobile || currentStudent.phone || '');
    setWhatsapp((prev) => prev || currentStudent.whatsapp || '');
  }, [currentStudent]);

  const cleanPhone = contact.phone.replace(/\s+/g, '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent) {
      onNavigate('student');
      return;
    }
    const cleanName = name.trim() || currentStudent.fullName;
    const cleanEmail = email.trim() || currentStudent.email;
    const cleanMobile = mobile.trim();
    const cleanWa = whatsapp.trim();
    const cleanMessage = message.trim();

    onAddInquiry({
      studentId: currentStudent.id,
      studentName: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      whatsapp: cleanWa,
      inquiryType,
      message: cleanMessage,
    });

    const msg = `MCA Website Inquiry\nName: ${cleanName}\nEmail: ${cleanEmail}\nMobile Number: ${cleanMobile}\nWhatsApp Number: ${cleanWa || '—'}\nInquiry Type: ${inquiryType}\nMessage: ${cleanMessage}`;
    setActionLinks(
      buildActionLinks(
        contact.phone,
        contact.email,
        `MCA Inquiry: ${inquiryType} - ${cleanName}`,
        msg
      )
    );
    setMessage('');
    setSubmittedNotice(true);
  };

  return (
    <section className="mca-page-fade">
      <div className="mca-page-header mb-10 pb-8 pt-10">
        <div className="mca-container text-center">
          <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
            Get in Touch
          </span>
          <h1 className="mb-1.5 text-[clamp(1.9rem,3.6vw,2.75rem)] font-extrabold leading-[1.15] tracking-[-0.025em]">
            Contact &amp; Venue
          </h1>
          <p className="mx-auto my-0 max-w-[64ch] text-[var(--text-muted)]">
            {contact.tagline}
          </p>
        </div>
      </div>

      <div className="mca-container pb-16">
        {/* Contact Info & Inquiry Form */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
          <div className="grid gap-3.5">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
              <strong>Venue</strong>
              <p className="mb-0 mt-1 text-[var(--text-muted)]">
                {contact.venue}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
              <strong>Phone / SMS / WhatsApp</strong>
              <p className="mb-0 mt-1 text-[var(--text-muted)]">
                <a
                  href={`tel:${cleanPhone}`}
                  className="font-semibold text-[var(--gold-light)] hover:underline"
                >
                  {contact.phone}
                </a>
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
              <strong>Email</strong>
              <p className="mb-0 mt-1 text-[var(--text-muted)]">
                <a
                  href={`mailto:${contact.email}`}
                  className="font-semibold text-[var(--gold-light)] hover:underline"
                >
                  {contact.email}
                </a>
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
              <strong>Official Facebook Page</strong>
              <p className="mb-0 mt-1 text-[var(--text-muted)]">
                <a
                  href={FACEBOOK_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[var(--gold-light)] hover:underline"
                >
                  Merilles Chess Academy
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mca-card-shadow rounded-[14px] border border-[var(--border-gold)] bg-[var(--surface)] p-7"
          >
            <h3 className="m-0 mb-4 text-[1.25rem] font-extrabold tracking-[-0.025em]">
              Send an Inquiry
            </h3>

            <div className="mb-3.5">
              <label
                htmlFor="inqName"
                className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
              >
                Student Name
              </label>
              <input
                id="inqName"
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
                htmlFor="inqEmail"
                className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
              >
                Email
              </label>
              <input
                id="inqEmail"
                type="email"
                className="mca-input"
                required
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="mb-3.5">
                <label
                  htmlFor="inqMobile"
                  className="mb-1.5 block text-[0.84rem] font-semibold leading-snug text-[var(--text-muted)]"
                >
                  Mobile Number
                  <span className="block text-[0.72rem] font-bold text-[var(--gold-light)]">
                    Local / PH
                  </span>
                </label>
                <input
                  id="inqMobile"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  className="mca-input"
                  required
                  placeholder="e.g. 09171234567"
                  value={mobile}
                  onChange={(e) =>
                    setMobile(sanitizeDigitsOnly(e.target.value))
                  }
                />
              </div>
              <div className="mb-3.5">
                <label
                  htmlFor="inqWhatsapp"
                  className="mb-1.5 block text-[0.84rem] font-semibold leading-snug text-[var(--text-muted)]"
                >
                  WhatsApp Number
                  <span className="block text-[0.72rem] font-bold text-[var(--gold-light)]">
                    International
                  </span>
                </label>
                <input
                  id="inqWhatsapp"
                  type="tel"
                  inputMode="tel"
                  className="mca-input"
                  placeholder="e.g. +12345678900"
                  value={whatsapp}
                  onChange={(e) =>
                    setWhatsapp(sanitizePhoneInput(e.target.value))
                  }
                />
              </div>
            </div>
            <div className="mb-3.5">
              <label
                htmlFor="inqType"
                className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
              >
                Inquiry Type
              </label>
              <select
                id="inqType"
                className="mca-input"
                value={inquiryType}
                onChange={(e) => setInquiryType(e.target.value)}
              >
                {INQUIRY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label
                htmlFor="inqMessage"
                className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
              >
                Message
              </label>
              <textarea
                id="inqMessage"
                rows={3}
                required
                className="mca-input"
                placeholder="Tell us how we can help you..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            {!currentStudent ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('student')}
                  className="mca-btn-primary w-full cursor-pointer rounded-[10px] px-4 py-3 text-[0.9rem] font-bold transition hover:-translate-y-px hover:brightness-105"
                >
                  Sign In / Create Account to Send
                </button>
                <p className="mb-0 mt-2 text-center text-[0.76rem] text-[var(--text-muted)]">
                  Sign in or create an account to send your inquiry and track
                  replies.
                </p>
              </>
            ) : (
              <button
                type="submit"
                className="mca-btn-primary w-full cursor-pointer rounded-[10px] px-4 py-3 text-[0.9rem] font-bold transition hover:-translate-y-px hover:brightness-105"
              >
                Send Inquiry
              </button>
            )}

            {submittedNotice && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[rgba(52,211,153,0.4)] bg-[rgba(52,211,153,0.1)] p-3.5 text-[0.84rem]">
                <CheckCircle2
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[var(--green)]"
                  aria-hidden="true"
                />
                <div>
                  <strong className="block text-[var(--green)]">
                    Inquiry submitted!
                  </strong>
                  <span className="text-[var(--text-muted)]">
                    You can check for replies anytime inside{' '}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('student')}
                    className="cursor-pointer bg-transparent p-0 font-bold text-[var(--gold-light)] underline"
                  >
                    My Account
                  </button>
                  .
                </div>
              </div>
            )}

            <ActionLinksFeedback actionLinks={actionLinks} />
          </form>
        </div>
      </div>
    </section>
  );
};
