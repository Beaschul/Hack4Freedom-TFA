// Heart confetti — sprites pre-rendered once (drawing emoji text every frame
// is slow), motion delta-timed so speed is consistent regardless of frame rate.
// Ported from the original boilerplate.

const SPRITES = ["💖", "💕", "✨", "🌸", "⚡"].map((emoji) => {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const x = c.getContext("2d")!;
  x.font = "48px serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(emoji, 32, 34);
  return c;
});

export function confetti(): void {
  const canvas = document.getElementById("confetti") as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext("2d")!;
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  const bits = Array.from({ length: 90 }, () => ({
    x: Math.random() * canvas.width,
    y: -40 - Math.random() * canvas.height * 0.3,
    size: 18 + Math.random() * 18,
    vy: 320 + Math.random() * 380,
    vx: -60 + Math.random() * 120,
    rot: Math.random() * Math.PI,
    vr: -2 + Math.random() * 4,
    sprite: SPRITES[(Math.random() * SPRITES.length) | 0],
  }));
  let last = performance.now();
  (function tick(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let anyVisible = false;
    for (const b of bits) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.vr * dt;
      if (b.y - b.size < canvas.height) anyVisible = true;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.drawImage(b.sprite, -b.size / 2, -b.size / 2, b.size, b.size);
      ctx.restore();
    }
    if (anyVisible) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  })(last);
}
