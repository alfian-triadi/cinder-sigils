// data.js — every card, enemy, relic, potion and event in Cinder Sigils.
// Card effects are small verb lists the combat engine interprets:
//   dmg n | dmgAll n | hits n x k | block n | draw n | energy n | burn n |
//   burnAll n | weak n | vuln n | str n | dex n | heal n | regen n |
//   loseHp n | gold n | exhaustSelf | retainBlock
// `up` overrides fields when the card is upgraded at a rest site.

export const CARDS = {
  // ---- starter deck ----
  ember_strike: { name: 'Ember Strike', type: 'attack', rarity: 'starter', cost: 1, target: 'enemy',
    art: '🗡', hue: 18, text: 'Deal <b>6</b> damage.', fx: [['dmg', 6]], up: { text: 'Deal <b>9</b> damage.', fx: [['dmg', 9]] } },
  ash_guard: { name: 'Ash Guard', type: 'skill', rarity: 'starter', cost: 1, target: 'self',
    art: '🛡', hue: 210, text: 'Gain <b>5</b> Block.', fx: [['block', 5]], up: { text: 'Gain <b>8</b> Block.', fx: [['block', 8]] } },
  kindle: { name: 'Kindle', type: 'skill', rarity: 'starter', cost: 0, target: 'enemy',
    art: '🔥', hue: 28, text: 'Apply <b>3</b> Burn.', fx: [['burn', 3]], up: { text: 'Apply <b>5</b> Burn.', fx: [['burn', 5]] } },
  // ---- common ----
  cinder_arc: { name: 'Cinder Arc', type: 'attack', rarity: 'common', cost: 1, target: 'all',
    art: '🌋', hue: 12, text: 'Deal <b>4</b> damage to ALL enemies.', fx: [['dmgAll', 4]],
    up: { text: 'Deal <b>6</b> damage to ALL enemies.', fx: [['dmgAll', 6]] } },
  twin_fangs: { name: 'Twin Fangs', type: 'attack', rarity: 'common', cost: 1, target: 'enemy',
    art: '⚔', hue: 45, text: 'Deal <b>4</b> damage twice.', fx: [['hits', 4, 2]],
    up: { text: 'Deal <b>5</b> damage twice.', fx: [['hits', 5, 2]] } },
  stone_veil: { name: 'Stone Veil', type: 'skill', rarity: 'common', cost: 1, target: 'self',
    art: '🧱', hue: 200, text: 'Gain <b>7</b> Block.', fx: [['block', 7]], up: { text: 'Gain <b>10</b> Block.', fx: [['block', 10]] } },
  smoke_step: { name: 'Smoke Step', type: 'skill', rarity: 'common', cost: 1, target: 'self',
    art: '💨', hue: 260, text: 'Gain <b>4</b> Block. Draw <b>1</b> card.', fx: [['block', 4], ['draw', 1]],
    up: { text: 'Gain <b>6</b> Block. Draw <b>1</b> card.', fx: [['block', 6], ['draw', 1]] } },
  sapping_hex: { name: 'Sapping Hex', type: 'skill', rarity: 'common', cost: 1, target: 'enemy',
    art: '🕸', hue: 275, text: 'Apply <b>2</b> Weak.', fx: [['weak', 2]], up: { text: 'Apply <b>3</b> Weak.', fx: [['weak', 3]] } },
  cracked_bell: { name: 'Cracked Bell', type: 'skill', rarity: 'common', cost: 1, target: 'enemy',
    art: '🔔', hue: 50, text: 'Apply <b>2</b> Vulnerable.', fx: [['vuln', 2]], up: { text: 'Apply <b>3</b> Vulnerable.', fx: [['vuln', 3]] } },
  coal_toss: { name: 'Coal Toss', type: 'attack', rarity: 'common', cost: 0, target: 'enemy',
    art: '☄', hue: 22, text: 'Deal <b>3</b> damage. Apply <b>1</b> Burn.', fx: [['dmg', 3], ['burn', 1]],
    up: { text: 'Deal <b>5</b> damage. Apply <b>2</b> Burn.', fx: [['dmg', 5], ['burn', 2]] } },
  breath_deep: { name: 'Deep Breath', type: 'skill', rarity: 'common', cost: 0, target: 'self',
    art: '🌬', hue: 170, text: 'Draw <b>2</b> cards. Exhaust.', fx: [['draw', 2], ['exhaustSelf']],
    up: { text: 'Draw <b>3</b> cards. Exhaust.', fx: [['draw', 3], ['exhaustSelf']] } },
  iron_skin: { name: 'Iron Skin', type: 'skill', rarity: 'common', cost: 1, target: 'self',
    art: '⛓', hue: 220, text: 'Gain <b>3</b> Block. Gain <b>1</b> Dexterity.', fx: [['block', 3], ['dex', 1]],
    up: { cost: 0, text: 'Gain <b>3</b> Block. Gain <b>1</b> Dexterity.', fx: [['block', 3], ['dex', 1]] } },
  // ---- uncommon ----
  furnace_blow: { name: 'Furnace Blow', type: 'attack', rarity: 'uncommon', cost: 2, target: 'enemy',
    art: '🔨', hue: 8, text: 'Deal <b>14</b> damage.', fx: [['dmg', 14]], up: { text: 'Deal <b>19</b> damage.', fx: [['dmg', 19]] } },
  flurry_sigils: { name: 'Flurry of Sigils', type: 'attack', rarity: 'uncommon', cost: 1, target: 'enemy',
    art: '✦', hue: 320, text: 'Deal <b>2</b> damage <b>4</b> times.', fx: [['hits', 2, 4]],
    up: { text: 'Deal <b>3</b> damage <b>4</b> times.', fx: [['hits', 3, 4]] } },
  pyre_wave: { name: 'Pyre Wave', type: 'attack', rarity: 'uncommon', cost: 2, target: 'all',
    art: '🌊', hue: 16, text: 'Deal <b>8</b> damage to ALL. Apply <b>2</b> Burn to ALL.',
    fx: [['dmgAll', 8], ['burnAll', 2]],
    up: { text: 'Deal <b>11</b> damage to ALL. Apply <b>3</b> Burn to ALL.', fx: [['dmgAll', 11], ['burnAll', 3]] } },
  blood_pact: { name: 'Blood Pact', type: 'skill', rarity: 'uncommon', cost: 0, target: 'self',
    art: '🩸', hue: 350, text: 'Lose <b>3</b> HP. Gain <b>2</b> Energy. Draw <b>2</b>. Exhaust.',
    fx: [['loseHp', 3], ['energy', 2], ['draw', 2], ['exhaustSelf']],
    up: { text: 'Lose <b>2</b> HP. Gain <b>2</b> Energy. Draw <b>3</b>. Exhaust.',
      fx: [['loseHp', 2], ['energy', 2], ['draw', 3], ['exhaustSelf']] } },
  bulwark_rune: { name: 'Bulwark Rune', type: 'skill', rarity: 'uncommon', cost: 2, target: 'self',
    art: '🏰', hue: 205, text: 'Gain <b>14</b> Block.', fx: [['block', 14]], up: { text: 'Gain <b>19</b> Block.', fx: [['block', 19]] } },
  ember_heart: { name: 'Ember Heart', type: 'power', rarity: 'uncommon', cost: 1, target: 'self',
    art: '❤', hue: 0, text: 'Gain <b>2</b> Strength.', fx: [['str', 2]], up: { text: 'Gain <b>3</b> Strength.', fx: [['str', 3]] } },
  ash_phoenix: { name: 'Ash Phoenix', type: 'power', rarity: 'uncommon', cost: 1, target: 'self',
    art: '🦅', hue: 35, text: 'Gain <b>2</b> Regen.', fx: [['regen', 2]], up: { text: 'Gain <b>3</b> Regen.', fx: [['regen', 3]] } },
  grave_chill: { name: 'Grave Chill', type: 'skill', rarity: 'uncommon', cost: 1, target: 'all',
    art: '❄', hue: 195, text: 'Apply <b>1</b> Weak and <b>1</b> Vulnerable to ALL enemies.',
    fx: [['weakAll', 1], ['vulnAll', 1]],
    up: { text: 'Apply <b>2</b> Weak and <b>1</b> Vulnerable to ALL enemies.', fx: [['weakAll', 2], ['vulnAll', 1]] } },
  hoarders_greed: { name: "Hoarder's Greed", type: 'skill', rarity: 'uncommon', cost: 1, target: 'enemy',
    art: '🪙', hue: 48, text: 'Deal <b>7</b> damage. Gain <b>12</b> gold.', fx: [['dmg', 7], ['gold', 12]],
    up: { text: 'Deal <b>10</b> damage. Gain <b>18</b> gold.', fx: [['dmg', 10], ['gold', 18]] } },
  second_wind: { name: 'Second Wind', type: 'skill', rarity: 'uncommon', cost: 1, target: 'self',
    art: '🍃', hue: 130, text: 'Gain <b>6</b> Block. Heal <b>4</b> HP. Exhaust.',
    fx: [['block', 6], ['heal', 4], ['exhaustSelf']],
    up: { text: 'Gain <b>9</b> Block. Heal <b>6</b> HP. Exhaust.', fx: [['block', 9], ['heal', 6], ['exhaustSelf']] } },
  // ---- rare ----
  starfall_sigil: { name: 'Starfall Sigil', type: 'attack', rarity: 'rare', cost: 3, target: 'all',
    art: '🌠', hue: 255, text: 'Deal <b>16</b> damage to ALL enemies.', fx: [['dmgAll', 16]],
    up: { text: 'Deal <b>22</b> damage to ALL enemies.', fx: [['dmgAll', 22]] } },
  executioners_mark: { name: "Executioner's Mark", type: 'attack', rarity: 'rare', cost: 2, target: 'enemy',
    art: '🎯', hue: 355, text: 'Deal <b>10</b> damage. Double damage vs Vulnerable.',
    fx: [['dmgVulnDouble', 10]], up: { text: 'Deal <b>14</b> damage. Double damage vs Vulnerable.', fx: [['dmgVulnDouble', 14]] } },
  eternal_flame: { name: 'Eternal Flame', type: 'power', rarity: 'rare', cost: 2, target: 'self',
    art: '♾', hue: 30, text: 'At the start of your turn, apply <b>3</b> Burn to ALL enemies.',
    fx: [['flameAura', 3]], up: { cost: 1, text: 'At the start of your turn, apply <b>3</b> Burn to ALL enemies.', fx: [['flameAura', 3]] } },
  aegis_of_dawn: { name: 'Aegis of Dawn', type: 'power', rarity: 'rare', cost: 2, target: 'self',
    art: '🌅', hue: 42, text: 'Your Block no longer expires at end of turn.',
    fx: [['retainBlock']], up: { cost: 1, text: 'Your Block no longer expires at end of turn.', fx: [['retainBlock']] } },
  sigil_storm: { name: 'Sigil Storm', type: 'skill', rarity: 'rare', cost: 1, target: 'self',
    art: '🌀', hue: 285, text: 'Draw <b>3</b> cards. Gain <b>1</b> Energy.', fx: [['draw', 3], ['energy', 1]],
    up: { cost: 0, text: 'Draw <b>3</b> cards. Gain <b>1</b> Energy.', fx: [['draw', 3], ['energy', 1]] } },
  colossus_slam: { name: 'Colossus Slam', type: 'attack', rarity: 'rare', cost: 2, target: 'enemy',
    art: '🗿', hue: 90, text: 'Deal damage equal to your Block.', fx: [['dmgEqBlock']],
    up: { text: 'Deal damage equal to your Block. Gain <b>6</b> Block first.', fx: [['block', 6], ['dmgEqBlock']] } },
};

