/* ============================================================
   No Black Boxes: script used only on the Build a Brain in London page

   1. When a part of the page marked class="onseen" scrolls into view,
      the script writes the word "seen" on it. The movement itself
      (rising, bars growing, boxes arriving) is written in london.css, section 8.
   2. The three big numbers count up from 0.
   ============================================================ */

// tell the page that the script is running, so the parts wait in their starting position
document.documentElement.classList.add('anim');

// people who ask their device for less motion get no counting
var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 2. counts one number up from 0 to the number written in the page, in a little over a second
function countUp(el) {
  var end = parseInt(el.textContent, 10), start = null;
  function step(now) {
    if (!start) start = now;
    var part = Math.min((now - start) / 1300, 1);        // from 0 (just started) to 1 (finished)
    el.textContent = Math.round(end * part) + '%';
    if (part < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// 1. everything marked class="onseen" in the page is watched
var watched = document.querySelectorAll('.onseen');

var watcher = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add('seen');   // start the movement
      watcher.unobserve(entry.target);      // once is enough
      // if this part holds the big numbers, start them counting
      if (!still) entry.target.querySelectorAll('.big').forEach(countUp);
    }
  });
}, { threshold: 0.2 });   // 0.2 = start when about a fifth of it is on screen

watched.forEach(function (el) { watcher.observe(el); });
