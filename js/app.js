/**
 * YASHWAL PHARMACEUTICAL PVT. LTD.
 * Interactive B2B Catalog, Navigation, and Quote Form Controller
 */

const FALLBACK_FORMULATIONS = [
  {
    id: "YP-BRAND-001",
    brandName: "Yashortho Pain Relief Oil (Roll On)",
    composition: "Yashortho Pain Relief Oil (Roll On) — Natural Remedy for Muscular Pain",
    dosageForm: "Ointments & Topicals",
    subType: "Topical Roll-On Pain Relief Oil",
    therapeuticCategory: "Pain & Orthopedic",
    packSize: "60 ml Roll-On with Outer Carton",
    zone: "Topical & Ayurvedic Oil Line",
    moq: "Ready Stock / B2B Batch",
    image: "assets/products/yashortho-roll-on.jpg"
  },
  {
    id: "YP-TAB-001",
    composition: "Cefixime 200 mg + Potassium Clavulanate 125 mg",
    dosageForm: "Tablets",
    subType: "Film-Coated Tablet",
    therapeuticCategory: "Antibiotic",
    packSize: "10x10 Alu-Alu",
    zone: "Beta-Lactam Zone",
    moq: "500 Boxes"
  },
  {
    id: "YP-TAB-002",
    composition: "Amoxycillin 500 mg + Clavulanic Acid 125 mg",
    dosageForm: "Tablets",
    subType: "Film-Coated Tablet",
    therapeuticCategory: "Antibiotic",
    packSize: "10x1x10 Alu-Alu",
    zone: "Beta-Lactam Zone",
    moq: "500 Boxes"
  },
  {
    id: "YP-TAB-003",
    composition: "Aceclofenac 100 mg + Paracetamol 325 mg + Serratiopeptidase 15 mg",
    dosageForm: "Tablets",
    subType: "Film-Coated Tablet",
    therapeuticCategory: "Pain & Anti-Inflammatory",
    packSize: "10x10 Alu-Alu",
    zone: "Non-Beta-Lactam Zone",
    moq: "500 Boxes"
  },
  {
    id: "YP-TAB-004",
    composition: "Metformin HCl 500 mg (SR) + Glimepiride 2 mg",
    dosageForm: "Tablets",
    subType: "Sustained Release Bilayer Tablet",
    therapeuticCategory: "Anti-Diabetic",
    packSize: "10x10 Blister",
    zone: "Non-Beta-Lactam Zone",
    moq: "1,000 Boxes"
  },
  {
    id: "YP-CAP-001",
    composition: "Pantoprazole 40 mg (EC) + Domperidone 30 mg (SR)",
    dosageForm: "Capsules",
    subType: "Hard Gelatin Capsule (Enteric + SR Pellets)",
    therapeuticCategory: "Gastro & PPI",
    packSize: "10x10 Alu-Alu",
    zone: "Non-Beta-Lactam Zone",
    moq: "500 Boxes"
  },
  {
    id: "YP-CAP-004",
    composition: "Cholecalciferol (Vitamin D3) 60,000 IU",
    dosageForm: "Capsules",
    subType: "Softgel Capsule",
    therapeuticCategory: "Nutraceuticals & Vitamins",
    packSize: "10x1x4 Blister",
    zone: "Softgel Line",
    moq: "1,000 Boxes"
  },
  {
    id: "YP-LIQ-001",
    composition: "Ambroxol 15 mg + Terbutaline 1.25 mg + Guaiphenesin 50 mg / 5 ml",
    dosageForm: "Liquid Orals",
    subType: "Expectorant Syrup",
    therapeuticCategory: "Respiratory & Cough Care",
    packSize: "100 ml PET Bottle with Measuring Cap",
    zone: "Liquid Oral Section",
    moq: "2,000 Bottles"
  },
  {
    id: "YP-DRY-001",
    composition: "Cefpodoxime Proxetil 50 mg / 5 ml",
    dosageForm: "Dry Syrups & Sachets",
    subType: "Dry Syrup with Sterile Water",
    therapeuticCategory: "Pediatric Antibiotic",
    packSize: "30 ml HDPE Bottle + WFI",
    zone: "Beta-Lactam Dry Powder Line",
    moq: "1,500 Bottles"
  },
  {
    id: "YP-INJ-001",
    composition: "Ceftriaxone 1000 mg + Sulbactam 500 mg",
    dosageForm: "Injectables",
    subType: "Dry Powder Injection",
    therapeuticCategory: "Critical Care Antibiotic",
    packSize: "1.5 gm Glass Vial + 10 ml WFI + Tray",
    zone: "Aseptic Sterile Block",
    moq: "1,000 Vials"
  },
  {
    id: "YP-OINT-001",
    composition: "Diclofenac Diethylamine 1.16% + Linseed Oil + Methyl Salicylate + Menthol",
    dosageForm: "Ointments & Topicals",
    subType: "Topical Pain Gel",
    therapeuticCategory: "Pain & Orthopedic",
    packSize: "30 gm Lami Tube with Carton",
    zone: "Topical Semi-Solid Line",
    moq: "2,000 Tubes"
  },
  {
    id: "YP-NUT-001",
    composition: "Whey Protein + DHA + Multivitamins + Essential Amino Acids (Sugar-Free)",
    dosageForm: "Nutraceuticals",
    subType: "Protein Powder Jar",
    therapeuticCategory: "Nutraceuticals & Wellness",
    packSize: "200 gm / 400 gm Tin Jar",
    zone: "FSSAI Nutraceutical Block",
    moq: "500 Jars"
  }
];

const state = {
  formulations: [],
  activeDosage: "All",
  searchQuery: "",
  therapeuticCategory: "All"
};

document.addEventListener("DOMContentLoaded", () => {
  initYear();
  initNavbar();
  initScrollReveal();
  initDynamicSiteData();
  initCatalog();
  initSpecModal();
  initChecklistCopy();
  initPartnerAndCareerCTAs();
  initServiceEnquiryModal();
  initQuoteForm();
  initResumeUploadForm();
  initInstantNavigation();
});

