/* ============================================================
   LONSI CONSTRUCTION — Shared JS
   Nav behaviour, scroll reveals, mobile menu.
   (Hero fly-through logic lives inline on index.html)
   ============================================================ */
document.documentElement.classList.add('js-ready');

document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');

  /* Navbar background.
     Home page has a #heroEnd sentinel right after the hero: the nav stays
     transparent (light text) over the ENTIRE hero, and turns solid light only
     once that sentinel passes the top of the viewport (i.e. the hero is done).
     Inner pages have no sentinel, so the nav turns solid after 40px. */
  const sentinel = document.getElementById('heroEnd');

  if (sentinel && 'IntersectionObserver' in window) {
    const navH = 76;
    const io = new IntersectionObserver((entries) => {
      // sentinel is above the fold (scrolled past) => hero done => solid nav
      const passed = entries[0].boundingClientRect.top <= navH;
      nav?.classList.toggle('scrolled', passed && !entries[0].isIntersecting);
    }, { rootMargin: `-${navH}px 0px 0px 0px`, threshold: 0 });
    io.observe(sentinel);

    // Fallback scroll check (covers fast jumps and initial state)
    const check = () => {
      const r = sentinel.getBoundingClientRect();
      nav?.classList.toggle('scrolled', r.top <= navH);
    };
    check();
    window.addEventListener('scroll', check, { passive:true });
    window.addEventListener('resize', check, { passive:true });
  } else {
    const onScroll = () => nav?.classList.toggle('scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive:true });
  }

  /* Mobile menu */
  toggle?.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  links?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded','false');
  }));

  /* Scroll reveal via IntersectionObserver (works even without GSAP) */
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          const el = e.target;
          const delay = parseFloat(el.dataset.delay || 0);
          setTimeout(() => el.classList.add('in'), delay * 1000);
          io.unobserve(el);
        }
      });
    }, { threshold:0.08, rootMargin:'0px 0px -6% 0px' });
    reveals.forEach(el => io.observe(el));

    // Reveal anything already in view on load (covers above-the-fold + no-scroll pages)
    const revealInView = () => {
      const vh = window.innerHeight;
      reveals.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.96 && r.bottom > 0) el.classList.add('in');
      });
    };
    requestAnimationFrame(revealInView);
    window.addEventListener('load', revealInView);
    // Safety net: never leave content invisible — force-reveal after 2.5s
    setTimeout(() => reveals.forEach(el => el.classList.add('in')), 2500);
  }

  /* Footer year */
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* Sub-page header embers (floating golden particles over the pattern) */
  const embCanvas = document.querySelector('.ph-embers');
  if (embCanvas && !reduced){
    const ctx = embCanvas.getContext('2d');
    const host = embCanvas.parentElement;
    let W, H, parts = [];
    const rnd = (a,b) => a + Math.random()*(b-a);
    function resize(){
      W = embCanvas.width = host.offsetWidth;
      H = embCanvas.height = host.offsetHeight;
      const count = Math.min(38, Math.floor(W/44));
      parts = [];
      for (let i=0;i<count;i++){
        parts.push({ x:rnd(0,W), y:rnd(0,H), r:rnd(.5,2), s:rnd(.12,.4), a:rnd(.15,.7), tw:rnd(0,Math.PI*2) });
      }
    }
    function draw(){
      ctx.clearRect(0,0,W,H);
      for (const p of parts){
        p.y -= p.s; p.tw += 0.02; p.x += Math.sin(p.tw)*0.2;
        if (p.y < -6){ p.y = H+6; p.x = rnd(0,W); }
        const flick = 0.55 + Math.sin(p.tw*1.6)*0.35;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(224,158,90,'+(p.a*flick).toFixed(2)+')';
        ctx.shadowColor = 'rgba(224,158,90,.7)'; ctx.shadowBlur = 7;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    resize();
    window.addEventListener('resize', resize, { passive:true });
    setTimeout(() => { resize(); draw(); }, 60);
  }
});
