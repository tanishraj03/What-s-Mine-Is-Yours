// Money values are in thousands of rupees. A turn represents a slice of life.
import { cities, placeName } from './cities.js'
import { events, option, sequels } from './events.js'
import { places } from './local.js'
export { cities, placeName, events, sequels, places }
const scene = (title, story, ...options) => ({ title, story, options })

// The six things a person might want from life. Each player picks one, and you get one to share.
// [name, icon, colour, what counts towards it]
export const dreams = {
  world: ['See the world', 'plane', '#8cc3ff', 'Travel, live abroad, get on the wrong plane.'],
  family: ['A big, loud family', 'baby', '#ffb9a3', 'Children, parents, pets, everyone at one table.'],
  career: ['Make it big', 'trophy', '#8fdcb0', 'Good jobs, brave ideas, your name on the door.'],
  home: ['A safe place of our own', 'house', '#ffd670', 'A front door, savings and nothing to fear.'],
  joy: ['Never grow up', 'party-popper', '#f9b0df', 'Friends, parties, bad ideas and good stories.'],
  good: ['Make a difference', 'handshake', '#cdb2ff', 'Do the right thing, even when it costs you.'],
}
// Points needed to make each dream come true: [quick game, full game]
export const targets = {
  world: [5, 11],
  family: [4, 10],
  career: [4, 10],
  home: [3, 7],
  joy: [5, 12],
  good: [4, 11],
}
// What each character can do once in every chapter.
// [name, icon, what it does, when: 'spin' (before you spin), 'vote' (on a decision) or 'talk' (after you disagree)]
export const powers = {
  swap: ['Change the subject', 'refresh-cw', 'Swap this situation for a completely different one.', 'vote'],
  peek: [
    'Sneak a look',
    'eye',
    'See what your partner picked before you answer. They’ll find out afterwards.',
    'vote',
  ],
  double: ['Go all in', 'zap', 'Whatever you two decide counts double. Good and bad.', 'vote'],
  haggle: ['Haggle', 'coins', 'Everything on this card costs half.', 'vote'],
  spark: ['Mend things', 'heart', 'Win back 15 bond, right now.', 'spin'],
  bonus: ['Call in a favour', 'banknote', 'Get an extra payday, right now.', 'spin'],
  step: ['Choose your path', 'signpost', 'Don’t spin. Pick exactly where you land.', 'spin'],
  truce: [
    'Call a truce',
    'handshake',
    'When you disagree, skip the fight. A coin picks one of your two answers.',
    'talk',
  ],
}
// [name, job, power, the dream they'd probably pick]
export const cast = [
  ['Kabir', 'Music producer', 'swap', 'joy'],
  ['Maya', 'Photographer', 'peek', 'world'],
  ['Arjun', 'Founder', 'double', 'career'],
  ['Zoya', 'Tattoo artist', 'peek', 'joy'],
  ['Dev', 'Developer', 'bonus', 'home'],
  ['Meera', 'Doctor', 'spark', 'good'],
  ['Kai', 'Surf coach', 'spark', 'world'],
  ['Tara', 'Baker', 'double', 'family'],
  ['Veer', 'Stunt coordinator', 'step', 'joy'],
  ['Noor', 'Illustrator', 'truce', 'good'],
  ['Sid', 'Architect', 'haggle', 'home'],
  ['Ira', 'Game designer', 'swap', 'career'],
  ['Neel', 'Wildlife guide', 'step', 'world'],
  ['Riya', 'Mediator', 'truce', 'family'],
  ['Adi', 'Financial planner', 'bonus', 'home'],
  ['Nila', 'Stylist', 'haggle', 'career'],
]
// Payday marks are painted on the road just before the middle stop and the last stop of each chapter.
// They are further apart than the longest spin, so nobody can cross two at once.
export const paydays = (stops) => [stops / 2, stops]
export const crosses = (stops, from, to) => paydays(stops).some((stop) => from < stop && to >= stop)
// What a pair brings home at every payday when the game starts, with the bills already paid
export const startPay = 32
// The same things cost more as you get older and expect nicer ones.
export const priced = (n, age) => Math.round(n * (0.9 + ((age - 21) / 44) * 1.1))
export const modes = {
  quick: {
    name: 'Quick life',
    time: 'About 15 min',
    spins: 'about 11 spins',
    stops: 8,
    talk: 60,
    chapters: [
      ['Figuring it out', 21, 32, 'First jobs, first flat, first real fight.'],
      ['Putting down roots', 33, 50, 'Everyone wants something from you now.'],
      ['Golden years', 51, 65, 'What you kept putting off can’t wait any more.'],
    ],
  },
  full: {
    name: 'Full life',
    time: 'About 40 min',
    spins: 'about 27 spins',
    stops: 12,
    talk: 60,
    chapters: [
      ['Figuring it out', 21, 25, 'First jobs, first flat, first real fight.'],
      ['Taking chances', 26, 30, 'The big questions start arriving.'],
      ['Putting down roots', 31, 40, 'Everyone wants something from you now.'],
      ['Second winds', 41, 55, 'Is this the life you wanted? You can still change it.'],
      ['Golden years', 56, 65, 'What you kept putting off can’t wait any more.'],
    ],
  },
}
// [name, icon, colour, what happens when you land here]
export const types = {
  start: ['Start', 'flag', '#ffe08b', 'Where this chapter begins.'],
  choice: ['Crossroads', 'signpost', '#ffab75', 'A big one. This will change your dreams.'],
  love: ['Us', 'heart', '#ff8398', 'The two of you, and whatever’s in the way.'],
  family: ['Family', 'baby', '#ffb9a3', 'Parents, children and everyone’s opinions.'],
  career: ['Work', 'briefcase-business', '#7ed3a6', 'Jobs, bosses and how far you’d go.'],
  money: ['Money', 'piggy-bank', '#c4dc72', 'Not enough, too much, or hidden in a drawer.'],
  friends: ['Friends', 'party-popper', '#f7a8dc', 'Good company and bad influences.'],
  health: ['Body and mind', 'heart-pulse', '#74dccb', 'What happens when you ignore it.'],
  ticket: ['Travel', 'plane', '#7fb8ff', 'Go somewhere, and the whole board changes.'],
  game: ['Mini game', 'gamepad-2', '#8edfff', 'A real game, head to head. The winner gets the last word.'],
  secret: ['Temptation', 'eye-off', '#c8a7ff', 'Only one of you sees this. Secrets can come out.'],
  chance: ['Plot twist', 'zap', '#ffda7b', 'Life happens. Nobody gets a say.'],
  end: ['Chapter end', 'star', '#ffe484', 'A decision that starts the next part of your life.'],
  // These can interrupt any stop
  sequel: [
    'What happened next',
    'clock-3',
    '#ffcf5e',
    'Something you chose earlier isn’t finished with you.',
  ],
  truth: ['The truth comes out', 'key-round', '#c8a7ff', 'A secret isn’t a secret any more.'],
  crisis: ['Breaking point', 'heart-crack', '#ff7d7d', 'Your bond has run out. This decides everything.'],
}
// Stops that both players decide together
export const shared = ['choice', 'love', 'family', 'career', 'money', 'friends', 'health', 'ticket']
export const solo = ['game', 'secret', 'chance']
// What your household can gain along the way: [label, icon]
export const household = {
  married: ['Married', 'gem'],
  kid: ['Child', 'baby'],
  pet: ['Pet', 'paw-print'],
  parents: ['Parents living with you', 'users-round'],
  home: ['Your own home', 'house'],
  business: ['Your own business', 'rocket'],
}
export const kids = [
  'Ruhi',
  'Aaru',
  'Mishti',
  'Kiaan',
  'Zuri',
  'Noori',
  'Ishaan',
  'Tuhin',
  'Anvi',
  'Kabeer',
  'Meher',
  'Veda',
]
export const pets = ['Biscuit', 'Momo', 'Chutney', 'Laddoo', 'Pickle', 'Idli', 'Captain', 'Jalebi']
// 'to' is a city number, or a region for a surprise that stays hidden until you commit.
export const regions = {
  india: cities.flatMap((c, i) => (c.country === 'India' ? [i] : [])),
  world: cities.flatMap((c, i) => (c.country === 'India' ? [] : [i])),
  any: cities.map((_, i) => i),
  beach: [1, 5, 18, 19, 21, 23],
  hills: [3, 10],
}
// Goes somewhere in a region. Nobody finds out where until you both commit.
const surprise = (region, text, cash, bond) => option([text, cash, bond, 'world+2 joy+1', { to: region }])
const move = (i, raise) => ({
  ...option([cities[i].work + ' · ' + cities[i].name, -cities[i].cost, 1, 'career+2 world+1 home-1']),
  income: cities[i].raise - raise,
  city: i,
  mode: 'move',
  raise: cities[i].raise,
})
const visit = (i, off = 0) => ({
  ...option([
    cities[i].visit + ' · ' + cities[i].name,
    -Math.round(cities[i].fare * (1 - off)),
    cities[i].country === 'India' ? 8 : 11,
    'world+2 joy+1',
  ]),
  city: i,
  mode: 'visit',
})
const stay = (home, text = 'Stay in ' + placeName(home), cash = 0, bond = 2) => ({
  ...option([text, cash, bond, 'home+1']),
  city: home,
  mode: 'stay',
})

