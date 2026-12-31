import React, { createContext, useCallback, useContext, useState } from 'react';
import type {
  AdminRole,
  CmsState,
  CommunityFeedbackItem,
  FaqSubmissionItem,
} from '../../types/cms';
import { api } from '../../lib/api';

export type InlineEditorTarget =
  | { kind: 'section_meta'; sectionKey: string; label: string }
  | { kind: 'hero'; label: string }
  | { kind: 'branding'; label: string }
  | { kind: 'announcement'; id: string | 'new' }
  | {
      kind: 'ecosystem_item';
      collection:
        | 'exhibitions'
        | 'groupPerformances'
        | 'organizationCategories'
        | 'projects'
        | 'activities'
        | 'musicHouses'
        | 'musicClubs';
      collectionLabel: string;
      id: string | 'new';
    }
  | { kind: 'venue'; id: string | 'new' }
  | { kind: 'event'; id: string | 'new'; defaultDateIso?: string }
  | { kind: 'calendar_day'; dateIso: string }
  | { kind: 'artist'; id: string | 'new' }
  | { kind: 'video'; id: string | 'new' }
  | { kind: 'news'; id: string | 'new' }
  | { kind: 'faq'; id: string | 'new' }
  | { kind: 'footer' }
  | { kind: 'feedback_moderation' }
  | { kind: 'faq_moderation' };

export interface InlineAdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  totpEnabled?: boolean;
}

interface InlineCmsContextValue {
  adminUser: InlineAdminUser | null;
  canEdit: boolean;
  editMode: boolean;
  setEditMode: (next: boolean) => void;
  previewDevice: 'desktop' | 'tablet' | 'mobile';
  setPreviewDevice: (next: 'desktop' | 'tablet' | 'mobile') => void;
  activeEditor: InlineEditorTarget | null;
  openEditor: (target: InlineEditorTarget) => void;
  closeEditor: () => void;
  pendingCount: { feedback: number; faqs: number };
  communityFeedback: CommunityFeedbackItem[];
  faqSubmissions: FaqSubmissionItem[];
  refreshModeration: () => Promise<void>;
  hasPendingChanges: boolean;
  saving: boolean;
  statusMessage: { text: string; isError?: boolean } | null;
  clearStatus: () => void;
  updateStateLocal: (updater: (prev: CmsState) => CmsState, markDirty?: boolean) => void;
  publishNow: (overrideState?: CmsState, label?: string) => Promise<boolean>;
  undoLast: () => void;
  canUndo: boolean;
  onAdminLoginOpen: () => void;
  onAdminLogout: () => void;
}

const InlineCmsContext = createContext<InlineCmsContextValue | null>(null);

export function useInlineCms(): InlineCmsContextValue {
  const ctx = useContext(InlineCmsContext);
  if (!ctx) {
    throw new Error('useInlineCms must be used inside InlineCmsProvider');
  }
  return ctx;
}

interface InlineCmsProviderProps {
  adminUser: InlineAdminUser | null;
  workingState: CmsState | null;
  setWorkingState: (next: CmsState) => void;
  onPublishedRefresh: () => Promise<void>;
  onAdminLoginOpen: () => void;
  onAdminLogout: () => void;
  children: React.ReactNode;
}

export function InlineCmsProvider({
  adminUser,
  workingState,
  setWorkingState,
  onPublishedRefresh,
  onAdminLoginOpen,
  onAdminLogout,
  children,
}: InlineCmsProviderProps) {
  const canEdit = Boolean(
    adminUser && (adminUser.role === 'super_admin' || adminUser.role === 'editor')
  );
  const [editMode, setEditMode] = useState(true);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeEditor, setActiveEditor] = useState<InlineEditorTarget | null>(null);
  const [communityFeedback, setCommunityFeedback] = useState<CommunityFeedbackItem[]>([]);
  const [faqSubmissions, setFaqSubmissions] = useState<FaqSubmissionItem[]>([]);
  const [historyStack, setHistoryStack] = useState<CmsState[]>([]);
  const [hasPendingChanges, setHasPendingChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(
    null
  );

  const showToast = useCallback((text: string, isError = false) => {
    setStatusMessage({ text, isError });
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr?.text === text ? null : curr));
    }, 3600);
  }, []);

  const refreshModeration = useCallback(async () => {
    if (!adminUser) return;
    try {
      const payload = await api.getAdminState();
      setCommunityFeedback(payload.communityFeedback || []);
      setFaqSubmissions(payload.faqSubmissions || []);
    } catch {
      // ignore if session expired
    }
  }, [adminUser]);

  React.useEffect(() => {
    if (adminUser) {
      refreshModeration();
    } else {
      setCommunityFeedback([]);
      setFaqSubmissions([]);
      setActiveEditor(null);
      setHasPendingChanges(false);
      setHistoryStack([]);
    }
  }, [adminUser, refreshModeration]);

  const updateStateLocal = useCallback(
    (updater: (prev: CmsState) => CmsState, markDirty = true) => {
      if (!workingState) return;
      const cloned = structuredClone(workingState);
      setHistoryStack((h) => [...h.slice(-14), cloned]);
      const next = updater(structuredClone(workingState));
      setWorkingState(next);
      if (markDirty) setHasPendingChanges(true);
    },
    [workingState, setWorkingState]
  );

  const publishNow = useCallback(
    async (overrideState?: CmsState, label?: string): Promise<boolean> => {
      const target = overrideState || workingState;
      if (!target || !canEdit) return false;
      setSaving(true);
      try {
        const res = await api.inlinePublish(target, label || 'انتشار مستقیم از ویرایشگر سایت');
        setWorkingState(res.published);
        setCommunityFeedback(res.communityFeedback || []);
        setFaqSubmissions(res.faqSubmissions || []);
        setHasPendingChanges(false);
        await onPublishedRefresh();
        showToast('تغییرات با موفقیت منتشر و در پایگاه داده ذخیره شد.');
        return true;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'خطا در انتشار تغییرات', true);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [workingState, canEdit, setWorkingState, onPublishedRefresh, showToast]
  );

  const undoLast = useCallback(() => {
    setHistoryStack((stack) => {
      if (stack.length === 0) return stack;
      const prev = stack[stack.length - 1];
      setWorkingState(prev);
      setHasPendingChanges(true);
      return stack.slice(0, -1);
    });
  }, [setWorkingState]);

  const pendingCount = {
    feedback: communityFeedback.filter((f) => f.status === 'pending').length,
    faqs: faqSubmissions.filter((f) => f.status === 'pending').length,
  };

  return (
    <InlineCmsContext.Provider
      value={{
        adminUser,
        canEdit,
        editMode: canEdit && editMode,
        setEditMode,
        previewDevice,
        setPreviewDevice,
        activeEditor,
        openEditor: (target) => setActiveEditor(target),
        closeEditor: () => setActiveEditor(null),
        pendingCount,
        communityFeedback,
        faqSubmissions,
        refreshModeration,
        hasPendingChanges,
        saving,
        statusMessage,
        clearStatus: () => setStatusMessage(null),
        updateStateLocal,
        publishNow,
        undoLast,
        canUndo: historyStack.length > 0,
        onAdminLoginOpen,
        onAdminLogout,
      }}
    >
      {children}
    </InlineCmsContext.Provider>
  );
}
