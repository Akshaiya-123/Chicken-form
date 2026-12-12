import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const TOKEN_STORAGE_KEY = "nsr_poultry_access_token";

export const tokenStorage = {
  get() {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    if (typeof window === "undefined") return;
    try {
      if (token) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota / privacy mode failures
    }
  },
  clear() {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore
    }
  },
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = tokenStorage.get();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      "Unable to complete request. Please try again.";

    if (typeof window !== "undefined") {
      if (status === 401) {
        tokenStorage.clear();
        const currentPath = window.location.pathname;
        const isAuthPage =
          currentPath.startsWith("/login") ||
          currentPath.startsWith("/forgot-password") ||
          currentPath.startsWith("/reset-password");
        if (!isAuthPage) {
          window.dispatchEvent(new CustomEvent("nsr:unauthorized"));
        }
      } else if (status === 403) {
        window.dispatchEvent(
          new CustomEvent("nsr:forbidden", { detail: { message } })
        );
      }
    }

    return Promise.reject({
      status: status || 0,
      message,
      errors: error?.response?.data?.errors || null,
      raw: error,
    });
  }
);

/**
 * Unwraps standard backend response payloads:
 * Supports `{ data, meta }`, `{ items, pagination }`, or direct arrays/objects.
 */
export function unwrapResponse(res) {
  const payload = res?.data;
  if (payload && typeof payload === "object" && "data" in payload) {
    return {
      data: payload.data,
      meta: payload.meta || payload.pagination || null,
      message: payload.message || null,
    };
  }
  return {
    data: payload,
    meta: payload?.pagination || null,
    message: null,
  };
}

export default api;
