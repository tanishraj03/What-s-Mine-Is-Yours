// Money values are in thousands of rupees. A turn represents a slice of life.
export const cast = [
  ['Kabir', 'Music producer', 'Earn ₹15k on each Date or Travel choice.', 26, 'fun'],
  ['Maya', 'Photographer', 'Earn ₹16k whenever you choose a travel memory.', 25, 'trip'],
  ['Arjun', 'Founder', 'New investments add ₹5k to every future payday.', 22, 'build'],
  ['Zoya', 'Tattoo artist', 'Your personal buys cost half. Each lifts your bond by 4.', 29, 'treat'],
  ['Dev', 'Developer', 'Start with ₹30k extra in the joint account.', 31, 'start'],
  ['Meera', 'Doctor', 'Reduce every bond penalty by up to 3 points.', 28, 'heal'],
  ['Kai', 'Surf coach', 'Add 5 bond points for every new travel memory.', 24, 'trip'],
  ['Tara', 'Baker', 'Add ₹8k to the joint account for each first-vote match.', 26, 'sync'],
  ['Veer', 'Stunt coordinator', 'Turn every surprise on a lightning stop into an extra ₹18k.', 24, 'chance'],
  ['Noor', 'Illustrator', 'Dates earn an extra 5 bond points.', 27, 'fun'],
  ['Sid', 'Architect', 'Get ₹25k back when you choose a home upgrade.', 29, 'home'],
  ['Ira', 'Game designer', 'Each successful matching game earns an extra ₹24k.', 28, 'match'],
  ['Neel', 'Wildlife guide', 'Save up to ₹18k on each move or short visit.', 25, 'move'],
  ['Riya', 'Mediator', 'Recover 5 bond whenever you reach a compromise in negotiation.', 26, 'talk'],
  ['Adi', 'Financial planner', 'Put ₹6k in your private wallet per stop instead of ₹3k.', 30, 'wallet'],
  ['Nila', 'Stylist', 'Earn ₹15k whenever either player skips a personal purchase.', 27, 'treat'],
]
export const chapters = [
  ['Bengaluru', 'Figuring it out', 21, 25],
  ['Mulki', 'Taking chances', 26, 30],
  ['Mumbai', 'Putting down roots', 31, 40],
  ['Munnar', 'Second winds', 41, 55],
  ['Udaipur', 'Golden years', 56, 65],
]
export const types = {
  start: ['Start', 'flag', '#ffe08b'],
  choice: ['Crossroads', 'signpost', '#ffab75'],
  love: ['Us time', 'heart', '#ff8398'],
  build: ['Big moves', 'briefcase-business', '#88dfb2'],
  chance: ['Life happens', 'zap', '#ffda7b'],
  secret: ['Treat yourself', 'shopping-bag', '#c8a7ff'],
  match: ['Same wavelength', 'brain', '#8edfff'],
  end: ['Milestone', 'star', '#ffe484'],
}
export const routes = ['cblhcpsclbm', 'blhcspmcbhl', 'clbhpmblcsh', 'lchbsmcplbh', 'bhclpmschbl'].map((r) => [
  'start',
  ...[...r].map(
    (ch) => ({ c: 'choice', b: 'build', l: 'love', h: 'choice', p: 'chance', s: 'secret', m: 'match' })[ch],
  ),
  'end',
])
export const goals = [
  ['See the world', 'Make 3 travel memories.', 'trip', 3],
  ['Something of our own', 'Invest in 3 projects.', 'build', 3],
  ['The good days', 'Choose 4 dates or adventures.', 'fun', 4],
  ['In sync', 'Agree on your first vote 6 times.', 'sync', 6],
  ['Room to breathe', 'Retire with ₹4 lakh in the bank.', 'bank', 400],
  ['Still got it', 'Finish with at least 85 bond.', 'bond', 85],
  ['Safety net', 'Save ₹60k in your own wallet.', 'wallet', 60],
]
const o = (text, cash = 0, bond = 0, tag = '', income = 0) => ({ text, cash, bond, tag, income })
const card = (title, story, ...options) => ({ title, story, options })
export const events = {
  choice: [
    card(
      'The Goa invite',
      'Your closest friends moved their wedding to Goa. It’s next weekend.',
      o('Book the flights', -46, 9, 'trip'),
      o('Take the overnight bus', -15, 4, 'trip'),
      o('Send a gift and stay home', -4, -3),
    ),
    card(
      'One flat, two keys',
      'A landlord wants three months’ deposit by tonight. The balcony is bigger than your current kitchen.',
      o('Take the flat', -65, 12, 'home', -3),
      o('Renew the old lease', 0, -4),
      o('Move further out', -16, -2, 'home', 5),
    ),
    card(
      'The night shift',
      'An overseas client is offering double for night shifts. Dinner together might get tricky.',
      o('Take the contract', 36, -13, 'work', 5),
      o('Negotiate alternate weeks', 12, -4, 'work', 2),
      o('Keep the evenings', 0, 6, 'fun'),
    ),
    card(
      'Wedding season',
      'Your families want to host an enormous anniversary dinner. You get the bill.',
      o('Let them invite everyone', -70, 11, 'fun'),
      o('Roof terrace and biryani', -21, 7, 'fun'),
      o('Skip the party', 0, -5),
    ),
    card(
      'A scratch on the door',
      'Someone left a kitten in a cardboard box outside. She’s already claimed the sofa.',
      o('Adopt her', -12, 13, 'pet', -4),
      o('Foster for a week', -6, 4),
      o('Find her a home', 0, 1),
    ),
    card(
      'Two tickets out',
      'An airline glitch just put return tickets to Japan within reach. Your savings will take a hit.',
      o('Book Japan', -125, 22, 'trip'),
      o('Try a road trip instead', -28, 8, 'trip'),
      o('Keep saving', 0, -3),
    ),
    card(
      'The old scooter',
      'Your scooter has broken down again, this time in the rain.',
      o('Buy an electric bike', -72, 8, '', 4),
      o('Fix it one more time', -9, -2),
      o('Sell it and take the bus', 18, -7),
    ),
    card(
      'Family business',
      'A cousin wants to borrow money for a café. The coffee is great. The accounts are a mess.',
      o('Become partners', -85, -5, 'build', 10),
      o('Help with equipment', -20, 4),
      o('Politely decline', 0, -2),
    ),
    card(
      'Annual appraisal',
      'There’s a promotion on the table, but it puts one of you on the road most weeks.',
      o('Take the role', 20, -14, 'work', 9),
      o('Ask for remote work', 0, 4),
      o('Travel together', -28, 7, 'trip', 3),
    ),
    card(
      'The long way home',
      'A landslide closed the road. You could wait for it to clear or turn the detour into a holiday.',
      o('A hotel with a view', -23, 9, 'trip'),
      o('Sleep in the car', 0, -5),
      o('Catch the next train', -6, 2),
    ),
  ],
  build: [
    card(
      'Open mic nights',
      'A local café will give you its stage every Friday if you cover the sound equipment.',
      o('Start a music collective', -52, 5, 'build', 7),
      o('Run one acoustic show', -12, 5, 'fun'),
      o('Take on a paid gig', 12, -3, 'work'),
    ),
    card(
      'Fresh paint',
      'The corner shop is up for lease. You’ve talked about opening a bakery for years.',
      o('Sign the lease', -95, 7, 'build', 13),
      o('Bake from home', -22, -2, 'build', 5),
      o('Keep the day jobs', 0, 1),
    ),
    card(
      'Four walls',
      'A tiny flat near the station is finally on the market. The bank approved your loan.',
      o('Pay the deposit', -140, 12, 'home', 8),
      o('Split the rent with friends', 8, -6, '', 3),
      o('Stay put', 0, 0),
    ),
    card(
      'The empty lot',
      'A neighbourhood garden needs backers. Members get fresh produce for life.',
      o('Fund a greenhouse', -56, 6, 'build', 6),
      o('Volunteer together', 0, 4, 'fun'),
      o('Pick up extra work', 22, -6),
    ),
    card(
      'Second act',
      'A friend wants to build an app with you. All you need is time and a little cash.',
      o('Go all in', -90, -6, 'build', 14),
      o('Make a weekend prototype', -15, -3, 'build', 4),
      o('Turn it down', 0, 4),
    ),
    card(
      'By the water',
      'A run-down house is looking for new owners. It could make a lovely homestay.',
      o('Buy and restore it', -180, 8, 'build', 18),
      o('Manage it part-time', 0, -5, 'work', 4),
      o('Just stay the weekend', -16, 5, 'trip'),
    ),
    card(
      'The old camera',
      'Your travel videos are picking up views. A brand wants a whole series.',
      o('Shoot your own series', -38, 7, 'build', 6),
      o('Take their script', 42, -8),
      o('Keep the memories private', 0, 4, 'fun'),
    ),
  ],
  love: [
    card(
      'One free Sunday',
      'Both your calendars are empty for the first time in months.',
      o('Book a hill station stay', -32, 12, 'trip'),
      o('Picnic in the park', -3, 5, 'fun'),
      o('Catch up on freelance work', 19, -8),
    ),
    card(
      'The reunion',
      'Your favourite band is back for a single night. The resale prices are absurd.',
      o('Front row, obviously', -42, 13, 'fun'),
      o('Listen on the terrace', 0, 4, 'fun'),
      o('Work the event', 17, -4),
    ),
    card(
      'The forgotten date',
      'You both forgot your anniversary. It’s 10 pm and the city is still awake.',
      o('Last-minute staycation', -27, 12, 'fun'),
      o('Midnight dosa run', -1, 5, 'fun'),
      o('Sleep it off', 0, -2),
    ),
    card(
      'Leave approved',
      'A pair of seats opened up at a five-day surf camp on the coast.',
      o('Head to the beach', -38, 14, 'trip'),
      o('Plan a day hike', -7, 6, 'fun'),
      o('Cash in the leave', 28, -6),
    ),
    card(
      'A little tradition',
      'One of you finds a box of your old photos while packing.',
      o('Make an album together', -4, 7, 'fun'),
      o('Revisit your first trip', -36, 14, 'trip'),
      o('Sell the film camera', 16, -5),
    ),
    card(
      'The spare room',
      'You can finally do something with the room full of moving boxes.',
      o('Build a home cinema', -64, 12, 'fun'),
      o('Make a reading nook', -8, 6, 'fun'),
      o('Find a paying guest', 8, -7, '', 4),
    ),
  ],
  chance: [
    card(
      'A very wet phone',
      'Your phone slipped out of your pocket on a ferry.',
      o('Replacement phone', -38, -3),
    ),
    card('Surprise bonus', 'An old client finally paid a forgotten invoice.', o('Payment received', 45, 3)),
    card(
      'Rent day',
      'The landlord is renovating. You have to move out this week.',
      o('Moving charges', -35, -7),
    ),
    card(
      'New neighbours',
      'The family next door dropped off homemade sweets and a lead for a new job.',
      o('New contract', 10, 5, 'work', 3),
    ),
    card(
      'The wrong turn',
      'A detour led to a hidden waterfall and the best photo of your trip.',
      o('A new memory', 0, 8, 'trip'),
    ),
    card(
      'Bumpy landing',
      'Your luggage is still at the airport. In another city.',
      o('Emergency shopping', -17, -4),
    ),
  ],
  match: [
    ['Midnight cravings', 'It’s 1 am. What are we ordering?', 'Dosa', 'Biryani', 'Ice cream'],
    ['The escape plan', 'A free weekend. Where do we go?', 'Mountains', 'Beach', 'Back to bed'],
    ['On repeat', 'You get the aux cable. What comes on?', 'Indie', 'Old film songs', 'House music'],
    [
      'One superpower',
      'Pick the one you think your partner will choose.',
      'Time travel',
      'Teleportation',
      'Mind reading',
    ],
    ['The last slice', 'Who gets the last slice of pizza?', 'The cook', 'The hungrier one', 'Split it'],
  ].map(([t, s, ...a]) => card(t, s, ...a.map((v) => o(v)))),
  secret: [
    ['A signed vinyl', 'Your favourite record, first pressing.', 12],
    ['New ink', 'A visiting artist has one slot left.', 18],
    ['Instant camera', 'A tiny camera for the road.', 16],
    ['Limited sneakers', 'They finally have your size.', 21],
    ['Noise cancelling', 'Studio headphones on sale.', 25],
  ].map(([t, s, n]) => card(t, s, o('Use my wallet', -n), o('Quietly use joint funds', -n), o('Walk away'))),
  end: [
    card(
      'The next chapter',
      'Your lease is up. A job offer by the sea could change everything. Moving needs two yeses.',
      o('Move to the coast', -44, 13, 'trip'),
      o('Try a short stay', -19, 7, 'trip'),
      o('Keep your base', 0, 0),
    ),
    card(
      'The surf school',
      'Your favourite surf coach is retiring. Will you take over the school together?',
      o('Buy into the school', -110, 11, 'build', 12),
      o('Sponsor a board', -12, 5, 'fun'),
      o('Pass this time', 0, 0),
    ),
    card(
      'A place of our own',
      'Your building is going up for sale. This is your chance to stay for good.',
      o('Buy the apartment', -175, 15, 'home', 10),
      o('Renovate the rental', -28, 7, 'home'),
      o('Keep renting', 0, 0),
    ),
    card(
      'Time for a reset',
      'A year off together or one more push for retirement?',
      o('Take a sabbatical', -140, 23, 'trip'),
      o('Work one last contract', 75, -14),
      o('Keep your routine', 0, 0),
    ),
    card(
      'One last spin',
      'The alarm clock is finally off. How do you want to spend the first day of retirement?',
      o('Start a world tour', -175, 24, 'trip'),
      o('Throw a party', -42, 12, 'fun'),
      o('Chai on the balcony', 0, 3, 'fun'),
    ),
  ],
}

