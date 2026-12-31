import { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  MapPin,
  Palette,
  Plus,
  Video,
  X,
} from 'lucide-react';
import type {
  CalendarDayHighlight,
  CalendarEventItem,
  CalendarHighlightCategory,
} from '../../types/cms';
import {
  JALALI_MONTHS,
  JALALI_WEEKDAYS_SHORT,
  addJalaliMonths,
  formatJalaliFromIso,
  getJalaliMonthLength,
  getJalaliWeekdayIndex,
  getTodayJalali,
  isoToJalali,
  jalaliToIso,
  toFaDigits,
} from '../../lib/jalali';
import { useInlineCms } from '../inline/InlineCmsContext';
import { CardEditControls } from '../inline/InlineEditorUI';
import { SafeImage } from '../shared/MokBrandMark';

const CATEGORY_META: Record<CalendarHighlightCategory, { label: string; color: string }> = {
  concert: { label: 'کنسرت', color: '#0F2042' },
  event: { label: 'رویداد', color: '#C59B27' },
  workshop: { label: 'کارگاه', color: '#1E6091' },
  exhibition: { label: 'نمایشگاه', color: '#7A5414' },
  announcement: { label: 'اطلاعیه مهم', color: '#B42318' },
};

interface JalaliEventCalendarProps {
  events: CalendarEventItem[];
  highlights: CalendarDayHighlight[];
  appInstallUrl: string;
  onNavigate: (path: string) => void;
  onDeleteEvent: (id: string) => void;
  onToggleHideEvent: (id: string) => void;
}

