import api, { unwrapResponse } from "./api";
import { API_ENDPOINTS } from "./endpoints";
import { createIdempotencyKey } from "@/utils/formatters";

const withIdempotency = (prefix) => ({
  headers: { "X-Idempotency-Key": createIdempotencyKey(prefix) },
});

export const salesService = {
  // 6.9 Sales & Receipts
  async getSales(params) {
    const res = await api.get(API_ENDPOINTS.SALES.ALL, { params });
    return unwrapResponse(res);
  },
  async getSaleById(id) {
    const res = await api.get(`${API_ENDPOINTS.SALES.ALL}/${id}`);
    return unwrapResponse(res);
  },
  async createSale(payload) {
    const res = await api.post(API_ENDPOINTS.SALES.ALL, payload, withIdempotency("sale"));
    return unwrapResponse(res);
  },
  async recordReceipt(payload) {
    const res = await api.post(API_ENDPOINTS.SALES.RECEIPTS, payload, withIdempotency("receipt"));
    return unwrapResponse(res);
  },

  // 6.10 Mandal Management
  async getMandals(params) {
    const res = await api.get(API_ENDPOINTS.SALES.MANDALS, { params });
    return unwrapResponse(res);
  },
  async createMandal(payload) {
    const res = await api.post(API_ENDPOINTS.SALES.MANDALS, payload);
    return unwrapResponse(res);
  },
  async updateMandal(id, payload) {
    const res = await api.put(`${API_ENDPOINTS.SALES.MANDALS}/${id}`, payload);
    return unwrapResponse(res);
  },
  async assignMandalCustomers(id, payload) {
    const res = await api.post(`${API_ENDPOINTS.SALES.MANDALS}/${id}/customers`, payload);
    return unwrapResponse(res);
  },

  // 6.11 Mandal Sales (kept separate from Direct Sales)
  async getMandalSales(params) {
    const res = await api.get(API_ENDPOINTS.SALES.MANDAL_SALES, { params });
    return unwrapResponse(res);
  },
  async createMandalSale(payload) {
    const res = await api.post(API_ENDPOINTS.SALES.MANDAL_SALES, payload, withIdempotency("mandal_sale"));
    return unwrapResponse(res);
  },
  async submitMandalReturn(payload) {
    const res = await api.post(API_ENDPOINTS.SALES.MANDAL_RETURNS, payload, withIdempotency("mandal_return"));
    return unwrapResponse(res);
  },
  async getMandalReturns(params) {
    const res = await api.get(API_ENDPOINTS.SALES.MANDAL_RETURNS, { params });
    return unwrapResponse(res);
  },

  // 6.12 Direct Customer Sales
  async getDirectSales(params) {
    const res = await api.get(API_ENDPOINTS.SALES.DIRECT_SALES, { params });
    return unwrapResponse(res);
  },
  async createDirectSale(payload) {
    const res = await api.post(API_ENDPOINTS.SALES.DIRECT_SALES, payload, withIdempotency("direct_sale"));
    return unwrapResponse(res);
  },

  // 6.14 Customer Management
  async getCustomers(params) {
    const res = await api.get(API_ENDPOINTS.SALES.CUSTOMERS, { params });
    return unwrapResponse(res);
  },
  async getCustomerById(id) {
    const res = await api.get(`${API_ENDPOINTS.SALES.CUSTOMERS}/${id}`);
    return unwrapResponse(res);
  },
  async createCustomer(payload) {
    const res = await api.post(API_ENDPOINTS.SALES.CUSTOMERS, payload);
    return unwrapResponse(res);
  },
  async updateCustomer(id, payload) {
    const res = await api.put(`${API_ENDPOINTS.SALES.CUSTOMERS}/${id}`, payload);
    return unwrapResponse(res);
  },
};