// The first crossroads in each chapter is tied to the place on the board.
export const localStories = [
  card(
    'One hour to showtime',
    'A band just pulled out of an Indiranagar gig. You could take their slot, but the sound check has already started.',
    o('Book a cab and play', 14, 5, 'fun'),
    o('Take the metro and watch', -3, 8, 'fun'),
    o('Finish a client pitch', 22, -4, 'work'),
  ),
  card(
    'First light in Mulki',
    'The surf instructor has two places left in tomorrow’s class. The boat leaves at 5 am.',
    o('Book the five-day course', -32, 14, 'trip'),
    o('Rent a kayak on the Shambhavi', -4, 6, 'fun'),
    o('Sleep in and work later', 12, -2),
  ),
  card(
    'A local train gamble',
    'An investor can meet you in Bandra in 40 minutes. You’re still eating pav bhaji at Marine Drive.',
    o('Catch the local and pitch', -18, -5, 'build', 7),
    o('Ask for a video call', 0, 0, 'work', 2),
    o('Stay for sunset', -2, 6, 'fun'),
  ),
  card(
    'A plot twist',
    'A tea grower in Munnar is looking for partners to sell directly to cafés. The first batch is already packed.',
    o('Launch a tea brand', -98, 7, 'build', 12),
    o('Buy a few crates for friends', -8, 5, 'fun'),
    o('Stick to the tasting', 0, 2),
  ),
  card(
    'Across Lake Pichola',
    'A boatman waves you over at the edge of Lake Pichola. He knows a quiet spot to watch the sun go down.',
    o('Charter a sunset boat', -14, 9, 'trip'),
    o('Join the shared ride', -3, 5, 'fun'),
    o('Walk the ghats together', 0, 3, 'fun'),
  ),
]

