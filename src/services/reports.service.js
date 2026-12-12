import api, { unwrapResponse } from "./api";
import { API_ENDPOINTS } from "./endpoints";

export const reportsService = {
  async getReport(type, params) {
    const res = await api.get(`${API_ENDPOINTS.REPORTS.BASE}/${type}`, { params });
    return unwrapResponse(res);
  },

  async exportReport(type, format, params) {
    const res = await api.get(`${API_ENDPOINTS.REPORTS.EXPORT}/${type}`, {
      params: { ...params, format },
      responseType: "blob",
    });
    return res.data;
  },
};
