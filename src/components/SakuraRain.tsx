import React, { useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

export const SakuraRain = React.memo(() => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const petals: Petal[] = [];
    const maxPetals = 25; // Balanced for cozy, non-cluttered visuals

    const createPetal = (isInitial = false): Petal => {
      return {
        x: Math.random() * width,
        y: isInitial ? Math.random() * height : -20,
        size: Math.random() * 8 + 6,
        speedX: Math.random() * 1.5 - 0.5 + 0.5, // Drift slightly to the right
        speedY: Math.random() * 1.2 + 0.8,       // Gentle fall speed
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() * 0.02 - 0.01) * 1.5,
        opacity: Math.random() * 0.4 + 0.4,
      };
    };

    // Populate initial petals
    for (let i = 0; i < maxPetals; i++) {
      petals.push(createPetal(true));
    }

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    const drawPetalShape = (c: CanvasRenderingContext2D, petal: Petal) => {
      c.save();
      c.translate(petal.x, petal.y);
      c.rotate(petal.rotation);
      
      // Fast soft sakura petal drawing
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-petal.size / 2, -petal.size / 2, -petal.size, petal.size / 3, 0, petal.size);
      c.bezierCurveTo(petal.size, petal.size / 3, petal.size / 2, -petal.size / 2, 0, 0);
      
      c.fillStyle = `rgba(255, 183, 197, ${petal.opacity})`;
      c.fill();
      c.restore();
    };

    const update = () => {
      ctx.clearRect(0, 0, width, height);

      // Render and update petals
      for (let i = 0; i < petals.length; i++) {
        const petal = petals[i];
        
        // Gentle horizontal oscillation
        petal.x += petal.speedX + Math.sin(petal.y / 30) * 0.3;
        petal.y += petal.speedY;
        petal.rotation += petal.rotationSpeed;

        // Reset if offscreen
        if (petal.y > height + 20 || petal.x > width + 20 || petal.x < -20) {
          petals[i] = createPetal(false);
        }

        drawPetalShape(ctx, petal);
      }

      animationFrameId = requestAnimationFrame(update);
    };

    update();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="sakura-rain-canvas"
      className="absolute inset-0 pointer-events-none z-10"
    />
  );
});
