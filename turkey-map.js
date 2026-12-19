/*! Etkileşimli Türkiye Haritası | MIT
 *  Harita çizimi: dnomak/svg-turkiye-haritasi (MIT). Bkz. LICENSE. */
(function (global) {
  'use strict';

  var COLORS = ['#d1fae5', '#a7f3d0', '#6ee7b7', '#34d399', '#059669'];

  function el(tag, style) {
    var node = document.createElement(tag);
    node.style.cssText = style;
    return node;
  }

  /**
   * @param {Element} target haritanın konacağı kutu (içeriği değiştirilir)
   * @param {Object}  [options]
   * @param {Object}  [options.values]     plaka kodu → sayı, ör. {34: 120, '06': 80}
   * @param {Array}   [options.colors]     düşükten yükseğe renkler
   * @param {string}  [options.emptyColor] değeri olmayan il
   * @param {Function}[options.format]     il bilgisinden ipucu metni
   * @param {Function}[options.onClick]    {plate, name, region, value}
   */
  function create(target, options) {
    options = options || {};
    if (!global.TURKEY_MAP_SVG) throw new Error('Önce turkey-map-data.js yüklenmeli.');

    var colors = options.colors || COLORS;
    var emptyColor = options.emptyColor || '#e8eef5';
    var format = options.format || function (p) { return p.value === null ? p.name : p.name + ': ' + p.value; };
    var values = {};
    var provinces = [];
    var seen = {};

    var box = el('div', 'position:relative');
    box.innerHTML = global.TURKEY_MAP_SVG; // paketle gelen sabit çizim; kullanıcı verisi değil
    var svg = box.querySelector('svg');
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    svg.style.cssText = 'width:100%;height:auto;display:block';
    var tip = el('div', 'position:absolute;display:none;pointer-events:none;background:#14233b;color:#fff;padding:4px 8px;border-radius:6px;font:13px/1.4 sans-serif;white-space:nowrap');
    tip.className = 'tm-tip';
    box.appendChild(tip);
    target.textContent = '';
    target.appendChild(box);
    // Çizimin kenar boşluklarını kırp (kutu görünür değilken ölçü alınamaz, o zaman dokunma).
    var b = svg.getBBox();
    if (b.width && b.height) svg.setAttribute('viewBox', [b.x - 2, b.y - 2, b.width + 4, b.height + 4].join(' '));

    function info(node) {
      var code = node.getAttribute('data-plakakodu');
      var region = node.parentNode.closest('[data-bolge]');
      var plate = ('0' + code).slice(-2);
      return {
        plate: plate,
        name: node.getAttribute('data-iladi').replace(/\s*\(.*\)$/, ''), // İstanbul çizimde iki parça
        region: region ? region.getAttribute('data-bolge') : '',
        value: Object.prototype.hasOwnProperty.call(values, plate) ? values[plate] : null
      };
    }

    function update(next) {
      values = {};
      var max = 0;
      Object.keys(next || {}).forEach(function (key) {
        var n = Number(next[key]);
        if (!isFinite(n) || n <= 0) return;
        values[('0' + key).slice(-2)] = n;
        max = Math.max(max, n);
      });
      provinces.forEach(function (node) {
        var p = info(node);
        // Logaritmik ölçek: tek büyük değer diğer illeri aynı renge ezmesin.
        var fill = emptyColor;
        if (p.value !== null) {
          var ratio = Math.log(p.value + 1) / Math.log(max + 1);
          fill = colors[Math.min(colors.length - 1, Math.floor(ratio * colors.length))];
        }
        Array.prototype.forEach.call(node.querySelectorAll('path'), function (path) {
          path.setAttribute('fill', fill);
          path.style.fill = fill;
        });
        node.setAttribute('aria-label', format(p));
      });
    }

    function show(node, x, y) {
      tip.textContent = format(info(node));
      tip.style.display = 'block';
      var r = box.getBoundingClientRect();
      tip.style.left = Math.max(0, Math.min(x - r.left + 12, r.width - tip.offsetWidth)) + 'px';
      tip.style.top = Math.max(0, y - r.top - 32) + 'px';
    }

    function choose(node) {
      if (options.onClick) options.onClick(info(node));
    }

    Array.prototype.forEach.call(svg.querySelectorAll('[data-plakakodu]'), function (node) {
      provinces.push(node);
      // Aynı ilin ikinci parçası klavye ve ekran okuyucuda tekrar sayılmaz.
      var code = node.getAttribute('data-plakakodu');
      if (seen[code]) node.setAttribute('aria-hidden', 'true');
      else { node.setAttribute('role', 'button'); node.setAttribute('tabindex', '0'); }
      seen[code] = true;
      node.style.cursor = 'pointer';
      Array.prototype.forEach.call(node.querySelectorAll('path'), function (path) {
        path.setAttribute('stroke', '#fff');
        path.setAttribute('stroke-width', '1');
      });
      node.addEventListener('mousemove', function (e) { show(node, e.clientX, e.clientY); });
      node.addEventListener('mouseleave', function () { tip.style.display = 'none'; node.style.opacity = ''; });
      node.addEventListener('mouseenter', function () { node.style.opacity = '0.75'; });
      node.addEventListener('focus', function () {
        var r = node.getBoundingClientRect();
        show(node, r.left + r.width / 2, r.top + r.height / 2);
      });
      node.addEventListener('blur', function () { tip.style.display = 'none'; });
      node.addEventListener('click', function () { choose(node); });
      node.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(node); }
      });
    });

    update(options.values);
    return { update: update };
  }

  global.TurkeyMap = { create: create };
})(window);
