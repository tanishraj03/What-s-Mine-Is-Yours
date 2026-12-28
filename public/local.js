// What makes each city different: two dilemmas that could only happen there, and its own version of a
// mini game: [which game, title, story]. Same order as cities.js.
import { card } from './events.js'

const place = (first, second, [game, title, story]) => ({
  cards: [card(...first), card(...second)],
  game: { game, title, story },
})

export const places = [
  // Bengaluru
  place(
    [
      'The Silk Board proposal',
      'You’ve been stuck in traffic for two hours. A start-up founder in the next car has rolled down the window and offered {who} a job.',
      [
        ['Get in the other car', 0, -4, 'career+3', { pay: 12 }],
        [
          'Offer to swap seats and pitch your own idea',
          -10,
          4,
          'career+2 joy+1',
          {
            risk: [
              0.5,
              ['Funded before the flyover', 80, 5, 0, 'career+1'],
              ['The light turned green', 0, 0, 0],
            ],
          },
        ],
        ['Wind up the window and sing', 0, 9, 'joy+2'],
      ],
    ],
    [
      'The landlord’s list',
      'The perfect flat in Indiranagar. The landlord has rules: no meat, no guests after nine, and “only properly married couples”.',
      [
        ['Lie. Wear rings', -20, -2, 'home+2 good-1'],
        [
          'Argue with him, politely, for an hour',
          0,
          6,
          'good+2',
          {
            risk: [
              0.35,
              ['His wife took your side. You got the flat', -20, 9, 0, 'home+3'],
              ['He’s calling your parents', 0, -4, 0, 'family-1'],
            ],
          },
        ],
        ['Find somewhere worse, but free', -10, 5, 'joy+2 home+1'],
      ],
    ],
    [
      'traffic',
      'Silk Board, 6 pm',
      'Four hundred scooters, two hundred cars and one signal that doesn’t work.',
    ],
  ),
  // Mulki
  place(
    [
      'Quit and surf',
      'The surf camp needs two people for the season. Free waves, free fish, almost no money.',
      [
        ['Tell the office we’ve drowned', 10, 11, 'joy+3 career-2', { pay: -6 }],
        ['Weekends only', -10, 6, 'joy+2'],
        ['One of us has to be sensible', 0, -6, 'career+2 joy-1'],
      ],
    ],
    [
      'The resort men',
      'Men in shoes are measuring the beach. They’ll pay your friends well for their land. Your friends asked what you’d do.',
      [
        ['“Sell. It’s life-changing money”', 0, -2, 'career+1 good-2'],
        ['“Don’t. We’ll help you fight”', -26, 6, 'good+3'],
        ['Buy a small piece yourselves', -80, 5, 'home+3', { gives: 'home' }],
      ],
    ],
    ['hop', 'The coconut tree', 'The best ones are at the top. Obviously.'],
  ),
  // Mumbai
  place(
    [
      'One room, sea view',
      'It’s 180 square feet. The shower is above the toilet. But if you lean out far enough, there’s the sea.',
      [
        ['Take it. Lean out every morning', -85, 6, 'home+3 joy+1', { gives: 'home' }],
        ['A proper flat, two hours away', -40, -4, 'home+2 family+1'],
        ['Share with six actors', 10, 2, 'joy+2 home-1'],
      ],
    ],
    [
      'The audition',
      'A casting director stopped {who} outside a vada pav stall. It’s a kissing scene. The co-star is extremely attractive.',
      [
        ['Do it. It’s art', 45, -10, 'career+2 joy+1'],
        ['{other} must be on set', 25, 1, 'career+1'],
        ['Turn down fame for a vada pav', 0, 8, 'family+1 joy+1'],
      ],
    ],
    ['cricket', 'Gully cricket', 'The whole lane has stopped to watch. Don’t break Mrs D’Souza’s window.'],
  ),
  // Munnar
  place(
    [
      'The picker’s daughter',
      'She’s fourteen, top of her class, and starts work in the tea fields on Monday.',
      [
        ['Pay for her school', -44, 7, 'good+4'],
        [
          'Talk to the estate manager',
          0,
          2,
          'good+1',
          {
            risk: [
              0.4,
              ['He gave every child a scholarship', 0, 9, 0, 'good+3'],
              ['He asked you to leave', 0, -3, 0],
            ],
          },
        ],
        ['It isn’t our place to interfere', 0, -7, 'good-2'],
      ],
    ],
    [
      'No signal',
      'You’ve been in the clouds for three days with no internet. {other} is happier than {who} has seen in years.',
      [
        ['Stay another month', -20, 12, 'joy+2 career-2'],
        ['Buy a little land here', -90, 9, 'home+3 joy+1 career-1'],
        ['Climb a hill to check email', 14, -9, 'career+1'],
      ],
    ],
    [
      'catch',
      'The tea estate picnic',
      'It’s windy on the hill and lunch is getting away. Don’t catch the chillies.',
    ],
  ),
  // Udaipur
  place(
    [
      'The wedding upstairs',
      'You’re planning a millionaire’s wedding on the lake. The bride is crying in the kitchen. She doesn’t want to do it.',
      [
        ['Help her climb out of the window', -30, 8, 'good+3 career-2'],
        ['Tell her everyone feels like that', 70, -8, 'good-3 career+2'],
        ['Sit with her until she decides', 0, 6, 'good+2'],
      ],
    ],
    [
      'The prince’s offer',
      'A minor prince wants to sell you one tower of his palace. It has bats, no roof and an amazing view.',
      [
        ['Buy the tower. And the bats', -140, 10, 'home+4 joy+1', { gives: 'home' }],
        ['Turn it into a guest house with him', -60, 3, 'career+2 home+1', { pay: 12 }],
        ['Have your photo taken in it', -4, 5, 'joy+1'],
      ],
    ],
    [
      'maze',
      'Lost in the City Palace',
      'The tour left without you. There are eleven courtyards and one exit.',
    ],
  ),
  // Goa
  place(
    [
      'We came for three days',
      'That was five weeks ago. Your boss has started using full stops in messages.',
      [
        ['Resign from a hammock', 0, 11, 'joy+3 career-3', { pay: -12 }],
        ['Open a beach shack', -80, 6, 'joy+2 career+1', { gives: 'business', pay: 12 }],
        ['Fly home tonight', -14, -6, 'career+2'],
      ],
    ],
    [
      'Full moon',
      'There’s a party in the jungle. {who} wants to go. {other} wants to be asleep by ten. Your taxi is waiting.',
      [
        ['Go together until sunrise', -16, 9, 'joy+3'],
        ['{who} goes alone', -10, -8, 'joy+2'],
        ['Both asleep by ten', 0, 4, 'family+1'],
      ],
    ],
    ['hop', 'Up the lighthouse', 'The sun sets in under a minute and the stairs are missing.'],
  ),
  // Delhi
  place(
    [
      '“Do you know who my father is?”',
      'His car hit your friend’s auto-rickshaw. He’s offering cash. His father really is somebody.',
      [
        ['Take the cash for your friend', 40, -5, 'good-1'],
        [
          'Go to the police and stay there',
          -10,
          6,
          'good+3 career-1',
          {
            risk: [
              0.45,
              ['He apologised on the evening news', 0, 9, 0, 'good+1'],
              ['Your friend lost his licence', -20, -4, 0],
            ],
          },
        ],
        ['Film everything and post it', 0, 2, 'good+2 joy+1'],
      ],
    ],
    [
      'You can’t see the Fort today',
      'The air is so bad that {who} coughs in sleep. {who}’s job is here. The mountains are not.',
      [
        ['Leave the city for good', -30, 7, 'joy+1 family+1 career-1', { to: 'hills', mode: 'move' }],
        ['Buy air purifiers and stay', -36, 0, 'career+2'],
        ['Plant a thousand trees', -22, 7, 'good+3'],
      ],
    ],
    ['kite', 'Independence Day kites', 'Every roof in Old Delhi has one up. Yours has to stay up longest.'],
  ),
  // Kolkata
  place(
    [
      'The house on the corner',
      'Your great-aunt’s crumbling mansion. Forty-one relatives own it. A developer wants an answer by Durga Puja.',
      [
        [
          'Convince all 41 to save it',
          -30,
          5,
          'home+2 family+2',
          {
            risk: [
              0.4,
              ['All 41 signed. A miracle', 0, 12, 0, 'home+2 family+2'],
              ['Forty signed. One won’t', 0, -5, 0],
            ],
          },
        ],
        ['Take your share of the money', 95, -4, 'home+1 family-2'],
        ['One last party in every room', -26, 10, 'joy+2 family+1'],
      ],
    ],
    [
      'The adda',
      'It’s 2 am in a coffee house. Eleven strangers are debating whether love is just habit. They’ve asked you two.',
      [
        ['“Yes. The best habit there is”', 0, 11, 'joy+1'],
        [
          'Take opposite sides',
          0,
          0,
          'joy+2',
          {
            risk: [
              0.55,
              ['The whole room applauded', 0, 9, 0],
              ['You’re still arguing in the taxi', 0, -9, 0],
            ],
          },
        ],
        ['Order more fish fry', -5, 5, 'joy+1'],
      ],
    ],
    ['snake', 'The longest tram', 'It started with one carriage. Everybody in Kolkata wants to get on.'],
  ),
  // Varanasi
  place(
    [
      'The fortune teller',
      'He looks at both your palms. He goes quiet. “One of you,” he says, “will leave first.” He won’t say how he means it.',
      [
        ['Ask him which one', -5, -9],
        ['Hold hands and walk away', 0, 11, 'family+1 joy+1'],
        ['Write each other a letter to open later', 0, 13, 'us+1'],
      ],
    ],
    [
      'The widow on the steps',
      'She came here to die. That was nineteen years ago. She’d quite like to see the sea instead.',
      [
        ['Take her to see the sea', -34, 9, 'good+3 world+1', { to: 'beach' }],
        ['Sit with her every evening', 0, 6, 'good+2'],
        ['Give her some money', -10, 0, 'good+1'],
      ],
    ],
    [
      'mancala',
      'Seeds on the ghat',
      'An old man has set out the cups. He’s seen better players than you two.',
    ],
  ),
  // Jaipur
  place(
    [
      'The emerald',
      'You found it in a second-hand coat. The jeweller has offered a lot, very fast. His hands are shaking.',
      [
        ['Take his money', 85, 1, 'home+1'],
        [
          'Get it checked somewhere else',
          -6,
          0,
          '',
          {
            risk: [
              0.5,
              ['It’s a Mughal emerald', 170, 5, 0, 'home+2'],
              ['It’s a very nice piece of glass', 0, 1, 0],
            ],
          },
        ],
        ['Find who the coat belonged to', -8, 6, 'good+3'],
      ],
    ],
    [
      'One more small gift',
      'Your cousin’s wedding is tomorrow. The groom’s family just asked for “one more small gift”: a car.',
      [
        ['Stop the wedding', 0, 6, 'good+4 family-2'],
        ['Buy the car so she can be happy', -90, -9, 'family+2 good-2'],
        ['Ask your cousin what she wants', 0, 9, 'good+2 family+1'],
      ],
    ],
    ['kite', 'Makar Sankranti', 'It’s kite festival and the sky is full. Find a way through.'],
  ),
  // Leh
  place(
    [
      'The pass is closing',
      'Snow is coming. The last bus down leaves in an hour. If you miss it, you’re here until spring.',
      [
        ['Miss it on purpose', -20, 13, 'joy+2 world+1 career-2'],
        ['Run for the bus', 0, 0, 'career+1'],
        ['{who} stays, {other} goes', 0, -9, 'me+2 you+1'],
      ],
    ],
    [
      'The monk’s question',
      '“If you could keep only one,” he asks, “your plans, or each other?” He’s smiling. He has all day.',
      [
        ['“Each other”', 0, 13, 'me-1 you-1'],
        ['“Our plans are how we love each other”', 0, 5, 'me+1 you+1'],
        ['“Is this a trick?”', 0, 3, 'joy+1'],
      ],
    ],
    ['ice', 'Pangong in March', 'People say you can still walk on the lake. People say a lot of things.'],
  ),
  // Hampi
  place(
    [
      'The boulder',
      'Someone has carved “R + S 1987” into a 600-year-old temple. {who} is holding a key and looking thoughtful.',
      [
        ['Carve your initials too', 0, 5, 'joy+1 good-3'],
        ['Report it and help with the cleaning', -4, 5, 'good+3'],
        ['Find R and S', -16, 9, 'joy+2 world+1'],
      ],
    ],
    [
      'Live like it’s 1520',
      'A theatre group is living in the ruins for a month. No phones, no money, one goat.',
      [
        ['Join them. Love the goat', 0, 11, 'joy+3 career-2'],
        ['Film a documentary about them', -20, 1, 'career+3', { pay: 6 }],
        ['Bring them pizza', -8, 5, 'good+1 joy+1'],
      ],
    ],
    [
      'gems',
      'The buried bazaar',
      'They sold diamonds on this street five hundred years ago. A few got dropped.',
    ],
  ),
  // Tokyo
  place(
    [
      'The rented family',
      'An agency in Tokyo rents out relatives. A lonely old man would like to hire you as his children, every Sunday.',
      [
        ['Say yes, and refuse the money', 0, 8, 'good+3 family+1'],
        ['It’s a job. Take the job', 34, -2, 'career+1', { pay: 6 }],
        ['This is too sad', 0, -4],
      ],
    ],
    [
      'The last train',
      'You missed it. Tokyo is asleep. {who} wants to walk eleven kilometres home. {other}’s shoes say no.',
      [
        ['Walk. Carry the shoes', 0, 12, 'joy+2 world+1'],
        ['A capsule hotel. Separate capsules', -14, -5, 'world+1'],
        ['Karaoke until the first train', -20, 9, 'joy+3'],
      ],
    ],
    ['tower', 'Tokyo, going up', 'The site is the size of a parking space. So: up.'],
  ),
  // Paris
  place(
    [
      'She’s painting {who}',
      'A painter wants {who} to pose. Every day for a month. She has asked if {other} could “not be there”.',
      [
        ['Pose', 40, -10, 'joy+1 career+1 me+1'],
        ['Pose together', 14, 9, 'joy+2'],
        ['Learn to paint each other instead', -16, 11, 'joy+2'],
      ],
    ],
    [
      'The honest waiter',
      '“You are not happy,” he says, putting down the menus. “Or you are happy and you do not know it. Which?”',
      [
        [
          'Answer him, truthfully',
          0,
          0,
          '',
          {
            risk: [
              0.6,
              ['You were. You just hadn’t noticed', 0, 14, 0],
              ['Neither of you ate very much', 0, -10, 0],
            ],
          },
        ],
        ['“Two onion soups, please”', -8, 3, 'joy+1'],
        ['Leave, and shout about it by the river', 0, 6, 'world+1'],
      ],
    ],
    ['pairs', 'The macaron box', 'She arranged them by flavour. You closed the lid too fast.'],
  ),
  // New York
  place(
    [
      'The room is a cupboard',
      'It’s $2,400 a month. The bed folds into the oven. {who} says this is where people become somebody.',
      [
        ['Stay and become somebody', -60, -6, 'career+4 home-1', { pay: 10 }],
        ['Give it three months', -30, 2, 'career+2 world+1'],
        ['Be somebody somewhere with a window', 0, 6, 'home+1 joy+1 career-1'],
      ],
    ],
    [
      'A tip of $10,000',
      'You waited tables for one night. A drunk man left this under his plate, then forgot his coat.',
      [
        ['Run after him', 10, 5, 'good+2'],
        ['Split it with the whole kitchen', 40, 8, 'good+2 joy+1'],
        ['Keep it. This is New York', 170, -8, 'good-3 career+1'],
      ],
    ],
    ['tower', 'One more floor', 'It’s Manhattan. Nobody ever stopped at enough.'],
  ),
  // London
  place(
    [
      'The visa runs out on Friday',
      '{who} can stay in London. {other} can’t. There’s one form that would fix it, and it’s a marriage certificate.',
      [
        ['Marry this week, in raincoats', -26, 9, 'family+1 world+1', { gives: 'married' }],
        ['Leave together', -10, 7, 'career-1 family+1'],
        ['{who} stays. {other} flies home', 30, -14, 'career+3', { pay: 8, then: 'distance' }],
      ],
    ],
    [
      'Tea with a very old lord',
      'He’s showing you his collection. Half of it is from India. “Found it,” he says. “In 1911.”',
      [
        ['“Found it where, exactly?”', 0, 7, 'good+2'],
        [
          'Slip a small statue into your bag',
          0,
          3,
          'good+1',
          {
            risk: [
              0.5,
              ['It’s back in its temple', 0, 11, 0, 'good+3'],
              ['He counts them nightly', -70, -6, 0],
            ],
          },
        ],
        ['Compliment the scones', 0, -5, 'career+1 good-1'],
      ],
    ],
    ['traffic', 'The wrong side of the road', 'You hired the car. You did not think about the buses.'],
  ),
  // Istanbul
  place(
    [
      'The carpet seller',
      'Eleven teas later, he offers you the best carpet in the shop and a partnership. “You two argue beautifully,” he says.',
      [
        ['Become carpet people', -70, 4, 'career+2 world+1', { gives: 'business', pay: 16 }],
        ['Buy the carpet', -38, 5, 'home+2'],
        ['Have a twelfth tea', 0, 6, 'joy+1'],
      ],
    ],
    [
      'Forty cats',
      'The cat lady of your street is moving to Izmir. She’s left you a list. It has forty names on it.',
      [
        ['Feed all forty', -16, 7, 'good+3', { pay: -4 }],
        ['Adopt the one with no name', -10, 12, 'family+1', { gives: 'pet' }],
        ['Find each one a home', -8, 4, 'good+2 joy-1'],
      ],
    ],
    ['maze', 'The Grand Bazaar', 'Four thousand shops. You came in for one lamp.'],
  ),
  // Cairo
  place(
    [
      'Something under the floor',
      'You’re renovating. Your shovel hits stone. There are painted steps going down.',
      [
        ['Call the museum', 20, 5, 'good+3'],
        [
          'Go down first, just to look',
          0,
          0,
          'world+2',
          {
            risk: [
              0.5,
              ['You’re the first in 3,000 years', 60, 12, 0, 'world+1'],
              ['You’re stuck for nine hours', -30, 3, 0],
            ],
          },
        ],
        ['Cover it and never speak of it', 0, -5, 'home+2 good-2'],
      ],
    ],
    [
      'The guide’s son',
      'He’s ten and speaks seven languages, all from tourists. He asks if there’s a school where you live.',
      [
        ['Pay for his school here', -46, 8, 'good+4'],
        ['Teach him every evening you’re here', 0, 6, 'good+2'],
        ['Buy ten postcards', -5, -2, 'good+1'],
      ],
    ],
    ['gems', 'The dig', 'The professor has gone for tea. The brushes are right there.'],
  ),
  // Bali
  place(
    [
      'Find yourself',
      'A retreat costs ₹90,000 a week. A woman called Moonbeam says one of you has “blocked energy”. She’s looking at {other}.',
      [
        ['Unblock {other}', -84, 4, 'you+3'],
        ['Defend {other}’s energy', 0, 10, 'joy+1'],
        ['Start a cheaper retreat next door', -50, -1, 'career+3 good-1', { gives: 'business', pay: 14 }],
      ],
    ],
    [
      'The laptop people',
      'Everyone here works from a beach. Rent has doubled. The family next door is moving out because of it.',
      [
        ['Stay. We’re part of it now', 0, -4, 'world+3 joy+1 good-2', { pay: 6 }],
        ['Pay the family’s rent', -44, 7, 'good+3'],
        ['Leave, and leave it nicer', -10, 5, 'good+2 world+1'],
      ],
    ],
    ['catch', 'Fruit offerings', 'The monkeys are throwing it back at you.'],
  ),
  // Rio
  place(
    [
      'The samba school',
      'They’re one dancer short for Carnival. The costume is eleven feathers. {who} is the right size.',
      [
        ['Wear the feathers', -14, 9, 'joy+3 world+1'],
        ['Both of you. Twenty-two feathers', -24, 14, 'joy+3'],
        ['Sell drinks to the crowd', 36, -3, 'career+1 joy+1'],
      ],
    ],
    [
      'The boy with your camera',
      'He’s maybe twelve. He took it off the table and ran. Now he’s stopped, and he’s holding it out to you. He’s hungry.',
      [
        ['Buy him lunch. Then another', -10, 9, 'good+3'],
        ['Take it back and leave', 0, -3, 'good-1'],
        ['Give him the camera', -34, 8, 'good+3 joy+1'],
      ],
    ],
    ['bricks', 'Free kick on Copacabana', 'They’ve built a wall. You’ve got a ball.'],
  ),
  // Reykjavik
  place(
    [
      'Six months of night',
      'The sun won’t properly rise until February. {other} loves it. {who} cried at a lamp.',
      [
        ['Stay for {other}', 0, 2, 'you+3 me-1'],
        ['Leave for {who}', -30, 2, 'me+2 you-1', { to: 'beach' }],
        ['Buy a very, very big lamp', -26, 9, 'home+1 joy+1'],
      ],
    ],
    [
      'Everyone’s related',
      'There’s an app here that tells you if you’re cousins. Your friends are daring you both to check.',
      [
        ['Check', 0, 7, 'joy+2'],
        ['Some things are better not known', 0, 4, 'family+1'],
        ['Check everyone else’s', 0, 1, 'joy+2 good-1'],
      ],
    ],
    ['ice', 'The glacier lagoon', 'The guide said stay on the path. There is no path.'],
  ),
  // Santorini
  place(
    [
      'Someone else’s proposal',
      'He’s down on one knee, at sunset. She’s looking straight at {who}. They used to date.',
      [
        ['Clap loudly', 0, 5, 'joy+1'],
        ['Leave by the back stairs, running', 0, 8, 'world+1 joy+1'],
        ['Stay for “just one drink” with them', -14, -10, 'joy+1'],
      ],
    ],
    [
      'The donkey',
      'He carries tourists up 588 steps, eight times a day. He has very long eyelashes and he looks tired.',
      [
        ['Buy the donkey', -48, 9, 'good+3 joy+1'],
        ['Walk up. All 588', 0, 5, 'good+1'],
        ['Ride him. It’s on the list', -8, -5, 'world+2 good-2'],
      ],
    ],
    ['hop', '588 steps', 'The sunset is at the top. You’re at the bottom.'],
  ),
  // Dubai
  place(
    [
      'Tax-free',
      'They’ll triple {who}’s salary. The flat is on floor 74. You’d see your families once a year.',
      [
        ['Sign', 60, -10, 'career+3 home+1 family-3', { pay: 24 }],
        ['Two years, not a day more', 30, -4, 'career+2 family-1', { pay: 12 }],
        ['There’s no mango tree on floor 74', 0, 8, 'family+2 career-1'],
      ],
    ],
    [
      'The man who cleans the pool',
      'His employer has had his passport for three years. He told you by accident. He’s begging you to forget it.',
      [
        ['Get a lawyer, quietly', -50, 6, 'good+4'],
        [
          'Talk to the employer',
          0,
          0,
          'good+2',
          {
            risk: [
              0.4,
              ['He handed it back, red-faced', 0, 8, 0, 'good+1'],
              ['Your friend lost his job', -10, -9, 0, 'good-1'],
            ],
          },
        ],
        ['Forget it, like he asked', 0, -8, 'good-3'],
      ],
    ],
    ['tower', 'The tallest one yet', 'Dubai has asked for something bigger. Again.'],
  ),
  // Sydney
  place(
    [
      'The good life',
      'Barbecue, beach, home by five. It’s perfect. {who} has started to feel strangely guilty.',
      [
        ['Bring both families over', -90, 5, 'family+3 home+1'],
        ['Enjoy it. Guilt is not a hobby', 0, 7, 'joy+3 family-1'],
        ['Go back. It isn’t ours', -20, 1, 'family+2 joy-1'],
      ],
    ],
    [
      'Two tickets to the opera',
      '{who} booked it months ago. {other} fell asleep before the singing started. {other} is now snoring. In tune.',
      [
        ['Let {other} sleep', 0, 8, 'joy+1'],
        ['A sharp elbow', 0, -5, 'world+1'],
        ['Join in', 0, 9, 'joy+2 good-1'],
      ],
    ],
    ['cricket', 'Backyard cricket', 'It’s Sydney, it’s summer, and the bin is the wicket.'],
  ),
]
places.forEach((p, i) => p.cards.forEach((e, n) => (e.id = 'local' + n + '@' + i)))
