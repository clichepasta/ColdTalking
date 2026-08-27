import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

// A button with a small canvas "star field" drifting behind the label and a
// glow that intensifies on hover — a lightweight, canvas-only nod to
// shader-style portal buttons (no WebGL dependency needed for this).
export default function GlowButton({
  to,
  onClick,
  children,
  variant = 'primary',
  className = '',
  disabled = false,
}) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const hoveredRef = useRef(false);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = 0;
    let height = 0;
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const STAR_COUNT = 26;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.2 + 0.3,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      phase: Math.random() * Math.PI * 2,
    }));

    let frameId;
    let t = 0;

    const draw = () => {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      const boost = hoveredRef.current ? 1 : 0;
      const cx = width / 2;
      const cy = height / 2;

      const glow = ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        Math.max(width, height) * (0.55 + boost * 0.15)
      );
      glow.addColorStop(0, `rgba(255, 214, 140, ${0.16 + boost * 0.14})`);
      glow.addColorStop(0.5, `rgba(122, 108, 247, ${0.1 + boost * 0.1})`);
      glow.addColorStop(1, 'rgba(122, 108, 247, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      for (const s of stars) {
        s.x += s.vx * (1 + boost * 1.8);
        s.y += s.vy * (1 + boost * 1.8);
        if (s.x < 0) s.x = width;
        if (s.x > width) s.x = 0;
        if (s.y < 0) s.y = height;
        if (s.y > height) s.y = 0;

        const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r + boost * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * (0.55 + boost * 0.35)})`;
        ctx.fill();
      }

      frameId = requestAnimationFrame(draw);
    };

    draw();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
    };
  }, []);

  const content = (
    <>
      <canvas ref={canvasRef} className="glow-btn-canvas" aria-hidden="true" />
      <span className="glow-btn-label">{children}</span>
    </>
  );

  const handlers = {
    onMouseEnter: () => !disabled && setHovered(true),
    onMouseLeave: () => setHovered(false),
  };
  const classes = `glow-btn glow-btn-${variant} ${disabled ? 'glow-btn-disabled' : ''} ${className}`;

  if (to) {
    return (
      <Link ref={wrapRef} to={to} className={classes} {...handlers}>
        {content}
      </Link>
    );
  }

  return (
    <button ref={wrapRef} type="button" onClick={onClick} disabled={disabled} className={classes} {...handlers}>
      {content}
    </button>
  );
}
