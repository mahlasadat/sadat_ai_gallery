import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { toPersianDigits } from '../utils/driveUrl';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

interface PdfDocumentViewerProps {
  src: string;
  title: string;
}

export function PdfDocumentViewer({ src, title }: PdfDocumentViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.25);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pageImages, setPageImages] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadPdf() {
      setLoading(true);
      setError(null);
      setPageImages([]);
      setCurrentPage(1);

      try {
        const loadingTask = pdfjsLib.getDocument({ url: src });
        const pdf = await loadingTask.promise;
        if (cancelled) return;

        setNumPages(pdf.numPages);
        const rendered: string[] = [];

        for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
          const page = await pdf.getPage(pageNo);
          if (cancelled) return;

          const viewport = page.getViewport({ scale: 1.8 });
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          if (!context) continue;

          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);

          await page.render({
            canvasContext: context,
            viewport,
            canvas,
          }).promise;

          rendered.push(canvas.toDataURL('image/jpeg', 0.92));
          if (!cancelled) {
            setPageImages([...rendered]);
          }
        }

        if (!cancelled) {
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError('امکان بارگذاری مستقیم صفحات PDF در این مرورگر وجود نداشت.');
          setLoading(false);
        }
      }
    }

    loadPdf();
    return () => {
      cancelled = true;
    };
  }, [src]);

  const scrollToPage = (pageNum: number) => {
    const clamped = Math.max(1, Math.min(numPages || 1, pageNum));
    setCurrentPage(clamped);
    const el = containerRef.current?.querySelector(`[data-pdf-page="${clamped}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (error) {
    return (
      <div className="flex h-full w-full flex-col bg-[#F3EFE6]">
        <iframe src={src} title={title} className="h-full w-full border-0 bg-white" />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col bg-[#EFEBE2]">
      {/* Scrollable multi-page gallery */}
      <div
        ref={containerRef}
        className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6"
        onScroll={() => {
          const container = containerRef.current;
          if (!container || numPages === 0) return;
          const pages = Array.from(container.querySelectorAll<HTMLElement>('[data-pdf-page]'));
          const topOffset = container.scrollTop + 120;
          for (const pg of pages) {
            if (pg.offsetTop <= topOffset && pg.offsetTop + pg.offsetHeight >= topOffset) {
              const num = Number(pg.dataset.pdfPage);
              if (num && num !== currentPage) setCurrentPage(num);
              break;
            }
          }
        }}
      >
        {loading && pageImages.length === 0 && (
          <div className="flex h-64 items-center justify-center text-sm font-semibold text-[#57534E]">
            در حال آماده‌سازی و رندر کامل صفحات جزوه PDF...
          </div>
        )}

        {pageImages.map((dataUrl, idx) => {
          const pageNumber = idx + 1;
          return (
            <div
              key={pageNumber}
              data-pdf-page={pageNumber}
              className="mx-auto flex flex-col items-center"
              style={{ maxWidth: `${Math.round(scale * 620)}px` }}
            >
              <div className="w-full overflow-hidden rounded-xl border border-[#D6CEBE] bg-white shadow-sm">
                <img
                  src={dataUrl}
                  alt={`${title} - صفحه ${toPersianDigits(pageNumber)}`}
                  className="block h-auto w-full"
                />
              </div>
              <div className="mt-1.5 text-xs font-medium text-[#57534E] tabular-nums-fa">
                صفحه {toPersianDigits(pageNumber)} از {toPersianDigits(numPages)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom PDF Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E0D5] bg-white px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => scrollToPage(currentPage - 1)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5E0D5] px-3 text-xs font-semibold text-[#18181B] hover:bg-[#FAF8F4] disabled:opacity-40 whitespace-nowrap"
          >
            <ChevronRight className="h-4 w-4" />
            <span>صفحه قبل</span>
          </button>
          <span className="text-xs font-bold text-[#18181B] tabular-nums-fa">
            {numPages > 0
              ? `صفحه ${toPersianDigits(currentPage)} از ${toPersianDigits(numPages)}`
              : 'در حال بارگذاری...'}
          </span>
          <button
            type="button"
            disabled={numPages === 0 || currentPage >= numPages}
            onClick={() => scrollToPage(currentPage + 1)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5E0D5] px-3 text-xs font-semibold text-[#18181B] hover:bg-[#FAF8F4] disabled:opacity-40 whitespace-nowrap"
          >
            <span>صفحه بعد</span>
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.75, Number((s - 0.15).toFixed(2))))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E0D5] text-[#18181B] hover:bg-[#FAF8F4]"
            aria-label="کوچک‌نمایی صفحه PDF"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="text-xs font-semibold text-[#57534E] tabular-nums-fa">
            {toPersianDigits(Math.round(scale * 100))}٪
          </span>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(2.0, Number((s + 0.15).toFixed(2))))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E0D5] text-[#18181B] hover:bg-[#FAF8F4]"
            aria-label="بزرگ‌نمایی صفحه PDF"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
