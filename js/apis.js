const FRETE_BASE = 14.9;
const FRETE_POR_REGIAO = 8;

const GRUPOS = {
  Sudeste: ["SP", "RJ", "MG", "ES"],
  Sul: ["PR", "SC", "RS"],
  "Centro-Oeste": ["DF", "GO", "MT", "MS"],
  Nordeste: ["AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"],
  Norte: ["AC", "AP", "AM", "PA", "RO", "RR", "TO"],
};

const DISTANCIA = {
  Sudeste: 0,
  Sul: 1,
  "Centro-Oeste": 1,
  Nordeste: 1,
  Norte: 2,
};

const REGIAO_DA_UF = {};
for (const [regiao, ufs] of Object.entries(GRUPOS)) {
  ufs.forEach((uf) => (REGIAO_DA_UF[uf] = regiao));
}

async function buscarJson(url) {
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), 8000); // desiste após 8 segundos
  try {
    const resposta = await fetch(url, { signal: controle.signal });
    if (!resposta.ok) throw new Error("HTTP " + resposta.status);
    return await resposta.json();
  } finally {
    clearTimeout(limite);
  }
}

async function buscarCotacao() {
  const dados = await buscarJson(
    "https://api.frankfurter.dev/v1/latest?base=BRL&symbols=USD",
  );
  const taxa = dados.rates && dados.rates.USD;
  if (!taxa) throw new Error("Cotação inválida");
  return { taxa, data: dados.date };
}

async function calcularFrete(cepDigitado) {
  const cep = cepDigitado.replace(/\D/g, "");
  if (!/^\d{8}$/.test(cep)) return { erro: "Digite um CEP com 8 números." };

  const dados = await buscarJson(`https://viacep.com.br/ws/${cep}/json/`);
  if (dados.erro) return { erro: "CEP não encontrado." };

  const regiao = REGIAO_DA_UF[dados.uf];
  if (!regiao) throw new Error("Estado desconhecido");
  const distancia = DISTANCIA[regiao];

  return {
    cep: dados.cep || cep.replace(/^(\d{5})(\d{3})$/, "$1-$2"),
    logradouro: dados.logradouro,
    bairro: dados.bairro,
    cidade: dados.localidade,
    uf: dados.uf,
    estado: dados.estado || dados.uf,
    regiao,
    prazo: 3 + 2 * distancia,
    valor: FRETE_BASE + FRETE_POR_REGIAO * distancia,
  };
}
