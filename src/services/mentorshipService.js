import api from "./api";

const unwrap = (response, fallback) => response?.data?.data ?? fallback;

const mentorshipService = {
  getAiStatus: async () => {
    const response = await api.get("/mentorship/ai-status");
    return unwrap(response, null);
  },
  getRecommendations: async () => {
    const response = await api.get("/mentorship/recommendations");
    return unwrap(response, []);
  },
  createRequest: async (payload) => {
    const response = await api.post("/mentorship/requests", payload);
    return response.data;
  },
  getMyRequests: async () => {
    const response = await api.get("/mentorship/requests/my");
    return unwrap(response, []);
  },
  getInbox: async () => {
    const response = await api.get("/mentorship/requests/inbox");
    return unwrap(response, []);
  },
  respond: async (id, payload) => {
    const response = await api.put(`/mentorship/requests/${id}`, payload);
    return response.data;
  },
  getRequest: async (id) => {
    const response = await api.get(`/mentorship/requests/${id}`);
    return unwrap(response, null);
  },
  getMessages: async (id) => {
    const response = await api.get(`/mentorship/requests/${id}/messages`);
    return unwrap(response, []);
  },
  sendMessage: async (id, payload) => {
    const response = await api.post(`/mentorship/requests/${id}/messages`, payload);
    return unwrap(response, null);
  },
};

export default mentorshipService;
