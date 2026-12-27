import api from "./api";

const unwrap = (response, fallback) =>
  response?.data?.data ?? response?.data?.message ?? fallback;

const authService = {
  register: async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    return response.data;
  },

  logout: async () => {
    try {
      const response = await api.post("/auth/logout");
      return unwrap(response, "Logged out successfully.");
    } catch {
      return "Logged out successfully.";
    }
  },

  getCurrentUser: async () => {
    const response = await api.get("/auth/me");
    return unwrap(response, null);
  },

  forgotPassword: async (email) => {
    const response = await api.post("/auth/forgot-password", { email });
    return unwrap(response, "Password reset request submitted.");
  },

  resetPassword: async (payload) => {
    const response = await api.post("/auth/reset-password", payload);
    return unwrap(response, "Password updated successfully.");
  },

  verifyEmail: async (token) => {
    const response = await api.post("/auth/verify-email", { token });
    return unwrap(response, "Email verified.");
  },

  resendVerification: async (email) => {
    const response = await api.post("/auth/resend-verification", { email });
    return unwrap(response, "Verification email sent.");
  },
};

export default authService;
