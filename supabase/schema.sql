-- Execute no SQL Editor do Supabase (opcional: o backend também cria se não existir)
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL DEFAULT 'bafe108d-c8b1-44ef-8b85-da45aad1aaee',
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#E63888',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS folders (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL DEFAULT 'bafe108d-c8b1-44ef-8b85-da45aad1aaee',
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  parent_id TEXT,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#1A73E8',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS artifacts (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL DEFAULT 'bafe108d-c8b1-44ef-8b85-da45aad1aaee',
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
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

-- Row Level Security (RLS): o backend usa SUPABASE_SERVICE_KEY (bypass),
-- enquanto chamadas diretas via SUPABASE_PUBLISHABLE_KEY ficam restritas ao dono.
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE artifact_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE artifact_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY projects_owner_policy ON projects
  FOR ALL USING (auth.uid()::text = owner_id) WITH CHECK (auth.uid()::text = owner_id);

CREATE POLICY folders_owner_policy ON folders
  FOR ALL USING (auth.uid()::text = owner_id) WITH CHECK (auth.uid()::text = owner_id);

CREATE POLICY artifacts_owner_policy ON artifacts
  FOR ALL USING (auth.uid()::text = owner_id) WITH CHECK (auth.uid()::text = owner_id);

CREATE POLICY artifact_versions_owner_policy ON artifact_versions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM artifacts a
      WHERE a.id = artifact_versions.artifact_id AND a.owner_id = auth.uid()::text
    )
  );
