const CHAVE = "lume-carrinho";
const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const usd = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "USD",
});

let moedaAtual = "BRL";
let cotacao = null;
let frete = null;
const moeda = {
  format: (valor) =>
    moedaAtual === "USD" && cotacao
      ? usd.format(valor * cotacao.taxa)
      : brl.format(valor),
};

const produtos = {};
document.querySelectorAll(".card[data-id]").forEach((card) => {
  produtos[card.dataset.id] = {
    nome: card.dataset.nome,
    preco: Number(card.dataset.preco),
  };
});

const $ = (id) => document.getElementById(id);
const lista = $("itens"),
  vazio = $("vazio"),
  aviso = $("aviso"),
  finalizar = $("finalizar");
const subtotal = $("subtotal"),
  total = $("total"),
  contador = $("contador");
const linhaFrete = $("linha-frete"),
  valorFrete = $("valor-frete");
const formFrete = $("form-frete"),
  resultadoFrete = $("frete-resultado");
const grupoMoeda = $("grupo-moeda"),
  notaCotacao = $("cotacao");
const campoCep = $("cep"),
  botaoFrete = formFrete.querySelector('button[type="submit"]'),
  areaEndereco = $("endereco");

function carregar() {
  try {
    const bruto = JSON.parse(localStorage.getItem(CHAVE)) || {};
    const valido = {};
    for (const id in bruto) {
      const qtd = bruto[id];
      if (produtos[id] && Number.isInteger(qtd) && qtd > 0)
        valido[id] = Math.min(qtd, 99);
    }
    return valido;
  } catch {
    return {};
  }
}

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(carrinho));
  } catch {}
}

let carrinho = carregar();

function alterar(id, delta) {
  const qtd = (carrinho[id] || 0) + delta;
  if (qtd <= 0) delete carrinho[id];
  else carrinho[id] = Math.min(qtd, 99);
  salvar();
  desenhar();
}

function desenharPrecos() {
  document.querySelectorAll(".card[data-id]").forEach((card) => {
    card.querySelector(".preco").textContent = moeda.format(
      produtos[card.dataset.id].preco,
    );
  });
}

function desenhar() {
  const ids = Object.keys(carrinho);
  let soma = 0,
    itens = 0;

  lista.innerHTML = ids
    .map((id) => {
      const { nome, preco } = produtos[id];
      const qtd = carrinho[id];
      soma += preco * qtd;
      itens += qtd;
      return `<li>
      <div><strong>${nome}</strong><span>${moeda.format(preco * qtd)}</span></div>
      <div class="qtd">
        <button type="button" data-acao="menos" data-id="${id}" aria-label="Diminuir ${nome}">-</button>
        <span>${qtd}</span>
        <button type="button" data-acao="mais" data-id="${id}" aria-label="Aumentar ${nome}">+</button>
        <button type="button" class="link-botao" data-acao="remover" data-id="${id}">Remover</button>
      </div>
    </li>`;
    })
    .join("");

  const mostrarFrete = frete !== null && itens > 0;
  vazio.hidden = ids.length > 0;
  contador.textContent = itens;
  subtotal.textContent = moeda.format(soma);
  linhaFrete.hidden = !mostrarFrete;
  valorFrete.textContent = mostrarFrete ? moeda.format(frete.valor) : "";
  total.textContent = moeda.format(soma + (mostrarFrete ? frete.valor : 0));
  finalizar.disabled = ids.length === 0;
}

document.querySelectorAll("[data-add]").forEach((botao) => {
  botao.addEventListener("click", () => {
    const card = botao.closest("[data-id]");
    alterar(card.dataset.id, 1);
    aviso.textContent = `${card.dataset.nome} adicionado ao carrinho.`;
  });
});

lista.addEventListener("click", (e) => {
  const botao = e.target.closest("[data-acao]");
  if (!botao) return;
  const { acao, id } = botao.dataset;
  if (acao === "mais") alterar(id, 1);
  if (acao === "menos") alterar(id, -1);
  if (acao === "remover") alterar(id, -(carrinho[id] || 0));
  aviso.textContent = "";
});

$("limpar").addEventListener("click", () => {
  carrinho = {};
  salvar();
  desenhar();
  aviso.textContent = "";
});

