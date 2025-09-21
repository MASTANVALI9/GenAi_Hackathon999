// Remote API client for QuizSession using Base44-style endpoints

const BASE_URL = "https://app.base44.com/api/apps/68cd3b8eec5dcdb3381cb0b0/entities/QuizSession";
const DEFAULT_API_KEY = "e4e49ba9972745e1b17eb87dd36b93ab";

function getApiKey() {
  if (typeof window !== "undefined") {
    // Allow override via global or env-injected variable
    const fromWindow = window.BASE44_API_KEY || window.env?.BASE44_API_KEY;
    if (fromWindow) return fromWindow;
  }
  // Vite style env
  try {
    if (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_BASE44_API_KEY) {
      return import.meta.env.VITE_BASE44_API_KEY;
    }
  } catch {}
  // Node/process env fallback (SSR or tooling)
  try {
    if (typeof process !== "undefined" && process.env && process.env.BASE44_API_KEY) {
      return process.env.BASE44_API_KEY;
    }
  } catch {}
  return DEFAULT_API_KEY;
}

async function http(method, path = "", body) {
  const url = path ? `${BASE_URL}/${path}` : BASE_URL;
  const res = await fetch(url, {
    method,
    headers: {
      api_key: getApiKey(),
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Remote API ${method} ${url} failed: ${res.status} ${text}`);
  }
  return res.json();
}

export const RemoteQuizSession = {
  async list(order) {
    // The API supports filtering; we'll just fetch all and sort client-side
    const data = await http("GET");
    const items = Array.isArray(data) ? data : data.items || [];
    if (!order) return items;
    const desc = order.startsWith("-");
    const key = desc ? order.slice(1) : order;
    return [...items].sort((a, b) => {
      const av = a[key] ?? 0;
      const bv = b[key] ?? 0;
      if (av === bv) return 0;
      return desc ? (av < bv ? 1 : -1) : (av < bv ? -1 : 1);
    });
  },

  async create(payload) {
    // If server auto-adds id/created_date, just return response
    const created = await http("POST", "", payload);
    return created;
  },

  async update(entityId, updateData) {
    return http("PUT", String(entityId), updateData);
  }
};

export default RemoteQuizSession;


