import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  MessageSquare,
  Monitor,
  Plus,
  ReceiptText,
  ShoppingBag,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import type {
  AccountType,
  BookedMap,
  ClassProgram,
  EnrolleeAccount,
  RouteId,
  StudentChessRatings,
  StudentInquiry,
  StudentTransaction,
  TransactionType,
} from '../types';
import {
  CHESS_LEVEL_OPTIONS,
  computeAgeFromBirthdate,
  doesTransactionBelongToStudent,
  formatBirthdateDisplay,
  formatStudentRatingsSummary,
  formatTransactionDate,
  getAccountLearners,
  getTodayManilaStr,
  getTransactionStatusClasses,
  getTransactionTypeLabel,
  isTransactionPrevious,
  normalizeChessLevel,
  sanitizeDigitsOnly,
  sanitizePhoneInput,
} from '../data/defaultSiteData';
import { StudentRatingsFields } from './StudentRatingsFields';
import { WhatsappField } from './WhatsappField';

interface StudentPortalPageProps {
  currentStudent: EnrolleeAccount | null;
  classes: ClassProgram[];
  bookedMap: BookedMap;
  transactions: StudentTransaction[];
  inquiries?: StudentInquiry[];
  onLogin: (email: string, pass: string) => { ok: boolean; error?: string };
  onRegister: (payload: {
    accountType: AccountType;
    fullName: string;
    email: string;
    pass: string;
    mobile: string;
    whatsapp: string;
    facebookUrl?: string;
    birthdate: string;
    level: string;
    onlineRapid?: string;
    onlineBlitz?: string;
    fideRating?: string;
    ncfpRating?: string;
  }) => { ok: boolean; error?: string };
  onUpdateProfile?: (
    studentId: string,
    patch: {
      fullName: string;
      mobile: string;
      whatsapp: string;
      facebookUrl?: string;
      birthdate: string;
      level: string;
      onlineRapid?: string;
      onlineBlitz?: string;
      fideRating?: string;
      ncfpRating?: string;
    }
  ) => { ok: boolean; error?: string };
  onAddChild?: (
    accountId: string,
    child: {
      fullName: string;
      birthdate: string;
      level: string;
      onlineRapid?: string;
      onlineBlitz?: string;
      fideRating?: string;
      ncfpRating?: string;
    }
  ) => { ok: boolean; error?: string };
  onUpdateChild?: (
    accountId: string,
    childId: string,
    patch: {
      fullName: string;
      birthdate: string;
      level: string;
      onlineRapid?: string;
      onlineBlitz?: string;
      fideRating?: string;
      ncfpRating?: string;
    }
  ) => { ok: boolean; error?: string };
  onDeleteChild?: (accountId: string, childId: string) => void;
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
  onUpdateProfile,
  onAddChild,
  onUpdateChild,
  onDeleteChild,
  onLogout,
  onNavigate,
}) => {
  const todayManilaStr = useMemo(() => getTodayManilaStr(), []);
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [regAccountType, setRegAccountType] = useState<AccountType>('student');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [fullName, setFullName] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [level, setLevel] = useState('Zero Knowledge');
  const [regRatings, setRegRatings] = useState<StudentChessRatings>({});
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isError, setIsError] = useState(false);
  const [txFilter, setTxFilter] = useState<'all' | TransactionType>('all');
  const [learnerFilter, setLearnerFilter] = useState<string>('all');

  // Edit profile state (for My Account)
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBirthdate, setEditBirthdate] = useState('');
  const [editLevel, setEditLevel] = useState('Zero Knowledge');
  const [editRatings, setEditRatings] = useState<StudentChessRatings>({});
  const [editMobile, setEditMobile] = useState('');
  const [editWhatsapp, setEditWhatsapp] = useState('');
  const [editFacebookUrl, setEditFacebookUrl] = useState('');
  const [profileFeedback, setProfileFeedback] = useState('');
  const [profileError, setProfileError] = useState(false);

  // Linked children / family learners state
  const [showAddChild, setShowAddChild] = useState(false);
  const [childName, setChildName] = useState('');
  const [childBirthdate, setChildBirthdate] = useState('');
  const [childLevel, setChildLevel] = useState('Zero Knowledge');
  const [childRatings, setChildRatings] = useState<StudentChessRatings>({});
  const [editingChildId, setEditingChildId] = useState<string | null>(null);
  const [confirmDeleteChildId, setConfirmDeleteChildId] = useState<string | null>(null);
  const [childFeedback, setChildFeedback] = useState('');
  const [childError, setChildError] = useState(false);

  const computedRegAge = useMemo(
    () => computeAgeFromBirthdate(birthdate, todayManilaStr),
    [birthdate, todayManilaStr]
  );

  const computedEditAge = useMemo(
    () => computeAgeFromBirthdate(editBirthdate, todayManilaStr),
    [editBirthdate, todayManilaStr]
  );

  const computedChildAge = useMemo(
    () => computeAgeFromBirthdate(childBirthdate, todayManilaStr),
    [childBirthdate, todayManilaStr]
  );

  const isParentAccount = currentStudent?.accountType === 'parent';

  const accountLearners = useMemo(
    () => getAccountLearners(currentStudent),
    [currentStudent]
  );

  useEffect(() => {
    if (isParentAccount && accountLearners.length === 0) {
      setShowAddChild(true);
    }
  }, [isParentAccount, accountLearners.length]);

  const startEditingProfile = () => {
    if (!currentStudent) return;
    setEditName(currentStudent.fullName || '');
    setEditBirthdate(currentStudent.birthdate || '');
    setEditLevel(normalizeChessLevel(currentStudent.level));
    setEditRatings({
      onlineRapid: currentStudent.onlineRapid || '',
      onlineBlitz: currentStudent.onlineBlitz || '',
      fideRating: currentStudent.fideRating || '',
      ncfpRating: currentStudent.ncfpRating || '',
    });
    setEditMobile(sanitizeDigitsOnly(currentStudent.mobile || ''));
    setEditWhatsapp(sanitizePhoneInput(currentStudent.whatsapp || ''));
    setEditFacebookUrl(currentStudent.facebookUrl || '');
    setProfileFeedback('');
    setProfileError(false);
    setEditingProfile(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent || !onUpdateProfile) return;
    const cleanBirthdate = isParentAccount ? '' : editBirthdate.trim();
    if (!isParentAccount) {
      const age = computeAgeFromBirthdate(cleanBirthdate, todayManilaStr);
      if (!cleanBirthdate || !age) {
        setProfileError(true);
        setProfileFeedback('Please enter a valid birthdate.');
        return;
      }
    }
    const cleanMobile = sanitizeDigitsOnly(editMobile);
    const cleanWa = sanitizePhoneInput(editWhatsapp);
    if (!cleanMobile && !cleanWa) {
      setProfileError(true);
      setProfileFeedback(
        'Please enter a Local Mobile (PH) number, WhatsApp (International) number, or both.'
      );
      return;
    }
    const res = onUpdateProfile(currentStudent.id, {
      fullName: editName.trim(),
      mobile: cleanMobile,
      whatsapp: cleanWa,
      facebookUrl: editFacebookUrl.trim(),
      birthdate: cleanBirthdate,
      level: isParentAccount ? '' : editLevel,
      onlineRapid: isParentAccount ? '' : editRatings.onlineRapid,
      onlineBlitz: isParentAccount ? '' : editRatings.onlineBlitz,
      fideRating: isParentAccount ? '' : editRatings.fideRating,
      ncfpRating: isParentAccount ? '' : editRatings.ncfpRating,
    });
    if (res.ok) {
      setProfileError(false);
      setProfileFeedback(
        'Profile updated! Your details will now auto-fill on enrollment.'
      );
      setEditingProfile(false);
    } else {
      setProfileError(true);
      setProfileFeedback(res.error || 'Could not update profile.');
    }
  };

  const resetChildForm = () => {
    setChildName('');
    setChildBirthdate('');
    setChildLevel('Zero Knowledge');
    setChildRatings({});
    setEditingChildId(null);
    setShowAddChild(false);
  };

  const handleSaveChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent) return;
    const cleanBirthdate = childBirthdate.trim();
    const age = computeAgeFromBirthdate(cleanBirthdate, todayManilaStr);
    if (!childName.trim()) {
      setChildError(true);
      setChildFeedback('Please enter the student / child full name.');
      return;
    }
    if (!cleanBirthdate || !age) {
      setChildError(true);
      setChildFeedback('Please enter a valid birthdate.');
      return;
    }
    const res = editingChildId
      ? onUpdateChild?.(currentStudent.id, editingChildId, {
          fullName: childName.trim(),
          birthdate: cleanBirthdate,
          level: childLevel,
          ...childRatings,
        })
      : onAddChild?.(currentStudent.id, {
          fullName: childName.trim(),
          birthdate: cleanBirthdate,
          level: childLevel,
          ...childRatings,
        });
    if (res && !res.ok) {
      setChildError(true);
      setChildFeedback(res.error || 'Could not save child profile.');
      return;
    }
    setChildError(false);
    setChildFeedback(
      editingChildId
        ? `Updated profile for ${childName.trim()}.`
        : `Added ${childName.trim()} under your account! You can now select them separately when enrolling.`
    );
    resetChildForm();
  };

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
    const isParentReg = regAccountType === 'parent';
    const cleanBirthdate = isParentReg ? '' : birthdate.trim();
    if (!isParentReg) {
      const age = computeAgeFromBirthdate(cleanBirthdate, todayManilaStr);
      if (!cleanBirthdate || !age) {
        setIsError(true);
        setFeedback('Please enter a valid birthdate.');
        return;
      }
    }
    const cleanMobile = sanitizeDigitsOnly(mobile);
    const cleanWa = sanitizePhoneInput(whatsapp);
    if (!cleanMobile && !cleanWa) {
      setIsError(true);
      setFeedback(
        'Please enter a Local Mobile (PH) number, WhatsApp (International) number, or both.'
      );
      return;
    }
    if (pass !== confirmPass) {
      setIsError(true);
      setFeedback('Passwords do not match. Please re-enter the same password.');
      return;
    }
    const res = onRegister({
      accountType: regAccountType,
      fullName: fullName.trim(),
      email: email.trim(),
      pass,
      mobile: cleanMobile,
      whatsapp: cleanWa,
      facebookUrl: facebookUrl.trim(),
      birthdate: cleanBirthdate,
      level: isParentReg ? '' : level,
      onlineRapid: isParentReg ? '' : regRatings.onlineRapid,
      onlineBlitz: isParentReg ? '' : regRatings.onlineBlitz,
      fideRating: isParentReg ? '' : regRatings.fideRating,
      ncfpRating: isParentReg ? '' : regRatings.ncfpRating,
    });
    if (res.ok) {
      setFeedback('');
      setIsError(false);
      setFullName('');
      setBirthdate('');
      setLevel('Zero Knowledge');
      setRegRatings({});
      setEmail('');
      setPass('');
      setConfirmPass('');
      setMobile('');
      setWhatsapp('');
      setFacebookUrl('');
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

  const studentNamesInTx = useMemo(() => {
    const names = new Set<string>();
    accountLearners.forEach((l) => {
      if (l.fullName.trim()) names.add(l.fullName.trim());
    });
    studentTransactions.forEach((tx) => {
      if (tx.studentName.trim()) names.add(tx.studentName.trim());
    });
    return Array.from(names);
  }, [accountLearners, studentTransactions]);

  const filteredTransactions = useMemo(() => {
    return studentTransactions.filter((tx) => {
      if (txFilter !== 'all' && tx.type !== txFilter) return false;
      if (learnerFilter !== 'all') {
        const matchName =
          tx.studentName.trim().toLowerCase() ===
          learnerFilter.trim().toLowerCase();
        if (!matchName) return false;
      }
      return true;
    });
  }, [studentTransactions, txFilter, learnerFilter]);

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
          {tx.studentName && (
            <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[0.68rem] font-semibold text-[var(--text)]">
              Student: {tx.studentName}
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
              ? 'Manage your saved student details and track your enrollments and merchandise orders with MCA.'
              : 'Sign in or create an account once with your student details — they auto-fill every time you enroll.'}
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
                <div className="mb-4">
                  <span className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]">
                    Account Type
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setRegAccountType('student');
                        setFeedback('');
                      }}
                      className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                        regAccountType === 'student'
                          ? 'border-[var(--gold)] bg-[rgba(212,175,55,0.14)] text-[var(--text)]'
                          : 'border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] hover:border-[var(--border-gold)]'
                      }`}
                    >
                      <strong className="block text-[0.84rem] leading-tight">
                        Student Account
                      </strong>
                      <span className="mt-1 block text-[0.7rem] leading-snug opacity-85">
                        Single learner enrolling for self
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRegAccountType('parent');
                        setFeedback('');
                      }}
                      className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                        regAccountType === 'parent'
                          ? 'border-[var(--gold)] bg-[rgba(212,175,55,0.14)] text-[var(--text)]'
                          : 'border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] hover:border-[var(--border-gold)]'
                      }`}
                    >
                      <strong className="block text-[0.84rem] leading-tight">
                        Parent Account
                      </strong>
                      <span className="mt-1 block text-[0.7rem] leading-snug opacity-85">
                        Add 1 or more children under one email
                      </span>
                    </button>
                  </div>
                  {regAccountType === 'parent' && (
                    <p className="mb-0 mt-2 rounded-lg border border-[rgba(96,165,250,0.3)] bg-[rgba(96,165,250,0.08)] px-3 py-2 text-[0.74rem] leading-snug text-[#bfdbfe]">
                      Enter <strong>parent / guardian details</strong> below.
                      After creating your account, you will add each child&apos;s
                      details inside <strong>My Account</strong> — only children
                      can be enrolled and receive student discounts.
                    </p>
                  )}
                </div>
                <div className="mb-3.5">
                  <label
                    htmlFor="studentRegName"
                    className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                  >
                    {regAccountType === 'parent'
                      ? 'Parent / Guardian Full Name'
                      : 'Student Full Name'}
                  </label>
                  <input
                    id="studentRegName"
                    type="text"
                    className="mca-input"
                    required
                    placeholder={
                      regAccountType === 'parent'
                        ? 'Parent / Guardian Full Name'
                        : 'Full Name'
                    }
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                {regAccountType === 'student' && (
                  <>
                    <div className="grid grid-cols-[minmax(0,1fr)_84px] items-end gap-3 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,0.65fr)]">
                      <div className="mb-3.5 min-w-0">
                        <label
                          htmlFor="studentRegBirthdate"
                          className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                        >
                          Birthdate
                        </label>
                        <input
                          id="studentRegBirthdate"
                          type="date"
                          max={todayManilaStr}
                          className="mca-input h-[46px]"
                          required
                          value={birthdate}
                          onChange={(e) => setBirthdate(e.target.value)}
                        />
                      </div>
                      <div className="mb-3.5 min-w-0">
                        <label
                          htmlFor="studentRegAge"
                          className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                        >
                          Age
                        </label>
                        <input
                          id="studentRegAge"
                          type="text"
                          readOnly
                          className="mca-input h-[46px] cursor-default text-center font-bold opacity-85"
                          placeholder="Auto"
                          value={computedRegAge}
                        />
                      </div>
                    </div>
                    <div className="mb-3.5">
                      <label
                        htmlFor="studentRegLevel"
                        className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                      >
                        Chess Level{' '}
                        <span className="text-[0.72rem] font-normal">
                          (can be updated anytime when enrolling)
                        </span>
                      </label>
                      <select
                        id="studentRegLevel"
                        className="mca-input"
                        required
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                      >
                        {CHESS_LEVEL_OPTIONS.map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {lvl}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="mb-3.5">
                      <StudentRatingsFields
                        idPrefix="studentReg"
                        values={regRatings}
                        onChange={setRegRatings}
                      />
                    </div>
                  </>
                )}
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
                <p className="mb-2 mt-1 text-[0.74rem] text-[var(--text-muted)]">
                  Provide your <strong>Local (Philippines)</strong> mobile
                  number, your <strong>International (Foreign)</strong> WhatsApp
                  number, or both.
                </p>
                <div className="space-y-3.5 pb-3.5">
                  <div>
                    <label
                      htmlFor="studentRegMobile"
                      className="mb-1.5 flex items-baseline gap-2 text-[0.84rem] font-semibold text-[var(--text-muted)]"
                    >
                      Mobile Number
                      <span className="text-[0.72rem] font-bold text-[var(--gold-light)]">
                        Local · Philippines
                      </span>
                    </label>
                    <input
                      id="studentRegMobile"
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      className="mca-input"
                      placeholder="09171234567"
                      value={mobile}
                      onChange={(e) =>
                        setMobile(sanitizeDigitsOnly(e.target.value))
                      }
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="studentRegWhatsapp"
                      className="mb-1.5 flex items-baseline gap-2 text-[0.84rem] font-semibold text-[var(--text-muted)]"
                    >
                      WhatsApp Number
                      <span className="text-[0.72rem] font-bold text-[var(--gold-light)]">
                        International · Foreign
                      </span>
                    </label>
                    <WhatsappField
                      id="studentRegWhatsapp"
                      value={whatsapp}
                      onChange={setWhatsapp}
                      placeholder="Enter number"
                    />
                  </div>
                </div>
                <div className="mb-3.5">
                  <label
                    htmlFor="studentRegFb"
                    className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                  >
                    Facebook Account / Link{' '}
                    <span className="text-[0.72rem] font-normal">
                      (optional · required for Face-to-Face, recommended for Online GC)
                    </span>
                  </label>
                  <input
                    id="studentRegFb"
                    type="text"
                    className="mca-input"
                    placeholder="facebook.com/yourprofile or Messenger name"
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                  />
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
                  {regAccountType === 'parent'
                    ? 'Create Parent Account'
                    : 'Create Student Account'}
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
                    {isParentAccount ? (
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[rgba(96,165,250,0.4)] bg-[rgba(96,165,250,0.12)] px-2.5 py-0.5 text-[0.72rem] font-bold text-[#93c5fd]">
                        <Users className="h-3.5 w-3.5" />
                        Parent / Guardian Account
                      </span>
                    ) : (
                      currentStudent.isReturningTutee && (
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[rgba(52,211,153,0.4)] bg-[rgba(52,211,153,0.12)] px-2.5 py-0.5 text-[0.72rem] font-bold text-[var(--green)]">
                          <Award className="h-3.5 w-3.5" />
                          Verified Returning Tutee · -₱500 F2F Perk
                        </span>
                      )
                    )}
                  </div>
                </div>

                {!editingProfile ? (
                  <>
                    {!isParentAccount && !currentStudent.birthdate && (
                      <div className="mb-4 rounded-xl border border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.1)] px-3.5 py-2.5 text-[0.82rem] text-[var(--text)]">
                        <strong className="text-[var(--amber)]">
                          Action needed:
                        </strong>{' '}
                        Add your birthdate and chess level once so they
                        auto-fill on your next Online or Face-to-Face
                        enrollment.
                      </div>
                    )}
                    <ul className="mb-4 list-none border-t border-[var(--border)] p-0 text-[0.88rem]">
                      {!isParentAccount && (
                        <>
                          <li className="flex justify-between gap-3 border-b border-[var(--border)] py-2.5">
                            <span className="text-[var(--text-muted)]">
                              Birthdate &amp; Age
                            </span>
                            <strong className="text-right">
                              {currentStudent.birthdate
                                ? `${formatBirthdateDisplay(currentStudent.birthdate) || currentStudent.birthdate}${
                                    computeAgeFromBirthdate(
                                      currentStudent.birthdate,
                                      todayManilaStr
                                    )
                                      ? ` (${computeAgeFromBirthdate(
                                          currentStudent.birthdate,
                                          todayManilaStr
                                        )} yrs old)`
                                      : ''
                                  }`
                                : 'Not set yet'}
                            </strong>
                          </li>
                          <li className="flex justify-between gap-3 border-b border-[var(--border)] py-2.5">
                            <span className="text-[var(--text-muted)]">
                              Chess Level
                            </span>
                            <strong>
                              {normalizeChessLevel(currentStudent.level)}
                            </strong>
                          </li>
                          <li className="flex justify-between gap-3 border-b border-[var(--border)] py-2.5">
                            <span className="text-[var(--text-muted)]">
                              Chess Ratings
                            </span>
                            <strong className="max-w-[60%] text-right">
                              {formatStudentRatingsSummary(currentStudent) || '—'}
                            </strong>
                          </li>
                        </>
                      )}
                      <li className="flex justify-between gap-3 border-b border-[var(--border)] py-2.5">
                        <span className="text-[var(--text-muted)]">
                          Mobile (Local · PH)
                        </span>
                        <strong>{currentStudent.mobile || '—'}</strong>
                      </li>
                      <li className="flex justify-between gap-3 border-b border-[var(--border)] py-2.5">
                        <span className="text-[var(--text-muted)]">
                          WhatsApp (International)
                        </span>
                        <strong>{currentStudent.whatsapp || '—'}</strong>
                      </li>
                      <li className="flex justify-between gap-3 border-b border-[var(--border)] py-2.5">
                        <span className="text-[var(--text-muted)]">
                          Facebook
                        </span>
                        <strong className="max-w-[60%] truncate text-right">
                          {currentStudent.facebookUrl || '—'}
                        </strong>
                      </li>
                      <li className="flex justify-between gap-3 border-b border-[var(--border)] py-2.5">
                        <span className="text-[var(--text-muted)]">
                          Member Since
                        </span>
                        <strong>{currentStudent.createdAt}</strong>
                      </li>
                    </ul>

                    {profileFeedback && (
                      <p
                        className={`mb-3 mt-0 text-[0.82rem] font-semibold ${
                          profileError
                            ? 'text-[var(--red)]'
                            : 'text-[var(--green)]'
                        }`}
                        role="status"
                      >
                        {profileFeedback}
                      </p>
                    )}

                    <div className="flex gap-2.5">
                      {onUpdateProfile && (
                        <button
                          type="button"
                          onClick={startEditingProfile}
                          className="mca-btn-secondary flex-1 cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.86rem] font-bold transition hover:brightness-105"
                        >
                          Edit Profile
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onLogout}
                        className="mca-btn-danger flex-1 cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.86rem] font-bold transition hover:brightness-105"
                      >
                        Sign Out
                      </button>
                    </div>
                  </>
                ) : (
                  <form
                    onSubmit={handleSaveProfile}
                    className="border-t border-[var(--border)] pt-4"
                  >
                    <div className="mb-3">
                      <label
                        htmlFor="editStuName"
                        className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]"
                      >
                        {isParentAccount
                          ? 'Parent / Guardian Full Name'
                          : 'Student Full Name'}
                      </label>
                      <input
                        id="editStuName"
                        type="text"
                        className="mca-input"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    </div>
                    {!isParentAccount && (
                      <>
                        <div className="grid grid-cols-[minmax(0,1fr)_84px] items-end gap-2.5 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,0.65fr)]">
                          <div className="mb-3 min-w-0">
                            <label
                              htmlFor="editStuBirthdate"
                              className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]"
                            >
                              Birthdate
                            </label>
                            <input
                              id="editStuBirthdate"
                              type="date"
                              max={todayManilaStr}
                              className="mca-input h-[46px]"
                              required
                              value={editBirthdate}
                              onChange={(e) => setEditBirthdate(e.target.value)}
                            />
                          </div>
                          <div className="mb-3 min-w-0">
                            <label
                              htmlFor="editStuAge"
                              className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]"
                            >
                              Age
                            </label>
                            <input
                              id="editStuAge"
                              type="text"
                              readOnly
                              className="mca-input h-[46px] cursor-default text-center font-bold opacity-85"
                              placeholder="Auto"
                              value={computedEditAge}
                            />
                          </div>
                        </div>
                        <div className="mb-3">
                          <label
                            htmlFor="editStuLevel"
                            className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]"
                          >
                            Chess Level
                          </label>
                          <select
                            id="editStuLevel"
                            className="mca-input"
                            required
                            value={editLevel}
                            onChange={(e) => setEditLevel(e.target.value)}
                          >
                            {CHESS_LEVEL_OPTIONS.map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="mb-3">
                          <StudentRatingsFields
                            idPrefix="editStu"
                            values={editRatings}
                            onChange={setEditRatings}
                            compact
                          />
                        </div>
                      </>
                    )}
                    <div className="space-y-3 pb-3">
                      <div>
                        <label
                          htmlFor="editStuMobile"
                          className="mb-1 flex items-baseline gap-2 text-[0.8rem] font-semibold text-[var(--text-muted)]"
                        >
                          Mobile Number
                          <span className="text-[0.7rem] font-bold text-[var(--gold-light)]">
                            Local · Philippines
                          </span>
                        </label>
                        <input
                          id="editStuMobile"
                          type="tel"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          className="mca-input"
                          placeholder="09171234567"
                          value={editMobile}
                          onChange={(e) =>
                            setEditMobile(sanitizeDigitsOnly(e.target.value))
                          }
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="editStuWhatsapp"
                          className="mb-1 flex items-baseline gap-2 text-[0.8rem] font-semibold text-[var(--text-muted)]"
                        >
                          WhatsApp Number
                          <span className="text-[0.7rem] font-bold text-[var(--gold-light)]">
                            International · Foreign
                          </span>
                        </label>
                        <WhatsappField
                          id="editStuWhatsapp"
                          value={editWhatsapp}
                          onChange={setEditWhatsapp}
                          placeholder="Enter number"
                        />
                      </div>
                    </div>
                    <div className="mb-3">
                      <label
                        htmlFor="editStuFb"
                        className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]"
                      >
                        Facebook Account / Link{' '}
                        <span className="text-[0.7rem] font-normal">
                          (optional · required for Face-to-Face, recommended for Online GC)
                        </span>
                      </label>
                      <input
                        id="editStuFb"
                        type="text"
                        className="mca-input"
                        placeholder="facebook.com/yourprofile or Messenger name"
                        value={editFacebookUrl}
                        onChange={(e) => setEditFacebookUrl(e.target.value)}
                      />
                    </div>
                    {profileFeedback && (
                      <p
                        className={`mb-3 mt-0 text-[0.8rem] font-semibold ${
                          profileError
                            ? 'text-[var(--red)]'
                            : 'text-[var(--green)]'
                        }`}
                        role="status"
                      >
                        {profileFeedback}
                      </p>
                    )}
                    <div className="flex gap-2.5">
                      <button
                        type="submit"
                        className="mca-btn-primary flex-1 cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.86rem] font-bold"
                      >
                        Save Details
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProfile(false);
                          setProfileFeedback('');
                        }}
                        className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.86rem] font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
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

            {/* Family / Multiple Children Under This Account */}
            {onAddChild &&
              (isParentAccount ||
                (currentStudent.students || []).length > 0) && (
              <div className="mca-card-shadow rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="mb-1 inline-flex items-center gap-1.5 text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
                      <UserPlus className="h-3.5 w-3.5" />
                      {isParentAccount
                        ? 'Parent Account · Learners'
                        : 'Family / Sibling Profiles'}
                    </span>
                    <h3 className="m-0 text-[1.2rem] font-extrabold tracking-[-0.02em]">
                      {isParentAccount
                        ? `Children Under This Account (${accountLearners.length})`
                        : `Students Under This Account (${accountLearners.length})`}
                    </h3>
                    <p className="mb-0 mt-1 text-[0.84rem] text-[var(--text-muted)]">
                      {isParentAccount
                        ? 'Add each child’s details below. Only added children can be enrolled and marked separately for Returning Tutee discounts — the parent account itself is strictly the account creator.'
                        : 'Each child gets their own separate enrollment, transaction record, and independent Returning Tutee status.'}
                    </p>
                  </div>
                  {!showAddChild && (
                    <button
                      type="button"
                      onClick={() => {
                        resetChildForm();
                        setChildFeedback('');
                        setShowAddChild(true);
                      }}
                      className="mca-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] px-4 py-2 text-[0.84rem] font-bold"
                    >
                      <Plus className="h-4 w-4" />
                      Add Child / Student
                    </button>
                  )}
                </div>

                {childFeedback && (
                  <p
                    className={`mb-3 mt-0 rounded-lg border px-3 py-2 text-[0.82rem] font-semibold ${
                      childError
                        ? 'border-[rgba(248,113,113,0.35)] bg-[rgba(248,113,113,0.1)] text-[var(--red)]'
                        : 'border-[rgba(52,211,153,0.35)] bg-[rgba(52,211,153,0.1)] text-[var(--green)]'
                    }`}
                    role="status"
                  >
                    {childFeedback}
                  </p>
                )}

                {accountLearners.length === 0 && !showAddChild && (
                  <div className="rounded-xl border border-dashed border-[var(--border-gold)] bg-[var(--bg-alt)] p-5 text-center">
                    <p className="m-0 text-[0.9rem] font-semibold text-[var(--text)]">
                      No children added yet.
                    </p>
                    <p className="mb-0 mt-1 text-[0.8rem] text-[var(--text-muted)]">
                      Add your child&apos;s name, birthdate, and chess level
                      before enrolling in a class.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {accountLearners.map((learner, idx) => {
                    const isPrimary = !isParentAccount && idx === 0;
                    const learnerAge = computeAgeFromBirthdate(
                      learner.birthdate,
                      todayManilaStr
                    );
                    return (
                      <div
                        key={learner.id}
                        className="flex flex-col justify-between gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4"
                      >
                        <div>
                          <div className="mb-1 flex flex-wrap items-center gap-1.5">
                            <strong className="text-[0.95rem]">
                              {learner.fullName}
                            </strong>
                            {isPrimary && (
                              <span className="rounded-full bg-[rgba(212,175,55,0.15)] px-2 py-0.5 text-[0.65rem] font-bold text-[var(--gold-light)]">
                                Primary
                              </span>
                            )}
                            {learner.isReturningTutee ? (
                              <span className="rounded-full border border-[rgba(52,211,153,0.35)] bg-[rgba(52,211,153,0.12)] px-2 py-0.5 text-[0.65rem] font-bold text-[var(--green)]">
                                Returning (-₱500 F2F)
                              </span>
                            ) : (
                              <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[0.65rem] font-semibold text-[var(--text-muted)]">
                                New Student
                              </span>
                            )}
                          </div>
                          <p className="m-0 text-[0.78rem] text-[var(--text-muted)]">
                            {learner.birthdate
                              ? `${formatBirthdateDisplay(learner.birthdate) || learner.birthdate}${
                                  learnerAge ? ` · ${learnerAge} yrs old` : ''
                                }`
                              : 'Birthdate not set'}
                          </p>
                          <p className="mb-0 mt-1 text-[0.78rem] text-[var(--text-muted)]">
                            Level:{' '}
                            <strong className="text-[var(--gold-light)]">
                              {normalizeChessLevel(learner.level)}
                            </strong>
                          </p>
                          {formatStudentRatingsSummary(learner) && (
                            <p className="mb-0 mt-0.5 text-[0.74rem] text-[var(--text-muted)]">
                              {formatStudentRatingsSummary(learner)}
                            </p>
                          )}
                        </div>
                        {!isPrimary && (
                          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingChildId(learner.id);
                                setChildName(learner.fullName);
                                setChildBirthdate(learner.birthdate || '');
                                setChildLevel(normalizeChessLevel(learner.level));
                                setChildRatings({
                                  onlineRapid: learner.onlineRapid || '',
                                  onlineBlitz: learner.onlineBlitz || '',
                                  fideRating: learner.fideRating || '',
                                  ncfpRating: learner.ncfpRating || '',
                                });
                                setChildFeedback('');
                                setShowAddChild(true);
                              }}
                              className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[0.74rem] font-bold text-[var(--text)] hover:border-[var(--border-gold)]"
                            >
                              Edit
                            </button>
                            {confirmDeleteChildId === learner.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteChild?.(currentStudent.id, learner.id);
                                    setConfirmDeleteChildId(null);
                                    setChildError(false);
                                    setChildFeedback(
                                      `Removed ${learner.fullName} from your account.`
                                    );
                                  }}
                                  className="mca-btn-danger cursor-pointer rounded-lg px-2.5 py-1 text-[0.74rem] font-bold"
                                >
                                  Confirm Remove
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteChildId(null)}
                                  className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[0.74rem] font-bold text-[var(--text-muted)]"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteChildId(learner.id)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[rgba(248,113,113,0.3)] bg-[rgba(248,113,113,0.08)] px-2.5 py-1 text-[0.74rem] font-bold text-[var(--red)] hover:brightness-110"
                              >
                                <Trash2 className="h-3 w-3" />
                                Remove
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {showAddChild && (
                  <form
                    onSubmit={handleSaveChild}
                    className="mt-4 rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-4"
                  >
                    <h4 className="mb-3 mt-0 text-[0.98rem] font-extrabold text-[var(--gold-light)]">
                      {editingChildId
                        ? 'Edit Child / Student Profile'
                        : 'Add Another Child / Student'}
                    </h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.1fr)_minmax(0,0.5fr)_minmax(0,1fr)]">
                      <div className="min-w-0">
                        <label
                          htmlFor="childFullName"
                          className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]"
                        >
                          Full Name
                        </label>
                        <input
                          id="childFullName"
                          type="text"
                          className="mca-input h-[46px]"
                          required
                          placeholder="Child's full name"
                          value={childName}
                          onChange={(e) => setChildName(e.target.value)}
                        />
                      </div>
                      <div className="min-w-0">
                        <label
                          htmlFor="childBirthdate"
                          className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]"
                        >
                          Birthdate
                        </label>
                        <input
                          id="childBirthdate"
                          type="date"
                          max={todayManilaStr}
                          className="mca-input h-[46px]"
                          required
                          value={childBirthdate}
                          onChange={(e) => setChildBirthdate(e.target.value)}
                        />
                      </div>
                      <div className="min-w-0">
                        <label
                          htmlFor="childAge"
                          className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]"
                        >
                          Age
                        </label>
                        <input
                          id="childAge"
                          type="text"
                          readOnly
                          className="mca-input h-[46px] cursor-default text-center font-bold opacity-85"
                          placeholder="Auto"
                          value={computedChildAge}
                        />
                      </div>
                      <div className="min-w-0">
                        <label
                          htmlFor="childLevel"
                          className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]"
                        >
                          Chess Level
                        </label>
                        <select
                          id="childLevel"
                          className="mca-input h-[46px]"
                          required
                          value={childLevel}
                          onChange={(e) => setChildLevel(e.target.value)}
                        >
                          {CHESS_LEVEL_OPTIONS.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="mt-3">
                      <StudentRatingsFields
                        idPrefix="child"
                        values={childRatings}
                        onChange={setChildRatings}
                        compact
                      />
                    </div>
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      <button
                        type="submit"
                        className="mca-btn-primary cursor-pointer rounded-[10px] px-4 py-2 text-[0.84rem] font-bold"
                      >
                        {editingChildId ? 'Save Changes' : 'Save Child Profile'}
                      </button>
                      <button
                        type="button"
                        onClick={resetChildForm}
                        className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2 text-[0.84rem] font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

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

              {/* Type & Student Filters */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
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
                {studentNamesInTx.length > 1 && (
                  <select
                    aria-label="Filter transactions by student"
                    className="mca-input max-w-[210px] py-1.5 text-[0.8rem]"
                    value={learnerFilter}
                    onChange={(e) => setLearnerFilter(e.target.value)}
                  >
                    <option value="all">All Students</option>
                    {studentNamesInTx.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                )}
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
