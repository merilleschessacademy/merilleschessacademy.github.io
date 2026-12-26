import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CalendarDays,
  Check,
  Copy,
  GripVertical,
  Image as ImageIcon,
  Images,
  LayoutDashboard,
  MessageSquare,
  MessageSquareQuote,
  PauseCircle,
  Phone,
  PlayCircle,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  TicketPercent,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import type {
  AchievementScope,
  AdminAuth,
  BookedMap,
  ClassProgram,
  CoachAchievementGroup,
  CoachRatings,
  EnrolleeAccount,
  EnrollmentAvailability,
  F2FRatePreset,
  F2FScheduleData,
  F2FSessionMode,
  GalleryItem,
  InquiryStatus,
  MerchItem,
  MerchStatus,
  OnlineSlot,
  PaymentSettingsData,
  PhotoPosition,
  Placement,
  RouteId,
  SiteData,
  StudentInquiry,
  StudentTransaction,
  Testimonial,
  TransactionStatus,
  TransactionType,
  VoucherCode,
  VoucherDiscountType,
  VoucherScope,
} from '../types';
import {
  COACH_ACHIEVEMENT_GROUPS,
  DEFAULT_ABOUT_COACH_PHOTO_PATH,
  DEFAULT_COACH_RATINGS,
  DEFAULT_DATA,
  DEFAULT_ENROLLMENT_AVAILABILITY,
  DEFAULT_F2F_MAX_SLOTS,
  DEFAULT_F2F_PRESETS,
  DEFAULT_GCASH_QR_PATH,
  DEFAULT_HOME_PHOTO_PATH,
  DEFAULT_LOGO_PATH,
  ENROLLMENT_STATUSES,
  FALLBACK_COACH_SVG,
  FALLBACK_LOGO_SVG,
  GALLERY_CATEGORY_DEFAULT_PHOTOS,
  GALLERY_CATEGORY_DETAILS,
  MERCH_ORDER_STATUSES,
  type EmbeddedStateBundle,
  cloneData,
  compressImageFile,
  computeAgeFromBirthdate,
  dehydrateSiteDataForStorage,
  formatBirthdateDisplay,
  formatOnlineDaysLabel,
  formatStudentRatingsSummary,
  formatTime24To12Pht,
  formatTransactionDate,
  generateUniqueVoucherCode,
  getEmbeddedAssetsMap,
  getF2FTrackSlotInfo,
  getTodayManilaStr,
  getTransactionStatusClasses,
  getTransactionStatusOptions,
  getTransactionTypeLabel,
  getVoucherScopeLabel,
  inferF2FTrackFromTransaction,
  isTransactionPrevious,
  normalizeAssetKey,
  normalizeChessLevel,
  resolveEmbeddedAssetUrl,
} from '../data/defaultSiteData';

type AdminTabId =
  | 'tab-overview'
  | 'tab-transactions'
  | 'tab-inquiries'
  | 'tab-assets'
  | 'tab-gallery'
  | 'tab-merch'
  | 'tab-classes'
  | 'tab-calendar'
  | 'tab-f2f'
  | 'tab-vouchers'
  | 'tab-hero'
  | 'tab-testimonials'
  | 'tab-contact'
  | 'tab-backup';

interface AdminPageProps {
  siteData: SiteData;
  bookedMap: BookedMap;
  transactions: StudentTransaction[];
  inquiries?: StudentInquiry[];
  enrollees?: EnrolleeAccount[];
  vouchers?: VoucherCode[];
  adminAuth: AdminAuth;
  isAdmin: boolean;
  logoSrc: string;
  homePhotoSrc: string;
  aboutCoachPhotoSrc: string;
  onLogin: (email: string, pass: string) => boolean;
  onLogout: () => void;
  onUpdateSiteData: (next: SiteData) => void;
  onUpdateAuth: (next: AdminAuth) => void;
  onClearBookings: () => void;
  onRemoveBookedSlot?: (dateStr: string, slotId: string) => void;
  onUpdateTransactionStatus: (id: string, status: TransactionStatus) => void;
  onDeleteTransaction: (id: string) => void;
  onReplyInquiry?: (id: string, replyText: string) => void;
  onUpdateInquiryStatus?: (id: string, status: InquiryStatus) => void;
  onDeleteInquiry?: (id: string) => void;
  onAddVoucher?: (voucher: VoucherCode) => void;
  onToggleVoucherActive?: (id: string) => void;
  onDeleteVoucher?: (id: string) => void;
  onToggleReturningTutee?: (studentId: string) => void;
  onToggleChildReturningTutee?: (accountId: string, childId: string) => void;
  onDeleteEnrollee?: (studentId: string) => void;
  onNavigate: (route: RouteId) => void;
}

type TabIconComponent = React.ComponentType<{ className?: string }>;

const ADMIN_TAB_GROUPS: {
  title: string;
  items: { id: AdminTabId; label: string; icon: TabIconComponent }[];
}[] = [
  {
    title: 'Overview & Records',
    items: [
      { id: 'tab-overview', label: 'Dashboard Overview', icon: LayoutDashboard },
      { id: 'tab-transactions', label: 'Student Transactions', icon: ReceiptText },
      { id: 'tab-inquiries', label: 'Inquiries & Replies', icon: MessageSquare },
    ],
  },
  {
    title: 'Programs, Schedules & Store',
    items: [
      { id: 'tab-classes', label: 'Classes, Times & Elite TBA', icon: BookOpen },
      { id: 'tab-calendar', label: 'Online Calendar Slots', icon: CalendarClock },
      { id: 'tab-f2f', label: 'F2F Dates, Rates & Payments', icon: CalendarDays },
      { id: 'tab-vouchers', label: 'Vouchers & Student Accounts', icon: TicketPercent },
      { id: 'tab-merch', label: 'Merchandise & Prices', icon: ShoppingBag },
    ],
  },
  {
    title: 'Profile & Media',
    items: [
      { id: 'tab-hero', label: 'Hero, Bio & Ratings', icon: Award },
      { id: 'tab-assets', label: 'Logo & Coach Photo', icon: ImageIcon },
      { id: 'tab-gallery', label: 'Gallery & Achievements', icon: Images },
    ],
  },
  {
    title: 'Community & Info',
    items: [
      { id: 'tab-testimonials', label: 'Testimonials', icon: MessageSquareQuote },
      { id: 'tab-contact', label: 'Contact & Policies', icon: Phone },
    ],
  },
  {
    title: 'System & Security',
    items: [
      { id: 'tab-backup', label: 'Export & Security', icon: ShieldCheck },
    ],
  },
];

