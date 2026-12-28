# Jodi

A two-player browser board game about sharing a bank account and trying to fulfil different dreams. You start at 21 in Bengaluru. Get to 65 without going bankrupt or letting your bond reach zero. The player who completes more of their three private goals wins. You can tie, or lose together.

## Where you'll live

At each of the first four stars, both players decide what the next chapter looks like. The game offers two different destinations, favouring places you haven't seen yet.

- **Move for work** and pay a one-time relocation cost. The new city becomes home. Its recurring pay bonus replaces your previous job bonus. Your characters keep their own salaries and perks.
- **Visit** for two turns. For example, go surfing in Mulki, then return to your home board and keep your job.
- **Stay home** and keep your current income. If the negotiation timer runs out on a move, you stay.

The destinations are Bengaluru, Mulki, Mumbai, Munnar and Udaipur. The last star is retirement. Tap the location to see your journey and the joint account to check how your pay is calculated. The boards are miniature interpretations of these places.

## Explore the board

Choose **Explore the board** from the main menu to preview each location. Drag to rotate, use the wheel or the zoom buttons to zoom, and Shift-drag to pan. On a touchscreen, dragging pans when zoomed in. Use the rotate button to turn the city. The target finds your characters and the square fits the whole board. Tap a numbered space to learn its rules, or toggle **Labels** during play. Drag the 3D character in the picker to turn it. All 16 characters have different bonuses.

The 3D view uses WebGL 2. Browsers without it get a simplified 2D board and character portraits. No external asset requests are needed.

## Play from two devices

1. On the first device, select **Create room**. Choose a character, optionally change the name, and create the room.
2. Share the invite link or QR code privately. Alternatively, the other player can open the same site, select **Join room** and enter the six-character code.
3. The second player chooses another character. The board opens on both screens, and the host spins first. Each spin moves the pair along one shared timeline.
4. On joint decisions each player votes on their own device. Matching votes apply immediately. If you disagree, you have 60 seconds to chat and change your votes. Tapping an answer in negotiation changes your vote immediately. Each player gets one 30-second extension and one offer of ₹10,000 from their wallet per game. If the other player switches to the offered choice, they receive that money.
5. When time runs out, the spinner's latest choice wins. Chapter milestones need both votes, so the final option applies instead. Either timeout deducts 9 bond before any character perk. Both players must continue after seeing a result.

For a shared screen, select **Play on one device**. Look away while the other player votes or checks their goals. During negotiation, tap the portrait next to a choice to move that player's vote.

## GitHub and Vercel

1. Use this repository as the project root. Keep `package.json`, `vercel.json`, `api/` and `public/` together at the root. No package installation, external fonts or build command are needed.
2. Import the repository on Vercel. Select **Other** as the framework preset. The static output is `public`. The server function is `api/room.js`. Keep the root directory at the folder containing `package.json`.
3. Connect **Upstash Redis** to this Vercel project using the Vercel Marketplace. The server accepts `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Alternatively, create a Redis database on Upstash and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` as server environment variables in Vercel. Use a read/write REST token. Keep these secrets off GitHub and out of the browser. See `.env.example` for the names.
4. Deploy or redeploy after connecting the database. Open the production URL from both devices. Verify room creation, different characters, a split vote and a reload. If an invite leads to a Vercel sign-in screen, use a deployment that both players can access.

Online rooms need the shared database on Vercel. Same-device play works without a database. Serving only the public folder, including through GitHub Pages, leaves out the room API.

- [Vercel project configuration](https://vercel.com/docs/builds/configure-a-build)
- [Upstash integration and variables](https://upstash.com/docs/redis/howto/vercelintegration)

## Run locally

Use Node.js 22 or later. From the project folder run `npm run dev`. Open http://localhost:3000 in two browser profiles to try online rooms. For two devices on the same trusted Wi-Fi network, open the computer's LAN address on port 3000 on both devices, including the host. A QR code generated from localhost only works on the original machine. The local development server listens on all interfaces. Do not expose it directly to the internet.

Without credentials, the development server keeps rooms in memory until restart. To test persistent rooms locally, copy `.env.example` to `.env.local`, add your credentials and run `node --env-file=.env.local server/dev.js`. Run `npm test` to execute the game and room tests. Run them with Redis variables unset to include the in-memory room test.

## Saving and privacy

- Each browser stores its own seat token and recent room locally. Select **Resume game** in the original browser. To revisit a different saved seat, use that room's code in the original browser. Clearing site storage loses that seat. A new browser cannot reclaim an occupied seat with the room code alone.
- Each online room expires seven days after its most recent write. Leaving does not pause a negotiation. The server resolves an elapsed deadline on the next request.
- Online seats use opaque random tokens. The first guest with the code can take the second seat. Private votes, goals and wallets are filtered server-side until their reveal. The room stores player names, game actions and up to twelve recent negotiation messages. Do not enter sensitive information. Local play relies on player discretion.
- A visible online tab polls every 1.5 seconds. Public traffic consumes Vercel and Redis quotas. Before opening this to a large public audience, configure request limits and usage alerts. No account system, remote voice chat or moderation service is included.

## Game rules and customisation

Each stop pays both salaries, subtracts ₹36k living costs, and applies project income or recurring expenses. Both players separately save ₹3k per stop, or ₹6k for Adi. This is a game economy, with one stop representing a slice of time. Secret spending from the joint account surfaces after two more stops or at retirement. It reduces bond by 6. Private savings can automatically rescue a negative balance. Bankruptcy or zero bond ends the run. Retire together to compare secret goals, see compatibility and copy a recap.

The five chapters contain 60 spaces beyond their starting points. The spinner advances one to four spaces, stopping at milestones. New runs draw a fresh selection of events and three private goals per player.

- Edit characters, places, rewards, routes and stories in `public/deck.js`. Money values use thousands of rupees.
- Shared logic, server-side privacy and scoring live in `public/game.js`.
- Screens and layouts live in `public/app.js` and `public/style.css`.
- The Node adapter and Redis compare-and-swap operation are in `api/room.js`. The adapter rechecks concurrent actions so two simultaneous votes cannot overwrite one another.
- The 3D models are built in `public/places.js` and `public/people.js`. Camera and animation code lives in `public/view.js`, with shared geometry in `public/kit.js`. The portrait assets are renders of the character models.
- Three.js r180, fonts, Lucide icons and the QR generator are bundled locally with their notices in `public/assets`. The original `wmiy` storage keys keep existing game links and seats valid.
