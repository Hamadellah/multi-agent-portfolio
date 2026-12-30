# Othmane Hamadellah — Multi-Agent Portfolio

A standalone, single-page React/Vite portfolio. Twenty animated cursors assemble the workspace locally with GSAP, ScrollTrigger, and Lenis. It does not call an AI service or require an API key.

## Run locally

Use Node.js 20.19+ or 22.12+ and npm. From the repository root:

```powershell
npm ci
npm run dev
```

Open `http://localhost:5173/`. For a production build and local preview:

```powershell
npm run build
npm run preview
```

## Controls

- Navigate with the header or URL fragments: `#home`, `#about`, `#skills`, `#projects`, `#journey`, and `#contact`.
- Press **F**, select **Film**, or visit `/?film` for automatic presentation. Press **F** or **Escape**, select **Exit film**, or scroll to take back control.
- **Replay** returns to the hero and resets the construction sequence. Reduced motion skips construction animation and disables film mode.
- Draft to Live supports dragging and the standard keyboard controls for a range input.
- The contact form prepares an email draft; it does not send or store messages.

## Content and tests

The original [repository](https://github.com/Hamadellah/othmaneportfolio) and [published portfolio](https://hamadellahothmane.vercel.app/) supplied the biography, portrait, education, and contact information. Project cards link to public source code or a live site where available. InService, ElectroAyoub, and Industria show screenshots of their public landing pages; other previews are labeled illustrations. EduSync is documented as a database schema. The source portfolio’s CV URL returned 404; no CV or unverified SportQuiz link is included.

```powershell
npx playwright install chromium
npm test
```