function initYear() {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* ==========================================================================
   Navigation, Scroll Spy & Mobile Menu
   ========================================================================== */
function initNavbar() {
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const mobileNav = document.getElementById("mobileNav");
  const desktopLinks = Array.from(document.querySelectorAll("#navLinks a"));
  const hashLinks = desktopLinks.filter((link) => (link.getAttribute("href") || "").startsWith("#"));
  const sections = hashLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  const currentFile = currentPath.includes(".") ? currentPath : `${currentPath}.html`;
  const isHomePage = currentFile === "index.html" || currentFile === "";

  function closeMobileNav() {
    if (!mobileNav || !navToggle) return;
    mobileNav.classList.remove("is-open");
    mobileNav.setAttribute("aria-hidden", "true");
    navToggle.setAttribute("aria-expanded", "false");
  }

  const dropdowns = Array.from(document.querySelectorAll(".nav-dropdown"));

  function closeDropdowns(except = null) {
    dropdowns.forEach((dd) => {
      if (dd === except) return;
      dd.classList.remove("is-open");
      dd.querySelector(".nav-dropdown__trigger")?.setAttribute("aria-expanded", "false");
    });
  }

  dropdowns.forEach((dd) => {
    const trigger = dd.querySelector(".nav-dropdown__trigger");
    trigger?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !dd.classList.contains("is-open");
      closeDropdowns(willOpen ? dd : null);
      dd.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });
    dd.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeDropdowns());
    });
  });

  document.addEventListener("click", () => closeDropdowns());

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mobileNav.classList.toggle("is-open");
      mobileNav.setAttribute("aria-hidden", String(!isOpen));
      navToggle.setAttribute("aria-expanded", String(isOpen));
      if (typeof window.gsapToggleMobileNav === "function") {
        window.gsapToggleMobileNav(mobileNav, isOpen);
      }
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileNav);
    });

    const mobileGroups = Array.from(mobileNav.querySelectorAll(".mobile-nav-group"));
    mobileGroups.forEach((group) => {
      const trigger = group.querySelector(".mobile-nav-group__trigger");
      trigger?.addEventListener("click", () => {
        const willOpen = !group.classList.contains("is-open");
        mobileGroups.forEach((g) => {
          g.classList.remove("is-open");
          g.querySelector(".mobile-nav-group__trigger")?.setAttribute("aria-expanded", "false");
        });
        group.classList.toggle("is-open", willOpen);
        trigger.setAttribute("aria-expanded", String(willOpen));
      });
    });

    // Highlight active link inside mobile menu and open its parent group if applicable
    mobileNav.querySelectorAll("a").forEach((link) => {
      const hrefFile = (link.getAttribute("href") || "").replace(/^\//, "");
      const isMatch = hrefFile === currentFile || hrefFile.replace(".html", "") === currentFile.replace(".html", "");
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        const parentGroup = link.closest(".mobile-nav-group");
        if (parentGroup) {
          parentGroup.classList.add("is-open");
          parentGroup.querySelector(".mobile-nav-group__trigger")?.setAttribute("aria-expanded", "true");
        }
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMobileNav();
        closeDropdowns();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 900) {
        closeMobileNav();
      }
    });
  }

  if (!isHomePage) {
    desktopLinks.forEach((link) => {
      const href = link.getAttribute("href") || "";
      const hrefFile = href.replace(/^\//, "");
      const match = hrefFile === currentFile || (hrefFile.replace(".html", "") === currentFile.replace(".html", ""));
      link.classList.toggle("is-active", match);
    });
    dropdowns.forEach((dd) => {
      const hasActiveChild = Array.from(dd.querySelectorAll("a")).some((a) =>
        a.classList.contains("is-active")
      );
      dd.querySelector(".nav-dropdown__trigger")?.classList.toggle("is-active", hasActiveChild);
    });
  }

  function applyScrollUI() {
    if (navbar) {
      navbar.classList.toggle("is-scrolled", window.scrollY > 12);
    }

    if (typeof window.ScrollTrigger === "undefined") {
      const scrollProgress = document.getElementById("scrollProgress");
      if (scrollProgress) {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const pct = maxScroll > 0 ? Math.min(100, (window.scrollY / maxScroll) * 100) : 0;
        scrollProgress.style.width = `${pct.toFixed(1)}%`;
      }
    }

    if (!isHomePage) return;

    const scrollPosition = window.scrollY + 130;
    let activeId = "#home";
    for (const section of sections) {
      if (section.offsetTop <= scrollPosition) {
        activeId = `#${section.id}`;
      }
    }

    desktopLinks.forEach((link) => {
      const href = link.getAttribute("href") || "";
      const isMatch = hashLinks.length
        ? href === activeId
        : href === "index.html" || href === "#home";
      link.classList.toggle("is-active", isMatch);
    });

    dropdowns.forEach((dd) => {
      const hasActiveChild = Array.from(dd.querySelectorAll("a")).some(
        (a) => a.getAttribute("href") === activeId
      );
      dd.querySelector(".nav-dropdown__trigger")?.classList.toggle("is-active", hasActiveChild);
    });
  }

  let scrollRafPending = false;
  function updateOnScroll() {
    if (scrollRafPending) return;
    scrollRafPending = true;
    requestAnimationFrame(() => {
      scrollRafPending = false;
      applyScrollUI();
    });
  }

  window.addEventListener("scroll", updateOnScroll, { passive: true });
  applyScrollUI();
}

/* ==========================================================================
   IntersectionObserver Scroll Reveal
   ========================================================================== */
