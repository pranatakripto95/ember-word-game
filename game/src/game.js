// Ember Chain rules and state: one small game, no hidden mechanics.
// A game lasts GAME_SECONDS. The player chains words: every word must share
// at least one letter with the previous word. Shared letters catch fire;
// the first shared letter becomes the glowing ember letter, and playing a
// word that reuses it earns a BURN bonus. Every fifth chained word lights
// Ember Rush: 15 seconds of double points. A wrong word costs 3 seconds.
import { WORD_SET, START_WORDS } from './words.js';
import { mulberry32, pick } from './rng.js';

export const GAME_SECONDS = 90;
export const MIN_WORD = 3;
export const WRONG_COST_SECONDS = 3;
export const HINT_COST_SECONDS = 5;
export const BURN_BONUS = 15;
export const RUSH_EVERY = 5;
export const RUSH_SECONDS = 15;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** Rank titles for the end screen, by final score. */
export function rankTitle(score) {
  if (score >= 500) return 'Ember Master';
  if (score >= 350) return 'Flame Weaver';
  if (score >= 200) return 'Word Smith';
  if (score >= 100) return 'Spark Keeper';
  return 'Kindling';
}

/** The letters two words share, each once, in the order they appear. */
export function sharedLetters(a, b) {
  const inB = new Set(b.split(''));
  const seen = new Set();
  const out = [];
  for (const ch of a.split('')) {
    if (inB.has(ch) && !seen.has(ch)) {
      seen.add(ch);
      out.push(ch);
    }
  }
  return out;
}

/** Points for one accepted word, before any rush doubling. */
export function wordPoints(word, shared, chainLength, emberLetter) {
  let points = word.length * 10 + shared.length * 5;
  if (emberLetter && word.includes(emberLetter)) points += BURN_BONUS;
  points += Math.min(50, 5 * (chainLength - 1));
  return points;
}

export function newGame(seed) {
  const rand = mulberry32(seed);
  const start = pick(rand, START_WORDS);
  return {
    seed,
    screen: SCREEN_TITLE,
    startWord: start,
    chain: [start],
    used: new Set([start]),
    emberLetter: null,
    score: 0,
    timeLeft: GAME_SECONDS,
    rushLeft: 0,
    typed: '',
    message: '',
    messageKind: '',
    lastGain: 0,
    hintsUsed: 0,
    wrong: 0,
  };
}

export function lastWord(state) {
  return state.chain[state.chain.length - 1];
}

export function isRushing(state) {
  return state.rushLeft > 0;
}

/** Why a word is rejected, or null when it plays. */
export function rejectReason(state, word) {
  if (word.length < MIN_WORD) return `too short — ${MIN_WORD} letters or more`;
  if (!WORD_SET.has(word)) return 'not in the word list';
  if (state.used.has(word)) return 'already chained';
  const shared = sharedLetters(word, lastWord(state));
  if (shared.length === 0) return `shares no letter with ${lastWord(state)}`;
  return null;
}

/**
 * Play a typed word. Returns true when accepted. On accept the score, the
 * chain, the ember letter and the rush timer all move; on reject the player
 * loses WRONG_COST_SECONDS and hears why.
 */
export function submitWord(state, raw) {
  const word = raw.trim().toUpperCase();
  const reason = rejectReason(state, word);
  if (reason !== null) {
    state.wrong += 1;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_COST_SECONDS);
    state.message = `Nope — ${reason}.  −${WRONG_COST_SECONDS}s`;
    state.messageKind = 'bad';
    state.lastGain = 0;
    return false;
  }
  const prev = lastWord(state);
  const shared = sharedLetters(word, prev);
  const ember = state.emberLetter;
  const burn = ember !== null && word.includes(ember);
  let gain = wordPoints(word, shared, state.chain.length, ember);
  if (isRushing(state)) gain *= 2;
  state.score += gain;
  state.chain.push(word);
  state.used.add(word);
  state.emberLetter = shared[0];
  state.lastGain = gain;
  state.typed = '';
  if ((state.chain.length - 1) % RUSH_EVERY === 0) {
    state.rushLeft = RUSH_SECONDS;
    state.message = `EMBER RUSH! Double points for ${RUSH_SECONDS}s — ${word} +${gain}`;
    state.messageKind = 'rush';
  } else if (burn) {
    state.message = `BURN! ${word} reuses the ember letter ${ember} — +${gain}`;
    state.messageKind = 'burn';
  } else {
    state.message = `${word} +${gain}  ·  shared ${shared.join(' ')} with ${prev}`;
    state.messageKind = 'good';
  }
  return true;
}

/** One hint: the first unused list word sharing a letter with the last word. */
export function hintWord(state, wordList) {
  const last = lastWord(state);
  for (const word of wordList) {
    if (word.length < MIN_WORD || state.used.has(word)) continue;
    if (sharedLetters(word, last).length > 0) return word;
  }
  return null;
}

/** Spend time: one tick of dt seconds. Returns true when time runs out. */
export function tick(state, dt) {
  if (state.screen !== SCREEN_PLAY) return false;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.rushLeft > 0) state.rushLeft = Math.max(0, state.rushLeft - dt);
  if (state.timeLeft <= 0) {
    state.screen = SCREEN_OVER;
    state.message = '';
    return true;
  }
  return false;
}

/** Start a fresh game from the title screen, keeping the same seed. */
export function startGame(state) {
  const fresh = newGame(state.seed);
  fresh.screen = SCREEN_PLAY;
  return fresh;
}
