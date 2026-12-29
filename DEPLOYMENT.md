# sachin-benisha-invitation

# Wedding invitation

Use Node 22.12+ and npm ci, npm run dev, npm run build.
The static output is dist/. All wedding details live in config.js.
Use international digits without + for whatsapp. An empty string
opens WhatsApp's recipient selector. Directions use venue names.

## Deploy on Vercel

Import the repository with the Vite preset and root directory `.`. Build with `npm run build` and serve `dist`. No backend is required. Optional `SITE_URL` sets the public origin for sharing when using a custom domain. Vercel's production URL is used by default.