// The star at the end of a chapter. pickCity(region) prefers places you haven't seen.
export function opportunity(home, raise, pickCity, roll) {
  const a = pickCity('job')
  if (roll < 0.4) {
    const b = pickCity('any')
    return scene(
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
    return scene(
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
    return scene(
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
  return scene(
    'The spinning globe',
    'A job is waiting in ' +
      placeName(a) +
      '. Or shut your eyes, spin the globe and go wherever your finger lands.',
    move(a, raise),
    surprise('any', 'Spin the globe', -30, 10),
    stay(home),
  )
}
// Departures stops can change the board in the middle of a chapter.
export function departure(home, raise, away, pickCity, roll) {
  const back = away ? stay(home, 'Head home to ' + placeName(home), 0, 3) : stay(home, 'Stay put', 0, 0)
  if (roll < 0.2) {
    const a = pickCity('any')
    return scene(
      'Two seats left',
      'The gate for ' +
        placeName(a) +
        ' closes in twenty minutes. The next desk is selling a ticket with no name on it.',
      visit(a),
      surprise('any', 'The mystery ticket', -18, 8),
      back,
    )
  }
  if (roll < 0.38) {
    const a = pickCity('india'),
      b = pickCity('world')
    return scene(
      'The departures board',
      'Two flights are boarding. One is ' + placeName(a) + ', the other is ' + placeName(b) + '.',
      visit(a, 0.2),
      visit(b, 0.2),
      back,
    )
  }
  if (roll < 0.54)
    return scene(
      'Pack for anything',
      'A travel agent slides two sealed envelopes across the counter. She won’t say what’s inside.',
      surprise('india', 'The thin envelope: somewhere in India', -12, 7),
      surprise('world', 'The thick envelope: somewhere far away', -42, 14),
      back,
    )
  if (roll < 0.7) {
    const a = pickCity('hills')
    return scene(
      'The night train',
      'It leaves in nine minutes. One half goes up to ' +
        placeName(a) +
        '. The other half goes down to the sea.',
      visit(a, 0.3),
      surprise('beach', 'Sit in the seaside half', -14, 8),
      back,
    )
  }
  if (roll < 0.85) {
    const a = pickCity('world')
    return scene(
      'Airline points',
      'You have a drawer full of airline points and they expire tonight. ' + placeName(a) + ' is half price.',
      visit(a, 0.5),
      option(['Swap them for cash', 26, -2, 'home+1 world-1']),
      back,
    )
  }
  const a = pickCity('job')
  return scene(
    'One-way offer',
    'The person beside you on the bench is hiring in ' + placeName(a) + '. They’re boarding now.',
    move(a, raise),
    visit(a),
    back,
  )
}
