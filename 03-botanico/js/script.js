/* ============================================================
   Raiz & Folha — script.js
   Menu hambúrguer, scroll reveal, header sticky, validação
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Menu hambúrguer ---------- */
  var botao = document.querySelector(".hamburguer");
  var menu = document.querySelector(".nav__links");
  var overlay = document.querySelector(".overlay-menu");

  function fecharMenu() {
    if (!menu) return;
    menu.classList.remove("aberto");
    if (overlay) overlay.classList.remove("ativo");
    if (botao) botao.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  function alternarMenu() {
    if (!menu || !botao) return;
    var aberto = menu.classList.toggle("aberto");
    botao.setAttribute("aria-expanded", aberto ? "true" : "false");
    if (overlay) overlay.classList.toggle("ativo", aberto);
    document.body.style.overflow = aberto ? "hidden" : "";
  }

  if (botao) botao.addEventListener("click", alternarMenu);
  if (overlay) overlay.addEventListener("click", fecharMenu);
  if (menu) {
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", fecharMenu);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") fecharMenu();
  });

  /* ---------- Header sticky com sombra ao rolar ---------- */
  var header = document.querySelector(".header");
  function aoRolar() {
    if (!header) return;
    header.classList.toggle("rolado", window.scrollY > 12);
  }
  window.addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  /* ---------- Scroll reveal com IntersectionObserver ---------- */
  var alvos = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && alvos.length) {
    var obs = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("visivel");
            obs.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
    );
    alvos.forEach(function (el) { obs.observe(el); });
  } else {
    alvos.forEach(function (el) { el.classList.add("visivel"); });
  }

  /* ---------- Smooth scroll para âncoras internas ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (id === "#" || id.length < 2) return;
      var alvo = document.querySelector(id);
      if (alvo) {
        e.preventDefault();
        alvo.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ---------- Ano dinâmico no rodapé ---------- */
  document.querySelectorAll("[data-ano]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Validação do formulário de agendamento ---------- */
  var form = document.querySelector("#form-agendamento");
  if (!form) return;

  var sucesso = document.querySelector("#form-sucesso");

  function definirErro(campo, msg) {
    var grupo = campo.closest(".campo");
    if (!grupo) return;
    var span = grupo.querySelector(".erro");
    campo.setAttribute("aria-invalid", msg ? "true" : "false");
    if (span) span.textContent = msg || "";
  }

  function validarTelefone(v) {
    var digitos = v.replace(/\D/g, "");
    return digitos.length >= 10 && digitos.length <= 11;
  }

  var validadores = {
    nome: function (v) { return v.trim().length >= 3 ? "" : "Informe seu nome completo."; },
    telefone: function (v) { return validarTelefone(v) ? "" : "Telefone inválido (com DDD)."; },
    servico: function (v) { return v ? "" : "Selecione um serviço."; },
    data: function (v) {
      if (!v) return "Escolha uma data.";
      var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
      var d = new Date(v + "T00:00:00");
      return d >= hoje ? "" : "A data deve ser hoje ou futura.";
    },
    mensagem: function () { return ""; } // opcional
  };

  function validarCampo(campo) {
    var fn = validadores[campo.name];
    if (!fn) return true;
    var msg = fn(campo.value);
    definirErro(campo, msg);
    return !msg;
  }

  // Validação em tempo real após primeira interação
  form.querySelectorAll("input, select, textarea").forEach(function (campo) {
    campo.addEventListener("blur", function () { validarCampo(campo); });
    campo.addEventListener("input", function () {
      if (campo.getAttribute("aria-invalid") === "true") validarCampo(campo);
    });
  });

  // Define data mínima = hoje
  var inputData = form.querySelector('input[name="data"]');
  if (inputData) {
    var hoje = new Date();
    var mm = String(hoje.getMonth() + 1).padStart(2, "0");
    var dd = String(hoje.getDate()).padStart(2, "0");
    inputData.min = hoje.getFullYear() + "-" + mm + "-" + dd;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var campos = form.querySelectorAll("input, select, textarea");
    var valido = true;
    var primeiroInvalido = null;

    campos.forEach(function (campo) {
      if (!validarCampo(campo)) {
        valido = false;
        if (!primeiroInvalido) primeiroInvalido = campo;
      }
    });

    if (!valido) {
      if (primeiroInvalido) primeiroInvalido.focus();
      return;
    }

    // Sucesso (sem backend)
    var nome = (form.querySelector('input[name="nome"]').value || "").trim().split(" ")[0];
    form.style.display = "none";
    if (sucesso) {
      var saudacao = sucesso.querySelector("[data-nome]");
      if (saudacao && nome) saudacao.textContent = nome;
      sucesso.classList.add("ativo");
      sucesso.setAttribute("tabindex", "-1");
      sucesso.focus();
      sucesso.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    form.reset();
  });
})();
