import type {
  AdminAuth,
  CoachAchievementGroup,
  CoachRatings,
  EnrolleeAccount,
  EnrollmentAvailability,
  F2FRatePreset,
  F2FSessionMode,
  GalleryItem,
  LinkedStudentProfile,
  MerchItem,
  OnlineSlot,
  PreparedActionLinks,
  RouteId,
  SiteData,
  StudentChessRatings,
  StudentInquiry,
  StudentTransaction,
  ThemeMode,
  TransactionStatus,
  TransactionType,
  VoucherCode,
  VoucherScope,
} from '../types';
import { DRIVE_GALLERY_ITEMS } from './galleryManifest';

export const DATA_KEY = 'mca-site-cms-v4';
export const BOOKINGS_KEY = 'mca-online-bookings-v1';
export const AUTH_KEY = 'mca-admin-auth-v1';
export const SESSION_KEY = 'mca-admin-logged-in';
export const ENROLLEES_KEY = 'mca-enrollees-v1';
export const ENROLLEE_SESSION_KEY = 'mca-enrollee-session-v1';
export const TRANSACTIONS_KEY = 'mca-transactions-v1';
export const INQUIRIES_KEY = 'mca-inquiries-v1';
export const VOUCHERS_KEY = 'mca-vouchers-v1';
export const THEME_KEY = 'mca-royal-theme';

export const DEFAULT_LOGO_PATH = './assets/mca-logo.png';
export const DEFAULT_GCASH_QR_PATH = './assets/aistudio/gcash_qr.png';
export const DEFAULT_HOME_PHOTO_PATH =
  './assets/gallery/tournaments/tournaments-1.jpg';
export const DEFAULT_ABOUT_COACH_PHOTO_PATH =
  './assets/defaults/coach_nezil_portrait.jpg';

export const CHESS_LEVEL_OPTIONS: string[] = [
  'Zero Knowledge',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Club Player',
  'Tournament Player',
  'Varsity Player',
  'Rated Player',
  'Master & Titled Player',
];

const LEGACY_LEVEL_MAP: Record<string, string> = {
  'Competitive / Tournament': 'Tournament Player',
  'Varsity / School Team': 'Varsity Player',
  'Rated Player (FIDE / NCFP)': 'Rated Player',
  'Master / Titled Player': 'Master & Titled Player',
};

export function normalizeChessLevel(raw?: string): string {
  const clean = (raw || '').trim();
  if (!clean) return 'Zero Knowledge';
  return LEGACY_LEVEL_MAP[clean] || clean;
}

export function cleanStudentRatings(
  ratings?: StudentChessRatings
): Required<StudentChessRatings> {
  return {
    onlineRapid: (ratings?.onlineRapid || '').trim(),
    onlineBlitz: (ratings?.onlineBlitz || '').trim(),
    fideRating: (ratings?.fideRating || '').trim(),
    ncfpRating: (ratings?.ncfpRating || '').trim(),
  };
}

export function formatStudentRatingsSummary(
  ratings?: StudentChessRatings
): string {
  if (!ratings) return '';
  const parts: string[] = [];
  if (ratings.onlineRapid?.trim()) {
    parts.push(`Rapid: ${ratings.onlineRapid.trim()}`);
  }
  if (ratings.onlineBlitz?.trim()) {
    parts.push(`Blitz: ${ratings.onlineBlitz.trim()}`);
  }
  if (ratings.fideRating?.trim()) {
    parts.push(`FIDE: ${ratings.fideRating.trim()}`);
  }
  if (ratings.ncfpRating?.trim()) {
    parts.push(`NCFP: ${ratings.ncfpRating.trim()}`);
  }
  return parts.join(' · ');
}

export const GALLERY_CATEGORY_DEFAULT_PHOTOS: Record<
  GalleryItem['cat'],
  string
> = {
  f2f: './assets/gallery/f2f/f2f-1.jpg',
  online: './assets/gallery/online/online-1.jpg',
  achievements: './assets/gallery/achievements/ach-1.jpg',
  tournaments: './assets/gallery/tournaments/tournaments-1.jpg',
  clinic: './assets/gallery/clinic/clinic-1.jpg',
  officiating: './assets/gallery/officiating/officiating-1.jpg',
};

export const GALLERY_CATEGORY_DETAILS: Record<
  GalleryItem['cat'],
  { label: string; title: string; desc: string; icon: string }
> = {
  f2f: {
    label: 'Face to Face',
    title: 'Face to Face Classes',
    desc: 'In-person coaching, guided board drills, and sparring sessions in Calapan City.',
    icon: '♞',
  },
  online: {
    label: 'Online',
    title: 'Online Coaching',
    desc: 'Personalized 1-on-1 online lessons and game analysis via Zoom, Lichess, and Chess.com.',
    icon: '💻',
  },
  achievements: {
    label: 'Students Achievements & Play',
    title: 'Students Achievements & Play',
    desc: 'MCA students competing, winning tournament awards, and enjoying competitive play.',
    icon: '🏅',
  },
  tournaments: {
    label: 'Tournaments',
    title: 'Tournaments',
    desc: 'Coach Nezil Merilles competing in local, regional, and national chess tournaments.',
    icon: '🏆',
  },
  clinic: {
    label: 'Sports Clinic & Workshop',
    title: 'Sports Clinic & Workshop',
    desc: 'Community chess clinics, school trainings, and interactive strategy workshops.',
    icon: '📋',
  },
  officiating: {
    label: 'Officiating',
    title: 'Tournament Officiating',
    desc: 'Licensed National Arbiter duties and official tournament supervision.',
    icon: '⚖️',
  },
};

export const FALLBACK_LOGO_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#ffffff"/><path d="M32 22h36v10l-8 8v34h12v10H28V74h12V40l-8-8V22z" fill="#0b1e44"/></svg>`
  );

export const FALLBACK_COACH_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#173a82"/><stop offset="1" stop-color="#07142e"/></linearGradient></defs><rect width="600" height="450" fill="url(#g)"/><text x="300" y="205" text-anchor="middle" font-size="110" fill="#f4d56d">♚</text><text x="300" y="275" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="22" fill="#ffffff">AGM Nezil Arj M. Merilles</text><text x="300" y="308" text-anchor="middle" font-family="Arial,sans-serif" font-size="15" fill="#bfd2f2">Admin Login → Logo &amp; Coach Photo to embed photo</text></svg>`
  );

export const ROUTES: RouteId[] = [
  'home',
  'programs',
  'elite',
  'book-online',
  'about',
  'gallery',
  'merch',
  'contact',
  'student',
  'admin',
];

export const DEFAULT_ADMIN_AUTH: AdminAuth = {
  email: 'merilleschessacademy@gmail.com',
  pass: 'MCA2023',
};

export const DEFAULT_ENROLLMENT_AVAILABILITY: EnrollmentAvailability = {
  onlineOpen: true,
  f2fOpen: true,
  onlineClosedReason:
    'Online 1-on-1 booking is temporarily paused. Please check back soon or message us directly.',
  f2fClosedReason:
    'Face-to-Face classroom enrollment is temporarily paused. Please check back soon or message us directly.',
  onlineAvailableDays: [1, 2, 3, 4, 5],
};

export function formatOnlineDaysLabel(days?: number[]): string {
  const unique = Array.from(
    new Set(
      (Array.isArray(days) && days.length > 0 ? days : [1, 2, 3, 4, 5]).filter(
        (d) => d >= 0 && d <= 6
      )
    )
  ).sort((a, b) => a - b);

  const key = unique.join(',');
  if (key === '1,2,3,4,5') return 'Monday to Friday';
  if (key === '0,1,2,3,4,5,6') return 'Monday to Sunday';
  if (key === '0,6') return 'Saturday & Sunday';
  if (key === '1,2,3,4,5,6') return 'Monday to Saturday';
  if (key === '0,1,2,3,4,5') return 'Mon–Fri & Sun';

  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  // Order Mon..Sun for cleaner reading
  const ordered = [1, 2, 3, 4, 5, 6, 0].filter((d) => unique.includes(d));
  return ordered.map((d) => names[d]).join(', ');
}

export const DEFAULT_F2F_MAX_SLOTS = 12;

export function formatTime24To12Pht(hour: number, min: number): string {
  const safeH = Math.max(0, Math.min(23, Math.floor(hour || 0)));
  const safeM = Math.max(0, Math.min(59, Math.floor(min || 0)));
  const suffix = safeH >= 12 ? 'PM' : 'AM';
  const h12 = safeH % 12 === 0 ? 12 : safeH % 12;
  return `${h12}:${String(safeM).padStart(2, '0')} ${suffix}`;
}

export function getOnlineSlotsForDate(
  dateStr: string,
  regularSlots: OnlineSlot[],
  extraSlotsByDate?: Record<string, OnlineSlot[]>
): Array<OnlineSlot & { isExtra?: boolean }> {
  const baseIds = new Set(regularSlots.map((s) => s.id));
  const combined: Array<OnlineSlot & { isExtra?: boolean }> = regularSlots.map(
    (s) => ({ ...s, isExtra: false })
  );
  const extras = extraSlotsByDate?.[dateStr] || [];
  for (const ex of extras) {
    if (!baseIds.has(ex.id) && !combined.some((c) => c.id === ex.id)) {
      combined.push({ ...ex, isExtra: true });
    }
  }
  return combined.sort((a, b) => a.hour * 60 + a.min - (b.hour * 60 + b.min));
}

