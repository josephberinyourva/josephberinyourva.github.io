(() => {
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const menuBtn = document.getElementById("menu-btn");
  const nav = document.getElementById("nav-links");

  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  // Human mode (e-commerce) / Cyborg mode (automation)
  const modeButtons = document.querySelectorAll("[data-set-mode]");
  const status = document.getElementById("mode-status");
  const scan = document.querySelector(".mode-scan");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const defaultTitle = document.title;

  const applyMode = (mode, byUser) => {
    mode = mode === "cyborg" ? "cyborg" : "human";
    if (byUser && mode === "cyborg" && root.dataset.mode !== "cyborg" && scan && !reduceMotion) {
      scan.classList.remove("run");
      void scan.offsetWidth; // restart the sweep animation
      scan.classList.add("run");
    }
    root.dataset.mode = mode;
    modeButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setMode === mode)));
    if (themeColor) themeColor.content = mode === "cyborg" ? "#0a1118" : "#faf7f0";
    // The default load keeps the full title for search engines; the tab title follows the chosen mode
    if (mode === "cyborg") document.title = "Joseph Berin — AI Automation Specialist";
    else document.title = byUser ? "Joseph Berin — E-commerce VA" : defaultTitle;
    if (!byUser) return;
    try { localStorage.setItem("mode", mode); } catch (e) { /* private browsing */ }
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    history.replaceState(null, "", url);
    if (status) status.textContent = mode === "cyborg" ? "Cyborg mode: AI automation" : "Human mode: e-commerce support";
  };
  modeButtons.forEach((b) => b.addEventListener("click", () => applyMode(b.dataset.setMode, true)));
  applyMode(root.dataset.mode, false);

  const copyBtn = document.querySelector(".copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = "Email copied ✓";
      } catch {
        copyBtn.textContent = email;
      }
      setTimeout(() => { copyBtn.textContent = "Copy email address"; }, 2500);
    });
  }

  // Phones: show a sticky call button once the hero buttons scroll away; hide it near the contact section
  const cta = document.getElementById("mobile-cta");
  const watched = [...document.querySelectorAll(".hero-actions"), document.getElementById("contact"), document.querySelector(".site-footer")].filter(Boolean);
  if (cta && watched.length && "IntersectionObserver" in window) {
    const inView = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      cta.classList.toggle("show", inView.size === 0);
    });
    watched.forEach((el) => io.observe(el));
  }

  document.querySelectorAll(".year").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
