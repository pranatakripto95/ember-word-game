// Screenshot scenes behind ?shot=start|play|end&seed=N. Each one plays the
// real rules forward from a fresh game with a fixed script, so the frame is
// what a real game looks like and the same seed always gives the same frame.
// Shot mode always opens on EMBER so the three frames tell one story.
import { newGame, submitWord, SCREEN_OVER } from './game.js';

const SCRIPT = ['BRAVE', 'RAVEN', 'NEVER', 'ENERGY', 'YELLOW', 'LOWLY', 'WISDOM', 'MODEST', 'STEADY', 'YOUTH'];

/** A game frozen mid-chain after playing the first `count` script words. */
function playScript(seed, count, secondsLeft) {
  const state = newGame(seed);
  state.startWord = 'EMBER';
  state.chain = ['EMBER'];
  state.used = new Set(['EMBER']);
  state.screen = 'play';
  for (let i = 0; i < count; i += 1) submitWord(state, SCRIPT[i]);
  state.timeLeft = secondsLeft;
  return state;
}

/**
 * Set the game to the named scene (start, play or end; any other name is
 * start) and return the state to draw.
 */
export function stageShot(name, seed) {
  if (name === 'play') {
    // Six chained words in, mid-rush, mid-typing: the feedback line is the
    // real one the rules produced for the sixth word, not a staged caption.
    const state = playScript(seed, 6, 47);
    state.typed = 'WIS';
    return state;
  }
  if (name === 'end') {
    const state = playScript(seed, SCRIPT.length, 0);
    state.screen = SCREEN_OVER;
    return state;
  }
  const state = newGame(seed);
  state.startWord = 'EMBER';
  state.chain = ['EMBER'];
  state.used = new Set(['EMBER']);
  return state;
}