export const STARTER_DECK = ['ember_strike', 'ember_strike', 'ember_strike', 'ember_strike',
  'ash_guard', 'ash_guard', 'ash_guard', 'ash_guard', 'kindle', 'kindle'];

// Enemy move tables: each move is an intent the player reads before it lands.
// kind: attack (dmg x hits) | defend (block) | buff (str) | hex (weak/vuln on hero)
export const ENEMIES = {
  cinder_imp: { name: 'Cinder Imp', hp: [24, 30], hue: 18, shape: 'imp', moves: [
    { kind: 'attack', dmg: 6, label: 'ATK 6' }, { kind: 'attack', dmg: 4, hits: 2, label: 'ATK 4×2' },
    { kind: 'hex', weak: 1, label: 'HEX · Weak' } ] },
  ash_hound: { name: 'Ash Hound', hp: [30, 38], hue: 30, shape: 'hound', moves: [
    { kind: 'attack', dmg: 8, label: 'ATK 8' }, { kind: 'buff', str: 2, label: 'BUFF · +2 STR' },
    { kind: 'attack', dmg: 5, hits: 2, label: 'ATK 5×2' } ] },
  bell_wraith: { name: 'Bell Wraith', hp: [34, 42], hue: 265, shape: 'wraith', moves: [
    { kind: 'hex', vuln: 2, label: 'HEX · Vulnerable' }, { kind: 'attack', dmg: 10, label: 'ATK 10' },
    { kind: 'defend', block: 10, label: 'DEF 10' } ] },
  coal_golem: { name: 'Coal Golem', hp: [48, 58], hue: 210, shape: 'golem', moves: [
    { kind: 'attack', dmg: 12, label: 'ATK 12' }, { kind: 'defend', block: 14, label: 'DEF 14' },
    { kind: 'attack', dmg: 7, hits: 2, label: 'ATK 7×2' } ] },
  soot_acolyte: { name: 'Soot Acolyte', hp: [28, 36], hue: 150, shape: 'acolyte', moves: [
    { kind: 'buff', str: 3, label: 'BUFF · +3 STR' }, { kind: 'attack', dmg: 7, label: 'ATK 7' },
    { kind: 'hex', weak: 2, label: 'HEX · Weak' } ] },
  thorn_revenant: { name: 'Thorn Revenant', hp: [42, 50], hue: 130, shape: 'revenant', moves: [
    { kind: 'attack', dmg: 9, hits: 2, label: 'ATK 9×2' }, { kind: 'defend', block: 12, label: 'DEF 12' },
    { kind: 'attack', dmg: 15, label: 'ATK 15' } ] },
  furnace_knight: { name: 'Furnace Knight', hp: [72, 84], hue: 8, shape: 'knight', elite: true, moves: [
    { kind: 'attack', dmg: 14, label: 'ATK 14' }, { kind: 'attack', dmg: 6, hits: 3, label: 'ATK 6×3' },
    { kind: 'buff', str: 3, label: 'BUFF · +3 STR' }, { kind: 'defend', block: 16, label: 'DEF 16' } ] },
  mirror_witch: { name: 'Mirror Witch', hp: [64, 76], hue: 300, shape: 'witch', elite: true, moves: [
    { kind: 'hex', vuln: 2, weak: 1, label: 'HEX · Vuln+Weak' }, { kind: 'attack', dmg: 16, label: 'ATK 16' },
    { kind: 'attack', dmg: 8, hits: 2, label: 'ATK 8×2' } ] },
  ashen_sovereign: { name: 'The Ashen Sovereign', hp: [168, 168], hue: 45, shape: 'sovereign', boss: true, moves: [
    { kind: 'attack', dmg: 18, label: 'ATK 18' }, { kind: 'hex', vuln: 2, weak: 2, label: 'HEX · Vuln+Weak' },
    { kind: 'attack', dmg: 9, hits: 3, label: 'ATK 9×3' }, { kind: 'buff', str: 4, label: 'BUFF · +4 STR' },
    { kind: 'defend', block: 22, label: 'DEF 22' } ] },
};

