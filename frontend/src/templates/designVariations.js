export const DESIGN_THEMES = [
  {
    id: "editorial-magenta",
    name: "Editorial Magenta",
    desc: "Claro vibrante em magenta e azul profundo (base do a-1).",
    tokens: {
      bgCanvas: "#FAF9FC",
      bgDot: "#D9D2E9",
      surface: "#FFFFFF",
      surfaceAux: "#F8F7FC",
      border: "#EAE6F3",
      textPrimary: "#1D1B4B",
      textBody: "#4A476E",
      textMuted: "#7A769A",
      primary: "#E63888",
      primaryTint: "#FCEAF3",
      primaryText: "#B01D62",
      secondary: "#4F46E5",
      secondaryTint: "#EEF2FF",
      success: "#16A34A",
      successBg: "#DCFCE7",
      warning: "#F59E0B",
      warningBg: "#FEF3C7",
      barBg: "rgba(29, 27, 75, 0.92)"
    }
  },
  {
    id: "midnight-dark",
    name: "Midnight Dark",
    desc: "Dark mode técnico para infra, sistemas e observabilidade.",
    tokens: {
      bgCanvas: "#0B0F17",
      bgDot: "#1E293B",
      surface: "#111827",
      surfaceAux: "#1E293B",
      border: "#1F2937",
      textPrimary: "#F8FAFC",
      textBody: "#CBD5E1",
      textMuted: "#94A3B8",
      primary: "#38BDF8",
      primaryTint: "rgba(56, 189, 248, 0.14)",
      primaryText: "#38BDF8",
      secondary: "#A78BFA",
      secondaryTint: "rgba(167, 139, 250, 0.14)",
      success: "#34D399",
      successBg: "rgba(52, 211, 153, 0.14)",
      warning: "#FBBF24",
      warningBg: "rgba(251, 191, 36, 0.14)",
      barBg: "rgba(15, 23, 42, 0.94)"
    }
  },
  {
    id: "warm-editorial",
    name: "Warm Editorial",
    desc: "Papel creme off-white com acentos coral e violeta.",
    tokens: {
      bgCanvas: "#FAF9F5",
      bgDot: "#D5D0C5",
      surface: "#FFFFFF",
      surfaceAux: "#F8F9FB",
      border: "#EAECF0",
      textPrimary: "#101828",
      textBody: "#475467",
      textMuted: "#667085",
      primary: "#FF5100",
      primaryTint: "#FFF1E0",
      primaryText: "#C43E00",
      secondary: "#7F56D9",
      secondaryTint: "#F3E9FC",
      success: "#1FBA5D",
      successBg: "#E3F6EF",
      warning: "#F8A04D",
      warningBg: "#FEF8E9",
      barBg: "rgba(16, 24, 40, 0.92)"
    }
  },
  {
    id: "emerald-light",
    name: "Emerald Light",
    desc: "Branco limpo ultra-clean com esmeralda e ardósia.",
    tokens: {
      bgCanvas: "#FFFFFF",
      bgDot: "#CBD5E1",
      surface: "#FFFFFF",
      surfaceAux: "#F8FAFC",
      border: "#E2E8F0",
      textPrimary: "#0F172A",
      textBody: "#475569",
      textMuted: "#64748B",
      primary: "#10B981",
      primaryTint: "#ECFDF5",
      primaryText: "#047857",
      secondary: "#0EA5E9",
      secondaryTint: "#F0F9FF",
      success: "#22C55E",
      successBg: "#DCFCE7",
      warning: "#F59E0B",
      warningBg: "#FEF3C7",
      barBg: "rgba(15, 23, 42, 0.92)"
    }
  },
  {
    id: "deep-blue-amber",
    name: "Deep Blue & Amber",
    desc: "Institucional sólido em azul marinho e laranja âmbar.",
    tokens: {
      bgCanvas: "#F4F6FA",
      bgDot: "#C8D1E0",
      surface: "#FFFFFF",
      surfaceAux: "#F8FAFC",
      border: "#E2E8F0",
      textPrimary: "#0F172A",
      textBody: "#334155",
      textMuted: "#64748B",
      primary: "#EC7000",
      primaryTint: "#FFF4E8",
      primaryText: "#B55400",
      secondary: "#003399",
      secondaryTint: "#EAF0FF",
      success: "#15803D",
      successBg: "#DCFCE7",
      warning: "#D97706",
      warningBg: "#FEF3C7",
      barBg: "rgba(0, 34, 102, 0.94)"
    }
  },
  {
    id: "violet-modern",
    name: "Violet Modern",
    desc: "Minimalista de alto contraste em roxo vibrante e preto.",
    tokens: {
      bgCanvas: "#F6F5F9",
      bgDot: "#D4CEE3",
      surface: "#FFFFFF",
      surfaceAux: "#F4F2F8",
      border: "#E6E1F0",
      textPrimary: "#111111",
      textBody: "#4B4856",
      textMuted: "#787488",
      primary: "#820AD1",
      primaryTint: "#F3E8FF",
      primaryText: "#5B0694",
      secondary: "#111111",
      secondaryTint: "#EFEFEF",
      success: "#12A150",
      successBg: "#E8FAF0",
      warning: "#F5A524",
      warningBg: "#FEFCE8",
      barBg: "rgba(30, 19, 43, 0.94)"
    }
  }
];