export function getF2FTrackSlotInfo(
  f2fSchedule:
    | {
        maxSlotsPerTrack?: number;
        trackSlotsTaken?: {
          beginner?: number;
          advanced?: number;
          elite?: number;
        };
        dates?: Array<{ date?: string }>;
        trackDates?: {
          beginner?: Array<{ date?: string }>;
          advanced?: Array<{ date?: string }>;
          elite?: Array<{ date?: string }>;
        };
      }
    | undefined,
  track: 'beginner' | 'advanced' | 'elite'
): { max: number; taken: number; remaining: number; hasSchedule: boolean } {
  const rawMax = Number(f2fSchedule?.maxSlotsPerTrack);
  const max =
    Number.isFinite(rawMax) && rawMax >= 1 ? Math.floor(rawMax) : DEFAULT_F2F_MAX_SLOTS;
  const rawTaken = Number(f2fSchedule?.trackSlotsTaken?.[track] ?? 0);
  const taken = Math.max(
    0,
    Math.min(max, Number.isFinite(rawTaken) ? Math.floor(rawTaken) : 0)
  );
  const datesForTrack =
    track === 'elite'
      ? f2fSchedule?.trackDates?.elite || []
      : f2fSchedule?.trackDates?.[track] || f2fSchedule?.dates || [];
  const hasSchedule = datesForTrack.some(
    (item) => typeof item?.date === 'string' && item.date.trim().length > 0
  );
  return {
    max,
    taken,
    remaining: Math.max(0, max - taken),
    hasSchedule,
  };
}

export function formatF2FSlotsLabel(
  remaining: number,
  max: number
): string {
  if (remaining <= 0) return 'Full';
  if (remaining === 1) return 'Only 1 slot left!';
  if (remaining <= 4) return `Only ${remaining} slots left!`;
  if (remaining >= max) return `${max} slots open`;
  return `${remaining} slots left`;
}

export const GALLERY_ITEMS: GalleryItem[] = DRIVE_GALLERY_ITEMS;

export const DEFAULT_MERCH: MerchItem[] = [
  {
    id: 'm1',
    name: 'MCA Official Sublimated Shirt',
    category: 'Sublimated Shirt',
    price: '₱550',
    sizes: 'XS, S, M, L, XL, XXL',
    desc: 'Full-sublimation zippered Merilles Chess Academy shirt featuring the official MCA design. Breathable, vibrant, and ideal for tournaments, training sessions, and everyday wear.',
    status: 'Available',
    imageDataUrl: './assets/defaults/merch_sublimated_shirt.png',
    featured: true,
  },
];

export const DEFAULT_COACH_RATINGS: CoachRatings = {
  fideStandard: '1950',
  fideRapid: '2016',
  chesscomRapid: '2462',
  chesscomBlitz: '2794',
  chesscomBullet: '2807',
  lichessRapid: '2416',
  lichessBlitz: '2684',
  lichessBullet: '2780',
};

export const COACH_ACHIEVEMENT_GROUPS: CoachAchievementGroup[] = [
  {
    id: 'leadership',
    label: 'Leadership, Appointments & Recognitions',
    shortLabel: 'Leadership & Roles',
    items: [
      {
        scope: 'City',
        year: '2021–2026',
        title: 'Club President, United Chess Players of Calapan, Inc.',
      },
      {
        scope: 'National',
        year: '2021–2026',
        title:
          'Home Grown Player, Professional Chess Association of the Philippines (PCAP)',
      },
      {
        scope: 'Official',
        year: '2022–2025',
        title: 'City Meet Tournament Manager',
      },
      {
        scope: 'Official',
        year: '2023–2025',
        title: 'MIMAROPA Regional Athletic Meet Chess Official',
      },
      {
        scope: 'City',
        year: '2022–2025',
        title: 'Trainer – Tama Workshop Sports Clinic',
      },
      {
        scope: 'City',
        year: '2021',
        title: 'Trainer – Virtual Workshop and Sports Clinic',
      },
      {
        scope: 'City',
        year: '2026',
        title: 'Trainer – MBS Sports Clinic Chess',
      },
      {
        scope: 'Provincial',
        year: '2023 & 2026',
        title: 'Gintong Kabataan Awards – Sports Excellence Awardee',
      },
    ],
  },
  {
    id: 'tournaments',
    label: 'Tournament Achievements',
    shortLabel: 'Tournaments',
    items: [
      {
        scope: 'Provincial',
        year: '2026',
        title: 'Gold Medalist – 6th Morada Cup Open Rapid Chess Tournament',
      },
      {
        scope: 'Provincial',
        year: '2025',
        title: 'Gold Medalist – 4th Bahaghari Chess Cup',
      },
      {
        scope: 'Provincial',
        year: '2025',
        title:
          'Silver Medalist – 4th Morada Cup FIDE Rated Open Rapid Chess Tournament',
      },
      {
        scope: 'Provincial',
        year: '2024',
        title: 'Silver Medalist – 2nd Bahaghari Chess Cup',
      },
      {
        scope: 'National',
        year: '2023',
        title: 'Silver Medalist – Philippine National Games (Blitz)',
      },
      {
        scope: 'Provincial',
        year: '2022',
        title: 'Gold Medalist – Morada Cup Bansud Open Rapid Chess Tournament',
      },
      {
        scope: 'National',
        year: '2021',
        title: 'Bronze Medalist – PSC-NCFP Selection Semi Finals (Grand Finalist)',
      },
      {
        scope: 'National',
        year: '2021',
        title:
          'Bronze Medalist – PSC-NCFP Southern Luzon Leg (National Qualifier)',
      },
      {
        scope: 'National',
        title:
          'Silver Medalist (Blitz) & 5th Place (Rapid) – SEA Games Mindanao Qualifying Round',
      },
      {
        scope: 'National',
        title:
          'Bronze Medalist (Board 3) – Inter-Cities/Provinces Chess Tournament',
      },
      {
        scope: 'Regional',
        title:
          'Board 1 Champion & Second Place Team – Calapan City Inter-Town Rapid',
      },
    ],
  },
  {
    id: 'youth',
    label: 'Youth & Collegiate Achievements',
    shortLabel: 'Youth & Collegiate',
    items: [
      {
        scope: 'Regional',
        year: '2013–2017',
        title: '4-Time Champion – Regional PRISAA (Collegiate)',
      },
      {
        scope: 'National',
        year: '2015, 2017',
        title:
          '4-Time National PRISAA Qualifier (Champion & Silver Medalist)',
      },
      {
        scope: 'Regional',
        year: '2007–2013',
        title: '7-Time Champion – MIMAROPARAA',
      },
      {
        scope: 'National',
        year: '2007–2013',
        title: '7-Time Qualifier – Palarong Pambansa (Bronze Medalist)',
      },
      {
        scope: 'International',
        title: '10th Place – 11th ASEAN Age Group Chess Championship',
      },
      {
        scope: 'Regional',
        year: '2012',
        title:
          'Back-to-Back Champion – Regional Batang Pinoy (Standard, Rapid, Blitz)',
      },
      {
        scope: 'National',
        year: '2012',
        title: 'Silver Medalist (Rapid) – National Batang Pinoy',
      },
      {
        scope: 'National',
        title:
          'Silver Medalist – 19th Shell National Youth Active Chess Championship (Grand Finalist)',
      },
      {
        scope: 'National',
        title: 'Podium Finisher – 2nd & 4th Lifecore Enterprise Open Tournaments',
      },
    ],
  },
];

export const DEFAULT_F2F_PRESETS: Record<F2FSessionMode, F2FRatePreset> = {
  5: {
    sessionsLabel: '5 Sessions / Month',
    days: 'Sat & Sun',
    rate: '₱2,500',
    rateSub: 'New student',
    promoLabel: 'Returning Tutee',
    promoRate: '₱2,000',
    promoNote: 'Save ₱500',
  },
  10: {
    sessionsLabel: '10 Sessions / Batch',
    days: 'Sat & Sun (Extended)',
    rate: '₱5,000',
    rateSub: 'New student',
    promoLabel: 'Returning Tutee',
    promoRate: '₱4,500',
    promoNote: 'Save ₱500',
  },
};

