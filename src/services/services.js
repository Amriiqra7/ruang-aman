import { api, getApiBaseUrl, getToken } from "./apiClient";
import {
  DEMO_DIRECTORY,
  DEMO_ARTICLES,
  DEMO_USERS,
  DEMO_REPORTS,
  DEMO_STATS,
  DEMO_CHAT_MESSAGES,
  DEMO_UNIVERSITIES,
  DEMO_UNIVERSITY_APPLICATIONS,
  DEMO_LOCATIONS,
} from "./demoData";

let localReports = [...DEMO_REPORTS];
let localUsers = [...DEMO_USERS];
let localDirectory = [...DEMO_DIRECTORY];
let localArticles = [...DEMO_ARTICLES];
let localChatMessages = [...DEMO_CHAT_MESSAGES];
let localUniversities = [...DEMO_UNIVERSITIES];
let localApplications = [...DEMO_UNIVERSITY_APPLICATIONS];
let localLocations = [...DEMO_LOCATIONS];

export function listRows(res) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

export function listMeta(res) {
  if (Array.isArray(res)) {
    return {
      page: 1,
      limit: res.length || 20,
      totalItems: res.length,
      totalPages: 1,
    };
  }
  return {
    page: Number(res?.page) || 1,
    limit: Number(res?.limit) || 20,
    totalItems: Number(res?.total_items) ?? listRows(res).length,
    totalPages: Number(res?.total_pages) || 1,
  };
}

const qs = (params) =>
  Object.entries(params || {})
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join("&");

const DEMO_HEATMAP = (k) => ({
  success: true,
  data: {
    k_anonymity_threshold: k,
    total_reports: 19,
    privacy_notice:
      "Sesuai prinsip privasi k-anonymity, hanya area kampus dengan laporan yang cukup yang ditampilkan secara agregat.",
    masked_areas_count: 2,
    masked_reports_total: 4,
    visible_areas: [
      {
        location_id: "loc_demo_1",
        campus_area: "Gedung Pascasarjana Lt. 3",
        report_count: 8,
        meets_k_anonymity: true,
        risk_level: "Tinggi",
        time_distribution: { Pagi: 1, Siang: 3, Sore: 4 },
        latitude: -6.8915,
        longitude: 107.6107,
        lat_offset: 0.0012,
        lng_offset: -0.0008,
      },
      {
        location_id: "loc_demo_2",
        campus_area: "Kantin Fakultas Teknik",
        report_count: 6,
        meets_k_anonymity: true,
        risk_level: "Sedang",
        time_distribution: { Siang: 4, Sore: 2 },
        latitude: -6.8932,
        longitude: 107.6155,
      },
      {
        location_id: "loc_demo_3",
        campus_area: "Asrama Mahasiswa Putri",
        report_count: 5,
        meets_k_anonymity: true,
        risk_level: "Tinggi",
        time_distribution: { Malam: 4, DiniHari: 1 },
        latitude: -6.8971,
        longitude: 107.6089,
      },
    ],
  },
});

const requestHeatmap = async (path, { k = 5, university_id } = {}) => {
  const q = qs({ k, university_id });
  try {
    return await api(`${path}${q ? `?${q}` : ""}`);
  } catch (err) {
    if (err?.status) throw err;
    return DEMO_HEATMAP(k);
  }
};

const toObject = (body) => {
  if (!(body instanceof FormData)) return body || {};
  const out = {};
  body.forEach((v, k) => {
    if (typeof v === "string") out[k] = v;
  });
  return out;
};

export const authService = {
  login: async (body) => {
    try {
      return await api("/api/auth/login", { method: "POST", body });
    } catch (err) {
      if (err?.status) {
        throw err;
      }
      throw new Error(
        err?.message || "Tidak dapat terhubung ke server autentikasi.",
      );
    }
  },
  register: async (body) => {
    try {
      return await api("/api/auth/register", { method: "POST", body });
    } catch (err) {
      if (err?.status) {
        throw err;
      }
      throw new Error(
        err?.message || "Tidak dapat terhubung ke server pendaftaran.",
      );
    }
  },
  sendVerification: (username) =>
    api("/api/auth/verification/send", { method: "POST", body: { username } }),
  verifyEmail: (token) =>
    api(`/api/auth/verify-email?token=${encodeURIComponent(token)}`),
  logout: async () => {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch {
    }
    return { success: true };
  },
  updateUniversity: async (university_id) => {
    try {
      return await api("/api/auth/university", {
        method: "PUT",
        body: { university_id },
      });
    } catch (err) {
      if (err?.status) throw err;
      return { success: true, university_id };
    }
  },
  setHistoryLock: async (body) => {
    try {
      return await api("/api/auth/profile/history-lock", {
        method: "POST",
        body,
      });
    } catch (err) {
      if (err?.status) throw err;
      return { success: true, history_lock_pin_set: body.action !== "remove" };
    }
  },
};

