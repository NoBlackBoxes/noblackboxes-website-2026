/* ============================================================
   No Black Boxes: script used only on the "Tailored courses" page

   It shows the three kinds of groups in turn. Every few seconds the next
   group lights up, and the squares of the brain show which boxes that group opens.
   Pointing at a group, clicking it or tapping it shows that group straight
   away, and the turns wait while the pointer is on the groups.
   The colours and movements themselves are written in tailored.css, part 2.
   Without this script the page still works: it simply shows the schools.
   ============================================================ */
(function () {
  var show  = document.getElementById('tshow');                 // the whole part: groups and squares
  var doors = show.querySelectorAll('.tdoor');                  // the three groups
  var on = 0, hold = false, seen = false;
  // people who ask their device for less motion get no automatic turns
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // show one group: 0 = schools, 1 = institutes, 2 = companies
  function go(k) {
    on = (k + doors.length) % doors.length;                     // after the last group comes the first
    show.setAttribute('data-on', on);
  }
  for (var d = 0; d < doors.length; d++) (function (d) {
    doors[d].addEventListener('mouseenter', function () { go(d); });
    doors[d].addEventListener('focus', function () { go(d); });
    doors[d].addEventListener('click', function () { go(d); });
  })(d);
  // the turns wait while the pointer, or the keyboard, is on the groups
  var box = show.querySelector('.tdoors');
  ['mouseenter', 'focusin'].forEach(function (ev) { box.addEventListener(ev, function () { hold = true; }); });
  ['mouseleave', 'focusout'].forEach(function (ev) { box.addEventListener(ev, function () { hold = false; }); });
  // it only takes turns while it is on screen
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, {threshold: 0.3}).observe(show);
  else seen = true;
  if (!still) setInterval(function () { if (seen && !hold) go(on + 1); }, 4000);   // 4000 = every four seconds: raise it to go slower
})();
