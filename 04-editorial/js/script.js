/* =========================================================
   AVANT Salão — Interações
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Menu hambúrguer ---------- */
  const hamburger = document.querySelector(".hamburger");
  const navList = document.querySelector(".nav-list");

  if (hamburger && navList) {
    const closeMenu = function () {
      hamburger.setAttribute("aria-expanded", "false");
      navList.classList.remove("open");
      document.body.classList.remove("nav-open");
    };

    hamburger.addEventListener("click", function () {
      const expanded = hamburger.getAttribute("aria-expanded") === "true";
      hamburger.setAttribute("aria-expanded", String(!expanded));
      navList.classList.toggle("open", !expanded);
      document.body.classList.toggle("nav-open", !expanded);
    });

    // Fechar ao clicar em link
    navList.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    // Fechar com ESC
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navList.classList.contains("open")) {
        closeMenu();
        hamburger.focus();
      }
    });
  }

  /* ---------- Header esconde ao rolar para baixo ---------- */
  const header = document.querySelector(".site-header");
  if (header) {
    let lastY = window.scrollY;
    window.addEventListener(
      "scroll",
      function () {
        const y = window.scrollY;
        if (navList && navList.classList.contains("open")) return;
        if (y > lastY && y > 200) {
          header.style.transform = "translateY(-100%)";
        } else {
          header.style.transform = "translateY(0)";
        }
        lastY = y;
      },
      { passive: true }
    );
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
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

  /* ---------- Smooth scroll para âncoras internas ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      const id = anchor.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ---------- Fallback de imagens (esconde img quebrada, mostra gradiente) ---------- */
  document.querySelectorAll(".ed-img img").forEach(function (img) {
    img.addEventListener("error", function () {
      img.style.display = "none";
    });
  });

  /* ---------- Validação do formulário de contato ---------- */
  const form = document.querySelector("#agendamento-form");
  if (form) {
    const success = document.querySelector("#form-success");

    const showError = function (field, show) {
      field.setAttribute("aria-invalid", show ? "true" : "false");
    };

    const validators = {
      nome: function (v) {
        return v.trim().length >= 2;
      },
      telefone: function (v) {
        return /^[0-9()+\-\s]{8,}$/.test(v.trim());
      },
      servico: function (v) {
        return v.trim() !== "";
      },
      data: function (v) {
        return v.trim() !== "";
      }
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      let valid = true;
      let firstInvalid = null;

      Object.keys(validators).forEach(function (name) {
        const field = form.elements[name];
        if (!field) return;
        const ok = validators[name](field.value);
        showError(field, !ok);
        if (!ok) {
          valid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Sucesso (sem backend)
      form.hidden = true;
      if (success) {
        success.classList.add("show");
        success.setAttribute("tabindex", "-1");
        success.focus();
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      form.reset();
    });

    // Limpa erro ao digitar
    form.querySelectorAll(".form-control").forEach(function (field) {
      field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") === "true") {
          const name = field.getAttribute("name");
          if (validators[name] && validators[name](field.value)) {
            showError(field, false);
          }
        }
      });
    });
  }

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
