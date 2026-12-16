/** One pen stroke. Points are flat [x0, y0, x1, y1, ...] normalised to 0..1 of the canvas side. */
export interface Stroke {
  color: string;
  /** Line width as a fraction of the canvas side. */
  size: number;
  points: number[];
}

export interface Player {
  id: number;
  name: string;
  color: string;
  score: number;
}

export interface Drawing {
  drawerId: number;
  phraseId: number;
  strokes: Stroke[];
}

export type GuessOutcome = 'correct' | 'wrong' | 'timeout' | 'reported';

export interface Guess {
  guesserId: number;
  drawerId: number;
  /** Phrase ids shown, in display order. */
  options: number[];
  chosenPhraseId: number | null;
  outcome: GuessOutcome;
  guesserPoints: number;
  drawerPoints: number;
}

export interface Round {
  /** drawings[i] belongs to players[i]. */
  drawings: (Drawing | null)[];
  /** assignment[i] = index of the player whose drawing player i must guess. */
  assignment: number[];
  guesses: (Guess | null)[];
}

export interface Settings {
  rounds: number;
  drawSeconds: number;
  guessSeconds: number;
}

export interface Game {
  players: Player[];
  settings: Settings;
  rounds: Round[];
  usedPhraseIds: Set<number>;
}
