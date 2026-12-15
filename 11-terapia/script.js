// 10 · TERAPIA — Caroline Belo
(function () {
  "use strict";

  /* Número do WhatsApp: DDI + DDD + número, apenas dígitos */
  const WHATSAPP = "5519997671134";

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header ---------- */
  const header = document.getElementById("header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 12);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Menu mobile ---------- */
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

  /* ---------- FAQ: mantém apenas uma aberta ---------- */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Reveal ---------- */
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
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Depoimentos: carrossel lateral ---------- */
  const track = document.getElementById("storiesTrack");
  if (track) {
    const cards = Array.from(track.querySelectorAll(".story"));
    const prevBtn = document.getElementById("storiesPrev");
    const nextBtn = document.getElementById("storiesNext");
    const progressBar = document.getElementById("storiesProgress");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* Entrada em cascata, como mensagens chegando */
    if ("IntersectionObserver" in window && !reduceMotion.matches) {
      track.classList.add("armed");
      const storyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            track.classList.add("in");
            storyObserver.disconnect();
          });
        },
        { threshold: 0.2 }
      );
      storyObserver.observe(track);
    }

    const gap = () =>
      parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 18;
    const step = () => {
      const card = cards[0];
      return card ? card.getBoundingClientRect().width + gap() : track.clientWidth;
    };
    const maxScroll = () => track.scrollWidth - track.clientWidth;
    const behavior = () => (reduceMotion.matches ? "auto" : "smooth");

    const updateCarousel = () => {
      const max = maxScroll();
      if (prevBtn) prevBtn.disabled = track.scrollLeft <= 4;
      if (nextBtn) nextBtn.disabled = track.scrollLeft >= max - 4;
      if (progressBar) {
        const ratio = max > 4 ? track.scrollLeft / max : 0;
        progressBar.style.transform = `scaleX(${Math.max(0.06, ratio)})`;
      }
    };

    const go = (dir) => {
      if (dir > 0 && track.scrollLeft >= maxScroll() - 4) {
        track.scrollTo({ left: 0, behavior: behavior() });
        return;
      }
      track.scrollBy({ left: dir * step(), behavior: behavior() });
    };

    let ticking = false;
    track.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          updateCarousel();
          ticking = false;
        });
      },
      { passive: true }
    );
    window.addEventListener("resize", updateCarousel);

    if (prevBtn) prevBtn.addEventListener("click", () => go(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => go(1));

    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      }
    });

    /* Avanço automático, pausado ao interagir e fora de vista */
    let timer = null;
    let isVisible = false;
    const stopAuto = () => {
      if (timer) window.clearInterval(timer);
      timer = null;
    };
    const startAuto = () => {
      stopAuto();
      if (
        !isVisible ||
        reduceMotion.matches ||
        !window.matchMedia("(hover: hover)").matches ||
        maxScroll() <= 4
      ) {
        return;
      }
      timer = window.setInterval(() => go(1), 8000);
    };
    ["pointerenter", "focusin", "touchstart"].forEach((evt) =>
      track.addEventListener(evt, stopAuto, { passive: true })
    );
    ["pointerleave", "focusout"].forEach((evt) =>
      track.addEventListener(evt, startAuto)
    );
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAuto();
      else startAuto();
    });
    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", startAuto);
    }

    if ("IntersectionObserver" in window) {
      const autoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (isVisible) startAuto();
            else stopAuto();
          });
        },
        { threshold: 0.35 }
      );
      autoObserver.observe(track);
    }

    updateCarousel();
  }

  /* ---------- Formulário → WhatsApp ---------- */
  const form = document.getElementById("contactForm");
  const note = document.getElementById("formNote");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const message = [
      "Olá, Caroline! Vim pelo site e gostaria de conversar.",
      "",
      `*Nome:* ${data.get("nome")}`,
      `*WhatsApp:* ${data.get("whatsapp")}`,
      `*E-mail:* ${data.get("email")}`,
      `*Assunto:* ${data.get("assunto")}`,
      "",
      `*Mensagem:* ${data.get("mensagem") || "—"}`,
    ].join("\n");

    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
    note.textContent = "Tudo certo! Se o WhatsApp não abriu, verifique o bloqueador de pop-ups.";
    note.classList.add("success");
  });
})();
