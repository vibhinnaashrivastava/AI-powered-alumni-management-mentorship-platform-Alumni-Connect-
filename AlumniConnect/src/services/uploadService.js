import api from "./api";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081/api/v1";

export const BACKEND_ORIGIN = API_BASE.replace(/\/api\/v1\/?$/, "");

export const resolveUploadUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${BACKEND_ORIGIN}${url.startsWith("/") ? "" : "/"}${url}`;
};

const uploadService = {
  uploadProfilePhoto: async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post("/uploads/profile-photo", formData, {
      headers: { "Content-Type": undefined },
    });
    return response.data?.data?.url ?? response.data?.url ?? null;
  },
};

export default uploadService;