export const ENCOUNTERS = {
  early: [['cinder_imp'], ['cinder_imp', 'cinder_imp'], ['ash_hound'], ['soot_acolyte', 'cinder_imp']],
  mid: [['bell_wraith'], ['ash_hound', 'ash_hound'], ['coal_golem'], ['soot_acolyte', 'bell_wraith'],
    ['thorn_revenant'], ['cinder_imp', 'ash_hound', 'cinder_imp']],
  late: [['coal_golem', 'soot_acolyte'], ['thorn_revenant', 'bell_wraith'], ['ash_hound', 'thorn_revenant'],
    ['coal_golem', 'coal_golem']],
  elite: [['furnace_knight'], ['mirror_witch']],
  boss: [['ashen_sovereign']],
};

export const RELICS = {
  ember_charm: { name: 'Ember Charm', glyph: '🔶', text: 'Start each combat with 1 Strength.' },
  iron_heart: { name: 'Iron Heart', glyph: '🫀', text: '+12 Max HP. Heal 12 now.' },
  swift_boots: { name: 'Swift Boots', glyph: '🥾', text: 'Draw 1 extra card on turn 1.' },
  coin_purse: { name: 'Coin Purse', glyph: '👛', text: 'Gain 25% more gold from battles.' },
  thorn_circlet: { name: 'Thorn Circlet', glyph: '👑', text: 'Attackers take 3 damage when they hit you.' },
  war_banner: { name: 'War Banner', glyph: '🚩', text: 'Start each combat with 8 Block.' },
  phoenix_feather: { name: 'Phoenix Feather', glyph: '🪶', text: 'The first time you would die, revive at 30% HP.' },
  alchemist_kit: { name: 'Alchemist Kit', glyph: '⚗', text: 'Potions are twice as strong.' },
  lucky_dice: { name: 'Lucky Dice', glyph: '🎲', text: 'Card rewards offer 4 choices instead of 3.' },
  blood_ruby: { name: 'Blood Ruby', glyph: '♦', text: 'Heal 3 HP after each battle.' },
  storm_lens: { name: 'Storm Lens', glyph: '🔮', text: 'Every 3rd card you play each turn costs 0.' },
  grave_lantern: { name: 'Grave Lantern', glyph: '🏮', text: 'Enemies start combat with 2 Burn.' },
};

