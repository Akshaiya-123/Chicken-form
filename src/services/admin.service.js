import api, { unwrapResponse } from "./api";
import { API_ENDPOINTS } from "./endpoints";

export const adminService = {
  async getUsers(params) {
    const res = await api.get(API_ENDPOINTS.ADMIN.USERS, { params });
    return unwrapResponse(res);
  },
  async createUser(payload) {
    const res = await api.post(API_ENDPOINTS.ADMIN.USERS, payload);
    return unwrapResponse(res);
  },
  async updateUser(id, payload) {
    const res = await api.put(`${API_ENDPOINTS.ADMIN.USERS}/${id}`, payload);
    return unwrapResponse(res);
  },

  async getRoles(params) {
    const res = await api.get(API_ENDPOINTS.ADMIN.ROLES, { params });
    return unwrapResponse(res);
  },
  async createRole(payload) {
    const res = await api.post(API_ENDPOINTS.ADMIN.ROLES, payload);
    return unwrapResponse(res);
  },
  async updateRole(id, payload) {
    const res = await api.put(`${API_ENDPOINTS.ADMIN.ROLES}/${id}`, payload);
    return unwrapResponse(res);
  },

  async getPermissions(params) {
    const res = await api.get(API_ENDPOINTS.ADMIN.PERMISSIONS, { params });
    return unwrapResponse(res);
  },
  async updateRolePermissions(roleId, payload) {
    const res = await api.put(`${API_ENDPOINTS.ADMIN.ROLES}/${roleId}/permissions`, payload);
    return unwrapResponse(res);
  },

  async getSettings() {
    const res = await api.get(API_ENDPOINTS.ADMIN.SETTINGS);
    return unwrapResponse(res);
  },
  async updateSettings(payload) {
    const res = await api.put(API_ENDPOINTS.ADMIN.SETTINGS, payload);
    return unwrapResponse(res);
  },

  async getNotifications() {
    const res = await api.get(API_ENDPOINTS.ADMIN.NOTIFICATIONS);
    return unwrapResponse(res);
  },
  async markNotificationRead(id) {
    const res = await api.post(`${API_ENDPOINTS.ADMIN.NOTIFICATIONS}/${id}/read`);
    return unwrapResponse(res);
  },
};
