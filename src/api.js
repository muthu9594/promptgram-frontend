const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
// const BASE_URL = import.meta.env.VITE_API_BASE_URL;


/**
 * Shared request wrapper. Every backend response follows
 * { success, result, message, error } - this unwraps it and
 * throws a readable error on failure.
 *
 * If `body` is a FormData instance, it's sent as multipart
 * (for image uploads) and Content-Type is left for the browser
 * to set (it needs to add its own boundary string).
 * Otherwise `body` is JSON-stringified.
 */
async function request(path, { method = "GET", body } = {}) {
  const isFormData = body instanceof FormData;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: isFormData ? undefined : { "Content-Type": "application/json" },
    body: isFormData ? body : body ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => null);

  if (!res.ok || !data?.success) {
    throw new Error(data?.message || `Request failed: ${res.status}`);
  }

  return data.result;
}

/** Build a FormData object from a plain field map. Arrays are JSON-stringified
 *  (multipart can't carry real arrays), File objects are appended under `fileKey`. */
function toFormData(fields, file, fileKey = "image") {
  const fd = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    fd.append(key, Array.isArray(value) ? JSON.stringify(value) : value);
  });
  if (file) fd.append(fileKey, file);
  return fd;
}

// ---------------- Banners ----------------
export const Banners = {
  getAll: () => request("/banners"),

  create: (fields, file) =>
    request("/banners", { method: "POST", body: toFormData(fields, file, "image") }),

  update: (id, fields, file) =>
    request("/banners/update-banner", {
      method: "POST",
      body: toFormData({ id, ...fields }, file, "image")
    }),

  remove: (id) =>
    request("/banners/delete-banner", { method: "POST", body: { id } }),

  toggle: (id) =>
    request("/banners/toggle", { method: "POST", body: { id } })
};

// ---------------- Categories ----------------
export const Categories = {
  getAll: () => request("/category"),

  create: (fields, file) =>
    request("/category", { method: "POST", body: toFormData(fields, file, "icon") }),

  update: (id, fields, file) =>
    request("/category/update-category", {
      method: "POST",
      body: toFormData({ id, ...fields }, file, "icon")
    }),

  remove: (id) =>
    request("/category/delete-category", { method: "POST", body: { id } })
};

// ---------------- Packs ----------------
export const Packs = {
  getAll: () => request("/pack"),
  getFeatured: () => request("/pack/featured"),

  create: (fields, file) =>
    request("/pack", { method: "POST", body: toFormData(fields, file, "coverImage") }),

  update: (id, fields, file) =>
    request("/pack/update-pack", {
      method: "POST",
      body: toFormData({ id, ...fields }, file, "coverImage")
    }),

  remove: (id) =>
    request("/pack/delete-pack", { method: "POST", body: { id } }),

  toggleFeatured: (id) =>
    request("/pack/toggle-featured", { method: "POST", body: { id } }),

  addPrompt: (packId, promptId) =>
    request("/pack/prompts/add", { method: "POST", body: { packId, promptId } }),

  removePrompt: (packId, promptId) =>
    request("/pack/prompts/remove", { method: "POST", body: { packId, promptId } })
};

// ---------------- Prompts ----------------
export const Prompts = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/prompt${qs ? `?${qs}` : ""}`);
  },

  getById: (id) => request(`/prompt/${id}`),

  getByPackId: (packId) => request(`/prompt/get-prompts-packid/${packId}`),

  create: (fields, file) =>
    request("/prompt", { method: "POST", body: toFormData(fields, file, "previewImage") }),

  update: (id, fields, file) =>
    request("/prompt/update-prompt", {
      method: "POST",
      body: toFormData({ id, ...fields }, file, "previewImage")
    }),

  remove: (id) =>
    request("/prompt/delete-prompt", { method: "POST", body: { id } }),

  incrementView: (id) =>
    request("/prompt/view", { method: "POST", body: { id } }),

  rate: (id, rating) =>
    request("/prompt/rate", { method: "POST", body: { id, rating } })
};

// ---------------- Ratings (moderation) ----------------
// NOTE: requires a getAllRatings endpoint on the backend - see README for the
// couple of lines to add to ratingService/ratingController/ratingRoutes.
export const Ratings = {
  getByPrompt: (promptId) => request(`/rating/prompt/${promptId}`),

  getByUser: (uid) => request(`/rating/user/${uid}`),

  getByUserAndPrompt: (uid, promptId) =>
    request(`/rating/user/${uid}/prompt/${promptId}`),

  submit: ({ uid, promptId, stars, comment }) =>
    request("/rating", { method: "POST", body: { uid, promptId, stars, comment } }),

  removeByComposite: (uid, promptId) =>
    request("/rating/delete-rating", { method: "POST", body: { uid, promptId } })
};

// ---------------- Users ----------------
export const Users = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/user${qs ? `?${qs}` : ""}`);
  },

  getById: (uid) => request(`/user/${uid}`),

  update: (uid, fields) =>
    request("/user/update-user", { method: "POST", body: { uid, ...fields } }),

  setFlags: (uid, flags) =>
    request("/user/flags", { method: "POST", body: { uid, ...flags } }),

  updateCredits: (uid, delta) =>
    request("/user/credits", { method: "POST", body: { uid, delta } }),

  remove: (uid) =>
    request("/user/delete-user", { method: "POST", body: { uid } })
};

// ---------------- Config ----------------
// GET /config returns { ads: {...}, app_settings: {...}, cache_control: {...},
// about: {...}, privacy_policy: {...}, terms_of_service: {...} }.
// api_keys is deliberately NOT available here (the backend never returns it).
export const Config = {
  getAll: () => request("/config"),
  update: (key, fields) => request(`/config/${key}`, { method: "POST", body: fields })
};
