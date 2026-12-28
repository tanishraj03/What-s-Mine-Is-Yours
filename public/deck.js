// Money values are in thousands of rupees. A turn represents a slice of life.
import { cities, card, o, placeName } from './cities.js'
import { events, to } from './events.js'
export { cities, placeName, events }
// [name, job, what they're good at, pay per payday, code for the skill]
export const cast = [
  ['Kabir', 'Music producer', 'Get ₹15k extra whenever you choose something fun or a trip.', 52, 'fun'],
  ['Maya', 'Photographer', 'Get ₹16k extra whenever you choose a trip.', 50, 'trip'],
  ['Arjun', 'Founder', 'Every project you start pays ₹10k more every payday.', 44, 'build'],
  ['Zoya', 'Tattoo artist', 'Your secret treats cost half and bring you closer.', 58, 'treat'],
  ['Dev', 'Developer', 'You two start with ₹30k extra.', 62, 'start'],
  ['Meera', 'Doctor', 'Whenever your bond drops, it drops by up to 3 less.', 56, 'heal'],
  ['Kai', 'Surf coach', 'Every trip brings you 5 points closer.', 48, 'trip'],
  ['Tara', 'Baker', 'Get ₹8k extra whenever you both pick the same answer first time.', 52, 'sync'],
  ['Veer', 'Stunt coordinator', 'Get ₹18k extra on every Surprise stop.', 48, 'chance'],
  ['Noor', 'Illustrator', 'Choosing something fun brings you 5 points closer.', 54, 'fun'],
  ['Sid', 'Architect', 'Get ₹25k back whenever you spend on your home.', 58, 'home'],
  ['Ira', 'Game designer', 'Get ₹24k extra whenever you win a Mind reader stop.', 56, 'match'],
  ['Neel', 'Wildlife guide', 'Save up to ₹18k whenever you travel somewhere new.', 50, 'move'],
  ['Riya', 'Mediator', 'Get 5 points closer whenever a second try ends in a deal.', 52, 'talk'],
  ['Adi', 'Financial planner', 'Get ₹12k pocket money every payday instead of ₹6k.', 60, 'wallet'],
  ['Nila', 'Stylist', 'Get ₹15k whenever either of you walks away from a secret treat.', 54, 'treat'],
]
// Payday marks are painted on the road just before the middle stop and the last stop of each chapter.
// They are further apart than the longest spin, so nobody can cross two at once.
export const paydays = (stops) => [stops / 2, stops]
export const crosses = (stops, from, to) => paydays(stops).some((stop) => from < stop && to >= stop)
// What a pair spends on rent, food and everything else between paydays
export const bills = 72
// The same things cost more as you get older and expect nicer ones.
export const priced = (n, age) => Math.round(n * (0.9 + ((age - 21) / 44) * 1.1))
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
// [name, icon, colour, what happens when you land here]
export const types = {
  start: ['Start', 'flag', '#ffe08b', 'Where this chapter begins.'],
  choice: ['Life choice', 'signpost', '#ffab75', 'Something comes up. You both decide what to do.'],
  career: [
    'Career',
    'briefcase-business',
    '#7ed3a6',
    'New jobs, big raises and brave exits. You both decide.',
  ],
  family: ['Family', 'baby', '#ffb9a3', 'Parents, kids, pets and cousins. You both decide.'],
  money: ['Money', 'piggy-bank', '#c4dc72', 'Bills, bargains and risky bets. You both decide.'],
  friends: ['Friends', 'party-popper', '#f7a8dc', 'Weddings, parties and favours. You both decide.'],
  health: ['Health', 'heart-pulse', '#74dccb', 'Look after yourselves, or don’t. You both decide.'],
  love: ['Us time', 'heart', '#ff8398', 'A moment for just the two of you. You both decide.'],
  build: ['Side project', 'rocket', '#dfb48c', 'Spend now to earn more every payday. You both decide.'],
  ticket: ['Travel', 'plane', '#7fb8ff', 'Choose a trip and the whole board can change.'],
  chance: ['Surprise', 'zap', '#ffda7b', 'Life just happens. Nothing to decide.'],
  secret: ['Secret treat', 'shopping-bag', '#c8a7ff', 'Only the person who landed here sees it and chooses.'],
  match: ['Mind reader', 'brain', '#8edfff', 'Pick the same answer without talking to win money and bond.'],
  end: ['Chapter end', 'star', '#ffe484', 'A big decision that starts the next part of your life.'],
}
// Stops that both players decide together. The game always opens with these.
export const shared = ['choice', 'career', 'family', 'money', 'friends', 'health', 'love', 'build', 'ticket']
export const solo = ['chance', 'secret', 'match']
// [title, description, counter, target in a full game, target in a quick game]
// Saved games refer to a goal by its position, so add new ones at the end.
export const goals = [
  ['See the world', 'Choose # trips.', 'trip', 4, 2],
  ['Something of our own', 'Start # project(s) or business(es).', 'build', 2, 1],
  ['The good days', 'Choose something fun # times.', 'fun', 4, 2],
  ['In sync', 'Both pick the same answer first time, # times.', 'sync', 10, 5],
  ['Room to breathe', 'Finish with ₹# lakh in shared money.', 'bank', 300, 200],
  ['Still got it', 'Finish with a bond of # or more.', 'bond', 80, 80],
  ['Safety net', 'Save ₹#k of your own pocket money.', 'wallet', 60, 40],
  ['Full passport', 'Visit # different places.', 'places', 7, 4],
  ['Peacemaker', 'Disagree, then make a deal, # times.', 'deal', 3, 2],
  ['Full house', 'Put family first # time(s).', 'family', 2, 1],
  ['Big earners', 'Take home ₹#k or more every payday.', 'income', 80, 50],
  ['New career, who’s this?', 'Change jobs or move for work, # time(s) between you.', 'jobs', 2, 1],
  ['Lucky pants', 'Take # gamble(s).', 'risk', 2, 1],
]
// What your household can gain along the way: [label, icon]
export const household = {
  kid: ['Child', 'baby'],
  pet: ['Pet', 'paw-print'],
  parents: ['Parents living with you', 'users-round'],
  home: ['Your own home', 'house'],
  business: ['Your own business', 'rocket'],
}
export const kids = ['Ruhi', 'Aaru', 'Mishti', 'Kiaan', 'Zuri', 'Noori', 'Ishaan', 'Tuhin']
export const pets = ['Biscuit', 'Momo', 'Chutney', 'Laddoo', 'Pickle', 'Idli', 'Captain', 'Jalebi']
// 'to' is a city number, or a region for a surprise that stays hidden until you commit.
export const regions = {
  india: cities.flatMap((c, i) => (c.country === 'India' ? [i] : [])),
  world: cities.flatMap((c, i) => (c.country === 'India' ? [] : [i])),
  any: cities.map((_, i) => i),
  beach: [1, 5, 18, 19, 21, 23],
  hills: [3, 10],
}
// Stories that can only happen in one place.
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
  if (roll < 0.65) {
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
  if (roll < 0.82) {
    const b = pickCity('any')
    return card(
      'The map on the kitchen wall',
      'You throw a dart each. One lands on ' +
        placeName(a) +
        ', the other on ' +
        placeName(b) +
        '. Only one of you was aiming.',
      move(a, raise),
      visit(b, 0.35),
      stay(home, 'Frame the map and stay', 0, 4),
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
  if (roll < 0.2) {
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
  if (roll < 0.38) {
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
  if (roll < 0.54)
    return card(
      'Pack for anything',
      'A travel agent slides two sealed envelopes across the counter. She won’t say what’s inside.',
      to('india', 'The thin envelope: somewhere in India', -12, 7),
      to('world', 'The thick envelope: somewhere far away', -42, 14),
      back,
    )
  if (roll < 0.7) {
    const a = pickCity('hills')
    return card(
      'The night train',
      'It leaves in nine minutes. One half goes up to ' +
        placeName(a) +
        '. The other half goes down to the sea.',
      visit(a, 0.3),
      to('beach', 'Sit in the seaside half', -14, 8),
      back,
    )
  }
  if (roll < 0.85) {
    const a = pickCity('world')
    return card(
      'Airline points',
      'You have a drawer full of airline points and they expire tonight. ' + placeName(a) + ' is half price.',
      visit(a, 0.5),
      { ...o('Swap them for cash', 26, -2) },
      back,
    )
  }
  const a = pickCity('job')
  return card(
    'One-way offer',
    'The person beside you on the bench is hiring in ' + placeName(a) + '. They’re boarding now.',
    move(a, raise),
    visit(a),
    back,
  )
}
