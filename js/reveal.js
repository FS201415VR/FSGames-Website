(function () {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;

    /* if the browser can't animate, or the visitor asked for less motion, just show everything */
    if (!("IntersectionObserver" in window) ||
        (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;

    document.documentElement.classList.add("rv");

    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (e.isIntersecting) {
                e.target.classList.add("in");
                io.unobserve(e.target);
            }
        });
    }, { threshold: 0.15 });

    Array.prototype.forEach.call(els, function (el) {
        /* small delay so items in the same group appear one after another */
        var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = (idx * 90) + "ms";
        io.observe(el);
    });
})();