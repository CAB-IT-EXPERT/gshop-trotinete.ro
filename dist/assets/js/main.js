(() => {
  "use strict";

  const header = document.querySelector("[data-header]");
  const desktopNav = document.querySelector(".desktop-nav");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");
  const whatsappFloat = document.querySelector(".whatsapp-float");
  const footer = document.querySelector(".site-footer");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const safeTrack = (eventName, params = {}) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: eventName,
      cta_id: String(params.cta_id || ""),
      section: String(params.section || ""),
      page_type: String(params.page_type || ""),
      page_path: window.location.pathname
    });
  };
  window.GShopAnalytics = { track: safeTrack };

  const updateScrollUI = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 18);
    const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    header?.style.setProperty("--scroll-progress", String(Math.min(window.scrollY / scrollable, 1)));
    if (footer && whatsappFloat) {
      const footerRect = footer.getBoundingClientRect();
      whatsappFloat.classList.toggle("is-footer-visible", footerRect.top < window.innerHeight && footerRect.bottom > 0);
    }
  };
  let scrollFrame = 0;
  const queueScrollUpdate = () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      updateScrollUI();
      scrollFrame = 0;
    });
  };
  updateScrollUI();
  window.addEventListener("scroll", queueScrollUpdate, { passive: true });

  if (desktopNav) {
    const moveNavIndicator = link => {
      const navRect = desktopNav.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      desktopNav.style.setProperty("--nav-width", `${linkRect.width}px`);
      desktopNav.style.setProperty("--nav-x", `${linkRect.left - navRect.left - 5}px`);
      desktopNav.classList.add("has-indicator");
    };
    desktopNav.querySelectorAll("a").forEach(link => {
      link.addEventListener("pointerenter", () => moveNavIndicator(link));
      link.addEventListener("focus", () => moveNavIndicator(link));
    });
    desktopNav.addEventListener("pointerleave", () => desktopNav.classList.remove("has-indicator"));
    desktopNav.addEventListener("focusout", event => {
      if (!desktopNav.contains(event.relatedTarget)) desktopNav.classList.remove("has-indicator");
    });
  }

  const closeMenu = (restoreFocus = false) => {
    if (!menuToggle || !mobileMenu) return;
    mobileMenu.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Deschide meniul");
    if (restoreFocus) menuToggle.focus();
  };

  menuToggle?.addEventListener("click", () => {
    const willOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    mobileMenu.hidden = !willOpen;
    menuToggle.setAttribute("aria-expanded", String(willOpen));
    menuToggle.setAttribute("aria-label", willOpen ? "Închide meniul" : "Deschide meniul");
    if (willOpen) mobileMenu.querySelector("a")?.focus();
  });
  mobileMenu?.addEventListener("click", event => {
    if (event.target.closest("a")) closeMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && mobileMenu && !mobileMenu.hidden) closeMenu(true);
  });
  document.addEventListener("pointerdown", event => {
    if (mobileMenu && !mobileMenu.hidden && !event.target.closest(".site-header")) closeMenu(false);
  });

  document.querySelectorAll(".button").forEach(button => {
    button.addEventListener("pointerdown", event => {
      if (reducedMotion || button.matches(":disabled")) return;
      const rect = button.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      button.append(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    });
  });

  const hero = document.querySelector(".hero");
  const heroVisual = hero?.querySelector(".hero-visual");
  if (hero && heroVisual && !reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let pointerFrame = 0;
    hero.addEventListener("pointermove", event => {
      if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
      pointerFrame = window.requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - .5) * 18;
        const y = ((event.clientY - rect.top) / rect.height - .5) * 14;
        heroVisual.style.setProperty("--scooter-x", `${x.toFixed(1)}px`);
        heroVisual.style.setProperty("--scooter-y", `${y.toFixed(1)}px`);
      });
    }, { passive: true });
    hero.addEventListener("pointerleave", () => {
      heroVisual.style.setProperty("--scooter-x", "0px");
      heroVisual.style.setProperty("--scooter-y", "0px");
    });
  }

  const typeTarget = document.querySelector("[data-type-effect]");
  if (typeTarget && !reducedMotion) {
    const characters = Array.from(typeTarget.dataset.typeText || typeTarget.textContent || "");
    let characterIndex = 0;
    let deleting = false;

    const typeStep = () => {
      if (!deleting) {
        characterIndex += 1;
        typeTarget.textContent = characters.slice(0, characterIndex).join("");
        if (characterIndex === characters.length) {
          deleting = true;
          window.setTimeout(typeStep, 3000);
          return;
        }
        window.setTimeout(typeStep, 72 + (characterIndex % 4) * 11);
        return;
      }

      characterIndex -= 1;
      typeTarget.textContent = characters.slice(0, characterIndex).join("");
      if (characterIndex === 0) {
        deleting = false;
        window.setTimeout(typeStep, 520);
        return;
      }
      window.setTimeout(typeStep, 42);
    };

    typeTarget.textContent = "";
    window.setTimeout(typeStep, 420);
  }

  const revealNodes = [...document.querySelectorAll(".reveal")];
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach(node => node.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8%", threshold: .08 });
    revealNodes.forEach(node => observer.observe(node));
  }

  document.querySelectorAll("details").forEach(details => {
    details.addEventListener("toggle", () => {
      if (!details.open) return;
      details.classList.add("is-active");
      window.setTimeout(() => details.classList.remove("is-active"), 300);
    });
  });

  document.querySelectorAll("[data-brand]").forEach(pill => {
    pill.addEventListener("click", () => {
      const form = document.querySelector("[data-whatsapp-form]");
      const select = form?.elements.namedItem("brand");
      if (!select) return;
      select.value = pill.dataset.brand || "";
      select.dispatchEvent(new Event("change", { bubbles: true }));
      window.setTimeout(() => form.elements.namedItem("model")?.focus({ preventScroll: true }), 450);
    });
  });

  document.querySelectorAll(".track-phone").forEach(link => link.addEventListener("click", () => safeTrack("phone_click", { cta_id: link.dataset.cta, section: link.closest("section")?.id || "global", page_type: document.body.dataset.pageType || "page" })));
  document.querySelectorAll("a.track-whatsapp").forEach(link => link.addEventListener("click", event => {
    safeTrack("whatsapp_click", { cta_id: link.dataset.cta, section: link.closest("section")?.id || "global", page_type: document.body.dataset.pageType || "page" });
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.setTimeout(() => window.location.assign(link.href), 250);
  }));

  if (whatsappFloat && footer && "IntersectionObserver" in window) {
    const footerObserver = new IntersectionObserver(entries => {
      whatsappFloat.classList.toggle("is-footer-visible", entries.some(entry => entry.isIntersecting));
    }, { threshold: .02 });
    footerObserver.observe(footer);
  }

  const updateKeyboardState = () => {
    if (!whatsappFloat || window.innerWidth > 720) return;
    const fieldFocused = Boolean(document.activeElement?.matches("input, select, textarea"));
    const keyboardLikelyOpen = window.visualViewport ? window.innerHeight - window.visualViewport.height > 160 : false;
    whatsappFloat.classList.toggle("is-input-active", fieldFocused || keyboardLikelyOpen);
  };
  document.addEventListener("focusin", updateKeyboardState);
  document.addEventListener("focusout", () => window.setTimeout(updateKeyboardState, 80));
  window.visualViewport?.addEventListener("resize", updateKeyboardState);
})();
