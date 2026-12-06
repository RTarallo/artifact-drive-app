const BASE = "/api";

async function req(url, options = {}) {
  const res = await fetch(`${BASE}${url}`, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Erro na requisição");
  }
  return res.json();
}

export const api = {
  getWorkspace: () => req("/workspace"),

  createProject: (name, color) =>
    req("/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color })
    }),

  createFolder: (payload) =>
    req("/folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),

  suggestFolderName: (titles) =>
    req("/folders/suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titles })
    }),

  groupIntoFolder: (payload) =>
    req("/folders/group", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),

  uploadFiles: (files, projectId, folderId, conflictMode = "check") => {
    const form = new FormData();
    form.append("project_id", projectId);
    form.append("folder_id", folderId ?? "null");
    form.append("conflictMode", conflictMode);
    Array.from(files).forEach((f) => form.append("files", f));
    return req("/artifacts/batch", { method: "POST", body: form });
  },

  getDownloadUrl: (id) => `${BASE}/artifacts/${id}/download`,

  getVersions: (id) => req(`/artifacts/${id}/versions`),

  updateContent: (id, payload) =>
    req(`/artifacts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),

  restoreVersion: (id, versionId) =>
    req(`/artifacts/${id}/restore/${versionId}`, { method: "POST" }),

  createArtifact: (payload) =>
    req("/artifacts/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),

  updateArtifact: (id, payload) =>
    req(`/artifacts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),

  deleteArtifact: (id) =>
    req(`/artifacts/${id}`, { method: "DELETE" }),

  deleteFolder: (id) =>
    req(`/folders/${id}`, { method: "DELETE" })
};
