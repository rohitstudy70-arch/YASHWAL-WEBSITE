/**
 * YASHWAL PHARMACEUTICAL PRIVATE LIMITED
 * Self-Contained Admin CMS & Lead Inbox Controller
 * Supports Instant Browser Preview + Live GitHub Contents API Publishing
 */

const STORAGE_KEYS = {
  passHash: "yashwal_admin_pass_hash",
  sessionUnlocked: "yashwal_admin_session",
  productsPreview: "yashwal_cms_products_preview",
  sitePreview: "yashwal_cms_site_preview",
  stagedUploads: "yashwal_cms_staged_uploads",
  inquiries: "yashwal_inquiries",
  ghConfig: "yashwal_admin_gh_cfg"
};

const adminState = {
  productsPayload: {
    company: "YASHWAL PHARMACEUTICAL PVT. LTD.",
    lastUpdated: new Date().toISOString().slice(0, 10),
    note: "Sample third-party manufacturing formulation catalog.",
    formulations: []
  },
  siteData: {
    lastUpdated: new Date().toISOString().slice(0, 10),
    company: {},
    directors: [],
    news: [],
    careers: []
  },
  stagedUploads: {},
  inquiries: [],
  gh: {
    owner: "rohitstudy70-arch",
    repo: "YASHWAL-WEBSITE",
    branch: "main",
    token: "",
    remember: false
  },
  dirty: false
};

document.addEventListener("DOMContentLoaded", () => {
  initAuthGate();
});

