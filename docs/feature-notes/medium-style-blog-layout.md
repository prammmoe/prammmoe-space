# Medium-style Blog Layout Implementation Notes

Branch: `main`

## 2026-08-26 - Medium-style Blog layout

### Changed
- Applied a shared, constrained reading layout and long-form typography to Blog article pages.
- Added cover/dek presentation, a standalone Einstein figure, and KaTeX rendering for Markdown math.

### Stayed The Same
- Existing Blog metadata and article content remain unchanged apart from moving the Einstein image above its sentence.

### Verification
- `npm run check` and `npm run build` pass; generated article HTML includes KaTeX output and the standalone Einstein figure.

## 2026-08-26 - Tafakkur illustration

### Changed
- Added a credited, wide contextual image immediately before the article's tafakkur section.

## 2026-08-26 - Einstein portrait size

### Changed
- Increased the standalone Einstein portrait to a 14rem maximum width.

## 2026-08-26 - Gravity equation explanation

### Changed
- Added a concise explanation of each variable in Newton's gravity equation and its inverse-square relationship.

## 2026-12-05 - Blog article sidebar

### Changed

- Show three curated Popular Posts beside the article on desktop and below it on smaller screens. Use the Swift sorting article as a fallback when the reader is on a primary pick.
- Show the five latest published articles in Recent Posts. The two lists may overlap, and the current article is marked when it appears in Recent Posts.
- Display only the publication date under the article description. Author attribution remains in the article metadata.

### Verification

- Static build and SEO tests passed. Checked the two lists and publication date in the generated HTML for all seven articles.
