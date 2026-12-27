import api from "./api";
const unwrap = (r, fb) => r?.data?.data ?? fb;

const eventService = {
  list: async () => unwrap(await api.get("/events"), []),
  create: async (payload) => unwrap(await api.post("/events", payload), null),
  rsvp: async (id) => unwrap(await api.post(`/events/${id}/rsvp`), null),
  cancelRsvp: async (id) => unwrap(await api.delete(`/events/${id}/rsvp`), null),
};

export default eventService;
