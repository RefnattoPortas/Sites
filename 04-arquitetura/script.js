// ATELIÊ NORTE — Modelo 04
(function () {
  "use strict";

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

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
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // Preview flutuante dos projetos
  const preview = document.getElementById("projectPreview");
  const rows = document.querySelectorAll(".project-row");
  const canHover = window.matchMedia("(hover:hover) and (min-width:1001px)").matches;

  if (canHover && preview) {
    rows.forEach((row) => {
      row.addEventListener("mouseenter", () => {
        preview.style.backgroundImage = `url("${row.dataset.img}")`;
        preview.classList.add("on");
      });
      row.addEventListener("mouseleave", () => preview.classList.remove("on"));
      row.addEventListener("mousemove", (e) => {
        preview.style.left = e.clientX + "px";
        preview.style.top = e.clientY + "px";
      });
    });
  }

  // Formulário (demonstração)
  const form = document.getElementById("contactForm");
  const note = document.getElementById("formNote");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    note.textContent = "Mensagem enviada. O Ateliê Norte responderá pessoalmente em até 2 dias úteis.";
    note.classList.add("success");
    form.reset();
  });
})();
