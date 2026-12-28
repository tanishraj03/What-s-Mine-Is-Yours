// Every situation that isn't tied to one city. Money is in thousands of rupees.
//
// card(title, story, [option, option, option], rules)
// option: [text, cash, bond, dreams, extras]
//   dreams  how it moves your dreams: 'career+2 family-1'. Keys are in deck.js.
//           'me', 'you' and 'us' mean the dream of {who}, of {other}, and the one you share.
//   extras  pay (change to every payday), job, gives, loses, to + mode (travel),
//           then ('key' of a story in sequels that follows a few turns later; 'a|b' picks one),
//           risk [chance, [text, cash, bond, pay, dreams], [the same if it goes wrong]]
// rules
//   big: one of the main moments of a life, so it can turn up at any stop
//   age: [from, to], needs / not: something in your household, kid: [years, years] old
// Text can mention {who} (whose turn it is), {other}, {kid}, {pet}, {home}, {city}
// and the names of the dreams: {mine}, {yours}, {ours}.
const dreams = (text = '') =>
  Object.fromEntries([...text.matchAll(/([a-z]+)([+-]\d)/g)].map(([, key, n]) => [key, +n]))
export const option = ([text, cash = 0, bond = 0, goals = '', { risk, pay = 0, ...extra } = {}]) => {
  const side = ([text, cash = 0, bond = 0, pay = 0, goals = '']) => ({
    text,
    cash,
    bond,
    income: pay,
    goals: dreams(goals),
  })
  return {
    text,
    cash,
    bond,
    income: pay,
    goals: dreams(goals),
    ...extra,
    ...(risk ? { risk: { chance: risk[0], win: side(risk[1]), lose: side(risk[2]) } } : {}),
  }
}
export const card = (title, story, options, rules = {}) => ({
  title,
  story,
  options: options.map(option),
  ...rules,
})

