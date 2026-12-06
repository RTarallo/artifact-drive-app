import React, { useState } from "react";
import { Folder, Trash } from "@phosphor-icons/react";

export default function FolderCard({
  folder,
  itemCount,
  draggedId,
  onOpen,
  onDropArtifact,
  onDelete
}) {
  const [isOver, setIsOver] = useState(false);

  return (
    <div
      className={`folder-card ${draggedId ? "drop-ready" : ""} ${isOver ? "drop-target" : ""}`}
      onClick={() => onOpen(folder.id)}
      onDragOver={(e) => {
        if (!draggedId) return;
        e.preventDefault();
        e.stopPropagation();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsOver(false);
        const id = draggedId || e.dataTransfer.getData("application/x-artifact-id");
        if (id) onDropArtifact(id, folder.id);
      }}
    >
      <div className="folder-left">
        <Folder size={22} weight="duotone" color={folder.color || "#059669"} />
        <div style={{ minWidth: 0 }}>
          <div className="folder-name">{folder.name}</div>
          <div className="folder-count">{itemCount} itens</div>
        </div>
      </div>

      {isOver ? (
        <span className="folder-drop-pill">Soltar aqui</span>
      ) : (
        <button
          className="folder-del"
          title="Excluir pasta"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(folder.id);
          }}
        >
          <Trash size={14} weight="regular" />
        </button>
      )}
    </div>
  );
}
