// APRESENTAÇÃO DE MODELOS — Forma Estúdio
(function () {
  "use strict";

  /* ============================================================
     CONFIGURAÇÃO — altere o WhatsApp e o e-mail do estúdio aqui
     ============================================================ */
  const STUDIO_WHATSAPP = "5511999999999"; // DDI + DDD + número, apenas dígitos
  const STORAGE_KEY = "forma-modelo-escolhido";

  // Armazenamento tolerante (file://, modo privado, etc.)
  const storage = {
    get() {
      try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
    },
    set(value) {
      try { localStorage.setItem(STORAGE_KEY, value); } catch (e) { /* ignora */ }
    },
    remove() {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignora */ }
    },
  };

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header ---------- */
  const header = document.getElementById("header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Prévia ao vivo dos cards ---------- */
  const previewBoxes = document.querySelectorAll(".preview-viewport");

  function fitPreview(box) {
    const iframe = box.querySelector("iframe");
    if (!iframe) return;
    const scale = box.clientWidth / 1440;
    const visibleHeight = box.clientHeight;
    iframe.style.transform = `scale(${scale})`;
    iframe.style.height = Math.max(visibleHeight / scale, 900) + "px";
  }

  function fitAll() {
    previewBoxes.forEach(fitPreview);
  }

  // Carrega os iframes somente quando o card aparece na tela
  if ("IntersectionObserver" in window) {
    const frameObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const iframe = entry.target.querySelector("iframe");
          if (iframe && !iframe.src.includes("index.html") && iframe.dataset.src) {
            iframe.src = iframe.dataset.src;
            iframe.addEventListener("load", () => fitPreview(entry.target), { once: true });
          }
          frameObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "300px 0px" }
    );
    previewBoxes.forEach((box) => frameObserver.observe(box));
  } else {
    previewBoxes.forEach((box) => {
      const iframe = box.querySelector("iframe");
      if (iframe && iframe.dataset.src) iframe.src = iframe.dataset.src;
      fitPreview(box);
    });
  }

  fitAll();
  window.addEventListener("resize", fitAll);
  window.addEventListener("load", fitAll);

  /* ---------- Filtros ---------- */
  const cards = document.querySelectorAll(".model-card");
  const filters = document.querySelectorAll(".filter");
  filters.forEach((button) => {
    button.addEventListener("click", () => {
      filters.forEach((b) => b.classList.remove("active"));
      button.classList.add("active");
      const category = button.dataset.filter;

      cards.forEach((card) => {
        const match = category === "todos" || card.dataset.category === category;
        card.classList.toggle("hidden", !match);
        if (match) card.classList.add("visible");
      });
    });
  });

  /* ---------- Modal de visualização ---------- */
  const modal = document.getElementById("previewModal");
  const modalFrame = document.getElementById("modalFrame");
  const modalTitle = document.getElementById("modalTitle");
  const modalDevice = document.getElementById("modalDevice");
  const modalStage = document.getElementById("modalStage");
  const openNewTab = document.getElementById("openNewTab");
  const modalClose = document.getElementById("modalClose");
  const deviceButtons = document.querySelectorAll(".device");

  function openModal(src, name) {
    modalTitle.textContent = name || "Modelo";
    modalFrame.src = src;
    openNewTab.href = src;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setDevice("desktop");
    modalStage.scrollTop = 0;
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(() => {
      if (!modal.classList.contains("open")) modalFrame.src = "about:blank";
    }, 350);
  }

  function setDevice(device) {
    deviceButtons.forEach((b) => b.classList.toggle("active", b.dataset.device === device));
    modalDevice.className = "modal-device " + device;
  }

  document.querySelectorAll("[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.open, btn.dataset.name));
  });

  deviceButtons.forEach((btn) => {
    btn.addEventListener("click", () => setDevice(btn.dataset.device));
  });

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  /* ---------- Seleção do modelo ---------- */
  const selectionBar = document.getElementById("selectionBar");
  const barName = document.getElementById("barName");
  const selectedName = document.getElementById("selectedName");
  const clearSelection = document.getElementById("clearSelection");
  const barClear = document.getElementById("barClear");
  const modeloSelect = document.getElementById("modeloSelect");

  function paintSelection(name) {
    cards.forEach((card) => {
      card.classList.toggle("selected", card.dataset.model === name);
    });

    if (name) {
      barName.textContent = name;
      selectedName.textContent = name;
      selectionBar.classList.add("show");
      clearSelection.hidden = false;
      modeloSelect.value = name;
      document.body.classList.add("has-selection");
    } else {
      barName.textContent = "—";
      selectedName.textContent = "Nenhum ainda";
      selectionBar.classList.remove("show");
      clearSelection.hidden = true;
      modeloSelect.value = "";
      document.body.classList.remove("has-selection");
    }
  }

  function selectModel(name) {
    storage.set(name);
    paintSelection(name);
    // Pequeno feedback: rola até o card escolhido
    const card = Array.from(cards).find((c) => c.dataset.model === name);
    if (card) {
      card.classList.add("visible");
      card.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function clearModel() {
    storage.remove();
    paintSelection(null);
  }

  document.querySelectorAll("[data-select]").forEach((btn) => {
    btn.addEventListener("click", () => selectModel(btn.dataset.select));
  });

  clearSelection.addEventListener("click", clearModel);
  barClear.addEventListener("click", clearModel);

  modeloSelect.addEventListener("change", () => {
    if (modeloSelect.value) {
      storage.set(modeloSelect.value);
      paintSelection(modeloSelect.value);
    } else {
      clearModel();
    }
  });

  // Restaura a escolha anterior
  const saved = storage.get();
  if (saved) paintSelection(saved);

  /* ---------- Formulário → WhatsApp ---------- */
  const form = document.getElementById("proposalForm");
  const note = document.getElementById("formNote");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const chosen = data.get("modelo") || "Ainda não decidi";
    const message = [
      "Olá! Vi a apresentação de modelos e quero seguir com um site.",
      "",
      `*Nome:* ${data.get("nome")}`,
      `*Empresa:* ${data.get("empresa")}`,
      `*WhatsApp:* ${data.get("whatsapp")}`,
      `*E-mail:* ${data.get("email")}`,
      `*Modelo escolhido:* ${chosen}`,
      "",
      `*Sobre a empresa:* ${data.get("briefing")}`,
    ].join("\n");

    const url = `https://wa.me/${STUDIO_WHATSAPP}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener");

    note.textContent = "Tudo certo! Se o WhatsApp não abriu, verifique o bloqueador de pop-ups.";
    note.classList.add("success");
  });
})();
