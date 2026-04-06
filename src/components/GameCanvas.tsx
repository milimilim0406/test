import { useRef, useCallback, useState } from 'react';
import { useGameLoop } from '../hooks/useGameLoop';
import { useKeyboard } from '../hooks/useKeyboard';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../game/constants';
import type { GameState } from '../game/types';

interface Player {
  x: number;
  y: number;
  speed: number;
  size: number;
}

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>('idle');
  const { isPressed } = useKeyboard();

  const playerRef = useRef<Player>({
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2,
    speed: 200,
    size: 20,
  });

  const update = useCallback(
    (dt: number) => {
      const player = playerRef.current;
      if (isPressed('ArrowLeft') || isPressed('KeyA')) player.x -= player.speed * dt;
      if (isPressed('ArrowRight') || isPressed('KeyD')) player.x += player.speed * dt;
      if (isPressed('ArrowUp') || isPressed('KeyW')) player.y -= player.speed * dt;
      if (isPressed('ArrowDown') || isPressed('KeyS')) player.y += player.speed * dt;

      player.x = Math.max(player.size, Math.min(CANVAS_WIDTH - player.size, player.x));
      player.y = Math.max(player.size, Math.min(CANVAS_HEIGHT - player.size, player.y));
    },
    [isPressed]
  );

  const render = useCallback((ctx: CanvasRenderingContext2D) => {
    // Background
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Grid
    ctx.strokeStyle = '#16213e';
    ctx.lineWidth = 1;
    for (let x = 0; x < CANVAS_WIDTH; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y < CANVAS_HEIGHT; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    // Player
    const p = playerRef.current;
    ctx.fillStyle = '#e94560';
    ctx.shadowColor = '#e94560';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }, []);

  useGameLoop(update, render, canvasRef, gameState === 'playing');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
      <div style={{ position: 'relative' }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          style={{ border: '2px solid #e94560', display: 'block' }}
        />
        {gameState !== 'playing' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0,0,0,0.7)',
              color: '#fff',
              gap: '16px',
            }}
          >
            <h2 style={{ margin: 0, fontSize: '2rem', color: '#e94560' }}>
              {gameState === 'idle' ? 'React Web Game' : 'Game Over'}
            </h2>
            <p style={{ margin: 0, color: '#aaa' }}>
              {gameState === 'idle' ? 'WASD / Arrow Keys to move' : ''}
            </p>
            <button
              onClick={() => setGameState('playing')}
              style={{
                padding: '10px 28px',
                fontSize: '1rem',
                background: '#e94560',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              {gameState === 'idle' ? 'Start Game' : 'Restart'}
            </button>
          </div>
        )}
      </div>
      {gameState === 'playing' && (
        <button
          onClick={() => setGameState('paused')}
          style={{
            padding: '8px 20px',
            background: 'transparent',
            color: '#aaa',
            border: '1px solid #aaa',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Pause
        </button>
      )}
      {gameState === 'paused' && (
        <button
          onClick={() => setGameState('playing')}
          style={{
            padding: '8px 20px',
            background: '#e94560',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Resume
        </button>
      )}
    </div>
  );
}
