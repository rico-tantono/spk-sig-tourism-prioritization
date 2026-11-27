(() => {
  const root = document.documentElement;
  root.classList.add('js');

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Staggered entrance for landing elements
  const items = ['.eyebrow', '.title', '.subtitle', '.description', '.cta', '.meta'];
  items.forEach((sel, i) => {
    const el = document.querySelector(`#landing-view ${sel}`);
    if (!el) return;
    el.classList.add('reveal');
    el.style.setProperty('--delay', (0.12 + i * 0.1 + (i >= 4 ? 0.12 : 0)).toFixed(2) + 's');
  });

  // Topographic contours SVG generation
  const NS = 'http://www.w3.org/2000/svg';
  const group = document.getElementById('contours');
  if (group) {
    const smooth = (pts) => {
      const n = pts.length;
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 0; i < n; i++) {
        const p0 = pts[(i - 1 + n) % n];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % n];
        const p3 = pts[(i + 2) % n];
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
      }
      return d + 'Z';
    };

    const peak = ({ cx, cy, levels, step, base, phase, lean, hl }) => {
      for (let i = 0; i < levels; i++) {
        const r = base + i * step;
        const k = i / levels;
        const pts = [];
        for (let a = 0; a < 44; a++) {
          const t = (a / 44) * Math.PI * 2;
          const wob = 1
            + 0.16 * Math.sin(2 * t + phase[0] + k * 1.4)
            + 0.10 * Math.sin(3 * t + phase[1] - k * 2.1)
            + 0.05 * Math.sin(5 * t + phase[2] + k * 3.0);
          const rr = r * wob;
          pts.push([
            cx + Math.cos(t) * rr * 1.12 - i * lean[0],
            cy + Math.sin(t) * rr * 0.9 - i * lean[1]
          ]);
        }
        const path = document.createElementNS(NS, 'path');
        path.setAttribute('d', smooth(pts));
        if (hl.includes(i)) path.setAttribute('class', 'hl');
        else if (i % 5 === 0) path.setAttribute('class', 'major');
        group.appendChild(path);
      }
    };

    peak({ cx: 402, cy: 338, levels: 17, step: 21, base: 14, phase: [0.4, 1.7, 2.9], lean: [-1.2, -0.6], hl: [4, 11] });
    peak({ cx: 560, cy: 500, levels: 9, step: 20, base: 10, phase: [2.2, 0.3, 1.1], lean: [0.8, -0.8], hl: [6] });
    peak({ cx: 260, cy: 540, levels: 7, step: 19, base: 8, phase: [1.1, 2.5, 0.2], lean: [-0.5, 0.9], hl: [] });
  }

  // Pointer parallax
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    const visual = document.getElementById('visual');
    if (visual) {
      window.addEventListener('pointermove', (e) => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        visual.style.setProperty('--px', x.toFixed(3));
        visual.style.setProperty('--py', y.toFixed(3));
      }, { passive: true });
    }
  }
})();
