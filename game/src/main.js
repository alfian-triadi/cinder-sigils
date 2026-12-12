// main.js — wires the screens together: title → map → rooms (battle, elite,
// event, rest, shop, treasure, boss) → reward → map … → the Sovereign.
// Keyboard: 1-9 play a card, E/Space end turn, D deck, M map, Esc closes.
// A ?seed=N URL replays a run; ?shot=<scene> stages a real mid-run state
// (seeded, played through the same engine) for the entry's screenshots.

import { EVENTS, POTIONS } from './data.js';
import { beginTurn, canPlay, cardDef, endTurn, playCard, startCombat, usePotion } from './combat.js';
import { battleGold, cardRewardChoices, encounterFor, eventApi, gainPotion, gainRelic,
  newRun, randomPotion, randomRelic, shopStock } from './run.js';
import { banner, deckGridHtml, floatNumber, hideOverlay, renderCombat, renderEnd,
  renderEvent, renderMap, renderRest, renderReward, renderShop, renderTitle,
  renderTopBar, renderTreasure, showOverlay } from './render.js';
import { pick } from './rng.js';
import { sfx, toggleSound } from './audio.js';

const params = new URLSearchParams(location.search);
let run = null;
let combat = null;
let screen = 'title';
let ui = { selected: null, targeting: false, potionSlot: null };
let stock = null;
let toastTimer = null;

function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

function refresh() { if (run) renderTopBar(run); }

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

// Drifting embers over every scene.
(function embers() {
  const canvas = document.getElementById('embers');
  const ctx = canvas.getContext('2d');
  const motes = Array.from({ length: 70 }, () => ({
    x: Math.random() * 1280, y: Math.random() * 800,
    r: 1 + Math.random() * 2.4, vy: 0.25 + Math.random() * 0.7, sway: Math.random() * 6.28,
  }));
  (function frame(t) {
    ctx.clearRect(0, 0, 1280, 800);
    for (const m of motes) {
      m.y -= m.vy; m.x += Math.sin(t / 900 + m.sway) * 0.35;
      if (m.y < -6) { m.y = 806; m.x = Math.random() * 1280; }
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, 6.29);
      ctx.fillStyle = 'rgba(255,160,70,.55)';
      ctx.fill();
    }
    requestAnimationFrame(frame);
  })(0);
})();

function startRun(seed) {
  run = newRun(seed ?? (Number(params.get('seed')) || Math.floor(Math.random() * 1e9)));
  run.potions[0] = 'fire_potion';
  combat = null;
  refresh();
  showMap();
}

function showMap() {
  screen = 'map';
  refresh();
  renderMap(run, { onNode: enterNode });
}

function enterNode(node) {
  run.at = node;
  run.floor = node.floor;
  run.visited.add(node);
  sfx.click();
  refresh();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startFight(node.type);
  else if (node.type === 'rest') { screen = 'rest'; renderRest(run, restCallbacks); }
  else if (node.type === 'shop') { screen = 'shop'; stock = shopStock(run); drawShop(); }
  else if (node.type === 'treasure') {
    screen = 'treasure';
    const relic = gainRelic(run, randomRelic(run));
    if (relic) sfx.coin();
    refresh();
    renderTreasure(run, relic, { onContinue: showMap });
  } else if (node.type === 'event') {
    screen = 'event';
    const event = pick(run.rng, EVENTS);
    renderEvent(run, event, null, {
      onChoice: (i) => {
        const result = event.choices[i].apply(run, eventApi(run, toast));
        refresh();
        renderEvent(run, event, result, { onContinue: showMap });
      },
      onContinue: showMap,
    });
  }
}

const restCallbacks = {
  onHeal: () => {
    run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
    sfx.heal(); refresh(); toast('You rest by the fire and recover.');
    showMap();
  },
  onUpgrade: () => {
    const plain = run.deck.filter((c) => !c.up);
    if (!plain.length) { toast('Every card is already upgraded.'); return; }
    showOverlay('Smith — choose a card to upgrade', deckGridHtml(plain, true));
    document.querySelectorAll('[data-pick]').forEach((el) => {
      el.onclick = () => {
        const [id] = el.dataset.pick.split('|');
        const inst = run.deck.find((c) => c.id === id && !c.up);
        if (inst) inst.up = true;
        hideOverlay(); sfx.coin(); toast(`${cardDef(inst).name} reforged!`);
        showMap();
      };
    });
  },
};

