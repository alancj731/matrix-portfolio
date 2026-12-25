import { useEffect, useRef } from 'react';

import { usePill } from '@/components/PillProvider';

import styles from '@/styles/Rain.module.css';

const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ012345789Z:=*+<>';
const LEVELS = 10;
const PAD = 0.6;

interface Drop {
  col: number;
  row: number;
  speed: number;
  wait: number;
}

/** Every glyph at every brightness, drawn once so a frame is only image copies. */
function buildAtlas(cell: number, scale: number) {
  const tile = Math.ceil(cell * (1 + PAD * 2) * scale);
  const atlas = document.createElement('canvas');
  atlas.width = tile * GLYPHS.length;
  atlas.height = tile * LEVELS;
  const ctx = atlas.getContext('2d');
  if (!ctx) return null;

  ctx.font = `700 ${cell * scale}px "Noto Sans Mono CJK JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", "MS Gothic", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let level = 0; level < LEVELS; level++) {
    const t = level / (LEVELS - 1);
    const isHead = level === LEVELS - 1;
    ctx.fillStyle = isHead
      ? '#b9dfb9'
      : `rgb(${Math.round(t * t * 60)}, ${Math.round(38 + t * 142)}, ${Math.round(8 + t * 62)})`;
    ctx.shadowColor = '#149a30';
    ctx.shadowBlur = t > 0.55 ? cell * scale * 0.55 * t : 0;
    for (let i = 0; i < GLYPHS.length; i++) {
      ctx.save();
      ctx.translate((i + 0.5) * tile, (level + 0.5) * tile);
      ctx.scale(-1, 1);
      ctx.fillText(GLYPHS[i], 0, 0);
      ctx.restore();
    }
  }
  return { atlas, tile };
}

function startRain(canvas: HTMLCanvasElement, strong: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const frameTime = 1000 / (strong ? 26 : 14);

  let cols = 0;
  let rows = 0;
  let cell = 12;
  let scale = 1;
  let sheet: ReturnType<typeof buildAtlas> = null;
  let light = new Float32Array(0);
  let glyph = new Uint8Array(0);
  let drops: Drop[] = [];

  const anyGlyph = () => Math.floor(Math.random() * GLYPHS.length);
  const newDrop = (): Drop => ({
    col: Math.floor(Math.random() * cols),
    row: -1,
    speed: 7 + Math.random() * (strong ? 22 : 14),
    wait: Math.random() * (strong ? 3 : 7),
  });

  const step = (dt: number) => {
    const fade = Math.exp(-dt * (strong ? 1.5 : 1.9));
    for (let i = 0; i < light.length; i++) light[i] *= fade;

    for (let n = 0; n < drops.length; n++) {
      const drop = drops[n];
      if (drop.wait > 0) {
        drop.wait -= dt;
        continue;
      }
      const from = Math.floor(drop.row);
      drop.row += drop.speed * dt;
      const to = Math.min(Math.floor(drop.row), rows - 1);
      for (let row = from + 1; row <= to; row++) {
        const i = row * cols + drop.col;
        light[i] = 1;
        glyph[i] = anyGlyph();
      }
      if (drop.row > rows) drops[n] = newDrop();
    }
    for (let n = 0; n < light.length * 0.012; n++) {
      glyph[Math.floor(Math.random() * glyph.length)] = anyGlyph();
    }
  };

  const draw = () => {
    if (!sheet) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const size = sheet.tile;
    const inset = cell * PAD * scale;
    for (let i = 0; i < light.length; i++) {
      if (light[i] < 0.07) continue;
      const isHead = light[i] > 0.93;
      const level = isHead
        ? LEVELS - 1
        : Math.min(LEVELS - 2, Math.floor(light[i] * (LEVELS - 1)));
      ctx.drawImage(
        sheet.atlas,
        glyph[i] * size,
        level * size,
        size,
        size,
        (i % cols) * cell * scale - inset,
        Math.floor(i / cols) * cell * scale - inset,
        size,
        size
      );
    }
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (width === 0 || height === 0) return;
    const isFirst = cols === 0;
    scale = Math.min(window.devicePixelRatio || 1, 2);
    const pixels = [Math.round(width * scale), Math.round(height * scale)];
    if (!isFirst && canvas.width === pixels[0] && canvas.height === pixels[1]) {
      return;
    }
    [canvas.width, canvas.height] = pixels;
    cell = strong ? 14 : 16;
    cols = Math.ceil(width / cell);
    rows = Math.ceil(height / cell);
    sheet = buildAtlas(cell, scale);
    light = new Float32Array(cols * rows);
    glyph = Uint8Array.from({ length: cols * rows }, anyGlyph);
    drops = Array.from({ length: Math.ceil(cols * (strong ? 1.3 : 1)) }, newDrop);
    // After a resize, pick up mid-storm rather than starting from a blank sky.
    if (!isFirst) for (let n = 0; n < 60; n++) step(0.08);
    draw();
  };

  let onScreen = true;
  let last = performance.now();
  let frame = 0;
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    if (!onScreen || now - last < frameTime) return;
    step(Math.min((now - last) / 1000, 0.1));
    last = now;
    draw();
  };

  const resizer = new ResizeObserver(resize);
  resizer.observe(canvas);
  const watcher = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  });
  watcher.observe(canvas);
  resize();
  frame = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(frame);
    resizer.disconnect();
    watcher.disconnect();
  };
}

interface RainProps {
  /** Full rain for Home. Otherwise it stays faint behind the page's text. */
  strong?: boolean;
}

const Rain = ({ strong = false }: RainProps) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { pill } = usePill();

  useEffect(() => {
    if (pill !== 'red' || !canvas.current) return;
    return startRain(canvas.current, strong);
  }, [pill, strong]);

  if (pill !== 'red') return null;
  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className={strong ? styles.full : styles.faint}
    />
  );
};

export default Rain;
