import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Monitor,
  Pencil,
  Plus,
  Rocket,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { useInlineCms } from './InlineCmsContext';
import { toFaDigits } from '../../lib/jalali';

interface InlineAdminBarProps {
  onOpenDashboard: () => void;
}

export function InlineAdminBar({ onOpenDashboard }: InlineAdminBarProps) {
  const {
    adminUser,
    canEdit,
    editMode,
    setEditMode,
    previewDevice,
    setPreviewDevice,
    hasPendingChanges,
    saving,
    publishNow,
    undoLast,
    canUndo,
    pendingCount,
    statusMessage,
    clearStatus,
    onAdminLogout,
  } = useInlineCms();

  if (!adminUser || !canEdit) return null;
  const totalPending = pendingCount.feedback + pendingCount.faqs;

  return (
    <>
      <div
        className="sticky top-0 z-50 bg-[#0B1530] text-[#F8F5EC] border-b border-[#D4AF37]/40 px-3 sm:px-5 py-2 shadow-lg"
        role="region"
        aria-label="نوار ویرایش مستقیم مدیر"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#E5C158] shrink-0">
              <Pencil className="w-3.5 h-3.5" />
              <span>{editMode ? 'حالت ویرایش فعال' : 'پیش‌نمایش بازدیدکننده'}</span>
            </span>
            <span className="hidden md:inline text-[#F8F5EC]/60 truncate">
              ({adminUser.name || adminUser.email})
            </span>
            {hasPendingChanges && (
              <span className="px-2 py-0.5 rounded bg-[#D4AF37]/20 text-[#E5C158] border border-[#D4AF37]/40 text-[11px] font-medium shrink-0">
                تغییرات منتشرنشده
              </span>
            )}
            {totalPending > 0 && (
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/35 text-[11px] shrink-0">
                {toFaDigits(totalPending)} در انتظار بررسی
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setEditMode(!editMode)}
              className={`h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 transition cursor-pointer border ${
                editMode
                  ? 'bg-[#D4AF37]/20 border-[#D4AF37]/50 text-[#E5C158]'
                  : 'bg-white/10 border-white/15 text-[#F8F5EC]'
              }`}
            >
              {editMode ? <Eye className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{editMode ? 'پیش‌نمایش' : 'ویرایش'}</span>
            </button>

            <div className="hidden md:flex items-center rounded-md border border-white/15 overflow-hidden">
              {([
                { id: 'desktop', Icon: Monitor, label: 'دسکتاپ' },
                { id: 'tablet', Icon: Tablet, label: 'تبلت' },
                { id: 'mobile', Icon: Smartphone, label: 'موبایل' },
              ] as const).map(({ id, Icon, label }) => (
                <button
                  key={id}
                  type="button"
                  title={label}
                  onClick={() => setPreviewDevice(id)}
                  className={`h-8 w-8 inline-flex items-center justify-center cursor-pointer transition ${
                    previewDevice === id ? 'bg-[#D4AF37] text-[#0B1530]' : 'text-[#F8F5EC]/70 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>

            {canUndo && (
              <button
                type="button"
                onClick={undoLast}
                title="بازگردانی آخرین تغییر"
                className="h-8 px-2 rounded-md border border-white/15 text-[#F8F5EC]/85 hover:bg-white/10 inline-flex items-center gap-1 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => publishNow()}
              disabled={saving}
              className="h-8 px-3 rounded-md bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B1530] font-bold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{saving ? 'در حال انتشار...' : 'انتشار'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenDashboard}
              className="h-8 px-2.5 rounded-md border border-white/20 text-[#F8F5EC] hover:bg-white/10 inline-flex items-center gap-1 cursor-pointer"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">پنل کامل</span>
            </button>

            <button
              type="button"
              onClick={onAdminLogout}
              title="خروج از حساب مدیریت"
              className="h-8 px-2 rounded-md border border-red-400/35 text-red-200 hover:bg-red-500/20 inline-flex items-center cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`fixed bottom-5 left-5 z-50 max-w-sm rounded-xl px-4 py-3 shadow-2xl border flex items-center gap-2.5 text-xs font-medium ${
            statusMessage.isError
              ? 'bg-[#7F1D1D] text-white border-red-300/40'
              : 'bg-[#0F2042] text-[#F8F5EC] border-[#D4AF37]/60'
          }`}
          role="status"
        >
          <Check className="w-4 h-4 text-[#E5C158] shrink-0" />
          <span className="leading-5">{statusMessage.text}</span>
          <button
            type="button"
            onClick={clearStatus}
            className="text-white/70 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );
}

interface SectionEditControlsProps {
  sectionKey: string;
  sectionLabel: string;
  onEditHeader?: () => void;
  onAdd?: () => void;
  addLabel?: string;
  onToggleHide?: () => void;
  isHidden?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  extraButtons?: React.ReactNode;
}

export function SectionEditControls({
  sectionLabel,
  onEditHeader,
  onAdd,
  addLabel = 'افزودن آیتم',
  onToggleHide,
  isHidden,
  onMoveUp,
  onMoveDown,
  extraButtons,
}: SectionEditControlsProps) {
  const { editMode } = useInlineCms();
  if (!editMode) return null;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[#D4AF37] bg-[#FFFDF7] px-3 py-2 text-[11px] text-[#0F2042] shadow-sm">
      <div className="flex items-center gap-2 font-bold">
        <Pencil className="w-3.5 h-3.5 text-[#8A6D1B]" />
        <span>ویرایش بخش: {sectionLabel}</span>
        {isHidden && (
          <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px]">
            مخفی برای بازدیدکنندگان
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5 flex-wrap">
        {onMoveUp && (
          <button
            type="button"
            onClick={onMoveUp}
            title="انتقال بخش به بالا"
            className="h-7 w-7 inline-flex items-center justify-center rounded border border-[#D4AF37]/40 bg-white hover:bg-[#F8F5EC] cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        )}
        {onMoveDown && (
          <button
            type="button"
            onClick={onMoveDown}
            title="انتقال بخش به پایین"
            className="h-7 w-7 inline-flex items-center justify-center rounded border border-[#D4AF37]/40 bg-white hover:bg-[#F8F5EC] cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        )}
        {onEditHeader && (
          <button
            type="button"
            onClick={onEditHeader}
            className="h-7 px-2.5 inline-flex items-center gap-1 rounded border border-[#D4AF37]/40 bg-white hover:bg-[#F8F5EC] font-medium cursor-pointer"
          >
            <Pencil className="w-3 h-3 text-[#8A6D1B]" />
            <span>ویرایش عنوان</span>
          </button>
        )}
        {onAdd && (
          <button
            type="button"
            onClick={onAdd}
            className="h-7 px-2.5 inline-flex items-center gap-1 rounded bg-[#0F2042] text-[#E5C158] hover:bg-[#152B52] font-medium cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>{addLabel}</span>
          </button>
        )}
        {onToggleHide && (
          <button
            type="button"
            onClick={onToggleHide}
            title={isHidden ? 'نمایش بخش' : 'مخفی کردن بخش'}
            className="h-7 px-2 inline-flex items-center gap-1 rounded border border-[#D4AF37]/40 bg-white hover:bg-[#F8F5EC] cursor-pointer"
          >
            {isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{isHidden ? 'نمایش' : 'مخفی'}</span>
          </button>
        )}
        {extraButtons}
      </div>
    </div>
  );
}

interface CardEditControlsProps {
  onEdit: () => void;
  onDelete?: () => void;
  onToggleHide?: () => void;
  isHidden?: boolean;
  onImage?: () => void;
  onMovePrev?: () => void;
  onMoveNext?: () => void;
  compact?: boolean;
}

export function CardEditControls({
  onEdit,
  onDelete,
  onToggleHide,
  isHidden,
  onImage,
  onMovePrev,
  onMoveNext,
  compact = false,
}: CardEditControlsProps) {
  const { editMode } = useInlineCms();
  const [confirming, setConfirming] = React.useState(false);
  if (!editMode) return null;

  return (
    <div
      className={`absolute top-2 left-2 z-20 flex items-center gap-1 rounded-lg bg-[#0B1530]/92 backdrop-blur-sm border border-[#D4AF37]/50 p-1 shadow-md ${
        compact ? 'scale-90 origin-top-left' : ''
      }`}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={onEdit}
        title="ویرایش"
        className="w-6 h-6 inline-flex items-center justify-center rounded text-[#E5C158] hover:bg-white/15 cursor-pointer"
      >
        <Pencil className="w-3 h-3" />
      </button>
      {onImage && (
        <button
          type="button"
          onClick={onImage}
          title="تعویض تصویر"
          className="w-6 h-6 inline-flex items-center justify-center rounded text-white hover:bg-white/15 cursor-pointer"
        >
          <ImageIcon className="w-3 h-3" />
        </button>
      )}
      {onToggleHide && (
        <button
          type="button"
          onClick={onToggleHide}
          title={isHidden ? 'نمایش' : 'مخفی'}
          className="w-6 h-6 inline-flex items-center justify-center rounded text-white hover:bg-white/15 cursor-pointer"
        >
          {isHidden ? <EyeOff className="w-3 h-3 text-amber-300" /> : <Eye className="w-3 h-3" />}
        </button>
      )}
      {onMovePrev && (
        <button
          type="button"
          onClick={onMovePrev}
          title="جابه‌جایی به قبل"
          className="w-6 h-6 inline-flex items-center justify-center rounded text-white/80 hover:bg-white/15 cursor-pointer"
        >
          <ArrowUp className="w-3 h-3" />
        </button>
      )}
      {onMoveNext && (
        <button
          type="button"
          onClick={onMoveNext}
          title="جابه‌جایی به بعد"
          className="w-6 h-6 inline-flex items-center justify-center rounded text-white/80 hover:bg-white/15 cursor-pointer"
        >
          <ArrowDown className="w-3 h-3" />
        </button>
      )}
      {onDelete &&
        (confirming ? (
          <button
            type="button"
            onClick={() => {
              setConfirming(false);
              onDelete();
            }}
            className="px-1.5 h-6 rounded bg-red-600 text-white text-[10px] font-bold cursor-pointer"
          >
            حذف؟
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            title="حذف"
            className="w-6 h-6 inline-flex items-center justify-center rounded text-red-300 hover:bg-red-500/20 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        ))}
    </div>
  );
}
