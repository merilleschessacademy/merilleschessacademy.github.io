import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  Globe,
  PauseCircle,
  Tag,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  BookedMap,
  ClassProgram,
  ContactData,
  EnrolleeAccount,
  EnrollmentAvailability,
  F2FScheduleData,
  OnlineSlot,
  PaymentSettingsData,
  PreparedActionLinks,
  RouteId,
  StudentChessRatings,
  StudentTransaction,
  VoucherCode,
} from '../types';
import {
  CHESS_LEVEL_OPTIONS,
  DEFAULT_ENROLLMENT_AVAILABILITY,
  DEFAULT_GCASH_QR_PATH,
  buildActionLinks,
  cleanStudentRatings,
  computeAgeFromBirthdate,
  formatApproxUsdFromPhp,
  formatBirthdateDisplay,
  formatF2FSlotsLabel,
  formatStudentRatingsSummary,
  getAccountLearners,
  getF2FTrackSlotInfo,
  getNowManilaMinutes,
  getOnlineSlotsForDate,
  getStatusPillClasses,
  getTodayManilaStr,
  isOnlineSlotPassedForDate,
  normalizeChessLevel,
  parsePhpNumber,
  validateVoucherCode,
} from '../data/defaultSiteData';
import { StudentRatingsFields } from './StudentRatingsFields';
import { ActionLinksFeedback } from './ActionLinksFeedback';

interface BookOnlinePageProps {
  classes: ClassProgram[];
  onlineSlots: OnlineSlot[];
  extraSlotsByDate?: Record<string, OnlineSlot[]>;
  bookedMap: BookedMap;
  contact: ContactData;
  f2fSchedule: F2FScheduleData;
  enrollmentAvailability?: EnrollmentAvailability;
  paymentSettings: PaymentSettingsData;
  currentStudent?: EnrolleeAccount | null;
  vouchers?: VoucherCode[];
  initialSelection?: {
    tab: EnrollTab;
    track?: F2FTrackKey;
    nonce: number;
  } | null;
  onAddTransaction?: (
    payload: Omit<StudentTransaction, 'id' | 'status' | 'createdAt'>
  ) => void;
  onBookSlot: (dateStr: string, slotId: string) => void;
  onBookMultipleSlots?: (bookings: { dateStr: string; slotId: string }[]) => void;
  onIncrementF2FSlot?: (track: F2FTrackKey) => void;
  onRedeemVoucher?: (voucherId: string) => void;
  onUpdateLearnerLevel?: (
    accountId: string,
    learnerId: string,
    level: string,
    ratings?: StudentChessRatings
  ) => void;
  onSaveFacebookUrl?: (accountId: string, facebookUrl: string) => void;
  onNavigate?: (route: RouteId) => void;
}

type EnrollTab = 'online' | 'f2f';
type F2FTrackKey = 'beginner' | 'advanced' | 'elite';

function formatYMD(y: number, mZero: number, d: number): string {
  return `${y}-${String(mZero + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

const TIMEZONE_OPTIONS: { value: string; label: string }[] = [
  { value: 'Asia/Manila', label: 'Philippines / Manila (PHT)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
  { value: 'Asia/Tokyo', label: 'Japan / Korea (JST/KST)' },
  { value: 'Asia/Dubai', label: 'UAE / Dubai (GST)' },
  { value: 'Asia/Riyadh', label: 'Saudi Arabia (AST)' },
  { value: 'Europe/London', label: 'UK / London (GMT/BST)' },
  { value: 'Europe/Paris', label: 'Central Europe (CET/CEST)' },
  { value: 'America/New_York', label: 'US East / Toronto (EST/EDT)' },
  { value: 'America/Chicago', label: 'US Central (CST/CDT)' },
  { value: 'America/Denver', label: 'US Mountain (MST/MDT)' },
  { value: 'America/Los_Angeles', label: 'US Pacific (PST/PDT)' },
  { value: 'Australia/Sydney', label: 'Australia East (AEST/AEDT)' },
  { value: 'Pacific/Auckland', label: 'New Zealand (NZST/NZDT)' },
];

function getBrowserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Manila';
  } catch {
    return 'Asia/Manila';
  }
}

function getLocalSlotRange(
  dateStr: string,
  slot: OnlineSlot,
  timeZone: string
): string {
  const startIso = `${dateStr}T${String(slot.hour).padStart(2, '0')}:${String(slot.min).padStart(2, '0')}:00+08:00`;
  const startDate = new Date(startIso);
  const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);
  const fmt = new Intl.DateTimeFormat(undefined, {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${fmt.format(startDate)} – ${fmt.format(endDate)}`;
}

function formatF2FDate(ymd: string): { main: string; weekday: string } | null {
  if (!ymd) return null;
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return {
    main: d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    weekday: d.toLocaleDateString(undefined, { weekday: 'long' }),
  };
}

