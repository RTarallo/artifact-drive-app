import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Copy, Eye, FileText, FolderPlus, Globe, House, MagnifyingGlass, Palette, UploadSimple, X } from "@phosphor-icons/react";
import { api } from "./api";
import { getAccessToken } from "./auth";
import { DESIGN_THEMES, buildFlowHtml, buildThemePrompt } from "./templates/designVariations";
import Sidebar from "./components/Sidebar";
import FolderCard from "./components/FolderCard";
import ArtifactCard from "./components/ArtifactCard";
import ViewerModal from "./components/ViewerModal";

export default function App({ user = null, onSignOut = null }) {
  const [projects, setProjects] = useState([]);
  const [folders, setFolders] = useState([]);
  const [artifacts, setArtifacts] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [sseConnected, setSseConnected] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState(() => {
    return new URLSearchParams(window.location.search).get("project") || "all";
  });
  const [currentFolderId, setCurrentFolderId] = useState(() => {
    return new URLSearchParams(window.location.search).get("folder") || null;
  });
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [draggedId, setDraggedId] = useState(null);
  const [fileDragOver, setFileDragOver] = useState(false);
  const [outsideDragOver, setOutsideDragOver] = useState(false);
  const [removeModal, setRemoveModal] = useState(null);

  const [viewingArtifact, setViewingArtifact] = useState(null);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newType, setNewType] = useState("folder");
  const [newName, setNewName] = useState("");
  const [newContent, setNewContent] = useState("");

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectColor, setProjectColor] = useState("#E63888");

  const [groupModal, setGroupModal] = useState(null);
  const [groupName, setGroupName] = useState("");
  const [conflictsQueue, setConflictsQueue] = useState([]);
  const [deleteFolderTarget, setDeleteFolderTarget] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [variationsOpen, setVariationsOpen] = useState(false);
  const [previewTheme, setPreviewTheme] = useState(null);
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  async function refresh() {
    setIsSyncing(true);
    try {
      const data = await api.getWorkspace();
      setProjects(data.projects);
      setFolders(data.folders);
      setArtifacts(data.artifacts);
      setViewingArtifact((curr) =>
        curr ? data.artifacts.find((a) => a.id === curr.id) || curr : null
      );
      return data;
    } finally {
      setInitialLoading(false);
      setIsSyncing(false);
    }
  }

  function syncUrl(projectId, folderId, artifactId, replace = false) {
    const params = new URLSearchParams();
    if (projectId && projectId !== "all") params.set("project", projectId);
    if (folderId) params.set("folder", folderId);
    if (artifactId) params.set("artifact", artifactId);
    const qs = params.toString();
    const basePath = "/overview";
    const nextUrl = qs ? `${basePath}?${qs}` : basePath;
    if (nextUrl !== `${window.location.pathname}${window.location.search}`) {
      window.history[replace ? "replaceState" : "pushState"](null, "", nextUrl);
    }
  }

  useEffect(() => {
    syncUrl(currentProjectId, currentFolderId, viewingArtifact?.id || null);
  }, [currentProjectId, currentFolderId, viewingArtifact?.id]);

  useEffect(() => {
    const onPopState = () => {
      const p = new URLSearchParams(window.location.search);
      setCurrentProjectId(p.get("project") || "all");
      setCurrentFolderId(p.get("folder") || null);
      const artId = p.get("artifact");
      setViewingArtifact(artId ? artifacts.find((a) => a.id === artId) || null : null);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [artifacts]);

  useEffect(() => {
    refresh()
      .then((data) => {
        const params = new URLSearchParams(window.location.search);
        const targetId = params.get("artifact");
        if (targetId) {
          const found = data.artifacts.find((a) => a.id === targetId);
          if (found) setViewingArtifact(found);
        }
      })
      .catch((e) => showToast(e.message));

    let events = null;
    let retryTimer = null;
    let disposed = false;

    async function connectEvents() {
      const token = await getAccessToken();
      if (disposed) return;
      const url = token ? `/api/events?access_token=${encodeURIComponent(token)}` : "/api/events";
      events = new EventSource(url);
      events.addEventListener("connected", () => setSseConnected(true));
      events.onerror = () => {
        setSseConnected(false);
        events.close();
        if (!disposed) retryTimer = setTimeout(connectEvents, 3000);
      };
      events.addEventListener("workspace_updated", (ev) => {
        try {
          const payload = JSON.parse(ev.data);
          refresh();
          if (payload.message) showToast(`Sincronizado: ${payload.message}`);
        } catch (_) {
          refresh();
        }
      });
    }
    connectEvents();

    return () => {
      disposed = true;
      clearTimeout(retryTimer);
      events?.close();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setViewingArtifact(null);
      setNewModalOpen(false);
      setProjectModalOpen(false);
      setGroupModal(null);
      setRemoveModal(null);
      setDeleteFolderTarget(null);
      setEditingProject(null);
      setPreviewTheme(null);
      setVariationsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function showToast(msg) {
    setToast(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 4000);
  }

  function getActiveProjectId() {
    return currentProjectId === "all" ? null : currentProjectId;
  }

  function getBreadcrumbPath() {
    const path = [];
    let curr = currentFolderId;
    while (curr) {
      const f = folders.find((x) => x.id === curr);
      if (!f) break;
      path.unshift(f);
      curr = f.parent_id;
    }
    return path;
  }

  const query = search.trim().toLowerCase();
  const visibleFolders = folders.filter((f) => {
    if (filter !== "all" && filter !== "folder") return false;
    if (query) return f.name.toLowerCase().includes(query);
    if (currentProjectId !== "all" && !currentFolderId) return false;
    return f.parent_id === currentFolderId;
  });

  const visibleArtifacts = artifacts.filter((a) => {
    if (currentProjectId !== "all" && a.project_id !== currentProjectId) return false;
    if (filter !== "all" && filter !== a.type) return false;
    if (query) return a.title.toLowerCase().includes(query);
    return a.folder_id === currentFolderId;
  });

  async function handleFileUpload(files) {
    if (!files?.length) return;
    setIsSyncing(true);
    showToast(`Enviando ${files.length} arquivo(s)...`);
    try {
      const res = await api.uploadFiles(files, getActiveProjectId(), currentFolderId, "check");
      await refresh();
      if (res.conflicts?.length > 0) {
        setConflictsQueue(res.conflicts);
      }
      if (res.artifacts?.length > 0) {
        showToast(`${res.artifacts.length} arquivo(s) salvo(s)`);
      }
    } catch (e) {
      showToast(`Erro no upload: ${e.message}`);
    } finally {
      setIsSyncing(false);
    }
  }

  async function resolveConflict(action) {
    const [current, ...rest] = conflictsQueue;
    if (!current) return;
    if (action === "replace") {
      const updated = await api.updateContent(current.existingArtifact.id, {
        content: current.incoming.content,
        note: `Upload (${current.incoming.title})`
      });
      showToast(`"${current.existingArtifact.title}" atualizado para v${updated.current_version}`);
    } else if (action === "keep_both") {
      await api.createArtifact({
        project_id: getActiveProjectId(),
        folder_id: currentFolderId,
        type: current.incoming.type,
        title: current.incoming.title,
        content: current.incoming.content
      });
      showToast(`"${current.incoming.title}" salvo como novo artefato`);
    }
    setConflictsQueue(rest);
    await refresh();
  }

  function suggestFolderNameLocal(nameA, nameB) {
    const stop = new Set(["de", "da", "do", "das", "dos", "e", "em", "para", "com", "um", "uma", "html", "md", "markdown", "prd", "fluxo", "mapa", "guia", "ia"]);
    const tok = (s) =>
      String(s || "")
        .toLowerCase()
        .replace(/\.(html|htm|md|markdown)$/i, "")
        .replace(/[^a-zà-ú0-9\s]/gi, " ")
        .split(/\s+/)
        .filter((w) => w.length > 2 && !stop.has(w));
    const wa = tok(nameA);
    const wb = tok(nameB);
    const pick = wa.find((w) => wb.includes(w)) || wb[0] || wa[0] || "Nova Pasta";
    return pick.charAt(0).toUpperCase() + pick.slice(1);
  }

  async function handleMoveToFolder(artifactId, folderId) {
    const folder = folders.find((f) => f.id === folderId);
    const prevArtifacts = artifacts;
    setArtifacts((list) =>
      list.map((a) => (a.id === artifactId ? { ...a, folder_id: folderId } : a))
    );
    showToast(folder ? `Movido para "${folder.name}"` : "Movido para a raiz");
    setIsSyncing(true);
    try {
      await api.updateArtifact(artifactId, { folder_id: folderId });
    } catch (e) {
      setArtifacts(prevArtifacts);
      showToast(`Erro ao mover: ${e.message}`);
    } finally {
      setIsSyncing(false);
    }
  }

  function handleStackDrop(sourceId, targetId) {
    const a = artifacts.find((x) => x.id === sourceId);
    const b = artifacts.find((x) => x.id === targetId);
    if (!a || !b) return;
    setGroupName(suggestFolderNameLocal(a.title, b.title));
    setGroupModal({ source: a, target: b });
  }

  async function confirmGroup() {
    if (!groupModal || !groupName.trim()) return;
    const { source, target } = groupModal;
    const name = groupName.trim();
    const project_id = target.project_id || getActiveProjectId();
    const parent_id = target.folder_id ?? null;
    const tempFolderId = `temp-f-${Date.now()}`;

    const prevFolders = folders;
    const prevArtifacts = artifacts;

    setGroupModal(null);
    setFolders((list) => [{ id: tempFolderId, project_id, parent_id, name, color: "#1A73E8" }, ...list]);
    setArtifacts((list) =>
      list.map((a) =>
        a.id === source.id || a.id === target.id
          ? { ...a, folder_id: tempFolderId, project_id }
          : a
      )
    );
    showToast(`Pasta "${name}" criada com 2 artefatos`);

    setIsSyncing(true);
    try {
      await api.groupIntoFolder({
        artifactIds: [source.id, target.id],
        name,
        project_id,
        parent_id
      });
      await refresh();
    } catch (e) {
      setFolders(prevFolders);
      setArtifacts(prevArtifacts);
      showToast(`Erro ao criar pasta: ${e.message}`);
    } finally {
      setIsSyncing(false);
    }
  }

  async function handleCreateItem() {
    if (!newName.trim()) return;
    const name = newName.trim();
    const type = newType;
    const content = newContent || (type === "md" ? `# ${name}\n\nEscreva aqui...` : "");
    const project_id = getActiveProjectId();
    const tempId = `temp-${Date.now()}`;

    setNewModalOpen(false);
    setNewName("");
    setNewContent("");

    const prevFolders = folders;
    const prevArtifacts = artifacts;

    if (type === "folder") {
      setFolders((list) => [{ id: tempId, project_id, parent_id: currentFolderId, name, color: "#059669" }, ...list]);
      showToast(`Pasta "${name}" criada`);
    } else {
      setArtifacts((list) => [
        { id: tempId, project_id, folder_id: currentFolderId, type, title: name, content, snippet: content.slice(0, 200), current_version: 1, updated_at: new Date().toISOString() },
        ...list
      ]);
      showToast(`"${name}" criado`);
    }

    setIsSyncing(true);
    try {
      if (type === "folder") {
        await api.createFolder({ project_id, parent_id: currentFolderId, name });
      } else {
        await api.createArtifact({ project_id, folder_id: currentFolderId, type, title: name, content });
      }
      await refresh();
    } catch (e) {
      setFolders(prevFolders);
      setArtifacts(prevArtifacts);
      showToast(`Erro ao criar: ${e.message}`);
    } finally {
      setIsSyncing(false);
    }
  }

  async function handleCreateProject() {
    if (!projectName.trim()) return;
    const name = projectName.trim();
    const color = projectColor;
    const tempId = `temp-proj-${Date.now()}`;
    const prevProjects = projects;

    setProjectModalOpen(false);
    setProjectName("");
    setProjects((list) => [...list, { id: tempId, name, color }]);
    setCurrentProjectId(tempId);
    setCurrentFolderId(null);
    showToast(`Projeto "${name}" criado`);

    setIsSyncing(true);
    try {
      const proj = await api.createProject(name, color);
      await refresh();
      setCurrentProjectId(proj.id);
    } catch (e) {
      setProjects(prevProjects);
      setCurrentProjectId("all");
      showToast(`Erro ao criar projeto: ${e.message}`);
    } finally {
      setIsSyncing(false);
    }
  }

  async function handleUseVariation(theme) {
    const title = `Fluxo de Atendimento — ${theme.name}`;
    const content = buildFlowHtml(theme);
    const project_id = getActiveProjectId();
    const tempId = `temp-var-${Date.now()}`;

    setVariationsOpen(false);
    setArtifacts((list) => [
      { id: tempId, project_id, folder_id: currentFolderId, type: "html", title, content, snippet: content.slice(0, 200), current_version: 1, updated_at: new Date().toISOString() },
      ...list
    ]);
    showToast(`Criando "${title}"...`);
    setIsSyncing(true);
    try {
      const res = await api.createArtifact({ project_id, folder_id: currentFolderId, type: "html", title, content });
      const created = res.artifacts?.[0];
      await refresh();
      if (created) setViewingArtifact(created);
      showToast(`"${title}" criado!`);
    } catch (e) {
      showToast(`Erro ao criar variação: ${e.message}`);
      await refresh();
    } finally {
      setIsSyncing(false);
    }
  }

  async function handleUpdateProject() {
    if (!editingProject || !editingProject.name.trim()) return;
    const { id, name, color } = editingProject;
    const cleanName = name.trim();
    const prevProjects = projects;
    setEditingProject(null);
    setProjects((list) => list.map((p) => (p.id === id ? { ...p, name: cleanName, color } : p)));
    showToast(`Projeto "${cleanName}" atualizado`);
    setIsSyncing(true);
    try {
      await api.updateProject(id, { name: cleanName, color });
    } catch (e) {
      setProjects(prevProjects);
      showToast(`Erro ao editar projeto: ${e.message}`);
    } finally {
      setIsSyncing(false);
    }
  }

  async function handleChangeProject(artifactId, projectId) {
    const prevArtifacts = artifacts;
    setArtifacts((list) =>
      list.map((a) => (a.id === artifactId ? { ...a, project_id: projectId, folder_id: null } : a))
    );
    setViewingArtifact((prev) => (prev ? { ...prev, project_id: projectId, folder_id: null } : null));
    showToast("Projeto atualizado");

    setIsSyncing(true);
    try {
      await api.updateArtifact(artifactId, { project_id: projectId, folder_id: null });
    } catch (e) {
      setArtifacts(prevArtifacts);
      showToast(`Erro ao atualizar projeto: ${e.message}`);
    } finally {
      setIsSyncing(false);
    }
  }

  async function confirmDeleteFolder() {
    if (!deleteFolderTarget) return;
    const folder = deleteFolderTarget;
    setDeleteFolderTarget(null);

    const prevFolders = folders;
    const prevArtifacts = artifacts;

    setFolders((list) =>
      list
        .filter((f) => f.id !== folder.id)
        .map((f) => (f.parent_id === folder.id ? { ...f, parent_id: folder.parent_id } : f))
    );
    setArtifacts((list) =>
      list.map((a) => (a.folder_id === folder.id ? { ...a, folder_id: folder.parent_id } : a))
    );
    showToast(`Pasta "${folder.name}" removida (itens preservados)`);

    setIsSyncing(true);
    try {
      await api.deleteFolder(folder.id);
    } catch (e) {
      setFolders(prevFolders);
      setArtifacts(prevArtifacts);
      showToast(`Erro ao excluir pasta: ${e.message}`);
    } finally {
      setIsSyncing(false);
    }
  }

  async function handleDeleteArtifact(id) {
    const target = artifacts.find((a) => a.id === id);
    const prevArtifacts = artifacts;
    setArtifacts((list) => list.filter((a) => a.id !== id));
    showToast(target ? `"${target.title}" excluído` : "Artefato excluído");

    setIsSyncing(true);
    try {
      await api.deleteArtifact(id);
    } catch (e) {
      setArtifacts(prevArtifacts);
      showToast(`Erro ao excluir: ${e.message}`);
    } finally {
      setIsSyncing(false);
    }
  }

  const activeProject = projects.find((p) => p.id === currentProjectId);
  const activeFolder = folders.find((f) => f.id === currentFolderId);

  function goHome() {
    setCurrentProjectId("all");
    setCurrentFolderId(null);
    setFilter("all");
  }

  return (
    <>
      {isSyncing && !initialLoading && <div className="sync-bar" />}
      <Sidebar
        projects={projects}
        folders={folders}
        artifacts={artifacts}
        currentProjectId={currentProjectId}
        currentFolderId={currentFolderId}
        filter={filter}
        loading={initialLoading}
        sseConnected={sseConnected}
        user={user}
        onSignOut={onSignOut}
        onSelectProject={(id) => {
          setCurrentProjectId(id);
          setCurrentFolderId(null);
        }}
        onSelectFolder={(folderId) => {
          setCurrentProjectId("all");
          setCurrentFolderId(folderId);
        }}
        onSelectFilter={setFilter}
        onOpenNew={() => setNewModalOpen(true)}
        onOpenNewFolder={() => {
          setNewType("folder");
          setNewModalOpen(true);
        }}
        onOpenNewProject={() => setProjectModalOpen(true)}
        onEditProject={(p) => setEditingProject({ id: p.id, name: p.name, color: p.color })}
      />

      <main className="main">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
            {(currentFolderId || currentProjectId !== "all" || filter !== "all") && (
              <button className="home-nav-btn" onClick={goHome} title="Voltar para a Home">
                <House size={15} weight="duotone" />
                <span>Home</span>
              </button>
            )}
            <div className="search-box">
              <MagnifyingGlass size={16} color="#6B7280" weight="regular" />
              <input
                type="text"
                placeholder="Pesquisar artefatos, pastas ou arquivos .md..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <button className="icon-btn" onClick={() => fileInputRef.current?.click()}>
            <UploadSimple size={15} weight="regular" />
            Importar .html / .md
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".html,.htm,.md,.markdown"
            multiple
            hidden
            onChange={(e) => handleFileUpload(e.target.files)}
          />
        </header>

        <div
          className="content"
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes("Files")) {
              e.preventDefault();
              setFileDragOver(true);
            } else if (draggedId && currentFolderId) {
              e.preventDefault();
              setOutsideDragOver(true);
            }
          }}
          onDragLeave={(e) => {
            if (e.currentTarget === e.target) {
              setFileDragOver(false);
              setOutsideDragOver(false);
            }
          }}
          onDrop={(e) => {
            setOutsideDragOver(false);
            if (e.dataTransfer.files?.length) {
              e.preventDefault();
              setFileDragOver(false);
              handleFileUpload(e.dataTransfer.files);
            } else if (draggedId && currentFolderId) {
              e.preventDefault();
              const art = artifacts.find((a) => a.id === draggedId);
              const currFolder = folders.find((f) => f.id === currentFolderId);
              if (art) {
                setRemoveModal({
                  artifact: art,
                  folderName: currFolder?.name || "pasta",
                  targetParentId: currFolder?.parent_id ?? null
                });
              }
            }
          }}
        >
          <h1 className="page-title">
            {activeFolder ? (
              <span className="page-title-path">
                <button className="page-title-home" onClick={goHome} title="Voltar para a Home">
                  <House size={22} weight="duotone" />
                  <span>Artefatos</span>
                </button>
                <span className="page-title-sep">/</span>
                <span>{activeFolder.name}</span>
              </span>
            ) : (
              activeProject ? activeProject.name : "Artefatos"
            )}
          </h1>

          <div className="filter-pills-wrap">
            {[
              ["all", "Todos"],
              ["folder", "Pastas"],
              ["html", "Canvas HTML"],
              ["md", "Markdown (.md)"]
            ].map(([key, label]) => (
              <button
                key={key}
                className={`filter-pill ${filter === key ? "active" : ""}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {!currentFolderId && !query && (
            <div className="create-strip">
              <div className="create-strip-label">Crie algo novo</div>
              <div className="create-tiles">
                <button
                  className="create-tile"
                  onClick={() => {
                    setNewType("md");
                    setNewModalOpen(true);
                  }}
                >
                  <div className="create-tile-box tile-emerald">
                    <FileText size={28} weight="duotone" />
                  </div>
                  <span className="create-tile-name">Documento (.md)</span>
                </button>

                <button
                  className="create-tile"
                  onClick={() => {
                    setNewType("html");
                    setNewModalOpen(true);
                  }}
                >
                  <div className="create-tile-box tile-orange">
                    <Globe size={28} weight="duotone" />
                  </div>
                  <span className="create-tile-name">Canvas HTML</span>
                </button>

                <button
                  className="create-tile"
                  onClick={() => {
                    setNewType("folder");
                    setNewModalOpen(true);
                  }}
                >
                  <div className="create-tile-box tile-slate">
                    <FolderPlus size={28} weight="duotone" />
                  </div>
                  <span className="create-tile-name">Nova Pasta</span>
                </button>

                <button className="create-tile" onClick={() => fileInputRef.current?.click()}>
                  <div className="create-tile-box tile-amber">
                    <UploadSimple size={28} weight="duotone" />
                  </div>
                  <span className="create-tile-name">Importar Arquivo</span>
                </button>

                <button className="create-tile" onClick={() => setVariationsOpen(true)}>
                  <div className="create-tile-box tile-violet">
                    <Palette size={28} weight="duotone" />
                  </div>
                  <span className="create-tile-name">Variações de Design</span>
                </button>
              </div>
            </div>
          )}

          {currentFolderId && (
            <div className="breadcrumb">
              <button
                className="breadcrumb-home"
                onClick={goHome}
                onDragOver={(e) => draggedId && e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedId) handleMoveToFolder(draggedId, null);
                }}
              >
                <House size={14} weight="duotone" />
                <span>Home</span>
              </button>
              {getBreadcrumbPath().map((f) => (
                <React.Fragment key={f.id}>
                  <span>›</span>
                  <button
                    onClick={() => setCurrentFolderId(f.id)}
                    onDragOver={(e) => draggedId && e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (draggedId) handleMoveToFolder(draggedId, f.id);
                    }}
                  >
                    {f.name}
                  </button>
                </React.Fragment>
              ))}
            </div>
          )}

          {initialLoading ? (
            <>
              <div className="section-label">Pastas</div>
              <div className="folders-grid">
                <div className="skeleton skeleton-folder" />
                <div className="skeleton skeleton-folder" />
                <div className="skeleton skeleton-folder" />
              </div>
              <div className="section-label">Artefatos</div>
              <div className="artifacts-grid">
                <div className="skeleton skeleton-card" />
                <div className="skeleton skeleton-card" />
                <div className="skeleton skeleton-card" />
                <div className="skeleton skeleton-card" />
                <div className="skeleton skeleton-card" />
                <div className="skeleton skeleton-card" />
              </div>
            </>
          ) : (
            <>
              {visibleFolders.length > 0 && (
                <>
                  {!currentFolderId && !query && <hr className="section-divider" />}
                  <div className="section-label">Pastas</div>
                  <div className="folders-grid">
                    {visibleFolders.map((f) => (
                      <FolderCard
                        key={f.id}
                        folder={f}
                        draggedId={draggedId}
                        itemCount={
                          artifacts.filter((a) => a.folder_id === f.id).length +
                          folders.filter((sub) => sub.parent_id === f.id).length
                        }
                        onOpen={setCurrentFolderId}
                        onDropArtifact={handleMoveToFolder}
                        onDelete={() => setDeleteFolderTarget(f)}
                      />
                    ))}
                  </div>
                </>
              )}

              {visibleArtifacts.length > 0 && (
                <>
                  {(visibleFolders.length > 0 || (!currentFolderId && !query)) && (
                    <hr className="section-divider" />
                  )}
                  <div className="section-label">{currentFolderId ? "Artefatos na pasta" : "Artefatos soltos"}</div>
                  <div className="artifacts-grid">
                {visibleArtifacts.map((a) => (
                  <ArtifactCard
                    key={a.id}
                    artifact={a}
                    draggedId={draggedId}
                    onOpen={setViewingArtifact}
                    onDragStart={setDraggedId}
                    onDragEnd={() => setDraggedId(null)}
                    onStackDrop={handleStackDrop}
                    onDelete={handleDeleteArtifact}
                  />
                ))}
              </div>
            </>
          )}

          {!initialLoading && visibleFolders.length === 0 && visibleArtifacts.length === 0 && (
            <div className="empty-state">
              Nenhum item aqui. Clique em <strong>+ Novo</strong> ou arraste arquivos <code>.html</code> / <code>.md</code>.
            </div>
          )}
            </>
          )}

          {(fileDragOver || (draggedId && currentFolderId)) && (
            <div className="floating-drop-pill">
              <UploadSimple size={15} weight="bold" />
              {fileDragOver
                ? "Solte os arquivos (.html ou .md) para importar"
                : outsideDragOver
                  ? "Solte agora para tirar da pasta"
                  : "Solte fora dos cards para tirar da pasta"}
            </div>
          )}
        </div>
      </main>

      <ViewerModal
        artifact={viewingArtifact}
        projects={projects}
        onClose={() => setViewingArtifact(null)}
        onChangeProject={handleChangeProject}
        onToast={showToast}
        onSaved={async (updated, msg) => {
          await refresh();
          setViewingArtifact(updated);
          showToast(msg);
        }}
      />

      {newModalOpen && (
        <div className="modal-backdrop" onClick={() => setNewModalOpen(false)}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Novo item</h3>
              <button className="dialog-close" onClick={() => setNewModalOpen(false)}><X size={15} /></button>
            </div>
            <div className="dialog-body">
              <div className="field">
                <label>Tipo</label>
                <select value={newType} onChange={(e) => setNewType(e.target.value)}>
                  <option value="folder">Pasta</option>
                  <option value="md">Markdown (.md)</option>
                  <option value="html">Canvas HTML (.html)</option>
                </select>
              </div>
              <div className="field">
                <label>Nome</label>
                <input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && newType === "folder" && handleCreateItem()} placeholder="Ex: Arquitetura v2" />
              </div>
              {newType !== "folder" && (
                <div className="field">
                  <label>Conteúdo</label>
                  <textarea rows={5} value={newContent} onChange={(e) => setNewContent(e.target.value)} />
                </div>
              )}
            </div>
            <div className="dialog-footer">
              <button className="btn-ghost" onClick={() => setNewModalOpen(false)}>Cancelar</button>
              <button className="btn-primary" onClick={handleCreateItem}>Criar</button>
            </div>
          </div>
        </div>
      )}

      {groupModal && (
        <div className="modal-backdrop" onClick={() => setGroupModal(null)}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Criar pasta com esses artefatos</h3>
              <button className="dialog-close" onClick={() => setGroupModal(null)}><X size={15} /></button>
            </div>
            <div className="dialog-body">
              <p className="dialog-desc">
                Agrupando <strong>{groupModal.source.title}</strong> + <strong>{groupModal.target.title}</strong>
              </p>
              <div className="field">
                <label>Nome sugerido da pasta</label>
                <input
                  autoFocus
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && confirmGroup()}
                />
              </div>
            </div>
            <div className="dialog-footer">
              <button className="btn-ghost" onClick={() => setGroupModal(null)}>Cancelar</button>
              <button className="btn-primary" onClick={confirmGroup}>Criar pasta</button>
            </div>
          </div>
        </div>
      )}

      {projectModalOpen && (
        <div className="modal-backdrop" onClick={() => setProjectModalOpen(false)}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Novo Projeto</h3>
              <button className="dialog-close" onClick={() => setProjectModalOpen(false)}><X size={15} /></button>
            </div>
            <div className="dialog-body">
              <div className="field">
                <label>Nome</label>
                <input
                  autoFocus
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreateProject()}
                  placeholder="Ex: App Mobile"
                />
              </div>
              <div className="field">
                <label>Cor</label>
                <select value={projectColor} onChange={(e) => setProjectColor(e.target.value)}>
                  <option value="#059669">Esmeralda</option>
                  <option value="#EA580C">Laranja</option>
                  <option value="#0EA5E9">Azul</option>
                  <option value="#7C3AED">Violeta</option>
                </select>
              </div>
            </div>
            <div className="dialog-footer">
              <button className="btn-ghost" onClick={() => setProjectModalOpen(false)}>Cancelar</button>
              <button className="btn-primary" onClick={handleCreateProject}>Criar projeto</button>
            </div>
          </div>
        </div>
      )}

      {conflictsQueue.length > 0 && (
        <div className="modal-backdrop">
          <div className="dialog-card" style={{ maxWidth: 480 }}>
            <div className="dialog-header">
              <h3>Artefato parecido encontrado</h3>
              <button className="dialog-close" onClick={() => resolveConflict("skip")}><X size={15} /></button>
            </div>
            <div className="dialog-body">
              <p className="dialog-desc">
                Você subiu <strong>{conflictsQueue[0].incoming.title}</strong>, mas já existe{" "}
                <strong>{conflictsQueue[0].existingArtifact.title}</strong> (v{conflictsQueue[0].existingArtifact.current_version}) neste projeto.
              </p>
              <p className="dialog-desc" style={{ marginBottom: 0 }}>
                Se atualizar, a versão anterior fica salva no histórico e pode ser restaurada a qualquer momento.
              </p>
            </div>
            <div className="dialog-footer" style={{ justifyContent: "space-between" }}>
              <button className="btn-ghost" onClick={() => resolveConflict("skip")}>Ignorar</button>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn-ghost" onClick={() => resolveConflict("keep_both")}>Salvar como novo</button>
                <button className="btn-primary" onClick={() => resolveConflict("replace")}>
                  Atualizar para v{conflictsQueue[0].existingArtifact.current_version + 1}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {removeModal && (
        <div className="modal-backdrop" onClick={() => setRemoveModal(null)}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Tirar artefato da pasta?</h3>
              <button className="dialog-close" onClick={() => setRemoveModal(null)}><X size={15} /></button>
            </div>
            <div className="dialog-body">
              <p className="dialog-desc" style={{ marginBottom: 0 }}>
                Deseja mover <strong>{removeModal.artifact.title}</strong> para fora da pasta{" "}
                <strong>{removeModal.folderName}</strong>?
              </p>
            </div>
            <div className="dialog-footer">
              <button className="btn-ghost" onClick={() => setRemoveModal(null)}>Cancelar</button>
              <button
                className="btn-primary"
                autoFocus
                onClick={() => {
                  const { artifact, targetParentId } = removeModal;
                  setRemoveModal(null);
                  handleMoveToFolder(artifact.id, targetParentId);
                }}
              >
                Sim, tirar da pasta
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteFolderTarget && (
        <div className="modal-backdrop" onClick={() => setDeleteFolderTarget(null)}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Excluir pasta "{deleteFolderTarget.name}"?</h3>
              <button className="dialog-close" onClick={() => setDeleteFolderTarget(null)}><X size={15} /></button>
            </div>
            <div className="dialog-body">
              <p className="dialog-desc" style={{ marginBottom: 0 }}>
                Os artefatos dentro dela <strong>não serão apagados</strong> — eles voltarão para a raiz ou pasta pai.
              </p>
            </div>
            <div className="dialog-footer">
              <button className="btn-ghost" onClick={() => setDeleteFolderTarget(null)}>Cancelar</button>
              <button className="btn-danger" autoFocus onClick={confirmDeleteFolder}>
                Excluir pasta
              </button>
            </div>
          </div>
        </div>
      )}

      {editingProject && (
        <div className="modal-backdrop" onClick={() => setEditingProject(null)}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Editar Projeto</h3>
              <button className="dialog-close" onClick={() => setEditingProject(null)}><X size={15} /></button>
            </div>
            <div className="dialog-body">
              <div className="field">
                <label>Nome</label>
                <input
                  autoFocus
                  value={editingProject.name}
                  onChange={(e) => setEditingProject((p) => ({ ...p, name: e.target.value }))}
                  onKeyDown={(e) => e.key === "Enter" && handleUpdateProject()}
                />
              </div>
              <div className="field">
                <label>Cor</label>
                <select
                  value={editingProject.color}
                  onChange={(e) => setEditingProject((p) => ({ ...p, color: e.target.value }))}
                >
                  <option value="#059669">Esmeralda</option>
                  <option value="#EA580C">Laranja</option>
                  <option value="#0EA5E9">Azul</option>
                  <option value="#7C3AED">Violeta</option>
                  <option value="#E63888">Magenta</option>
                </select>
              </div>
            </div>
            <div className="dialog-footer">
              <button className="btn-ghost" onClick={() => setEditingProject(null)}>Cancelar</button>
              <button className="btn-primary" onClick={handleUpdateProject}>Salvar</button>
            </div>
          </div>
        </div>
      )}

      {variationsOpen && (
        <div className="modal-backdrop" onClick={() => setVariationsOpen(false)}>
          <div className="variations-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Variações de Design (base: Fluxo de Atendimento IA)</h3>
              <button className="dialog-close" onClick={() => setVariationsOpen(false)}><X size={15} /></button>
            </div>
            <div className="variations-grid">
              {DESIGN_THEMES.map((theme) => (
                <div key={theme.id} className="variation-card">
                  <div
                    className="variation-preview"
                    style={{ background: theme.tokens.bgCanvas, cursor: "pointer", pointerEvents: "auto" }}
                    onClick={() => setPreviewTheme(theme)}
                    title="Clique para visualizar em tela grande"
                  >
                    <iframe sandbox="allow-scripts" srcDoc={buildFlowHtml(theme)} title={theme.name} />
                  </div>
                  <div className="variation-body">
                    <div className="variation-head">
                      <span className="variation-title">{theme.name}</span>
                      <div className="variation-swatches">
                        <span className="swatch" style={{ background: theme.tokens.bgCanvas }} />
                        <span className="swatch" style={{ background: theme.tokens.primary }} />
                        <span className="swatch" style={{ background: theme.tokens.secondary }} />
                      </div>
                    </div>
                    <p className="variation-desc">{theme.desc}</p>
                    <div className="variation-actions">
                      <button className="btn-ghost" onClick={() => setPreviewTheme(theme)} title="Visualizar antes de usar">
                        <Eye size={14} />
                        Visualizar
                      </button>
                      <button className="btn-primary" style={{ flex: 1, justifyContent: "center" }} onClick={() => handleUseVariation(theme)}>
                        Usar
                      </button>
                      <button
                        className="btn-ghost"
                        title="Copiar prompt de tokens para IA"
                        onClick={() => {
                          navigator.clipboard?.writeText(buildThemePrompt(theme));
                          showToast(`Tokens de "${theme.name}" copiados!`);
                        }}
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {previewTheme && (
        <div className="modal-backdrop" onClick={() => setPreviewTheme(null)}>
          <div className="viewer-modal" onClick={(e) => e.stopPropagation()}>
            <div className="viewer-header">
              <div className="viewer-title-group">
                <button className="btn-ghost" onClick={() => setPreviewTheme(null)}>
                  <ArrowLeft size={14} />
                  Voltar
                </button>
                <h3 className="viewer-title">Preview: {previewTheme.name}</h3>
              </div>
              <div className="viewer-actions">
                <button
                  className="btn-ghost"
                  onClick={() => {
                    navigator.clipboard?.writeText(buildThemePrompt(previewTheme));
                    showToast(`Tokens de "${previewTheme.name}" copiados!`);
                  }}
                >
                  <Copy size={14} />
                  Copiar prompt
                </button>
                <button
                  className="btn-primary"
                  onClick={() => {
                    const t = previewTheme;
                    setPreviewTheme(null);
                    handleUseVariation(t);
                  }}
                >
                  Usar este estilo
                </button>
              </div>
            </div>
            <div className="viewer-body">
              <iframe sandbox="allow-scripts" srcDoc={buildFlowHtml(previewTheme)} title={previewTheme.name} />
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