export const DEFAULT_DATA: SiteData = {
  assets: {
    logoDataUrl: '',
    coachDataUrl: '',
    homePhotoDataUrl: DEFAULT_HOME_PHOTO_PATH,
    aboutCoachPhotoDataUrl: DEFAULT_ABOUT_COACH_PHOTO_PATH,
    homePhotoPos: 'center',
    aboutCoachPhotoPos: 'top',
  },
  hero: {
    badge1: 'Open to All Ages and Skill Levels - From Zero Knowledge to Master Level',
    badge2: 'Produced Regional and National Athletes',
    headline:
      'Learn Chess with Purpose.<br /><span class="text-gold">Compete with Confidence.</span>',
    lead: 'Merilles Chess Academy helps beginners build solid habits and prepares competitive players for regional and national tournaments through clear, patient instruction. Choose between private 1-on-1 online lessons or join our face-to-face classroom batches in Calapan City.',
    coachName: 'Nezil Arj M. Merilles',
    coachPill: 'Arena Grandmaster · Head Coach & Founder',
    motto: '“LUDIMUS SAPIENTIAM, VINCIMUS MENTES | WE PLAY WISDOM, WE CONQUER MINDS.”',
    stats: [
      { num: '20+ Yrs.', title: 'Chess Experience', sub: 'Competitive chess background' },
      { num: 'All Levels', title: 'Chess Development', sub: 'From beginner to advanced' },
      { num: '1-on-1', title: 'Online Class', sub: 'Personalized training' },
      { num: 'Group', title: 'Face-to-Face Class', sub: 'In-person coaching' },
    ],
    bioHeading: 'Learn from Arena Grandmaster Nezil Arj M. Merilles',
    bioPara1:
      'Nezil Arj M. Merilles is a Filipino chess player with over 20 years of active competitive experience. He is an Arena Grandmaster, Philippine National Chess Trainer, National Arbiter, Licensed Professional Teacher, Founder of Merilles Chess Academy (MCA), and President of the United Chess Players of Calapan, Inc. (UCPCI). He also serves as an officiating official in chess competitions.',
    bioPara2:
      'He is a former Philippine Team Selection Grand Finals qualifier and a seven-time consecutive MIMAROPA Regional Champion (2007-2013). He represented MIMAROPA at the Palarong Pambansa seven times, winning Bronze in 2012. In collegiate chess, he became a four-time Regional PRISAA Board 1 Champion and the 2015 National PRISAA Champion.',
    bioPara3:
      'As a coach, he has developed athletes who competed in Regional and National Events, earning multiple medals. He is committed to developing players of all ages and skill levels, from complete beginners to advanced and competitive players.',
    credentials: [
      'Arena Grandmaster (AGM) — Head Coach & Founder',
      '7-Time Consecutive MIMAROPARAA Champion',
      '7-Time Palarong Pambansa Qualifier',
      'Multiple National Medalist',
      'Philippine Team Selection Qualifier',
      'Licensed National Arbiter & Licensed National Trainer',
    ],
    achievementGroups: COACH_ACHIEVEMENT_GROUPS.map((g) => ({
      ...g,
      items: g.items.map((item) => ({ ...item })),
    })),
    ratings: { ...DEFAULT_COACH_RATINGS },
  },
  eliteSectionTitle: 'Elite Class & Specialized Training',
  eliteSectionSubtitle:
    'Intensive master-level training designed for varsity athletes, regional medalists, and national qualifiers. Schedule is TBA and will be announced soon.',
  classes: [
    {
      id: 'online-1on1',
      placement: 'programs',
      type: 'Online · 1-on-1',
      status: 'Available',
      title: 'Online Coaching',
      desc: 'Personalized one-on-one coaching with AGM Nezil Merilles, available worldwide. Training includes tailored opening preparation, tactical development and tournament game debriefs.',
      days: 'Monday - Friday',
      time: '5:00 PM – 9:30 PM PHT',
      sessions: 'Flexible 1-on-1',
      duration: '1 Hour per session',
      venue: 'Zoom & Lichess or Chess.com',
      rate: '₱500',
      rateSub: 'Single session',
      promoLabel: '10-Session Package',
      promoRate: '₱4,000',
      promoNote: 'Save ₱1,000',
      featured: true,
      isOnlineCalendar: true,
    },
    {
      id: 'beginner-f2f',
      placement: 'programs',
      type: 'Group · Face to Face',
      status: 'Awaiting Schedule',
      title: 'Zero Knowledge / Beginner Class',
      desc: 'Focused on chess fundamentals, checkmate patterns, board geometry, and opening principles through guided practice and peer learning.',
      days: 'Sat & Sun',
      time: '09:00 AM - 11:00 AM',
      sessions: '5 Sessions / Month',
      duration: '2 Hours per session',
      venue: 'Good Shepherd, Bulusan, Calapan City',
      rate: '₱2,500',
      rateSub: 'New student',
      promoLabel: 'Returning Tutee',
      promoRate: '₱2,000',
      promoNote: 'Save ₱500',
      featured: false,
      isOnlineCalendar: false,
    },
    {
      id: 'advanced-f2f',
      placement: 'programs',
      type: 'Group · Face to Face',
      status: 'Awaiting Schedule',
      title: 'Intermediate / Advanced Class',
      desc: 'Focused on calculation training, middle game strategy, end game mastery, and tournament preparation through structured practice and peer sparring.',
      days: 'Sat & Sun',
      time: '01:00 PM - 03:00 PM',
      sessions: '5 Sessions / Month',
      duration: '2 Hours per session',
      venue: 'Good Shepherd, Bulusan, Calapan City',
      rate: '₱2,500',
      rateSub: 'New student',
      promoLabel: 'Returning Tutee',
      promoRate: '₱2,000',
      promoNote: 'Save ₱500',
      featured: false,
      isOnlineCalendar: false,
    },
    {
      id: 'elite-class',
      placement: 'elite',
      type: 'Elite · Invitational / Small Group',
      status: 'TBA',
      title: 'Elite Class',
      desc: 'High-intensity competitive training for regional/national athletes and serious tournament players—covering deep calculation, master endgames, repertoire prep, and clock sparring.',
      days: 'To be announced',
      time: 'To be announced',
      sessions: 'Custom Monthly Track',
      duration: '2 Hours per session',
      venue: 'Good Shepherd, Bulusan, Calapan City',
      rate: 'TBA',
      rateSub: '(Custom / By Assessment)',
      featured: true,
      isOnlineCalendar: false,
    },
  ],
  onlineSlots: [
    { id: '17:00', startPht: '5:00 PM', endPht: '6:00 PM', hour: 17, min: 0 },
    { id: '18:10', startPht: '6:10 PM', endPht: '7:10 PM', hour: 18, min: 10 },
    { id: '19:20', startPht: '7:20 PM', endPht: '8:20 PM', hour: 19, min: 20 },
    { id: '20:30', startPht: '8:30 PM', endPht: '9:30 PM', hour: 20, min: 30 },
  ],
  extraSlotsByDate: {},
  f2fSchedule: {
    mode: 5,
    maxSlotsPerTrack: DEFAULT_F2F_MAX_SLOTS,
    trackSlotsTaken: {
      beginner: 0,
      advanced: 0,
      elite: 0,
    },
    trackModes: {
      beginner: 5,
      advanced: 5,
      elite: 5,
    },
    trackDates: {
      beginner: [
        { id: 'beg-1', date: '', label: 'Session 1' },
        { id: 'beg-2', date: '', label: 'Session 2' },
        { id: 'beg-3', date: '', label: 'Session 3' },
        { id: 'beg-4', date: '', label: 'Session 4' },
        { id: 'beg-5', date: '', label: 'Session 5' },
      ],
      advanced: [
        { id: 'adv-1', date: '', label: 'Session 1' },
        { id: 'adv-2', date: '', label: 'Session 2' },
        { id: 'adv-3', date: '', label: 'Session 3' },
        { id: 'adv-4', date: '', label: 'Session 4' },
        { id: 'adv-5', date: '', label: 'Session 5' },
      ],
      elite: [
        { id: 'eli-1', date: '', label: 'Session 1' },
        { id: 'eli-2', date: '', label: 'Session 2' },
        { id: 'eli-3', date: '', label: 'Session 3' },
        { id: 'eli-4', date: '', label: 'Session 4' },
        { id: 'eli-5', date: '', label: 'Session 5' },
      ],
    },
    batchTitle: 'Face-to-Face Classroom Batch',
    time: 'Sat & Sun · 9:00 AM–11:00 AM / 1:00 PM–3:00 PM',
    venue: 'Good Shepherd, Bulusan, Calapan City',
    note: 'Dates are manually updated per batch.',
    dates: [
      { id: 'f2f-1', date: '', label: 'Session 1' },
      { id: 'f2f-2', date: '', label: 'Session 2' },
      { id: 'f2f-3', date: '', label: 'Session 3' },
      { id: 'f2f-4', date: '', label: 'Session 4' },
      { id: 'f2f-5', date: '', label: 'Session 5' },
    ],
    presets: cloneData(DEFAULT_F2F_PRESETS),
  },
  enrollmentAvailability: cloneData(DEFAULT_ENROLLMENT_AVAILABILITY),
  paymentSettings: {
    gcashEnabled: true,
    gcashAccountName: 'NEZIL ARJ M. MERILLES',
    gcashNumber: '0912 837 4521',
    gcashQrDataUrl: DEFAULT_GCASH_QR_PATH,
    gcashNote:
      'Scan QR Ph or Express Send to 0912 837 4521, then enter your GCash Ref # when submitting.',
    wiseEnabled: true,
    wiseAccountName: 'NEZIL ARJ MAGNAYE MERILLES',
    wiseDetail: 'nezilarjmerilles@gmail.com',
    wiseBankAccountNumber: '219905903692',
    wiseRoutingNumber: '101019628',
    wiseSwiftBic: 'TRWIUS35XXX',
    wiseBankNameAddress:
      'Wise US Inc, 108 W 13th St, Wilmington, DE, 19801, United States',
    wiseNote:
      'For international / foreign enrollees. Send via Wise email or US bank details, then paste your transfer reference.',
  },
  testimonials: [
    {
      tag: 'Face-to-Face',
      author: 'Melody P.',
      role: 'Parent',
      initials: 'MP',
      text: 'My son Tyron has been a proud MCA student since 2021. With proper training, MCA helped him develop his talent and compete in Batang Pinoy, MRAA, and many other tournaments. Not only did his chess ability improve, but he also learned to truly enjoy the game with fellow enthusiasts.',
    },
    {
      tag: 'Face-to-Face',
      author: 'Glamorose A.',
      role: 'Parent',
      initials: 'GA',
      text: 'He became good at chess and developed great communication skills with other players.',
    },
    {
      tag: 'Face-to-Face',
      author: 'JV A.',
      role: 'Parent',
      initials: 'JA',
      text: 'Simula nang mag-training si Rolan sa MCA, lalong umunlad ang kanyang kakayahan sa chess. Maraming salamat kay Coach Nezil sa walang sawang pasensya, tiyaga, at dedikasyon sa paghubog sa talento ng aming anak.',
    },
    {
      tag: 'Face-to-Face',
      author: 'Trixie S.',
      role: 'Parent',
      initials: 'TS',
      text: "As a mom with zero knowledge about chess, I chose MCA because of their impressive credentials and responsiveness. You can really see Coach Nezil’s initiative in helping the kids improve, and I can clearly see the improvement in my child's gameplay.",
    },
    {
      tag: 'Online',
      author: 'Melody D.',
      role: 'Parent',
      initials: 'MD',
      text: "The support and mentorship from MCA contributed to Savina's growth not only as a chess player but also as a more confident, patient, and determined individual. They encouraged her to accept challenges and enjoy the learning process.",
    },
    {
      tag: 'Online',
      author: 'Jean A.',
      role: 'Parent',
      initials: 'JA',
      text: 'Since enrolling at MCA, our son’s Elo rating continues to climb—a steady sign that the training is effective. Coach Nezil guides each student through fundamentals, tactics, and strategic thinking. His progress even earned him a place to compete in Batang Pinoy 2026!',
    },
    {
      tag: 'Face-to-Face',
      author: 'Zhian C.',
      role: 'Student',
      initials: 'ZC',
      text: 'MCA has greatly helped me improve my chess skills. It taught me various openings and helped me develop critical thinking skills for my games. I highly recommend MCA to anyone looking to level up.',
    },
    {
      tag: 'Face-to-Face',
      author: 'Darlyn C.',
      role: 'Parent',
      initials: 'DC',
      text: 'The Face-to-Face Training Program was exactly what my daughter needed. It helped her refine her technique, fix bad habits, and bridged the gap between knowing the basics and confidently executing them. Highly recommend!',
    },
    {
      tag: 'Online',
      author: 'Christine M.',
      role: 'Parent',
      initials: 'CM',
      text: "Thank you very much for your patience and effort. Malaki po ang in-improve ni Jamir, hindi lang sa chess pati na rin sa discipline and behavior. Your passion brought us this far! Kudos po to MCA and to Ma'am Julia for being one of the backbones ng MCA.",
    },
    {
      tag: 'Face-to-Face',
      author: 'Shalla I.',
      role: 'Parent',
      initials: 'SI',
      text: 'It makes me so happy to see how much my son has improved since starting his training at MCA. Seeing his progress, growing confidence, better focus, and deeper understanding of the game makes all the effort worthwhile. A heartfelt thank you to Coach Nezil and Coach Julia!',
    },
    {
      tag: 'Face-to-Face & Online',
      author: 'Jaymer E.',
      role: 'Student',
      initials: 'JE',
      text: 'Nung nagsimula po ako sa MCA, tumaas ang Elo ko from 730 to 1000. Ngayon, 1225 Elo na po ako sa Chess.com!',
    },
    {
      tag: 'Face-to-Face',
      author: 'Eliya A.',
      role: 'Student',
      initials: 'EA',
      text: 'Ever since I joined MCA, my chess skills have improved a lot. Through the training and guidance of Coach Nezil, I learned the core principles of chess, became a better player, and gained the confidence to play against other highly skilled players.',
    },
    {
      tag: 'Face-to-Face',
      author: 'Vivian E.',
      role: 'Grandmother',
      initials: 'VE',
      text: 'My grandson Janjed had a natural interest in chess, and we were encouraged to get him formal training. Thank you so much to MCA for teaching, supporting, and improving his skills. He is now set to compete in the upcoming City Meet!',
    },
    {
      tag: 'Face-to-Face',
      author: 'Krister P.',
      role: 'Student',
      initials: 'KP',
      text: 'During my time at MCA, I gained so much confidence in chess. It was a memorable experience where I met strong players and learned that true strength in chess is about dedication, resilience, and using every defeat as a lesson to grow and improve.',
    },
    {
      tag: 'Online',
      author: 'Matthew V.',
      role: 'Student',
      initials: 'MV',
      text: 'MCA transformed my playstyle for the better. The training helped me fix passive habits and blend my natural positional strategy with sharp tactics. Thanks to the sessions, my rating jumped from 1500 to 2250+!',
    },
    {
      tag: 'Face-to-Face & Online',
      author: 'Mile L.',
      role: 'Student',
      initials: 'ML',
      text: 'When I first joined Merilles Chess Academy, I was only 700 Elo. With the help of Coach Nezil, proper training, and consistent practice, I was able to reach 1506 Elo in just 6 months!',
    },
  ],
  gallery: GALLERY_ITEMS.map((item) => ({ ...item })),
  merch: DEFAULT_MERCH.map((item) => ({ ...item })),
  contact: {
    tagline:
      'Developing disciplined minds, tactical excellence, and lifelong growth through quality chess education. Reach out to reserve a 1-on-1 slot or inquire about classroom batches.',
    venue: 'Good Shepherd, Bulusan, Calapan City, Oriental Mindoro',
    phone: '0912 837 4521',
    email: 'merilleschessacademy@gmail.com',
    footerDesc:
      'Developing disciplined minds, tactical excellence, and lifelong growth through quality chess education.',
    copyright: '© 2023 Merilles Chess Academy · All rights reserved.',
  },
  policies: {
    privacy:
      'Merilles Chess Academy respects student and parent privacy. Contact details collected via booking or inquiry forms are used solely to coordinate coaching schedules and academy updates.',
    terms:
      'Students are expected to uphold sportsmanship, punctuality, and mutual respect during both 1-on-1 online sessions and face-to-face classes in Calapan City.',
    refund:
      'Rescheduling requests for 1-on-1 online coaching should be submitted at least 12 hours before the session. Please contact us directly for assistance.',
    faqs: 'Do I need prior chess knowledge? No! Zero Knowledge / Beginner and 1-on-1 sessions welcome complete beginners of all ages. Online classes run on Zoom with Lichess or Chess.com.',
  },
};

