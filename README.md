# Jodi

A two-player browser board game about two people, two dreams and one life. At 21, on a rooftop, you each say out loud what you want most and promise that all of it will come true before you're 65. Then life happens.

## The promise

Each player picks one of six dreams: see the world, a big loud family, make it big, a safe place of our own, never grow up, or make a difference. The game adds a third that you share. All three are always on screen, and every option shows which ones it moves forwards or backwards. What helps yours often hurts theirs.

You both lose if the money runs out or the bond does, but you get one rescue for each: your families pay the bill once, and the first time your bond hits zero you both decide whether to unpack the suitcase. The last stop asks one final question, and the ending depends on what came true, who gave in and which secrets never came out.

## Two lengths

Pick one when you create a room or start on one device. Whoever joins gets the host's choice.

| | Time | Chapters | Stops per chapter | Spins | Second-vote timer |
| --- | --- | --- | --- | --- | --- |
| **Quick life** | about 15 min | 3 | 8 | about 11 | 30 seconds |
| **Full life** | about 40 min | 5 | 12 | about 27 | 45 seconds |

Both run from age 21 to 65. Dreams need more points in a full life.

## Where life takes you

There are 24 boards, each with its own layout, landmarks, weather and stories.

- **India:** Bengaluru, Mulki, Mumbai, Munnar, Udaipur, Goa, Delhi, Kolkata, Varanasi, Jaipur, Leh, Hampi
- **The world:** Tokyo, Paris, New York, London, Istanbul, Cairo, Bali, Rio de Janeiro, Reykjavik, Santorini, Dubai, Sydney

Every game starts in a random Indian city. After that, where you go depends on where you land and what you choose, and it can happen halfway through a chapter:

- **Travel** stops offer flights, one-way jobs and mystery tickets. A mystery destination stays hidden, even from the browser, until both votes are in.
- **Ordinary choices** can travel too. Say yes to the Goa wedding and you go to Goa.
- **Plot twist** stops can put you on the wrong train, hand you raffle flights or transfer you to another office. Nobody votes on those.
- **Chapter ends**, the stars at the end of each chapter, offer moves, trips or staying home. The last star asks the final question.

A visit lasts two stops, then you go home. A move changes your home, and its pay bonus replaces the previous one. Stops are shuffled every chapter, and again whenever you arrive in a new city. Boards can also appear mirrored or reversed. Tap the location to see your journey. The boards are miniature interpretations of these places.

## Stops and stories

- **Crossroads, Us, Family, Work, Money, Friends, Body and mind, Travel:** you decide together
- **Mini game:** three in every chapter
- **Temptation:** only one of you sees it. Hide it, confess or walk away. Most hidden secrets come out later, and then the other player alone decides what happens
- **Plot twist:** nothing to decide

There are about 230 situations, including two that can only happen in each city, plus about 50 follow-ups that only happen because of something you chose earlier. Many depend on your age, or on having a child, pet, home, business or marriage. The browser remembers the last 130 stories it told, so new games tell different ones first.

A card appears after every move to say what you landed on, where you are and how old you are. Another appears when you reach a new city or chapter.

## Mini games

Every mini game is a contest with a winner, and a pair never repeats one until they've played them all. Many cities have their own version, like kites over Old Delhi or a maze in the Grand Bazaar.

| | Games | One device | Two devices |
| --- | --- | --- | --- |
| **At the same time** | Tower builder, Kite dash, Rush hour, Street cricket, Mango catch, Snake, Maze race, Brick breaker, Sky hop, Fruit slice, Swat!, Carrom | Split screen | Live, each on your own screen, with the other player's score and position |
| **In one picture** | Air hockey, Sumo push, Light trails, Quick hands | Yes | No |
| **Taking turns** | Four in a row, Dots and boxes, The last chilli, Thin ice, Matching pairs, Gem hunt, Mancala | Yes | Yes |
| **Secret boards** | Battleships | No | Yes |

That's 23 on a shared phone or tablet, and 20 on two devices. A shared computer gets 20: one player uses WASD and Space, the other the arrow keys and Enter, so Fruit slice, Swat! and Carrom are left out because they need a finger each.

The winner earns **the last word**: the next time you disagree, their first answer can simply win, for 8 bond.

## Powers

Each character has one power. It works once per chapter, when the player chooses to use it.

| Power | What it does |
| --- | --- |
| Choose your path | Pick where to land instead of spinning |
| Mend things | +15 bond |
| Call in a favour | An extra payday |
| Change the subject | Swap this situation for another |
| Go all in | Everything decided here counts double |
| Haggle | Everything on this card costs half |
| Sneak a look | See your partner's answer first. They find out afterwards |
| Call a truce | After a disagreement, a coin picks one of your two answers |

## Payday

