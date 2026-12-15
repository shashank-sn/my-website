import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const posts = JSON.parse(readFileSync("thoughts/posts.json", "utf8"));
const index = readFileSync("thoughts/index.html", "utf8");
const sitemap = readFileSync("sitemap.xml", "utf8");
const llms = readFileSync("llms.txt", "utf8");
const required = ["slug", "title", "date", "updated", "type", "readTime", "dek", "image", "imageAlt", "imgWidth", "imgHeight", "summary"];
const seen = new Set();

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(posts.length === 12, `thoughts/posts.json must contain 12 posts, found ${posts.length}`);

for (const post of posts) {
  assert(!seen.has(post.slug), `Duplicate thought slug: ${post.slug}`);
  seen.add(post.slug);
  for (const field of required) assert(post[field], `${post.slug} is missing ${field}`);

  const articlePath = `thoughts/${post.slug}/index.html`;
  const mirrorPath = `thoughts/${post.slug}.md`;
  const article = readFileSync(articlePath, "utf8");
  const publicUrl = `https://shashanksn.xyz/thoughts/${post.slug}/`;

  for (const filePath of [
    articlePath,
    mirrorPath,
    `assets/thoughts/${post.image}`,
    `cloudflare/dist/${articlePath}`,
    `cloudflare/dist/${mirrorPath}`,
    `cloudflare/dist/assets/thoughts/${post.image}`,
  ]) {
    assert(existsSync(filePath), `Missing thoughts release asset: ${filePath}`);
  }

  assert(index.includes(`href="${post.slug}/"`), `Thoughts index is missing ${post.slug}`);
  const canonical = article.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1];
  assert(canonical === publicUrl, `Canonical URL drifted for ${post.slug}: ${canonical}`);

  // Enforce >= 700 words per essay
  const bodyHtml = article.match(/<div class="essay-body">([\s\S]*?)<\/div>\s*<nav class="essay-pager"/)?.[1] ?? "";
  const words = bodyHtml.replace(/<[^>]+>/g, " ").replace(/&[a-z0-9#]+;/gi, " ").trim().split(/\s+/).filter(Boolean).length;
  assert(words >= 700, `Essay ${post.slug} is under 700 words (${words})`);

  // Enforce zero em-dashes, &#36;, or editorial tics in essay HTML
  assert(!article.includes("—") && !article.includes("&mdash;"), `Em-dash found in ${articlePath}`);
  assert(!article.includes("&#36;") && !article.includes("%26%2336%3B"), `Encoded dollar entity found in ${articlePath}`);

  const sitemapBlock = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)]
    .map((m) => m[1])
    .find((block) => block.includes(`<loc>${publicUrl}</loc>`));
  assert(sitemapBlock, `Sitemap is missing ${post.slug}`);
  assert(sitemapBlock.includes(`<lastmod>${post.updated}</lastmod>`), `Sitemap has wrong lastmod for ${post.slug}`);
  assert(llms.includes(publicUrl), `llms.txt is missing ${post.slug}`);
  assert(llms.includes(`${publicUrl.slice(0, -1)}.md`), `llms.txt is missing markdown mirror for ${post.slug}`);
}

assert((index.match(/class="archive-card"/g) ?? []).length === posts.length, "Thoughts card count mismatch");
assert(existsSync("thoughts.md"), "Generated thoughts.md is missing");
assert(existsSync("cloudflare/dist/thoughts.md"), "Cloudflare bundle is missing thoughts.md");

const sitemapUrls = [...sitemap.matchAll(/<loc>https:\/\/shashanksn\.xyz([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const publicPath of sitemapUrls) {
  const markdownPath = publicPath === "/"
    ? "index.md"
    : `${publicPath.slice(1).replace(/\/$/, "")}.md`;
  assert(existsSync(markdownPath), `Sitemap page missing Markdown twin: ${markdownPath}`);
  assert(existsSync(`cloudflare/dist/${markdownPath}`), `Cloudflare bundle missing Markdown twin: ${markdownPath}`);
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const p = `${dir}/${entry.name}`;
    return entry.isDirectory() ? walk(p) : [p];
  });
}

// Verify every HTML in cloudflare/dist has a non-empty .md twin
for (const htmlPath of walk("cloudflare/dist").filter((p) => p.endsWith(".html"))) {
  const relative = htmlPath.slice("cloudflare/dist/".length);
  const markdownRelative = relative === "index.html"
    ? "index.md"
    : relative.endsWith("/index.html")
      ? `${relative.slice(0, -"/index.html".length)}.md`
      : relative.replace(/\.html$/, ".md");
  const markdownPath = `cloudflare/dist/${markdownRelative}`;
  assert(existsSync(markdownPath), `Deployed HTML missing Markdown twin: ${markdownRelative}`);
  assert(readFileSync(markdownPath, "utf8").trim().split(/\s+/).length >= 3, `Markdown twin empty: ${markdownRelative}`);
}

// Verify alt text on all images & local assets on core + rebuilt HTML pages
const auditHtmlFiles = [
  "cloudflare/dist/index.html",
  "cloudflare/dist/404.html",
  "cloudflare/dist/websites-and-apps/index.html",
  "cloudflare/dist/thoughts/index.html",
  ...posts.map((p) => `cloudflare/dist/thoughts/${p.slug}/index.html`),
  "cloudflare/dist/old-pages/index.html",
  "cloudflare/dist/old-pages/websites-and-apps/index.html",
];

for (const htmlFile of auditHtmlFiles) {
  const content = readFileSync(htmlFile, "utf8");
  for (const imgTag of content.matchAll(/<img\b([^>]*)>/gi)) {
    const attrs = imgTag[1];
    const altMatch = attrs.match(/\balt=["']([^"']*)["']/i);
    assert(altMatch && altMatch[1].trim().length > 0, `Missing or empty alt text in ${htmlFile}: ${imgTag[0]}`);
    const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
    if (srcMatch && !srcMatch[1].startsWith("http") && !srcMatch[1].startsWith("data:")) {
      const target = srcMatch[1].startsWith("/")
        ? resolve("cloudflare/dist", srcMatch[1].slice(1).split("?")[0])
        : resolve(dirname(htmlFile), decodeURIComponent(srcMatch[1]).split("?")[0]);
      assert(existsSync(target), `Broken image path in ${htmlFile}: ${srcMatch[1]}`);
    }
  }
  for (const hrefTag of content.matchAll(/<(?:a|link)\b[^>]*href=["']([^"']+)["']/gi)) {
    const href = hrefTag[1];
    if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) continue;
    const target = href.startsWith("/")
      ? resolve("cloudflare/dist", href.slice(1).split("?")[0].split("#")[0])
      : resolve(dirname(htmlFile), decodeURIComponent(href).split("?")[0].split("#")[0]);
    const valid = existsSync(target) || existsSync(join(target, "index.html"));
    assert(valid, `Broken local link in ${htmlFile}: ${href}`);
  }
}

// Verify root letter, showcase, thoughts index, and 404 contain zero em-dashes
for (const cleanFile of ["index.html", "websites-and-apps/index.html", "thoughts/index.html", "404.html"]) {
  const raw = readFileSync(cleanFile, "utf8");
  assert(!raw.includes("—") && !raw.includes("&mdash;"), `Em-dash found in ${cleanFile}`);
}

console.log(`Release hygiene and thoughts checks passed for ${posts.length} essays and all rebuilt pages.`);
