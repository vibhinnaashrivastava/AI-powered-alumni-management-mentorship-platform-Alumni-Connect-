import api from "./api";

const unwrap = (response, fallback) => response?.data?.data ?? fallback;

const aiGuidanceService = {
  getTopics: async () => {
    const response = await api.get("/ai/guidance/topics");
    return unwrap(response, []);
  },
  ask: async (question, topK = 3) => {
    const response = await api.post("/ai/guidance/ask", { question, topK });
    return unwrap(response, null);
  },
};

export default aiGuidanceService;