export const AdminPage: React.FC<AdminPageProps> = ({
  siteData,
  bookedMap,
  transactions,
  inquiries = [],
  enrollees = [],
  vouchers = [],
  adminAuth,
  isAdmin,
  logoSrc,
  homePhotoSrc,
  aboutCoachPhotoSrc,
  onLogin,
  onLogout,
  onUpdateSiteData,
  onUpdateAuth,
  onClearBookings,
  onRemoveBookedSlot,
  onUpdateTransactionStatus,
  onDeleteTransaction,
  onReplyInquiry,
  onUpdateInquiryStatus,
  onDeleteInquiry,
  onAddVoucher,
  onToggleVoucherActive,
  onDeleteVoucher,
  onToggleReturningTutee,
  onToggleChildReturningTutee,
  onDeleteEnrollee,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTabId>('tab-assets');
  const [txTypeFilter, setTxTypeFilter] = useState<'all' | TransactionType>('all');
  const [txStatusFilter, setTxStatusFilter] = useState<'all' | TransactionStatus>('all');
  const [txViewTab, setTxViewTab] = useState<'active' | 'completed' | 'all'>('active');
  const [txSearch, setTxSearch] = useState('');
  const [txPage, setTxPage] = useState(1);
  const [inquiryFilter, setInquiryFilter] = useState<'all' | InquiryStatus>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [voucherCodeInput, setVoucherCodeInput] = useState('');
  const [voucherLabelInput, setVoucherLabelInput] = useState('Returning Tutee Perk');
  const [voucherAssignedTo, setVoucherAssignedTo] = useState('');
  const [voucherScope, setVoucherScope] = useState<VoucherScope>('f2f');
  const [voucherDiscountType, setVoucherDiscountType] =
    useState<VoucherDiscountType>('fixed');
  const [voucherAmount, setVoucherAmount] = useState<number>(500);
  const [voucherSingleUse, setVoucherSingleUse] = useState<boolean>(true);
  const [voucherSearch, setVoucherSearch] = useState('');
  const [copiedVoucherKey, setCopiedVoucherKey] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [confirmDeleteStudentId, setConfirmDeleteStudentId] = useState<
    string | null
  >(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  // Editable drafts synced with siteData when entering admin or saving
  const [eliteTitle, setEliteTitle] = useState(siteData.eliteSectionTitle);
  const [eliteSub, setEliteSub] = useState(siteData.eliteSectionSubtitle);
  const [classesDraft, setClassesDraft] = useState<ClassProgram[]>(() =>
    cloneData(siteData.classes)
  );
  const [slotsDraft, setSlotsDraft] = useState<OnlineSlot[]>(() =>
    cloneData(siteData.onlineSlots)
  );
  const [extraSlotDate, setExtraSlotDate] = useState('');
  const [extraSlotStart, setExtraSlotStart] = useState('14:00');
  const [extraSlotEnd, setExtraSlotEnd] = useState('15:00');
  const [f2fDraft, setF2fDraft] = useState<F2FScheduleData>(() =>
    cloneData(siteData.f2fSchedule)
  );
  const [f2fDateTrackTab, setF2fDateTrackTab] = useState<
    'beginner' | 'advanced' | 'elite'
  >('beginner');
  const [availabilityDraft, setAvailabilityDraft] =
    useState<EnrollmentAvailability>(() => ({
      ...cloneData(DEFAULT_ENROLLMENT_AVAILABILITY),
      ...(siteData.enrollmentAvailability || {}),
    }));
  const [paymentDraft, setPaymentDraft] = useState<PaymentSettingsData>(() =>
    cloneData(siteData.paymentSettings)
  );
  const [heroDraft, setHeroDraft] = useState(() => cloneData(siteData.hero));
  const [credentialsText, setCredentialsText] = useState(() =>
    siteData.hero.credentials.join('\n')
  );
  const [achievementGroupsDraft, setAchievementGroupsDraft] = useState<
    CoachAchievementGroup[]
  >(() =>
    siteData.hero.achievementGroups &&
    siteData.hero.achievementGroups.length > 0
      ? cloneData(siteData.hero.achievementGroups)
      : cloneData(COACH_ACHIEVEMENT_GROUPS)
  );
  const [activeAchGroupId, setActiveAchGroupId] =
    useState<CoachAchievementGroup['id']>('leadership');
  const [newAchScope, setNewAchScope] = useState<AchievementScope>('National');
  const [newAchYear, setNewAchYear] = useState('');
  const [newAchTitle, setNewAchTitle] = useState('');
  const [testimonialsDraft, setTestimonialsDraft] = useState<Testimonial[]>(
    () => cloneData(siteData.testimonials)
  );
  const [galleryDraft, setGalleryDraft] = useState<GalleryItem[]>(() =>
    cloneData(siteData.gallery)
  );
  const [galleryFilterCat, setGalleryFilterCat] = useState<
    'all' | 'featured' | GalleryItem['cat']
  >('all');
  const [draggedGalleryId, setDraggedGalleryId] = useState<string | null>(null);
  const [dragOverGalleryId, setDragOverGalleryId] = useState<string | null>(null);
  const [merchDraft, setMerchDraft] = useState<MerchItem[]>(() =>
    cloneData(siteData.merch)
  );
  const [contactDraft, setContactDraft] = useState(() =>
    cloneData(siteData.contact)
  );
  const [policiesDraft, setPoliciesDraft] = useState(() =>
    cloneData(siteData.policies)
  );
  const [authEmailDraft, setAuthEmailDraft] = useState(adminAuth.email);
  const [authPassDraft, setAuthPassDraft] = useState(adminAuth.pass);

  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [isExportingHtml, setIsExportingHtml] = useState(false);
  const [exportProgress, setExportProgress] = useState('');

  useEffect(() => {
    setEliteTitle(siteData.eliteSectionTitle);
    setEliteSub(siteData.eliteSectionSubtitle);
    setClassesDraft(cloneData(siteData.classes));
    setSlotsDraft(cloneData(siteData.onlineSlots));
    setF2fDraft(cloneData(siteData.f2fSchedule));
    setAvailabilityDraft({
      ...cloneData(DEFAULT_ENROLLMENT_AVAILABILITY),
      ...(siteData.enrollmentAvailability || {}),
    });
    setPaymentDraft(cloneData(siteData.paymentSettings));
    setHeroDraft(cloneData(siteData.hero));
    setCredentialsText(siteData.hero.credentials.join('\n'));
    setAchievementGroupsDraft(
      siteData.hero.achievementGroups &&
        siteData.hero.achievementGroups.length > 0
        ? cloneData(siteData.hero.achievementGroups)
        : cloneData(COACH_ACHIEVEMENT_GROUPS)
    );
    setTestimonialsDraft(cloneData(siteData.testimonials));
    setGalleryDraft(cloneData(siteData.gallery));
    setMerchDraft(cloneData(siteData.merch));
    setContactDraft(cloneData(siteData.contact));
    setPoliciesDraft(cloneData(siteData.policies));
  }, [siteData]);

  useEffect(() => {
    setAuthEmailDraft(adminAuth.email);
    setAuthPassDraft(adminAuth.pass);
  }, [adminAuth]);

  const setTabFeedback = (key: string, msg: string) => {
    setFeedback((prev) => ({ ...prev, [key]: msg }));
  };

  const handleCreateVoucher = (forceAutoGenerate: boolean) => {
    if (!onAddVoucher) return;
    let finalCode = forceAutoGenerate
      ? ''
      : voucherCodeInput.trim().toUpperCase().replace(/\s+/g, '-');
    if (!finalCode) {
      let candidate = generateUniqueVoucherCode('MCA-RT');
      let guard = 0;
      while (
        vouchers.some((v) => v.code.toUpperCase() === candidate) &&
        guard < 15
      ) {
        candidate = generateUniqueVoucherCode('MCA-RT');
        guard++;
      }
      finalCode = candidate;
    } else if (vouchers.some((v) => v.code.toUpperCase() === finalCode)) {
      setTabFeedback(
        'vouchersError',
        `Code "${finalCode}" already exists. Use another code or click Generate Unique Code.`
      );
      return;
    }

    const safeAmount = Math.max(
      1,
      voucherDiscountType === 'percent'
        ? Math.min(100, Number(voucherAmount) || 10)
        : Number(voucherAmount) || 500
    );

    const newVoucher: VoucherCode = {
      id: `v-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      code: finalCode,
      label: voucherLabelInput.trim() || 'Returning Tutee Perk',
      scope: voucherScope,
      discountType: voucherDiscountType,
      amount: safeAmount,
      maxUses: voucherSingleUse ? 1 : null,
      usedCount: 0,
      active: true,
      assignedTo: voucherAssignedTo.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    onAddVoucher(newVoucher);
    setTabFeedback('vouchersError', '');
    setTabFeedback(
      'vouchers',
      `Created code ${finalCode} (${
        voucherDiscountType === 'percent'
          ? `${safeAmount}% OFF`
          : `-₱${safeAmount.toLocaleString()}`
      }${voucherAssignedTo.trim() ? ` for ${voucherAssignedTo.trim()}` : ''}). Ready to copy and send!`
    );
    setVoucherCodeInput('');
    setVoucherAssignedTo('');
  };

  const handleCopyVoucherText = (key: string, text: string) => {
    try {
      navigator.clipboard?.writeText(text);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
    setCopiedVoucherKey(key);
    window.setTimeout(() => {
      setCopiedVoucherKey((prev) => (prev === key ? '' : prev));
    }, 2200);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onLogin(loginEmail.trim(), loginPass);
    if (ok) {
      setLoginError('');
      setLoginEmail('');
      setLoginPass('');
    } else {
      setLoginError('Invalid admin email or password.');
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 220, 220, 'image/png', 0.9, (dataUrl) => {
      onUpdateSiteData({
        ...siteData,
        assets: { ...siteData.assets, logoDataUrl: dataUrl },
      });
      setTabFeedback(
        'assets',
        "Logo embedded in live preview! Click 'Download Standalone index.html' to save permanently inside your file."
      );
    });
  };

  const handleHomePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 960, 720, 'image/jpeg', 0.85, (dataUrl) => {
      onUpdateSiteData({
        ...siteData,
        assets: { ...siteData.assets, homePhotoDataUrl: dataUrl },
      });
      setTabFeedback(
        'assets',
        'Home Page photo updated! It automatically fits inside the Home card frame.'
      );
    });
  };

  const handleAboutCoachPhotoUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 960, 720, 'image/jpeg', 0.85, (dataUrl) => {
      onUpdateSiteData({
        ...siteData,
        assets: { ...siteData.assets, aboutCoachPhotoDataUrl: dataUrl },
      });
      setTabFeedback(
        'assets',
        'About Coach photo updated! It automatically fits inside the About Coach frame.'
      );
    });
  };

  const handleRemoveHomePhoto = () => {
    onUpdateSiteData({
      ...siteData,
      assets: { ...siteData.assets, homePhotoDataUrl: DEFAULT_HOME_PHOTO_PATH },
    });
    setTabFeedback('assets', 'Home Page photo restored to default photo.');
  };

  const handleRemoveAboutCoachPhoto = () => {
    onUpdateSiteData({
      ...siteData,
      assets: {
        ...siteData.assets,
        aboutCoachPhotoDataUrl: DEFAULT_ABOUT_COACH_PHOTO_PATH,
      },
    });
    setTabFeedback('assets', 'About Coach photo restored to default photo.');
  };

  const handleResetAssets = () => {
    onUpdateSiteData({
      ...siteData,
      assets: {
        logoDataUrl: '',
        coachDataUrl: '',
        homePhotoDataUrl: DEFAULT_HOME_PHOTO_PATH,
        aboutCoachPhotoDataUrl: DEFAULT_ABOUT_COACH_PHOTO_PATH,
      },
    });
    setTabFeedback(
      'assets',
      'Images reset to default logo and academy coach photos.'
    );
  };

  const handleDownloadStandaloneHtml = async () => {
    if (isExportingHtml) return;
    setIsExportingHtml(true);
    setExportProgress('Preparing template...');
    try {
      let rawHtml = '';
      for (const tplUrl of [
        './assets/aistudio/index_1cfb3589.html',
        './standalone.html',
      ]) {
        try {
          const res = await fetch(tplUrl, { cache: 'no-store' });
          if (res.ok) {
            const txt = await res.text();
            if (txt.includes('id="root"')) {
              rawHtml = txt;
              break;
            }
          }
        } catch {
          // Try next template URL
        }
      }
      if (!rawHtml) throw new Error('Template unavailable');

      const assetsMap: Record<string, string> = { ...getEmbeddedAssetsMap() };
      const rawCandidates: (string | undefined)[] = [
        DEFAULT_LOGO_PATH,
        DEFAULT_HOME_PHOTO_PATH,
        DEFAULT_ABOUT_COACH_PHOTO_PATH,
        DEFAULT_GCASH_QR_PATH,
        ...Object.values(GALLERY_CATEGORY_DEFAULT_PHOTOS),
        siteData.assets.logoDataUrl,
        siteData.assets.homePhotoDataUrl,
        siteData.assets.aboutCoachPhotoDataUrl,
        siteData.assets.coachDataUrl,
        siteData.paymentSettings.gcashQrDataUrl,
        ...siteData.merch.map((m) => m.imageDataUrl),
        ...siteData.gallery.map((g) => g.imageDataUrl),
      ];
      const candidateUrls = new Set<string>(
        rawCandidates.filter((u): u is string => typeof u === 'string' && u.length > 0)
      );

      const toFetch: { key: string; url: string }[] = [];
      for (const rawUrl of candidateUrls) {
        const trimmed = (rawUrl || '').trim();
        if (
          !trimmed ||
          trimmed.startsWith('data:') ||
          trimmed.startsWith('blob:') ||
          trimmed.startsWith('http://') ||
          trimmed.startsWith('https://')
        ) {
          continue;
        }
        const key = normalizeAssetKey(trimmed);
        if (assetsMap[key]?.startsWith('data:')) continue;
        const already = resolveEmbeddedAssetUrl(key);
        if (already.startsWith('data:')) {
          assetsMap[key] = already;
          continue;
        }
        toFetch.push({ key, url: key });
      }

      const fetchAsDataUrl = async (url: string): Promise<string> => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Failed to fetch ${url}`);
        const blob = await res.blob();
        return await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () =>
            typeof reader.result === 'string'
              ? resolve(reader.result)
              : reject(new Error('Invalid image read'));
          reader.onerror = () =>
            reject(reader.error || new Error('FileReader error'));
          reader.readAsDataURL(blob);
        });
      };

      const BATCH_SIZE = 12;
      let done = 0;
      for (let i = 0; i < toFetch.length; i += BATCH_SIZE) {
        const batch = toFetch.slice(i, i + BATCH_SIZE);
        setExportProgress(
          `Embedding photos (${Math.min(done + batch.length, toFetch.length)}/${toFetch.length})...`
        );
        await Promise.all(
          batch.map(async ({ key, url }) => {
            try {
              const dataUrl = await fetchAsDataUrl(url);
              assetsMap[key] = dataUrl;
            } catch {
              // Skip unreachable optional asset paths cleanly
            } finally {
              done += 1;
            }
          })
        );
      }

      setExportProgress('Packaging index.html...');

      const compactSiteData = dehydrateSiteDataForStorage(siteData, assetsMap);
      const bundle: EmbeddedStateBundle = {
        siteData: compactSiteData,
        bookedMap,
        adminAuth,
        enrollees,
        transactions,
        inquiries,
        vouchers,
        exportedAt: new Date().toISOString(),
      };

      const serializeJsonForHtml = (payload: unknown) =>
        JSON.stringify(payload).replace(/</g, '\\u003c');

      const upsertJsonScriptInHtml = (
        sourceHtml: string,
        id: string,
        payload: unknown
      ): string => {
        const jsonText = serializeJsonForHtml(payload);
        const tagRe = new RegExp(
          `<script[^>]*id=["']${id}["'][^>]*>[\\s\\S]*?<\\/script>`,
          'i'
        );
        const replacementTag = `<script id="${id}" type="application/json">${jsonText}</script>`;
        if (tagRe.test(sourceHtml)) {
          return sourceHtml.replace(tagRe, () => replacementTag);
        }
        return sourceHtml.replace('</head>', () => `${replacementTag}\n</head>`);
      };

      let htmlOut = rawHtml;
      htmlOut = upsertJsonScriptInHtml(htmlOut, 'mca-embedded-state', bundle);
      htmlOut = upsertJsonScriptInHtml(
        htmlOut,
        'mca-embedded-assets',
        assetsMap
      );
      htmlOut = upsertJsonScriptInHtml(htmlOut, 'mca-embedded-data', {});

      const embeddedLogo =
        (siteData.assets.logoDataUrl?.startsWith('data:') &&
          siteData.assets.logoDataUrl) ||
        assetsMap[normalizeAssetKey(DEFAULT_LOGO_PATH)] ||
        '';
      if (embeddedLogo) {
        htmlOut = htmlOut.replace(
          /<link([^>]*rel=["']icon["'][^>]*)href=["'][^"']*["']([^>]*)>/i,
          (_m, pre, post) => `<link${pre}href="${embeddedLogo}"${post}>`
        );
      }
      const blob = new Blob([htmlOut], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'index.html';
      a.click();
      URL.revokeObjectURL(url);

      const embeddedMsg = `Standalone index.html downloaded with all ${siteData.gallery.length} gallery photos, logo, coach photos, and edits embedded!`;
      setTabFeedback('backup', embeddedMsg);
      setTabFeedback('assets', embeddedMsg);
    } catch {
      const errMsg =
        'Unable to export standalone HTML right now. Use JSON backup instead.';
      setTabFeedback('backup', errMsg);
      setTabFeedback('assets', errMsg);
    } finally {
      setIsExportingHtml(false);
      setExportProgress('');
    }
  };

  const handleMoveClass = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= classesDraft.length) return;
    setClassesDraft((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleDeleteClass = (idx: number) => {
    setClassesDraft((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddClass = () => {
    setClassesDraft((prev) => [
      ...prev,
      {
        id: `class-${Date.now()}`,
        placement: 'programs',
        type: 'Group · Face to Face',
        status: 'TBA',
        title: 'New Chess Class',
        desc: 'Custom class description.',
        days: 'TBA',
        time: 'TBA',
        sessions: '4 Sessions / Month',
        duration: '2 Hours per session',
        venue: 'Good Shepherd, Bulusan, Calapan City',
        rate: '₱2,500',
        rateSub: '(~$43 USD)',
        featured: false,
        isOnlineCalendar: false,
      },
    ]);
  };

  const handleSaveClasses = () => {
    onUpdateSiteData({
      ...siteData,
      eliteSectionTitle: eliteTitle,
      eliteSectionSubtitle: eliteSub,
      classes: cloneData(classesDraft),
    });
    setTabFeedback('classes', 'Classes, schedules, and placements saved!');
  };

  const handleAddSlot = () => {
    setSlotsDraft((prev) => [
      ...prev,
      {
        id: '16:00',
        startPht: '4:00 PM',
        endPht: '5:00 PM',
        hour: 16,
        min: 0,
      },
    ]);
  };

  const handleSaveSlots = () => {
    const normalized = slotsDraft.map((sl) => ({
      ...sl,
      id: `${String(sl.hour).padStart(2, '0')}:${String(sl.min).padStart(2, '0')}`,
    }));
    onUpdateSiteData({ ...siteData, onlineSlots: normalized });
    setTabFeedback('slots', 'Online calendar slots saved!');
  };

  const handleAddExtraSlot = () => {
    if (!extraSlotDate) {
      setTabFeedback('extraSlots', 'Please select a date first.');
      return;
    }
    const todayStr = getTodayManilaStr();
    if (extraSlotDate < todayStr) {
      setTabFeedback(
        'extraSlots',
        'That date has already passed. Please choose today or an upcoming date.'
      );
      return;
    }
    const [sh, sm] = extraSlotStart.split(':').map(Number);
    const [eh, em] = extraSlotEnd.split(':').map(Number);
    if (Number.isNaN(sh) || Number.isNaN(sm) || Number.isNaN(eh) || Number.isNaN(em)) {
      setTabFeedback('extraSlots', 'Please pick valid start and end times.');
      return;
    }
    const id = `${String(sh).padStart(2, '0')}:${String(sm).padStart(2, '0')}`;
    const newSlot: OnlineSlot = {
      id,
      startPht: formatTime24To12Pht(sh, sm),
      endPht: formatTime24To12Pht(eh, em),
      hour: sh,
      min: sm,
    };
    const currentMap: Record<string, OnlineSlot[]> = {};
    for (const [d, list] of Object.entries(siteData.extraSlotsByDate || {})) {
      if (d >= todayStr && Array.isArray(list) && list.length > 0) {
        currentMap[d] = list;
      }
    }
    const existingForDate = currentMap[extraSlotDate] || [];
    const nextForDate = [
      ...existingForDate.filter((s) => s.id !== id),
      newSlot,
    ].sort((a, b) => a.hour * 60 + a.min - (b.hour * 60 + b.min));
    onUpdateSiteData({
      ...siteData,
      extraSlotsByDate: {
        ...currentMap,
        [extraSlotDate]: nextForDate,
      },
    });
    setTabFeedback(
      'extraSlots',
      `Added ${newSlot.startPht} – ${newSlot.endPht} PHT on ${extraSlotDate} only.`
    );
  };

  const handleRemoveExtraSlot = (dateStr: string, slotId: string) => {
    const currentMap = { ...(siteData.extraSlotsByDate || {}) };
    const nextForDate = (currentMap[dateStr] || []).filter(
      (s) => s.id !== slotId
    );
    if (nextForDate.length === 0) {
      delete currentMap[dateStr];
    } else {
      currentMap[dateStr] = nextForDate;
    }
    onUpdateSiteData({
      ...siteData,
      extraSlotsByDate: currentMap,
    });
    setTabFeedback('extraSlots', 'Extra time slot removed.');
  };

  const getDefaultElitePreset = (mode: F2FSessionMode): F2FRatePreset => ({
    sessionsLabel: mode === 10 ? '10 Sessions / Batch' : 'Custom Monthly Track',
    days: 'To be announced',
    rate: 'TBA',
    rateSub: '(Custom / By Assessment)',
    promoLabel: 'Returning Tutee',
    promoRate: '',
    promoNote: '',
  });

  const getF2FPreset = (
    mode: F2FSessionMode,
    track: 'beginner' | 'advanced' | 'elite' = f2fDateTrackTab
  ): F2FRatePreset => {
    const base =
      track === 'elite'
        ? getDefaultElitePreset(mode)
        : DEFAULT_F2F_PRESETS[mode];
    const trackSpecific = f2fDraft.trackPresets?.[track]?.[mode];
    if (trackSpecific) return { ...base, ...trackSpecific };
    if (track === 'elite') return base;
    return { ...base, ...(f2fDraft.presets?.[mode] || {}) };
  };

  const updateF2FPreset = (
    mode: F2FSessionMode,
    field: keyof F2FRatePreset,
    value: string,
    track: 'beginner' | 'advanced' | 'elite' = f2fDateTrackTab
  ) => {
    setF2fDraft((prev) => {
      const readTrackMode = (
        t: 'beginner' | 'advanced' | 'elite',
        m: F2FSessionMode
      ): F2FRatePreset => {
        const base =
          t === 'elite' ? getDefaultElitePreset(m) : DEFAULT_F2F_PRESETS[m];
        const specific = prev.trackPresets?.[t]?.[m];
        if (specific) return { ...base, ...specific };
        if (t === 'elite') return base;
        return { ...base, ...(prev.presets?.[m] || {}) };
      };

      const nextTrackPresets = {
        beginner: {
          5: readTrackMode('beginner', 5),
          10: readTrackMode('beginner', 10),
        },
        advanced: {
          5: readTrackMode('advanced', 5),
          10: readTrackMode('advanced', 10),
        },
        elite: {
          5: readTrackMode('elite', 5),
          10: readTrackMode('elite', 10),
        },
      };
      nextTrackPresets[track][mode] = {
        ...nextTrackPresets[track][mode],
        [field]: value,
      };
      return {
        ...prev,
        trackPresets: nextTrackPresets,
      };
    });
  };

  const getF2FTrackMode = (
    track: 'beginner' | 'advanced' | 'elite'
  ): F2FSessionMode =>
    f2fDraft.trackModes?.[track] ??
    (track === 'elite' ? 5 : f2fDraft.mode ?? 5);

  const getF2FTrackDates = (
    track: 'beginner' | 'advanced' | 'elite'
  ): F2FScheduleData['dates'] => {
    const existing = f2fDraft.trackDates?.[track];
    if (existing && Array.isArray(existing)) return existing;
    if (track === 'elite') {
      return Array.from({ length: 5 }, (_, i) => ({
        id: `eli-${i + 1}`,
        date: '',
        label: `Session ${i + 1}`,
      }));
    }
    return f2fDraft.dates || [];
  };

  const ensureTrackDatesLength = (
    list: F2FScheduleData['dates'],
    track: 'beginner' | 'advanced' | 'elite',
    length: number
  ) => {
    const prefix = track === 'beginner' ? 'beg' : track === 'advanced' ? 'adv' : 'eli';
    const next = [...list];
    while (next.length < length) {
      const num = next.length + 1;
      next.push({
        id: `${prefix}-${num}`,
        date: '',
        label: `Session ${num}`,
      });
    }
    return next;
  };

  const handleF2FTrackModeChange = (
    track: 'beginner' | 'advanced' | 'elite',
    mode: F2FSessionMode
  ) => {
    setF2fDraft((prev) => {
      const nextTrackModes = {
        beginner: prev.trackModes?.beginner ?? prev.mode ?? 5,
        advanced: prev.trackModes?.advanced ?? prev.mode ?? 5,
        elite: prev.trackModes?.elite ?? 5,
        [track]: mode,
      };
      const baseBeg =
        prev.trackDates?.beginner && Array.isArray(prev.trackDates.beginner)
          ? prev.trackDates.beginner
          : prev.dates || [];
      const baseAdv =
        prev.trackDates?.advanced && Array.isArray(prev.trackDates.advanced)
          ? prev.trackDates.advanced
          : prev.dates || [];
      const baseEli =
        prev.trackDates?.elite && Array.isArray(prev.trackDates.elite)
          ? prev.trackDates.elite
          : [];
      const nextTrackDates = {
        beginner: ensureTrackDatesLength(baseBeg, 'beginner', nextTrackModes.beginner),
        advanced: ensureTrackDatesLength(baseAdv, 'advanced', nextTrackModes.advanced),
        elite: ensureTrackDatesLength(baseEli, 'elite', nextTrackModes.elite),
      };
      return {
        ...prev,
        mode: Math.max(
          nextTrackModes.beginner,
          nextTrackModes.advanced,
          nextTrackModes.elite
        ) as F2FSessionMode,
        trackModes: nextTrackModes,
        trackDates: nextTrackDates,
      };
    });
  };

  const handleSaveF2FAndPayments = () => {
    const beginnerMode = getF2FTrackMode('beginner');
    const advancedMode = getF2FTrackMode('advanced');
    const eliteMode = getF2FTrackMode('elite');
    const maxMode = Math.max(
      beginnerMode,
      advancedMode,
      eliteMode
    ) as F2FSessionMode;

    const nextTrackDates = {
      beginner: ensureTrackDatesLength(
        getF2FTrackDates('beginner'),
        'beginner',
        beginnerMode
      ),
      advanced: ensureTrackDatesLength(
        getF2FTrackDates('advanced'),
        'advanced',
        advancedMode
      ),
      elite: ensureTrackDatesLength(
        getF2FTrackDates('elite'),
        'elite',
        eliteMode
      ),
    };

    const beginnerPreset = getF2FPreset(beginnerMode, 'beginner');
    const advancedPreset = getF2FPreset(advancedMode, 'advanced');
    const elitePreset = getF2FPreset(eliteMode, 'elite');
    const updatedClasses = siteData.classes.map((cls) => {
      if (cls.id === 'beginner-f2f') {
        return {
          ...cls,
          sessions: beginnerPreset.sessionsLabel,
          days: beginnerPreset.days,
          rate: beginnerPreset.rate,
          rateSub: beginnerPreset.rateSub,
          promoLabel: beginnerPreset.promoLabel,
          promoRate: beginnerPreset.promoRate,
          promoNote: beginnerPreset.promoNote,
        };
      }
      if (cls.id === 'advanced-f2f') {
        return {
          ...cls,
          sessions: advancedPreset.sessionsLabel,
          days: advancedPreset.days,
          rate: advancedPreset.rate,
          rateSub: advancedPreset.rateSub,
          promoLabel: advancedPreset.promoLabel,
          promoRate: advancedPreset.promoRate,
          promoNote: advancedPreset.promoNote,
        };
      }
      if (cls.id === 'elite-class') {
        return {
          ...cls,
          sessions: elitePreset.sessionsLabel,
          days: elitePreset.days,
          rate: elitePreset.rate,
          rateSub: elitePreset.rateSub,
          promoLabel: elitePreset.promoLabel,
          promoRate: elitePreset.promoRate,
          promoNote: elitePreset.promoNote,
        };
      }
      return cls;
    });

    const rawMaxSlots = Number(f2fDraft.maxSlotsPerTrack);
    const clampedMaxSlots =
      Number.isFinite(rawMaxSlots) && rawMaxSlots >= 1
        ? Math.floor(rawMaxSlots)
        : DEFAULT_F2F_MAX_SLOTS;
    const rawTaken = f2fDraft.trackSlotsTaken || {
      beginner: 0,
      advanced: 0,
      elite: 0,
    };
    const clampedTaken = {
      beginner: Math.max(0, Math.min(clampedMaxSlots, Math.floor(Number(rawTaken.beginner || 0)))),
      advanced: Math.max(0, Math.min(clampedMaxSlots, Math.floor(Number(rawTaken.advanced || 0)))),
      elite: Math.max(0, Math.min(clampedMaxSlots, Math.floor(Number(rawTaken.elite || 0)))),
    };

    onUpdateSiteData({
      ...siteData,
      classes: updatedClasses,
      f2fSchedule: {
        ...cloneData(f2fDraft),
        mode: maxMode,
        maxSlotsPerTrack: clampedMaxSlots,
        trackSlotsTaken: clampedTaken,
        trackModes: {
          beginner: beginnerMode,
          advanced: advancedMode,
          elite: eliteMode,
        },
        trackDates: nextTrackDates,
        dates: nextTrackDates.beginner,
        presets: {
          5: getF2FPreset(5, 'beginner'),
          10: getF2FPreset(10, 'beginner'),
        },
        trackPresets: {
          beginner: {
            5: getF2FPreset(5, 'beginner'),
            10: getF2FPreset(10, 'beginner'),
          },
          advanced: {
            5: getF2FPreset(5, 'advanced'),
            10: getF2FPreset(10, 'advanced'),
          },
          elite: {
            5: getF2FPreset(5, 'elite'),
            10: getF2FPreset(10, 'elite'),
          },
        },
      },
      paymentSettings: cloneData(paymentDraft),
    });
    setTabFeedback(
      'f2f',
      `Saved! Beginner (${beginnerMode}s): ${beginnerPreset.rate} · Int/Adv (${advancedMode}s): ${advancedPreset.rate} · Elite (${eliteMode}s): ${elitePreset.rate}.`
    );
  };

  const persistAvailability = (
    next: EnrollmentAvailability,
    message: string
  ) => {
    setAvailabilityDraft(next);
    const nextOnlineDaysLabel = formatOnlineDaysLabel(next.onlineAvailableDays);
    const nextClasses = siteData.classes.map((cls) =>
      cls.isOnlineCalendar ? { ...cls, days: nextOnlineDaysLabel } : cls
    );
    setClassesDraft((prev) =>
      prev.map((cls) =>
        cls.isOnlineCalendar ? { ...cls, days: nextOnlineDaysLabel } : cls
      )
    );
    const dayPhraseRegex =
      /Monday to Friday|Monday - Friday|Monday to Sunday|Monday to Saturday|Saturday & Sunday|Mon–Fri & Sun/gi;
    const nextHero = dayPhraseRegex.test(siteData.hero.lead)
      ? {
          ...siteData.hero,
          lead: siteData.hero.lead.replace(dayPhraseRegex, nextOnlineDaysLabel),
        }
      : siteData.hero;
    if (nextHero !== siteData.hero) {
      setHeroDraft(nextHero);
    }
    onUpdateSiteData({
      ...siteData,
      classes: nextClasses,
      hero: nextHero,
      enrollmentAvailability: cloneData(next),
    });
    setTabFeedback('availability', `${message} (Card label: ${nextOnlineDaysLabel})`);
  };

  const handleSaveAvailability = () => {
    persistAvailability(
      availabilityDraft,
      'Enrollment availability status & student notices saved!'
    );
  };

  const updateHeroRating = (key: keyof CoachRatings, val: string) => {
    setHeroDraft((prev) => ({
      ...prev,
      ratings: {
        ...DEFAULT_COACH_RATINGS,
        ...(prev.ratings || {}),
        [key]: val,
      },
    }));
  };

  const handleAddAchievement = () => {
    const cleanTitle = newAchTitle.trim();
    if (!cleanTitle) return;
    setAchievementGroupsDraft((prev) =>
      prev.map((g) =>
        g.id === activeAchGroupId
          ? {
              ...g,
              items: [
                {
                  scope: newAchScope,
                  title: cleanTitle,
                  ...(newAchYear.trim() ? { year: newAchYear.trim() } : {}),
                },
                ...g.items,
              ],
            }
          : g
      )
    );
    setNewAchTitle('');
    setNewAchYear('');
  };

  const handleUpdateAchievement = (
    groupId: CoachAchievementGroup['id'],
    idx: number,
    patch: Partial<{ scope: AchievementScope; year: string; title: string }>
  ) => {
    setAchievementGroupsDraft((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              items: g.items.map((item, i) =>
                i === idx
                  ? {
                      ...item,
                      ...patch,
                      ...(patch.year !== undefined
                        ? { year: patch.year || undefined }
                        : {}),
                    }
                  : item
              ),
            }
          : g
      )
    );
  };

  const handleDeleteAchievement = (
    groupId: CoachAchievementGroup['id'],
    idx: number
  ) => {
    setAchievementGroupsDraft((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, items: g.items.filter((_, i) => i !== idx) }
          : g
      )
    );
  };

  const handleSaveHero = () => {
    onUpdateSiteData({
      ...siteData,
      hero: {
        ...cloneData(heroDraft),
        ratings: {
          ...DEFAULT_COACH_RATINGS,
          ...(heroDraft.ratings || {}),
        },
        credentials: credentialsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        achievementGroups: cloneData(achievementGroupsDraft).map((g) => ({
          ...g,
          items: g.items
            .map((item) => ({
              scope: item.scope,
              title: item.title.trim(),
              ...(item.year?.trim() ? { year: item.year.trim() } : {}),
            }))
            .filter((item) => Boolean(item.title)),
        })),
      },
    });
    setTabFeedback(
      'hero',
      'Hero, Coach Biography, Achievements & Official Ratings saved!'
    );
  };

  const handleAddTestimonial = () => {
    setTestimonialsDraft((prev) => [
      {
        tag: 'Online Coaching',
        author: 'New Student',
        role: 'Student',
        initials: 'NS',
        text: 'Write testimonial here...',
      },
      ...prev,
    ]);
  };

  const handleSaveTestimonials = () => {
    onUpdateSiteData({
      ...siteData,
      testimonials: cloneData(testimonialsDraft),
    });
    setTabFeedback('testimonials', 'Testimonials saved!');
  };

  const handleGalleryImageUpload = (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 900, 650, 'image/jpeg', 0.82, (dataUrl) => {
      setGalleryDraft((prev) =>
        prev.map((item, i) =>
          i === idx ? { ...item, imageDataUrl: dataUrl } : item
        )
      );
      setTabFeedback(
        'gallery',
        "Photo added to slot! Click 'Save All Gallery & Achievement Photos' to apply."
      );
    });
  };

  const handleAddGalleryItem = (
    cat: GalleryItem['cat'],
    featured = false
  ) => {
    const p = GALLERY_CATEGORY_DETAILS[cat];
    setGalleryDraft((prev) => [
      {
        id: `gal-${Date.now()}`,
        cat,
        icon: p.icon,
        subtitle: p.label,
        title: p.title,
        desc: p.desc,
        imageDataUrl: GALLERY_CATEGORY_DEFAULT_PHOTOS[cat],
        featured,
      },
      ...prev,
    ]);
  };

  const handleBulkGalleryUpload = (
    cat: GalleryItem['cat'],
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const p = GALLERY_CATEGORY_DETAILS[cat];
    let loadedCount = 0;
    const newItems: GalleryItem[] = [];
    const fileList = Array.from(files);

    fileList.forEach((file, index) => {
      compressImageFile(file, 900, 650, 'image/jpeg', 0.82, (dataUrl) => {
        newItems.push({
          id: `gal-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
          cat,
          icon: p.icon,
          subtitle: p.label,
          title: p.title,
          desc: p.desc,
          imageDataUrl: dataUrl,
        });
        loadedCount++;
        if (loadedCount === fileList.length) {
          setGalleryDraft((prev) => [...newItems, ...prev]);
          setTabFeedback(
            'gallery',
            `Successfully uploaded ${fileList.length} photos to ${p.label}! Click 'Save Gallery' to apply.`
          );
        }
      });
    });
    e.target.value = '';
  };

  const handleReorderGalleryById = (sourceId: string, targetId: string) => {
    if (!sourceId || !targetId || sourceId === targetId) return;
    setGalleryDraft((prev) => {
      const fromIdx = prev.findIndex((g) => g.id === sourceId);
      const toIdx = prev.findIndex((g) => g.id === targetId);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleStepGalleryInFilter = (
    itemId: string,
    visibleIds: string[],
    dir: -1 | 1
  ) => {
    const pos = visibleIds.indexOf(itemId);
    const targetPos = pos + dir;
    if (pos < 0 || targetPos < 0 || targetPos >= visibleIds.length) return;
    const neighborId = visibleIds[targetPos];
    setGalleryDraft((prev) => {
      const a = prev.findIndex((g) => g.id === itemId);
      const b = prev.findIndex((g) => g.id === neighborId);
      if (a < 0 || b < 0) return prev;
      const next = [...prev];
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
  };

  const handleSaveGallery = () => {
    onUpdateSiteData({
      ...siteData,
      gallery: cloneData(galleryDraft),
    });
    setTabFeedback(
      'gallery',
      'All gallery, 1-on-1 training, and achievement photos saved!'
    );
  };

  const handleAddMerchItem = () => {
    setMerchDraft((prev) => [
      {
        id: `m-${Date.now()}`,
        name: 'MCA Official Sublimated Shirt',
        category: 'Sublimated Shirt',
        price: '₱550',
        sizes: 'XS, S, M, L, XL, XXL',
        desc: 'Full-sublimation zippered Merilles Chess Academy shirt featuring the official MCA design. Breathable, vibrant, and ideal for tournaments, training sessions, and everyday wear.',
        status: 'Available',
        imageDataUrl: '',
        featured: false,
      },
      ...prev,
    ]);
  };

  const handleMoveMerchItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= merchDraft.length) return;
    setMerchDraft((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleSaveMerch = () => {
    onUpdateSiteData({
      ...siteData,
      merch: cloneData(merchDraft),
    });
    setTabFeedback('merch', 'All merchandise items, photos, and prices saved!');
  };

  const handleSaveContact = () => {
    onUpdateSiteData({
      ...siteData,
      contact: cloneData(contactDraft),
      policies: cloneData(policiesDraft),
    });
    setTabFeedback('contact', 'Contact details & policies saved!');
  };

  const handleSaveAuth = () => {
    const email = authEmailDraft.trim();
    if (!email || !authPassDraft) return;
    onUpdateAuth({ email, pass: authPassDraft });
    setTabFeedback('auth', 'Admin credentials updated!');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(siteData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'merilles-chess-academy-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteData;
        if (parsed && Array.isArray(parsed.classes) && parsed.hero) {
          onUpdateSiteData({
            ...parsed,
            enrollmentAvailability: parsed.enrollmentAvailability
              ? {
                  ...cloneData(DEFAULT_ENROLLMENT_AVAILABILITY),
                  ...parsed.enrollmentAvailability,
                }
              : cloneData(DEFAULT_ENROLLMENT_AVAILABILITY),
          });
          setTabFeedback('backup', 'Backup imported successfully!');
        } else {
          setTabFeedback('backup', 'Invalid backup file.');
        }
      } catch {
        setTabFeedback('backup', 'Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetDefaults = () => {
    onUpdateSiteData(cloneData(DEFAULT_DATA));
    setConfirmResetOpen(false);
    setTabFeedback('backup', 'Website reset to defaults.');
  };

  const totalBooked = Object.values(bookedMap).reduce(
    (sum, arr) => sum + arr.length,
    0
  );
  const bookedEntries = Object.entries(bookedMap).filter(
    ([, arr]) => arr.length > 0
  );

  return (
    <section className="mca-page-fade">
      <div className="mca-page-header mb-10 pb-8 pt-10">
        {!isAdmin ? (
          <div className="mca-container text-center">
            <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
              Merilles Chess Academy CMS
            </span>
            <h1 className="mb-1.5 text-[clamp(1.9rem,3.6vw,2.75rem)] font-extrabold leading-[1.15] tracking-[-0.025em]">
              Admin Dashboard
            </h1>
            <p className="mx-auto my-0 max-w-[64ch] text-[var(--text-muted)]">
              Sign in with your coach credentials to manage classes, schedules,
              gallery photos, inquiries, and website content.
            </p>
          </div>
        ) : (
          <div className="mca-container flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
                Merilles Chess Academy CMS
              </span>
              <h1 className="mb-1.5 text-[clamp(1.9rem,3.6vw,2.75rem)] font-extrabold leading-[1.15] tracking-[-0.025em]">
                Admin Dashboard
              </h1>
              <p className="m-0 max-w-[64ch] text-[var(--text-muted)]">
                Manage Logo &amp; Photo, Classes, Elite TBA &amp; Advanced
                schedules, Calendar slots, Bio, Testimonials, and export
                standalone HTML.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold transition hover:-translate-y-px hover:brightness-105"
            >
              ← Return to Public Site
            </button>
          </div>
        )}
      </div>

      <div className="mca-container pb-16">
        {!isAdmin ? (
          <div className="mca-card-shadow mx-auto my-8 max-w-[440px] rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-8">
            <div className="mb-5 text-center">
              <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
                Coach / Admin Authentication
              </span>
              <h2 className="m-0 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                Sign In to Admin Dashboard
              </h2>
            </div>
            <form onSubmit={handleLoginSubmit}>
              <div className="mb-3.5">
                <label
                  htmlFor="loginEmail"
                  className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                >
                  Email / Username
                </label>
                <input
                  id="loginEmail"
                  type="text"
                  className="mca-input"
                  required
                  placeholder="Enter email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>
              <div className="mb-4">
                <label
                  htmlFor="loginPass"
                  className="mb-1.5 block text-[0.84rem] font-semibold text-[var(--text-muted)]"
                >
                  Password
                </label>
                <input
                  id="loginPass"
                  type="password"
                  className="mca-input"
                  required
                  placeholder="••••••••"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="mca-btn-primary w-full cursor-pointer rounded-[10px] px-4 py-3 text-[0.9rem] font-bold transition hover:-translate-y-px hover:brightness-105"
              >
                Sign In to Dashboard
              </button>
              {loginError && (
                <p
                  className="mb-0 mt-3 text-center text-[0.85rem] text-[var(--red)]"
                  role="status"
                >
                  {loginError}
                </p>
              )}
            </form>
            <div className="mt-6 border-t border-[var(--border)] pt-4 text-center">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="cursor-pointer bg-transparent p-0 text-[0.84rem] font-semibold text-[var(--text-muted)] transition hover:text-[var(--gold-light)] hover:underline"
              >
                ← Return to Public Site
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[260px_1fr]">
            {/* Sidebar */}
            <aside className="mca-card-shadow rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-4 lg:sticky lg:top-[90px]">
              <h3 className="mb-3 border-b border-[var(--border)] px-2 pb-2.5 text-[0.95rem] font-extrabold text-[var(--gold-light)]">
                CMS Navigation
              </h3>
              <div className="space-y-4">
                {ADMIN_TAB_GROUPS.map((group) => (
                  <div key={group.title}>
                    <div className="mb-1.5 px-2 text-[0.68rem] font-extrabold uppercase tracking-[0.08em] text-[var(--gold-light)] opacity-85">
                      {group.title}
                    </div>
                    <div className="flex flex-col gap-1">
                      {group.items.map((tab) => {
                        const active = activeTab === tab.id;
                        const Icon = tab.icon;
                        const pendingTxCount =
                          tab.id === 'tab-transactions'
                            ? transactions.filter(
                                (t) =>
                                  t.status === 'Pending' ||
                                  t.status === 'Order Placed'
                              ).length
                            : tab.id === 'tab-inquiries'
                              ? inquiries.filter((i) => i.status === 'Pending')
                                  .length
                              : 0;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-left text-[0.84rem] transition ${
                              active
                                ? 'mca-btn-primary font-bold'
                                : 'font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-alt)] hover:text-[var(--text)]'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <Icon className="h-4 w-4 shrink-0" />
                              <span className="truncate">{tab.label}</span>
                            </span>
                            {pendingTxCount > 0 && (
                              <span
                                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[0.68rem] font-extrabold leading-none ${
                                  active
                                    ? 'bg-black/20 text-[var(--btn-primary-text)]'
                                    : 'bg-[rgba(251,191,36,0.18)] text-[var(--amber)]'
                                }`}
                              >
                                {pendingTxCount}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <hr className="my-4 border-0 border-t border-[var(--border)]" />
              <button
                type="button"
                disabled={isExportingHtml}
                onClick={handleDownloadStandaloneHtml}
                className="mca-btn-primary mb-2 w-full cursor-pointer rounded-lg px-3 py-2 text-[0.8rem] font-bold transition hover:brightness-105 disabled:cursor-wait disabled:opacity-75"
              >
                {isExportingHtml
                  ? exportProgress || 'Exporting...'
                  : 'Download Standalone HTML'}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="mca-btn-danger w-full cursor-pointer rounded-lg px-3 py-2 text-[0.8rem] font-bold transition hover:brightness-105"
              >
                Log Out
              </button>
            </aside>

            {/* Main Panel */}
            <div className="mca-card-shadow rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] p-6 lg:p-7">
              {activeTab === 'tab-overview' && (
                <div>
                  <h2 className="mb-5 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                    Academy Overview
                  </h2>
                  <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                      <strong className="block text-[1.5rem] text-[var(--gold-light)]">
                        {siteData.classes.length}
                      </strong>
                      <span className="text-[0.82rem] text-[var(--text-muted)]">
                        Active Programs
                      </span>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                      <strong className="block text-[1.5rem] text-[var(--gold-light)]">
                        {siteData.onlineSlots.length}
                      </strong>
                      <span className="text-[0.82rem] text-[var(--text-muted)]">
                        Daily PHT Slots
                      </span>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                      <strong className="block text-[1.5rem] text-[var(--gold-light)]">
                        {totalBooked}
                      </strong>
                      <span className="text-[0.82rem] text-[var(--text-muted)]">
                        Booked Calendar Slots
                      </span>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                      <strong className="block text-[1.5rem] text-[var(--gold-light)]">
                        {transactions.length}
                      </strong>
                      <span className="text-[0.82rem] text-[var(--text-muted)]">
                        Student Transactions
                      </span>
                    </div>
                  </div>

                  {/* Enrollment Availability & Vacation Controls */}
                  <div className="mb-6 rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-5">
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                          Enrollment Availability &amp; Vacation Controls
                        </h4>
                        <p className="mb-0 mt-1 text-[0.82rem] text-[var(--text-muted)]">
                          Pause Online 1-on-1, Face-to-Face, or both anytime
                          you&apos;re on vacation or adjusting your schedule.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            persistAvailability(
                              {
                                ...availabilityDraft,
                                onlineOpen: true,
                                f2fOpen: true,
                              },
                              'Both Online and Face-to-Face enrollments are now OPEN.'
                            )
                          }
                          className={`cursor-pointer rounded-lg px-3 py-1.5 text-[0.76rem] font-bold transition ${
                            availabilityDraft.onlineOpen &&
                            availabilityDraft.f2fOpen
                              ? 'mca-btn-primary'
                              : 'mca-btn-secondary'
                          }`}
                        >
                          Open Both
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            persistAvailability(
                              {
                                ...availabilityDraft,
                                onlineOpen: false,
                                f2fOpen: false,
                              },
                              'Both Online and Face-to-Face enrollments are now PAUSED (Vacation / Break).'
                            )
                          }
                          className={`cursor-pointer rounded-lg px-3 py-1.5 text-[0.76rem] font-bold transition ${
                            !availabilityDraft.onlineOpen &&
                            !availabilityDraft.f2fOpen
                              ? 'mca-btn-danger'
                              : 'mca-btn-secondary'
                          }`}
                        >
                          Pause Both (Vacation)
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            persistAvailability(
                              {
                                ...availabilityDraft,
                                onlineOpen: true,
                                f2fOpen: false,
                              },
                              'Online is OPEN while Face-to-Face is PAUSED.'
                            )
                          }
                          className={`cursor-pointer rounded-lg px-3 py-1.5 text-[0.76rem] font-bold transition ${
                            availabilityDraft.onlineOpen &&
                            !availabilityDraft.f2fOpen
                              ? 'mca-btn-primary'
                              : 'mca-btn-secondary'
                          }`}
                        >
                          Online Only
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            persistAvailability(
                              {
                                ...availabilityDraft,
                                onlineOpen: false,
                                f2fOpen: true,
                              },
                              'Face-to-Face is OPEN while Online is PAUSED.'
                            )
                          }
                          className={`cursor-pointer rounded-lg px-3 py-1.5 text-[0.76rem] font-bold transition ${
                            !availabilityDraft.onlineOpen &&
                            availabilityDraft.f2fOpen
                              ? 'mca-btn-primary'
                              : 'mca-btn-secondary'
                          }`}
                        >
                          F2F Only
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {/* Online 1-on-1 Toggle Card */}
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <div>
                            <strong className="block text-[0.95rem]">
                              Online 1-on-1 Coaching
                            </strong>
                            <span
                              className={`inline-flex items-center gap-1 text-[0.76rem] font-bold ${
                                availabilityDraft.onlineOpen
                                  ? 'text-[var(--green)]'
                                  : 'text-[var(--red)]'
                              }`}
                            >
                              {availabilityDraft.onlineOpen ? (
                                <>
                                  <PlayCircle className="h-3.5 w-3.5" />
                                  Open for Booking
                                </>
                              ) : (
                                <>
                                  <PauseCircle className="h-3.5 w-3.5" />
                                  Paused / Closed
                                </>
                              )}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const nextOpen = !availabilityDraft.onlineOpen;
                              persistAvailability(
                                {
                                  ...availabilityDraft,
                                  onlineOpen: nextOpen,
                                },
                                `Online 1-on-1 Coaching is now ${nextOpen ? 'OPEN' : 'PAUSED'}.`
                              );
                            }}
                            className={`cursor-pointer rounded-lg px-3.5 py-2 text-[0.78rem] font-bold transition ${
                              availabilityDraft.onlineOpen
                                ? 'mca-btn-danger'
                                : 'mca-btn-primary'
                            }`}
                          >
                            {availabilityDraft.onlineOpen
                              ? 'Pause Online'
                              : 'Open Online'}
                          </button>
                        </div>
                        <label className="mb-1 block text-[0.76rem] font-semibold text-[var(--text-muted)]">
                          Reason / Notice when Paused
                        </label>
                        <textarea
                          rows={2}
                          className="mca-input text-[0.82rem]"
                          placeholder="e.g., Online booking is temporarily paused. Please check back soon."
                          value={availabilityDraft.onlineClosedReason}
                          onChange={(e) =>
                            setAvailabilityDraft((prev) => ({
                              ...prev,
                              onlineClosedReason: e.target.value,
                            }))
                          }
                        />
                      </div>

                      {/* Face-to-Face Toggle Card */}
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <div>
                            <strong className="block text-[0.95rem]">
                              Face-to-Face Classes
                            </strong>
                            <span
                              className={`inline-flex items-center gap-1 text-[0.76rem] font-bold ${
                                availabilityDraft.f2fOpen
                                  ? 'text-[var(--green)]'
                                  : 'text-[var(--red)]'
                              }`}
                            >
                              {availabilityDraft.f2fOpen ? (
                                <>
                                  <PlayCircle className="h-3.5 w-3.5" />
                                  Open for Enrollment
                                </>
                              ) : (
                                <>
                                  <PauseCircle className="h-3.5 w-3.5" />
                                  Paused / Closed
                                </>
                              )}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const nextOpen = !availabilityDraft.f2fOpen;
                              persistAvailability(
                                {
                                  ...availabilityDraft,
                                  f2fOpen: nextOpen,
                                },
                                `Face-to-Face Classes are now ${nextOpen ? 'OPEN' : 'PAUSED'}.`
                              );
                            }}
                            className={`cursor-pointer rounded-lg px-3.5 py-2 text-[0.78rem] font-bold transition ${
                              availabilityDraft.f2fOpen
                                ? 'mca-btn-danger'
                                : 'mca-btn-primary'
                            }`}
                          >
                            {availabilityDraft.f2fOpen
                              ? 'Pause F2F'
                              : 'Open F2F'}
                          </button>
                        </div>
                        <label className="mb-1 block text-[0.76rem] font-semibold text-[var(--text-muted)]">
                          Reason / Notice when Paused
                        </label>
                        <textarea
                          rows={2}
                          className="mca-input text-[0.82rem]"
                          placeholder="e.g., Face-to-Face enrollment is temporarily paused. Please check back soon."
                          value={availabilityDraft.f2fClosedReason}
                          onChange={(e) =>
                            setAvailabilityDraft((prev) => ({
                              ...prev,
                              f2fClosedReason: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleSaveAvailability}
                        className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2 text-[0.82rem] font-bold"
                      >
                        Save Reason Notices
                      </button>
                      {feedback.availability && (
                        <span className="text-[0.82rem] font-semibold text-[var(--green)]">
                          {feedback.availability}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-5">
                    <h4 className="mb-3 text-base font-extrabold text-[var(--gold-light)]">
                      Quick Actions
                    </h4>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('tab-transactions')}
                        className="mca-btn-primary cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold"
                      >
                        View Student Transactions ({transactions.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('tab-assets')}
                        className="mca-btn-secondary cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold"
                      >
                        Embed Logo &amp; Coach Photo Into Code
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('tab-gallery')}
                        className="mca-btn-secondary cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold"
                      >
                        Manage Gallery, Achievements &amp; Photos
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('tab-merch')}
                        className="mca-btn-secondary cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold"
                      >
                        Manage Merchandise &amp; Prices
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('tab-classes')}
                        className="mca-btn-secondary cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold"
                      >
                        Edit Class Times &amp; Elite TBA
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('tab-calendar')}
                        className="mca-btn-secondary cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold"
                      >
                        Manage Online Calendar Slots
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('tab-f2f')}
                        className="mca-btn-secondary cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold"
                      >
                        F2F Dates &amp; GCash / Wise
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('tab-vouchers')}
                        className="mca-btn-secondary cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold"
                      >
                        Vouchers &amp; Student Accounts ({enrollees.length} accounts ·{' '}
                        {vouchers.filter((v) => v.active).length} active)
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('elite')}
                        className="cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold text-[var(--text-muted)] hover:text-[var(--gold-light)]"
                      >
                        Preview Elite Class Page →
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'tab-transactions' && (
                <div>
                  <h2 className="mb-2 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                    Student Transactions
                  </h2>
                  <p className="mb-5 text-[0.88rem] text-[var(--text-muted)]">
                    Review all Online 1-on-1 bookings, Face-to-Face batch
                    enrollments, and Merchandise orders. Updating a status
                    immediately reflects in the student&apos;s{' '}
                    <strong>My Account</strong> page.
                  </p>

                  {/* Summary Strip */}
                  <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3.5">
                      <strong className="block text-[1.35rem] text-[var(--gold-light)]">
                        {transactions.length}
                      </strong>
                      <span className="text-[0.76rem] text-[var(--text-muted)]">
                        All Records
                      </span>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3.5">
                      <strong className="block text-[1.35rem] text-[var(--amber)]">
                        {
                          transactions.filter(
                            (t) =>
                              t.status === 'Pending' ||
                              t.status === 'Order Placed' ||
                              t.status === 'Preparing'
                          ).length
                        }
                      </strong>
                      <span className="text-[0.76rem] text-[var(--text-muted)]">
                        To Process
                      </span>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3.5">
                      <strong className="block text-[1.35rem] text-[var(--green)]">
                        {
                          transactions.filter(
                            (t) =>
                              t.status === 'Confirmed' ||
                              t.status === 'Ready for Pick-up' ||
                              t.status === 'Shipped'
                          ).length
                        }
                      </strong>
                      <span className="text-[0.76rem] text-[var(--text-muted)]">
                        Confirmed / In Transit
                      </span>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3.5">
                      <strong className="block text-[1.35rem] text-[var(--text)]">
                        {
                          transactions.filter(
                            (t) =>
                              isTransactionPrevious(t.status) &&
                              t.status !== 'Cancelled'
                          ).length
                        }
                      </strong>
                      <span className="text-[0.76rem] text-[var(--text-muted)]">
                        Done / Delivered
                      </span>
                    </div>
                  </div>

                  {/* Active vs Completed & Archived Switcher */}
                  {(() => {
                    const activeCount = transactions.filter(
                      (t) => !isTransactionPrevious(t.status)
                    ).length;
                    const completedCount = transactions.filter((t) =>
                      isTransactionPrevious(t.status)
                    ).length;
                    const VIEW_TABS: {
                      key: 'active' | 'completed' | 'all';
                      label: string;
                      count: number;
                    }[] = [
                      { key: 'active', label: 'Active Queue', count: activeCount },
                      {
                        key: 'completed',
                        label: 'Completed & Archived',
                        count: completedCount,
                      },
                      { key: 'all', label: 'All Records', count: transactions.length },
                    ];

                    return (
                      <div
                        className="mb-4 flex flex-wrap gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-1"
                        role="tablist"
                        aria-label="Transaction View"
                      >
                        {VIEW_TABS.map((vt) => {
                          const active = txViewTab === vt.key;
                          return (
                            <button
                              key={vt.key}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => {
                                setTxViewTab(vt.key);
                                setTxPage(1);
                              }}
                              className={`flex-1 cursor-pointer whitespace-nowrap rounded-lg px-3 py-2 text-[0.78rem] font-bold transition ${
                                active
                                  ? 'mca-btn-primary'
                                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                              }`}
                            >
                              {vt.label}{' '}
                              <span className="ml-1 opacity-80">
                                ({vt.count})
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}

                  {/* Search + Type + Status Filters */}
                  <div className="mb-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-3">
                    <input
                      type="text"
                      className="mca-input min-w-[200px] flex-1 py-1.5 text-[0.82rem]"
                      placeholder="Search student, contact, program, or ref..."
                      value={txSearch}
                      onChange={(e) => {
                        setTxSearch(e.target.value);
                        setTxPage(1);
                      }}
                    />

                    <div className="flex flex-wrap items-center gap-1">
                      {(
                        [
                          { key: 'all', label: 'All' },
                          { key: 'online', label: 'Online' },
                          { key: 'f2f', label: 'F2F' },
                          { key: 'merch', label: 'Merch' },
                        ] as { key: 'all' | TransactionType; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => {
                            setTxTypeFilter(opt.key);
                            setTxPage(1);
                          }}
                          className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-[0.74rem] font-bold transition ${
                            txTypeFilter === opt.key
                              ? 'mca-btn-primary'
                              : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--border-gold)]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <select
                      id="adminTxStatusFilter"
                      aria-label="Filter by status"
                      className="mca-select-compact rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[0.74rem] font-bold text-[var(--text)]"
                      value={txStatusFilter}
                      onChange={(e) => {
                        setTxStatusFilter(
                          e.target.value as 'all' | TransactionStatus
                        );
                        setTxPage(1);
                      }}
                    >
                      <option value="all">All Statuses</option>
                      <optgroup label="Enrollments">
                        {ENROLLMENT_STATUSES.map((st) => (
                          <option key={`enr-${st}`} value={st}>
                            {st}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Merchandise Orders">
                        {MERCH_ORDER_STATUSES.filter(
                          (st) => st !== 'Cancelled'
                        ).map((st) => (
                          <option key={`merch-${st}`} value={st}>
                            {st}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>

                  {/* List with Pagination (10 per page) */}
                  {(() => {
                    const q = txSearch.trim().toLowerCase();
                    const filtered = [...transactions]
                      .sort(
                        (a, b) =>
                          new Date(b.createdAt).getTime() -
                          new Date(a.createdAt).getTime()
                      )
                      .filter((tx) => {
                        if (
                          txViewTab === 'active' &&
                          isTransactionPrevious(tx.status)
                        ) {
                          return false;
                        }
                        if (
                          txViewTab === 'completed' &&
                          !isTransactionPrevious(tx.status)
                        ) {
                          return false;
                        }
                        if (txTypeFilter !== 'all' && tx.type !== txTypeFilter) {
                          return false;
                        }
                        if (
                          txStatusFilter !== 'all' &&
                          tx.status !== txStatusFilter
                        ) {
                          return false;
                        }
                        if (q) {
                          const haystack = [
                            tx.studentName,
                            tx.contact,
                            tx.title,
                            tx.details,
                            tx.paymentMode,
                            tx.status,
                          ]
                            .join(' ')
                            .toLowerCase();
                          if (!haystack.includes(q)) return false;
                        }
                        return true;
                      });

                    if (filtered.length === 0) {
                      return (
                        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-alt)] p-8 text-center text-[0.88rem] text-[var(--text-muted)]">
                          {txViewTab === 'active' && !q
                            ? 'All caught up! No active transactions waiting right now. Completed & cancelled records are stored in the Completed & Archived tab.'
                            : 'No transactions match your current filters.'}
                        </div>
                      );
                    }

                    const PAGE_SIZE = 10;
                    const totalPages = Math.max(
                      1,
                      Math.ceil(filtered.length / PAGE_SIZE)
                    );
                    const safePage = Math.min(txPage, totalPages);
                    const startIdx = (safePage - 1) * PAGE_SIZE;
                    const pageItems = filtered.slice(
                      startIdx,
                      startIdx + PAGE_SIZE
                    );

                    return (
                      <div>
                        <div className="space-y-2.5">
                          {pageItems.map((tx) => (
                            <div
                              key={tx.id}
                              className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] px-4 py-3"
                            >
                              <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                                <div className="min-w-0 flex-1">
                                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                                    <span className="rounded-md border border-[var(--border-gold)] bg-[rgba(212,175,55,0.12)] px-2 py-0.5 text-[0.68rem] font-bold text-[var(--gold-light)]">
                                      {getTransactionTypeLabel(tx.type)}
                                    </span>
                                    <span
                                      className={`${getTransactionStatusClasses(tx.status)} rounded-full px-2 py-0.5 text-[0.68rem] font-bold`}
                                    >
                                      {tx.status}
                                    </span>
                                    <span className="text-[0.72rem] text-[var(--text-muted)]">
                                      {formatTransactionDate(tx.createdAt)}
                                    </span>
                                    {!tx.studentId && (
                                      <span className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[0.66rem] font-semibold text-[var(--text-muted)]">
                                        Guest
                                      </span>
                                    )}
                                  </div>
                                  <h4 className="m-0 text-[0.94rem] font-extrabold leading-snug">
                                    {tx.title} —{' '}
                                    <span className="text-[var(--gold-light)]">
                                      {tx.amount}
                                    </span>
                                  </h4>
                                  <p className="mb-1 mt-0.5 text-[0.78rem] text-[var(--text-muted)]">
                                    {tx.details}
                                  </p>
                                  <div className="flex flex-wrap gap-x-3.5 gap-y-0.5 text-[0.74rem] text-[var(--text-muted)]">
                                    <span>
                                      Student:{' '}
                                      <strong className="text-[var(--text)]">
                                        {tx.studentName}
                                      </strong>
                                    </span>
                                    {tx.parentEmail && (
                                      <span>
                                        Account:{' '}
                                        <strong className="text-[var(--text)]">
                                          {tx.parentEmail}
                                        </strong>
                                      </span>
                                    )}
                                    <span>
                                      Contact:{' '}
                                      <strong className="text-[var(--text)]">
                                        {tx.contact}
                                      </strong>
                                    </span>
                                    <span>
                                      Payment:{' '}
                                      <strong className="text-[var(--text)]">
                                        {tx.paymentMode}
                                      </strong>
                                    </span>
                                  </div>
                                </div>

                                <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-[var(--border)] pt-2.5 lg:border-t-0 lg:pt-0">
                                  <select
                                    aria-label={`Status for ${tx.studentName}`}
                                    value={tx.status}
                                    onChange={(e) =>
                                      onUpdateTransactionStatus(
                                        tx.id,
                                        e.target.value as TransactionStatus
                                      )
                                    }
                                    className="mca-select-compact rounded-lg border border-[var(--border-gold)] bg-[var(--surface)] px-2.5 py-1.5 text-[0.74rem] font-bold text-[var(--text)]"
                                  >
                                    {getTransactionStatusOptions(tx.type).map(
                                      (opt) => (
                                        <option key={opt} value={opt}>
                                          {opt}
                                        </option>
                                      )
                                    )}
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() => onDeleteTransaction(tx.id)}
                                    className="mca-btn-danger cursor-pointer rounded-lg px-2.5 py-1.5 text-[0.74rem] font-bold transition hover:brightness-105"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {totalPages > 1 && (
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] px-4 py-2.5 text-[0.78rem]">
                            <span className="text-[var(--text-muted)]">
                              Showing{' '}
                              <strong className="text-[var(--text)]">
                                {startIdx + 1}–
                                {Math.min(
                                  startIdx + PAGE_SIZE,
                                  filtered.length
                                )}
                              </strong>{' '}
                              of{' '}
                              <strong className="text-[var(--text)]">
                                {filtered.length}
                              </strong>
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={safePage <= 1}
                                onClick={() =>
                                  setTxPage(Math.max(1, safePage - 1))
                                }
                                className="mca-btn-secondary cursor-pointer rounded-lg px-2.5 py-1 text-[0.74rem] font-bold disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                ← Prev
                              </button>
                              <span className="px-2 font-bold text-[var(--gold-light)]">
                                {safePage} / {totalPages}
                              </span>
                              <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() =>
                                  setTxPage(Math.min(totalPages, safePage + 1))
                                }
                                className="mca-btn-secondary cursor-pointer rounded-lg px-2.5 py-1 text-[0.74rem] font-bold disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                Next →
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}

              {activeTab === 'tab-inquiries' && (
                <div>
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="mb-1 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                        Student Inquiries &amp; Replies
                      </h2>
                      <p className="m-0 max-w-[65ch] text-[0.86rem] text-[var(--text-muted)]">
                        Review inquiries submitted by registered enrollees and
                        post replies that appear directly in their{' '}
                        <strong className="text-[var(--gold-light)]">
                          My Account
                        </strong>{' '}
                        dashboard.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'Pending', 'Replied', 'Closed'] as const).map(
                        (st) => {
                          const count =
                            st === 'all'
                              ? inquiries.length
                              : inquiries.filter((i) => i.status === st).length;
                          const active = inquiryFilter === st;
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setInquiryFilter(st)}
                              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-[0.76rem] font-bold transition ${
                                active
                                  ? 'mca-btn-primary border-transparent'
                                  : 'border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] hover:border-[var(--border-gold)]'
                              }`}
                            >
                              {st === 'all' ? 'All' : st} ({count})
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {feedback.inquiries && (
                    <p className="mb-3 text-[0.84rem] font-semibold text-[var(--green)]">
                      {feedback.inquiries}
                    </p>
                  )}

                  {(() => {
                    const filtered =
                      inquiryFilter === 'all'
                        ? inquiries
                        : inquiries.filter((i) => i.status === inquiryFilter);

                    if (filtered.length === 0) {
                      return (
                        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-alt)] p-8 text-center text-[0.88rem] text-[var(--text-muted)]">
                          No inquiries found in this view.
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-4">
                        {filtered.map((inq) => {
                          const pillClass =
                            inq.status === 'Replied'
                              ? 'bg-[rgba(52,211,153,0.16)] text-[var(--green)]'
                              : inq.status === 'Closed'
                                ? 'bg-[rgba(148,163,184,0.18)] text-[var(--text-muted)]'
                                : 'bg-[rgba(251,191,36,0.16)] text-[var(--amber)]';
                          const draftValue =
                            replyDrafts[inq.id] ?? inq.adminReply ?? '';

                          return (
                            <div
                              key={inq.id}
                              className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4"
                            >
                              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="rounded-md bg-[var(--surface)] px-2 py-0.5 text-[0.72rem] font-bold text-[var(--gold-light)]">
                                    {inq.inquiryType}
                                  </span>
                                  <span
                                    className={`${pillClass} rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold`}
                                  >
                                    {inq.status}
                                  </span>
                                  <span className="text-[0.75rem] text-[var(--text-muted)]">
                                    {formatTransactionDate(inq.createdAt)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateInquiryStatus?.(
                                        inq.id,
                                        inq.status === 'Closed'
                                          ? inq.adminReply
                                            ? 'Replied'
                                            : 'Pending'
                                          : 'Closed'
                                      )
                                    }
                                    className="mca-btn-secondary cursor-pointer rounded-lg px-2.5 py-1 text-[0.74rem] font-bold"
                                  >
                                    {inq.status === 'Closed'
                                      ? 'Reopen'
                                      : 'Mark Closed'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onDeleteInquiry?.(inq.id)}
                                    className="mca-btn-danger cursor-pointer rounded-lg px-2.5 py-1 text-[0.74rem] font-bold"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>

                              <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.78rem] text-[var(--text-muted)]">
                                <span>
                                  Name:{' '}
                                  <strong className="text-[var(--text)]">
                                    {inq.studentName}
                                  </strong>
                                </span>
                                <span>
                                  Email:{' '}
                                  <strong className="text-[var(--text)]">
                                    {inq.email}
                                  </strong>
                                </span>
                                <span>
                                  Mobile:{' '}
                                  <strong className="text-[var(--text)]">
                                    {inq.mobile}
                                  </strong>
                                </span>
                                {inq.whatsapp && (
                                  <span>
                                    WhatsApp:{' '}
                                    <strong className="text-[var(--text)]">
                                      {inq.whatsapp}
                                    </strong>
                                  </span>
                                )}
                              </div>

                              <div className="mb-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                                <p className="m-0 whitespace-pre-line text-[0.88rem] leading-relaxed text-[var(--text)]">
                                  {inq.message}
                                </p>
                              </div>

                              <div>
                                <label
                                  htmlFor={`inq-reply-${inq.id}`}
                                  className="mb-1 block text-[0.76rem] font-bold uppercase tracking-[0.06em] text-[var(--gold-light)]"
                                >
                                  Coach Reply (Visible in Student Account)
                                </label>
                                <textarea
                                  id={`inq-reply-${inq.id}`}
                                  rows={2}
                                  className="mca-input mb-2"
                                  placeholder="Type your response here..."
                                  value={draftValue}
                                  onChange={(e) =>
                                    setReplyDrafts((prev) => ({
                                      ...prev,
                                      [inq.id]: e.target.value,
                                    }))
                                  }
                                />
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[0.74rem] text-[var(--text-muted)]">
                                    {inq.repliedAt
                                      ? `Last replied: ${formatTransactionDate(inq.repliedAt)}`
                                      : 'Not yet replied'}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={!draftValue.trim()}
                                    onClick={() => {
                                      if (!draftValue.trim()) return;
                                      onReplyInquiry?.(inq.id, draftValue);
                                      setTabFeedback(
                                        'inquiries',
                                        `Reply sent to ${inq.studentName}! They can now view it in My Account.`
                                      );
                                    }}
                                    className="mca-btn-primary cursor-pointer rounded-lg px-4 py-1.5 text-[0.8rem] font-bold disabled:cursor-not-allowed disabled:opacity-45"
                                  >
                                    {inq.adminReply
                                      ? 'Update Reply'
                                      : 'Send Reply'}
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}

              {activeTab === 'tab-gallery' && (
                <div>
                  <h2 className="mb-2 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                    Gallery, Achievements &amp; Training Photos
                  </h2>
                  <p className="mb-5 text-[0.88rem] text-[var(--text-muted)]">
                    Upload or replace photos for Face to Face, Online, Students
                    Achievements &amp; Play, Tournaments, Sports Clinic &amp;
                    Workshop, and Officiating. Changes appear on the Gallery
                    page.
                  </p>

                  <div className="mb-6 rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-4">
                    <h3 className="mb-1.5 text-base font-extrabold text-[var(--gold-light)]">
                      ⚡ Quick Multi-Photo Batch Uploader (Multiple Select)
                    </h3>
                    <p className="mb-3 text-[0.82rem] text-[var(--text-muted)]">
                      Select multiple photos at once from your device to
                      instantly add them in bulk!
                    </p>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      <label className="mca-btn-primary flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-center text-[0.8rem] font-bold transition hover:brightness-105">
                        <span>📁 Bulk Face to Face</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => handleBulkGalleryUpload('f2f', e)}
                        />
                      </label>
                      <label className="mca-btn-secondary flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-center text-[0.8rem] font-bold transition hover:brightness-105">
                        <span>📁 Bulk Online</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => handleBulkGalleryUpload('online', e)}
                        />
                      </label>
                      <label className="mca-btn-secondary flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-center text-[0.8rem] font-bold transition hover:brightness-105">
                        <span>📁 Bulk Students Achievements &amp; Play</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) =>
                            handleBulkGalleryUpload('achievements', e)
                          }
                        />
                      </label>
                      <label className="mca-btn-secondary flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-center text-[0.8rem] font-bold transition hover:brightness-105">
                        <span>📁 Bulk Tournaments</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) =>
                            handleBulkGalleryUpload('tournaments', e)
                          }
                        />
                      </label>
                      <label className="mca-btn-secondary flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-center text-[0.8rem] font-bold transition hover:brightness-105">
                        <span>📁 Bulk Sports Clinic &amp; Workshop</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => handleBulkGalleryUpload('clinic', e)}
                        />
                      </label>
                      <label className="mca-btn-secondary flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-center text-[0.8rem] font-bold transition hover:brightness-105">
                        <span>📁 Bulk Officiating</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) =>
                            handleBulkGalleryUpload('officiating', e)
                          }
                        />
                      </label>
                    </div>
                  </div>

                  {/* Sticky Save & Category Filter Toolbar */}
                  {(() => {
                    const GALLERY_CAT_TABS: {
                      id: 'all' | 'featured' | GalleryItem['cat'];
                      label: string;
                    }[] = [
                      { id: 'all', label: 'All' },
                      { id: 'featured', label: '★ Highlights' },
                      { id: 'f2f', label: 'Face to Face' },
                      { id: 'online', label: 'Online' },
                      {
                        id: 'achievements',
                        label: 'Students Achievements & Play',
                      },
                      { id: 'tournaments', label: 'Tournaments' },
                      { id: 'clinic', label: 'Sports Clinic & Workshop' },
                      { id: 'officiating', label: 'Officiating' },
                    ];
                    const visibleItems =
                      galleryFilterCat === 'all'
                        ? galleryDraft
                        : galleryFilterCat === 'featured'
                          ? galleryDraft.filter((g) => Boolean(g.featured))
                          : galleryDraft.filter(
                              (g) => g.cat === galleryFilterCat
                            );
                    const visibleIds = visibleItems.map((g) => g.id);

                    return (
                      <>
                        <div className="sticky top-2 z-20 mb-4 rounded-xl border border-[var(--border-gold)] bg-[var(--surface)]/95 p-3 shadow-md backdrop-blur-xs">
                          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="m-0 text-[0.95rem] font-extrabold text-[var(--text)]">
                                Photos ({visibleItems.length}
                                {galleryFilterCat !== 'all'
                                  ? ` of ${galleryDraft.length}`
                                  : ''}
                                )
                              </h3>
                              <span className="text-[0.74rem] text-[var(--text-muted)]">
                                Click ★ to select Academy Highlights · Drag or use ← → to sort
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleAddGalleryItem(
                                    galleryFilterCat === 'all' ||
                                      galleryFilterCat === 'featured'
                                      ? 'f2f'
                                      : galleryFilterCat,
                                    galleryFilterCat === 'featured'
                                  )
                                }
                                className="mca-btn-secondary cursor-pointer rounded-lg px-3 py-1.5 text-[0.78rem] font-bold"
                              >
                                + Add Photo
                              </button>
                              <button
                                type="button"
                                onClick={handleSaveGallery}
                                className="mca-btn-primary cursor-pointer rounded-lg px-4 py-1.5 text-[0.8rem] font-bold transition hover:brightness-105"
                              >
                                Save Gallery
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {GALLERY_CAT_TABS.map((tab) => {
                              const count =
                                tab.id === 'all'
                                  ? galleryDraft.length
                                  : tab.id === 'featured'
                                    ? galleryDraft.filter((g) =>
                                        Boolean(g.featured)
                                      ).length
                                    : galleryDraft.filter(
                                        (g) => g.cat === tab.id
                                      ).length;
                              const active = galleryFilterCat === tab.id;
                              return (
                                <button
                                  key={tab.id}
                                  type="button"
                                  onClick={() => setGalleryFilterCat(tab.id)}
                                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[0.74rem] font-bold transition ${
                                    active
                                      ? 'mca-btn-primary border-transparent'
                                      : 'border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] hover:border-[var(--border-gold)] hover:text-[var(--text)]'
                                  }`}
                                >
                                  {tab.label} ({count})
                                </button>
                              );
                            })}
                          </div>

                          {feedback.gallery && (
                            <p className="mb-0 mt-2 text-[0.78rem] font-semibold text-[var(--green)]">
                              {feedback.gallery}
                            </p>
                          )}
                        </div>

                        {visibleItems.length === 0 ? (
                          <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-alt)] p-8 text-center text-[0.86rem] text-[var(--text-muted)]">
                            {galleryFilterCat === 'featured'
                              ? 'No highlight photos selected yet. Switch to All and click ★ on any photo card to add it to Academy Highlights.'
                              : 'No photos in this category yet. Use the Bulk Uploader above or click + Add Photo.'}
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                            {visibleItems.map((item, visibleIdx) => {
                              const realIdx = galleryDraft.findIndex(
                                (g) => g.id === item.id
                              );
                              const isDragging = draggedGalleryId === item.id;
                              const isDragOver =
                                dragOverGalleryId === item.id &&
                                draggedGalleryId !== item.id;

                              return (
                                <div
                                  key={item.id}
                                  draggable
                                  onDragStart={() =>
                                    setDraggedGalleryId(item.id)
                                  }
                                  onDragOver={(e) => {
                                    e.preventDefault();
                                    if (dragOverGalleryId !== item.id) {
                                      setDragOverGalleryId(item.id);
                                    }
                                  }}
                                  onDragLeave={() => {
                                    if (dragOverGalleryId === item.id) {
                                      setDragOverGalleryId(null);
                                    }
                                  }}
                                  onDrop={(e) => {
                                    e.preventDefault();
                                    if (draggedGalleryId) {
                                      handleReorderGalleryById(
                                        draggedGalleryId,
                                        item.id
                                      );
                                    }
                                    setDraggedGalleryId(null);
                                    setDragOverGalleryId(null);
                                  }}
                                  onDragEnd={() => {
                                    setDraggedGalleryId(null);
                                    setDragOverGalleryId(null);
                                  }}
                                  className={`group flex flex-col overflow-hidden rounded-xl border bg-[var(--bg-alt)] transition ${
                                    isDragOver
                                      ? 'scale-[1.02] border-[var(--gold)] ring-2 ring-[var(--gold)]/50'
                                      : item.featured
                                        ? 'border-[var(--border-gold)]'
                                        : 'border-[var(--border)]'
                                  } ${isDragging ? 'opacity-45' : ''}`}
                                >
                                  {/* Compact Thumbnail Preview */}
                                  <div className="relative aspect-[4/3] w-full cursor-grab overflow-hidden bg-[var(--surface)] active:cursor-grabbing">
                                    {item.imageDataUrl ? (
                                      <img
                                        src={item.imageDataUrl}
                                        alt={item.title}
                                        loading="lazy"
                                        decoding="async"
                                        draggable={false}
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <div className="flex h-full w-full items-center justify-center text-3xl text-[var(--gold-light)]">
                                        {item.icon}
                                      </div>
                                    )}

                                    {/* Order Badge + Drag Grip */}
                                    <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[0.68rem] font-extrabold text-white backdrop-blur-xs">
                                      <GripVertical
                                        className="h-3 w-3 text-white/75"
                                        aria-hidden="true"
                                      />
                                      #{visibleIdx + 1}
                                    </span>

                                    {/* Highlight Star Toggle */}
                                    <button
                                      type="button"
                                      title={
                                        item.featured
                                          ? 'Remove from Academy Highlights'
                                          : 'Add to Academy Highlights'
                                      }
                                      aria-label={
                                        item.featured
                                          ? 'Remove from Academy Highlights'
                                          : 'Add to Academy Highlights'
                                      }
                                      onClick={() => {
                                        const nextFeatured = !item.featured;
                                        const nextList = galleryDraft.map((g) =>
                                          g.id === item.id
                                            ? { ...g, featured: nextFeatured }
                                            : g
                                        );
                                        setGalleryDraft(nextList);
                                        onUpdateSiteData({
                                          ...siteData,
                                          gallery: cloneData(nextList),
                                        });
                                        setTabFeedback(
                                          'gallery',
                                          nextFeatured
                                            ? 'Added to Academy Highlights on the public Gallery page!'
                                            : 'Removed from Academy Highlights.'
                                        );
                                      }}
                                      className={`absolute right-1.5 top-1.5 inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 text-[0.68rem] font-extrabold backdrop-blur-xs transition ${
                                        item.featured
                                          ? 'border-[var(--gold)] bg-[var(--gold)] text-[#07142e]'
                                          : 'border-white/25 bg-black/65 text-white/90 hover:bg-black/85'
                                      }`}
                                    >
                                      <Star
                                        className={`h-3 w-3 ${
                                          item.featured ? 'fill-current' : ''
                                        }`}
                                      />
                                      {item.featured ? 'Highlight' : 'Highlight'}
                                    </button>
                                  </div>

                                  {/* Compact Controls */}
                                  <div className="flex flex-col gap-2 p-2">
                                    <select
                                      aria-label="Photo category"
                                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[0.72rem] font-semibold text-[var(--text)] focus:border-[var(--border-gold)] focus:outline-none"
                                      value={item.cat}
                                      onChange={(e) => {
                                        const nextCat = e.target
                                          .value as GalleryItem['cat'];
                                        const details =
                                          GALLERY_CATEGORY_DETAILS[nextCat];
                                        setGalleryDraft((prev) =>
                                          prev.map((g) =>
                                            g.id === item.id
                                              ? {
                                                  ...g,
                                                  cat: nextCat,
                                                  icon: details.icon,
                                                  subtitle: details.label,
                                                  title: details.title,
                                                  desc: details.desc,
                                                }
                                              : g
                                          )
                                        );
                                      }}
                                    >
                                      <option value="f2f">Face to Face</option>
                                      <option value="online">Online</option>
                                      <option value="achievements">
                                        Students Achievements &amp; Play
                                      </option>
                                      <option value="tournaments">
                                        Tournaments
                                      </option>
                                      <option value="clinic">
                                        Sports Clinic &amp; Workshop
                                      </option>
                                      <option value="officiating">
                                        Officiating
                                      </option>
                                    </select>

                                    <div className="flex items-center justify-between gap-1">
                                      <div className="flex gap-1">
                                        <button
                                          type="button"
                                          disabled={visibleIdx === 0}
                                          onClick={() =>
                                            handleStepGalleryInFilter(
                                              item.id,
                                              visibleIds,
                                              -1
                                            )
                                          }
                                          aria-label="Move photo earlier"
                                          title="Move left / earlier"
                                          className="mca-btn-secondary grid h-7 w-7 cursor-pointer place-items-center rounded-md disabled:cursor-not-allowed disabled:opacity-35"
                                        >
                                          <ArrowLeft className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          disabled={
                                            visibleIdx ===
                                            visibleItems.length - 1
                                          }
                                          onClick={() =>
                                            handleStepGalleryInFilter(
                                              item.id,
                                              visibleIds,
                                              1
                                            )
                                          }
                                          aria-label="Move photo later"
                                          title="Move right / later"
                                          className="mca-btn-secondary grid h-7 w-7 cursor-pointer place-items-center rounded-md disabled:cursor-not-allowed disabled:opacity-35"
                                        >
                                          <ArrowRight className="h-3.5 w-3.5" />
                                        </button>
                                      </div>

                                      <div className="flex gap-1">
                                        <label
                                          title="Replace photo"
                                          aria-label="Replace photo"
                                          className="mca-btn-secondary grid h-7 w-7 cursor-pointer place-items-center rounded-md"
                                        >
                                          <Upload className="h-3.5 w-3.5" />
                                          <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                              if (realIdx >= 0) {
                                                handleGalleryImageUpload(
                                                  realIdx,
                                                  e
                                                );
                                              }
                                            }}
                                          />
                                        </label>
                                        <button
                                          type="button"
                                          title="Delete photo"
                                          aria-label="Delete photo"
                                          onClick={() =>
                                            setGalleryDraft((prev) =>
                                              prev.filter(
                                                (g) => g.id !== item.id
                                              )
                                            )
                                          }
                                          className="mca-btn-danger grid h-7 w-7 cursor-pointer place-items-center rounded-md"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}

              {activeTab === 'tab-merch' && (
                <div>
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="mb-1 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                        Merchandise &amp; Prices
                      </h2>
                      <p className="m-0 max-w-[65ch] text-[0.86rem] text-[var(--text-muted)]">
                        Upload or replace product photos, adjust prices, sizes,
                        and stock status for the MCA Merch page.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleAddMerchItem}
                        className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2 text-[0.84rem] font-bold"
                      >
                        + Add Merch Item
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('merch')}
                        className="cursor-pointer rounded-[10px] px-3 py-2 text-[0.84rem] font-bold text-[var(--gold-light)] hover:underline"
                      >
                        Preview Merch Page →
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {merchDraft.map((item, idx) => {
                      const updateItem = <K extends keyof MerchItem>(
                        field: K,
                        val: MerchItem[K]
                      ) => {
                        setMerchDraft((prev) =>
                          prev.map((m, i) =>
                            i === idx ? { ...m, [field]: val } : m
                          )
                        );
                      };

                      return (
                        <div
                          key={item.id}
                          className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4"
                        >
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <strong className="text-[0.95rem] text-[var(--gold-light)]">
                                {item.name || `Item ${idx + 1}`}
                              </strong>
                              <span className="text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                {item.price}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateItem('featured', !item.featured)
                                }
                                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[0.74rem] font-bold ${
                                  item.featured
                                    ? 'mca-btn-primary'
                                    : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]'
                                }`}
                              >
                                {item.featured ? '★ Featured' : '☆ Feature'}
                              </button>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveMerchItem(idx, -1)}
                                className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[0.74rem] font-bold disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={idx === merchDraft.length - 1}
                                onClick={() => handleMoveMerchItem(idx, 1)}
                                className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[0.74rem] font-bold disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setMerchDraft((prev) =>
                                    prev.filter((_, i) => i !== idx)
                                  )
                                }
                                className="cursor-pointer rounded-lg border border-[var(--red)] px-2.5 py-1 text-[0.74rem] font-bold text-[var(--red)] hover:bg-[rgba(248,113,113,0.12)]"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 md:grid-cols-[180px_1fr]">
                            <div>
                              <div className="mb-2 aspect-[4/3] w-full overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]">
                                {item.imageDataUrl ? (
                                  <img
                                    src={item.imageDataUrl}
                                    alt={item.name}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-[0.76rem] text-[var(--text-muted)]">
                                    No photo yet
                                  </div>
                                )}
                              </div>
                              <label className="mca-btn-secondary inline-flex w-full cursor-pointer items-center justify-center rounded-lg px-2.5 py-1.5 text-[0.76rem] font-bold">
                                {item.imageDataUrl
                                  ? 'Replace Photo'
                                  : 'Upload Photo'}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    compressImageFile(
                                      file,
                                      900,
                                      900,
                                      'image/jpeg',
                                      0.84,
                                      (dataUrl) =>
                                        updateItem('imageDataUrl', dataUrl)
                                    );
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              {item.imageDataUrl && (
                                <button
                                  type="button"
                                  onClick={() => updateItem('imageDataUrl', '')}
                                  className="mt-1.5 w-full cursor-pointer rounded-lg border border-[var(--border)] bg-transparent py-1 text-[0.72rem] font-semibold text-[var(--text-muted)] hover:text-[var(--red)]"
                                >
                                  Remove Photo
                                </button>
                              )}
                            </div>

                            <div className="space-y-3">
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                  <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                    Item Name
                                  </label>
                                  <input
                                    type="text"
                                    className="mca-input"
                                    value={item.name}
                                    onChange={(e) =>
                                      updateItem('name', e.target.value)
                                    }
                                  />
                                </div>
                                <div>
                                  <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                    Category
                                  </label>
                                  <input
                                    type="text"
                                    className="mca-input"
                                    placeholder="e.g. T-Shirt, Polo, Cap"
                                    value={item.category}
                                    onChange={(e) =>
                                      updateItem('category', e.target.value)
                                    }
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div>
                                  <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                    Price
                                  </label>
                                  <input
                                    type="text"
                                    className="mca-input"
                                    placeholder="e.g. ₱450"
                                    value={item.price}
                                    onChange={(e) =>
                                      updateItem('price', e.target.value)
                                    }
                                  />
                                </div>
                                <div>
                                  <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                    Status
                                  </label>
                                  <select
                                    className="mca-input"
                                    value={item.status}
                                    onChange={(e) =>
                                      updateItem(
                                        'status',
                                        e.target.value as MerchStatus
                                      )
                                    }
                                  >
                                    <option value="Available">Available</option>
                                    <option value="Pre-Order">Pre-Order</option>
                                    <option value="Sold Out">Sold Out</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                    Sizes (comma-separated)
                                  </label>
                                  <input
                                    type="text"
                                    className="mca-input"
                                    placeholder="XS, S, M, L, XL"
                                    value={item.sizes}
                                    onChange={(e) =>
                                      updateItem('sizes', e.target.value)
                                    }
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                  Description
                                </label>
                                <textarea
                                  rows={2}
                                  className="mca-input"
                                  value={item.desc}
                                  onChange={(e) =>
                                    updateItem('desc', e.target.value)
                                  }
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleSaveMerch}
                      className="mca-btn-primary cursor-pointer rounded-[10px] px-5 py-2.5 text-[0.88rem] font-bold"
                    >
                      Save All Merchandise
                    </button>
                    {feedback.merch && (
                      <p className="m-0 text-[0.85rem] text-[var(--green)]">
                        {feedback.merch}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'tab-assets' && (
                <div>
                  <h2 className="mb-2 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                    Logo &amp; Coach Photo (Embed Inside Code)
                  </h2>
                  <p className="mb-5 text-[0.88rem] text-[var(--text-muted)]">
                    Select your logo and photo from your computer/phone below.
                    Once uploaded, click{' '}
                    <strong>Download Standalone index.html</strong> so both
                    images are permanently baked right inside your HTML code.
                  </p>

                  <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <h4 className="mb-3 text-base font-extrabold text-[var(--gold-light)]">
                      1. Academy Logo
                    </h4>
                    <div className="mb-3 flex items-center gap-4 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3.5">
                      <img
                        src={logoSrc}
                        width={68}
                        height={68}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_LOGO_SVG;
                        }}
                        alt="Logo Preview"
                        className="h-[68px] w-[68px] rounded-full bg-white object-contain p-1 shadow-sm"
                      />
                      <div>
                        <strong>Current Crest Logo</strong>
                        <br />
                        <small className="text-[var(--text-muted)]">
                          Recommended: your square PNG/JPG crest
                        </small>
                      </div>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="text-[0.85rem] text-[var(--text-muted)]"
                    />
                  </div>

                  <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <h4 className="mb-3 text-base font-extrabold text-[var(--gold-light)]">
                      2. Home Page Photo
                    </h4>
                    <div className="mb-3 flex flex-wrap items-center gap-4 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3.5">
                      <div className="h-[84px] w-[112px] shrink-0 overflow-hidden rounded-[10px] border border-[var(--border-gold)] bg-[var(--bg-alt)]">
                        <img
                          src={homePhotoSrc}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_COACH_SVG;
                          }}
                          alt="Home Photo Preview"
                          className={`h-full w-full object-cover ${
                            (siteData.assets.homePhotoPos || 'top') === 'center'
                              ? 'object-center'
                              : siteData.assets.homePhotoPos === 'bottom'
                                ? 'object-bottom'
                                : 'object-top'
                          }`}
                        />
                      </div>
                      <div className="flex-1">
                        <strong>Shown on the Home Hero Card</strong>
                        <br />
                        <small className="text-[var(--text-muted)]">
                          Automatically fills edge-to-edge using the photo’s
                          shape
                        </small>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="text-[0.74rem] font-semibold text-[var(--text-muted)]">
                            Focus:
                          </span>
                          {(['top', 'center', 'bottom'] as PhotoPosition[]).map(
                            (pos) => {
                              const active =
                                (siteData.assets.homePhotoPos || 'top') === pos;
                              return (
                                <button
                                  key={pos}
                                  type="button"
                                  onClick={() =>
                                    onUpdateSiteData({
                                      ...siteData,
                                      assets: {
                                        ...siteData.assets,
                                        homePhotoPos: pos,
                                      },
                                    })
                                  }
                                  className={`cursor-pointer rounded-md px-2 py-0.5 text-[0.72rem] font-bold capitalize ${
                                    active
                                      ? 'mca-btn-primary'
                                      : 'mca-btn-secondary'
                                  }`}
                                >
                                  {pos}
                                </button>
                              );
                            }
                          )}
                          {siteData.assets.homePhotoDataUrl &&
                            siteData.assets.homePhotoDataUrl !==
                              DEFAULT_HOME_PHOTO_PATH && (
                              <button
                                type="button"
                                onClick={handleRemoveHomePhoto}
                                className="mca-btn-danger ml-2 cursor-pointer rounded-md px-2 py-0.5 text-[0.72rem] font-bold"
                              >
                                Reset to Default
                              </button>
                            )}
                        </div>
                      </div>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleHomePhotoUpload}
                      className="text-[0.85rem] text-[var(--text-muted)]"
                    />
                  </div>

                  <div className="mb-5 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <h4 className="mb-3 text-base font-extrabold text-[var(--gold-light)]">
                      3. About Coach Photo
                    </h4>
                    <div className="mb-3 flex flex-wrap items-center gap-4 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3.5">
                      <div className="h-[84px] w-[112px] shrink-0 overflow-hidden rounded-[10px] border border-[var(--border-gold)] bg-[var(--bg-alt)]">
                        <img
                          src={aboutCoachPhotoSrc}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_COACH_SVG;
                          }}
                          alt="About Coach Photo Preview"
                          className={`h-full w-full object-cover ${
                            (siteData.assets.aboutCoachPhotoPos || 'top') ===
                            'center'
                              ? 'object-center'
                              : siteData.assets.aboutCoachPhotoPos === 'bottom'
                                ? 'object-bottom'
                                : 'object-top'
                          }`}
                        />
                      </div>
                      <div className="flex-1">
                        <strong>Shown on the About Coach Page</strong>
                        <br />
                        <small className="text-[var(--text-muted)]">
                          Separate from Home photo · fills edge-to-edge cleanly
                        </small>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="text-[0.74rem] font-semibold text-[var(--text-muted)]">
                            Focus:
                          </span>
                          {(['top', 'center', 'bottom'] as PhotoPosition[]).map(
                            (pos) => {
                              const active =
                                (siteData.assets.aboutCoachPhotoPos ||
                                  'top') === pos;
                              return (
                                <button
                                  key={pos}
                                  type="button"
                                  onClick={() =>
                                    onUpdateSiteData({
                                      ...siteData,
                                      assets: {
                                        ...siteData.assets,
                                        aboutCoachPhotoPos: pos,
                                      },
                                    })
                                  }
                                  className={`cursor-pointer rounded-md px-2 py-0.5 text-[0.72rem] font-bold capitalize ${
                                    active
                                      ? 'mca-btn-primary'
                                      : 'mca-btn-secondary'
                                  }`}
                                >
                                  {pos}
                                </button>
                              );
                            }
                          )}
                          {siteData.assets.aboutCoachPhotoDataUrl &&
                            siteData.assets.aboutCoachPhotoDataUrl !==
                              DEFAULT_ABOUT_COACH_PHOTO_PATH && (
                              <button
                                type="button"
                                onClick={handleRemoveAboutCoachPhoto}
                                className="mca-btn-danger ml-2 cursor-pointer rounded-md px-2 py-0.5 text-[0.72rem] font-bold"
                              >
                                Reset to Default
                              </button>
                            )}
                        </div>
                      </div>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAboutCoachPhotoUpload}
                      className="text-[0.85rem] text-[var(--text-muted)]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={isExportingHtml}
                      onClick={handleDownloadStandaloneHtml}
                      className="mca-btn-primary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold disabled:cursor-wait disabled:opacity-75"
                    >
                      {isExportingHtml
                        ? exportProgress || 'Embedding all photos...'
                        : 'Download Standalone index.html (With Logo, Coach & Gallery Photos)'}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetAssets}
                      className="mca-btn-danger cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold"
                    >
                      Reset Images to Defaults
                    </button>
                  </div>
                  {feedback.assets && (
                    <p className="mt-3 text-[0.85rem] text-[var(--green)]">
                      {feedback.assets}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'tab-classes' && (
                <div>
                  <h2 className="mb-2 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                    Classes, Schedules &amp; Placement
                  </h2>
                  <p className="mb-5 text-[0.88rem] text-[var(--text-muted)]">
                    Change the days, time, venue, status, or rate of any
                    class—or change <strong>Where to Place on Website</strong>{' '}
                    to move your Advanced Class or Elite Class between pages.
                  </p>

                  <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <h4 className="mb-3 text-base font-extrabold text-[var(--gold-light)]">
                      Elite Section Header
                    </h4>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[0.84rem] font-semibold text-[var(--text-muted)]">
                          Section Title
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          value={eliteTitle}
                          onChange={(e) => setEliteTitle(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[0.84rem] font-semibold text-[var(--text-muted)]">
                          Section Subtitle
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          value={eliteSub}
                          onChange={(e) => setEliteSub(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {classesDraft.map((cls, idx) => {
                    const updateCls = <K extends keyof ClassProgram>(
                      field: K,
                      value: ClassProgram[K]
                    ) => {
                      setClassesDraft((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, [field]: value } : item
                        )
                      );
                    };

                    return (
                      <div
                        key={cls.id}
                        className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4"
                      >
                        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                          <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                            #{idx + 1} · {cls.title}
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveClass(idx, -1)}
                              className="mca-btn-secondary cursor-pointer rounded-lg px-2.5 py-1.5 text-[0.78rem] font-bold disabled:opacity-40"
                            >
                              ▲ Move Up
                            </button>
                            <button
                              type="button"
                              disabled={idx === classesDraft.length - 1}
                              onClick={() => handleMoveClass(idx, 1)}
                              className="mca-btn-secondary cursor-pointer rounded-lg px-2.5 py-1.5 text-[0.78rem] font-bold disabled:opacity-40"
                            >
                              ▼ Move Down
                            </button>
                            <button
                              type="button"
                              disabled={cls.isOnlineCalendar}
                              onClick={() => handleDeleteClass(idx)}
                              title={
                                cls.isOnlineCalendar
                                  ? 'Primary online calendar class'
                                  : 'Delete class'
                              }
                              className="mca-btn-danger cursor-pointer rounded-lg px-2.5 py-1.5 text-[0.78rem] font-bold disabled:opacity-40"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="mb-2.5">
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Class Title
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              value={cls.title}
                              onChange={(e) =>
                                updateCls('title', e.target.value)
                              }
                            />
                          </div>
                          <div className="mb-2.5">
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Category / Type
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              value={cls.type}
                              onChange={(e) =>
                                updateCls('type', e.target.value)
                              }
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="mb-2.5">
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Status
                            </label>
                            <select
                              className="mca-input"
                              value={cls.status}
                              onChange={(e) =>
                                updateCls('status', e.target.value)
                              }
                            >
                              <option value="Available">Available</option>
                              <option value="Awaiting Schedule">
                                Awaiting Schedule
                              </option>
                              <option value="TBA">TBA</option>
                              <option value="Closed">Closed</option>
                            </select>
                          </div>
                          <div className="mb-2.5">
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Where to Place on Website
                            </label>
                            <select
                              className="mca-input"
                              value={cls.placement}
                              onChange={(e) =>
                                updateCls(
                                  'placement',
                                  e.target.value as Placement
                                )
                              }
                            >
                              <option value="programs">
                                Programs &amp; Rates Page
                              </option>
                              <option value="elite">Elite Class Page</option>
                              <option value="both">Both Pages</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="mb-2.5">
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Schedule Days
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              value={cls.days}
                              onChange={(e) =>
                                updateCls('days', e.target.value)
                              }
                            />
                          </div>
                          <div className="mb-2.5">
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Class Time
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              value={cls.time}
                              onChange={(e) =>
                                updateCls('time', e.target.value)
                              }
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="mb-2.5">
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Sessions / Frequency
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              value={cls.sessions}
                              onChange={(e) =>
                                updateCls('sessions', e.target.value)
                              }
                            />
                          </div>
                          <div className="mb-2.5">
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Duration
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              value={cls.duration}
                              onChange={(e) =>
                                updateCls('duration', e.target.value)
                              }
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="mb-2.5">
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              {cls.isOnlineCalendar ||
                              (cls.type || '').toLowerCase().includes('online')
                                ? 'Venue / Platform'
                                : 'Venue'}
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              value={cls.venue}
                              onChange={(e) =>
                                updateCls('venue', e.target.value)
                              }
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="mb-2.5">
                              <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                                Rate
                              </label>
                              <input
                                type="text"
                                className="mca-input"
                                value={cls.rate}
                                onChange={(e) =>
                                  updateCls('rate', e.target.value)
                                }
                              />
                            </div>
                            <div className="mb-2.5">
                              <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                                Rate Note
                              </label>
                              <input
                                type="text"
                                className="mca-input"
                                value={cls.rateSub}
                                onChange={(e) =>
                                  updateCls('rateSub', e.target.value)
                                }
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div className="mb-2.5">
                            <label className="mb-1 block whitespace-nowrap text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Discount / Package Label
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              placeholder="e.g. 10-Session Package"
                              value={cls.promoLabel ?? ''}
                              onChange={(e) =>
                                updateCls('promoLabel', e.target.value)
                              }
                            />
                          </div>
                          <div className="mb-2.5">
                            <label className="mb-1 block whitespace-nowrap text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Discounted Rate
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              placeholder="e.g. ₱4,000 or ₱2,000"
                              value={cls.promoRate ?? ''}
                              onChange={(e) =>
                                updateCls('promoRate', e.target.value)
                              }
                            />
                          </div>
                          <div className="mb-2.5">
                            <label className="mb-1 block whitespace-nowrap text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Discount Note
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              placeholder="e.g. Save ₱1,000"
                              value={cls.promoNote ?? ''}
                              onChange={(e) =>
                                updateCls('promoNote', e.target.value)
                              }
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            Description
                          </label>
                          <textarea
                            rows={2}
                            className="mca-input"
                            value={cls.desc}
                            onChange={(e) => updateCls('desc', e.target.value)}
                          />
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleAddClass}
                      className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold"
                    >
                      + Add New Class
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveClasses}
                      className="mca-btn-primary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold"
                    >
                      Save All Classes &amp; Schedules
                    </button>
                  </div>
                  {feedback.classes && (
                    <p className="mt-3 text-[0.85rem] text-[var(--green)]">
                      {feedback.classes}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'tab-calendar' && (
                <div>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="m-0 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                      Online Calendar Time Slots (PHT)
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        const nextOpen = !availabilityDraft.onlineOpen;
                        persistAvailability(
                          { ...availabilityDraft, onlineOpen: nextOpen },
                          `Online 1-on-1 Coaching is now ${nextOpen ? 'OPEN' : 'PAUSED'}.`
                        );
                      }}
                      className={`cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold transition ${
                        availabilityDraft.onlineOpen
                          ? 'mca-btn-danger'
                          : 'mca-btn-primary'
                      }`}
                    >
                      {availabilityDraft.onlineOpen
                        ? 'Online Status: Open (Click to Pause)'
                        : 'Online Status: Paused (Click to Open)'}
                    </button>
                  </div>

                  {/* Open Days for Online 1-on-1 (Allows opening Sat/Sun too) */}
                  <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                          Open Days for Online 1-on-1
                        </h4>
                        <p className="mb-0 mt-0.5 text-[0.78rem] text-[var(--text-muted)]">
                          Toggle Saturday &amp; Sunday on when you want to accept
                          weekend online bookings (e.g. during vacation).
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            persistAvailability(
                              {
                                ...availabilityDraft,
                                onlineAvailableDays: [1, 2, 3, 4, 5],
                              },
                              'Online booking set to Mon–Fri only.'
                            )
                          }
                          className="mca-btn-secondary cursor-pointer rounded-lg px-2.5 py-1 text-[0.74rem] font-bold"
                        >
                          Mon–Fri Only
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            persistAvailability(
                              {
                                ...availabilityDraft,
                                onlineAvailableDays: [0, 1, 2, 3, 4, 5, 6],
                              },
                              'Online booking now includes weekends (Mon–Sun).'
                            )
                          }
                          className="mca-btn-secondary cursor-pointer rounded-lg px-2.5 py-1 text-[0.74rem] font-bold"
                        >
                          Include Weekends
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                      {[
                        { dow: 0, label: 'Sun' },
                        { dow: 1, label: 'Mon' },
                        { dow: 2, label: 'Tue' },
                        { dow: 3, label: 'Wed' },
                        { dow: 4, label: 'Thu' },
                        { dow: 5, label: 'Fri' },
                        { dow: 6, label: 'Sat' },
                      ].map((day) => {
                        const currentDays =
                          availabilityDraft.onlineAvailableDays?.length
                            ? availabilityDraft.onlineAvailableDays
                            : [1, 2, 3, 4, 5];
                        const active = currentDays.includes(day.dow);
                        return (
                          <button
                            key={day.dow}
                            type="button"
                            onClick={() => {
                              const nextDays = active
                                ? currentDays.filter((d) => d !== day.dow)
                                : [...currentDays, day.dow].sort((a, b) => a - b);
                              if (nextDays.length === 0) return;
                              persistAvailability(
                                {
                                  ...availabilityDraft,
                                  onlineAvailableDays: nextDays,
                                },
                                `Online open days updated.`
                              );
                            }}
                            className={`cursor-pointer rounded-lg px-2 py-2 text-[0.8rem] font-bold transition ${
                              active
                                ? 'mca-btn-primary'
                                : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--border-gold)]'
                            }`}
                          >
                            {day.label}
                          </button>
                        );
                      })}
                    </div>
                    {feedback.availability && (
                      <p className="mb-0 mt-2.5 text-[0.78rem] font-semibold text-[var(--green)]">
                        {feedback.availability}
                      </p>
                    )}
                  </div>

                  <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                        Active Online 1-on-1 Slots
                      </h4>
                      <button
                        type="button"
                        onClick={handleAddSlot}
                        className="mca-btn-secondary cursor-pointer rounded-lg px-3 py-1.5 text-[0.8rem] font-bold"
                      >
                        + Add Time Slot
                      </button>
                    </div>

                    <div className="space-y-3">
                      {slotsDraft.map((sl, idx) => (
                        <div
                          key={`${sl.id}-${idx}`}
                          className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-[1fr_1fr_1fr_auto]"
                        >
                          <div>
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Start PHT Label
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              value={sl.startPht}
                              onChange={(e) =>
                                setSlotsDraft((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, startPht: e.target.value }
                                      : item
                                  )
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              End PHT Label
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              value={sl.endPht}
                              onChange={(e) =>
                                setSlotsDraft((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, endPht: e.target.value }
                                      : item
                                  )
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              24h Start (HH:MM PHT)
                            </label>
                            <input
                              type="time"
                              className="mca-input"
                              value={`${String(sl.hour).padStart(2, '0')}:${String(sl.min).padStart(2, '0')}`}
                              onChange={(e) => {
                                const [hh, mm] = e.target.value
                                  .split(':')
                                  .map(Number);
                                setSlotsDraft((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          hour: Number.isNaN(hh) ? 17 : hh,
                                          min: Number.isNaN(mm) ? 0 : mm,
                                        }
                                      : item
                                  )
                                );
                              }}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setSlotsDraft((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="mca-btn-danger cursor-pointer rounded-lg px-3 py-2.5 text-[0.8rem] font-bold"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveSlots}
                      className="mca-btn-primary mt-4 cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold"
                    >
                      Save Calendar Slots
                    </button>
                    {feedback.slots && (
                      <p className="mt-3 text-[0.85rem] text-[var(--green)]">
                        {feedback.slots}
                      </p>
                    )}
                  </div>

                  {/* Extra Time Slot for One Specific Date Only */}
                  <div className="mb-4 rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-4">
                    <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                      Extra Time Slot (Specific Date Only)
                    </h4>
                    <p className="mb-4 mt-1 text-[0.78rem] text-[var(--text-muted)]">
                      Add an extra time slot for one specific day only (for
                      example, Monday only). Other days will keep only the
                      regular slots above.
                    </p>

                    <div className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-[1.2fr_1fr_1fr_auto]">
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          Date
                        </label>
                        <input
                          type="date"
                          className="mca-input"
                          min={getTodayManilaStr()}
                          value={extraSlotDate}
                          onChange={(e) => setExtraSlotDate(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          Start Time (PHT)
                        </label>
                        <input
                          type="time"
                          className="mca-input"
                          value={extraSlotStart}
                          onChange={(e) => setExtraSlotStart(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          End Time (PHT)
                        </label>
                        <input
                          type="time"
                          className="mca-input"
                          value={extraSlotEnd}
                          onChange={(e) => setExtraSlotEnd(e.target.value)}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddExtraSlot}
                        className="mca-btn-primary cursor-pointer rounded-lg px-3.5 py-2.5 text-[0.8rem] font-bold"
                      >
                        + Add Extra Slot
                      </button>
                    </div>

                    {feedback.extraSlots && (
                      <p className="mb-0 mt-2.5 text-[0.8rem] font-semibold text-[var(--green)]">
                        {feedback.extraSlots}
                      </p>
                    )}

                    <div className="mt-4 space-y-2">
                      {(() => {
                        const todayStr = getTodayManilaStr();
                        const upcomingEntries = Object.entries(
                          siteData.extraSlotsByDate || {}
                        )
                          .filter(
                            ([d, list]) =>
                              d >= todayStr &&
                              Array.isArray(list) &&
                              list.length > 0
                          )
                          .sort(([a], [b]) => a.localeCompare(b));
                        if (upcomingEntries.length === 0) {
                          return (
                            <p className="m-0 text-[0.78rem] text-[var(--text-muted)]">
                              No upcoming extra single-day time slots added yet.
                            </p>
                          );
                        }
                        return upcomingEntries.map(([dateStr, list]) => {
                          const [yy, mm, dd] = dateStr.split('-').map(Number);
                          const niceDate = new Date(
                            yy,
                            (mm || 1) - 1,
                            dd || 1
                          ).toLocaleDateString(undefined, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          });
                          return (
                            <div
                              key={dateStr}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
                            >
                              <strong className="text-[0.82rem] text-[var(--text)]">
                                {niceDate}
                              </strong>
                              <div className="flex flex-wrap gap-1.5">
                                {list.map((sl) => (
                                  <span
                                    key={`${dateStr}-${sl.id}`}
                                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-gold)] bg-[rgba(212,175,55,0.12)] px-2 py-1 text-[0.74rem] font-bold text-[var(--gold-light)]"
                                  >
                                    {sl.startPht} – {sl.endPht}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleRemoveExtraSlot(dateStr, sl.id)
                                      }
                                      className="cursor-pointer bg-transparent text-[0.72rem] font-bold text-[var(--red)] hover:underline"
                                      aria-label={`Remove ${sl.startPht} on ${niceDate}`}
                                    >
                                      ×
                                    </button>
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                        Booked / Blocked Calendar Dates
                      </h4>
                      <button
                        type="button"
                        onClick={onClearBookings}
                        className="mca-btn-danger cursor-pointer rounded-lg px-3 py-1.5 text-[0.8rem] font-bold"
                      >
                        Clear All Bookings
                      </button>
                    </div>
                    <div className="space-y-1.5 text-[0.84rem] text-[var(--text-muted)]">
                      {bookedEntries.length
                        ? bookedEntries.map(([date, arr]) => (
                            <div
                              key={date}
                              className="flex flex-wrap items-center gap-2"
                            >
                              <strong className="text-[var(--text)]">
                                {date}:
                              </strong>
                              <div className="flex flex-wrap gap-1.5">
                                {arr.map((slotId) => (
                                  <span
                                    key={`${date}-${slotId}`}
                                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[0.76rem] font-semibold text-[var(--text)]"
                                  >
                                    {slotId}
                                    {onRemoveBookedSlot && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onRemoveBookedSlot(date, slotId)
                                        }
                                        className="ml-0.5 cursor-pointer bg-transparent text-[0.8rem] font-bold text-[var(--red)] hover:brightness-125"
                                        title={`Unblock ${slotId} on ${date}`}
                                        aria-label={`Unblock ${slotId} on ${date}`}
                                      >
                                        ×
                                      </button>
                                    )}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))
                        : 'No booked slots currently recorded.'}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'tab-f2f' && (
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="m-0 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                      Face-to-Face Schedule &amp; Payment Modes
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        const nextOpen = !availabilityDraft.f2fOpen;
                        persistAvailability(
                          { ...availabilityDraft, f2fOpen: nextOpen },
                          `Face-to-Face Classes are now ${nextOpen ? 'OPEN' : 'PAUSED'}.`
                        );
                      }}
                      className={`cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold transition ${
                        availabilityDraft.f2fOpen
                          ? 'mca-btn-danger'
                          : 'mca-btn-primary'
                      }`}
                    >
                      {availabilityDraft.f2fOpen
                        ? 'F2F Status: Open (Click to Pause)'
                        : 'F2F Status: Paused (Click to Open)'}
                    </button>
                  </div>
                  <p className="mb-5 text-[0.88rem] text-[var(--text-muted)]">
                    Set the upcoming Face-to-Face batch dates, choose{' '}
                    <strong>5 Sessions</strong> or <strong>10 Sessions</strong>{' '}
                    per class track, and update your <strong>GCash</strong> and{' '}
                    <strong>Wise</strong> payment details.
                  </p>

                  {/* Face-to-Face Schedule */}
                  {(() => {
                    const TRACK_TABS: {
                      key: 'beginner' | 'advanced' | 'elite';
                      label: string;
                    }[] = [
                      { key: 'beginner', label: 'Zero Knowledge / Beginner' },
                      { key: 'advanced', label: 'Intermediate / Advanced' },
                      { key: 'elite', label: 'Elite' },
                    ];
                    const activeTrackMode = getF2FTrackMode(f2fDateTrackTab);
                    const activeTrackDates = getF2FTrackDates(f2fDateTrackTab);
                    const activePrefix =
                      f2fDateTrackTab === 'beginner'
                        ? 'beg'
                        : f2fDateTrackTab === 'advanced'
                          ? 'adv'
                          : 'eli';

                    const updateTrackDate = (idx: number, newDate: string) => {
                      setF2fDraft((prev) => {
                        const baseBeg =
                          prev.trackDates?.beginner &&
                          Array.isArray(prev.trackDates.beginner)
                            ? prev.trackDates.beginner
                            : prev.dates || [];
                        const baseAdv =
                          prev.trackDates?.advanced &&
                          Array.isArray(prev.trackDates.advanced)
                            ? prev.trackDates.advanced
                            : prev.dates || [];
                        const baseEli =
                          prev.trackDates?.elite &&
                          Array.isArray(prev.trackDates.elite)
                            ? prev.trackDates.elite
                            : [];
                        const current =
                          f2fDateTrackTab === 'beginner'
                            ? baseBeg
                            : f2fDateTrackTab === 'advanced'
                              ? baseAdv
                              : baseEli;
                        const updated = ensureTrackDatesLength(
                          current,
                          f2fDateTrackTab,
                          Math.max(activeTrackMode, idx + 1)
                        );
                        updated[idx] = {
                          ...updated[idx],
                          date: newDate,
                        };
                        return {
                          ...prev,
                          trackDates: {
                            beginner: baseBeg,
                            advanced: baseAdv,
                            elite: baseEli,
                            [f2fDateTrackTab]: updated,
                          },
                        };
                      });
                    };

                    return (
                      <div className="mb-5 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                          <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                            1. Face-to-Face Session Dates
                          </h4>
                          <div className="flex items-center gap-1.5">
                            {([5, 10] as F2FSessionMode[]).map((m) => (
                              <button
                                key={`mode-${m}`}
                                type="button"
                                onClick={() =>
                                  handleF2FTrackModeChange(f2fDateTrackTab, m)
                                }
                                className={`cursor-pointer rounded-lg px-3 py-1.5 text-[0.76rem] font-bold transition ${
                                  activeTrackMode === m
                                    ? 'mca-btn-primary'
                                    : 'mca-btn-secondary'
                                }`}
                              >
                                {m} Sessions
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Separate Track Tabs */}
                        <div
                          className="mb-4 flex flex-wrap gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1"
                          role="tablist"
                          aria-label="Face-to-Face Track Dates"
                        >
                          {TRACK_TABS.map((t) => {
                            const active = f2fDateTrackTab === t.key;
                            const count = getF2FTrackMode(t.key);
                            return (
                              <button
                                key={t.key}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setF2fDateTrackTab(t.key)}
                                className={`flex-1 cursor-pointer whitespace-nowrap rounded-lg px-3 py-2 text-[0.78rem] font-bold transition ${
                                  active
                                    ? 'mca-btn-primary'
                                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                                }`}
                              >
                                {t.label}{' '}
                                <span className="ml-1 opacity-80">
                                  ({count})
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[1.2fr_1fr]">
                          <div>
                            <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                              Batch Title
                            </label>
                            <input
                              type="text"
                              className="mca-input"
                              placeholder="e.g., Face-to-Face Classroom Batch"
                              value={f2fDraft.batchTitle}
                              onChange={(e) =>
                                setF2fDraft((prev) => ({
                                  ...prev,
                                  batchTitle: e.target.value,
                                }))
                              }
                            />
                          </div>

                          {/* Simple Remaining Slots Control (Max 12 per class) */}
                          {(() => {
                            const slotInfo = getF2FTrackSlotInfo(
                              f2fDraft,
                              f2fDateTrackTab
                            );
                            const updateSlotsTaken = (nextTaken: number) => {
                              const clamped = Math.max(
                                0,
                                Math.min(slotInfo.max, nextTaken)
                              );
                              setF2fDraft((prev) => ({
                                ...prev,
                                maxSlotsPerTrack: slotInfo.max,
                                trackSlotsTaken: {
                                  beginner: prev.trackSlotsTaken?.beginner ?? 0,
                                  advanced: prev.trackSlotsTaken?.advanced ?? 0,
                                  elite: prev.trackSlotsTaken?.elite ?? 0,
                                  [f2fDateTrackTab]: clamped,
                                },
                              }));
                            };
                            const updateMaxSlots = (rawVal: number) => {
                              const nextMax = Math.max(
                                1,
                                Number.isFinite(rawVal)
                                  ? Math.floor(rawVal)
                                  : DEFAULT_F2F_MAX_SLOTS
                              );
                              setF2fDraft((prev) => ({
                                ...prev,
                                maxSlotsPerTrack: nextMax,
                              }));
                            };
                            const activeEnrollmentsForTrack = transactions.filter(
                              (tx) =>
                                tx.status !== 'Cancelled' &&
                                inferF2FTrackFromTransaction(tx) === f2fDateTrackTab
                            ).length;
                            return (
                              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
                                <div className="mb-1.5 flex items-center justify-between gap-2">
                                  <span className="text-[0.76rem] font-bold text-[var(--text-muted)]">
                                    Slots Taken ({slotInfo.max} max)
                                  </span>
                                  <span
                                    className={`text-[0.74rem] font-extrabold ${
                                      slotInfo.remaining === 0
                                        ? 'text-[var(--red)]'
                                        : slotInfo.remaining <= 4
                                          ? 'text-[var(--amber)]'
                                          : 'text-[var(--green)]'
                                    }`}
                                  >
                                    {slotInfo.remaining === 0
                                      ? 'Full (0 left)'
                                      : `${slotInfo.remaining} left`}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSlotsTaken(slotInfo.taken - 1)
                                    }
                                    className="mca-btn-secondary grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-base font-extrabold"
                                    aria-label="Decrease taken slots"
                                  >
                                    −
                                  </button>
                                  <strong className="min-w-[54px] text-center text-[0.88rem]">
                                    {slotInfo.taken} / {slotInfo.max}
                                  </strong>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSlotsTaken(slotInfo.taken + 1)
                                    }
                                    className="mca-btn-secondary grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-base font-extrabold"
                                    aria-label="Increase taken slots"
                                  >
                                    +
                                  </button>
                                  <div className="ml-auto flex items-center gap-1.5">
                                    <span className="text-[0.7rem] text-[var(--text-muted)]">
                                      Max:
                                    </span>
                                    <input
                                      type="number"
                                      min={1}
                                      max={100}
                                      value={slotInfo.max}
                                      onChange={(e) =>
                                        updateMaxSlots(Number(e.target.value))
                                      }
                                      className="mca-input w-14 py-1 text-center text-[0.78rem]"
                                    />
                                  </div>
                                </div>
                                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5 text-[0.7rem] text-[var(--text-muted)]">
                                  <span>
                                    Recorded enrollments:{' '}
                                    <strong className="text-[var(--text)]">
                                      {activeEnrollmentsForTrack}
                                    </strong>
                                  </span>
                                  {slotInfo.taken !== activeEnrollmentsForTrack && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateSlotsTaken(
                                          Math.min(slotInfo.max, activeEnrollmentsForTrack)
                                        )
                                      }
                                      className="cursor-pointer bg-transparent p-0 text-[0.7rem] font-bold text-[var(--gold-light)] underline hover:brightness-110"
                                    >
                                      Sync to Enrollments
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                          {Array.from({ length: activeTrackMode }).map(
                            (_, idx) => {
                              const slot = activeTrackDates[idx] || {
                                id: `${activePrefix}-${idx + 1}`,
                                date: '',
                                label: `Session ${idx + 1}`,
                              };
                              return (
                                <div
                                  key={`${f2fDateTrackTab}-${slot.id}`}
                                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3"
                                >
                                  <div className="mb-2 flex items-center justify-between gap-1.5">
                                    <strong className="block text-[0.8rem] text-[var(--gold-light)]">
                                      Session {idx + 1}
                                    </strong>
                                    {slot.date && (
                                      <button
                                        type="button"
                                        onClick={() => updateTrackDate(idx, '')}
                                        className="cursor-pointer bg-transparent text-[0.7rem] font-semibold text-[var(--red)]"
                                      >
                                        Clear
                                      </button>
                                    )}
                                  </div>
                                  <input
                                    type="date"
                                    className="mca-input text-[0.8rem]"
                                    value={slot.date}
                                    onChange={(e) =>
                                      updateTrackDate(idx, e.target.value)
                                    }
                                  />
                                </div>
                              );
                            }
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Independent Per-Track Rates (5 vs 10 Sessions) */}
                  <div className="mb-5 rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                          2. Rates for{' '}
                          {f2fDateTrackTab === 'beginner'
                            ? 'Zero Knowledge / Beginner'
                            : f2fDateTrackTab === 'advanced'
                              ? 'Intermediate / Advanced'
                              : 'Elite'}
                        </h4>
                        <p className="mb-0 mt-0.5 text-[0.78rem] text-[var(--text-muted)]">
                          Set separate rates for each track. Switch tabs above to
                          edit Beginner, Int/Adv, or Elite independently.
                        </p>
                      </div>
                      <span className="rounded-full border border-[var(--border-gold)] bg-[rgba(212,175,55,0.14)] px-3 py-1 text-[0.72rem] font-bold text-[var(--gold-light)]">
                        Active: {getF2FTrackMode(f2fDateTrackTab)} Sessions
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {([5, 10] as F2FSessionMode[]).map((modeKey) => {
                        const preset = getF2FPreset(modeKey, f2fDateTrackTab);
                        const isActive =
                          getF2FTrackMode(f2fDateTrackTab) === modeKey;
                        return (
                          <div
                            key={`${f2fDateTrackTab}-${modeKey}`}
                            className={`rounded-xl border p-3.5 transition ${
                              isActive
                                ? 'border-[var(--border-gold)] bg-[var(--surface)]'
                                : 'border-[var(--border)] bg-[var(--surface)] opacity-85'
                            }`}
                          >
                            <div className="mb-3 flex items-center justify-between gap-2">
                              <strong className="text-[0.9rem] text-[var(--text)]">
                                {modeKey} Sessions
                              </strong>
                              {isActive && (
                                <span className="rounded-full bg-[rgba(52,211,153,0.16)] px-2.5 py-0.5 text-[0.68rem] font-bold text-[var(--green)]">
                                  Active for this track
                                </span>
                              )}
                            </div>

                            <div className="space-y-2.5">
                              <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                  <label className="mb-1 block text-[0.74rem] font-semibold text-[var(--text-muted)]">
                                    Sessions Label
                                  </label>
                                  <input
                                    type="text"
                                    className="mca-input text-[0.82rem]"
                                    value={preset.sessionsLabel}
                                    onChange={(e) =>
                                      updateF2FPreset(
                                        modeKey,
                                        'sessionsLabel',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                                <div>
                                  <label className="mb-1 block text-[0.74rem] font-semibold text-[var(--text-muted)]">
                                    Schedule Days
                                  </label>
                                  <input
                                    type="text"
                                    className="mca-input text-[0.82rem]"
                                    value={preset.days}
                                    onChange={(e) =>
                                      updateF2FPreset(
                                        modeKey,
                                        'days',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                  <label className="mb-1 block text-[0.74rem] font-semibold text-[var(--text-muted)]">
                                    New Student Rate
                                  </label>
                                  <input
                                    type="text"
                                    className="mca-input text-[0.82rem]"
                                    value={preset.rate}
                                    onChange={(e) =>
                                      updateF2FPreset(
                                        modeKey,
                                        'rate',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                                <div>
                                  <label className="mb-1 block text-[0.74rem] font-semibold text-[var(--text-muted)]">
                                    Returning Tutee Rate
                                  </label>
                                  <input
                                    type="text"
                                    className="mca-input text-[0.82rem]"
                                    value={preset.promoRate}
                                    onChange={(e) =>
                                      updateF2FPreset(
                                        modeKey,
                                        'promoRate',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="mb-1 block text-[0.74rem] font-semibold text-[var(--text-muted)]">
                                  Savings / Promo Note
                                </label>
                                <input
                                  type="text"
                                  className="mca-input text-[0.82rem]"
                                  value={preset.promoNote}
                                  onChange={(e) =>
                                    updateF2FPreset(
                                      modeKey,
                                      'promoNote',
                                      e.target.value
                                    )
                                  }
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Payment Modes */}
                  <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                          3. GCash (Local / PH)
                        </h4>
                        <label className="flex cursor-pointer items-center gap-1.5 text-[0.82rem] font-semibold">
                          <input
                            type="checkbox"
                            checked={paymentDraft.gcashEnabled}
                            onChange={(e) =>
                              setPaymentDraft((prev) => ({
                                ...prev,
                                gcashEnabled: e.target.checked,
                              }))
                            }
                          />
                          Enabled
                        </label>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            Account Name
                          </label>
                          <input
                            type="text"
                            className="mca-input"
                            value={paymentDraft.gcashAccountName}
                            onChange={(e) =>
                              setPaymentDraft((prev) => ({
                                ...prev,
                                gcashAccountName: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            GCash Mobile Number
                          </label>
                          <input
                            type="text"
                            className="mca-input"
                            value={paymentDraft.gcashNumber}
                            onChange={(e) =>
                              setPaymentDraft((prev) => ({
                                ...prev,
                                gcashNumber: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            GCash QR Code Image
                          </label>
                          <div className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                            <img
                              src={
                                paymentDraft.gcashQrDataUrl ||
                                DEFAULT_GCASH_QR_PATH
                              }
                              alt="GCash QR Preview"
                              loading="lazy"
                              decoding="async"
                              className="h-14 w-14 shrink-0 rounded border border-[#e5e7eb] bg-white object-contain p-0.5"
                            />
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="mca-btn-secondary cursor-pointer rounded-md px-2.5 py-1.5 text-[0.74rem] font-bold">
                                Upload New QR
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    compressImageFile(
                                      file,
                                      500,
                                      500,
                                      'image/png',
                                      0.92,
                                      (dataUrl) => {
                                        setPaymentDraft((prev) => ({
                                          ...prev,
                                          gcashQrDataUrl: dataUrl,
                                        }));
                                      }
                                    );
                                  }}
                                />
                              </label>
                              {paymentDraft.gcashQrDataUrl &&
                                paymentDraft.gcashQrDataUrl !==
                                  DEFAULT_GCASH_QR_PATH && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPaymentDraft((prev) => ({
                                        ...prev,
                                        gcashQrDataUrl: DEFAULT_GCASH_QR_PATH,
                                      }))
                                    }
                                    className="cursor-pointer rounded-md border border-[var(--border)] px-2 py-1 text-[0.72rem] font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
                                  >
                                    Reset Default QR
                                  </button>
                                )}
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            Note / Instructions
                          </label>
                          <textarea
                            rows={2}
                            className="mca-input"
                            value={paymentDraft.gcashNote}
                            onChange={(e) =>
                              setPaymentDraft((prev) => ({
                                ...prev,
                                gcashNote: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                          4. Wise (Foreign Students)
                        </h4>
                        <label className="flex cursor-pointer items-center gap-1.5 text-[0.82rem] font-semibold">
                          <input
                            type="checkbox"
                            checked={paymentDraft.wiseEnabled}
                            onChange={(e) =>
                              setPaymentDraft((prev) => ({
                                ...prev,
                                wiseEnabled: e.target.checked,
                              }))
                            }
                          />
                          Enabled
                        </label>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            Beneficiary / Account Name
                          </label>
                          <input
                            type="text"
                            className="mca-input"
                            value={paymentDraft.wiseAccountName}
                            onChange={(e) =>
                              setPaymentDraft((prev) => ({
                                ...prev,
                                wiseAccountName: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            Wise Recipient Email
                          </label>
                          <input
                            type="text"
                            className="mca-input"
                            value={paymentDraft.wiseDetail}
                            onChange={(e) =>
                              setPaymentDraft((prev) => ({
                                ...prev,
                                wiseDetail: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          <div>
                            <label className="mb-1 block text-[0.74rem] font-semibold text-[var(--text-muted)]">
                              Account Number
                            </label>
                            <input
                              type="text"
                              className="mca-input text-[0.82rem]"
                              value={paymentDraft.wiseBankAccountNumber || ''}
                              onChange={(e) =>
                                setPaymentDraft((prev) => ({
                                  ...prev,
                                  wiseBankAccountNumber: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[0.74rem] font-semibold text-[var(--text-muted)]">
                              Routing Number
                            </label>
                            <input
                              type="text"
                              className="mca-input text-[0.82rem]"
                              value={paymentDraft.wiseRoutingNumber || ''}
                              onChange={(e) =>
                                setPaymentDraft((prev) => ({
                                  ...prev,
                                  wiseRoutingNumber: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[0.74rem] font-semibold text-[var(--text-muted)]">
                              SWIFT / BIC
                            </label>
                            <input
                              type="text"
                              className="mca-input text-[0.82rem]"
                              value={paymentDraft.wiseSwiftBic || ''}
                              onChange={(e) =>
                                setPaymentDraft((prev) => ({
                                  ...prev,
                                  wiseSwiftBic: e.target.value,
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label className="mb-1 block text-[0.74rem] font-semibold text-[var(--text-muted)]">
                            Bank Name &amp; Address
                          </label>
                          <input
                            type="text"
                            className="mca-input text-[0.82rem]"
                            value={paymentDraft.wiseBankNameAddress || ''}
                            onChange={(e) =>
                              setPaymentDraft((prev) => ({
                                ...prev,
                                wiseBankNameAddress: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            Note / Instructions
                          </label>
                          <textarea
                            rows={2}
                            className="mca-input"
                            value={paymentDraft.wiseNote}
                            onChange={(e) =>
                              setPaymentDraft((prev) => ({
                                ...prev,
                                wiseNote: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveF2FAndPayments}
                    className="mca-btn-primary cursor-pointer rounded-[10px] px-5 py-2.5 text-[0.88rem] font-bold"
                  >
                    Save F2F Schedule &amp; Payment Details
                  </button>
                  {feedback.f2f && (
                    <p className="mt-3 text-[0.85rem] text-[var(--green)]">
                      {feedback.f2f}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'tab-vouchers' && (
                <div>
                  <h2 className="mb-2 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                    Vouchers &amp; Returning Tutees
                  </h2>
                  <p className="mb-5 text-[0.88rem] text-[var(--text-muted)]">
                    Reward returning tutees or special students without changing
                    regular rates for everyone else. Only students who enter a
                    valid code—or sign in with a verified returning-tutee
                    account—receive the discount.
                  </p>

                  {/* Quick Guide for Past Students Without Website History */}
                  <div className="mb-6 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                    <div className="rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-4">
                      <span className="mb-1 inline-flex items-center gap-1.5 text-[0.72rem] font-extrabold uppercase tracking-[0.08em] text-[var(--gold-light)]">
                        <Sparkles className="h-3.5 w-3.5" />
                        For Past Students (No Site Record Yet)
                      </span>
                      <p className="m-0 text-[0.82rem] leading-relaxed text-[var(--text-muted)]">
                        Type their name below and click{' '}
                        <strong className="text-[var(--text)]">
                          Generate Unique 1-Time Code
                        </strong>
                        . Send them the generated invite message via Messenger
                        or WhatsApp—it works right away even without an account
                        and locks after 1 use.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                      <span className="mb-1 inline-flex items-center gap-1.5 text-[0.72rem] font-extrabold uppercase tracking-[0.08em] text-[var(--green)]">
                        <UserCheck className="h-3.5 w-3.5" />
                        For Registered Student Accounts
                      </span>
                      <p className="m-0 text-[0.82rem] leading-relaxed text-[var(--text-muted)]">
                        Once an old tutee creates a Student Account on the
                        website, toggle{' '}
                        <strong className="text-[var(--text)]">
                          Verified Returning Tutee ✓
                        </strong>{' '}
                        at the bottom of this page so their -₱500 F2F perk
                        auto-applies whenever they sign in.
                      </p>
                    </div>
                  </div>

                  {/* Create / Generate Voucher Form */}
                  <div className="mb-6 rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-5">
                    <h3 className="mb-3.5 flex items-center gap-2 text-[1.05rem] font-extrabold text-[var(--gold-light)]">
                      <TicketPercent className="h-4.5 w-4.5" />
                      Generate or Create a Discount Code
                    </h3>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                          Student Name / Note (Optional)
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          placeholder="e.g. Juan Dela Cruz (2024 F2F Tutee)"
                          value={voucherAssignedTo}
                          onChange={(e) => setVoucherAssignedTo(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                          Perk / Label
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          placeholder="Returning Tutee Perk"
                          value={voucherLabelInput}
                          onChange={(e) => setVoucherLabelInput(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                          Applies To
                        </label>
                        <select
                          className="mca-input"
                          value={voucherScope}
                          onChange={(e) =>
                            setVoucherScope(e.target.value as VoucherScope)
                          }
                        >
                          <option value="f2f">Face-to-Face Classes</option>
                          <option value="online">Online 1-on-1 Coaching</option>
                          <option value="merch">Merchandise Store</option>
                          <option value="all">All Programs &amp; Merch</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                          Discount Type
                        </label>
                        <select
                          className="mca-input"
                          value={voucherDiscountType}
                          onChange={(e) =>
                            setVoucherDiscountType(
                              e.target.value as VoucherDiscountType
                            )
                          }
                        >
                          <option value="fixed">Fixed Amount (₱ PHP)</option>
                          <option value="percent">Percentage (% OFF)</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                          {voucherDiscountType === 'percent'
                            ? 'Discount (%)'
                            : 'Discount (₱)'}
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={voucherDiscountType === 'percent' ? 100 : 50000}
                          className="mca-input"
                          value={voucherAmount}
                          onChange={(e) =>
                            setVoucherAmount(Number(e.target.value) || 0)
                          }
                        />
                      </div>
                    </div>

                    {/* Quick Discount Presets & Usage Limit */}
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 text-[0.75rem] font-semibold text-[var(--text-muted)]">
                          Quick Presets:
                        </span>
                        {[
                          { label: '₱500 OFF', type: 'fixed' as const, amt: 500 },
                          { label: '₱1,000 OFF', type: 'fixed' as const, amt: 1000 },
                          { label: '10% OFF', type: 'percent' as const, amt: 10 },
                          { label: '20% OFF', type: 'percent' as const, amt: 20 },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              setVoucherDiscountType(preset.type);
                              setVoucherAmount(preset.amt);
                            }}
                            className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[0.74rem] font-bold text-[var(--text-muted)] transition hover:border-[var(--border-gold)] hover:text-[var(--gold-light)]"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
                        <button
                          type="button"
                          onClick={() => setVoucherSingleUse(true)}
                          className={`cursor-pointer rounded-lg px-2.5 py-1 text-[0.74rem] font-bold transition ${
                            voucherSingleUse
                              ? 'mca-btn-primary'
                              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          Single-Use (1x)
                        </button>
                        <button
                          type="button"
                          onClick={() => setVoucherSingleUse(false)}
                          className={`cursor-pointer rounded-lg px-2.5 py-1 text-[0.74rem] font-bold transition ${
                            !voucherSingleUse
                              ? 'mca-btn-primary'
                              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          Reusable (∞)
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-4 sm:grid-cols-[1fr_auto_auto]">
                      <input
                        type="text"
                        className="mca-input uppercase"
                        placeholder="Optional custom code (e.g. JUAN500) or leave blank"
                        value={voucherCodeInput}
                        onChange={(e) =>
                          setVoucherCodeInput(e.target.value.toUpperCase())
                        }
                      />
                      <button
                        type="button"
                        onClick={() => handleCreateVoucher(true)}
                        className="mca-btn-primary inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-4 py-2.5 text-[0.84rem] font-bold whitespace-nowrap"
                      >
                        <Sparkles className="h-4 w-4" />
                        Generate Unique Code
                      </button>
                      {voucherCodeInput.trim() && (
                        <button
                          type="button"
                          onClick={() => handleCreateVoucher(false)}
                          className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.84rem] font-bold whitespace-nowrap"
                        >
                          Create Custom Code
                        </button>
                      )}
                    </div>

                    {feedback.vouchersError && (
                      <p className="mb-0 mt-2.5 text-[0.82rem] font-semibold text-[var(--red)]">
                        {feedback.vouchersError}
                      </p>
                    )}
                    {feedback.vouchers && (
                      <p className="mb-0 mt-2.5 text-[0.82rem] font-semibold text-[var(--green)]">
                        {feedback.vouchers}
                      </p>
                    )}
                  </div>

                  {/* Saved Voucher Codes List */}
                  <div className="mb-7">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <h3 className="m-0 text-[1.08rem] font-extrabold">
                        Generated &amp; Ready Codes ({vouchers.length})
                      </h3>
                      <input
                        type="text"
                        className="mca-input max-w-[240px]"
                        placeholder="Search code or student..."
                        value={voucherSearch}
                        onChange={(e) => setVoucherSearch(e.target.value)}
                      />
                    </div>

                    {vouchers.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-alt)] p-6 text-center text-[0.86rem] text-[var(--text-muted)]">
                        No voucher codes yet. Click{' '}
                        <strong>Generate Unique Code</strong> above to create
                        one for a returning tutee.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {vouchers
                          .filter((v) => {
                            const q = voucherSearch.trim().toLowerCase();
                            if (!q) return true;
                            return (
                              v.code.toLowerCase().includes(q) ||
                              v.label.toLowerCase().includes(q) ||
                              (v.assignedTo || '').toLowerCase().includes(q)
                            );
                          })
                          .map((v) => {
                            const exhausted =
                              v.maxUses !== null && v.usedCount >= v.maxUses;
                            const discountBadge =
                              v.discountType === 'percent'
                                ? `-${v.amount}%`
                                : `-₱${v.amount.toLocaleString()}`;
                            const inviteText = `Hi${
                              v.assignedTo &&
                              !v.assignedTo.toLowerCase().startsWith('ready') &&
                              !v.assignedTo.toLowerCase().startsWith('reusable')
                                ? ` ${v.assignedTo.split('(')[0].trim()}`
                                : ''
                            }! Here is your exclusive Merilles Chess Academy Returning Tutee discount code: ${v.code} (${discountBadge} on ${getVoucherScopeLabel(v.scope)}). Enter this code on the Enroll page to apply your discount automatically!`;
                            const codeCopied = copiedVoucherKey === `code:${v.id}`;
                            const msgCopied = copiedVoucherKey === `msg:${v.id}`;

                            return (
                              <div
                                key={v.id}
                                className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4 sm:flex-row sm:items-center"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                                    <code className="rounded-md border border-[var(--border-gold)] bg-[rgba(212,175,55,0.14)] px-2.5 py-0.5 font-mono text-[0.86rem] font-extrabold tracking-wide text-[var(--gold-light)]">
                                      {v.code}
                                    </code>
                                    <span className="rounded-full bg-[rgba(52,211,153,0.14)] px-2.5 py-0.5 text-[0.72rem] font-extrabold text-[var(--green)]">
                                      {discountBadge}
                                    </span>
                                    <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-[0.7rem] font-bold text-[var(--text-muted)]">
                                      {getVoucherScopeLabel(v.scope)}
                                    </span>
                                    <span
                                      className={`rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold ${
                                        exhausted
                                          ? 'bg-[rgba(248,113,113,0.16)] text-[var(--red)]'
                                          : v.active
                                            ? 'bg-[rgba(52,211,153,0.14)] text-[var(--green)]'
                                            : 'bg-[rgba(251,191,36,0.16)] text-[var(--amber)]'
                                      }`}
                                    >
                                      {exhausted
                                        ? 'Used Up'
                                        : v.active
                                          ? 'Active'
                                          : 'Paused'}
                                    </span>
                                    <span className="text-[0.72rem] font-semibold text-[var(--text-muted)]">
                                      {v.usedCount} /{' '}
                                      {v.maxUses === null ? '∞' : v.maxUses} used
                                    </span>
                                  </div>
                                  <strong className="block text-[0.9rem]">
                                    {v.label}
                                  </strong>
                                  {v.assignedTo && (
                                    <span className="block text-[0.78rem] text-[var(--text-muted)]">
                                      Note: {v.assignedTo}
                                    </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyVoucherText(`code:${v.id}`, v.code)
                                    }
                                    className="mca-btn-secondary inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[0.74rem] font-bold"
                                  >
                                    {codeCopied ? (
                                      <>
                                        <Check className="h-3.5 w-3.5 text-[var(--green)]" />
                                        Copied Code
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" />
                                        Copy Code
                                      </>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyVoucherText(
                                        `msg:${v.id}`,
                                        inviteText
                                      )
                                    }
                                    className="mca-btn-secondary inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[0.74rem] font-bold"
                                  >
                                    {msgCopied ? (
                                      <>
                                        <Check className="h-3.5 w-3.5 text-[var(--green)]" />
                                        Copied Invite!
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" />
                                        Copy Invite Message
                                      </>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onToggleVoucherActive?.(v.id)}
                                    className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[0.74rem] font-bold text-[var(--text-muted)] hover:border-[var(--border-gold)] hover:text-[var(--text)]"
                                  >
                                    {v.active ? 'Pause' : 'Activate'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onDeleteVoucher?.(v.id)}
                                    aria-label={`Delete voucher ${v.code}`}
                                    className="mca-btn-danger inline-flex cursor-pointer items-center justify-center rounded-lg px-2.5 py-1.5 text-[0.74rem] font-bold"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>

                  {/* Verified Returning Tutees (Registered Student Accounts) */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="m-0 text-[1.08rem] font-extrabold text-[var(--gold-light)]">
                          Registered Student Accounts ({enrollees.length})
                        </h3>
                        <p className="mb-0 mt-0.5 text-[0.8rem] text-[var(--text-muted)]">
                          All student details entered during account creation
                          (birthdate, auto-computed age, chess level, and
                          contact) appear automatically here. Verify returning
                          tutees to auto-apply their -₱500 Face-to-Face perk.
                        </p>
                      </div>
                      {enrollees.length > 0 && (
                        <input
                          type="text"
                          className="mca-input max-w-[230px]"
                          placeholder="Search student..."
                          value={studentSearch}
                          onChange={(e) => setStudentSearch(e.target.value)}
                        />
                      )}
                    </div>

                    {feedback.enrollees && (
                      <div className="mb-3 rounded-lg border border-[rgba(52,211,153,0.35)] bg-[rgba(52,211,153,0.1)] px-3.5 py-2 text-[0.82rem] font-semibold text-[var(--green)]">
                        {feedback.enrollees}
                      </div>
                    )}

                    {enrollees.length === 0 ? (
                      <p className="m-0 rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-5 text-center text-[0.84rem] text-[var(--text-muted)]">
                        No student accounts registered yet. When past students
                        create an account in <strong>My Account</strong>, you
                        can verify or manage them here—or send them a unique
                        1-time code above right away.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {enrollees
                          .filter((acc) => {
                            const q = studentSearch.trim().toLowerCase();
                            if (!q) return true;
                            return (
                              acc.fullName.toLowerCase().includes(q) ||
                              acc.email.toLowerCase().includes(q) ||
                              (acc.mobile || '').toLowerCase().includes(q) ||
                              (acc.whatsapp || '').toLowerCase().includes(q) ||
                              (acc.level || '').toLowerCase().includes(q) ||
                              (acc.students || []).some((k) =>
                                k.fullName.toLowerCase().includes(q)
                              )
                            );
                          })
                          .map((acc) => {
                            const isParentAcc = acc.accountType === 'parent';
                            const accAge = computeAgeFromBirthdate(
                              acc.birthdate,
                              getTodayManilaStr()
                            );
                            const accBirthLabel = formatBirthdateDisplay(
                              acc.birthdate
                            );
                            const children = Array.isArray(acc.students)
                              ? acc.students
                              : [];
                            return (
                            <div
                              key={acc.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <strong className="text-[0.92rem]">
                                    {acc.fullName}
                                  </strong>
                                  {isParentAcc ? (
                                    <span className="rounded-full border border-[rgba(96,165,250,0.45)] bg-[rgba(96,165,250,0.14)] px-2 py-0.5 text-[0.68rem] font-bold text-[#93c5fd]">
                                      Parent Account
                                    </span>
                                  ) : (
                                    <span className="rounded-full border border-[var(--border)] bg-[var(--bg-alt)] px-2 py-0.5 text-[0.68rem] font-semibold text-[var(--text-muted)]">
                                      Student Account
                                    </span>
                                  )}
                                  {!isParentAcc && acc.level && (
                                    <span className="rounded-full border border-[var(--border-gold)] bg-[rgba(212,175,55,0.12)] px-2 py-0.5 text-[0.68rem] font-bold text-[var(--gold-light)]">
                                      {normalizeChessLevel(acc.level)}
                                    </span>
                                  )}
                                  {children.length > 0 && (
                                    <span className="rounded-full border border-[rgba(96,165,250,0.4)] bg-[rgba(96,165,250,0.12)] px-2 py-0.5 text-[0.68rem] font-bold text-[#93c5fd]">
                                      {isParentAcc
                                        ? `${children.length} ${children.length === 1 ? 'child' : 'children'}`
                                        : `+${children.length} linked ${children.length === 1 ? 'child' : 'children'}`}
                                    </span>
                                  )}
                                  {!isParentAcc && acc.isReturningTutee && (
                                    <span className="rounded-full bg-[rgba(52,211,153,0.16)] px-2 py-0.5 text-[0.68rem] font-extrabold text-[var(--green)]">
                                      Returning Tutee (-₱500 Auto)
                                    </span>
                                  )}
                                </div>
                                <span className="block text-[0.78rem] text-[var(--text-muted)]">
                                  {acc.email}
                                  {acc.mobile ? ` · PH: ${acc.mobile}` : ''}
                                  {acc.whatsapp
                                    ? ` · WA (Intl): ${acc.whatsapp}`
                                    : ''}
                                  {' · '}Joined {acc.createdAt}
                                </span>
                                <span className="block text-[0.76rem] text-[var(--text-muted)]">
                                  {!isParentAcc ? (
                                    <>
                                      Birthdate:{' '}
                                      <strong className="text-[var(--text)]">
                                        {acc.birthdate
                                          ? `${accBirthLabel || acc.birthdate}${accAge ? ` · Age ${accAge}` : ''}`
                                          : 'Not provided yet'}
                                      </strong>
                                    </>
                                  ) : (
                                    <span>Account creator (discounts apply only to added children)</span>
                                  )}
                                  {!isParentAcc && formatStudentRatingsSummary(acc) && (
                                    <>
                                      {' · '}
                                      <strong className="text-[var(--gold-light)]">
                                        {formatStudentRatingsSummary(acc)}
                                      </strong>
                                    </>
                                  )}
                                  {acc.facebookUrl && (
                                    <>
                                      {' · FB: '}
                                      <strong className="text-[var(--text)]">
                                        {acc.facebookUrl}
                                      </strong>
                                    </>
                                  )}
                                </span>
                                {isParentAcc && children.length === 0 && (
                                  <span className="mt-1.5 block text-[0.74rem] italic text-[var(--text-muted)]">
                                    No children added yet under this parent account.
                                  </span>
                                )}
                                {children.length > 0 && (
                                  <div className="mt-2.5 space-y-1.5 border-t border-[var(--border)] pt-2">
                                    <span className="block text-[0.68rem] font-bold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                                      {isParentAcc
                                        ? 'Children (Per-Child Returning Tutee Status)'
                                        : 'Linked Children (Separate Returning Tutee Status)'}
                                    </span>
                                    <div className="flex flex-col gap-1.5">
                                      {children.map((kid) => {
                                        const kAge = computeAgeFromBirthdate(
                                          kid.birthdate,
                                          getTodayManilaStr()
                                        );
                                        return (
                                          <div
                                            key={kid.id}
                                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-alt)] px-2.5 py-1.5 text-[0.74rem]"
                                          >
                                            <div className="flex flex-wrap items-center gap-1.5">
                                              <strong className="text-[var(--text)]">
                                                {kid.fullName}
                                              </strong>
                                              <span className="text-[var(--text-muted)]">
                                                {kAge ? `Age ${kAge} · ` : ''}
                                                {normalizeChessLevel(kid.level)}
                                                {formatStudentRatingsSummary(kid)
                                                  ? ` · ${formatStudentRatingsSummary(kid)}`
                                                  : ''}
                                              </span>
                                              {kid.isReturningTutee ? (
                                                <span className="rounded-full bg-[rgba(52,211,153,0.16)] px-2 py-0.5 text-[0.65rem] font-extrabold text-[var(--green)]">
                                                  Returning (-₱500)
                                                </span>
                                              ) : (
                                                <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[0.65rem] font-semibold text-[var(--text-muted)]">
                                                  New Student
                                                </span>
                                              )}
                                            </div>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                onToggleChildReturningTutee?.(
                                                  acc.id,
                                                  kid.id
                                                )
                                              }
                                              className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[0.7rem] font-bold transition ${
                                                kid.isReturningTutee
                                                  ? 'border border-[rgba(52,211,153,0.45)] bg-[rgba(52,211,153,0.14)] text-[var(--green)] hover:brightness-110'
                                                  : 'mca-btn-secondary'
                                              }`}
                                            >
                                              <UserCheck className="h-3 w-3" />
                                              {kid.isReturningTutee
                                                ? 'Verified Returning ✓'
                                                : 'Mark Returning'}
                                            </button>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                {!isParentAcc && (
                                  <button
                                    type="button"
                                    onClick={() => onToggleReturningTutee?.(acc.id)}
                                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.78rem] font-bold transition ${
                                      acc.isReturningTutee
                                        ? 'border border-[rgba(52,211,153,0.45)] bg-[rgba(52,211,153,0.14)] text-[var(--green)] hover:brightness-110'
                                        : 'mca-btn-secondary'
                                    }`}
                                  >
                                    <UserCheck className="h-3.5 w-3.5" />
                                    {acc.isReturningTutee
                                      ? 'Verified Returning ✓'
                                      : 'Mark as Returning Tutee'}
                                  </button>
                                )}
                                {confirmDeleteStudentId === acc.id ? (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onDeleteEnrollee?.(acc.id);
                                        setConfirmDeleteStudentId(null);
                                        setTabFeedback(
                                          'enrollees',
                                          `Deleted student account for ${acc.fullName}.`
                                        );
                                      }}
                                      className="mca-btn-danger cursor-pointer rounded-lg px-3 py-1.5 text-[0.78rem] font-bold"
                                    >
                                      Confirm Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDeleteStudentId(null)
                                      }
                                      className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--bg-alt)] px-2.5 py-1.5 text-[0.76rem] font-bold text-[var(--text-muted)] hover:text-[var(--text)]"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDeleteStudentId(acc.id)
                                    }
                                    aria-label={`Delete account for ${acc.fullName}`}
                                    className="mca-btn-danger inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[0.78rem] font-bold"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Delete Account
                                  </button>
                                )}
                              </div>
                            </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'tab-hero' && (
                <div>
                  <h2 className="mb-4 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                    Hero &amp; Coach Biography
                  </h2>
                  <div className="mb-4 space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          Top Badge 1
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          value={heroDraft.badge1}
                          onChange={(e) =>
                            setHeroDraft((p) => ({
                              ...p,
                              badge1: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          Top Badge 2
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          value={heroDraft.badge2}
                          onChange={(e) =>
                            setHeroDraft((p) => ({
                              ...p,
                              badge2: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        Hero Headline (supports &lt;br /&gt; and gold highlight
                        span)
                      </label>
                      <input
                        type="text"
                        className="mca-input"
                        value={heroDraft.headline}
                        onChange={(e) =>
                          setHeroDraft((p) => ({
                            ...p,
                            headline: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        Hero Description
                      </label>
                      <textarea
                        rows={3}
                        className="mca-input"
                        value={heroDraft.lead}
                        onChange={(e) =>
                          setHeroDraft((p) => ({ ...p, lead: e.target.value }))
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          Coach Name
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          value={heroDraft.coachName}
                          onChange={(e) =>
                            setHeroDraft((p) => ({
                              ...p,
                              coachName: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          Coach Title Badge
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          value={heroDraft.coachPill}
                          onChange={(e) =>
                            setHeroDraft((p) => ({
                              ...p,
                              coachPill: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        Academy Motto
                      </label>
                      <input
                        type="text"
                        className="mca-input"
                        value={heroDraft.motto}
                        onChange={(e) =>
                          setHeroDraft((p) => ({ ...p, motto: e.target.value }))
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {heroDraft.stats.map((st, idx) => (
                        <div
                          key={idx}
                          className="space-y-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3"
                        >
                          <label className="block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            Stat Box #{idx + 1}
                          </label>
                          <input
                            type="text"
                            className="mca-input"
                            value={st.num}
                            onChange={(e) =>
                              setHeroDraft((p) => ({
                                ...p,
                                stats: p.stats.map((item, i) =>
                                  i === idx
                                    ? { ...item, num: e.target.value }
                                    : item
                                ),
                              }))
                            }
                          />
                          <input
                            type="text"
                            className="mca-input"
                            value={st.title}
                            onChange={(e) =>
                              setHeroDraft((p) => ({
                                ...p,
                                stats: p.stats.map((item, i) =>
                                  i === idx
                                    ? { ...item, title: e.target.value }
                                    : item
                                ),
                              }))
                            }
                          />
                          <input
                            type="text"
                            className="mca-input"
                            value={st.sub}
                            onChange={(e) =>
                              setHeroDraft((p) => ({
                                ...p,
                                stats: p.stats.map((item, i) =>
                                  i === idx
                                    ? { ...item, sub: e.target.value }
                                    : item
                                ),
                              }))
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mb-4 space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                      Biography &amp; Credentials
                    </h4>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        Biography Heading
                      </label>
                      <input
                        type="text"
                        className="mca-input"
                        value={heroDraft.bioHeading}
                        onChange={(e) =>
                          setHeroDraft((p) => ({
                            ...p,
                            bioHeading: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        Biography Paragraph 1
                      </label>
                      <textarea
                        rows={3}
                        className="mca-input"
                        value={heroDraft.bioPara1}
                        onChange={(e) =>
                          setHeroDraft((p) => ({
                            ...p,
                            bioPara1: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        Biography Paragraph 2
                      </label>
                      <textarea
                        rows={3}
                        className="mca-input"
                        value={heroDraft.bioPara2}
                        onChange={(e) =>
                          setHeroDraft((p) => ({
                            ...p,
                            bioPara2: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        Biography Paragraph 3
                      </label>
                      <textarea
                        rows={3}
                        className="mca-input"
                        value={heroDraft.bioPara3 ?? ''}
                        onChange={(e) =>
                          setHeroDraft((p) => ({
                            ...p,
                            bioPara3: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        Key Highlights / Credentials (1 per line)
                      </label>
                      <textarea
                        rows={4}
                        className="mca-input"
                        value={credentialsText}
                        onChange={(e) => setCredentialsText(e.target.value)}
                      />
                    </div>

                    {/* Achievements Record Editor (About Coach Page) */}
                    <div className="rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="m-0 text-[1rem] font-extrabold text-[var(--gold-light)]">
                            Achievements Record (About Coach Page)
                          </h3>
                          <p className="mb-0 mt-0.5 text-[0.78rem] text-[var(--text-muted)]">
                            Add, edit, or remove achievements per category.
                            Click <strong>Save</strong> below to publish changes.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleSaveHero}
                          className="mca-btn-primary cursor-pointer rounded-lg px-3 py-1.5 text-[0.76rem] font-bold"
                        >
                          Save Achievements
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5 border-b border-[var(--border)] pb-2.5">
                        {achievementGroupsDraft.map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setActiveAchGroupId(g.id)}
                            className={`cursor-pointer rounded-md border px-2.5 py-1 text-[0.76rem] font-bold transition ${
                              g.id === activeAchGroupId
                                ? 'border-[var(--border-gold)] bg-[rgba(212,175,55,0.16)] text-[var(--gold-light)]'
                                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--border-gold)]'
                            }`}
                          >
                            {g.shortLabel} ({g.items.length})
                          </button>
                        ))}
                      </div>

                      {/* Quick Add Form */}
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[130px_115px_1fr_auto]">
                        <select
                          className="mca-input py-2 text-[0.8rem]"
                          value={newAchScope}
                          onChange={(e) =>
                            setNewAchScope(e.target.value as AchievementScope)
                          }
                          aria-label="Achievement scope"
                        >
                          <option value="International">International</option>
                          <option value="National">National</option>
                          <option value="Regional">Regional</option>
                          <option value="Provincial">Provincial</option>
                          <option value="Official">Official</option>
                          <option value="City">City</option>
                        </select>
                        <input
                          type="text"
                          className="mca-input py-2 text-[0.8rem]"
                          placeholder="Year (opt.)"
                          value={newAchYear}
                          onChange={(e) => setNewAchYear(e.target.value)}
                          aria-label="Achievement year"
                        />
                        <input
                          type="text"
                          className="mca-input py-2 text-[0.8rem]"
                          placeholder="Achievement title..."
                          value={newAchTitle}
                          onChange={(e) => setNewAchTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddAchievement();
                            }
                          }}
                          aria-label="New achievement title"
                        />
                        <button
                          type="button"
                          onClick={handleAddAchievement}
                          className="mca-btn-primary cursor-pointer rounded-lg px-3.5 py-2 text-[0.8rem] font-bold"
                        >
                          + Add
                        </button>
                      </div>

                      {/* Existing Items List */}
                      <div className="mt-3 max-h-[340px] space-y-2 overflow-y-auto pr-1">
                        {(
                          achievementGroupsDraft.find(
                            (g) => g.id === activeAchGroupId
                          )?.items || []
                        ).map((item, idx) => (
                          <div
                            key={`${activeAchGroupId}-${idx}`}
                            className="grid grid-cols-1 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 sm:grid-cols-[120px_105px_1fr_auto]"
                          >
                            <select
                              className="mca-input py-1.5 text-[0.76rem]"
                              value={item.scope}
                              onChange={(e) =>
                                handleUpdateAchievement(activeAchGroupId, idx, {
                                  scope: e.target.value as AchievementScope,
                                })
                              }
                            >
                              <option value="International">International</option>
                              <option value="National">National</option>
                              <option value="Regional">Regional</option>
                              <option value="Provincial">Provincial</option>
                              <option value="Official">Official</option>
                              <option value="City">City</option>
                            </select>
                            <input
                              type="text"
                              className="mca-input py-1.5 text-[0.76rem]"
                              placeholder="Year"
                              value={item.year || ''}
                              onChange={(e) =>
                                handleUpdateAchievement(activeAchGroupId, idx, {
                                  year: e.target.value,
                                })
                              }
                            />
                            <input
                              type="text"
                              className="mca-input py-1.5 text-[0.76rem]"
                              value={item.title}
                              onChange={(e) =>
                                handleUpdateAchievement(activeAchGroupId, idx, {
                                  title: e.target.value,
                                })
                              }
                            />
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteAchievement(activeAchGroupId, idx)
                              }
                              title="Remove achievement"
                              aria-label="Remove achievement"
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[rgba(248,113,113,0.3)] bg-[rgba(248,113,113,0.08)] text-[var(--red)] hover:brightness-110"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Official Ratings Editor */}
                    <div className="rounded-xl border border-[var(--border-gold)] bg-[var(--bg-alt)] p-4">
                      <h3 className="m-0 text-[1rem] font-extrabold text-[var(--gold-light)]">
                        Official Ratings (About Coach Page)
                      </h3>
                      <p className="mb-4 mt-1 text-[0.78rem] text-[var(--text-muted)]">
                        Update your FIDE, Chess.com Peak, and Lichess Peak
                        ratings anytime you reach a new milestone.
                      </p>

                      <div className="space-y-4">
                        <div>
                          <span className="mb-2 block text-[0.74rem] font-bold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                            FIDE Rating
                          </span>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                FIDE Standard
                              </label>
                              <input
                                type="text"
                                className="mca-input"
                                value={
                                  heroDraft.ratings?.fideStandard ??
                                  DEFAULT_COACH_RATINGS.fideStandard
                                }
                                onChange={(e) =>
                                  updateHeroRating('fideStandard', e.target.value)
                                }
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                FIDE Rapid
                              </label>
                              <input
                                type="text"
                                className="mca-input"
                                value={
                                  heroDraft.ratings?.fideRapid ??
                                  DEFAULT_COACH_RATINGS.fideRapid
                                }
                                onChange={(e) =>
                                  updateHeroRating('fideRapid', e.target.value)
                                }
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <span className="mb-2 block text-[0.74rem] font-bold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                            Chess.com Peak
                          </span>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                              <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                Rapid
                              </label>
                              <input
                                type="text"
                                className="mca-input"
                                value={
                                  heroDraft.ratings?.chesscomRapid ??
                                  DEFAULT_COACH_RATINGS.chesscomRapid
                                }
                                onChange={(e) =>
                                  updateHeroRating('chesscomRapid', e.target.value)
                                }
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                Blitz
                              </label>
                              <input
                                type="text"
                                className="mca-input"
                                value={
                                  heroDraft.ratings?.chesscomBlitz ??
                                  DEFAULT_COACH_RATINGS.chesscomBlitz
                                }
                                onChange={(e) =>
                                  updateHeroRating('chesscomBlitz', e.target.value)
                                }
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                Bullet
                              </label>
                              <input
                                type="text"
                                className="mca-input"
                                value={
                                  heroDraft.ratings?.chesscomBullet ??
                                  DEFAULT_COACH_RATINGS.chesscomBullet
                                }
                                onChange={(e) =>
                                  updateHeroRating('chesscomBullet', e.target.value)
                                }
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <span className="mb-2 block text-[0.74rem] font-bold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                            Lichess Peak
                          </span>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                              <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                Rapid
                              </label>
                              <input
                                type="text"
                                className="mca-input"
                                value={
                                  heroDraft.ratings?.lichessRapid ??
                                  DEFAULT_COACH_RATINGS.lichessRapid
                                }
                                onChange={(e) =>
                                  updateHeroRating('lichessRapid', e.target.value)
                                }
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                Blitz
                              </label>
                              <input
                                type="text"
                                className="mca-input"
                                value={
                                  heroDraft.ratings?.lichessBlitz ??
                                  DEFAULT_COACH_RATINGS.lichessBlitz
                                }
                                onChange={(e) =>
                                  updateHeroRating('lichessBlitz', e.target.value)
                                }
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[0.78rem] font-semibold text-[var(--text-muted)]">
                                Bullet
                              </label>
                              <input
                                type="text"
                                className="mca-input"
                                value={
                                  heroDraft.ratings?.lichessBullet ??
                                  DEFAULT_COACH_RATINGS.lichessBullet
                                }
                                onChange={(e) =>
                                  updateHeroRating('lichessBullet', e.target.value)
                                }
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveHero}
                    className="mca-btn-primary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold"
                  >
                    Save Hero, Biography &amp; Ratings
                  </button>
                  {feedback.hero && (
                    <p className="mt-3 text-[0.85rem] text-[var(--green)]">
                      {feedback.hero}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'tab-testimonials' && (
                <div>
                  <h2 className="mb-4 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                    Manage Testimonials
                  </h2>
                  {testimonialsDraft.map((t, idx) => (
                    <div
                      key={idx}
                      className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                          #{idx + 1} · {t.author}
                        </h4>
                        <button
                          type="button"
                          onClick={() =>
                            setTestimonialsDraft((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="mca-btn-danger cursor-pointer rounded-lg px-2.5 py-1 text-[0.78rem] font-bold"
                        >
                          Delete
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="mb-2">
                          <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            Author Name
                          </label>
                          <input
                            type="text"
                            className="mca-input"
                            value={t.author}
                            onChange={(e) =>
                              setTestimonialsDraft((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, author: e.target.value }
                                    : item
                                )
                              )
                            }
                          />
                        </div>
                        <div className="mb-2">
                          <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            Role (Parent / Student)
                          </label>
                          <input
                            type="text"
                            className="mca-input"
                            value={t.role}
                            onChange={(e) =>
                              setTestimonialsDraft((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, role: e.target.value }
                                    : item
                                )
                              )
                            }
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="mb-2">
                          <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            Category Tag
                          </label>
                          <input
                            type="text"
                            className="mca-input"
                            value={t.tag}
                            onChange={(e) =>
                              setTestimonialsDraft((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, tag: e.target.value }
                                    : item
                                )
                              )
                            }
                          />
                        </div>
                        <div className="mb-2">
                          <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                            Initials
                          </label>
                          <input
                            type="text"
                            className="mca-input"
                            value={t.initials}
                            onChange={(e) =>
                              setTestimonialsDraft((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, initials: e.target.value }
                                    : item
                                )
                              )
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          Quote
                        </label>
                        <textarea
                          rows={2}
                          className="mca-input"
                          value={t.text}
                          onChange={(e) =>
                            setTestimonialsDraft((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, text: e.target.value }
                                  : item
                              )
                            )
                          }
                        />
                      </div>
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleAddTestimonial}
                      className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold"
                    >
                      + Add Testimonial
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveTestimonials}
                      className="mca-btn-primary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold"
                    >
                      Save Testimonials
                    </button>
                  </div>
                  {feedback.testimonials && (
                    <p className="mt-3 text-[0.85rem] text-[var(--green)]">
                      {feedback.testimonials}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'tab-contact' && (
                <div>
                  <h2 className="mb-4 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                    Contact, Venue &amp; Policies
                  </h2>
                  <div className="mb-4 space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        Contact Intro
                      </label>
                      <textarea
                        rows={2}
                        className="mca-input"
                        value={contactDraft.tagline}
                        onChange={(e) =>
                          setContactDraft((p) => ({
                            ...p,
                            tagline: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          Venue
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          value={contactDraft.venue}
                          onChange={(e) =>
                            setContactDraft((p) => ({
                              ...p,
                              venue: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          Phone / WhatsApp
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          value={contactDraft.phone}
                          onChange={(e) =>
                            setContactDraft((p) => ({
                              ...p,
                              phone: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          Email
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          value={contactDraft.email}
                          onChange={(e) =>
                            setContactDraft((p) => ({
                              ...p,
                              email: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          Copyright Text
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          value={contactDraft.copyright}
                          onChange={(e) =>
                            setContactDraft((p) => ({
                              ...p,
                              copyright: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        Footer Description
                      </label>
                      <input
                        type="text"
                        className="mca-input"
                        value={contactDraft.footerDesc}
                        onChange={(e) =>
                          setContactDraft((p) => ({
                            ...p,
                            footerDesc: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="mb-4 space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <h4 className="m-0 text-base font-extrabold text-[var(--gold-light)]">
                      Policies &amp; FAQs
                    </h4>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        Terms &amp; Conditions
                      </label>
                      <textarea
                        rows={2}
                        className="mca-input"
                        value={policiesDraft.terms}
                        onChange={(e) =>
                          setPoliciesDraft((p) => ({
                            ...p,
                            terms: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        Refund Policy
                      </label>
                      <textarea
                        rows={2}
                        className="mca-input"
                        value={policiesDraft.refund}
                        onChange={(e) =>
                          setPoliciesDraft((p) => ({
                            ...p,
                            refund: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                        FAQs
                      </label>
                      <textarea
                        rows={3}
                        className="mca-input"
                        value={policiesDraft.faqs}
                        onChange={(e) =>
                          setPoliciesDraft((p) => ({
                            ...p,
                            faqs: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveContact}
                    className="mca-btn-primary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold"
                  >
                    Save Contact &amp; Policies
                  </button>
                  {feedback.contact && (
                    <p className="mt-3 text-[0.85rem] text-[var(--green)]">
                      {feedback.contact}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'tab-backup' && (
                <div>
                  <h2 className="mb-4 text-[1.45rem] font-extrabold tracking-[-0.025em]">
                    Export Standalone Code &amp; Security
                  </h2>
                  <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <h4 className="mb-2 text-base font-extrabold text-[var(--gold-light)]">
                      1-Click Standalone Website Export (All Photos + Edits
                      Baked In)
                    </h4>
                    <p className="mb-3.5 text-[0.86rem] text-[var(--text-muted)]">
                      Downloads a fresh <code>index.html</code> containing your
                      uploaded Logo, Coach Photos, all{' '}
                      <strong>{siteData.gallery.length} Gallery photos</strong>,
                      Merchandise images, GCash QR, schedules, vouchers, and
                      every CMS change—ready to upload directly to any web host.
                    </p>
                    <button
                      type="button"
                      disabled={isExportingHtml}
                      onClick={handleDownloadStandaloneHtml}
                      className="mca-btn-primary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold disabled:cursor-wait disabled:opacity-75"
                    >
                      {isExportingHtml
                        ? exportProgress || 'Embedding all photos...'
                        : 'Download Standalone index.html'}
                    </button>
                    {feedback.backup && (
                      <p className="mt-3 mb-0 text-[0.85rem] font-semibold text-[var(--green)]">
                        {feedback.backup}
                      </p>
                    )}
                  </div>

                  <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <h4 className="mb-3 text-base font-extrabold text-[var(--gold-light)]">
                      Change Admin Credentials
                    </h4>
                    <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          Admin Email / Username
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          value={authEmailDraft}
                          onChange={(e) => setAuthEmailDraft(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[0.8rem] font-semibold text-[var(--text-muted)]">
                          New Password
                        </label>
                        <input
                          type="text"
                          className="mca-input"
                          value={authPassDraft}
                          onChange={(e) => setAuthPassDraft(e.target.value)}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveAuth}
                      className="mca-btn-primary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold"
                    >
                      Update Admin Login
                    </button>
                    {feedback.auth && (
                      <p className="mt-3 text-[0.85rem] text-[var(--green)]">
                        {feedback.auth}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4">
                    <h4 className="mb-3 text-base font-extrabold text-[var(--gold-light)]">
                      JSON Data Backup
                    </h4>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleExportJson}
                        className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold"
                      >
                        Download Backup (.json)
                      </button>
                      <label className="mca-btn-secondary cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold">
                        Import Backup (.json)
                        <input
                          type="file"
                          accept=".json"
                          onChange={handleImportJson}
                          className="hidden"
                        />
                      </label>
                      {!confirmResetOpen ? (
                        <button
                          type="button"
                          onClick={() => setConfirmResetOpen(true)}
                          className="mca-btn-danger cursor-pointer rounded-[10px] px-4 py-2.5 text-[0.88rem] font-bold"
                        >
                          Reset All Website Content to Defaults
                        </button>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[0.84rem] text-[var(--amber)]">
                            Confirm reset?
                          </span>
                          <button
                            type="button"
                            onClick={handleResetDefaults}
                            className="mca-btn-danger cursor-pointer rounded-lg px-3 py-1.5 text-[0.8rem] font-bold"
                          >
                            Yes, Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmResetOpen(false)}
                            className="mca-btn-secondary cursor-pointer rounded-lg px-3 py-1.5 text-[0.8rem] font-bold"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                    {feedback.backup && (
                      <p className="mt-3 text-[0.85rem] text-[var(--green)]">
                        {feedback.backup}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
