export const DESIGN_THEMES = [
  {
    id: "brutalism",
    name: "Brutalism (awesome-design-skills)",
    desc: "Concreto cru: cantos 0px, borda 2.5px preta, sombra dura e tipografia grotesca.",
    fonts: "https://fonts.googleapis.com/css2?family=Darker+Grotesque:wght@600;800&family=JetBrains+Mono:wght@500;700&display=swap",
    tokens: {
      bgCanvas: "#F4F3EE",
      bgDot: "#111827",
      surface: "#FFFFFF",
      surfaceAux: "#EBE9E1",
      border: "#111827",
      textPrimary: "#111827",
      textBody: "#1F2937",
      textMuted: "#374151",
      primary: "#DD614C",
      primaryTint: "#FDE8E4",
      primaryText: "#7F1D1D",
      secondary: "#DAA144",
      secondaryTint: "#FEF3C7",
      success: "#111827",
      successBg: "#D1FAE5",
      warning: "#DAA144",
      warningBg: "#FEF3C7",
      barBg: "#111827"
    },
    extraCss: `
      body { font-family: "Darker Grotesque", system-ui, sans-serif; background-image: linear-gradient(to right, rgba(17,24,39,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,24,39,0.08) 1px, transparent 1px); background-size: 32px 32px; }
      .editorial-header, .diagram-frame, .node, .kpi-card, .edge-pill, .nav-pill { border-radius: 0 !important; border: 2.5px solid #111827 !important; box-shadow: 5px 5px 0 #111827 !important; }
      .diagram-frame { background: #FFFFFF !important; }
      .node--primary { border-top: 6px solid #DD614C !important; }
      .node--secondary { border-top: 6px solid #DAA144 !important; }
      .node-icon, .node-tag, .eyebrow, .frame-badge { border-radius: 0 !important; border: 1.5px solid #111827 !important; font-family: "JetBrains Mono", monospace; }
      .figma-bar, .figma-bar button { border-radius: 0 !important; border: 2px solid #FFFFFF; }
      h1, h2, .node-title { text-transform: uppercase; letter-spacing: -0.02em; }
    `
  },
  {
    id: "neo-brutalism",
    name: "Neo-Brutalism Pop",
    desc: "Blocos coloridos vibrantes com contorno preto e sombra deslocada.",
    fonts: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&display=swap",
    tokens: {
      bgCanvas: "#FFFDF5",
      bgDot: "#D4D4D8",
      surface: "#FFFFFF",
      surfaceAux: "#FEF08A",
      border: "#18181B",
      textPrimary: "#18181B",
      textBody: "#27272A",
      textMuted: "#52525B",
      primary: "#EC4899",
      primaryTint: "#FBCFE8",
      primaryText: "#831843",
      secondary: "#3B82F6",
      secondaryTint: "#BAE6FD",
      success: "#10B981",
      successBg: "#BBF7D0",
      warning: "#F59E0B",
      warningBg: "#FEF08A",
      barBg: "#18181B"
    },
    extraCss: `
      body { font-family: "Space Grotesk", system-ui, sans-serif; }
      .editorial-header { background: #FEF08A !important; border: 2.5px solid #18181B !important; border-radius: 12px !important; box-shadow: 5px 5px 0 #18181B !important; }
      .diagram-frame { background: #FFFFFF !important; border: 2.5px solid #18181B !important; border-radius: 14px !important; box-shadow: 6px 6px 0 #18181B !important; }
      .node { border: 2.5px solid #18181B !important; border-radius: 10px !important; box-shadow: 4px 4px 0 #18181B !important; }
      .node--primary { background: #FBCFE8 !important; }
      .node--secondary { background: #E0F2FE !important; }
      .node--success { background: #BBF7D0 !important; }
      .node--warning { background: #FEF08A !important; }
      .kpi-card { background: #FFFFFF !important; border: 2px solid #18181B !important; box-shadow: 3px 3px 0 #18181B !important; }
      .edge-pill, .nav-pill { border: 2px solid #18181B !important; box-shadow: 2px 2px 0 #18181B !important; }
    `
  },
  {
    id: "swiss-grid",
    name: "Swiss International Grid",
    desc: "Tipografia suíça rigorosa, 0px de raio, zero sombras e acento vermelho puro.",
    fonts: "https://fonts.googleapis.com/css2?family=Inter:wght@500;700;900&display=swap",
    tokens: {
      bgCanvas: "#FFFFFF",
      bgDot: "#E5E5E5",
      surface: "#FFFFFF",
      surfaceAux: "#F5F5F5",
      border: "#171717",
      textPrimary: "#0A0A0A",
      textBody: "#404040",
      textMuted: "#737373",
      primary: "#DC2626",
      primaryTint: "#FEE2E2",
      primaryText: "#991B1B",
      secondary: "#0A0A0A",
      secondaryTint: "#F5F5F5",
      success: "#0A0A0A",
      successBg: "#F5F5F5",
      warning: "#DC2626",
      warningBg: "#FEE2E2",
      barBg: "#0A0A0A"
    },
    extraCss: `
      body { font-family: "Inter", Helvetica, Arial, sans-serif; background-image: linear-gradient(to right, #F0F0F0 1px, transparent 1px), linear-gradient(to bottom, #F0F0F0 1px, transparent 1px); background-size: 40px 40px; }
      .editorial-header, .diagram-frame, .node, .kpi-card, .edge-pill, .nav-pill, .node-icon, .node-tag, .eyebrow, .frame-badge { border-radius: 0 !important; box-shadow: none !important; }
      .editorial-header { border: none !important; border-top: 6px solid #0A0A0A !important; border-bottom: 2px solid #0A0A0A !important; }
      .diagram-frame { background: #FFFFFF !important; border: 1.5px solid #0A0A0A !important; }
      .node { border: 1px solid #0A0A0A !important; }
      .node--primary { border-top: 4px solid #DC2626 !important; }
      h1 { font-weight: 900 !important; letter-spacing: -0.04em !important; }
    `
  },
  {
    id: "editorial-serif",
    name: "Editorial Magazine",
    desc: "Papel quente com tipografia serifada Newsreader e acento terracota.",
    fonts: "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,700&family=Inter:wght@400;600&display=swap",
    tokens: {
      bgCanvas: "#FAF7F2",
      bgDot: "#D6CFC2",
      surface: "#FFFFFF",
      surfaceAux: "#F5F0E6",
      border: "#E2DACB",
      textPrimary: "#1C1917",
      textBody: "#44403C",
      textMuted: "#78716C",
      primary: "#C2410C",
      primaryTint: "#FFEDD5",
      primaryText: "#9A3412",
      secondary: "#15803D",
      secondaryTint: "#DCFCE7",
      success: "#15803D",
      successBg: "#DCFCE7",
      warning: "#B45309",
      warningBg: "#FEF3C7",
      barBg: "#1C1917"
    },
    extraCss: `
      h1, h2, .node-title { font-family: "Newsreader", Georgia, serif !important; font-weight: 600 !important; }
      .editorial-header, .diagram-frame, .node, .kpi-card { border-radius: 6px !important; box-shadow: 0 2px 10px rgba(28,25,23,0.04) !important; }
      .editorial-header { border-top: 3px solid #C2410C !important; border-bottom: 3px double #D6CFC2 !important; }
    `
  },
  {
    id: "midnight-blueprint",
    name: "Midnight Blueprint CAD",
    desc: "Grid milimetrado azul-escuro, fonte monospace e estética de engenharia.",
    fonts: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&display=swap",
    tokens: {
      bgCanvas: "#090D16",
      bgDot: "#1E3A8A",
      surface: "#0F172A",
      surfaceAux: "#1E293B",
      border: "#1E3A8A",
      textPrimary: "#F8FAFC",
      textBody: "#CBD5E1",
      textMuted: "#64748B",
      primary: "#38BDF8",
      primaryTint: "rgba(56, 189, 248, 0.14)",
      primaryText: "#38BDF8",
      secondary: "#A78BFA",
      secondaryTint: "rgba(167, 139, 250, 0.14)",
      success: "#34D399",
      successBg: "rgba(52, 211, 153, 0.14)",
      warning: "#FBBF24",
      warningBg: "rgba(251, 191, 36, 0.14)",
      barBg: "rgba(9, 13, 22, 0.94)"
    },
    extraCss: `
      body { font-family: "JetBrains Mono", monospace !important; background-image: linear-gradient(to right, rgba(30,58,138,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,58,138,0.28) 1px, transparent 1px); background-size: 24px 24px; }
      .editorial-header, .diagram-frame, .node, .kpi-card { border-radius: 6px !important; border: 1px solid #1E3A8A !important; box-shadow: none !important; }
      .diagram-frame { background: rgba(15, 23, 42, 0.78) !important; }
    `
  },
  {
    id: "executive-magenta",
    name: "Executive Magenta (Clean)",
    desc: "Versão executiva e sóbria: ameixa refinado (#BE185D), ardósia e bordas finas 1px.",
    fonts: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
    tokens: {
      bgCanvas: "#FAFAFB",
      bgDot: "#E4E4E7",
      surface: "#FFFFFF",
      surfaceAux: "#F4F4F5",
      border: "#E4E4E7",
      textPrimary: "#18181B",
      textBody: "#52525B",
      textMuted: "#71717A",
      primary: "#BE185D",
      primaryTint: "#FDF2F8",
      primaryText: "#9D174D",
      secondary: "#334155",
      secondaryTint: "#F1F5F9",
      success: "#059669",
      successBg: "#ECFDF5",
      warning: "#D97706",
      warningBg: "#FFFBEB",
      barBg: "rgba(24, 24, 27, 0.94)"
    },
    extraCss: `
      body { font-family: "Inter", system-ui, sans-serif !important; }
      .editorial-header { border-radius: 10px !important; border-top: 2.5px solid #BE185D !important; box-shadow: 0 1px 3px rgba(9,9,11,0.04) !important; }
      .diagram-frame { background: rgba(255, 255, 255, 0.88) !important; border-radius: 12px !important; border: 1px solid #E4E4E7 !important; }
      .node { border-radius: 10px !important; border: 1px solid #E4E4E7 !important; box-shadow: 0 2px 6px rgba(9,9,11,0.04) !important; }
      .node--primary { border-top: 2px solid #BE185D !important; }
      .node--secondary { border-top: 2px solid #334155 !important; }
      .node--success { border-top: 2px solid #059669 !important; }
      .node--warning { border-top: 2px solid #D97706 !important; }
      .kpi-card { border-radius: 8px !important; background: #FAFAFA !important; }
      .node-icon { border-radius: 6px !important; }
      .edge-pill { box-shadow: 0 1px 3px rgba(9,9,11,0.05) !important; border-color: #E4E4E7 !important; color: #52525B !important; }
    `
  },
  {
    id: "editorial-magenta",
    name: "Editorial Magenta (Original)",
    desc: "Visual claro vibrante com cards arredondados e sombras suaves (base do a-1).",
    fonts: "",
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
    },
    extraCss: ""
  }
];

