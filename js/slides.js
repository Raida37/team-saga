// ============================================================
//  SLIDES — edit this file to change your presentation.
//  Each { ... } block is one slide, shown in this order.
//  Move a block up or down to reorder. Keep the commas between blocks.
//
//  Slide types:
//    title     – big opening / closing card (shows the join QR on the big screen)
//    section   – chapter card with a rune
//    content   – heading + bullets that appear one by one when you press →
//    meme      – meme card. Use  img: "memes/my-file.jpg"  for a real picture,
//                or  art: "🧔📧🪓"  for an emoji scene
//    quiz      – question with options. answer: index of the right option
//                (0 = first). Leave answer out for an opinion poll.
//                Every quiz needs its own unique id.
//    pyramid   – the five dysfunctions pyramid, revealed level by level
//    questions – the "Ask the speaker" board (all sticky notes)
//
//  notes: "..." on any slide = your private speaker notes (press N).
//  Text may use <b>bold</b> and <i>italic</i>.
// ============================================================

export const SLIDES = [
  {
    type: 'title',
    kicker: 'An interactive saga for teams',
    title: 'The Five Dysfunctions of a Team',
    subtitle: 'Scan the code, join the crew, and keep your phone in hand',
    notes: 'Welcome everyone. Ask them to scan the QR code. Wait until most phones are in.'
  },

  // ---------------- MEME WARM-UP ----------------
  {
    type: 'section', rune: 'ᛗ', chapter: 'Warm-up',
    title: 'The Mead Hall',
    subtitle: 'Memes first. Tap the reactions at the bottom of your phone.'
  },
  {
    type: 'meme',
    top: 'Me joining a meeting that could have been an email',
    art: '🧔‍♂️🪓📧',
    bottom: 'Raiding the calendar anyway',
    prompt: 'Tap 😂 if you have lived this'
  },
  {
    type: 'meme',
    top: 'The team: "We never have conflict!"',
    art: '🤐🙂🙂🙂',
    bottom: 'Also the team: 47 private DMs about it',
    prompt: 'Too real? 🔥'
  },
  {
    type: 'meme',
    top: '"I\'ll have it done by EOD"',
    art: '🌅🌇🌃🌄',
    bottom: 'End of which day, though',
    prompt: 'React if you have said it this week'
  },
  {
    type: 'meme',
    top: 'Group project: five Vikings in the longship',
    art: '🚣‍♂️😴😴😴😴',
    bottom: 'One of them is rowing',
    prompt: 'Which one are you? 👏'
  },
  {
    type: 'quiz', id: 'warmup-conflict', poll: true,
    question: 'When did your team last have a real, honest disagreement in a meeting?',
    options: ['This week', 'This month', 'This year', 'We are a very… peaceful village'],
    notes: 'No right answer. Use the result to tease the "artificial harmony" idea later.'
  },

  // ---------------- THE MODEL ----------------
  {
    type: 'content', chapter: 'The fable',
    title: 'A brilliant crew that keeps losing',
    bullets: [
      '<b>DecisionTech</b> had the money, the tech and the most talented executives in the valley',
      'Yet it was two years in and falling behind its rivals',
      'New CEO <b>Kathryn Petersen</b> sees the real problem: they are not a <i>team</i>',
      'Her tool: a model of five dysfunctions, each one built on the one below'
    ],
    quote: 'Not finance. Not strategy. Not technology. It is teamwork that remains the ultimate competitive advantage.',
    notes: 'Briefly introduce the characters: Jeff (former CEO), Mikey (marketing), Martin (tech), JR (sales), Jan (finance), Nick (operations), Carlos (support).'
  },
  {
    type: 'pyramid',
    title: 'The pyramid of dysfunction',
    notes: 'Press → five times to build the pyramid from the base. Stress that each level causes the next.'
  },
  {
    type: 'quiz', id: 'q-base', answer: 0,
    question: 'Which dysfunction sits at the very base of the pyramid?',
    options: ['Absence of trust', 'Fear of conflict', 'Lack of commitment', 'Inattention to results'],
    explain: 'Without trust, people will not risk conflict, and everything above collapses.'
  },

  // ---------------- I. TRUST ----------------
  {
    type: 'section', rune: 'ᚠ', chapter: 'Saga I',
    title: 'Absence of Trust',
    subtitle: 'The shield wall only holds if you can lean on the person next to you'
  },
  {
    type: 'content', chapter: 'Saga I · Trust',
    title: 'What trust really means here',
    bullets: [
      'Not "I can predict you". It is <b>vulnerability-based trust</b>',
      'Saying "I was wrong", "I need help", "you are better at this than me"',
      'Without it, people hide weaknesses and hesitate to ask for help',
      'They spend energy on <i>managing how they look</i> instead of the work'
    ]
  },
  {
    type: 'content', chapter: 'Saga I · Trust',
    title: 'How Kathryn builds it',
    bullets: [
      '<b>Personal histories:</b> where did you grow up, how many siblings, your first job',
      '<b>Team effectiveness exercise:</b> name each person\'s biggest strength and one thing to improve',
      '<b>Behavioural profiles:</b> understand how each person works',
      'The leader goes first and is vulnerable for real'
    ]
  },
  {
    type: 'quiz', id: 'q-trust', answer: 1,
    question: 'In Lencioni\'s model, trust is mostly about…',
    options: ['Being predictable', 'Being willing to be vulnerable', 'Being friends outside work', 'Being technically competent'],
    explain: 'Trust is the confidence that peers\' intentions are good, so there is no reason to be guarded.'
  },

  // ---------------- II. CONFLICT ----------------
  {
    type: 'section', rune: 'ᚦ', chapter: 'Saga II',
    title: 'Fear of Conflict',
    subtitle: 'A quiet longhouse is not always a peaceful one'
  },
  {
    type: 'content', chapter: 'Saga II · Conflict',
    title: 'Artificial harmony is the enemy',
    bullets: [
      'The conflict scale runs from <b>artificial harmony</b> to <b>personal attacks</b>',
      'Healthy teams live in the middle: passionate, unfiltered debate about <i>ideas</i>',
      'Avoiding it leads to boring meetings, back-channel politics and ignored issues',
      '<b>Mining for conflict:</b> someone digs out buried disagreements',
      '<b>Real-time permission:</b> "This is good. Keep going."'
    ]
  },
  {
    type: 'quiz', id: 'poll-meetings', poll: true,
    question: 'Honestly, in our meetings we mostly…',
    options: ['Nod along and fight later', 'Debate ideas openly', 'Get personal sometimes', 'Depends who is in the room']
  },

  // ---------------- III. COMMITMENT ----------------
  {
    type: 'section', rune: 'ᚱ', chapter: 'Saga III',
    title: 'Lack of Commitment',
    subtitle: 'Row in the same direction, even if you voted for the other fjord'
  },
  {
    type: 'content', chapter: 'Saga III · Commitment',
    title: 'Clarity and buy-in',
    bullets: [
      'Commitment does <b>not</b> need consensus or certainty',
      'People can <i>disagree and commit</i> once they feel heard',
      '<b>Cascading communication:</b> agree what to tell your own teams',
      '<b>Clear deadlines</b> and a quick <b>worst-case scenario</b> check',
      'Practise deciding on low-risk things first'
    ]
  },
  {
    type: 'quiz', id: 'q-commit', answer: 1,
    question: 'True or false: real commitment requires everyone to agree.',
    options: ['True', 'False'],
    explain: 'Great teams commit after every idea has been heard, even without consensus.'
  },

  // ---------------- IV. ACCOUNTABILITY ----------------
  {
    type: 'section', rune: 'ᛏ', chapter: 'Saga IV',
    title: 'Avoidance of Accountability',
    subtitle: 'A warrior who lets a shield-brother slack weakens the whole wall'
  },
  {
    type: 'content', chapter: 'Saga IV · Accountability',
    title: 'Peers, not the boss',
    bullets: [
      'The most effective pressure comes from <b>peers</b>, not the leader',
      'Avoiding uncomfortable conversations lets standards drop',
      '<b>Publish goals and standards</b> so everyone knows the bar',
      '<b>Simple, regular progress reviews</b>',
      '<b>Team rewards</b> instead of only individual ones'
    ]
  },
  {
    type: 'quiz', id: 'q-account', answer: 2,
    question: 'On a great team, the main source of accountability is…',
    options: ['The manager', 'HR and processes', 'Peers on the team', 'The customers'],
    explain: 'Peer pressure and the fear of letting respected teammates down are the strongest drivers.'
  },

  // ---------------- V. RESULTS ----------------
  {
    type: 'section', rune: 'ᛟ', chapter: 'Saga V',
    title: 'Inattention to Results',
    subtitle: 'Glory for one warrior means nothing if the village starves'
  },
  {
    type: 'content', chapter: 'Saga V · Results',
    title: 'Team status over ego',
    bullets: [
      'The pull of <b>status</b> and <b>ego</b> distracts from collective results',
      'Kathryn\'s "<b>first team</b>": your loyalty is to the leadership team, before your own department',
      '<b>Public declaration of results</b> raises the stakes',
      '<b>Results-based rewards</b> keep everyone pointed the same way'
    ]
  },
  {
    type: 'quiz', id: 'q-firstteam', answer: 3,
    question: 'What does "first team" mean in the book?',
    options: ['The team you joined first', 'The best performers only', 'Your own department', 'The leadership team you sit on comes before your department'],
    explain: 'Executives put the leadership team\'s results above their own department\'s interests.'
  },

  // ---------------- WRAP-UP ----------------
  {
    type: 'pyramid',
    title: 'The whole saga, one more time'
  },
  {
    type: 'quiz', id: 'poll-ours', poll: true,
    question: 'Which dysfunction hits OUR team the hardest?',
    options: ['Absence of trust', 'Fear of conflict', 'Lack of commitment', 'Avoidance of accountability', 'Inattention to results'],
    notes: 'Anonymous. Discuss the top answer and ask for one small action.'
  },
  {
    type: 'content', chapter: 'Your next raid',
    title: 'One small action each',
    bullets: [
      '<b>Trust:</b> admit one mistake or ask for help this week',
      '<b>Conflict:</b> say the thing you would normally save for the DM',
      '<b>Commitment:</b> end each meeting with "what exactly did we decide?"',
      '<b>Accountability:</b> call out a missed commitment kindly, peer to peer',
      '<b>Results:</b> share one team goal everyone can see'
    ]
  },
  {
    type: 'questions',
    title: 'Questions from the crew',
    notes: 'Click a sticky note when you have answered it.'
  },

  // ---------------- MEME COOL-DOWN ----------------
  {
    type: 'section', rune: 'ᛊ', chapter: 'Cool-down',
    title: 'Back to the Mead Hall',
    subtitle: 'One last round of memes'
  },
  {
    type: 'meme',
    top: 'Me before this session: "trust exercises are cringe"',
    art: '🙄➡️🥹',
    bottom: 'Me now: "I was wrong and I need help"',
    prompt: 'Send a ❤️ if you grew today'
  },
  {
    type: 'meme',
    top: 'When someone says "let\'s take this offline"',
    art: '⚔️🏃‍♂️💨',
    bottom: 'The healthy conflict, escaping',
    prompt: '😂 or 🔥?'
  },
  {
    type: 'title',
    kicker: 'Skål!',
    title: 'Thank you, crew',
    subtitle: 'Trust · Conflict · Commitment · Accountability · Results'
  }
];
