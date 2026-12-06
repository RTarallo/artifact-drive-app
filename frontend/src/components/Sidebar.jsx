import React from "react";
import { Layers, Plus, LayoutGrid } from "lucide-react";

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
          <Layers size={16} />
        </span>
        Artifact Drive
      </div>

      <button className="new-btn" onClick={onOpenNew}>
        <Plus size={18} />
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
          <LayoutGrid size={16} />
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
                    width: 9,
                    height: 9,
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
