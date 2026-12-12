import api, { unwrapResponse } from "./api";
import { API_ENDPOINTS } from "./endpoints";
import { createIdempotencyKey } from "@/utils/formatters";

const withIdempotency = (prefix) => ({
  headers: { "X-Idempotency-Key": createIdempotencyKey(prefix) },
});

export const feedService = {
  // 7.1 Feed Dashboard
  async getDashboard(params) {
    const res = await api.get(API_ENDPOINTS.FEED.DASHBOARD, { params });
    return unwrapResponse(res);
  },

  // 7.2 Suppliers
  async getSuppliers(params) {
    const res = await api.get(API_ENDPOINTS.FEED.SUPPLIERS, { params });
    return unwrapResponse(res);
  },
  async getSupplierById(id) {
    const res = await api.get(`${API_ENDPOINTS.FEED.SUPPLIERS}/${id}`);
    return unwrapResponse(res);
  },
  async createSupplier(payload) {
    const res = await api.post(API_ENDPOINTS.FEED.SUPPLIERS, payload);
    return unwrapResponse(res);
  },
  async updateSupplier(id, payload) {
    const res = await api.put(`${API_ENDPOINTS.FEED.SUPPLIERS}/${id}`, payload);
    return unwrapResponse(res);
  },

  // 7.3 Raw Material Master
  async getRawMaterials(params) {
    const res = await api.get(API_ENDPOINTS.FEED.RAW_MATERIALS, { params });
    return unwrapResponse(res);
  },
  async createRawMaterial(payload) {
    const res = await api.post(API_ENDPOINTS.FEED.RAW_MATERIALS, payload);
    return unwrapResponse(res);
  },
  async updateRawMaterial(id, payload) {
    const res = await api.put(`${API_ENDPOINTS.FEED.RAW_MATERIALS}/${id}`, payload);
    return unwrapResponse(res);
  },

  // 7.4 Medicine Master
  async getMedicines(params) {
    const res = await api.get(API_ENDPOINTS.FEED.MEDICINES, { params });
    return unwrapResponse(res);
  },
  async createMedicine(payload) {
    const res = await api.post(API_ENDPOINTS.FEED.MEDICINES, payload);
    return unwrapResponse(res);
  },
  async updateMedicine(id, payload) {
    const res = await api.put(`${API_ENDPOINTS.FEED.MEDICINES}/${id}`, payload);
    return unwrapResponse(res);
  },

  // 7.5 Purchase Management
  async getPurchases(params) {
    const res = await api.get(API_ENDPOINTS.FEED.PURCHASES, { params });
    return unwrapResponse(res);
  },
  async createPurchase(payload) {
    const res = await api.post(API_ENDPOINTS.FEED.PURCHASES, payload, withIdempotency("feed_po"));
    return unwrapResponse(res);
  },

  // 7.6 Weighment & Quality Approval
  async getWeighments(params) {
    const res = await api.get(API_ENDPOINTS.FEED.WEIGHMENTS, { params });
    return unwrapResponse(res);
  },
  async createWeighment(payload) {
    const res = await api.post(API_ENDPOINTS.FEED.WEIGHMENTS, payload, withIdempotency("weighment"));
    return unwrapResponse(res);
  },
  async getQualityInspections(params) {
    const res = await api.get(API_ENDPOINTS.FEED.QUALITY_INSPECTIONS, { params });
    return unwrapResponse(res);
  },
  async submitQualityDecision(id, payload) {
    const res = await api.post(`${API_ENDPOINTS.FEED.QUALITY_INSPECTIONS}/${id}/decision`, payload, withIdempotency(`qc_${id}`));
    return unwrapResponse(res);
  },

  // 7.7 Purchase Rejection Management
  async getRejections(params) {
    const res = await api.get(API_ENDPOINTS.FEED.REJECTIONS, { params });
    return unwrapResponse(res);
  },
  async submitRejectionDecision(id, payload) {
    const res = await api.post(`${API_ENDPOINTS.FEED.REJECTIONS}/${id}/resolve`, payload, withIdempotency(`rej_${id}`));
    return unwrapResponse(res);
  },

  // 7.8 Supplier Receipts & Payments
  async getSupplierPayments(params) {
    const res = await api.get(API_ENDPOINTS.FEED.SUPPLIER_PAYMENTS, { params });
    return unwrapResponse(res);
  },
  async createSupplierPayment(payload) {
    const res = await api.post(API_ENDPOINTS.FEED.SUPPLIER_PAYMENTS, payload, withIdempotency("sup_pay"));
    return unwrapResponse(res);
  },

  // 7.9 Feed Formulas
  async getFormulas(params) {
    const res = await api.get(API_ENDPOINTS.FEED.FORMULAS, { params });
    return unwrapResponse(res);
  },
  async createFormula(payload) {
    const res = await api.post(API_ENDPOINTS.FEED.FORMULAS, payload, withIdempotency("formula"));
    return unwrapResponse(res);
  },

  // 7.10 Feed Production
  async getProductions(params) {
    const res = await api.get(API_ENDPOINTS.FEED.PRODUCTION, { params });
    return unwrapResponse(res);
  },
  async previewProductionImpact(payload) {
    const res = await api.post(`${API_ENDPOINTS.FEED.PRODUCTION}/preview`, payload);
    return unwrapResponse(res);
  },
  async createProduction(payload) {
    const res = await api.post(API_ENDPOINTS.FEED.PRODUCTION, payload, withIdempotency("feed_prod"));
    return unwrapResponse(res);
  },

  // 7.11 Feed Stock
  async getFeedStock(params) {
    const res = await api.get(API_ENDPOINTS.FEED.STOCK, { params });
    return unwrapResponse(res);
  },
  async getFeedStockMovements(params) {
    const res = await api.get(API_ENDPOINTS.FEED.STOCK_MOVEMENTS, { params });
    return unwrapResponse(res);
  },

  // 7.12 Feed Reports
  async getFeedReports(params) {
    const res = await api.get(API_ENDPOINTS.FEED.REPORTS, { params });
    return unwrapResponse(res);
  },
};