export const publicService = {
  directory: async (params) => {
    try {
      const res = await api(
        `/api/directory${qs(params) ? `?${qs(params)}` : ""}`,
      );
      return res;
    } catch {
      let filtered = [...localDirectory];
      if (params?.category) {
        filtered = filtered.filter((d) =>
          d.category?.toLowerCase().includes(params.category.toLowerCase()),
        );
      }
      if (params?.city) {
        filtered = filtered.filter((d) =>
          d.city_or_unit?.toLowerCase().includes(params.city.toLowerCase()),
        );
      }
      return filtered;
    }
  },
  education: async (params) => {
    try {
      const res = await api(
        `/api/articles${qs(params) ? `?${qs(params)}` : ""}`,
      );
      return res;
    } catch {
      let filtered = [...localArticles];
      if (params?.category && params.category !== "Semua") {
        filtered = filtered.filter(
          (a) => a.category?.toLowerCase() === params.category.toLowerCase(),
        );
      }
      return filtered;
    }
  },
  locations: async (university_id, params) => {
    if (!university_id) return [];
    const q = qs({ university_id, page: params?.page, limit: params?.limit });
    try {
      return await api(`/api/locations?${q}`);
    } catch (err) {
      if (err?.status) throw err;
      return [];
    }
  },
  provinces: async () => {
    try {
      return await api("/api/provinces");
    } catch (err) {
      if (err?.status) throw err;
      return [];
    }
  },
  cities: async (province_id) => {
    try {
      return await api(
        `/api/cities${province_id ? `?province_id=${encodeURIComponent(province_id)}` : ""}`,
      );
    } catch (err) {
      if (err?.status) throw err;
      return [];
    }
  },
  article: async (id) => {
    try {
      return await api(`/api/articles/${id}`);
    } catch (err) {
      if (err?.status) throw err;
      return localArticles.find((a) => a.id === id) || localArticles[0];
    }
  },
  incidentCategories: async () => {
    try {
      const res = await api("/api/incident-categories");
      return Array.isArray(res) ? res : res?.data || [];
    } catch {
      return [];
    }
  },
  heatmap: async (k = 5, university_id) => {
    const q = qs({ k, university_id });
    try {
      return await api(`/api/public/heatmap${q ? `?${q}` : ""}`);
    } catch (err) {
      if (err?.status) throw err;
      return DEMO_HEATMAP(k);
    }
  },
  status: () => api("/"),
};

