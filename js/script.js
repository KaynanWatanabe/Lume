const raiz = document.documentElement;

function iniciar() {
  const elementos = document.querySelectorAll(".reveal");

  elementos.forEach((el) => {
    const irmaos = [...el.parentElement.children].filter((c) =>
      c.classList.contains("reveal"),
    );
    el.style.transitionDelay = `${irmaos.indexOf(el) * 120}ms`;
  });

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visivel");
          observador.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.15 },
  );

  elementos.forEach((el) => observador.observe(el));
}

if ("IntersectionObserver" in window) {
  raiz.dataset.script = "ok";
  iniciar();
} else {
  raiz.classList.remove("js");
}

/* ---------- Boas-vindas ---------- */

function saudacao() {
  const hora = new Date().getHours();
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

function mostrarBoasVindas() {
  const topo = document.querySelector(".topo");
  if (!topo) return;

  const complemento = document.querySelector("main")?.dataset.boasVindas || "";
  const faixa = document.createElement("div");
  faixa.className = "boas-vindas";
  faixa.setAttribute("role", "status");

  const texto = document.createElement("p");
  texto.textContent = `${saudacao()}! Boas-vindas à Lume Cosméticos. ${complemento}`.trim();

  const fechar = document.createElement("button");
  fechar.type = "button";
  fechar.className = "link-botao";
  fechar.textContent = "Fechar";
  fechar.addEventListener("click", () => faixa.remove());

  faixa.append(texto, fechar);
  topo.after(faixa);
}

/* ---------- Formulário de contato ---------- */

const LIMITE_MENSAGEM = 300;
const MINIMO_MENSAGEM = 10;
const REGEX_NOME = /^\p{L}[\p{L}' .-]*\p{L}$/u;
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validar(campo) {
  const valor = campo.value.trim();
  if (valor === "") return "Preencha este campo.";
  if (campo.name === "nome" && !REGEX_NOME.test(valor))
    return "Digite seu nome usando apenas letras.";
  if (campo.name === "email" && !REGEX_EMAIL.test(valor))
    return "Digite um e-mail válido, como nome@exemplo.com.";
  if (campo.name === "mensagem" && valor.length < MINIMO_MENSAGEM)
    return `Escreva pelo menos ${MINIMO_MENSAGEM} caracteres.`;
  return "";
}

function mostrarErro(campo, texto) {
  document.getElementById(`erro-${campo.name}`).textContent = texto;
  campo.setAttribute("aria-invalid", texto ? "true" : "false");
}

function validarCampo(campo) {
  const texto = validar(campo);
  mostrarErro(campo, texto);
  return texto === "";
}

function mostrarConfirmacao(form, dados, aoReiniciar) {
  const primeiroNome = dados.nome.split(/\s+/)[0];

  const caixa = document.createElement("div");
  caixa.className = "confirmacao";
  caixa.setAttribute("role", "status");
  caixa.tabIndex = -1;

  const titulo = document.createElement("h3");
  titulo.textContent = "Mensagem enviada!";

  const texto = document.createElement("p");
  texto.textContent = `Recebemos sua mensagem, ${primeiroNome}. A resposta vai para ${dados.email}.`;

  const nota = document.createElement("p");
  nota.className = "nota";
  nota.textContent =
    "Página de demonstração: nenhuma mensagem foi enviada de verdade.";

  const outra = document.createElement("button");
  outra.type = "button";
  outra.className = "link-botao";
  outra.textContent = "Enviar outra mensagem";
  outra.addEventListener("click", () => {
    caixa.remove();
    aoReiniciar();
    form.hidden = false;
    form.elements.nome.focus();
  });

  caixa.append(titulo, texto, nota, outra);
  form.hidden = true;
  form.after(caixa);
  caixa.focus();
}

function iniciarFormulario() {
  const form = document.getElementById("form-contato");
  if (!form) return;

  const campos = [...form.querySelectorAll("input, textarea")];
  const mensagem = form.elements.mensagem;
  const contador = document.getElementById("contador-mensagem");

  const atualizarContador = () => {
    contador.textContent = `${mensagem.value.length}/${LIMITE_MENSAGEM}`;
  };
  const limpar = () => {
    form.reset();
    atualizarContador();
    campos.forEach((campo) => mostrarErro(campo, ""));
  };

  campos.forEach((campo) => {
    campo.addEventListener("blur", () => {
      if (!form.hidden) validarCampo(campo);
    });
    campo.addEventListener("input", () => {
      if (campo.getAttribute("aria-invalid") === "true") validarCampo(campo);
    });
  });
  mensagem.addEventListener("input", atualizarContador);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const invalidos = campos.filter((campo) => !validarCampo(campo));
    if (invalidos.length > 0) {
      invalidos[0].focus();
      return;
    }
    const dados = {
      nome: form.elements.nome.value.trim(),
      email: form.elements.email.value.trim(),
    };
    mostrarConfirmacao(form, dados, limpar);
    limpar();
  });
}

mostrarBoasVindas();
iniciarFormulario();
