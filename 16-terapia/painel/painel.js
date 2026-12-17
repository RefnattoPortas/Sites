/* 16 · TERAPIA — painel administrativo */
(function () {
  "use strict";

  const cfg = window.TERAPIA_CONFIG || {};
  const supabaseUrl = String(cfg.supabaseUrl || "").trim();
  const supabaseAnonKey = String(cfg.supabaseAnonKey || "").trim();

  const $ = (id) => document.getElementById(id);
  const setupView = $("setupView");
  const loginView = $("loginView");
  const appView = $("appView");
  const loginForm = $("loginForm");
  const loginEmail = $("loginEmail");
  const loginPassword = $("loginPassword");
  const loginBtn = $("loginBtn");
  const loginNote = $("loginNote");
  const adminEmail = $("adminEmail");
  const logoutBtn = $("logoutBtn");
  const contactsList = $("contactsList");
  const testimonialsList = $("testimonialsList");
  const contactsPanel = $("contactsPanel");
  const testimonialsPanel = $("testimonialsPanel");
  const exportContacts = $("exportContacts");
  const exportTestimonials = $("exportTestimonials");

  let db = null;
  let contacts = [];
  let testimonials = [];

  const node = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  };

  const showToast = (message, type) => {
    let toast = $("adminToast");
    if (!toast) {
      toast = node("div", "admin-toast");
      toast.id = "adminToast";
      document.body.append(toast);
    }
    toast.textContent = message;
    toast.className = `admin-toast show ${type || ""}`;
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => {
      toast.classList.remove("show");
    }, 3200);
  };

  const setLoginBusy = (busy) => {
    loginBtn.disabled = busy;
    loginBtn.textContent = busy ? "Entrando..." : "Entrar";
  };

  const setNote = (message, type) => {
    loginNote.textContent = message || "";
    loginNote.className = `admin-note ${type || ""}`.trim();
  };

  const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short"
    }).format(date);
  };

  const statusLabel = (status) => ({
    new: "Novo",
    read: "Lido",
    archived: "Arquivado",
    pending: "Aguardando",
    approved: "Publicado",
    rejected: "Recusado"
  }[status] || status);

  const whatsappUrl = (value) => {
    let digits = String(value || "").replace(/\D/g, "").replace(/^0+/, "");
    if (!digits) return null;
    if (!digits.startsWith("55")) digits = `55${digits}`;
    return `https://wa.me/${digits}`;
  };

  const showSetup = () => {
    setupView.hidden = false;
    loginView.hidden = true;
    appView.hidden = true;
  };

  const showLogin = (message) => {
    setupView.hidden = true;
    loginView.hidden = false;
    appView.hidden = true;
    setNote(message || "", message ? "error" : "");
    loginPassword.value = "";
    window.setTimeout(() => loginEmail.focus(), 40);
  };

  const checkAdmin = async (session) => {
    if (!session || !session.user) return false;
    const { data, error } = await db
      .from("admin_users")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle();
    return !error && Boolean(data);
  };

  const showApp = (session) => {
    setupView.hidden = true;
    loginView.hidden = true;
    appView.hidden = false;
    adminEmail.textContent = session && session.user ? session.user.email : "";
    loadAll();
  };

  /* ---------- contatos ---------- */
  const loadContacts = async () => {
    contactsList.innerHTML = "";
    contactsList.append(node("p", "admin-empty", "Carregando contatos..."));
    const { data, error } = await db
      .from("contact_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      contacts = [];
      contactsList.innerHTML = "";
      contactsList.append(node("p", "admin-error", "Não foi possível carregar os contatos. Verifique as políticas do Supabase."));
      console.error(error);
      updateStats();
      return;
    }

    contacts = data || [];
    renderContacts();
    updateStats();
  };

  const renderContacts = () => {
    contactsList.innerHTML = "";
    if (!contacts.length) {
      contactsList.append(node("p", "admin-empty", "Nenhum contato recebido ainda."));
      return;
    }

    contacts.forEach((contact) => {
      const card = node("article", "admin-card");
      const head = node("div", "admin-card-head");
      const title = node("div");
      title.append(
        node("h3", null, contact.name),
        node("div", "admin-meta", `${formatDate(contact.created_at)} · ${contact.subject}`)
      );
      head.append(title, node("span", `badge ${contact.status}`, statusLabel(contact.status)));
      card.append(head);

      const facts = node("div", "admin-facts");
      const wa = whatsappUrl(contact.whatsapp);
      if (wa) {
        const waLink = node("a", null, contact.whatsapp);
        waLink.href = wa;
        waLink.target = "_blank";
        waLink.rel = "noopener";
        facts.append(waLink);
      } else {
        facts.append(node("span", null, contact.whatsapp));
      }
      const emailLink = node("a", null, contact.email);
      emailLink.href = `mailto:${contact.email}`;
      facts.append(emailLink);
      card.append(facts);

      if (contact.message) card.append(node("p", "admin-message", contact.message));

      const actions = node("div", "admin-actions");
      if (contact.status !== "read") {
        actions.append(actionButton("Marcar como lido", () => updateContact(contact.id, "read")));
      }
      if (contact.status !== "archived") {
        actions.append(actionButton("Arquivar", () => updateContact(contact.id, "archived")));
      } else {
        actions.append(actionButton("Reabrir", () => updateContact(contact.id, "new")));
      }
      actions.append(actionButton("Excluir", () => deleteContact(contact.id), "danger"));
      card.append(actions);

      contactsList.append(card);
    });
  };

  const actionButton = (label, handler, extraClass) => {
    const button = node("button", `admin-btn ${extraClass || ""}`.trim(), label);
    button.type = "button";
    button.addEventListener("click", handler);
    return button;
  };

  const updateContact = async (id, status) => {
    const { error } = await db.from("contact_requests").update({ status }).eq("id", id);
    if (error) {
      showToast("Não foi possível atualizar o contato.", "error");
      console.error(error);
      return;
    }
    const item = contacts.find((contact) => contact.id === id);
    if (item) item.status = status;
    renderContacts();
    updateStats();
    showToast("Contato atualizado.");
  };

  const deleteContact = async (id) => {
    if (!window.confirm("Excluir este contato definitivamente?")) return;
    const { error } = await db.from("contact_requests").delete().eq("id", id);
    if (error) {
      showToast("Não foi possível excluir o contato.", "error");
      console.error(error);
      return;
    }
    contacts = contacts.filter((contact) => contact.id !== id);
    renderContacts();
    updateStats();
    showToast("Contato excluído.");
  };

  /* ---------- depoimentos ---------- */
  const loadTestimonials = async () => {
    testimonialsList.innerHTML = "";
    testimonialsList.append(node("p", "admin-empty", "Carregando depoimentos..."));
    const { data, error } = await db
      .from("testimonial_submissions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      testimonials = [];
      testimonialsList.innerHTML = "";
      testimonialsList.append(node("p", "admin-error", "Não foi possível carregar os depoimentos. Verifique as políticas do Supabase."));
      console.error(error);
      updateStats();
      return;
    }

    testimonials = (data || []).sort((a, b) => {
      if (a.status === "pending" && b.status !== "pending") return -1;
      if (b.status === "pending" && a.status !== "pending") return 1;
      return new Date(b.created_at) - new Date(a.created_at);
    });
    renderTestimonials();
    updateStats();
  };

  const renderTestimonials = () => {
    testimonialsList.innerHTML = "";
    if (!testimonials.length) {
      testimonialsList.append(node("p", "admin-empty", "Nenhum recado recebido ainda."));
      return;
    }

    testimonials.forEach((item) => {
      const card = node("article", "admin-card");
      const head = node("div", "admin-card-head");
      const title = node("div");
      const age = item.age ? ` · ${item.age} anos` : "";
      title.append(
        node("h3", null, item.display_name),
        node("div", "admin-meta", `${formatDate(item.created_at)} · ${item.service}${age}`)
      );
      head.append(title, node("span", `badge ${item.status}`, statusLabel(item.status)));
      card.append(head);

      const facts = node("div", "admin-facts");
      facts.append(node("span", null, `Contato para verificação: ${item.contact}`));
      card.append(facts);
      card.append(node("p", "admin-message", item.message));

      const actions = node("div", "admin-actions");
      if (item.status !== "approved") {
        actions.append(actionButton("Aprovar e publicar", () => updateTestimonial(item.id, "approved"), "approve"));
      }
      if (item.status !== "rejected") {
        actions.append(actionButton("Recusar", () => updateTestimonial(item.id, "rejected")));
      }
      actions.append(actionButton("Excluir", () => deleteTestimonial(item.id), "danger"));
      card.append(actions);

      testimonialsList.append(card);
    });
  };

  const updateTestimonial = async (id, status) => {
    const { error } = await db.from("testimonial_submissions").update({ status }).eq("id", id);
    if (error) {
      showToast("Não foi possível atualizar o recado.", "error");
      console.error(error);
      return;
    }
    const item = testimonials.find((entry) => entry.id === id);
    if (item) item.status = status;
    renderTestimonials();
    updateStats();
    showToast(status === "approved" ? "Recado publicado no site." : "Recado atualizado.");
  };

  const deleteTestimonial = async (id) => {
    if (!window.confirm("Excluir este recado definitivamente?")) return;
    const { error } = await db.from("testimonial_submissions").delete().eq("id", id);
    if (error) {
      showToast("Não foi possível excluir o recado.", "error");
      console.error(error);
      return;
    }
    testimonials = testimonials.filter((item) => item.id !== id);
    renderTestimonials();
    updateStats();
    showToast("Recado excluído.");
  };

  const updateStats = () => {
    $("statContacts").textContent = contacts.length;
    $("statNew").textContent = contacts.filter((item) => item.status === "new").length;
    $("statTestimonials").textContent = testimonials.length;
    $("statPending").textContent = testimonials.filter((item) => item.status === "pending").length;
    $("contactsCount").textContent = contacts.length;
    $("testimonialsCount").textContent = testimonials.length;
  };

  const loadAll = async () => {
    await Promise.all([loadContacts(), loadTestimonials()]);
  };

  /* ---------- CSV ---------- */
  const downloadCsv = (rows, filename) => {
    const csv = "\uFEFF" + rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"))
      .join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    showToast("CSV gerado.");
  };

  const exportCsv = () => {
    if (!contacts.length) {
      showToast("Não há contatos para exportar.");
      return;
    }

    const rows = [
      ["Data", "Nome", "WhatsApp", "E-mail", "Assunto", "Mensagem", "Status"],
      ...contacts.map((contact) => [
        formatDate(contact.created_at),
        contact.name,
        contact.whatsapp,
        contact.email,
        contact.subject,
        contact.message || "",
        statusLabel(contact.status)
      ])
    ];

    downloadCsv(rows, `contatos-caroline-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const exportTestimonialsCsv = () => {
    if (!testimonials.length) {
      showToast("Não há depoimentos para exportar.");
      return;
    }

    const rows = [
      ["Data", "Nome", "Idade", "Serviço", "Recado", "Contato", "Status", "Aprovado em"],
      ...testimonials.map((item) => [
        formatDate(item.created_at),
        item.display_name,
        item.age || "",
        item.service,
        item.message,
        item.contact || "",
        statusLabel(item.status),
        item.approved_at ? formatDate(item.approved_at) : ""
      ])
    ];

    downloadCsv(rows, `depoimentos-caroline-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  /* ---------- login / navegação ---------- */
  if (!supabaseUrl || !supabaseAnonKey || !window.supabase || typeof window.supabase.createClient !== "function") {
    showSetup();
    return;
  }

  db = window.supabase.createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false
    }
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setNote("", "");
    const email = loginEmail.value.trim();
    const password = loginPassword.value;
    if (!email || !password) {
      setNote("Preencha e-mail e senha.", "error");
      return;
    }

    setLoginBusy(true);
    const { data, error } = await db.auth.signInWithPassword({ email, password });
    setLoginBusy(false);

    if (error || !data.session) {
      setNote("E-mail ou senha incorretos.", "error");
      return;
    }

    const allowed = await checkAdmin(data.session);
    if (!allowed) {
      await db.auth.signOut();
      setNote("Esta conta não tem acesso ao painel.", "error");
      return;
    }

    showApp(data.session);
  });

  logoutBtn.addEventListener("click", async () => {
    await db.auth.signOut();
    showLogin("Você saiu do painel.");
  });

  exportContacts.addEventListener("click", exportCsv);
  if (exportTestimonials) exportTestimonials.addEventListener("click", exportTestimonialsCsv);

  document.querySelectorAll(".admin-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      document.querySelectorAll(".admin-tab").forEach((item) => {
        const active = item === tab;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
      });
      contactsPanel.hidden = target !== "contacts";
      testimonialsPanel.hidden = target !== "testimonials";
    });
  });

  db.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT") showLogin();
  });

  (async () => {
    const { data: { session } } = await db.auth.getSession();
    if (!session) {
      showLogin();
      return;
    }
    const allowed = await checkAdmin(session);
    if (!allowed) {
      await db.auth.signOut();
      showLogin("Esta conta não tem acesso ao painel.");
      return;
    }
    showApp(session);
  })();
})();