export function buildThemePrompt(theme) {
  const t = theme.tokens;
  return `Gere um canvas HTML estilo Figma usando o estilo "${theme.name}" (${theme.desc}):
- Fundo: ${t.bgCanvas} | Superfícies: ${t.surface} | Borda: ${t.border}
- Texto: ${t.textPrimary} / ${t.textBody}
- Primária: ${t.primary} | Secundária: ${t.secondary}
- Regras estruturais: ${theme.extraCss ? theme.extraCss.replace(/\s+/g, " ").trim() : "Cards arredondados 16px com sombras suaves."}`;
}

export function buildFlowHtml(theme) {
  const t = theme.tokens;
  const isDark = theme.id === "midnight-blueprint";
  const frameBg = isDark ? "rgba(15, 23, 42, 0.78)" : "rgba(255, 255, 255, 0.65)";
  const fontLink = theme.fonts ? `<link rel="stylesheet" href="${theme.fonts}" />` : "";

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Fluxo de Atendimento IA — ${theme.name}</title>
  ${fontLink}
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

    ${theme.extraCss || ""}
  </style>
</head>
<body>
  <div class="canvas-stage" id="canvasStage">
    <section class="editorial-header" id="header">
      <div>
        <div class="eyebrow">Estilo • ${theme.name}</div>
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
