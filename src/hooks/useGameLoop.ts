import { useEffect, useRef, useCallback } from 'react';

export function useGameLoop(
  update: (deltaTime: number) => void,
  render: (ctx: CanvasRenderingContext2D) => void,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  running: boolean
) {
  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const loop = useCallback(
    (timestamp: number) => {
      const deltaTime = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!ctx) return;

      update(deltaTime);
      ctx.clearRect(0, 0, canvas!.width, canvas!.height);
      render(ctx);

      animFrameRef.current = requestAnimationFrame(loop);
    },
    [update, render, canvasRef]
  );

  useEffect(() => {
    if (!running) {
      cancelAnimationFrame(animFrameRef.current);
      return;
    }

    lastTimeRef.current = performance.now();
    animFrameRef.current = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animFrameRef.current);
  }, [running, loop]);
}
