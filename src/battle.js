// Tactical Conversation Card Battle Engine
import { BASE_CARDS, GRIT_ULTIMATE_CARD } from './data.js';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildStarterDeck() {
  const recipe = [
    'warm_checkin', 'warm_checkin',
    'curious_question', 'curious_question',
    'deep_listen',
    'real_story', 'real_story',
    'gentle_reframe',
    'kopi_breath',
    'tailored_plan',
    'no_pressure'
  ];
  const byId = Object.fromEntries(BASE_CARDS.map(c => [c.id, c]));
  return shuffle(recipe.map((id, idx) => ({ ...byId[id], uid: `${id}_${idx}_${Math.random().toString(36).slice(2, 6)}` })));
}

export function createBattle(episode, { hasGritReady = false, practiceMode = false } = {}) {
  const battle = {
    episode,
    practiceMode,
    turn: 1,
    trust: 0,
    trustGoal: 100,
    doubt: episode.doubtStart,
    doubtMax: episode.doubtMax,
    composure: 50,
    composureMax: 50,
    composureShield: 0,
    ap: 3,
    apMax: 3,
    cluesFound: 0,
    hiddenRevealed: false,
    breakthroughAdded: false,
    gritConsumed: false,
    mood: 'guarded',
    speech: episode.surfaceQuote,
    intentIndex: 0,
    drawPile: buildStarterDeck(),
    discardPile: [],
    hand: [],
    status: 'active', // 'active' | 'won' | 'rescheduled'
    lastPop: null
  };

  drawCards(battle, 4);

  if (hasGritReady) {
    battle.hand.unshift({ ...GRIT_ULTIMATE_CARD, uid: 'grit_ult' });
  }

  return battle;
}

export function drawCards(battle, count) {
  for (let i = 0; i < count; i++) {
    if (battle.drawPile.length === 0) {
      if (battle.discardPile.length === 0) break;
      battle.drawPile = shuffle(battle.discardPile);
      battle.discardPile = [];
    }
    const card = battle.drawPile.pop();
    if (card) battle.hand.push(card);
  }
}

export function getCurrentIntent(battle) {
  const intents = battle.episode.intents;
  return intents[battle.intentIndex % intents.length];
}

export function playCard(battle, cardUid) {
  if (battle.status !== 'active') return { ok: false };
  const idx = battle.hand.findIndex(c => c.uid === cardUid);
  if (idx === -1) return { ok: false };

  const card = battle.hand[idx];
  if (card.cost > battle.ap) {
    return { ok: false, reason: 'Not enough AP this turn!' };
  }

  battle.ap -= card.cost;
  battle.hand.splice(idx, 1);

  // Special cards don't recycle into discard
  if (card.type !== 'breakthrough' && card.type !== 'grit') {
    battle.discardPile.push(card);
  }

  const fx = card.effects || {};
  const events = [];

  if (fx.consumesGrit) {
    battle.gritConsumed = true;
    events.push({ type: 'grit_used', label: 'UNSHAKEABLE!' });
  }

  if (fx.shatterDoubt && battle.doubt > 0) {
    battle.doubt = 0;
    events.push({ type: 'doubt', label: 'DOUBT SHATTERED!' });
  } else if (fx.meltDoubt) {
    const melted = Math.min(battle.doubt, fx.meltDoubt);
    battle.doubt = Math.max(0, battle.doubt - fx.meltDoubt);
    if (melted > 0) events.push({ type: 'doubt', label: `-${melted} Doubt` });
  }

  let totalTrustGain = 0;
  if (fx.trust) {
    // Doubt Wall softens raw Trust pitches by 40% if still > 0
    const effective = battle.doubt > 0 ? Math.round(fx.trust * 0.6) : fx.trust;
    totalTrustGain += effective;
  }
  if (fx.trueTrust) {
    totalTrustGain += fx.trueTrust;
  }
  if (totalTrustGain > 0) {
    battle.trust = Math.min(battle.trustGoal, battle.trust + totalTrustGain);
    events.push({ type: 'trust', label: `+${totalTrustGain} Trust` });
  }

  if (fx.healComposure) {
    battle.composure = Math.min(battle.composureMax, battle.composure + fx.healComposure);
    events.push({ type: 'composure', label: `+${fx.healComposure} Composure` });
  }

  if (fx.shieldComposure) {
    battle.composureShield += fx.shieldComposure;
    events.push({ type: 'shield', label: `+${fx.shieldComposure} Guard` });
  }

  let justRevealed = false;
  if (fx.clue && !battle.hiddenRevealed) {
    battle.cluesFound = Math.min(battle.episode.cluesNeeded, battle.cluesFound + fx.clue);
    events.push({ type: 'clue', label: `Clue ${battle.cluesFound}/${battle.episode.cluesNeeded}!` });
    if (battle.cluesFound >= battle.episode.cluesNeeded) {
      battle.hiddenRevealed = true;
      justRevealed = true;
      battle.mood = 'thinking';
      battle.speech = `"...Okay, honestly? ${battle.episode.hiddenFear}"`;
      if (!battle.breakthroughAdded) {
        battle.breakthroughAdded = true;
        battle.hand.unshift({ ...battle.episode.breakthroughCard, uid: 'breakthrough_card' });
      }
    } else {
      battle.mood = 'thinking';
      battle.speech = `"Hmm... you're actually listening, not just reciting a script."`;
    }
  } else if (card.type === 'breakthrough') {
    battle.mood = 'warm';
    battle.speech = `"Wait... nobody ever explained it to me like that before. Let's look at the options."`;
  } else if (totalTrustGain >= 18) {
    battle.mood = 'warm';
    battle.speech = `"Okay, that actually makes a lot of sense..."`;
  }

  if (battle.trust >= battle.trustGoal) {
    battle.status = 'won';
    battle.mood = 'warm';
  }

  return { ok: true, card, events, justRevealed };
}

export function endTurn(battle) {
  if (battle.status !== 'active') return { ok: false };

  const intent = getCurrentIntent(battle);
  const rawDmg = intent.damage;
  const blocked = Math.min(rawDmg, battle.composureShield);
  const finalDmg = Math.max(0, rawDmg - blocked);

  battle.composure = Math.max(0, battle.composure - finalDmg);
  const doubtGain = battle.hiddenRevealed ? Math.ceil(intent.addDoubt / 2) : intent.addDoubt;
  battle.doubt = Math.min(battle.doubtMax, battle.doubt + doubtGain);
  battle.speech = intent.line;
  battle.mood = battle.hiddenRevealed ? 'thinking' : 'guarded';

  if (battle.composure <= 0) {
    battle.status = 'rescheduled';
    return { ok: true, intent, finalDmg, blocked, rescheduled: true };
  }

  // Next turn setup: keep unplayed special cards in hand, recycle normal cards
  const specials = battle.hand.filter(c => c.type === 'breakthrough' || c.type === 'grit');
  const normals = battle.hand.filter(c => c.type !== 'breakthrough' && c.type !== 'grit');
  battle.discardPile.push(...normals);
  battle.hand = [...specials];

  battle.turn += 1;
  battle.ap = battle.apMax;
  battle.composureShield = 0;
  battle.intentIndex += 1;

  drawCards(battle, 4);

  return { ok: true, intent, finalDmg, blocked, rescheduled: false };
}
