import React, { useState } from "react";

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

export default function ViewerModal({ artifact, projects, onClose, onChangeProject }) {
  const [showRaw, setShowRaw] = useState(false);
  if (!artifact) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="viewer-modal" onClick={(e) => e.stopPropagation()}>
        <div className="viewer-header">
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: 15, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {artifact.title}
            </h3>
            <select
              value={artifact.project_id}
              onChange={(e) => onChangeProject(artifact.id, e.target.value)}
              style={{
                padding: "5px 10px",
                borderRadius: 9999,
                border: "1px solid var(--border)",
                fontSize: 12,
                fontWeight: 600,
                background: "#fff"
              }}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            {artifact.type === "md" && (
              <button className="btn-ghost" onClick={() => setShowRaw((v) => !v)}>
                {showRaw ? "Ver formatado" : "Ver Markdown bruto"}
              </button>
            )}
            <button className="btn-ghost" onClick={onClose}>
              Fechar
            </button>
          </div>
        </div>

        <div className="viewer-body">
          {artifact.type === "html" ? (
            <iframe
              sandbox="allow-scripts allow-same-origin"
              srcDoc={artifact.content}
              title={artifact.title}
            />
          ) : showRaw ? (
            <div className="md-reader">
              <pre>
                <code>{artifact.content}</code>
              </pre>
            </div>
          ) : (
            <div
              className="md-reader"
              dangerouslySetInnerHTML={{ __html: parseSimpleMarkdown(artifact.content) }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
