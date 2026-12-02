// 09 · CASA NATIVA — hotelaria de autor
(function () {
  "use strict";

  const WHATSAPP = "5573999999999";

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header ---------- */
  const header = $("#header");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Menu mobile ---------- */
  const menuBtn = $("#menuBtn");
  const nav = $("#nav");
  if (menuBtn && nav) {
    const setMenu = (open) => {
      menuBtn.classList.toggle("open", open);
      nav.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("menu-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    };
    menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
    $$("a", nav).forEach((link) => link.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("open")) setMenu(false);
    });
  }

  /* ---------- Reveal ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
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

  /* ---------- Filtros de acomodações ---------- */
  const staysGrid = $("#staysGrid");
  if (staysGrid) {
    const filters = $$(".filter");
    const items = $$(".stay-item", staysGrid);
    const count = $("#stayCount");
    const countLabel = $("#stayCountLabel");
    const empty = $("#stayEmpty");

    const apply = (cat, updateUrl) => {
      let visible = 0;
      items.forEach((item) => {
        const match = cat === "Todas" || item.dataset.cat === cat;
        item.hidden = !match;
        if (match) visible += 1;
      });
      filters.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.filter === cat));
      if (count) count.textContent = String(visible).padStart(2, "0");
      if (countLabel) countLabel.textContent = visible === 1 ? "acomodação" : "acomodações";
      if (empty) empty.classList.toggle("is-visible", visible === 0);
      if (updateUrl) {
        const url = new URL(window.location.href);
        if (cat === "Todas") url.searchParams.delete("cat");
        else url.searchParams.set("cat", cat);
        history.replaceState({}, "", url);
      }
    };

    const initial = new URLSearchParams(window.location.search).get("cat");
    const valid = filters.some((btn) => btn.dataset.filter === initial);
    apply(valid ? initial : "Todas", false);
    filters.forEach((btn) => btn.addEventListener("click", () => apply(btn.dataset.filter, true)));
  }

  /* ---------- Dados das acomodações ---------- */
  const STAYS = {
    jardim: {
      name: "Suíte Jardim",
      cat: "Suítes",
      code: "CN·01 · 42 m²",
      desc: "Um quarto que abre para o jardim de ervas, com luz filtrada pelas árvores e uma varanda para o café da manhã sem hora. A cabeceira em madeira de demolição e o banho de imersão fazem o resto.",
      img: "../assets/quarto-1.jpg",
      gallery: ["../assets/quarto-1.jpg", "../assets/about-hotel.jpg", "../assets/spa-hotel.jpg"],
      meta: [
        ["Área", "42 m²"],
        ["Hóspedes", "2 pessoas"],
        ["Cama", "King size"],
        ["Vista", "Jardim"]
      ],
      amenities: ["Ar-condicionado", "Wi-Fi", "Café da manhã incluso", "Varanda privativa", "Banheira de imersão", "Amenities Nativa"],
      price: "a partir de R$ 1.850 / noite"
    },
    mar: {
      name: "Suíte Mar",
      cat: "Suítes",
      code: "CN·02 · 55 m²",
      desc: "A acomodação mais próxima do mar. Varanda ampla, rede entre dois pés de coco e uma vista que muda de cor a cada hora. Ideal para quem quer acordar com o som das ondas.",
      img: "../assets/quarto-2.jpg",
      gallery: ["../assets/quarto-2.jpg", "../assets/praia-hotel.jpg", "../assets/quarto-4.jpg"],
      meta: [
        ["Área", "55 m²"],
        ["Hóspedes", "2 pessoas"],
        ["Cama", "King size"],
        ["Vista", "Mar"]
      ],
      amenities: ["Ar-condicionado", "Wi-Fi", "Café da manhã incluso", "Varanda com rede", "Banheira de imersão", "Amenities Nativa"],
      price: "a partir de R$ 2.300 / noite"
    },
    piscina: {
      name: "Villa Piscina",
      cat: "Villas",
      code: "CN·03 · 90 m²",
      desc: "Uma villa independente com piscina privativa, sala de estar e dois quartos. Para famílias ou casais que querem a casa toda para si — e o jardim como extensão da sala.",
      img: "../assets/villa-piscina.jpg",
      gallery: ["../assets/villa-piscina.jpg", "../assets/quarto-3.jpg", "../assets/piscina-hotel.jpg"],
      meta: [
        ["Área", "90 m²"],
        ["Hóspedes", "4 pessoas"],
        ["Quartos", "2 suítes"],
        ["Vista", "Piscina e jardim"]
      ],
      amenities: ["Piscina privativa", "Ar-condicionado", "Wi-Fi", "Cozinha equipada", "Café da manhã incluso", "Serviço de praia"],
      price: "a partir de R$ 3.900 / noite"
    },
    mata: {
      name: "Casa da Mata",
      cat: "Casas",
      code: "CN·04 · 120 m²",
      desc: "A casa original da propriedade, restaurada com madeira de lei e paredes de taipa. Três quartos, varanda contínua e uma mesa grande para encontros que duram a tarde inteira.",
      img: "../assets/quarto-7.jpg",
      gallery: ["../assets/quarto-7.jpg", "../assets/about-hotel.jpg", "../assets/gastronomia-hotel.jpg"],
      meta: [
        ["Área", "120 m²"],
        ["Hóspedes", "6 pessoas"],
        ["Quartos", "3 suítes"],
        ["Vista", "Mata Atlântica"]
      ],
      amenities: ["Casa exclusiva", "Ar-condicionado", "Wi-Fi", "Cozinha equipada", "Café da manhã incluso", "Jardim privativo"],
      price: "a partir de R$ 5.200 / noite"
    },
    atelie: {
      name: "Suíte Ateliê",
      cat: "Suítes",
      code: "CN·05 · 38 m²",
      desc: "Um refúgio compacto e silencioso, pensado para quem viaja só. Mesa de trabalho, poltrona junto à janela e uma seleção de livros e cerâmicas de artistas da região.",
      img: "../assets/quarto-5.jpg",
      gallery: ["../assets/quarto-5.jpg", "../assets/spa-hotel.jpg", "../assets/about-hotel.jpg"],
      meta: [
        ["Área", "38 m²"],
        ["Hóspedes", "1 pessoa"],
        ["Cama", "Queen size"],
        ["Vista", "Jardim interno"]
      ],
      amenities: ["Ar-condicionado", "Wi-Fi", "Café da manhã incluso", "Mesa de trabalho", "Poltrona de leitura", "Amenities Nativa"],
      price: "a partir de R$ 1.650 / noite"
    },
    horizonte: {
      name: "Villa Horizonte",
      cat: "Villas",
      code: "CN·06 · 85 m²",
      desc: "No ponto mais alto da propriedade, com vista aberta para o mar entre as copas. Dois quartos, piscina de borda infinita e um deck que parece não terminar.",
      img: "../assets/quarto-4.jpg",
      gallery: ["../assets/quarto-4.jpg", "../assets/quarto-6.jpg", "../assets/praia-hotel.jpg"],
      meta: [
        ["Área", "85 m²"],
        ["Hóspedes", "4 pessoas"],
        ["Quartos", "2 suítes"],
        ["Vista", "Mar e mata"]
      ],
      amenities: ["Piscina com borda infinita", "Ar-condicionado", "Wi-Fi", "Deck privativo", "Café da manhã incluso", "Serviço de praia"],
      price: "a partir de R$ 3.600 / noite"
    }
  };

  /* ---------- Página de acomodação ---------- */
  const stayRoot = $("#stayPage");
  if (stayRoot) {
    const slug = new URLSearchParams(window.location.search).get("item") || "jardim";
    const stay = STAYS[slug] || STAYS.jardim;

    document.title = `${stay.name} | Casa Nativa`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", stay.desc);

    const setText = (sel, value) => {
      const el = $(sel);
      if (el) el.textContent = value;
    };

    setText("#stayCat", stay.cat);
    setText("#stayName", stay.name);
    setText("#stayCode", stay.code);
    setText("#stayDesc", stay.desc);
    setText("#stayCrumb", stay.name);
    setText("#stayPrice", stay.price);

    const mainImg = $("#galleryMainImg");
    const thumbs = $("#galleryThumbs");
    if (mainImg && thumbs) {
      mainImg.src = stay.gallery[0];
      mainImg.alt = stay.name;
      thumbs.innerHTML = "";
      stay.gallery.forEach((src, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gallery-thumb" + (i === 0 ? " is-active" : "");
        btn.setAttribute("aria-label", `Ver imagem ${i + 1} de ${stay.name}`);
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        img.loading = "lazy";
        btn.appendChild(img);
        btn.addEventListener("click", () => {
          mainImg.src = src;
          $$(".gallery-thumb", thumbs).forEach((t) => t.classList.toggle("is-active", t === btn));
        });
        thumbs.appendChild(btn);
      });
    }

    const metaList = $("#stayMeta");
    if (metaList) {
      metaList.innerHTML = "";
      stay.meta.forEach(([label, value]) => {
        const div = document.createElement("div");
        const span = document.createElement("span");
        span.textContent = label;
        const strong = document.createElement("strong");
        strong.textContent = value;
        div.append(span, strong);
        metaList.appendChild(div);
      });
    }

    const amenities = $("#stayAmenities");
    if (amenities) {
      amenities.innerHTML = "";
      stay.amenities.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        amenities.appendChild(li);
      });
    }

    const wa = $("#stayWa");
    if (wa) {
      const text = `Olá, Casa Nativa! Gostaria de saber disponibilidade para a ${stay.name}.`;
      wa.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
    }

    /* Relacionados */
    const related = $("#relatedGrid");
    if (related) {
      const others = Object.entries(STAYS).filter(([key]) => key !== slug);
      const same = others.filter(([, s]) => s.cat === stay.cat);
      const rest = others.filter(([, s]) => s.cat !== stay.cat);
      const picks = [...same, ...rest].slice(0, 3);
      related.innerHTML = "";
      picks.forEach(([key, s]) => {
        const a = document.createElement("a");
        a.className = "stay-card";
        a.href = `acomodacao.html?item=${key}`;
        a.innerHTML = `
          <div class="stay-media">
            <img src="${s.img}" alt="${s.name}" loading="lazy">
            <span class="stay-tag">${s.cat}</span>
          </div>
          <div class="stay-info">
            <div><h3>${s.name}</h3><p>${s.code.replace(" · ", " · ")}</p></div>
            <span class="stay-arrow" aria-hidden="true">↗</span>
          </div>`;
        related.appendChild(a);
      });
    }

    /* Lightbox */
    const lightbox = $("#lightbox");
    const lightboxImg = $("#lightboxImg");
    const zoom = $("#galleryZoom");
    const closeLightbox = () => {
      if (!lightbox) return;
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };
    if (zoom && lightbox && lightboxImg) {
      zoom.addEventListener("click", () => {
        lightboxImg.src = mainImg ? mainImg.src : stay.gallery[0];
        lightboxImg.alt = stay.name;
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
      });
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox || e.target.closest(".lightbox-close")) closeLightbox();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeLightbox();
      });
    }
  }

  /* ---------- Formulário → WhatsApp ---------- */
  const form = $("#contactForm");
  if (form) {
    const note = $("#formNote");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const data = new FormData(form);
      const message = [
        "Olá, Casa Nativa! Gostaria de consultar disponibilidade.",
        "",
        `*Nome:* ${data.get("nome")}`,
        `*E-mail:* ${data.get("email")}`,
        `*Telefone:* ${data.get("telefone") || "—"}`,
        `*Chegada:* ${data.get("chegada") || "—"}`,
        `*Saída:* ${data.get("saida") || "—"}`,
        `*Hóspedes:* ${data.get("hospedes")}`,
        `*Acomodação:* ${data.get("acomodacao")}`,
        "",
        `*Mensagem:* ${data.get("mensagem") || "—"}`
      ].join("\n");

      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
      if (note) {
        note.textContent = "Tudo certo! Se o WhatsApp não abrir, verifique o bloqueador de pop-ups.";
        note.classList.add("success");
      }
    });
  }
})();
