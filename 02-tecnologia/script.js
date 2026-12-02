// NEXO CLOUD — Modelo 02
(function () {
  "use strict";

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const header = document.getElementById("header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 30);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Menu mobile
  const menuBtn = document.getElementById("menuBtn");
  const nav = document.getElementById("nav");
  const closeMenu = () => {
    menuBtn.classList.remove("open");
    nav.classList.remove("open");
    document.body.style.overflow = "";
  };
  menuBtn.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    menuBtn.classList.toggle("open", open);
    nav.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));

  // Reveal
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // Toggle mensal / anual
  const billingBtn = document.getElementById("billingBtn");
  const prices = document.querySelectorAll(".price strong");
  const notes = document.querySelectorAll(".price-note");
  const cycles = document.querySelectorAll(".billing-toggle [data-cycle]");
  let annual = false;

  billingBtn.addEventListener("click", () => {
    annual = !annual;
    billingBtn.classList.toggle("on", annual);
    prices.forEach((el) => {
      el.textContent = annual ? el.dataset.yearly : el.dataset.monthly;
    });
    notes.forEach((el) => {
      el.textContent = annual ? el.dataset.yearly : el.dataset.monthly;
    });
    cycles.forEach((el) => {
      el.classList.toggle("active", el.dataset.cycle === (annual ? "anual" : "mensal"));
    });
  });

  // Accordion FAQ
  document.querySelectorAll(".acc-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      const body = item.querySelector(".acc-body");
      const isOpen = item.classList.contains("open");

      document.querySelectorAll(".acc-item").forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".acc-body").style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("open");
        body.style.maxHeight = body.scrollHeight + "px";
      }
    });
  });

  // Abre o primeiro item
  const first = document.querySelector(".acc-item.open .acc-body");
  if (first) first.style.maxHeight = first.scrollHeight + "px";
})();
