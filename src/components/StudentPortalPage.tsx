import React, { useMemo, useState } from 'react';
import {
  Award,
  MessageSquare,
  Monitor,
  ReceiptText,
  ShoppingBag,
  Users,
} from 'lucide-react';
import type {
  BookedMap,
  ClassProgram,
  EnrolleeAccount,
  RouteId,
  StudentInquiry,
  StudentTransaction,
  TransactionType,
} from '../types';
import {
  doesTransactionBelongToStudent,
  formatTransactionDate,
  getTransactionStatusClasses,
  getTransactionTypeLabel,
  isTransactionPrevious,
} from '../data/defaultSiteData';

interface StudentPortalPageProps {
  currentStudent: EnrolleeAccount | null;
  classes: ClassProgram[];
  bookedMap: BookedMap;
  transactions: StudentTransaction[];
  inquiries?: StudentInquiry[];
  onLogin: (email: string, pass: string) => { ok: boolean; error?: string };
  onRegister: (payload: {
    fullName: string;
    email: string;
    pass: string;
    mobile: string;
    whatsapp: string;
  }) => { ok: boolean; error?: string };
  onLogout: () => void;
  onNavigate: (route: RouteId) => void;
}

export const StudentPortalPage: React.FC<StudentPortalPageProps> = ({
  currentStudent,
  classes,
  bookedMap,
  transactions,
  inquiries = [],
  onLogin,
  onRegister,
  onLogout,
  onNavigate,
}) => {
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isError, setIsError] = useState(false);
  const [txFilter, setTxFilter] = useState<'all' | TransactionType>('all');

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onLogin(email.trim(), pass);
    if (res.ok) {
      setFeedback('');
      setIsError(false);
      setEmail('');
      setPass('');
    } else {
      setIsError(true);
      setFeedback(res.error || 'Invalid email or password.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (pass !== confirmPass) {
      setIsError(true);
      setFeedback('Passwords do not match. Please re-enter the same password.');
      return;
    }
    const res = onRegister({
      fullName: fullName.trim(),
      email: email.trim(),
      pass,
      mobile: mobile.trim(),
      whatsapp: whatsapp.trim(),
    });
    if (res.ok) {
      setFeedback('');
      setIsError(false);
      setFullName('');
      setEmail('');
      setPass('');
      setConfirmPass('');
      setMobile('');
      setWhatsapp('');
    } else {
      setIsError(true);
      setFeedback(res.error || 'Unable to create account.');
    }
  };

  const totalBookedSlots = Object.values(bookedMap).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  const studentTransactions = useMemo(() => {
    if (!currentStudent) return [];
    return [...transactions]
      .filter((tx) => doesTransactionBelongToStudent(tx, currentStudent))
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [transactions, currentStudent]);

  const presentCount = useMemo(
    () =>
      studentTransactions.filter((tx) => !isTransactionPrevious(tx.status))
        .length,
    [studentTransactions]
  );

  const previousCount = useMemo(
    () =>
      studentTransactions.filter((tx) => isTransactionPrevious(tx.status))
        .length,
    [studentTransactions]
  );

  const filteredTransactions = useMemo(() => {
    if (txFilter === 'all') return studentTransactions;
    return studentTransactions.filter((tx) => tx.type === txFilter);
  }, [studentTransactions, txFilter]);

  const presentTransactions = useMemo(
    () => filteredTransactions.filter((tx) => !isTransactionPrevious(tx.status)),
    [filteredTransactions]
  );

  const previousTransactions = useMemo(
    () => filteredTransactions.filter((tx) => isTransactionPrevious(tx.status)),
    [filteredTransactions]
  );

  const renderTypeIcon = (type: TransactionType) => {
    if (type === 'online') return <Monitor className="h-3.5 w-3.5" />;
    if (type === 'f2f') return <Users className="h-3.5 w-3.5" />;
    return <ShoppingBag className="h-3.5 w-3.5" />;
  };

  const renderMerchProgress = (tx: StudentTransaction) => {
    if (tx.type !== 'merch' || tx.status === 'Cancelled') return null;
    const isPickup =
      tx.details.toLowerCase().includes('pick-up') ||
      tx.status === 'Ready for Pick-up' ||
      tx.status === 'Claimed';
    const steps = isPickup
      ? ['Order Placed', 'Preparing', 'Ready for Pick-up', 'Claimed']
      : ['Order Placed', 'Preparing', 'Shipped', 'Delivered'];
    const currentIdx = (() => {
      if (tx.status === 'Pending' || tx.status === 'Order Placed') return 0;
      if (tx.status === 'Confirmed' || tx.status === 'Preparing') return 1;
      if (tx.status === 'Ready for Pick-up' || tx.status === 'Shipped') return 2;
      if (
        tx.status === 'Delivered' ||
        tx.status === 'Claimed' ||
        tx.status === 'Completed'
      ) {
        return 3;
      }
      return 0;
    })();

    return (
      <div className="mt-3 grid grid-cols-4 gap-1.5 pt-1">
        {steps.map((label, idx) => {
          const done = idx <= currentIdx;
          const active = idx === currentIdx;
          return (
            <div key={label} className="min-w-0">
              <div
                className={`mb-1 h-1.5 w-full rounded-full transition-colors ${
                  done
                    ? active && currentIdx < 3
                      ? 'bg-[var(--green)]'
                      : 'bg-[var(--gold-light)]'
                    : 'bg-[var(--border)]'
                }`}
              />
              <span
                className={`block truncate text-[0.65rem] font-semibold ${
                  done
                    ? active
                      ? 'text-[var(--gold-light)]'
                      : 'text-[var(--text)]'
                    : 'text-[var(--text-muted)] opacity-70'
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  const renderTransactionCard = (tx: StudentTransaction) => (
    <article
      key={tx.id}
      className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4 transition hover:border-[var(--border-gold)] sm:flex-row sm:items-start sm:justify-between"
    >
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-gold)] bg-[rgba(212,175,55,0.12)] px-2 py-0.5 text-[0.7rem] font-bold text-[var(--gold-light)]">
            {renderTypeIcon(tx.type)}
            {getTransactionTypeLabel(tx.type)}
          </span>
          <span
            className={`${getTransactionStatusClasses(tx.status)} rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold`}
          >
            {tx.status}
          </span>
          {!tx.studentId && (
            <span className="text-[0.7rem] font-medium text-[var(--text-muted)]">
              Matched by contact
            </span>
          )}
        </div>
        <h4 className="m-0 text-[1rem] font-extrabold tracking-[-0.015em]">
          {tx.title}
        </h4>
        <p className="mb-1 mt-1 text-[0.83rem] leading-relaxed text-[var(--text-muted)]">
          {tx.details}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.76rem] text-[var(--text-muted)]">
          <span>
            Payment:{' '}
            <strong className="text-[var(--text)]">{tx.paymentMode || '—'}</strong>
          </span>
          <span>·</span>
          <span>{formatTransactionDate(tx.createdAt)}</span>
        </div>
        {renderMerchProgress(tx)}
      </div>

      <div className="flex shrink-0 flex-row items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        <small className="text-[0.68rem] font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
          Amount
        </small>
        <strong className="text-[1.1rem] font-extrabold text-[var(--gold-light)]">
          {tx.amount || '—'}
        </strong>
      </div>
    </article>
  );

  return (
    <section className="mca-page-fade">
      <div className="mca-page-header mb-10 pb-8 pt-10">
        <div className="mca-container text-center">
          <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
            Student Account
          </span>
          <h1 className="mb-1.5 text-[clamp(1.9rem,3.6vw,2.75rem)] font-extrabold leading-[1.15] tracking-[-0.025em]">
            {currentStudent ? 'My Account' : 'Sign In'}
          </h1>
          <p className="mx-auto my-0 max-w-[64ch] text-[var(--text-muted)]">
            {currentStudent
              ? 'Track your present and previous enrollments and merchandise orders with MCA.'
              : 'Sign in or create an account to track your enrollments, merchandise orders, and transactions.'}
          </p>
        </div>
      </div>

      <div className="mca-container pb-16">
        {!currentStudent ? (
          <div className="mca-card-shadow mx-auto my-4 max-w-[460px] rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-8">
            <div className="mb-6 flex gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setFeedback('');
                }}
                className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-[0.86rem] font-bold transition ${
                  mode === 'signin'
                    ? 'mca-btn-primary'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setFeedback('');
                }}
                className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-[0.86rem] font-bold transition ${
                  mode === 'register'
                    ? 'mca-btn-primary'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                Create Account
              </button>
            </div>

            {mode === 'signin' ? (
              <form onSubmit={handleSignIn}>
                <div className="mb-3.5">
                  <label
                    htmlFor="studentLoginEmail"
                    className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                  >
                    Email Address
                  </label>
                  <input
                    id="studentLoginEmail"
                    type="email"
                    className="mca-input"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="studentLoginPass"
                    className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                  >
                    Password
                  </label>
                  <input
                    id="studentLoginPass"
                    type="password"
                    className="mca-input"
                    required
                    placeholder="••••••••"
                    value={pass}
                    onChange={(e) => setPass(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="mca-btn-primary w-full cursor-pointer rounded-[10px] px-4 py-3 text-[0.9rem] font-bold transition hover:-translate-y-px hover:brightness-105"
                >
                  Sign In as Enrollee
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister}>
                <div className="mb-3.5">
                  <label
                    htmlFor="studentRegName"
                    className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                  >
                    Student Name
                  </label>
                  <input
                    id="studentRegName"
                    type="text"
                    className="mca-input"
                    required
                    placeholder="Student Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="mb-3.5">
                  <label
                    htmlFor="studentRegEmail"
                    className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                  >
                    Email Address
                  </label>
                  <input
                    id="studentRegEmail"
                    type="email"
                    className="mca-input"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="mb-3.5">
                    <label
                      htmlFor="studentRegMobile"
                      className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                    >
                      Mobile Number
                    </label>
                    <input
                      id="studentRegMobile"
                      type="text"
                      className="mca-input"
                      required
                      placeholder="0912..."
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                    />
                  </div>
                  <div className="mb-3.5">
                    <label
                      htmlFor="studentRegWhatsapp"
                      className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                    >
                      WhatsApp Number
                    </label>
                    <input
                      id="studentRegWhatsapp"
                      type="text"
                      className="mca-input"
                      required
                      placeholder="+63 912..."
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                    />
                  </div>
                </div>
                <div className="mb-3.5">
                  <label
                    htmlFor="studentRegPass"
                    className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                  >
                    Password
                  </label>
                  <input
                    id="studentRegPass"
                    type="password"
                    className="mca-input"
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    value={pass}
                    onChange={(e) => setPass(e.target.value)}
                  />
                </div>
                <div className="mb-4">
                  <label
                    htmlFor="studentRegConfirmPass"
                    className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="studentRegConfirmPass"
                    type="password"
                    className="mca-input"
                    required
                    minLength={6}
                    placeholder="Re-enter password"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="mca-btn-primary w-full cursor-pointer rounded-[10px] px-4 py-3 text-[0.9rem] font-bold transition hover:-translate-y-px hover:brightness-105"
                >
                  Create Enrollee Account
                </button>
              </form>
            )}

            {feedback && (
              <p
                className={`mb-0 mt-3 text-[0.85rem] ${
                  isError ? 'text-[var(--red)]' : 'text-[var(--green)]'
                }`}
                role="status"
              >
                {feedback}
              </p>
            )}

            <div className="mt-6 border-t border-[var(--border)] pt-4 text-center">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="cursor-pointer bg-transparent p-0 text-[0.84rem] font-semibold text-[var(--text-muted)] transition hover:text-[var(--gold-light)] hover:underline"
              >
                ← Back to Home
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="mca-card-shadow rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-6">
                <div className="mb-4 flex items-center gap-3.5">
                  <div className="mca-avatar grid h-12 w-12 shrink-0 place-items-center rounded-full text-base font-extrabold">
                    {currentStudent.fullName
                      .split(' ')
                      .map((p) => p[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h2 className="m-0 text-[1.25rem] font-extrabold">
                      {currentStudent.fullName}
                    </h2>
                    <p className="m-0 text-[0.84rem] text-[var(--text-muted)]">
                      {currentStudent.email}
                    </p>
                    {currentStudent.isReturningTutee && (
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[rgba(52,211,153,0.4)] bg-[rgba(52,211,153,0.12)] px-2.5 py-0.5 text-[0.72rem] font-bold text-[var(--green)]">
                        <Award className="h-3.5 w-3.5" />
                        Verified Returning Tutee · -₱500 F2F Perk
                      </span>
                    )}
                  </div>
                </div>

                <ul className="mb-5 list-none border-t border-[var(--border)] p-0 text-[0.88rem]">
                  <li className="flex justify-between border-b border-[var(--border)] py-2.5">
                    <span className="text-[var(--text-muted)]">Mobile</span>
                    <strong>
                      {currentStudent.mobile || currentStudent.phone || '—'}
                    </strong>
                  </li>
                  <li className="flex justify-between border-b border-[var(--border)] py-2.5">
                    <span className="text-[var(--text-muted)]">WhatsApp</span>
                    <strong>
                      {currentStudent.whatsapp || currentStudent.phone || '—'}
                    </strong>
                  </li>
                  <li className="flex justify-between border-b border-[var(--border)] py-2.5">
                    <span className="text-[var(--text-muted)]">Member Since</span>
                    <strong>{currentStudent.createdAt}</strong>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={onLogout}
                  className="mca-btn-danger w-full cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold transition hover:brightness-105"
                >
                  Sign Out
                </button>
              </div>

              <div className="mca-card-shadow rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-6">
                <span className="mb-1 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
                  Quick Actions
                </span>
                <h3 className="mb-3 text-[1.25rem] font-extrabold">
                  Ready for Your Next Lesson?
                </h3>
                <p className="mb-5 text-[0.9rem] text-[var(--text-muted)]">
                  Book a 1-on-1 online lesson, join a face-to-face batch, or
                  order official MCA merchandise ({classes.length} programs
                  active · {totalBookedSlots} scheduled slot
                  {totalBookedSlots === 1 ? '' : 's'} in calendar).
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('book-online')}
                    className="mca-btn-primary cursor-pointer rounded-[10px] px-5 py-2.5 text-[0.88rem] font-bold"
                  >
                    Enroll in a Class →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('merch')}
                    className="mca-btn-secondary cursor-pointer rounded-[10px] px-5 py-2.5 text-[0.88rem] font-bold"
                  >
                    Browse Merch
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('programs')}
                    className="mca-btn-secondary cursor-pointer rounded-[10px] px-5 py-2.5 text-[0.88rem] font-bold"
                  >
                    Programs &amp; Rates
                  </button>
                </div>
              </div>
            </div>

            {/* My Transactions Section */}
            <div className="mca-card-shadow rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="mb-1 inline-flex items-center gap-1.5 text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
                    <ReceiptText className="h-3.5 w-3.5" />
                    Transaction History
                  </span>
                  <h3 className="m-0 text-[1.35rem] font-extrabold tracking-[-0.02em]">
                    My Transactions
                  </h3>
                  <p className="mb-0 mt-1 text-[0.85rem] text-[var(--text-muted)]">
                    Your present and previous online enrollments, face-to-face
                    batches, and merchandise orders with MCA.
                  </p>
                </div>

                {/* Summary Counters */}
                <div className="flex flex-wrap gap-2.5">
                  <div className="min-w-[84px] rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] px-3.5 py-2 text-center">
                    <strong className="block text-[1.15rem] leading-tight text-[var(--gold-light)]">
                      {studentTransactions.length}
                    </strong>
                    <span className="text-[0.68rem] font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                      Total
                    </span>
                  </div>
                  <div className="min-w-[84px] rounded-xl border border-[rgba(52,211,153,0.3)] bg-[rgba(52,211,153,0.08)] px-3.5 py-2 text-center">
                    <strong className="block text-[1.15rem] leading-tight text-[var(--green)]">
                      {presentCount}
                    </strong>
                    <span className="text-[0.68rem] font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                      Present
                    </span>
                  </div>
                  <div className="min-w-[84px] rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] px-3.5 py-2 text-center">
                    <strong className="block text-[1.15rem] leading-tight text-[var(--text)]">
                      {previousCount}
                    </strong>
                    <span className="text-[0.68rem] font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                      Previous
                    </span>
                  </div>
                </div>
              </div>

              {/* Type Filters */}
              <div className="mb-5 flex flex-wrap gap-2">
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'online', label: 'Online 1-on-1' },
                    { key: 'f2f', label: 'Face-to-Face' },
                    { key: 'merch', label: 'Merchandise' },
                  ] as { key: 'all' | TransactionType; label: string }[]
                ).map((pill) => {
                  const active = txFilter === pill.key;
                  return (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setTxFilter(pill.key)}
                      className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-[0.8rem] font-bold transition ${
                        active
                          ? 'mca-btn-primary'
                          : 'border border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] hover:border-[var(--border-gold)] hover:text-[var(--text)]'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              {filteredTransactions.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-alt)] px-6 py-10 text-center">
                  <ReceiptText className="mx-auto mb-2.5 h-9 w-9 text-[var(--gold-light)] opacity-75" />
                  <h4 className="m-0 text-[1.02rem] font-extrabold">
                    {studentTransactions.length === 0
                      ? 'No transactions recorded yet'
                      : 'No transactions in this category'}
                  </h4>
                  <p className="mx-auto mb-5 mt-1.5 max-w-[48ch] text-[0.85rem] text-[var(--text-muted)]">
                    {studentTransactions.length === 0
                      ? 'Once you book an online class, enroll in a face-to-face batch, or order MCA merch, it will appear here automatically. Earlier guest requests using your email or phone number will also show up here.'
                      : 'Try switching to "All" or another category above.'}
                  </p>
                  {studentTransactions.length === 0 && (
                    <div className="flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate('book-online')}
                        className="mca-btn-primary cursor-pointer rounded-[10px] px-4 py-2 text-[0.84rem] font-bold"
                      >
                        Enroll Now
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('merch')}
                        className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2 text-[0.84rem] font-bold"
                      >
                        Shop Merch
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {presentTransactions.length > 0 && (
                    <div>
                      <div className="mb-3 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[var(--green)]" />
                        <h4 className="m-0 text-[0.84rem] font-bold uppercase tracking-[0.06em] text-[var(--gold-light)]">
                          Present / Active ({presentTransactions.length})
                        </h4>
                      </div>
                      <div className="space-y-3">
                        {presentTransactions.map(renderTransactionCard)}
                      </div>
                    </div>
                  )}

                  {previousTransactions.length > 0 && (
                    <div>
                      <div className="mb-3 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[var(--text-muted)]" />
                        <h4 className="m-0 text-[0.84rem] font-bold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                          Previous / Past ({previousTransactions.length})
                        </h4>
                      </div>
                      <div className="space-y-3">
                        {previousTransactions.map(renderTransactionCard)}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* My Inquiries & Coach Replies */}
            {(() => {
              const myInquiries = inquiries.filter(
                (inq) =>
                  inq.studentId === currentStudent.id ||
                  inq.email.toLowerCase() === currentStudent.email.toLowerCase()
              );
              const pendingCount = myInquiries.filter(
                (i) => i.status === 'Pending'
              ).length;
              const repliedCount = myInquiries.filter(
                (i) => i.status === 'Replied'
              ).length;

              return (
                <div className="mca-card-shadow rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <MessageSquare
                          className="h-5 w-5 text-[var(--gold-light)]"
                          aria-hidden="true"
                        />
                        <h3 className="m-0 text-[1.18rem] font-extrabold tracking-[-0.02em]">
                          My Inquiries &amp; Coach Replies
                        </h3>
                      </div>
                      <p className="mb-0 mt-1 text-[0.82rem] text-[var(--text-muted)]">
                        Track questions you sent and view responses from Coach
                        Nezil.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {repliedCount > 0 && (
                        <span className="rounded-full bg-[rgba(52,211,153,0.16)] px-2.5 py-1 text-[0.72rem] font-bold text-[var(--green)]">
                          {repliedCount} Replied
                        </span>
                      )}
                      {pendingCount > 0 && (
                        <span className="rounded-full bg-[rgba(251,191,36,0.16)] px-2.5 py-1 text-[0.72rem] font-bold text-[var(--amber)]">
                          {pendingCount} Pending
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onNavigate('contact')}
                        className="mca-btn-secondary cursor-pointer rounded-lg px-3 py-1.5 text-[0.78rem] font-bold transition hover:brightness-110"
                      >
                        + New Inquiry
                      </button>
                    </div>
                  </div>

                  {myInquiries.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-alt)] p-6 text-center text-[0.86rem] text-[var(--text-muted)]">
                      You have not submitted any inquiries yet. Need help with
                      classes, clinics, or tournaments? Send one from the{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('contact')}
                        className="cursor-pointer bg-transparent p-0 font-bold text-[var(--gold-light)] underline"
                      >
                        Contact &amp; Venue
                      </button>{' '}
                      page.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {myInquiries.map((inq) => {
                        const pillClass =
                          inq.status === 'Replied'
                            ? 'bg-[rgba(52,211,153,0.16)] text-[var(--green)]'
                            : inq.status === 'Closed'
                              ? 'bg-[rgba(148,163,184,0.18)] text-[var(--text-muted)]'
                              : 'bg-[rgba(251,191,36,0.16)] text-[var(--amber)]';
                        return (
                          <article
                            key={inq.id}
                            className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4"
                          >
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-md bg-[var(--surface)] px-2 py-0.5 text-[0.72rem] font-bold text-[var(--gold-light)]">
                                  {inq.inquiryType}
                                </span>
                                <span className="text-[0.75rem] text-[var(--text-muted)]">
                                  {formatTransactionDate(inq.createdAt)}
                                </span>
                              </div>
                              <span
                                className={`${pillClass} rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold`}
                              >
                                {inq.status === 'Pending'
                                  ? 'Waiting for Reply'
                                  : inq.status}
                              </span>
                            </div>

                            <p className="m-0 whitespace-pre-line text-[0.88rem] leading-relaxed text-[var(--text)]">
                              {inq.message}
                            </p>

                            {inq.adminReply ? (
                              <div className="mt-3 rounded-lg border border-[var(--border-gold)] bg-[var(--surface)] p-3">
                                <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[0.72rem]">
                                  <strong className="uppercase tracking-[0.06em] text-[var(--gold-light)]">
                                    Coach Nezil&apos;s Response
                                  </strong>
                                  {inq.repliedAt && (
                                    <span className="text-[var(--text-muted)]">
                                      {formatTransactionDate(inq.repliedAt)}
                                    </span>
                                  )}
                                </div>
                                <p className="m-0 whitespace-pre-line text-[0.86rem] leading-relaxed text-[var(--text)]">
                                  {inq.adminReply}
                                </p>
                              </div>
                            ) : (
                              <p className="mb-0 mt-2.5 text-[0.76rem] italic text-[var(--text-muted)]">
                                No response yet. Check back here once Coach
                                Nezil reviews your inquiry.
                              </p>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </section>
  );
};
