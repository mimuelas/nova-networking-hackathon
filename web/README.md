# ReiNet web prototype

Mobile-first Next.js app. UI in Spanish, code in English.

## Run

```
npm install
npm run dev        # http://localhost:3000 (use localhost, not 127.0.0.1)
```

## Environment

Put these in `web/.env.local` (ignored) and in the Vercel project:

| Variable | What for |
|---|---|
| `ANTHROPIC_API_KEY` | Claude API. Without it the app says so on screen and falls back to a keyword search and fact-only pairings. |
| `CLAUDE_MODEL` | Optional. Defaults to `claude-opus-5-5`. |
| `ROOM_KEY` | Key carried by the QR. The room pages (`/sala`, `/qr`) show real people and open only with it. Unset: open in development, closed in production. Enter with `/entrar?k=<key>`. |

## Data

`npm run data` rebuilds `data/room.json` and `data/network.json` from `../analisis/sala` and `../kit`
(`../analisis/scripts/app/build_cards.py`). Card shapes: `lib/types.ts`. Any ingestion backend can
replace the script as long as it writes the same fields.

`data/room.json` holds real people in the room: it must not go to a public repository.

## Screens

- `/` the claim and the two ways in.
- `/sala` pick your name. `/sala/<id>` what your representative knows, the question, three people to talk to.
- `/buscar` a payer's request answered by the representatives of the 200 dataset people (`/api/ask`, streamed).
- `/qr` the QR for the big screen.
