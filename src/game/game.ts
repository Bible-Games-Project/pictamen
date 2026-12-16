import { PHRASES, type Phrase } from '../data/phrases.es';
import { derangement, pick, shuffle } from './random';
import type { Drawing, Game, Guess, Player, Round, Settings, Stroke } from './types';

export const PLAYER_COLORS = [
  '#ffc43d', '#5ef0ff', '#ff7ab8', '#8dff7a', '#ff9f43',
  '#b98cff', '#ff6b6b', '#4dd4a6', '#ffe66d', '#7aa8ff',
];

export const SCORING = {
  correctGuess: 100,
  maxSpeedBonus: 50,
  drawerPerCorrect: 100,
};

export const phraseById = (id: number): Phrase => PHRASES[id];

export function createGame(names: string[], settings: Settings): Game {
  const players: Player[] = names.map((name, id) => ({
    id,
    name,
    color: PLAYER_COLORS[id % PLAYER_COLORS.length],
    score: 0,
  }));
  return { players, settings, rounds: [], usedPhraseIds: new Set() };
}

/** Deals a fresh phrase to each player for a new round. */
export function startRound(game: Game): { round: Round; phraseIds: number[] } {
  const n = game.players.length;
  let pool = PHRASES.filter((p) => !game.usedPhraseIds.has(p.id));
  if (pool.length < n) {
    game.usedPhraseIds.clear();
    pool = PHRASES.slice();
  }
  const phraseIds = shuffle(pool).slice(0, n).map((p) => p.id);
  phraseIds.forEach((id) => game.usedPhraseIds.add(id));
  const round: Round = {
    drawings: Array(n).fill(null),
    assignment: derangement(n, game.rounds.map((r) => r.assignment)),
    guesses: Array(n).fill(null),
  };
  game.rounds.push(round);
  return { round, phraseIds };
}

export function currentRound(game: Game): Round {
  return game.rounds[game.rounds.length - 1];
}

export function submitDrawing(game: Game, playerIndex: number, phraseId: number, strokes: Stroke[]) {
  const drawing: Drawing = { drawerId: game.players[playerIndex].id, phraseId, strokes };
  currentRound(game).drawings[playerIndex] = drawing;
}

/**
 * The correct phrase plus two distractors: one with the same theme (so the
 * drawing has to be read with care) and one from any other theme.
 */
export function buildOptions(correctId: number): number[] {
  const correct = phraseById(correctId);
  const others = PHRASES.filter((p) => p.id !== correctId);
  const sameTag = others.filter((p) => p.tag === correct.tag);
  const first = sameTag.length > 0 ? pick(sameTag) : pick(others);
  const rest = others.filter((p) => p.id !== first.id && p.tag !== correct.tag);
  const second = pick(rest.length > 0 ? rest : others.filter((p) => p.id !== first.id));
  return shuffle([correctId, first.id, second.id]);
}

/**
 * Records a guess and awards points.
 * `chosenPhraseId` null with `reported` false means time ran out.
 * Reporting a drawing (letters, numbers, written words) forfeits the guesser's own
 * points for that drawing and gives the drawer nothing, so it is never free to report.
 */
export function submitGuess(
  game: Game,
  guesserIndex: number,
  options: number[],
  chosenPhraseId: number | null,
  remainingFraction: number,
  reported = false,
): Guess {
  const round = currentRound(game);
  const drawerIndex = round.assignment[guesserIndex];
  const drawing = round.drawings[drawerIndex];
  const correctId = drawing?.phraseId ?? -1;
  const guesser = game.players[guesserIndex];
  const drawer = game.players[drawerIndex];

  let outcome: Guess['outcome'];
  if (reported) outcome = 'reported';
  else if (chosenPhraseId === null) outcome = 'timeout';
  else outcome = chosenPhraseId === correctId ? 'correct' : 'wrong';

  let guesserPoints = 0;
  let drawerPoints = 0;
  if (outcome === 'correct') {
    const bonus = Math.round(SCORING.maxSpeedBonus * Math.max(0, Math.min(1, remainingFraction)));
    guesserPoints = SCORING.correctGuess + bonus;
    drawerPoints = SCORING.drawerPerCorrect;
  }
  guesser.score += guesserPoints;
  drawer.score += drawerPoints;

  const guess: Guess = {
    guesserId: guesser.id,
    drawerId: drawer.id,
    options,
    chosenPhraseId,
    outcome,
    guesserPoints,
    drawerPoints,
  };
  round.guesses[guesserIndex] = guess;
  return guess;
}

export function isLastRound(game: Game): boolean {
  return game.rounds.length >= game.settings.rounds;
}

export function ranking(game: Game): Player[] {
  return game.players.slice().sort((a, b) => b.score - a.score);
}
