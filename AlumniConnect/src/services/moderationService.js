import api from "./api";

const moderationService = {
  getQueue: async () => (await api.get("/admin/moderation/pending")).data?.data,
  reviewJob: async (id, status, reason) =>
    (await api.put(`/admin/moderation/jobs/${id}`, { status, reason })).data?.data,
  reviewEvent: async (id, status, reason) =>
    (await api.put(`/admin/moderation/events/${id}`, { status, reason })).data?.data,
  reviewStory: async (id, status, reason) =>
    (await api.put(`/admin/moderation/stories/${id}`, { status, reason })).data?.data,
  getAuditLogs: async () => (await api.get("/admin/audit")).data?.data,
};

export default moderationService;
