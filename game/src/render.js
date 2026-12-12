// render.js — draws every screen into #screen from game state: title, the
// branching room map, combat (fighters, intents, energy orb, hand, piles),
// card rewards, shop, rest site, events and the run's end. All interaction
// goes through the callbacks main.js passes in; this file owns no state.

import { CARDS, POTIONS, RELICS } from './data.js';
import { backdropSvg, cardArtSvg, spriteSvg } from './art.js';
import { cardCost, cardDef } from './combat.js';
import { NODE_INFO, availableNodes } from './run.js';

const $ = (sel) => document.querySelector(sel);

export function setBackdrop(mood) { $('#backdrop').innerHTML = backdropSvg(mood); }

export function renderTopBar(run) {
  const pct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  $('#hero-stats').innerHTML = `
    <span class="stat">❤ <span class="hpbar"><span class="hpfill" style="width:${pct}%;display:block"></span></span>
      <b>${run.hp}/${run.maxHp}</b></span>
    <span class="stat">🪙 <b>${run.gold}</b></span>
    <span class="stat">Floor <b>${Math.min(run.floor + 1, 15)}/15</b></span>`;
  $('#deck-count').textContent = run.deck.length;
  $('#relic-row').innerHTML = run.relics.map((id) =>
    `<div class="relic" title="${RELICS[id].name} — ${RELICS[id].text}">${RELICS[id].glyph}</div>`).join('');
}

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const cost = opts.cost ?? def.cost;
  return `<div class="card rarity-${def.rarity} ${inst.up ? 'upgraded' : ''} ${opts.cls || ''}"
      ${opts.index !== undefined ? `data-hand="${opts.index}"` : ''} ${opts.data || ''}>
    <div class="cost">${cost}</div>
    <div class="cname">${def.name}</div>
    <div class="cart">${cardArtSvg(def)}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="ctext">${def.text}</div>
    ${opts.key ? `<div class="key-hint">[${opts.key}]</div>` : ''}
    ${opts.price !== undefined ? `<div class="price">🪙 ${opts.price}</div>` : ''}
  </div>`;
}

export function renderTitle(cb) {
  setBackdrop('combat');
  $('#screen').innerHTML = `
    <div class="screen-title" style="font-size:76px;margin-top:74px">CINDER SIGILS</div>
    <div class="screen-sub" style="font-size:21px">A roguelike deckbuilder — climb 15 floors of the Ashen Court,<br>
      draft a deck of fire and sigils, and unseat the Sovereign.</div>
    <div id="title-hero">${spriteSvg('hero', 24, 300)}</div>
    <div class="title-menu">
      <button class="big-btn" id="btn-start">Begin the climb</button>
      <div class="hint">Mouse or keys 1–9 to play cards · E ends the turn · D deck · M map<br>
        Read each enemy's intent, spend your 3 energy well, and grow your deck room by room.</div>
    </div>`;
  $('#btn-start').onclick = cb.onStart;
}

export function renderMap(run, cb) {
  setBackdrop('map');
  const avail = new Set(availableNodes(run));
  const W = 760, rowH = 54, H = 15 * rowH + 80;
  const x = (col) => 110 + col * 180;
  const y = (floor) => H - 70 - floor * rowH;
  let edges = '', nodes = '';
  for (const floor of run.map) for (const node of floor) {
    for (const nxt of node.next) {
      const lit = run.visited.has(node) && (run.visited.has(nxt) || avail.has(nxt));
      edges += `<line x1="${x(node.col)}" y1="${y(node.floor)}" x2="${x(nxt.col)}" y2="${y(nxt.floor)}"
        stroke="${lit ? '#ffb35c' : '#8a6a4d'}" stroke-width="${lit ? 4 : 2.5}" stroke-dasharray="${lit ? '' : '7 7'}" opacity=".85"/>`;
    }
  }
  for (const floor of run.map) for (const node of floor) {
    const info = NODE_INFO[node.type];
    const cls = run.visited.has(node) ? 'done' : avail.has(node) ? 'avail' : 'locked';
    const r = node.type === 'boss' ? 34 : node.type === 'elite' || node.type === 'treasure' ? 26 : 23;
    nodes += `<g class="map-node ${cls}" data-floor="${node.floor}" data-col="${node.col}">
      <circle class="ring" cx="${x(node.col)}" cy="${y(node.floor)}" r="${r}"/>
      <text x="${x(node.col)}" y="${y(node.floor) + 1}">${info.glyph}</text>
      <title>Floor ${node.floor + 1} — ${info.label}</title></g>`;
  }
  const legend = Object.values(NODE_INFO).map((n) => `${n.glyph}&nbsp; ${n.label}`).join('<br>');
  $('#screen').innerHTML = `
    <div class="map-legend"><b>THE ASHEN COURT</b><br>${legend}<br><br>
      Choose a glowing room.<br>The climb ends at the ♛.</div>
    <div id="map-wrap"><svg id="map-svg" width="${W}" height="${H}">${edges}${nodes}
      <text x="${x(1.5)}" y="42" fill="#ffd98a" font-size="26" text-anchor="middle" letter-spacing="4">♛ THE ASHEN SOVEREIGN ♛</text>
    </svg></div>`;
  const wrap = $('#map-wrap');
  wrap.scrollTop = Math.max(0, Math.min(H - 748, y(run.floor) - 520));
  document.querySelectorAll('.map-node.avail').forEach((el) => {
    el.onclick = () => {
      const node = run.map[+el.dataset.floor].find((n) => String(n.col) === el.dataset.col);
      cb.onNode(node);
    };
  });
}

