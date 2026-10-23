import { watch } from "node:fs";
import { createServer } from "node:http";
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";
import { fileCabinet } from "./file-cabinet.mjs";

const siteRoot = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(siteRoot);
const contentRoot = path.join(root, "content");
const output = path.join(root, "dist");
const markdown = new MarkdownIt({ html: true, linkify: true, typographer: true });
const siteUrl = (process.env.SITE_URL || "https://prnvh.github.io").replace(/\/$/, "");

const collections = {
  posts: { output: "blog", title: "Blog", intro: "Essays, notes, and ideas.", empty: "coming soon" },
  literature: { output: "literature", title: "Literature", intro: "Book recommendations, film opinions, paper notes, and thoughts on things worth reading or watching.", empty: "Books, films, papers, and other cultural detours will collect here as they earn a recommendation—or an argument." },
  projects: { output: "projects", title: "Projects", intro: "Research, experiments, and things I've built." },
  writeups: { output: "writeups", title: "Writing", intro: "Papers, research notes, and newsletters.", empty: "More writing soon." }
};

const escapeHtml = (value = "") => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#39;");

const slugify = (value) => String(value)
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");

const displayDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return String(value);
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date);
};

const sortItems = (a, b) => {
  const aOrder = Number.isFinite(Number(a.data.order)) ? Number(a.data.order) : Infinity;
  const bOrder = Number.isFinite(Number(b.data.order)) ? Number(b.data.order) : Infinity;
  if (aOrder !== bOrder) return aOrder - bOrder;
  return String(b.data.date || "").localeCompare(String(a.data.date || "")) || a.data.title.localeCompare(b.data.title);
};

const boundedNumber = (value, fallback, min, max) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};

async function readMarkdown(file) {
  const parsed = matter(await readFile(file, "utf8"));
  return { data: parsed.data, body: parsed.content, html: markdown.render(parsed.content) };
}