export interface EmbeddedStateBundle {
  siteData?: SiteData;
  bookedMap?: Record<string, string[]>;
  adminAuth?: AdminAuth;
  enrollees?: EnrolleeAccount[];
  transactions?: StudentTransaction[];
  inquiries?: StudentInquiry[];
  vouchers?: VoucherCode[];
  theme?: ThemeMode;
  exportedAt?: string;
}

export function getEmbeddedStateBundle(): EmbeddedStateBundle | null {
  if (typeof document === 'undefined') return null;
  try {
    const el =
      document.getElementById('mca-embedded-state') ||
      document.getElementById('mca-embedded-data');
    if (!el || !el.textContent) return null;
    const text = el.textContent.trim();
    if (!text || text === '{}' || text === 'null') return null;
    const parsed = JSON.parse(text);
    if (parsed && (parsed.siteData || parsed.classes)) {
      if (parsed.classes && !parsed.siteData) {
        return { siteData: parsed as SiteData };
      }
      return parsed as EmbeddedStateBundle;
    }
    return null;
  } catch {
    return null;
  }
}

let _cachedEmbeddedAssets: Record<string, string> | null = null;

export function getEmbeddedAssetsMap(): Record<string, string> {
  if (_cachedEmbeddedAssets) return _cachedEmbeddedAssets;
  if (typeof document === 'undefined') return {};
  try {
    const el = document.getElementById('mca-embedded-assets');
    if (!el || !el.textContent) {
      _cachedEmbeddedAssets = {};
      return _cachedEmbeddedAssets;
    }
    const text = el.textContent.trim();
    if (!text || text === '{}' || text === 'null') {
      _cachedEmbeddedAssets = {};
      return _cachedEmbeddedAssets;
    }
    const parsed = JSON.parse(text) as Record<string, string>;
    _cachedEmbeddedAssets = parsed && typeof parsed === 'object' ? parsed : {};
    return _cachedEmbeddedAssets;
  } catch {
    _cachedEmbeddedAssets = {};
    return _cachedEmbeddedAssets;
  }
}

export function normalizeAssetKey(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  return `./${trimmed.replace(/^\.?\//, '')}`;
}

export function resolveEmbeddedAssetUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  const map = getEmbeddedAssetsMap();
  if (map[trimmed]) return map[trimmed];
  const normalized = normalizeAssetKey(trimmed);
  if (map[normalized]) return map[normalized];
  const rootSlash = `/${normalized.replace(/^\.\//, '')}`;
  if (map[rootSlash]) return map[rootSlash];
  return trimmed;
}

export function hydrateSiteDataAssets(data: SiteData): SiteData {
  const map = getEmbeddedAssetsMap();
  if (!map || Object.keys(map).length === 0) return data;
  return {
    ...data,
    assets: {
      ...data.assets,
      logoDataUrl: data.assets.logoDataUrl
        ? resolveEmbeddedAssetUrl(data.assets.logoDataUrl)
        : '',
      coachDataUrl: data.assets.coachDataUrl
        ? resolveEmbeddedAssetUrl(data.assets.coachDataUrl)
        : '',
      homePhotoDataUrl: resolveEmbeddedAssetUrl(
        data.assets.homePhotoDataUrl || DEFAULT_HOME_PHOTO_PATH
      ),
      aboutCoachPhotoDataUrl: resolveEmbeddedAssetUrl(
        data.assets.aboutCoachPhotoDataUrl || DEFAULT_ABOUT_COACH_PHOTO_PATH
      ),
    },
    paymentSettings: {
      ...data.paymentSettings,
      gcashQrDataUrl: resolveEmbeddedAssetUrl(
        data.paymentSettings.gcashQrDataUrl || DEFAULT_GCASH_QR_PATH
      ),
    },
    gallery: data.gallery.map((g) => ({
      ...g,
      imageDataUrl: resolveEmbeddedAssetUrl(g.imageDataUrl),
    })),
    merch: data.merch.map((m) => ({
      ...m,
      imageDataUrl: resolveEmbeddedAssetUrl(m.imageDataUrl),
    })),
  };
}

