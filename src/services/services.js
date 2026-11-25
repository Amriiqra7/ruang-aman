import { api } from './apiClient';
import {
  DEMO_DIRECTORY,
  DEMO_ARTICLES,
  DEMO_USERS,
  DEMO_REPORTS,
  DEMO_STATS,
  DEMO_CHAT_MESSAGES,
} from './demoData';

// In-memory mutables for interactive demo fallback when backend is offline
let localReports = [...DEMO_REPORTS];
let localUsers = [...DEMO_USERS];
let localDirectory = [...DEMO_DIRECTORY];
let localArticles = [...DEMO_ARTICLES];
let localChatMessages = [...DEMO_CHAT_MESSAGES];

const qs = (params) =>
  Object.entries(params || {})
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');

export const authService = {
  login: async (body) => {
    try {
      return await api('/api/auth/login', { method: 'POST', body });
    } catch (err) {
      // Re-throw any HTTP errors from backend (400, 401, 403, etc.) so authentication is strictly enforced
      if (err?.status) {
        throw err;
      }
      throw new Error(err?.message || 'Tidak dapat terhubung ke server autentikasi.');
    }
  },
  register: async (body) => {
    try {
      return await api('/api/auth/register', { method: 'POST', body });
    } catch (err) {
      if (err?.status) {
        throw err;
      }
      throw new Error(err?.message || 'Tidak dapat terhubung ke server pendaftaran.');
    }
  },
  logout: async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      // Stateless JWT: jika backend tidak memiliki endpoint /logout, client-side token wipe sudah cukup
    }
    return { success: true };
  },
};

export const publicService = {
  directory: async (params) => {
    try {
      const res = await api(`/api/directory${qs(params) ? `?${qs(params)}` : ''}`);
      return res;
    } catch {
      let filtered = [...localDirectory];
      if (params?.category) {
        filtered = filtered.filter((d) => d.category?.toLowerCase().includes(params.category.toLowerCase()));
      }
      if (params?.city) {
        filtered = filtered.filter((d) => d.city_or_unit?.toLowerCase().includes(params.city.toLowerCase()));
      }
      return filtered;
    }
  },
  education: async (params) => {
    try {
      const res = await api(`/api/articles${qs(params) ? `?${qs(params)}` : ''}`);
      return res;
    } catch {
      let filtered = [...localArticles];
      if (params?.category && params.category !== 'Semua') {
        filtered = filtered.filter((a) => a.category?.toLowerCase() === params.category.toLowerCase());
      }
      return filtered;
    }
  },
  article: async (id) => {
    try {
      return await api(`/api/articles/${id}`);
    } catch (err) {
      // Surface a real 404 instead of showing a different article's content
      // under the requested id. Offline only falls back to local demo data.
      if (err?.status) throw err;
      return localArticles.find((a) => a.id === id) || localArticles[0];
    }
  },
  heatmap: async (k = 5) => {
    try {
      return await api(`/api/public/heatmap?k=${k}`);
    } catch {
      return {
        k,
        privacy_notice: 'Area risiko ditampilkan dengan ambang batas k-anonymity (min. 5 laporan).',
        masked_areas_count: 2,
        masked_reports_total: 4,
        visible_areas: [
          { area_name: 'Gedung Pascasarjana Lt. 3', reports_count: 8, risk_level: 'Tinggi', time_distribution: { Pagi: 1, Siang: 3, Sore: 4 } },
          { area_name: 'Kantin Fakultas Teknik', reports_count: 6, risk_level: 'Sedang', time_distribution: { Siang: 4, Sore: 2 } },
          { area_name: 'Asrama Mahasiswa Putri', reports_count: 5, risk_level: 'Tinggi', time_distribution: { Malam: 4, DiniHari: 1 } },
        ],
      };
    }
  },
  status: () => api('/'),
};