function initScrollReveal() {
  if (typeof window.gsap !== "undefined") {
    return;
  }
  const elements = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   Modular Formulation Catalog (loads data/formulations.json)
   ========================================================================== */
function resolveMediaUrl(path) {
  if (!path) return "";
  try {
    const stagedRaw = localStorage.getItem("yashwal_cms_staged_uploads");
    if (stagedRaw) {
      const staged = JSON.parse(stagedRaw);
      if (staged?.[path]?.dataUrl) return staged[path].dataUrl;
    }
  } catch {
    // ignore storage errors
  }
  return path;
}

async function initCatalog() {
  const hasCatalogGrid = Boolean(document.getElementById("productsGrid"));
  if (!hasCatalogGrid) {
    bindCatalogControls();
    return;
  }

  try {
    const previewRaw = localStorage.getItem("yashwal_cms_products_preview");
    if (previewRaw) {
      const preview = JSON.parse(previewRaw);
      if (Array.isArray(preview?.formulations)) {
        state.formulations = preview.formulations;
      }
    }
  } catch {
    // ignore storage errors
  }

  if (!state.formulations.length) {
    try {
      const cacheRaw = sessionStorage.getItem("yashwal_formulations_cache_v1");
      if (cacheRaw) {
        const cached = JSON.parse(cacheRaw);
        if (cached && Date.now() - Number(cached.ts || 0) < 300000 && Array.isArray(cached.formulations)) {
          state.formulations = cached.formulations;
        }
      }
    } catch {
      // ignore sessionStorage errors
    }
  }

  if (!state.formulations.length) {
    try {
      const response = await fetch("data/formulations.json", { cache: "default" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const payload = await response.json();
      state.formulations = Array.isArray(payload.formulations)
        ? payload.formulations
        : FALLBACK_FORMULATIONS;
      try {
        sessionStorage.setItem(
          "yashwal_formulations_cache_v1",
          JSON.stringify({ ts: Date.now(), formulations: state.formulations })
        );
      } catch {
        // ignore quota errors
      }
    } catch {
      // Graceful fallback when opened directly via file:// without a local HTTP server
      state.formulations = FALLBACK_FORMULATIONS;
    }
  }

  populateTherapeuticOptions(state.formulations);
  bindCatalogControls();

  const urlParams = new URLSearchParams(window.location.search);
  const initialDosage = urlParams.get("dosage");
  const initialQuery = urlParams.get("q");
  if (initialDosage) {
    state.activeDosage = initialDosage;
    syncTabButtons(initialDosage);
  }
  if (initialQuery) {
    state.searchQuery = initialQuery.trim().toLowerCase();
    const searchInput = document.getElementById("catalogSearch");
    if (searchInput) searchInput.value = initialQuery;
  }

  renderCatalog();
}

function populateTherapeuticOptions(items) {
  const select = document.getElementById("therapeuticFilter");
  if (!select) return;

  const categories = Array.from(
    new Set(items.map((item) => item.therapeuticCategory).filter(Boolean))
  ).sort();

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    select.appendChild(option);
  });
}

function bindCatalogControls() {
  const tabButtons = document.querySelectorAll("#dosageTabs .tab-btn");
  const searchInput = document.getElementById("catalogSearch");
  const therapeuticSelect = document.getElementById("therapeuticFilter");
  const resetBtn = document.getElementById("resetCatalogBtn");
  const emptyResetBtn = document.getElementById("emptyResetBtn");
  const capabilityButtons = document.querySelectorAll("[data-filter-dosage]");
  const footerLinks = document.querySelectorAll("[data-footer-dosage]");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setDosageFilter(btn.dataset.dosage || "All");
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      state.searchQuery = event.target.value.trim().toLowerCase();
      renderCatalog();
    });
  }

  if (therapeuticSelect) {
    therapeuticSelect.addEventListener("change", (event) => {
      state.therapeuticCategory = event.target.value;
      renderCatalog();
    });
  }

  const resetAll = () => {
    state.activeDosage = "All";
    state.searchQuery = "";
    state.therapeuticCategory = "All";
    if (searchInput) searchInput.value = "";
    if (therapeuticSelect) therapeuticSelect.value = "All";
    syncTabButtons("All");
    renderCatalog();
  };

  if (resetBtn) resetBtn.addEventListener("click", resetAll);
  if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAll);

  capabilityButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetDosage = btn.dataset.filterDosage || "All";
      const productsEl = document.getElementById("products");
      if (productsEl) {
        setDosageFilter(targetDosage);
        productsEl.scrollIntoView({ behavior: "smooth" });
      } else {
        window.location.href = `products.html?dosage=${encodeURIComponent(targetDosage)}`;
      }
    });
  });

  footerLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetDosage = link.dataset.footerDosage || "All";
      setDosageFilter(targetDosage);
    });
  });
}

function setDosageFilter(dosage) {
  state.activeDosage = dosage;
  syncTabButtons(dosage);
  renderCatalog();
}

function syncTabButtons(activeDosage) {
  document.querySelectorAll("#dosageTabs .tab-btn").forEach((btn) => {
    const isMatch = btn.dataset.dosage === activeDosage;
    btn.classList.toggle("is-active", isMatch);
    btn.setAttribute("aria-selected", String(isMatch));
  });
}

function renderCatalog() {
  const grid = document.getElementById("productsGrid");
  const countEl = document.getElementById("catalogCount");
  const emptyState = document.getElementById("catalogEmptyState");
  if (!grid || !countEl || !emptyState) return;

  const filtered = state.formulations.filter((item) => {
    const matchesDosage =
      state.activeDosage === "All" || item.dosageForm === state.activeDosage;
    const matchesTherapeutic =
      state.therapeuticCategory === "All" ||
      item.therapeuticCategory === state.therapeuticCategory;
    const haystack = `${item.id || ""} ${item.brandName || ""} ${item.composition} ${item.dosageForm} ${item.subType} ${item.therapeuticCategory} ${item.packSize}`.toLowerCase();
    const matchesSearch =
      !state.searchQuery || haystack.includes(state.searchQuery);

    return matchesDosage && matchesTherapeutic && matchesSearch;
  });

  countEl.textContent = `Showing ${filtered.length} of ${state.formulations.length} sample formulations`;

  if (filtered.length === 0) {
    grid.innerHTML = "";
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  grid.innerHTML = "";

  const fragment = document.createDocumentFragment();
  filtered.forEach((item) => {
    fragment.appendChild(createProductCard(item));
  });
  grid.appendChild(fragment);

  const renderedCards = grid.querySelectorAll(".product-card");
  if (typeof window.initTiltOnElements === "function") {
    window.initTiltOnElements(renderedCards);
  }
  if (typeof window.gsapAnimateProducts === "function") {
    window.gsapAnimateProducts(renderedCards);
  }
}

function createProductCard(item) {
  const card = document.createElement("article");
  card.className = "product-card tilt-3d";

  const top = document.createElement("div");
  top.className = "product-card__top";

  const dosageTag = document.createElement("span");
  dosageTag.className = "tag";
  dosageTag.textContent = item.dosageForm;

  const idLabel = document.createElement("span");
  idLabel.className = "product-card__id";
  idLabel.textContent = item.id;

  top.append(dosageTag, idLabel);

  const title = document.createElement("h3");
  title.className = "product-card__title";
  title.textContent = item.composition;

  const specs = document.createElement("dl");
  specs.className = "product-card__specs";

  const rows = [
    ["Dosage Type", item.subType],
    ["Therapeutic Segment", item.therapeuticCategory],
    ["Standard Pack", item.packSize],
    ["Facility Zone", item.zone]
  ];

  rows.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "product-card__spec-row";
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    row.append(dt, dd);
    specs.appendChild(row);
  });

  const body = document.createElement("div");
  if (item.image) {
    const media = document.createElement("div");
    media.className = "product-card__media";
    const img = document.createElement("img");
    img.src = resolveMediaUrl(item.image);
    img.alt = item.brandName || item.composition;
    img.loading = "lazy";
    media.appendChild(img);
    body.appendChild(media);
  }
  body.append(top, title, specs);

  const footer = document.createElement("div");
  footer.className = "product-card__footer";

  const moq = document.createElement("span");
  moq.className = "product-card__moq";
  moq.textContent = `MOQ: ${item.moq}`;

  const actions = document.createElement("div");
  actions.className = "product-card__actions";

  const specsBtn = document.createElement("button");
  specsBtn.type = "button";
  specsBtn.className = "btn btn--outline btn--sm";
  specsBtn.textContent = "Specs";
  specsBtn.addEventListener("click", () => openSpecModal(item));

  const inquireBtn = document.createElement("button");
  inquireBtn.type = "button";
  inquireBtn.className = "btn btn--primary btn--sm";
  inquireBtn.textContent = "Inquire for Batch";
  inquireBtn.addEventListener("click", () => prefillBatchInquiry(item));

  actions.append(specsBtn, inquireBtn);
  footer.append(moq, actions);
  card.append(body, footer);
  return card;
}

