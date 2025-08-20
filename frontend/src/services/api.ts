import axios from "axios";

const API_BASE_URL = "http://localhost:3000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// 요청 인터셉터 - 토큰 추가
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 응답 인터셉터 - 에러 처리
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// 인증 관련 API
export const authAPI = {
  login: (credentials: { username: string; password: string }) =>
    api.post("/users/login", credentials),
  register: (userData: { username: string; email: string; password: string }) =>
    api.post("/users/register", userData),
  getProfile: () => api.get("/users/profile"),
};

// 챗봇 관련 API
export const chatAPI = {
  startConversation: () => api.post("/chat/start"),
  sendMessage: (data: { conversation_id: number; content: string }) =>
    api.post("/chat/send", data),
  getConversationHistory: (conversationId: number) =>
    api.get(`/chat/conversation/${conversationId}`),
};

// 챌린지 관련 API
export const challengeAPI = {
  generateChallenge: (data: { emotion: string; intensity: number }) =>
    api.post("/challenges/generate", data),
  getUserChallenges: (status?: string) =>
    api.get("/challenges/user", { params: { status } }),
  updateChallengeStatus: (userChallengeId: number, status: string) =>
    api.put(`/challenges/${userChallengeId}/status`, { status }),
  getRecommendedChallenges: (emotion?: string) =>
    api.get("/challenges/recommended", { params: { emotion } }),
};

// 리포트 관련 API
export const reportAPI = {
  getUserReports: (limit?: number) =>
    api.get("/reports/user", { params: { limit } }),
  generateWeeklyReport: () => api.post("/reports/generate"),
  getEmotionAnalytics: (period: "weekly" | "monthly" = "weekly") =>
    api.get("/reports/analytics", { params: { period } }),
};

// 그룹 관련 API
export const groupAPI = {
  getGroups: (params?: { category?: string; emotion?: string }) =>
    api.get("/groups", { params }),
  createGroup: (data: {
    name: string;
    description: string;
    category?: string;
    target_emotion?: string;
    max_members?: number;
  }) => api.post("/groups", data),
  getGroupDetail: (groupId: number) => api.get(`/groups/${groupId}`),
  joinGroup: (groupId: number) => api.post(`/groups/${groupId}/join`),
  leaveGroup: (groupId: number) => api.delete(`/groups/${groupId}/leave`),
  getRecommendedGroups: (emotion?: string) =>
    api.get("/groups/recommended", { params: { emotion } }),
};

// 캘린더 관련 API
export const calendarAPI = {
  getUserEvents: (params?: { year?: number; month?: number }) =>
    api.get("/calendar/events", { params }),
  getEventsByDate: (date: string) => api.get(`/calendar/events/date/${date}`),
  createEvent: (data: {
    title: string;
    event_type: "exam" | "class_free" | "holiday";
    start_time: string;
    end_time: string;
  }) => api.post("/calendar/events", data),
  updateEvent: (
    eventId: number,
    data: {
      title: string;
      event_type: "exam" | "class_free" | "holiday";
      start_time: string;
      end_time: string;
    }
  ) => api.put(`/calendar/events/${eventId}`, data),
  deleteEvent: (eventId: number) => api.delete(`/calendar/events/${eventId}`),
};

export default api;