export const events = {
  // Crossroads: the big ones. These move your dreams the most.
  choice: [
    card(
      'Whose dream first?',
      'There’s money and time for one of you to be brave this year. {who} wants “{mine}”. {other} wants “{yours}”.',
      [
        ['{who} goes first', -24, 1, 'me+3 you-1'],
        ['{other} goes first', -24, 1, 'you+3 me-1'],
        ['Neither. We do the one we share', -24, 7, 'us+3 me-1 you-1'],
      ],
    ),
    card(
      'A question at 2 am',
      '{other} can’t sleep. “If you could go back, would you still choose me? Or would you choose the dream?”',
      [
        ['“You. Every time”', 0, 14, 'me-1 us+1'],
        ['“Can’t I have both?”', 0, 3, 'me+1 us+1'],
        ['Say nothing for slightly too long', 0, -10, 'me+3'],
      ],
    ),
    card(
      'Move back in with your parents?',
      'It would save a fortune. You’d also have to explain where you’re going, every time, to someone in a dressing gown.',
      [
        ['Do it. Think of the savings', 60, -8, 'home+2 family+2 joy-2'],
        ['Never. We’d rather eat rice', -10, 6, 'joy+1 family-1'],
        ['Move in next door instead', -34, 2, 'family+2 home+1'],
      ],
      { age: [22, 40], not: ['parents', 'home'] },
    ),
    card(
      'Two careers, one city',
      '{who}’s big break is here. {other}’s is nine hours away by train. Somebody has to pack.',
      [
        ['{who} follows {other}', 10, -2, 'you+3 me-2'],
        ['{other} follows {who}', 10, -2, 'me+3 you-2'],
        ['Live apart, meet at weekends', -22, -9, 'me+2 you+2 us-1', { pay: 6 }],
      ],
      { age: [23, 56] },
    ),
    card(
      'The wrong name on the certificate',
      'A friend needs a “flatmate” on paper so their family won’t find out who they really live with.',
      [
        ['Sign it. Learn the story by heart', 0, 5, 'good+3 family-1'],
        ['Help them tell the truth instead', 0, 3, 'good+2 joy-1'],
        ['Stay out of it', 0, -4, 'good-2'],
      ],
    ),
    card(
      'The whistle',
      '{who} has found the file. The company knew the product was hurting people. The file is one click from a journalist.',
      [
        ['Send it', -34, 6, 'good+4 career-2', { pay: -6 }],
        ['Take it to the boss first', 24, -4, 'career+2 good-2'],
        ['Send it from the library, in a hat', 0, 3, 'good+2 joy+1'],
      ],
      { age: [23, 62] },
    ),
    card(
      'A year with no plan',
      'What if you both stopped? No work, no weddings, no answering the phone. One whole year.',
      [
        ['Stop. Both of us', -86, 13, 'joy+3 world+2 career-3'],
        ['Three months, then we’ll see', -36, 8, 'joy+2 career-1'],
        ['We’re not that kind of people', 24, -5, 'career+2 home+1 joy-2'],
      ],
    ),
    card(
      'The people next door had to run',
      'A family of four, one suitcase. They have nowhere to sleep. Your spare room has a treadmill in it.',
      [
        ['Stay as long as you need', -28, 5, 'good+3 family+2 home-1'],
        ['One month, then we help you find a place', -18, 4, 'good+2'],
        ['Give them money, not keys', -34, -2, 'good+1 home+1'],
      ],
    ),
    card(
      'Swap lives for a week',
      '{other} says you’d never survive a week of doing what {other} does all day. {who} has just laughed. Out loud.',
      [
        ['Prove it. Swap everything', 0, 10, 'joy+2 us+1'],
        ['Apologise immediately', 0, 5, 'us+1'],
        ['“How hard can it be?”', 0, -9, 'me+1'],
      ],
    ),
    card(
      'The five-year plan',
      'You find the list you made years ago. Half of it is crossed out. You don’t remember crossing it out.',
      [
        ['Bring back {who}’s half', -16, 1, 'me+2 you-1'],
        ['Bring back {other}’s half', -16, 1, 'you+2 me-1'],
        ['Burn it. Write a new one together', 0, 9, 'us+2'],
      ],
      { age: [28, 65] },
    ),

    card(
      'Only one of you',
      'Your savings would cover one year off work. One year, for one of you, to chase a dream properly.',
      [
        ['{who} takes the year', -35, -3, 'me+3 you-1', { then: 'year' }],
        ['{other} takes the year', -35, -3, 'you+3 me-1', { then: 'halves' }],
        ['Six months each', -52, 6, 'me+1 you+1', { then: 'halves' }],
      ],
      { age: [23, 58] },
    ),
    card(
      'The promise',
      'You both swore you’d never let the other one’s dream die. This month there’s only time for one.',
      [
        ['Put {who}’s dream first', -15, 2, 'me+2'],
        ['Put {other}’s dream first', -15, 2, 'you+2'],
        ['Work on the one you share', -15, 5, 'us+2'],
      ],
    ),
    card(
      '“Are you keeping score?”',
      '{who} finally says it out loud: “We always end up doing what you want.”',
      [
        ['Swap. {who} decides everything for a year', 0, 4, 'me+3 you-1'],
        ['Get out the calendar and split it fairly', 0, 6, 'me+1 you+1'],
        ['“I didn’t know you were counting”', 0, -11],
      ],
      { age: [24, 65] },
    ),
    card(
      'One-way ticket',
      'You could both build a new life abroad. Your parents would find out over breakfast.',
      [
        [
          'Pack. Tell them at the airport',
          -55,
          3,
          'world+3 career+1 family-3',
          { to: 'world', mode: 'move' },
        ],
        ['Go for a year, then see', -35, 5, 'world+2 family-1', { to: 'world' }],
        ['Stay near them', 0, 2, 'family+2 home+1 world-1'],
      ],
      { age: [22, 46] },
    ),
    card(
      'Your sister’s little girl',
      'Your sister can’t look after her daughter for a while. It could be a month. It could be ten years.',
      [
        ['Take her in', -20, 6, 'family+3 good+2 career-2 joy-1', { pay: -8, then: 'niece' }],
        ['Pay for help so she can stay at home', -48, 2, 'family+1'],
        ['Say you can’t', 0, -7, 'family-2 career+1'],
      ],
      { age: [25, 55] },
    ),
    card(
      'Nobody saw',
      'You reversed into a parked scooter. It’s badly bent. The street is empty.',
      [
        ['Leave a note with your number', -22, 4, 'good+2'],
        ['Drive away', 0, -5, 'good-3', { then: 'scooter' }],
        ['Wait there until the owner comes', -30, 7, 'good+3 career-1'],
      ],
      { age: [23, 65] },
    ),
    card(
      'Eleven days',
      'You worked it out. You haven’t eaten a meal together in eleven days.',
      [
        ['One of you goes part-time', 0, 13, 'family+1 joy+1 career-2', { pay: -10 }],
        ['Put dinner in the calendar, like a meeting', 0, 4],
        ['“It’s just a busy phase”', 34, -12, 'career+2'],
      ],
      { age: [28, 58] },
    ),
    card(
      'Mrs Rao next door',
      'She’s 84, she broke her hip and she has nobody. The hospital wrote down your number.',
      [
        ['Bring her home with you', -14, 3, 'good+3 joy-1', { then: 'rao' }],
        ['Set up a visiting rota for the building', 0, 5, 'good+2', { then: 'rao' }],
        ['Tell the hospital it’s a mistake', 0, -8, 'good-3 career+1'],
      ],
    ),
    card(
      'The bulldozer is early',
      'They’re cutting down the old trees on your street. Someone has brought chains. And snacks.',
      [
        [
          'Chain yourselves to a tree',
          0,
          6,
          'good+2',
          {
            risk: [
              0.55,
              ['The trees are still standing', 0, 8, 0, 'good+2'],
              ['A night in a cell and a fine', -35, 0],
            ],
          },
        ],
        ['Sign the petition and go to work', 0, 0, 'good+1'],
        ['Honestly? We could use the parking', 0, -4, 'good-2 home+1'],
      ],
    ),
    card(
      'Sell everything',
      '{who} has been watching videos about people who quit it all and moved to the hills.',
      [
        [
          'Do it. Sell the sofa',
          45,
          6,
          'joy+3 career-3 home-1',
          { to: 'hills', mode: 'move', then: 'hills' },
        ],
        ['Try it for two weeks', -24, 9, 'joy+1 world+1', { to: 'hills' }],
        ['Hide {who}’s phone', 0, -4, 'career+1 home+1'],
      ],
      { age: [27, 60] },
    ),
    card(
      'Vote for {who}',
      'The neighbourhood wants {who} to stand for election. The other candidate has already started a rumour about {other}.',
      [
        [
          'Stand, and fight clean',
          -20,
          2,
          'good+1',
          {
            risk: [
              0.45,
              ['Elected by nine votes', 0, 6, 10, 'career+2 good+2'],
              ['You lost to a retired magician', 0, -2],
            ],
          },
        ],
        [
          'Stand, and fight dirty',
          -10,
          -6,
          'good-3',
          {
            risk: [
              0.7,
              ['You won. You can’t look at each other', 0, -4, 16, 'career+3'],
              ['You lost, and deserved to', 0, -8],
            ],
          },
        ],
        ['Stay out of it', 0, 4, 'family+1'],
      ],
      { age: [30, 65] },
    ),
    card(
      'A letter from yourselves',
      'You find the note you wrote at 21. Three dreams, in terrible handwriting. One of them is underlined twice.',
      [
        ['It’s {who}’s: “{mine}”', -28, 5, 'me+3'],
        ['It’s {other}’s: “{yours}”', -28, 5, 'you+3'],
        ['It’s the one you share: “{ours}”', -28, 5, 'us+3'],
      ],
      { age: [38, 65] },
    ),
    card(
      'Not much time left for one of these',
      'You’re not old. But you can hear old clearing its throat. What gets the time you have?',
      [
        ['{who}’s dream. No more waiting', -40, 3, 'me+3 you-1'],
        ['{other}’s dream. You’ve earned it', -40, 3, 'you+3 me-1'],
        ['Each other', 0, 16, 'me-1 you-1'],
      ],
      { age: [50, 65] },
    ),
    card(
      'The camera crew',
      'A streaming show wants a “real couple”. They film everything. They keep what they like.',
      [
        ['Sign it. We’ve got nothing to hide', 95, -14, 'career+2 family-1 joy+1', { then: 'show' }],
        ['One episode, and you see it first', 30, -2, 'joy+1'],
        ['Our mess is private', 0, 6, 'family+1'],
      ],
      { age: [22, 60] },
    ),
    card(
      'The last flat with a terrace',
      'You found your perfect home. An old couple is being pushed out so it can be sold.',
      [
        ['Take it. Someone will', -110, -5, 'home+3 good-3', { gives: 'home' }],
        ['Help them fight to stay', -12, 7, 'good+3 home-1'],
        ['Walk away and keep looking', 0, 2, 'good+1'],
      ],
      { age: [25, 60], not: 'home' },
    ),
  ],
  career: [
    card(
      'The unpaid internship',
      'Six months, no money, a famous name on the door. “You’ll be paid in experience,” they say, from a boat.',
      [
        ['Take it', -26, -3, 'career+3 home-1'],
        [
          'Ask to be paid, out loud',
          0,
          4,
          'good+1',
          { risk: [0.4, ['They blinked first', 24, 3, 6, 'career+2'], ['“How refreshing. No.”', 0, 0, 0]] },
        ],
        ['Post the advert online', 0, 5, 'good+2 career-1'],
      ],
      { age: [21, 28] },
    ),
    card(
      'Your first terrible job',
      '{who} wears a chicken suit outside a shop. {other} has just walked past with friends.',
      [
        ['Wave with both wings', 10, 9, 'joy+2'],
        ['Quit in the suit. Keep the suit', -10, 5, 'joy+2 career-1', { pay: -3 }],
        ['Get promoted to head chicken', 14, 1, 'career+2'],
      ],
      { age: [21, 27] },
    ),
    card(
      'They want your name on it',
      'A builder will put your name on a tower. The tower would go where the lake is.',
      [
        ['Take the tower', 95, -5, 'career+3 good-3'],
        ['Save the lake', -20, 7, 'good+3'],
        ['Take the money, then save the lake', 45, -2, 'career+1 good+1 joy+1'],
      ],
      { age: [48, 65] },
    ),
    card(
      'The bigger chair',
      'You could stop now. The office has offered {who} one more year, a bigger chair and no real work.',
      [
        ['One more year', 62, -7, 'career+2 joy-1'],
        ['Hand over the keys', 0, 9, 'joy+2 family+1'],
        ['Give the job to the youngest person there', 0, 6, 'good+3'],
      ],
      { age: [55, 65] },
    ),
    card(
      'The leaving speech',
      'Thirty years in one building. {who} has a microphone, a cake and nothing left to lose.',
      [
        ['Tell the truth about everybody', 0, 7, 'joy+3 career-1'],
        ['Thank the cleaner, by name', 0, 9, 'good+2'],
        ['Announce your new company', -44, 3, 'career+3', { gives: 'business', pay: 8 }],
      ],
      { age: [52, 65] },
    ),
    card(
      'Someone wants to learn',
      'A nervous twenty-year-old asks {who} to teach them everything. They’ve brought a notebook. And biscuits.',
      [
        ['Teach them everything', 0, 5, 'good+2 career+1'],
        ['Teach them the wrong thing, for fun', 0, 3, 'joy+2 good-1'],
        ['Hire them on the spot', -14, 2, 'career+2 good+1', { pay: 4 }],
      ],
      { age: [44, 65] },
    ),

    card(
      'Two dream jobs, two cities',
      '{who} got the job of a lifetime. So did {other}. They’re 1,400 km apart.',
      [
        ['Follow {who}’s job', 0, -5, 'career+2 me+1 you-1', { pay: 14 }],
        ['Follow {other}’s job', 0, -5, 'career+2 you+1 me-1', { pay: 14 }],
        ['Take both and live apart', 60, -14, 'career+3 family-1', { pay: 10, then: 'distance' }],
      ],
      { age: [23, 48] },
    ),
    card(
      'A small thank-you',
      'The contract is {who}’s. The man just needs “a small thank-you” in an envelope first.',
      [
        ['Hand over the envelope', -18, -4, 'career+2 good-3', { pay: 16, then: 'bribe' }],
        ['Say no and lose the contract', 0, 5, 'good+2 career-1'],
        ['Record him and report it', 0, 2, 'good+3 career-1', { then: 'hero' }],
      ],
      { age: [23, 60] },
    ),
    card(
      'It’s on the same spreadsheet',
      '{who} finds out the company is poisoning the river. {who}’s bonus is two columns to the right.',
      [
        ['Go to the newspapers', 0, 6, 'good+4 career-2', { pay: -12, then: 'whistle' }],
        ['Take the bonus and say nothing', 70, -9, 'good-4 career+1', { then: 'river' }],
        ['Quit without saying why', 0, 1, 'good+1 career-1', { pay: -8 }],
      ],
      { age: [24, 60] },
    ),
    card(
      'The corner office',
      '{who} has been offered the top job. The last person who had it is divorced. Twice.',
      [
        ['Take it', 20, -13, 'career+3 family-2', { pay: 26, job: 'Boss', then: 'missed' }],
        ['Offer to share the job', 0, -2, 'career+1', { pay: 10 }],
        ['Turn it down and don’t regret it. Much', 0, 8, 'family+1 joy+1 career-1'],
      ],
      { age: [29, 58] },
    ),
    card(
      'Flour on the laptop',
      '{who} wants to leave a safe job and become a chef. {other} has already made a spreadsheet titled “No”.',
      [
        [
          'Burn the spreadsheet. Quit',
          -55,
          6,
          'career+2 joy+2 home-1',
          { pay: -6, job: 'Chef', then: 'chef' },
        ],
        ['Weekend pop-ups first', -16, 1, 'career+1 joy+1', { pay: 4 }],
        ['The spreadsheet wins', 0, -8, 'home+1 career-1'],
      ],
      { age: [22, 55] },
    ),
    card(
      'What {other} earns',
      '{who} just saw {other}’s payslip. It’s double. {other} never mentioned it.',
      [
        ['Put everything in one pot', 0, 7, 'home+2'],
        ['Split the bills by who earns what', 0, 3, 'home+1 career+1'],
        ['“Why did you hide it?”', 0, -8, 'career+2', { pay: 6 }],
      ],
      { age: [22, 50] },
    ),
    card(
      'A cardboard box',
      '{who} was fired on Monday. It’s Thursday. {who} has been sitting in the park in office clothes.',
      [
        ['Take the first job going', 15, -2, 'career-1', { pay: -6 }],
        [
          'Start something of our own',
          -40,
          2,
          'career+2',
          {
            gives: 'business',
            risk: [
              0.6,
              ['Clients came quickly', 20, 5, 16, 'career+1'],
              ['A slow, frightening year', -20, -7, 0],
            ],
            then: 'cafe',
          },
        ],
        ['Hold hands and do nothing for a month', -25, 12, 'joy+2 career-1'],
      ],
      { age: [23, 58], not: 'business' },
    ),
    card(
      'Best friend or best candidate?',
      '{who} is hiring. {who}’s best friend needs the job badly. A stranger is much better at it.',
      [
        ['Hire the friend', 0, 1, 'joy+2 career-1', { then: 'hire' }],
        ['Hire the stranger', 0, 1, 'career+2 joy-2', { pay: 6 }],
        ['Let someone else decide', 0, -2],
      ],
      { age: [26, 60] },
    ),
    card(
      'Train the machine',
      'Software can now do {who}’s job. They’ve asked {who} to teach it how.',
      [
        ['Teach it, take the payout', 70, -2, 'career-1', { pay: -14, then: 'boss' }],
        [
          'Refuse, and get everyone else to',
          0,
          4,
          'good+2',
          { risk: [0.5, ['They backed down', 0, 4, 8, 'career+1'], ['They didn’t', 0, -4, -12]] },
        ],
        ['Learn something it can’t do', -38, 3, 'career+2', { pay: 6, job: 'Therapist' }],
      ],
      { age: [25, 60] },
    ),
    card(
      'Two million views',
      'A clip of {who} shouting at a waiter is everywhere. It was a bad day. Nobody knows that.',
      [
        ['Find the waiter and say sorry', -6, 5, 'good+2'],
        [
          'Say the video was edited',
          0,
          -6,
          'good-2',
          { risk: [0.4, ['People moved on', 0, 0], ['The full video came out', -30, -6, -6]] },
        ],
        ['Sell T-shirts of it', 55, -5, 'joy+1 good-2 career+1'],
      ],
      { age: [21, 60] },
    ),
    card(
      '“My idea, actually”',
      'A colleague just presented {who}’s idea as their own. The boss clapped.',
      [
        [
          'Say so, right there',
          0,
          2,
          '',
          {
            risk: [
              0.55,
              ['Credit, and a promotion', 0, 4, 14, 'career+2'],
              ['A horrible silence', 0, -4, 0, 'career-1'],
            ],
          },
        ],
        ['Swallow it', 0, -5, 'career-1 family+1'],
        ['Walk out, dramatically', 0, 7, 'joy+2 career-1', { pay: -10 }],
      ],
      { age: [21, 58] },
    ),
    card(
      'All or nothing',
      'A friend’s start-up wants {who}. Tiny salary, huge dream. They also want your savings.',
      [
        [
          'Join, and invest the savings',
          -45,
          0,
          'career+2 home-1',
          {
            job: 'Start-up founder',
            risk: [
              0.42,
              ['It got bought. You’re rich-ish', 190, 8, 0, 'career+2'],
              ['It folded in a year', 0, -9, -6],
            ],
          },
        ],
        ['Join, but keep the savings', 0, -1, 'career+1', { pay: -4 }],
        ['Wish them luck', 0, 2, 'home+1'],
      ],
      { age: [21, 50] },
    ),
    card(
      'Room 12B needs a teacher',
      'The school down the road is desperate. {who} would be brilliant at it. The pay would not.',
      [
        ['Become a teacher', 0, 8, 'good+3 career-1', { pay: -8, job: 'Teacher', then: 'pupil' }],
        ['Teach one evening a week', 0, 2, 'good+1', { then: 'pupil' }],
        ['We need the money', 0, -3, 'career+1 good-1', { pay: 4 }],
      ],
      { age: [24, 60] },
    ),
    card(
      'Business partners?',
      'You could open a place together. Same bed, same office, same arguments.',
      [
        ['Do it', -75, 2, 'career+3 joy+1', { gives: 'business', pay: 18, then: 'office' }],
        ['One runs it, one keeps a salary', -45, 3, 'career+2', { gives: 'business', pay: 10, then: 'cafe' }],
        ['We’d kill each other', 0, 3, 'family+1'],
      ],
      { age: [24, 60], not: 'business' },
    ),
    card(
      'Good morning, night shift',
      'Double pay for nights. You’d pass each other in the hallway, one in pyjamas.',
      [
        ['Take it for a year', 40, -13, 'career+2 family-1', { pay: 8 }],
        ['Every other week', 14, -4, 'career+1'],
        ['Money isn’t worth it', 0, 6, 'joy+1 family+1'],
      ],
      { age: [21, 50] },
    ),
    card(
      'Your new boss is 26',
      'He says “let’s circle back”. He was born the year {who} started working.',
      [
        ['Learn from him', 0, 3, 'career+2', { pay: 6 }],
        [
          'Go for his job',
          0,
          -3,
          '',
          { risk: [0.4, ['It’s yours', 0, 5, 20, 'career+3'], ['He knows now', 0, -4, -6]] },
        ],
        ['Leave early and never look back', 75, 6, 'joy+3 career-2', { pay: -18 }],
      ],
      { age: [42, 62] },
    ),
    card(
      'The offer has a lot of zeros',
      'A giant company wants to buy your business. They’ll fire everyone who works for you.',
      [
        ['Sell', 190, -6, 'career+1 good-3', { pay: -16, loses: 'business' }],
        ['Sell half and protect the jobs', 80, 1, 'good+1', { pay: -6 }],
        ['Not for sale', 0, 7, 'career+2 good+1'],
      ],
      { needs: 'business', age: [28, 65] },
    ),
    card(
      'The missing money',
      'Your oldest employee has been stealing from you. Her son is very ill.',
      [
        ['Pay the hospital bill yourselves', -46, 7, 'good+4', { then: 'sale' }],
        ['Let her go, quietly', 0, -3, 'good-1 career+1'],
        ['Call the police', 20, -9, 'good-3 career+1'],
      ],
      { needs: 'business' },
    ),
    card(
      'One more year?',
      '{who} could retire now. {who} also has no idea who {who} is without work.',
      [
        ['Retire tomorrow', 90, 6, 'joy+3 career-1', { pay: -20 }],
        ['Two days a week, helping beginners', 20, 5, 'good+2 career+1', { pay: -8 }],
        ['Work until they carry me out', 0, -8, 'career+3 joy-1', { pay: 10 }],
      ],
      { age: [54, 65] },
    ),
  ],
  family: [
    card(
      'Nine days late',
      'You weren’t trying. {who} has bought a test, and a chocolate bar, and is sitting on the edge of the bath.',
      [
        ['Whatever it says, we’re keeping it', 0, 9, 'family+3 career-1', { then: 'birth', gives: 'trying' }],
        ['Not now. We decide it together, quietly', 0, 3, 'career+2 family-2'],
        ['“We are NOT ready.” Leave the room', 0, -13, 'joy+1 family-2'],
      ],
      { big: 2, age: [23, 40], not: ['kid', 'trying'] },
    ),
    card(
      'The family group chat',
      'Forty-three relatives. Someone’s uncle has just shared something hateful. Everyone’s waiting to see who speaks.',
      [
        ['Call it out, politely, with sources', 0, 3, 'good+2 family-1'],
        ['Leave the group', 0, 5, 'joy+1 family-2'],
        ['Send a flower and say good morning', 0, -3, 'family+1 good-1'],
      ],
    ),
    card(
      'Your brother needs a kidney',
      'You’re a match. He hasn’t asked. He just mentioned it, twice, and then talked about the weather.',
      [
        ['Yes. Before he finishes the sentence', -20, 6, 'family+3 good+2 career-1'],
        ['Talk to three doctors first', -10, 2, 'family+1'],
        ['No. And tell him to his face', 0, -6, 'family-3'],
      ],
      { age: [24, 62] },
    ),
    card(
      'Mum has a boyfriend',
      'He’s called Raymond. He wears leather sandals. She’s happier than she’s been in ten years.',
      [
        ['Invite Raymond to everything', -10, 7, 'family+2 joy+1'],
        ['Ask him what his intentions are', 0, 1, 'family+1'],
        ['Tell her it’s too soon', 0, -6, 'family-2'],
      ],
      { age: [28, 60] },
    ),
    card(
      'They don’t approve of {other}',
      'Wrong caste, wrong job, wrong shoes. {who}’s parents have made a list. It was laminated.',
      [
        ['Choose {other}. Loudly', 0, 14, 'family-2 us+1'],
        ['Win them over, one dinner at a time', -18, 2, 'family+2'],
        ['Stop bringing it up', 0, -10, 'family+1'],
      ],
      { age: [21, 40] },
    ),
    card(
      'Grandma’s last wish',
      'She wants to see the sea. She’s 88, the doctor says no, and she has already packed.',
      [
        ['Break her out of hospital', -28, 11, 'family+3 joy+2 world+1'],
        ['Bring the sea to her. Sand, fan, everything', -10, 8, 'family+2 good+1'],
        ['Listen to the doctor', 0, -3, 'home+1'],
      ],
      { age: [21, 50] },
    ),

    card(
      'The first question',
      '{who}’s parents have one question about {other}. It isn’t “Are you happy?”. It’s about family background.',
      [
        ['“It doesn’t matter, and I mean it”', 0, 10, 'good+2 family-2', { then: 'cold' }],
        ['Bring {other} to lunch and let them see', -10, 4, 'family+1'],
        ['Tell them what they want to hear', 0, -9, 'family+2 good-1', { then: 'lie' }],
      ],
      { age: [21, 30] },
    ),
    card(
      'So… any news?',
      'Three aunties asked about children this week. One of them has already knitted a hat.',
      [
        ['Let’s try for a baby', 0, 7, 'family+2', { then: 'lines|lines|month', gives: 'trying' }],
        ['Let’s adopt', -28, 8, 'family+2 good+2', { then: 'adopt', gives: 'trying' }],
        ['Not for us. Return the hat', 0, 4, 'joy+2 career+1 family-2'],
      ],
      { big: 2, age: [24, 42], not: ['kid', 'trying'] },
    ),
    card(
      'It’s 3 am again',
      '{kid} is awake. The neighbours are awake. One of you is pretending to be asleep.',
      [
        ['Ask your mother to move in', -4, 1, 'family+2 joy-1', { gives: 'parents' }],
        ['Pay for a night nurse', -38, 7, 'joy+1'],
        ['Take turns and fall apart', 0, -8, 'family+2'],
      ],
      { big: true, needs: 'kid', kid: [0, 2] },
    ),
    card(
      'Who goes back to work?',
      'Childcare costs more than one of you earns. Somebody’s career has to wait.',
      [
        ['{who} stays home', 0, -3, 'family+3 career-2', { pay: -12, then: 'resent' }],
        ['{other} stays home', 0, -3, 'family+3 career-2', { pay: -12, then: 'resent' }],
        ['Nobody. Pay for it', -52, 1, 'career+2 family-1'],
      ],
      { big: true, needs: 'kid', kid: [0, 4] },
    ),
    card(
      'The school on the hill',
      'It has a swimming pool and a waiting list. {kid} would be the only one arriving by scooter.',
      [
        ['Pay whatever it costs', -78, 1, 'family+2 home-1'],
        ['The school down the road, with everyone else', -6, 5, 'family+1 good+2'],
        ['Teach {kid} ourselves', 0, 3, 'family+3 career-2', { pay: -8 }],
      ],
      { needs: 'kid', kid: [3, 8] },
    ),
    card(
      '{kid} hit someone',
      'The school called. The other child needed stitches. {kid} says he deserved it.',
      [
        ['Make {kid} apologise at their front door', 0, 5, 'good+2 family+1'],
        ['Take {kid}’s side', 0, 1, 'family+2 good-2'],
        ['“This is because you’re never home”', 0, -13, 'career-1'],
      ],
      { needs: 'kid', kid: [6, 15] },
    ),
    card(
      '{kid} left the phone unlocked',
      '{kid} hasn’t spoken at dinner in two weeks. The phone is right there. It keeps buzzing.',
      [
        ['Read the messages', 0, -4, 'family-1', { then: 'diary' }],
        ['Knock, sit down, wait', 0, 7, 'family+2'],
        ['It’s a phase', 0, -3, 'career+1 family-1'],
      ],
      { needs: 'kid', kid: [12, 18] },
    ),
    card(
      '{kid} is bringing someone home',
      'It isn’t who your parents imagined. {kid} is watching both of your faces very carefully.',
      [
        ['Hug them both', 0, 12, 'family+2 good+2'],
        ['“Just don’t tell your grandparents”', 0, -8, 'family-2'],
        ['Cook far too much food', -10, 8, 'family+2'],
      ],
      { big: true, needs: 'kid', kid: [17, 32] },
    ),
    card(
      '{kid} is quitting college',
      'For a band. The band has one song. You’ve heard it. It’s fine.',
      [
        [
          'Buy the band a van',
          -40,
          4,
          'family+1 joy+1',
          {
            risk: [
              0.45,
              ['The second song was better', 75, 10, 0, 'family+2'],
              ['The van caught fire', -10, -4],
            ],
          },
        ],
        ['Finish your degree first', 0, -6, 'family-1 career+1'],
        ['Stand in the front row at every gig', -8, 9, 'family+2 joy+1'],
      ],
      { needs: 'kid', kid: [17, 25] },
    ),
    card(
      '{kid} is getting married',
      'There’s a spreadsheet. It has tabs. One tab is called “People we can’t not invite”.',
      [
        ['All 600 people', -120, 10, 'family+3 joy+1'],
        ['Forty people in a garden', -34, 9, 'family+2'],
        ['Give them the money instead', -70, 3, 'family+1 home+1'],
      ],
      { big: true, needs: 'kid', kid: [23, 50] },
    ),
    card(
      'The quiet house',
      '{kid} moved out this morning. You can hear the fridge. You look at each other. Now what?',
      [
        ['Leave the country for a month', -48, 14, 'world+2 joy+1', { to: 'world' }],
        ['Turn the bedroom into a studio', -30, 5, 'joy+2 family-1'],
        ['Keep the room exactly as it was', 0, -2, 'family+2'],
      ],
      { big: true, needs: 'kid', kid: [18, 32] },
    ),
    card(
      'Everyone wants a sibling',
      '{kid} asked for a baby brother or a dog. In that order. By Friday.',
      [
        ['Another baby', -35, 5, 'family+3 career-1 joy-1', { pay: -8 }],
        ['A dog', -14, 8, 'family+1 joy+1', { gives: 'pet', pay: -2 }],
        ['One is plenty', 0, 2, 'career+1 family-1'],
      ],
      { needs: 'kid', kid: [2, 8] },
    ),
    card(
      'Room for two more',
      'Your parents can’t manage the stairs any more. They haven’t asked. They’ve mentioned it nine times.',
      [
        ['They move in with us', -10, -3, 'family+3 joy-1', { gives: 'parents', pay: -4 }],
        ['A good care home', -54, -3, 'family-2 career+1'],
        ['Rent them a place downstairs', -44, 5, 'family+2', { pay: -4 }],
      ],
      { age: [32, 62], not: 'parents' },
    ),
    card(
      'She washed them again',
      '{who}’s mother re-washed the dishes {other} had just washed. Loudly.',
      [
        ['Back {other}', 0, 10, 'family-1'],
        ['Back your mother', 0, -13, 'family+2'],
        ['Build a second kitchen', -62, 6, 'home+2 family+1'],
      ],
      { needs: 'parents' },
    ),
    card(
      'Whose house this year?',
      'Both families have cooked. Both families are “not upset”. You can only be at one table.',
      [
        ['{who}’s family', -8, -3, 'family+1'],
        ['{other}’s family', -8, -3, 'family+1'],
        ['Neither. Book a flight', -34, 11, 'world+2 family-2', { to: 'any' }],
      ],
    ),
    card(
      'Don’t tell anyone',
      'Your brother needs ₹50,000 by tomorrow. He won’t say why. He’s never asked before.',
      [
        [
          'Send it, no questions',
          -48,
          1,
          'family+2',
          { risk: [0.55, ['He paid you back, and cried', 60, 7, 0], ['You never saw it again', 0, -5, 0]] },
        ],
        ['Only if he tells you why', 0, 2, 'family+1'],
        ['Tell your parents', 0, -5, 'family-2'],
      ],
    ),
    card(
      'Only one name in the will',
      'Grandma left her house to {who}. Just {who}. The cousins found out on the family group chat.',
      [
        ['Keep the house', 0, -3, 'home+4 family-3', { gives: 'home' }],
        ['Sell it and share the money', 62, 6, 'family+2'],
        ['Turn it into a free school', -14, 8, 'good+4'],
      ],
      { age: [32, 65] },
    ),
    card(
      'He called you by his brother’s name',
      'It’s the third time this week. Dad laughed it off. You didn’t.',
      [
        ['Look after him at home', 0, 1, 'family+3 good+1 career-2', { pay: -10 }],
        ['Hire a full-time nurse', -72, 3, 'family+1'],
        ['He’s just tired', 0, -7, 'family-2', { then: 'father' }],
      ],
      { age: [42, 65] },
    ),
    card(
      'Five days a week, forever',
      '{kid} has a baby and a favour to ask. You raised one already. You have the back pain to prove it.',
      [
        ['Yes. All five days', 0, 5, 'family+3 joy-2 world-1'],
        ['Tuesdays. Only Tuesdays', 0, 6, 'family+1 joy+1'],
        ['“We’ve done our shift”', 0, -2, 'joy+3 family-2'],
      ],
      { needs: 'kid', kid: [26, 50] },
    ),
    card(
      'Bring your lead',
      'The shelter has a very old, very polite dog. Nobody has ever come back for a second look.',
      [
        ['Take him home', -14, 12, 'family+1 good+2', { gives: 'pet', pay: -4 }],
        ['Walk him on Sundays', 0, 4, 'good+1'],
        ['We can’t even keep plants alive', 0, 1, 'career+1'],
      ],
      { not: 'pet' },
    ),
    card(
      '{pet} is very ill',
      'There’s an operation. It costs more than your holiday. {pet} is looking at you.',
      [
        ['Pay for it', -58, 8, 'family+2 good+1 world-1'],
        ['Take {pet} home and say goodbye properly', -6, 6, 'family+1', { loses: 'pet' }],
        [
          'Ask strangers online for help',
          -14,
          0,
          '',
          {
            risk: [
              0.6,
              ['They paid for all of it', 10, 8, 0, 'good+1'],
              ['Four people sent emojis', -44, -2, 0],
            ],
          },
        ],
      ],
      { needs: 'pet' },
    ),
  ],
  money: [
    card(
      'One pot or two?',
      'You’re opening a bank account. The woman at the desk asks: joint or separate? Neither of you answers.',
      [
        ['Joint. All of it', 0, 6, 'home+2', { then: 'statement' }],
        ['Separate. We’re adults', 0, -4, 'career+1 joy+1'],
        ['One for bills, two for fun', 0, 3, 'home+1'],
      ],
      { age: [21, 32] },
    ),
    card(
      'The letter in the drawer',
      '{who} owes ₹90,000 and never said. {other} just found the letter.',
      [
        ['Pay it off together', -64, 6, 'home+1'],
        ['{who} made it, {who} fixes it', 0, -10, 'career+1', { pay: -10 }],
        ['Borrow it from {other}’s parents', -8, -4, 'family-1', { then: 'loan' }],
      ],
      { age: [22, 55] },
    ),
    card(
      'A bike-shaped surprise',
      '{other} bought a ₹70,000 motorbike. {who} found out from the neighbours.',
      [
        ['It goes back', 0, -7, 'home+1 joy-1'],
        ['It stays, and {other} cooks for a year', -48, 3, 'joy+2'],
        ['Fair’s fair. {who} buys something too', -92, 9, 'joy+3 home-1'],
      ],
      { age: [22, 60] },
    ),
    card(
      'Just in case',
      '{who}’s uncle is a lawyer. At dinner he slides a paper across the table: who gets what if you split up.',
      [
        ['Sign it. It’s sensible', 0, -8, 'home+2 career+1'],
        ['Tear it up', 0, 8, 'family+1 joy+1'],
        ['Read it together, with wine', -5, 4, 'home+1'],
      ],
      { age: [23, 40] },
    ),
    card(
      'The dog coin',
      'Your cousin tripled his money on a coin with a dog on it. He’s wearing sunglasses indoors.',
      [
        [
          'Put in the savings',
          -50,
          0,
          '',
          { risk: [0.35, ['To the moon', 190, 4, 0, 'home+2'], ['To the floor', 0, -9, 0]] },
        ],
        [
          'Put in a little',
          -12,
          0,
          '',
          { risk: [0.35, ['You should have put in more', 45, 1, 0], ['Lunch money, gone', 0, 0, 0]] },
        ],
        ['Buy something boring that grows', -30, 1, 'home+1', { pay: 6 }],
      ],
    ),
    card(
      'A thick envelope on the bus',
      'It’s full of cash. There’s a name on it, and a hospital appointment.',
      [
        ['Take it to the hospital', 0, 8, 'good+3', { then: 'wallet' }],
        ['Hand it to the driver', 0, 0, 'good+1'],
        ['It’s a sign. Keep it', 65, -8, 'good-4', { then: 'guilt' }],
      ],
    ),
    card(
      '“Everyone does it”',
      'Your accountant winks a lot. He says you could pay half the tax if you “forget” a few things.',
      [
        ['Forget a few things', 70, -3, 'good-3', { then: 'tax' }],
        ['Pay all of it', -30, 3, 'good+2'],
        ['Find an accountant who doesn’t wink', -14, 2, 'good+1 home+1'],
      ],
      { age: [24, 62] },
    ),
    card('Holiday money', 'You saved for two years for this trip. Last night a flood hit the next state.', [
      ['Send all of it', -60, 9, 'good+4 world-1'],
      ['Send half, go somewhere smaller', -46, 6, 'good+2 world+1', { to: 'india' }],
      ['We’ve earned this holiday', -60, 8, 'world+2 joy+1 good-1', { to: 'beach' }],
    ]),
    card(
      'Four walls',
      'A small flat is for sale. The bank says yes. The next twenty years say gulp.',
      [
        ['Buy it', -125, 9, 'home+4 world-1', { gives: 'home', pay: 8 }],
        ['Keep renting and keep our freedom', 0, 2, 'world+1 joy+1'],
        ['Ask both families to chip in', -70, -7, 'home+3 family-1', { gives: 'home', then: 'loan' }],
      ],
      { big: true, age: [24, 55], not: 'home' },
    ),
    card(
      'A farmhouse with a mango tree',
      'It’s cheap, it’s beautiful and it’s two hours from anyone you know.',
      [
        ['Buy it', -115, 10, 'home+4 joy+1 career-1', { gives: 'home' }],
        ['Rent it for one summer', -26, 9, 'joy+2'],
        ['Who would we argue with out there?', 0, 2, 'career+1'],
      ],
      { age: [35, 65], not: 'home' },
    ),
    card(
      'The tenant downstairs',
      'He lost his job. He has a baby. He’s two months behind and he won’t look at you on the stairs.',
      [
        ['Forget the rent for now', -22, 5, 'good+3'],
        ['Half rent until he’s back on his feet', 0, 3, 'good+2', { pay: -3 }],
        ['Ask him to leave', 34, -8, 'good-3 home+1'],
      ],
      { needs: 'home' },
    ),
    card(
      'There’s a waterfall in the hallway',
      'It wasn’t there this morning. {who} says {who} can fix it. {who} has watched a video.',
      [
        ['Call a real plumber', -55, 2, 'home+1'],
        [
          'Let {who} try',
          -8,
          0,
          '',
          {
            risk: [
              0.45,
              ['It worked! Unbearable for a week', 0, 9, 0, 'home+2'],
              ['Now it’s two waterfalls', -80, -6, 0],
            ],
          },
        ],
        ['Buckets. Many buckets', -4, -6, 'home-1'],
      ],
      { needs: 'home' },
    ),
    card(
      'Ten tickets',
      'Everyone at work is buying lottery tickets. Last year Prakash won. He is unbearable.',
      [
        [
          'Buy ten',
          -12,
          0,
          '',
          { risk: [0.15, ['YOU WON', 220, 10, 0, 'joy+2'], ['Not this year', 0, 0, 0]] },
        ],
        ['Put the money in a jar instead', 8, 0, 'home+1'],
        ['Throw a “we didn’t win” party', -18, 8, 'joy+2'],
      ],
    ),
    card(
      'Lend me your savings',
      '{who}’s best friend is one payment away from losing everything. Again.',
      [
        [
          'Give it. That’s what friends are for',
          -52,
          1,
          'joy+1 good+2',
          { risk: [0.5, ['Paid back, with a cake', 58, 5, 0], ['He moved to Canada', 0, -8, 0]] },
        ],
        ['Give a little, as a gift', -16, 2, 'good+1'],
        ['Say no, to his face', 0, -2, 'home+1 joy-2'],
      ],
      { age: [23, 60] },
    ),
    card(
      'Spend it or leave it?',
      'You’ve done the maths. You could leave your family a nice sum, or have an unforgettable decade.',
      [
        ['Spend it on ourselves', -90, 13, 'world+3 joy+2 family-2', { to: 'world' }],
        ['Leave it to the family', -50, 1, 'family+3 joy-1'],
        ['Give it to people who need it more', -70, 5, 'good+4 family-1'],
      ],
      { age: [52, 65] },
    ),
  ],
  friends: [
    card(
      'The last of the old gang',
      'There were six of you. Now there are three, in a hospital café, laughing far too loudly.',
      [
        ['Meet every Friday from now on', -10, 7, 'joy+3'],
        ['Go on the trip you all kept postponing', -46, 9, 'joy+2 world+2'],
        ['Write it all down before you forget', 0, 6, 'good+1 family+1'],
      ],
      { age: [54, 65] },
    ),
    card(
      'Twenty-seven years younger',
      'He’s 51. She’s 24. She has just called you “sir”.',
      [
        ['Say what everyone’s thinking', 0, 3, 'good+1 joy-1'],
        ['They’re adults. Pass the bread', 0, -2, 'joy+1'],
        ['Ask her for her side. Over lunch', -6, 5, 'good+2'],
      ],
      { age: [44, 62] },
    ),

    card(
      '“You could do better”',
      '{who}’s best friend says it at a party. About {other}. {other} is standing right behind them.',
      [
        ['End the friendship there and then', 0, 9, 'joy-2 family+1'],
        ['“They didn’t mean it like that”', 0, -12, 'joy+1'],
        [
          'Dinner. Three of us. Tomorrow',
          -14,
          0,
          '',
          {
            risk: [
              0.55,
              ['It ended in tears and karaoke', 0, 10, 0, 'joy+2'],
              ['It ended before the starter', 0, -8, 0],
            ],
          },
        ],
      ],
      { age: [21, 48] },
    ),
    card(
      'You saw them',
      'Your best friend’s husband is at a very good restaurant. Your best friend is not.',
      [
        ['Tell her tonight', 0, 2, 'good+2 joy-1', { then: 'told' }],
        ['Give him one day to tell her', 0, 0, 'good+1', { then: 'told' }],
        ['Pretend you saw nothing', 0, -5, 'good-2', { then: 'knew' }],
      ],
      { age: [24, 62] },
    ),
    card(
      'Plus none',
      '{who}’s ex is getting married. {who} is invited. {other} very clearly isn’t.',
      [
        ['{who} goes alone', -10, -10, 'joy+2', { then: 'ex' }],
        ['Turn up together, dressed to kill', -22, 9, 'joy+2'],
        ['Send a blender', -6, 3, 'home+1'],
      ],
      { age: [22, 42] },
    ),
    card(
      'Never have I ever',
      'It’s 1 am at a party. Someone suggests the game. {other} just went very quiet.',
      [
        [
          'Keep playing. Honestly',
          0,
          0,
          'joy+1',
          {
            risk: [
              0.5,
              ['You learned something lovely', 0, 13, 0],
              ['You learned something else', 0, -13, 0],
            ],
          },
        ],
        ['Lie, badly', 0, -3, 'joy+1'],
        ['“Oh look, our taxi”', -3, 3],
      ],
      { age: [21, 45] },
    ),
    card(
      'It was only a joke',
      'An old friend makes a joke about people like your neighbour. Everyone laughs. Almost everyone.',
      [
        ['Say something', 0, 5, 'good+3 joy-1'],
        ['Laugh along', 0, -6, 'good-2 joy+1'],
        ['Leave without a word', 0, 1, 'good+1'],
      ],
    ),
    card(
      'Week five on your sofa',
      'Your friend’s relationship ended. He said two nights. He’s started ordering post to your address.',
      [
        ['Stay as long as you need', -8, -7, 'good+2 joy+1', { pay: -2 }],
        ['Find him a flat and pay the deposit', -26, 5, 'good+1'],
        ['Change the wifi password', 0, 4, 'joy-1 good-1'],
      ],
      { age: [21, 52] },
    ),
    card(
      'The Goa invite',
      'Your closest friends moved their wedding to Goa. It’s next weekend. {who} has a deadline.',
      [
        ['Book the flights. Deadline what deadline', -44, 11, 'joy+2 world+1 career-1', { to: 5 }],
        ['Take the overnight bus', -15, 5, 'joy+1 world+1', { to: 5 }],
        ['Send a gift and work', 12, -7, 'career+1 joy-2'],
      ],
      { age: [21, 45] },
    ),
    card(
      'The microphone',
      '{who} is giving the wedding speech. There’s a card with safe jokes on it. There’s also an open bar.',
      [
        [
          'Throw away the card',
          0,
          0,
          'joy+1',
          {
            risk: [
              0.55,
              ['They laughed, then they cried', 0, 13, 0, 'joy+2'],
              ['You mentioned the ex', 0, -10, 0],
            ],
          },
        ],
        ['Read the card', 0, 2, 'joy+1'],
        ['Hand it to {other}', 0, -4],
      ],
      { age: [22, 60] },
    ),
    card(
      'Pick a side',
      'Your two closest friends are divorcing each other. Both have asked you to be a witness.',
      [
        ['Side with her', 0, -2, 'good+1 joy-1'],
        ['Side with him', 0, -2, 'good+1 joy-1'],
        ['Lose them both by being honest', 0, 6, 'good+2 joy-2'],
      ],
      { age: [28, 60] },
    ),
    card(
      'They had a baby and vanished',
      'You haven’t seen your best friends in nine months. They reply with a thumbs-up.',
      [
        ['Turn up with food and do their laundry', -8, 7, 'good+2 joy+1'],
        ['Wait for them to call', 0, -2, 'career+1 joy-1'],
        ['Make new, louder friends', -20, 5, 'joy+3'],
      ],
      { age: [25, 42] },
    ),
    card(
      'Eight friends, one villa',
      'It’s the group trip. One couple never pays. This time they’ve asked for the big bedroom.',
      [
        ['Pay for everyone and say nothing', -46, 3, 'joy+2 world+1', { to: 'beach' }],
        ['Bring it up at dinner', -24, 4, 'joy+1 world+1', { to: 'beach' }],
        ['Cancel the trip', 6, -5, 'joy-2'],
      ],
      { age: [23, 55] },
    ),
    card(
      '“So, what do you do now?”',
      'It’s the twenty-year reunion. The boy who ate chalk owns an airline.',
      [
        ['Lie magnificently', -12, 7, 'joy+2 good-1'],
        ['Tell the truth', 0, 5, 'good+1 joy+1'],
        ['Ask him for a job', 0, -5, 'career+2', { pay: 10 }],
      ],
      { age: [36, 58] },
    ),
    card(
      'One last road trip',
      'Your oldest friends have bought a terrible van. One of them has news he hasn’t told the others.',
      [
        ['Get in the van', -24, 13, 'joy+3 world+1', { to: 'india' }],
        ['Host everyone at home instead', -18, 7, 'joy+2 family+1'],
        ['You’re too busy this year', 20, -9, 'career+1 joy-2', { then: 'funeral' }],
      ],
      { age: [40, 65] },
    ),
    card(
      'You never called back',
      'An old friend has died. There’s an unanswered message on your phone. It’s from March.',
      [
        ['Go to the funeral, however far', -34, 8, 'good+2 joy+1', { to: 'india' }],
        ['Call everyone you owe a call', 0, 9, 'joy+2 good+1'],
        ['Go back to work', 14, -8, 'career+1 joy-1'],
      ],
      { age: [46, 65] },
    ),
    card(
      '2 am, and the bass is good',
      'The students upstairs are having a party. You both have work. {who}’s foot is tapping.',
      [
        ['Go upstairs in pyjamas', 0, 9, 'joy+2 career-1'],
        ['Call the landlord', 0, -3, 'joy-1 home+1'],
        ['Dance in the kitchen', 0, 7, 'joy+1'],
      ],
    ),
  ],
  health: [
    card('Food poisoning, on date night', 'One bathroom. Two people. The prawns were {who}’s idea.', [
      ['Hold hands through the door', 0, 11, 'joy+1'],
      ['Blame {who}, between waves', 0, -5],
      ['Go to hospital, in matching buckets', -14, 6, 'home+1'],
    ]),
    card(
      'Four hours’ sleep',
      '{other} works days, {who} works nights. You haven’t eaten a meal together in three weeks.',
      [
        ['One of us changes shifts', -14, 10, 'joy+1 career-1'],
        ['Leave love letters on the fridge', 0, 7, 'us+1'],
        ['It’s temporary. Keep going', 28, -9, 'career+2'],
      ],
      { age: [21, 50] },
    ),
    card(
      'The scooter and the wet road',
      '{who} is fine. The scooter isn’t. {other} got the call at work and ran nineteen blocks.',
      [
        ['Buy a proper helmet and a proper hug', -10, 11, 'family+1'],
        ['Sell the scooter', 14, 2, 'home+1 joy-1'],
        ['“It’s just a scratch!”', 0, -7, 'joy+1'],
      ],
      { age: [21, 45] },
    ),
    card(
      'It isn’t just a bad mood',
      '{other} hasn’t laughed in a month. Everyone says “cheer up”. It isn’t helping. It has never helped anyone.',
      [
        ['Find someone good to talk to. Go along', -28, 12, 'us+1 good+1'],
        ['Sit on the floor together. Say nothing', 0, 9, 'family+1'],
        ['“Cheer up!”', 0, -11],
      ],
    ),
    card(
      'The last cigarette. Again',
      '{who} has had eleven last cigarettes this year. The twelfth is behind the plant pot.',
      [
        ['Quit together, both miserable', 0, 8, 'home+1'],
        [
          'Bet ₹20,000 on it',
          0,
          2,
          'joy+1',
          {
            risk: [
              0.5,
              ['You quit. For good', 20, 7, 0, 'joy+1'],
              ['Behind the other plant pot', -20, -4, 0],
            ],
          },
        ],
        ['Pretend you can’t smell it', 0, -6],
      ],
      { age: [21, 60] },
    ),

    card(
      'The doctor said “hm”',
      'It was meant to be a routine check-up. {who} hasn’t told {other} about the “hm”.',
      [
        ['Every test, today, together', -48, 8, 'family+1'],
        [
          'Wait and see',
          0,
          -2,
          '',
          { risk: [0.6, ['It was nothing', 0, 5, 0], ['It was something. You’re okay now', -85, 2, 0]] },
        ],
        ['Keep it quiet so nobody worries', 0, -4, 'career+1', { then: 'lump' }],
      ],
      { age: [32, 65] },
    ),
    card(
      'It’s only Tuesday',
      '{who} says it’s just to relax. It’s the third bottle this week.',
      [
        ['Say it kindly, and mean it', 0, 4, 'family+1', { then: 'dry' }],
        ['Both stop for a year', 0, 9, 'joy-1 home+1'],
        ['Pour one for {other} too', -6, -7, 'joy+1'],
      ],
      { age: [24, 60] },
    ),
    card(
      'Aisle six',
      '{who} can’t breathe. It’s a supermarket. Nothing happened. It’s been building for months.',
      [
        ['Find a therapist', -36, 9, 'family+1'],
        ['Leave the job that’s doing this', 0, 10, 'career-2 joy+1', { pay: -12 }],
        ['“It’ll pass”', 0, -8, 'career+1', { then: 'panic' }],
      ],
      { age: [23, 58] },
    ),
    card(
      'Crying in the stairwell',
      '{who} is burnt out. Work says “just one more quarter”. It has said that for nine quarters.',
      [
        ['Resign today', 0, 12, 'joy+2 career-2', { pay: -14 }],
        ['Three months off, unpaid', -46, 11, 'joy+1 family+1'],
        ['Push through for the bonus', 58, -14, 'career+2 joy-1'],
      ],
      { age: [25, 58] },
    ),
    card(
      'The leather trousers',
      '{who} has bought leather trousers and is looking at motorbikes. {who} is squeaking.',
      [
        ['Buy the bike and get on the back', -78, 10, 'joy+3 home-1'],
        ['Suggest the drums', -18, 5, 'joy+2'],
        ['Laugh for slightly too long', 0, -10, 'joy-1'],
      ],
      { age: [41, 56] },
    ),
    card(
      'The snoring',
      '{other} sounds like a truck. {who} has started sleeping in the bath.',
      [
        ['Separate bedrooms', -16, -3, 'home+1'],
        ['See a specialist', -34, 6, 'home+1'],
        ['Record it and make it a ringtone', 0, 4, 'joy+1'],
      ],
      { age: [30, 65] },
    ),
    card(
      '42 kilometres',
      '{who} signed you both up for a marathon. After dessert. It’s in twelve weeks.',
      [
        [
          'Train and run it',
          -10,
          3,
          'joy+1',
          { risk: [0.55, ['You finished holding hands', 20, 13, 0, 'joy+2'], ['A knee said no', -24, 2, 0]] },
        ],
        ['Run it for charity, dressed as mangoes', -8, 8, 'good+2 joy+1'],
        ['Un-sign up and never speak of it', 0, -3],
      ],
      { age: [21, 55] },
    ),
    card(
      'Three hours',
      'You both looked up from your phones at the same moment. It had been three hours. You were on the same sofa.',
      [
        ['Phones in a drawer after nine', 0, 9, 'family+1 joy+1'],
        ['Delete everything for a month', 0, 7, 'joy+1 career-1'],
        ['Send {other} a funny video', 0, -5],
      ],
    ),
    card(
      'The package deal',
      '{who} wants a hair transplant. In Istanbul. It comes with breakfast.',
      [
        ['Book two seats', -64, 6, 'joy+2 world+2', { to: 16 }],
        ['Shave it all off tonight', 0, 9, 'joy+1'],
        ['“I like it thin”', 0, -5, 'home+1'],
      ],
      { age: [27, 55] },
    ),
    card(
      'A warning shot',
      '{who}’s heart did something strange on the stairs. The doctor drew a picture. It wasn’t a nice picture.',
      [
        ['Change everything: food, work, sleep', -20, 10, 'family+1 joy+1 career-2', { pay: -8 }],
        ['Pay for the operation', -84, 5, 'family+1'],
        ['Take the lift from now on', 0, -8, 'career+1', { then: 'heart' }],
      ],
      { age: [45, 65] },
    ),
    card(
      'Ten days of silence',
      'No phones, no talking, a lot of lentils. A friend says it saved her marriage. Another says it ended his.',
      [
        ['Go together', -30, 8, 'joy+1 world+1', { to: 'hills' }],
        ['{who} goes, {other} gets the flat', -14, 4, 'me+1'],
        ['We can do silence at home, thanks', 0, -3],
      ],
      { age: [25, 65] },
    ),
    card(
      '“What?”',
      '{other} has said “what?” nineteen times today and says it’s because everyone mumbles.',
      [
        ['Hearing test, now', -30, 6, 'family+1'],
        ['Mumble things about {other} and see', 0, 3, 'joy+2'],
        ['Shout, forever', 0, -7],
      ],
      { age: [54, 65] },
    ),
  ],
  // Us time: the two of you, and everything that gets in the way
  love: [
    card(
      '“Thank you”',
      '{who} said “I love you” for the first time. {other} said “thank you”.',
      [
        ['Laugh about it forever', 0, 10, 'joy+1'],
        ['Have the serious talk', 0, 5, 'family+1'],
        ['Never mention it again', 0, -8],
      ],
      { age: [21, 24] },
    ),
    card(
      '“Miss you x”',
      '{who}’s phone lights up at 1 am. There’s no name, just a number. {other} saw it first.',
      [
        [
          'Ask, calmly',
          0,
          0,
          '',
          {
            risk: [
              0.6,
              ['An old friend, very drunk. You both rang back', 0, 9, 0],
              ['An ex. You talked until 4 am', 0, -9, 0],
            ],
          },
        ],
        ['Read the whole chat', 0, -9, '', { then: 'chat' }],
        ['Say nothing. Think about it constantly', 0, -5, 'career+1', { then: 'number' }],
      ],
      { age: [21, 55] },
    ),
    card(
      'A towel folder and a chair person',
      'You’re thinking of moving in together. One of you folds towels. The other has a chair for clothes.',
      [
        ['Do it. Bring the chair', -28, 7, 'home+2', { then: 'towels' }],
        ['Two flats, one relationship', -14, 1, 'career+1 joy+1'],
        ['Move in with {other}’s parents', 20, -6, 'family+2 joy-1', { gives: 'parents' }],
      ],
      { age: [21, 28] },
    ),
    card(
      'The box in the coat pocket',
      '{who} has been carrying a ring around for a month. It just fell out in front of {other}.',
      [
        ['Big wedding, 500 guests', -105, 10, 'family+3 joy+1 home-1', { gives: 'married', then: 'bills' }],
        ['Court at noon, biryani by one', -12, 10, 'home+1 joy+1', { gives: 'married', then: 'eloped' }],
        ['We don’t need a piece of paper', 0, -1, 'joy+2 family-2', { then: 'paper' }],
      ],
      { big: true, age: [22, 45], not: 'married' },
    ),
    card(
      'Whose name?',
      'The form has one box: “Family name”. There are two of you and one pen.',
      [
        ['Keep our own names', 0, 3, 'career+1 family-1'],
        ['One of us changes it', 0, -4, 'family+2'],
        ['Invent a brand new one', -4, 9, 'joy+2 family-1'],
      ],
      { needs: 'married', age: [22, 45] },
    ),
    card(
      'Nineteen to two',
      '{who} has been counting. This month {who} did the dishes nineteen times. {other} did them twice.',
      [
        ['Write a rota and sign it', 0, 5, 'home+1', { then: 'rota' }],
        ['Pay someone to do it', -16, 5, 'joy+1', { pay: -4 }],
        ['“I do other things”', 0, -10],
      ],
    ),
    card(
      '“Just a colleague”',
      '{who} laughs at every message from one person at work. {other} has started noticing the laugh.',
      [
        ['Invite them to dinner', -10, 2, 'joy+1', { then: 'colleague' }],
        ['Ask {who} to keep some distance', 0, -6, 'career-1'],
        [
          'Trust {who}. Completely',
          0,
          0,
          '',
          {
            risk: [
              0.7,
              ['There was nothing to worry about', 0, 11, 0],
              ['There was a little to worry about', 0, -13, 0],
            ],
          },
        ],
      ],
      { age: [22, 56] },
    ),
    card(
      'Day three of silence',
      'Nobody remembers how it started. You’re communicating through the dog, the fridge and one passive-aggressive note.',
      [
        ['Say sorry, even if you’re right', 0, 10, 'family+1', { then: 'rota' }],
        ['Wait. {other} will crack', 0, -10],
        ['Write it all down in a letter', 0, 6],
      ],
    ),
    card(
      'A year on the other side of the world',
      '{who} can work abroad for a year. It’s a huge chance. There’s one visa.',
      [
        ['Go. We’ll call every night', 65, -13, 'career+3 world+1', { pay: 6, then: 'distance' }],
        ['Go together and work it out', -44, 6, 'world+3 career+1', { to: 'world' }],
        ['Stay. Don’t say “after all I gave up”', 0, 3, 'career-2 family+1'],
      ],
      { big: true, age: [22, 50] },
    ),
    card('The same fight, again', 'It’s about the dishes. It has never once been about the dishes.', [
      ['See a counsellor', -30, 15, 'family+1', { then: 'couple' }],
      ['Ask both mothers for advice', 0, -9, 'family+1'],
      [
        'Have it properly, one last time',
        0,
        0,
        '',
        { risk: [0.5, ['You finally said it', 0, 13, 0], ['You really said it', 0, -13, 0]] },
      ],
    ]),
    card(
      'Three things I’d change about you',
      'It was {who}’s idea. You’ve both written a list. You’re both holding it very tightly.',
      [
        [
          'Swap lists',
          0,
          0,
          '',
          { risk: [0.5, ['They were kind. And fair', 0, 14, 0], ['Number two was “your laugh”', 0, -14, 0]] },
        ],
        ['Burn them, unread', 0, 5, 'joy+1'],
        ['Read them aloud, with drinks', -8, 6, 'joy+1'],
      ],
    ),
    card(
      '“Maybe we need some space”',
      'One of you said it. It’s been sitting in the room ever since, like a guest.',
      [
        [
          'Two weeks apart',
          -12,
          0,
          'me+1 you+1',
          {
            risk: [0.6, ['You both cried at the station', 0, 17, 0], ['You both slept very well', 0, -14, 0]],
          },
        ],
        ['Talk until the sun comes up', 0, 7, 'career-1'],
        ['Get on a train tonight', -30, 10, 'world+2', { to: 'beach' }],
      ],
      { age: [24, 58] },
    ),
    card(
      '{other} forgot',
      'It’s your anniversary. {who} cooked for four hours. {other} has just asked what the occasion is.',
      [
        ['Confess, then make it up all night', -26, 9, 'joy+1'],
        ['“I was testing you”', 0, -11],
        ['Laugh, eat, forgive', 0, 6, 'family+1'],
      ],
    ),
    card(
      'If I died…',
      'It’s 11 pm. The light is off. {who} asks: “If I died, would you marry someone else?”',
      [
        ['“Yes. I’d want to be happy”', 0, -6, 'joy+2 good+1'],
        ['“Never”', 0, 8, 'family+1'],
        ['“What time’s your alarm?”', 0, -2, 'career+1'],
      ],
      { age: [28, 65] },
    ),
    card(
      'Say it again',
      'You’ve been together long enough to say your vows again. This time you know what they mean.',
      [
        ['In front of everyone', -56, 15, 'family+2 joy+2'],
        ['In the kitchen, in socks', 0, 11, 'joy+1'],
        ['“We meant it the first time”', 0, -1, 'career+1'],
      ],
      { big: true, age: [40, 65], needs: 'married' },
    ),
    card(
      'Retired, together, all day',
      'It turns out {other} hums. All day. You had no idea.',
      [
        ['Learn to love the hum', 0, 8, 'family+1'],
        ['Get separate hobbies, quickly', -14, 5, 'me+1 you+1'],
        ['Mention the hum', 0, -7, 'joy-1'],
      ],
      { age: [56, 65] },
    ),
  ],
  // Plot twists: one thing happens and nobody gets a say.
  chance: [
    card('Burgled', 'They took the TV, the laptop and, for some reason, all the spoons.', [
      ['Spoonless', -46, -2, 'home-1'],
    ]),
    card(
      'For eleven minutes',
      'The hospital called about {other}. It was the wrong number. For eleven minutes, it wasn’t.',
      [['You held each other very tightly', 0, 14, 'family+1']],
    ),
    card(
      'Better late than never',
      'An old client finally paid the invoice you’d given up on. With interest. And an apology.',
      [['Paid at last', 48, 3]],
    ),
    card(
      'Forty minutes in a lift',
      'No light, no signal. {who} told {other} something {who} has never told anyone.',
      [['The best forty minutes in years', 0, 13]],
    ),
    card(
      'The transfer letter',
      'Your company is opening an office in {city}. They picked you. The movers are already booked.',
      [['Relocated to {city}', 0, -4, 'career+2 world+1', { to: 'any', mode: 'move' }]],
      { age: [21, 55] },
    ),
    card('A cousin’s wedding', 'Four days, eleven outfits and one venue: {city}. You leave tonight.', [
      ['Off to {city}', -12, 7, 'family+1 world+1', { to: 'india' }],
    ]),
    card(
      'Wrong gate',
      'You fell asleep at the airport and boarded the wrong plane. Good morning from {city}.',
      [['Wake up in {city}', -14, 7, 'world+2 career-1', { to: 'world' }]],
    ),
    card('The office raffle', 'You bought one ticket to be polite. It just won you flights to {city}.', [
      ['Free flights to {city}', 0, 9, 'world+2', { to: 'world' }],
    ]),
    card(
      'Your ex wrote a book',
      'It’s a bestseller. Chapter six is about {who}. Chapter six is not kind.',
      [['Everyone has read it', 0, -8, 'joy-1']],
      { age: [24, 55] },
    ),
    card('A pay cut for everyone', 'The email starts with “Dear family”. It gets worse.', [
      ['Less money every payday', 0, -3, 'career-1', { pay: -6 }],
    ]),
    card('Someone noticed', '{who} quietly did a good job for years. Today somebody finally said so.', [
      ['A raise, and a proper thank-you', 0, 5, 'career+2', { pay: 10 }],
    ]),
    card(
      'A half-brother',
      'There’s a man at the door with your father’s nose. He’s as surprised as you are.',
      [['One more at the table', -10, 4, 'family+3']],
      { age: [26, 60] },
    ),
    card(
      'A pipe has burst',
      'It chose the one weekend you were away.',
      [['Plumber, floor, second plumber', -54, -4, 'home-1']],
      {
        needs: 'home',
      },
    ),
    card(
      'A stranger remembered',
      'Years ago you paid for a student’s bus ticket. She’s a doctor now. She just paid your hospital bill.',
      [['Kindness, with interest', 40, 8, 'good+2']],
      { age: [36, 65] },
    ),
    card(
      'The video from the wedding',
      'Somebody has posted your dance. You’re now a meme in four countries.',
      [['Famous, sort of', 24, 4, 'joy+2']],
    ),
    card(
      '{pet} saved the day',
      '{pet} wouldn’t stop barking. There was smoke. Everyone got out.',
      [['Good {pet}. Best {pet}', -20, 12, 'family+1']],
      { needs: 'pet' },
    ),
    card(
      '{kid}’s essay',
      'The teacher read it out. It’s called “My heroes”. It’s about the two of you.',
      [['Neither of you can speak', 0, 14, 'family+2']],
      { needs: 'kid', kid: [6, 16] },
    ),
    card(
      '{kid} drew on the walls',
      'All of them. In permanent marker. It’s you two, holding hands, with very big heads.',
      [['Paint, and one framed corner', -14, 8, 'family+1']],
      { needs: 'kid', kid: [2, 6] },
    ),
    card(
      'A line around the block',
      'A food writer walked into your business by accident. She cried into her soup, in a good way.',
      [['You’re fully booked', 40, 5, 'career+2', { pay: 6 }]],
      { needs: 'business' },
    ),
    card('The rumour', 'The whole building thinks you’re getting divorced. Someone brought a casserole.', [
      ['You laughed. Then you checked', 0, -5],
    ]),
    card(
      'Your song',
      'You were in different parts of the city when the same song came on. You both called.',
      [['Butterflies. Still', 0, 11]],
      { age: [26, 65] },
    ),
    card('Food poisoning, both of you', 'You will never speak of this week. You have never been closer.', [
      ['Medicine and dry toast', -12, 9],
    ]),
    card(
      'The tax man',
      'He’s very polite. He has a folder. The folder has your name on it.',
      [['A bill and a fine', -38, -3]],
      { age: [25, 65] },
    ),
    card(
      'Grandma’s four words',
      'Grandma looked at you both, said “He’d have loved you” and went back to her crossword.',
      [['You both had to leave the room', 0, 10, 'family+1']],
      { age: [21, 45] },
    ),
  ],
  // Temptations: only {who} sees these. Options are always hide it, tell {other}, walk away.
  // 'what' is how the secret is described when it comes out.
  secret: [
    [
      'An old flame',
      '“Thinking of you. Is it weird that I’m thinking of you?” It’s from your ex. It’s 11 pm.',
      'has been texting an ex',
      ['Reply, then delete the chat', 0, 0, 'me+2'],
      ['Show {other} right now', 0, 6],
      ['Block the number', 0, 2],
    ],
    [
      'A bonus nobody knows about',
      'Your boss gave you ₹60,000 in cash. {other} has no idea it exists.',
      'got a secret bonus and spent it alone',
      ['Spend it on your own dream', 0, 0, 'me+3'],
      ['Put it in the shared account', 60, 5],
      ['Split it fairly', 30, 3, 'me+1'],
    ],
    [
      'Just to look',
      'A friend shows you a dating app. “Just look. Looking isn’t anything.”',
      'made a dating profile “just to look”',
      ['Make a profile', 0, 0, 'me+2'],
      ['Tell {other} and laugh about it', 0, 5],
      ['Give the phone back', 0, 2],
    ],
    [
      'The open diary',
      '{other}’s diary is on the bed. It’s open. Your name is on the page.',
      'read {other}’s diary',
      ['Read it', 0, 0, 'me+2'],
      ['Close it and say you saw it', 0, 7],
      ['Walk out of the room', 0, 3],
    ],
    [
      'A weekend that doesn’t exist',
      'The work trip was cancelled. {other} still thinks you’re going.',
      'faked a work trip to be alone in a hotel',
      ['Go anyway. Alone. Room service', -22, 0, 'me+3'],
      ['Stay home and own up', 0, 4],
      ['Take {other} instead', -24, 9, 'joy+1'],
    ],
    [
      'Mum needs money',
      'Your mother asked for a loan. She also asked you not to tell {other}.',
      'has been sending money home in secret',
      ['Send it quietly', -34, 0, 'family+2 me+1'],
      ['Tell {other}, then send it', -34, 6, 'family+2'],
      ['Tell her no', 0, -1, 'family-2'],
    ],
    [
      'The job you didn’t mention',
      'A headhunter wants to meet. It would change everything. {other} would hate it.',
      'has been going to secret job interviews',
      ['Go to the interview', 0, 0, 'career+2 me+1', { pay: 6 }],
      ['Talk to {other} first', 0, 5, 'career+1'],
      ['Delete the email', 0, 1],
    ],
    [
      'One cigarette',
      'You quit two years ago. {other} was so proud. It’s been a very long day.',
      'started smoking again',
      ['Just the one', -4, 0, 'me+2'],
      ['Call {other} instead', 0, 7],
      ['Chew a pen', 0, 2],
    ],
    [
      'The very expensive thing',
      'It’s beautiful. It’s in your size. It costs a month’s groceries. You could say it was a gift.',
      'bought something very expensive and called it a gift',
      ['Buy it with the shared card', -30, 0, 'me+3'],
      ['Ask {other} first', -15, 3, 'me+1'],
      ['Walk away', 0, 1],
    ],
    [
      'At the wedding',
      'Someone at your table is funny, beautiful and very interested in what you do.',
      'gave someone a phone number at a wedding',
      ['Swap numbers', 0, 0, 'me+2'],
      ['Introduce them to {other}', 0, 6],
      ['Go and find {other}', 0, 5, 'joy+1'],
    ],
    [
      'What you told your friends',
      'You’ve told your friends every detail of your last fight. They’ve picked a side.',
      'told everyone about your last fight',
      ['Keep telling them everything', 0, 0, 'me+2'],
      ['Admit it to {other}', 0, 3],
      ['Tell them they’re wrong about {other}', 0, 5],
    ],
    [
      'The savings app',
      'You could have a small account in your own name. Every woman in your family says to. So does your uncle.',
      'has a secret savings account',
      ['Open it and say nothing', -28, 0, 'me+3'],
      ['Open it and tell {other} why', -14, 4, 'me+1'],
      ['No secrets', 0, 3],
    ],
    // The kind sort of secret: finding out brings you closer.
    [
      'The offer you turned down',
      'You were offered your dream job, far away. You could tell {other} what you gave up. Or not.',
      'turned down a dream job to stay with {other}',
      ['Say no to it. Never mention it', 0, 0, 'you+2'],
      ['Say no, and tell {other}', 0, 4, 'you+1'],
      ['Say yes and work it out', 0, -8, 'career+3', { pay: 10 }],
      true,
    ],
    [
      'The guitar',
      'You could sell your grandfather’s guitar and pay for the thing {other} has wanted for years.',
      'sold Grandfather’s guitar to help {other}’s dream',
      ['Sell it. Say you lost it', 0, 0, 'you+3'],
      ['Tell {other} about the idea', 0, 7, 'you+1'],
      ['Keep the guitar', 0, 0, 'me+1'],
      true,
    ],
  ].map(([title, story, what, hide, tell, leave, kind]) => ({
    ...card(title, story, [hide, tell, leave]),
    what,
    kind,
  })),
  // The very last stop. No second try: you see each other's answers side by side.
  end: [
    card(
      'Would you do it all again?',
      'You’re 65. Same rooftop, same two people. After everything, would you choose each other again?',
      [
        ['Yes. Every single time', 0, 0],
        ['Yes, but I’d change a few things', 0, 0],
        ['I think I’d want a different life', 0, 0],
      ],
    ),
  ],
}

