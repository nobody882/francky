/* global SITE_CONFIG */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function safeText(el, text) {
    if (!el) return;
    el.textContent = text;
  }

  function setYear() {
    const y = new Date().getFullYear();
    $$("[data-year]").forEach((el) => safeText(el, String(y)));
  }

  function setupNav() {
    const btn = $("[data-nav-toggle]");
    const list = $("[data-nav-list]");
    if (!btn || !list) return;

    const close = () => {
      list.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    };
    const open = () => {
      list.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
    };

    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      expanded ? close() : open();
    });

    document.addEventListener("click", (e) => {
      if (!list.classList.contains("is-open")) return;
      if (list.contains(e.target) || btn.contains(e.target)) return;
      close();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });

    $$(".nav-link", list).forEach((a) => a.addEventListener("click", close));
  }

  function applyConfigToPage() {
    const cfg = window.SITE_CONFIG;
    if (!cfg) return;

    // Names/subtitle
    $$(".brand-title, .footer-title").forEach((el) => safeText(el, cfg.artistName || el.textContent));
    $$(".brand-subtitle, .footer-subtitle").forEach((el) => safeText(el, cfg.subtitle || el.textContent));

    // Tel/email placeholders
    const phone = cfg.phoneE164;
    const email = cfg.email;
    if (phone) {
      $$('a[href^="tel:+0000000000"]').forEach((a) => {
        a.href = `tel:${phone}`;
        a.textContent = a.textContent.includes("Téléphone") ? `Téléphone : ${phone}` : phone;
      });
    }
    if (email) {
      $$('a[href^="mailto:contact@exemple.com"]').forEach((a) => {
        a.href = `mailto:${email}`;
        a.textContent = a.textContent.includes("Email") ? `Email : ${email}` : email;
      });
    }

    // Social links (only if page contains placeholders "#")
    if (cfg.social) {
      const map = [
        { key: "facebook", label: "Facebook" },
        { key: "instagram", label: "Instagram" },
        { key: "youtube", label: "YouTube" },
      ];
      map.forEach(({ key, label }) => {
        const href = cfg.social[key];
        if (!href) return;
        $$(`a[aria-label^="${label}"]`).forEach((a) => {
          a.href = href;
          if (href !== "#") a.rel = "noopener";
        });
      });
    }

    // Location
    const loc = cfg.locationApprox;
    if (loc) {
      $$("[data-location]").forEach((el) => safeText(el, loc));
    }
  }

  async function fetchJsonWithFallback(url, fallback) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (_) {
      return fallback;
    }
  }

  // ------- Gallery -------
  const GALLERY_FALLBACK = {
    items: [
      {
        id: "c1",
        type: "image",
        category: "concerts",
        title: "Concert — Rythmes partagés",
        description: "Photo de scène (exemple).",
        thumb: "assets/img/sample-concert.svg",
        src: "assets/img/sample-concert.svg",
      },
      {
        id: "t1",
        type: "image",
        category: "tradition",
        title: "Tradition — Motifs & gestes",
        description: "Photo traditionnelle (exemple).",
        thumb: "assets/img/sample-tradition.svg",
        src: "assets/img/sample-tradition.svg",
      },
      {
        id: "v1",
        type: "video",
        category: "videos",
        title: "Performance (vidéo)",
        description: "Extrait vidéo (à venir).",
        poster: "assets/img/sample-video.svg",
        src: "",
      },
      {
        id: "a1",
        type: "audio",
        category: "audio",
        title: "Extrait audio",
        description: "Extrait sonore (à venir).",
        src: "",
      },
    ],
  };

  function renderGalleryItem(item) {
    const tagLabel =
      item.category === "concerts"
        ? "Concerts"
        : item.category === "tradition"
          ? "Tradition"
          : item.category === "videos"
            ? "Vidéos"
            : item.category === "audio"
              ? "Audio"
              : item.category;

    const thumb = item.type === "audio" ? "assets/img/sample-audio.svg" : item.thumb || item.poster || item.src;

    const el = document.createElement("article");
    el.className = "gallery-item";
    el.dataset.category = item.category || "all";
    el.dataset.title = (item.title || "").toLowerCase();
    el.dataset.description = (item.description || "").toLowerCase();

    const media =
      item.type === "video" && item.src
        ? `<video src="${escapeAttr(item.src)}" preload="metadata" controls muted playsinline></video>`
        : `<img src="${thumb}" alt="" loading="lazy" />`;

    el.innerHTML = `
      <div class="gallery-thumb">
        ${media}
      </div>
      <div class="gallery-meta">
        <span class="tag">${tagLabel}</span>
        <p class="gallery-title">${escapeHtml(item.title || "")}</p>
        <p class="gallery-desc">${escapeHtml(item.description || "")}</p>
      </div>
      <div class="gallery-actions">
        <button class="btn btn-primary" type="button" data-open="${escapeAttr(item.id)}">Ouvrir</button>
      </div>
    `;

    return el;
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
  function escapeAttr(s) {
    return String(s).replaceAll('"', "&quot;");
  }

  function setupLightbox(items) {
    const dlg = $("[data-lightbox]");
    const body = $("[data-lightbox-body]");
    const closeBtn = $("[data-lightbox-close]");
    if (!dlg || !body || !closeBtn) return;

    const close = () => {
      body.innerHTML = "";
      if (dlg.open) dlg.close();
    };

    closeBtn.addEventListener("click", close);
    dlg.addEventListener("click", (e) => {
      const rect = dlg.getBoundingClientRect();
      const inDialog =
        rect.top <= e.clientY && e.clientY <= rect.top + rect.height && rect.left <= e.clientX && e.clientX <= rect.left + rect.width;
      if (!inDialog) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open]");
      if (!btn) return;
      const id = btn.getAttribute("data-open");
      const item = items.find((x) => x.id === id);
      if (!item) return;

      body.innerHTML = "";
      const title = document.createElement("h3");
      title.textContent = item.title || "";
      const desc = document.createElement("p");
      desc.className = "muted";
      desc.textContent = item.description || "";

      const mediaWrap = document.createElement("div");

      const hasMediaSrc = typeof item.src === "string" && item.src.trim().length > 0;
      const missingHelp = document.createElement("div");
      missingHelp.className = "callout";
      missingHelp.innerHTML = `
        <p><strong>Média à venir.</strong> Ce contenu sera bientôt disponible.</p>
      `;

      if (item.type === "image") {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.alt || item.title || "Image";
        img.loading = "eager";
        mediaWrap.appendChild(img);
      } else if (item.type === "video") {
        if (!hasMediaSrc) {
          const poster = document.createElement("img");
          poster.src = item.poster || "assets/img/sample-video.svg";
          poster.alt = item.title || "Vidéo";
          poster.loading = "eager";
          mediaWrap.appendChild(poster);
          mediaWrap.appendChild(missingHelp);
        } else {
          const v = document.createElement("video");
          v.src = item.src;
          v.controls = true;
          v.playsInline = true;
          v.preload = "metadata";
          if (item.poster) v.poster = item.poster;
          mediaWrap.appendChild(v);
        }
      } else if (item.type === "audio") {
        if (!hasMediaSrc) {
          const poster = document.createElement("img");
          poster.src = "assets/img/sample-audio.svg";
          poster.alt = item.title || "Audio";
          poster.loading = "eager";
          mediaWrap.appendChild(poster);
          mediaWrap.appendChild(missingHelp);
        } else {
          const a = document.createElement("audio");
          a.src = item.src;
          a.controls = true;
          a.preload = "metadata";
          mediaWrap.appendChild(a);
        }
      }

      body.appendChild(mediaWrap);
      body.appendChild(title);
      body.appendChild(desc);

      if (!dlg.open) dlg.showModal();
    });
  }

  function setupGallery() {
    const grid = $("[data-gallery-grid]");
    if (!grid) return;

    const count = $("[data-gallery-count]");
    const search = $("[data-gallery-search]");
    const chips = $$("[data-gallery-filter]");

    let all = [];
    let filter = "all";
    let q = "";

    const apply = () => {
      const visible = all.filter((it) => {
        const okCat = filter === "all" ? true : it.category === filter;
        const text = `${(it.title || "").toLowerCase()} ${(it.description || "").toLowerCase()}`;
        const okQ = q ? text.includes(q) : true;
        return okCat && okQ;
      });

      grid.innerHTML = "";
      visible.forEach((it) => grid.appendChild(renderGalleryItem(it)));
      if (count) safeText(count, `${visible.length} élément(s) affiché(s)`);
    };

    chips.forEach((b) => {
      b.addEventListener("click", () => {
        chips.forEach((x) => x.classList.remove("is-active"));
        b.classList.add("is-active");
        filter = b.getAttribute("data-gallery-filter") || "all";
        apply();
      });
    });

    if (search) {
      search.addEventListener("input", () => {
        q = (search.value || "").trim().toLowerCase();
        apply();
      });
    }

    (async () => {
      const data = await fetchJsonWithFallback("data/gallery.json", GALLERY_FALLBACK);
      all = Array.isArray(data.items) ? data.items : [];
      apply();
      setupLightbox(all);
    })();
  }

  // ------- Activities -------
  const ACTIVITIES_FALLBACK = {
    items: [
      {
        id: "e1",
        type: "evenement",
        date: "2026-01-10",
        title: "Concert culturel — Soirée des rythmes",
        text: "Exemple d’actualité. Modifiez facilement dans data/activities.json.",
        highlight: true,
      },
      {
        id: "c1",
        type: "conference",
        date: "2025-11-22",
        title: "Conférence — Le rôle social du rythme",
        text: "Une rencontre autour de l’histoire, des symboles et des rythmes.",
      },
      {
        id: "a1",
        type: "atelier",
        date: "2025-10-05",
        title: "Atelier — Initiation au rythme",
        text: "Participation du public, écoute et coordination.",
      },
      {
        id: "t1",
        type: "temoignage",
        date: "2025-09-01",
        title: "Témoignage",
        text: "« Une expérience puissante et accessible à tous. »",
      },
      {
        id: "n1",
        type: "annonce",
        date: "2025-08-12",
        title: "Annonce culturelle",
        text: "Disponibilités : sur demande. Écrivez‑moi pour proposer une date et préciser le lieu.",
      },
    ],
  };

  function formatDate(iso) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      return new Intl.DateTimeFormat("fr-FR", { year: "numeric", month: "long", day: "2-digit" }).format(d);
    } catch (_) {
      return iso;
    }
  }

  function badgeLabel(type) {
    switch (type) {
      case "evenement":
        return "Événement";
      case "atelier":
        return "Atelier";
      case "conference":
        return "Conférence";
      case "temoignage":
        return "Témoignage";
      case "annonce":
        return "Annonce";
      default:
        return type || "";
    }
  }

  function renderActivity(item) {
    const el = document.createElement("article");
    el.className = "activity";
    el.dataset.type = item.type || "other";
    el.dataset.title = (item.title || "").toLowerCase();
    el.dataset.text = (item.text || "").toLowerCase();

    const hotClass = item.highlight ? "badge is-hot" : item.type === "annonce" ? "badge is-red" : "badge";

    el.innerHTML = `
      <div class="activity-head">
        <h3 class="activity-title">${escapeHtml(item.title || "")}</h3>
        <div class="activity-meta">
          <span class="${hotClass}">${escapeHtml(badgeLabel(item.type))}</span>
          <span class="badge">${escapeHtml(formatDate(item.date))}</span>
        </div>
      </div>
      <p>${escapeHtml(item.text || "")}</p>
    `;
    return el;
  }

  function setupActivities() {
    const list = $("[data-activities-list]");
    if (!list) return;

    const count = $("[data-activities-count]");
    const search = $("[data-activities-search]");
    const chips = $$("[data-activities-filter]");

    let all = [];
    let filter = "all";
    let q = "";

    const apply = () => {
      const visible = all.filter((it) => {
        const okType = filter === "all" ? true : it.type === filter;
        const text = `${(it.title || "").toLowerCase()} ${(it.text || "").toLowerCase()}`;
        const okQ = q ? text.includes(q) : true;
        return okType && okQ;
      });

      list.innerHTML = "";
      visible.forEach((it) => list.appendChild(renderActivity(it)));
      if (count) safeText(count, `${visible.length} élément(s) affiché(s)`);
    };

    chips.forEach((b) => {
      b.addEventListener("click", () => {
        chips.forEach((x) => x.classList.remove("is-active"));
        b.classList.add("is-active");
        filter = b.getAttribute("data-activities-filter") || "all";
        apply();
      });
    });

    if (search) {
      search.addEventListener("input", () => {
        q = (search.value || "").trim().toLowerCase();
        apply();
      });
    }

    (async () => {
      const data = await fetchJsonWithFallback("data/activities.json", ACTIVITIES_FALLBACK);
      all = Array.isArray(data.items) ? data.items : [];
      // Sort by date desc
      all.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
      apply();
    })();
  }

  // ------- Contact form -------
  function setupWhatsapp() {
    const btn = $("[data-whatsapp]");
    const cfg = window.SITE_CONFIG;
    if (!btn || !cfg || !cfg.whatsapp) return;

    const number = cfg.whatsapp.numberE164NoPlus;
    const msg = cfg.whatsapp.defaultMessage || "";
    if (!number) return;
    const url = `https://wa.me/${encodeURIComponent(number)}?text=${encodeURIComponent(msg)}`;
    btn.href = url;
    btn.target = "_blank";
    btn.rel = "noopener";
  }

  function setupContactForm() {
    const form = $("[data-contact-form]");
    if (!form) return;
    const status = $("[data-form-status]");
    const cfg = window.SITE_CONFIG || {};

    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 8) + 2;
    safeText($("[data-captcha-a]"), String(a));
    safeText($("[data-captcha-b]"), String(b));

    const get = (name) => form.elements[name];
    const setErr = (name, msg) => {
      const p = $(`[data-error-for="${name}"]`);
      if (p) p.textContent = msg || "";
    };

    function validate() {
      let ok = true;
      const nom = String(get("nom")?.value || "").trim();
      const email = String(get("email")?.value || "").trim();
      const message = String(get("message")?.value || "").trim();
      const captcha = String(get("captcha")?.value || "").trim();
      const website = String(get("website")?.value || "").trim();

      setErr("nom", "");
      setErr("email", "");
      setErr("message", "");
      setErr("captcha", "");

      if (website) {
        ok = false;
        safeText(status, "Erreur : spam détecté.");
        return { ok, values: null };
      }

      if (nom.length < 2) {
        ok = false;
        setErr("nom", "Veuillez indiquer votre nom (au moins 2 caractères).");
      }

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        ok = false;
        setErr("email", "Veuillez indiquer un email valide.");
      }

      if (message.length < 10) {
        ok = false;
        setErr("message", "Veuillez écrire un message (au moins 10 caractères).");
      }

      const expected = a + b;
      if (!captcha || Number(captcha) !== expected) {
        ok = false;
        setErr("captcha", "Réponse incorrecte. Veuillez réessayer.");
      }

      return { ok, values: { nom, email, message } };
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      safeText(status, "");

      const { ok, values } = validate();
      if (!ok || !values) {
        if (status && !status.textContent) safeText(status, "Veuillez corriger les erreurs.");
        return;
      }

      const to = cfg.email || "contact@exemple.com";
      const subject = `Contact site — ${values.nom}`;
      const body = `Nom: ${values.nom}\nEmail: ${values.email}\n\nMessage:\n${values.message}\n`;
      const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      safeText(status, "Ouverture de votre messagerie…");
      window.location.href = mailto;
    });
  }

  // ------- Scroll reveal animations -------
  function setupScrollAnimations() {
    const elements = $$("[data-animate]");
    if (!elements.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  // Boot
  setYear();
  setupNav();
  applyConfigToPage();
  setupGallery();
  setupActivities();
  setupWhatsapp();
  setupContactForm();
  setupScrollAnimations();
})();


