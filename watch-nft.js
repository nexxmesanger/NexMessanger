/*
  WatchNFT: генератор NFT-модели часов в стиле подарков Telegram.
  Подключение:  <script src="watch-nft.js"></script>
                el.innerHTML = WatchNFT.render({ size: 256 });
  Живые стрелки: WatchNFT.startClock(el.querySelector('svg'));
  Node / бандлер: const WatchNFT = require('./watch-nft.js');
*/
(function (root) {
  var uid = 0;
  var P = function (a, r) {
    var t = a * Math.PI / 180;
    return [256 + r * Math.cos(t), 256 + r * Math.sin(t)];
  };
  var f = function (n) { return +n.toFixed(1); };

  var DEFAULTS = {
    size: 512,
    rounded: true,
    backdrop: ['#22b58a', '#0f6652', '#04231e'],   // центр, середина, край
    dial: ['#1c9a74', '#0d6a52', '#06382c'],
    brand: 'TELETIME',
    sub: 'AUTOMATIC',
    date: new Date().getDate(),
    time: [10, 10, 7],                              // ч, мин, сек
    pattern: true
  };

  function render(o) {
    o = Object.assign({}, DEFAULTS, o || {});
    var id = 'wn' + (++uid) + '_';
    var u = function (n) { return id + n; };
    var s = [];
    var add = function (x) { s.push(x); };

    add('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + o.size + '" height="' + o.size + '" viewBox="0 0 512 512" data-wn="' + id + '">');
    add('<defs>' +
      '<radialGradient id="' + u('bg') + '" cx="50%" cy="46%" r="75%"><stop offset="0" stop-color="' + o.backdrop[0] + '"/><stop offset=".55" stop-color="' + o.backdrop[1] + '"/><stop offset="1" stop-color="' + o.backdrop[2] + '"/></radialGradient>' +
      '<radialGradient id="' + u('vig') + '" cx="50%" cy="50%" r="72%"><stop offset=".6" stop-opacity="0"/><stop offset="1" stop-opacity=".45"/></radialGradient>' +
      '<radialGradient id="' + u('glow') + '"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + u('gA') + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".25" stop-color="#f6d365"/><stop offset=".5" stop-color="#c8921a"/><stop offset=".72" stop-color="#f9e08a"/><stop offset="1" stop-color="#8a5a08"/></linearGradient>' +
      '<linearGradient id="' + u('gB') + '" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8a5a08"/><stop offset=".3" stop-color="#ffe08a"/><stop offset=".55" stop-color="#d9a21b"/><stop offset=".8" stop-color="#fff3b0"/><stop offset="1" stop-color="#b9810f"/></linearGradient>' +
      '<linearGradient id="' + u('lC') + '"><stop offset="0" stop-color="#8a5a08"/><stop offset=".25" stop-color="#e6b02e"/><stop offset=".5" stop-color="#fff3b0"/><stop offset=".75" stop-color="#e6b02e"/><stop offset="1" stop-color="#8a5a08"/></linearGradient>' +
      '<linearGradient id="' + u('lS') + '"><stop offset="0" stop-color="#6b4506"/><stop offset=".3" stop-color="#c8921a"/><stop offset=".5" stop-color="#f2d36b"/><stop offset=".7" stop-color="#c8921a"/><stop offset="1" stop-color="#6b4506"/></linearGradient>' +
      '<linearGradient id="' + u('cr') + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a08"/><stop offset=".35" stop-color="#fff0a0"/><stop offset=".6" stop-color="#e0a928"/><stop offset="1" stop-color="#7a4d06"/></linearGradient>' +
      '<radialGradient id="' + u('dl') + '" cx="42%" cy="38%" r="75%"><stop offset="0" stop-color="' + o.dial[0] + '"/><stop offset=".6" stop-color="' + o.dial[1] + '"/><stop offset="1" stop-color="' + o.dial[2] + '"/></radialGradient>' +
      '<linearGradient id="' + u('fT') + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + o.backdrop[2] + '" stop-opacity=".6"/><stop offset=".7" stop-color="' + o.backdrop[2] + '" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + u('fB') + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="' + o.backdrop[2] + '" stop-opacity=".6"/><stop offset=".7" stop-color="' + o.backdrop[2] + '" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="' + u('clip') + '"><circle cx="256" cy="256" r="70"/></clipPath>' +
      '<path id="' + u('gem') + '" d="M-7 -4L-3 -8H3L7 -4L0 8Z"/>' +
      '<path id="' + u('crw') + '" d="M-8 6L-9 -5L-4 0L0 -7L4 0L9 -5L8 6Z"/>' +
      '<path id="' + u('sp') + '" d="M0 -1Q.07 -.07 1 0Q.07 .07 0 1Q-.07 .07 -1 0Q-.07 -.07 0 -1Z"/>' +
      '</defs>');

    var R = o.rounded ? ' rx="36"' : '';
    add('<rect width="512" height="512"' + R + ' fill="url(#' + u('bg') + ')"/>');

    // узор (symbol pattern) по кольцам
    if (o.pattern) {
      [[150, 12, 1.35, .20, 0], [198, 18, 1.15, .14, 10], [246, 26, 1, .09, 4]].forEach(function (g, ri) {
        add('<g fill="#fff" opacity="' + g[3] + '">');
        for (var i = 0; i < g[1]; i++) {
          var p = P(g[4] + i * 360 / g[1], g[0]);
          if (Math.abs(p[0] - 256) < 60 || p[0] < 24 || p[0] > 488 || p[1] < 24 || p[1] > 488) continue;
          var sym = (i + ri) % 2 ? 'crw' : 'gem';
          add('<use href="#' + u(sym) + '" xlink:href="#' + u(sym) + '" transform="translate(' + f(p[0]) + ' ' + f(p[1]) + ') rotate(' + ((i * 23) % 40 - 20) + ') scale(' + g[2] + ')"/>');
        }
        add('</g>');
      });
    }
    add('<rect width="512" height="512"' + R + ' fill="url(#' + u('vig') + ')"/>');
    add('<circle cx="256" cy="256" r="190" fill="url(#' + u('glow') + ')"/>');

    // браслет
    var wAt = function (y) { return 84 - (150 - y) / 120 * 14; };
    [false, true].forEach(function (mir) {
      var Y = function (y) { return mir ? 512 - y : y; };
      var w0 = wAt(150) + 3, w1 = wAt(36) + 3;
      var d = 'M' + (256 - w0 / 2) + ' ' + Y(190) + 'L' + (256 + w0 / 2) + ' ' + Y(190) + 'L' + (256 + w1 / 2) + ' ' + Y(36) + 'L' + (256 - w1 / 2) + ' ' + Y(36) + 'Z';
      add('<path d="' + d + '" fill="#4b3004" stroke="#2f1d02" stroke-width="1.5" stroke-linejoin="round"/>');
      for (var k = 0; k < 7; k++) {
        var yb = 158 - k * 17, yt = yb - 15, w = wAt(yb - 7) - 1;
        var cw = .42 * w, g = 2.6, sw = (w - cw - 2 * g) / 2, xl = 256 - w / 2;
        var ry = f(mir ? Y(yb) : Y(yt));
        add('<rect x="' + f(xl) + '" y="' + ry + '" width="' + f(sw) + '" height="15" rx="4" fill="url(#' + u('lS') + ')" stroke="#5c3a05" stroke-width=".8"/>');
        add('<rect x="' + f(256 - cw / 2) + '" y="' + ry + '" width="' + f(cw) + '" height="15" rx="4.5" fill="url(#' + u('lC') + ')" stroke="#5c3a05" stroke-width=".8"/>');
        add('<rect x="' + f(256 + cw / 2 + g) + '" y="' + ry + '" width="' + f(sw) + '" height="15" rx="4" fill="url(#' + u('lS') + ')" stroke="#5c3a05" stroke-width=".8"/>');
        add('<path d="M' + f(256 - cw / 2 + 4) + ' ' + f(+ry + 2.2) + 'H' + f(256 + cw / 2 - 4) + '" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>');
        add('<path d="M' + f(256 - cw / 2 + 4) + ' ' + f(+ry + 13.2) + 'H' + f(256 + cw / 2 - 4) + '" stroke="#6b4506" stroke-width="1" stroke-linecap="round" opacity=".55"/>');
      }
      add('<path d="' + d + '" fill="url(#' + u(mir ? 'fB' : 'fT') + ')"/>');
    });

    // ушки
    [[186, 136], [298, 136], [186, 314], [298, 314]].forEach(function (p) {
      add('<rect x="' + p[0] + '" y="' + p[1] + '" width="28" height="62" rx="9" fill="url(#' + u('gB') + ')" stroke="#6b4506" stroke-width="2.2"/>');
      add('<rect x="' + (p[0] + 4) + '" y="' + (p[1] + 5) + '" width="5" height="52" rx="2.5" fill="#fff" opacity=".35"/>');
    });

    // заводная головка
    [226, 275].forEach(function (y) {
      add('<rect x="344" y="' + y + '" width="26" height="11" rx="4.5" fill="url(#' + u('cr') + ')" stroke="#6b4506" stroke-width="1.8"/>');
    });
    add('<rect x="350" y="236" width="30" height="40" rx="7" fill="url(#' + u('cr') + ')" stroke="#6b4506" stroke-width="2.2"/>');
    for (var x = 357; x < 378; x += 3.6) add('<path d="M' + f(x) + ' 240V272" stroke="#6b4506" stroke-width="1.3" opacity=".8"/>');

    // корпус и рифлёный безель
    add('<circle cx="259" cy="260" r="104" fill="#000" opacity=".28"/>');
    add('<circle cx="256" cy="256" r="104" fill="url(#' + u('gA') + ')" stroke="#6b4506" stroke-width="2.5"/>');
    add('<circle cx="256" cy="256" r="99" fill="url(#' + u('gB') + ')" stroke="#fff3b0" stroke-width=".9"/>');
    add('<circle cx="256" cy="256" r="95" fill="url(#' + u('gA') + ')" stroke="#6b4506" stroke-width="1.2"/>');
    for (var i = 0; i < 60; i++) {
      var a = P(i * 6, 81), b = P(i * 6, 94), c = P(i * 6 + 3.1, 81), e = P(i * 6 + 3.1, 94);
      add('<path d="M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + '" stroke="#7a4d06" stroke-width="2.6" stroke-linecap="round"/>');
      add('<path d="M' + f(c[0]) + ' ' + f(c[1]) + 'L' + f(e[0]) + ' ' + f(e[1]) + '" stroke="#fff6c4" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>');
    }
    add('<circle cx="256" cy="256" r="79" fill="url(#' + u('gB') + ')" stroke="#6b4506" stroke-width="1.8"/>');
    add('<circle cx="256" cy="256" r="73" fill="#3b2504"/>');

    // циферблат
    add('<circle cx="256" cy="256" r="70" fill="url(#' + u('dl') + ')"/><g clip-path="url(#' + u('clip') + ')">');
    for (i = 0; i < 90; i++) {
      var q = P(i * 4, 72);
      add('<path d="M256 256L' + f(q[0]) + ' ' + f(q[1]) + '" stroke="' + (i % 2 ? '#000' : '#fff') + '" stroke-width="3.2" opacity="' + (i % 2 ? .1 : .07) + '"/>');
    }
    add('</g><circle cx="256" cy="256" r="70" fill="none" stroke="#04241c" stroke-width="1.5"/>');
    for (i = 0; i < 60; i++) {
      var m1 = P(i * 6, 66), m2 = P(i * 6, 68.5);
      add('<path d="M' + f(m1[0]) + ' ' + f(m1[1]) + 'L' + f(m2[0]) + ' ' + f(m2[1]) + '" stroke="#f3e3b0" stroke-width="' + (i % 5 ? .7 : 1.2) + '" opacity=".85"/>');
    }
    for (i = 0; i < 12; i++) {
      if (i === 3) continue;
      if (i === 0) {
        [-4.2, 4.2].forEach(function (dx) {
          add('<rect x="' + f(256 + dx - 2.6) + '" y="193" width="5.2" height="15" rx="1.3" fill="#fff7d1" stroke="url(#' + u('gA') + ')" stroke-width="1.6"/>');
        });
      } else {
        add('<rect transform="rotate(' + i * 30 + ' 256 256)" x="252.8" y="194" width="6.4" height="15" rx="1.5" fill="#fff7d1" stroke="url(#' + u('gA') + ')" stroke-width="1.7"/>');
      }
    }

    // дата, корона, надписи
    var F = 'font-family="Georgia,\'Times New Roman\',serif"';
    add('<rect x="293" y="245" width="27" height="22" rx="2.5" fill="url(#' + u('gA') + ')" stroke="#6b4506"/><rect x="295.2" y="247.2" width="22.6" height="17.6" rx="1.5" fill="#fdfcf2"/>');
    add('<text data-date x="306.5" y="260.2" ' + F + ' font-size="12.5" font-weight="bold" text-anchor="middle" fill="#1b1b1b">' + o.date + '</text>');
    add('<path d="M246 229L245 218L250.5 223L256 215L261.5 223L267 218L266 229Z" fill="url(#' + u('gA') + ')" stroke="#6b4506" stroke-width=".8" stroke-linejoin="round"/>');
    add('<circle cx="245" cy="217" r="1.6" fill="#fff3b0"/><circle cx="256" cy="214" r="1.6" fill="#fff3b0"/><circle cx="267" cy="217" r="1.6" fill="#fff3b0"/>');
    add('<text x="256" y="277" ' + F + ' font-size="7.5" letter-spacing="1.6" text-anchor="middle" fill="#f6d365">' + o.brand + '</text>');
    add('<text x="256" y="288" ' + F + ' font-size="5.2" letter-spacing="1.2" text-anchor="middle" fill="#f3e3b0" opacity=".9">' + o.sub + '</text>');

    // стрелки (тень + сама стрелка), угол ставится через setTime
    var H = 'M-6 6L-7 -16L0 -46L7 -16L6 6Z', Hi = 'M-3 0L-3.5 -16L0 -38L3.5 -16L3 0Z';
    var M = 'M-4.5 6L-5 -30L0 -64L5 -30L4.5 6Z', Mi = 'M-2 0L-2.2 -30L0 -56L2.2 -30L2 0Z';
    var hand = function (k, d, di) {
      add('<g data-hand="' + k + '" data-off="3" opacity=".28"><path d="' + d + '" fill="#000"/></g>');
      add('<g data-hand="' + k + '" data-off="0"><path d="' + d + '" fill="url(#' + u('gA') + ')" stroke="#6b4506" stroke-linejoin="round"/><path d="' + di + '" fill="#fff7d1"/></g>');
    };
    hand('h', H, Hi);
    hand('m', M, Mi);
    add('<g data-hand="s" data-off="1.5" opacity=".25"><path d="M0 20V-66" stroke="#000" stroke-width="1.6"/></g>');
    add('<g data-hand="s" data-off="0"><path d="M0 20V-66" stroke="#f6d365" stroke-width="1.6" stroke-linecap="round"/><circle cy="14" r="3.6" fill="#f6d365"/><circle cy="-46" r="3" fill="' + o.dial[1] + '" stroke="#f6d365" stroke-width="1.3"/></g>');
    add('<circle cx="256" cy="256" r="6.5" fill="url(#' + u('gA') + ')" stroke="#6b4506" stroke-width="1.3"/><circle cx="256" cy="256" r="2.4" fill="#0b4a3a"/>');

    // блики стекла и корпуса
    add('<g clip-path="url(#' + u('clip') + ')"><path d="M176 160H262L176 300Z" fill="#fff" opacity=".08"/><ellipse cx="222" cy="214" rx="42" ry="20" transform="rotate(-38 222 214)" fill="#fff" opacity=".11"/></g>');
    var h1 = P(200, 101.5), h2 = P(255, 101.5), s1 = P(15, 101.5), s2 = P(75, 101.5);
    add('<path d="M' + f(h1[0]) + ' ' + f(h1[1]) + 'A101.5 101.5 0 0 1 ' + f(h2[0]) + ' ' + f(h2[1]) + '" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".65"/>');
    add('<path d="M' + f(s1[0]) + ' ' + f(s1[1]) + 'A101.5 101.5 0 0 1 ' + f(s2[0]) + ' ' + f(s2[1]) + '" fill="none" stroke="#5a3904" stroke-width="2.5" stroke-linecap="round" opacity=".45"/>');

    // бриллиант на безеле
    add('<circle cx="256" cy="168" r="10.5" fill="url(#' + u('gA') + ')" stroke="#6b4506" stroke-width="1.4"/>');
    add('<g transform="translate(256 168) scale(.9)"><path d="M-6.5 -5H6.5L9 -1L0 9L-9 -1Z" fill="#eafcff" stroke="#6b4506" stroke-width=".9" stroke-linejoin="round"/><path d="M-9 -1H9M-3.5 -5L-4 -1L0 9M3.5 -5L4 -1L0 9" fill="none" stroke="#6ec3e6" stroke-width=".8"/><path d="M-6.5 -5H-3.5L-4 -1H-9Z" fill="#fff"/></g>');

    // искры
    [[190, 186, 15, .95], [92, 100, 15, .85], [425, 148, 11, .8], [84, 408, 11, .7], [432, 418, 17, .85], [112, 262, 8, .7], [408, 330, 8, .7], [350, 90, 8, .6]].forEach(function (p) {
      add('<use href="#' + u('sp') + '" xlink:href="#' + u('sp') + '" transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')" fill="#fff" opacity="' + p[3] + '"/>');
    });
    add('</svg>');

    var svg = s.join('');
    return svg.replace('</svg>', '<script>/* hands set by WatchNFT.setTime */</script></svg>').replace(/<script>[^]*?<\/script>/, '');
  }

  // выставить время на уже вставленном SVG
  function setTime(svg, h, m, s) {
    var ang = { h: (h % 12) * 30 + m * .5, m: m * 6 + (s || 0) * .1, s: (s || 0) * 6 };
    svg.querySelectorAll('[data-hand]').forEach(function (g) {
      var off = 256 + (+g.getAttribute('data-off'));
      g.setAttribute('transform', 'translate(' + off + ' ' + off + ') rotate(' + ang[g.getAttribute('data-hand')] + ')');
    });
  }

  // живые часы, возвращает функцию остановки
  function startClock(svg) {
    var tick = function () {
      var d = new Date();
      setTime(svg, d.getHours(), d.getMinutes(), d.getSeconds());
      var t = svg.querySelector('[data-date]');
      if (t) t.textContent = d.getDate();
    };
    tick();
    var iv = setInterval(tick, 1000);
    return function () { clearInterval(iv); };
  }

  // render() ставит стрелки по o.time через автоинициализацию
  var api = { render: render, setTime: setTime, startClock: startClock, defaults: DEFAULTS };
  var origRender = render;
  api.render = function (o) {
    var svg = origRender(o);
    var t = Object.assign({}, DEFAULTS, o || {}).time;
    var ang = { h: (t[0] % 12) * 30 + t[1] * .5, m: t[1] * 6 + t[2] * .1, s: t[2] * 6 };
    return svg.replace(/<g data-hand="(\w)" data-off="([\d.]+)"/g, function (_, k, off) {
      var v = 256 + (+off);
      return '<g data-hand="' + k + '" data-off="' + off + '" transform="translate(' + v + ' ' + v + ') rotate(' + ang[k] + ')"';
    });
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WatchNFT = api;
})(typeof window !== 'undefined' ? window : this);
