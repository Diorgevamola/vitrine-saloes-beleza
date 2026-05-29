/* ============================================================
   Norr Studio — Interactions
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Mobile navigation ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-menu");

  if (toggle && menu) {
    const closeMenu = function () {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.removeProperty("overflow");
    };

    toggle.addEventListener("click", function () {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  /* ---------- Sticky header shadow ---------- */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
      );
      revealEls.forEach(function (el) {
        io.observe(el);
      });
    } else {
      revealEls.forEach(function (el) {
        el.classList.add("is-visible");
      });
    }
  }

  /* ---------- Smooth scroll for in-page anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      const id = anchor.getAttribute("href");
      if (id.length <= 1) return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ---------- Footer year ---------- */
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Contact form validation ---------- */
  const form = document.querySelector("#agendamento-form");
  if (!form) return;

  const success = document.querySelector("#form-success");

  const setError = function (field, message) {
    const wrap = field.closest(".form-field");
    if (!wrap) return;
    wrap.classList.add("has-error");
    field.setAttribute("aria-invalid", "true");
    const msg = wrap.querySelector(".error-msg");
    if (msg) msg.textContent = message;
  };

  const clearError = function (field) {
    const wrap = field.closest(".form-field");
    if (!wrap) return;
    wrap.classList.remove("has-error");
    field.removeAttribute("aria-invalid");
    const msg = wrap.querySelector(".error-msg");
    if (msg) msg.textContent = "";
  };

  const validators = {
    nome: function (v) {
      if (!v.trim()) return "Por favor, informe seu nome.";
      if (v.trim().length < 2) return "Nome muito curto.";
      return "";
    },
    telefone: function (v) {
      if (!v.trim()) return "Informe um telefone para contato.";
      const digits = v.replace(/\D/g, "");
      if (digits.length < 10) return "Telefone inválido. Inclua o DDD.";
      return "";
    },
    servico: function (v) {
      if (!v) return "Selecione um serviço.";
      return "";
    },
    data: function (v) {
      if (!v) return "Escolha uma data preferencial.";
      return "";
    },
  };

  Object.keys(validators).forEach(function (name) {
    const field = form.elements[name];
    if (!field) return;
    field.addEventListener("blur", function () {
      const err = validators[name](field.value);
      if (err) setError(field, err);
      else clearError(field);
    });
    field.addEventListener("input", function () {
      const wrap = field.closest(".form-field");
      if (wrap && wrap.classList.contains("has-error")) {
        const err = validators[name](field.value);
        if (!err) clearError(field);
      }
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    let firstInvalid = null;

    Object.keys(validators).forEach(function (name) {
      const field = form.elements[name];
      if (!field) return;
      const err = validators[name](field.value);
      if (err) {
        setError(field, err);
        if (!firstInvalid) firstInvalid = field;
      } else {
        clearError(field);
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    form.hidden = true;
    if (success) {
      success.classList.add("is-visible");
      success.setAttribute("tabindex", "-1");
      success.focus();
      success.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    form.reset();
  });
})();