async function sha256Hex(text) {
  if (window.crypto?.subtle) {
    const bytes = new TextEncoder().encode(text);
    const digest = await window.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Minimal deterministic fallback only if WebCrypto unavailable (e.g. non-secure context)
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fallback-${(hash >>> 0).toString(16)}`;
}

/* ==========================================================================
   Authentication Gate (Local Passcode Hash OR GitHub PAT)
   ========================================================================== */
function initAuthGate() {
  const overlay = document.getElementById("adminAuthOverlay");
  const shell = document.getElementById("adminShell");
  const form = document.getElementById("adminAuthForm");
  const input = document.getElementById("adminPasscodeInput");
  const confirmGroup = document.getElementById("confirmPasscodeGroup");
  const confirmInput = document.getElementById("adminPasscodeConfirm");
  const heading = document.getElementById("authHeading");
  const subtext = document.getElementById("authSubtext");
  const label = document.getElementById("authPasscodeLabel");
  const submitBtn = document.getElementById("authSubmitBtn");
  const errorBox = document.getElementById("authError");
  const resetBtn = document.getElementById("resetPasscodeBtn");

  function refreshAuthMode() {
    const hasHash = Boolean(localStorage.getItem(STORAGE_KEYS.passHash));
    if (hasHash) {
      heading.textContent = "Admin Portal Sign In";
      subtext.textContent = "Apna Admin Passcode ya GitHub Token (github_pat_ / ghp_) enter karein.";
      label.innerHTML = "Admin Passcode / GitHub Token <span>*</span>";
      confirmGroup.style.display = "none";
      submitBtn.textContent = "Sign In to Admin";
      resetBtn.style.display = "inline-block";
    } else {
      heading.textContent = "Set Admin Passcode";
      subtext.textContent = "Pehli baar setup: Apna 4+ character Admin Passcode banayein (browser mein SHA-256 hash mein safe rahega), ya directly GitHub Token se sign in karein.";
      label.innerHTML = "Create Passcode (or GitHub PAT) <span>*</span>";
      confirmGroup.style.display = "block";
      submitBtn.textContent = "Save Passcode & Open Admin";
      resetBtn.style.display = "none";
    }
  }

  function unlockShell() {
    sessionStorage.setItem(STORAGE_KEYS.sessionUnlocked, "1");
    overlay.hidden = true;
    shell.hidden = false;
    bootAdminPanel();
  }

  if (sessionStorage.getItem(STORAGE_KEYS.sessionUnlocked) === "1") {
    unlockShell();
    return;
  }

  refreshAuthMode();

  resetBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.passHash);
    sessionStorage.removeItem(STORAGE_KEYS.sessionUnlocked);
    errorBox.textContent = "";
    input.value = "";
    confirmInput.value = "";
    refreshAuthMode();
    showToast("Local passcode reset — create a new passcode.");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.textContent = "";
    const val = input.value.trim();
    if (val.length < 4) {
      errorBox.textContent = "Minimum 4 characters required.";
      return;
    }

    const looksLikeGhToken = val.startsWith("github_pat_") || val.startsWith("ghp_");
    if (looksLikeGhToken) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Verifying GitHub Token...";
      try {
        const ok = await verifyGithubToken(adminState.gh.owner, adminState.gh.repo, val);
        if (!ok) throw new Error("Repository access denied for this token.");
        adminState.gh.token = val;
        if (!localStorage.getItem(STORAGE_KEYS.passHash)) {
          const hash = await sha256Hex(val);
          localStorage.setItem(STORAGE_KEYS.passHash, hash);
        }
        unlockShell();
      } catch (err) {
        errorBox.textContent = err.message || "GitHub token verification failed.";
      } finally {
        submitBtn.disabled = false;
        refreshAuthMode();
      }
      return;
    }

    const existingHash = localStorage.getItem(STORAGE_KEYS.passHash);
    const valHash = await sha256Hex(val);

    if (!existingHash) {
      if (val !== confirmInput.value.trim()) {
        errorBox.textContent = "Passcodes match nahi kar rahe. Dubara check karein.";
        return;
      }
      localStorage.setItem(STORAGE_KEYS.passHash, valHash);
      unlockShell();
      return;
    }

    if (valHash !== existingHash) {
      errorBox.textContent = "Wrong passcode. Sahi passcode ya GitHub Token enter karein.";
      return;
    }

    unlockShell();
  });
}

async function verifyGithubToken(owner, repo, token) {
  const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json"
    }
  });
  return res.ok;
}

/* ==========================================================================
   Boot Admin Data & UI
   ========================================================================== */
async function bootAdminPanel() {
  bindTopBarActions();
  bindTabNavigation();
  bindProductEditor();
  bindContentAddButtons();
  bindInquiriesControls();
  bindCompanyAndPublishControls();
  await loadAllAdminData();
  renderAllAdminViews();
}

async function loadAllAdminData() {
  // 1. Formulations
  const prodPreview = readJsonStorage(STORAGE_KEYS.productsPreview);
  if (prodPreview && Array.isArray(prodPreview.formulations)) {
    adminState.productsPayload = prodPreview;
  } else {
    try {
      const res = await fetch("data/formulations.json", { cache: "no-store" });
      if (res.ok) {
        adminState.productsPayload = await res.json();
      }
    } catch {
      // keep default
    }
  }

  // 2. Site Data
  const sitePreview = readJsonStorage(STORAGE_KEYS.sitePreview);
  if (sitePreview && sitePreview.company) {
    adminState.siteData = sitePreview;
  } else {
    try {
      const res = await fetch("data/site-data.json", { cache: "no-store" });
      if (res.ok) {
        adminState.siteData = await res.json();
      }
    } catch {
      // keep default
    }
  }

  // 3. Staged uploads & Inquiries & GH settings
  adminState.stagedUploads = readJsonStorage(STORAGE_KEYS.stagedUploads) || {};
  adminState.inquiries = readJsonStorage(STORAGE_KEYS.inquiries) || [];
  const ghCfg = readJsonStorage(STORAGE_KEYS.ghConfig);
  if (ghCfg) {
    adminState.gh = { ...adminState.gh, ...ghCfg };
  }
  updateSyncBadges();
}

function readJsonStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveInstantPreview(silent = false) {
  adminState.productsPayload.lastUpdated = new Date().toISOString().slice(0, 10);
  adminState.siteData.lastUpdated = new Date().toISOString().slice(0, 10);
  localStorage.setItem(STORAGE_KEYS.productsPreview, JSON.stringify(adminState.productsPayload));
  localStorage.setItem(STORAGE_KEYS.sitePreview, JSON.stringify(adminState.siteData));
  localStorage.setItem(STORAGE_KEYS.stagedUploads, JSON.stringify(adminState.stagedUploads));
  adminState.dirty = false;
  updateSyncBadges();
  renderStats();
  if (!silent) {
    showToast("Instant Preview saved! Ab 'View Site' kholkar check karein.");
  }
}

function updateSyncBadges() {
  const badge = document.getElementById("syncStatusBadge");
  const tag = document.getElementById("previewStateTag");
  const ghTag = document.getElementById("ghStatusTag");
  const hasPreview = Boolean(localStorage.getItem(STORAGE_KEYS.productsPreview) || localStorage.getItem(STORAGE_KEYS.sitePreview));
  const stagedCount = Object.keys(adminState.stagedUploads || {}).length;

  if (badge) {
    badge.className = adminState.dirty || hasPreview ? "admin-badge" : "admin-badge admin-badge--ok";
    if (adminState.dirty) {
      badge.textContent = "Unsaved Edits (Click Save Preview or Publish)";
    } else if (hasPreview) {
      badge.textContent = `Local Preview Active${stagedCount ? ` • ${stagedCount} Image(s) Queued` : ""}`;
    } else {
      badge.textContent = "Synced With Live Site JSON";
    }
  }
  if (tag) {
    tag.textContent = hasPreview ? "Local Preview Override Active" : "Live JSON Active";
  }
  if (ghTag) {
    ghTag.textContent = adminState.gh.token ? "Token Configured" : "Token Not Set";
    ghTag.className = adminState.gh.token ? "tag tag--teal" : "tag";
  }
}

function bindTopBarActions() {
  document.getElementById("savePreviewBtn")?.addEventListener("click", () => saveInstantPreview(false));
  document.getElementById("publishLiveBtn")?.addEventListener("click", () => publishAllToGithub());
  document.getElementById("lockAdminBtn")?.addEventListener("click", () => {
    sessionStorage.removeItem(STORAGE_KEYS.sessionUnlocked);
    window.location.reload();
  });
  document.getElementById("clearPreviewBtn")?.addEventListener("click", async () => {
    localStorage.removeItem(STORAGE_KEYS.productsPreview);
    localStorage.removeItem(STORAGE_KEYS.sitePreview);
    localStorage.removeItem(STORAGE_KEYS.stagedUploads);
    adminState.stagedUploads = {};
    adminState.dirty = false;
    await loadAllAdminData();
    renderAllAdminViews();
    showToast("Local preview cleared — reverted to live JSON files.");
  });
}

function bindTabNavigation() {
  const tabs = Array.from(document.querySelectorAll("[data-admin-tab]"));
  const panels = {
    overview: document.getElementById("tabOverview"),
    products: document.getElementById("tabProducts"),
    content: document.getElementById("tabContent"),
    inquiries: document.getElementById("tabInquiries"),
    settings: document.getElementById("tabSettings")
  };

  function activateTab(key) {
    tabs.forEach((btn) => {
      const match = btn.dataset.adminTab === key;
      btn.classList.toggle("is-active", match);
      btn.setAttribute("aria-selected", String(match));
    });
    Object.entries(panels).forEach(([k, el]) => {
      if (el) el.hidden = k !== key;
    });
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.adminTab));
  });

  document.querySelectorAll("[data-jump-tab]").forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.jumpTab));
  });
}

function renderAllAdminViews() {
  renderStats();
  renderProductsTable();
  renderDirectorsList();
  renderNewsList();
  renderCareersList();
  renderInquiriesList();
  populateCompanySettingsForm();
  updateSyncBadges();
}

function renderStats() {
  const s = adminState.siteData;
  setText("statProducts", adminState.productsPayload.formulations.length);
  setText("statDirectors", (s.directors || []).length);
  setText("statNews", (s.news || []).length);
  setText("statCareers", (s.careers || []).length);
  setText("statInquiries", adminState.inquiries.length);
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = String(val);
}

/* ==========================================================================
   Tab 2: Products & Formulations CRUD
   ========================================================================== */
function bindProductEditor() {
  document.getElementById("adminProductSearch")?.addEventListener("input", renderProductsTable);
  document.getElementById("adminDosageFilter")?.addEventListener("change", renderProductsTable);
  document.getElementById("addNewProductBtn")?.addEventListener("click", () => openProductModal(-1));

  const modal = document.getElementById("productEditorModal");
  const close = () => {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
  };
  document.getElementById("closeProductModalBtn")?.addEventListener("click", close);
  document.getElementById("cancelProductModalBtn")?.addEventListener("click", close);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });

  const fileInput = document.getElementById("prodImageFile");
  fileInput?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const processed = await resizeImageFile(file, 800, 800, false);
      const idSlug = (document.getElementById("prodId").value.trim() || `prod-${Date.now()}`)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-");
      const repoPath = `assets/products/${idSlug}.jpg`;
      adminState.stagedUploads[repoPath] = {
        base64: processed.base64,
        dataUrl: processed.dataUrl
      };
      document.getElementById("prodImagePath").value = repoPath;
      showProdPreview(processed.dataUrl);
      showToast("Product photo staged cleanly.");
    } catch {
      showToast("Image process karne mein error aaya.");
    }
  });

  document.getElementById("removeProdImageBtn")?.addEventListener("click", () => {
    document.getElementById("prodImagePath").value = "";
    document.getElementById("prodImageFile").value = "";
    document.getElementById("prodImagePreviewWrap").style.display = "none";
  });

  document.getElementById("productEditorForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const idx = Number(document.getElementById("prodEditIndex").value);
    const entry = {
      id: document.getElementById("prodId").value.trim(),
      composition: document.getElementById("prodComposition").value.trim(),
      dosageForm: document.getElementById("prodDosageForm").value,
      subType: document.getElementById("prodSubType").value.trim(),
      therapeuticCategory: document.getElementById("prodCategory").value.trim(),
      packSize: document.getElementById("prodPackSize").value.trim(),
      zone: document.getElementById("prodZone").value.trim(),
      moq: document.getElementById("prodMoq").value.trim()
    };
    const brandName = document.getElementById("prodBrandName").value.trim();
    if (brandName) entry.brandName = brandName;
    const imgPath = document.getElementById("prodImagePath").value.trim();
    if (imgPath) entry.image = imgPath;

    if (idx >= 0) {
      adminState.productsPayload.formulations[idx] = entry;
    } else {
      adminState.productsPayload.formulations.unshift(entry);
    }

    adminState.dirty = true;
    saveInstantPreview(true);
    renderProductsTable();
    close();
    showToast(idx >= 0 ? "Product updated & saved to preview!" : "New product added & saved to preview!");
  });
}

function showProdPreview(src) {
  const wrap = document.getElementById("prodImagePreviewWrap");
  const img = document.getElementById("prodImagePreviewImg");
  if (!wrap || !img) return;
  if (src) {
    img.src = src;
    wrap.style.display = "flex";
  } else {
    wrap.style.display = "none";
  }
}

function resolvePreviewMediaSrc(path) {
  if (!path) return "";
  if (adminState.stagedUploads?.[path]?.dataUrl) {
    return adminState.stagedUploads[path].dataUrl;
  }
  return path;
}

function openProductModal(index) {
  const modal = document.getElementById("productEditorModal");
  const item = index >= 0 ? adminState.productsPayload.formulations[index] : null;
  document.getElementById("productModalTitle").textContent = item ? `Edit ${item.id}` : "Add New Formulation";
  document.getElementById("prodEditIndex").value = String(index);
  document.getElementById("prodId").value = item?.id || `YP-NEW-${String(adminState.productsPayload.formulations.length + 1).padStart(3, "0")}`;
  document.getElementById("prodBrandName").value = item?.brandName || "";
  document.getElementById("prodComposition").value = item?.composition || "";
  document.getElementById("prodDosageForm").value = item?.dosageForm || "Tablets";
  document.getElementById("prodSubType").value = item?.subType || "";
  document.getElementById("prodCategory").value = item?.therapeuticCategory || "";
  document.getElementById("prodPackSize").value = item?.packSize || "";
  document.getElementById("prodZone").value = item?.zone || "";
  document.getElementById("prodMoq").value = item?.moq || "";
  document.getElementById("prodImageFile").value = "";
  document.getElementById("prodImagePath").value = item?.image || "";
  showProdPreview(resolvePreviewMediaSrc(item?.image || ""));

  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
}

function renderProductsTable() {
  const tbody = document.getElementById("adminProductsTbody");
  if (!tbody) return;
  const q = (document.getElementById("adminProductSearch")?.value || "").trim().toLowerCase();
  const dosage = document.getElementById("adminDosageFilter")?.value || "All";

  tbody.innerHTML = "";
  adminState.productsPayload.formulations.forEach((item, index) => {
    if (dosage !== "All" && item.dosageForm !== dosage) return;
    const hay = `${item.id} ${item.brandName || ""} ${item.composition} ${item.therapeuticCategory}`.toLowerCase();
    if (q && !hay.includes(q)) return;

    const tr = document.createElement("tr");
    const imgSrc = resolvePreviewMediaSrc(item.image);
    const thumbHtml = imgSrc
      ? `<img src="${escapeAttr(imgSrc)}" alt="" class="admin-thumb" />`
      : `<span class="tag" style="font-size:0.7rem;">No Img</span>`;

    tr.innerHTML = `
      <td>${thumbHtml}</td>
      <td><strong>${escapeHtml(item.id)}</strong></td>
      <td>
        ${item.brandName ? `<span class="tag tag--teal" style="margin-bottom:4px;">${escapeHtml(item.brandName)}</span><br>` : ""}
        <span>${escapeHtml(item.composition)}</span>
      </td>
      <td>${escapeHtml(item.dosageForm)}<br><small style="color:var(--grey);">${escapeHtml(item.therapeuticCategory)}</small></td>
      <td>${escapeHtml(item.packSize)}<br><small style="color:var(--o-deep); font-weight:700;">MOQ: ${escapeHtml(item.moq)}</small></td>
      <td>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn--outline btn--sm" data-edit-prod="${index}">Edit</button>
          <button type="button" class="chat-chip" data-del-prod="${index}">Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("[data-edit-prod]").forEach((btn) => {
    btn.addEventListener("click", () => openProductModal(Number(btn.dataset.editProd)));
  });
  tbody.querySelectorAll("[data-del-prod]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.delProd);
      const item = adminState.productsPayload.formulations[idx];
      if (!item) return;
      adminState.productsPayload.formulations.splice(idx, 1);
      adminState.dirty = true;
      saveInstantPreview(true);
      renderProductsTable();
      showToast(`Deleted ${item.id}.`);
    });
  });
}

