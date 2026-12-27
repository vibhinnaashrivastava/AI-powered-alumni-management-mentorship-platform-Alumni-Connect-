import api from "./api";

const unwrap = (response, fallback) => response?.data?.data ?? fallback;

const notificationService = {
  getAll: async () => {
    const response = await api.get("/notifications");
    return unwrap(response, []);
  },
  getUnreadCount: async () => {
    const response = await api.get("/notifications/unread-count");
    const data = unwrap(response, { count: 0 });
    return data?.count ?? 0;
  },
  markRead: async (id) => {
    await api.put(`/notifications/${id}/read`);
  },
  markAllRead: async () => {
    await api.put("/notifications/read-all");
  },
};

export default notificationService;