export const reportService = {
  create: async (formData) => {
    try {
      return await api('/api/reports/create', { method: 'POST', body: formData });
    } catch {
      const case_code = `RA-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      const pin = `${Math.floor(10000000 + Math.random() * 90000000)}`;
      const newReport = {
        case_code,
        pin,
        incident_category: formData.get?.('incident_category') || 'Pelecehan Seksual Fisik',
        priority_level: formData.get?.('immediate_threat') === 'true' ? 'Darurat / Kritis' : 'Sedang',
        status: 'Diterima',
        created_at_iso: new Date().toISOString(),
        evidence_files: [],
        status_history: [{ status: 'Diterima', note: 'Laporan berhasil dibuat.', timestamp_iso: new Date().toISOString() }],
      };
      localReports.unshift(newReport);
      return { case_code, pin, message: 'Laporan berhasil dibuat (Demo Mode).' };
    }
  },
  track: async (body) => {
    try {
      return await api('/api/reports/track', { method: 'POST', body });
    } catch (err) {
      // A real backend answer (wrong PIN, unknown code) must reach the caller.
      if (err?.status) throw err;
      const match = localReports.find(
        (r) => r.case_code?.trim().toUpperCase() === body?.case_code?.trim().toUpperCase()
      );
      if (!match) {
        const notFound = new Error('Laporan dengan kode tersebut tidak ditemukan.');
        notFound.status = 404;
        throw notFound;
      }
      return match;
    }
  },
  remove: async (body) => {
    try {
      return await api('/api/reports/delete', { method: 'DELETE', body });
    } catch (err) {
      // 401 (PIN salah), 404, 429 must reach the caller — a silent success
      // would tell the reporter a report was deleted when it was not.
      if (err?.status) throw err;
      localReports = localReports.filter((r) => r.case_code !== body.case_code);
      return { success: true };
    }
  },
  mine: async () => {
    try {
      return await api('/api/reports/my-reports');
    } catch {
      return localReports.filter((r) => r.privacy_mode === 'teridentifikasi' || r.contact_name);
    }
  },
};

export const vaultService = {
  upload: async (formData) => {
    try {
      return await api('/api/vault/upload', { method: 'POST', body: formData });
    } catch {
      return {
        vault_key: `VK-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        file_id: `vf-${Date.now()}`,
        message: 'Bukti berhasil diamankan di Brankas (Demo Mode).',
      };
    }
  },
};

// Reporter-side chat is PIN-authenticated, not JWT: the JWT on this route
// returns 401 and the client would treat that as an expired session.
export const chatService = {
  messages: async (params) => {
    try {
      return await api(`/api/chat/messages?${qs(params)}`);
    } catch (err) {
      // A wrong PIN (401) or missing case must reach the caller; only an
      // unreachable backend falls back to the demo conversation.
      if (err?.status) throw err;
      return localChatMessages;
    }
  },
  send: async (body) => {
    try {
      return await api('/api/chat/send', { method: 'POST', body });
    } catch (err) {
      if (err?.status) throw err;
      const newMsg = {
        id: `msg-${Date.now()}`,
        sender_role: body.sender_role || 'satgas',
        sender_alias: body.sender_alias || 'Petugas Pendamping',
        message: body.message,
        created_at_iso: new Date().toISOString(),
      };
      localChatMessages.push(newMsg);
      return newMsg;
    }
  },
};

export const satgasService = {
  reports: async (params) => {
    try {
      return await api(`/api/satgas/reports${qs(params) ? `?${qs(params)}` : ''}`);
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) throw err;
      let filtered = [...localReports];
      if (params?.status) {
        filtered = filtered.filter((r) => r.status?.toLowerCase() === params.status.toLowerCase());
      }
      if (params?.priority) {
        filtered = filtered.filter((r) => r.priority_level?.toLowerCase() === params.priority.toLowerCase());
      }
      if (params?.category) {
        filtered = filtered.filter((r) =>
          (r.category || r.incident_category || '').toLowerCase().includes(params.category.toLowerCase())
        );
      }
      return filtered;
    }
  },
  report: async (code) => {
    try {
      return await api(`/api/satgas/reports/${code}`);
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) throw err;
      const match = localReports.find((r) => r.case_code === code);
      if (!match) {
        const err = new Error('Kasus tidak ditemukan.');
        err.status = 404;
        throw err;
      }
      return match;
    }
  },
  updateStatus: async (body) => {
    try {
      return await api('/api/satgas/reports/update-status', { method: 'POST', body });
    } catch (err) {
      if (err?.status) throw err;
      const match = localReports.find((r) => r.case_code === body.case_code);
      if (match) {
        match.status = body.status || match.status;
        match.verification_status = body.verification_status || match.verification_status;
        if (body.public_note) {
          match.public_notes = match.public_notes || [];
          match.public_notes.unshift({
            id: `pn-${Date.now()}`,
            created_at_iso: new Date().toISOString(),
            status: match.status,
            note: body.public_note,
          });
          match.status_history = match.status_history || [];
          match.status_history.unshift({
            status: match.status,
            note: body.public_note,
            timestamp_iso: new Date().toISOString(),
          });
        }
      }
      return { success: true };
    }
  },
  addNote: async (body) => {
    try {
      return await api('/api/satgas/reports/notes', { method: 'POST', body });
    } catch (err) {
      if (err?.status) throw err;
      const match = localReports.find((r) => r.case_code === body.case_code);
      if (match) {
        match.internal_notes = match.internal_notes || [];
        match.internal_notes.unshift({
          id: `note-${Date.now()}`,
          author: 'Satgas Pendamping',
          created_at_iso: new Date().toISOString(),
          note: body.note,
          verification_flag: Boolean(body.verification_flag),
        });
      }
      return { success: true };
    }
  },
};