/* ==========================================================================
   Tab 3: Directors (with Photo Upload / Blank Toggle), News & Careers
   ========================================================================== */
function bindContentAddButtons() {
  document.getElementById("addDirectorBtn")?.addEventListener("click", () => {
    adminState.siteData.directors.push({
      id: `DIR-${String(adminState.siteData.directors.length + 1).padStart(3, "0")}`,
      name: "New Director Name",
      homeSubtitle: "Strategy & Operations",
      pageSubtitle: "Yashwal Pharmaceutical Private Limited",
      badge: "Director",
      roleTag: "Director",
      initials: "ND",
      photo: "",
      showPhoto: false,
      bio: "Leading strategic pharmaceutical initiatives and B2B operations."
    });
    adminState.dirty = true;
    saveInstantPreview(true);
    renderDirectorsList();
    showToast("New director card added.");
  });

  document.getElementById("addNewsBtn")?.addEventListener("click", () => {
    adminState.siteData.news.unshift({
      id: `NEWS-${Date.now()}`,
      tag: "Company Update",
      tagVariant: "tag--teal",
      title: "New Corporate Milestone",
      text: "Update description for latest announcement or product launch."
    });
    adminState.dirty = true;
    saveInstantPreview(true);
    renderNewsList();
    showToast("New bulletin added.");
  });

  document.getElementById("addCareerBtn")?.addEventListener("click", () => {
    adminState.siteData.careers.push({
      id: `JOB-${Date.now()}`,
      tag: "Sales & Growth",
      tagVariant: "",
      title: "Area Business Manager",
      text: "Lead distributor relations and territory coverage.",
      roleValue: "Area Business Manager"
    });
    adminState.dirty = true;
    saveInstantPreview(true);
    renderCareersList();
    showToast("New career role added.");
  });
}

