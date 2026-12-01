import { createContext, useContext } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const AdminAuthCtx = createContext({
  token: null,
  setToken: () => {},
  logout: () => {},
});

export const useAdminAuth = () => useContext(AdminAuthCtx);

export class AdminAuthError extends Error {
  constructor(message = "Authentication required") {
    super(message);
    this.name = "AdminAuthError";
  }
}

async function adminRequest(method, path, token, { params, data, responseType, timeout = 30000 } = {}) {
  if (!token) throw new AdminAuthError("Not authenticated");
  try {
    const res = await axios({
      method,
      url: `${API}${path}`,
      params,
      data,
      responseType,
      timeout,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  } catch (err) {
    const status = err?.response?.status;
    if (status === 401 || status === 403) {
      throw new AdminAuthError(err?.response?.data?.detail || "Invalid or expired admin token");
    }
    throw new Error(err?.response?.data?.detail || err?.message || "Request failed");
  }
}

export const verifyAdminToken = (token) => adminRequest("get", "/admin/overview", token);
export const fetchAdminOverview = (token) => adminRequest("get", "/admin/overview", token);
export const fetchAdminEnquiries = (token, { status, q, limit = 100 } = {}) =>
  adminRequest("get", "/admin/enquiries", token, {
    params: {
      ...(status && status !== "All" ? { status } : {}),
      ...(q?.trim() ? { q: q.trim() } : {}),
      limit,
    },
  });
export const patchAdminEnquiry = (token, id, payload) =>
  adminRequest("patch", `/admin/enquiries/${encodeURIComponent(id)}`, token, { data: payload });

export const fetchAdminSubscribers = (token, { status, q, limit = 200 } = {}) =>
  adminRequest("get", "/admin/newsletter/subscribers", token, {
    params: {
      ...(status && status !== "All" ? { status } : {}),
      ...(q?.trim() ? { q: q.trim() } : {}),
      limit,
    },
  });

export const sendAdminCampaign = (token, payload) =>
  adminRequest("post", "/admin/newsletter/send", token, { data: payload, timeout: 180000 });

export async function downloadAdminCsv(token, path, filename) {
  const blob = await adminRequest("get", path, token, { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([blob], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
