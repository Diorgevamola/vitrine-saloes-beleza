/* =========================================================
   Belle Époque — interações
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Header sticky: classe ao rolar ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menu hambúrguer ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.querySelector(".nav-menu");
  var overlay = document.querySelector(".nav-overlay");

  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("open");
    if (overlay) overlay.classList.remove("show");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }
  function openMenu() {
    if (!menu) return;
    menu.classList.add("open");
    if (overlay) overlay.classList.add("show");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      if (open) closeMenu();
      else openMenu();
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }
  if (overlay) overlay.addEventListener("click", closeMenu);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  var reveals = document.querySelectorAll(".sr");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Smooth scroll para âncoras internas ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var id = anchor.getAttribute("href");
      if (id === "#" || id.length < 2) return;
      var target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ---------- Validação do formulário de agendamento ---------- */
  var form = document.querySelector("#booking-form");
  if (form) {
    var success = document.querySelector("#form-success");

    function setError(field, on) {
      var wrap = field.closest(".field");
      if (!wrap) return;
      wrap.classList.toggle("invalid", on);
      var input = wrap.querySelector("input, select, textarea");
      if (input) input.setAttribute("aria-invalid", on ? "true" : "false");
    }

    function validatePhone(v) {
      var digits = v.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 13;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;

      var nome = form.querySelector("#nome");
      var tel = form.querySelector("#telefone");
      var servico = form.querySelector("#servico");
      var data = form.querySelector("#data");

      if (!nome.value.trim() || nome.value.trim().length < 2) { setError(nome, true); valid = false; }
      else setError(nome, false);

      if (!validatePhone(tel.value)) { setError(tel, true); valid = false; }
      else setError(tel, false);

      if (!servico.value) { setError(servico, true); valid = false; }
      else setError(servico, false);

      if (!data.value) { setError(data, true); valid = false; }
      else setError(data, false);

      if (!valid) {
        var firstInvalid = form.querySelector(".field.invalid input, .field.invalid select, .field.invalid textarea");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      form.style.display = "none";
      if (success) {
        success.classList.add("show");
        success.setAttribute("tabindex", "-1");
        success.focus();
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });

    /* Limpa erro ao digitar */
    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      el.addEventListener("input", function () {
        var wrap = el.closest(".field");
        if (wrap && wrap.classList.contains("invalid")) {
          wrap.classList.remove("invalid");
          el.setAttribute("aria-invalid", "false");
        }
      });
    });

    /* Data mínima = hoje */
    var dateInput = form.querySelector("#data");
    if (dateInput) {
      var today = new Date().toISOString().split("T")[0];
      dateInput.setAttribute("min", today);
    }
  }

  /* ---------- Ano dinâmico no rodapé ---------- */
  document.querySelectorAll(".js-year").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
