/* ============================================================
   Barbearia Império — interações
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Header: menu hambúrguer ---------- */
  var hamburguer = document.querySelector(".hamburguer");
  var navLista = document.getElementById("nav-lista");

  function fecharMenu() {
    if (!hamburguer || !navLista) return;
    navLista.classList.remove("aberto");
    hamburguer.setAttribute("aria-expanded", "false");
    document.body.style.removeProperty("overflow");
  }

  if (hamburguer && navLista) {
    hamburguer.addEventListener("click", function () {
      var aberto = navLista.classList.toggle("aberto");
      hamburguer.setAttribute("aria-expanded", aberto ? "true" : "false");
      document.body.style.overflow = aberto ? "hidden" : "";
    });

    // Fecha ao clicar num link
    navLista.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", fecharMenu);
    });

    // Fecha com ESC
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navLista.classList.contains("aberto")) {
        fecharMenu();
        hamburguer.focus();
      }
    });

    // Fecha ao redimensionar para desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 880) fecharMenu();
    });
  }

  /* ---------- Header: sombra ao rolar ---------- */
  var cabecalho = document.querySelector(".cabecalho");
  if (cabecalho) {
    var aoRolar = function () {
      cabecalho.classList.toggle("rolado", window.scrollY > 24);
    };
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  var elementosReveal = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && elementosReveal.length) {
    var observador = new IntersectionObserver(
      function (entradas, obs) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("visivel");
            obs.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    elementosReveal.forEach(function (el) {
      observador.observe(el);
    });
  } else {
    elementosReveal.forEach(function (el) {
      el.classList.add("visivel");
    });
  }

  /* ---------- Imagens: fallback de gradiente ---------- */
  document.querySelectorAll("img[data-fallback]").forEach(function (img) {
    img.addEventListener("error", function () {
      img.style.opacity = "0";
    });
  });

  /* ---------- Ano no rodapé ---------- */
  var anoAtual = document.querySelectorAll("[data-ano]");
  anoAtual.forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Formulário de agendamento ---------- */
  var form = document.getElementById("form-agendamento");
  if (form) {
    var sucesso = document.getElementById("form-sucesso");

    var validadores = {
      nome: function (v) {
        if (!v.trim()) return "Informe seu nome.";
        if (v.trim().length < 3) return "Nome muito curto.";
        return "";
      },
      telefone: function (v) {
        var limpo = v.replace(/\D/g, "");
        if (!limpo) return "Informe seu telefone.";
        if (limpo.length < 10 || limpo.length > 11) return "Telefone inválido (DDD + número).";
        return "";
      },
      servico: function (v) {
        if (!v) return "Selecione um serviço.";
        return "";
      },
      barbeiro: function (v) {
        if (!v) return "Selecione um barbeiro.";
        return "";
      },
      data: function (v) {
        if (!v) return "Escolha uma data.";
        var hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        var escolhida = new Date(v + "T00:00:00");
        if (escolhida < hoje) return "A data não pode ser no passado.";
        return "";
      }
    };

    function mostrarErro(campo, msg) {
      var grupo = campo.closest(".campo");
      if (!grupo) return;
      var alvoErro = grupo.querySelector(".campo__erro");
      if (msg) {
        grupo.classList.add("tem-erro");
        campo.setAttribute("aria-invalid", "true");
        if (alvoErro) alvoErro.textContent = msg;
      } else {
        grupo.classList.remove("tem-erro");
        campo.removeAttribute("aria-invalid");
        if (alvoErro) alvoErro.textContent = "";
      }
    }

    function validarCampo(campo) {
      var fn = validadores[campo.name];
      if (!fn) return true;
      var msg = fn(campo.value);
      mostrarErro(campo, msg);
      return !msg;
    }

    // Máscara simples de telefone
    var telefone = form.querySelector('[name="telefone"]');
    if (telefone) {
      telefone.addEventListener("input", function () {
        var v = telefone.value.replace(/\D/g, "").slice(0, 11);
        if (v.length > 6) {
          v = v.replace(/^(\d{2})(\d{4,5})(\d{0,4}).*/, "($1) $2-$3");
        } else if (v.length > 2) {
          v = v.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
        } else if (v.length > 0) {
          v = v.replace(/^(\d{0,2})/, "($1");
        }
        telefone.value = v;
      });
    }

    // Validação em tempo real (blur)
    Object.keys(validadores).forEach(function (nome) {
      var campo = form.querySelector('[name="' + nome + '"]');
      if (campo) {
        campo.addEventListener("blur", function () {
          validarCampo(campo);
        });
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valido = true;
      var primeiroInvalido = null;

      Object.keys(validadores).forEach(function (nome) {
        var campo = form.querySelector('[name="' + nome + '"]');
        if (campo && !validarCampo(campo)) {
          valido = false;
          if (!primeiroInvalido) primeiroInvalido = campo;
        }
      });

      if (!valido) {
        if (primeiroInvalido) primeiroInvalido.focus();
        if (sucesso) sucesso.classList.remove("ativo");
        return;
      }

      var nomeCliente = (form.querySelector('[name="nome"]').value || "").trim().split(" ")[0];
      if (sucesso) {
        var alvoNome = sucesso.querySelector("[data-nome-cliente]");
        if (alvoNome) alvoNome.textContent = nomeCliente ? ", " + nomeCliente : "";
        sucesso.classList.add("ativo");
        sucesso.setAttribute("tabindex", "-1");
        sucesso.focus();
        sucesso.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      form.reset();
    });

    // Define data mínima como hoje
    var inputData = form.querySelector('[name="data"]');
    if (inputData) {
      var hoje = new Date();
      var mes = String(hoje.getMonth() + 1).padStart(2, "0");
      var dia = String(hoje.getDate()).padStart(2, "0");
      inputData.min = hoje.getFullYear() + "-" + mes + "-" + dia;
    }
  }
})();
