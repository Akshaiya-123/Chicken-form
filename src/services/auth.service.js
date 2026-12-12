import api, { tokenStorage, unwrapResponse } from "./api";
import { API_ENDPOINTS } from "./endpoints";

export const authService = {
  async login(credentials) {
    const res = await api.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
    const { data, message } = unwrapResponse(res);
    const token = data?.token || data?.accessToken || res?.data?.token;
    if (token) {
      tokenStorage.set(token);
    }
    return {
      user: data?.user || data,
      permissions: data?.permissions || data?.user?.permissions || [],
      token,
      message,
    };
  },

  async logout() {
    try {
      await api.post(API_ENDPOINTS.AUTH.LOGOUT);
    } finally {
      tokenStorage.clear();
    }
  },

  async getCurrentUser() {
    const res = await api.get(API_ENDPOINTS.AUTH.ME);
    const { data } = unwrapResponse(res);
    return {
      user: data?.user || data,
      permissions: data?.permissions || data?.user?.permissions || [],
    };
  },

  async forgotPassword(payload) {
    const res = await api.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, payload);
    return unwrapResponse(res);
  },

  async resetPassword(payload) {
    const res = await api.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, payload);
    return unwrapResponse(res);
  },

  async changePassword(payload) {
    const res = await api.post(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, payload);
    return unwrapResponse(res);
  },

  async updateProfile(payload) {
    const res = await api.put(API_ENDPOINTS.AUTH.ME, payload);
    return unwrapResponse(res);
  },
};
