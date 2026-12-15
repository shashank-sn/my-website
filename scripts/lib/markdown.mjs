export function decodeHtml(value) {
  return value
    .replaceAll("&nbsp;", " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&rsquo;", "’")
    .replaceAll("&lsquo;", "‘")
    .replaceAll("&ldquo;", "“")
    .replaceAll("&rdquo;", "”")
    .replaceAll("&mdash;", "—")
    .replaceAll("&ndash;", "–")
    .replaceAll("&rarr;", "→")
    .replaceAll("&larr;", "←")
    .replaceAll("&middot;", "·")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)));
}

function collapseText(htmlSnippet) {
  return decodeHtml(htmlSnippet.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

export function stripVisualNoise(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(head|style|script|svg|noscript|figcaption)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<header\b[^>]*class=["'][^"']*\btopbar\b[^"']*["'][^>]*>[\s\S]*?<\/header>/gi, "")
    .replace(/<a\b[^>]*class=["'][^"']*\bskip-link\b[^"']*["'][^>]*>[\s\S]*?<\/a>/gi, "")
    .replace(/<div\b[^>]*class=["'][^"']*\bscroll-progress\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, "")
    .replace(/<span\b[^>]*id=["']greetingWellLine["'][^>]*>[\s\S]*?<span\b[^>]*id=["']wellHello["'][^>]*>[\s\S]*?<\/span>\s*<\/span>/gi, "well, hello.")
    .replace(/<span\b[^>]*class=["'][^"']*brand-letters[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, "shashank sn")
    .replace(/<button\b[^>]*id=["']waveBadge["'][^>]*>[\s\S]*?<\/button>/gi, "")
    .replace(/<span\b[^>]*class=["'][^"']*(?:wave-hand|note-plus)[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, "")
    .replace(/<img\b[^>]*>/gi, "");
}

export function htmlToMarkdown(html, baseUrl) {
  const cleaned = stripVisualNoise(html)
    .replace(/<button\b[^>]*class=["'][^"']*\bnote-trigger\b[^"']*["'][^>]*>([\s\S]*?)<\/button>/gi, (_, inner) => {
      const title = inner.match(/<span\b[^>]*class=["'][^"']*\bnote-title\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i)?.[1] ?? inner;
      const tag = inner.match(/<span\b[^>]*class=["'][^"']*\bnote-tag\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i)?.[1] ?? "";
      return `\n### ${collapseText(title)}${tag ? ` (${collapseText(tag)})` : ""}\n`;
    })
    .replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => {
      let resolved = href;
      if (!href.startsWith("#") && !href.startsWith("mailto:") && !href.startsWith("tel:")) {
        try {
          resolved = new URL(href, baseUrl).href;
        } catch {
          resolved = href;
        }
      }
      const cleanLabel = collapseText(label);
      return `[${cleanLabel}](${resolved})`;
    })
    .replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, (_, inner) => `\n# ${collapseText(inner)}\n`)
    .replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, (_, inner) => `\n## ${collapseText(inner)}\n`)
    .replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, (_, inner) => `\n### ${collapseText(inner)}\n`)
    .replace(/<li\b[^>]*>\s*<b>(\d+)<\/b>\s*<span>([\s\S]*?)<\/span>\s*<\/li>/gi, (_, num, inner) => `\n${num}. ${collapseText(inner)}`)
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `\n- ${inner.trim()}`)
    .replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, inner) => `\n> ${collapseText(inner)}\n`)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|section|article|header|footer|figure|ul|ol|nav)>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  return decodeHtml(cleaned)
    .replace(/-\s*\n\s*(###\s+)/g, "\n$1")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