export const jobs = ['Design studio', 'Surf camp', 'Film crew', 'Tea estate', 'Wedding planning']
export const destinations = [
  ['Bengaluru', 'Take a design job in Indiranagar', 'Play an open mic on Church Street', 55, 8, 14],
  ['Mulki', 'Run a riverside surf camp', 'Learn to surf for a week', 36, 5, 18],
  ['Mumbai', 'Join a film crew in Bandra', 'Spend a weekend at a film festival', 80, 12, 24],
  ['Munnar', 'Manage a tea estate', 'Hike through the tea gardens', 42, 6, 12],
  ['Udaipur', 'Plan weddings by Lake Pichola', 'Try a miniature painting workshop', 60, 9, 17],
]
export const placeName = (i) => destinations[i][0]
export function opportunity(home, job, trip, currentRaise = 0) {
  const [workCity, work, , , raise] = destinations[job],
    [tripCity, , activity, , , fare] = destinations[trip]
  const move = {
    ...o(work + ' · ' + workCity, -destinations[job][3], 3, 'work', raise - currentRaise),
    city: job,
    mode: 'move',
    raise,
  }
  const visit = { ...o(activity + ' · ' + tripCity, -fare, 9, 'trip'), city: trip, mode: 'visit' }
  const stay = { ...o('Stay in ' + placeName(home), 0, 2), city: home, mode: 'stay' }
  return card(
    'Where to next?',
    'A job in ' +
      workCity +
      ' would mean moving home. Or visit ' +
      tripCity +
      ' for two stops and come back to ' +
      placeName(home) +
      '.',
    move,
    visit,
    stay,
  )
}
export const localExtras = [
  card(
    'A Sunday at Cubbon Park',
    'A book club needs a pair of hosts. You had planned to spend the morning doing absolutely nothing.',
    o('Host and meet new people', -3, 7, 'fun'),
    o('Run a paid workshop', 12, -2, 'work'),
    o('Read under the trees', 0, 3),
  ),
  card(
    'A board of your own',
    'The family surf shop in Mulki is letting go of two handmade longboards.',
    o('Buy the pair', -48, 13, 'fun'),
    o('Rent and paddle out', -4, 7, 'fun'),
    o('Help out at the shop', 8, 1, 'work'),
  ),
  card(
    'Rain over Bandra',
    'The last train home is cancelled. A tiny jazz bar is still open.',
    o('Stay for the last set', -7, 9, 'fun'),
    o('Share a taxi', -2, 3),
    o('Wait it out at the station', 0, -2),
  ),
  card(
    'A view above the clouds',
    'A guesthouse in Munnar will trade two nights for help fixing the place up.',
    o('Pack your bags', -8, 9, 'trip'),
    o('Host a tea tasting', 13, -2, 'work'),
    o('Walk home through the hills', 0, 3),
  ),
  card(
    'The potter’s wheel',
    'In Udaipur a ceramicist offers you the keys to his studio on Sundays.',
    o('Sell mugs at the bazaar', -28, 2, 'build', 5),
    o('Learn to throw clay', -6, 7, 'fun'),
    o('Buy a cup', -1, 2),
  ),
]

