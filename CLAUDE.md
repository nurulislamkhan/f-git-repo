# CLAUDE.md

## Project Overview

Static HTML/CSS freelance portfolio website for "Nur Khan Freelance Virtual Assistant." This is a beginner-level learning project with no build system, frameworks, or dependencies. Files can be opened directly in a browser.

## Repository Structure

```
f-git-repo/
├── firsthtmlandcss.html   # Main HTML page (entry point)
├── csstostylehtml.css      # Stylesheet (currently empty, work-in-progress)
└── CLAUDE.md               # This file
```

## Tech Stack

- **HTML5** — semantic markup with standard meta tags (charset, viewport, IE compatibility)
- **CSS3** — external stylesheet linked from HTML (no styles defined yet)
- No JavaScript, no frameworks, no package manager, no build tools

## How to Run

Open `firsthtmlandcss.html` directly in any web browser. No server or build step required.

## Key Files

- **`firsthtmlandcss.html`** — Single-page site with a header, ordered services list, and three service description sections (Virtual Assistant, Lead Generation, Data Scraping). References a favicon at `../first_website/images/icon/data-icon.png` (not included in this repo).
- **`csstostylehtml.css`** — Empty stylesheet linked by the HTML file. Intended for styling the page.

## Development Notes

- No linter, formatter, or editor config is set up.
- No tests exist.
- No CI/CD pipeline.
- No `.gitignore` file — be careful not to commit OS or editor artifacts.

## Conventions for AI Assistants

- This is a learning project — keep changes simple and educational.
- Preserve the existing HTML structure (semantic tags, ordered list for services, div-based sections).
- The CSS file is empty by design (work-in-progress). New styles should go in `csstostylehtml.css`.
- Do not introduce build tools, frameworks, or package managers unless explicitly requested.
- The favicon path references a file outside this repo; do not attempt to fix or remove it without being asked.
- Commit messages in this repo are short and descriptive (e.g., "added service description").
