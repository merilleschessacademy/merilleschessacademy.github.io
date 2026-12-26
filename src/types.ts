export type RouteId =
  | 'home'
  | 'programs'
  | 'elite'
  | 'book-online'
  | 'about'
  | 'gallery'
  | 'merch'
  | 'contact'
  | 'student'
  | 'admin';

export type ThemeMode = 'royal' | 'light';

export type Placement = 'programs' | 'elite' | 'both';

export type ClassStatus = 'Available' | 'Awaiting Schedule' | 'TBA' | 'Closed';

export interface StatItem {
  num: string;
  title: string;
  sub: string;
}

export interface CoachRatings {
  fideStandard: string;
  fideRapid: string;
  chesscomRapid: string;
  chesscomBlitz: string;
  chesscomBullet: string;
  lichessRapid: string;
  lichessBlitz: string;
  lichessBullet: string;
}

export type AchievementScope =
  | 'International'
  | 'National'
  | 'Regional'
  | 'Provincial'
  | 'Official'
  | 'City';

export interface CoachAchievementItem {
  scope: AchievementScope;
  title: string;
  year?: string;
}

export interface CoachAchievementGroup {
  id: 'leadership' | 'tournaments' | 'youth';
  label: string;
  shortLabel: string;
  items: CoachAchievementItem[];
}

export interface HeroData {
  badge1: string;
  badge2: string;
  headline: string;
  lead: string;
  coachName: string;
  coachPill: string;
  motto: string;
  stats: StatItem[];
  bioHeading: string;
  bioPara1: string;
  bioPara2: string;
  bioPara3?: string;
  credentials: string[];
  achievementGroups?: CoachAchievementGroup[];
  ratings?: CoachRatings;
}

export interface ClassProgram {
  id: string;
  placement: Placement;
  type: string;
  status: ClassStatus | string;
  title: string;
  desc: string;
  days: string;
  time: string;
  sessions: string;
  duration: string;
  venue: string;
  rate: string;
  rateSub: string;
  promoLabel?: string;
  promoRate?: string;
  promoNote?: string;
  featured: boolean;
  isOnlineCalendar: boolean;
}

export interface OnlineSlot {
  id: string;
  startPht: string;
  endPht: string;
  hour: number;
  min: number;
}

export interface Testimonial {
  tag: string;
  author: string;
  role: string;
  initials: string;
  text: string;
}

export interface ContactData {
  tagline: string;
  venue: string;
  phone: string;
  email: string;
  footerDesc: string;
  copyright: string;
}

export interface PoliciesData {
  privacy: string;
  terms: string;
  refund: string;
  faqs: string;
}

export type PhotoPosition = 'top' | 'center' | 'bottom';

export interface BrandAssets {
  logoDataUrl: string;
  coachDataUrl: string;
  homePhotoDataUrl?: string;
  aboutCoachPhotoDataUrl?: string;
  homePhotoPos?: PhotoPosition;
  aboutCoachPhotoPos?: PhotoPosition;
}

export interface GalleryItem {
  id: string;
  cat:
    | 'f2f'
    | 'online'
    | 'achievements'
    | 'tournaments'
    | 'clinic'
    | 'officiating';
  icon: string;
  subtitle: string;
  title: string;
  desc: string;
  imageDataUrl?: string;
  featured?: boolean;
}

export type F2FSessionMode = 5 | 10;

export interface F2FSessionDate {
  id: string;
  date: string;
  label: string;
}

export interface F2FRatePreset {
  sessionsLabel: string;
  days: string;
  rate: string;
  rateSub: string;
  promoLabel: string;
  promoRate: string;
  promoNote: string;
}

export interface F2FScheduleData {
  mode: F2FSessionMode;
  trackModes?: {
    beginner: F2FSessionMode;
    advanced: F2FSessionMode;
    elite?: F2FSessionMode;
  };
  trackDates?: {
    beginner: F2FSessionDate[];
    advanced: F2FSessionDate[];
    elite: F2FSessionDate[];
  };
  batchTitle: string;
  time: string;
  venue: string;
  note: string;
  dates: F2FSessionDate[];
  presets?: {
    5: F2FRatePreset;
    10: F2FRatePreset;
  };
  trackPresets?: {
    beginner: { 5: F2FRatePreset; 10: F2FRatePreset };
    advanced: { 5: F2FRatePreset; 10: F2FRatePreset };
    elite: { 5: F2FRatePreset; 10: F2FRatePreset };
  };
  maxSlotsPerTrack?: number;
  trackSlotsTaken?: {
    beginner: number;
    advanced: number;
    elite: number;
  };
}