export const POTIONS = {
  fire_potion: { name: 'Fire Potion', glyph: '🧪', text: 'Deal 20 damage to an enemy.', target: 'enemy' },
  block_potion: { name: 'Stone Potion', glyph: '🫙', text: 'Gain 12 Block.', target: 'self' },
  energy_potion: { name: 'Surge Potion', glyph: '⚡', text: 'Gain 2 Energy.', target: 'self' },
  strength_potion: { name: 'Fury Potion', glyph: '🍷', text: 'Gain 2 Strength.', target: 'self' },
  heal_potion: { name: 'Mending Draught', glyph: '💚', text: 'Heal 15 HP.', target: 'self' },
};

export const EVENTS = [
  { id: 'shrine', title: 'The Ember Shrine', glyph: '⛩',
    body: 'A shrine of banked coals hums with old sigils. An offering bowl waits, empty.',
    choices: [
      { label: 'Offer 40 gold — gain a random relic', need: (r) => r.gold >= 40,
        apply: (r, api) => { r.gold -= 40; api.gainRelic(); return 'The coals flare. Something ancient accepts your gift.'; } },
      { label: 'Meditate — heal 18 HP', apply: (r, api) => { api.heal(18); return 'Warmth settles into your bones.'; } },
      { label: 'Walk away', apply: () => 'The shrine dims behind you.' } ] },
  { id: 'forge', title: 'The Sunken Forge', glyph: '⚒',
    body: 'A forge still burns under the ash. Its bellows breathe on their own.',
    choices: [
      { label: 'Reforge a card — upgrade a random card', apply: (r, api) => api.upgradeRandom() },
      { label: 'Melt a card down — remove a random card', apply: (r, api) => api.removeRandom() },
      { label: 'Leave it be', apply: () => 'The bellows sigh as you go.' } ] },
  { id: 'gambler', title: 'The Masked Gambler', glyph: '🎭',
    body: '"One throw," the mask whispers. "Double or ash." A bone die rattles in a cup.',
    choices: [
      { label: 'Wager 50 gold', need: (r) => r.gold >= 50,
        apply: (r, api) => api.gamble(50) },
      { label: 'Refuse the game', apply: () => '"Coward," the mask laughs, kindly.' } ] },
  { id: 'well', title: 'The Starlit Well', glyph: '🌌',
    body: 'The water shows a sky that is not above you. Drinking deep might change you.',
    choices: [
      { label: 'Drink deep — +6 Max HP, lose 8 HP', apply: (r, api) => { r.maxHp += 6; api.hurt(8); return 'Stars swim in your blood. It burns, then strengthens.'; } },
      { label: 'Fill a flask — gain a random potion', apply: (r, api) => { api.gainPotion(); return 'The flask glows faintly in your pack.'; } },
      { label: 'Move on', apply: () => 'The false sky ripples and is still.' } ] },
];
