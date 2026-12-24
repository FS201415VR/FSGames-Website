(function () {
    /* ---- settings you can change ---- */
    var DAMAGE_DIST = 350;  // pixels of mouse travel over a letter to fully break it (smaller = faster)
    var MAX_BLOCK = 7;    // biggest pixel size when fully broken (smaller = finer pixels)
    var DISSOLVE = 0.9;  // share of pixels that disappear at full damage (0 to 1)
    var MIN_ALPHA = 0.35; // how faded a fully broken letter gets (0 = invisible)
    var HEAL_RATE = 0.9;  // recovery speed once the cursor leaves (bigger = faster)

    var h1 = document.querySelector(".hero h1");
    if (!h1) return;

    var TEXT = (h1.textContent || "FS Games").trim();
    var CHARS = Array.from(TEXT);
    var N = CHARS.length;

    var canvas = document.createElement("canvas");
    canvas.className = "logo-canvas";
    canvas.setAttribute("aria-hidden", "true");
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var off = document.createElement("canvas");
    var octx = off.getContext("2d", { willReadFrequently: true });

    var dmg = CHARS.map(function () { return 0; });
    var over = CHARS.map(function () { return false; });
    var size, base, cssW, cssH, dpr = 1, xs = [], ws = [];

    function fontFor(px) {
        return '700 ' + px + 'px "Bricolage Grotesque", system-ui, sans-serif';
    }

    /* steady random number for each pixel, so the dots don't flicker */
    function hash(x, y, s) {
        var h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s + 1, 2147483647);
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        h = h ^ (h >>> 16);
        return (h >>> 0) / 4294967295;
    }

    function layout() {
        dpr = window.devicePixelRatio || 1;
        size = Math.max(48, Math.min(112, window.innerWidth * 0.12));
        ctx.font = fontFor(size);
        var spacing = -0.04 * size;
        var margin = size * 0.12;

        xs = [];
        for (var i = 0; i <= N; i++) {
            var w = ctx.measureText(CHARS.slice(0, i).join("")).width;
            xs.push(margin + w + spacing * i);
        }
        ws = [];
        for (var j = 0; j < N; j++) ws.push(xs[j + 1] - xs[j]);

        cssW = Math.ceil(xs[N] + margin);
        cssH = Math.ceil(size);
        base = size * 0.82;

        canvas.width = Math.ceil(cssW * dpr);
        canvas.height = Math.ceil(cssH * dpr);
        canvas.style.width = cssW + "px";
        canvas.style.height = cssH + "px";
    }

    function draw() {
        var color = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#fff";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cssW, cssH);
        ctx.textBaseline = "alphabetic";

        for (var i = 0; i < N; i++) {
            var ch = CHARS[i];
            if (ch === " ") continue;
            var d = dmg[i];

            /* healthy letter: normal smooth text */
            if (d <= 0.02) {
                ctx.globalAlpha = 1;
                ctx.fillStyle = color;
                ctx.font = fontFor(size);
                ctx.fillText(ch, xs[i], base);
                continue;
            }

            /* damaged letter: draw it tiny, drop pixels, then scale up with no smoothing */
            var bx = Math.max(1, Math.round((1 + d * (MAX_BLOCK - 1)) * dpr));
            var pad = size * 0.1;
            var boxX = xs[i] - pad;
            var boxW = ws[i] + pad * 2;
            var sw = Math.max(1, Math.ceil(boxW * dpr / bx));
            var sh = Math.max(1, Math.ceil(cssH * dpr / bx));

            off.width = sw;
            off.height = sh;
            octx.fillStyle = color;
            octx.font = fontFor(size * dpr / bx);
            octx.textBaseline = "alphabetic";
            octx.fillText(ch, (xs[i] - boxX) * dpr / bx, base * dpr / bx);

            var img = octx.getImageData(0, 0, sw, sh);
            var data = img.data;
            var cut = d * DISSOLVE;
            for (var y = 0; y < sh; y++) {
                for (var x = 0; x < sw; x++) {
                    var k = (y * sw + x) * 4 + 3;
                    if (data[k] < 110) { data[k] = 0; continue; }
                    data[k] = hash(x, y, i) < cut ? 0 : 255;
                }
            }
            octx.putImageData(img, 0, 0);

            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.imageSmoothingEnabled = false;
            ctx.globalAlpha = Math.max(MIN_ALPHA, 1 - d * (1 - MIN_ALPHA));
            ctx.drawImage(off, 0, 0, sw, sh, Math.round(boxX * dpr), 0, sw * bx, sh * bx);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
    }

    /* animation: runs only while letters are healing */
    var running = false, prev = 0;
    function frame(t) {
        var dt = prev ? Math.min(0.1, (t - prev) / 1000) : 0;
        prev = t;
        var healing = false;
        for (var i = 0; i < N; i++) {
            if (dmg[i] > 0 && !over[i]) {
                dmg[i] = Math.max(0, dmg[i] - HEAL_RATE * dt);
                if (dmg[i] > 0) healing = true;
            }
        }
        draw();
        if (healing) requestAnimationFrame(frame);
        else { running = false; prev = 0; }
    }
    function start() {
        if (!running) { running = true; prev = 0; requestAnimationFrame(frame); }
    }

    /* mouse / finger */
    var last = null;
    canvas.addEventListener("pointermove", function (e) {
        var r = canvas.getBoundingClientRect();
        var px = e.clientX - r.left, py = e.clientY - r.top;
        var dist = last ? Math.hypot(px - last.x, py - last.y) : 0;
        for (var i = 0; i < N; i++) {
            var inside = CHARS[i] !== " " && px >= xs[i] - 4 && px <= xs[i] + ws[i] + 4;
            over[i] = inside;
            if (inside && dist) dmg[i] = Math.min(1, dmg[i] + dist / DAMAGE_DIST);
        }
        last = { x: px, y: py };
        draw();
        start();
    });
    function leave() {
        last = null;
        for (var i = 0; i < N; i++) over[i] = false;
        start();
    }
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);

    /* resize + theme change */
    var pending = false;
    window.addEventListener("resize", function () {
        if (pending) return;
        pending = true;
        requestAnimationFrame(function () { pending = false; layout(); draw(); });
    });
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    function init() {
        layout();
        h1.parentNode.insertBefore(canvas, h1);
        document.body.classList.add("logo-on");
        draw();
    }
    var ready = (document.fonts && document.fonts.load)
        ? document.fonts.load('700 100px "Bricolage Grotesque"')
        : Promise.resolve();
    ready.catch(function () { }).then(init);
})();