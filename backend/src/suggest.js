const STOP_WORDS = new Set([
  "de", "da", "do", "das", "dos", "e", "em", "para", "com", "um", "uma",
  "os", "as", "por", "no", "na", "html", "md", "markdown", "prd", "fluxo",
  "mapa", "guia", "ia", "doc", "docs", "v1", "v2"
]);

export function suggestFolderName(names = []) {
  const tokenize = (s) =>
    String(s || "")
      .toLowerCase()
      .replace(/\.(html|htm|md|markdown)$/i, "")
      .replace(/[^a-zà-ú0-9\s]/gi, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  const lists = names.map(tokenize);
  if (lists.length >= 2) {
    const common = lists[0].filter((w) => lists.slice(1).every((l) => l.includes(w)));
    if (common.length > 0) {
      return capitalize(common[0]);
    }
  }
  const fallback = lists.flat()[0] || "Nova Pasta";
  return capitalize(fallback);
}

export function extractSnippet(type, content) {
  if (!content) return "";
  if (type === "md") {
    return content
      .split("\n")
      .slice(0, 8)
      .join("\n");
  }
  return content.slice(0, 300);
}

export function extractTitle(filename, type, content) {
  if (type === "md" && content) {
    const h1 = content.match(/^#\s+(.+)$/m);
    if (h1 && !filename) return h1[1].trim();
  }
  return filename || "Sem título";
}

export function normalizeBaseName(name) {
  return String(name || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\.(html|htm|md|markdown)$/i, "")
    .replace(/([_\-\s]+v\d+|\s*\(\d+\))$/i, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
