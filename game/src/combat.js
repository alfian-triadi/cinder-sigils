// combat.js — the turn-based fight engine. Pure state transitions, no DOM:
// the renderer reads `combat` and animates the events each action returns.
// Rules: 3 energy a turn, draw 5, Block absorbs damage and expires at the
// start of your next turn, Burn ticks at the start of the owner's turn,
// Weak cuts attack damage by 25%, Vulnerable raises damage taken by 50%.

import { CARDS, ENEMIES } from './data.js';
import { randInt, pick, shuffle } from './rng.js';

export const cardDef = (inst) => {
  const base = CARDS[inst.id];
  return inst.up ? { ...base, ...base.up, name: base.name + '+' } : base;
};

export function startCombat(run, enemyIds, rng) {
  const combat = {
    rng, turn: 0, energy: 0, maxEnergy: 3, over: false, won: false,
    hero: { block: 0, str: 0, dex: 0, weak: 0, vuln: 0, regen: 0, flameAura: 0, retainBlock: false },
    enemies: enemyIds.map((id, i) => {
      const def = ENEMIES[id];
      const hp = randInt(rng, def.hp[0], def.hp[1]) + run.floor * (def.boss ? 0 : 1);
      return { uid: i, id, name: def.name, hue: def.hue, shape: def.shape, boss: !!def.boss,
        hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, burn: 0, intent: null, lastMove: -1 };
    }),
    drawPile: shuffle(rng, run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [], log: [], cardsPlayedThisTurn: 0,
  };
  if (run.relics.includes('ember_charm')) combat.hero.str += 1;
  if (run.relics.includes('war_banner')) combat.hero.block += 8;
  if (run.relics.includes('grave_lantern')) combat.enemies.forEach((e) => { e.burn += 2; });
  combat.enemies.forEach((e) => rollIntent(combat, e));
  log(combat, `${combat.enemies.map((e) => e.name).join(' and ')} block${combat.enemies.length > 1 ? '' : 's'} the path.`);
  return combat;
}

function log(combat, text) { combat.log.push(text); if (combat.log.length > 7) combat.log.shift(); }

function rollIntent(combat, enemy) {
  const moves = ENEMIES[enemy.id].moves;
  let idx = Math.floor(combat.rng() * moves.length);
  if (idx === enemy.lastMove && moves.length > 1) idx = (idx + 1) % moves.length;
  enemy.lastMove = idx;
  enemy.intent = { ...moves[idx] };
  if (enemy.intent.kind === 'attack') {
    const per = Math.max(0, enemy.intent.dmg + enemy.str);
    const shown = enemy.weak > 0 ? Math.floor(per * 0.75) : per;
    enemy.intent.label = `ATK ${shown}${enemy.intent.hits ? '×' + enemy.intent.hits : ''}`;
  }
}

export function beginTurn(run, combat) {
  const events = [];
  combat.turn += 1;
  combat.cardsPlayedThisTurn = 0;
  if (!combat.hero.retainBlock) combat.hero.block = 0;
  combat.energy = combat.maxEnergy;
  if (combat.hero.regen > 0) { healHero(run, combat.hero.regen); events.push({ kind: 'heal', who: 'hero', amount: combat.hero.regen }); }
  if (combat.hero.flameAura > 0) {
    combat.enemies.filter((e) => e.hp > 0).forEach((e) => { e.burn += combat.hero.flameAura; });
    log(combat, `Eternal Flame sears every enemy (+${combat.hero.flameAura} Burn).`);
  }
  tickBurn(combat, combat.enemies, events);
  const drawN = 5 + (combat.turn === 1 && run.relics.includes('swift_boots') ? 1 : 0);
  drawCards(combat, drawN);
  checkEnd(run, combat);
  return events;
}

function tickBurn(combat, enemies, events) {
  for (const e of enemies) {
    if (e.hp > 0 && e.burn > 0) {
      const dmg = e.burn;
      e.burn -= 1;
      damageEnemy(combat, e, dmg, events, true);
      log(combat, `${e.name} burns for ${dmg}.`);
    }
  }
}

export function drawCards(combat, n) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (combat.drawPile.length === 0) {
      if (combat.discard.length === 0) return;
      combat.drawPile = shuffle(combat.rng, combat.discard);
      combat.discard = [];
      log(combat, 'Discard pile shuffled into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function damageEnemy(combat, enemy, amount, events, pierce = false) {
  let dmg = amount;
  if (enemy.vuln > 0 && !pierce) dmg = Math.floor(dmg * 1.5);
  let blocked = 0;
  if (!pierce && enemy.block > 0) { blocked = Math.min(enemy.block, dmg); enemy.block -= blocked; dmg -= blocked; }
  enemy.hp = Math.max(0, enemy.hp - dmg);
  events.push({ kind: 'damage', who: enemy.uid, amount: dmg, blocked });
  if (enemy.hp === 0) log(combat, `${enemy.name} crumbles to ash.`);
  return dmg;
}

function damageHero(run, combat, amount, events, source) {
  let dmg = amount;
  if (combat.hero.vuln > 0) dmg = Math.floor(dmg * 1.5);
  let blocked = 0;
  if (combat.hero.block > 0) { blocked = Math.min(combat.hero.block, dmg); combat.hero.block -= blocked; dmg -= blocked; }
  run.hp = Math.max(0, run.hp - dmg);
  events.push({ kind: 'damage', who: 'hero', amount: dmg, blocked });
  if (source && dmg > 0 && run.relics.includes('thorn_circlet') && source.hp > 0) {
    damageEnemy(combat, source, 3, events, true);
    log(combat, `Thorn Circlet pricks ${source.name} for 3.`);
  }
  if (run.hp === 0 && run.relics.includes('phoenix_feather') && !run.phoenixUsed) {
    run.phoenixUsed = true;
    run.hp = Math.ceil(run.maxHp * 0.3);
    log(combat, 'The Phoenix Feather burns — you rise again!');
    events.push({ kind: 'heal', who: 'hero', amount: run.hp });
  }
  return dmg;
}

function healHero(run, amount) { run.hp = Math.min(run.maxHp, run.hp + amount); }

export function cardCost(run, combat, inst) {
  const def = cardDef(inst);
  if (run.relics.includes('storm_lens') && (combat.cardsPlayedThisTurn + 1) % 3 === 0) return 0;
  return def.cost;
}

export function canPlay(run, combat, handIndex) {
  const inst = combat.hand[handIndex];
  return !!inst && !combat.over && cardCost(run, combat, inst) <= combat.energy;
}

// Play hand[handIndex] at enemies[targetUid] (target ignored for self/all cards).
export function playCard(run, combat, handIndex, targetUid) {
  const inst = combat.hand[handIndex];
  const def = cardDef(inst);
  const events = [];
  combat.energy -= cardCost(run, combat, inst);
  combat.cardsPlayedThisTurn += 1;
  combat.hand.splice(handIndex, 1);
  const target = combat.enemies.find((e) => e.uid === targetUid && e.hp > 0)
    || combat.enemies.find((e) => e.hp > 0);
  const alive = () => combat.enemies.filter((e) => e.hp > 0);
  let exhaust = def.type === 'power';
  for (const [verb, a, b] of def.fx) {
    switch (verb) {
      case 'dmg': damageEnemy(combat, target, a + combat.hero.str, events); break;
      case 'dmgVulnDouble': damageEnemy(combat, target, (a + combat.hero.str) * (target.vuln > 0 ? 2 : 1), events); break;
      case 'dmgEqBlock': damageEnemy(combat, target, combat.hero.block, events); break;
      case 'hits': for (let i = 0; i < b && target.hp > 0; i++) damageEnemy(combat, target, a + combat.hero.str, events); break;
      case 'dmgAll': alive().forEach((e) => damageEnemy(combat, e, a + combat.hero.str, events)); break;
      case 'block': combat.hero.block += a + combat.hero.dex; events.push({ kind: 'block', who: 'hero', amount: a + combat.hero.dex }); break;
      case 'draw': drawCards(combat, a); break;
      case 'energy': combat.energy += a; break;
      case 'burn': target.burn += a; log(combat, `${target.name} catches fire (+${a} Burn).`); break;
      case 'burnAll': alive().forEach((e) => { e.burn += a; }); break;
      case 'weak': target.weak += a; break;
      case 'vuln': target.vuln += a; break;
      case 'weakAll': alive().forEach((e) => { e.weak += a; }); break;
      case 'vulnAll': alive().forEach((e) => { e.vuln += a; }); break;
      case 'str': combat.hero.str += a; break;
      case 'dex': combat.hero.dex += a; break;
      case 'heal': healHero(run, a); events.push({ kind: 'heal', who: 'hero', amount: a }); break;
      case 'regen': combat.hero.regen += a; break;
      case 'loseHp': run.hp = Math.max(1, run.hp - a); events.push({ kind: 'damage', who: 'hero', amount: a, blocked: 0 }); break;
      case 'gold': run.gold += a; log(combat, `You pocket ${a} gold.`); break;
      case 'flameAura': combat.hero.flameAura += a; break;
      case 'retainBlock': combat.hero.retainBlock = true; break;
      case 'exhaustSelf': exhaust = true; break;
    }
  }
  (exhaust ? combat.exhausted : combat.discard).push(inst);
  log(combat, `You play ${def.name}.`);
  combat.enemies.forEach((e) => { if (e.hp > 0) rollIntentLabel(combat, e); });
  checkEnd(run, combat);
  return events;
}

function rollIntentLabel(combat, enemy) {
  if (enemy.intent?.kind === 'attack') {
    const per = Math.max(0, enemy.intent.dmg + enemy.str);
    const shown = enemy.weak > 0 ? Math.floor(per * 0.75) : per;
    enemy.intent.label = `ATK ${shown}${enemy.intent.hits ? '×' + enemy.intent.hits : ''}`;
  }
}

// End the hero turn: enemies act on their intents, statuses decay, new turn.
export function endTurn(run, combat) {
  const events = [];
  combat.discard.push(...combat.hand);
  combat.hand = [];
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0 || run.hp <= 0) continue;
    enemy.block = 0;
    if (enemy.burn > 0) { /* burn ticks at the start of the hero turn */ }
    const move = enemy.intent;
    if (move.kind === 'attack') {
      const per = Math.max(0, move.dmg + enemy.str);
      const each = enemy.weak > 0 ? Math.floor(per * 0.75) : per;
      for (let i = 0; i < (move.hits || 1) && run.hp > 0; i++) damageHero(run, combat, each, events, enemy);
      log(combat, `${enemy.name} strikes for ${each}${move.hits ? '×' + move.hits : ''}.`);
    } else if (move.kind === 'defend') {
      enemy.block += move.block;
      log(combat, `${enemy.name} raises ${move.block} Block.`);
    } else if (move.kind === 'buff') {
      enemy.str += move.str;
      log(combat, `${enemy.name} grows stronger (+${move.str} STR).`);
    } else if (move.kind === 'hex') {
      if (move.weak) combat.hero.weak += move.weak;
      if (move.vuln) combat.hero.vuln += move.vuln;
      log(combat, `${enemy.name} hexes you.`);
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    rollIntent(combat, enemy);
  }
  if (combat.hero.weak > 0) combat.hero.weak -= 1;
  if (combat.hero.vuln > 0) combat.hero.vuln -= 1;
  checkEnd(run, combat);
  if (!combat.over) events.push(...beginTurn(run, combat));
  return events;
}

export function usePotion(run, combat, slot, targetUid) {
  const id = run.potions[slot];
  if (!id || combat.over) return [];
  const mult = run.relics.includes('alchemist_kit') ? 2 : 1;
  const events = [];
  const target = combat.enemies.find((e) => e.uid === targetUid && e.hp > 0)
    || combat.enemies.find((e) => e.hp > 0);
  if (id === 'fire_potion') damageEnemy(combat, target, 20 * mult, events);
  if (id === 'block_potion') { combat.hero.block += 12 * mult; events.push({ kind: 'block', who: 'hero', amount: 12 * mult }); }
  if (id === 'energy_potion') combat.energy += 2 * mult;
  if (id === 'strength_potion') combat.hero.str += 2 * mult;
  if (id === 'heal_potion') { healHero(run, 15 * mult); events.push({ kind: 'heal', who: 'hero', amount: 15 * mult }); }
  run.potions[slot] = null;
  log(combat, 'You quaff a potion.');
  checkEnd(run, combat);
  return events;
}

function checkEnd(run, combat) {
  if (combat.enemies.every((e) => e.hp <= 0)) { combat.over = true; combat.won = true; }
  else if (run.hp <= 0) { combat.over = true; combat.won = false; }
}
