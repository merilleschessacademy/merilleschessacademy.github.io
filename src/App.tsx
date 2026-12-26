import { useCallback, useEffect, useState } from 'react';
import type {
  AccountType,
  AdminAuth,
  BookedMap,
  EnrolleeAccount,
  InquiryStatus,
  LinkedStudentProfile,
  RouteId,
  SiteData,
  StudentChessRatings,
  StudentInquiry,
  StudentTransaction,
  ThemeMode,
  TransactionStatus,
  VoucherCode,
} from './types';
import {
  AUTH_KEY,
  BOOKINGS_KEY,
  DATA_KEY,
  DEFAULT_ABOUT_COACH_PHOTO_PATH,
  DEFAULT_ADMIN_AUTH,
  DEFAULT_F2F_MAX_SLOTS,
  DEFAULT_HOME_PHOTO_PATH,
  DEFAULT_LOGO_PATH,
  DEFAULT_VOUCHERS,
  ENROLLEES_KEY,
  ENROLLEE_SESSION_KEY,
  INQUIRIES_KEY,
  ROUTES,
  SESSION_KEY,
  THEME_KEY,
  TRANSACTIONS_KEY,
  VOUCHERS_KEY,
  cleanStudentRatings,
  dehydrateSiteDataForStorage,
  getEmbeddedStateBundle,
  hydrateSiteDataAssets,
  inferF2FTrackFromTransaction,
  inferOnlineSlotsFromTransaction,
  loadInitialSiteData,
  normalizeChessLevel,
  resolveEmbeddedAssetUrl,
} from './data/defaultSiteData';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ProgramsPage } from './components/ProgramsPage';
import { ElitePage } from './components/ElitePage';
import { BookOnlinePage } from './components/BookOnlinePage';
import { AboutPage } from './components/AboutPage';
import { GalleryPage } from './components/GalleryPage';
import { MerchPage } from './components/MerchPage';
import { ContactPage } from './components/ContactPage';
import { StudentPortalPage } from './components/StudentPortalPage';
import { AdminPage } from './components/AdminPage';

function getRouteFromHash(): RouteId {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return (ROUTES as string[]).includes(raw) ? (raw as RouteId) : 'home';
}

function hydrateEmbeddedStateIfPresent(): void {
  try {
    const bundle = getEmbeddedStateBundle();
    if (!bundle) return;
    const embeddedStamp = bundle.exportedAt || '';
    const lastHydrated = localStorage.getItem('mca_embedded_hydrated_at') || '';
    const hasData = Boolean(localStorage.getItem(DATA_KEY));

    if (!hasData || (embeddedStamp && embeddedStamp !== lastHydrated)) {
      if (bundle.siteData) {
        try {
          localStorage.setItem(
            DATA_KEY,
            JSON.stringify(dehydrateSiteDataForStorage(bundle.siteData))
          );
        } catch {
          // If embedded state exceeds localStorage quota, remove stale DATA_KEY
          // so loadInitialSiteData reads directly from the embedded bundle.
          localStorage.removeItem(DATA_KEY);
        }
      }
      if (bundle.bookedMap) {
        localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bundle.bookedMap));
      }
      if (bundle.adminAuth) {
        localStorage.setItem(AUTH_KEY, JSON.stringify(bundle.adminAuth));
      }
      if (bundle.enrollees) {
        localStorage.setItem(ENROLLEES_KEY, JSON.stringify(bundle.enrollees));
      }
      if (bundle.transactions) {
        localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(bundle.transactions));
      }
      if (bundle.inquiries) {
        localStorage.setItem(INQUIRIES_KEY, JSON.stringify(bundle.inquiries));
      }
      if (bundle.vouchers) {
        localStorage.setItem(VOUCHERS_KEY, JSON.stringify(bundle.vouchers));
      }
      if (bundle.theme) {
        localStorage.setItem(THEME_KEY, bundle.theme);
      }
      if (embeddedStamp) {
        localStorage.setItem('mca_embedded_hydrated_at', embeddedStamp);
      }
    }
  } catch {
    // Ignore storage errors
  }
}

