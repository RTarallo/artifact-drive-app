import React, { useState } from "react";
import { Download } from "lucide-react";
import { api } from "../api";

export default function ArtifactCard({
  artifact,
  draggedId,
  onOpen,
  onDelete,
  onDragStart,
  onDragEnd,
  onStackDrop
}) {
  const [isStackOver, setIsStackOver] = useState(false);
  const isDragging = draggedId === artifact.id;

  return (
    <div
      className={`artifact-card ${isDragging ? "dragging" : ""} ${isStackOver ? "stack-target" : ""}`}
      draggable
      onClick={() => onOpen(artifact)}
      onDragStart={(e) => {
        e.dataTransfer.setData("application/x-artifact-id", artifact.id);
        e.dataTransfer.effectAllowed = "move";
        onDragStart(artifact.id);
      }}
      onDragEnd={() => {
        setIsStackOver(false);
        onDragEnd();
      }}
      onDragOver={(e) => {
        if (!draggedId || draggedId === artifact.id) return;
        e.preventDefault();
        e.stopPropagation();
        setIsStackOver(true);
      }}
      onDragLeave={() => setIsStackOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsStackOver(false);
        const sourceId = draggedId || e.dataTransfer.getData("application/x-artifact-id");
        if (sourceId && sourceId !== artifact.id) {
          onStackDrop(sourceId, artifact.id);
        }
      }}
    >
      <div className="stack-hint">
        <span>Solte para criar pasta</span>
      </div>

      <button
        className="card-delete"
        title="Excluir"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(artifact.id);
        }}
      >
        ×
      </button>

      <a
        href={api.getDownloadUrl(artifact.id)}
        className="card-download"
        title="Baixar arquivo"
        onClick={(e) => e.stopPropagation()}
      >
        <Download size={13} />
      </a>

      <span className={`type-badge ${artifact.type}`}>
        {artifact.type === "html" ? "CANVAS HTML" : "MARKDOWN"}
        {(artifact.current_version || 1) > 1 ? ` · v${artifact.current_version}` : ""}
      </span>

      <div className="artifact-preview">
        {artifact.type === "html" ? (
          <iframe sandbox="allow-scripts" srcDoc={artifact.content} title={artifact.title} />
        ) : (
          <div className="md-preview">{artifact.snippet || artifact.content}</div>
        )}
      </div>

      <div className="artifact-overlay">
        <div style={{ minWidth: 0 }}>
          <div className="artifact-title">{artifact.title}</div>
          <div className="artifact-sub">
            {new Date(artifact.updated_at).toLocaleDateString("pt-BR")}
          </div>
        </div>
      </div>
    </div>
  );
}
