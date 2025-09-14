# ARIA Assistant Chat (Vercel-ready)

Next.js 14 + Tailwind chat UI backed by the **OpenAI Assistants API** using your Assistant ID.

## Deploy

1. Create a new repo and push this folder.
2. Import to Vercel → New Project.
3. Add env vars:
   - `OPENAI_API_KEY` (from OpenAI)
   - `ASSISTANT_ID` (e.g. `asst_G8kVmjn1axL9RHvD620YzfRe`)
4. Deploy.

## Local Dev

```bash
npm i
npm run dev
```

## How it works

- The client posts a message (and optional `threadId`) to `/api/chat`.
- The API route creates a **Thread** if needed, appends the **Message**, starts a **Run** for your `ASSISTANT_ID`, polls until `completed`, then returns the latest assistant reply + `threadId` so the conversation can continue.

