// Slow motion for a slow festival.
// The first screen is the poster's five strips of one river, 06:00 to 19:00. In CSS each strip drifts
// slowly toward its next hour and back, one after another. Sections below rise in once as they come into view.
(function () {
  if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    document.documentElement.classList.remove("js");
    return;
  }

  // Sections rise in once, gently
  var items = document.querySelectorAll("[data-rise], [data-rise-group]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  var hero = document.querySelector(".hero");
  var day = document.querySelector(".hero-day");
  var title = document.getElementById("hero-title");
  if (!hero || !day || !title) return;

  // Scroll: the river drifts down slowly and the title loosens, like an exhale
  var heroH = hero.offsetHeight, queued = false;
  window.addEventListener("resize", function () { heroH = hero.offsetHeight; });
  function frame() {
    queued = false;
    var p = Math.min(Math.max(window.scrollY / heroH, 0), 1);
    var e = 1 - (1 - p) * (1 - p);
    day.style.transform = "translateY(" + (p * 18).toFixed(2) + "%) scale(" + (1.04 + 0.04 * p).toFixed(4) + ")";
    title.style.letterSpacing = (-0.035 + 0.07 * e).toFixed(4) + "em";
    title.style.opacity = (1 - 0.85 * p).toFixed(3);
    title.style.transform = "translateY(" + (-32 * e).toFixed(1) + "px)";
  }
  window.addEventListener("scroll", function () {
    if (!queued) { queued = true; requestAnimationFrame(frame); }
  }, { passive: true });
  frame();

  if ("IntersectionObserver" in window) {
    // Off screen, the strips hold still
    new IntersectionObserver(function (entries) {
      hero.classList.toggle("rest", !entries[0].isIntersecting);
    }).observe(hero);
  }
})();
