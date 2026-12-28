(() => {
  "use strict";

  const normalize = value => String(value || "").replace(/\s+/g, " ").trim();
  const rules = {
    name: value => normalize(value).length <= 60 ? "" : "Numele poate avea maximum 60 de caractere.",
    brand: value => normalize(value) ? "" : "Alege marca trotinetei.",
    model: value => normalize(value).length <= 80 ? "" : "Modelul poate avea maximum 80 de caractere.",
    area: value => normalize(value) ? "" : "Alege zona.",
    problem: value => {
      const length = normalize(value).length;
      if (length < 10) return "Descrie problema în cel puțin 10 caractere.";
      if (length > 1000) return "Descrierea poate avea maximum 1000 de caractere.";
      return "";
    }
  };

  const valuesFrom = form => Object.fromEntries(new FormData(form).entries());
  const buildMessage = raw => {
    const data = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, normalize(value)]));
    return [
      "Bună! Aș dori o verificare pentru trotineta mea electrică.",
      "",
      data.name ? `Nume: ${data.name}` : null,
      `Marcă: ${data.brand}`,
      `Model: ${data.model || "Nu cunosc modelul"}`,
      `Zona: ${data.area}`,
      `Problema: ${data.problem}`,
      "",
      "Vă contactez de pe gshop-trotinete.ro.",
      "Îmi puteți spune care sunt pașii următori?"
    ].filter(line => line !== null).join("\n");
  };
  const validate = raw => Object.fromEntries(Object.entries(rules).map(([name, rule]) => [name, rule(raw[name])]).filter(([, error]) => error));
  window.GShopContact = { normalize, buildMessage, validate };

  document.querySelectorAll("[data-whatsapp-form]").forEach(form => {
    const submit = form.querySelector("[data-submit]");
    const copy = form.querySelector("[data-copy]");
    const status = form.querySelector("[data-copy-status]");
    let started = false;
    submit.disabled = false;
    copy.disabled = false;

    const setError = (name, message) => {
      const field = form.elements.namedItem(name);
      const target = form.querySelector(`[data-error-for="${name}"]`);
      if (!field || !target) return;
      field.setAttribute("aria-invalid", message ? "true" : "false");
      target.textContent = message;
    };
    const validateForm = (focusInvalid = true) => {
      const errors = validate(valuesFrom(form));
      Object.keys(rules).forEach(name => setError(name, errors[name] || ""));
      const firstInvalid = Object.keys(errors)[0];
      if (firstInvalid && focusInvalid) form.elements.namedItem(firstInvalid)?.focus();
      if (firstInvalid) window.GShopAnalytics?.track("contact_form_validation_error", { section: "contact-form", cta_id: firstInvalid, page_type: "contact" });
      return !firstInvalid;
    };

    form.addEventListener("input", event => {
      if (!started) {
        started = true;
        window.GShopAnalytics?.track("contact_form_start", { section: "contact-form", cta_id: "first-input", page_type: "contact" });
      }
      if (event.target.name && event.target.getAttribute("aria-invalid") === "true") setError(event.target.name, rules[event.target.name]?.(event.target.value) || "");
      status.textContent = "";
      status.classList.remove("is-active");
    });

    form.addEventListener("change", event => {
      if (event.target.name && rules[event.target.name]) setError(event.target.name, rules[event.target.name](event.target.value));
    });

    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!validateForm()) return;
      const message = buildMessage(valuesFrom(form));
      window.GShopAnalytics?.track("whatsapp_form_open", { section: "contact-form", cta_id: "submit", page_type: "contact" });
      window.location.assign(`https://wa.me/40735046534?text=${encodeURIComponent(message)}`);
    });

    copy.addEventListener("click", async () => {
      if (!validateForm()) return;
      const message = buildMessage(valuesFrom(form));
      try {
        await navigator.clipboard.writeText(message);
        status.textContent = "Mesaj copiat. Îl poți lipi în WhatsApp.";
        status.classList.remove("is-active");
        void status.offsetWidth;
        status.classList.add("is-active");
        window.GShopAnalytics?.track("message_copy", { section: "contact-form", cta_id: "copy", page_type: "contact" });
      } catch {
        status.textContent = "Copierea nu a reușit. Selectează și copiază manual textul după deschiderea WhatsApp.";
      }
    });
  });
})();