export interface PaymentSettingsData {
  gcashEnabled: boolean;
  gcashAccountName: string;
  gcashNumber: string;
  gcashQrDataUrl?: string;
  gcashNote: string;
  wiseEnabled: boolean;
  wiseAccountName: string;
  wiseDetail: string;
  wiseBankAccountNumber?: string;
  wiseRoutingNumber?: string;
  wiseSwiftBic?: string;
  wiseBankNameAddress?: string;
  wiseNote: string;
}

export interface EnrollmentAvailability {
  onlineOpen: boolean;
  f2fOpen: boolean;
  onlineClosedReason: string;
  f2fClosedReason: string;
  onlineAvailableDays?: number[];
}

export interface SiteData {
  assets: BrandAssets;
  hero: HeroData;
  eliteSectionTitle: string;
  eliteSectionSubtitle: string;
  classes: ClassProgram[];
  onlineSlots: OnlineSlot[];
  extraSlotsByDate?: Record<string, OnlineSlot[]>;
  f2fSchedule: F2FScheduleData;
  enrollmentAvailability?: EnrollmentAvailability;
  paymentSettings: PaymentSettingsData;
  testimonials: Testimonial[];
  gallery: GalleryItem[];
  merch: MerchItem[];
  contact: ContactData;
  policies: PoliciesData;
}

export type MerchStatus = 'Available' | 'Pre-Order' | 'Sold Out';

export interface MerchItem {
  id: string;
  name: string;
  category: string;
  price: string;
  sizes: string;
  desc: string;
  status: MerchStatus;
  imageDataUrl?: string;
  featured?: boolean;
}

export type BookedMap = Record<string, string[]>;

export interface AdminAuth {
  email: string;
  pass: string;
}

export type AccountType = 'student' | 'parent';

export interface StudentChessRatings {
  onlineRapid?: string;
  onlineBlitz?: string;
  fideRating?: string;
  ncfpRating?: string;
}

export interface LinkedStudentProfile extends StudentChessRatings {
  id: string;
  fullName: string;
  birthdate: string;
  level: string;
  isReturningTutee?: boolean;
  createdAt: string;
}

export interface EnrolleeAccount extends StudentChessRatings {
  id: string;
  accountType?: AccountType;
  fullName: string;
  email: string;
  pass: string;
  mobile: string;
  whatsapp: string;
  phone?: string;
  facebookUrl?: string;
  birthdate?: string;
  level?: string;
  students?: LinkedStudentProfile[];
  isReturningTutee?: boolean;
  createdAt: string;
}

export type VoucherScope = 'all' | 'online' | 'f2f' | 'merch';

export type VoucherDiscountType = 'fixed' | 'percent';

export interface VoucherCode {
  id: string;
  code: string;
  label: string;
  scope: VoucherScope;
  discountType: VoucherDiscountType;
  amount: number;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
  assignedTo?: string;
  createdAt: string;
}

export type TransactionType = 'online' | 'f2f' | 'merch';

export type EnrollmentStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled';

export type MerchOrderStatus =
  | 'Order Placed'
  | 'Preparing'
  | 'Ready for Pick-up'
  | 'Shipped'
  | 'Delivered'
  | 'Claimed'
  | 'Cancelled';

export type TransactionStatus = EnrollmentStatus | MerchOrderStatus;

export interface StudentTransaction {
  id: string;
  studentId: string | null;
  learnerId?: string;
  parentEmail?: string;
  studentName: string;
  contact: string;
  type: TransactionType;
  f2fTrack?: 'beginner' | 'advanced' | 'elite';
  bookedOnlineSlots?: Array<{ dateStr: string; slotId: string }>;
  title: string;
  details: string;
  amount: string;
  paymentMode: string;
  status: TransactionStatus;
  createdAt: string;
}

export type InquiryStatus = 'Pending' | 'Replied' | 'Closed';

export interface StudentInquiry {
  id: string;
  studentId: string;
  studentName: string;
  email: string;
  mobile: string;
  whatsapp: string;
  inquiryType: string;
  message: string;
  status: InquiryStatus;
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
}

export interface PreparedActionLinks {
  label: string;
  waUrl: string;
  mailUrl: string;
}
