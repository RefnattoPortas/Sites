// 16 · TERAPIA — Caroline Belo
(function () {
  "use strict";

  const cfg = window.TERAPIA_CONFIG || {};
  const WHATSAPP = String(cfg.whatsapp || "5519997671134").replace(/\D/g, "");
  const supabaseUrl = String(cfg.supabaseUrl || "").trim();
  const supabaseAnonKey = String(cfg.supabaseAnonKey || "").trim();
  const hasSupabase = Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    window.supabase &&
    typeof window.supabase.createClient === "function"
  );
  const db = hasSupabase
    ? window.supabase.createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
      })
    : null;

  const $ = (selector, root = document) => root.querySelector(selector);

  const setBusy = (button, busy, label) => {
    if (!button) return;
    if (busy) {
      button.dataset.originalHtml = button.innerHTML;
      button.textContent = label;
      button.disabled = true;
    } else {
      if (button.dataset.originalHtml) button.innerHTML = button.dataset.originalHtml;
      button.disabled = false;
    }
  };

  const setNote = (element, message, type) => {
    if (!element) return;
    element.textContent = message;
    element.classList.remove("success", "error");
    if (type) element.classList.add(type);
  };

  let toastTimer = null;
  const showToast = (title, message, type = "success") => {
    const toast = document.getElementById("contactToast");
    if (!toast) return;
    toast.replaceChildren();
    const icon = document.createElement("span");
    icon.className = "toast-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = type === "warn" ? "!" : "✓";
    const copy = document.createElement("span");
    copy.className = "toast-copy";
    const strong = document.createElement("strong");
    strong.textContent = title;
    const detail = document.createElement("span");
    detail.textContent = message;
    copy.append(strong, detail);
    toast.append(icon, copy);
    toast.className = `site-toast show ${type}`;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("show");
    }, 6500);
  };

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header ---------- */
  const header = document.getElementById("header");
  if (header) {
    const syncHeaderOffset = () => {
      const bottom = Math.max(0, Math.round(header.getBoundingClientRect().bottom));
      document.documentElement.style.setProperty("--header-bottom", `${bottom}px`);
    };
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 12);
      syncHeaderOffset();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", syncHeaderOffset);
  }

  /* ---------- Menu mobile ---------- */
  const menuBtn = document.getElementById("menuBtn");
  const nav = document.getElementById("nav");
  if (menuBtn && nav) {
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
  }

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

  /* ---------- Depoimentos ---------- */
  const track = document.getElementById("storiesTrack");
  let carouselReady = false;

  const initialOf = (name) => {
    const match = String(name || "").trim().match(/[A-Za-zÀ-ÿ0-9]/);
    return match ? match[0].toUpperCase() : "•";
  };

  const createStoryCard = (item) => {
    const article = document.createElement("article");
    article.className = "story";

    const head = document.createElement("div");
    head.className = "story-head";

    const avatar = document.createElement("span");
    avatar.className = "story-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = initialOf(item.display_name);

    const who = document.createElement("div");
    who.className = "story-who";
    const strong = document.createElement("strong");
    strong.textContent = item.display_name;
    const small = document.createElement("small");
    small.textContent = item.service;
    who.append(strong, small);

    const quote = document.createElement("span");
    quote.className = "story-quote";
    quote.setAttribute("aria-hidden", "true");
    quote.textContent = "“";

    head.append(avatar, who, quote);

    const message = document.createElement("p");
    message.textContent = item.message;

    const tag = document.createElement("span");
    tag.className = "story-tag";
    tag.textContent = item.age ? `${item.age} anos · ${item.service}` : item.service;

    article.append(head, message, tag);
    return article;
  };

  function openStoryModal() {
    const modal = document.getElementById("storyModal");
    if (!modal) return;
    openStoryModal.lastFocused = document.activeElement;
    const note = document.getElementById("storyNote");
    if (note) {
      note.textContent = "Seu recado não aparece imediatamente. Ele passa pela aprovação antes de ser publicado.";
      note.classList.remove("success", "error");
    }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const first = modal.querySelector(
      "#storyForm input:not([type=hidden]):not([tabindex='-1']), #storyForm select, #storyForm textarea"
    );
    window.setTimeout(() => {
      if (first) first.focus();
    }, 40);
  }

  function closeStoryModal() {
    const modal = document.getElementById("storyModal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    const last = openStoryModal.lastFocused;
    if (last && typeof last.focus === "function") last.focus();
  }

  const createEmptyStory = () => {
    const article = document.createElement("article");
    article.className = "story story-empty";
    const title = document.createElement("h3");
    title.textContent = "Os recados aparecerão aqui.";
    const text = document.createElement("p");
    text.textContent = "Assim que a Caroline aprovar os primeiros relatos, eles ficam disponíveis neste espaço.";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Deixar o primeiro recado";
    button.addEventListener("click", openStoryModal);
    article.append(title, text, button);
    return article;
  };

  const initCarousel = () => {
    if (!track || carouselReady) return;
    carouselReady = true;

    const cards = Array.from(track.querySelectorAll(".story"));
    const prevBtn = document.getElementById("storiesPrev");
    const nextBtn = document.getElementById("storiesNext");
    const progressBar = document.getElementById("storiesProgress");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!cards.length) {
      if (prevBtn) prevBtn.disabled = true;
      if (nextBtn) nextBtn.disabled = true;
      return;
    }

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
      if (!cards.length) return;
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

    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      }
    });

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
    ["pointerenter", "focusin", "touchstart"].forEach((event) =>
      track.addEventListener(event, stopAuto, { passive: true })
    );
    ["pointerleave", "focusout"].forEach((event) =>
      track.addEventListener(event, startAuto)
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
  };

  const renderStories = (items) => {
    if (!track) return;
    track.innerHTML = "";
    if (!items.length) {
      track.append(createEmptyStory());
    } else {
      items.forEach((item) => track.append(createStoryCard(item)));
    }
    initCarousel();
  };

  const loadStories = async () => {
    if (!track) return;
    if (!db) {
      renderStories([]);
      return;
    }
    const { data, error } = await db
      .from("public_testimonials")
      .select("id, display_name, age, service, message, approved_at")
      .order("approved_at", { ascending: false })
      .limit(30);
    if (error) {
      console.warn("Depoimentos:", error.message);
      renderStories([]);
      return;
    }
    renderStories(data || []);
  };

  const storyOpen = document.getElementById("storyOpen");
  if (storyOpen) storyOpen.addEventListener("click", openStoryModal);

  const storyModal = document.getElementById("storyModal");
  if (storyModal) {
    storyModal.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-story]")) closeStoryModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !storyModal.hidden) closeStoryModal();
      if (event.key !== "Tab" || storyModal.hidden) return;
      const focusables = Array.from(
        storyModal.querySelectorAll("button, input:not([type=hidden]), select, textarea, a[href]")
      ).filter((el) => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  const storyForm = document.getElementById("storyForm");
  const storyNote = document.getElementById("storyNote");
  if (storyForm) {
    storyForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      setNote(storyNote, "", "");

      if (!storyForm.checkValidity()) {
        storyForm.reportValidity();
        return;
      }

      const data = new FormData(storyForm);
      if (String(data.get("website") || "").trim()) return;

      const payload = {
        display_name: String(data.get("display_name") || "").trim(),
        age: data.get("age") ? Number(data.get("age")) : null,
        service: String(data.get("service") || "").trim(),
        message: String(data.get("message") || "").trim(),
        contact: String(data.get("contact") || "").trim(),
        consent: data.get("consent") === "on"
      };

      if (!payload.consent) {
        setNote(storyNote, "É necessário autorizar a publicação para enviar o recado.", "error");
        return;
      }

      if (!hasSupabase) {
        setNote(storyNote, "O envio de recados ainda não está configurado. Fale com a Caroline pelo WhatsApp.", "error");
        return;
      }

      const button = storyForm.querySelector('button[type="submit"]');
      setBusy(button, true, "Enviando...");
      const { error } = await db.from("testimonial_submissions").insert(payload);
      setBusy(button, false);

      if (error) {
        console.error(error);
        setNote(storyNote, "Não foi possível enviar agora. Tente novamente em instantes ou fale pelo WhatsApp.", "error");
        return;
      }

      storyForm.reset();
      setNote(storyNote, "Recado recebido! Ele será publicado somente depois da aprovação da Caroline.", "success");
      showToast("Recado enviado!", "Ele será publicado somente depois da aprovação da Caroline.");
      window.setTimeout(closeStoryModal, 3800);
    });
  }

  loadStories();

  /* ---------- Formulário → contato + WhatsApp ---------- */
  const form = document.getElementById("contactForm");
  const note = document.getElementById("formNote");

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      setNote(note, "", "");

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const data = new FormData(form);
      if (String(data.get("website") || "").trim()) return;

      const nome = String(data.get("nome") || "").trim();
      const whatsapp = String(data.get("whatsapp") || "").trim();
      const email = String(data.get("email") || "").trim();
      const assunto = String(data.get("assunto") || "").trim();
      const mensagem = String(data.get("mensagem") || "").trim();

      const message = [
        "Olá, Caroline! Vim pelo site e gostaria de conversar.",
        "",
        `*Nome:* ${nome}`,
        `*WhatsApp:* ${whatsapp}`,
        `*E-mail:* ${email}`,
        `*Assunto:* ${assunto}`,
        "",
        `*Mensagem:* ${mensagem || "—"}`
      ].join("\n");

      const waUrl = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
      const button = form.querySelector('button[type="submit"]');

      setBusy(button, true, "Enviando...");
      const pendingSave = hasSupabase
        ? db.from("contact_requests").insert({
            name: nome,
            whatsapp,
            email,
            subject: assunto,
            message: mensagem || null,
            source: "site"
          })
        : null;

      /* Abre o WhatsApp ainda dentro do clique para evitar bloqueador de pop-up. */
      const waWindow = window.open(waUrl, "_blank");
      if (waWindow) waWindow.opener = null;

      let saved = false;
      if (pendingSave) {
        try {
          const { error } = await pendingSave;
          if (error) console.warn("Contato não registrado:", error.message);
          else saved = true;
        } catch (err) {
          console.warn("Contato não registrado:", err);
        }
      }

      setBusy(button, false);

      if (!waWindow) {
        setNote(
          note,
          saved
            ? "Mensagem registrada! O navegador bloqueou o WhatsApp. Use o link para abrir: "
            : "O navegador bloqueou o WhatsApp. Use o link para abrir: ",
          saved ? "success" : "error"
        );
        const link = document.createElement("a");
        link.href = waUrl;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "Abrir WhatsApp";
        note.append(link);
        showToast(
          saved ? "Mensagem registrada!" : "Falta abrir o WhatsApp",
          "O navegador bloqueou a janela. Use o link abaixo para concluir.",
          "warn"
        );
        return;
      }

      setNote(
        note,
        saved
          ? "Mensagem enviada! Registramos seu contato e abrimos o WhatsApp."
          : "Mensagem enviada! Abrimos o WhatsApp com sua mensagem.",
        "success"
      );
      showToast(
        "Mensagem enviada!",
        saved
          ? "Seu contato foi registrado e o WhatsApp abriu com seu texto."
          : "O WhatsApp foi aberto com seu texto. Se a aba não apareceu, verifique o bloqueador de pop-ups."
      );
    });
  }
})();
