/**
 * YASHWAL PHARMACEUTICAL PRIVATE LIMITED
 * Interactive Bilingual (English / Hinglish) Customer & B2B Assistant
 */

document.addEventListener("DOMContentLoaded", () => {
  initYashwalChatbot();
});

function initYashwalChatbot() {
  const launcher = document.getElementById("chatbotLauncher");
  const panel = document.getElementById("chatbotPanel");
  const closeBtn = document.getElementById("chatbotCloseBtn");
  const messagesEl = document.getElementById("chatbotMessages");
  const form = document.getElementById("chatbotForm");
  const input = document.getElementById("chatbotInput");
  const quickChips = document.querySelectorAll("[data-chat-prompt]");

  if (!launcher || !panel || !messagesEl || !form || !input) return;

  let isOpen = false;
  let catalogCache = null;
  let greeted = false;

  async function ensureCatalog() {
    if (catalogCache) return catalogCache;
    try {
      const previewRaw = localStorage.getItem("yashwal_cms_products_preview");
      if (previewRaw) {
        const preview = JSON.parse(previewRaw);
        if (Array.isArray(preview?.formulations)) {
          catalogCache = preview.formulations;
          return catalogCache;
        }
      }
    } catch {
      // ignore preview errors
    }
    try {
      const res = await fetch("data/formulations.json", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.formulations)) {
          catalogCache = json.formulations;
          return catalogCache;
        }
      }
    } catch {
      // ignore network error and fall back
    }
    catalogCache = [];
    return catalogCache;
  }

  function openChat() {
    isOpen = true;
    panel.hidden = false;
    panel.setAttribute("aria-hidden", "false");
    launcher.setAttribute("aria-expanded", "true");

    if (!greeted) {
      greeted = true;
      appendBotMessage(
        `Namaste! Main <strong>Yashwal Pharmaceutical Private Limited</strong> ka Assistant hoon.<br><br>Aap mujhse <strong>Yashortho Pain Relief Oil (Roll On)</strong>, hamare products, <strong>Third-Party Manufacturing</strong>, <strong>PCD / Distributorship</strong>, documents, directors, CIN ya contact details ke baare me kuch bhi pooch sakte hain!`,
        [
          { label: "Yashortho Roll On", prompt: "Yashortho pain relief oil ke baare me batao" },
          { label: "Products List", prompt: "Show product categories" },
          { label: "Third-Party Process", prompt: "How does third-party manufacturing work?" },
          { label: "PCD / Franchise", prompt: "Tell me about business opportunities and PCD" }
        ]
      );
      ensureCatalog();
    }

    if (
      typeof window.gsap !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      window.gsap.fromTo(
        panel,
        { y: 18, scale: 0.95, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.28, ease: "back.out(1.3)", clearProps: "transform" }
      );
    }

    setTimeout(() => input.focus({ preventScroll: true }), 120);
  }

  function closeChat() {
    if (!isOpen) return;
    isOpen = false;
    launcher.setAttribute("aria-expanded", "false");

    const finishClose = () => {
      panel.hidden = true;
      panel.setAttribute("aria-hidden", "true");
    };

    if (
      typeof window.gsap !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      window.gsap.to(panel, {
        y: 12,
        scale: 0.96,
        opacity: 0,
        duration: 0.18,
        ease: "power2.in",
        onComplete: () => {
          window.gsap.set(panel, { clearProps: "all" });
          finishClose();
        }
      });
    } else {
      finishClose();
    }
  }

  launcher.addEventListener("click", () => {
    if (isOpen) closeChat();
    else openChat();
  });

  closeBtn?.addEventListener("click", closeChat);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) {
      closeChat();
    }
  });

  quickChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const prompt = chip.dataset.chatPrompt;
      if (prompt) handleUserQuery(prompt);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const query = input.value.trim();
    if (!query) return;
    input.value = "";
    handleUserQuery(query);
  });

  function appendUserMessage(text) {
    const bubble = document.createElement("div");
    bubble.className = "chat-msg chat-msg--user";
    bubble.textContent = text;
    messagesEl.appendChild(bubble);
    scrollToBottom();
  }

  function appendBotMessage(html, suggestions = [], options = {}) {
    const wrap = document.createElement("div");
    wrap.className = "chat-msg chat-msg--bot";

    if (options.image) {
      const img = document.createElement("img");
      img.src = options.image;
      img.alt = options.imageAlt || "Yashwal Product";
      img.className = "chat-msg__img";
      wrap.appendChild(img);
    }

    const body = document.createElement("div");
    body.className = "chat-msg__body";
    body.innerHTML = html;
    wrap.appendChild(body);

    if (options.actions && options.actions.length) {
      const actionBar = document.createElement("div");
      actionBar.className = "chat-msg__actions";
      options.actions.forEach((act) => {
        if (act.href) {
          const a = document.createElement("a");
          const pageMap = {
            "#products": "products.html",
            "#directors": "directors.html",
            "#contact": "contact.html",
            "#certifications": "certifications.html",
            "#opportunities": "opportunities.html",
            "#about": "about.html",
            "#careers": "careers.html",
            "#news": "news.html",
            "#brands": "brands.html",
            "#services": "services.html",
            "#manufacturing": "manufacturing.html"
          };
          const resolvedHref =
            !act.external && act.href.startsWith("#") && !document.querySelector(act.href) && pageMap[act.href]
              ? pageMap[act.href]
              : act.href;
          a.href = resolvedHref;
          a.className = `chat-action-btn ${act.variant || ""}`;
          if (act.external) {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
          } else {
            a.addEventListener("click", () => {
              if (window.innerWidth <= 560) closeChat();
            });
          }
          a.textContent = act.label;
          actionBar.appendChild(a);
        }
      });
      wrap.appendChild(actionBar);
    }

    if (suggestions.length) {
      const chipsWrap = document.createElement("div");
      chipsWrap.className = "chat-msg__chips";
      suggestions.forEach((s) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chat-chip";
        btn.textContent = s.label;
        btn.addEventListener("click", () => handleUserQuery(s.prompt));
        chipsWrap.appendChild(btn);
      });
      wrap.appendChild(chipsWrap);
    }

    messagesEl.appendChild(wrap);

    if (
      typeof window.gsap !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      window.gsap.from(wrap, {
        y: 10,
        opacity: 0,
        duration: 0.25,
        ease: "power2.out",
        clearProps: "transform"
      });
    }

    scrollToBottom();
  }

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  async function handleUserQuery(rawText) {
    appendUserMessage(rawText);
    const q = rawText.toLowerCase();
    const catalog = await ensureCatalog();

    // 1. Flagship Product: Yashortho Pain Relief Oil (Roll On)
    if (
      q.includes("yashortho") ||
      q.includes("pain relief") ||
      q.includes("roll on") ||
      q.includes("roll-on") ||
      q.includes("oil") ||
      q.includes("ortho") ||
      q.includes("dard") ||
      q.includes("muscular")
    ) {
      appendBotMessage(
        `<strong>Yashortho Pain Relief Oil (Roll On)</strong> hamara flagship brand hai!<br><br>• <strong>Pack Size:</strong> 60 ml Roll-On Bottle + Mono-Carton<br>• <strong>Use:</strong> Natural Remedy for Muscular, Joint &amp; Back Pain (For External Use Only)<br>• <strong>Availability:</strong> Ready Stock &amp; Trade / Distributor Supply`,
        [
          { label: "Distributorship / PCD", prompt: "Tell me about business opportunities" },
          { label: "Other Products", prompt: "Show product categories" }
        ],
        {
          image: "assets/products/yashortho-roll-on.jpg",
          imageAlt: "Yashortho Pain Relief Oil (Roll On)",
          actions: [
            {
              label: "WhatsApp for Trade Rate",
              href: "https://wa.me/917493074985?text=Hello%20Yashwal%20Pharmaceutical%20Pvt.%20Ltd.%2C%20please%20share%20trade%20rate%20and%20details%20for%20Yashortho%20Pain%20Relief%20Oil%20(Roll%20On)%2060ml.",
              external: true,
              variant: "chat-action-btn--wa"
            },
            { label: "View in Catalogue", href: "#products" }
          ]
        }
      );
      return;
    }

    // 2. Greetings
    if (/^(hi|hello|hey|namaste|hlo|hlw|good morning|good afternoon|good evening)\b/.test(q)) {
      appendBotMessage(
        `Hello! Welcome to <strong>Yashwal Pharmaceutical Private Limited</strong> — <em>Trusted Healthcare for a Better Tomorrow.</em><br><br>Main aapko hamare products, <strong>Third-Party Manufacturing</strong>, <strong>PCD Franchise</strong>, aur contact details bata sakta hoon. Aap kya jaanna chahenge?`,
        [
          { label: "Yashortho Roll On", prompt: "Yashortho pain relief oil" },
          { label: "Third-Party Process", prompt: "Third party manufacturing process" },
          { label: "Contact & Address", prompt: "Contact details and address" }
        ]
      );
      return;
    }

    // 3. Directors / Leadership / Owner
    if (
      q.includes("director") ||
      q.includes("owner") ||
      q.includes("founder") ||
      q.includes("ujjwal") ||
      q.includes("yaswant") ||
      q.includes("leader") ||
      q.includes("kaun") ||
      q.includes("kon")
    ) {
      appendBotMessage(
        `<strong>Yashwal Pharmaceutical Private Limited</strong> (Inc. 10 Dec 2025) ko hamare 2 Directors lead karte hain:<br><br>• <strong>Ujjwal Kumar (Ujjwal Kumar KK)</strong> — Director<br>• <strong>Yaswant Kumar</strong> — Director<br><br><strong>CIN:</strong> U46497BR2025PTC080559<br><strong>GSTIN:</strong> 10AACCY1239L1ZH<br><strong>Registered Office:</strong> Sinha College More, Ramdiha, Aurangabad, Bihar 824102`,
        [
          { label: "Company Vision", prompt: "What is Yashwal vision?" },
          { label: "Contact Directors Desk", prompt: "Contact details" }
        ],
        { actions: [{ label: "Meet Leadership", href: "#directors" }] }
      );
      return;
    }

    // 4. Contact, Phone, WhatsApp, Email, Address, Social
    if (
      q.includes("contact") ||
      q.includes("phone") ||
      q.includes("number") ||
      q.includes("call") ||
      q.includes("whatsapp") ||
      q.includes("email") ||
      q.includes("mail") ||
      q.includes("address") ||
      q.includes("location") ||
      q.includes("office") ||
      q.includes("aurangabad") ||
      q.includes("bihar") ||
      q.includes("instagram") ||
      q.includes("facebook") ||
      q.includes("linkedin")
    ) {
      appendBotMessage(
        `<strong>Contact Details — YASHWAL PHARMACEUTICAL PRIVATE LIMITED</strong><br><br>• <strong>Phone / WhatsApp:</strong> <a href="tel:+917493074965">7493074965</a>, <a href="tel:+917493074985">7493074985</a><br>• <strong>Official Email:</strong> <a href="mailto:Info.yashwalpharma@zohomail.in">Info.yashwalpharma@zohomail.in</a><br>• <strong>Registered Office:</strong> Sinha College More, Ramdiha, Aurangabad, Bihar 824102, India<br>• <strong>CIN:</strong> U46497BR2025PTC080559<br>• <strong>GSTIN:</strong> 10AACCY1239L1ZH`,
        [
          { label: "Directors", prompt: "Who are the directors?" },
          { label: "Request Quote", prompt: "How to request a quote?" }
        ],
        {
          actions: [
            {
              label: "Chat on WhatsApp",
              href: "https://wa.me/917493074985?text=Hello%20Yashwal%20Pharmaceutical%20Pvt.%20Ltd.%2C%20I%20would%20like%20to%20connect.",
              external: true,
              variant: "chat-action-btn--wa"
            },
            { label: "Open Contact Form", href: "#contact" }
          ]
        }
      );
      return;
    }

    // 5. CIN / Legal Credentials / Certifications / Documents / KYC
    if (
      q.includes("cin") ||
      q.includes("document") ||
      q.includes("kyc") ||
      q.includes("license") ||
      q.includes("licence") ||
      q.includes("gst") ||
      q.includes("certif") ||
      q.includes("who-gmp") ||
      q.includes("gmp") ||
      q.includes("fssai") ||
      q.includes("legal")
    ) {
      appendBotMessage(
        `<strong>Legal Credentials &amp; Partner Onboarding KYC:</strong><br><br>• <strong>CIN:</strong> U46497BR2025PTC080559 (Incorporated 10 Dec 2025, MCA India)<br>• <strong>GSTIN:</strong> 10AACCY1239L1ZH (Regular GST Registration, Bihar)<br>• <strong>Quality:</strong> WHO-GMP aligned partner manufacturing &amp; batch COA verification<br><br><strong>Third-Party / PCD Start Karne Ke Liye Required Documents:</strong><br>1. Valid Drug License (Form 20B &amp; 21B) ya Nutraceuticals ke liye FSSAI<br>2. Active GST Registration Certificate<br>3. Company PAN &amp; Authorized Signatory KYC<br>4. Brand Name &amp; Manufacturing / PCD Agreement`,
        [
          { label: "5-Step Process", prompt: "Third party manufacturing process" },
          { label: "PCD / Distributorship", prompt: "Business opportunities" }
        ],
        { actions: [{ label: "View Certifications", href: "#certifications" }] }
      );
      return;
    }

    // 6. Third-Party Manufacturing & Process & MOQ & Price/Rate
    if (
      q.includes("third party") ||
      q.includes("third-party") ||
      q.includes("contract") ||
      q.includes("manufactur") ||
      q.includes("process") ||
      q.includes("moq") ||
      q.includes("rate") ||
      q.includes("price") ||
      q.includes("quote") ||
      q.includes("batch") ||
      q.includes("kaise")
    ) {
      appendBotMessage(
        `<strong>Third-Party Manufacturing (5 Simple Steps):</strong><br><br>1. <strong>Formulation &amp; Quote:</strong> Composition, pack size (Alu-Alu/Blister/Bottle) aur MOQ finalize karein.<br>2. <strong>Documents &amp; Brand Approval:</strong> Drug License, GST aur brand name clearance.<br>3. <strong>Packaging &amp; Label Design:</strong> Custom artwork &amp; statutory label approval.<br>4. <strong>Production &amp; QC Testing:</strong> WHO-GMP aligned batch production &amp; QA check.<br>5. <strong>Dispatch:</strong> COA ke saath pan-India delivery.<br><br><em>Standard MOQ usually 500 Boxes (Tablets/Capsules) ya 1,500–2,000 Bottles (Syrups) se start hota hai.</em>`,
        [
          { label: "Required Documents", prompt: "Documents required for third party" },
          { label: "Product Categories", prompt: "Show product categories" }
        ],
        {
          actions: [
            {
              label: "Get Quote on WhatsApp",
              href: "https://wa.me/917493074985?text=Hello%20Yashwal%20Pharmaceutical%20Pvt.%20Ltd.%2C%20I%20need%20a%20third-party%20manufacturing%20quotation.",
              external: true,
              variant: "chat-action-btn--wa"
            },
            { label: "Fill Quote Form", href: "#contact" }
          ]
        }
      );
      return;
    }

    // 7. Business Opportunities / PCD / Distributor / Franchise
    if (
      q.includes("pcd") ||
      q.includes("franchise") ||
      q.includes("distribut") ||
      q.includes("partner") ||
      q.includes("opportunit") ||
      q.includes("grow") ||
      q.includes("business")
    ) {
      appendBotMessage(
        `<strong>Grow With Yashwal — Business Opportunities:</strong><br><br>Hum distributors, healthcare professionals aur strategic partners ko invite karte hain:<br>• <strong>PCD Pharma Franchise</strong> (Territory-wise partnership)<br>• <strong>District &amp; State Distributorship</strong><br>• <strong>Third-Party Private Label Branding</strong><br>• <strong>Hospital &amp; Institutional Supply</strong>`,
        [
          { label: "Yashortho Roll On", prompt: "Yashortho pain relief oil" },
          { label: "Required Documents", prompt: "Required documents" }
        ],
        {
          actions: [
            { label: "Become Our Partner", href: "#opportunities" },
            {
              label: "WhatsApp Partner Desk",
              href: "https://wa.me/917493074985?text=Hello%2C%20I%20am%20interested%20in%20PCD%20Franchise%20%2F%20Distributorship%20with%20Yashwal%20Pharmaceutical.",
              external: true,
              variant: "chat-action-btn--wa"
            }
          ]
        }
      );
      return;
    }

    // 8. About / Vision / Why Choose Yashwal / Careers / News
    if (q.includes("vision") || q.includes("about") || q.includes("who we are") || q.includes("why choose")) {
      appendBotMessage(
        `<strong>Who We Are &amp; Our Vision:</strong><br><br><strong>Yashwal Pharmaceutical Private Limited</strong> ek emerging Indian pharmaceutical &amp; healthcare company hai (Est. 2025, HQ: Aurangabad, Bihar 824102) jo multiple Indian locations par kaam karti hai—future me apni dedicated manufacturing unit establish karne ke vision ke saath.<br><br><strong>Why Choose Yashwal?</strong><br>✓ Commitment to Quality<br>✓ Customer-Centric Approach<br>✓ Affordable Healthcare Solutions<br>✓ Innovation &amp; Growth`,
        [
          { label: "Our Products", prompt: "Show product categories" },
          { label: "Leadership & CIN", prompt: "Who are the directors?" }
        ],
        { actions: [{ label: "Read About Us", href: "#about" }] }
      );
      return;
    }

    if (q.includes("career") || q.includes("job") || q.includes("vacancy") || q.includes("hiring") || q.includes("resume") || q.includes("cv")) {
      appendBotMessage(
        `<strong>Careers at Yashwal Pharmaceutical:</strong><br><br>Current focus roles:<br>• Medical Representative / Area Manager<br>• Third-Party &amp; QA Coordinator<br>• PCD Franchise Manager / Executive<br><br>Aap seedhe <strong>Careers</strong> page par apna <strong>Resume / CV upload</strong> kar sakte hain ya <a href="mailto:Info.yashwalpharma@zohomail.in">Info.yashwalpharma@zohomail.in</a> par bhej sakte hain.`,
        [],
        { actions: [{ label: "Upload Resume & Apply", href: "#careers" }] }
      );
      return;
    }

    if (q.includes("news") || q.includes("update") || q.includes("launch")) {
      appendBotMessage(
        `<strong>Latest News &amp; Updates:</strong><br><br>Hamare News &amp; Updates section me New Product Launches, Company Announcements, Healthcare Awareness, aur Business Updates publish hote hain. Abhi hamara flagship product <strong>Yashortho Pain Relief Oil (Roll On)</strong> 60ml live catalogue me available hai!`,
        [{ label: "Yashortho Roll On", prompt: "Yashortho pain relief oil" }],
        { actions: [{ label: "View Updates", href: "#news" }] }
      );
      return;
    }

    // 9. Dynamic Product / Molecule Search from formulations.json
    const tokens = q
      .replace(/[^\w\s+]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !["show", "what", "list", "give", "have", "about", "products", "product", "medicine", "medicines", "batao", "dikhao", "chahiye"].includes(t));

    if (
      q.includes("product") ||
      q.includes("catalog") ||
      q.includes("catalogue") ||
      q.includes("tablet") ||
      q.includes("capsule") ||
      q.includes("syrup") ||
      q.includes("inject") ||
      q.includes("ointment") ||
      q.includes("nutra") ||
      tokens.length > 0
    ) {
      const matches = tokens.length
        ? catalog.filter((item) => {
            const text = `${item.brandName || ""} ${item.composition} ${item.dosageForm} ${item.subType} ${item.therapeuticCategory}`.toLowerCase();
            return tokens.some((tok) => text.includes(tok));
          })
        : [];

      if (matches.length > 0) {
        const top = matches.slice(0, 4);
        const listHtml = top
          .map(
            (m) =>
              `• <strong>${escapeHtml(m.brandName || m.composition)}</strong><br><span style="font-size:0.8em;color:#5d6068;">${escapeHtml(m.dosageForm)} • ${escapeHtml(m.packSize)} (MOQ: ${escapeHtml(m.moq)})</span>`
          )
          .join("<br>");

        appendBotMessage(
          `Mujhe aapke search se matching <strong>${matches.length}</strong> product(s) mile:<br><br>${listHtml}${matches.length > 4 ? `<br><br><em>+ ${matches.length - 4} aur catalogue me available hain.</em>` : ""}`,
          [
            { label: "Yashortho Roll On", prompt: "Yashortho pain relief oil" },
            { label: "Request Quote", prompt: "How does third-party manufacturing work?" }
          ],
          { actions: [{ label: "Open Product Catalogue", href: "#products" }] }
        );
        return;
      }

      appendBotMessage(
        `Hamare paas <strong>${catalog.length || 25}+ formulations</strong> across <strong>7 dosage categories</strong> available hain:<br><br>• <strong>Tablets</strong> (Film-Coated, SR, Chewable)<br>• <strong>Capsules</strong> (Hard Gelatin &amp; Softgel)<br>• <strong>Liquid Orals</strong> (Syrups, Suspensions, Drops)<br>• <strong>Dry Syrups &amp; Sachets</strong><br>• <strong>Injectables</strong> (Dry Powder &amp; Lyophilized)<br>• <strong>Ointments &amp; Topicals</strong> (including <strong>Yashortho Roll On 60ml</strong>)<br>• <strong>Nutraceuticals</strong>`,
        [
          { label: "Yashortho Roll On", prompt: "Yashortho pain relief oil" },
          { label: "Third-Party Process", prompt: "Third party manufacturing process" }
        ],
        { actions: [{ label: "Browse Full Catalogue", href: "#products" }] }
      );
      return;
    }

    // 10. Helpful Fallback
    appendBotMessage(
      `Main aapki madad <strong>Yashwal Pharmaceutical Private Limited</strong> se judi kisi bhi jaankari me kar sakta hoon:<br><br>• <strong>Products &amp; Yashortho Roll On (60ml)</strong><br>• <strong>Third-Party Manufacturing &amp; MOQ</strong><br>• <strong>PCD Pharma Franchise &amp; Distributorship</strong><br>• <strong>Directors, CIN, Address &amp; Official Email</strong><br><br>Direct baat karne ke liye WhatsApp ya Call (<strong>7493074985</strong>) bhi kar sakte hain.`,
      [
        { label: "Yashortho Roll On", prompt: "Yashortho pain relief oil" },
        { label: "Contact & Email", prompt: "Contact details" },
        { label: "Third-Party Process", prompt: "Third party manufacturing process" }
      ],
      {
        actions: [
          {
            label: "WhatsApp Desk",
            href: "https://wa.me/917493074985?text=Hello%20Yashwal%20Pharmaceutical%20Pvt.%20Ltd.%2C%20I%20have%20an%20inquiry.",
            external: true,
            variant: "chat-action-btn--wa"
          }
        ]
      }
    );
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
}
