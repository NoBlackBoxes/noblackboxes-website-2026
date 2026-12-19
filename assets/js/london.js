/* ============================================================
   No Black Boxes: script used only on the Build a Brain in London page

   1. When a part of the page marked class="onseen" scrolls into view,
      the script writes the word "seen" on it. The movement itself
      (rising, bars growing, boxes arriving) is written in london.css, section 8.
   2. The three big numbers count up from 0.
   3. The row of photographs and short films in "What they did" moves on by itself.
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

// 3. The row of photographs and short films: it moves on by one card every few seconds, and waits while the pointer is on it.
//    The two arrows and the left / right keys also move it. (The same idea as the student photos on the home page.)
(function () {
  var reel = document.getElementById('reel'), n = reel.children.length, i = 0, hold = false, seen = false;
  function go(k) {
    var step = reel.children[1].offsetLeft - reel.children[0].offsetLeft;     // the width of one card plus the gap
    var last = n - Math.max(1, Math.round(reel.clientWidth / step));          // the last position that still shows a full row (4 cards on a laptop, 1 on a phone)
    i = k > last ? 0 : (k < 0 ? last : k);                                    // after the last position comes the first
    reel.scrollTo({left: i * step, behavior: still ? 'auto' : 'smooth'});
    document.getElementById('reelcount').textContent = (i + 1) + ' / ' + (last + 1);   // the counter, for example "2 / 8"
  }
  document.getElementById('reelprev').addEventListener('click', function () { go(i - 1); });
  document.getElementById('reelnext').addEventListener('click', function () { go(i + 1); });
  reel.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
  var box = reel.parentNode;
  ['mouseenter', 'focusin'].forEach(function (ev) { box.addEventListener(ev, function () { hold = true; }); });
  ['mouseleave', 'focusout'].forEach(function (ev) { box.addEventListener(ev, function () { hold = false; }); });
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, {threshold: 0.4}).observe(box);   // only moves while it is on screen
  go(0);                                                                                                       // writes the counter when the page opens
  if (!still) setInterval(function () { if (seen && !hold) go(i + 1); }, 3500);                                // 3500 = every three and a half seconds
})();
