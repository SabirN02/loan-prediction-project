/**
 * bg-animation.js  — Cursor-reactive animated background
 *
 * Layers (all react to mouse):
 *  1. Deep black base
 *  2. Cursor spotlight glow  — soft gold light follows cursor
 *  3. Aurora blobs           — drift toward cursor slowly
 *  4. Subtle gold grid       — warps near cursor
 *  5. Particle network       — nodes flee/attract cursor, lines stretch to it
 *  6. Shooting stars         — aim toward cursor position
 *  7. Ripple waves           — emit on mouse click
 *  8. Floating orbs          — orbit around cursor loosely
 */
(function () {
    const canvas = document.getElementById('bgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W, H;
    const mouse  = { x: -999, y: -999, px: -999, py: -999 };  // current + previous
    const target = { x: -999, y: -999 };                        // smooth follow target
    let   isMoving = false, moveTimer = null;

    // ── Resize ──────────────────────────────────────────────────
    function resize() {
        W = canvas.width  = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    // ── 1. Cursor spotlight ──────────────────────────────────────
    function drawSpotlight() {
        if (mouse.x < 0) return;
        const r = 280;
        const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, r);
        g.addColorStop(0,    'rgba(212,175,55,0.10)');
        g.addColorStop(0.35, 'rgba(212,175,55,0.04)');
        g.addColorStop(1,    'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, r, 0, Math.PI * 2);
        ctx.fill();

        // tight inner glow
        const g2 = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 60);
        g2.addColorStop(0,   'rgba(255,240,180,0.12)');
        g2.addColorStop(1,   'transparent');
        ctx.fillStyle = g2;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 60, 0, Math.PI * 2);
        ctx.fill();
    }

    // ── 2. Aurora blobs ──────────────────────────────────────────
    const BLOBS = Array.from({ length: 6 }, (_, i) => ({
        x:     Math.random() * 1,
        y:     Math.random() * 1,
        tx:    Math.random() * 1,   // target x (follows mouse loosely)
        ty:    Math.random() * 1,
        r:     0.22 + Math.random() * 0.18,
        hue:   i * 60,
        speed: 0.0008 + Math.random() * 0.0006,
        angle: Math.random() * Math.PI * 2,
        drift: (Math.random() - 0.5) * 0.002,
    }));

    function drawAurora(t) {
        const mx = mouse.x / W || 0.5;
        const my = mouse.y / H || 0.5;

        BLOBS.forEach((b, i) => {
            // Blobs drift toward mouse with varying lag
            const lag = 0.0008 + i * 0.0003;
            b.x += (mx - b.x) * lag + Math.cos(b.angle) * 0.0003;
            b.y += (my - b.y) * lag + Math.sin(b.angle) * 0.0003;
            b.angle += b.drift;
            b.hue = (b.hue + 0.05) % 360;

            const gx = b.x * W, gy = b.y * H;
            const gr = b.r * Math.max(W, H);
            const hue = 28 + Math.sin(t * 0.0004 + i) * 22;
            const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
            grad.addColorStop(0,   `hsla(${hue}, 85%, 38%, 0.14)`);
            grad.addColorStop(0.5, `hsla(${hue + 15}, 65%, 22%, 0.06)`);
            grad.addColorStop(1,   'transparent');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(gx, gy, gr, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // ── 3. Grid (warps near cursor) ──────────────────────────────
    function drawGrid() {
        const step = 80;
        const warpR = 160;
        ctx.lineWidth = 0.5;

        for (let x = 0; x <= W; x += step) {
            ctx.beginPath();
            for (let y = 0; y <= H; y += 4) {
                const dx = x - mouse.x, dy = y - mouse.y;
                const d  = Math.sqrt(dx * dx + dy * dy);
                let wx = x;
                if (d < warpR && mouse.x > 0) {
                    const force = (1 - d / warpR) * 18;
                    wx += (dx / d) * force * -1;
                }
                y === 0 ? ctx.moveTo(wx, y) : ctx.lineTo(wx, y);
            }
            ctx.strokeStyle = 'rgba(212,175,55,0.03)';
            ctx.stroke();
        }

        for (let y = 0; y <= H; y += step) {
            ctx.beginPath();
            for (let x = 0; x <= W; x += 4) {
                const dx = x - mouse.x, dy = y - mouse.y;
                const d  = Math.sqrt(dx * dx + dy * dy);
                let wy = y;
                if (d < warpR && mouse.x > 0) {
                    const force = (1 - d / warpR) * 18;
                    wy += (dy / d) * force * -1;
                }
                x === 0 ? ctx.moveTo(x, wy) : ctx.lineTo(x, wy);
            }
            ctx.strokeStyle = 'rgba(212,175,55,0.03)';
            ctx.stroke();
        }
    }

    // ── 4. Particles ─────────────────────────────────────────────
    let nodes = [];
    function initNodes() {
        nodes = [];
        const count = Math.floor((W * H) / 8500);
        for (let i = 0; i < count; i++) {
            nodes.push({
                x:      Math.random() * W,
                y:      Math.random() * H,
                ox:     0, oy: 0,          // original velocity
                vx:     (Math.random() - 0.5) * 0.5,
                vy:     (Math.random() - 0.5) * 0.5,
                r:      Math.random() * 2 + 0.6,
                gold:   Math.random() > 0.55,
                pulse:  Math.random() * Math.PI * 2,
                mass:   0.5 + Math.random() * 1.5,
            });
        }
    }

    function drawNodes() {
        const REPEL_R  = 130;   // repel radius
        const ATTRACT_R = 220;  // attract radius (outer ring)

        for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            n.pulse += 0.025;

            // ── Mouse force ──
            if (mouse.x > 0) {
                const dx = n.x - mouse.x;
                const dy = n.y - mouse.y;
                const d  = Math.sqrt(dx * dx + dy * dy);

                if (d < REPEL_R && d > 0) {
                    // Repel — push away
                    const force = (1 - d / REPEL_R) * 2.5 / n.mass;
                    n.vx += (dx / d) * force;
                    n.vy += (dy / d) * force;
                } else if (d < ATTRACT_R && d > REPEL_R) {
                    // Attract — pull toward cursor gently
                    const force = (1 - d / ATTRACT_R) * 0.4 / n.mass;
                    n.vx -= (dx / d) * force;
                    n.vy -= (dy / d) * force;
                }
            }

            // Damping
            n.vx *= 0.96;
            n.vy *= 0.96;

            // Speed cap
            const spd = Math.sqrt(n.vx * n.vx + n.vy * n.vy);
            if (spd > 4) { n.vx = (n.vx / spd) * 4; n.vy = (n.vy / spd) * 4; }

            n.x += n.vx; n.y += n.vy;
            if (n.x < 0 || n.x > W) { n.vx *= -1; n.x = Math.max(0, Math.min(W, n.x)); }
            if (n.y < 0 || n.y > H) { n.vy *= -1; n.y = Math.max(0, Math.min(H, n.y)); }

            // ── Connections between nodes ──
            for (let j = i + 1; j < nodes.length; j++) {
                const m  = nodes[j];
                const dx = n.x - m.x, dy = n.y - m.y;
                const d  = Math.sqrt(dx * dx + dy * dy);
                if (d < 130) {
                    ctx.beginPath();
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(m.x, m.y);
                    ctx.strokeStyle = `rgba(212,175,55,${(1 - d / 130) * 0.3})`;
                    ctx.lineWidth = 0.7;
                    ctx.stroke();
                }
            }

            // ── Connection to cursor ──
            if (mouse.x > 0) {
                const dx = n.x - mouse.x, dy = n.y - mouse.y;
                const d  = Math.sqrt(dx * dx + dy * dy);
                if (d < 180) {
                    const alpha = (1 - d / 180) * 0.7;
                    ctx.beginPath();
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(212,175,55,${alpha})`;
                    ctx.lineWidth = alpha * 1.5;
                    ctx.stroke();
                }
            }

            // ── Draw node ──
            const glow = n.r + Math.sin(n.pulse) * 1.4;
            if (n.gold) {
                const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, glow * 5);
                g.addColorStop(0, 'rgba(212,175,55,0.85)');
                g.addColorStop(1, 'transparent');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(n.x, n.y, glow * 5, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.gold ? glow : n.r, 0, Math.PI * 2);
            ctx.fillStyle = n.gold ? 'rgba(212,175,55,0.95)' : 'rgba(255,255,255,0.35)';
            ctx.fill();
        }
    }

    // ── 5. Shooting stars (aim toward cursor) ────────────────────
    let stars = [];
    function spawnStar() {
        if (stars.length > 5) return;
        // Start from a random edge
        const edge  = Math.floor(Math.random() * 4);
        let sx, sy;
        if (edge === 0) { sx = Math.random() * W; sy = 0; }
        else if (edge === 1) { sx = W; sy = Math.random() * H; }
        else if (edge === 2) { sx = Math.random() * W; sy = H; }
        else { sx = 0; sy = Math.random() * H; }

        // Aim toward cursor (or random point if cursor not on screen)
        const tx  = mouse.x > 0 ? mouse.x : Math.random() * W;
        const ty  = mouse.y > 0 ? mouse.y : Math.random() * H;
        const dx  = tx - sx, dy = ty - sy;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const spd = 9 + Math.random() * 8;

        stars.push({
            x: sx, y: sy,
            vx: (dx / len) * spd,
            vy: (dy / len) * spd,
            alpha: 1,
            tail: [],
        });
    }

    function drawStars() {
        stars = stars.filter(s => s.alpha > 0.02);
        stars.forEach(s => {
            s.tail.unshift({ x: s.x, y: s.y });
            if (s.tail.length > 20) s.tail.pop();
            s.x += s.vx; s.y += s.vy;
            s.alpha -= 0.016;

            s.tail.forEach((pt, i) => {
                const a = s.alpha * (1 - i / s.tail.length) * 0.9;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 1.8 * (1 - i / s.tail.length), 0, Math.PI * 2);
                ctx.fillStyle = `rgba(212,175,55,${a})`;
                ctx.fill();
            });

            const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 10);
            g.addColorStop(0, `rgba(255,245,190,${s.alpha})`);
            g.addColorStop(1, 'transparent');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(s.x, s.y, 10, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // ── 6. Click ripples ─────────────────────────────────────────
    let ripples = [];
    function spawnRipple(x, y) {
        for (let i = 0; i < 3; i++) {
            ripples.push({ x, y, r: 0, maxR: 120 + i * 60, alpha: 0.7, speed: 3 + i * 1.5 });
        }
    }

    function drawRipples() {
        ripples = ripples.filter(r => r.alpha > 0.01);
        ripples.forEach(r => {
            r.r     += r.speed;
            r.alpha -= 0.012;
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(212,175,55,${r.alpha})`;
            ctx.lineWidth   = 1.5;
            ctx.stroke();
        });
    }

    // ── 7. Floating orbs (orbit cursor) ─────────────────────────
    const ORBS = Array.from({ length: 7 }, (_, i) => ({
        angle:  (i / 7) * Math.PI * 2,
        dist:   180 + Math.random() * 200,
        r:      20 + Math.random() * 35,
        speed:  (0.003 + Math.random() * 0.003) * (Math.random() > 0.5 ? 1 : -1),
        alpha:  0.05 + Math.random() * 0.07,
        cx:     Math.random() * 1,   // fallback centre when no cursor
        cy:     Math.random() * 1,
    }));

    function drawOrbs() {
        const cx = mouse.x > 0 ? mouse.x : W * 0.5;
        const cy = mouse.y > 0 ? mouse.y : H * 0.5;

        ORBS.forEach(o => {
            o.angle += o.speed;
            const ox = cx + Math.cos(o.angle) * o.dist;
            const oy = cy + Math.sin(o.angle) * o.dist;

            const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, o.r);
            g.addColorStop(0,   `rgba(212,175,55,${o.alpha})`);
            g.addColorStop(0.6, `rgba(180,140,30,${o.alpha * 0.4})`);
            g.addColorStop(1,   'transparent');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(ox, oy, o.r, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // ── 8. Cursor trail ──────────────────────────────────────────
    const trail = [];
    function updateTrail() {
        if (mouse.x > 0) {
            trail.unshift({ x: mouse.x, y: mouse.y, alpha: 0.6 });
        }
        if (trail.length > 25) trail.pop();
        trail.forEach((pt, i) => {
            pt.alpha -= 0.025;
            if (pt.alpha < 0) pt.alpha = 0;
            const r = (1 - i / trail.length) * 5;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(212,175,55,${pt.alpha})`;
            ctx.fill();
        });
    }

    // ── Main loop ────────────────────────────────────────────────
    let lastStar = 0;
    function draw(t) {
        // Base
        ctx.fillStyle = '#060606';
        ctx.fillRect(0, 0, W, H);

        drawAurora(t);
        drawGrid();
        drawSpotlight();
        drawOrbs();
        drawNodes();
        drawStars();
        drawRipples();
        updateTrail();

        if (t - lastStar > 2200) { spawnStar(); lastStar = t; }

        requestAnimationFrame(draw);
    }

    // ── Events ───────────────────────────────────────────────────
    window.addEventListener('mousemove', e => {
        mouse.px = mouse.x;
        mouse.py = mouse.y;
        mouse.x  = e.clientX;
        mouse.y  = e.clientY;
        isMoving = true;
        clearTimeout(moveTimer);
        moveTimer = setTimeout(() => { isMoving = false; }, 100);
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = -999; mouse.y = -999;
    });

    window.addEventListener('click', e => {
        spawnRipple(e.clientX, e.clientY);
        // Burst of stars toward click
        for (let i = 0; i < 2; i++) spawnStar();
    });

    window.addEventListener('resize', () => { resize(); initNodes(); });

    resize();
    initNodes();
    requestAnimationFrame(draw);
})();
