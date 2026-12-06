import React, { useState } from "react";
import { DownloadSimple, FileText, Globe, X } from "@phosphor-icons/react";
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
  const dateLabel = new Date(artifact.updated_at).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "short"
  });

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
        <X size={13} weight="bold" />
      </button>

      <button
        className="card-download"
        title="Baixar arquivo"
        onClick={(e) => {
          e.stopPropagation();
          api.downloadArtifact(artifact).catch(() => {});
        }}
      >
        <DownloadSimple size={14} weight="regular" />
      </button>

      <div className={`artifact-stage ${artifact.type}`}>
        <div className="artifact-preview-frame">
          {artifact.type === "html" ? (
            <iframe sandbox="allow-scripts" srcDoc={artifact.content} title={artifact.title} />
          ) : (
            <div className="md-preview">{artifact.snippet || artifact.content}</div>
          )}
        </div>
      </div>

      <div className="artifact-footer">
        <div style={{ minWidth: 0 }}>
          <div className="artifact-title">{artifact.title}</div>
          <div className="artifact-sub">
            {dateLabel}
            {(artifact.current_version || 1) > 1 ? ` · v${artifact.current_version}` : ""}
          </div>
        </div>
        <span
          className={`artifact-type-icon ${artifact.type}`}
          title={artifact.type === "html" ? "Canvas HTML" : "Markdown (.md)"}
        >
          {artifact.type === "html" ? (
            <Globe size={16} weight="duotone" />
          ) : (
            <FileText size={16} weight="duotone" />
          )}
        </span>
      </div>
    </div>
  );
}
