import {
  buildOptions, createGame, currentRound, isLastRound, phraseById, ranking, startRound, submitDrawing, submitGuess,
} from '../game/game';
import type { Game, Guess, Player, Settings } from '../game/types';
import { t } from '../i18n/es';
import { avatar, topBar } from './common';
import { countdown, h, onLeave, show, timerBadge } from './dom';
import { DrawingPad, drawingView } from './drawing';
import { confirmModal } from './modal';
import { titleScreen } from './screens/title';

const INK_COLORS = [
  '#1d1033', '#6b6b7b', '#e63946', '#ff9f1c', '#ffd23f', '#4caf50',
  '#2ec4b6', '#3a86ff', '#8338ec', '#ff70a6', '#8b5a2b', '#ffd6b0',
];
const BRUSH_SIZES = [0.008, 0.018, 0.04];

export function startLocalGame(names: string[], settings: Settings) {
  const game = createGame(names, settings);
  beginRound(game);
}

const quit = () => titleScreen();

function roundLabel(game: Game) {
  return t.roundLabel(game.rounds.length, game.settings.rounds);
}

function beginRound(game: Game) {
  const { phraseIds } = startRound(game);
  drawTurn(game, phraseIds, 0);
}

/** "Pass the phone" screen that hides everything until the right player taps. */
function handoff(game: Game, player: Player, kind: 'draw' | 'guess', go: () => void) {
  show(
    h('main', { class: 'screen screen-handoff' },
      topBar(roundLabel(game), quit),
      h('section', { class: 'panel handoff' },
        h('p', { class: 'handoff-kind' }, kind === 'draw' ? t.handoffDraw : t.handoffGuess),
        h('p', { class: 'handoff-to' }, t.handoffTo),
        avatar(player, 'lg'),
        h('h2', { class: 'handoff-name' }, player.name),
        h('p', { class: 'muted' }, t.handoffSecret),
      ),
      h('button', { class: 'btn btn-gold btn-big', onclick: go }, t.imReady(player.name)),
    ),
  );
}

function drawTurn(game: Game, phraseIds: number[], index: number) {
  if (index >= game.players.length) return guessTurn(game, 0);
  const player = game.players[index];
  handoff(game, player, 'draw', () => drawScreen(game, phraseIds, index));
}

function drawScreen(game: Game, phraseIds: number[], index: number) {
  const phrase = phraseById(phraseIds[index]);
  const pad = new DrawingPad();
  pad.color = INK_COLORS[0];
  pad.size = BRUSH_SIZES[1];
  const timer = timerBadge();
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    submitDrawing(game, index, phrase.id, pad.strokes);
    drawTurn(game, phraseIds, index + 1);
  };

  const swatches = h('div', { class: 'swatches' });
  const sizes = h('div', { class: 'tool-group' });
  const undoBtn = h('button', { class: 'tool', 'aria-label': t.undo, title: t.undo, onclick: () => pad.undo() }, '↶');
  const eraserBtn = h('button', {
    class: 'tool', 'aria-label': t.eraser, title: t.eraser,
    onclick: () => {
      pad.erasing = !pad.erasing;
      renderTools();
    },
  }, eraserIcon());
  const clearBtn = h('button', { class: 'tool', 'aria-label': t.clear, title: t.clear, onclick: () => pad.clear() }, '🗑');
  const doneBtn = h('button', { class: 'btn btn-gold btn-big', onclick: finish }, t.done);

  const renderTools = () => {
    swatches.replaceChildren(
      ...INK_COLORS.map((c) =>
        h('button', {
          class: !pad.erasing && pad.color === c ? 'swatch on' : 'swatch',
          style: `--c:${c}`,
          'aria-label': c,
          onclick: () => {
            pad.color = c;
            pad.erasing = false;
            renderTools();
          },
        }),
      ),
    );
    sizes.replaceChildren(
      ...BRUSH_SIZES.map((s, i) =>
        h('button', {
          class: pad.size === s ? 'tool on' : 'tool',
          'aria-label': `${t.brush} ${i + 1}`,
          onclick: () => {
            pad.size = s;
            renderTools();
          },
        }, h('span', { class: 'size-dot', style: `--d:${6 + i * 7}px;--c:#f4efff` })),
      ),
    );
    eraserBtn.classList.toggle('on', pad.erasing);
    undoBtn.disabled = !pad.canUndo;
    clearBtn.disabled = pad.isEmpty;
    doneBtn.disabled = pad.isEmpty;
  };
  pad.onChange = renderTools;
  renderTools();

  show(
    h('main', { class: 'screen screen-draw' },
      topBar(roundLabel(game), quit, timer.el),
      h('section', { class: 'phrase-card' },
        h('span', { class: 'phrase-label' }, t.drawThis),
        h('p', { class: 'phrase-text' }, phrase.text),
        h('span', { class: 'phrase-ref' }, phrase.ref),
      ),
      h('div', { class: 'pad-wrap' }, pad.canvas, h('span', { class: 'pad-rule' }, t.noLetters)),
      h('section', { class: 'toolbar' },
        swatches,
        h('div', { class: 'tool-row' }, sizes, h('div', { class: 'tool-group' }, eraserBtn, undoBtn, clearBtn)),
      ),
      doneBtn,
    ),
  );
  onLeave(() => pad.destroy());
  countdown(game.settings.drawSeconds, timer.update, finish);
}

