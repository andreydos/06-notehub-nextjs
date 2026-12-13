# NoteHub

Next.js application for creating, searching, and deleting notes.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `NEXT_PUBLIC_NOTEHUB_TOKEN` to your NoteHub access token.
3. Install dependencies and start the app:

```bash
npm install
npm run dev
```

The token is sent as `Authorization: Bearer <token>`. Do not commit `.env`.
