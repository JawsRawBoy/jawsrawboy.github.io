// GUNTRA home page: trailer facade, screenshot gallery + lightbox, latest updates.
(function () {
  // Trailer: load the YouTube player only after the visitor presses play.
  var playBtn = document.getElementById('play-trailer');
  var tpl = document.getElementById('trailer-player');
  if (playBtn && tpl) {
    playBtn.hidden = false;
    playBtn.addEventListener('click', function () {
      var player = tpl.content.querySelector('iframe').cloneNode();
      playBtn.replaceWith(player);
      player.focus();
    });
  }

  // Gallery arrows.
  var track = document.querySelector('.gallery-track');
  var prev = document.querySelector('.gallery-prev');
  var next = document.querySelector('.gallery-next');
  if (track && prev && next) {
    var step = function () { var li = track.querySelector('li'); return li ? li.getBoundingClientRect().width + 20 : 280; };
    var sync = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
      document.querySelector('.gallery-nav').hidden = max <= 0;
    };
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  }

  // Lightbox.
  var box = document.getElementById('lightbox');
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  if (box && shots.length && typeof box.showModal === 'function') {
    var img = box.querySelector('img');
    var cap = box.querySelector('figcaption');
    var index = 0;
    var show = function (i) {
      index = (i + shots.length) % shots.length;
      var src = shots[index].querySelector('img');
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
      cap.textContent = shots[index].getAttribute('data-caption') || '';
    };
    shots.forEach(function (btn, i) {
      btn.addEventListener('click', function () { show(i); box.showModal(); });
    });
    box.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
    box.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
    box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    box.addEventListener('close', function () { shots[index].focus(); });
  } else {
    // No <dialog> support: open the image itself.
    shots.forEach(function (btn) {
      btn.addEventListener('click', function () { window.open(btn.querySelector('img').src, '_blank', 'noopener'); });
    });
  }

  // Latest updates: refresh the cards from updates.html so the home page never goes stale.
  var list = document.getElementById('news-list');
  if (!list || !window.fetch || !window.DOMParser) return;
  var src = list.getAttribute('data-src');
  var latestLabel = list.getAttribute('data-latest') || 'Latest';
  var moreLabel = list.getAttribute('data-more') || 'Read notes';
  fetch(src, { credentials: 'same-origin' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var cards = Array.prototype.slice.call(doc.querySelectorAll('article.info-card')).slice(0, 3);
      if (!cards.length) return;
      var frag = document.createDocumentFragment();
      cards.forEach(function (card, i) {
        var h = card.querySelector('h2');
        var status = card.querySelector('.build-status');
        var first = card.querySelector('li');
        if (!h || !first) return;
        var text = first.textContent.trim();
        if (text.length > 160) text = text.slice(0, 157).replace(/\s+\S*$/, '') + '…';
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.className = 'news-card';
        a.href = src + (card.id ? '#' + card.id : '');
        var ver = document.createElement('p');
        ver.className = 'news-ver';
        var strong = document.createElement('strong');
        strong.textContent = h.textContent.trim();
        ver.appendChild(strong);
        if (i === 0) {
          var badge = document.createElement('span');
          badge.className = 'news-latest';
          badge.textContent = latestLabel;
          ver.appendChild(badge);
        }
        a.appendChild(ver);
        if (status) {
          var st = document.createElement('p');
          st.className = 'news-status';
          st.textContent = status.textContent.trim();
          a.appendChild(st);
        }
        var p = document.createElement('p');
        p.className = 'news-text';
        p.textContent = text;
        a.appendChild(p);
        var more = document.createElement('span');
        more.className = 'news-more';
        more.textContent = moreLabel + ' →';
        a.appendChild(more);
        li.appendChild(a);
        frag.appendChild(li);
      });
      if (frag.childNodes.length) { list.textContent = ''; list.appendChild(frag); }
    })
    .catch(function () { /* keep the static cards */ });
})();
