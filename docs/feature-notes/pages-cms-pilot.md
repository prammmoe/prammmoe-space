# Pages CMS pilot

Branch: `feature/cms`

## 2026-12-05 - Article editor

- Configure the Articles collection in `.pages.yml` for the existing Markdown files in `src/content/blog`. New articles start as drafts. Keep existing filenames because Astro uses them for public URLs.
- Store new editor uploads in `public/blog` and refer to them under `/blog`. Use Source mode for article blocks with custom HTML or KaTeX when their visual-editor round trip has not been checked.
- Accept date-only strings written by Pages CMS while preserving support for the existing YAML dates.

## Local verification

- Built a temporary CMS-style article with a cover, inline image, Swift code, and KaTeX. The draft was absent from routes, the homepage, the blog listing, search, and the sitemap. Publishing that same fixture added it to the expected outputs and rendered both dates and the body. The fixture was removed afterwards.