export function dehydrateSiteDataForStorage(
  data: SiteData,
  assetsMap?: Record<string, string>
): SiteData {
  const map = assetsMap || getEmbeddedAssetsMap();
  const entries = Object.entries(map);
  if (entries.length === 0) return data;

  const reverseMap = new Map<string, string>();
  for (const [key, dataUrl] of entries) {
    if (dataUrl && !reverseMap.has(dataUrl)) {
      reverseMap.set(dataUrl, normalizeAssetKey(key));
    }
  }
  const compact = (val?: string) => {
    if (!val) return '';
    return reverseMap.get(val) ?? val;
  };

  return {
    ...data,
    assets: {
      ...data.assets,
      logoDataUrl: compact(data.assets.logoDataUrl),
      coachDataUrl: compact(data.assets.coachDataUrl),
      homePhotoDataUrl: compact(data.assets.homePhotoDataUrl),
      aboutCoachPhotoDataUrl: compact(data.assets.aboutCoachPhotoDataUrl),
    },
    paymentSettings: {
      ...data.paymentSettings,
      gcashQrDataUrl: compact(data.paymentSettings.gcashQrDataUrl),
    },
    gallery: data.gallery.map((g) => ({
      ...g,
      imageDataUrl: compact(g.imageDataUrl),
    })),
    merch: data.merch.map((m) => ({
      ...m,
      imageDataUrl: compact(m.imageDataUrl),
    })),
  };
}

export function cloneData<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

