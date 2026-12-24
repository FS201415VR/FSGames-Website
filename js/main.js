const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* footer year */
const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

/* settings window (every page) */
const sDlg = $("#settings");
if (sDlg) {
    const openS = $("#openSettings"), closeS = $("#closeSettings");
    if (openS) openS.onclick = () => sDlg.showModal();
    if (closeS) closeS.onclick = () => sDlg.close();
    sDlg.addEventListener("click", e => { if (e.target === sDlg) sDlg.close(); });
}

/* games page only */
const gridWeb = $("#gridWeb"), gridDl = $("#gridDl"), modal = $("#modal");
if (gridWeb && gridDl && modal && typeof GAMES !== "undefined") {
    const frame = $("#mFrame");
    const fullBtn = $("#mFull");

    function makeCard(g) {
        const isDl = g.type === "download";
        const ready = isDl ? g.url : g.embed;
        const asLink = isDl && g.url;
        const el = document.createElement(asLink ? "a" : "button");
        el.className = "game";
        if (asLink) { el.href = g.url; el.target = "_blank"; el.rel = "noopener"; }
        else el.onclick = () => { location.hash = g.id; };

        const thumb = g.image ? `<img src="${esc(g.image)}" alt="">` : `<b>${esc([...g.title][0])}</b>`;
        const tag = !ready ? '<span class="soon">Coming soon</span>' : isDl ? '<span class="tag">Download</span>' : '<span class="tag">Play</span>';
        el.innerHTML = `<div class="thumb" style="--c:${esc(g.color || "#eee")}">${thumb}</div>
      <div class="info"><h3>${esc(g.title)}</h3><p>${esc(g.desc || "")}</p>${tag}</div>`;

        if (!ready) return el;

        const wrap = document.createElement("div");
        wrap.className = "cardwrap";
        wrap.appendChild(el);

        const add = document.createElement("button");
        add.type = "button";
        add.className = "addp";
        const paint = () => {
            const on = window.FSPlayed && window.FSPlayed.has(g.id);
            add.textContent = on ? "✓ Played · remove" : "+ Add to played games";
            add.setAttribute("aria-pressed", on ? "true" : "false");
        };
        add.onclick = () => { if (window.FSPlayed) window.FSPlayed.toggle(g); };
        paint();
        if (window.FSPlayed) window.FSPlayed.onChange(paint);
        wrap.appendChild(add);
        return wrap;
    }

    function fill(grid, countEl, list, emptyText) {
        list.forEach(g => grid.appendChild(makeCard(g)));
        if (countEl) countEl.textContent = list.length ? `(${list.length})` : "";
        if (!list.length) grid.outerHTML = `<p class="empty">${emptyText}</p>`;
    }
    fill(gridWeb, $("#countWeb"), GAMES.filter(g => g.type !== "download"), "No browser games yet.");
    fill(gridDl, $("#countDl"), GAMES.filter(g => g.type === "download"), "No downloads yet.");

    function openGame(g) {
        $("#mTitle").textContent = g.title;
        $("#mDesc").textContent = g.desc || "";
        frame.style.setProperty("--ar", g.ratio || "16/10");
        frame.innerHTML = "";
        if (fullBtn) fullBtn.hidden = !g.embed;
        if (g.embed) {
            const f = document.createElement("iframe");
            f.src = g.embed; f.allowFullscreen = true; f.title = g.title;
            f.allow = "fullscreen; autoplay; gamepad";
            frame.appendChild(f);
        } else {
            frame.innerHTML = `<div><div style="font-size:3rem">${g.emoji || "🎮"}</div><p>This game isn’t ready yet. Check back soon.</p></div>`;
        }
        if (!modal.open) modal.showModal();
    }
    function closeGame() {
        frame.innerHTML = "";
        if (modal.open) modal.close();
        history.replaceState(null, "", location.pathname + location.search);
    }
    if (fullBtn) fullBtn.onclick = () => {
        const t = frame.querySelector("iframe") || frame;
        if (t.requestFullscreen) t.requestFullscreen().catch(() => { });
        else if (t.webkitRequestFullscreen) t.webkitRequestFullscreen();
    };
    $("#mClose").onclick = closeGame;
    modal.addEventListener("click", e => { if (e.target === modal) closeGame(); });
    modal.addEventListener("cancel", e => { e.preventDefault(); closeGame(); });

    /* open a game from a link like games#space-hop */
    function route() {
        const id = decodeURIComponent(location.hash.slice(1));
        const g = GAMES.find(x => x.id === id);
        if (g) openGame(g);
        else if (modal.open) { frame.innerHTML = ""; modal.close(); }
    }

    /* phone notice */
(function () {
    if (!window.matchMedia) return;
    if (!window.matchMedia("(max-width: 820px) and (pointer: coarse)").matches) return;
    try { if (sessionStorage.getItem("fs-phone-ok")) return; } catch (e) { }

    var box = document.createElement("div");
    box.className = "phone-note";
    box.setAttribute("role", "alert");

    var p = document.createElement("p");
    p.textContent = "This site is designed for PC. Please open it on a computer, or switch your browser to Desktop site.";

    var b = document.createElement("button");
    b.type = "button";
    b.textContent = "OK";
    b.onclick = function () {
        box.remove();
        try { sessionStorage.setItem("fs-phone-ok", "1"); } catch (e) { }
    };

    box.appendChild(p);
    box.appendChild(b);
    document.body.insertBefore(box, document.body.firstChild);
})();
    window.addEventListener("hashchange", route);
    route();
}
