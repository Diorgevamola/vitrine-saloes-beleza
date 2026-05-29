/* ============================================
   GLOSS Studio — interações
   ============================================ */
(function () {
  "use strict";

  /* ---- Hero entry animation ---- */
  var hero = document.querySelector(".hero");
  if (hero) {
    window.requestAnimationFrame(function () {
      hero.classList.add("loaded");
    });
  }

  /* ---- Header shadow on scroll ---- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---- Mobile menu toggle ---- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    // fecha ao clicar num link
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
    // fecha com ESC
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("open")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---- Scroll reveal (IntersectionObserver) ---- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("visible");
    });
  }

  /* ---- Image fallback (mantém gradiente CSS) ---- */
  document.querySelectorAll("img[data-fallback]").forEach(function (img) {
    img.addEventListener("error", function () {
      img.style.display = "none";
    });
  });

  /* ---- Smooth scroll para âncoras internas ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length > 1) {
        var target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });
  });

  /* ---- Formulário de agendamento ---- */
  var form = document.getElementById("booking-form");
  if (form) {
    var success = document.getElementById("form-success");

    var setError = function (field, on) {
      field.classList.toggle("invalid", on);
    };

    var validators = {
      nome: function (v) {
        return v.trim().length >= 2;
      },
      telefone: function (v) {
        return /^[\d\s()+\-]{8,}$/.test(v.trim());
      },
      servico: function (v) {
        return v !== "";
      },
      data: function (v) {
        return v !== "";
      }
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstInvalid = null;
      var ok = true;

      Object.keys(validators).forEach(function (name) {
        var input = form.elements[name];
        if (!input) return;
        var field = input.closest(".field");
        var valid = validators[name](input.value);
        setError(field, !valid);
        if (!valid && ok) {
          ok = false;
          firstInvalid = input;
        }
      });

      if (!ok) {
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

    // limpa erro ao digitar
    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      el.addEventListener("input", function () {
        var field = el.closest(".field");
        if (field) field.classList.remove("invalid");
      });
    });

    // data mínima = hoje
    var dataInput = form.elements["data"];
    if (dataInput && dataInput.type === "date") {
      var today = new Date().toISOString().split("T")[0];
      dataInput.min = today;
    }
  }

  /* ---- Ano dinâmico no footer ---- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
