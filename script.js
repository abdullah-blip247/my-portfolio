(() => {
  const STORAGE_KEY = "portfolio-theme";
  const CONTACT_EMAIL = "abdullah@example.com"; // change this to your real email

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function setTheme(theme) {
    const isLight = theme === "light";
    document.documentElement.setAttribute("data-theme", isLight ? "light" : "dark");
    localStorage.setItem(STORAGE_KEY, isLight ? "light" : "dark");

    const btn = $(".mode-toggle");
    if (btn) {
      btn.setAttribute("aria-label", isLight ? "Toggle dark mode" : "Toggle light mode");
      const text = $(".mode-toggle-text", btn);
      if (text) text.textContent = isLight ? "Light" : "Dark";
    }
  }

  function getInitialTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
    const prefersLight = window.matchMedia?.("(prefers-color-scheme: light)")?.matches;
    return prefersLight ? "light" : "dark";
  }

  function initThemeToggle() {
    setTheme(getInitialTheme());
    const btn = $(".mode-toggle");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
      setTheme(current === "light" ? "dark" : "light");
    });
  }

  function initHeaderElevation() {
    const header = $(".site-header");
    if (!header) return;
    const onScroll = () => {
      header.dataset.elevate = window.scrollY > 6 ? "true" : "false";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initMobileNav() {
    const toggle = $(".nav-toggle");
    const nav = $(".site-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      document.body.dataset.menuOpen = open ? "true" : "false";
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }

    toggle.addEventListener("click", () => {
      const open = document.body.dataset.menuOpen === "true";
      setOpen(!open);
    });

    // Close after clicking a link (mobile)
    $$(".nav-link", nav).forEach((a) => {
      a.addEventListener("click", () => setOpen(false));
    });

    // Close on Escape
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });

    // Close on resize up
    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) setOpen(false);
    });
  }

  function initActiveNavLink() {
    const links = $$(".site-nav .nav-link");
    if (links.length === 0) return;

    const sectionIds = links
      .map((a) => a.getAttribute("href"))
      .filter((h) => h && h.startsWith("#"))
      .map((h) => h.slice(1));

    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (sections.length === 0) return;

    const linkById = new Map(sectionIds.map((id, i) => [id, links[i]]));

    const setActive = (id) => {
      links.forEach((a) => a.classList.remove("is-active"));
      const active = linkById.get(id);
      if (active) active.classList.add("is-active");
    };

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        setActive(visible.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: [0.1, 0.2, 0.35, 0.5] }
    );

    sections.forEach((s) => obs.observe(s));
  }

  function initYear() {
    const y = $("#year");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  function validateForm(values) {
    const errors = {};
    if (!values.name.trim()) errors.name = "Please enter your name.";
    if (!values.email.trim()) errors.email = "Please enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Please enter a valid email.";
    if (!values.message.trim()) errors.message = "Please write a short message.";
    return errors;
  }

  function setFieldError(name, msg) {
    const hint = document.querySelector(`[data-error-for="${name}"]`);
    if (hint) hint.textContent = msg || "";
  }

  function initContactForm() {
    const form = $("#contactForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const values = {
        name: $("#name")?.value ?? "",
        email: $("#email")?.value ?? "",
        message: $("#message")?.value ?? "",
      };

      const errors = validateForm(values);
      ["name", "email", "message"].forEach((k) => setFieldError(k, errors[k]));
      if (Object.keys(errors).length) return;

      const subject = encodeURIComponent(`Portfolio message from ${values.name}`);
      const body = encodeURIComponent(`Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}\n`);
      window.location.href = `mailto:${encodeURIComponent(CONTACT_EMAIL)}?subject=${subject}&body=${body}`;
      form.reset();
    });

    // Clear errors on input
    ["name", "email", "message"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => setFieldError(id, ""));
    });
  }

  initThemeToggle();
  initHeaderElevation();
  initMobileNav();
  initActiveNavLink();
  initYear();
  initContactForm();
})();

