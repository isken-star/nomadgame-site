// The little town in the home page's first screen: a camp of yurts that grows into a capital
// as the visitor taps, drawn from the game's own art (website/tools/play_assets.py).
//
// Tiles are (u, v): u runs down to the right, v down to the left. A tile is `tw` wide and half
// as high on screen. Everything that stands is drawn from the back to the front.
(function () {
  var hero = document.querySelector('.play'), canvas = document.getElementById('town');
  if (!hero || !canvas || !canvas.getContext) return;
  var stage = hero.querySelector('.stage'), sky = hero.querySelector('.sky');
  var button = hero.querySelector('.build'), label = button.querySelector('span');
  var people = hero.querySelector('.count'), dots = hero.querySelectorAll('.dots i');
  var ctx = canvas.getContext('2d');
  var base = canvas.getAttribute('data-art');
  var words = JSON.parse(canvas.getAttribute('data-words'));   // what each tap builds
  var lang = document.documentElement.lang;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- The town's plan ----

  var HOMES = ['yurt_small', 'yurt_large', 'adobe_house', 'mudbrick_small', 'mudbrick_large', 'courtyard_house', 'merchant_house', 'merchant_house', 'windtower_mansion'];
  var PEOPLE = [15, 40, 90, 160, 240, 340, 480, 700, 1000];
  // Where homes stand, and from which tap on.
  var homes = [
    [-1, -1, 0], [1, -2, 0], [-3, -2, 0], [1, 0, 0], [3, -2, 0],
    [-1, 0, 1], [2, -2, 1], [-2, -2, 2], [1, -1, 2], [-1, -4, 3], [4, -2, 3],
    [1, -4, 4], [-2, -4, 4], [-2, -1, 5], [5, -2, 5], [2, -4, 5], [-3, -4, 6], [-4, -2, 6], [6, -2, 6],
    [4, -4, 7], [-5, -4, 7], [1, -6, 7], [-1, -2, 7], [5, -4, 8], [7, -4, 8], [-9, 1, 6], [-8, 2, 5], [-10, 2, 7], [-9, 2, 4], [8, -2, 7]
  ];
  // The buildings: sprite, tile, footprint, width as a share of the footprint, from which tap.
  var works = [
    ['well', -1, 1, 1, .66, 1],
    ['farmhouse', 3, 4, 2, .82, 2],
    ['market_2', 1, 1, 2, .9, 3],
    ['shrine_tengri_3', 2, -1, 2, .86, 4],
    ['caravanserai', 4, 0, 3, .86, 5],
    ['madrasa', -7, -1, 3, .86, 6],
    ['minaret_4', -3, 1, 2, .62, 7],
    ['palace', -4, -8, 3, 1, 8]
  ];
  // Smaller things that come along with them.
  var extras = [
    ['garden', 3, 1, 1, .92, 4], ['garden', 3, 2, 1, .92, 5], ['fountain', -1, 2, 1, .8, 5], ['garden', -2, 0, 1, .92, 6], ['garden', -3, 0, 1, .92, 6],
    ['garden', -3, -1, 1, .92, 7], ['fountain', -4, 2, 1, .8, 6], ['garden', 3, -4, 1, .92, 6], ['garden', 7, -2, 1, .92, 6], ['garden', -4, -4, 1, .92, 7], ['garden', -8, 1, 1, .92, 6], ['garden', 1, -5, 1, .92, 5], ['granary', 7, 0, 2, .86, 3], ['storyteller', -11, -1, 2, .86, 4], ['market', -6, 2, 1, .95, 6]
  ];
  var trees = [
    ['b', 3.2, 9.6], ['b', 2.7, 10], ['a', -1.7, 5.1], ['b', -2.4, 5.6], ['b', -1.6, 9], ['b', -2.2, 8.2], ['a', 2.7, 6.2], ['b', 2.4, 5.4],
    ['a', 7.6, 5.2], ['b', 8.1, 4.6], ['b', 7.9, 6.2], ['b', -6.4, -3.6], ['b', -7, -3.4], ['a', -6.3, -4.5], ['b', 7.7, -5], ['b', 8.2, -4.4], ['a', 9, -5.5],
    ['b', 2.6, -6.4], ['a', 3.4, -7], ['b', 4.3, -6.2], ['a', 2.4, -5.4], ['b', -5, 4.6], ['a', -6.2, 4.9], ['b', -7, 4.5],
    ['a', -12, 5.3], ['b', -12.6, 4.6], ['b', -11, 5], ['a', -9, 7], ['b', -14, 1.6], ['b', -14.5, 0.8], ['a', -15, 2], ['b', 14.6, 1.8], ['b', 15.2, 1], ['a', 14.8, -1],
    ['b', 14, 5], ['a', 15, 6], ['b', 0.4, -10.2], ['a', 9.4, -8], ['b', 10, -9.4], ['b', 6.5, -8.6], ['rocks', -10.4, 5.8], ['rocks', 8.4, 8], ['rocks', -4.4, 6.4]
  ];
  var herd = [
    ['sheep_graze', -0.9, 4.7, 0], ['sheep_graze', -2.8, 4.8, 1], ['sheep_graze', -2.1, 6.4, 0], ['sheep_graze', 1.9, 4.5, 1], ['horse_graze', -3.6, 5.1, 0],
    ['horse_graze', 7.4, 4.6, 1], ['sheep_graze', -7.4, 5.6, 0], ['sheep_graze', -8.2, 5.2, 1], ['horse_graze', -10, 6.4, 0], ['sheep_graze', -9.1, 5.9, 1], ['horse_graze', -5.4, 5.5, 1],
    ['sheep_graze', 3.4, .2, 0, 3], ['sheep_graze', 4.3, .9, 1, 3], ['sheep_graze', 2.6, 1.2, 1, 2], ['horse_graze', -4.3, .3, 0, 5], ['horse_graze', -3, 1.6, 1, 5], ['horse_graze', -2.6, -6.2, 0, 7], ['sheep_graze', -4.4, -4.6, 1, 6]
  ];
  // Who walks where: a loop of corners, from which tap.
  var round = [[0.4, -2.6], [0.4, 3.4], [6.5, 3.4], [0.6, 3.4], [0.6, -2.4], [7, -2.4], [0.4, -2.4]];
  var west = [[0.5, 3.6], [-9, 3.6], [-9, 3.3], [0.3, 3.3]], north = [[-6, -2.5], [6, -2.5], [6, -2.3], [-6, -2.3]];
  var street = [[0.6, -7.5], [0.6, 3.2], [0.3, 3.2], [0.3, -7.5]];
  var walkers = [
    ['person_settler', west, 0, 0], ['person_waterCarrier', round, 1, 1], ['townsfolk_woman', north, 3, 2], ['townsfolk_boy', street, 5, 2],
    ['person_merchant', round, 9, 3], ['cart_crafts', west, 7, 3], ['person_shaman', street, 2, 4], ['person_settler', north, 14, 4], ['townsfolk_woman', west, 13, 4],
    ['person_waterCarrier', street, 11, 5], ['cart_crafts', round, 16, 5], ['person_guard', north, 19, 6], ['person_merchant', west, 17, 6],
    ['townsfolk_boy', round, 21, 6], ['person_guard', round, 13, 7], ['townsfolk_woman', street, 17, 7], ['person_shaman', west, 4, 8], ['person_merchant', north, 8, 8]
  ];
  // Walk sheets: frames across, how high the feet stand in a frame, ground a frame covers (in
  // tiles' widths), size of a sheet's frame in tile widths.
  var P = .00435;
  var SHEETS = {
    camel_loaded: { rows: 4, foot: 24 / 184, w: 176 * P, step: .042 }, cart_crafts: { rows: 4, foot: .22, w: 192 * P, step: .037 },
    sheep_graze: { rows: 2, foot: 26 / 120, w: 144 * .0032 }, horse_graze: { rows: 2, foot: 24 / 136, w: 160 * P }
  };
  function sheetOf(name) { return SHEETS[name] || { rows: 4, foot: .132, w: 96 * P, step: .037 }; }

  // ---- Pictures ----

  var pictures = {};
  function picture(name) {
    var image = pictures[name];
    if (!image) {
      image = pictures[name] = new Image();
      image.decoding = 'async';
      image.onload = function () { image.ready = true; if (!running) draw(); };
      // A picture lost on a weak signal is asked for again, twice.
      var tries = 0;
      image.onerror = function () { if (tries++ < 2) setTimeout(function () { image.src = base + name + '.webp?' + tries; }, 900 * tries); };
      image.src = base + name + '.webp';
    }
    return image.ready ? image : null;
  }
  function fetchFor(step) {
    if (step >= HOMES.length) return;
    picture(HOMES[step]);
    works.concat(extras).forEach(function (b) { if (b[5] === step) picture(b[0]); });
    walkers.forEach(function (w) { if (w[3] === step) picture(w[0]); });
    if (step === 2) picture('field');
  }

  // ---- Where things are on screen ----

  var width = 0, height = 0, ratio = 1, tw = 54, ox = 0, oy = 0, wide = false;
  function measure() {
    var box = hero.getBoundingClientRect(), spot = stage.getBoundingClientRect();
    width = box.width; height = box.height;
    ratio = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    wide = width > 820;
    ox = spot.left - box.left + spot.width / 2;
    oy = spot.top - box.top + spot.height * (wide ? .58 : .55);
    tw = Math.max(44, Math.min(spot.width / 7.3, spot.height / (wide ? 9.6 : 4.7), 100));
    // The land must reach both edges of the screen.
    tw = wide ? Math.max(tw, ox / 16.6, (width - ox) / 10.2) : Math.max(tw, width / 9.3);
    // The painting's hills (three quarters of the way down it) meet the land's far edge.
    sky.style.height = Math.round(oy - tw * (wide ? 3.5 : 2.5) + width * (wide ? .667 : 1.39) * .24) + 'px';
  }
  function X(u, v) { return ox + (u - v) * tw / 2; }
  function Y(u, v) { return oy + (u + v) * tw / 4; }

  // Homes rise with the town, some a level or two behind the others, as in the game.
  function homeLevel(h) {
    var level = Math.max(0, step - (step > 2 ? (h[0] * 5 + h[1] * 3 + 90) % 3 : 0));
    while (level > 0 && !picture(HOMES[level])) level -= 1;
    return level;
  }

  // ---- Building ----

  var step = 0, builtAt = 0, now = 0, shown = PEOPLE[0], touched = false, puffs = [];

  function build(byHand) {
    if (byHand) touched = true;
    if (step >= works.length) { if (byHand) restart(); return; }
    step += 1; builtAt = now;
    var w = works[step - 1];
    dust(w[1] + w[3] / 2, w[2] + w[3] / 2, w[3]);
    homes.forEach(function (h) { if (h[2] <= step) dust(h[0] + .5, h[1] + .5, .6); });
    fetchFor(step + 1);
    say();
    if (calm) { shown = PEOPLE[step]; count(); draw(0); }
    if (byHand && step === 1 && window.fathom && fathom.trackEvent) fathom.trackEvent('Home page: tapped to build');
    if (byHand && step === works.length && window.fathom && fathom.trackEvent) fathom.trackEvent('Home page: built the capital');
  }
  function restart() { step = 0; builtAt = now; shown = PEOPLE[0]; puffs = []; count(); say(); if (calm) draw(0); }
  function say() {
    var done = step >= works.length;
    label.textContent = done ? words.again : words.build + ': ' + words.names[step];
    hero.classList.toggle('done', done);
    for (var i = 0; i < dots.length; i++) dots[i].className = i < step ? 'on' : '';
  }
  function count() { people.textContent = Math.round(shown).toLocaleString(lang); }
  function dust(u, v, size) {
    if (calm) return;
    for (var i = 0; i < (size > 1 ? 14 : 4); i++) {
      var a = Math.random() * 6.3;
      puffs.push({ u: u + Math.cos(a) * size * .5, v: v + Math.sin(a) * size * .5, r: .1 + Math.random() * .13 * Math.max(size, .8), at: now, life: .7 + Math.random() * .5, kind: 0 });
    }
  }

  button.addEventListener('click', function () { build(true); });
  canvas.addEventListener('click', function () { build(true); });

  // ---- Drawing ----

  function sprite(name, u, v, size, fill, born, alpha) {
    var image = picture(name);
    if (!image) return;
    var w = size * fill * tw, h = w * image.height / image.width;
    var grow = born === undefined ? 1 : pop((now - born) / .55);
    var x = X(u + size / 2, v + size / 2), y = Y(u + size / 2, v + size / 2) + size * fill * tw / 4;
    if (!alpha) {   // A soft shadow under what stands.
      ctx.fillStyle = 'rgba(20,28,6,.26)';
      ctx.beginPath(); ctx.ellipse(x + w * .04, y - size * tw * .2, w * .5, size * tw * .22, 0, 0, 6.3); ctx.fill();
    } else ctx.globalAlpha = alpha;
    ctx.drawImage(image, x - w / 2 * (2 - grow), y - h * grow, w * (2 - grow), h * grow);
    ctx.globalAlpha = 1;
  }
  // Springs up a little too tall, then settles.
  function pop(t) { return calm || t >= 1 ? 1 : t <= 0 ? .2 : 1 + Math.sin(t * 3.14 * 1.5) * .22 * (1 - t) - (1 - t) * (1 - t) * .7; }

  function frame(name, row, column, u, v) {
    var image = picture(name);
    if (!image) return;
    var s = sheetOf(name), fw = image.width / 12, fh = image.height / s.rows, w = s.w * tw, h = w * fh / fw;
    var x = X(u, v), y = Y(u, v);
    ctx.fillStyle = 'rgba(20,28,6,.24)';
    ctx.beginPath(); ctx.ellipse(x, y, w * .24, w * .1, 0, 0, 6.3); ctx.fill();
    ctx.drawImage(image, column * fw, row * fh, fw, fh, x - w / 2, y - h * (1 - s.foot), w, h);
  }

  // Someone `far` tiles along a loop: where, and which way they face.
  function along(loop, far) {
    var i, a, b, d, total = 0;
    for (i = 0; i < loop.length; i++) { a = loop[i]; b = loop[(i + 1) % loop.length]; total += Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); }
    far %= total;
    for (i = 0; i < loop.length; i++) {
      a = loop[i]; b = loop[(i + 1) % loop.length]; d = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
      if (far <= d && d > 0) {
        var t = far / d, du = b[0] - a[0], dv = b[1] - a[1];
        return [a[0] + du * t, a[1] + dv * t, Math.abs(du) > Math.abs(dv) ? (du > 0 ? 0 : 2) : (dv > 0 ? 1 : 3)];
      }
      far -= d;
    }
    return [loop[0][0], loop[0][1], 0];
  }

  function draw() {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    var kind = wide ? 'wide' : 'phone', across = wide ? 27 : 9.4, down = wide ? 13 : 8.2, mid = wide ? .62 : .5;
    var land = picture('ground_' + kind), roads = picture('streets_' + kind);
    var gx = ox - across * tw * mid, gy = oy - down * tw / 2;
    if (land) ctx.drawImage(land, gx, gy, across * tw, down * tw);
    if (roads && step > 0) {
      ctx.globalAlpha = step === 1 && !calm ? Math.min(1, (now - builtAt) / .8) : 1;
      ctx.drawImage(roads, gx, gy, across * tw, down * tw);
      ctx.globalAlpha = 1;
    }
    var field = step >= 2 && picture('field');
    if (field) {
      ctx.globalAlpha = step === 2 && !calm ? Math.min(1, (now - builtAt) / .8) : 1;
      ctx.drawImage(field, X(5, 6) - 2 * tw, Y(5, 6) - tw, 4 * tw, 2 * tw);
      ctx.globalAlpha = 1;
    }
    // Where the next tap builds.
    var next = works[step], things = [];
    if (next) {
      var n = next[3], glow = calm ? .6 : .45 + .3 * Math.sin(now * 4);
      ctx.beginPath();
      ctx.moveTo(X(next[1], next[2]), Y(next[1], next[2])); ctx.lineTo(X(next[1] + n, next[2]), Y(next[1] + n, next[2]));
      ctx.lineTo(X(next[1] + n, next[2] + n), Y(next[1] + n, next[2] + n)); ctx.lineTo(X(next[1], next[2] + n), Y(next[1], next[2] + n)); ctx.closePath();
      ctx.fillStyle = 'rgba(255,224,120,' + glow * .55 + ')'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,240,180,' + (glow + .25) + ')'; ctx.stroke();
      things.push([next[1] + next[2] + n, function () { sprite(next[0], next[1], next[2], n, next[4], undefined, .4 + glow * .3); }]);
    }
    homes.forEach(function (h) {
      if (h[2] > step) return;
      var level = homeLevel(h);
      things.push([h[0] + h[1] + 1, function () { sprite(HOMES[level], h[0], h[1], 1, .92, step ? builtAt + ((h[0] * 7 + h[1] * 13 + 200) % 10) * .035 : undefined); }]);
    });
    works.concat(extras).forEach(function (b, i) {
      if (b[5] > step) return;
      things.push([b[1] + b[2] + b[3], function () { sprite(b[0], b[1], b[2], b[3], b[4], b[5] === step ? builtAt : undefined); }]);
    });
    trees.forEach(function (t) {
      things.push([t[1] + t[2], function () { t[0] === 'rocks' ? sprite('rocks', t[1] - .5, t[2] - .5, 1, .8) : sprite('tree_' + t[0], t[1] - .5, t[2] - .5, 1, t[0] === 'a' ? .85 : .42); }]);
    });
    herd.forEach(function (b, i) {
      if (b[4] <= step) return;   // Grazed here until something was built.
      var t = (now * .9 + i * 2.7) % 14, column = calm ? 8 : t < 2 ? 0 : t < 3 ? Math.floor((t - 2) * 6) : 6 + Math.floor(t * 3) % 6;
      things.push([b[1] + b[2], function () { frame(b[0], b[3], column, b[1], b[2]); }]);
    });
    walkers.forEach(function (w) {
      if (w[3] > step) return;
      var far = w[2] + now * .62, at = along(w[1], far), s = sheetOf(w[0]);
      things.push([at[0] + at[1], function () { frame(w[0], at[2], Math.floor(far * .56 / s.step) % 12, at[0], at[1]); }]);
    });
    // The caravan, for ever on the Silk Road.
    var reach = wide ? 21 : 10, camels = step > 4 ? 6 : 3, lap = reach * 2 + 8;
    for (var c = 0; c < camels; c++) (function (c) {
      var far = now * .72 + (calm ? 11 : 6.5), u = (far % lap) - reach - c * 1.35;
      if (u < -reach) return;
      things.push([u + 3.5, function () { frame('camel_loaded', 0, Math.floor((far + c * .3) * .56 / SHEETS.camel_loaded.step) % 12, u, 3.5); }]);
    })(c);
    things.sort(function (a, b) { return a[0] - b[0]; });
    things.forEach(function (t) { t[1](); });
    // Hearth smoke and dust.
    puffs = puffs.filter(function (p) { return now - p.at < p.life; });
    puffs.forEach(function (p) {
      var t = (now - p.at) / p.life, r = p.r * tw * (.6 + t * 1.5);
      ctx.fillStyle = p.kind ? 'rgba(255,255,255,' + .2 * (1 - t) * Math.min(1, t * 5) + ')' : 'rgba(226,196,140,' + .7 * (1 - t) + ')';
      ctx.beginPath(); ctx.arc(X(p.u, p.v) + (p.kind ? t * tw * .3 : 0), Y(p.u, p.v) - (p.kind ? .5 + t * .9 : t * .35) * tw, r, 0, 6.3); ctx.fill();
    });
  }

  // ---- The clock ----

  var last = 0, running = false, visible = true, nextAuto = 2.6, smoke = 0;
  function tick(time) {
    if (!visible || document.hidden) { running = false; return; }
    var dt = Math.min(.05, (time - last) / 1000 || 0);
    last = time; now += dt;
    // Untouched, the town builds itself, so nobody sees only a camp.
    if (!touched && step < works.length && now > nextAuto) { build(false); nextAuto = now + 2.3; }
    if (now > smoke) {
      smoke = now + .28;
      var lived = homes.filter(function (h) { return h[2] <= step; }), h = lived[Math.floor(Math.random() * lived.length)];
      puffs.push({ u: h[0] + .5, v: h[1] + .5, r: .1, at: now, life: 2.6, kind: 1 });
    }
    if (shown !== PEOPLE[step]) {
      shown += (PEOPLE[step] - shown) * Math.min(1, dt * 5);
      if (Math.abs(shown - PEOPLE[step]) < 1) shown = PEOPLE[step];
      count();
    }
    draw();
    requestAnimationFrame(tick);
  }
  function wake() { if (!running && !calm && visible && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(tick); } }

  measure();
  picture('ground_' + (wide ? 'wide' : 'phone')); picture('streets_' + (wide ? 'wide' : 'phone'));
  ['tree_a', 'tree_b', 'rocks', 'camel_loaded', 'sheep_graze', 'horse_graze'].forEach(picture);
  fetchFor(0); fetchFor(1);
  // `?town=N` opens on the Nth stage and stops there: for pictures of the page.
  var asked = /[?&]town=(\d)/.exec(location.search);
  if (asked) { touched = true; step = Math.min(+asked[1], works.length); shown = PEOPLE[step]; for (var s = 0; s <= step + 1; s++) fetchFor(s); builtAt = -9; }
  if (calm) { touched = true; }
  count(); say(); draw();
  hero.classList.add('ready');
  var resize;
  window.addEventListener('resize', function () {
    clearTimeout(resize);
    resize = setTimeout(function () { if (hero.getBoundingClientRect().width === width && Math.abs(hero.getBoundingClientRect().height - height) < 2) return; measure(); draw(); }, 80);
  });
  document.addEventListener('visibilitychange', wake);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; wake(); }).observe(hero);
  window.addEventListener('load', function () { measure(); if (calm) draw(); });
  wake();
})();
