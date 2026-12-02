// 08 · VÉRTICE — catálogo multi-página
(function () {
  "use strict";

  const WHATSAPP = "5511999999999";

  /* ---------- Utilidades ---------- */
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

  /* ---------- Hero carousel (home) ---------- */
  const hero = $("#hero");
  if (hero) {
    const slides = $$(".hero-slide", hero);
    const now = $("#slideNow");
    let index = 0;
    let timer = null;

    const show = (next) => {
      if (!slides.length) return;
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle("is-active", i === index));
      if (now) now.textContent = String(index + 1).padStart(2, "0");
    };

    const start = () => {
      if (timer) clearInterval(timer);
      timer = setInterval(() => show(index + 1), 6500);
    };

    $$("[data-slide]", hero).forEach((btn) => {
      btn.addEventListener("click", () => {
        show(index + (btn.dataset.slide === "next" ? 1 : -1));
        start();
      });
    });

    hero.addEventListener("mouseenter", () => timer && clearInterval(timer));
    hero.addEventListener("mouseleave", start);
    start();
  }

  /* ---------- Catálogo: filtros ---------- */
  const catalogGrid = $("#catalogGrid");
  if (catalogGrid) {
    const filters = $$(".filter");
    const items = $$(".catalog-item", catalogGrid);
    const count = $("#catalogCount");
    const empty = $("#catalogEmpty");

    const apply = (cat, updateUrl) => {
      let visible = 0;
      items.forEach((item) => {
        const match = cat === "Todos" || item.dataset.cat === cat;
        item.hidden = !match;
        if (match) visible += 1;
      });
      filters.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.filter === cat));
      if (count) count.textContent = String(visible).padStart(2, "0");
      if (empty) empty.classList.toggle("is-visible", visible === 0);
      if (updateUrl) {
        const url = new URL(window.location.href);
        if (cat === "Todos") url.searchParams.delete("cat");
        else url.searchParams.set("cat", cat);
        history.replaceState({}, "", url);
      }
    };

    const initial = new URLSearchParams(window.location.search).get("cat");
    const valid = filters.some((btn) => btn.dataset.filter === initial);
    apply(valid ? initial : "Todos", false);

    filters.forEach((btn) => {
      btn.addEventListener("click", () => apply(btn.dataset.filter, true));
    });
  }

  /* ---------- Dados dos produtos ---------- */
  const PRODUCTS = {
    "perfil-s450": {
      name: "Perfil S450",
      cat: "Perfis",
      code: "VF·450 · anodizado natural",
      desc: "Perfil estrutural de alumínio para portas e painéis de grande vão. A seção reforçada mantém o esquadro mesmo com uso intenso, enquanto a borda fina preserva a leveza visual do conjunto.",
      img: "../assets/produto-metal.jpg",
      gallery: ["../assets/produto-metal.jpg", "../assets/produto-perfil.jpg", "../assets/produto-detalhe.jpg"],
      specs: [
        ["Material", "Liga de alumínio 6063-T5"],
        ["Acabamento", "Anodizado fosco"],
        ["Aplicação", "Portas, painéis e nichos"],
        ["Dimensões", "40 × 50 mm"],
        ["Tolerância", "± 0,2 mm"],
        ["Garantia", "10 anos"]
      ],
      finishes: [
        ["Natural", "#C9C4B8"],
        ["Preto fosco", "#232323"],
        ["Champagne", "#C9A96E"]
      ]
    },
    "perfil-sutil": {
      name: "Perfil Sutil 7",
      cat: "Perfis",
      code: "VF·S7 · preto fosco",
      desc: "A menor borda da coleção. Sete milímetros de perfil para quem quer o vidro como protagonista absoluto, com estrutura calculada e instalação discreta.",
      img: "../assets/produto-perfil.jpg",
      gallery: ["../assets/produto-perfil.jpg", "../assets/produto-sistema.jpg", "../assets/produto-detalhe.jpg"],
      specs: [
        ["Material", "Alumínio extrudado"],
        ["Acabamento", "Pintura eletrostática"],
        ["Aplicação", "Portas de vidro e espelhos"],
        ["Dimensões", "7 × 32 mm"],
        ["Tolerância", "± 0,15 mm"],
        ["Garantia", "10 anos"]
      ],
      finishes: [
        ["Preto fosco", "#232323"],
        ["Branco", "#EFEDE6"],
        ["Bronze", "#6B4E36"]
      ]
    },
    "puxador-slim": {
      name: "Puxador Slim",
      cat: "Puxadores",
      code: "VP·012 · preto fosco",
      desc: "Puxador de perfil reto com pegada ergonômica e fixação oculta. O acabamento fosco disfarça marcas de uso e mantém a presença discreta ao longo dos anos.",
      img: "../assets/produto-puxador.jpg",
      gallery: ["../assets/produto-puxador.jpg", "../assets/produto-madeira.jpg", "../assets/produto-detalhe.jpg"],
      specs: [
        ["Material", "Latão maciço"],
        ["Acabamento", "Preto fosco"],
        ["Aplicação", "Armários e gavetas"],
        ["Medidas", "160, 320 e 480 mm"],
        ["Fixação", "Oculta, parafuso M4"],
        ["Garantia", "5 anos"]
      ],
      finishes: [
        ["Preto fosco", "#232323"],
        ["Latão escovado", "#B08D57"],
        ["Níquel", "#B9B7B1"]
      ]
    },
    "puxador-sutil": {
      name: "Puxador Sutil C",
      cat: "Puxadores",
      code: "VP·C4 · cromado",
      desc: "Um puxador de encaixe que quase desaparece. Desenhado para portas de armário com espessura reduzida, oferece o ponto de contato exato sem interromper a superfície.",
      img: "../assets/produto-acessorio.jpg",
      gallery: ["../assets/produto-acessorio.jpg", "../assets/produto-madeira.jpg", "../assets/produto-ambiente.jpg"],
      specs: [
        ["Material", "Zamac reforçado"],
        ["Acabamento", "Cromado espelhado"],
        ["Aplicação", "Portas de armário"],
        ["Medidas", "120 e 200 mm"],
        ["Fixação", "Encaixe frontal"],
        ["Garantia", "5 anos"]
      ],
      finishes: [
        ["Cromado", "#C6C9CB"],
        ["Bronze", "#6B4E36"],
        ["Preto", "#232323"]
      ]
    },
    "vidro-acidato": {
      name: "Vidro Acidato",
      cat: "Vidros",
      code: "VV·208 · translúcido",
      desc: "Textura acetinada que difunde a luz sem abrir mão da privacidade. Ideal para divisórias, portas de armário e painéis onde a luz precisa atravessar com suavidade.",
      img: "../assets/produto-vidro.jpg",
      gallery: ["../assets/produto-vidro.jpg", "../assets/produto-vidro2.jpg", "../assets/produto-ambiente.jpg"],
      specs: [
        ["Material", "Vidro float acidado"],
        ["Acabamento", "Fosco uniforme"],
        ["Aplicação", "Divisórias e portas"],
        ["Espessuras", "6, 8 e 10 mm"],
        ["Tolerância", "± 0,5 mm"],
        ["Garantia", "5 anos"]
      ],
      finishes: [
        ["Incolor", "#DCE3E2"],
        ["Bronze", "#8A6A4E"],
        ["Fumê", "#6E6A63"]
      ]
    },
    "vidro-reflecta": {
      name: "Vidro Reflecta",
      cat: "Vidros",
      code: "VV·315 · bronze",
      desc: "Reflexivo de camada metálica que amplia a sensação de profundidade e controla a incidência de luz. Uma escolha de presença para fachadas internas e painéis de destaque.",
      img: "../assets/produto-vidro2.jpg",
      gallery: ["../assets/produto-vidro2.jpg", "../assets/produto-vidro.jpg", "../assets/produto-marmore.jpg"],
      specs: [
        ["Material", "Vidro reflectivo"],
        ["Acabamento", "Camada metálica"],
        ["Aplicação", "Painéis e fachadas internas"],
        ["Espessuras", "6, 8 e 10 mm"],
        ["Tolerância", "± 0,5 mm"],
        ["Garantia", "5 anos"]
      ],
      finishes: [
        ["Bronze", "#8A6A4E"],
        ["Prata", "#BFC2C0"],
        ["Fumê", "#5F5C56"]
      ]
    },
    "sistema-box": {
      name: "Sistema Box Minimal",
      cat: "Sistemas",
      code: "VS·BOX · 8 mm",
      desc: "Box de vidro temperado com perfil minimalista e fixação discreta. A estrutura quase desaparece para deixar a luz e o ambiente em primeiro plano.",
      img: "../assets/produto-ambiente.jpg",
      gallery: ["../assets/produto-ambiente.jpg", "../assets/produto-sistema.jpg", "../assets/produto-detalhe.jpg"],
      specs: [
        ["Material", "Vidro temperado 8 mm"],
        ["Acabamento", "Perfil minimalista"],
        ["Aplicação", "Box, divisórias e lavabos"],
        ["Medidas", "Sob medida"],
        ["Fixação", "Perfil embutido"],
        ["Garantia", "5 anos"]
      ],
      finishes: [
        ["Cromado", "#B9B7B1"],
        ["Preto fosco", "#232323"],
        ["Bronze", "#6B4E36"]
      ]
    },
    "revestimento-terra": {
      name: "Revestimento Terra",
      cat: "Revestimentos",
      code: "VR·030 · mineral",
      desc: "Revestimento mineral de aparência artesanal, com variação de tom e textura em cada peça. Traz calor e matéria para paredes, nichos e detalhes de marcenaria.",
      img: "../assets/produto-revestimento.jpg",
      gallery: ["../assets/produto-revestimento.jpg", "../assets/produto-marmore.jpg", "../assets/produto-detalhe.jpg"],
      specs: [
        ["Material", "Massa mineral"],
        ["Acabamento", "Textura manual"],
        ["Aplicação", "Paredes e nichos"],
        ["Formatos", "Sob medida"],
        ["Tolerância", "Variação natural"],
        ["Garantia", "5 anos"]
      ],
      finishes: [
        ["Terra", "#A66A4C"],
        ["Areia", "#C9B291"],
        ["Grafite", "#4B4A45"]
      ]
    },
    "iluminacao-linear": {
      name: "Iluminação Linear",
      cat: "Iluminação",
      code: "VL·018 · 3000K",
      desc: "Perfil de luz embutido com difusor opalino. Ilumina sem ofuscar e desenha linhas contínuas no teto, na parede ou dentro do móvel.",
      img: "../assets/produto-iluminacao.jpg",
      gallery: ["../assets/produto-iluminacao.jpg", "../assets/produto-metal.jpg", "../assets/produto-mobiliario.jpg"],
      specs: [
        ["Material", "Alumínio e difusor"],
        ["Temperatura", "3000K / 4000K"],
        ["Aplicação", "Teto, parede e móvel"],
        ["Comprimentos", "Sob medida"],
        ["Potência", "12 W/m"],
        ["Garantia", "5 anos"]
      ],
      finishes: [
        ["Branco", "#EFEDE6"],
        ["Preto", "#232323"],
        ["Alumínio", "#A8AAA7"]
      ]
    }
  };

  /* ---------- Página de produto ---------- */
  const productRoot = $("#productPage");
  if (productRoot) {
    const slug = new URLSearchParams(window.location.search).get("item") || "perfil-s450";
    const product = PRODUCTS[slug] || PRODUCTS["perfil-s450"];

    document.title = `${product.name} | Vértice`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", product.desc);

    const setText = (sel, value) => {
      const el = $(sel);
      if (el) el.textContent = value;
    };

    setText("#productCat", product.cat);
    setText("#productName", product.name);
    setText("#productCode", product.code);
    setText("#productDesc", product.desc);
    setText("#productCrumb", product.name);

    const mainImg = $("#galleryMainImg");
    const thumbs = $("#galleryThumbs");
    if (mainImg && thumbs) {
      mainImg.src = product.gallery[0];
      mainImg.alt = product.name;
      thumbs.innerHTML = "";
      product.gallery.forEach((src, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gallery-thumb" + (i === 0 ? " is-active" : "");
        btn.setAttribute("aria-label", `Ver imagem ${i + 1} de ${product.name}`);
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

    const specs = $("#productSpecs");
    if (specs) {
      specs.innerHTML = "";
      product.specs.forEach(([label, value]) => {
        const li = document.createElement("li");
        const span = document.createElement("span");
        span.textContent = label;
        const strong = document.createElement("strong");
        strong.textContent = value;
        li.append(span, strong);
        specs.appendChild(li);
      });
    }

    const finishes = $("#productFinishes");
    if (finishes) {
      finishes.innerHTML = "";
      product.finishes.forEach(([name, color], i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "finish" + (i === 0 ? " is-active" : "");
        dot.style.background = color;
        dot.title = name;
        dot.setAttribute("aria-label", `Acabamento ${name}`);
        dot.addEventListener("click", () => {
          $$(".finish", finishes).forEach((f) => f.classList.toggle("is-active", f === dot));
        });
        finishes.appendChild(dot);
      });
    }

    const wa = $("#productWa");
    if (wa) {
      const text = `Olá! Vim pelo site da Vértice e quero saber mais sobre o ${product.name} (${product.code}).`;
      wa.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
    }

    /* Relacionados */
    const related = $("#relatedGrid");
    if (related) {
      const others = Object.entries(PRODUCTS).filter(([key]) => key !== slug);
      const same = others.filter(([, p]) => p.cat === product.cat);
      const rest = others.filter(([, p]) => p.cat !== product.cat);
      const picks = [...same, ...rest].slice(0, 3);
      related.innerHTML = "";
      picks.forEach(([key, p]) => {
        const a = document.createElement("a");
        a.className = "product-card";
        a.href = `produto.html?item=${key}`;
        a.innerHTML = `
          <div class="product-media">
            <img src="${p.img}" alt="${p.name}" loading="lazy">
            <span class="product-tag">${p.cat}</span>
          </div>
          <div class="product-info">
            <div><h3>${p.name}</h3><span>${p.code}</span></div>
            <span aria-hidden="true">↗</span>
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
        lightboxImg.src = mainImg ? mainImg.src : product.gallery[0];
        lightboxImg.alt = product.name;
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
        "Olá, Vértice! Vim pelo site e gostaria de falar sobre um projeto.",
        "",
        `*Nome:* ${data.get("nome")}`,
        `*E-mail:* ${data.get("email")}`,
        `*Telefone:* ${data.get("telefone") || "—"}`,
        `*Perfil:* ${data.get("perfil")}`,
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
