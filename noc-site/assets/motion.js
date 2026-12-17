/* ===== Tech motion layer (IT department) =====
   Kept apart from src.html; build.cjs injects it before </body>.
   Every effect is decoration only: the page works the same without it, and
   reduced-motion users get none of the moving parts. */
(() => {
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const PAL = ["#1f6fd6", "#5fd4ff", "#c8146a", "#7a5af8", "#0e9f8e", "#f5a623"];

  /* ---------- 1. boot screen: the department's systems come online ---------- */
  function boot() {
    let seen = false;
    try { seen = sessionStorage.getItem("mx-boot") === "1"; sessionStorage.setItem("mx-boot", "1"); } catch (e) {}
    if (RM || seen) return;
    const logo = $(".brand img");
    const el = document.createElement("div");
    el.className = "mx-boot"; el.setAttribute("aria-hidden", "true");
    // circuit traces drawn from the edges towards the centre
    const traces = [
      "M0 120H180l40 40H420", "M0 520H140l60-60H380", "M1200 160H1010l-40 40H800",
      "M1200 560H1060l-50-50H840", "M600 0V110l-40 40V230", "M600 800V680l40-40V590",
      "M0 330H260", "M1200 400H950"
    ];
    const ends = [[420, 160], [380, 460], [800, 200], [840, 510], [560, 230], [640, 590], [260, 330], [950, 400]];
    el.innerHTML =
      `<svg class="circ" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">${traces.map((d, i) =>
        `<path d="${d}" style="--l:700;--d:${i * 60}ms"/>`).join("")}${ends.map(([x, y], i) =>
        `<circle cx="${x}" cy="${y}" r="4" style="--d:${700 + i * 60}ms"/>`).join("")}</svg>
       <div class="bx">${logo ? `<img src="${logo.src}" alt="">` : ""}
        <div class="mx-bar"><i></i></div>
        <ul>${["أكاديميتي", "طموحي", "الشبكة", "الأمن"].map((t, i) =>
          `<li style="--d:${350 + i * 220}ms">${t}<b>✓</b></li>`).join("")}</ul></div>
       <span class="skip">اضغط للتخطي</span>`;
    document.body.appendChild(el);
    let done = false;
    const end = () => {
      if (done) return; done = true;
      el.classList.add("out");
      setTimeout(() => el.remove(), 600);
      // the handwritten title started under the boot screen; write it again now it is visible
      if ($("#p-home.show") && typeof handTitle === "function") try { handTitle(); } catch (e) {}
    };
    el.addEventListener("click", end);
    addEventListener("keydown", end, { once: true });
    setTimeout(end, 1500);
  }

  /* ---------- 2. hero network: platforms linked, data packets moving between them ---------- */
  function heroNet() {
    const hero = $(".hero");
    if (!hero || RM || !window.CanvasRenderingContext2D) return;
    const cv = document.createElement("canvas");
    cv.className = "mx-net"; cv.setAttribute("aria-hidden", "true");
    hero.prepend(cv);
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, nodes = [], packets = [], vis = true, raf = 0, mouse = null;
    const LINK = 150;
    function size() {
      const r = hero.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(14, Math.min(55, Math.round(W * H / 15000)));
      nodes = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18,
        r: Math.random() < .15 ? 2.6 : 1.4, hub: Math.random() < .15
      }));
      packets = [];
    }
    function spawn() {
      const a = nodes[Math.random() * nodes.length | 0];
      const near = nodes.filter(b => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < LINK);
      if (!near.length) return;
      packets.push({ a, b: near[Math.random() * near.length | 0], t: 0, s: .008 + Math.random() * .012, c: PAL[Math.random() * PAL.length | 0] });
    }
    function frame() {
      raf = 0;
      if (!vis || document.hidden) return;
      ctx.clearRect(0, 0, W, H);
      for (const p of nodes) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
      }
      // links
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > LINK) continue;
        let al = (1 - d / LINK) * .22;
        if (mouse) { const m = Math.hypot((a.x + b.x) / 2 - mouse.x, (a.y + b.y) / 2 - mouse.y); if (m < 160) al += (1 - m / 160) * .35; }
        ctx.strokeStyle = `rgba(111,168,214,${(al*1.5).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      // nodes
      for (const p of nodes) {
        let glow = 0;
        if (mouse) { const m = Math.hypot(p.x - mouse.x, p.y - mouse.y); if (m < 160) glow = 1 - m / 160; }
        ctx.fillStyle = p.hub ? `rgba(95,212,255,${.55 + glow * .45})` : `rgba(160,195,230,${.35 + glow * .5})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + glow * 1.5, 0, 6.283); ctx.fill();
      }
      // packets: a bright head with a short tail, travelling along a link
      if (packets.length < 9 && Math.random() < .08) spawn();
      packets = packets.filter(k => (k.t += k.s) < 1);
      for (const k of packets) {
        const x = k.a.x + (k.b.x - k.a.x) * k.t, y = k.a.y + (k.b.y - k.a.y) * k.t;
        const tx = k.a.x + (k.b.x - k.a.x) * Math.max(0, k.t - .18), ty = k.a.y + (k.b.y - k.a.y) * Math.max(0, k.t - .18);
        const g = ctx.createLinearGradient(tx, ty, x, y);
        g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, k.c);
        ctx.strokeStyle = g; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.shadowColor = k.c; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 6.283); ctx.fill();
        ctx.shadowBlur = 0;
      }
      raf = requestAnimationFrame(frame);
    }
    const go = () => { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(frame); };
    size();
    new ResizeObserver(() => { size(); go(); }).observe(hero);
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; go(); }).observe(hero);
    document.addEventListener("visibilitychange", go);
    hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; }, { passive: true });
    hero.addEventListener("pointerleave", () => mouse = null);
    requestAnimationFrame(() => cv.classList.add("on"));
    go();
  }

  /* ---------- 3. tab indicator that slides between tabs ---------- */
  function tabRail() {
    const nav = $("#tabs");
    if (!nav) return;
    const ind = document.createElement("i");
    ind.className = "mx-ind"; ind.setAttribute("aria-hidden", "true");
    nav.appendChild(ind); nav.classList.add("mx-rail");
    let last = null;
    const place = (animate) => {
      const t = $('.tab[aria-selected="true"]', nav);
      if (!t) return;
      const pad = 14, w = Math.max(10, t.offsetWidth - pad * 2);
      if (!animate) ind.style.transition = "none";
      ind.style.width = w + "px";
      ind.style.transform = `translateX(${t.offsetLeft + pad}px)`;
      if (!animate) { void ind.offsetWidth; ind.style.transition = ""; }
      if (animate && last && last !== t && !RM) { ind.classList.remove("move"); void ind.offsetWidth; ind.classList.add("move"); }
      last = t;
    };
    place(false);
    new MutationObserver(() => place(true)).observe(nav, { subtree: true, attributes: true, attributeFilter: ["aria-selected"] });
    addEventListener("resize", () => place(false));
    document.fonts && document.fonts.ready.then(() => place(false));
  }

  /* ---------- 4. scroll progress under the header ---------- */
  function progress() {
    const head = $("header");
    if (!head) return;
    const bar = document.createElement("i");
    bar.className = "mx-prog"; bar.setAttribute("aria-hidden", "true");
    head.appendChild(bar);
    let tick = false;
    const upd = () => {
      tick = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
    };
    addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener("resize", upd); upd();
  }

  /* ---------- 5. panel change: scan beam + content arriving in order ---------- */
  function panels() {
    const scan = document.createElement("div");
    scan.className = "mx-scan"; scan.setAttribute("aria-hidden", "true");
    document.body.appendChild(scan);
    const enter = (p) => {
      if (RM) return;
      [...p.children].forEach((c, i) => c.style.setProperty("--mxi", Math.min(i, 10)));
      p.classList.remove("mx-in"); void p.offsetWidth; p.classList.add("mx-in");
      clearTimeout(p._mx); p._mx = setTimeout(() => p.classList.remove("mx-in"), 1500);
      scan.classList.remove("go"); void scan.offsetWidth; scan.classList.add("go");
      heads();
    };
    $$(".panel").forEach(p => {
      let was = p.classList.contains("show");
      new MutationObserver(() => {
        const now = p.classList.contains("show");
        if (now && !was) enter(p);
        was = now;
      }).observe(p, { attributes: true, attributeFilter: ["class"] });
    });
  }

  /* ---------- 6. section headings: circuit trace when they come into view ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("mx-on"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -10% 0px" }) : null;
  function heads() {
    $$(".ph-h:not([data-mx])").forEach(h => { h.dataset.mx = "1"; if (io && !RM) io.observe(h); else h.classList.add("mx-on"); });
  }

  function init() {
    boot(); heroNet(); tabRail(); progress(); panels(); heads();
    // headings rendered later (edit mode, filters) get the trace too
    const m = $("main");
    if (m) { let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(heads, 120); }).observe(m, { childList: true, subtree: true }); }
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
