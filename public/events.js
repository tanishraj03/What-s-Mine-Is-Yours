// Every situation in the game that isn't tied to one city. Money is in thousands of rupees.
//
// card(title, story, options, { age: [from, to], needs, not })
//   age    only appears while the pair is this old
//   needs  only appears once your household has this: 'kid', 'pet', 'parents', 'home' or 'business'
//   not    only appears while it doesn't
//   kid    only appears while the child has been with you this many years
// Text can mention {who} (whose turn it is), {other}, {kid}, {pet}, {city} and {home}.
import { o } from './cities.js'

const card = (title, story, options, rules = {}) => ({ title, story, options, ...rules })
// Joins or changes the household
const gives = (thing, option) => ({ ...option, gives: thing })
// {who} gets a new job title. Income is the change per payday.
const job = (title, text, cash, bond, income, tag = 'work') => ({
  ...o(text, cash, bond, tag, income),
  job: title,
})
// A gamble: [text, cash, bond, income] for each outcome
const risk = (text, chance, win, lose, tag = '', extra = {}) => {
  const side = ([label, cash = 0, bond = 0, income = 0]) => ({ text: label, cash, bond, income })
  return { ...o(text, 0, 0, tag), risk: { chance, win: side(win), lose: side(lose) }, ...extra }
}
// Goes somewhere. 'to' is a city number or a region that stays a surprise until both of you commit.
export const to = (place, text, cash, bond, income = 0) => ({
  ...o(text, cash, bond, 'trip', income),
  to: place,
})

const any = [21, 65]

