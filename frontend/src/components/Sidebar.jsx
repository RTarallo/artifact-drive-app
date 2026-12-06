import React from "react";
import { Code, FileText, Globe, Plus, SignOut, SquaresFour, Stack } from "@phosphor-icons/react";

export default function Sidebar({
  projects,
  artifacts,
  currentProjectId,
  filter,
  loading,
  sseConnected,
  user,
  onSignOut,
  onSelectProject,
  onSelectFilter,
  onOpenNew,
  onOpenNewProject
}) {
  const htmlCount = artifacts.filter((a) => a.type === "html").length;
  const mdCount = artifacts.filter((a) => a.type === "md").length;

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
            const isActive = currentProjectId === p.id;
            const initial = (p.name || "P").trim().charAt(0).toUpperCase();
            return (
              <button
                key={p.id}
                className={`sidebar-item ${isActive ? "active" : ""}`}
                onClick={() => {
                  onSelectProject(p.id);
                  onSelectFilter("all");
                }}
              >
                <span className="sidebar-item-left">
                  <span
                    className="project-monogram"
                    style={{
                      background: isActive ? "#059669" : `${p.color}18`,
                      color: isActive ? "#FFFFFF" : p.color
                    }}
                  >
                    {initial}
                  </span>
                  <span>{p.name}</span>
                </span>
                <span className="count-badge">{count}</span>
              </button>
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