function drawShop() {
  refresh();
  renderShop(run, stock, {
    onBuy: (i) => {
      const item = stock[i];
      if (item.sold) return;
      if (run.gold < item.price) { toast('Not enough gold.'); return; }
      if (item.kind === 'remove') {
        showOverlay('Remove a card from your deck', deckGridHtml(run.deck, true));
        document.querySelectorAll('[data-pick]').forEach((el) => {
          el.onclick = () => {
            const [id, up] = el.dataset.pick.split('|');
            const at = run.deck.findIndex((c) => c.id === id && c.up === (up === '1'));
            if (at >= 0) run.deck.splice(at, 1);
            run.gold -= item.price; item.sold = true;
            hideOverlay(); sfx.coin(); drawShop();
          };
        });
        return;
      }
      if (item.kind === 'potion' && !run.potions.includes(null)) { toast('Potion slots are full.'); return; }
      run.gold -= item.price;
      item.sold = true;
      if (item.kind === 'card') { run.deck.push({ id: item.id, up: false }); run.cardsTaken += 1; }
      if (item.kind === 'relic') gainRelic(run, item.id);
      if (item.kind === 'potion') gainPotion(run, item.id);
      sfx.coin();
      drawShop();
    },
    onLeave: showMap,
  });
}

function startFight(type) {
  screen = 'combat';
  combat = startCombat(run, encounterFor(run, type), run.rng);
  ui = { selected: null, targeting: false, potionSlot: null };
  const events = beginTurn(run, combat);
  drawCombat();
  animateEvents(events);
  banner(type === 'boss' ? '♛ THE ASHEN SOVEREIGN ♛' : type === 'elite' ? '☠ ELITE ☠' : 'YOUR TURN');
}

function drawCombat() {
  refresh();
  renderCombat(run, combat, ui, {
    onCard: chooseCard,
    onTarget: applyTarget,
    onPotion: choosePotion,
    onEndTurn: finishTurn,
    onPile: (title, cards) => showOverlay(`${title} (${cards.length})`, deckGridHtml(cards)),
  });
}

function animateEvents(events) {
  for (const ev of events) {
    if (ev.kind === 'damage' && ev.amount > 0) {
      floatNumber(ev.who, `-${ev.amount}`);
      if (ev.who === 'hero') sfx.hurt(); else sfx.hit();
    } else if (ev.kind === 'damage' && ev.blocked > 0) {
      floatNumber(ev.who, `🛡 ${ev.blocked}`, 'blocked');
      sfx.block();
    } else if (ev.kind === 'heal') {
      floatNumber(ev.who, `+${ev.amount}`, 'heal');
      sfx.heal();
    } else if (ev.kind === 'block') {
      floatNumber(ev.who, `🛡 +${ev.amount}`, 'blocked');
    }
  }
}

function chooseCard(index) {
  if (!combat || combat.over) return;
  if (!canPlay(run, combat, index)) { toast('Not enough energy.'); return; }
  const def = cardDef(combat.hand[index]);
  const alive = combat.enemies.filter((e) => e.hp > 0);
  if (def.target === 'enemy' && alive.length > 1) {
    ui = { selected: index, targeting: true, potionSlot: null };
    drawCombat();
    toast(`Choose a target for ${def.name}.`);
    return;
  }
  resolveCard(index, alive[0]?.uid);
}

function choosePotion(slot) {
  const id = run.potions[slot];
  if (!id || !combat || combat.over) return;
  const alive = combat.enemies.filter((e) => e.hp > 0);
  if (POTIONS[id].target === 'enemy' && alive.length > 1) {
    ui = { selected: null, targeting: true, potionSlot: slot };
    drawCombat();
    toast(`Choose a target for ${POTIONS[id].name}.`);
    return;
  }
  animateEvents(usePotion(run, combat, slot, alive[0]?.uid));
  afterAction();
}

function applyTarget(uid) {
  if (ui.potionSlot !== null) {
    const slot = ui.potionSlot;
    ui = { selected: null, targeting: false, potionSlot: null };
    animateEvents(usePotion(run, combat, slot, uid));
    afterAction();
  } else if (ui.selected !== null) {
    const index = ui.selected;
    ui = { selected: null, targeting: false, potionSlot: null };
    resolveCard(index, uid);
  }
}

function resolveCard(index, targetUid) {
  sfx.card();
  const events = playCard(run, combat, index, targetUid);
  drawCombat();
  animateEvents(events);
  afterAction();
}

function finishTurn() {
  if (!combat || combat.over) return;
  ui = { selected: null, targeting: false, potionSlot: null };
  const events = endTurn(run, combat);
  drawCombat();
  animateEvents(events);
  if (!combat.over) banner('YOUR TURN');
  afterAction();
}

function afterAction() {
  refresh();
  if (!combat.over) { drawCombat(); return; }
  if (!combat.won) {
    sfx.lose();
    setTimeout(() => { screen = 'end'; renderEnd(run, false, { onRestart: () => startRun() }); }, 900);
    return;
  }
  sfx.win();
  run.battlesWon += 1;
  if (run.relics.includes('blood_ruby')) run.hp = Math.min(run.maxHp, run.hp + 3);
  const type = run.at.type;
  if (type === 'boss') {
    setTimeout(() => { screen = 'end'; renderEnd(run, true, { onRestart: () => startRun() }); }, 900);
    return;
  }
  const gold = battleGold(run, type);
  run.gold += gold;
  let relic = null;
  if (type === 'elite') relic = gainRelic(run, randomRelic(run));
  let potion = null;
  if (run.rng() < 0.4) { potion = randomPotion(run); if (!gainPotion(run, potion)) potion = null; }
  const reward = { title: type === 'elite' ? '☠ Elite Vanquished ☠' : 'Victory!',
    gold, relic, potion, choices: cardRewardChoices(run) };
  setTimeout(() => {
    screen = 'reward';
    refresh();
    renderReward(run, reward, {
      onPick: (id) => {
        if (id) { run.deck.push({ id, up: false }); run.cardsTaken += 1; sfx.card(); }
        showMap();
      },
    });
  }, 900);
}

