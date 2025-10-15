export const API_BASE_URL = 'https://backend-egirahmatulloh-assessment.vercel.app/api';

const buildUrl = (path: string) => (path.startsWith('http') ? path : `${API_BASE_URL}${path}`);

const mergeHeaders = (left: HeadersInit | undefined, right: HeadersInit): HeadersInit => {
  if (!left) {
    return right;
  }

  if (left instanceof Headers) {
    const combined = new Headers(left);
    Object.entries(right as Record<string, string>).forEach(([key, value]) => combined.set(key, value));
    return combined;
  }

  return { ...(left as Record<string, string>), ...(right as Record<string, string>) };
};

export const apiFetch = (path: string, options: RequestInit = {}) => fetch(buildUrl(path), options);

export const apiFetchWithAuth = (path: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error('Tidak ada sesi pengguna yang aktif.');
  }

  const headers = mergeHeaders(options.headers, { Authorization: `Bearer ${token}` });

  return apiFetch(path, { ...options, headers });
};

export const parseJson = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const payload = await response.json().catch(() => undefined);
    const message =
      payload?.message ?? payload?.error ?? response.statusText ?? 'Permintaan ke server gagal diproses.';
    throw new Error(message);
  }

  return response.json();
};