export function loadInitialSiteData(): SiteData {
  try {
    let raw = localStorage.getItem(DATA_KEY);
    if (!raw) {
      const bundle = getEmbeddedStateBundle();
      if (bundle?.siteData) {
        raw = JSON.stringify(bundle.siteData);
      }
    }
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SiteData>;
      if (parsed && Array.isArray(parsed.classes) && parsed.hero) {
        const oldDefaultBio =
          'A 7-time consecutive MIMAROPARAA Champion, 7-time Palarong Pambansa qualifier';
        const isOldBio =
          typeof parsed.hero.bioPara1 === 'string' &&
          parsed.hero.bioPara1.startsWith(oldDefaultBio) &&
          !parsed.hero.bioPara3;

        const oldDefaultLead =
          'Merilles Chess Academy helps beginners build solid habits and prepares competitive players for regional and national tournaments through clear, patient instruction. Choose between private 1-on-1 online lessons from Monday to Friday, or join our weekend classroom batches in Calapan City.';
        const isOldLead = parsed.hero.lead === oldDefaultLead;

        const legacyDefaultSlotIds = ['17:00', '18:00', '19:00', '20:30'];
        const hasUnmodifiedLegacyOnlineSlots =
          Array.isArray(parsed.onlineSlots) &&
          parsed.onlineSlots.length === legacyDefaultSlotIds.length &&
          parsed.onlineSlots.every(
            (slot, idx) => slot?.id === legacyDefaultSlotIds[idx]
          );

        const oldEliteSubtitle =
          'Intensive master-level training designed for varsity athletes, regional medalists, and national qualifiers. Schedule is TBA and set directly by Coach Nezil.';
        const isOldEliteSubtitle =
          parsed.eliteSectionSubtitle === oldEliteSubtitle;

        return hydrateSiteDataAssets({
          ...cloneData(DEFAULT_DATA),
          ...parsed,
          ...(isOldEliteSubtitle
            ? { eliteSectionSubtitle: DEFAULT_DATA.eliteSectionSubtitle }
            : {}),
          onlineSlots: hasUnmodifiedLegacyOnlineSlots
            ? cloneData(DEFAULT_DATA.onlineSlots)
            : Array.isArray(parsed.onlineSlots) && parsed.onlineSlots.length > 0
              ? parsed.onlineSlots
              : cloneData(DEFAULT_DATA.onlineSlots),
          hero: {
            ...cloneData(DEFAULT_DATA.hero),
            ...parsed.hero,
            ...(isOldLead ? { lead: DEFAULT_DATA.hero.lead } : {}),
            ...(isOldBio
              ? {
                  bioPara1: DEFAULT_DATA.hero.bioPara1,
                  bioPara2: DEFAULT_DATA.hero.bioPara2,
                  bioPara3: DEFAULT_DATA.hero.bioPara3,
                }
              : {
                  bioPara3: parsed.hero.bioPara3 ?? '',
                }),
            achievementGroups:
              Array.isArray(parsed.hero.achievementGroups) &&
              parsed.hero.achievementGroups.length > 0
                ? cloneData(parsed.hero.achievementGroups)
                : cloneData(COACH_ACHIEVEMENT_GROUPS),
            ratings: {
              ...DEFAULT_COACH_RATINGS,
              ...(parsed.hero.ratings || {}),
            },
          },
          classes: parsed.classes.map((cls) => {
            const defaultMatch = DEFAULT_DATA.classes.find(
              (d) => d.id === cls.id
            );
            const oldRateSubs = [
              '(~$9 USD)',
              '(~$43 USD)',
              'Single session (~$9 USD)',
              'New student (~$43 USD)',
            ];
            const cleanedRateSub =
              defaultMatch && oldRateSubs.includes(cls.rateSub)
                ? defaultMatch.rateSub
                : cls.rateSub;

            const eliteUpdated =
              cls.id === 'elite-class'
                ? {
                    days:
                      cls.days === 'TBA (To Be Announced)'
                        ? 'To be announced'
                        : cls.days,
                    time:
                      cls.time === 'TBA — Set by Coach Nezil'
                        ? 'To be announced'
                        : cls.time,
                    duration:
                      cls.duration === '2–3 Hours per session'
                        ? '2 Hours per session'
                        : cls.duration,
                    venue:
                      cls.venue === 'Calapan City / Hybrid Online (TBA)'
                        ? 'Good Shepherd, Bulusan, Calapan City'
                        : cls.venue,
                  }
                : {};

            const onlineDurationUpdated =
              cls.id === 'online-1on1' &&
              (cls.duration === '1–2 Hours per day' ||
                cls.duration === '1-2 Hours per day')
                ? { duration: '1 Hour per session' }
                : {};

            if (cls.promoRate !== undefined) {
              const isOldTenSessionPromo =
                (cls.id === 'beginner-f2f' || cls.id === 'advanced-f2f') &&
                cls.rate === '₱5,000' &&
                cls.promoRate === '₱4,000' &&
                cls.promoNote === 'Save ₱1,000';
              return {
                ...cls,
                ...eliteUpdated,
                ...onlineDurationUpdated,
                rateSub: cleanedRateSub,
                promoLabel:
                  cls.promoLabel === '10-Session Package (Discounted)'
                    ? '10-Session Package'
                    : cls.promoLabel === 'Returning Tutee Rate'
                      ? 'Returning Tutee'
                      : cls.promoLabel,
                promoRate: isOldTenSessionPromo ? '₱4,500' : cls.promoRate,
                promoNote: isOldTenSessionPromo
                  ? 'Save ₱500'
                  : cls.promoNote === 'Automatic discount · Save ₱1,000'
                    ? 'Save ₱1,000'
                    : cls.promoNote === 'Discounted rate for returning students'
                      ? 'Save ₱500'
                      : cls.promoNote,
              };
            }
            if (!defaultMatch || !defaultMatch.promoRate) {
              return {
                ...cls,
                ...eliteUpdated,
                ...onlineDurationUpdated,
                rateSub: cleanedRateSub,
              };
            }
            return {
              ...cls,
              ...eliteUpdated,
              ...onlineDurationUpdated,
              rateSub: cleanedRateSub,
              promoLabel: cls.promoLabel ?? defaultMatch.promoLabel,
              promoRate: defaultMatch.promoRate,
              promoNote: cls.promoNote ?? defaultMatch.promoNote,
            };
          }),
          assets: {
            logoDataUrl: parsed.assets?.logoDataUrl ?? '',
            coachDataUrl: parsed.assets?.coachDataUrl ?? '',
            homePhotoDataUrl:
              !parsed.assets?.homePhotoDataUrl ||
              parsed.assets.homePhotoDataUrl === './assets/defaults/coach_nezil.jpg'
                ? DEFAULT_HOME_PHOTO_PATH
                : parsed.assets.homePhotoDataUrl,
            aboutCoachPhotoDataUrl:
              !parsed.assets?.aboutCoachPhotoDataUrl ||
              parsed.assets.aboutCoachPhotoDataUrl ===
                './assets/defaults/coach_nezil.jpg'
                ? DEFAULT_ABOUT_COACH_PHOTO_PATH
                : parsed.assets.aboutCoachPhotoDataUrl,
            homePhotoPos: parsed.assets?.homePhotoPos ?? 'top',
            aboutCoachPhotoPos: parsed.assets?.aboutCoachPhotoPos ?? 'top',
          },
          f2fSchedule:
            parsed.f2fSchedule && Array.isArray(parsed.f2fSchedule.dates)
              ? {
                  ...cloneData(DEFAULT_DATA.f2fSchedule),
                  ...parsed.f2fSchedule,
                  trackModes: {
                    beginner:
                      parsed.f2fSchedule.trackModes?.beginner ??
                      parsed.f2fSchedule.mode ??
                      5,
                    advanced:
                      parsed.f2fSchedule.trackModes?.advanced ??
                      parsed.f2fSchedule.mode ??
                      5,
                    elite:
                      parsed.f2fSchedule.trackModes?.elite ?? 5,
                  },
                  trackDates: {
                    beginner:
                      parsed.f2fSchedule.trackDates?.beginner &&
                      Array.isArray(parsed.f2fSchedule.trackDates.beginner)
                        ? parsed.f2fSchedule.trackDates.beginner
                        : cloneData(parsed.f2fSchedule.dates),
                    advanced:
                      parsed.f2fSchedule.trackDates?.advanced &&
                      Array.isArray(parsed.f2fSchedule.trackDates.advanced)
                        ? parsed.f2fSchedule.trackDates.advanced
                        : cloneData(parsed.f2fSchedule.dates),
                    elite:
                      parsed.f2fSchedule.trackDates?.elite &&
                      Array.isArray(parsed.f2fSchedule.trackDates.elite)
                        ? parsed.f2fSchedule.trackDates.elite
                        : cloneData(DEFAULT_DATA.f2fSchedule.trackDates!.elite),
                  },
                  presets: {
                    5: {
                      ...DEFAULT_F2F_PRESETS[5],
                      ...(parsed.f2fSchedule.presets?.[5] || {}),
                    },
                    10: {
                      ...DEFAULT_F2F_PRESETS[10],
                      ...(parsed.f2fSchedule.presets?.[10] || {}),
                      ...(parsed.f2fSchedule.presets?.[10]?.rate === '₱5,000' &&
                      parsed.f2fSchedule.presets?.[10]?.promoRate === '₱4,000' &&
                      parsed.f2fSchedule.presets?.[10]?.promoNote === 'Save ₱1,000'
                        ? { promoRate: '₱4,500', promoNote: 'Save ₱500' }
                        : {}),
                    },
                  },
                  maxSlotsPerTrack:
                    Number.isFinite(Number(parsed.f2fSchedule.maxSlotsPerTrack)) &&
                    Number(parsed.f2fSchedule.maxSlotsPerTrack) >= 1
                      ? Math.floor(Number(parsed.f2fSchedule.maxSlotsPerTrack))
                      : DEFAULT_F2F_MAX_SLOTS,
                  trackSlotsTaken: {
                    beginner: Math.max(
                      0,
                      Math.floor(
                        Number(parsed.f2fSchedule.trackSlotsTaken?.beginner ?? 0) || 0
                      )
                    ),
                    advanced: Math.max(
                      0,
                      Math.floor(
                        Number(parsed.f2fSchedule.trackSlotsTaken?.advanced ?? 0) || 0
                      )
                    ),
                    elite: Math.max(
                      0,
                      Math.floor(
                        Number(parsed.f2fSchedule.trackSlotsTaken?.elite ?? 0) || 0
                      )
                    ),
                  },
                }
              : cloneData(DEFAULT_DATA.f2fSchedule),
          extraSlotsByDate:
            parsed.extraSlotsByDate &&
            typeof parsed.extraSlotsByDate === 'object' &&
            !Array.isArray(parsed.extraSlotsByDate)
              ? parsed.extraSlotsByDate
              : {},
          testimonials:
            Array.isArray(parsed.testimonials) &&
            !(
              parsed.testimonials.length === 9 &&
              parsed.testimonials[0]?.author === 'Melody P.' &&
              parsed.testimonials[7]?.author === 'Darlyn C.' &&
              parsed.testimonials[8]?.author === 'Melody D.'
            )
              ? parsed.testimonials
              : cloneData(DEFAULT_DATA.testimonials),
          enrollmentAvailability: parsed.enrollmentAvailability
            ? (() => {
                const rawOnlineReason =
                  parsed.enrollmentAvailability.onlineClosedReason || '';
                const rawF2FReason =
                  parsed.enrollmentAvailability.f2fClosedReason || '';
                const cleanOnlineReason =
                  !rawOnlineReason ||
                  /coach\s+(is\s+on\s+vacation|on\s+vacation|nezil)/i.test(
                    rawOnlineReason
                  )
                    ? DEFAULT_ENROLLMENT_AVAILABILITY.onlineClosedReason
                    : rawOnlineReason;
                const cleanF2FReason =
                  !rawF2FReason ||
                  /coach\s+(is\s+on\s+vacation|on\s+vacation|nezil)/i.test(
                    rawF2FReason
                  )
                    ? DEFAULT_ENROLLMENT_AVAILABILITY.f2fClosedReason
                    : rawF2FReason;
                return {
                  ...cloneData(DEFAULT_ENROLLMENT_AVAILABILITY),
                  ...parsed.enrollmentAvailability,
                  onlineClosedReason: cleanOnlineReason,
                  f2fClosedReason: cleanF2FReason,
                  onlineAvailableDays:
                    Array.isArray(
                      parsed.enrollmentAvailability.onlineAvailableDays
                    ) &&
                    parsed.enrollmentAvailability.onlineAvailableDays.length > 0
                      ? parsed.enrollmentAvailability.onlineAvailableDays
                      : [1, 2, 3, 4, 5],
                };
              })()
            : cloneData(DEFAULT_ENROLLMENT_AVAILABILITY),
          paymentSettings: parsed.paymentSettings
            ? {
                ...cloneData(DEFAULT_DATA.paymentSettings),
                ...parsed.paymentSettings,
                gcashQrDataUrl:
                  parsed.paymentSettings.gcashQrDataUrl ||
                  DEFAULT_GCASH_QR_PATH,
                wiseDetail:
                  !parsed.paymentSettings.wiseDetail ||
                  parsed.paymentSettings.wiseDetail ===
                    'merilleschessacademy@gmail.com'
                    ? DEFAULT_DATA.paymentSettings.wiseDetail
                    : parsed.paymentSettings.wiseDetail,
                wiseAccountName:
                  !parsed.paymentSettings.wiseAccountName ||
                  parsed.paymentSettings.wiseAccountName ===
                    'Nezil Arj M. Merilles'
                    ? DEFAULT_DATA.paymentSettings.wiseAccountName
                    : parsed.paymentSettings.wiseAccountName,
                wiseBankAccountNumber:
                  parsed.paymentSettings.wiseBankAccountNumber ||
                  DEFAULT_DATA.paymentSettings.wiseBankAccountNumber,
                wiseRoutingNumber:
                  parsed.paymentSettings.wiseRoutingNumber ||
                  DEFAULT_DATA.paymentSettings.wiseRoutingNumber,
                wiseSwiftBic:
                  parsed.paymentSettings.wiseSwiftBic ||
                  DEFAULT_DATA.paymentSettings.wiseSwiftBic,
                wiseBankNameAddress:
                  parsed.paymentSettings.wiseBankNameAddress ||
                  DEFAULT_DATA.paymentSettings.wiseBankNameAddress,
              }
            : cloneData(DEFAULT_DATA.paymentSettings),
          gallery:
            Array.isArray(parsed.gallery) && parsed.gallery.length
              ? (() => {
                  const hasCurrentGalleryStructure = parsed.gallery.some(
                    (g) =>
                      g.imageDataUrl?.includes('./assets/gallery/') ||
                      GALLERY_ITEMS.some((d) => d.id === g.id)
                  );
                  const normalizeStoredItems = (list: GalleryItem[]) =>
                    list.map((g) => {
                      const details = GALLERY_CATEGORY_DETAILS[g.cat];
                      return details
                        ? {
                            ...g,
                            icon: details.icon,
                            subtitle: details.label,
                            title: details.title,
                            desc: details.desc,
                          }
                        : g;
                    });
                  if (!hasCurrentGalleryStructure) {
                    const customUploads = normalizeStoredItems(
                      parsed.gallery.filter((g) =>
                        g.imageDataUrl?.startsWith('data:')
                      )
                    );
                    return [...customUploads, ...cloneData(DEFAULT_DATA.gallery)];
                  }
                  const hasAnyExplicitFeatured = parsed.gallery.some(
                    (g) => g.featured !== undefined
                  );
                  return normalizeStoredItems(
                    parsed.gallery.map((g) => {
                      const defaultMatch = GALLERY_ITEMS.find(
                        (d) => d.id === g.id
                      );
                      const fallbackImg =
                        defaultMatch?.imageDataUrl ||
                        GALLERY_CATEGORY_DEFAULT_PHOTOS[g.cat] ||
                        './assets/gallery/f2f/f2f-1.jpg';
                      return {
                        ...g,
                        imageDataUrl:
                          g.imageDataUrl &&
                          !g.imageDataUrl.startsWith('./assets/defaults/')
                            ? g.imageDataUrl
                            : fallbackImg,
                        featured: hasAnyExplicitFeatured
                          ? g.featured
                          : (defaultMatch?.featured ?? false),
                      };
                    })
                  );
                })()
              : cloneData(DEFAULT_DATA.gallery),
          merch:
            Array.isArray(parsed.merch) && parsed.merch.length
              ? (() => {
                  const defaultPaths = new Set([
                    './assets/defaults/merch_classic_tee.jpg',
                    './assets/defaults/merch_apparel.jpg',
                    './assets/defaults/merch_tournament_polo.jpg',
                  ]);
                  const isUnmodifiedLegacyTriple =
                    parsed.merch.length === 3 &&
                    parsed.merch.every(
                      (m) =>
                        ['m1', 'm2', 'm3'].includes(m.id) &&
                        (!m.imageDataUrl || defaultPaths.has(m.imageDataUrl))
                    );
                  if (isUnmodifiedLegacyTriple) {
                    return cloneData(DEFAULT_MERCH);
                  }
                  return parsed.merch.map((m) => {
                    const defaultMatch = DEFAULT_MERCH.find(
                      (d) => d.id === m.id
                    );
                    const hasLegacyCottonCopy =
                      m.id === 'm1' &&
                      m.name === 'MCA Official Classic T-Shirt' &&
                      (m.desc || '').toLowerCase().includes('cotton');
                    const hasLegacySublimatedCopy =
                      m.id === 'm1' &&
                      m.name === 'MCA Official Sublimated Shirt' &&
                      m.desc ===
                        'Full-sublimation Merilles Chess Academy shirt featuring the official MCA design. Breathable, vibrant, and ideal for tournaments, training sessions, and everyday wear.';
                    const isPlaceholderName =
                      !m.name?.trim() || m.name === 'New MCA Merchandise';
                    const isPlaceholderDesc =
                      !m.desc?.trim() ||
                      m.desc === 'Describe your shirt or academy merchandise here.';
                    const isPlaceholderCat =
                      (isPlaceholderName || isPlaceholderDesc) &&
                      (!m.category?.trim() || m.category === 'T-Shirt');
                    const primaryDefault = DEFAULT_MERCH[0];
                    const usesLegacyDefaultTee =
                      m.imageDataUrl === './assets/defaults/merch_classic_tee.jpg';
                    const usesLegacyPrice =
                      m.id === 'm1' && (!m.price?.trim() || m.price === '₱450');
                    return {
                      ...m,
                      name: hasLegacyCottonCopy
                        ? defaultMatch?.name || m.name
                        : isPlaceholderName
                          ? primaryDefault.name
                          : m.name,
                      category: hasLegacyCottonCopy
                        ? defaultMatch?.category || m.category
                        : isPlaceholderCat
                          ? primaryDefault.category
                          : m.category,
                      price: usesLegacyPrice
                        ? primaryDefault.price
                        : m.price,
                      desc:
                        hasLegacyCottonCopy || hasLegacySublimatedCopy
                          ? defaultMatch?.desc || m.desc
                          : isPlaceholderDesc
                            ? primaryDefault.desc
                            : m.desc,
                      imageDataUrl:
                        !m.imageDataUrl || usesLegacyDefaultTee
                          ? defaultMatch?.imageDataUrl ||
                            primaryDefault.imageDataUrl
                          : m.imageDataUrl,
                    };
                  });
                })()
              : cloneData(DEFAULT_DATA.merch),
        });
      }
    }
  } catch {
    // Fallback to default data if storage is unavailable or corrupted
  }
  return hydrateSiteDataAssets(cloneData(DEFAULT_DATA));
}

