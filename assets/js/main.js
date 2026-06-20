/* =========================================================
   ALARMASPRO SECURITY — main.js v3 (Supabase, tiempo real)
   ========================================================= */

(function () {
  "use strict";

  /* ---------- CONFIGURACIÓN ---------- */
  const WHATSAPP_NUMERO = "524424427233";
  const ADMIN_PASSWORD  = "Cctv#18";
  const SK_SES = "alarmaspro_admin_session";

  const sb = supabaseClient;

  /* ---------- AÑO EN FOOTER ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- WHATSAPP ---------- */
  function buildWaLink(msg) {
    const base = "https://wa.me/" + WHATSAPP_NUMERO;
    return msg ? base + "?text=" + encodeURIComponent(msg) : base;
  }
  function setupWaLinks() {
    const msg = "Hola, vengo de la página web de AlarmasPro Security. Quisiera información y una cotización.";
    document.querySelectorAll(".wa-link").forEach(el => el.setAttribute("href", buildWaLink(msg)));
    const hdr = document.getElementById("waHeaderBtn");
    if (hdr) hdr.setAttribute("href", buildWaLink(msg));
  }
  function waLinkForKit(nombre) {
    return buildWaLink('Hola, vengo de la página web de AlarmasPro Security. Me interesa el "' + nombre + '" y quisiera saber el precio.');
  }

  /* ---------- MENÚ MÓVIL ---------- */
  const navToggle   = document.getElementById("navToggle");
  const mainNav     = document.getElementById("mainNav");
  const headerInner = document.querySelector(".header-inner");
  if (navToggle && headerInner) {
    navToggle.addEventListener("click", () => {
      const open = headerInner.classList.toggle("nav-open");
      navToggle.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    if (mainNav) mainNav.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => {
        headerInner.classList.remove("nav-open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ========================================================
     ESTADO LOCAL (espejo de las tablas de Supabase)
  ======================================================== */
  let kitsState = [];
  let instState = [];
  let certState = [];

  /* ========================================================
     SUBIDA DE IMÁGENES A SUPABASE STORAGE
  ======================================================== */
  async function subirImagen(file, carpeta) {
    const ext = file.name.split(".").pop();
    const nombreArchivo = carpeta + "/" + Date.now() + "_" + Math.random().toString(36).slice(2, 8) + "." + ext;
    const { data, error } = await sb.storage.from(SUPABASE_BUCKET).upload(nombreArchivo, file, { upsert: false });
    if (error) { alert("Error subiendo imagen: " + error.message); return null; }
    const { data: urlData } = sb.storage.from(SUPABASE_BUCKET).getPublicUrl(data.path);
    return urlData.publicUrl;
  }

  /* ========================================================
     KITS
  ======================================================== */
  const kitsGrid  = document.getElementById("kitsGrid");
  const kitsEmpty = document.getElementById("kitsEmpty");

  function renderPublicKits() {
    if (!kitsGrid) return;
    kitsGrid.innerHTML = "";
    if (!kitsState.length) {
      kitsGrid.hidden = true;
      if (kitsEmpty) {
        kitsEmpty.hidden = false;
        const link = kitsEmpty.querySelector(".wa-link");
        if (link) link.setAttribute("href", buildWaLink("Hola, vengo de la página web de AlarmasPro Security. Quisiera saber qué kit me conviene."));
      }
      return;
    }
    kitsGrid.hidden = false;
    if (kitsEmpty) kitsEmpty.hidden = true;
    kitsState.forEach(kit => {
      const card = document.createElement("article");
      card.className = "kit-card";
      const imgWrap = document.createElement("div");
      if (kit.imagen_url) {
        imgWrap.className = "kit-card-img";
        const img = document.createElement("img");
        img.src = kit.imagen_url; img.alt = kit.nombre || "Kit"; img.loading = "lazy";
        imgWrap.appendChild(img);
      } else {
        imgWrap.className = "kit-card-img no-img";
        imgWrap.textContent = "Sin imagen";
      }
      if (kit.tag) {
        const tagEl = document.createElement("span");
        tagEl.className = "kit-card-tag"; tagEl.textContent = kit.tag;
        imgWrap.appendChild(tagEl);
      }
      const body = document.createElement("div"); body.className = "kit-card-body";
      const h3 = document.createElement("h3"); h3.textContent = kit.nombre || "Kit sin nombre";
      const p  = document.createElement("p");  p.textContent  = kit.descripcion || "";
      const cta = document.createElement("a");
      cta.className = "btn btn-whatsapp kit-card-cta";
      cta.target = "_blank"; cta.rel = "noopener";
      cta.href = waLinkForKit(kit.nombre || "este kit");
      cta.innerHTML = '<svg viewBox="0 0 24 24" class="ic-wa" aria-hidden="true"><path d="M17.6 6.32A8.86 8.86 0 0 0 12.05 3.6c-4.9 0-8.9 4-8.9 8.9 0 1.57.41 3.1 1.2 4.45L3 21.4l4.6-1.3a8.9 8.9 0 0 0 4.45 1.2h.01c4.9 0 8.9-4 8.9-8.9a8.86 8.86 0 0 0-2.36-5.58zM12.06 19.7h-.01a7.4 7.4 0 0 1-3.77-1.03l-.27-.16-2.78.78.74-2.71-.18-.28a7.4 7.4 0 0 1-1.14-3.92c0-4.1 3.33-7.43 7.42-7.43a7.4 7.4 0 0 1 7.42 7.43c0 4.1-3.33 7.43-7.43 7.43zm4.07-5.56c-.22-.11-1.31-.65-1.51-.72-.2-.07-.35-.11-.5.11-.15.22-.57.72-.7.87-.13.15-.26.16-.48.05-.22-.11-.93-.34-1.77-1.1-.65-.58-1.09-1.3-1.22-1.52-.13-.22-.01-.34.11-.45.11-.11.25-.28.37-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.04-.4-.08-.11-.46-1.11-.63-1.52-.17-.4-.34-.34-.47-.35-.12-.01-.27-.01-.41-.01-.14 0-.37.05-.57.27-.2.22-.76.74-.76 1.8 0 1.06.78 2.08.89 2.23.11.15 1.5 2.29 3.65 3.12 1.81.7 2.18.56 2.57.52.39-.04 1.26-.51 1.43-1.01.18-.49.18-.91.13-1.01-.05-.1-.18-.16-.4-.27z"/></svg> Preguntar precio';
      body.appendChild(h3); body.appendChild(p); body.appendChild(cta);
      card.appendChild(imgWrap); card.appendChild(body);
      kitsGrid.appendChild(card);
    });
  }

  async function fetchKits() {
    const { data, error } = await sb.from("kits").select("*").order("orden", { ascending: true }).order("id", { ascending: true });
    if (!error) { kitsState = data || []; renderPublicKits(); if (!adminPanel.hidden && activeTab === "kits") renderAdminKits(); }
  }

  /* ========================================================
     INSTALACIONES
  ======================================================== */
  const trabajosGrid = document.getElementById("trabajosGrid");

  function renderPublicInstalaciones() {
    if (!trabajosGrid) return;
    trabajosGrid.innerHTML = "";
    instState.forEach(item => {
      const fig = document.createElement("figure");
      fig.className = "trabajo-item";
      const img = document.createElement("img");
      img.src = item.imagen_url; img.alt = item.descripcion || "Instalación"; img.loading = "lazy";
      const cap = document.createElement("figcaption");
      cap.textContent = item.descripcion || "";
      fig.appendChild(img); fig.appendChild(cap);
      trabajosGrid.appendChild(fig);
    });
  }

  async function fetchInstalaciones() {
    const { data, error } = await sb.from("instalaciones").select("*").order("orden", { ascending: true }).order("id", { ascending: true });
    if (!error) { instState = data || []; renderPublicInstalaciones(); if (!adminPanel.hidden && activeTab === "instalaciones") renderAdminInst(); }
  }

  /* ========================================================
     CERTIFICACIONES
  ======================================================== */
  const credencialesGrid = document.getElementById("credencialesGrid");

  function renderPublicCertificaciones() {
    if (!credencialesGrid) return;
    credencialesGrid.innerHTML = "";
    certState.forEach(cert => {
      const art = document.createElement("article"); art.className = "credencial-card";
      const imgDiv = document.createElement("div"); imgDiv.className = "credencial-img";
      if (cert.imagen_url) {
        const img = document.createElement("img");
        img.src = cert.imagen_url; img.alt = cert.nombre || "Certificado"; img.loading = "lazy";
        imgDiv.appendChild(img);
      }
      const body = document.createElement("div"); body.className = "credencial-body";
      const tag = document.createElement("span"); tag.className = "credencial-tag"; tag.textContent = cert.empresa || "";
      const h3  = document.createElement("h3");   h3.textContent  = cert.nombre || "";
      const p   = document.createElement("p");    p.textContent   = cert.descripcion || "";
      body.appendChild(tag); body.appendChild(h3); body.appendChild(p);
      art.appendChild(imgDiv); art.appendChild(body);
      credencialesGrid.appendChild(art);
    });
  }

  async function fetchCertificaciones() {
    const { data, error } = await sb.from("certificaciones").select("*").order("orden", { ascending: true }).order("id", { ascending: true });
    if (!error) { certState = data || []; renderPublicCertificaciones(); if (!adminPanel.hidden && activeTab === "certificaciones") renderAdminCert(); }
  }

  /* ========================================================
     TIEMPO REAL — Supabase Realtime
     Si alguien cambia algo en cualquier dispositivo, todos
     los demás dispositivos abiertos se actualizan solos.
  ======================================================== */
  function setupRealtime() {
    sb.channel("public:kits")
      .on("postgres_changes", { event: "*", schema: "public", table: "kits" }, fetchKits)
      .subscribe();
    sb.channel("public:instalaciones")
      .on("postgres_changes", { event: "*", schema: "public", table: "instalaciones" }, fetchInstalaciones)
      .subscribe();
    sb.channel("public:certificaciones")
      .on("postgres_changes", { event: "*", schema: "public", table: "certificaciones" }, fetchCertificaciones)
      .subscribe();
  }

  /* ========================================================
     ACCESO ADMIN
  ======================================================== */
  const adminTrigger      = document.getElementById("adminTrigger");
  const brandLogo         = document.querySelector(".brand");
  const adminLoginOverlay = document.getElementById("adminLoginOverlay");
  const adminLoginClose   = document.getElementById("adminLoginClose");
  const adminPassInput    = document.getElementById("adminPassInput");
  const adminLoginError   = document.getElementById("adminLoginError");
  const adminLoginSubmit  = document.getElementById("adminLoginSubmit");
  const adminPanel        = document.getElementById("adminPanel");

  let logoClicks = 0, logoTimer = null;

  function openAdminLogin() {
    adminLoginOverlay.hidden = false;
    adminPassInput.value = ""; adminLoginError.hidden = true;
    setTimeout(() => adminPassInput.focus(), 50);
  }
  function closeAdminLogin() { adminLoginOverlay.hidden = true; }

  if (brandLogo) {
    brandLogo.addEventListener("click", e => {
      logoClicks++;
      clearTimeout(logoTimer);
      logoTimer = setTimeout(() => { logoClicks = 0; }, 1500);
      if (logoClicks >= 5) { e.preventDefault(); logoClicks = 0; openAdminLogin(); }
    });
  }
  if (adminTrigger) adminTrigger.addEventListener("click", openAdminLogin);
  if (adminLoginClose) adminLoginClose.addEventListener("click", closeAdminLogin);
  if (adminLoginOverlay) adminLoginOverlay.addEventListener("click", e => { if (e.target === adminLoginOverlay) closeAdminLogin(); });

  function attemptLogin() {
    if (adminPassInput.value === ADMIN_PASSWORD) {
      try { sessionStorage.setItem(SK_SES, "1"); } catch(e) {}
      closeAdminLogin(); openAdminPanel();
    } else { adminLoginError.hidden = false; }
  }
  if (adminLoginSubmit) adminLoginSubmit.addEventListener("click", attemptLogin);
  if (adminPassInput) adminPassInput.addEventListener("keydown", e => { if (e.key === "Enter") attemptLogin(); });

  /* ========================================================
     PANEL ADMIN
  ======================================================== */
  const adminCloseBtn = document.getElementById("adminCloseBtn");
  const adminAddBtn   = document.getElementById("adminAddBtn");

  let activeTab = "kits";

  function openAdminPanel() {
    adminPanel.hidden = false;
    setTab("kits");
  }
  function closeAdminPanel() { adminPanel.hidden = true; }

  if (adminCloseBtn) adminCloseBtn.addEventListener("click", closeAdminPanel);

  document.querySelectorAll(".admin-tab").forEach(btn => {
    btn.addEventListener("click", () => setTab(btn.dataset.tab));
  });

  function setTab(tab) {
    activeTab = tab;
    document.querySelectorAll(".admin-tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    document.getElementById("tabKits").hidden          = tab !== "kits";
    document.getElementById("tabInstalaciones").hidden = tab !== "instalaciones";
    document.getElementById("tabCertificaciones").hidden = tab !== "certificaciones";
    if (tab === "kits")          renderAdminKits();
    if (tab === "instalaciones") renderAdminInst();
    if (tab === "certificaciones") renderAdminCert();
  }

  if (adminAddBtn) {
    adminAddBtn.addEventListener("click", () => {
      if (activeTab === "kits")          openKitEditor(null);
      if (activeTab === "instalaciones") openInstEditor(null);
      if (activeTab === "certificaciones") openCertEditor(null);
    });
  }

  /* ---- Helpers para lista del admin ---- */
  function buildAdminRow(imgSrc, title, subtitle, onEdit) {
    const row = document.createElement("div"); row.className = "admin-kit-row";
    const imgBox = document.createElement("div"); imgBox.className = "admin-kit-row-img";
    if (imgSrc) {
      const img = document.createElement("img"); img.src = imgSrc; img.alt = "";
      imgBox.appendChild(img);
    } else {
      imgBox.textContent = "Sin imagen";
    }
    const info = document.createElement("div"); info.className = "admin-kit-row-info";
    const h4 = document.createElement("h4"); h4.textContent = title || "(sin nombre)";
    const p  = document.createElement("p");  p.textContent  = subtitle || "";
    info.appendChild(h4); info.appendChild(p);
    const acts = document.createElement("div"); acts.className = "admin-kit-row-actions";
    const editBtn = document.createElement("button"); editBtn.className = "btn btn-dark btn-sm"; editBtn.textContent = "Editar";
    editBtn.addEventListener("click", onEdit);
    acts.appendChild(editBtn);
    row.appendChild(imgBox); row.appendChild(info); row.appendChild(acts);
    return row;
  }

  function renderEmpty(container, msg) {
    container.innerHTML = "";
    const p = document.createElement("p"); p.style.color = "var(--plata-real)"; p.textContent = msg;
    container.appendChild(p);
  }

  function renderLoading(container) {
    container.innerHTML = "";
    const p = document.createElement("p"); p.style.color = "var(--plata-real)"; p.textContent = "Guardando...";
    container.appendChild(p);
  }

  /* ========================================================
     ADMIN — KITS
  ======================================================== */
  const adminKitsList = document.getElementById("adminKitsList");

  function renderAdminKits() {
    adminKitsList.innerHTML = "";
    if (!kitsState.length) { renderEmpty(adminKitsList, 'Sin kits aún. Da clic en "+ Agregar".'); return; }
    kitsState.forEach(kit => {
      adminKitsList.appendChild(buildAdminRow(kit.imagen_url, kit.nombre, kit.descripcion, () => openKitEditor(kit.id)));
    });
  }

  const kitEditOverlay = document.getElementById("kitEditOverlay");
  const kitEditClose   = document.getElementById("kitEditClose");
  const kitEditTitle   = document.getElementById("kitEditTitle");
  const kitEditNombre  = document.getElementById("kitEditNombre");
  const kitEditDesc    = document.getElementById("kitEditDescripcion");
  const kitEditTag     = document.getElementById("kitEditTag");
  const kitEditImg     = document.getElementById("kitEditImagenInput");
  const kitEditPrev    = document.getElementById("kitEditImagenPreview");
  const kitEditVacio   = document.getElementById("kitEditImagenVacio");
  const kitEditSave    = document.getElementById("kitEditSaveBtn");
  const kitEditDel     = document.getElementById("kitEditDeleteBtn");

  let editingKitId = null, pendingKitFile = null, pendingKitUrl = null;

  function openKitEditor(id) {
    editingKitId = id; pendingKitFile = null; pendingKitUrl = null;
    if (id) {
      const k = kitsState.find(x => x.id === id);
      kitEditTitle.textContent = "Editar kit";
      kitEditNombre.value = k.nombre || ""; kitEditDesc.value = k.descripcion || ""; kitEditTag.value = k.tag || "";
      if (k.imagen_url) { kitEditPrev.src = k.imagen_url; kitEditPrev.hidden = false; kitEditVacio.hidden = true; pendingKitUrl = k.imagen_url; }
      else              { kitEditPrev.hidden = true; kitEditVacio.hidden = false; }
      kitEditDel.hidden = false;
    } else {
      kitEditTitle.textContent = "Agregar kit";
      kitEditNombre.value = ""; kitEditDesc.value = ""; kitEditTag.value = "";
      kitEditPrev.hidden = true; kitEditVacio.hidden = false; kitEditDel.hidden = true;
    }
    kitEditImg.value = ""; kitEditOverlay.hidden = false;
  }

  if (kitEditClose) kitEditClose.addEventListener("click", () => { kitEditOverlay.hidden = true; });
  if (kitEditOverlay) kitEditOverlay.addEventListener("click", e => { if (e.target === kitEditOverlay) kitEditOverlay.hidden = true; });

  if (kitEditImg) kitEditImg.addEventListener("change", () => {
    const f = kitEditImg.files[0]; if (!f) return;
    pendingKitFile = f;
    const r = new FileReader(); r.onload = e => {
      kitEditPrev.src = e.target.result; kitEditPrev.hidden = false; kitEditVacio.hidden = true;
    }; r.readAsDataURL(f);
  });

  if (kitEditSave) kitEditSave.addEventListener("click", async () => {
    const nombre = kitEditNombre.value.trim();
    if (!nombre) { alert("Ponle un nombre al kit."); return; }
    kitEditSave.disabled = true; kitEditSave.textContent = "Guardando...";
    let imagenUrl = pendingKitUrl;
    if (pendingKitFile) {
      const url = await subirImagen(pendingKitFile, "kits");
      if (url) imagenUrl = url;
    }
    const payload = { nombre, descripcion: kitEditDesc.value.trim(), tag: kitEditTag.value.trim(), imagen_url: imagenUrl || null };
    let error;
    if (editingKitId) { ({ error } = await sb.from("kits").update(payload).eq("id", editingKitId)); }
    else { ({ error } = await sb.from("kits").insert(payload)); }
    kitEditSave.disabled = false; kitEditSave.textContent = "Guardar kit";
    if (error) { alert("Error guardando: " + error.message); return; }
    kitEditOverlay.hidden = true;
    await fetchKits();
  });

  if (kitEditDel) kitEditDel.addEventListener("click", async () => {
    if (!editingKitId || !confirm("¿Eliminar este kit?")) return;
    const { error } = await sb.from("kits").delete().eq("id", editingKitId);
    if (error) { alert("Error eliminando: " + error.message); return; }
    kitEditOverlay.hidden = true;
    await fetchKits();
  });

  /* ========================================================
     ADMIN — INSTALACIONES
  ======================================================== */
  const adminInstList = document.getElementById("adminInstalacionesList");

  function renderAdminInst() {
    adminInstList.innerHTML = "";
    if (!instState.length) { renderEmpty(adminInstList, 'Sin fotos aún. Da clic en "+ Agregar".'); return; }
    instState.forEach(item => {
      adminInstList.appendChild(buildAdminRow(item.imagen_url, item.descripcion, "", () => openInstEditor(item.id)));
    });
  }

  const instEditOverlay = document.getElementById("instEditOverlay");
  const instEditClose   = document.getElementById("instEditClose");
  const instEditTitle   = document.getElementById("instEditTitle");
  const instEditDescEl  = document.getElementById("instEditDesc");
  const instEditImg     = document.getElementById("instEditImagenInput");
  const instEditPrev    = document.getElementById("instEditImagenPreview");
  const instEditVacio   = document.getElementById("instEditImagenVacio");
  const instEditSave    = document.getElementById("instEditSaveBtn");
  const instEditDel     = document.getElementById("instEditDeleteBtn");

  let editingInstId = null, pendingInstFile = null, pendingInstUrl = null;

  function openInstEditor(id) {
    editingInstId = id; pendingInstFile = null; pendingInstUrl = null;
    if (id) {
      const item = instState.find(x => x.id === id);
      instEditTitle.textContent = "Editar foto";
      instEditDescEl.value = item.descripcion || "";
      if (item.imagen_url) { instEditPrev.src = item.imagen_url; instEditPrev.hidden = false; instEditVacio.hidden = true; pendingInstUrl = item.imagen_url; }
      else                 { instEditPrev.hidden = true; instEditVacio.hidden = false; }
      instEditDel.hidden = false;
    } else {
      instEditTitle.textContent = "Agregar foto";
      instEditDescEl.value = ""; instEditPrev.hidden = true; instEditVacio.hidden = false; instEditDel.hidden = true;
    }
    instEditImg.value = ""; instEditOverlay.hidden = false;
  }

  if (instEditClose) instEditClose.addEventListener("click", () => { instEditOverlay.hidden = true; });
  if (instEditOverlay) instEditOverlay.addEventListener("click", e => { if (e.target === instEditOverlay) instEditOverlay.hidden = true; });

  if (instEditImg) instEditImg.addEventListener("change", () => {
    const f = instEditImg.files[0]; if (!f) return;
    pendingInstFile = f;
    const r = new FileReader(); r.onload = e => {
      instEditPrev.src = e.target.result; instEditPrev.hidden = false; instEditVacio.hidden = true;
    }; r.readAsDataURL(f);
  });

  if (instEditSave) instEditSave.addEventListener("click", async () => {
    if (!pendingInstFile && !pendingInstUrl) { alert("Selecciona una imagen."); return; }
    instEditSave.disabled = true; instEditSave.textContent = "Guardando...";
    let imagenUrl = pendingInstUrl;
    if (pendingInstFile) {
      const url = await subirImagen(pendingInstFile, "instalaciones");
      if (url) imagenUrl = url;
    }
    const payload = { descripcion: instEditDescEl.value.trim(), imagen_url: imagenUrl };
    let error;
    if (editingInstId) { ({ error } = await sb.from("instalaciones").update(payload).eq("id", editingInstId)); }
    else { ({ error } = await sb.from("instalaciones").insert(payload)); }
    instEditSave.disabled = false; instEditSave.textContent = "Guardar foto";
    if (error) { alert("Error guardando: " + error.message); return; }
    instEditOverlay.hidden = true;
    await fetchInstalaciones();
  });

  if (instEditDel) instEditDel.addEventListener("click", async () => {
    if (!editingInstId || !confirm("¿Eliminar esta foto?")) return;
    const { error } = await sb.from("instalaciones").delete().eq("id", editingInstId);
    if (error) { alert("Error eliminando: " + error.message); return; }
    instEditOverlay.hidden = true;
    await fetchInstalaciones();
  });

  /* ========================================================
     ADMIN — CERTIFICACIONES
  ======================================================== */
  const adminCertList = document.getElementById("adminCertificacionesList");

  function renderAdminCert() {
    adminCertList.innerHTML = "";
    if (!certState.length) { renderEmpty(adminCertList, 'Sin certificaciones aún. Da clic en "+ Agregar".'); return; }
    certState.forEach(cert => {
      adminCertList.appendChild(buildAdminRow(cert.imagen_url, cert.nombre, cert.empresa, () => openCertEditor(cert.id)));
    });
  }

  const certEditOverlay = document.getElementById("certEditOverlay");
  const certEditClose   = document.getElementById("certEditClose");
  const certEditTitle   = document.getElementById("certEditTitle");
  const certEditEmpresa = document.getElementById("certEditEmpresa");
  const certEditNombre  = document.getElementById("certEditNombre");
  const certEditDescEl  = document.getElementById("certEditDesc");
  const certEditImg     = document.getElementById("certEditImagenInput");
  const certEditPrev    = document.getElementById("certEditImagenPreview");
  const certEditVacio   = document.getElementById("certEditImagenVacio");
  const certEditSave    = document.getElementById("certEditSaveBtn");
  const certEditDel     = document.getElementById("certEditDeleteBtn");

  let editingCertId = null, pendingCertFile = null, pendingCertUrl = null;

  function openCertEditor(id) {
    editingCertId = id; pendingCertFile = null; pendingCertUrl = null;
    if (id) {
      const cert = certState.find(x => x.id === id);
      certEditTitle.textContent = "Editar certificación";
      certEditEmpresa.value = cert.empresa || ""; certEditNombre.value = cert.nombre || ""; certEditDescEl.value = cert.descripcion || "";
      if (cert.imagen_url) { certEditPrev.src = cert.imagen_url; certEditPrev.hidden = false; certEditVacio.hidden = true; pendingCertUrl = cert.imagen_url; }
      else                 { certEditPrev.hidden = true; certEditVacio.hidden = false; }
      certEditDel.hidden = false;
    } else {
      certEditTitle.textContent = "Agregar certificación";
      certEditEmpresa.value = ""; certEditNombre.value = ""; certEditDescEl.value = "";
      certEditPrev.hidden = true; certEditVacio.hidden = false; certEditDel.hidden = true;
    }
    certEditImg.value = ""; certEditOverlay.hidden = false;
  }

  if (certEditClose) certEditClose.addEventListener("click", () => { certEditOverlay.hidden = true; });
  if (certEditOverlay) certEditOverlay.addEventListener("click", e => { if (e.target === certEditOverlay) certEditOverlay.hidden = true; });

  if (certEditImg) certEditImg.addEventListener("change", () => {
    const f = certEditImg.files[0]; if (!f) return;
    pendingCertFile = f;
    const r = new FileReader(); r.onload = e => {
      certEditPrev.src = e.target.result; certEditPrev.hidden = false; certEditVacio.hidden = true;
    }; r.readAsDataURL(f);
  });

  if (certEditSave) certEditSave.addEventListener("click", async () => {
    const nombre = certEditNombre.value.trim();
    if (!nombre) { alert("Ponle un nombre al certificado."); return; }
    certEditSave.disabled = true; certEditSave.textContent = "Guardando...";
    let imagenUrl = pendingCertUrl;
    if (pendingCertFile) {
      const url = await subirImagen(pendingCertFile, "certificaciones");
      if (url) imagenUrl = url;
    }
    const payload = { empresa: certEditEmpresa.value.trim(), nombre, descripcion: certEditDescEl.value.trim(), imagen_url: imagenUrl || null };
    let error;
    if (editingCertId) { ({ error } = await sb.from("certificaciones").update(payload).eq("id", editingCertId)); }
    else { ({ error } = await sb.from("certificaciones").insert(payload)); }
    certEditSave.disabled = false; certEditSave.textContent = "Guardar certificación";
    if (error) { alert("Error guardando: " + error.message); return; }
    certEditOverlay.hidden = true;
    await fetchCertificaciones();
  });

  if (certEditDel) certEditDel.addEventListener("click", async () => {
    if (!editingCertId || !confirm("¿Eliminar esta certificación?")) return;
    const { error } = await sb.from("certificaciones").delete().eq("id", editingCertId);
    if (error) { alert("Error eliminando: " + error.message); return; }
    certEditOverlay.hidden = true;
    await fetchCertificaciones();
  });

  /* ========================================================
     INICIALIZACIÓN
  ======================================================== */
  setupWaLinks();
  fetchKits();
  fetchInstalaciones();
  fetchCertificaciones();
  setupRealtime();

})();
