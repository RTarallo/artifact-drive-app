import express from "express";
import cors from "cors";
import multer from "multer";
import {
  getDb,
  persistDb,
  queryAll,
  runSql,
  saveStorageFile,
  readStorageFile,
  deleteStorageFile
} from "./db.js";
import { suggestFolderName, extractSnippet, extractTitle } from "./suggest.js";

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

app.use(cors());
app.use(express.json({ limit: "10mb" }));

await getDb();

// Workspace completo (projetos, pastas e artefatos com conteúdo)
app.get("/api/workspace", (req, res) => {
  const projects = queryAll("SELECT * FROM projects ORDER BY created_at ASC");
  const folders = queryAll("SELECT * FROM folders ORDER BY created_at DESC");
  const artifacts = queryAll("SELECT * FROM artifacts ORDER BY updated_at DESC").map((a) => ({
    ...a,
    content: readStorageFile(a.storage_key)
  }));
  res.json({ projects, folders, artifacts });
});

// Criar projeto
app.post("/api/projects", (req, res) => {
  const { name, color = "#E63888" } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: "Nome obrigatório" });
  const id = `proj-${Date.now()}`;
  const now = new Date().toISOString();
  runSql("INSERT INTO projects (id, name, color, created_at) VALUES (?, ?, ?, ?)", [id, name.trim(), color, now]);
  persistDb();
  res.status(201).json({ id, name: name.trim(), color, created_at: now });
});

// Criar pasta
app.post("/api/folders", (req, res) => {
  const { project_id, parent_id = null, name, color = "#1A73E8" } = req.body;
  if (!name?.trim() || !project_id) return res.status(400).json({ error: "Dados inválidos" });
  const id = `f-${Date.now()}`;
  const now = new Date().toISOString();
  runSql(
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
app.post("/api/folders/group", (req, res) => {
  const { artifactIds = [], name, project_id, parent_id = null, color = "#1A73E8" } = req.body;
  if (!Array.isArray(artifactIds) || artifactIds.length < 2 || !name?.trim()) {
    return res.status(400).json({ error: "Informe ao menos 2 artefatos e o nome da pasta" });
  }

  const folderId = `f-${Date.now()}`;
  const now = new Date().toISOString();

  runSql(
    "INSERT INTO folders (id, project_id, parent_id, name, color, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [folderId, project_id, parent_id, name.trim(), color, now]
  );

  artifactIds.forEach((id) => {
    runSql("UPDATE artifacts SET folder_id = ?, project_id = ?, updated_at = ? WHERE id = ?", [
      folderId,
      project_id,
      now,
      id
    ]);
  });

  persistDb();
  res.status(201).json({ id: folderId, project_id, parent_id, name: name.trim(), color, created_at: now });
});

// Upload em lote (multipart/form-data) ou criação via JSON
app.post("/api/artifacts/batch", upload.array("files"), (req, res) => {
  const projectId = req.body.project_id || "proj-1";
  const folderId = req.body.folder_id && req.body.folder_id !== "null" ? req.body.folder_id : null;
  const now = new Date().toISOString();
  const created = [];

  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const lower = file.originalname.toLowerCase();
      const type = lower.endsWith(".md") || lower.endsWith(".markdown") ? "md" : "html";
      const content = file.buffer.toString("utf-8");
      const id = `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const key = `${id}.${type}`;
      const title = extractTitle(file.originalname, type, content);
      const snippet = extractSnippet(type, content);

      saveStorageFile(key, content);
      runSql(
        "INSERT INTO artifacts (id, project_id, folder_id, type, title, storage_key, snippet, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [id, projectId, folderId, type, title, key, snippet, now]
      );
      created.push({ id, project_id: projectId, folder_id: folderId, type, title, storage_key: key, snippet, updated_at: now, content });
    }
  } else if (req.body.title) {
    const type = req.body.type === "md" ? "md" : "html";
    const content = req.body.content || "";
    const id = `a-${Date.now()}`;
    const key = `${id}.${type}`;
    const snippet = extractSnippet(type, content);
    saveStorageFile(key, content);
    runSql(
      "INSERT INTO artifacts (id, project_id, folder_id, type, title, storage_key, snippet, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [id, projectId, folderId, type, req.body.title.trim(), key, snippet, now]
    );
    created.push({ id, project_id: projectId, folder_id: folderId, type, title: req.body.title.trim(), storage_key: key, snippet, updated_at: now, content });
  }

  persistDb();
  res.status(201).json({ artifacts: created });
});

// Mover ou reclassificar artefato
app.patch("/api/artifacts/:id", (req, res) => {
  const { id } = req.params;
  const existing = queryAll("SELECT * FROM artifacts WHERE id = ?", [id])[0];
  if (!existing) return res.status(404).json({ error: "Artefato não encontrado" });

  const folder_id = req.body.folder_id !== undefined ? req.body.folder_id : existing.folder_id;
  const project_id = req.body.project_id !== undefined ? req.body.project_id : existing.project_id;
  const title = req.body.title !== undefined ? req.body.title : existing.title;
  const now = new Date().toISOString();

  runSql("UPDATE artifacts SET folder_id = ?, project_id = ?, title = ?, updated_at = ? WHERE id = ?", [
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
app.delete("/api/artifacts/:id", (req, res) => {
  const existing = queryAll("SELECT * FROM artifacts WHERE id = ?", [req.params.id])[0];
  if (existing) {
    deleteStorageFile(existing.storage_key);
    runSql("DELETE FROM artifacts WHERE id = ?", [req.params.id]);
    persistDb();
  }
  res.json({ ok: true });
});

// Excluir pasta (move filhos para parent_id da pasta para não perder arquivos)
app.delete("/api/folders/:id", (req, res) => {
  const folder = queryAll("SELECT * FROM folders WHERE id = ?", [req.params.id])[0];
  if (folder) {
    runSql("UPDATE artifacts SET folder_id = ? WHERE folder_id = ?", [folder.parent_id, folder.id]);
    runSql("UPDATE folders SET parent_id = ? WHERE parent_id = ?", [folder.parent_id, folder.id]);
    runSql("DELETE FROM folders WHERE id = ?", [folder.id]);
    persistDb();
  }
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Artifact Drive API running on http://localhost:${PORT}`);
});
