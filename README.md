# Artifact Drive

Gestor visual de artefatos **Canvas HTML** e **Markdown (`.md`)** por projeto, com interface estilo Google Drive + galeria de previews, agrupamento inteligente por drag-and-drop (*juntar artefato em artefato → sugere/cria pasta*), backend Express e banco SQLite.

## Estrutura
- `frontend/` — React 18 + Vite (porta `5173`, proxy `/api` → `3001`)
- `backend/` — Express + Multer + SQLite (`sql.js`) + storage físico em disco (porta `3001`)
- `frontend/public/plano-projeto.html` — Especificação técnica da arquitetura, endpoints e schema

## Como rodar

### 1. Backend
```bash
cd backend
npm install
npm start
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5173` (e `http://localhost:5173/plano-projeto.html` para a documentação técnica).
