(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LocalTrustAPI = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const TOKEN_KEY = "localtrust_auth_token";
  const USER_KEY = "localtrust_auth_user";

  const DEFAULT_API_BASE_URL = "https://localtrust-app.onrender.com/api";

  function resolveBaseUrl() {
    const win = typeof window !== "undefined" ? window : {};
    const envObj = win.ENV || win.__ENV__ || {};
    const procEnv = typeof process !== "undefined" && process.env ? process.env : {};
    const configured =
      win.__LOCALTRUST_API_URL__ ||
      envObj.VITE_API_URL ||
      envObj.REACT_APP_API_URL ||
      procEnv.VITE_API_URL ||
      procEnv.REACT_APP_API_URL ||
      DEFAULT_API_BASE_URL;
    return String(configured).replace(/\/+$/, "");
  }

  const BASE_URL = resolveBaseUrl();

  function getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY) || "";
    } catch {
      return "";
    }
  }

  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setAuth(token, user) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {}
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("localtrust:auth-changed", { detail: { user } }));
    }
  }

  function clearAuth() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {}
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("localtrust:auth-changed", { detail: { user: null } }));
    }
  }

  function isAuthenticated() {
    return Boolean(getToken());
  }

  async function request(endpoint, { method = "GET", body, params, timeoutMs = 20000 } = {}) {
    let url = `${BASE_URL}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`;
    if (params && typeof params === "object") {
      const qs = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== "" && v !== "all") {
          qs.set(k, String(v));
        }
      }
      const str = qs.toString();
      if (str) url += `?${str}`;
    }

    const headers = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const res = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller ? controller.signal : undefined,
      });

      let data = null;
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        data = text ? { message: text } : {};
      }

      if (!res.ok) {
        const err = new Error((data && data.error) || `Request failed (${res.status})`);
        err.status = res.status;
        err.data = data;
        if (res.status === 401 && token) {
          clearAuth();
        }
        throw err;
      }

      return data;
    } catch (err) {
      if (err.name === "AbortError" || err instanceof TypeError) {
        const netErr = new Error("Backend API is currently unreachable.");
        netErr.isNetworkError = true;
        netErr.cause = err;
        throw netErr;
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  return {
    BASE_URL,
    getToken,
    getCurrentUser,
    setAuth,
    clearAuth,
    isAuthenticated,
    request,

    // Health
    health: () => request("/health", { timeoutMs: 12000 }),

    // Auth
    register: async (payload) => {
      const data = await request("/auth/register", { method: "POST", body: payload });
      setAuth(data.token, data.user);
      return data;
    },
    login: async (payload) => {
      const data = await request("/auth/login", { method: "POST", body: payload });
      setAuth(data.token, data.user);
      return data;
    },
    getMe: async () => {
      const data = await request("/auth/me");
      if (data && data.user) setAuth(getToken(), data.user);
      return data;
    },
    updateLocation: async (payload) => {
      const data = await request("/auth/location", { method: "PATCH", body: payload });
      if (data && data.user) setAuth(getToken(), data.user);
      return data;
    },
    updateProfile: async (payload) => {
      const data = await request("/auth/profile", { method: "PUT", body: payload, timeoutMs: 8000 });
      if (data && data.user) setAuth(getToken(), data.user);
      return data;
    },

    // Queries & Threads
    getQueries: (params = {}) => request("/queries", { params }),
    getQueryById: (id) => request(`/queries/${encodeURIComponent(id)}`),
    createQuery: (payload) => request("/queries", { method: "POST", body: payload }),
    addResponse: (queryId, message) =>
      request(`/queries/${encodeURIComponent(queryId)}/responses`, {
        method: "POST",
        body: { message },
      }),
    resolveQuery: (queryId, payload = {}) =>
      request(`/queries/${encodeURIComponent(queryId)}/resolve`, {
        method: "PATCH",
        body: payload,
      }),
    deleteQuery: (queryId) =>
      request(`/queries/${encodeURIComponent(queryId)}`, {
        method: "DELETE",
      }),

    // Community Resources & Directory
    getTools: (params = {}) => request("/tools", { params }),
    createTool: (payload) => request("/tools", { method: "POST", body: payload }),
    toggleBorrowTool: (toolId) =>
      request(`/tools/${encodeURIComponent(toolId)}/borrow`, { method: "PATCH" }),
    getDirectory: (params = {}) => request("/directory", { params }),
    createBusiness: (payload) => request("/directory", { method: "POST", body: payload, timeoutMs: 10000 }),
    updateBusiness: (id, payload) =>
      request(`/directory/${encodeURIComponent(id)}`, { method: "PUT", body: payload, timeoutMs: 10000 }),
    getAlerts: (params = {}) => request("/alerts", { params }),
    getLeaderboard: (params = {}) => request("/leaderboard", { params }),

    // Business Messaging & Owner Inbox
    sendBusinessMessage: (payload) =>
      request("/messages", { method: "POST", body: payload }),
    getMessageInbox: () => request("/messages/inbox"),
    replyToMessageThread: (threadId, text) =>
      request(`/messages/${encodeURIComponent(threadId)}/reply`, {
        method: "POST",
        body: { text },
      }),
    markThreadRead: (threadId) =>
      request(`/messages/${encodeURIComponent(threadId)}/read`, {
        method: "PATCH",
      }),
  };
});
