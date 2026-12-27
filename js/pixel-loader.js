(function () {
    // Only run on the first visit
    try {
        if (localStorage.getItem("fsPixelSeen")) return;
        localStorage.setItem("fsPixelSeen", "1");
    } catch (e) { }

    // Skip for people who turn off animations
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const SIZE = 40;               // pixel block size
    const DURATION = 1400;         // animation length in ms
    const FLASH_COLOR = "#8b5cf6"; // color blocks flash before vanishing

    const canvas = document.createElement("canvas");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.cssText =
        "position:fixed;top:0;left:0;width:100%;height:100%;z-index:99999;";
    document.documentElement.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Make a grid of blocks and shuffle it
    const blocks = [];
    for (let x = 0; x < canvas.width; x += SIZE) {
        for (let y = 0; y < canvas.height; y += SIZE) {
            blocks.push([x, y]);
        }
    }
    for (let i = blocks.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
    }

    const flashCount = Math.ceil(blocks.length * 0.08);
    let start = null;
    let cleared = 0;

    function frame(time) {
        if (start === null) start = time;
        const progress = Math.min((time - start) / DURATION, 1);
        const target = Math.floor(progress * blocks.length);

        while (cleared < target) {
            const [x, y] = blocks[cleared++];
            ctx.clearRect(x, y, SIZE, SIZE);
        }

        ctx.fillStyle = FLASH_COLOR;
        blocks.slice(cleared, cleared + flashCount).forEach(([x, y]) => {
            ctx.fillRect(x, y, SIZE, SIZE);
        });

        if (progress < 1) requestAnimationFrame(frame);
        else canvas.remove();
    }

    requestAnimationFrame(frame);
})();