function prefillBatchInquiry(item) {
  const dosageSelect = document.getElementById("dosageRequired");
  const compositionField = document.getElementById("targetComposition");
  const contactSection = document.getElementById("contact");
  const msg = `Batch Quote Request for [${item.id}] ${item.composition} (${item.subType}, Pack: ${item.packSize}, MOQ: ${item.moq}). Please share B2B rate & lead time.`;

  if (!contactSection) {
    window.location.href = `contact.html?dosage=${encodeURIComponent(item.dosageForm)}&composition=${encodeURIComponent(msg)}`;
    return;
  }

  if (dosageSelect) {
    const matchingOption = Array.from(dosageSelect.options).find(
      (opt) => opt.value === item.dosageForm
    );
    if (matchingOption) {
      dosageSelect.value = item.dosageForm;
    }
  }

  if (compositionField) {
    compositionField.value = msg;
  }

  contactSection.scrollIntoView({ behavior: "smooth" });
  setTimeout(() => {
    document.getElementById("fullName")?.focus({ preventScroll: true });
  }, 450);
}

/* ==========================================================================
   Formulation Quick-Inspect Modal & KYC Copy Helper
   ========================================================================== */
let activeModalItem = null;

function initSpecModal() {
  const modal = document.getElementById("specModal");
  const closeBtn = document.getElementById("specModalClose");
  const dismissBtn = document.getElementById("specModalDismiss");
  const quoteBtn = document.getElementById("specModalQuoteBtn");
  if (!modal) return;

  const closeModal = () => {
    if (modal.hidden) return;
    const finalize = () => {
      modal.hidden = true;
      modal.setAttribute("aria-hidden", "true");
      activeModalItem = null;
    };
    if (typeof window.gsapCloseModal === "function") {
      window.gsapCloseModal(modal, finalize);
    } else {
      finalize();
    }
  };

  closeBtn?.addEventListener("click", closeModal);
  dismissBtn?.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  quoteBtn?.addEventListener("click", () => {
    const selected = activeModalItem;
    closeModal();
    if (selected) prefillBatchInquiry(selected);
  });
}

function openSpecModal(item) {
  const modal = document.getElementById("specModal");
  const dosageEl = document.getElementById("specModalDosage");
  const titleEl = document.getElementById("specModalTitle");
  const bodyEl = document.getElementById("specModalBody");
  if (!modal || !dosageEl || !titleEl || !bodyEl) return;

  activeModalItem = item;
  dosageEl.textContent = `${item.dosageForm} • ${item.id}`;
  titleEl.textContent = item.composition;
  bodyEl.innerHTML = "";

  if (item.image) {
    const mediaWrap = document.createElement("div");
    mediaWrap.className = "modal-media";
    const img = document.createElement("img");
    img.src = resolveMediaUrl(item.image);
    img.alt = item.brandName || item.composition;
    mediaWrap.appendChild(img);
    bodyEl.appendChild(mediaWrap);
  }

  const rows = [
    ["Formulation Code", item.id],
    ["Dosage Sub-Type", item.subType],
    ["Therapeutic Segment", item.therapeuticCategory],
    ["Standard Packaging", item.packSize],
    ["Production Zone", item.zone],
    ["Minimum Order Quantity", item.moq],
    ["Quality Release", "COA + WHO-GMP Aligned Batch QC"]
  ];

  rows.forEach(([label, val]) => {
    const row = document.createElement("div");
    row.className = "modal-specs__row";
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = val;
    row.append(dt, dd);
    bodyEl.appendChild(row);
  });

  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  if (typeof window.gsapOpenModal === "function") {
    window.gsapOpenModal(modal);
  }
  document.getElementById("specModalClose")?.focus();
}

function initChecklistCopy() {
  const btn = document.getElementById("copyChecklistBtn");
  if (!btn) return;

  btn.addEventListener("click", async () => {
    const checklistText = [
      "YASHWAL PHARMACEUTICAL PVT. LTD. - Third-Party Onboarding KYC Checklist:",
      "1. Valid Wholesale / Marketing Drug License (Form 20B & 21B) or FSSAI for Nutraceuticals",
      "2. Active GST Registration Certificate",
      "3. Company PAN & Authorized Signatory KYC",
      "4. Brand Name, Non-Resemblance Undertaking & Manufacturing Agreement"
    ].join("\n");

    try {
      await navigator.clipboard.writeText(checklistText);
      btn.textContent = "Checklist Copied ✓";
      setTimeout(() => {
        btn.textContent = "Copy Partner KYC Checklist";
      }, 2200);
    } catch {
      btn.textContent = "Copy Unavailable — Please Select Manually";
    }
  });
}

