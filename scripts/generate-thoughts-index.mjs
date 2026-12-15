import { existsSync, readFileSync, writeFileSync } from "node:fs";

const posts = JSON.parse(readFileSync("thoughts/posts.json", "utf8"));
const siteUrl = "https://shashanksn.xyz";

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

for (const post of posts) {
  const required = ["slug", "title", "date", "updated", "type", "readTime", "dek", "image", "imageAlt", "imgWidth", "imgHeight", "summary"];
  for (const field of required) {
    if (!post[field]) throw new Error(`thoughts/posts.json: ${post.slug ?? "post"} is missing ${field}`);
  }
  if (!existsSync(`thoughts/${post.slug}/index.html`)) {
    throw new Error(`Missing article: thoughts/${post.slug}/index.html`);
  }
  if (!existsSync(`assets/thoughts/${post.image}`)) {
    throw new Error(`Missing cover image: assets/thoughts/${post.image}`);
  }
}

const cards = posts.map((post, index) => `        <li class="archive-card">
          <a href="${esc(post.slug)}/">
            <img class="archive-thumb" src="../assets/thoughts/${esc(post.image)}" alt="${esc(post.imageAlt)}" width="${Number(post.imgWidth)}" height="${Number(post.imgHeight)}"${index === 0 ? "" : ' loading="lazy"'} />
            <div class="archive-card-body">
              <div class="archive-card-top">
                <span>${esc(post.type)}</span>
                <span>${esc(post.readTime)}</span>
              </div>
              <h2>${esc(post.title)}</h2>
              <p>${esc(post.dek)}</p>
            </div>
          </a>
        </li>`).join("\n");

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>from the stupid corner - shashank sn</title>
  <link rel="icon" type="image/svg+xml" href="../favicon.svg" />
  <link rel="icon" type="image/png" href="../favicon.png" />
  <link rel="canonical" href="${siteUrl}/thoughts/" />
  <link rel="alternate" type="text/markdown" href="${siteUrl}/thoughts.md" />
  <meta name="description" content="12 essays, case studies, and field notes on positioning, trust, product craft, and building honest brands." />
  <meta property="og:title" content="from the stupid corner - shashank sn" />
  <meta property="og:description" content="12 essays, case studies, and field notes on positioning, trust, product craft, and building honest brands." />
  <meta property="og:url" content="${siteUrl}/thoughts/" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="shashank sn" />
  <meta property="og:image" content="${siteUrl}/thumbnail.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@istupidpreneur" />
  <meta name="twitter:title" content="from the stupid corner - shashank sn" />
  <meta name="twitter:description" content="12 essays, case studies, and field notes on positioning, trust, and product craft." />
  <meta name="twitter:image" content="${siteUrl}/thumbnail.png" />
  <link rel="preload" href="../fonts/AlloVariable.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="../styles.css?v=8" />
  <link rel="stylesheet" href="essay.css?v=5" />
</head>
<body>
  <div class="scroll-progress" aria-hidden="true"><span class="scroll-progress-bar" id="scrollProgress"></span></div>
  <a class="skip-link" href="#archive">skip to essays</a>

  <header class="topbar">
    <div class="brand-wrap">
      <a class="brand" href="../" aria-label="back to shashank sn homepage">
        <span class="brand-stage" aria-hidden="true">
          <svg class="brand-svg state-stamp active" viewBox="0 0 36 36" fill="none">
            <defs>
              <radialGradient id="waxFace" cx="35%" cy="28%" r="72%">
                <stop offset="0%" stop-color="#ff8a6b" />
                <stop offset="52%" stop-color="#e85d44" />
                <stop offset="100%" stop-color="#b83b27" />
              </radialGradient>
              <linearGradient id="waxGroove" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#7c1d12" stop-opacity="0.55" />
                <stop offset="100%" stop-color="#ffb199" stop-opacity="0.4" />
              </linearGradient>
            </defs>
            <path d="M18 2.2C21.5 2 24.8 3.1 27.6 5C30.4 6.9 32.7 9.7 33.4 13.1C34.2 16.6 33.7 20.5 32.1 23.9C30.5 27.3 27.9 30.6 24.4 32.2C20.9 33.8 16.9 33.9 13.3 32.7C9.6 31.4 6.1 29.2 4.3 25.7C2.4 22.2 2.2 17.8 3.2 14C4.2 10.2 6.3 6.8 9.4 4.8C12.3 2.9 15 2.4 18 2.2Z" fill="url(#waxFace)" stroke="#7c1d12" stroke-opacity="0.35" stroke-width="0.9" />
            <path d="M7.6 9.8C10 6.2 13.9 4.2 18.2 4.1C21.6 4 24.8 5.1 27.2 7.2" stroke="#ffd2c4" stroke-opacity="0.45" stroke-width="1.3" stroke-linecap="round" />
            <circle cx="18" cy="18" r="11.4" stroke="url(#waxGroove)" stroke-width="1.4" fill="#b83b27" fill-opacity="0.34" />
            <text x="18" y="24.2" text-anchor="middle" fill="#6b180e" fill-opacity="0.58" style="font-family: 'Allo', sans-serif; font-size: 19px; font-weight: 720; font-variation-settings: 'ROND' 85, 'opsz' 24;">S</text>
            <text x="18" y="23.4" text-anchor="middle" fill="#fff7ed" style="font-family: 'Allo', sans-serif; font-size: 19px; font-weight: 720; font-variation-settings: 'ROND' 85, 'opsz' 24;">S</text>
          </svg>
        </span>
        <span class="brand-letters"><span>s</span><span>h</span><span>a</span><span>s</span><span>h</span><span>a</span><span>n</span><span>k</span><span class="sp">&nbsp;</span><span>s</span><span>n</span></span>
      </a>
    </div>
  </header>

  <main id="archive" class="sheet" tabindex="-1">
    <article class="letter">
      <a class="essay-nav" href="../">&larr; back to the letter</a>

      <h1 class="essay-title">essays, case studies &amp; field notes</h1>
      <p class="essay-dek">
        long-form notes on positioning, trust, product craft, and building honest brands at <a class="pen-link p-amber" href="https://getellora.com" target="_blank" rel="noopener">ellora</a> and beyond.
      </p>

      <ul class="archive-list">
${cards}
      </ul>

      <footer class="signoff">
        <p class="postscript">
          <strong>p.s.</strong> want to work together? write to <a class="pen-link p-mint" href="mailto:human@shashanksn.xyz?subject=collaborating%20together">human@shashanksn.xyz</a>.
        </p>
        <div class="footer-bar">
          <span>say something obvious. then build it.</span>
          <div class="social-links">
            <a href="../">home</a>
            <a href="../websites-and-apps/">work</a>
            <a href="https://getellora.com" target="_blank" rel="noopener">ellora</a>
            <a href="https://x.com/istupidpreneur" target="_blank" rel="noopener">x</a>
            <a href="https://github.com/shashank-sn" target="_blank" rel="noopener">github</a>
          </div>
        </div>
      </footer>
    </article>
  </main>

  <script src="../scroll-progress.js?v=1"></script>
</body>
</html>
`;

writeFileSync("thoughts/index.html", html, "utf8");
console.log(`Thoughts index generated from ${posts.length} posts.`);
