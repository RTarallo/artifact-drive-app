import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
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

await getDb();

// Workspace completo (projetos, pastas e artefatos com conteúdo)
app.get("/api/workspace", async (req, res) => {
  const projects = await queryAll("SELECT * FROM projects ORDER BY created_at ASC");
  const folders = await queryAll("SELECT * FROM folders ORDER BY created_at DESC");
  const rawArtifacts = await queryAll("SELECT * FROM artifacts ORDER BY updated_at DESC");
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
  const { name, color = "#E63888" } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: "Nome obrigatório" });
  const id = `proj-${Date.now()}`;
  const now = new Date().toISOString();
  await runSql("INSERT INTO projects (id, name, color, created_at) VALUES (?, ?, ?, ?)", [id, name.trim(), color, now]);
  persistDb();
  res.status(201).json({ id, name: name.trim(), color, created_at: now });
});

// Criar pasta
app.post("/api/folders", async (req, res) => {
  const { project_id, parent_id = null, name, color = "#1A73E8" } = req.body;
  if (!name?.trim() || !project_id) return res.status(400).json({ error: "Dados inválidos" });
  const id = `f-${Date.now()}`;
  const now = new Date().toISOString();
  await runSql(
    "INSERT INTO folders (id, project_id, parent_id, name, color, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [id, project_id, parent_id, name.trim(), color, now]
  );
  persistDb();
  res.status(201).json({ id, project_id, parent_id, name: name.trim(), color, created_at: now });
});

// Sugerir nome de pasta a partir de 2+ artefatos
app.post("/api/folders/suggest", (req, res) => {
  const { titles = [] } = req.body;
  res.json({ suggestedName: suggestFolderName(titles) });
});

