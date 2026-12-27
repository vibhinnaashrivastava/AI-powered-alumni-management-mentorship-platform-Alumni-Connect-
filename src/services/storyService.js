import api from "./api";

const storyService = {
  getPublicStories: async () => (await api.get("/stories")).data?.data,
  getMyStories: async () => (await api.get("/stories/mine")).data?.data,
  createStory: async (payload) => (await api.post("/stories", payload)).data?.data,
  updateConsent: async (id, consentGiven) =>
    (await api.put(`/stories/${id}/consent`, { consentGiven })).data?.data,
};

export default storyService;
