export type ExhibitCategory = 'games' | 'booklets' | 'videos' | 'posters';

export type ExhibitKind = 'html-game' | 'html-booklet' | 'html-web' | 'pdf' | 'video' | 'poster';

export interface ExhibitItem {
  id: string;
  category: ExhibitCategory;
  kind: ExhibitKind;
  numberLabel: string;
  title: string;
  subtitle: string;
  formatLabel: string;
  author: string;
  grade: string;
  description: string;
  highlights: string[];
  imageSrc?: string;
  localHtmlSrc?: string;
  localPdfSrc?: string;
  artworkVariant:
    | 'algebra'
    | 'integers'
    | 'geometry'
    | 'sound'
    | 'cell'
    | 'physics'
    | 'portal'
    | 'english'
    | 'motion'
    | 'video-edit'
    | 'poster-green'
    | 'poster-ai';
  accentTone: 'cobalt' | 'emerald' | 'amber' | 'slate';
  isCustom?: boolean;
}

export interface ExhibitOverrideRecord {
  id: string;
  sourceMode: 'builtin' | 'uploaded_html' | 'uploaded_media' | 'drive_preview';
  customHtmlContent?: string;
  uploadedHtmlPath?: string;
  uploadedMediaPath?: string;
  uploadedMediaMime?: string;
  uploadedFileName?: string;
  drivePreviewUrl?: string;
  updatedAt: string;
}

export interface ExhibitsStoreState {
  overrides: Record<string, ExhibitOverrideRecord>;
  customExhibits: Array<{
    id: string;
    category: ExhibitCategory;
    numberLabel: string;
    title: string;
    subtitle: string;
    formatLabel: string;
    author: string;
    grade: string;
    description: string;
    highlights: string[];
    createdAt: string;
  }>;
}

export const CATEGORY_META: Record<
  ExhibitCategory,
  {
    label: string;
    shortLabel: string;
    description: string;
    formatNote: string;
  }
> = {
  games: {
    label: 'بازی‌های آموزشی تعاملی',
    shortLabel: 'بازی‌های تعاملی',
    description: 'بازی‌های طراحی‌شده با HTML تعاملی برای یادگیری مفهومی ریاضی، جبر، اعداد صحیح و صداها.',
    formatNote: 'اجرای مستقیم در محیط سایت (HTML5)',
  },
  booklets: {
    label: 'جزوه‌ها، درس‌نامه‌ها و طراحی وب',
    shortLabel: 'جزوه‌ها و وب',
    description: 'جزوه‌های تعاملی چندسطحی، درس‌نامه‌های علوم و فیزیک و پورتال وب دانش‌آموزی.',
    formatNote: 'جزوه تعاملی HTML و فایل PDF',
  },
  videos: {
    label: 'انیمیشن‌ها و ویدیوهای آموزشی',
    shortLabel: 'انیمیشن و ویدیو',
    description: 'انیمیشن‌های علمی، موشن‌گرافیک، ویدیوهای هوش مصنوعی و تدوین خلاقانه دانش‌آموزی.',
    formatNote: 'پخش داخلی ویدیو (MP4 / MOV)',
  },
  posters: {
    label: 'پوسترها، اینفوگرافیک‌ها و ارائه‌ها',
    shortLabel: 'پوستر و اینفوگرافیک',
    description: 'پوسترهای کلاسی، تصویرسازی‌های هوش مصنوعی و ارائه‌های بصری درس نسل نو.',
    formatNote: 'نمایش تمام‌صفحه (JPG / PDF)',
  },
};
