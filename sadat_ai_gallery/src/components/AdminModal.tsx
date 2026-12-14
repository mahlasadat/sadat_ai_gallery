import { useEffect, useState } from 'react';
import { CheckCircle2, Code2, FileUp, Link2, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import type { ExhibitCategory, ExhibitItem, ExhibitOverrideRecord } from '../types/exhibit';
import { CATEGORY_META } from '../types/exhibit';
import { normalizeGoogleDrivePreviewUrl } from '../utils/driveUrl';

interface AdminModalProps {
  isOpen: boolean;
  items: ExhibitItem[];
  overrides: Record<string, ExhibitOverrideRecord>;
  initialItemId?: string | null;
  onClose: () => void;
  onRefreshState: () => Promise<void>;
}

type AdminTab = 'html' | 'drive' | 'media' | 'new';

export function AdminModal({
  isOpen,
  items,
  overrides,
  initialItemId,
  onClose,
  onRefreshState,
}: AdminModalProps) {
  const [selectedId, setSelectedId] = useState<string>(initialItemId || items[0]?.id || 'game-1');
  const [activeTab, setActiveTab] = useState<AdminTab>('html');

  // HTML upload / paste
  const [htmlFileName, setHtmlFileName] = useState('');
  const [htmlCode, setHtmlCode] = useState('');

  // Google Drive link
  const [driveUrlInput, setDriveUrlInput] = useState('');

  // Media file
  const [mediaFile, setMediaFile] = useState<File | null>(null);

  // New Exhibit fields
  const [newCategory, setNewCategory] = useState<ExhibitCategory>('games');
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (isOpen && initialItemId) {
      setSelectedId(initialItemId);
      const target = items.find((i) => i.id === initialItemId);
      if (target && (target.category === 'videos' || target.category === 'posters' || target.kind === 'pdf')) {
        setActiveTab('drive');
      } else {
        setActiveTab('html');
      }
      setFeedback(null);
    }
  }, [initialItemId, isOpen, items]);

  if (!isOpen) return null;

  const selectedItem = items.find((i) => i.id === selectedId) ?? items[0];
  const currentOverride = selectedItem ? overrides[selectedItem.id] : undefined;
  const previewConversion = driveUrlInput.trim() ? normalizeGoogleDrivePreviewUrl(driveUrlInput) : null;

  const handleHtmlFilePick = async (file: File | undefined) => {
    if (!file) return;
    setHtmlFileName(file.name);
    const text = await file.text();
    setHtmlCode(text);
    setFeedback(null);
  };

  const submitHtmlUpload = async () => {
    if (!selectedItem) return;
    if (!htmlCode.trim()) {
      setFeedback({ kind: 'err', text: 'لطفاً یک فایل HTML انتخاب کنید یا کد HTML را در کادر وارد نمایید.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/exhibits/${encodeURIComponent(selectedItem.id)}/upload-html`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: htmlFileName || `${selectedItem.id}.html`,
          htmlContent: htmlCode,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'خطا در ذخیره‌سازی فایل HTML');
      await onRefreshState();
      setFeedback({
        kind: 'ok',
        text: 'فایل HTML مستقیماً در پروژه ذخیره شد و از این پس به صورت آفلاین و درون‌سایتی اجرا می‌شود.',
      });
    } catch (err) {
      setFeedback({ kind: 'err', text: err instanceof Error ? err.message : 'خطا در بارگذاری فایل' });
    } finally {
      setBusy(false);
    }
  };

  const submitDriveLink = async () => {
    if (!selectedItem) return;
    if (!previewConversion) {
      setFeedback({
        kind: 'err',
        text: 'آدرس واردشده فرمت معتبر گوگل درایو ندارد. لطفاً لینک اشتراک‌گذاری (/view) فایل را وارد کنید.',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/exhibits/${encodeURIComponent(selectedItem.id)}/drive-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driveUrl: driveUrlInput }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'خطا در ثبت لینک درایو');
      await onRefreshState();
      setDriveUrlInput('');
      setFeedback({
        kind: 'ok',
        text: 'لینک درایو به فرمت پیش‌نمایش داخلی (/preview) تبدیل و ثبت شد؛ هیچ آدرس خامی در سایت نمایش داده نمی‌شود.',
      });
    } catch (err) {
      setFeedback({ kind: 'err', text: err instanceof Error ? err.message : 'خطا در ثبت لینک' });
    } finally {
      setBusy(false);
    }
  };

  const submitMediaUpload = async () => {
    if (!selectedItem || !mediaFile) {
      setFeedback({ kind: 'err', text: 'ابتدا یک فایل ویدیو، تصویر یا PDF انتخاب کنید.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const reader = new FileReader();
      const base64: string = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('خطا در خواندن فایل'));
        reader.readAsDataURL(mediaFile);
      });
      const res = await fetch(`/api/exhibits/${encodeURIComponent(selectedItem.id)}/upload-media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: mediaFile.name,
          mimeType: mediaFile.type,
          dataBase64: base64,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'خطا در بارگذاری فایل رسانه');
      await onRefreshState();
      setMediaFile(null);
      setFeedback({ kind: 'ok', text: 'فایل رسانه‌ای با موفقیت در پروژه ذخیره شد و آماده نمایش است.' });
    } catch (err) {
      setFeedback({ kind: 'err', text: err instanceof Error ? err.message : 'خطا در بارگذاری' });
    } finally {
      setBusy(false);
    }
  };

  const resetExhibitOverride = async () => {
    if (!selectedItem) return;
    setBusy(true);
    setFeedback(null);
    try {
      await fetch(`/api/exhibits/${encodeURIComponent(selectedItem.id)}/reset`, { method: 'POST' });
      await onRefreshState();
      setFeedback({ kind: 'ok', text: 'تنظیمات این اثر به نسخه تعاملی پیش‌فرض بازگردانده شد.' });
    } catch {
      setFeedback({ kind: 'err', text: 'خطا در بازنشانی اثر.' });
    } finally {
      setBusy(false);
    }
  };

  const createNewExhibit = async () => {
    if (!newTitle.trim()) {
      setFeedback({ kind: 'err', text: 'وارد کردن عنوان اثر الزامی است.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/exhibits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: newCategory,
          title: newTitle,
          subtitle: newSubtitle,
          author: newAuthor || 'دانش‌آموز دبیرستان سادات',
          description: newDescription,
        }),
      });
      const data = (await res.json()) as { error?: string; exhibit?: { id: string } };
      if (!res.ok) throw new Error(data.error || 'خطا در ثبت اثر جدید');
      await onRefreshState();
      if (data.exhibit?.id) {
        setSelectedId(data.exhibit.id);
      }
      setNewTitle('');
      setNewSubtitle('');
      setNewAuthor('');
      setNewDescription('');
      setActiveTab(newCategory === 'games' || newCategory === 'booklets' ? 'html' : 'drive');
      setFeedback({ kind: 'ok', text: 'اثر جدید ثبت شد؛ اکنون می‌توانید فایل HTML یا لینک درایو آن را بارگذاری کنید.' });
    } catch (err) {
      setFeedback({ kind: 'err', text: err instanceof Error ? err.message : 'خطا در ایجاد اثر' });
    } finally {
      setBusy(false);
    }
  };

  const deleteCustomExhibit = async () => {
    if (!selectedItem?.isCustom) return;
    setBusy(true);
    try {
      await fetch(`/api/exhibits/${encodeURIComponent(selectedItem.id)}`, { method: 'DELETE' });
      await onRefreshState();
      setSelectedId(items[0]?.id || 'game-1');
      setFeedback({ kind: 'ok', text: 'اثر سفارشی حذف شد.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/70 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="پنل مدیریت آثار نمایشگاه"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E0D5] bg-[#FAF8F4] px-6 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#18181B]">پنل مدیریت آثار و بارگذاری فایل در پروژه</h2>
            <p className="mt-0.5 text-xs text-[#57534E]">
              بارگذاری مستقیم فایل‌های HTML بازی‌ها و جزوه‌ها در پروژه یا تبدیل خودکار لینک درایو به نمایشگر داخلی
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D5] bg-white text-[#18181B] hover:bg-[#F3EFE6]"
            aria-label="بستن پنل مدیریت"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1 border-b border-[#E5E0D5] bg-[#F3EFE6]/50 px-6 py-2.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('html');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'html' ? 'bg-[#1E3A8A] text-white' : 'text-[#57534E] hover:bg-white hover:text-[#18181B]'
            }`}
          >
            <Code2 className="h-4 w-4" />
            <span>بارگذاری فایل HTML</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('drive');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'drive' ? 'bg-[#1E3A8A] text-white' : 'text-[#57534E] hover:bg-white hover:text-[#18181B]'
            }`}
          >
            <Link2 className="h-4 w-4" />
            <span>اتصال لینک گوگل درایو</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('media');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'media' ? 'bg-[#1E3A8A] text-white' : 'text-[#57534E] hover:bg-white hover:text-[#18181B]'
            }`}
          >
            <FileUp className="h-4 w-4" />
            <span>آپلود ویدیو / تصویر / PDF</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('new');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'new' ? 'bg-[#1E3A8A] text-white' : 'text-[#57534E] hover:bg-white hover:text-[#18181B]'
            }`}
          >
            <Plus className="h-4 w-4" />
            <span>افزودن اثر جدید</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {activeTab !== 'new' && (
            <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] p-4">
              <label htmlFor="exhibit-selector" className="block text-xs font-semibold text-[#57534E]">
                انتخاب اثر مورد نظر
              </label>
              <select
                id="exhibit-selector"
                value={selectedId}
                onChange={(e) => {
                  setSelectedId(e.target.value);
                  setFeedback(null);
                }}
                className="mt-2 w-full rounded-xl border border-[#D6CEBE] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#18181B] focus:border-[#1E3A8A] focus:outline-none"
              >
                {(['games', 'booklets', 'videos', 'posters'] as ExhibitCategory[]).map((cat) => (
                  <optgroup key={cat} label={CATEGORY_META[cat].label}>
                    {items
                      .filter((i) => i.category === cat)
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.numberLabel} - {item.title}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>

              {selectedItem && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
                  <span>
                    وضعیت فعلی:{' '}
                    <strong className="text-[#18181B]">
                      {currentOverride?.sourceMode === 'uploaded_html'
                        ? `فایل HTML بارگذاری‌شده (${currentOverride.uploadedFileName || 'فایل محلی'})`
                        : currentOverride?.sourceMode === 'drive_preview'
                        ? 'متصل به پیش‌نمایش داخلی گوگل درایو'
                        : currentOverride?.sourceMode === 'uploaded_media'
                        ? `فایل رسانه‌ای پروژه (${currentOverride.uploadedFileName || 'فایل'})`
                        : 'نسخه تعاملی پیش‌فرض'}
                    </strong>
                  </span>

                  <div className="flex items-center gap-2">
                    {currentOverride && (
                      <button
                        type="button"
                        onClick={resetExhibitOverride}
                        disabled={busy}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D6CEBE] bg-white px-2.5 py-1 text-xs font-semibold text-[#18181B] hover:bg-[#F3EFE6]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>بازگشت به حالت پیش‌فرض</span>
                      </button>
                    )}
                    {selectedItem.isCustom && (
                      <button
                        type="button"
                        onClick={deleteCustomExhibit}
                        disabled={busy}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>حذف اثر</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'html' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#18181B]">
                  انتخاب مستقیم فایل HTML از کامپیوتر
                </label>
                <p className="mt-1 text-xs text-[#57534E]">
                  فایل‌های HTML بازی‌ها و جزوه‌ها مستقیماً در پوشه پروژه ذخیره و از طریق iframe داخلی اجرا می‌شوند.
                </p>
                <input
                  type="file"
                  accept=".html,.htm,text/html"
                  onChange={(e) => handleHtmlFilePick(e.target.files?.[0])}
                  className="mt-3 block w-full cursor-pointer rounded-xl border border-dashed border-[#B8B0A0] bg-[#FAF8F4] p-4 text-sm text-[#18181B] file:ml-4 file:rounded-lg file:border-0 file:bg-[#1E3A8A] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#1D4ED8]"
                />
              </div>

              <div>
                <label htmlFor="raw-html-textarea" className="block text-sm font-bold text-[#18181B]">
                  یا درج/ویرایش مستقیم کد HTML
                </label>
                <textarea
                  id="raw-html-textarea"
                  rows={7}
                  dir="ltr"
                  value={htmlCode}
                  onChange={(e) => setHtmlCode(e.target.value)}
                  placeholder="<!doctype html>..."
                  className="mt-2 w-full rounded-xl border border-[#D6CEBE] bg-[#FAF8F4] p-3 font-mono text-xs text-[#18181B] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={submitHtmlUpload}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1E3A8A] px-6 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                <FileUp className="h-4 w-4" />
                <span>{busy ? 'در حال ذخیره در پروژه...' : 'ذخیره فایل HTML در پروژه'}</span>
              </button>
            </div>
          )}

          {activeTab === 'drive' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="drive-url-input" className="block text-sm font-bold text-[#18181B]">
                  لینک اشتراک‌گذاری فایل در گوگل درایو
                </label>
                <p className="mt-1 text-xs text-[#57534E]">
                  آدرس استاندارد فایل را وارد کنید؛ سیستم به طور خودکار عبارت <span dir="ltr">/view</span> را به <span dir="ltr">/preview</span> تبدیل کرده و بدون نمایش لینک خارجی، آن را در پنجره داخلی پخش می‌کند.
                </p>
                <input
                  id="drive-url-input"
                  type="url"
                  dir="ltr"
                  value={driveUrlInput}
                  onChange={(e) => setDriveUrlInput(e.target.value)}
                  placeholder="https://drive.google.com/file/d/FILE_ID/view?usp=sharing"
                  className="mt-3 w-full rounded-xl border border-[#D6CEBE] bg-[#FAF8F4] px-4 py-3 text-sm text-[#18181B] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              {driveUrlInput.trim() && (
                <div
                  className={`rounded-xl border px-4 py-3 text-xs ${
                    previewConversion
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-red-200 bg-red-50 text-red-800'
                  }`}
                >
                  {previewConversion
                    ? 'فرمت درایو شناسایی شد و آماده تبدیل به حالت پیش‌نمایش داخلی (/preview) است.'
                    : 'لینک واردشده به عنوان آدرس معتبر فایل گوگل درایو شناسایی نشد.'}
                </div>
              )}

              <button
                type="button"
                disabled={busy || !previewConversion}
                onClick={submitDriveLink}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1E3A8A] px-6 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                <Link2 className="h-4 w-4" />
                <span>{busy ? 'در حال ثبت...' : 'ثبت و اتصال به نمایشگر داخلی'}</span>
              </button>
            </div>
          )}

          {activeTab === 'media' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#18181B]">
                  بارگذاری مستقیم فایل ویدیو، تصویر یا PDF در پروژه
                </label>
                <p className="mt-1 text-xs text-[#57534E]">
                  فرمت‌های مجاز: MP4، MOV، WebM، PDF، JPG و PNG (فایل مستقیماً در پوشه پروژه ذخیره می‌شود).
                </p>
                <input
                  type="file"
                  accept="video/mp4,video/quicktime,video/webm,application/pdf,image/*"
                  onChange={(e) => setMediaFile(e.target.files?.[0] ?? null)}
                  className="mt-3 block w-full cursor-pointer rounded-xl border border-dashed border-[#B8B0A0] bg-[#FAF8F4] p-4 text-sm text-[#18181B] file:ml-4 file:rounded-lg file:border-0 file:bg-[#1E3A8A] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#1D4ED8]"
                />
              </div>

              <button
                type="button"
                disabled={busy || !mediaFile}
                onClick={submitMediaUpload}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1E3A8A] px-6 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                <FileUp className="h-4 w-4" />
                <span>{busy ? 'در حال بارگذاری...' : 'ذخیره فایل در پروژه'}</span>
              </button>
            </div>
          )}

          {activeTab === 'new' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#57534E]">دسته‌بندی اثر</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ExhibitCategory)}
                    className="mt-1.5 w-full rounded-xl border border-[#D6CEBE] bg-[#FAF8F4] px-3 py-2.5 text-sm font-semibold"
                  >
                    {(['games', 'booklets', 'videos', 'posters'] as ExhibitCategory[]).map((c) => (
                      <option key={c} value={c}>
                        {CATEGORY_META[c].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#57534E]">نام دانش‌آموز یا گروه</label>
                  <input
                    type="text"
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder="مثلاً: گروه خلاقیت پایه هفتم"
                    className="mt-1.5 w-full rounded-xl border border-[#D6CEBE] bg-[#FAF8F4] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#57534E]">عنوان اثر</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="مثلاً: بازی تعاملی هندسه پایه هفتم"
                  className="mt-1.5 w-full rounded-xl border border-[#D6CEBE] bg-[#FAF8F4] px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#57534E]">زیرعنوان کوتاه</label>
                <input
                  type="text"
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder="مثلاً: پروژه تعاملی درس نسل نو"
                  className="mt-1.5 w-full rounded-xl border border-[#D6CEBE] bg-[#FAF8F4] px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#57534E]">توضیحات</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="معرفی کوتاهی از ویژگی‌های آموزشی این اثر بنویسید..."
                  className="mt-1.5 w-full rounded-xl border border-[#D6CEBE] bg-[#FAF8F4] px-3 py-2.5 text-sm"
                />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={createNewExhibit}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1E3A8A] px-6 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>{busy ? 'در حال ثبت...' : 'افزودن به فهرست نمایشگاه'}</span>
              </button>
            </div>
          )}

          {feedback && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
                feedback.kind === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              {feedback.kind === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />}
              <span>{feedback.text}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