export const BookOnlinePage: React.FC<BookOnlinePageProps> = ({
  classes,
  onlineSlots,
  extraSlotsByDate,
  bookedMap,
  contact,
  f2fSchedule,
  enrollmentAvailability,
  paymentSettings,
  currentStudent,
  vouchers = [],
  initialSelection,
  onAddTransaction,
  onBookSlot,
  onBookMultipleSlots,
  onIncrementF2FSlot,
  onRedeemVoucher,
  onUpdateLearnerLevel,
  onSaveFacebookUrl,
  onNavigate,
}) => {
  const availability: EnrollmentAvailability = {
    ...DEFAULT_ENROLLMENT_AVAILABILITY,
    ...(enrollmentAvailability || {}),
  };
  const isOnlineOpen = availability.onlineOpen;
  const isF2FOpen = availability.f2fOpen;
  const [enrollTab, setEnrollTab] = useState<EnrollTab>(
    initialSelection?.tab || 'online'
  );
  const [f2fTrack, setF2fTrack] = useState<F2FTrackKey>(
    initialSelection?.track || 'beginner'
  );

  useEffect(() => {
    if (!initialSelection) return;
    setEnrollTab(initialSelection.tab);
    if (initialSelection.track) {
      setF2fTrack(initialSelection.track);
    }
  }, [initialSelection]);

  const detectedTz = useMemo(() => getBrowserTimeZone(), []);
  const [selectedTz, setSelectedTz] = useState<string>(detectedTz);
  const [clocks, setClocks] = useState({ manila: '', local: '', tzAbbr: '' });

  const tzOptions = useMemo(() => {
    const exists = TIMEZONE_OPTIONS.some((o) => o.value === detectedTz);
    if (exists) return TIMEZONE_OPTIONS;
    return [
      { value: detectedTz, label: `My Device (${detectedTz.replace(/_/g, ' ')})` },
      ...TIMEZONE_OPTIONS,
    ];
  }, [detectedTz]);

  const [todayManilaStr, setTodayManilaStr] = useState(() => getTodayManilaStr());
  const [nowManilaMinutes, setNowManilaMinutes] = useState(() =>
    getNowManilaMinutes()
  );

  useEffect(() => {
    const updateClocks = () => {
      const now = new Date();
      const latestManila = getTodayManilaStr();
      const latestManilaMins = getNowManilaMinutes();
      setTodayManilaStr((prev) => (prev === latestManila ? prev : latestManila));
      setNowManilaMinutes((prev) =>
        prev === latestManilaMins ? prev : latestManilaMins
      );
      const manilaFmt = new Intl.DateTimeFormat(undefined, {
        timeZone: 'Asia/Manila',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      const localFmt = new Intl.DateTimeFormat(undefined, {
        timeZone: selectedTz,
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      const tzAbbr =
        new Intl.DateTimeFormat(undefined, {
          timeZone: selectedTz,
          timeZoneName: 'short',
        })
          .formatToParts(now)
          .find((p) => p.type === 'timeZoneName')?.value || selectedTz;
      setClocks({
        manila: manilaFmt.format(now),
        local: localFmt.format(now),
        tzAbbr,
      });
    };
    updateClocks();
    const id = window.setInterval(updateClocks, 10000);
    return () => window.clearInterval(id);
  }, [selectedTz]);

  const allowedOnlineDays = useMemo(() => {
    const raw = availability.onlineAvailableDays;
    return Array.isArray(raw) && raw.length > 0 ? raw : [1, 2, 3, 4, 5];
  }, [availability.onlineAvailableDays]);

  const weekendsOpenForOnline =
    allowedOnlineDays.includes(0) || allowedOnlineDays.includes(6);

  // Rolling 3-week (21 calendar days) booking window filtered by open days & real-time cutoff for today
  const { openWeekdaySet, firstOpenDateStr, lastOpenDateStr } = useMemo(() => {
    const [y, m, d] = todayManilaStr.split('-').map(Number);
    const cursor = new Date(y, m - 1, d);
    const set = new Set<string>();
    const allowedSet = new Set(allowedOnlineDays);
    let first = '';
    let last = '';
    for (let i = 0; i < 21; i++) {
      const dow = cursor.getDay();
      if (allowedSet.has(dow)) {
        const ymd = formatYMD(
          cursor.getFullYear(),
          cursor.getMonth(),
          cursor.getDate()
        );
        const daySlots = getOnlineSlotsForDate(
          ymd,
          onlineSlots,
          extraSlotsByDate
        );
        const hasFutureSlots =
          ymd !== todayManilaStr ||
          daySlots.some(
            (slot) =>
              !isOnlineSlotPassedForDate(
                ymd,
                slot,
                todayManilaStr,
                nowManilaMinutes
              )
          );
        if (hasFutureSlots) {
          if (!first) first = ymd;
          set.add(ymd);
          last = ymd;
        }
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return {
      openWeekdaySet: set,
      firstOpenDateStr: first || todayManilaStr,
      lastOpenDateStr: last || todayManilaStr,
    };
  }, [
    todayManilaStr,
    nowManilaMinutes,
    allowedOnlineDays,
    onlineSlots,
    extraSlotsByDate,
  ]);

  const [tY, tM] = useMemo(
    () => firstOpenDateStr.split('-').map(Number),
    [firstOpenDateStr]
  );
  const [maxOpenY, maxOpenM] = useMemo(
    () => lastOpenDateStr.split('-').map(Number),
    [lastOpenDateStr]
  );

  const [viewYear, setViewYear] = useState(tY);
  const [viewMonth, setViewMonth] = useState(tM - 1);

  useEffect(() => {
    if (viewYear < tY || (viewYear === tY && viewMonth < tM - 1)) {
      setViewYear(tY);
      setViewMonth(tM - 1);
    }
  }, [tY, tM, viewYear, viewMonth]);
  // Multi-day schedule selection (dateStr -> slotId[]). Maximum 2 hours (2 slots) per day.
  const [selectedSessions, setSelectedSessions] = useState<Record<string, string[]>>({});
  const [timeModalDateStr, setTimeModalDateStr] = useState<string | null>(null);
  const [focusedDateStr, setFocusedDateStr] = useState<string>(firstOpenDateStr);
  const dayButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pendingFocusDateRef = useRef<string | null>(null);

  const activeFocusedDateStr = openWeekdaySet.has(focusedDateStr)
    ? focusedDateStr
    : firstOpenDateStr;

  const closeTimeModal = useCallback(() => {
    setTimeModalDateStr((prev) => {
      if (prev) pendingFocusDateRef.current = prev;
      return null;
    });
  }, []);

  useEffect(() => {
    if (!timeModalDateStr) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeTimeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [timeModalDateStr, closeTimeModal]);

  useEffect(() => {
    if (timeModalDateStr || !pendingFocusDateRef.current) return;
    const target = pendingFocusDateRef.current;
    const btn = dayButtonRefs.current[target];
    if (btn) {
      btn.focus({ preventScroll: true });
      pendingFocusDateRef.current = null;
    }
  }, [viewYear, viewMonth, timeModalDateStr, focusedDateStr]);

  // Online booking form state
  const hasEnabledPayment =
    paymentSettings.gcashEnabled || paymentSettings.wiseEnabled;
  const [paymentMode, setPaymentMode] = useState(
    paymentSettings.gcashEnabled ? 'GCash (Local)' : 'Wise (International)'
  );
  const [actionLinks, setActionLinks] = useState<PreparedActionLinks | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState('');

  // Face-to-Face enrollment form state
  const [f2fPaymentMode, setF2fPaymentMode] = useState(
    paymentSettings.gcashEnabled ? 'GCash (Local)' : 'Wise (International)'
  );
  const [f2fNotes, setF2fNotes] = useState('');
  const [f2fActionLinks, setF2fActionLinks] =
    useState<PreparedActionLinks | null>(null);

  useEffect(() => {
    if (!paymentSettings.gcashEnabled && paymentSettings.wiseEnabled) {
      if (paymentMode.toLowerCase().includes('gcash')) {
        setPaymentMode('Wise (International)');
      }
      if (f2fPaymentMode.toLowerCase().includes('gcash')) {
        setF2fPaymentMode('Wise (International)');
      }
    } else if (paymentSettings.gcashEnabled && !paymentSettings.wiseEnabled) {
      if (paymentMode.toLowerCase().includes('wise')) {
        setPaymentMode('GCash (Local)');
      }
      if (f2fPaymentMode.toLowerCase().includes('wise')) {
        setF2fPaymentMode('GCash (Local)');
      }
    }
  }, [
    paymentSettings.gcashEnabled,
    paymentSettings.wiseEnabled,
    paymentMode,
    f2fPaymentMode,
  ]);

  // Promo / Voucher code state
  const [onlinePromoInput, setOnlinePromoInput] = useState('');
  const [appliedOnlineVoucher, setAppliedOnlineVoucher] =
    useState<VoucherCode | null>(null);
  const [onlinePromoError, setOnlinePromoError] = useState('');

  const [f2fPromoInput, setF2fPromoInput] = useState('');
  const [appliedF2FVoucher, setAppliedF2FVoucher] =
    useState<VoucherCode | null>(null);
  const [f2fPromoError, setF2fPromoError] = useState('');
  const [onlinePaymentRef, setOnlinePaymentRef] = useState('');
  const [f2fPaymentRef, setF2fPaymentRef] = useState('');
  const [f2fErrorMsg, setF2fErrorMsg] = useState('');
  const [copiedPayKey, setCopiedPayKey] = useState('');

  // Multi-child / learner selection + editable chess level & F2F Facebook link
  const isParentAccount = currentStudent?.accountType === 'parent';
  const accountLearners = useMemo(
    () => getAccountLearners(currentStudent),
    [currentStudent]
  );
  const [selectedOnlineLearnerId, setSelectedOnlineLearnerId] = useState('');
  const [onlineChessLevel, setOnlineChessLevel] = useState('Zero Knowledge');
  const [onlineRatings, setOnlineRatings] = useState<StudentChessRatings>({});
  const [onlineFacebookUrl, setOnlineFacebookUrl] = useState('');
  const [selectedF2FLearnerId, setSelectedF2FLearnerId] = useState('');
  const [f2fChessLevel, setF2fChessLevel] = useState('Zero Knowledge');
  const [f2fRatings, setF2fRatings] = useState<StudentChessRatings>({});
  const [f2fFacebookUrl, setF2fFacebookUrl] = useState('');

  useEffect(() => {
    if (!currentStudent) {
      setSelectedOnlineLearnerId('');
      setSelectedF2FLearnerId('');
      return;
    }
    const learners = getAccountLearners(currentStudent);
    const defaultLearner = learners[0];
    if (defaultLearner) {
      setSelectedOnlineLearnerId((prev) =>
        learners.some((l) => l.id === prev) ? prev : defaultLearner.id
      );
      setSelectedF2FLearnerId((prev) =>
        learners.some((l) => l.id === prev) ? prev : defaultLearner.id
      );
    }
    setOnlineFacebookUrl((prev) => prev || currentStudent.facebookUrl || '');
    setF2fFacebookUrl((prev) => prev || currentStudent.facebookUrl || '');
  }, [currentStudent]);

  const activeOnlineLearner = useMemo(
    () =>
      accountLearners.find((l) => l.id === selectedOnlineLearnerId) ||
      accountLearners[0] ||
      null,
    [accountLearners, selectedOnlineLearnerId]
  );

  const activeF2FLearner = useMemo(
    () =>
      accountLearners.find((l) => l.id === selectedF2FLearnerId) ||
      accountLearners[0] ||
      null,
    [accountLearners, selectedF2FLearnerId]
  );

  useEffect(() => {
    if (activeOnlineLearner) {
      setOnlineChessLevel(normalizeChessLevel(activeOnlineLearner.level));
      setOnlineRatings({
        onlineRapid: activeOnlineLearner.onlineRapid || '',
        onlineBlitz: activeOnlineLearner.onlineBlitz || '',
        fideRating: activeOnlineLearner.fideRating || '',
        ncfpRating: activeOnlineLearner.ncfpRating || '',
      });
    }
  }, [activeOnlineLearner]);

  useEffect(() => {
    if (activeF2FLearner) {
      setF2fChessLevel(normalizeChessLevel(activeF2FLearner.level));
      setF2fRatings({
        onlineRapid: activeF2FLearner.onlineRapid || '',
        onlineBlitz: activeF2FLearner.onlineBlitz || '',
        fideRating: activeF2FLearner.fideRating || '',
        ncfpRating: activeF2FLearner.ncfpRating || '',
      });
    }
  }, [activeF2FLearner]);

  const accountContactDisplay = useMemo(() => {
    if (!currentStudent) return '';
    return [
      currentStudent.mobile ? `PH: ${currentStudent.mobile}` : '',
      currentStudent.whatsapp ? `WA: ${currentStudent.whatsapp}` : '',
      currentStudent.email,
    ]
      .filter(Boolean)
      .join(' · ');
  }, [currentStudent]);

  const onlineCls = classes.find((c) => c.isOnlineCalendar) || classes[0];

  const f2fTrackMap = useMemo(() => {
    const nonOnline = classes.filter((c) => c.id !== onlineCls?.id);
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
  }, [classes, onlineCls]);

  const selectedF2FCls =
    f2fTrackMap[f2fTrack] ||
    f2fTrackMap.beginner ||
    f2fTrackMap.advanced ||
    f2fTrackMap.elite;

  const activeF2FSlotInfo = useMemo(
    () => getF2FTrackSlotInfo(f2fSchedule, f2fTrack),
    [f2fSchedule, f2fTrack]
  );

  const f2fStatusLower = (selectedF2FCls?.status || '').toLowerCase();
  const isF2FAwaitingOrTba =
    f2fStatusLower.includes('awaiting') || f2fStatusLower.includes('tba');
  const isF2FClosedOrPaused =
    f2fStatusLower.includes('close') || f2fStatusLower.includes('paused');
  const isF2FTrackFull =
    f2fStatusLower.includes('full') || activeF2FSlotInfo.remaining <= 0;
  const isF2FTrackClosedOrUnavailable =
    !isF2FOpen || isF2FAwaitingOrTba || isF2FClosedOrPaused || isF2FTrackFull;
  const hideF2FAvailableSlots =
    !isF2FOpen || isF2FAwaitingOrTba || isF2FClosedOrPaused;

  // Prune any selected online slots that just passed or became booked/closed
  useEffect(() => {
    setSelectedSessions((prev) => {
      const entries = Object.entries(prev);
      if (entries.length === 0) return prev;
      let changed = false;
      const next: Record<string, string[]> = {};
      for (const [dateStr, slotIds] of entries) {
        if (!openWeekdaySet.has(dateStr) || !Array.isArray(slotIds) || slotIds.length === 0) {
          changed = true;
          continue;
        }
        const daySlots = getOnlineSlotsForDate(dateStr, onlineSlots, extraSlotsByDate);
        const taken = bookedMap[dateStr] || [];
        const validIds = Array.from(new Set(slotIds)).filter((slotId) => {
          if (taken.includes(slotId)) return false;
          const slotObj = daySlots.find((s) => s.id === slotId);
          if (!slotObj) return false;
          return !isOnlineSlotPassedForDate(
            dateStr,
            slotObj,
            todayManilaStr,
            nowManilaMinutes
          );
        }).slice(0, 2);
        if (validIds.length !== slotIds.length) {
          changed = true;
        }
        if (validIds.length > 0) {
          next[dateStr] = validIds;
        }
      }
      return changed ? next : prev;
    });
  }, [
    openWeekdaySet,
    onlineSlots,
    extraSlotsByDate,
    bookedMap,
    todayManilaStr,
    nowManilaMinutes,
  ]);

  // Sorted list of selected online sessions for display, rate calculation, and submission
  const selectedSessionList = useMemo(() => {
    const entries: Array<{
      dateStr: string;
      slotId: string;
      slotObj: OnlineSlot | null;
      dateLabel: string;
      localRange: string;
    }> = [];

    Object.entries(selectedSessions)
      .filter(
        ([dateStr, slotIds]) =>
          openWeekdaySet.has(dateStr) &&
          Array.isArray(slotIds) &&
          slotIds.length > 0
      )
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([dateStr, slotIds]) => {
        const daySlots = getOnlineSlotsForDate(
          dateStr,
          onlineSlots,
          extraSlotsByDate
        );
        const taken = bookedMap[dateStr] || [];
        const [y, m, d] = dateStr.split('-').map(Number);
        const dateObj = new Date(y, m - 1, d);
        const dateLabel = dateObj.toLocaleDateString(undefined, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });

        const uniqueSortedIds = Array.from(new Set(slotIds))
          .filter((slotId) => {
            if (taken.includes(slotId)) return false;
            const slotObj = daySlots.find((s) => s.id === slotId);
            if (!slotObj) return false;
            return !isOnlineSlotPassedForDate(
              dateStr,
              slotObj,
              todayManilaStr,
              nowManilaMinutes
            );
          })
          .slice(0, 2)
          .sort((idA, idB) => {
            const slotA = daySlots.find((s) => s.id === idA);
            const slotB = daySlots.find((s) => s.id === idB);
            const minA = slotA ? slotA.hour * 60 + slotA.min : 9999;
            const minB = slotB ? slotB.hour * 60 + slotB.min : 9999;
            return minA - minB;
          });

        uniqueSortedIds.forEach((slotId) => {
          const slotObj = daySlots.find((s) => s.id === slotId) || null;
          const localRange = slotObj
            ? getLocalSlotRange(dateStr, slotObj, selectedTz)
            : '';
          entries.push({
            dateStr,
            slotId,
            slotObj,
            dateLabel,
            localRange,
          });
        });
      });

    return entries;
  }, [
    selectedSessions,
    openWeekdaySet,
    onlineSlots,
    extraSlotsByDate,
    bookedMap,
    selectedTz,
    todayManilaStr,
    nowManilaMinutes,
  ]);

  const selectedDaysCount = useMemo(
    () => new Set(selectedSessionList.map((s) => s.dateStr)).size,
    [selectedSessionList]
  );

  const sessionCount = selectedSessionList.length;

  const singleSessionPhp = parsePhpNumber(onlineCls?.rate || '₱500') ?? 500;
  const tenSessionPackagePhp = parsePhpNumber(onlineCls?.promoRate || '₱4000') ?? 4000;
  const tenPackageCount = Math.floor(sessionCount / 10);
  const remainderSessions = sessionCount % 10;
  const is10PkgActive = sessionCount >= 10;
  const regularUndiscountedPhp = (sessionCount > 0 ? sessionCount : 1) * singleSessionPhp;
  const onlineBaseSubtotal =
    sessionCount === 0
      ? singleSessionPhp
      : tenPackageCount * tenSessionPackagePhp +
        remainderSessions * singleSessionPhp;
  const onlinePackageSavingsPhp = Math.max(
    0,
    tenPackageCount * (10 * singleSessionPhp - tenSessionPackagePhp)
  );

  const onlineVoucherCheck = useMemo(
    () =>
      appliedOnlineVoucher
        ? validateVoucherCode(
            appliedOnlineVoucher.code,
            vouchers,
            'online',
            onlineBaseSubtotal
          )
        : null,
    [appliedOnlineVoucher, vouchers, onlineBaseSubtotal]
  );
  const onlineVoucherDiscountPhp = onlineVoucherCheck?.valid
    ? onlineVoucherCheck.discountPhp
    : 0;
  const onlineFinalPhp = Math.max(0, onlineBaseSubtotal - onlineVoucherDiscountPhp);

  const f2fBasePhp = selectedF2FCls
    ? parsePhpNumber(selectedF2FCls.rate)
    : null;
  const f2fPromoRatePhp = selectedF2FCls?.promoRate
    ? parsePhpNumber(selectedF2FCls.promoRate)
    : null;
  const f2fVoucherCheck = useMemo(
    () =>
      appliedF2FVoucher
        ? validateVoucherCode(
            appliedF2FVoucher.code,
            vouchers,
            'f2f',
            f2fBasePhp
          )
        : null,
    [appliedF2FVoucher, vouchers, f2fBasePhp]
  );
  const isF2FVoucherValid = Boolean(f2fVoucherCheck?.valid);
  const isF2FReturningAuto = Boolean(
    activeF2FLearner?.isReturningTutee && !isF2FVoucherValid && f2fBasePhp !== null
  );
  const f2fAutoDiscountPhp = isF2FReturningAuto
    ? f2fPromoRatePhp !== null &&
      f2fBasePhp !== null &&
      f2fPromoRatePhp < f2fBasePhp
      ? f2fBasePhp - f2fPromoRatePhp
      : Math.min(f2fBasePhp ?? 500, 500)
    : 0;
  const f2fDiscountPhp = isF2FVoucherValid
    ? f2fVoucherCheck?.discountPhp || 0
    : f2fAutoDiscountPhp;
  const f2fFinalPhp =
    f2fBasePhp !== null ? Math.max(0, f2fBasePhp - f2fDiscountPhp) : null;

  const activeF2FTrackMode: 5 | 10 =
    f2fTrack === 'beginner'
      ? f2fSchedule.trackModes?.beginner ?? f2fSchedule.mode
      : f2fTrack === 'advanced'
        ? f2fSchedule.trackModes?.advanced ?? f2fSchedule.mode
        : f2fSchedule.trackModes?.elite ?? 5;

  const trackDateSource =
    f2fTrack === 'beginner'
      ? f2fSchedule.trackDates?.beginner ?? f2fSchedule.dates
      : f2fTrack === 'advanced'
        ? f2fSchedule.trackDates?.advanced ?? f2fSchedule.dates
        : f2fSchedule.trackDates?.elite ?? [];

  const activeDates = Array.from({ length: activeF2FTrackMode }).map(
    (_, idx) =>
      trackDateSource[idx] || {
        id: `${f2fTrack}-${idx + 1}`,
        date: '',
        label: `Session ${idx + 1}`,
      }
  );

  const monthDate = new Date(viewYear, viewMonth, 1);
  const monthLabel = monthDate.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
  const firstDow = monthDate.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const atMinMonth = viewYear < tY || (viewYear === tY && viewMonth <= tM - 1);
  const atMaxMonth =
    viewYear > maxOpenY || (viewYear === maxOpenY && viewMonth >= maxOpenM - 1);

  const handlePrevMonth = () => {
    if (atMinMonth) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
    setTimeModalDateStr(null);
  };

  const handleNextMonth = () => {
    if (atMaxMonth) return;
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
    setTimeModalDateStr(null);
  };

  const moveCalendarFocus = useCallback(
    (key: string, fromYmd?: string) => {
      const current =
        fromYmd && openWeekdaySet.has(fromYmd)
          ? fromYmd
          : activeFocusedDateStr;
      if (!current) return;

      const parseLocal = (ymd: string) => {
        const [y, m, d] = ymd.split('-').map(Number);
        return new Date(y, m - 1, d);
      };
      const addDays = (baseYmd: string, delta: number) => {
        const dt = parseLocal(baseYmd);
        dt.setDate(dt.getDate() + delta);
        return formatYMD(dt.getFullYear(), dt.getMonth(), dt.getDate());
      };

      let nextYmd: string | null = null;
      if (key === 'Home') {
        nextYmd = firstOpenDateStr;
      } else if (key === 'End') {
        nextYmd = lastOpenDateStr;
      } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
        const step = key === 'ArrowRight' ? 1 : -1;
        for (let offset = 1; offset <= 28; offset++) {
          const candidate = addDays(current, step * offset);
          if (openWeekdaySet.has(candidate)) {
            nextYmd = candidate;
            break;
          }
          if (step > 0 && candidate > lastOpenDateStr) break;
          if (step < 0 && candidate < firstOpenDateStr) break;
        }
      } else if (key === 'ArrowDown' || key === 'ArrowUp') {
        const dir = key === 'ArrowDown' ? 1 : -1;
        const directTarget = addDays(current, dir * 7);
        if (openWeekdaySet.has(directTarget)) {
          nextYmd = directTarget;
        } else {
          for (let offset = 7; offset >= 1; offset--) {
            const candidate = addDays(current, dir * offset);
            if (openWeekdaySet.has(candidate)) {
              nextYmd = candidate;
              break;
            }
          }
        }
      }

      const resolved = nextYmd && openWeekdaySet.has(nextYmd) ? nextYmd : current;
      setFocusedDateStr(resolved);
      const [ny, nm] = resolved.split('-').map(Number);
      if (ny !== viewYear || nm - 1 !== viewMonth) {
        pendingFocusDateRef.current = resolved;
        setViewYear(ny);
        setViewMonth(nm - 1);
      } else {
        dayButtonRefs.current[resolved]?.focus({ preventScroll: true });
      }
    },
    [
      activeFocusedDateStr,
      firstOpenDateStr,
      lastOpenDateStr,
      openWeekdaySet,
      viewYear,
      viewMonth,
    ]
  );

  useEffect(() => {
    if (enrollTab !== 'online' || !isOnlineOpen || timeModalDateStr) return;

    const onCalendarKeyDown = (e: KeyboardEvent) => {
      if (
        e.key !== 'ArrowLeft' &&
        e.key !== 'ArrowRight' &&
        e.key !== 'ArrowUp' &&
        e.key !== 'ArrowDown' &&
        e.key !== 'Home' &&
        e.key !== 'End'
      ) {
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]') ||
          (target.closest('form') && target.closest('button, a')))
      ) {
        return;
      }

      e.preventDefault();
      const focusedYmdAttr = target
        ?.closest('[data-cal-ymd]')
        ?.getAttribute('data-cal-ymd');
      moveCalendarFocus(e.key, focusedYmdAttr || undefined);
    };

    window.addEventListener('keydown', onCalendarKeyDown);
    return () => window.removeEventListener('keydown', onCalendarKeyDown);
  }, [enrollTab, isOnlineOpen, timeModalDateStr, moveCalendarFocus]);

  const handleApplyOnlineVoucher = () => {
    const check = validateVoucherCode(
      onlinePromoInput,
      vouchers,
      'online',
      onlineBaseSubtotal
    );
    if (!check.valid || !check.voucher) {
      setOnlinePromoError(check.error || 'Invalid voucher code.');
      setAppliedOnlineVoucher(null);
      return;
    }
    setOnlinePromoError('');
    setAppliedOnlineVoucher(check.voucher);
  };

  const handleApplyF2FVoucher = () => {
    const check = validateVoucherCode(
      f2fPromoInput,
      vouchers,
      'f2f',
      f2fBasePhp
    );
    if (!check.valid || !check.voucher) {
      setF2fPromoError(check.error || 'Invalid voucher code.');
      setAppliedF2FVoucher(null);
      return;
    }
    setF2fPromoError('');
    setAppliedF2FVoucher(check.voucher);
  };

  const handleOnlineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!currentStudent) {
      setErrorMsg(
        'Please sign in or create an enrollee account first to complete your enrollment.'
      );
      setActionLinks(null);
      if (onNavigate) onNavigate('student');
      return;
    }
    if (!isOnlineOpen) {
      setErrorMsg(
        availability.onlineClosedReason ||
          'Online 1-on-1 enrollment is temporarily paused.'
      );
      setActionLinks(null);
      return;
    }
    if (sessionCount === 0) {
      setErrorMsg(
        'Please select at least one schedule on the calendar first (1–2 hours per day).'
      );
      setActionLinks(null);
      return;
    }
    const learner = activeOnlineLearner;
    if (!learner) {
      setErrorMsg(
        'Please add a child’s profile under My Account first before enrolling.'
      );
      setActionLinks(null);
      return;
    }
    const cleanName = learner.fullName.trim();
    const cleanBirthdate = (learner.birthdate || '').trim();
    const cleanAge = computeAgeFromBirthdate(cleanBirthdate, todayManilaStr);
    const cleanLevel = onlineChessLevel.trim() || 'Zero Knowledge';
    const cleanFb =
      (currentStudent.facebookUrl || '').trim() || onlineFacebookUrl.trim();
    const cleanContact =
      currentStudent.whatsapp ||
      currentStudent.mobile ||
      currentStudent.phone ||
      currentStudent.email;
    const cleanRef = onlinePaymentRef.trim();
    if (!cleanBirthdate || !cleanAge) {
      setErrorMsg(
        `Please add a valid birthdate for ${cleanName} in My Account first so we can auto-compute their age.`
      );
      setActionLinks(null);
      return;
    }
    if (!hasEnabledPayment) {
      setErrorMsg(
        'Online payment methods are currently unavailable. Please message us directly to arrange payment.'
      );
      setActionLinks(null);
      return;
    }
    if (!cleanRef && onlineFinalPhp > 0) {
      setErrorMsg('Please enter your payment reference number first.');
      setActionLinks(null);
      return;
    }

    const liveTodayStr = getTodayManilaStr();
    const liveNowMinutes = getNowManilaMinutes();
    const hasExpiredSelection = selectedSessionList.some(
      (item) =>
        !item.slotObj ||
        isOnlineSlotPassedForDate(
          item.dateStr,
          item.slotObj,
          liveTodayStr,
          liveNowMinutes
        )
    );
    if (hasExpiredSelection) {
      setTodayManilaStr(liveTodayStr);
      setNowManilaMinutes(liveNowMinutes);
      setErrorMsg(
        'One or more selected time slots for today have already passed. Please select an upcoming schedule.'
      );
      setActionLinks(null);
      return;
    }

    const hasBookedConflict = selectedSessionList.some((item) =>
      (bookedMap[item.dateStr] || []).includes(item.slotId)
    );
    if (hasBookedConflict) {
      setErrorMsg(
        'One or more of your selected time slots was just taken. Please pick another open slot.'
      );
      setActionLinks(null);
      return;
    }

    // Book all selected slots atomically
    const bookings = selectedSessionList.map((item) => ({
      dateStr: item.dateStr,
      slotId: item.slotId,
    }));

    if (onBookMultipleSlots) {
      onBookMultipleSlots(bookings);
    } else {
      bookings.forEach((b) => onBookSlot(b.dateStr, b.slotId));
    }

    const hasVoucher = Boolean(onlineVoucherCheck?.valid && appliedOnlineVoucher);
    const voucherNote = hasVoucher
      ? ` · Promo: ${appliedOnlineVoucher!.code} (-₱${onlineVoucherDiscountPhp.toLocaleString()})`
      : '';
    const pkgNote = is10PkgActive
      ? ` · 10-Session Promo (-₱${onlinePackageSavingsPhp.toLocaleString()})`
      : '';
    const resolvedRef = cleanRef || (onlineFinalPhp === 0 ? 'VOUCHER-COVERED' : '');
    const refNote = resolvedRef ? ` · Ref: ${resolvedRef}` : '';
    const finalAmountLabel = `₱${onlineFinalPhp.toLocaleString()}${
      sessionCount === 10
        ? ' (10-Session Package)'
        : is10PkgActive
          ? ` (${sessionCount} sessions · 10-Session Package applied)`
          : ` (${sessionCount} session${sessionCount > 1 ? 's' : ''})`
    }`;

    if (hasVoucher && appliedOnlineVoucher && onRedeemVoucher) {
      onRedeemVoucher(appliedOnlineVoucher.id);
    }

    const scheduleCompactList = selectedSessionList
      .map(
        (s, idx) =>
          `${idx + 1}. ${s.dateStr} (${s.slotObj ? `${s.slotObj.startPht}–${s.slotObj.endPht} PHT` : ''})`
      )
      .join(' | ');

    const cleanOnlineRatings = cleanStudentRatings(onlineRatings);
    const onlineRatingsSummary = formatStudentRatingsSummary(cleanOnlineRatings);

    if (learner && onUpdateLearnerLevel) {
      onUpdateLearnerLevel(
        currentStudent.id,
        learner.id,
        cleanLevel,
        cleanOnlineRatings
      );
    }
    if (
      cleanFb &&
      onSaveFacebookUrl &&
      cleanFb !== (currentStudent.facebookUrl || '')
    ) {
      onSaveFacebookUrl(currentStudent.id, cleanFb);
    }

    if (onAddTransaction) {
      onAddTransaction({
        studentId: currentStudent.id,
        learnerId: learner?.id || currentStudent.id,
        parentEmail: currentStudent.email,
        studentName: cleanName,
        contact: cleanContact,
        type: 'online',
        bookedOnlineSlots: bookings,
        title: onlineCls?.title || 'Online 1-on-1 Coaching',
        details: `${sessionCount} Session${sessionCount > 1 ? 's' : ''}: ${scheduleCompactList} · Birthdate ${cleanBirthdate} (Age ${cleanAge}) · ${cleanLevel}${onlineRatingsSummary ? ` (${onlineRatingsSummary})` : ''}${cleanFb ? ` · FB: ${cleanFb}` : ''}${pkgNote}${voucherNote}${refNote}`,
        amount: finalAmountLabel,
        paymentMode: onlineFinalPhp === 0 ? 'Voucher Covered' : paymentMode,
      });
    }

    const scheduleMessageLines = selectedSessionList
      .map(
        (s, idx) =>
          `  ${idx + 1}. ${s.dateLabel} @ ${s.slotObj ? `${s.slotObj.startPht} – ${s.slotObj.endPht} PHT` : ''} (${clocks.tzAbbr || selectedTz}: ${s.localRange})`
      )
      .join('\n');

    const msg = `MCA 1-on-1 Online Booking (${sessionCount} Session${sessionCount > 1 ? 's' : ''})\n` +
      `Schedules Booked (${selectedDaysCount} day${selectedDaysCount > 1 ? 's' : ''}, ${sessionCount} hr${sessionCount > 1 ? 's' : ''}):\n${scheduleMessageLines}\n` +
      `Student: ${cleanName}\n` +
      `Birthdate: ${cleanBirthdate}\n` +
      `Age: ${cleanAge}\n` +
      `Chess Level: ${cleanLevel}\n` +
      (onlineRatingsSummary ? `Chess Ratings: ${onlineRatingsSummary}\n` : '') +
      (cleanFb ? `Facebook: ${cleanFb}\n` : '') +
      (is10PkgActive ? `Promo: 10-Session Package (-₱${onlinePackageSavingsPhp.toLocaleString()} automatic discount)\n` : '') +
      (hasVoucher ? `Promo Code: ${appliedOnlineVoucher!.code} (-₱${onlineVoucherDiscountPhp.toLocaleString()})\n` : '') +
      `Rate: ${finalAmountLabel}\n` +
      `Payment Mode: ${onlineFinalPhp === 0 ? 'Voucher Covered' : paymentMode}\n` +
      (resolvedRef ? `Payment Ref No.: ${resolvedRef}` : '') +
      `\nContact: ${cleanContact}`;

    setActionLinks(
      buildActionLinks(
        contact.phone,
        contact.email,
        `MCA Online Booking: ${sessionCount} Session${sessionCount > 1 ? 's' : ''} — ${cleanName}`,
        msg
      )
    );

    setSelectedSessions({});
    setAppliedOnlineVoucher(null);
    setOnlinePromoInput('');
    setOnlinePromoError('');
    setOnlinePaymentRef('');
  };

  const handleF2FSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setF2fErrorMsg('');
    if (!currentStudent) {
      setF2fErrorMsg(
        'Please sign in or create an enrollee account first to complete your enrollment.'
      );
      setF2fActionLinks(null);
      if (onNavigate) onNavigate('student');
      return;
    }
    if (!isF2FOpen) {
      setF2fErrorMsg(
        availability.f2fClosedReason ||
          'Face-to-Face enrollment is temporarily paused.'
      );
      setF2fActionLinks(null);
      return;
    }
    if (isF2FAwaitingOrTba) {
      setF2fErrorMsg(
        `${selectedF2FCls?.title || 'This class'} is currently ${selectedF2FCls?.status || 'Awaiting Schedule'}. Enrollment opens once confirmed batch dates are announced.`
      );
      setF2fActionLinks(null);
      return;
    }
    if (isF2FClosedOrPaused) {
      setF2fErrorMsg(
        `Enrollment for ${selectedF2FCls?.title || 'this class'} is currently closed.`
      );
      setF2fActionLinks(null);
      return;
    }
    if (isF2FTrackFull) {
      setF2fErrorMsg(
        'This class is currently full. Please check back or message us directly.'
      );
      setF2fActionLinks(null);
      return;
    }
    const trackTitle = selectedF2FCls?.title || 'Face-to-Face Class';
    const trackRate = selectedF2FCls
      ? `${selectedF2FCls.rate} ${selectedF2FCls.rateSub}`
      : '';
    const learner = activeF2FLearner;
    if (!learner) {
      setF2fErrorMsg(
        'Please add a child’s profile under My Account first before enrolling.'
      );
      setF2fActionLinks(null);
      return;
    }
    const cleanName = learner.fullName.trim();
    const cleanBirthdate = (learner.birthdate || '').trim();
    const cleanAge = computeAgeFromBirthdate(cleanBirthdate, todayManilaStr);
    const cleanLevel = f2fChessLevel.trim() || 'Zero Knowledge';
    const cleanFb = (currentStudent.facebookUrl || '').trim() || f2fFacebookUrl.trim();
    const cleanContact =
      currentStudent.mobile ||
      currentStudent.whatsapp ||
      currentStudent.phone ||
      currentStudent.email;
    const cleanNotes = f2fNotes.trim();
    const cleanRef = f2fPaymentRef.trim();
    if (!cleanBirthdate || !cleanAge) {
      setF2fErrorMsg(
        `Please add a valid birthdate for ${cleanName} in My Account first so we can auto-compute their age.`
      );
      setF2fActionLinks(null);
      return;
    }
    if (!cleanFb) {
      setF2fErrorMsg(
        'Please enter your Facebook account or profile link so we can add you to the Face-to-Face GC for announcements.'
      );
      setF2fActionLinks(null);
      return;
    }
    if (!hasEnabledPayment) {
      setF2fErrorMsg(
        'Online payment methods are currently unavailable. Please message us directly to arrange payment.'
      );
      setF2fActionLinks(null);
      return;
    }
    if (!cleanRef && (f2fFinalPhp === null || f2fFinalPhp > 0)) {
      setF2fErrorMsg('Please enter your payment reference number first.');
      setF2fActionLinks(null);
      return;
    }
    const hasVoucher = Boolean(isF2FVoucherValid && appliedF2FVoucher);

    const discountTag = hasVoucher
      ? `Voucher: ${appliedF2FVoucher!.code} (-₱${f2fDiscountPhp.toLocaleString()})`
      : isF2FReturningAuto
        ? `Verified Returning Tutee (-₱${f2fDiscountPhp.toLocaleString()})`
        : '';
    const resolvedF2fRef = cleanRef || (f2fFinalPhp === 0 ? 'VOUCHER-COVERED' : '');
    const refNote = resolvedF2fRef ? ` · Ref: ${resolvedF2fRef}` : '';

    const finalAmountText =
      f2fFinalPhp !== null
        ? `₱${f2fFinalPhp.toLocaleString()}`
        : selectedF2FCls?.rate || 'TBA';
    const resolvedF2fPaymentMode =
      f2fFinalPhp === 0 ? 'Voucher Covered' : f2fPaymentMode;

    if (hasVoucher && appliedF2FVoucher && onRedeemVoucher) {
      onRedeemVoucher(appliedF2FVoucher.id);
    }

    const cleanF2fRatings = cleanStudentRatings(f2fRatings);
    const f2fRatingsSummary = formatStudentRatingsSummary(cleanF2fRatings);

    if (learner && onUpdateLearnerLevel) {
      onUpdateLearnerLevel(
        currentStudent.id,
        learner.id,
        cleanLevel,
        cleanF2fRatings
      );
    }
    if (cleanFb && onSaveFacebookUrl && cleanFb !== (currentStudent.facebookUrl || '')) {
      onSaveFacebookUrl(currentStudent.id, cleanFb);
    }

    onIncrementF2FSlot?.(f2fTrack);

    if (onAddTransaction) {
      onAddTransaction({
        studentId: currentStudent.id,
        learnerId: learner?.id || currentStudent.id,
        parentEmail: currentStudent.email,
        studentName: cleanName,
        contact: cleanContact,
        type: 'f2f',
        f2fTrack,
        title: trackTitle,
        details: `${f2fSchedule.batchTitle} (${activeF2FTrackMode} Sessions) · Birthdate ${cleanBirthdate} (Age ${cleanAge}) · ${cleanLevel}${f2fRatingsSummary ? ` (${f2fRatingsSummary})` : ''} · FB: ${cleanFb}${discountTag ? ` · ${discountTag}` : ''}${refNote}${cleanNotes ? ` · ${cleanNotes}` : ''}`,
        amount: finalAmountText,
        paymentMode: resolvedF2fPaymentMode,
      });
    }
    const msg = `MCA Face-to-Face Enrollment\nProgram: ${trackTitle} ${trackRate}\nBatch: ${f2fSchedule.batchTitle} (${activeF2FTrackMode} Sessions)\nStudent Name: ${cleanName}\nBirthdate: ${cleanBirthdate}\nAge: ${cleanAge}\nChess Level: ${cleanLevel}${
      f2fRatingsSummary ? `\nChess Ratings: ${f2fRatingsSummary}` : ''
    }\nFacebook: ${cleanFb}${
      discountTag ? `\nDiscount Applied: ${discountTag}\nFinal Total: ${finalAmountText}` : ''
    }\nContact: ${cleanContact}\nPayment Mode: ${resolvedF2fPaymentMode}${
      resolvedF2fRef ? `\nPayment Ref No.: ${resolvedF2fRef}` : ''
    }\nNotes: ${cleanNotes || '—'}`;
    setF2fActionLinks(
      buildActionLinks(
        contact.phone,
        contact.email,
        `MCA F2F Enrollment: ${trackTitle} — ${cleanName}`,
        msg
      )
    );
    setF2fNotes('');
    setAppliedF2FVoucher(null);
    setF2fPromoInput('');
    setF2fPromoError('');
    setF2fPaymentRef('');
  };

  const handleCopyPayField = (key: string, value: string) => {
    if (!value) return;
    navigator.clipboard?.writeText(value).catch(() => {
      // Ignore clipboard failures
    });
    setCopiedPayKey(key);
    window.setTimeout(() => {
      setCopiedPayKey((prev) => (prev === key ? '' : prev));
    }, 1800);
  };

  const renderInlinePaymentCard = (
    selectedMode: string,
    onModeChange: (nextMode: string) => void,
    refValue: string,
    onRefChange: (next: string) => void,
    keyPrefix: string,
    refInputId: string,
    totalPhp: number | null
  ) => {
    const showGcash = paymentSettings.gcashEnabled;
    const showWise = paymentSettings.wiseEnabled;
    if (!showGcash && !showWise) return null;

    const isGcash =
      showGcash &&
      (!showWise || selectedMode.toLowerCase().includes('gcash'));
    const qrSrc = paymentSettings.gcashQrDataUrl || DEFAULT_GCASH_QR_PATH;
    const usdApprox =
      totalPhp !== null ? formatApproxUsdFromPhp(`₱${totalPhp}`) : null;

    return (
      <div className="mb-4 rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[var(--gold-light)]">
            <CreditCard className="h-3.5 w-3.5" />
            Payment Method &amp; Details
          </span>
        </div>

        {/* Method Switcher inside the box */}
        {showGcash && showWise && (
          <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
            <button
              type="button"
              onClick={() => onModeChange('GCash (Local)')}
              className={`cursor-pointer rounded-md px-2.5 py-1.5 text-[0.76rem] font-bold transition ${
                isGcash
                  ? 'mca-btn-primary'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              GCash (Local / PH)
            </button>
            <button
              type="button"
              onClick={() => onModeChange('Wise (International)')}
              className={`cursor-pointer rounded-md px-2.5 py-1.5 text-[0.76rem] font-bold transition ${
                !isGcash
                  ? 'mca-btn-primary'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              Wise (Foreign / Int&apos;l)
            </button>
          </div>
        )}

        {isGcash ? (
          <div className="mb-3 flex flex-col items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 sm:flex-row sm:items-start">
            <div className="shrink-0 rounded-lg border border-[#e5e7eb] bg-white p-1.5 text-center">
              <img
                src={qrSrc}
                alt="GCash QR Ph Code"
                loading="lazy"
                decoding="async"
                className="h-24 w-24 object-contain"
              />
              <a
                href={qrSrc}
                download="MCA-GCash-QR.png"
                className="mt-1 inline-flex items-center gap-1 text-[0.66rem] font-bold text-[#0b1e44] hover:underline"
              >
                <Download className="h-2.5 w-2.5" />
                Save QR
              </a>
            </div>
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                Account Name
              </span>
              <strong className="mb-2 block text-[0.84rem]">
                {paymentSettings.gcashAccountName || 'NEZIL ARJ M. MERILLES'}
              </strong>
              <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                GCash Mobile Number
              </span>
              <div className="mb-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <strong className="text-[0.96rem] text-[var(--gold-light)]">
                  {paymentSettings.gcashNumber || '—'}
                </strong>
                {paymentSettings.gcashNumber && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyPayField(
                        `${keyPrefix}-gcash`,
                        paymentSettings.gcashNumber
                      )
                    }
                    className="mca-btn-secondary inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[0.7rem] font-bold"
                  >
                    {copiedPayKey === `${keyPrefix}-gcash` ? (
                      <>
                        <Check className="h-3 w-3 text-[var(--green)]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                )}
              </div>
              <p className="m-0 text-[0.73rem] leading-snug text-[var(--text-muted)]">
                Scan QR Ph or Express Send exact amount, then enter your
                13-digit Ref # below.
              </p>
            </div>
          </div>
        ) : (
          <div className="mb-3 space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-[0.78rem]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="block text-[0.66rem] font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                  Wise Recipient Email (Fastest)
                </span>
                <strong className="break-all text-[0.86rem] text-[var(--gold-light)]">
                  {paymentSettings.wiseDetail || 'nezilarjmerilles@gmail.com'}
                </strong>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopyPayField(
                    `${keyPrefix}-wise-email`,
                    paymentSettings.wiseDetail || 'nezilarjmerilles@gmail.com'
                  )
                }
                className="mca-btn-secondary inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[0.7rem] font-bold"
              >
                {copiedPayKey === `${keyPrefix}-wise-email` ? (
                  <>
                    <Check className="h-3 w-3 text-[var(--green)]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy Email
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2">
              <div className="min-w-0">
                <span className="block text-[0.66rem] font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                  Beneficiary Name
                </span>
                <strong className="text-[0.8rem]">
                  {paymentSettings.wiseAccountName ||
                    'NEZIL ARJ MAGNAYE MERILLES'}
                </strong>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopyPayField(
                    `${keyPrefix}-wise-name`,
                    paymentSettings.wiseAccountName ||
                      'NEZIL ARJ MAGNAYE MERILLES'
                  )
                }
                className="mca-btn-secondary inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[0.7rem] font-bold"
              >
                {copiedPayKey === `${keyPrefix}-wise-name` ? (
                  <>
                    <Check className="h-3 w-3 text-[var(--green)]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy Name
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 border-t border-[var(--border)] pt-2 sm:grid-cols-2">
              {[
                {
                  k: 'acct',
                  label: 'Account No.',
                  val: paymentSettings.wiseBankAccountNumber || '219905903692',
                },
                {
                  k: 'route',
                  label: 'Routing No.',
                  val: paymentSettings.wiseRoutingNumber || '101019628',
                },
                {
                  k: 'swift',
                  label: 'SWIFT / BIC',
                  val: paymentSettings.wiseSwiftBic || 'TRWIUS35XXX',
                },
                {
                  k: 'bank',
                  label: 'Bank',
                  val:
                    paymentSettings.wiseBankNameAddress ||
                    'Wise US Inc, 108 W 13th St, Wilmington, DE, 19801, United States',
                },
              ].map((item) => (
                <div
                  key={item.k}
                  className="flex items-start justify-between gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-alt)] px-2.5 py-1.5"
                >
                  <div className="min-w-0">
                    <span className="block text-[0.64rem] text-[var(--text-muted)]">
                      {item.label}
                    </span>
                    <strong className="break-words text-[0.74rem] text-[var(--text)]">
                      {item.val}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyPayField(`${keyPrefix}-${item.k}`, item.val)
                    }
                    aria-label={`Copy ${item.label}`}
                    className="mt-0.5 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--border-gold)] hover:text-[var(--gold-light)]"
                  >
                    {copiedPayKey === `${keyPrefix}-${item.k}` ? (
                      <Check className="h-3 w-3 text-[var(--green)]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>
              ))}
            </div>

            <p className="m-0 text-[0.73rem] leading-snug text-[var(--text-muted)]">
              Send via Wise App or US bank transfer in your currency, then paste
              your transfer reference below.
            </p>
          </div>
        )}

        <div>
          <label
            htmlFor={refInputId}
            className="mb-1 block text-[0.74rem] font-semibold text-[var(--text-muted)]"
          >
            {totalPhp === 0 ? (
              <span>Reference No. (Optional — covered by voucher)</span>
            ) : isGcash ? (
              <>
                GCash 13-Digit Reference No.{' '}
                <span className="text-[var(--gold-light)]">*</span>
              </>
            ) : (
              <>
                Wise Transfer Reference No.{' '}
                <span className="text-[var(--gold-light)]">*</span>
              </>
            )}
          </label>
          <input
            id={refInputId}
            type="text"
            required={totalPhp === null || totalPhp > 0}
            className="mca-input"
            placeholder={
              totalPhp === 0
                ? 'Optional (₱0 total due)'
                : isGcash
                  ? 'Enter 13-digit GCash Ref #'
                  : 'Enter Wise Transfer # / Ref ID'
            }
            value={refValue}
            onChange={(e) => onRefChange(e.target.value)}
          />
        </div>
      </div>
    );
  };

  const TRACK_BUTTONS: { key: F2FTrackKey; label: string }[] = [
    { key: 'beginner', label: 'Zero Knowledge / Beginner' },
    { key: 'advanced', label: 'Intermediate / Advanced' },
    { key: 'elite', label: 'Elite' },
  ];

  return (
    <section className="mca-page-fade">
      <div className="mca-page-header mb-10 pb-8 pt-10">
        <div className="mca-container text-center">
          <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
            Enroll Now
          </span>
          <h1 className="mb-1.5 text-[clamp(1.9rem,3.6vw,2.75rem)] font-extrabold leading-[1.15] tracking-[-0.025em]">
            {enrollTab === 'online'
              ? 'Book an Online 1-on-1 Class'
              : 'Join Our Face-to-Face Classes'}
          </h1>
          <p className="mx-auto my-0 max-w-[64ch] text-[var(--text-muted)]">
            {enrollTab === 'online'
              ? 'Choose an available date and time slot below to reserve your 1-on-1 lesson.'
              : 'Pick your class level, check the upcoming dates, and reserve your seat.'}
          </p>
        </div>
      </div>

      <div className="mca-container pb-16">
        {!isOnlineOpen && !isF2FOpen && (
          <div className="mb-6 flex flex-wrap items-start gap-3 rounded-2xl border border-[rgba(248,113,113,0.4)] bg-[rgba(248,113,113,0.1)] px-5 py-4 text-[0.88rem]">
            <PauseCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--red)]" />
            <div>
              <strong className="block text-[0.95rem] text-[var(--text)]">
                Online &amp; Face-to-Face Enrollments Are Temporarily Paused
              </strong>
              <p className="mb-0 mt-0.5 text-[var(--text-muted)]">
                Enrollment is currently paused. Please check back soon or reach
                out via Messenger or email for advance inquiries.
              </p>
            </div>
          </div>
        )}

        {/* Online vs Face-to-Face Enrollment Switcher */}
        <div className="mb-8 flex justify-center">
          <div
            className="grid w-full max-w-[460px] grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-1.5 sm:inline-flex sm:w-auto sm:max-w-none"
            role="tablist"
            aria-label="Enrollment Type"
          >
            <button
              type="button"
              role="tab"
              aria-selected={enrollTab === 'online'}
              onClick={() => setEnrollTab('online')}
              className={`cursor-pointer rounded-lg px-2.5 py-2.5 text-center text-[0.76rem] font-bold leading-tight transition sm:px-5 sm:text-[0.88rem] ${
                enrollTab === 'online'
                  ? 'mca-btn-primary'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <span>Online 1-on-1 Coaching</span>
              {!isOnlineOpen && (
                <span className="mt-1 inline-block rounded bg-[rgba(248,113,113,0.22)] px-1.5 py-0.5 text-[0.65rem] font-extrabold text-[var(--red)] sm:ml-1.5 sm:mt-0 sm:text-[0.68rem]">
                  Paused
                </span>
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={enrollTab === 'f2f'}
              onClick={() => setEnrollTab('f2f')}
              className={`cursor-pointer rounded-lg px-2.5 py-2.5 text-center text-[0.76rem] font-bold leading-tight transition sm:px-5 sm:text-[0.88rem] ${
                enrollTab === 'f2f'
                  ? 'mca-btn-primary'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <span>Face-to-Face Classes</span>
              {!isF2FOpen && (
                <span className="mt-1 inline-block rounded bg-[rgba(248,113,113,0.22)] px-1.5 py-0.5 text-[0.65rem] font-extrabold text-[var(--red)] sm:ml-1.5 sm:mt-0 sm:text-[0.68rem]">
                  Paused
                </span>
              )}
            </button>
          </div>
        </div>

        {enrollTab === 'online' ? (
          !isOnlineOpen ? (
            <div className="mca-card-shadow mx-auto max-w-[640px] rounded-2xl border border-[rgba(248,113,113,0.45)] bg-[var(--surface)] p-7 text-center">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full border border-[rgba(248,113,113,0.4)] bg-[rgba(248,113,113,0.14)] text-[var(--red)]">
                <PauseCircle className="h-6 w-6" />
              </div>
              <span className="mb-1 inline-block text-[0.74rem] font-bold uppercase tracking-[0.1em] text-[var(--red)]">
                Online 1-on-1 Coaching Paused
              </span>
              <h3 className="mb-2 text-[1.3rem] font-extrabold">
                Online Booking Is Currently Closed
              </h3>
              <p className="mx-auto mb-5 max-w-[50ch] text-[0.9rem] leading-relaxed text-[var(--text-muted)]">
                {availability.onlineClosedReason ||
                  'Online 1-on-1 coaching is temporarily unavailable. Please check back soon or message us directly.'}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {isF2FOpen && (
                  <button
                    type="button"
                    onClick={() => setEnrollTab('f2f')}
                    className="mca-btn-primary cursor-pointer rounded-[10px] px-5 py-2.5 text-[0.86rem] font-bold"
                  >
                    Switch to Face-to-Face Classes
                  </button>
                )}
                <a
                  href={`mailto:${contact.email}?subject=${encodeURIComponent('Online 1-on-1 Coaching Inquiry')}`}
                  className="mca-btn-secondary rounded-[10px] px-5 py-2.5 text-[0.86rem] font-bold no-underline"
                >
                  Email Us
                </a>
              </div>
            </div>
          ) : (
          <>
            {/* Live Time & Adjustable Time Zone Bar */}
            <div
              className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-[var(--border-gold)] bg-[var(--surface)] px-4 py-2.5 text-[0.82rem]"
              aria-live="polite"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-[var(--text-muted)]">
                <span
                  className="mca-pulse-dot h-2 w-2 shrink-0 rounded-full bg-[var(--green)]"
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap">
                  PHT:{' '}
                  <strong className="text-[var(--gold-light)]">
                    {clocks.manila || '--:--'}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">
                  {clocks.tzAbbr || 'Local'}:{' '}
                  <strong className="text-[var(--gold-light)]">
                    {clocks.local || '--:--'}
                  </strong>
                </span>
              </div>

              <div className="flex min-w-0 items-center gap-2 sm:max-w-[340px]">
                <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--gold-light)]" />
                <label
                  htmlFor="onlineTzSelect"
                  className="shrink-0 whitespace-nowrap text-[0.76rem] font-semibold text-[var(--text-muted)]"
                >
                  Time Zone:
                </label>
                <select
                  id="onlineTzSelect"
                  value={selectedTz}
                  onChange={(e) => setSelectedTz(e.target.value)}
                  className="min-w-0 max-w-[230px] flex-1 truncate rounded-lg border border-[var(--border)] bg-[var(--bg-alt)] px-2.5 py-1 text-[0.78rem] font-semibold text-[var(--text)] focus:outline-2 focus:outline-[var(--gold)]"
                >
                  {tzOptions.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Calendar Panel */}
            <div className="mca-card-shadow rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="m-0 text-[1.15rem] font-extrabold">
                  {monthLabel}
                </h3>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    disabled={atMinMonth}
                    aria-label="Previous Month"
                    className={`grid h-[34px] w-[34px] place-items-center rounded-lg border border-[var(--border)] bg-[var(--bg-alt)] font-bold transition ${
                      atMinMonth
                        ? 'cursor-not-allowed text-[var(--text-muted)] opacity-35'
                        : 'cursor-pointer text-[var(--text)] hover:border-[var(--border-gold)] hover:text-[var(--gold-light)]'
                    }`}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    disabled={atMaxMonth}
                    aria-label="Next Month"
                    className={`grid h-[34px] w-[34px] place-items-center rounded-lg border border-[var(--border)] bg-[var(--bg-alt)] font-bold transition ${
                      atMaxMonth
                        ? 'cursor-not-allowed text-[var(--text-muted)] opacity-35'
                        : 'cursor-pointer text-[var(--text)] hover:border-[var(--border-gold)] hover:text-[var(--gold-light)]'
                    }`}
                  >
                    ›
                  </button>
                </div>
              </div>

              <div className="mb-1 grid grid-cols-7 gap-1.5 text-center text-[0.75rem] font-bold text-[var(--text-muted)]">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <span key={d} className="pb-1.5">
                    {d}
                  </span>
                ))}
              </div>

              <div
                className="grid grid-cols-7 gap-1.5"
                role="grid"
                aria-label={`${monthLabel} online coaching calendar`}
              >
                {Array.from({ length: firstDow }).map((_, idx) => (
                  <div key={`empty-${idx}`} className="h-[50px]" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const ymd = formatYMD(viewYear, viewMonth, dayNum);
                  const dow = new Date(viewYear, viewMonth, dayNum).getDay();
                  const isAllowedDay = allowedOnlineDays.includes(dow);
                  const isInWindow = openWeekdaySet.has(ymd);
                  const isPast = ymd < todayManilaStr;
                  const daySlots = getOnlineSlotsForDate(
                    ymd,
                    onlineSlots,
                    extraSlotsByDate
                  );
                  const taken = bookedMap[ymd] || [];
                  const unpassedSlots = daySlots.filter(
                    (s) =>
                      !isOnlineSlotPassedForDate(
                        ymd,
                        s,
                        todayManilaStr,
                        nowManilaMinutes
                      )
                  );
                  const availableOpenSlots = unpassedSlots.filter(
                    (s) => !taken.includes(s.id)
                  );
                  const isFull =
                    unpassedSlots.length > 0 && availableOpenSlots.length === 0;
                  const isPartial =
                    unpassedSlots.length > 0 &&
                    availableOpenSlots.length < daySlots.length &&
                    !isFull;
                  const selectedHoursForDay = (selectedSessions[ymd] || []).filter(
                    (slotId) => {
                      const slotObj = unpassedSlots.find((s) => s.id === slotId);
                      return Boolean(slotObj && !taken.includes(slotId));
                    }
                  ).length;
                  const isSelected = selectedHoursForDay > 0;
                  const isToday = ymd === todayManilaStr;
                  const allTodaySlotsPassed =
                    isToday && isAllowedDay && !isPast && unpassedSlots.length === 0;
                  const disabled = !isAllowedDay || !isInWindow;
                  const isFocusedDate = !disabled && ymd === activeFocusedDateStr;

                  const dotColor = isSelected
                    ? 'bg-[var(--gold-light)]'
                    : isFull
                      ? 'bg-[var(--red)]'
                      : isPartial
                        ? 'bg-[var(--amber)]'
                        : 'bg-[var(--green)]';

                  const lockTitle = !isAllowedDay
                    ? 'Not open for online coaching on this day'
                    : allTodaySlotsPassed
                      ? "All of today's time slots have passed — please pick an upcoming day"
                      : !isPast && !isInWindow
                        ? 'Not yet open — schedules open 3 weeks in advance at a time'
                        : isToday
                          ? 'Today (remaining upcoming slots available)'
                          : undefined;

                  return (
                    <button
                      key={ymd}
                      ref={(el) => {
                        if (el) {
                          dayButtonRefs.current[ymd] = el;
                        } else {
                          delete dayButtonRefs.current[ymd];
                        }
                      }}
                      data-cal-ymd={ymd}
                      type="button"
                      disabled={disabled}
                      tabIndex={disabled ? -1 : isFocusedDate ? 0 : -1}
                      title={lockTitle}
                      onFocus={() => {
                        if (!disabled) setFocusedDateStr(ymd);
                      }}
                      onClick={() => {
                        setFocusedDateStr(ymd);
                        setTimeModalDateStr(ymd);
                      }}
                      className={`flex h-[52px] flex-col items-center justify-center gap-[2px] rounded-[10px] border text-[0.88rem] transition focus:border-[var(--gold-light)] focus:outline-none focus:ring-2 focus:ring-[var(--gold-light)] ${
                        isSelected
                          ? 'border-[var(--gold)] bg-[rgba(212,175,55,0.22)] font-extrabold text-[var(--gold-light)] shadow-xs'
                          : isToday
                            ? 'mca-cal-day-today font-bold'
                            : 'border-[var(--border)] bg-[var(--bg-alt)] font-semibold'
                      } ${
                        disabled
                          ? `cursor-not-allowed ${isToday ? 'opacity-85' : 'border-[var(--border)] bg-transparent opacity-35'}`
                          : 'cursor-pointer hover:-translate-y-px hover:border-[var(--gold-light)]'
                      }`}
                    >
                      <span>{dayNum}</span>
                      {isSelected ? (
                        <span className="text-[0.6rem] font-extrabold tracking-tight text-[var(--gold-light)]">
                          {selectedHoursForDay} {selectedHoursForDay === 1 ? 'hr' : 'hrs'} ✓
                        </span>
                      ) : isToday ? (
                        <span className="inline-flex items-center gap-1 text-[0.55rem] font-extrabold uppercase leading-none tracking-wider">
                          Today
                          {!disabled && (
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${dotColor}`}
                            />
                          )}
                        </span>
                      ) : !disabled ? (
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${dotColor}`}
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-[var(--border)] pt-3.5 text-[0.78rem] text-[var(--text-muted)]">
                <div className="flex flex-wrap gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)]" />
                    Open Slots
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--amber)]" />
                    Limited
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--red)]" />
                    Full
                  </span>
                  {weekendsOpenForOnline ? (
                    <span className="font-semibold text-[var(--green)]">
                      Weekends open for Online
                    </span>
                  ) : (
                    <span>Sat/Sun: Closed / F2F</span>
                  )}
                </div>
                <p className="mb-0 mt-2 text-[0.75rem] leading-relaxed text-[var(--text-muted)]">
                  <strong className="text-[var(--gold-light)]">Note:</strong>{' '}
                  Schedules open 3 weeks at a time to ensure coach availability
                  and prevent overly early advance bookings.
                </p>
              </div>
            </div>

            {/* Online Slot & Booking Panel */}
            <div className="mca-card-shadow rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-6">
              <div className="mb-5 rounded-[12px] border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-[var(--gold-light)]" />
                    <span className="text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[var(--text)]">
                      Selected Online Schedules
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[0.72rem] font-extrabold ${
                        is10PkgActive
                          ? 'border border-[var(--border-gold)] bg-[rgba(212,175,55,0.2)] text-[var(--gold-light)]'
                          : sessionCount > 0
                            ? 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
                            : 'border border-dashed border-[var(--border)] text-[var(--text-muted)]'
                      }`}
                    >
                      {sessionCount <= 10
                        ? `${sessionCount} / 10 Sessions`
                        : `${sessionCount} Sessions`}
                    </span>
                  </div>

                  {sessionCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedSessions({})}
                      className="cursor-pointer text-[0.72rem] font-semibold text-[var(--text-muted)] hover:text-[var(--red)]"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {/* 10-Session Promo Notice */}
                {is10PkgActive ? (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-gold)] bg-[rgba(212,175,55,0.12)] px-3 py-2 text-[0.76rem]">
                    <div className="flex items-center gap-1.5 font-bold text-[var(--gold-light)]">
                      <span>🎉</span>
                      <span>10-Session Discount Applied!</span>
                    </div>
                    <span className="font-extrabold text-[var(--green)]">
                      Save ₱{onlinePackageSavingsPhp.toLocaleString()} (₱{onlineBaseSubtotal.toLocaleString()} Total)
                    </span>
                  </div>
                ) : sessionCount > 0 ? (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[0.74rem] text-[var(--text-muted)]">
                    <span>
                      Rate: <strong className="text-[var(--text)]">₱{singleSessionPhp.toLocaleString()}/hr</strong> · Current:{' '}
                      <strong className="text-[var(--gold-light)]">
                        ₱{onlineBaseSubtotal.toLocaleString()}
                      </strong>
                    </span>
                    <span className="font-semibold text-[var(--gold-light)]">
                      Add {10 - sessionCount} more hour{10 - sessionCount > 1 ? 's' : ''} (1–2 hrs/day) to get the 10-Session Package at ₱{tenSessionPackagePhp.toLocaleString()}!
                    </span>
                  </div>
                ) : (
                  <p className="mb-0 mt-2.5 text-[0.78rem] leading-relaxed text-[var(--text-muted)]">
                    Click any open weekday on the calendar to pick time slots (<strong>1–2 hours per day</strong>). Book 10 hours to unlock the ₱{tenSessionPackagePhp.toLocaleString()} package.
                  </p>
                )}

                {/* Compact List of Chosen Sessions */}
                {sessionCount > 0 && (
                  <div className="mt-2.5 grid max-h-[190px] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                    {selectedSessionList.map((item) => (
                      <div
                        key={`${item.dateStr}-${item.slotId}`}
                        className="flex items-center justify-between gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 transition hover:border-[var(--border-gold)]"
                      >
                        <button
                          type="button"
                          onClick={() => setTimeModalDateStr(item.dateStr)}
                          title={
                            item.slotObj
                              ? `${item.dateLabel} · ${item.slotObj.startPht}–${item.slotObj.endPht} PHT (${clocks.tzAbbr || 'Local'}: ${item.localRange}) — Click to edit this day`
                              : 'Click to pick time'
                          }
                          className="min-w-0 flex-1 cursor-pointer bg-transparent p-0 text-left"
                        >
                          <strong className="block truncate text-[0.76rem] leading-tight text-[var(--text)]">
                            {item.dateLabel}
                          </strong>
                          {item.slotObj ? (
                            <span className="block text-[0.69rem] font-semibold leading-snug text-[var(--gold-light)]">
                              <Clock className="mr-0.5 inline h-2.5 w-2.5" />
                              {item.slotObj.startPht} – {item.slotObj.endPht} PHT
                              <span className="block text-[0.66rem] font-normal leading-snug text-[var(--text-muted)]">
                                {clocks.tzAbbr || 'Local'}: {item.localRange}
                              </span>
                            </span>
                          ) : (
                            <span className="text-[0.68rem] text-[var(--red)]">
                              Pick time
                            </span>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedSessions((prev) => {
                              const next = { ...prev };
                              const filtered = (next[item.dateStr] || []).filter(
                                (id) => id !== item.slotId
                              );
                              if (filtered.length > 0) {
                                next[item.dateStr] = filtered;
                              } else {
                                delete next[item.dateStr];
                              }
                              return next;
                            })
                          }
                          title="Remove this slot"
                          aria-label={`Remove ${item.dateLabel} ${item.slotObj?.startPht || ''}`}
                          className="grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded border border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] hover:border-[var(--red)] hover:text-[var(--red)]"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form onSubmit={handleOnlineSubmit}>
                {currentStudent ? (
                  <div className="mb-4 rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-3.5">
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[0.74rem] font-bold uppercase tracking-[0.06em] text-[var(--gold-light)]">
                        <UserCheck className="h-3.5 w-3.5" />
                        Student Details (From Account)
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate?.('student')}
                        className="cursor-pointer bg-transparent p-0 text-[0.74rem] font-bold text-[var(--gold-light)] underline hover:brightness-110"
                      >
                        {isParentAccount
                          ? 'Manage Children'
                          : accountLearners.length > 1
                            ? 'Manage Family / Profile'
                            : 'Edit Profile'}
                      </button>
                    </div>

                    {isParentAccount && accountLearners.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-[var(--border-gold)] bg-[var(--surface)] p-3.5 text-center">
                        <p className="m-0 text-[0.84rem] font-semibold text-[var(--text)]">
                          Please add your child&apos;s profile first.
                        </p>
                        <p className="mb-3 mt-1 text-[0.76rem] text-[var(--text-muted)]">
                          Parent accounts manage enrollments for children — the
                          parent creator cannot be enrolled directly.
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate?.('student')}
                          className="mca-btn-primary cursor-pointer rounded-lg px-4 py-2 text-[0.8rem] font-bold"
                        >
                          Add Child in My Account →
                        </button>
                      </div>
                    ) : (
                      <>
                        {(accountLearners.length > 1 ||
                          (isParentAccount && accountLearners.length > 0)) && (
                          <div className="mb-3">
                            <label
                              htmlFor="onlineSelectLearner"
                              className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]"
                            >
                              {isParentAccount
                                ? 'Select Child to Enroll'
                                : 'Select Student to Enroll'}
                            </label>
                            <select
                              id="onlineSelectLearner"
                              className="mca-input py-2 text-[0.86rem]"
                              value={activeOnlineLearner?.id || ''}
                              onChange={(e) =>
                                setSelectedOnlineLearnerId(e.target.value)
                              }
                            >
                              {accountLearners.map((l) => {
                                const lAge = computeAgeFromBirthdate(
                                  l.birthdate,
                                  todayManilaStr
                                );
                                return (
                                  <option key={l.id} value={l.id}>
                                    {l.fullName}
                                    {lAge ? ` (Age ${lAge})` : ''}
                                  </option>
                                );
                              })}
                            </select>
                          </div>
                        )}

                        {(() => {
                          const lAge = activeOnlineLearner?.birthdate
                            ? computeAgeFromBirthdate(
                                activeOnlineLearner.birthdate,
                                todayManilaStr
                              )
                            : '';
                          const lBirth = formatBirthdateDisplay(
                            activeOnlineLearner?.birthdate
                          );
                          return (
                            <>
                              <div className="space-y-1 text-[0.83rem]">
                                <div className="flex justify-between gap-2">
                                  <span className="text-[var(--text-muted)]">
                                    Name
                                  </span>
                                  <strong className="text-right text-[var(--text)]">
                                    {activeOnlineLearner?.fullName}
                                  </strong>
                                </div>
                                <div className="flex justify-between gap-2">
                                  <span className="text-[var(--text-muted)]">
                                    Birthdate / Age
                                  </span>
                                  <strong className="text-right text-[var(--text)]">
                                    {activeOnlineLearner?.birthdate && lAge
                                      ? `${lBirth || activeOnlineLearner.birthdate} (${lAge} yrs old)`
                                      : 'Missing — please update'}
                                  </strong>
                                </div>
                                <div className="flex justify-between gap-2">
                                  <span className="text-[var(--text-muted)]">
                                    Contact
                                  </span>
                                  <strong className="text-right text-[var(--text)]">
                                    {accountContactDisplay}
                                  </strong>
                                </div>
                                {currentStudent.facebookUrl?.trim() && (
                                  <div className="flex justify-between gap-2">
                                    <span className="text-[var(--text-muted)]">
                                      Facebook
                                    </span>
                                    <strong className="max-w-[65%] truncate text-right text-[var(--text)]">
                                      {currentStudent.facebookUrl.trim()}
                                    </strong>
                                  </div>
                                )}
                              </div>
                              {(!activeOnlineLearner?.birthdate || !lAge) && (
                                <p className="mb-0 mt-2.5 rounded-lg border border-[rgba(251,191,36,0.35)] bg-[rgba(251,191,36,0.1)] px-2.5 py-1.5 text-[0.76rem] text-[var(--amber)]">
                                  Please add a birthdate in{' '}
                                  <strong>My Account</strong> once so age
                                  auto-computes on every enrollment.
                                </p>
                              )}
                            </>
                          );
                        })()}

                        <div className="mt-3 space-y-3 border-t border-[var(--border)] pt-3">
                          <div>
                            <label
                              htmlFor="onlineCurrentLevel"
                              className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]"
                            >
                              Current Chess Level{' '}
                              <span className="text-[0.7rem] font-normal">
                                (update if changed)
                              </span>
                            </label>
                            <select
                              id="onlineCurrentLevel"
                              className="mca-input py-2 text-[0.86rem]"
                              value={onlineChessLevel}
                              onChange={(e) => setOnlineChessLevel(e.target.value)}
                              required
                            >
                              {CHESS_LEVEL_OPTIONS.map((lvl) => (
                                <option key={lvl} value={lvl}>
                                  {lvl}
                                </option>
                              ))}
                            </select>
                          </div>
                          <StudentRatingsFields
                            idPrefix="enrollOnline"
                            values={onlineRatings}
                            onChange={setOnlineRatings}
                            subtitle="(optional · update if applicable)"
                            compact
                          />
                          {!currentStudent.facebookUrl?.trim() && (
                            <div>
                              <label
                                htmlFor="onlineFacebookUrl"
                                className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]"
                              >
                                Facebook Account / Profile Link{' '}
                                <span className="text-[0.68rem] font-normal text-[var(--gold-light)]">
                                  (optional · recommended for GC)
                                </span>
                              </label>
                              <input
                                id="onlineFacebookUrl"
                                type="text"
                                className="mca-input py-2 text-[0.86rem]"
                                placeholder="facebook.com/yourprofile or Messenger name"
                                value={onlineFacebookUrl}
                                onChange={(e) =>
                                  setOnlineFacebookUrl(e.target.value)
                                }
                              />
                              <p className="mb-0 mt-1 text-[0.68rem] text-[var(--text-muted)]">
                                Optional for Online — if you use Facebook
                                (especially PH students), please add it so we
                                can add you to the GC for updates.
                              </p>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="mb-4 rounded-xl border border-dashed border-[var(--border-gold)] bg-[var(--bg-alt)] p-4 text-center">
                    <p className="m-0 text-[0.84rem] font-semibold text-[var(--text)]">
                      One account for you or multiple children.
                    </p>
                    <p className="mb-0 mt-1 text-[0.78rem] text-[var(--text-muted)]">
                      Sign in or create an account once — add each child under
                      My Account so their details auto-fill and each enrollment
                      stays separated.
                    </p>
                  </div>
                )}

                {/* Returning Tutee / Promo Code Box (Online) */}
                <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3.5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[0.76rem] font-bold uppercase tracking-[0.06em] text-[var(--gold-light)]">
                      <Tag className="h-3.5 w-3.5" />
                      Returning Tutee / Promo Code
                    </span>
                    {onlineVoucherDiscountPhp > 0 && (
                      <span className="text-[0.76rem] font-extrabold text-[var(--green)]">
                        -₱{onlineVoucherDiscountPhp.toLocaleString()} applied
                      </span>
                    )}
                  </div>
                  {onlineVoucherCheck?.valid && appliedOnlineVoucher ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[rgba(52,211,153,0.35)] bg-[rgba(52,211,153,0.1)] px-3 py-2 text-[0.8rem]">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--green)]" />
                        <div>
                          <strong className="text-[var(--text)]">
                            {appliedOnlineVoucher.code}
                          </strong>
                          <span className="ml-1.5 text-[var(--text-muted)]">
                            ({appliedOnlineVoucher.label})
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedOnlineVoucher(null);
                          setOnlinePromoInput('');
                          setOnlinePromoError('');
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[0.72rem] font-bold text-[var(--text-muted)] hover:text-[var(--red)]"
                      >
                        <X className="h-3 w-3" /> Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        className="mca-input flex-1 uppercase"
                        placeholder="Enter unique code (optional)"
                        value={onlinePromoInput}
                        onChange={(e) => {
                          setOnlinePromoInput(e.target.value.toUpperCase());
                          if (onlinePromoError) setOnlinePromoError('');
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleApplyOnlineVoucher}
                        className="mca-btn-secondary shrink-0 cursor-pointer rounded-[10px] px-4 py-2 text-[0.8rem] font-bold"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                  {onlinePromoError && (
                    <p className="mb-0 mt-1.5 text-[0.75rem] font-semibold text-[var(--red)]">
                      {onlinePromoError}
                    </p>
                  )}
                  <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border)] pt-2 text-[0.82rem]">
                    <div>
                      <span className="font-semibold text-[var(--text-muted)]">
                        {sessionCount === 0
                          ? 'Total Due (Preview · 1 session)'
                          : sessionCount === 10
                            ? 'Total Due (10-Session Package · Discounted)'
                            : is10PkgActive
                              ? `Total Due (${sessionCount} sessions · 10-Session Promo)`
                              : `Total Due (${sessionCount} ${sessionCount === 1 ? 'session' : 'sessions'})`}
                      </span>
                      {is10PkgActive && (
                        <span className="ml-2 inline-block rounded-full bg-[rgba(34,197,94,0.15)] px-2 py-0.5 text-[0.7rem] font-bold text-[var(--green)]">
                          Save ₱{onlinePackageSavingsPhp.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <span className="text-right">
                      {(is10PkgActive || onlineVoucherDiscountPhp > 0) && (
                        <s className="mr-2 text-[var(--text-muted)]">
                          ₱{regularUndiscountedPhp.toLocaleString()}
                        </s>
                      )}
                      <strong className="text-[0.98rem] font-extrabold text-[var(--gold-light)]">
                        ₱{onlineFinalPhp.toLocaleString()}
                      </strong>
                      <span className="ml-1.5 text-[0.76rem] font-semibold text-[var(--text-muted)]">
                        ({formatApproxUsdFromPhp(`₱${onlineFinalPhp}`) || '~$72 USD'})
                      </span>
                    </span>
                  </div>
                </div>

                {renderInlinePaymentCard(
                  paymentMode,
                  setPaymentMode,
                  onlinePaymentRef,
                  setOnlinePaymentRef,
                  'online',
                  'onlinePaymentRef',
                  onlineFinalPhp
                )}

                {!currentStudent ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onNavigate?.('student')}
                      className="mca-btn-primary w-full cursor-pointer rounded-[10px] px-4 py-3 text-[0.9rem] font-bold transition hover:-translate-y-px hover:brightness-105"
                    >
                      Sign In / Create Account to Enroll
                    </button>
                    <p className="mb-0 mt-2 text-center text-[0.76rem] text-[var(--text-muted)]">
                      Please sign in or create an account before submitting your
                      enrollment so you can track your schedule and status.
                    </p>
                  </>
                ) : (
                  <>
                    <button
                      type="submit"
                      disabled={
                        !isOnlineOpen ||
                        !hasEnabledPayment ||
                        sessionCount === 0 ||
                        !activeOnlineLearner
                      }
                      className={`mca-btn-primary w-full rounded-[10px] px-4 py-3 text-[0.9rem] font-bold transition ${
                        !isOnlineOpen ||
                        !hasEnabledPayment ||
                        sessionCount === 0 ||
                        !activeOnlineLearner
                          ? 'cursor-not-allowed opacity-60'
                          : 'cursor-pointer hover:-translate-y-px hover:brightness-105'
                      }`}
                    >
                      {!hasEnabledPayment
                        ? 'Payment Methods Temporarily Unavailable'
                        : !activeOnlineLearner
                          ? 'Add a Child in My Account First'
                          : sessionCount === 0
                            ? 'Select Schedule on Calendar First'
                            : `Pay & Confirm ${sessionCount} ${sessionCount === 1 ? 'Session' : 'Sessions'}`}
                    </button>
                    <p className="mb-0 mt-2 text-center text-[0.76rem] text-[var(--text-muted)]">
                      Saved automatically to your{' '}
                      <strong className="text-[var(--gold-light)]">
                        My Account
                      </strong>{' '}
                      transaction history.
                    </p>
                  </>
                )}

                <ActionLinksFeedback
                  actionLinks={actionLinks}
                  message={errorMsg}
                  isError={Boolean(errorMsg)}
                />
              </form>
            </div>
          </div>
          </>
          )
        ) : !isF2FOpen ? (
          <div className="mca-card-shadow mx-auto max-w-[640px] rounded-2xl border border-[rgba(248,113,113,0.45)] bg-[var(--surface)] p-7 text-center">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full border border-[rgba(248,113,113,0.4)] bg-[rgba(248,113,113,0.14)] text-[var(--red)]">
              <PauseCircle className="h-6 w-6" />
            </div>
            <span className="mb-1 inline-block text-[0.74rem] font-bold uppercase tracking-[0.1em] text-[var(--red)]">
              Face-to-Face Enrollment Paused
            </span>
            <h3 className="mb-2 text-[1.3rem] font-extrabold">
              Face-to-Face Enrollment Is Currently Closed
            </h3>
            <p className="mx-auto mb-5 max-w-[50ch] text-[0.9rem] leading-relaxed text-[var(--text-muted)]">
              {availability.f2fClosedReason ||
                'Face-to-Face classroom enrollment is temporarily closed. Please check back soon or message us directly.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {isOnlineOpen && (
                <button
                  type="button"
                  onClick={() => setEnrollTab('online')}
                  className="mca-btn-primary cursor-pointer rounded-[10px] px-5 py-2.5 text-[0.86rem] font-bold"
                >
                  Switch to Online 1-on-1 Coaching
                </button>
              )}
              <a
                href={`mailto:${contact.email}?subject=${encodeURIComponent('Face-to-Face Enrollment Inquiry')}`}
                className="mca-btn-secondary rounded-[10px] px-5 py-2.5 text-[0.86rem] font-bold no-underline"
              >
                Email Us
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Left: Track Switcher + Scheduled Session Dates */}
            <div className="space-y-6">
              <div className="mca-card-shadow rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
                    Choose a Class
                  </span>
                  <div className="grid w-full min-w-0 grid-cols-[minmax(0,1.25fr)_minmax(0,1.25fr)_minmax(0,0.62fr)] gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-1 sm:flex sm:w-auto sm:flex-nowrap">
                    {TRACK_BUTTONS.map((btn) => {
                      const active = f2fTrack === btn.key;
                      return (
                        <button
                          key={btn.key}
                          type="button"
                          onClick={() => setF2fTrack(btn.key)}
                          className={`min-w-0 cursor-pointer rounded-lg px-1.5 py-1.5 text-center text-[0.62rem] font-bold leading-[1.15] transition sm:whitespace-nowrap sm:px-3 sm:text-[0.78rem] ${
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

                {selectedF2FCls && (
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="m-0 text-[1.25rem] font-extrabold">
                        {selectedF2FCls.title}
                      </h3>
                      <span
                        className={`${getStatusPillClasses(selectedF2FCls.status)} rounded-full px-2.5 py-1 text-[0.72rem] font-bold`}
                      >
                        {selectedF2FCls.status}
                      </span>
                    </div>
                    <p className="mb-4 text-[0.88rem] text-[var(--text-muted)]">
                      {selectedF2FCls.desc}
                    </p>
                    <ul className="m-0 list-none border-t border-[var(--border)] p-0 text-[0.84rem]">
                      <li className="flex justify-between gap-3 border-b border-[var(--border)] py-2">
                        <span className="text-[var(--text-muted)]">
                          Schedule Days
                        </span>
                        <strong className="text-right">
                          {selectedF2FCls.days}
                        </strong>
                      </li>
                      <li className="flex justify-between gap-3 border-b border-[var(--border)] py-2">
                        <span className="text-[var(--text-muted)]">Time</span>
                        <strong className="text-right">
                          {selectedF2FCls.time}
                        </strong>
                      </li>
                      <li className="flex justify-between gap-3 border-b border-[var(--border)] py-2">
                        <span className="text-[var(--text-muted)]">
                          Sessions &amp; Duration
                        </span>
                        <strong className="text-right">
                          {selectedF2FCls.sessions} · {selectedF2FCls.duration}
                        </strong>
                      </li>
                      <li className="flex justify-between gap-3 border-b border-[var(--border)] py-2">
                        <span className="text-[var(--text-muted)]">Venue</span>
                        <strong className="text-right">
                          {selectedF2FCls.venue}
                        </strong>
                      </li>
                      {activeF2FSlotInfo.hasSchedule && !hideF2FAvailableSlots && (
                        <li className="border-b border-[var(--border)] py-2">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-[var(--text-muted)]">
                              Available Slots
                            </span>
                            <strong
                              className={`text-right ${
                                activeF2FSlotInfo.remaining === 0
                                  ? 'text-[var(--red)]'
                                  : activeF2FSlotInfo.remaining <= 4
                                    ? 'text-[var(--amber)]'
                                    : 'text-[var(--green)]'
                              }`}
                            >
                              {formatF2FSlotsLabel(
                                activeF2FSlotInfo.remaining,
                                activeF2FSlotInfo.max
                              )}
                            </strong>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-alt)]">
                            <div
                              className={`h-full rounded-full transition-all ${
                                activeF2FSlotInfo.remaining === 0
                                  ? 'bg-[var(--red)]'
                                  : activeF2FSlotInfo.remaining <= 4
                                    ? 'bg-[var(--amber)]'
                                    : 'bg-[var(--green)]'
                              }`}
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.round(
                                    (activeF2FSlotInfo.remaining /
                                      Math.max(1, activeF2FSlotInfo.max)) *
                                      100
                                  )
                                )}%`,
                              }}
                            />
                          </div>
                        </li>
                      )}
                      <li className="flex items-start justify-between gap-3 pt-2.5">
                        <span className="text-[var(--text-muted)]">Rate</span>
                        <div className="text-right">
                          <strong className="block text-[1.05rem] text-[var(--gold-light)]">
                            {selectedF2FCls.rate} {selectedF2FCls.rateSub}
                          </strong>
                          {selectedF2FCls.promoRate && (
                            <span className="block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                              {selectedF2FCls.promoLabel || 'Returning Tutee'}:{' '}
                              <strong className="text-[var(--text)]">
                                {selectedF2FCls.promoRate}
                              </strong>
                              {selectedF2FCls.promoNote
                                ? ` (${selectedF2FCls.promoNote})`
                                : ''}
                            </span>
                          )}
                        </div>
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              <div className="mca-card-shadow rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-6">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="mb-1 inline-flex items-center gap-1.5 text-[0.74rem] font-bold uppercase tracking-[0.08em] text-[var(--gold-light)]">
                      <CalendarDays className="h-3.5 w-3.5" />
                      Upcoming Dates
                    </span>
                    <h4 className="m-0 text-[1.12rem] font-extrabold">
                      {f2fSchedule.batchTitle || 'Face-to-Face Classroom Batch'}
                    </h4>
                  </div>
                  <span className="rounded-full border border-[var(--border-gold)] bg-[rgba(212,175,55,0.16)] px-3 py-1 text-[0.72rem] font-bold text-[var(--gold-light)]">
                    {activeF2FTrackMode} Sessions
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
                  {activeDates.map((slot, idx) => {
                    const formatted = formatF2FDate(slot.date);
                    return (
                      <div
                        key={slot.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3"
                      >
                        <div className="mb-1 flex items-center justify-between gap-1">
                          <span className="text-[0.68rem] font-bold uppercase tracking-[0.06em] text-[var(--gold-light)]">
                            Session {idx + 1}
                          </span>
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              formatted
                                ? 'bg-[var(--green)]'
                                : 'bg-[var(--amber)]'
                            }`}
                          />
                        </div>
                        {formatted ? (
                          <>
                            <strong className="block text-[0.84rem]">
                              {formatted.main}
                            </strong>
                            <small className="block text-[0.72rem] text-[var(--text-muted)]">
                              {formatted.weekday}
                            </small>
                          </>
                        ) : (
                          <>
                            <strong className="block text-[0.84rem] text-[var(--text-muted)]">
                              TBA
                            </strong>
                            <small className="block text-[0.7rem] text-[var(--text-muted)]">
                              Upcoming
                            </small>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Face-to-Face Enrollment Form */}
            <div className="mca-card-shadow rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-6">
              {isF2FTrackClosedOrUnavailable ? (
                <div className="py-4 text-center">
                  <span className="mb-2 inline-block rounded-full border border-[var(--border-gold)] bg-[rgba(212,175,55,0.14)] px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--gold-light)]">
                    {isF2FTrackFull
                      ? 'Batch Full'
                      : selectedF2FCls?.status || 'Schedule Pending'}
                  </span>
                  <h3 className="mb-2 mt-1 text-[1.2rem] font-extrabold">
                    {isF2FAwaitingOrTba
                      ? 'Schedule Not Open for Enrollment Yet'
                      : isF2FClosedOrPaused
                        ? 'Enrollment Temporarily Closed'
                        : 'All Slots Taken for This Batch'}
                  </h3>
                  <p className="mx-auto mb-5 max-w-[42ch] text-[0.86rem] leading-relaxed text-[var(--text-muted)]">
                    {isF2FAwaitingOrTba
                      ? `${selectedF2FCls?.title || 'This Face-to-Face class'} is currently ${selectedF2FCls?.status || 'Awaiting Schedule'}. Online registration will open once confirmed class dates are announced.`
                      : isF2FClosedOrPaused
                        ? `Registration for ${selectedF2FCls?.title || 'this Face-to-Face class'} is currently closed. Reach out to us for upcoming batch announcements.`
                        : `All ${activeF2FSlotInfo.max} slots for ${selectedF2FCls?.title || 'this class'} are currently filled. Message us to join the waitlist or start with 1-on-1 Online Coaching.`}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigate?.('contact')}
                      className="mca-btn-primary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.84rem] font-bold transition hover:-translate-y-px hover:brightness-105"
                    >
                      Inquire / Join Waitlist →
                    </button>
                    {isOnlineOpen && (
                      <button
                        type="button"
                        onClick={() => setEnrollTab('online')}
                        className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.84rem] font-bold transition hover:brightness-110"
                      >
                        Try Online 1-on-1
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <span className="mb-1 inline-block text-[0.74rem] font-bold uppercase tracking-[0.08em] text-[var(--gold-light)]">
                    Student Registration
                  </span>
                  <h3 className="mb-4 text-[1.2rem] font-extrabold">
                    Reserve Your Seat
                  </h3>
                  <form onSubmit={handleF2FSubmit}>
                {currentStudent ? (
                  <div className="mb-4 rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-3.5">
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[0.74rem] font-bold uppercase tracking-[0.06em] text-[var(--gold-light)]">
                        <UserCheck className="h-3.5 w-3.5" />
                        Student Details (From Account)
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate?.('student')}
                        className="cursor-pointer bg-transparent p-0 text-[0.74rem] font-bold text-[var(--gold-light)] underline hover:brightness-110"
                      >
                        {isParentAccount
                          ? 'Manage Children'
                          : accountLearners.length > 1
                            ? 'Manage Family / Profile'
                            : 'Edit Profile'}
                      </button>
                    </div>

                    {isParentAccount && accountLearners.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-[var(--border-gold)] bg-[var(--surface)] p-3.5 text-center">
                        <p className="m-0 text-[0.84rem] font-semibold text-[var(--text)]">
                          Please add your child&apos;s profile first.
                        </p>
                        <p className="mb-3 mt-1 text-[0.76rem] text-[var(--text-muted)]">
                          Parent accounts manage enrollments for children — the
                          parent creator cannot be enrolled or receive student
                          discounts.
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate?.('student')}
                          className="mca-btn-primary cursor-pointer rounded-lg px-4 py-2 text-[0.8rem] font-bold"
                        >
                          Add Child in My Account →
                        </button>
                      </div>
                    ) : (
                      <>
                        {(accountLearners.length > 1 ||
                          (isParentAccount && accountLearners.length > 0)) && (
                          <div className="mb-3">
                            <label
                              htmlFor="f2fSelectLearner"
                              className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]"
                            >
                              {isParentAccount
                                ? 'Select Child to Enroll'
                                : 'Select Student to Enroll'}
                            </label>
                            <select
                              id="f2fSelectLearner"
                              className="mca-input py-2 text-[0.86rem]"
                              value={activeF2FLearner?.id || ''}
                              onChange={(e) =>
                                setSelectedF2FLearnerId(e.target.value)
                              }
                            >
                              {accountLearners.map((l) => {
                                const lAge = computeAgeFromBirthdate(
                                  l.birthdate,
                                  todayManilaStr
                                );
                                return (
                                  <option key={l.id} value={l.id}>
                                    {l.fullName}
                                    {lAge ? ` (Age ${lAge})` : ''}
                                  </option>
                                );
                              })}
                            </select>
                          </div>
                        )}

                        {(() => {
                          const lAge = activeF2FLearner?.birthdate
                            ? computeAgeFromBirthdate(
                                activeF2FLearner.birthdate,
                                todayManilaStr
                              )
                            : '';
                          const lBirth = formatBirthdateDisplay(
                            activeF2FLearner?.birthdate
                          );
                          return (
                            <>
                              <div className="space-y-1 text-[0.83rem]">
                                <div className="flex justify-between gap-2">
                                  <span className="text-[var(--text-muted)]">
                                    Name
                                  </span>
                                  <strong className="text-right text-[var(--text)]">
                                    {activeF2FLearner?.fullName}
                                  </strong>
                                </div>
                                <div className="flex justify-between gap-2">
                                  <span className="text-[var(--text-muted)]">
                                    Birthdate / Age
                                  </span>
                                  <strong className="text-right text-[var(--text)]">
                                    {activeF2FLearner?.birthdate && lAge
                                      ? `${lBirth || activeF2FLearner.birthdate} (${lAge} yrs old)`
                                      : 'Missing — please update'}
                                  </strong>
                                </div>
                                <div className="flex justify-between gap-2">
                                  <span className="text-[var(--text-muted)]">
                                    Contact
                                  </span>
                                  <strong className="text-right text-[var(--text)]">
                                    {accountContactDisplay}
                                  </strong>
                                </div>
                                {currentStudent.facebookUrl?.trim() && (
                                  <div className="flex justify-between gap-2">
                                    <span className="text-[var(--text-muted)]">
                                      Facebook
                                    </span>
                                    <strong className="max-w-[65%] truncate text-right text-[var(--text)]">
                                      {currentStudent.facebookUrl.trim()}
                                    </strong>
                                  </div>
                                )}
                              </div>
                              {(!activeF2FLearner?.birthdate || !lAge) && (
                                <p className="mb-0 mt-2.5 rounded-lg border border-[rgba(251,191,36,0.35)] bg-[rgba(251,191,36,0.1)] px-2.5 py-1.5 text-[0.76rem] text-[var(--amber)]">
                                  Please add a birthdate in{' '}
                                  <strong>My Account</strong> once so age
                                  auto-computes on every enrollment.
                                </p>
                              )}
                            </>
                          );
                        })()}

                        <div className="mt-3 space-y-3 border-t border-[var(--border)] pt-3">
                          <div>
                            <label
                              htmlFor="f2fCurrentLevel"
                              className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]"
                            >
                              Current Chess Level{' '}
                              <span className="text-[0.7rem] font-normal">
                                (update if changed)
                              </span>
                            </label>
                            <select
                              id="f2fCurrentLevel"
                              className="mca-input py-2 text-[0.86rem]"
                              value={f2fChessLevel}
                              onChange={(e) => setF2fChessLevel(e.target.value)}
                              required
                            >
                              {CHESS_LEVEL_OPTIONS.map((lvl) => (
                                <option key={lvl} value={lvl}>
                                  {lvl}
                                </option>
                              ))}
                            </select>
                          </div>
                          <StudentRatingsFields
                            idPrefix="enrollF2f"
                            values={f2fRatings}
                            onChange={setF2fRatings}
                            subtitle="(optional · update if applicable)"
                            compact
                          />
                          {!currentStudent.facebookUrl?.trim() && (
                            <div>
                              <label
                                htmlFor="f2fFacebookUrl"
                                className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]"
                              >
                                Facebook Account / Profile Link{' '}
                                <span className="text-[0.68rem] font-normal text-[var(--gold-light)]">
                                  (Required for GC)
                                </span>
                              </label>
                              <input
                                id="f2fFacebookUrl"
                                type="text"
                                className="mca-input py-2 text-[0.86rem]"
                                required
                                placeholder="facebook.com/yourprofile or Messenger name"
                                value={f2fFacebookUrl}
                                onChange={(e) => setF2fFacebookUrl(e.target.value)}
                              />
                              <p className="mb-0 mt-1 text-[0.68rem] text-[var(--text-muted)]">
                                Needed to add you to the class group chat for
                                further announcements.
                              </p>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="mb-4 rounded-xl border border-dashed border-[var(--border-gold)] bg-[var(--bg-alt)] p-4 text-center">
                    <p className="m-0 text-[0.84rem] font-semibold text-[var(--text)]">
                      One account for you or multiple children.
                    </p>
                    <p className="mb-0 mt-1 text-[0.78rem] text-[var(--text-muted)]">
                      Sign in or create an account once — add each child under
                      My Account so their details auto-fill and each enrollment
                      stays separated.
                    </p>
                  </div>
                )}
                {/* Payment mode selected cleanly inside the payment box below */}
                <div className="mb-4">
                  <label
                    htmlFor="f2fNotes"
                    className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                  >
                    Notes (Optional)
                  </label>
                  <textarea
                    id="f2fNotes"
                    rows={3}
                    className="mca-input"
                    placeholder="Any questions or schedule notes..."
                    value={f2fNotes}
                    onChange={(e) => setF2fNotes(e.target.value)}
                  />
                </div>

                {/* Returning Tutee Perk & Promo Code Box (Face-to-Face) */}
                <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3.5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[0.76rem] font-bold uppercase tracking-[0.06em] text-[var(--gold-light)]">
                      <Tag className="h-3.5 w-3.5" />
                      Returning Tutee / Promo Code
                    </span>
                    {f2fDiscountPhp > 0 ? (
                      <span className="text-[0.76rem] font-extrabold text-[var(--green)]">
                        -₱{f2fDiscountPhp.toLocaleString()} applied
                      </span>
                    ) : (
                      <span className="text-[0.74rem] font-bold text-[var(--text-muted)]">
                        New Student Rate
                      </span>
                    )}
                  </div>

                  {isF2FReturningAuto && (
                    <div className="mb-2.5 flex items-center gap-2 rounded-lg border border-[rgba(52,211,153,0.35)] bg-[rgba(52,211,153,0.1)] px-3 py-2 text-[0.78rem]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--green)]" />
                      <span>
                        <strong className="text-[var(--green)]">
                          Verified Returning Tutee Perk Active!
                        </strong>{' '}
                        -₱{f2fDiscountPhp.toLocaleString()} discount is
                        automatically applied for{' '}
                        <strong>{activeF2FLearner?.fullName || 'this student'}</strong>.
                      </span>
                    </div>
                  )}

                  {isF2FVoucherValid && appliedF2FVoucher ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[rgba(52,211,153,0.35)] bg-[rgba(52,211,153,0.1)] px-3 py-2 text-[0.8rem]">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--green)]" />
                        <div>
                          <strong className="text-[var(--text)]">
                            {appliedF2FVoucher.code}
                          </strong>
                          <span className="ml-1.5 text-[var(--text-muted)]">
                            ({appliedF2FVoucher.label})
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedF2FVoucher(null);
                          setF2fPromoInput('');
                          setF2fPromoError('');
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[0.72rem] font-bold text-[var(--text-muted)] hover:text-[var(--red)]"
                      >
                        <X className="h-3 w-3" /> Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        className="mca-input flex-1 uppercase"
                        placeholder={
                          isF2FReturningAuto
                            ? 'Optional extra voucher code'
                            : 'Enter unique code from Coach (optional)'
                        }
                        value={f2fPromoInput}
                        onChange={(e) => {
                          setF2fPromoInput(e.target.value.toUpperCase());
                          if (f2fPromoError) setF2fPromoError('');
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleApplyF2FVoucher}
                        className="mca-btn-secondary shrink-0 cursor-pointer rounded-[10px] px-4 py-2 text-[0.8rem] font-bold"
                      >
                        Apply
                      </button>
                    </div>
                  )}

                  {f2fPromoError && (
                    <p className="mb-0 mt-1.5 text-[0.75rem] font-semibold text-[var(--red)]">
                      {f2fPromoError}
                    </p>
                  )}

                  <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border)] pt-2 text-[0.82rem]">
                    <span className="text-[var(--text-muted)]">
                      Total Due ({selectedF2FCls?.rateSub || 'Batch Rate'})
                    </span>
                    {f2fBasePhp !== null && f2fFinalPhp !== null ? (
                      <span>
                        {f2fDiscountPhp > 0 && (
                          <s className="mr-2 text-[var(--text-muted)]">
                            ₱{f2fBasePhp.toLocaleString()}
                          </s>
                        )}
                        <strong className="text-[0.98rem] text-[var(--gold-light)]">
                          ₱{f2fFinalPhp.toLocaleString()}
                        </strong>
                      </span>
                    ) : (
                      <strong className="text-[0.98rem] text-[var(--gold-light)]">
                        {selectedF2FCls?.rate || 'TBA'}
                      </strong>
                    )}
                  </div>
                </div>

                {renderInlinePaymentCard(
                  f2fPaymentMode,
                  setF2fPaymentMode,
                  f2fPaymentRef,
                  setF2fPaymentRef,
                  'f2f',
                  'f2fPaymentRef',
                  f2fFinalPhp
                )}

                {!currentStudent ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onNavigate?.('student')}
                      className="mca-btn-primary w-full cursor-pointer rounded-[10px] px-4 py-3 text-[0.9rem] font-bold transition hover:-translate-y-px hover:brightness-105"
                    >
                      Sign In / Create Account to Enroll
                    </button>
                    <p className="mb-0 mt-2 text-center text-[0.76rem] text-[var(--text-muted)]">
                      Please sign in or create an account before submitting your
                      enrollment so you can track your schedule and status.
                    </p>
                  </>
                ) : (
                  <>
                    <button
                      type="submit"
                      disabled={!activeF2FLearner || !hasEnabledPayment}
                      className={`mca-btn-primary w-full rounded-[10px] px-4 py-3 text-[0.9rem] font-bold transition ${
                        !activeF2FLearner || !hasEnabledPayment
                          ? 'cursor-not-allowed opacity-60'
                          : 'cursor-pointer hover:-translate-y-px hover:brightness-105'
                      }`}
                    >
                      {!hasEnabledPayment
                        ? 'Payment Methods Temporarily Unavailable'
                        : !activeF2FLearner
                          ? 'Add a Child in My Account First'
                          : 'Pay & Submit Enrollment'}
                    </button>
                    <p className="mb-0 mt-2 text-center text-[0.76rem] text-[var(--text-muted)]">
                      Saved automatically to your{' '}
                      <strong className="text-[var(--gold-light)]">
                        My Account
                      </strong>{' '}
                      transaction history.
                    </p>
                  </>
                )}

                <ActionLinksFeedback
                  actionLinks={f2fActionLinks}
                  message={f2fErrorMsg}
                  isError={Boolean(f2fErrorMsg)}
                />
              </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Time Slot Picker Pop-up Modal */}
      {timeModalDateStr && (() => {
        const [mY, mM, mD] = timeModalDateStr.split('-').map(Number);
        const modalDateLabel = new Date(mY, mM - 1, mD).toLocaleDateString(
          undefined,
          {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }
        );
        const modalSlots = getOnlineSlotsForDate(
          timeModalDateStr,
          onlineSlots,
          extraSlotsByDate
        );
        const takenForModal = bookedMap[timeModalDateStr] || [];
        const isModalSlotPassed = (slot: OnlineSlot) =>
          isOnlineSlotPassedForDate(
            timeModalDateStr,
            slot,
            todayManilaStr,
            nowManilaMinutes
          );
        const openCount = modalSlots.filter(
          (slot) => !takenForModal.includes(slot.id) && !isModalSlotPassed(slot)
        ).length;
        const allSlotsPassedForModal =
          modalSlots.length > 0 && modalSlots.every(isModalSlotPassed);
        const currentSlotIdsForDay = (selectedSessions[timeModalDateStr] || [])
          .filter((id) => {
            if (takenForModal.includes(id)) return false;
            const slotObj = modalSlots.find((s) => s.id === id);
            return Boolean(slotObj && !isModalSlotPassed(slotObj));
          })
          .slice(0, 2);
        const currentSlotObjs = currentSlotIdsForDay
          .map((id) => modalSlots.find((s) => s.id === id))
          .filter((s): s is OnlineSlot => Boolean(s))
          .sort((a, b) => a.hour * 60 + a.min - (b.hour * 60 + b.min));
        const atDailyLimit = currentSlotIdsForDay.length >= 2;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={`Choose 1 to 2 time slots for ${modalDateLabel}`}
            onClick={closeTimeModal}
          >
            <div
              className="mca-card-shadow relative w-full max-w-[600px] rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-start justify-between gap-3 border-b border-[var(--border)] pb-2.5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[var(--gold-light)]">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Select 1–2 Hours for this Day
                  </span>
                  <h3 className="m-0 mt-0.5 text-[1.1rem] font-extrabold text-[var(--text)]">
                    {modalDateLabel}
                  </h3>
                  <p className="mb-0 mt-0.5 text-[0.74rem] text-[var(--text-muted)]">
                    {openCount} of {modalSlots.length} slots open ·{' '}
                    <strong className="text-[var(--gold-light)]">
                      {currentSlotObjs.length}/2 hrs picked today
                    </strong>{' '}
                    · Zoom &amp; Lichess / Chess.com
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeTimeModal}
                  aria-label="Close time slot popup"
                  className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-lg border border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] transition hover:border-[var(--border-gold)] hover:text-[var(--gold-light)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {allSlotsPassedForModal && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[rgba(248,113,113,0.4)] bg-[rgba(248,113,113,0.1)] px-3 py-2 text-[0.76rem]">
                  <span className="font-semibold text-[var(--text)]">
                    All booking times for today have passed.
                  </span>
                  {firstOpenDateStr && firstOpenDateStr !== timeModalDateStr && (
                    <button
                      type="button"
                      onClick={() => {
                        setFocusedDateStr(firstOpenDateStr);
                        setTimeModalDateStr(firstOpenDateStr);
                      }}
                      className="mca-btn-primary cursor-pointer rounded-md px-2.5 py-1 text-[0.72rem] font-bold"
                    >
                      Next Open Day →
                    </button>
                  )}
                </div>
              )}

              {/* Status bar if date already has 1 or 2 slots */}
              {currentSlotObjs.length > 0 && (
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-gold)] bg-[rgba(212,175,55,0.12)] px-3 py-2 text-[0.75rem]">
                  <div className="min-w-0 flex-1">
                    <span className="text-[var(--text-muted)]">Picked: </span>
                    <strong className="text-[var(--gold-light)]">
                      {currentSlotObjs
                        .map((s) => `${s.startPht} – ${s.endPht} PHT`)
                        .join(' & ')}
                    </strong>
                    {atDailyLimit && (
                      <span className="mt-0.5 block text-[0.69rem] text-[var(--text-muted)]">
                        Max 2 hours per day reached — tap a picked slot below to swap.
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSessions((prev) => {
                        const next = { ...prev };
                        delete next[timeModalDateStr];
                        return next;
                      });
                    }}
                    className="shrink-0 cursor-pointer text-[0.72rem] font-bold text-[var(--red)] hover:underline"
                  >
                    Clear Day
                  </button>
                </div>
              )}

              {modalSlots.length === 0 ? (
                <p className="m-0 py-4 text-center text-[0.84rem] text-[var(--text-muted)]">
                  No time slots configured yet.
                </p>
              ) : (
                <div className="grid max-h-[50vh] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {modalSlots.map((slot) => {
                    const isPassed = isModalSlotPassed(slot);
                    const isBooked = takenForModal.includes(slot.id);
                    const isUnavailable = isPassed || isBooked;
                    const isSelected =
                      !isUnavailable && currentSlotIdsForDay.includes(slot.id);
                    const isBlockedByDailyCap =
                      !isUnavailable && !isSelected && atDailyLimit;
                    const localSlotStr = getLocalSlotRange(
                      timeModalDateStr,
                      slot,
                      selectedTz
                    );

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={isUnavailable || isBlockedByDailyCap}
                        onClick={() => {
                          setSelectedSessions((prev) => {
                            const existing = (prev[timeModalDateStr] || []).filter(
                              (id) => {
                                if (takenForModal.includes(id)) return false;
                                const sObj = modalSlots.find((s) => s.id === id);
                                return Boolean(sObj && !isModalSlotPassed(sObj));
                              }
                            );
                            if (existing.includes(slot.id)) {
                              const remaining = existing.filter((id) => id !== slot.id);
                              if (remaining.length === 0) {
                                const next = { ...prev };
                                delete next[timeModalDateStr];
                                return next;
                              }
                              return {
                                ...prev,
                                [timeModalDateStr]: remaining,
                              };
                            }
                            if (existing.length >= 2) {
                              return prev;
                            }
                            const updated = [...existing, slot.id].sort((idA, idB) => {
                              const sA = modalSlots.find((s) => s.id === idA);
                              const sB = modalSlots.find((s) => s.id === idB);
                              const mA = sA ? sA.hour * 60 + sA.min : 9999;
                              const mB = sB ? sB.hour * 60 + sB.min : 9999;
                              return mA - mB;
                            });
                            return {
                              ...prev,
                              [timeModalDateStr]: updated,
                            };
                          });
                        }}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition ${
                          isSelected
                            ? 'border-[var(--gold-light)] bg-[rgba(212,175,55,0.2)] font-bold'
                            : 'border-[var(--border)] bg-[var(--bg-alt)]'
                        } ${
                          isUnavailable || isBlockedByDailyCap
                            ? 'cursor-not-allowed opacity-45'
                            : 'cursor-pointer hover:border-[var(--gold-light)] hover:bg-[var(--surface)]'
                        }`}
                      >
                        <div className="min-w-0 flex-1 pr-1">
                          <strong className="block text-[0.82rem] leading-tight text-[var(--gold-light)]">
                            {slot.startPht} – {slot.endPht}
                          </strong>
                          <span className="mt-0.5 block whitespace-normal break-words text-[0.72rem] leading-snug text-[var(--text-muted)]">
                            {clocks.tzAbbr || 'Local'}: {localSlotStr}
                          </span>
                        </div>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[0.66rem] font-bold ${
                            isSelected
                              ? 'bg-[var(--gold-light)] text-[var(--bg)]'
                              : isPassed
                                ? 'bg-[var(--surface)] text-[var(--text-muted)]'
                                : isBooked
                                  ? 'bg-[rgba(239,68,68,0.15)] text-[var(--red)]'
                                  : isBlockedByDailyCap
                                    ? 'bg-[var(--surface)] text-[var(--text-muted)]'
                                    : 'bg-[rgba(34,197,94,0.15)] text-[var(--green)]'
                          }`}
                        >
                          {isSelected
                            ? '✓ Picked'
                            : isPassed
                              ? 'Passed'
                              : isBooked
                                ? 'Booked'
                                : isBlockedByDailyCap
                                  ? 'Max 2/day'
                                  : 'Select'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
                <span className="text-[0.74rem] text-[var(--text-muted)]">
                  Pick 1 slot (1 hr) or 2 slots (2 hrs) for this date.
                </span>
                <button
                  type="button"
                  onClick={closeTimeModal}
                  className="mca-btn-primary shrink-0 cursor-pointer rounded-lg px-4 py-2 text-[0.82rem] font-bold"
                >
                  {currentSlotObjs.length > 0
                    ? `Done (${currentSlotObjs.length} ${currentSlotObjs.length === 1 ? 'hr' : 'hrs'})`
                    : 'Close'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
};
