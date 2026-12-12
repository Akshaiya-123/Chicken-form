import api, { unwrapResponse } from "./api";
import { API_ENDPOINTS } from "./endpoints";
import { createIdempotencyKey } from "@/utils/formatters";

const withIdempotency = (prefix) => ({
  headers: { "X-Idempotency-Key": createIdempotencyKey(prefix) },
});

export const poultryService = {
  // 6.1 Farm Dashboard
  async getDashboard(params) {
    const res = await api.get(API_ENDPOINTS.FARM.DASHBOARD, { params });
    return unwrapResponse(res);
  },

  // 6.2 Chick Management
  async getChicks(params) {
    const res = await api.get(API_ENDPOINTS.FARM.CHICKS, { params });
    return unwrapResponse(res);
  },
  async getChickById(id) {
    const res = await api.get(`${API_ENDPOINTS.FARM.CHICKS}/${id}`);
    return unwrapResponse(res);
  },
  async createChickBatch(payload) {
    const res = await api.post(API_ENDPOINTS.FARM.CHICKS, payload, withIdempotency("chick"));
    return unwrapResponse(res);
  },
  async updateChickBatch(id, payload) {
    const res = await api.put(`${API_ENDPOINTS.FARM.CHICKS}/${id}`, payload);
    return unwrapResponse(res);
  },
  async recordChickMortality(id, payload) {
    const res = await api.post(`${API_ENDPOINTS.FARM.CHICKS}/${id}/mortality`, payload, withIdempotency("chick_mort"));
    return unwrapResponse(res);
  },

  // 6.3 & 6.5 Grower Management & Grower-to-Layer Batch Split
  async getGrowers(params) {
    const res = await api.get(API_ENDPOINTS.FARM.GROWERS, { params });
    return unwrapResponse(res);
  },
  async getGrowerById(id) {
    const res = await api.get(`${API_ENDPOINTS.FARM.GROWERS}/${id}`);
    return unwrapResponse(res);
  },
  async transferChickToGrower(payload) {
    const res = await api.post(`${API_ENDPOINTS.FARM.GROWERS}/transfer-from-chick`, payload, withIdempotency("chick_grower"));
    return unwrapResponse(res);
  },
  async updateGrowerBatch(id, payload) {
    const res = await api.put(`${API_ENDPOINTS.FARM.GROWERS}/${id}`, payload);
    return unwrapResponse(res);
  },
  async recordGrowerMortality(id, payload) {
    const res = await api.post(`${API_ENDPOINTS.FARM.GROWERS}/${id}/mortality`, payload, withIdempotency("grower_mort"));
    return unwrapResponse(res);
  },
  async transferGrowerToLayers(payload) {
    const res = await api.post(API_ENDPOINTS.FARM.GROWER_TRANSFER, payload, withIdempotency("grower_layer_split"));
    return unwrapResponse(res);
  },
  async getGrowerTransfers(params) {
    const res = await api.get(`${API_ENDPOINTS.FARM.GROWERS}/transfers`, { params });
    return unwrapResponse(res);
  },

  // 6.4 Layer Management
  async getLayerBuildings(params) {
    const res = await api.get(API_ENDPOINTS.FARM.LAYER_BUILDINGS, { params });
    return unwrapResponse(res);
  },
  async createLayerBuilding(payload) {
    const res = await api.post(API_ENDPOINTS.FARM.LAYER_BUILDINGS, payload);
    return unwrapResponse(res);
  },
  async getLayers(params) {
    const res = await api.get(API_ENDPOINTS.FARM.LAYERS, { params });
    return unwrapResponse(res);
  },
  async allocateLayerBatch(payload) {
    const res = await api.post(`${API_ENDPOINTS.FARM.LAYERS}/allocate`, payload, withIdempotency("layer_alloc"));
    return unwrapResponse(res);
  },
  async transferBetweenLayers(payload) {
    const res = await api.post(`${API_ENDPOINTS.FARM.LAYERS}/transfer`, payload, withIdempotency("layer_xfer"));
    return unwrapResponse(res);
  },
  async recordLayerMortality(id, payload) {
    const res = await api.post(`${API_ENDPOINTS.FARM.LAYERS}/${id}/mortality`, payload, withIdempotency("layer_mort"));
    return unwrapResponse(res);
  },

  // 6.6 Egg Production & 6.7 All-Layer Daily Entry
  async getEggProduction(params) {
    const res = await api.get(API_ENDPOINTS.FARM.EGG_PRODUCTION, { params });
    return unwrapResponse(res);
  },
  async createEggProduction(payload) {
    const res = await api.post(API_ENDPOINTS.FARM.EGG_PRODUCTION, payload, withIdempotency("egg_prod"));
    return unwrapResponse(res);
  },
  async getDailyEntries(params) {
    const res = await api.get(API_ENDPOINTS.FARM.DAILY_ENTRY, { params });
    return unwrapResponse(res);
  },
  async submitBulkDailyEntry(payload) {
    const res = await api.post(`${API_ENDPOINTS.FARM.DAILY_ENTRY}/bulk`, payload, withIdempotency("daily_bulk"));
    return unwrapResponse(res);
  },

  // 6.8 Egg Stock
  async getEggStock(params) {
    const res = await api.get(API_ENDPOINTS.FARM.EGG_STOCK, { params });
    return unwrapResponse(res);
  },
  async getEggStockMovements(params) {
    const res = await api.get(API_ENDPOINTS.FARM.EGG_STOCK_MOVEMENTS, { params });
    return unwrapResponse(res);
  },

  // 6.13 Trips
  async getTrips(params) {
    const res = await api.get(API_ENDPOINTS.FARM.TRIPS, { params });
    return unwrapResponse(res);
  },
  async createTrip(payload) {
    const res = await api.post(API_ENDPOINTS.FARM.TRIPS, payload, withIdempotency("trip"));
    return unwrapResponse(res);
  },

  // 6.15 Doctors & Vaccines
  async getDoctors(params) {
    const res = await api.get(API_ENDPOINTS.FARM.DOCTORS, { params });
    return unwrapResponse(res);
  },
  async createDoctor(payload) {
    const res = await api.post(API_ENDPOINTS.FARM.DOCTORS, payload);
    return unwrapResponse(res);
  },
  async updateDoctor(id, payload) {
    const res = await api.put(`${API_ENDPOINTS.FARM.DOCTORS}/${id}`, payload);
    return unwrapResponse(res);
  },
  async recordDoctorVisit(payload) {
    const res = await api.post(API_ENDPOINTS.FARM.DOCTOR_VISITS, payload);
    return unwrapResponse(res);
  },
  async getVaccines(params) {
    const res = await api.get(API_ENDPOINTS.FARM.VACCINES, { params });
    return unwrapResponse(res);
  },
  async createVaccineRecord(payload) {
    const res = await api.post(API_ENDPOINTS.FARM.VACCINES, payload, withIdempotency("vaccine"));
    return unwrapResponse(res);
  },

  // 6.16 Expenses
  async getExpenses(params) {
    const res = await api.get(API_ENDPOINTS.FARM.EXPENSES, { params });
    return unwrapResponse(res);
  },
  async createExpense(payload) {
    const res = await api.post(API_ENDPOINTS.FARM.EXPENSES, payload, withIdempotency("expense"));
    return unwrapResponse(res);
  },

  // 6.17 Attendance
  async getEmployees(params) {
    const res = await api.get(API_ENDPOINTS.FARM.EMPLOYEES, { params });
    return unwrapResponse(res);
  },
  async getAttendance(params) {
    const res = await api.get(API_ENDPOINTS.FARM.ATTENDANCE, { params });
    return unwrapResponse(res);
  },
  async submitAttendance(payload) {
    const res = await api.post(API_ENDPOINTS.FARM.ATTENDANCE, payload, withIdempotency("attendance"));
    return unwrapResponse(res);
  },

  // 6.18 Stock Verification
  async getVerifications(params) {
    const res = await api.get(API_ENDPOINTS.FARM.VERIFICATIONS, { params });
    return unwrapResponse(res);
  },
  async approveVerification(id, payload) {
    const res = await api.post(`${API_ENDPOINTS.FARM.VERIFICATIONS}/${id}/approve`, payload, withIdempotency(`verify_app_${id}`));
    return unwrapResponse(res);
  },
  async rejectVerification(id, payload) {
    const res = await api.post(`${API_ENDPOINTS.FARM.VERIFICATIONS}/${id}/reject`, payload, withIdempotency(`verify_rej_${id}`));
    return unwrapResponse(res);
  },
};
