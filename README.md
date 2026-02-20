# Professional Grammar Assistant (Gemini + Vercel)

Web app for proofreading professional/academic text with default correction mode.

## Stack

- Next.js (App Router)
- Gemini API (`generateContent`)
- Vercel deployment

## Local run

1. Install dependencies:
   - `npm install`
2. Create `.env.local`:
   - `GEMINI_API_KEY=your_key_here`
   - Optional: `GEMINI_MODEL=gemini-3-flash-preview`
3. Start dev server:
   - `npm run dev`

## Vercel setup

1. Push this repo to GitHub.
2. Import into Vercel.
3. In Project Settings -> Environment Variables, add:
   - `GEMINI_API_KEY`
   - Optional: `GEMINI_MODEL`
4. Deploy.

## API

- Endpoint: `POST /api/proofread`
- Body:
  - `text` (string, required)
  - `mode` (optional): `proofread` | `explain_only` | `no_correction`
- Response:
  - `correctedText`
  - `explanation`
  - `alternatives` (array)