function statusChips(s) {
  const chips = [];
  if (s.burn) chips.push(`<span class="status-chip st-burn">🔥 Burn ${s.burn}</span>`);
  if (s.weak) chips.push(`<span class="status-chip st-weak">Weak ${s.weak}</span>`);
  if (s.vuln) chips.push(`<span class="status-chip st-vuln">Vulnerable ${s.vuln}</span>`);
  if (s.str) chips.push(`<span class="status-chip st-str">STR +${s.str}</span>`);
  if (s.dex) chips.push(`<span class="status-chip st-dex">DEX +${s.dex}</span>`);
  if (s.regen) chips.push(`<span class="status-chip st-regen">Regen ${s.regen}</span>`);
  if (s.flameAura) chips.push(`<span class="status-chip st-burn">Flame Aura ${s.flameAura}</span>`);
  if (s.retainBlock) chips.push(`<span class="status-chip st-dex">Aegis</span>`);
  return chips.join('');
}

function fighterHtml({ name, hp, maxHp, block, statuses, sprite, intent, left, uid, targetable }) {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  const intentCls = intent ? (intent.kind === 'attack' ? '' : intent.kind) : '';
  return `<div class="fighter ${targetable ? 'targetable' : ''}" data-fighter="${uid}" style="left:${left}px">
    ${intent ? `<div class="intent ${intentCls}">${intent.label}</div>` : ''}
    <div class="sprite">${sprite}</div>
    ${block > 0 ? `<div class="block-chip">🛡 ${block}</div>` : ''}
    <div class="name">${name}</div>
    <div class="hpwrap"><div class="hpfill" style="width:${pct}%"></div>
      <div class="hptext">${hp} / ${maxHp}</div></div>
    <div class="statuses">${statuses}</div>
  </div>`;
}

export function renderCombat(run, combat, ui, cb) {
  setBackdrop(combat.enemies.some((e) => e.boss) ? 'boss' : 'combat');
  const alive = combat.enemies.filter((e) => e.hp > 0);
  const enemyLeft = (i) => 1280 - 300 - i * 268 - (alive.length === 1 ? 130 : 0);
  const hero = fighterHtml({
    name: 'Sigil-Bearer', hp: run.hp, maxHp: run.maxHp, block: combat.hero.block,
    statuses: statusChips(combat.hero), sprite: spriteSvg('hero', 24, 252),
    left: 150, uid: 'hero', targetable: false,
  });
  const foes = alive.map((e, i) => fighterHtml({
    name: e.name, hp: e.hp, maxHp: e.maxHp, block: e.block,
    statuses: statusChips(e), sprite: spriteSvg(e.shape, e.hue, e.boss ? 292 : 238),
    intent: e.intent, left: enemyLeft(i), uid: e.uid, targetable: ui.targeting,
  })).join('');
  const hand = combat.hand.map((inst, i) => {
    const cost = cardCost(run, combat, inst);
    return cardHtml(inst, { index: i, cost, key: i + 1,
      cls: `${cost > combat.energy ? 'unplayable' : ''} ${ui.selected === i ? 'selected' : ''}` });
  }).join('');
  const potions = run.potions.map((id, i) => id
    ? `<div class="potion" data-potion="${i}" title="${POTIONS[id].name} — ${POTIONS[id].text}">${POTIONS[id].glyph}</div>`
    : `<div class="potion empty" title="Empty potion slot">·</div>`).join('');
  const logLines = combat.log.map((line, i) =>
    `<div class="${i < combat.log.length - 3 ? 'old' : ''}">${line}</div>`).join('');
  $('#screen').innerHTML = `<div id="combat">
    <div id="combat-log">${logLines}</div>
    <div id="floor-line"></div>
    ${hero}${foes}
    <div id="turn-banner"></div>
    <div id="potion-row">${potions}</div>
    <div id="energy-orb"><div><div class="num">${combat.energy}/${combat.maxEnergy}</div>
      <div class="lbl">ENERGY</div></div></div>
    <div class="pile" id="draw-pile"><div class="stack">${combat.drawPile.length}</div>
      <div class="lbl">Draw pile</div></div>
    <div class="pile" id="exhaust-pile"><div class="stack">${combat.exhausted.length}</div>
      <div class="lbl">Exhaust</div></div>
    <div class="pile" id="discard-pile"><div class="stack">${combat.discard.length}</div>
      <div class="lbl">Discard</div></div>
    <div id="hand">${hand}</div>
    <button id="end-turn">End Turn ⏎</button>
  </div>`;
  document.querySelectorAll('#hand .card').forEach((el) => {
    el.onclick = () => cb.onCard(+el.dataset.hand);
  });
  document.querySelectorAll('.fighter.targetable').forEach((el) => {
    el.onclick = () => cb.onTarget(+el.dataset.fighter);
  });
  document.querySelectorAll('[data-potion]').forEach((el) => {
    el.onclick = () => cb.onPotion(+el.dataset.potion);
  });
  $('#end-turn').onclick = cb.onEndTurn;
  $('#draw-pile').onclick = () => cb.onPile('Draw pile', combat.drawPile);
  $('#discard-pile').onclick = () => cb.onPile('Discard pile', combat.discard);
  $('#exhaust-pile').onclick = () => cb.onPile('Exhausted', combat.exhausted);
}

