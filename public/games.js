// Mini games. Each player plays on their own and the results are compared.
//   mind     say the same thing                       know    {who} answers for real, {other} guesses
//   most     three quick rounds of "you or me?"       pot     split or steal
//   standoff who gives in first                       quiz    a question about the city
//   react, timing, memory, mash   quick skill games (drawn by play.js)
const same = (list) => list.map(([title, story, ...answers]) => ({ title, story, answers }))

export const mind = same([
  ['Midnight cravings', 'It’s 1 am. What are you two ordering?', 'Dosa', 'Biryani', 'Ice cream'],
  ['The escape plan', 'A free weekend. Where do you go?', 'Mountains', 'Beach', 'Back to bed'],
  ['The last slice', 'Who gets it?', 'Whoever paid', 'Whoever’s hungrier', 'Split it'],
  [
    'The house is on fire',
    'Everyone’s safe. What do you save?',
    'The photos',
    'The laptop',
    'The good biscuits',
  ],
  ['A spider the size of a plate', 'Who deals with it?', '{who}', '{other}', 'We live here together now'],
  ['The first big fight', 'What was it about?', 'Money', 'Family', 'Being late'],
  ['Stuck in a lift', 'Two hours. What do you do?', 'Tell secrets', 'Play games', 'Panic quietly'],
  ['A stranger’s party', 'Where will we find you two?', 'By the food', 'On the dance floor', 'Leaving early'],
  ['The time machine', 'One trip. Where do you go?', 'The day we met', 'The future', 'Before all this'],
  ['You win ₹1 crore', 'What’s the first thing you do?', 'Tell nobody', 'Quit our jobs', 'Buy a house'],
  ['Making up', 'How does a fight usually end?', 'A hug', 'Food', 'Pretending it never happened'],
  ['Our worst habit', 'As a couple. Be honest.', 'Phones', 'Being late', 'Not talking about it'],
  ['The zombie apocalypse', 'Who survives?', '{who}', '{other}', 'Neither of us lasts a day'],
  ['Growing old', 'You’re 80. What are you doing?', 'Gardening', 'Causing trouble', 'Still arguing'],
  ['What keeps us together?', 'Pick one.', 'Laughing', 'Trust', 'Stubbornness'],
])
// {who} answers truthfully about themselves. {other} guesses what they said.
export const know = same([
  [
    'The phone test',
    '{other} leaves an unlocked phone on the table. What does {who} do?',
    'Read it',
    'Turn it face down',
    'Fight the urge, then read it',
  ],
  [
    'The apology',
    'After a fight, {who} thinks…',
    '“I was right”',
    '“I should say sorry”',
    '“What were we fighting about?”',
  ],
  [
    'The secret fear',
    'What scares {who} most?',
    'Being ordinary',
    'Being alone',
    'Turning into their parents',
  ],
  [
    'The ex question',
    '{who} bumps into an ex. What happens?',
    'A polite hello',
    'Hides behind a plant',
    'Talks for an hour',
  ],
  [
    'The money question',
    '{who} finds ₹5,000 in an old coat. What now?',
    'Spends it alone',
    'Tells {other}',
    'Saves it and forgets',
  ],
  ['The lie', 'What does {who} lie about most?', '“I’m fine”', '“I’m five minutes away”', '“It was on sale”'],
  [
    'The compliment',
    'What would {who} most like to hear?',
    '“You’re funny”',
    '“I’m proud of you”',
    '“You look amazing”',
  ],
  [
    'The deal-breaker',
    'Which of these would {who} find hardest to forgive?',
    'A secret debt',
    'A secret kiss',
    'A secret opinion of their mother',
  ],
  [
    'The other life',
    'If you’d never met, where would {who} be now?',
    'Rich and bored',
    'Travelling',
    'Exactly the same, but sadder',
  ],
  [
    'The jealousy test',
    'What makes {who} jealous?',
    'Old photos',
    'Good-looking colleagues',
    '“I don’t get jealous” (lie)',
  ],
  ['The argument', 'When {who} is angry, {who}…', 'Goes silent', 'Gets loud', 'Starts cleaning'],
  [
    'The in-laws',
    'What does {who} really think of {other}’s family?',
    'Love them',
    'Love them from far away',
    'No comment',
  ],
  [
    'The confession',
    'Has {who} ever practised an argument in the shower?',
    'Every week',
    'Once or twice',
    'Never. Suspiciously quick answer',
  ],
  [
    'The sacrifice',
    'Would {who} move to the other side of the world for {other}?',
    'Tomorrow',
    'After a long think',
    'Only if the food is good',
  ],
])
// "Who's more likely to…" Three are drawn each time.
export const most = [
  'cry at an advert',
  'forget the anniversary',
  'win an argument with a lawyer',
  'get arrested, by accident',
  'spend the rent on something stupid',
  'fall asleep during a serious talk',
  'flirt to get a free coffee',
  'read the other’s messages',
  'survive alone in the jungle',
  'say “I’m fine” and not be fine',
  'say sorry first',
  'talk to an ex',
  'become famous',
  'join a cult by mistake',
  'be the strict parent',
  'keep a secret for ten years',
  'get lost with a map',
  'be the parents’ favourite',
  'start the next fight',
  'quit everything and move to a beach',
  'marry someone after three weeks',
  'eat the other’s leftovers and lie about it',
]
export const pot = [
  ['Split or steal', 'A game show host is holding ₹60,000. You each choose in secret.'],
  [
    'The envelope',
    'A rich uncle leaves an envelope on the table and walks out. “Share it,” he says. “Or don’t.”',
  ],
  [
    'The last lifeboat ticket',
    'A film director gives you one prize to divide. The cameras are on both your faces.',
  ],
].map(([title, story]) => ({ title, story, answers: ['Split it', 'Steal it for my dream'] }))
export const standoff = [
  [
    'The bin',
    'It’s full. It’s been full since Tuesday. You’ve both seen it. You both know you’ve both seen it.',
    'Take it out',
    'Pretend I haven’t seen it',
  ],
  [
    'The phone call',
    'Someone has to ring your parents and say you’re not coming for the holidays.',
    'I’ll ring them',
    'Your turn, surely',
  ],
  [
    'The spider',
    'It’s in the bath. It has rolled up its sleeves.',
    'I’ll deal with it',
    'Wait outside and listen',
  ],
  [
    'The crying neighbour',
    'She’s at the door. She wants to talk about her ex. She always wants to talk about her ex.',
    'I’ll open the door',
    'Lie on the floor, silently',
  ],
].map(([title, story, ...answers]) => ({ title, story, answers }))
// Skill games that can happen anywhere, for when the city's own one has been played
export const anywhere = [
  [
    'react',
    'Don’t drop Grandma’s vase',
    'It’s wobbling. It’s wobbling. Catch it the moment it falls.',
    'Catch it!',
  ],
  [
    'timing',
    'Parallel parking',
    'Eleven people are watching. Stop the marker in the green to get it in.',
    'Stop!',
  ],
  ['memory', 'Did we pack everything?', 'Look in the suitcase. Close it. What’s missing?', 'Ready'],
  ['mash', 'The jar', 'You’ve both been trying to open it for a week. Tap to twist.', 'Twist!'],
  ['react', 'Last samosa', 'One samosa, two hands. Go when the plate lands.', 'Mine!'],
  ['timing', 'Rice for two', 'A minute too long and it’s glue. Turn off the heat in the green.', 'Off!'],
  [
    'mash',
    'The flat-pack wardrobe',
    'There are no instructions. There were never any instructions. Hammer!',
    'Hammer!',
  ],
].map(([game, title, story, go]) => ({ game, title, story, go }))
export const gameNames = {
  mind: 'Mind reader',
  know: 'How well do you know me?',
  most: 'You or me?',
  pot: 'Split or steal',
  standoff: 'Stand-off',
  quiz: 'City quiz',
  react: 'Reflexes',
  timing: 'Perfect timing',
  memory: 'Memory',
  mash: 'Speed',
}
export const skill = ['react', 'timing', 'memory', 'mash']
