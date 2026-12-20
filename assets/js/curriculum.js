/* No Black Boxes: script used only by the Curriculum page.
   It does two things with the table of 28 boxes:
   1. THE FLIGHT. The boxes start gathered in the shape of the logo (the brain).
      As the visitor scrolls down, they fly to their places in the table, a little with each bit of scrolling.
   2. OPENING A BOX. Pointing at a box (or tapping it on a phone) shows the text of that topic under the table.
   Without this script the page still works: the table is simply there, and all 28 texts are listed. */
(function () {
  var grid  = document.getElementById('boxgrid');                              // the table
  var boxes = Array.prototype.slice.call(grid.querySelectorAll('.cbox'));      // its 28 boxes
  var infos = document.getElementById('topicinfos');                           // the 28 texts
  var again = document.getElementById('again');                                // the "Play it again" button
  // true when the visitor's device asks for no animations
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Where each box sits in the logo, as [left, top] in percent of the brain's width and height.
  // These are the same 28 positions as the brain on the home page.
  var BRAIN = [[24.26,46.71],[42.36,51.42],[44.77,35.95],[61.05,45.08],[54.34,31.54],[67.06,37.10],[77.42,50.82],
               [81.80,32.27],[76.78,19.21],[69.48,11.60],[62.62,4.83],[50.59,1.63],[58.58,22.90],[44.08,16.74],
               [37.33,0.00],[23.32,3.44],[30.18,19.52],[22.09,26.77],[12.28,8.04],[4.29,16.50],[0.00,25.86],
               [4.29,37.10],[50.05,63.44],[72.73,59.27],[59.57,67.73],[66.17,77.70],[13.02,41.93],[26.63,35.95]];
  var PLACE = [25, 16, 3, 12, 6, 27, 11, 0, 15, 23, 18, 17, 20, 5, 9, 2, 7, 10, 4, 24, 22, 8, 1, 14, 13, 26, 21, 19];   // which place in the brain each box starts from: mixed up, so the boxes cross each other on the way
  var TURN = [9, 0, 8, 21, 26, 20, 11, 7, 24, 23, 12, 25, 3, 4, 5, 16, 14, 10, 13, 27, 15, 6, 19, 1, 18, 2, 22, 17];    // the order in which the boxes leave
  var BOX_W = 0.182, BOX_H = 0.223;      // one box, as a share of the brain's width and height
  var SHAPE = 165.5 / 202.8;             // the brain's height divided by its width

  // 1a. Work out, for every box, how far it is from its place in the table to its place in the brain,
  //     and how much smaller it is there. Nothing is taken out of the table: each box is only shifted and shrunk with "transform".
  var FROM = [];                           // for each box: [shift right, shift down, width in the brain, height in the brain]
  function measure() {
    boxes.forEach(function (b) { b.style.transform = ''; });           // measure the table places first
    var g = grid.getBoundingClientRect();
    var w = Math.min(380, g.width * 0.8), h = w * SHAPE;               // the size of the brain
    var x0 = (g.width - w) / 2, y0 = Math.min((g.height - h) / 2, 70); // centred, near the top
    boxes.forEach(function (b, i) {
      var r = b.getBoundingClientRect();
      FROM[i] = [x0 + BRAIN[PLACE[i]][0] / 100 * w - (r.left - g.left),
                 y0 + BRAIN[PLACE[i]][1] / 100 * h - (r.top - g.top),
                 BOX_W * w / r.width, BOX_H * h / r.height];
    });
  }
  // 1b. Draw the boxes for one moment of the flight. "p" goes from 0 (all in the brain) to 1 (all in the table).
  //     Each box has its own turn: it leaves a little after the one before it (TURN), and takes about half of the whole flight.
  function draw(p) {
    boxes.forEach(function (b, i) {
      var t = (p - TURN[i] / 27 * 0.45) / 0.55;                        // this box's own flight, from 0 to 1
      t = t < 0 ? 0 : (t > 1 ? 1 : t);
      t = t * t * (3 - 2 * t);                                         // starts gently and lands gently
      var k = 1 - t, f = FROM[i];                                      // k = how much of the way is still to go
      b.style.transform = k === 0 ? '' : 'translate(' + (f[0] * k).toFixed(1) + 'px,' + (f[1] * k).toFixed(1) + 'px) scale(' +
                          (1 + (f[2] - 1) * k).toFixed(3) + ',' + (1 + (f[3] - 1) * k).toFixed(3) + ')';
      b.classList.toggle('flying', t < 0.85);                          // its name shows only when it has almost landed
    });
  }

  // 2. Opening a box: mark it, and show only its text
  function open(box) {
    boxes.forEach(function (b) { b.classList.toggle('on', b === box); b.setAttribute('aria-expanded', b === box); });
    Array.prototype.forEach.call(infos.children, function (a) { a.hidden = a.id !== box.getAttribute('aria-controls'); });
  }
  boxes.forEach(function (b) {
    // pointing at a box with the mouse, or reaching it with the Tab key, opens it
    b.addEventListener('mouseenter', function () { open(b); });
    b.addEventListener('focus', function () { open(b); });
    // a click or a tap opens it too; on a phone the text is below the table, so bring it into view
    b.addEventListener('click', function () {
      open(b);
      infos.scrollIntoView({block: 'nearest', behavior: still ? 'auto' : 'smooth'});
    });
  });
  infos.classList.add('one');       // from now on only one text shows at a time
  open(boxes[0]);                   // the first box is open to begin with

  if (still) return;                // no animations wanted: the table stays as it is

  // THE FLIGHT FOLLOWS THE SCROLLING. The further down the page the visitor scrolls, the further the boxes have flown;
  // scrolling back up gathers them into the brain again.
  grid.classList.add('scrolled');   // tells curriculum.css that the script moves the boxes itself
  measure();
  var now = 0, goal = 0, running = false, replay = 0;
  // how far the flight should be, from where the table is on the screen:
  // 0 while the top of the table is lower than START of the screen height, 1 once it is higher than END
  var START = 0.70, END = 0.16;     // 0.70 = it begins when the table's top is about two thirds of the way down the screen; 0.16 = it is finished when the table's top is near the top.
                                    // The further apart these two numbers are, the more scrolling the flight takes, so the slower it looks.
  function wanted() {
    var top = grid.getBoundingClientRect().top / window.innerHeight;
    var p = (START - top) / (START - END);
    return p < 0 ? 0 : (p > 1 ? 1 : p);
  }
  // moves the boxes a little closer to where they should be, many times a second, so the flight is smooth even when the scrolling is jerky
  function step() {
    if (replay) { replay -= 1; goal = 1 - replay / 110; if (!replay) goal = wanted(); }   // "Play it again": about two seconds
    else goal = wanted();
    now += (goal - now) * 0.06;     // 0.06 = how quickly the boxes catch up with the scrolling: a smaller number makes them glide more slowly
    if (Math.abs(goal - now) < 0.001) now = goal;
    draw(now);
    if (now !== goal || replay) requestAnimationFrame(step); else running = false;
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(step); } }
  window.addEventListener('scroll', wake, {passive: true});
  window.addEventListener('resize', function () { measure(); draw(now); wake(); });
  now = wanted(); draw(now);        // the right moment of the flight for where the page opens
  again.hidden = false;
  again.addEventListener('click', function () { now = 0; replay = 110; wake(); });
})();
