// Money values are in thousands of rupees. A turn represents a slice of life.
import { cities, card, o, placeName } from './cities.js'
export { cities, placeName }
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
  ['Neel', 'Wildlife guide', 'Save up to ₹18k whenever a choice sends you somewhere new.', 25, 'move'],
  ['Riya', 'Mediator', 'Recover 5 bond whenever a second vote ends in a deal.', 26, 'talk'],
  ['Adi', 'Financial planner', 'Put ₹6k in your private wallet per stop instead of ₹3k.', 30, 'wallet'],
  ['Nila', 'Stylist', 'Earn ₹15k whenever either player skips a personal purchase.', 27, 'treat'],
]
export const modes = {
  quick: {
    name: 'Quick life',
    time: 'About 15 min',
    spins: 'about 11 spins',
    stops: 8,
    talk: 30,
    chapters: [
      ['Figuring it out', 21, 32],
      ['Putting down roots', 33, 50],
      ['Golden years', 51, 65],
    ],
  },
  full: {
    name: 'Full life',
    time: 'About 40 min',
    spins: 'about 27 spins',
    stops: 12,
    talk: 45,
    chapters: [
      ['Figuring it out', 21, 25],
      ['Taking chances', 26, 30],
      ['Putting down roots', 31, 40],
      ['Second winds', 41, 55],
      ['Golden years', 56, 65],
    ],
  },
}
export const types = {
  start: ['Start', 'flag', '#ffe08b'],
  choice: ['Crossroads', 'signpost', '#ffab75'],
  love: ['Us time', 'heart', '#ff8398'],
  build: ['Big moves', 'briefcase-business', '#88dfb2'],
  chance: ['Life happens', 'zap', '#ffda7b'],
  secret: ['Treat yourself', 'shopping-bag', '#c8a7ff'],
  match: ['Same wavelength', 'brain', '#8edfff'],
  ticket: ['Departures', 'plane', '#7fb8ff'],
  end: ['Milestone', 'star', '#ffe484'],
}
// Each chapter shuffles its own stops. The first four always lead to a decision for both players.
export const stopMix = {
  quick: {
    opening: ['choice', 'love', 'build', 'ticket'],
    rest: ['chance'],
    extra: ['ticket', 'secret', 'match', 'choice'],
  },
  full: {
    opening: ['choice', 'love', 'build', 'ticket'],
    rest: ['choice', 'love', 'chance', 'secret', 'match', 'ticket'],
    extra: ['chance', 'build', 'choice'],
  },
}
// [title, description, counter, target in a full game, target in a quick game]
export const goals = [
  ['See the world', 'Make # travel memories.', 'trip', 4, 2],
  ['Something of our own', 'Invest in # projects.', 'build', 3, 2],
  ['The good days', 'Choose # dates or adventures.', 'fun', 5, 3],
  ['In sync', 'Agree on your first vote # times.', 'sync', 10, 5],
  ['Room to breathe', 'Retire with ₹# lakh in the bank.', 'bank', 500, 200],
  ['Still got it', 'Finish with at least # bond.', 'bond', 80, 80],
  ['Safety net', 'Save ₹#k in your own wallet.', 'wallet', 75, 35],
  ['Full passport', 'Set foot in # different places.', 'places', 7, 4],
  ['Peacemaker', 'Strike # deals on a second vote.', 'deal', 3, 2],
]
// 'to' is a city number, or a region for a surprise that stays hidden until you commit.
export const regions = {
  india: cities.flatMap((c, i) => (c.country === 'India' ? [i] : [])),
  world: cities.flatMap((c, i) => (c.country === 'India' ? [] : [i])),
  any: cities.map((_, i) => i),
  beach: [1, 5, 18, 19, 21, 23],
  hills: [3, 10],
}
const to = (place, text, cash, bond, income = 0) => ({ ...o(text, cash, bond, 'trip', income), to: place })
export const events = {
  choice: [
    card(
      'The Goa invite',
      'Your closest friends moved their wedding to Goa. It’s next weekend.',
      to(5, 'Book the flights', -46, 9),
      to(5, 'Take the overnight bus', -15, 4),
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
      to(12, 'Book Japan', -125, 22),
      to('india', 'Try a road trip instead', -28, 8),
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
      to('any', 'Travel together', -28, 7, 3),
    ),
    card(
      'The long way home',
      'A landslide closed the road. You could wait for it to clear or turn the detour into a holiday.',
      o('A hotel with a view', -23, 9, 'trip'),
      o('Sleep in the car', 0, -5),
      to('india', 'Catch the next train, wherever it goes', -6, 2),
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
      to('beach', 'Skip it. Weekend by the sea', -16, 5),
    ),
    card(
      'The old camera',
      'Your travel videos are picking up views. A brand wants a whole series.',
      o('Shoot your own series', -38, 7, 'build', 6),
      to('world', 'Let the brand fly you out', 12, -4),
      o('Keep the memories private', 0, 4, 'fun'),
    ),
  ],
  love: [
    card(
      'One free Sunday',
      'Both your calendars are empty for the first time in months.',
      to('hills', 'Book a hill station stay', -32, 12),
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
      to('beach', 'Head to the beach', -38, 14),
      o('Plan a day hike', -7, 6, 'fun'),
      o('Cash in the leave', 28, -6),
    ),
    card(
      'A little tradition',
      'One of you finds a box of your old photos while packing.',
      o('Make an album together', -4, 7, 'fun'),
      to('india', 'Revisit your first trip', -36, 14),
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
    card(
      'Wrong platform',
      'You got on the right train at the wrong time. It’s going to {city}. You may as well stay.',
      to('india', 'Two stops in {city}', -4, 4),
    ),
    card(
      'The office raffle',
      'You bought one ticket to be polite. It just won you flights to {city}.',
      to('world', 'Free flights to {city}', 0, 9),
    ),
    card(
      'Storm diversion',
      'Your flight home has landed in {city} instead. The airline is paying for the hotel.',
      to('any', 'Stuck in {city}, happily', 0, 3),
    ),
    card(
      'The transfer letter',
      'Your company is opening an office in {city}. They picked you. They’ve also booked the movers.',
      { ...to('any', 'Relocated to {city}', 0, -2), mode: 'move', tag: 'work' },
    ),
    card(
      'A cousin’s wedding',
      'Four days, eleven outfits and one venue: {city}. You leave tonight.',
      to('india', 'Off to {city}', -12, 7),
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
  // The last star of the game
  end: [
    card(
      'One last spin',
      'The alarm clock is finally off. How do you want to spend the first day of retirement?',
      o('Start a world tour', -175, 24, 'trip'),
      o('Throw a party', -42, 12, 'fun'),
      o('Chai on the balcony', 0, 3, 'fun'),
    ),
    card(
      'The house with the good light',
      'The kids next door call you legends. A seaside cottage is up for sale and so is your old scooter.',
      o('Buy the cottage', -160, 20, 'home'),
      o('Buy back the scooter', -24, 10, 'fun'),
      o('Stay exactly here', 0, 4),
    ),
    card(
      'Speech, speech!',
      'Everyone you’ve met along the way is in one room. Somebody hands you both a microphone.',
      o('Announce a scholarship', -120, 18, 'build'),
      o('Sing. Badly', 0, 9, 'fun'),
      o('Thank everyone and sit down', 0, 3),
    ),
  ],
}

// City-specific cards appear before the general deck whenever you land somewhere new.
export const local = (city, type) =>
  type === 'choice'
    ? [cities[city].story, cities[city].extra]
    : cities[city][type]
      ? [cities[city][type]]
      : []

const move = (i, raise) => ({
  ...o(cities[i].work + ' · ' + cities[i].name, -cities[i].cost, 3, 'work', cities[i].raise - raise),
  city: i,
  mode: 'move',
  raise: cities[i].raise,
})
const visit = (i, off = 0) => ({
  ...o(
    cities[i].visit + ' · ' + cities[i].name,
    -Math.round(cities[i].fare * (1 - off)),
    cities[i].country === 'India' ? 9 : 13,
    'trip',
  ),
  city: i,
  mode: 'visit',
})
const stay = (home, text = 'Stay in ' + placeName(home), cash = 0, bond = 2) => ({
  ...o(text, cash, bond),
  city: home,
  mode: 'stay',
})

// The star at the end of a chapter. pickCity(region) prefers places you haven't seen.
export function opportunity(home, raise, pickCity, roll) {
  const a = pickCity('job')
  if (roll < 0.4) {
    const b = pickCity('any')
    return card(
      'Where to next?',
      'A job in ' +
        placeName(a) +
        ' would mean moving home. Or visit ' +
        placeName(b) +
        ' for two stops and come back to ' +
        placeName(home) +
        '.',
      move(a, raise),
      visit(b),
      stay(home),
    )
  }
  if (roll < 0.7) {
    const b = pickCity('job')
    return card(
      'Two offers, one suitcase',
      'Both letters arrived this morning: ' +
        placeName(a) +
        ' and ' +
        placeName(b) +
        '. Both want an answer by tonight.',
      move(a, raise),
      move(b, raise),
      stay(home),
    )
  }
  return card(
    'The spinning globe',
    'A job is waiting in ' +
      placeName(a) +
      '. Or shut your eyes, spin the globe and go wherever your finger lands.',
    move(a, raise),
    to('any', 'Spin the globe', -30, 11),
    stay(home),
  )
}
// Departures stops can change the board in the middle of a chapter.
export function departure(home, raise, away, pickCity, roll) {
  const back = away ? stay(home, 'Head home to ' + placeName(home), 0, 3) : stay(home, 'Stay put', 0, 0)
  if (roll < 0.3) {
    const a = pickCity('any')
    return card(
      'Two seats left',
      'The gate for ' +
        placeName(a) +
        ' closes in twenty minutes. The next desk is selling a ticket with no name on it.',
      visit(a),
      to('any', 'The mystery ticket', -18, 8),
      back,
    )
  }
  if (roll < 0.55) {
    const a = pickCity('india'),
      b = pickCity('world')
    return card(
      'The departures board',
      'Two flights are boarding. One is ' + placeName(a) + ', the other is ' + placeName(b) + '.',
      visit(a, 0.2),
      visit(b, 0.2),
      back,
    )
  }
  if (roll < 0.8)
    return card(
      'Pack for anything',
      'A travel agent slides two sealed envelopes across the counter. She won’t say what’s inside.',
      to('india', 'The thin envelope: somewhere in India', -12, 7),
      to('world', 'The thick envelope: somewhere far away', -42, 14),
      back,
    )
  const a = pickCity('job')
  return card(
    'One-way offer',
    'The person beside you on the bench is hiring in ' + placeName(a) + '. They’re boarding now.',
    move(a, raise),
    visit(a),
    back,
  )
}