export function floatNumber(uid, text, cls = '') {
  const host = document.querySelector(`[data-fighter="${uid}"]`);
  if (!host) return;
  const el = document.createElement('div');
  el.className = `dmg-num ${cls}`;
  el.textContent = text;
  el.style.left = `${70 + Math.random() * 70}px`;
  el.style.top = '70px';
  host.appendChild(el);
  host.classList.add('hit');
  setTimeout(() => { el.remove(); host.classList.remove('hit'); }, 1000);
}

export function banner(text) {
  const el = $('#turn-banner');
  if (!el) return;
  el.textContent = text;
  el.style.opacity = '1';
  setTimeout(() => { el.style.opacity = '0'; }, 1100);
}

export function renderReward(run, reward, cb) {
  setBackdrop('calm');
  const loot = [`<span class="loot-chip">🪙 +${reward.gold} gold</span>`];
  if (reward.relic) loot.push(`<span class="loot-chip">${reward.relic.glyph} ${reward.relic.name} — ${reward.relic.text}</span>`);
  if (reward.potion) loot.push(`<span class="loot-chip">${POTIONS[reward.potion].glyph} ${POTIONS[reward.potion].name}</span>`);
  $('#screen').innerHTML = `
    <div class="screen-title">${reward.title}</div>
    <div class="screen-sub">Choose a card to add to your deck — or skip and keep it lean.</div>
    <div class="loot-line">${loot.join('')}</div>
    <div class="offer-row">${reward.choices.map((id, i) =>
      cardHtml({ id, up: false }, { cls: 'static', data: `data-choice="${i}"` })).join('')}</div>
    <button class="skip-link" id="skip-reward">Skip — take no card</button>`;
  document.querySelectorAll('[data-choice]').forEach((el) => {
    el.onclick = () => cb.onPick(reward.choices[+el.dataset.choice]);
  });
  $('#skip-reward').onclick = () => cb.onPick(null);
}

export function renderShop(run, stock, cb) {
  setBackdrop('calm');
  const items = stock.map((item, i) => {
    if (item.kind === 'card') {
      return cardHtml({ id: item.id, up: false },
        { cls: `static ${item.sold ? 'sold' : ''}`, data: `data-item="${i}"`, price: item.price });
    }
    const def = item.kind === 'relic' ? RELICS[item.id]
      : item.kind === 'potion' ? POTIONS[item.id]
      : { glyph: '✂', name: 'Card Removal', text: 'Remove a card from your deck.' };
    return `<div class="choice-card ${item.sold ? 'sold' : ''}" data-item="${i}" style="width:210px;${item.sold ? 'opacity:.35;pointer-events:none' : ''}">
      <div class="glyph">${def.glyph}</div><h3 style="font-size:20px">${def.name}</h3>
      <p>${def.text}</p><p style="margin-top:12px;color:#ffd98a;font-size:19px">🪙 ${item.price}</p></div>`;
  }).join('');
  $('#screen').innerHTML = `
    <div class="screen-title">The Ash Market</div>
    <div class="screen-sub">"Everything burns eventually, friend. Spend while it glows." — You have 🪙 ${run.gold}</div>
    <div class="offer-row" style="flex-wrap:wrap;max-width:1180px;margin-left:auto;margin-right:auto;gap:22px">${items}</div>
    <button class="big-btn" id="leave-shop">Leave the shop</button>`;
  document.querySelectorAll('[data-item]').forEach((el) => {
    el.onclick = () => cb.onBuy(+el.dataset.item);
  });
  $('#leave-shop').onclick = cb.onLeave;
}

