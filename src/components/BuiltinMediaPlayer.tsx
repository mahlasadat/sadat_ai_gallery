import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { ExhibitItem } from '../types/exhibit';
import { toPersianDigits } from '../utils/driveUrl';

interface BuiltinMediaPlayerProps {
  item: ExhibitItem;
}

const SLIDE_DECKS: Record<string, Array<{ title: string; subtitle: string; bullets: string[]; bg: string; accent: string }>> = {
  'poster-1': [
    {
      title: 'ارائه کلاسی درس نسل نو — نسخه ۱',
      subtitle: 'طرح سبز و قهوه‌ای · دبیرستان دوره اول دخترانه سادات',
      bullets: ['معرفی ایده پژوهش و اهداف پروژه دانش‌آموزی', 'تقسیم وظایف گروهی و مراحل اجرا در کارگاه نسل نو', 'جمع‌بندی دستاوردهای علمی و کاربردی'],
      bg: '#F4F1EA',
      accent: '#2D4F38',
    },
    {
      title: 'چارچوب بصری و رنگ‌شناسی ارائه',
      subtitle: 'ترکیب هارمونی سبز زیتونی و قهوه‌ای خاکی',
      bullets: ['استفاده از کنتراست بالا برای خوانایی در کلاس', 'چیدمان ماژولار متن و نمودارهای مقایسه‌ای', 'رعایت سلسله‌مراتب تایپوگرافی فارسی'],
      bg: '#EFECE3',
      accent: '#6B4423',
    },
    {
      title: 'نتایج و ارزیابی پروژه',
      subtitle: 'گزارش پایانی کارگروه نمایشگاه',
      bullets: ['ارائه موفق در حضور دبیران و دانش‌آموزان', 'ثبت بازخوردهای اصلاحی و ارتقای نسخه نهایی', 'آماده‌سازی نسخه نمایشگاهی'],
      bg: '#F4F1EA',
      accent: '#2D4F38',
    },
  ],
  'poster-2': [
    {
      title: 'ارائه کلاسی و اینفوگرافیک — نسخه ۲',
      subtitle: 'مجموعه تکمیلی نمودارها و کارت‌های خلاصه پروژه',
      bullets: ['نمایش روند پیشرفت هفتگی پروژه درس نسل نو', 'تحلیل داده‌های آزمایشگاهی و مقایسه نتایج', 'طراحی قابل چاپ در ابعاد پوستر کلاسی'],
      bg: '#F3EFE6',
      accent: '#5C4033',
    },
    {
      title: 'خلاصه یافته‌های کلیدی',
      subtitle: 'ساختار داده‌محور با الهام از طبیعت',
      bullets: ['تلفیق مهارت‌های دیجیتال با محتوای درسی پایه هفتم', 'استفاده از عناصر برداری سبک و تمیز', 'آماده اتصال مستقیم به فایل PDF درایو یا نسخه محلی'],
      bg: '#EDF3EE',
      accent: '#1F4E3D',
    },
  ],
};

