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
