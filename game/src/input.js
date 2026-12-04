// Ember Chain input: keyboard first, mouse second. Letters type into the
// current word, Enter plays it, Backspace fixes it, Escape clears it,
// H asks for a hint. Nothing here knows the rules — it only hands the
// typed word to the game.
import { SCREEN_PLAY } from './game.js';

export function bindInput(state, handlers) {
  function onKey(event) {
    if (state.screen === SCREEN_PLAY) {
      if (event.key === 'Enter') {
        event.preventDefault();
        handlers.onSubmit();
        return;
      }
      if (event.key === 'Backspace') {
        event.preventDefault();
        state.typed = state.typed.slice(0, -1);
        handlers.onTyped();
        return;
      }
      if (event.key === 'Escape') {
        state.typed = '';
        handlers.onTyped();
        return;
      }
      if (event.key === 'h' || event.key === 'H') {
        handlers.onHint();
        return;
      }
      if (/^[a-zA-Z]$/.test(event.key) && state.typed.length < 12) {
        state.typed += event.key.toUpperCase();
        handlers.onTyped();
      }
      return;
    }
    if (event.key === 'Enter') {
      if (state.screen === 'title') handlers.onStart();
      else handlers.onAgain();
    }
  }
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}
