/* ===========================================================
   Rosé Beauty Bar — Scripts
   Menu hambúrguer, header sticky, scroll reveal, validação
   =========================================================== */
(function () {
  "use strict";

  /* ---------- Menu hambúrguer ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("nav-menu");

  function closeMenu() {
    if (!menu || !toggle) return;
    menu.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    // Fecha ao clicar num link
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    // Fecha com Esc
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    // Fecha ao redimensionar para desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  /* ---------- Header sticky com sombra ---------- */
  var header = document.querySelector(".header");
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 12) header.classList.add("scrolled");
      else header.classList.remove("scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  var revealEls = document.querySelectorAll(".sr");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Smooth scroll para âncoras internas ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var id = this.getAttribute("href");
      if (id === "#" || id.length < 2) return;
      var target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ---------- Ano atual no rodapé ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Validação do formulário de agendamento ---------- */
  var form = document.getElementById("booking-form");
  if (!form) return;

  var success = document.getElementById("form-success");

  function setError(field, hasError) {
    var row = field.closest(".form-row");
    if (row) row.classList.toggle("invalid", hasError);
  }

  function validateField(field) {
    var value = (field.value || "").trim();
    var valid = true;

    if (field.hasAttribute("required") && !value) valid = false;

    if (valid && field.type === "tel" && value) {
      var digits = value.replace(/\D/g, "");
      valid = digits.length >= 10 && digits.length <= 13;
    }

    if (valid && field.type === "date" && value) {
      var picked = new Date(value + "T00:00:00");
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      valid = picked >= today;
    }

    setError(field, !valid);
    return valid;
  }

  var fields = form.querySelectorAll("input, select, textarea");

  // Validação em tempo real após primeira interação
  fields.forEach(function (field) {
    field.addEventListener("blur", function () { validateField(field); });
    field.addEventListener("input", function () {
      var row = field.closest(".form-row");
      if (row && row.classList.contains("invalid")) validateField(field);
    });
  });

  // Data mínima = hoje
  var dateInput = form.querySelector('input[type="date"]');
  if (dateInput) {
    var t = new Date();
    var iso = t.getFullYear() + "-" +
      String(t.getMonth() + 1).padStart(2, "0") + "-" +
      String(t.getDate()).padStart(2, "0");
    dateInput.setAttribute("min", iso);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var allValid = true;
    var firstInvalid = null;

    fields.forEach(function (field) {
      if (!validateField(field)) {
        allValid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (!allValid) {
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Sucesso (sem backend)
    form.reset();
    fields.forEach(function (field) { setError(field, false); });

    if (success) {
      success.classList.add("show");
      success.setAttribute("role", "status");
      success.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(function () { success.classList.remove("show"); }, 9000);
    }
  });
})();