// Stories that only happen because of something you chose. The line about when and why is added for you.
export const sequels = {
  year: card(
    'The year is up',
    '{who} had a whole year for “{mine}”. {other} paid the rent, cooked, and never once complained. Until tonight.',
    [
      ['Now it’s {other}’s year', -30, 9, 'you+3'],
      ['“I just need a bit more time”', -25, -11, 'me+3'],
      ['Back to work, both of you', 25, 1, 'home+1', { pay: 6 }],
    ],
  ),
  halves: card(
    'Six months wasn’t enough',
    'You each had half a year. You each got halfway. It’s the most frustrating place to be.',
    [
      ['Finish {who}’s first', -24, 1, 'me+2'],
      ['Finish {other}’s first', -24, 1, 'you+2'],
      ['Go back to the one you share', -10, 7, 'us+2'],
    ],
  ),
  niece: card(
    'She called you Mum',
    'By accident, at breakfast. She went bright red. Your sister is coming to collect her on Sunday.',
    [
      ['Tell your sister she can stay with us', -10, 9, 'family+3 career-1', { pay: -4 }],
      ['Let her go, and cry in the car', 0, 7, 'family+1 good+2'],
      ['Buy the house next to your sister', -90, 5, 'home+2 family+2', { gives: 'home' }],
    ],
  ),
  rao: card(
    'Mrs Rao’s envelope',
    'She died on Tuesday, in her sleep, at 91. There’s an envelope with both your names. Inside is the key to her flat.',
    [
      ['Live in it. Keep her plants alive', 0, 8, 'home+3 family+1', { gives: 'home' }],
      ['Sell it and start a fund in her name', 40, 7, 'good+4'],
      ['Find her brother. She mentioned one once', -20, 9, 'good+2 world+1'],
    ],
  ),
  hills: card(
    'The goats ate the laptop',
    'Life in the hills is quiet, cold and full of goats. A message says your old job is open again.',
    [
      ['Stay. Get a bigger goat', 0, 10, 'joy+3 career-1'],
      ['Go back. We tried', 20, 1, 'career+3 joy-1', { pay: 10 }],
      ['Sell cheese to people like we used to be', -24, 5, 'career+2 joy+1', { pay: 8 }],
    ],
  ),
  bills: card(
    'The wedding is over. The bills aren’t',
    'There’s one for 500 chairs. There’s one for “additional elephant”. Neither of you ordered an elephant.',
    [
      ['Pay, laugh, eat rice for a year', -58, 6, 'family+1'],
      ['Ask both families to split it', -14, -7, 'family-2'],
      ['Sell the gold', 10, -2, 'home-1 family-1'],
    ],
  ),
  eloped: card(
    'They found out from a photo',
    'Your parents learned you were married from a stranger’s post. Your mother has liked it. That’s worse.',
    [
      ['Throw a second wedding, for them', -46, 6, 'family+3'],
      ['Go and say sorry on the doorstep', -8, 6, 'family+2'],
      ['“It was our day, not yours”', 0, 4, 'family-3 joy+2'],
    ],
  ),
  pupil: card(
    'A boy from Room 12B',
    'He stops {who} in the street. He’s taller now. “You told me I was clever,” he says. “Nobody else ever had.”',
    [
      ['Pay for his first year of college', -36, 9, 'good+4'],
      ['Buy him lunch and hear everything', -4, 9, 'good+2 joy+1'],
      ['Cry. Just stand there and cry', 0, 11, 'good+1'],
    ],
  ),
  sale: card(
    'The boy who got better',
    'Your old employee’s son is well. He’s grown up. He’s getting married, and there are two seats in the front row with your names on.',
    [
      ['Go. Dance ridiculously', -20, 13, 'good+2 joy+1'],
      ['Pay for the band', -40, 9, 'good+3 family+1'],
      ['Write back. It takes you four days', 0, 10, 'good+1'],
    ],
  ),
  river: card(
    'What was in the river',
    'It’s on the news. Three hundred people are ill. {who} hasn’t slept. {other} has just worked out why.',
    [
      ['Tell the police everything', -70, 7, 'good+4 career-3', { pay: -10 }],
      ['Give away every rupee of that bonus', -80, 3, 'good+3'],
      ['“Nobody can prove we knew”', 0, -18, 'good-3'],
    ],
  ),
  rota: card(
    'The rota has been updated',
    'Someone has added a new job to the list: “Ask how my day was”. It’s in very small letters.',
    [
      ['Do that one first. Every day', 0, 13, 'family+1'],
      ['Add one of your own', 0, 8, 'joy+1'],
      ['Ask who wrote it', 0, -5],
    ],
  ),
  boss: card(
    'The machine has a question',
    'The software that took {who}’s job has broken. They want {who} back, for a day. They sound desperate.',
    [
      ['Charge ten times the old salary', 85, 5, 'career+2'],
      ['Only if everyone gets their job back', 0, 7, 'good+3 career+1', { pay: 8 }],
      ['Let it ring', 0, 8, 'joy+2'],
    ],
  ),
  couple: card(
    'Your neighbours are getting divorced',
    'They heard you laughing through the wall last night. She’s asked you, seriously, how you do it.',
    [
      ['Tell her the truth: some days we don’t', 0, 10, 'good+1'],
      ['Invite them both for dinner', -10, 4, 'good+2 joy+1'],
      ['“We’re just lucky”', 0, -3],
    ],
  ),
  cafe: card(
    'Your old boss walks in',
    'He’s ordering a coffee, from your counter, in your business. He hasn’t recognised {who} yet.',
    [
      ['“It’s on the house”', -1, 6, 'good+1 career+1'],
      ['Charge him triple', 6, 5, 'joy+2 career+1'],
      ['Offer him a job', -10, 3, 'good+2 career+2', { pay: 6 }],
    ],
  ),

  scooter: card(
    'The scooter had an owner',
    'He’s a delivery rider. He lost his job because of it. He lives on the third floor. Of your building.',
    [
      ['Tell him it was you, and pay', -46, 5, 'good+3'],
      ['Leave money under his door', -30, -1, 'good+1'],
      ['Say how sorry you are. Nothing else', 0, -9, 'good-2'],
    ],
  ),
  show: card(
    'Episode four',
    'They’ve edited your worst argument to dramatic music. Nine million people have picked a side. It isn’t evenly split.',
    [
      ['Do a second season', 110, -14, 'career+2 family-2'],
      ['Go live and tell your side, together', 0, 7, 'joy+1'],
      ['Switch off everything and disappear', -30, 9, 'world+1', { to: 'any' }],
    ],
  ),
  distance: card(
    'The calls got shorter',
    'It used to be two hours every night. Last night it was four minutes, and one of you was typing.',
    [
      ['Give up the job and come home', 0, 15, 'career-2 family+2', { pay: -8 }],
      ['Fly out and surprise them', -40, 11, 'world+1 joy+1'],
      ['It’s only a few more months', 45, -14, 'career+2'],
    ],
  ),
  bribe: card('The man with the envelope was arrested', 'He kept a notebook. A very neat one. With names.', [
    ['Confess before they call', -60, 4, 'good+3 career-1', { pay: -6 }],
    [
      'Say nothing and hope',
      0,
      -4,
      'good-1',
      {
        risk: [
          0.5,
          ['Your page was torn out', 0, 2, 0],
          ['Page three. Your name. In capitals', -110, -8, -10],
        ],
      },
    ],
    ['Hire an expensive lawyer', -75, -2, 'good-1'],
  ]),
  hero: card(
    'You’re in the paper',
    'The recording led to eleven arrests. Someone has also put a brick through your window.',
    [
      ['Keep talking', 0, 4, 'good+3 career+1', { pay: 6 }],
      ['Move somewhere quieter', -20, 2, 'world+1', { to: 'india', mode: 'move' }],
      ['Frame the brick', -10, 8, 'good+1 joy+1'],
    ],
  ),
  whistle: card(
    'A letter from the village',
    'Forty families signed it. The river is clean again. There’s also a letter from the company’s lawyers.',
    [
      ['Go and meet the families', -14, 12, 'good+3', { to: 'india' }],
      [
        'Fight the company in court',
        -40,
        2,
        'good+2',
        { risk: [0.6, ['You won. Properly', 130, 8, 0, 'good+1'], ['It dragged on for years', -30, -6, 0]] },
      ],
      ['Settle quietly', 40, -4, 'good-2'],
    ],
  ),
  missed: card(
    'An empty chair',
    'There was a big night. {who} promised to be there. The chair stayed empty until the end.',
    [
      ['Quit the big job', 0, 14, 'family+2 career-2', { pay: -18 }],
      ['Never miss one again. Promise', 0, 4, 'family+1'],
      ['“I’m doing this for us”', 30, -14, 'career+2 family-2'],
    ],
  ),
  chef: card(
    'The critic at table nine',
    'She’s ordered the one dish {who} isn’t sure about. {other} is watching through the kitchen window.',
    [
      [
        'Send it out as it is',
        0,
        0,
        'career+1',
        {
          risk: [
            0.6,
            ['Five stars. “I wept”', 40, 9, 16, 'career+2 joy+1'],
            ['“Brave”, she wrote', -20, -3, 0],
          ],
        },
      ],
      ['Swap it for the safe dish', 0, 1, '', { pay: 8 }],
      ['Sit down and eat with her', -4, 6, 'joy+2', { pay: 4 }],
    ],
  ),
  hire: card(
    'Your best friend is terrible at this',
    'He’s late, he’s lost two clients and he brings you coffee every single morning.',
    [
      ['Fire him, kindly', 0, -3, 'career+2 joy-2', { pay: 6 }],
      ['Cover for him', -25, -3, 'joy+1 career-1'],
      ['Find the job he’d be great at', -8, 6, 'good+2 joy+1'],
    ],
  ),
  office: card(
    'Bring your marriage to work day',
    'It’s every day. Yesterday you had a budget meeting in bed.',
    [
      ['One of us leaves the business', 0, 7, 'family+1 career-1', { pay: -8 }],
      ['No work talk after eight', 0, 8, 'joy+1'],
      ['Expand! Second branch!', -60, -8, 'career+3', { pay: 20 }],
    ],
  ),
  cold: card(
    'Four months of silence',
    '{who}’s parents haven’t called since that lunch. Today is your mother’s birthday.',
    [
      [
        'Turn up with a cake',
        -10,
        4,
        'family+2',
        {
          risk: [
            0.65,
            ['She’d set two extra plates', 0, 12, 0, 'family+2'],
            ['The door stayed shut', 0, -5, 0],
          ],
        },
      ],
      ['Send a message', 0, 1, 'family+1'],
      ['They know where you live', 0, 3, 'family-2 joy+1'],
    ],
  ),
  lie: card(
    'The lie has grown legs',
    'Your parents have told everyone. There’s going to be a ceremony. {other} is expected to play along.',
    [
      ['Tell the truth in front of everyone', 0, 11, 'good+2 family-1'],
      ['Play along. Learn the lines', -20, -9, 'family+2 good-1'],
      ['Fake an illness', 0, -3, 'joy+1 family-1'],
    ],
  ),
  lines: card(
    'Two pink lines',
    'You’ve both looked at it six times. It’s still there. You’re going to be parents.',
    [
      ['Tell absolutely everyone', -6, 9, 'family+1 joy+1', { then: 'birth' }],
      ['Keep it just ours for a while', 0, 11, 'family+1', { then: 'birth' }],
      ['Panic and buy one of everything', -42, 7, 'family+2', { then: 'birth' }],
    ],
  ),
  month: card('Not this month either', 'You’ve stopped saying it out loud. The knitted hat is in a drawer.', [
    [
      'Try treatment',
      -62,
      2,
      'family+1',
      {
        risk: [
          0.65,
          ['It worked. You can’t stop shaking', 0, 14, 0, 'family+2'],
          ['It didn’t. You have each other', 0, 3, 0],
        ],
        winThen: 'lines',
      },
    ],
    ['Adopt', -26, 9, 'family+2 good+2', { then: 'adopt' }],
    ['Stop, and be two', 0, 12, 'world+1 joy+1', { loses: 'trying' }],
  ]),
  adopt: card(
    'The phone rings',
    'There’s a child. Four years old, likes trucks, doesn’t like peas. Can you come today?',
    [
      ['Run', 0, 16, 'family+3 good+1', { gives: 'kid', old: 4, pay: -6 }],
      ['Buy a truck first, then run', -8, 17, 'family+3 joy+1', { gives: 'kid', old: 4, pay: -6 }],
      ['We’re not ready', 0, -10, 'family-3 career+1', { loses: 'trying' }],
    ],
  ),
  // A mini game: both of you tap to get there in time.
  birth: {
    title: 'It’s time. It’s NOW',
    story:
      'It’s 4 am, the bag isn’t packed and the taxi driver is more scared than you are. Tap as fast as you can to get to the hospital!',
    game: 'mash',
    birth: true,
    options: [],
  },
  name: card('Hello, you', 'Three kilos, very loud, perfect. The nurse is holding a pen. What’s the name?', [
    ['Ruhi', 0, 12, 'family+2', { gives: 'kid', pay: -8 }],
    ['Kiaan', 0, 12, 'family+2', { gives: 'kid', pay: -8 }],
    ['Zuri', 0, 12, 'family+2', { gives: 'kid', pay: -8 }],
  ]),
  resent: card(
    '“I used to have a career”',
    'It came out during an argument about yoghurt. Now neither of you can unhear it.',
    [
      ['Swap. Your turn at home', 0, 9, 'good+1 family+1'],
      ['Go back to work, pay for help', -40, 5, 'career+3 family-1', { pay: 10 }],
      ['“You chose this”', 0, -16, 'family-1'],
    ],
  ),
  diary: card(
    '{kid} knows you read it',
    'The messages were about being lonely. Now {kid} is lonely and furious.',
    [
      ['Say sorry. Really say it', 0, 8, 'family+2'],
      ['“We’re your parents”', 0, -7, 'family-1'],
      ['Take {kid} away for a few days', -28, 9, 'family+2 world+1', { to: 'hills' }],
    ],
    { needs: 'kid' },
  ),
  father: card(
    'Dad went out for milk',
    'That was at nine this morning. It’s dark now. He was found at his old school, waiting for the bell.',
    [
      ['He’s moving in. Today', -10, 5, 'family+3 joy-1', { gives: 'parents', pay: -8 }],
      ['Find the best home there is', -80, 1, 'family+1'],
      ['Take shifts with your siblings', 0, -2, 'family+2 career-1'],
    ],
  ),
  statement: card(
    'Line 47',
    'The joint account sends a statement now. Line 47 says ₹18,000. Line 47 says “MISC”.',
    [
      ['“What is MISC?”', 0, -7, 'home+1'],
      ['Admit to a MISC of your own', 0, 8, 'joy+1'],
      ['Go back to separate accounts', 0, -3, 'career+1 home-1'],
    ],
  ),
  loan: card(
    'They bring it up. Constantly',
    'The family who lent you money now have opinions. On your curtains, your job, and your haircut.',
    [
      ['Pay them back tomorrow', -58, 9, 'home+1'],
      ['Smile and nod', 0, -7, 'family+1'],
      ['Tell them exactly what you think', 0, 4, 'family-3 joy+1'],
    ],
  ),
  wallet: card(
    'Remember the envelope?',
    'It paid for an operation. She’s fine. She’s at your door with her whole family and a lot of sweets.',
    [
      ['Invite everyone in', -6, 13, 'good+2 family+1'],
      ['Accept one sweet, cry later', 0, 9, 'good+1'],
      ['Offer her a job', 0, 6, 'good+3 career+1'],
    ],
  ),
  guilt: card(
    'There’s a poster on the bus',
    'It has a photo of an old man. It says: “Lost: an envelope. It was for my wife.”',
    [
      ['Give it all back, and more', -80, 9, 'good+4'],
      ['Post it back without a name', -65, 2, 'good+2'],
      ['Take a different bus', 0, -14, 'good-2'],
    ],
  ),
  tax: card(
    'A letter with a window in it',
    'They’d like to discuss a few things you “forgot”. They’ve underlined some of them.',
    [
      ['Pay it all, with the fine', -95, 1, 'good+1'],
      [
        'Blame the accountant',
        -20,
        -3,
        'good-1',
        { risk: [0.45, ['He winked himself into prison', 0, 2, 0], ['He kept your emails', -120, -7, 0]] },
      ],
      ['Work something out in instalments', -30, -3, '', { pay: -10 }],
    ],
  ),
  told: card(
    'She knew',
    'She’s known for a year. She was waiting to see which of her friends would tell her. You did.',
    [
      ['Give her your spare room', -8, 4, 'good+2 joy+1'],
      ['Take her dancing', -18, 9, 'joy+3'],
      ['Help her find a lawyer', -20, 5, 'good+3'],
    ],
  ),
  knew: card('“You knew?”', 'She found out. Then she found out that you’d known for months.', [
    ['Beg her to forgive you', 0, -2, 'good+1 joy-1'],
    ['“We didn’t want to interfere”', 0, -8, 'joy-3'],
    ['Look at each other: would you tell me?', 0, 10, 'family+1 joy-2'],
  ]),
  ex: card(
    'Someone posted a photo',
    'It’s from the wedding. {who} is dancing with the ex’s very handsome brother. {who} looks happy. That’s the problem.',
    [
      ['Talk about it', 0, 7],
      ['Scroll through every photo, twice', 0, -11],
      ['Go dancing tomorrow. The two of us', -16, 11, 'joy+2'],
    ],
  ),
  dry: card('One hundred days', '{who} hasn’t had a drink in a hundred days. Tonight there’s a party.', [
    ['Skip the party together', 0, 11, 'joy-1 family+1'],
    ['Go, and leave at ten', 0, 6, 'joy+1'],
    [
      '{who} goes alone. We trust {who}',
      0,
      0,
      '',
      { risk: [0.7, ['Day one hundred and one', 0, 13, 0, 'good+1'], ['Day one', 0, -9, 0]] },
    ],
  ]),
  panic: card('It didn’t pass', '{who} hasn’t left the flat in nine days and says everything’s fine.', [
    ['Cancel everything and get help', -44, 13, 'family+2 career-1'],
    ['Go away somewhere quiet', -30, 10, 'world+1', { to: 'hills' }],
    ['Tell {who} to be strong', 0, -14],
  ]),
  lump: card(
    '{other} found the hospital letter',
    '{who} has known for weeks. {other} isn’t angry about the illness. {other} is angry about the weeks.',
    [
      ['Do the treatment, side by side', -70, 12, 'family+2'],
      ['Do the treatment, still not talking', -70, -7],
      ['Promise: no more brave secrets', -76, 14, 'family+1'],
    ],
  ),
  heart: card(
    'The lift was broken',
    'So {who} took the stairs. You’re in an ambulance. {other} is holding {who}’s shoe for some reason.',
    [
      ['Stop working. Both of you', -60, 12, 'joy+2 family+1 career-3', { pay: -14 }],
      ['Best surgeon in the country', -120, 8, 'family+1'],
      ['Make a list of everything unsaid', -40, 15, 'us+1'],
    ],
  ),
  chat: card(
    'It was a surprise party',
    'You read four hundred messages. They were planning your birthday. Now you have to act surprised.',
    [
      ['Confess, in tears', 0, 8],
      ['Act your heart out', 0, 3, 'joy+2'],
      ['Say reading it was “still justified”', 0, -12],
    ],
  ),
  number: card(
    'The number called again',
    'This time {other} picked up. It’s {who}’s half-sister. Nobody knew there was a half-sister.',
    [
      ['Invite her for dinner', -10, 9, 'family+3'],
      ['“Why didn’t you just ask me?”', 0, -4, 'family+1'],
      ['Help her find the rest of the family', -26, 7, 'family+2 world+1', { to: 'india' }],
    ],
  ),
  towels: card(
    'The chair has won',
    'The clothes chair now has its own clothes chair. There is one folded towel left. It’s crying.',
    [
      ['Get a bigger place', -46, 7, 'home+3'],
      ['Draw a line down the middle of the room', 0, -5, 'home+1'],
      ['Learn to love the chair', 0, 8, 'joy+1'],
    ],
  ),
  paper: card(
    '“Family only”',
    'One of you is in hospital. It’s not serious. But the nurse asks if you’re married, and closes the door.',
    [
      ['Get married in the hospital', -8, 16, 'family+2 joy+1', { gives: 'married' }],
      ['Fight the hospital’s rules', -14, 6, 'good+3'],
      ['Wait outside all night', 0, 9],
    ],
    { not: 'married' },
  ),
  colleague: card(
    'Dinner for three',
    'The colleague is lovely. Funny, kind, single. And after two glasses of wine, very honest about {who}.',
    [
      ['Laugh it off, then talk at home', 0, 6],
      ['Ask them to leave', 0, 2, 'joy-1 career-1'],
      ['Find them a date', -10, 9, 'joy+2 good+1'],
    ],
  ),
  funeral: card(
    'He didn’t make it to next year',
    'That was the news he hadn’t told anyone. The van is still parked outside his house.',
    [
      ['Take the trip anyway. All six stops', -30, 13, 'joy+2 good+1', { to: 'india' }],
      ['Give the speech at his funeral', 0, 8, 'good+2'],
      ['Never say “next year” again', 0, 10, 'joy+2 career-1'],
    ],
  ),
}
for (const [type, list] of Object.entries(events)) list.forEach((e, i) => (e.id = type + i))
for (const [key, e] of Object.entries(sequels)) e.id = key