export const reportService = {
  heatmap: (params) => requestHeatmap("/api/user/heatmap", params),
  create: async (formData) => {
    try {
      return await api("/api/reports/create", {
        method: "POST",
        body: formData,
      });
    } catch {
      const case_code = `RA-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      const pin = `${Math.floor(10000000 + Math.random() * 90000000)}`;
      const newReport = {
        case_code,
        pin,
        incident_category:
          formData.get?.("incident_category") || "Pelecehan Seksual Fisik",
        priority_level:
          formData.get?.("immediate_threat") === "true"
            ? "Darurat / Kritis"
            : "Sedang",
        status: "Diterima",
        created_at_iso: new Date().toISOString(),
        evidence_files: [],
        status_history: [
          {
            status: "Diterima",
            note: "Laporan berhasil dibuat.",
            timestamp_iso: new Date().toISOString(),
          },
        ],
      };
      localReports.unshift(newReport);
      return {
        case_code,
        pin,
        message: "Laporan berhasil dibuat (Demo Mode).",
      };
    }
  },
  track: async (body) => {
    try {
      return await api("/api/public/track", { method: "POST", body });
    } catch (err) {
      if (err?.status) throw err;
      const match = localReports.find(
        (r) =>
          r.case_code?.trim().toUpperCase() ===
          body?.case_code?.trim().toUpperCase(),
      );
      if (!match) {
        const notFound = new Error(
          "Laporan dengan kode tersebut tidak ditemukan.",
        );
        notFound.status = 404;
        throw notFound;
      }
      return match;
    }
  },
  trackMine: async (case_code) => {
    try {
      return await api("/api/user/track", {
        method: "POST",
        body: { case_code },
      });
    } catch (err) {
      if (err?.status) throw err;
      const match = localReports.find((r) => r.case_code === case_code);
      if (!match) {
        const notFound = new Error("Laporan tidak terhubung dengan akunmu.");
        notFound.status = 404;
        throw notFound;
      }
      return match;
    }
  },
  myReportsInfo: async () => {
    try {
      return await api("/api/user/my-reports/info");
    } catch (err) {
      if (err?.status) throw err;
      return {
        success: true,
        university: null,
        history_locked: false,
        history_lock_pin_set: false,
      };
    }
  },
  remove: async (body) => {
    try {
      return await api("/api/reports/delete", { method: "DELETE", body });
    } catch (err) {
      if (err?.status) throw err;
      localReports = localReports.filter((r) => r.case_code !== body.case_code);
      return { success: true };
    }
  },
  mine: async (pin, params) => {
    const q = qs({ pin, page: params?.page, limit: params?.limit });
    try {
      return await api(`/api/reports/my-reports${q ? `?${q}` : ""}`, {
        ...(pin ? { headers: { "X-History-Lock-PIN": pin } } : {}),
      });
    } catch (err) {
      if (err?.status) throw err;
      return localReports.filter(
        (r) => r.privacy_mode === "teridentifikasi" || r.contact_name,
      );
    }
  },
  unlockHistory: async (pin) => {
    try {
      return await api("/api/reports/my-reports/unlock", {
        method: "POST",
        body: { pin },
      });
    } catch (err) {
      if (err?.status) throw err;
      return { success: true, unlocked: true, data: localReports };
    }
  },
};

export const vaultService = {
  upload: async (formData) => {
    try {
      return await api("/api/vault/upload", { method: "POST", body: formData });
    } catch {
      return {
        vault_key: `VK-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        file_id: `vf-${Date.now()}`,
        message: "Bukti berhasil diamankan di Brankas (Demo Mode).",
      };
    }
  },
};

export const chatService = {
  messages: async (params) => {
    try {
      return await api(`/api/chat/messages?${qs(params)}`);
    } catch (err) {
      if (err?.status) throw err;
      return localChatMessages;
    }
  },
  send: async ({ attachment, ...body }) => {
    const payload = attachment ? new FormData() : body;
    if (attachment) {
      Object.entries(body).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") payload.append(k, v);
      });
      payload.append("attachment", attachment);
    }
    try {
      return await api("/api/chat/send", { method: "POST", body: payload });
    } catch (err) {
      if (err?.status) throw err;
      const newMsg = {
        id: `msg-${Date.now()}`,
        sender_role: body.sender_role || "satgas",
        sender_alias: body.sender_alias || "Petugas Pendamping",
        message: body.message,
        created_at_iso: new Date().toISOString(),
        ...(attachment
          ? {
              attachment_url: URL.createObjectURL(attachment),
              attachment_name: attachment.name,
              attachment_mime_type: attachment.type,
              attachment_size: attachment.size,
            }
          : {}),
      };
      localChatMessages.push(newMsg);
      return newMsg;
    }
  },
  read: async ({ case_code, pin }) => {
    try {
      return await api("/api/chat/read", {
        method: "POST",
        body: { case_code, pin },
      });
    } catch (err) {
      if (err?.status) throw err;
      return { success: true, marked_count: 0 };
    }
  },
  streamUrl: ({ case_code, pin }) => {
    const params = new URLSearchParams({ case_code });
    if (pin) params.set("pin", pin);
    const token = getToken();
    if (token) params.set("token", token);
    return `${getApiBaseUrl()}/api/chat/stream?${params.toString()}`;
  },
};

