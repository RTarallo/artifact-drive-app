import initSqlJs from "sql.js";
import pg from "pg";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { extractSnippet } from "./suggest.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT_DIR, "data");
const STORAGE_DIR = path.join(ROOT_DIR, "storage");
const DB_PATH = path.join(DATA_DIR, "artifact-drive.sqlite");

export const DEFAULT_OWNER_ID = "bafe108d-c8b1-44ef-8b85-da45aad1aaee";

const USE_PG = Boolean(process.env.DATABASE_URL);
const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY;
const SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || "artifacts";
const USE_SUPABASE_STORAGE = Boolean(SUPABASE_URL && SUPABASE_KEY);

async function sbFetch(endpoint, options = {}) {
  return fetch(`${SUPABASE_URL}/storage/v1${endpoint}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      ...(options.headers || {})
    }
  });
}

let sqliteDb = null;
let pgPool = null;

function toPgParams(sql) {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

export async function getDb() {
  if (USE_PG) {
    if (pgPool) return pgPool;
    pgPool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    });

    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL DEFAULT '${DEFAULT_OWNER_ID}',
        name TEXT NOT NULL,
        color TEXT NOT NULL DEFAULT '#E63888',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS folders (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL DEFAULT '${DEFAULT_OWNER_ID}',
        project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
        parent_id TEXT,
        name TEXT NOT NULL,
        color TEXT NOT NULL DEFAULT '#1A73E8',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS artifacts (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL DEFAULT '${DEFAULT_OWNER_ID}',
        project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
        folder_id TEXT,
        type TEXT NOT NULL CHECK(type IN ('html', 'md')),
        title TEXT NOT NULL,
        storage_key TEXT NOT NULL,
        snippet TEXT NOT NULL DEFAULT '',
        current_version INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS artifact_versions (
        id TEXT PRIMARY KEY,
        artifact_id TEXT NOT NULL REFERENCES artifacts(id) ON DELETE CASCADE,
        version_number INTEGER NOT NULL,
        storage_key TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS tags (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE
      );
      CREATE TABLE IF NOT EXISTS artifact_tags (
        artifact_id TEXT NOT NULL REFERENCES artifacts(id) ON DELETE CASCADE,
        tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY (artifact_id, tag_id)
      );
    `);

    await pgPool.query(`
      ALTER TABLE projects ADD COLUMN IF NOT EXISTS owner_id TEXT NOT NULL DEFAULT '${DEFAULT_OWNER_ID}';
      ALTER TABLE folders ADD COLUMN IF NOT EXISTS owner_id TEXT NOT NULL DEFAULT '${DEFAULT_OWNER_ID}';
      ALTER TABLE artifacts ADD COLUMN IF NOT EXISTS owner_id TEXT NOT NULL DEFAULT '${DEFAULT_OWNER_ID}';
      ALTER TABLE folders ALTER COLUMN project_id DROP NOT NULL;
      ALTER TABLE artifacts ALTER COLUMN project_id DROP NOT NULL;
    `);

    if (USE_SUPABASE_STORAGE) {
      await sbFetch("/bucket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: SUPABASE_BUCKET, name: SUPABASE_BUCKET, public: false })
      }).catch(() => {});
    }

    await seedIfEmpty();
    return pgPool;
  }

  if (sqliteDb) return sqliteDb;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(STORAGE_DIR, { recursive: true });

  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    sqliteDb = new SQL.Database(fs.readFileSync(DB_PATH));
  } else {
    sqliteDb = new SQL.Database();
  }

  sqliteDb.run(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#E63888',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS folders (
      id TEXT PRIMARY KEY,
      project_id TEXT,
      parent_id TEXT,
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#1A73E8',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS artifacts (
      id TEXT PRIMARY KEY,
      project_id TEXT,
      folder_id TEXT,
      type TEXT NOT NULL CHECK(type IN ('html', 'md')),
      title TEXT NOT NULL,
      storage_key TEXT NOT NULL,
      snippet TEXT NOT NULL DEFAULT '',
      current_version INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS artifact_versions (
      id TEXT PRIMARY KEY,
      artifact_id TEXT NOT NULL,
      version_number INTEGER NOT NULL,
      storage_key TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (artifact_id) REFERENCES artifacts(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE
    );
    CREATE TABLE IF NOT EXISTS artifact_tags (
      artifact_id TEXT NOT NULL,
      tag_id TEXT NOT NULL,
      PRIMARY KEY (artifact_id, tag_id),
      FOREIGN KEY (artifact_id) REFERENCES artifacts(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );
  `);

  const cols = (await queryAll("PRAGMA table_info(artifacts)")).map((c) => c.name);
  if (!cols.includes("current_version")) {
    sqliteDb.run("ALTER TABLE artifacts ADD COLUMN current_version INTEGER NOT NULL DEFAULT 1;");
  }
  for (const tbl of ["projects", "folders", "artifacts"]) {
    const tCols = (await queryAll(`PRAGMA table_info(${tbl})`)).map((c) => c.name);
    if (!tCols.includes("owner_id")) {
      sqliteDb.run(`ALTER TABLE ${tbl} ADD COLUMN owner_id TEXT NOT NULL DEFAULT '${DEFAULT_OWNER_ID}';`);
    }
  }

  await seedIfEmpty();
  persistDb();
  return sqliteDb;
}

export function persistDb() {
  if (USE_PG || !sqliteDb) return;
  const data = sqliteDb.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

export async function saveStorageFile(key, content) {
  if (USE_SUPABASE_STORAGE) {
    const contentType = key.endsWith(".html") ? "text/html; charset=utf-8" : "text/markdown; charset=utf-8";
    const res = await sbFetch(`/object/${SUPABASE_BUCKET}/${key}`, {
      method: "POST",
      headers: { "Content-Type": contentType, "x-upsert": "true" },
      body: content
    });
    if (!res.ok) throw new Error(`Supabase Storage upload error: ${await res.text()}`);
    return;
  }
  const fullPath = path.join(STORAGE_DIR, key);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, "utf-8");
}

export async function readStorageFile(key) {
  if (!key) return "";
  if (USE_SUPABASE_STORAGE) {
    const res = await sbFetch(`/object/${SUPABASE_BUCKET}/${key}`);
    if (!res.ok) return "";
    return await res.text();
  }
  const fullPath = path.join(STORAGE_DIR, key);
  if (!fs.existsSync(fullPath)) return "";
  return fs.readFileSync(fullPath, "utf-8");
}

export async function deleteStorageFile(key) {
  if (!key) return;
  if (USE_SUPABASE_STORAGE) {
    await sbFetch(`/object/${SUPABASE_BUCKET}/${key}`, { method: "DELETE" });
    return;
  }
  const fullPath = path.join(STORAGE_DIR, key);
  if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
}

export async function queryAll(sql, params = []) {
  if (USE_PG) {
    const res = await pgPool.query(toPgParams(sql), params);
    return res.rows;
  }
  const stmt = sqliteDb.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export async function runSql(sql, params = []) {
  if (USE_PG) {
    await pgPool.query(toPgParams(sql), params);
    return;
  }
  const stmt = sqliteDb.prepare(sql);
  stmt.run(params);
  stmt.free();
}

export async function ensureUserStarterProject(ownerId) {
  const existing = await queryAll("SELECT id FROM projects WHERE owner_id = ? LIMIT 1", [ownerId]);
  if (existing.length > 0) return;
  const now = new Date().toISOString();
  const id = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await runSql(
    "INSERT INTO projects (id, owner_id, name, color, created_at) VALUES (?, ?, ?, ?, ?)",
    [id, ownerId, "Meu Projeto", "#059669", now]
  );
  persistDb();
}

async function seedIfEmpty() {
  const rows = await queryAll("SELECT COUNT(*) AS c FROM projects");
  const count = Number(rows[0]?.c || 0);
  if (count > 0) return;

  const now = new Date().toISOString();

  const projects = [
    ["proj-1", "Agente de Atendimento", "#E63888", now],
    ["proj-2", "Arquitetura Cloud", "#4F46E5", now],
    ["proj-3", "Design System", "#10B981", now]
  ];
  for (const p of projects) {
    await runSql("INSERT INTO projects (id, name, color, created_at) VALUES (?, ?, ?, ?)", p);
  }

  const folders = [
    ["f-1", "proj-1", null, "Fluxos v1", "#5F6368", now],
    ["f-2", "proj-2", null, "Diagramas Infra", "#7F56D9", now]
  ];
  for (const f of folders) {
    await runSql("INSERT INTO folders (id, project_id, parent_id, name, color, created_at) VALUES (?, ?, ?, ?, ?, ?)", f);
  }

  const sampleHtmlFlow = `<!DOCTYPE html><html><head><style>
    body{margin:0;font-family:system-ui,sans-serif;background:#FAF9FC;background-image:radial-gradient(#D9D2E9 1.3px,transparent 1.3px);background-size:20px 20px;padding:36px;color:#1D1B4B}
    .hdr{background:#fff;border:1px solid #EAE6F3;border-top:4px solid #E63888;border-radius:16px;padding:24px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:center}
    .grid{display:flex;gap:24px;align-items:center;background:rgba(255,255,255,0.65);border:1.5px solid #EAE6F3;border-radius:24px;padding:32px}
    .card{flex:1;background:#fff;border:1px solid #EAE6F3;border-top:4px solid #4F46E5;border-radius:16px;padding:20px;box-shadow:0 8px 20px rgba(29,27,75,.06)}
    .card.pink{border-top-color:#E63888}.card.green{border-top-color:#16A34A}
    h2{margin:0 0 8px;font-size:19px}p{margin:0;color:#4A476E;font-size:14px}
    .arrow{font-size:26px;color:#E63888;font-weight:bold}
  </style></head><body>
    <div class="hdr"><div><strong style="color:#E63888;font-size:12px">BLUEPRINT</strong><h1 style="margin:4px 0 0;font-size:26px">Fluxo de Atendimento IA</h1></div><div style="font-weight:700;font-size:18px">94% Resolução</div></div>
    <div class="grid">
      <div class="card pink"><h2>1. Entrada</h2><p>Webhook WhatsApp & Web</p></div><div class="arrow">→</div>
      <div class="card"><h2>2. Classificador</h2><p>Intent Router + Score</p></div><div class="arrow">→</div>
      <div class="card"><h2>3. Orquestrador</h2><p>RAG + Tool Calling</p></div><div class="arrow">→</div>
      <div class="card green"><h2>4. Resposta</h2><p>Entrega formatada</p></div>
    </div>
  </body></html>`;

  const sampleHtmlDark = `<!DOCTYPE html><html><head><style>
    body{margin:0;font-family:system-ui,sans-serif;background:#0B0F17;background-image:radial-gradient(#1E293B 1.3px,transparent 1.3px);background-size:20px 20px;padding:36px;color:#F8FAFC}
    .hdr{background:#111827;border:1px solid #1F2937;border-top:4px solid #38BDF8;border-radius:16px;padding:24px;margin-bottom:24px}
    .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
    .card{background:#111827;border:1px solid #1F2937;border-left:5px solid #A78BFA;border-radius:16px;padding:22px}
    .card.cyan{border-left-color:#38BDF8}.card.green{border-left-color:#34D399}
    h2{margin:0 0 8px;font-size:20px}p{margin:0;color:#94A3B8;font-size:15px}
  </style></head><body>
    <div class="hdr"><strong style="color:#38BDF8;font-size:13px">INFRAESTRUTURA</strong><h1 style="margin:6px 0 0;font-size:28px">Mapa de Microsserviços</h1></div>
    <div class="grid">
      <div class="card cyan"><h2>API Gateway</h2><p>Rate limit, JWT & Roteamento</p></div>
      <div class="card"><h2>Worker Queue</h2><p>Processamento assíncrono</p></div>
      <div class="card green"><h2>Vector DB</h2><p>Embeddings & Busca Semântica</p></div>
    </div>
  </body></html>`;

  const seedArtifacts = [
    {
      id: "a-1", project_id: "proj-1", folder_id: null, type: "html",
      title: "Fluxo de Atendimento IA", key: "a-1.html", content: sampleHtmlFlow
    },
    {
      id: "a-2", project_id: "proj-1", folder_id: null, type: "md",
      title: "PRD — Agente de Atendimento.md", key: "a-2.md",
      content: "# PRD — Agente de Atendimento\n\n## Objetivo\nReduzir o tempo médio de resposta para menos de **400ms** usando roteamento por intenção.\n\n## Etapas\n- Receber webhook do canal\n- Classificar confiança (`>= 0.80`)\n- Executar RAG ou acionar transbordo humano\n\n```json\n{\n  \"threshold\": 0.8,\n  \"fallback\": \"human_queue\"\n}\n```"
    },
    {
      id: "a-3", project_id: "proj-2", folder_id: null, type: "html",
      title: "Mapa de Microsserviços (Dark)", key: "a-3.html", content: sampleHtmlDark
    },
    {
      id: "a-4", project_id: "proj-3", folder_id: null, type: "md",
      title: "Guia de Design System.md", key: "a-4.md",
      content: "# Guia de Design System\n\nPadrão visual para artefatos:\n- **Editorial Magenta** para fluxos de produto\n- **Midnight Dark** para mapas de infraestrutura\n- **Cards limpos** com borda sutil e filete colorido"
    }
  ];

  for (const a of seedArtifacts) {
    await saveStorageFile(a.key, a.content);
    await runSql(
      "INSERT INTO artifacts (id, project_id, folder_id, type, title, storage_key, snippet, current_version, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)",
      [a.id, a.project_id, a.folder_id, a.type, a.title, a.key, extractSnippet(a.type, a.content), now]
    );
  }
}