export const PHP_PER_USD = 58;

export function formatApproxUsdFromPhp(rateStr: string): string | null {
  const cleaned = (rateStr || '').replace(/,/g, '');
  const match = cleaned.match(/\d+(?:\.\d+)?/);
  if (!match) return null;
  const amount = parseFloat(match[0]);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const usd = Math.max(1, Math.round(amount / PHP_PER_USD));
  return `~$${usd.toLocaleString()} USD`;
}

export function getStatusPillClasses(status: string): string {
  const s = (status || '').toLowerCase();
  if (s.includes('avail')) {
    return 'bg-[rgba(52,211,153,0.16)] text-[var(--green)]';
  }
  if (s.includes('tba')) {
    return 'bg-[rgba(244,213,109,0.2)] text-[var(--gold-light)] border border-[var(--border-gold)]';
  }
  if (s.includes('closed') || s.includes('full')) {
    return 'bg-[rgba(248,113,113,0.18)] text-[var(--red)]';
  }
  return 'bg-[rgba(251,191,36,0.16)] text-[var(--amber)]';
}

export function getOnlineWindowText(slots: OnlineSlot[]): string {
  if (!slots.length) return 'No slots active';
  const first = slots[0];
  const last = slots[slots.length - 1];
  const startUtc = new Date(
    `2026-01-05T${String(first.hour).padStart(2, '0')}:${String(first.min).padStart(2, '0')}:00+08:00`
  );
  const endUtc = new Date(
    new Date(
      `2026-01-05T${String(last.hour).padStart(2, '0')}:${String(last.min).padStart(2, '0')}:00+08:00`
    ).getTime() + 3600000
  );
  const fmt = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const tz =
    new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' })
      .formatToParts(startUtc)
      .find((p) => p.type === 'timeZoneName')?.value || 'Local';
  return `${fmt.format(startUtc)} – ${fmt.format(endUtc)} (${tz})`;
}

export function getTodayManilaStr(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function getNowManilaMinutes(): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const hh = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const mm = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  return (Number.isFinite(hh) ? hh : 0) * 60 + (Number.isFinite(mm) ? mm : 0);
}

export function isOnlineSlotPassedForDate(
  dateStr: string,
  slot: Pick<OnlineSlot, 'hour' | 'min'>,
  todayManilaStr: string = getTodayManilaStr(),
  nowManilaMinutes: number = getNowManilaMinutes()
): boolean {
  if (dateStr < todayManilaStr) return true;
  if (dateStr > todayManilaStr) return false;
  return slot.hour * 60 + slot.min <= nowManilaMinutes;
}

export function computeAgeFromBirthdate(
  ymd?: string,
  refYmd: string = getTodayManilaStr()
): string {
  if (!ymd) return '';
  const parts = ymd.split('-').map(Number);
  const refParts = refYmd.split('-').map(Number);
  if (
    parts.length !== 3 ||
    refParts.length !== 3 ||
    parts.some((n) => Number.isNaN(n)) ||
    refParts.some((n) => Number.isNaN(n))
  ) {
    return '';
  }
  const [by, bm, bd] = parts;
  const [ry, rm, rd] = refParts;
  let age = ry - by;
  if (rm < bm || (rm === bm && rd < bd)) {
    age -= 1;
  }
  if (age < 0 || age > 120) return '';
  return String(age);
}

export function formatBirthdateDisplay(ymd?: string): string {
  if (!ymd) return '';
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return '';
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Strips every non-digit character (for local PH mobile numbers & pure numeric fields). */
export function sanitizeDigitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

/** Allows digits and at most one leading '+' (for international WhatsApp numbers). Rejects all letters. */
export function sanitizePhoneInput(value: string): string {
  const trimmed = value.replace(/[^\d+]/g, '');
  if (!trimmed) return '';
  const hasLeadingPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\+/g, '');
  return hasLeadingPlus ? `+${digits}` : digits;
}

/** Returns the primary student profile plus any linked children under the same parent account. */
export function getAccountLearners(
  account: EnrolleeAccount | null | undefined
): LinkedStudentProfile[] {
  if (!account) return [];
  const extra = Array.isArray(account.students)
    ? account.students.map((kid) => ({
        ...kid,
        level: normalizeChessLevel(kid.level),
        onlineRapid: kid.onlineRapid || '',
        onlineBlitz: kid.onlineBlitz || '',
        fideRating: kid.fideRating || '',
        ncfpRating: kid.ncfpRating || '',
        isReturningTutee: Boolean(kid.isReturningTutee),
      }))
    : [];
  // Parent accounts act strictly as account creators; only linked children are enrollable/discountable.
  if (account.accountType === 'parent') {
    return extra;
  }
  const primary: LinkedStudentProfile = {
    id: account.id,
    fullName: account.fullName,
    birthdate: account.birthdate || '',
    level: normalizeChessLevel(account.level),
    onlineRapid: account.onlineRapid || '',
    onlineBlitz: account.onlineBlitz || '',
    fideRating: account.fideRating || '',
    ncfpRating: account.ncfpRating || '',
    isReturningTutee: Boolean(account.isReturningTutee),
    createdAt: account.createdAt,
  };
  return [primary, ...extra];
}

export function buildActionLinks(
  phone: string,
  email: string,
  subject: string,
  messageBody: string
): PreparedActionLinks {
  const waDigits = phone.replace(/\D/g, '').replace(/^0/, '63');
  const mailUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(messageBody)}`;
  const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(messageBody)}`;
  return {
    label: 'Request prepared! Send confirmation via:',
    waUrl,
    mailUrl,
  };
}

export function compressImageFile(
  file: File,
  maxW: number,
  maxH: number,
  mime: string,
  quality: number,
  cb: (dataUrl: string) => void
): void {
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      let w = img.width;
      let h = img.height;
      const scale = Math.min(1, maxW / w, maxH / h);
      w = Math.round(w * scale);
      h = Math.round(h * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      cb(canvas.toDataURL(mime, quality));
    };
    if (typeof ev.target?.result === 'string') {
      img.src = ev.target.result;
    }
  };
  reader.readAsDataURL(file);
}

export function parseHeadlineParts(headline: string): {
  line1: string;
  goldLine: string;
} {
  const parts = headline.split(/<br\s*\/?>/i);
  const stripTags = (s: string) => s.replace(/<[^>]*>/g, '').trim();
  if (parts.length >= 2) {
    return {
      line1: stripTags(parts[0]),
      goldLine: stripTags(parts.slice(1).join(' ')),
    };
  }
  const match = headline.match(/<span[^>]*>([\s\S]*?)<\/span>/i);
  if (match) {
    return {
      line1: stripTags(headline.replace(match[0], '')),
      goldLine: stripTags(match[1]),
    };
  }
  return { line1: stripTags(headline), goldLine: '' };
}

export const ENROLLMENT_STATUSES: TransactionStatus[] = [
  'Pending',
  'Confirmed',
  'Completed',
  'Cancelled',
];

export const MERCH_ORDER_STATUSES: TransactionStatus[] = [
  'Order Placed',
  'Preparing',
  'Ready for Pick-up',
  'Shipped',
  'Delivered',
  'Claimed',
  'Cancelled',
];

