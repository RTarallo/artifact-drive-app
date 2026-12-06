import React, { useState } from "react";
import {
  CaretDown,
  CaretRight,
  Code,
  FileText,
  Folder,
  Globe,
  Plus,
  SignOut,
  SquaresFour,
  Stack
} from "@phosphor-icons/react";

export default function Sidebar({
  projects,
  folders = [],
  artifacts,
  currentProjectId,
  currentFolderId,
  filter,
  loading,
  sseConnected,
  user,
  onSignOut,
  onSelectProject,
  onSelectFolder,
  onSelectFilter,
  onOpenNew,
  onOpenNewProject
}) {
  const [expanded, setExpanded] = useState({});
  const htmlCount = artifacts.filter((a) => a.type === "html").length;
  const mdCount = artifacts.filter((a) => a.type === "md").length;

  function toggleExpand(projectId, e) {
    e.stopPropagation();
    setExpanded((prev) => ({ ...prev, [projectId]: !isProjectExpanded(projectId, prev) }));
  }

  function isProjectExpanded(projectId, state = expanded) {
    if (state[projectId] !== undefined) return state[projectId];
    return currentProjectId === projectId || projects[0]?.id === projectId;
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="brand">
          <span className="brand-icon">
            <Stack size={16} weight="duotone" />
          </span>
          Artifact Drive
        </div>
        <button className="sidebar-add-btn" title="Novo artefato ou pasta" onClick={onOpenNew}>
          <Plus size={15} weight="bold" />
        </button>
      </div>

      <div className="sidebar-nav">
        <button
          className={`sidebar-item ${currentProjectId === "all" && filter === "all" ? "active" : ""}`}
          onClick={() => {
            onSelectProject("all");
            onSelectFilter("all");
          }}
        >
          <span className="sidebar-item-left">
            <SquaresFour
              size={15}
              weight={currentProjectId === "all" && filter === "all" ? "fill" : "regular"}
            />
            <span>Todos os artefatos</span>
          </span>
          <span className="count-badge">{artifacts.length}</span>
        </button>

        <button
          className={`sidebar-item ${currentProjectId === "all" && filter === "html" ? "active" : ""}`}
          onClick={() => {
            onSelectProject("all");
            onSelectFilter("html");
          }}
        >
          <span className="sidebar-item-left">
            <Globe
              size={15}
              weight={currentProjectId === "all" && filter === "html" ? "fill" : "regular"}
              color={currentProjectId === "all" && filter === "html" ? "#065F46" : "#EA580C"}
            />
            <span>Canvas HTML</span>
          </span>
          <span className="count-badge">{htmlCount}</span>
        </button>

        <button
          className={`sidebar-item ${currentProjectId === "all" && filter === "md" ? "active" : ""}`}
          onClick={() => {
            onSelectProject("all");
            onSelectFilter("md");
          }}
        >
          <span className="sidebar-item-left">
            <FileText
              size={15}
              weight={currentProjectId === "all" && filter === "md" ? "fill" : "regular"}
              color={currentProjectId === "all" && filter === "md" ? "#065F46" : "#059669"}
            />
            <span>Markdown</span>
          </span>
          <span className="count-badge">{mdCount}</span>
        </button>

        <div className="nav-section-header" style={{ marginTop: 14 }}>
          <span className="nav-section-title">Projetos</span>
          <button className="add-proj-btn" onClick={onOpenNewProject}>
            + Projeto
          </button>
        </div>

        {loading ? (
          <div style={{ padding: "4px 6px" }}>
            <div className="skeleton skeleton-sidebar-item" />
            <div className="skeleton skeleton-sidebar-item" />
            <div className="skeleton skeleton-sidebar-item" />
          </div>
        ) : (
          projects.map((p) => {
            const count = artifacts.filter((a) => a.project_id === p.id).length;
            const projFolders = folders.filter((f) => f.project_id === p.id && !f.parent_id);
            const isProjActive = currentProjectId === p.id && !currentFolderId;
            const isOpen = isProjectExpanded(p.id);
            const initial = (p.name || "P").trim().charAt(0).toUpperCase();

            return (
              <div key={p.id}>
                <div className="project-tree-row">
                  <button
                    className={`tree-toggle ${projFolders.length === 0 ? "empty" : ""}`}
                    onClick={(e) => toggleExpand(p.id, e)}
                    title={isOpen ? "Recolher pastas" : "Expandir pastas"}
                  >
                    {isOpen ? <CaretDown size={11} weight="bold" /> : <CaretRight size={11} weight="bold" />}
                  </button>

                  <button
                    className={`sidebar-item ${isProjActive ? "active" : ""}`}
                    onClick={() => {
                      onSelectProject(p.id);
                      onSelectFilter("all");
                      if (projFolders.length > 0) {
                        setExpanded((prev) => ({ ...prev, [p.id]: true }));
                      }
                    }}
                  >
                    <span className="sidebar-item-left">
                      <span
                        className="project-monogram"
                        style={{
                          background: isProjActive ? "#059669" : `${p.color}18`,
                          color: isProjActive ? "#FFFFFF" : p.color
                        }}
                      >
                        {initial}
                      </span>
                      <span>{p.name}</span>
                    </span>
                    <span className="count-badge">{count}</span>
                  </button>
                </div>

                {isOpen && projFolders.length > 0 && (
                  <div className="sidebar-subfolders">
                    {projFolders.map((f) => {
                      const fCount = artifacts.filter((a) => a.folder_id === f.id).length;
                      const isFolderActive = currentFolderId === f.id;
                      return (
                        <button
                          key={f.id}
                          className={`sidebar-folder-item ${isFolderActive ? "active" : ""}`}
                          onClick={() => {
                            onSelectFolder(p.id, f.id);
                            onSelectFilter("all");
                          }}
                        >
                          <span className="sidebar-item-left">
                            <Folder
                              size={13}
                              weight={isFolderActive ? "fill" : "duotone"}
                              color={isFolderActive ? "#065F46" : f.color || "#71717A"}
                            />
                            <span>{f.name}</span>
                          </span>
                          <span className="count-badge">{fCount}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="sidebar-footer">
        <a href="/plano-projeto.html" target="_blank" rel="noreferrer" className="sidebar-footer-link">
          <Code size={14} weight="regular" />
          <span>API &amp; Arquitetura</span>
        </a>
        <div className="sse-status">
          <span className={`sse-dot ${sseConnected ? "online" : ""}`} />
          <span>{sseConnected ? "Tempo real ativo" : "Reconectando..."}</span>
        </div>
        {user && (
          <div className="user-row">
            <span className="user-avatar">{(user.email || "?").charAt(0).toUpperCase()}</span>
            <span className="user-email" title={user.email}>{user.email}</span>
            <button className="user-signout" title="Sair" onClick={onSignOut}>
              <SignOut size={15} weight="regular" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
