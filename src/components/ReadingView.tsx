import { useEffect, useState } from 'react';
import {
  BookCheck,
  BookMarked,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Star,
  Trash2,
} from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import {
  formatShortTurkishDate,
  formatTurkishMonth,
  getMonthPrefix,
} from '../utils/date';

const QUICK_PAGES = [5, 10, 20] as const;

export function ReadingView() {
  const {
    selectedDate,
    setSelectedDate,
    readingDays,
    books,
    settings,
    setReadingPages,
    addBook,
    setActiveBook,
    updateBookCurrentPage,
    markBookCompleted,
    reopenBook,
    deleteBook,
    updateSettings,
  } = useTracker();

  const currentPages = readingDays[selectedDate]?.pages ?? 0;
  const [inputValue, setInputValue] = useState(String(currentPages));
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(settings.readingDailyGoal));

  // Book management state
  const [showAddBook, setShowAddBook] = useState(false);
  const [bookTitle, setBookTitle] = useState('');
  const [bookTotalPages, setBookTotalPages] = useState('');
  const [bookStartPage, setBookStartPage] = useState('');

  const activeBook = books.find((b) => b.isActive && b.status === 'reading');
  const readingBooks = books.filter((b) => b.status === 'reading');
  const completedBooks = books.filter((b) => b.status === 'completed');

  const [activeBookPageDraft, setActiveBookPageDraft] = useState(
    activeBook ? String(activeBook.currentPage) : '',
  );

  useEffect(() => {
    setInputValue(String(readingDays[selectedDate]?.pages ?? 0));
  }, [selectedDate, readingDays]);

  useEffect(() => {
    setActiveBookPageDraft(activeBook ? String(activeBook.currentPage) : '');
  }, [activeBook?.id, activeBook?.currentPage]);

  const goal = Math.max(1, settings.readingDailyGoal);
  const progressPct = Math.min(100, Math.round((currentPages / goal) * 100));
  const goalMet = currentPages >= goal;

  const monthPrefix = getMonthPrefix(selectedDate);
  const monthEntries = Object.values(readingDays)
    .filter((entry) => entry.date.startsWith(monthPrefix) && entry.pages > 0)
    .sort((a, b) => b.date.localeCompare(a.date));

  const monthlyTotal = monthEntries.reduce((sum, e) => sum + e.pages, 0);
  const activeDaysCount = monthEntries.length;
  const avgPages = activeDaysCount > 0 ? Math.round(monthlyTotal / activeDaysCount) : 0;

  async function applyDailyPages(next: number) {
    const clean = Math.max(0, Math.round(next));
    setInputValue(String(clean));
    await setReadingPages(selectedDate, clean, true);
  }

  async function handleSaveGoal(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Math.max(1, Math.min(500, Math.round(Number(goalDraft) || 20)));
    await updateSettings({ readingDailyGoal: parsed });
    setEditingGoal(false);
  }

  async function handleAddBook(e: React.FormEvent) {
    e.preventDefault();
    const total = Number(bookTotalPages);
    if (!bookTitle.trim() || !Number.isFinite(total) || total < 1) return;
    await addBook({
      title: bookTitle,
      totalPages: total,
      currentPage: Number(bookStartPage) || 0,
      setAsActive: !activeBook,
    });
    setBookTitle('');
    setBookTotalPages('');
    setBookStartPage('');
    setShowAddBook(false);
  }

  async function handleUpdateActiveBookPage(e: React.FormEvent) {
    e.preventDefault();
    if (!activeBook) return;
    const parsed = Number(activeBookPageDraft);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    await updateBookCurrentPage(activeBook.id, parsed, selectedDate);
  }

  const activeBookPct = activeBook
    ? Math.min(100, Math.round((activeBook.currentPage / Math.max(1, activeBook.totalPages)) * 100))
    : 0;

  return (
    <div className="space-y-4">
      {/* Active Book Hero Card */}
      {activeBook && (
        <section className="rounded-2xl border border-emerald-500/25 bg-[#121215] p-4 space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                <BookMarked className="h-3.5 w-3.5" />
                <span>Şu An Okunan Kitap</span>
              </div>
              <h2 className="mt-1 truncate text-base font-bold text-zinc-100">
                {activeBook.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => markBookCompleted(activeBook.id, selectedDate)}
              className="flex shrink-0 items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/12 px-3 py-1.5 text-xs font-semibold text-emerald-400 transition hover:bg-emerald-500/20 active:scale-95"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Tamamlandı</span>
            </button>
          </div>

          <div className="space-y-2 rounded-xl border border-white/[0.06] bg-zinc-950/60 p-3.5">
            <div className="flex items-baseline justify-between tabular-nums">
              <span className="text-sm font-semibold text-zinc-100">
                {activeBook.currentPage} / {activeBook.totalPages} syf
              </span>
              <span className="text-xs font-bold text-emerald-400">%{activeBookPct}</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${activeBookPct}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleUpdateActiveBookPage} className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max={activeBook.totalPages}
                value={activeBookPageDraft}
                onChange={(e) => setActiveBookPageDraft(e.target.value)}
                placeholder="Kaldığın sayfa"
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-zinc-950 px-3.5 text-sm font-semibold text-zinc-100 tabular-nums placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-10 rounded-xl bg-emerald-500 px-4 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 active:scale-95"
            >
              Sayfayı Güncelle
            </button>
          </form>
        </section>
      )}

      {/* Daily Reading Card */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-semibold text-zinc-100">Günlük Okuma</h2>
          </div>
          {!editingGoal && (
            <button
              type="button"
              onClick={() => {
                setGoalDraft(String(settings.readingDailyGoal));
                setEditingGoal(true);
              }}
              className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-400 hover:text-zinc-200"
            >
              <Pencil className="h-3 w-3" />
              <span>Hedef: {settings.readingDailyGoal} syf</span>
            </button>
          )}
        </div>

        {editingGoal && (
          <form onSubmit={handleSaveGoal} className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              min="1"
              value={goalDraft}
              onChange={(e) => setGoalDraft(e.target.value)}
              className="flex-1 rounded-xl border border-emerald-500/50 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950"
            >
              Kaydet
            </button>
            <button
              type="button"
              onClick={() => setEditingGoal(false)}
              className="rounded-xl bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-300"
            >
              İptal
            </button>
          </form>
        )}

        {/* Progress Box */}
        <div className="rounded-xl border border-white/[0.06] bg-zinc-950/60 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-3xl font-bold tracking-tight text-zinc-100">
                {currentPages}
              </span>
              <span className="text-sm text-zinc-500">/ {goal} sayfa</span>
            </div>
            {goalMet ? (
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/25">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Hedef Tamam
              </span>
            ) : (
              <span className="text-xs font-medium text-zinc-500 tabular-nums">
                {Math.max(0, goal - currentPages)} sayfa kaldı
              </span>
            )}
          </div>

          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Direct Page Input */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => applyDailyPages(currentPages - 5)}
            disabled={currentPages === 0}
            aria-label="5 sayfa azalt"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-zinc-950 text-zinc-300 transition hover:bg-zinc-900 active:scale-95 disabled:opacity-30"
          >
            <Minus className="h-4 w-4" />
          </button>

          <input
            type="number"
            inputMode="numeric"
            min="0"
            value={inputValue}
            onChange={(e) => {
              const raw = e.target.value;
              setInputValue(raw);
              if (raw === '') {
                setReadingPages(selectedDate, 0, true);
              } else {
                const parsed = Number(raw);
                if (Number.isFinite(parsed) && parsed >= 0) {
                  setReadingPages(selectedDate, parsed, true);
                }
              }
            }}
            className="h-11 flex-1 rounded-xl border border-white/[0.08] bg-zinc-950 px-4 text-center text-base font-bold text-zinc-100 tabular-nums focus:border-emerald-500/60 focus:outline-none"
            aria-label="Okunan sayfa sayısı"
          />

          <button
            type="button"
            onClick={() => applyDailyPages(currentPages + 5)}
            aria-label="5 sayfa ekle"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-zinc-950 text-zinc-300 transition hover:bg-zinc-900 active:scale-95"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Add Buttons */}
        <div className="grid grid-cols-3 gap-2">
          {QUICK_PAGES.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => applyDailyPages(currentPages + amount)}
              className="rounded-xl border border-white/[0.08] bg-zinc-900/90 py-2.5 text-sm font-semibold text-emerald-400 tabular-nums transition hover:border-emerald-500/40 hover:bg-emerald-500/10 active:scale-95"
            >
              +{amount} syf
            </button>
          ))}
        </div>
      </section>

      {/* Kitaplarım Section */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookMarked className="h-4 w-4 text-emerald-500" />
            <h3 className="text-sm font-semibold text-zinc-100">Kitaplarım</h3>
          </div>
          <button
            type="button"
            onClick={() => setShowAddBook((v) => !v)}
            className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-emerald-500/40 hover:text-emerald-400"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{showAddBook ? 'Kapat' : 'Kitap Ekle'}</span>
          </button>
        </div>

        {showAddBook && (
          <form
            onSubmit={handleAddBook}
            className="space-y-2.5 rounded-xl border border-emerald-500/30 bg-zinc-950/80 p-3.5"
          >
            <input
              type="text"
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              placeholder="Kitap adı (örn: Atomik Alışkanlıklar)"
              autoFocus
              className="w-full rounded-xl border border-white/[0.08] bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                inputMode="numeric"
                min="1"
                value={bookTotalPages}
                onChange={(e) => setBookTotalPages(e.target.value)}
                placeholder="Toplam sayfa"
                className="w-full rounded-xl border border-white/[0.08] bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
              />
              <input
                type="number"
                inputMode="numeric"
                min="0"
                value={bookStartPage}
                onChange={(e) => setBookStartPage(e.target.value)}
                placeholder="Mevcut sayfa (0)"
                className="w-full rounded-xl border border-white/[0.08] bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/60 focus:outline-none"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!bookTitle.trim() || !bookTotalPages.trim()}
                className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-40"
              >
                Kitabı Ekle
              </button>
            </div>
          </form>
        )}

        {books.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/[0.07] bg-zinc-950/40 px-4 py-5 text-center text-xs text-zinc-500">
            Henüz kitap eklemedin. Okuduğun kitabı ekleyip sayfa ilerlemeni takip et.
          </p>
        ) : (
          <div className="space-y-4">
            {/* Currently Reading List */}
            {readingBooks.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Okunuyor ({readingBooks.length})
                </p>
                {readingBooks.map((book) => {
                  const pct = Math.min(
                    100,
                    Math.round((book.currentPage / Math.max(1, book.totalPages)) * 100),
                  );
                  return (
                    <div
                      key={book.id}
                      className={`rounded-xl border p-3 space-y-2.5 ${
                        book.isActive
                          ? 'border-emerald-500/35 bg-emerald-500/[0.07]'
                          : 'border-white/[0.06] bg-zinc-950/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-sm font-semibold text-zinc-100">
                              {book.title}
                            </p>
                            {book.isActive && (
                              <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                                Aktif
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                            {book.currentPage} / {book.totalPages} syf · %{pct}
                          </p>
                        </div>

                        <div className="flex items-center gap-1">
                          {!book.isActive && (
                            <button
                              type="button"
                              onClick={() => setActiveBook(book.id)}
                              title="Aktif kitap yap"
                              className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-zinc-900 px-2 py-1 text-[11px] font-medium text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-400"
                            >
                              <Star className="h-3 w-3" />
                              <span>Aktif Yap</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => markBookCompleted(book.id, selectedDate)}
                            aria-label="Tamamlandı işaretle"
                            title="Tamamlandı"
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-emerald-500/15 hover:text-emerald-400"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteBook(book.id)}
                            aria-label="Kitabı sil"
                            className="rounded-lg p-1.5 text-zinc-500 hover:bg-rose-500/15 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800/90">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Completed Books List */}
            {completedBooks.length > 0 && (
              <div className="space-y-2 border-t border-white/[0.06] pt-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  <BookCheck className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Tamamlanan Kitaplar ({completedBooks.length})</span>
                </div>
                {completedBooks.map((book) => (
                  <div
                    key={book.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.05] bg-zinc-950/50 px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-zinc-200">{book.title}</p>
                      <p className="text-xs text-zinc-500 tabular-nums">
                        {book.totalPages} sayfa · Tamamlandı
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => reopenBook(book.id)}
                        aria-label="Tekrar okunuyor yap"
                        title="Tekrar okunuyor yap"
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBook(book.id)}
                        aria-label="Kitabı sil"
                        className="rounded-lg p-1.5 text-zinc-600 hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Monthly Total Card */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#121215] p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-emerald-500" />
            <h3 className="text-sm font-semibold capitalize text-zinc-100">
              {formatTurkishMonth(selectedDate)}
            </h3>
          </div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Aylık Özet
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/[0.06] bg-zinc-950/60 p-3.5 tabular-nums">
          <div>
            <p className="text-[11px] text-zinc-500">Toplam</p>
            <p className="mt-0.5 text-xl font-bold text-emerald-400">{monthlyTotal}</p>
            <p className="text-[10px] text-zinc-500">sayfa</p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-500">Aktif Gün</p>
            <p className="mt-0.5 text-xl font-bold text-zinc-100">{activeDaysCount}</p>
            <p className="text-[10px] text-zinc-500">gün</p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-500">Ortalama</p>
            <p className="mt-0.5 text-xl font-bold text-zinc-100">{avgPages}</p>
            <p className="text-[10px] text-zinc-500">syf / gün</p>
          </div>
        </div>

        {/* Monthly Entries List */}
        {monthEntries.length === 0 ? (
          <p className="py-3 text-center text-xs text-zinc-500">
            Bu ay henüz okuma kaydı girilmedi.
          </p>
        ) : (
          <div className="space-y-1.5">
            {monthEntries.map((entry) => {
              const isSelected = entry.date === selectedDate;
              const met = entry.pages >= goal;
              return (
                <button
                  key={entry.date}
                  type="button"
                  onClick={() => setSelectedDate(entry.date)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                    isSelected
                      ? 'border border-emerald-500/40 bg-emerald-500/10'
                      : 'border border-white/[0.05] bg-zinc-950/60 hover:bg-zinc-900'
                  }`}
                >
                  <span className="text-xs font-medium text-zinc-300">
                    {formatShortTurkishDate(entry.date)}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-zinc-100 tabular-nums">
                      {entry.pages} sayfa
                    </span>
                    {met && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
