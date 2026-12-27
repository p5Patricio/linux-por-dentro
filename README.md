# Linux por dentro

An interactive 3D page about the history of GNU and Linux, by Symmetrical Code. Spanish at `/`, English at `/en/`.

One object carries the whole story: concentric shells around a kernel. **Red is GNU, yellow is Linux, white is everything else.** Keep that meaning when adding anything.

## Commands

```sh
pnpm dev      # local server
pnpm test     # scene, sources, theme and contrast tests
pnpm build    # type check and static build in dist/
```

Set `SITE_URL` and `BASE_PATH` when building for a domain or subpath (for example GitHub Pages). Every root-relative link and asset passes through `withBase()` in `src/content/paths.ts`. Pushes to `main` deploy automatically via `.github/workflows/deploy.yml` when GitHub Pages is enabled on the repository.

## Theme and citations

- **Theme**: follows the system preference by default (`color-scheme: light dark` and CSS `light-dark()`). Clicking the header button stores an override in `localStorage` under `linux-por-dentro:theme` (cleared when toggled back to match the system) and reveals the new theme with a rippling View Transition wave (`src/stage/theme.ts`). Per-chapter light and dark palettes live in `src/stage/grounds.ts`.
- **Citations**: `src/content/sources.ts` maps numbered sources to claims (`history.<id>`, `people.<id>`, `pieces`, `mix`, `laptop`, `server`, `size`, `end`) and records the verification date (`CHECKED`). `src/components/Cites.astro` renders superscript `[n]` links that jump to `#source-n` in the `#sources` section of the end chapter.

## Photos and Tux

- Portraits come from Wikimedia Commons under Creative Commons licences and are cropped to a square. Author, licence and source are in `src/content/photos.ts` and shown under each photo. The photos keep their own licences.
- People without a freely licensed portrait show their initials. Add a photo only with a licence that allows reuse.
- Tux is modelled in `src/stage/props.ts` after the original by Larry Ewing (lewing@isc.tamu.edu), made with The GIMP. Keep that credit.

## Where things are

| Path | What it holds |
|---|---|
| `src/content/` | All copy in both languages, citations (`sources.ts`), and base-path helper (`paths.ts`), photo credits (`photos.ts`) |
| `src/stage/state.ts` | Shared state (Nanostores): chapter, choices, current step |
| `src/stage/theme.ts` | Rendered theme atom, system/storage sync, and wave transition frames |
| `src/stage/grounds.ts` | Light and dark background/foreground pairs per chapter |
| `src/stage/derive.ts` | Pure function from state to what the 3D object shows. Tested |
| `src/stage/facts.ts` | Kernel sizes and the GNU/Linux combinations. Tested |
| `src/stage/machine.ts` | Geometry of each piece |
| `src/stage/props.ts` | Tux, the laptop and the server |
| `src/stage/stage.ts` | Rendering, camera and pointer. Draws only while something moves |
| `src/islands/` | React, only where the reader changes something |
| `src/components/Story.astro` | The page itself |
| `.github/workflows/deploy.yml` | Test, build, and deploy workflow for GitHub Pages |

To change what a chapter looks like, edit its case in `derive.ts`. To change what it says, edit both files in `src/content/`.