function initPartnerAndCareerCTAs() {
  const partnerBtn = document.getElementById("partnerCtaBtn");
  const careerBtns = document.querySelectorAll(".career-apply-btn");
  const dosageSelect = document.getElementById("dosageRequired");
  const batchSelect = document.getElementById("batchQuantity");
  const messageField = document.getElementById("targetComposition");
  const contactSection = document.getElementById("contact");

  const jumpToForm = (categoryValue, batchValue, prefillMessage) => {
    if (dosageSelect) dosageSelect.value = categoryValue;
    if (batchSelect && batchValue) batchSelect.value = batchValue;
    if (messageField) messageField.value = prefillMessage;
    contactSection?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => document.getElementById("fullName")?.focus({ preventScroll: true }), 450);
  };

  partnerBtn?.addEventListener("click", () => {
    if (!contactSection) {
      window.location.href = "contact.html?intent=partner";
      return;
    }
    jumpToForm(
      "PCD / Distributorship Partnership",
      "District / Regional Distributorship",
      "Interested in becoming a Business Partner / Distributor / PCD Associate with Yashwal Pharmaceutical Private Limited. Please share product list and terms."
    );
  });

  careerBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const role = btn.dataset.role || "Pharmaceutical Role";
      if (document.getElementById("resumeForm")) {
        selectRoleForResumeUpload(role);
        return;
      }
      if (!contactSection) {
        window.location.href = `contact.html?intent=career&role=${encodeURIComponent(role)}`;
        return;
      }
      jumpToForm(
        "Career / Job Application",
        "Career / General Inquiry",
        `Job Application for: ${role}. Experience / Current City: `
      );
    });
  });

  if (contactSection) {
    const params = new URLSearchParams(window.location.search);
    const intent = params.get("intent");
    const paramDosage = params.get("dosage");
    const paramComp = params.get("composition");
    if (intent === "partner") {
      if (dosageSelect) dosageSelect.value = "PCD / Distributorship Partnership";
      if (batchSelect) batchSelect.value = "District / Regional Distributorship";
      if (messageField) {
        messageField.value =
          "Interested in becoming a Business Partner / Distributor / PCD Associate with Yashwal Pharmaceutical Private Limited. Please share product list and terms.";
      }
    } else if (intent === "career") {
      const role = params.get("role") || "Pharmaceutical Role";
      if (dosageSelect) dosageSelect.value = "Career / Job Application";
      if (batchSelect) batchSelect.value = "Career / General Inquiry";
      if (messageField) messageField.value = `Job Application for: ${role}. Experience / Current City: `;
    } else if (paramDosage || paramComp) {
      if (dosageSelect && paramDosage) {
        const matchOpt = Array.from(dosageSelect.options).find((o) => o.value === paramDosage);
        if (matchOpt) dosageSelect.value = paramDosage;
      }
      if (messageField && paramComp) messageField.value = paramComp;
    }
  }
}

/* ==========================================================================
   B2B Manufacturing Quote Form Validation
   ========================================================================== */