function renderDirectorsList() {
  const wrap = document.getElementById("adminDirectorsList");
  if (!wrap) return;
  wrap.innerHTML = "";

  (adminState.siteData.directors || []).forEach((dir, idx) => {
    const card = document.createElement("div");
    card.className = "admin-item-card";
    const previewSrc = dir.showPhoto && dir.photo ? resolvePreviewMediaSrc(dir.photo) : "";
    const photoPreview = previewSrc
      ? `<img src="${escapeAttr(previewSrc)}" alt="" class="admin-thumb" style="width:68px;height:68px;border-radius:14px;" />`
      : `<div class="admin-thumb" style="width:68px;height:68px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--grey);">Blank</div>`;

    card.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div style="display:flex;align-items:center;gap:12px;">
          ${photoPreview}
          <div>
            <strong>${escapeHtml(dir.name)}</strong><br>
            <small style="color:var(--grey);">${dir.showPhoto ? "Photo Visible" : "Blank Frame Active"}</small>
          </div>
        </div>
        <button type="button" class="chat-chip" data-del-dir="${idx}">Remove</button>
      </div>
      <div class="admin-grid-2">
        <div class="form-group">
          <label class="form-label">Full Name</label>
          <input type="text" class="form-control" data-dir-field="name" data-idx="${idx}" value="${escapeAttr(dir.name)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Badge Label</label>
          <input type="text" class="form-control" data-dir-field="badge" data-idx="${idx}" value="${escapeAttr(dir.badge || "Director")}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Subtitle (Home &amp; Directors Page)</label>
        <input type="text" class="form-control" data-dir-field="homeSubtitle" data-idx="${idx}" value="${escapeAttr(dir.homeSubtitle || "")}" />
      </div>
      <div class="form-group">
        <label class="form-label">Leadership Bio</label>
        <textarea rows="3" class="form-control" data-dir-field="bio" data-idx="${idx}">${escapeHtml(dir.bio || "")}</textarea>
      </div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
        <label class="btn btn--outline btn--sm" style="cursor:pointer;">
          Upload Photo
          <input type="file" accept="image/*" data-dir-upload="${idx}" style="display:none;" />
        </label>
        <button type="button" class="btn btn--sm ${dir.showPhoto ? "btn--outline" : "btn--primary"}" data-dir-toggle-blank="${idx}">
          ${dir.showPhoto ? "Make Photo Blank" : "Blank Mode ON (Click if Photo Added)"}
        </button>
      </div>
    `;
    wrap.appendChild(card);
  });

  wrap.querySelectorAll("[data-dir-field]").forEach((el) => {
    el.addEventListener("input", () => {
      const idx = Number(el.dataset.idx);
      const field = el.dataset.dirField;
      adminState.siteData.directors[idx][field] = el.value;
      if (field === "homeSubtitle") {
        adminState.siteData.directors[idx].pageSubtitle = el.value;
      }
      adminState.dirty = true;
      updateSyncBadges();
    });
  });

  wrap.querySelectorAll("[data-dir-upload]").forEach((input) => {
    input.addEventListener("change", async (e) => {
      const idx = Number(input.dataset.dirUpload);
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const processed = await resizeImageFile(file, 800, 800, true);
        const slug = (adminState.siteData.directors[idx].name || `director-${idx}`)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        const repoPath = `assets/directors/${slug}.jpg`;
        adminState.stagedUploads[repoPath] = {
          base64: processed.base64,
          dataUrl: processed.dataUrl
        };
        adminState.siteData.directors[idx].photo = repoPath;
        adminState.siteData.directors[idx].showPhoto = true;
        adminState.dirty = true;
        saveInstantPreview(true);
        renderDirectorsList();
        showToast("Director photo updated in preview!");
      } catch {
        showToast("Director photo process fail hua.");
      }
    });
  });

  wrap.querySelectorAll("[data-dir-toggle-blank]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.dirToggleBlank);
      const dir = adminState.siteData.directors[idx];
      dir.showPhoto = !dir.showPhoto && Boolean(dir.photo);
      adminState.dirty = true;
      saveInstantPreview(true);
      renderDirectorsList();
      showToast(dir.showPhoto ? "Director photo enabled." : "Director portrait frame set to Blank.");
    });
  });

  wrap.querySelectorAll("[data-del-dir]").forEach((btn) => {
    btn.addEventListener("click", () => {
      adminState.siteData.directors.splice(Number(btn.dataset.delDir), 1);
      adminState.dirty = true;
      saveInstantPreview(true);
      renderDirectorsList();
    });
  });
}

function renderNewsList() {
  const wrap = document.getElementById("adminNewsList");
  if (!wrap) return;
  wrap.innerHTML = "";
  (adminState.siteData.news || []).forEach((item, idx) => {
    const card = document.createElement("div");
    card.className = "admin-item-card";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="tag ${escapeAttr(item.tagVariant || "")}">${escapeHtml(item.tag)}</span>
        <button type="button" class="chat-chip" data-del-news="${idx}">Delete</button>
      </div>
      <div class="admin-grid-2">
        <div class="form-group">
          <label class="form-label">Tag</label>
          <input type="text" class="form-control" data-news-field="tag" data-idx="${idx}" value="${escapeAttr(item.tag)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Title</label>
          <input type="text" class="form-control" data-news-field="title" data-idx="${idx}" value="${escapeAttr(item.title)}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea rows="2" class="form-control" data-news-field="text" data-idx="${idx}">${escapeHtml(item.text)}</textarea>
      </div>
    `;
    wrap.appendChild(card);
  });

  wrap.querySelectorAll("[data-news-field]").forEach((el) => {
    el.addEventListener("input", () => {
      adminState.siteData.news[Number(el.dataset.idx)][el.dataset.newsField] = el.value;
      adminState.dirty = true;
      updateSyncBadges();
    });
  });
  wrap.querySelectorAll("[data-del-news]").forEach((btn) => {
    btn.addEventListener("click", () => {
      adminState.siteData.news.splice(Number(btn.dataset.delNews), 1);
      adminState.dirty = true;
      saveInstantPreview(true);
      renderNewsList();
    });
  });
}

