/* =========================================================
   Terra Bela — interações
   Menu hambúrguer, scroll reveal, header sticky,
   validação de formulário de agendamento
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Header: sombra ao rolar ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Menu hambúrguer ---------- */
  var toggle = document.querySelector(".nav__toggle");
  var links = document.querySelector(".nav__links");

  if (toggle && links) {
    var closeMenu = function () {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    // Fecha ao clicar em um link
    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    // Fecha com Esc
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });

    // Fecha ao redimensionar para desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  var revealEls = document.querySelectorAll(".sr");
  if ("IntersectionObserver" in window && revealEls.length) {
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    // Fallback: mostra tudo
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Validação do formulário de agendamento ---------- */
  var form = document.querySelector("#agendamento-form");
  if (form) {
    var success = document.querySelector("#form-success");

    var validators = {
      nome: function (v) {
        if (!v.trim()) return "Por favor, informe seu nome.";
        if (v.trim().length < 2) return "Nome muito curto.";
        return "";
      },
      telefone: function (v) {
        var digits = v.replace(/\D/g, "");
        if (!digits) return "Informe um telefone para contato.";
        if (digits.length < 10) return "Telefone incompleto (com DDD).";
        return "";
      },
      servico: function (v) {
        if (!v) return "Selecione um serviço.";
        return "";
      },
      data: function (v) {
        if (!v) return "Escolha uma data preferida.";
        var chosen = new Date(v + "T00:00:00");
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        if (chosen < today) return "A data não pode estar no passado.";
        return "";
      }
    };

    var setError = function (name, message) {
      var field = form.querySelector('[data-field="' + name + '"]');
      if (!field) return;
      var input = field.querySelector("input, select, textarea");
      var errEl = field.querySelector(".field__error");
      if (message) {
        field.classList.add("has-error");
        if (errEl) errEl.textContent = message;
        if (input) input.setAttribute("aria-invalid", "true");
      } else {
        field.classList.remove("has-error");
        if (input) input.removeAttribute("aria-invalid");
      }
    };

    // Máscara simples de telefone BR
    var tel = form.querySelector('[name="telefone"]');
    if (tel) {
      tel.addEventListener("input", function () {
        var d = tel.value.replace(/\D/g, "").slice(0, 11);
        var out = d;
        if (d.length > 6) {
          out = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(d.length - 4);
        } else if (d.length > 2) {
          out = "(" + d.slice(0, 2) + ") " + d.slice(2);
        } else if (d.length > 0) {
          out = "(" + d;
        }
        tel.value = out;
      });
    }

    // Validação em tempo real ao sair do campo
    Object.keys(validators).forEach(function (name) {
      var input = form.querySelector('[name="' + name + '"]');
      if (input) {
        input.addEventListener("blur", function () {
          setError(name, validators[name](input.value));
        });
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstInvalid = null;
      var valid = true;

      Object.keys(validators).forEach(function (name) {
        var input = form.querySelector('[name="' + name + '"]');
        var msg = input ? validators[name](input.value) : "";
        setError(name, msg);
        if (msg) {
          valid = false;
          if (!firstInvalid) firstInvalid = input;
        }
      });

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Sucesso (sem backend)
      form.style.display = "none";
      if (success) {
        success.classList.add("is-visible");
        success.setAttribute("tabindex", "-1");
        success.focus();
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      form.reset();
    });
  }

  /* ---------- Define data mínima como hoje ---------- */
  var dataInput = document.querySelector('input[name="data"]');
  if (dataInput) {
    var t = new Date();
    var iso = t.getFullYear() + "-" +
      String(t.getMonth() + 1).padStart(2, "0") + "-" +
      String(t.getDate()).padStart(2, "0");
    dataInput.min = iso;
  }
})();