export function getTransactionStatusOptions(
  type: TransactionType
): TransactionStatus[] {
  return type === 'merch' ? MERCH_ORDER_STATUSES : ENROLLMENT_STATUSES;
}

export function isTransactionPrevious(status: TransactionStatus): boolean {
  return (
    status === 'Completed' ||
    status === 'Delivered' ||
    status === 'Claimed' ||
    status === 'Cancelled'
  );
}

export function getTransactionTypeLabel(type: TransactionType): string {
  if (type === 'online') return 'Online 1-on-1';
  if (type === 'f2f') return 'Face-to-Face';
  return 'Merchandise';
}

export function getTransactionStatusClasses(status: TransactionStatus): string {
  if (
    status === 'Confirmed' ||
    status === 'Ready for Pick-up' ||
    status === 'Shipped'
  ) {
    return 'bg-[rgba(52,211,153,0.16)] text-[var(--green)] border border-[rgba(52,211,153,0.3)]';
  }
  if (
    status === 'Completed' ||
    status === 'Delivered' ||
    status === 'Claimed'
  ) {
    return 'bg-[rgba(244,213,109,0.2)] text-[var(--gold-light)] border border-[var(--border-gold)]';
  }
  if (status === 'Cancelled') {
    return 'bg-[rgba(248,113,113,0.18)] text-[var(--red)] border border-[rgba(248,113,113,0.3)]';
  }
  if (status === 'Preparing') {
    return 'bg-[rgba(96,165,250,0.18)] text-[#93c5fd] border border-[rgba(96,165,250,0.35)]';
  }
  return 'bg-[rgba(251,191,36,0.16)] text-[var(--amber)] border border-[rgba(251,191,36,0.3)]';
}

export function doesTransactionBelongToStudent(
  tx: StudentTransaction,
  student: EnrolleeAccount
): boolean {
  if (tx.studentId) {
    return tx.studentId === student.id;
  }

  const contactRaw = (tx.contact || '').trim().toLowerCase();
  const studentEmail = (student.email || '').trim().toLowerCase();
  if (studentEmail && contactRaw.includes(studentEmail)) return true;

  const contactDigits = contactRaw.replace(/\D/g, '');
  if (contactDigits.length >= 7) {
    const mobileDigits = (student.mobile || student.phone || '').replace(/\D/g, '');
    const waDigits = (student.whatsapp || '').replace(/\D/g, '');
    const matchesDigits = (candidate: string) => {
      if (candidate.length < 7) return false;
      if (contactDigits.includes(candidate) || candidate.includes(contactDigits)) {
        return true;
      }
      if (contactDigits.length >= 9 && candidate.length >= 9) {
        return contactDigits.slice(-9) === candidate.slice(-9);
      }
      return false;
    };
    if (matchesDigits(mobileDigits) || matchesDigits(waDigits)) return true;
  }

  return false;
}

export function formatTransactionDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const DEFAULT_VOUCHERS: VoucherCode[] = [
  {
    id: 'v-rt-1',
    code: 'MCA-RT-500A',
    label: 'Returning Tutee Perk (Ready Code #1)',
    scope: 'f2f',
    discountType: 'fixed',
    amount: 500,
    maxUses: 1,
    usedCount: 0,
    active: true,
    assignedTo: 'Ready to assign to a past F2F tutee',
    createdAt: new Date('2026-01-01T00:00:00Z').toISOString(),
  },
  {
    id: 'v-rt-2',
    code: 'MCA-RT-500B',
    label: 'Returning Tutee Perk (Ready Code #2)',
    scope: 'f2f',
    discountType: 'fixed',
    amount: 500,
    maxUses: 1,
    usedCount: 0,
    active: true,
    assignedTo: 'Ready to assign to a past F2F tutee',
    createdAt: new Date('2026-01-01T00:00:00Z').toISOString(),
  },
  {
    id: 'v-rt-all',
    code: 'MCA-VIP-500',
    label: 'General Returning Tutee Discount',
    scope: 'all',
    discountType: 'fixed',
    amount: 500,
    maxUses: null,
    usedCount: 0,
    active: true,
    assignedTo: 'Reusable perk code for returning MCA students',
    createdAt: new Date('2026-01-01T00:00:00Z').toISOString(),
  },
];

export function generateUniqueVoucherCode(prefix = 'MCA-RT'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${suffix}`;
}

export function parsePhpNumber(priceStr: string): number | null {
  const cleaned = (priceStr || '').replace(/,/g, '');
  const match = cleaned.match(/\d+(?:\.\d+)?/);
  if (!match) return null;
  const num = parseFloat(match[0]);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function getVoucherScopeLabel(scope: VoucherScope): string {
  if (scope === 'online') return 'Online 1-on-1';
  if (scope === 'f2f') return 'Face-to-Face';
  if (scope === 'merch') return 'Merchandise';
  return 'All Programs & Merch';
}

export function validateVoucherCode(
  codeInput: string,
  vouchers: VoucherCode[],
  targetScope: Exclude<VoucherScope, 'all'>,
  baseAmount: number | null
): {
  valid: boolean;
  voucher?: VoucherCode;
  discountPhp: number;
  finalPhp: number | null;
  error?: string;
} {
  const normalized = (codeInput || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, discountPhp: 0, finalPhp: baseAmount, error: 'Please enter a voucher code.' };
  }
  const match = vouchers.find((v) => v.code.toUpperCase() === normalized);
  if (!match) {
    return {
      valid: false,
      discountPhp: 0,
      finalPhp: baseAmount,
      error: 'Voucher code not found. Please check the spelling.',
    };
  }
  if (!match.active) {
    return {
      valid: false,
      discountPhp: 0,
      finalPhp: baseAmount,
      error: 'This voucher code is currently inactive.',
    };
  }
  if (match.maxUses !== null && match.usedCount >= match.maxUses) {
    return {
      valid: false,
      discountPhp: 0,
      finalPhp: baseAmount,
      error: 'This voucher code has already reached its usage limit.',
    };
  }
  if (match.scope !== 'all' && match.scope !== targetScope) {
    return {
      valid: false,
      discountPhp: 0,
      finalPhp: baseAmount,
      error: `This code only applies to ${getVoucherScopeLabel(match.scope)}.`,
    };
  }

  let discountPhp = 0;
  if (baseAmount !== null && baseAmount > 0) {
    discountPhp =
      match.discountType === 'percent'
        ? Math.round((baseAmount * match.amount) / 100)
        : match.amount;
    discountPhp = Math.max(0, Math.min(baseAmount, discountPhp));
  } else if (match.discountType === 'fixed') {
    discountPhp = match.amount;
  }

  const finalPhp =
    baseAmount !== null ? Math.max(0, baseAmount - discountPhp) : null;

  return {
    valid: true,
    voucher: match,
    discountPhp,
    finalPhp,
  };
}

export function inferF2FTrackFromTransaction(
  tx: Pick<StudentTransaction, 'type' | 'f2fTrack' | 'title'>
): 'beginner' | 'advanced' | 'elite' | null {
  if (tx.type !== 'f2f') return null;
  if (
    tx.f2fTrack === 'beginner' ||
    tx.f2fTrack === 'advanced' ||
    tx.f2fTrack === 'elite'
  ) {
    return tx.f2fTrack;
  }
  const titleLower = (tx.title || '').toLowerCase();
  if (titleLower.includes('beginner') || titleLower.includes('zero knowledge')) {
    return 'beginner';
  }
  if (titleLower.includes('elite')) {
    return 'elite';
  }
  if (
    titleLower.includes('intermediate') ||
    titleLower.includes('advanced')
  ) {
    return 'advanced';
  }
  return null;
}

export function inferOnlineSlotsFromTransaction(
  tx: Pick<StudentTransaction, 'type' | 'bookedOnlineSlots' | 'details'>,
  regularSlots: OnlineSlot[],
  extraSlotsByDate?: Record<string, OnlineSlot[]>
): Array<{ dateStr: string; slotId: string }> {
  if (tx.type !== 'online') return [];
  const dedupe = (items: Array<{ dateStr: string; slotId: string }>) => {
    const seen = new Set<string>();
    const out: Array<{ dateStr: string; slotId: string }> = [];
    for (const item of items) {
      const d = (item.dateStr || '').trim();
      const s = (item.slotId || '').trim();
      if (!d || !s) continue;
      const key = `${d}|${s}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push({ dateStr: d, slotId: s });
      }
    }
    return out;
  };

  if (Array.isArray(tx.bookedOnlineSlots) && tx.bookedOnlineSlots.length > 0) {
    return dedupe(tx.bookedOnlineSlots);
  }

  const parsed: Array<{ dateStr: string; slotId: string }> = [];
  const pattern = /(\d{4}-\d{2}-\d{2})\s*\(([^)]+)\)/g;
  const details = tx.details || '';
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(details)) !== null) {
    const dateStr = m[1];
    const inside = m[2].trim();
    const startPart = inside
      .split(/[–-]/)[0]
      .replace(/pht/gi, '')
      .trim()
      .toLowerCase();
    const daySlots = getOnlineSlotsForDate(
      dateStr,
      regularSlots,
      extraSlotsByDate
    );
    const matched = daySlots.find(
      (sl) =>
        sl.startPht.trim().toLowerCase() === startPart ||
        sl.id.trim().toLowerCase() === startPart
    );
    if (matched) {
      parsed.push({ dateStr, slotId: matched.id });
    }
  }
  return dedupe(parsed);
}