function initQuoteForm() {
  const form = document.getElementById("quoteForm");
  const statusBox = document.getElementById("formStatus");
  if (!form || !statusBox) return;

  const validators = {
    fullName: (val) => (val.trim().length >= 2 ? "" : "Please enter your full name."),
    companyName: (val) => (val.trim().length >= 2 ? "" : "Please enter your company or firm name."),
    phone: (val) => {
      const digits = val.replace(/\D/g, "");
      return digits.length >= 10 ? "" : "Please enter a valid 10+ digit phone or WhatsApp number.";
    },
    email: (val) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
        ? ""
        : "Please enter a valid business email address.",
    cityState: (val) => (val.trim().length >= 2 ? "" : "Please enter your city and state."),
    dosageRequired: (val) => (val ? "" : "Please select a dosage form."),
    targetComposition: (val) =>
      val.trim().length >= 8
        ? ""
        : "Please specify your target composition or batch inquiry details."
  };

  Object.keys(validators).forEach((fieldName) => {
    const input = document.getElementById(fieldName);
    if (!input) return;
    input.addEventListener("blur", () => validateField(fieldName, validators[fieldName]));
    input.addEventListener("input", () => {
      if (input.classList.contains("is-invalid")) {
        validateField(fieldName, validators[fieldName]);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    statusBox.className = "form-status";
    statusBox.textContent = "";

    let hasError = false;
    Object.entries(validators).forEach(([fieldName, fn]) => {
      if (!validateField(fieldName, fn)) {
        hasError = true;
      }
    });

    if (hasError) {
      statusBox.className = "form-status is-error";
      statusBox.textContent = "Please review the highlighted fields before submitting your manufacturing inquiry.";
      return;
    }

    const formData = new FormData(form);
    const fullName = String(formData.get("fullName") || "").trim();
    const company = String(formData.get("companyName") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const cityState = String(formData.get("cityState") || "").trim();
    const dosage = String(formData.get("dosageRequired") || "").trim();
    const batchQuantity = String(formData.get("batchQuantity") || "").trim();
    const targetComp = String(formData.get("targetComposition") || "").trim();

    // Persist B2B / Career submission cleanly for the Admin Leads Inbox
    try {
      const existingLeads = JSON.parse(localStorage.getItem("yashwal_inquiries") || "[]");
      existingLeads.unshift({
        id: `LEAD-${Date.now()}`,
        createdAt: new Date().toISOString(),
        fullName,
        companyName: company,
        phone,
        email,
        cityState,
        dosageRequired: dosage,
        batchQuantity,
        targetComposition: targetComp,
        status: "New"
      });
      localStorage.setItem("yashwal_inquiries", JSON.stringify(existingLeads.slice(0, 150)));
    } catch {
      // ignore storage quota failures
    }

    const quoteSummary = [
      "B2B Third-Party Manufacturing Quote Request - YASHWAL PHARMACEUTICAL PVT. LTD.",
      `Contact: ${fullName} (${company})`,
      `Phone: ${phone} | Email: ${email}`,
      `Location: ${cityState}`,
      `Dosage Form: ${dosage}`,
      `Estimated Batch Qty: ${batchQuantity}`,
      `Composition / Notes: ${targetComp}`
    ].join("\n");

    const waUrl = `https://wa.me/917493074985?text=${encodeURIComponent(quoteSummary)}`;
    const mailUrl = `mailto:Info.yashwalpharma@zohomail.in?subject=${encodeURIComponent(`B2B Inquiry - ${company} (${dosage})`)}&body=${encodeURIComponent(quoteSummary)}`;

    statusBox.className = "form-status is-success";
    statusBox.innerHTML = `<strong>Quote Request Ready for ${escapeHtml(company)}</strong><br />Your inquiry for <strong>${escapeHtml(dosage)}</strong> is validated. Send it directly via WhatsApp, Email, or copy the summary below.<div class="form-status__actions"><a class="btn btn--whatsapp btn--sm" href="${waUrl}" target="_blank" rel="noopener noreferrer">Send via WhatsApp (+91 7493074985)</a><a class="btn btn--accent btn--sm" href="${mailUrl}">Send via Email</a><button type="button" class="btn btn--outline btn--sm" id="copyQuoteSummaryBtn">Copy Quote Summary</button></div>`;

    document.getElementById("copyQuoteSummaryBtn")?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      try {
        await navigator.clipboard.writeText(quoteSummary);
        btn.textContent = "Copied ✓";
      } catch {
        btn.textContent = "Copy Failed";
      }
    });

    form.reset();
  });
}

function validateField(fieldName, validatorFn) {
  const input = document.getElementById(fieldName);
  const errorEl = document.getElementById(`${fieldName}Error`);
  if (!input || !errorEl) return true;

  const message = validatorFn(input.value);
  errorEl.textContent = message;
  input.classList.toggle("is-invalid", Boolean(message));
  return !message;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/* ==========================================================================
   Dynamic CMS Site-Data Hydration (Directors, News, Careers & Company Info)
   ========================================================================== */
async function initDynamicSiteData() {
  let siteData = null;
  try {
    const previewRaw = localStorage.getItem("yashwal_cms_site_preview");
    if (previewRaw) {
      siteData = JSON.parse(previewRaw);
    }
  } catch {
    // ignore preview errors
  }

  if (!siteData) {
    try {
      const cacheRaw = sessionStorage.getItem("yashwal_site_data_cache_v1");
      if (cacheRaw) {
        const cached = JSON.parse(cacheRaw);
        if (cached && Date.now() - Number(cached.ts || 0) < 120000 && cached.data) {
          siteData = cached.data;
        }
      }
    } catch {
      // ignore sessionStorage errors
    }
  }

  if (!siteData) {
    try {
      const res = await fetch("data/site-data.json", { cache: "default" });
      if (res.ok) {
        siteData = await res.json();
        try {
          sessionStorage.setItem(
            "yashwal_site_data_cache_v1",
            JSON.stringify({ ts: Date.now(), data: siteData })
          );
        } catch {
          // ignore quota errors
        }
      }
    } catch {
      return;
    }
  }
  if (!siteData) return;

  renderDynamicDirectors(siteData.directors || []);
  renderDynamicNews(siteData.news || []);
  renderDynamicCareers(siteData.careers || []);
  applyCompanyOverrides(siteData.company);
}

function applyCompanyOverrides(company) {
  if (!company) return;
  const taglineEl = document.querySelector(".hero__tagline-eyebrow");
  if (taglineEl && company.tagline) taglineEl.textContent = company.tagline;
  const cinEl = document.querySelector(".hero__cin-row");
  if (cinEl && company.cin) cinEl.textContent = `CIN: ${company.cin}`;

  const footerEmail = document.querySelector('.footer a[href^="mailto:"]');
  if (footerEmail && company.email) {
    footerEmail.href = `mailto:${company.email}`;
    footerEmail.textContent = company.email;
  }
  const topPhones = document.querySelectorAll('.top-strip a[href^="tel:"]');
  if (topPhones[0] && company.phonePrimary) {
    topPhones[0].href = `tel:+91${company.phonePrimary}`;
    topPhones[0].textContent = company.phonePrimary;
  }
  if (topPhones[1] && company.phoneSecondary) {
    topPhones[1].href = `tel:+91${company.phoneSecondary}`;
    topPhones[1].textContent = company.phoneSecondary;
  }
}

function renderDynamicDirectors(directors) {
  const homeGrid = document.getElementById("directorsGridHome");
  const pageGrid = document.getElementById("directorsGridPage");
  if (!homeGrid && !pageGrid) return;

  const buildCard = (dir, isFullPage) => {
    const art = document.createElement("article");
    art.className = "card tilt-3d director-card";
    const imgSrc = dir.showPhoto && dir.photo ? resolveMediaUrl(dir.photo) : "";
    const photoBlock = imgSrc
      ? `<div class="director-photo-wrap"><img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(dir.name)} — Director, Yashwal Pharmaceutical Pvt. Ltd." class="director-photo" width="600" height="600" loading="lazy" /><span class="director-photo-badge">${escapeHtml(dir.badge || "Director")}</span></div>`
      : `<div class="director-photo-wrap director-photo-wrap--blank" aria-label="${escapeHtml(dir.badge || "Director")} photo frame"><span class="director-photo-badge">${escapeHtml(dir.badge || "Director")}</span></div>`;

    const sub = isFullPage ? (dir.pageSubtitle || dir.homeSubtitle || "") : (dir.homeSubtitle || "");
    const bioHtml = isFullPage && dir.bio ? `<p style="margin-top: 16px; margin-bottom: 0;">${escapeHtml(dir.bio)}</p>` : "";
    const roleTagHtml = isFullPage ? `<span class="tag tag--teal" style="margin-bottom: 6px;">${escapeHtml(dir.roleTag || "Director")}</span>` : "";

    art.innerHTML = `${photoBlock}<div class="director-card__header"><div class="director-avatar" aria-hidden="true">${escapeHtml(dir.initials || "DIR")}</div><div>${roleTagHtml}<h3 style="margin-bottom: 2px;">${escapeHtml(dir.name)}</h3><p style="margin: 0; font-size: 0.86rem; color: var(--color-text-light);">${escapeHtml(sub)}</p></div></div>${bioHtml}`;
    return art;
  };

  if (homeGrid) {
    homeGrid.innerHTML = "";
    directors.forEach((d) => homeGrid.appendChild(buildCard(d, false)));
    if (typeof window.initTiltOnElements === "function") {
      window.initTiltOnElements(homeGrid.querySelectorAll(".director-card"));
    }
  }
  if (pageGrid) {
    pageGrid.innerHTML = "";
    directors.forEach((d) => pageGrid.appendChild(buildCard(d, true)));
    if (typeof window.initTiltOnElements === "function") {
      window.initTiltOnElements(pageGrid.querySelectorAll(".director-card"));
    }
  }
}

function renderDynamicNews(news) {
  const grid = document.getElementById("newsGrid");
  if (!grid || !news.length) return;
  grid.innerHTML = "";
  news.forEach((item) => {
    const art = document.createElement("article");
    art.className = "card tilt-3d";
    const tagCls = item.tagVariant ? `tag ${item.tagVariant}` : "tag";
    art.innerHTML = `<span class="${escapeHtml(tagCls)}" style="margin-bottom: 12px;">${escapeHtml(item.tag)}</span><h3 class="card__title">${escapeHtml(item.title)}</h3><p class="card__text">${escapeHtml(item.text)}</p>`;
    grid.appendChild(art);
  });
  if (typeof window.initTiltOnElements === "function") {
    window.initTiltOnElements(grid.querySelectorAll(".card"));
  }
}

function renderDynamicCareers(careers) {
  const grid = document.getElementById("careersGrid");
  if (!grid || !careers.length) return;
  grid.innerHTML = "";
  careers.forEach((job) => {
    const art = document.createElement("article");
    art.className = "card tilt-3d";
    const tagCls = job.tagVariant ? `tag ${job.tagVariant}` : "tag";
    const roleAttr = job.roleValue || job.title;
    art.innerHTML = `<span class="${escapeHtml(tagCls)}" style="margin-bottom: 10px;">${escapeHtml(job.tag)}</span><h3 class="card__title">${escapeHtml(job.title)}</h3><p class="card__text">${escapeHtml(job.text)}</p><button type="button" class="cap-card__link career-apply-btn" data-role="${escapeHtml(roleAttr)}" style="margin-top: 14px;">Apply for This Role →</button>`;
    grid.appendChild(art);
  });

  grid.querySelectorAll(".career-apply-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const role = btn.dataset.role || "Pharmaceutical Role";
      if (document.getElementById("resumeForm")) {
        selectRoleForResumeUpload(role);
        return;
      }
      window.location.href = `contact.html?intent=career&role=${encodeURIComponent(role)}`;
    });
  });

  // Sync dynamic job roles into the Resume Upload role dropdown on careers.html
  const roleSelect = document.getElementById("resumeRole");
  if (roleSelect && careers.length) {
    const prevVal = roleSelect.value;
    roleSelect.innerHTML = "";
    careers.forEach((job) => {
      const val = job.roleValue || job.title;
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = val;
      roleSelect.appendChild(opt);
    });
    const otherOpt = document.createElement("option");
    otherOpt.value = "General / Other Pharma Role";
    otherOpt.textContent = "General / Other Pharma Role";
    roleSelect.appendChild(otherOpt);
    if (Array.from(roleSelect.options).some((o) => o.value === prevVal)) {
      roleSelect.value = prevVal;
    }
  }

  if (typeof window.initTiltOnElements === "function") {
    window.initTiltOnElements(grid.querySelectorAll(".card"));
  }
}

