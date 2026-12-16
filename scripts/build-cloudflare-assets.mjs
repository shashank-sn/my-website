import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { htmlToMarkdown } from "./lib/markdown.mjs";

const outputDir = "cloudflare/dist";
const siteUrl = "https://shashanksn.xyz";
const publicPaths = [
  ".well-known",
  "404.html",
  "_headers",
  "_redirects",
  "ai.txt",
  "assets",
  "brand-engine",
  "brand-engine.md",
  "cbo",
  "cbo.md",
  "favicon.png",
  "first-officer",
  "first-officer.md",
  "favicon.svg",
  "fonts",
  "ghost.html",
  "ghost.md",
  "gostocks-presentation",
  "hero-thumbnail.svg",
  "holdyourvoice",
  "holdyourvoice.md",
  "home.html",
  "humans.txt",
  "hyv-roast-images",
  "index.html",
  "index.md",
  "llms-full.txt",
  "llms.txt",
  "logo-s.svg",
  "newsletter-engine",
  "newsletter-engine.md",
  "old-pages",
  "opensource",
  "opensource.md",
  "proposal",
  "roast",
  "roast-nr",
  "robots.txt",
  "script.js",
  "scroll-progress.js",
  "security.txt",
  "shashank-cutout.png",
  "signal-engine",
  "signal-engine.md",
  "sitemap.xml",
  "sitemap.xsl",
  "styles.css",
  "tata-aia",
  "thoughts",
  "thoughts.md",
  "thumbnail.png",
  "websites-and-apps",
  "websites-and-apps.md",
];

execFileSync(process.execPath, ["scripts/generate-thoughts-index.mjs"], { stdio: "inherit" });
execFileSync(process.execPath, ["scripts/generate-discovery.mjs"], { stdio: "inherit" });

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });

for (const path of publicPaths) {
  if (!existsSync(path)) {
    throw new Error(`Missing public path: ${path}`);
  }
  const target = join(outputDir, path);
  mkdirSync(dirname(target), { recursive: true });
  cpSync(path, target, { recursive: true });
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

// Generate missing Markdown twins for any additional HTML pages (e.g. old-pages, roast, proposals)
for (const htmlPath of walk(outputDir).filter((path) => path.endsWith(".html"))) {
  const relative = htmlPath.slice(`${outputDir}/`.length);
  const markdownRelative = relative === "index.html"
    ? "index.md"
    : relative.endsWith("/index.html")
      ? `${relative.slice(0, -"/index.html".length)}.md`
      : relative.replace(/\.html$/, ".md");
  const publicPath = relative === "index.html"
    ? "/"
    : relative.endsWith("/index.html")
      ? `/${relative.slice(0, -"index.html".length)}`
      : `/${relative}`;
  const markdownPath = join(outputDir, markdownRelative);
  if (!existsSync(markdownPath)) {
    const mdContent = `${htmlToMarkdown(readFileSync(htmlPath, "utf8"), `${siteUrl}${publicPath}`)}\n`;
    mkdirSync(dirname(markdownPath), { recursive: true });
    writeFileSync(markdownPath, mdContent, "utf8");
    // Also persist old-pages .md twins cleanly in source repo so every checked-in HTML page has a checked-in .md file
    if (relative.startsWith("old-pages/") && !existsSync(markdownRelative)) {
      mkdirSync(dirname(markdownRelative), { recursive: true });
      writeFileSync(markdownRelative, mdContent, "utf8");
    }
  }
}

execFileSync(process.execPath, ["scripts/check-thoughts-release.mjs"], { stdio: "inherit" });
console.log(`Cloudflare assets written to ${outputDir}/ with ${publicPaths.length} public entries.`);
