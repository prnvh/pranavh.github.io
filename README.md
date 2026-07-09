# Pranav's site

Everything you normally edit is Markdown. Vercel runs the build automatically whenever you push.

## Change the homepage

Edit [`home.md`](home.md). The text below the `---` lines is the homepage body. The small block at the top controls the title, description, email, GitHub, and LinkedIn links.

The same block also has two simple layout controls: `home_text_scale` changes the homepage text size (`1` is normal, `1.1` is 10% larger), and `home_text_width` changes the reading-column width in pixels. Values are safely limited so the layout cannot accidentally become unusable.

The projects shown on the homepage are read automatically from `projects/*.md`. Set `featured: false` on a project if it should stay on the projects page but not appear on the homepage.

## Add something

The quickest option is:

```bash
npm run new -- blog "My post title"
npm run new -- book "The book title"
npm run new -- movie "Movie title"
npm run new -- literature "Paper or essay title"
npm run new -- project "Project name"
npm run new -- writeup "Writeup title"
```

This creates a Markdown file in the right folder. Write the content, commit, and push. Set `draft: true` if you want to keep it off the live site temporarily.

You can also duplicate any existing `.md` file in one of these folders:

- `posts/` → `/blog/`
- `literature/` → `/literature/` (books, films, papers, and cultural notes)
- `projects/` → `/projects/`
- `writeups/` → `/writeups/`

The filename becomes the URL. For example, `posts/why-memory-matters.md` becomes `/blog/why-memory-matters/`.

Only `title` is essential. Useful optional fields are:

```yaml
---
title: "My title"
summary: "The sentence shown on listing pages."
date: 2026-07-07
image: "/assets/my-image.jpg"
image_alt: "A useful description of the image"
draft: false
---
```

`image` is optional. When present, it becomes a small cover on the Blog or Literature listing and a full-width image on the entry page. You can also place images anywhere inside the Markdown body with normal syntax: `![description](/assets/my-image.jpg)`.

Projects can also use `order: 1`, `featured: true`, and links:

```yaml
links:
  - label: "GitHub repo"
    url: "https://github.com/example/repo"
```

## Preview locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:3000`. The preview rebuilds whenever you save a Markdown or CSS file.

The finished static site is generated in `dist/`. Do not edit files inside `dist`; they are replaced on every build. Run `npm run build` when you only want a production build.

## Deploy on Vercel

Import this repository into Vercel. The included `vercel.json` tells Vercel to run `npm run build` and publish `dist/`. No other settings are required.

Set the optional Vercel environment variable `SITE_URL` to your final domain (for example, `https://yourdomain.com`) so canonical and social URLs use it.
