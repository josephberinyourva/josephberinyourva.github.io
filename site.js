(() => {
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
  const watched = [document.querySelector(".hero-actions"), document.getElementById("contact"), document.querySelector(".site-footer")].filter(Boolean);
  if (cta && watched.length && "IntersectionObserver" in window) {
    const inView = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      cta.classList.toggle("show", inView.size === 0);
    });
    watched.forEach((el) => io.observe(el));
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
