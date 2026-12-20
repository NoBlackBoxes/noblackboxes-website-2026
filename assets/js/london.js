/* ============================================================
   No Black Boxes: script used only on the Build a Brain in London page

   1. When a part of the page marked class="onseen" scrolls into view,
      the script writes the word "seen" on it. The movement itself
      (rising, bars growing) is written in london.css, section 8.
   2. The three big numbers count up from 0.
   3. The short films in "What they did": one at a time in the middle, moving on by itself.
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

// 3. The films: one film sits in the middle, in colour, and plays. Every few seconds the next one slides to the middle.
//    It waits while the pointer is on it. The two arrows, a click on a grey film, and the left / right keys also move it.
(function () {
  var reel = document.getElementById('reel'), track = document.getElementById('reeltrack');
  var films = track.querySelectorAll('video'), n = films.length, i = 0, hold = false, seen = false;
  function go(k) {
    i = k >= n ? 0 : (k < 0 ? n - 1 : k);                                     // after the last film comes the first
    var film = films[i];
    // slide the track so that this film's middle sits on the middle of the window
    track.style.transform = 'translateX(' + (reel.clientWidth / 2 - (film.offsetLeft + film.offsetWidth / 2)) + 'px)';
    for (var f = 0; f < n; f++) {
      films[f].classList.toggle('on', f === i);                               // "on" = the film in the middle (colour, yellow frame)
      if (f === i) { films[f].currentTime = 0; if (!still) films[f].play().catch(function () {}); }   // it plays from its start
      else films[f].pause();                                                  // the grey ones wait
    }
    document.getElementById('reelsay').textContent = film.getAttribute('data-say');   // the words under it
    document.getElementById('reelcount').textContent = (i + 1) + ' / ' + n;           // the counter, for example "2 / 8"
  }
  document.getElementById('reelprev').addEventListener('click', function () { go(i - 1); });
  document.getElementById('reelnext').addEventListener('click', function () { go(i + 1); });
  reel.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
  for (var f = 0; f < n; f++) (function (f) { films[f].addEventListener('click', function () { if (f !== i) go(f); }); })(f);   // a click on a grey film brings it to the middle
  window.addEventListener('resize', function () { go(i); });                  // keeps the film in the middle when the window changes size
  var box = reel.parentNode;
  ['mouseenter', 'focusin'].forEach(function (ev) { box.addEventListener(ev, function () { hold = true; }); });
  ['mouseleave', 'focusout'].forEach(function (ev) { box.addEventListener(ev, function () { hold = false; }); });
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, {threshold: 0.4}).observe(box);   // only moves while it is on screen
  track.style.transition = 'none'; go(0); track.offsetWidth; track.style.transition = '';                    // puts the first film in the middle without sliding
  if (!still) setInterval(function () { if (seen && !hold) go(i + 1); }, 4500);                              // 4500 = every four and a half seconds: raise it to go slower
})();