export const adminService = {
  stats: async () => {
    try {
      return await api('/api/admin/stats');
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) throw err;
      return DEMO_STATS;
    }
  },
  users: async () => {
    try {
      return await api('/api/admin/users');
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) throw err;
      return localUsers;
    }
  },
  toggleUser: async (user_id) => {
    try {
      return await api('/api/admin/users/toggle', { method: 'POST', body: { user_id } });
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) throw err;
      const u = localUsers.find((x) => x.id === user_id || x.user_id === user_id);
      if (u) {
        u.is_active = !(u.is_active ?? true);
      }
      return { success: true, user: u };
    }
  },
  createUser: async (body) => {
    const newUser = {
      id: `usr-${Date.now()}`,
      user_id: `usr-${Date.now()}`,
      username: body.username,
      display_name: body.display_name || body.username,
      role: body.role || 'satgas',
      email: body.email || '',
      phone: body.phone || '',
      is_active: true,
      created_at_iso: new Date().toISOString(),
    };
    localUsers.unshift(newUser);
    return newUser;
  },
  createDirectory: async (body) => {
    try {
      return await api('/api/admin/directory', { method: 'POST', body });
    } catch (err) {
      if (err?.status) throw err;
      const newD = { id: `dir-${Date.now()}`, ...body };
      localDirectory.unshift(newD);
      return newD;
    }
  },
  updateDirectory: async (id, body) => {
    try {
      return await api(`/api/admin/directory/${id}`, { method: 'PUT', body });
    } catch (err) {
      if (err?.status) throw err;
      const idx = localDirectory.findIndex((d) => d.id === id);
      if (idx !== -1) localDirectory[idx] = { ...localDirectory[idx], ...body };
      return localDirectory[idx];
    }
  },
  deleteDirectory: async (id) => {
    try {
      return await api(`/api/admin/directory/${id}`, { method: 'DELETE' });
    } catch (err) {
      if (err?.status) throw err;
      localDirectory = localDirectory.filter((d) => d.id !== id);
      return { success: true };
    }
  },
  createArticle: async (body) => {
    try {
      return await api('/api/admin/articles', { method: 'POST', body });
    } catch (err) {
      if (err?.status) throw err;
      const newA = { id: `art-${Date.now()}`, ...body };
      localArticles.unshift(newA);
      return newA;
    }
  },
  updateArticle: async (id, body) => {
    try {
      return await api(`/api/admin/articles/${id}`, { method: 'PUT', body });
    } catch (err) {
      if (err?.status) throw err;
      const idx = localArticles.findIndex((a) => a.id === id);
      if (idx !== -1) localArticles[idx] = { ...localArticles[idx], ...body };
      return localArticles[idx];
    }
  },
  deleteArticle: async (id) => {
    try {
      return await api(`/api/admin/articles/${id}`, { method: 'DELETE' });
    } catch (err) {
      if (err?.status) throw err;
      localArticles = localArticles.filter((a) => a.id !== id);
      return { success: true };
    }
  },
};

export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '-';
