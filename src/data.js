// Core game data: Real-world Desk Actions, Tactic Cards, Office Banter, and 3 Story Episodes

export const DESK_ACTIONS = [
  {
    id: 'outreach',
    emoji: '📱',
    label: '+1 Outreach',
    sub: '+1 Focus Energy',
    energy: 1,
    grit: 0,
    toast: 'Nice! Seed planted. +1 Focus Energy.'
  },
  {
    id: 'followup',
    emoji: '🔁',
    label: '+1 Follow-Up',
    sub: '+1 Energy • Streak',
    energy: 1,
    grit: 5,
    toast: 'Fortune is in the follow-up! +1 Energy & +5% Grit.'
  },
  {
    id: 'rejected',
    emoji: '🛡️',
    label: 'Rejected / Ghosted',
    sub: '+1 Energy • +25% Grit!',
    energy: 1,
    grit: 25,
    styleClass: 'rejected',
    toast: 'Armor upgraded! Every "No" charges your Grit (+25%).'
  },
  {
    id: 'appointment',
    emoji: '☕',
    label: '+1 Appointment',
    sub: '+2 Focus Energy',
    energy: 2,
    grit: 10,
    toast: 'Meeting locked in! +2 Focus Energy.'
  },
  {
    id: 'closed',
    emoji: '🌟',
    label: '+1 Family Shielded (Closed!)',
    sub: '+3 Energy • Golden Shield Badge',
    energy: 3,
    grit: 15,
    styleClass: 'closed',
    toast: 'ALHAMDULILLAH / YES! Another family protected! +3 Energy 🌟'
  }
];

export const OFFICE_BANTER = [
  {
    speaker: 'Kak Nora (Senior Unit Lead)',
    characterId: 'nora',
    text: '"Remember dik—we don\'t sell policies, we shield families before the rain starts. Log your real reps above to charge Focus Energy!"'
  },
  {
    speaker: 'Jason (Desk Buddy)',
    characterId: 'jason',
    text: '"Bro I just got blue-ticked twice before lunch 😂 Logged both under Rejected/Ghosted and now my Unshakeable ultimate is almost ready!"'
  },
  {
    speaker: 'Kak Nora (Senior Unit Lead)',
    characterId: 'nora',
    text: '"Surface objections are rarely the real reason. Use Listen & Question cards in battle to uncover what the client is actually worried about."'
  },
  {
    speaker: 'Jason (Desk Buddy)',
    characterId: 'jason',
    text: '"Want to show the office crew how the card battle plays without messing up your real stats? Flip Practice Mode on the top right!"'
  }
];

export const BASE_CARDS = [
  {
    id: 'warm_checkin',
    name: 'Warm Check-In',
    type: 'empathy',
    tag: 'Empathy',
    cost: 1,
    desc: 'Melt 12 Doubt Wall and gain +8 Trust.',
    effects: { meltDoubt: 12, trust: 8 }
  },
  {
    id: 'curious_question',
    name: 'Curious Question',
    type: 'insight',
    tag: 'Listen',
    cost: 1,
    desc: 'Uncover 1 Clue toward their Hidden Fear. +6 Trust.',
    effects: { clue: 1, trust: 6 }
  },
  {
    id: 'deep_listen',
    name: 'Hold the Silence',
    type: 'insight',
    tag: 'Listen',
    cost: 1,
    desc: 'Uncover 1 Clue and melt 10 Doubt Wall.',
    effects: { clue: 1, meltDoubt: 10 }
  },
  {
    id: 'real_story',
    name: 'Real Claim Story',
    type: 'trust',
    tag: 'Trust',
    cost: 1,
    desc: 'Gain +20 Trust (reduced if Doubt Wall is still high).',
    effects: { trust: 20 }
  },
  {
    id: 'gentle_reframe',
    name: 'Gentle Reframe',
    type: 'empathy',
    tag: 'Empathy',
    cost: 1,
    desc: 'Melt 18 Doubt Wall and restore +6 Composure.',
    effects: { meltDoubt: 18, healComposure: 6 }
  },
  {
    id: 'kopi_breath',
    name: 'Breathe & Reset',
    type: 'composure',
    tag: 'Composure',
    cost: 1,
    desc: 'Restore +14 Composure & block 10 damage next objection.',
    effects: { healComposure: 14, shieldComposure: 10 }
  },
  {
    id: 'tailored_plan',
    name: 'Tailored Protection',
    type: 'trust',
    tag: 'Trust',
    cost: 2,
    desc: 'Gain +32 Trust & melt 8 Doubt Wall.',
    effects: { trust: 32, meltDoubt: 8 }
  },
  {
    id: 'no_pressure',
    name: 'Zero-Pressure Promise',
    type: 'empathy',
    tag: 'Empathy',
    cost: 1,
    desc: 'Melt 14 Doubt Wall. Gain +10 Trust (ignores Doubt Wall).',
    effects: { meltDoubt: 14, trueTrust: 10 }
  }
];

