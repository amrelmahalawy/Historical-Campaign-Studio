# Speed

Measured on 26 December 2026 with a production build (`npm run build`, `next start`) on the
development laptop, signed out, against the Neon database in Frankfurt.

| Page | HTML, compressed | Server's first byte, warm |
| --- | --- | --- |
| `/` | 41 KB | 28–59 ms |
| `/battles` | not measured | 66–72 ms |
| `/battles/eastern-front` | 77 KB | 42–52 ms |
| `/games` | not measured | 23–55 ms |
| `/factions` | not measured | 27–34 ms |

The first request after a cold start took 3.3 s (server start and database connection).

In the browser at 1024 px wide:

- `/`: largest paint 0.7–1.4 s, layout shift about 0.01, no long tasks, 216 KB of JavaScript.
- Work per animation frame (script plus layout, 900 frames driven back to back), out of 16.7 ms at 60 fps:
  - home battle: median 0.6 + 0.9 ms, 95th percentile 1.4 + 3.5 ms;
  - Eastern Front map: median 0.1 ms, 95th percentile 0.4 ms.

These are frame costs, not a frame rate: painting is not included, and phones are slower.

## What keeps it fast

- The battle engine loads after the first paint and rests while the map is off screen, the tab is
  hidden, or the visitor prefers less motion.
- Each battle scene is its own file, loaded only on its page.
- Settings, factions, games and the first page of public posts are cached between requests and
  cleared as soon as staff or members change them (`lib/refresh.ts`, `lib/data.ts`).
- Pictures are shrunk to WebP in the browser before upload.