function eraserIcon() {
  return h('span', { class: 'eraser-icon' });
}

function guessTurn(game: Game, index: number) {
  if (index >= game.players.length) return roundResults(game);
  handoff(game, game.players[index], 'guess', () => guessScreen(game, index));
}

function guessScreen(game: Game, index: number) {
  const round = currentRound(game);
  const drawing = round.drawings[round.assignment[index]]!;
  const options = buildOptions(drawing.phraseId);
  const timer = timerBadge();
  let answered = false;

  const answer = (chosen: number | null, reported = false) => {
    if (answered) return;
    answered = true;
    clock.stop();
    const guess = submitGuess(game, index, options, chosen, clock.fraction(), reported);
    guessFeedback(game, index, guess);
  };

  show(
    h('main', { class: 'screen screen-guess' },
      topBar(roundLabel(game), quit, timer.el),
      h('h2', { class: 'screen-title' }, t.guessTitle),
      h('div', { class: 'pad-wrap' }, drawingView(drawing.strokes)),
      h('section', { class: 'options' },
        options.map((id) => {
          const p = phraseById(id);
          return h('button', { class: 'option', onclick: () => answer(id) },
            h('span', { class: 'option-text' }, p.text),
            h('span', { class: 'option-ref' }, p.ref),
          );
        }),
      ),
      h('button', {
        class: 'link-btn',
        onclick: async () => {
          if (answered) return;
          if (await confirmModal(t.reportConfirm, t.report, t.back)) answer(null, true);
        },
      }, t.report),
    ),
  );
  const clock = countdown(game.settings.guessSeconds, timer.update, () => answer(null));
}

function guessFeedback(game: Game, index: number, guess: Guess) {
  const round = currentRound(game);
  const drawing = round.drawings[round.assignment[index]]!;
  const phrase = phraseById(drawing.phraseId);
  const drawer = game.players[guess.drawerId];
  const title = { correct: t.correct, wrong: t.wrong, timeout: t.timeout, reported: t.reported }[guess.outcome];

  show(
    h('main', { class: `screen screen-feedback outcome-${guess.outcome}` },
      topBar(roundLabel(game), quit),
      h('section', { class: 'panel feedback' },
        h('h2', { class: 'feedback-title' }, title),
        guess.guesserPoints > 0 && h('div', { class: 'points-pop' }, t.points(guess.guesserPoints)),
        h('p', { class: 'muted' }, t.itWas),
        h('p', { class: 'phrase-text' }, phrase.text),
        h('p', { class: 'phrase-ref' }, phrase.ref),
        h('div', { class: 'drawn-by' }, t.drawnBy, ' ', avatar(drawer, 'sm'), ' ', h('strong', null, drawer.name)),
      ),
      h('button', { class: 'btn btn-gold btn-big', onclick: () => guessTurn(game, index + 1) }, t.continue),
    ),
  );
}