export default function App() {
  hydrateEmbeddedStateIfPresent();
  const [siteData, setSiteData] = useState<SiteData>(() =>
    loadInitialSiteData()
  );
  const [bookedMap, setBookedMap] = useState<BookedMap>(() => {
    try {
      return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '{}') as BookedMap;
    } catch {
      return {};
    }
  });
  const [adminAuth, setAdminAuth] = useState<AdminAuth>(() => {
    try {
      const saved = localStorage.getItem(AUTH_KEY);
      if (saved) return JSON.parse(saved) as AdminAuth;
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_ADMIN_AUTH;
  });
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [enrollees, setEnrollees] = useState<EnrolleeAccount[]>(() => {
    try {
      const saved = localStorage.getItem(ENROLLEES_KEY);
      if (saved) return JSON.parse(saved) as EnrolleeAccount[];
    } catch {
      // Fallback to empty
    }
    return [];
  });
  const [currentStudentId, setCurrentStudentId] = useState<string | null>(
    () => {
      try {
        return sessionStorage.getItem(ENROLLEE_SESSION_KEY);
      } catch {
        return null;
      }
    }
  );
  const [transactions, setTransactions] = useState<StudentTransaction[]>(() => {
    try {
      const saved = localStorage.getItem(TRANSACTIONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StudentTransaction[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to empty
    }
    return [];
  });
  const [inquiries, setInquiries] = useState<StudentInquiry[]>(() => {
    try {
      const saved = localStorage.getItem(INQUIRIES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StudentInquiry[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to empty
    }
    return [];
  });
  const [vouchers, setVouchers] = useState<VoucherCode[]>(() => {
    try {
      const saved = localStorage.getItem(VOUCHERS_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved) as VoucherCode[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_VOUCHERS;
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'royal') return saved;
    } catch {
      // Fallback to royal
    }
    return 'royal';
  });
  const [currentRoute, setCurrentRoute] = useState<RouteId>(() =>
    getRouteFromHash()
  );
  const [enrollPreset, setEnrollPreset] = useState<{
    tab: 'online' | 'f2f';
    track?: 'beginner' | 'advanced' | 'elite';
    nonce: number;
  } | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentRoute(getRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = useCallback((route: RouteId) => {
    setCurrentRoute(route);
    window.location.hash = `#/${route}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleEnrollSelect = useCallback(
    (tab: 'online' | 'f2f', track?: 'beginner' | 'advanced' | 'elite') => {
      setEnrollPreset({ tab, track, nonce: Date.now() });
      handleNavigate('book-online');
    },
    [handleNavigate]
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'royal' ? 'light' : 'royal'));
  }, []);

  const handleUpdateSiteData = useCallback((next: SiteData) => {
    setSiteData(hydrateSiteDataAssets(next));
    try {
      localStorage.setItem(
        DATA_KEY,
        JSON.stringify(dehydrateSiteDataForStorage(next))
      );
    } catch {
      // Storage limit reached — user can export standalone HTML
    }
  }, []);

  const handleBookSlot = useCallback((dateStr: string, slotId: string) => {
    setBookedMap((prev) => {
      const current = prev[dateStr] || [];
      if (current.includes(slotId)) return prev;
      const next: BookedMap = { ...prev, [dateStr]: [...current, slotId] };
      try {
        localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleBookMultipleSlots = useCallback(
    (bookings: { dateStr: string; slotId: string }[]) => {
      setBookedMap((prev) => {
        let changed = false;
        const next: BookedMap = { ...prev };
        for (const b of bookings) {
          const current = next[b.dateStr] || [];
          if (!current.includes(b.slotId)) {
            next[b.dateStr] = [...current, b.slotId];
            changed = true;
          }
        }
        if (!changed) return prev;
        try {
          localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    []
  );

  const handleClearBookings = useCallback(() => {
    setBookedMap({});
    try {
      localStorage.removeItem(BOOKINGS_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleRemoveBookedSlot = useCallback(
    (dateStr: string, slotId: string) => {
      setBookedMap((prev) => {
        const current = prev[dateStr] || [];
        if (!current.includes(slotId)) return prev;
        const remaining = current.filter((id) => id !== slotId);
        const next: BookedMap = { ...prev };
        if (remaining.length === 0) {
          delete next[dateStr];
        } else {
          next[dateStr] = remaining;
        }
        try {
          localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    []
  );

  const adjustF2FSlotCount = useCallback(
    (track: 'beginner' | 'advanced' | 'elite', delta: number) => {
      if (!delta) return;
      setSiteData((prev) => {
        const rawMax = Number(prev.f2fSchedule.maxSlotsPerTrack);
        const max =
          Number.isFinite(rawMax) && rawMax >= 1
            ? Math.floor(rawMax)
            : DEFAULT_F2F_MAX_SLOTS;
        const currentTaken = prev.f2fSchedule.trackSlotsTaken || {
          beginner: 0,
          advanced: 0,
          elite: 0,
        };
        const nextCount = Math.min(
          max,
          Math.max(0, (currentTaken[track] || 0) + delta)
        );
        if (nextCount === (currentTaken[track] || 0)) return prev;
        const nextData: SiteData = {
          ...prev,
          f2fSchedule: {
            ...prev.f2fSchedule,
            maxSlotsPerTrack: max,
            trackSlotsTaken: {
              beginner: currentTaken.beginner || 0,
              advanced: currentTaken.advanced || 0,
              elite: currentTaken.elite || 0,
              [track]: nextCount,
            },
          },
        };
        try {
          localStorage.setItem(
            DATA_KEY,
            JSON.stringify(dehydrateSiteDataForStorage(nextData))
          );
        } catch {
          // Ignore storage errors
        }
        return nextData;
      });
    },
    []
  );

  const handleIncrementF2FSlot = useCallback(
    (track: 'beginner' | 'advanced' | 'elite') => {
      adjustF2FSlotCount(track, 1);
    },
    [adjustF2FSlotCount]
  );

  // One-time startup reconciliation to clear any historical ghost/orphan slots left behind
  // when bookings were previously cancelled or deleted before slot-release tracking existed.
  useEffect(() => {
    try {
      const reconciledFlag = localStorage.getItem('mca_slots_reconciled_v1');
      if (reconciledFlag === 'true') return;

      const activeF2FCounts = { beginner: 0, advanced: 0, elite: 0 };
      const activeOnlineKeys = new Set<string>();

      for (const tx of transactions) {
        if (tx.status === 'Cancelled') continue;
        if (tx.type === 'f2f') {
          const track = inferF2FTrackFromTransaction(tx);
          if (track) activeF2FCounts[track] += 1;
        } else if (tx.type === 'online') {
          const slots = inferOnlineSlotsFromTransaction(
            tx,
            siteData.onlineSlots,
            siteData.extraSlotsByDate
          );
          for (const s of slots) {
            activeOnlineKeys.add(`${s.dateStr}|${s.slotId}`);
          }
        }
      }

      setSiteData((prev) => {
        const rawMax = Number(prev.f2fSchedule.maxSlotsPerTrack);
        const max =
          Number.isFinite(rawMax) && rawMax >= 1
            ? Math.floor(rawMax)
            : DEFAULT_F2F_MAX_SLOTS;
        const curTaken = prev.f2fSchedule.trackSlotsTaken || {
          beginner: 0,
          advanced: 0,
          elite: 0,
        };
        const reconciledTaken = {
          beginner: Math.min(max, activeF2FCounts.beginner),
          advanced: Math.min(max, activeF2FCounts.advanced),
          elite: Math.min(max, activeF2FCounts.elite),
        };
        if (
          curTaken.beginner === reconciledTaken.beginner &&
          curTaken.advanced === reconciledTaken.advanced &&
          curTaken.elite === reconciledTaken.elite
        ) {
          return prev;
        }
        const nextData: SiteData = {
          ...prev,
          f2fSchedule: {
            ...prev.f2fSchedule,
            maxSlotsPerTrack: max,
            trackSlotsTaken: reconciledTaken,
          },
        };
        try {
          localStorage.setItem(
            DATA_KEY,
            JSON.stringify(dehydrateSiteDataForStorage(nextData))
          );
        } catch {
          // Ignore storage errors
        }
        return nextData;
      });

      setBookedMap((prev) => {
        const next: BookedMap = {};
        let changed = false;
        for (const [dateStr, slotIds] of Object.entries(prev)) {
          const kept = (slotIds || []).filter((slotId) =>
            activeOnlineKeys.has(`${dateStr}|${slotId}`)
          );
          if (kept.length !== (slotIds || []).length) changed = true;
          if (kept.length > 0) next[dateStr] = kept;
        }
        for (const key of activeOnlineKeys) {
          const [d, s] = key.split('|');
          if (!next[d]) next[d] = [];
          if (!next[d].includes(s)) {
            next[d].push(s);
            changed = true;
          }
        }
        if (!changed) return prev;
        try {
          localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });

      localStorage.setItem('mca_slots_reconciled_v1', 'true');
    } catch {
      // Ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = useCallback(
    (email: string, pass: string) => {
      if (
        email.toLowerCase() === adminAuth.email.toLowerCase() &&
        pass === adminAuth.pass
      ) {
        setIsAdmin(true);
        try {
          sessionStorage.setItem(SESSION_KEY, 'true');
        } catch {
          // Ignore storage errors
        }
        return true;
      }
      return false;
    },
    [adminAuth]
  );

  const handleLogout = useCallback(() => {
    setIsAdmin(false);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleUpdateAuth = useCallback((next: AdminAuth) => {
    setAdminAuth(next);
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleStudentLogin = useCallback(
    (email: string, pass: string): { ok: boolean; error?: string } => {
      const found = enrollees.find(
        (acc) => acc.email.toLowerCase() === email.toLowerCase()
      );
      if (!found || found.pass !== pass) {
        return { ok: false, error: 'Invalid email or password.' };
      }
      setCurrentStudentId(found.id);
      try {
        sessionStorage.setItem(ENROLLEE_SESSION_KEY, found.id);
      } catch {
        // Ignore storage errors
      }
      return { ok: true };
    },
    [enrollees]
  );

  const handleStudentRegister = useCallback(
    (payload: {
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
    }): { ok: boolean; error?: string } => {
      const exists = enrollees.some(
        (acc) => acc.email.toLowerCase() === payload.email.toLowerCase()
      );
      if (exists) {
        return {
          ok: false,
          error: 'An account with this email already exists.',
        };
      }
      const cleanMobile = payload.mobile.replace(/\D/g, '');
      const cleanWa = payload.whatsapp.trim();
      if (!cleanMobile && !cleanWa) {
        return {
          ok: false,
          error:
            'Please provide a Local Mobile (PH) number, WhatsApp (International) number, or both.',
        };
      }
      const isParent = payload.accountType === 'parent';
      const cleanedRatings = cleanStudentRatings(payload);
      const nextAccount: EnrolleeAccount = {
        id: `stu-${Date.now()}`,
        accountType: payload.accountType,
        fullName: payload.fullName,
        email: payload.email,
        pass: payload.pass,
        mobile: cleanMobile,
        whatsapp: cleanWa,
        facebookUrl: (payload.facebookUrl || '').trim(),
        birthdate: isParent ? '' : payload.birthdate,
        level: isParent ? '' : normalizeChessLevel(payload.level),
        onlineRapid: isParent ? '' : cleanedRatings.onlineRapid,
        onlineBlitz: isParent ? '' : cleanedRatings.onlineBlitz,
        fideRating: isParent ? '' : cleanedRatings.fideRating,
        ncfpRating: isParent ? '' : cleanedRatings.ncfpRating,
        isReturningTutee: false,
        students: [],
        createdAt: new Date().toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      };
      const nextList = [...enrollees, nextAccount];
      setEnrollees(nextList);
      setCurrentStudentId(nextAccount.id);
      try {
        localStorage.setItem(ENROLLEES_KEY, JSON.stringify(nextList));
        sessionStorage.setItem(ENROLLEE_SESSION_KEY, nextAccount.id);
      } catch {
        // Ignore storage errors
      }
      return { ok: true };
    },
    [enrollees]
  );

  const handleUpdateStudentProfile = useCallback(
    (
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
    ): { ok: boolean; error?: string } => {
      const cleanName = patch.fullName.trim();
      if (!cleanName) {
        return { ok: false, error: 'Name is required.' };
      }
      const cleanMobile = patch.mobile.replace(/\D/g, '');
      const cleanWa = patch.whatsapp.trim();
      if (!cleanMobile && !cleanWa) {
        return {
          ok: false,
          error:
            'Please provide a Local Mobile (PH) number, WhatsApp (International) number, or both.',
        };
      }
      const cleanedRatings = cleanStudentRatings(patch);
      setEnrollees((prev) => {
        const nextList = prev.map((acc) => {
          if (acc.id !== studentId) return acc;
          const isParent = acc.accountType === 'parent';
          return {
            ...acc,
            fullName: cleanName,
            mobile: cleanMobile,
            whatsapp: cleanWa,
            facebookUrl:
              patch.facebookUrl !== undefined
                ? patch.facebookUrl.trim()
                : acc.facebookUrl,
            birthdate: isParent ? '' : patch.birthdate.trim(),
            level: isParent ? '' : normalizeChessLevel(patch.level),
            onlineRapid: isParent ? '' : cleanedRatings.onlineRapid,
            onlineBlitz: isParent ? '' : cleanedRatings.onlineBlitz,
            fideRating: isParent ? '' : cleanedRatings.fideRating,
            ncfpRating: isParent ? '' : cleanedRatings.ncfpRating,
          };
        });
        try {
          localStorage.setItem(ENROLLEES_KEY, JSON.stringify(nextList));
        } catch {
          // Ignore storage errors
        }
        return nextList;
      });
      return { ok: true };
    },
    []
  );

  const handleAddChildProfile = useCallback(
    (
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
    ): { ok: boolean; error?: string } => {
      const cleanName = child.fullName.trim();
      if (!cleanName) {
        return { ok: false, error: 'Child / student name is required.' };
      }
      if (!child.birthdate.trim()) {
        return { ok: false, error: 'Birthdate is required.' };
      }
      const cleanedRatings = cleanStudentRatings(child);
      const newChild: LinkedStudentProfile = {
        id: `kid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fullName: cleanName,
        birthdate: child.birthdate.trim(),
        level: normalizeChessLevel(child.level),
        ...cleanedRatings,
        isReturningTutee: false,
        createdAt: new Date().toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      };
      setEnrollees((prev) => {
        const nextList = prev.map((acc) =>
          acc.id === accountId
            ? { ...acc, students: [...(acc.students || []), newChild] }
            : acc
        );
        try {
          localStorage.setItem(ENROLLEES_KEY, JSON.stringify(nextList));
        } catch {
          // Ignore storage errors
        }
        return nextList;
      });
      return { ok: true };
    },
    []
  );

  const handleUpdateChildProfile = useCallback(
    (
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
    ): { ok: boolean; error?: string } => {
      const cleanName = patch.fullName.trim();
      if (!cleanName) {
        return { ok: false, error: 'Child / student name is required.' };
      }
      if (!patch.birthdate.trim()) {
        return { ok: false, error: 'Birthdate is required.' };
      }
      const cleanedRatings = cleanStudentRatings(patch);
      setEnrollees((prev) => {
        const nextList = prev.map((acc) =>
          acc.id === accountId
            ? {
                ...acc,
                students: (acc.students || []).map((kid) =>
                  kid.id === childId
                    ? {
                        ...kid,
                        fullName: cleanName,
                        birthdate: patch.birthdate.trim(),
                        level: normalizeChessLevel(patch.level),
                        ...cleanedRatings,
                      }
                    : kid
                ),
              }
            : acc
        );
        try {
          localStorage.setItem(ENROLLEES_KEY, JSON.stringify(nextList));
        } catch {
          // Ignore storage errors
        }
        return nextList;
      });
      return { ok: true };
    },
    []
  );

  const handleDeleteChildProfile = useCallback(
    (accountId: string, childId: string) => {
      setEnrollees((prev) => {
        const nextList = prev.map((acc) =>
          acc.id === accountId
            ? {
                ...acc,
                students: (acc.students || []).filter(
                  (kid) => kid.id !== childId
                ),
              }
            : acc
        );
        try {
          localStorage.setItem(ENROLLEES_KEY, JSON.stringify(nextList));
        } catch {
          // Ignore storage errors
        }
        return nextList;
      });
    },
    []
  );

  const handleUpdateLearnerLevel = useCallback(
    (
      accountId: string,
      learnerId: string,
      level: string,
      ratings?: StudentChessRatings
    ) => {
      const cleanLevel = normalizeChessLevel(level);
      const cleanedRatings = ratings ? cleanStudentRatings(ratings) : null;
      setEnrollees((prev) => {
        const nextList = prev.map((acc) => {
          if (acc.id !== accountId) return acc;
          if (learnerId === accountId && acc.accountType !== 'parent') {
            return {
              ...acc,
              level: cleanLevel,
              ...(cleanedRatings || {}),
            };
          }
          return {
            ...acc,
            students: (acc.students || []).map((kid) =>
              kid.id === learnerId
                ? { ...kid, level: cleanLevel, ...(cleanedRatings || {}) }
                : kid
            ),
          };
        });
        try {
          localStorage.setItem(ENROLLEES_KEY, JSON.stringify(nextList));
        } catch {
          // Ignore storage errors
        }
        return nextList;
      });
    },
    []
  );

  const handleSaveStudentFacebookUrl = useCallback(
    (accountId: string, facebookUrl: string) => {
      const cleanFb = facebookUrl.trim();
      setEnrollees((prev) => {
        const nextList = prev.map((acc) =>
          acc.id === accountId ? { ...acc, facebookUrl: cleanFb } : acc
        );
        try {
          localStorage.setItem(ENROLLEES_KEY, JSON.stringify(nextList));
        } catch {
          // Ignore storage errors
        }
        return nextList;
      });
    },
    []
  );

  const handleStudentLogout = useCallback(() => {
    setCurrentStudentId(null);
    try {
      sessionStorage.removeItem(ENROLLEE_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleAddTransaction = useCallback(
    (payload: Omit<StudentTransaction, 'id' | 'status' | 'createdAt'>) => {
      const nextTx: StudentTransaction = {
        ...payload,
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        status: payload.type === 'merch' ? 'Order Placed' : 'Pending',
        createdAt: new Date().toISOString(),
      };
      setTransactions((prev) => {
        const nextList = [nextTx, ...prev];
        try {
          localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(nextList));
        } catch {
          // Ignore storage errors
        }
        return nextList;
      });
    },
    []
  );

  const releaseOnlineSlotsIfUnused = useCallback(
    (
      slotsToRelease: Array<{ dateStr: string; slotId: string }>,
      remainingTxs: StudentTransaction[]
    ) => {
      if (slotsToRelease.length === 0) return;
      const stillBookedKeys = new Set<string>();
      for (const tx of remainingTxs) {
        if (tx.type !== 'online' || tx.status === 'Cancelled') continue;
        const txSlots = inferOnlineSlotsFromTransaction(
          tx,
          siteData.onlineSlots,
          siteData.extraSlotsByDate
        );
        for (const s of txSlots) {
          stillBookedKeys.add(`${s.dateStr}|${s.slotId}`);
        }
      }

      setBookedMap((prev) => {
        let changed = false;
        const next: BookedMap = { ...prev };
        for (const { dateStr, slotId } of slotsToRelease) {
          if (stillBookedKeys.has(`${dateStr}|${slotId}`)) continue;
          const current = next[dateStr];
          if (!current || !current.includes(slotId)) continue;
          const filtered = current.filter((id) => id !== slotId);
          if (filtered.length === 0) {
            delete next[dateStr];
          } else {
            next[dateStr] = filtered;
          }
          changed = true;
        }
        if (!changed) return prev;
        try {
          localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    [siteData.onlineSlots, siteData.extraSlotsByDate]
  );

  const handleUpdateTransactionStatus = useCallback(
    (id: string, status: TransactionStatus) => {
      const targetTx = transactions.find((tx) => tx.id === id);
      const nextList = transactions.map((tx) =>
        tx.id === id ? { ...tx, status } : tx
      );
      setTransactions(nextList);
      try {
        localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }

      if (!targetTx) return;
      const wasCancelled = targetTx.status === 'Cancelled';
      const willBeCancelled = status === 'Cancelled';
      if (wasCancelled === willBeCancelled) return;

      if (targetTx.type === 'f2f') {
        const track = inferF2FTrackFromTransaction(targetTx);
        if (track) {
          adjustF2FSlotCount(track, willBeCancelled ? -1 : 1);
        }
      } else if (targetTx.type === 'online') {
        const txSlots = inferOnlineSlotsFromTransaction(
          targetTx,
          siteData.onlineSlots,
          siteData.extraSlotsByDate
        );
        if (willBeCancelled) {
          releaseOnlineSlotsIfUnused(txSlots, nextList);
        } else if (txSlots.length > 0) {
          handleBookMultipleSlots(txSlots);
        }
      }
    },
    [
      transactions,
      siteData.onlineSlots,
      siteData.extraSlotsByDate,
      adjustF2FSlotCount,
      releaseOnlineSlotsIfUnused,
      handleBookMultipleSlots,
    ]
  );

  const handleDeleteTransaction = useCallback(
    (id: string) => {
      const targetTx = transactions.find((tx) => tx.id === id);
      const nextList = transactions.filter((tx) => tx.id !== id);
      setTransactions(nextList);
      try {
        localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }

      if (!targetTx || targetTx.status === 'Cancelled') return;
      if (targetTx.type === 'f2f') {
        const track = inferF2FTrackFromTransaction(targetTx);
        if (track) {
          adjustF2FSlotCount(track, -1);
        }
      } else if (targetTx.type === 'online') {
        const txSlots = inferOnlineSlotsFromTransaction(
          targetTx,
          siteData.onlineSlots,
          siteData.extraSlotsByDate
        );
        releaseOnlineSlotsIfUnused(txSlots, nextList);
      }
    },
    [
      transactions,
      siteData.onlineSlots,
      siteData.extraSlotsByDate,
      adjustF2FSlotCount,
      releaseOnlineSlotsIfUnused,
    ]
  );

  const handleAddInquiry = useCallback(
    (payload: Omit<StudentInquiry, 'id' | 'status' | 'createdAt'>) => {
      const nextInq: StudentInquiry = {
        ...payload,
        id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        status: 'Pending',
        createdAt: new Date().toISOString(),
      };
      setInquiries((prev) => {
        const nextList = [nextInq, ...prev];
        try {
          localStorage.setItem(INQUIRIES_KEY, JSON.stringify(nextList));
        } catch {
          // Ignore storage errors
        }
        return nextList;
      });
    },
    []
  );

  const handleReplyInquiry = useCallback((id: string, replyText: string) => {
    setInquiries((prev) => {
      const nextList = prev.map((inq) =>
        inq.id === id
          ? {
              ...inq,
              adminReply: replyText.trim(),
              repliedAt: new Date().toISOString(),
              status: 'Replied' as InquiryStatus,
            }
          : inq
      );
      try {
        localStorage.setItem(INQUIRIES_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }
      return nextList;
    });
  }, []);

  const handleUpdateInquiryStatus = useCallback(
    (id: string, status: InquiryStatus) => {
      setInquiries((prev) => {
        const nextList = prev.map((inq) =>
          inq.id === id ? { ...inq, status } : inq
        );
        try {
          localStorage.setItem(INQUIRIES_KEY, JSON.stringify(nextList));
        } catch {
          // Ignore storage errors
        }
        return nextList;
      });
    },
    []
  );

  const handleDeleteInquiry = useCallback((id: string) => {
    setInquiries((prev) => {
      const nextList = prev.filter((inq) => inq.id !== id);
      try {
        localStorage.setItem(INQUIRIES_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }
      return nextList;
    });
  }, []);

  const handleAddVoucher = useCallback((voucher: VoucherCode) => {
    setVouchers((prev) => {
      const nextList = [voucher, ...prev];
      try {
        localStorage.setItem(VOUCHERS_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }
      return nextList;
    });
  }, []);

  const handleToggleVoucherActive = useCallback((id: string) => {
    setVouchers((prev) => {
      const nextList = prev.map((v) =>
        v.id === id ? { ...v, active: !v.active } : v
      );
      try {
        localStorage.setItem(VOUCHERS_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }
      return nextList;
    });
  }, []);

  const handleDeleteVoucher = useCallback((id: string) => {
    setVouchers((prev) => {
      const nextList = prev.filter((v) => v.id !== id);
      try {
        localStorage.setItem(VOUCHERS_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }
      return nextList;
    });
  }, []);

  const handleRedeemVoucher = useCallback((id: string) => {
    setVouchers((prev) => {
      const nextList = prev.map((v) => {
        if (v.id !== id || !v.active) return v;
        if (v.maxUses !== null && v.usedCount >= v.maxUses) return v;
        return { ...v, usedCount: v.usedCount + 1 };
      });
      try {
        localStorage.setItem(VOUCHERS_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }
      return nextList;
    });
  }, []);

  const handleToggleReturningTutee = useCallback((studentId: string) => {
    setEnrollees((prev) => {
      const nextList = prev.map((acc) =>
        acc.id === studentId && acc.accountType !== 'parent'
          ? { ...acc, isReturningTutee: !acc.isReturningTutee }
          : acc
      );
      try {
        localStorage.setItem(ENROLLEES_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }
      return nextList;
    });
  }, []);

  const handleToggleChildReturningTutee = useCallback(
    (accountId: string, childId: string) => {
      setEnrollees((prev) => {
        const nextList = prev.map((acc) =>
          acc.id === accountId
            ? {
                ...acc,
                students: (acc.students || []).map((kid) =>
                  kid.id === childId
                    ? { ...kid, isReturningTutee: !kid.isReturningTutee }
                    : kid
                ),
              }
            : acc
        );
        try {
          localStorage.setItem(ENROLLEES_KEY, JSON.stringify(nextList));
        } catch {
          // Ignore storage errors
        }
        return nextList;
      });
    },
    []
  );

  const handleDeleteEnrollee = useCallback((studentId: string) => {
    setEnrollees((prev) => {
      const nextList = prev.filter((acc) => acc.id !== studentId);
      try {
        localStorage.setItem(ENROLLEES_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }
      return nextList;
    });
    setCurrentStudentId((prevId) => (prevId === studentId ? null : prevId));
    try {
      if (sessionStorage.getItem(ENROLLEE_SESSION_KEY) === studentId) {
        sessionStorage.removeItem(ENROLLEE_SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const currentStudent =
    enrollees.find((acc) => acc.id === currentStudentId) || null;

  const logoSrc = resolveEmbeddedAssetUrl(
    siteData.assets.logoDataUrl || DEFAULT_LOGO_PATH
  );
  const homePhotoSrc = resolveEmbeddedAssetUrl(
    siteData.assets.homePhotoDataUrl ||
      siteData.assets.coachDataUrl ||
      DEFAULT_HOME_PHOTO_PATH
  );
  const aboutCoachPhotoSrc = resolveEmbeddedAssetUrl(
    siteData.assets.aboutCoachPhotoDataUrl ||
      siteData.assets.coachDataUrl ||
      DEFAULT_ABOUT_COACH_PHOTO_PATH
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        currentRoute={currentRoute}
        onNavigate={handleNavigate}
        logoSrc={logoSrc}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        isAdmin={isAdmin}
        onLogout={handleLogout}
        currentStudentName={currentStudent?.fullName || null}
      />

      <main className="flex-1">
        {currentRoute === 'home' && (
          <HomePage
            hero={siteData.hero}
            testimonials={siteData.testimonials}
            coachSrc={homePhotoSrc}
            photoPos={siteData.assets.homePhotoPos || 'top'}
            onNavigate={handleNavigate}
          />
        )}
        {currentRoute === 'programs' && (
          <ProgramsPage
            classes={siteData.classes}
            onlineSlots={siteData.onlineSlots}
            f2fSchedule={siteData.f2fSchedule}
            enrollmentAvailability={siteData.enrollmentAvailability}
            onNavigate={handleNavigate}
            onEnrollSelect={handleEnrollSelect}
          />
        )}
        {currentRoute === 'elite' && (
          <ElitePage
            title={siteData.eliteSectionTitle}
            subtitle={siteData.eliteSectionSubtitle}
            classes={siteData.classes}
            onlineSlots={siteData.onlineSlots}
            contact={siteData.contact}
            onNavigate={handleNavigate}
          />
        )}
        {currentRoute === 'book-online' && (
          <BookOnlinePage
            classes={siteData.classes}
            onlineSlots={siteData.onlineSlots}
            extraSlotsByDate={siteData.extraSlotsByDate}
            bookedMap={bookedMap}
            contact={siteData.contact}
            f2fSchedule={siteData.f2fSchedule}
            enrollmentAvailability={siteData.enrollmentAvailability}
            paymentSettings={siteData.paymentSettings}
            currentStudent={currentStudent}
            vouchers={vouchers}
            initialSelection={enrollPreset}
            onAddTransaction={handleAddTransaction}
            onBookSlot={handleBookSlot}
            onBookMultipleSlots={handleBookMultipleSlots}
            onIncrementF2FSlot={handleIncrementF2FSlot}
            onRedeemVoucher={handleRedeemVoucher}
            onUpdateLearnerLevel={handleUpdateLearnerLevel}
            onSaveFacebookUrl={handleSaveStudentFacebookUrl}
            onNavigate={handleNavigate}
          />
        )}
        {currentRoute === 'about' && (
          <AboutPage
            hero={siteData.hero}
            coachSrc={aboutCoachPhotoSrc}
            photoPos={siteData.assets.aboutCoachPhotoPos || 'top'}
            onNavigate={handleNavigate}
          />
        )}
        {currentRoute === 'gallery' && <GalleryPage items={siteData.gallery} />}
        {currentRoute === 'merch' && (
          <MerchPage
            items={siteData.merch}
            contact={siteData.contact}
            paymentSettings={siteData.paymentSettings}
            currentStudent={currentStudent}
            onAddTransaction={handleAddTransaction}
          />
        )}
        {currentRoute === 'contact' && (
          <ContactPage
            contact={siteData.contact}
            currentStudent={currentStudent}
            onAddInquiry={handleAddInquiry}
            onNavigate={handleNavigate}
          />
        )}
        {currentRoute === 'student' && (
          <StudentPortalPage
            currentStudent={currentStudent}
            classes={siteData.classes}
            bookedMap={bookedMap}
            transactions={transactions}
            inquiries={inquiries}
            onLogin={handleStudentLogin}
            onRegister={handleStudentRegister}
            onUpdateProfile={handleUpdateStudentProfile}
            onAddChild={handleAddChildProfile}
            onUpdateChild={handleUpdateChildProfile}
            onDeleteChild={handleDeleteChildProfile}
            onLogout={handleStudentLogout}
            onNavigate={handleNavigate}
          />
        )}
        {currentRoute === 'admin' && (
          <AdminPage
            siteData={siteData}
            bookedMap={bookedMap}
            transactions={transactions}
            inquiries={inquiries}
            enrollees={enrollees}
            vouchers={vouchers}
            adminAuth={adminAuth}
            isAdmin={isAdmin}
            logoSrc={logoSrc}
            homePhotoSrc={homePhotoSrc}
            aboutCoachPhotoSrc={aboutCoachPhotoSrc}
            onLogin={handleLogin}
            onLogout={handleLogout}
            onUpdateSiteData={handleUpdateSiteData}
            onUpdateAuth={handleUpdateAuth}
            onClearBookings={handleClearBookings}
            onRemoveBookedSlot={handleRemoveBookedSlot}
            onUpdateTransactionStatus={handleUpdateTransactionStatus}
            onDeleteTransaction={handleDeleteTransaction}
            onReplyInquiry={handleReplyInquiry}
            onUpdateInquiryStatus={handleUpdateInquiryStatus}
            onDeleteInquiry={handleDeleteInquiry}
            onAddVoucher={handleAddVoucher}
            onToggleVoucherActive={handleToggleVoucherActive}
            onDeleteVoucher={handleDeleteVoucher}
            onToggleReturningTutee={handleToggleReturningTutee}
            onToggleChildReturningTutee={handleToggleChildReturningTutee}
            onDeleteEnrollee={handleDeleteEnrollee}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <Footer
        contact={siteData.contact}
        logoSrc={logoSrc}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
