# Numa

**See the person, not just the profile.** A People Experience and talent platform, built as a frontend-only demo for a fictional company, Numa Studio (25 people, 5 departments, 5 teams).

## Run

```bash
npm install
npm run dev      # development
npm run build    # type check + production build
npm run preview  # serve the build
```

React 19, TypeScript, Vite, React Router, Recharts, date-fns, Lucide. There is no backend: everything is mocked and saved in the browser.

## What to try

- **Demo profiles** (avatar, top right): Marina and Lucas are employees, Theo leads a team, Amara leads People & Culture. Managers can switch between the Employee and People & Culture experiences.
- **Preview as** on My Profile shows what a teammate, anyone or your manager would see.
- **Settings → Account → Restore demo data** goes back to the original content.

## Structure

| Folder | Role |
| --- | --- |
| `src/types` | Domain model |
| `src/mocks` | Demo people, activity and catalogs, in three languages |
| `src/services` | Storage, privacy rules, aggregation, matching, audio |
| `src/contexts` | Preferences, data and session, toasts |
| `src/locales` | Interface text in English, Portuguese and Spanish (checked by TypeScript) |
| `src/components`, `src/pages`, `src/styles` | Design system, screens and theme tokens |

## Privacy model

Each profile section is Private, Shared (team and manager), Organization or Management. Moods, notes and voice are private by default. Feelings are only aggregated for groups of 5 or more people who opted in. **These permissions are simulated in the browser and are not production security.**

## Portraits

Stock photos, mostly from Unsplash, cut out and cropped. Each person has three files in `src/assets/portraits`: `<id>.webp` (figure for the profile header), `<id>-bust.webp` (cards) and `<id>-face.webp` (avatars). Sources are listed in [CREDITS.md](src/assets/portraits/CREDITS.md). The people pictured are not related to the fictional profiles.
