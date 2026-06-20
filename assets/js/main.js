/* =========================================================
   ALARMASPRO SECURITY — main.js v2
   Panel admin con kits, instalaciones y certificaciones.
   ========================================================= */

(function () {
  "use strict";

  /* ---------- CONFIGURACIÓN ---------- */
  const WHATSAPP_NUMERO = "524424427233";
  const ADMIN_PASSWORD  = "Cctv#18";
  const SK_KITS   = "alarmaspro_kits_v2";
  const SK_INST   = "alarmaspro_instalaciones_v1";
  const SK_CERT   = "alarmaspro_certificaciones_v1";
  const SK_SES    = "alarmaspro_admin_session";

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
     ALMACENAMIENTO GENÉRICO
  ======================================================== */
  function loadData(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch(e) {}
    return JSON.parse(JSON.stringify(fallback || []));
  }
  function saveData(key, data) {
    try { localStorage.setItem(key, JSON.stringify(data)); }
    catch(e) { alert("No se pudo guardar. Almacenamiento lleno o deshabilitado."); }
  }

  /* ========================================================
     KITS
  ======================================================== */
  const BASE_KITS = (typeof KITS_DATA !== "undefined") ? KITS_DATA : (window.KITS_DATA || []);
  let kitsState = loadData(SK_KITS, BASE_KITS);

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
      if (kit.imagen) {
        imgWrap.className = "kit-card-img";
        const img = document.createElement("img");
        img.src = kit.imagen; img.alt = kit.nombre || "Kit"; img.loading = "lazy";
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

  /* ========================================================
     INSTALACIONES
  ======================================================== */
  const BASE_INST = [
    { id:"inst_1", desc:"Instalación de domo motorizado + reflector sobre poste",         imagen:"assets/img/foto_instalacion1.jpg"  },
    { id:"inst_2", desc:"Punto doble de vigilancia con identificación de la marca",         imagen:"assets/img/foto_camaras_dobles1.jpg"},
    { id:"inst_3", desc:"Cámara de fachada con señalización disuasiva",                    imagen:"assets/img/foto_camara_letrero.jpg" },
    { id:"inst_4", desc:"Conexión protegida en caja IP65 para intemperie",                 imagen:"assets/img/foto_caja_camara.jpg"    },
    { id:"inst_5", desc:"Punto de vigilancia en azotea con domo y cámara fija",            imagen:"assets/img/foto_instalacion2.jpg"   },
  ];
  let instState = loadData(SK_INST, BASE_INST);

  const trabajosGrid = document.getElementById("trabajosGrid");

  function renderPublicInstalaciones() {
    if (!trabajosGrid) return;
    trabajosGrid.innerHTML = "";
    instState.forEach(item => {
      const fig = document.createElement("figure");
      fig.className = "trabajo-item";
      const img = document.createElement("img");
      img.src = item.imagen; img.alt = item.desc || "Instalación"; img.loading = "lazy";
      const cap = document.createElement("figcaption");
      cap.textContent = item.desc || "";
      fig.appendChild(img); fig.appendChild(cap);
      trabajosGrid.appendChild(fig);
    });
  }

  /* ========================================================
     CERTIFICACIONES
  ======================================================== */
  const BASE_CERT = [
    { id:"cert_1", empresa:"Dahua Technology",          nombre:"DHCA — Video Surveillance System Certified Engineer",        desc:"Certificación oficial Dahua para diseño, instalación y soporte de sistemas de videovigilancia IP.",                                                                                                     imagen:"assets/img/cert_dahua_ipvss.jpg"  },
    { id:"cert_2", empresa:"Dahua Technology",          nombre:"DHCA — DoLynk Cloud Management System Certified Engineer",   desc:"Certificación oficial Dahua para administración y monitoreo de cámaras a través de plataforma en la nube.",                                                                                     imagen:"assets/img/cert_dahua_dolynk.jpg" },
    { id:"cert_3", empresa:"Intec México · 50 aniversario", nombre:"Técnico Especialista Intec",                             desc:"Curso acreditado en instalación de interfón para casa y edificio, video portero, control de acceso con electroimán, cercas electrificadas y panel solar.",                                      imagen:"assets/img/diploma_intec.png"     },
    { id:"cert_4", empresa:"Nalarm · Yonusa",           nombre:"Capacitación Comercial y Técnica en Cercas Electrificadas",  desc:"Capacitación especializada en soluciones de cercos electrificados de la marca Yonusa, aplicada en muros, malla ciclónica y remates con serpentina.",                                           imagen:"assets/img/diploma_nalarm.png"    },
  ];
  let certState = loadData(SK_CERT, BASE_CERT);

  const credencialesGrid = document.getElementById("credencialesGrid");

  function renderPublicCertificaciones() {
    if (!credencialesGrid) return;
    credencialesGrid.innerHTML = "";
    certState.forEach(cert => {
      const art = document.createElement("article"); art.className = "credencial-card";
      const imgDiv = document.createElement("div"); imgDiv.className = "credencial-img";
      if (cert.imagen) {
        const img = document.createElement("img");
        img.src = cert.imagen; img.alt = cert.nombre || "Certificado"; img.loading = "lazy";
        imgDiv.appendChild(img);
      }
      const body = document.createElement("div"); body.className = "credencial-body";
      const tag = document.createElement("span"); tag.className = "credencial-tag"; tag.textContent = cert.empresa || "";
      const h3  = document.createElement("h3");   h3.textContent  = cert.nombre || "";
      const p   = document.createElement("p");    p.textContent   = cert.desc || "";
      body.appendChild(tag); body.appendChild(h3); body.appendChild(p);
      art.appendChild(imgDiv); art.appendChild(body);
      credencialesGrid.appendChild(art);
    });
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
  const adminExportBtn= document.getElementById("adminExportBtn");
  const adminResetBtn = document.getElementById("adminResetBtn");

  let activeTab = "kits";

  function openAdminPanel() {
    adminPanel.hidden = false;
    setTab("kits");
  }
  function closeAdminPanel() { adminPanel.hidden = true; }

  if (adminCloseBtn) adminCloseBtn.addEventListener("click", closeAdminPanel);

  /* Pestañas */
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

  /* Botón "+ Agregar" contextual */
  if (adminAddBtn) {
    adminAddBtn.addEventListener("click", () => {
      if (activeTab === "kits")          openKitEditor(null);
      if (activeTab === "instalaciones") openInstEditor(null);
      if (activeTab === "certificaciones") openCertEditor(null);
    });
  }

  /* Exportar */
  if (adminExportBtn) {
    adminExportBtn.addEventListener("click", () => {
      const header = "/* Generado desde el panel de AlarmasPro Security.\n   Reemplaza assets/js/kits-data.js y sube a GitHub. */\n\n";
      const content = header
        + "const KITS_DATA = " + JSON.stringify(kitsState, null, 2) + ";\n\n"
        + "const INST_DATA = " + JSON.stringify(instState, null, 2) + ";\n\n"
        + "const CERT_DATA = " + JSON.stringify(certState, null, 2) + ";\n";
      const blob = new Blob([content], { type: "text/javascript" });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url; a.download = "kits-data.js";
      document.body.appendChild(a); a.click();
      document.body.removeChild(a); URL.revokeObjectURL(url);
    });
  }

  /* Restaurar */
  if (adminResetBtn) {
    adminResetBtn.addEventListener("click", () => {
      if (!confirm("¿Restaurar los últimos cambios guardados en este navegador?")) return;
      kitsState = loadData(SK_KITS, BASE_KITS);
      instState = loadData(SK_INST, BASE_INST);
      certState = loadData(SK_CERT, BASE_CERT);
      setTab(activeTab);
      renderPublicKits(); renderPublicInstalaciones(); renderPublicCertificaciones();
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

  /* ========================================================
     ADMIN — KITS
  ======================================================== */
  const adminKitsList = document.getElementById("adminKitsList");

  function renderAdminKits() {
    adminKitsList.innerHTML = "";
    if (!kitsState.length) { renderEmpty(adminKitsList, 'Sin kits aún. Da clic en "+ Agregar".'); return; }
    kitsState.forEach(kit => {
      adminKitsList.appendChild(buildAdminRow(kit.imagen, kit.nombre, kit.descripcion, () => openKitEditor(kit.id)));
    });
  }

  /* editor kit */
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

  let editingKitId = null, pendingKitImg = null;

  function openKitEditor(id) {
    editingKitId = id; pendingKitImg = null;
    if (id) {
      const k = kitsState.find(x => x.id === id);
      kitEditTitle.textContent = "Editar kit";
      kitEditNombre.value = k.nombre || ""; kitEditDesc.value = k.descripcion || ""; kitEditTag.value = k.tag || "";
      if (k.imagen) { kitEditPrev.src = k.imagen; kitEditPrev.hidden = false; kitEditVacio.hidden = true; pendingKitImg = k.imagen; }
      else          { kitEditPrev.hidden = true;  kitEditVacio.hidden = false; }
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
    const r = new FileReader(); r.onload = e => {
      pendingKitImg = e.target.result; kitEditPrev.src = pendingKitImg; kitEditPrev.hidden = false; kitEditVacio.hidden = true;
    }; r.readAsDataURL(f);
  });

  if (kitEditSave) kitEditSave.addEventListener("click", () => {
    const nombre = kitEditNombre.value.trim();
    if (!nombre) { alert("Ponle un nombre al kit."); return; }
    if (editingKitId) {
      const k = kitsState.find(x => x.id === editingKitId);
      k.nombre = nombre; k.descripcion = kitEditDesc.value.trim(); k.tag = kitEditTag.value.trim(); k.imagen = pendingKitImg || "";
    } else {
      kitsState.push({ id:"kit_"+Date.now(), nombre, descripcion: kitEditDesc.value.trim(), tag: kitEditTag.value.trim(), imagen: pendingKitImg || "" });
    }
    saveData(SK_KITS, kitsState); renderAdminKits(); renderPublicKits(); kitEditOverlay.hidden = true;
  });

  if (kitEditDel) kitEditDel.addEventListener("click", () => {
    if (!editingKitId || !confirm("¿Eliminar este kit?")) return;
    kitsState = kitsState.filter(x => x.id !== editingKitId);
    saveData(SK_KITS, kitsState); renderAdminKits(); renderPublicKits(); kitEditOverlay.hidden = true;
  });

  /* ========================================================
     ADMIN — INSTALACIONES
  ======================================================== */
  const adminInstList = document.getElementById("adminInstalacionesList");

  function renderAdminInst() {
    adminInstList.innerHTML = "";
    if (!instState.length) { renderEmpty(adminInstList, 'Sin fotos aún. Da clic en "+ Agregar".'); return; }
    instState.forEach(item => {
      adminInstList.appendChild(buildAdminRow(item.imagen, item.desc, "", () => openInstEditor(item.id)));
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

  let editingInstId = null, pendingInstImg = null;

  function openInstEditor(id) {
    editingInstId = id; pendingInstImg = null;
    if (id) {
      const item = instState.find(x => x.id === id);
      instEditTitle.textContent = "Editar foto";
      instEditDescEl.value = item.desc || "";
      if (item.imagen) { instEditPrev.src = item.imagen; instEditPrev.hidden = false; instEditVacio.hidden = true; pendingInstImg = item.imagen; }
      else             { instEditPrev.hidden = true; instEditVacio.hidden = false; }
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
    const r = new FileReader(); r.onload = e => {
      pendingInstImg = e.target.result; instEditPrev.src = pendingInstImg; instEditPrev.hidden = false; instEditVacio.hidden = true;
    }; r.readAsDataURL(f);
  });

  if (instEditSave) instEditSave.addEventListener("click", () => {
    if (!pendingInstImg) { alert("Selecciona una imagen."); return; }
    if (editingInstId) {
      const item = instState.find(x => x.id === editingInstId);
      item.desc = instEditDescEl.value.trim(); item.imagen = pendingInstImg;
    } else {
      instState.push({ id:"inst_"+Date.now(), desc: instEditDescEl.value.trim(), imagen: pendingInstImg });
    }
    saveData(SK_INST, instState); renderAdminInst(); renderPublicInstalaciones(); instEditOverlay.hidden = true;
  });

  if (instEditDel) instEditDel.addEventListener("click", () => {
    if (!editingInstId || !confirm("¿Eliminar esta foto?")) return;
    instState = instState.filter(x => x.id !== editingInstId);
    saveData(SK_INST, instState); renderAdminInst(); renderPublicInstalaciones(); instEditOverlay.hidden = true;
  });

  /* ========================================================
     ADMIN — CERTIFICACIONES
  ======================================================== */
  const adminCertList = document.getElementById("adminCertificacionesList");

  function renderAdminCert() {
    adminCertList.innerHTML = "";
    if (!certState.length) { renderEmpty(adminCertList, 'Sin certificaciones aún. Da clic en "+ Agregar".'); return; }
    certState.forEach(cert => {
      adminCertList.appendChild(buildAdminRow(cert.imagen, cert.nombre, cert.empresa, () => openCertEditor(cert.id)));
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

  let editingCertId = null, pendingCertImg = null;

  function openCertEditor(id) {
    editingCertId = id; pendingCertImg = null;
    if (id) {
      const cert = certState.find(x => x.id === id);
      certEditTitle.textContent = "Editar certificación";
      certEditEmpresa.value = cert.empresa || ""; certEditNombre.value = cert.nombre || ""; certEditDescEl.value = cert.desc || "";
      if (cert.imagen) { certEditPrev.src = cert.imagen; certEditPrev.hidden = false; certEditVacio.hidden = true; pendingCertImg = cert.imagen; }
      else             { certEditPrev.hidden = true; certEditVacio.hidden = false; }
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
    const r = new FileReader(); r.onload = e => {
      pendingCertImg = e.target.result; certEditPrev.src = pendingCertImg; certEditPrev.hidden = false; certEditVacio.hidden = true;
    }; r.readAsDataURL(f);
  });

  if (certEditSave) certEditSave.addEventListener("click", () => {
    const nombre = certEditNombre.value.trim();
    if (!nombre) { alert("Ponle un nombre al certificado."); return; }
    if (editingCertId) {
      const cert = certState.find(x => x.id === editingCertId);
      cert.empresa = certEditEmpresa.value.trim(); cert.nombre = nombre; cert.desc = certEditDescEl.value.trim(); cert.imagen = pendingCertImg || "";
    } else {
      certState.push({ id:"cert_"+Date.now(), empresa: certEditEmpresa.value.trim(), nombre, desc: certEditDescEl.value.trim(), imagen: pendingCertImg || "" });
    }
    saveData(SK_CERT, certState); renderAdminCert(); renderPublicCertificaciones(); certEditOverlay.hidden = true;
  });

  if (certEditDel) certEditDel.addEventListener("click", () => {
    if (!editingCertId || !confirm("¿Eliminar esta certificación?")) return;
    certState = certState.filter(x => x.id !== editingCertId);
    saveData(SK_CERT, certState); renderAdminCert(); renderPublicCertificaciones(); certEditOverlay.hidden = true;
  });

  /* ========================================================
     INICIALIZACIÓN
  ======================================================== */
  setupWaLinks();
  renderPublicKits();
  renderPublicInstalaciones();
  renderPublicCertificaciones();

})();