/* ==========================================================================
   Careers Resume Upload Section (careers.html#resume-upload)
   ========================================================================== */
function selectRoleForResumeUpload(role) {
  const roleSelect = document.getElementById("resumeRole");
  const section = document.getElementById("resume-upload");
  if (roleSelect) {
    let match = Array.from(roleSelect.options).find((opt) => opt.value === role);
    if (!match) {
      const opt = document.createElement("option");
      opt.value = role;
      opt.textContent = role;
      roleSelect.appendChild(opt);
    }
    roleSelect.value = role;
  }
  section?.scrollIntoView({ behavior: "smooth" });
  setTimeout(() => document.getElementById("resumeFullName")?.focus({ preventScroll: true }), 450);
}

function initResumeUploadForm() {
  const form = document.getElementById("resumeForm");
  const fileInput = document.getElementById("resumeFile");
  const dropzone = document.getElementById("resumeDropzone");
  const fileBadge = document.getElementById("resumeFileBadge");
  const fileNameEl = document.getElementById("resumeFileName");
  const fileSizeEl = document.getElementById("resumeFileSize");
  const clearFileBtn = document.getElementById("clearResumeBtn");
  const fileErrorEl = document.getElementById("resumeFileError");
  const statusBox = document.getElementById("resumeFormStatus");
  if (!form || !fileInput || !dropzone) return;

  let selectedResume = null;
  const MAX_BYTES = 3 * 1024 * 1024;
  const ALLOWED_EXTS = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png", ".webp"];

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function clearSelectedResume() {
    selectedResume = null;
    fileInput.value = "";
    if (fileBadge) fileBadge.hidden = true;
    dropzone.style.display = "flex";
  }

  function handleChosenFile(file) {
    if (!file) return;
    if (fileErrorEl) fileErrorEl.textContent = "";
    const lowerName = file.name.toLowerCase();
    const validExt = ALLOWED_EXTS.some((ext) => lowerName.endsWith(ext));
    if (!validExt) {
      if (fileErrorEl) fileErrorEl.textContent = "Please upload a PDF, DOC, DOCX, JPG, or PNG file.";
      clearSelectedResume();
      return;
    }
    if (file.size > MAX_BYTES) {
      if (fileErrorEl) fileErrorEl.textContent = "File size must be 3 MB or less.";
      clearSelectedResume();
      return;
    }

    selectedResume = {
      name: file.name,
      size: file.size,
      sizeLabel: formatBytes(file.size),
      type: file.type || "application/octet-stream",
      dataUrl: ""
    };

    if (fileNameEl) fileNameEl.textContent = file.name;
    if (fileSizeEl) fileSizeEl.textContent = selectedResume.sizeLabel;
    if (fileBadge) fileBadge.hidden = false;
    dropzone.style.display = "none";

    // Store DataURL in Admin Leads Inbox for files <= 1.5 MB so HR/Admin can download directly
    if (file.size <= 1.5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        if (selectedResume && typeof reader.result === "string") {
          selectedResume.dataUrl = reader.result;
        }
      };
      reader.readAsDataURL(file);
    }
  }

  fileInput.addEventListener("change", () => {
    handleChosenFile(fileInput.files?.[0]);
  });

  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("is-dragover");
  });
  dropzone.addEventListener("dragleave", () => {
    dropzone.classList.remove("is-dragover");
  });
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("is-dragover");
    const file = e.dataTransfer?.files?.[0];
    if (file) handleChosenFile(file);
  });

  clearFileBtn?.addEventListener("click", clearSelectedResume);

  const validators = {
    resumeFullName: (v) => (v.trim().length >= 2 ? "" : "Please enter your full name."),
    resumePhone: (v) => (v.replace(/\D/g, "").length >= 10 ? "" : "Please enter a valid 10+ digit phone or WhatsApp number."),
    resumeEmail: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email address."),
    resumeCity: (v) => (v.trim().length >= 2 ? "" : "Please enter your city or preferred territory."),
    resumeRole: (v) => (v ? "" : "Please select a role.")
  };

  Object.keys(validators).forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("blur", () => validateField(id, validators[id]));
    el.addEventListener("input", () => {
      if (el.classList.contains("is-invalid")) validateField(id, validators[id]);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (statusBox) {
      statusBox.className = "form-status";
      statusBox.textContent = "";
    }

    let hasError = false;
    Object.entries(validators).forEach(([id, fn]) => {
      if (!validateField(id, fn)) hasError = true;
    });

    if (!selectedResume) {
      if (fileErrorEl) fileErrorEl.textContent = "Please upload your Resume / CV file before submitting.";
      hasError = true;
    }

    if (hasError) {
      if (statusBox) {
        statusBox.className = "form-status is-error";
        statusBox.textContent = "Please complete all required candidate fields and attach your Resume.";
      }
      return;
    }

    const fullName = document.getElementById("resumeFullName").value.trim();
    const phone = document.getElementById("resumePhone").value.trim();
    const email = document.getElementById("resumeEmail").value.trim();
    const city = document.getElementById("resumeCity").value.trim();
    const role = document.getElementById("resumeRole").value.trim();
    const exp = document.getElementById("resumeExperience").value.trim();
    const notes = (document.getElementById("resumeNotes")?.value || "").trim();

    const summary = [
      "Career Application & Resume - YASHWAL PHARMACEUTICAL PVT. LTD.",
      `Candidate: ${fullName}`,
      `Phone: ${phone} | Email: ${email}`,
      `City / Territory: ${city}`,
      `Role Applied: ${role}`,
      `Experience: ${exp}`,
      `Resume File: ${selectedResume.name} (${selectedResume.sizeLabel})`,
      ...(notes ? [`Notes: ${notes}`] : [])
    ].join("\n");

    try {
      const existingLeads = JSON.parse(localStorage.getItem("yashwal_inquiries") || "[]");
      existingLeads.unshift({
        id: `RESUME-${Date.now()}`,
        createdAt: new Date().toISOString(),
        fullName,
        companyName: `Candidate (${exp})`,
        phone,
        email,
        cityState: city,
        dosageRequired: `Career: ${role}`,
        batchQuantity: exp,
        targetComposition: notes || `Applied for ${role} with uploaded resume ${selectedResume.name}.`,
        resumeName: selectedResume.name,
        resumeSize: selectedResume.sizeLabel,
        resumeDataUrl: selectedResume.dataUrl || "",
        status: "New"
      });
      localStorage.setItem("yashwal_inquiries", JSON.stringify(existingLeads.slice(0, 150)));
    } catch {
      // ignore storage quota errors
    }

    const waUrl = `https://wa.me/917493074985?text=${encodeURIComponent(summary)}`;
    const mailUrl = `mailto:Info.yashwalpharma@zohomail.in?subject=${encodeURIComponent(`Resume Application: ${role} - ${fullName}`)}&body=${encodeURIComponent(`${summary}\n\n(Please attach your resume file "${selectedResume.name}" to this email before sending.)`)}`;

    if (statusBox) {
      statusBox.className = "form-status is-success";
      statusBox.innerHTML = `<strong>Resume Saved for ${escapeHtml(fullName)}!</strong><br />Application for <strong>${escapeHtml(role)}</strong> (${escapeHtml(selectedResume.name)}) is logged cleanly. Forward directly to our HR Desk via Email (attach the file) or WhatsApp.<div class="form-status__actions"><a class="btn btn--whatsapp btn--sm" href="${waUrl}" target="_blank" rel="noopener noreferrer">Send via WhatsApp (+91 7493074985)</a><a class="btn btn--accent btn--sm" href="${mailUrl}">Open HR Email (Attach CV)</a><button type="button" class="btn btn--outline btn--sm" id="copyResumeSummaryBtn">Copy Summary</button></div>`;
      document.getElementById("copyResumeSummaryBtn")?.addEventListener("click", async (ev) => {
        const b = ev.currentTarget;
        try {
          await navigator.clipboard.writeText(summary);
          b.textContent = "Copied ✓";
        } catch {
          b.textContent = "Copy Failed";
        }
      });
    }

    form.reset();
    clearSelectedResume();
  });
}

