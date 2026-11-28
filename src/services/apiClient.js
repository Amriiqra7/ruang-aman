const DEFAULT_API_BASE = 'https://ruang-aman-backend.vercel.app';

export function getApiBaseUrl() {
  const envUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim()) {
    return envUrl.trim().replace(/\/+$/, '');
  }
  return DEFAULT_API_BASE;
}

export function getToken() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('ra_token');
}

export function setToken(token) {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem('ra_token', token);
  else window.localStorage.removeItem('ra_token');
}

function buildUrl(path) {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const baseUrl = getApiBaseUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
}

// In-flight request deduplication map to prevent multiple identical requests during mount cycles
const inFlightGetRequests = new Map();

async function executeRequest(fullUrl, { method = 'GET', body, headers = {}, ...rest } = {}) {
  const token = getToken();
  const finalHeaders = { ...headers };
  let payload = body;

  if (body && !(body instanceof FormData)) {
    finalHeaders['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  if (token) finalHeaders.Authorization = `Bearer ${token}`;

  const res = await fetch(fullUrl, { method, body: payload, headers: finalHeaders, ...rest });

  const type = res.headers.get('content-type') || '';
  let data;
  if (type.includes('application/json')) data = await res.json();
  else {
    const text = await res.text();
    // A missing route answers with an HTML error page — never surface that as a message.
    const clean = text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    data = { message: type.includes('text/html') || !clean ? '' : clean };
  }

  // Some endpoints answer 200 with `{success:false, message}` — a refused
  // action is still a failure, and callers must not report it as a success.
  const refused = data && data.success === false;

  if (!res.ok || refused) {
    // Only an authenticated request losing its session counts as expiry. Public
    // endpoints (e.g. /reports/track with a wrong PIN) also answer 401, and
    // those must surface as a normal error instead of a logout + redirect.
    if (res.status === 401 && token) {
      setToken(null);
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.removeItem('ra_user');
        } catch {}
        const currentPath = window.location.pathname;
        if (!currentPath.startsWith('/login') && !currentPath.startsWith('/masuk') && !currentPath.startsWith('/daftar')) {
          window.location.href = '/login?expired=true';
        }
      }
    }
    const err = new Error(
      data.message || 'Terjadi kendala. Silakan coba lagi.'
    );
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export async function api(path, { method = 'GET', body, headers = {}, ...rest } = {}) {
  const normalizedMethod = (method || 'GET').toUpperCase();
  const fullUrl = buildUrl(path);

  // Deduplicate GET requests: if identical request is in-flight or called within 400ms, return the same promise
  if (normalizedMethod === 'GET') {
    const token = getToken();
    const cacheKey = `${fullUrl}::${token || ''}`;

    if (inFlightGetRequests.has(cacheKey)) {
      return inFlightGetRequests.get(cacheKey);
    }

    const promise = executeRequest(fullUrl, { method: normalizedMethod, body, headers, ...rest })
      .finally(() => {
        // Keep in cache briefly to absorb React double-mount / concurrent effects
        setTimeout(() => {
          inFlightGetRequests.delete(cacheKey);
        }, 400);
      });

    inFlightGetRequests.set(cacheKey, promise);
    return promise;
  }

  return executeRequest(fullUrl, { method: normalizedMethod, body, headers, ...rest });
}
