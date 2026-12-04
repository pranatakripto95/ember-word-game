// Ember Chain bootstrap: read ?shot= and ?seed=, build the state, wire the
// screen to the rules, and run the clock. In shot mode the clock never runs
// — the frame is frozen for the screenshot.
import { newGame, startGame, submitWord, tick, hintWord, SCREEN_PLAY, SCREEN_OVER, HINT_COST_SECONDS } from './game.js';
import { WORDS } from './words.js';
import { render, announce } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shot = params.get('shot');

const root = document.getElementById('app');
const statusEl = document.getElementById('status');

let state = shot ? stageShot(shot, seed) : newGame(seed);

function draw() {
  render(root, state, handlers);
}

const handlers = {
  onStart() {
    state = startGame(state);
    announce(statusEl, `Game started. First word must share a letter with ${state.startWord}.`);
    draw();
  },
  onAgain() {
    state = startGame(state);
    announce(statusEl, 'New game started.');
    draw();
  },
  onSubmit() {
    if (state.screen !== SCREEN_PLAY || !state.typed) return;
    const played = state.typed;
    const ok = submitWord(state, played);
    announce(statusEl, ok ? `${played} accepted, ${state.lastGain} points.` : state.message);
    draw();
  },
  onHint() {
    if (state.screen !== SCREEN_PLAY) return;
    const word = hintWord(state, WORDS);
    if (word === null) {
      state.message = 'No hint left — every word sharing a letter is already chained.';
      state.messageKind = 'bad';
    } else {
      state.hintsUsed += 1;
      state.timeLeft = Math.max(0, state.timeLeft - HINT_COST_SECONDS);
      state.message = `Hint: try ${word} — it shares a letter with ${state.chain[state.chain.length - 1]}.  −${HINT_COST_SECONDS}s`;
      state.messageKind = 'good';
    }
    announce(statusEl, state.message);
    draw();
  },
  onTyped() {
    draw();
  },
};

bindInput(state, handlers);
draw();

// The clock: 4 ticks a second while playing, frozen on title/end and in shots.
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.5, (now - last) / 1000);
  last = now;
  if (!shot && state.screen === SCREEN_PLAY) {
    if (tick(state, dt)) {
      announce(statusEl, `Time up. Final score ${state.score}.`);
      draw();
    } else if (Math.floor(state.timeLeft * 4) !== Math.floor((state.timeLeft + dt) * 4)) {
      draw();
    }
  }
  requestAnimationFrame(frame);
}
if (!shot) requestAnimationFrame(frame);
