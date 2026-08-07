const getBaseUrl = () => {
  let url = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  url = url.trim().replace(/\/$/, "");
  if (!url.endsWith("/api")) {
    url += "/api";
  }
  return url;
};

const API_BASE_URL = getBaseUrl();

async function parseJsonResponse(res: Response) {
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return await res.json();
  }
  const text = await res.text();
  if (res.status === 404) {
    throw new Error(`API Endpoint not found (404). Please verify NEXT_PUBLIC_API_URL setting.`);
  }
  throw new Error(`Server returned HTML/Text error (${res.status} ${res.statusText}). Render backend may be waking up from cold sleep.`);
}

const getHeaders = () => {
  const headers: { [key: string]: string } = {
    "Content-Type": "application/json",
  };

  if (typeof window !== "undefined") {
    const token = localStorage.getItem("stronghold_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  return headers;
};

export const api = {
  // Auth
  async signup(data: unknown) {
    const res = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    const result = await parseJsonResponse(res);
    if (!res.ok) throw new Error(result.error || "Signup failed");
    if (result.token) {
      localStorage.setItem("stronghold_token", result.token);
      localStorage.setItem("stronghold_user", JSON.stringify(result.user));
      if (typeof document !== "undefined") {
        document.cookie = "stronghold_session=true; path=/; max-age=604800; SameSite=Lax";
      }
    }
    return result;
  },

  async login(data: unknown) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    const result = await parseJsonResponse(res);
    if (!res.ok) throw new Error(result.error || "Login failed");
    if (result.token) {
      localStorage.setItem("stronghold_token", result.token);
      localStorage.setItem("stronghold_user", JSON.stringify(result.user));
      localStorage.removeItem("stronghold_active_workout");
      if (typeof document !== "undefined") {
        document.cookie = "stronghold_session=true; path=/; max-age=604800; SameSite=Lax";
      }
    }
    return result;
  },

  logout() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("stronghold_token");
      localStorage.removeItem("stronghold_user");
      localStorage.removeItem("stronghold_active_workout");
      if (typeof document !== "undefined") {
        document.cookie = "stronghold_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      }
    }
  },

  async getProfile() {
    const res = await fetch(`${API_BASE_URL}/auth/profile`, {
      headers: getHeaders(),
    });
    const result = await parseJsonResponse(res);
    if (!res.ok) throw new Error(result.error || "Failed to load profile");
    return result;
  },

  // Exercises
  async getExercises(category?: string, search?: string) {
    let url = `${API_BASE_URL}/exercises`;
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    if (search) params.append("search", search);

    const queryString = params.toString();
    if (queryString) url += `?${queryString}`;

    const res = await fetch(url, { headers: getHeaders() });
    const result = await parseJsonResponse(res);
    if (!res.ok) throw new Error(result.error || "Failed to load exercises");
    return result;
  },

  async getExercise(idOrName: string) {
    const res = await fetch(
      `${API_BASE_URL}/exercises/${encodeURIComponent(idOrName)}`,
      { headers: getHeaders() }
    );
    const result = await parseJsonResponse(res);
    if (!res.ok)
      throw new Error(result.error || "Failed to load exercise details");
    return result;
  },

  // Programs
  async generateProgram(data: {
    goal: string;
    experienceLevel: string;
    daysPerWeek: number;
  }) {
    const res = await fetch(`${API_BASE_URL}/programs/generate`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    const result = await parseJsonResponse(res);
    if (!res.ok) throw new Error(result.error || "Failed to generate program");
    return result;
  },

  async chatForProgram(message: string, history: any[], currentProgram: any) {
    const res = await fetch(`${API_BASE_URL}/programs/chat`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ message, history, currentProgram }),
    });
    const result = await parseJsonResponse(res);
    if (!res.ok) throw new Error(result.error || "Failed to chat with program builder");
    return result;
  },

  async saveCustomProgram(program: any) {
    const res = await fetch(`${API_BASE_URL}/programs/save`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ program }),
    });
    const result = await parseJsonResponse(res);
    if (!res.ok) throw new Error(result.error || "Failed to save custom program");
    return result;
  },

  async getPrograms() {
    const res = await fetch(`${API_BASE_URL}/programs`, {
      headers: getHeaders(),
    });
    const result = await parseJsonResponse(res);
    if (!res.ok) throw new Error(result.error || "Failed to load programs");
    return result;
  },

  async getProgram(id: string) {
    const res = await fetch(`${API_BASE_URL}/programs/${id}`, {
      headers: getHeaders(),
    });
    const result = await parseJsonResponse(res);
    if (!res.ok)
      throw new Error(result.error || "Failed to load program details");
    return result;
  },

  // Analytics & Logs
  async getAnalytics() {
    const res = await fetch(`${API_BASE_URL}/analytics`, {
      headers: getHeaders(),
    });
    const result = await parseJsonResponse(res);
    if (!res.ok) throw new Error(result.error || "Failed to load analytics");
    return result;
  },

  async getWorkouts(page = 1, limit = 20) {
    const res = await fetch(
      `${API_BASE_URL}/analytics/workouts?page=${page}&limit=${limit}`,
      { headers: getHeaders() }
    );
    const result = await parseJsonResponse(res);
    if (!res.ok) throw new Error(result.error || "Failed to load workouts");
    return result;
  },

  async logWorkout(data: { name: string; logs: unknown[] }) {
    const res = await fetch(`${API_BASE_URL}/analytics/log`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    const result = await parseJsonResponse(res);
    if (!res.ok)
      throw new Error(result.error || "Failed to log workout session");
    return result;
  },

  // AI Chat — handles both 200 (online/offline) and 503 (fallback) gracefully
  async chatWithCoach(message: string, image?: string) {
    const res = await fetch(`${API_BASE_URL}/ai/chat`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ message, image }),
    });
    const result = await parseJsonResponse(res);

    // 503 means Gemini failed but we still have an offline reply — not a hard error
    if (res.status === 503 && result.reply) {
      return { ...result, degraded: true };
    }

    if (!res.ok) throw new Error(result.error || "AI Coach failed to respond");
    return result;
  },
};
