# 174th website

One Next.js site for the 174th Battle Group: the public website (`/`), the member handbook (`/handbook`) and the account manager (`/manager`).

The site stores nothing itself. Discord sessions live in an encrypted cookie, and the manager reads and writes the existing member database at `db.174bg.net`.

1. Members sign in through the member database, using the Discord application set up there (PocketBase: `members` collection, OAuth2). In the [Discord Developer Portal](https://discord.com/developers/applications), open that application's OAuth2 page and add these redirect URIs:
   - `http://localhost:3000/auth/callback`
   - `https://your-domain/auth/callback`
2. Copy `.env.example` to `.env.local` and set `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET`. The client ID must be that same application's; the secret is only used to encrypt session cookies.
3. Run `npm install`, then `npm run dev`. For production, run `npm run build`, then `npm start`.

Editing the handbook: change the Markdown files in `content/handbook`, then rebuild. The menu is `SECTIONS` in `lib/handbook.js`.

Notes:

- The session key is derived from `DISCORD_CLIENT_SECRET`: rotating the secret signs everyone out, and leaking it lets an attacker forge sessions.
- Signing out clears the browser's cookie, but a copied cookie stays valid until it expires (at most 1 hour).
- Behind a reverse proxy, forward `Host` and `X-Forwarded-Proto` so the redirect URI is correct.
- Cookies are always `Secure`. Chrome and Firefox accept them on `http://localhost`; Safari needs HTTPS.
- The session cookie also holds the member's database token, encrypted, so the browser never sees it.
- If the `members` collection allows public creation, anyone who signs in with Discord gets a member record. Lock its create rule to superusers to stop that; existing members can still sign in.
- The on-call format stores one start per UTC day. If two local days start on the same UTC day, saving is refused instead of dropping one.
- The old website sent `/handbook` and `/manager` to their subdomains with permanent redirects, which browsers remember. When moving to `174bg.net`, do not redirect `handbook.174bg.net` or `manager.174bg.net` back to those same paths, or returning visitors can get stuck in a loop.