export const satgasService = {
  heatmap: (params) => requestHeatmap("/api/satgas/heatmap", params),
  stats: async () => {
    try {
      return await api("/api/satgas/stats");
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) throw err;
      return {
        success: true,
        data: {
          total_reports: localReports.length,
          status_distribution: {},
          priority_distribution: {},
          category_distribution: {},
          immediate_threat_count: localReports.filter(
            (r) => r.priority_level === "Darurat / Kritis",
          ).length,
        },
      };
    }
  },
  reports: async (params) => {
    try {
      return await api(
        `/api/satgas/reports${qs(params) ? `?${qs(params)}` : ""}`,
      );
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) throw err;
      let filtered = [...localReports];
      if (params?.status) {
        filtered = filtered.filter(
          (r) => r.status?.toLowerCase() === params.status.toLowerCase(),
        );
      }
      if (params?.priority) {
        filtered = filtered.filter(
          (r) =>
            r.priority_level?.toLowerCase() === params.priority.toLowerCase(),
        );
      }
      if (params?.category) {
        filtered = filtered.filter((r) =>
          (r.category || r.incident_category || "")
            .toLowerCase()
            .includes(params.category.toLowerCase()),
        );
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter(
          (r) =>
            r.case_code?.toLowerCase().includes(q) ||
            (r.description || "").toLowerCase().includes(q) ||
            (r.incident_category || "").toLowerCase().includes(q),
        );
      }
      const page = Number(params?.page) || 1;
      const limit = Number(params?.limit) || 20;
      return {
        success: true,
        count: Math.min(limit, filtered.length),
        total_items: filtered.length,
        total_pages: Math.max(1, Math.ceil(filtered.length / limit)),
        current_page: page,
        limit,
        data: filtered.slice((page - 1) * limit, page * limit),
      };
    }
  },
  downloadExport: async (params = {}) => {
    const token = getToken();
    const q = qs({
      year: params.year,
      status: params.status,
      priority: params.priority,
      category: params.category,
      search: params.search,
      university_id: params.university_id,
    });
    const res = await fetch(
      `${getApiBaseUrl()}/api/satgas/reports/export${q ? `?${q}` : ""}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      },
    );
    if (!res.ok) throw new Error("Rekapitulasi tidak dapat diunduh.");
    const disposition = res.headers.get("content-disposition") || "";
    const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = match?.[1]
      ? decodeURIComponent(match[1])
      : `laporan_satgas_${params.year || new Date().getFullYear()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },
  report: async (code) => {
    try {
      return await api(`/api/satgas/reports/${code}`);
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) throw err;
      const match = localReports.find((r) => r.case_code === code);
      if (!match) {
        const err = new Error("Kasus tidak ditemukan.");
        err.status = 404;
        throw err;
      }
      return match;
    }
  },
  updateStatus: async (body) => {
    try {
      return await api("/api/satgas/reports/update-status", {
        method: "POST",
        body,
      });
    } catch (err) {
      if (err?.status) throw err;
      const match = localReports.find((r) => r.case_code === body.case_code);
      if (match) {
        match.status = body.status || match.status;
        match.verification_status =
          body.verification_status || match.verification_status;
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
      return await api("/api/satgas/reports/notes", { method: "POST", body });
    } catch (err) {
      if (err?.status) throw err;
      const match = localReports.find((r) => r.case_code === body.case_code);
      if (match) {
        match.internal_notes = match.internal_notes || [];
        match.internal_notes.unshift({
          id: `note-${Date.now()}`,
          author: "Satgas Pendamping",
          created_at_iso: new Date().toISOString(),
          note: body.note,
          verification_flag: body.verification_flag,
        });
      }
      return { success: true };
    }
  },
};

export const superAdminService = {
  heatmap: (params) => requestHeatmap("/api/superadmin/heatmap", params),
  stats: async () => {
    try {
      return await api("/api/superadmin/stats");
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) throw err;
      return DEMO_STATS;
    }
  },
  users: async (params) => {
    const universityId = params?.university_id;
    const q = qs({ page: params?.page, limit: params?.limit });
    try {
      return await api(
        `${
          universityId
            ? `/api/superadmin/users/${encodeURIComponent(universityId)}`
            : "/api/superadmin/users"
        }${q ? `?${q}` : ""}`,
      );
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) throw err;
      return universityId
        ? localUsers.filter((u) => u.university_id === universityId)
        : localUsers;
    }
  },
  userDetail: async (id) => {
    try {
      return await api(`/api/superadmin/users/${encodeURIComponent(id)}`);
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) throw err;
      return (
        localUsers.find((u) => String(u.id || u.user_id) === String(id)) || null
      );
    }
  },
  toggleUser: async (user_id) => {
    try {
      return await api("/api/superadmin/users/toggle", {
        method: "POST",
        body: { user_id },
      });
    } catch (err) {
      if (err?.status || err?.data) throw err;
      const u = localUsers.find(
        (x) => x.id === user_id || x.user_id === user_id,
      );
      if (u) u.is_active = !(u.is_active ?? true);
      return { success: true, user: u };
    }
  },
  createUser: async (body) => {
    try {
      return await api("/api/superadmin/users", { method: "POST", body });
    } catch (err) {
      if (err?.status) throw err;
      const newUser = {
        id: `usr-${Date.now()}`,
        user_id: `usr-${Date.now()}`,
        username: body.username,
        display_name: body.display_name || body.username,
        role: body.role || "satgas",
        email: body.email || "",
        phone: body.phone || "",
        unit: body.unit || "",
        university_id: body.university_id || null,
        is_active: true,
        created_at_iso: new Date().toISOString(),
      };
      localUsers.unshift(newUser);
      return newUser;
    }
  },

  directory: async (params) => {
    const q = qs({
      university_id: params?.university_id,
      page: params?.page,
      limit: params?.limit,
    });
    try {
      return await api(`/api/superadmin/directory${q ? `?${q}` : ""}`);
    } catch (err) {
      if (err?.status) throw err;
      return universityId
        ? localDirectory.filter((d) => d.university_id === universityId)
        : localDirectory;
    }
  },
  directoryEntry: async (id) => {
    try {
      return await api(`/api/superadmin/directory/${encodeURIComponent(id)}`);
    } catch (err) {
      if (err?.status) throw err;
      return localDirectory.find((d) => String(d.id) === String(id)) || null;
    }
  },
  createDirectory: async (body) => {
    try {
      return await api("/api/superadmin/directory", { method: "POST", body });
    } catch (err) {
      if (err?.status) throw err;
      const newD = { id: `dir-${Date.now()}`, ...body };
      localDirectory.unshift(newD);
      return newD;
    }
  },
  updateDirectory: async (id, body) => {
    try {
      return await api(`/api/superadmin/directory/${id}`, {
        method: "PUT",
        body,
      });
    } catch (err) {
      if (err?.status) throw err;
      const idx = localDirectory.findIndex((d) => d.id === id);
      if (idx !== -1) localDirectory[idx] = { ...localDirectory[idx], ...body };
      return localDirectory[idx];
    }
  },
  deleteDirectory: async (id) => {
    try {
      return await api(`/api/superadmin/directory/${id}`, { method: "DELETE" });
    } catch (err) {
      if (err?.status) throw err;
      localDirectory = localDirectory.filter((d) => d.id !== id);
      return { success: true };
    }
  },

  createArticle: async (body) => {
    try {
      return await api("/api/superadmin/articles", { method: "POST", body });
    } catch (err) {
      if (err?.status) throw err;
      const newA = { id: `art-${Date.now()}`, ...toObject(body) };
      localArticles.unshift(newA);
      return newA;
    }
  },
  article: async (id) => {
    try {
      return await api(`/api/superadmin/articles/${id}`);
    } catch (err) {
      if (err?.status) throw err;
      return localArticles.find((a) => String(a.id) === String(id)) || null;
    }
  },
  articleCategories: async () => {
    try {
      return await api("/api/superadmin/article-categories");
    } catch (err) {
      if (err?.status) throw err;
      return [];
    }
  },
  createArticleCategory: async (name) => {
    try {
      return await api("/api/superadmin/article-categories", {
        method: "POST",
        body: { name },
      });
    } catch (err) {
      if (err?.status) throw err;
      return { name };
    }
  },
  updateArticleCategory: async (name, nextName) => {
    try {
      return await api(
        `/api/superadmin/article-categories/${encodeURIComponent(name)}`,
        {
          method: "PUT",
          body: { name: nextName },
        },
      );
    } catch (err) {
      if (err?.status) throw err;
      return { name: nextName };
    }
  },
  deleteArticleCategory: async (name) => {
    try {
      return await api(
        `/api/superadmin/article-categories/${encodeURIComponent(name)}`,
        {
          method: "DELETE",
        },
      );
    } catch (err) {
      if (err?.status) throw err;
      return { success: true };
    }
  },

  updateArticle: async (id, body) => {
    try {
      return await api(`/api/superadmin/articles/${id}`, {
        method: "PUT",
        body,
      });
    } catch (err) {
      if (err?.status) throw err;
      const patch = toObject(body);
      const idx = localArticles.findIndex((a) => a.id === id);
      if (idx !== -1) localArticles[idx] = { ...localArticles[idx], ...patch };
      return localArticles[idx];
    }
  },
  deleteArticle: async (id) => {
    try {
      return await api(`/api/superadmin/articles/${id}`, { method: "DELETE" });
    } catch (err) {
      if (err?.status) throw err;
      localArticles = localArticles.filter((a) => a.id !== id);
      return { success: true };
    }
  },

  incidentCategories: async () => {
    try {
      return await api("/api/superadmin/incident-categories");
    } catch (err) {
      if (err?.status) throw err;
      return [];
    }
  },
  incidentCategory: async (id) => {
    try {
      return await api(
        `/api/superadmin/incident-categories/${encodeURIComponent(id)}`,
      );
    } catch (err) {
      if (err?.status) throw err;
      return null;
    }
  },
  createIncidentCategory: async (body) => {
    try {
      return await api("/api/superadmin/incident-categories", {
        method: "POST",
        body,
      });
    } catch (err) {
      if (err?.status) throw err;
      return { id: `inc-${Date.now()}`, ...body };
    }
  },
  updateIncidentCategory: async (id, body) => {
    try {
      return await api(
        `/api/superadmin/incident-categories/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          body,
        },
      );
    } catch (err) {
      if (err?.status) throw err;
      return { id, ...body };
    }
  },
  deleteIncidentCategory: async (id) => {
    try {
      return await api(
        `/api/superadmin/incident-categories/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );
    } catch (err) {
      if (err?.status) throw err;
      return { success: true };
    }
  },

  directoryCategories: async (params) => {
    const q = qs({ university_id: params?.university_id });
    try {
      return await api(
        `/api/superadmin/directory-categories${q ? `?${q}` : ""}`,
      );
    } catch (err) {
      if (err?.status) throw err;
      return [];
    }
  },
  directoryCategory: async (id) => {
    try {
      return await api(
        `/api/superadmin/directory-categories/${encodeURIComponent(id)}`,
      );
    } catch (err) {
      if (err?.status) throw err;
      return null;
    }
  },
  createDirectoryCategory: async (body) => {
    try {
      return await api("/api/superadmin/directory-categories", {
        method: "POST",
        body,
      });
    } catch (err) {
      if (err?.status) throw err;
      return { id: `dcat-${Date.now()}`, ...body };
    }
  },
  updateDirectoryCategory: async (id, body) => {
    try {
      return await api(
        `/api/superadmin/directory-categories/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          body,
        },
      );
    } catch (err) {
      if (err?.status) throw err;
      return { id, ...body };
    }
  },
  deleteDirectoryCategory: async (id) => {
    try {
      return await api(
        `/api/superadmin/directory-categories/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );
    } catch (err) {
      if (err?.status) throw err;
      return { success: true };
    }
  },

  universityApplications: async (params) => {
    const q = qs({ page: params?.page, limit: params?.limit });
    try {
      return await api(
        `/api/superadmin/university-applications${q ? `?${q}` : ""}`,
      );
    } catch (err) {
      if (err?.status) throw err;
      return localApplications;
    }
  },
  universityApplication: async (id) => {
    try {
      return await api(`/api/superadmin/university-applications/${id}`);
    } catch (err) {
      if (err?.status) throw err;
      return localApplications.find((a) => String(a.id) === String(id)) || null;
    }
  },
  reviewApplication: async (id, body) => {
    try {
      return await api(`/api/superadmin/university-applications/${id}/review`, {
        method: "POST",
        body,
      });
    } catch (err) {
      if (err?.status) throw err;
      const app = localApplications.find((a) => a.id === id);
      if (app) {
        app.status = body.decision === "approve" ? "approved" : "rejected";
        app.review_note = body.review_note || "";
        app.notification_status = "sent";
      }
      return { success: true, data: app };
    }
  },
  notifyApplication: async (id) => {
    try {
      return await api(`/api/superadmin/university-applications/${id}/notify`, {
        method: "POST",
      });
    } catch (err) {
      if (err?.status) throw err;
      const app = localApplications.find((a) => a.id === id);
      if (app) app.notification_status = "sent";
      return { success: true, data: app };
    }
  },
  universities: async () => {
    try {
      return await api("/api/superadmin/universities");
    } catch (err) {
      if (err?.status) throw err;
      return localUniversities;
    }
  },
  createUniversity: async (body) => {
    try {
      return await api("/api/superadmin/universities", {
        method: "POST",
        body,
      });
    } catch (err) {
      if (err?.status) throw err;
      const u = { id: `uni-${Date.now()}`, is_active: true, ...body };
      localUniversities.unshift(u);
      return u;
    }
  },
  setUniversityAdmin: async (id, user_id) => {
    try {
      return await api(`/api/superadmin/universities/${id}/admin`, {
        method: "PUT",
        body: { user_id },
      });
    } catch (err) {
      if (err?.status) throw err;
      const u = localUniversities.find((x) => x.id === id);
      if (u) u.admin_user_id = user_id;
      return { success: true, data: u };
    }
  },
  setUserUniversity: async (id, university_id) => {
    try {
      return await api(`/api/superadmin/users/${id}/university`, {
        method: "PUT",
        body: { university_id },
      });
    } catch (err) {
      if (err?.status) throw err;
      const u = localUsers.find((x) => x.id === id || x.user_id === id);
      if (u) u.university_id = university_id;
      return { success: true, data: u };
    }
  },
  setReportUniversity: async (caseCode, university_id) => {
    try {
      return await api(`/api/superadmin/reports/${caseCode}/university`, {
        method: "PUT",
        body: { university_id },
      });
    } catch (err) {
      if (err?.status) throw err;
      const r = localReports.find((x) => x.case_code === caseCode);
      if (r) r.university_id = university_id;
      return { success: true, data: r };
    }
  },

  universityDetail: async (id) => {
    try {
      return await api(`/api/superadmin/universities/${id}`);
    } catch (err) {
      if (err?.status) throw err;
      return { data: { university: null, admins: [], locations: [] } };
    }
  },

  verifyAudit: async () => {
    return await api("/api/superadmin/audit/verify");
  },
};

