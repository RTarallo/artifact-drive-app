import React from "react";
import { Plus, SquaresFour, Stack } from "@phosphor-icons/react";

export default function Sidebar({
  projects,
  artifacts,
  currentProjectId,
  loading,
  onSelectProject,
  onOpenNew,
  onOpenNewProject
}) {
  const totalCount = artifacts.length;

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-icon">
          <Stack size={17} weight="duotone" />
        </span>
        Artifact Drive
      </div>

      <button className="new-btn" onClick={onOpenNew}>
        <Plus size={16} weight="bold" />
        Novo
      </button>

      <div className="nav-section-header">
        <span className="nav-section-title">Projetos</span>
        <button className="add-proj-btn" onClick={onOpenNewProject}>
          + Projeto
        </button>
      </div>

      <button
        className={`sidebar-item ${currentProjectId === "all" ? "active" : ""}`}
        onClick={() => onSelectProject("all")}
      >
        <span className="sidebar-item-left">
          <SquaresFour size={16} weight={currentProjectId === "all" ? "fill" : "regular"} />
          <span>Todos os Projetos</span>
        </span>
        <span className="count-badge">{totalCount}</span>
      </button>

      {loading ? (
        <div style={{ padding: "4px 6px" }}>
          <div className="skeleton skeleton-sidebar-item" />
          <div className="skeleton skeleton-sidebar-item" />
          <div className="skeleton skeleton-sidebar-item" />
        </div>
      ) : (
        projects.map((p) => {
          const count = artifacts.filter((a) => a.project_id === p.id).length;
          return (
            <button
              key={p.id}
              className={`sidebar-item ${currentProjectId === p.id ? "active" : ""}`}
              onClick={() => onSelectProject(p.id)}
            >
              <span className="sidebar-item-left">
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: p.color,
                    flexShrink: 0
                  }}
                />
                <span>{p.name}</span>
              </span>
              <span className="count-badge">{count}</span>
            </button>
          );
        })
      )}
    </aside>
  );
}