/* ==========================================================================
   Service Card Click -> Enquiry Form Modal (services.html)
   ========================================================================== */
function initServiceEnquiryModal() {
  const modal = document.getElementById("serviceEnquiryModal");
  const cards = document.querySelectorAll(".service-enquiry-card");
  if (!modal || !cards.length) return;

  const closeBtn = document.getElementById("serviceModalClose");
  const tagEl = document.getElementById("serviceModalTag");
  const titleEl = document.getElementById("serviceModalTitle");
  const dosageSelect = document.getElementById("dosageRequired");
  const batchSelect = document.getElementById("batchQuantity");
  const noteField = document.getElementById("targetComposition");
  const statusBox = document.getElementById("formStatus");

  const closeModal = () => {
    const finalize = () => {
      modal.hidden = true;
      modal.setAttribute("aria-hidden", "true");
    };
    if (typeof window.gsapCloseModal === "function") {
      window.gsapCloseModal(modal, finalize);
    } else {
      finalize();
    }
  };

  const openForCard = (card) => {
    const serviceName = card.dataset.service || "Business Service";
    const category = card.dataset.category || "";
    const scope = card.dataset.scope || "";
    const note = card.dataset.note || "";

    if (tagEl) tagEl.textContent = `Service • ${serviceName}`;
    if (titleEl) titleEl.textContent = `${serviceName} Enquiry`;
    if (dosageSelect && category) dosageSelect.value = category;
    if (batchSelect && scope) batchSelect.value = scope;
    if (noteField && note) noteField.value = note;
    if (statusBox) {
      statusBox.className = "form-status";
      statusBox.textContent = "";
    }

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    if (typeof window.gsapOpenModal === "function") {
      window.gsapOpenModal(modal);
    }
    setTimeout(() => document.getElementById("fullName")?.focus(), 80);
  };

  cards.forEach((card) => {
    card.addEventListener("click", () => openForCard(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openForCard(card);
      }
    });
  });

  closeBtn?.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });

  const params = new URLSearchParams(window.location.search);
  const serviceParam = params.get("service");
  if (serviceParam) {
    const matchingCard = Array.from(cards).find((c) =>
      (c.dataset.service || "").toLowerCase().includes(serviceParam.toLowerCase())
    );
    if (matchingCard) openForCard(matchingCard);
  }
}

/* ==========================================================================
   Instant Page Navigation Prefetch (Fallback alongside Speculation Rules)
   ========================================================================== */
function initInstantNavigation() {
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn?.saveData || conn?.effectiveType === "slow-2g" || conn?.effectiveType === "2g") {
    return;
  }

  const prefetched = new Set();
  const prefetchHref = (anchor) => {
    if (!anchor) return;
    const rawHref = anchor.getAttribute("href");
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
      return;
    }
    let targetUrl;
    try {
      targetUrl = new URL(anchor.href, window.location.href);
    } catch {
      return;
    }
    if (targetUrl.origin !== window.location.origin) return;
    if (targetUrl.pathname === window.location.pathname && !targetUrl.search) return;

    const cleanKey = `${targetUrl.pathname}${targetUrl.search}`;
    if (prefetched.has(cleanKey)) return;
    prefetched.add(cleanKey);

    const link = document.createElement("link");
    link.rel = "prefetch";
    link.as = "document";
    link.href = targetUrl.href;
    document.head.appendChild(link);
  };

  document.addEventListener(
    "pointerenter",
    (e) => {
      const target = e.target;
      if (target && typeof target.closest === "function") {
        prefetchHref(target.closest("a[href]"));
      }
    },
    { capture: true, passive: true }
  );

  document.addEventListener(
    "touchstart",
    (e) => {
      const target = e.target;
      if (target && typeof target.closest === "function") {
        prefetchHref(target.closest("a[href]"));
      }
    },
    { capture: true, passive: true }
  );
}
