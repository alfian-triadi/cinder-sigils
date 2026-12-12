// run.js — one climb of the Ashen Court: the branching room map (15 floors
// ending at the Sovereign), the hero's deck / relics / potions / gold, and
// the between-fight economy of rewards, shops and rest sites.

import { CARDS, ENCOUNTERS, POTIONS, RELICS, STARTER_DECK } from './data.js';
import { makeRng, pick, randInt, rollRarity, sample, shuffle } from './rng.js';

export const NODE_INFO = {
  battle: { glyph: '⚔', label: 'Battle' },
  elite: { glyph: '☠', label: 'Elite — relic reward' },
  event: { glyph: '?', label: 'Unknown event' },
  rest: { glyph: '🔥', label: 'Rest — heal or upgrade' },
  shop: { glyph: '🪙', label: 'Shop' },
  treasure: { glyph: '💎', label: 'Treasure — a relic' },
  boss: { glyph: '♛', label: 'The Ashen Sovereign' },
};

export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, rng, floor: 0, hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: [null, null, null], phoenixUsed: false,
    map: generateMap(rng), at: null, visited: new Set(), battlesWon: 0, cardsTaken: 0,
  };
  return run;
}

// Floors 0..13 branch across up to 4 columns; floor 14 is the boss alone.
// Each node links to 1-2 nodes on the next floor, never crossing too far.
export function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < 14; f++) {
    const count = f === 0 ? 3 : randInt(rng, 2, 4);
    const cols = sample(rng, [0, 1, 2, 3], count).sort((a, b) => a - b);
    floors.push(cols.map((col) => ({ floor: f, col, type: nodeType(rng, f), next: [] })));
  }
  floors.push([{ floor: 14, col: 1.5, type: 'boss', next: [] }]);
  for (let f = 0; f < 14; f++) {
    for (const node of floors[f]) {
      const above = floors[f + 1];
      const near = above.filter((n) => Math.abs(n.col - node.col) <= 1.6);
      const links = sample(rng, near.length ? near : above, Math.min(near.length, rng() < 0.45 ? 2 : 1));
      node.next = [...new Set(links)];
    }
    // every node above must be reachable from somewhere below
    for (const above of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(above))) {
        const below = floors[f].reduce((best, n) =>
          Math.abs(n.col - above.col) < Math.abs(best.col - above.col) ? n : best);
        below.next.push(above);
      }
    }
  }
  return floors;
}

function nodeType(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === 7) return 'treasure';
  if (floor === 13) return 'rest';
  const r = rng();
  if (floor >= 5 && r < 0.13) return 'elite';
  if (r < 0.24) return 'event';
  if (r < 0.34) return 'rest';
  if (r < 0.42) return 'shop';
  return 'battle';
}

export function availableNodes(run) {
  if (!run.at) return run.map[0];
  return run.at.next;
}

export function encounterFor(run, type) {
  const table = type === 'boss' ? ENCOUNTERS.boss
    : type === 'elite' ? ENCOUNTERS.elite
    : run.floor < 4 ? ENCOUNTERS.early
    : run.floor < 9 ? ENCOUNTERS.mid : ENCOUNTERS.late;
  return pick(run.rng, table);
}

export function cardRewardChoices(run) {
  const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
  const n = run.relics.includes('lucky_dice') ? 4 : 3;
  const choices = [];
  while (choices.length < n) {
    const rarity = rollRarity(run.rng, run.floor);
    const ofRarity = pool.filter((id) => CARDS[id].rarity === rarity && !choices.includes(id));
    if (ofRarity.length) choices.push(pick(run.rng, ofRarity));
  }
  return choices;
}

export function battleGold(run, type) {
  const base = type === 'elite' ? randInt(run.rng, 35, 55)
    : type === 'boss' ? 0 : randInt(run.rng, 14, 28);
  return Math.round(base * (run.relics.includes('coin_purse') ? 1.25 : 1));
}

export function randomRelic(run) {
  const left = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return left.length ? pick(run.rng, left) : null;
}

export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return null;
  run.relics.push(id);
  if (id === 'iron_heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  return RELICS[id];
}

export function randomPotion(run) {
  return pick(run.rng, Object.keys(POTIONS));
}

export function gainPotion(run, id) {
  const slot = run.potions.indexOf(null);
  if (slot === -1) return false;
  run.potions[slot] = id;
  return true;
}

export function shopStock(run) {
  const cards = cardRewardChoices(run).concat(cardRewardChoices(run)).slice(0, 5)
    .map((id) => ({ kind: 'card', id, price: { common: 48, uncommon: 72, rare: 150 }[CARDS[id].rarity] + randInt(run.rng, -6, 12), sold: false }));
  const relicId = randomRelic(run);
  const items = [...cards];
  if (relicId) items.push({ kind: 'relic', id: relicId, price: randInt(run.rng, 140, 180), sold: false });
  items.push({ kind: 'potion', id: randomPotion(run), price: randInt(run.rng, 42, 58), sold: false });
  items.push({ kind: 'remove', id: 'remove', price: 75, sold: false });
  return shuffle(run.rng, items);
}

// The api object event choices call into; returns a result sentence.
export function eventApi(run, toast) {
  return {
    heal: (n) => { run.hp = Math.min(run.maxHp, run.hp + n); },
    hurt: (n) => { run.hp = Math.max(1, run.hp - n); },
    gainRelic: () => { const r = gainRelic(run, randomRelic(run)); if (r) toast(`Relic gained: ${r.name}`); },
    gainPotion: () => { gainPotion(run, randomPotion(run)); },
    upgradeRandom: () => {
      const plain = run.deck.filter((c) => !c.up);
      if (!plain.length) return 'Every card already gleams. Nothing to reforge.';
      const c = pick(run.rng, plain); c.up = true;
      return `${CARDS[c.id].name} is reforged into ${CARDS[c.id].name}+.`;
    },
    removeRandom: () => {
      if (run.deck.length <= 5) return 'Your deck is too thin to melt anything.';
      const i = Math.floor(run.rng() * run.deck.length);
      const [gone] = run.deck.splice(i, 1);
      return `${CARDS[gone.id].name} melts into slag. Your deck is leaner.`;
    },
    gamble: (stake) => {
      if (run.rng() < 0.5) { run.gold += stake; return `The die lands on a sigil. You win ${stake} gold!`; }
      run.gold -= stake; return 'The die lands on ash. The mask keeps your gold.';
    },
  };
}