export const campusAdminService = {
  heatmap: (params) => requestHeatmap("/api/admin/heatmap", params),
  directoryCategories: async () => {
    try {
      return await api("/api/admin/directory-categories");
    } catch (err) {
      if (err?.status) throw err;
      return [];
    }
  },
  createDirectoryCategory: async (body) => {
    try {
      return await api("/api/admin/directory-categories", {
        method: "POST",
        body,
      });
    } catch (err) {
      if (err?.status) throw err;
      return { id: `dcat-${Date.now()}`, ...body };
    }
  },
  updateDirectoryCategory: async (id, body) => {
    try {
      return await api(
        `/api/admin/directory-categories/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          body,
        },
      );
    } catch (err) {
      if (err?.status) throw err;
      return { id, ...body };
    }
  },
  deleteDirectoryCategory: async (id) => {
    try {
      return await api(
        `/api/admin/directory-categories/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );
    } catch (err) {
      if (err?.status) throw err;
      return { success: true };
    }
  },

  users: async (params) => {
    const q = qs({ page: params?.page, limit: params?.limit });
    try {
      return await api(`/api/admin/users${q ? `?${q}` : ""}`);
    } catch (err) {
      if (err?.status) throw err;
      return localUsers;
    }
  },
  satgas: async (params) => {
    const q = qs({ page: params?.page, limit: params?.limit });
    try {
      return await api(`/api/admin/satgas${q ? `?${q}` : ""}`);
    } catch (err) {
      if (err?.status) throw err;
      return localUsers.filter((u) => u.role === "satgas");
    }
  },
  createSatgas: async (body) => {
    try {
      return await api("/api/admin/satgas", { method: "POST", body });
    } catch (err) {
      if (err?.status) throw err;
      const newUser = {
        id: `usr-${Date.now()}`,
        username: body.username,
        display_name: body.display_name || body.username,
        role: "satgas",
        email: body.email || "",
        phone: body.phone || "",
        unit: body.unit || "",
        is_active: true,
      };
      localUsers.unshift(newUser);
      return newUser;
    }
  },
  updateSatgas: async (id, body) => {
    try {
      return await api(`/api/admin/satgas/${id}`, { method: "PUT", body });
    } catch (err) {
      if (err?.status) throw err;
      const u = localUsers.find((x) => x.id === id);
      if (u) Object.assign(u, body);
      return u;
    }
  },
  toggleSatgas: async (id) => {
    try {
      return await api(`/api/admin/satgas/${id}/toggle`, { method: "POST" });
    } catch (err) {
      if (err?.status || err?.data) throw err;
      const u = localUsers.find((x) => x.id === id);
      if (u) u.is_active = !(u.is_active ?? true);
      return { success: true };
    }
  },
  directoryEntry: async (id) => {
    try {
      return await api(`/api/admin/directory/${encodeURIComponent(id)}`);
    } catch (err) {
      if (err?.status) throw err;
      return localDirectory.find((d) => String(d.id) === String(id)) || null;
    }
  },
  createDirectory: async (body) => {
    try {
      return await api("/api/admin/directory", { method: "POST", body });
    } catch (err) {
      if (err?.status) throw err;
      const newD = { id: `dir-${Date.now()}`, ...body };
      localDirectory.unshift(newD);
      return newD;
    }
  },
  updateDirectory: async (id, body) => {
    try {
      return await api(`/api/admin/directory/${id}`, { method: "PUT", body });
    } catch (err) {
      if (err?.status) throw err;
      const idx = localDirectory.findIndex((d) => d.id === id);
      if (idx !== -1) localDirectory[idx] = { ...localDirectory[idx], ...body };
      return localDirectory[idx];
    }
  },
  deleteDirectory: async (id) => {
    try {
      return await api(`/api/admin/directory/${id}`, { method: "DELETE" });
    } catch (err) {
      if (err?.status) throw err;
      localDirectory = localDirectory.filter((d) => d.id !== id);
      return { success: true };
    }
  },

  locations: async (params) => {
    const q = qs({ page: params?.page, limit: params?.limit });
    try {
      return await api(`/api/admin/locations${q ? `?${q}` : ""}`);
    } catch (err) {
      if (err?.status) throw err;
      return localLocations;
    }
  },
  location: async (id) => {
    try {
      return await api(`/api/admin/locations/${encodeURIComponent(id)}`);
    } catch (err) {
      if (err?.status) throw err;
      const row = localLocations.find((l) => String(l.id) === String(id));
      if (!row) {
        const notFound = new Error("Lokasi tidak ditemukan.");
        notFound.status = 404;
        throw notFound;
      }
      return row;
    }
  },
  createLocation: async (body) => {
    try {
      return await api("/api/admin/locations", { method: "POST", body });
    } catch (err) {
      if (err?.status) throw err;
      const row = { id: `loc-${Date.now()}`, ...body };
      localLocations.unshift(row);
      return row;
    }
  },
  updateLocation: async (id, body) => {
    try {
      return await api(`/api/admin/locations/${id}`, { method: "PUT", body });
    } catch (err) {
      if (err?.status) throw err;
      const idx = localLocations.findIndex((l) => l.id === id);
      if (idx !== -1) localLocations[idx] = { ...localLocations[idx], ...body };
      return localLocations[idx];
    }
  },
  deleteLocation: async (id) => {
    try {
      return await api(`/api/admin/locations/${id}`, { method: "DELETE" });
    } catch (err) {
      if (err?.status) throw err;
      localLocations = localLocations.filter((l) => l.id !== id);
      return { success: true };
    }
  },

  university: async () => {
    try {
      return await api("/api/admin/university");
    } catch (err) {
      if (err?.status) throw err;
      return localUniversities[0] || null;
    }
  },
  stats: async () => {
    try {
      return await api("/api/admin/stats");
    } catch (err) {
      if (err?.status) throw err;
      return {
        success: true,
        data: {
          total_reports: localReports.length,
          status_distribution: {},
          priority_distribution: {},
          category_distribution: {},
          immediate_threat_count: localReports.filter(
            (r) => r.priority_level === "Darurat / Kritis",
          ).length,
          total_satgas_users: localUsers.filter((u) => u.role === "satgas")
            .length,
        },
      };
    }
  },
};

export const universityService = {
  templateUrl: () =>
    `${getApiBaseUrl()}/api/universities/applications/template`,
  apply: async (formData) => {
    try {
      return await api("/api/universities/applications", {
        method: "POST",
        body: formData,
      });
    } catch (err) {
      if (err?.status) throw err;
      const app = {
        id: `una-${Date.now()}`,
        university_name: formData.get?.("university_name") || "",
        contact_name: formData.get?.("admin_name") || "",
        contact_email: formData.get?.("admin_email") || "",
        status: "pending",
        document_file_name:
          formData.get?.("authorization_document")?.name || "",
        notification_status: "not_sent",
      };
      localApplications.unshift(app);
      return {
        success: true,
        message:
          "Pengajuan universitas telah diterima untuk ditinjau (Demo Mode). Akun admin kampus baru dapat digunakan setelah disetujui.",
        data: app,
      };
    }
  },
  list: async (params) => {
    const q = qs({ page: params?.page, limit: params?.limit });
    try {
      return await api(`/api/universities${q ? `?${q}` : ""}`);
    } catch (err) {
      if (err?.status) throw err;
      return localUniversities;
    }
  },
};

export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "-";
