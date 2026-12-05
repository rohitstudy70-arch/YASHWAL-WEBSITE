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
  const hero = document.getElementById("home");
  if (!hero) return;

  const tl = gsap.timeline({ defaults: { ease: "power3.out", clearProps: "transform" } });

  tl.from(".top-strip", { y: -16, opacity: 0, duration: 0.45 })
    .from(".navbar", { y: -14, opacity: 0, duration: 0.5 }, "-=0.3")
    .from(
      "#home .hero__title, #home .eyebrow, #home .hero__cin-row, #home .hero__subtitle, #home .hero__ctas, #home .hero__highlights",
      {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08
      },
      "-=0.25"
    )
    .from(
      ".hero-3d-stage",
      {
        y: 26,
        scale: 0.96,
        opacity: 0,
        duration: 0.78
      },
      "-=0.52"
    )
    .from(
      ".trust-bar__item",
      {
        y: 18,
        opacity: 0,
        duration: 0.5,
        stagger: 0.07
      },
      "-=0.38"
    );
}

/* ==========================================================================
   Section ScrollTrigger Animations
   ========================================================================== */
function initScrollSectionsGSAP(gsap) {
  if (typeof window.ScrollTrigger === "undefined") return;

  // Section Headers
  gsap.utils.toArray(".section__header").forEach((header) => {
    gsap.from(header.children, {
      y: 22,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: "power3.out",
      clearProps: "transform",
      scrollTrigger: {
        trigger: header,
        start: "top 86%",
        once: true
      }
    });
  });

  // Staggered Card Grids (supports multiple sections sharing grid classes)
  const gridConfigs = [
    { parent: ".infra-grid", items: ".card", stagger: 0.09 },
    { parent: ".directors-grid", items: ".director-card", stagger: 0.1 },
    { parent: ".capabilities-grid", items: ".card", stagger: 0.08 },
    { parent: ".cert-badges", items: ".cert-badge", stagger: 0.08 },
    { parent: ".pillars-grid", items: ".card", stagger: 0.09 }
  ];

  gridConfigs.forEach(({ parent, items, stagger }) => {
    gsap.utils.toArray(parent).forEach((container) => {
      const children = container.querySelectorAll(items);
      if (!children.length) return;
      gsap.from(children, {
        y: 28,
        scale: 0.97,
        opacity: 0,
        duration: 0.62,
        stagger,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: container,
          start: "top 85%",
          once: true
        }
      });
    });
  });

  // 5-Step Process Sequence
  const processGrid = document.querySelector(".process-grid");
  if (processGrid) {
    const processTl = gsap.timeline({
      scrollTrigger: {
        trigger: processGrid,
        start: "top 84%",
        once: true
      }
    });

    processTl
      .from(processGrid.querySelectorAll(".process-step"), {
        y: 26,
        opacity: 0,
        duration: 0.55,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform"
      })
      .from(
        processGrid.querySelectorAll(".process-step__num"),
        {
          scale: 0.72,
          duration: 0.4,
          stagger: 0.09,
          ease: "back.out(1.7)",
          clearProps: "transform"
        },
        "-=0.45"
      );
  }

  // Two-Column Executive Panels (Responsive X on desktop, Y on mobile)
  const mm = gsap.matchMedia();
  mm.add("(min-width: 1041px)", () => {
    animatePair("#about .about-summary", -24);
    animatePair(".checklist-card", 24);
    animatePair(".contact-info", -24);
    animatePair(".quote-form", 24);
  });

  mm.add("(max-width: 1040px)", () => {
    ["#about .about-summary", ".checklist-card", ".contact-info", ".quote-form"].forEach((sel) => {
      gsap.utils.toArray(sel).forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: el, start: "top 86%", once: true }
        });
      });
    });
  });

  function animatePair(selector, offsetX) {
    gsap.utils.toArray(selector).forEach((el) => {
      gsap.from(el, {
        x: offsetX,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true
        }
      });
    });
  }

  // Packaging Banner, Governance Strip & Catalog Controls
  [".catalog-controls", ".packaging-banner", "#directors .about-summary"].forEach((sel) => {
    gsap.utils.toArray(sel).forEach((el) => {
      gsap.from(el, {
        y: 24,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true
        }
      });
    });
  });

  // Footer Columns
  const footerGrid = document.querySelector(".footer__grid");
  if (footerGrid) {
    gsap.from(footerGrid.children, {
      y: 20,
      opacity: 0,
      duration: 0.55,
      stagger: 0.08,
      ease: "power2.out",
      clearProps: "transform",
      scrollTrigger: {
        trigger: footerGrid,
        start: "top 90%",
        once: true
      }
    });
  }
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
