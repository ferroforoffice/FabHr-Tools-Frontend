# Resume Builder (Angular)

Premium resume builder UI at `/resume` — separate from the offer-letter tool.

## Routes

| Path | Page |
|------|------|
| `/resume` | Dashboard — my resumes |
| `/resume/templates` | Template gallery |
| `/resume/editor/:id` | 3-panel editor |

## Run

1. Start PostgreSQL and the backend (`backend/README-RESUME.md`).
2. `npm run start` — open `http://localhost:4200/resume`

## Features

- Responsive dashboard with search, filters, skeleton loading
- Template gallery with categories, favorites, preview modal
- Editor: reactive forms, auto-save, undo/redo, live A4 preview, AI placeholders, JD upload, ATS scoring
- Print/PDF via browser print (`Ctrl+P` in editor)
