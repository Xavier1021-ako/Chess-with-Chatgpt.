# Chess with ChatGPT ♟️

A browser chess app by Xavier. Includes a playable board, legal move validation, premove queue, Chess.com-style arrow annotations, move history, board flip, and an AI opponent/chat panel.

## Run locally
Open `index.html` in a browser. The board works without an AI backend; until the backend is deployed, the app uses a temporary random legal move as a fallback.

## Enable the ChatGPT opponent
GitHub Pages only hosts static files. The OpenAI API key must stay on a server, never in browser JavaScript.

1. Import this repository into Vercel.
2. In Vercel Project Settings → Environment Variables, add:
   - `OPENAI_API_KEY` — your API key (keep it secret).
   - `OPENAI_MODEL` — a model available to your API account.
3. Deploy. The included `api/move.js` serverless function handles chess moves and chat.
4. If the frontend is hosted on GitHub Pages, set **AI endpoint** in the Settings card to your Vercel function URL, e.g. `https://YOUR-PROJECT.vercel.app/api/move`.

The API returns a move in SAN notation and a short in-character comment. It validates the AI's move against the legal move list supplied by the browser.

**Billing note:** API usage may cost money. Get a parent/guardian's help and permission before adding a payment method or API key.

## Publish the static website with GitHub Pages
In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save. The website URL will appear on that page.

## Features
- Select a piece and destination to make legal moves.
- Queue white premoves while the AI is thinking; queued moves are checked against the actual position.
- Toggle arrow annotations and draw arrows with right-click drag.
- Undo, restart, flip board, move history, and chat panel.
