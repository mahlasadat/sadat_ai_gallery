import { useCallback, useEffect, useMemo, useState } from 'react';
import { Play, Search, Settings2, Upload } from 'lucide-react';
import { AdminModal } from './components/AdminModal';
import { ExhibitArtwork } from './components/ExhibitArtwork';
import { LiveHtmlStage } from './components/LiveHtmlStage';
import { ViewerModal } from './components/ViewerModal';
import { EXHIBITS_CATALOG } from './data/exhibits';
import type {
  ExhibitCategory,
  ExhibitItem,
  ExhibitOverrideRecord,
  ExhibitsStoreState,
} from './types/exhibit';
import { CATEGORY_META } from './types/exhibit';
import { toPersianDigits } from './utils/driveUrl';
import heroExhibitionImg from './assets/images/hero_exhibition_sadat_1797157154240.jpg';
type FilterTab = 'all' | ExhibitCategory;

export default function App() {
  const [activeCategory, setActiveCategory] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [storeState, setStoreState] = useState<ExhibitsStoreState>({
    overrides: {},
    customExhibits: [],
  });
  const [viewerItem, setViewerItem] = useState<ExhibitItem | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminTargetId, setAdminTargetId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const fetchStoreState = useCallback(async () => {
    try {
      const res = await fetch('/api/exhibits/state');
      if (!res.ok) return;
      const data = (await res.json()) as ExhibitsStoreState;
      setStoreState({
        overrides: data.overrides ?? {},
        customExhibits: Array.isArray(data.customExhibits) ? data.customExhibits : [],
      });
    } catch {
      // Keep default catalog if offline
    }
  }, []);

  useEffect(() => {
    fetchStoreState();
  }, [fetchStoreState]);

  const allExhibits = useMemo<ExhibitItem[]>(() => {
    const customMapped: ExhibitItem[] = storeState.customExhibits.map((c, idx) => ({
      id: c.id,
      category: c.category,
      kind:
        c.category === 'games'
          ? 'html-game'
          : c.category === 'booklets'
          ? 'html-booklet'
          : c.category === 'videos'
          ? 'video'
          : 'poster',
      numberLabel: toPersianDigits(11 + idx),
      title: c.title,
      subtitle: c.subtitle,
      formatLabel: c.formatLabel,
      author: c.author,
      grade: c.grade,
      description: c.description,
      highlights: c.highlights,
      artworkVariant:
        c.category === 'games'
          ? 'algebra'
          : c.category === 'booklets'
          ? 'geometry'
          : c.category === 'videos'
          ? 'motion'
          : 'poster-ai',
      accentTone: c.category === 'games' ? 'cobalt' : c.category === 'booklets' ? 'emerald' : 'amber',
      isCustom: true,
    }));
    return [...EXHIBITS_CATALOG, ...customMapped];
  }, [storeState.customExhibits]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ExhibitCategory, number> = {
      games: 0,
      booklets: 0,
      videos: 0,
      posters: 0,
    };
    for (const item of allExhibits) {
      counts[item.category]++;
    }
    return counts;
  }, [allExhibits]);

  const filteredExhibits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allExhibits.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, allExhibits, searchQuery]);

  const openAdminForItem = (item: ExhibitItem) => {
    setAdminTargetId(item.id);
    setAdminOpen(true);
  };

  const scrollToGalleryWithCategory = (cat: FilterTab) => {
    setActiveCategory(cat);
    const el = document.getElementById('gallery');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const getOverride = (id: string): ExhibitOverrideRecord | undefined => storeState.overrides[id];

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#18181B]">
      {/* Top Navigation Bar — 3-Zone Contract */}
      <header className="sticky top-0 z-40 border-b border-[#E5E0D5] bg-[#FAF8F4]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="font-display-fa text-xl tracking-normal text-[#1E3A8A] whitespace-nowrap shrink-0"
          >
            دبیرستان سادات · نسل نو
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]">
            <a
              href="#top"
              className="transition-colors hover:text-[#18181B] hover:underline underline-offset-8 whitespace-nowrap shrink-0"
            >
              معرفی نمایشگاه
            </a>
            <a
              href="#gallery"
              className="transition-colors hover:text-[#18181B] hover:underline underline-offset-8 whitespace-nowrap shrink-0"
            >
              گالری آثار
            </a>
            <a
              href="#live-html-stage"
              className="transition-colors hover:text-[#18181B] hover:underline underline-offset-8 whitespace-nowrap shrink-0"
            >
              اجرای زنده HTML
            </a>
            <a
              href="#guide"
              className="transition-colors hover:text-[#18181B] hover:underline underline-offset-8 whitespace-nowrap shrink-0"
            >
              راهنمای اجرا
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setAdminTargetId(null);
                setAdminOpen(true);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>پنل مدیریت آثار</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Split-Screen Editorial Hero */}
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-10 sm:px-6 lg:px-8 lg:pt-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#57534E]">
                دبیرستان دوره اول دخترانه سادات · نمایشگاه سالانه درس نسل نو
              </p>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight text-[#18181B] sm:text-4xl lg:text-[42px] [text-wrap:balance]">
                جلوه‌گاه خلاقیت، برنامه‌نویسی و تولید محتوای دانش‌آموزی
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#57534E]">
                مجموعه‌ای برگزیده از بازی‌های آموزشی تعاملی، جزوه‌های چندسطحی، انیمیشن‌های علمی،
                ویدیوهای هوش مصنوعی و پوسترهای کلاسی دانش‌آموزان دبیرستان سادات. تمامی آثار به صورت
                مستقیم و تمام‌صفحه در همین محیط اجرا و مشاهده می‌شوند.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#gallery"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-[#1E3A8A] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
                >
                  مشاهده گالری آثار ({toPersianDigits(allExhibits.length)} اثر)
                </a>
                <a
                  href="#live-html-stage"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-[#D6CEBE] bg-white px-5 text-sm font-semibold text-[#18181B] transition-colors hover:bg-[#F3EFE6] whitespace-nowrap shrink-0"
                >
                  اجرای فوری بازی‌ها و جزوه‌ها
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-64 overflow-hidden rounded-2xl border border-[#E5E0D5] bg-[#F3EFE6] sm:h-80 lg:h-full lg:min-h-[360px]">
                {!heroImgFailed ? (
                  <img
                    src={heroExhibitionImg}
                    alt="نمایشگاه دستاوردهای دانش‌آموزان دبیرستان دوره اول دخترانه سادات"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#EFF4FB] p-8 text-center">
                    <span className="text-lg font-bold text-[#1E3A8A]">
                      نمایشگاه دستاوردهای دانش‌آموزان دبیرستان سادات
                    </span>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5">
                  <p className="text-xs font-medium text-white/90">
                    ۴۰ اثر منتخب دانش‌آموزی · ۴ محور تخصصی یادگیری دیجیتال
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column KPI Exhibition Strip directly below hero split */}
          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(['games', 'booklets', 'videos', 'posters'] as ExhibitCategory[]).map((cat) => {
              const meta = CATEGORY_META[cat];
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => scrollToGalleryWithCategory(cat)}
                  className={`flex flex-col justify-between rounded-2xl border p-5 text-right transition-colors ${
                    isSelected
                      ? 'border-[#1E3A8A] bg-[#EFF4FB]'
                      : 'border-[#E5E0D5] bg-white hover:border-[#B8B0A0]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-[#57534E]">{meta.formatNote}</span>
                    <span className="text-2xl font-extrabold text-[#1E3A8A] tabular-nums-fa">
                      {toPersianDigits(categoryCounts[cat])}
                    </span>
                  </div>
                  <div className="mt-3 text-base font-bold text-[#18181B]">{meta.label}</div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Gallery Filter, Search & Exhibit Cards */}
        <section id="gallery" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="border-b border-[#E5E0D5] pb-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold text-[#57534E]">
                  فهرست آثار منتخب · نمایش مستقیم در پنجره داخلی
                </p>
                <h2 className="mt-1.5 text-2xl font-extrabold text-[#18181B] sm:text-3xl">
                  گالری دستاوردهای دانش‌آموزان
                </h2>
              </div>

              {/* Search Input */}
              <div className="relative w-full lg:w-80">
                <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجو بر اساس عنوان یا موضوع..."
                  aria-label="جستجو در آثار نمایشگاه"
                  className="h-11 w-full rounded-xl border border-[#D6CEBE] bg-white pr-10 pl-4 text-sm text-[#18181B] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="mt-6 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-[#F3EFE6] p-1.5">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                  activeCategory === 'all'
                    ? 'bg-white text-[#1E3A8A] shadow-xs'
                    : 'text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                همه آثار ({toPersianDigits(allExhibits.length)})
              </button>
              {(['games', 'booklets', 'videos', 'posters'] as ExhibitCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                    activeCategory === cat
                      ? 'bg-white text-[#1E3A8A] shadow-xs'
                      : 'text-[#57534E] hover:text-[#18181B]'
                  }`}
                >
                  {CATEGORY_META[cat].shortLabel} ({toPersianDigits(categoryCounts[cat])})
                </button>
              ))}
            </div>
          </div>

          {/* Results Grid */}
          {filteredExhibits.length === 0 ? (
            <div className="my-12 rounded-2xl border border-[#E5E0D5] bg-white p-12 text-center">
              <p className="text-base font-bold text-[#18181B]">
                اثری مطابق با عبارت جستجو یا دسته‌بندی انتخاب‌شده یافت نشد.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex h-10 items-center rounded-lg bg-[#1E3A8A] px-5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                نمایش همه آثار
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredExhibits.map((item) => {
                const override = getOverride(item.id);
                const sourceTag =
                  override?.sourceMode === 'uploaded_html'
                    ? 'فایل HTML پروژه'
                    : override?.sourceMode === 'drive_preview'
                    ? 'متصل به درایو'
                    : override?.sourceMode === 'uploaded_media'
                    ? 'فایل آپلودی'
                    : item.localHtmlSrc || item.localPdfSrc
                    ? `جزوه کامل · ${item.formatLabel}`
                    : item.formatLabel;

                return (
                  <article
                    key={item.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white transition-colors hover:border-[#B8B0A0]"
                  >
                    <div
                      onClick={() => setViewerItem(item)}
                      className="aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-[#EBE6DF]"
                    >
                      <ExhibitArtwork item={item} className="h-full w-full" />
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      {/* Zero-Pill Unboxed Metadata Line */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#57534E]">
                        <span className="font-semibold text-[#1E3A8A]">
                          {CATEGORY_META[item.category].shortLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{sourceTag}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums-fa">شماره {item.numberLabel}</span>
                      </div>

                      <h3 className="mt-2.5 text-base font-extrabold leading-snug text-[#18181B]">
                        {item.title}
                      </h3>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#57534E]">
                        {item.description}
                      </p>

                      {/* Unboxed highlights */}
                      <div className="mt-3 text-xs text-[#78716C]">
                        {item.highlights.join(' · ')}
                      </div>

                      <div className="mt-auto pt-5">
                        <div className="flex items-center gap-2 border-t border-[#EBE6DF] pt-4">
                          <button
                            type="button"
                            onClick={() => setViewerItem(item)}
                            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
                          >
                            <Play className="h-3.5 w-3.5" />
                            <span>مشاهده و اجرای اثر</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openAdminForItem(item)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] text-[#57534E] transition-colors hover:bg-[#F3EFE6] hover:text-[#18181B] shrink-0"
                            title="تنظیم فایل HTML یا لینک درایو"
                            aria-label={`تنظیم منبع ${item.title}`}
                          >
                            <Settings2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Live Tabbed HTML Runner Section */}
        <LiveHtmlStage
          items={allExhibits}
          overrides={storeState.overrides}
          onOpenModal={(item) => setViewerItem(item)}
          onOpenAdminForItem={openAdminForItem}
        />

        {/* Curatorial & Technical Usage Guide */}
        <section id="guide" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-semibold text-[#57534E]">شیوه اجرا و مدیریت نمایشگاه</p>
            <h2 className="mt-1.5 text-2xl font-extrabold text-[#18181B]">
              راهنمای مشاهده آثار و بارگذاری فایل‌ها
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6">
              <div className="text-xs font-bold text-[#1E3A8A] tabular-nums-fa">۰۱. تجربه مستقیم درون سایت</div>
              <h3 className="mt-2 text-base font-extrabold text-[#18181B]">
                بدون نیاز به خروج به صفحات خارجی
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                تمامی بازی‌ها، جزوه‌ها، ویدیوها و پوسترها مستقیماً در پنجره نمایشگر داخلی با امکان
                نمایش تمام‌صفحه اجرا می‌شوند و هیچ آدرس خامی نمایش داده نمی‌شود.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6">
              <div className="text-xs font-bold text-[#1E3A8A] tabular-nums-fa">۰۲. بارگذاری HTML در پروژه</div>
              <h3 className="mt-2 text-base font-extrabold text-[#18181B]">
                اجرای بازی‌ها و جزوه‌های HTML
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                از طریق «پنل مدیریت آثار» می‌توانید فایل‌های HTML اصلی هر بازی یا جزوه را مستقیماً در
                پروژه ذخیره کنید تا بدون خطای درایو و در محیط امن <span dir="ltr">srcdoc</span> اجرا شوند.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6">
              <div className="text-xs font-bold text-[#1E3A8A] tabular-nums-fa">۰۳. تبدیل خودکار لینک درایو</div>
              <h3 className="mt-2 text-base font-extrabold text-[#18181B]">
                پخش یکپارچه ویدیو، PDF و پوستر
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                با وارد کردن لینک اشتراک‌گذاری گوگل درایو در پنل مدیریت، سیستم به‌صورت خودکار انتهای
                آدرس را به حالت پیش‌نمایش (<span dir="ltr">/preview</span>) تبدیل کرده و درون سایت پخش می‌کند.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Institutional Footer */}
      <footer className="border-t border-[#E5E0D5] bg-[#F3EFE6]/70 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-[#57534E] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-bold text-[#18181B]">دبیرستان دوره اول دخترانه سادات</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>نمایشگاه دستاوردهای دانش‌آموزان (درس نسل نو)</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#gallery" className="hover:text-[#18181B]">گالری آثار</a>
            <a href="#live-html-stage" className="hover:text-[#18181B]">اجرای زنده HTML</a>
            <button
              type="button"
              onClick={() => {
                setAdminTargetId(null);
                setAdminOpen(true);
              }}
              className="font-semibold text-[#1E3A8A] hover:underline"
            >
              مدیریت و بارگذاری
            </button>
          </div>
        </div>
      </footer>

      {/* Viewer Modal / Lightbox */}
      <ViewerModal
        item={viewerItem}
        override={viewerItem ? getOverride(viewerItem.id) : undefined}
        onClose={() => setViewerItem(null)}
        onEditSource={(item) => openAdminForItem(item)}
      />

      {/* Admin Upload & Drive Link Modal */}
      <AdminModal
        isOpen={adminOpen}
        items={allExhibits}
        overrides={storeState.overrides}
        initialItemId={adminTargetId}
        onClose={() => setAdminOpen(false)}
        onRefreshState={fetchStoreState}
      />
    </div>
  );
}