const OUTCOME_ICON = { correct: '✔', wrong: '✘', timeout: '⏱', reported: '🚩' } as const;

function roundResults(game: Game) {
  const round = currentRound(game);
  const gained = new Map<number, number>();
  for (const g of round.guesses) {
    if (!g) continue;
    gained.set(g.guesserId, (gained.get(g.guesserId) ?? 0) + g.guesserPoints);
    gained.set(g.drawerId, (gained.get(g.drawerId) ?? 0) + g.drawerPoints);
  }

  const cards = game.players.map((guesser, gi) => {
    const guess = round.guesses[gi]!;
    const drawing = round.drawings[round.assignment[gi]]!;
    const drawer = game.players[drawing.drawerId];
    const phrase = phraseById(drawing.phraseId);
    return h('article', { class: `result-card outcome-${guess.outcome}` },
      drawingView(drawing.strokes, 'drawing-thumb'),
      h('div', { class: 'result-info' },
        h('p', { class: 'result-phrase' }, phrase.text, ' ', h('span', { class: 'phrase-ref' }, phrase.ref)),
        h('p', { class: 'result-who' }, avatar(drawer, 'sm'), ` ${drawer.name} ${t.drew}`),
        h('p', { class: 'result-who' }, avatar(guesser, 'sm'), ` ${guesser.name} ${t.guessedBy} `,
          h('span', { class: 'outcome-icon' }, OUTCOME_ICON[guess.outcome])),
      ),
    );
  });

  const last = isLastRound(game);
  show(
    h('main', { class: 'screen screen-results' },
      topBar(roundLabel(game), quit),
      h('h2', { class: 'screen-title' }, t.roundResults),
      h('section', { class: 'results-grid' }, cards),
      scoreboard(game, gained),
      h('button', {
        class: 'btn btn-gold btn-big',
        onclick: () => (last ? finalScreen(game) : beginRound(game)),
      }, last ? t.seeWinners : t.nextRound),
    ),
  );
}

function scoreboard(game: Game, gained?: Map<number, number>) {
  return h('section', { class: 'panel scoreboard' },
    h('h3', { class: 'panel-title' }, t.scoreboard),
    ranking(game).map((p, i) =>
      h('div', { class: 'score-row' },
        h('span', { class: 'score-pos' }, String(i + 1)),
        avatar(p, 'sm'),
        h('span', { class: 'score-name' }, p.name),
        gained && (gained.get(p.id) ?? 0) > 0 && h('span', { class: 'score-gain' }, t.points(gained.get(p.id)!)),
        h('span', { class: 'score-total' }, `${p.score} ${t.pts}`),
      ),
    ),
  );
}

function finalScreen(game: Game) {
  const top = ranking(game).slice(0, 3);
  const order = [1, 0, 2].filter((i) => i < top.length);
  show(
    h('main', { class: 'screen screen-final' },
      h('h2', { class: 'screen-title big' }, t.finalTitle),
      h('section', { class: 'podium' },
        order.map((i) =>
          h('div', { class: `podium-step place-${i + 1}` },
            i === 0 && h('div', { class: 'crown' }, '👑'),
            avatar(top[i], 'lg'),
            h('div', { class: 'podium-name' }, top[i].name),
            h('div', { class: 'podium-score' }, `${top[i].score} ${t.pts}`),
            h('div', { class: 'podium-block' }, String(i + 1)),
          ),
        ),
      ),
      scoreboard(game),
      h('div', { class: 'row' },
        h('button', { class: 'btn btn-ghost', onclick: () => titleScreen() }, t.menu),
        h('button', {
          class: 'btn btn-gold',
          onclick: () => startLocalGame(game.players.map((p) => p.name), game.settings),
        }, t.playAgain),
      ),
    ),
  );
}
