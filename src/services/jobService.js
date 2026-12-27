import api from "./api";
const unwrap = (r, fb) => r?.data?.data ?? fb;

const jobService = {
  list: async () => unwrap(await api.get("/jobs"), []),
  create: async (payload) => unwrap(await api.post("/jobs", payload), null),
  apply: async (id, payload = {}) => unwrap(await api.post(`/jobs/${id}/apply`, payload), null),
  myApplications: async () => unwrap(await api.get("/jobs/my-applications"), []),
};

export default jobService;
