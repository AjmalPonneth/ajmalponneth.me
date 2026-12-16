# ajmalponneth.me

A lightweight personal engineering journal built with Astro, TypeScript, vanilla CSS, and Markdown content collections. The site is fully static and ships no client-side JavaScript.

## Development

Install dependencies:

```sh
npm install
```

Start Astro's background development server:

```sh
npm run astro -- dev --background
```

Manage it with `npm run astro -- dev status`, `npm run astro -- dev logs`, and `npm run astro -- dev stop`.

## Build

Create the production site in `dist/`:

```sh
npm run build
```

The output is static HTML, CSS, XML, and assets and can be deployed to any static host.

## Configuration

Profile details, social links, canonical URLs, site metadata, Open Graph metadata, and the RSS feed are managed centrally in `src/config.ts`.

## Publishing a blog post

1. Add a Markdown file to `src/content/blog/`. Its filename becomes the URL slug.
2. Include all required frontmatter:

   ```yaml
   ---
   title: "Post title"
   description: "A concise summary."
   publishedAt: 2026-12-16
   updatedAt: 2026-12-18 # optional
   tags:
     - engineering
   draft: false
   ---
   ```

3. Write the article below the frontmatter and run `npm run build`.

Draft posts are available during local development but excluded from production pages and the RSS feed. Published posts are sorted newest first. Astro provides syntax highlighting for fenced code blocks; add a language after the opening fence, such as `ts`, `sh`, or `python`.
