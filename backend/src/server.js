import express from "express";
import cors from "cors";
import multer from "multer";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  DEFAULT_OWNER_ID,
  ensureUserStarterProject,
  getDb,
  persistDb,
  queryAll,
  runSql,
  saveStorageFile,
  readStorageFile,
  deleteStorageFile
} from "./db.js";
import { suggestFolderName, extractSnippet, extractTitle, normalizeBaseName } from "./suggest.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIST = path.resolve(__dirname, "../../frontend/dist");

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// ---------- Autenticação (Supabase Auth) ----------
// Ativa automaticamente quando SUPABASE_URL está configurada (produção/Render).
// Aceita: Bearer JWT do Supabase, ou cabeçalho x-api-key (scripts/IAs).
const AUTH_SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SUPABASE_PUBLISHABLE_KEY =
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  (AUTH_SUPABASE_URL === "https://iisjwiirbmfskysyullc.supabase.co"
    ? "sb_publishable_7ooJ9NbGPPANWm-eP8kAhw_uYXz56Rd"
    : "");
const AUTH_ENABLED =
  Boolean(AUTH_SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY) &&
  process.env.DISABLE_AUTH !== "true";
const API_KEY = process.env.API_KEY;
const ALLOWED_EMAILS = (process.env.ALLOWED_EMAILS || "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);
const tokenCache = new Map();

function safeEqual(a, b) {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

function parseJwtExpMs(token) {
  try {
    const parts = String(token).split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

async function verifyToken(token) {
  const jwtExpMs = parseJwtExpMs(token);
  if (jwtExpMs && jwtExpMs <= Date.now()) return null;

  const cached = tokenCache.get(token);
  if (cached && cached.exp > Date.now()) return cached.user;
  const res = await fetch(`${AUTH_SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}` }
  });
  if (!res.ok) return null;
  const user = await res.json();
  if (tokenCache.size > 500) tokenCache.clear();
  const cacheUntil = jwtExpMs ? Math.min(Date.now() + 60_000, jwtExpMs) : Date.now() + 60_000;
  tokenCache.set(token, { user, exp: cacheUntil });
  return user;
}

app.get("/api/config", (req, res) => {
  res.json({
    authEnabled: AUTH_ENABLED,
    supabaseUrl: AUTH_ENABLED ? AUTH_SUPABASE_URL : null,
    supabasePublishableKey: AUTH_ENABLED ? SUPABASE_PUBLISHABLE_KEY : null
  });
});

app.use("/api", async (req, res, next) => {
  if (!AUTH_ENABLED || req.path === "/config") return next();

  const apiKey = req.get("x-api-key");
  if (API_KEY && apiKey && safeEqual(apiKey, API_KEY)) return next();

  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ")
    ? header.slice(7)
    : req.path === "/events"
      ? req.query.access_token
      : null;
  if (!token) return res.status(401).json({ error: "Não autenticado" });

  try {
    const user = await verifyToken(token);
    if (!user) return res.status(401).json({ error: "Sessão inválida ou expirada" });
    if (ALLOWED_EMAILS.length && !ALLOWED_EMAILS.includes(String(user.email || "").toLowerCase())) {
      return res.status(403).json({ error: "Este e-mail não tem acesso" });
    }
    req.user = user;
    next();
  } catch (e) {
    res.status(503).json({ error: "Falha ao validar sessão" });
  }
});

await getDb();

function getOwnerId(req) {
  if (req.user?.id) return req.user.id;
  if (AUTH_ENABLED) return process.env.API_KEY_OWNER_ID || DEFAULT_OWNER_ID;
  return req.get("x-owner-id") || DEFAULT_OWNER_ID;
}

async function assertOwnedRefs(ownerId, { project_id, folder_id, parent_id }) {
  if (project_id) {
    const proj = (await queryAll("SELECT id FROM projects WHERE id = ? AND owner_id = ?", [project_id, ownerId]))[0];
    if (!proj) return false;
  }
  if (folder_id) {
    const folder = (await queryAll("SELECT id FROM folders WHERE id = ? AND owner_id = ?", [folder_id, ownerId]))[0];
    if (!folder) return false;
  }
  if (parent_id) {
    const parent = (await queryAll("SELECT id FROM folders WHERE id = ? AND owner_id = ?", [parent_id, ownerId]))[0];
    if (!parent) return false;
  }
  return true;
}

// Server-Sent Events (SSE) para notificar o frontend em tempo real (por usuário)
const sseClients = new Set();

function broadcastEvent(ownerId, action, payload = {}) {
  const msg = `event: workspace_updated\ndata: ${JSON.stringify({ action, ...payload, ts: Date.now() })}\n\n`;
  for (const client of sseClients) {
    if (client.ownerId === ownerId) client.res.write(msg);
  }
}

app.get("/api/events", (req, res) => {
  const ownerId = getOwnerId(req);
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

  const client = { res, ownerId };
  sseClients.add(client);
  const heartbeat = setInterval(() => res.write(": ping\n\n"), 25000);

  req.on("close", () => {
    clearInterval(heartbeat);
    sseClients.delete(client);
  });
});

// Link compartilhável público (HTML direto ou Markdown formatado)
app.get("/view/:id", async (req, res) => {
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ?", [req.params.id]))[0];
  if (!existing) return res.status(404).send("<h1>Artefato não encontrado</h1>");
  const content = await readStorageFile(existing.storage_key);

  if (existing.type === "html") {
    res.setHeader("Content-Security-Policy", "sandbox allow-scripts allow-forms allow-popups");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.send(content);
  }

  const esc = (s) =>
    String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.send(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${esc(existing.title)}</title><style>body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:40px auto;padding:0 24px 60px;line-height:1.7;color:#1e293b;background:#f8fafc}article{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:32px;white-space:pre-wrap}</style></head><body><article><h1>${esc(existing.title)}</h1><div>${esc(content)}</div></article></body></html>`);
});

// Workspace completo do usuário (projetos, pastas e artefatos com conteúdo)
app.get("/api/workspace", async (req, res) => {
  const ownerId = getOwnerId(req);
  await ensureUserStarterProject(ownerId);
  const projects = await queryAll("SELECT * FROM projects WHERE owner_id = ? ORDER BY created_at ASC", [ownerId]);
  const folders = await queryAll("SELECT * FROM folders WHERE owner_id = ? ORDER BY created_at DESC", [ownerId]);
  const rawArtifacts = await queryAll("SELECT * FROM artifacts WHERE owner_id = ? ORDER BY updated_at DESC", [ownerId]);
  const artifacts = await Promise.all(
    rawArtifacts.map(async (a) => ({
      ...a,
      content: await readStorageFile(a.storage_key)
    }))
  );
  res.json({ projects, folders, artifacts });
});

// Criar projeto
app.post("/api/projects", async (req, res) => {
  const ownerId = getOwnerId(req);
  const { name, color = "#059669" } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: "Nome obrigatório" });
  const id = `proj-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  await runSql("INSERT INTO projects (id, owner_id, name, color, created_at) VALUES (?, ?, ?, ?, ?)", [id, ownerId, name.trim(), color, now]);
  persistDb();
  broadcastEvent(ownerId, "project_created", { title: name.trim(), message: `Projeto "${name.trim()}" criado` });
  res.status(201).json({ id, owner_id: ownerId, name: name.trim(), color, created_at: now });
});

// Editar nome/cor do projeto
app.patch("/api/projects/:id", async (req, res) => {
  const ownerId = getOwnerId(req);
  const existing = (await queryAll("SELECT * FROM projects WHERE id = ? AND owner_id = ?", [req.params.id, ownerId]))[0];
  if (!existing) return res.status(404).json({ error: "Projeto não encontrado" });
  const name = req.body.name?.trim() || existing.name;
  const color = req.body.color || existing.color;
  await runSql("UPDATE projects SET name = ?, color = ? WHERE id = ? AND owner_id = ?", [name, color, existing.id, ownerId]);
  persistDb();
  broadcastEvent(ownerId, "project_updated", { title: name, message: `Projeto "${name}" atualizado` });
  res.json({ ...existing, name, color });
});

// Criar pasta (independente de projeto)
app.post("/api/folders", async (req, res) => {
  const ownerId = getOwnerId(req);
  const { project_id = null, parent_id = null, name, color = "#059669" } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: "Nome obrigatório" });
  if (!(await assertOwnedRefs(ownerId, { project_id, parent_id }))) {
    return res.status(403).json({ error: "Projeto ou pasta de origem sem permissão" });
  }
  const id = `f-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  await runSql(
    "INSERT INTO folders (id, owner_id, project_id, parent_id, name, color, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [id, ownerId, project_id, parent_id, name.trim(), color, now]
  );
  persistDb();
  broadcastEvent(ownerId, "folder_created", { title: name.trim(), message: `Pasta "${name.trim()}" criada` });
  res.status(201).json({ id, owner_id: ownerId, project_id, parent_id, name: name.trim(), color, created_at: now });
});

// Sugerir nome de pasta a partir de 2+ artefatos
app.post("/api/folders/suggest", (req, res) => {
  const { titles = [] } = req.body;
  res.json({ suggestedName: suggestFolderName(titles) });
});

// Agrupar artefatos em uma nova pasta (Juntar = Pasta)
app.post("/api/folders/group", async (req, res) => {
  const ownerId = getOwnerId(req);
  const { artifactIds = [], name, project_id = null, parent_id = null, color = "#059669" } = req.body;
  if (!Array.isArray(artifactIds) || artifactIds.length < 2 || !name?.trim()) {
    return res.status(400).json({ error: "Informe ao menos 2 artefatos e o nome da pasta" });
  }
  if (!(await assertOwnedRefs(ownerId, { project_id, parent_id }))) {
    return res.status(403).json({ error: "Projeto ou pasta de origem sem permissão" });
  }

  const folderId = `f-${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  await runSql(
    "INSERT INTO folders (id, owner_id, project_id, parent_id, name, color, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [folderId, ownerId, project_id, parent_id, name.trim(), color, now]
  );

  for (const id of artifactIds) {
    await runSql("UPDATE artifacts SET folder_id = ?, updated_at = ? WHERE id = ? AND owner_id = ?", [
      folderId,
      now,
      id,
      ownerId
    ]);
  }

  persistDb();
  broadcastEvent(ownerId, "folder_grouped", { title: name.trim(), message: `Pasta "${name.trim()}" criada` });
  res.status(201).json({ id: folderId, owner_id: ownerId, project_id, parent_id, name: name.trim(), color, created_at: now });
});

async function archiveAndUpdateArtifact(existing, newContent, newTitle, note = "Edição") {
  const now = new Date().toISOString();
  const prevVersion = existing.current_version || 1;
  const prevContent = await readStorageFile(existing.storage_key);
  const versionId = `ver-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const versionKey = `${existing.id}_v${prevVersion}_${Date.now()}.${existing.type}`;

  await saveStorageFile(versionKey, prevContent);
  await runSql(
    "INSERT INTO artifact_versions (id, artifact_id, version_number, storage_key, note, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [versionId, existing.id, prevVersion, versionKey, note, now]
  );

  const nextVersion = prevVersion + 1;
  const title = newTitle !== undefined ? newTitle.trim() : existing.title;
  const snippet = extractSnippet(existing.type, newContent);

  await saveStorageFile(existing.storage_key, newContent);
  await runSql(
    "UPDATE artifacts SET title = ?, snippet = ?, current_version = ?, updated_at = ? WHERE id = ?",
    [title, snippet, nextVersion, now, existing.id]
  );
  persistDb();

  return {
    ...existing,
    title,
    snippet,
    current_version: nextVersion,
    updated_at: now,
    content: newContent
  };
}

// Upload em lote (multipart/form-data) ou criação via JSON (com detecção de conflito)
app.post("/api/artifacts/batch", upload.array("files"), async (req, res) => {
  const ownerId = getOwnerId(req);
  const rawProj = req.body.project_id;
  const projectId = rawProj && rawProj !== "null" && rawProj !== "all" ? rawProj : null;
  const folderId = req.body.folder_id && req.body.folder_id !== "null" ? req.body.folder_id : null;
  if (!(await assertOwnedRefs(ownerId, { project_id: projectId, folder_id: folderId }))) {
    return res.status(403).json({ error: "Projeto ou pasta sem permissão" });
  }
  const checkConflicts = req.body.conflictMode === "check";
  const now = new Date().toISOString();
  const created = [];
  const conflicts = [];

  if (req.files && req.files.length > 0) {
    const projectArtifacts = checkConflicts
      ? await queryAll("SELECT * FROM artifacts WHERE project_id = ? AND owner_id = ?", [projectId, ownerId])
      : [];

    for (const file of req.files) {
      const lower = file.originalname.toLowerCase();
      const type = lower.endsWith(".md") || lower.endsWith(".markdown") ? "md" : "html";
      const content = file.buffer.toString("utf-8");
      const title = extractTitle(file.originalname, type, content);

      if (checkConflicts) {
        const base = normalizeBaseName(title);
        const match = projectArtifacts.find(
          (a) => a.type === type && normalizeBaseName(a.title) === base
        );
        if (match) {
          conflicts.push({
            existingArtifact: { id: match.id, title: match.title, current_version: match.current_version || 1 },
            incoming: { title, type, content }
          });
          continue;
        }
      }

      const id = `a-${crypto.randomUUID()}`;
      const key = `${id}.${type}`;
      const snippet = extractSnippet(type, content);

      await saveStorageFile(key, content);
      await runSql(
        "INSERT INTO artifacts (id, owner_id, project_id, folder_id, type, title, storage_key, snippet, current_version, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)",
        [id, ownerId, projectId, folderId, type, title, key, snippet, now]
      );
      created.push({ id, owner_id: ownerId, project_id: projectId, folder_id: folderId, type, title, storage_key: key, snippet, current_version: 1, updated_at: now, content });
    }
  } else if (req.body.title) {
    const type = req.body.type === "md" ? "md" : "html";
    const content = req.body.content || "";
    const id = `a-${crypto.randomUUID()}`;
    const key = `${id}.${type}`;
    const snippet = extractSnippet(type, content);
    await saveStorageFile(key, content);
    await runSql(
      "INSERT INTO artifacts (id, owner_id, project_id, folder_id, type, title, storage_key, snippet, current_version, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)",
      [id, ownerId, projectId, folderId, type, req.body.title.trim(), key, snippet, now]
    );
    created.push({ id, owner_id: ownerId, project_id: projectId, folder_id: folderId, type, title: req.body.title.trim(), storage_key: key, snippet, current_version: 1, updated_at: now, content });
  }

  persistDb();
  if (created.length > 0) {
    broadcastEvent(ownerId, "artifact_created", {
      artifactId: created[0].id,
      title: created[0].title,
      message: created.length === 1 ? `"${created[0].title}" adicionado` : `${created.length} artefatos adicionados`
    });
  }
  res.status(201).json({ artifacts: created, conflicts });
});

// Ler artefato individual
app.get("/api/artifacts/:id", async (req, res) => {
  const ownerId = getOwnerId(req);
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ? AND owner_id = ?", [req.params.id, ownerId]))[0];
  if (!existing) return res.status(404).json({ error: "Artefato não encontrado" });
  res.json({ ...existing, content: await readStorageFile(existing.storage_key) });
});

// Download do arquivo original (.html / .md)
app.get("/api/artifacts/:id/download", async (req, res) => {
  const ownerId = getOwnerId(req);
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ? AND owner_id = ?", [req.params.id, ownerId]))[0];
  if (!existing) return res.status(404).json({ error: "Artefato não encontrado" });
  const content = await readStorageFile(existing.storage_key);
  const ext = `.${existing.type}`;
  const filename = existing.title.toLowerCase().endsWith(ext) ? existing.title : `${existing.title}${ext}`;
  res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(filename)}"`);
  res.setHeader("Content-Type", existing.type === "html" ? "text/html; charset=utf-8" : "text/markdown; charset=utf-8");
  res.send(content);
});

// Listar histórico de versões
app.get("/api/artifacts/:id/versions", async (req, res) => {
  const ownerId = getOwnerId(req);
  const existing = (await queryAll("SELECT id FROM artifacts WHERE id = ? AND owner_id = ?", [req.params.id, ownerId]))[0];
  if (!existing) return res.status(404).json({ error: "Artefato não encontrado" });
  const raw = await queryAll(
    "SELECT id, artifact_id, version_number, storage_key, note, created_at FROM artifact_versions WHERE artifact_id = ? ORDER BY version_number DESC",
    [req.params.id]
  );
  const versions = await Promise.all(
    raw.map(async ({ storage_key, ...v }) => ({
      ...v,
      content: await readStorageFile(storage_key)
    }))
  );
  res.json({ versions });
});

// Editar conteúdo (cria nova versão preservando a anterior)
app.put("/api/artifacts/:id", async (req, res) => {
  const ownerId = getOwnerId(req);
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ? AND owner_id = ?", [req.params.id, ownerId]))[0];
  if (!existing) return res.status(404).json({ error: "Artefato não encontrado" });
  if (typeof req.body.content !== "string") {
    return res.status(400).json({ error: "Campo content obrigatório" });
  }
  const updated = await archiveAndUpdateArtifact(existing, req.body.content, req.body.title, req.body.note || "Edição");
  broadcastEvent(ownerId, "artifact_updated", {
    artifactId: updated.id,
    title: updated.title,
    version: updated.current_version,
    message: `"${updated.title}" atualizado para v${updated.current_version}`
  });
  res.json(updated);
});

// Restaurar uma versão anterior
app.post("/api/artifacts/:id/restore/:versionId", async (req, res) => {
  const ownerId = getOwnerId(req);
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ? AND owner_id = ?", [req.params.id, ownerId]))[0];
  const version = (await queryAll("SELECT * FROM artifact_versions WHERE id = ? AND artifact_id = ?", [
    req.params.versionId,
    req.params.id
  ]))[0];
  if (!existing || !version) return res.status(404).json({ error: "Versão não encontrada" });

  const oldContent = await readStorageFile(version.storage_key);
  const updated = await archiveAndUpdateArtifact(existing, oldContent, existing.title, `Restaurado da v${version.version_number}`);
  broadcastEvent(ownerId, "artifact_restored", {
    artifactId: updated.id,
    title: updated.title,
    version: updated.current_version,
    message: `"${updated.title}" restaurado como v${updated.current_version}`
  });
  res.json(updated);
});

// Mover ou reclassificar artefato
app.patch("/api/artifacts/:id", async (req, res) => {
  const ownerId = getOwnerId(req);
  const { id } = req.params;
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ? AND owner_id = ?", [id, ownerId]))[0];
  if (!existing) return res.status(404).json({ error: "Artefato não encontrado" });

  const folder_id = req.body.folder_id !== undefined ? req.body.folder_id : existing.folder_id;
  const project_id = req.body.project_id !== undefined ? req.body.project_id : existing.project_id;
  if (!(await assertOwnedRefs(ownerId, { project_id, folder_id }))) {
    return res.status(403).json({ error: "Projeto ou pasta de destino sem permissão" });
  }
  const title = req.body.title !== undefined ? req.body.title : existing.title;
  const now = new Date().toISOString();

  await runSql("UPDATE artifacts SET folder_id = ?, project_id = ?, title = ?, updated_at = ? WHERE id = ? AND owner_id = ?", [
    folder_id,
    project_id,
    title,
    now,
    id,
    ownerId
  ]);
  persistDb();
  broadcastEvent(ownerId, "artifact_moved", { artifactId: id, title, message: `"${title}" atualizado` });
  res.json({ ...existing, folder_id, project_id, title, updated_at: now });
});

// Excluir artefato
app.delete("/api/artifacts/:id", async (req, res) => {
  const ownerId = getOwnerId(req);
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ? AND owner_id = ?", [req.params.id, ownerId]))[0];
  if (existing) {
    const versions = await queryAll("SELECT storage_key FROM artifact_versions WHERE artifact_id = ?", [req.params.id]);
    for (const v of versions) {
      await deleteStorageFile(v.storage_key);
    }
    await deleteStorageFile(existing.storage_key);
    await runSql("DELETE FROM artifacts WHERE id = ? AND owner_id = ?", [req.params.id, ownerId]);
    persistDb();
    broadcastEvent(ownerId, "artifact_deleted", { artifactId: req.params.id, title: existing.title, message: `"${existing.title}" removido` });
  }
  res.json({ ok: true });
});

// Excluir pasta (move filhos para parent_id da pasta para não perder arquivos)
app.delete("/api/folders/:id", async (req, res) => {
  const ownerId = getOwnerId(req);
  const folder = (await queryAll("SELECT * FROM folders WHERE id = ? AND owner_id = ?", [req.params.id, ownerId]))[0];
  if (folder) {
    await runSql("UPDATE artifacts SET folder_id = ? WHERE folder_id = ? AND owner_id = ?", [folder.parent_id, folder.id, ownerId]);
    await runSql("UPDATE folders SET parent_id = ? WHERE parent_id = ? AND owner_id = ?", [folder.parent_id, folder.id, ownerId]);
    await runSql("DELETE FROM folders WHERE id = ? AND owner_id = ?", [folder.id, ownerId]);
    persistDb();
    broadcastEvent(ownerId, "folder_deleted", { title: folder.name, message: `Pasta "${folder.name}" removida` });
  }
  res.json({ ok: true });
});

// Servir frontend React buildado em produção (Render)
if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(FRONTEND_DIST, "index.html"));
  });
}

// Middleware global de tratamento de erros (evita vazar stack traces)
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || (err.code === "LIMIT_FILE_SIZE" ? 413 : 500);
  const message = status >= 500 ? "Erro interno do servidor" : err.message || "Requisição inválida";
  res.status(status).json({ error: message });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Artifact Drive API running on http://localhost:${PORT}`);
});
