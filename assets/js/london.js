/* ============================================================
   No Black Boxes: script used only on the Build a Brain in London page

   1. When a part of the page marked class="onseen" scrolls into view,
      the script writes the word "seen" on it. The movement itself
      (rising, bars growing, boxes arriving) is written in london.css, section 8.
   2. The three big numbers count up from 0.
   3. The photographs in "What they did" move on by themselves.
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

// 3. The photographs: one at a time, moving on every few seconds; they wait while the pointer is on them.
//    The two arrows and the left / right keys also move them. (The same idea as the student photos on the home page.)
(function () {
  var reel = document.getElementById('reel'), n = reel.children.length, i = 0, hold = false, seen = false;
  function go(k) {
    i = (k + n) % n;                                                         // after the last photograph comes the first
    reel.scrollTo({left: i * reel.clientWidth, behavior: still ? 'auto' : 'smooth'});
    document.getElementById('reelcount').textContent = (i + 1) + ' / ' + n;  // the counter, for example "2 / 6"
  }
  document.getElementById('reelprev').addEventListener('click', function () { go(i - 1); });
  document.getElementById('reelnext').addEventListener('click', function () { go(i + 1); });
  reel.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
  var box = reel.parentNode;
  ['mouseenter', 'focusin'].forEach(function (ev) { box.addEventListener(ev, function () { hold = true; }); });
  ['mouseleave', 'focusout'].forEach(function (ev) { box.addEventListener(ev, function () { hold = false; }); });
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, {threshold: 0.4}).observe(box);   // only moves while it is on screen
  if (!still) setInterval(function () { if (seen && !hold) go(i + 1); }, 3500);                                // 3500 = every three and a half seconds
})();
