/**
 * mitul.net — Unified Interactive Network Topology Background
 * Renders the crisp architectural node-and-packet mesh across EVERY page,
 * automatically adapting to Dark & Light themes and respecting reduced motion.
 */
(function () {
  function initNetworkBackground() {
    let canvas = document.getElementById('network-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'network-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(canvas, document.body.firstChild);
    }

    canvas.className = 'site-network-canvas';
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let nodes = [];
    let packets = [];
    let width = 0;
    let height = 0;
    let rafId = null;
    let resizeTimer = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
      if (prefersReducedMotion) drawFrame(false);
    }

    function createNodes() {
      nodes = [];
      packets = [];
      const area = width * height;
      const count = Math.max(20, Math.min(44, Math.floor(area / 32000)));
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.36,
          vy: (Math.random() - 0.5) * 0.36,
          radius: Math.random() * 1.6 + 1.4,
          isGateway: i % 5 === 0
        });
      }
    }

    function drawFrame(animate) {
      ctx.clearRect(0, 0, width, height);

      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const lineRGB = isLight ? '2, 132, 199' : '56, 189, 248';
      const lineAlpha = isLight ? 0.16 : 0.16;
      const nodeColor = isLight ? 'rgba(15, 23, 42, 0.28)' : 'rgba(56, 189, 248, 0.48)';
      const nodeHalo = isLight ? 'rgba(2, 132, 199, 0.12)' : 'rgba(56, 189, 248, 0.14)';
      const gwColor = isLight ? 'rgba(2, 132, 199, 0.65)' : 'rgba(186, 230, 253, 0.72)';
      const pktColor = isLight ? '#0284c7' : '#38bdf8';
      const maxDist = width < 640 ? 130 : 170;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (animate) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${(1 - dist / maxDist) * lineAlpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            if (animate && Math.random() < 0.0006 && packets.length < 16) {
              packets.push({
                from: n,
                to: m,
                progress: 0,
                speed: 0.01 + Math.random() * 0.011
              });
            }
          }
        }

        if (n.isGateway) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, 5.2, 0, Math.PI * 2);
          ctx.fillStyle = nodeHalo;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.isGateway ? 2.6 : n.radius, 0, Math.PI * 2);
        ctx.fillStyle = n.isGateway ? gwColor : nodeColor;
        ctx.fill();
      }

      if (animate) {
        for (let k = packets.length - 1; k >= 0; k--) {
          const p = packets[k];
          p.progress += p.speed;
          if (p.progress >= 1) {
            packets.splice(k, 1);
            continue;
          }
          const px = p.from.x + (p.to.x - p.from.x) * p.progress;
          const py = p.from.y + (p.to.y - p.from.y) * p.progress;

          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = pktColor;
          ctx.fill();
        }
      }
    }

    function loop() {
      drawFrame(true);
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    });

    window.addEventListener('mitul-theme-change', () => {
      if (prefersReducedMotion) drawFrame(false);
    });

    document.addEventListener('visibilitychange', () => {
      if (prefersReducedMotion) return;
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (!rafId) {
        loop();
      }
    });

    resize();
    if (!prefersReducedMotion) {
      loop();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNetworkBackground);
  } else {
    initNetworkBackground();
  }
})();