Your pay arrives when you cross a payday mark, the gold line across the road. There are two in each chapter: before the middle stop and before the last. You start on ₹32k a payday, and jobs, moves and children change it. Prices start slightly lower at 21 and roughly double by 65.

## Stick or switch

Both players vote in private. If the first votes differ, both answers are revealed and each player votes once more, in secret, on the same three options.

| Second vote | Result |
| --- | --- |
| You match | Deal. That option happens |
| You both stick | −12 bond |
| You both switch and still don't match | −₹25,000 |
| One of you picks something new | −6 bond and −₹12,000 |

Without a deal, nobody gets their pick. At a chapter end, fate also sends you both to a random city. If the timer runs out, a missing vote counts as sticking. The second player to answer always gets at least 20 seconds.

## Explore the board

Choose **Explore 24 places** from the main menu to preview each location. Tap the city name for the full list. Drag to rotate, use the wheel, the zoom buttons or two fingers to zoom, and Shift-drag to pan. On a touchscreen, dragging pans when zoomed in. Use the rotate button to turn the city. The target finds your characters and the square fits the whole board. Tap a numbered space to learn its rules, or toggle **Labels** during play. Drag the 3D character in the picker to turn it. 

The 3D view uses WebGL 2. Browsers without it get a simplified 2D board and character portraits. No external asset requests are needed.

## Play from two devices

1. On the first device, select **Play on two devices**. Pick a length, a character, a name and a dream, and get your code.
2. Share the invite link or QR code privately. Alternatively, the other player can open the same site, select **I have a code** and enter the six-character code.
3. The second player chooses another character and a different dream. The board opens on both screens, and the host spins first. Each spin moves the pair along one shared timeline.
4. On joint decisions each player votes on their own device. Matching votes apply immediately. If you disagree, you both get one more secret vote, as described above. Both players must continue after seeing a result.

For a shared screen, select **Play on this device**. Pass the device for each vote, and look away while the other player answers. Mini games are played together on the same screen.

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

- Each browser stores its own seat token and recent room locally. Select **Continue your game** in the original browser. To revisit a different saved seat, use that room's code in the original browser. Clearing site storage loses that seat. A new browser cannot reclaim an occupied seat with the room code alone.
- Each online room expires seven days after its most recent write. Leaving does not pause a second vote. The server resolves an elapsed deadline on the next request.
- Online seats use opaque random tokens. The first guest with the code can take the second seat. Open answers, temptations, hidden secrets, face-down cards, enemy fleets and upcoming follow-ups are filtered server-side until their reveal. The room stores player names and game actions. Rooms saved by earlier versions keep working: players get their character's usual dream, and a half-finished decision is spun again. Local play relies on player discretion.
- A visible online tab polls every 1.5 seconds, or twice as often while waiting in a mini game. During a live race each device swaps scores about 1.5 times a second. Public traffic consumes Vercel and Redis quotas. Before opening this to a large public audience, configure request limits and usage alerts. No account system, remote voice chat or moderation service is included.

## Game rules and customisation

Everyday life takes 4 bond at every stop, so keep earning it back.

The spinner advances one to four spaces, stopping at chapter ends. New games draw fresh stops and events.

- Edit stories and their follow-ups in `public/events.js`, and city stories in `public/local.js`. Characters, powers, dreams, game lengths, stop types, paydays and prices are in `public/deck.js`. Add new stories to the end of their list, because browsers remember them by position. Money values use thousands of rupees.
- Edit each city's jobs and prices in `public/cities.js`. Its order matches `public/local.js` and the boards in `public/boards-india.js` followed by `public/boards-world.js`. Add new cities to the end of every list, because saved games refer to them by position, and add a matching `public/assets/<number>.webp` thumbnail.
- The list of mini games is in `public/games.js`. Add new ones to the end. The action games are in `public/arcade.js`. The turn-based ones have their rules in `public/duels.js`, which the server also runs, and their boards in `public/tables.js`.
- Shared logic, server-side privacy and scoring live in `public/game.js`.
- Screens and layouts live in `public/app.js` and `public/style.css`, and the final story in `public/ending.js`.
- The Node adapter and Redis compare-and-swap operation are in `api/room.js`. The adapter rechecks concurrent actions so two simultaneous votes cannot overwrite one another.
- `public/places.js` turns a board description into a 3D scene, using terrain from `public/terrain.js` and props from `public/build.js`. Characters are in `public/people.js`. Camera and animation code lives in `public/view.js`, with shared geometry in `public/kit.js`, moving water in `public/water.js` and pedestrians, clouds and fish in `public/life.js`. The portrait assets are renders of the character models.
- Three.js r180, fonts, Lucide icons and the QR generator are bundled locally with their notices in `public/assets`. The original `wmiy` storage keys keep existing game links and seats valid.