document.getElementById('overlay-close').onclick = hideOverlay;
document.getElementById('btn-deck').onclick = () => {
  if (run) showOverlay(`Your deck (${run.deck.length} cards)`, deckGridHtml(run.deck));
};
document.getElementById('btn-map').onclick = () => {
  if (run && screen !== 'map') toast('The map returns between rooms — finish this one first.');
};
document.getElementById('btn-sound').onclick = (e) => {
  e.target.textContent = toggleSound() ? 'Sound on' : 'Sound off';
};

addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { hideOverlay(); ui = { selected: null, targeting: false, potionSlot: null }; if (screen === 'combat') drawCombat(); }
  if (!run) return;
  if (e.key === 'd' || e.key === 'D') document.getElementById('btn-deck').click();
  if (screen !== 'combat' || !combat || combat.over) return;
  if (e.key === 'e' || e.key === 'E' || e.key === ' ') { e.preventDefault(); finishTurn(); }
  const n = Number(e.key);
  if (n >= 1 && n <= 9 && combat.hand[n - 1]) chooseCard(n - 1);
});

// ---- screenshot scenes: a seeded run played through the real engine ----
function stageShot(scene) {
  startRun(20261212);
  // A mid-run deck a real climb might have drafted by floor 8.
  const drafted = ['furnace_blow', 'cinder_arc', 'twin_fangs', 'ember_heart', 'pyre_wave',
    'smoke_step', 'cracked_bell', 'blood_pact', 'stone_veil', 'flurry_sigils'];
  run.deck.push(...drafted.map((id) => ({ id, up: id === 'ember_strike' })));
  run.deck[0].up = true; run.deck[4].up = true;
  run.relics = [];
  gainRelic(run, 'ember_charm'); gainRelic(run, 'thorn_circlet'); gainRelic(run, 'lucky_dice');
  run.gold = 186; run.hp = 54; run.maxHp = 72;
  run.potions = ['fire_potion', 'energy_potion', null];
  // Walk the map to floor 8 so visited/available rooms read honestly.
  let node = run.map[0][1];
  for (let f = 0; f < 8; f++) {
    run.visited.add(node);
    node = node.next[0];
  }
  run.at = run.map[7].find((n) => run.visited.has(n)) || run.map[7][0];
  run.floor = 8;

  if (scene === 'map') { showMap(); }
  else if (scene === 'reward') {
    screen = 'reward';
    const relic = gainRelic(run, 'war_banner');
    renderReward(run, { title: '☠ Elite Vanquished ☠', gold: 48, relic, potion: 'strength_potion',
      choices: ['starfall_sigil', 'eternal_flame', 'sigil_storm', 'executioners_mark'] },
      { onPick: () => {} });
    refresh();
  } else if (scene === 'boss') {
    run.floor = 14;
    combat = startCombat(run, ['ashen_sovereign'], run.rng);
    screen = 'combat';
    beginTurn(run, combat);
    combat.hero.block = 11; combat.hero.str += 2; combat.hero.regen = 2;
    combat.enemies[0].burn = 6; combat.enemies[0].vuln = 2;
    combat.enemies[0].intent = { kind: 'attack', dmg: 9, hits: 3, label: 'ATK 9×3' };
    combat.enemies[0].hp -= 41;
    combat.energy = 2;
    drawCombat();
  } else { // combat (cover): two foes, intents up, a hand full of choices
    combat = startCombat(run, ['furnace_knight', 'bell_wraith'], run.rng);
    screen = 'combat';
    beginTurn(run, combat);
    combat.hand = ['pyre_wave', 'furnace_blow', 'ash_guard', 'cracked_bell', 'kindle']
      .map((id) => ({ id, up: id === 'ash_guard' }));
    combat.energy = 2;
    combat.hero.block = 8; combat.hero.str += 2;
    combat.enemies[0].burn = 4; combat.enemies[0].hp -= 18;
    combat.enemies[1].vuln = 2; combat.enemies[1].hp -= 9;
    combat.enemies[0].intent = { kind: 'attack', dmg: 14, label: 'ATK 14' };
    combat.enemies[1].intent = { kind: 'hex', vuln: 2, label: 'HEX · Vulnerable' };
    drawCombat();
    setTimeout(() => floatNumber(combat.enemies[0].uid, '-14'), 60);
  }
  refresh();
  window.__shotReady = true;
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else {
  run = newRun(1); // top bar dressing behind the title
  refresh();
  renderTitle({ onStart: () => startRun() });
}
