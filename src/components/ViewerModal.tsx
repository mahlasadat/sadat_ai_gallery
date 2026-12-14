import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCw, Settings2, X } from 'lucide-react';
import type { ExhibitItem, ExhibitOverrideRecord } from '../types/exhibit';
import { CATEGORY_META } from '../types/exhibit';
import { getBuiltinExhibitHtml } from '../utils/htmlTemplates';
import { BuiltinMediaPlayer } from './BuiltinMediaPlayer';
import { PdfDocumentViewer } from './PdfDocumentViewer';

interface ViewerModalProps {
  item: ExhibitItem | null;
  override?: ExhibitOverrideRecord;
  onClose: () => void;
  onEditSource: (item: ExhibitItem) => void;
}

export function ViewerModal({ item, override, onClose, onEditSource }: ViewerModalProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onClose();
      }
    };
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [onClose]);

  if (!item) return null;

  const toggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback CSS fullscreen if browser blocks Fullscreen API inside nested iframe
      setIsFullscreen((prev) => !prev);
    }
  };

  const renderViewerBody = () => {
    // 1. Uploaded HTML file into project
    if (override?.sourceMode === 'uploaded_html') {
      if (override.customHtmlContent) {
        return (
          <iframe
            key={`${item.id}-uhtml-${reloadNonce}-${override.updatedAt}`}
            srcDoc={override.customHtmlContent}
            title={item.title}
            className="h-full w-full border-0 bg-white"
            sandbox="allow-scripts allow-forms allow-modals allow-same-origin"
            allowFullScreen
          />
        );
      }
      if (override.uploadedHtmlPath) {
        return (
          <iframe
            key={`${item.id}-upath-${reloadNonce}`}
            src={override.uploadedHtmlPath}
            title={item.title}
            className="h-full w-full border-0 bg-white"
            sandbox="allow-scripts allow-forms allow-modals allow-same-origin"
            allowFullScreen
          />
        );
      }
    }

    // 2. Google Drive /preview embed (never exposing raw URL to user)
    if (override?.sourceMode === 'drive_preview' && override.drivePreviewUrl) {
      return (
        <iframe
          key={`${item.id}-drive-${reloadNonce}-${override.updatedAt}`}
          src={override.drivePreviewUrl}
          title={item.title}
          className="h-full w-full border-0 bg-[#18181B]"
          allow="autoplay; fullscreen"
          allowFullScreen
        />
      );
    }

    // 3. Uploaded local media (MP4 / MOV / Image / PDF)
    if (override?.sourceMode === 'uploaded_media' && override.uploadedMediaPath) {
      const mime = override.uploadedMediaMime ?? '';
      const lowerPath = override.uploadedMediaPath.toLowerCase();
      if (mime.startsWith('video/') || lowerPath.endsWith('.mp4') || lowerPath.endsWith('.mov') || lowerPath.endsWith('.webm')) {
        return (
          <div className="flex h-full w-full items-center justify-center bg-[#121214] p-4">
            <video
              key={override.uploadedMediaPath}
              src={override.uploadedMediaPath}
              controls
              autoPlay
              playsInline
              className="max-h-full max-w-full rounded-xl shadow-2xl"
            />
          </div>
        );
      }
      if (mime.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)$/i.test(lowerPath)) {
        return (
          <div className="flex h-full w-full items-center justify-center overflow-auto bg-[#F3EFE6] p-6">
            <img
              src={override.uploadedMediaPath}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full rounded-xl border border-[#D6CEBE] object-contain shadow-sm"
            />
          </div>
        );
      }
      if (mime === 'application/pdf' || lowerPath.endsWith('.pdf')) {
        return <PdfDocumentViewer key={`${item.id}-updf-${reloadNonce}`} src={override.uploadedMediaPath} title={item.title} />;
      }
      return (
        <iframe
          key={`${item.id}-media-${reloadNonce}`}
          src={override.uploadedMediaPath}
          title={item.title}
          className="h-full w-full border-0 bg-white"
          allowFullScreen
        />
      );
    }

    // 4. Attached complete local HTML booklet file
    if (item.localHtmlSrc) {
      return (
        <iframe
          key={`${item.id}-localhtml-${reloadNonce}`}
          src={item.localHtmlSrc}
          title={item.title}
          className="h-full w-full border-0 bg-white"
          allowFullScreen
        />
      );
    }

    // 5. Attached complete local PDF booklet file
    if (item.localPdfSrc) {
      return <PdfDocumentViewer key={`${item.id}-localpdf-${reloadNonce}`} src={item.localPdfSrc} title={item.title} />;
    }

    // 6. Built-in interactive HTML games, booklets & portal
    if (item.kind === 'html-game' || item.kind === 'html-booklet' || item.kind === 'html-web') {
      return (
        <iframe
          key={`${item.id}-builtin-${reloadNonce}`}
          srcDoc={getBuiltinExhibitHtml(item)}
          title={item.title}
          className="h-full w-full border-0 bg-white"
          sandbox="allow-scripts allow-forms allow-modals allow-same-origin"
          allowFullScreen
        />
      );
    }

    // 7. Built-in interactive media/slides/PDF preview
    if (item.kind === 'pdf' && item.category === 'booklets') {
      return (
        <iframe
          key={`${item.id}-pdfdoc-${reloadNonce}`}
          srcDoc={getBuiltinExhibitHtml(item)}
          title={item.title}
          className="h-full w-full border-0 bg-white"
          sandbox="allow-scripts allow-forms allow-modals allow-same-origin"
          allowFullScreen
        />
      );
    }

    return <BuiltinMediaPlayer item={item} />;
  };

  const sourceStatusLabel =
    override?.sourceMode === 'uploaded_html'
      ? 'فایل HTML بارگذاری‌شده در پروژه'
      : override?.sourceMode === 'drive_preview'
      ? 'پخش داخلی فایل گوگل درایو'
      : override?.sourceMode === 'uploaded_media'
      ? 'فایل رسانه‌ای بارگذاری‌شده در پروژه'
      : item.localHtmlSrc || item.localPdfSrc
      ? 'نسخه کامل جزوه دانش‌آموزی'
      : 'نسخه تعاملی داخلی نمایشگاه';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/75 p-2 sm:p-5 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={stageRef}
        className={`flex flex-col overflow-hidden bg-white shadow-2xl transition-all ${
          isFullscreen
            ? 'fixed inset-0 h-screen w-screen rounded-none'
            : 'h-[90vh] w-full max-w-6xl rounded-2xl border border-[#E5E0D5]'
        }`}
      >
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D5] bg-[#FAF8F4] px-4 py-3 sm:px-6">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
              <span>{CATEGORY_META[item.category].shortLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{item.formatLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{sourceStatusLabel}</span>
            </div>
            <h2 className="mt-0.5 truncate text-base font-extrabold text-[#18181B] sm:text-lg">
              {item.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E5E0D5] bg-white px-3 text-xs font-semibold text-[#18181B] hover:bg-[#F3EFE6] whitespace-nowrap shrink-0"
              title="بارگذاری مجدد محتوا"
            >
              <RotateCw className="h-4 w-4" />
              <span className="hidden sm:inline">بارگذاری مجدد</span>
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              <span>{isFullscreen ? 'خروج از تمام‌صفحه' : 'نمایش تمام‌صفحه'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D5] bg-white text-[#18181B] hover:bg-[#F3EFE6] shrink-0"
              aria-label="بستن پنجره"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Viewer Canvas / Embed Stage */}
        <div className="relative flex-1 overflow-hidden bg-white">{renderViewerBody()}</div>

        {/* Bottom Metadata & Curator Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E0D5] bg-[#FAF8F4] px-4 py-2.5 text-xs text-[#57534E] sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#18181B]">{item.author}</span>
            <span aria-hidden="true">·</span>
            <span>{item.grade}</span>
            <span aria-hidden="true">·</span>
            <span className="hidden md:inline">{item.description}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditSource(item);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E0D5] bg-white px-3 font-semibold text-[#1E3A8A] hover:bg-[#EFF4FB] whitespace-nowrap shrink-0"
          >
            <Settings2 className="h-3.5 w-3.5" />
            <span>تنظیم فایل HTML یا لینک درایو این اثر</span>
          </button>
        </div>
      </div>
    </div>
  );
}
