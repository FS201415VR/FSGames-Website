(function () {
  if (document.querySelector(".phone-note")) return;

  var forced = /[?&]phone=1/.test(location.search);   // add ?phone=1 to the address to test on a computer
  var narrow = window.innerWidth <= 820;
  var mobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  var touch = (navigator.maxTouchPoints || 0) > 0 || ("ontouchstart" in window);
  var phone = narrow && (mobileUA || touch);

  if (!forced && !phone) return;
  try { if (!forced && sessionStorage.getItem("fs-phone-ok")) return; } catch (e) {}

  function show() {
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
      try { sessionStorage.setItem("fs-phone-ok", "1"); } catch (e) {}
    };

    box.appendChild(p);
    box.appendChild(b);
    document.body.appendChild(box);
  }

  if (document.body) show();
  else document.addEventListener("DOMContentLoaded", show);
})();