// Spins 1 to 4 always land on a shared choice. The first date or work
// decision on arrival can draw a card unique to the current location.
export const arrival = {
  love: [
    card(
      'Last train from MG Road',
      'The encore just started. The last metro leaves in ten minutes.',
      o('Stay and split a cab', -2, 6, 'fun'),
      o('Run for the metro', 0, 2),
      o('Work the merch table', 5, -1, 'work'),
    ),
    card(
      'Sunrise on the Shambhavi',
      'A friend has a spare canoe and a very early alarm.',
      o('Pack breakfast and paddle', -2, 8, 'fun'),
      o('Meet them for dosa', -1, 4, 'fun'),
      o('Cover a morning surf lesson', 6, -2, 'work'),
    ),
    card(
      'The matinee',
      'Two balcony seats just opened up at a single-screen cinema in Bandra. You both have deadlines.',
      o('Call it an early weekend', -4, 8, 'fun'),
      o('Catch a late show', -2, 4, 'fun'),
      o('Take the overtime', 9, -3, 'work'),
    ),
    card(
      'A break in the mist',
      'For the first time all week, you can see the hills beyond Munnar.',
      o('Hire a jeep to Top Station', -6, 9, 'fun'),
      o('Walk to a tea stall', -1, 5, 'fun'),
      o('Photograph a homestay', 10, -2, 'work'),
    ),
    card(
      'Dinner over the lake',
      'A rooftop restaurant in Udaipur has a cancellation just before sunset.',
      o('Take the window table', -6, 8, 'fun'),
      o('Share kachoris on the ghat', -1, 5, 'fun'),
      o('Pick up a catering shift', 7, -2, 'work'),
    ),
  ],
  build: [
    card(
      'A Church Street pop-up',
      'A bookstore in Bengaluru offers you its empty upstairs room on weekends.',
      o('Set up a listening room', -28, 5, 'build', 4),
      o('Host a one-off gig', 8, 1, 'work'),
      o('Keep Sundays free', 0, 3),
    ),
    card(
      'Wax and repairs',
      'The Mulki surf school needs someone to fix the boards that come back dinged.',
      o('Buy a repair kit', -26, 3, 'build', 5),
      o('Help for the weekend', 10, 0, 'work'),
      o('Spend the day in the water', -3, 6, 'fun'),
    ),
    card(
      'A Bandra edit suite',
      'A Mumbai film editor is moving abroad. She offers you her equipment and two clients.',
      o('Buy the setup', -64, 1, 'build', 9),
      o('Rent it for a pilot', -9, 2, 'build', 2),
      o('Pass on the lease', 0, 3),
    ),
    card(
      'A spare room in Munnar',
      'A tea estate needs a place to host visitors during picking season.',
      o('Furnish a guest room', -38, 1, 'build', 6),
      o('Guide a weekend tour', 12, -1, 'work'),
      o('Keep the room for family', 0, 5),
    ),
    card(
      'The guest list',
      'An Udaipur planner needs someone to ferry guests between the hotels and Lake Pichola.',
      o('Lease a minibus', -52, -2, 'build', 9),
      o('Manage the guest list', 16, -1, 'work'),
      o('Decline the contract', 0, 2),
    ),
  ],
}
