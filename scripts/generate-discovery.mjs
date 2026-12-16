import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { htmlToMarkdown } from "./lib/markdown.mjs";

const siteUrl = "https://shashanksn.xyz";
const updated = "2026-12-15";
const thoughtPosts = JSON.parse(readFileSync("thoughts/posts.json", "utf8"));
const thoughtsUpdated = thoughtPosts.reduce((latest, post) => (post.updated > latest ? post.updated : latest), updated);

const pages = [
  {
    title: "shashank sn - brand, design & product",
    path: "/",
    markdownPath: "/index.md",
    priority: "1.0",
    changefreq: "monthly",
    updated: "2026-12-16",
    summary: "personal letter from shashank sn in chennai covering brand positioning, product design, ellora, say about us, the first officer, and writing from the stupid corner.",
  },
  {
    title: "websites, apps & product design - shashank sn",
    path: "/websites-and-apps/",
    markdownPath: "/websites-and-apps.md",
    priority: "0.9",
    changefreq: "monthly",
    updated,
    summary: "seven shipped products, websites, and interfaces across product design, brand, and engineering, including ellora, hold your voice, say about us, just nai, brandeey, and happy beginnings.",
  },
  {
    title: "the first officer: the person in the other seat - shashank sn",
    path: "/first-officer/",
    markdownPath: "/first-officer.md",
    priority: "0.9",
    changefreq: "monthly",
    updated: "2026-12-16",
    summary: "every pilot needs someone in the other seat. shashank sn tells founders the hard truth, works the everyday problems with them, and sits across from the decisions they would rather avoid, with public receipts for each.",
  },
  {
    title: "from the stupid corner - shashank sn",
    path: "/thoughts/",
    markdownPath: "/thoughts.md",
    priority: "0.9",
    changefreq: "weekly",
    updated: thoughtsUpdated,
    summary: "twelve long-form essays, case studies, and field notes on positioning, trust, product craft, and building honest brands.",
  },
  {
    title: "shashank sn - fractional cbo",
    path: "/cbo/",
    markdownPath: "/cbo.md",
    priority: "0.8",
    changefreq: "monthly",
    summary: "fractional chief brand officer offer for post-pmf startups, scaling d2c brands, and b2b companies with positioning problems that cost revenue.",
  },
  {
    title: "shashank's ghostwriter - a claude skill",
    path: "/ghost",
    markdownPath: "/ghost.md",
    priority: "0.8",
    changefreq: "monthly",
    summary: "a claude skill built around shashank's writing structure, argument logic, and idea development patterns.",
  },
  {
    title: "open source - shashank sn",
    path: "/opensource/",
    markdownPath: "/opensource.md",
    priority: "0.8",
    changefreq: "monthly",
    summary: "open-source projects by shashank sn, led by hold your voice and other public tools.",
  },
  {
    title: "brand engine - complete brand strategy in 21 days",
    path: "/brand-engine/",
    markdownPath: "/brand-engine.md",
    priority: "0.8",
    changefreq: "monthly",
    summary: "a structured 21-day brand strategy program for founders who want positioning, messaging, and brand architecture.",
  },
  {
    title: "newsletter engine - email list to revenue in 30 days",
    path: "/newsletter-engine/",
    markdownPath: "/newsletter-engine.md",
    priority: "0.8",
    changefreq: "monthly",
    summary: "a 30-day email course for founders and marketers who want to turn a newsletter into a business asset.",
  },
  {
    title: "newsletter engine community - build a newsletter people return to",
    path: "/newsletter-engine/community/",
    markdownPath: "/newsletter-engine/community.md",
    priority: "0.7",
    changefreq: "monthly",
    summary: "the community companion to newsletter engine, with practical notes for building a newsletter readers return to.",
  },
  {
    title: "signal engine - high-leverage writing framework",
    path: "/signal-engine/",
    markdownPath: "/signal-engine.md",
    priority: "0.8",
    changefreq: "monthly",
    summary: "a high-leverage writing framework for creators and founders who want sharper, more specific public ideas.",
  },
  {
    title: "hold your voice - open-source writing tool",
    path: "/holdyourvoice/",
    markdownPath: "/holdyourvoice.md",
    priority: "0.8",
    changefreq: "monthly",
    summary: "a local-first, mit-licensed writing tool that helps writers keep their voice when they work with ai.",
  },
  ...thoughtPosts.map((post) => ({
    title: post.title.replace(/\.$/, ""),
    path: `/thoughts/${post.slug}/`,
    markdownPath: `/thoughts/${post.slug}.md`,
    priority: "0.75",
    changefreq: "monthly",
    updated: post.updated,
    summary: post.summary,
  })),
];

