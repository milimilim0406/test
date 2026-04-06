export interface Vector2 {
  x: number;
  y: number;
}

export interface GameObject {
  position: Vector2;
  width: number;
  height: number;
}

export type GameState = 'idle' | 'playing' | 'paused' | 'gameover';
