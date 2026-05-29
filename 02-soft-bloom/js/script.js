/* ===========================================================
   Florescer Studio — Soft Bloom
   Interações: menu mobile, scroll reveal, header, formulário
   =========================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    inicializarMenu();
    inicializarHeaderScroll();
    inicializarScrollReveal();
    inicializarAnoFooter();
    inicializarFormulario();
    inicializarFallbackImagens();
  });

  /* ---------- Menu hambúrguer ---------- */
  function inicializarMenu() {
    var btn = document.querySelector(".hamburguer");
    var nav = document.querySelector(".nav-lista");
    if (!btn || !nav) return;

    function fechar() {
      nav.classList.remove("aberto");
      btn.classList.remove("aberto");
      btn.setAttribute("aria-expanded", "false");
    }

    btn.addEventListener("click", function () {
      var aberto = nav.classList.toggle("aberto");
      btn.classList.toggle("aberto", aberto);
      btn.setAttribute("aria-expanded", aberto ? "true" : "false");
    });

    // Fecha ao clicar num link
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", fechar);
    });

    // Fecha ao pressionar Esc
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") fechar();
    });

    // Fecha ao redimensionar para desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) fechar();
    });
  }

  /* ---------- Sombra no header ao rolar ---------- */
  function inicializarHeaderScroll() {
    var header = document.querySelector(".header");
    if (!header) return;
    function atualizar() {
      header.classList.toggle("rolado", window.scrollY > 20);
    }
    atualizar();
    window.addEventListener("scroll", atualizar, { passive: true });
  }

  /* ---------- Scroll reveal com IntersectionObserver ---------- */
  function inicializarScrollReveal() {
    var alvos = document.querySelectorAll(".reveal");
    if (!alvos.length) return;

    if (!("IntersectionObserver" in window)) {
      alvos.forEach(function (el) { el.classList.add("visivel"); });
      return;
    }

    var observer = new IntersectionObserver(function (entradas, obs) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visivel");
          obs.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });

    alvos.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Ano dinâmico no rodapé ---------- */
  function inicializarAnoFooter() {
    var alvo = document.querySelector("[data-ano]");
    if (alvo) alvo.textContent = new Date().getFullYear();
  }

  /* ---------- Formulário de agendamento ---------- */
  function inicializarFormulario() {
    var form = document.querySelector("#form-agendamento");
    if (!form) return;

    var sucesso = document.querySelector("#form-sucesso");
    var nomeSucesso = document.querySelector("#nome-sucesso");

    var validadores = {
      nome: function (v) {
        if (!v.trim()) return "Por favor, informe seu nome.";
        if (v.trim().length < 2) return "Nome muito curto.";
        return "";
      },
      telefone: function (v) {
        if (!v.trim()) return "Informe um telefone para contato.";
        var limpo = v.replace(/\D/g, "");
        if (limpo.length < 10) return "Telefone inválido. Inclua o DDD.";
        return "";
      },
      servico: function (v) {
        if (!v) return "Selecione um serviço.";
        return "";
      },
      data: function (v) {
        if (!v) return "Escolha uma data desejada.";
        var hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        var escolhida = new Date(v + "T00:00:00");
        if (escolhida < hoje) return "A data não pode estar no passado.";
        return "";
      }
    };

    function validarCampo(campo) {
      var nome = campo.getAttribute("name");
      if (!validadores[nome]) return true;
      var msg = validadores[nome](campo.value);
      var erroEl = form.querySelector('[data-erro="' + nome + '"]');
      if (msg) {
        campo.classList.add("erro");
        campo.setAttribute("aria-invalid", "true");
        if (erroEl) { erroEl.textContent = msg; erroEl.classList.add("visivel"); }
        return false;
      }
      campo.classList.remove("erro");
      campo.setAttribute("aria-invalid", "false");
      if (erroEl) erroEl.classList.remove("visivel");
      return true;
    }

    // Validação em tempo real após o primeiro erro
    form.querySelectorAll("input, select, textarea").forEach(function (campo) {
      campo.addEventListener("blur", function () {
        if (validadores[campo.getAttribute("name")]) validarCampo(campo);
      });
      campo.addEventListener("input", function () {
        if (campo.classList.contains("erro")) validarCampo(campo);
      });
    });

    // Máscara simples de telefone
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

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valido = true;
      var primeiroErro = null;

      Object.keys(validadores).forEach(function (nome) {
        var campo = form.querySelector('[name="' + nome + '"]');
        if (campo && !validarCampo(campo)) {
          valido = false;
          if (!primeiroErro) primeiroErro = campo;
        }
      });

      if (!valido) {
        if (primeiroErro) primeiroErro.focus();
        return;
      }

      // Sucesso (sem backend)
      var nomeCampo = form.querySelector('[name="nome"]');
      if (nomeSucesso && nomeCampo) {
        nomeSucesso.textContent = nomeCampo.value.trim().split(" ")[0];
      }
      form.style.display = "none";
      if (sucesso) {
        sucesso.classList.add("visivel");
        sucesso.setAttribute("tabindex", "-1");
        sucesso.focus();
        sucesso.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  /* ---------- Fallback de imagens (mantém gradiente atrás) ---------- */
  function inicializarFallbackImagens() {
    document.querySelectorAll("img").forEach(function (img) {
      img.addEventListener("error", function () {
        // Esconde a imagem quebrada; o gradiente do container aparece
        img.style.opacity = "0";
      }, { once: true });
    });
  }
})();