export function renderRest(run, cb) {
  setBackdrop('calm');
  const heal = Math.floor(run.maxHp * 0.3);
  $('#screen').innerHTML = `
    <div class="screen-title">Rest Site</div>
    <div class="screen-sub">A banked fire, a whetstone, a moment to breathe. Floor ${run.floor + 1} of 15.</div>
    <div style="text-align:center;font-size:120px;margin-top:16px">🔥</div>
    <div class="choice-row">
      <div class="choice-card" id="rest-heal"><div class="glyph">🛏</div><h3>Rest</h3>
        <p>Heal <b>${heal} HP</b> (30% of max). You are at ${run.hp}/${run.maxHp}.</p></div>
      <div class="choice-card" id="rest-upgrade"><div class="glyph">⚒</div><h3>Smith</h3>
        <p>Upgrade a card in your deck, permanently.</p></div>
    </div>`;
  $('#rest-heal').onclick = cb.onHeal;
  $('#rest-upgrade').onclick = cb.onUpgrade;
}

export function renderEvent(run, event, result, cb) {
  setBackdrop('map');
  if (result) {
    $('#screen').innerHTML = `
      <div class="screen-title">${event.glyph} ${event.title}</div>
      <div class="screen-sub" style="max-width:760px;margin:26px auto 0;font-size:20px;line-height:1.6">${result}</div>
      <button class="big-btn" id="event-continue">Continue the climb</button>`;
    $('#event-continue').onclick = cb.onContinue;
    return;
  }
  $('#screen').innerHTML = `
    <div class="screen-title">${event.glyph} ${event.title}</div>
    <div class="screen-sub" style="max-width:760px;margin:20px auto 0;font-size:20px;line-height:1.6">${event.body}</div>
    <div class="choice-row" style="flex-direction:column;align-items:center;gap:16px">
      ${event.choices.map((c, i) => {
        const ok = !c.need || c.need(run);
        return `<div class="choice-card" data-choice="${i}" style="width:560px;padding:18px 24px;${ok ? '' : 'opacity:.4;pointer-events:none'}">
          <p style="font-size:19px">${c.label}</p></div>`;
      }).join('')}
    </div>`;
  document.querySelectorAll('[data-choice]').forEach((el) => {
    el.onclick = () => cb.onChoice(+el.dataset.choice);
  });
}

export function renderTreasure(run, relic, cb) {
  setBackdrop('calm');
  $('#screen').innerHTML = `
    <div class="screen-title">Treasure</div>
    <div style="text-align:center;font-size:130px;margin-top:26px">💎</div>
    <div class="screen-sub" style="font-size:22px">${relic
      ? `Inside the ash-locked chest: <b>${relic.glyph} ${relic.name}</b><br>${relic.text}`
      : 'The chest holds only warm ash. You already carry every relic.'}</div>
    <button class="big-btn" id="treasure-continue">Take it and climb</button>`;
  $('#treasure-continue').onclick = cb.onContinue;
}

export function renderEnd(run, won, cb) {
  setBackdrop(won ? 'calm' : 'boss');
  $('#screen').innerHTML = `
    <div class="screen-title" style="font-size:64px">${won ? '♛ THE COURT IS YOURS ♛' : 'ASHES TO ASHES'}</div>
    <div class="screen-sub" style="font-size:21px">${won
      ? 'The Ashen Sovereign crumbles. Your sigils light the court anew.'
      : `Your climb ends on floor ${run.floor + 1}. The embers remember you.`}</div>
    <div class="end-stats">
      Floors climbed: <b>${run.floor + 1} / 15</b> · Battles won: <b>${run.battlesWon}</b><br>
      Deck: <b>${run.deck.length} cards</b> · Relics: <b>${run.relics.length}</b> · Gold: <b>${run.gold}</b><br>
      Seed: <b>${run.seed}</b>
    </div>
    <button class="big-btn" id="btn-again">Climb again</button>`;
  $('#btn-again').onclick = cb.onRestart;
}

export function showOverlay(title, bodyHtml) {
  $('#overlay-title').textContent = title;
  $('#overlay-body').innerHTML = bodyHtml;
  $('#overlay').classList.remove('hidden');
}
export function hideOverlay() { $('#overlay').classList.add('hidden'); }

export function deckGridHtml(cards, pickable = false) {
  if (!cards.length) return '<p style="text-align:center;font-size:19px;padding:30px">Nothing here.</p>';
  const sorted = [...cards].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="deck-grid">${sorted.map((inst) =>
    cardHtml(inst, { cls: pickable ? '' : 'static', data: pickable ? `data-pick="${inst.id}|${inst.up ? 1 : 0}"` : '' })).join('')}</div>`;
}