finalizar.addEventListener("click", () => {
  if (!frete) {
    aviso.textContent = "Calcule o frete pelo CEP antes de finalizar a compra.";
    campoCep.focus();
    return;
  }
  carrinho = {};
  frete = null;
  resultadoFrete.textContent = "";
  limparEndereco();
  salvar();
  desenhar();
  aviso.textContent =
    "Pedido fictício confirmado! Esta é uma loja de demonstração e nenhuma compra foi realizada.";
});

function mostrarCarregando() {
  const indicador = document.createElement("span");
  indicador.className = "carregando";
  indicador.textContent = "Consultando CEP...";
  resultadoFrete.replaceChildren(indicador);
}

function limparEndereco() {
  areaEndereco.replaceChildren();
}

function mostrarEndereco(r) {
  const campos = [
    ["CEP", r.cep],
    ["Logradouro", r.logradouro || "Não informado"],
    ["Bairro", r.bairro || "Não informado"],
    ["Cidade", r.cidade],
    ["Estado", r.estado === r.uf ? r.uf : `${r.estado} (${r.uf})`],
  ];

  const titulo = document.createElement("h3");
  titulo.textContent = "Endereço encontrado";

  const lista = document.createElement("dl");
  campos.forEach(([rotulo, valor]) => {
    const linha = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = rotulo;
    const dd = document.createElement("dd");
    dd.textContent = valor;
    linha.append(dt, dd);
    lista.append(linha);
  });

  const painel = document.createElement("div");
  painel.className = "endereco";
  painel.append(titulo, lista);
  areaEndereco.replaceChildren(painel);
}

let consultaAtual = 0; // identifica a consulta mais recente, para ignorar respostas antigas

campoCep.addEventListener("input", () => {
  const numeros = campoCep.value.replace(/\D/g, "").slice(0, 8);
  campoCep.value =
    numeros.length > 5 ? `${numeros.slice(0, 5)}-${numeros.slice(5)}` : numeros;

  // Mudou o CEP: o frete e o endereço anteriores deixam de valer.
  consultaAtual++;
  botaoFrete.disabled = false;
  resultadoFrete.textContent = "";
  limparEndereco();
  if (frete !== null) {
    frete = null;
    desenhar();
  }
});

formFrete.addEventListener("submit", async (e) => {
  e.preventDefault();
  const minha = ++consultaAtual;
  botaoFrete.disabled = true;
  limparEndereco();
  mostrarCarregando();
  try {
    const r = await calcularFrete(campoCep.value);
    if (minha !== consultaAtual) return;
    if (r.erro) {
      frete = null;
      resultadoFrete.textContent = r.erro;
    } else {
      frete = r;
      resultadoFrete.textContent = `Entrega para ${r.cidade}/${r.uf} (${r.regiao}) em ${r.prazo} dias úteis.`;
      mostrarEndereco(r);
    }
  } catch (erro) {
    if (minha !== consultaAtual) return;
    frete = null;
    resultadoFrete.textContent =
      erro.name === "AbortError"
        ? "A consulta demorou demais. Tente novamente."
        : "Não foi possível consultar o CEP agora. Tente novamente.";
  } finally {
    if (minha === consultaAtual) botaoFrete.disabled = false;
  }
  desenhar();
});

grupoMoeda.addEventListener("click", (e) => {
  const botao = e.target.closest("[data-moeda]");
  if (!botao || botao.disabled) return;
  moedaAtual = botao.dataset.moeda;
  grupoMoeda.querySelectorAll("[data-moeda]").forEach((b) => {
    const ativo = b === botao;
    b.classList.toggle("ativo", ativo);
    b.setAttribute("aria-pressed", ativo);
  });
  desenharPrecos();
  desenhar();
});

buscarCotacao()
  .then((c) => {
    cotacao = c;
    grupoMoeda.querySelector('[data-moeda="USD"]').disabled = false;
    const [ano, mes, dia] = c.data.split("-");
    notaCotacao.textContent = `Cotação de ${dia}/${mes}/${ano}: US$ 1 = ${brl.format(1 / c.taxa)}`;
  })
  .catch(() => {
    notaCotacao.textContent = "Cotação do dólar indisponível no momento.";
  });

grupoMoeda.hidden = false;
formFrete.hidden = false;
desenhar();