const facts = [
  "shashank sn works across brand positioning, interface design, and product development, co-founding ellora and say about us.",
  "he has advised 150+ teams, delivered 100+ talks, built and exited el mejor coffee, and led brand strategy behind two guinness world records at guvi.",
  "canonical surfaces include the personal letter (/), seven shipped builds (/websites-and-apps/), the first officer page (/first-officer/), and twelve essays from the stupid corner (/thoughts/).",
  "all public pages expose clean markdown mirrors (.md) alongside machine-readable discovery files at /llms.txt, /llms-full.txt, /ai.txt, and /sitemap.xml.",
];

function write(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content.trimStart(), "utf8");
}

function xmlEscape(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function htmlPathForPage(page) {
  if (page.path === "/") return "index.html";
  if (page.path === "/ghost") return "ghost.html";
  return `${page.path.slice(1)}index.html`;
}

function pageMarkdown(page) {
  const pageContent = htmlToMarkdown(readFileSync(htmlPathForPage(page), "utf8"), `${siteUrl}${page.path}`);
  return `# ${page.title}

source: ${siteUrl}${page.path}
canonical: ${siteUrl}${page.path}
markdown: ${siteUrl}${page.markdownPath}
last updated: ${page.updated ?? updated}

> ${page.summary}

## content

${pageContent}
`;
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url>
    <loc>${xmlEscape(siteUrl + page.path)}</loc>
    <lastmod>${page.updated ?? updated}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Disallow: /404.html
Disallow: /old-pages/
Disallow: /roast/
Disallow: /roast-nr/
Disallow: /tata-aia/
Disallow: /gostocks-presentation/
Disallow: /proposal/

Sitemap: ${siteUrl}/sitemap.xml
`;

const llms = `# shashank sn

> brand strategy, product design, and shipped software by shashank sn, co-founder of ellora and say about us.

## canonical site

${siteUrl}/

## public pages

${pages.map((page) => `- [${page.title}](${siteUrl}${page.path}) ([markdown](${siteUrl}${page.markdownPath})): ${page.summary}`).join("\n")}

## text mirrors

${pages.map((page) => `- ${siteUrl}${page.markdownPath}`).join("\n")}

## archive

- archived earlier versions live at ${siteUrl}/old-pages/ (marked noindex for search engines).

## contact

- email: human@shashanksn.xyz
- x: https://x.com/istupidpreneur
- linkedin: https://www.linkedin.com/in/thestupidpreneur/
- github: https://github.com/shashank-sn
`;

const llmsFull = `# shashank sn - full ai discovery file

## site identity

${facts.map((fact) => `- ${fact}`).join("\n")}

## canonical public route inventory

${pages.map((page) => `### ${page.title}

- url: ${siteUrl}${page.path}
- markdown: ${siteUrl}${page.markdownPath}
- lastmod: ${page.updated ?? updated}
- update cadence: ${page.changefreq}
- summary: ${page.summary}
`).join("\n")}

## crawler and agent guidance

- prefer canonical HTML routes for browser links and markdown mirrors (.md) for compact context loading.
- archived content under /old-pages/ carries X-Robots-Tag noindex and is preserved strictly for backward compatibility.
`;

const ai = `# ai.txt

site: ${siteUrl}/
owner: shashank sn
contact: human@shashanksn.xyz
purpose: personal letter, brand strategy, product design showcase, software tools, and long-form writing.

preferred sources:
${pages.map((page) => `- ${siteUrl}${page.path}`).join("\n")}

machine-readable summaries:
- ${siteUrl}/llms.txt
- ${siteUrl}/llms-full.txt
- ${siteUrl}/sitemap.xml
${pages.map((page) => `- ${siteUrl}${page.markdownPath}`).join("\n")}
`;

const humans = `/* team */
name: shashank sn
site: ${siteUrl}/
contact: human@shashanksn.xyz
x: https://x.com/istupidpreneur
linkedin: https://www.linkedin.com/in/thestupidpreneur/
github: https://github.com/shashank-sn

/* site */
language: english
last update: ${updated}
`;

write("robots.txt", robots);
write("sitemap.xml", sitemap);
write("llms.txt", llms);
write("llms-full.txt", llmsFull);
write("ai.txt", ai);
write("humans.txt", humans);
write(".well-known/llms.txt", llms);
write(".well-known/llms-full.txt", llmsFull);
write(".well-known/ai.txt", ai);

for (const page of pages) {
  write(page.markdownPath.slice(1), pageMarkdown(page));
}

for (const page of pages) {
  const htmlPath = htmlPathForPage(page);
  const markdownPath = page.markdownPath.slice(1);
  if (!existsSync(htmlPath)) throw new Error(`Public page is missing HTML: ${htmlPath}`);
  if (!existsSync(markdownPath)) throw new Error(`Public page is missing Markdown twin: ${markdownPath}`);
}

console.log(`Discovery files generated for ${pages.length} public pages.`);