export function buildThemePrompt(theme) {
  const t = theme.tokens;
  return `Gere um canvas HTML estilo Figma usando o tema "${theme.name}":
- Fundo: ${t.bgCanvas} com grid pontilhado ${t.bgDot}
- Superfícies: ${t.surface} (cards) e ${t.surfaceAux} (auxiliar), borda ${t.border}
- Texto: ${t.textPrimary} (títulos), ${t.textBody} (corpo)
- Primária: ${t.primary} (tint ${t.primaryTint})
- Secundária: ${t.secondary} (tint ${t.secondaryTint})`;
}

export function buildFlowHtml(theme) {
  const t = theme.tokens;
  const isDark = theme.id === "midnight-dark";
  const frameBg = isDark ? "rgba(17, 24, 39, 0.72)" : "rgba(255, 255, 255, 0.65)";

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Fluxo de Atendimento IA — ${theme.name}</title>
  <style>
    :root {
      --bg-canvas: ${t.bgCanvas};
      --bg-dot: ${t.bgDot};
      --surface: ${t.surface};
      --surface-aux: ${t.surfaceAux};
      --border: ${t.border};
      --text-primary: ${t.textPrimary};
      --text-body: ${t.textBody};
      --text-muted: ${t.textMuted};
      --primary: ${t.primary};
      --primary-tint: ${t.primaryTint};
      --primary-text: ${t.primaryText};
      --secondary: ${t.secondary};
      --secondary-tint: ${t.secondaryTint};
      --success: ${t.success};
      --success-bg: ${t.successBg};
      --warning: ${t.warning};
      --warning-bg: ${t.warningBg};
      --bar-bg: ${t.barBg};
      --font-main: "Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: var(--font-main);
      background-color: var(--bg-canvas);
      background-image: radial-gradient(var(--bg-dot) 1.25px, transparent 1.25px);
      background-size: 20px 20px;
      color: var(--text-primary);
      overflow: hidden;
      height: 100vh;
      line-height: 1.45;
    }
    .canvas-stage {
      width: 1560px;
      padding: 36px 36px 120px;
      transform-origin: 0 0;
      will-change: transform;
      cursor: grab;
      user-select: none;
    }
    .canvas-stage.panning { cursor: grabbing; }
    body.fixed-mode { overflow: auto; height: auto; background-position: 0 0 !important; background-size: 20px 20px !important; }
    body.fixed-mode .canvas-stage { transform: none !important; margin: 0 auto; cursor: default; user-select: text; }

    .editorial-header {
      background: var(--surface);
      border: 1px solid var(--border);
      border-top: 3px solid var(--primary);
      border-radius: 16px;
      padding: 22px 26px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      margin-bottom: 24px;
    }
    .eyebrow {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
      color: var(--primary-text); background: var(--primary-tint);
      padding: 4px 10px; border-radius: 9999px; margin-bottom: 8px;
    }
    h1 { margin: 0 0 6px; font-size: 26px; font-weight: 800; letter-spacing: -0.025em; }
    .subtitle { margin: 0 0 14px; font-size: 14px; color: var(--text-body); max-width: 660px; }
    .nav-pills { display: flex; gap: 8px; flex-wrap: wrap; }
    .nav-pill {
      background: var(--surface-aux); border: 1px solid var(--border); color: var(--text-primary);
      padding: 6px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .nav-pill:hover { border-color: var(--primary); background: var(--primary-tint); color: var(--primary-text); }

    .kpis { display: grid; grid-template-columns: repeat(4, minmax(110px, 1fr)); gap: 12px; flex-shrink: 0; }
    .kpi-card { background: var(--surface-aux); border: 1px solid var(--border); border-radius: 12px; padding: 12px 14px; }
    .kpi-label { font-size: 11px; font-weight: 600; color: var(--text-muted); margin-bottom: 4px; }
    .kpi-value { font-size: 19px; font-weight: 800; font-variant-numeric: tabular-nums; }

    .diagram-frame {
      background: ${frameBg};
      border: 1.5px solid var(--border);
      border-radius: 24px;
      padding: 30px;
      margin-bottom: 24px;
      backdrop-filter: blur(4px);
    }
    .frame-title { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; }
    .frame-title h2 { margin: 0; font-size: 16px; font-weight: 700; }
    .frame-badge { font-size: 11px; font-weight: 600; color: var(--secondary); background: var(--secondary-tint); padding: 4px 10px; border-radius: 9999px; }

    .flow-board { position: relative; width: 1420px; height: 460px; }
    .flow-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }

    .node {
      position: absolute; width: 245px; background: var(--surface);
      border: 1px solid var(--border); border-radius: 16px; padding: 15px 17px;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
    }
    .node--primary { border-top: 3px solid var(--primary); }
    .node--secondary { border-top: 3px solid var(--secondary); }
    .node--success { border-top: 3px solid var(--success); }
    .node--warning { border-top: 3px solid var(--warning); }

    .node-head { display: flex; align-items: center; gap: 8px; margin-bottom: 7px; }
    .node-icon { width: 26px; height: 26px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; font-weight: 700; font-size: 12px; }
    .icon--primary { background: var(--primary-tint); color: var(--primary); }
    .icon--secondary { background: var(--secondary-tint); color: var(--secondary); }
    .icon--success { background: var(--success-bg); color: var(--success); }
    .icon--warning { background: var(--warning-bg); color: var(--warning); }

    .node-title { font-size: 13.5px; font-weight: 700; margin: 0; }
    .node-desc { margin: 0 0 10px; font-size: 12px; color: var(--text-body); }
    .node-tag { display: inline-block; font-size: 10.5px; font-weight: 600; padding: 3px 8px; border-radius: 9999px; background: var(--surface-aux); color: var(--text-muted); border: 1px solid var(--border); }

    .edge-pill {
      position: absolute; transform: translate(-50%, -50%);
      background: var(--surface); border: 1px solid var(--border); border-radius: 9999px;
      padding: 3px 10px; font-size: 10.5px; font-weight: 600; color: var(--text-body);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06); white-space: nowrap; pointer-events: none;
    }

    .figma-bar {
      position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%);
      background: var(--bar-bg); backdrop-filter: blur(10px); color: #fff;
      border: 1px solid rgba(255,255,255,0.14); border-radius: 9999px;
      padding: 6px 10px; display: flex; align-items: center; gap: 6px;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.25); z-index: 100; font-size: 12px; font-weight: 600;
    }
    .figma-bar button { background: rgba(255,255,255,0.1); color: #fff; border: none; border-radius: 9999px; padding: 6px 11px; font-size: 12px; font-weight: 600; cursor: pointer; }
    .figma-bar button:hover { background: var(--primary); }
    .zoom-label { min-width: 46px; text-align: center; font-variant-numeric: tabular-nums; color: #E2E8F0; }
  </style>
</head>
<body>
  <div class="canvas-stage" id="canvasStage">
    <section class="editorial-header" id="header">
      <div>
        <div class="eyebrow">Design System • ${theme.name}</div>
        <h1>Fluxo de Atendimento IA (Multi-etapas)</h1>
        <p class="subtitle">Arquitetura completa com entrada multi-canal, classificação de intenção, memória de sessão, orquestração com RAG + Tools, transbordo humano e telemetria.</p>
        <div class="nav-pills">
          <button class="nav-pill" onclick="jumpTo('header')">Visão Geral</button>
          <button class="nav-pill" onclick="jumpTo('fluxo')">Fluxo Principal &amp; Ramificações</button>
        </div>
      </div>
      <div class="kpis">
        <div class="kpi-card"><div class="kpi-label">Etapas</div><div class="kpi-value">7 Nós</div></div>
        <div class="kpi-card"><div class="kpi-label">Latência P95</div><div class="kpi-value">380ms</div></div>
        <div class="kpi-card"><div class="kpi-label">Resolução IA</div><div class="kpi-value">94%</div></div>
        <div class="kpi-card"><div class="kpi-label">CSAT</div><div class="kpi-value">4.8 / 5</div></div>
      </div>
    </section>

    <section class="diagram-frame" id="fluxo">
      <div class="frame-title">
        <h2>Orquestração, Memória, Tools &amp; Fallback</h2>
        <span class="frame-badge">${theme.name}</span>
      </div>

      <div class="flow-board">
        <svg class="flow-svg" viewBox="0 0 1420 460">
          <defs>
            <marker id="arr-p" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="${t.primary}"/></marker>
            <marker id="arr-s" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="${t.secondary}"/></marker>
            <marker id="arr-g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="${t.success}"/></marker>
            <marker id="arr-w" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="${t.warning}"/></marker>
          </defs>
          <path d="M 245 86 L 288 86" fill="none" stroke="${t.primary}" stroke-width="2.2" marker-end="url(#arr-p)"/>
          <path d="M 538 86 L 581 86" fill="none" stroke="${t.secondary}" stroke-width="2.2" marker-end="url(#arr-s)"/>
          <path d="M 831 86 L 874 86" fill="none" stroke="${t.secondary}" stroke-width="2.2" marker-end="url(#arr-s)"/>
          <path d="M 1124 86 L 1167 86" fill="none" stroke="${t.success}" stroke-width="2.2" marker-end="url(#arr-g)"/>
          <path d="M 415 162 L 415 268" fill="none" stroke="${t.warning}" stroke-width="2.2" stroke-dasharray="5 4" marker-end="url(#arr-w)"/>
          <path d="M 1000 162 L 1000 268" fill="none" stroke="${t.secondary}" stroke-width="2.2" stroke-dasharray="5 4" marker-end="url(#arr-s)"/>
          <path d="M 1292 162 L 1292 268" fill="none" stroke="${t.success}" stroke-width="2.2" marker-end="url(#arr-g)"/>
        </svg>

        <div class="node node--primary" style="left:0; top:16px;">
          <div class="node-head"><span class="node-icon icon--primary">1</span><h3 class="node-title">Entrada Multi-canal</h3></div>
          <p class="node-desc">Webhook unificado para WhatsApp, WebChat e App mobile.</p>
          <span class="node-tag">Gateway</span>
        </div>

        <div class="node node--secondary" style="left:293px; top:16px;">
          <div class="node-head"><span class="node-icon icon--secondary">2</span><h3 class="node-title">Classificador</h3></div>
          <p class="node-desc">Detecta intenção, urgência e calcula score de confiança.</p>
          <span class="node-tag">Intent Router</span>
        </div>

        <div class="node node--secondary" style="left:586px; top:16px;">
          <div class="node-head"><span class="node-icon icon--secondary">3</span><h3 class="node-title">Memória &amp; Contexto</h3></div>
          <p class="node-desc">Carrega histórico recente da sessão e perfil do cliente.</p>
          <span class="node-tag">Redis + Postgres</span>
        </div>

        <div class="node node--secondary" style="left:879px; top:16px;">
          <div class="node-head"><span class="node-icon icon--secondary">4</span><h3 class="node-title">Orquestrador IA</h3></div>
          <p class="node-desc">Executa busca semântica (RAG) e decide chamadas de tools.</p>
          <span class="node-tag">LLM + RAG</span>
        </div>

        <div class="node node--success" style="left:1172px; top:16px;">
          <div class="node-head"><span class="node-icon icon--success">5</span><h3 class="node-title">Resposta Final</h3></div>
          <p class="node-desc">Formata resposta clara com ações rápidas e links úteis.</p>
          <span class="node-tag">Entrega</span>
        </div>

        <div class="node node--warning" style="left:293px; top:272px;">
          <div class="node-head"><span class="node-icon icon--warning">!</span><h3 class="node-title">Transbordo Humano</h3></div>
          <p class="node-desc">Envia resumo da conversa para fila de atendimento humano.</p>
          <span class="node-tag">Fallback &lt; 0.75</span>
        </div>

        <div class="node node--secondary" style="left:879px; top:272px;">
          <div class="node-head"><span class="node-icon icon--secondary">T</span><h3 class="node-title">Tools (CRM &amp; Pedido)</h3></div>
          <p class="node-desc">Consulta status de pedido, 2ª via de boleto e abre chamados.</p>
          <span class="node-tag">API Externa</span>
        </div>

        <div class="node node--success" style="left:1172px; top:272px;">
          <div class="node-head"><span class="node-icon icon--success">M</span><h3 class="node-title">Telemetria &amp; CSAT</h3></div>
          <p class="node-desc">Registra latência, tokens, resolução e nota do cliente.</p>
          <span class="node-tag">Observabilidade</span>
        </div>

        <div class="edge-pill" style="left:268px; top:66px;">evento</div>
        <div class="edge-pill" style="left:562px; top:66px;">score &ge; 0.75</div>
        <div class="edge-pill" style="left:855px; top:66px;">contexto</div>
        <div class="edge-pill" style="left:1148px; top:66px;">resposta</div>
        <div class="edge-pill" style="left:415px; top:216px;">baixa confiança</div>
        <div class="edge-pill" style="left:1000px; top:216px;">function call</div>
        <div class="edge-pill" style="left:1292px; top:216px;">log + métrica</div>
      </div>
    </section>
  </div>

  <div class="figma-bar">
    <button onclick="fitScreen(1560)">Fit</button>
    <button onclick="setZoom(targetZoom / 1.15)">−</button>
    <span class="zoom-label" id="zoomLabel">100%</span>
    <button onclick="setZoom(targetZoom * 1.15)">+</button>
    <button onclick="resetCanvas()">Reset</button>
    <button id="modeBtn" onclick="toggleLayoutMode()">Fixo</button>
  </div>

  <script>
    let zoom = 1, panX = 0, panY = 0, targetZoom = 1, targetPanX = 0, targetPanY = 0;
    let isPanning = false, startX = 0, startY = 0, animId = null, lastTime = 0, isFixedMode = false;
    const stage = document.getElementById("canvasStage");
    const zoomLabel = document.getElementById("zoomLabel");

    function toggleLayoutMode() {
      isFixedMode = !isFixedMode;
      document.body.classList.toggle("fixed-mode", isFixedMode);
      document.getElementById("modeBtn").textContent = isFixedMode ? "Solto" : "Fixo";
      if (!isFixedMode) fitScreen(1560);
    }
    function renderTransform() {
      stage.style.transform = \`translate3d(\${panX}px, \${panY}px, 0) scale(\${zoom})\`;
      document.body.style.backgroundPosition = \`\${panX}px \${panY}px\`;
      const g = Math.max(10, 20 * zoom);
      document.body.style.backgroundSize = \`\${g}px \${g}px\`;
      if (zoomLabel) zoomLabel.textContent = \`\${Math.round(zoom * 100)}%\`;
    }
    function startAnimation() {
      if (animId) return;
      lastTime = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, (now - lastTime) / 1000); lastTime = now;
        const ease = 1 - Math.exp(-18 * dt);
        panX += (targetPanX - panX) * ease; panY += (targetPanY - panY) * ease; zoom += (targetZoom - zoom) * ease;
        if (Math.abs(targetPanX - panX) < 0.05 && Math.abs(targetPanY - panY) < 0.05 && Math.abs(targetZoom - zoom) < 0.0005) {
          panX = targetPanX; panY = targetPanY; zoom = targetZoom; renderTransform(); animId = null; return;
        }
        renderTransform(); animId = requestAnimationFrame(tick);
      };
      animId = requestAnimationFrame(tick);
    }
    function zoomAt(next, cx = window.innerWidth / 2, cy = window.innerHeight / 2) {
      const c = Math.min(2.5, Math.max(0.35, next));
      const r = c / targetZoom;
      targetPanX = cx - (cx - targetPanX) * r; targetPanY = cy - (cy - targetPanY) * r; targetZoom = c;
      startAnimation();
    }
    function setZoom(n) { zoomAt(n); }
    function resetCanvas() { targetZoom = 1; targetPanX = Math.max(0, (window.innerWidth - stage.offsetWidth) / 2); targetPanY = 0; startAnimation(); }
    function fitScreen(w = 1560) { const r = Math.min(1, (window.innerWidth - 48) / w); targetZoom = Math.max(0.35, r); targetPanX = (window.innerWidth - w * targetZoom) / 2; targetPanY = 16; startAnimation(); }
    function jumpTo(id) { const el = document.getElementById(id); if (!el) return; targetZoom = 1; targetPanX = Math.max(0, (window.innerWidth - stage.offsetWidth) / 2); targetPanY = Math.min(0, -(el.offsetTop - 28)); startAnimation(); }

    window.addEventListener("mousedown", (e) => {
      if (isFixedMode || (e.button !== 0 && e.button !== 1)) return;
      if (e.button === 1) e.preventDefault();
      if (e.button === 0 && e.target.closest("button, a, input")) return;
      if (animId) { cancelAnimationFrame(animId); animId = null; }
      targetPanX = panX; targetPanY = panY; targetZoom = zoom;
      isPanning = true; startX = e.clientX - panX; startY = e.clientY - panY; stage.classList.add("panning");
    });
    window.addEventListener("mousemove", (e) => { if (!isPanning) return; targetPanX = panX = e.clientX - startX; targetPanY = panY = e.clientY - startY; renderTransform(); });
    function stopPan() { if (!isPanning) return; isPanning = false; stage.classList.remove("panning"); }
    window.addEventListener("mouseup", stopPan); window.addEventListener("blur", stopPan);
    window.addEventListener("wheel", (e) => {
      if (isFixedMode) return; e.preventDefault();
      const m = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const dx = e.deltaX * m, dy = e.deltaY * m;
      if (e.ctrlKey || e.metaKey) zoomAt(targetZoom * Math.exp(-dy * 0.0022), e.clientX, e.clientY);
      else if (e.shiftKey && dx === 0) { targetPanX -= dy; startAnimation(); }
      else { targetPanX -= dx; targetPanY -= dy; startAnimation(); }
    }, { passive: false });
    window.addEventListener("DOMContentLoaded", () => { fitScreen(1560); panX = targetPanX; panY = targetPanY; zoom = targetZoom; renderTransform(); });
  </script>
</body>
</html>`;
}
