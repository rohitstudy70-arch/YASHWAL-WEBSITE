/**
 * YASHWAL PHARMACEUTICAL PVT. LTD.
 * GSAP + ScrollTrigger Motion Choreography & Smooth UI Transitions
 */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || typeof window.gsap === "undefined") {
    return;
  }

  const gsap = window.gsap;
  if (typeof window.ScrollTrigger !== "undefined") {
    gsap.registerPlugin(window.ScrollTrigger);
  }

  initScrollProgressGSAP(gsap);
  initHeroEntranceGSAP(gsap);
  initScrollSectionsGSAP(gsap);
});

/* ==========================================================================
   Scroll Progress Bar (Scrubbed by ScrollTrigger)
   ========================================================================== */
function initScrollProgressGSAP(gsap) {
  const bar = document.getElementById("scrollProgress");
  if (!bar || typeof window.ScrollTrigger === "undefined") return;

  gsap.set(bar, { width: "100%", scaleX: 0, transformOrigin: "left center" });
  gsap.to(bar, {
    scaleX: 1,
    ease: "none",
    scrollTrigger: {
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.15
    }
  });
}

/* ==========================================================================
   Hero Executive Entrance Timeline
   ========================================================================== */
function initHeroEntranceGSAP(gsap) {
  const stage = document.querySelector("#home .hero-3d-stage");
  if (!stage) return;

  // Keep top-strip, navbar, and hero headline visible at t=0ms for instant LCP;
  // animate only the 3D stage smoothly on GPU without delaying above-the-fold text.
  gsap.from(stage, {
    y: 14,
    scale: 0.98,
    opacity: 0,
    duration: 0.36,
    ease: "power2.out",
    force3D: true,
    clearProps: "transform"
  });
}

/* ==========================================================================
   Section ScrollTrigger Animations
   ========================================================================== */
function initScrollSectionsGSAP(gsap) {
  if (typeof window.ScrollTrigger === "undefined") return;

  // Section Headers
  gsap.utils.toArray(".section__header").forEach((header) => {
    gsap.from(header.children, {
      y: 14,
      opacity: 0,
      duration: 0.34,
      stagger: 0.04,
      ease: "power2.out",
      force3D: true,
      clearProps: "transform",
      scrollTrigger: {
        trigger: header,
        start: "top 92%",
        once: true
      }
    });
  });

  // Staggered Card Grids (supports multiple sections sharing grid classes)
  const gridConfigs = [
    { parent: ".infra-grid", items: ".card", stagger: 0.04 },
    { parent: ".directors-grid", items: ".director-card", stagger: 0.05 },
    { parent: ".capabilities-grid", items: ".card", stagger: 0.04 },
    { parent: ".cert-badges", items: ".cert-badge", stagger: 0.04 },
    { parent: ".pillars-grid", items: ".card", stagger: 0.04 }
  ];

  gridConfigs.forEach(({ parent, items, stagger }) => {
    gsap.utils.toArray(parent).forEach((container) => {
      const children = container.querySelectorAll(items);
      if (!children.length) return;
      gsap.from(children, {
        y: 16,
        opacity: 0,
        duration: 0.34,
        stagger,
        ease: "power2.out",
        force3D: true,
        clearProps: "transform",
        scrollTrigger: {
          trigger: container,
          start: "top 92%",
          once: true
        }
      });
    });
  });

  // 5-Step Process Sequence
  const processGrid = document.querySelector(".process-grid");
  if (processGrid) {
    gsap.from(processGrid.querySelectorAll(".process-step"), {
      y: 16,
      opacity: 0,
      duration: 0.34,
      stagger: 0.04,
      ease: "power2.out",
      force3D: true,
      clearProps: "transform",
      scrollTrigger: {
        trigger: processGrid,
        start: "top 92%",
        once: true
      }
    });
  }

  // Two-Column Executive Panels & Banners
  [
    "#about .about-summary",
    ".checklist-card",
    ".contact-info",
    ".quote-form",
    ".catalog-controls",
    ".packaging-banner",
    "#directors .about-summary"
  ].forEach((sel) => {
    gsap.utils.toArray(sel).forEach((el) => {
      gsap.from(el, {
        y: 14,
        opacity: 0,
        duration: 0.34,
        ease: "power2.out",
        force3D: true,
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 92%",
          once: true
        }
      });
    });
  });
}

/* ==========================================================================
   Global GSAP Hooks for Dynamic UI Transitions
   ========================================================================== */
window.gsapAnimateProducts = function (cards) {
  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    typeof window.gsap === "undefined" ||
    !cards ||
    cards.length === 0
  ) {
    return;
  }

  window.gsap.fromTo(
    cards,
    { y: 18, scale: 0.97, opacity: 0 },
    {
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 0.42,
      stagger: 0.04,
      ease: "power2.out",
      clearProps: "transform"
    }
  );

  if (typeof window.ScrollTrigger !== "undefined") {
    window.ScrollTrigger.refresh();
  }
};

window.gsapOpenModal = function (modal) {
  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    typeof window.gsap === "undefined"
  ) {
    return;
  }

  const dialog = modal.querySelector(".modal-dialog");
  window.gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: "power2.out" });
  if (dialog) {
    window.gsap.fromTo(
      dialog,
      { y: 20, scale: 0.94, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.32, ease: "back.out(1.4)", clearProps: "transform" }
    );
  }
};

window.gsapCloseModal = function (modal, onComplete) {
  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    typeof window.gsap === "undefined"
  ) {
    onComplete();
    return;
  }

  const dialog = modal.querySelector(".modal-dialog");
  if (dialog) {
    window.gsap.to(dialog, { y: 12, scale: 0.96, opacity: 0, duration: 0.18, ease: "power2.in" });
  }
  window.gsap.to(modal, {
    opacity: 0,
    duration: 0.2,
    ease: "power2.in",
    onComplete: () => {
      window.gsap.set([modal, dialog].filter(Boolean), { clearProps: "all" });
      onComplete();
    }
  });
};

window.gsapToggleMobileNav = function (mobileNav, isOpen) {
  if (
    !isOpen ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    typeof window.gsap === "undefined"
  ) {
    return;
  }

  window.gsap.fromTo(
    mobileNav,
    { y: -12, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.26, ease: "power2.out", clearProps: "transform" }
  );
};
