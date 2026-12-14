import { useMemo, useState } from 'react';
import { Maximize2, RotateCw, Upload } from 'lucide-react';
import type { ExhibitItem, ExhibitOverrideRecord } from '../types/exhibit';
import { getBuiltinExhibitHtml } from '../utils/htmlTemplates';

interface LiveHtmlStageProps {
  items: ExhibitItem[];
  overrides: Record<string, ExhibitOverrideRecord>;
  onOpenModal: (item: ExhibitItem) => void;
  onOpenAdminForItem: (item: ExhibitItem) => void;
}

export function LiveHtmlStage({
  items,
  overrides,
  onOpenModal,
  onOpenAdminForItem,
}: LiveHtmlStageProps) {
  const [activeTab, setActiveTab] = useState<'games' | 'booklets'>('games');
  const [reloadNonce, setReloadNonce] = useState(0);

  const tabItems = useMemo(() => {
    if (activeTab === 'games') {
      return items.filter((item) => item.category === 'games');
    }
    return items.filter(
      (item) =>
        item.category === 'booklets' &&
        (item.kind === 'html-booklet' || item.kind === 'html-web' || overrides[item.id]?.sourceMode === 'uploaded_html')
    );
  }, [activeTab, items, overrides]);

  const [selectedId, setSelectedId] = useState<string>('game-1');

  const activeItem = useMemo(() => {
    return tabItems.find((i) => i.id === selectedId) ?? tabItems[0];
  }, [selectedId, tabItems]);

  const activeOverride = activeItem ? overrides[activeItem.id] : undefined;

  const iframeSrcDoc = useMemo(() => {
    if (!activeItem) return '';
    if (activeOverride?.sourceMode === 'uploaded_html' && activeOverride.customHtmlContent) {
      return activeOverride.customHtmlContent;
    }
    return getBuiltinExhibitHtml(activeItem);
  }, [activeItem, activeOverride]);

  if (!activeItem) return null;

  return (
    <section id="live-html-stage" className="border-y border-[#E5E0D5] bg-[#F3EFE6]/60 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#57534E]">
              اجرای مستقیم در محیط مرورگر (srcdoc) · بدون نیاز به خروج از سایت
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#18181B] sm:text-3xl">
              میز اجرای زنده بازی‌ها و جزوه‌های HTML
            </h2>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-[#E5E0D5] bg-white p-1 self-start md:self-auto">
            <button
              type="button"
              onClick={() => {
                setActiveTab('games');
                const firstGame = items.find((i) => i.category === 'games');
                if (firstGame) setSelectedId(firstGame.id);
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'games'
                  ? 'bg-[#1E3A8A] text-white'
                  : 'text-[#57534E] hover:text-[#18181B]'
              }`}
            >
              بازی‌های تعاملی (HTML)
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('booklets');
                const firstBooklet = items.find((i) => i.category === 'booklets' && i.kind !== 'pdf');
                if (firstBooklet) setSelectedId(firstBooklet.id);
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'booklets'
                  ? 'bg-[#1E3A8A] text-white'
                  : 'text-[#57534E] hover:text-[#18181B]'
              }`}
            >
              جزوه‌ها و پورتال وب (HTML)
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Selector Rail */}
          <div className="lg:col-span-4 flex flex-col rounded-2xl border border-[#E5E0D5] bg-white p-3">
            <div className="border-b border-[#EBE6DF] px-3 pb-3 pt-1 text-xs font-semibold text-[#57534E]">
              انتخاب اثر برای اجرا ({tabItems.length} مورد)
            </div>
            <div className="mt-2 max-h-[540px] space-y-1.5 overflow-y-auto pl-1">
              {tabItems.map((item) => {
                const isSelected = item.id === activeItem.id;
                const isCustomUploaded = overrides[item.id]?.sourceMode === 'uploaded_html';
                const statusLabel = isCustomUploaded
                  ? 'فایل HTML بارگذاری‌شده'
                  : item.localHtmlSrc
                  ? 'جزوه کامل دانش‌آموزی'
                  : 'نسخه تعاملی داخلی';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full rounded-xl px-3.5 py-3 text-right transition-colors ${
                      isSelected
                        ? 'bg-[#EFF4FB] text-[#1E3A8A] ring-1 ring-[#1E3A8A]/30'
                        : 'bg-transparent text-[#18181B] hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#57534E] tabular-nums-fa">
                        شماره {item.numberLabel} · {statusLabel}
                      </span>
                    </div>
                    <div className="mt-1 line-clamp-2 text-sm font-bold leading-snug">
                      {item.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Sandboxed Iframe Stage */}
          <div className="lg:col-span-8 flex flex-col overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EBE6DF] bg-[#FAF8F4] px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold text-[#18181B]">{activeItem.title}</div>
                <div className="truncate text-xs text-[#57534E]">{activeItem.subtitle}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E0D5] bg-white px-3 text-xs font-semibold text-[#18181B] hover:bg-[#F3EFE6] whitespace-nowrap shrink-0"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>بارگذاری مجدد</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAdminForItem(activeItem)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E0D5] bg-white px-3 text-xs font-semibold text-[#18181B] hover:bg-[#F3EFE6] whitespace-nowrap shrink-0"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>آپلود HTML اصلی</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModal(activeItem)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>نمایش بزرگ</span>
                </button>
              </div>
            </div>

            <div className="relative h-[560px] w-full bg-[#FAF8F4]">
              {activeOverride?.sourceMode === 'uploaded_html' && activeOverride.uploadedHtmlPath && !activeOverride.customHtmlContent ? (
                <iframe
                  key={`${activeItem.id}-path-${reloadNonce}`}
                  src={activeOverride.uploadedHtmlPath}
                  title={activeItem.title}
                  className="h-full w-full border-0"
                  sandbox="allow-scripts allow-forms allow-modals allow-popups allow-same-origin"
                />
              ) : activeOverride?.sourceMode !== 'uploaded_html' && activeItem.localHtmlSrc ? (
                <iframe
                  key={`${activeItem.id}-local-${reloadNonce}`}
                  src={activeItem.localHtmlSrc}
                  title={activeItem.title}
                  className="h-full w-full border-0 bg-white"
                />
              ) : (
                <iframe
                  key={`${activeItem.id}-doc-${reloadNonce}-${activeOverride?.updatedAt ?? 'builtin'}`}
                  srcDoc={iframeSrcDoc}
                  title={activeItem.title}
                  className="h-full w-full border-0"
                  sandbox="allow-scripts allow-forms allow-modals allow-same-origin"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