export function BuiltinMediaPlayer({ item }: BuiltinMediaPlayerProps) {
  // Video / Animation interactive canvas player
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);

  // Poster / PDF slide zoom state
  const [zoom, setZoom] = useState(1);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    setPlaying(true);
    setProgress(0);
    progressRef.current = 0;
    setZoom(1);
    setSlideIdx(0);
  }, [item.id]);

  useEffect(() => {
    if (item.category !== 'videos') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const drawFrame = (ts: number) => {
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (playing) {
        progressRef.current = (progressRef.current + dt * 0.08) % 1;
        setProgress(progressRef.current);
      }
      const t = progressRef.current;
      const w = canvas.width;
      const h = canvas.height;

      // Clean warm gallery backdrop
      ctx.fillStyle = '#18181B';
      ctx.fillRect(0, 0, w, h);

      // Soft grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < w; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 40; gy < h; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      if (item.id === 'video-1') {
        // Cell Journey animation
        const cx = w / 2;
        const cy = h / 2;
        const pulse = Math.sin(t * Math.PI * 4) * 6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 210 + pulse, 130 + pulse * 0.6, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
        ctx.fill();
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Nucleus
        ctx.beginPath();
        ctx.arc(cx - 25, cy, 46 + pulse * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#1D4ED8';
        ctx.fill();

        // Orbiting mitochondria
        const angle = t * Math.PI * 2;
        const mx = cx + Math.cos(angle) * 125;
        const my = cy + Math.sin(angle) * 70;
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(angle);
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (item.id === 'video-2') {
        // Number line animation
        const cy = h / 2 + 15;
        ctx.strokeStyle = '#E4E4E7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(70, cy);
        ctx.lineTo(w - 70, cy);
        ctx.stroke();
        for (let i = -5; i <= 5; i++) {
          const x = w / 2 + i * 56;
          ctx.beginPath();
          ctx.moveTo(x, cy - 8);
          ctx.lineTo(x, cy + 8);
          ctx.stroke();
          ctx.fillStyle = i === 0 ? '#FBBF24' : '#E4E4E7';
          ctx.font = 'bold 14px Vazirmatn, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(i), x, cy + 28);
        }
        const markerPos = -4 + Math.sin(t * Math.PI * 2) * 4;
        const mx = w / 2 + markerPos * 56;
        ctx.beginPath();
        ctx.arc(mx, cy - 26, 14, 0, Math.PI * 2);
        ctx.fillStyle = '#3B82F6';
        ctx.fill();
      } else if (item.id === 'video-5') {
        // English Days of the Week animated cards
        const days = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        const active = Math.floor(t * days.length) % days.length;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 42px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(days[active] ?? 'Saturday', w / 2, h / 2);
        ctx.fillStyle = '#93C5FD';
        ctx.font = '600 18px Vazirmatn, sans-serif';
        ctx.fillText(`روز ${toPersianDigits(active + 1)} از هفته`, w / 2, h / 2 + 44);
      } else {
        // Kinetic motion graphic showcase tailored per video
        const cx = w / 2;
        const cy = h / 2;
        for (let i = 0; i < 5; i++) {
          const phase = (t + i * 0.18) % 1;
          const r = 35 + phase * 145;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = i % 2 === 0 ? `rgba(59,130,246,${1 - phase})` : `rgba(245,158,11,${1 - phase})`;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        const bx = cx + Math.cos(t * Math.PI * 4) * 140;
        const by = cy + Math.sin(t * Math.PI * 2) * 65;
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.roundRect(bx - 22, by - 22, 44, 44, 10);
        ctx.fill();
      }

      // Title ribbon at bottom of frame
      ctx.fillStyle = 'rgba(24, 24, 27, 0.85)';
      ctx.fillRect(0, h - 54, w, 54);
      ctx.fillStyle = '#FAF8F4';
      ctx.font = '600 16px Vazirmatn, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.title, w / 2, h - 22);

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [item.category, item.id, item.title, playing]);

  if (item.category === 'videos') {
    return (
      <div className="flex h-full w-full flex-col bg-[#121214] text-white">
        <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4">
          {item.imageSrc && (
            <img
              src={item.imageSrc}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
            />
          )}
          <canvas
            ref={canvasRef}
            width={820}
            height={440}
            className="relative z-10 max-h-full max-w-full rounded-xl border border-white/10 shadow-2xl"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-[#18181B] px-5 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{playing ? 'توقف' : 'پخش'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                progressRef.current = 0;
                setProgress(0);
                setPlaying(true);
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-sm text-zinc-200 transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              <span>از ابتدا</span>
            </button>
          </div>
          <div className="flex flex-1 items-center gap-3 min-w-[180px]">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progress * 100)}
              onChange={(e) => {
                const v = Number(e.target.value) / 100;
                progressRef.current = v;
                setProgress(v);
              }}
              aria-label="نوار زمان ویدیو"
              className="h-1.5 w-full cursor-pointer accent-[#3B82F6]"
            />
            <span className="text-xs text-zinc-400 tabular-nums-fa whitespace-nowrap">
              {toPersianDigits(Math.round(progress * 100))}٪
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Category 4: Posters & Presentations
  const slides = SLIDE_DECKS[item.id];
  if (slides && slides.length > 0) {
    const activeSlide = slides[slideIdx] ?? slides[0];
    return (
      <div className="flex h-full w-full flex-col bg-[#F3EFE6]">
        <div className="flex flex-1 items-center justify-center overflow-auto p-6">
          <div
            className="w-full max-w-3xl rounded-2xl border border-[#D6CEBE] p-8 shadow-sm transition-transform duration-200"
            style={{ backgroundColor: activeSlide.bg, transform: `scale(${zoom})` }}
          >
            <div className="mb-3 text-xs font-semibold text-[#57534E] tabular-nums-fa">
              اسلاید {toPersianDigits(slideIdx + 1)} از {toPersianDigits(slides.length)} · ارائه کلاسی دبیرستان سادات
            </div>
            <h3 className="text-2xl font-extrabold" style={{ color: activeSlide.accent }}>
              {activeSlide.title}
            </h3>
            <p className="mt-1 text-sm text-[#57534E]">{activeSlide.subtitle}</p>
            <div className="my-6 h-px w-full bg-[#D6CEBE]" />
            <ul className="space-y-3 text-base text-[#18181B]">
              {activeSlide.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-1 font-bold tabular-nums-fa" style={{ color: activeSlide.accent }}>
                    {toPersianDigits(i + 1)}.
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-[#E5E0D5] bg-white px-5 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSlideIdx((s) => (s - 1 + slides.length) % slides.length)}
              className="inline-flex h-10 items-center gap-1 rounded-lg border border-[#E5E0D5] px-3 text-sm font-medium text-[#18181B] hover:bg-[#FAF8F4] whitespace-nowrap shrink-0"
            >
              <ChevronRight className="h-4 w-4" />
              <span>اسلاید قبلی</span>
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((s) => (s + 1) % slides.length)}
              className="inline-flex h-10 items-center gap-1 rounded-lg border border-[#E5E0D5] px-3 text-sm font-medium text-[#18181B] hover:bg-[#FAF8F4] whitespace-nowrap shrink-0"
            >
              <span>اسلاید بعدی</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(2))))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D5] text-[#18181B] hover:bg-[#FAF8F4]"
              aria-label="کوچک‌نمایی"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="text-xs font-semibold text-[#57534E] tabular-nums-fa">
              {toPersianDigits(Math.round(zoom * 100))}٪
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D5] text-[#18181B] hover:bg-[#FAF8F4]"
              aria-label="بزرگ‌نمایی"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Image / Illustrated Poster with Zoom Controls
  return (
    <div className="flex h-full w-full flex-col bg-[#F3EFE6]">
      <div className="flex flex-1 items-center justify-center overflow-auto p-6">
        <div
          className="overflow-hidden rounded-xl border border-[#D6CEBE] bg-white p-3 shadow-sm transition-transform duration-200"
          style={{ transform: `scale(${zoom})` }}
        >
          {item.imageSrc ? (
            <img
              src={item.imageSrc}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="max-h-[62vh] w-auto rounded-lg object-contain"
            />
          ) : (
            <div className="flex h-[420px] w-[320px] flex-col justify-between rounded-lg bg-[#FAF8F4] p-6 border border-[#E5E0D5]">
              <div className="text-xs text-[#57534E]">پوستر نمایشگاهی نسل نو · شماره {item.numberLabel}</div>
              <div>
                <h3 className="text-xl font-extrabold text-[#1E3A8A] leading-snug">{item.title}</h3>
                <p className="mt-3 text-sm text-[#57534E] leading-relaxed">{item.description}</p>
              </div>
              <div className="border-t border-[#E5E0D5] pt-3 text-xs text-[#57534E]">
                {item.author} · {item.grade}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-[#E5E0D5] bg-white px-5 py-3">
        <span className="text-xs text-[#57534E]">{item.subtitle}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D5] text-[#18181B] hover:bg-[#FAF8F4]"
            aria-label="کوچک‌نمایی"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="text-xs font-semibold text-[#57534E] tabular-nums-fa">
            {toPersianDigits(Math.round(zoom * 100))}٪
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D5] text-[#18181B] hover:bg-[#FAF8F4]"
            aria-label="بزرگ‌نمایی"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