export const GRIT_ULTIMATE_CARD = {
  id: 'unshakeable_grit',
  name: 'UNSHAKEABLE (Real-World Grit)',
  type: 'grit',
  tag: 'Grit Ultimate',
  cost: 0,
  desc: 'Earned from real-world rejections! Restore +20 Composure, melt 20 Doubt, +18 Trust.',
  effects: { healComposure: 20, meltDoubt: 20, trueTrust: 18, consumesGrit: true }
};

export const EPISODES = [
  {
    id: 'ep1_hakim',
    number: 1,
    energyCost: 2,
    title: '"Bro, Next Month Lah"',
    prospectId: 'hakim',
    prospectName: 'Hakim, 29',
    prospectRole: 'New Dad • Junior Engineer',
    surfaceQuote: '"Bro, super busy this month lah. Next month I message you, okay?"',
    doubtStart: 28,
    doubtMax: 40,
    cluesNeeded: 2,
    clues: [
      'Clue 1: Hakim keeps glancing at his phone calculator whenever monthly budgets come up.',
      'Clue 2: He asks softly if a plan gets cancelled immediately if someone misses one tight month.'
    ],
    hiddenFear: 'Overwhelmed by newborn expenses—he’s embarrassed to admit he thinks good Takaful is out of his budget.',
    breakthroughCard: {
      id: 'bt_hakim',
      name: 'BREAKTHROUGH: Start Small, Shield Now',
      type: 'breakthrough',
      tag: 'Breakthrough',
      cost: 0,
      desc: 'Shatter ALL Doubt Wall and surge +38 Trust! ("We build around your baby budget—no judgment.")',
      effects: { shatterDoubt: true, trueTrust: 38, healComposure: 10 }
    },
    introLines: [
      {
        speaker: 'Kak Nora',
        characterId: 'nora',
        mood: 'warm',
        text: 'Your old uni friend Hakim just had his first baby. He asked for a quote two weeks ago, then went quiet.'
      },
      {
        speaker: 'Hakim',
        characterId: 'hakim',
        mood: 'guarded',
        text: 'Hey bro, sorry slow reply! Crazy month with the baby. Let’s talk next month lah, okay?'
      },
      {
        speaker: 'Kak Nora',
        characterId: 'nora',
        mood: 'thinking',
        text: 'Tip: Don’t hard-sell into his Doubt Wall. Play Listen cards to uncover 2 Clues—his real worry isn’t time.'
      }
    ],
    intents: [
      { label: 'Stall: "Next month lah"', damage: 10, addDoubt: 6, line: '"Honestly bro, I don’t even have 10 minutes right now."' },
      { label: 'Deflect: "Later I check"', damage: 12, addDoubt: 8, line: '"Everything is expensive nowadays... maybe after bonus."' },
      { label: 'Guard Up: "Sounds pricey"', damage: 14, addDoubt: 6, line: '"I heard Takaful plans cost RM300–400 a month right? Too heavy lah."' }
    ],
    epilogue: {
      badge: 'FLASH-FORWARD • 8 MONTHS LATER',
      title: 'The Rain Came Early',
      story: 'At 2:15 AM on a Tuesday, Hakim’s 10-month-old son spiked a 39.8°C fever—dengue. At the hospital admission counter, his hands were shaking. Then he tapped the medical card you helped him tailor to his starter budget. Admission approved in 12 minutes. The next morning, he texted you one line: "Bro, thank you for not giving up on me when I kept saying next month."',
      takeaway: 'Process Lesson: "Next month" is often quiet financial stress. Listening with zero judgment turns hesitation into lifelong protection.'
    }
  },
  {
    id: 'ep2_meiling',
    number: 2,
    energyCost: 2,
    title: '"My Company Covers Everything"',
    prospectId: 'meiling',
    prospectName: 'Mei Ling, 34',
    prospectRole: 'Corporate Team Lead',
    surfaceQuote: '"Thanks, but my company medical card is already very good. No need extra."',
    doubtStart: 36,
    doubtMax: 45,
    cluesNeeded: 2,
    clues: [
      'Clue 1: She mentions she’s considering a career switch next year—and her parents just retired.',
      'Clue 2: She doesn’t realize corporate medical cards end the day you resign or face a critical illness break.'
    ],
    hiddenFear: 'She’s the quiet pillar supporting her aging parents—if a major illness forces her off work, her company card won’t replace her income.',
    breakthroughCard: {
      id: 'bt_meiling',
      name: 'BREAKTHROUGH: Protect the Pillar',
      type: 'breakthrough',
      tag: 'Breakthrough',
      cost: 0,
      desc: 'Shatter ALL Doubt Wall and surge +42 Trust! ("Your company insures the role; this shields YOU and your parents.")',
      effects: { shatterDoubt: true, trueTrust: 42, healComposure: 10 }
    },
    introLines: [
      {
        speaker: 'Jason',
        characterId: 'jason',
        mood: 'warm',
        text: 'Mei Ling is sharp—she’s a corporate lead and she hates fluffy sales pitches. Keep your composure steady!'
      },
      {
        speaker: 'Mei Ling',
        characterId: 'meiling',
        mood: 'guarded',
        text: 'I appreciate you coming by, truly. But my MNC gives me great coverage already. I don’t want to duplicate.'
      }
    ],
    intents: [
      { label: 'Logic Wall: "No duplication"', damage: 13, addDoubt: 8, line: '"Why pay out of pocket when HR already covers RM100k a year?"' },
      { label: 'Time Pressure: "5 mins left"', damage: 15, addDoubt: 6, line: '"I have a regional standup in 5 minutes—make it quick."' },
      { label: 'Skepticism: "Same pitch"', damage: 14, addDoubt: 10, line: '"Every agent says corporate plans aren’t enough. Prove it."' }
    ],
    epilogue: {
      badge: 'FLASH-FORWARD • 14 MONTHS LATER',
      title: 'Freedom to Choose',
      story: 'A year later, Mei Ling’s company went through a sudden restructuring right when she needed a minor surgery. While colleagues scrambled, her personal shield covered her specialist care without touching her parents’ retirement fund—and gave her the breathing room to land an even better role.',
      takeaway: 'Process Lesson: Respect smart prospects. When you uncover who they are quietly protecting, the conversation shifts from cost to responsibility.'
    }
  },
  {
    id: 'ep3_faizal',
    number: 3,
    energyCost: 3,
    title: '"Seen at 2:14 PM"',
    prospectId: 'faizal',
    prospectName: 'Abang Faizal, 41',
    prospectRole: 'Café & Catering Owner',
    surfaceQuote: '✓✓ Seen at 2:14 PM — (No reply for 9 days)',
    doubtStart: 42,
    doubtMax: 50,
    cluesNeeded: 2,
    clues: [
      'Clue 1: He drops a bitter joke: "Agents are super fast before signing, then vanish like ghosts."',
      'Clue 2: Five years ago, a previous agent left him stranded during his wife’s hospital claim.'
    ],
    hiddenFear: 'He isn’t against Takaful—he’s been burned before and is terrified of trusting another agent who disappears when it counts.',
    breakthroughCard: {
      id: 'bt_faizal',
      name: 'BREAKTHROUGH: Here When It Counts',
      type: 'breakthrough',
      tag: 'Breakthrough',
      cost: 0,
      desc: 'Shatter ALL Doubt Wall and surge +45 Trust! (Show your real service promise & claim walkthrough.)',
      effects: { shatterDoubt: true, trueTrust: 45, healComposure: 12 }
    },
    introLines: [
      {
        speaker: 'Kak Nora',
        characterId: 'nora',
        mood: 'thinking',
        text: 'Abang Faizal ghosted after asking for a business-owner plan. Most agents stop here—let’s see what happens when you show up with patience.'
      },
      {
        speaker: 'Abang Faizal',
        characterId: 'faizal',
        mood: 'guarded',
        text: 'Eh, you still followed up ah? Honestly dik, I’ve heard all the sweet promises before.'
      }
    ],
    intents: [
      { label: 'Cold Shoulder: "All the same"', damage: 15, addDoubt: 8, line: '"Before sign, reply in 2 seconds. After sign, gone!"' },
      { label: 'Brush Off: "Busy kitchen"', damage: 14, addDoubt: 10, line: '"I’ve got 60 catering packs to prep, don’t waste my time."' },
      { label: 'Hard Test: "Why trust you?"', damage: 17, addDoubt: 8, line: '"Give me one real reason you won’t disappear next year."' }
    ],
    epilogue: {
      badge: 'FLASH-FORWARD • 6 MONTHS LATER',
      title: 'The Referral Ripple',
      story: 'When Abang Faizal’s delivery van got side-swiped and he strained his shoulder, you were the first person at the clinic helping with his claim forms. Two weeks later, he introduced you to three other café owners on his street: "This one actually stays."',
      takeaway: 'Process Lesson: Ghosting is rarely about you. Showing up calmly and consistently heals the distrust left behind by others.'
    }
  }
];
