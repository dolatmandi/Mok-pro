import type {
  AdminDashboardPayload,
  AdminRole,
  CmsState,
  PublicSitePayload,
} from '../types/cms';

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null) {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (inMemoryToken) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Public
  getPublicSite: () => requestJson<PublicSitePayload>('/api/public/site'),
  recordVisit: (path: string) =>
    fetch('/api/public/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path }),
    }).catch(() => undefined),
  submitContact: (payload: { name: string; email: string; subject: string; message: string }) =>
    requestJson<{ ok: boolean }>('/api/public/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  subscribeNewsletter: (payload: { email: string; locale: 'fa' | 'en' }) =>
    requestJson<{ ok: boolean; alreadySubscribed?: boolean }>('/api/public/newsletter', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  joinNetwork: (payload: {
    name: string;
    email: string;
    phone: string;
    role: string;
    specialty: string;
    city: string;
    bio: string;
  }) =>
    requestJson<{ ok: boolean; id: string }>('/api/public/network/join', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  registerOrganization: (payload: {
    orgName: string;
    category: string;
    city: string;
    contactName: string;
    email: string;
    phone: string;
    website?: string;
    description: string;
  }) =>
    requestJson<{ ok: boolean; id: string }>('/api/public/organizations/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  registerEvent: (payload: {
    eventId: string;
    eventTitle: string;
    name: string;
    email: string;
    phone: string;
    guests: number;
  }) =>
    requestJson<{ ok: boolean; id: string }>('/api/public/events/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitFeedback: (payload: { name: string; phone: string; message: string; website?: string }) =>
    requestJson<{ ok: boolean }>('/api/public/feedback', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitFaqQuestion: (payload: { name: string; contact: string; question: string; website?: string }) =>
    requestJson<{ ok: boolean }>('/api/public/faq-submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  trackVideoView: (videoId: string) =>
    fetch(`/api/public/video/${encodeURIComponent(videoId)}/view`, {
      method: 'POST',
    })
      .then((r) => r.json())
      .catch(() => null),

  // Auth
  getAuthStatus: () =>
    requestJson<{ setupRequired: boolean; envPasscodeActive: boolean; defaultEmailHint: string }>(
      '/api/auth/status'
    ),
  setupAdmin: (payload: { name: string; email: string; password: string }) =>
    requestJson<{
      token: string;
      user: { id: string; email: string; name: string; role: AdminRole; totpEnabled?: boolean };
    }>('/api/auth/setup', { method: 'POST', body: JSON.stringify(payload) }),
  login: async (payload: { email?: string; password: string; totpCode?: string }) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`) as Error & {
        requiresTotp?: boolean;
      };
      if (data.requiresTotp) err.requiresTotp = true;
      throw err;
    }
    return data as {
      token: string;
      user: { id: string; email: string; name: string; role: AdminRole; totpEnabled?: boolean };
    };
  },
  logout: () => requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  me: () =>
    requestJson<{
      user: { userId: string; email: string; name: string; role: AdminRole; totpEnabled?: boolean };
    }>('/api/auth/me'),
  setupTotp: () =>
    requestJson<{ secret: string; otpAuthUri: string }>('/api/auth/totp/setup', {
      method: 'POST',
    }),
  enableTotp: (code: string) =>
    requestJson<{ ok: boolean; recoveryCodes: string[] }>('/api/auth/totp/enable', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),
  disableTotp: (code: string) =>
    requestJson<{ ok: boolean }>('/api/auth/totp/disable', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  // Admin CMS
  getAdminState: () => requestJson<AdminDashboardPayload>('/api/admin/state'),
  saveDraft: (draft: CmsState, note?: string) =>
    requestJson<AdminDashboardPayload>('/api/admin/draft', {
      method: 'PUT',
      body: JSON.stringify({ draft, note }),
    }),
  publish: (label?: string) =>
    requestJson<AdminDashboardPayload>('/api/admin/publish', {
      method: 'POST',
      body: JSON.stringify({ label }),
    }),
  inlinePublish: (draft: CmsState, label?: string) =>
    requestJson<AdminDashboardPayload>('/api/admin/inline/publish', {
      method: 'POST',
      body: JSON.stringify({ draft, label }),
    }),
  moderateFeedback: (
    id: string,
    payload: { status?: 'pending' | 'approved' | 'rejected'; name?: string; message?: string }
  ) =>
    requestJson<AdminDashboardPayload>(`/api/admin/feedback/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteFeedback: (id: string) =>
    requestJson<AdminDashboardPayload>(`/api/admin/feedback/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  moderateFaqSubmission: (
    id: string,
    payload: {
      status: 'pending' | 'approved' | 'rejected';
      question?: string;
      answer?: string;
      category?: string;
    }
  ) =>
    requestJson<AdminDashboardPayload>(`/api/admin/faq-submissions/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteFaqSubmission: (id: string) =>
    requestJson<AdminDashboardPayload>(`/api/admin/faq-submissions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  rollback: (snapshotId: string) =>
    requestJson<AdminDashboardPayload>(`/api/admin/rollback/${encodeURIComponent(snapshotId)}`, {
      method: 'POST',
    }),

  // AI Assistant (proposal-only)
  aiAssist: (payload: {
    task: string;
    prompt: string;
    context?: string;
    locale: 'fa' | 'en';
  }) =>
    requestJson<{ result: string }>('/api/admin/ai/assist', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Media
  uploadMedia: (files: File[], folder: string) => {
    const fd = new FormData();
    fd.append('folder', folder);
    for (const file of files) fd.append('files', file);
    return requestJson<
      AdminDashboardPayload & {
        added: unknown[];
        duplicates?: { originalName: string; duplicateOf: string }[];
      }
    >('/api/admin/media', {
      method: 'POST',
      body: fd,
    });
  },
  replaceMedia: (id: string, file: File, syncPublished = true) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('syncPublished', String(syncPublished));
    return requestJson<
      AdminDashboardPayload & {
        replaced: { id: string; url: string; originalName: string; version?: number };
        oldUrl: string;
        newUrl: string;
        replacedCount: number;
        syncedPublished: boolean;
      }
    >(`/api/admin/media/${encodeURIComponent(id)}/replace`, {
      method: 'POST',
      body: fd,
    });
  },
  directReplaceImage: (params: {
    file: File;
    folder?: string;
    oldUrl?: string;
    replaceAllRefs?: boolean;
    syncPublished?: boolean;
    altFa?: string;
    altEn?: string;
  }) => {
    const fd = new FormData();
    fd.append('file', params.file);
    fd.append('folder', params.folder || 'general');
    if (params.oldUrl) fd.append('oldUrl', params.oldUrl);
    fd.append('replaceAllRefs', String(Boolean(params.replaceAllRefs)));
    fd.append('syncPublished', String(params.syncPublished !== false));
    if (params.altFa) fd.append('altFa', params.altFa);
    if (params.altEn) fd.append('altEn', params.altEn);
    return requestJson<
      AdminDashboardPayload & {
        item: { id: string; url: string; originalName: string };
        url: string;
        oldUrl: string;
        replacedCount: number;
        syncedPublished: boolean;
      }
    >('/api/admin/media/direct-upload-replace', {
      method: 'POST',
      body: fd,
    });
  },
  deleteMedia: (id: string) =>
    requestJson<AdminDashboardPayload & { keptFileForLiveSite?: boolean }>(
      `/api/admin/media/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      }
    ),

  // Video
  uploadVideo: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return requestJson<{ videoUrl: string; filename: string; size: number; originalName: string }>(
      '/api/admin/videos/upload',
      { method: 'POST', body: fd }
    );
  },

  // APK
  uploadApk: (params: {
    file: File;
    version: string;
    versionCode: number;
    minAndroid: string;
    notesFa: string;
    notesEn: string;
    status: 'draft' | 'published';
    isRecommended: boolean;
    replaceId?: string;
  }) => {
    const fd = new FormData();
    fd.append('file', params.file);
    fd.append('version', params.version);
    fd.append('versionCode', String(params.versionCode));
    fd.append('minAndroid', params.minAndroid);
    fd.append('notesFa', params.notesFa);
    fd.append('notesEn', params.notesEn);
    fd.append('status', params.status);
    fd.append('isRecommended', String(params.isRecommended));
    if (params.replaceId) fd.append('replaceId', params.replaceId);
    return requestJson<AdminDashboardPayload>('/api/admin/apks/upload', {
      method: 'POST',
      body: fd,
    });
  },
  deleteApk: (id: string) =>
    requestJson<AdminDashboardPayload>(`/api/admin/apks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Users
  createUser: (payload: { name: string; email: string; password: string; role: AdminRole }) =>
    requestJson<AdminDashboardPayload>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteUser: (id: string) =>
    requestJson<AdminDashboardPayload>(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Contacts & Newsletter
  markContactRead: (id: string, read: boolean) =>
    requestJson<AdminDashboardPayload>(`/api/admin/contacts/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ read }),
    }),
  deleteContact: (id: string) =>
    requestJson<AdminDashboardPayload>(`/api/admin/contacts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  deleteSubscriber: (id: string) =>
    requestJson<AdminDashboardPayload>(`/api/admin/newsletter/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Backups
  createBackup: (label?: string) =>
    requestJson<AdminDashboardPayload>('/api/admin/backups', {
      method: 'POST',
      body: JSON.stringify({ label }),
    }),
  restoreBackup: (id: string) =>
    requestJson<AdminDashboardPayload>(`/api/admin/backups/${encodeURIComponent(id)}/restore`, {
      method: 'POST',
    }),
  downloadBackupBlob: async (id: string) => {
    const headers = new Headers();
    if (inMemoryToken) headers.set('Authorization', `Bearer ${inMemoryToken}`);
    const res = await fetch(`/api/admin/backups/${encodeURIComponent(id)}/download`, { headers });
    if (!res.ok) throw new Error('Failed to download backup');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mok-backup-${id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
