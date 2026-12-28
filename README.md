# What's Mine Is Yours

A two-player board game about sharing one household while pursuing different dreams. Travel through Bengaluru, Mulki, Mumbai, Munnar and Udaipur from age 21 to 65. The pixel-art scenes are inspired by these places. They are not street maps.

## Play from two devices

1. On the first device, select **Create room**. Choose a character, optionally change the name, and create the room.
2. Share the invite link or QR code privately. Alternatively, the other player can open the same site, select **Join room** and enter the six-character code.
3. The second player chooses another character. The board opens on both screens, and the host spins first. Each spin moves the pair along one shared timeline.
4. Each player votes on their own device. Matching votes apply immediately. If you disagree, you have 60 seconds to chat and change your votes. Tapping an answer in negotiation changes your vote immediately. Each player gets one 30-second extension and one offer of ₹10,000 from their wallet per game. If the other player switches to the offered choice, they receive that money.
5. When time runs out, the spinner's latest choice wins. Chapter milestones need both votes, so the final option applies instead. Either timeout deducts 9 bond before any character perk. Both players must continue after seeing a result.

For a shared screen, select **Play on one device**. Look away while the other player votes or checks their goals. During negotiation, tap the portrait next to a choice to move that player's vote.

## GitHub and Vercel

1. Extract the archive. Put the contents of this folder in a GitHub repository. Keep `package.json`, `vercel.json`, `api/` and `public/` together at the root. No package installation, external fonts or build command are needed.
2. Import the repository on Vercel. Select **Other** as the framework preset. The static output is `public`. The server function is `api/room.js`. Keep the root directory at the folder containing `package.json`.
3. Connect **Upstash Redis** to this Vercel project using the Vercel Marketplace. The server accepts `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Alternatively, create a Redis database on Upstash and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` as server environment variables in Vercel. Use a read/write REST token. Keep these secrets off GitHub and out of the browser. See `.env.example` for the names.
4. Deploy or redeploy after connecting the database. Open the production URL from both devices. Verify room creation, different characters, a split vote and a reload. If an invite leads to a Vercel sign-in screen, use a deployment that both players can access.

Online rooms need the shared database on Vercel. Same-device play works without a database. Serving only the public folder, including through GitHub Pages, leaves out the room API.

- [Vercel project configuration](https://vercel.com/docs/builds/configure-a-build)
- [Upstash integration and variables](https://upstash.com/docs/redis/howto/vercelintegration)

## Run locally

Use Node.js 22 or later. From the extracted project folder run `npm run dev`. Open http://localhost:3000 in two browser profiles to try online rooms. For two devices on the same trusted Wi-Fi network, open the computer's LAN address on port 3000 on both devices, including the host. A QR code generated from localhost only works on the original machine. The local development server listens on all interfaces. Do not expose it directly to the internet.

Without credentials, the development server keeps rooms in memory until restart. To test persistent rooms locally, copy `.env.example` to `.env.local`, add your credentials and run `node --env-file=.env.local server/dev.js`. Run `npm test` to execute the game and room tests. Run them with Redis variables unset to include the in-memory room test.

## Saving and privacy

- Each browser stores its own seat token and recent room locally. Select **Resume game** in the original browser. To revisit a different saved seat, use that room's code in the original browser. Clearing site storage loses that seat. A new browser cannot reclaim an occupied seat with the room code alone.
- Each online room expires seven days after its most recent write. Leaving does not pause a negotiation. The server resolves an elapsed deadline on the next request.
- Online seats use opaque random tokens. The first guest with the code can take the second seat. Private votes, goals and wallets are filtered server-side until their reveal. The room stores player names, game actions and up to twelve recent negotiation messages. Do not enter sensitive information. Local play relies on player discretion.
- A visible online tab polls every 1.5 seconds. Public traffic consumes Vercel and Redis quotas. Before opening this to a large public audience, configure request limits and usage alerts. No account system, remote voice chat or moderation service is included.

## Game rules and customisation

Each stop pays both salaries, subtracts ₹36k living costs, and applies project income or recurring expenses. Both players separately save ₹3k per stop. This is a game economy, with one stop representing a slice of time. Secret spending from the joint account surfaces after two more stops or at retirement. It reduces bond by 6. Private savings can automatically rescue a negative balance. Bankruptcy or zero bond ends the run. Retire together to compare secret goals, see compatibility and copy a recap.

The five chapters contain 60 spaces beyond their starting points. The spinner advances one to four spaces, stopping at milestones. New runs draw a fresh selection of events and three private goals per player.

- Edit characters, places, rewards, routes and stories in `public/deck.js`. Money values use thousands of rupees.
- Shared logic, server-side privacy and scoring live in `public/game.js`.
- Screens and layouts live in `public/app.js` and `public/style.css`.
- The Node adapter and Redis compare-and-swap operation are in `api/room.js`. The adapter rechecks concurrent actions so two simultaneous votes cannot overwrite one another.
- Artwork was generated for the game. Fonts, Lucide icons and the QR generator are included locally with their notices in `public/assets`.