// Agrupar artefatos em uma nova pasta (Juntar = Pasta)
app.post("/api/folders/group", async (req, res) => {
  const { artifactIds = [], name, project_id, parent_id = null, color = "#1A73E8" } = req.body;
  if (!Array.isArray(artifactIds) || artifactIds.length < 2 || !name?.trim()) {
    return res.status(400).json({ error: "Informe ao menos 2 artefatos e o nome da pasta" });
  }

  const folderId = `f-${Date.now()}`;
  const now = new Date().toISOString();

  await runSql(
    "INSERT INTO folders (id, project_id, parent_id, name, color, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [folderId, project_id, parent_id, name.trim(), color, now]
  );

  for (const id of artifactIds) {
    await runSql("UPDATE artifacts SET folder_id = ?, project_id = ?, updated_at = ? WHERE id = ?", [
      folderId,
      project_id,
      now,
      id
    ]);
  }

  persistDb();
  res.status(201).json({ id: folderId, project_id, parent_id, name: name.trim(), color, created_at: now });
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
  const projectId = req.body.project_id || "proj-1";
  const folderId = req.body.folder_id && req.body.folder_id !== "null" ? req.body.folder_id : null;
  const checkConflicts = req.body.conflictMode === "check";
  const now = new Date().toISOString();
  const created = [];
  const conflicts = [];

  if (req.files && req.files.length > 0) {
    const projectArtifacts = checkConflicts
      ? await queryAll("SELECT * FROM artifacts WHERE project_id = ?", [projectId])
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

      const id = `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const key = `${id}.${type}`;
      const snippet = extractSnippet(type, content);

      await saveStorageFile(key, content);
      await runSql(
        "INSERT INTO artifacts (id, project_id, folder_id, type, title, storage_key, snippet, current_version, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)",
        [id, projectId, folderId, type, title, key, snippet, now]
      );
      created.push({ id, project_id: projectId, folder_id: folderId, type, title, storage_key: key, snippet, current_version: 1, updated_at: now, content });
    }
  } else if (req.body.title) {
    const type = req.body.type === "md" ? "md" : "html";
    const content = req.body.content || "";
    const id = `a-${Date.now()}`;
    const key = `${id}.${type}`;
    const snippet = extractSnippet(type, content);
    await saveStorageFile(key, content);
    await runSql(
      "INSERT INTO artifacts (id, project_id, folder_id, type, title, storage_key, snippet, current_version, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)",
      [id, projectId, folderId, type, req.body.title.trim(), key, snippet, now]
    );
    created.push({ id, project_id: projectId, folder_id: folderId, type, title: req.body.title.trim(), storage_key: key, snippet, current_version: 1, updated_at: now, content });
  }

  persistDb();
  res.status(201).json({ artifacts: created, conflicts });
});

// Ler artefato individual
app.get("/api/artifacts/:id", async (req, res) => {
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ?", [req.params.id]))[0];
  if (!existing) return res.status(404).json({ error: "Artefato não encontrado" });
  res.json({ ...existing, content: await readStorageFile(existing.storage_key) });
});

// Download do arquivo original (.html / .md)
app.get("/api/artifacts/:id/download", async (req, res) => {
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ?", [req.params.id]))[0];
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
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ?", [req.params.id]))[0];
  if (!existing) return res.status(404).json({ error: "Artefato não encontrado" });
  if (typeof req.body.content !== "string") {
    return res.status(400).json({ error: "Campo content obrigatório" });
  }
  const updated = await archiveAndUpdateArtifact(existing, req.body.content, req.body.title, req.body.note || "Edição");
  res.json(updated);
});

// Restaurar uma versão anterior
app.post("/api/artifacts/:id/restore/:versionId", async (req, res) => {
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ?", [req.params.id]))[0];
  const version = (await queryAll("SELECT * FROM artifact_versions WHERE id = ? AND artifact_id = ?", [
    req.params.versionId,
    req.params.id
  ]))[0];
  if (!existing || !version) return res.status(404).json({ error: "Versão não encontrada" });

  const oldContent = await readStorageFile(version.storage_key);
  const updated = await archiveAndUpdateArtifact(existing, oldContent, existing.title, `Restaurado da v${version.version_number}`);
  res.json(updated);
});

// Mover ou reclassificar artefato
app.patch("/api/artifacts/:id", async (req, res) => {
  const { id } = req.params;
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ?", [id]))[0];
  if (!existing) return res.status(404).json({ error: "Artefato não encontrado" });

  const folder_id = req.body.folder_id !== undefined ? req.body.folder_id : existing.folder_id;
  const project_id = req.body.project_id !== undefined ? req.body.project_id : existing.project_id;
  const title = req.body.title !== undefined ? req.body.title : existing.title;
  const now = new Date().toISOString();

  await runSql("UPDATE artifacts SET folder_id = ?, project_id = ?, title = ?, updated_at = ? WHERE id = ?", [
    folder_id,
    project_id,
    title,
    now,
    id
  ]);
  persistDb();
  res.json({ ...existing, folder_id, project_id, title, updated_at: now });
});

// Excluir artefato
app.delete("/api/artifacts/:id", async (req, res) => {
  const existing = (await queryAll("SELECT * FROM artifacts WHERE id = ?", [req.params.id]))[0];
  if (existing) {
    await deleteStorageFile(existing.storage_key);
    await runSql("DELETE FROM artifacts WHERE id = ?", [req.params.id]);
    persistDb();
  }
  res.json({ ok: true });
});

// Excluir pasta (move filhos para parent_id da pasta para não perder arquivos)
app.delete("/api/folders/:id", async (req, res) => {
  const folder = (await queryAll("SELECT * FROM folders WHERE id = ?", [req.params.id]))[0];
  if (folder) {
    await runSql("UPDATE artifacts SET folder_id = ? WHERE folder_id = ?", [folder.parent_id, folder.id]);
    await runSql("UPDATE folders SET parent_id = ? WHERE parent_id = ?", [folder.parent_id, folder.id]);
    await runSql("DELETE FROM folders WHERE id = ?", [folder.id]);
    persistDb();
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

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Artifact Drive API running on http://localhost:${PORT}`);
});
