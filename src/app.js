import { DESK_ACTIONS, OFFICE_BANTER, EPISODES } from './data.js';
import { renderPortrait } from './portraits.js';
import { loadState, saveState, createDefaultState, totalReps, getGritRank } from './state.js';
import { createBattle, getCurrentIntent, playCard, endTurn } from './battle.js';
import { sfx } from './sfx.js';

const root = document.getElementById('screen-root');
const toastLayer = document.getElementById('toast-layer');
const modalLayer = document.getElementById('modal-layer');
const btnPractice = document.getElementById('btn-practice-toggle');
const practiceLabel = document.getElementById('practice-label');
const btnSound = document.getElementById('btn-sound-toggle');

let state = loadState();
sfx.setEnabled(state.soundEnabled);

// App runtime view state
let view = {
  screen: 'hub', // 'hub' | 'intro' | 'battle' | 'epilogue' | 'rescheduled'
  episode: null,
  introIdx: 0,
  battle: null
};

function showToast(message, variant = 'gold') {
  const el = document.createElement('div');
  el.className = `toast ${variant}`;
  el.textContent = message;
  toastLayer.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'all 0.2s ease';
    setTimeout(() => el.remove(), 220);
  }, 2400);
}

function showFloatPop(text, color = '#34d399') {
  const stage = document.querySelector('.battle-wrap');
  if (!stage) return;
  const pop = document.createElement('div');
  pop.className = 'float-pop';
  pop.style.color = color;
  pop.textContent = text;
  stage.appendChild(pop);
  setTimeout(() => pop.remove(), 980);
}

function updateTopControls() {
  if (state.practiceMode) {
    btnPractice.classList.add('practice');
    practiceLabel.textContent = 'Practice Mode';
  } else {
    btnPractice.classList.remove('practice');
    practiceLabel.textContent = 'Live Mode';
  }
  btnSound.textContent = state.soundEnabled ? '🔊' : '🔇';
}

btnPractice.addEventListener('click', () => {
  state.practiceMode = !state.practiceMode;
  saveState(state);
  sfx.tap();
  updateTopControls();
  showToast(
    state.practiceMode
      ? 'Practice Mode ON: Play any episode free without touching real-world stats.'
      : 'Live Mode ON: Real-world reps fuel your Focus Energy & Grit!',
    state.practiceMode ? 'gold' : 'emerald'
  );
  if (view.screen === 'hub') render();
});

btnSound.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  sfx.setEnabled(state.soundEnabled);
  saveState(state);
  updateTopControls();
  if (state.soundEnabled) sfx.tap();
});

