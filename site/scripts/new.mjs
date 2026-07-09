import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const siteRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const root = path.dirname(siteRoot);
const contentRoot = path.join(root, "content");
const requestedType = String(process.argv[2] || "").toLowerCase();
const aliases = {
  blog: "posts",
  post: "posts",
  posts: "posts",
  book: "literature",
  books: "literature",
  "book-rec": "literature",
  "book-recs": "literature",
  movie: "literature",
  movies: "literature",
  film: "literature",
  literature: "literature",
  project: "projects",
  projects: "projects",
  writeup: "writeups",
  writeups: "writeups"
};

const type = aliases[requestedType];
const title = process.argv.slice(3).join(" ").trim();
if (!type || !title) {
  console.error('Usage: npm run new -- blog "My post title"');
  console.error("Types: blog, book, movie, literature, project, writeup");
  process.exit(1);
}

const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const directory = path.join(contentRoot, type);
const file = path.join(directory, `${slug}.md`);
const date = new Date().toISOString().slice(0, 10);
const projectFields = type === "projects" ? "featured: true\norder: 99\n" : `date: ${date}\n`;
const kind = ["book", "books", "book-rec", "book-recs"].includes(requestedType)
  ? "book"
  : ["movie", "movies", "film"].includes(requestedType) ? "film" : "";
const literatureFields = type === "literature" ? `kind: ${kind || "note"}\n` : "";
const imageFields = ["posts", "literature"].includes(type) ? 'image: ""\nimage_alt: ""\n' : "";
const starter = `---
title: "${title.replaceAll('"', '\\"')}"
summary: "One-sentence summary shown on listing pages."
${projectFields}${literatureFields}${imageFields}draft: false
---

Write here using normal Markdown.
`;

await mkdir(directory, { recursive: true });
await writeFile(file, starter, { flag: "wx" });
console.log(`Created ${path.relative(root, file)}. Edit it, commit, and push.`);
