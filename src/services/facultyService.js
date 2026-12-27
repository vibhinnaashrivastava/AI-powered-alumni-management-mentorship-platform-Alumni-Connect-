import api from "./api";

const unwrap = (response, fallback) => response?.data?.data ?? fallback;

const facultyService = {
  getProfile: async () => {
    const response = await api.get("/faculty/profile");
    return unwrap(response, null);
  },

  updateProfile: async (profileData) => {
    const response = await api.put("/faculty/profile", profileData);
    return unwrap(response, null);
  },

  getOversightSummary: async () => {
    const response = await api.get("/faculty/oversight/summary");
    return unwrap(response, null);
  },

  getOversightStudents: async () => {
    const response = await api.get("/faculty/oversight/students");
    return unwrap(response, []);
  },

  getOversightMentorship: async () => {
    const response = await api.get("/faculty/oversight/mentorship");
    return unwrap(response, []);
  },
};

export default facultyService;
