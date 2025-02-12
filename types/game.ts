export interface GameScore {
  id: string;
  username: string;
  score: number;
  time: string;
  gameType: '2048';
}

export interface Game2048State {
  board: number[][];
  score: number;
  bestScore: number;
  gameOver: boolean;
  won: boolean;
}

export interface SokobanScore {
    username: string;
    level: string;
    steps: number;
    time: number;
} 