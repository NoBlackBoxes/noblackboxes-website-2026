/* ============================================================
   No Black Boxes: script used only on the Build a Brain in London page

   It does one thing: when the chart or the eight boxes scroll into view,
   it writes the word "seen" on them. The movement itself (the bars growing,
   the boxes arriving one by one) is written in london.css, section 9.
   ============================================================ */

// tell the page that the script is running, so the chart and the boxes wait in their starting position
document.documentElement.classList.add('anim');

// everything marked class="onseen" in the page is watched
var watched = document.querySelectorAll('.onseen');

var watcher = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add('seen');   // start the movement
      watcher.unobserve(entry.target);      // once is enough
    }
  });
}, { threshold: 0.3 });   // 0.3 = start when about a third of it is on screen

watched.forEach(function (el) { watcher.observe(el); });
