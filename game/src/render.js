// Ember Chain rendering: plain DOM, big readable type, warm ember colours.
// Every screen is built from the same state the rules use, so what the
// player sees is exactly what the game is doing.
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, lastWord, isRushing, rankTitle, GAME_SECONDS, BURN_BONUS, RUSH_EVERY, RUSH_SECONDS, WRONG_COST_SECONDS, HINT_COST_SECONDS } from './game.js';
import { TWIST } from './words.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

/** One letter tile; lit when the letter is shared / is the ember letter. */
function tile(letter, lit, ember) {
  const node = el('span', 'tile' + (lit ? ' lit' : '') + (ember ? ' ember' : ''), letter);
  return node;
}

/** The last word, with its shared letters lit and the ember letter glowing. */
function wordTiles(word, shared, emberLetter) {
  const row = el('div', 'wordtiles');
  for (const ch of word.split('')) {
    row.appendChild(tile(ch, shared.includes(ch), emberLetter === ch));
  }
  return row;
}

function clockText(seconds) {
  const s = Math.ceil(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function renderTitle(root, state, onStart) {
  const wrap = el('div', 'screen title-screen');
  wrap.appendChild(el('div', 'kicker', 'A WORD GAME PEOPLE WANT TO PLAY'));
  wrap.appendChild(el('h1', 'title', 'EMBER CHAIN'));
  wrap.appendChild(el('p', 'tagline', 'Chain words. Share letters. Keep the ember alive.'));

  const how = el('div', 'howto');
  how.appendChild(el('h2', '', 'HOW TO PLAY'));
  const rules = el('ol', 'rules');
  const items = [
    `Type a word that shares at least one letter with ${state.startWord} — the word on the board.`,
    'Shared letters catch fire. The first one becomes the glowing ember letter.',
    `Play a word that reuses the ember letter for a BURN bonus (+${BURN_BONUS}).`,
    `Every ${RUSH_EVERY}th word in your chain lights EMBER RUSH: double points for ${RUSH_SECONDS} seconds.`,
    `You have ${GAME_SECONDS} seconds. A word that does not fit costs you ${WRONG_COST_SECONDS} seconds.`,
    `Keyboard: type letters, Enter to play, Backspace to fix, Esc to clear. H for a hint (−${HINT_COST_SECONDS}s).`,
  ];
  for (const text of items) rules.appendChild(el('li', '', text));
  how.appendChild(rules);
  how.appendChild(el('p', 'twist', `THE TWIST — ${TWIST}`));
  wrap.appendChild(how);

  const startWord = el('div', 'startword');
  startWord.appendChild(el('span', 'label', 'YOUR FIRST WORD MUST SHARE A LETTER WITH'));
  startWord.appendChild(wordTiles(state.startWord, [], null));
  wrap.appendChild(startWord);

  const btn = el('button', 'bigbtn', '▶  START CHAINING');
  btn.addEventListener('click', onStart);
  wrap.appendChild(btn);
  wrap.appendChild(el('p', 'foot', '90 seconds · one chain · how long can you keep it burning?'));
  root.appendChild(wrap);
}

function renderPlay(root, state) {
  const wrap = el('div', 'screen play-screen' + (isRushing(state) ? ' rushing' : ''));

  const hud = el('div', 'hud');
  const scoreBox = el('div', 'hudbox');
  scoreBox.appendChild(el('span', 'label', 'SCORE'));
  scoreBox.appendChild(el('span', 'big', String(state.score)));
  hud.appendChild(scoreBox);
  const timeBox = el('div', 'hudbox' + (state.timeLeft <= 10 ? ' danger' : ''));
  timeBox.appendChild(el('span', 'label', 'TIME'));
  timeBox.appendChild(el('span', 'big', clockText(state.timeLeft)));
  hud.appendChild(timeBox);
  const chainBox = el('div', 'hudbox');
  chainBox.appendChild(el('span', 'label', 'CHAIN'));
  chainBox.appendChild(el('span', 'big', String(state.chain.length - 1)));
  hud.appendChild(chainBox);
  if (isRushing(state)) {
    const rush = el('div', 'hudbox rushbox');
    rush.appendChild(el('span', 'label', 'EMBER RUSH ×2'));
    rush.appendChild(el('span', 'big', `${Math.ceil(state.rushLeft)}s`));
    hud.appendChild(rush);
  }
  wrap.appendChild(hud);

  const board = el('div', 'board');
  const prev = state.chain[state.chain.length - 2];
  const last = lastWord(state);
  board.appendChild(el('div', 'label', 'LAST WORD — YOUR NEXT WORD MUST SHARE A LETTER WITH IT'));
  const lit = prev ? [...new Set(last.split('').filter((ch) => prev.includes(ch)))] : [];
  board.appendChild(wordTiles(last, lit, state.emberLetter));
  if (state.emberLetter) {
    const ember = el('div', 'emberline');
    ember.appendChild(el('span', '', 'EMBER LETTER  '));
    ember.appendChild(tile(state.emberLetter, true, true));
    ember.appendChild(el('span', '', '  — reuse it for +15 BURN'));
    board.appendChild(ember);
  }
  wrap.appendChild(board);

  const inputRow = el('div', 'inputrow');
  const typedBox = el('div', 'typed' + (state.typed ? '' : ' empty'));
  if (state.typed) {
    for (const ch of state.typed.split('')) typedBox.appendChild(tile(ch, false, false));
    typedBox.appendChild(el('span', 'caret', '▌'));
  } else {
    typedBox.appendChild(el('span', 'placeholder', 'type your word…'));
  }
  inputRow.appendChild(typedBox);
  const submit = el('button', 'playbtn', 'PLAY ⏎');
  submit.id = 'submit-btn';
  inputRow.appendChild(submit);
  const hint = el('button', 'hintbtn', 'HINT (−5s)');
  hint.id = 'hint-btn';
  inputRow.appendChild(hint);
  wrap.appendChild(inputRow);

  if (state.message) {
    wrap.appendChild(el('div', 'feedback ' + state.messageKind, state.message));
  } else {
    wrap.appendChild(el('div', 'feedback idle', `Share a letter with ${last} — ${GAME_SECONDS}s on the clock, go!`));
  }

  const chainEl = el('div', 'chainlist');
  chainEl.appendChild(el('div', 'label', 'YOUR CHAIN'));
  const list = el('div', 'chainwords');
  for (let i = 0; i < state.chain.length; i += 1) {
    list.appendChild(el('span', 'chainword' + (i === 0 ? ' seed' : ''), state.chain[i]));
    if (i < state.chain.length - 1) list.appendChild(el('span', 'chainarrow', '→'));
  }
  chainEl.appendChild(list);
  wrap.appendChild(chainEl);
  root.appendChild(wrap);
}

function renderOver(root, state, onAgain) {
  const wrap = el('div', 'screen over-screen');
  wrap.appendChild(el('div', 'kicker', 'TIME UP — THE EMBER GOES OUT'));
  wrap.appendChild(el('h1', 'title', 'CHAIN COMPLETE'));
  wrap.appendChild(el('div', 'finalscore', String(state.score)));
  wrap.appendChild(el('div', 'rank', `🏆 ${rankTitle(state.score)}`));

  const stats = el('div', 'stats');
  const longest = state.chain.reduce((a, b) => (b.length > a.length ? b : a), '');
  const rows = [
    ['Words chained', String(state.chain.length - 1)],
    ['Longest word', `${longest} (${longest.length})`],
    ['Wrong words', String(state.wrong)],
    ['Hints used', String(state.hintsUsed)],
  ];
  for (const [label, value] of rows) {
    const row = el('div', 'statrow');
    row.appendChild(el('span', 'label', label));
    row.appendChild(el('span', 'statval', value));
    stats.appendChild(row);
  }
  wrap.appendChild(stats);

  const chainEl = el('div', 'chainlist');
  chainEl.appendChild(el('div', 'label', 'YOUR CHAIN'));
  const list = el('div', 'chainwords');
  for (let i = 0; i < state.chain.length; i += 1) {
    list.appendChild(el('span', 'chainword' + (i === 0 ? ' seed' : ''), state.chain[i]));
    if (i < state.chain.length - 1) list.appendChild(el('span', 'chainarrow', '→'));
  }
  chainEl.appendChild(list);
  wrap.appendChild(chainEl);

  const btn = el('button', 'bigbtn', '↻  PLAY AGAIN');
  btn.addEventListener('click', onAgain);
  wrap.appendChild(btn);
  wrap.appendChild(el('p', 'foot', 'Tip: long words score more, and reusing the ember letter is the fastest way up.'));
  root.appendChild(wrap);
}

/** Draw the whole screen for the current state. */
export function render(root, state, handlers) {
  root.innerHTML = '';
  if (state.screen === SCREEN_TITLE) renderTitle(root, state, handlers.onStart);
  else if (state.screen === SCREEN_PLAY) renderPlay(root, state);
  else renderOver(root, state, handlers.onAgain);
  const submit = root.querySelector('#submit-btn');
  if (submit) submit.addEventListener('click', handlers.onSubmit);
  const hint = root.querySelector('#hint-btn');
  if (hint) hint.addEventListener('click', handlers.onHint);
}

/** Announce a short status for screen readers. */
export function announce(statusEl, text) {
  if (statusEl) statusEl.textContent = text;
}
