(() => {
  const html = document.documentElement;

  // Theme toggle
  const themeToggle = document.getElementById("themeToggle");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
      html.setAttribute("data-theme", next);
      localStorage.setItem("bb-exec-theme", next);
    });
  }

  // Reading progress hairline
  const progressBar = document.getElementById("readingProgress");
  if (progressBar) {
    const update = () => {
      const top = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = `${height > 0 ? Math.min(100, (top / height) * 100) : 0}%`;
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  // Mobile nav
  const mobileBtn = document.getElementById("mobileMenuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (mobileBtn && mobileNav) {
    const close = () => {
      mobileNav.hidden = true;
      mobileBtn.setAttribute("aria-expanded", "false");
    };
    mobileBtn.addEventListener("click", () => {
      const open = !mobileNav.hidden;
      mobileNav.hidden = open;
      mobileBtn.setAttribute("aria-expanded", String(!open));
    });
    mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileNav.hidden) {
        close();
        mobileBtn.focus();
      }
    });
  }

  // Active nav link
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-desktop a");
  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${id}`));
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((s) => obs.observe(s));
  }

  // Independent engagements drawer
  const engagementsToggle = document.getElementById("engagementsToggle");
  const engagementsDrawer = document.getElementById("engagementsDrawer");
  if (engagementsToggle && engagementsDrawer) {
    const label = engagementsToggle.querySelector(".career-more-label");
    engagementsDrawer.addEventListener("toggle", () => {
      const open = engagementsDrawer.open;
      engagementsToggle.setAttribute("aria-expanded", String(open));
      if (label) label.textContent = open ? "Hide" : "View all 5";
    });
    engagementsToggle.addEventListener("click", () => {
      engagementsDrawer.open = !engagementsDrawer.open;
      if (engagementsDrawer.open) engagementsDrawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  // Career carousel dots (mobile)
  const careerTrack = document.querySelector(".career-timeline");
  const careerDots = document.querySelector(".career-dots");
  if (careerTrack && careerDots) {
    const cards = [...careerTrack.querySelectorAll(".career-row")];
    const dots = cards.map(() => careerDots.appendChild(document.createElement("span")));
    const sync = () => {
      const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
      const atEnd = careerTrack.scrollLeft + careerTrack.clientWidth >= careerTrack.scrollWidth - 4;
      const i = atEnd ? cards.length - 1 : Math.min(cards.length - 1, Math.round(careerTrack.scrollLeft / step));
      dots.forEach((d, n) => d.classList.toggle("is-active", n === i));
    };
    careerTrack.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  // Career timeline journey animation (desktop)
  const careerSection = document.getElementById("career");
  const careerTurn = careerTrack && careerTrack.querySelector(".career-turn");
  if (careerTrack && careerSection && careerTurn && "IntersectionObserver" in window) {
    const order = [...careerTrack.querySelectorAll(".career-row")].reverse();
    const lti = careerTurn.closest(".career-row");
    const desktopMq = window.matchMedia("(min-width: 1041px)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const NS = "http://www.w3.org/2000/svg";
    const make = (tag, attrs = {}) => {
      const node = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
      return node;
    };

    const svg = make("svg", { class: "career-anim-svg", "aria-hidden": "true", focusable: "false" });
    const defs = make("defs");
    const filter = make("filter", { id: "careerAnimGlow", filterUnits: "userSpaceOnUse" });
    filter.appendChild(make("feGaussianBlur", { stdDeviation: "3" }));
    defs.appendChild(filter);
    const layer = make("g");
    const glow = make("path", { class: "career-anim-glow", filter: "url(#careerAnimGlow)" });
    const trail = make("path", { class: "career-anim-trail" });
    const comet = make("path", { class: "career-anim-comet" });
    const head = make("g");
    head.append(
      make("circle", { class: "career-anim-halo", r: "11" }),
      make("path", { class: "career-anim-arrow", d: "M-6 -6.5 L7.5 0 L-6 6.5 L-2.5 0 Z" })
    );
    layer.append(glow, trail, comet, head);
    svg.append(defs, layer);

    const INTRO = 300, DWELL = 380, HOLD = 2500, FADE = 700, COMET = 70;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    let stops = [], arrivals = [], legs = [], len = 0, cycle = 0, fadeAt = 0;
    let elapsed = 0, last = 0, raf = 0, inView = false, lit = 0, angle = 180;

    const measure = () => {
      const o = careerTrack.getBoundingClientRect();
      const pts = order.map((row) => {
        const r = row.getBoundingClientRect();
        const box = getComputedStyle(row);
        const cs = getComputedStyle(row, "::before");
        return {
          x: r.left - o.left + parseFloat(box.borderLeftWidth) + parseFloat(cs.left) + parseFloat(cs.width) / 2,
          y: r.top - o.top + parseFloat(box.borderTopWidth) + parseFloat(cs.top) + parseFloat(cs.height) / 2,
        };
      });
      const lr = lti.getBoundingClientRect();
      const xR = lr.right - o.left - parseFloat(getComputedStyle(lti).borderRightWidth) - parseFloat(getComputedStyle(lti, "::after").right) - 1;
      const yT = careerTurn.getBoundingClientRect().top - o.top + 1;
      const xL = pts[3].x;
      const rT = Math.max(0, Math.min(11, pts[3].y - yT));
      const rB = 11;

      let cx = pts[0].x, cy = pts[0].y, total = 0;
      let d = `M${cx} ${cy}`;
      const dist = [0];
      const line = (x, y) => { total += Math.hypot(x - cx, y - cy); d += ` L${x} ${y}`; cx = x; cy = y; };
      const arc = (r, sweep, x, y) => {
        if (r <= 0) return;
        total += (Math.PI * r) / 2;
        d += ` A${r} ${r} 0 0 ${sweep} ${x} ${y}`;
        cx = x; cy = y;
      };
      for (let i = 1; i <= 3; i++) { line(pts[i].x, pts[i].y); dist.push(total); }
      line(xL, yT + rT);
      arc(rT, 1, xL + rT, yT);
      line(xR - rB, yT);
      arc(rB, 0, xR, yT - rB);
      line(xR, pts[4].y + rB);
      arc(rB, 0, xR - rB, pts[4].y);
      for (let i = 4; i < pts.length; i++) { line(pts[i].x, pts[i].y); dist.push(total); }

      [glow, trail, comet].forEach((p) => p.setAttribute("d", d));
      len = trail.getTotalLength();
      const scale = total ? len / total : 1;
      stops = dist.map((v) => v * scale);
      [glow, trail].forEach((p) => { p.style.strokeDasharray = `${len} ${len}`; });
      comet.style.strokeDasharray = `${COMET} ${len + COMET}`;
      svg.setAttribute("viewBox", `0 0 ${o.width} ${o.height}`);
      Object.entries({ x: -30, y: -30, width: o.width + 60, height: o.height + 60 })
        .forEach(([k, v]) => filter.setAttribute(k, v));

      arrivals = [INTRO];
      legs = [];
      for (let i = 0; i < stops.length - 1; i++) {
        const start = arrivals[i] + DWELL;
        const dur = Math.min(1900, Math.max(750, 600 + (stops[i + 1] - stops[i]) * 0.9));
        legs.push({ start, dur, from: stops[i], to: stops[i + 1] });
        arrivals.push(start + dur);
      }
      fadeAt = arrivals[arrivals.length - 1] + HOLD;
      cycle = fadeAt + FADE;
      elapsed %= cycle;
      render();
    };

    const clearLit = () => {
      order.forEach((row) => row.classList.remove("is-lit", "is-passing", "is-celebrate", "is-trail"));
      lit = 0;
    };

    const light = (i) => {
      const row = order[i];
      row.classList.remove("is-passing");
      void row.offsetWidth;
      row.classList.add("is-lit", i === order.length - 1 ? "is-celebrate" : "is-passing");
    };

    const render = () => {
      const t = elapsed;
      let pos = stops[0];
      for (const leg of legs) {
        if (t >= leg.start + leg.dur) pos = leg.to;
        else if (t >= leg.start) { pos = leg.from + (leg.to - leg.from) * ease((t - leg.start) / leg.dur); break; }
        else break;
      }
      [glow, trail].forEach((p) => { p.style.strokeDashoffset = String(len - pos); });
      comet.style.strokeDashoffset = String(COMET - pos);

      const a = trail.getPointAtLength(Math.max(0, pos - 1));
      const b = trail.getPointAtLength(Math.min(len, pos + 1));
      if (b.x !== a.x || b.y !== a.y) angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      const p = trail.getPointAtLength(pos);
      head.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${angle})`);

      const opacity = t < INTRO ? t / INTRO : t >= fadeAt ? Math.max(0, 1 - (t - fadeAt) / FADE) : 1;
      layer.style.opacity = String(opacity);

      if (t >= fadeAt) {
        if (lit) clearLit();
        return;
      }
      const due = arrivals.filter((at) => t >= at).length;
      if (due < lit) clearLit();
      while (lit < due) light(lit++);
    };

    const tick = (now) => {
      elapsed += Math.min(now - last, 100);
      last = now;
      if (elapsed >= cycle) {
        elapsed %= cycle;
        clearLit();
      }
      render();
      raf = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const play = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    // Tablet / mobile: light the cards in sequence without moving the carousel
    const dotEls = careerDots ? [...careerDots.children].reverse() : [];
    const C_INTRO = 500, C_STEP = 760, C_FILL = 420, C_HOLD = 3200, C_GAP = 900;
    let timers = [], dotLit = -1;

    const updateTrail = () => {
      if (!careerDots || !dotEls.length) return;
      const centre = (el) => el.offsetLeft + el.offsetWidth / 2;
      const to = careerDots.clientWidth - centre(dotEls[0]);
      careerDots.style.setProperty("--trail-to", `${to}px`);
      careerDots.style.setProperty("--trail-from", `${dotLit < 0 ? careerDots.clientWidth - to : centre(dotEls[dotLit])}px`);
    };

    const lightDot = (i) => {
      const dot = dotEls[i];
      if (!dot) return;
      dot.classList.remove("is-pinging");
      void dot.offsetWidth;
      dot.classList.add("is-lit", "is-pinging");
      dotLit = i;
      updateTrail();
    };

    const compactClear = () => {
      clearLit();
      dotEls.forEach((d) => d.classList.remove("is-lit", "is-pinging"));
      dotLit = -1;
      if (careerDots) careerDots.classList.remove("is-running");
      updateTrail();
    };

    const compactStop = () => {
      timers.forEach(clearTimeout);
      timers = [];
      compactClear();
    };

    const compactRun = () => {
      compactClear();
      if (careerDots) careerDots.classList.add("is-running");
      const at = (ms, fn) => timers.push(setTimeout(fn, ms));
      const reach = (i) => { light(i); lit = i + 1; lightDot(i); };
      at(C_INTRO, () => reach(0));
      for (let i = 1; i < order.length; i++) {
        const start = C_INTRO + i * C_STEP;
        at(start, () => order[i].classList.add("is-trail"));
        at(start + C_FILL, () => reach(i));
      }
      const end = C_INTRO + (order.length - 1) * C_STEP + C_FILL + C_HOLD;
      at(end, compactClear);
      at(end + C_GAP, () => { timers = []; compactRun(); });
    };

    const compactPlay = () => {
      if (!timers.length) compactRun();
    };

    if (careerDots) {
      careerTrack.addEventListener("scroll", updateTrail, { passive: true });
      careerDots.addEventListener("transitionend", updateTrail);
    }

    let mode = "";
    const sync = () => {
      const next = motionMq.matches ? "static" : desktopMq.matches ? "desktop" : "compact";
      if (next !== mode) {
        stop();
        compactStop();
        svg.remove();
        elapsed = 0;
        mode = next;
      }
      const active = inView && !document.hidden;
      if (mode === "desktop") {
        if (!svg.isConnected) careerTrack.appendChild(svg);
        measure();
        if (active) play();
        else stop();
      } else if (mode === "compact") {
        if (active) compactPlay();
        else compactStop();
      }
    };

    new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { threshold: 0.2 }
    ).observe(careerSection);

    let pending = 0;
    const remeasure = () => {
      if (pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        if (svg.isConnected) measure();
      });
    };
    if ("ResizeObserver" in window) new ResizeObserver(remeasure).observe(careerTrack);
    else window.addEventListener("resize", remeasure);
    [desktopMq, motionMq].forEach((mq) => mq.addEventListener("change", sync));
    document.addEventListener("visibilitychange", sync);
  }

  // Iceberg reveal
  const iceberg = document.querySelector(".what-visual");
  if (
    iceberg &&
    "IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    iceberg.classList.add("ice-anim");
    const iceObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          iceberg.classList.add("is-revealed");
          iceObs.disconnect();
        }
      },
      { threshold: 0.45 }
    );
    iceObs.observe(iceberg);
  }

  // Copy contact details
  document.querySelectorAll(".contact-copy-btn[data-copy]").forEach((btn) => {
    const defaultTitle = btn.getAttribute("title") || "";
    const defaultLabel = btn.getAttribute("aria-label") || "";
    let resetTimer;
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const value = btn.dataset.copy;
      const showCopied = () => {
        btn.classList.add("is-copied");
        btn.setAttribute("title", "Copied!");
        btn.setAttribute("aria-label", "Copied!");
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          btn.classList.remove("is-copied");
          btn.setAttribute("title", defaultTitle);
          btn.setAttribute("aria-label", defaultLabel);
        }, 2000);
      };
      try {
        await navigator.clipboard.writeText(value);
        showCopied();
      } catch {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showCopied();
      }
    });
  });

  // Dynamic year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