function renderCareersList() {
  const wrap = document.getElementById("adminCareersList");
  if (!wrap) return;
  wrap.innerHTML = "";
  (adminState.siteData.careers || []).forEach((job, idx) => {
    const card = document.createElement("div");
    card.className = "admin-item-card";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="tag ${escapeAttr(job.tagVariant || "")}">${escapeHtml(job.tag)}</span>
        <button type="button" class="chat-chip" data-del-job="${idx}">Delete</button>
      </div>
      <div class="admin-grid-2">
        <div class="form-group">
          <label class="form-label">Department Tag</label>
          <input type="text" class="form-control" data-job-field="tag" data-idx="${idx}" value="${escapeAttr(job.tag)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Role Title</label>
          <input type="text" class="form-control" data-job-field="title" data-idx="${idx}" value="${escapeAttr(job.title)}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Role Description</label>
        <textarea rows="2" class="form-control" data-job-field="text" data-idx="${idx}">${escapeHtml(job.text)}</textarea>
      </div>
    `;
    wrap.appendChild(card);
  });

  wrap.querySelectorAll("[data-job-field]").forEach((el) => {
    el.addEventListener("input", () => {
      const idx = Number(el.dataset.idx);
      const field = el.dataset.jobField;
      adminState.siteData.careers[idx][field] = el.value;
      if (field === "title") {
        adminState.siteData.careers[idx].roleValue = el.value;
      }
      adminState.dirty = true;
      updateSyncBadges();
    });
  });
  wrap.querySelectorAll("[data-del-job]").forEach((btn) => {
    btn.addEventListener("click", () => {
      adminState.siteData.careers.splice(Number(btn.dataset.delJob), 1);
      adminState.dirty = true;
      saveInstantPreview(true);
      renderCareersList();
    });
  });
}

/* ==========================================================================
   Tab 4: Inquiries & Leads Inbox
   ========================================================================== */
function bindInquiriesControls() {
  document.getElementById("adminLeadSearch")?.addEventListener("input", renderInquiriesList);
  document.getElementById("adminLeadStatusFilter")?.addEventListener("change", renderInquiriesList);

  document.getElementById("addSampleLeadBtn")?.addEventListener("click", () => {
    adminState.inquiries.unshift({
      id: `LEAD-${Date.now()}`,
      createdAt: new Date().toISOString(),
      fullName: "Sample Partner Inquiry",
      companyName: "Bihar Pharma Distributors",
      phone: "9876543210",
      email: "partner@example.com",
      cityState: "Gaya, Bihar",
      dosageRequired: "PCD / Distributorship Partnership",
      batchQuantity: "District / Regional Distributorship",
      targetComposition: "Interested in Yashortho Pain Relief Oil (Roll On) & Tablets PCD range.",
      status: "New"
    });
    localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(adminState.inquiries));
    renderStats();
    renderInquiriesList();
    showToast("Sample B2B lead added to Inbox.");
  });

  document.getElementById("exportLeadsCsvBtn")?.addEventListener("click", () => {
    if (!adminState.inquiries.length) {
      showToast("Export karne ke liye abhi koi inquiry nahi hai.");
      return;
    }
    const cols = ["createdAt", "status", "fullName", "companyName", "phone", "email", "cityState", "dosageRequired", "batchQuantity", "resumeName", "targetComposition"];
    const lines = [cols.join(",")].concat(
      adminState.inquiries.map((row) =>
        cols.map((c) => `"${String(row[c] || "").replace(/"/g, '""')}"`).join(",")
      )
    );
    downloadBlob(lines.join("\n"), `yashwal-inquiries-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv;charset=utf-8;");
  });
}

function renderInquiriesList() {
  const wrap = document.getElementById("adminLeadsList");
  if (!wrap) return;
  const q = (document.getElementById("adminLeadSearch")?.value || "").trim().toLowerCase();
  const statusFilter = document.getElementById("adminLeadStatusFilter")?.value || "All";

  const filtered = adminState.inquiries.filter((lead) => {
    if (statusFilter !== "All" && lead.status !== statusFilter) return false;
    const hay = `${lead.fullName} ${lead.companyName} ${lead.cityState} ${lead.phone} ${lead.dosageRequired} ${lead.targetComposition}`.toLowerCase();
    return !q || hay.includes(q);
  });

  if (!filtered.length) {
    wrap.innerHTML = `<div class="checklist-card__note">Abhi koi saved inquiry nahi hai. Jab bhi koi visitor Contact / Quote form submit karega (ya aap "+ Add Test Lead" dabayenge), wo yahan dikhega.</div>`;
    return;
  }

  wrap.innerHTML = "";
  filtered.forEach((lead) => {
    const idx = adminState.inquiries.indexOf(lead);
    const digits = String(lead.phone || "").replace(/\D/g, "");
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    const waReply = `https://wa.me/${waPhone}?text=${encodeURIComponent(`Namaste ${lead.fullName} ji, Yashwal Pharmaceutical Pvt. Ltd. se aapki inquiry (${lead.dosageRequired}) ke sambandh mein sampark kar rahe hain.`)}`;
    const mailReply = `mailto:${encodeURIComponent(lead.email || "")}?subject=${encodeURIComponent(`Re: ${lead.dosageRequired} - Yashwal Pharmaceutical`)}`;

    const resumeBlock = lead.resumeName
      ? `<div style="margin-top:6px;"><span class="tag tag--teal">Resume: ${escapeHtml(lead.resumeName)}${lead.resumeSize ? ` (${escapeHtml(lead.resumeSize)})` : ""}</span></div>`
      : "";
    const resumeBtn = lead.resumeDataUrl
      ? `<a href="${escapeAttr(lead.resumeDataUrl)}" download="${escapeAttr(lead.resumeName || "resume")}" class="btn btn--primary btn--sm">Download Resume</a>`
      : "";

    const el = document.createElement("div");
    el.className = "admin-item-card";
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
        <div>
          <span class="tag ${lead.status === "Closed" ? "tag--teal" : ""}">${escapeHtml(lead.status || "New")}</span>
          <strong style="margin-left:8px;">${escapeHtml(lead.fullName)}</strong> · <span>${escapeHtml(lead.companyName)}</span>
          <div style="font-size:0.8rem;color:var(--grey);margin-top:4px;">
            ${escapeHtml(lead.cityState)} • ${escapeHtml(lead.phone)} • ${escapeHtml(lead.email)} • ${new Date(lead.createdAt || Date.now()).toLocaleString()}
          </div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <select class="form-control" style="padding:6px 10px;width:auto;" data-lead-status="${idx}">
            <option value="New" ${lead.status === "New" ? "selected" : ""}>New</option>
            <option value="Contacted" ${lead.status === "Contacted" ? "selected" : ""}>Contacted</option>
            <option value="Closed" ${lead.status === "Closed" ? "selected" : ""}>Closed</option>
          </select>
          <button type="button" class="chat-chip" data-del-lead="${idx}">Delete</button>
        </div>
      </div>
      <div style="font-size:0.88rem;">
        <strong>Category:</strong> ${escapeHtml(lead.dosageRequired)} (${escapeHtml(lead.batchQuantity || "Standard MOQ")})<br />
        <strong>Message:</strong> ${escapeHtml(lead.targetComposition)}
        ${resumeBlock}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${resumeBtn}
        ${waPhone ? `<a href="${waReply}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">WhatsApp Reply</a>` : ""}
        ${lead.email ? `<a href="${mailReply}" class="btn btn--outline btn--sm">Email Reply</a>` : ""}
      </div>
    `;
    wrap.appendChild(el);
  });

  wrap.querySelectorAll("[data-lead-status]").forEach((sel) => {
    sel.addEventListener("change", () => {
      adminState.inquiries[Number(sel.dataset.leadStatus)].status = sel.value;
      localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(adminState.inquiries));
      renderInquiriesList();
      showToast("Lead status updated.");
    });
  });

  wrap.querySelectorAll("[data-del-lead]").forEach((btn) => {
    btn.addEventListener("click", () => {
      adminState.inquiries.splice(Number(btn.dataset.delLead), 1);
      localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(adminState.inquiries));
      renderStats();
      renderInquiriesList();
      showToast("Inquiry deleted.");
    });
  });
}

/* ==========================================================================
   Tab 5: Company Settings & GitHub Live Publish
   ========================================================================== */
function populateCompanySettingsForm() {
  const c = adminState.siteData.company || {};
  setVal("compTagline", c.tagline || "");
  setVal("compCin", c.cin || "");
  setVal("compGstin", c.gstin || "");
  setVal("compAddress", c.address || "");
  setVal("compPhone1", c.phonePrimary || "");
  setVal("compPhone2", c.phoneSecondary || "");
  setVal("compWhatsapp", c.whatsappNumber || "");
  setVal("compEmail", c.email || "");
  setVal("compInsta", c.social?.instagram || "");
  setVal("compFb", c.social?.facebook || "");
  setVal("compLinkedin", c.social?.linkedin || "");

  setVal("ghOwner", adminState.gh.owner || "rohitstudy70-arch");
  setVal("ghRepo", adminState.gh.repo || "YASHWAL-WEBSITE");
  setVal("ghToken", adminState.gh.token || "");
  const chk = document.getElementById("ghRememberToken");
  if (chk) chk.checked = Boolean(adminState.gh.remember);
}

function setVal(id, v) {
  const el = document.getElementById(id);
  if (el) el.value = v;
}

function bindCompanyAndPublishControls() {
  document.getElementById("companySettingsForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const c = adminState.siteData.company || {};
    c.tagline = document.getElementById("compTagline").value.trim();
    c.cin = document.getElementById("compCin").value.trim();
    c.gstin = document.getElementById("compGstin").value.trim();
    c.address = document.getElementById("compAddress").value.trim();
    c.phonePrimary = document.getElementById("compPhone1").value.trim();
    c.phoneSecondary = document.getElementById("compPhone2").value.trim();
    c.whatsappNumber = document.getElementById("compWhatsapp").value.trim();
    c.email = document.getElementById("compEmail").value.trim();
    c.social = {
      instagram: document.getElementById("compInsta").value.trim(),
      facebook: document.getElementById("compFb").value.trim(),
      linkedin: document.getElementById("compLinkedin").value.trim()
    };
    adminState.siteData.company = c;
    adminState.dirty = true;
    saveInstantPreview(false);
  });

  const syncGhFromInputs = () => {
    adminState.gh.owner = document.getElementById("ghOwner").value.trim() || "rohitstudy70-arch";
    adminState.gh.repo = document.getElementById("ghRepo").value.trim() || "YASHWAL-WEBSITE";
    adminState.gh.token = document.getElementById("ghToken").value.trim();
    adminState.gh.remember = Boolean(document.getElementById("ghRememberToken").checked);
    if (adminState.gh.remember && adminState.gh.token) {
      localStorage.setItem(STORAGE_KEYS.ghConfig, JSON.stringify(adminState.gh));
    } else {
      localStorage.removeItem(STORAGE_KEYS.ghConfig);
    }
    updateSyncBadges();
  };

  document.getElementById("testGhBtn")?.addEventListener("click", async () => {
    syncGhFromInputs();
    if (!adminState.gh.token) {
      showGhLog("Pehle apna GitHub Personal Access Token enter karein.", true);
      return;
    }
    showGhLog("GitHub repo connection check ho raha hai...");
    try {
      const ok = await verifyGithubToken(adminState.gh.owner, adminState.gh.repo, adminState.gh.token);
      if (!ok) throw new Error("Token invalid hai ya YASHWAL-WEBSITE access nahi hai.");
      showGhLog(`Connected to ${adminState.gh.owner}/${adminState.gh.repo} ✓`);
      showToast("GitHub connection verified!");
    } catch (err) {
      showGhLog(err.message, true);
    }
  });

  document.getElementById("publishLiveFromSettingsBtn")?.addEventListener("click", () => {
    syncGhFromInputs();
    publishAllToGithub();
  });

  document.getElementById("downloadFormulationsBtn")?.addEventListener("click", () => {
    downloadBlob(JSON.stringify(adminState.productsPayload, null, 2), "formulations.json", "application/json");
  });

  document.getElementById("downloadSiteDataBtn")?.addEventListener("click", () => {
    downloadBlob(JSON.stringify(adminState.siteData, null, 2), "site-data.json", "application/json");
  });

  document.getElementById("changePasscodeBtn")?.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.passHash);
    sessionStorage.removeItem(STORAGE_KEYS.sessionUnlocked);
    window.location.reload();
  });
}

function showGhLog(msg, isError = false) {
  const box = document.getElementById("ghLogBox");
  if (!box) return;
  box.style.display = "block";
  box.style.color = isError ? "#b91c1c" : "#15803d";
  box.textContent = msg;
}

async function publishAllToGithub() {
  const tokenInput = document.getElementById("ghToken");
  if (tokenInput?.value.trim()) {
    adminState.gh.token = tokenInput.value.trim();
  }
  if (!adminState.gh.token) {
    document.querySelector('[data-admin-tab="settings"]')?.click();
    showToast("Live publish karne ke liye Settings tab mein GitHub Token dalein.");
    showGhLog("GitHub Token missing. Settings mein GitHub PAT paste karke dubara Publish dabayein.", true);
    return;
  }

  saveInstantPreview(true);
  const { owner, repo, branch, token } = adminState.gh;

  try {
    showGhLog("Uploading queued media & publishing JSON to GitHub...");
    // 1. Upload staged binary images first
    for (const [repoPath, payload] of Object.entries(adminState.stagedUploads || {})) {
      await githubPutFile(owner, repo, branch, token, repoPath, payload.base64, `Admin upload ${repoPath}`);
    }

    // 2. Commit data/formulations.json
    const prodB64 = utf8ToBase64(JSON.stringify(adminState.productsPayload, null, 2) + "\n");
    await githubPutFile(owner, repo, branch, token, "data/formulations.json", prodB64, "Admin: update product formulations");

    // 3. Commit data/site-data.json
    const siteB64 = utf8ToBase64(JSON.stringify(adminState.siteData, null, 2) + "\n");
    const lastCommit = await githubPutFile(owner, repo, branch, token, "data/site-data.json", siteB64, "Admin: update site content & directors");

    // Clear preview overrides & staged images after successful live commit
    adminState.stagedUploads = {};
    localStorage.removeItem(STORAGE_KEYS.stagedUploads);
    localStorage.removeItem(STORAGE_KEYS.productsPreview);
    localStorage.removeItem(STORAGE_KEYS.sitePreview);
    adminState.dirty = false;
    updateSyncBadges();

    const shortSha = lastCommit?.commit?.sha ? lastCommit.commit.sha.slice(0, 7) : "ok";
    showGhLog(`Published Live (${shortSha})! Vercel ~15 sec mein www.yashwalpharma.com par deploy kar dega.`);
    showToast("Published Live to GitHub!");
  } catch (err) {
    showGhLog(`Publish failed: ${err.message}`, true);
    showToast("GitHub publish failed — log check karein.");
  }
}

async function githubPutFile(owner, repo, branch, token, path, base64Content, message) {
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path}`;
  let existingSha;
  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json"
    }
  });
  if (getRes.ok) {
    const existing = await getRes.json();
    existingSha = existing.sha;
  }

  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message,
      content: base64Content,
      branch,
      ...(existingSha ? { sha: existingSha } : {})
    })
  });

  if (!putRes.ok) {
    const errJson = await putRes.json().catch(() => ({}));
    throw new Error(errJson.message || `HTTP ${putRes.status} for ${path}`);
  }
  return putRes.json();
}

/* ==========================================================================
   Image Resizing, Encoding & Helpers
   ========================================================================== */
function resizeImageFile(file, maxW, maxH, squareCrop) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));

        if (squareCrop) {
          const side = Math.min(img.width, img.height);
          const sx = (img.width - side) / 2;
          const sy = Math.max(0, (img.height - side) * 0.2);
          canvas.width = maxW;
          canvas.height = maxH;
          ctx.drawImage(img, sx, sy, side, side, 0, 0, maxW, maxH);
        } else {
          const scale = Math.min(1, maxW / img.width, maxH / img.height);
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }

        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        const base64 = dataUrl.split(",")[1];
        resolve({ dataUrl, base64 });
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function showToast(msg) {
  const toast = document.getElementById("adminToast");
  if (!toast) return;
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function escapeHtml(text) {
  const d = document.createElement("div");
  d.textContent = String(text ?? "");
  return d.innerHTML;
}

function escapeAttr(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