// ================= HUB SCREEN =================
function renderHub() {
  const banter = OFFICE_BANTER[state.banterIndex % OFFICE_BANTER.length];
  const energyPct = Math.round((state.energy / state.maxEnergy) * 100);
  const gritReady = state.grit >= 100;

  root.innerHTML = `
    ${state.practiceMode ? `
      <div class="practice-banner">
        <span>🧪 <strong>Practice Mode:</strong> Episodes are free to test—real stats stay clean.</span>
      </div>
    ` : ''}

    <section class="panel">
      <div class="panel-header">
        <h2 class="panel-title">Agency Desk • 1-Tap Rep Log</h2>
        <span style="font-size:11.5px; color:var(--emerald); font-weight:700;">${totalReps(state)} reps today</span>
      </div>

      <div class="stats-row">
        <div class="meter-box">
          <div class="meter-top">
            <span>⚡ Focus Energy</span>
            <span class="meter-value gold">${state.energy}/${state.maxEnergy}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill gold" style="width:${energyPct}%"></div>
          </div>
          <div class="meter-hint">Unlocks story episodes</div>
        </div>

        <div class="meter-box">
          <div class="meter-top">
            <span>🛡️ Rejection Grit</span>
            <span class="meter-value coral">${state.grit}%</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill coral" style="width:${state.grit}%"></div>
          </div>
          <div class="meter-hint">${gritReady ? '🔥 UNSHAKEABLE ready!' : '100% = Free Ultimate Card'}</div>
        </div>
      </div>

      <div class="quick-log-grid">
        ${DESK_ACTIONS.map(a => `
          <button class="log-btn ${a.styleClass || ''}" data-action="${a.id}" type="button">
            <span class="log-left">
              <span class="log-emoji">${a.emoji}</span>
              <span>
                <span class="log-name">${a.label}</span>
                <span class="log-sub">${a.sub}</span>
              </span>
            </span>
            <span class="log-count">${state.counts[a.id]}</span>
          </button>
        `).join('')}
      </div>
    </section>

    <section class="banter-card" id="banter-tap" role="button" tabindex="0" title="Tap for next office tip">
      <div class="avatar-sm">${renderPortrait(banter.characterId, 'warm')}</div>
      <div>
        <div class="banter-speaker">${banter.speaker}</div>
        <p class="banter-text">${banter.text}</p>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header">
        <h2 class="panel-title">Season 1 • Client Casefiles</h2>
        <span style="font-size:11.5px; color:var(--text-muted);">${state.shieldedEpisodes.length}/${EPISODES.length} Shielded</span>
      </div>

      <div class="episode-list">
        ${EPISODES.map(ep => {
          const isShielded = state.shieldedEpisodes.includes(ep.id);
          const canAfford = state.practiceMode || state.energy >= ep.energyCost;
          const btnText = state.practiceMode
            ? (isShielded ? 'Replay (Free)' : 'Play (Free)')
            : (isShielded ? `Replay (${ep.energyCost}⚡)` : `Start (${ep.energyCost}⚡)`);

          return `
            <div class="episode-card ${isShielded ? 'shielded' : ''}">
              <div class="episode-portrait">${renderPortrait(ep.prospectId, isShielded ? 'warm' : 'guarded')}</div>
              <div class="episode-info">
                <div class="episode-tag">EP ${ep.number} ${isShielded ? '• SHIELDED ✓' : '• ACTIVE CASE'}</div>
                <div class="episode-title">${ep.title}</div>
                <p class="episode-quote">${ep.prospectName} — ${ep.prospectRole}</p>
              </div>
              <button class="btn btn-sm ${isShielded ? 'btn-emerald' : 'btn-primary'}" data-play-ep="${ep.id}" ${canAfford ? '' : 'disabled'} type="button">
                ${btnText}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </section>

    <div class="hub-actions">
      <button id="btn-share-card" class="btn btn-emerald" style="flex:1;" type="button">
        📲 Share Daily Shield
      </button>
      <button id="btn-reset-day" class="btn btn-ghost btn-sm" type="button" title="Reset today's counters">
        ↺ Reset
      </button>
    </div>
  `;

  // Bind 1-tap desk logs
  root.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.practiceMode) {
        sfx.tap();
        showToast('Switch back to Live Mode to log real-world reps!', 'gold');
        return;
      }
      const action = DESK_ACTIONS.find(a => a.id === btn.dataset.action);
      if (!action) return;
      state.counts[action.id] += 1;
      state.energy = Math.min(state.maxEnergy, state.energy + action.energy);
      state.grit = Math.min(100, state.grit + action.grit);
      state.banterIndex = (state.banterIndex + 1) % OFFICE_BANTER.length;
      saveState(state);

      if (action.id === 'rejected') {
        sfx.gritCharge();
        showToast(action.toast, 'coral');
      } else if (action.id === 'closed') {
        sfx.shieldVictory();
        showToast(action.toast, 'emerald');
      } else {
        sfx.logAction();
        showToast(action.toast, 'gold');
      }
      render();
    });
  });

  // Cycle banter on tap
  const banterEl = document.getElementById('banter-tap');
  if (banterEl) {
    banterEl.addEventListener('click', () => {
      state.banterIndex = (state.banterIndex + 1) % OFFICE_BANTER.length;
      saveState(state);
      sfx.tap();
      render();
    });
  }

  // Start episodes
  root.querySelectorAll('[data-play-ep]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ep = EPISODES.find(e => e.id === btn.dataset.playEp);
      if (!ep) return;
      if (!state.practiceMode) {
        if (state.energy < ep.energyCost) {
          showToast(`Log ${ep.energyCost - state.energy} more real rep(s) to charge Focus Energy!`, 'gold');
          return;
        }
        state.energy -= ep.energyCost;
        saveState(state);
      }
      sfx.tap();
      view = { screen: 'intro', episode: ep, introIdx: 0, battle: null };
      render();
    });
  });

  document.getElementById('btn-share-card').addEventListener('click', () => {
    sfx.tap();
    openShareModal();
  });

  document.getElementById('btn-reset-day').addEventListener('click', () => {
    if (confirm('Reset today’s reps and progress back to fresh start?')) {
      const keepName = state.agentName;
      const keepSound = state.soundEnabled;
      state = createDefaultState();
      state.agentName = keepName;
      state.soundEnabled = keepSound;
      saveState(state);
      sfx.tap();
      showToast('Fresh day started! Let’s shield some families.', 'emerald');
      render();
    }
  });
}

// ================= INTRO SCREEN =================
function renderIntro() {
  const ep = view.episode;
  const line = ep.introLines[view.introIdx];
  const isLast = view.introIdx >= ep.introLines.length - 1;

  root.innerHTML = `
    <div class="story-stage">
      <div class="battle-topbar">
        <span>Episode ${ep.number} • ${ep.title}</span>
        <button id="btn-skip-intro" class="btn btn-ghost btn-sm" type="button">Skip →</button>
      </div>

      <div class="story-hero">
        <div class="portrait-lg">${renderPortrait(line.characterId, line.mood)}</div>
        <h2 style="margin:0 0 4px; font-size:18px;">${line.speaker}</h2>
        <span style="font-size:12.5px; color:var(--text-muted);">Casefile: ${ep.prospectName} • ${ep.prospectRole}</span>
      </div>

      <div class="dialogue-box">
        <div>
          <span class="dialogue-speaker">${line.speaker}</span>
          <p class="dialogue-line">${line.text}</p>
        </div>
        <button id="btn-next-line" class="btn btn-primary btn-block" type="button">
          ${isLast ? 'Enter Conversation →' : 'Continue →'}
        </button>
      </div>
    </div>
  `;

  const startBattleNow = () => {
    sfx.cardPlay();
    const hasGritReady = state.grit >= 100;
    view = {
      screen: 'battle',
      episode: ep,
      introIdx: 0,
      battle: createBattle(ep, { hasGritReady, practiceMode: state.practiceMode })
    };
    render();
  };

  document.getElementById('btn-skip-intro').addEventListener('click', startBattleNow);
  document.getElementById('btn-next-line').addEventListener('click', () => {
    sfx.tap();
    if (isLast) {
      startBattleNow();
    } else {
      view.introIdx += 1;
      render();
    }
  });
}

// ================= BATTLE SCREEN =================
function renderBattle() {
  const b = view.battle;
  const ep = b.episode;
  const intent = getCurrentIntent(b);
  const trustPct = Math.round((b.trust / b.trustGoal) * 100);
  const doubtPct = Math.round((b.doubt / b.doubtMax) * 100);
  const compPct = Math.round((b.composure / b.composureMax) * 100);

  let clueCopy = 'Play Listen cards to uncover what they’re really worried about.';
  if (b.hiddenRevealed) {
    clueCopy = `<strong>HIDDEN FEAR UNCOVERED:</strong> ${ep.hiddenFear}`;
  } else if (b.cluesFound > 0) {
    clueCopy = ep.clues[b.cluesFound - 1];
  }

  root.innerHTML = `
    <div class="battle-wrap" id="battle-wrap">
      <div class="battle-topbar">
        <span>EP ${ep.number} • Turn ${b.turn} ${b.practiceMode ? '• Practice' : ''}</span>
        <button id="btn-leave-battle" class="btn btn-ghost btn-sm" type="button">Step Out</button>
      </div>

      <section class="prospect-stage">
        <div class="prospect-header">
          <div class="prospect-avatar">${renderPortrait(ep.prospectId, b.mood)}</div>
          <div class="prospect-meta">
            <h2 class="prospect-name">${ep.prospectName}</h2>
            <div class="prospect-role">${ep.prospectRole}</div>
            <div class="intent-pill">⚠️ Next: ${intent.label} (-${intent.damage} Comp)</div>
          </div>
        </div>

        <div class="speech-bubble">${b.speech}</div>

        <div class="gauges-grid">
          <div class="meter-box">
            <div class="meter-top">
              <span>💚 Trust Goal</span>
              <span class="meter-value emerald">${b.trust}%</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill emerald" style="width:${trustPct}%"></div>
            </div>
          </div>

          <div class="meter-box">
            <div class="meter-top">
              <span>🧱 Doubt Wall</span>
              <span class="meter-value gold">${b.doubt}</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill amber" style="width:${doubtPct}%"></div>
            </div>
          </div>
        </div>

        <div class="clue-box ${b.hiddenRevealed ? 'revealed' : ''}">
          <div class="clue-top">
            <span>${b.hiddenRevealed ? '⚡ Breakthrough Unlocked!' : '🔍 Hidden Objection Clues'}</span>
            <div class="clue-pips">
              ${Array.from({ length: ep.cluesNeeded }).map((_, i) => `
                <span class="clue-pip ${i < b.cluesFound ? 'lit' : ''}"></span>
              `).join('')}
            </div>
          </div>
          <p class="clue-text">${clueCopy}</p>
        </div>
      </section>

      <section class="player-bar">
        <div class="composure-wrap">
          <div class="meter-top">
            <span>🧠 Your Composure ${b.composureShield > 0 ? `<span style="color:var(--sky);">(+${b.composureShield} Guard)</span>` : ''}</span>
            <span class="meter-value sky">${b.composure}/${b.composureMax}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill sky" style="width:${compPct}%"></div>
          </div>
        </div>
        <div class="ap-badge">
          <span class="ap-num">${b.ap}/${b.apMax}</span>
          <span class="ap-lbl">AP</span>
        </div>
      </section>

      <section class="hand-grid">
        ${b.hand.map(card => {
          const disabled = card.cost > b.ap;
          return `
            <button class="tactic-card type-${card.type}" data-card="${card.uid}" ${disabled ? 'disabled' : ''} type="button">
              <div class="card-top">
                <span class="card-tag">${card.tag}</span>
                <span class="card-cost">${card.cost}</span>
              </div>
              <div class="card-title">${card.name}</div>
              <div class="card-desc">${card.desc}</div>
            </button>
          `;
        }).join('')}
      </section>

      <div class="battle-footer">
        <button id="btn-end-turn" class="btn btn-primary btn-block" type="button">
          End Turn • Let ${ep.prospectName.split(',')[0]} Respond
        </button>
      </div>
    </div>
  `;

  root.querySelectorAll('[data-card]').forEach(btn => {
    btn.addEventListener('click', () => {
      const res = playCard(b, btn.dataset.card);
      if (!res.ok) {
        if (res.reason) showToast(res.reason, 'coral');
        return;
      }

      if (res.card.effects?.consumesGrit && !state.practiceMode) {
        state.grit = 0;
        saveState(state);
      }

      if (res.justRevealed) {
        sfx.breakthrough();
        showToast('⚡ HIDDEN FEAR UNCOVERED! Breakthrough card added to hand!', 'gold');
      } else if (res.card.type === 'breakthrough') {
        sfx.breakthrough();
      } else if (res.card.effects?.clue) {
        sfx.clueFound();
      } else {
        sfx.cardPlay();
      }

      if (b.status === 'won') {
        if (!state.shieldedEpisodes.includes(ep.id)) {
          state.shieldedEpisodes.push(ep.id);
          saveState(state);
        }
        sfx.shieldVictory();
        view = { screen: 'epilogue', episode: ep, introIdx: 0, battle: b };
        render();
        return;
      }

      render();

      const popSummary = res.events.map(e => e.label).join(' • ');
      if (popSummary) {
        const popColor = res.justRevealed || res.card.type === 'breakthrough' ? '#fbbf24' : '#34d399';
        showFloatPop(popSummary, popColor);
      }
    });
  });

  document.getElementById('btn-end-turn').addEventListener('click', () => {
    const res = endTurn(b);
    if (!res.ok) return;

    sfx.objectionHit();
    if (res.rescheduled) {
      if (!state.practiceMode) {
        state.energy = Math.min(state.maxEnergy, state.energy + 1);
        saveState(state);
      }
      view = { screen: 'rescheduled', episode: ep, introIdx: 0, battle: b };
      render();
      return;
    }

    render();
    const wrap = document.getElementById('battle-wrap');
    if (wrap) {
      wrap.classList.add('shake');
      setTimeout(() => wrap.classList.remove('shake'), 380);
    }
    const msg = res.blocked > 0
      ? `-${res.finalDmg} Composure (${res.blocked} Guarded!)`
      : `-${res.finalDmg} Composure`;
    showFloatPop(msg, '#fb7185');
  });

  document.getElementById('btn-leave-battle').addEventListener('click', () => {
    sfx.tap();
    view = { screen: 'hub', episode: null, introIdx: 0, battle: null };
    render();
  });
}

// ================= EPILOGUE SCREEN =================
function renderEpilogue() {
  const ep = view.episode;
  root.innerHTML = `
    <div class="story-stage">
      <div class="story-hero" style="padding:16px;">
        <div class="portrait-lg">${renderPortrait(ep.prospectId, 'warm')}</div>
        <h2 style="margin:0; font-size:19px; color:var(--emerald);">🛡️ FAMILY SHIELDED!</h2>
        <span style="font-size:12.5px; color:var(--text-muted);">${ep.prospectName} • Case Complete</span>
      </div>

      <article class="epilogue-card">
        <span class="epilogue-badge">${ep.epilogue.badge}</span>
        <h3 class="epilogue-title">${ep.epilogue.title}</h3>
        <p class="epilogue-story">${ep.epilogue.story}</p>
        <div class="epilogue-takeaway">${ep.epilogue.takeaway}</div>
      </article>

      <div class="hub-actions">
        <button id="btn-ep-share" class="btn btn-emerald" style="flex:1;" type="button">📲 Share Shield</button>
        <button id="btn-ep-hub" class="btn btn-primary" style="flex:1;" type="button">Back to Desk →</button>
      </div>
    </div>
  `;

  document.getElementById('btn-ep-share').addEventListener('click', () => {
    sfx.tap();
    openShareModal();
  });

  document.getElementById('btn-ep-hub').addEventListener('click', () => {
    sfx.tap();
    view = { screen: 'hub', episode: null, introIdx: 0, battle: null };
    render();
  });
}

// ================= GRACEFUL RESCHEDULE SCREEN =================
function renderRescheduled() {
  const ep = view.episode;
  root.innerHTML = `
    <div class="story-stage">
      <div class="story-hero">
        <div class="portrait-lg">${renderPortrait('nora', 'warm')}</div>
        <h2 style="margin:0 0 6px; font-size:19px;">Graceful Reschedule ☕</h2>
        <p style="margin:0; font-size:13.5px; color:var(--text-soft); max-width:320px;">
          "Hey, no stress! Knowing when to pause and protect your composure is a pro move. You kept your insights—and I topped up +1 Focus Energy for your next try."
        </p>
      </div>

      <div class="panel">
        <div class="panel-title" style="margin-bottom:6px;">Quick Strategy Tip</div>
        <p style="margin:0; font-size:13px; color:var(--text-soft);">
          Prioritize <strong>Listen</strong> cards early to unlock 2 Clues—the 0-cost <strong>Breakthrough</strong> card shatters ${ep.prospectName.split(',')[0]}'s entire Doubt Wall in one move!
        </p>
      </div>

      <button id="btn-resched-hub" class="btn btn-primary btn-block" type="button">Back to Agency Desk</button>
    </div>
  `;

  document.getElementById('btn-resched-hub').addEventListener('click', () => {
    sfx.tap();
    view = { screen: 'hub', episode: null, introIdx: 0, battle: null };
    render();
  });
}

// ================= WHATSAPP SHARE MODAL =================
function buildWhatsAppText() {
  const rank = getGritRank(state);
  return [
    `🛡️ *FIRST SHIELD — Daily Agent Recap*`,
    `Agent: *${state.agentName || 'Agent'}* (${rank})`,
    `• Real Reps Logged: *${totalReps(state)}*`,
    `• Rejections Tanked: *${state.counts.rejected}* 🛡️ (Grit: ${state.grit}%)`,
    `• Appointments: *${state.counts.appointment}* | Closed: *${state.counts.closed}* 🌟`,
    `• Story Cases Shielded: *${state.shieldedEpisodes.length}/${EPISODES.length}*`,
    `_Process over outcome. Keep shielding families!_`
  ].join('\n');
}

function openShareModal() {
  const rank = getGritRank(state);
  modalLayer.classList.remove('hidden');
  modalLayer.innerHTML = `
    <div class="modal-card">
      <div class="panel-header" style="margin:0;">
        <h3 style="margin:0; font-size:16px;">📲 Office WhatsApp Recap</h3>
        <button id="btn-close-modal" class="icon-btn" type="button" aria-label="Close">✕</button>
      </div>

      <input id="input-agent-name" class="input-inline" type="text" maxlength="24" placeholder="Your name / nickname" value="${state.agentName}" />

      <div class="share-preview">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-family:'Space Grotesk',sans-serif; font-weight:700; letter-spacing:0.05em; color:var(--gold);">🛡️ FIRST SHIELD</span>
          <span style="font-size:11px; color:#6ee7b7; font-weight:700;">${rank}</span>
        </div>
        <div id="preview-name" style="font-size:18px; font-weight:800; margin-top:4px;">${state.agentName || 'Agent'}</div>
        <div class="share-grid">
          <div class="share-stat">
            <div class="share-stat-num">${totalReps(state)}</div>
            <div class="share-stat-lbl">Real Reps Logged</div>
          </div>
          <div class="share-stat">
            <div class="share-stat-num">${state.counts.rejected} 🛡️</div>
            <div class="share-stat-lbl">Rejections Tanked</div>
          </div>
          <div class="share-stat">
            <div class="share-stat-num">${state.counts.closed} 🌟</div>
            <div class="share-stat-lbl">Families Shielded</div>
          </div>
          <div class="share-stat">
            <div class="share-stat-num">${state.shieldedEpisodes.length}/${EPISODES.length}</div>
            <div class="share-stat-lbl">Story Episodes</div>
          </div>
        </div>
        <div style="font-size:11.5px; color:var(--text-soft); font-style:italic;">
          "Every 'no' builds armor. Every follow-up protects a family."
        </div>
      </div>

      <button id="btn-copy-wa" class="btn btn-emerald btn-block" type="button">
        📋 Copy for WhatsApp / Telegram
      </button>
    </div>
  `;

  const nameInput = document.getElementById('input-agent-name');
  const previewName = document.getElementById('preview-name');
  nameInput.addEventListener('input', () => {
    state.agentName = nameInput.value.trim() || 'Agent';
    previewName.textContent = state.agentName;
    saveState(state);
  });

  document.getElementById('btn-close-modal').addEventListener('click', closeModal);
  modalLayer.onclick = e => {
    if (e.target === modalLayer) closeModal();
  };

  document.getElementById('btn-copy-wa').addEventListener('click', async () => {
    const text = buildWhatsAppText();
    try {
      await navigator.clipboard.writeText(text);
      sfx.shieldVictory();
      showToast('Copied! Paste straight into your office WhatsApp group.', 'emerald');
    } catch {
      showToast('Ready to screenshot or copy manually!', 'gold');
    }
  });
}

function closeModal() {
  modalLayer.classList.add('hidden');
  modalLayer.innerHTML = '';
}

function render() {
  updateTopControls();
  if (view.screen === 'hub') renderHub();
  else if (view.screen === 'intro') renderIntro();
  else if (view.screen === 'battle') renderBattle();
  else if (view.screen === 'epilogue') renderEpilogue();
  else if (view.screen === 'rescheduled') renderRescheduled();
}

render();
