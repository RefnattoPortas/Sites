// MERIDIAN CONSULTORIA — Modelo 01
(function () {
  "use strict";

  // Ano dinâmico
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Header com fundo ao rolar
  const header = document.getElementById("header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Menu mobile
  const menuBtn = document.getElementById("menuBtn");
  const nav = document.getElementById("nav");
  const closeMenu = () => {
    menuBtn.classList.remove("open");
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };
  menuBtn.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    menuBtn.classList.toggle("open", open);
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  });
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));

  // Reveal on scroll
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // Contadores
  const counters = document.querySelectorAll("[data-count]");
  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const duration = 1500;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            co.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => co.observe(el));
  } else {
    counters.forEach((el) => (el.textContent = el.dataset.count + (el.dataset.suffix || "")));
  }

  // Slider de depoimentos
  const quotes = Array.from(document.querySelectorAll(".quote"));
  let current = 0;
  const showQuote = (index) => {
    quotes[current].classList.remove("active");
    current = (index + quotes.length) % quotes.length;
    quotes[current].classList.add("active");
  };
  document.getElementById("prevQuote").addEventListener("click", () => showQuote(current - 1));
  document.getElementById("nextQuote").addEventListener("click", () => showQuote(current + 1));
  setInterval(() => showQuote(current + 1), 8000);

  // Formulário (demonstração)
  const form = document.getElementById("contactForm");
  const note = document.getElementById("formNote");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    note.textContent = "Mensagem enviada! Nossa equipe entrará em contato em até 1 dia útil.";
    note.classList.add("success");
    form.reset();
  });
})();
