import React, { useEffect, useState } from "react";
import { Copy, Download, Edit3, ExternalLink, RotateCcw, Save, Share2 } from "lucide-react";
import { api } from "../api";

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function parseSimpleMarkdown(md) {
  let html = escapeHtml(md || "");
  html = html.replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>");
  html = html.replace(/^### (.*)$/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.*)$/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.*)$/gm, "<h1>$1</h1>");
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/^- (.*)$/gm, "<li>$1</li>");
  html = html.replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>${m}</ul>`);
  html = html.replace(/\n\n/g, "<br><br>");
  return html;
}

export default function ViewerModal({
  artifact,
  projects,
  onClose,
  onChangeProject,
  onSaved,
  onToast
}) {
  const [showRaw, setShowRaw] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draftContent, setDraftContent] = useState("");
  const [versions, setVersions] = useState([]);
  const [loadingVersions, setLoadingVersions] = useState(false);
  const [selectedVersionId, setSelectedVersionId] = useState("current");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!artifact) return;
    setIsEditing(false);
    setShowRaw(false);
    setSelectedVersionId("current");
    setDraftContent(artifact.content || "");
    setLoadingVersions(true);
    api
      .getVersions(artifact.id)
      .then((res) => setVersions(res.versions || []))
      .catch(() => setVersions([]))
      .finally(() => setLoadingVersions(false));
  }, [artifact?.id, artifact?.current_version]);

  if (!artifact) return null;

  const currentVersionNum = artifact.current_version || 1;
  const viewingOldVersion =
    selectedVersionId !== "current"
      ? versions.find((v) => v.id === selectedVersionId)
      : null;

  const displayedContent = isEditing
    ? draftContent
    : viewingOldVersion
      ? viewingOldVersion.content
      : artifact.content;

  async function handleSaveEdit() {
    setSaving(true);
    try {
      const updated = await api.updateContent(artifact.id, {
        content: draftContent,
        note: "Edição no editor"
      });
      setIsEditing(false);
      await onSaved(updated, `Salvo como v${updated.current_version}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleRestore() {
    if (!viewingOldVersion) return;
    setSaving(true);
    try {
      const updated = await api.restoreVersion(artifact.id, viewingOldVersion.id);
      setSelectedVersionId("current");
      await onSaved(updated, `Restaurado da v${viewingOldVersion.version_number} → v${updated.current_version}`);
    } finally {
      setSaving(false);
    }
  }

  const shareUrl = `${window.location.origin}/view/${artifact.id}`;

  function copyText(text, msg) {
    navigator.clipboard?.writeText(text);
    onToast?.(msg);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="viewer-modal" onClick={(e) => e.stopPropagation()}>
        <div className="viewer-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: 15, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {artifact.title}
            </h3>

            <button
              className="viewer-select"
              onClick={() => copyText(artifact.id, `ID copiado: ${artifact.id}`)}
              title="Clique para copiar o ID"
              style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5, fontFamily: "monospace" }}
            >
              <Copy size={11} />
              ID: {artifact.id}
            </button>

            <select
              value={artifact.project_id}
              onChange={(e) => onChangeProject(artifact.id, e.target.value)}
              className="viewer-select"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            {loadingVersions ? (
              <span className="skeleton skeleton-pill" title="Carregando versões..." />
            ) : (
              <select
                value={selectedVersionId}
                onChange={(e) => {
                  setIsEditing(false);
                  setSelectedVersionId(e.target.value);
                }}
                className="viewer-select"
                title="Histórico de versões"
              >
                <option value="current">v{currentVersionNum} (atual)</option>
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    v{v.version_number} — {v.note || "Anterior"}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {viewingOldVersion ? (
              <button className="btn-primary" disabled={saving} onClick={handleRestore} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <RotateCcw size={14} />
                Restaurar v{viewingOldVersion.version_number}
              </button>
            ) : (
              <>
                {isEditing ? (
                  <>
                    <button className="btn-ghost" onClick={() => setIsEditing(false)}>Cancelar</button>
                    <button className="btn-primary" disabled={saving} onClick={handleSaveEdit} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <Save size={14} />
                      {saving ? "Salvando..." : `Salvar v${currentVersionNum + 1}`}
                    </button>
                  </>
                ) : (
                  <button
                    className="btn-ghost"
                    onClick={() => {
                      setDraftContent(artifact.content || "");
                      setIsEditing(true);
                    }}
                    style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                  >
                    <Edit3 size={14} />
                    Editar
                  </button>
                )}
              </>
            )}

            {!isEditing && artifact.type === "md" && (
              <button className="btn-ghost" onClick={() => setShowRaw((v) => !v)}>
                {showRaw ? "Formatado" : "Bruto"}
              </button>
            )}

            <button
              className="btn-ghost"
              onClick={() => copyText(shareUrl, "Link compartilhável copiado!")}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              title={shareUrl}
            >
              <Share2 size={14} />
              Compartilhar
            </button>

            <a
              href={shareUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
              style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 5 }}
              title="Abrir página compartilhável"
            >
              <ExternalLink size={14} />
            </a>

            <a
              href={api.getDownloadUrl(artifact.id)}
              className="btn-ghost"
              style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Download size={14} />
              Baixar
            </a>

            <button className="btn-ghost" onClick={onClose}>Fechar</button>
          </div>
        </div>

        <div className="viewer-body">
          {isEditing ? (
            <div className="viewer-split">
              <textarea
                className="code-editor"
                value={draftContent}
                onChange={(e) => setDraftContent(e.target.value)}
                spellCheck={false}
              />
              <div className="live-preview">
                {artifact.type === "html" ? (
                  <iframe sandbox="allow-scripts allow-same-origin" srcDoc={draftContent} title="Preview ao vivo" />
                ) : (
                  <div className="md-reader" dangerouslySetInnerHTML={{ __html: parseSimpleMarkdown(draftContent) }} />
                )}
              </div>
            </div>
          ) : artifact.type === "html" ? (
            <iframe
              sandbox="allow-scripts allow-same-origin"
              srcDoc={displayedContent}
              title={artifact.title}
            />
          ) : showRaw ? (
            <div className="md-reader">
              <pre><code>{displayedContent}</code></pre>
            </div>
          ) : (
            <div
              className="md-reader"
              dangerouslySetInnerHTML={{ __html: parseSimpleMarkdown(displayedContent) }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