export function JalaliEventCalendar({
  events,
  highlights,
  appInstallUrl,
  onNavigate,
  onDeleteEvent,
  onToggleHideEvent,
}: JalaliEventCalendarProps) {
  const { editMode, openEditor } = useInlineCms();
  const today = useMemo(() => getTodayJalali(), []);
  const [viewYear, setViewYear] = useState(today.jy);
  const [viewMonth, setViewMonth] = useState(today.jm);
  const [selectedIso, setSelectedIso] = useState<string>(today.iso);
  const [calendarExpanded, setCalendarExpanded] = useState(true);
  const [detailEvent, setDetailEvent] = useState<CalendarEventItem | null>(null);

  const monthLength = getJalaliMonthLength(viewYear, viewMonth);
  const firstWeekday = getJalaliWeekdayIndex(viewYear, viewMonth, 1);

  const highlightByDate = useMemo(() => {
    const map = new Map<string, CalendarDayHighlight>();
    for (const h of highlights) map.set(h.dateIso, h);
    return map;
  }, [highlights]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEventItem[]>();
    for (const ev of events) {
      const arr = map.get(ev.dateIso) || [];
      arr.push(ev);
      map.set(ev.dateIso, arr);
    }
    return map;
  }, [events]);

  const monthEvents = useMemo(() => {
    return events.filter((ev) => {
      const j = isoToJalali(ev.dateIso);
      return j && j.jy === viewYear && j.jm === viewMonth;
    });
  }, [events, viewYear, viewMonth]);

  const selectedDayEvents = eventsByDate.get(selectedIso) || [];
  const selectedHighlight = highlightByDate.get(selectedIso);

  const goMonth = (delta: number) => {
    const next = addJalaliMonths(viewYear, viewMonth, delta);
    setViewYear(next.jy);
    setViewMonth(next.jm);
  };

  const handleInstallClick = () => {
    if (appInstallUrl.startsWith('http')) {
      window.open(appInstallUrl, '_blank', 'noopener,noreferrer');
    } else {
      onNavigate(appInstallUrl || '/download');
    }
  };

  return (
    <div className="space-y-6">
      {/* Full Monthly Jalali Calendar Panel */}
      <div className="rounded-2xl border border-[#D4AF37]/30 bg-white overflow-hidden shadow-sm">
        <div className="px-4 sm:px-6 py-4 bg-[#F8F5EC]/80 border-b border-[#D4AF37]/25 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0F2042] text-[#E5C158] flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#0F2042]">
                {JALALI_MONTHS[viewMonth - 1]} {toFaDigits(viewYear)}
              </h3>
              <p className="text-[11px] text-[#5B6472]">
                {toFaDigits(monthLength)} روز · {toFaDigits(monthEvents.length)} رویداد ثبت‌شده در این ماه
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setViewYear(today.jy);
                setViewMonth(today.jm);
                setSelectedIso(today.iso);
              }}
              className="h-8 px-3 rounded-lg border border-[#D4AF37]/40 bg-white text-xs font-semibold text-[#0F2042] hover:bg-[#F8F5EC] cursor-pointer"
            >
              امروز
            </button>
            <button
              type="button"
              onClick={() => goMonth(-1)}
              aria-label="ماه قبل"
              className="h-8 w-8 rounded-lg border border-[#D4AF37]/40 bg-white inline-flex items-center justify-center text-[#0F2042] hover:bg-[#F8F5EC] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => goMonth(1)}
              aria-label="ماه بعد"
              className="h-8 w-8 rounded-lg border border-[#D4AF37]/40 bg-white inline-flex items-center justify-center text-[#0F2042] hover:bg-[#F8F5EC] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCalendarExpanded((p) => !p)}
              className="h-8 px-3 rounded-lg bg-[#0F2042] text-[#E5C158] text-xs font-semibold cursor-pointer"
            >
              {calendarExpanded ? 'بستن تقویم' : 'باز کردن تقویم'}
            </button>
          </div>
        </div>

        {calendarExpanded && (
          <div className="p-3 sm:p-5 space-y-4">
            {/* Weekday labels */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
              {JALALI_WEEKDAYS_SHORT.map((wd) => (
                <div
                  key={wd}
                  className="text-[11px] sm:text-xs font-bold text-[#6B5A2C] py-1.5"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Full month grid (29 / 30 / 31 days) */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {Array.from({ length: firstWeekday }).map((_, i) => (
                <div key={`pad-${i}`} className="h-11 sm:h-14" />
              ))}
              {Array.from({ length: monthLength }).map((_, idx) => {
                const day = idx + 1;
                const iso = jalaliToIso(viewYear, viewMonth, day);
                const hl = highlightByDate.get(iso);
                const dayEvts = eventsByDate.get(iso) || [];
                const isToday = iso === today.iso;
                const isSelected = iso === selectedIso;
                const accentColor =
                  hl?.color ||
                  (dayEvts[0] ? CATEGORY_META[dayEvts[0].category]?.color : undefined);

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedIso(iso)}
                    className={`relative h-11 sm:h-14 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F2042] text-[#E5C158] border-[#0F2042] shadow-sm'
                        : isToday
                          ? 'bg-[#F8F5EC] text-[#0F2042] border-[#D4AF37]'
                          : accentColor
                            ? 'bg-white text-[#0F2042] border-[#D4AF37]/50 hover:bg-[#F8F5EC]'
                            : 'bg-[#FBFBFD] text-[#242936] border-transparent hover:border-[#D4AF37]/30'
                    }`}
                    style={
                      !isSelected && accentColor
                        ? { boxShadow: `inset 0 -3px 0 ${accentColor}` }
                        : undefined
                    }
                  >
                    <span className="text-xs sm:text-sm font-bold leading-none">
                      {toFaDigits(day)}
                    </span>
                    {(hl || dayEvts.length > 0) && (
                      <span className="flex items-center gap-0.5">
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            backgroundColor: isSelected ? '#E5C158' : accentColor || '#C59B27',
                          }}
                        />
                        {dayEvts.length > 1 && (
                          <span className="text-[9px] leading-none opacity-80">
                            {toFaDigits(dayEvts.length)}
                          </span>
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Status Legend */}
            <div className="pt-3 border-t border-[#D4AF37]/20 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#4B5563]">
              <div className="flex flex-wrap items-center gap-3">
                {Object.entries(CATEGORY_META).map(([key, meta]) => (
                  <span key={key} className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: meta.color }} />
                    <span>{meta.label}</span>
                  </span>
                ))}
              </div>
              {editMode && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditor({ kind: 'calendar_day', dateIso: selectedIso })}
                    className="h-7 px-2.5 rounded border border-[#D4AF37]/50 bg-[#FFFDF7] text-[#0F2042] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Palette className="w-3 h-3 text-[#8A6D1B]" />
                    <span>رنگ‌بندی روز انتخاب‌شده</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openEditor({ kind: 'event', id: 'new', defaultDateIso: selectedIso })
                    }
                    className="h-7 px-2.5 rounded bg-[#0F2042] text-[#E5C158] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>افزودن رویداد در این روز</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Selected day readout */}
        <div className="px-4 sm:px-6 py-4 bg-[#FBFBFD] border-t border-[#D4AF37]/20 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#0F2042]">
              تاریخ انتخاب‌شده: {formatJalaliFromIso(selectedIso, true)}
            </span>
            {selectedHighlight && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0F2042]">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: selectedHighlight.color }}
                />
                <span>{selectedHighlight.label}</span>
              </span>
            )}
          </div>
          {selectedHighlight?.note && (
            <p className="text-xs text-[#4B5563]">{selectedHighlight.note}</p>
          )}
          {selectedDayEvents.length === 0 ? (
            <p className="text-xs text-[#6B7280]">
              برای این روز رویداد مستقیمی ثبت نشده است. سایر رویدادهای منتشرشده را در فهرست زیر ببینید.
            </p>
          ) : (
            <div className="space-y-2 pt-1">
              {selectedDayEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setDetailEvent(ev)}
                  className="w-full text-right rounded-lg border border-[#D4AF37]/30 bg-white px-3.5 py-2.5 hover:border-[#0F2042]/40 transition flex flex-wrap items-center justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-bold text-[#0F2042]">{ev.title}</div>
                    <div className="text-[11px] text-[#5B6472]">
                      {ev.location} · {toFaDigits(ev.startTime)}
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-[#8A6D1B]">مشاهده جزئیات</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Events List Below Calendar */}
      {events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF37]/40 bg-[#F8F5EC]/45 p-8 text-center space-y-3">
          <Calendar className="w-7 h-7 mx-auto text-[#8A6D1B]" />
          <h4 className="text-sm font-bold text-[#0F2042]">
            رویدادهای جدید به‌زودی منتشر می‌شوند
          </h4>
          <p className="text-xs text-[#4B5563] max-w-md mx-auto leading-6">
            برای پیگیری آخرین کنسرت‌ها، کارگاه‌ها و نمایشگاه‌های موسیقی استان کرمانشاه، اپلیکیشن MOK را نصب کنید.
          </p>
          <button
            type="button"
            onClick={handleInstallClick}
            className="h-10 px-5 rounded-lg bg-[#0F2042] text-[#E5C158] text-xs font-bold inline-flex items-center gap-2 cursor-pointer hover:bg-[#152B52]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>نصب اپلیکیشن MOK</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => {
            const cat = CATEGORY_META[ev.category] || CATEGORY_META.event;
            return (
              <article
                key={ev.id}
                className="relative group rounded-2xl border border-[#D4AF37]/25 bg-white overflow-hidden shadow-xs hover:shadow-md transition flex flex-col"
              >
                <CardEditControls
                  onEdit={() => openEditor({ kind: 'event', id: ev.id })}
                  onToggleHide={() => onToggleHideEvent(ev.id)}
                  isHidden={ev.hidden}
                  onDelete={() => onDeleteEvent(ev.id)}
                />
                <div className="relative h-44 bg-[#0F2042] overflow-hidden">
                  <SafeImage
                    src={ev.coverImage}
                    alt={ev.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                    fallbackTitle={ev.title}
                  />
                  <div className="absolute bottom-3 right-3 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#0F2042] shadow-sm border border-[#D4AF37]/30">
                    {formatJalaliFromIso(ev.dateIso)}
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 text-[11px] font-semibold" style={{ color: cat.color }}>
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span>{cat.label}</span>
                  </div>
                  <h4 className="text-sm font-extrabold text-[#0F2042] leading-6">{ev.title}</h4>
                  <p className="text-xs text-[#4B5563] leading-6 line-clamp-2">
                    {ev.shortDescription}
                  </p>
                  <div className="mt-auto pt-2 border-t border-[#D4AF37]/15 space-y-1 text-[11px] text-[#5B6472]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#8A6D1B]" />
                      <span>
                        {toFaDigits(ev.startTime)}
                        {ev.endTime ? ` تا ${toFaDigits(ev.endTime)}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8A6D1B]" />
                      <span className="truncate">{ev.location}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailEvent(ev)}
                    className="mt-2 h-9 rounded-lg border border-[#D4AF37]/45 text-[#0F2042] hover:bg-[#0F2042] hover:text-[#E5C158] text-xs font-bold transition cursor-pointer"
                  >
                    جزئیات رویداد
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Event Details Modal — directs to MOK app (NO pre-registration!) */}
      {detailEvent && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-[#0B1530]/65 backdrop-blur-xs p-4"
          onClick={() => setDetailEvent(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#D4AF37]/40 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 sm:h-64 bg-[#0F2042]">
              <SafeImage
                src={detailEvent.coverImage}
                alt={detailEvent.title}
                className="w-full h-full object-cover"
                fallbackTitle={detailEvent.title}
              />
              <button
                type="button"
                onClick={() => setDetailEvent(null)}
                aria-label="بستن"
                className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/95 text-[#0F2042] inline-flex items-center justify-center shadow cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#8A6D1B]">
                  {CATEGORY_META[detailEvent.category]?.label || 'رویداد'}
                </div>
                <h3 className="text-xl font-extrabold text-[#0F2042]">{detailEvent.title}</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#F8F5EC] rounded-xl p-3.5 border border-[#D4AF37]/25">
                <div className="flex items-center gap-2 text-[#0F2042]">
                  <Calendar className="w-4 h-4 text-[#8A6D1B]" />
                  <span>{formatJalaliFromIso(detailEvent.dateIso)}</span>
                </div>
                <div className="flex items-center gap-2 text-[#0F2042]">
                  <Clock className="w-4 h-4 text-[#8A6D1B]" />
                  <span>
                    {toFaDigits(detailEvent.startTime)}
                    {detailEvent.endTime ? ` تا ${toFaDigits(detailEvent.endTime)}` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[#0F2042]">
                  <MapPin className="w-4 h-4 text-[#8A6D1B]" />
                  <span>{detailEvent.location}</span>
                </div>
              </div>
              <p className="text-sm leading-8 text-[#242936] whitespace-pre-line">
                {detailEvent.fullDescription || detailEvent.shortDescription}
              </p>
              {detailEvent.videoUrl && (
                <a
                  href={detailEvent.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#0F2042] hover:text-[#8A6D1B]"
                >
                  <Video className="w-4 h-4" />
                  <span>مشاهده ویدیو معرفی رویداد</span>
                </a>
              )}
              <div className="rounded-xl bg-[#0F2042] text-[#F8F5EC] p-5 border border-[#D4AF37]/35 space-y-3 text-center">
                <p className="text-xs sm:text-sm leading-7">
                  برای پیگیری این رویداد، اطلاع از شرایط حضور و مشارکت در آن، اپلیکیشن MOK را نصب کنید.
                </p>
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="h-11 px-6 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B1530] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition"
                >
                  <Download className="w-4 h-4" />
                  <span>ورود به دنیای MOK</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
