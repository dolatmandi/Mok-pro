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

  // Auth
  getAuthStatus: () =>
    requestJson<{ setupRequired: boolean; envPasscodeActive: boolean; defaultEmailHint: string }>(
      '/api/auth/status'
    ),
  setupAdmin: (payload: { name: string; email: string; password: string }) =>
    requestJson<{ token: string; user: { id: string; email: string; name: string; role: AdminRole } }>(
      '/api/auth/setup',
      { method: 'POST', body: JSON.stringify(payload) }
    ),
  login: (payload: { email?: string; password: string }) =>
    requestJson<{ token: string; user: { id: string; email: string; name: string; role: AdminRole } }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify(payload) }
    ),
  logout: () => requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  me: () =>
    requestJson<{ user: { userId: string; email: string; name: string; role: AdminRole } }>('/api/auth/me'),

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
  rollback: (snapshotId: string) =>
    requestJson<AdminDashboardPayload>(`/api/admin/rollback/${encodeURIComponent(snapshotId)}`, {
      method: 'POST',
    }),

  // Media
  uploadMedia: (files: File[], folder: string) => {
    const fd = new FormData();
    fd.append('folder', folder);
    for (const file of files) fd.append('files', file);
    return requestJson<AdminDashboardPayload & { added: unknown[] }>('/api/admin/media', {
      method: 'POST',
      body: fd,
    });
  },
  replaceMedia: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return requestJson<AdminDashboardPayload>(`/api/admin/media/${encodeURIComponent(id)}/replace`, {
      method: 'POST',
      body: fd,
    });
  },
  deleteMedia: (id: string) =>
    requestJson<AdminDashboardPayload>(`/api/admin/media/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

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

  // Contacts
  markContactRead: (id: string, read: boolean) =>
    requestJson<AdminDashboardPayload>(`/api/admin/contacts/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ read }),
    }),
  deleteContact: (id: string) =>
    requestJson<AdminDashboardPayload>(`/api/admin/contacts/${encodeURIComponent(id)}`, {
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