export const events = {
  career: [
    card(
      'Same desk, two years on',
      '{who} has been at the same desk for two years. A recruiter just sent a message.',
      [
        o('Take the new job', 0, -6, 'work', 12),
        risk(
          'Use it to ask for a raise',
          0.5,
          ['They matched the offer', 0, 2, 10],
          ['Your boss laughed', 0, -4],
        ),
        o('Stay where the friends are', 0, 5),
      ],
      { age: [21, 38] },
    ),
    card(
      'Flour on the laptop',
      '{who} wants to leave the office and train as a pastry chef. The course takes six months.',
      [
        job('Pastry chef', 'Quit and enrol', -70, 6, 20),
        o('Take evening classes', -28, -4, 'work', 8),
        o('Bake at weekends', -4, 5, 'fun'),
      ],
      { age: [22, 50] },
    ),
    card(
      'Half the pay, all the shares',
      'A friend’s start-up wants {who}. The salary is tiny. The dream is huge.',
      [
        risk(
          'Join the start-up',
          0.4,
          ['It got bought. Shares paid out', 150, 6],
          ['It folded in a year', -30, -5],
          'work',
          { job: 'Start-up veteran' },
        ),
        o('Advise at weekends', 12, -3, 'work', 4),
        o('Wish them luck', 0, 2),
      ],
      { age: [21, 48] },
    ),
    card(
      'A meeting with no agenda',
      '{who}’s whole team has been let go. There’s a small payout and a cardboard box.',
      [
        o('Grab the first job going', 24, -3, 'work', -8),
        risk(
          'Go freelance',
          0.6,
          ['Clients came quickly', 10, 2, 14],
          ['A slow, worrying year', -20, -4, -8],
          'work',
          { job: 'Freelancer' },
        ),
        o('Take a month off together', -18, 12, 'fun', -4),
      ],
      { age: [24, 60] },
    ),
    card(
      'The corner office',
      '{who} has been offered the top job. It comes with a big desk and very late nights.',
      [
        job('Head of department', 'Take the top job', 20, -17, 30),
        o('Share the role with a colleague', 0, -4, 'work', 12),
        o('Say no and be home for dinner', 0, 8),
      ],
      { age: [32, 58] },
    ),
    card(
      'Spreadsheets or seedlings',
      '{who} is good with numbers and happy with plants. Only one of those is a career so far.',
      [
        gives('business', job('Plant nursery owner', 'Open a plant nursery', -88, 7, 22, 'build')),
        o('Drop to four days a week', 0, 9, '', -10),
        o('Collect the yearly bonus and stay', 28, -5, 'work'),
      ],
      { age: [27, 56] },
    ),
    card(
      'Room 12B needs a teacher',
      'The school down the road is short of a teacher. {who} would be brilliant. The pay would not.',
      [
        job('Teacher', 'Become a teacher', 0, 14, -8),
        o('Teach one evening a week', 0, 3, 'work', 4),
        o('Donate books instead', -8, 3),
      ],
      { age: [24, 60] },
    ),
    card(
      'Whose idea was it?',
      'A colleague just presented {who}’s idea as their own. The boss loved it.',
      [
        risk(
          'Speak up in the meeting',
          0.55,
          ['Credit, and a promotion', 0, 3, 14],
          ['A very awkward silence', 0, -6],
        ),
        o('Let it go', 0, -4),
        o('Quietly look for a new job', -6, -1, 'work', 6),
      ],
      { age: [22, 55] },
    ),
    card(
      'The night shift',
      'An overseas client will pay {who} double for working nights. You’d mostly meet at breakfast.',
      [
        o('Take the contract', 36, -13, 'work', 10),
        o('Do alternate weeks', 12, -4, 'work', 4),
        o('Keep the evenings free', 0, 7, 'fun'),
      ],
      { age: [21, 50] },
    ),
    card(
      'A bigger title, a bigger suitcase',
      'There’s a promotion for {who}, but it means being on the road most weeks.',
      [
        o('Take the promotion', 20, -14, 'work', 18),
        o('Ask to do it from home', 0, 3, 'work', 6),
        to('any', 'Take it and travel together', -28, 7, 6),
      ],
      { age: [26, 58] },
    ),
    card(
      'Work from anywhere',
      '{who}’s boss says it doesn’t matter where the laptop is.',
      [
        to('any', 'Work from a brand new city', -16, 7),
        o('Work from the sofa', 0, 6),
        o('Go in anyway and get noticed', 14, -3, 'work', 4),
      ],
      { age: any },
    ),
    card(
      'Three million views',
      '{who}’s silly cooking video is suddenly everywhere.',
      [
        risk(
          'Quit and do it full time',
          0.45,
          ['The next one went viral too', 30, 4, 30],
          ['The internet moved on', -35, -5, -6],
          'work',
          { job: 'Content creator' },
        ),
        o('Do one well-paid advert', 38, -3, 'work'),
        o('Enjoy it and delete the app', 0, 5),
      ],
      { age: [21, 55] },
    ),
    card(
      'Everybody out',
      '{who}’s co-workers are going on strike for better pay.',
      [
        risk('Join the strike', 0.6, ['You won. Pay goes up', 0, 4, 12], ['Weeks without pay', -28, -2]),
        o('Keep working', 14, -6, 'work'),
        o('Take samosas to the picket line', -4, 4),
      ],
      { age: [22, 60] },
    ),
    card(
      'A desk with a view of somewhere else',
      'A company abroad wants {who} by Monday. They’ll only say the weather is “different”.',
      [
        { ...to('world', 'Say yes and pack', -52, 2), mode: 'move', tag: 'work' },
        o('Offer to work for them remotely', 0, -2, 'work', 8),
        o('Stay close to home', 0, 4),
      ],
      { age: [23, 52] },
    ),
    card(
      'Crying in the stairwell',
      '{who} is worn out. Everyone at work says “just one more quarter”.',
      [
        o('Resign today', 0, 16, '', -14),
        o('Take three months off', -45, 13),
        o('Push through for the bonus', 45, -15, 'work'),
      ],
      { age: [27, 58] },
    ),
    card(
      'The keen new starter',
      'A young colleague asks {who} to be their mentor.',
      [
        o('Meet every Friday', 0, 5, '', 4),
        o('Turn it into a paid course', 30, -3, 'build'),
        o('Too busy, sorry', 0, -2),
      ],
      { age: [36, 65] },
    ),
    card(
      'The golden handshake',
      '{who} can retire early with one big payout.',
      [
        o('Take the money and go', 165, 8, '', -26),
        o('Go part-time', 45, 7, '', -10),
        o('Work a while longer', 0, -5, 'work', 10),
      ],
      { age: [50, 65] },
    ),
    card(
      'One exam, one chance',
      '{who} could sit the civil service exam. That’s a year of studying for one long weekend of tests.',
      [
        risk('Study full time', 0.38, ['Passed! A job for life', 0, 8, 38], ['So close', -38, -4], 'work', {
          job: 'Civil servant',
        }),
        risk(
          'Study before work',
          0.2,
          ['Passed, somehow', 0, 6, 34],
          ['Tired and no closer', -8, -5],
          'work',
          { job: 'Civil servant' },
        ),
        o('Not for us', 0, 3),
      ],
      { age: [21, 32] },
    ),
    card(
      'Uncle’s sari shop',
      '{who}’s uncle is retiring. He wants the shop to stay in the family.',
      [
        gives('business', job('Shopkeeper', 'Take over the shop', -60, 3, 18, 'build')),
        o('Set up a website for it', 22, 2, 'work'),
        o('Help him sell it', 12, -3),
      ],
      { age: [25, 58], not: 'business' },
    ),
    card(
      'The microphone',
      'A radio station needs a voice for the breakfast show. {who} has one. It starts at 5 am.',
      [
        job('Radio host', 'Say good morning to the city', 0, -7, 16),
        o('Host the Sunday show', 0, 3, 'work', 4),
        o('Keep singing in the shower', 0, 4),
      ],
      { age: [22, 60] },
    ),
    card(
      'The farewell cake',
      'It’s {who}’s last month at work. The cake says “Good luck Steve”.',
      [
        job('Consultant', 'Stay on two days a week', 18, -2, 8),
        o('Leave with a proper party', -28, 11, 'fun'),
        o('Slip out quietly', 0, 3),
      ],
      { age: [55, 65] },
    ),
    card(
      'The apprentice',
      'A teenager wants to learn everything {who} knows. She has a notebook and four hundred questions.',
      [
        o('Teach her for free', 0, 9, '', -2),
        o('Write it all down as a book', -24, 5, 'build', 8),
        o('Send her to a good course', -14, 3),
      ],
      { age: [48, 65] },
    ),
    card(
      'One more big job',
      'An old client calls {who}. It’s a huge project, a huge fee and a very tight deadline.',
      [
        risk(
          'Take it on',
          0.6,
          ['Your best work yet', 95, 4],
          ['It nearly finished you both', 15, -12],
          'work',
        ),
        o('Pass it to someone younger', 12, 3, 'work'),
        o('Let it ring', 0, 5),
      ],
      { age: [46, 65] },
    ),
    card('The wrong button', '{who} just replied to the entire company. All nine thousand of them.', [
      o('Send cake to every desk', -26, 4),
      risk(
        'Act like it was on purpose',
        0.5,
        ['They loved it. Promoted', 0, 4, 12],
        ['They did not love it', 0, -6],
      ),
      o('Work from home for a month', 0, 2),
    ]),
    card(
      'A chair on the board',
      'A small charity wants {who} to run it. The office is above a fish shop.',
      [
        job('Charity director', 'Say yes', 0, 11, -8),
        o('Help out on Fridays', 0, 5),
        o('Send a cheque', -20, 3),
      ],
      { age: [40, 65] },
    ),
  ],
  family: [
    card(
      'Meet the parents',
      'Both sets of parents are in town. They’ve never met. They’re all hungry.',
      [
        o('Cook a feast at home', -12, 10, 'family'),
        o('Book a fancy restaurant', -32, 7, 'family'),
        o('Say you have the flu', 0, -7),
      ],
      { age: [21, 30] },
    ),
    card(
      'So… any news?',
      'Three aunties have asked about children this week. What do the two of you want?',
      [
        gives('kid', o('Try for a baby', -36, 13, 'family', -12)),
        gives('kid', o('Adopt a child', -52, 17, 'family', -12)),
        o('Just the two of us, happily', 0, 7),
      ],
      { age: [24, 42], not: 'kid' },
    ),
    card(
      'Awake again',
      'It’s 3 am. {kid} is awake. So is the entire building.',
      [
        o('Hire some night help', -34, 7, 'family'),
        o('Take turns', 0, -6, 'family'),
        gives('parents', o('Ask Mum to move in', -6, 3, 'family', -4)),
      ],
      { needs: 'kid', kid: [0, 3] },
    ),
    card(
      'The tiny backpack',
      '{kid} starts school. The backpack is bigger than {kid}.',
      [
        o('Pay for the fancy school', -68, 6, 'family'),
        o('The school around the corner', -8, 6, 'family'),
        o('Teach at home for a year', 0, 9, 'family', -8),
      ],
      { needs: 'kid', kid: [3, 8] },
    ),
    card(
      'Everyone else has one',
      '{kid} wants a phone. According to {kid}, everyone in the world has one.',
      [
        o('Buy the new model', -42, -2, 'family'),
        o('Hand down your old one', -4, 4, 'family'),
        o('Not until you’re older', 0, -3, 'family'),
      ],
      { needs: 'kid', kid: [8, 16] },
    ),
    card(
      '{kid} has started a band',
      '{kid} wants to leave college and tour in a van.',
      [
        risk(
          'Buy them the van',
          0.4,
          ['A hit! They paid you back twice', 85, 12],
          ['The van broke down in week two', -48, 4],
          'family',
        ),
        o('Finish college first', -16, -6, 'family'),
        o('Go to every single gig', -9, 9, 'family'),
      ],
      { needs: 'kid', kid: [17, 25] },
    ),
    card(
      '{kid} is getting married',
      'There’s a spreadsheet. It has tabs.',
      [
        o('Invite all 600 people', -125, 17, 'family'),
        o('A small garden wedding', -36, 11, 'family'),
        o('Help them run away instead', -8, 5, 'family'),
      ],
      { needs: 'kid', kid: [22, 50] },
    ),
    card(
      'Dad’s knee',
      'Dad needs an operation. He says he’s fine. He is walking sideways.',
      [
        o('Pay for the best surgeon', -76, 11, 'family'),
        o('Split it with your siblings', -36, 4, 'family'),
        o('Join the public hospital list', -8, -5, 'family'),
      ],
      { age: [28, 62] },
    ),
    card(
      'Room for two more',
      'Your parents are finding the stairs hard. They haven’t asked. They’ve mentioned it nine times.',
      [
        gives('parents', o('Move them in with us', -12, 6, 'family', -6)),
        o('Rent them a flat nearby', -44, 7, 'family', -4),
        o('Visit every Sunday', -6, -2, 'family'),
      ],
      { age: [32, 64], not: 'parents' },
    ),
    card(
      'Four adults, one bathroom',
      'Living with parents is lovely. The bathroom queue is not.',
      [
        o('Build a second bathroom', -58, 10, 'home'),
        o('Draw up a rota', 0, -3, 'family'),
        to('hills', 'Escape for a few days', -26, 9),
      ],
      { needs: 'parents' },
    ),
    card(
      'Mum’s secret recipe',
      'The neighbours keep asking for your mum’s pickle. She has forty jars and big plans.',
      [
        gives('business', o('Start a family pickle business', -34, 8, 'build', 12)),
        o('Sell a few at the market', 14, 4, 'family'),
        o('Keep it a secret', 0, 3, 'family'),
      ],
      { needs: 'parents' },
    ),
    card(
      'A box by the door',
      'Someone left a kitten outside your door. She has already claimed the sofa.',
      [
        gives('pet', o('Adopt her', -12, 13, 'family', -4)),
        o('Look after her for a week', -6, 5, 'family'),
        o('Find her a good home', 0, 2),
      ],
      { not: 'pet' },
    ),
    card(
      'Bring your lead',
      'The shelter says one very old, very polite dog has been waiting longer than any other.',
      [
        gives('pet', o('Bring him home', -16, 15, 'family', -6)),
        o('Walk him on Sundays', 0, 6, 'family'),
        o('Send a donation', -12, 2),
      ],
      { not: 'pet' },
    ),
    card(
      '{pet} ate the sofa',
      'Not all of it. Just the good bits.',
      [
        o('Buy a new sofa', -38, 3, 'home'),
        o('Pay for training classes', -15, 7, 'family'),
        o('Put a blanket over it', 0, 2),
      ],
      { needs: 'pet' },
    ),
    card(
      '{pet} isn’t eating',
      'It’s Sunday night and the only open vet is across the city.',
      [
        o('Go now, whatever it costs', -44, 12, 'family'),
        risk('Wait until morning', 0.6, ['A false alarm', 0, 2], ['A frightening night', -60, -8], 'family'),
        o('Call a friend who’s a vet', -8, 3, 'family'),
      ],
      { needs: 'pet' },
    ),
    card(
      'Grandma’s house',
      'Grandma left you her house. It has a mango tree and a leaking roof.',
      [
        o('Sell it', 135, -8),
        gives('home', o('Restore it and keep it', -62, 14, 'home', 6)),
        o('Give it to your cousins', 0, 7, 'family'),
      ],
      { age: [34, 65] },
    ),
    card(
      'Can you keep a secret?',
      'Your brother needs money and doesn’t want anyone to know why.',
      [
        risk(
          'Lend it, no questions',
          0.55,
          ['He paid you back with interest', 28, 7],
          ['You never saw it again', -48, -4],
          'family',
        ),
        o('Lend a little', -14, 2, 'family'),
        o('Tell him to talk to the family', 0, -5, 'family'),
      ],
      { age: any },
    ),
    card(
      'The family group chat',
      'Someone replied to the wrong message. Now two uncles aren’t speaking.',
      [
        o('Host a peace dinner', -18, 9, 'family'),
        o('Send a very long apology', 0, 2, 'family'),
        o('Mute it for a year', 0, -3),
      ],
      { age: any },
    ),
    card(
      'Lights, sweets, cousins',
      'It’s festival season and somehow everyone is coming to you.',
      [
        o('Go all out', -36, 12, 'family'),
        o('Everyone brings a dish', -7, 7, 'family'),
        to('any', 'Run away this year', -30, 9),
      ],
      { age: any },
    ),
    card(
      'Three generations, one minibus',
      'The whole family wants a holiday. Together. In one vehicle.',
      [
        to('beach', 'Pack the minibus', -48, 14),
        o('Host everyone at home', -14, 5, 'family'),
        o('Pretend the bus is full', 0, -6),
      ],
      { age: [28, 65] },
    ),
    card(
      'Tiny shoes in the hallway',
      'You’re grandparents! {kid} is asking, very sweetly, about babysitting.',
      [
        o('Every Tuesday, forever', 0, 14, 'family', -4),
        o('Open a savings account', -52, 9, 'family'),
        o('Sunday lunches', -6, 7, 'family'),
      ],
      { needs: 'kid', kid: [25, 50] },
    ),
  ],
  money: [
    card(
      'A hot tip',
      'A man at a wedding told you which shares to buy. He was wearing two watches.',
      [
        risk('Buy the shares', 0.42, ['He was right!', 115, 3], ['He was wearing two fake watches', -60, -6]),
        o('Buy a boring, safe fund', -40, 1, '', 12),
        o('Have more cake', 0, 3),
      ],
      { age: any },
    ),
    card(
      'The fridge has died',
      'It made a noise like a sigh. Everything is melting.',
      [
        o('Buy a good new one', -46, 4, 'home'),
        risk('Get a second-hand one', 0.6, ['Works perfectly', -14, 2], ['It lasted nine days', -34, -4]),
        o('Eat all the ice cream tonight', -22, 7, 'fun'),
      ],
      { age: any },
    ),
    card(
      'An unexpected letter',
      'The tax office made a mistake. For once, it’s in your favour.',
      [o('Straight into savings', 38, 0), o('A very good dinner', 20, 8, 'fun'), o('Invest it', 0, 1, '', 8)],
      { age: any },
    ),
    card(
      'Four walls',
      'A small flat near the station is for sale. The bank has already said yes.',
      [
        gives('home', o('Buy it', -140, 13, 'home', 18)),
        o('Share a rented place with friends', 8, -6, '', 8),
        o('Keep renting', 0, 0),
      ],
      { age: [25, 58], not: 'home' },
    ),
    card(
      'One flat, two keys',
      'The balcony is bigger than your kitchen. The landlord wants the deposit tonight.',
      [
        o('Take the flat', -65, 13, 'home', -6),
        o('Renew the old lease', 0, -4),
        o('Move further out and save', -16, -2, 'home', 10),
      ],
      { age: [21, 45], not: 'home' },
    ),
    card(
      'The card at the back of the drawer',
      '{who} has a credit card nobody talks about. The bill just arrived.',
      [
        o('Pay it off today', -56, 5),
        o('Pay a little every month', -8, 0, '', -10),
        o('Argue about it first', -40, -9),
      ],
      { age: [21, 55] },
    ),
    card(
      'We’re selling the building',
      'Your landlord is selling up. You get first refusal and three weeks.',
      [
        gives('home', o('Buy the flat', -155, 12, 'home', 20)),
        o('Pay to extend the lease', -26, 1),
        o('Pack everything again', -34, -6),
      ],
      { age: [26, 60], not: 'home' },
    ),
    card(
      'A brown patch on the ceiling',
      'Yesterday it was the size of a coin. Today it’s the size of a cat.',
      [
        o('Fix it properly', -58, 4, 'home'),
        risk(
          'Fix it yourselves',
          0.45,
          ['You actually did it', -8, 8],
          ['Now the lights don’t work', -72, -5],
          'home',
        ),
        o('Buy a bucket', -1, -4),
      ],
      { needs: 'home' },
    ),
    card(
      'Spare room, good light',
      'A student would like to rent your spare room. She plays the trumpet.',
      [
        o('Rent it to her', 0, -6, '', 16),
        o('List it for tourists', 18, -3, 'work', 6),
        o('Keep it for guests', 0, 5),
      ],
      { needs: 'home' },
    ),
    card(
      'Four wheels',
      'The bus is late again. The car showroom across the road is not.',
      [o('Buy a small car', -92, 11, '', -4), o('Buy a scooter', -34, 6), o('Wait for the bus', 0, -2)],
      { age: [22, 60] },
    ),
    card(
      'A wallet on the pavement',
      'There’s a thick stack of notes inside. There’s also a photo of someone’s grandchildren.',
      [o('Find the owner', 4, 9), o('Hand it in to the police', 0, 3), o('Keep the money', 40, -11)],
      { age: any },
    ),
    card(
      'The office lottery',
      'Everyone at work is buying tickets. Last year a man called Prakash won. He is unbearable.',
      [
        risk('Buy ten tickets', 0.14, ['You WON', 210, 10], ['Not this year', -10, 0]),
        risk('Buy one ticket', 0.05, ['One ticket. One! You won', 200, 10], ['Of course not', -1, 1]),
        o('Buy a coffee instead', -1, 2),
      ],
      { age: any },
    ),
    card(
      'Your cousin has a coin',
      'It’s digital, it has a dog on it, and he sold his motorbike to buy more.',
      [
        risk('Buy the coin', 0.3, ['To the moon', 170, 2], ['To the floor', -50, -5]),
        o('Lend him bus fare', -4, 3),
        o('Change the subject', 0, 1),
      ],
      { age: any },
    ),
    card(
      'The insurance man',
      'He has a laminated chart. Every disaster is a different colour.',
      [
        o('Take the full plan', -30, 6, '', -4),
        o('Take the basic plan', -12, 2),
        risk('Take your chances', 0.7, ['Nothing went wrong', 0, 2], ['Something went wrong', -78, -4]),
      ],
      { age: [26, 60] },
    ),
    card(
      'The rainy day fund',
      'You finally sat down and made a budget. There are colours.',
      [
        o('Cancel everything you don’t use', 0, -2, '', 10),
        o('Save hard for a month', 32, -5),
        o('Frame it and order pizza', -4, 6, 'fun'),
      ],
      { age: any },
    ),
    card(
      'Dream home, bad road',
      'A farmhouse outside the city costs less than your car park. The road is mostly holes.',
      [
        gives('home', o('Buy the farmhouse', -110, 15, 'home', 4)),
        o('Rent it for one summer', -28, 10, 'fun'),
        o('Too far from a dosa', 0, 1),
      ],
      { age: [35, 65], not: 'home' },
    ),
  ],
  friends: [
    card(
      'The Goa invite',
      'Your closest friends moved their wedding to Goa. It’s next weekend.',
      [
        to(5, 'Book the flights', -46, 11),
        to(5, 'Take the overnight bus', -15, 5),
        o('Send a gift and stay home', -4, -3),
      ],
      { age: [21, 45] },
    ),
    card(
      'Just for a few days',
      'Your friend’s relationship ended. His suitcase is in your living room.',
      [
        o('Stay as long as you need', -8, -5, '', -2),
        o('Help him find a flat', -14, 5),
        o('Take him out, then drop him home', -12, 7, 'fun'),
      ],
      { age: [21, 50] },
    ),
    card(
      'The reunion',
      'Your favourite band is back for one night. The tickets are absurd.',
      [
        o('Front row, obviously', -42, 14, 'fun'),
        o('Listen from the car park', -2, 7, 'fun'),
        o('Work at the event', 18, -4, 'work'),
      ],
      { age: any },
    ),
    card(
      'You’re giving the speech',
      '{who} has been asked to give a wedding speech. There’s an open mic and an open bar.',
      [
        risk(
          'Go off script',
          0.55,
          ['They laughed. They cried', 0, 14],
          ['They did not laugh', 0, -7],
          'fun',
        ),
        o('Read it from a card', 0, 4, 'fun'),
        o('Pay for the cake instead', -22, 4),
      ],
      { age: [22, 60] },
    ),
    card(
      'A table with your name on it',
      'Your friend is opening a restaurant and needs one more backer.',
      [
        risk('Invest', 0.5, ['Fully booked for months', 40, 5, 12], ['Closed by spring', -60, -4], 'build'),
        o('Eat there every week', -14, 8, 'fun'),
        o('Write a kind review', 0, 2),
      ],
      { age: [24, 60] },
    ),
    card(
      'It’s 2 am and the bass is good',
      'The neighbours are having a party. The walls are thin. You have work tomorrow.',
      [
        o('Go and join in', -4, 9, 'fun'),
        o('Knock and ask nicely', 0, 1),
        o('Buy very good earplugs', -9, -2),
      ],
      { age: [21, 48] },
    ),
    card(
      'An ex is in town',
      '{who}’s ex is visiting and suggests dinner. All three of you.',
      [o('Go together', -12, 8), o('Send {who} alone', -4, -7), o('“Sorry, we’re away”', 0, 0)],
      { age: [21, 45] },
    ),
    card(
      'The long table',
      'You’ve lived here a while and still don’t know anyone. The courtyard has a very long table.',
      [
        o('Throw a dinner for the building', -26, 12, 'fun'),
        o('Bake something and knock on doors', -5, 7, 'fun'),
        o('Wave from the window', 0, -1),
      ],
      { age: any },
    ),
    card(
      'Best friends, bad timing',
      'Two friends booked their parties on the same night in opposite corners of the city.',
      [
        o('One each', -8, -5, 'fun'),
        o('Both together, by taxi', -20, 9, 'fun'),
        o('Stay in and say nothing', 0, 3),
      ],
      { age: any },
    ),
    card(
      'The five-a-side',
      'Your friends’ football team is one player short. They have never won.',
      [
        risk(
          'Play in the final',
          0.35,
          ['You scored the winner', 12, 13],
          ['You pulled everything', -22, 2],
          'fun',
        ),
        o('Be the coach', 0, 6, 'fun'),
        o('Bring the oranges', -2, 3, 'fun'),
      ],
      { age: [21, 58] },
    ),
    card(
      'Can you water the plants?',
      'Friends are away for a month and offered you their beautiful house.',
      [
        o('Move in for the month', -4, 12, 'fun'),
        o('Rent yours out meanwhile', 34, 3, 'work'),
        o('Just water the plants', 0, 1),
      ],
      { age: any },
    ),
    card(
      'Twenty years later',
      'Your old school is holding a reunion. Everyone will ask what you do now.',
      [
        to('india', 'Go, and make a trip of it', -28, 11),
        o('Go in rented clothes', -14, 5, 'fun'),
        o('Look at the photos online', 0, -2),
      ],
      { age: [36, 60] },
    ),
    card(
      'One last road trip',
      'Your oldest friends have bought a terrible van and marked six places on a map.',
      [
        to('india', 'Get in the van', -24, 14),
        o('Host the farewell dinner', -16, 7, 'fun'),
        o('Be the emergency contact', 0, 2),
      ],
      { age: [42, 65] },
    ),
    card(
      'The book club that never reads',
      'It’s your turn to host. Nobody has read the book. Nobody ever has.',
      [
        o('Cook something from the book', -14, 9, 'fun'),
        o('Order in and gossip', -8, 7, 'fun'),
        o('Set an exam', 0, -3),
      ],
    ),
    card(
      'A friend on the phone at midnight',
      'It’s someone you haven’t spoken to in eleven years. They sound happy. They sound far away.',
      [
        to('world', 'Go and see them', -52, 14),
        o('Talk until sunrise', 0, 8),
        o('Let it go to voicemail', 0, -4),
      ],
      { age: [38, 65] },
    ),
    card(
      'Neighbours for life',
      'Your best friends found two houses side by side. They want one. Guess who the other is for.',
      [
        gives('home', o('Buy the one next door', -150, 16, 'home', 6)),
        o('Rent it for a year first', -40, 9, 'home'),
        o('Stay just far enough away', 0, 1),
      ],
      { age: [42, 65], not: 'home' },
    ),
    card(
      'The band is back',
      'You four played together once, badly, at college. Someone still has the drums.',
      [
        risk('Book a real gig', 0.5, ['Standing ovation', 16, 14], ['The amp caught fire', -30, 3], 'fun'),
        o('Play in the garage', 0, 8, 'fun'),
        o('Sell the drums', 20, -3),
      ],
      { age: [35, 65] },
    ),
  ],
  health: [
    card(
      'Ten thousand steps',
      'You’re both out of breath after one flight of stairs. Neither of you says anything.',
      [
        o('Join a gym together', -24, 6),
        o('Walk after dinner every night', 0, 8, 'fun'),
        o('Take the lift', 0, -3),
      ],
      { age: any },
    ),
    card(
      '26 miles for charity',
      '{who} signed up for a marathon. After dessert. It’s in twelve weeks.',
      [
        risk(
          'Train and run it',
          0.55,
          ['You finished! Everyone sponsored you', 25, 12],
          ['A knee said no', -30, -2],
          'fun',
        ),
        o('Do the fun run instead', -5, 6, 'fun'),
        o('Quietly un-sign up', 0, -3),
      ],
      { age: [22, 55] },
    ),
    card(
      'Silence, please',
      'A quiet retreat in the hills. No phones, no talking and a lot of lentils.',
      [
        to('hills', 'Go for it', -34, 13),
        o('Try a silent Sunday at home', 0, 5),
        o('We’d last an hour', 0, 1),
      ],
      { age: any },
    ),
    card(
      'Let’s talk about it',
      'You keep having the same argument about the dishes. It isn’t about the dishes.',
      [
        o('See a counsellor', -36, 18),
        o('Talk it through tonight', 0, 6),
        o('Buy a dishwasher', -42, 4, 'home'),
      ],
      { age: any },
    ),
    card(
      'Don’t laugh, it hurts',
      '{who} put their back out picking up a sock.',
      [
        o('Get proper physio', -28, 7),
        o('Two weeks on the sofa together', -10, 6, 'fun'),
        o('Ignore it and go to work', 12, -7, 'work'),
      ],
      { age: [28, 65] },
    ),
    card(
      'No screens after nine',
      'You both looked up from your phones at the same time. It had been three hours.',
      [
        o('Put the phones in a drawer', 0, 9),
        o('Learn to dance instead', -16, 11, 'fun'),
        o('Send each other a funny video', 0, -2),
      ],
      { age: any },
    ),
    card(
      'A routine check-up',
      'The doctor said “hm”. Then she said “hm” again.',
      [
        o('Do every test today', -46, 5),
        risk('Wait and see', 0.65, ['It was nothing', 0, 4], ['It was something. You’re okay now', -88, -6]),
        o('Change how you eat', -10, 4),
      ],
      { age: [34, 65] },
    ),
    card(
      'The tooth',
      '{who} has been chewing on one side since March.',
      [
        o('Fix it properly', -38, 3),
        risk(
          'Try your cousin the dentist',
          0.55,
          ['Quick, cheap and painless', -8, 3],
          ['He’s a student dentist', -40, -5],
        ),
        o('Soup', -3, -3),
      ],
      { age: any },
    ),
    card(
      'Lights out',
      'Neither of you has slept properly in weeks. The mattress is older than your relationship.',
      [
        o('Buy a really good mattress', -48, 12, 'home'),
        o('Flip it over', 0, 1),
        to('beach', 'Go and sleep by the sea', -30, 11),
      ],
      { age: any },
    ),
    card(
      'Cold water club',
      'A group of pensioners jumps in the lake every morning. They look incredible.',
      [
        o('Jump in with them', 0, 9, 'fun'),
        o('Buy the full kit first', -18, 5, 'fun'),
        o('Watch with a hot chai', -1, 3),
      ],
      { age: any },
    ),
    card(
      'The allotment',
      'There’s a patch of land up for rent behind the station. You could grow your own dinner.',
      [
        o('Grow vegetables together', -14, 9, 'fun', 2),
        o('Sell what you grow', -30, 3, 'build', 10),
        o('Buy a cactus', -2, 1),
      ],
      { age: [28, 65] },
    ),
  ],
  choice: [
    card(
      'A landslide closed the road',
      'You’re stuck. You could wait for it to clear, or turn the detour into a holiday.',
      [
        o('A hotel with a view', -23, 10, 'trip'),
        o('Sleep in the car', 0, -5),
        to('india', 'Take the next train, wherever it goes', -6, 4),
      ],
      { age: any },
    ),
    card(
      'Two tickets out',
      'An airline mistake has put Japan within reach. For about ten more minutes.',
      [
        to(12, 'Book Japan', -125, 23),
        to('india', 'Take a road trip instead', -28, 9),
        o('Keep saving', 0, -3),
      ],
      { age: any },
    ),
    card(
      'The old scooter',
      'Your scooter has broken down again. It’s raining. Naturally.',
      [
        o('Buy an electric bike', -72, 9, '', 8),
        o('Fix it one more time', -9, -2),
        o('Sell it and take the bus', 18, -5),
      ],
      { age: [21, 50] },
    ),
    card(
      'A letter from the past',
      'You find a letter you wrote to yourselves five years ago. There’s a list of dreams on it.',
      [
        to('any', 'Do the first thing on the list', -34, 13),
        o('Write a new letter', 0, 7),
        o('Put it back in the drawer', 0, -4),
      ],
      { age: [28, 65] },
    ),
    card(
      'The film crew downstairs',
      'They need a real home for two weeks of filming. Yours is “perfectly messy”.',
      [
        o('Move out and let them in', 62, -8, 'work'),
        o('Ask for a small part', 10, 9, 'fun'),
        o('Close the curtains', 0, 1),
      ],
      { age: any },
    ),
    card(
      'Two chairs on the roof',
      'The building wants to turn the roof into a car park. You’ve watched every sunset from it.',
      [
        risk('Start a petition', 0.55, ['You saved it', 0, 13], ['Goodbye, sunsets', 0, -5]),
        o('Offer to buy the space', -78, 11, 'home'),
        o('Enjoy one last sunset', 0, 4, 'fun'),
      ],
      { age: any },
    ),
    card(
      'A language neither of you speaks',
      'There’s a free class on Wednesdays. The teacher is 81 and terrifying.',
      [
        o('Go together', -6, 9, 'fun'),
        to('world', 'Learn it the hard way: go there', -54, 14),
        o('Watch films with subtitles', 0, 3),
      ],
      { age: any },
    ),
    card(
      'The suitcase isn’t yours',
      'You opened it at home. It’s full of sheet music and very small shoes.',
      [
        to('any', 'Return it in person', -20, 11),
        o('Send it back by courier', -8, 3),
        o('Leave it at the airport desk', 0, -1),
      ],
      { age: any },
    ),
    card(
      'A seat on the council',
      'The neighbourhood wants {who} to stand for election. The poster photo is already terrible.',
      [
        risk('Stand', 0.5, ['Elected by nine votes', 0, 5, 10], ['Lost to a retired magician', -22, -2]),
        o('Run a friend’s campaign', -6, 5),
        o('Just vote', 0, 1),
      ],
      { age: [30, 65] },
    ),
    card(
      'The power is out',
      'The whole neighbourhood is dark. It’s warm, quiet and there are stars.',
      [
        o('Drag the mattress outside', 0, 10, 'fun'),
        o('Sell candles at the gate', 9, 1, 'work'),
        o('Check into a hotel', -20, 5),
      ],
      { age: any },
    ),
    card(
      'Someone wants your story',
      'A writer would like to put your relationship in a book. She has already noticed the socks.',
      [
        o('Tell her everything', 44, -9),
        o('Tell her the nice bits', 16, 3),
        o('Write your own', -10, 8, 'build'),
      ],
      { age: [30, 65] },
    ),
    card(
      'A storm is coming',
      'The window is rattling. The old lady next door is alone.',
      [
        o('Bring her over for the night', -4, 9),
        o('Board up both flats', -18, 6),
        o('Book a hotel for two', -24, 2),
      ],
      { age: any },
    ),
    card(
      'One day with no plans',
      'Tomorrow has been cancelled. All of it. You have a whole day.',
      [
        o('Take the first bus and see', -5, 10, 'fun'),
        o('Finally fix the shelf', -6, 2, 'home'),
        o('Pick up some extra work', 22, -5, 'work'),
      ],
      { age: any },
    ),
    card(
      'The dance floor is empty',
      'It’s a stranger’s wedding. You were only looking for the toilet. The song is perfect.',
      [
        o('Dance', 0, 11, 'fun'),
        o('Eat, then leave quietly', 0, 4, 'fun'),
        o('Go home and be sensible', 0, -3),
      ],
      { age: any },
    ),
  ],
  love: [
    card(
      'One free Sunday',
      'Both your calendars are empty for the first time in months.',
      [
        to('hills', 'Run away to the hills', -32, 13),
        o('Picnic in the park', -3, 7, 'fun'),
        o('Catch up on work', 20, -8, 'work'),
      ],
      { age: any },
    ),
    card(
      'The forgotten date',
      'You both forgot your anniversary. It’s 10 pm and the city is still awake.',
      [
        o('Last-minute hotel', -27, 13, 'fun'),
        o('Midnight dosa run', -1, 6, 'fun'),
        o('Sleep it off', 0, -4),
      ],
      { age: any },
    ),
    card(
      'Leave approved',
      'You both got the same week off. This has never happened before.',
      [
        to('beach', 'Go to the sea', -38, 15),
        o('Day trips, home by dark', -9, 8, 'fun'),
        o('Trade the leave for cash', 30, -7),
      ],
      { age: any },
    ),
    card(
      'A shoebox of photos',
      'You find a box of old photos. You both had terrible hair.',
      [
        o('Make an album together', -4, 8, 'fun'),
        to('india', 'Go back to where it all started', -36, 15),
        o('Sell the old camera', 16, -5),
      ],
      { age: [27, 65] },
    ),
    card(
      'The spare room',
      'You could finally do something with the room full of boxes.',
      [
        o('Build a home cinema', -64, 13, 'home'),
        o('Make a reading corner', -8, 7, 'home'),
        o('Rent it out', 8, -7, '', 10),
      ],
      { age: any },
    ),
    card(
      'Will you…?',
      '{who} has been carrying a small box around for a month. It keeps nearly falling out.',
      [
        o('A big proposal, with a band', -58, 16, 'fun'),
        o('Just the two of you, at home', -12, 13, 'fun'),
        o('Wait for a better moment', 0, -4),
      ],
      { age: [22, 36] },
    ),
    card(
      'Two left feet',
      'There’s a beginners’ dance class downstairs. You can hear people falling over.',
      [
        o('Sign up', -14, 11, 'fun'),
        o('Dance in the kitchen', 0, 7, 'fun'),
        o('Complain about the noise', 0, -3),
      ],
      { age: any },
    ),
    card(
      'The silent treatment',
      'Nobody remembers how it started. It’s been two days.',
      [o('Say sorry first', 0, 9), o('Buy flowers and hope', -8, 5), o('Win at any cost', 0, -10)],
      { age: any },
    ),
    card(
      'Surprise party',
      '{other}’s birthday is on Friday. {other} hates surprises. Or says so.',
      [
        risk(
          'Throw one anyway',
          0.65,
          ['Happy tears', -24, 15],
          ['{other} left through the window', -24, -6],
          'fun',
        ),
        o('A quiet dinner', -14, 8, 'fun'),
        o('Money in a card', -10, -2),
      ],
      { age: any },
    ),
    card(
      'A table for two',
      'You got the impossible reservation. The menu has no prices on it.',
      [
        o('Order everything', -52, 14, 'fun'),
        o('Share one main', -18, 8, 'fun'),
        o('Sell the reservation', 14, -5),
      ],
      { age: any },
    ),
    card(
      'Rain check',
      'The outdoor cinema is flooding. The film is still playing. You’re the only two left.',
      [o('Stay to the end', 0, 10, 'fun'), o('Run home laughing', 0, 6, 'fun'), o('Ask for a refund', 3, -2)],
      { age: any },
    ),
    card(
      'Long distance',
      '{who} has to be away for two months for work.',
      [
        to('any', 'Go too', -34, 13),
        o('Call every single night', -4, 5),
        o('Enjoy the extra pay', 40, -11, 'work'),
      ],
      { age: [22, 58] },
    ),
    card(
      'Say it again',
      'You’ve been together long enough to renew your vows. Your aunt already bought a hat.',
      [
        o('Do it properly', -62, 18, 'fun'),
        o('Do it in the kitchen', -2, 10, 'fun'),
        o('We meant it the first time', 0, 2),
      ],
      { age: [38, 65] },
    ),
    card(
      'Whose turn is it?',
      'The bin is full. You’re both pretending not to see it.',
      [
        o('Take it out together', 0, 6),
        o('Rock, paper, scissors', 0, 3, 'fun'),
        o('Hire a cleaner', -12, 5, '', -4),
      ],
      { age: any },
    ),
  ],
  build: [
    card(
      'Open mic nights',
      'A café will give you its stage every Friday if you bring the sound system.',
      [
        gives('business', o('Start a music night', -52, 6, 'build', 16)),
        o('Try it once', -12, 6, 'fun'),
        o('Take a paid gig instead', 14, -3, 'work'),
      ],
      { age: any },
    ),
    card(
      'Fresh paint, empty shop',
      'The corner shop is up for lease. You’ve talked about a bakery for years.',
      [
        gives('business', o('Open the bakery', -95, 8, 'build', 28)),
        o('Bake from home', -22, -2, 'build', 10),
        o('Keep dreaming', 0, 1),
      ],
      { age: any },
    ),
    card(
      'The empty lot',
      'The neighbours want to turn a rubbish-filled lot into a garden. They need backers.',
      [
        o('Pay for the greenhouse', -56, 8, 'build', 12),
        o('Bring gloves and dig', 0, 6, 'fun'),
        o('Take on extra work', 22, -6, 'work'),
      ],
      { age: any },
    ),
    card(
      'An app for that',
      'A friend wants to build an app with you. He’s already printed T-shirts.',
      [
        risk(
          'Go all in',
          0.4,
          ['A hundred thousand users', 40, 5, 28],
          ['Four users. Two are you', -80, -6],
          'build',
        ),
        o('Build a small version first', -16, -2, 'build', 8),
        o('Keep the T-shirt', 0, 3),
      ],
      { age: any },
    ),
    card(
      'The house by the water',
      'It’s falling apart. It would make a beautiful guest house.',
      [
        gives('business', o('Buy it and restore it', -180, 10, 'build', 38)),
        o('Manage it for the owner', 0, -5, 'work', 10),
        to('beach', 'Forget it. Weekend by the sea', -16, 7),
      ],
      { age: [28, 65] },
    ),
    card(
      'The old camera',
      'Your travel videos are getting noticed. A brand wants a whole series.',
      [
        o('Make your own series', -38, 7, 'build', 14),
        to('world', 'Let the brand fly you out', 12, -3),
        o('Keep the memories private', 0, 5, 'fun'),
      ],
      { age: any },
    ),
    card(
      'Family business',
      'A cousin wants money for a café. The coffee is great. The accounts are a mess.',
      [
        risk('Become partners', 0.6, ['It’s a hit', -40, 3, 24], ['The accounts won', -85, -6], 'build'),
        o('Buy them a coffee machine', -20, 5, 'build'),
        o('Politely say no', 0, -3),
      ],
      { age: any },
    ),
    card(
      'Two hundred candles',
      '{who} made one candle and it went well. There are now two hundred in the hallway.',
      [
        o('Rent a market stall', -18, 5, 'build', 8),
        o('Sell the lot to a hotel', 34, -1, 'work'),
        o('Very romantic dinners', 0, 7, 'fun'),
      ],
      { age: any },
    ),
    card(
      'A bus with no seats',
      'There’s an old city bus for sale. It could be a library, a kitchen or a big mistake.',
      [
        gives('business', o('Turn it into a food bus', -74, 9, 'build', 22)),
        risk(
          'Do it up and sell it',
          0.6,
          ['Sold to a rock band', 58, 6],
          ['It never started again', -46, -4],
          'build',
        ),
        o('Take a photo and move on', 0, 1),
      ],
      { age: any },
    ),
    card(
      'A second branch',
      'Business is good. The shop next door just became free.',
      [
        o('Knock through the wall', -90, -3, 'build', 32),
        o('Hire someone to help', -20, 8, 'build', 8),
        o('Stay small and happy', 0, 6),
      ],
      { needs: 'business' },
    ),
    card(
      'One star',
      'Someone left your business a terrible review. They also misspelled your name.',
      [
        risk('Invite them back', 0.6, ['They’re now a regular', 15, 5, 8], ['A second bad review', -14, -5]),
        o('Reply very politely', 0, 1),
        o('Frame it on the wall', 0, 6),
      ],
      { needs: 'business' },
    ),
    card(
      'An offer on the table',
      'A big company wants to buy your little business. The number has a lot of zeros.',
      [
        { ...o('Sell it', 190, -8, '', -22), loses: 'business' },
        o('Sell half', 85, -2, '', -8),
        o('Not for sale', 0, 9, 'build'),
      ],
      { needs: 'business', age: [34, 65] },
    ),
    card(
      'Paint the wall',
      'The city will pay for a mural on the ugliest wall in the neighbourhood.',
      [
        o('Paint it yourselves', 20, 8, 'build'),
        o('Hire local kids to do it', -12, 10, 'build'),
        o('Leave it to the pigeons', 0, -1),
      ],
      { age: any },
    ),
  ],
  chance: [
    card('A very wet phone', 'Your phone slipped out of your pocket on a ferry. It waved goodbye.', [
      o('A new phone', -34, -2),
    ]),
    card('Better late than never', 'An old client finally paid an invoice you’d given up on.', [
      o('Paid at last', 45, 3),
    ]),
    card(
      'The landlord is renovating',
      'You have a week to move out. The new place has a nicer kitchen, at least.',
      [o('Moving costs', -35, -5)],
      { not: 'home' },
    ),
    card('Sweets next door', 'New neighbours brought homemade sweets and a tip about a job.', [
      o('A bit of extra work', 10, 6, 'work', 6),
    ]),
    card(
      'The wrong turn',
      'You got lost and found a hidden waterfall. It’s the best photo you’ve ever taken.',
      [o('A new memory', 0, 9, 'trip')],
    ),
    card('Bumpy landing', 'You arrived. Your luggage did not.', [o('Emergency shopping', -17, -3)]),
    card(
      'Wrong platform',
      'You got on the right train at the wrong time. It’s going to {city}. You may as well stay.',
      [to('india', 'Two stops in {city}', -4, 5)],
    ),
    card('The office raffle', 'You bought one ticket to be polite. It just won you flights to {city}.', [
      to('world', 'Free flights to {city}', 0, 10),
    ]),
    card(
      'Storm diversion',
      'Your flight home has landed in {city} instead. The airline is paying for the hotel.',
      [to('any', 'Stuck in {city}, happily', 0, 5)],
    ),
    card(
      'The transfer letter',
      'Your company is opening an office in {city}. They picked you. They’ve already booked the movers.',
      [{ ...to('any', 'Relocated to {city}', 0, -2), mode: 'move', tag: 'work' }],
      { age: [21, 55] },
    ),
    card('A cousin’s wedding', 'Four days, eleven outfits and one venue: {city}. You leave tonight.', [
      to('india', 'Off to {city}', -12, 8),
    ]),
    card(
      'Pilot’s choice',
      'You fell asleep at the gate and boarded the wrong plane. Good morning from {city}.',
      [to('world', 'Wake up in {city}', -14, 7)],
    ),
    card(
      'The pigeon incident',
      'A pigeon flew in, knocked over the paint and left. The carpet is now blue.',
      [o('New carpet', -24, 2)],
    ),
    card('You’re on television', 'A camera crew filmed you arguing over a melon. The clip is everywhere.', [
      o('A small fee and a lot of messages', 22, 4),
    ]),
    card('Power cut in the lift', 'Forty minutes, no light, no signal. You talked about everything.', [
      o('A surprisingly lovely evening', 0, 12, 'fun'),
    ]),
    card(
      'A pipe has burst',
      'It chose the one weekend you were away.',
      [o('Plumber, floor, second plumber', -52, -4, 'home')],
      { needs: 'home' },
    ),
    card(
      '{pet} is famous',
      'A stranger photographed {pet} in the window. There is now a fan club.',
      [o('Free pet food for a year', 18, 7)],
      { needs: 'pet' },
    ),
    card(
      '{pet} brought a friend',
      'There is now a second, slightly rounder animal in your kitchen.',
      [o('Double the food bill', -8, 8, 'family', -2)],
      { needs: 'pet' },
    ),
    card(
      '{kid} drew on the wall',
      'All of it. In permanent marker. It’s actually quite good.',
      [o('Paint, and one framed corner', -14, 7, 'family')],
      { needs: 'kid', kid: [2, 8] },
    ),
    card(
      '{kid} won a prize',
      'The school called. For once, it’s good news.',
      [o('Proudest day in years', 6, 11, 'family')],
      { needs: 'kid', kid: [6, 18] },
    ),
    card(
      'A good review',
      'A food writer walked into your business by accident and loved it.',
      [o('A queue around the block', 38, 5, '', 6)],
      { needs: 'business' },
    ),
    card('The accountant called', 'You forgot a tax bill. The accountant did not.', [
      o('Pay it, with a fine', -36, -3),
    ]),
    card('An old coat', 'You found money in a coat you were about to give away. A lot of money.', [
      o('Lucky pockets', 26, 3),
    ]),
    card('Food poisoning, both of you', 'You will never speak of this week. You’ve never been closer.', [
      o('Medicine and dry toast', -12, 8),
    ]),
    card('The bank’s mistake', 'The bank charged you twice and has apologised with a fruit basket.', [
      o('A refund and some pears', 19, 1),
    ]),
    card(
      'Your song',
      'You were in different parts of the city when the same song came on. You both called.',
      [o('Butterflies', 0, 10)],
    ),
    card('A crack in the screen', 'You sat on the laptop. You both saw it happen.', [
      o('A new screen', -28, -2),
    ]),
    card(
      'Grandma’s advice',
      'Grandma looked at you both, said four words and went back to her crossword. She was right.',
      [o('Clearer than therapy', 0, 9, 'family')],
    ),
  ],
  match: [
    ['Midnight cravings', 'It’s 1 am. What are you two ordering?', 'Dosa', 'Biryani', 'Ice cream'],
    ['The escape plan', 'A free weekend. Where do you go?', 'Mountains', 'Beach', 'Back to bed'],
    ['On repeat', 'You get to choose the music. What comes on?', 'Indie', 'Old film songs', 'House'],
    ['One superpower', 'Which would you two pick?', 'Time travel', 'Teleporting', 'Reading minds'],
    [
      'The last slice',
      'Who gets the last slice of pizza?',
      'Whoever paid',
      'Whoever is hungrier',
      'Split it',
    ],
    [
      'The house is on fire',
      'Everyone’s safe. What do you save?',
      'The photos',
      'The laptop',
      'The good biscuits',
    ],
    [
      'Lost in a new city',
      'Your phones are dead. What do you do?',
      'Ask a stranger',
      'Just keep walking',
      'Find a café',
    ],
    [
      'Film night',
      'You have to agree in ten seconds.',
      'A comedy',
      'A thriller',
      'The one you’ve seen nine times',
    ],
    [
      'The perfect morning',
      'No alarms. How does it start?',
      'A long breakfast',
      'A walk',
      'Going back to sleep',
    ],
    ['A spider in the bathroom', 'It is large. Who deals with it?', 'Me', 'You', 'We live here together now'],
    [
      'The dream home',
      'Money is no problem. What do you pick?',
      'A city penthouse',
      'A cabin in the woods',
      'A house on the beach',
    ],
    ['The first fight', 'What is it most likely to be about?', 'Money', 'Food', 'Being late'],
    ['Stuck in a lift', 'It’ll be two hours. What do you do?', 'Tell stories', 'Play games', 'Panic quietly'],
    [
      'A stranger’s party',
      'Where will we find you two?',
      'By the food',
      'On the dance floor',
      'Leaving early',
    ],
    [
      'The time machine',
      'One trip. Where do you go?',
      'The day we met',
      'The future',
      'The age of dinosaurs',
    ],
    ['Comfort food', 'It’s been a terrible day. What helps?', 'Instant noodles', 'Dal and rice', 'Chocolate'],
    ['Pet name', 'You adopt a parrot. What’s it called?', 'Something elegant', 'Something silly', 'Kevin'],
    ['The group photo', 'What are you two doing in it?', 'Smiling nicely', 'Blinking', 'Taking it'],
    ['You win a cow', 'It’s real. It’s outside.', 'Keep it', 'Give it away', 'Rename it and see'],
    ['Karaoke', 'It’s your turn. What’s the plan?', 'A duet', 'A power ballad', 'Hide'],
    [
      'A hundred thousand rupees',
      'You have one hour to spend it.',
      'Travel',
      'Food',
      'Something for the house',
    ],
    ['The long drive', 'What matters most?', 'The snacks', 'The music', 'The windows down'],
    ['Growing old', 'You’re 80. What are you doing?', 'Gardening', 'Causing trouble', 'Playing cards'],
    ['The argument is over', 'How do you two make up?', 'A hug', 'Food', 'Pretending it never happened'],
  ].map(([t, s, ...a]) =>
    card(
      t,
      s,
      a.map((v) => o(v)),
    ),
  ),
  secret: [
    ['A signed record', 'Your favourite album. First pressing. Signed.', 12],
    ['New ink', 'A brilliant tattoo artist has one slot left today.', 18],
    ['Instant camera', 'It’s tiny, it’s yellow and it prints.', 16],
    ['The last pair', 'Limited trainers. They finally have your size.', 21],
    ['Peace and quiet', 'Noise-cancelling headphones, today only.', 25],
    ['A watch with a story', 'The man says a pilot wore it. The man says a lot of things.', 23],
    ['The good knife', 'It costs more than your oven. It could slice a cloud.', 14],
    ['A very small telescope', 'You could see the rings of Saturn. Or into the flat opposite.', 19],
    ['One ticket left', 'Your favourite comedian, tonight. There’s only one seat.', 11],
    ['A leather jacket', 'It fits. It has never fitted anyone before.', 24],
    ['The spa across the road', 'Two hours. No questions. Cucumber.', 13],
    ['A guitar in the window', 'It’s blue. You don’t play the guitar. Yet.', 22],
    ['A cake for one', 'Three layers. You could eat it in the park and nobody would ever know.', 8],
    ['Fancy fountain pen', 'You’d write more letters. You would.', 15],
  ].map(([t, s, n]) =>
    card(t, s, [
      o('Buy it with my own money', -n),
      o('Buy it with our money, and say nothing', -n),
      o('Walk away'),
    ]),
  ),
  // The last star of the game
  end: [
    card(
      'No alarm tomorrow',
      'You did it. The alarm clock is off for good. How do you spend the first day of retirement?',
      [
        o('Start a world tour', -175, 26, 'trip'),
        o('Throw a party', -42, 14, 'fun'),
        o('Chai on the balcony', 0, 8, 'fun'),
      ],
    ),
    card(
      'The house with the good light',
      'A cottage by the sea is for sale. So, strangely, is your old scooter.',
      [
        o('Buy the cottage', -160, 22, 'home'),
        o('Buy back the scooter', -24, 13, 'fun'),
        o('Stay exactly here', 0, 8),
      ],
    ),
    card(
      'Speech, speech!',
      'Everyone you met along the way is in one room. Somebody hands you both a microphone.',
      [
        o('Announce a scholarship', -120, 22, 'build'),
        o('Sing. Badly', 0, 11, 'fun'),
        o('Thank everyone and sit down', 0, 6),
      ],
    ),
    card('One last box', 'You’re clearing out the cupboard. Forty years of your life fits in eleven boxes.', [
      o('Turn it into a book', -36, 16, 'build'),
      o('Give it all to the family', 0, 11, 'family'),
      o('Have a very big yard sale', 48, 2),
    ]),
  ],
}
for (const [type, list] of Object.entries(events)) list.forEach((e, i) => (e.id = type + i))
