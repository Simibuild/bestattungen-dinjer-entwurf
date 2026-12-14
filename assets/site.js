(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hdr = document.getElementById('hdr');

  /* Header-Schatten + aktiver Menüpunkt auf der Startseite */
  var links = document.querySelectorAll('.navlink[data-sec]');
  function onScroll(){
    hdr.classList.toggle('scrolled', window.scrollY > 20);
    if (!links.length) return;
    var cur = 'top';
    links.forEach(function(a){ var el = document.getElementById(a.dataset.sec); if (el && el.getBoundingClientRect().top < 140) cur = a.dataset.sec; });
    links.forEach(function(a){ a.classList.toggle('active', a.dataset.sec === cur); });
  }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  /* Mobiles Menü */
  var btn = document.getElementById('menuBtn'), mnav = document.getElementById('mobileNav');
  btn.addEventListener('click', function(){ var open = mnav.classList.toggle('hidden') === false; btn.setAttribute('aria-expanded', open); });
  mnav.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ mnav.classList.add('hidden'); btn.setAttribute('aria-expanded', false); }); });

  /* Reveal beim Scrollen */
  var rev = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) { rev.forEach(function(e){ e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, {threshold: 0.12, rootMargin: '0px 0px -40px 0px'});
    rev.forEach(function(e){ io.observe(e); });
  }

  /* Karussells */
  document.querySelectorAll('.track-prev, .track-next').forEach(function(b){
    b.addEventListener('click', function(){
      var t = document.getElementById(b.dataset.track);
      var step = t.firstElementChild.getBoundingClientRect().width + 24;
      t.scrollBy({left: b.classList.contains('track-next') ? step : -step, behavior: reduce ? 'auto' : 'smooth'});
    });
  });

  /* Videotour: YouTube erst nach Klick laden */
  var vb = document.getElementById('videoBtn');
  if (vb) vb.addEventListener('click', function(){
    document.getElementById('video').innerHTML = '<iframe class="absolute inset-0 h-full w-full" src="https://www.youtube-nocookie.com/embed/AAYRJ9p0GJM?autoplay=1&rel=0" title="Videotour Bestattungshaus Dinjer" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  });

  /* Scroll-Effekt: Kerze entzündet sich beim Scrollen */
  var sec = document.getElementById('kerze');
  if (!sec) return;
  var cv = document.getElementById('kerze-canvas'), fb = document.getElementById('kerze-fallback');
  var cap = document.getElementById('kerze-cap'), txt = document.getElementById('kerze-txt');
  var base = sec.dataset.frames, FN = parseInt(sec.dataset.count, 10);
  var frames = new Array(FN), cur = 0, target = 0, ctx = cv.getContext('2d');
  function load(i){ var im = new Image(); im.onload = function(){ frames[i] = im; if (i === 0) { fb.style.display = 'none'; size(); } }; im.src = base + 'f_' + String(i + 1).padStart(3, '0') + '.webp'; }
  load(0);
  function loadRest(){ for (var i = 1; i < FN; i++) load(i); }
  if ('IntersectionObserver' in window) { var lio = new IntersectionObserver(function(es){ if (es[0].isIntersecting){ loadRest(); lio.disconnect(); } }, {rootMargin: '150% 0px'}); lio.observe(sec); } else loadRest();
  function size(){ var d = Math.min(window.devicePixelRatio || 1, 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; ctx.setTransform(d,0,0,d,0,0); draw(); }
  function draw(){
    var k = Math.round(cur), img = frames[k];
    if (!img) { for (var j = k; j >= 0; j--) { if (frames[j]) { img = frames[j]; break; } } }
    if (!img) return;
    /* Bild beginnt unter dem fixierten Header, damit die Flamme nie verdeckt wird */
    var top = hdr.offsetHeight, w = cv.clientWidth, h = cv.clientHeight - top;
    var s, dw, dh, x, y;
    if (w < 768) {
      dh = h * 0.62; s = dh / img.height; dw = img.width * s;
      x = Math.min(0, Math.max(w - dw, w * 0.5 - dw * 0.6)); y = top + h - dh;
    } else {
      s = Math.max(w / img.width, h / img.height); dw = img.width * s; dh = img.height * s;
      x = (w - dw) / 2; y = top + (h - dh) / 2;
    }
    ctx.fillStyle = '#04151F'; ctx.fillRect(0, 0, w, cv.clientHeight);
    ctx.drawImage(img, x, y, dw, dh);
    if (w < 768) { var g = ctx.createLinearGradient(0, y, 0, y + 80); g.addColorStop(0, '#04151F'); g.addColorStop(1, 'rgba(4,21,31,0)'); ctx.fillStyle = g; ctx.fillRect(0, y, w, 80); }
  }
  function onK(){
    var r = sec.getBoundingClientRect(), total = sec.offsetHeight - window.innerHeight;
    var p = Math.min(Math.max(-r.top / total, 0), 1);
    target = reduce ? FN - 1 : p * (FN - 1);
    cap.style.opacity = String(Math.max(0, 1 - p * 5));
    var t = Math.max(0, Math.min(1, (p - 0.45) / 0.3));
    txt.style.opacity = reduce ? '1' : String(t);
    txt.style.transform = reduce ? 'none' : 'translateY(' + (1 - t) * 24 + 'px)';
  }
  function loop(){ var d = target - cur; if (Math.abs(d) > 0.01) { cur += d * 0.2; draw(); } else if (cur !== target) { cur = target; draw(); } requestAnimationFrame(loop); }
  window.addEventListener('scroll', onK, {passive:true});
  window.addEventListener('resize', function(){ size(); onK(); });
  onK(); cur = target; size(); requestAnimationFrame(loop);
})();
