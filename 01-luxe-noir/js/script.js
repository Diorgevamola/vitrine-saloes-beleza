/* ============================================
   Maison Lumière — script.js
   Shared interactions for all pages
   ============================================ */
(function () {
  "use strict";

  /* ---------- Mobile menu toggle ---------- */
  function initMenu() {
    var toggle = document.querySelector(".nav-toggle");
    var links = document.querySelector(".nav-links");
    if (!toggle || !links) return;

    function closeMenu() {
      toggle.classList.remove("open");
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
    }

    toggle.addEventListener("click", function () {
      var isOpen = links.classList.toggle("open");
      toggle.classList.toggle("open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      document.body.classList.toggle("menu-open", isOpen);
    });

    // close when a link is tapped
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });

    // close on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- Header shadow on scroll ---------- */
  function initHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    function onScroll() {
      header.classList.toggle("scrolled", window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;

    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
    );

    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Smooth scroll for in-page anchors ---------- */
  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (id === "#" || id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  /* ---------- Year in footer ---------- */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ---------- Contact / booking form validation ---------- */
  function initForm() {
    var form = document.getElementById("booking-form");
    if (!form) return;

    var success = document.getElementById("form-success");

    function setError(field, hasError) {
      var wrapper = field.closest(".field");
      if (wrapper) wrapper.classList.toggle("invalid", hasError);
    }

    function validatePhone(value) {
      var digits = value.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 13;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;

      var required = form.querySelectorAll("[data-required]");
      required.forEach(function (field) {
        var empty = !field.value.trim();
        var bad = empty;

        if (!empty && field.name === "telefone") {
          bad = !validatePhone(field.value);
        }

        setError(field, bad);
        if (bad) valid = false;
      });

      if (!valid) {
        var firstInvalid = form.querySelector(".field.invalid input, .field.invalid select, .field.invalid textarea");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Simulated submission (no backend)
      form.style.display = "none";
      if (success) {
        success.classList.add("show");
        success.setAttribute("tabindex", "-1");
        success.focus();
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });

    // clear error as the user fixes the field
    form.querySelectorAll("input, select, textarea").forEach(function (field) {
      field.addEventListener("input", function () { setError(field, false); });
      field.addEventListener("change", function () { setError(field, false); });
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initMenu();
    initHeader();
    initReveal();
    initSmoothAnchors();
    initYear();
    initForm();
  });
})();
