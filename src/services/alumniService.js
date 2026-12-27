import api from "./api";

const unwrap = (response, fallback) => response?.data?.data ?? fallback;

const alumniService = {
  // Public alumni directory with search, filters and pagination
  getDirectory: async ({
    search = "",
    department = "",
    graduationYear = "",
    location = "",
    company = "",
    industry = "",
    designation = "",
    skill = "",
    page = 0,
    size = 6,
  } = {}) => {
    const params = { page, size };

    const optional = {
      search,
      department,
      graduationYear,
      location,
      company,
      industry,
      designation,
      skill,
    };

    Object.entries(optional).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        params[key] = String(value).trim();
      }
    });

    const response = await api.get("/alumni/directory", { params });
    return response.data;
  },

  // View a particular alumni profile
  getProfile: async (id) => {
    const response = await api.get(`/alumni/${id}`);
    return response.data;
  },

  // Load the logged-in user's alumni profile
  getMyProfile: async () => {
    const response = await api.get("/alumni/me/profile");
    return response.data;
  },

  // Update the logged-in user's alumni profile
  updateMyProfile: async (profileData) => {
    const response = await api.put("/alumni/me/profile", profileData);
    return response.data;
  },

  // Student career profile
  getStudentProfile: async () => {
    const response = await api.get("/student/me/profile");
    return response.data;
  },

  updateStudentProfile: async (profileData) => {
    const response = await api.put("/student/me/profile", profileData);
    return response.data;
  },

  // Departments for filters
  getDepartments: async () => {
    const response = await api.get("/departments");
    return unwrap(response, []);
  },

  // Admin verification & analytics
  getPendingVerifications: async () => {
    const response = await api.get("/admin/verification/pending");
    return unwrap(response, []);
  },

  reviewVerification: async (userId, status) => {
    const response = await api.put(`/admin/verification/${userId}`, { status });
    return unwrap(response, null);
  },

  getAdminStats: async () => {
    const response = await api.get("/admin/stats");
    return unwrap(response, null);
  },
};

export default alumniService;
