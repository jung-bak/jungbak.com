/*
 * Slow sky: the sky over San José, Costa Rica, right now.
 *
 * The colour comes from the real height of the sun over Costa Rica, worked
 * out from the current time, so every visitor sees the same sky wherever
 * they are: pink at dawn, blue by day, orange at dusk, navy with stars at
 * night. It changes as slowly as the real thing.
 *
 * Preview other times with URL parameters:
 *   ?t=05:40            a time today in Costa Rica
 *   ?t=2026-06-21T18:10 a date and time in Costa Rica
 *   ?demo               a whole day in one minute
 */
(() => {
    'use strict';

    const LAT = 9.9281, LON = -84.0907;          // San José, Costa Rica
    const TZ = 'America/Costa_Rica';             // UTC-6 all year
    const RAD = Math.PI / 180;

    const canvas = document.getElementById('sky');
    const ctx = canvas.getContext('2d');
    const place = document.getElementById('place');
    const themeColor = document.querySelector('meta[name="theme-color"]');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ------------------------------------------------------------ time */

    const params = new URLSearchParams(location.search);
    const demo = params.has('demo');
    const started = Date.now();
    const fixed = parseFixed(params.get('t'));

    function parseFixed(t) {
        if (!t) return null;
        if (/^\d{1,2}:\d{2}$/.test(t)) {
            const today = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
            t = `${today}T${t.padStart(5, '0')}`;
        }
        const d = new Date(`${t}:00-06:00`);
        return isNaN(d) ? null : d;
    }

    function now() {
        if (fixed) return fixed;
        if (demo) return new Date(started + (Date.now() - started) * 1440);
        return new Date();
    }

    const clock = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' });

    /* ------------------------------------------------------------ sun */

    // Sun elevation (degrees) and whether it is morning, for a moment in time.
    function sun(date) {
        const d = date.getTime() / 86400000 + 2440587.5 - 2451545.0;   // days since J2000
        const g = (357.529 + 0.98560028 * d) * RAD;
        const q = 280.459 + 0.98564736 * d;
        const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
        const e = (23.439 - 0.00000036 * d) * RAD;
        const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD;
        const dec = Math.asin(Math.sin(e) * Math.sin(L));
        const gmst = 280.46061837 + 360.98564736629 * d;
        const ha = ((((gmst + LON - ra) % 360) + 540) % 360) - 180;     // -180..180
        const elev = Math.asin(Math.sin(LAT * RAD) * Math.sin(dec) +
                               Math.cos(LAT * RAD) * Math.cos(dec) * Math.cos(ha * RAD)) / RAD;
        return { elev, morning: ha < 0 };
    }

    /* ------------------------------------------------------------ colours */

    // Sky colours (top, middle, horizon) by sun elevation, for morning and
    // evening. Tropical twilight is short, so the stops sit close together.
    const STOPS = [
        { e: -18, am: ['#050a1c', '#0a1330', '#141f45'], pm: ['#050a1c', '#0a1330', '#141f45'] },
        { e: -12, am: ['#0a1433', '#1d2552', '#3a3566'], pm: ['#0a1433', '#1f2452', '#423360'] },
        { e: -6,  am: ['#1b2a5c', '#5a4d85', '#c58aa8'], pm: ['#1b2a5c', '#6a4775', '#d77a6a'] },
        { e: -2,  am: ['#304a86', '#b07fad', '#f6b2bf'], pm: ['#2f4683', '#c4677a', '#f8955a'] },
        { e: 2,   am: ['#4870ad', '#e2a4bb', '#ffd4bd'], pm: ['#3f62a2', '#e9825f', '#ffb04a'] },
        { e: 8,   am: ['#5b8fd0', '#a8c8eb', '#ffe4cc'], pm: ['#4f86ca', '#a5c2e2', '#ffd09a'] },
        { e: 20,  am: ['#3f88dc', '#6fb0ee', '#c4e3fa'], pm: ['#3f86da', '#6eaeec', '#c9e2f5'] },
        { e: 60,  am: ['#1f6fd2', '#4f9fec', '#acd8f9'], pm: ['#1f6fd2', '#4f9fec', '#acd8f9'] },
    ];

    const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    for (const s of STOPS) { s.am = s.am.map(rgb); s.pm = s.pm.map(rgb); }

    function skyColours(elev, morning) {
        const key = morning ? 'am' : 'pm';
        if (elev <= STOPS[0].e) return STOPS[0][key];
        for (let i = 1; i < STOPS.length; i++) {
            const a = STOPS[i - 1], b = STOPS[i];
            if (elev <= b.e) {
                const t = (elev - a.e) / (b.e - a.e);
                return a[key].map((c, k) => c.map((v, j) => v + (b[key][k][j] - v) * t));
            }
        }
        return STOPS[STOPS.length - 1][key];
    }

    const rgba = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;

    /* ------------------------------------------------------------ stars */

    let W, H, dpr, stars = [];

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        const count = Math.round((W * H) / 5500);
        stars = Array.from({ length: count }, () => {
            const y = Math.pow(Math.random(), 1.6) * H;   // more stars higher up
            return {
                x: Math.random() * W,
                y,
                r: Math.random() < 0.08 ? 1.4 : Math.random() * 0.8 + 0.4,
                b: Math.random() * 0.6 + 0.4,
                sp: Math.random() * 0.8 + 0.3,
                ph: Math.random() * Math.PI * 2,
                fade: 1 - (y / H) * 0.75,                   // dimmer near the horizon
            };
        });
    }

    /* ------------------------------------------------------------ draw */

    let lastLabel = '';

    function draw(t) {
        const date = now();
        const { elev, morning } = sun(date);
        const [top, mid, low] = skyColours(elev, morning);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, rgba(top));
        g.addColorStop(0.58, rgba(mid));
        g.addColorStop(1, rgba(low));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // warm glow where the sun is near the horizon: east (left) in the
        // morning, west (right) in the evening
        const glow = Math.max(0, 1 - Math.abs(elev - 1) / 11);
        if (glow > 0) {
            const gx = morning ? W * 0.22 : W * 0.78;
            const gr = Math.max(W, H) * 0.75;
            const tint = morning ? [255, 196, 206] : [255, 160, 84];
            const rg = ctx.createRadialGradient(gx, H * 1.05, 0, gx, H * 1.05, gr);
            rg.addColorStop(0, rgba(tint, 0.5 * glow));
            rg.addColorStop(1, rgba(tint, 0));
            ctx.fillStyle = rg;
            ctx.fillRect(0, 0, W, H);
        }

        // stars come out once the sun is well below the horizon
        const night = Math.min(1, Math.max(0, (-elev - 3) / 9));
        if (night > 0) {
            const time = (t || 0) / 1000;
            ctx.fillStyle = '#fff';
            for (const s of stars) {
                const twinkle = reduceMotion ? 1 : 0.7 + 0.3 * Math.sin(time * s.sp + s.ph);
                ctx.globalAlpha = night * s.b * s.fade * twinkle;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        const label = `San José, Costa Rica · ${clock.format(date)}`;
        if (label !== lastLabel) {
            place.textContent = label;
            themeColor.setAttribute('content', `rgb(${top.map(Math.round).join(',')})`);
            lastLabel = label;
        }

        // Animate smoothly only while stars twinkle (or in demo); otherwise
        // the sky changes so slowly that once a second is plenty.
        if (demo || (night > 0 && !reduceMotion)) requestAnimationFrame(draw);
        else setTimeout(() => requestAnimationFrame(draw), 1000);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(draw);
})();