async function loadCollection(name, config) {
  const directory = path.join(contentRoot, name);
  let files = [];
  try {
    files = (await readdir(directory)).filter((file) => file.endsWith(".md"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  const items = await Promise.all(files.map(async (file) => {
    const item = await readMarkdown(path.join(directory, file));
    const slug = item.data.slug || slugify(path.basename(file, ".md"));
    const customPermalink = item.data.permalink ? String(item.data.permalink).replace(/^\//, "") : "";
    const outputPath = customPermalink
      ? path.join(output, customPermalink)
      : path.join(output, config.output, slug, "index.html");
    const url = customPermalink ? `/${customPermalink}` : `/${config.output}/${slug}/`;
    return { ...item, file, slug, outputPath, url, collection: name };
  }));

  return items.filter((item) => item.data.draft !== true).sort(sortItems);
}

function socialHead({ title, description, url, type = "website" }) {
  const fullTitle = title === "Pranav Harikumar" ? title : `${title} - Pranav Harikumar`;
  const canonical = `${siteUrl}${url}`;
  const socialImage = `${siteUrl}/assets/social/pranav-social-card.gif`;
  return `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(fullTitle)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${escapeHtml(canonical)}">
<meta property="og:site_name" content="Pranav Harikumar">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:type" content="${type}">
<meta property="og:url" content="${escapeHtml(canonical)}">
<meta property="og:image" content="${escapeHtml(socialImage)}">
<meta property="og:image:type" content="image/gif">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${escapeHtml(socialImage)}">
<meta name="theme-color" content="#ffffff">
<link rel="stylesheet" href="/site.css">`;
}

function page({ title, description, url, body, type = "website", bodyClass = "home-page minimal-home" }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
${socialHead({ title, description, url, type })}
</head>
<body class="${bodyClass}">
${body}
</body>
</html>
`;
}

function linksMarkup(links) {
  if (!Array.isArray(links) || links.length === 0) return "";
  return `<p class="item-links">${links.map((link) => {
    const external = /^https?:\/\//.test(link.url || "");
    return `<a href="${escapeHtml(link.url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${escapeHtml(link.label)}</a>`;
  }).join(" / ")}</p>`;
}

function itemList(items, emptyText = "Nothing here yet. Add a Markdown file and it will appear automatically.") {
  if (items.length === 0) return `<p class="empty-state">${escapeHtml(emptyText)}</p>`;
  return `<div class="content-list">
${items.map((item) => {
    const summary = item.data.summary || "";
    const date = displayDate(item.data.date);
    const kind = item.data.kind ? String(item.data.kind) : "";
    const meta = [kind, date].filter(Boolean).join(" · ");
    const image = item.data.image ? String(item.data.image) : "";
    const imageAlt = item.data.image_alt || item.data.title || item.slug;
    return `  <article class="content-card${image ? " has-image" : ""}">
    <div class="content-card-copy">
      <h2><a href="${escapeHtml(item.url)}">${escapeHtml(item.data.title || item.slug)}</a></h2>
      ${meta ? `<p class="content-meta">${escapeHtml(meta)}</p>` : ""}
      ${summary ? `<p>${escapeHtml(summary)}</p>` : ""}
      ${linksMarkup(item.data.links)}
    </div>
    ${image ? `<a class="content-card-image" href="${escapeHtml(item.url)}" aria-label="Read ${escapeHtml(item.data.title || item.slug)}"><img src="${escapeHtml(image)}" alt="${escapeHtml(imageAlt)}" loading="lazy"></a>` : ""}
  </article>`;
  }).join("\n")}
</div>`;
}

function projectIndex(items) {
  return `<div class="project-index">${items.map((item) => `
  <article class="project-entry">
    <a class="project-entry-link" href="${escapeHtml(item.data.external_url || item.url)}"${item.data.external_url ? ' target="_blank" rel="noopener noreferrer"' : ""}>
      <div class="project-entry-heading">
        <h2>${escapeHtml(item.data.index_title || item.data.title)}</h2>
        <span class="project-entry-arrow" aria-hidden="true">${item.data.external_url ? "↗" : "→"}</span>
      </div>
      <p>${escapeHtml(item.data.summary || "")}</p>
      ${item.data.category || item.data.kind || item.data.date ? `<span class="project-entry-category">${escapeHtml([item.data.category || item.data.kind, displayDate(item.data.date)].filter(Boolean).join(" · "))}</span>` : ""}
    </a>
  </article>`).join("\n")}</div>`;
}

function writingIndex(posts) {
  return `<div class="writing-archive">
    <header class="quiet-writing-header"><h1>writing</h1></header>
    <section id="blog" class="quiet-blog" aria-labelledby="blog-heading">
      <h2 id="blog-heading">blog</h2>
      <div class="quiet-posts">${posts.map(item => `<a href="${escapeHtml(item.url)}" title="${escapeHtml(item.data.title)}">${escapeHtml(item.data.title)}</a>`).join("\n") || '<p class="writing-empty">coming soon.</p>'}</div>
    </section>
    <p class="writing-research-link"><a href="/projects/#research">research projects <span aria-hidden="true">→</span></a></p>
  </div>`;
}

function researchSection(writeups) {
  return `<link rel="stylesheet" href="/file-cabinet.css">
  <section id="research" class="quiet-research projects-research" aria-labelledby="research-heading">
    <h2 id="research-heading">papers &amp; research</h2>
    ${fileCabinet(writeups)}
  </section>
  <script src="/file-cabinet.js" defer></script>`;
}

async function writePage(file, contents) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, contents);
}

async function emptyOutput() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      await rm(output, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
      return;
    } catch (error) {
      if (attempt === 4) throw error;
      await new Promise((resolve) => setTimeout(resolve, 150 * (attempt + 1)));
    }
  }
}

function homeSidebar(home, currentUrl = "/") {
  const github = home.data.github || "https://github.com/prnvh";
  const linkedin = home.data.linkedin || "https://www.linkedin.com/in/pranav-h2/";
  const email = home.data.email || "prnvvh@gmail.com";
  const navLink = (url, label) => `<a href="${url}"${currentUrl === url || (url !== "/" && currentUrl.startsWith(url)) ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<aside class="home-sidebar" aria-label="site links">
  <nav aria-labelledby="links-label">
    <p class="sidebar-label" id="links-label">links</p>
    <a class="social-link" href="${escapeHtml(github)}" target="_blank" rel="noopener noreferrer"><svg class="social-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.24c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.31c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z"/></svg><span>github</span></a>
    <a class="social-link" href="${escapeHtml(linkedin)}" target="_blank" rel="noopener noreferrer"><svg class="social-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.32 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.1 20.45H3.54V9H7.1v11.45Z"/></svg><span>linkedin</span></a>
    <a class="social-link" href="mailto:${escapeHtml(email)}"><svg class="social-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z"/></svg><span>email</span></a>
  </nav>
  <nav aria-labelledby="takes-label">
    <p class="sidebar-label" id="takes-label">takes</p>
    ${navLink("/", "home")}
    ${navLink("/writeups/", "writing")}
    ${navLink("/projects/", "projects")}
    <a href="https://frontiermanual.blog" target="_blank" rel="noopener noreferrer">knowledge base <span class="external-arrow" aria-hidden="true">↗</span></a>
    <a href="https://infrequent-jumper-7ee.notion.site/Bookshelf-06b6a9e0fd6d82d3ab760166e80391f0" target="_blank" rel="noopener noreferrer">bookshelf <span class="external-arrow" aria-hidden="true">↗</span></a>
  </nav>
</aside>`;
}

async function build() {
  await emptyOutput();
  await mkdir(output, { recursive: true });

  const home = await readMarkdown(path.join(contentRoot, "home.md"));
  const loaded = {};
  for (const [name, config] of Object.entries(collections)) loaded[name] = await loadCollection(name, config);

  const homeTitle = home.data.title || "Pranav Harikumar";
  const homeDescription = home.data.description || "Pranav Harikumar's personal site.";
  const homeTextScale = boundedNumber(home.data.home_text_scale, 1, 0.8, 1.35);
  const homeTextWidth = boundedNumber(home.data.home_text_width, 640, 480, 760);
  const homeBody = `${homeSidebar(home)}
<main class="plain-page" style="--home-text-scale: ${homeTextScale}; --home-text-width: ${homeTextWidth}px">
  <h1>${escapeHtml(homeTitle)}</h1>
  <div class="markdown-content">${home.html}</div>
</main>`;
  await writePage(path.join(output, "index.html"), page({ title: homeTitle, description: homeDescription, url: "/", body: homeBody, bodyClass: "home-page minimal-home sidebar-home" }));

  for (const [name, config] of Object.entries(collections)) {
    const items = loaded[name];
    const collectionBody = `${homeSidebar(home, `/${config.output}/`)}
<main class="plain-page${name === "projects" || name === "writeups" ? " projects-index-page" : ""}${name === "projects" ? " research-index-page" : ""}">
  ${name === "projects" ? `<header class="project-index-header">
    <h1>Projects<span class="project-count">${items.length}</span></h1>
    <p>A few things I've built and questions I'm exploring.</p>
  </header>
  ${projectIndex(items)}
  ${researchSection(loaded.writeups)}` : name === "writeups" ? writingIndex(loaded.posts) : `<h1>${escapeHtml(config.title)}</h1>
  <p class="intro">${escapeHtml(config.intro)}</p>
  <hr>
  ${itemList(items, config.empty)}`}
</main>`;
    if (name !== "posts") {
      await writePage(path.join(output, config.output, "index.html"), page({ title: config.title, description: config.intro, url: `/${config.output}/`, body: collectionBody, bodyClass: "minimal-home sidebar-page" }));
    }

    for (const item of items) {
      const title = item.data.title || item.slug;
      if (item.data.external_url) {
        const destination = escapeHtml(item.data.external_url);
        await writePage(item.outputPath, `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title><link rel="canonical" href="${destination}">
<meta http-equiv="refresh" content="0; url=${destination}"></head>
<body><p><a href="${destination}">Read ${escapeHtml(title)} at Toram Labs ↗</a></p></body></html>`);
        continue;
      }
      const description = item.data.description || item.data.summary || `${title} by Pranav Harikumar.`;
      const date = displayDate(item.data.date);
      const kind = item.data.kind ? String(item.data.kind) : "";
      const author = item.data.author ? String(item.data.author) : "";
      const meta = [author, kind, date].filter(Boolean).join(" · ");
      const image = item.data.image ? String(item.data.image) : "";
      const imageAlt = item.data.image_alt || title;
      const articleBody = `${homeSidebar(home, name === "posts" ? "/writeups/" : `/${config.output}/`)}
<main class="plain-page article-page">
  <p class="section-label"><a href="${name === "posts" ? "/writeups/#blog" : `/${config.output}/`}">← ${name === "posts" ? "writing / blog" : escapeHtml(config.title.toLowerCase())}</a></p>
  <article${name === "posts" ? ' class="blog-article"' : ""}>
    ${name === "posts" ? '<header class="blog-article-header">' : ""}
    ${name === "posts" && meta ? `<p class="content-meta">${escapeHtml([date, author, kind].filter(Boolean).join(" · "))}</p>` : ""}
    <h1>${escapeHtml(title)}</h1>
    ${name !== "posts" && meta ? `<p class="content-meta">${escapeHtml(meta)}</p>` : ""}
    ${item.data.summary && name !== "posts" ? `<p class="intro">${escapeHtml(item.data.summary)}</p>` : ""}
    ${name === "posts" ? "</header>" : ""}
    ${image ? `<figure class="article-hero"><img src="${escapeHtml(image)}" alt="${escapeHtml(imageAlt)}"></figure>` : ""}
    <div class="markdown-content">${item.html}</div>
    ${linksMarkup(item.data.links)}
  </article>
</main>`;
      await writePage(item.outputPath, page({ title, description, url: item.url, body: articleBody, type: "article", bodyClass: "minimal-home sidebar-page" }));
    }
  }

  await writePage(path.join(output, "blog", "index.html"), `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Writing - Pranav Harikumar</title><link rel="canonical" href="${escapeHtml(siteUrl)}/writeups/">
<meta http-equiv="refresh" content="0; url=/writeups/#blog"></head>
<body><p><a href="/writeups/#blog">Continue to Writing → Blog</a></p></body></html>`);

  await cp(path.join(siteRoot, "site.css"), path.join(output, "site.css"));
  for (const asset of ["file-cabinet.css", "file-cabinet.js"]) await cp(path.join(siteRoot, asset), path.join(output, asset));
  await cp(path.join(contentRoot, "assets"), path.join(output, "assets"), { recursive: true });

  const rssItems = [...loaded.posts, ...loaded.writeups].slice(0, 20).map((item) => `    <item>
      <title>${escapeHtml(item.data.title || item.slug)}</title>
      <link>${siteUrl}${item.url}</link>
      <guid>${siteUrl}${item.url}</guid>
      ${item.data.date ? `<pubDate>${new Date(item.data.date).toUTCString()}</pubDate>` : ""}
      <description>${escapeHtml(item.data.summary || "")}</description>
    </item>`).join("\n");
  await writePage(path.join(output, "feed.xml"), `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0"><channel>
  <title>Pranav Harikumar Writing</title>
  <link>${siteUrl}</link>
  <description>${escapeHtml(homeDescription)}</description>
${rssItems}
</channel></rss>`);

  console.log(`Built ${Object.values(loaded).flat().length} Markdown entries into dist/.`);
}

await build();

if (process.argv.includes("--watch")) {
  let timer;
  watch(root, { recursive: true }, (_event, filename) => {
    if (!filename || filename.startsWith("dist") || filename.startsWith("node_modules") || filename.startsWith(".git") || !/\.(md|css|mjs)$/.test(filename)) return;
    clearTimeout(timer);
    timer = setTimeout(() => build().catch(console.error), 100);
  });

  const mimeTypes = {
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".xml": "application/xml; charset=utf-8"
  };

  createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname).replace(/^\/+/, "");
      let file = path.resolve(output, pathname || "index.html");
      if (!file.startsWith(path.resolve(output))) throw new Error("Invalid path");
      if ((await stat(file)).isDirectory()) file = path.join(file, "index.html");
      response.writeHead(200, { "Content-Type": mimeTypes[path.extname(file)] || "application/octet-stream" });
      response.end(await readFile(file));
    } catch {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
    }
  }).listen(3000, "127.0.0.1", () => {
    console.log("Watching for changes at http://127.0.0.1:3000");
  });
}
